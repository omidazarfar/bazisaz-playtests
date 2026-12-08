# Touch & Collision Lab — Increment E

A compact English showcase with three tabs:

- **Touch:** compare a tiny exact target with the same art plus touch padding; tap near the three dots for nearest selection; tap blank space to move the courier.
- **Gestures:** drag the block into its dock, swipe right, hold/release the charge control (release may finish outside it).
- **Collision:** fire a2000-unit/s projectile at a20-unit wall, then dash through two targets. The wall stops movement; the pink target behind it is excluded. Each target is hit once per motion; a fresh dash can hit again. RESET restores the scene.

Official standalone export: index.html / e-showcase-web.zip. verification.json records actual engine/build/project/export hashes, running clock and zero page errors/external requests. Final presentation was viewed. The corrected scene passed the non-TTY official CLI script in playtest.json:10 assertions/80 acknowledged frames, including padding/nearest hits, two crossed dash targets, stopping pose and untouched targets behind walls. lab-final is the final evidence; lab retains the earlier visual-authoring revision (logic passed, center-aligned labels were subsequently corrected). No physical-device performance or human rating is claimed.

Reproduce from the engine checkout:

```
node scripts/game.mjs playtest ../bazisaz-playtests/e-showcase/project.json --out work/showcase --script ../bazisaz-playtests/e-showcase/playtest.json
node scripts/benchmarks/export-game.mjs ../bazisaz-playtests/e-showcase/project.json ../bazisaz-playtests/e-showcase
```
