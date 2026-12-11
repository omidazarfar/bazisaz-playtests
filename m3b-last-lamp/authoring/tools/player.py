# Lab driver: plays Last Lamp like a person would, by looking at the observed state and tapping.
# It only writes Playtest Lab operation lines; it never edits the game.
import json, subprocess, sys
policy = sys.argv[1]; out = sys.argv[2]; game = sys.argv[3] if len(sys.argv) > 3 else 'game.json'
p = subprocess.Popen(['./bz','playtest',game,'--out',out], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def recv():
    while True:
        l = p.stdout.readline()
        if not l: raise SystemExit('lab ended')
        if l.startswith('{'): return json.loads(l)
def send(op):
    p.stdin.write(json.dumps(op)+'\n'); p.stdin.flush(); return recv()
log = open(out+'-driver.log','w')
recv()
frame = 0
def adv(n, inputs=None):
    global frame
    r = send({"operation":"advance","frames":n,"inputs":inputs or []}); frame = r['result']['frame']; return r
adv(30,[{"frame":24,"type":"tap","x":360,"y":760}])
adv(30)
taps = flares = casks = 0; shots = 0
while True:
    o = send({"operation":"observe","mode":"state","tags":["shade","cask","lamp"],"fields":["x","y","width","height","health","values.oil","tags"],"variables":["time","lives","wave","score"],"diagnostics":[],"limit":32})
    if not o.get('ok'): print(o, file=log); break
    res = o['result']; scene = res.get('scene')
    if scene != 'level-1':
        print('END', frame, scene, res.get('variables'), file=log); break
    ents = res.get('entities', [])
    v = res.get('variables', {})
    lamp = [e for e in ents if e.get('definition') == 'lamp']
    oil = (lamp[0].get('values.oil') or 0) if lamp else 0
    shades = [e for e in ents if 'shade' in (e.get('tags') or [])]
    cask = [e for e in ents if 'cask' in (e.get('tags') or []) and -20 < e['x'] < 660]
    if frame % 600 < 15: print(frame, json.dumps(v), 'oil', oil, 'shades', len(shades), file=log)
    if shots < 4 and frame > 600 + shots*700:
        send({"operation":"observe","variables":["time","lives","wave","score"]}); shots += 1
    inputs = []
    if policy == 'smart' and oil >= 5 and len(shades) >= 4:
        inputs = [{"frame":frame,"type":"tap","x":600,"y":195}]; flares += 1
    elif policy == 'smart' and cask and oil <= 3:
        c = cask[0]; inputs = [{"frame":frame,"type":"tap","x":c['x']+c['width']/2+8,"y":c['y']+c['height']/2}]; casks += 1
    elif shades and oil > 0:
        if policy == 'smart':
            # threat first: the one closest to the lamp, weighting brutes
            s = min(shades, key=lambda e: e['y'] - (150 if e.get('definition') == 'brute' and e['y'] < 700 else 0))
        else:
            s = min(shades, key=lambda e: e['y'])
        inputs = [{"frame":frame,"type":"tap","x":s['x']+s['width']/2,"y":s['y']+s['height']/2}]; taps += 1
    adv(18, inputs)
print('taps', taps, 'flares', flares, 'casks', casks, file=log)
send({"operation":"observe","variables":["time","lives","wave","score"]})
send({"operation":"close"})
