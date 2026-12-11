# Last Lamp: independent authoring report

- Start: Fri Dec 11 17:38:59 UTC 2026
- End: Fri Dec 11 18:01 UTC 2026 (about 22 minutes)
- Files: game `game.json`; verified export in `export/`; input files `art-pack*.json`, `batch-*.json`, `design-plan.json`, `ops-*.jsonl`; Lab outputs `lab-*/` and `lab-*.log`; scene pictures in `shots/`.

## 1. The game

**Last Lamp** is a portrait game that lasts about one minute. A lighthouse lamp sits at the top of the screen. Shadow creatures ("shades") climb out of the sea at the bottom and move toward the lamp.

- **Action.** Tap a shade to hit it with the lamp's beam. Each hit costs 1 oil. There are 6 oil drops, shown as icons, and oil refills at 1 drop every 1.1 s. With no oil, a tap only shows "No oil!". The **FLARE** button costs 5 oil and burns every shade on screen; it dims while you have less than 5 oil. An **oil cask** drifts across the shoreline every 9 s and gives +3 oil if you tap it.
- **Decisions.**
  - Spend oil one beam at a time, or save 5 for a flare.
  - Choose which shade to burn first. A brute costs 3 oil but takes 2 of your 3 flames if it reaches the lamp. A wisp needs only one hit but arrives fast.
  - Take the passing cask, or keep beaming.
- **How the challenge changes.** The run has four tides, one every 15 s, each announced by a banner:
  1. Crawlers only.
  2. Wisps join (fast, fragile).
  3. Brutes join (3 hits, bite 2, with a health bar).
  4. A surge: an extra crawler every 0.9 s until dawn.
  The HUD shows "Tide n/4" and "Dawn in Ns".
- **Win:** the 60 s timer reaches dawn while the lamp still has a flame. The remaining shades are destroyed and the game goes to the Dawn screen.
- **Loss:** each shade that reaches the lamp removes its bite of flames (3 flames in total). At 0 flames the game goes to the "The lamp went dark" screen.
- **Retry:** both ending screens have a button ("Try again" / "Play again") that resets the values and restarts the night. They also show the score (shades burned) and a saved best score.
- **Look:** original vector art made with `art` in four packs (11 assets): a night sea background with a beam cone, a striped tower, the lamp, three shade silhouettes, the cask, flame and oil-drop HUD icons, the flare panel and an amber button. The palette is warm amber for everything that belongs to the player and violet/cyan for the enemies.

## 2. Docs and commands that helped, and what I did not use

**Docs that helped:**
- `AGENTS-GAMES.md` (the model section).
- `quick-start.md` and `start-here.md` (the loop).
- `game-design.md`: plan fields and the decision checklist.
- `genres/arena.md` (chosen by `structure --genre arena --input tap --objective defend`).
- `batch.md`: the list of operations. It showed that the batch has no variable or scene operations.
- `visual-assets.md`: the art pack schema. The example pack was enough to write all four packs.
- `recipes.md`: `lives-and-game-over`, `start-screen`, `game-over-screen`, `scarce-ability-recharge` and `escalating-threat`. The last two directly shaped the oil and the tides.
- `catalogue.md` sections for: scene, object, tapObject, dead, value, damage, spawn, mover, chase, spawner, setValue, setBehavior, floatText, feedback, setText, bar.
- `input.md`: tap assist and padding.
- `playtest.md`: operations, frame timing, observation fields and limits.

**Commands that helped:**
- `new blank`, `structure`, `art` (×4), `batch` (5 files, dry run first), `part` (timer, hearts, best, waves, startscreen, gameover ×2), `check` (also `--restricted`), `shots`, `sounds --search`, `playtest`, `design --plan --save`, `export`.
- `repairs --symptom` was tried once and returned nothing.

**Not used:**
- `levels`, `library`, `picture`, `sound`, `audio-profile`, `encounter`, `effects`, `vfx-style`, `style`, `controller`, `assets`, `run`, `preflight`.
- The docs `collision.md`, `vfx.md`, `compose.md`, `level-design.md`, `quality-bar.md`, `diagnostics.md` and the `exam/` folder.

## 3. Validation failures and surprises, and how I repaired them

