import sys; sys.path.insert(0, '.')
from bz import *
P = '/home/user/work/proto-a.json'
d = load(P)
d['meta']['name'] = 'Blinkstrike (prototype A)'
d['variables'] = [var('score'), var('lives', 3), var('hurt'), var('combo'), var('comboT'), var('mult', 1),
                  var('charge', 3), var('t'), var('roll'), var('gain'), var('hx'), var('hy'), var('foes'), var('best', 0, True)]
HERO = 64
d['customBehaviors'] = [{
  "id": "blinkTo", "name": "پرش به نقطه", "about": "Blinks the hero to this marker, then removes the marker.",
  "settings": [],
  "rules": [rule({"type": "start"}, [
      {"type": "glide", "target": tag("hero"), "x": F(f"self.x + self.width/2 - {HERO//2}"),
       "y": F(f"self.y + self.height/2 - {HERO//2}"), "seconds": 0.1, "ease": "out"},
      {"type": "destroy", "target": {"by": "self"}}])]}]
KINDS = ["drifter", "spiker", "shooter", "bomb", "brute"]
d['customBehaviors'].append({"id": "portal", "name": "دروازه", "about": "After a short warning, makes the enemy of its kind here.",
  "settings": [{"name": "kind", "initial": 1}],
  "rules": [rule({"type": "start"}, [{"type": "effect", "target": {"by": "self"}, "kind": "grow", "seconds": 0.3},
     {"type": "playSound", "sound": "puff", "volume": 25}, {"type": "wait", "seconds": 0.75}],
     sub=[subr([{"type": "spawn", "prefab": k, "at": {"by": "self"}}], cond("kind", "==", i + 1, of={"by": "self"})) for i, k in enumerate(KINDS)]
       + [subr([{"type": "destroy", "target": {"by": "self"}}])])]})
s = d['scenes'][0]
s.update({"gravity": 0, "sky": "twilight", "vignette": True, "music": "music:tense"})
body = {"type": "body", "gravity": False, "solidTag": "", "bounce": 0, "edges": "none", "oneWay": False}
def chase(speed, **kw): return dict({"type": "chase", "targetTag": "hero", "speed": speed, "spread": 70}, **kw)
s['objects'] = [
  obj('hero', 328, 608, HERO, HERO, {"kind": "ellipse", "color": "#e8fbff", "shade": True}, ["hero", "بازیکن"],
      [dict(body, edges="stop"), {"type": "trail", "color": "#7fe8ff", "size": 26, "rate": 40}],
      glow="#7fe8ff", values={"dash": 0}, round=True),
  text('hud-score', 30, 40, "{score}", 56, align="left", outline="#000000"),
  text('hud-lives', 690, 40, "Lives {lives}", 40, align="right", outline="#000000"),
  obj('anchor', 0, 0, 90, 90, {"kind": "rect", "color": "#000000"}, ["anchor"], visible=False),
  obj('charge-bar', 328, 690, 64, 10, {"kind": "bar", "variable": "charge", "max": 3, "color": "#7fe8ff", "back": "#1b2a3a"}, ["ui"],
      [{"type": "attach", "targetTag": "hero", "offsetX": 0, "offsetY": 48}]),
  text('hud-combo', 360, 140, "x{mult}  combo {combo}", 44, color="#ffd54a", outline="#000000"),
]
s['prefabs'] = [
  *[obj('portal-' + k, 0, 0, 90, 90, {"kind": "ellipse", "color": "#2a1840", "outline": "#ff4d6d"}, ["portal"],
        [{"type": "custom", "behavior": "portal", "settings": {"kind": i + 1}}, {"type": "pulse", "amount": 0.2, "seconds": 0.3},
         {"type": "particles", "preset": "portal", "color": "#ff4d6d", "rate": 30, "size": 10, "speed": 1}], glow="#ff4d6d", opacity=0.8)
    for i, k in enumerate(KINDS)],
  obj('mark', 0, 0, 10, 10, {"kind": "ellipse", "color": "#7fe8ff"}, ["mark"], [{"type": "custom", "behavior": "blinkTo"}]),
  obj('drifter', 0, 0, 84, 92, {"kind": "image", "asset": "art-ghost"}, ["foe", "drifter"], [body, chase(95)], health=1),
  obj('spiker', 0, 0, 100, 74, {"kind": "image", "asset": "art-slime"}, ["foe", "spiker"], [body, chase(75)],
      health=1, values={"spiky": 0, "ph": 0}),
  obj('shooter', 0, 0, 120, 78, {"kind": "image", "asset": "art-ufo"}, ["foe", "shooter"],
      [body, chase(85, onlyIn=[0])], health=1, values={"state": 0}),
  obj('orb', 0, 0, 28, 28, {"kind": "ellipse", "color": "#ff4d6d"}, ["orb"], [{"type": "lifetime", "seconds": 7}],
      glow="#ff4d6d", round=True),
  obj('bomb', 0, 0, 80, 88, {"kind": "image", "asset": "art-bomb"}, ["foe", "bomb"], [body, chase(55)], health=1),
  obj('boom', 0, 0, 340, 340, {"kind": "ellipse", "color": "#ffb347"}, ["boom"], [{"type": "lifetime", "seconds": 0.25}],
      opacity=0.35, round=True),
  obj('brute', 0, 0, 112, 112, {"kind": "image", "asset": "art-alien"}, ["foe", "brute"], [body, chase(60)], health=3),
]
hero_dash = lambda op, n: {"type": "setValue", "target": tag("hero"), "name": "dash", "op": op, "amount": n}
blink_ok = cond("charge", ">=", 1)
no_charge = [{"type": "playSound", "sound": "knock", "volume": 40}, {"type": "flash", "target": tag("hero"), "color": "#ff4d6d", "seconds": 0.15}]
R = []
R.append(rule({"type": "tap"}, [setv("charge", "subtract", 1), hero_dash("add", 1),
   {"type": "playSound", "sound": "whoosh", "volume": 60}, {"type": "spawn", "prefab": "mark", "at": "tap"},
   {"type": "wait", "seconds": 0.22}, hero_dash("subtract", 1)], blink_ok, otherwise=no_charge, group="Blink",
   note="Tap empty space: blink there"))
