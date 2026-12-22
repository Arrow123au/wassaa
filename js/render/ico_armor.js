// FOGLINE — item icons of js/data/cat/armor.js: body armour (front view), helmets (three-quarter view, brow to the right,
// closed ones from the front) and auxiliary headgear. Left and right halves are one Shape with two outlines: half the paint calls.
import { D, P, C, OUTLINE, TAU, shade, tintOr, sym, symR, mx, screw, stitch, webbing, zipper, glint, mark, word, hash, weaveTex } from './iconkit.js';

const DARK = '#111817', RUB = C.rubber, TEAL = '#8fd1c4', REFL = '#c9ccb8';
const S = { d: 2, hw: 0.8, ao: 0.3 }, M = { d: 4, ao: 0.4 }, T = { d: 1.4, hw: 0.7, out: false };
const HOLE = { d: 0, hw: 0.8, hl: 0.5, inset: true, line: false, out: false, grad: false };

/** Polygon and its mirror image about x = cx. */
function two(cx, p, r) { const q = p.slice(); for (let i = 0; i < q.length; i += 2) q[i] = 2 * cx - q[i]; return P().rp(p, r).rp(q, r); }
const twoRR = (cx, x, y, w, h, r) => P().rr(x, y, w, h, r).rr(2 * cx - x - w, y, w, h, r);
/** Rounded boxes [x, y, w, h, r] in one shape. */
function boxes(list) { const s = P(); for (const [x, y, w, h, r] of list) s.rr(x, y, w, h, r || 1.5); return s; }
/** Row of n equal boxes between x0 and x1. */
function row(n, x0, x1, gap, y, h, r, dx = 0) { const w = (x1 - x0 - gap * (n - 1)) / n, l = []; for (let i = 0; i < n; i++) l.push([x0 + i * (w + gap) - dx, y, w + 2 * dx, h, r]); return boxes(l); }
function dots(pts, r) { const s = P(); for (let i = 0; i < pts.length; i += 2) s.circ(pts[i], pts[i + 1], r); return s; }
const rivets = (R, pts, r, col) => R.part(dots(pts, r), col || C.steelL, { d: r * 0.7, hw: 0.7, out: false, ao: 0.35, lw: 0.7 });
const hole = (R, sh, a) => R.fill(sh, DARK, { a: a || 0.9 });
/** A seam: dark line with a lit edge beside it. */
function seam(R, make, clip, w = 1.1) { R.line(make(0), OUTLINE, w, { a: 0.5, clip }); if (R.lod > 44) R.line(make(R.u * 1.1), 'rgba(248,241,224,1)', 0.8, { a: 0.22, clip }); }
/** Worn edges and scratches, always the same for a seed. */
function wear(R, sh, seed, n = 9, a = 0.3) {
  if (R.lod < 40) return;
  const l = P(), w = sh.x1 - sh.x0, h = sh.y1 - sh.y0;
  for (let i = 0; i < n; i++) { const x = sh.x0 + hash(seed + i) * w, y = sh.y0 + hash(seed + i + 40) * h, q = 1.5 + hash(seed + i + 80) * 4; l.m(x, y).l(x + q, y - q * (hash(seed + i + 9) - 0.2)); }
  R.line(l, '#f0e8d2', 0.9, { a, clip: sh });
}
/** Torso outline around cx, see the defaults. */
function torso(cx, k) {
  const { nx = 12, sx = 24, top = 3, nd = 21, ax = 37, ay = 33, bx = 37, b = 88, bb = 93, r = [10, 2, 3, 14, 4, 40] } = k || {};
  return P().rp(sym(cx, [cx, nd, cx - nx, top, cx - sx, top, cx - ax, ay, cx - bx, b, cx, bb]), symR(r));
}
/** Pouches with flap and tab from a row() description. */
function pouches(R, n, x0, x1, y, h, col, gap = 2) {
  const w = (x1 - x0 - gap * (n - 1)) / n;
  R.part(row(n, x0, x1, gap, y, h, 3), shade(col, -0.04), { d: 3.5, ao: 0.4 });
  R.part(row(n, x0, x1, gap, y - 2.5, h * 0.4, 2, 0.4), shade(col, 0.08), S);
  const t = []; for (let i = 0; i < n; i++) t.push([x0 + i * (w + gap) + w / 2 - 1.8, y + h * 0.22, 3.6, h * 0.24, 1.2]);
  R.part(boxes(t), RUB, { d: 1, hw: 0.6, line: false, out: false });
}
const straps = (R, cx, ys, x, w, h = 7, col) => { const l = []; for (const y of ys) l.push([x, y, w, h, 1.5], [2 * cx - x - w, y, w, h, 1.5]); R.part(boxes(l), col || RUB, { d: 2, hw: 0.7, ao: 0.3 }); };
const collar = (R, cx, y, w, col, h = 9) => R.tube(P().m(cx - w, y).q(cx - w * 0.75, y + h * 1.7, cx, y + h * 1.75).q(cx + w * 0.75, y + h * 1.7, cx + w, y), col, 5.5);
function refl(R, make, clip, w = 5, col = REFL) { R.line(make(), OUTLINE, w + 1.6, { u: 1, a: 0.35, clip, cap: 'butt' }); R.line(make(), col, w, { u: 1, clip, cap: 'butt' }); }
const inkOn = (o) => o.tint2 || C.bone;

// ===== vests =================================================================================

// ----- sleeveless work wear: quilted, hi-vis, many pockets, denim, life jacket, high collar -----
D.ar_wvest = { w: 80, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#4a5a68', '#c96a2b', '#8c8358', '#46586a', '#b9632f', '#59604a'][v]), c2 = tintOr(o.tint2, ['#2e3a44', REFL, '#5b5740', '#6f4631', '#d8cfb4', '#8a4a2e'][v]);
  R.part(P().rp([24, 4, 56, 4, 54, 26, 26, 26], 6), shade(col, -0.45), { d: 3 });   // inside of the back
  if (v === 4) {
    const b = R.part(torso(40, { nx: 9, sx: 25, top: 4, nd: 46, ax: 36, ay: 34, bx: 34, b: 92, bb: 92, r: [2, 5, 9, 12, 7, 2] }), shade(col, -0.1), { d: 5 });
    R.part(two(40, [18, 8, 30, 8, 36, 40, 8, 40, 11, 26], [6, 5, 3, 3, 6]), col, { d: 6, ao: 0.4 });
    R.part(P().rr(8, 43, 29, 20, 4).rr(43, 43, 29, 20, 4).rr(8, 66, 29, 22, 4).rr(43, 66, 29, 22, 4), col, { d: 6, ao: 0.4 });
    R.part(P().rect(4, 60, 72, 6).rect(5, 82, 70, 5), '#2c3432', { d: 2, hw: 0.8, ao: 0.3 });
    R.part(P().rr(34, 57.5, 12, 11, 2).rr(34, 79, 12, 11, 2), C.steelD, S);
    refl(R, () => P().m(14, 22).l(27, 18).m(66, 22).l(53, 18), b, 5);
    if (o.mark) mark(R, o.mark, 22, 53, 6.5, c2);
    wear(R, b, 4); return;
  }
  const b = R.part(torso(40, { nx: 11, sx: 25, top: 3, nd: 40, ax: 35, ay: 34, bx: 34, b: 93, bb: 94, r: [2, 4, 5, 14, 5, 2] }), col, { d: 7 });
  if (v === 5) { R.part(P().rp([22, 2, 58, 2, 55, 27, 40, 34, 25, 27], [6, 6, 4, 6, 4]), shade(col, 0.1), { d: 5, ao: 0.4 }); R.line(P().m(24, 10).l(56, 10).m(25, 17).l(55, 17), OUTLINE, 1, { a: 0.4 }); }
  else R.part(two(40, [25, 2, 31, 3, 40, 37, 36, 45, 24, 22], 2), shade(col, 0.1), { d: 3, ao: 0.35 });
  if (v === 0 || v === 5) for (const y of v ? [44, 58, 72, 86] : [30, 42, 54, 66, 78]) seam(R, (d) => P().m(4, y + d).q(22, y + 3 + d, 40, y + d).q(58, y + 3 + d, 76, y + d), b, 1.3);
  if (v !== 1) zipper(R, P().m(40, 40).l(40, 93), 40, 44, C.steelL);
  if (v === 0) { R.part(twoRR(40, 10, 64, 21, 21, 3), c2, M); R.line(P().m(12, 70).l(29, 70).m(51, 70).l(68, 70), REFL, 0.9, { a: 0.4 }); R.part(P().rr(49, 38, 18, 15, 2), C.steel, { d: 4, ao: 0.4 }); rivets(R, [51.5, 40.5, 64.5, 40.5, 51.5, 50.5, 64.5, 50.5], 1.3); }
  if (v === 1) {
    refl(R, () => P().m(20, 0).l(20, 94).m(60, 0).l(60, 94).m(0, 60).l(80, 60).m(0, 78).l(80, 78), b, 6.5, c2);
    R.line(P().m(40, 40).l(40, 93), OUTLINE, 1.4, { a: 0.6 }); straps(R, 40, [66], 33, 7, 6);
    R.part(P().rr(47, 41, 18, 13, 2), '#23292a', S); if (o.mark) mark(R, o.mark, 56, 47.5, 5, C.bone);
  }
  if (v === 2) { pouches(R, 2, 9, 37, 40, 15, c2); pouches(R, 2, 43, 71, 40, 15, c2); pouches(R, 1, 9, 36, 65, 22, col); pouches(R, 1, 44, 71, 65, 22, col); }
  if (v === 3) {
    R.part(two(40, [15, 4, 26, 3, 30, 22, 8, 28], 3), c2, { d: 3, ao: 0.35 });
    R.part(P().rr(9, 42, 25, 22, 2).rr(46, 42, 25, 22, 2), shade(col, -0.12), M); R.part(P().rr(9, 71, 62, 9, 2), c2, S);
    rivets(R, [11.5, 45, 31.5, 45, 48.5, 45, 68.5, 45, 40, 52, 40, 64, 40, 75, 40, 87], 1.6, C.brass);
  }
  if (v === 5) { R.part(P().rr(13, 47, 54, 27, 3), c2, M); R.part(P().rr(17, 51, 46, 19, 2), shade(c2, -0.14), HOLE); if (o.mark) mark(R, o.mark, 40, 60.5, 7, C.bone); rivets(R, [16, 50, 64, 50, 16, 71, 64, 71], 1.4); }
  stitch(R, P().m(6, 90).l(74, 90), b, 0.3); wear(R, b, 11 + v);
}};

// ----- jackets with sleeves: foreman, rider, welder, deck parka, plated work jacket --------------
D.ar_jacket = { w: 104, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v, X = mx(52), col = tintOr(o.tint, ['#34506b', '#2f3032', '#7d5a3a', '#6b6d44', '#58616a'][v]), c2 = tintOr(o.tint2, ['#c9762f', '#8e3f2f', '#4d3524', '#b3a27c', '#8b9493'][v]);
  if (v === 3) { R.part(P().sm([30, 16, 34, -1, 52, -3, 70, -1, 74, 16, 66, 30, 38, 30]), col, { d: 7 }); R.part(P().ell(52, 16, 14, 11), '#c8b58c', { d: 3 }); R.fill(P().ell(52, 17, 10.5, 8.5), DARK, { a: 0.75 }); }
  const sl = R.part(two(52, [30, 9, 15, 17, 2, 72, 17, 78, 30, 44], [4, 12, 4, 4, 2]), shade(col, -0.03), { d: 6 });
  if (v !== 3) R.part(P().rp([40, 3, 64, 3, 62, 24, 42, 24], 5), shade(col, -0.45), { d: 2 });
  const b = R.part(torso(52, { nx: 11, sx: 23, top: 6, nd: v === 3 ? 30 : 34, ax: 27, ay: 32, bx: 28, b: 94, bb: 95, r: [2, 3, 6, 8, 4, 2] }), col, { d: 7, ao: 0.4 });
  R.part(two(52, v === 1 ? [40, 3, 46, 3, 52, 30, 38, 26, 36, 10] : [39, 4, 45, 4, 52, 33, 43, 25, 34, 14], 2), shade(col, 0.12), { d: 3, ao: 0.35 });
  if (v === 0) {
    refl(R, () => P().m(8, 45).l(28, 50).m(X(8), 45).l(X(28), 50), sl, 6); refl(R, () => P().m(20, 56).l(84, 56), b, 6.5);
    R.part(two(52, [2.6, 67, 18, 73, 17, 79, 1.5, 73], 2), c2, S); R.part(two(52, [15, 16.5, 30, 9, 32, 20, 12, 28], 3), c2, S);
    zipper(R, P().m(52, 33).l(52, 95), 52, 40, C.steelL); pouches(R, 1, 28, 47, 68, 20, col); pouches(R, 1, 57, 76, 68, 20, col);
    R.part(P().rr(57, 38, 18, 12, 1.5), C.bone, S); if (o.mark) mark(R, o.mark, 66, 44, 5.4, C.ink);
  } else if (v === 1) {
    R.part(two(52, [14, 19, 27, 10, 34, 20, 30, 32, 11, 36], 5), c2, { d: 4, ao: 0.4 }); R.line(P().m(14, 27).l(31, 19).m(13, 32).l(31, 25).m(X(14), 27).l(X(31), 19).m(X(13), 32).l(X(31), 25), OUTLINE, 1.2, { a: 0.5 });
    zipper(R, P().m(56, 31).l(42, 58).l(42, 95), 42, 60, C.steelL); R.line(P().m(60, 47).l(74, 43).m(60, 66).l(75, 62), C.steelL, 1.6, { a: 0.8 });
    R.part(P().rr(24, 83, 56, 8, 2), shade(col, 0.1), S); R.part(P().rr(44, 81, 13, 12, 2), C.steel, S); hole(R, P().rr(47, 84, 7, 6, 1));
    R.part(two(52, [6, 50, 20, 54, 18, 68, 4, 64], 4), shade(col, 0.1), { d: 3 });
  } else if (v === 2) {
    R.part(two(52, [28, 6, 42, 6, 44, 34, 24, 36, 13, 24], [4, 3, 3, 5, 8]), c2, { d: 4, ao: 0.35 }); R.line(P().m(58, 34).l(58, 95), OUTLINE, 1.4, { a: 0.55 });
    rivets(R, [55, 42, 55, 54, 55, 66, 55, 78, 55, 89], 1.8, C.brass); R.part(two(52, [4, 60, 21, 65, 17, 78, 2, 72], 2), c2, S);
    R.part(P().rr(27, 62, 22, 22, 2), shade(col, 0.1), M); R.part(P().rr(61, 45, 16, 34, 2), c2, M);
    R.fill(P().ell(34, 48, 5, 3, false, 0.5).ell(70, 86, 4, 2.4).ell(45, 57, 2.4, 1.6), '#20150f', { a: 0.4, clip: b });
  } else if (v === 3) {
    R.line(P().m(52, 32).l(52, 95), OUTLINE, 1.8, { a: 0.6 }); R.tube(P().m(44, 44).l(60, 44).m(44, 58).l(60, 58).m(44, 72).l(60, 72), c2, 2.6, { out: false });
    R.part(boxes([[41, 42, 5, 4], [58, 42, 5, 4], [41, 56, 5, 4], [58, 56, 5, 4], [41, 70, 5, 4], [58, 70, 5, 4]]), C.wood, S);
    pouches(R, 1, 26, 42, 72, 19, col); pouches(R, 1, 62, 78, 72, 19, col); R.part(two(52, [3, 66, 19, 71, 17, 79, 1, 73], 2), RUB, S);
  } else {
    zipper(R, P().m(52, 33).l(52, 95), 52, 62, C.steelD);
    R.part(P().rr(28, 36, 21, 21, 2).rr(55, 36, 21, 21, 2).rr(28, 61, 21, 23, 2).rr(55, 61, 21, 23, 2), c2, { d: 5, hw: 1.2, ao: 0.4 });
    R.part(two(52, [9, 41, 24, 45, 20, 66, 5, 62], 3), c2, { d: 4, hw: 1.2, ao: 0.4 });
    rivets(R, [30.5, 38.5, 46.5, 38.5, 57.5, 38.5, 73.5, 38.5, 30.5, 81.5, 46.5, 81.5, 57.5, 81.5, 73.5, 81.5, 11, 45, 93, 45, 9, 60, 95, 60], 1.5);
  }
  stitch(R, P().m(26, 91).l(78, 91), b, 0.3); wear(R, b, 31 + v);
}};

// ----- aprons: leather, plated, lead with collar, ring mesh, split oilcloth -----------------------
D.ar_apron = { w: 72, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#7a4c30', '#5b4634', '#5a6a72', '#8b9493', '#3d5a52'][v]), c2 = tintOr(o.tint2, ['#4d3524', '#8b9493', '#c9a13a', '#6f4631', '#d8cfb4'][v]);
  R.tube(P().m(22, 24).q(20, 4, 36, 4).q(52, 4, 50, 24), v === 2 ? RUB : c2 === '#8b9493' ? '#3a2c22' : shade(c2, -0.2), 4.4);
  R.tube(P().m(8, 53).l(1.5, 57).m(64, 53).l(70.5, 57), '#3a2c22', 4);
  const wide = v === 2;
  const b = R.part(P().rp(sym(36, wide ? [36, 21, 25, 17, 10, 20, 3, 34, 9, 42, 7, 95, 36, 97] : [36, 19, 20, 17, 18, 38, 5, 50, 4, 94, 36, 98]), symR(wide ? [8, 5, 6, 5, 6, 6, 40] : [4, 4, 10, 6, 8, 30])), col, { d: 8 });
  if (v === 0) {
    R.part(P().rr(20, 58, 32, 20, 3), shade(col, -0.1), M); R.line(P().m(36, 59).l(36, 77), OUTLINE, 1, { a: 0.45 });
    R.part(P().rr(25, 27, 22, 14, 2), c2, S); if (o.mark) mark(R, o.mark, 36, 34, 5.6, C.manila);
    rivets(R, [22.5, 21, 49.5, 21, 21, 59.5, 51, 59.5], 1.8, C.brass); R.fill(P().ell(18, 85, 7, 4, false, -0.4).ell(52, 88, 6, 3), '#1c120c', { a: 0.35, clip: b });
  } else if (v === 1) {
    R.part(P().rp([22, 23, 50, 23, 51, 44, 21, 44], 2).rr(9, 52, 25, 18, 2).rr(38, 52, 25, 18, 2).rr(9, 74, 25, 18, 2).rr(38, 74, 25, 18, 2), c2, { d: 5, hw: 1.2, ao: 0.45 });
    rivets(R, [24.5, 25.5, 47.5, 25.5, 24, 41.5, 48, 41.5, 11.5, 54.5, 31.5, 54.5, 40.5, 54.5, 60.5, 54.5, 11.5, 89.5, 31.5, 89.5, 40.5, 89.5, 60.5, 89.5], 1.5); wear(R, b, 6, 16, 0.4);
  } else if (v === 2) {
    R.part(P().rp([21, 10, 51, 10, 54, 25, 36, 34, 18, 25], [4, 4, 5, 10, 5]), shade(col, 0.1), { d: 4, ao: 0.4 }); seam(R, (d) => P().m(9, 44 + d).q(36, 50 + d, 63, 44 + d), b);
    R.part(P().rr(6, 53, 60, 8, 2), RUB, S); R.part(P().rr(30, 51, 12, 12, 2), C.steelD, S); R.part(P().circ(36, 76, 9), c2, S); mark(R, o.mark || 'rad', 36, 76, 7.4, C.ink);
    R.line(P().m(10, 90).q(36, 94, 62, 90), c2, 1.6, { a: 0.7, clip: b });
  } else if (v === 3) {
    const r = P(), st = R.lod > 60 ? 4.6 : 6.4; let k = 0;
    for (let y = 28; y < 98; y += st * 0.86, k++) for (let x = 3 + (k % 2) * st / 2; x < 70; x += st) r.m(x + st * 0.4, y).e(x, y, st * 0.4, st * 0.4, 0, Math.PI * 1.25);
    R.line(r, DARK, 1, { a: 0.6, clip: b }); R.part(P().rp([19, 16, 53, 16, 54, 28, 18, 28], 3), c2, S); R.part(P().rr(4, 50, 64, 7, 2), c2, S); R.part(P().rr(31, 48, 10, 11, 2), C.brass, S);
    rivets(R, [22.5, 22, 49.5, 22, 29.5, 22, 42.5, 22], 1.5, C.brass);
  } else {
    R.line(P().m(36, 62).l(36, 98), OUTLINE, 2.6, { a: 0.7, clip: b }); R.part(P().rr(4, 49, 64, 7, 2), shade(col, -0.25), S);
    glint(R, P().poly([12, 58, 17, 58, 14, 92, 9, 92]).poly([25, 24, 28, 24, 26, 44, 23, 44]), 0.2, b); R.line(P().m(6, 88).l(66, 88).m(6, 92).l(66, 92), c2, 1.5, { a: 0.7, clip: b });
    if (o.mark) mark(R, o.mark, 36, 34, 8, c2); rivets(R, [22.5, 21, 49.5, 21, 7.5, 52.5, 64.5, 52.5], 1.7, C.brass);
  }
  stitch(R, P().m(21, 20).l(51, 20), b, 0.3); wear(R, b, 51 + v);
}};

