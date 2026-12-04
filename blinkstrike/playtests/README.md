# Bot playtest runs (official playtest lab)

Each line in `runs.jsonl` is the summary my adaptive bot wrote at the end of one lab session (`build/bot.py`, `build/botb.py`).
The bot reads each observation and decides taps; nothing is teleported or overridden. Runs named `pt-fx5*` used a
fixture that starts at wave 5, for mechanic checks only, never as evidence of normal play. Prefixes: `pt-a*` prototype A,
`pt-b*` prototype B, `pt-f*` final build cycles, `pt-v*`/`pt-z*` final validation rounds. Sessions are capped at 128
observations by the lab, so ~85 s at the usual decision rate.

| run | strategy | sim. seconds | lives lost | max score | max combo | wave | scene at end |
|---|---|---|---|---|---|---|---|
| pt-a2-hunter | hunter | 60.0 | 0 | 1610 | 27 |  | level-1 |
| pt-a2-idle | idle | 60.0 | 21 | 0 | 0 |  | level-1 |
| pt-a2-spam | spam | 60.0 | 5 | 510 | 7 |  | level-1 |
| pt-f1-hunter | hunter | 63.2 | 0 | 0 | 0 | 1 | arena |
| pt-f1-spam | spam | 63.2 | 3 | 0 | 0 | 1 | over |
| pt-f2-hunter | hunter | 63.2 | 0 | 2515 | 18 | 4 | arena |
| pt-f2-spam | spam | 63.2 | 3 | 50 | 2 | 1 | over |
| pt-f3-human | human | 63.2 | 1 | 170 | 9 | 1 | arena |
| pt-f3-hunter | hunter | 63.2 | 2 | 3010 | 19 | 5 | arena |
| pt-f4-human | human | 63.2 | 3 | 1660 | 13 | 4 | over |
| pt-f4-hunter | hunter | 63.2 | 0 | 3015 | 19 | 5 | arena |
| pt-f5-long | hunter | 76.3 | 3 | 2745 | 16 | 5 | title |
| pt-f6-flow | hunter | 87.9 | 3 | 225 | 5 | 2 | title |
| pt-f7-human | human | 64.2 | 3 | 1090 | 13 | 3 | over |
| pt-f7-s40 | hunter | 85.3 | 4 | 5195 | 25 | 7 | arena |
| pt-f7-s45 | hunter | 95.9 | 3 | 4215 | 19 | 6 | arena |
| pt-f8 | hunter | 81.7 | 4 | 3390 | 19 | 6 | title |
| pt-f9 | hunter | 81.2 | 4 | 3510 | 19 | 6 | title |
| pt-fx5 | hunter | 33.3 | 3 | 160 | 3 | 5 | over |
| pt-fx5c-1 | hunter | 33.3 | 0 | 2290 | 24 | 6 | arena |
| pt-fx5c-2 | hunter | 33.3 | 3 | 1410 | 17 | 6 | arena |
| pt-fx5c-h | human | 50.0 | 3 | 65 | 2 | 5 | over |
| pt-fx5d-1 | hunter | 50.0 | 3 | 2095 | 22 | 6 | over |
| pt-fx5d-2 | hunter | 50.0 | 3 | 1315 | 14 | 6 | arena |
| pt-fx5d-3 | human | 50.0 | 3 | 40 | 1 | 5 | over |
| pt-v-human | human | 85.3 | 3 | 2290 | 16 | 5 | over |
| pt-v-hunter | hunter | 85.3 | 3 | 2535 | 19 | 5 | over |
| pt-v-phone | hunter | 85.3 | 4 | 3690 | 19 | 6 | over |
| pt-v-spam | spam | 64.2 | 3 | 205 | 5 | 2 | over |
| pt-z-human | human | 85.3 | 3 | 1050 | 12 | 3 | over |
| pt-z-hunter | hunter | 85.3 | 3 | 2815 | 19 | 5 | over |
| pt-zw-human | human | 85.3 | 3 | 850 | 10 | 3 | over |
| pt-zx-human-1 | human | 85.3 | 3 | 940 | 13 | 3 | over |
| pt-zx-human-2 | human | 85.3 | 3 | 600 | 10 | 3 | over |
| pt-zx-spam-1 | spam | 85.3 | 3 | 660 | 6 | 3 | over |
| pt-zy-1 | hunter | 85.3 | 2 | 4975 | 24 | 6 | arena |
| pt-zy-2 | hunter | 85.3 | 2 | 6485 | 27 | 7 | arena |
| pt-zy-3 | hunter | 85.3 | 3 | 4120 | 19 | 6 | arena |
| pt-zz-1 | hunter | 85.3 | 4 | 2090 | 13 | 5 | over |
| pt-zz-2 | hunter | 85.3 | 3 | 2885 | 19 | 5 | over |
