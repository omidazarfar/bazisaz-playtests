// Last Lamp gameplay diagnosis through the official MCP Playtest Lab (phone-portrait layout, realistic taps,
// no state injection). Each attack attempt is classified from the Lab's own evidence: rule counters of the beam rule
// (trigger matched / condition passed / otherwise), the selected shade's health before/after, oil before/after,
// input selection counters and feedback events.
// usage: node diag.mjs <game> <policy> <seed> <out.json>
import { writeFileSync } from 'node:fs';
import { connect } from './mcp.mjs';
const [game, policy, seedArg, out] = process.argv.slice(2);
let seed = Number(seedArg ?? 1); const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const P = {
  // reaction: frames between decisions; err: px of aim error; flareAt: shades on screen to fire a flare (0 = never);
  // cask: chance to go for a visible cask; keep: oil kept back (selective players hold oil for close shades)
  frequent: { reaction: 18, err: 6, flareAt: 0, cask: 0.9, near: 9999 },
  selective: { reaction: 24, err: 8, flareAt: 0, cask: 0.9, near: 620 },
  mixed: { reaction: 22, err: 8, flareAt: 5, cask: 0.9, near: 9999 },
  imperfect: { reaction: 36, err: 22, flareAt: 7, cask: 0.4, near: 9999 },
  // a person under pressure: reacts late, taps shades already close to the lamp, taps twice in a row
  slow: { reaction: 48, err: 26, flareAt: 0, cask: 0.3, near: 9999 },
  idle: { reaction: 30, err: 0, flareAt: 0, cask: 0, near: -99999 },
  spam: { reaction: 30, err: 20, flareAt: 6, cask: 0.5, near: 520, double: true },
}[policy];
const BEAM = 'rule-tc7ccz';
const { client, call, stats } = await connect(process.env.GAMES ?? process.cwd() + '/games');
await call('open_game', { name: game });
const S = (await call('start_playtest', { layout: 'phone-portrait' })).session;
await call('advance_playtest', { session: S, frames: 25, inputs: [{ frame: 24, type: 'tap', x: 360, y: 1036 }] });
await call('advance_playtest', { session: S, frames: 20 });
const look = async (diag = []) => {
  const o = await call('observe_playtest', { session: S, mode: 'state', tags: ['shade', 'lamp', 'cask'], limit: 32, fields: ['x', 'y', 'width', 'height', 'health', 'values', 'visible'], variables: ['wave', 'lives', 'time', 'score'], diagnostics: diag, ...(diag.includes('rules') ? { ruleIds: [BEAM, 'flare', 'cask-tap'] } : {}) });
  if (o.error) return { ended: o.error.includes('win') || o.error.includes('k57yjg') ? 'win' : 'lost', raw: o.error.slice(0, 200) };
  if (o.scene !== 'level-1') return { ended: o.scene === 'scene-k57yjg' ? 'win' : 'lost', scene: o.scene, variables: o.variables };
  const lamp = o.entities.find((e) => e.definition === 'lamp');
  const shades = o.entities.filter((e) => e.tags?.includes('shade') || ['obj-rzx43n', 'wisp', 'brute', 'crawler'].includes(e.definition));
  const casks = o.entities.filter((e) => e.definition === 'cask');
  return { o, frame: o.frame, cam: o.camera, oil: lamp?.values?.oil, wave: o.variables.wave, lives: o.variables.lives, time: o.variables.time, score: o.variables.score, shades, casks, rules: o.rules?.rules, input: o.input, feedback: o.feedback?.recent ?? [] };
};
const rule = (st, id) => st.rules?.find((r) => r.rule === id) ?? { matched: 0, conditionPassed: 0, conditionFailed: 0, otherwiseExecuted: 0 };
const center = (e, cam) => ({ x: e.x + e.width / 2 - cam.x, y: e.y + e.height / 2 - cam.y });
const attempts = [], timeline = [], hits = [];
let st = await look(['rules', 'input', 'feedback']);
let prevLives = st.lives, flares = 0, flareFails = 0, casksTaken = 0;
while (!st.ended && st.frame < 45 + 60 * 64) {
  timeline.push({ f: st.frame, t: st.time, wave: st.wave, oil: st.oil, shades: st.shades.length, brutes: st.shades.filter((s) => s.definition === 'brute').length, lives: st.lives });
  // choose an action
  let tap = null, kind = 'beam', target = null;
  const lampY = 250;
  const visibleCask = st.casks.find((c) => c.x > 20 && c.x < 640 && center(c, st.cam).y < (st.o.view?.height ?? 1558) - 12);
  if (P.flareAt && st.oil >= 5 && st.shades.length >= P.flareAt) { tap = { x: 600, y: 195 }; kind = 'flare'; }
  else if (visibleCask && st.oil <= 3 && rand() < P.cask) { target = visibleCask; tap = center(visibleCask, st.cam); kind = 'cask'; }
  else {
    const viewH = st.o.view?.height ?? 1558;
    const near = st.shades.filter((s) => s.y - lampY < P.near && center(s, st.cam).y < viewH - 12 && center(s, st.cam).y > 0).sort((a, b) => a.y - b.y);
    if (near.length) { target = near[0]; tap = center(target, st.cam); }
  }
  if (!tap) { await call('advance_playtest', { session: S, frames: P.reaction }); st = await look(['rules', 'input', 'feedback']); continue; }
  tap = { x: tap.x + (rand() * 2 - 1) * P.err, y: tap.y + (rand() * 2 - 1) * P.err };
  const before = st;
  const hp = Object.fromEntries(before.shades.map((s) => [s.instance, s.health]));
  await call('advance_playtest', { session: S, frames: P.double && kind === 'beam' ? 9 : 3, inputs: [{ frame: before.frame, type: 'tap', x: tap.x, y: tap.y }, ...(P.double && kind === 'beam' ? [{ frame: before.frame + 6, type: 'tap', x: tap.x, y: tap.y + 4 }] : [])] });
  const after = await look(['rules', 'input', 'feedback']);
  if (after.ended) { st = after; break; }
  const d = (id, k) => rule(after, id)[k] - rule(before, id)[k];
  const changed = after.shades.filter((s) => hp[s.instance] !== undefined && s.health < hp[s.instance]).map((s) => ({ instance: s.instance, def: s.definition, before: hp[s.instance], after: s.health }));
  const gone = before.shades.filter((s) => !after.shades.some((a) => a.instance === s.instance)).map((s) => ({ instance: s.instance, def: s.definition, before: s.health }));
  let outcome;
  if (kind === 'flare') { outcome = d('flare', 'conditionPassed') ? 'flare' : 'flare-refused'; if (outcome === 'flare') flares++; else flareFails++; }
  else if (kind === 'cask') { outcome = d('cask-tap', 'matched') ? 'cask' : 'cask-missed'; if (outcome === 'cask') casksTaken++; }
  else if (P.double && d(BEAM, 'matched') === 2) outcome = d(BEAM, 'conditionFailed') === 2 ? 'no-oil-x2' : d(BEAM, 'conditionFailed') === 1 ? 'one-beam-one-no-oil' : changed.length || gone.length ? 'two-beams' : 'two-beams-no-change';
  else if (!d(BEAM, 'matched')) outcome = 'no-target-selected';
  else if (d(BEAM, 'conditionFailed') || d(BEAM, 'otherwiseExecuted')) outcome = 'no-oil';
  else if (gone.length && !changed.length) outcome = 'kill';
  else if (changed.length) outcome = 'hit-not-dead';
  else outcome = 'beam-ran-no-change';
  attempts.push({ frame: before.frame, wave: before.wave, time: before.time, kind, outcome, oilBefore: before.oil, oilAfter: after.oil, aimed: target ? { instance: target.instance, def: target.definition, health: target.health } : null, tap: { x: Math.round(tap.x), y: Math.round(tap.y) }, changed, gone: gone.slice(0, 3), near: before.shades.filter((s) => target && Math.hypot(s.x - target.x, s.y - target.y) < 120).length, feedback: after.feedback.filter((e) => e.time > (before.o.sceneTime ?? 0)).map((e) => e.event), input: after.input && before.input ? { exact: after.input.exact - before.input.exact, padded: after.input.padded - before.input.padded, assisted: after.input.assisted - before.input.assisted } : null });
  if (after.lives < prevLives) hits.push({ frame: after.frame, wave: after.wave, lives: after.lives }); prevLives = after.lives;
  const rest = Math.max(0, P.reaction - (P.double && kind === 'beam' ? 9 : 3));
  if (rest) { await call('advance_playtest', { session: S, frames: rest }); st = await look(['rules', 'input', 'feedback']); if (!st.ended && st.lives < prevLives) { hits.push({ frame: st.frame, wave: st.wave, lives: st.lives }); prevLives = st.lives; } }
  else st = after;
}
let retry = null;
if (st.ended) {
  const e = await call('observe_playtest', { session: S, mode: 'state', variables: ['wave', 'lives', 'time', 'score'] });
  const cam = e.camera ?? { x: 0, y: 0 };
  await call('advance_playtest', { session: S, frames: 30 });
  await call('advance_playtest', { session: S, frames: 10, inputs: [{ frame: e.frame + 30, type: 'tap', x: 360 - cam.x, y: 794 - cam.y }] });
  const a = await call('observe_playtest', { session: S, mode: 'state', variables: ['wave', 'lives', 'time', 'score'] });
  retry = { endScene: e.scene, endVars: e.variables, camera: cam, afterScene: a.scene, afterVars: a.variables };
}
const oilZero = {}; for (const t of timeline) { const k = `w${t.wave}`; oilZero[k] ??= { samples: 0, zero: 0, maxShades: 0 }; oilZero[k].samples++; if (t.oil === 0) oilZero[k].zero++; oilZero[k].maxShades = Math.max(oilZero[k].maxShades, t.shades); }
const by = {};
for (const a of attempts) { const k = `w${a.wave}`; (by[k] ??= {}); by[k][a.outcome] = (by[k][a.outcome] ?? 0) + 1; }
const result = { retry, game, policy, seed: Number(seedArg ?? 1), end: st.ended ?? 'timeout', endFrame: st.frame ?? null, outcomes: by, oilZero, hits, flares, flareFails, casksTaken, attempts, timeline, lab: stats() };
writeFileSync(out, JSON.stringify(result, null, 1));
console.log(JSON.stringify({ retry, policy, seed: result.seed, end: result.end, endFrame: result.endFrame, hits: hits.length, flares, casksTaken, outcomes: by, oilZero, lab: stats() }));
await call('close_playtest', { session: S }); await client.close();
