import {
  controllerMenu,
  cameraMenu,
  isCod,
  hasMouseCalibration,
  mouseVertical,
  type Curve,
} from './menus.ts'
export type Mode = 'mouse' | 'pad'
// What stays the same in both games: the hand movement for a full turn, or the speed of the
// picture under the crosshair. They differ only when the fields of view differ.
export type Match = 'turn' | 'view'
type PadScale = 'legacy' | 'modern' | 'other'
export interface Game {
  id: string
  name: string
  tag: string
  color: string
  yaw: number
  offset: number
  step: number
  min: number
  max: number
  fov: number
  pad: PadScale
  // How well the hipfire formula is confirmed. See RESEARCH.md.
  trust: 'high' | 'medium' | 'low'
  // Degrees per count also scale with the FOV slider, relative to this angle.
  fovUnit: number
  // PUBG: the slider is an exponent, one decade per this many points.
  decade: number
}
const games: Game[] = []
function add(
  id: string,
  name: string,
  tag: string,
  color: string,
  yaw: number,
  opts: Partial<Game> = {},
) {
  games.push({
    id,
    name,
    tag,
    color,
    yaw,
    offset: 0,
    step: 0.001,
    min: opts.step ?? 0.001,
    max: 100,
    fov: 103,
    pad: 'other',
    trust: 'high',
    fovUnit: 0,
    decade: 0,
    ...opts,
  })
}
add('cs2', 'Counter-Strike 2', 'CS2', '#ffad23', 0.022, {
  fov: 106.26,
  min: 0.01,
  max: 8,
})
for (const [id, title, legacy] of [
  ['wz', 'Warzone', false],
  ['mw4', 'Modern Warfare 4', false],
  ['mw3', 'Modern Warfare III', true],
  ['mw2', 'Modern Warfare II', true],
  ['mw', 'Modern Warfare (2019)', true],
  ['bo7', 'Black Ops 7', false],
  ['bo6', 'Black Ops 6', false],
  ['bocw', 'Black Ops Cold War', true],
  ['bo4', 'Black Ops 4', true],
] as const)
  add(
    id,
    'Call of Duty: ' + title,
    id.toUpperCase(),
    id.startsWith('bo') ? '#ff8b38' : '#bfce99',
    0.0066,
    {
      fov: id.startsWith('bo') ? 90 : 80,
      step: 0.01,
      trust: id === 'mw4' ? 'medium' : 'high',
      pad: id === 'bocw' || id === 'bo4' ? 'other' : legacy ? 'legacy' : 'modern',
    },
  )
