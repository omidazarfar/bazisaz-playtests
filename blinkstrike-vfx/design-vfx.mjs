// The three BLINKSTRIKE builds of milestone 2, increment D (visual effects), made from the published
// blinkstrike-encounters-redesigned project (the build the owner preferred in B):
//
//   baseline  the project unchanged (exported with the D engine: old games look as before)
//   minimal   one field: meta.vfx "neon" (the engine's own moments — dash, hit, defeat, damage — play the library's
//             effect in the neon style; nothing else changes)
//   designed  minimal plus effects placed by hand where BLINKSTRIKE's evaluation asked for them (08-ENGINE-EVALUATION
//             §1: "a bright line from start to end of the blink", "afterimage"; 09: "the lack of a true streak or slash
//             visual"): a ribbon of light and afterimages on the hero instead of the dotted trail, a beam along each
//             blink, a slash on every strike, red breaks for monsters that hurt you, warnings on every telegraph, a big impact for
//             bombs and the Warden, combo milestones that grow
//
// Audio, rules' logic, timings, sizes and pictures are not touched (compare-vfx.mjs checks it).
//
//   node design-vfx.mjs <encounters-redesigned project.json> <out dir>   writes baseline.json, minimal.json, designed.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [src, outDir] = process.argv.slice(2);
if (!src || !outDir) throw new Error('usage: node design-vfx.mjs <project.json> <out dir>');
const raw = readFileSync(src, 'utf8');
const base = JSON.parse(raw);
const clone = (v) => JSON.parse(JSON.stringify(v));
const HERO = { by: 'tag', tag: 'hero' };

const minimal = clone(base);
minimal.meta.vfx = 'neon';

const d = clone(minimal);
d.effects = [
  { id: 'heroStrike', preset: 'slash', color: '#bdf3ff', scale: 1.1, about: 'the hero cutting through a monster' },
  { id: 'foeBreak', preset: 'defeat', color: '#ff2d55', about: 'a monster that hurt you breaks (red: danger)' },
  { id: 'telegraph', preset: 'warning', scale: 0.55, about: 'a monster about to attack or arm' },
  { id: 'bombBlast', preset: 'bigImpact', color: '#ff8a3d', about: 'a bomb going off' },
  { id: 'wardenFall', preset: 'bigImpact', color: '#ffe27a', scale: 1.6, priority: 'critical', about: 'the Warden destroyed' },
];
const arena = d.scenes.find((s) => s.id === 'arena');
const rule = (id) => {
  const r = arena.rules.find((x) => x.id === id);
  if (!r) throw new Error(`no rule ${id}`);
  return r;
};
const sub = (r, id) => {
  const s = r.sub.find((x) => x.id === id);
  if (!s) throw new Error(`no sub ${id}`);
  return s;
};
const at = (list, type, f) => {
  const i = list.findIndex((a) => a.type === type);
  if (i < 0) throw new Error(`no ${type}`);
  f(i);
};

// The hero: a ribbon of light and afterimages while it moves fast (a blink), instead of the dotted trail.
const hero = arena.objects.find((o) => o.id === 'hero');
hero.behaviors = hero.behaviors.flatMap((b) => (b.type === 'trail'
  ? [
    { type: 'streak', color: '#ffe27a', endColor: '#4fc3f7', width: 26, seconds: 0.18, when: 'fast', speed: 700, blend: 'add' },
    { type: 'afterimage', every: 0.03, fade: 0.2, count: 5, color: '#7fe7ff', alpha: 0.45, when: 'fast', speed: 700 },
  ]
  : [b]));

// A blink at a monster: a beam from where the hero was to the monster, before the glide.
at(rule('blink-foe').then, 'glide', (i) => rule('blink-foe').then.splice(i, 0, { type: 'vfx', effect: 'blink', at: HERO, toward: 'first' }));

// A strike: the slash, aimed through the monster (away from the hero).
for (const id of ['s-9', 's-10']) {
  const s = sub(rule('strike'), id);
  at(s.then, 'damage', (i) => s.then.splice(i, 0, { type: 'vfx', effect: 'heroStrike', at: 'second', from: HERO }));
}

// A kill needs nothing more: its feedback "destroy" already plays the library's defeat in its gold colour under
// meta.vfx (adding another defeat would play two at once).
// A monster that hurt you breaks in red; an orb that hits you bursts against the hero.
const tf = rule('touched-foe');
for (const list of [sub(tf, 'touched-foe-strike').then, tf.otherwise]) at(list, 'burst', (i) => list.splice(i, 1, { type: 'vfx', effect: 'foeBreak', at: 'second' }));
at(rule('orb-hit').then, 'burst', (i) => rule('orb-hit').then.splice(i, 1, { type: 'vfx', effect: 'impact', at: HERO, from: 'second', place: 'contact', color: '#ff2d55' }));

// Telegraphs: drifters and brutes (their attack's warning), spikers before they arm, gunners before they shoot.
arena.rules.push({ id: 'vfx-telegraph', when: { type: 'attackPhase', target: { by: 'tag', tag: 'foe' }, phase: 'telegraph' }, condition: null, then: [{ type: 'vfx', effect: 'telegraph', at: 'first', follow: true }], group: 'Effects', note: 'D: a warning ring as a melee monster winds up' });
sub(rule('spiker-cycle'), 's-14').then.push({ type: 'vfx', effect: 'telegraph', at: 'first', follow: true });
at(rule('gunner-fire').then, 'wait', (i) => rule('gunner-fire').then.splice(i, 0, { type: 'vfx', effect: 'telegraph', at: 'first', follow: true, scale: 0.8 }));

// The Warden: a warning when it arms, light when it opens, a big impact when it falls.
sub(rule('elite-cycle'), 's-17').then.push({ type: 'vfx', effect: 'warning', at: 'first', follow: true, scale: 1.3 });
sub(rule('elite-cycle'), 's-21').then.push({ type: 'vfx', effect: 'powerUp', at: 'first', color: '#ffe27a' });
at(rule('elite-dead').then, 'shockwave', (i) => rule('elite-dead').then.splice(i + 1, 0, { type: 'vfx', effect: 'wardenFall', at: 'first' }));
// Bombs.
at(rule('bomb-dead').then, 'shockwave', (i) => rule('bomb-dead').then.splice(i + 1, 0, { type: 'vfx', effect: 'bombBlast', at: 'first' }));

// Combo milestones grow.
for (const [id, scale] of [['combo-10', 1.4], ['combo-25', 1.8], ['combo-50', 2.3]]) rule(id).then.push({ type: 'vfx', effect: 'combo', at: HERO, color: '#ffd54a', scale });

mkdirSync(outDir, { recursive: true });
// The baseline is the published bytes, unchanged.
writeFileSync(resolve(outDir, 'baseline.json'), raw);
for (const [name, p] of [['minimal', minimal], ['designed', d]]) writeFileSync(resolve(outDir, `${name}.json`), JSON.stringify(p, null, 1) + '\n');
console.log('wrote baseline, minimal, designed');
