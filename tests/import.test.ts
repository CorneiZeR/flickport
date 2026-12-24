import test from 'node:test'
import assert from 'node:assert/strict'
import { gameFiles, readOptions } from '../src/import.ts'

const text = (value: string) => {
  const size = Buffer.alloc(4)
  size.writeInt32LE(value ? value.length + 1 : 0)
  return Buffer.concat([size, Buffer.from(value ? value + '\0' : '')])
}
const wide = (value: string) => {
  const size = Buffer.alloc(4)
  size.writeInt32LE(-(value.length + 1))
  return Buffer.concat([size, Buffer.from(value + '\0', 'utf16le')])
}
const file = (...pairs: Buffer[]) =>
  new Uint8Array(
    Buffer.concat([Buffer.from('GVAS\x03\0\0\0'), text('MapProperty'), ...pairs, text('None')]),
  ).buffer
const saved: Record<string, string> = {
  'Audio.VoiceChat.Input': '',
  'Controls.MouseSensitivity': '42.0',
  'Camera.FOV': '90.0',
  'Controls.MouseZoomSensitivity': '0.85',
  'Controls.MouseScopedZoomSensitivity': '0.6',
  'Controls.Mouse.FocalLengthSensitivityScaling': 'true',
  'Controls.Gamepad.LookSensitivityHorizontal': '350.0',
  'Controls.Gamepad.LookSensitivityVertical': '300.0',
  'Controls.Gamepad.ResponseCurve': 'EGamepadInputResponseCurve::Linear',
  'Controls.Gamepad.RightDeadzoneInner': '7.0',
  'Controls.Gamepad.LookBoostHorizontal': '220.0',
  'Controls.Gamepad.LookBoostVertical': '0.0',
  'Controls.Gamepad.LookBoostTime': '0.5',
  'Controls.Gamepad.LookAcceleration': '0.0',
  'Controls.Gamepad.ZoomLookBoostHorizontal': '35.0',
  'Controls.Gamepad.ZoomLookBoostVertical': '25.0',
  'Controls.Gamepad.ZoomLookBoostTIme': '0.8',
  'Controls.Gamepad.ZoomSensitivity': '0.55',
  'Controls.Gamepad.ScopedZoomSensitivity': '1.5',
  'Controls.Gamepad.FocalLengthSensitivityScaling': 'false',
}
const save = (changes: Record<string, string | undefined> = {}) =>
  file(
    ...Object.entries({ ...saved, ...changes }).flatMap(([key, value]) =>
      value === undefined ? [] : [text('GameplayOption.' + key), text(value)],
    ),
  )
const finals = gameFiles('finals')!

test('THE FINALS: the file name tells the store', () => {
  assert.equal(finals.owner('EmbarkOptionSaveGame.sav'), 'Steam')
  assert.equal(finals.owner('EmbarkOptionSaveGame_1234567890123456.sav'), 'Xbox')
  for (const name of [
    'EmbarkOptionSaveGame_PreUpgrade.sav',
    'EmbarkOptionSaveGame_1234567890123456_PreUpgrade.sav',
    'DialogueHistory.sav',
    'GameUserSettings.ini',
  ])
    assert.equal(finals.owner(name), null, name)
  assert.equal(gameFiles('cs2'), undefined)
})
test('THE FINALS: mouse settings', () => {
  assert.deepEqual(finals.read(save(), 'mouse'), {
    sens: 42,
    profile: { fov: 90, ads: { ads: 85, scoped: 60 }, focal: true },
    check: [],
  })
})
test('THE FINALS: controller settings', () => {
  assert.deepEqual(finals.read(save(), 'pad'), {
    sens: 350,
    y: 300,
    profile: {
      fov: 90,
      curve: 'linear',
      inner: 7,
      boost: 220,
      boostY: 0,
      ramp: 0.5,
      zoomBoost: 35,
      zoomBoostY: 25,
      zoomRamp: 0.8,
      ads: { ads: 55, scoped: 150 },
      focal: false,
      acceleration: 0,
    },
    check: [],
  })
})
test('values that cannot be carried over exactly are reported', () => {
  const mouse = finals.read(
    save({
      'Controls.MouseSensitivity': '42.4',
      'Camera.FOV': undefined,
      'Controls.MouseScopedZoomSensitivity': '2.5',
      'Controls.Mouse.FocalLengthSensitivityScaling': undefined,
    }),
    'mouse',
  )!
  assert.equal(mouse.sens, 42)
  assert.equal(mouse.profile.fov, undefined)
  assert.equal(mouse.profile.focal, undefined)
  assert.deepEqual(mouse.profile.ads, { ads: 85, scoped: 200 })
  assert.deepEqual(mouse.check, [
    'Mouse Look Sensitivity',
    'Field of View',
    'Mouse Scoped Zoom Sensitivity',
    'Mouse Focal Length Sensitivity Scaling',
  ])
  const pad = finals.read(
    save({
      'Controls.Gamepad.LookSensitivityHorizontal': '9000.0',
      'Controls.Gamepad.ResponseCurve': 'EGamepadInputResponseCurve::New',
      'Controls.Gamepad.LookAcceleration': '0.5',
      'Controls.Gamepad.ZoomLookBoostTIme': undefined,
    }),
    'pad',
  )!
  assert.equal(pad.sens, 750)
  assert.equal(pad.profile.curve, undefined)
  assert.equal(pad.profile.acceleration, undefined)
  assert.deepEqual(pad.check, [
    'Look Sensitivity Horizontal',
    'Look Response Curve',
    'Zoom Look Boost Ramp-up Time',
    'Look Acceleration',
  ])
})
test('THE FINALS: the scaling switch of each device is read separately', () => {
  const data = save({
    'Controls.Mouse.FocalLengthSensitivityScaling': 'false',
    'Controls.Gamepad.FocalLengthSensitivityScaling': 'true',
  })
  assert.equal(finals.read(data, 'mouse')!.profile.focal, false)
  assert.equal(finals.read(data, 'pad')!.profile.focal, true)
})
test('a file without the sensitivity or of another format is refused', () => {
  assert.equal(finals.read(save({ 'Controls.MouseSensitivity': undefined }), 'mouse'), null)
  assert.equal(finals.read(save({ 'Controls.MouseSensitivity': '' }), 'mouse'), null)
  assert.equal(
    finals.read(new TextEncoder().encode('[Settings]\nx=1').buffer as ArrayBuffer, 'mouse'),
    null,
  )
  assert.equal(finals.read(new ArrayBuffer(0), 'mouse'), null)
})
test('text in UTF-16 and a cut file are read safely', () => {
  const options = readOptions(
    file(text('GameplayOption.Name'), wide('Игрок'), text('GameplayOption.Next'), text('1')),
  )!
  assert.deepEqual(
    [...options],
    [
      ['Name', 'Игрок'],
      ['Next', '1'],
    ],
  )
  const whole = save()
  for (let size = 0; size < whole.byteLength; size += 7) finals.read(whole.slice(0, size), 'mouse')
})
