/* Livestock: sheep and cows grazing in a low pasture, in wireframe. Each grazes with its head down,
   now and then takes a few steps or looks up. Sheep and cows differ by shape and size, not by
   colour. The herd and its moves come from the seed, so ?ambientSeed=<n> replays them. A click
   makes the nearest animals look up and then walk away from it. */
var HERD = 9, RADIUS = 120, WALK = 0.4, FLEE = 1.4;

/* An animal's size, in art pixels at full scale. */
export function size(kind) {
  return kind === 'cow' ? { w: 46, h: 30 } : { w: 30, h: 20 };
}

/* The herd across a pasture [width] wide: one in three a cow, the rest sheep, nearer ones lower and
   larger. Each starts grazing. */
export function herd(rand, width) {
  var out = [];
  for (var i = 0; i < HERD; i++) {
    out.push({
      kind: i % 3 === 0 ? 'cow' : 'sheep',
      x: 40 + rand() * (width - 80),
      depth: rand(),
      dir: rand() < 0.5 ? -1 : 1,
      state: 'graze',
      timer: 40 + Math.floor(rand() * 160),
      next: null,
      speed: WALK
    });
  }
  return out.sort(function (a, b) { return a.depth - b.depth; });
}

function between(rand, lo, hi) { return lo + Math.floor(rand() * (hi - lo)); }

/* One step of an animal's life. A grazing animal stands still; a walking one moves along [dir],
   turning back at the pasture's ends. When its time is up, it picks what to do next: mostly more
   grazing, sometimes a walk or a look up. */
export function behave(a, rand, width) {
  a.timer -= 1;
  if (a.timer <= 0) next(a, rand);
  if (a.state === 'walk') {
    a.x += a.dir * a.speed;
    if (a.x < 20) a.dir = 1;
    if (a.x > width - 20) a.dir = -1;
  }
  return a;
}

/* What an animal does when its time is up. */
function next(a, rand) {
  if (a.next) {
    a.state = a.next;
    a.next = null;
    a.timer = 60;
  } else if (a.state !== 'graze') {
    a.state = 'graze';
    a.speed = WALK;
    a.timer = between(rand, 100, 250);
  } else {
    var r = rand();
    if (r < 0.2) {
      a.state = 'walk';
      a.timer = between(rand, 30, 70);
      if (rand() < 0.4) a.dir = -a.dir;
    } else if (r < 0.3) {
      a.state = 'look';
      a.timer = between(rand, 40, 90);
    } else {
      a.timer = between(rand, 80, 200);
    }
  }
}

/* A click at [x]: the animals within reach (or else the single nearest) look up, then walk away
   from it at a quicker pace. Returns those startled. */
export function startle(animals, x) {
  var near = animals.filter(function (a) { return Math.abs(a.x - x) < RADIUS; });
  if (!near.length && animals.length) {
    near = [animals.reduce(function (best, a) { return Math.abs(a.x - x) < Math.abs(best.x - x) ? a : best; })];
  }
  near.forEach(function (a) {
    a.state = 'look';
    a.timer = 12;
    a.next = 'walk';
    a.dir = a.x < x ? -1 : 1;
    a.speed = FLEE;
  });
  return near;
}

function ellipse(cx, cy, rx, ry) {
  return 'M ' + (cx - rx) + ' ' + cy + ' A ' + rx + ' ' + ry + ' 0 1 0 ' + (cx + rx) + ' ' + cy +
    ' A ' + rx + ' ' + ry + ' 0 1 0 ' + (cx - rx) + ' ' + cy;
}

/* The animal's outline, facing right with its feet on y = 0, for a [pose] of graze, walk or look;
   [stride] swings the legs while walking. A sheep is a woolly cloud on thin legs with a small head;
   a cow is a long box body with horns and a tail. */
