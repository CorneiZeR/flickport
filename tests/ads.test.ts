import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  adsFactor,
  adsLaw,
  adsValue,
  convertAds,
  magnification,
  nearest,
  pistolAims,
  sightFactor,
  sights,
} from '../src/ads.ts'
import { games, matchControls, profile, rampTurn, response, similarity } from '../src/model.ts'
import { controllerMenu } from '../src/menus.ts'

const close = (a: number, b: number, e = 1e-3) => assert.ok(Math.abs(a - b) <= e, `${a} !== ${b}`)
const convert = (from: string, to: string, ads: Record<string, number> = {}, hip = 50) =>
  convertAds({ ...profile(from), ads }, profile(to), 'mouse', hip, hip)

test('Known zero-distance multipliers', () => {
  // Apex at 1.0 is an exact focal length match, so the result is the published constant.
  close(convert('apex', 'cs2').zoom, 0.819)
  close(convert('apex', 'tf2').zoom, 0.793)
  close(convert('apex', 'val').ads, 0.908)
  close(convert('apex', 'val').scoped, 0.747)
  close(convert('apex', 'ow')['37.89'], 37.89)
  close(convert('apex', 'ow')['51.47'], 51.47)
  assert.equal(convert('apex', 'r6')['2.5'], 50)
  assert.equal(convert('r6', 'apex', { 1: 100 })['1'], 2)
})
test('Monitor distance coefficient', () => {
  const bf = profile('bf6'),
    law = adsLaw('bf6', 'mouse')!
  const at = (zoom: number) => adsFactor(bf, law, nearest(law.stops, zoom), 0)
  close(at(1), 1)
  assert.ok(at(8) > at(2) && at(2) > 1)
  bf.coefficient = 0
  close(at(8), 1)
  // The same coefficient and field of view give the same menu value.
  const cod = profile('wz')
  cod.fov = 90
  cod.coefficient = 1.78
  close(convertAds(cod, profile('bf6'), 'mouse', 1, 1)['4'], 100, 1)
})
test('Battlefield 6 starts with the values of a new profile and has every zoom of its menu', () => {
  const { coefficient, ratio, inner, axial, outer } = profile('bf6')
  assert.deepEqual([coefficient, ratio, inner, axial, outer], [178, 56, 8, 6, 100])
  assert.equal(profile('bfV').coefficient, 133)
  const zooms = adsLaw('bf6', 'pad')!.keys.map(({ key }) => Number(key))
  assert.deepEqual(zooms, [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10])
})
test('The common multiplier acts on every zoom and is taken out of the result', () => {
  for (const [id, value] of [
    ['bo7', 0.8],
    ['bf6', 80],
  ] as const)
    for (const mode of ['mouse', 'pad'] as const) {
      const law = adsLaw(id, mode)!
      const p = profile(id)
      const before = law.stops.map((s) => adsFactor(p, law, s, 5))
      const plain = convertAds(profile('r6'), p, mode, 5, 5)
      p.zoomAll = value
      law.stops.forEach((s, i) => close(adsFactor(p, law, s, 5), before[i] * 0.8))
      const result = convertAds(profile('r6'), p, mode, 5, 5)
      for (const { key, max } of law.keys)
        close(result[key], Math.min(max, plain[key] / 0.8), law.step * 1.2)
      // Back to the same game with the multiplier at its default.
      assert.equal(convertAds(p, profile(id), mode, 5, 5)['4'], law.value * 0.8)
    }
})
test('Going to another game and back keeps every multiplier', () => {
  const from = { ...profile('wz'), ads: { 1: 0.9, 2: 0.8, 4: 1.1, 6: 1, 8: 1.2, 10: 0.7 } }
  const to = profile('r6')
  to.ads = convertAds(from, to, 'mouse', 5, 5)
  const back = convertAds(to, from, 'mouse', 5, 5)
  for (const key of ['1', '2', '4']) close(back[key], from.ads[key as '1'], 0.03)
})
test('Every law gives valid menu values and at least one scope', () => {
  for (const mode of ['mouse', 'pad'] as const)
    for (const a of games)
      for (const b of games) {
        const law = adsLaw(b.id, mode)
        const result = convertAds(profile(a.id), profile(b.id), mode, 5, 5)
        assert.equal(Object.keys(result).length, law?.keys.length ?? 0)
        for (const { key, min, max } of law?.keys ?? [])
          assert.ok(result[key] >= min && result[key] <= max, b.id + ' ' + key)
        assert.ok(sights(b.id, mode, true).every((s) => s.zoom >= 1.9))
        assert.equal(sights(b.id, mode, false).length, 1)
      }
})
test('The range uses the aiming multiplier for every scope', () => {
  for (const { id } of games)
    for (const mode of ['mouse', 'pad'] as const) {
      const law = adsLaw(id, mode)
      for (const stop of law ? sights(id, mode, true) : []) {
        const p = profile(id)
        const before = sightFactor(p, mode, stop, 50)
        p.ads[stop.key] = adsValue(p, law!, stop.key) / 2
        assert.ok(sightFactor(p, mode, stop, 50) < before * 0.8, `${id} ${mode} ${stop.label}`)
      }
    }
})
test('Stick response is matched by shape, not by the curve name', () => {
  for (const a of games)
    for (const b of games) {
      const src = controllerMenu(a.id),
        menu = controllerMenu(b.id)
      if (!src || !menu || !menu.curves.length) continue
      for (const curve of src.curves.length ? src.curves : (['standard'] as const)) {
        const from = { ...profile(a.id), curve },
          to = profile(b.id)
        matchControls(from, to)
        assert.ok(to.outer > to.inner)
        const matched = similarity(from, to)
        // No single curve with the copied thresholds is noticeably closer at the centre.
        if (src.zone === 'none' || menu.zone === 'none') continue
        assert.ok(to.inner >= Math.min(from.inner, 50), 'drift')
        assert.ok(matched > 60, `${a.id} ${curve} -> ${b.id} ${to.curve}: ${matched}`)
      }
    }
  const from = { ...profile('mw3'), curve: 'dynamic' as const, inner: 7, outer: 95 },
    to = profile('bf6')
  matchControls(from, to)
  assert.deepEqual([to.curve, to.inner, to.outer], ['dynamic', 7, 95])
  close(response(from, 0.5), response(to, 0.5))
})
test('A pistol aims and zooms the way each game does it', () => {
  for (const id of ['cs2', 'csgo', 'cs16', 'val', 'tf2', 'ow', 'rivals']) assert.ok(!pistolAims(id), id)
  for (const id of ['wz', 'bo7', 'bf6', 'apex', 'r6', 'pubg', 'halo']) assert.ok(pistolAims(id), id)
  // A slight zoom at least. The weapon stores 65 at 4:3, so wider views zoom in more.
  const cod = profile('wz')
  const pistol = sights('wz', 'pad', false)[0]
  close(magnification(cod, pistol), 1.224, 0.001)
  cod.fov = 120
  close(magnification(cod, pistol), 2.04, 0.01)
  cod.adsFov = 'affected'
  close(magnification(cod, pistol), 1.224, 0.001)
  const zoom = (id: string) => magnification(profile(id), sights(id, 'mouse', false)[0])
  close(zoom('bf6'), 1.5)
  assert.equal(sights('bf6', 'pad', false)[0].key, '1.5')
  close(zoom('bfV'), 1.25)
  const tangent = (angle: number) => Math.tan((angle * Math.PI) / 360)
  const eft = profile('tarkov')
  close(zoom('tarkov'), tangent(eft.fov) / tangent(eft.fov - 15))
  const rust = profile('rust')
  close(zoom('rust'), tangent(rust.fov) / tangent(rust.fov - 20))
  close(zoom('fn'), 1)
  // Siege narrows the vertical angle by 10% with iron sights.
  close(magnification(profile('r6'), sights('r6', 'mouse', false)[0]), 1.133, 0.001)
  close(magnification(profile('apex'), sights('apex', 'mouse', false)[0]), 1.28)
})
test('The aiming multiplier of the game works with a pistol too', () => {
  for (const { id } of games)
    for (const mode of ['mouse', 'pad'] as const) {
      const law = adsLaw(id, mode)
      if (!law || !pistolAims(id)) continue
      const p = profile(id),
        [stop] = sights(id, mode, false)
      const before = sightFactor(p, mode, stop, 50)
      p.ads[stop.key] = adsValue(p, law, stop.key) / 2
      assert.ok(sightFactor(p, mode, stop, 50) < before * 0.8, id + ' ' + mode)
    }
  // Turn rates 260 from the hip and 90 with a sight, then the zoom.
  const cod = profile('mw4')
  close(sightFactor(cod, 'pad', sights('mw4', 'pad', false)[0], 1.6), 90 / 260 / 1.2242, 0.001)
})
test('Call of Duty needs about 0.22 s to reach full turn speed', () => {
  const cod = profile('wz'),
    top = 455
  let rate = 0,
    time = 0
  while (rate < top) {
    rate = rampTurn(cod, rate, top, top, 0.001)
    time += 0.001
  }
  close(time, 260 / 1200, 0.002)
  assert.equal(rampTurn(cod, top, 0, top, 0.001), 0)
  assert.equal(rampTurn(profile('ow'), 0, top, top, 0.001), top)
})
