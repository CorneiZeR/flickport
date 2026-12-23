import assert from 'node:assert/strict'
import test from 'node:test'
import { buttons, isPlayStation, shortName } from '../src/gamepad.ts'

const sony = [
  'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',
  'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',
  '054c-0ce6-DualSense Wireless Controller',
  '54c-9cc-Wireless Controller',
  'DUALSHOCK 4 Wireless Controller Extended Gamepad',
  'Wireless Controller Extended Gamepad',
]
const other = [
  'Xbox 360 Controller (XInput STANDARD GAMEPAD)',
  'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)',
  'Xbox Wireless Controller Extended Gamepad',
  '045e-0b13-Xbox Wireless Controller',
]
test('PlayStation controllers are recognised in every browser format', () => {
  for (const id of sony) assert.ok(isPlayStation(id), id)
  for (const id of other) assert.ok(!isPlayStation(id), id)
  assert.equal(buttons('auto', sony[0], false).fire, 'R2')
  assert.equal(buttons('auto', other[0], false).fire, 'RT')
  assert.equal(buttons('ps', other[0], true).fire, 'R1')
})
test('Controller names are readable', () => {
  assert.equal(shortName(sony[0]), 'DualSense Wireless Controller')
  assert.equal(shortName(sony[1]), 'DualShock 4')
  assert.equal(shortName(sony[3]), 'DualShock 4')
  assert.equal(shortName(other[0]), 'Xbox 360 Controller')
  assert.equal(shortName(other[3]), 'Xbox Wireless Controller')
})
