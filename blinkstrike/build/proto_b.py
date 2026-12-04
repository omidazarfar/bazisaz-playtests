import sys; sys.path.insert(0, '/home/user/work/build')
from bz import *
P = '/home/user/work/proto-b.json'
d = load(P)
d['meta']['name'] = 'Close Call (prototype B)'
d['variables'] = [var('score'), var('lives', 3), var('hurt'), var('graze'), var('charge'), var('wave', 1), var('spin'), var('best', 0, True)]
s = d['scenes'][0]
s.update({"gravity": 0, "sky": "dusk", "vignette": True, "music": "music:orbit"})
NEED = 10
s['objects'] = [
  obj('ship', 325, 980, 70, 70, {"kind": "image", "asset": "art-space-ship"}, ["ship", "بازیکن"],
      [{"type": "body", "gravity": False, "solidTag": "", "bounce": 0, "edges": "stop", "oneWay": False},
       {"type": "steer", "speed": 430, "control": "stick", "upTag": "", "downTag": "", "leftTag": "", "rightTag": "", "face": False, "ease": 0.06}],
      hitboxInset=24, glow="#7fe8ff"),
  obj('aura', 290, 945, 140, 140, {"kind": "ellipse", "color": "#7fe8ff", "outline": "#7fe8ff"}, ["aura"],
      [{"type": "attach", "targetTag": "ship", "offsetX": 0, "offsetY": 0}], opacity=0.08),
  obj('a1', 120, 200, 100, 70, {"kind": "rect", "color": "#000"}, ["anchor"], visible=False),
  obj('a2', 500, 200, 100, 70, {"kind": "rect", "color": "#000"}, ["anchor"], visible=False),
  obj('a3', 310, 330, 100, 70, {"kind": "rect", "color": "#000"}, ["anchor"], visible=False),
  text('hud-score', 30, 40, "{score}", 56, align="left", outline="#000000"),
  text('hud-lives', 690, 40, "Lives {lives}", 40, align="right", outline="#000000"),
  obj('charge-bar', 160, 1210, 400, 22, {"kind": "bar", "variable": "charge", "max": NEED, "color": "#ffd54a", "back": "#1b2a3a"}, ["ui"], fixed=True),
  obj('burst-btn', 560, 1090, 140, 140, {"kind": "ellipse", "color": "#ffd54a", "outline": "#ffffff"}, ["burst"], fixed=True, visible=False, glow="#ffd54a",
      behaviors=[{"type": "pulse", "amount": 0.12, "seconds": 0.5}]),
  text('burst-word', 630, 1142, "BURST", 30, color="#3a2a00", tags=["burst"], visible=False),
]
def emitter(id, hp=2): return obj(id, 0, 0, 110, 70, {"kind": "image", "asset": "art-ufo"}, ["emitter", id],
    [{"type": "wave", "axis": "x", "distance": 80, "seconds": 3.0}], health=hp, healthBar=True, glow="#ff4d6d")
s['prefabs'] = [
  obj('bullet', 0, 0, 22, 22, {"kind": "ellipse", "color": "#ff4d6d"}, ["bullet"], [{"type": "lifetime", "seconds": 6}], glow="#ff4d6d", round=True),
  obj('bullet2', 0, 0, 18, 18, {"kind": "ellipse", "color": "#ffb347"}, ["bullet"], [{"type": "lifetime", "seconds": 6}], glow="#ffb347", round=True),
  emitter('em-ring'), emitter('em-aim'), emitter('em-spin', 3),
]
R = []
R.append(rule({"type": "eachEvery", "target": tag("em-ring"), "seconds": F("max(0.8, 1.3 - wave * 0.1)")}, [
  {"type": "shoot", "from": "first", "prefab": "bullet", "pattern": "ring", "count": F("min(22, 10 + wave)"), "direction": {"random": [0, 30]}, "spread": 0, "speed": 190},
  {"type": "playSound", "sound": "laser", "volume": 20}], group="Patterns"))
R.append(rule({"type": "eachEvery", "target": tag("em-aim"), "seconds": 1.6}, [
  {"type": "shoot", "from": "first", "prefab": "bullet2", "pattern": "aimed", "count": 3, "direction": 90, "spread": 30, "speed": 300, "aimTag": "ship"}], group="Patterns"))
