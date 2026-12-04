# Prototype comparison and selection

Both prototypes were played through the official persistent playtest lab (`game.mjs playtest`), by hand (single
decisions, observing PNG + state) and with adaptive test bots that only observe and send ordinary inputs (taps for A,
arrow keys for B). Bots are automated adaptive playtesting, not human evidence. The lab allows 128 observations per
session, so A sessions (decision every 0.5 s) cover 60 s and B sessions (decision every 10 frames, needed for
dodging) cover only 21 s.

## Prototype A — BLINKSTRIKE (core only, no menus)

| run | strategy | 60 s result |
|---|---|---|
| pt-a-hunter (first build, enemies from off-screen) | aims at safe nearest targets | 1 life lost, score 300, best combo 3; only 1–2 enemies on screen, action at screen edges |
| pt-a2-hunter (portals inside the arena) | same | 0 lives lost, score 1610, combo 27 (×6) |
| pt-a2-spam | random taps 2× per 0.5 s | died at ~42 s, best score 510, combo 7 |
| pt-a2-idle | no input | loses a life every ~3 s; game over in ~9 s, repeatedly |

Observed: the first tap is an action with an immediate result (blink, kill, +10, hit-stop). Aimed play beats random
tapping by 3×, and doing nothing dies fast: input matters and skill matters. Weakness: a precise player is not threatened in
the first minute (the bot is super-human: perfect aim every 0.5 s), and the screen looks empty when the player clears
fast. Visual issue: enemies arriving from off-screen were barely visible; fixed with portals.

## Prototype B — CLOSE CALL

| run | strategy | 21 s result |
|---|---|---|
| pt-b2-grazer (ring every 2.4 s, burst at 15) | moves to skim bullets | 15 grazes, 1 burst, still wave 1 |
| pt-b2-dodger | maximises distance | 0 grazes, no progress at all |
| pt-b2-idle | no input | 7 grazes by accident, 2 lives lost |
| pt-b3-grazer (tuned: ring every 1.3 s, burst at 10) | grazer | 28 grazes, 2 bursts, wave 2 at 13 s |
| pt-b3-idle (tuned) | no input | 4 grazes, 1 life lost |

Observed: the graze → burst hook works, but the opening is passive (waiting for patterns), an idle ship already
grazes by accident (so the core skill signal is weak), progress depends on emitter health tuning, and the red
bullets have weak contrast on the dusk sky. On a phone the only testable control is the `steer` stick (a joystick):
weaker than a relative drag for precise dodging, and the drag (`followFinger`) cannot be tested in the lab at all.

## Decision: BLINKSTRIKE

- **Agency:** A asks for a decision every half second (which target, is the line clear, is it spiked now); B asks
  for continuous steering and one occasional decision (when to burst).
- **Mobile fit:** A's input is the target itself (contextual, one thumb, no virtual stick). B relies on a stick.
- **Skill signal:** in A, aimed play outscored random play 3:1 and idle play dies in seconds. In B, idle play
  partly earns the core reward.
- **Testability:** A can be verified with real taps at real positions; B's real phone control cannot be tested.
- **Risk accepted:** A was too easy for a precise player and looked empty. The final game must add pressure
  (waves with quotas, faster and mixed enemies, elites) and fill the arena.
