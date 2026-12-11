// Last Lamp Cases A, B, C, F: explicit micro-checks through the official MCP Lab (phone-portrait, real taps, no state injection).
// usage: node micro.mjs <game> <beamRuleId> <out.json>
import { writeFileSync } from 'node:fs';
import { connect } from './mcp.mjs';
const [game, BEAM, out] = process.argv.slice(2);
const { client, call, stats } = await connect(process.env.GAMES ?? process.cwd() + '/games');
await call('open_game', { name: game });
const S = (await call('start_playtest', { layout: 'phone-portrait' })).session;
await call('advance_playtest', { session: S, frames: 25, inputs: [{ frame: 24, type: 'tap', x: 360, y: 1036 }] });
await call('advance_playtest', { session: S, frames: 20 });
const SH = ['obj-rzx43n', 'wisp', 'brute', 'crawler'];
const look = async (mode = 'state') => {
  const o = await call('observe_playtest', { session: S, mode, tags: ['shade', 'lamp'], limit: 32, fields: ['x', 'y', 'width', 'height', 'health', 'values'], variables: ['wave', 'lives', 'time'], diagnostics: ['rules', 'input', 'feedback'], ruleIds: [BEAM, 'flare'] });
  if (o.error || o.scene !== 'level-1') { console.log('ENDED', o.error?.slice(0,300), o.scene); return { ended: o.scene ?? o.error.slice(0, 120), shades: [] }; }
  const vh = o.view?.height ?? 1558;
  const c = (e) => ({ x: e.x + e.width / 2 - o.camera.x, y: e.y + e.height / 2 - o.camera.y });
  const shades = o.entities.filter((e) => SH.includes(e.definition)).map((e) => ({ ...e, c: c(e) })).filter((e) => e.c.y > 0 && e.c.y < vh - 12);
  return { o, frame: o.frame, cam: o.camera, oil: o.entities.find((e) => e.definition === 'lamp')?.values?.oil, wave: o.variables.wave, lives: o.variables.lives, time: o.variables.time, shades, rules: o.rules?.rules ?? [], input: o.input, feedback: o.feedback?.recent ?? [], shot: o.imagePath ?? o.screenshotPath };
};
const r = (st, id) => st.rules.find((x) => x.rule === id) ?? { matched: 0, conditionPassed: 0, conditionFailed: 0, otherwiseExecuted: 0 };
const cases = [];
// one tap at view point p, observed `after` frames later; returns the Lab evidence
async function tap(label, p, { after = 3, mode = 'state', aim } = {}) {
  const b = await look();
  const hp = Object.fromEntries(b.shades.map((s) => [s.instance, s.health]));
  await call('advance_playtest', { session: S, frames: after, inputs: [{ frame: b.frame, type: 'tap', x: Math.round(p.x), y: Math.round(p.y) }] });
  const a = await look(mode);
  const d = (id, k) => r(a, id)[k] - r(b, id)[k];
  const ev = {
    case: label, frame: b.frame, wave: b.wave, oilBefore: b.oil, oilAfter: a.oil, pointer: { x: Math.round(p.x), y: Math.round(p.y) },
    aimed: aim ? { instance: aim.instance, def: aim.definition, health: aim.health, box: { x: aim.c.x - aim.width / 2, y: aim.c.y - aim.height / 2, w: aim.width, h: aim.height } } : null,
    beam: { matched: d(BEAM, 'matched'), conditionPassed: d(BEAM, 'conditionPassed'), conditionFailed: d(BEAM, 'conditionFailed'), otherwise: d(BEAM, 'otherwiseExecuted') },
    flare: { matched: d('flare', 'matched'), conditionPassed: d('flare', 'conditionPassed'), otherwise: d('flare', 'otherwiseExecuted') },
    input: a.input && b.input ? { exact: a.input.exact - b.input.exact, padded: a.input.padded - b.input.padded, assisted: a.input.assisted - b.input.assisted } : null,
    healthChanged: (a.shades ?? []).filter((s) => hp[s.instance] !== undefined && s.health !== hp[s.instance]).map((s) => ({ instance: s.instance, def: s.definition, before: hp[s.instance], after: s.health })),
    destroyed: b.shades.filter((s) => !(a.shades ?? []).some((x) => x.instance === s.instance) && s.c.y > 300).map((s) => ({ instance: s.instance, def: s.definition, before: s.health })),
    aimedAfter: aim ? ((a.shades ?? []).find((s) => s.instance === aim.instance)?.health ?? 'gone') : null,
    feedback: (a.feedback ?? []).filter((e) => !(b.feedback ?? []).some((x) => x.time === e.time && x.event === e.event)).map((e) => e.event),
    nearby: aim ? b.shades.filter((s) => Math.hypot(s.c.x - aim.c.x, s.c.y - aim.c.y) < 140).length : null,
    shot: a.shot,
  };
  cases.push(ev); console.log(JSON.stringify(ev));
  return a;
}
const waitFor = async (pred, max = 900, step = 6) => { let st = await look(); for (let i = 0; i < max / step && !pred(st); i++) { await call('advance_playtest', { session: S, frames: step }); st = await look(); } return st; };
const crawlerNear = (st, minY = 700) => st.shades.filter((s) => s.definition === SH[0] || s.definition === 'crawler').filter((s) => s.c.y > minY && s.c.y < 1400 && s.c.x > 80 && s.c.x < 640).sort((a, b) => a.c.y - b.c.y)[0];
// A: valid ordinary attack on a 1-health shade
let st = await waitFor((s) => crawlerNear(s));
let t = crawlerNear(st); await tap('A-valid-attack', t.c, { aim: t });
// C: insufficient oil, then recovery. Flare to drain (6->1), one beam to empty (1->0), then at once a beam on another shade at 0 oil
st = await waitFor((s) => s.oil >= 6 && s.shades.filter((x) => x.c.y > 500).length >= 0, 600);
st = await waitFor((s) => s.shades.filter((x) => x.c.y > 600 && x.c.y < 1400).length >= 1 && s.oil >= 6, 600);
await tap('C-flare-drain', { x: 600, y: 195 });
st = await waitFor((s) => s.shades.filter((x) => x.c.y > 500 && x.c.y < 1450).length >= 2, 600, 3);
{ const two = st.shades.filter((x) => x.c.y > 500 && x.c.y < 1450).sort((a, b) => a.c.y - b.c.y);
  await tap('C-last-oil', two[0].c, { aim: two[0], after: 2 });
  const s2 = await look(); const t2 = s2.shades.find((x) => x.instance === two[1].instance);
  if (t2 && s2.oil === 0) await tap('C-no-oil', t2.c, { aim: t2, after: 6, mode: 'screenshot' }); else cases.push({ case: 'C-no-oil', skipped: `oil ${s2.oil}` });
  st = await waitFor((s) => s.oil >= 1, 200, 2); const t3 = st.shades.find((x) => x.instance === two[1].instance) ?? st.shades.find((x) => x.c.y > 400);
  if (t3) await tap('C-after-regen', t3.c, { aim: t3 }); }
