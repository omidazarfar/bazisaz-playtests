# Bazisaz evaluation from an independent game-making experiment

Classification key: **E** engine · **A** asset library · **D** documentation · **T** tooling · **M** my own mistake ·
**C** time/environment constraint · **U** unverified assumption.

## Limitations met (intention → capability → tools tried → kind → alternative → effect → recommendation)

1. **Blink streak/afterimage** — wanted a bright line from start to end of the blink. No line/segment visual or
   afterimage effect; `trail` (dots) and `glide` were used. *Unavailable (E).* Effect: the blink reads as a fast
   move with a dotted tail rather than a slash of light; the core action feels less sharp than intended.
   → Add a `streak` (line between two points, fading) or per-object afterimage effect.
2. **"Is the line clear?"** — no segment/ray overlap test; a 0.09 s `glide` at long distance moves up to ~100 px a
   frame, so thin things can be skipped (tunnelling). *Unavailable (E).* Kept: per-frame overlap. Effect: blinking
   "through" a shot is sometimes forgiven; the intended "your line matters" decision is weaker. → A `sweep` option
   on glide/push that tests the swept box, or a `lineHits` condition.
3. **Larger tap area than the drawn sprite (aim assist).** `hitboxInset` only shrinks. Worked around: a tap
   anywhere blinks there and strikes on overlap, so near-misses still hit. *Unavailable (E).* → `tapInset` (negative)
   or "tap the nearest of group within N px".
4. **Adaptive audio** — wanted music intensity and kill-sound pitch rising with the combo. Only play/stop music and
   fixed sounds. *Unavailable (E).* Effect: combo escalation is visual only. → `setMusicLayer`, `pitch`/`rate` on
   `playSound` (Amount).
5. **Object state not observable in the lab** — the Warden's open/closed state and spiker arming are object values
   and colour, which `observe` does not return. The lab's recent-rule list includes sub-rules whose condition
   failed (`ran:false`), which misled my first bot. *Difficult (T).* Alternative: made the state visible as an
   object (ward ring), and resized armed spikers. → `observe` should return object `values` (and current image).
6. **128 observations per session** — limits adaptive play to ~60–90 s at human-like decision rates; a game whose
   interesting part is minute 2–4 needs fixtures or super-human cadence. *Tooling limit (T).* Alternative: fixture
   runs (labelled) and slower cadence. → Raise the cap or allow "observe without PNG" that does not count.
7. **Only taps and keys in the lab** — no hold, drag, swipe or multitouch; prototype B's real phone control
   (relative drag) could not be tested, which biased the selection toward tap-native designs. *Tooling (T).*
   → Add pointer down/move/up and touch-hold inputs.
8. **Check false positives for prefabs spawned in custom behaviors.** 7 warnings that are wrong. *Defective (T).*
   → Scan `customBehaviors[].rules` when computing "never made".
9. **`moveTo` on a fixed object ignores the tall-screen third-shift**, placing it at raw design coordinates — my
   button landed on PLAY on a tall phone. *Difficult/undocumented (E/D).* → Apply the same anchor shift to fixed
   `moveTo`, or document it.
10. **`effect shrink` removes the object** (documented, but surprising next to `show`); a later `show` cannot bring
    it back. *Docs were clear; my mistake (M).* → An `effect` kind "shrinkHide" that hides instead.
11. **Nested sub-rules only run when the parent's condition held** — I wrote a strike under an `otherwise` branch
    and nothing died. Documented. *My mistake (M), easy to make (D).* → `check` could warn when a sub-rule has
    `otherwise` and its own `sub` (the sub-subs only follow `then`).
12. **Achievement banner covers the top HUD** for a few seconds. *Engine (E).* Mitigation: fewer achievements.
    → Option for banner position/size or a quieter "toast" style.
13. **No glow change action** other than `setEffect glow`; worked, but required discovering effect settings from a
    one-line list. *Difficult to discover (D).*
