/* The name's area: where the host's name sits, so animations can keep clear of it or fade behind
   it. It is an ellipse at the centre of the masthead, 0.27 of the width across and 0.30 of the
   height down from its centre. The host's name is not measured: the area is a fixed share of the
   masthead, so a long name or a short one gets the same. An animation passes a scale above 1 for
   a wider gap, below 1 for a narrower one. */

var RX = 0.27, RY = 0.3;

/* The ellipse for a masthead [width] x [height] at [scale] (default 1): { cx, cy, rx, ry }, in the
   masthead's units. */
export function nameArea(width, height, scale) {
  var s = scale === undefined ? 1 : scale;
  return { cx: width / 2, cy: height / 2, rx: width * RX * s, ry: height * RY * s };
}

/* Whether (x, y) is inside the name's area at [scale]. A point on the edge is outside. */
export function behindName(x, y, width, height, scale) {
  var a = nameArea(width, height, scale), nx = (x - a.cx) / a.rx, ny = (y - a.cy) / a.ry;
  return nx * nx + ny * ny < 1;
}

/* Whether the box from (x0, y0) to (x1, y1) meets the name's area at [scale]. A line along an axis
   is a box with no width or no height. Exact for an ellipse: the box's nearest point to the
   centre, in the ellipse's own scaled units, is inside it. */
export function meetsName(x0, y0, x1, y1, width, height, scale) {
  var a = nameArea(width, height, scale);
  var nx = (Math.min(Math.max(a.cx, Math.min(x0, x1)), Math.max(x0, x1)) - a.cx) / a.rx;
  var ny = (Math.min(Math.max(a.cy, Math.min(y0, y1)), Math.max(y0, y1)) - a.cy) / a.ry;
  return nx * nx + ny * ny < 1;
}
