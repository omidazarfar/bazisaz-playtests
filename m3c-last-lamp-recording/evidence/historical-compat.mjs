// M3.C-Final: replays the HISTORICAL controlled demo recording (made with the M3.C player, playerHash 1809a76f7948ac)
// against the corrected player, without editing the recording. Exact mode must refuse (different build);
// compatible mode reports whether the gameplay still reproduces. The recording file is read-only here.
// usage: BAZISAZ=/path/to/engine node historical-compat.mjs <project.json> <outdir>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const engine = process.env.BAZISAZ;
const { launch, openPage } = await import(pathToFileURL(resolve(engine, 'scripts/browser.mjs')).href);
const R = await import(pathToFileURL(resolve(engine, 'scripts/recording.mjs')).href);
const [projectFile, outDir] = process.argv.slice(2);
const project = JSON.parse(readFileSync(projectFile, 'utf8'));
const text = readFileSync(resolve(outDir, 'last-lamp-demo.recording.json'), 'utf8');
const rec = JSON.parse(text);
const playerHash = R.playerIdentity(readFileSync(resolve(engine, 'dist/index.html'), 'utf8'));
const url = pathToFileURL(resolve(engine, 'dist/index.html')).href;
const browser = await launch();
const openPlayer = async ({ project: proj, viewport, fill, storage, playOptions }) => {
  const c = await browser.createBrowserContext();
  const played = await openPage(c, url, { project: proj, viewport: { ...viewport, deviceScaleFactor: 1 }, fill, storage, playOptions, manual: true, freshStorage: true, watermark: false, networkDiagnostics: true });
  await played.page.waitForFunction(() => window.__game);
  return { ...played, dispose: () => c.close() };
};
const brief = ({ actualStates, ...r }) => ({ status: r.status, scope: r.scope, claim: r.claim, reason: r.reason ?? null, coverage: r.coverage ?? null, mark: r.mark ?? null });
const v = R.validateRecording(text);
const exact = brief(await R.replayRecording({ recording: rec, project, playerHash, openPlayer, mode: 'exact' }));
const compatible = brief(await R.replayRecording({ recording: rec, project, playerHash, openPlayer, mode: 'compatible' }));
const mark = brief(await R.replayRecording({ recording: rec, project, playerHash, openPlayer, mode: 'compatible', mark: rec.marks[0].id }));
await browser.close();
const result = {
  label: 'historical M3.C controlled demo (not the owner\'s session), replayed against the corrected M3.C-Final player; recording not edited',
  recordedPlayerHash: rec.build?.playerHash, currentPlayerHash: playerHash,
  valid: v.ok, errors: v.errors ?? [], exact, compatible, mark,
};
writeFileSync(resolve(outDir, 'historical-compat.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ valid: result.valid, exact: exact.status, compatible: [compatible.status, compatible.claim], mark: [mark.status, mark.claim] }));
