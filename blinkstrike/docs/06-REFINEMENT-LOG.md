# Gameplay refinement history

Method: the official persistent playtest lab (`node scripts/game.mjs playtest`), driven two ways:
- **Manual adaptive play** — I observed (state + PNG), decided, sent one input batch, observed again (`build/pt.sh`).
- **Adaptive test bots** (`build/bot.py`, `build/botb.py`) — scripts that read each observation and choose ordinary
  taps/keys by a strategy: *hunter* (aims at the safest nearest target, up to 2 taps per decision, avoids lines
  through shots and armed spikers), *human* (1 tap per decision, 0.25 s extra reaction, ±22 px aim error),
  *spam* (random taps), *idle* (no input), *cautious*, and for prototype B *grazer/dodger* (arrow keys).
  They never set state; they only observe and send inputs the lab supports. They are automated playtesting, not
  human evidence. Their decision cadence (every 0.5–0.75 s) is a limit imposed by the lab's 128-observation cap.
- **Fixture runs** (`fixture-w5.json`: same game, wave starts at 5) were used ONLY to verify the Warden's mechanics
  quickly; they are labelled as fixtures and are not counted as evidence of a normal playthrough. The Warden was
  also reached and fought through normal play from the title (runs f5, f7, f8, f9, v-*).

All run folders (recording.json + every observed PNG + botlog.json) are in `playtests/` of the published folder
(only summaries) and were produced locally; numbers below are copied from them.

---

### Cycle 1 — Enemies arriving from off-screen (prototype A)
- **Observed:** pt-a-hunter: only 1–2 enemies on screen; the bot fought at the screen edges; enemies entering at
  the edge were half visible and hard to tap; max combo 3 in 60 s. Screenshot: almost empty arena.
- **Wrong:** no density, nothing to chain, interactions disconnected from the centre of the screen.
- **Changed:** enemies now open through a pulsing red **portal** inside the arena, on the half away from the hero
  (`portal` custom behavior, 0.7 s warning), with a growing on-screen quota.
- **Why:** readable arrivals (fair warning), action stays where the thumb is, enables chains.
- **After:** pt-a2-hunter: combo 27 (×6), 1610 pts, 0 lives lost; spam 510 pts and dead at ~42 s; idle dead in ~9 s.
- **Evidence:** aimed play ≈ 3× random play; inaction is lethal → skill matters.

### Cycle 2 — Strikes did nothing (full game, first build)
- **Observed:** pt-f1-hunter: 76 taps, score 0; hero passed through monsters.
- **Wrong:** my damage action sat in a nested sub-rule under an `otherwise` branch; Bazisaz only looks at nested
  sub-rules when the parent's condition held (documented — my mistake).
- **Changed:** three flat, mutually exclusive sub-rules (spiked → hurt; Warden → hit + ricochet; other → hit + knock).
- **After:** pt-f2-hunter: wave 4 in 63 s, combo 18; spam dies at ~17 s with 50 pts.

### Cycle 3 — A precise player cleared everything as it appeared
- **Observed:** pt-f2-hunter log: 0–1 monsters on screen almost all the time; blink charges always 3/3.
- **Wrong:** no pressure; the charge resource never mattered; the "arena fills faster than you clear it" fantasy
  never happened.
- **Changed:** waves spawn in **packs** from wave 3 (`repeat` + a `spawnOne` function), larger caps
  (3 + 1.3·wave), faster intervals; added the *human* bot to estimate a realistic player.
- **After:** pt-f4: hunter reaches the wave-5 Warden in ~55 s; human-like bot dies in wave 4 at ~49 s (1660 pts).

### Cycle 4 — The wave goal could become unreachable (failure/recovery test)
- **Observed:** pt-f3-human: stuck at 9/10 with an empty arena for 50 s.
- **Wrong:** a monster that broke on the hero during the safe time was destroyed but not counted.
- **Changed:** counting moved to where monsters are removed (`countGone` function), and the wave also clears when
  everything spawned is gone (`done` formula) — a safety net.
- **After:** no stalls in any later run (f4–f9, v-*).

### Cycle 5 — The Warden: invisible hero, unreadable state, stuck hits
- **Observed:** pt-f5-long PNGs: the hero drew *behind* the Warden; red vs open was a faint tint; the Warden's
  health bar barely moved; the bot lost 2 hearts to it. Fixture pt-fx5b: a hit lands (hp 10→9) but the hero stays
  on the Warden's centre, so tapping it again does nothing (touch fires once).
- **Changed:** hero `z` above enemies; a big pulsing **red ward ring** shown while the Warden cannot be hit and
  removed when it opens (plus "OPEN!"); after a hit the hero **ricochets** below the Warden (`glide`), so the
  rhythm is tap–hit–bounce–tap; health 10→8, smaller orb rings, lighter escort.
- **After:** fixture pt-fx5c/d: hunter beats it in 3 of 4 runs; human-like bot still falls there (a skill gate,
  and beating it unlocks "Start at wave 6"). Normal-play runs f7/f8/f9/v-phone pass it and reach wave 6–7.

