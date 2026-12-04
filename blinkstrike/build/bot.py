"""Adaptive playtest bot for the official Bazisaz playtest lab (game.mjs playtest).
It only observes (official observe) and taps (official tap input). Strategies emulate player styles.
usage: bot.py game.json outdir strategy [maxObs] [startTaps] [layout] [stepFrames]"""
import sys, json, subprocess, math, random
game, out, strat = sys.argv[1], sys.argv[2], sys.argv[3]
max_obs = int(sys.argv[4]) if len(sys.argv) > 4 else 120
start_taps = json.loads(sys.argv[5]) if len(sys.argv) > 5 else []
layout = sys.argv[6] if len(sys.argv) > 6 else 'design'
STEP = int(sys.argv[7]) if len(sys.argv) > 7 else 30
IDLE_AFTER = int(sys.argv[8]) if len(sys.argv) > 8 else 10**9
menu_tapped = False
FOES = ["drifter", "spiker", "shooter", "gunner", "bomb", "brute", "elite"]
EXTRA = ["ward"]
_proj = json.load(open(game))
_ids = {o['id'] for sc in _proj['scenes'] for o in sc['objects'] + sc['prefabs']}
FOES = [f for f in FOES if f in _ids]
_vars = {x['name'] for x in _proj['variables']}
OPEN_ID = CLOSE_ID = None
for sc in _proj['scenes']:
    for r in sc['rules']:
        if r['id'] == 'elite-cycle':
            for sr in r.get('sub', []):
                js = json.dumps(sr)
                if 'OPEN!' in js: OPEN_ID = sr['id']
                if '#ff2d55' in js and 'setColor' in js: CLOSE_ID = sr['id']