R.append(rule({"type": "tapObject", "target": tag("foe")}, [setv("charge", "subtract", 1), hero_dash("add", 1),
   {"type": "playSound", "sound": "whoosh", "volume": 60},
   {"type": "glide", "target": tag("hero"), "x": F(f"first.x + first.width/2 - {HERO//2}"),
    "y": F(f"first.y + first.height/2 - {HERO//2}"), "seconds": 0.1, "ease": "out"},
   {"type": "wait", "seconds": 0.22}, hero_dash("subtract", 1)], blink_ok, otherwise=no_charge, group="Blink",
   note="Tap an enemy: blink into it"))
R.append(rule({"type": "every", "seconds": 0.8}, [setv("charge", "add", 1)], cond("charge", "<", 3), group="Blink"))
# strike / hurt
R.append(rule({"type": "touch", "a": tag("hero"), "b": tag("foe")}, [],
   cond("dash", ">", 0, of=tag("hero")), otherwise=[{"type": "send", "name": "hurt"}],
   sub=[subr([{"type": "send", "name": "hurt"}], cond("spiky", "==", 1, of="second"),
             otherwise=[{"type": "damage", "target": "second", "amount": 1, "push": 700},
                        {"type": "flash", "target": "second", "color": "#ffffff", "seconds": 0.1}])],
   group="Strike", note="Blinking into an enemy hits it; standing still, it hurts you"))
R.append(rule({"type": "touch", "a": tag("hero"), "b": tag("orb")}, [{"type": "send", "name": "hurt"}], group="Strike"))
R.append(rule({"type": "touch", "a": tag("boom"), "b": tag("foe")}, [{"type": "damage", "target": "second", "amount": 9}], group="Strike"))
R.append(rule({"type": "dead", "target": tag("bomb")}, [{"type": "spawn", "prefab": "boom", "at": "first"},
   {"type": "shockwave", "at": "first", "size": 500}, {"type": "playSound", "sound": "boom"}, {"type": "shake", "strength": 14}],
   group="Strike"))
R.append(rule({"type": "dead", "target": tag("foe")}, [
   setv("combo", "add", 1), setv("comboT", "set", 1.8), setv("mult", "set", F("min(8, 1 + floor(combo / 4))")),
   setv("gain", "set", F("10 * mult")), setv("score", "add", F("gain")), setv("charge", "set", F("min(3, charge + 1)")),
   {"type": "feedback", "event": "destroy", "target": "first", "color": "#7fe8ff"},
   {"type": "floatText", "target": "first", "text": "+{gain}", "color": "#ffd54a", "size": 40},
   {"type": "hide", "target": "first"}, {"type": "wait", "seconds": 0.05}, {"type": "destroy", "target": "first"}],
   group="Strike", note="A kill: points x multiplier, refunds a blink"))
R.append(rule({"type": "every", "seconds": 0.1}, [setv("comboT", "set", F("max(0, comboT - 0.1)"))], cond("comboT", ">", 0), group="Combo"))
R.append(rule({"type": "variable", "name": "comboT", "op": "<=", "value": 0}, [setv("combo", "set", 0), setv("mult", "set", 1)], group="Combo"))
# hurt
R.append(rule({"type": "message", "name": "hurt"}, [setv("hurt", "set", 1), setv("lives", "subtract", 1),
   setv("combo", "set", 0), setv("comboT", "set", 0), setv("mult", "set", 1),
   {"type": "feedback", "event": "damage", "target": tag("hero")}, {"type": "burst", "target": "second", "color": "#ff4d6d", "count": 16},
   {"type": "destroy", "target": "second"}, {"type": "wait", "seconds": 1.2}, setv("hurt", "set", 0)],
   cond("hurt", "==", 0), otherwise=[{"type": "burst", "target": "second", "color": "#ff4d6d", "count": 10}, {"type": "destroy", "target": "second"}],
   group="Lives", note="One hurt, then 1.2 s safe; whatever hurt you breaks"))
