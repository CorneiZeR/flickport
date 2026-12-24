// The UI and the input model both use these menu profiles. Numeric bounds on
// unverified controls are application limits, not claims about engine internals.
export const curveIds = [
  'standard',
  'dynamic',
  'linear',
  'exponential',
  'sinusoidal',
  'bf14',
  'bf1',
  'bf4',
  'bf3',
  'bfbc2',
  'bfbc',
  'bf2042',
  'classic',
  'steady',
  'fine',
  'fast',
  'dual',
  'classicR6',
  'updatedR6',
] as const
export type Curve = (typeof curveIds)[number]
type Zone = 'none' | 'decimal' | 'threshold' | 'dice' | 'finals' | 'percent'
type Controller = {
  min: number
  max: number
  step: number
  x: number
  y: number
  axes: boolean
  curves: readonly Curve[]
  zone: Zone
  label: string
  acceleration?: 'dice' | 'finals' | 'boost'
  ratio?: boolean
  // Dead zone built into the engine when the menu has no setting, percent.
  fixedZone?: number
}
const codCurves = ['standard', 'linear', 'dynamic'] as const
const diceCurves = ['standard', 'bf2042', 'bf14', 'bf3', 'bfbc2', 'bfbc'] as const
function pad(
  min: number,
  max: number,
  step: number,
  x: number,
  overrides: Partial<Controller> = {},
): Controller {
  return {
    min,
    max,
    step,
    x,
    y: x,
    axes: true,
    curves: [],
    zone: 'none',
    label: 'Stick Sensitivity',
    ...overrides,
  }
}
const modern = pad(0.1, 4, 0.01, 1.6, { curves: codCurves, zone: 'threshold' })
const classic = pad(1, 20, 1, 6, { curves: codCurves, zone: 'threshold' })
const soldier = pad(1, 100, 1, 30, { axes: false, label: 'Soldier Aim Sensitivity' })
const dice: Controller = { ...soldier, zone: 'dice', acceleration: 'dice', ratio: true }
const pads: Record<string, Controller | undefined> = {
  mw: { ...classic, zone: 'decimal' },
  mw2: { ...classic, zone: 'decimal' },
  mw3: classic,
  mw4: modern,
  wz: modern,
  bo6: modern,
  bo7: modern,
  bocw: pad(0.25, 14, 0.25, 6, { curves: codCurves, zone: 'threshold' }),
  bo4: pad(1, 14, 1, 6, { label: 'Look Sensitivity' }),
  finals: pad(1, 750, 1, 200, {
    y: 170,
    curves: ['exponential', 'linear', 'sinusoidal'],
    zone: 'finals',
    acceleration: 'finals',
    label: 'Look Sensitivity',
  }),
  bf3: { ...soldier, label: 'Joystick Sensitivity' },
  bf4: { ...soldier, label: 'Sensitivity' },
  bf1: { ...dice, label: 'Soldier Sensitivity', ratio: false },
  bfV: dice,
  bf2042: { ...dice, curves: diceCurves },
  bf6: {
    ...dice,
    label: 'Infantry Aim Sensitivity',
    curves: ['standard', 'bf2042', 'bf1', 'bf4', 'bf3', 'bfbc2', 'bfbc', 'linear', 'dynamic'],
  },
  arc: pad(10, 400, 1, 80, {
    y: 60,
    curves: ['exponential', 'linear', 'sinusoidal'],
    zone: 'finals',
    acceleration: 'boost',
    label: 'Look Sensitivity',
  }),
  apex: pad(1, 8, 1, 3, {
    fixedZone: 15,
    axes: false,
    label: 'Look Sensitivity',
    curves: ['classic', 'steady', 'fine', 'fast', 'linear'],
  }),
  ow: pad(0, 100, 1, 30, {
    y: 15,
    label: 'Horizontal / Vertical Sensitivity',
    curves: ['dual', 'exponential', 'linear'],
    fixedZone: 26.2,
  }),
  r6: pad(1, 100, 1, 40, { label: 'Sensitivity', curves: ['classicR6', 'updatedR6'], zone: 'percent' }),
  fn: pad(1, 100, 1, 40, {
    label: 'Look Speed · Advanced',
    curves: ['exponential', 'linear'],
    zone: 'percent',
    acceleration: 'boost',
  }),
  destiny: pad(1, 20, 1, 8, { axes: false, label: 'Look Sensitivity' }),
}
export const controllerMenu = (id: string) => pads[id]
export const isCod = (id: string) => id === 'wz' || id.startsWith('mw') || id.startsWith('bo')
export const hasMouseCalibration = isCod
// The FOV slider changes hipfire speed, so it belongs next to the sensitivity.
export const fovMatters = (id: string) => ['pubg', 'rust', 'arc', 'delta'].includes(id)
// Vertical mouse speed in the menu: a second sensitivity on the same scale, or a multiplier.
type Vertical = { kind: 'axis' | 'ratio'; scale: number; min: number; max: number; step: number }
export function mouseVertical(id: string): Vertical | undefined {
  if (['fn', 'r6', 'arc'].includes(id)) return { kind: 'axis', scale: 1, min: 0, max: 100, step: 0.1 }
  if (['bf6', 'bf2042', 'bfV'].includes(id))
    return { kind: 'ratio', scale: 100, min: 1, max: 200, step: 1 }
  if (id === 'delta') return { kind: 'ratio', scale: 1, min: 0.01, max: 6, step: 0.01 }
  if (id === 'pubg') return { kind: 'ratio', scale: 1, min: 0.1, max: 4, step: 0.01 }
  if (isCod(id) && id !== 'bo4') return { kind: 'ratio', scale: 1, min: 0.01, max: 4, step: 0.01 }
  return undefined
}
export function mouseLabel(id: string) {
  if (id === 'finals') return 'Mouse look sensitivity'
  if (id === 'cs16') return 'Aim sensitivity'
  if (id === 'bf6') return 'Infantry Mouse Aim Sensitivity'
  if (id === 'bf3') return 'Mouse Sensitivity · PROF_SAVE_profile'
  if (id === 'bf1' || id === 'bf4') return 'Soldier Mouse Sensitivity'
  if (id.startsWith('bf')) return 'Soldier Mouse Aim Sensitivity'
  if (id === 'val') return 'Sensitivity: Aim'
  if (id === 'fn') return 'X-Axis Sensitivity'
  if (id === 'arc') return 'Horizontal Sensitivity'
  if (id === 'marathon' || id === 'destiny') return 'Look Sensitivity'
  if (id === 'r6') return 'Mouse Sensitivity Horizontal'
  return 'Mouse Sensitivity'
}
// `basis` is the aspect ratio for which the menu shows a horizontal angle.
type Camera = { min: number; max: number; basis: number | 'vertical' }
export function cameraMenu(id: string): Camera | undefined {
  if (id === 'finals') return { min: 45, max: 100, basis: 'vertical' }
  if (id === 'bf6') return { min: 85, max: 120, basis: 16 / 9 }
  if (id === 'bf3') return { min: 60, max: 90, basis: 'vertical' }
  if (['bf1', 'bf4', 'bfV', 'bf2042'].includes(id)) return { min: 50, max: 105, basis: 'vertical' }
  if (isCod(id)) return { min: 60, max: 120, basis: 16 / 9 }
  if (id === 'apex' || id === 'titanfall') return { min: 70, max: 110, basis: 4 / 3 }
  if (id === 'ql') return { min: 60, max: 130, basis: 4 / 3 }
  if (id === 'arc') return { min: 60, max: 80, basis: 'vertical' }
  if (id === 'delta' || id === 'wardogs') return { min: 60, max: 120, basis: 16 / 9 }
  if (id === 'halo') return { min: 60, max: 120, basis: 16 / 9 }
  if (id === 'hunt') return { min: 80, max: 110, basis: 16 / 9 }
  if (id === 'deadlock') return { min: 75, max: 90, basis: 16 / 9 }
  if (id === 'marathon') return { min: 55, max: 105, basis: 16 / 9 }
  if (id === 'tf2') return { min: 75, max: 90, basis: 4 / 3 }
  if (id === 'r6') return { min: 60, max: 90, basis: 'vertical' }
  if (id === 'ow') return { min: 80, max: 103, basis: 16 / 9 }
  if (id === 'destiny') return { min: 55, max: 105, basis: 16 / 9 }
  if (id === 'pubg') return { min: 80, max: 103, basis: 16 / 9 }
  if (id === 'rust') return { min: 70, max: 90, basis: 'vertical' }
  if (id === 'tarkov') return { min: 50, max: 75, basis: 'vertical' }
  return undefined
}
export function curveMenuName(id: string) {
  if (id === 'finals' || id === 'arc') return 'Look Response Curve'
  if (id === 'bf6') return 'Infantry Aim Input Curve'
  if (id === 'bf2042') return 'Soldier Aim Input Curve'
  if (id === 'ow') return 'Aim Technique'
  if (id === 'r6') return 'Controller Rotation'
  if (id === 'apex') return 'Response Curve'
  if (id === 'fn') return 'Look Input Curve'
  return 'Aim Response Curve Type'
}
// Some CoD menus show the same stick travel as a decimal instead of points.
export function zoneFactor(p: { id: string }, key: string) {
  const zone = controllerMenu(p.id)?.zone
  return (key === 'inner' || key === 'outer') && zone === 'decimal' ? 100 : 1
}
