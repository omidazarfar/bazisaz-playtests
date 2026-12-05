// Proves blinkstrike-audio-designed differs from blinkstrike-engine-a in audio only.
//
//   node check-audio-only.mjs ../blinkstrike-engine-a/project.json project.json
//
// Removes from both projects every audio field (meta.audio, scene music, sound assets, and the actions playSound,
// playMusic and musicIntensity wherever they are) and compares what is left: it must be identical. Then lists the
// audio differences, so they can be read next to the README.
import { readFileSync } from 'node:fs';

const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const AUDIO = new Set(['playSound', 'playMusic', 'musicIntensity']);
function strip(project) {
  const p = structuredClone(project);
  delete p.meta.audio;
  for (const [k, v] of Object.entries(p.assets)) if (v.type === 'sound') delete p.assets[k];
  const clean = (x) => {
    if (Array.isArray(x)) return x.filter((y) => !(y && AUDIO.has(y.type))).map(clean);
    if (!x || typeof x !== 'object') return x;
    return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, clean(v)]));
  };
  const out = clean(p);
  for (const s of out.scenes) delete s.music;
  return out;
}
const same = JSON.stringify(strip(a)) === JSON.stringify(strip(b));
console.log(same ? 'IDENTICAL without audio: only audio differs.' : 'DIFFERENT outside audio!');

// The audio differences, rule by rule.
const audioOf = (project) => {
  const found = new Map();
  const walk = (x, rule) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, rule));
    if (!x || typeof x !== 'object') return;
    const id = x.id && (x.then || x.when) ? x.id : rule;
    if (AUDIO.has(x.type)) found.set(id, [...(found.get(id) ?? []), JSON.stringify(x)]);
    for (const v of Object.values(x)) walk(v, id);
  };
  walk(project.scenes, null);
  for (const b of project.customBehaviors ?? []) walk(b.rules ?? [], `cb-${b.id ?? b.name}`);
  return found;
};
const [before, after] = [audioOf(a), audioOf(b)];
let changed = 0;
for (const id of new Set([...before.keys(), ...after.keys()])) {
  const x = (before.get(id) ?? []).join(' ');
  const y = (after.get(id) ?? []).join(' ');
  if (x !== y) {
    changed++;
    console.log(`- ${id}:\n    before ${x || '(none)'}\n    after  ${y || '(none)'}`);
  }
}
console.log(`scene music: ${a.scenes.map((s, i) => `${s.id} ${s.music} → ${b.scenes[i].music}`).join('; ')}`);
console.log(`meta.audio before: ${JSON.stringify(a.meta.audio)}`);
console.log(`meta.audio after:  ${JSON.stringify({ ...b.meta.audio, sounds: Object.fromEntries(Object.entries(b.meta.audio.sounds ?? {}).map(([k, v]) => [k, `${v.sound}${v.volume !== undefined ? ` @${v.volume}` : ''}`])) })}`);
console.log(`sound assets: ${Object.keys(a.assets).filter((k) => a.assets[k].type === 'sound').length} → ${Object.keys(b.assets).filter((k) => b.assets[k].type === 'sound').length}; rules with changed audio: ${changed}`);
process.exit(same ? 0 : 1);
