import { clamp, game, screen, type Mode, type Profile } from './model.ts'
import { isCod } from './menus.ts'

// Speed while aiming = hip speed × k / zoom. With k = 1 the picture under the crosshair moves
// exactly as fast as from the hip, whatever the zoom. Every known menu value maps to some k,
// so a multiplier is converted through it. Formulas and sources are in RESEARCH.md.
export type Stop = {
  // Real magnification: the ratio of the tangents of both half angles.
  zoom: number
  label: string
  // Menu setting that covers this sight.
  key: string
  // Field of view with this sight as a share of the hip one, when the game defines it so.
  cut?: number
  // Degrees taken off the hip field of view.
  narrow?: number
  // The sights of a pistol itself, not an optic.
  iron?: boolean
  // Menu value that gives k = 1.
  match?: number
  // Vertical angle with this sight when the game fixes it, whatever the view from the hip.
  angle?: number
  // The sight a shared setting is matched for. The first one by default.
  main?: boolean
}
type Range = { value: number; min: number; max: number }
export type Law = {
  stops: Stop[]
  // Every menu setting has its own default and limits, usually the ones of the law.
  keys: ({ key: string; label: string } & Range)[]
  value: number
  min: number
  max: number
  step: number
  kind: 'linear' | 'distance' | 'pubg' | 'angle'
  scale: number
  // The game can turn off scaling with the zoom, and then the value applies to the turn speed.
  focal?: boolean
  // One more multiplier for all sights together, with the limits of the law.
  overall?: boolean
  // 'angle': speed follows the field of view itself, measured at this aspect ratio.
  basis?: number
}
const half = (degrees: number) => Math.tan((degrees * Math.PI) / 360)
const whole = (tangent: number) => (360 * Math.atan(tangent)) / Math.PI
const vertical = (angle: number, basis: number) => whole(half(angle) / basis)
function law(
  stops: Stop[],
  value: number,
  [min, max, step]: [number, number, number],
  options: Partial<Law> = {},
  ranges: Record<string, Partial<Range>> = {},
): Law {
  const keys = [...new Set(stops.map((s) => s.key))].map((key) => ({
    key,
    label: stops
      .filter((s) => s.key === key)
      .map((s) => s.label)
      .join(' · '),
    value,
    min,
    max,
    ...ranges[key],
  }))
  return { stops, keys, value, min, max, step, kind: 'linear', scale: 1, ...options }
}
const each = (zooms: number[], match?: number): Stop[] =>
  zooms.map((zoom) => ({ zoom, label: zoom + 'x', key: String(zoom), match }))

// Source engine: the angle scales with the zoomed 4:3 field of view, not with its tangent.
const source = (angles: number[], ratio = 1) =>
  law(
    angles.map((a) => ({
      zoom: 1 / half(a),
      label: (1 / half(a)).toFixed(1) + 'x',
      key: 'zoom',
      angle: vertical(a, 4 / 3),
      // AWP and SSG 08, the first zoom.
      main: a === 40,
    })),
    ratio,
    [0.01, 10, 0.001],
    { kind: 'angle', basis: 4 / 3 },
  )
