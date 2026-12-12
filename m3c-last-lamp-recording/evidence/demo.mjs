// M3.C controlled demonstration on Last Lamp Final (NOT the owner's session): a scripted player uses the real
// recording build in headless Chromium with trusted touch input, then the official replay tools reproduce it.
// usage: BAZISAZ=/path/to/engine node demo.mjs <project.json> <outdir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const engine = process.env.BAZISAZ ?? resolve(process.cwd(), '../bazisaz');
const { launch, openPage } = await import(pathToFileURL(resolve(engine, 'scripts/browser.mjs')).href);
const R = await import(pathToFileURL(resolve(engine, 'scripts/recording.mjs')).href);
const [projectFile, outDir] = process.argv.slice(2);
const project = JSON.parse(readFileSync(projectFile, 'utf8'));
mkdirSync(outDir, { recursive: true });
const playerHtml = readFileSync(resolve(engine, 'dist/index.html'), 'utf8');
const playerHash = R.playerIdentity(playerHtml);
const url = pathToFileURL(resolve(engine, 'dist/index.html')).href;
const browser = await launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// REUSE=1 analyses the recording already in <outdir> without recording again.
let rec; const log = [];
if (process.env.REUSE) {
  rec = JSON.parse(readFileSync(resolve(outDir, 'last-lamp-demo.recording.json'), 'utf8'));
  log.push(...JSON.parse(readFileSync(resolve(outDir, 'demo-summary.json'), 'utf8')).steps);
} else {
  // ---- 1. record (the real recording player, trusted CDP touches) ----
  const ctx = await browser.createBrowserContext();
  const { page } = await openPage(ctx, url, { project, viewport: { width: 390, height: 844, deviceScaleFactor: 1, hasTouch: true }, fill: true, recorder: true, freshStorage: true, watermark: false });
  await page.evaluate((h) => (window.__BAZISAZ_BUILD__ = { playerHash: h, engine: 'm3c-demo' }), playerHash);
  const button = async (text) => { const h = await page.waitForFunction((t) => [...document.querySelectorAll('button')].find((b) => b.textContent === t), { timeout: 60000 }, text); await h.asElement().click(); };
  await button('Start recording');
  await page.waitForFunction(() => window.__bazisazRecording && window.__game);
  const look = () => page.evaluate(() => {
    const g = window.__game, r = g.app.canvas.getBoundingClientRect();
    const sc = (e) => { const p = e.def.fixed ? { x: e.x + e.width / 2, y: e.y + e.height / 2 } : g.worldToScreen({ x: e.x + e.width / 2, y: e.y + e.height / 2 }); return { x: r.left + p.x * r.width / g.view.width, y: r.top + p.y * r.height / g.view.height }; };
    const lamp = g.entities.find((e) => e.alive && e.def.id === 'lamp');
    return {
      scene: g.scene.id, frame: window.__bazisazRecording.inputs.length,
      oil: lamp?.values.get('oil'),
      play: g.entities.filter((e) => e.alive && e.def.tags.includes('btn-play')).map(sc)[0] ?? null,
      flare: g.entities.filter((e) => e.alive && e.def.id === 'flare-btn').map(sc)[0] ?? null,
      shades: g.entities.filter((e) => e.alive && e.def.tags.includes('shade')).map((e) => ({ id: e.def.id, uid: g.uids.get(e), health: e.health, ...sc(e) })).filter((s) => s.y > 260 && s.y < r.bottom - 40),
    };
  });
  const tap = (p) => page.touchscreen.tap(p.x, p.y);
  let s = await look();
  // The game ignores taps in a scene's first 0.35 s (TAP_GRACE); a person waits a moment too.
  await sleep(1500);
  await tap(s.play); await sleep(1500);
  const stage = (x) => process.stderr.write(`[demo] ${x} scene=${s?.scene} oil=${s?.oil}\n`);
const until = async (pred, ms = 20000) => { const end = Date.now() + ms; for (;;) { s = await look(); if (pred(s) || Date.now() > end) return s; await sleep(100); } };
  // successful attacks
  for (let i = 0; i < 4; i++) { s = await until((x) => x.shades.length > 0); if (!s.shades.length) { console.log('no shades', JSON.stringify(s)); break; } const t = s.shades[0]; await tap(t); log.push({ step: 'beam', target: t.id, oilBefore: s.oil }); await sleep(300); }
  stage('beams done');
// drain the lamp: FLARE, then beams until no oil is left
  s = await until((x) => x.oil >= 5, 15000); await tap(s.flare); log.push({ step: 'flare', oilBefore: s.oil }); await sleep(300);
  s = await look();
  // Keep beaming: oil falls to 0 and stays near it, so some taps arrive with none left. The script's reading can be a
  // frame or two stale (the game keeps stepping); which taps were refused is decided afterwards from the replayed state.
  let atZero = 0;
  for (let guard = 0; guard < 150 && atZero < 3; guard++) {
    s = await until((x) => x.shades.length > 0, 8000);
    if (!s.shades.length) continue;
    await tap(s.shades[0]);
    log.push({ step: s.oil > 0 ? 'beam-drain' : 'tap-seen-at-zero-oil', target: s.shades[0].id, oilSeenByScript: s.oil });
    if (s.oil === 0) atZero++;
    await sleep(40);
  }
  stage('drained');
  await sleep(80);
  await (await page.$('[data-bazisaz-recorder] button')).click();
  stage("marked?");
  await button("Tap didn't work"); stage('marked');
  // regeneration, then a successful attack again; a brute taken down hit by hit when one comes
  s = await until((x) => x.oil >= 1, 5000); s = await until((x) => x.shades.length > 0, 8000); if (s.shades.length) { await tap(s.shades[0]); log.push({ step: 'beam-after-regen', oilBefore: s.oil }); }
  s = await until((x) => x.shades.some((y) => y.id === 'brute') && x.oil >= 3, 30000);
  const brute = s.shades.find((y) => y.id === 'brute');
  if (brute) for (let i = 0; i < 3; i++) { s = await look(); const b = s.shades.find((y) => y.uid === brute.uid); if (!b) break; await tap(b); log.push({ step: 'brute-hit', health: b.health, oilBefore: s.oil }); await sleep(250); }
  await sleep(1000);
  await (await page.$('[data-bazisaz-recorder] button')).click();
  await button('Stop recording');
  rec = await page.evaluate(() => JSON.parse(JSON.stringify(window.__bazisazRecording)));
  await ctx.close();
  writeFileSync(resolve(outDir, 'last-lamp-demo.recording.json'), JSON.stringify(rec));
}