// Hipfire has ignored the FOV slider since the 1.0 release. The beta did not.
add('finals', 'THE FINALS', 'TF', '#ff5765', 0.001, { step: 1, min: 1, fov: 71 })
const frost = (0.04 * 180) / Math.PI
for (const n of ['6', 'V', '4', '3', '1', '2042']) {
  const bf6 = n === '6',
    bf3 = n === '3'
  add(
    'bf' + n,
    'Battlefield ' + n,
    'BF' + n,
    '#83cef0',
    bf6 ? 0.00173623 : bf3 ? 0.514 : 0.0015 * frost,
    {
      offset: bf6 ? 0.002315 : bf3 ? 0.0035 : 0.005 * frost,
      min: 0,
      step: bf3 ? 0.000001 : 0.1,
      max: bf3 ? 1.5 : bf6 ? 200 : 100,
      fov: bf6 ? 90 : bf3 ? 70 : 55,
      trust: bf3 ? 'low' : 'high',
    },
  )
}
add('val', 'VALORANT', 'V', '#ff5366', 0.07, { max: 10 })
add('apex', 'Apex Legends', 'APX', '#f27364', 0.022, {
  fov: 90,
  step: 0.01,
  min: 0.1,
})
add('ow', 'Overwatch', 'OW', '#ffb04d', 0.0066, { step: 0.01 })
add('fn', 'Fortnite', 'FN', '#87a6ff', 0.005555, {
  step: 0.1,
  fov: 80,
})
add('destiny', 'Destiny 2', 'D2', '#dedee5', 0.0066, {
  step: 1,
  fov: 85,
})
add('r6', 'Rainbow Six Siege', 'R6', '#dce2e6', 0.0057295779513, {
  step: 1,
  fov: 60,
})
add('rivals', 'Marvel Rivals', 'MR', '#f6d34a', 0.0175, { step: 0.01, fov: 90 })
add('deadlock', 'Deadlock', 'DL', '#d9b78f', 0.044, { step: 0.01, max: 20, fov: 90 })
add('tarkov', 'Escape from Tarkov', 'EFT', '#b7b39c', 0.125, { step: 0.01, max: 5, fov: 60 })
add('pubg', 'PUBG: Battlegrounds', 'PUBG', '#f2a93b', 0.00444444444, {
  step: 1,
  fov: 90,
  trust: 'medium',
  fovUnit: 80,
  decade: 50,
})
// Hipfire follows the field of view through the monitor distance coefficient, see multiplier().
add('delta', 'Delta Force', 'DF', '#8ed0a9', 0.01, { step: 0.01, fov: 90, trust: 'medium' })
add('arc', 'ARC Raiders', 'ARC', '#ff8f6b', 0.001360975, {
  step: 0.01,
  fov: 70,
  trust: 'medium',
  fovUnit: 70,
})
add('hunt', 'Hunt: Showdown 1896', 'HS', '#c9ab7b', 0.0429718, {
  step: 0.01,
  max: 20,
  fov: 85,
  trust: 'medium',
})
add('halo', 'Halo Infinite', 'HI', '#7fc6b2', 0.0225, { step: 0.1, max: 10, fov: 78, trust: 'medium' })
add('marathon', 'Marathon', 'MRT', '#c6ff3d', 0.0033, { step: 1, fov: 80, trust: 'medium' })
// The slider has a base speed: 0.07 × (9 × sensitivity + 1) / 19.
add('wardogs', 'WARDOGS', 'WD', '#d8a45c', (0.07 * 9) / 19, {
  offset: 0.07 / 19,
  step: 0.01,
  min: 0.1,
  max: 2,
  fov: 90,
  trust: 'medium',
})
add('titanfall', 'Titanfall 2', 'TF|2', '#e0713c', 0.022, { max: 20, fov: 70 })
add('sandstorm', 'Insurgency: Sandstorm', 'SAND', '#c8a878', 0.14, {
  step: 0.01,
  max: 10,
  fov: 106.26,
  trust: 'medium',
})
add('rust', 'Rust', 'RST', '#e2714c', 0.0015, {
  step: 0.01,
  max: 10,
  fov: 90,
  trust: 'medium',
  fovUnit: 1,
})
add('ql', 'Quake Live', 'QL', '#e35b4a', 0.022, { fov: 100, trust: 'medium' })
add('csgo', 'Counter-Strike: Global Offensive', 'GO', '#ffc96f', 0.022, {
  fov: 106.26,
})
// The slider ends at 0.2 and 20, the number field next to it takes two decimals.
add('cs16', 'Counter-Strike 1.6', '1.6', '#f2e22b', 0.022, {
  step: 0.01,
  min: 0.2,
  max: 20,
  fov: 106.26,
})
add('tf2', 'Team Fortress 2', 'TF2', '#f99954', 0.022, { fov: 90 })
export { games }
export function game(id: string) {
  return games.find((g) => g.id === id) ?? games[0]
}
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const codScale = [
  0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 1.9, 2, 2.1, 2.2, 2.4, 2.6, 2.8, 3, 3.25, 3.5, 3.7, 3.9, 4,
]
export function profile(id: string, dpi = 800) {
  const g = game(id)
  const menu = controllerMenu(id)
  const ref = menu?.x ?? 1
  return {
    id,
    dpi,
    fov: g.fov,
    resolution: '1920x1080',
    // A narrow picture keeps its shape between black bars instead of filling the monitor.
    bars: false,
    ratio: id === 'bf2042' ? 48 : id === 'bf6' ? 56 : 100,
    // Vertical mouse speed as a share of the horizontal one.
    vertical: 1,
    // Delta Force: a separate multiplier for the horizontal axis.
    horizontal: 1,
    filtering: 0,
    smoothing: false,
    accel: 0,
    unit: 0.02,
    // Values of the aiming menu that differ from its defaults, see ads.ts.
    ads: {} as Record<string, number>,
    // Call of Duty and Battlefield: one more multiplier for all sights together.
    zoomAll: id.startsWith('bf') ? 100 : 1,
    coefficient: id === 'bf6' ? 178 : id.startsWith('bf') ? 133 : 1.33,
    // Call of Duty: whether the field of view with a sight follows the slider.
    adsFov: 'independent' as 'independent' | 'affected',
    // THE FINALS: whether the speed with a sight follows its zoom.
    focal: true,
    curve: (menu?.curves[0] ?? 'standard') as Curve,
    auto: true,
    inner:
      menu?.zone === 'none'
        ? (menu.fixedZone ?? 0)
        : menu?.zone === 'dice'
          ? id === 'bf6'
            ? 8
            : 10
          : menu?.zone === 'finals'
            ? 10
            : 5,
    outer: ['threshold', 'decimal'].includes(menu?.zone ?? '') ? 99 : 100,
    axial: id === 'bf6' ? 6 : 0,
    // Menu defaults: the Standard preset in Battlefield 6, the slider in 2042.
    acceleration: id === 'bf6' ? 70 : id === 'bf2042' ? 50 : 0,
    boost: id === 'finals' ? 220 : 0,
    boostY: 0,
    ramp: 0.5,
    // THE FINALS: the same three settings while aiming.
    zoomBoost: 40,
    zoomBoostY: 40,
    zoomRamp: 1,
    timed: false,
    measured: false,
    a: g.id === 'bf3' ? 0.04 : id === 'wardogs' ? 0.5 : g.offset ? 5 : 1,
    b: g.id === 'bf3' ? 0.08 : id === 'wardogs' ? 1 : g.offset ? 15 : 2,
    cmA: 50,
    cmB: 25,
    second: false,
    ref2: Math.min(menu?.max ?? 100, ref * 2),
    seconds2: 0.6,
    ref,
    seconds: id === 'finals' ? 1.8 : 1.2,
  }
}
export type Profile = ReturnType<typeof profile>
// Angles of these games were corrected later, so an old saved value is wrong.
const corrected = ['arc', 'delta', 'rivals', 'halo', 'hunt', 'ql', 'deadlock']
export function restore({
  aspect,
  ...saved
}: Partial<Profile> & { id: string; aspect?: number }): Profile {
  const fresh = profile(saved.id)
  // Older releases kept only the shape, and a narrow picture was always stretched.
  if (!saved.resolution && aspect && aspect < 1.7)
    saved.resolution = aspect < 1.5 ? '1440x1080' : '1728x1080'
  if (!sizeOf(saved.resolution)) delete saved.resolution
  const old = saved.vertical === undefined && corrected.includes(saved.id)
  // The boost of THE FINALS used to start at 0. A value matched by hand stays.
  const unboosted = saved.zoomBoost === undefined && !saved.boost && saved.auto !== false
  // Mouse Acceleration used to go up to 100 on the site, the games stop at 10.
  if (saved.accel) saved.accel = Math.min(saved.accel, 10)
  return {
    ...fresh,
    ...saved,
    ...(old ? { fov: fresh.fov } : {}),
    ...(unboosted ? { boost: fresh.boost } : {}),
  }
}
export function defaults(mode: Mode) {
  const mouse = mode === 'mouse'
  return {
    from: profile(mouse ? 'cs2' : 'mw3'),
    to: profile('wz'),
    sens: mouse ? 1.5 : 6,
    y: 6,
    match: 'turn' as Match,
  }
}
export type Pair = Omit<ReturnType<typeof defaults>, 'match'> & { match?: Match }
export function limits(p: Profile, mode: Mode) {
  const g = game(p.id)
  if (mode === 'mouse') return { min: g.min, max: g.max, step: g.step }
  const menu = controllerMenu(p.id)
  if (!menu) throw new Error('No controller profile for ' + p.id)
  const { min, max, step } = menu
  return { min, max, step }
}

