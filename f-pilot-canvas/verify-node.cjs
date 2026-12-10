/* Non-rendered logic checks: this stub cannot validate browser input or visuals. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const handlers = {};
const context = new Proxy({}, { get: () => () => {} });
function element(id) {
  return {
    hidden: true, textContent: '',
    getContext: () => context,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 360, height: 640 }),
    setPointerCapture() {},
    addEventListener(type, handler) { handlers[`${id}:${type}`] = handler; },
  };
}
const elements = {};
const sandbox = {
  window: { devicePixelRatio: 2 },
  document: {
    querySelector(id) { return elements[id] ||= element(id); },
    addEventListener() {},
  },
  requestAnimationFrame() {},
};
let source = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
source = source.replace('reset(); requestAnimationFrame(frame);', `
  globalThis.test = { reset, update, sweep, vector, draw,
    get player() { return player; }, get enemies() { return enemies; },
    get sparks() { return sparks; }, get state() { return state; },
    get collected() { return collected; }, get dash() { return dash; }
  }; reset(); requestAnimationFrame(frame);`);
vm.runInNewContext(source, sandbox);
const game = sandbox.test;
assert.equal(game.state, 'playing');
assert.equal(game.player.health, 3);
assert.equal(game.enemies.length, 2);
assert.equal(game.sparks.length, 5);
game.draw(); // Smoke test all initial draw calls against a no-op context.
console.log('PASS initialization and draw-call smoke test (not rendered)');

const pointer = (x, y) => ({ clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', preventDefault() {} });
handlers['#game:pointerdown'](pointer(180, 552));
handlers['#game:pointermove'](pointer(180, 430));
game.update(.32);
assert.equal(game.vector().charge, 1);
handlers['#game:pointerup'](pointer(180, 430));
for (let i = 0; i < 10; i++) game.update(.025);
assert.equal(game.dash, null);
assert.ok(Math.abs(game.player.y - 440) < .001);
console.log('PASS synthetic pointer hold, aim, release and 112px dash');

const stopped = game.sweep(180, 460, 0, -180);
assert.ok(stopped.hit);
assert.ok(stopped.y >= 432 && stopped.y <= 433);
assert.equal(game.sweep(294, 460, 0, -100).hit, false);
const upper = game.sweep(200, 320, 0, -100);
assert.ok(upper.hit && upper.y >= 296);
console.log('PASS thin-wall swept collision and open gap');

game.reset(); game.update(0);
for (let i = 0; i < 3; i++) {
  game.player.x = game.enemies[0].x; game.player.y = game.enemies[0].y;
  game.player.immune = 0; game.update(0);
}
assert.equal(game.player.health, 0);
assert.equal(game.state, 'lost');
assert.equal(elements['#result'].hidden, false);
handlers['#retry:click']();
assert.equal(game.state, 'playing');
assert.equal(game.player.health, 3);
assert.equal(elements['#result'].hidden, true);
console.log('PASS damage, loss and retry');

for (const spark of game.sparks) {
  game.player.x = spark.x; game.player.y = spark.y; game.update(0);
}
assert.equal(game.collected, 5);
assert.equal(game.state, 'playing');
game.player.x = 180; game.player.y = 143; game.update(0);
assert.equal(game.state, 'won');
assert.equal(elements['#result-title'].textContent, 'Harbor alight.');
handlers['#retry:click']();
assert.equal(game.collected, 0);
assert.equal(game.state, 'playing');
console.log('PASS five-spark collection, exit, win and replay');
