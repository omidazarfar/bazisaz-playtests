// M3.B B5: Lab verification of the redesigned Petal Afterglow with ordinary inputs only (a tap on the title button,
// then one held finger the moth follows). Strategies: idle, careless (straight lines, ignores brambles), rim-only (only
// the two safe beds), deliberate (waits for brambles to pass, takes gold when it is cheap, banks at 3 or late).
// No values are set, nothing is teleported. Writes lab-results.json.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire((process.env.BAZISAZ ?? '../bazisaz') + '/');
const { Client } = req('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = req('@modelcontextprotocol/sdk/client/stdio.js');
const here = process.env.PETAL_WORK ?? process.cwd();
const client = new Client({ name: 'petal-lab', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [(process.env.BAZISAZ ?? '../bazisaz') + '/server/mcp.mjs', '--games', `${here}/games`], env: process.env, stderr: 'pipe' }));
let calls = 0, bytes = 0, observations = 0;
const call = async (name, args) => { calls++; const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 600000 }); const t = r.content.map((c) => c.text ?? '').join('\n'); bytes += Buffer.byteLength(t); if (r.isError) throw new Error(`${name}: ${t.slice(0, 4000)}`); try { return JSON.parse(t); } catch { return t; } };
await call('open_game', { name: 'petal-designed' });
const IDS = ['moth-player', 'thorn', 'bramble-east', 'creeper', 'lantern', 'flower-0', 'flower-1', 'flower-2', 'flower-3', 'flower-4', 'flower-5', 'gold-1', 'gold-2', 'gold-3'];
const VARS = ['score', 'carry', 'dusk', 'lives', 'golden', 'banked', 'watch'];
const STEP = 6;
const centre = (o) => ({ x: o.x + o.width / 2, y: o.y + o.height / 2 });

