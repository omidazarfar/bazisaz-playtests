"""Builds blinkstrike.json from base.json (blank + minimal style + library pictures + official pause-menu part).
Only declarative Bazisaz data is written."""
import sys, copy; sys.path.insert(0, '/home/user/work/build')
from bz import *
BASE, OUT = '/home/user/work/base.json', '/home/user/work/blinkstrike.json'
d = load(BASE)
pause_scene = d['scenes'][0]
d['meta'].update({"name": "Blinkstrike", "feedback": "arcade", "background": "#1b2440"})
d['app']['appId'] = 'com.bazisaz.blinkstrike'
SKY = "dawn"
V = lambda n, i=0, s=False: var(n, i, s)
d['variables'] = [V('score'), V('lives', 3), V('hurt'), V('combo'), V('comboT'), V('mult', 1), V('charge', 3), V('wave', 1),
  V('gone'), V('need', 10), V('cap', 4), V('spawned'), V('roll'), V('picked'), V('gain'), V('hx', 328), V('hy', 600), V('foes'), V('pend'),
  V('inter', 1), V('hitThisWave'), V('isElite'), V('bonus'), V('maxCombo'), V('newBest'), V('kills'), V('done'), V('menu'),
  V('best', 0, True), V('bestWave', 0, True), V('bestCombo', 0, True), V('startWave', 1, True), V('sound', 1, True)]
HERO = 72
KINDS = ["drifter", "spiker", "gunner", "bomb", "brute", "elite"]
d['customBehaviors'] = [
 {"id": "blinkTo", "name": "پرش به نقطه", "about": "Blinks the hero to this marker, then removes the marker.", "settings": [],
  "rules": [rule({"type": "start"}, [
     {"type": "glide", "target": tag("hero"), "x": F(f"self.x + self.width/2 - {HERO//2}"), "y": F(f"self.y + self.height/2 - {HERO//2}"),
      "seconds": 0.09, "ease": "out"}, {"type": "destroy", "target": {"by": "self"}}], id="cb-blink")]},
 {"id": "portal", "name": "دروازه", "about": "After a short warning, makes the enemy of its kind here.",
  "settings": [{"name": "kind", "initial": 1}],
  "rules": [rule({"type": "start"}, [{"type": "effect", "target": {"by": "self"}, "kind": "grow", "seconds": 0.3},
     {"type": "playSound", "sound": "puff", "volume": 25}, {"type": "wait", "seconds": 0.7}],
     sub=[subr([{"type": "spawn", "prefab": k, "at": {"by": "self"}}], cond("kind", "==", i + 1, of={"by": "self"})) for i, k in enumerate(KINDS)]
       + [subr([{"type": "destroy", "target": {"by": "self"}}])], id="cb-portal")]},
 {"id": "warden", "name": "سپر غول", "about": "Gives the Warden its red ward.", "settings": [],
  "rules": [rule({"type": "start"}, [{"type": "spawn", "prefab": "ward", "at": {"by": "self"}}], id="cb-warden")]},
 {"id": "hunger", "name": "سرعت موج", "about": "Enemies get faster in later waves.", "settings": [],
  "rules": [rule({"type": "start"}, [{"type": "setBehavior", "target": {"by": "self"}, "behavior": "chase", "setting": "speed",
     "op": "multiply", "amount": F("min(1.7, 1 + (wave - 1) * 0.06)")}], id="cb-hunger")]},
]
body = {"type": "body", "gravity": False, "solidTag": "", "bounce": 0, "edges": "none", "oneWay": False}
def chase(speed, **kw): return dict({"type": "chase", "targetTag": "hero", "speed": speed, "spread": 80}, **kw)
hunger = {"type": "custom", "behavior": "hunger"}
def img(a, **kw): return dict({"kind": "image", "asset": "art-" + a}, **kw)

# ---------------------------------------------------------------- ARENA
A = {"id": "arena", "name": "Arena", "width": 720, "height": 1280, "background": None, "music": "music:tense", "gravity": 0,
     "sky": SKY, "vignette": True, "objects": [], "prefabs": [], "rules": []}
