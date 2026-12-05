# Blinkstrike — encounters (milestone 2, increment B): three builds to compare

Three builds of the same game, side by side. **Audio and visuals are identical in all three**
(`compare-projects.mjs` fails on any audio or visual difference; it passes for both). They differ only in how the
enemies keep apart, appear and attack.

| | Build | What is different | Play (live only after the playtests PR is merged) |
|---|---|---|---|
| A | [baseline](../blinkstrike-encounters-baseline/) | Nothing: `blinkstrike-audio-designed/project.json`, byte for byte, exported with the increment-B engine. | <https://omidazarfar.github.io/bazisaz-playtests/blinkstrike-encounters-baseline/> |
| B | [minimal](../blinkstrike-encounters-minimal/) | The engine's new defaults, no design change: one call of the encounter profile `fair` (30 fields, [diff](diff-minimal.txt)). Enemies keep 16 px apart edge to edge, so they no longer sit on each other; a portal's enemy is not made on top of another (apart 24, shifted up to 60 px). Contact still hurts at once. | <https://omidazarfar.github.io/bazisaz-playtests/blinkstrike-encounters-minimal/> |
| C | [redesigned](../blinkstrike-encounters-redesigned/) | B plus readable, coordinated melee: drifters and brutes get the `attack` behavior (a red flash for 0.6 s / 0.8 s, then a lunge at where you were when it started; then a short opening). At most 2 attack at once (`attackSlots` melee 2); the others wait 150–180 px off. Touching a drifter or brute hurts only while it strikes. Spikers, gunners, bombs and the Warden unchanged ([diff](diff-redesigned.txt), 35 fields). | <https://omidazarfar.github.io/bazisaz-playtests/blinkstrike-encounters-redesigned/> |

Earlier builds (`blinkstrike/`, `blinkstrike-engine-a/`, `blinkstrike-audio-designed/`) are unchanged.

## Baraye owner (Finglish)

1. Har se ro roo **hamoon gooshi**, posht-e ham, har kodoom ta moj-e 4 ya bishtar bazi konid (A, B, C).
2. Too B doshman-ha nabayad roo ham beoftan. Too C, drifter (doshman-e sade) va brute (bozorg) ghabl az hamle
   **ghermez cheshmak mizanan**: vaght darid jakhali bedid ya zoodtar bezanid-eshoon.
3. Emtiaz-ha ro too `QUESTIONS-FOR-OWNER.md` (mokhzan-e bazisaz) benevisid.
4. Hich adami hanooz in-ha ro bazi nakarde; adad-haye paeen az bot-e azmayeshgah-an, na lezzat.

## How the builds were made

```
node design-encounters.mjs <bazisaz checkout> ../blinkstrike-audio-designed/project.json ..
node <bazisaz>/scripts/benchmarks/export-game.mjs ../blinkstrike-encounters-<name>/project.json ../blinkstrike-encounters-<name> --press Enter --expect-scene arena
node compare-projects.mjs ../blinkstrike-audio-designed/project.json ../blinkstrike-encounters-<name>/project.json
```

Each export was visited from its own bytes (no request leaves the page, no page error, the clock runs, Enter starts
the arena); engine commit and hashes are in each `verification.json`.

## What the lab bot saw (not a person; not fun)

`<bazisaz>/scripts/benchmarks/encounter-baseline.mjs`, same bot and seeds for every build ("aimed": taps the enemy
nearest the hero every 0.5 s, ±18 px; "slow": every 1 s, ±30 px; "passive": never taps; `-w4`/`-w7`: a labelled
FIXTURE that starts at wave 4/7). The game's own randomness is not seeded, so single runs vary; the bot does not
dodge or read warnings, so survival here says little about C. Raw lines: [`bot-runs.log`](bot-runs.log) (one C run,
slow-w7, crashed with a transient lab error and was re-run once; the re-run is in the table).

