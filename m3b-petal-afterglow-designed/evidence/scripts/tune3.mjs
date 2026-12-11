// Fairness repair found by the Lab: new threats appeared at full strength without warning. Each new threat now shows
// faded and harmless for 2 s, then is armed (safe-new-hazard / escalating-threat guidance).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire((process.env.BAZISAZ ?? '../bazisaz') + '/');
const { Client } = req('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = req('@modelcontextprotocol/sdk/client/stdio.js');
const here = process.env.PETAL_WORK ?? process.cwd();
const client = new Client({ name: 'tune3', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [(process.env.BAZISAZ ?? '../bazisaz') + '/server/mcp.mjs', '--games', `${here}/games`], env: process.env, stderr: 'pipe' }));
const log = JSON.parse(readFileSync(`${here}/authoring-log.json`, 'utf8'));
const call = async (name, args, phase = 'repair') => { const t = Date.now(); const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 600000 }); const text = r.content.map((c) => c.text ?? '').join('\n'); log.calls.push({ phase, tool: name, ok: !r.isError, ms: Date.now() - t, bytes: Buffer.byteLength(text) }); if (r.isError) console.log('ERR', text.slice(0, 1500)); return text; };
await call('open_game', { name: 'petal-designed' });
for (const name of ['eastArmed', 'creeperArmed']) await call('add_value', { name, initial: 0 });
const S = 'garden', ref = (id) => ({ by: 'id', id }), tag = (t) => ({ by: 'tag', tag: t });
const loss = (first) => [
  { type: 'setVariable', name: 'lives', op: 'subtract', amount: 1 }, { type: 'setVariable', name: 'carry', op: 'set', amount: 0 }, { type: 'setVariable', name: 'golden', op: 'set', amount: 0 },
  { type: 'feedback', event: 'damage', target: 'first', color: '#d68488' }, { type: 'floatText', target: 'first', text: 'Pollen lost', color: '#d68488', size: 30 },
  { type: 'moveTo', target: 'first', x: 330, y: 850 }];
console.log(await call('batch_edit', { operations: [
  { op: 'updateObject', scene: S, id: 'bramble-east', changes: { tags: ['bramble-east'] } },
  { op: 'updateObject', scene: S, id: 'creeper', changes: { tags: ['creeper'] } },
  { op: 'addRule', scene: S, value: { id: 'east-loss', when: { type: 'touch', a: tag('player'), b: tag('bramble-east') }, condition: { name: 'eastArmed', op: '==', value: 1 }, then: loss() } },
  { op: 'addRule', scene: S, value: { id: 'creeper-loss', when: { type: 'touch', a: tag('player'), b: tag('creeper') }, condition: { name: 'creeperArmed', op: '==', value: 1 }, then: loss() } },
  { op: 'updateRule', scene: S, id: 'second-watch', changes: { then: [
    { type: 'setOpacity', target: ref('bramble-east'), opacity: 0.35 }, { type: 'show', target: ref('bramble-east') },
    { type: 'setText', target: ref('danger-label'), text: 'Second watch · a bramble climbs the east wall' },
    { type: 'floatText', target: ref('bramble-east'), text: 'A new bramble!', color: '#d68488', size: 32 },
    { type: 'setValue', target: ref('gold-1'), name: 'ready', op: 'set', amount: 0 }, { type: 'setOpacity', target: ref('gold-1'), opacity: 0 },
    { type: 'setValue', target: ref('gold-2'), name: 'ready', op: 'set', amount: 1 }, { type: 'setOpacity', target: ref('gold-2'), opacity: 1 },
    { type: 'wait', seconds: 2 }, { type: 'setOpacity', target: ref('bramble-east'), opacity: 1 }, { type: 'setVariable', name: 'eastArmed', op: 'set', amount: 1 }] } },
  { op: 'updateRule', scene: S, id: 'third-watch', changes: { then: [
    { type: 'setOpacity', target: ref('creeper'), opacity: 0.35 }, { type: 'show', target: ref('creeper') },
    { type: 'setText', target: ref('danger-label'), text: 'Third watch · the brambles quicken, one creeps after you' },
    { type: 'floatText', target: ref('creeper'), text: 'It follows you!', color: '#d68488', size: 32 },
    { type: 'setValue', target: ref('gold-2'), name: 'ready', op: 'set', amount: 0 }, { type: 'setOpacity', target: ref('gold-2'), opacity: 0 },
    { type: 'setValue', target: ref('gold-3'), name: 'ready', op: 'set', amount: 1 }, { type: 'setOpacity', target: ref('gold-3'), opacity: 1 },
    { type: 'wait', seconds: 2 }, { type: 'setOpacity', target: ref('creeper'), opacity: 1 }, { type: 'setValue', target: ref('creeper'), name: 'state', op: 'set', amount: 1 }, { type: 'setVariable', name: 'creeperArmed', op: 'set', amount: 1 },
    { type: 'setBehavior', target: ref('thorn'), behavior: 'patrol', setting: 'speed', op: 'multiply', amount: 1.4 },
    { type: 'setBehavior', target: ref('bramble-east'), behavior: 'patrol', setting: 'speed', op: 'multiply', amount: 1.3 }] } }] }));
console.log((await call('check_game', {}, 'verification')).slice(0, 400));
const rev = JSON.parse(await call('design_review', {}, 'design'));
console.log(JSON.stringify(rev.concerns.map((c) => c.id)), JSON.stringify(rev.facts.perScene[0]));
writeFileSync(`${here}/authoring-log.json`, JSON.stringify(log, null, 1));
await client.close();