O = A['objects']
O += [
  obj('anchor', 0, 0, 90, 90, {"kind": "rect", "color": "#000000"}, ["anchor"], visible=False, name="Spawn point"),
  obj('hero', 324, 700, HERO, HERO, img("star"), ["hero", "بازیکن"],
      [dict(body, edges="stop", friction=0.9), {"type": "trail", "color": "#ffe27a", "size": 30, "rate": 45},
       {"type": "rotate", "speed": 90}, {"type": "blink", "seconds": 0.2, "onlyIn": [1]}],
      glow="#ffd54a", values={"dash": 0, "state": 0}, round=True, z=5, name="Hero (star)"),
  obj('charge-bar', 324, 790, 72, 12, {"kind": "bar", "variable": "charge", "max": 3, "color": "#ffe27a", "back": "#24324f"}, ["ui"],
      [{"type": "attach", "targetTag": "hero", "offsetX": 0, "offsetY": 54}], z=6, name="Blink charges (under the hero)"),
  # HUD
  text('hud-score', 28, 26, "{score}", 58, align="left", outline="#101629", name="Score"),
  text('hud-wave', 360, 22, "WAVE {wave}", 30, outline="#101629", name="Wave label"),
  obj('hud-progress', 230, 62, 260, 16, {"kind": "bar", "variable": "gone", "max": 10, "maxVariable": "need", "color": "#ffffff", "back": "#24324f"},
      ["ui"], fixed=True, name="Wave progress"),
  *[obj(f'heart-{i}', 28 + i * 50, 102, 44, 40, img("heart"), ["heart"], fixed=True, name=f"Heart {i+1}") for i in range(3)],
  text('hud-mult', 360, 96, "x{mult}", 64, color="#ffd54a", outline="#4a2a00", tags=["combo-ui"], visible=False, name="Multiplier"),
  obj('hud-combo', 290, 172, 140, 10, {"kind": "bar", "variable": "comboT", "max": 1.8, "color": "#ffd54a", "back": "#24324f"}, ["combo-ui"],
      fixed=True, visible=False, name="Combo timer"),
  text('banner', 360, 470, "WAVE {wave}", 92, outline="#101629", tags=["banner"], visible=False, name="Wave banner"),
  text('banner-sub', 360, 590, "", 36, color="#ffe27a", outline="#101629", tags=["banner"], visible=False, name="Wave banner line"),
  text('banner-bonus', 360, 650, "", 34, color="#ffffff", outline="#101629", tags=["banner"], visible=False, name="Wave bonus line"),
]
# pause menu (official part), plus a Menu button in the same style
for o in pause_scene['objects']:
    o = copy.deepcopy(o)
    if o['id'] == 'obj-1xdcug': o.update({"x": 610, "y": 24, "width": 86, "height": 86, "anchor": "top-right"})
    O.append(o)
res = next(o for o in pause_scene['objects'] if o['id'] == 'obj-76kmy2')
resw = next(o for o in pause_scene['objects'] if o['id'] == 'obj-29doqr')
m = copy.deepcopy(res); m.update({"id": "pause-menu-btn", "name": "Menu button", "y": 805})
mw = copy.deepcopy(resw); mw.update({"id": "pause-menu-word", "name": "Menu word", "y": 830}); mw['visual']['text'] = "Menu"
O += [m, mw]
pause_rules = copy.deepcopy(pause_scene['rules'])
for r in pause_rules:
    if r['when'].get('target', {}).get('id') == 'obj-1xdcug': r['when']['key'] = 'KeyP'; r['then'].insert(0, setv("menu", "set", 1))
    if r['when'].get('target', {}).get('id') == 'obj-ymej80':
        r['when']['key'] = 'Escape'; r['then'] += [{"type": "wait", "seconds": 0.15}, setv("menu", "set", 0)]
    if r['when'].get('target', {}).get('id') == 'obj-76kmy2':
        r['then'] = [{"type": "playSound", "sound": "click"}, {"type": "resume"}, {"type": "resetVariables"},
                     setv("wave", "set", F("startWave")), {"type": "goToScene", "scene": "arena"}]
pause_rules.append(rule({"type": "tapObject", "target": oid("pause-menu-btn")}, [{"type": "playSound", "sound": "click"}, {"type": "resume"},
    {"type": "goToScene", "scene": "title"}], group="منوی مکث کامل", id="pause-to-menu"))

P = A['prefabs']
P += [obj('portal-' + k, 0, 0, 96 if k != "elite" else 200, 96 if k != "elite" else 200,
          {"kind": "ellipse", "color": "#1b2440", "outline": "#ff4d6d"}, ["portal"],
          [{"type": "custom", "behavior": "portal", "settings": {"kind": i + 1}}, {"type": "pulse", "amount": 0.25, "seconds": 0.25},
           {"type": "particles", "preset": "portal", "color": "#ff4d6d", "rate": 30, "size": 10, "speed": 1.2}], glow="#ff4d6d", opacity=0.75,
          name=f"Portal: {k}") for i, k in enumerate(KINDS)]
