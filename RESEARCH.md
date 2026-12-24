# Settings and formulas

As of 23 December 2026. No measurements were taken in the games themselves: the numbers were checked against public sources. Several calculators agreeing does not mean they were measured independently, because they may copy each other.

## Mouse

Degrees per count = `offset + yaw × sensitivity`, hipfire.

| Game                                                 | offset    | yaw                           | Range / step                    | Field of view                                 | Confidence                        |
| ---------------------------------------------------- | --------- | ----------------------------- | ------------------------------- | --------------------------------------------- | --------------------------------- |
| CS2, CS:GO, TF2                                      | 0         | 0.022                         | CS2 0.01–8                      | CS 90° at 4:3, TF2 75–90° at 4:3              | high                              |
| Counter-Strike 1.6                                   | 0         | 0.022                         | 0.2–20 / 0.01                   | 90° at 4:3, cannot be changed                 | high                              |
| Warzone, MW (2019), MWII, MWIII, BO4, BOCW, BO6, BO7 | 0         | 0.0066                        | 0.01–100 / 0.01                 | 60–120° horizontal                            | high                              |
| MW4                                                  | 0         | 0.0066                        | 0.01–100 / 0.01                 | 60–120°                                       | medium, no separate measurements  |
| THE FINALS                                           | 0         | 0.001                         | 1–100 / 1                       | 45–100° vertical, does not affect speed       | high                              |
| BF1, BF4, BFV, BF2042                                | 0.0114592 | 0.00343775                    | 0–100 / 0.1                     | 50–105° vertical                              | high, the 0.1 step has one source |
| BF6                                                  | 0.002315  | 0.00173623                    | 0–200 / 0.1                     | 85–120° horizontal                            | high                              |
| BF3                                                  | 0.0035    | 0.514                         | settings file value             | vertical                                      | low, two reference points         |
| VALORANT                                             | 0         | 0.07                          | up to 10 / 0.001                | 103°                                          | high                              |
| Apex Legends                                         | 0         | 0.022                         | from 0.1 / 0.01                 | 70–110° at 4:3                                | high                              |
| Overwatch                                            | 0         | 0.0066                        | 0.01–100 / 0.01                 | 80–103° horizontal                            | high                              |
| Fortnite                                             | 0         | 0.005555                      | 0.1–100 / 0.1                   | 80°                                           | high                              |
| Destiny 2                                            | 0         | 0.0066                        | step 1                          | 55–105°                                       | high, scale maximum is disputed   |
| Rainbow Six Siege                                    | 0         | 0.00572958                    | 1–100 / 1                       | 60–90° vertical                               | high                              |
| Marvel Rivals                                        | 0         | 0.0175                        | 0.01–100 / 0.01                 | about 90° horizontal, cannot be changed       | high, some sites say 0.022        |
| Deadlock                                             | 0         | 0.044                         | 0.01–20 / 0.01                  | —                                             | high, some sites say 0.022        |
| Escape from Tarkov                                   | 0         | 0.125                         | 0.01–5 / 0.01                   | —                                             | high                              |
| Hunt: Showdown 1896                                  | 0         | 0.0429718                     | 0.01–20 / 0.01                  | 80–110° horizontal                            | medium                            |
| Halo Infinite                                        | 0         | 0.0225                        | 0.1–10 / 0.1                    | —                                             | medium                            |
| Delta Force                                          | 0         | 0.01 at 90°, see below        | 0.01–100 / 0.01                 | 60–120° horizontal, **changes hipfire speed** | medium                            |
| ARC Raiders                                          | 0         | 0.001360975 × FOV / 70        | 0–100 / fractions not confirmed | 60–80° vertical, **changes hipfire speed**    | medium                            |
| Marathon                                             | 0         | 0.0033                        | 1–100 / 1                       | 55–105° horizontal                            | medium                            |
| WARDOGS                                              | 0.07 / 19 | 0.63 / 19                     | 0.1–2 / 0.01                    | 60–120° horizontal                            | medium                            |
| Titanfall 2                                          | 0         | 0.022                         | 0.01–20                         | 70–110° at 4:3                                | high                              |
| Insurgency: Sandstorm                                | 0         | 0.14                          | 0.01–10 / 0.01                  | not checked                                   | medium                            |
| Quake Live                                           | 0         | 0.022                         | —                               | —                                             | medium                            |
| Rust                                                 | 0         | 0.0015 × FOV                  | 0.01–10 / 0.01                  | affects speed                                 | medium                            |
| PUBG                                                 | 0         | 0.004444 × 10^(s/50) × FOV/80 | 1–100 / 1                       | affects speed                                 | medium                            |

