# bazisaz-playtests
Official Bazisaz game benchmarks and playtests

## Games

`games.json` lists the published games; `node scripts/index.mjs` writes `index.html` from it.

| Game | What it is |
|---|---|
| [needle-run](needle-run/) | Phase 1A benchmark, made by an agent before the Good-by-default milestone. Owner rating 3/100. Kept unchanged. |
| [needle-run-improved](needle-run-improved/) | The same brief rebuilt with the Good-by-default capabilities. A demonstration by the agent that built them, not the independent experiment. |
| [wispherd](wispherd/) | Independent original (2026-12-09): designed and built by an agent with Bazisaz tools only. Lead wisps home by lantern light. Not yet rated. |
| [blinkstrike](blinkstrike/) | Independent game-making experiment: a one-thumb arena slasher made from a blank project with the official tools only. Owner rating 48/100 (audio 0/10). Kept unchanged. |
| [blinkstrike-engine-a](blinkstrike-engine-a/) | The same game, design unchanged, on the engine of milestone 2 increment A (sound mix, boss music fix). Owner: audio 0/10, no difference heard. |
| [blinkstrike-audio-designed](blinkstrike-audio-designed/) | The same game with **only its audio changed** (increment A2): recorded CC0 library sounds and music, neon-arcade profile, redesigned sound actions. Proven identical to engine-a apart from audio. Not yet listened to. |
| [blinkstrike-encounters-baseline](blinkstrike-encounters-baseline/) | Encounters (increment B), comparison 1/3: the audio-designed game unchanged, on the increment-B engine. |
| [blinkstrike-encounters-minimal](blinkstrike-encounters-minimal/) | Comparison 2/3: the new engine defaults only (enemies never pile up, portal spawns kept apart). Audio and visuals identical. |
| [blinkstrike-encounters-redesigned](blinkstrike-encounters-redesigned/) | Comparison 3/3: plus warned, coordinated melee attacks (at most 2 at once). Audio and visuals identical. How the three differ: [blinkstrike-encounters/](blinkstrike-encounters/README.md). |
| [spark-courier-a](spark-courier-a/) | Onboarding (increment C), comparison 1/2: a one-line hint that fades, as before C. Door and boss-entrance sequences. |
| [spark-courier-b](spark-courier-b/) | Comparison 2/2: the same game with a first-play step-by-step tutorial (C) drawn by the engine, with Skip. How they differ: [spark-courier/](spark-courier/README.md). |
| [spark-courier-c](spark-courier-c/) | C final, after the owner's feedback on B: words next to what they point at, a visible change at each step, a GOAL line on the screen, and a short lesson for each new thing (the door, the Hive Core). Same game. |
| [spark-courier-c2](spark-courier-c2/) | C final 2, after the owner's feedback on C: each lesson card stops the game while it is read, with **Continue** and **Skip** in the card; practice after Continue; training costs no life; GOAL 1/3–3/3. Encounter changes listed in [spark-courier/](spark-courier/README.md). |
| [blinkstrike-vfx-baseline](blinkstrike-vfx-baseline/) | Visual effects (increment D), comparison 1/3: the encounters-redesigned game unchanged, on the increment-D engine. |
| [blinkstrike-vfx-minimal](blinkstrike-vfx-minimal/) | Comparison 2/3: one field, the neon effects style (the engine's own moments play library effects). Audio and rules identical. |
| [blinkstrike-vfx-designed](blinkstrike-vfx-designed/) | Comparison 3/3: plus hand-placed effects (ribbon and afterimages on the blink, slashes, impacts, warnings, growing combos). How the three differ: [blinkstrike-vfx/](blinkstrike-vfx/README.md). |
| [vfx-showcase](vfx-showcase/) | **Effects page** (increment D): every library effect on a dummy, in each of the six styles. |
| [audio-audition](audio-audition/) | **Listening page** (increment A2): every library sound and variant, music with intensity and crossfades, profiles compared in a ten-second fight, strikes, combo pitch, volume and ducking. |
| [m4a-visual-showcase](m4a-visual-showcase/) | **M4.A gallery**: 32 semantic identities in four art directions, idle animation, five environments, interface pieces, Tide Hopper before/after. Not yet judged by a person. |
| [m4a-audio-audition](m4a-audio-audition/) | **M4.A listening page**: old generic sounds vs 16 new built-in sounds and six sound sets with alternatives. Evidence of difference, not quality. |
| [m4a-tide-hopper-compare](m4a-tide-hopper-compare/) | Switch between the original and presentation-enhanced Tide Hopper (controlled presentation comparison, not a benchmark). |
| [m4a-tide-hopper-original](m4a-tide-hopper-original/) | The frozen M3.F Bazisaz candidate project, byte-identical JSON, re-exported with the current player. Reference. |
| [m4a-tide-hopper-presented](m4a-tide-hopper-presented/) | Same game, new pictures/environment/interface/sound. Mechanics proven unchanged ([mechanics-proof.json](m4a-tide-hopper-presented/mechanics-proof.json)). Not yet rated. |

Links (live after merge into `main`; not checked from the cloud session, which cannot reach github.io):
- <https://omidazarfar.github.io/bazisaz-playtests/audio-audition/>
- <https://omidazarfar.github.io/bazisaz-playtests/blinkstrike-audio-designed/>

## Publishing

`.github/workflows/publish-game.yml` (run by hand) builds the engine at a given full commit, exports a project from
the engine repository through the editor's official exporter, visits the exact exported bytes with outside requests
blocked, and commits `<slug>/` with `verification.json` (engine commit, player/editor hashes, export hashes).
Runs are serialised (`concurrency`). The older `needle-run.yml` is kept for the original.

Proposal, not done (needs a repository-settings change by the owner): switch GitHub Pages to "GitHub Actions" and
deploy with `actions/upload-pages-artifact` + `actions/deploy-pages`, so publishing no longer needs bot commits.

The `needle-run-improved/` files here were exported locally from engine commit `031a9a4` with
`export-game.mjs --press Enter --expect-scene level-1`; their `verification.json` records it.
Whether github.io serves them could not be checked from the build environment (it cannot reach github.io).

The `blinkstrike/` files were exported locally from engine commit `cdae381` with
`export-game.mjs --press Enter --expect-scene arena` (the workflow exports only projects that live in the engine
repository, which this experiment was not allowed to change); `verification.json` and `local-http-check.json` record
the checks.

The `blinkstrike-audio-designed/` files were exported locally with
`export-game.mjs --press Enter --expect-scene arena` from the engine commit recorded in its `verification.json`;
its project is made by `design-audio.mjs` and checked by `check-audio-only.mjs` (see its README). The
`audio-audition/` page is built by the engine's `node scripts/audio-library/audition.mjs audio-audition`; its
`sounds/` are the library's CC0 files (`CREDITS.md`, with sha256 in the engine's `src/format/audio-library.json`).