// Common resolutions by the shape of the picture.
export const resolutions: Record<string, string[]> = {
  '16:9': ['1280x720', '1600x900', '1920x1080', '2560x1440', '3840x2160'],
  '16:10': ['1280x800', '1440x900', '1680x1050', '1728x1080', '1920x1200', '2560x1600'],
  '4:3': ['1024x768', '1280x960', '1440x1080', '1600x1200', '1920x1440'],
  '5:4': ['1280x1024'],
  '21:9': ['2560x1080', '3440x1440'],
}
export const sizeLimits = { width: [320, 7680], height: [240, 4320] } as const
// Width and height of a resolution, or nothing when it is not usable.
export function sizeOf(resolution = '') {
  const [, width, height] = (/^(\d{3,4})x(\d{3,4})$/.exec(resolution) ?? []).map(Number)
  const fits = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max
  return fits(width, sizeLimits.width) && fits(height, sizeLimits.height) ? { width, height } : null
}
export const isPreset = (resolution: string) =>
  Object.values(resolutions).some((list) => list.includes(resolution))
// Name of the shape. Real resolutions miss the exact ratio by a pixel or two, 1366x768 for example.
export function formatOf(resolution: string) {
  const ratio = (r: string) => sizeOf(r)!.width / sizeOf(r)!.height
  const own = ratio(resolution)
  const known = Object.keys(resolutions).find((f) =>
    resolutions[f].some((r) => Math.abs(ratio(r) / own - 1) < 0.01),
  )
  return known ?? own.toFixed(2) + ':1'
}
// VALORANT fills the monitor without making the world wider.
export const canStretch = (id: string) => id !== 'val'
// The picture on the player's monitor. The monitor is 16:9, or wider for a wider resolution.
export function picture(p: Pick<Profile, 'id' | 'resolution' | 'bars'>) {
  const { width, height } = sizeOf(p.resolution)!
  const aspect = width / height
  // 1360x768 is a 16:9 picture too, so it gets no bars and no stretching.
  const monitor = Math.abs(aspect / (16 / 9) - 1) < 0.01 ? aspect : Math.max(16 / 9, aspect)
  return {
    width,
    height,
    monitor,
    narrow: aspect < monitor,
    // Shape of the picture as the player sees it.
    shape: p.bars ? aspect : monitor,
    stretch: p.bars || !canStretch(p.id) ? 1 : aspect / monitor,
  }
}
const degrees = (tangent: number) => (360 * Math.atan(tangent)) / Math.PI
const tangent = (angle: number) => Math.tan((Math.PI * angle) / 360)
// Every supported engine keeps the vertical angle when the window gets wider.
// `stretch` describes a narrow resolution scaled to the full monitor.
export function screen(p: Profile) {
  const { stretch } = picture(p)
  if (['cs2', 'csgo', 'cs16'].includes(p.id)) return { vertical: degrees(0.75), stretch }
  const basis = cameraMenu(p.id)?.basis ?? 16 / 9
  return {
    vertical: basis === 'vertical' ? p.fov : degrees(tangent(p.fov) / basis),
    stretch,
  }
}
// How wide the picture is spread over the monitor. Speed divided by it is the speed of the
// picture under the crosshair.
export const spread = (p: Profile) => {
  const { vertical, stretch } = screen(p)
  return tangent(vertical) * stretch
}
export function initialSensitivity(id: string) {
  if (id === 'bf3') return 0.05
  if (id.startsWith('bf')) return 20
  if (isCod(id)) return 8
  if (id === 'pubg') return 50
  if (id === 'r6') return 10
  if (id === 'rivals' || id === 'deadlock' || id === 'halo') return 2
  if (id === 'tarkov' || id === 'rust' || id === 'hunt') return 0.5
  if (id === 'arc') return 30
  if (id === 'marathon') return 10
  if (id === 'wardogs' || id === 'sandstorm') return 0.4
  if (id === 'finals') return 50
  if (id === 'cs2') return 1.5
  if (id === 'cs16') return 3
  if (id === 'val') return 0.4
  if (id === 'apex' || id === 'csgo' || id === 'tf2' || id === 'ql' || id === 'titanfall') return 2
  return 5
}
// Full deflection, degrees per second, before any boost. Sources in RESEARCH.md.
// Overwatch 2: measured. Apex: Advanced Look Controls equivalents, 3 to 5 published.
// Call of Duty: 260°/s times the sensitivity multiplier, derived from older titles.
const apexSpeed = [
  [50, 40],
  [100, 80],
  [160, 120],
  [240, 200],
  [300, 240],
  [360, 280],
  [420, 320],
  [480, 360],
]
export const apexBoost = { yaw: 220, ramp: 330 }
// Battlefield does not publish its stick speed. Both numbers are fitted to one player's
// side-by-side test in BF6 (38%, acceleration 70%): a slow turn matched the range, while a
// 180° turn at full deflection took as long as 220° in the old model. See RESEARCH.md.
const diceSpeed = 10 / 1.7
const diceBoost = 0.41
// Extra speed at the stick edge once the ramp is over, as a share of the base speed.
const diceGain = (p: Profile) =>
  controllerMenu(p.id)?.acceleration === 'dice' ? (diceBoost * p.acceleration) / 100 : 0
