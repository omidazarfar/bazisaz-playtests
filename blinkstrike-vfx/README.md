# BLINKSTRIKE — visual effects comparison (milestone 2, increment D)

Three builds of the same game, made from the published
[blinkstrike-encounters-redesigned](../blinkstrike-encounters-redesigned/) project (the build preferred in B). Only the
visual effects differ: audio, rules' logic, timings, sizes, pictures and assets are unchanged (`compare-vfx.mjs`
checks every field and fails on anything else).

| Build | What changes |
|---|---|
| [blinkstrike-vfx-baseline](../blinkstrike-vfx-baseline/) | Nothing: the published project, byte for byte, exported with the D engine. Old games look as before (the bots saw 0 new effects). |
| [blinkstrike-vfx-minimal](../blinkstrike-vfx-minimal/) | One field, `meta.vfx: "neon"`: the engine's own moments (dash, defeat, damage, victory) play the library's effect in the neon style. [diff](diff-minimal.txt) (1 change) |
| [blinkstrike-vfx-designed](../blinkstrike-vfx-designed/) | Minimal plus effects placed where BLINKSTRIKE's own evaluation asked for them (08 §1: "a bright line from start to end of the blink", "afterimage"; 09: "the lack of a true streak or slash visual"): a ribbon of light and afterimages on the hero instead of the dotted trail; a beam along each blink; a slash on every strike; red breaks for monsters that hurt you; an impact where an orb hits; a warning on every telegraph; a big impact for bombs and the Warden; combo milestones that grow. [diff](diff-designed.txt) (24 changes) |

Made by `design-vfx.mjs`; checked by `compare-vfx.mjs`. Exported locally with `export-game.mjs --press Enter
--expect-scene arena` from the engine commit in each `verification.json`.

## Bot play (not a person)

`vfx-bot.mjs` in the engine repository plays each build in the official playtest lab: it taps the monster nearest
the hero every 30 frames (60 s runs) and records the effects. Seeds 1 and 2 from wave 1; seed 3 from wave 7 (a
labelled fixture: the start wave is rewritten). Files: `bots/`.

| Build | Seed | Seconds | Score | Wave | Effects started | Most pieces | Most shapes | Most afterimages / ribbons | Dropped | Left at end | Step ms (mean) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| baseline | 1 | 58 | 1970 | 5 | 0 | 0 | 0 | 0 / 0 | 0 | 0 | 0.155 |
| baseline | 2 | 59.5 | 2660 | 5 | 0 | 0 | 0 | 0 / 0 | 0 | 0 | 0.145 |
| baseline | 3, from wave 7 | 13.5 | 0 | 7 | 0 | 0 | 0 | 0 / 0 | 0 | 0 | 0.357 |
| minimal | 1 | 59.5 | 2300 | 5 | 129 | 101 | 3 | 0 / 0 | 0 | 2 | 0.168 |
| minimal | 2 | 58.5 | 2310 | 5 | 125 | 92 | 3 | 0 / 0 | 0 | 0 | 0.181 |
| minimal | 3, from wave 7 | 13.5 | 65 | 7 | 24 | 99 | 2 | 0 / 0 | 0 | 0 | 0.336 |
| designed | 1 | 59.5 | 2450 | 5 | 260 | 143 | 9 | 3 / 1 | 0 | 1 | 0.176 |
| designed | 2 | 59.5 | 2380 | 5 | 260 | 126 | 4 | 2 / 1 | 0 | 0 | 0.169 |
| designed | 3, from wave 7 | 16.5 | 85 | 7 | 95 | 89 | 10 | 0 / 1 | 0 | 1 | 0.369 |

Budgets (480 pieces, 48 shapes, 64 afterimages, 24 ribbons) were never reached; nothing was dropped. Step time is the
game's logic in this container's headless Chromium, not a phone. These numbers say the effects play and are let go;
they say nothing about how they look or feel. **No person has played these builds yet.**
