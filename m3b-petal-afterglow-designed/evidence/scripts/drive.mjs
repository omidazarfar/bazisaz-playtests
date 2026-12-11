// M3.B B5 experiment 1: Petal Afterglow redesigned through the official MCP tools only (no file edits by hand).
// Every call is logged with its response bytes, time and result.
import { mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const req = createRequire((process.env.BAZISAZ ?? '../bazisaz') + '/');
const { Client } = req('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = req('@modelcontextprotocol/sdk/client/stdio.js');
const here = process.env.PETAL_WORK ?? process.cwd();
const games = resolve(here, 'games'); mkdirSync(games, { recursive: true });
copyFileSync((process.env.PLAYTESTS ?? '..') + '/m3a-petal-afterglow/project.json', resolve(games, 'petal-designed.json'));
const client = new Client({ name: 'm3b-petal', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [(process.env.BAZISAZ ?? '../bazisaz') + '/server/mcp.mjs', '--games', games], env: process.env, stderr: 'pipe' }));
const log = []; const t0 = Date.now();
const call = async (name, args = {}, phase = 'authoring') => {
  const t = Date.now(); const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 600000 });
  const text = r.content.map((c) => c.text ?? '').join('\n');
  log.push({ phase, tool: name, ok: !r.isError, ms: Date.now() - t, bytes: Buffer.byteLength(text) + r.content.filter((c) => c.type === 'image').reduce((n, c) => n + c.data.length, 0) });
  if (r.isError) console.log('ERR', name, text.slice(0, 1500));
  return { ok: !r.isError, text, data: r.structuredContent };
};
const P = JSON.parse(readFileSync(resolve(here, 'plan.json'), 'utf8'));
const OPS = JSON.parse(readFileSync(resolve(here, 'ops.json'), 'utf8'));
const ART = JSON.parse(readFileSync(resolve(here, 'art.json'), 'utf8'));
try {
  await call('read_guide', { topic: 'game-design' }, 'discovery');
  await call('suggest_structure', { genre: 'one-touch', input: 'drag', objective: 'collect' }, 'discovery');
  await call('read_guide', { topic: 'genre-one-touch' }, 'discovery');
  await call('read_guide', { topic: 'compose' }, 'discovery');
  await call('read_guide', { topic: 'risk-reward-bonus' }, 'discovery');
  await call('open_game', { name: 'petal-designed' });
  const before = await call('design_review', {}, 'design');
  writeFileSync(resolve(here, 'review-before.json'), JSON.stringify(before.data, null, 1));
  const saved = await call('design_review', { plan: P, save: true }, 'design');
  if (!saved.ok) throw new Error('plan');
  await call('change_value', { name: 'dusk', changes: { initial: 60 } });
  for (const [name, initial] of [['carry', 0], ['lives', 3], ['golden', 0], ['banked', 0], ['watch', 1]]) await call('add_value', { name, initial });
  // Known limitation (M3A-FINAL-REVIEW: browser-dependent byte-exact raster proof): the published PNGs were rasterized
  // by another browser build, so restricted provenance refuses them here. Re-authoring the same vector declarations
  // (replace:true) is the official repair; the shapes are unchanged.
  const original = JSON.parse(readFileSync((process.env.PLAYTESTS ?? '..') + '/m3a-petal-afterglow/art-pack.json', 'utf8'));
  const redo = await call('author_art_pack', { ...original, replace: true }, 'repair');
  if (!redo.ok) throw new Error('re-author');
  const art = await call('author_art_pack', ART);
  if (!art.ok) throw new Error('art');
  const dry = await call('batch_edit', { operations: OPS, dryRun: true });
  if (!dry.ok) throw new Error('dry');
  const made = await call('batch_edit', { operations: OPS });
  if (!made.ok) throw new Error('batch');
  const check = await call('check_game', {}, 'verification');
  console.log(check.text.slice(0, 1500));
  const after = await call('design_review', {}, 'design');
  writeFileSync(resolve(here, 'review-after.json'), JSON.stringify(after.data, null, 1));
  console.log(JSON.stringify(after.data.concerns.map((c) => [c.id, c.explained])), JSON.stringify(after.data.facts.perScene));
} finally {
  writeFileSync(resolve(here, 'authoring-log.json'), JSON.stringify({ elapsedMs: Date.now() - t0, calls: log }, null, 1));
  await client.close();
}