function stickSpeed(p: Profile, s: number, axis: Axis) {
  const { pad } = game(p.id)
  const vertical = axis === 'y'
  if (p.id === 'ow') {
    const top = vertical ? 90 * (p.curve === 'dual' ? 1.15 : 1) : p.curve === 'dual' ? 150 : 130
    return top * (1 + 0.03 * s)
  }
  if (p.id === 'apex') return apexSpeed[clamp(Math.round(s), 1, 8) - 1][vertical ? 1 : 0]
  if (pad !== 'other')
    return (
      260 * (pad === 'legacy' ? codScale[clamp(Math.round(s), 1, 20) - 1] : s) * (vertical ? 0.57 : 1)
    )
  // Acceleration works sideways only.
  if (p.id.startsWith('bf')) return diceSpeed * s * (vertical ? 1 : 1 + diceGain(p))
  // No published rate. A placeholder that only makes the preview playable.
  return (300 * s) / controllerMenu(p.id)!.x
}
export type Axis = 'x' | 'y'
export function padTrust(p: Profile, s: number): 'measured' | 'derived' | 'unknown' {
  if (p.timed || p.id === 'ow') return 'measured'
  if (p.id === 'apex') return s >= 3 && s <= 5 ? 'derived' : 'unknown'
  return game(p.id).pad === 'other' ? 'unknown' : 'derived'
}
// Position on the engine's own scale. Linear everywhere except PUBG.
const scalePoint = (g: Game, s: number) => (g.decade ? 10 ** (s / g.decade) : s)
function multiplier(p: Profile) {
  const g = game(p.id)
  if (p.id === 'delta') {
    // Equal at the default 90°. A zero coefficient compares the angles at the crosshair.
    const at = (angle: number) => (angle * 9) / 16
    const wide = at(tangent(p.fov)),
      base = at(tangent(90)),
      c = p.coefficient
    return p.horizontal * (c ? Math.atan(c * wide) / Math.atan(c * base) : wide / base)
  }
  return (g.fovUnit ? p.fov / g.fovUnit : 1) * (p.id === 'r6' ? p.unit / 0.02 : 1)
}
// Express both inputs in physical units. Mouse = deg/cm, stick = deg/s at full deflection.
export function speed(p: Profile, s: number, mode: Mode, axis: Axis = 'x') {
  const g = game(p.id)
  if (mode === 'pad') {
    const value = stickSpeed(p, s, axis)
    if (!p.timed) return value
    // Measurements replace the horizontal rate. The model keeps the shape of the scale.
    const at = stickSpeed(p, p.ref, 'x')
    const first = 360 / p.seconds
    if (!p.second) return (first * value) / at
    return first + ((360 / p.seconds2 - first) * (value - at)) / (stickSpeed(p, p.ref2, 'x') - at)
  }
  if (p.measured) return 360 / p.cmA + ((360 / p.cmB - 360 / p.cmA) * (s - p.a)) / (p.b - p.a)
  return ((g.offset + scalePoint(g, s) * g.yaw * multiplier(p)) * p.dpi) / 2.54
}
export function conversion(pair: Pair, mode: Mode, s = pair.sens) {
  const { from, to } = pair
  const input = speed(from, s, mode)
  const share = mode === 'mouse' && pair.match === 'view' ? spread(to) / spread(from) : 1
  // `input` stays the real speed of the source game, `wanted` is the goal for the target.
  return { ...convertSpeed(input * share, to, mode), input, wanted: input * share }
}
// Vertical mouse speed of both games. Without a menu setting both axes are equal.
export function mouseY(pair: Pair) {
  const { from, to } = pair
  const x = conversion(pair, 'mouse')
  // Delta Force sets the axes apart, elsewhere the vertical value is a share of the horizontal.
  const sideways = (p: Profile) => (p.id === 'delta' ? p.horizontal : 1)
  const share = mouseVertical(from.id) ? from.vertical / sideways(from) : 1
  const wanted = x.wanted * share
  const menu = mouseVertical(to.id)
  if (!menu) return { share, live: 1, value: null }
  if (menu.kind === 'axis') {
    const y = convertSpeed(wanted, to, 'mouse')
    return { share, live: y.output / x.output, value: y.result }
  }
  const value = clamp(
    Math.round(((wanted / x.output) * sideways(to) * menu.scale) / menu.step) * menu.step,
    menu.min,
    menu.max,
  )
  return { share, live: value / menu.scale / sideways(to), value: Number(value.toFixed(4)) }
}
function convertSpeed(input: number, to: Profile, mode: Mode, axis: Axis = 'x') {
  const { min, max, step } = limits(to, mode)
  const first = speed(to, min, mode, axis),
    last = speed(to, max, mode, axis)
  let result = min
  if (mode === 'pad' && (max - min) / step <= 20) {
    // Short scales may be uneven, so try every position.
    const miss = (n: number) => Math.abs(speed(to, n, mode, axis) - input)
    for (let n = min; n <= max; n += step) if (miss(n) < miss(result)) result = n
  } else {
    const { decade } = game(to.id)
    const raw =
      mode === 'mouse' && decade && !to.measured
        ? decade * Math.log10((input / first) * 10 ** (min / decade))
        : min + ((input - first) * (max - min)) / (last - first)
    result = clamp(Math.round(raw / step) * step, min, max)
    if (speed(to, result, mode, axis) <= 0) result = Math.min(max, result + step)
  }
  result = Number(result.toFixed(7))
  const output = speed(to, result, mode, axis)
  return {
    result,
    input,
    output,
    error: 100 * (output / input - 1),
    outside: input < first - 1e-8 || input > last + 1e-8,
  }
}

