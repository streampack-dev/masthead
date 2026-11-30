import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { variants } from '../src/variants.js';
import { find, run, serialize } from './fake.js';

// Imported inside each test, so the file still loads while the variant doesn't exist.
const load = () => import('../src/variants/digraph.js');
const lcg = (seed) => { let r = seed; return () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 0x100000000); };

/* Every edge joins two different points, no edge is there twice, and every point has an edge. */
function wellFormed(g) {
  const seen = new Set();
  for (const [a, b] of g.edges) {
    assert.ok(a !== b, `self edge ${a}`);
    assert.ok(a >= 0 && a < g.nodes.length && b >= 0 && b < g.nodes.length, `${a} ${b}`);
    assert.ok(!seen.has(a + '>' + b), `duplicate ${a}>${b}`);
    seen.add(a + '>' + b);
  }
  g.nodes.forEach((_, i) => assert.ok(g.edges.some(([a, b]) => a === i || b === i), `point ${i} has no edge`));
}

/* Every element under root, depth first. */
function elements(root) {
  const out = [];
  (function walk(e) { out.push(e); e.children.forEach(walk); })(root);
  return out;
}

describe('digraph', () => {
  it('is listed', async () => {
    assert.equal(typeof variants.digraph, 'function');
    assert.equal(typeof (await variants.digraph()).default, 'function');
  });

  it('builds a well-formed graph from the seed', async () => {
    const { START, graph } = await load();
    for (const seed of [1, 2, 42, 99999]) {
      const g = graph(lcg(seed));
      assert.equal(g.nodes.length, START);
      wellFormed(g);
    }
    assert.deepEqual(graph(lcg(42)), graph(lcg(42)));
    assert.notDeepEqual(graph(lcg(42)), graph(lcg(43)));
  });

  it('adds three to five joined points on a click, and starts over past the maximum', async () => {
    const { MAX_NODES, START, graph, grow } = await load();
    const rand = lcg(42);
    let g = graph(rand);
    let resets = 0;
    for (let i = 0; i < 40; i++) {
      const before = g.nodes.length;
      g = grow(g, rand);
      wellFormed(g);
      assert.ok(g.nodes.length <= MAX_NODES, `${g.nodes.length}`);
      if (g.nodes.length < before) {
        resets += 1;
        assert.equal(g.nodes.length, START);
      } else {
        assert.ok(g.nodes.length - before >= 3 && g.nodes.length - before <= 5, `${before} -> ${g.nodes.length}`);
      }
    }
    assert.ok(resets >= 1, 'never reset');
  });

  it("puts a click's points near where it lands", async () => {
    const { graph, grow } = await load();
    const rand = lcg(42);
    const at = { x: 0.9, y: -0.5, z: 0.2 };
    const before = graph(rand);
    const after = grow(before, rand, at);
    const added = after.nodes.slice(before.nodes.length);
    assert.ok(added.length >= 3);
    for (const p of added) assert.ok(Math.hypot(p.x - at.x, p.y - at.y, p.z - at.z) <= 0.5, JSON.stringify(p));
  });

  it("draws a click's points under the pointer", async () => {
    const digraph = (await load()).default;
    const { layer, art } = run(digraph, 50);
    art.poke(150, 90, 50, 50 * art.interval);
    // Point centres, from each circle's 'M x-r y a r ...'.
    const centres = find(layer, 'masthead-digraph-nodes')
      .flatMap((p) => [...(p.attrs.d || '').matchAll(/M(-?[\d.]+) (-?[\d.]+)a([\d.]+)/g)])
      .map((c) => ({ x: Number(c[1]) + Number(c[3]), y: Number(c[2]) }));
    const near = centres.filter((c) => Math.hypot(c.x - 150, c.y - 90) < 80);
    assert.ok(near.length >= 3, JSON.stringify(centres));
  });

  it('spreads across the masthead, not only its middle', async () => {
    const digraph = (await load()).default;
    for (const seed of [1, 42, 99999]) {
      const { layer } = run(digraph, 10, { seed });
      const xs = find(layer, 'masthead-digraph-nodes')
        .flatMap((p) => [...(p.attrs.d || '').matchAll(/M(-?[\d.]+) /g)].map((c) => Number(c[1])));
      assert.ok(Math.max(...xs) - Math.min(...xs) > 1200 * 0.6, `${seed}: ${Math.min(...xs)}..${Math.max(...xs)}`);
    }
  });

  it('projects in perspective: nearer is larger', async () => {
    const { project } = await load();
    const centre = project({ x: 0, y: 0, z: 0 }, 1200, 320);
    assert.equal(centre.x, 600);
    assert.equal(centre.y, 160);
    const near = project({ x: 0.5, y: 0, z: 0.5 }, 1200, 320);
    const far = project({ x: 0.5, y: 0, z: -0.5 }, 1200, 320);
    assert.ok(near.scale > far.scale);
    assert.ok(near.x - 600 > far.x - 600, `${near.x} ${far.x}`);
  });

  it('turns about its axis, keeping every point the same distance from the centre', async () => {
    const { rotate } = await load();
    const p = { x: 0.3, y: -0.2, z: 0.4 };
    const q = rotate(p, 0.7);
    const length = (v) => Math.hypot(v.x, v.y, v.z);
    assert.ok(Math.abs(length(q) - length(p)) < 1e-9);
    assert.notDeepEqual(q, p);
    assert.deepEqual(rotate(p, 0), p);
  });

  it('draws its edges in a few depth bands, nearer bands thicker', async () => {
    const digraph = (await load()).default;
    const { layer } = run(digraph, 1);
    const bands = find(layer, 'masthead-digraph-edges');
    assert.ok(bands.length >= 2 && bands.length <= 4, `${bands.length}`);
    const widths = bands.map((b) => Number(b.attrs['stroke-width']));
    for (let i = 1; i < widths.length; i++) assert.ok(widths[i] > widths[i - 1], widths.join());
    assert.ok(find(layer, 'masthead-digraph-arrows').length === bands.length);
  });

  it('makes its elements once: steps and clicks only change their attributes', async () => {
    const digraph = (await load()).default;
    const { layer, art } = run(digraph, 0);
    const made = elements(layer);
    const dots = find(layer, 'masthead-digraph-dots').map((d) => d.attrs.d).join();
    for (let i = 1; i <= 2000; i++) {
      if (i % 50 === 0) art.poke((i * 37) % 1200, (i * 13) % 320, i, i * art.interval);
      art.step(i, i * art.interval);
    }
    const now = elements(layer);
    assert.equal(now.length, made.length);
    now.forEach((e, i) => assert.equal(e, made[i]));
    assert.notEqual(find(layer, 'masthead-digraph-dots').map((d) => d.attrs.d).join(), dots);
  });

  it('runs no faster than every 32 ms', async () => {
    const digraph = (await load()).default;
    assert.ok(run(digraph, 0).art.interval >= 32);
  });

  it('runs a thousand steps and replays from its seed', async () => {
    const digraph = (await load()).default;
    assert.equal(typeof run(digraph, 1000).art.step, 'function');
    assert.equal(serialize(run(digraph, 300, { seed: 42 }).layer), serialize(run(digraph, 300, { seed: 42 }).layer));
  });
});