// ----- things hung on straps: warning sign, drum sheet, tyre treads, hatch plates, round lid, hull planks -----
D.ar_scrap = { w: 90, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(45), col = tintOr(o.tint, ['#c79a35', '#3f6a74', '#2c2f2f', '#7a8280', '#6f7672', '#7d5a3a'][v]), c2 = tintOr(o.tint2, ['#23292a', '#d8cfb4', '#a98c5a', '#8e3f2f', '#5e6545', '#5f6868'][v]);
  const strap = v === 2 || v === 5 ? '#a98c5a' : '#4b4436';
  R.part(P().rp(sym(45, [45, 26, 34, 14, 24, 14, 12, 36, 12, 86, 45, 88]), symR([8, 3, 3, 8, 5, 10])), v === 4 ? c2 : '#5b563f', { d: 5 });
  R.tube(P().m(30, 26).q(26, 3, 33, 2).m(60, 26).q(64, 3, 57, 2), strap, 6);
  R.part(P().rr(1, 40, 88, 7, 2).rr(1, 68, 88, 7, 2), shade(strap, -0.15), S);
  if (v === 0) {
    const p = R.part(P().rp([45, 19, 81, 54, 45, 89, 9, 54], 5), col, { d: 6, hw: 1.3, ao: 0.45 });
    R.line(P().rp([45, 24.5, 75.5, 54, 45, 83.5, 14.5, 54], 4), c2, 2.4, { a: 0.85 }); mark(R, o.mark || 'warn', 45, 53, 14, c2);
    R.fill(P().ell(24, 66, 5, 3).ell(63, 41, 4, 5), C.rust, { a: 0.55, clip: p }); rivets(R, [45, 23, 45, 85, 14, 54, 76, 54], 2.2); wear(R, p, 3, 12, 0.4);
  } else if (v === 1) {
    const p = R.part(P().m(13, 24).q(45, 16, 77, 24).l(79, 86).q(45, 94, 11, 86).z(), col, { d: 11, hw: 1.4, ao: 0.45 });
    for (const y of [36, 72]) R.tube(P().m(13, y).q(45, y - 5, 77, y), shade(col, 0.12), 3.6, { out: false });
    R.fill(P().rect(24, 45, 34, 17), c2, { a: 0.8, clip: p }); mark(R, o.mark || 'drop', 41, 53.5, 6.5, C.ink, { a: 0.8 }); R.fill(P().ell(68, 80, 9, 5).ell(17, 42, 4, 6).ell(60, 28, 6, 2.4), C.rust, { a: 0.65, clip: p });
    rivets(R, [18, 28, 72, 28, 17, 82, 73, 82], 2.2); wear(R, p, 9, 14, 0.4);
  } else if (v === 2) {
    const s = P(), t = P();
    for (let i = 0; i < 5; i++) { const y = 23 + i * 13.4; s.rr(9 + (i % 2) * 2, y, 70, 11.6, 3); for (let k = 0; k < 8; k++) t.poly([14 + k * 8.4, y + 2, 18 + k * 8.4, y + 2, 21 + k * 8.4, y + 9.6, 17 + k * 8.4, y + 9.6]); }
    R.part(s, col, { d: 3.4, hw: 1.3, hl: 0.7, ao: 0.5 }); R.part(t, shade(col, 0.16), { d: 1.4, hw: 0.7, out: false, line: false });
    R.tube(P().m(24, 21).l(24, 90).m(66, 21).l(66, 90), c2, 3.4, { out: false }); R.line(P().m(22.5, 34).l(25.5, 36).m(22.5, 47).l(25.5, 49).m(22.5, 61).l(25.5, 63).m(22.5, 74).l(25.5, 76).m(64.5, 34).l(67.5, 36).m(64.5, 47).l(67.5, 49).m(64.5, 61).l(67.5, 63).m(64.5, 74).l(67.5, 76), OUTLINE, 1, { a: 0.5 });
  } else if (v === 3) {
    const a = R.part(P().rp([18, 21, 72, 21, 77, 28, 76, 53, 14, 53, 13, 28], 3), col, { d: 6, hw: 1.4, ao: 0.45 }), b = R.part(P().rp([14, 57, 76, 57, 73, 89, 17, 89], 3), shade(col, -0.08), { d: 6, hw: 1.4, ao: 0.45 });
    R.part(P().rr(26, 33, 38, 6, 3), shade(col, 0.14), { d: 2.4, ao: 0.4 }); R.fill(P().rect(10, 63, 70, 9), c2, { a: 0.85, clip: b }); if (o.mark) mark(R, o.mark, 45, 67.5, 5.6, C.bone);
    rivets(R, [18, 27, 32, 25.5, 45, 25.5, 58, 25.5, 72, 27, 19, 48.5, 32, 48.5, 58, 48.5, 71, 48.5, 19, 85, 32, 85, 45, 85, 58, 85, 71, 85], 1.8);
    R.fill(P().ell(66, 46, 7, 4).ell(24, 82, 6, 4), C.rust, { a: 0.5, clip: P().rr(12, 20, 66, 70) }); wear(R, a, 13, 10, 0.4);
  } else if (v === 4) {
    R.tube(P().m(27, 12).l(63, 88).m(63, 12).l(27, 88), strap, 5);
    const p = R.part(P().circ(45, 55, 31), col, { d: 9, hw: 1.5, ao: 0.5 }); R.part(P().circ(45, 55, 25).circ(45, 55, 21.5, true), shade(col, 0.12), { d: 2, hw: 0.8, out: false });
    const g = P(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.26; g.m(45 + 7 * Math.cos(a), 55 + 7 * Math.sin(a)).l(45 + 19 * Math.cos(a), 55 + 19 * Math.sin(a)); }
    R.line(g, OUTLINE, 3.2, { u: 1, a: 0.5 }); R.part(P().circ(45, 55, 6), shade(col, 0.1), S); if (o.mark) mark(R, o.mark, 45, 55, 4.6, C.ink);
    const q = []; for (let i = 0; i < 8; i++) q.push(45 + 28 * Math.cos(i * TAU / 8 + 0.39), 55 + 28 * Math.sin(i * TAU / 8 + 0.39)); rivets(R, q, 1.7); wear(R, p, 21, 12, 0.4);
  } else {
    const s = P(), g = P(); for (let i = 0; i < 5; i++) { s.rp([13 + i * 13, 24 + (i % 2) * 2.5, 25 + i * 13, 23 + (i % 2) * 2.5, 25 + i * 13, 88 - (i % 3) * 2, 13 + i * 13, 87 - (i % 3) * 2], 1.5); for (let k = 0; k < 3; k++) { const x = 16 + i * 13 + k * 3; g.m(x, 26).q(x + (hash(i * 7 + k) - 0.5) * 5, 55, x, 86); } }
    R.part(s, col, { d: 3, hw: 1.2, ao: 0.45 }); R.line(g, '#2a1a0e', 0.9, { a: 0.45, clip: s });
    R.part(P().rr(9, 35, 72, 8, 1.5).rr(9, 70, 72, 8, 1.5), c2, { d: 3, ao: 0.45 }); rivets(R, [15, 39, 32, 39, 45, 39, 58, 39, 75, 39, 15, 74, 32, 74, 45, 74, 58, 74, 75, 74], 1.8);
  }
}};

// ----- soft vests: strapped flap, undershirt, zipped, long with groin flap, short sleeves, quilted ------
D.ar_soft = { w: 86, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(43), col = tintOr(o.tint, ['#3f4f5c', '#c3bda8', '#5a6047', '#4b5563', '#6a5f48', '#6b3d36'][v]), c2 = tintOr(o.tint2, shade(col, 0.14));
  if (v === 4) R.part(two(43, [26, 6, 10, 14, 0, 44, 15, 50, 24, 34], [4, 9, 5, 3, 2]), shade(col, -0.05), { d: 6 });
  if (v === 3) R.part(P().rp([26, 80, 60, 80, 56, 99, 43, 100, 30, 99], [2, 2, 9, 8, 9]), shade(col, -0.1), { d: 5 });
  if (v !== 1) R.part(P().rp([29, 4, 57, 4, 55, 26, 31, 26], 5), shade(col, -0.42), { d: 2 });
  const bt = v === 3 ? 82 : v === 4 ? 92 : 88;
  const b = R.part(v === 1 ? torso(43, { nx: 13, sx: 21, top: 3, nd: 27, ax: 31, ay: 32, bx: 32, b: 84, bb: 92, r: [16, 3, 3, 16, 14, 50] }) : torso(43, { nx: 12, sx: 24, nd: 23, ax: v === 4 ? 30 : 37, bx: v === 4 ? 30 : 36, b: bt, bb: bt + 4 }), col, { d: 7, ao: v === 4 ? 0.4 : 0 });
  if (v === 0) {
    R.part(two(43, [27, 2, 33, 2, 43, 24, 38, 31, 25, 17], 3), shade(col, 0.1), S); R.part(P().rp([18, 38, 68, 36, 68, 80, 18, 82], 3), c2, M);
    R.part(P().rr(2, 46, 25, 8, 2).rr(2, 64, 25, 8, 2).rr(59, 46, 25, 8, 2).rr(59, 64, 25, 8, 2), RUB, { d: 2, hw: 0.8, ao: 0.35 }); if (o.mark) mark(R, o.mark, 43, 58, 8, C.bone, { a: 0.85 });
  } else if (v === 1) {
    straps(R, 43, [40, 50, 60, 70], 3, 15, 5, '#77766d'); R.part(twoRR(43, 23, 6, 9, 12, 2), '#77766d', S);
    R.line(P().rp(sym(43, [43, 32, 31, 22, 19, 40, 18, 78, 43, 85]), symR([14, 4, 10, 10, 40])), OUTLINE, 1, { a: 0.35, dash: [2.4, 2] }); R.part(P().rr(48, 70, 13, 8, 1), C.bone, S); R.line(P().m(50, 73).l(59, 73).m(50, 75.5).l(56, 75.5), C.ink, 0.8, { a: 0.6 });
    seam(R, (d) => P().m(43 + d, 27).l(43 + d, 92), b);
  } else if (v === 2) {
    R.part(two(43, [27, 2, 33, 2, 43, 24, 38, 31, 25, 17], 3), shade(col, 0.1), S); zipper(R, P().m(43, 26).l(43, 92), 43, 32, C.steelL); R.part(twoRR(43, 17, 3, 14, 5, 1.5), RUB, S);
    pouches(R, 1, 13, 38, 40, 16, c2); pouches(R, 1, 48, 73, 40, 16, c2); pouches(R, 1, 11, 38, 64, 20, col); pouches(R, 1, 48, 75, 64, 20, col);
  } else if (v === 3) {
    R.part(P().rp([28, 3, 58, 3, 60, 19, 43, 29, 26, 19], [6, 6, 4, 8, 4]), c2, { d: 4, ao: 0.4 }); R.line(P().m(30, 11).q(43, 17, 56, 11), OUTLINE, 1, { a: 0.4 });
    webbing(R, 12, 74, 40, 6, col, b); webbing(R, 12, 74, 50, 6, col, b); webbing(R, 12, 74, 60, 6, col, b); R.part(P().rr(5, 71, 76, 8, 2), RUB, S); R.part(P().rr(35, 69, 16, 12, 2), C.steelD, S);
    straps(R, 43, [44], 1, 8, 8);
  } else if (v === 4) {
    R.part(two(43, [26, 3, 32, 2, 43, 25, 38, 32, 24, 18], 3), shade(col, 0.1), S); R.part(P().rr(22, 40, 42, 28, 3), c2, M); R.line(P().m(23, 49).l(63, 49).m(23, 58).l(63, 58), OUTLINE, 1.1, { a: 0.4 });
    straps(R, 43, [44, 57], 11, 13, 7); pouches(R, 2, 20, 66, 75, 15, col); seam(R, (d) => P().m(4, 36 + d).l(18, 41 + d).m(82, 36 + d).l(68, 41 + d), null);
  } else {
    const q = P(); for (let i = -9; i < 16; i++) q.m(i * 9, 100).l(i * 9 + 50, 0).m(i * 9, 0).l(i * 9 + 50, 100);
    R.line(q, OUTLINE, 1.3, { a: 0.45, clip: b }); if (R.lod > 44) R.line(q, '#f8f1e0', 0.7, { a: 0.14, clip: b });
    R.tube(P().m(31, 4).q(36, 23, 43, 24).q(50, 23, 55, 4), c2, 4, { out: false }); R.part(P().rect(39, 27, 8, 65), c2, S); R.part(boxes([[34, 34, 18, 5], [34, 48, 18, 5], [34, 62, 18, 5], [34, 76, 18, 5]]), C.brass, S);
  }
  stitch(R, P().m(8, bt - 3).l(78, bt - 3), b, 0.3); wear(R, b, 71 + v, 7);
}};

// ----- plate carriers: slick, three open magazines, drop pouch and radio, crossed straps, skeleton belt, flare loops -----
D.ar_pc = { w: 94, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(47), col = tintOr(o.tint, ['#6a7078', '#8a7455', '#5e6545', '#3f4a55', '#a08d66', '#4c5448'][v]), dk = shade(col, -0.18), c2 = tintOr(o.tint2, shade(col, 0.1));
  if (v === 4) R.part(P().rr(1, 48, 18, 6, 2).rr(1, 58, 18, 6, 2).rr(1, 68, 18, 6, 2).rr(1, 78, 18, 6, 2).rr(75, 48, 18, 6, 2).rr(75, 58, 18, 6, 2).rr(75, 68, 18, 6, 2).rr(75, 78, 18, 6, 2), dk, { d: 2 });
  else R.part(two(47, v === 3 ? [1, 40, 20, 38, 20, 90, 3, 86] : v === 0 ? [4, 58, 18, 55, 18, 80, 5, 78] : [1, 50, 17, 47, 17, 88, 2, 86], 3), dk, { d: 4 });
  R.part(two(47, v === 3 ? [14, 3, 34, 1, 36, 28, 18, 30] : v === 0 || v === 4 ? [24, 2, 32, 2, 35, 26, 26, 26] : [20, 2, 34, 2, 37, 26, 22, 26], v === 3 ? 6 : 3), v === 3 ? c2 : dk, { d: 3 });
  const lo = v === 2 ? 78 : 90;
  const b = R.part(P().rp(sym(47, v === 4 ? [47, 20, 32, 17, 17, 34, 17, 84, 28, 92, 47, 92] : v === 0 ? [47, 15, 30, 15, 16, 32, 16, 82, 24, 90, 47, 90] : [47, 16, 29, 16, 15, 30, 15, lo, 47, lo]), symR(v === 4 || v === 0 ? [0, 5, 4, 5, 5, 0] : [0, 6, 4, 5, 0])), col, { d: 7, ao: 0.3 });
  if (v === 0) {
    const s = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) s.push([22 + x * 8.8, 42 + y * 8.6, 6, 2.8, 1.2]); R.part(boxes(s), DARK, HOLE);
    R.part(P().rr(31, 21, 32, 14, 2), c2, S); if (o.mark) mark(R, o.mark, 47, 28, 5.6, C.bone); straps(R, 47, [63], 6, 9, 9);
  } else if (v === 1) {
    R.part(P().rr(30, 21, 34, 12, 2), c2, S); if (o.mark) mark(R, o.mark, 47, 27, 5, C.bone); webbing(R, 19, 75, 37, 5, col, b);
    R.part(row(3, 19, 75, 2.4, 44, 26, 1.5, -1.5), '#3a4042', { d: 3, ao: 0.4 }); R.line(P().m(23, 49).l(34, 49).m(42, 49).l(52, 49).m(60, 49).l(71, 49), C.steelL, 1, { a: 0.35 });
    R.part(row(3, 19, 75, 2.4, 57, 31, 3), shade(col, 0.02), M); R.part(row(3, 19, 75, 2.4, 63, 5, 1), dk, S); R.part(row(3, 19, 75, 2.4, 78, 4, 1), dk, S);
  } else if (v === 2) {
    R.part(P().rr(24, 72, 46, 26, 5), shade(col, 0.04), { d: 5, ao: 0.4 }); zipper(R, P().m(27, 80).l(67, 80), 62, 79, C.steelL); webbing(R, 19, 75, 48, 5.5, col, b); R.part(P().rr(31, 22, 32, 18, 2), c2, S); R.line(P().m(33, 28).l(61, 28), OUTLINE, 1.2, { a: 0.45 });
    pouches(R, 3, 19, 75, 57, 14, col); R.tube(P().m(23, 33).l(23, 5), '#22292a', 2); R.part(P().rr(15, 26, 14, 24, 2.5), '#323b3b', M); R.part(P().rr(17.5, 30, 9, 6, 1), '#7fae9f', T); R.line(P().m(18, 40).l(26, 40).m(18, 43.5).l(26, 43.5), DARK, 1.2, { a: 0.8 });
  } else if (v === 3) {
    R.line(P().m(17, 11).l(35, 9).m(18, 19).l(36, 17).m(77, 11).l(59, 9).m(76, 19).l(58, 17), OUTLINE, 1.1, { a: 0.4 });
    R.part(P().rp([25, 26, 69, 26, 72, 52, 47, 60, 22, 52], 4), c2, { d: 5, ao: 0.4 }); R.tube(P().m(17, 42).l(77, 80).m(77, 42).l(17, 80), RUB, 6, { out: false }); R.part(P().rr(38, 53, 18, 16, 3), C.steel, { d: 3, ao: 0.4 }); if (o.mark) mark(R, o.mark, 47, 61, 5.4, C.ink);
    rivets(R, [10, 46, 84, 46, 10, 82, 84, 82, 7, 64, 87, 64], 1.8);
  } else if (v === 4) {
    R.part(P().rp([32, 23, 62, 23, 66, 36, 28, 36], 3), c2, S); if (o.mark) mark(R, o.mark, 47, 29.5, 5.4, C.bone); R.part(P().rp([20, 41, 74, 41, 71, 72, 23, 72], 3), shade(col, -0.08), M);
    R.part(P().rp([22, 41, 38, 41, 33, 72, 24, 72], 2).rp([40, 41, 54, 41, 53, 72, 41, 72], 2).rp([56, 41, 72, 41, 70, 72, 61, 72], 2), c2, M); R.part(boxes([[29, 78, 6, 8], [44, 78, 6, 8], [59, 78, 6, 8]]), RUB, S);
    R.line(P().m(27, 47).l(35, 47).m(43, 47).l(51, 47).m(59, 47).l(67, 47), OUTLINE, 1.5, { a: 0.5 });
  } else {
    webbing(R, 19, 75, 72, 5.5, col, b); webbing(R, 19, 75, 81, 5.5, col, b); R.part(P().rr(31, 21, 32, 13, 2), c2, S); if (o.mark) mark(R, o.mark, 47, 27.5, 5.2, C.bone);
    R.part(row(5, 20, 74, 4.4, 39, 28, 2), '#b0402f', { d: 3, hw: 1, ao: 0.4 }); R.part(row(5, 20, 74, 4.4, 37, 7, 2, 0.4), '#d8cfb4', S); R.part(P().rr(17, 51, 60, 8, 1.5), dk, S); R.line(P().m(29.5, 51).l(29.5, 59).m(41.2, 51).l(41.2, 59).m(52.8, 51).l(52.8, 59).m(64.5, 51).l(64.5, 59), OUTLINE, 1.2, { a: 0.6 });
    straps(R, 47, [62], 3, 10, 8);
  }
  stitch(R, P().m(18, 34).l(18, 82).m(76, 34).l(76, 82), b, 0.25); wear(R, b, 91 + v, 8);
}};