P += [
  obj('mark', 0, 0, 10, 10, {"kind": "ellipse", "color": "#ffe27a"}, ["mark"], [{"type": "custom", "behavior": "blinkTo"}], name="Blink marker"),
  obj('drifter', 0, 0, 126, 68, img("bat", fps=8), ["foe", "drifter"], [body, chase(100), hunger], health=1, values={"pts": 10}, name="Drifter (bat)"),
  obj('spiker', 0, 0, 104, 76, img("slime"), ["foe", "spiker"], [body, chase(80), hunger], health=1, values={"pts": 15, "spiky": 0, "ph": 0}, name="Spiker"),
  obj('gunner', 0, 0, 128, 82, img("ufo"), ["foe", "gunner"], [body, chase(90, onlyIn=[0]), hunger], health=1, values={"pts": 20, "state": 0}, name="Gunner (ufo)"),
  obj('orb', 0, 0, 30, 30, {"kind": "ellipse", "color": "#ffe0e6"}, ["orb"], [{"type": "lifetime", "seconds": 6}], glow="#ff2d55", round=True, name="Enemy shot"),
  obj('bomb', 0, 0, 84, 92, img("bomb"), ["foe", "bomb"], [body, chase(60), hunger,
      {"type": "particles", "preset": "sparks", "color": "#ffb347", "rate": 14, "size": 6, "speed": 1}], health=1, values={"pts": 15}, glow="#ff9f1c", name="Bomb"),
  obj('boom', 0, 0, 360, 360, {"kind": "ellipse", "color": "#ffb347"}, ["boom"], [{"type": "lifetime", "seconds": 0.25}], opacity=0.35, round=True, name="Bomb blast"),
  obj('brute', 0, 0, 124, 124, img("alien"), ["foe", "brute"], [dict(body, friction=0.6), chase(65), hunger], health=3, healthBar=True, values={"pts": 40}, name="Brute"),
  obj('ward', 0, 0, 280, 280, {"kind": "ellipse", "color": "#ff2d55", "outline": "#ff2d55"}, ["ward"],
      [{"type": "attach", "targetTag": "elite", "offsetX": -35, "offsetY": -35}, {"type": "pulse", "amount": 0.06, "seconds": 0.5}], opacity=0.28, glow="#ff2d55", z=1,
      name="Warden's ward (shown while it cannot be hit)"),
  obj('elite', 0, 0, 210, 210, img("skeleton"), ["foe", "elite"], [dict(body, friction=0.8), chase(45), {"type": "custom", "behavior": "warden"}], z=2, health=8, healthBar=True,
      values={"pts": 50, "spiky": 1, "ph": 0, "elite": 1}, name="Elite: the Warden"),
]
R = []
G = lambda n: n
# ---- blink
hv = lambda name, op, n: {"type": "setValue", "target": tag("hero"), "name": name, "op": op, "amount": n}
ok_blink = cond("charge", ">=", 1)
menu_closed = [cond("menu", "==", 0)]
no_charge = [{"type": "playSound", "sound": "knock", "volume": 40}, {"type": "flash", "target": oid("charge-bar"), "color": "#ff2d55", "seconds": 0.2}]
blink_fx = [{"type": "feedback", "event": "dash", "target": tag("hero")}, {"type": "playSound", "sound": "whoosh", "volume": 55}]
R.append(rule({"type": "tap"}, [setv("charge", "subtract", 1), hv("dash", "add", 1), *blink_fx, {"type": "spawn", "prefab": "mark", "at": "tap"},
   {"type": "wait", "seconds": 0.2}, hv("dash", "subtract", 1)], ok_blink, also=menu_closed, otherwise=no_charge, group="Blink", note="Tap anywhere: blink there; whatever you pass through is struck", id="blink-tap"))
R.append(rule({"type": "tapObject", "target": tag("foe")}, [setv("charge", "subtract", 1), hv("dash", "add", 1), *blink_fx,
   {"type": "glide", "target": tag("hero"), "x": F(f"first.x + first.width/2 - {HERO//2}"), "y": F(f"first.y + first.height/2 - {HERO//2}"), "seconds": 0.09, "ease": "out"},
   {"type": "wait", "seconds": 0.2}, hv("dash", "subtract", 1)], ok_blink, also=menu_closed, otherwise=no_charge, group="Blink", note="Tap a monster: blink straight into it", id="blink-foe"))
R.append(rule({"type": "every", "seconds": 0.85}, [setv("charge", "add", 1)], cond("charge", "<", 3), group="Blink", note="Blinks come back slowly by themselves", id="blink-regen"))
R.append(rule({"type": "eachEvery", "target": tag("hero"), "seconds": 0.1}, [setv("hx", "set", F("first.x")), setv("hy", "set", F("first.y"))], group="Blink", id="hero-pos"))
# ---- strike
strike_hit = [{"type": "flash", "target": "second", "color": "#ffffff", "seconds": 0.08}, setv("charge", "set", F("min(3, charge + 1)"))]
bounce_hero = {"type": "glide", "target": tag("hero"), "x": F(f"second.x + second.width/2 - {HERO//2}"),
               "y": F("min(1160, second.y + second.height + 170)"), "seconds": 0.2, "ease": "out"}
R.append(rule({"type": "touch", "a": tag("hero"), "b": tag("foe")}, [], cond("dash", ">", 0, of=tag("hero")),
   otherwise=[{"type": "send", "name": "touched"}],
   sub=[subr([{"type": "send", "name": "touched"}], cond("spiky", "==", 1, of="second")),
        subr(strike_hit + [{"type": "damage", "target": "second", "amount": 1}, bounce_hero, {"type": "feedback", "event": "hit", "target": "second", "color": "#ffffff"}],
             cond("spiky", "==", 0, of="second"), also=[cond("elite", "==", 1, of="second")]),
        subr(strike_hit + [{"type": "damage", "target": "second", "amount": 1, "push": 650}],
             cond("spiky", "==", 0, of="second"), also=[cond("elite", "==", 0, of="second")])],
   group="Strike", note="Blinking into a monster strikes it (not when spiked); standing still, it hurts you", id="strike"))
R.append(rule({"type": "message", "name": "touched"}, [], cond("elite", "==", 1, of="second"), otherwise=[{"type": "send", "name": "hurt"},
   {"type": "burst", "target": "second", "color": "#ff2d55", "count": 14}, {"type": "destroy", "target": "second"}, {"type": "call", "name": "countGone"}], sub=[
   subr([{"type": "send", "name": "hurt"}, bounce_hero])], group="Strike", note="What touched you: the Warden stays, anything else breaks", id="touched"))
R.append(rule({"type": "touch", "a": tag("hero"), "b": tag("orb")}, [{"type": "send", "name": "hurt"}, {"type": "burst", "target": "second", "color": "#ff2d55", "count": 10},
   {"type": "destroy", "target": "second"}], group="Strike", note="Shots hurt, even mid-blink", id="orb-hit"))
