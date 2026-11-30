/* Waves: low swells seen from a low angle, rolling toward the reader as wireframe lines in
   perspective. Each line rises, crests softly and comes forward; the waves never break. The sea
   comes from the seed, so ?ambientSeed=<n> replays it. A click sends one larger swell forward
   from where it lands.

   Depth z runs from 0 at the horizon to 1 nearest the reader; heights are in units of AMPLITUDE. */
export var AMPLITUDE = 1;
var LINES = 14, SAMPLES = 44, HORIZON = 70;
var SWELL_WIDTH = 250, SWELL_DEPTH = 0.08, SWELL_SPEED = 0.004;

/* The seeded sea: three trains of swell, each rolling forward (its crests move to larger z) at its
   own pace and slant. Their amplitudes add up to at most AMPLITUDE, so the sea stays calm. */
export function sea(rand) {
  var waves = [0.3, 0.18, 0.1].map(function (share) {
    var k = Math.PI * 2 * (2 + rand() * 2);
    return {
      amp: AMPLITUDE * share * (0.8 + rand() * 0.4),
      k: k,
      omega: k * (0.0025 + rand() * 0.0015),
      kx: (rand() - 0.5) * 0.006,
      phase: rand() * Math.PI * 2
    };
  });
  return { waves: waves, swells: [] };
}

/* The height of the surface at [x] (art pixels) and depth [z], at step [n]. */
export function height(x, z, n, s) {
  var h = 0;
  for (var i = 0; i < s.waves.length; i++) {
    var w = s.waves[i];
    h += w.amp * Math.sin(w.k * z - w.omega * n + w.kx * x + w.phase);
  }
  for (var j = 0; j < s.swells.length; j++) {
    var sw = s.swells[j], dx = (x - sw.x) / SWELL_WIDTH, dz = (z - sw.z) / SWELL_DEPTH;
    h += sw.strength * Math.exp(-dx * dx - dz * dz);
  }
  return h;
}

/* A click's swell at [x], starting at depth [z]: larger than the sea's own, but round-topped. */
export function pokeSwell(x, z) {
  return { x: x, z: z === undefined ? 0.3 : z, strength: AMPLITUDE * 0.8 };
}

/* The swells one step on: each comes nearer, and leaves once it has passed the reader. */
export function advance(swells) {
  return swells
    .map(function (s) { return { x: s.x, z: s.z + SWELL_SPEED, strength: s.strength }; })
    .filter(function (s) { return s.z < 1.15; });
}

export default function waves(layer, m) {
  var W = m.width, H = m.height;
  var rs = (m.seed() >>> 0) || 1;
  function rand() { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 0x100000000; }
  // A small seed's first draw is always about 0.24, so it's thrown away.
  rand();
  var s = sea(rand);
  var n = 0;

  // How far down the masthead depth z sits: bunched near the horizon, spread out near the reader.
  function perspective(z) { return Math.pow(z, 1.6); }
  function rowY(z) { return HORIZON + perspective(z) * (H - HORIZON + 24); }

  var lines = [];
  for (var i = 0; i < LINES; i++) {
    var z = (i + 1) / (LINES + 1);
    lines.push({ z: z, path: m.el('path', { 'class': 'masthead-waves-line' }) });
  }

  function draw() {
    var cx = W / 2;
    lines.forEach(function (line) {
      var p = perspective(line.z);
      var y0 = rowY(line.z), lift = 6 + p * 64, spread = 0.55 + p * 0.95;
      var d = '';
      for (var k = 0; k < SAMPLES; k++) {
        var x = -W * 0.3 + (W * 1.6 * k) / (SAMPLES - 1);
        var sx = cx + (x - cx) * spread;
        var sy = y0 - height(x, line.z, n, s) * lift;
        d += (k === 0 ? 'M ' : ' L ') + sx.toFixed(1) + ' ' + sy.toFixed(1);
      }
      line.path.setAttribute('d', d);
      line.path.setAttribute('stroke-width', (0.8 + p * 1.6).toFixed(2));
      line.path.setAttribute('opacity', (0.25 + p * 0.65).toFixed(3));
    });
  }
  draw();

  return {
    interval: 32,
    poke: function (x, y) {
      // The depth whose row is drawn at y, so the swell starts under the click.
      var t = Math.max(0, Math.min(1, (y - HORIZON) / (H - HORIZON + 24)));
      var z = Math.pow(t, 1 / 1.6);
      var spread = 0.55 + perspective(z) * 0.95;
      s.swells.push(pokeSwell(W / 2 + (x - W / 2) / spread, Math.min(z, 0.9)));
    },
    step: function () {
      n += 1;
      s.swells = advance(s.swells);
      draw();
    }
  };
}