// ----- sets of the blockade guard: round caps, lames, quilted coat, collar walls, tiles, officer -------
D.ar_guard = { w: 102, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(51), col = tintOr(o.tint, ['#3f4a44', '#36404a', '#5a5846', '#2f3638', '#6b6350', '#2e3d4d'][v]), st = tintOr(o.tint2, ['#7b8584', '#59656b', '#8b9493', '#6d5a4a', '#aaa48c', '#b08d4a'][v]), li = shade(col, 0.08);
  // skirt and groin
  if (v === 1 || v === 0) R.part(P().rp([36, 82, 66, 82, 62, 99, 51, 100, 40, 99], [2, 2, 8, 6, 8]), shade(col, -0.1), { d: 4 });
  if (v === 2) R.part(two(51, [20, 74, 50, 76, 49, 99, 14, 96], 3), shade(col, -0.06), { d: 6 });
  if (v === 3 || v === 5) R.part(two(51, [18, 72, 47, 76, 44, 99, 16, 95], [3, 3, 7, 5]), v === 5 ? li : st, { d: 5 });
  // arms
  if (v === 0) R.part(P().ell(15, 30, 14, 18, false, 0.25).ell(87, 30, 14, 18, false, -0.25), li, { d: 7 });
  else if (v === 1 || v === 4) { R.part(two(51, [30, 10, 12, 14, 2, 34, 22, 38], [3, 10, 4, 3]), li, { d: 5 }); R.part(two(51, [3, 33, 21, 37, 19, 48, 2, 45], 3), col, { d: 4 }); R.part(two(51, [3, 44, 19, 47, 17, 59, 3, 56], 3), shade(col, -0.05), { d: 4 }); }
  else if (v === 2) R.part(two(51, [30, 9, 14, 16, 2, 62, 16, 68, 28, 42], [4, 12, 5, 5, 2]), col, { d: 6 });
  else R.part(two(51, [28, 12, 8, 14, 1, 24, 4, 44, 22, 46], [4, 8, 6, 8, 3]), v === 5 ? st : li, { d: 7, hw: 1.3 });
  // collar
  if (v === 3) R.part(P().rp([22, 32, 27, 1, 75, 1, 80, 32], [3, 6, 6, 3]), li, { d: 13 }); else R.part(P().rp([29, 28, 32, 4, 70, 4, 73, 28], [3, 9, 9, 3]), li, { d: 11 });
  const b = R.part(P().rp(sym(51, [51, 30, 38, 14, 31, 13, 18, 22, 16, 86, 51, 92]), symR([12, 3, 3, 6, 6, 24])), col, { d: 8, ao: 0.35 });
  collar(R, 51, 14, 16, shade(col, 0.12));
  if (v === 0) {
    R.part(P().rp([28, 37, 74, 37, 77, 44, 74, 66, 28, 66, 25, 44], 4), st, { d: 6, hw: 1.3, ao: 0.45 }); word(R, o.mark || '07', 51, 52, 17, C.ink, { a: 0.75, w: 34 }); rivets(R, [30, 40.5, 72, 40.5, 30.5, 62.5, 71.5, 62.5], 1.8);
    pouches(R, 2, 21, 47, 73, 14, col); pouches(R, 2, 55, 81, 73, 14, col); R.line(P().m(6, 24).q(14, 15, 24, 20).m(96, 24).q(88, 15, 78, 20), OUTLINE, 1.2, { a: 0.4 });
  } else if (v === 1) {
    R.part(P().rp([25, 34, 77, 34, 78, 54, 24, 54], 4), st, { d: 5, hw: 1.2, ao: 0.4 }); R.part(P().rr(25, 57, 52, 9, 3).rr(27, 68, 48, 9, 3).rr(29, 79, 44, 9, 3), st, { d: 3, hw: 1.1, ao: 0.4 });
    if (o.mark) mark(R, o.mark, 51, 44, 7, C.bone); straps(R, 51, [59, 70], 14, 9, 6);
  } else if (v === 2) {
    seam(R, (d) => P().m(17, 32 + d).l(85, 32 + d).m(17, 70 + d).l(85, 70 + d).m(18, 60 + d).l(84, 60 + d), b); R.part(P().rp(sym(51, [51, 34, 31, 31, 27, 38, 29, 62, 51, 68]), symR([6, 6, 4, 10, 20])), st, { d: 8, hw: 1.5, ao: 0.5 }); if (o.mark) mark(R, o.mark, 51, 49, 8, C.ink, { a: 0.75 });
    R.part(P().rr(14, 72, 74, 9, 2), '#3a2c22', S); R.part(P().rr(43, 70, 16, 13, 2), C.brass, S); hole(R, P().rr(47, 74, 8, 5, 1)); rivets(R, [32, 36, 70, 36, 33, 60, 69, 60], 1.7); R.line(P().m(5, 50).l(20, 54).m(97, 50).l(82, 54), OUTLINE, 1.2, { a: 0.4 });
  } else if (v === 3) {
    R.part(P().rp([22, 34, 51, 38, 80, 34, 82, 62, 51, 76, 20, 62], [4, 4, 4, 5, 6, 5]), st, { d: 8, hw: 1.4, ao: 0.5 }); R.line(P().m(51, 38).l(51, 75), shade(st, 0.45), 1.4, { a: 0.6 }); R.line(P().m(52.2, 38).l(52.2, 75), OUTLINE, 1, { a: 0.5 });
    rivets(R, [25, 38.5, 77, 38.5, 24, 59, 78, 59, 23, 80, 79, 80, 8, 24, 94, 24], 2); if (o.mark) mark(R, o.mark, 36, 50, 6, C.bone); R.part(P().rr(17, 78, 68, 7, 2), RUB, S);
  } else if (v === 4) {
    const t = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) t.push([22 + x * 14.8, 34 + y * 15.2, 13.4, 13.6, 2.4]); R.part(boxes(t), st, { d: 3.4, hw: 1.2, ao: 0.4 });
    R.line(P().m(39, 37).l(43, 42).l(41, 47).m(68, 66).l(72, 70).l(70, 77), DARK, 1, { a: 0.7 }); R.part(P().rr(17, 81, 68, 6, 2), RUB, S); if (o.mark) mark(R, o.mark, 73, 41, 5, C.ink);
  } else {
    R.tube(P().m(27, 24).l(78, 78), C.leather, 7, { out: false }); R.part(P().rr(17, 73, 68, 8, 2), C.leather, S); R.part(P().rr(44, 71, 14, 12, 2), st, S);
    R.part(P().circ(62, 45, 9.5), st, { d: 3, ao: 0.4 }); mark(R, o.mark || 'helm', 62, 45, 7, C.ink, { a: 0.8 }); R.part(P().rr(24, 56, 17, 11, 2), li, S); rivets(R, [30, 30, 75, 30, 75, 63, 27, 63], 1.7, C.brass);
    R.line(P().m(5, 38).l(21, 40).m(97, 38).l(81, 40), OUTLINE, 1.3, { a: 0.5 });
  }
  wear(R, b, 111 + v, 9);
}};

// ----- many small pieces: lames, scales, riveted cloth, laced ribs --------------------------------
D.ar_band = { w: 84, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v, X = mx(42), col = tintOr(o.tint, ['#7b8584', '#5d8780', '#5b3a34', '#b8ab8c'][v]), c2 = tintOr(o.tint2, ['#4d3524', '#8c6a35', '#bf9343', '#4a4136'][v]);
  R.part(P().rp([28, 4, 56, 4, 54, 28, 30, 28], 5), '#2b2f2c', { d: 2 });
  if (v === 0) {
    R.tube(P().m(23, 26).l(24, 4).m(61, 26).l(60, 4), c2, 9); const s = P(), t = P(); for (let i = 0; i < 6; i++) { const y = 20 + i * 12.4, w = 33 - Math.abs(i - 1) * 1.4 + (i > 4 ? 3 : 0); (i % 2 ? t : s).m(42 - w, y).q(42, y + 5, 42 + w, y).l(42 + w, y + 11.4).q(42, y + 16.4, 42 - w, y + 11.4).z(); }
    R.part(s, col, { d: 4, hw: 1.5, ao: 0.5 }); R.part(t, shade(col, -0.06), { d: 4, hw: 1.5, ao: 0.5 }); R.tube(P().m(22, 22).l(22, 94).m(62, 22).l(62, 94), c2, 4, { out: false });
    const q = []; for (let i = 0; i < 6; i++) q.push(22, 28.6 + i * 12.4, 62, 28.6 + i * 12.4); rivets(R, q, 1.8, C.brass); wear(R, P().rr(8, 20, 68, 76), 5, 14, 0.4); return;
  }
  const b = R.part(torso(42, { nx: 12, sx: 24, nd: 24, ax: 36, bx: v === 3 ? 31 : 35, b: 90, bb: 95 }), col, { d: 8 });
  if (v === 1) {
    const s = P(), l = P(); let k = 0; const st = 10.4;
    for (let y = 22; y < 98; y += 8, k++) for (let x = -4 + (k % 2) * st / 2; x < 90; x += st) { s.m(x + st / 2, y).e(x, y, st / 2, 7.4, 0, Math.PI); l.m(x + st / 2 - 1.4, y + 1).e(x, y - 1.6, st / 2 - 1.4, 7, 0.7, Math.PI - 0.7); }
    R.line(s, DARK, 1.3, { a: 0.75, clip: b }); R.line(l, '#f0f4e6', 0.8, { a: 0.35, clip: b }); R.tube(P().m(30, 4).q(35, 24, 42, 25).q(49, 24, 54, 4), c2, 5, { out: false }); R.part(P().rr(5, 60, 74, 7, 2), c2, S); R.part(P().rr(35, 58, 14, 11, 2), C.steel, S);
    R.part(twoRR(42, 18, 3, 12, 9, 2), c2, S);
  } else if (v === 2) {
    const q = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if (x !== 2.5) q.push(11 + x * 12.4, 34 + y * 10.4); rivets(R, q, 1.9, c2); R.line(P().m(5, 39).l(79, 39).m(5, 49.6).l(79, 49.6).m(5, 60).l(79, 60).m(5, 70.4).l(79, 70.4).m(5, 80.8).l(79, 80.8), OUTLINE, 0.9, { a: 0.35, clip: b });
    R.part(P().rect(38.5, 25, 7, 69), shade(col, -0.2), S); R.part(boxes([[34, 32, 16, 5], [34, 47, 16, 5], [34, 62, 16, 5], [34, 77, 16, 5]]), C.steelD, S); R.tube(P().m(30, 4).q(35, 24, 42, 25).q(49, 24, 54, 4), shade(col, 0.18), 4, { out: false });
  } else {
    const s = P(); for (let i = 0; i < 4; i++) for (const m of [0, 1]) { const x = 10 + i * 7.6, p = [x, 38 - i * 2.4, x + 6, 36 - i * 2.4, x + 7, 89, x + 2, 88]; s.rp(m ? p.map((a, k) => (k % 2 ? a : 84 - a)) : p, 2.6); }
    R.part(s, shade(col, 0.1), { d: 2.6, hw: 1.2, ao: 0.45 }); const l = P(); for (let y = 34; y < 88; y += 8) l.m(37.5, y).l(46.5, y + 6).m(46.5, y).l(37.5, y + 6); R.line(l, C.leather, 1.6, { a: 0.95 }); R.part(twoRR(42, 18, 3, 12, 12, 2), c2, S); R.part(P().rr(5, 58, 28, 6, 2).rr(51, 58, 28, 6, 2), c2, S);
  }
  wear(R, b, 131 + v, 9);
}};

// ----- hard shells: cuirass, motocross, riot, faceted, bolted boiler plate -------------------------
D.ar_shell = { w: 92, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v, X = mx(46), col = tintOr(o.tint, ['#8b9493', '#a6452e', '#394149', '#4c5a5c', '#6b5a4c'][v]), c2 = tintOr(o.tint2, ['#6f4631', '#d8cfb4', '#59656b', '#8fd1c4', '#8b9493'][v]);
  if (v === 0) {
    R.tube(P().m(25, 26).l(28, 3).m(67, 26).l(64, 3), c2, 8); R.part(P().rr(24, 8, 9, 7, 1.5).rr(59, 8, 9, 7, 1.5), C.brass, S); R.part(two(46, [12, 80, 44, 84, 42, 98, 8, 94], 4), shade(col, -0.1), { d: 5 });
    const b = R.part(P().m(46, 28).q(36, 27, 32, 16).l(20, 18).c(21, 32, 14, 38, 8, 40).c(6, 60, 12, 74, 14, 84).q(46, 94, 78, 84).c(80, 74, 86, 60, 84, 40).c(78, 38, 71, 32, 72, 18).l(60, 16).q(56, 27, 46, 28).z(), col, { d: 12, hw: 1.8, ao: 0.4 });
    R.line(P().m(46, 29).l(46, 89), shade(col, 0.6), 1.8, { a: 0.7 }); R.line(P().m(47.8, 29).l(47.8, 89), OUTLINE, 1.2, { a: 0.4 }); R.tube(P().m(32, 17).q(36, 28, 46, 29).q(56, 28, 60, 17), shade(col, 0.15), 3.6, { out: false });
    rivets(R, [24, 22, 68, 22, 12, 44, 80, 44, 17, 81, 75, 81], 1.9, C.brass); if (o.mark) mark(R, o.mark, 63, 50, 8, shade(col, -0.55), { a: 0.7 }); glint(R, P().poly([22, 44, 27, 44, 28, 72, 23, 70]), 0.25, b); wear(R, b, 15, 14, 0.45);
  } else if (v === 1) {
    R.part(two(46, [24, 10, 12, 12, 1, 28, 3, 46, 13, 50, 24, 34], [5, 9, 10, 6, 6, 5]), col, { d: 6, hw: 1.4 }); R.line(P().m(5, 34).l(20, 24).m(6, 41).l(20, 31).m(87, 34).l(72, 24).m(86, 41).l(72, 31), c2, 2.4, { a: 0.9 });
    const u = R.part(P().rp(sym(46, [46, 14, 26, 8, 16, 30, 15, 88, 46, 97]), symR([8, 5, 10, 8, 12])), RUB, { d: 5, ao: 0.35 });
    R.part(P().rp(sym(46, [46, 22, 29, 14, 19, 30, 18, 53, 46, 59]), symR([8, 6, 9, 5, 10])), col, { d: 7, hw: 1.5, ao: 0.45 }); R.part(P().rp([18, 60, 46, 66, 74, 60, 74, 68, 46, 74, 18, 68], 3).rp([19, 71, 46, 77, 73, 71, 72, 79, 46, 85, 20, 79], 3).rp([21, 82, 46, 88, 71, 82, 68, 89, 46, 94, 24, 89], 3), col, { d: 3, hw: 1.2, ao: 0.4 });
    R.part(P().rp([36, 27, 56, 27, 54, 47, 38, 47], 3), c2, S); if (o.mark) mark(R, o.mark, 46, 37, 7, C.ink, { a: 0.8 });
    const g = P(); for (let i = 0; i < 3; i++) g.rr(22 + i * 4.6, 32 + i * 1.2, 2.2, 17, 1.1).rr(67.8 - i * 4.6, 32 + i * 1.2, 2.2, 17, 1.1); R.part(g, DARK, HOLE); straps(R, 46, [66], 8, 12, 7); wear(R, u, 25, 10, 0.35);
  } else if (v === 2) {
    R.part(two(46, [22, 3, 34, 3, 37, 26, 24, 26], 3), RUB, { d: 3 }); const u = R.part(P().rp(sym(46, [46, 18, 24, 16, 10, 34, 11, 86, 46, 96]), symR([0, 5, 8, 6, 16])), RUB, { d: 5 });
    R.part(two(46, [27, 18, 45, 21, 45, 50, 30, 53, 12, 46, 12, 34], [5, 3, 4, 8, 6, 5]), col, { d: 7, hw: 1.5, ao: 0.4 }); R.part(two(46, [15, 54, 30, 57, 45, 54, 45, 65, 16, 65], 3), c2, { d: 3, hw: 1.2, ao: 0.4 }); R.part(two(46, [16, 67, 45, 67, 45, 78, 18, 77], 3), c2, { d: 3, hw: 1.2, ao: 0.4 }); R.part(two(46, [19, 79.5, 45, 80.5, 45, 92, 23, 88], 3), c2, { d: 3, hw: 1.2, ao: 0.4 });
    if (o.mark) word(R, o.mark, 60, 37, 11, C.bone, { w: 20, a: 0.85 }); straps(R, 46, [60, 73], 3, 11, 7); R.fill(P().poly([18, 36, 30, 24, 34, 24, 20, 40]), '#fff', { a: 0.14 }); wear(R, u, 35, 12, 0.35);
  } else if (v === 3) {
    R.part(two(46, [24, 2, 33, 2, 38, 24, 27, 26], 2), RUB, { d: 3 }); R.part(two(46, [4, 50, 18, 46, 20, 82, 7, 78], 3), RUB, { d: 4 }); R.part(two(46, [21, 14, 6, 20, 2, 38, 14, 36], 2), shade(col, -0.05), { d: 5 });
    const b = R.part(P().poly(sym(46, [46, 24, 34, 18, 20, 20, 13, 40, 18, 78, 34, 90, 46, 86])), col, { d: 0, hw: 1.3, ao: 0.4 });
    R.fill(P().poly([34, 18, 46, 24, 46, 52, 13, 40, 20, 20]), shade(col, 0.16), { clip: b }); R.fill(P().poly([58, 18, 46, 24, 46, 52, 79, 40, 72, 20]), shade(col, -0.12), { clip: b }); R.fill(P().poly([46, 52, 79, 40, 74, 78, 58, 90, 46, 86]), shade(col, -0.34), { clip: b });
    R.line(P().m(13, 40).l(46, 52).l(79, 40).m(46, 24).l(46, 86).m(18, 78).l(46, 52).l(74, 78), OUTLINE, 1.2, { a: 0.6, clip: b }); R.line(P().m(15, 42.5).l(46, 54).l(77, 42.5), c2, 1.6, { a: 0.8, clip: b }); if (o.mark) mark(R, o.mark, 31, 32, 5, C.bone, { a: 0.8 }); rivets(R, [21, 24, 71, 24, 21, 75, 71, 75], 1.6); wear(R, b, 45, 12, 0.4);
  } else {
    R.tube(P().m(26, 26).l(27, 3).m(66, 26).l(65, 3), C.leather, 8); R.part(P().rr(2, 44, 88, 8, 2).rr(2, 68, 88, 8, 2), C.leather, S);
    const b = R.part(P().rp(sym(46, [46, 26, 34, 18, 20, 18, 9, 36, 9, 82, 20, 94, 46, 94]), symR([8, 5, 6, 8, 8, 8, 0])), shade(col, -0.1), { d: 7, hw: 1.5, ao: 0.4 }); R.part(P().rp(sym(46, [46, 34, 33, 26, 24, 27, 17, 40, 17, 78, 24, 86, 46, 86]), symR([8, 4, 4, 5, 5, 5, 0])), col, { d: 9, hw: 1.4, ao: 0.4 });
    rivets(R, [25, 22.5, 67, 22.5, 14, 34, 78, 34, 12.7, 48, 79.3, 48, 12.7, 62, 79.3, 62, 12.7, 76, 79.3, 76, 19, 89, 73, 89, 32, 90, 60, 90, 46, 90], 2.1, c2); R.part(P().circ(46, 57, 13), c2, { d: 4, ao: 0.4 }); R.part(P().circ(46, 57, 8.6), '#2c3a3a', HOLE); if (o.mark) mark(R, o.mark, 46, 57, 6.4, '#c9a13a'); else glint(R, P().ell(42, 53, 3, 1.6, false, -0.7), 0.4);
    R.fill(P().ell(26, 80, 9, 4).ell(66, 34, 7, 4), C.rust, { a: 0.5, clip: b }); wear(R, b, 55, 14, 0.4);
  }
}};