elite_open = False
p = subprocess.Popen(['node', '/home/user/bazisaz/scripts/game.mjs', 'playtest', game, '--out', out, '--layout', layout],
                     stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
def send(o):
    p.stdin.write(json.dumps(o) + '\n'); p.stdin.flush()
    while True:
        l = p.stdout.readline()
        if not l: raise SystemExit('lab ended')
        try: return json.loads(l)
        except Exception: continue
global_dummy = ({"operation": "observe"}) if False else json.loads(p.stdout.readline())
frame = 0
log = []
def adv(n, inputs=()):
    global frame
    r = send({"operation": "advance", "frames": n, "inputs": list(inputs)})
    if not r.get('ok'): print('ADV ERR', r); raise SystemExit
    frame = r['result']['frame']; return r['result']
# title / menu taps
for t in start_taps:
    adv(t.get('wait', 30), [{"frame": frame + t.get('wait', 30) - 1, "type": "tap", "x": t['x'], "y": t['y']}])
VARS = [x for x in ["score", "lives", "charge", "combo", "mult", "t", "best", "wave", "gone", "need", "maxCombo", "inter"] if x in _vars]
def observe():
    r = send({"operation": "observe", "entityIds": ["hero"] + FOES + ["orb"] + [x for x in EXTRA if x in _ids], "variables": VARS, "limit": 32})
    if not r.get('ok'):
        print('OBS ERR', str(r)[:300]); r = send({"operation": "observe", "limit": 32})
    return r['result']
def ctr(e): return (e['x'] + e['width'] / 2, e['y'] + e['height'] / 2)
def segdist(p, a, b):
    ax, ay = a; bx, by = b; px, py = p
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy or 1
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(ax + t * dx - px, ay + t * dy - py)
elite_open = False
obs_n = 0; scenes = []; hurt_events = 0; prev_lives = None; taps = 0
while obs_n < max_obs:
    o = observe(); obs_n += 1
    sc = o['scene']; v = o.get('variables', {})
    scenes.append(sc)
    ents = o.get('entities', [])
    hero = next((e for e in ents if e['definition'] == 'hero'), None)
    entry = {"frame": o['frame'], "scene": sc, "vars": v}
    if prev_lives is not None and v.get('lives', 0) < prev_lives: hurt_events += 1
    prev_lives = v.get('lives', prev_lives)
    if sc == 'over' and not menu_tapped and obs_n > IDLE_AFTER:
        menu_tapped = True; log.append(entry); adv(60, [{"frame": frame + 50, "type": "tap", "x": 360, "y": 1018}]); continue
    if obs_n > IDLE_AFTER and sc == 'title':
        log.append(entry); adv(90); o = observe(); log.append({"frame": o['frame'], "scene": o['scene'], "vars": o.get('variables'),
            "titleEnts": [(e['definition'], e['visible']) for e in o.get('entities', [])]}); break
    if obs_n > IDLE_AFTER:
        log.append(entry); adv(STEP); continue
    if hero is None or not hero.get('visible', True):
        log.append(entry); adv(STEP); continue
    H = ctr(hero)
    foes = [e for e in ents if e['definition'] in FOES and e['visible']]
    orbs = [e for e in ents if e['definition'] == 'orb']
    onscreen = [f for f in foes if 30 < ctr(f)[0] < 690 and 110 < ctr(f)[1] < 1230]
    inputs = []
    charge = v.get('charge', 3)
    def lead(e, dt):
        c = ctr(e); return (c[0] + e['vx'] * dt, c[1] + e['vy'] * dt)
    rr = o.get('debug', {}).get('recentRules', [])
    lastopen = max([x['time'] for x in rr if x['rule'] == OPEN_ID] + [-1]); lastclose = max([x['time'] for x in rr if x['rule'] == CLOSE_ID] + [-1])
    if lastopen > lastclose and lastopen >= 0: elite_open = True
    elif lastclose > lastopen: elite_open = False
    def spiky(e): return (e['definition'] == 'spiker' and abs(e['width'] - e['height']) < 6) or (e['definition'] == 'elite' and any(w['definition'] == 'ward' and w['visible'] for w in ents))
    def safe_path(a, b):
        return all(segdist(lead(q, 0.1), a, b) > 46 for q in orbs) and \
               all(segdist(ctr(f), a, b) > 70 for f in foes if spiky(f))
    threat = min([math.dist(H, ctr(f)) for f in foes] + [9999])
    othreat = min([math.dist(H, lead(q, 0.3)) for q in orbs] + [9999])
    if strat == 'idle':
        pass
    elif strat == 'spam':
        for k in range(2):
            if random.random() < 0.8:
                inputs.append({"frame": frame + 2 + k * 14, "type": "tap", "x": random.randint(60, 660), "y": random.randint(220, 1100)})
    else:
        pos = H; budget = charge if strat == 'hunter' else (min(1, charge) if strat == 'human' else (1 if (threat < 240 or othreat < 160) else 0))
        when = frame + (15 if strat == 'human' else 2); used = set()
        for k in range(int(min(budget, 2))):
            dt = (when - frame) / 60
            cands = [f for f in onscreen if id(f) not in used and not spiky(f)]
            cands = [f for f in cands if safe_path(pos, lead(f, dt))]
            if strat == 'cautious':
                cands = [f for f in cands if math.dist(H, ctr(f)) < 300] or cands[:0]
            if not cands: break
            # prefer bombs near crowds, then nearest
            def score_f(f):
                d0 = math.dist(pos, lead(f, dt))
                crowd = sum(1 for g in foes if math.dist(ctr(g), ctr(f)) < 200)
                return d0 - (250 * crowd if f['definition'] == 'bomb' else 0)
            f = min(cands, key=score_f); used.add(id(f))
            tx, ty = lead(f, dt + (0.25 if strat == 'human' else 0))
            if strat == 'human': tx += random.gauss(0, 22); ty += random.gauss(0, 22)
            inputs.append({"frame": when, "type": "tap", "x": round(tx), "y": round(ty)}); taps += 1
            pos = (tx, ty); when += 14
        if not inputs and (threat < 170 or othreat < 140) and charge >= 1:
            best = None
            for gx in range(100, 700, 100):
                for gy in range(260, 1100, 100):
                    g = (gx, gy)
                    m = min([math.dist(g, ctr(f)) for f in foes] + [math.dist(g, lead(q, 0.4)) for q in orbs] + [9999])
                    if safe_path(H, g) and (best is None or m > best[0]): best = (m, g)
            if best:
                inputs.append({"frame": frame + (15 if strat == 'human' else 2), "type": "tap", "x": best[1][0], "y": best[1][1]}); taps += 1
    cam = o.get('camera', {"x": 0, "y": 0})
    for i in inputs:
        i['x'] = round(i['x'] - cam['x']); i['y'] = round(i['y'] - cam['y'])
    entry["taps"] = [(i['x'], i['y']) for i in inputs]; entry['nfoes'] = len(foes); entry['norbs'] = len(orbs)
    log.append(entry)
    adv(STEP, inputs)
o = observe() if log[-1].get('titleEnts') is None else o
log.append({"frame": o['frame'], "scene": o['scene'], "vars": o.get('variables')})
send({"operation": "close"})
json.dump(log, open(out + '/botlog.json', 'w'), indent=0)
# summary
deaths = 0; prev = None; maxs = 0; maxc = 0
for e in log:
    vv = e['vars'] or {}
    maxs = max(maxs, vv.get('score', 0) or 0); maxc = max(maxc, vv.get('combo', 0) or 0)
print(json.dumps({"strategy": strat, "frames": o['frame'], "seconds": round(o['frame'] / 60, 1), "obs": obs_n, "taps": taps,
                  "lifeLosses": hurt_events, "maxScore": maxs, "maxCombo": maxc, "final": o.get('variables'), "scene": o['scene'],
                  "lives_timeline": [(round(e['frame']/60), (e['vars'] or {}).get('lives'), (e['vars'] or {}).get('score'), e.get('nfoes')) for e in log[::8]]}))
