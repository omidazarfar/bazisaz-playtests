// BLINKSTRIKE, audio designed (Bazisaz milestone 2, increment A2): the published game with ONLY its audio changed.
//
//   node design-audio.mjs <bazisaz checkout> <in: ../blinkstrike-engine-a/project.json> <out: project.json>
//
// Starts from blinkstrike-engine-a (the original game plus the engine's default mix), puts the "neon-arcade" audio
// profile on it through the engine's own tool (set_audio_profile: stores the curated CC0 sounds, sets the mix and a
// sound for each moment), then changes the game's own sound and music actions, each listed in CHANGES below. Nothing
// but audio is touched; check-audio-only.mjs proves it by comparing the two projects with every audio field removed.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [engineRoot, inFile, outFile] = process.argv.slice(2);
if (!engineRoot || !inFile || !outFile) throw new Error('usage: node design-audio.mjs <bazisaz checkout> <in project.json> <out project.json>');
const { Engine } = await import(pathToFileURL(resolve(engineRoot, 'scripts/gametools.mjs')).href);

const S = (id) => `arcade-${id}`;
/** Rule id → what happens to its audio actions: a function from the action to its replacement (null: removed). */
const CHANGES = {
  // Blinking (a tap, or a tap on an enemy): the profile's dash sound (feedback "dash") is the one sound; the two
  // layered built-ins on top of it (whoosh 55, knock 40) are removed: less clutter on the most frequent action.
  'blink-tap': (a) => (a.sound === 'whoosh' || a.sound === 'knock' ? null : a),
  'blink-foe': (a) => (a.sound === 'whoosh' || a.sound === 'knock' ? null : a),
  // A kill: a bright zap that rises a semitone per combo step (up to an octave), over the profile's crunch (feedback
  // "destroy") and knock (feedback "hit" in the strike).
  kill: (a) => (a.sound === 'slash' ? { type: 'playSound', sound: S('neon-slash'), volume: 70, pitch: { formula: 'min(12, max(0, combo - 1))' }, vary: 4 } : a),
  // Bombs: a full explosion that ducks the music.
  'bomb-dead': (a) => (a.sound === 'boom' ? { type: 'playSound', sound: S('neon-explosion'), volume: 90, duck: true } : a),
  // Combo milestones: their own jingle, higher at each milestone (10, 25, 50).
  'combo-10': (a) => (a.sound === 'powerup' ? { type: 'playSound', sound: S('neon-milestone'), volume: 85 } : a),
  'combo-25': (a) => (a.sound === 'powerup' ? { type: 'playSound', sound: S('neon-milestone'), volume: 90, pitch: 3 } : a),
  'combo-50': (a) => (a.sound === 'powerup' ? { type: 'playSound', sound: S('neon-milestone'), volume: 95, pitch: 7 } : a),
  // Game over: the music stops (as before) and a short losing jingle plays; the profile's "death" sound is the same
  // jingle, so the built-in "lose" on top is removed. The intensity goes back to full for the next screen's music.
  'game-over': (a) => (a.sound === 'lose' ? { type: 'musicIntensity', level: 100, seconds: 0 } : a),
  // Gunners: one shot sound (was a tick and a laser at once).
  'gunner-fire': (a) => (a.sound === 'tick' ? null : a.sound === 'laser' ? { type: 'playSound', sound: S('neon-shot'), volume: 45 } : a),
  // The spiker's warning before its spikes: a clean blip.
  's-14': (a) => (a.sound === 'tick' ? { type: 'playSound', sound: S('neon-select'), volume: 60, pitch: -5 } : a),
  // The Warden closing its ward: a deep boom; its ring and spread of shots: a lower, bigger shot; opening: power-up.
  's-17': (a) => (a.sound === 'clang' ? { type: 'playSound', sound: S('neon-heavy'), volume: 75 } : a),
  's-18': (a) => (a.sound === 'laser' ? { type: 'playSound', sound: S('neon-shot'), volume: 60, pitch: -5 } : a),
  's-19': (a) => (a.sound === 'laser' ? { type: 'playSound', sound: S('neon-shot'), volume: 55, pitch: -3 } : a),
  's-21': (a) => (a.sound === 'powerup' ? { type: 'playSound', sound: S('neon-powerup'), volume: 65 } : a),
  // A wave's banner: a sweep; and the music grows with the waves (muffled at wave 1, full from wave 6).
  's-31': (a) => (a.sound === 'whoosh' ? [{ type: 'musicIntensity', level: { formula: 'min(100, 40 + wave * 10)' }, seconds: 2 }, { type: 'playSound', sound: S('neon-transition'), volume: 70 }] : a),
  // The Warden arrives: a warning that ducks the music, and the boss piece crossfades in.
  's-36': (a) => (a.type === 'playMusic' ? [{ type: 'playSound', sound: S('neon-boss'), volume: 90, duck: true }, { type: 'playMusic', music: S('music-boss'), fade: 1.2 }] : a),
  // The Warden beaten: back to the arena piece, crossfaded.
  's-48': (a) => (a.type === 'playMusic' ? { type: 'playMusic', music: S('music-energetic'), fade: 1.5 } : a),
  // A portal opening (custom behavior "portal"): a soft rising swell instead of a puff, the enemy's warning.
  'cb-portal': (a) => (a.sound === 'puff' ? { type: 'playSound', sound: S('neon-transition'), volume: 40, pitch: 3 } : a),
  // A new best score: the victory jingle.
  's-53': (a) => (a.sound === 'win' ? { type: 'playSound', sound: S('jingle-victory'), volume: 90 } : a),
};
/** Rules that gain sounds (actions added after the ones named). */
const ADD = {
  // The Warden destroyed: an explosion that ducks the music, then the victory jingle.
  'elite-dead': [{ after: 'feedback', actions: [{ type: 'playSound', sound: S('neon-explosion'), volume: 95, duck: true }, { type: 'playSound', sound: S('jingle-victory'), volume: 90, duck: true }] }],
};
// Every button: the profile's interface confirm, on the interface channel.
const BUTTON = (a) => (a.sound === 'click' ? { type: 'playSound', sound: S('neon-confirm'), volume: 80, channel: 'ui' } : a);
// The scenes' music: menu, arena, game over.
const MUSIC = { title: S('music-menu'), arena: S('music-energetic'), over: S('music-calm') };