1. **The CLI cannot add variables or scenes.** The batch only has object, prefab, rule, behavior and scene-settings operations, and there is no `add_value` or `add_scene` command. A dry-run batch using an undeclared `oil` was refused with "missing variable ... add to project.variables". Since I was not allowed to edit the JSON by hand or by script, I used **parts** to get the variables and scenes I needed:
   - timer → `time` (repurposed as the dawn countdown)
   - hearts → `lives` (the lamp's flames)
   - best → `best`
   - waves → `wave` (repurposed as the tide)
   - startscreen and gameover ×2 → the title, loss and win scenes

   I then restyled or hid the stock objects and rewrote their rules with `updateRule`.

   **Oil** had no variable a part could supply, so it is an object value on the lamp (`values.oil`). The six drop icons are switched on and off by one rule with sub-rules.

   Side effects of this workaround:
   - Hidden stock HUD objects (the clock and trophy frames, the Continue button) and their assets remain in the project, because there is no delete operation.
   - Variable names are not descriptive (`time`, `lives`, `wave`).
   - The project's `meta.name` is still "game", because nothing I could use changes `meta`.
2. **Art pack refused** `direction.exceptions: ""` ("Expected nonempty text"). I changed it to "None".
3. **`musicIntensity` with `amount`** was refused. The validator named the right fields (`level`, `seconds`), and I fixed it.
4. **An empty rule warning.** I had emptied a part's start rule (`saveGame`). `check` warned that it did nothing, and there is no way to delete a rule. I gave it a real job: showing the opening banner and setting the music level.
5. **Spawning at a group spawns one at every member.** The waves part's gates are a group, so each spawn made 3 shades at once. I found this in the first Lab probe, where 9 crawlers were on screen at 7 s and an idle player lost at about 12 s. I repaired it by spawning at one sea gate with `scatter` 260.
6. **Win and loss could happen together.** In a Lab run the game reached Dawn with `lives` -1, because the 60 s timer and the last bite landed within the end delay. I repaired it with three changes:
   - The win rule now requires `lives > 0` and destroys all shades.
   - The loss rule now requires `time > 0`.
   - The surge is a little harder (0.9 s instead of 1.1 s).
7. **`shots` took more than 2 minutes** and timed out my foreground shell; it finished in the background.
8. **Playtest observe argument.** `"screenshot":true` is not an argument and got "Unknown playtest operation or argument". The default mode is already a screenshot.
9. **`design` review facts look empty.** It reported `playableScenes: []`, `endingScenes: []` and `feedbackActions: 0`, although the game has 1 playable scene, 2 endings and several feedback actions. It also first refused `variety` written as a string (it must be a list); I fixed the plan.
10. Quality notes about invisible spawn markers ("gate drawn as a plain rect") were left as they are, because these objects are invisible markers, not gates.

## 4. What I verified in the Playtest Lab

**How the tests were run.** The `./bz` wrapper reads all of stdin before the Lab starts. So I could not make live decisions (I tried a live driver, `tools/player.py`, and it hung). Instead, all inputs were scheduled ahead as JSON lines (`tools/gen_ops.py` writes only Lab input lines, never game data). Each policy was played for 2 runs with `restart`:
- **Play:** a real tap on the title button at frame 24.
- **idle:** no inputs at all.
- **beam:** taps every 15 frames just under the lamp, where shades converge (a defender hitting shades as they arrive). Taps that hit no shade spend nothing.
- **flare:** the beam taps plus a FLARE tap every 4 s.
- **full:** flare play plus taps on the cask's path.

**Results** (final build; state observations at about 2, 14, 29, 44 and 58 s, plus one after the end):

| policy | run 0 | run 1 |
|---|---|---|
| idle | loses at about 15 s (score 0) | loses at about 16 s (score 0) |
| beam only | runs out of oil in the surge; lamp dark at about 0–3 s before dawn (score 58–59) | same |
| beam + flare | Dawn with all 3 flames (score 109) | Dawn with all 3 flames (score 109) |
| full | Dawn, 3 flames (score 109) | Dawn, 3 flames (score 75) |

- **Tides:** `wave` went 1→2→3→4 at 15/30/45 s, and the oil drops were seen changing (6, 4, 0, ...).
- **Retry:** tapping the button on both the loss and the Dawn screens returned to level-1 with time 59, lives 3, score 0. Checked in all 8 runs.
- **Cask:** in a separate session (`lab-cask`), a tap on the drifting cask at frame 756 removed it. The rule counters show `cask-tap` matched with 4 actions, and `oil-cap` fired (oil would have gone over 6).
- **Screenshots:** the level at about 14 s and 44 s (HUD readable, the flare dims below 5 oil, brute health bar shown); `shots/` for all four scenes on design and tall layouts; the export's `visitor.png`.
- **Export:** `export` passed its checks (runs, clock runs, no page errors, no outside requests).

**Not verified:**
- Adaptive play that targets specific shades (no live decisions through the wrapper). The "which shade first" decision is therefore stated, not proven separately in the Lab.
- That the choke-point strategy is not dominant. It probably is too strong for a beam+flare player, and a person should judge the difficulty.
- A phone-portrait layout in the Lab.
- Sound: nobody listened.
- Fun, fairness and readability of the banners: these need a human.
- How the export page title appears, given that `meta.name` is "game".

## 5. Friction

- **The biggest gap:** the CLI has no way to add a variable or a scene, or to change `meta` (game name), and the batch cannot delete objects or rules. The docs and recipes describe `add_value` and `add_scene` (MCP tools) as if they were available, but they are missing from the CLI. Using parts to get variables works, but it leaves dead objects and assets and generic names.
- **The logging wrapper buffers all of stdin**, so the documented "persistent lab, decide between operations" loop is impossible through `./bz`. I could only schedule inputs ahead, and randomness makes replay-and-extend unreliable.
- Spawning at a group (`at: {by: tag}`) spawns at every member. The catalogue does not say this, and the waves part relies on it silently.
- The `design` review's facts were empty for this game, so its runtime checks gave no project-specific help.
- `shots` is slow (more than 2 minutes for 4 scenes); `playtest` is fast by comparison.
- The part notes are in Persian only, which makes them hard to read for an English-speaking agent.
- Observation field naming (`values.oil` returned as a flat key, and `entities` sometimes missing the lamp under the default limit) took one probe to learn.
- Rule diagnostics in a state observation are under `result.rules.rules`, which I found only by inspecting the keys.
