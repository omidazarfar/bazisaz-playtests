// Lists every field that differs between two BLINKSTRIKE projects, and fails if any audio or visual field differs.
//
//   node compare-projects.mjs <before project.json> <after project.json>
//
// Audio: meta.audio, scene music, sound assets and every playSound / playMusic / musicIntensity action. Visuals:
// every object's and prefab's visual, size, effects, glow, shadow, opacity, picture assets, the scene's look, sky and
// background. Everything else that changed is printed as "path: before → after", so a reader sees the whole change.
import { readFileSync } from 'node:fs';

const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const changes = [];
function walk(x, y, path) {
  if (JSON.stringify(x) === JSON.stringify(y)) return;
  if (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y)) {
    // Lists of things with ids (objects, prefabs, rules, behaviors…) are matched by id, so an insertion shows as one.
    if (Array.isArray(x) && x.every((v) => v?.id) && y.every((v) => v?.id)) {
      for (const v of y) {
        const old = x.find((o) => o.id === v.id);
        if (old) walk(old, v, `${path}[${v.id}]`);
        else changes.push([`${path}[${v.id}]`, undefined, v]);
      }
      for (const v of x) if (!y.some((o) => o.id === v.id)) changes.push([`${path}[${v.id}]`, v, undefined]);
      return;
    }
    if (Array.isArray(x) && x.length !== y.length) return void changes.push([path, x, y]);
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], `${path}.${k}`);
    return;
  }
  changes.push([path, x, y]);
}
walk(a, b, '');

const AUDIO = /^\.meta\.audio|\.music$|^\.assets\[|playSound|playMusic|musicIntensity/;
const VISUAL = /\.(visual|width|height|effects|glow|shadow|opacity|look|sky|background|retro|weather)(\.|$)/;
const show = (v) => (v === undefined ? '∅' : JSON.stringify(v).slice(0, 220));
let bad = 0;
for (const [path, x, y] of changes) {
  const kind = AUDIO.test(path) || AUDIO.test(JSON.stringify(x ?? '')) || AUDIO.test(JSON.stringify(y ?? '')) ? 'AUDIO' : VISUAL.test(path) ? 'VISUAL' : '';
  if (kind) bad++;
  console.log(`${kind ? `!! ${kind} ` : ''}${path}: ${show(x)} → ${show(y)}`);
}
// Assets compared as a whole as well (sounds and pictures).
if (JSON.stringify(a.assets) !== JSON.stringify(b.assets)) {
  bad++;
  console.log('!! assets differ');
}
console.log(`\n${changes.length} changed fields; ${bad ? `${bad} AUDIO/VISUAL changes: NOT encounter-only` : 'no audio or visual field changed: encounter-only'}.`);
process.exit(bad ? 1 : 0);
