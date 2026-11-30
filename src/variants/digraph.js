/* Digraph: points joined by arrows, a wireframe directed graph turning slowly in space. Nearer
   points and edges are larger and thicker, so depth shows without colour, and a dot runs along
   each edge from source to target. The graph comes from the seed, so ?ambientSeed=<n> replays it.
   A click adds a few points where it lands; past MAX_NODES the graph starts over. The graph is
   drawn wider than tall, so it spans the masthead rather than sitting behind its middle.

   Every step moves every edge, so the drawing is cheap by design: its elements are made once, at
   start, and a step only sets their attributes. Edges, arrowheads and points are each one path per
   depth band, not one element per edge. */
export var START = 12, MAX_NODES = 40;
var BANDS = 3, WIDTHS = [0.7, 1.1, 1.6], SPIN = 0.004, CAMERA = 3;
// The axis the graph turns about: mostly upright, tipped toward the reader. Unit length.
var AXIS = (function () { var a = { x: 0.3, y: 1, z: 0.15 }, l = Math.hypot(a.x, a.y, a.z); return { x: a.x / l, y: a.y / l, z: a.z / l }; })();

/* A point in the ball of radius 1.15; or, with [near], within [reach] of it on each axis. A point
   near a click may fall outside the ball, since a click can land anywhere on the masthead. */
function point(rand, near, reach, click) {
  for (;;) {
    var p = { x: rand() * 2 - 1, y: rand() * 2 - 1, z: rand() * 2 - 1 };
    if (near) p = { x: near.x + p.x * reach, y: near.y + p.y * reach, z: near.z + p.z * reach };
    if (click || Math.hypot(p.x, p.y, p.z) <= 1.15) return p;
  }
}

function has(edges, a, b) {
  return edges.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); });
}

/* Joins point [i] to an earlier one, in a random direction, and now and then adds a second edge. */
function join(edges, i, rand) {
  var j = Math.floor(rand() * i);
  edges.push(rand() < 0.5 ? [i, j] : [j, i]);
  if (i > 1 && rand() < 0.4) {
    var k = Math.floor(rand() * i);
    if (!has(edges, i, k)) edges.push(rand() < 0.5 ? [i, k] : [k, i]);
  }
}

/* A new graph of START points within a ball of radius about 1, every point joined to an earlier
   one, so it hangs together. Edges are [source, target] index pairs. */
export function graph(rand) {
  var nodes = [], edges = [];
  for (var i = 0; i < START; i++) {
    nodes.push(point(rand));
    if (i > 0) join(edges, i, rand);
  }
  return { nodes: nodes, edges: edges };
}

/* [g] with three to five more points, each joined to the graph: close round [at] (a point in
   space) when given, else each near an existing point. A new graph instead when that would pass
   MAX_NODES. */
export function grow(g, rand, at) {
  var add = 3 + Math.floor(rand() * 3);
  if (g.nodes.length + add > MAX_NODES) return graph(rand);
  var nodes = g.nodes.slice(), edges = g.edges.slice();
  for (var k = 0; k < add; k++) {
    nodes.push(at ? point(rand, at, 0.1, true) : point(rand, nodes[Math.floor(rand() * nodes.length)], 0.4));
    join(edges, nodes.length - 1, rand);
  }
  return { nodes: nodes, edges: edges };
}

/* [p] turned by [angle] radians about the graph's axis. */
export function rotate(p, angle) {
  if (angle === 0) return { x: p.x, y: p.y, z: p.z };
  var c = Math.cos(angle), s = Math.sin(angle), k = AXIS;
  var dot = k.x * p.x + k.y * p.y + k.z * p.z;
  return {
    x: p.x * c + (k.y * p.z - k.z * p.y) * s + k.x * dot * (1 - c),
    y: p.y * c + (k.z * p.x - k.x * p.z) * s + k.y * dot * (1 - c),
    z: p.z * c + (k.x * p.y - k.y * p.x) * s + k.z * dot * (1 - c)
  };
}

/* Where [p] lands on a [width] x [height] masthead, seen from a camera on the +z side, and its
   scale there (1 at the centre's depth, more nearer). The graph is drawn wider than tall, to fill
   the masthead; [stretch] undoes the host's horizontal stretch. */
