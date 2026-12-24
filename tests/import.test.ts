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
const finals = gameFiles('finals', 'mouse')!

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
  assert.equal(gameFiles('val', 'mouse'), undefined)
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

const plain = (content: string) => new Uint8Array(Buffer.from(content)).buffer
const codSettings: Record<string, string> = {
  MouseHorizontalSensibility: '6.250000',
  MouseVerticalSensibility: '0.800000',
  MouseMonitorDistanceCoeff: '1.333333',
  MouseAcceleration: '0.000000',
  MouseFilter: '2.000000',
  MouseSmoothing: 'true',
  Fov: '105.000000',
  ADSFovScaling: 'true',
  ADSSensitivity: '0.900000',
  ADSLowZoomSensitivity: '0.850000',
  ADS2xZoomSensitivity: '1.000000',
  ADS4xZoomSensitivity: '1.100000',
  ADS6xZoomSensitivity: '1.000000',
  ADS8xZoomSensitivity: '1.000000',
  ADSHighZoomSensitivity: '1.200000',
}
test('Call of Duty: both forms of the text file give the same settings', () => {
  const lines = (form: (key: string, value: string) => string) =>
    plain(
      Object.entries(codSettings)
        .map(([key, value]) => '// About the setting\r\n' + form(key, value))
        .join('\r\n\r\n'),
    )
  const fresh = lines((key, value) => `${key}@1;24278;7764 = ${value} // 0.010000 to 100.000000`)
  const old = lines((key, value) => `${key}:0.0 = "${value}" // 0.010000 to 100.000000`)
  const expected = {
    sens: 6.25,
    profile: {
      fov: 105,
      vertical: 0.8,
      coefficient: 1.33,
      accel: 0,
      filtering: 2,
      zoomAll: 0.9,
      ads: { 1: 0.85, 2: 1, 4: 1.1, 6: 1, 8: 1, 10: 1.2 },
      smoothing: true,
      adsFov: 'affected',
    },
    check: [],
  }
  for (const id of ['bo7', 'wz', 'bo6', 'mw3']) {
    assert.deepEqual(gameFiles(id, 'mouse')!.read(fresh, 'mouse'), expected, id)
    assert.equal(gameFiles(id, 'pad'), undefined)
  }
  assert.deepEqual(gameFiles('mw2', 'mouse')!.read(old, 'mouse'), expected)
  assert.equal(gameFiles('bo7', 'mouse')!.read(plain('1'), 'mouse'), null)
  assert.equal(gameFiles('bo7', 'mouse')!.owner('g.p.cod25.1.0.l.txt1'), 'PC')
  assert.equal(gameFiles('bo7', 'mouse')!.owner('g.p.cod25.pm.1.0.l.txt0'), null)
})
test('Battlefield 6: the file turns into menu numbers', () => {
  const zooms = [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10]
  const settings: Record<string, string> = {
    'Render.FieldOfViewVertical': '59.000000',
    'Input.MouseSensitivity': '0.015000',
    'Input.UniformSoldierAiming': '1',
    'Input.UniformSoldierAimingCoefficient': '1.780000',
    'Input.SoldierZoomSensitivityAll': '0.820000',
    'Input.VerticalSoldierMouseRatio': '0.900000',
    'Input.VerticalSoldierStickRatio': '0.560000',
    'Input.GamepadRightStickDeadzoneCenter': '0.080000',
    'Input.GamepadRightStickDeadzoneAxis': '0.060000',
    'Input.GamepadRightStickMaxThreshold': '1.000000',
    'Input.StickAimingAccelerationAmount': '0.700000',
    'Input.ControllerAimingCurveSoldier': '0',
    'Input.JoystickSensitivity': '1.750000',
  }
  for (const zoom of zooms)
    settings['Input.SoldierZoomSensitivity' + zoom.toFixed(2).replace('.', 'x')] = '1.000000'
  const save = (changes = {}) =>
    plain(
      Object.entries({ ...settings, ...changes })
        .map(([key, value]) => `Gst${key} ${value}`)
        .join('\n'),
    )
  const { read, owner } = gameFiles('bf6', 'pad')!
  const ads = Object.fromEntries(zooms.map((zoom) => [zoom, 100]))
  const shared = { fov: 90, zoomAll: 82, coefficient: 178, ads }
  assert.deepEqual(read(save(), 'mouse'), {
    sens: 20,
    profile: { ...shared, vertical: 0.9 },
    check: [],
  })
  // The number in the menu cannot be told from the file, so the visitor is asked to look.
  assert.deepEqual(read(save(), 'pad'), {
    profile: {
      ...shared,
      ratio: 56,
      inner: 8,
      axial: 6,
      outer: 100,
      acceleration: 70,
      curve: 'standard',
    },
    check: ['Infantry Aim Sensitivity'],
  })
  const changed = save({ 'Input.ControllerAimingCurveSoldier': '3', 'Input.UniformSoldierAiming': '0' })
  assert.deepEqual(read(changed, 'pad')!.check, [
    'Uniform Infantry Aiming',
    'Infantry Aim Sensitivity',
    'Infantry Aim Input Curve',
  ])
  assert.equal(read(plain('GstRender.FieldOfViewVertical 59'), 'mouse'), null)
  assert.equal(owner('PROFSAVEbf6mp_profile'), 'Multiplayer')
  assert.equal(owner('PROFSAVEbf6mp'), null)
})
test('Counter-Strike 2, Deadlock and Titanfall 2', () => {
  const vcfg = (sens: string, more = '') =>
    plain(
      `"config"\r\n{\r\n\t"convars"\r\n\t{\r\n\t\t"joy_yaw_sensitivity"\t\t"3.0"\r\n\t\t"m_yaw"\t\t"0.022000"\r\n${more}\t\t"sensitivity"\t\t"${sens}"\r\n\t\t"zoom_sensitivity_ratio"\t\t"0.819000"\r\n\t}\r\n}`,
    )
  assert.deepEqual(gameFiles('cs2', 'mouse')!.read(vcfg('1.250000'), 'mouse'), {
    sens: 1.25,
    profile: { ads: { zoom: 0.819 } },
    check: [],
  })
  const scaled = vcfg('1.250000', '\t\t"sensitivity_y_scale"\t\t"0.500000"\r\n')
  assert.deepEqual(gameFiles('deadlock', 'mouse')!.read(scaled, 'mouse'), {
    sens: 1.25,
    profile: {},
    check: ['sensitivity_y_scale'],
  })
  const titanfall = plain('bind "MOUSE1" "+attack"\nm_acceleration "0"\nmouse_sensitivity "5"\n')
  assert.deepEqual(gameFiles('titanfall', 'mouse')!.read(titanfall, 'mouse'), {
    sens: 5,
    profile: {},
    check: ['Field of View'],
  })
})