// F: edge taps on a 70x70 crawler (padding 14, assist 32). Miss first (no damage), then padded, then assisted
st = await waitFor((s) => s.oil >= 5 && crawlerNear(s), 600); t = crawlerNear(st);
await tap('F-miss-60px-right', { x: t.c.x + t.width / 2 + 60, y: t.c.y }, { aim: t });
st = await look(); t = crawlerNear(st);
await tap('F-padded-10px-right', { x: t.c.x + t.width / 2 + 10, y: t.c.y }, { aim: t });
st = await waitFor((s) => crawlerNear(s)); t = crawlerNear(st);
await tap('F-assisted-28px-right', { x: t.c.x + t.width / 2 + 28, y: t.c.y }, { aim: t });
// F/D: same target tapped twice 2 frames apart (1-health crawler): does the second tap waste oil on a neighbour?
st = await waitFor((s) => s.oil >= 4 && crawlerNear(s)); t = crawlerNear(st);
{ const b = st; await call('advance_playtest', { session: S, frames: 6, inputs: [{ frame: b.frame, type: 'tap', x: Math.round(t.c.x), y: Math.round(t.c.y) }, { frame: b.frame + 2, type: 'tap', x: Math.round(t.c.x), y: Math.round(t.c.y) }] });
  const a = await look(); const ev = { case: 'D-double-tap-same-crawler', oilBefore: b.oil, oilAfter: a.oil, beamMatched: r(a, BEAM).matched - r(b, BEAM).matched, beamPassed: r(a, BEAM).conditionPassed - r(b, BEAM).conditionPassed, aimedAfter: a.shades.find((s) => s.instance === t.instance)?.health ?? 'gone' }; cases.push(ev); console.log(JSON.stringify(ev)); }