R.append(rule({"type": "variable", "name": "lives", "op": "<=", "value": 0}, [setv("best", "max", F("score")),
   {"type": "playSound", "sound": "lose"}, {"type": "wait", "seconds": 1.2}, {"type": "resetVariables"}, {"type": "restartScene"}], group="Lives"))
# spiker cycle
R.append(rule({"type": "eachEvery", "target": tag("spiker"), "seconds": 0.5},
   [{"type": "setValue", "target": "first", "name": "ph", "op": "set", "amount": F("(first.ph + 1) % 6")}],
   sub=[subr([{"type": "flash", "target": "first", "color": "#ff4d6d", "seconds": 0.4}, {"type": "playSound", "sound": "tick", "volume": 25}], cond("ph", "==", 3, of="first")),
        subr([{"type": "setImage", "target": "first", "asset": "art-spikeball"}, {"type": "setValue", "target": "first", "name": "spiky", "op": "set", "amount": 1},
              {"type": "effect", "target": "first", "kind": "pop", "seconds": 0.25}], cond("ph", "==", 4, of="first")),
        subr([{"type": "setImage", "target": "first", "asset": "art-slime"}, {"type": "setValue", "target": "first", "name": "spiky", "op": "set", "amount": 0}], cond("ph", "==", 0, of="first"))],
   group="Enemies", note="Spikers: safe 1.5 s, warn 0.5 s, spiked 1 s"))
# shooter
R.append(rule({"type": "near", "a": tag("shooter"), "b": tag("hero"), "distance": 430}, [{"type": "setValue", "target": "first", "name": "state", "op": "set", "amount": 1}], group="Enemies"))
R.append(rule({"type": "near", "a": tag("shooter"), "b": tag("hero"), "distance": 430, "leave": True}, [{"type": "setValue", "target": "first", "name": "state", "op": "set", "amount": 0}], group="Enemies"))
R.append(rule({"type": "eachEvery", "target": tag("shooter"), "seconds": 2.2}, [
   {"type": "shoot", "from": "first", "prefab": "orb", "pattern": "aimed", "count": 1, "direction": 90, "spread": 0, "speed": 250, "aimTag": "hero"},
   {"type": "playSound", "sound": "laser", "volume": 30}], cond("state", "==", 1, of="first"), group="Enemies"))
# director: portals inside the arena, on the side away from the hero
R.append(rule({"type": "every", "seconds": 1}, [setv("t", "add", 1)], group="Director"))
R.append(rule({"type": "eachEvery", "target": tag("hero"), "seconds": 0.1}, [setv("hx", "set", F("first.x")), setv("hy", "set", F("first.y"))], group="Director"))
def portal_at():
    return [{"type": "moveTo", "target": oid("anchor"), "x": F("(hx < 328) * random(390, 610) + (hx >= 328) * random(20, 250)"),
             "y": F("random(230, 1050)")}]
spawnp = lambda k: {"type": "spawn", "prefab": "portal-" + k, "at": oid("anchor")}
R.append(rule({"type": "every", "seconds": F("max(0.35, 0.9 - t * 0.004)")}, portal_at() + [setv("roll", "set", {"random": [1, 100]})],
   cond("foes", "<", F("min(14, 3 + t / 10)")), sub=[
   subr([spawnp("drifter")], cond("roll", "<=", 45)),
   subr([spawnp("spiker")], cond("roll", ">", 45), also=[cond("roll", "<=", 65), cond("t", ">=", 20)]),
   subr([spawnp("shooter")], cond("roll", ">", 65), also=[cond("roll", "<=", 78), cond("t", ">=", 40)]),
   subr([spawnp("bomb")], cond("roll", ">", 78), also=[cond("roll", "<=", 88), cond("t", ">=", 60)]),
   subr([spawnp("brute")], cond("roll", ">", 88), also=[cond("t", ">=", 80)]),
   subr([spawnp("drifter")], cond("roll", ">", 45), also=[cond("t", "<", 20)]),
   ], group="Director", note="Keep a growing number of enemies in the arena"))
R.append(rule({"type": "every", "seconds": 0.2}, [setv("foes", "set", {"count": "foe"})], group="Director"))
R.append(rule({"type": "start"}, [setv("hurt", "set", 0)], group="Lives"))
s['rules'] = R
save(d, P)
print("ok", len(R), "rules")
