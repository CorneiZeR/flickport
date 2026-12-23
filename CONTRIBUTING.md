# Contributing

Corrections of numbers, new games, translations and fixes are all welcome.

## Issues

Search the [open issues](https://github.com/OpalkoTree/flickport/issues) first, then [pick a form](https://github.com/OpalkoTree/flickport/issues/new/choose):

| Form                | Use it when                                                       |
| ------------------- | ----------------------------------------------------------------- |
| Wrong conversion    | The converted number does not match the game                      |
| Something is broken | The site, the 3D range, a controller or a translation fails       |
| Change proposal     | You want a new game, a missing setting or another concrete change |

Questions and loose ideas go to [Discussions](https://github.com/OpalkoTree/flickport/discussions). Issues can be written in any language. Report security problems as described in [SECURITY.md](./SECURITY.md), not in an issue.

## Pull requests

1. Open an issue first, or pick an existing one, so that the change can be discussed before you spend time on it. A typo or a translation fix does not need one.
2. Fork the repository and create a branch from `main`.
3. Keep one topic per pull request. Send unrelated fixes separately.
4. Run the checks below.
5. Open the pull request in English and link the issue with `Closes #123`.

Commit messages are short sentences in the imperative: `Fix pistol aiming speed`.

## Checks

You need Node.js 24, and Google Chrome for the browser tests.

```sh
npm ci
npm run format
npm test
npm run build
npm run test:browser
```

GitHub runs the format check, `npm test`, `npm run build` and `npm run test:pages` on every pull request. It does not run the browser tests that start the 3D range, because they time out on a machine without a graphics card. Run `npm run test:browser` yourself when you change the interface, input or the range.

## Numbers and formulas

- Every coefficient, range, step and default needs a source or your own measurement. Add it to [RESEARCH.md](./RESEARCH.md) with a confidence level.
- If a value is not known, say so on the site instead of guessing.
- For a measurement, write down the settings, the distance or time for one full turn, and how you measured it.
- Cover the change with a test in `tests/`.

## A new game

1. Add the formula and limits in `src/model.ts`, and the menu options in `src/menus.ts`.
2. Add the page address in `src/slugs.ts`. An address must not change once it is published.
3. Add the logo as `src/logos/<game id>.webp`, and aiming multipliers in `src/ads.ts` if they are known.
4. Add the sources to `RESEARCH.md` and the tests.

## Translations

Interface text is in `src/i18n/ui`, page text in `src/i18n/page`, one file per language. A new string is needed in all six languages, otherwise the build fails. If you do not speak one of them, say in the pull request which translations need a check.

## Models, logos and licenses

Code is accepted under the [MIT License](./LICENSE). Do not add models, images or sounds without the right to publish them. See [NOTICE.md](./NOTICE.md).

## Conduct

Be polite and discuss the change, not the person. The maintainer may hide comments or block accounts that do not.
