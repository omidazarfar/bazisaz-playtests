# Original creative vision — Prototype B: CLOSE CALL

Saved before the prototype was built.

## The experience I want
A tiny ship in a storm of glowing bullets. You are not trying to stay far from them; you are trying to kiss them.
Every bullet you skim makes a bright *tick* and fills the charge ring. When it is full, the whole screen hums. You
hold it a little longer than is wise, the pattern closes in, you tap — a shockwave rings out, every bullet turns to
sparks, the emitters crack. Relief, then the next, denser pattern.

## Mechanics
- Steer the ship (drag on phone; arrow keys on desktop). True hitbox far smaller than the sprite.
- Graze: a bullet passing within ~70 px without touching → +1 graze, +score, charge +1.
- Burst (charge full, tap the burst button or anywhere): clears bullets, damages emitters.
- Emitters: ring, aimed fan, rotating spray. Kill all emitters to advance a wave.
- One hit = lose a life (3 lives).

## Presentation
- Minimal: night/space sky, bullets as glowing ellipses in two danger colours, the ship white.
- Feedback: tick sound on graze, shockwave on burst, heavy shake on death.

## Progression
Waves of emitters with increasing density; score = grazes × wave multiplier; best kept.

## Desirable things Bazisaz may not support
- Spiral/rotating patterns (a `shoot` direction that changes each volley — may be possible with a formula).
- A held relative drag control that the lab can test.
- Bullet cancellation into score items.