export function mouseGain(p: Profile, cmSec: number) {
  if (!hasMouseCalibration(p.id)) return 1
  // Preview only. Activision does not publish the exact acceleration law.
  return 1 + Math.min(1, (p.accel * Math.max(0, cmSec)) / 100)
}
export function filterMouse(p: Profile, previous: number, delta: number) {
  const n = hasMouseCalibration(p.id) ? p.filtering + Number(p.smoothing) : 0
  return (previous * n + delta) / (1 + n)
}

// Approximate normalized stick responses. No published per-engine transfer equations.
export function shape(curve: Curve, t: number) {
  switch (curve) {
    case 'linear':
      return t
    case 'dynamic':
      return t + t * (1 - t) * (1 - 2 * t) * 0.85
    case 'sinusoidal':
      return (1 - Math.cos(t * Math.PI)) / 2
    case 'exponential':
      return Math.expm1(t * 2.5) / Math.expm1(2.5)
    case 'dual':
      if (t >= 0.985) return 1
      return t < 0.865 ? t * 0.2895 : 0.784 + (t - 0.865) * 1.595
    case 'fast':
      return Math.sqrt(t)
    case 'fine':
      return t ** 2.5
    case 'bf1':
    case 'bf14':
    case 'classic':
    case 'classicR6':
      return t ** 1.8
    case 'bf4':
    case 'steady':
      return t ** 1.65
    case 'bf2042':
      return t ** 2.15
    case 'bfbc2':
      return t ** 1.55
    case 'bfbc':
    case 'updatedR6':
      return t ** 1.45
    case 'bf3':
      return t ** 1.9
    default:
      return t * t
  }
}
export function response(p: Profile, r: number) {
  const t = clamp((100 * r - p.inner) / Math.max(0.001, p.outer - p.inner), 0, 1)
  // Measured in Overwatch 2. Other games do not publish their exponent.
  if (p.id === 'ow' && p.curve === 'exponential') return t ** 2.4
  return shape(p.curve, t)
}
// How close two stick settings feel, 0 is identical. The square root gives fine
// movements near the centre the same say as fast turns.
const travel = Array.from({ length: 50 }, (_, i) => (i + 1) / 50)
function mismatch(wanted: number[], p: Profile) {
  return travel.reduce((sum, r, i) => sum + (Math.sqrt(response(p, r)) - wanted[i]) ** 2, 0)
}
export function similarity(from: Profile, to: Profile) {
  let gap = 0,
    total = 0
  for (const r of travel) {
    gap += Math.abs(response(from, r) - response(to, r))
    total += response(from, r)
  }
  return Math.max(0, 100 * (1 - gap / total))
}
// Pick the curve and both stick thresholds together, so that one makes up for the other.
export function matchControls(from: Profile, to: Profile) {
  const menu = controllerMenu(to.id)!
  const src = controllerMenu(from.id)!
  const fresh = profile(to.id)
  // Some games have a dead zone nobody has published. It cannot be matched.
  const known = src.zone !== 'none' || src.fixedZone !== undefined
  const adjustable = known && menu.zone !== 'none'
  const hasOuter = ['decimal', 'threshold', 'dice'].includes(menu.zone)
  // Never below the source value: a worn stick would start to drift.
  const start = Math.min(Math.ceil(from.inner), menu.zone === 'threshold' ? 50 : 95)
  const span = (first: number, last: number) =>
    Array.from({ length: Math.max(0, last - first) + 1 }, (_, i) => first + i)
  const inners = adjustable ? span(start, start + 12) : [fresh.inner]
  const end = Math.round(from.outer)
  const outers =
    adjustable && hasOuter
      ? [end, ...span(end - 10, Math.min(100, end + 10)).filter((n) => n !== end)]
      : [fresh.outer]
  // The curve with the same name goes first and wins a tie.
  const curves: Curve[] = menu.curves.includes(from.curve)
    ? [from.curve, ...menu.curves]
    : menu.curves.length
      ? [...menu.curves]
      : ['standard']
  const source = known ? from : { ...from, inner: fresh.inner, outer: fresh.outer }
  const wanted = travel.map((r) => Math.sqrt(response(source, r)))
  let best = Infinity
  for (const curve of curves)
    for (const outer of outers)
      for (const inner of inners) {
        if (outer - inner < 10 && inner !== start) continue
        const error = mismatch(wanted, { ...to, curve, inner, outer })
        if (error >= best - 1e-9) continue
        best = error
        Object.assign(to, { curve, inner, outer })
      }
  to.axial = menu.zone === 'dice' ? from.axial : 0
  to.acceleration = menu.acceleration && menu.acceleration === src.acceleration ? from.acceleration : 0
  if (hasBoost(to.id)) {
    const share = hasBoost(from.id) ? boostRate(from) / boostRate(to) : 0
    const convert = (n: number) => clamp(Math.round(n * share), 0, boostMax(to.id))
    to.boost = convert(from.boost)
    to.boostY = convert(from.boostY)
    to.ramp = from.ramp
    if (hasZoomBoost(to.id)) {
      const sight = boostAt(from, 1)
      to.zoomBoost = convert(sight.x)
      to.zoomBoostY = convert(sight.y)
      to.zoomRamp = sight.ramp
    }
  }
}
export const hasBoost = (id: string) =>
  ['finals', 'boost'].includes(controllerMenu(id)?.acceleration ?? '')