R.append(rule({"type": "eachEvery", "target": tag("em-spin"), "seconds": 0.12}, [setv("spin", "add", 17),
  {"type": "shoot", "from": "first", "prefab": "bullet", "pattern": "spread", "count": 2, "direction": F("spin % 360"), "spread": 180, "speed": 210}], group="Patterns"))
R.append(rule({"type": "near", "a": tag("ship"), "b": tag("bullet"), "distance": 64}, [
  setv("graze", "add", 1), setv("score", "add", F("5 * wave")), setv("charge", "set", F(f"min({NEED}, charge + 1)")),
  {"type": "playSound", "sound": "tick", "volume": 35}, {"type": "flash", "target": oid("aura"), "color": "#ffffff", "seconds": 0.1}],
  cond("hurt", "==", 0), group="Graze", note="A bullet skimming past charges the burst"))
R.append(rule({"type": "variable", "name": "charge", "op": ">=", "value": NEED}, [{"type": "show", "target": tag("burst")},
  {"type": "effect", "target": tag("burst"), "kind": "pop", "seconds": 0.3}, {"type": "playSound", "sound": "powerup"}], group="Graze"))
R.append(rule({"type": "tapObject", "target": tag("burst"), "key": "Space"}, [setv("charge", "set", 0), {"type": "hide", "target": tag("burst")},
  {"type": "shockwave", "at": oid("ship"), "size": 1400}, {"type": "feedback", "event": "attack", "target": oid("ship"), "strength": 1.5},
  {"type": "burst", "target": tag("bullet"), "color": "#ffd54a", "count": 3}, {"type": "destroy", "target": tag("bullet")},
  {"type": "damage", "target": tag("emitter"), "amount": 1}, {"type": "flash", "target": tag("emitter"), "color": "#ffffff", "seconds": 0.2}],
  cond("charge", ">=", NEED), group="Graze"))
R.append(rule({"type": "dead", "target": tag("emitter")}, [{"type": "feedback", "event": "destroy", "target": "first", "color": "#ff4d6d"},
  setv("score", "add", F("100 * wave")), {"type": "floatText", "target": "first", "text": "+{wave}00", "color": "#ffd54a", "size": 44},
  {"type": "destroy", "target": "first"}], group="Waves"))
R.append(rule({"type": "noneLeft", "target": tag("emitter")}, [setv("wave", "add", 1), {"type": "wait", "seconds": 1.2}, {"type": "send", "name": "wave"}], group="Waves"))
sp = lambda p, a: {"type": "spawn", "prefab": p, "at": oid(a)}
R.append(rule({"type": "message", "name": "wave"}, [{"type": "floatText", "target": oid("a3"), "text": "WAVE {wave}", "color": "#ffffff", "size": 60}], sub=[
  subr([sp("em-ring", "a3")], cond("wave", "==", 1)),
  subr([sp("em-aim", "a1"), sp("em-aim", "a2")], cond("wave", "==", 2)),
  subr([sp("em-spin", "a3")], cond("wave", "==", 3)),
  subr([sp("em-ring", "a1"), sp("em-aim", "a2")], cond("wave", "==", 4)),
  subr([sp("em-spin", "a1"), sp("em-ring", "a2")], cond("wave", ">=", 5)),
  subr([sp("em-aim", "a3")], cond("wave", ">=", 6)),
  ], group="Waves"))
R.append(rule({"type": "start"}, [setv("hurt", "set", 0), {"type": "wait", "seconds": 0.5}, {"type": "send", "name": "wave"}], group="Waves"))
R.append(rule({"type": "touch", "a": tag("ship"), "b": tag("bullet")}, [setv("hurt", "set", 1), setv("lives", "subtract", 1),
  {"type": "feedback", "event": "damage", "target": oid("ship")}, {"type": "destroy", "target": "second"},
  {"type": "wait", "seconds": 1.5}, setv("hurt", "set", 0)], cond("hurt", "==", 0), group="Lives"))
R.append(rule({"type": "variable", "name": "lives", "op": "<=", "value": 0}, [setv("best", "max", F("score")), {"type": "playSound", "sound": "lose"},
  {"type": "wait", "seconds": 1.2}, {"type": "resetVariables"}, {"type": "restartScene"}], group="Lives"))
s['rules'] = R
save(d, P); print('ok', len(R))
