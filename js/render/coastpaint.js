// Bronze fasteners, enamel strips and salt-proof labels used throughout the coastal market.
import { P, C, mark, shade } from './iconkit.js';
import { slit } from './tidepaint.js';

export const rubber = '#253038', iron = '#44545c', silver = '#a0b8bd', ochre = '#be945b', cream = '#fff0c9';
export function panel(R, points, color, radius = 3, depth = 4) {
  R.part(P().rp(points, radius), color, { d: depth });
}
export function stud(R, x, y, r = 2, color = silver) {
  R.fill(P().circ(x, y, r + 1), rubber);
  R.fill(P().circ(x, y - .3, r), color);
  if (R.lod > 40) R.line(P().m(x - r * .6, y + .4).l(x + r * .6, y - .8), C.ink, .8);
}
export function pin(R, m, x, y, r, b) {
  R.fill(P().circ(x, y, r), C.gunD);
  R.line(P().circ(x, y, r - .5), shade(b, -.13), .9);
  mark(R, m, x, y, r * .7, b);
}
export function striped(R, x, y, w, h, b, n) {
  slit(R, x, y, w, h, b, .98);
  for (let i = 1; i <= n; i++) slit(R, x + i * w / (n + 1) - 1, y, 1.6, h, C.ink, .9);
}
export function hoop(R, x, y, r, thick, col) {
  R.part(P().circ(x, y, r).circ(x, y, r - thick, true), col, { d: 2 });
}
