"""Adaptive keyboard bot for prototype B via the official playtest lab. strategies: grazer, dodger, idle"""
import sys, json, subprocess, math
game, out, strat = sys.argv[1], sys.argv[2], sys.argv[3]
max_obs = int(sys.argv[4]) if len(sys.argv) > 4 else 120
STEP = 10
p = subprocess.Popen(['node', '/home/user/bazisaz/scripts/game.mjs', 'playtest', game, '--out', out], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
def send(o):
    p.stdin.write(json.dumps(o) + '\n'); p.stdin.flush()
    while True:
        l = p.stdout.readline()
        try: return json.loads(l)
        except Exception: continue
json.loads(p.stdout.readline()); frame = 0
def adv(n, inputs=()):
    global frame
    r = send({"operation": "advance", "frames": n, "inputs": list(inputs)}); frame = r['result']['frame']
adv(60)
SPD = 430 * STEP / 60
DIRS = {(0,0):[], (1,0):["ArrowRight"], (-1,0):["ArrowLeft"], (0,1):["ArrowDown"], (0,-1):["ArrowUp"],
        (1,1):["ArrowRight","ArrowDown"], (1,-1):["ArrowRight","ArrowUp"], (-1,1):["ArrowLeft","ArrowDown"], (-1,-1):["ArrowLeft","ArrowUp"]}
log = []; losses = 0; prev = 3; bursts = 0
for n in range(max_obs):
    r = send({"operation": "observe", "entityIds": ["ship", "bullet", "bullet2", "em-ring", "em-aim", "em-spin"], "variables": ["score", "lives", "graze", "charge", "wave"], "limit": 32})['result']
    v = r['variables']; ents = r['entities']
    if v['lives'] < prev: losses += 1
    prev = v['lives']
    ship = next(e for e in ents if e['definition'] == 'ship')
    S = (ship['x'] + 35, ship['y'] + 35)
    bl = [((e['x'] + e['width']/2, e['y'] + e['height']/2), (e['vx'], e['vy'])) for e in ents if e['definition'].startswith('bullet')]
    inputs = []
    if strat != 'idle':
        best = None
        for d, keys in DIRS.items():
            norm = math.hypot(*d) or 1
            cand = (min(680, max(40, S[0] + d[0] / norm * SPD)), min(1240, max(60, S[1] + d[1] / norm * SPD)))
            md = 9999
            for (bp, bv) in bl:
                for tt in (0.08, 0.17, 0.3):
                    pos = (S[0] + (cand[0] - S[0]) * min(1, tt / 0.17), S[1] + (cand[1] - S[1]) * min(1, tt / 0.17))
                    md = min(md, math.dist(pos, (bp[0] + bv[0] * tt, bp[1] + bv[1] * tt)))
            if strat == 'grazer': sc = -abs(md - 52) if md > 32 else -1000 + md
            else: sc = md
            sc -= abs(cand[1] - 1000) * 0.02   # stay low
            if best is None or sc > best[0]: best = (sc, keys)
        for k in best[1]: inputs.append({"frame": frame, "type": "hold", "code": k, "frames": STEP})
        if v['charge'] >= 10: inputs.append({"frame": frame, "type": "hold", "code": "Space", "frames": 1}); bursts += 1
    log.append({"f": r['frame'], "v": v, "nb": len(bl)})
    adv(STEP, inputs)
send({"operation": "close"})
json.dump(log, open(out + '/botlog.json', 'w'))
print(json.dumps({"strategy": strat, "seconds": round(frame / 60, 1), "lifeLosses": losses, "bursts": bursts, "final": log[-1]['v'],
   "timeline": [(round(e['f'] / 60, 1), e['v']['lives'], e['v']['graze'], e['v']['wave'], e['nb']) for e in log[::12]]}))