// ----- whole suits: canvas diver, drysuit, bomb suit, bomb suit with segments, furnace suit, frame ------
D.ar_suit = { w: 98, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(49), col = tintOr(o.tint, ['#a08f68', '#30383c', '#59624a', '#6e6a58', '#a9b0ae', '#3c4448'][v]), c2 = tintOr(o.tint2, ['#b8693f', '#c79a35', '#3d4636', '#2f3636', '#c9762f', '#8b9493'][v]), hv = v === 2 || v === 3;
  R.part(two(49, hv ? [15, 62, 48, 66, 47, 99, 17, 98] : [22, 66, 48, 68, 46, 99, 21, 99], 4), shade(col, -0.08), { d: 6 });
  const a = R.part(two(49, hv ? [28, 14, 10, 18, 0, 40, 2, 72, 18, 75, 26, 48] : [30, 18, 14, 22, 5, 42, 3, 70, 16, 73, 27, 46], [4, 10, 8, 5, 5, 2]), shade(col, -0.02), { d: 6 });
  if (hv) R.part(P().rp([21, 34, 22, 5, 34, 0, 64, 0, 76, 5, 77, 34], [4, 7, 5, 5, 7, 4]), shade(col, 0.08), { d: 14 }); else if (v === 4) R.part(P().rp([32, 26, 34, 5, 64, 5, 66, 26], 5), shade(col, -0.35), { d: 5 });
  const b = R.part(P().rp(sym(49, hv ? [49, 34, 37, 20, 27, 14, 15, 26, 15, 78, 49, 82] : [49, 28, 39, 16, 30, 16, 21, 28, 22, 74, 49, 78]), symR([10, 4, 5, 8, 5, 20])), col, { d: 8, ao: 0.35 });
  if (v === 0) {
    R.part(P().ell(49, 27, 27, 14), c2, { d: 7, hw: 1.6, ao: 0.45 }); R.part(P().ell(49, 20, 16, 9), shade(c2, 0.15), { d: 3, hw: 1.2 }); R.fill(P().ell(49, 19.5, 12, 6.4), DARK, { a: 0.85 }); rivets(R, [25.5, 26, 72.5, 26, 32, 34.5, 66, 34.5, 43, 38, 55, 38], 2.1, C.brass);
    R.part(two(49, [27, 46, 46, 48, 44, 64, 30, 63], 4), '#6d7573', M); R.tube(P().m(36, 48).l(38, 38).m(62, 48).l(60, 38), C.leather, 2.6, { out: false }); R.part(P().rr(20, 69, 58, 8, 2), C.leather, S); R.part(two(49, [3, 64, 17, 67, 16, 74, 2, 71], 2), RUB, S); if (o.mark) mark(R, o.mark, 36, 56, 5, C.bone);
  } else if (v === 1) {
    R.part(P().ell(49, 19, 17, 9), C.steel, { d: 4, hw: 1.4, ao: 0.4 }); R.fill(P().ell(49, 18.5, 12.5, 6), DARK, { a: 0.85 }); R.part(P().rr(19, 66, 60, 9, 2), c2, S); R.part(row(4, 22, 76, 4, 63, 15, 2), '#6d7573', { d: 3, ao: 0.4 });
    R.part(P().circ(38, 44, 6.5), C.steelL, { d: 3, ao: 0.4 }); R.fill(P().circ(38, 44, 2.4), c2); R.tube(P().m(38, 50).q(38, 60, 58, 56).q(74, 52, 70, 34), '#1f2526', 4.4, { out: false }); R.line(P().m(24, 82).l(24, 98).m(74, 82).l(74, 98).m(11, 34).l(8, 68).m(87, 34).l(90, 68), c2, 2.4, { a: 0.9 }); glint(R, P().poly([25, 32, 28, 30, 27, 60, 24, 60]), 0.15, b);
  } else if (hv) {
    R.tube(P().m(31, 6).q(33, 31, 49, 32).q(65, 31, 67, 6), shade(col, 0.14), 6);
    R.part(P().rp([25, 38, 73, 38, 76, 46, 72, 70, 26, 70, 22, 46], 5), v === 3 ? c2 : shade(col, 0.06), { d: 7, hw: 1.3, ao: 0.45 });
    if (v === 2) { R.line(P().m(3, 42).l(24, 44).m(2, 52).l(22, 54).m(3, 62).l(19, 64).m(95, 42).l(74, 44).m(96, 52).l(76, 54).m(95, 62).l(79, 64), OUTLINE, 1.6, { a: 0.5, clip: a }); R.part(P().rr(32, 45, 34, 13, 2), c2, S); if (o.mark) word(R, o.mark, 49, 51.5, 10, C.bone, { w: 30, a: 0.85 }); R.part(P().rr(16, 73, 66, 7, 2), RUB, S); R.part(two(49, [19, 82, 45, 83, 44, 95, 21, 94], 3), shade(col, 0.05), M); }
    else { R.part(two(49, [2, 40, 23, 42, 21, 52, 1, 50], 3), c2, M); R.part(two(49, [1, 54, 20, 56, 18, 67, 2, 65], 3), c2, M); R.part(two(49, [16, 77, 46, 79, 46, 86, 17, 85], 3), c2, S); R.part(two(49, [17, 88, 46, 89, 45, 97, 18, 96], 3), c2, S); R.line(P().m(49, 39).l(49, 69), OUTLINE, 1.2, { a: 0.5 }); if (o.mark) mark(R, o.mark, 36, 53, 6.4, C.bone, { a: 0.85 }); R.tube(P().m(64, 60).q(76, 66, 70, 80).q(66, 90, 78, 92), '#1f2526', 3.6, { out: false }); }
  } else if (v === 4) {
    const w = P(); for (let i = 0; i < 26; i++) { const x = 6 + hash(i) * 84, y = 22 + hash(i + 50) * 74; w.m(x, y).l(x + 6 * hash(i + 9), y + 5).l(x + 9, y + 2 + 6 * hash(i + 3)); } R.line(w, '#ffffff', 1, { a: 0.4, clip: b }); R.line(w, OUTLINE, 0.8, { a: 0.3, clip: a });
    R.part(P().rect(45, 27, 8, 50), c2, S); rivets(R, [49, 33, 49, 45, 49, 57, 49, 69], 1.8); R.part(two(49, [4, 62, 17, 65, 16, 74, 3, 71], 2), c2, S); R.part(two(49, [21, 92, 47, 93, 46, 99, 21, 99], 2), c2, S); R.part(P().rr(27, 40, 14, 12, 2), shade(col, 0.1), S); if (o.mark) mark(R, o.mark, 34, 46, 4.6, C.rust);
    R.tube(P().m(36, 18).q(40, 27, 49, 27).q(58, 27, 62, 18), c2, 4.4, { out: false }); glint(R, P().poly([58, 32, 63, 30, 62, 66, 57, 66]).poly([27, 80, 31, 80, 30, 96, 26, 96]), 0.35);
  } else {
    R.tube(P().m(12, 26).l(8, 46).l(10, 68).m(86, 26).l(90, 46).l(88, 68).m(28, 72).l(26, 86).l(28, 97).m(70, 72).l(72, 86).l(70, 97), c2, 4); R.part(P().rp([28, 24, 70, 24, 75, 34, 68, 54, 30, 54, 23, 34], 4), c2, { d: 6, hw: 1.4, ao: 0.45 }); R.part(P().rr(30, 57, 38, 8, 2).rr(32, 67, 34, 8, 2), shade(c2, -0.15), S);
    rivets(R, [12, 26, 86, 26, 8, 46, 90, 46, 26, 86, 72, 86, 28, 71, 70, 71], 3, C.steelD); R.part(P().rr(41, 31, 16, 12, 2), '#1b2322', HOLE); R.fill(P().rr(43.5, 34, 11, 1.8, 0.9).rr(43.5, 38, 7, 1.8, 0.9), TEAL, { a: 0.8 }); if (o.mark) mark(R, o.mark, 49, 48.5, 4.4, C.ink, { a: 0.75 });
  }
  wear(R, b, 151 + v, 8);
}};

// ----- light modern ones: slim plate, wrapped pair, crossed harness, mesh with lights, woven carbon -------
D.ar_light = { w: 84, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v, X = mx(42), col = tintOr(o.tint, ['#a9a692', '#4a6470', '#5d6552', '#2f3a3e', '#2b2f31'][v]), c2 = tintOr(o.tint2, ['#30373a', '#c3bda8', '#30373a', '#8fd1c4', '#b08d4a'][v]);
  if (v === 2) {
    R.tube(P().m(23, 6).l(42, 48).l(61, 6).m(8, 82).l(42, 48).l(76, 82), c2, 9); R.part(P().rr(4, 76, 76, 10, 3), c2, { d: 3 }); const b = R.part(P().rp(sym(42, [42, 25, 29, 24, 20, 36, 21, 58, 42, 70]), symR([0, 6, 8, 10, 14])), col, { d: 8, hw: 1.6, ao: 0.5 });
    R.part(P().rp(sym(42, [42, 33, 32, 32, 28, 39, 29, 54, 42, 61]), symR([0, 4, 5, 6, 8])), shade(col, 0.1), { d: 3, hw: 1 }); if (o.mark) mark(R, o.mark, 42, 46, 7, C.ink, { a: 0.75 }); R.part(P().rr(33, 73, 18, 16, 3), C.steelD, M); R.part(boxes([[22, 14, 9, 6], [53, 14, 9, 6], [12, 75, 6, 12], [66, 75, 6, 12]]), C.steelD, S); hole(R, P().rr(38, 78, 8, 6, 2)); wear(R, b, 65, 8); return;
  }
  R.part(two(42, v === 1 ? [18, 3, 29, 3, 33, 24, 20, 26] : [21, 2, 29, 2, 32, 24, 23, 24], 3), v === 3 ? '#454f52' : c2 === '#c3bda8' || v === 4 ? '#30373a' : c2, { d: 3 }); R.part(two(42, [3, 48, 18, 44, 18, 78, 5, 74], 4), '#30373a', { d: 4 });
  if (v === 0) {
    const b = R.part(P().m(42, 19).c(34, 19, 30, 16, 26, 17).c(16, 24, 12, 36, 12, 48).c(12, 72, 18, 88, 42, 95).c(66, 88, 72, 72, 72, 48).c(72, 36, 68, 24, 58, 17).c(54, 16, 50, 19, 42, 19).z(), col, { d: 11, hw: 1.7, ao: 0.4 });
    R.line(P().m(14, 58).q(42, 66, 70, 58), OUTLINE, 1.3, { a: 0.45, clip: b }); R.line(P().m(14, 59.6).q(42, 67.6, 70, 59.6), '#fff', 0.9, { a: 0.3, clip: b }); R.part(P().rr(34, 71, 16, 9, 4.5), c2, S); R.fill(P().circ(42, 75.5, 2), TEAL); glint(R, P().m(20, 32).q(17, 44, 18, 56).l(22, 57).q(21, 44, 25, 31).z(), 0.35, b); if (o.mark) mark(R, o.mark, 55, 38, 6, C.ink, { a: 0.6 }); rivets(R, [25, 23, 59, 23], 1.8, c2); straps(R, 42, [55], 5, 9, 9, '#4a5356'); wear(R, b, 61, 7);
  } else if (v === 1) {
    R.part(P().rp([30, 18, 68, 18, 73, 34, 72, 74, 50, 90, 30, 70], [6, 8, 8, 10, 10, 6]), shade(col, -0.12), { d: 7, hw: 1.3, ao: 0.35 }); const b = R.part(P().m(16, 20).l(34, 17).c(50, 26, 62, 38, 66, 54).c(62, 72, 46, 88, 24, 92).c(14, 84, 11, 66, 11, 40).z(), col, { d: 10, hw: 1.7, ao: 0.5 });
    R.line(P().m(34, 22).c(48, 30, 58, 41, 61, 54).c(57, 69, 43, 83, 26, 87), c2, 2, { a: 0.8 }); R.part(boxes([[60, 46, 12, 6], [58, 58, 13, 6], [51, 70, 14, 6]]), '#30373a', S); if (o.mark) mark(R, o.mark, 28, 42, 7.4, c2); R.line(P().m(14, 64).q(34, 66, 60, 58), OUTLINE, 1.1, { a: 0.4, clip: b }); wear(R, b, 63, 8);
  } else if (v === 3) {
    const b = R.part(torso(42, { nx: 11, sx: 21, top: 12, nd: 26, ax: 30, ay: 34, bx: 29, b: 84, bb: 92, r: [8, 4, 4, 12, 10, 30] }), col, { d: 7, ao: 0.4 }); const n = P(); for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) n.circ(17 + x * 7.2 + (y % 2) * 3.4, 62 + y * 4.6, 1.3); R.fill(n, DARK, { a: 0.8, clip: b });
    R.part(two(42, [21, 28, 40, 32, 40, 52, 28, 56, 16, 48, 15, 37], 5), shade(col, 0.16), { d: 6, hw: 1.3, ao: 0.45 }); R.part(P().rr(38.5, 57, 7, 30, 3), shade(col, 0.16), S); R.line(P().m(18, 47).l(28, 53).l(39, 50).m(66, 47).l(56, 53).l(45, 50).m(42, 61).l(42, 83), c2, 1.6, { a: 0.9 }); straps(R, 42, [60], 5, 10, 8, '#4a5356'); if (o.mark) mark(R, o.mark, 28, 41, 4.6, c2);
  } else {
    const b = R.part(torso(42, { nx: 13, sx: 23, top: 12, nd: 28, ax: 32, ay: 36, bx: 28, b: 82, bb: 95, r: [10, 4, 5, 10, 8, 14] }), col, { d: 9, hw: 1.5, ao: 0.4, tex: (ctx, R2, p, sh) => { const s = Math.max(2.6, R2.u * 2); ctx.fillStyle = p.hi; ctx.globalAlpha = 0.2; for (let y = sh.y0, i = 0; y < sh.y1; y += s, i++) for (let x = sh.x0 - (i % 2) * s; x < sh.x1; x += 2 * s) ctx.fillRect(x, y, s, s); } });
    R.line(P().rp(sym(42, [42, 33, 31, 20, 22, 20, 14, 39, 18, 79, 42, 90]), symR([9, 3, 4, 8, 7, 12])), c2, 1.8, { a: 0.95 }); R.line(P().m(15, 56).l(30, 62).l(54, 62).l(69, 56), c2, 1.6, { a: 0.95, clip: b }); R.part(P().rp([42, 38, 51, 44, 49, 54, 42, 58, 35, 54, 33, 44], 2), c2, M); mark(R, o.mark || 'wave', 42, 48, 5.4, C.ink, { a: 0.85 }); glint(R, P().poly([20, 38, 26, 30, 30, 32, 24, 56, 21, 56]), 0.2, b); straps(R, 42, [58], 5, 10, 8, '#4a5356');
  }
}};

// ===== helmets, brow to the right ============================================================
const strap = (R, x0 = 40, x1 = 66, y = 50, low = 80, col = '#2b302c') => { R.tube(P().m(x0, y).q(x0 + 2, low, (x0 + x1) / 2 + 2, low).q(x1 + 2, low, x1, y), col, 3.4); R.part(P().rr((x0 + x1) / 2 - 2, low - 4.5, 9, 7, 2), C.steelD, S); };

// ----- hard hats: peak and ribs, full brim, ear cups, lamp, steel strips, neck cloth ----------------
D.ar_hard = { w: 100, h: 80, v: 6, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#c79a35', '#cfc8b0', '#b9552c', '#4d6a7c', '#8a7c4a', '#5f7a55'][v]), c2 = tintOr(o.tint2, ['#30373a', '#7a5a3a', '#2f3636', '#30373a', '#8b9493', '#a7987a'][v]);
  if (v === 5) { R.part(P().m(10, 50).c(4, 60, 3, 72, 8, 79).c(22, 75, 40, 74, 55, 78).l(60, 52).z(), c2, { d: 7 }); R.line(P().m(20, 56).l(17, 75).m(33, 56).l(32, 73).m(46, 56).l(46, 74), OUTLINE, 1.1, { a: 0.4 }); }
  else if (v !== 2) strap(R, 38, 64, 48, v === 1 ? 78 : 76);
  if (v === 1) R.part(P().ell(50, 53, 48, 13, false, 0.03), shade(col, -0.06), { d: 5, hw: 1.4 });
  const c = R.part(P().m(12, 57).c(8, 25, 28, 7, 51, 7).c(76, 7, 90, 26, 89, 54).q(52, 62, 12, 57).z(), col, { d: 11, hw: 1.8 });
  if (v !== 1) { R.part(P().m(58, 54).q(80, 49, 95, 55).q(101, 60, 97, 64).q(80, 60, 58, 62).z(), shade(col, 0.04), { d: 3, hw: 1.2, ao: 0.4 }); R.line(P().m(12, 53).q(40, 60, 60, 56), OUTLINE, 1.2, { a: 0.45, clip: c }); }
  R.part(P().m(34, 12).c(44, 3, 62, 3, 71, 13).c(74, 26, 75, 38, 74, 50).l(66, 51).c(66, 36, 64, 22, 58, 15).c(48, 13, 42, 14, 34, 12).z(), shade(col, 0.1), { d: 3, hw: 1.2, out: false });
  if (v === 0 || v === 3) seam(R, (d) => P().m(24, 53 + d).c(24, 36, 30, 22, 40, 15), c, 1.4);
  if (v === 0) { if (o.mark) mark(R, o.mark, 47, 37, 8, c2); R.fill(P().ell(22, 45, 4, 6), C.rust, { a: 0.25, clip: c }); }
  if (v === 1) { R.part(P().m(12, 47).q(50, 58, 89, 45).l(89, 53).q(50, 65, 12, 55).z(), c2, S); if (o.mark) mark(R, o.mark, 49, 34, 8, c2); }
  if (v === 2) { R.tube(P().m(33, 40).l(36, 60), C.steelD, 4); R.part(P().rr(22, 46, 27, 33, 11), c2, { d: 6, hw: 1.4, ao: 0.45 }); R.part(P().rr(27, 52, 17, 21, 7), shade(col, -0.05), S); if (o.mark) mark(R, o.mark, 35.5, 62.5, 5, C.bone); }
  if (v === 3) { R.part(P().m(11, 40).q(50, 48, 90, 38).l(90, 45).q(50, 56, 11, 47).z(), c2, S); R.part(P().rr(68, 31, 20, 19, 6), '#3a4244', { d: 4, ao: 0.4 }); R.part(P().ell(86, 40, 6.5, 8.5), '#e6d79a', { d: 2, hw: 1 }); R.part(P().rr(14, 37, 15, 12, 2), '#3a4244', S); glint(R, P().ell(84.5, 37, 2, 2.6), 0.6); R.glow(92, 40, 22, '#f0dfa0', 0.35); }
  if (v === 4) { R.part(P().m(17, 46).c(18, 28, 30, 17, 44, 14).l(48, 22).c(36, 26, 28, 34, 27, 48).z(), c2, { d: 3, ao: 0.4 }); R.part(P().rp([50, 27, 66, 25, 70, 46, 52, 48], 2), c2, { d: 4, ao: 0.4 }); rivets(R, [22, 43, 31, 27, 43, 18.5, 53, 30, 64, 28.5, 55, 45, 67, 43], 1.7); }
  if (v === 5) { R.part(P().rr(30, 28, 22, 16, 2), C.bone, S); if (o.mark) mark(R, o.mark, 41, 36, 6, '#3c5a48'); hole(R, P().rr(22, 45, 6, 2.4, 1).rr(22, 49, 6, 2.4, 1), 0.7); }
  glint(R, P().m(24, 26).q(31, 14, 42, 11).l(43, 14).q(33, 18, 28, 29).z(), 0.35, c); wear(R, c, 171 + v, 9, 0.35);
}};