14. **Asset library: no abstract "light/energy" hero, no slash/impact sprite sheet**, minimal-style silhouettes are
    dark and vanish on the darker skies (twilight). Chose `dawn`, used the star as the hero. *Asset limit (A).*
    → A small "arcade/abstract" family (orbs, shards, rings, impacts) in the minimal style.
15. **Timer-driven UI** — the combo drain bar updates every 0.1 s by a rule; acceptable. *Minor (E).*
16. **The game's real feel on a phone, frame pacing and haptics** were never seen: no device in this environment.
    *Environment (C, U).*

## Assessments
- **Gameplay expressiveness:** high for a no-code engine. Formulas reading `first.x/width`, object values, custom
  behaviors with `self`, functions (`called`/`repeat`), sub-rules and `onlyIn` states let me build portals, a wave
  director, a boss with phases and a ricochet without workarounds. The gaps are spatial queries (lines, nearest
  point), and tap targeting.
- **Controller quality:** not much used (my hero moves by `glide`). `steer` stick (prototype B) works but is a weak
  control for dodging; `followFinger` untestable in the lab.
- **Game feel:** `meta.feedback` + `feedback` action is a real strength: one action gives hit-stop, burst, sound,
  shake, vibration in proportion, observable in `feedback.recent`. Missing: streaks, pitch, music layers.
- **Visual assets:** the minimal style is coherent and pretty; the enemy family is consistent. Few abstract
  shapes; dark silhouettes need a light sky.
- **Asset discovery:** `library` listing is clear; seeing pictures in a style requires building a gallery scene and
  taking `shots` (a contact sheet tool would help).
- **Authoring efficiency:** good once the model is learnt; the catalogue is complete and accurate. Errors from
  `check` were precise (it found my missing `seconds` immediately).
- **Level design tools:** not needed (arena). `make_levels` is platform-oriented.
- **Playtesting tools:** the persistent lab is genuinely useful (exact frames, PNG + state, recordings, layouts).
  Limits: 128 observations, taps only, no object values, recent-rules semantics.
- **Mobile testing:** phone-portrait layout simulation exposed two real layout bugs. Real touch latency, haptics,
  device performance: not testable here.
- **Publication:** the official exporter is solid and self-verifying. The repository workflow requires the project
  to live inside the engine repository, which an outside game-maker may not change; I used the exporter locally
  (as the repository README records was done before).
- **Overall:** suitable for autonomous creation of small, polished arcade games. A determined agent can get from
  idea to verified export in one session. The biggest risks are untestable inputs and invisible state.

## Top 10 improvements (most impact on future games first)
1. Lab: pointer hold/drag/swipe/multitouch inputs (unlocks testing of most mobile control schemes).
2. Lab: object `values`, current image/tint and behavior state in observations; correct "ran" semantics surfaced.
3. Lab: far more observations per session (or cheap state-only observes) so a 5-minute run can be played adaptively.
4. A line/streak visual and afterimage effect, plus swept collision for fast moves (`glide`/`push` with `sweep`).
5. Tap assistance: negative tap inset / "nearest within N px" for `tapObject`.
6. Adaptive audio: pitch/rate on `playSound`, music layers or intensity switching without restarting the track.
7. Spatial amounts in formulas: distance/angle to nearest of a group, so AI and spawn placement need no helper vars.
8. `check`: scan custom behaviors for spawns; warn on sub-rules under `otherwise`; note fixed `moveTo` on tall screens.
9. An abstract minimal asset family (energy orbs, shards, rings, slash/impact sheets) and a picture contact-sheet command.
10. Achievement banner placement/size option (or a small toast), so rewards do not cover the HUD.

## Authoring effort (approximate, from this session)
- ~120 tool calls by the agent; 3 project generators (prototype A, B, final) rebuilt ~20 times.
- `check` runs: ~20; validation failures from `check`: 1 (missing `seconds`); runtime design bugs found in play: 9
  (cycles 2, 4, 5, 6, 7, 8, 9).
- Lab sessions: 55 (≈160,000 frames ≈ 45 min of simulated play; ≈5,500 observations; ≈3,300 inputs; counted from the run folders).
- Refinement cycles: 9 documented (06-REFINEMENT-LOG.md).
