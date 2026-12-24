const assert = require('node:assert/strict');
const N = require('./src/engine.js');
let seed = 734249;
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const ready = (mode = 3) => {
  const s = N.create(mode, []);
  s.actor = 0;
  s.phase = 'move';
  s.crew[0].ap = 30;
  return s;
};
const move = (s, type, via, power) => assert.ok(N.act(s, { type, via, power }), `${type} ${via} ${power}`);
const has = (s, type, via) => N.options(s).some((a) => a.type === type && a.via === via);
assert.equal(N.score([0, 1]), 0);
assert.equal(N.score([1, 2, 0]), null);
assert.equal(N.score([2, 2, 0]), null);
assert.equal(N.score([1, 2, 2, 0]), 0);
assert.equal(N.score({ 1: 2, 3: 0 }), 1);
for (const [m, n] of [2, 6, 12, 16].entries()) assert.equal(Object.keys(N.create(m, []).doors).length, n);
{
  const s = N.create(0, []);
  for (const h of [0, 1]) {
    assert(N.pick(s, 0, 0));
    assert(!N.pick(s, 0, 1));
    assert(N.pick(s, 1, h));
    N.reveal(s);
  }
  assert.equal(s.round, 1);
  assert.equal(s.crew[0].ap, 1);
  move(s, 'pass');
  assert.equal(s.round, 2);
  N.pick(s, 0, 1);
  N.pick(s, 1, 2);
  N.reveal(s);
  assert.equal(s.crew[0].ap, 2);
  move(s, 'base');
  move(s, 'base');
  assert.equal(s.phase, 'pick');
}
{
  const s = ready();
  assert(!has(s, 'flag'));
  assert(!has(s, 'gun'));
  assert(!has(s, 'open', '1>0'));
  for (let i = 0; i < 3; i++) move(s, 'base');
  assert(!has(s, 'base'));
  move(s, 'flag');
  for (let i = 0; i < 6; i++) move(s, 'gun');
  assert(!has(s, 'gun'));
  move(s, 'upgrade');
  assert.deepEqual(s.crew[0].guns, [2, 1, 1, 1, 1, 1]);
  assert(!has(s, 'open', '0>2'));
  move(s, 'open', '0>1');
  assert.equal(s.doors['1>0'].state, 'closed');
  const v = s.crew[1];
  Object.assign(v, { base: 3, flag: true, guns: [1, 2] });
  move(s, 'fire', '0>1', 1);
  assert.deepEqual(v.guns, [1]);
  move(s, 'fire', '0>1', 2);
  assert.equal(v.flag, false);
  assert.equal(v.base, 3);
  move(s, 'fire', '0>1', 2);
  move(s, 'fire', '0>1', 2);
  assert(!v.alive);
  assert.equal(v.lord, 0);
  assert(has(s, 'open', '1>2'));
  assert.equal(s.crew[2].alive, true);
  move(s, 'open', '1>2');
  move(s, 'fire', '1>2', 1);
  assert(!s.crew[2].alive);
}
{
  const s = ready(0),
    [a, b] = s.crew;
  a.guns = [2];
  a.ap = 3;
  b.ap = 3;
  move(s, 'open', '0>1');
  assert.equal(s.phase, 'guard');
  assert(!N.act(s, { type: 'base' }));
  N.react(s, 1);
  assert.equal(s.doors['0>1'].state, 'closed');
  move(s, 'open', '0>1');
  N.react(s, 0);
  move(s, 'fire', '0>1', 2);
  assert.equal(a.ap, 0);
  assert(!N.react(s, 5));
  N.react(s, 2);
  assert.equal(a.ap, 1);
  assert.equal(s.phase, 'move');
  assert.equal(b.ap, 0);
  assert.equal(s.doors['0>1'].state, 'locked');
  assert(!has(s, 'open', '0>1'));
  assert(!N.act(s, { type: 'fire', via: '0>1', power: 2 }));
  assert.equal(a.ap, 1);
  move(s, 'unlock', '0>1');
  assert.equal(s.phase, 'pick');
}
{
  const s = ready();
  s.crew[0].guns = [1];
  move(s, 'unlock', '0>4');
  move(s, 'open', '0>4');
  const before = JSON.stringify(s.doors);
  move(s, 'take', '0>4');
  assert.equal(before, JSON.stringify(s.doors));
  assert.equal(s.fort, 0);
  assert(!has(s, 'fire', '4>2'));
  move(s, 'open', '4>2');
  assert(!has(s, 'lock', '4>2'));
  s.crew[2].base = 3;
  move(s, 'fire', '4>2', 3);
  assert(!s.crew[2].alive);
  assert.equal(s.crew[1].alive, true);
  move(s, 'shut', '0>4');
  move(s, 'lock', '0>4');
  assert(!has(s, 'open', '0>4'));
  s.actor = 1;
  s.crew[1].ap = 5;
  s.crew[1].guns = [1];
  move(s, 'unlock', '1>4');
  move(s, 'open', '1>4');
  N.react(s, 0);
  move(s, 'take', '1>4');
  assert.equal(s.fort, 1);
}
for (let mode = 0; mode < 4; mode++) {
  let max = 0,
    total = 0;
  for (let game = 0; game < 100; game++) {
    const s = N.create(mode, [true, true, true, true]);
    for (let n = 0; n < 12000 && s.phase !== 'finish'; n++) {
      switch (s.phase) {
        case 'pick':
          for (const c of N.living(s)) assert(N.pick(s, c.id, Math.floor(random() * 3)));
          break;
        case 'reveal':
          N.reveal(s);
          break;
        case 'guard':
          assert(N.react(s, N.defend(s, random)));
          break;
        case 'move':
          assert(N.act(s, N.plan(s)));
          break;
      }
      for (const v of s.crew) {
        assert(v.ap >= 0);
        assert(s.crew[v.lord].alive);
        assert(v.base >= 0 && v.base <= 3);
        assert(v.guns.length <= 6);
      }
      if (s.fort !== null) assert(s.crew[s.fort].alive);
    }
    assert.equal(s.phase, 'finish', `map ${mode} game ${game}`);
    assert.equal(N.living(s).length, 1);
    total += s.round;
    max = Math.max(max, s.round);
  }
  console.log(`Map ${mode}: 100 completed, mean ${total / 100} rounds, max ${max}`);
}