const engine = new Engine();
try {
  const original = JSON.parse(readFileSync(inFile, 'utf8'));
  const overrides = {
    // Wave clears and the Warden's defeat use the "victory" moment: the wave-complete cue fits both.
    victory: 'arcade:neon-wave',
    death: 'arcade:jingle-defeat',
  };
  const made = await engine.agent('audioProfile', original, 'neon-arcade', overrides, false);
  if (made.error) throw new Error(made.error);
  let project = made.project;
  for (const id of ['arcade:music-menu', 'arcade:music-energetic', 'arcade:music-calm', 'arcade:music-boss', 'arcade:jingle-victory']) {
    const stored = await engine.agent('useSound', project, id);
    if (stored.error) throw new Error(stored.error);
    project = stored.project;
  }
  // Louder or softer moments than the profile's defaults.
  project.meta.audio.sounds.hit.volume = 75;
  project.meta.audio.sounds.destroy.volume = 60;
  project.meta.audio.sounds.damage.volume = 100;
  project.meta.audio.sounds.dash.volume = 70;
  // Sounds the profile stored but this game does not use are taken out again (smaller game).
  const used = new Set();
  const seen = { changed: new Set(), added: new Set() };
  const edit = (actions, rule) => actions.flatMap((a) => {
    if (a && !a.type && a.then) {
      walk([a]);
      return [a];
    }
    let b = a;
    if (a.type === 'playSound') b = BUTTON(b);
    if (CHANGES[rule] && (a.type === 'playSound' || a.type === 'playMusic')) b = CHANGES[rule](b);
    if (b !== a) seen.changed.add(rule);
    return b === null ? [] : Array.isArray(b) ? b : [b];
  });
  const walk = (rules) => {
    for (const r of rules) {
      r.then = edit(r.then ?? [], r.id);
      if (r.otherwise) r.otherwise = edit(r.otherwise, r.id);
      if (Array.isArray(r.sub)) walk(r.sub);
      for (const add of ADD[r.id] ?? []) {
        const at = r.then.findIndex((a) => a.type === add.after);
        r.then.splice(at + 1, 0, ...structuredClone(add.actions));
        seen.added.add(r.id);
      }
    }
  };
  for (const scene of project.scenes) {
    walk(scene.rules);
    for (const o of [...scene.objects, ...scene.prefabs]) for (const b of o.behaviors) if (Array.isArray(b.rules)) walk(b.rules);
    if (MUSIC[scene.id]) scene.music = MUSIC[scene.id];
  }
  for (const behavior of project.customBehaviors ?? []) walk(behavior.rules ?? []);
  const missing = Object.keys(CHANGES).filter((id) => !seen.changed.has(id));
  if (missing.length) throw new Error(`rules not found or unchanged: ${missing.join(', ')}`);
  const text = JSON.stringify(project);
  for (const [key, asset] of Object.entries(project.assets)) {
    if (asset.type !== 'sound') continue;
    if ((text.split(`"${key}"`).length - 1) <= 1) delete project.assets[key];
    else used.add(key);
  }
  const check = await engine.agent('check', project);
  if (check.error || check.problems.length) throw new Error(check.error ?? check.problems.join('\n'));
  const origins = await engine.agent('provenance', project);
  const foreign = origins.filter((o) => o.key.startsWith('arcade-') && o.origin !== 'pack');
  if (foreign.length) throw new Error(`provenance: ${JSON.stringify(foreign)}`);
  writeFileSync(outFile, JSON.stringify(project, null, 1) + '\n');
  console.log(`Wrote ${outFile}: profile ${project.meta.audio.profile}, ${used.size} library sounds stored (${[...used].join(', ')}), ${seen.changed.size} rules' audio changed, ${seen.added.size} rules gained sounds. check: clean; provenance: every library sound from the library.`);
} finally {
  await engine.close();
}