// ----- caps and hoods with something hard inside: sou'wester, knit cap, engineer, leather, fur flaps, disaster hood -----
D.ar_hat = { w: 100, h: 84, v: 6, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#c08a2e', '#37475a', '#3f4d55', '#6f4631', '#5d6148', '#a3aaa8'][v]), c2 = tintOr(o.tint2, ['#7a5a2a', '#8b9493', '#23292a', '#a98c5a', '#a28a66', '#b9552c'][v]);
  let c;
  if (v === 0) {
    R.tube(P().m(44, 56).q(48, 82, 62, 78), shade(c2, -0.2), 3); R.part(P().m(24, 46).c(10, 54, 2, 68, 1, 78).c(22, 72, 40, 66, 60, 64).c(76, 62, 90, 66, 99, 62).c(94, 52, 84, 46, 76, 44).z(), shade(col, -0.05), { d: 6, hw: 1.5 });
    c = R.part(P().m(22, 52).c(18, 24, 32, 7, 50, 7).c(70, 7, 82, 22, 82, 50).q(52, 60, 22, 52).z(), col, { d: 10, hw: 1.7, ao: 0.4 }); seam(R, (d) => P().m(50 + d, 8).q(36, 26, 36, 54).m(50 + d, 8).q(64, 24, 66, 54), c, 1.3); R.line(P().m(8, 72).q(40, 60, 92, 62), OUTLINE, 1, { a: 0.35 }); R.line(P().m(23, 48).q(52, 56, 82, 46), c2, 2.4, { a: 0.8, clip: c });
    glint(R, P().m(28, 26).q(33, 15, 42, 12).l(43, 16).q(35, 20, 32, 30).z(), 0.35, c);
  } else if (v === 1) {
    c = R.part(P().m(14, 60).c(10, 26, 28, 7, 51, 7).c(76, 7, 90, 26, 88, 58).z(), col, { d: 10 }); const k = P(); for (let i = 0; i < 9; i++) { const x = 16 + i * 9; k.m(51 + (x - 51) * 0.25, 8).q(x + (x - 51) * 0.06, 26, x, 60); } R.line(k, OUTLINE, 1.5, { a: 0.4, clip: c }); R.line(P().m(13, 55).q(50, 61, 88, 53), c2, 3.4, { a: 0.95 });
    const r = R.part(P().m(9, 56).q(50, 64, 92, 54).c(95, 62, 94, 70, 92, 76).q(50, 84, 11, 78).c(8, 70, 8, 62, 9, 56).z(), shade(col, 0.1), { d: 6, ao: 0.4 }); const q = P(); for (let i = 0; i < 14; i++) q.m(13 + i * 6, 58).l(13 + i * 6, 82); R.line(q, OUTLINE, 1.3, { a: 0.35, clip: r }); R.part(P().rr(60, 62, 14, 11, 1.5), c2, S); if (o.mark) mark(R, o.mark, 67, 67.5, 4.4, C.ink);
  } else if (v === 2) {
    c = R.part(P().m(8, 40).c(6, 18, 30, 8, 52, 8).c(76, 8, 96, 16, 93, 36).c(92, 46, 78, 48, 74, 52).l(22, 54).c(16, 50, 9, 48, 8, 40).z(), col, { d: 9 }); R.line(P().m(9, 38).q(50, 46, 92, 34), OUTLINE, 1.2, { a: 0.4, clip: c }); R.part(P().m(20, 48).q(50, 54, 82, 44).l(83, 58).q(50, 68, 21, 62).z(), c2, { d: 4, ao: 0.4 });
    R.part(P().m(46, 62).q(66, 56, 83, 55).c(94, 58, 99, 66, 96, 71).q(76, 66, 50, 71).z(), '#1d2323', { d: 4, hw: 1.6, ao: 0.4 }); R.part(P().circ(66, 47, 7), C.brass, S); mark(R, o.mark || 'anchor', 66, 47, 5, C.ink); R.tube(P().m(46, 64).q(64, 57, 83, 56), C.brass, 2, { out: false });
  } else if (v === 3) {
    R.part(P().m(22, 44).l(20, 72).q(28, 84, 40, 78).l(50, 48).z(), shade(col, -0.05), { d: 6 }); c = R.part(P().m(11, 56).c(8, 24, 28, 7, 51, 7).c(76, 7, 90, 26, 88, 50).q(74, 46, 62, 48).l(50, 62).q(30, 62, 11, 56).z(), col, { d: 10, hw: 1.5 });
    R.tube(P().m(18, 47).c(20, 28, 32, 16, 50, 14).m(28, 52).c(30, 36, 40, 26, 56, 24).m(41, 55).c(43, 44, 50, 36, 66, 34), shade(col, 0.12), 6.5, { out: false }); R.part(P().circ(33, 65, 8), RUB, S); hole(R, dots([31, 63, 35, 63, 33, 67], 1.3)); R.tube(P().m(38, 76).q(52, 86, 62, 78), c2, 3.4); R.part(P().rr(54, 40, 34, 7, 3), '#30373a', S);
  } else if (v === 4) {
    R.part(P().m(14, 36).l(10, 70).q(20, 84, 36, 80).l(46, 46).z(), c2, { d: 7 }); c = R.part(P().m(13, 48).c(10, 24, 28, 7, 51, 7).c(74, 7, 88, 22, 88, 44).q(50, 56, 13, 48).z(), col, { d: 9 }); seam(R, (d) => P().m(51 + d, 8).q(40, 24, 40, 50), c);
    const f = R.part(P().sm([46, 34, 60, 24, 86, 22, 96, 32, 95, 48, 82, 54, 58, 58, 46, 52]), c2, { d: 6, ao: 0.45 }); const h = P(); for (const [i0, x, y, w, hh] of [[0, 48, 28, 44, 24], [30, 12, 42, 28, 36]]) for (let i = 0; i < 22; i++) { const a = x + hash(i0 + i) * w, b = y + hash(i0 + i + 60) * hh; h.m(a, b).l(a + 2, b + 4); } R.line(h, OUTLINE, 1.2, { a: 0.4 }); R.line(h, '#f8f1e0', 0.7, { a: 0.0 });
    R.part(P().rp([64, 30, 80, 29, 80, 44, 72, 49, 64, 45], 2), C.steel, { d: 3, ao: 0.4 }); if (o.mark) mark(R, o.mark, 72, 38, 5, C.ink); R.tube(P().m(28, 80).l(30, 83), C.leather, 3);
  } else {
    c = R.part(P().m(16, 82).c(4, 60, 8, 14, 46, 6).c(74, 2, 92, 20, 92, 42).c(92, 58, 86, 70, 80, 82).z(), col, { d: 10, hw: 1.6 }); R.part(P().m(52, 78).c(40, 60, 44, 28, 66, 24).c(84, 24, 88, 42, 84, 58).c(82, 68, 78, 74, 74, 78).z(), c2, { d: 4, ao: 0.35 }); R.fill(P().m(56, 76).c(47, 60, 50, 34, 67, 30).c(80, 30, 83, 44, 80, 57).c(78, 66, 75, 72, 71, 76).z(), '#1a2020', { a: 0.95 });
    seam(R, (d) => P().m(10, 60 + d).q(26, 62, 42, 58).m(12, 40 + d).q(28, 42, 44, 40).m(24, 20 + d).q(38, 26, 54, 24).m(30, 12).q(24, 44, 34, 82), c, 1.2); glint(R, P().m(16, 38).q(22, 20, 38, 13).l(40, 17).q(27, 24, 21, 40).z(), 0.4, c); R.part(P().rr(18, 64, 16, 11, 1.5), C.bone, S); if (o.mark) word(R, o.mark, 26, 69.5, 7.5, C.ink, { w: 14 }); R.part(P().rr(52, 73, 26, 8, 3), shade(col, -0.2), S);
  }
  wear(R, c, 181 + v, 7);
}};

// ----- riders: bowl with goggles, open with bubble, full face, off-road, flip-up ---------------------
D.ar_moto = { w: 100, h: 92, v: 5, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#2f3538', '#b8ae92', '#8e3f2f', '#3f6a74', '#59636a'][v]), c2 = tintOr(o.tint2, ['#6f4631', '#9a4a2e', '#d8cfb4', '#c9762f', '#c79a35'][v]);
  let c;
  if (v === 0) {
    R.part(P().m(18, 48).l(20, 74).q(30, 88, 44, 80).l(56, 50).z(), c2, { d: 6 }); R.tube(P().m(40, 80).q(54, 92, 66, 82), shade(c2, -0.2), 3.4); c = R.part(P().m(10, 52).c(8, 22, 28, 6, 51, 6).c(76, 6, 92, 24, 90, 50).q(50, 60, 10, 52).z(), col, { d: 11, hw: 1.9 }); R.line(P().m(10, 47).q(50, 56, 90, 45), c2, 3, { a: 0.9, clip: c });
    R.tube(P().m(10, 38).q(38, 42, 60, 34), '#23292a', 6, { out: false }); R.part(P().ell(66, 34, 12, 11).ell(88, 32, 8, 10), C.brass, { d: 4, ao: 0.4 }); R.part(P().ell(67, 34, 8.4, 7.6).ell(88.5, 32, 5, 7), '#55726e', HOLE); glint(R, P().ell(64, 31, 2.6, 1.8, false, -0.6).ell(87, 29, 1.6, 1.6), 0.6); if (o.mark) mark(R, o.mark, 34, 22, 6, c2);
  } else if (v === 1) {
    c = R.part(P().m(10, 62).c(4, 26, 26, 5, 51, 5).c(74, 5, 88, 18, 90, 34).l(62, 36).c(54, 46, 54, 62, 58, 80).c(44, 88, 22, 82, 10, 62).z(), col, { d: 11, hw: 1.9 }); R.line(P().m(30, 8).q(20, 40, 28, 84).m(38, 6).q(29, 40, 37, 84), c2, 3, { a: 0.9, clip: c }); const g = R.part(P().m(60, 30).c(80, 24, 96, 32, 98, 48).c(98, 64, 88, 76, 64, 78).c(56, 62, 56, 44, 60, 30).z(), '#8fa8a4', { alpha: 0.62, d: 6, hw: 1.5 }); glint(R, P().m(88, 38).q(95, 50, 88, 68).l(84, 68).q(90, 50, 84, 36).z(), 0.4, g);
    R.part(P().circ(58, 35, 4).circ(50, 13, 2.2).circ(70, 14, 2.2), C.steelL, S); R.tube(P().m(46, 82).q(58, 92, 70, 84), RUB, 3); if (o.mark) mark(R, o.mark, 20, 44, 6, c2);
  } else {
    const off = v === 3;
    c = R.part(off ? P().m(8, 60).c(4, 28, 26, 12, 50, 12).c(70, 12, 84, 20, 88, 36).l(64, 40).l(62, 58).l(96, 64).c(98, 74, 92, 80, 84, 82).l(40, 88).c(20, 88, 11, 76, 8, 60).z() : P().m(8, 58).c(3, 24, 26, 4, 51, 4).c(78, 4, 92, 22, 94, 42).c(97, 60, 95, 74, 88, 82).q(70, 90, 40, 88).c(20, 88, 11, 74, 8, 58).z(), col, { d: 11, hw: 1.9 });
    if (off) {
      R.part(P().m(64, 39).l(91, 37).l(93, 63).l(62, 59).z(), '#22292a', { d: 3 }); R.part(P().rp([66, 42, 92, 40, 93, 57, 66, 56], 4), '#c79a4a', HOLE); glint(R, P().poly([72, 43, 78, 43, 73, 55, 68, 55]), 0.4); R.tube(P().m(12, 50).l(64, 49), '#22292a', 6, { out: false }); R.part(P().rp([44, 14, 72, 7, 99, 12, 97, 18, 74, 22, 52, 28], 3), c2, { d: 4, hw: 1.4, ao: 0.4 });
      hole(R, P().rr(78, 68, 3, 10, 1.5).rr(83, 68, 3, 9, 1.5).rr(88, 68, 3, 8, 1.5)); R.fill(P().poly([10, 66, 40, 62, 58, 72, 48, 80, 18, 80]), c2, { a: 0.85, clip: c }); if (o.mark) word(R, o.mark, 34, 71.5, 12, C.ink, { w: 22 });
    } else {
      R.fill(P().m(8, 62).q(34, 58, 52, 66).l(94, 72).l(90, 78).l(48, 74).q(30, 68, 9, 72).z(), c2, { a: 0.9, clip: c }); const up = v === 4;
      const g = R.part(up ? P().m(44, 20).c(58, 6, 84, 8, 97, 24).l(96, 38).c(82, 28, 62, 28, 48, 36).z() : P().m(47, 32).q(70, 26, 92, 32).c(96, 42, 97, 52, 96, 60).q(74, 62, 52, 58).c(46, 50, 45, 40, 47, 32).z(), up ? '#5a5240' : '#33403f', { d: 5, hw: 1.6, ao: 0.4, hl: 0.9 }); glint(R, up ? P().poly([62, 13, 70, 13, 64, 27, 57, 28]) : P().poly([60, 31, 72, 30, 63, 59, 54, 58]), 0.22, g);
      if (up) { R.fill(P().m(52, 40).q(74, 32, 94, 42).l(95, 58).q(74, 62, 54, 58).z(), '#161c1c', { a: 0.95 }); R.line(P().m(54, 60).q(74, 65, 96, 60), OUTLINE, 1.6, { a: 0.7 }); }
      R.part(P().circ(45, up ? 32 : 44, 5), shade(col, -0.2), S); hole(R, P().rr(76, 74, 14, 2.6, 1.3).rr(77, 79, 11, 2.4, 1.2)); if (o.mark) mark(R, o.mark, 28, 36, 8, c2);
    }
  }
  glint(R, P().m(17, v === 3 ? 32 : 26).q(26, v === 3 ? 20 : 14, 40, v === 3 ? 17 : 11).l(41, v === 3 ? 20 : 14).q(28, 20, 21, 32).z(), 0.3, c); wear(R, c, 191 + v, 10, 0.4);
}};

// ----- steel pots: plain, wide brim, net, flared, fire brigade, cloth cover ------------------------------
D.ar_pot = { w: 100, h: 86, v: 6, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#5e6545', '#6d6a54', '#4d5848', '#4b5a5d', '#8e3f2f', '#8c7655'][v]), c2 = tintOr(o.tint2, ['#6f4631', '#6f4631', '#a98c5a', '#30373a', '#c79a35', '#46503a'][v]);
  if (v === 4) R.part(P().m(12, 50).c(4, 60, 2, 74, 6, 85).q(28, 78, 50, 82).l(56, 54).z(), shade('#4a443a', 0.02), { d: 7 }); else strap(R, 38, 64, 48, 82, v < 2 ? c2 : '#2b302c');
  let c;
  if (v === 1) { R.part(P().ell(50, 53, 49, 14, false, 0.04), shade(col, -0.05), { d: 6, hw: 1.7 }); c = R.part(P().m(20, 50).c(20, 24, 32, 11, 51, 11).c(70, 11, 82, 24, 82, 48).q(50, 60, 20, 50).z(), col, { d: 10, hw: 1.6, out: false }); }
  else c = R.part(v === 3 ? P().m(4, 68).c(6, 58, 9, 54, 9, 44).c(10, 20, 28, 6, 51, 6).c(74, 6, 88, 20, 89, 40).l(98, 52).c(82, 50, 72, 50, 64, 54).c(56, 62, 44, 68, 4, 68).z() : P().m(6, 60).c(4, 28, 24, 6, 51, 6).c(78, 6, 93, 24, 94, 48).l(98, 56).q(76, 54, 62, 58).q(34, 68, 6, 60).z(), col, { d: 11, hw: 1.7 });
  if (v === 0) { R.line(P().m(6, 56).q(34, 63, 62, 53).q(76, 50, 95, 51), OUTLINE, 1.2, { a: 0.45, clip: c }); if (o.mark) mark(R, o.mark, 52, 32, 9, C.bone, { a: 0.8 }); R.fill(P().ell(26, 50, 9, 5).ell(80, 24, 5, 6), C.rust, { a: 0.35, clip: c }); }
  if (v === 1) { R.line(P().m(21, 47).q(50, 57, 82, 45), OUTLINE, 1.4, { a: 0.5 }); rivets(R, [34, 46, 68, 45], 2); if (o.mark) mark(R, o.mark, 52, 30, 8, C.bone, { a: 0.75 }); R.fill(P().ell(12, 54, 6, 3).ell(82, 58, 7, 3), C.rust, { a: 0.4 }); }
  if (v === 2) { const n = P(); for (let i = -6; i < 14; i++) n.m(i * 9, 70).q(i * 9 + 14, 30, i * 9 + 44, 0).m(i * 9 + 44, 70).q(i * 9 + 24, 30, i * 9, 0); R.line(n, c2, 1.7, { a: 0.85, clip: c }); R.fill(P().sm([22, 24, 30, 18, 38, 22, 34, 30, 24, 31]).sm([58, 36, 66, 30, 74, 38, 68, 46, 58, 44]).sm([36, 46, 44, 42, 48, 50, 40, 54]), '#7a8250', { a: 0.95, clip: c }); R.line(P().m(6, 58).q(34, 66, 62, 56).q(76, 52, 96, 54), c2, 2.6); }
  if (v === 3) { R.line(P().m(9, 48).q(34, 56, 60, 46).q(76, 41, 89, 42), OUTLINE, 1.4, { a: 0.45, clip: c }); R.part(P().rp([48, 12, 74, 14, 82, 34, 54, 38], 4), shade(col, 0.1), { d: 4, ao: 0.4 }); rivets(R, [22, 49, 40, 46, 53, 17, 70, 18, 58, 33, 77, 31], 2); if (o.mark) mark(R, o.mark, 64, 25, 6, C.bone, { a: 0.8 }); }
  if (v === 4) { R.part(P().m(16, 22).c(28, 2, 66, -2, 82, 22).l(76, 24).c(62, 10, 34, 12, 21, 28).z(), c2, { d: 3, hw: 1.3, ao: 0.4 }); R.part(P().rp([60, 26, 84, 24, 86, 42, 74, 50, 62, 44], 4), c2, { d: 3, ao: 0.4 }); mark(R, o.mark || 'flame', 73, 35, 7, C.ink, { a: 0.8 }); R.line(P().m(6, 54).q(34, 62, 62, 52).q(76, 49, 95, 50), c2, 2.2, { clip: c }); }
  if (v === 5) { R.line(P().m(51, 6).q(38, 26, 40, 62).m(51, 6).q(68, 22, 72, 54), OUTLINE, 1.1, { a: 0.4, clip: c }); R.part(P().m(6, 46).q(36, 54, 94, 40).l(95, 47).q(38, 62, 6, 53).z(), c2, S); R.part(P().rr(38, 40, 8, 17, 2), C.brass, S); R.part(P().rr(58, 37, 13, 15, 1.5), C.bone, S); if (o.mark) mark(R, o.mark, 64.5, 44.5, 4.8, C.ink); R.fill(P().sm([16, 30, 24, 22, 30, 30, 22, 38]).sm([56, 14, 68, 14, 66, 24, 56, 22]), shade(col, -0.3), { a: 0.6, clip: c }); }
  glint(R, P().m(v === 1 ? 28 : 18, 28).q(28, 16, 42, 13).l(43, 16).q(30, 21, 23, 33).z(), v === 5 || v === 2 ? 0.1 : 0.25, c); wear(R, c, 201 + v, 11, 0.4);
}};

// ----- composite combat helmets: high cut, full cut, mount and battery, jaw guard, bolted plates, ear cups ------
D.ar_tac = { w: 100, h: 90, v: 6, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#6a7078', '#5e6545', '#9c8b64', '#3f4a44', '#4b5a5d', '#3a4148'][v]), c2 = tintOr(o.tint2, ['#2b302f', '#46503a', '#2b302f', '#59656b', '#7b8584', '#5f6868'][v]), full = v === 1 || v === 4;
  if (v === 3) { R.part(P().m(36, 42).l(48, 74).q(62, 90, 84, 86).c(96, 82, 99, 70, 97, 58).l(84, 60).l(80, 68).q(66, 70, 60, 58).l(56, 40).z(), c2, { d: 6, hw: 1.4 }); hole(R, P().rr(72, 74, 3, 8, 1.5).rr(78, 73.5, 3, 8, 1.5).rr(84, 72, 3, 8, 1.5)); } else strap(R, 44, 66, 42, full ? 86 : 80);
  const c = R.part(full ? P().m(6, 66).c(0, 30, 24, 5, 51, 5).c(79, 5, 96, 22, 95, 45).l(92, 52).l(76, 53).c(72, 56, 72, 66, 66, 74).l(38, 76).q(20, 74, 6, 66).z() : P().m(6, 64).c(1, 30, 25, 5, 51, 5).c(79, 5, 97, 22, 96, 46).l(93, 53).l(80, 54).q(75, 41, 65, 41).l(46, 41).q(36, 42, 32, 60).l(9, 66).z(), col, { d: 11, hw: 1.6 });
  if (v === 0) { R.part(P().rr(32, 12, 30, 15, 2.5), shade(col, -0.16), { d: 2, hl: 0.5, ao: 0.25 }); if (o.mark) mark(R, o.mark, 47, 19.5, 6, C.bone, { a: 0.85 }); R.tube(P().m(28, 51).q(31, 34, 46, 34).l(66, 34).q(78, 34, 85, 48), c2, 4.6); hole(R, dots([74, 14, 83, 22], 2), 0.6); }
  if (v === 1) { R.line(P().m(8, 60).q(36, 72, 64, 67).q(68, 50, 78, 47).l(94, 46), OUTLINE, 1.3, { a: 0.4, clip: c }); R.line(P().m(51, 5).q(34, 26, 34, 74).m(51, 5).q(68, 20, 72, 52), OUTLINE, 1, { a: 0.4, clip: c }); R.fill(P().sm([14, 34, 26, 22, 34, 30, 24, 46]).sm([50, 44, 62, 36, 66, 52, 54, 62]).sm([58, 12, 74, 12, 76, 26, 62, 26]), c2, { a: 0.75, clip: c }); R.part(P().rr(36, 28, 20, 13, 2), shade(c2, 0.12), S); if (o.mark) mark(R, o.mark, 46, 34.5, 5, C.bone); }
  if (v === 2) { R.tube(P().m(28, 51).q(31, 34, 46, 34).l(66, 34).q(78, 34, 85, 48), c2, 4.6); R.part(P().rp([74, 9, 90, 15, 95, 34, 82, 37], 2.5), c2, { d: 4, ao: 0.4 }); R.part(P().rr(84, 18, 14, 12, 2), C.steelD, M); R.part(P().rp([10, 26, 24, 14, 32, 24, 18, 40], 3), c2, M); R.tube(P().m(28, 19).q(50, 2, 78, 14), '#1d2323', 2.4, { out: false }); R.part(P().rr(38, 14, 24, 13, 2), shade(col, -0.16), S); if (o.mark) mark(R, o.mark, 50, 20.5, 5, C.bone); }
  if (v === 3) { R.tube(P().m(28, 51).q(31, 34, 46, 34).l(68, 34).q(79, 34, 86, 48), '#2b302f', 4.6); R.part(P().circ(46, 44, 6), C.steelD, S); R.part(P().rp([42, 12, 72, 12, 80, 25, 44, 27], 3), shade(col, 0.1), M); if (o.mark) mark(R, o.mark, 59, 19.5, 5, C.bone, { a: 0.85 }); rivets(R, [60, 66, 92, 64], 1.8); }
  if (v === 4) { R.part(P().rp([14, 52, 18, 28, 34, 17, 42, 30, 34, 56], 4).rp([48, 13, 74, 15, 88, 34, 60, 38, 46, 30], 4), c2, { d: 5, hw: 1.4, ao: 0.45 }); rivets(R, [20, 48, 23, 32, 34, 23, 37, 32, 31, 51, 52, 18, 72, 19, 82, 32, 61, 34, 51, 29], 1.7); R.part(P().rr(42, 45, 22, 20, 5), shade(col, 0.08), M); if (o.mark) mark(R, o.mark, 53, 55, 6, C.bone, { a: 0.8 }); }
  if (v === 5) { R.part(P().rr(34, 38, 28, 36, 11), c2, { d: 6, hw: 1.4, ao: 0.45 }); R.part(P().rr(39, 45, 18, 22, 7), shade(c2, -0.25), S); R.tube(P().m(56, 68).q(70, 84, 88, 74), '#1d2323', 3); R.part(P().rr(84, 68, 12, 8, 4), '#1d2323', S); R.line(P().m(14, 40).l(34, 10).m(30, 40).l(18, 26).m(60, 30).l(50, 8).m(46, 30).l(66, 10), DARK, 2, { a: 0.75, clip: c }); R.part(P().rp([76, 11, 90, 17, 93, 31, 80, 33], 2), '#2b302f', S); if (o.mark) mark(R, o.mark, 48, 56, 6, TEAL, { a: 0.8 }); }
  wear(R, c, 211 + v, 9, 0.35);
}};

