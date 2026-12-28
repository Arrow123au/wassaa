// Small drawing primitives shared by the 潮の記憶 plates. Palette, lighting and outlines are from iconkit.
import { D, P, C, OUTLINE, shade, tintOr, mark, glint } from './iconkit.js';

/** Register a 100-unit high design, with secondary colour and emblem. */
export function plate(key, w, v, draw) {
  D[key] = { w, h: 100, v, draw(R, W, H, o) {
    draw(R, tintOr(o.tint, C.slate), tintOr(o.tint2, C.khaki), o.v, o.mark, o);
  }};
}
const CAL = { 22: '5.6', '9mm': '9', 45: '11.4', 357: '9.1', 57: '5.7', 545: '5.45', 556: '5.56', '762s': '7.62S', 68: '6.8', 762: '7.62', 86: '8.6', 127: '12.7', '12g': '12G', '20g': '20G' };
/** What gun a round is for, in the lower left corner of its drawing: the cell leaves it out of the name (cellLabel() in js/ui/invgrid.js). */
export const calibre = (R, o) => R.text(CAL[o.caliber] || '', 0, R.H, Math.min(12, Math.max(7.5, R.lod * .21)));
export const box = (R, x, y, w, h, col, r = 3, d = 4) => R.part(P().rr(x, y, w, h, r), col, { d });
export const dot = (R, x, y, r, col, d = 2) => R.part(P().circ(x, y, r), col, { d });
export const slit = (R, x, y, w, h, col = OUTLINE, a = .74) => R.fill(P().rr(x, y, w, h, Math.min(2, w / 2)), col, { a });
export function ribs(R, x, y, n, step, h, col = OUTLINE, slant = 0, a = .58) {
  const path = P();
  for (let i = 0; i < n; i++, x += step) path.m(x, y).l(x + slant, y + h);
  R.line(path, col, 1.15, { a });
}
export function lens(R, x, y, r, col = C.teal) {
  dot(R, x, y, r, C.gunD);
  dot(R, x, y, r * .78, col, r * .3);
  glint(R, P().ell(x - r * .24, y - r * .28, r * .31, r * .13, false, -.5), .72);
}
export function seal(R, emblem, x, y, r, col) {
  R.fill(P().circ(x, y, r), shade(col, -.33));
  mark(R, emblem || 'wave', x, y, r * .77, C.bone);
}
