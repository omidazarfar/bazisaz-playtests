// BLINKSTRIKE, encounters (Bazisaz milestone 2, increment B): two builds from the published audio-designed game with
// ONLY encounter settings changed. Audio and visuals are not touched (compare-projects.mjs lists every changed field).
//
//   node design-encounters.mjs <bazisaz checkout> <in: ../blinkstrike-audio-designed/project.json> <out: ..>
//
// Writes <out>/blinkstrike-encounters-minimal/project.json and <out>/blinkstrike-encounters-redesigned/project.json
// (then exported there with the engine's scripts/benchmarks/export-game.mjs):
//
// minimal — the engine's new defaults, no design change: one call of the encounter profile "fair" on the group "foe"
//   chasing "hero" (CLI `node scripts/game.mjs encounter <file> fair --enemy foe --player hero`, MCP set_encounter).
//   It gives every chasing enemy `space` 16 (size-aware, edge to edge: they no longer pile on each other; the old
//   centre-to-centre `spread` 80 was smaller than every enemy, 84–210 px), and the enemy spawns made by portals
//   ("at": the portal) the rules apart 24, scatter 60, ifNoRoom "anyway" (not on top of another enemy). Portals keep
//   the game's own placement (at least 256 px sideways from the player). Contact still hurts at once, as before.
//
// redesigned — minimal, plus coordinated, readable melee attacks: drifters and brutes get the attack behavior (a
//   telegraph flash, then a lunge), at most 2 of them attack at once (scene attackSlots melee 2), the others wait
//   150–180 px off. Touching one of them hurts only while it strikes (its value `attacking` is 1); brushing a waiting
//   one is harmless. Spikers, gunners, bombs and the Warden keep their own rules (they already telegraph: spikes,
//   aimed shots, fuses, the ward).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [engineRoot, inFile, outDir] = process.argv.slice(2);
if (!engineRoot || !inFile || !outDir) throw new Error('usage: node design-encounters.mjs <bazisaz checkout> <in project.json> <out parent folder>');
const { Engine } = await import(pathToFileURL(resolve(engineRoot, 'scripts/gametools.mjs')).href);

const original = JSON.parse(readFileSync(inFile, 'utf8'));
const engine = new Engine();
try {
  // ── minimal ──
  const made = await engine.agent('encounterProfile', original, 'fair', 'foe', 'hero');
  if (made.error) throw new Error(made.error);
  const minimal = made.project;
  console.log(`minimal: ${made.changes.length} changes\n  ${made.changes.join('\n  ')}`);

  // ── redesigned ──
  const redesigned = structuredClone(minimal);
  const arena = redesigned.scenes.find((s) => s.id === 'arena');
  const ATTACKS = {
    // Quick, frequent: a 0.6 s warning, a short lunge.
    drifter: { type: 'attack', targetTag: 'hero', reach: 26, slot: 'melee', prepare: 0.1, telegraph: 0.6, active: 0.3, recover: 0.5, cooldown: 1.4, lunge: 420, waitAt: 150, warnColor: '#ff3b30' },
    // Heavy, slow: a longer 0.8 s warning, a slower lunge, a longer opening after it.
    brute: { type: 'attack', targetTag: 'hero', reach: 26, slot: 'melee', prepare: 0.15, telegraph: 0.8, active: 0.35, recover: 0.8, cooldown: 2, lunge: 320, waitAt: 180, warnColor: '#ff3b30' },
  };
  for (const [id, attack] of Object.entries(ATTACKS)) {
    const o = arena.prefabs.find((p) => p.id === id);
    o.behaviors.push(attack);
    o.values = { ...(o.values ?? {}), melee: 1 };
  }
  arena.attackSlots = { melee: 2 };
  // What touched you: a melee enemy hurts only while it strikes (value "attacking" 1); anything else as before.
  const touched = arena.rules.find((r) => r.id === 'touched');
  const before = touched.otherwise;
  touched.otherwise = [{ type: 'send', name: 'touchedFoe' }];
  const at = arena.rules.indexOf(touched) + 1;
  arena.rules.splice(at, 0, {
    id: 'touched-foe', when: { type: 'message', name: 'touchedFoe' },
    condition: { name: 'melee', op: '==', value: 1, of: 'second' }, then: [],
    sub: [{ id: 'touched-foe-strike', condition: { name: 'attacking', op: '==', value: 1, of: 'second' }, then: before }],
    otherwise: before,
    group: touched.group,
    note: 'Encounters B: a drifter or brute hurts only while it strikes; brushing one that waits is harmless',
  });
  console.log('redesigned: attack on drifter and brute, attackSlots {melee: 2}, contact hurts only during a strike');

  for (const [name, project] of [['minimal', minimal], ['redesigned', redesigned]]) {
    const check = await engine.agent('check', project);
    if (check.error || check.problems.length) throw new Error(`${name}: ${check.error ?? check.problems.join('\n')}`);
    for (const w of check.warnings) console.log(`${name} warns: ${w.text}`);
    mkdirSync(resolve(outDir, `blinkstrike-encounters-${name}`), { recursive: true });
    writeFileSync(resolve(outDir, `blinkstrike-encounters-${name}`, 'project.json'), JSON.stringify(project, null, 1) + '\n');
  }
} finally {
  await engine.close();
}
