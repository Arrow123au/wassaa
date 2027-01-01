// 霧が晴れる日 — drawings: the sheets of the keeper's diary. The number of the sheet is its mark.
import { P, C, OUTLINE, shade, word, mark } from './iconkit.js';
import { plate, dot } from './tidepaint.js';

/** Lines of handwriting: uneven, a shorter one at the end */
function hand(R, x, y, w, n, step, col, k = 0) {
  const p = P(); for (let i = 0; i < n; i++) { const e = i === n - 1 ? .46 : .84 + ((i * 7 + k * 3) % 5) * .04; p.m(x, y + i * step).q(x + w * .3, y + i * step - 1.6, x + w * .55, y + i * step + .5).l(x + w * e, y + i * step); }
  R.line(p, col, 2.1, { a: .62 });
}
/** The number, large and in the ink of the sheet, with a stroke of the brush under it */
function number(R, m, x, y, b, size = 27) { word(R, m, x, y, size, b, { w: 50 }); R.line(P().m(x - 21, y + 17).q(x, y + 14.5, x + 21, y + 17), b, 2.2, { a: .8 }); }

plate('pg_leaf', 78, 3, (R, a, b, k, m) => {
  const sh = R.part(P().poly([9, 7, 15, 4, 70, 6, 69, 93, 12, 95, 9, 84, 12, 72, 8, 60, 11, 47, 8, 34, 11, 21]), a, { d: 4 });
  for (const y of [18, 50, 82]) R.fill(P().circ(17, y, 2.2), OUTLINE, { a: .7 });
  number(R, m, 41, 27, b); hand(R, 24, 56, 40, 4, 9.5, b, k); if (k) R.fill(P().circ(56, 80, 8 + k * 2), C.leather, { clip: sh, a: .24 });
});
plate('pg_wet', 82, 3, (R, a, b, k, m) => {
  const sh = R.part(P().m(8, 9).q(25, 3, 41, 8).q(60, 13, 74, 7).q(69, 30, 74, 50).q(79, 70, 73, 92).q(56, 87, 40, 92).q(22, 97, 9, 91).q(13, 70, 8, 50).q(3, 28, 8, 9).z(), a, { d: 4 });
  R.fill(P().m(0, 66).q(20, 58, 42, 66).q(62, 74, 84, 62).l(84, 100).l(0, 100).z(), b, { clip: sh, a: .26 }); R.line(P().m(8, 66).q(22, 59, 42, 66).q(60, 73, 74, 65), b, 1.4, { a: .6 });
  number(R, m, 41, 28, shade(b, -.3)); hand(R, 18, 54, 46, k ? 3 : 4, 9.5, b, k); mark(R, 'drop', 62, 78, 7, b, { a: .7 });
});
plate('pg_burnt', 80, 3, (R, a, b, k, m) => {
  R.part(P().poly([6, 5, 74, 5, 74, 60, 66, 66, 68, 75, 57, 78, 51, 90, 40, 84, 31, 95, 22, 88, 12, 94, 6, 86]), shade(b, -.35), { d: 4 });
  R.fill(P().poly([6, 5, 74, 5, 74, 54, 61, 61, 62, 70, 52, 73, 46, 83, 38, 77, 29, 88, 21, 81, 12, 87, 6, 80]), a);
  R.glow(64, 74, 12, C.amber, .6); number(R, m, 39, 26, b); hand(R, 14, 52, 46, 3, 9.5, b, k); R.fill(P().ell(22 + k * 9, 66, 4.4, 3.4), OUTLINE, { a: .85 });
});
plate('pg_sketch', 86, 3, (R, a, b, k, m) => {
  R.part(P().rp([7, 6, 79, 8, 78, 94, 9, 92], 2), a, { d: 4 }); number(R, m, 30, 24, b, 23);
  if (k === 0) { R.part(P().poly([48, 46, 60, 46, 65, 86, 43, 86]), b, { d: 2 }); R.fill(P().rect(49, 36, 10, 9), C.goldL); R.line(P().m(61, 40).l(76, 34).m(61, 42).l(76, 47), b, 1.8); }
  else if (k === 1) { R.fill(P().poly([20, 72, 68, 70, 60, 84, 28, 85]), b); R.line(P().m(43, 71).l(43, 46), b, 2.6); R.fill(P().poly([45, 47, 62, 66, 45, 66]), b, { a: .7 }); }
  else { R.line(P().circ(47, 66, 17).circ(47, 66, 9), b, 2.4); R.line(P().m(47, 45).l(47, 87).m(26, 66).l(68, 66), b, 1.5); }
  if (k !== 2) R.line(P().m(14, 88).q(30, 84, 44, 88).q(60, 92, 74, 87), b, 1.9, { a: .7 }); hand(R, 51, 20, 22, 3, 7, b, k);
});
plate('pg_letter', 100, 3, (R, a, b, k, m) => {
  R.part(P().poly([12, 18, 88, 14, 90, 82, 14, 88]), shade(a, -.2), { d: 4 }); R.part(P().poly([17, 8, 82, 6, 84, 66, 18, 70]), a, { d: 2 });
  R.line(P().m(17, 39).l(83, 36).m(50, 7).l(51, 68), shade(a, -.35), 1.2, { a: .7 }); number(R, m, 50, 27, b); hand(R, 25, 54, 52, 2, 9, b, k);
  R.part(P().poly([12, 52, 50, 74, 90, 48, 90, 82, 14, 88]), shade(a, -.08), { d: 3 }); dot(R, 51, 74, 8.6, k === 1 ? C.teal : k ? C.brass : C.rust, 2); mark(R, 'wave', 51, 74, 5, C.bone);
});
plate('pg_bundle', 88, 3, (R, a, b, k, m) => {
  R.part(P().rp([16, 12, 82, 8, 84, 88, 20, 94], 2), shade(a, -.3), { d: 3 }); R.part(P().rp([11, 9, 76, 9, 78, 91, 12, 91], 2), shade(a, -.14), { d: 2 }); R.part(P().rp([6, 7, 71, 6, 72, 87, 7, 89], 2), a, { d: 3 });
  number(R, m, 33, 29, shade(b, -.35)); hand(R, 14, 68, 42, 2, 9, C.ink, k); R.line(P().m(6, 55).l(84, 53).m(62, 6).l(63, 88), b, 3.2);
  R.line(P().m(62, 54).c(46, 42, 44, 62, 62, 54).c(80, 42, 82, 64, 62, 54), b, 3); dot(R, 62.5, 54, 3.6, b, 1);
});
