import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { variants } from '../src/variants.js';
import { find, run, serialize } from './fake.js';

// Imported inside each test, so the file still loads while the variant doesn't exist.
const load = () => import('../src/variants/waves.js');
const lcg = (seed) => { let r = seed; return () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 0x100000000); };
// Depth z runs from 0 at the horizon to 1 nearest the reader.
const grid = () => { const out = []; for (let x = 0; x <= 1200; x += 60) for (let z = 0.05; z < 0.95; z += 0.05) out.push([x, z]); return out; };

describe('waves', () => {
  it('is listed', async () => {
    assert.equal(typeof variants.waves, 'function');
    assert.equal(typeof (await variants.waves()).default, 'function');
  });

  it('builds the same sea from the same seed, and another from another', async () => {
    const { sea } = await load();
    assert.deepEqual(sea(lcg(42)), sea(lcg(42)));
    assert.notDeepEqual(sea(lcg(42)), sea(lcg(43)));
  });

  it('stays calm: no swell rises past its amplitude', async () => {
    const { AMPLITUDE, height, sea } = await load();
    for (const seed of [1, 2, 42, 99999]) {
      const s = sea(lcg(seed));
      for (let n = 0; n < 400; n += 37) for (const [x, z] of grid()) assert.ok(Math.abs(height(x, z, n, s)) <= AMPLITUDE, `${seed} ${x} ${z} ${n}`);
    }
  });

  it('rolls toward the reader', async () => {
    const { height, sea } = await load();
    const s = sea(lcg(42));
    // One step on, the surface matches itself moved a little nearer better than moved farther.
    let forward = 0, back = 0;
    for (const [x, z] of grid()) {
      const now = height(x, z, 100, s);
      forward += Math.abs(height(x, z + 0.01, 101, s) - now);
      back += Math.abs(height(x, z - 0.01, 101, s) - now);
    }
    assert.ok(forward < back, `${forward} ${back}`);
  });

  it('sends a larger swell forward from a click', async () => {
    const { AMPLITUDE, advance, height, pokeSwell } = await load();
    const swell = pokeSwell(300);
    const s = { waves: [], swells: [swell] };
    const at = (x) => height(x, swell.z, 0, s);
    assert.ok(at(300) > AMPLITUDE * 0.5, at(300));
    assert.ok(at(300) > at(900) * 4);
    const before = swell.z;
    const after = advance([swell]);
    assert.ok(after[0].z > before);
    // It leaves once it reaches the reader.
    let swells = [swell];
    for (let i = 0; i < 2000 && swells.length; i++) swells = advance(swells);
    assert.equal(swells.length, 0);
  });

  it('draws its lines once and moves them, and a click changes them', async () => {
    const waves = (await load()).default;
    const { layer, art } = run(waves, 0);
    const lines = find(layer, 'masthead-waves-line');
    assert.ok(lines.length >= 8, lines.length);
    const first = lines.map((l) => l.attrs.d).join();
    art.step(1, art.interval);
    assert.notEqual(lines.map((l) => l.attrs.d).join(), first);
    const plain = run(waves, 20).layer;
    const poked = run(waves, 0);
    poked.art.poke(600, 160, 0, 0);
    for (let i = 1; i <= 20; i++) poked.art.step(i, i * poked.art.interval);
    assert.notEqual(serialize(poked.layer), serialize(plain));
  });

  it('runs a thousand steps and replays from its seed', async () => {
    const waves = (await load()).default;
    assert.equal(typeof run(waves, 1000).art.step, 'function');
    assert.equal(serialize(run(waves, 300, { seed: 42 }).layer), serialize(run(waves, 300, { seed: 42 }).layer));
  });
});
