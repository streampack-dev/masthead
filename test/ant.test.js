import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { variants } from '../src/variants.js';
import { find, run, serialize } from './fake.js';

// Imported inside each test, so the file still loads while the variant doesn't exist.
const load = () => import('../src/variants/ant.js');
const seeds = Array.from({ length: 3000 }, (_, i) => Math.imul(i + 1, 2654435761) >>> 1);
// An empty world of [columns] x [rows] with one ant in the middle, facing up (dir 0).
const world = (columns, rows) => ({
  columns, rows, cells: new Uint8Array(columns * rows),
  ants: [{ x: columns >> 1, y: rows >> 1, dir: 0 }]
});
// Whether the ant moved 2 cells across and 2 down or up in every 104 steps from [t] for 520
// steps: the highway's period.
const highway = (pos, t) => {
  for (let k = t; k < t + 520; k++) {
    const [a, b] = [pos[k], pos[k + 104]];
    if (Math.abs(b[0] - a[0]) !== 2 || Math.abs(b[1] - a[1]) !== 2) return false;
  }
  return true;
};
const paints = (layer) => {
  const out = new Set();
  (function walk(e) {
    const m = /masthead-paint-(?:fill|stroke)-(\d)/.exec(e.attrs.class || '');
    if (m) out.add(Number(m[1]));
    e.children.forEach(walk);
  })(layer);
  return out;
};
const cellCount = (layer) => find(layer, 'masthead-ant-cells')
  .reduce((n, p) => n + (p.attrs.d || '').split('M').length - 1, 0);

describe('ant', () => {
  it('is listed', async () => {
    assert.equal(typeof variants.ant, 'function');
    assert.equal(typeof (await variants.ant()).default, 'function');
  });

  it('turns right on an empty cell and sets it', async () => {
    const { move } = await load();
    const w = world(9, 9);
    move(w, 'RL');
    assert.equal(w.cells[4 * 9 + 4], 1);
    assert.deepEqual(w.ants[0], { x: 5, y: 4, dir: 1 });
  });

  it('turns left on a set cell and clears it', async () => {
    const { move } = await load();
    const w = world(9, 9);
    w.cells[4 * 9 + 4] = 1;
    move(w, 'RL');
    assert.equal(w.cells[4 * 9 + 4], 0);
    assert.deepEqual(w.ants[0], { x: 3, y: 4, dir: 3 });
  });

  it('cycles the states of a longer rule', async () => {
    const { move } = await load();
    const w = world(9, 9);
    const seen = [];
    for (let i = 0; i < 3; i++) {
      w.ants[0] = { x: 4, y: 4, dir: 0 };
      move(w, 'RLR');
      seen.push(w.cells[4 * 9 + 4]);
    }
    assert.deepEqual(seen, [1, 2, 0]);
  });

  it('wraps round the edges', async () => {
    const { move } = await load();
    const w = world(9, 9);
    w.ants[0] = { x: 8, y: 0, dir: 0 };
    move(w, 'RL');
    assert.deepEqual(w.ants[0], { x: 0, y: 0, dir: 1 });
  });

  it('builds the highway after about ten thousand steps', async () => {
    const { move } = await load();
    const w = world(400, 400);
    const pos = [];
    for (let t = 0; t <= 11200; t++) { pos.push([w.ants[0].x, w.ants[0].y]); move(w, 'RL'); }
    assert.equal(highway(pos, 9000), false);
    assert.equal(highway(pos, 10000), true);
  });

  it('colours about a third of its runs, the same way for the same seed', async () => {
    const { coloured } = await load();
    const share = seeds.filter(coloured).length / seeds.length;
    assert.ok(share > 0.29 && share < 0.38, String(share));
    for (const seed of seeds.slice(0, 50)) assert.equal(coloured(seed), coloured(seed));
  });

  it('runs two states in monochrome and more only in colour', async () => {
    const { coloured, plan } = await load();
    for (const seed of seeds.slice(0, 300)) {
      const p = plan(seed);
      if (coloured(seed)) assert.ok(p.rule.length > 2, `${seed} ${p.rule}`);
      else assert.equal(p.rule, 'RL', String(seed));
      assert.match(p.rule, /^[LR]+$/);
    }
  });

  it('starts one to three ants', async () => {
    const { plan } = await load();
    const counts = new Set(seeds.slice(0, 300).map((s) => plan(s).ants.length));
    assert.deepEqual([...counts].sort(), [1, 2, 3]);
  });

  it('starts ants clear of the name', async () => {
    const { COLUMNS, ROWS, plan } = await load();
    const { behindName } = await import('../src/name.js');
    const ants = seeds.slice(0, 300).flatMap((s) => [0, 1, 2].flatMap((n) => plan(s, n).ants));
    // In cells, as a share of the masthead: the area scales with it.
    for (const a of ants) assert.ok(!behindName((a.x + 0.5) / COLUMNS, (a.y + 0.5) / ROWS, 1, 1), `${a.x} ${a.y}`);
    assert.ok(ants.some((a) => a.x < COLUMNS / 2) && ants.some((a) => a.x > COLUMNS / 2));
  });

  it('paints only coloured runs', async () => {
    const { coloured, default: ant } = await load();
    const plain = seeds.find((s) => !coloured(s)), bright = seeds.find(coloured);
    assert.equal(paints(run(ant, 400, { seed: plain }).layer).size, 0);
    assert.ok(paints(run(ant, 400, { seed: bright }).layer).size > 0);
  });

  it('runs a thousand steps and replays from its seed', async () => {
    const { default: ant } = await load();
    const { layer } = run(ant, 1000, { seed: 42 });
    assert.ok(cellCount(layer) > 0);
    assert.equal(serialize(run(ant, 300, { seed: 42 }).layer), serialize(run(ant, 300, { seed: 42 }).layer));
    assert.notEqual(serialize(run(ant, 300, { seed: 42 }).layer), serialize(run(ant, 300, { seed: 43 }).layer));
  });

  it('starts a clean grid after a run', async () => {
    const { RUN, default: ant } = await load();
    const { layer, art } = run(ant, RUN - 1, { seed: 42 });
    const before = cellCount(layer);
    art.step(RUN, RUN * art.interval);
    art.step(RUN + 1, (RUN + 1) * art.interval);
    assert.ok(cellCount(layer) < before / 4, `${before} -> ${cellCount(layer)}`);
  });

  it('adds an ant where it is clicked', async () => {
    const { default: ant } = await load();
    const { layer, art } = run(ant, 50, { seed: 42 });
    const before = find(layer, 'masthead-ant-walker').length;
    art.poke(600, 160, 50, 50 * art.interval);
    const ants = find(layer, 'masthead-ant-walker');
    assert.equal(ants.length, before + 1);
    const [x, y] = /translate\(([\d.]+) ([\d.]+)\)/.exec(ants.at(-1).attrs.transform).slice(1).map(Number);
    assert.ok(Math.abs(x - 600) < 12 && Math.abs(y - 160) < 12, `${x} ${y}`);
  });

  it('takes clicks anywhere and runs on', async () => {
    const { default: ant } = await load();
    const { art } = run(ant, 50);
    for (const [x, y] of [[0, 0], [600, 160], [1200, 320], [37.5, 301.2]]) art.poke(x, y, 50, 50 * 40);
    for (let i = 51; i <= 1000; i++) art.step(i, i * 40);
  });
});