// ----- helmets with a clear shield: round, with neck lames, raised, grille, thick ------------------------------
D.ar_riot = { w: 100, h: 98, v: 5, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#33475c', '#363d40', '#a9a28a', '#5a6248', '#46505a'][v]), c2 = tintOr(o.tint2, ['#9fb7b2', '#9fb7b2', '#c7a35a', '#5f6868', '#7fa39c'][v]);
  if (v === 1 || v === 4) R.part(P().m(6, 54).l(2, 76).q(20, 92, 46, 88).l(48, 58).z(), shade(col, -0.1), { d: 6 }); if (v === 1) R.line(P().m(4, 66).q(24, 80, 46, 76).m(4, 73).q(22, 87, 46, 82), OUTLINE, 1.4, { a: 0.5 });
  if (v !== 1) R.tube(P().m(34, 62).q(42, 90, 58, 84), RUB, 3.4);
  const face = v === 2 || v === 3; if (face) R.fill(P().m(50, 40).l(88, 42).q(92, 64, 78, 78).q(60, 78, 52, 66).z(), '#141a1a', { a: 0.0 });
  const c = R.part(P().m(7, 58).c(2, 26, 24, 5, 50, 5).c(76, 5, 91, 20, 92, 40).l(58, 44).c(52, 52, 52, 62, 50, 72).q(26, 76, 7, 58).z(), col, { d: 11, hw: 1.8 });
  if (v === 0 || v === 1 || v === 4) {
    const g = R.part(v === 4 ? P().rp([50, 32, 92, 28, 99, 40, 97, 74, 86, 86, 56, 82], [6, 6, 8, 10, 8, 10]) : P().m(48, 28).c(66, 22, 88, 24, 95, 32).c(101, 52, 99, 76, 88, 93).c(74, 96, 62, 92, 54, 84).c(47, 66, 45, 46, 48, 28).z(), c2, { alpha: v === 4 ? 0.8 : 0.55, d: 7, hw: 1.7 }); glint(R, v === 4 ? P().poly([64, 36, 74, 35, 68, 80, 59, 78]) : P().poly([62, 28, 74, 27, 66, 88, 58, 82]), 0.3, g);
    R.part(v === 4 ? P().rp([50, 32, 92, 28, 99, 40, 97, 74, 86, 86, 56, 82], [6, 6, 8, 10, 8, 10]).rp([56, 38, 90, 34.5, 93, 42, 91.5, 71, 84, 79, 60, 76], [4, 4, 6, 8, 6, 8], true) : P().rp([46, 24, 92, 23, 96, 33, 47, 35], 3), v === 4 ? '#2c3436' : shade(col, -0.2), { d: 3, ao: 0.35 }); R.part(P().circ(46, 40, 6.5), C.steelD, S); if (v === 4) rivets(R, [54, 35.5, 72, 33.6, 90, 31.4, 95.5, 56, 86, 83, 70, 82, 57, 78], 1.7);
    if (o.mark) word(R, o.mark, 28, 33, 15, C.bone, { w: 24, rot: -0.12, a: 0.9 });
  } else if (v === 2) {
    R.part(P().m(40, 26).c(48, 4, 78, -2, 97, 12).c(100, 20, 99, 28, 95, 35).c(80, 22, 60, 26, 48, 38).z(), c2, { alpha: 0.75, d: 5, hw: 1.6 }); glint(R, P().poly([62, 7, 72, 5, 66, 24, 57, 27]), 0.35); R.part(P().circ(43, 35, 6.5), C.steelD, S); R.part(P().m(56, 44).l(92, 40).l(93, 47).l(56, 52).z(), RUB, S); R.part(P().rr(26, 50, 22, 22, 8), shade(col, -0.12), M); if (o.mark) mark(R, o.mark, 24, 34, 7, C.ink, { a: 0.7 });
  } else {
    const g = P(); g.m(54, 40).q(80, 34, 96, 42).m(54, 50).q(80, 46, 98, 52).m(54, 60).q(80, 58, 98, 62).m(56, 70).q(78, 70, 95, 72).m(60, 80).q(76, 82, 88, 81).m(64, 37).q(60, 60, 68, 82).m(78, 36).q(78, 60, 79, 83).m(91, 39).q(97, 60, 88, 82); R.fill(P().m(56, 42).l(92, 40).q(96, 60, 86, 80).q(66, 84, 56, 68).z(), '#1b2222', { a: 0.75 }); R.tube(g, c2, 2.6, { hl: 1 });
    R.part(P().rp([44, 27, 94, 24, 97, 36, 46, 42], 4), shade(col, 0.08), M); R.part(P().circ(46, 52, 6), C.steelD, S); if (o.mark) word(R, o.mark, 27, 34, 15, C.bone, { w: 24, rot: -0.12, a: 0.9 });
  }
  R.line(P().m(7, 54).q(26, 68, 50, 64), OUTLINE, 1.2, { a: 0.45, clip: c }); wear(R, c, 221 + v, 9, 0.35); glint(R, P().m(16, 27).q(26, 14, 40, 11).l(41, 14).q(28, 20, 20, 33).z(), 0.25, c);
}};

// ----- closed ones from the front: slit, two lenses, window, ridge, T-slot, bolted brow -------------------
D.ar_closed = { w: 94, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(47), col = tintOr(o.tint, ['#4a5250', '#3d443c', '#6b4a35', '#8b9493', '#2f373b', '#5b5044'][v]), st = tintOr(o.tint2, ['#7a8483', '#8b8a72', '#444b4c', '#a5aca6', '#5d6c74', '#77706a'][v]);
  const c = R.part(P().m(6, 66).c(2, 22, 24, 4, 47, 4).c(70, 4, 92, 22, 88, 66).l(80, 74).l(14, 74).z(), col, { d: 10, hw: 1.6 }); R.part(P().circ(9.5, 54, 7.5).circ(84.5, 54, 7.5), shade(col, -0.05), M);
  if (v === 0) { const f = R.part(P().rp(sym(47, [47, 32, 14, 32, 13, 66, 24, 88, 47, 97]), symR([0, 5, 8, 10, 16])), st, { d: 9, hw: 1.6, ao: 0.45 }); R.part(P().rr(20, 45, 54, 7, 3.5), DARK, HOLE); rivets(R, [18, 37, 32, 36, 47, 36, 62, 36, 76, 37, 18, 64, 76, 64, 28, 85, 66, 85], 2); R.part(row(5, 33, 61, 3, 68, 16, 1.4), DARK, HOLE); if (o.mark) mark(R, o.mark, 47, 18, 8, st); wear(R, f, 4, 12, 0.4); }
  if (v === 1) { const f = R.part(P().rp(sym(47, [47, 30, 18, 31, 12, 50, 20, 78, 33, 95, 47, 96]), symR([0, 6, 10, 10, 8, 0])), st, { d: 8, hw: 1.5, ao: 0.45 }); R.part(P().circ(31, 50, 11).circ(63, 50, 11), shade(st, -0.3), M); R.part(P().circ(31, 50, 7.6).circ(63, 50, 7.6), '#1d3230', HOLE); glint(R, P().ell(28.5, 47, 2.8, 1.8, false, -0.7).ell(60.5, 47, 2.8, 1.8, false, -0.7), 0.7); R.part(P().rr(35, 67, 24, 21, 6), '#2a3030', M); R.line(P().m(39, 72).l(55, 72).m(38, 77.5).l(56, 77.5).m(39, 83).l(55, 83), C.steelL, 1.8, { a: 0.7 }); if (o.mark) mark(R, o.mark, 47, 18, 7, C.bone, { a: 0.8 }); wear(R, f, 5, 9, 0.35); }
  if (v === 2) { const f = R.part(P().rp(sym(47, [47, 26, 15, 27, 12, 70, 28, 96, 47, 98]), symR([0, 5, 14, 10, 0])), st, { d: 10, hw: 1.6, ao: 0.45 }); R.part(P().rr(24, 38, 46, 22, 3), shade(st, 0.12), M); R.part(P().rr(28, 42, 38, 14, 2), '#1c3a33', HOLE); glint(R, P().poly([34, 42, 42, 42, 36, 56, 29, 56]), 0.3); R.line(P().m(22, 70).q(47, 76, 72, 70).m(27, 80).q(47, 86, 67, 80), OUTLINE, 1.6, { a: 0.5, clip: f }); screw(R, 14, 34, 4, C.brass); screw(R, 80, 34, 4, C.brass); if (o.mark) mark(R, o.mark, 47, 16, 7, '#c79a4a'); wear(R, f, 6, 12, 0.4); }
  if (v === 3) { const f = R.part(P().poly(sym(47, [47, 28, 16, 38, 13, 58, 26, 84, 47, 99])), st, { d: 0, hw: 1.6, ao: 0.45 }); R.fill(P().poly([47, 28, 78, 38, 81, 58, 68, 84, 47, 99]), shade(st, -0.32), { clip: f }); R.part(two(47, [18, 47, 43, 52, 43, 57, 19, 54], 1.5), DARK, HOLE); R.line(P().m(47, 29).l(47, 98), '#fff', 1.4, { a: 0.5 }); hole(R, dots([33, 67, 38, 69, 33, 73, 38, 75, 36, 81, 41, 83, 56, 69, 61, 67, 56, 75, 61, 73, 53, 83, 58, 81], 1.6)); R.tube(P().m(47, 3).l(47, 28), st, 5, { out: false }); rivets(R, [20, 40, 74, 40, 28, 83, 66, 83], 1.8, C.brass); if (o.mark) mark(R, o.mark, 28, 22, 6, C.bone, { a: 0.7 }); wear(R, f, 7, 12, 0.5); }
  if (v === 4) { const f = R.part(P().rp(sym(47, [47, 30, 18, 29, 11, 42, 14, 72, 26, 92, 47, 97]), symR([0, 6, 8, 10, 10, 10])), st, { d: 9, hw: 1.5, ao: 0.45 }); R.part(P().rp([10, 33, 84, 33, 85, 41, 9, 41], 3), shade(st, 0.14), M); R.part(P().rp([19, 48, 44, 48, 44, 38, 50, 38, 50, 48, 75, 48, 75, 54, 50, 54, 50, 88, 44, 88, 44, 54, 19, 54], 1.5), '#121818', HOLE); R.fill(P().rr(23, 49.5, 16, 1.6, 0.8), TEAL, { a: 0.55 }); hole(R, dots([26, 66, 32, 66, 29, 72, 35, 72, 32, 78, 38, 78, 68, 66, 62, 66, 65, 72, 59, 72, 62, 78, 56, 78], 1.5)); if (o.mark) mark(R, o.mark, 47, 17, 7, C.bone, { a: 0.8 }); rivets(R, [16, 37, 28, 37, 66, 37, 78, 37], 1.9); wear(R, f, 8, 9, 0.35); }
  if (v === 5) { const f = R.part(P().rp(sym(47, [47, 48, 13, 46, 12, 72, 24, 92, 47, 98]), symR([0, 4, 10, 10, 10])), st, { d: 9, hw: 1.5, ao: 0.45 }); R.part(P().rp([10, 24, 84, 24, 88, 34, 85, 47, 9, 47, 6, 34], 4), shade(st, 0.1), { d: 6, hw: 1.6, ao: 0.5 }); R.part(P().rr(17, 50, 24, 9, 3).rr(53, 50, 24, 9, 3), DARK, HOLE); rivets(R, [15, 29, 31, 29, 47, 29, 63, 29, 79, 29, 15, 42, 31, 42, 63, 42, 79, 42], 2.4); R.part(P().rr(28, 68, 38, 20, 3), shade(st, -0.2), M); hole(R, dots([35, 74, 43, 74, 51, 74, 59, 74, 35, 82, 43, 82, 51, 82, 59, 82], 2)); if (o.mark) mark(R, o.mark, 47, 14, 6, C.bone, { a: 0.7 }); R.fill(P().ell(72, 80, 7, 9).ell(16, 40, 5, 4), C.rust, { a: 0.5, clip: P().rr(8, 24, 78, 72) }); wear(R, f, 9, 12, 0.4); }
  wear(R, c, 231 + v, 6);
}};

// ----- round heads: copper diver, commercial diver, caged port, bomb disposal, deep sphere ---------------
D.ar_dive = { w: 100, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v, X = mx(50), col = tintOr(o.tint, ['#b8693f', '#c79a35', '#6f8580', '#59624a', '#8b8f7c'][v]), c2 = tintOr(o.tint2, ['#bf9343', '#30373a', '#8b9493', '#3d4636', '#b8693f'][v]);
  if (v === 3) {
    R.part(P().rp([10, 66, 90, 66, 98, 92, 80, 99, 20, 99, 2, 92], [5, 5, 6, 4, 4, 6]), shade(col, -0.05), { d: 7 }); const c = R.part(P().m(10, 72).c(2, 26, 24, 3, 50, 3).c(76, 3, 98, 26, 90, 72).z(), col, { d: 11, hw: 1.6, ao: 0.3 }); R.part(P().rp([20, 24, 80, 24, 86, 40, 82, 78, 66, 90, 34, 90, 18, 78, 14, 40], 8), c2, M); const g = R.part(P().rp([25, 30, 75, 30, 80, 42, 76, 74, 63, 84, 37, 84, 24, 74, 20, 42], 7), '#55726e', { d: 9, hw: 1.6 }); glint(R, P().poly([32, 31, 46, 31, 36, 80, 26, 72]), 0.28, g);
    rivets(R, [22, 28, 78, 28, 18, 58, 82, 58, 33, 87, 67, 87], 2.2); R.part(P().rr(38, 8, 24, 12, 2), c2, S); if (o.mark) word(R, o.mark, 50, 14, 9, C.bone, { w: 21 }); R.part(P().rr(2, 44, 10, 22, 4).rr(88, 44, 10, 22, 4), c2, M); R.line(P().m(24, 91).l(18, 98).m(76, 91).l(82, 98), OUTLINE, 1.3, { a: 0.5 }); wear(R, c, 13, 8); return;
  }
  R.part(P().rp([14, 76, 86, 76, 96, 96, 4, 96], [6, 6, 8, 8]), v === 1 ? c2 : shade(col, -0.05), { d: 7, hw: 1.5 }); R.part(P().rr(18, 72, 64, 9, 3), v === 1 ? C.steel : c2, M);
  if (v === 4) R.part(P().circ(9, 46, 8).circ(91, 46, 8), c2, M);
  const c = R.part(P().circ(50, 41, 38), col, { d: 13, hw: 2 });
  if (v === 0) {
    R.part(P().ell(15, 44, 7, 11).ell(85, 44, 7, 11), c2, M); R.fill(P().ell(14, 44, 4, 7.4).ell(86, 44, 4, 7.4), '#24403c'); R.part(P().circ(50, 44, 19), c2, { d: 4, hw: 1.4, ao: 0.45 }); R.part(P().circ(50, 44, 13), '#2b4a46', HOLE); R.line(P().m(50, 31).l(50, 57).m(37, 44).l(63, 44), c2, 3.4, { u: 1 }); glint(R, P().ell(44, 38, 4.4, 2.6, false, -0.7), 0.55); const q = []; for (let i = 0; i < 8; i++) q.push(50 + 16.2 * Math.cos(i * TAU / 8 + 0.39), 44 + 16.2 * Math.sin(i * TAU / 8 + 0.39)); rivets(R, q, 1.6, C.goldL);
    R.part(P().circ(50, 12, 6.5), c2, M); R.fill(P().circ(50, 12, 3.8), '#24403c'); rivets(R, [16, 90, 33, 91, 50, 91, 67, 91, 84, 90], 2.6, c2); if (o.mark) mark(R, o.mark, 74, 20, 4, C.ink);
  } else if (v === 1) {
    R.part(P().rr(20, 26, 60, 38, 12), c2, { d: 5, hw: 1.4, ao: 0.45 }); const g = R.part(P().rr(26, 31, 48, 28, 8), '#4f7a78', HOLE); glint(R, P().poly([34, 31, 45, 31, 37, 59, 27, 59]), 0.3, g); R.part(P().circ(50, 68, 7), C.steelL, M); hole(R, dots([47, 66, 53, 66, 50, 71], 1.2)); R.part(P().rr(82, 34, 15, 20, 4), C.steel, M); R.part(P().rr(86, 24, 8, 12, 2), C.rust, S); R.tube(P().m(14, 56).q(2, 70, 8, 94), '#1f2526', 5); R.part(P().rr(38, 4, 24, 9, 3), c2, S); if (o.mark) mark(R, o.mark, 50, 19, 5, c2); rivets(R, [25, 30, 75, 30, 25, 60, 75, 60], 1.9);
  } else if (v === 2) {
    R.part(P().circ(50, 44, 22), c2, { d: 5, hw: 1.5, ao: 0.45 }); R.part(P().circ(50, 44, 16), '#1f3331', HOLE); glint(R, P().ell(43, 37, 5, 3, false, -0.7), 0.45); R.tube(P().m(42, 25).l(42, 63).m(50, 23).l(50, 65).m(58, 25).l(58, 63).m(31, 37).l(69, 37).m(31, 51).l(69, 51), shade(c2, 0.15), 2.6, { out: false }); rivets(R, [28, 44, 72, 44, 35, 27, 65, 27, 35, 61, 65, 61], 2.2); R.tube(P().m(18, 30).q(6, 22, 8, 8), '#2b3233', 6); R.part(P().rr(74, 10, 12, 12, 3), c2, M); if (o.mark) mark(R, o.mark, 50, 88, 5, C.bone); R.fill(P().ell(30, 68, 9, 5).ell(76, 34, 5, 8), '#a7b8a2', { a: 0.35, clip: c });
  } else {
    seam(R, (d) => P().m(12, 41 + d).l(88, 41 + d).m(50 + d, 3).l(50 + d, 79), c, 1.4); R.part(P().circ(33, 34, 11).circ(67, 34, 11).circ(33, 59, 8).circ(67, 59, 8), c2, { d: 4, hw: 1.3, ao: 0.45 }); R.part(P().circ(33, 34, 7).circ(67, 34, 7).circ(33, 59, 4.6).circ(67, 59, 4.6), '#20403c', HOLE); glint(R, P().ell(30.5, 31, 2.6, 1.6, false, -0.7).ell(64.5, 31, 2.6, 1.6, false, -0.7), 0.7); rivets(R, [50, 10, 50, 24, 50, 48, 50, 70, 20, 47, 80, 47, 20, 28, 80, 28], 2.2, C.steelL); R.part(P().rr(42, 0, 16, 7, 3), c2, S); if (o.mark) mark(R, o.mark, 50, 88, 5, C.bone);
  }
  glint(R, P().m(20, 28).q(27, 14, 40, 9).l(41, 13).q(30, 18, 25, 32).z(), 0.35, c); wear(R, c, 241 + v, 10, 0.35);
}};

