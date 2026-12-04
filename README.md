# bazisaz-playtests
Official Bazisaz game benchmarks and playtests

## Games

`games.json` lists the published games; `node scripts/index.mjs` writes `index.html` from it.

| Game | What it is |
|---|---|
| [needle-run](needle-run/) | Phase 1A benchmark, made by an agent before the Good-by-default milestone. Owner rating 3/100. Kept unchanged. |
| [needle-run-improved](needle-run-improved/) | The same brief rebuilt with the Good-by-default capabilities. A demonstration by the agent that built them, not the independent experiment. |
| [blinkstrike](blinkstrike/) | Independent game-making experiment: a one-thumb arena slasher made from a blank project with the official tools only. Not yet rated by the owner. |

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