// ---- 2. replay three times, inspect the mark, propose a regression ----
const openPlayer = async ({ project: proj, viewport, fill, storage, playOptions }) => {
  const c = await browser.createBrowserContext();
  const played = await openPage(c, url, { project: proj, viewport: { ...viewport, deviceScaleFactor: 1 }, fill, storage, playOptions, manual: true, freshStorage: true, watermark: false, networkDiagnostics: true });
  await played.page.waitForFunction(() => window.__game);
  return { ...played, dispose: () => c.close() };
};
const replays = [];
for (let i = 0; i < 3; i++) { const { actualStates, ...r } = await R.replayRecording({ recording: rec, project, playerHash, openPlayer }); replays.push(r); }
const m = rec.marks[0];
const ctxMark = R.markContext(rec, m.id, 120);
const at = await R.replayRecording({ recording: rec, project, playerHash, openPlayer, stopAt: m.frame, collect: [m.frame] });
const state = at.actualStates[m.frame];
const lamp = state.objects.find((o) => o[1] === 'lamp');
const oilAtMark = lamp?.[11].find(([k]) => k === 'oil')?.[1];
// The refused tap: the last finger down before the mark; the successful one: the first after it.
// A state collected at frame N is the state before that frame's inputs apply; N+1 shows their effect.
const downs = rec.inputs.filter((e) => e.type === 'pointerDown');
const candidates = downs.filter((e) => e.frame < m.frame && e.frame > m.frame - 400).map((e) => e.frame);
const probe = await R.replayRecording({ recording: rec, project, playerHash, openPlayer, stopAt: m.frame, collect: candidates.flatMap((f) => [f, f + 1]) });
const oilAt = (st) => st.objects.find((o) => o[1] === 'lamp')?.[11].find(([k]) => k === 'oil')?.[1];
const refused = candidates.find((f) => oilAt(probe.actualStates[f]) === 0 && oilAt(probe.actualStates[f + 1]) === 0);
if (refused === undefined) throw new Error('no refused tap in this recording: record again');
const regen = downs.find((e) => e.frame > m.frame)?.frame ?? null;
const frames = [refused, refused + 1, refused + 3, ...(regen === null ? [] : [regen, regen + 1, regen + 3])];
const around = await R.replayRecording({ recording: rec, project, playerHash, openPlayer, stopAt: Math.max(...frames), collect: frames });
const SHADES = ['obj-rzx43n', 'wisp', 'brute'];
const view = (f) => { const st = around.actualStates[f]; const l = st.objects.find((o) => o[1] === 'lamp'); return { frame: f, oil: l?.[11].find(([k]) => k === 'oil')?.[1], shadeHealth: st.objects.filter((o) => SHADES.includes(o[1])).reduce((n, o) => n + o[9], 0), shades: st.objects.filter((o) => SHADES.includes(o[1])).length }; };
const taps = { refused: [refused, refused + 1, refused + 3].map(view), afterRegen: regen === null ? null : [regen, regen + 1, regen + 3].map(view) };
const scriptBelief = log.filter((x) => x.step === 'tap-seen-at-zero-oil');
const fixture = R.proposeRegression(rec, { frame: refused + 1, assertions: [{ path: 'object.lamp.values.oil', op: '==', value: 0 }], expected: 'a beam needs oil; at 0 oil a tap on a shade is refused: no oil is spent, no damage is done, and the game says "No oil!" at the finger', failing: 'controlled demonstration: no defect; documents the refused-tap state the player marked', title: 'Last Lamp Final: tap refused at 0 oil (controlled demo)' });
const run = await R.runRegression({ fixture, recording: rec, project, playerHash, openPlayer, mode: 'exact' });
const summary = {
  label: 'CONTROLLED DEMONSTRATION by a scripted player in headless Chromium; not the owner\'s session',
  project: rec.project, build: rec.build, frames: rec.end.frame, inputs: rec.inputs.length, bytes: JSON.stringify(rec).length, marks: rec.marks.map((x) => ({ id: x.id, type: x.type, frame: x.frame })),
  steps: log, replays: replays.map((r) => ({ status: r.status, checkpoints: r.checkpoints, finalHash: r.finalHash, wallSeconds: r.wallSeconds })),
  taps, refusedTapFrame: refused, scriptBelief, note: 'The script read oil from the live page while the game kept stepping; the replayed state, not that reading, says which tap was refused.',
  mark: { ...ctxMark.mark, inputsBefore: ctxMark.inputsBefore.slice(-6), sameAsRecorded: JSON.stringify(state) === JSON.stringify(m.state), oilAtMark, shadesAtMark: state.objects.filter((o) => ['obj-rzx43n', 'wisp', 'brute'].includes(o[1])).map((o) => ({ uid: o[0], id: o[1], health: o[9], y: o[3] })) },
  regression: { fixture, run: { status: run.status, results: run.results } },
};
writeFileSync(resolve(outDir, 'demo-summary.json'), JSON.stringify(summary, null, 2));
writeFileSync(resolve(outDir, 'last-lamp-demo.regression.json'), JSON.stringify(fixture, null, 2));
console.log(JSON.stringify({ replays: summary.replays.map((r) => r.status), mark: summary.mark.sameAsRecorded, oilAtMark, refused: taps.refused.map((t) => t.oil), regression: run.status, steps: log.length }));
await browser.close();
