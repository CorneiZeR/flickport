<div align="center">
  <img src="public/mark.svg" width="72" height="72" alt="">
  <h1>Flickport</h1>
  <p><b>Move your aim from one game to another and test it right away.</b><br>
  Sensitivity converter for mouse, Xbox and PlayStation controllers. 40 shooters and a 3D range in the browser.</p>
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
- **Shows your picture.** Pick the resolution of each game, 4:3 stretched or with black bars. Full screen only makes the range larger.
- **Shows the right buttons.** RT and LB on Xbox controllers, R2 and L1 on DualSense and DualShock. A claw grip option swaps triggers and shoulder buttons.
- **Loads your settings from the game.** On PC: THE FINALS, Battlefield 6, Warzone, Black Ops 6 and 7, Modern Warfare II and III, Counter-Strike 2, Deadlock and Titanfall 2. The browser reads the file on your computer and sends nothing.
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

## How you can help

The converter is only as good as what we know about each game. If you play one of them, you can help, and you do not need to know anything about programming.

There are two ways: [tell us what you see in the game](#the-simple-way), or [study the game together with Claude](#together-with-claude), an AI assistant that does the technical part.

### The simple way

[Open an issue](https://github.com/OpalkoTree/flickport/issues/new/choose) and write in any language. Useful things are screenshots of the mouse and controller settings, and the mouse distance or time for one full turn.

### Together with Claude

Claude does almost everything alone: it finds the settings file of the game, works out what is in it, looks for the formula and writes a report for us. You start it, keep the game closed and read the report.

**⚠️ First, save your own settings.** Usually nothing changes in your game. But if Claude cannot find something, it may ask you to change a setting, and then you will need a way back.

- Take a photo or a screenshot of **every** settings page: mouse, controller, aiming and field of view. Scroll to the end of each page.
- Keep the pictures where you can find them later, for example on your phone.

**What you need**

- A computer with the game. A console will not work, use the simple way instead.
- [Claude Code](https://claude.com/claude-code), installed by the instructions on its page. It needs a paid Claude plan or paid API access.

**Step 1. Add the skill.** A skill is a text file with instructions for Claude. You do this once.

On Windows, open the Start menu, type `PowerShell` and press Enter. Copy all of this, paste it into the window and press Enter:

```powershell
$skill = "$HOME\.claude\skills\game-settings"
New-Item -ItemType Directory -Force $skill
Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/OpalkoTree/flickport/main/.claude/skills/game-settings/SKILL.md -OutFile "$skill\SKILL.md"
```

On Linux or macOS, open Terminal and paste this:

```sh
curl -fsSL --create-dirs -o ~/.claude/skills/game-settings/SKILL.md https://raw.githubusercontent.com/OpalkoTree/flickport/main/.claude/skills/game-settings/SKILL.md
```

**Step 2. Start Claude.** Paste these lines into the same window. They make a folder for the report and start Claude in it:

```sh
mkdir flickport-report
cd flickport-report
claude
```

The first time, Claude asks you to sign in and to confirm that you trust the folder.

**Step 3. Name the game.** Type this with your game and press Enter:

```text
/game-settings Apex Legends
```

Claude asks if the game is closed and then works alone. It may ask for permission to copy the settings files. If it cannot find something, it can offer you to help with photos or a short measurement. You can say no: an unfinished report is useful too.

**Step 4. Send the report.** Claude shows you the text and asks before it posts anything. You can also copy it into [a new issue](https://github.com/OpalkoTree/flickport/issues/new) yourself. You need a free GitHub account for this.

If you changed any settings, set them back from the pictures.

**Is it safe?**

- Claude is told only to read the settings files, as you could do in Notepad, and to change nothing in the game folders. It must not touch the game itself, its memory or its anti-cheat, and it must not move the mouse or press keys for you.
- **Close the game before you start**, and open it again only when Claude says that it is done.
- Only the publisher of a game can promise that you will not be banned, we cannot. If you are worried, use [the simple way](#the-simple-way), or run Claude on another computer and copy the settings files there yourself.
- If the game or its anti-cheat shows a warning, stop and tell us.
- Claude asks for permission before it runs commands. If a request looks strange, refuse it.
- If you measure turns, do it by hand and only in a training mode or an offline match, never in a match with other people.
- What Claude reads is sent to Anthropic, the company behind Claude. The report should have no account numbers or names in it, but look through it before you send it.
- You can read [the whole skill](./.claude/skills/game-settings/SKILL.md) before you add it. To remove it, delete the `game-settings` folder inside `.claude/skills` in your user folder.

If you do write code, the skill also helps with a pull request, for example to load settings straight from the game. What we do not know yet is listed at the end of [RESEARCH.md](./RESEARCH.md).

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
| `src/import.ts`, `src/drop.ts`                  | Settings files of the games                         |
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

## Contributors

These people wrote code for Flickport. Thank you!

<table>
  <tr>
    <td align="center" width="120">
      <a href="https://github.com/CorneiZeR"><img src="https://github.com/CorneiZeR.png?size=128" width="64" height="64" alt="CorneiZeR"><br><b>CorneiZeR</b></a>
    </td>
    <td>Extended the scope multiplier in THE FINALS (<a href="https://github.com/OpalkoTree/flickport/pull/8">#8</a>), added its controller aiming settings (<a href="https://github.com/OpalkoTree/flickport/pull/9">#9</a>), and set up pull request checks and the guide for contributors (<a href="https://github.com/OpalkoTree/flickport/pull/7">#7</a>).</td>
  </tr>
</table>

## Volunteers

These people test Flickport for free, purely out of enthusiasm. Thank you!

<table>
  <tr>
    <td align="center" width="120">
      <a href="https://github.com/MrStass"><img src="https://github.com/MrStass.png?size=128" width="64" height="64" alt="MrStass"><br><b>MrStass</b></a>
    </td>
    <td>Compared Battlefield 6 with the site on a controller, found that turning with acceleration was about 20% too fast, and pointed out missing settings (<a href="https://github.com/OpalkoTree/flickport/issues/1">#1</a>).</td>
  </tr>
  <tr>
    <td align="center" width="120">
      <a href="https://github.com/CorneiZeR"><img src="https://github.com/CorneiZeR.png?size=128" width="64" height="64" alt="CorneiZeR"><br><b>CorneiZeR</b></a>
    </td>
    <td>Compared THE FINALS with the site using settings files from the Steam and Xbox versions, and found a wrong limit and missing controller settings (<a href="https://github.com/OpalkoTree/flickport/issues/4">#4</a>, <a href="https://github.com/OpalkoTree/flickport/issues/5">#5</a>).</td>
  </tr>
</table>
