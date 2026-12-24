import { adsLaw } from './ads.ts'
import { cameraMenu, type Curve } from './menus.ts'
import { boostMax, clamp, limits, profile, type Mode, type Profile } from './model.ts'

// Settings read from a file of the game. `check` lists the menu settings that the file or the
// site could not carry over exactly.
export type Loaded = { sens: number; y?: number; profile: Partial<Profile>; check: string[] }
type GameFiles = {
  // Default folder, in the form Windows understands in a file dialog.
  folder: string
  // The store the file belongs to, or null for a file of another kind.
  owner(name: string): string | null
  read(data: ArrayBuffer, mode: Mode): Loaded | null
}

// Unreal saves options as a map of names to text. Both are stored as a length and characters,
// and a negative length means UTF-16. Reading the pairs directly does not depend on the header,
// which changes with every engine version.
export function readOptions(data: ArrayBuffer): Map<string, string> | null {
  const view = new DataView(data)
  const prefix = 'GameplayOption.'
  const starts = (text: string, at: number) =>
    at + text.length <= view.byteLength &&
    [...text].every((c, i) => view.getUint8(at + i) === c.charCodeAt(0))
  if (!starts('GVAS', 0)) return null
  const string = (at: number) => {
    if (at + 4 > view.byteLength) return null
    const length = view.getInt32(at, true)
    const size = length < 0 ? -2 * length : length
    if (size > 4096 || at + 4 + size > view.byteLength) return null
    const text = new TextDecoder(length < 0 ? 'utf-16le' : 'utf-8').decode(
      new Uint8Array(data, at + 4, size),
    )
    return { text: text.replace(/\0$/, ''), end: at + 4 + size }
  }
  const options = new Map<string, string>()
  let at = 4
  while (at + 4 < view.byteLength) {
    const key = starts(prefix, at + 4) ? string(at) : null
    const value = key && string(key.end)
    if (key && value) options.set(key.text.slice(prefix.length), value.text)
    at = value ? value.end : at + 1
  }
  return options
}

const finalsCurves: Record<string, Curve> = {
  Exponential: 'exponential',
  Linear: 'linear',
  Sinusoidal: 'sinusoidal',
}
function readFinals(data: ArrayBuffer, mode: Mode): Loaded | null {
  const options = readOptions(data)
  if (!options) return null
  const check: string[] = []
  type Scale = { min: number; max: number; step: number }
  const number = (key: string, label: string, { min, max, step }: Scale, factor = 1) => {
    const saved = parseFloat(options.get(key) ?? '') * factor
    if (!Number.isFinite(saved)) {
      check.push(label)
      return undefined
    }
    const value = Number(clamp(Math.round(saved / step) * step, min, max).toFixed(6))
    if (Math.abs(value - saved) > 1e-4) check.push(label)
    return value
  }
  const result: Partial<Profile> = {}
  type Field = 'fov' | 'inner' | 'boost' | 'boostY' | 'ramp' | 'zoomBoost' | 'zoomBoostY' | 'zoomRamp'
  const set = (name: Field, value: number | undefined) => {
    if (value !== undefined) result[name] = value
  }
  // Aiming settings have the same names for both devices, apart from the beginning. The labels
  // follow the menu of the game.
  const aiming = (zoom: string, scoped: string, scaling: string, device: string) => {
    const law = adsLaw('finals', mode)!
    result.ads = {}
    for (const [key, name, label] of [
      ['ads', zoom, device + 'Zoom Sensitivity'],
      ['scoped', scoped, device + 'Scoped Zoom Sensitivity'],
    ]) {
      // A setting may have its own limits.
      const value = number(name, label, { ...law, ...law.keys.find((k) => k.key === key) }, 100)
      if (value !== undefined) result.ads[key] = value
    }
    const focal = options.get(scaling)
    if (focal === 'true' || focal === 'false') result.focal = focal === 'true'
    else check.push(device + 'Focal Length Sensitivity Scaling')
  }
  const camera = () =>
    set('fov', number('Camera.FOV', 'Field of View', { ...cameraMenu('finals')!, step: 1 }))
  const scale = limits(profile('finals'), mode)
  if (mode === 'mouse') {
    const sens = number('Controls.MouseSensitivity', 'Mouse Look Sensitivity', scale)
    if (sens === undefined) return null
    camera()
    aiming(
      'Controls.MouseZoomSensitivity',
      'Controls.MouseScopedZoomSensitivity',
      'Controls.Mouse.FocalLengthSensitivityScaling',
      'Mouse ',
    )
    return { sens, profile: result, check }
  }
  const pad = 'Controls.Gamepad.'
  const sens = number(pad + 'LookSensitivityHorizontal', 'Look Sensitivity Horizontal', scale)
  const y = number(pad + 'LookSensitivityVertical', 'Look Sensitivity Vertical', scale)
  if (sens === undefined || y === undefined) return null
  camera()
  const curve =
    finalsCurves[
      options
        .get(pad + 'ResponseCurve')
        ?.split('::')
        .pop() ?? ''
    ]
  if (curve) result.curve = curve
  else check.push('Look Response Curve')
  const boost = { min: 0, max: boostMax('finals'), step: 1 }
  const ramp = { min: 0, max: 5, step: 0.1 }
  set(
    'inner',
    number(pad + 'RightDeadzoneInner', 'Right Stick Inner Deadzone', { min: 0, max: 95, step: 1 }),
  )
  set('boost', number(pad + 'LookBoostHorizontal', 'Look Boost Horizontal', boost))
  set('boostY', number(pad + 'LookBoostVertical', 'Look Boost Vertical', boost))
  set('ramp', number(pad + 'LookBoostTime', 'Look Boost Ramp-up Time', ramp))
  set('zoomBoost', number(pad + 'ZoomLookBoostHorizontal', 'Zoom Look Boost Horizontal', boost))
  set('zoomBoostY', number(pad + 'ZoomLookBoostVertical', 'Zoom Look Boost Vertical', boost))
  // The game itself spells the name this way.
  set('zoomRamp', number(pad + 'ZoomLookBoostTIme', 'Zoom Look Boost Ramp-up Time', ramp))
  aiming(
    pad + 'ZoomSensitivity',
    pad + 'ScopedZoomSensitivity',
    pad + 'FocalLengthSensitivityScaling',
    '',
  )
  // Only zero has been seen in a file, so the unit of other values is not known.
  if (parseFloat(options.get(pad + 'LookAcceleration') ?? '') === 0) result.acceleration = 0
  else check.push('Look Acceleration')
  return { sens, y, profile: result, check }
}

const files: Record<string, GameFiles | undefined> = {
  finals: {
    folder: '%LOCALAPPDATA%\\Discovery\\Saved\\SaveGames',
    // Both stores share the folder. The Xbox version adds the account number to the name.
    owner(name) {
      const match = /^EmbarkOptionSaveGame(_\d+)?\.sav$/i.exec(name)
      return match && (match[1] ? 'Xbox' : 'Steam')
    },
    read: readFinals,
  },
}
export const gameFiles = (id: string) => files[id]
