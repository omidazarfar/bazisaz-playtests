# BLINKSTRIKE

**Touch a monster and you are already through it.** Blinkstrike is a one-thumb arena slasher for phones. Every
kill gives your blink back, so the only way to stay alive is to keep killing.

- **Play:** `index.html` in this folder (works offline, with no downloads from elsewhere).
- **Download:** `blinkstrike-web.zip`. Unzip it and open `index.html`.
- **Edit:** `project.json` opens in the Bazisaz editor.

## How to play
1. **Tap a monster.** Your star blinks into it and strikes it.
2. **You have 3 blinks** (the bar under the star). Every kill gives one back, and they also refill slowly by
   themselves. Tapping empty ground also blinks you there, but it costs a blink and earns nothing.
3. **Do not let monsters touch you** while you stand still. You have 3 hearts.
4. **Chain kills** for a combo. Every 4 kills raises the score multiplier, up to ×8. The combo breaks after 1.8 s
   without a kill, or when you get hit.
5. Each wave has a goal (clear N monsters). Each new wave adds one idea:
   - Wave 1 **Bats.** Just strike them.
   - Wave 2 **Spikers.** They flash, then grow spikes. Strike them only while soft.
   - Wave 3 **Gunners.** They flash red, then shoot. Shots hurt you even mid-blink.
   - Wave 4 **Bombs.** Strike one near a crowd and the blast kills them all.
   - Wave 5 **The Warden.** While it is red with a ring, it is armed and shooting. Strike it only when it turns white
     and shows **OPEN!**. Each Warden wave gives back a heart.
   - Wave 6 **Brutes.** They take three hits each.
   - After that, monsters come faster and hungrier, and the Warden returns every 5 waves.
6. **Wave clear** gives a bonus, doubled if you were not hit during the wave.

**Pause:** the ❚❚ button at the top right (or P). From there, Resume, Restart or Menu.
**Keyboard (desktop):** Enter = Play / Retry, P = pause, Esc = resume / menu. Click monsters with the mouse.

**Saved on your device:** best score, best wave and best combo, plus 7 achievements. Reach wave 6 (or 11) and the
title offers to **start from WAVE 6 / WAVE 11**.

## Files in this folder
| File | What it is |
|---|---|
| `index.html`, `blinkstrike-web.zip` | Standalone game (official Bazisaz exporter) |
| `project.json` | Complete editable game |
| `screenshots/` | 01–07 come from lab run pt-zy-2 (the build before the cycle-9 fix, which changed only when bests are saved). 08 is the game-over screen from pt-zw-human. 09–10 show the exported page in headless Chromium at phone size. 11 is the title with WAVE 6 unlocked (pt-f9-unlock, an earlier build with the same title screen). 12 is the contact sheet used to diagnose the Warden in cycle 8. |
| `docs/01-CONCEPTS.md` | Three concepts explored |
| `docs/02-…`, `docs/03-…`, `docs/05-…` | Original creative visions (saved before building, never rewritten) |
| `docs/04-PROTOTYPE-COMPARISON.md` | Two prototypes, playtested, and why Blinkstrike won |
| `docs/06-REFINEMENT-LOG.md` | Playtest and refinement history (9 cycles) |
| `docs/07-VALIDATION-AND-PROVENANCE.md` | Technical validation and asset provenance |
| `docs/08-ENGINE-EVALUATION.md` | Bazisaz limitations, assessments and top-10 improvements |
| `docs/09-FINAL-EVALUATION.md` | Quality questions, creative realization and unverified areas |
| `verification.json`, `local-http-check.json` | Exporter self-check and offline local HTTP check |
| `playtests/` | Summaries of all bot playtest runs, plus the final restricted `check` output |
| `prototypes/` | Editable JSON of the two prototypes (A: Blinkstrike, B: Close Call) |
| `build/` | The scripts that wrote `project.json` (they produce JSON only and never run inside the game) |
