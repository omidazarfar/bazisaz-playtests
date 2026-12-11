# Last Lamp Final — M3.B-Final targeted revision

The original independent-agent game is unchanged in [`../m3b-last-lamp/`](../m3b-last-lamp/). This is a separate,
targeted revision made after the owner's feedback ("a point got very hard, and after that whatever I tapped on the
ghosts did not die and did not work; I had to tap several times"). **No human has played this version yet.**

Full diagnosis and evidence: engine `docs/milestones/evidence/m3b/M3B-FINAL-REVIEW.md`.

**What the Lab found on the original** (official MCP Playtest Lab, phone portrait, ordinary taps, no state injection):
every tap on a visible shade was admitted (exact, padded or assisted); damage was correct (brutes 3→2→1→gone). Taps
that "did nothing" were taps at 0 oil: the beam is refused by design, and the only answer, "No oil!", appeared at the
lamp, far above the finger. In tide 4, enemies arrive at about twice the rate oil comes back, so a frequent tapper
had 33 of 55 taps refused, with up to 20 shades on screen. No acting bot lost a flame; the hardness was density and
refused taps, not proven unfair losses. Classification: resource exhaustion + insufficient feedback + intended
multi-hit enemies; not an input defect.

**What changed** (one official CLI batch, `evidence/final-ops.json`; no engine change; same player bundle hash
7092e584… as the other M3.B exports):

- A refused beam says "No oil!" **at the shade you tapped** and the oil drops pop.
- Brutes count down at the brute: "2 more", "1 more!".
- The FLARE button is bright at 5+ oil and dimmed below it.
- Tide 3 banner points to the countdown; tide 4 banner says "Tap FLARE when they swarm".
- Tide-4 surge: one crawler every 1.4 s instead of 0.9 s (demand 2.65 → 2.25 hit points/s against about 1.24 oil/s).

Unchanged: costs, oil cap and regeneration, casks, enemy health/speed/bite, tides 1–3, timing, art, layout. Idle still
loses; tide 4 still outruns the oil.

**Verified (Lab, same scripts as for the original):** valid attack; brute countdown; refused tap at 0 oil shows the
reason at the finger (`evidence/shots/final-no-oil.png` vs `original-no-oil.png`); recovery after regeneration;
miss/padded/assisted taps; double taps; seven policies over full runs (`evidence/runs/`); victory, defeat and retry
from both endings with values reset; official export (`verification.json`: own bytes, clock runs, no page errors, no
outside requests).

Files: `index.html`, `m3b-last-lamp-final-web.zip`, `project.json`, `verification.json`, `visitor.png` (exporter
output, engine c047364; the game's internal name is still "game" as in the original); `evidence/` (batch operations,
Lab scripts `scripts/diag.mjs`, `micro.mjs`, `mcp.mjs` — run with `GAMES=<folder with the project json>` — run
results for the original (`orig-*`, `original-*`) and Final (`final-*`), four screenshots).
