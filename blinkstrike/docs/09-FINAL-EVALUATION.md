# Blinkstrike: final evaluation, creative realization and unverified areas

Every gameplay statement below comes from automated play in the official Bazisaz playtest lab
(`scripts/game.mjs playtest`). An adaptive bot I wrote drove it. The bot reads each observation and chooses
taps, so it is not a fixed input script. **No human has played this game yet.** The design judgements are my own,
and the owner's evaluation is still to come.

## 1. Quality questions before release

| Question | Answer | Evidence and caveats |
|---|---|---|
| Is the first meaningful interaction engaging? | **Probably yes** | The first tap blinks the star into a bat. You get a burst, a hit sound, "+10" and a charge back, all within about 0.1 s. Monsters come for you from the first second. Doing nothing killed the player in about 9 s in the prototype (pt-a2-idle), and it also ends in game over in the final build (pt-menu). There is no dead time before the first decision. |
| Is the primary mechanic satisfying? | **Yes, as far as a bot can show it** | Each kill gives a blink back, so a precise player can chain kills without stopping. The hunter bot reaches a combo of 16–19. The feedback (hit-stop, shake, burst, combo multiplier pop) is strong. I cannot measure the tactile feel on a real phone. |
| Does the player understand what to do? | **Mostly** | The title says "Tap a monster to blink through it". Each wave banner names its one new idea ("SPIKERS: strike them soft, never spiked"). The Warden shows a red ward ring and "OPEN!". Risk: the cost of a tap on empty ground (a blink spent with no kill) is learnt by failing. |
| Does skill matter? | **Yes** | In the prototype, aimed play scored about 3× random play. In the final build, random tapping dies in wave 2–3 (205–660 pts), the human-paced bot dies in wave 3 (600–940 pts), and the precise bot is still alive in waves 6–7 when the lab session ends (4120–6485 pts). The gap between the human-paced bot and random tapping is small. See the risk under unverified areas. |
| Does the game create tension? | **Yes** | You have only 3 blinks, and regeneration is slow (0.85 s). Monsters close in. Spikers arm on a timer, gunners telegraph shots, and the Warden fires rings. Lost hearts come back only at Warden milestones. |
| Does difficulty evolve meaningfully? | **Yes** | Each wave adds one idea: bats, spikers, gunners, bombs, the Warden, then brutes. After that it mixes them with more speed, more spawns and higher goals, and the Warden returns every 5 waves. |
| Does the presentation look coherent? | **Yes, within the library** | One minimal art family and one dusk sky, with a colour glow per enemy kind. Red always means danger. A cyan/gold hero with a trail. Screenshots are in `screenshots/`. |
| Are important interactions clearly communicated? | **Mostly** | Spikers flash before they arm. Gunners flash red before a shot. The Warden shows red with a ring while armed, and white with "OPEN!" when it can be hit. The charge bar sits under the hero. Weak spot: the "WAVE x / Clear N" progress bar is small on a phone. |
| Does failure encourage another attempt? | **Probably** | RETRY (or Enter) starts again within 1 s, and the over screen shows your score, best and NEW BEST. Unlocking a later start (WAVE 6 / WAVE 11) gives returning players a reason to push. |
| Is there a reason to continue playing? | **Yes** | Endless waves, a combo multiplier up to ×8, wave-clear bonuses (doubled when you take no hit) and the Warden fights. |
| Is there a reason to return? | **Moderate** | Saved best score, best wave and best combo, 7 achievements, and wave-start unlocks. There are no daily seeds or cosmetics, so long-term retention is unproven. |

**Honest verdict:** Blinkstrike is a complete, readable, skill-based arcade game, and I believe its 30-second loop is
fun. Its weakest parts are audio (stock sounds, no adaptive music), the lack of a true streak or slash visual along the
blink, and difficulty tuning. The tuning is based only on bots, not on human hands, and the Warden wave (wave 5) is
the main wall. It is not a finished commercial game. It is a strong playtest build.

## 2. Creative realization (final game compared with `05-VISION-FINAL-BLINKSTRIKE.md`)

| Area (weight) | Realized | Evidence and compromises |
|---|---|---|
| Core gameplay (25 %) | **85 %** | Tap-to-blink, strike on contact, a charge back per kill, three charges, spikers, gunners, bombs, the Warden and brutes are all built as described. Compromises: the blink is a fast glide, not an instant line test, so a monster in the path can be hit along the way. Tap targets match the drawn size, so there is no aim assist. |
| Game feel (20 %) | **70 %** | Present: hit-stop, bursts in the enemy's colour, shake, haptics through `feedback`, a hero trail, zoom punch on bombs and combo milestones, and slow motion on wave clear and death. Missing: a streak or afterimage along the blink, sounds whose pitch rises with the combo, and a combo timer that drains visibly every frame (it is a value, shown as text). |
| Visual and audio direction (15 %) | **60 %** | The visuals match the vision: minimal style, one sky, glowing silhouettes, red for danger. Audio is the weakest area: stock sound effects and two stock music tracks (tense, plus dungeon for the Warden) with no intensity layers. A light sky was needed because dark silhouettes vanish on a dark one, which is a change from "dusk". |
| Progression (15 %) | **85 %** | Wave goals, one idea per wave, the Warden every 5 waves, scaling, WAVE CLEAR bonuses, a heart restored at Warden waves, and the planned checkpoint start (WAVE 6 / WAVE 11 on the title). Tuning is based on bots only. |
| Replayability (15 %) | **70 %** | Saved bests (score, wave, combo), 7 achievements, unlockable starts and a random spawn mix. No daily challenge, seeds or meta-progression. These were not in the vision either, but they would help. |
| Polish (10 %) | **75 %** | Title, how-to, pause/resume/restart/menu, failure, instant retry, NEW BEST and phone layout are all verified in the lab. Two layout bugs were fixed (cycle 7). Unverified: real-device touch and performance. |

**Weighted realization:** 0.25·85 + 0.20·70 + 0.15·60 + 0.15·85 + 0.15·70 + 0.10·75 = **≈ 75 %**.

This measures how much of my own vision was realized. It is not a human gameplay-quality score.

## 3. Explicit unverified areas
1. **Human enjoyment.** No person has played the game. All play evidence comes from bots.
2. **Real touch on a real phone.** The lab sends exact taps. Finger size, the thumb covering the target, tap latency
   and accidental taps are untested. Small fast bats may be hard to hit with a thumb.
3. **Haptics.** `feedback` requests vibration, but I could not feel it or confirm it on any device.
4. **Audio.** The lab produces no sound I could hear. Volume balance and how the music and sound effects feel
   together are unverified.
5. **Performance on phones.** I measured about 0.3 ms per simulated step (worst 44 ms) on a cloud CPU only, with no
   GPU-bound rendering measurement on mobile.
6. **Difficulty for humans.** The curve was tuned against bots that decide every 0.67 s. The precise bot reaches waves
   6–7, the human-paced bot dies in wave 3, but humans may be faster (snap reactions) or slower (thumb travel). The Warden wave may still be too hard,
   or too easy.
7. **Long sessions.** No run lasted beyond about wave 8 or 4 minutes. Waves 11 and later (unlocked start) were checked
   only through the wave formulas and a short fixture run, not through long play.
8. **Real-browser variety.** The export was checked in headless Chromium only, not in Safari or iOS WebKit.
9. **The public GitHub Pages URL.** See the publication notes. Whether it serves the page depends on the Pages
   deployment of the playtests repository.
10. **Achievement banner on all screen shapes.** Checked on the design size and phone-portrait 390×844 only.
