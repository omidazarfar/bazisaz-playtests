// Headless game-logic checks only: this is not a Phaser or browser renderer test.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
let Scene;
const Phaser = {
  Scene: class {},
  Math: { Clamp: (v, min, max) => Math.max(min, Math.min(max, v)) },
  Scale: { FIT: 1, CENTER_BOTH: 1 }, AUTO: 1,
  Game: function (config) { Scene = config.scene; }
};
vm.runInNewContext(fs.readFileSync(__dirname + '/game.js', 'utf8'), { Phaser });
const textStub = () => ({ setText() { return this; }, setColor() { return this; } });
function fresh() {
  const s = new Scene();
  Object.assign(s, { time: {now: 0}, hud: textStub(), life: textStub(),
    exitLabel: textStub(), notice: textStub(), status: textStub(),
    endTitle: textStub(), endText: textStub(), overlay: {setVisible() {}},
    cameras: {main: {shake() {}}} });
  s.draw = () => {};
  s.resetRound();
  return s;
}
const s = fresh();
assert.equal(s.health, 3);
assert.equal(s.sparks.length, 5);
assert.equal(s.sentries.length, 2);
s.player = { x: 180, y: 440 };
s.dash = { x: 0, y: -1, remaining: 108 };
s.update(100, 40);
assert.ok(s.player.y >= 435, 'swept dash stops before the seven-pixel wall');
assert.equal(s.dash, null);
s.player = { x: 180, y: 550 };
s.aim = { x: 0, y: -1, started: 0, pointerId: 1 };
s.release({ id: 1, x: 280, y: 550 });
assert.ok(s.dash.x > .99 && Math.abs(s.dash.y) < .01, 'release commits pointer aim');
s.dash = null;
for (const spark of s.sparks) {
  s.player = { x: spark.x, y: spark.y };
  s.checkInteractions(200);
}
assert.equal(s.collected, 5);
s.player = {x: 282, y: 132};
s.checkInteractions(300);
assert.equal(s.mode, 'won');
s.resetRound();
for (const now of [2000, 3500, 5000]) {
  s.player = {x:s.sentries[0].x, y:s.sentries[0].y};
  s.checkInteractions(now);
}
assert.equal(s.health, 0);
assert.equal(s.mode, 'lost');
s.resetRound();
assert.equal(s.mode, 'play');
assert.equal(s.collected, 0);
assert.equal(s.health, 3);
console.log('PASS: initial state, thin-wall sweep, release aim, collection, win, damage/loss, retry. Headless logic only.');
