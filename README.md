<div align="center">
  <img src="public/mark.svg" width="72" height="72" alt="">
  <h1>Flickport</h1>
  <p><b>Move your aim from one game to another and test it right away.</b><br>
  Sensitivity converter for mouse, Xbox and PlayStation controllers. 39 shooters and a 3D range in the browser.</p>
  <p>
    <a href="https://opalkotree.github.io/flickport/"><b>Open Flickport</b></a> ·
    <a href="https://opalkotree.github.io/flickport/controller/"><b>Controller version</b></a> ·
    <a href="https://github.com/OpalkoTree/flickport/issues/new/choose">Report a problem</a> ·
    <a href="https://github.com/OpalkoTree/flickport/discussions">Discussions</a> ·
    <a href="https://web.tribute.tg/d/XhX">Support the project</a>
  </p>
  <p>
    <a href="https://github.com/OpalkoTree/flickport/actions/workflows/pages.yml"><img src="https://github.com/OpalkoTree/flickport/actions/workflows/pages.yml/badge.svg" alt="Build status"></a>
  </p>
  <a href="https://opalkotree.github.io/flickport/"><img src="docs/screenshot.png" width="860" alt="Converting 1.5 in Counter-Strike 2 to 0.471 in VALORANT, with the 3D range below"></a>
</div>

## What it does

- **Converts mouse sensitivity** through the real rotation per count, so cm/360° stays the same. It accounts for DPI, the setting step and, in games where it matters, field of view.
- **Matches what you choose:** the mouse distance for a full turn, or the speed of the picture at the crosshair when the fields of view differ. A separate vertical sensitivity is converted too.
- **Converts controller settings** for consoles and PC: sensitivity, response curve and deadzones. The curve and both stick thresholds are fitted together, so the stick responds as closely as the target game allows. Where a game's stick speed is not published, the site says so and lets you enter your own measurement.
- **Converts aiming multipliers** for every zoom level in games with a known formula, from 1x sights to sniper scopes.
- **Lets you compare both games on one range.** Shoot a pistol over its sights or a sniper rifle through a scope from 2x up. Press `E` or a controller button while shooting, and only the settings change. Targets and view direction stay put.
- **Shows the right buttons.** RT and LB on Xbox controllers, R2 and L1 on DualSense and DualShock. A claw grip option swaps triggers and shoulder buttons.
- **Has a page for every game** with a conversion table, aiming values and the menu scale, such as [`/black-ops-7-sensitivity/`](https://opalkotree.github.io/flickport/black-ops-7-sensitivity/).
- **Speaks six languages:** English, Russian, Spanish, German, French and Simplified Chinese. The language follows your browser.

There is no server, account, cookies or tracking. Settings stay in your browser, and only if you agree to save them.

## Controls

| Action        | Mouse and keyboard | Xbox            | PlayStation     | Claw grip        |
| ------------- | ------------------ | --------------- | --------------- | ---------------- |
| Shoot         | Left click         | RT              | R2              | RB / R1          |
| Aim           | Hold right click   | LT              | L2              | LB / L1          |
| Change weapon | Q                  | Y               | △               | Y / △            |
| Scope zoom    | Wheel              | D-pad up / down | D-pad up / down | D-pad up / down  |
| Switch game   | E or Tab           | LB / RB         | L1 / R1         | LT / RT, L2 / R2 |
| Reset         | R                  | —               | —               | —                |
| Finish        | Esc                | Menu            | Options         | Menu / Options   |

## Accuracy

Mouse rotation per count is `offset + yaw × sensitivity`, and the distance for a full turn is `914.4 / (DPI × degrees per count)`. The result is rounded to the step of the in-game setting, and the remaining error is shown under the cards.

Controller turn speed has been measured for only some games. Coefficients, sources and known gaps are listed in [RESEARCH.md](./RESEARCH.md). Aiming multipliers follow published formulas and have not been measured in the games by this project. Recoil and input lag are not modelled. The light aim assist for controllers is the same for every game and can be turned off.

**Found a wrong number?** [Open an issue](https://github.com/OpalkoTree/flickport/issues/new/choose) with the game, your settings and the measured distance or time for one full turn.

## Link to a pair of games

`?from=cs2&to=val&sens=1.5&dpi=800`. For controllers, use the same parameters at [`/controller/`](https://opalkotree.github.io/flickport/controller/). Game ids are listed in [`src/model.ts`](./src/model.ts).

## Development

You need Node.js 24.

```sh
npm ci
npm run dev
```

| Command                | Purpose                                                  |
| ---------------------- | -------------------------------------------------------- |
| `npm test`             | Formulas, scales, controller names and character anatomy |
| `npm run test:browser` | Full scenarios in an installed Google Chrome             |
| `npm run test:pages`   | Pages and languages only, without the 3D range           |
| `npm run build`        | Type check and build into `dist`                         |
| `npm run format`       | Format the code with Prettier                            |

| Path                                            | Contents                                            |
| ----------------------------------------------- | --------------------------------------------------- |
| `src/model.ts`, `src/menus.ts`                  | Formulas, scales and in-game menu options           |
| `src/main.ts`, `src/ui.ts`, `src/gamepad.ts`    | State, input and markup                             |
| `src/i18n/ui`, `src/i18n/page`                  | Interface and page text, one file per language      |
| `src/range.ts`, `src/yard.ts`, `src/effects.ts` | 3D range, surroundings and effects                  |
| `src/assist.ts`                                 | Light aim assist for controllers                    |
| `src/ads.ts`                                    | Aiming multipliers and zoom levels                  |
| `src/recoil.ts`, `src/smoke.ts`                 | Weapon recoil and powder smoke, visual only         |
| `src/body.ts`, `src/avatar.ts`, `src/pistol.ts` | Character with leg IK, hands, pistol and rifle      |
| `seo.ts`, `vite.config.ts`                      | Page for each language, structured data and sitemap |
| `scripts/prepare_models.py`                     | Rebuilds `src/models/*.glb` from the source models  |
| `scripts/compress_models.sh`                    | Compresses the rebuilt models for the web           |

Translations are type-checked, so a missing string fails the build. Fixes from native speakers are welcome.

See [CONTRIBUTING.md](./CONTRIBUTING.md) before you open an issue or a pull request. Every pull request is checked by [`checks.yml`](./.github/workflows/checks.yml).

### Deployment

Every push to `main` is tested, built and published to GitHub Pages by [`pages.yml`](./.github/workflows/pages.yml). Optional repository variables:

| Variable      | Purpose                              |
| ------------- | ------------------------------------ |
| `SITE_URL`    | Address of a custom domain           |
| `TRIBUTE_URL` | Another donation link for the footer |

## Credits

The pistol is based on the G2 Combat model by Michael Karel. The interface uses [Three.js](https://threejs.org), [Lucide](https://lucide.dev) and [Inter](https://rsms.me/inter/).

Flickport is not affiliated with any game publisher. Game names and logos belong to their owners and are used only to identify the games. Logos come from official Steam pages, Simple Icons and Wikimedia Commons, and the Black Ops 4 image is from its cover on Wikipedia. If you own the rights and want one removed, open an issue.

## License

The code is available under the [MIT License](./LICENSE). It does not cover the 3D models, game logos and images made from them. See [NOTICE.md](./NOTICE.md).
