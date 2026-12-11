# Pulse Harbor — Bazisaz F pilot

A small English portrait action game, authored declaratively in `game.json`. Dark geometric art, no external art or audio. `pulse-harbor-web.zip` is the official MCP web export; `web/index.html` is its unchanged extracted entry point. Nothing was published.

## Play

Hold the cyan pilot, drag toward a destination, then release. A white pulsing pilot, endpoint dot and AIMING label show aim. Each release dashes at most 92 design pixels in 0.18 seconds. Walls stop the dash. Collect five gold sparks to turn the visible exit green; enter it to win. Avoid the two pink patrolling sentries. Contact costs one of three health, with repeated overlap damage once per second per sentry. Retry is available after win or loss; mouse/pointer and touch use the same lifecycle. R also retries on result screens.

## Run

With the prepared checkout at `/workspace/work/bazisaz`:

```sh
python -m http.server 8091 --directory /workspace/work/f-pilot/bazisaz/web
```

Open `http://localhost:8091/`. Alternatively open `game.json` in the Bazisaz editor. The export is self contained; it does not fetch assets.

## Verification and reproduction

```sh
node /workspace/work/bazisaz/scripts/game.mjs check /workspace/work/f-pilot/bazisaz/game.json --restricted
node /workspace/work/bazisaz/scripts/game.mjs playtest /workspace/work/f-pilot/bazisaz/game.json --out /workspace/work/f-pilot/bazisaz/reproduction --script /workspace/work/f-pilot/bazisaz/verify-native.json
```

`verify-native.json` is a data-only reconstruction from the captured native inputs, with state assertions. It was generated after the live run and was not separately executed during authoring. `lab/recording.json` is the actual closed official Lab run: one native run, 2,402 frames, 263 normalized inputs, 10 observations (9 state-only, 1 screenshot). No injected positions, health, variables or runtime code were used. Manual Lab time advances explicitly and is not elapsed wall time. The replay has no deterministic-randomness guarantee.

The actual run observed initialization, two moving sentries, drag/release displacement, spark progress 1→3→5, damage 3→2, a win, win retry with reset 0 sparks/3 health, visible aiming objects and aiming state, a dash stopped by a 5px wall at player y390.5 (wall bottom390), loss at health0 and loss retry with reset. The screenshot at `lab/run-0-frame-94-observation-2.png` was inspected for controls/HUD and collect feedback. The restricted checker passed, with only low-confidence notes about a plain geometric exit and one playable scene. These are author observations, separate from parent rendered verification.

To regenerate the export through official MCP:

```sh
node /workspace/work/f-pilot/bazisaz/work/export.mjs
```

The helper starts the official MCP server, lists available tools, opens `game.json`, exports and closes. It uses the SDK already installed in the prepared engine checkout. The first export result is preserved in `export-log.txt`.

## Limits

The aim dot previews the bounded destination before wall clipping; the actual dash stops at a wall. A hold shows aim immediately; there is no timed charge meter or stronger long-hold dash. Input must start on/near the pilot (44 CSS-pixel minimum target with padding), as the in-game controls state. There is one fixed small harbor and no extra modes. Health is a declared game variable with overlap rules rather than an engine health component. Physical-device touch comfort, responsive tall-phone appearance, export/browser gameplay and subjective quality were not independently tested during authoring; parent rendered verification remains pending. Official Lab used the design360×640 layout. No audio is included.

This is one exploratory authoring run, not comparative quality or cost evidence. Provider token/cached/reasoning counts and billed cost are unavailable. See `pilot-metrics.json` for measured and self-reported counts and times.