| Run | Build | Lasted | Wave | Score | Crowd max | Overlapping pairs (mean/step) | Worst overlap | Pressing (mean / max) | Attacks (started, most at once, shortest warning) |
|---|---|---|---|---|---|---|---|---|---|
| aimed-s1 | A baseline | 59.5 s | 5 | 1990 | 4 | 0.01 | 0.55 | 0.04 / 2 | — |
| aimed-s1 | B minimal | 61 s | 5 | 2590 | 4 | 0 | 0.4 | 0.03 / 2 | — |
| aimed-s1 | C redesigned | 48 s | 4 | 1365 | 4 | 0 | 0 | 0.03 / 1 | 33, 1, None s |
| aimed-s2 | A baseline | 61 s | 5 | 2725 | 5 | 0.01 | 0.74 | 0.03 / 3 | — |
| aimed-s2 | B minimal | 53 s | 4 | 1770 | 5 | 0 | 0.03 | 0.05 / 1 | — |
| aimed-s2 | C redesigned | 59 s | 5 | 2220 | 6 | 0 | 0.48 | 0.05 / 2 | 36, 1, 0.6 s |
| slow-s1 | A baseline | 37.5 s | 3 | 580 | 4 | 0 | 0 | 0.04 / 1 | — |
| slow-s1 | B minimal | 36.5 s | 3 | 650 | 2 | 0 | 0 | 0.05 / 1 | — |
| slow-s1 | C redesigned | 40.5 s | 3 | 665 | 6 | 0 | 0.02 | 0.07 / 1 | 22, 1, 0.6 s |
| passive | A baseline | 13 s | 1 | 0 | 4 | 0 | 0.2 | 0.14 / 2 | — |
| passive | B minimal | 12.5 s | 1 | 0 | 4 | 0 | 0 | 0.16 / 2 | — |
| passive | C redesigned | 14.5 s | 1 | 0 | 4 | 0 | 0.64 | 0.03 / 1 | 7, 1, 0.6 s |
| slow-w4 | A baseline | 15.5 s | 4 | 410 | 7 | 0.12 | 0.76 | 0.09 / 2 | — |
| slow-w4 | B minimal | 24.5 s | 5 | 485 | 8 | 0 | 0.69 | 0.1 / 2 | — |
| slow-w4 | C redesigned | 15.5 s | 4 | 285 | 8 | 0 | 0.46 | 0.14 / 2 | 4, 1, 0.6 s |
| slow-w7 | A baseline | 12.5 s | 7 | 540 | 12 | 0.58 | 0.79 | 0.14 / 3 | — |
| slow-w7 | B minimal | 13.5 s | 7 | 300 | 11 | 0.01 | 1 | 0.44 / 3 | — |
| slow-w7 | C redesigned | 15.5 s | 7 | 390 | 11 | 0.01 | 0.74 | 0.49 / 3 | 10, 2, 0.6 s |
| aimed-w7 | A baseline | 11.5 s | 7 | 60 | 12 | 0.88 | 0.64 | 0.66 / 4 | — |
| aimed-w7 | B minimal | 12.5 s | 7 | 45 | 11 | 0 | 0.93 | 1.16 / 4 | — |
| aimed-w7 | C redesigned | 11.5 s | 7 | 325 | 11 | 0.01 | 0.78 | 0.2 / 3 | 8, 0, None s |

Reading:
- **Piling up is gone in B and C**: in late waves A has 0.58–0.88 overlapping pairs per step (enemies on each other
  in half the steps); B and C 0–0.01. Short overlaps still happen for a moment (a worst of 0.7–1.0): a portal's enemy
  made "anyway" on a crowded spot, or one knocked into another by a strike's push; they are separated within a step
  or two.
- **Pressure is not lower in B**: enemies that cannot stack spread round the hero instead, so more of them touch it
  at once in wave 7 (mean 0.44–1.16 vs 0.14–0.66). Spacing makes the crowd readable; it does not make it easier.
- **C limits how many hit at once** (2 by design; usually 1 here) and every warned attack gave its full 0.6 s; the
  bot kills most attackers before their warning ends (shortest warning "None": no warning finished).
- **Survival** is within the noise of single runs for all three; whether C is fairer must be judged by a person.