### Details that are easy to get wrong

- **THE FINALS.** The `FOV / 90` factor applied to the 2023 beta. Since release, field of view does not change hipfire speed.
- **BF1, BF4, BFV, BF2042.** The menu step is 0.1, not 1.
- **Field of view.** Each angle is converted from the game's own reference: vertical, horizontal at 16:9 or at 4:3.
- **Resolution and aspect ratio.** Neither changes degrees per count. The range keeps the vertical angle, so 4:3 stretched to 16:9 moves 4/3 as fast sideways on the screen, and black bars leave the speed alone. This is known for Counter-Strike and assumed for the others: some players report that Battlefield 6 keeps the horizontal angle at 4:3 instead. [VALORANT does not stretch the world](https://mein-mmo.de/en/valorant-does-the-43-aspect-ratio-provide-advantages-like-in-csgo,494741).
- **Delta Force.** Hipfire uses the monitor distance coefficient `c`: `0.01 × atan(c × tan(v / 2)) / atan(c × 0.5625)`, where `v` is the vertical angle at 16:9 and `c` is 1.33 by default. The law was derived here. At the default `c` it matches the calibration of GamingSmart within 0.006% from 60° to 120°. The behaviour with another `c` is an assumption.
- **ARC Raiders.** Two calculators scale hipfire by the vertical field of view. One undated remark says a patch removed this, so check a full turn at 80°.
- **Counter-Strike 1.6.** `m_yaw` is 0.022 in the settings file of the game and in [the Half-Life SDK](https://github.com/ValveSoftware/halflife/blob/master/cl_dll/inputw32.cpp). The menu slider goes from 0.2 to 20, and a player reports that the field next to it takes two decimals. The site assumes that Allow widescreen Field of View is on, as in a fresh installation, and that it keeps the vertical angle, as in CS2.
- **Deadlock.** 0.044 is right: a direct comparison with CS2 and the median of professional players agree. 0.022 is a common mistake.
- **WARDOGS.** The slider has a base speed, `0.07 × (9 × s + 1) / 19`.
- **Same scale.** Call of Duty, Overwatch and Destiny 2 share 0.0066. CS2, CS:GO, Counter-Strike 1.6, TF2, Apex, Titanfall 2 and Quake Live share 0.022.
- **Whole numbers only.** THE FINALS, Destiny 2, Siege and PUBG round or reject fractions in the menu. THE FINALS and Siege keep them in their settings files.
- **ARC Raiders.** The menu scale is 0–100 with a default of 50. No source confirms that it accepts fractions.
- **Siege.** `MouseSensitivityMultiplierUnit` allows an exact match even though the slider only takes whole numbers.

Sources: [ARC Raiders settings](https://arcraiders.wiki/wiki/Settings), [aiming.pro formulas](https://aiming.pro/mouse-sensitivity-calculator/battlefield-6), [steamdb.com](https://steamdb.com/en/tools/sens-converter/battlefield-6), [ConvertSens](https://www.convertsens.com/methodology), [Ubisoft on Siege](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/6kY6b5JByBY3P6vQWWinla/fov-and-input-sensitivity), [Battlefield files](https://gist.github.com/Jotunn/91e7493ffec3a6319005f182843d27ed), [BF6 update 1.1.3.0](https://www.ea.com/games/battlefield/battlefield-6/news/battlefield-6-game-update-1-1-3-0), [THE FINALS discussion](https://www.mouse-sensitivity.com/forums/topic/8704-the-finals/).

Sources for the December 2026 revision: [sens-converter.com](https://sens-converter.com/), [aiming.pro on ARC Raiders](https://aiming.pro/mouse-sensitivity-calculator/arc-raiders), [SensLab on Deadlock](https://senslab.pro/guides/deadlock-sensitivity), [GamingSmart on Delta Force](https://gamingsmart.com/mouse-sensitivity-converter/delta-force/), [MouseFinder](https://mousefinder.top/sensitivity/), [clip.dor.gg on Delta Force](https://clip.dor.gg/en/blog/delta-force-sensitivity-range), [PCGamingWiki on Marathon](<https://www.pcgamingwiki.com/wiki/Marathon_(2026)>), [Overwatch drops the 2](https://www.engadget.com/gaming/overwatch-will-drop-the-2-as-jetpack-cat-and-four-other-heroes-arrive-on-february-10-184500327.html).

### Two ways to match

A full turn keeps cm/360°. Matching at the crosshair multiplies the source speed by `tan(FOV₂ / 2) / tan(FOV₁ / 2)`, so small movements shift the picture equally. See [game-sens](https://game-sens.jor.dev/). With equal views both give the same number.

### Vertical mouse speed

Fortnite, Siege and ARC Raiders have a second sensitivity on the same scale. PUBG, Delta Force, BFV, BF2042, BF6 and Call of Duty from MW (2019) on have a multiplier. Only the range in Call of Duty, 0.01–4.00, is confirmed, see below. Where a game has neither, the site says that the vertical speed cannot be carried over.

### Limits in Call of Duty

The PC versions write the limits of every setting next to its value, for example `MouseHorizontalSensibility@0 = 8.000000 // 0.010000 to 100.000000`. Files of MWII, MWIII, Black Ops 6 and Black Ops 7, saved between 2024 and 2026, were compared on one computer. All of them agree:

| Setting                                 | Range    | Value in every file |
| --------------------------------------- | -------- | ------------------- |
| `MouseHorizontalSensibility`            | 0.01–100 | 8                   |
| `MouseVerticalSensibility`              | 0.01–4   | 1                   |
| `ADSSensitivity`, `ADS…ZoomSensitivity` | 0.10–4   | 1                   |
| `MouseMonitorDistanceCoeff`             | 0–5      | 1.333333            |
| `MouseAcceleration`, `MouseFilter`      | 0–10     | 0                   |
| `Fov`                                   | 60–120   | 80.69 or 90         |

Black Ops 7 keeps them in `<account>\g.p.cod25.1.0.l.txt0` under `%LOCALAPPDATA%\Activision\Call of Duty\players`. The older games use `Documents\Call of Duty\players`. The files hold no stick settings. MW (2019), Cold War and MW4 were not checked and use the same limits as an assumption. So does Warzone, which shares the settings menu.

### Defaults in Battlefield 6

`PROFSAVE_profile` and `PROFSAVEbf6mp_profile` in `Documents\Battlefield 6\settings\steam` (`settings` itself without Steam, not checked) list every setting as text. Two files of one player, from November 2025 and December 2026, hold the same aiming values:

| Setting in the file                                          | Value         | In the menu                      |
| ------------------------------------------------------------ | ------------- | -------------------------------- |
| `MouseSensitivity`                                           | 0.015         | 20, the file stores it × 0.00075 |
| `UniformSoldierAiming`, `UniformSoldierAimingCoefficient`    | 1, 1.78       | on, 178                          |
| `VerticalSoldierStickRatio`, `VerticalSoldierStickZoomRatio` | 0.56, 0.8     | 56, 80                           |
| `GamepadRightStickDeadzoneCenter`, `…Axis`, `…MaxThreshold`  | 0.08, 0.06, 1 | 8, 6, 100                        |
| `StickAimingAccelerationAmount`                              | 0.7           | 70                               |
| `SoldierZoomSensitivity1x00` to `10x00`                      | 1             | 100 for each of the 15 zooms     |
| `FieldOfViewVertical`                                        | 59            | 90 horizontal at 16:9            |

The site takes them as defaults. [EA](https://help.ea.com/en/articles/battlefield/battlefield-6/pc-and-controller-settings-guide/) recommends the same 178 and 56, and [MP1st](https://mp1st.com/news/battlefield-6-best-settings-consoles-pc-controllers) names 178 as the default. The deadzones come from these files alone. `JoystickSensitivity` is 1.75, and its relation to the menu is not known. The older titles keep 133: `SoldierUniformAimingCoefficient` in a Battlefield 4 file is 1.333333.

## Settings files

A browser cannot open a folder by itself, so the visitor picks the files. Chrome also refuses folder access to AppData through its file system API, while ordinary file selection works.

**THE FINALS**, PC, checked in December 2026 on one computer with both versions installed:

- Both versions write to `%LOCALAPPDATA%\Discovery\Saved\SaveGames`. Steam uses `EmbarkOptionSaveGame.sav`, the Xbox app version `EmbarkOptionSaveGame_<account number>.sav`. Files ending in `_PreUpgrade` are older copies.
- The format is an Unreal save (`GVAS`) with one map from `GameplayOption.*` names to text.
- Mouse and controller sensitivity, boost, deadzone and field of view are stored as plain numbers. Zoom sensitivity is a share: 1.5 is 150%.
- The controller keeps its own zoom sensitivities, boosts while aiming and focal length scaling. The ramp-up time while aiming is spelled `ZoomLookBoostTIme` in the file.
- `LookAcceleration` was 0 in every file, so the unit of other values is not known and the site asks to check it.
- `GameUserSettings.ini` in `Saved\Config\WindowsClient` and `WinGDKClient` holds only graphics settings.

**Other games**, PC, checked in December 2026 on one computer. `<ID>` is the account number:

| Game                 | File                                                                                                                | What it holds                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Black Ops 7          | `%LOCALAPPDATA%\Activision\Call of Duty\players\<ID>\g.p.cod25.1.0.l.txt0` and a second copy `txt1`                 | mouse and aiming, no stick settings                                                                    |
| Black Ops 6          | `Documents\Call of Duty\players\<ID>\g.p.1.0.l.txt0` and `txt1`                                                     | the same                                                                                               |
| Modern Warfare III   | `Documents\Call of Duty\players\<ID>\gamerprofile.0.BASE.cst`, `gamerprofile.pc.0.BASE.cst` for a non-Steam account | the same                                                                                               |
| Modern Warfare II    | `Documents\Call of Duty\players\<ID>\settings.3.local.cod22.cst`                                                    | the same                                                                                               |
| Battlefield 6, Steam | `Documents\Battlefield 6\settings\steam\PROFSAVEbf6mp_profile`, and the older `PROFSAVE_profile`                    | everything, see the defaults above                                                                     |
| Counter-Strike 2     | `Steam\userdata\<ID>\730\local\cfg\cs2_user_convars_0_slot0.vcfg`                                                   | `sensitivity`, `zoom_sensitivity_ratio`, `m_yaw`, `sensitivity_y_scale`                                |
| Deadlock             | `Steam\userdata\<ID>\1422450\remote\user_convars.vcfg`                                                              | the same names. `m_yaw` is 0.022 here too, although the game turns twice as far                        |
| Titanfall 2          | `Documents\Respawn\Titanfall2\local\settings.cfg`                                                                   | `mouse_sensitivity`, `mouse_sensitivity_zoomed`. The view is in `profile\profile.cfg` as `cl_fovScale` |
| Overwatch            | `Documents\Overwatch\Settings\Settings_v0.ini`                                                                      | graphics only, no sensitivity                                                                          |

- Warzone is read from the Black Ops 7 file, because both run from one application. This is an assumption: the file does not name the mode.
- Windows can move Documents into OneDrive and translate the name.
- The stick sensitivity of Battlefield 6 and the number of its response curves have no known relation to the menu, so the site asks to check them.

## Controller

Speed at full stick deflection, degrees per second.

| Game                                                     | Model                                                                                                 | Confidence                        |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------- |
| Overwatch                                                | Horizontal `130 × (1 + 0.03 × S)`, 150 instead of 130 for Dual Zone. Vertical 90, ×1.15 for Dual Zone | high, one independent source      |
| Apex Legends                                             | Sens 3 is 160/120, 4 is 240/200, 5 is 300/240. Another +220 horizontally after ramp-up                | medium for 3 and 4, low for 5     |
| Call of Duty with a 0.10–4.00 multiplier or a 1–20 scale | `260 × multiplier`, vertical ×0.57                                                                    | medium, derived from older titles |
| Other games                                              | No published data                                                                                     | needs a measurement               |

- The CoD 1–20 → 0.60–4.00 table matches the [official Black Ops 6 notes](https://www.callofduty.com/ca/en/patchnotes/2024/11/call-of-duty-black-ops-6-season-01-patch-notes) exactly. The change is also confirmed for [Warzone](https://www.callofduty.com/patchnotes/2024/11/call-of-duty-bo6-warzone-season-01-patch-notes). BO7 and MW4 launched with the new scale, and equal numbers between them are an assumption.
- Fractions on a controller are confirmed only for Call of Duty: 0.01 steps on the 0.10–4.00 scale and [quarter steps from 0.25 to 14 in Cold War](https://www.callofduty.com/blog/2020/11/Black-Ops-Cold-War-Controls-and-Settings-PlayStation). MW (2019), MWII and MWIII use whole numbers from 1 to 20. For other games no source shows fractional values. Overwatch has [two decimals for the mouse](https://overwatch.blizzard.com/en-us/news/patch-notes/live/2016/07/), its notes do not mention the controller.
- Apex sensitivities 1, 2, 6, 7 and 8 are extrapolated. Advanced Look Controls set the exact speed, and the site shows the values to enter.
- THE FINALS, ARC Raiders, every Battlefield, Siege, Fortnite, Destiny 2, Cold War and BO4 use a nominal speed on the range. The site says so and offers to enter the turn time.
- Players report that Destiny 2 uses a nonlinear scale. Two measurements work better there.

### Response curves

Only the Overwatch curves have been measured: linear, exponential `u^2.4` and dual zone with a break at 86.5% of travel. The default deadzone is 26.2%. Other publishers describe curves in words, so the exponents in `shape()` are approximate. The sinusoidal curve in THE FINALS softens at both the start and the end of travel.

The converter does not match curves by name. It compares the whole response `f(travel)` including both thresholds and picks the curve, deadzone and maximum with the smallest squared difference of `√f`. The square root keeps small deflections, where fine aiming happens, as important as fast turns. The deadzone never goes below the source value, because a worn stick would drift. A built-in deadzone is used only where it is published.

### Turn acceleration in Call of Duty

The [decompiled Black Ops engine](https://github.com/SwagSoftware/KisakBlack) uses `aim_turnrate_yaw 260`, `aim_turnrate_yaw_ads 90`, `aim_accel_turnrate_enabled 1` and `aim_accel_turnrate_lerp 1200`. The turn rate grows by `1200 × sensitivity` degrees per second squared and drops at once. Full speed therefore takes 260 / 1200 ≈ 0.22 s at every sensitivity, and the range reproduces it. The same engine scales the rate by `tan(vertical FOV / 2) / 0.4778`, which is 0.99 at the default 80. Whether current titles still do that with a wider field of view is not confirmed, so the range does not. Values from 2010 are assumed to hold today.

### Turn acceleration in Battlefield

Neither the stick speed nor the acceleration law is published. What is known:

- EA describes the slider in BF2042 as the amount of acceleration when the stick is pushed all the way. 0 is Battlefield 4 without acceleration, 100 is Battlefield 1, the default is 50.
- In BF6 the Standard preset sets Aiming Left/Right Acceleration to 70, see [update 1.1.2.0](https://www.ea.com/games/battlefield/battlefield-6/news/battlefield-6-game-update-1-1-2-0).
- One player ran BF6 on a PS5 and the range side by side ([issue 1](https://github.com/OpalkoTree/flickport/issues/1)): sensitivity 38, acceleration 70, center deadzone 5. Slow turns matched. At full deflection the game turned 180° while the range turned about 220°.

The range used to treat 100% as twice the base speed. It now keeps the base speed that matched, `5.88 × S` degrees per second, and adds up to 41% at the edge, horizontally only, over 0.5 s. This is a fit to one estimate by eye, not a measurement. That test cannot tell a weaker acceleration from a slower ramp, so the 0.5 s is an assumption. The other Battlefield titles use the same numbers, also as an assumption.

### Boost in THE FINALS

The game keeps two sets of horizontal boost, vertical boost and ramp-up time: from the hip and while aiming. Two saved profiles of one player hold the same 220, 0 and 0.5 s from the hip and 40, 40 and 1 s while aiming, although their look sensitivities differ, so the site takes these as the defaults. Guides from 2023 list [200, 0, 0.5 and 40, 40, 1.2](https://www.dexerto.com/gaming/the-finals-best-controller-settings-2425231/). How a point of boost relates to degrees per second is not published. The range counts one degree per second and multiplies the boost while aiming by the multiplier of the sight, both as assumptions.

### Boost in Fortnite and ARC Raiders

Fortnite adds speed when the look stick is fully deflected and reaches it over the ramp time. ARC Raiders has the same three settings. The site assumes that a point of boost equals a point of look speed.

Sources: [Overwatch model](https://didithrow.com/overwatch-aim/controller/), [Apex settings](https://raw.githubusercontent.com/serovlade/apex-legends-config/main/profile.cfg), [ALC calculator](https://keymap.io/apex-alc-calculator/), [MW3 2011 measurements](https://denkirson.proboards.com/thread/3677), [game menus collected by XIM](https://community.xim.tech/pub/xim-game-settings), [THE FINALS update](https://www.reachthefinals.com/patchnotes/500), [EA help for BF6](https://help.ea.com/en/articles/battlefield/battlefield-6/pc-and-controller-settings-guide/).

## Aiming

Speed with a sight is `hip speed × k / zoom`, where zoom is the ratio of the half-angle tangents. With k = 1 the picture at the crosshair moves as fast as from the hip. A multiplier is turned into k in the source game and k into a multiplier in the target game.

| Game                                | Menu value for k = 1                                                        | Default |
| ----------------------------------- | --------------------------------------------------------------------------- | ------- |
| CS2, CS:GO, TF2                     | `90 / zoomFOV × tan(zoomFOV / 2)`: 0.819 at 40°, 0.787 at 10°, 0.793 at 20° | 1.0     |
| VALORANT                            | 0.908, 0.870, 0.815 for 1.15x to 1.5x, 0.747, 0.731, 0.723 for 2.5x to 5x   | 1.0     |
| Overwatch                           | 37.89 for Widowmaker and Ana, 51.47 for Ashe and Cassidy                    | 30      |
| Apex Legends (mouse), Marvel Rivals | 1.0                                                                         | 1.0     |
| Siege                               | 50                                                                          | 50      |
| PUBG                                | `10^(S / 50)`, scaled by the field of view                                  | 50      |
| Call of Duty, mouse, Relative       | `atan(c × tan(ads / 2)) / atan(c × tan(hip / 2))`, c = 1.33                 | 1.00    |
| Battlefield                         | the same with c = 1.33, menu value 133. BF6 1.78 and 178                    | 100     |
| Call of Duty, controller            | 260 / 90 = 2.89, from the engine values above                               | 1.00    |

- **Common multiplier.** Call of Duty and Battlefield also have one setting for all sights: `ADSSensitivity` next to `ADSLowZoomSensitivity` … `ADSHighZoomSensitivity`, and `SoldierZoomSensitivityAll` next to a value per zoom. The Call of Duty file describes the first as "multiplies mouse sensitivity when aiming down sights with any scope" and the others the same way for their own scopes. Guides for Battlefield 6 [set the common one to 82 and every zoom to 100](https://prodigygamers.com/2025/10/13/battlefield-6-best-infantry-controller-settings-ps-xbox-pc/). The site multiplies both. That they multiply is read from these descriptions, not measured. Stick settings follow the same rule as an assumption.
- Scopes on the range follow the live game. Besides the zooms in its menu these are [5x and 10x in Halo Infinite](https://giantbomb.com/wiki/Games/Halo_Infinite), [4x to 16x in Rust](https://wiki.rustclash.com/item/variable-zoom-scope), [8x in THE FINALS](https://www.thefinals.wiki/wiki/Sights), [5.66x in ARC Raiders](https://wzstats.gg/arc-raiders/wiki/items/blueprints/osprey-blueprint), [up to 12x in Call of Duty](https://callofduty.fandom.com/wiki/VMF_Variable_Scope), 2x and 4x in Fortnite and [3x to 10x in Tarkov](https://escapefromtarkov.fandom.com/wiki/KMZ_1P69_3-10x_riflescope). BF3, Destiny 2, Hunt, Delta Force, Deadlock, Quake Live and Black Ops 4 use a common 2x, 4x, 6x, 8x set because no list was found.
- **Pistols.** CS2, CS:GO, Counter-Strike 1.6, VALORANT, TF2, Overwatch, Marvel Rivals and Quake Live have no sights on ordinary pistols, so the range does not aim there. [VALORANT data](https://valorant.gs/weapons/sheriff/) lists no such mode for any of the Sheriff, Ghost, Frenzy, Bandit or Shorty.
- **Call of Duty pistols.** Weapon files of [CoD4](https://github.com/dan2k3k4/bp-cod4) and of [a Modern Warfare 2 remaster mod](https://github.com/S3RAPH-1M/H2M-GSC-Dump) set `adsZoomFov` to 65 for ordinary pistols, 55 for the Glock 18, TMP, PP2000 and SMGs, 40 to 50 for assault rifles. It is an absolute 4:3 angle, and 65 equals 80.7 at 16:9. With an Independent field of view a pistol therefore zooms 2.04x at 120. Current titles do not publish theirs, and players see a slight zoom at any setting. The range uses at least 1.22x, the ratio of 65 to 55. This minimum is an estimate.
- **Siege** multiplies the vertical angle by 0.90 with iron sights and by 0.59, 0.49, 0.42, 0.35, 0.30, 0.22, 0.092 with optics.
- **Battlefield pistols.** [BF6 game files](https://github.com/raymdl/BF6-Weapon-Analyzer/pull/53) give all iron sights the 1.5x sight, confirmed there in the game. Players measured [1.25x for BFV pistols](https://www.mouse-sensitivity.com/forums/topic/4841-battlefield-v-1x-iron-sights-zoom-pistol-zoom-being-weird/). The other Battlefield titles use the same 1.25x as an estimate.
- **Tarkov** takes 15 degrees off the vertical angle without a magnifying scope, as [decompiled code](https://github.com/itinybad/SPT-Client-400/blob/HEAD/Assembly-CSharp/EFT/Animations/ProceduralWeaponAnimation.cs) shows. **Rust** takes off 20 by default in [its code](https://github.com/Ailtop/RustDocuments/blob/HEAD/Assembly-CSharp/IronSights.cs); a weapon may override it.
- **Other pistols:** 1.28x in Apex, [1.4x in Halo Infinite](https://www.halopedia.org/MK50_Sidekick), 1.4x for a hand cannon in Destiny 2 and 1.5x in Hunt. The last two come from players. Fortnite [keeps the field of view](https://www.kovaak.com/sens-scaling/) with most weapons. THE FINALS lists [1.5x for iron sights](https://www.thefinals.wiki/wiki/Sights) and 1.5x to 2.25x for most optics, so its ordinary sight is 1.5x here. No value was found for PUBG, ARC Raiders, Delta Force and Deadlock, where the pistol keeps the hip view.
- One setting that covers several scopes follows the weakest of them.
- The real zoom of Call of Duty, Battlefield, Siege and PUBG sights is taken from the printed number. Marvel Rivals does not publish it, so its scope is shown as 2x.
- The controller row for Call of Duty comes from an old title and is an assumption for current ones.

Sources: [game-sens](https://game-sens.jor.dev/), [Ubisoft on Siege](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/6kY6b5JByBY3P6vQWWinla/fov-and-input-sensitivity).

### Added in December 2026

`k` is the speed at the crosshair relative to hipfire. The site aims for the same `k` in both games.

| Game        | Law                                                                                                                                         | Confidence      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| THE FINALS  | `k = value / 100` with Mouse Focal Length Sensitivity Scaling on. With it off the value applies to the turn speed, `k = value / 100 × zoom` | medium          |
| Fortnite    | turn speed × `FOV / 80` × value, for angles of 80°, 40° and 15°                                                                             | medium          |
| Delta Force | monitor distance with the coefficient, a value per zoom                                                                                     | medium          |
| Destiny 2   | `k = modifier`                                                                                                                              | low, one source |
| Rust        | turn speed × `FOV / hip FOV` × `input.ads_sensitivity`                                                                                      | low             |
| Overwatch   | 54.69 for Emre and 62.5 for Freja at 103°                                                                                                   | medium          |
| CS2, CS:GO  | AUG and SG 553 at 45°, second zoom of SSG 08 at 15°                                                                                         | high            |

THE FINALS has separate multipliers for ordinary sights and for scopes. A player reports from the game menu that the scoped one goes up to 200 with a default of 150, and a settings file holds 1.5. The upper limit of the ordinary one is not confirmed, so the site keeps 100.

The controller has its own pair of multipliers and its own Focal Length Sensitivity Scaling. Nothing is published about them, so the site assumes the same law as for the mouse. The default of 60 comes from the saved profiles of one player: 60 and 60 in the one where the look sensitivity is still at the default 200 / 170, 100 and 60 in the other. The limits, 100 and 200, repeat the mouse ones and are not confirmed.

Counter-Strike 1.6 follows the law of CS2 with a default ratio of 1.2 instead of 1.0, as [the Half-Life SDK](https://github.com/ValveSoftware/halflife/blob/master/cl_dll/hud.cpp) and the settings file show. The client code of the game itself is not public, so the confidence is medium. Its scopes are 55° for AUG and SG-552, 40° for the first zoom of the others, 10° for the second zoom of the AWP and 15° for the rest, from [ReGameDLL_CS](https://github.com/s1lentq/ReGameDLL_CS/tree/master/regamedll/dlls/wpn_shared), a community reconstruction of the game code.

Tarkov multiplies its own aiming sensitivity by a value of the installed sight and ignores the hipfire one. The values per sight were not found. Hunt has an independent sensitivity for each kind of sight, but the angles of its sights are not confirmed. Both are therefore left out.

Sources: [KovaaK's scaling](https://www.kovaak.com/sens-scaling/), [THE FINALS thread](https://steamcommunity.com/app/2073850/discussions/0/4031347929698344349), [Hunt thread](https://steamcommunity.com/app/594650/discussions/8/2143092024483670406), [Tarkov client code](https://github.com/itinybad/SPT-Client-400), [Destiny 2](https://clip.dor.gg/en/blog/destiny-2-sensitivity-range), [Rust](https://clip.dor.gg/en/blog/rust-sensitivity-range).

## Aim assist

[Decompiled CoD4 code](https://github.com/jplakon/CallOfDuty4_VR/blob/HEAD/src/aim_assist/aim_assist.cpp) keeps 0.4 of the turn speed near a target from the hip and 0.5 with a sight. The zone is 90 of 640 virtual pixels wide. Lock-on works only while a stick is moved by at least 5%, and the pull on raising the sight is off by default.

The range follows the same idea but is weaker on purpose: 0.82 from the hip, 0.72 with a sight, a pull of 6% and 12% of the stick speed, and one correction of up to 0.8 degrees when the sight goes up. These numbers are our choice, not a measurement. They are the same for every game, so neither side of a comparison gets an advantage.

## Not covered yet

- Controller: Look Dampening in Fortnite, Stick Input Acceleration Presets in BF6 and BF2042, separate curves, vertical ratios and boosts while aiming outside THE FINALS, gyro aiming and aim assist strength in THE FINALS, Advanced Look Controls in Apex as an input, deadzones in Destiny 2, Extra Sensitivity and Aim Smoothing in Overwatch, Slope Scale in Call of Duty.
- Aiming multipliers in ARC Raiders, Halo Infinite, Tarkov, Hunt, Deadlock, Quake Live, BF3, Black Ops 4, Marathon, WARDOGS, Titanfall 2 and Insurgency: Sandstorm. On a controller also in Apex Legends.
- Legacy ADS sensitivity in Call of Duty and Battlefield with Uniform Soldier Aiming off.
- Confirmed mouse scale maximums in Destiny 2, Apex, MW (2019), Cold War and BO4.