// Built once: the range compares the sights themselves, so a law must not change between calls.
const counterStrike = source([45, 40, 15, 10])
const fortress = source([20])
// The same law, but zoom_sensitivity_ratio starts at 1.2 and AUG and SG-552 zoom in less.
const goldSource = source([55, 40, 15, 10], 1.2)
// VALORANT divides both the field of view and the speed by the printed zoom.
const valorant = law(
  [1.15, 1.25, 1.5, 2.5, 3.5, 5].map((n) => {
    const zoom = half(103) / half(103 / n)
    return { zoom, label: n + 'x', key: n < 2 ? 'ads' : 'scoped', match: n / zoom }
  }),
  1,
  [0.01, 10, 0.001],
)
// Values for a 103° view. The scoped angle is fixed, so another view needs another value.
const overwatch = law(
  (
    [
      [62.5, 'Freja'],
      [54.69, 'Emre'],
      [51.47, 'Ashe · Cassidy'],
      [37.89, 'Widowmaker · Ana'],
    ] as const
  ).map(([match, label]) => ({
    zoom: 100 / match,
    label,
    key: String(match),
    angle: whole((match / 100) * (half(103) / (16 / 9))),
    match: 100,
  })),
  30,
  [1, 100, 0.01],
)
const apex = law(
  [
    [1, 1.28],
    [2, 2.28],
    [3, 3.51],
    [4, 4.72],
    [6, 7.11],
    [8, 9.51],
    [10, 11.89],
  ].map(([n, zoom]) => ({ zoom, label: n + 'x', key: String(n), match: 1 })),
  1,
  [0.1, 10, 0.1],
)
const rivals = law([{ zoom: 2, label: '2x', key: 'ads', match: 1 }], 1, [0.01, 10, 0.01])
// Iron sights and most optics zoom in 1.5x. Only the SR-84 has the 8x scope.
const finalsStops: Stop[] = [
  { zoom: 1.5, label: '1x', key: 'ads', match: 100 },
  { zoom: 8, label: '8x', key: 'scoped', match: 100 },
]
const finals = law(finalsStops, 100, [1, 100, 1], { focal: true }, { scoped: { value: 150, max: 200 } })
// Defaults come from saved profiles, the limits repeat the mouse ones. See RESEARCH.md.
const finalsPad = law(
  finalsStops,
  100,
  [1, 100, 1],
  { focal: true },
  { ads: { value: 60 }, scoped: { value: 60, max: 200 } },
)
const destiny = law(
  [1.4, 2, 4, 5].map((zoom) => ({ zoom, label: zoom + 'x', key: 'ads', match: 1 })),
  1,
  [0.5, 1.5, 0.1],
)
// Speed is multiplied by the angle with the sight over the 80° from the hip.
const fortnite = law(
  [80, 40, 15].map((a) => ({
    zoom: half(80) / half(a),
    label: (half(80) / half(a)).toFixed(a === 80 ? 0 : 1) + 'x',
    key: a === 80 ? 'ads' : 'scoped',
    match: (100 * (80 / a) * half(a)) / half(80),
  })),
  100,
  [1, 100, 0.1],
)
const rust = law(
  [
    { zoom: 1.3, label: '1x', key: 'ads', narrow: 20 },
    { zoom: 8, label: '8x', key: 'ads' },
    { zoom: 16, label: '16x', key: 'ads' },
  ],
  1,
  [0.1, 2, 0.01],
  { kind: 'angle' },
)
const delta = law(each([1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 6, 8]), 1, [0.01, 3, 0.01], {
  kind: 'distance',
})
const siege = law(
  each([1, 1.5, 2, 2.5, 3, 4, 5, 12], 50).map((s, i) => ({
    ...s,
    cut: [0.9, 0.59, 0.49, 0.42, 0.35, 0.3, 0.22, 0.092][i],
  })),
  50,
  [1, 200, 1],
)
const pubg = law(each([1, 2, 3, 4, 6, 8, 15]), 50, [1, 100, 1], { kind: 'pubg' })
const names = ['1x', '2–3x', '4–5x', '6–7x', '8–9x', '10x+']
const codStops = [1, 2, 4, 6, 8, 12].map((zoom, i) => ({
  zoom,
  label: names[i],
  key: String(Math.min(zoom, 10)),
}))
const cod = law(codStops, 1, [0.1, 4, 0.01], { kind: 'distance', overall: true })
// aim_turnrate_yaw is 260 from the hip and aim_turnrate_yaw_ads is 90 with a sight.
const codPad = law(
  codStops.map((s) => ({ ...s, match: 260 / 90 })),
  1,
  [0.01, 4, 0.01],
  { overall: true },
)
const diceLaw = (zooms: number[]) =>
  law(each(zooms), 100, [1, 200, 1], { kind: 'distance', scale: 100, overall: true })
