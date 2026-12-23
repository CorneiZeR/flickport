# Settings and formulas

As of 23 December 2026. No measurements were taken in the games themselves: the numbers were checked against public sources. Several calculators agreeing does not mean they were measured independently, because they may copy each other.

## Mouse

Degrees per count = `offset + yaw × sensitivity`, hipfire.

| Game | offset | yaw | Range / step | Field of view | Confidence |
| --- | --- | --- | --- | --- | --- |
| CS2, CS:GO, TF2 | 0 | 0.022 | CS2 0.01–8 | CS 90° at 4:3, TF2 75–90° at 4:3 | high |
| Warzone, MW (2019), MWII, MWIII, BO4, BOCW, BO6, BO7 | 0 | 0.0066 | 0.01–99 or 100 / 0.01 | 60–120° horizontal | high |
| MW4 | 0 | 0.0066 | 0.01–99 / 0.01 | 60–120° | medium, no separate measurements |
| THE FINALS | 0 | 0.001 | 1–100 / 1 | 45–100° vertical, does not affect speed | high |
| BF1, BF4, BFV, BF2042 | 0.0114592 | 0.00343775 | 0–100 / 0.1 | 50–105° vertical | high, the 0.1 step has one source |
| BF6 | 0.002315 | 0.00173623 | 0–200 / 0.1 | 85–120° horizontal | high |
| BF3 | 0.0035 | 0.514 | settings file value | vertical | low, two reference points |
| VALORANT | 0 | 0.07 | up to 10 / 0.001 | 103° | high |
| Apex Legends | 0 | 0.022 | from 0.1 / 0.01 | 70–110° at 4:3 | high |
| Overwatch 2 | 0 | 0.0066 | 0.01–100 / 0.01 | 80–103° horizontal | high |
| Fortnite | 0 | 0.005555 | 0.1–100 / 0.1 | 80° | high |
| Destiny 2 | 0 | 0.0066 | step 1 | 55–105° | high, scale maximum is disputed |
| Rainbow Six Siege | 0 | 0.00572958 | 1–100 / 1 | 60–90° vertical | high |
| Marvel Rivals | 0 | 0.0175 | 0.01–100 / 0.01 | — | high, some sites say 0.022 |
| Deadlock | 0 | 0.044 | 0.01–20 / 0.01 | — | high, some sites say 0.022 |
| Escape from Tarkov | 0 | 0.125 | 0.01–5 / 0.01 | — | high |
| Hunt: Showdown 1896 | 0 | 0.0429718 | 0.01–20 / 0.01 | — | medium |
| Halo Infinite | 0 | 0.0225 | 0.1–10 / 0.1 | — | medium |
| Delta Force | 0 | 0.01 | 0.01–100 / 0.01 | — | medium |
| ARC Raiders | 0 | 0.001360975 | 0–100 / fractions not confirmed | — | medium |
| Quake Live | 0 | 0.022 | — | — | medium |
| Rust | 0 | 0.0015 × FOV | 0.01–10 / 0.01 | affects speed | medium |
| PUBG | 0 | 0.004444 × 10^(s/50) × FOV/80 | 1–100 / 1 | affects speed | medium |

### Details that are easy to get wrong

- **THE FINALS.** The `FOV / 90` factor applied to the 2023 beta. Since release, field of view does not change hipfire speed.
- **BF1, BF4, BFV, BF2042.** The menu step is 0.1, not 1.
- **Field of view.** Each angle is converted from the game's own reference: vertical, horizontal at 16:9 or at 4:3.
- **Whole numbers only.** THE FINALS, Destiny 2, Siege and PUBG round or reject fractions in the menu. THE FINALS and Siege keep them in their settings files.
- **ARC Raiders.** The menu scale is 0–100 with a default of 50. No source confirms that it accepts fractions.
- **Siege.** `MouseSensitivityMultiplierUnit` allows an exact match even though the slider only takes whole numbers.

