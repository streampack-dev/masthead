import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { variants } from '../src/variants.js';
import { find, run, serialize } from './fake.js';

// Imported inside each test, so the file still loads while the variant doesn't exist.
const load = () => import('../src/variants/livestock.js');
const lcg = (seed) => { let r = seed; return () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 0x100000000); };

describe('livestock', () => {
  it('is listed', async () => {
    assert.equal(typeof variants.livestock, 'function');
    assert.equal(typeof (await variants.livestock()).default, 'function');
  });

  it('puts sheep and cows in the pasture, and no goats', async () => {
    const { herd } = await load();
    for (const seed of [1, 2, 42, 99999]) {
      const animals = herd(lcg(seed), 1200);
      const kinds = new Set(animals.map((a) => a.kind));
      assert.deepEqual([...kinds].sort(), ['cow', 'sheep'], `${seed}`);
      for (const a of animals) assert.ok(a.x >= 0 && a.x <= 1200, `${seed} ${a.x}`);
    }
    assert.deepEqual(herd(lcg(42), 1200), herd(lcg(42), 1200));
  });

  it('tells a cow from a sheep by shape and size', async () => {
    const { outline, size } = await load();
    assert.ok(size('cow').w > size('sheep').w);
    assert.ok(size('cow').h > size('sheep').h);
    assert.notEqual(outline('cow', 'graze'), outline('sheep', 'graze'));
  });

  it('mostly grazes, sometimes walks a few steps and looks up', async () => {
    const { behave, herd } = await load();
    const rand = lcg(42);
    const animals = herd(rand, 1200);
    const count = { graze: 0, walk: 0, look: 0 };
    for (let n = 0; n < 3000; n++) {
      for (const a of animals) {
        const x = a.x;
        behave(a, rand, 1200);
        count[a.state] += 1;
        if (a.state === 'graze') assert.equal(a.x, x, 'a grazing animal stands still');
        assert.ok(a.x >= -40 && a.x <= 1240, `${a.x}`);
      }
    }
    const total = count.graze + count.walk + count.look;
    assert.ok(count.graze > total / 2, JSON.stringify(count));
    assert.ok(count.walk > 0 && count.look > 0, JSON.stringify(count));
  });

  it('startles the nearest animals away from a click, and leaves the far ones grazing', async () => {
    const { behave, startle } = await load();
    const near = { kind: 'sheep', x: 620, depth: 0.5, state: 'graze' };
    const left = { kind: 'cow', x: 560, depth: 0.5, state: 'graze' };
    const far = { kind: 'cow', x: 100, depth: 0.5, state: 'graze' };
    startle([near, left, far], 600, 200);
    assert.notEqual(near.state, 'graze');
    assert.notEqual(left.state, 'graze');
    assert.equal(far.state, 'graze');
    const rand = lcg(7);
    for (let n = 0; n < 60; n++) for (const a of [near, left]) behave(a, rand, 1200);
    assert.ok(near.x > 620, `${near.x}`);
    assert.ok(left.x < 560, `${left.x}`);
  });

  it('draws in classes, never in colours of its own, and a click changes the scene', async () => {
    const livestock = (await load()).default;
    const { layer } = run(livestock, 10);
    assert.ok(find(layer, 'masthead-livestock-sheep').length > 0);
    assert.ok(find(layer, 'masthead-livestock-cow').length > 0);
    assert.ok(!/#[0-9a-f]{3,6}|rgb|hsl|"fill"|"stroke"/i.test(serialize(layer)));
    const plain = run(livestock, 30).layer;
    const poked = run(livestock, 0);
    for (let x = 0; x <= 1200; x += 150) poked.art.poke(x, 260, 0, 0);
    for (let i = 1; i <= 30; i++) poked.art.step(i, i * poked.art.interval);
    assert.notEqual(serialize(poked.layer), serialize(plain));
  });

  it('runs a thousand steps and replays from its seed', async () => {
    const livestock = (await load()).default;
    assert.equal(typeof run(livestock, 1000).art.step, 'function');
    assert.equal(serialize(run(livestock, 300, { seed: 42 }).layer), serialize(run(livestock, 300, { seed: 42 }).layer));
  });
});
