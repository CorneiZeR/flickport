import assert from 'node:assert/strict'
import test from 'node:test'
import { createAssist, type Target } from '../src/assist.ts'

const dt = 1 / 60
const still = { x: 0, y: 0 }
// Runs the assist for a while and returns how far the view has turned.
function run(target: Target, turn: { x: number; y: number }, sight: boolean, frames: number) {
  const assist = createAssist()
  const at = { x: 0, y: 0 }
  for (let i = 0; i < frames; i++) {
    const seen = [{ ...target, x: target.x - at.x, y: target.y - at.y }]
    const by = assist.move(seen, turn, 3, sight, dt)
    at.x += by.x
    at.y += by.y
  }
  return at
}

test('Aim assist does nothing without the stick from the hip', () => {
  assert.deepEqual(run({ x: 1, y: 1, size: 2 }, still, false, 60), still)
})
test('Raising the sight nudges the aim once and only near a target', () => {
  const near = run({ x: 2, y: 0, size: 2 }, still, true, 60)
  assert.ok(near.x > 0.5 && near.x < 0.7, String(near.x))
  // It never finishes the aim by itself, however long the button is held.
  assert.deepEqual(run({ x: 2, y: 0, size: 2 }, still, true, 600), near)
  assert.ok(run({ x: 4.5, y: 0, size: 2 }, still, true, 60).x <= 0.801)
  assert.deepEqual(run({ x: 6, y: 0, size: 2 }, still, true, 60), still)
})
test('The stick slows down on a target and keeps its speed away from it', () => {
  const assist = createAssist()
  const on = assist.move([{ x: 0, y: 0, size: 2 }], { x: 60, y: 0 }, 3, false, dt)
  assert.ok(Math.abs(on.x - 0.82) < 1e-9)
  const away = assist.move([{ x: 20, y: 0, size: 2 }], { x: 60, y: 0 }, 3, false, dt)
  assert.ok(Math.abs(away.x - 1) < 1e-9)
})
test('Passing by a target pulls slightly towards it', () => {
  const past = run({ x: 5, y: 1.5, size: 2 }, { x: 40, y: 0 }, false, 20)
  assert.ok(past.y > 0.05 && past.y < 0.6, String(past.y))
  assert.ok(past.x > 10)
})