// ----- sports and climbing: cycle, climber, cage, batter, skate bowl ----------------------------------------
D.ar_sport = { w: 100, h: 86, v: 5, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#4f7a86', '#b9632f', '#33475c', '#8e3f2f', '#5a5d52'][v]), c2 = tintOr(o.tint2, ['#30373a', '#d8cfb4', '#8b9493', '#d8cfb4', '#c79a35'][v]); let c;
  if (v === 0) {
    strap(R, 34, 58, 46, 82, '#23292a'); c = R.part(P().m(3, 48).c(4, 26, 26, 9, 52, 9).c(78, 9, 96, 26, 98, 48).c(84, 54, 70, 48, 56, 54).c(38, 60, 18, 58, 3, 48).z(), col, { d: 9, hw: 1.7 }); R.part(P().m(16, 44).c(20, 32, 30, 23, 42, 20).l(44, 25).c(34, 30, 28, 38, 26, 48).z().m(36, 48).c(38, 38, 46, 28, 58, 24).l(62, 29).c(54, 34, 48, 42, 47, 49).z().m(57, 46).c(58, 38, 64, 32, 74, 29).l(80, 35).c(74, 38, 70, 42, 69, 45).z(), DARK, HOLE);
    R.line(P().m(6, 46).c(12, 28, 30, 14, 52, 13), c2, 2.2, { a: 0.7 }); if (o.mark) mark(R, o.mark, 84, 40, 4.6, C.bone);
  } else if (v === 1) {
    strap(R, 36, 64, 46, 82, '#23292a'); c = R.part(P().m(9, 56).c(8, 24, 28, 7, 51, 7).c(74, 7, 92, 22, 92, 48).q(94, 54, 90, 56).q(50, 64, 9, 56).z(), col, { d: 11, hw: 1.8 }); R.tube(P().m(18, 54).c(18, 32, 28, 18, 44, 12).m(38, 58).c(38, 36, 46, 20, 58, 11).m(64, 57).c(66, 38, 68, 24, 70, 15), shade(col, 0.14), 4, { out: false }); R.part(P().rr(24, 42, 8, 5, 2).rr(48, 42, 8, 5, 2).rr(26, 32, 7, 5, 2).rr(51, 31, 7, 5, 2), DARK, HOLE); R.part(P().rr(78, 34, 12, 7, 2).rr(10, 42, 10, 6, 2), '#23292a', S); if (o.mark) mark(R, o.mark, 46, 22, 5.6, c2);
  } else if (v === 2) {
    c = R.part(P().m(8, 60).c(4, 26, 26, 6, 51, 6).c(76, 6, 92, 20, 93, 38).l(58, 42).l(54, 72).q(28, 80, 8, 60).z(), col, { d: 11, hw: 1.7 }); R.line(P().m(14, 26).q(34, 34, 60, 6).m(9, 44).q(34, 46, 56, 42), OUTLINE, 1.3, { a: 0.4, clip: c }); R.tube(P().m(54, 44).q(78, 38, 95, 42).m(56, 54).q(80, 52, 99, 54).m(56, 64).q(80, 64, 98, 66).m(58, 75).q(78, 78, 92, 76).m(68, 41).q(64, 60, 70, 77).m(82, 40).q(84, 60, 82, 78).m(95, 42).q(101, 60, 92, 76), c2, 2.8, { hl: 1 }); R.part(P().circ(52, 48, 4.4).circ(54, 68, 3.6), C.steelL, S); hole(R, dots([28, 56, 34, 57, 28, 62, 34, 63], 1.8)); if (o.mark) word(R, o.mark, 32, 28, 14, C.bone, { w: 22 });
  } else if (v === 3) {
    c = R.part(P().m(8, 48).c(8, 22, 28, 6, 51, 6).c(76, 6, 90, 22, 89, 46).l(60, 50).l(56, 74).q(42, 84, 28, 76).l(20, 54).z(), col, { d: 11, hw: 1.9 }); R.part(P().m(56, 47).q(76, 41, 92, 45).q(100, 50, 98, 56).q(78, 52, 56, 56).z(), shade(col, 0.06), { d: 3, hw: 1.3, ao: 0.4 }); R.part(P().circ(41, 60, 8.5), '#1c2222', HOLE); hole(R, dots([30, 14, 48, 10, 66, 13], 2.2), 0.7); if (o.mark) word(R, o.mark, 60, 30, 17, c2, { w: 26 }); R.line(P().m(9, 46).q(34, 54, 60, 48), OUTLINE, 1.1, { a: 0.4, clip: c });
  } else {
    strap(R, 36, 62, 52, 84, '#23292a'); c = R.part(P().m(8, 50).c(6, 22, 26, 6, 51, 6).c(76, 6, 94, 22, 92, 48).c(80, 50, 70, 50, 64, 54).q(54, 68, 36, 68).q(14, 68, 8, 50).z(), col, { d: 11, hw: 1.9 }); hole(R, P().ell(38, 14, 4.4, 2.4, false, -0.4).ell(54, 12, 4.4, 2.4).ell(68, 16, 4.4, 2.4, false, 0.4).ell(18, 44, 3, 4), 0.8); R.line(P().m(8, 46).q(30, 58, 62, 50).q(76, 45, 92, 44), c2, 2.4, { a: 0.8, clip: c }); R.part(P().rp([36, 24, 62, 22, 66, 40, 38, 42], 3), c2, S); if (o.mark) mark(R, o.mark, 50.5, 32, 6.4, C.ink); rivets(R, [32, 60, 46, 60], 1.8);
  }
  glint(R, P().m(17, 28).q(27, 16, 40, 12).l(41, 15).q(28, 21, 22, 32).z(), v === 0 ? 0 : 0.28, c); wear(R, c, 251 + v, 9, 0.35);
}};

// ----- the best ones, from the front: dark glass, twin slits, four lenses, crest, bolted mandible ----------------
D.ar_high = { w: 94, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v, X = mx(47), col = tintOr(o.tint, ['#363d44', '#5f6b66', '#4a4e3e', '#a39c86', '#2f3a48'][v]), c2 = tintOr(o.tint2, ['#8fd1c4', '#e0a24a', '#8fd1c4', '#30373a', '#b08d4a'][v]); let c;
  if (v === 0) { c = R.part(P().m(47, 3).c(20, 3, 5, 24, 7, 52).c(8, 76, 24, 96, 47, 97).c(70, 96, 86, 76, 87, 52).c(89, 24, 74, 3, 47, 3).z(), col, { d: 11, hw: 1.8 }); const g = R.part(P().m(12, 40).q(47, 26, 82, 40).c(84, 54, 78, 66, 68, 68).q(47, 58, 26, 68).c(16, 66, 10, 54, 12, 40).z(), '#101617', { d: 5, hw: 1.6, ao: 0.4 }); glint(R, P().poly([24, 37, 40, 33, 30, 66, 20, 64]), 0.16, g); R.line(P().m(18, 45).q(47, 34, 76, 45), c2, 1.6, { a: 0.7 }); seam(R, (d) => P().m(26, 70 + d).q(47, 61 + d, 68, 70 + d), c); R.part(P().rp([36, 78, 58, 78, 54, 90, 40, 90], 3), shade(col, -0.25), S); hole(R, P().rr(40, 81, 14, 1.8, 0.9).rr(41, 85, 12, 1.8, 0.9)); if (o.mark) mark(R, o.mark, 47, 17, 7, C.bone, { a: 0.8 }); }
  if (v === 1) { c = R.part(P().poly(sym(47, [47, 3, 22, 9, 8, 34, 8, 64, 24, 92, 47, 97])), col, { d: 0, hw: 1.7 }); R.fill(P().poly([47, 3, 72, 9, 86, 34, 62, 40, 47, 30]), shade(col, -0.12), { clip: c }); R.fill(P().poly([47, 30, 62, 40, 86, 34, 86, 64, 70, 92, 47, 97]), shade(col, -0.36), { clip: c }); R.fill(P().poly([22, 9, 47, 3, 47, 30, 32, 40]), shade(col, 0.16), { clip: c }); R.line(P().m(47, 3).l(47, 30).l(32, 40).l(8, 34).m(47, 30).l(62, 40).l(86, 34).m(32, 40).l(22, 9).m(62, 40).l(72, 9).m(47, 62).l(47, 97).m(47, 62).l(24, 92).m(47, 62).l(70, 92), OUTLINE, 1.3, { a: 0.6, clip: c }); R.part(two(47, [12, 46, 42, 54, 40, 62, 15, 56], 1.5), '#14100a', HOLE); R.line(P().m(17, 51).l(37, 57).m(77, 51).l(57, 57), c2, 2.4, { a: 0.95 }); R.glow(47, 54, 34, c2, 0.25); rivets(R, [14, 38, 80, 38, 27, 86, 67, 86], 2); if (o.mark) mark(R, o.mark, 33, 23, 5, C.bone, { a: 0.8 }); }
  if (v === 2) { c = R.part(P().m(47, 3).c(20, 3, 6, 22, 6, 48).l(14, 78).q(28, 96, 47, 97).q(66, 96, 80, 78).l(88, 48).c(88, 22, 74, 3, 47, 3).z(), col, { d: 10, hw: 1.7 }); R.part(P().rp([14, 32, 80, 32, 84, 52, 70, 62, 24, 62, 10, 52], 5), '#262d2c', M); R.part(P().circ(23, 47, 8).circ(39, 46, 9).circ(55, 46, 9).circ(71, 47, 8), '#3a4342', { d: 2, hw: 1, out: false }); R.part(P().circ(23, 47, 4.8).circ(39, 46, 5.8).circ(55, 46, 5.8).circ(71, 47, 4.8), '#1a4a42', HOLE); R.fill(P().circ(21.5, 45.4, 1.6).circ(37, 44, 2).circ(53, 44, 2).circ(69.5, 45.4, 1.6), c2, { a: 0.95 }); R.part(P().rp([34, 70, 60, 70, 56, 90, 38, 90], 4), shade(col, 0.1), M); hole(R, P().rr(40, 74, 14, 2, 1).rr(40, 79, 14, 2, 1).rr(41, 84, 12, 2, 1)); R.part(P().rr(36, 7, 22, 16, 3), shade(col, -0.18), S); if (o.mark) mark(R, o.mark, 47, 15, 6, C.bone, { a: 0.85 }); R.part(two(47, [14, 66, 28, 68, 32, 82, 20, 80], 3), shade(col, 0.08), S); }
  if (v === 3) { c = R.part(P().m(47, 7).c(22, 7, 7, 26, 7, 50).c(8, 72, 18, 90, 34, 95).q(47, 98, 60, 95).c(76, 90, 86, 72, 87, 50).c(87, 26, 72, 7, 47, 7).z(), col, { d: 11, hw: 1.8 }); R.line(P().m(30, 12).q(18, 30, 18, 90).m(64, 12).q(76, 30, 76, 90).m(47, 62).l(47, 97), OUTLINE, 1.3, { a: 0.4, clip: c });
    const g = R.part(P().rp([9, 42, 85, 42, 84, 54, 66, 60, 28, 60, 10, 54], [3, 3, 5, 5, 5, 5]), c2, { d: 4, hw: 1.4, ao: 0.45 }); glint(R, P().poly([24, 42, 38, 42, 30, 60, 18, 57]), 0.2, g); R.line(P().m(14, 45.5).l(80, 45.5), TEAL, 1.2, { a: 0.6 }); R.part(P().m(42, 1).l(52, 1).l(56, 36).l(50, 47).l(44, 47).l(38, 36).z(), shade(col, 0.12), { d: 4, hw: 1.5, ao: 0.45 }); R.line(P().m(47, 4).l(47, 43), OUTLINE, 1.1, { a: 0.4 });
    rivets(R, [13, 64, 81, 64, 20, 80, 74, 80], 2, C.goldL); R.line(P().m(12, 67).q(47, 78, 82, 67), C.gold, 1.7, { a: 0.8, clip: c }); if (o.mark) mark(R, o.mark, 47, 84, 6, C.ink, { a: 0.55 }); }
  if (v === 4) { c = R.part(P().m(6, 56).c(4, 22, 22, 3, 47, 3).c(72, 3, 90, 22, 88, 56).l(80, 62).l(14, 62).z(), col, { d: 10, hw: 1.7 }); R.part(P().rp([18, 36, 76, 36, 82, 44, 78, 58, 56, 62, 47, 57, 38, 62, 16, 58, 12, 44], 4), '#0f1516', { d: 5, hw: 1.5, ao: 0.4 }); glint(R, P().poly([28, 37, 40, 37, 32, 58, 22, 58]), 0.2); R.part(P().rp([10, 58, 32, 66, 47, 63, 62, 66, 84, 58, 80, 82, 60, 97, 34, 97, 14, 82], [4, 6, 6, 6, 4, 10, 6, 6, 10]), shade(col, 0.08), { d: 8, hw: 1.6, ao: 0.45 }); R.line(P().m(14, 65).l(32, 72).l(47, 69).l(62, 72).l(80, 65), c2, 1.8, { a: 0.95 }); hole(R, row(5, 34, 60, 3, 78, 12, 1.4)); R.part(P().rp([36, 6, 58, 6, 61, 30, 33, 30], 3), shade(col, 0.1), M); mark(R, o.mark || 'helm', 47, 18, 8, c2); rivets(R, [16, 70, 78, 70, 25, 86, 69, 86], 2.2, c2); R.part(P().circ(8, 50, 7).circ(86, 50, 7), C.steelD, S); }
  wear(R, c, 261 + v, 8, 0.35);
}};

// ===== auxiliary headgear ====================================================================

// ----- on the ears: protectors, with electronics, neck band, big with aerial, single with microphone, bone conduction -------
D.ar_muff = { w: 100, h: 94, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(50), col = tintOr(o.tint, ['#c08a2e', '#5e6545', '#4b5a5d', '#8c7655', '#66737c', '#66706f'][v]), c2 = tintOr(o.tint2, ['#30373a', '#2b302f', '#b9552c', '#2f3636', '#8b9493', '#c9762f'][v]);
  if (v === 2) { R.tube(P().m(15, 40).c(16, 92, 84, 92, 85, 40), c2, 7); R.tube(P().m(24, 28).q(50, 6, 76, 28), '#23292a', 3); }
  else if (v === 5) { R.tube(P().m(14, 52).c(10, 100, 90, 100, 86, 52).m(14, 52).c(12, 30, 24, 18, 30, 34).m(86, 52).c(88, 30, 76, 18, 70, 34), col, 6.5); R.part(P().rr(22, 32, 15, 22, 6).rr(63, 32, 15, 22, 6), c2, { d: 4, ao: 0.4 }); R.fill(P().circ(29.5, 43, 3).circ(70.5, 43, 3), DARK, { a: 0.8 }); R.part(P().rr(6, 48, 13, 24, 5).rr(81, 48, 13, 24, 5), shade(col, 0.12), M); R.fill(P().circ(87.5, 66, 2), TEAL); return; }
  else { R.tube(P().m(18, 52).c(14, 0, 86, 0, 82, 52), v === 3 ? c2 : v === 0 ? c2 : '#30373a', v === 3 ? 9 : 6); if (v !== 0) R.tube(P().m(33, 15).q(50, 6, 67, 15), shade(col, -0.1), 10); }
  if (v === 4) { R.part(P().rr(5, 42, 25, 38, 10), col, { d: 7, hw: 1.6, ao: 0.4 }); R.part(P().rr(27, 45, 8, 32, 4), '#1f2526', M); R.part(P().circ(16.5, 61, 6.5), c2, S); R.part(P().rr(74, 44, 10, 18, 4), '#1f2526', M); R.tube(P().m(18, 78).q(28, 92, 50, 84), C.steelD, 3); R.part(P().rr(47, 77, 17, 11, 5.5), '#1f2526', M); if (o.mark) mark(R, o.mark, 16.5, 61, 4.6, C.ink); return; }
  const y = v === 2 ? 26 : 40, h = v === 3 ? 48 : 44;
  R.part(twoRR(50, 25, y + 3, 9, h - 6, 4), '#1f2526', { d: 3 }); R.part(twoRR(50, 2, y, 25, h, 11), col, { d: 7, hw: 1.7, ao: 0.4 }); if (R.lod > 30) R.part(twoRR(50, 7, y + 9, 14, h - 18, 6), v === 0 ? shade(col, 0.1) : c2, S);
  if (v === 1) { R.tube(P().m(10, 80).q(20, 94, 40, 88), '#1f2526', 3); R.part(P().rr(37, 83, 13, 8, 4), '#1f2526', S); R.fill(P().circ(14, 58, 2.6).circ(14, 66, 2.6), TEAL, { a: 0.9 }); }
  if (v === 3) { R.tube(P().m(90, 42).l(96, 4), '#1f2526', 3); R.part(P().circ(14, 64, 5).circ(86, 64, 5), C.steelL, S); R.part(P().rr(9, 40, 11, 6, 2), '#b9552c', T); }
  if (o.mark && v !== 1 && v !== 3) mark(R, o.mark, 85.5, y + h / 2, 5, v === 0 ? c2 : C.bone); if (v === 2) R.part(P().rr(42, 74, 16, 9, 3), shade(c2, 0.15), S);
}};

// ----- in or behind the ear: pair of plugs, single piece with a coil, amplifier box --------------------------
D.ar_ear = { w: 96, h: 96, v: 3, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#7d8f86', '#c0a88a', '#5b6a72'][v]), c2 = tintOr(o.tint2, ['#c9762f', '#30373a', '#c79a35'][v]);
  if (v === 0) { R.tube(P().m(28, 40).c(20, 92, 76, 96, 70, 46), c2, 3.6); for (const [x, y, a] of [[26, 30, -0.5], [70, 34, 0.5]]) { R.part(P(a, x, y).rr(x - 6, y + 4, 12, 22, 5), '#d8cfb4', { d: 4 }); R.part(P(a, x, y).ell(x, y - 2, 16, 14), col, { d: 6, hw: 1.6, ao: 0.4 }); } R.part(P().circ(24, 26, 5).circ(72, 30, 5), c2, S); R.part(P().rr(38, 72, 22, 14, 4), '#30373a', M); R.fill(P().circ(49, 79, 2.4), TEAL); }
  else if (v === 1) { const p = P().m(40, 44); for (let i = 0; i < 6; i++) p.q(26 + i * 1.5, 50 + i * 7, 40 + i * 2, 53 + i * 7).q(54 + i * 2, 50 + i * 7, 42 + i * 2, 51 + i * 7); R.tube(p.q(60, 94, 88, 86), shade(col, 0.1), 3.6); R.part(P().m(30, 52).c(4, 40, 10, 4, 42, 5).c(70, 6, 76, 34, 58, 48).c(50, 40, 60, 22, 42, 20).c(28, 20, 24, 36, 38, 46).z(), c2, { d: 7, hw: 1.5 }); R.part(P().circ(44, 38, 13), col, { d: 5, hw: 1.4, ao: 0.45 }); R.fill(P().circ(44, 38, 4), DARK, { a: 0.7 }); R.part(P().rr(66, 10, 22, 14, 3), col, M); R.line(P().m(71, 15).l(83, 15).m(71, 19).l(80, 19), C.ink, 1.2, { a: 0.6 }); }
  else { R.tube(P().m(36, 40).c(20, 4, 60, 2, 60, 24).m(60, 40).c(90, 40, 96, 16, 80, 12), '#23292a', 3.6); R.part(P().circ(78, 14, 9).circ(60, 24, 9), '#30373a', { d: 4, hw: 1.3 }); R.part(P().rr(12, 34, 48, 58, 6), col, { d: 8, hw: 1.6, ao: 0.4 }); R.part(P().circ(36, 52, 12), '#22292a', S); hole(R, dots([31, 49, 36, 47, 41, 49, 31, 55, 36, 57, 41, 55, 36, 52], 1.6)); R.line(dots([31, 49, 36, 47, 41, 49, 31, 55, 36, 57, 41, 55], 1.4), C.steelL, 0.9, { a: 0.5 }); R.part(P().circ(24, 78, 7).circ(47, 78, 5), c2, M); if (o.mark) mark(R, o.mark, 36, 70, 4, C.bone); }
}};

// ----- goggles: wide, round pair, slim glasses, diving mask, mesh, leather riders ---------------------------------
D.ar_gog = { w: 100, h: 60, v: 6, draw(R, W, H, o) {
  const v = o.v, X = mx(50), col = tintOr(o.tint, ['#39464c', '#7a5a3a', '#30373a', '#2b3a40', '#5e6545', '#6f4631'][v]), g = tintOr(o.tint2, ['#c9883a', '#2f5b46', '#b49a4a', '#6f9a9c', '#2a3030', '#5f8a88'][v]);
  if (v !== 2) R.tube(P().m(8, 30).c(-2, 20, 4, 6, 20, 7).l(80, 7).c(96, 6, 102, 20, 92, 30), shade(v === 5 || v === 1 ? '#5b4634' : col, -0.15), v === 0 ? 8 : 6);
  if (v === 0 || v === 4) {
    R.part(P().rp([8, 16, 92, 16, 97, 28, 90, 52, 62, 55, 50, 47, 38, 55, 10, 52, 3, 28], [8, 8, 6, 9, 6, 6, 6, 9, 6]), col, { d: 6, hw: 1.6 }); const l = R.part(P().rp([14, 22, 86, 22, 90, 30, 85, 46, 63, 48.5, 50, 40, 37, 48.5, 15, 46, 10, 30], [6, 6, 5, 7, 5, 5, 5, 7, 5]), g, { d: 7, hw: 1.4, hl: 0.7 });
    if (v === 0) glint(R, P().poly([24, 22, 38, 22, 28, 47, 17, 46]).poly([43, 22, 47, 22, 41, 40, 38, 43]), 0.35, l); else { const m = P(); for (let x = 8; x < 94; x += 5) m.m(x, 20).l(x, 52); for (let y = 24; y < 52; y += 5) m.m(8, y).l(94, y); R.line(m, C.steelL, 1.1, { a: 0.7, clip: l }); }
    if (o.mark) mark(R, o.mark, 50, 11, 5, C.bone); hole(R, P().rr(30, 17.5, 8, 2, 1).rr(62, 17.5, 8, 2, 1), 0.7);
  } else if (v === 1) {
    R.tube(P().m(44, 30).l(56, 30), C.steelD, 5); R.part(P().circ(26, 33, 22).circ(74, 33, 22), col, { d: 7, hw: 1.6 }); R.part(P().circ(26, 33, 16.5).circ(74, 33, 16.5), C.brass, { d: 3, hw: 1.2, out: false }); R.part(P().circ(26, 33, 12.5).circ(74, 33, 12.5), g, { d: 5, hw: 1.2, inset: true, out: false }); glint(R, P().ell(21, 28, 5, 3, false, -0.7).ell(69, 28, 5, 3, false, -0.7), 0.5);
  } else if (v === 2) {
    R.tube(P().m(6, 24).l(16, 48).m(94, 24).l(84, 48), col, 4.4); const l = R.part(two(50, [6, 20, 47, 18, 47, 34, 38, 46, 16, 44, 6, 32], [6, 4, 4, 8, 9, 6]), g, { d: 6, hw: 1.4 }); glint(R, P().poly([16, 20, 27, 20, 19, 44, 12, 40]).poly([64, 20, 74, 20, 66, 44, 60, 42]), 0.4, l); R.part(P().m(3, 16).q(50, 9, 97, 16).l(97, 23).q(50, 17, 3, 23).z(), col, M); R.tube(P().m(44, 28).q(50, 24, 56, 28), col, 3.6); if (o.mark) mark(R, o.mark, 89, 19, 2.6, C.bone);
  } else if (v === 3) {
    R.part(P().rp([8, 12, 92, 12, 98, 26, 92, 50, 66, 53, 60, 59, 40, 59, 34, 53, 8, 50, 2, 26], [8, 8, 6, 9, 4, 5, 5, 4, 9, 6]), col, { d: 6, hw: 1.6 }); const l = R.part(two(50, [12, 18, 46, 18, 45, 40, 36, 47, 14, 45, 9, 28], [6, 4, 6, 6, 7, 6]), g, { d: 6, hw: 1.3 }); glint(R, P().poly([20, 18, 31, 18, 23, 46, 14, 44]).poly([64, 18, 74, 18, 66, 46, 58, 44]), 0.35, l); R.part(P().rp([44, 38, 56, 38, 61, 57, 39, 57], 5), shade(col, 0.12), M); R.tube(P().m(93, 32).q(100, 30, 97, 4), tintOr(null, '#c9762f'), 4);
  } else {
    R.part(two(50, [6, 18, 40, 14, 48, 26, 42, 48, 16, 54, 4, 36], [8, 8, 6, 9, 10, 8]), col, { d: 6, hw: 1.4 }); R.part(two(50, [12, 23, 36, 20, 42, 27, 37, 42, 18, 46, 10, 34], [6, 6, 5, 7, 8, 6]), C.steel, { d: 3, hw: 1.2, out: false }); const l = R.part(two(50, [16, 26, 34, 24, 38, 28.5, 34, 39, 20, 42, 14, 34], [5, 5, 4, 5, 6, 5]), g, { d: 4, hw: 1.2, out: false }); glint(R, P().poly([22, 25, 29, 25, 22, 42, 17, 39]).poly([68, 25, 75, 25, 68, 42, 63, 39]), 0.4, l); R.tube(P().m(44, 28).q(50, 24, 56, 28), C.brass, 3.4); if (o.mark) mark(R, o.mark, 50, 8, 4, C.bone);
  }
}};

