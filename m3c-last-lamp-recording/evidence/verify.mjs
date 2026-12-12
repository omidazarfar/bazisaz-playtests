// Checks the published recording build (../index.html) as a phone would open it (390×844, touch, Android UA):
//  1. "Play without recording": the game runs and nothing is recorded or kept.
//  2. Consent first, Start, play, REC → mark with a short note, Resume, REC → Stop, Export (download), Discard
//     (confirmed): no recording left in the page, no saved copy, no REC control, nothing to export; a reload shows
//     no saved-recording card.
//  3. No request leaves the file; the REC panel adds no game inputs; the stopped recording validates.
// The share sheet is removed so Export takes the download path; downloads are captured, not written to disk.
// usage: BAZISAZ=/path/to/engine node verify.mjs <outdir>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const engine = process.env.BAZISAZ;
const { launch } = await import(pathToFileURL(resolve(engine, 'scripts/browser.mjs')).href);
const R = await import(pathToFileURL(resolve(engine, 'scripts/recording.mjs')).href);
const out = process.argv[2] ?? '.';
const url = pathToFileURL(resolve('..', 'index.html')).href;
const browser = await launch();
const external = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function phone() {
  const page = await browser.newPage();
  await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile' });
  await page.evaluateOnNewDocument(() => {
    window.__downloads = [];
    try { delete Navigator.prototype.share; delete Navigator.prototype.canShare; } catch { /* absent */ }
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__downloads.push(this.download); return undefined; } return click.call(this); };
    window.confirm = () => true;
  });
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
  page.on('dialog', (d) => d.accept());
  return page;
}
const btn = (page, t) => page.waitForFunction((t) => [...document.querySelectorAll('button')].find((b) => b.textContent === t), { timeout: 30000 }, t).then((h) => h.asElement());
const hasBtn = (page, t) => page.evaluate((t) => [...document.querySelectorAll('button')].some((b) => b.textContent === t), t);
const status = (page) => page.evaluate(() => window.__bazisazRecorder?.status?.() ?? null);
const storageKeys = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => /record/i.test(k)));
async function tapPlay(page) {
  const play = await page.evaluate(() => { const g = window.__game, r = g.app.canvas.getBoundingClientRect(); const e = g.entities.find((x) => x.alive && x.def.tags.includes('btn-play')); if (!e) return null; const p = e.def.fixed ? { x: e.x + e.width / 2, y: e.y + e.height / 2 } : g.worldToScreen({ x: e.x + e.width / 2, y: e.y + e.height / 2 }); return { x: r.left + p.x * r.width / g.view.width, y: r.top + p.y * r.height / g.view.height }; });
  if (play) await page.touchscreen.tap(play.x, play.y);
  return !!play;
}
const result = {};

// 1. Play without recording.
{
  const page = await phone();
  await page.goto(url);
  await (await btn(page, 'Play without recording')).tap();
  await page.waitForFunction(() => window.__game);
  await tapPlay(page);
  await wait(2500);
  result.withoutRecording = {
    gameRuns: await page.evaluate(async () => { const t = window.__game.time; await new Promise((r) => setTimeout(r, 800)); return window.__game.time > t; }),
    recordingInPage: await page.evaluate(() => !!window.__bazisazRecording),
    recControl: await page.evaluate(() => !!document.querySelector('[data-bazisaz-recorder]')),
    keptInStorage: (await storageKeys(page)).length,
  };
  await page.close();
}

// 2. Record, mark with a note, resume, stop, export, discard.
const page = await phone();
await page.goto(url);
const consent = await btn(page, 'Start recording');
const before = await page.evaluate(() => ({ recording: !!window.__bazisazRecording, text: document.querySelector('[data-bazisaz-recorder]')?.innerText ?? document.body.innerText }));
await page.screenshot({ path: resolve(out, 'phone-consent.png') });
await consent.tap();
await page.waitForFunction(() => window.__bazisazRecording && window.__game);
await wait(2500);
await page.screenshot({ path: resolve(out, 'phone-recording.png') });
await tapPlay(page);
await wait(4000);
await page.screenshot({ path: resolve(out, 'phone-playing.png') });
await (await page.$('[data-bazisaz-recorder] button')).tap();
await wait(300);
const pausedAt = await page.evaluate(() => window.__bazisazRecording.inputs.length);
await page.screenshot({ path: resolve(out, 'phone-panel.png') });
await page.type('[data-bazisaz-recorder] input, input[placeholder="Optional short note"]', 'ghost needed two taps');
await (await btn(page, 'Tap didn\'t work')).tap();
await wait(400);
const afterMark = await status(page);
await wait(1500); // playing again after the mark closed the panel
const frameAfterResume = await page.evaluate(() => window.__game.time);
await (await page.$('[data-bazisaz-recorder] button')).tap();
await wait(200);
await (await btn(page, 'Resume')).tap();
await wait(1000);
const resumed = await page.evaluate((f) => window.__game.time > f, frameAfterResume);
await (await page.$('[data-bazisaz-recorder] button')).tap();
await (await btn(page, 'Stop recording')).tap();
await wait(300);
await page.screenshot({ path: resolve(out, 'phone-stopped.png') });
const rec = await page.evaluate(() => JSON.parse(JSON.stringify(window.__bazisazRecording)));
const stopped = await status(page);
await (await btn(page, 'Export file')).tap();
await wait(500);
const downloads = await page.evaluate(() => window.__downloads.slice());
await (await btn(page, 'Discard')).tap();
await wait(500);
const discarded = {
  status: await status(page),
  recordingInPage: await page.evaluate(() => !!window.__bazisazRecording),
  recControl: await page.evaluate(() => !!document.querySelector('[data-bazisaz-recorder]')),
  exportButton: await hasBtn(page, 'Export file'),
  keptInStorage: (await storageKeys(page)).length,
  gameStillRuns: await page.evaluate(async () => { const f = window.__game.time; await new Promise((r) => setTimeout(r, 800)); return window.__game.time > f; }),
};
await page.screenshot({ path: resolve(out, 'phone-discarded.png') });
await page.reload();
await wait(1500);
const reopened = { savedCard: await hasBtn(page, 'Keep it, play without recording'), consentCard: await hasBtn(page, 'Start recording') };
await browser.close();

const v = R.validateRecording(JSON.stringify(rec));
Object.assign(result, {
  consentShownFirst: before.recording === false && /record/i.test(before.text ?? ''),
  externalRequests: external,
  valid: v.ok,
  errors: v.errors ?? [],
  marks: rec.marks.map((m) => ({ type: m.type, note: m.note ?? null })),
  markedThenPlaying: afterMark?.state === 'recording',
  resumedAfterPanel: resumed,
  complete: rec.end?.complete,
  endReason: rec.end?.reason,
  inputsFromRecorderUi: rec.inputs.length - pausedAt, // every tap after the first REC tap was on the recorder's own UI
  stopped: stopped && { state: stopped.state, retention: stopped.retention },
  exportDownloads: downloads,
  discarded,
  reopenedAfterDiscard: reopened,
  build: rec.build,
  projectHash: rec.project.hash,
  playerHashIsEnginePlayer: rec.build?.playerHash === R.playerIdentity(readFileSync(resolve(engine, 'dist/index.html'), 'utf8')),
});
writeFileSync(resolve(out, 'verification.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
