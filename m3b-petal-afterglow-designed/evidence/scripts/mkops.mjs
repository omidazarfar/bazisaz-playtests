import { writeFileSync } from 'node:fs';
const S = 'garden';
const txt = (id, x, y, text, color, size, extra = {}) => ({ op: 'addObject', scene: S, value: { id, name: id, x, y, width: 0, height: 0, visual: { kind: 'text', text, color, size, align: 'center', weight: 'normal', ...extra }, tags: [], visible: true, behaviors: [], fixed: true } });
const upd = (id, changes, scene = S) => ({ op: 'updateObject', scene, id, changes });
const rule = (id, when, then, condition = null, also) => ({ op: 'addRule', scene: S, value: { id, when, condition, ...(also ? { also } : {}), then } });
const ref = (id) => ({ by: 'id', id });
const tag = (t) => ({ by: 'tag', tag: t });
const v = (name, op, value) => ({ name, op, value });
const ops = [];
// Values (the project's variables are edited through updateScene? no: variables are game-level) — see note below.
// Layout: HUD texts, lantern, beds (blossoms with their own ready value), gold blooms, brambles, creeper.
ops.push(upd('objective', { visual: { kind: 'text', text: 'POLLEN  {score} / 15', color: '#f3e7c7', size: 36, align: 'center', weight: 'normal' } }));
ops.push(upd('clock', { y: 108, visual: { kind: 'text', text: 'Dusk in {dusk}   ·   Petals {lives}', color: '#e3bd7a', size: 26, align: 'center', weight: 'normal' } }));
ops.push(txt('carry-text', 360, 150, 'Carrying {carry} / 3', '#f3e7c7', 26));
ops.push(upd('danger-label', { y: 200, visual: { kind: 'text', text: 'First watch · one bramble sweeps the path', color: '#d68488', size: 23, align: 'center', weight: 'normal' } }));
ops.push(upd('control', { visual: { kind: 'text', text: 'Drag to fly · carry 3 · bank at the lantern', color: '#f3e7c7', size: 26, align: 'center', weight: 'normal' } }));
ops.push({ op: 'addObject', scene: S, value: { id: 'lantern', name: 'Lantern', x: 302, y: 960, width: 116, height: 145, visual: { kind: 'image', asset: 'lantern' }, tags: ['lantern'], visible: true, behaviors: [], glow: '#e3bd7a' } });
ops.push(upd('moth-player', { x: 330, y: 850 }));
// Six blossom beds: two safe near the lantern, three beyond the centre sweep, one in the east lane.
const beds = [['flower-0', 70, 760], ['flower-1', 250, 760], ['flower-2', 90, 330], ['flower-3', 330, 300], ['flower-4', 480, 420], ['flower-5', 630, 830]];
for (const [id, x, y] of beds) {
  if (['flower-0', 'flower-1', 'flower-2', 'flower-3'].includes(id)) ops.push(upd(id, { x, y, values: { ready: 1 } }));
  else ops.push({ op: 'addObject', scene: S, value: { id, name: id, x, y, width: 60, height: 60, visual: { kind: 'image', asset: 'blossom' }, tags: ['flower'], visible: true, behaviors: [], values: { ready: 1 } } });
}
// Gold blooms: one lit per watch, always inside the current threat's path.
const golds = [['gold-1', 330, 585, 1], ['gold-2', 610, 470, 0], ['gold-3', 520, 250, 0]];
for (const [id, x, y, on] of golds) ops.push({ op: 'addObject', scene: S, value: { id, name: id, x, y, width: 64, height: 64, visual: { kind: 'image', asset: 'gold-bloom' }, tags: ['gold'], visible: true, opacity: on ? 1 : 0, behaviors: [], values: { ready: on }, glow: '#e3bd7a' } });
ops.push(upd('thorn', { x: 140, y: 560, behaviors: [{ type: 'patrol', axis: 'x', distance: 340, speed: 110 }] }));
ops.push({ op: 'addObject', scene: S, value: { id: 'bramble-east', name: 'East bramble', x: 585, y: 260, width: 100, height: 92, visual: { kind: 'image', asset: 'bramble' }, tags: ['hazard'], visible: false, behaviors: [{ type: 'patrol', axis: 'y', distance: 420, speed: 120 }] } });
ops.push({ op: 'addObject', scene: S, value: { id: 'creeper', name: 'Creeper', x: 40, y: 250, width: 72, height: 66, visual: { kind: 'image', asset: 'bramble' }, tags: ['hazard'], visible: false, values: { state: 0 }, behaviors: [{ type: 'chase', targetTag: 'player', speed: 48, onlyIn: [1] }] } });
// Rules: replace the old collect / loss rules; keep clock, dusk loss.
ops.push({ op: 'updateRule', scene: S, id: 'collect', changes: { condition: { name: 'ready', op: '==', value: 1, of: 'second' }, also: [v('carry', '<', 3)], then: [
  { type: 'setVariable', name: 'carry', op: 'add', amount: 1 }, { type: 'setValue', target: 'second', name: 'ready', op: 'set', amount: 0 }, { type: 'setOpacity', target: 'second', opacity: 0.25 },
  { type: 'feedback', event: 'collect', target: 'second', color: '#e3bd7a' }] } });
