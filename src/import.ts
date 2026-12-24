import { adsLaw } from './ads.ts'
import { cameraMenu, mouseVertical, type Curve } from './menus.ts'
import { boostMax, clamp, limits, profile, type Mode, type Profile } from './model.ts'

// Settings read from a file of the game. `check` lists the menu settings that the file or the
// site could not carry over exactly.
// Without `sens` the file holds the number in a unit nobody has explained.
export type Loaded = { sens?: number; y?: number; profile: Partial<Profile>; check: string[] }
type GameFiles = {
  // Default folder, in the form Windows understands in a file dialog.
  folder: string
  // Where the files are inside it when the path depends on the account. ID is a long number.
  inside?: string
  // Modes the file has settings for.
  modes: Mode[]
  // The store or the part of the game the file belongs to, or null for a file of another kind.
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

type Scale = { min: number; max: number; step: number }
// Reads numbers by name and notes the ones that are missing or do not fit the scale of the site.
function numbers(options: Map<string, string>, check: string[], slack = 1e-4) {
  return (key: string, label: string, { min, max, step }: Scale, factor = 1) => {
    const saved = parseFloat(options.get(key) ?? '') * factor
    if (!Number.isFinite(saved)) {
      check.push(label)
      return undefined
    }
    const value = Number(clamp(Math.round(saved / step) * step, min, max).toFixed(6))
    if (Math.abs(value - saved) > slack) check.push(label)
    return value
  }
}
// Fields without a value keep what the visitor has.
const known = (fields: Partial<Record<keyof Profile, number>>) =>
  Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined)) as Partial<Profile>
const multipliers = (values: [string, number | undefined][]) =>
  Object.fromEntries(values.filter((v): v is [string, number] => v[1] !== undefined))

const finalsCurves: Record<string, Curve> = {
  Exponential: 'exponential',
  Linear: 'linear',
  Sinusoidal: 'sinusoidal',
}
function readFinals(data: ArrayBuffer, mode: Mode): Loaded | null {
  const options = readOptions(data)
  if (!options) return null
  const check: string[] = []
  const number = numbers(options, check)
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

// Text files hold one setting per line. The pattern takes the name and the value out of it.
function readLines(data: ArrayBuffer, pattern: RegExp) {
  const text = new TextDecoder().decode(data)
  return new Map([...text.matchAll(pattern)].map(([, key, value]) => [key, value.trim()]))
}
const quoted = /^\s*"?([\w.]+)"?[ \t]+"([^"\n]*)"/gm

// Name@0;1;2 = 1.000000 // 0.100000 to 4.000000, or Name:0.0 = "1.000000" // … in older games.
const codLine = /^(\w+)[@:][^=\n]*= *"?([^"/\r\n]*)/gm
function readCod(id: string) {
  return (data: ArrayBuffer): Loaded | null => {
    const options = readLines(data, codLine)
    const check: string[] = []
    const number = numbers(options, check)
    // The default coefficient is 4/3, and the menu shows two decimals.
    const rounded = numbers(options, check, 0.005)
    const sens = number('MouseHorizontalSensibility', 'Mouse Sensitivity', limits(profile(id), 'mouse'))
    if (sens === undefined) return null
    const law = adsLaw(id, 'mouse')!
    const ten = (step: number) => ({ min: 0, max: 10, step })
    const zooms = [
      ['1', 'Low'],
      ['2', '2x'],
      ['4', '4x'],
      ['6', '6x'],
      ['8', '8x'],
      ['10', 'High'],
    ].map(([key, name]): [string, number | undefined] => [
      key,
      number(`ADS${name}ZoomSensitivity`, `${name} Zoom Sensitivity Multiplier`, law),
    ])
    const flag = (key: string, label: string) => {
      const value = options.get(key)
      if (value === 'true' || value === 'false') return value === 'true'
      check.push(label)
      return undefined
    }
    const smoothing = flag('MouseSmoothing', 'Mouse Smoothing')
    const affected = flag('ADSFovScaling', 'ADS Field of View')
    return {
      sens,
      profile: {
        ...known({
          fov: number('Fov', 'Field of View', { ...cameraMenu(id)!, step: 1 }),
          vertical: number('MouseVerticalSensibility', 'Vertical Sensitivity', mouseVertical(id)!),
          coefficient: rounded('MouseMonitorDistanceCoeff', 'Monitor Distance Coefficient', {
            min: 0,
            max: 5,
            step: 0.01,
          }),
          accel: number('MouseAcceleration', 'Mouse Acceleration', ten(0.01)),
          filtering: number('MouseFilter', 'Mouse Filtering', ten(1)),
          zoomAll: number('ADSSensitivity', 'ADS Sensitivity Multiplier', law),
        }),
        ads: multipliers(zooms),
        ...(smoothing === undefined ? {} : { smoothing }),
        ...(affected === undefined ? {} : { adsFov: affected ? 'affected' : 'independent' }),
      },
      check,
    }
  }
}
const cod = (id: string, folder: string, name: RegExp): GameFiles => ({
  folder: folder + '\\Call of Duty\\players',
  inside: 'ID',
  modes: ['mouse'],
  owner: (file) => (name.test(file) ? 'PC' : null),
  read: readCod(id),
})
const documents = '%USERPROFILE%\\Documents'
// The game keeps two copies of the file and writes them in turn.
const blackOps7 = (id: string) =>
  cod(id, '%LOCALAPPDATA%\\Activision', /^g\.p\.cod25\.1\.0\.l\.txt[01]$/)