async function play(strategy, maxSeconds = 66) {
  const s = await call('start_playtest', { profiling: false });
  const session = s.session; let frame = 0, held = false, scene = 'title';
  const log = { strategy, banks: [], hits: 0, goldTaken: 0, maxWatch: 1, events: [] };
  const adv = async (n, inputs = []) => { const r = await call('advance_playtest', { session, frames: n, inputs }); frame = r.frame; return r; };
  await adv(24); await adv(6, [{ frame: 24, type: 'tap', x: 360, y: 980 }]); await adv(4);
  const look = async () => { observations++; return call('observe_playtest', { session, mode: 'state', entityIds: IDS, fields: ['x', 'y', 'width', 'height', 'visible', 'values'], variables: VARS, diagnostics: [] }); };
  let last = null, finger = null, start = frame;
  while ((frame - start) / 60 < maxSeconds) {
    let o;
    try { o = await look(); } catch (e) { if (/not an object or prefab of the current scene/.test(e.message)) { scene = /this scene: win-/.test(e.message) ? 'win' : /this scene: lost-/.test(e.message) ? 'lost' : `unknown: ${e.message.slice(-300)}`; break; } throw e; }
    const ent = Object.fromEntries((o.entities ?? o.objects ?? []).map((e) => [e.definition ?? e.id, e]));
    const v = o.variables ?? {};
    if (last) {
      if (v.lives < last.lives) { log.hits++; log.events.push({ t: +((frame - start) / 60).toFixed(1), hit: true, lostCarry: last.carry }); }
      if (v.score > last.score) log.banks.push({ t: +((frame - start) / 60).toFixed(1), banked: v.score - last.score, carried: last.carry, golden: last.golden });
      if (v.golden > last.golden) log.goldTaken++;
    }
    log.maxWatch = Math.max(log.maxWatch, v.watch ?? 1);
    last = v;
    const moth = ent['moth-player'];
    if (!moth || strategy === 'idle') { await adv(30); continue; }
    const m = centre(moth);
    const threats = ['thorn', 'bramble-east', 'creeper'].map((id) => ent[id]).filter((h) => h && h.visible !== false).map(centre);
    const ready = (id) => ent[id] && (ent[id].values?.ready ?? 0) === 1;
    const rim = ['flower-0', 'flower-1'];
    const beds = strategy === 'rim' ? rim : ['flower-0', 'flower-1', 'flower-2', 'flower-3', 'flower-4', 'flower-5'];
    const lantern = centre(ent.lantern);
    let goal;
    const lateRun = v.dusk <= 6;
    if (v.carry >= 3 || (strategy === 'deliberate' && v.watch >= 3 && v.carry >= 2) || (v.carry > 0 && (lateRun || (strategy !== 'careless' && !beds.some(ready))))) goal = lantern;
    else {
      const gold = ['gold-1', 'gold-2', 'gold-3'].find(ready);
      const options = beds.filter(ready).map((id) => centre(ent[id]));
      if (strategy === 'deliberate' && gold && v.carry >= 1 && !v.golden) options.unshift(centre(ent[gold]));
      goal = options.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0] ?? (strategy === 'deliberate' || strategy === 'rim' ? { x: lantern.x, y: lantern.y - 120 } : lantern);
    }
    // Next finger point: toward the goal, at most ~100 px ahead of the moth.
    const d = Math.hypot(goal.x - m.x, goal.y - m.y), k = Math.min(1, 100 / Math.max(1, d));
    let next = { x: m.x + (goal.x - m.x) * k, y: m.y + (goal.y - m.y) * k };
    if (strategy === 'deliberate' || strategy === 'rim') {
      // Wait (or back off) while a bramble is near the path ahead.
      // A creeper is kept further away; in the third watch the careful player banks smaller loads.
      const ids = ['thorn', 'bramble-east', 'creeper'].filter((id) => ent[id] && ent[id].visible !== false);
      const danger = ids.map((id) => ({ ...centre(ent[id]), r: id === 'creeper' ? 200 : 150 })).find((h) => Math.hypot(h.x - next.x, h.y - next.y) < h.r || (h.r === 200 && Math.hypot(h.x - m.x, h.y - m.y) < 200));
      if (danger) { const away = Math.hypot(m.x - danger.x, m.y - danger.y) || 1; next = { x: m.x + ((m.x - danger.x) / away) * 60, y: m.y + ((m.y - danger.y) / away) * 60 }; }
    }
    next = { x: Math.max(20, Math.min(700, Math.round(next.x))), y: Math.max(260, Math.min(1120, Math.round(next.y))) };
    const inputs = held ? [{ version: 2, frame, type: 'pointerMove', pointerId: 1, x: next.x, y: next.y }] : [{ version: 2, frame, type: 'pointerDown', pointerId: 1, x: next.x, y: next.y }];
    held = true; finger = next;
    await adv(STEP, inputs);
  }
  if (scene === 'title') { try { await look(); scene = 'garden'; } catch (e) { scene = /this scene: win-/.test(e.message) ? 'win' : /this scene: lost-/.test(e.message) ? 'lost' : 'unknown'; } }
  log.end = { scene, seconds: +((frame - start) / 60).toFixed(1), ...last };
  // Retry through the end screen's own button.
  if (scene === 'win' || scene === 'lost') {
    if (held) { await adv(2, [{ version: 2, frame, type: 'pointerUp', pointerId: 1, x: finger.x, y: finger.y }]); }
    await adv(30); await adv(10, [{ frame, type: 'tap', x: 360, y: 980 }]); await adv(10);
    const after = await look();
    log.retry = { score: after.variables.score, carry: after.variables.carry, lives: after.variables.lives, dusk: after.variables.dusk, watch: after.variables.watch };
  }
  await call('close_playtest', { session });
  return log;
}
const results = [];
for (const strategy of (process.env.ONLY ?? 'idle,careless,rim,deliberate').split(',')) { const r = await play(strategy); results.push(r); console.log(JSON.stringify({ strategy: r.strategy, end: r.end, hits: r.hits, banks: r.banks.length, gold: r.goldTaken, maxWatch: r.maxWatch, retry: r.retry })); }
writeFileSync(`${here}/lab-results${process.env.ONLY ? '-' + process.env.ONLY : ''}.json`, JSON.stringify({ calls, bytes, observations, results }, null, 1));
await client.close();
