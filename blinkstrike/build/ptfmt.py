import sys, json
line = sys.stdin.read().strip()
try: j = json.loads(line)
except Exception: print(line[:2000]); sys.exit()
if not j.get('ok'): print('ERROR', line[:1500]); sys.exit()
r = j.get('result', j)
out = {k: r.get(k) for k in ('operation','frame','scene','sceneTime','gamePaused','errors') if k in r}
out['op'] = j.get('operation')
if 'variables' in r: out['vars'] = r['variables']
if 'entities' in r:
    out['ents'] = [f"{e['definition']}#{e['instance']} ({round(e['x'])},{round(e['y'])}) v=({round(e['vx'])},{round(e['vy'])})" + (f" hp={e['health']}" if e.get('health') else '') + ('' if e['visible'] else ' HIDDEN') for e in r['entities']]
    out['entityCount'] = r.get('entityCount')
if 'feedback' in r: out['fb'] = [(x.get('event'), x.get('object')) for x in r['feedback'].get('recent', [])][-5:]
if 'debug' in r: out['rules'] = [x['rule'] for x in r['debug'].get('recentRules', [])][-8:]
for k in ('image','png','pngPath','imagePath','paths'):
    if k in r: out[k] = r[k]
print(json.dumps(out)[:3000])