R.append(rule({"type": "touch", "a": tag("boom"), "b": tag("foe")}, [{"type": "damage", "target": "second", "amount": 9}], cond("elite", "==", 0, of="second"),
   group="Strike", note="A bomb's blast kills what is near", id="boom-kill"))
R.append(rule({"type": "dead", "target": tag("bomb")}, [{"type": "spawn", "prefab": "boom", "at": "first"}, {"type": "shockwave", "at": "first", "size": 520},
   {"type": "playSound", "sound": "boom", "volume": 70}, {"type": "zoomPunch", "amount": 1.06, "seconds": 0.3}], group="Strike", id="bomb-dead"))
R.append(rule({"type": "dead", "target": tag("foe")}, [
   setv("combo", "add", 1), setv("kills", "add", 1), setv("comboT", "set", 1.8), setv("mult", "set", F("min(8, 1 + floor(combo / 4))")),
   setv("gain", "set", F("first.pts * mult")), setv("score", "add", F("gain")), setv("maxCombo", "max", F("combo")),
   {"type": "feedback", "event": "destroy", "target": "first", "color": "#ffe27a"}, {"type": "playSound", "sound": "slash", "volume": 45},
   {"type": "floatText", "target": "first", "text": "+{gain}", "color": "#ffe27a", "size": 42},
   {"type": "hide", "target": "first"}, {"type": "wait", "seconds": 0.05}, {"type": "destroy", "target": "first"}],
   sub=[subr([setv("gone", "add", 1)], cond("isElite", "==", 0))],
   group="Strike", note="A kill: points x multiplier", id="kill"))
R.append(rule({"type": "dead", "target": tag("elite")}, [setv("gone", "set", F("need")), {"type": "shockwave", "at": "first", "size": 1200},
   {"type": "slowMotion", "amount": 0.3, "seconds": 1.0}, {"type": "feedback", "event": "victory", "target": "first", "strength": 1.5},
   {"type": "destroy", "target": tag("orb")}, {"type": "destroy", "target": tag("ward")}, {"type": "achieve", "name": "Warden Breaker"}],
   sub=[subr([setv("lives", "add", 1), {"type": "floatText", "target": tag("hero"), "text": "+1 HEART", "color": "#ff8fa3", "size": 46}], cond("lives", "<", 3), also=[cond("lives", ">", 0)])],
   group="Elite", note="The Warden falls: clear the wave, give back a heart", id="elite-dead"))
# ---- combo
R.append(rule({"type": "every", "seconds": 0.1}, [setv("comboT", "set", F("max(0, comboT - 0.1)"))], cond("comboT", ">", 0), group="Combo", id="combo-tick"))
R.append(rule({"type": "variable", "name": "comboT", "op": "<=", "value": 0}, [setv("combo", "set", 0), setv("mult", "set", 1)], group="Combo", id="combo-end"))
R.append(rule({"type": "variable", "name": "mult", "op": ">=", "value": 2}, [{"type": "show", "target": tag("combo-ui")}, {"type": "effect", "target": oid("hud-mult"), "kind": "pop", "seconds": 0.25}], group="Combo", id="combo-show"))
R.append(rule({"type": "variable", "name": "mult", "op": "<", "value": 2}, [{"type": "hide", "target": tag("combo-ui")}], group="Combo", id="combo-hide"))
for n in (3, 4, 5, 6, 7, 8):
    R.append(rule({"type": "variable", "name": "mult", "op": ">=", "value": n}, [{"type": "effect", "target": oid("hud-mult"), "kind": "pop", "seconds": 0.25}], group="Combo", id=f"mult-pop-{n}"))
for n, ach in ((10, "Combo 10"), (25, "Combo 25"), (50, "Combo 50")):
    R.append(rule({"type": "variable", "name": "combo", "op": ">=", "value": n}, [{"type": "floatText", "target": tag("hero"), "text": f"COMBO {n}!", "color": "#ffd54a", "size": 52},
      {"type": "playSound", "sound": "powerup"}, {"type": "zoomPunch", "amount": 1.05, "seconds": 0.3}, {"type": "achieve", "name": ach}], group="Combo", id=f"combo-{n}"))
# ---- hurt & lives
R.append(rule({"type": "message", "name": "hurt"}, [setv("hurt", "set", 1), setv("lives", "subtract", 1), setv("hitThisWave", "set", 1),
   setv("combo", "set", 0), setv("comboT", "set", 0), setv("mult", "set", 1), hv("state", "set", 1),
   {"type": "feedback", "event": "damage", "target": tag("hero")}, {"type": "vibrate", "ms": 120},
   {"type": "wait", "seconds": 1.3}, setv("hurt", "set", 0), hv("state", "set", 0)],
   cond("hurt", "==", 0), also=[cond("inter", "==", 0)], group="Lives", note="One hit: a heart, the combo; then 1.3 s safe", id="hurt"))
for i in range(3):
    R.append(rule({"type": "variable", "name": "lives", "op": "<", "value": i + 1}, [{"type": "effect", "target": oid(f"heart-{i}"), "kind": "pop", "seconds": 0.3},
       {"type": "setOpacity", "target": oid(f"heart-{i}"), "opacity": 0.2}], group="Lives", note="A lost heart stays, faded", id=f"heart-off-{i}"))
    R.append(rule({"type": "variable", "name": "lives", "op": ">=", "value": i + 1}, [{"type": "setOpacity", "target": oid(f"heart-{i}"), "opacity": 1},
       {"type": "effect", "target": oid(f"heart-{i}"), "kind": "pop", "seconds": 0.3}], group="Lives", id=f"heart-on-{i}"))
