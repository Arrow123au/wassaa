// 霧が晴れる日 — drawings: 封じ箱, all closed and sealed. The open ones are drawn by js/ui/casketui.js.
import { P, C, OUTLINE, shade, mark, glint, parseHex } from './iconkit.js';
import { plate, box, dot, slit, ribs, seal } from './tidepaint.js';

/** An ink that is seen on this colour */
const on = (col) => { const [r, g, b] = parseHex(col) || [0, 0, 0]; return r * .3 + g * .59 + b * .11 > 118 ? C.ink : C.bone; };
const wax = (R, x, y, r, m, col = '#a63a2e') => { R.part(P().circ(x, y, r), col, { d: 3 }); R.line(P().circ(x, y, r * .74), shade(col, -.35), 1.2); mark(R, m, x, y, r * .6, C.bone); };
const strap = (R, pts, col, w = 5) => { const p = P().m(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.l(pts[i], pts[i + 1]); R.line(p, OUTLINE, w + 2, { a: .6 }); R.line(p, col, w); };

plate('ck_tin', 84, 3, (R, a, b, k, m) => {
  const sh = R.part(P().m(10, 20).l(10, 80).c(10, 95, 74, 95, 74, 80).l(74, 20).z(), a, { d: 8 });
  for (const y of [34, 72]) R.line(P().m(10, y).c(10, y + 12, 74, y + 12, 74, y), shade(a, -.35), 1.8, { clip: sh });
  R.fill(P().m(10, 42).c(10, 53, 74, 53, 74, 42).l(74, 66).c(74, 77, 10, 77, 10, 66).z(), b, { clip: sh });
  R.part(P().ell(42, 19, 32, k === 1 ? 13 : 11), shade(a, .16), { d: 3 }); R.line(P().ell(42, 19, 25, k === 1 ? 9 : 7.6), shade(a, -.35), 1.5);
  mark(R, m, 42, 62, 9, on(b)); if (k === 1) R.fill(P().ell(42, 16, 12, 4), shade(a, .35)); wax(R, 63, 30, 8, 'band'); glint(R, P().rr(17, 36, 4, 40, 2), .45);
});
plate('ck_jewel', 100, 3, (R, a, b, k, m) => {
  box(R, 10, 44, 80, 44, a, 4, 7); R.part(P().m(8, 46).l(8, 36).c(8, 14, 92, 14, 92, 36).l(92, 46).z(), shade(a, .08), { d: 6 });
  R.line(P().m(9, 46).l(91, 46), OUTLINE, 2.4); strap(R, [24, 20, 24, 88], b, 4); strap(R, [76, 20, 76, 88], b, 4);
  for (const x of [13, 87]) for (const y of [52, 82]) R.part(P().poly(x < 50 ? [x - 3, y - 5, x + 7, y - 5, x - 3, y + 6] : [x + 3, y - 5, x - 7, y - 5, x + 3, y + 6]), b, { d: 1 });
  R.part(P().rr(38, 36, 24, 26, 4), b, { d: 3 }); mark(R, m, 50, 49, 9, on(b)); for (const x of [18, 82]) dot(R, x, 92, 4, b, 1);
  if (k === 1) ribs(R, 34, 70, 9, 4, 12, b); if (k === 2) R.line(P().m(32, 76).q(50, 66, 68, 76).q(50, 86, 32, 76), b, 1.8); glint(R, P().ell(34, 26, 15, 3, false, -.12), .5);
});
plate('ck_puzzle', 96, 3, (R, a, b, k, m) => {
  R.part(P().poly([8, 30, 48, 12, 88, 30, 88, 72, 48, 92, 8, 72]), a, { d: 5 }); R.fill(P().poly([8, 30, 48, 48, 48, 92, 8, 72]), shade(a, .1)); R.fill(P().poly([88, 30, 48, 48, 48, 92, 88, 72]), shade(a, -.22));
  R.fill(P().poly([48, 18, 76, 30, 48, 42, 20, 30]), b); R.line(P().m(8, 30).l(48, 48).l(88, 30).m(48, 48).l(48, 92), OUTLINE, 1.6);
  if (k === 0) { R.fill(P().poly([8, 44, 48, 62, 48, 74, 8, 56]), b); R.fill(P().poly([88, 50, 66, 60, 66, 76, 88, 65]), b); }
  else if (k === 1) { for (const [x, y] of [[20, 50], [34, 57], [20, 64], [34, 71]]) R.fill(P().poly([x - 5, y - 6, x + 5, y - 1.6, x + 5, y + 7, x - 5, y + 2.6]), b); R.line(P().m(55, 78).l(82, 64), b, 4); }
  else { for (const y of [40, 53, 66]) R.line(P().m(8, y).l(48, y + 18).l(88, y), b, 3.4); }
  mark(R, m, 48, 30, 8.4, k === 0 ? C.bone : a); R.part(P().poly([56, 54, 74, 46, 74, 60, 56, 68]), C.brass, { d: 2 }); R.fill(P().circ(65, 57, 2.6), OUTLINE);
});
plate('ck_cash', 190, 3, (R, a, b, k, m) => {
  box(R, 10, 32, 170, 58, a, 6, 8); R.part(P().rr(8, 22, 174, 26, 6), shade(a, .1), { d: 5 }); R.line(P().m(68, 22).c(68, 2, 122, 2, 122, 22), C.steelD, 8); R.line(P().m(70, 21).c(70, 5, 120, 5, 120, 21), C.steelL, 2);
  R.fill(P().rect(10, 62, 170, 9), b, { a: .9 }); dot(R, 95, 60, 15, C.steel, 4); R.line(P().circ(95, 60, 10), OUTLINE, 1.6); R.fill(P().circ(95, 57, 3.2).rect(93.4, 58, 3.2, 8), OUTLINE);
  seal(R, m, 40, 66, 15, b); for (const x of [20, 170]) for (const y of [41, 82]) dot(R, x, y, 3, C.steelL, 1);
  if (k === 1) R.line(P().m(130, 40).l(142, 50).l(136, 57).m(150, 76).l(163, 84), shade(a, -.5), 2.6); if (k === 2) ribs(R, 128, 74, 8, 6, 12, C.bone); wax(R, 150, 51, 9, 'wave'); glint(R, P().rr(22, 26, 60, 3.4, 1.7), .5);
});
plate('ck_med', 190, 3, (R, a, b, k, m) => {
  R.part(P().m(74, 20).c(74, 6, 116, 6, 116, 20), shade(a, -.3), { d: 2 }); R.line(P().m(76, 22).c(76, 8, 114, 8, 114, 22), C.leather, 7);
  box(R, 8, 22, 174, 68, a, k === 2 ? 16 : 7, 8); R.line(P().m(9, 48).l(181, 48), OUTLINE, 2); R.fill(P().rr(20, 56, 150, 26, 4), shade(a, -.13));
  R.part(P().circ(95, 54, 23), b, { d: 4 }); mark(R, m, 95, 54, 14, on(b)); for (const x of [34, 156]) box(R, x - 8, 41, 16, 15, C.brass, 2, 2);
  strap(R, [34, 23, 34, 41], b, 4); strap(R, [156, 23, 156, 41], b, 4); if (k === 0) for (const x of [48, 126]) { R.line(P().rr(x - 6, 60, 26, 18, 2), OUTLINE, 1.2, { a: .7 }); dot(R, x + 7, 69, 2.6, C.brass, 1); }
  if (k === 1) for (const x of [30, 44, 140, 154]) R.fill(P().rr(x, 62, 8, 15, 3), C.glass); R.fill(P().poly([60, 23, 72, 23, 56, 89, 44, 89]), C.paper, { a: .75 }); glint(R, P().rr(24, 27, 46, 3.4, 1.7), .5);
});
plate('ck_work', 190, 3, (R, a, b, k, m) => {
  R.line(P().m(44, 24).l(56, 8).l(134, 8).l(146, 24), OUTLINE, 9); R.line(P().m(44, 24).l(56, 8).l(134, 8).l(146, 24), C.steel, 6);
  box(R, 8, 42, 174, 48, a, 4, 8); R.part(P().poly([14, 24, 176, 24, 184, 44, 6, 44]), shade(a, .1), { d: 5 }); slit(R, 9, 43, 172, 3.4);
  for (const x of [38, 152]) { box(R, x - 9, 36, 18, 18, b, 2, 3); slit(R, x - 3, 48, 6, 8, C.steelL, 1); } box(R, 70, 54, 50, 26, b, 3, 3); mark(R, m, 95, 67, 11, on(b));
  if (k === 0) for (const [x, y] of [[20, 76], [58, 60], [140, 74], [168, 62]]) R.fill(P().ell(x, y, 6, 4), C.rust, { a: .7 }); if (k === 1) ribs(R, 130, 62, 6, 8, 18, OUTLINE); if (k === 2) R.line(P().m(16, 66).l(64, 66).m(126, 66).l(174, 66), b, 2.4);
  wax(R, 95, 44, 8.6, 'band'); for (const x of [17, 173]) dot(R, x, 84, 3, C.steelL, 1);
});
plate('ck_arms', 190, 3, (R, a, b, k, m) => {
  box(R, 6, 26, 178, 62, a, 9, 8); R.line(P().m(8, 54).l(182, 54), OUTLINE, 2.2); ribs(R, 20, 30, 5, 9, 20, OUTLINE); ribs(R, 134, 30, 5, 9, 20, OUTLINE);
  R.line(P().m(72, 28).l(76, 14).l(114, 14).l(118, 28), OUTLINE, 8); R.line(P().m(72, 28).l(76, 14).l(114, 14).l(118, 28), C.rubber, 5); for (const x of [32, 158]) { box(R, x - 10, 46, 20, 19, C.steelD, 3, 3); R.fill(P().rect(x - 5, 50, 10, 4), C.steelL); }
  R.fill(P().rr(60, 62, 70, 20, 2), b); mark(R, m, 74, 72, 8, on(b)); ribs(R, 88, 66, k === 2 ? 9 : 7, k === 2 ? 4 : 5.4, 12, on(b)); if (k) R.fill(P().poly(k === 1 ? [10, 62, 52, 62, 46, 70, 10, 70] : [138, 62, 180, 62, 180, 70, 144, 70]), b, { a: .8 });
  wax(R, 95, 51, 9, 'wave'); glint(R, P().rr(20, 30, 50, 3, 1.5), .35);
});
plate('ck_tube', 52, 3, (R, a, b, k, m) => {
  R.line(P().m(38, 9).c(56, 24, 54, 78, 38, 91), OUTLINE, 5); R.line(P().m(38, 9).c(56, 24, 54, 78, 38, 91), C.leather, 3);
  R.part(P().rr(10, 9, 28, 84, 5), a, { d: 7 }); R.part(P().rr(7, 4, 34, 15, 4), b, { d: 4 }); R.part(P().rr(7, 83, 34, 13, 4), b, { d: 4 }); R.fill(P().rect(10, 38, 28, 25), C.paper); mark(R, m, 24, 50, 9, shade(b, -.3));
  if (k === 0) for (const y of [26, 31, 70, 75]) slit(R, 11, y, 26, 2, shade(a, -.4)); if (k === 1) R.line(P().m(10, 22).l(38, 36).m(10, 66).l(38, 80), b, 4); if (k === 2) for (const y of [24, 29, 34, 67, 72, 77]) R.line(P().m(10, y).l(19, y), C.bone, 1.6);
  R.part(P().circ(24, 19, 6), '#a63a2e', { d: 2 }); glint(R, P().rr(14, 24, 2.6, 52, 1.3), .5);
});
plate('ck_sea', 104, 3, (R, a, b, k, m) => {
  box(R, 7, 42, 90, 48, a, 3, 8); R.part(P().m(5, 46).l(5, 34).c(8, 10, 96, 10, 99, 34).l(99, 46).z(), shade(a, .08), { d: 7 }); const g = P(); for (const y of [56, 68, 79]) g.m(8, y).l(96, y); R.line(g, shade(a, -.42), 1.5, { a: .8 });
  strap(R, [24, 17, 23, 89], k === 1 ? C.manila : b, 6); strap(R, [80, 17, 81, 89], k === 1 ? C.manila : b, 6); R.line(P().m(5, 45).l(99, 45), OUTLINE, 2.6);
  if (k === 1) { R.line(P().m(6, 66).l(98, 62), C.manila, 5); R.line(P().m(6, 72).l(98, 70), shade(C.manila, -.2), 4); } if (k === 2) for (const x of [11, 93]) for (const y of [50, 84]) box(R, x - 5, y - 5, 10, 10, C.brass, 1, 2);
  box(R, 39, 36, 26, 30, b, 4, 3); mark(R, m, 52, 47, 8, on(b)); R.fill(P().circ(52, 58, 2.2).rect(51, 58, 2, 5), OUTLINE); for (const x of [0, 98]) R.line(P().m(x + 3, 56).c(x + (x ? 9 : -5), 58, x + (x ? 9 : -5), 72, x + 3, 74), C.manila, 3.4); glint(R, P().ell(38, 20, 15, 2.6, false, -.1), .4);
});
plate('ck_safe', 100, 3, (R, a, b, k, m) => {
  for (const x of [18, 82]) box(R, x - 8, 88, 16, 8, C.gunD, 2, 2); box(R, 6, 6, 88, 84, a, 7, 9); box(R, 15, 15, 70, 66, shade(a, -.12), 4, 4); R.line(P().rr(20, 20, 60, 56, 3), b, 1.8);
  dot(R, 40, 47, 15, C.steelL, 4); const t = P(); for (let i = 0; i < 12; i++) { const c = Math.cos(i * Math.PI / 6), s = Math.sin(i * Math.PI / 6); t.m(40 + c * 10, 47 + s * 10).l(40 + c * 13, 47 + s * 13); } R.line(t, OUTLINE, 1.4); dot(R, 40, 47, 5.6, C.steelD, 2); R.line(P().m(40, 47).l(k === 1 ? 46 : 36, 38), C.flare, 2);
  R.line(P().m(66, 34).l(66, 60), OUTLINE, 7.4); R.line(P().m(66, 34).l(66, 60), C.steelL, 4.8); for (const y of [34, 60]) dot(R, 66, y, 4, C.steel, 1); for (const y of [26, 68]) box(R, 82, y - 7, 9, 14, C.steelD, 2, 2);
  R.fill(P().rr(28, 65, 30, 9, 1.5), b); mark(R, m, 31, 27, 5.6, b); if (k === 2) for (const [x, y, r] of [[78, 78, 9], [14, 14, 8], [70, 12, 5]]) R.fill(P().circ(x, y, r), C.ink, { a: .35 }); wax(R, 66, 69, 8, 'wave'); glint(R, P().rr(13, 10, 50, 3.2, 1.6), .45);
});
