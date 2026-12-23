// FOGLINE — 渡りの支度: drawings of the handbooks: a slim pamphlet, a thick volume, a scroll, a ring binder.
import { P, C, OUTLINE, mark, glint, shade } from './iconkit.js';
import { plate, box, dot, slit, ribs } from './tidepaint.js';

plate('kb_slim', 74, 4, (R, a, b, k, m) => {
  box(R, 8, 6, 58, 88, shade(a, -.28), 3, 4);
  box(R, 5, 3, 58, 88, a, 3, 4);
  slit(R, 5, 3, 9, 88, shade(a, -.36), .8);
  const st = P(); for (let i = 0; i < 3 + k; i++) st.m(9.5, 14 + i * (62 / (2 + k))).l(9.5, 21 + i * (62 / (2 + k)));
  R.line(st, C.bone, 1.6, { a: .8 });
  if (k % 2) R.fill(P().rr(20, 14, 36, 40, 3), b); else R.fill(P().circ(38, 34, 19), b);
  mark(R, m || 'quarter', 38, 34, 13, C.ink);
  ribs(R, 22, 64, k > 1 ? 6 : 4, k > 1 ? 6 : 9, 16, b, 0, .8);
  glint(R, P().rr(18, 6, 3, 80, 1.5), .3);
});
plate('kb_thick', 92, 4, (R, a, b, k, m) => {
  R.part(P().rp([10, 16, 74, 8, 84, 20, 84, 88, 20, 96, 10, 84], 4), shade(a, -.3), { d: 6 });
  R.fill(P().rp([20, 90, 82, 83, 82, 74, 20, 81], 2), C.bone);
  const pg = P(); for (let i = 0; i < 4; i++) pg.m(21, 83 + i * 2).l(81, 76 + i * 2);
  R.line(pg, OUTLINE, .8, { a: .5 });
  box(R, 8, 8, 70, 74, a, 4, 5);
  for (const y of k % 2 ? [18, 66] : [14, 34, 56, 72]) slit(R, 8, y, 10, 5, b, .95);
  R.fill(P().rr(27, 20, 42, k > 1 ? 24 : 36, 3), b);
  mark(R, m || 'quarter', 48, k > 1 ? 32 : 38, k > 1 ? 9 : 14, C.ink);
  if (k > 1) ribs(R, 31, 54, 5, 8, 12, b, 0, .8);
  glint(R, P().rr(21, 11, 3, 66, 1.5), .3);
});
plate('kb_scroll', 104, 3, (R, a, b, k, m) => {
  R.part(P().rr(14, 24, 76, 54, 4), C.bone, { d: 4 });
  ribs(R, 24, 34, 8, 8, 30, C.ink, 0, .5);
  R.tube(P().m(16, 12).l(16, 90), a, 15);
  R.tube(P().m(88, 12).l(88, 90), a, k === 1 ? 20 : 13);
  for (const x of [16, 88]) for (const y of [9, 93]) dot(R, x, y, 5, b);
  R.fill(P().circ(52, 51, 14), b);
  mark(R, m || 'quarter', 52, 51, 10, C.ink);
  if (k === 2) R.line(P().m(30, 24).q(52, 6, 74, 24), b, 3);
});
plate('kb_binder', 88, 3, (R, a, b, k, m) => {
  box(R, 12, 12, 70, 82, shade(a, -.3), 4, 5);
  R.fill(P().rect(18, 10, 60, 80), C.bone);
  box(R, 6, 8, 70, 82, a, 4, 5);
  for (let i = 0; i < 3 + k; i++) dot(R, 14, 18 + i * (62 / (2 + k)), 4.2, C.steelL);
  for (let i = 0; i <= k; i++) box(R, 76, 20 + i * 20, 9, 13, i % 2 ? b : C.brass, 2, 2);
  R.fill(P().rr(26, 18, 42, 30, 3), b);
  mark(R, m || 'quarter', 47, 33, 11, C.ink);
  ribs(R, 28, 60, 5, 9, 18, b, 0, .75);
});