const battlefield = diceLaw([1, 1.5, 2, 3, 4, 5, 6, 8, 10])
const battlefield6 = diceLaw([1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10])

export function adsLaw(id: string, mode: Mode): Law | null {
  if (id === 'bo4' || id === 'bf3') return null
  if (isCod(id)) return mode === 'pad' ? codPad : cod
  if (id === 'bf6') return battlefield6
  if (id.startsWith('bf')) return battlefield
  if (id === 'ow') return overwatch
  if (id === 'r6') return siege
  if (id === 'finals') return mode === 'pad' ? finalsPad : finals
  // The stick settings of the remaining games use other, unpublished scales.
  if (mode === 'pad') return null
  if (id === 'cs2' || id === 'csgo') return counterStrike
  if (id === 'cs16') return goldSource
  if (id === 'tf2') return fortress
  return (
    ({ val: valorant, apex, rivals, pubg, destiny, fn: fortnite, rust, delta } as Record<string, Law>)[
      id
    ] ?? null
  )
}
// Menu name of the coefficient: a position on the screen where both speeds are equal.
export const hasCoefficient = (id: string, mode: Mode) => adsLaw(id, mode)?.kind === 'distance'

// Real magnification for this player's field of view.
export function magnification(p: Profile, stop: Stop) {
  const { vertical } = screen(p)
  if (stop.angle) return half(vertical) / half(stop.angle)
  if (stop.cut) return half(vertical) / half(vertical * stop.cut)
  if (stop.narrow) return half(p.fov) / half(p.fov - stop.narrow)
  // Call of Duty weapons store an absolute angle: 65 at 4:3 for a pistol. It equals 80.7 at
  // 16:9, so an independent sight zooms in more the wider the view from the hip is.
  if (isCod(p.id) && stop.iron)
    return p.adsFov === 'affected' ? stop.zoom : Math.max(stop.zoom, half(vertical) / (half(65) * 0.75))
  if (isCod(p.id) && p.adsFov === 'independent')
    return Math.max(1, (stop.zoom * half(vertical)) / (half(65) * 0.75))
  return stop.zoom
}
// k of the default menu value. Every law is proportional to the value except PUBG.
function unit(p: Profile, l: Law, stop: Stop, hip: number) {
  const zoom = magnification(p, stop)
  if (l.kind === 'pubg') {
    // Both sliders are exponents, and the speed follows the field of view.
    const angle = (360 / Math.PI) * Math.atan(half(p.fov) / zoom)
    return (10 ** ((l.value - hip) / game(p.id).decade) * angle * zoom) / p.fov
  }
  if (l.kind === 'angle') {
    const at = (degrees: number) => (l.basis ? whole(half(degrees) * l.basis) : degrees)
    const { vertical } = screen(p)
    return (at(whole(half(vertical) / zoom)) / at(vertical)) * zoom * l.value
  }
  if (l.kind === 'distance') {
    const at = (p.coefficient / l.scale) * half(screen(p).vertical)
    return at ? (Math.atan(at / zoom) * zoom) / Math.atan(at) : 1
  }
  // The multiplier is a share of the hip speed when the sight has a fixed angle.
  if (stop.angle || (l.focal && !p.focal)) return (l.value / stop.match!) * zoom
  return l.value / stop.match!
}
export const adsValue = (p: Profile, l: Law, key: string) =>
  p.ads[key] ?? l.keys.find((k) => k.key === key)?.value ?? l.value
const overall = (p: Profile, l: Law) => (l.overall ? p.zoomAll / l.value : 1)
export function adsFactor(p: Profile, l: Law, stop: Stop, hip: number) {
  const value = adsValue(p, l, stop.key)
  const share = l.kind === 'pubg' ? 10 ** ((value - l.value) / game(p.id).decade) : value / l.value
  return share * overall(p, l) * unit(p, l, stop, hip)
}
// Speed with this sight as a share of the hip speed. Games without a formula keep the same
// feel at the crosshair, so only the zoom counts.
export function sightFactor(p: Profile, mode: Mode, stop: Stop, hip: number) {
  const l = adsLaw(p.id, mode)
  // Pistol sights are copies with their own zoom, so they are matched by the menu setting.
  const known = l?.stops.some((s) => s === stop || (stop.iron && s.key === stop.key))
  return (l && known ? adsFactor(p, l, stop, hip) : 1) / magnification(p, stop)
}
export const nearest = (stops: Stop[], zoom: number) =>
  stops.reduce((a, b) => (Math.abs(Math.log(b.zoom / zoom)) < Math.abs(Math.log(a.zoom / zoom)) ? b : a))