### Cycle 6 — Unfair spawns next to a centred hero
- **Observed:** pt-f6-flow (decisions every 0.75 s): heart lost at 5 s in wave 1, dead in wave 2.
- **Wrong:** with the hero near the centre, "the other half" could be ~90 px away.
- **Changed:** portal x = at least ~270 px away horizontally from the hero.
- **After:** pt-f7-s40/s45: same cadence reaches wave 6–7 in 85–96 s; human-like dies in wave 3 at ~40 s.

### Cycle 7 — Menus, pause, retry, unlock, phone layout
- **Observed (pt-menu):** Pause ✓, Restart ✓ (fresh wave 1), idle → game over ✓, Retry ✓; BUT the tap on
  **Resume** also blinked the hero to the button's spot. Lost hearts used `effect shrink`, which removes the object,
  so the Warden's "+1 heart" could never show again.
- **Observed (pt-phone, phone-portrait 390×844):** fixed objects shift by screen thirds; a `moveTo` I used to centre
  the "WAVE 6" button put it on top of PLAY; the "Made with Bazisaz" badge covered the second how-to line; the
  engine's achievement banner covers the top HUD (so "First Blood" on the first kill was noise).
- **Changed:** a `menu` flag blocks blinking until 0.15 s after Resume; lost hearts fade to 20 % instead; two
  pre-placed Wave-6 buttons instead of moving one; how-to moved up; "First Blood" removed.
- **After:** pt-menu2: Resume no longer blinks, the next tap does; pt-f9-unlock (normal play from the title, reach
  wave 6, die, Menu): title shows "Best 3510 · Wave 6" and the WAVE 6 button. pt-v-phone: hunter plays a full run on
  the phone layout (wave 6, 3690 pts).

### Cycle 8 — The Warden was a wall
- **Observed:** after the earlier rounds, the precise bot still died in wave 5. pt-zz-1: it lost 4 hearts and died in
  the Warden wave. pt-zz-2: even after I made entering the Warden wave give back a heart (so it entered with 3), it
  lost all 3 within about 10 s. A contact sheet of the frames (`warden2.png`, frames 3480–3840) showed why: a strike
  on the open Warden bounced the hero only 30 px below it, and the next ring of orbs comes from the Warden's centre,
  so the hero was hit almost at once without any chance to react. The game was punishing a correct play.
- **Changed:** the bounce after striking the Warden now throws the hero 170 px clear (0.2 s glide), and ring orbs fly
  at 180 instead of 210, so a ring can be read and slipped through.
- **After (normal play from the title, no fixtures):** pt-zy-1/2/3, precise bot: all three beat the Warden and were
  still alive in wave 6, 7 and 6 when the 128-observation limit ended the session (4975 / 6485 / 4120 pts, best
  combo 24 / 27 / 19, 2 / 2 / 3 hearts lost in total). The human-paced bot (pt-zx-human-1/2) and random tapping
  (pt-zx-spam-1) still die in wave 3, so the change made the boss fair without making the early game easier.

### Cycle 9 — "NEW BEST 940" above "Best 930"
- **Observed:** while picking screenshots, the game-over screen of pt-zx-human-1 showed a score of 940 and
  "NEW BEST!", but "Best 930". The bests were saved when the last heart was lost, while kills that landed during
  the 1.4 s death slow motion still added points.
- **Changed:** the bests and the leaderboard record are saved after the death pause, just before the game-over
  screen opens.
- **After:** pt-zw-human: the game-over screen shows 850, "NEW BEST!" and "Best 850". The values in the lab match
  (score 850, best 850, newBest 1).

### Final validation round (final build, normal play from the title, after cycles 8–9)
| run | strategy | result |
|---|---|---|
| pt-zy-1 | precise hunter | alive in wave 6 at the 128-observation limit (85 s), 4975 pts, combo 24 |
| pt-zy-2 | precise hunter | alive in wave 7 at the limit, 6485 pts, combo 27 |
| pt-zy-3 | precise hunter | alive in wave 6 at the limit, 4120 pts, combo 19 |
| pt-zx-human-1 | human-paced (slower, less precise) | game over in wave 3, 940 pts, combo 13 |
| pt-zx-human-2 | human-paced | game over in wave 3, 600 pts, combo 10 |
| pt-zx-spam-1 | random taps | game over in wave 3, 660 pts, combo 6 |
| pt-zw-human | human-paced, after cycle 9 | game over in wave 3, 850 pts, combo 10; game-over screen correct |

Earlier rounds on the build before cycle 8 (pt-v-*, pt-z-*, pt-zz-*) are kept in `playtests/` for comparison;
pt-v-phone showed the same game playing fully on the phone-portrait layout (wave 6, 3690 pts).

Honest reading: precision matters a lot (precise bot ≈ 5–10× the score of random tapping). But the human-paced
bot does barely better than random tapping in the first three waves, because its slower decisions let monsters
reach the hero. Real thumbs are faster than that bot, but this is the main tuning risk, and only human play can
settle it.

Strategies tested: aggressive chaining, careful/one-at-a-time, random mashing, doing nothing, intentional mistakes
(spam into armed spikers and shots), difficulty progression across 7 waves, the boss, failure → retry, pause,
menu → title, saved best/unlock, phone layout.
