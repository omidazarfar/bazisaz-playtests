# Technical validation and asset provenance

Engine: omidazarfar/bazisaz at `cdae381c22a3e4366aadba4221c418d8f7c1caed` (checked out, `npm install`, `npm run build`).
No engine file was changed (`git status` clean in the engine repository throughout).

## Preflight
`node scripts/game.mjs preflight` → `PASS editor`, `PASS player`, "The editor and player are ready."

## Check (restricted mode)
`node scripts/game.mjs check blinkstrike.json --restricted` → **"It runs."** Restricted mode raised no asset problem.
Remaining editor warnings, investigated:
- *Prefab "drifter" / "spiker" / "gunner" / "bomb" / "brute" / "ward" / "elite" is never made.* **False positive.**
  These prefabs are made by `spawn` actions inside custom behaviors (`portal`, `warden`), which the check does not
  scan. Every one of them appears in playtest observations (e.g. pt-f9-unlock, pt-v-phone). Reported as a tooling
  limitation; not suppressed.
- Quality note *"one playable scene"* (low confidence): intentional — an endless wave arena with a title and a
  game-over scene; progression is by waves, not scenes.

## Export
Official exporter `node scripts/benchmarks/export-game.mjs blinkstrike.json <out> --press Enter --expect-scene arena`
verified: loads from its own bytes; title is the game name; the clock runs; pressing Enter starts scene `arena`;
no page errors; no request leaves the page. Its `verification.json` (engine commit, player/editor hashes, export
hashes) is published with the game. A second local check served the folder over plain HTTP (python http.server)
and opened it in headless Chromium with all non-localhost requests blocked (see `local-http-check.json`).

## Asset provenance
All 13 pictures were stored by the official tools; none were drawn, generated, downloaded or edited by me:
| asset | source |
|---|---|
| art-bat, art-slime, art-spikeball, art-ufo, art-bomb, art-alien, art-skeleton, art-star, art-heart, art-btn-wide, art-btn-play | Bazisaz library, via `game.mjs picture`, drawn in the library's own **minimal** style by `game.mjs style` |
| art-btn-pause, art-panel | added by the official `pause-menu` part |
Sounds: built-in names only (whoosh, slash, knock, tick, laser, boom, clang, powerup, puff, click, lose, win) and
built-in music (`music:calm`, `music:tense`, `music:dungeon`, `music:mystery`). Fonts: the game's default.
Native primitives (ellipse/rect/bar/text) are used only for gameplay geometry and UI: blink marker (invisible
in practice), portals (rings), enemy shots (orbs), bomb blast, the Warden's ward ring, charge/progress/combo bars,
text. The data: URIs in the JSON are the library pictures as the official `picture` tool writes them.

## Authoring method
The project JSON was produced by `game.mjs new blank`, `game.mjs style … minimal`, `game.mjs picture …`,
`game.mjs part … pause-menu`, and a Python script (`build/final.py`) that writes the remaining **declarative**
objects, prefabs, rules and custom behaviors — equivalent to editing the JSON by hand, which AGENTS-GAMES.md
describes. It contains no executable gameplay code; every behavior is an official block, checked by `check`.
