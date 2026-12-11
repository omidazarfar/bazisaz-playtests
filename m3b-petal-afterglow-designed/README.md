# Petal Afterglow — designed edition (M3.B B5, experiment 1)

The original M3.A game is untouched in `../m3a-petal-afterglow/`. The owner
found it "too simple and boring" despite acceptable graphics. This edition
keeps its art and palette and changes the gameplay with the M3.B design
workflow (`read_guide` design topics, `suggest_structure`, a `meta.design`
plan, `design_review`, composition recipes, `batch_edit`, Playtest Lab).

**No human has played this edition.** Nothing here measures enjoyment; the Lab
evidence shows only that decisions change outcomes and the game is winnable.

Made by the implementing agent, not a clean-context author: it wrote the tools
it used, so discovery cost here is not representative (see `metrics.json`).

## What changed and why

| Original (M3.A) | Designed edition | Design reason |
|---|---|---|
| Touch blossoms; every touch scores at once | Carry up to 3 pollen, then **bank at a new paper lantern**; only banked pollen scores | Creates the core decision: bank now (safe, small) or carry more past a threat |
| A bramble touch ends the run | 3 petals (lives). A touch scatters what you carry, costs a petal and returns the moth to the start | `instant-loss` concern: failure now teaches instead of ending the run |
| 4 blossoms, always available | 6 beds with a `ready` value; a picked bed regrows every 8 s. Two rim beds are safe but few | Route choice: safe rim versus rich beds beyond the sweep |
| No bonus | 3 **gold blooms**, one active per watch, always inside the current threat's path; doubles the next banked load (`carry*(1+golden)`); a touch loses it | Optional risk/reward (recipe `risk-reward-bonus`) |
| One patrolling thorn for the whole run | Three **watches**, 15 s each: (1) centre sweep; (2) a second bramble on the east wall; (3) a creeper that chases, and both sweeps quicken (×1.4, ×1.3) | `one-unchanging-situation` and `single-threat` concerns; recipe `escalating-threat` |
| — | Each new threat appears faded and harmless for 2 s, with an on-screen banner, before it is armed | Fairness repair found by the Lab (below) |
| Goal: a small bouquet before dusk | Bank **24 pollen** in 60 s | Tuned so a careful player sees all three watches |

Title, win and lost texts and the HUD (banked, carried, petals, watch) were
updated. Two new original assets (lantern, gold bloom) were authored as a
verified vector art pack; the five M3.A assets were re-authored from the same
`art-pack.json` with `replace:true` because their PNG bytes fail restricted
provenance in this container (the documented browser-dependent raster
limitation). The pictures are the same declarations.

## Design review

- Before (`evidence/review-before.json`): `no-plan`, `one-unchanging-situation`,
  `single-threat`, `instant-loss`.
- After (`evidence/review-after.json`): no concerns. This is advisory only, not
  a fun score.

## Tuning history (Lab evidence, `evidence/tuning/`)

1. Goal 15, watches every 20 s: the careful bot won in 22 s and never saw
   watch 3. Raised the goal to 24.
2. Goal 24: it won at 29.5 s, still in watch 2. Shortened watches to 15 s.
3. Watches every 15 s: the careful bot **lost** (34.2 s); the east bramble
   appeared at full strength and hit it at 15.8 s with no warning. That breaks
   our own guide's rule that a new danger is shown before it can hurt.
4. Fairness repair: new threats appear faded and harmless for 2 s
   (`wait` plus `eastArmed` / `creeperArmed`). Final run below.

## Final Lab run (`evidence/lab-results.json`, `evidence/lab-final.log`)

Four scripted strategies with realistic drag input through the official MCP
Playtest Lab; no state injection. 2392 Lab calls, 1182 state observations.

| Strategy | Result | Hits | Banks | Gold | Watch reached |
|---|---|---|---|---|---|
| idle | lost at dusk (60 s), score 0 | 1 | 0 | 0 | 3 |
| careless (always fills to 3, straight lines) | lost at 17.9 s, score 6 | 2 | 2 | 1 | 2 |
| rim-only (safe beds only) | lost at 56.2 s, score 12 | 2 | 6 | 0 | 3 |
| deliberate (reads the sweep, banks early, takes gold when clear) | **won** at 31.3 s, score 22 + carried | 0 | 6 | 2 | 3 |

Retry from the end screen reset score, carry, petals, dusk and watch in all four.

Limits: four hand-written strategies are not proof that every route is fair or
that the difficulty suits people. A won run at 31 s means a skilled player may
finish well before dusk.

## Files

- `index.html`, `m3b-petal-afterglow-designed-web.zip`: official verified export (`verification.json`).
- `project.json`: the game. `visitor.png`: the title screen.
- `measurement.json`: M3.0 v1 measurement manifest (validated with `scripts/trial-manifest.mjs check`); `metrics.json`: detailed breakdown. Unavailable values are `null`.
- `evidence/`: plan, art pack, batch ops, MCP call log, design reviews, Lab results.
- `evidence/scripts/`: the drivers used. Set `BAZISAZ`, `PLAYTESTS` and `PETAL_WORK`
  to run them; they need Chrome.
