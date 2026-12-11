import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire((process.env.BAZISAZ ?? '../bazisaz') + '/');
const { Client } = req('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = req('@modelcontextprotocol/sdk/client/stdio.js');
const here = process.env.PETAL_WORK ?? process.cwd();
const client = new Client({ name: 'tune', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [(process.env.BAZISAZ ?? '../bazisaz') + '/server/mcp.mjs', '--games', `${here}/games`], env: process.env, stderr: 'pipe' }));
const log = JSON.parse(readFileSync(`${here}/authoring-log.json`, 'utf8'));
const call = async (name, args, phase = 'tuning') => { const t = Date.now(); const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 600000 }); const text = r.content.map((c) => c.text ?? '').join('\n'); log.calls.push({ phase, tool: name, ok: !r.isError, ms: Date.now() - t, bytes: Buffer.byteLength(text) }); if (r.isError) console.log('ERR', text.slice(0, 800)); return text; };
await call('open_game', { name: 'petal-designed' });
const plan = JSON.parse(readFileSync(`${here}/plan.json`, 'utf8'));
plan.objective = 'bank 24 pollen at the lantern before dusk'; plan.win = '24 pollen banked';
writeFileSync(`${here}/plan.json`, JSON.stringify(plan, null, 1));
await call('design_review', { plan, save: true });
const S = 'garden';
console.log(await call('batch_edit', { operations: [
  { op: 'updateRule', scene: S, id: 'bouquet-win', changes: { when: { type: 'variable', name: 'score', op: '>=', value: 24 } } },
  { op: 'updateObject', scene: S, id: 'objective', changes: { visual: { kind: 'text', text: 'POLLEN  {score} / 24', color: '#f3e7c7', size: 36, align: 'center', weight: 'normal' } } },
  { op: 'updateObject', scene: 'title', id: 'title-sub', changes: { visual: { kind: 'text', text: 'Bank 24 pollen at the lantern before dusk.', color: '#f3e7c7', size: 27, align: 'center', weight: 'normal' } } },
  { op: 'updateObject', scene: 'win', id: 'win-sub', changes: { visual: { kind: 'text', text: 'Twenty-four pollen. The lantern glows.', color: '#f3e7c7', size: 27, align: 'center', weight: 'normal' } } }] }));
console.log((await call('check_game', {}, 'verification')).slice(0, 300));
writeFileSync(`${here}/authoring-log.json`, JSON.stringify(log, null, 1));
await client.close();
