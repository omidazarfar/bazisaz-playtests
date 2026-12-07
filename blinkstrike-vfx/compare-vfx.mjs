// Lists every field that differs between two BLINKSTRIKE projects and fails unless every difference is a visual
// effect of increment D: meta.vfx, the game's `effects`, a `vfx` action, a `streak`/`afterimage` behavior, the hero's
// dotted `trail` they replace, a `burst` a vfx action replaces, or the one added rule "vfx-telegraph". Audio, assets,
// sizes, pictures, timings and rule logic must be unchanged.
//
//   node compare-vfx.mjs <before project.json> <after project.json>
import { readFileSync } from 'node:fs';

const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const changes = [];
function walk(x, y, path) {
  if (JSON.stringify(x) === JSON.stringify(y)) return;
  if (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y)) {
    if (Array.isArray(x) && x.every((v) => v?.id) && y.every((v) => v?.id)) {
      for (const v of y) {
        const old = x.find((o) => o.id === v.id);
        if (old) walk(old, v, `${path}[${v.id}]`);
        else changes.push([`${path}[${v.id}]`, undefined, v]);
      }
      for (const v of x) if (!y.some((o) => o.id === v.id)) changes.push([`${path}[${v.id}]`, v, undefined]);
      return;
    }
    // A list of actions or behaviors: compared with the vfx items taken out, so an insertion shows as one change.
    if (Array.isArray(x) && x.every((v) => v?.type) && y.every((v) => v?.type)) {
      const isVfx = (v) => ['vfx', 'streak', 'afterimage'].includes(v.type);
      const replaced = (v) => v.type === 'trail' || v.type === 'burst';
      const kept = (list) => list.filter((v) => !isVfx(v) && !replaced(v));
      for (const v of y.filter(isVfx)) changes.push([`${path}+${v.type}`, undefined, v]);
      for (const v of x.filter(replaced)) if (!y.some((w) => JSON.stringify(w) === JSON.stringify(v))) changes.push([`${path}-${v.type}`, v, undefined]);
      walk(kept(x), kept(y), `${path}~`);
      return;
    }
    if (Array.isArray(x) && x.length !== y.length) return void changes.push([path, x, y]);
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], `${path}.${k}`);
    return;
  }
  changes.push([path, x, y]);
}
walk(a, b, '');

const allowed = ([path, , y]) => path === '.meta.vfx' || path === '.effects' || /\+(vfx|streak|afterimage)$/.test(path) || /-(trail|burst)$/.test(path)
  || (path.endsWith('[vfx-telegraph]') && y && JSON.stringify(y.then) === JSON.stringify(y.then.filter((t) => t.type === 'vfx')));
const show = (v) => (v === undefined ? '∅' : JSON.stringify(v).slice(0, 200));
let bad = 0;
for (const c of changes) {
  const ok = allowed(c);
  if (!ok) bad++;
  console.log(`${ok ? '' : '!! NOT VFX '}${c[0]}: ${show(c[1])} → ${show(c[2])}`);
}
if (JSON.stringify(a.assets) !== JSON.stringify(b.assets)) {
  bad++;
  console.log('!! assets differ');
}
console.log(`\n${changes.length} changes; ${bad ? `${bad} are not visual effects` : 'all are visual effects (no audio, asset, size, timing or logic change)'}.`);
process.exit(bad ? 1 : 0);