R.append(rule({"type": "variable", "name": "lives", "op": "<=", "value": 0}, [setv("inter", "set", 1), {"type": "slowMotion", "amount": 0.3, "seconds": 0.8},
   {"type": "feedback", "event": "death", "target": tag("hero")}, {"type": "effect", "target": tag("hero"), "kind": "dissolve", "seconds": 0.6},
   {"type": "playMusic", "music": ""}, {"type": "playSound", "sound": "lose"},
   {"type": "wait", "seconds": 1.4},
   setv("newBest", "set", F("score > best")), setv("best", "max", F("score")), setv("bestWave", "max", F("wave")), setv("bestCombo", "max", F("maxCombo")),
   {"type": "recordScore", "variable": "score"}, {"type": "goToScene", "scene": "over"}], group="Lives", id="game-over"))
# ---- spikers
R.append(rule({"type": "eachEvery", "target": tag("spiker"), "seconds": 0.45},
   [{"type": "setValue", "target": "first", "name": "ph", "op": "set", "amount": F("(first.ph + 1) % 6")}],
   sub=[subr([{"type": "flash", "target": "first", "color": "#ff2d55", "seconds": 0.4}, {"type": "playSound", "sound": "tick", "volume": 30}], cond("ph", "==", 3, of="first")),
        subr([{"type": "setImage", "target": "first", "asset": "art-spikeball"}, {"type": "resize", "target": "first", "width": 100, "height": 100},
              {"type": "setValue", "target": "first", "name": "spiky", "op": "set", "amount": 1},
              {"type": "setEffect", "place": "object", "target": "first", "kind": "glow", "setting": "strength", "amount": 3, "color": "#ff2d55"},
              {"type": "effect", "target": "first", "kind": "pop", "seconds": 0.2}], cond("ph", "==", 4, of="first")),
        subr([{"type": "setImage", "target": "first", "asset": "art-slime"}, {"type": "resize", "target": "first", "width": 104, "height": 76},
              {"type": "setValue", "target": "first", "name": "spiky", "op": "set", "amount": 0},
              {"type": "setEffect", "place": "object", "target": "first", "kind": "glow", "setting": "strength", "amount": 0, "color": "#ff2d55"}], cond("ph", "==", 0, of="first"))],
   group="Spikers", note="Soft 1.35 s, a red warning flash, then spiked 0.9 s", id="spiker-cycle"))
# ---- gunners
R.append(rule({"type": "near", "a": tag("gunner"), "b": tag("hero"), "distance": 440}, [{"type": "setValue", "target": "first", "name": "state", "op": "set", "amount": 1}], group="Gunners", id="gunner-stop"))
R.append(rule({"type": "near", "a": tag("gunner"), "b": tag("hero"), "distance": 440, "leave": True}, [{"type": "setValue", "target": "first", "name": "state", "op": "set", "amount": 0}], group="Gunners", id="gunner-go"))
R.append(rule({"type": "eachEvery", "target": tag("gunner"), "seconds": F("max(1.4, 2.3 - wave * 0.05)")}, [
   {"type": "flash", "target": "first", "color": "#ff2d55", "seconds": 0.45}, {"type": "playSound", "sound": "tick", "volume": 35}, {"type": "wait", "seconds": 0.45},
   {"type": "shoot", "from": "first", "prefab": "orb", "pattern": "aimed", "count": 1, "direction": 90, "spread": 0, "speed": F("min(380, 240 + wave * 10)"), "aimTag": "hero"},
   {"type": "playSound", "sound": "laser", "volume": 30}], cond("state", "==", 1, of="first"), group="Gunners", note="Flash, then a shot at the hero", id="gunner-fire"))
# ---- elite (the Warden)
R.append(rule({"type": "eachEvery", "target": tag("elite"), "seconds": 0.5},
   [{"type": "setValue", "target": "first", "name": "ph", "op": "set", "amount": F("(first.ph + 1) % 10")}],
   sub=[subr([{"type": "setValue", "target": "first", "name": "spiky", "op": "set", "amount": 1}, {"type": "setColor", "target": "first", "color": "#ff2d55"},
              {"type": "show", "target": tag("ward")}, {"type": "effect", "target": tag("ward"), "kind": "grow", "seconds": 0.25},
              {"type": "effect", "target": "first", "kind": "pop", "seconds": 0.25}, {"type": "playSound", "sound": "clang", "volume": 50}], cond("ph", "==", 0, of="first")),
        subr([{"type": "shoot", "from": "first", "prefab": "orb", "pattern": "ring", "count": F("min(14, 4 + floor(wave * 0.6))"), "direction": {"random": [0, 40]}, "spread": 0, "speed": 180},
              {"type": "playSound", "sound": "laser", "volume": 40}], cond("ph", "==", 2, of="first")),
        subr([{"type": "shoot", "from": "first", "prefab": "orb", "pattern": "spread", "count": 3, "direction": 90, "spread": 40, "speed": 260},
              {"type": "playSound", "sound": "laser", "volume": 40}], cond("ph", "==", 4, of="first")),
        subr([{"type": "flash", "target": "first", "color": "#ffffff", "seconds": 0.4}], cond("ph", "==", 5, of="first")),
        subr([{"type": "setValue", "target": "first", "name": "spiky", "op": "set", "amount": 0}, {"type": "setColor", "target": "first", "color": "#ffffff"},
              {"type": "hide", "target": tag("ward")},
              {"type": "floatText", "target": "first", "text": "OPEN!", "color": "#ffe27a", "size": 48}, {"type": "playSound", "sound": "powerup", "volume": 40}],
             cond("ph", "==", 6, of="first"))],
   group="Elite", note="Red and shooting 3 s, then open 2 s", id="elite-cycle"))
