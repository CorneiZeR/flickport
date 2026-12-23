const en = {
  title: 'Mouse and Controller Sensitivity Converter: PC, Xbox, PlayStation — Flickport',
  description:
    'Free sensitivity converter for mouse, Xbox controllers and PlayStation DualSense: CS2, VALORANT, Call of Duty: Warzone, Apex, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6. Cm/360°, response curves, deadzones and a 3D range in the browser.',
  h1: 'Mouse and controller sensitivity converter',
  tagline:
    'Move your aim from one game to another and test it right away on a 3D range. Mouse and controller.',
  about:
    'Sensitivity converter between games for mouse, Xbox controllers and PlayStation DualSense and DualShock 4, with a 3D range.',
  boot: 'Loading the calculator…',
  noscript: 'Turn on JavaScript to calculate sensitivity.',
  nav: 'Project',
  source: 'Source on GitHub',
  report: 'Report a problem',
  discuss: 'Discussions',
  support: 'Support on Tribute',
  legal:
    'Unofficial project. Game names and logos belong to their owners. Your data stays in your browser.',
  pairs: 'Popular conversions',
  padPairs: 'Controller conversions for Xbox and PlayStation',
  padNote:
    'Works with Xbox controllers, DualSense and DualShock 4. A number is shown only where the stick speed of both games is known.',
  questions: 'Questions and answers',
  faq: [
    [
      'How do I convert sensitivity from CS2 to VALORANT?',
      'Divide the CS2 value by 3.18. For example, 1.5 in CS2 is 0.471 in VALORANT at the same DPI. The converter does the same for any pair of games and accounts for different DPI and the setting step.',
    ],
    [
      'What are cm/360° and eDPI?',
      'Cm/360° is how far the mouse travels for one full turn. You can compare this number between any games. eDPI is DPI multiplied by sensitivity. Only compare it within one game, because every game has its own sensitivity unit.',
    ],
    [
      'Why does the aim feel different at the same cm/360°?',
      'Usually because of the field of view: at a wide angle the picture moves more slowly even though the turn is the same. That is why the range also changes the field of view when you switch games.',
    ],
    [
      'Can I convert controller settings on PlayStation and Xbox?',
      'Yes. Sensitivity numbers, response curves and deadzones are converted for consoles and PC. Accuracy depends on the game, because publishers rarely share turn speeds. If there is no data, the site says so and lets you refine the result with a stopwatch.',
    ],
    [
      'Do I need to change my mouse DPI?',
      'No. Keep your DPI and change only the in-game sensitivity. If the DPI is different, enter it for the target game and the result will update.',
    ],
  ],
  controller: {
    title: 'Controller Sensitivity Converter for Xbox and PlayStation — Flickport',
    description:
      'Free controller sensitivity converter for Xbox, DualSense and DualShock 4. Convert Call of Duty: Warzone, Black Ops 7, Apex, Fortnite, Overwatch 2, Battlefield 6 and Siege settings with response curves and deadzones, then test them on a 3D range.',
    h1: 'Controller sensitivity converter',
    tagline:
      'Move your controller sensitivity, response curve and deadzones to another game on Xbox, PlayStation or PC.',
    link: 'Open the controller converter',
    back: 'Mouse sensitivity converter',
    faq: [
      [
        'How do I convert controller sensitivity on Xbox or PlayStation?',
        'Open the Controller tab, choose the game you play now and enter its sensitivity, then choose the new game. The result works on Xbox, PlayStation and PC. You do not need to connect a controller to calculate, only to test on the range.',
      ],
      [
        'Does the same sensitivity work on Xbox and PlayStation?',
        'In the same game, start with the same numbers. The sticks differ in placement, resistance and wear, so check the deadzone after changing controllers: lower it until the camera starts to drift, then raise it slightly.',
      ],
      [
        'How do I convert the old Call of Duty 1–20 sensitivity to the new scale?',
        'Modern Warfare II and III use a scale of 1 to 20, while Warzone and Black Ops 6 and 7 use a multiplier from 0.10 to 4.00. For example, 6 on the old scale is 1.60 on the new one.',
      ],
      [
        'How accurate is a controller conversion?',
        'It depends on the games. Turn speed has been measured for Overwatch 2, and there are public measurements for Call of Duty and the middle settings of Apex Legends. For other games the result is a starting point: time one full turn in the game and enter it under Advanced.',
      ],
      [
        'How do I test a claw grip?',
        'Open the controller settings on the range and turn on the button swap. R1 or RB will shoot, and the triggers will switch between the two games.',
      ],
    ],
  },
}
export type Page = typeof en
export default en
