# Blinkstrike — audio designed (milestone 2, increment A2)

The same game as [`../blinkstrike-engine-a/`](../blinkstrike-engine-a/) (and [`../blinkstrike/`](../blinkstrike/)),
with **only its audio changed**: recorded CC0 sounds and music from Bazisaz's curated library, put on with the
engine's own tools, and the game's sound actions redesigned to use pitch, ducking, music intensity and crossfades.
The two earlier builds are unchanged.

Play: <https://omidazarfar.github.io/bazisaz-playtests/blinkstrike-audio-designed/> (live only after this branch is
merged into `main`). Hear every sound on its own: [`../audio-audition/`](../audio-audition/).

## Baraye owner (Finglish)

1. Gooshi ro roo seda bezarid (iPhone: kelid-e silent khamoosh). Headphone ya speaker-e khod-e gooshi.
2. Avval `blinkstrike/` ro ta moj-e 3–4 bazi konid, ba'd hamin build ro, roo **hamoon gooshi**.
3. Be seda az 10 emtiaz bedid va begid chi khoob-e, chi aziyat mikone (soal-ha: `QUESTIONS-FOR-OWNER.md` too
   mokhzan-e bazisaz).
4. Hich kas hanooz be in build gush nadade; Claude nemitoone beshnave. Faghat signal andaze-giri shode (paeen).

## Proof that only audio differs

`node check-audio-only.mjs ../blinkstrike-engine-a/project.json project.json` removes every audio field from both
projects (`meta.audio`, scene music, sound assets, and the actions `playSound`, `playMusic`, `musicIntensity`
wherever they are, custom behaviors included) and compares the rest: **identical**. Its full output, every changed
action before and after, is [`audio-diff.txt`](audio-diff.txt). The project is built from `blinkstrike-engine-a` by
[`design-audio.mjs`](design-audio.mjs) (each change is commented there):

```
node design-audio.mjs <bazisaz checkout> ../blinkstrike-engine-a/project.json project.json
```

## What changed

**The whole game:** the `neon-arcade` profile (`set_audio_profile`): mix music 55, effects 100, interface 70,
ducking on, variation 8, crossfade 0.8 s; and a recorded sound for each moment the engine plays by itself or through
the `feedback` action: dash (blink) neon-dash at 70, attack neon-slash, hit neon-hit at 75, damage neon-damage at 100,
collect, interact, destroy neon-destroy at 60, death `jingle-defeat`, victory (wave cleared) neon-wave, button,
achievement. 23 library sounds are stored (with their variants); unused ones are removed.

**Music:** title `music:calm` → menu loop; arena `music:tense` → energetic loop; game over `music:mystery` → calm loop;
the Warden `music:dungeon` → the boss piece, crossfaded over 1.2 s and back to the arena piece over 1.5 s when he
falls. The arena music now grows with the waves: intensity `min(100, 40 + wave * 10)` over 2 s at each wave banner
(muffled at wave 1, full from wave 6).

**Rules (30 changed):**

| Moment | Before | After |
|---|---|---|
| Blink (tap, or tap on an enemy) | dash feedback + whoosh 55 + knock 40 (three sounds) | the profile's dash sound only |
| Kill | slash 45, always the same pitch | neon-slash 70, **a semitone higher per combo step** (up to an octave), variation 4 |
| Bomb destroyed | boom 70 | neon-explosion 90, ducks the music |
| Combo 10 / 25 / 50 | powerup | milestone jingle, 0 / +3 / +7 semitones |
| Game over | music stops + lose | music stops; the defeat jingle (profile "death"); intensity back to full |
| Gunner fires | tick 35 + laser 30 | one neon-shot 45 |
| Spiker warning | tick 30 | neon-select 60, −5 semitones |
| Warden: ward closes / ring / spread / opens | clang / laser / laser / powerup | neon-heavy / neon-shot −5 / neon-shot −3 / neon-powerup |
| Wave banner | whoosh | music intensity up + neon-transition |
| Warden arrives | music:dungeon | neon-boss warning (ducks) + boss music crossfade |
| Warden destroyed | (feedback only) | + neon-explosion (ducks) + victory jingle |
| Portal opens (custom behavior) | puff 25 | neon-transition 40, +3 semitones |
| New best | win | victory jingle |
| Every button (10) | click | neon-confirm 80 on the interface channel |

## Measured (not listened)

`node measure-audio.mjs <bazisaz checkout> project.json` renders 9 s through the engine's real audio, offline:
arena music at intensity 50, ten blink-kills 0.35 s apart with the combo rising, a bomb, a wave banner
([`measured.txt`](measured.txt)):

- peak −4.5 dBFS, **0 clipped samples**; all 32 sounds asked for were played (none merged or limited);
- the kill an octave up lasts 0.130 s against 0.236 s (ratio 1.82, ≈2 expected for a sample at double speed,
  the difference being the −60 dB threshold and the 10 ms fade);
- the loudest 250 ms of the fight is −15.1 dBFS against −18.2 dBFS for the music alone there: **effects sit only
  about 3 dB above the music** in that measure. Whether that is right, too loud music or too quiet effects, needs a
  person to listen.

In the playtest lab (engine's own observation, not signal): every sound heard came from the library; kill pitches
rose p0 … p9 over a combo; variants rotated; at wave 5 (fixture) the music went energetic → boss → (stop) → calm.

## Not verified

- **Nobody has listened.** The sounds were chosen from their names, their authors' descriptions and measurements.
- Not run on a phone (iOS: the silent switch mutes music too; first-touch unlock not checked on a device).
- The export is 6.2 MB (the recorded sounds are inside the HTML).

The engine commit, player and editor hashes and export hashes are in [`verification.json`](verification.json).