Sources: [ARC Raiders settings](https://arcraiders.wiki/wiki/Settings), [aiming.pro formulas](https://aiming.pro/mouse-sensitivity-calculator/battlefield-6), [steamdb.com](https://steamdb.com/en/tools/sens-converter/battlefield-6), [ConvertSens](https://www.convertsens.com/methodology), [Ubisoft on Siege](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/6kY6b5JByBY3P6vQWWinla/fov-and-input-sensitivity), [Battlefield files](https://gist.github.com/Jotunn/91e7493ffec3a6319005f182843d27ed), [BF6 update 1.1.3.0](https://www.ea.com/games/battlefield/battlefield-6/news/battlefield-6-game-update-1-1-3-0), [THE FINALS discussion](https://www.mouse-sensitivity.com/forums/topic/8704-the-finals/).

## Controller

Speed at full stick deflection, degrees per second.

| Game | Model | Confidence |
| --- | --- | --- |
| Overwatch 2 | Horizontal `130 × (1 + 0.03 × S)`, 150 instead of 130 for Dual Zone. Vertical 90, ×1.15 for Dual Zone | high, one independent source |
| Apex Legends | Sens 3 is 160/120, 4 is 240/200, 5 is 300/240. Another +220 horizontally after ramp-up | medium for 3 and 4, low for 5 |
| Call of Duty with a 0.10–4.00 multiplier or a 1–20 scale | `260 × multiplier`, vertical ×0.57 | medium, derived from older titles |
| Other games | No published data | needs a measurement |

- The CoD 1–20 → 0.60–4.00 table matches the [official Black Ops 6 notes](https://www.callofduty.com/ca/en/patchnotes/2024/11/call-of-duty-black-ops-6-season-01-patch-notes) exactly. The change is also confirmed for [Warzone](https://www.callofduty.com/patchnotes/2024/11/call-of-duty-bo6-warzone-season-01-patch-notes). BO7 and MW4 launched with the new scale, and equal numbers between them are an assumption.
- Fractions on a controller are confirmed only for Call of Duty: 0.01 steps on the 0.10–4.00 scale and [quarter steps from 0.25 to 14 in Cold War](https://www.callofduty.com/blog/2020/11/Black-Ops-Cold-War-Controls-and-Settings-PlayStation). MW (2019), MWII and MWIII use whole numbers from 1 to 20. For other games no source shows fractional values. Overwatch has [two decimals for the mouse](https://overwatch.blizzard.com/en-us/news/patch-notes/live/2016/07/), its notes do not mention the controller.
- Apex sensitivities 1, 2, 6, 7 and 8 are extrapolated. Advanced Look Controls set the exact speed, and the site shows the values to enter.
- THE FINALS, ARC Raiders, every Battlefield, Siege, Fortnite, Destiny 2, Cold War and BO4 use a nominal speed on the range. The site says so and offers to enter the turn time.
- Players report that Destiny 2 uses a nonlinear scale. Two measurements work better there.

### Response curves

Only the Overwatch 2 curves have been measured: linear, exponential `u^2.4` and dual zone with a break at 86.5% of travel. The default deadzone is 26.2%. Other publishers describe curves in words, so the exponents in `shape()` are approximate. The sinusoidal curve in THE FINALS softens at both the start and the end of travel.

Sources: [Overwatch 2 model](https://didithrow.com/overwatch-aim/controller/), [Apex settings](https://raw.githubusercontent.com/serovlade/apex-legends-config/main/profile.cfg), [ALC calculator](https://keymap.io/apex-alc-calculator/), [MW3 2011 measurements](https://denkirson.proboards.com/thread/3677), [game menus collected by XIM](https://community.xim.tech/pub/xim-game-settings), [THE FINALS update](https://www.reachthefinals.com/patchnotes/500), [EA help for BF6](https://help.ea.com/en/articles/battlefield/battlefield-6/pc-and-controller-settings-guide/).

## Not covered yet

- Controller: Turning Boost and Look Dampening in Fortnite, acceleration presets in BF2042, Extra Sensitivity and Aim Smoothing in Overwatch 2, Slope Scale in Call of Duty.
- Separate mouse sensitivity for the X and Y axes.
- Scoped aim.
- Confirmed mouse scale maximums in Destiny 2, Apex, MW (2019), Cold War and BO4.
