# Last Lamp — M3.B independent agent (B5, experiment 2)

Made once by a clean-context agent from a new brief (lighthouse keeper defends the lamp from sea shades), with the
official CLI through a logging wrapper and `docs/agents/` only; no engine source, no other games, no engine edits.
Protocol: engine `docs/milestones/evidence/m3b/INDEPENDENT-PROTOCOL.md`. Not repeated to get a better game.
**No human has played it.** The agent's own report: [AUTHOR-REPORT.md](AUTHOR-REPORT.md).

- Tap a shade to burn it (1 oil of 6; oil refills); FLARE burns all shades for 5 oil; a drifting cask gives +3 oil.
- Four tides 15 s apart (crawlers → fast wisps → tough brutes that bite 2 → surge); dawn at 60 s with a flame left wins;
  losing 3 flames loses; retry from both endings.
- 11 original vector assets (official `art`), amber for the player, violet/cyan for the enemies.
- Lab (scheduled taps, 2 runs each): idle loses at about 15 s; beam-only goes dark just before dawn; beam + flare reaches
  dawn with 3 flames. The agent suspects the choke-point strategy is too strong; a person should judge.
- Engine at export 3342bb1 (source equal to 181c1e1; docs-only commits between). The game's name is "game" and the
  export slug "export" because the CLI could not change `meta.name`; the files are the exporter's own output.

Measured (`measurement.json`, M3.0 v1, valid): 62 wrapped CLI calls, 863,094 B stdout, about 22 min, 12 Lab sessions;
tokens/cost unavailable (the platform gave only a 217,237 total without split, not entered as provider tokens).

Friction the trial found and what happened to it (engine branch `claude/friendly-rubin-qnwfip`):

| Found | Disposition |
|---|---|
| `design` reported no playable scene, endings or feedback (no player-tagged object in a tap game) | Reproduced on this game; fixed in 6039ce1 with a regression test |
| CLI could not declare a value (`oil`); agent repurposed stock parts | Fixed: batch `addVariable` (6039ce1), test |
| CLI cannot add scenes, rename the game or delete objects/rules (MCP can) | Recorded, not fixed in M3.B |
| Spawning `at` a tag spawns at every member; not documented | Recorded |
| Live Lab loop impossible through the logging wrapper | Experiment harness limitation (the wrapper read stdin first), not a Lab defect |
| `shots` > 2 minutes; part notes only in Persian; observation keys found by probing | Recorded |

Files: `index.html`, `export-web.zip`, `project.json`, `verification.json`, `visitor.png` (official export);
`authoring/` (calls.jsonl, the wrapper, the agent's batch/art/plan/Lab input files, Lab recordings, shots, its
Lab-input helper scripts, which write only Lab input lines).
