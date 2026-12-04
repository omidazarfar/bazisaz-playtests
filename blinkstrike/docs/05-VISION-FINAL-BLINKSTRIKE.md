# Final game vision — BLINKSTRIKE (saved before building the full game)

The prototype vision (02-VISION-PROTOTYPE-A-BLINKSTRIKE.md) stands; this adds what the full game should be.

## One sentence
Touch a monster and you are already through it: a one-thumb arena slasher where every kill gives your blink back,
so the only way to stay alive is to keep killing.

## Player experience, minute by minute
- 0:00 Title: the game's name glowing over a dusk arena, one big PLAY. Best score and best wave shown.
- 0:05 Wave 1 "TAP TO BLINK": three slow ghosts. A hint ring pulses on the first one. First tap → kill, sparks,
  "+10". Within ten seconds the player chains three and sees "x2".
- Each wave has a goal ("Clear 12"); a progress bar fills; clearing it gives a slow-motion beat, "WAVE CLEAR" and a
  bonus, a two-second breather, then the next banner introduces exactly one new idea:
  Wave 2 spikers (timing), Wave 3 gunners (lines of fire), Wave 4 bombs (chain reactions), Wave 5 an ELITE
  (a big guardian that only opens up between volleys), then mixes, faster and denser, with an elite every 5 waves.
- Getting hit: red flash, shake, buzz, a heart breaks, the combo resets, a short safe time. Three hearts.
- Game over screen: score, wave reached, best combo, NEW BEST if so, RETRY (instant) and MENU.

## Feel targets
- Blink: ≤ 0.1 s travel, whoosh, cyan trail, a light camera push; kills: micro hit-stop, burst in the enemy's
  colour, slash sound, score pop with the multiplier; bigger moments (bomb chains, elite kill) get shockwaves,
  zoom punch and slow motion. No effect may hide the next target.
- Blink charges shown on the hero itself (a small bar under it), not in a corner.
- Danger is always red; safe-to-hit things are their own colour; spikers telegraph with a flash before arming.

## Progression and replay
- Endless waves with goals, elites every 5 waves, scaling speed/density/mix.
- Saved: best score, best wave, best combo; achievements (gold banners) for milestones.
- Ideal: start from a later wave once reached (a "checkpoint" choice on the title).

## Presentation
- Minimal style; one calm sky; enemies as rim-lit silhouettes with a coloured glow per kind; the hero a white-cyan
  light; music tense in waves, calm on the title.
- Portrait, one thumb; nothing to tap in the bottom corners except the arena itself; pause top-right.

## Things I want that Bazisaz may not have (recorded before building)
- A streak/afterimage along the blink line; music that intensifies with the combo; pitch-rising kill sounds as the
  combo grows; a combo timer that drains visibly per frame; tap-area larger than the drawn enemy (aim assist);
  a real segment test for "is the line clear".
