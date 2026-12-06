# Narrow Ways — size-aware navigation demo (milestone 2, increment B2)

A small portrait game made to show `chase.fit` (B2). It was built by the agent that built the feature, using the
official tools only (`game.mjs new blank`, the project written as JSON, `game.mjs check`, `run` and `shots`, the lab),
and exported through the editor's web exporter (`export-game.mjs`). It is a demonstration, not the independent
experiment, and has not been tried on a phone.

**Play:** press PLAY (or Enter). Steer the blue square with the stick, or the arrow keys. Survive: one point a
second, three lives, and an enemy that touches you is used up.

What to look for:

- **Red imps (40 px)** slip through the two 70 px gaps.
- **Purple brutes (130 px)** never do. They go round by the 230 px passage in the top wall, and through the
  240 px opening in the lower wall, which only exists while the **gold door** is open.
- **The door** shuts for 3 s and opens for 3 s. While it is shut, a brute waits at the nearest place it can reach
  (the lab says `too big for the way`), and sets off again by itself when it opens.
- **No enemy is pushed into a wall**, and enemies keep a little space between them (`space: 6`).

Lab check (`lab-check.json`, made by `docs/milestones/demos/verify-narrow-ways.mjs` in the engine repository): the
arena played for 30 s with lives raised, 677 enemy samples. Results: deepest overlap with a wall 0 px, brutes seen
inside a narrow gap 0, `too big for the way` while the door was shut, and no errors.

Files:

| File | What it is |
|---|---|
| `index.html` | The exported page |
| `narrow-ways-navigation-web.zip` | The web zip, for itch.io |
| `project.json` | The game |
| `verification.json` | Engine commit, hashes, and what the export check verified |
| `visitor.png` | What a visitor sees after pressing Enter |
| `lab-check.json` | The navigation lab check |

The engine commit is in `verification.json`, on engine branch `claude/friendly-rubin-qnwfip` (draft PR, not merged).
The generator is `docs/milestones/demos/make-narrow-ways.py` in the engine repository.