ops.push(rule('full', { type: 'touch', a: tag('player'), b: tag('flower') }, [{ type: 'floatText', target: 'first', text: 'Full: bank at the lantern', color: '#f3e7c7', size: 28 }], { name: 'ready', op: '==', value: 1, of: 'second' }, [v('carry', '>=', 3)]));
ops.push(rule('gold-take', { type: 'touch', a: tag('player'), b: tag('gold') }, [
  { type: 'setVariable', name: 'golden', op: 'set', amount: 1 }, { type: 'setValue', target: 'second', name: 'ready', op: 'set', amount: 0 }, { type: 'setOpacity', target: 'second', opacity: 0 },
  { type: 'floatText', target: 'first', text: 'Gold: next load x2', color: '#e3bd7a', size: 30 }, { type: 'feedback', event: 'collect', target: 'first', color: '#e3bd7a', strength: 1.5 }], { name: 'ready', op: '==', value: 1, of: 'second' }));
ops.push(rule('bank', { type: 'touch', a: tag('player'), b: tag('lantern') }, [
  { type: 'setVariable', name: 'banked', op: 'set', amount: { formula: 'carry * (1 + golden)' } },
  { type: 'floatText', target: 'second', text: '+{banked}', color: '#e3bd7a', size: 40 },
  { type: 'setVariable', name: 'score', op: 'add', amount: { variable: 'banked' } },
  { type: 'setVariable', name: 'carry', op: 'set', amount: 0 }, { type: 'setVariable', name: 'golden', op: 'set', amount: 0 },
  { type: 'feedback', event: 'collect', target: 'second', color: '#e3bd7a', strength: 1.25 }], v('carry', '>', 0)));
ops.push({ op: 'updateRule', scene: S, id: 'bramble-loss', changes: { then: [
  { type: 'setVariable', name: 'lives', op: 'subtract', amount: 1 }, { type: 'setVariable', name: 'carry', op: 'set', amount: 0 }, { type: 'setVariable', name: 'golden', op: 'set', amount: 0 },
  { type: 'feedback', event: 'damage', target: 'first', color: '#d68488' }, { type: 'floatText', target: 'first', text: 'Pollen lost', color: '#d68488', size: 30 },
  { type: 'moveTo', target: 'first', x: 330, y: 850 }] } });
ops.push(rule('petals-gone', { type: 'variable', name: 'lives', op: '<=', value: 0 }, [{ type: 'goToScene', scene: 'lost' }]));
ops.push({ op: 'updateRule', scene: S, id: 'bouquet-win', changes: { when: { type: 'variable', name: 'score', op: '>=', value: 15 } } });
ops.push(rule('regrow', { type: 'every', seconds: 8 }, [{ type: 'setValue', target: tag('flower'), name: 'ready', op: 'set', amount: 1 }, { type: 'setOpacity', target: tag('flower'), opacity: 1 }]));
// Escalation: three watches.
ops.push(rule('next-watch', { type: 'every', seconds: 20 }, [{ type: 'setVariable', name: 'watch', op: 'add', amount: 1 }], v('watch', '<', 3)));
ops.push(rule('second-watch', { type: 'variable', name: 'watch', op: '==', value: 2 }, [
  { type: 'show', target: ref('bramble-east') }, { type: 'setText', target: ref('danger-label'), text: 'Second watch · a bramble climbs the east wall' },
  { type: 'floatText', target: ref('bramble-east'), text: 'A new bramble!', color: '#d68488', size: 32 },
  { type: 'setValue', target: ref('gold-1'), name: 'ready', op: 'set', amount: 0 }, { type: 'setOpacity', target: ref('gold-1'), opacity: 0 },
  { type: 'setValue', target: ref('gold-2'), name: 'ready', op: 'set', amount: 1 }, { type: 'setOpacity', target: ref('gold-2'), opacity: 1 }]));
ops.push(rule('third-watch', { type: 'variable', name: 'watch', op: '==', value: 3 }, [
  { type: 'setValue', target: ref('creeper'), name: 'state', op: 'set', amount: 1 }, { type: 'show', target: ref('creeper') },
  { type: 'setBehavior', target: ref('thorn'), behavior: 'patrol', setting: 'speed', op: 'multiply', amount: 1.4 },
  { type: 'setBehavior', target: ref('bramble-east'), behavior: 'patrol', setting: 'speed', op: 'multiply', amount: 1.3 },
  { type: 'setText', target: ref('danger-label'), text: 'Third watch · the brambles quicken, one creeps after you' },
  { type: 'floatText', target: ref('creeper'), text: 'It follows you!', color: '#d68488', size: 32 },
  { type: 'setValue', target: ref('gold-2'), name: 'ready', op: 'set', amount: 0 }, { type: 'setOpacity', target: ref('gold-2'), opacity: 0 },
  { type: 'setValue', target: ref('gold-3'), name: 'ready', op: 'set', amount: 1 }, { type: 'setOpacity', target: ref('gold-3'), opacity: 1 }]));
// Title / end screens explain the new loop.
ops.push(upd('title-sub', { visual: { kind: 'text', text: 'Bank 15 pollen at the lantern before dusk.', color: '#f3e7c7', size: 27, align: 'center', weight: 'normal' } }, 'title'));
ops.push(upd('title-how', { visual: { kind: 'text', text: 'Drag the moth. Carry up to 3 pollen.\nGold blooms double your next load.\nRose brambles scatter what you carry.', color: '#f3e7c7', size: 25, align: 'center', weight: 'normal' } }, 'title'));
ops.push(upd('win-sub', { visual: { kind: 'text', text: 'Fifteen pollen. The lantern glows.', color: '#f3e7c7', size: 27, align: 'center', weight: 'normal' } }, 'win'));
ops.push(upd('lost-sub', { visual: { kind: 'text', text: 'Dusk fell, or the brambles took your petals.', color: '#f3e7c7', size: 27, align: 'center', weight: 'normal' } }, 'lost'));
writeFileSync(new URL('./ops.json', import.meta.url), JSON.stringify(ops));
console.log(ops.length);
