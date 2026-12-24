type Keys = Record<'fire' | 'aim' | 'weapon' | 'zoom' | 'change', string>
const and = (names: string[]) => names.join(' and ')
const en = {
  language: 'Language',
  device: 'Input device',
  mouse: 'Mouse',
  pad: 'Controller',
  soundOn: 'Turn sound on',
  soundOff: 'Turn sound off',
  games: 'Game settings',
  swap: 'Swap games',
  range: 'Range',
  canvas: 'Range for testing sensitivity',
  fps: 'Frames per second and frame time',
  whose: 'Whose settings drive the camera',
  switchSettings: 'Switch settings',
  reset: 'Reset the range',
  mouseSettings: 'Mouse settings',
  padSettings: 'Controller settings',
  rangeSettings: 'Range settings',
  fullscreen: 'Full screen',
  collapse: 'Exit full screen',
  loading: 'Loading the range',
  storage: 'Save your settings in this browser?',
  storageText:
    'The site can remember your games, sensitivity and language for the next visit. No cookies and no tracking, and nothing is sent anywhere.',
  storageYes: 'Save',
  storageNo: 'Don’t save',
  storageLink: 'Data storage',
  close: 'Close',
  cm: 'cm',
  s: 's',
  ms: 'ms',

  from: 'Source game',
  to: 'Target game',
  resolution: 'Resolution',
  format: 'Aspect ratio',
  own: 'Custom',
  width: 'Width',
  height: 'Height',
  scaling: 'Scaling',
  stretched: 'Stretched',
  bars: 'Black bars',
  wholeScreen: 'Whole screen',
  noStretch: 'VALORANT fills the screen but does not stretch the world.',
  pictureNote:
    'Use your in-game values. Resolution only changes sharpness, and the aspect ratio does not change the mouse distance for a full turn. A stretched picture does move faster sideways: about 33% for 4:3 on a 16:9 monitor. With black bars it does not. Full screen makes the range larger but keeps its resolution and shape.',
  fov: 'In-game field of view',
  rotation: 'Stick rotation',
  curve: 'Response curve',
  sens: 'Sensitivity',
  profileSens: 'Sensitivity in the profile file',
  joystickSens: 'Joystick sensitivity',
  infantrySens: 'Infantry sensitivity',
  lookSens: 'Look sensitivity',
  dpi: 'Mouse DPI',
  horizontal: 'Horizontal',
  vertical: 'Vertical',
  cmTurn: 'cm/360°',
  sTurn: 's/360° in the test',
  more: 'Advanced',
  copy: 'Copy',
  copyFailed: (value: string) => `Value to copy: ${value}`,

  unit: 'Sensitivity multiplier',
  accel: 'Mouse acceleration',
  filtering: 'Mouse filtering',
  smoothing: 'Mouse smoothing',
  off: 'Off',
  on: 'On',
  processing:
    'The range models mouse processing approximately. For repeatable results, turn it off both in the game and here.',
  stickMin: 'Right stick min',
  stickMax: 'Right stick max',
  centerDead: 'Center deadzone',
  axialDead: 'Axial deadzone',
  maxInput: 'Max input threshold',
  innerDead: 'Inner deadzone',
  rightDead: 'Right stick deadzone',
  ratio: 'Vertical aim ratio',
  stickAccel: 'Stick acceleration',
  sideAccel: 'Left / right acceleration',
  lookAccel: 'Look acceleration',
  boost: 'Horizontal boost',
  boostY: 'Vertical boost',
  ramp: 'Ramp-up time',
  zoomBoost: 'Horizontal boost with a sight',
  zoomBoostY: 'Vertical boost with a sight',
  zoomRamp: 'Ramp-up time with a sight',
  graph: 'Stick response',
  rightStick: 'Right stick',
  response: 'Response',
  graphNote: 'The graph shows the approximate response before acceleration.',
  fixedNote: 'This game uses a fixed response model.',
  autoOn: 'Auto-match is on',
  autoOff: 'Auto-match the response',

  measure: 'Refine with my own measurements',
  measureMouse:
    'Replace the examples with the distance for one full turn at two settings. Use a higher sensitivity for the second one.',
  measurePad:
    'Replace the example with the time of one full turn at full stick deflection, after acceleration. Turn boost off while measuring.',
  sensN: (n: number) => `Sensitivity ${n}`,
  pathN: (n: number) => `Distance ${n}`,
  turnTime: 'Turn time',
  turnTime2: 'Turn time 2',
  second: 'Second measurement',

  search: 'Search games',
  notFound: 'Game not found',

  modelFailed: 'Could not load the model. Reload the page. The converter still works.',
  webglFailed:
    'Could not start 3D. Check WebGL 2 and hardware acceleration in your browser. The converter still works.',
  matchTitle: 'Keep the same',
  matchTurn: 'Full turn',
  matchView: 'Speed at the crosshair',
  mouseY: 'Vertical sensitivity',
  mouseYRatio: 'Vertical multiplier',
  mouseX: 'Horizontal multiplier',
  turned: 'Turned since the last reset',
  perTurn: 'per 360°',
  connected: (name: string) => `${name} connected`,
  connect: 'To test the settings on the range, connect a controller and press any button on it.',
  padReady: 'Controller connected',
  padWaiting: 'Waiting for a controller',
  start: 'Start test',
  stop: 'Stop',
  finish: 'Finish',
  resetShort: 'Reset',
  tips: (k: Keys) =>
    `${k.fire} shoot, ${k.aim} aim, ${k.weapon} weapon, ${k.zoom} scope zoom, ${k.change} switch game`,
  lmb: 'LMB',
  rmb: 'RMB',
  wheel: 'Wheel',
  ads: 'Multiplier when aiming',
  adsNone:
    'The aiming formula of this game is not published. On the range the speed at the crosshair stays the same as from the hip.',
  focal: 'Focal Length Sensitivity Scaling',
  zoomAll: 'All zooms together',
  adsFov: 'Field of view with a sight',
  independent: 'Independent',
  affected: 'Affected',
  noSights: 'Pistols have no sights in this game. Press Q or Y / △ for the rifle.',
  adsZoom: 'Zoom sensitivity',
  adsScoped: 'Scoped',
  coefficient: 'Monitor distance coefficient',
  similar: 'Stick response match',

  warn: {
    stick: 'The stick maximum must be greater than the deadzone.',
    path: 'Use a higher sensitivity for the second measurement. The mouse distance must get shorter.',
    time: 'Use a higher sensitivity for the second measurement. The turn time must get shorter.',
    limits: (min: string, max: string, step: string) =>
      `Allowed range: ${min} to ${max}${step ? `, step ${step}` : ''}.`,
    whole: (min: string, max: string) => `Whole numbers only, from ${min} to ${max}.`,
    newScale:
      'A value like 1.75 belongs to the newer 0.10–4.00 scale. Pick Warzone, Black Ops 6, Black Ops 7 or Modern Warfare 4 to enter it.',
    invalid: 'Check the values. The speed must be greater than zero.',
    outside: 'The speed is outside the target game’s scale. The closest value is shown.',
    rounding: (error: string) => `Horizontal speed difference after rounding: ${error}%.`,
    vertical: (error: string) => `Vertical: ${error}%.`,
    rough: (names: string[]) =>
      `The factor for ${and(names)} is less well confirmed than the others. Check a full turn in the game.`,
    siege: (value: string) =>
      `For an exact match, set MouseSensitivityMultiplierUnit=${value} in GameSettings.ini.`,
    processed: 'Base sensitivity is shown. Input processing can change how the aim moves.',
    measured: 'Your measurements for the current DPI and field of view are in use.',
    setRatio: (value: number) => `Set Vertical Aim Ratio to ${value}% in the target game.`,
    usedRatio: (value: number) => `Vertical Aim Ratio of ${value}% is assumed for the source game.`,
    view: 'Matched by the picture at the crosshair. A full turn takes a different mouse distance in each game.',
    noVertical:
      'The target game has no separate vertical mouse setting, so up and down will move at the horizontal speed.',
    oneAxis: 'The target game has one setting for both axes. Horizontal speed takes priority.',
    unknown: (names: string[]) =>
      `Stick speed is not published for ${and(names)}. This is a starting point, not an exact conversion. Time a full turn and enter it under Advanced.`,
    community:
      'Stick speeds for Call of Duty and Apex come from public measurements and are approximate.',
    extraYaw:
      'The base Apex speed is converted. The default acceleration at the stick edge (Extra Yaw) adds another 220°/s horizontally.',
    alc: (yaw: number, pitch: number) =>
      `More precise with Advanced Look Controls: Yaw Speed ${yaw}, Pitch Speed ${pitch}, Extra Yaw and Extra Pitch 0.`,
    curve: 'The curve and stick thresholds are picked together for the closest response.',
    boost: 'Boost at the stick edge is modelled separately from the base sensitivity.',
  },

  raw: 'Raw mouse input',
  rawOn:
    'Keep this on for games with raw input, even if Enhance pointer precision is enabled in Windows. The site will request movement without system acceleration.',
  rawOff:
    'Turn it off for games that use system input. Windows acceleration cannot be detected automatically, and access to raw movement depends on the browser. Measure each mode separately when comparing.',
  scale: 'Movement scale',
  scaleNote: (factor: string) =>
    `Current correction ×${factor}. Enter the real mouse DPI on the left. Press the button, move the mouse exactly 10 cm to the right in a straight line and press Space. Repeat at another speed to check for acceleration.`,
  calibrate: 'Measure 10 cm',
  clearScale: 'Reset correction',
  chooseMouse: 'First select Mouse and check the DPI',
  swipe: 'Move the mouse 10 cm to the right and press Space',
  tooShort: 'Not enough movement to the right. Try again.',
  measuredScale: (factor: string) => `Measured correction ×${factor}`,
  labels: 'Button labels',
  labelsAuto: 'Detect automatically',
  labelsNote:
    'Emulators such as DS4Windows and Steam Input present a PlayStation controller as an Xbox one. Pick the labels manually in that case.',
  claw: (shoulders: string, triggers: string) => `Swap ${triggers} and ${shoulders} (claw grip)`,
  clawNote: (fire: string, aim: string, change: string) =>
    `${fire} shoots, ${aim} aims, ${change} switch the game.`,
  assist: 'Light aim assist',
  assistNote: 'The stick slows down slightly on a target. Turn it off to compare pure stick speed.',
  load: {
    title: 'Load from the game',
    how: 'Copy this path. Press the button below, paste the path into the “File name” field and press Enter. Then select all files with Ctrl+A. The site picks the right ones.',
    inside: (path: string) =>
      `The files are in ${path} inside this folder. Open it first, or drop it here.`,
    account: 'ID stands for a folder with a long number.',
    documents: 'Not there? Windows may keep Documents inside OneDrive, under the name in your language.',
    local: 'The files are read in your browser and are not sent anywhere.',
    choose: 'Choose files',
    drop: 'or drop the files or the whole folder here',
    which: 'Which settings should be loaded?',
    none: 'No settings of this game were found. Check that you picked files from the folder above.',
    done: 'Settings loaded',
    check: 'Settings loaded. These could not be carried over exactly, compare them with the game menu:',
  },
  together: 'By gamers, for gamers.',
  togetherText:
    'Found a wrong number or a missing setting? Tell us in Issues and we will make it better together.',
  togetherLink: 'Write in Issues',
  interval: 'Move one target',
  onHit: 'Only when hit',
  aimColor: 'Crosshair color',
  rangeNote:
    'Targets and view direction stay the same when you switch games. Only sensitivity, input processing and field of view change.',

  dpiChanged: 'DPI changed. Repeat the measurements for the new speed.',
  noLock: 'This browser cannot capture the mouse. Open the site in Chrome or Edge.',
  rawUnconfirmed: 'The browser did not confirm raw input. Check the movement scale.',
  lockFailed: 'Mouse capture is unavailable. Try again or turn raw input off in the settings.',
  lockError: 'Could not capture the mouse. Try again or change the input settings.',
  needPad: 'Connect a controller with a standard layout and press a button on it',
  title: (from: string, to: string) => `${from} → ${to} sensitivity converter | Flickport`,

  curves: {
    standard: 'Standard',
    dynamic: 'Dynamic',
    linear: 'Linear',
    exponential: 'Exponential',
    sinusoidal: 'Sinusoidal',
    bf14: 'BF1, BF4',
    bf1: 'BF1',
    bf4: 'BF4',
    bf3: 'BF3',
    bfbc2: 'BFBC2',
    bfbc: 'BFBC',
    bf2042: 'BF2042 Old, BFV',
    classic: 'Classic',
    steady: 'Steady',
    fine: 'Fine Aim',
    fast: 'High Velocity',
    dual: 'Dual Zone',
    classicR6: 'Classic',
    updatedR6: 'Updated',
  },
  helpTitle: 'What is this?',
  intervalNote:
    'How often the target moves to a new place by itself. “Only when hit” means it waits for your shot.',
  // One plain explanation for every setting, opened with the question mark next to it.
  help: {
    match:
      'Full turn: the mouse travels the same distance for 360° in both games. Best for turns and flicks. Speed at the crosshair: small movements look equally fast on the screen even when the fields of view differ. Best for tracking. With equal fields of view there is no difference.',
    vertical:
      'Up and down mouse speed. In some games it is a second sensitivity, in others a multiplier of the main one. Use your in-game value. Never changed it? Leave it as it is.',
    horizontal:
      'A separate multiplier for turning sideways in the mouse settings of Delta Force. The usual value is 1. Use your in-game value.',
    sens: 'How fast the camera turns. A higher number turns faster. Enter the same number you have in the game.',
    y: 'The same thing for looking up and down. A higher number moves the camera up and down faster.',
    dpi: 'How sensitive the mouse itself is. At 1600 DPI the cursor travels twice as far as at 800 for the same hand movement. Look it up in your mouse software or on the maker’s website.',
    fov: 'How much of the world you see around you. A higher number shows more on the sides but makes everything look smaller. In most games it does not change the turn speed. Use your in-game value.',
    curve:
      'How the camera answers when you tilt the stick. Linear: half a tilt gives half the speed. With other curves a light tilt usually turns more slowly, which makes aiming easier. Pick the same one as in the game.',
    ads: 'Camera speed while you look through a sight. A higher number is faster. Each zoom (1x, 2x, 4x) can have its own value. Never changed it in the game? Leave it alone here too.',
    focal:
      'Whether a stronger scope slows the camera down to match its zoom. Set it as in the game, separately for the mouse and the controller. On is the usual choice.',
    zoomAll:
      'The common multiplier for all sights: ADS Sensitivity Multiplier in Call of Duty, Zoom Aim Sensitivity in Battlefield. It multiplies the value of every zoom above. Never changed it in the game? Leave it alone here too.',
    adsFov:
      'What you see through a sight when you change the field of view. Independent: the sight always shows the same. Affected: the wider your normal view, the wider the view through the sight. Use your in-game value.',
    coefficient:
      'Works only while aiming through a sight and does not change normal speed. It is not the distance to your monitor or its size. It picks the spot on the screen that takes the same hand movement to reach with and without a sight: 0 is the center, higher is closer to the edge. A higher number makes aiming faster. Not sure? Keep the in-game value, usually 133 or 1.33, and 178 in Battlefield 6.',
    unit: 'A hidden multiplier in the Siege settings file. It multiplies mouse sensitivity: twice the number, twice the speed. If you never edited the file, keep 0.02.',
    accel:
      'The faster you flick the mouse, the farther the camera goes, even if your hand covers the same distance. That makes movements hard to memorize. For precise aim, set 0.',
    filtering:
      'Mixes the new mouse movement with the previous one. The camera moves more smoothly but with a delay. For a quick response, set 0.',
    smoothing:
      'Removes small mouse jitters, but the camera falls slightly behind your hand. For precise aim, turn it off.',
    inner:
      'How far you must tilt the stick before the camera starts moving. Does the camera creep when you are not touching the stick? Raise it. If not, keep it low.',
    outer:
      'How far the stick must be tilted for the game to treat it as fully pushed. At 90, full speed starts slightly before the edge. Does your stick never reach full speed? Lower it.',
    axial:
      'Helps you move the camera in a straight line. When you push the stick up, the game ignores a slight drift to the side, and the other way round. A higher number makes straight lines easier and small diagonal moves harder.',
    ratio:
      'Up and down speed compared with sideways speed. 100% is the same, 50% is half as fast. Use your in-game value.',
    acceleration:
      'Extra sideways turn speed when the stick is pushed all the way. 0% means no extra. A higher number turns you around faster. A light tilt is not affected. The exact game formula is unknown, so this is approximate.',
    lookAccel:
      'With the stick pushed all the way, a sideways turn starts slower and builds up to full speed. 0% gives full speed at once. A higher number means a slower start.',
    boost:
      'Extra sideways speed when the stick is pushed all the way. It helps you turn around quickly. 0 means off.',
    boostY: 'Extra up and down speed when the stick is pushed all the way. 0 means off.',
    ramp: 'How many seconds you must hold the stick all the way for the extra speed to kick in fully. 0 is instant. 0.5 means the speed grows for half a second.',
    auto: 'The site picks the curve and deadzones of the second game so that the stick feels like in the first. Change them by hand and auto-match turns off. Press the button to bring it back.',
    measure:
      'If the camera turns differently here than in the game, measure a full turn in the game and enter it. The site will use your numbers. Have not measured? Leave it off.',
    point: 'The sensitivity that was set in the game during the measurement.',
    path: 'How many centimeters the mouse moved on the desk while your character made a full circle. Use a ruler.',
    time: 'How many seconds a full circle takes with the stick held all the way to the side. It is easier to time 5 circles and divide by 5.',
    second:
      'One more measurement at a higher sensitivity. With two of them the site calculates other values more accurately.',
  },
  notes: {
    cod: 'Multipliers are converted for the Relative ADS sensitivity type. With Legacy the scopes will not match.',
    uni: 'Multipliers when aiming are converted with Uniform Soldier Aiming turned on.',
    finals:
      'Set Focal Length Sensitivity Scaling here as in the game. It changes how the multipliers when aiming are converted.',
    destiny: 'Turn off Mouse Smoothing in the game settings.',
    delta:
      'Hipfire speed depends on the field of view and on the monitor distance coefficient. Use both as in the game. Set ADS Sensitivity Type to MDV.',
    arc: 'Speed depends on the field of view. Turn Mouse Smoothing off. The menu scale is 0–100, round the value if it rejects a fraction.',
    marathon: 'The menu takes whole numbers only, so a small difference may remain.',
    wardogs:
      'The slider has a base speed, so half the number is not half the speed. Keep Mouse Acceleration at 0.',
    tarkov:
      'Aiming sensitivity is separate from the hip one and also depends on the installed sight, so set it by feel.',
    bf3: 'The factor comes from two published measurements. The number is GstInput.MouseSensitivity in the PROF_SAVE_profile file. Check a full turn in the game.',
    bf6: 'Use the arrow keys to set tenths. The settings file stores this value multiplied by 0.00075.',
    bf: 'Use the arrow keys to set tenths. The PROF_SAVE_profile file stores this value multiplied by 0.0015.',
    apex: 'Turn off Mouse Acceleration in the game settings.',
    fn: 'Enter X sensitivity as a percentage. Set Y to the same value for equal speed on both axes.',
    r6: 'MouseSensitivityMultiplierUnit is in the GameSettings.ini file. The default is 0.02.',
    pubg: 'The menu scale is not linear, and speed depends on the first-person field of view.',
    rust: 'Speed depends on the field of view. Enter your graphics.fov value.',
  },
}
export type Ui = typeof en
export default en