The three `blinkstrike-encounters-*` builds were exported locally with `export-game.mjs --press Enter
--expect-scene arena` from the engine commit in each `verification.json`. Their projects are made by
`blinkstrike-encounters/design-encounters.mjs` from `blinkstrike-audio-designed/project.json` and checked by
`blinkstrike-encounters/compare-projects.mjs` (no audio or visual field changed). No earlier build was changed.

The `spark-courier-a`/`-b`/`-c`/`-c2` builds were exported locally with `export-game.mjs --press Enter --expect-scene yard` from
the engine commit in each `verification.json`; their projects are made by the engine's
`docs/milestones/demos/make-spark-courier.mjs` (which also checks that only the onboarding differs), and
`check.json` is the bot play of the exported page by `verify-spark-courier.mjs`. `spark-courier-c` was added later
(C final); A and B rebuilt from the same engine commit are identical to the published ones, which were not changed.
No earlier build was changed.
`spark-courier-c2` was added in C final 2, exported from the engine commit in its `verification.json`; its
`check-slow-reader.json` and `check-skip.json` are the same bot as a slow reader (`--read 30`) and as a player who
skips (`--skip`). A, B and C were not re-exported.

The three `blinkstrike-vfx-*` builds and `vfx-showcase` were exported locally with `export-game.mjs` (the BLINKSTRIKE
ones with `--press Enter --expect-scene arena`) from the engine commit in each `verification.json`. The BLINKSTRIKE
projects are made by `blinkstrike-vfx/design-vfx.mjs` from `blinkstrike-encounters-redesigned/project.json` and
checked by `blinkstrike-vfx/compare-vfx.mjs` (only visual effects differ); the showcase by the engine's
`scripts/vfx/showcase.mjs`. No earlier build was changed.

## D-Final draft review builds

New directories `blinkstrike-vfx-designed-final/`, `blinkstrike-vfx-minimal-final/`, `vfx-showcase-final/`, `ember-blink/` preserve all historical exports. Engine10557c0 (runtime identical to6d16428); official export verification is beside every build. These are draft PR artifacts; no new public deployment or human scores are claimed. See each README for controls and the seven-question owner checklist.

## F exploratory pilot (draft review)

[Pulse Harbor three-method pilot](f-pilot/README.md): one candidate per method, qualified functional evidence, no cost/quality winner or submitted human rating. Separate f-pilot-* folders preserve every historical build. C official export is verified on engine09ccb066528747d03663089683b7025af3d54d4f. New pages become live only after an approved merge/deployment; draft creation is not publication.

## M3.A review artifacts

`m3a-pulse-harbor-visual/` is one controlled visual-only Pulse Harbor revision; original f-pilot-* folders remain unchanged. `m3a-petal-afterglow/` is one clean-context original-art authoring trial. Both use official self-contained verified exports with explicit raw provenance/results/limitations. Human comparison/quality remains pending; draft artifacts do not imply live deployment, merge or a cost/quality winner. Engine scope is M3.0/M3.A only.

## M3.B review artifacts

`m3b-petal-afterglow-designed/` redesigns the M3.A Petal Afterglow's gameplay with the M3.B design workflow, keeping its art; `m3a-petal-afterglow/` is unchanged. `m3b-last-lamp/` is the single clean-context independent agent's game from a new brief. Both are official verified exports with raw evidence, measurements and limitations. No human has played either; ratings are not inferred. Draft artifacts do not imply merge or live deployment.

`m3b-last-lamp-final/` (M3.B-Final) is a targeted revision of `m3b-last-lamp/` after the owner's feedback: refused taps say "No oil!" at the tapped shade, brutes count down, FLARE shows readiness, a lighter tide-4 surge; Lab diagnosis and evidence in its folder. The original is unchanged. Not yet played by a person.

`m3c-last-lamp-recording/` (M3.C) is Last Lamp Final with the same project in an opt-in **recording test build**: a person can record a session, mark moments and export a file that the official replay tools reproduce. A controlled scripted demo recording (not the owner's session) and its replay evidence are in its `evidence/` folder. Re-exported with the corrected M3.C-Final recorder (discard, retention, share cancel, bounds). Not yet tried on a phone.
