const en = {
  title: 'Mouse and Controller Sensitivity Converter Between Games — Flickport',
  description:
    'Free sensitivity calculator: convert your sens from CS2 to VALORANT, Apex, Warzone, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6 and back. Mouse and controller, cm/360° and a 3D range right in the browser.',
  h1: 'Sensitivity converter between games',
  tagline:
    'Move your aim from one game to another and test it right away on a 3D range. Mouse and controller.',
  about: 'Mouse and controller sensitivity converter for games with a 3D range.',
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
}
export type Page = typeof en
export default en
