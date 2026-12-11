# Writes Playtest Lab operation lines (input schedule) for one policy. It never touches the game file.
# The ./bz wrapper reads all of stdin before the lab starts, so inputs are scheduled ahead (no live decisions).
import json, sys
policy = sys.argv[1]; runs = int(sys.argv[2]) if len(sys.argv) > 2 else 2
L0 = 33  # frame the level starts after the Play tap at frame 24
def ops_for_run(first):
    ops = []
    inputs = [] if not first else []
    taps = [{"frame":24,"type":"tap","x":360,"y":760}]
    end = L0 + 60*64
    if policy != 'idle':
        f = L0 + 60
        i = 0
        while f < end:
            # a defender taps shades as they come up the rock, just under the lamp; alternating a little left/right
            x = [360, 330, 390, 360, 300, 420][i % 6]; y = [400, 360, 430, 470, 380, 380][i % 6]
            taps.append({"frame":f,"type":"tap","x":x,"y":y}); f += 15; i += 1
    if policy in ('flare','full'):
        for t in range(8, 62, 4):
            taps.append({"frame":L0+60*t+7,"type":"tap","x":600,"y":195})
    if policy == 'full':
        for k in range(1, 7):
            for dt in (2.5, 2.7, 2.9):
                taps.append({"frame":int(L0+60*(9*k+dt))+3,"type":"tap","x":300,"y":832})
    taps.sort(key=lambda e: e["frame"])
    # keep at most one input per frame
    seen=set(); taps=[t for t in taps if not (t["frame"] in seen or seen.add(t["frame"]))]
    pos = 0
    def adv_to(fr):
        nonlocal pos
        batch=[]; 
        while chunk_inputs and chunk_inputs[0]["frame"] < fr: batch.append(chunk_inputs.pop(0))
        return batch
    chunk_inputs = taps[:]
    cur = 0
    obs_frames = [L0+60*t for t in (2, 14, 29, 44, 58)] + [L0+60*70]
    for k, of in enumerate(obs_frames):
        while cur < of:
            nxt = min(of, cur+1800)
            ins = [t for t in chunk_inputs if cur <= t["frame"] < nxt]
            ops.append({"operation":"advance","frames":nxt-cur,"inputs":ins}); cur = nxt
        mode = "screenshot" if k in (1, 3) else "state"
        o = {"operation":"observe","mode":mode,"variables":["time","lives","wave","score"],"tags":["lamp"],"fields":["values.oil"],"diagnostics":[]}
        if mode == "screenshot": o = {"operation":"observe","variables":["time","lives","wave","score"]}
        if k == len(obs_frames)-1:
            o = {"operation":"observe","mode":"state","variables":["time","lives","wave","score"],"diagnostics":["rules"],"ruleIds":["cask-tap","flare","rule-tc7ccz","oil-cap","rule-grtejb","rule-q9l2v8"]}
        ops.append(o)
    # retry from the ending screen with its own button
    ops.append({"operation":"advance","frames":40,"inputs":[{"frame":cur+5,"type":"tap","x":360,"y":790}]})
    ops.append({"operation":"advance","frames":60})
    ops.append({"operation":"observe","mode":"state","variables":["time","lives","wave","score"],"diagnostics":[]})
    return ops
out = []
for r in range(runs):
    if r: out.append({"operation":"restart"})
    out += ops_for_run(r == 0)
out.append({"operation":"close"})
for o in out: print(json.dumps(o))
