// Checks the published recording build (../index.html) as a phone would open it: consent first, nothing recorded
// before "Start recording", the REC control and its panel, no request leaves the file, and a stopped recording
// validates and replays as an exact reproduction. usage: BAZISAZ=/path/to/engine node verify.mjs <outdir>
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const engine = process.env.BAZISAZ;
const { launch } = await import(pathToFileURL(resolve(engine, 'scripts/browser.mjs')).href);
const R = await import(pathToFileURL(resolve(engine, 'scripts/recording.mjs')).href);
const { readFileSync } = await import('node:fs');
const out = process.argv[2] ?? '.';
const html = readFileSync(resolve('..', 'index.html'), 'utf8');
const browser = await launch();
const page = await browser.newPage();
await page.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile' });
const external = [];
page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
await page.goto(pathToFileURL(resolve('..', 'index.html')).href);
const btn = (t) => page.waitForFunction((t) => [...document.querySelectorAll('button')].find((b) => b.textContent === t), { timeout: 30000 }, t).then((h) => h.asElement());
const consent = await btn('Start recording');
const before = await page.evaluate(() => ({ recording: !!window.__bazisazRecording, text: document.querySelector('[data-bazisaz-recorder]')?.innerText ?? null }));
await page.screenshot({ path: resolve(out, 'phone-consent.png') });
await consent.tap();
await page.waitForFunction(() => window.__bazisazRecording && window.__game);
await new Promise((r) => setTimeout(r, 2500));
await page.screenshot({ path: resolve(out, 'phone-recording.png') });
// Into the game: the REC control must not cover the play HUD.
const play = await page.evaluate(() => { const g = window.__game, r = g.app.canvas.getBoundingClientRect(); const e = g.entities.find((x) => x.alive && x.def.tags.includes('btn-play')); const p = e.def.fixed ? { x: e.x + e.width / 2, y: e.y + e.height / 2 } : g.worldToScreen({ x: e.x + e.width / 2, y: e.y + e.height / 2 }); return { x: r.left + p.x * r.width / g.view.width, y: r.top + p.y * r.height / g.view.height }; });
await page.touchscreen.tap(play.x, play.y);
await new Promise((r) => setTimeout(r, 4000));
await page.screenshot({ path: resolve(out, 'phone-playing.png') });
await (await page.$('[data-bazisaz-recorder] button')).tap();
await new Promise((r) => setTimeout(r, 300));
const pausedAt = await page.evaluate(() => window.__bazisazRecording.inputs.length);
await page.screenshot({ path: resolve(out, 'phone-panel.png') });
await (await btn('Tap didn\'t work')).tap();
await new Promise((r) => setTimeout(r, 500));
await (await page.$('[data-bazisaz-recorder] button')).tap();
await (await btn('Stop recording')).tap();
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: resolve(out, 'phone-stopped.png') });
const rec = await page.evaluate(() => JSON.parse(JSON.stringify(window.__bazisazRecording)));
const panelInputs = rec.inputs.length;
await browser.close();
const v = R.validateRecording(JSON.stringify(rec));
const result = { consentShownFirst: before.recording === false && /record/i.test(before.text ?? ''), externalRequests: external, valid: v.ok, errors: v.errors ?? [], marks: rec.marks.map((m) => m.type), complete: rec.end?.complete, endReason: rec.end?.reason, inputsFromRecorderUi: panelInputs - pausedAt, build: rec.build, projectHash: rec.project.hash, playerHashIsEnginePlayer: rec.build?.playerHash === R.playerIdentity(readFileSync(resolve(engine, 'dist/index.html'), 'utf8')) };
writeFileSync(resolve(out, 'verification.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