# ---- waves
banner_lines = [
  (1, "Tap a monster to blink through it"), (2, "SPIKERS: strike them soft, never spiked"), (3, "GUNNERS: their shots hurt mid-blink"),
  (4, "BOMBS: blast them near a crowd"), (5, "THE WARDEN: strike only when it opens"), (6, "BRUTES: three hits each")]
sub_lines = [subr([{"type": "setText", "target": oid("banner-sub"), "text": t}], cond("wave", "==", w)) for w, t in banner_lines]
sub_lines.append(subr([{"type": "setText", "target": oid("banner-sub"), "text": "Faster. Hungrier."}], cond("wave", ">", 6), also=[cond("isElite", "==", 0)]))
sub_lines.append(subr([{"type": "setText", "target": oid("banner-sub"), "text": "THE WARDEN RETURNS"}], cond("wave", ">", 6), also=[cond("isElite", "==", 1)]))
R.append(rule({"type": "called", "name": "beginWave"}, [
   setv("gone", "set", 0), setv("spawned", "set", 0), setv("done", "set", 0), setv("hitThisWave", "set", 0), setv("inter", "set", 1),
   setv("isElite", "set", F("wave % 5 == 0")), setv("need", "set", F("(wave % 5 == 0) * 1 + (wave % 5 != 0) * min(40, 7 + 3 * wave)")),
   setv("cap", "set", F("(wave % 5 == 0) * (2 + floor(wave / 5)) + (wave % 5 != 0) * min(12, 3 + floor(wave * 1.3))")),
   {"type": "setText", "target": oid("banner"), "text": "WAVE {wave}"}, {"type": "setText", "target": oid("banner-bonus"), "text": ""}],
   sub=sub_lines + [subr([setv("lives", "add", 1), {"type": "floatText", "target": tag("hero"), "text": "+1 HEART", "color": "#ff8fa3", "size": 46}],
                          cond("isElite", "==", 1), also=[cond("lives", "<", 3)]), subr([
     {"type": "show", "target": tag("banner")}, {"type": "effect", "target": tag("banner"), "kind": "pop", "seconds": 0.35}, {"type": "playSound", "sound": "whoosh"},
     {"type": "wait", "seconds": 2.0}, {"type": "effect", "target": tag("banner"), "kind": "fadeOut", "seconds": 0.4}, {"type": "wait", "seconds": 0.4},
     {"type": "hide", "target": tag("banner")}, setv("inter", "set", 0), {"type": "send", "name": "intro"}])],
   group="Waves", note="Set up a wave: its goal, its size, its banner", id="begin-wave"))
anchor_far = {"type": "moveTo", "target": oid("anchor"), "x": F("(hx < 324) * random(hx + 256, 600) + (hx >= 324) * random(20, hx - 284)"), "y": F("random(280, 1040)")}
portal = lambda k: {"type": "spawn", "prefab": "portal-" + k, "at": oid("anchor")}
# the first monsters of a wave show its new idea at once
intro_k = {2: "spiker", 3: "gunner", 4: "bomb", 6: "brute"}
R.append(rule({"type": "message", "name": "intro"}, [], sub=[
   subr([anchor_far, portal(k), setv("spawned", "add", 1)], cond("wave", "==", w)) for w, k in intro_k.items()] + [
   subr([{"type": "moveTo", "target": oid("anchor"), "x": 255, "y": 300}, portal("elite"), {"type": "playMusic", "music": "music:dungeon"}], cond("isElite", "==", 1))],
   group="Waves", id="wave-intro"))
R.append(rule({"type": "every", "seconds": 0.2}, [setv("foes", "set", {"count": "foe"}), setv("pend", "set", {"count": "portal"}),
   setv("done", "set", F("(gone >= need) + (isElite == 0) * (spawned >= need) * (foes + pend == 0)"))], group="Waves", id="count"))
R.append(rule({"type": "called", "name": "countGone"}, [], cond("isElite", "==", 0), sub=[subr([setv("gone", "add", 1)])], group="Waves", note="A monster that broke on the hero still counts for the wave", id="count-gone"))
mix = [
  subr([portal("brute"), setv("picked", "set", 1)], cond("roll", "<=", 14), also=[cond("wave", ">=", 6)]),
  subr([portal("bomb"), setv("picked", "set", 1)], cond("roll", ">", 14), also=[cond("roll", "<=", 28), cond("wave", ">=", 4)]),
  subr([portal("gunner"), setv("picked", "set", 1)], cond("roll", ">", 28), also=[cond("roll", "<=", F("44 + (wave >= 8) * 8")), cond("wave", ">=", 3)]),
  subr([portal("spiker"), setv("picked", "set", 1)], cond("roll", ">", 52), also=[cond("roll", "<=", 80), cond("wave", ">=", 2)]),
  subr([portal("drifter")], cond("picked", "==", 0)),
]
R.append(rule({"type": "called", "name": "spawnOne"}, [anchor_far, setv("roll", "set", {"random": [1, 100]}), setv("picked", "set", 0), setv("spawned", "add", 1)],
   sub=mix, group="Waves", note="One monster, picked by the wave's mix, at a spot away from the hero", id="spawn-one"))
