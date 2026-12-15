/* Ant: Langton's ant on a grid of cells. Each step the ant turns by the letter of its rule for the
   state of the cell it stands on (R right, L left), moves that cell to its next state, and moves
   one cell on; the edges wrap round. The two-state rule RL makes a disordered blob for about ten
   thousand steps, then builds the diagonal highway. About one run in three is in colour: it runs a
   rule of three or more states, each state one paint from the palette. A run has one to three
   ants, starting beside the name rather than behind it; after RUN frames a new run starts on a clean grid, in the same mode. A click puts a new
   ant on the cell under it, facing up. The mode, rules and starts come from the seed, so
   ?ambientSeed=<n> replays a run. */
import { behindName } from '../name.js';

export var COLUMNS = 200;
export var ROWS = 53;
export var STEPS = 40; // ant steps per frame
export var RUN = 1500; // frames before a new run
export var MAX_ANTS = 8;
export var CLEAR = 1.1; // the gap ants start from the name, as a scale of its area // a click past this takes the oldest ant away

/* The rules of colour runs, each a letter for each state. Multi-state rules run only in colour:
   without colour, their states would look the same. */
export var RULES = ['LLRR', 'RLR', 'LRRRRRLLR', 'LLRRRLRLRLLR', 'RRLLLRLLLRRR'];

/* The paint of each state from 1 on: yellow through red and violet to green. A rule of more than
   nine states uses paints again. */
var PAINT_ORDER = [3, 2, 1, 9, 8, 7, 6, 5, 4];

/* The directions: 0 up, 1 right, 2 down, 3 left. */
var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

/* One step of every ant in [world] ({ columns, rows, cells, ants: [{ x, y, dir }] }) under
   [rule]. Each ant reads its cell's state, turns by the rule's letter for that state, moves the
   cell to the next state and steps forward, wrapping round the edges. Changes the world. */
export function move(world, rule) {
  var n = rule.length, cols = world.columns, rows = world.rows;
  for (var k = 0; k < world.ants.length; k++) {
    var a = world.ants[k], i = a.y * cols + a.x, s = world.cells[i];
    a.dir = (a.dir + (rule.charCodeAt(s) === 82 ? 1 : 3)) % 4;
    world.cells[i] = (s + 1) % n;
    a.x = (a.x + DX[a.dir] + cols) % cols;
    a.y = (a.y + DY[a.dir] + rows) % rows;
  }
}

function hash(seed, salt) {
  var v = Math.imul((seed >>> 0) ^ salt, 0x297a2d39) >>> 0;
  v = Math.imul(v ^ (v >>> 15), 0x85ebca6b) >>> 0;
  return (v ^ (v >>> 13)) >>> 0;
}

/* Whether the run from [seed] is in colour: about one in three, from a hash of its own. */
export function coloured(seed) {
  return hash(seed, 0x6a09e667) % 3 === 0;
}

/* Run [n] (from 0) of the masthead from [seed]: its rule, the two-state RL in monochrome, and its
   ants, one to three, each starting clear of the name's area (at scale CLEAR) and facing any
   way. */
export function plan(seed, n) {
  var rs = hash(seed + Math.imul(n || 0, 0x9e3779b1), 0x3c6ef372);
  function rand() { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 0x100000000; }
  rand();
  var rule = coloured(seed) ? RULES[Math.floor(rand() * RULES.length)] : 'RL';
  var r = rand(), count = r < 0.5 ? 1 : r < 0.8 ? 2 : 3, ants = [];
  for (var k = 0; k < count; k++) {
    var x, y;
    do {
      x = Math.floor(COLUMNS * (0.06 + rand() * 0.88));
      y = Math.floor(ROWS * (0.15 + rand() * 0.7));
    } while (behindName((x + 0.5) / COLUMNS, (y + 0.5) / ROWS, 1, 1, CLEAR));
    ants.push({ x: x, y: y, dir: Math.floor(rand() * 4) });
  }
  return { rule: rule, ants: ants };
}

export default function ant(layer, m) {
  var seed = m.seed(), colour = coloured(seed), runs = 0, frames = 0, run, world, paths, walkers = [];
  var cw = m.width / COLUMNS, ch = m.height / ROWS;
  var cellLayer = m.el('g', {}), antLayer = m.el('g', {});
  // An ant about two cells long, pointing up: head, thorax, abdomen and three legs a side.
  var BODY = 'M0 -5.5a1.3 1.3 0 1 0 0.01 0ZM0 -2.6a1 1.6 0 1 0 0.01 0ZM0 0.6a1.6 2.4 0 1 0 0.01 0Z' +
    'M-1 -1.4l-2.6 -1.6M1 -1.4l2.6 -1.6M-1 -0.6h-2.8M1 -0.6h2.8M-1 0.2l-2.6 1.8M1 0.2l2.6 1.8';

  function place(w, a) {
    w.setAttribute('transform', 'translate(' + ((a.x + 0.5) * cw).toFixed(1) + ' ' + ((a.y + 0.5) * ch).toFixed(1) + ') rotate(' + a.dir * 90 + ')');
  }
  function addWalker() { return m.el('path', { 'class': 'masthead-ant-walker', d: BODY }, antLayer); }

  function start() {
    run = plan(seed, runs++);
    world = { columns: COLUMNS, rows: ROWS, cells: new Uint8Array(COLUMNS * ROWS), ants: run.ants };
    while (cellLayer.firstChild) cellLayer.removeChild(cellLayer.firstChild);
    while (antLayer.firstChild) antLayer.removeChild(antLayer.firstChild);
    paths = [];
    for (var s = 1; s < run.rule.length; s++) {
      var paint = colour ? ' masthead-paint-fill-' + PAINT_ORDER[(s - 1) % PAINT_ORDER.length] : '';
      paths.push(m.el('path', { 'class': 'masthead-ant-cells' + paint }, cellLayer));
    }
    walkers = world.ants.map(addWalker);
    frames = 0;
  }

  function draw() {
    var inset = Math.min(cw, ch) * 0.16, mw = (cw - inset * 2).toFixed(1), mh = (ch - inset * 2).toFixed(1);
    var d = paths.map(function () { return []; });
    for (var i = 0; i < world.cells.length; i++) {
      var s = world.cells[i];
      if (s) d[s - 1].push('M' + ((i % COLUMNS) * cw + inset).toFixed(1) + ' ' + (Math.floor(i / COLUMNS) * ch + inset).toFixed(1) + 'h' + mw + 'v' + mh + 'h-' + mw + 'Z');
    }
    paths.forEach(function (p, k) { p.setAttribute('d', d[k].join('')); });
    world.ants.forEach(function (a, k) { place(walkers[k], a); });
  }

  start();
  draw();

  return {
    interval: 60,
    poke: function (x, y) {
      var a = {
        x: Math.min(COLUMNS - 1, Math.max(0, Math.floor(x / cw))),
        y: Math.min(ROWS - 1, Math.max(0, Math.floor(y / ch))),
        dir: 0
      };
      if (world.ants.length >= MAX_ANTS) { world.ants.shift(); antLayer.removeChild(walkers.shift()); }
      world.ants.push(a);
      walkers.push(addWalker());
      place(walkers[walkers.length - 1], a);
    },
    step: function () {
      if (++frames >= RUN) start();
      for (var k = 0; k < STEPS; k++) move(world, run.rule);
      draw();
    }
  };
}
