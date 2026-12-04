# Concept exploration (written before any prototype was built)

Date: 2026-12-04. Engine revision cdae381c22a3e4366aadba4221c418d8f7c1caed.
Written after reading only the official authoring material (AGENTS-GAMES.md, docs/agents/*: start-here, recipes,
quality-bar, level-design, playtest, catalogue) and the `library` listing. Two feasibility probes were run first
(a blank project: `first.x`/`first.width` in a formula, `glide` to a tapped object, `spawn at: "tap"`): all worked.

A hard fact that shaped the concepts: the persistent playtest lab can send **taps and keyboard keys only** (no held
touch, drag, swipe or multi-touch). A drag-controlled game can only be play-tested through its keyboard fallback.

---

## Concept 1 — BLINKSTRIKE (tap-to-dash arena slasher)

- **Primary action:** tap an enemy and you *blink* (a 0.12 s dash) straight into it, cutting it down. Tap empty
  ground to blink there without attacking (an escape move).
- **Why it feels good:** the input is the target. One touch = one decisive, instant, violent action with a hit-stop,
  a burst and a rising combo number. It is the "click on the thing and it explodes" pleasure, but with your body
  travelling the line, so *where you end up* matters.
- **Core loop:** enemies drift in from the edges and close on you → pick a target → blink → you land in a new spot
  → re-read the arena → blink again before anything touches you. Keep the chain alive for a score multiplier.
- **Excitement:** the arena fills faster than you clear it; a chain of 10 quick kills with the multiplier climbing,
  with one slip (a blink through a bullet, into a spiked enemy) ending the streak.
- **Decisions:** which target next (closest vs. one that opens space vs. a bomb that clears a cluster); is the line
  to it clear of bullets; is the spiked one safe *right now*; blink to safety or press the attack.
- **Skill growth:** reading spike timing, routing through crowds, using bomb chains, tapping moving targets
  accurately, keeping the combo window.
- **Escalation:** phases that introduce one enemy idea at a time (drifter → spiker → shooter → armoured → bomb
  → mixes, faster spawns), then a boss-like elite.
- **Another attempt:** runs are 1–4 minutes; a best score and best combo are kept; the next phase is always "one
  more run away".
- **Bazisaz support:** `tapObject` with `first.x` formulas + `glide` (verified), `spawn at: tap`, `chase` with
  `spread`, `shoot` patterns (`aimed`, `ring`), object `values` + `onlyIn` states, `feedback` (hit-stop, shake,
  burst), `slowMotion`, `floatText`, saved values, screens, spawners/`spawn at: offscreen`, custom behaviors.
- **Risks / limits:** no ray/segment test, so "a bullet on the path" only counts if the glide physically overlaps it
  during the 0.12 s (probably fine, since touch is checked every frame — unverified); tapping small moving targets on
  a phone may be fiddly (enemies must be big); no trail/afterimage for the dash except the `trail` behavior; no
  direct way to make the player face the dash direction.

## Concept 2 — CLOSE CALL (graze-charged bullet dodger)

- **Primary action:** steer a small ship through bullet patterns; skimming bullets ("grazing") charges a burst.
  Tap the charged burst to wipe the screen and hit the emitters.
- **Why it feels good:** the thrill of a pixel-close miss, turned into power. Risk *is* the resource.
- **Core loop:** survive patterns → graze to charge → release at the right moment → emitters die → new pattern.
- **Excitement:** dense, beautiful bullet patterns; the "I went through that?" moment.
- **Decisions:** how close to fly; when to spend the burst (panic vs. maximum damage).
- **Skill growth:** reading patterns, small precise movements, greed management.
- **Escalation:** more emitters, ring + aimed + spiral combinations, faster bullets.
- **Another attempt:** score = graze count × survival; patterns learnable.
- **Bazisaz support:** `shoot` (ring/spread/aimed), `eachEvery`, `near` (graze detection, fires once per bullet),
  `steer` (stick, arrows) or `followFinger`, `shockwave`, `lifetime`, `hitboxInset` (small true hitbox).
- **Risks / limits:** the best phone control (relative drag) is `followFinger`, which the lab cannot test; the
  `steer` stick is testable but is a weaker control for precise dodging; no spiral pattern primitive (rotating
  direction via a formula might work); many bullets may cost frames on weak phones.

## Concept 3 — POLARITY RUN (gravity-flip runner)

- **Primary action:** one tap flips gravity; the runner falls to the ceiling or the floor.
- **Why it feels good:** a single binary input with large consequence; rhythm.
- **Core loop:** auto-run → read the next obstacle → flip at the right time → collect shards.
- **Excitement:** speed increases; long flip chains over gaps.
- **Decisions:** mostly timing; when to grab a risky shard.
- **Skill growth:** timing and pattern reading.
- **Escalation:** speed and obstacle density.
- **Another attempt:** distance score.
- **Bazisaz support:** `setGravity`, `walker auto`, `camera lock right`, `spawner everyDistance`.
- **Risks / limits:** a well-trodden genre with thin decisions (timing only); procedural obstacle chunks are hard to
  author without a chunk system (a spawner picks single prefabs, not whole sections), so fairness is hard.

---

## Selection for prototyping

1. **BLINKSTRIKE** — the most mobile-native (the finger touches the thing it acts on), the richest decisions,
   and it is fully testable in the lab (taps at coordinates).
2. **CLOSE CALL** — strong tension and a clear risk/reward hook, but control quality on a phone is the risk.

POLARITY RUN is dropped: its decision space is the thinnest and the engine has no chunk-based level streaming
to make a fair endless runner.
