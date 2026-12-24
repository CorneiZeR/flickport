import test from 'node:test'
import assert from 'node:assert/strict'
import { adsFactor, adsLaw, adsValue, convertAds, sightFactor } from '../src/ads.ts'
import { isCod, mouseVertical } from '../src/menus.ts'
import {
  conversion,
  formatOf,
  games,
  limits,
  picture,
  mouseY,
  profile,
  restore,
  speed,
  spread,
} from '../src/model.ts'
import { gameKind, gameOf, slugs } from '../src/slugs.ts'

const close = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`)
const pair = (from: string, to: string, sens: number) => ({
  from: profile(from),
  to: profile(to),
  sens,
  y: 1,
})
// Degrees per count at 800 DPI.
const step = (p: ReturnType<typeof profile>, sens: number) => (speed(p, sens, 'mouse') * 2.54) / p.dpi

test('ARC Raiders and Delta Force follow the field of view', () => {
  const arc = profile('arc')
  close(step(arc, 50), 0.001360975 * 50)
  arc.fov = 80
  close(step(arc, 50), (0.001360975 * 50 * 80) / 70)
  const delta = profile('delta')
  close(step(delta, 1), 0.01)
  delta.fov = 120
  const wide = Math.atan(1.33 * Math.tan(Math.PI / 3) * 0.5625) / Math.atan(1.33 * 0.5625)
  close(step(delta, 1), 0.01 * wide)
  delta.horizontal = 2
  close(step(delta, 1), 0.02 * wide)
  delta.coefficient = 0
  assert.ok(Number.isFinite(step(delta, 1)))
})
test('New games use the published scales', () => {
  close(step(profile('marathon'), 10), 0.033)
  close(step(profile('titanfall'), 2), 0.044)
  close(step(profile('sandstorm'), 1), 0.14)
  close(step(profile('wardogs'), 1), (0.07 * 10) / 19)
})
test('Call of Duty uses the limits from its settings files', () => {
  for (const { id } of games.filter((g) => isCod(g.id))) {
    assert.deepEqual(limits(profile(id), 'mouse'), { min: 0.01, max: 100, step: 0.01 }, id)
    if (id === 'bo4') continue
    const { min, max } = mouseVertical(id)!
    assert.deepEqual([min, max], [0.01, 4], id)
    for (const key of adsLaw(id, 'mouse')!.keys) assert.deepEqual([key.min, key.max], [0.1, 4], id)
  }
  assert.equal(restore({ id: 'bo7', accel: 50 }).accel, 10)
  assert.equal(restore({ id: 'bo7', accel: 2 }).accel, 2)
})
test('Matching by the picture keeps the speed at the crosshair', () => {
  const p = { ...pair('val', 'finals', 0.4), match: 'view' as const }
  const a = conversion(p, 'mouse')
  close(a.input / spread(p.from), a.wanted / spread(p.to))
  // The same view gives the same number either way.
  const same = pair('wz', 'bo7', 8)
  same.to.fov = same.from.fov
  close(conversion({ ...same, match: 'view' }, 'mouse').result, conversion(same, 'mouse').result)
})
test('Vertical mouse speed is carried over in the form the target game uses', () => {
  const p = pair('pubg', 'bf6', 50)
  p.from.vertical = 0.7
  const y = mouseY(p)
  close(y.live, 0.7, 0.01)
  close(y.value! / 100, y.live)
  p.to = profile('fn')
  const x = conversion(p, 'mouse')
  close(mouseY(p).value! / x.result, 0.7, 0.02)
  p.to = profile('val')
  assert.equal(mouseY(p).value, null)
  // Delta Force multiplies the axes separately.
  p.to = profile('delta')
  p.to.horizontal = 2
  close(mouseY(p).value!, 1.4, 0.02)
  close(mouseY(p).live, 0.7, 0.01)
})
test('Every aiming law keeps the hipfire speed under the crosshair', () => {
  const even = profile('marathon')
  for (const { id } of games) {
    const law = adsLaw(id, 'mouse')
    if (!law) continue
    const p = profile(id)
    p.ads = convertAds(even, p, 'mouse', 10, 5)
    for (const { key, min, max } of law.keys) {
      const stops = law.stops.filter((s) => s.key === key)
      const stop = stops.find((s) => s.main) ?? stops[0]
      const k = adsFactor(p, law, stop, 5)
      const edge = p.ads[key] === min || p.ads[key] === max
      assert.ok(edge || Math.abs(k - 1) < 0.06, `${id} ${key}: ${k}`)
    }
  }
})
test('Published values for scopes with a fixed angle', () => {
  const even = profile('marathon')
  const ads = (id: string) => convertAds(even, profile(id), 'mouse', 10, 5)
  close(ads('ow')['37.89'], 37.89, 0.01)
  close(ads('ow')['62.5'], 62.5, 0.01)
  close(ads('cs2').zoom ?? Object.values(ads('cs2'))[0], 0.818933, 0.001)
  const fn = ads('fn')
  close(fn.scoped, 86.75, 0.06)
  close(fn.ads, 100)
  assert.deepEqual(new Set(Object.values(ads('finals'))), new Set([100]))
})
test('THE FINALS scoped multiplier goes up to 200 and starts at 150', () => {
  const finals = profile('finals')
  const law = adsLaw('finals', 'mouse')!
  const range = (key: string) => {
    const { value, min, max } = law.keys.find((k) => k.key === key)!
    return { value, min, max }
  }
  assert.deepEqual(range('ads'), { value: 100, min: 1, max: 100 })
  assert.deepEqual(range('scoped'), { value: 150, min: 1, max: 200 })
  assert.equal(adsValue(finals, law, 'scoped'), 150)
  // The untouched default is carried over as 1.5 of the hipfire speed, a saved value wins.
  const apex = profile('apex')
  close(convertAds(finals, apex, 'mouse', 10, 5)['8'], 1.5)
  finals.ads = { scoped: 100 }
  close(convertAds(finals, apex, 'mouse', 10, 5)['8'], 1)
  // Back into the game: above 100 is kept and only the scoped slider goes that far.
  apex.ads = { '1': 1.5, '8': 1.5 }
  assert.deepEqual(convertAds(apex, profile('finals'), 'mouse', 5, 10), { ads: 100, scoped: 150 })
  apex.ads = { '8': 3 }
  assert.equal(convertAds(apex, profile('finals'), 'mouse', 5, 10).scoped, 200)
})
test('THE FINALS multipliers on a controller have their own defaults', () => {
  const finals = profile('finals')
  const law = adsLaw('finals', 'pad')!
  assert.deepEqual(
    law.keys.map(({ key, value, max }) => [key, value, max]),
    [
      ['ads', 60, 100],
      ['scoped', 60, 200],
    ],
  )
  const slow = convertAds(finals, profile('mw4'), 'pad', 200, 1.6)
  finals.ads = { ads: 100, scoped: 100 }
  const even = convertAds(finals, profile('mw4'), 'pad', 200, 1.6)
  close(slow['1'] / even['1'], 0.6, 0.01)
  close(slow['8'] / even['8'], 0.6, 0.01)
})
test('Without focal length scaling THE FINALS applies the multiplier to the turn speed', () => {
  for (const mode of ['mouse', 'pad'] as const) {
    const p = profile('finals')
    p.ads = { ads: 100, scoped: 100 }
    for (const stop of adsLaw('finals', mode)!.stops) {
      p.focal = true
      close(sightFactor(p, mode, stop, 50), 1 / stop.zoom)
      p.focal = false
      close(sightFactor(p, mode, stop, 50), 1)
    }
  }
  // The same feel needs a smaller value when the game does not slow the scope down itself.
  const to = { ...profile('finals'), focal: false }
  assert.equal(convertAds(profile('marathon'), to, 'mouse', 10, 50).scoped, 13)
})
test('Saved THE FINALS profiles get the default boost unless it was set by hand', () => {
  const { zoomBoost, ...old } = { ...profile('finals'), boost: 0 }
  assert.equal(zoomBoost, 40)
  assert.equal(restore(old).boost, 220)
  assert.equal(restore(old).zoomBoost, 40)
  assert.equal(restore({ ...old, boost: 100 }).boost, 100)
  assert.equal(restore({ ...old, auto: false }).boost, 0)
  assert.equal(restore({ ...profile('finals'), boost: 0 }).boost, 0)
})
test('Counter-Strike 1.6 shares the turn with CS2, but not the zoom ratio', () => {
  close(conversion(pair('cs2', 'cs16', 1.55), 'mouse').result, 1.55)
  assert.equal(conversion(pair('cs2', 'cs16', 0.1), 'mouse').result, 0.2)
  const cs2 = profile('cs2'),
    old = profile('cs16')
  // The untouched ratios differ by 1.2, the same number gives the same speed.
  close(convertAds(cs2, old, 'mouse', 1, 1).zoom, 1)
  close(convertAds(old, cs2, 'mouse', 1, 1).zoom, 1.2)
  // Half-Life SDK: sensitivity × 40 / 90 × ratio with the first zoom of the AWP.
  const law = adsLaw('cs16', 'mouse')!
  const awp = law.stops.find((s) => s.main)!
  close(sightFactor(old, 'mouse', awp, 1), (40 / 90) * 1.2)
  close(convertAds(profile('marathon'), old, 'mouse', 10, 1).zoom, 0.819, 0.001)
})
test('Saved profiles from older releases get the corrected view', () => {
  const { vertical, horizontal, ...old } = { ...profile('arc'), fov: 103 }
  assert.equal(vertical + horizontal, 2)
  assert.equal(restore(old).fov, 70)
  assert.equal(restore({ ...profile('arc'), fov: 75 }).fov, 75)
  const { vertical: _, ...cod } = { ...profile('wz'), fov: 110 }
  assert.equal(restore(cod).fov, 110)
})
test('Resolution never changes the turn, only stretching changes the picture', () => {
  for (const { id } of games) {
    const p = pair('val', id, 1)
    const wide = conversion(p, 'mouse').result
    const view = spread(p.to)
    p.to.resolution = '1440x1080'
    assert.equal(conversion(p, 'mouse').result, wide)
    close(spread(p.to) / view, id === 'val' ? 1 : 0.75)
    p.to.bars = true
    close(spread(p.to), view)
    Object.assign(p.to, { bars: false, resolution: '3440x1440' })
    close(spread(p.to), view)
  }
})
test('The old aspect ratio becomes a resolution', () => {
  const { resolution, bars, ...old } = profile('cs2')
  assert.equal(resolution + bars, '1920x1080false')
  assert.equal(restore({ ...old, aspect: 4 / 3 }).resolution, '1440x1080')
  assert.equal(restore({ ...old, aspect: 16 / 9 }).resolution, '1920x1080')
  assert.equal(restore({ ...old, resolution: 'x' }).resolution, '1920x1080')
  assert.equal(restore({ ...old, resolution: '1500x1100' }).resolution, '1500x1100')
  assert.equal(formatOf('1366x768'), '16:9')
  assert.equal(picture({ ...profile('cs2'), resolution: '1360x768' }).narrow, false)
})
test('Every game has its own address', () => {
  assert.deepEqual(Object.keys(slugs).sort(), games.map((g) => g.id).sort())
  assert.equal(new Set(Object.values(slugs)).size, games.length)
  for (const { id } of games) assert.equal(gameOf(gameKind(id)), id)
  assert.ok(mouseVertical('fn'))
})