function readBf6(data: ArrayBuffer, mode: Mode): Loaded | null {
  const options = readLines(data, /^Gst(\w+\.\w+) +(.*)$/gm)
  const check: string[] = []
  const number = numbers(options, check)
  const percent = { min: 0, max: 100, step: 1 }
  const law = adsLaw('bf6', mode)!
  if (!options.has('Input.MouseSensitivity')) return null
  // The file keeps the vertical angle in whole degrees, the menu shows the horizontal one.
  const angle = (parseFloat(options.get('Render.FieldOfViewVertical') ?? '') * Math.PI) / 360
  const camera = cameraMenu('bf6')!
  const wide = Math.round((360 * Math.atan((Math.tan(angle) * 16) / 9)) / Math.PI)
  const fov = wide >= camera.min && wide <= camera.max ? wide : undefined
  if (fov === undefined) check.push('Field of View')
  if (options.get('Input.UniformSoldierAiming') !== '1') check.push('Uniform Infantry Aiming')
  const zooms = law.keys.map(({ key }): [string, number | undefined] => [
    key,
    number(
      `Input.SoldierZoomSensitivity${Number(key).toFixed(2).replace('.', 'x')}`,
      `${key}x Zoom Aim Sensitivity`,
      law,
      100,
    ),
  ])
  const shared = {
    fov,
    zoomAll: number('Input.SoldierZoomSensitivityAll', 'Infantry Zoom Aim Sensitivity', law, 100),
    coefficient: number(
      'Input.UniformSoldierAimingCoefficient',
      'Zoom Sensitivity Coefficient',
      { min: 0, max: 500, step: 1 },
      100,
    ),
  }
  if (mode === 'mouse') {
    const ratio = mouseVertical('bf6')!
    const vertical = number('Input.VerticalSoldierMouseRatio', 'Vertical Aim Ratio', ratio, ratio.scale)
    return {
      sens: number(
        'Input.MouseSensitivity',
        'Infantry Mouse Aim Sensitivity',
        limits(profile('bf6'), mode),
        1 / 0.00075,
      ),
      profile: {
        ...known({ ...shared, vertical: vertical && vertical / ratio.scale }),
        ads: multipliers(zooms),
      },
      check,
    }
  }
  // JoystickSensitivity has no known relation to the number in the menu.
  check.push('Infantry Aim Sensitivity')
  const stick = 'Input.GamepadRightStick'
  const result = known({
    ...shared,
    ratio: number('Input.VerticalSoldierStickRatio', 'Vertical Aim Ratio', { ...percent, min: 1 }, 100),
    inner: number(stick + 'DeadzoneCenter', 'Right Stick Center Deadzone', { ...percent, max: 95 }, 100),
    axial: number(stick + 'DeadzoneAxis', 'Right Stick Axial Deadzone', { ...percent, max: 95 }, 100),
    outer: number(
      stick + 'MaxThreshold',
      'Right Stick Max Input Threshold',
      { ...percent, min: 1 },
      100,
    ),
    acceleration: number(
      'Input.StickAimingAccelerationAmount',
      'Aiming Left/Right Acceleration',
      percent,
      100,
    ),
  })
  // Only the first curve has been seen in a file.
  if (options.get('Input.ControllerAimingCurveSoldier') === '0') result.curve = 'standard'
  else check.push('Infantry Aim Input Curve')
  return { profile: { ...result, ads: multipliers(zooms) }, check }
}