export function outline(kind, pose, stride) {
  var sz = size(kind), w = sz.w, h = sz.h, st = stride || 0;
  var leg = kind === 'cow' ? h * 0.38 : h * 0.4;
  var top = -h, bottom = -leg, half = w / 2;
  var d = '';
  if (kind === 'sheep') {
    // Wool: a ring of bumps round an oval.
    var cx = 0, cy = (top + bottom) / 2, rx = half, ry = (bottom - top) / 2, bumps = 9;
    for (var i = 0; i <= bumps; i++) {
      var t = (i / bumps) * Math.PI * 2;
      var px = (cx + Math.cos(t) * rx).toFixed(1), py = (cy + Math.sin(t) * ry).toFixed(1);
      d += i === 0 ? 'M ' + px + ' ' + py : ' A 4 4 0 0 1 ' + px + ' ' + py;
    }
  } else {
    d += 'M ' + -half + ' ' + (top + 3) + ' Q ' + -half + ' ' + top + ' ' + (-half + 3) + ' ' + top +
      ' L ' + (half - 3) + ' ' + top + ' Q ' + half + ' ' + top + ' ' + half + ' ' + (top + 3) +
      ' L ' + half + ' ' + bottom + ' L ' + -half + ' ' + bottom + ' Z';
    // The tail, hanging from the rump.
    d += ' M ' + -half + ' ' + (top + 3) + ' Q ' + (-half - 5) + ' ' + (top + 8) + ' ' + (-half - 3) + ' ' + (bottom + 2);
  }
  // Legs, front and back pairs swinging against each other.
  [-0.32, -0.18, 0.2, 0.34].forEach(function (f, k) {
    var swing = (k % 2 === 0 ? st : -st);
    d += ' M ' + (f * w).toFixed(1) + ' ' + bottom + ' L ' + (f * w + swing).toFixed(1) + ' 0';
  });
  // The head: down in the grass when grazing, up otherwise.
  var hr = kind === 'cow' ? 6 : 4.2;
  var hx = half + hr, hy = pose === 'graze' ? -hr * 0.9 : top - hr * 0.4;
  d += ' M ' + (half - 2) + ' ' + (top + (bottom - top) * 0.3) + ' L ' + (hx - hr * 0.6).toFixed(1) + ' ' + hy.toFixed(1);
  d += ' ' + ellipse(+hx.toFixed(1), +hy.toFixed(1), hr, +(hr * 0.75).toFixed(2));
  if (kind === 'cow') {
    d += ' M ' + (hx - 3) + ' ' + (hy - hr * 0.6).toFixed(1) + ' l -2 -4 M ' + (hx + 3) + ' ' + (hy - hr * 0.6).toFixed(1) + ' l 2 -4';
  } else {
    d += ' M ' + (hx - 2) + ' ' + (hy - 2).toFixed(1) + ' l -4 -1';
  }
  return d;
}

export default function livestock(layer, m) {
  var W = m.width, H = m.height;
  var rs = (m.seed() >>> 0) || 1;
  function rand() { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 0x100000000; }
  // A small seed's first draw is always about 0.24, so it's thrown away.
  rand();

  m.el('path', { 'class': 'masthead-livestock-ground', d: 'M 0 ' + (H - 66) + ' Q ' + W * 0.3 + ' ' + (H - 80) + ' ' + W * 0.55 + ' ' + (H - 68) + ' T ' + W + ' ' + (H - 70) });
  var animals = herd(rand, W);
  var drawn = animals.map(function (a) {
    var g = m.el('g', { 'class': 'masthead-livestock-animal masthead-livestock-' + a.kind });
    return { g: g, path: m.el('path', {}, g), d: null };
  });

  function draw() {
    var squeeze = 1 / (m.stretch() || 1);
    animals.forEach(function (a, i) {
      var scale = 1.1 + a.depth * 1.1;
      var y = H - 70 + a.depth * 62;
      var d = outline(a.kind, a.state, a.state === 'walk' ? Math.sin(a.x * 0.35) * 3 : 0);
      var p = drawn[i];
      if (d !== p.d) { p.path.setAttribute('d', d); p.d = d; }
      p.g.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' +
        (scale * a.dir * squeeze).toFixed(4) + ' ' + scale.toFixed(4) + ')');
    });
  }
  draw();

  return {
    interval: 40,
    poke: function (x) { startle(animals, x); },
    step: function () {
      animals.forEach(function (a) { behave(a, rand, W); });
      draw();
    }
  };
}