R.append(rule({"type": "every", "seconds": F("max(0.3, 0.85 - wave * 0.06)")},
   [{"type": "repeat", "times": F("max(1, min(1 + floor(wave / 3), cap - foes - pend, need - spawned))"), "into": "picked", "name": "spawnOne"}],
   cond("inter", "==", 0), also=[cond("isElite", "==", 0), cond("spawned", "<", F("need")), cond("foes", "<", F("cap - pend"))],
   group="Waves", note="Keep the arena full (in packs from wave 3) until the wave's goal has been spawned", id="director"))
R.append(rule({"type": "every", "seconds": 1.7}, [anchor_far, setv("roll", "set", {"random": [1, 100]}), setv("picked", "set", 0)],
   cond("inter", "==", 0), also=[cond("isElite", "==", 1), cond("foes", "<", F("cap - pend"))],
   sub=[subr([portal("spiker"), setv("picked", "set", 1)], cond("roll", "<=", 40)), subr([portal("drifter")], cond("picked", "==", 0))],
   group="Waves", note="The Warden's escort", id="director-elite"))
R.append(rule({"type": "every", "seconds": 0.2}, [setv("inter", "set", 1), {"type": "destroy", "target": tag("orb")},
   {"type": "burst", "target": tag("foe"), "color": "#ffe27a", "count": 12}, {"type": "destroy", "target": tag("foe")}, {"type": "destroy", "target": tag("portal")},
   setv("bonus", "set", F("50 * wave * (1 + (hitThisWave == 0))")), setv("score", "add", F("bonus")), setv("bestWave", "max", F("wave")),
   {"type": "slowMotion", "amount": 0.35, "seconds": 0.5}, {"type": "feedback", "event": "victory", "target": tag("hero")},
   {"type": "setText", "target": oid("banner"), "text": "WAVE {wave} CLEAR"}, {"type": "setText", "target": oid("banner-sub"), "text": "+{bonus}"},
   {"type": "show", "target": tag("banner")}, {"type": "effect", "target": tag("banner"), "kind": "pop", "seconds": 0.35}],
   cond("inter", "==", 0), also=[cond("done", ">=", 1)],
   sub=[subr([{"type": "setText", "target": oid("banner-bonus"), "text": "FLAWLESS x2"}, {"type": "achieve", "name": "Flawless Wave"}], cond("hitThisWave", "==", 0)),
        subr([{"type": "achieve", "name": "Wave 5"}], cond("wave", "==", 5)), subr([{"type": "achieve", "name": "Wave 10"}], cond("wave", "==", 10)),
        subr([{"type": "playMusic", "music": "music:tense"}], cond("isElite", "==", 1)),
        subr([{"type": "wait", "seconds": 1.8}, {"type": "hide", "target": tag("banner")}, setv("wave", "add", 1), {"type": "call", "name": "beginWave"}])],
   group="Waves", note="Goal reached: bonus (doubled if no heart was lost), then the next wave", id="wave-clear"))
R.append(rule({"type": "start"}, [setv("hurt", "set", 0), setv("inter", "set", 1), {"type": "wait", "seconds": 0.4}, {"type": "call", "name": "beginWave"}],
   group="Waves", id="arena-start"))
A['rules'] = R + pause_rules

# ---------------------------------------------------------------- TITLE
T = {"id": "title", "name": "Title", "width": 720, "height": 1280, "background": None, "music": "music:calm", "gravity": 0, "sky": SKY, "vignette": True,
     "objects": [], "prefabs": [], "rules": []}
btn = lambda id, x, y, w, h, word, tg, size=48, **kw: [
   obj(id, x, y, w, h, img("btn-wide"), [tg], fixed=True, name=word + " button", **kw),
   text(id + "-word", x + w // 2, y + h // 2 - size * 0.62, word, size, tags=[tg], name=word + " word", **({"visible": kw["visible"]} if "visible" in kw else {}),
        **({"enter": kw["enter"]} if "enter" in kw else {}))]