// Counter-Strike 2 and Deadlock share the engine and the format.
function readSource(id: string) {
  return (data: ArrayBuffer): Loaded | null => {
    const options = readLines(data, quoted)
    const check: string[] = []
    const number = numbers(options, check)
    const sens = number('sensitivity', 'Mouse Sensitivity', limits(profile(id), 'mouse'))
    if (sens === undefined) return null
    // The site has no fields for these two console variables.
    if (Math.abs(parseFloat(options.get('m_yaw') ?? '0.022') - 0.022) > 1e-6) check.push('m_yaw')
    if (parseFloat(options.get('sensitivity_y_scale') ?? '1') !== 1) check.push('sensitivity_y_scale')
    const law = adsLaw(id, 'mouse')
    const zoom = law && number('zoom_sensitivity_ratio', 'Zoom Sensitivity Multiplier', law)
    return { sens, profile: zoom ? { ads: { zoom } } : {}, check }
  }
}
const source = (id: string, inside: string, name: RegExp): GameFiles => ({
  folder: '%ProgramFiles(x86)%\\Steam\\userdata',
  inside: 'ID\\' + inside,
  modes: ['mouse'],
  owner: (file) => (name.test(file) ? 'Steam' : null),
  read: readSource(id),
})

// The field of view is in another file, profile\profile.cfg, so it is left for a manual check.
function readTitanfall(data: ArrayBuffer): Loaded | null {
  const options = readLines(data, quoted)
  const check: string[] = []
  const number = numbers(options, check)
  const sens = number('mouse_sensitivity', 'Mouse Sensitivity', limits(profile('titanfall'), 'mouse'))
  if (sens === undefined) return null
  if (parseFloat(options.get('m_acceleration') ?? '0')) check.push('Mouse Acceleration')
  check.push('Field of View')
  return { sens, profile: {}, check }
}

const files: Record<string, GameFiles | undefined> = {
  finals: {
    folder: '%LOCALAPPDATA%\\Discovery\\Saved\\SaveGames',
    modes: ['mouse', 'pad'],
    // Both stores share the folder. The Xbox version adds the account number to the name.
    owner(name) {
      const match = /^EmbarkOptionSaveGame(_\d+)?\.sav$/i.exec(name)
      return match && (match[1] ? 'Xbox' : 'Steam')
    },
    read: readFinals,
  },
  bo7: blackOps7('bo7'),
  // Warzone has shared the settings with the newest Call of Duty since Modern Warfare II.
  wz: blackOps7('wz'),
  bo6: cod('bo6', documents, /^g\.p\.1\.0\.l\.txt[01]$/),
  mw3: cod('mw3', documents, /^gamerprofile\.(pc\.)?0\.BASE\.cst1?$/),
  mw2: cod('mw2', documents, /^settings\.3\.local\.cod22\.cst$/),
  bf6: {
    folder: documents + '\\Battlefield 6\\settings',
    inside: 'steam',
    modes: ['mouse', 'pad'],
    // The second file is newer and belongs to multiplayer.
    owner(name) {
      const match = /^PROFSAVE(bf6mp)?_profile$/i.exec(name)
      return match && (match[1] ? 'Multiplayer' : 'PROFSAVE')
    },
    read: readBf6,
  },
  cs2: source('cs2', '730\\local\\cfg', /^cs2_user_convars_0_slot0\.vcfg$/),
  deadlock: source('deadlock', '1422450\\remote', /^user_convars\.vcfg$/),
  titanfall: {
    folder: documents + '\\Respawn\\Titanfall2\\local',
    modes: ['mouse'],
    owner: (name) => (name === 'settings.cfg' ? 'PC' : null),
    read: readTitanfall,
  },
}
export function gameFiles(id: string, mode: Mode) {
  const entry = files[id]
  return entry?.modes.includes(mode) ? entry : undefined
}