// ----- in front of the face: clear shield, mesh, welding screen, dark half visor ------------------------------------
D.ar_shield = { w: 88, h: 96, v: 4, draw(R, W, H, o) {
  const v = o.v, X = mx(44), col = tintOr(o.tint, ['#4d6a7c', '#c08a2e', '#3a4244', '#46503a'][v]), c2 = tintOr(o.tint2, ['#a9c0ba', '#2a3030', '#1f4a3a', '#4a4030'][v]);
  R.tube(P().m(8, 26).c(6, 2, 82, 2, 80, 26), shade(col, -0.2), 7);
  if (v === 3) { const g = R.part(P().m(8, 30).q(44, 22, 80, 30).l(82, 52).c(76, 66, 58, 68, 48, 58).q(44, 55, 40, 58).c(30, 68, 12, 66, 6, 52).z(), c2, { d: 7, hw: 1.8 }); glint(R, P().poly([20, 28, 34, 27, 24, 64, 13, 58]).poly([58, 27, 63, 27, 57, 62, 53, 60]), 0.28, g); R.part(P().rp([4, 20, 84, 20, 86, 33, 2, 33], 5), col, M); rivets(R, [12, 26.5, 76, 26.5], 2.4); if (o.mark) mark(R, o.mark, 44, 26.5, 5, C.bone); R.tube(P().m(10, 60).q(16, 88, 44, 90).q(72, 88, 78, 60), RUB, 4); return; }
  if (v === 2) { const s = R.part(P().rp([10, 22, 78, 22, 84, 34, 80, 68, 58, 93, 30, 93, 8, 68, 4, 34], [6, 6, 6, 12, 12, 12, 12, 6]), col, { d: 9, hw: 1.7 }); R.part(P().rr(18, 34, 52, 26, 3), shade(col, 0.14), M); R.part(P().rr(23, 39, 42, 16, 2), c2, HOLE); glint(R, P().poly([31, 39, 40, 39, 33, 55, 25, 55]), 0.35); R.part(P().circ(6, 28, 5.4).circ(82, 28, 5.4), C.brass, S); R.line(P().m(18, 70).q(44, 78, 70, 70), OUTLINE, 1.5, { a: 0.45, clip: s }); if (o.mark) mark(R, o.mark, 44, 82, 5.4, C.bone, { a: 0.7 }); wear(R, s, 2, 9, 0.35); return; }
  const s = R.part(P().m(7, 26).q(44, 20, 81, 26).l(83, 62).c(80, 84, 64, 95, 44, 95).c(24, 95, 8, 84, 5, 62).z(), c2, { alpha: v ? 1 : 0.6, d: 7, hw: 1.6 });
  if (v === 1) { const m = P(); for (let x = 4; x < 86; x += 5.4) m.m(x, 20).l(x, 96); for (let y = 24; y < 96; y += 5.4) m.m(2, y).l(86, y); R.line(m, C.steel, 1, { a: 0.75, clip: s }); R.tube(P().m(7, 28).l(5, 62).c(8, 84, 24, 95, 44, 95).c(64, 95, 80, 84, 83, 62).l(81, 28), '#23292a', 4, { out: false }); } else { glint(R, P().poly([22, 26, 38, 24, 26, 90, 14, 80]).poly([44, 24, 49, 24, 38, 94, 33, 93]), 0.35, s); R.line(P().m(8, 62).c(11, 80, 26, 91, 44, 91).c(62, 91, 77, 80, 80, 62), '#fff', 1, { a: 0.35 }); }
  R.part(P().rp([3, 14, 85, 14, 87, 30, 1, 30], 6), col, { d: 5, hw: 1.5, ao: 0.4 }); rivets(R, [10, 22, 78, 22], 3); if (o.mark) mark(R, o.mark, 44, 22, 5.6, v ? C.ink : C.bone);
}};

// ----- breathing: dust cup, half mask, two eyes and can, panorama, filter scarf, hose, closed circuit ---------------------
D.ar_mask = { w: 96, h: 100, v: 7, draw(R, W, H, o) {
  const v = o.v, X = mx(48), col = tintOr(o.tint, ['#d3cab0', '#56666c', '#4d5442', '#2f3638', '#7a4038', '#8f8a6c', '#3d4a50'][v]), c2 = tintOr(o.tint2, ['#c9762f', '#b9552c', '#6f7a5a', '#8b9493', '#30373a', '#4d5442', '#c79a35'][v]);
  const can = (x, y, r, c) => { R.part(P().circ(x, y, r), c, { d: r * 0.4, hw: 1.4, ao: 0.45 }); R.part(P().circ(x, y, r * 0.62), shade(c, -0.25), { d: 1.5, hw: 0.8, out: false }); if (R.lod > 26) hole(R, dots([x - r * 0.25, y - r * 0.2, x + r * 0.25, y - r * 0.2, x, y + r * 0.25], r * 0.12)); };
  if (v === 0) { R.tube(P().m(14, 46).c(0, 14, 96, 14, 82, 46).m(16, 66).c(2, 92, 94, 92, 80, 66), c2, 3); const b = R.part(P().m(48, 24).c(66, 26, 86, 44, 84, 60).c(80, 78, 62, 86, 48, 86).c(34, 86, 16, 78, 12, 60).c(10, 44, 30, 26, 48, 24).z(), col, { d: 11, hw: 1.6 }); R.line(P().m(20, 50).q(48, 34, 76, 50).m(18, 66).q(48, 84, 78, 66), OUTLINE, 1.2, { a: 0.35, clip: b }); R.part(P().rp([36, 27, 60, 27, 56, 34, 40, 34], 2), C.steel, S); R.part(P().rr(38, 52, 20, 16, 5), c2, M); R.line(P().m(42, 57).l(54, 57).m(42, 62).l(54, 62), DARK, 1.6, { a: 0.6 }); return; }
  if (v === 1) { R.tube(P().m(18, 48).c(4, 10, 92, 10, 78, 48), '#23292a', 5); R.part(P().rp(sym(48, [48, 20, 36, 30, 24, 58, 32, 80, 48, 86]), symR([8, 6, 12, 10, 10])), col, { d: 8, hw: 1.5 }); can(17, 66, 16, c2); can(79, 66, 16, c2); R.part(P().circ(48, 66, 9.5), shade(col, -0.25), M); R.line(P().m(42, 63).l(54, 63).m(41, 67).l(55, 67).m(43, 71).l(53, 71), C.steelL, 1.2, { a: 0.6 }); if (o.mark) mark(R, o.mark, 48, 42, 5, C.bone, { a: 0.8 }); return; }
  if (v === 4) { R.part(P().rp([80, 28, 95, 40, 90, 62, 82, 48], 3).rp([74, 36, 86, 60, 76, 78, 70, 50], 3), shade(col, -0.12), { d: 4 }); const b = R.part(P().m(6, 30).q(44, 12, 84, 28).q(86, 44, 76, 56).l(46, 98).l(12, 58).q(4, 44, 6, 30).z(), col, { d: 9, hw: 1.6 });
    R.line(P().m(7, 40).q(44, 50, 84, 34).m(10, 54).q(40, 66, 80, 46).m(22, 70).q(44, 78, 66, 68).m(34, 86).q(46, 90, 55, 84), OUTLINE, 1.6, { a: 0.45, clip: b }); R.part(P().rr(24, 38, 34, 22, 7), c2, { d: 4, hw: 1.2, ao: 0.4 }); R.line(P().m(30, 45).l(52, 45).m(30, 49).l(52, 49).m(30, 53).l(52, 53), C.steelL, 1.2, { a: 0.5 }); R.part(P().circ(81, 34, 6), shade(col, 0.1), S); if (o.mark) mark(R, o.mark, 44, 74, 6.4, C.bone, { a: 0.85 }); stitch(R, P().m(9, 32).q(44, 16, 81, 30), b, 0.5); return; }
  R.tube(P().m(14, 40).c(6, 0, 90, 0, 82, 40), '#23292a', v === 5 ? 4 : 6);
  const b = R.part(P().m(48, 8).c(26, 8, 12, 22, 12, 46).c(12, 66, 24, 88, 48, 88).c(72, 88, 84, 66, 84, 46).c(84, 22, 70, 8, 48, 8).z(), col, { d: 10, hw: 1.7 });
  if (v === 3 || v === 6) { const g = R.part(P().m(18, 38).c(20, 22, 32, 16, 48, 16).c(64, 16, 76, 22, 78, 38).c(78, 50, 70, 56, 58, 56).q(48, 48, 38, 56).c(26, 56, 18, 50, 18, 38).z(), v === 6 ? '#5a4a2e' : '#5f8480', { d: 7, hw: 1.5, ao: 0.35 }); glint(R, P().poly([30, 19, 42, 16, 34, 54, 24, 52]), 0.35, g); }
  else { R.part(P().circ(31, 38, 12.5).circ(65, 38, 12.5), v === 5 ? C.brass : c2, M); R.part(P().circ(31, 38, 8.6).circ(65, 38, 8.6), '#39544f', HOLE); glint(R, P().ell(28, 34.6, 3.4, 2.2, false, -0.7).ell(62, 34.6, 3.4, 2.2, false, -0.7), 0.65); }
  if (v === 2) { can(48, 76, 17, c2); R.line(P().m(48, 14).l(48, 52), OUTLINE, 1.2, { a: 0.35 }); if (o.mark) mark(R, o.mark, 48, 18, 5, C.bone, { a: 0.7 }); }
  if (v === 3) { can(16, 74, 15, c2); R.part(P().circ(50, 70, 11), shade(col, 0.15), M); hole(R, dots([46, 67, 54, 67, 46, 73, 54, 73, 50, 70], 1.6)); }
  if (v === 5) { R.part(P().circ(48, 68, 11), C.steel, M); const h = P().m(48, 72).c(50, 104, 82, 96, 82, 68); R.tube(h, c2, 11); R.line(h, DARK, 10, { u: 1, a: 0.35, dash: [2, 3], cap: 'butt' }); R.part(P().rr(70, 50, 24, 24, 4), C.steelD, M); if (o.mark) mark(R, o.mark, 82, 62, 6, C.bone, { a: 0.8 }); }
  if (v === 6) { for (const s of [0, 1]) { const h = P().m(s ? 62 : 34, 72).c(s ? 96 : 0, 66, s ? 96 : 0, 90, s ? 74 : 22, 95); R.tube(h, '#262d2e', 9); R.line(h, C.steel, 8, { u: 1, a: 0.3, dash: [1.6, 3], cap: 'butt' }); } R.part(P().rr(34, 60, 28, 22, 7), c2, M); R.part(P().circ(48, 71, 6), '#262d2e', S); R.fill(P().circ(48, 71, 2.4), TEAL); if (o.mark) mark(R, o.mark, 48, 91, 4, C.bone); }
  wear(R, b, 7, 6, 0.25);
}};

// ----- night and heat: one tube, two tubes, clip-on box, four tubes, hand camera, old lamp-size set ---------------------------
D.ar_nv = { w: 100, h: 74, v: 6, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#3b4341', '#4f5742', '#8c7655', '#2f3638', '#b9632f', '#56645a'][v]), c2 = tintOr(o.tint2, ['#6fb7a4', '#6fb7a4', '#d07a3a', '#d8a04a', '#e08a3a', '#6fb7a4'][v]);
  const lens = (x, y, r) => { R.part(P().circ(x, y, r), '#262d2d', { d: r * 0.35, hw: 1.6, ao: 0.4 }); R.part(P().circ(x, y, r * 0.66), shade(c2, -0.55), HOLE); R.fill(P().ell(x - r * 0.2, y - r * 0.2, r * 0.3, r * 0.2, false, -0.7), c2, { a: 0.95 }); };
  const box = (x, y, w, h, r = 4, c = col) => R.part(P().rr(x, y, w, h, r), c, { d: 6, hw: 1.6, ao: 0.35 });
  if (v === 0) { R.part(P().rr(30, 4, 22, 12, 3), C.steelD, { d: 3 }); R.part(P().rr(36, 12, 10, 16, 2), '#262d2d', { d: 3 }); R.part(P().rr(3, 28, 16, 34, 6), '#262d2d', { d: 4 }); box(16, 23, 54, 42, 7); lens(76, 44, 23); R.part(P().rr(28, 18, 18, 9, 3), shade(col, 0.15), S); R.line(P().m(26, 32).l(26, 58).m(32, 32).l(32, 58), OUTLINE, 1.5, { a: 0.5 }); if (o.mark) mark(R, o.mark, 44, 45, 7, C.bone, { a: 0.8 }); }
  if (v === 1) { R.part(P().rr(38, 1, 24, 14, 3), C.steelD, { d: 3 }); R.part(P().rp([30, 14, 70, 14, 74, 32, 26, 32], 4), col, { d: 5, hw: 1.4 }); R.part(P().rr(6, 24, 40, 40, 10).rr(54, 24, 40, 40, 10), col, { d: 7, hw: 1.6 }); lens(26, 47, 19); lens(74, 47, 19); if (o.mark) mark(R, o.mark, 50, 23, 5, C.bone); }
  if (v === 2) { R.tube(P().m(10, 22).q(2, 4, 26, 5), '#262d2d', 4); box(10, 14, 58, 48, 6); R.part(P().rr(2, 26, 12, 26, 4), '#262d2d', M); lens(73, 38, 21); R.part(P().rr(18, 22, 28, 18, 2), DARK, HOLE); R.fill(P().sm([24, 38, 26, 30, 32, 25, 38, 30, 40, 38]), c2, { a: 0.9 }); R.part(P().rr(18, 46, 8, 8, 2).rr(30, 46, 8, 8, 2), '#262d2d', S); R.part(P().rr(14, 62, 44, 8, 2), C.steelD, S); if (o.mark) mark(R, o.mark, 47, 51, 4, C.bone); }
  if (v === 3) { R.part(P().rr(38, 1, 24, 14, 3), C.steelD, { d: 3 }); R.part(P().rp([14, 14, 86, 14, 98, 32, 92, 46, 8, 46, 2, 32], 6), col, { d: 6, hw: 1.6 }); lens(14, 45, 13.5); lens(86, 45, 13.5); lens(37, 49, 16.5); lens(63, 49, 16.5); if (o.mark) mark(R, o.mark, 50, 23, 5.6, C.bone); }
  if (v === 4) { R.part(P().rp([22, 38, 44, 38, 38, 73, 16, 73], 5), '#262d2d', { d: 5, hw: 1.3 }); box(8, 6, 68, 38, 8); lens(78, 25, 18); R.part(P().rr(15, 12, 32, 23, 3), DARK, HOLE); R.fill(P().rect(17, 14, 28, 19), '#33284a', { a: 0.95 }); R.fill(P().sm([22, 33, 23, 22, 30, 16, 37, 22, 38, 33]), c2, { a: 0.95 }); R.fill(P().ell(30, 24, 3.4, 4.4), '#f0dfa0', { a: 0.9 }); R.part(P().rr(43, 44, 8, 9, 2), c2, S); }
  if (v === 5) { R.tube(P().m(18, 20).c(10, 2, 60, -4, 58, 14), C.leather, 5); box(8, 16, 60, 52, 5); R.part(P().rect(8, 34, 60, 6), shade(col, -0.25), { d: 2, out: false }); lens(74, 42, 25); rivets(R, [13, 21, 63, 21, 13, 63, 45, 63], 2); R.part(P().rr(18, 44, 22, 14, 2), C.bone, S); if (o.mark) mark(R, o.mark, 29, 51, 5, C.ink); R.part(P().circ(28, 26, 5), C.steelL, S); }
}};

// ----- one eye: brass telescope, rubber coated, loupe on an arm ------------------------------------------------
D.ar_mono = { w: 100, h: 50, v: 3, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, ['#bf9343', '#46564c', '#30373a'][v]), c2 = tintOr(o.tint2, ['#5a3524', '#2a3130', '#8b9493'][v]);
  if (v === 0) { R.part(P().rr(2, 16, 8, 18, 2), shade(col, -0.2), { d: 4 }); R.part(P().rr(8, 18, 24, 14, 1), col, { d: 5, hw: 1.6 }); R.part(P().rr(30, 14, 24, 22, 1), shade(col, 0.05), { d: 7, hw: 1.6 }); R.part(P().rr(52, 9, 40, 32, 2), c2, { d: 10, hw: 1.6 }); R.part(P().rr(28, 13, 5, 24, 1.5).rr(50, 8, 6, 34, 1.5).rr(88, 6, 9, 38, 2), shade(col, 0.12), { d: 5, hw: 1.4 }); if (o.mark) mark(R, o.mark, 71, 24, 8, col); glint(R, P().rect(10, 20, 20, 2).rect(34, 17, 15, 2.4).rect(58, 13, 29, 2.6), 0.3); }
  else if (v === 1) { R.tube(P().m(10, 38).q(16, 54, 34, 46), '#23292a', 3); R.part(P().rr(2, 11, 15, 28, 5), c2, { d: 6, hw: 1.4 }); const b = R.part(P().rp([14, 12, 58, 9, 66, 4, 90, 4, 90, 46, 66, 46, 58, 41, 14, 38], 4), col, { d: 9, hw: 1.7 }); R.line(P().m(24, 11).l(24, 39).m(30, 11).l(30, 39).m(36, 10).l(36, 40).m(42, 10).l(42, 40), OUTLINE, 1.6, { a: 0.45, clip: b }); R.part(P().rr(86, 2, 11, 46, 4), c2, { d: 5, hw: 1.4 }); R.part(P().ell(93, 25, 3, 17), '#7fb0a6', T); if (o.mark) mark(R, o.mark, 70, 25, 8, C.bone, { a: 0.85 }); }
  else { R.tube(P().m(6, 9).l(44, 9).l(60, 25), c2, 5); R.part(P().rr(1, 2, 20, 14, 3), '#23292a', { d: 4 }); R.part(P().circ(46, 9, 6), C.steelL, S); R.part(P().circ(76, 26, 22), col, { d: 7, hw: 1.7, ao: 0.4 }); R.part(P().circ(76, 26, 16), '#9a7b3a', { d: 5, hw: 1.2, inset: true, out: false }); glint(R, P().ell(70, 20, 6, 3.4, false, -0.7), 0.6); R.line(P().m(76, 14).l(76, 38).m(64, 26).l(88, 26), C.ink, 1, { a: 0.6 }); R.part(P().rr(24, 20, 24, 17, 3), '#23292a', M); if (o.mark) mark(R, o.mark, 36, 28.5, 5, TEAL); }
}};
