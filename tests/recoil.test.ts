import assert from 'node:assert/strict'
import test from 'node:test'
import { createRecoil, type Kick } from '../src/recoil.ts'

const kick: Kick = {
  back: 0.03,
  up: 0.01,
  pitch: 0.1,
  yaw: 0.02,
  roll: 0.04,
  view: 0.01,
  tilt: 0.01,
  rate: 12,
}
const middle = () => 0.5
function peak(shots: number, dt: number) {
  const recoil = createRecoil()
  let top = 0
  for (let n = 0; n < shots; n++) {
    recoil.fire(kick, middle)
    for (let t = 0; t < 0.12; t += dt) {
      recoil.update(dt)
      top = Math.max(top, recoil.get('pitch'))
    }
  }
  for (let t = 0; t < 1.5; t += dt) recoil.update(dt)
  return { top, rest: Math.abs(recoil.get('pitch')) }
}
test('A shot reaches its peak and the weapon returns to rest', () => {
  // The same at 144 and at 30 frames per second.
  for (const dt of [1 / 144, 1 / 60, 1 / 30]) {
    const { top, rest } = peak(1, dt)
    assert.ok(Math.abs(top - kick.pitch) < 0.008, `${dt}: ${top}`)
    assert.ok(rest < 1e-4)
  }
})
test('Quick shots stack up but stay limited', () => {
  assert.ok(peak(3, 1 / 60).top > kick.pitch * 1.1)
  assert.ok(peak(30, 1 / 60).top < kick.pitch * 2.6)
})
