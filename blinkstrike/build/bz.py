"""Tiny helpers that write Bazisaz declarative JSON (no gameplay code: only data)."""
import json, itertools
_ids = itertools.count(1)
def rid(prefix="r"): return f"{prefix}-{next(_ids)}"
def tag(t): return {"by": "tag", "tag": t}
def oid(i): return {"by": "id", "id": i}
def F(expr): return {"formula": expr}
def obj(id, x, y, w, h, visual, tags=(), behaviors=(), **kw):
    o = {"id": id, "name": kw.pop("name", id), "x": x, "y": y, "width": w, "height": h, "visual": visual,
         "tags": list(tags), "visible": kw.pop("visible", True), "behaviors": list(behaviors)}
    o.update(kw); return o
def text(id, x, y, s, size=40, color="#ffffff", align="center", **kw):
    v = {"kind": "text", "text": s, "color": color, "size": size, "weight": kw.pop("weight", "bold"), "align": align}
    for k in ("outline", "shadow", "font"):
        if k in kw: v[k] = kw.pop(k)
    return obj(id, x, y, 0, 0, v, kw.pop("tags", ()), kw.pop("behaviors", ()), fixed=kw.pop("fixed", True), **kw)
def cond(name, op, value, of=None, **kw):
    c = {"name": name, "op": op, "value": value}
    if of is not None: c["of"] = of
    c.update(kw); return c
def rule(when, then, condition=None, otherwise=None, also=None, sub=None, group=None, note=None, id=None):
    r = {"id": id or rid(), "when": when, "condition": condition, "then": then}
    if otherwise: r["otherwise"] = otherwise
    if also: r["also"] = also
    if sub: r["sub"] = sub
    if group: r["group"] = group
    if note: r["note"] = note
    return r
def subr(then, condition=None, also=None, otherwise=None, sub=None):
    r = {"id": rid("s"), "condition": condition, "then": then}
    if also: r["also"] = also
    if otherwise: r["otherwise"] = otherwise
    if sub: r["sub"] = sub
    return r
def var(name, initial=0, saved=False): return {"name": name, "initial": initial, "saved": saved}
def setv(name, op, amount): return {"type": "setVariable", "name": name, "op": op, "amount": amount}
def load(p): return json.load(open(p))
def save(d, p): json.dump(d, open(p, "w"), indent=1, ensure_ascii=False)
