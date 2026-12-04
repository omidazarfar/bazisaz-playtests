# Original creative vision — Prototype A: BLINKSTRIKE

Saved before the prototype was built. Not to be rewritten afterwards; differences go in the evaluation.

## The experience I want
You are a point of light in a dark arena at dusk. Shapes drift in from the dark and close on you. You touch one and
you are *there* — a streak of light, a crack, a split-second freeze, the shape bursts into sparks, a number pops up,
the camera kicks. Before the sparks settle your thumb is already on the next one. Three, four, five in a row and the
combo counter swells; the music feels faster than it is. Then you get greedy, blink into a spiker as its spikes come
out, and the screen flashes red. You know exactly why. You tap Retry before the sound has finished.

## Mechanics
- Tap an enemy: blink (≈0.1 s glide) onto it and kill it. Tap empty space: blink there (reposition), no kill.
- While blinking you are a weapon; when standing still, anything touching you hurts.
- Combo: each kill within ~1.5 s of the last raises the multiplier (x1, x2, x3 … capped); the window drains visibly.
- Enemies (introduced one at a time):
  1. Drifter — slow chaser, one hit.
  2. Spiker — cycles between safe and spiked (clear telegraph: grows spikes, changes colour); blinking into it while
     spiked hurts you.
  3. Shooter — keeps its distance and fires slow aimed orbs; orbs hurt you even mid-blink, so your line matters.
  4. Bomb — killing it explodes and kills everything nearby: the chain-reaction reward.
  5. Brute — two hits; the first knocks it back.
- Three lives, short invulnerability after a hit, game over → instant retry.

## Presentation
- Minimal style: twilight/dusk sky, dark silhouette enemies with rim light, the player a bright glowing orb with a
  trail. One accent colour per enemy kind, consistent danger colour (red) for anything that hurts.
- Feedback: hit-stop on every kill (tiny), bigger on bomb chains; shake small; burst in the enemy's colour; floatText
  with points × multiplier; a whoosh on blink, a slash on kill, a low hit on damage; vibration on hit.
- HUD: score top-left, multiplier/combo big and central-top when active, lives as hearts top-right, pause button.

## Progression
Endless arena with timed phases (every ~25 s a new enemy idea or a speed step), a phase banner ("WAVE 3 — SPIKERS"),
best score and best combo saved. Ideally an elite/boss at the end of a phase cycle.

## Desirable things Bazisaz may not support (recorded before building)
- A real afterimage/streak along the blink line (only `trail` dots are available).
- A path test for the blink (does the segment cross a bullet?) — only per-frame overlap during the glide.
- Aiming assistance for tapping fast moving targets (a larger tap area than the drawn sprite).
- Time-scaled audio pitch for hit-stop, layered/adaptive music (music intensity rising with combo).
- A visible draining combo timer bar driven by time (a `bar` on a variable decreased by `every` may do).
