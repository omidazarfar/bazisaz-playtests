# Last Lamp — recording test build (M3.C)

This is **Last Lamp Final, unchanged**: `project.json` is byte-identical to `../m3b-last-lamp-final/project.json`. It is exported as an opt-in **recording test build** with `export_web` `recording: true`. Ordinary exports never record. The original and Final folders are untouched.

## For the person playing (phone, portrait)

1. Open `index.html`. A card asks first: **Start recording** or **Play without recording**.
2. Play normally.
3. When something is odd, hard, confusing or fun, tap the small **● REC** button at the top centre.
   - The game pauses.
   - Pick what it was: Tap didn't work, Unexpected damage, Unfair / too hard, Confusing goal, Looks wrong, Unclear what happened, Stuck, Boring, Fun moment!, Other.
   - Add a short note if you like.
4. When done: **● REC → Stop recording → Export file**. Send the `.recording.json` file.
   - Closing the share sheet does not download anything; tap **Export file** again.
   - **Discard** removes it from this game on the phone: it can no longer be exported from here. Files already exported stay where you saved them.
   - If you neither export nor discard, the next visit asks first: **Discard**, **Export file** or **Keep it, play without recording**. A kept recording is never replaced without asking.

**What is recorded:**

- your taps and keys inside this game;
- the game's own state at checkpoints;
- its saved scores;
- the screen size;
- your marks and notes.

**Not recorded:** sound, camera, microphone, location, contacts, other apps or pages, the device's identity.

The recording stays on the phone (in the page's storage) until you discard it; the panel says so, or says "Not kept on this phone" when storage is full, so it must be exported before leaving. Nothing is sent anywhere.

## For the agent

Put the file in the games folder as `<name>.recording.json`, open Last Lamp Final's project, then:

- `inspect_recording` (marks);
- `inspect_recording` with `mark` (the exact moment, inputs before it, state, diagnostics);
- `replay_recording` (does it reproduce?);
- `propose_regression` (a declarative check, status `proposed`).

Guide: engine `docs/agents/replay.md`.

## M3.C-Final update (2026-12-12)

`index.html` and the zip were re-exported with the corrected recording player (engine PR #14, M3.C-Final: real discard, no silent overwrite, share cancel, honest retention, bounded capture, committed-prefix end). `project.json` is unchanged (still byte-identical to Last Lamp Final). The player hash changed from `1809a76f7948ac` to `0ab3b843dd84b3`.

- `verify.mjs` → `verification.json`, `phone-*.png` (390×844 touch, Android UA, share sheet removed so Export downloads; downloads captured): play without recording records and keeps nothing; consent first; mark with a short note; the game resumes; Resume; Stop; Export (one download); Discard (confirmed) leaves no recording in the page, no saved copy, no REC control and no Export button, and the game keeps running; a reload shows the consent card, not a saved recording. No request leaves the file; the panel adds no game inputs; the stopped recording validates.
- `historical-compat.mjs` → `historical-compat.json`: the **historical** demo recording below (made with the old player, not edited) is refused in exact mode (different build), replays in compatible mode as `full-compatible` (48/48 checkpoints, final hash, 84/84 inputs), and its mark reproduces (`mark-reproduced`, recorded hash = actual). It stays as historical evidence; its build identity is the old player.

## Evidence (`evidence/`)

- `verification.json` and `phone-*.png`: the built page opened at 390×844 with touch.
  - The consent card comes first; nothing is recorded before Start.
  - No request leaves the file.
  - The REC panel adds no game inputs.
  - A stopped recording validates.
  - The player hash equals the engine player.
- `demo.mjs`, `last-lamp-demo.recording.json`, `demo-summary.json`, `last-lamp-demo.regression.json`: a **controlled demonstration by a script in headless Chromium, not the owner's session**.
  - Recorded with the real recording build and trusted touches: beams, FLARE, oil drained, taps at about 0 oil, a "Tap didn't work" mark, regeneration, a brute.
  - Replayed 3 times; all checkpoints matched.
  - Which tap was refused is read from the replayed state (oil 0 before and after the tap, no damage), not from what the script believed.
  - A `proposed` regression asserts the refused tap spends no oil.
- `verify.mjs`: the phone check above.

## Limits

- Evidence is Chromium only.
- The first real phone recording is the owner's test.
- A recording replays on the screen size it was made on; another size is reported as incompatible.
- Replay always starts from the beginning.
