# Firefly Post — independent Increment E authoring trial

**Result:** one original declarative game completed and one continuous official Lab session passed. Final state: `win`, six lanterns delivered, one of seven flights left. No engine implementation or other game sources were inspected. No commits, export or publication performed.

## Game

Hold the blue firefly courier, drag toward a destination and release for a fast flight. Light six lanterns in seven flights. Several lanterns can be crossed in one flight; amber walls stop the courier. Failure offers Try Again and victory invites a shorter route. This is a compact route-planning puzzle with no countdown. Classic shape art, the built-in layered night sky and built-in happy music keep the project small. The parent brief authorized design choices.

`project.json` is the finished game. `playtest.json` is a data-only reproduction of the successful interactive Lab operations, with final assertions added; the script itself was not rerun. `lab/recording.json` is the actual tested input/observation record. The two PNGs are in `lab/`.

## Chronological authoring ledger

1. Discovered only official author-facing material: `AGENTS-GAMES.md`; `docs/agents/README.md`, `start-here.md`, `input.md`, `collision.md`, `playtest.md`, `recipes.md`, `quality-bar.md` and focused `catalogue.md` sections. Two large combined reads truncated, requiring focused follow-ups. Nine initial shell calls handled documentation inventory/read/search and initial JSON writing. Their response-byte sizes were not captured.
2. Chose captured `pointer` up/cancel, generous `touch` capture, `glide.sweep` with explicit callbacks, per-object `values`, and selective Lab inspection. Wrote the original project and test plan while the parent's browser regression ran; no Engine/browser/MCP/check/run operation started before the exclusive window was granted.
3. After the grant, read official CLI help, ran **preflight** (editor and player passed), and used **new blank** solely for official app/ads/audio defaults. Added builtin music using the returned blank-project value. No genre/game source was read.
4. First **restricted check** failed: victory `feedback` lacked required `target`. The actionable error named `win-sound`, `then[0]` and the required field. Repaired it with target `win-title`. Second restricted check: **“It runs, and the editor has no warnings.”** One low-confidence quality note remains: a single playable scene may be short. This is intentional for the compact evaluation brief.
5. Started **one persistent Lab**, default design layout/60 fps, one run. Title Play at frame24 entered the route. A drag beginning at x94, just outside courier art (left edge98), ended with `cancel`; later selective state showed `cancelled=1`. A real release then spent exactly one flight and clipped at a wall: courier x256.044/y489.230, `launches=1`, `blocked=1`, flights6, delivered0. Thus the earlier cancel had neither launched nor spent a flight.
6. Two state requests using documented conceptual field `position` were rejected: `fields must be declared object fields or values.<name>; unrestricted internals are unavailable.` Repaired the selection to explicit `x` and `y`, which succeeded. Preserved these errors in `observed-errors.json`; parent notified and is correcting official wording. No runtime inspection/workaround was used.
7. Spent six remaining flights with ordinary gestures. Frame360: authored `lost` scene, flights0/delivered0. Tapped its **Try Again** at frame384. Frame420: fresh route, flights7/delivered0/courier launches0. This verifies the actual game retry loop in the same continuous run, without Lab restart or state overrides.
8. Played the successful route using six real drag/release gestures: (120,880)→(120,320)→(360,320)→(590,420)→(590,950)→(370,950)→(370,890). After flight1, selective state showed deliveries2/launches1; lantern1 and2 were explicitly absent. Frame700: **win**, delivered6, flights1. No terminal runtime errors. Closed the session orderly and released the browser window.
9. Viewed both PNGs: title and route. The route showed all lanterns, walls, courier, HUD, instructions and Retry clearly, without overlap. Title was captured at frame0, so its Play button entrance had not advanced; the later real Play tap succeeded. Loss/win were verified by state, not screenshots. Final project bytes are exactly those pinned by the passing check/Lab; no gameplay edits followed validation.

## Measured operations and bytes

| Item | Actual result |
|---|---:|
| Official CLI launches | help1, preflight1, new blank1, restricted check2, playtest1 |
| Lab operations including implicit start | 18 |
| Advances / total acknowledged frames | 7 / 700 (11.667 lab seconds) |
| Normalized dispatched inputs / runs | 162 / 1 |
| Successful observations | 6: screenshot2, state2, summary2 |
| Rejected state observations | 2 (field-name discoverability) |
| PNG bytes | 58,806 + 67,378 = **126,184** |
| Observation JSON payload bytes | 3,478; 1,332; 826; 2,136; 1,401; 7,574 = **16,747** |
| Saved recording / finished project bytes | **68,405 / 28,439** |
| Saved CLI output bytes | help4,056; preflight152; new83; check1=298; check2=314 |

Byte counts are UTF-8 output/artifact bytes, not tokens. Complete start/advance/close response-envelope byte sizes were not captured from the interactive terminal; observation payload byte counters and saved artifacts are exact. `metrics.json` contains the measured figures. Exact model token usage/cost is unavailable and was not invented.

## Friction and limits

The catalogue and validation made the one missing action field easy to repair. Selective state was useful: courier launch/cancel/block/delivery values and absent lantern IDs answered gameplay questions without extra PNGs. Compact state payloads were 1,332 and 1,401 bytes; the final summary with requested rule/gameplay diagnostics was 7,574 bytes. Requesting the full recording dumped a much larger response than needed; its saved file would have sufficed.

No capability blocked the trial. A live aiming line would improve confidence while dragging; this first small design uses the endpoint beneath the finger and direct instructions. Conservative swept AABB is suitable for the static axis-aligned walls but does not establish exact rotated geometry or moving-target collision. There is one puzzle and no timer/hazard requiring pause; Retry is always available on the route. No phone-layout, physical-device comfort/latency, human enjoyment or audio listening claim is made. The coherent goal/retry loop is established by ordinary input, but later human play remains necessary to evaluate fun and learnability. Parent handles export/publication/integration.

## Presentation repair after the completed trial

Parent inspected the standalone export and observed thick overlapping dark button-label shapes. Preserved the exact successful trial source as `project-trial.json` before editing. Its official recording revision remains `f3bf08e89fcc4f77aa618ebe563e835469e61d3b92f7738f5857c017835e2732`. Updated only `visual.outline` on `play-label`, `retry-label`, `again-label` and `try-again-label` from the same dark color as their fill to `null`, an officially documented text setting. Dark text now has no heavy same-color stroke on the amber buttons. All other fields, including gameplay/input/collision data, remain identical.

Human-review `project.json` revision: `f220df39aa0429c54ec95685aeea504e4f815d50a178878d84efed71185b4435` (28419 file bytes). This is a presentation-only repair to the same game, not another experiment. The trial recording and prior verification apply to `project-trial.json`; the parent will validate/re-export/inspect the repaired presentation. No new browser or trial was started.
