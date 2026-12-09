# Wispherd — independent original (Bazisaz tools only)

Made on 2026-12-09 by one clean-context agent that was allowed only Bazisaz's author docs (`AGENTS-GAMES.md`,
`docs/agents/*.md`), the official CLI `scripts/game.mjs`, and hand edits of the project JSON. No code of its own,
no engine source, no other games, no art or sound outside the Bazisaz library. It designed the game itself
(from `new blank`). Exported through the editor's official exporter (`export-game.mjs --press Enter
--expect-scene night-1`); `verification.json` records hashes and checks.

## How to play (portrait)

You are the Lamplighter. Drag anywhere (floating joystick) or use arrow keys. Lost wisps follow you once inside your
lantern's light; lead them into the shrine's glow. The lantern burns down all the time and the light shrinks with
it; every wisp brought home refuels it. Shadows patrol: they eat wisps and take a heart (3 hearts). Several wisps
home within 2 s = FLOCK chain bonus. Three nights: Meadow (6 wisps), Marsh (8, faster shadows), Hollow (10, plus
hunters that chase your wisps). Pause top right.

## Evidence (agent's own playtests)

- `check` and `check --restricted`: "It runs, and the editor has no warnings."
- One continuous playtest from title through nights 1–3 to the win (score 960); separate sessions proved game over
  by shadows → retry same night, game over by empty lantern → menu → new game, and pause freezing the oil.
- Not played after the last change: the night-3 rule where hunters catch wisps within 85 px (checked and run
  headless without errors only). Fun and sound need a human.
- `playtests/`: the data-only playtest scripts it used.

## What the agent found missing in Bazisaz

1. `chase` stops at the target's edge and never overlaps, so "chase and eat on touch" fails silently (undocumented).
2. Spawn `awayFrom`/`clearOf` take one group only.
3. No behaviour setting bound to a formula (had to `setBehavior` every 0.25 s).
4. No "go to scene named by a value" / "previous level" (retry needed three sub-rules).
5. `part` and `audio-profile` rewrite the file to ~6,800 lines with MB of embedded media; no shared rules across scenes.
6. Playtest lab shows a patrol's speed as 0 (no direction).
7. Playtest scripts cannot branch; no official interactive mode.
8. Tutorial cards ignore keys pressed right after they appear (docs mention only taps).
9. `check --restricted <file>` prints help; the flag must follow the file.
