// 潮の記憶 — accessories peculiar to the coast. Others share the forms of their fittings in ico_parts_a/b.
import { P, C, OUTLINE, shade, screw, TAU, mark } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

plate('tp_wick', 186, 6, (R, a, b, k, m) => {
  const r = 25 + k % 3 * 4;
  box(R, 5, 31, 44, 38, C.steelD);
  ribs(R, 11, 34, 5, 5, 31);
  box(R, 32, 50 - r, 137, r * 2, a, 7, 11);
  const hoops = P();
  for (let i = 0; i < 5 + k; i++) hoops.rect(35 + i * 12, 50 - r, 4, 2 * r);
  R.fill(hoops, b, { a: .68 });
  seal(R, m, 123, 50, r * .73, a);
  R.part(P().ell(167, 50, 14, r), b);
  R.fill(P().ell(171, 50, 7, r * .52), OUTLINE);
});
plate('tp_peep', 104, 6, (R, a, b, k) => {
  box(R, 5, 69, 94, 26, C.gunD);
  box(R, 15, 56, 74, 19, a);
  const r = 26 + k % 3 * 3;
  R.part(P().circ(52, 37, r).circ(52, 37, r - 8, true), a);
  R.line(P().circ(52, 37, r - 6), b, 1.4);
  if (k % 2) R.line(P().circ(52, 37, r - 13), b, .95);
  const cross = P().m(52, 36).l(52, 61);
  if (k !== 2) cross.m(25, 37).l(79, 37);
  R.line(cross, b, 1.2);
  R.fill(P().circ(52, 37, 3.5), '#e77850');
  screw(R, 21, 83, 5); screw(R, 83, 83, 5);
});
plate('tp_heat', 182, 3, (R, a, b, k, m) => {
  box(R, 38, 72, 104, 21, C.gunD);
  box(R, 8, 28, 42, 43, C.rubber, 9);
  ribs(R, 14, 33, 4, 6, 33);
  box(R, 55, 7, 46 + k * 10, 23, b);
  box(R, 41, 21, 110, 60, a, 9, 9);
  slit(R, 51, 28, 44, 11, C.ink);
  seal(R, m, 77, 57, 16, a);
  lens(R, 140, 50, 31 + k * 3, ['#9d5847', '#9e8046', '#497678'][k]);
  ribs(R, 43, 83, 9, 8, 6);
});
function lamp(kind, v) {
  const small = kind === 'keylamp', pair = kind === 'duo', w = small ? 91 : 125;
  plate('tp_' + kind, w, v, (R, a, b, k, m) => {
    box(R, 14, 10 + k % 2 * 6, w - 38, 28, C.gunD);
    ribs(R, 22, 16 + k % 2 * 6, small ? 4 : 8, 7, 14, C.steelL);
    const r = small ? 18 : pair ? 23 : 26 + k % 3 * 3;
    box(R, 4, 51 - r * .75, w - 30, r * 1.5, a, 7, 9);
    seal(R, m, 31, 50, small ? 11 : 16, a);
    lens(R, w - r - 4, 51, r, k % 2 ? '#a3b8bb' : '#d6b878');
    if (pair) {
      box(R, 24, 70, 63, 22, b, 5);
      lens(R, 85, 80, 13, '#bc5945');
    } else if (k % 2) R.tube(P().m(11, 62).q(29, 113, 54, 64), b, 5);
    else slit(R, 4, 40, 7, 20, b);
  });
}
lamp('beam', 6);
lamp('duo', 7);
lamp('keylamp', 4);

plate('tp_pull', 70, 7, (R, a, b, k, m) => {
  const w = 32 + 5 * (k % 3), x = 35 - w / 2;
  R.tube(P().m(21, 64).q(k % 2 ? 35 : 3, 115, 53, 79).l(51, 62), b, 8);
  box(R, x, 5, w, 66, a, 4, 6);
  box(R, x - 5, 61, w + 10, 12, C.rubber);
  if (k % 2) ribs(R, x + 6, 12, 3, 9, 41);
  else { slit(R, x + 8, 12, w - 16, 10); seal(R, m, 35, 41, 12, a); }
  slit(R, x, 55, w, 5, b);
});
plate('tp_rib', 198, 10, (R, a, b, k, m) => {
  const n = 4 + k % 5;
  box(R, 5, 37, 186, 26, C.steelD);
  box(R, 8, 25, 37, 50, b, 5);
  slit(R, 12, 30, 17, 15);
  box(R, 48, 31, 85 + n * 4, 38, a, 4);
  const g = P();
  for (let i = 0; i < n; i++) g.rr(52 + i * 10, k < 5 ? 23 : 15, 6, k < 5 ? 54 : 70, 2);
  R.part(g, shade(b, -.05));
  mark(R, m, 69 + n * 10, 51, 13, C.bone);
  R.fill(P().ell(190, 50, 5, 13), OUTLINE);
  ribs(R, 164, 38, 4, 5, 24);
});
plate('tp_web', 98, 6, (R, a, b, k, m) => {
  const dx = 5 + k % 3 * 7;
  box(R, 23, 6, 66, 16, C.gunD);
  R.part(P().rp([32, 18, 87, 18, 82 - dx, 94, 10, 94], 8), a, { d: 8 });
  ribs(R, 30, 34, 5, 9, 50, b, -12, .88);
  ribs(R, 23, 46, 4, 8, 33, C.bone, 12);
  if (k % 2) slit(R, 24, 63, 42, 8, C.gunD);
  seal(R, m, 55, 38, 14, a);
});
plate('tp_loop', 186, 9, (R, a, b, k, m) => {
  const dy = k % 3 * 8;
  const frame = P().rp([14, 12, 137, 12, 151, 22, 151, 48, 32, 90 - dy, 13, 89], 6);
  frame.rp([34, 31, 122, 31, 38, 66 - dy], 5, true);
  R.part(frame, a, { d: 6 });
  box(R, 5, 8, 17, 85, C.rubber, 6);
  if (k % 2) R.tube(P().m(52, 21).l(68, 63 - dy).l(96, 16), b, 8);
  if (k > 3) box(R, 28, 6, 74, 19, b, 4);
  box(R, 144, 18, 37, 31, C.steelD);
  mark(R, m, 129, 33, 13, b);
  ribs(R, 151, 20, 4, 6, 24);
});
plate('tp_cam', 106, 7, (R, a, b, k) => {
  box(R, 6, 60, 92, 27, a);
  const c = 39 + (k % 2) * 21;
  const ring = P().circ(c, 41, 27).circ(c, 41, 10, true);
  for (let i = 0; i < 8 + k; i++) {
    const f = TAU * i / (8 + k);
    ring.circ(c + 28 * Math.cos(f), 41 + 28 * Math.sin(f), 5);
  }
  R.part(ring, b);
  R.line(P().circ(c, 41, 19), C.gunD, 1.1);
  R.tube(P().m(c, 41).l(k % 2 ? 13 : 92, 60), a, 10);
  dot(R, c, 41, 8, C.steelL);
  ribs(R, 20, 75, 9, 8, 9);
});
