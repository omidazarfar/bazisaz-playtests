# Pulse Harbor — Phaser 3.90.0 pilot

A small portrait action game with a 360 × 640 design. The player is the mint circle. Collect five gold sparks, then enter the visible exit at the upper right. Avoid two moving pink sentries. Three hits end the run.

## Run

From this directory, using Python 3 (no install/build step):

```sh
cd /workspace/work/f-pilot/phaser
python3 -m http.server 8080 --bind 0.0.0.0
```

Open `http://localhost:8080/` in a browser. On a phone, use the serving computer's reachable IP in place of `localhost`. The local Phaser library is included, so the game needs no external requests or assets.

## Controls

- Hold a finger or mouse button ahead of the mint player; drag to adjust the direction.
- Release to dash a fixed short distance toward the finger. A line previews the stopping point, including blocking walls. An aiming ring brightens and the footer says **CHARGED** after a short hold; early release also dashes.
- Thin pale walls stop a dash. Sparks collect along the dash path.
- Pink circles patrol the faint tracks. A hit flashes the player and removes one heart; a brief blinking grace period allows escape.
- After winning or losing, tap **RETRY** (or press **R**) to reset.

## Verification

Author did not launch a browser or perform rendered testing. Parent verification is separate and pending in this original artifact. Static syntax and isolated logic checks were run:

```sh
node --check game.js
node verify-logic.cjs
```

Both passed. The logic script evaluates the game class with a minimal Phaser placeholder and tests initial counts, dash release direction, a swept collision against a seven-pixel wall, five-spark collection, exit/win, three separated damage events/loss, and reset. It does **not** validate Phaser rendering, pointer delivery, font appearance, browser initialization, or device behavior.

Browser reproduction checklist: check the initial HUD and instructions, hold/drag/release on native touch or mouse, dash directly into a pale wall, collect all five sparks and enter the opened exit, retry, collide with sentries three times, and retry again. Check portrait fitting on a phone-sized viewport. No screenshot was captured by the author.

## Limitations

- Pointer/touch gameplay; keyboard supports retry only. Canvas content has an accessible description but no screen-reader gameplay interface.
- The fixed portrait playfield scales to fit; wide screens have spare space. No audio, persistence, levels, or external art.
- Rendering and native device interaction remain unverified by the author. Logic checks are not a substitute for browser verification. No human enjoyment/quality scores were collected.

## Dependency and provenance

Uses the parent-provided local `phaser-3.90.0.min.js` (Phaser **3.90.0**) and `PHASER-LICENSE.txt`. Framework acquisition/setup is excluded from authoring metrics. Original game code, geometric art and level authored in one exploratory run; no competing variant, publish, or commit.

See `pilot-metrics.json` for captured clocks, self-reported operation counts, available checks, and unavailable usage metrics. This exploratory n=1 artifact does not establish a quality winner or cost advantage.
