import { controllerMenu, curveIds, zoneFactor, cameraMenu } from '../src/menus.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  defaults,
  profile,
  conversion,
  games,
  limits,
  speed,
  mouseGain,
  matchControls,
  verticalConversion,
  picture,
  screen,
  shape,
  padTrust,
  filterMouse,
  stick,
  codScale,
} from '../src/model.ts'

function close(x: number, y: number, epsilon = 1e-8) {
  assert.ok(Math.abs(x - y) < epsilon, `${x} ≠ ${y}`)
}

test('CS2 → Warzone, physical distance and separate DPI', () => {
  const data = defaults('mouse')
  close(conversion(data, 'mouse').result, 5)
  close(360 / conversion(data, 'mouse').input, 34.63636363636)
  data.to.dpi = 1600
  close(conversion(data, 'mouse').result, 2.5)
  data.from.dpi = 1600
  close(conversion(data, 'mouse').result, 5)
})

test('Battlefield offset, rounding and minimum', () => {
  const data = defaults('mouse')
  data.to = profile('bf6')
  data.sens = 1.2
  close(conversion(data, 'mouse').result, 13.9)
  data.to = profile('bf1')
  data.sens = 3
  close(conversion(data, 'mouse').result, 15.9)
  data.sens = 0.1
  const c = conversion(data, 'mouse')
  assert.equal(c.result, 0)
  assert.ok(c.outside && c.output > 0)
})
test('Published reference points', () => {
  // [game, sensitivity, DPI, cm per 360, tolerance]
  for (const [id, sens, dpi, cm, eps] of [
    ['cs2', 1, 800, 51.95, 0.01],
    ['val', 0.314, 800, 52.0, 0.01],
    ['bf6', 0.009791 / 0.00075, 1400, 26.1456, 0.001],
    ['bf4', 0.010985 / 0.0015, 800, (9826 / 800) * 2.54, 0.01],
    ['bf3', 0.0645, 800, (9826 / 800) * 2.54, 0.05],
    ['bf3', 0.06, 1800, 14.8, 0.05],
  ] as const)
    close(360 / speed(profile(id, dpi), sens, 'mouse'), cm, eps)
})
test('PUBG scale is exponential and inverts through rounding', () => {
  const p = profile('pubg')
  close(speed(p, 100, 'mouse') / speed(p, 50, 'mouse'), 10)
  const data = { from: profile('cs2'), to: p, sens: 1.5, y: 1 }
  const c = conversion(data, 'mouse')
  assert.ok(Math.abs(c.error) < 2.4 && !c.outside)
  const back = conversion({ from: p, to: data.from, sens: c.result, y: 1 }, 'mouse')
  close(back.result, 1.5, 0.035)
})
test('Siege multiplier unit rescales the slider', () => {
  const p = profile('r6')
  const base = speed(p, 10, 'mouse')
  p.unit = 0.01
  close(speed(p, 20, 'mouse'), base)
})
test('All mouse scales invert within half a step or report a bound', () => {
  for (const src of games)
    for (const dst of games) {
      const from = profile(src.id),
        to = profile(dst.id)
      const c = conversion({ from, to, sens: src.max * 0.031, y: 1 }, 'mouse')
      const lim = limits(to, 'mouse')
      assert.ok(c.result >= lim.min && c.result <= lim.max)
      if (!c.outside)
        assert.ok(
          Math.abs(c.input - c.output) <=
            (speed(to, c.result + lim.step, 'mouse') - speed(to, c.result, 'mouse')) * 0.52 + 1e-9,
        )
    }
})
test('Two-point calibration interpolates angular speed, not distance', () => {
  const data = defaults('mouse')
  Object.assign(data.from, { measured: true, a: 1, b: 2, cmA: 60, cmB: 30 })
  close(speed(data.from, 1.5, 'mouse'), 9)
  Object.assign(data.to, { measured: true, a: 10, b: 20, cmA: 60, cmB: 30 })
  close(conversion(data, 'mouse').result, 15)
})
test('Field of view affects hipfire only where the engine does it', () => {
  for (const g of games) {
    const p = profile(g.id)
    const before = speed(p, limits(p, 'mouse').max, 'mouse')
    p.fov += 7
    const changed = Math.abs(speed(p, limits(p, 'mouse').max, 'mouse') - before) > 1e-9
    assert.equal(changed, ['pubg', 'rust', 'arc', 'delta'].includes(g.id), g.id)
  }
  // CS2 1.0 is 22 in THE FINALS at any FOV.
  close(conversion({ from: profile('cs2'), to: profile('finals'), sens: 1, y: 1 }, 'mouse').result, 22)
})
test('CS2 has no custom acceleration, CoD applies its preview and filters', () => {
  const cs = profile('cs2'),
    cod = profile('mw3')
  cs.accel = cod.accel = 1
  close(mouseGain(cs, 50), 1)
  close(mouseGain(cod, 50), 1.5)
  cod.filtering = 1
  close(filterMouse(cod, 0, 10), 5)
})
test('Controller scale conversions work in both directions', () => {
  const data = defaults('pad')
  for (const [i, n] of codScale.entries()) {
    close(conversion(data, 'pad', i + 1).result, n)
    close(conversion({ ...data, from: data.to, to: data.from }, 'pad', n).result, i + 1)
  }
})
test('Stick dead zone, radial response, ramp and diagonal clamp', () => {
  const p = profile('bf6')
  p.axial = 0
  p.inner = 10
  p.outer = 90
  p.acceleration = 100
  p.curve = 'standard'
  close(stick(p, 0.08, 0.04, 0).x, 0)
  // Full acceleration adds 41% to the base speed at the edge and nothing before it.
  close(stick(p, 0.5, 0, 0).x, 0.25 / 1.41)
  close(stick(p, 0.5, 0, 1000).x, 0.25 / 1.41)
  close(stick(p, 1, 0, 0).x, 1 / 1.41)
  close(stick(p, 1, 1, 1000).x, Math.SQRT1_2)
})
test('Measured gamepad anchors are interpolated as angular rates', () => {
  const data = defaults('pad')
  data.from = profile('bf6')
  Object.assign(data.from, { timed: true, ref: 20, seconds: 2, second: true, ref2: 60, seconds2: 1 })
  close(speed(data.from, 40, 'pad'), 270)
  close(conversion(data, 'pad', 40).result, 1.04) // 270 / 260
})
test('Different curves retain their endpoints and are monotone', () => {
  const p = profile('mw3')
  for (const name of curveIds) {
    p.curve = name
    let prev = 0
    for (let i = 0; i <= 100; i++) {
      const v = stick(p, i / 100, 0, 500).x
      assert.ok(v >= prev - 1e-12)
      prev = v
    }
    close(prev, 1)
  }
})
test('CS2 projects the chosen aspect ratio without an FOV slider', () => {
  assert.equal(cameraMenu('cs2'), undefined)
  assert.equal(controllerMenu('cs2'), undefined)
  const p = profile('cs2')
  close(screen(p).vertical, 73.7398, 0.001)
  close(screen(p).stretch, 1)
  p.resolution = '1280x960'
  close(screen(p).stretch, 0.75)
  close(picture(p).shape, 16 / 9)
  // Black bars keep the proportions and the speed of the picture.
  p.bars = true
  close(screen(p).stretch, 1)
  close(picture(p).shape, 4 / 3)
  const cod = profile('wz')
  cod.fov = 120
  close(screen(cod).vertical, 88.5, 0.05)
})
test('Stick ranges, curve options and deadzone units are game-specific', () => {
  assert.equal(limits(profile('bocw'), 'pad').step, 0.25)
  assert.equal(limits(profile('bo4'), 'pad').max, 14)
  assert.equal(limits(profile('finals'), 'pad').max, 750)
  assert.equal(zoneFactor(profile('mw2'), 'inner'), 100)
  assert.equal(zoneFactor(profile('mw3'), 'inner'), 1)
  const p = profile('mw3'),
    to = profile('wz')
  p.curve = 'dynamic'
  p.inner = 12
  matchControls(p, to)
  assert.equal(to.curve, 'dynamic')
  close(to.inner, 12)
  const finals = profile('finals')
  matchControls(p, finals)
  assert.ok(controllerMenu('finals')!.curves.includes(finals.curve))
  assert.notEqual(finals.curve, 'dynamic')
  assert.ok(shape('dynamic', 0.25) > shape('linear', 0.25))
  assert.ok(shape('dynamic', 0.75) < shape('linear', 0.75))
})
test('Published stick speeds', () => {
  const ow = profile('ow')
  close(speed(ow, 50, 'pad'), 375)
  close(speed(ow, 0, 'pad'), 150)
  ow.curve = 'linear'
  close(speed(ow, 50, 'pad', 'y'), 225)
  close(speed(profile('apex'), 3, 'pad'), 160)
  close(speed(profile('apex'), 4, 'pad', 'y'), 200)
  close(speed(profile('wz'), 1.6, 'pad'), 416)
  close(speed(profile('mw3'), 6, 'pad'), 416)
  // Extra yaw is reached after the ramp and only on the horizontal axis.
  close(stick(profile('apex'), 1, 0, 330).extraX, 220)
  close(stick(profile('apex'), 0, 1, 330).extraY, 0)
  assert.equal(padTrust(profile('bf6'), 30), 'unknown')
  assert.equal(padTrust(profile('apex'), 8), 'unknown')
})
test('A published built-in dead zone is reproduced, an unknown one is not', () => {
  const to = profile('wz')
  matchControls(profile('ow'), to)
  assert.ok(to.inner >= 27)
  matchControls(profile('destiny'), to)
  assert.equal(to.inner, profile('wz').inner)
})
test('Battlefield has one sensitivity and optional calculated vertical ratio', () => {
  const data = defaults('pad')
  data.to = profile('bf6')
  data.y = 2
  const b = verticalConversion(data)
  assert.ok(b.ratio! > 0 && Math.abs(b.error) < 2.5)
  data.to = profile('bf4')
  assert.equal(verticalConversion(data).ratio, null)
  close(verticalConversion(data).output, conversion(data, 'pad').output)
})
test('THE FINALS boosts and Battlefield axial deadzone affect simulation', () => {
  const p = profile('finals')
  p.boost = 100
  p.boostY = 50
  close(stick(p, 1, 0, 250).extraX, 50)
  close(stick(p, 0, 1, 500).extraY, 50)
  // While aiming the game uses a second set of the same settings.
  Object.assign(p, { zoomBoost: 40, zoomBoostY: 20, zoomRamp: 1 })
  close(stick(p, 1, 0, 500, 1).extraX, 20)
  close(stick(p, 0, 1, 1000, 1).extraY, 20)
  close(stick(p, 1, 0, 2000, 0.5).extraX, 70)
  const arc = profile('arc')
  arc.boost = 100
  close(stick(arc, 1, 0, 1000, 1).extraX, stick(arc, 1, 0, 1000).extraX)
  // Games without boost turn it off, the others hand over the one they use with a sight.
  matchControls(profile('wz'), p)
  assert.deepEqual([p.boost, p.boostY, p.zoomBoost, p.zoomBoostY], [0, 0, 0, 0])
  matchControls(arc, p)
  assert.ok(p.boost > 0)
  assert.equal(p.zoomBoost, p.boost)
  const bf = profile('bf2042')
  bf.axial = 15
  close(stick(bf, 0.1, 0.7, 50).x, 0)
})
test('Battlefield 6 turns as far as in the side-by-side test from issue 1', () => {
  const p = profile('bf6')
  Object.assign(p, { inner: 5, axial: 0, acceleration: 70 })
  const turned = (time: number) => {
    const dt = 1 / 240
    let angle = 0,
      held = 0
    for (let at = 0; at < time; at += dt) {
      const v = stick(p, 1, 0, held)
      held += dt * 1000
      angle += v.x * speed(p, 38, 'pad') * dt
    }
    return angle
  }
  // The old model made 220° in this time while the game made 180°.
  close(turned(0.682), 180, 3)
  // The slow turn already matched and stays the same: 380 / 1.7 before the curve.
  const slow = stick(p, 0.5, 0, 0).x * speed(p, 38, 'pad')
  close(slow, (380 / 1.7) * ((50 - 5) / 95) ** 2)
})
test('Battlefield acceleration changes horizontal speed at the edge only', () => {
  const p = profile('bf6')
  assert.equal(p.acceleration, 70)
  const [x, y] = [speed(p, 38, 'pad'), speed(p, 38, 'pad', 'y')]
  p.acceleration = 0
  close(speed(p, 38, 'pad'), y)
  close(speed(p, 38, 'pad', 'y'), y)
  assert.ok(x > y)
  // The aim ratio is a share of the speed without acceleration.
  const data = { from: profile('bf6'), to: profile('bf2042'), sens: 38, y: 1 }
  data.from.ratio = 56
  matchControls(data.from, data.to)
  assert.equal(data.to.acceleration, 70)
  assert.equal(conversion(data, 'pad').result, 38)
  assert.equal(verticalConversion(data).ratio, 56)
})
test('Fortnite and ARC Raiders boosts use the units of the look speed', () => {
  const fn = profile('fn')
  Object.assign(fn, { boost: 20, boostY: 10, ramp: 0.5 })
  close(stick(fn, 1, 0, 0).extraX, 0)
  close(stick(fn, 1, 0, 500).extraX, speed(fn, 20, 'pad'))
  close(stick(fn, 0, 1, 250).extraY, speed(fn, 10, 'pad') / 2)
  close(stick(fn, 0.9, 0, 500).extraX, 0)
  const arc = profile('arc')
  matchControls(fn, arc)
  close(stick(arc, 1, 0, 500).extraX, stick(fn, 1, 0, 500).extraX, 2)
  // A game without the setting gives none.
  matchControls(profile('wz'), arc)
  assert.equal(arc.boost, 0)
})
test('BF6 updated mouse scale and gamepad scale are independent', () => {
  const p = profile('bf6')
  assert.equal(limits(p, 'mouse').max, 200)
  assert.equal(limits(p, 'pad').max, 100)
})
test('Every pad pair produces valid native settings at the example sensitivities', () => {
  for (const a of games)
    for (const b of games) {
      const m = controllerMenu(a.id),
        n = controllerMenu(b.id)
      if (!m || !n) continue
      const data = { from: profile(a.id), to: profile(b.id), sens: m.x, y: m.y }
      matchControls(data.from, data.to)
      if (n.curves.length) assert.ok(n.curves.includes(data.to.curve))
      for (const c of [conversion(data, 'pad'), verticalConversion(data)]) {
        assert.ok(c.result >= n.min && c.result <= n.max)
        close(c.result / n.step, Math.round(c.result / n.step))
        assert.ok(c.output > 0)
      }
    }
})

test('1.75 is accepted exactly where the game has a fractional scale', () => {
  const fits = (id: string, mode: 'mouse' | 'pad') => {
    const { min, max, step } = limits(profile(id), mode)
    return min <= 1.75 && max >= 1.75 && Math.abs(1.75 / step - Math.round(1.75 / step)) < 1e-6
  }
  const pads = games.filter((g) => controllerMenu(g.id) && fits(g.id, 'pad')).map((g) => g.id)
  assert.deepEqual(pads.sort(), ['bo6', 'bo7', 'bocw', 'mw4', 'wz'])
  for (const id of ['finals', 'destiny', 'r6', 'pubg'])
    assert.equal(limits(profile(id), 'mouse').step, 1)
  assert.equal(limits(profile('arc'), 'mouse').max, 100)
})
test('Every game has a logo', async () => {
  const { access } = await import('node:fs/promises')
  for (const g of games) await access(new URL(`../src/logos/${g.id}.webp`, import.meta.url))
})