export function project(p, width, height, stretch) {
  var scale = CAMERA / (CAMERA - p.z);
  var ry = height * 0.38, rx = width * 0.42 / (stretch || 1);
  return { x: width / 2 + p.x * rx * scale, y: height / 2 + p.y * ry * scale, scale: scale };
}

function band(z) { return z < -0.35 ? 0 : z < 0.35 ? 1 : 2; }
function f(v) { return v.toFixed(1); }
function circle(x, y, r) { return 'M' + f(x - r) + ' ' + f(y) + 'a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(2 * r) + ' 0a' + f(r) + ' ' + f(r) + ' 0 1 0 ' + f(-2 * r) + ' 0'; }

export default function digraph(layer, m) {
  var W = m.width, H = m.height;
  var rs = (m.seed() >>> 0) || 1;
  function rand() { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 0x100000000; }
  // A small seed's first draw is always about 0.24, so it's thrown away.
  rand();
  var g = graph(rand), angle = rand() * Math.PI * 2, n = 0;

  var bands = [];
  for (var b = 0; b < BANDS; b++) {
    var cls = ' masthead-digraph-band-' + b;
    bands.push({
      edges: m.el('path', { 'class': 'masthead-digraph-edges' + cls, 'stroke-width': WIDTHS[b] }),
      arrows: m.el('path', { 'class': 'masthead-digraph-arrows' + cls, 'stroke-width': WIDTHS[b] }),
      nodes: m.el('path', { 'class': 'masthead-digraph-nodes' + cls, 'stroke-width': WIDTHS[b] })
    });
  }
  var dots = m.el('path', { 'class': 'masthead-digraph-dots' });

  function draw() {
    var stretch = m.stretch() || 1;
    var world = g.nodes.map(function (p) { return rotate(p, angle); });
    var flat = world.map(function (p) { return project(p, W, H, stretch); });
    var edges = ['', '', ''], arrows = ['', '', ''], nodes = ['', '', ''], dot = '';
    g.edges.forEach(function (e, i) {
      var a = flat[e[0]], t = flat[e[1]];
      var dx = t.x - a.x, dy = t.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      var ra = 3 * a.scale, rt = 3 * t.scale;
      var k = band((world[e[0]].z + world[e[1]].z) / 2);
      // From rim to rim, and an arrowhead at the target's rim.
      var tx = t.x - ux * rt, ty = t.y - uy * rt, head = 5 * t.scale;
      edges[k] += 'M' + f(a.x + ux * ra) + ' ' + f(a.y + uy * ra) + 'L' + f(tx) + ' ' + f(ty);
      arrows[k] += 'M' + f(tx - head * (ux * 0.9 - uy * 0.45)) + ' ' + f(ty - head * (uy * 0.9 + ux * 0.45)) +
        'L' + f(tx) + ' ' + f(ty) + 'L' + f(tx - head * (ux * 0.9 + uy * 0.45)) + ' ' + f(ty - head * (uy * 0.9 - ux * 0.45));
      var u = ((n * 0.006 + i * 0.37) % 1);
      dot += circle(a.x + dx * u, a.y + dy * u, 1.4 * (a.scale + (t.scale - a.scale) * u));
    });
    flat.forEach(function (p, i) { nodes[band(world[i].z)] += circle(p.x, p.y, 3 * p.scale); });
    bands.forEach(function (el, k) {
      el.edges.setAttribute('d', edges[k]);
      el.arrows.setAttribute('d', arrows[k]);
      el.nodes.setAttribute('d', nodes[k]);
    });
    dots.setAttribute('d', dot);
  }
  draw();

  return {
    interval: 40,
    poke: function (x, y) {
      // The point in space under the click, at the centre's depth, turned back to the graph's frame.
      var flat = project({ x: 1, y: 1, z: 0 }, W, H, m.stretch() || 1);
      var view = { x: (x - W / 2) / (flat.x - W / 2), y: (y - H / 2) / (flat.y - H / 2), z: 0 };
      g = grow(g, rand, rotate(view, -angle));
      draw();
    },
    step: function () {
      n += 1;
      angle += SPIN;
      draw();
    }
  };
}
