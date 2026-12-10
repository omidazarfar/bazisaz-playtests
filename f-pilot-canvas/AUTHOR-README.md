# Pulse Harbor — direct Canvas pilot

A small portrait action game using native HTML, Canvas 2D, CSS and JavaScript. No framework, external assets, audio, packages or build step. Design space: 360 × 640, scaled to fit the viewport; canvas backing resolution follows device pixel ratio up to 3.

## Play

- Hold on the playfield, drag toward a destination, then release to dash. The aim line and endpoint show the reachable path, including wall stops. You can also hold directly on a destination.
- Holding for 0.32 seconds fully charges a dash. Maximum range grows from 78 to 112 design pixels; closer targets stop sooner. A tiny drag cancels.
- Collect five gold sparks to open the visible exit at the top. Reach it to win.
- Avoid the two pink moving sentries. Three hits lose the run; hits flash and grant 1.45 seconds of immunity. Sentries remain active while aiming.
- Use **Reset** anytime, or **Try again / Play again** after a result.

Suggested route: lower-left spark, lower-right spark, right-hand gap past the lower wall, middle-right spark, left-hand gap past the upper wall, upper-left spark, upper-center spark, exit. Multiple dashes are needed. Walls are solid even during a dash.

## Run

From any directory, with Python 3 installed:

```sh
python3 -m http.server 8080 --bind 0.0.0.0 --directory /workspace/work/f-pilot/canvas
```

Open `http://localhost:8080/` in a current browser. No network resources are fetched by the game. Stop the server with Ctrl+C. A phone can use the serving computer's LAN address on port 8080 when network access permits.

## Reproduce non-rendered checks

Node.js v24.22.3 was used:

```sh
node --check /workspace/work/f-pilot/canvas/game.js
node /workspace/work/f-pilot/canvas/verify-node.cjs
```

Both commands passed at authoring completion. The second runs the actual source in a Node VM with a no-op canvas and stub DOM, exposing closures only in the in-memory test copy. It checks initialization, drawing calls without rendering, synthetic pointer handler aim/charge/release, dash distance, thin-wall swept collision, an open gap, damage/loss/retry, collection, exit/win/replay. It directly sets player positions for damage and collection setup; it does not prove a human playthrough or browser input behavior.

One initial test assertion failed because its supposed open-gap sweep also crossed the next wall. The test distance was corrected; no gameplay repair was required by that failure. No Chromium, browser, screenshot, real touch device, rendered readability or enjoyment testing was performed by this author. Parent verification is separate and pending.

## Limitations

This is one compact level. Gameplay uses pointer/touch or mouse; there is no keyboard movement, audio, persistence or full screen-reader equivalent. Aiming uses the pointer's destination relative to the player, not a virtual joystick. Current browsers with Pointer Events, Canvas 2D and dynamic viewport CSS units are expected. Very small phone viewports scale the fixed design and its text down. The aim preview accounts for stationary walls, not future sentry movement. A hidden tab cancels aiming and clamps elapsed simulation time on return.

See `pilot-metrics.json` for authoring timestamps, self-reported counts and artifact bytes. Exact provider token counts, billed cost, verified first-playable time and human quality ratings are unavailable. This single exploratory run supports no economic or quality ranking.
