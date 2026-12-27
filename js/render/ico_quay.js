// The coast is indicated by a different impression: knot, drop, propeller or cross.
import { P, glint } from './iconkit.js';
import { plate, box, dot, slit } from './tidepaint.js';

const dark = '#1b2932', gold = '#e7b05d', tin = '#a1bfca', white = '#fdebc7';
function stamp(R, x, y, v) {
  const p = P();
  if (v === 0) p.circ(x - 4, y, 6).circ(x + 4, y, 6);
  if (v === 1) p.m(x, y - 10).c(x + 25, y + 15, x - 25, y + 15, x, y - 10);
  if (v === 2) for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    p.ell(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 3, false, a);
  }
  if (v === 3) p.m(x - 9, y).l(x + 9, y).m(x, y - 9).l(x, y + 9);
  R.line(p, white, v === 3 ? 5 : 2.7, { u: true });
}
plate('qv_pin', 102, 4, (R, c, trim, v) => {
  R.part(P().poly([32, 55, 72, 13, 87, 13, 89, 26, 81, 33, 76, 29, 72, 39, 65, 37, 66, 47, 42, 68]), tin, { d: 5 });
  R.line(P().m(37, 56).l(76, 18), white, 2.5, { u: true });
  R.part(P().rr(7, 42, 49, 48, 15), c, { d: 6 });
  box(R, 13, 49, 37, 34, trim, 10); stamp(R, 32, 65, v);
  R.tube(P().m(16, 74).q(1, 65, 7, 46).q(15, 34, 24, 48), gold, 4);
  slit(R, 31, 84, 12, 3, white);
});
plate('qv_fork', 105, 4, (R, c, trim, v) => {
  R.part(P().poly([15, 18, 28, 18, 63, 53, 53, 63, 36, 46, 26, 55, 19, 48, 27, 38, 22, 33, 13, 42, 7, 37]), gold, { d: 5 });
  R.line(P().m(19, 23).l(59, 62), white, 2.6);
  R.part(P().poly([45, 62, 68, 38, 96, 62, 85, 90, 55, 90]), c, { d: 7 });
  dot(R, 70, 66, 17, trim); stamp(R, 70, 66, v);
  for (let j = 0; j < 2; j++) slit(R, 56 + j * 16, 84, 12, 3, white);
  R.tube(P().m(84, 72).q(103, 68, 94, 49).q(88, 37, 77, 51), tin, 3.2);
});
plate('qv_chip', 126, 4, (R, c, trim, v) => {
  box(R, 7, 10, 112, 80, trim, 9, 6);
  R.fill(P().rect(8, 19, 110, 13), dark);
  box(R, 19, 41, 30, 23, c, 4);
  R.line(P().m(28, 41).l(28, 64).m(39, 41).l(39, 64).m(20, 52).l(48, 52), dark, 1.7);
  for (let i = 0; i < 3; i++) slit(R, 18 + 13 * i, 74, 9, 5, c);
  dot(R, 90, 57, 20, dark); stamp(R, 90, 57, v);
  R.line(P().circ(90, 57, 17), c, 2.4);
  glint(R, P().poly([48, 12, 76, 12, 44, 88, 31, 88]), .13);
});
