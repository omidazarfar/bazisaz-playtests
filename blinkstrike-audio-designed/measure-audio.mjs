// Renders a few seconds of this build's sounds through the engine's real audio (offline, audio_probe) and prints
// what was measured: loudness, peaks, clipping, the kill's pitch rising with the combo, and the music ducking.
// A measurement of the signal, not listening.
//
//   node measure-audio.mjs <bazisaz checkout, built> project.json
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [engineRoot, file] = process.argv.slice(2);
const { Engine } = await import(pathToFileURL(resolve(engineRoot, 'scripts/gametools.mjs')).href);
const project = JSON.parse(readFileSync(file, 'utf8'));
const { sounds } = project.meta.audio;
const engine = new Engine();
try {
  // Music in the arena at wave 1 (intensity 50), ten kills 0.35 s apart with the combo rising, a bomb, a wave banner.
  const steps = [{ at: 0, music: 'arcade-music-energetic' }, { at: 0, intensity: 50 }];
  const pitchIn = [];
  for (let k = 0; k < 10; k++) {
    const at = 1 + k * 0.35;
    steps.push({ at, sound: sounds.dash.sound, volume: sounds.dash.volume ?? 100 });
    steps.push({ at: at + 0.08, sound: 'arcade-neon-slash', volume: 70, pitch: Math.min(12, Math.max(0, k)) });
    steps.push({ at: at + 0.08, sound: sounds.destroy.sound, volume: sounds.destroy.volume ?? 100 });
  }
  steps.push({ at: 5, sound: 'arcade-neon-explosion', volume: 90, duck: true });
  steps.push({ at: 6.5, intensity: 60, seconds: 2 }, { at: 6.5, sound: 'arcade-neon-transition', volume: 70 });
  const r = await engine.agent('audioProbe', { seconds: 9, mix: project.meta.audio, project, steps, window: 0.25 });
  const silent = await engine.agent('audioProbe', { seconds: 9, mix: project.meta.audio, project, steps: steps.slice(0, 2), window: 0.25 });
  // The kill alone at combo pitch 0 and +12 semitones: a sample played an octave up lasts half as long. (Its strongest
  // frequency is not a fair measure: the zap sweeps, so its peak moves within the window.)
  const lengthOf = async (pitch) => {
    const k = await engine.agent('audioProbe', { seconds: 1.5, mix: { ...project.meta.audio, vary: 0 }, project, steps: [{ at: 0.05, sound: 'arcade-neon-slash', volume: 70, pitch }], window: 0.005 });
    const on = k.windows.filter((w) => w.rmsDb > -60);
    return on.at(-1).at - on[0].at + 0.005;
  };
  const [plain, octave] = [await lengthOf(0), await lengthOf(12)];
  // Effects over the music: the loudest 250 ms window of the fight against the music alone in the same window.
  const loudest = r.windows.reduce((a, w) => (w.rmsDb > a.rmsDb ? w : a));
  const under = silent.windows.find((w) => w.at === loudest.at);
  console.log(`whole scene: peak ${r.peakDb} dBFS, clipped samples ${r.clipped}, RMS ${r.rmsDb} dBFS`);
  console.log(`music alone at intensity 50: RMS ${silent.rmsDb} dBFS; with the fight on top: ${r.rmsDb} dBFS`);
  console.log(`effects over the music: loudest window ${loudest.rmsDb} dBFS at ${loudest.at} s, the music alone there ${under.rmsDb} dBFS`);
  console.log(`kill sound above -60 dB: ${plain.toFixed(3)} s at pitch 0, ${octave.toFixed(3)} s an octave up (ratio ${(plain / octave).toFixed(2)}; 2.00 expected)`);
  const counts = {};
  for (const o of r.outcomes) if (o.outcome) counts[o.outcome.played ? 'played' : o.outcome.why] = (counts[o.outcome.played ? 'played' : o.outcome.why] ?? 0) + 1;
  console.log(`sounds asked for: ${JSON.stringify(counts)}`);
} finally {
  await engine.close();
}