export const hasZoomBoost = (id: string) => id === 'finals'
// Boost settings at this share of aiming. Other games use the same ones with a sight.
function boostAt(p: Profile, aim: number) {
  const at = (hip: number, sight: number) => (hasZoomBoost(p.id) ? hip + (sight - hip) * aim : hip)
  return { x: at(p.boost, p.zoomBoost), y: at(p.boostY, p.zoomBoostY), ramp: at(p.ramp, p.zoomRamp) }
}
export const boostMax = (id: string) => (id === 'fn' ? 100 : 500)
// Degrees per second in one point of boost. Fortnite and ARC Raiders show it in the units of
// the look speed, so it is assumed to follow the same scale.
const boostRate = (p: Profile) => (p.id === 'finals' ? 1 : speed(p, p.ref, 'pad') / p.ref)
// Call of Duty raises the turn rate by 1200°/s² times the sensitivity and drops it at once.
// The ratio to the 260°/s base rate is the same at every sensitivity.
export function rampTurn(p: Profile, previous: number, wanted: number, top: number, dt: number) {
  if (!isCod(p.id)) return wanted
  const limit = Math.abs(previous) + (1200 / 260) * top * dt
  return Math.sign(wanted) * Math.min(Math.abs(wanted), limit)
}
// `aim` runs from 0 at the hip to 1 on the sight.
export function stick(p: Profile, x: number, y: number, held: number, aim = 0) {
  const axis = (v: number) =>
    (Math.sign(v) * Math.max(0, Math.abs(v) - p.axial / 100)) / (1 - p.axial / 100)
  x = axis(x)
  y = axis(y)
  const r = Math.hypot(x, y)
  const outer = r >= p.outer / 100
  const grown = (seconds: number) =>
    outer ? (seconds === 0 ? 1 : clamp(held / (seconds * 1000), 0, 1)) : 0
  const ramp = grown(p.ramp)
  const boost = boostAt(p, aim)
  const scale = r ? response(p, r) / r : 0
  const finals = p.id === 'finals'
  const apex = p.id === 'apex' ? clamp(held / apexBoost.ramp, 0, 1) * apexBoost.yaw : 0
  const extra = hasBoost(p.id) ? boostRate(p) * grown(boost.ramp) : 0
  const acceleration = finals ? p.acceleration / 100 : diceGain(p)
  const gain = (1 + acceleration * ramp) / (1 + acceleration)
  return {
    x: x * scale * gain,
    y: y * scale * (finals ? gain : 1),
    outer,
    extraX: extra ? x * scale * boost.x * extra : outer ? x * scale * apex : 0,
    extraY: y * scale * boost.y * extra,
  }
}
export function verticalConversion(data: Pair) {
  const { from, to } = data
  const x = conversion(data, 'pad')
  const src = controllerMenu(from.id)!
  const dst = controllerMenu(to.id)!
  const input = src.ratio
    ? (speed(from, data.sens, 'pad', 'y') * from.ratio) / 100
    : speed(from, src.axes ? data.y : data.sens, 'pad', 'y')
  if (dst.axes) return { ...convertSpeed(input, to, 'pad', 'y'), ratio: null }
  // One slider drives both axes. Some games also expose a vertical ratio.
  const full = speed(to, x.result, 'pad', 'y')
  const ratio = dst.ratio ? clamp(Math.round((input / full) * 100), 1, 100) : null
  const output = ratio === null ? full : (full * ratio) / 100
  return { ...x, ratio, input, output, error: 100 * (output / input - 1) }
}