// Sights with the same printed zoom belong together even when their real zoom differs a little.
const counterpart = (stops: Stop[], to: Stop) =>
  stops.find((s) => parseFloat(s.label) === parseFloat(to.label)) ?? nearest(stops, to.zoom)
// Menu values of the target game that keep the feel of the source game at every zoom.
export function convertAds(from: Profile, to: Profile, mode: Mode, hipFrom: number, hipTo: number) {
  const src = adsLaw(from.id, mode),
    dst = adsLaw(to.id, mode)
  const result: Record<string, number> = {}
  if (!dst) return result
  for (const { key, min, max } of dst.keys) {
    // One setting for several sights follows the first of them.
    const stop = dst.stops.find((s) => s.key === key && s.main) ?? dst.stops.find((s) => s.key === key)!
    const k = src ? adsFactor(from, src, counterpart(src.stops, stop), hipFrom) : 1
    const share = k / (unit(to, dst, stop, hipTo) * overall(to, dst))
    const raw =
      dst.kind === 'pubg' ? dst.value + game(to.id).decade * Math.log10(share) : dst.value * share
    result[key] = Number(clamp(Math.round(raw / dst.step) * dst.step, min, max).toFixed(3))
  }
  return result
}
// Scopes of games without a known formula. Games missing here use a common set.
const scopes: Record<string, number[]> = {
  arc: [5.66],
  halo: [5, 10],
  tarkov: [3, 6, 10],
}
// Games where a pistol has no sights to aim over: only rifles or single heroes zoom in.
const hipOnly = ['cs2', 'csgo', 'cs16', 'val', 'tf2', 'ow', 'rivals', 'ql']
export const pistolAims = (id: string) => !hipOnly.includes(id)
// Pistol zoom where a source gives one, see RESEARCH.md. The rest keep the hip field of view.
type Iron = Partial<Pick<Stop, 'zoom' | 'narrow' | 'key'>>
const irons: Record<string, Iron> = {
  halo: { zoom: 1.4 },
  destiny: { zoom: 1.4 },
  hunt: { zoom: 1.5 },
  // Game files: iron sights use the 1.5x sight and its setting.
  bf6: { zoom: 1.5, key: '1.5' },
  // Game code: vertical angle minus 15 and minus 20 degrees.
  tarkov: { narrow: 15 },
  rust: { narrow: 20 },
}
function iron(id: string): Iron {
  if (irons[id]) return irons[id]
  // Ratio of the two angles Call of Duty gives to sidearms: 65 and 55. Estimate for current titles.
  if (isCod(id)) return { zoom: half(65) / half(55) }
  // Measured by players in Battlefield V.
  if (id.startsWith('bf')) return { zoom: 1.25 }
  return {}
}
// The zoom for the corner of the screen: one number even when a setting covers a range.
export const zoomName = ({ label, zoom }: Stop) =>
  /^[\d.]+x$/.test(label) ? label : Number(zoom.toFixed(1)) + 'x'
// Sights available on the range. The pistol uses the weakest one, the rifle starts at 2x.
export function sights(id: string, mode: Mode, scoped: boolean): Stop[] {
  const stops = adsLaw(id, mode)?.stops ?? []
  const fit = stops.filter((s) => s.zoom >= 1.9 === scoped)
  if (scoped) return fit.length ? fit : each(scopes[id] ?? [2, 4, 6, 8])
  return [{ ...(fit[0] ?? each([1])[0]), ...iron(id), iron: true }]
}
