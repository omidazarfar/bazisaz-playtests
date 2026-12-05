# Blinkstrike — engine comparison build A (audio)

The original BLINKSTRIKE is in [`../blinkstrike/`](../blinkstrike/). It is unchanged, and its owner score of 48/100
belongs to it.

This build tests **engine changes only**. The gameplay, art, rules, sounds and music are those of the published game.
The game's design is not changed, so a change in how it plays or sounds comes from the engine, not from a new design.

## What is different

1. **The project:** one setting was added, `meta.audio` (the sound mix every new game now gets):
   `{ "music": 60, "effects": 100, "ui": 80, "duck": true, "vary": 8, "crossfade": 0.8 }`. This is checked by
   comparing the two `project.json` files: everything else is identical.
2. **The engine:** milestone 2, increment A (Bazisaz `claude/friendly-rubin-qnwfip`; the exact commit is in
   `verification.json`).
   - **The Warden's music now plays.** The game asks for `music:dungeon` when the Warden comes. Before, the engine
     accepted this in its check but ignored it at run time.
     - Lab fixture (the run starts at wave 5, only to reach the boss quickly). Old engine `cdae381`: the music stays
       `tense`. New engine: `tense → dungeon`.
     - The published game gets this fix too, as soon as it is exported again.
   - **Audio starts on the first touch.** Audio is now unlocked when a finger lifts and when a key is pressed. Before,
     the first sound effect created the audio system inside the game loop, outside any touch. iOS Safari may then
     keep every effect silent. This is not checked on a real iPhone.
   - **Music is played through Web Audio.** It loops without a gap and obeys its volume on iPhones (an `<audio>`
     element's volume is ignored there). Changes of music crossfade over 0.8 s.
   - **The mix.** The music sits under the effects (about a third of full scale), and repeats of a sound vary a
     little in pitch and loudness. Ten copies of one sound in the same 30 ms play once, and at most 4 copies of one
     sound and 24 sounds in all play together. The music ducks under deaths, wins and explosions.

## What is NOT different

- The sounds themselves (the same built-in effects and music), the combo pitch, the music intensity, the tutorial,
  enemy crowding and the visuals. Those need either design changes (to use the new capabilities) or later
  increments. They will be published as separate builds, so each change can be judged on its own.

## Not verified

**Nobody has listened to this build.** The automated checks can show which sound plays, at what pitch and on which
channel. They cannot show how it sounds. Whether it sounds better needs a person on a phone, ideally comparing it
with [`../blinkstrike/`](../blinkstrike/) on the same phone.

Play: <https://omidazarfar.github.io/bazisaz-playtests/blinkstrike-engine-a/> (live only after this branch is merged
into `main`; not checked from the cloud session).