T['objects'] = [
  obj('t-bat1', 70, 900, 126, 68, img("bat", fps=8), [], [{"type": "wave", "axis": "y", "distance": 30, "seconds": 2.4}, {"type": "wave", "axis": "x", "distance": 40, "seconds": 3.6}], name="Bat"),
  obj('t-bat2', 520, 980, 126, 68, img("bat", fps=8), [], [{"type": "wave", "axis": "y", "distance": 26, "seconds": 2.0}], name="Bat 2"),
  obj('t-slime', 300, 1020, 104, 76, img("slime"), [], [{"type": "wave", "axis": "x", "distance": 60, "seconds": 4}], name="Slime"),
  obj('t-star', 316, 640, 88, 88, img("star"), [], [{"type": "rotate", "speed": 90}, {"type": "wave", "axis": "x", "distance": 210, "seconds": 2.2},
      {"type": "trail", "color": "#ffe27a", "size": 30, "rate": 45}], glow="#ffd54a", name="Star"),
  text('t-title', 360, 220, "BLINKSTRIKE", 98, outline="#101629", enter={"kind": "from-top"}, name="Title"),
  text('t-tag', 360, 345, "one touch. one strike.", 38, color="#ffe27a", outline="#101629", enter={"kind": "fade", "delay": 0.3}, name="Tagline"),
  text('t-best', 360, 410, "Best {best}  ·  Wave {bestWave}", 34, outline="#101629", anchor="top", name="Best"),
  *btn('t-play', 180, 790, 360, 120, "PLAY", "btn-play", 56, enter={"kind": "pop", "delay": 0.2}),
  *btn('t-w6', 140, 930, 210, 90, "WAVE 6", "btn-w6", 36, visible=False),
  *btn('t-w6c', 255, 930, 210, 90, "WAVE 6", "btn-w6", 36, visible=False),
  *btn('t-w11', 370, 930, 210, 90, "WAVE 11", "btn-w11", 36, visible=False),
  text('t-how1', 360, 1075, "Tap a monster: you blink through it.", 30, outline="#101629", name="How to 1"),
  text('t-how2', 360, 1117, "Every hit gives your blink back.  Red hurts.", 30, outline="#101629", name="How to 2"),
]
go_wave = lambda w: [{"type": "playSound", "sound": "click"}, {"type": "resetVariables"}, setv("startWave", "set", w), setv("wave", "set", w), {"type": "goToScene", "scene": "arena"}]
T['rules'] = [
  rule({"type": "tapObject", "target": tag("btn-play"), "key": "Enter"}, go_wave(1), group="Menu", id="t-play-go"),
  rule({"type": "tapObject", "target": tag("btn-w6"), "key": "Digit1"}, go_wave(6), cond("bestWave", ">=", 6), group="Menu", note="Start at wave 6 once reached", id="t-w6-go"),
  rule({"type": "tapObject", "target": tag("btn-w11"), "key": "Digit2"}, go_wave(11), cond("bestWave", ">=", 11), group="Menu", id="t-w11-go"),
  rule({"type": "start"}, [], sub=[subr([{"type": "show", "target": oid("t-w6c")}, {"type": "show", "target": oid("t-w6c-word")}], cond("bestWave", ">=", 6), also=[cond("bestWave", "<", 11)]),
                                   subr([{"type": "show", "target": oid("t-w6")}, {"type": "show", "target": oid("t-w6-word")}], cond("bestWave", ">=", 11)),
                                   subr([{"type": "show", "target": tag("btn-w11")}], cond("bestWave", ">=", 11))],
   group="Menu", id="t-unlocks"),
]
# ---------------------------------------------------------------- GAME OVER
Ov = {"id": "over", "name": "Game over", "width": 720, "height": 1280, "background": None, "music": "music:mystery", "gravity": 0, "sky": SKY, "vignette": True,
      "objects": [], "prefabs": [], "rules": []}
Ov['objects'] = [
  obj('o-dim', 0, 0, 720, 1280, {"kind": "rect", "color": "#101629"}, [], fixed=True, opacity=0.45, name="Dim"),
  text('o-title', 360, 200, "FALLEN", 100, color="#ff8fa3", outline="#101629", enter={"kind": "from-top"}, name="Title"),
  text('o-wave', 360, 340, "Reached wave {wave}", 44, outline="#101629", name="Wave"),
  text('o-score', 360, 420, "{score}", 110, color="#ffe27a", outline="#101629", enter={"kind": "pop", "delay": 0.2}, name="Score"),
  text('o-new', 360, 560, "NEW BEST!", 50, color="#ffd54a", outline="#4a2a00", visible=False, behaviors=[{"type": "pulse", "amount": 0.12, "seconds": 0.6}], name="New best"),
  text('o-best', 360, 640, "Best {best}  ·  best wave {bestWave}", 34, outline="#101629", name="Best"),
  text('o-combo', 360, 690, "Longest combo {maxCombo}  (best {bestCombo})", 34, outline="#101629", name="Combo"),
  *btn('o-retry', 180, 820, 360, 120, "RETRY", "btn-retry", 56, enter={"kind": "pop", "delay": 0.35}),
  *btn('o-menu', 230, 970, 260, 96, "MENU", "btn-menu", 40),
]
Ov['rules'] = [
  rule({"type": "tapObject", "target": tag("btn-retry"), "key": "Enter"}, [{"type": "playSound", "sound": "click"}, {"type": "resetVariables"},
     setv("wave", "set", F("startWave")), {"type": "goToScene", "scene": "arena"}], group="Menu", note="Retry from the wave this run started at", id="o-retry-go"),
  rule({"type": "tapObject", "target": tag("btn-menu"), "key": "Escape"}, [{"type": "playSound", "sound": "click"}, {"type": "goToScene", "scene": "title"}], group="Menu", id="o-menu-go"),
  rule({"type": "start"}, [], sub=[subr([{"type": "show", "target": oid("o-new")}, {"type": "playSound", "sound": "win"}], cond("newBest", "==", 1))], group="Menu", id="o-start"),
]
d['scenes'] = [T, A, Ov]
d['startScene'] = 'title'
save(d, OUT)
print("rules:", len(A['rules']), "objects:", len(A['objects']), "prefabs:", len(A['prefabs']))