// B: survive to tide 3 by beaming the closest shade and flaring at 6+, then beam one brute three times
const defend = async () => { const s = await look(); if (s.ended) return s; const near = s.shades.slice().sort((a, b) => a.c.y - b.c.y);
  const ins = s.oil >= 5 && s.shades.length >= 6 ? [{ frame: s.frame, type: 'tap', x: 600, y: 195 }] : near[0] && near[0].c.y < 800 && s.oil > 0 && near[0].definition !== 'brute' ? [{ frame: s.frame, type: 'tap', x: Math.round(near[0].c.x), y: Math.round(near[0].c.y) }] : [];
  await call('advance_playtest', { session: S, frames: 15, inputs: ins }); return look(); };
for (let i = 0; i < 300; i++) { st = await defend(); if (st.ended || (st.wave >= 3 && st.shades.some((s) => s.definition === 'brute' && s.c.y < 1300) && st.oil >= 3)) break; }
const brute = st.shades?.find((s) => s.definition === 'brute' && s.c.y < 1300);
if (brute) for (let k = 1; k <= 3; k++) { const s = await look(); const b2 = s.shades.find((x) => x.instance === brute.instance); if (!b2) { cases.push({ case: `B-brute-tap-${k}`, skipped: 'brute gone' }); break; } await tap(`B-brute-tap-${k}`, b2.c, { aim: b2, after: 3, mode: k === 1 ? 'screenshot' : 'state' }); await call('advance_playtest', { session: S, frames: 10 }); }
else cases.push({ case: 'B', skipped: JSON.stringify(st.ended ?? 'no brute') });
// C (under pressure): drain oil with quick beams on the nearest visible shades, then beam one more at 0 oil, then recover
for (let i = 0; i < 20; i++) { const s = await look(); if (s.ended || s.oil === 0) break; const n = s.shades.filter((x) => x.c.y > 350).sort((a, b) => a.c.y - b.c.y)[0]; if (!n) { await call('advance_playtest', { session: S, frames: 4 }); continue; } await tap(`C-drain-${i}`, n.c, { aim: n, after: 2 }); }
{ const s = await look(); const n = s.shades.filter((x) => x.c.y > 350).sort((a, b) => a.c.y - b.c.y)[0];
  if (n && s.oil === 0) await tap('C-no-oil', n.c, { aim: n, after: 6, mode: 'screenshot' }); else cases.push({ case: 'C-no-oil', skipped: `oil ${s.oil}` });
  const s3 = await waitFor((q) => q.oil >= 1, 200, 2); const m = s3.shades?.filter((x) => x.c.y > 350).sort((a, b) => a.c.y - b.c.y)[0]; if (m) await tap('C-after-regen-pressure', m.c, { aim: m }); }
writeFileSync(out, JSON.stringify({ game, cases, lab: stats() }, null, 1));
await call('close_playtest', { session: S }); await client.close();
