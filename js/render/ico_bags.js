// FOGLINE — item icons of js/data/cat/bags.js: rigs and backpacks (bg_*, front view) and the keys of the locked containers (key_*).
// Repeated pouches, buckles and holes are one shape with many subpaths: that keeps a full vest within the paint budget.
import { D, P, C, OUTLINE, TAU, shade, tintOr, pal, sym, symR, mx, hash, stitch, webbing, zipper, glint, mark, word, weaveTex, ribsTex, EMBLEMS, NOO } from './iconkit.js';

// =============================================================================================
// Shared
const ST = '#98a19d', BR = '#bf9343', IR = '#5d6461';
/** Readable ink on a ground colour. */
const inkOn = (c) => (pal(c).lum > 0.42 ? '#241d17' : C.bone);
/** One shape made of many: list of [x, y] → f(shape, x, y). */
const many = (list, f) => { const s = P(); for (const a of list) f(s, ...a); return s; };
/** n equal boxes between x0 and x1: [[x, w], …] */
const split = (x0, x1, n, gap) => { const w = (x1 - x0 - gap * (n - 1)) / n; return Array.from({ length: n }, (_, i) => [x0 + i * (w + gap), w]); };

/** A row of pouches: bodies, flaps and buckles. f: flap height share (0 = open top), b: buckle, e: elastic pull tabs. */
function pouches(R, cells, y, h, col, o = NOO) {
  const r = o.r != null ? o.r : 3, fh = h * (o.f != null ? o.f : 0.38);
  R.part(many(cells, (s, x, w) => s.rr(x, y, w, h, r)), shade(col, o.k || 0), { d: o.d || 4.5, ao: 0.45 });
  if (o.f === 0) {
    R.part(many(cells, (s, x, w) => s.rr(x + w * 0.14, y - h * 0.16, w * 0.72, h * 0.3, 2)), o.in || '#30363a', { d: 2, hw: 0.8 });
    R.part(many(cells, (s, x, w) => s.rr(x, y + h * 0.1, w, h * 0.9, r)), shade(col, o.k || 0), { d: o.d || 4.5 });
  } else R.part(many(cells, (s, x, w) => s.rp([x - 0.8, y - 1, x + w + 0.8, y - 1, x + w + 0.8, y + fh, x + w / 2, y + fh + (o.pt != null ? o.pt : 3), x - 0.8, y + fh], [2, 2, 3, 3, 3])), shade(col, (o.k || 0) + 0.09), { d: 3, hw: 0.9, ao: 0.35 });
  if (o.b !== false && R.lod > 30) R.part(many(cells, (s, x, w) => s.rr(x + w / 2 - 2.4, y + fh - 0.5, 4.8, 6.4, 1.4)), o.bc || C.rubber, { d: 1.2, hw: 0.7, line: false });
}
/** Mirrored pair of straps from a list of flat points of the left one. */
function pair(R, cx, pts, r, col, o) { const m = mx(cx), q = pts.map((v, i) => (i % 2 ? v : m(v))); return R.part(P().rp(pts, r).rp(q, r), col, o || { d: 3 }); }
function patch(R, o, x, y, w, h, def) {
  if (!o.mark) return;
  const g = tintOr(def, '#2c3231');
  R.part(P().rr(x, y, w, h, 2), g, { d: 1.4, hw: 0.7, hl: 0.5, ao: 0.3 });
  mark(R, o.mark, x + w / 2, y + h / 2, Math.min(w * 0.46, h * 0.4), o.mark === 'cross' ? C.medteal : inkOn(g));
}

// =============================================================================================
// Rigs
D.bg_belt = { w: 176, h: 92, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#7a5636'), c2 = tintOr(o.tint2, shade(col, -0.35));
  const belt = R.part(P().rr(1, v === 1 ? 30 : 16, 174, v === 1 ? 17 : 20, 4), c2, { d: 5 });
  if (v === 0) {                                    // one deep pouch with a long flap and a knife in its sheath
    R.part(P().rp([132, 24, 152, 24, 149, 74, 142, 86, 135, 74], [3, 3, 4, 4, 4]), shade(col, -0.22), { d: 4, ao: 0.4 });
    R.part(P().rr(136, 4, 12, 26, 4), C.wood, { d: 3 });
    R.part(P().rp([24, 22, 120, 22, 124, 82, 112, 91, 32, 91, 20, 82], 8), col, { d: 8, ao: 0.45 });
    const f = R.part(P().rp([20, 12, 124, 12, 126, 48, 72, 68, 18, 48], [6, 6, 10, 14, 10]), shade(col, 0.09), { d: 6, ao: 0.45 });
    stitch(R, P().m(26, 46).l(72, 61).l(118, 46), f, 0.35);
    R.part(P().circ(72, 60, 5.5), C.brass, { d: 2 });
    mark(R, o.mark, 72, 36, 13, inkOn(col), { a: 0.75 });
  } else if (v === 1) {                             // zipped waist bag
    R.part(P().rr(1, 26, 13, 25, 3), C.rubber, { d: 3 });
    const b = R.part(P().rp([30, 14, 146, 14, 162, 34, 150, 74, 128, 88, 48, 88, 26, 74, 14, 34], [16, 16, 14, 14, 20, 20, 14, 14]), col, { d: 9, ao: 0.4 });
    zipper(R, P().m(28, 32).q(88, 20, 148, 32), 142, 30, C.steelL);
    const p = R.part(P().rp([40, 46, 136, 46, 134, 72, 118, 81, 58, 81, 42, 72], 8), shade(col, 0.09), { d: 5, ao: 0.4 });
    zipper(R, P().m(48, 53).l(128, 53), 52, 53, C.steelL);
    mark(R, o.mark, 88, 67, 11, C.bone, { a: 0.9 }); stitch(R, P().m(46, 70).q(88, 84, 130, 70), p, 0.3); if (!o.mark) glint(R, P().rr(34, 20, 60, 2.4, 1), 0.16, b);
  } else if (v === 2) {                             // tool belt: open leather pockets, tools standing in them
    R.part(P().rr(82, 11, 14, 30, 2), C.steel, { d: 3 });
    R.part(P().rr(34, 0, 9, 34, 4).rr(48, 5, 8, 30, 4), c2 === col ? C.rust : '#a8452f', { d: 3 });
    R.part(P().rr(122, 3, 9, 34, 4).rr(137, 8, 8, 30, 4), C.amber, { d: 3 });
    R.part(P().rp([18, 28, 72, 28, 68, 84, 24, 84], [4, 4, 12, 12]).rp([106, 28, 160, 28, 156, 78, 112, 78], [4, 4, 12, 12]), col, { d: 6, ao: 0.45 });
    R.part(P().rp([28, 48, 62, 48, 60, 80, 31, 80], [3, 3, 9, 9]).rp([116, 46, 150, 46, 148, 74, 119, 74], [3, 3, 9, 9]), shade(col, 0.12), { d: 4, ao: 0.4 });
    R.tube(P().m(82, 34).l(82, 56).q(89, 70, 96, 56).l(96, 34), shade(col, -0.1), 6);
    R.fill(many([[24, 34], [66, 34], [112, 34], [154, 34]], (s, x, y) => s.circ(x, y, 2)), C.brass);
  } else if (v === 3) {                             // three stiff cartridge boxes
    R.part(P().rr(0, 10, 13, 32, 3).rr(3.5, 15, 6, 22, 1, true), C.brass, { d: 3 });
    pouches(R, split(18, 168, 3, 7), 8, 78, col, { f: 0.52, pt: 8, b: false, d: 7, r: 6 });
    R.part(many([[39.7], [92], [146]], (s, x) => s.circ(x, 60, 4.4)), C.brass, { d: 1.6 });
    mark(R, o.mark, 93, 30, 11, inkOn(col), { a: 0.7 });
  } else {                                          // a row of loops with cork floats or cartridges in them
    const xs = split(22, 168, 7, 4);
    R.part(P().rr(0, 9, 13, 34, 3).rr(3.5, 14, 6, 24, 1, true), C.steelL, { d: 3 });
    R.part(many(xs, (s, x, w) => s.rr(x, 0, w, 88, 7)), tintOr(o.tint2, '#c8692e'), { d: 5, ao: 0.45 });
    R.part(P().rr(16, 26, 158, 32, 4), col, { d: 6, ao: 0.4 });
    R.line(many(xs, (s, x, w) => s.m(x - 2, 27).l(x - 2, 57).m(x + w + 2, 27).l(x + w + 2, 57)), OUTLINE, 1.2, { a: 0.5 });
    R.line(P().m(20, 31).l(170, 31).m(20, 53).l(170, 53), shade(col, 0.4), 0.8, { a: 0.5 });
  }
}};

D.bg_chest = { w: 100, h: 96, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, C.olive), c2 = tintOr(o.tint2, shade(col, -0.24));
  if (v === 0) {                                    // three open magazine pouches on a light band
    pair(R, 50, [16, 0, 27, 0, 29, 46, 18, 46], 2, c2);
    R.part(P().rr(15, 16, 13, 7, 1.6).rr(72, 16, 13, 7, 1.6), C.rubber, { d: 1.5, hw: 0.8 });
    R.part(P().rr(2, 44, 96, 26, 4), c2, { d: 5 });
    pouches(R, split(8, 92, 3, 3), 40, 54, col, { f: 0, b: false, in: '#3a4144', d: 6 });
    R.part(many([[21], [50], [79]], (s, x) => s.rr(x - 4, 26, 8, 14, 3)), tintOr(o.tint2, C.flare), { d: 2, ao: 0.3 });
    R.line(many([[21], [50], [79]], (s, x) => s.m(x, 40).l(x, 88)), OUTLINE, 1.6, { a: 0.35 });
    mark(R, o.mark, 50, 72, 9, C.bone, { a: 0.9 });
  } else if (v === 1) {                             // straps crossed over the chest, two square pockets
    R.tube(P().m(12, 2).l(84, 56), c2, 11, { cap: 'butt' }); R.tube(P().m(88, 2).l(16, 56), c2, 11, { cap: 'butt' });
    R.part(P().rr(39, 17, 22, 20, 4), C.rubber, { d: 3, ao: 0.4 });
    R.part(P().rr(1, 46, 98, 38, 5), shade(col, -0.12), { d: 5 });
    pouches(R, [[6, 40], [54, 40]], 48, 45, col, { d: 7, r: 5, f: 0.4 });
    mark(R, o.mark, 50, 27, 8, C.bone);
  } else if (v === 2) {                             // wide halter, a row of four over a long document pocket
    R.part(P().rp([10, 42, 20, 0, 36, 0, 40, 22, 60, 22, 64, 0, 80, 0, 90, 42], [3, 5, 5, 8, 8, 5, 5, 3]), c2, { d: 6 });
    R.part(P().rr(2, 32, 96, 58, 6), col, { d: 6 });
    const p = R.part(P().rr(8, 36, 84, 19, 3), shade(col, 0.08), { d: 4, ao: 0.4 });
    zipper(R, P().m(13, 41).l(87, 41), 78, 41, C.steelL);
    pouches(R, split(6, 94, 4, 2.6), 60, 35, col, { d: 4.5, f: 0.36 });
    mark(R, o.mark, 30, 48.5, 5.5, C.bone, { clip: p });
  } else if (v === 3) {                             // one shoulder strap, one big and one small pouch
    R.tube(P().m(24, 54).c(26, 14, 60, 2, 88, 4), c2, 13, { cap: 'butt' });
    R.part(P().rr(46, 6, 17, 13, 3), C.rubber, { d: 2, ao: 0.4 });
    R.part(P().rr(60, 40, 40, 15, 3), c2, { d: 3 });
    R.part(P().rp([4, 38, 72, 34, 76, 90, 8, 94], [9, 9, 9, 9]), col, { d: 8 });
    const f = R.part(P().rp([2, 36, 73, 32, 75, 58, 40, 66, 5, 62], [7, 7, 6, 8, 6]), shade(col, 0.09), { d: 5, ao: 0.4 });
    pouches(R, [[72, 24]], 46, 36, shade(col, -0.05), { d: 4 });
    R.part(P().rr(34, 57, 12, 13, 2.4), C.rubber, { d: 2 });
    mark(R, o.mark, 38, 47, 8, C.bone, { clip: f });
  } else {                                          // hand-sewn bib with tie cords
    R.tube(P().m(20, 30).q(14, 6, 32, 2).m(80, 30).q(86, 6, 68, 2), c2, 5.5);
    R.tube(P().m(8, 72).q(-2, 80, 4, 94).m(92, 72).q(102, 80, 96, 94), c2, 5);
    const b = R.part(P().rp([14, 22, 86, 22, 94, 88, 6, 88], [8, 8, 10, 10]), col, { d: 7, tex: weaveTex });
    R.part(many(split(13, 87, 3, 3), (s, x, w) => s.rr(x, 56, w, 28, 3)), shade(col, 0.1), { d: 4, ao: 0.4 });
    R.part(P().rp([22, 30, 50, 29, 50, 49, 21, 50], 2), tintOr(o.tint2, '#8b4a37'), { d: 3, ao: 0.35 });
    stitch(R, P().m(25, 33).l(47, 32).l(47, 46).l(24, 47).z(), null, 0.6);
    R.part(P().rp([58, 32, 80, 30, 81, 47, 59, 48], 2), shade(col, -0.2), { d: 3, ao: 0.35 });
    R.line(P().m(18, 61).l(82, 61), shade(col, 0.6), 1, { a: 0.6, dash: [3, 2.4], clip: b });
    mark(R, o.mark, 50, 72, 8, inkOn(col), { a: 0.8 });
  }
}};

/** Outline of a sleeveless vest: neck depth nd, hem width. */
const vestShape = (nd, hem = 6) => P().rp(sym(48, [48, nd, 37, 8, 32, 1, 17, 5, 22, 30, 10, 42, hem, 96, 48, 98]), symR([10, 4, 4, 5, 10, 7, 6, 2]));
D.bg_vest = { w: 96, h: 100, v: 6, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#918563'), c2 = tintOr(o.tint2, '#c9a13b'), X = mx(48);
  if (v === 4) {                                    // bib apron of leather
    R.tube(P().m(28, 20).c(24, -8, 72, -8, 68, 20), c2, 5.5);
    R.tube(P().m(8, 56).l(0, 74).m(88, 56).l(96, 74), c2, 5);
    const b = R.part(P().rp(sym(48, [48, 13, 26, 13, 23, 38, 6, 52, 9, 97, 48, 98]), symR([1, 5, 8, 6, 6, 1])), col, { d: 9 });
    const p = R.part(P().rr(17, 58, 62, 31, 5), shade(col, 0.1), { d: 5, ao: 0.45 });
    R.line(P().m(38, 59).l(38, 88).m(60, 59).l(60, 88), OUTLINE, 1.5, { a: 0.5, clip: p });
    R.part(P().rr(42, 50, 6, 20, 2).rr(24, 47, 5, 22, 2), C.steelL, { d: 2, ao: 0.3 });
    R.part(P().rr(17, 65, 62, 24, 5), shade(col, 0.1), { d: 5, line: false });
    R.line(P().m(38, 66).l(38, 88).m(60, 66).l(60, 88), OUTLINE, 1.5, { a: 0.5, clip: p });
    R.fill(many([[28, 19], [68, 19], [20, 62], [76, 62], [20, 85], [76, 85]], (s, x, y) => s.circ(x, y, 2.2)), C.brass);
    stitch(R, P().m(27, 40).l(69, 40), b, 0.4); mark(R, o.mark, 48, 33, 10, inkOn(col), { a: 0.7 });
    return;
  }
  R.part(P().rp([36, 4, 60, 4, 56, 34, 40, 34], 4), shade(col, -0.45), { d: 2 });
  const b = R.part(vestShape(v === 5 ? 20 : v === 3 ? 22 : 44), col, { d: 8 });
  const mid = () => { R.line(P().m(48, 20).l(48, 97), OUTLINE, 2.2, { a: 0.7, clip: b }); };
  if (v === 0) {                                    // angler's vest: many little pockets, a patch of fleece with flies
    mid();
    R.part(P().rr(17, 36, 21, 16, 3), tintOr(o.tint2, '#d9cfb4'), { d: 3, ao: 0.4 });
    R.fill(P().circ(23, 42, 2).circ(31, 46, 2), C.flare); R.fill(P().circ(28, 41, 1.8).circ(22, 48, 1.6), C.blue);
    pouches(R, [[58, 21]], 35, 18, col, { d: 3, f: 0.4, b: false });
    pouches(R, [[12, 30], [54, 30]], 59, 33, col, { d: 5, f: 0.34, bc: C.brass });
    R.tube(P().circ(64, 24, 4.5), C.steelL, 2);
    if (o.mark) mark(R, o.mark, 69, 45, 5, inkOn(col));
  } else if (v === 1) {                             // reflective work vest
    R.fill(P().poly([21, 0, 32, 0, 32, 60, 21, 60]).poly([X(21), 0, X(32), 0, X(32), 60, X(21), 60]).rect(0, 60, 96, 11).rect(0, 78, 96, 8), c2, { clip: b, a: 0.96 });
    R.fill(P().rect(24.8, 0, 3.4, 60).rect(67.8, 0, 3.4, 60).rect(0, 64, 96, 3.4), C.bone, { clip: b, a: 0.85 });
    mid();
    R.part(P().rr(57, 34, 17, 20, 2), shade(col, 0.06), { d: 3, ao: 0.45 });
    R.part(P().rr(59, 28, 5, 16, 2), C.rubber, { d: 1.5 });
    R.part(P().rr(13, 79, 28, 15, 3).rr(55, 79, 28, 15, 3), shade(col, 0.04), { d: 3, ao: 0.45 });
    mark(R, o.mark, 31, 44, 9, inkOn(col), { a: 0.85 });
  } else if (v === 2) {                             // pocket vest in three rows
    mid();
    pouches(R, [[17, 25], [54, 25]], 33, 16, col, { d: 3, f: 0.42, b: false });
    pouches(R, [[13, 29], [54, 29]], 53, 18, shade(col, 0.03), { d: 4, f: 0, b: false, in: c2 });
    pouches(R, [[10, 32], [54, 32]], 74, 21, col, { d: 4, f: 0.4, bc: C.steelL });
    if (o.mark) patch(R, o, 59, 35, 15, 12, c2);
  } else if (v === 3) {                             // float vest: foam bars and webbing
    const bars = [[33, 15], [51, 15], [69, 15], [84, 11]];
    R.part(many(bars, (s, y, h) => s.rr(12, y, 34, h, 6).rr(50, y, 34, h, 6)), shade(col, 0.07), { d: 5, ao: 0.4 });
    R.part(P().rr(6, 45, 84, 7, 1.5).rr(5, 63, 86, 7, 1.5), c2, { d: 2, ao: 0.4 });
    R.part(P().rr(41, 42.5, 14, 12, 2.5).rr(41, 60.5, 14, 12, 2.5), C.rubber, { d: 2, ao: 0.3 });
    R.fill(P().rr(19, 10, 10, 8, 2).rr(67, 10, 10, 8, 2), C.bone, { a: 0.8, clip: b });
    mark(R, o.mark, 68, 76, 6, inkOn(col), { a: 0.8 });
  } else {                                          // padded winter vest with a stand-up collar
    const q = P(); for (let i = 0; i < 9; i++) q.m(-20 + i * 18, 100).l(30 + i * 18, 0).m(-20 + i * 18, 0).l(30 + i * 18, 100);
    R.line(q, OUTLINE, 1.1, { a: 0.3, clip: b }); R.line(q, shade(col, 0.4), 0.7, { a: 0.25, clip: b });
    R.part(P().rp([31, 3, 65, 3, 60, 23, 48, 27, 36, 23], [5, 5, 5, 3, 5]), c2, { d: 5, ao: 0.4 });
    R.line(P().m(48, 26).l(48, 97), OUTLINE, 2, { a: 0.7, clip: b });
    pouches(R, [[12, 29], [55, 29]], 62, 27, shade(col, -0.06), { d: 4, f: 0.32, b: false });
    R.part(many([[36], [50], [64], [78]], (s, y) => s.circ(48, y, 3.6)), C.brass, { d: 1.4 });
    mark(R, o.mark, 68, 44, 8, inkOn(col), { a: 0.8 });
  }
}};

D.bg_lbv = { w: 80, h: 104, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, C.ranger), c2 = tintOr(o.tint2, shade(col, -0.22)), X = mx(40);
  if (v === 0) {                                    // braces on a belt
    pair(R, 40, [10, 2, 23, 0, 25, 74, 13, 74], 3, c2, { d: 4 });
    R.part(P().rr(12, 22, 56, 9, 2), c2, { d: 3 });
    R.part(P().rr(11, 40, 14, 8, 2).rr(55, 40, 14, 8, 2), C.steel, { d: 2 });
    R.part(P().rr(0, 68, 80, 15, 3), shade(col, -0.15), { d: 4 });
    pouches(R, [[2, 24], [54, 24]], 62, 40, col, { d: 5, r: 4 });
    R.part(P().rr(31, 65, 18, 21, 3).rr(35, 69, 10, 13, 1.5, true), C.brass, { d: 3 });
    patch(R, o, 32, 18, 16, 16, o.tint2);
    return;
  }
  if (v === 4) {                                    // diver's or harpooner's harness: rings, wide straps, thigh pouches
    R.tube(P().m(14, 2).l(62, 62).m(66, 2).l(18, 62), c2, 12, { cap: 'butt' });
    R.part(P().rr(1, 54, 78, 15, 4), c2, { d: 5 });
    R.tube(P().m(22, 68).l(19, 84).m(58, 68).l(61, 84), c2, 6);
    pouches(R, [[2, 27], [51, 27]], 74, 28, col, { d: 5, r: 4 });
    R.tube(P().circ(40, 33, 9.5), C.steelL, 5);
    R.part(P().rr(32, 51, 16, 21, 3), C.brass, { d: 3, ao: 0.4 });
    R.part(P().rr(5, 34, 12, 23, 4).rr(63, 34, 12, 23, 4), col, { d: 4, ao: 0.4 });
    mark(R, o.mark, 40, 61, 6, '#2b2118');
    return;
  }
  pair(R, 40, [12, 2, 27, 0, 30, 30, 9, 34], [4, 4, 2, 3], c2, { d: 5 });
  const b = R.part(P().rp(sym(40, [40, 30, 30, 22, 14, 22, 5, 38, 4, 100, 40, 102]), symR([4, 5, 5, 6, 6, 1])), v === 1 ? shade(col, -0.14) : col, { d: 7 });
  if (v === 1) {                                    // net vest, six pouches
    if (R.lod > 34) { const g = P(); for (let x = 6; x < 78; x += 5) g.m(x, 20).l(x, 102); for (let y = 26; y < 102; y += 5) g.m(2, y).l(78, y); R.line(g, OUTLINE, 0.9, { a: 0.45, clip: b }); }
    R.line(P().m(40, 28).l(40, 101), OUTLINE, 2.2, { a: 0.7, clip: b });
    pouches(R, [[8, 27], [45, 27]], 35, 19, col, { d: 4, b: false });
    pouches(R, [[7, 28], [45, 28]], 57, 19, col, { d: 4, b: false });
    pouches(R, [[6, 29], [45, 29]], 79, 21, col, { d: 4, bc: tintOr(o.tint2, C.steelL) });
    if (o.mark) patch(R, o, 12, 7, 15, 13, c2);
  } else if (v === 2) {                             // assault panel: admin pocket, webbing, four long pouches, side wings
    R.part(P().rr(0, 56, 9, 34, 3).rr(71, 56, 9, 34, 3), shade(col, -0.2), { d: 3 });
    R.tube(P().m(33, 22).q(40, 13, 47, 22), C.rubber, 4);
    webbing(R, 9, 71, 30, 4.5, col, b); webbing(R, 9, 71, 50, 4.5, col, b);
    const p = R.part(P().rr(22, 33, 48, 16, 3), shade(col, 0.1), { d: 4, ao: 0.4 });
    zipper(R, P().m(26, 38).l(66, 38), 62, 38, C.steelL);
    R.part(P().rr(8, 27, 11, 25, 3), '#2f3638', { d: 3, ao: 0.4 }); R.tube(P().m(15.5, 27).l(15.5, 8), '#2b3032', 3);
    pouches(R, split(8, 72, 4, 2.2), 60, 39, col, { d: 4.5, f: 0.34 });
    if (o.mark) patch(R, o, 27, 40, 22, 11, c2);
  } else {                                          // the big one: three rows, shoulder pads, bottles at the sides
    R.part(P().rr(0, 60, 13, 40, 6).rr(67, 60, 13, 40, 6), c2, { d: 5 });
    R.part(P().rr(1.5, 53, 10, 10, 3).rr(68.5, 53, 10, 10, 3), C.steelD, { d: 2.4 });
    R.part(P().rr(10, 5, 18, 17, 5).rr(52, 5, 18, 17, 5), shade(col, 0.08), { d: 4, ao: 0.4 });
    pouches(R, split(11, 69, 3, 2.4), 30, 19, col, { d: 3, b: false });
    pouches(R, [[11, 28], [41, 28]], 52, 21, shade(col, 0.03), { d: 4, bc: C.steelL });
    pouches(R, split(14, 66, 3, 2.4), 77, 24, col, { d: 4 });
    if (o.mark) patch(R, o, 32, 4, 16, 15, c2);
  }
}};

D.bg_plate = { w: 92, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#4f574a'), c2 = tintOr(o.tint2, '#7b8584'), dk = shade(col, -0.22), X = mx(46);
  pair(R, 46, [17, 1, 32, 0, 34, 28, 19, 30], [4, 4, 2, 2], dk, { d: 4 });
  R.part(P().rr(16.5, 9, 16, 8, 2).rr(59.5, 9, 16, 8, 2), v === 1 ? C.brass : C.rubber, { d: 2 });
  if (v !== 1) R.part(P().rr(0, 48, 17, 32, 4).rr(75, 48, 17, 32, 4), dk, { d: 4 });
  if (v === 3) {                                    // collar and groin plate
    R.part(P().rp([32, 78, 60, 78, 56, 100, 36, 100], [2, 2, 8, 8]), dk, { d: 4 });
    R.tube(P().m(27, 20).c(26, 4, 66, 4, 65, 20), shade(col, 0.05), 9);
  }
  const hem = v === 3 ? 86 : 97;
  R.part(P().rp(sym(46, [46, 22, 34, 18, 20, 20, 10, 38, 10, hem - 4, 46, hem]), symR([4, 5, 6, 6, 7, 1])), col, { d: 8 });
  if (v === 0) {                                    // bare steel plate over three pouches
    const s = R.part(P().rp([24, 26, 68, 26, 76, 36, 76, 60, 16, 60, 16, 36], [6, 6, 5, 4, 4, 5]), c2, { d: 7, hw: 1.5, ao: 0.45 });
    glint(R, P().poly([26, 28, 40, 28, 28, 58, 19, 58]), 0.12, s);
    R.part(many([[23, 34], [69, 34], [22, 54], [70, 54]], (q, x, y) => q.circ(x, y, 2.6)), C.steelL, { d: 1.2, hw: 0.8 });
    mark(R, o.mark, 46, 43, 10, inkOn(c2), { a: 0.75 });
    pouches(R, split(12, 80, 3, 2.6), 64, 31, col, { d: 5 });
  } else if (v === 1) {                             // riveted boiler plates on leather
    const pl = [[14, 24, 31, 22], [47, 24, 31, 22], [12, 48, 33, 21], [47, 48, 33, 21], [13, 71, 66, 12]];
    R.part(many(pl, (s, x, y, w, h) => s.rr(x, y, w, h, 2)), c2, { d: 5, hw: 1.3, ao: 0.5 });
    R.fill(many(pl, (s, x, y, w, h) => { for (const [a, c] of [[3, 3.4], [w - 3, 3.4], [3, h - 3.4], [w - 3, h - 3.4]]) s.circ(x + a, y + c, 1.7); }), shade(c2, -0.6), { a: 0.9 });
    if (!o.mark) R.fill(P().rect(20, 40, 12, 3).rect(58, 62, 16, 3).rect(28, 78, 9, 3), C.rust, { a: 0.55 });
    pouches(R, [[14, 24], [54, 24]], 74, 24, col, { d: 4, bc: C.brass });
    mark(R, o.mark, 62, 35, 8, inkOn(c2), { a: 0.7 });
  } else if (v === 2) {                             // soft carrier with webbing and side pouches
    webbing(R, 16, 76, 40, 5, col); webbing(R, 16, 76, 49, 5, col);
    R.part(P().rr(24, 24, 44, 13, 3), shade(col, 0.09), { d: 3, ao: 0.4 });
    R.fill(P().rr(28, 27, 36, 7, 1.5), c2); mark(R, o.mark, 46, 30.5, 4.6, inkOn(c2));
    pouches(R, split(11, 81, 3, 2.6), 59, 35, col, { d: 5 });
    R.part(P().rr(1.5, 56, 11, 18, 2).rr(79.5, 56, 11, 18, 2), shade(col, -0.05), { d: 3 });
  } else if (v === 3) {
    R.part(P().rp([24, 27, 68, 27, 74, 36, 72, 54, 46, 58, 20, 54, 18, 36], [5, 5, 5, 4, 6, 4, 5]), c2, { d: 6, hw: 1.4, ao: 0.45 });
    mark(R, o.mark, 46, 41, 9.5, inkOn(c2), { a: 0.8 });
    pouches(R, split(11, 81, 4, 2.2), 60, 25, col, { d: 4, f: 0.4 });
  } else {                                          // hexagonal tiles above, pouches below
    const hx = [], r = 8.6; for (let j = 0; j < 3; j++) for (let i = 0; i < (j % 2 ? 3 : 4); i++) hx.push([21.5 + i * 16.4 + (j % 2 ? 8.2 : 0), 31 + j * 14]);
    R.part(many(hx, (s, x, y) => { const p = []; for (let k = 0; k < 6; k++) p.push(x + r * Math.sin(k * TAU / 6), y - r * Math.cos(k * TAU / 6)); s.poly(p); }), c2, { d: 3, hw: 1.2, ao: 0.4 });
    pouches(R, [[12, 33], [47, 33]], 68, 27, col, { d: 5, f: 0.36 });
    if (o.mark) patch(R, o, 38, 37, 16, 15, col);
  }
}};

// =============================================================================================
// Backpacks
D.bg_sack = { w: 78, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#3e5d6b'), c2 = tintOr(o.tint2, '#d9cfb4');
  if (v === 0) {                                    // gym sack
    R.tube(P().m(33, 18).c(4, 20, 2, 70, 9, 90).m(45, 18).c(74, 20, 76, 70, 69, 90), c2, 5);
    const b = R.part(P().m(26, 20).c(12, 30, 6, 50, 7, 84).q(8, 97, 20, 97).l(58, 97).q(70, 97, 71, 84).c(72, 50, 66, 30, 52, 20).z(), col, { d: 9 });
    R.part(P().rp([22, 4, 30, 8, 39, 3, 48, 8, 56, 4, 51, 22, 27, 22], 3), shade(col, 0.08), { d: 4 });
    R.line(P().m(30, 24).l(24, 44).m(39, 24).l(39, 40).m(48, 24).l(54, 44), OUTLINE, 1.4, { a: 0.35, clip: b });
    R.tube(P().m(26, 20).q(39, 25, 52, 20), c2, 5);
    if (o.mark) { R.part(P().rr(21, 52, 36, 27, 3), C.bone, { d: 2, ao: 0.3 }); mark(R, o.mark, 39, 65.5, 11, shade(col, -0.3)); }
    R.part(P().circ(10, 91, 4.5).circ(68, 91, 4.5), C.brass, { d: 1.6 });
  } else if (v === 1) {                             // shopping net
    R.tube(P().m(18, 40).c(18, -4, 60, -4, 60, 40), col, 5);
    const b = R.part(P().m(14, 38).c(-4, 60, 0, 98, 39, 98).c(78, 98, 82, 60, 64, 38).z(), shade(c2, -0.5), { d: 6, alpha: 0.8 });
    R.part(P().circ(24, 74, 15).circ(53, 78, 15), c2, { d: 6 }); R.part(P().rr(32, 44, 19, 30, 4), C.steel, { d: 5 });
    const g = P(); for (let i = -4; i < 13; i++) g.m(i * 9, 30).l(i * 9 + 46, 100).m(i * 9 + 20, 30).l(i * 9 - 26, 100);
    R.line(g, OUTLINE, 2.4, { a: 0.5, clip: b }); R.line(g, col, 1.5, { clip: b });
    R.tube(P().m(13, 39).q(39, 47, 65, 39), col, 4.5);
  } else if (v === 2) {                             // printed rice sack with rope straps
    R.tube(P().m(20, 14).c(0, 24, 0, 74, 12, 88).m(58, 14).c(78, 24, 78, 74, 66, 88), C.kraft, 6);
    const b = R.part(P().rp([12, 13, 66, 13, 71, 50, 68, 96, 10, 96, 7, 50], [4, 4, 14, 8, 8, 14]), col, { d: 8, tex: weaveTex });
    R.part(P().rp([14, 5, 22, 2, 39, 6, 56, 2, 64, 5, 63, 20, 15, 20], 3), shade(col, -0.08), { d: 4 });
    R.tube(P().m(13, 19).q(39, 25, 65, 19), C.kraft, 4.5);
    R.fill(P().rect(0, 32, 78, 5).rect(0, 82, 78, 5), c2, { clip: b, a: 0.9 });
    mark(R, o.mark || 'crane', 39, 59, 17, c2, { clip: b, a: 0.95 });
  } else {                                          // cloth bundle
    R.part(P().rp([28, 34, 6, 10, 20, 4, 40, 28], [4, 5, 6, 4]).rp([50, 34, 72, 10, 58, 4, 38, 28], [4, 5, 6, 4]), shade(col, 0.05), { d: 5 });
    const b = R.part(P().m(39, 30).c(14, 32, 0, 52, 4, 80).c(6, 98, 72, 98, 74, 80).c(78, 52, 64, 32, 39, 30).z(), col, { d: 10 });
    R.fill(many([[17, 58], [30, 78], [46, 62], [62, 76], [60, 52], [30, 48]], (s, x, y) => s.circ(x, y, 4.6).circ(x, y, 2.4, true)), c2, { clip: b, a: 0.85 });
    R.line(P().m(34, 36).q(22, 52, 12, 60).m(44, 36).q(56, 52, 66, 60).m(39, 38).l(39, 54), OUTLINE, 1.4, { a: 0.4, clip: b });
    R.part(P().rr(27, 22, 24, 17, 7), shade(col, 0.1), { d: 4, ao: 0.4 });
  }
}};

D.bg_sling = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#5f6c4c'), c2 = tintOr(o.tint2, shade(col, -0.28));
  if (v === 1) {                                    // slanting teardrop worn over one shoulder
    R.tube(P().m(74, 16).c(108, 30, 100, 78, 66, 88), c2, 8);
    R.part(P().rr(86, 44, 13, 15, 3), C.rubber, { d: 2, ao: 0.3 });
    const T = () => P(0.42, 42, 52);
    const b = R.part(T().m(42, -2).c(62, -4, 74, 30, 74, 66).c(74, 96, 64, 102, 42, 102).c(20, 102, 10, 96, 10, 66).c(10, 30, 22, -4, 42, -2).z(), col, { d: 9 });
    zipper(R, T().m(18, 42).c(24, 14, 60, 14, 66, 42)); const p = R.part(T().rp([18, 50, 66, 50, 66, 92, 18, 92], [9, 9, 12, 12]), shade(col, 0.09), { d: 5, ao: 0.4 });
    zipper(R, T().m(23, 57).l(61, 57)); R.part(T().rr(56, 55, 5, 11, 2), C.steelL, { d: 1.4, hw: 0.8 });
    mark(R, o.mark, 32, 73, 11, tintOr(o.tint2, C.bone), { clip: p });
    return;
  }
  if (v === 2) {                                    // drawing tube on a strap
    R.tube(P().m(16, 74).c(20, 4, 60, 0, 88, 24), c2, 7);
    const T = () => P(-0.72, 50, 56);
    R.part(T().rr(-8, 38, 112, 34, 5), col, { d: 9 });
    R.part(T().rr(84, 35, 24, 40, 5).rr(-12, 35, 14, 40, 5), shade(col, -0.3), { d: 7, ao: 0.4 });
    const l = R.part(T().rr(24, 40, 38, 26, 2), C.paper, { d: 3, ao: 0.3 });
    R.fill(T().rect(24, 44, 38, 5), tintOr(o.tint2, C.flare), { clip: l }); mark(R, o.mark, 45, 61, 7, C.ink, { rot: -0.72 });
    return;
  }
  R.tube(v === 0 ? P().m(14, 54).c(10, -14, 90, -14, 86, 54) : P().m(22, 46).c(20, -12, 80, -12, 78, 46), c2, 8.5);
  R.part(P().rr(v ? 71 : 79, 16, 13, 12, 2.5), C.steelL, { d: 2 });
  if (v === 0) {                                    // messenger bag with a big flap
    R.part(P().rp([3, 38, 97, 38, 95, 96, 5, 96], [6, 6, 10, 10]), col, { d: 8 });
    const f = R.part(P().rp([1, 32, 99, 32, 98, 76, 90, 83, 10, 83, 2, 76], [8, 8, 8, 8, 8, 8]), shade(col, 0.08), { d: 6, ao: 0.45 });
    stitch(R, P().m(7, 38).l(8, 77).l(92, 77).l(93, 38), f, 0.35);
    R.part(P().rr(22, 70, 9, 20, 2).rr(69, 70, 9, 20, 2), c2, { d: 2, ao: 0.4 });
    R.part(P().rr(20.5, 78, 12, 9, 2).rr(67.5, 78, 12, 9, 2), C.brass, { d: 2 });
    mark(R, o.mark, 50, 55, 16, C.bone, { clip: f, a: 0.92 });
  } else {                                          // square canvas mask bag
    R.part(P().rp([10, 28, 90, 28, 93, 96, 7, 96], [5, 5, 8, 8]), col, { d: 9, tex: weaveTex });
    const f = R.part(P().rp([8, 26, 92, 26, 92, 52, 50, 62, 8, 52], [5, 5, 4, 6, 4]), shade(col, 0.09), { d: 5, ao: 0.45 });
    stitch(R, P().m(12, 50).l(50, 58).l(88, 50), f, 0.35);
    R.part(P().circ(50, 57, 4.4), C.brass, { d: 1.6 });
    mark(R, o.mark, 50, 79, 13, tintOr(o.tint2, C.ink), { a: 0.8 });
    R.part(P().rr(2, 44, 11, 30, 3).rr(87, 44, 11, 30, 3), shade(col, -0.15), { d: 3 });
  }
}};

D.bg_duffel = { w: 132, h: 88, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#3e5d6b'), c2 = tintOr(o.tint2, shade(col, -0.35));
  if (v === 2) {                                    // sailor's kit bag, laced at the mouth
    const T = () => P(-0.2, 66, 46);
    R.tube(P().m(24, 66).c(30, 98, 96, 90, 118, 38), c2, 6);
    const b = R.part(T().rp([8, 24, 104, 18, 118, 30, 118, 64, 104, 76, 8, 70], [14, 10, 12, 12, 10, 14]), col, { d: 11 });
    R.part(T().rp([104, 26, 132, 16, 128, 47, 132, 78, 104, 68], [6, 4, 5, 4, 6]), shade(col, 0.07), { d: 5 });
    R.tube(T().m(107, 22).q(112, 47, 107, 72), c2, 6);
    R.part(T().ell(9, 47, 9, 24), shade(col, 0.12), { d: 4 });
    R.fill(T().rect(80, 0, 8, 100), c2, { clip: b, a: 0.8 }); mark(R, o.mark, 50, 48, 17, tintOr(o.tint2, C.bone), { rot: -0.2, clip: b, a: 0.9 });
    return;
  }
  if (v === 0) {
    R.part(P().rr(0, 24, 132, 60, 24), col, { d: 11 });
    R.line(P().m(20, 27).q(12, 54, 20, 82).m(112, 27).q(120, 54, 112, 82), OUTLINE, 1.5, { a: 0.45 });
    zipper(R, P().m(22, 31).l(110, 31), 102, 31, C.steelL);
  } else {
    R.part(P().rp([14, 18, 118, 18, 130, 40, 128, 86, 4, 86, 2, 40], [10, 10, 10, 8, 8, 10]), col, { d: 10 });
    zipper(R, P().m(12, 34).l(120, 34), 108, 34, C.steelL);
    R.part(P().rr(5, 50, 20, 30, 4).rr(107, 50, 20, 30, 4), shade(col, 0.07), { d: 4, ao: 0.4 });
    R.part(P().rr(2, 80, 128, 7, 3), C.rubber, { d: 2 });
  }
  R.part(P().rect(35, 24, 9, 60).rect(88, 24, 9, 60), c2, { d: 2, ao: 0.4 });
  R.tube(P().m(39.5, 40).c(40, -8, 92, -8, 92.5, 40), c2, 7);
  R.part(P().rr(56, 0.5, 20, 11, 4), shade(c2, 0.2), { d: 3 });
  const p = R.part(P().rr(48, 46, 36, 31, 4), shade(col, 0.1), { d: 4, ao: 0.4 });
  mark(R, o.mark, 66, 62, 11, C.bone, { clip: p }); if (!o.mark) zipper(R, P().m(52, 53).l(80, 53), 76, 53);
}};

D.bg_day = { w: 76, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#3e6470'), c2 = tintOr(o.tint2, shade(col, -0.28)), X = mx(38);
  if (v === 1) {                                    // stiff leather satchel
    R.part(P().rr(0, 34, 10, 52, 5).rr(66, 34, 10, 52, 5), c2, { d: 3 });
    R.tube(P().m(28, 9).q(38, -3, 48, 9), c2, 5);
    R.part(P().rr(6, 10, 64, 87, 6), shade(col, -0.18), { d: 7 });
    const f = R.part(P().rp([4, 7, 72, 7, 72, 72, 62, 82, 14, 82, 4, 72], [14, 14, 10, 10, 10, 10]), col, { d: 9, ao: 0.4 });
    glint(R, P().m(12, 44).c(10, 14, 20, 12, 36, 12).l(36, 15).c(22, 15, 15, 20, 16, 44).z(), 0.18, f);
    stitch(R, P().m(9, 70).l(17, 77).l(59, 77).l(67, 70), f, 0.45);
    R.part(P().rr(17, 58, 7, 36, 2).rr(52, 58, 7, 36, 2), c2, { d: 2, ao: 0.4 });
    R.part(P().rr(15, 83, 11, 8, 2).rr(50, 83, 11, 8, 2), C.brass, { d: 2 }); mark(R, o.mark, 38, 42, 13, tintOr(o.tint2, C.bone), { a: 0.8 });
    return;
  }
  if (v === 2) {                                    // roll-top dry bag
    R.part(P().rr(1, 34, 11, 54, 5).rr(64, 34, 11, 54, 5), C.rubber, { d: 4 });
    const b = R.part(P().rp([9, 18, 67, 18, 71, 92, 60, 98, 16, 98, 5, 92], [8, 8, 9, 9, 9, 9]), col, { d: 10 });
    glint(R, P().rr(13, 30, 5, 52, 2.5), 0.22, b);
    R.part(P().rr(5, 3, 66, 14, 6), shade(col, 0.1), { d: 5 }); R.part(P().rr(9, 14, 58, 8, 3), shade(col, -0.12), { d: 3 });
    R.part(P().rr(0, 7, 12, 15, 3).rr(64, 7, 12, 15, 3), C.rubber, { d: 2.5 });
    R.part(P().rect(34, 2, 8, 34), C.rubber, { d: 2, ao: 0.4 }); R.part(P().rr(31.5, 24, 13, 10, 2), c2, { d: 2 });
    R.fill(P().rect(0, 84, 76, 6), c2, { clip: b, a: 0.85 }); mark(R, o.mark, 38, 60, 16, tintOr(o.tint2, C.bone), { clip: b, a: 0.95 });
    return;
  }
  if (v === 3) {                                    // canvas rucksack: flap with two buckled straps, pockets at the sides
    R.part(P().rr(0, 48, 16, 44, 6).rr(60, 48, 16, 44, 6), shade(col, -0.08), { d: 5 });
    R.tube(P().m(30, 9).q(38, -3, 46, 9), c2, 5);
    R.part(P().rp([10, 16, 66, 16, 68, 97, 8, 97], [10, 10, 9, 9]), col, { d: 8, tex: weaveTex });
    R.part(P().rr(17, 64, 42, 29, 5), shade(col, 0.07), { d: 4, ao: 0.4 });
    const f = R.part(P().rp([7, 6, 69, 6, 70, 46, 62, 55, 14, 55, 6, 46], [14, 14, 8, 8, 8, 8]), shade(col, 0.1), { d: 7, ao: 0.45 });
    R.part(P().rr(21, 36, 7, 42, 2).rr(48, 36, 7, 42, 2), c2, { d: 2, ao: 0.45 });
    R.part(P().rr(18.5, 57, 12, 9, 2).rr(45.5, 57, 12, 9, 2), C.brass, { d: 2 }); mark(R, o.mark, 38, 27, 11, inkOn(col), { a: 0.75, clip: f });
    return;
  }
  R.part(P().rr(1, 24, 10, 62, 5).rr(65, 24, 10, 62, 5), c2, { d: 4 });
  R.tube(P().m(29, 10).q(38, -3, 47, 10), C.rubber, 5);
  if (v === 0) {                                    // round zipped pack in two colours
    R.part(P().m(6, 90).c(2, 30, 10, 6, 38, 6).c(66, 6, 74, 30, 70, 90).q(69, 98, 60, 98).l(16, 98).q(7, 98, 6, 90).z(), col, { d: 9 });
    zipper(R, P().m(13, 50).c(12, 20, 24, 16, 38, 16).c(52, 16, 64, 20, 63, 50), 60, 34, C.steelL);
    const p = R.part(P().rp([12, 56, 64, 56, 66, 93, 10, 93], [12, 12, 7, 7]), c2, { d: 6, ao: 0.4 });
    zipper(R, P().m(16, 64).l(60, 64), 54, 64, C.steelL);
    R.part(P().rp([38, 28, 46, 36, 38, 44, 30, 36], 2), c2, { d: 2, ao: 0.3 }); mark(R, o.mark, 38, 79, 9.5, inkOn(c2), { clip: p });
  } else {                                          // slim box pack for the office
    R.part(P().rp([9, 6, 67, 6, 70, 97, 6, 97], [9, 9, 6, 6]), col, { d: 8 });
    R.part(P().rr(13, 13, 50, 33, 4), shade(col, 0.07), { d: 4, ao: 0.35 }); zipper(R, P().m(62, 14).l(62, 44));
    R.part(P().rr(12, 51, 52, 40, 4), shade(col, 0.05), { d: 5, ao: 0.4 }); zipper(R, P().m(13, 60).l(63, 60), 20, 60, tintOr(o.tint2, C.steelL));
    R.fill(P().rect(6, 47, 64, 3), tintOr(o.tint2, C.steel), { a: 0.9 }); mark(R, o.mark, 38, 29, 9, tintOr(o.tint2, C.bone));
  }
}};

/** Rolled mat across x0..x1 with two straps. */
function roll(R, x0, x1, y, h, col, xs) {
  const s = R.part(P().rr(x0, y, x1 - x0, h, h * 0.48), col, { d: h * 0.32, ao: 0.4 });
  R.line(P().ell(x0 + h * 0.4, y + h / 2, h * 0.22, h * 0.38).ell(x0 + h * 0.4, y + h / 2, h * 0.08, h * 0.17), OUTLINE, 1, { a: 0.5, clip: s });
  R.part(many(xs.map((x) => [x]), (q, x) => q.rr(x, y - 1.5, 6.5, h + 3, 1.2)), C.rubber, { d: 2, hw: 0.8 });
}
D.bg_ruck = { w: 86, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#7d6a4f'), c2 = tintOr(o.tint2, shade(col, -0.24)), X = mx(43);
  if (v === 0) {                                    // hiking pack: lid, tall side pockets, front pocket, bottle
    R.part(P().rr(0, 38, 17, 50, 6).rr(69, 38, 17, 50, 6), c2, { d: 5 });
    R.part(P().rr(3, 28, 11, 18, 3), C.steelL, { d: 4 }); R.part(P().rr(0, 44, 17, 44, 6), c2, { d: 5 });
    R.part(P().rp([12, 16, 74, 16, 76, 97, 10, 97], [8, 8, 9, 9]), col, { d: 8 });
    R.part(P().rr(18, 54, 50, 36, 7), shade(col, 0.08), { d: 5, ao: 0.4 });
    zipper(R, P().m(23, 62).l(63, 62), 57, 62, C.steelL);
    R.part(P().rp([8, 3, 78, 3, 80, 30, 6, 30], [13, 13, 6, 6]), c2, { d: 6, ao: 0.45 });
    R.part(P().rr(24, 22, 6, 32, 1).rr(56, 22, 6, 32, 1), C.rubber, { d: 2, ao: 0.4 }); R.part(P().rr(21.5, 38, 11, 8, 2).rr(53.5, 38, 11, 8, 2), C.steel, { d: 1.6 });
    mark(R, o.mark, 43, 77, 9.5, inkOn(col), { a: 0.9 });
  } else if (v === 1) {                             // pack on an outer tube frame
    R.tube(P().m(13, 99).l(13, 12).q(13, 3, 22, 3).l(64, 3).q(73, 3, 73, 12).l(73, 99), tintOr(o.tint2, C.steelL), 6);
    R.tube(P().m(13, 92).l(73, 92).m(13, 14).l(73, 14), tintOr(o.tint2, C.steelL), 4.5);
    R.part(P().rr(5, 42, 12, 34, 5).rr(69, 42, 12, 34, 5), shade(col, -0.12), { d: 4 });
    R.part(P().rp([17, 24, 69, 24, 70, 75, 16, 75], 5), col, { d: 8 });
    pouches(R, [[20, 21], [45, 21]], 46, 25, col, { d: 4, bc: C.steelL });
    R.part(P().rp([14, 19, 72, 19, 74, 40, 12, 40], [8, 8, 5, 5]), shade(col, 0.09), { d: 5, ao: 0.4 });
    roll(R, 10, 76, 77, 16, '#8a5f43', [24, 56]); mark(R, o.mark, 43, 30, 8, inkOn(col), { a: 0.85 });
  } else if (v === 2) {                             // broad old canvas pack: bellies left and right
    R.part(P().rp([0, 40, 24, 36, 24, 92, 2, 90], [12, 3, 3, 14]).rp([86, 40, 62, 36, 62, 92, 84, 90], [12, 3, 3, 14]), shade(col, 0.03), { d: 7 });
    R.part(P().rp([17, 22, 69, 22, 72, 96, 14, 96], [6, 6, 12, 12]), col, { d: 8, tex: weaveTex });
    const f = R.part(P().rp([10, 10, 76, 10, 78, 40, 43, 50, 8, 40], [16, 16, 5, 10, 5]), shade(col, 0.1), { d: 7, ao: 0.45 });
    R.tube(P().m(33, 11).q(43, -1, 53, 11), c2, 5);
    R.part(P().rr(39.5, 36, 7.5, 48, 2).rr(8, 44, 6, 28, 2).rr(72, 44, 6, 28, 2), c2, { d: 2, ao: 0.45 });
    R.part(P().rr(37, 60, 12.5, 10, 2).rr(5.5, 56, 11, 8, 2).rr(69.5, 56, 11, 8, 2), C.brass, { d: 2 });
    mark(R, o.mark, 43, 25, 9, inkOn(col), { a: 0.75, clip: f });
  } else if (v === 3) {                             // pedlar's carrying frame of wood with a lashed load
    R.part(P().rp([10, 2, 17, 0, 22, 99, 14, 100], 2).rp([76, 2, 69, 0, 64, 99, 72, 100], 2), C.wood, { d: 3 });
    R.part(P().rr(12, 10, 62, 6, 2).rr(14, 91, 58, 6, 2), shade(C.wood, 0.1), { d: 2 });
    R.part(P().rr(17, 48, 52, 40, 3), col, { d: 7, ao: 0.4 });
    R.line(P().m(18, 58).l(68, 58).m(18, 68).l(68, 68).m(18, 78).l(68, 78), OUTLINE, 1.2, { a: 0.4 });
    R.part(P().rp([14, 24, 22, 18, 64, 18, 72, 24, 72, 44, 64, 50, 22, 50, 14, 44], 7), c2, { d: 6, ao: 0.4 });
    R.tube(P().m(28, 18).l(30, 88).m(58, 18).l(56, 88).m(14, 34).l(72, 34), '#c9b17f', 3.6);
    if (o.mark) { R.part(P().circ(43, 68, 11.5), C.bone, { d: 2, ao: 0.3 }); mark(R, o.mark, 43, 68, 8, C.ink); }
  } else {                                          // expedition: tall, roll on top, tie-down straps
    R.part(P().rr(1, 48, 15, 42, 6).rr(70, 48, 15, 42, 6), c2, { d: 5 });
    roll(R, 5, 81, 0, 17, tintOr(o.tint2, '#c8692e'), [20, 60]);
    R.part(P().rp([12, 24, 74, 24, 76, 97, 10, 97], [6, 6, 9, 9]), col, { d: 8 });
    R.part(P().rp([9, 15, 77, 15, 79, 36, 7, 36], [7, 7, 5, 5]), shade(col, 0.09), { d: 5, ao: 0.4 });
    R.part(P().rp([24, 42, 62, 42, 66, 88, 20, 88], [5, 5, 12, 12]), shade(col, -0.1), { d: 5, ao: 0.35 });
    R.tube(P().m(12, 50).l(26, 60).l(12, 70).l(26, 80).m(74, 50).l(60, 60).l(74, 70).l(60, 80), tintOr(o.tint2, C.bone), 2.6);
    R.part(P().rr(40, 28, 7, 24, 1), C.rubber, { d: 2, ao: 0.4 }); R.part(P().rr(37.5, 44, 12, 9, 2), C.steel, { d: 1.6 });
    mark(R, o.mark, 43, 70, 10, C.bone, { a: 0.92 });
  }
}};

D.bg_tac = { w: 84, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#4a5146'), c2 = tintOr(o.tint2, shade(col, -0.22));
  R.tube(P().m(32, 9).q(42, -4, 52, 9), C.rubber, 5);
  if (v === 0) {                                    // square issue pack, two big flapped pockets
    R.part(P().rr(0, 44, 15, 38, 5).rr(69, 44, 15, 38, 5), shade(col, -0.1), { d: 4 });
    const b = R.part(P().rr(9, 7, 66, 90, 9), col, { d: 9 });
    zipper(R, P().m(15, 42).l(15, 24).q(15, 13, 26, 13).l(58, 13).q(69, 13, 69, 24).l(69, 42), 66, 30, C.steelL);
    webbing(R, 18, 66, 39, 5, col, b);
    R.part(P().rr(26, 18, 32, 18, 3), c2, { d: 2, ao: 0.3 }); mark(R, o.mark, 42, 27, 7.6, o.mark === 'cross' ? C.medteal : inkOn(c2));
    pouches(R, [[13, 28], [43, 28]], 52, 38, col, { d: 6, f: 0.4, r: 5 });
  } else if (v === 1) {                             // assault pack: domed top pocket, webbing, wide lower pocket, side straps
    R.part(P().rp([8, 8, 76, 8, 80, 96, 4, 96], [18, 18, 8, 8]), col, { d: 9 });
    const t = R.part(P().rp([16, 14, 68, 14, 70, 40, 14, 40], [12, 12, 4, 4]), shade(col, 0.08), { d: 5, ao: 0.4 });
    zipper(R, P().m(19, 32).q(20, 20, 42, 20).q(64, 20, 65, 32), 62, 26, C.steelL);
    webbing(R, 13, 71, 44, 4.6, col); webbing(R, 13, 71, 52, 4.6, col);
    const p = R.part(P().rr(11, 60, 62, 31, 6), shade(col, 0.06), { d: 5, ao: 0.4 }); webbing(R, 16, 68, 72, 5, col, p); webbing(R, 16, 68, 81, 5, col, p); zipper(R, P().m(16, 66).l(68, 66));
    R.part(P().rr(0, 46, 14, 7, 2).rr(70, 46, 14, 7, 2).rr(0, 72, 14, 7, 2).rr(70, 72, 14, 7, 2), C.rubber, { d: 2 });
    R.fill(P().rr(30, 25, 24, 11, 2), c2, { clip: t }); mark(R, o.mark, 42, 30.5, 5.4, inkOn(c2));
  } else {                                          // cargo pack: straps across, tubular pocket in the middle, round side pods
    R.part(P().rr(0, 26, 20, 28, 8).rr(64, 26, 20, 28, 8).rr(0, 58, 20, 34, 8).rr(64, 58, 20, 34, 8), shade(col, -0.05), { d: 6 });
    R.part(P().rr(11, 6, 62, 91, 10), col, { d: 8 });
    R.part(P().rr(27, 34, 30, 56, 9), shade(col, 0.1), { d: 7, ao: 0.45 }); zipper(R, P().m(42, 40).l(42, 84), 42, 44, C.steelL);
    R.part(P().rr(7, 28, 70, 7, 1.5).rr(7, 62, 70, 7, 1.5), c2, { d: 2, ao: 0.45 });
    R.part(P().rr(15, 26, 10, 11, 2).rr(59, 26, 10, 11, 2).rr(15, 60, 10, 11, 2).rr(59, 60, 10, 11, 2), C.rubber, { d: 2 });
    R.part(P().rr(26, 11, 32, 14, 3), shade(col, -0.2), { d: 2 }); mark(R, o.mark, 42, 18, 6.4, C.bone);
  }
}};

D.bg_case = { w: 80, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#9f7d52'), c2 = tintOr(o.tint2, '#6f4631');
  if (v === 0) {                                    // wicker basket with a rope harness
    R.tube(P().m(12, 26).c(-6, 44, -4, 84, 14, 92).m(68, 26).c(86, 44, 84, 84, 66, 92), c2, 6);
    R.part(P().ell(40, 18, 34, 14), shade(col, -0.5), { d: 4 });
    R.part(P().circ(28, 14, 11).circ(49, 12, 12), '#5f7a45', { d: 5 });
    const b = R.part(P().m(6, 18).q(40, 42, 74, 18).l(66, 90).q(64, 98, 54, 98).l(26, 98).q(16, 98, 14, 90).z(), col, { d: 9 });
    const g = P(), g2 = P(); for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) (i + j) % 2 ? g.rect(4 + i * 8.4, 30 + j * 11.4, 7, 9) : g2.rect(4 + i * 8.4, 30 + j * 11.4, 7, 9);
    R.fill(g, shade(col, -0.45), { a: 0.75, clip: b }); R.fill(g2, shade(col, 0.35), { a: 0.35, clip: b });
    R.tube(P().m(6, 18).q(40, 42, 74, 18), shade(col, 0.12), 7);
    if (o.mark) { R.part(P().rr(25, 50, 30, 22, 2), C.bone, { d: 2, ao: 0.35 }); mark(R, o.mark, 40, 61, 9, C.ink); }
  } else if (v === 1) {                             // ribbed shell
    R.part(P().rr(0, 24, 10, 60, 5).rr(70, 24, 10, 60, 5), C.rubber, { d: 3 }); R.tube(P().m(30, 9).q(40, -4, 50, 9), C.rubber, 5.5);
    const b = R.part(P().rp([12, 6, 68, 6, 75, 14, 75, 90, 68, 98, 12, 98, 5, 90, 5, 14], 5), col, { d: 9, hw: 1.6 });
    R.part(many(split(13, 67, 4, 5), (s, x, w) => s.rr(x, 13, w, 76, 4)), shade(col, 0.1), { d: 3, ao: 0.35 });
    R.fill(P().rect(4, 47, 72, 3), OUTLINE, { a: 0.7, clip: b });
    R.part(P().rr(14, 41, 11, 15, 2).rr(55, 41, 11, 15, 2), C.steelL, { d: 2.4, ao: 0.4 });
    R.part(P().rr(23, 63, 34, 20, 3), tintOr(o.tint2, C.bone), { d: 2, ao: 0.35 }); mark(R, o.mark || 'warn', 40, 73, 8, inkOn(tintOr(o.tint2, C.bone)));
    R.part(P().circ(12, 13, 2.4).circ(68, 13, 2.4).circ(12, 91, 2.4).circ(68, 91, 2.4), C.steel, { d: 1 });
  } else {                                          // insulated delivery cube
    R.part(P().rr(0, 40, 9, 46, 4).rr(71, 40, 9, 46, 4), C.rubber, { d: 3 });
    R.part(P().rp([10, 16, 24, 3, 74, 3, 72, 18], 3), shade(col, 0.2), { d: 4 });
    const b = R.part(P().rr(5, 14, 70, 84, 5), col, { d: 9 }); zipper(R, P().m(6, 25).l(74, 25), 66, 25, C.steelL);
    R.fill(P().rect(4, 70, 72, 8), tintOr(o.tint2, C.bone), { clip: b, a: 0.95 }); R.fill(P().rect(4, 80, 72, 3), tintOr(o.tint2, C.bone), { clip: b, a: 0.6 });
    R.part(P().rr(5, 14, 6, 84, 3).rr(69, 14, 6, 84, 3), shade(col, -0.25), { d: 2 }); mark(R, o.mark, 40, 48, 17, tintOr(o.tint2, C.bone));
    R.tube(P().m(28, 14).q(40, 22, 52, 14), C.rubber, 4.5);
  }
}};

// =============================================================================================
// Keys. Most lie on the diagonal of the cell: g.T() draws lying (tip to the right), g.at() finds a point after the turn.
const diag = (rot, ox = 50, oy = 50) => { const c = Math.cos(rot), s = Math.sin(rot); return { T: () => P(rot, ox, oy), at: (x, y) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c] }; };
const Q = Math.PI / 4;
/** Little key hanging from (x, y): head radius r, blade length l, direction a (0 = down). */
function mini(R, x, y, r, l, a, col, sq) {
  const T = () => P(a, x, y), w = r * 0.42;
  R.part(T().poly([x - w, y + r * 0.6, x + w, y + r * 0.6, x + w, y + r + l * 0.3, x + w * 2.1, y + r + l * 0.4, x + w, y + r + l * 0.52, x + w * 2.1, y + r + l * 0.66, x + w, y + r + l * 0.8, x + w, y + r + l * 0.92, x, y + r + l, x - w, y + r + l * 0.92]), shade(col, -0.05), { d: 2 });
  const h = T(); if (sq) h.rr(x - r, y - r * 0.8, r * 2, r * 1.8, r * 0.4); else h.circ(x, y, r);
  R.part(h.circ(x, y - r * 0.35, r * 0.3, true), col, { d: r * 0.35 });
}
const ringAt = (R, x, y, r, w = 3.6, col = C.steelL) => R.tube(P().circ(x, y, r), col, w);
/** Mark on a key or tag, a bit larger for short words. */
const no = (R, o, x, y, r, col, q) => mark(R, o.mark, x, y, r, col, q);

D.key_flat = { w: 100, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, cap = v === 1 || v === 4, g = diag(Q), T = g.T;
  const metal = cap ? tintOr(o.tint2, ST) : tintOr(o.tint, BR), head = cap ? tintOr(o.tint, C.rust) : metal;
  const b = R.part(T().rp([30, 39, 105, 39, 117, 50, 110, 61, 103, 54, 97, 61, 90, 53, 82, 62, 74, 54, 67, 61, 30, 61], 1), metal, { d: 5 });
  R.line(T().m(38, 45.5).l(106, 45.5), shade(metal, -0.55), 1.5, { a: 0.75, clip: b });
  if (v === 0) R.part(T().circ(14, 50, 26).circ(-3, 50, 5, true), head, { d: 7 });
  else if (v === 1) { R.part(T().rr(34, 36, 12, 28, 2), shade(metal, -0.1), { d: 3 }); R.part(T().rp([-12, 31, 28, 23, 42, 34, 42, 66, 28, 77, -12, 69], 9).circ(-3, 50, 4.6, true), head, { d: 7 }); }
  else if (v === 2) R.part(T().rr(-11, 25, 50, 50, 8).rr(-7, 38, 8, 24, 3, true), head, { d: 7 });
  else if (v === 3) { R.part(T().poly([-13, 50, 1, 25, 28, 25, 42, 50, 28, 75, 1, 75]).circ(-3, 50, 4.4, true), tintOr(o.tint2, '#3e6470'), { d: 6 }); R.part(T().circ(18, 50, 16.5), head, { d: 4, ao: 0.3 }); }
  else { R.part(T().rr(32, 35, 11, 30, 2), shade(metal, -0.1), { d: 3 }); const h = R.part(T().rp([-13, 36, 16, 20, 40, 34, 40, 66, 16, 80, -13, 64], 11).circ(-5, 50, 4.4, true), head, { d: 8 }); R.fill(T().circ(16, 50, 17), shade(head, 0.2), { clip: h, a: 0.45 }); }
  const [x, y] = g.at(17, 50); no(R, o, x, y, v === 3 ? 11 : 13, inkOn(head));
}};

D.key_ward = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v || 0, m = tintOr(o.tint, IR), g = diag(-Q), T = g.T;
  R.part(T().poly([86, 50, 112, 50, 112, 82, 104, 82, 104, 71, 98, 71, 98, 82, 86, 82]), m, { d: 5 });
  if (v === 0) R.tube(T().ell(12, 50, 16, 20), m, 9);
  else if (v === 1) R.tube(T().circ(0, 50, 9.5).circ(17, 35, 9.5).circ(17, 65, 9.5), m, 7.5);
  else if (v === 2) R.tube(T().m(33, 50).c(20, 20, -14, 24, -8, 42).q(-6, 50, 4, 50).q(-6, 50, -8, 58).c(-14, 76, 20, 80, 33, 50).z(), m, 8);
  else R.part(T().rp([-14, 50, 12, 24, 38, 50, 12, 76], 4).circ(12, 50, 10, true), m, { d: 5 });
  R.tube(T().m(34, 50).l(114, 50), m, 10.5);
  R.part(T().rr(34, 40, 9, 20, 2.5).rr(47, 42, 5, 16, 1.5), shade(m, 0.1), { d: 3 });
  if (o.mark) {
    const [x, y] = g.at(-2, 58), c = tintOr(o.tint2, C.paper);
    R.tube(P().m(x, y).q(46, 96, 58, 82), '#c9b17f', 2.4);
    R.part(P().rp([48, 82, 57, 66, 98, 66, 98, 97, 57, 97], [2, 3, 4, 4, 3]).circ(55.5, 82, 2.4, true), c, { d: 3 });
    no(R, o, 78.5, 81.5, 12.5, inkOn(c));
  }
}};

D.key_tube = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#3a4146'), m = tintOr(o.tint2, ST), g = diag(Q), T = g.T;
  R.part(T().rr(92, 29, 9, 12, 1.5), shade(m, -0.15), { d: 2 });
  R.part(T().rr(36, 34, 74, 32, 3), m, { d: 9, hw: 1.6 });
  R.part(T().ell(110, 50, 7.5, 16), shade(m, 0.2), { d: 2 }); R.fill(T().ell(110.5, 50, 4.6, 10.6), '#131a1a'); R.fill(T().ell(111, 50, 1.9, 4.2), m);
  R.line(T().m(62, 34).l(62, 66).m(67, 34).l(67, 66), OUTLINE, 1.2, { a: 0.5 });
  if (v === 0) R.part(T().circ(14, 50, 28).circ(-5, 50, 4.6, true), col, { d: 8 });
  else if (v === 1) R.part(T().rp([-10, 32, 4, 14, 32, 22, 42, 38, 42, 62, 32, 78, 4, 86, -10, 68], 12).circ(-2, 50, 5, true), col, { d: 7 });
  else { R.part(T().rr(-14, 27, 56, 46, 8), col, { d: 9 }); R.fill(T().rect(28, 27, 6, 46), tintOr(o.tint2, C.flare), { a: 0.9 }); }
  const [x, y] = g.at(v === 2 ? 7 : 16, 50); no(R, o, x, y, 14, inkOn(col));
}};

D.key_tag = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#a9784a'), c2 = o.tint2, X = v === 1 ? 37 : 34, wood = (s, d) => R.part(s, col, { d, tex: (ctx, R2, p, sh) => {
    ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.35; ctx.lineWidth = Math.max(1, R2.u * 0.9);
    for (let i = 0; i < 6; i++) { const x = sh.x0 + (i + 0.5) * (sh.x1 - sh.x0) / 6; ctx.beginPath(); ctx.moveTo(x, sh.y0); ctx.quadraticCurveTo(x + (i % 2 ? 4 : -4), (sh.y0 + sh.y1) / 2, x + 1, sh.y1); ctx.stroke(); }
  } });
  if (v === 3) {                                    // a fish sawn from a board, the key hangs from its tail
    ringAt(R, 86, 48, 9); mini(R, 80, 66, 12, 44, 1.18, ST);
    const b = wood(P().m(1, 38).c(12, 8, 50, 6, 68, 32).l(94, 12).l(90, 38).l(95, 62).l(68, 44).c(52, 70, 12, 68, 1, 38).z(), 7);
    if (c2) R.fill(P().poly([66, 0, 100, 0, 100, 70, 66, 70]), c2, { clip: b, a: 0.85 });
    R.fill(P().circ(13, 33, 3.4), '#1c1410'); R.line(P().m(23, 20).q(29, 38, 22, 56), '#2a1a10', 1.6, { a: 0.6, clip: b });
    no(R, o, 45, 38, 17, c2 ? inkOn(col) : '#2a1a10');
    return;
  }
  mini(R, 82, 34, 13, 46, -0.1, tintOr(v === 2 ? BR : ST)); R.tube(P().m(X, v === 1 ? 24 : 18).c(X + 4, -4, 78, -2, 82, 27), '#c9b17f', 4);
  const b = wood(v === 0 ? P().rp([3, 24, 14, 9, 54, 9, 65, 24, 65, 98, 3, 98], 4).circ(34, 20, 4, true)
    : v === 1 ? P().circ(37, 60, 37).circ(37, 30, 4, true)
      : P().rp([24, 6, 44, 6, 46, 34, 67, 46, 67, 98, 1, 98, 1, 46, 22, 34], [6, 6, 4, 8, 5, 5, 8, 4]).circ(34, 15, 4, true), 7);
  if (c2) R.fill(v === 1 ? P().circ(37, 60, 37).circ(37, 60, 30, true) : P().rect(0, 84, 70, 16), c2, { clip: b, a: 0.92 });
  no(R, o, X, v === 0 ? 55 : v === 1 ? 62 : 65, v === 1 ? 20 : 22, inkOn(col));
}};

D.key_ring = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#a8412f'), c2 = tintOr(o.tint2, BR);
  if (v === 0) {                                    // two keys and a plastic tag
    mini(R, 24, 42, 14, 44, 0.42, c2); mini(R, 78, 40, 14, 46, -0.42, ST, true);
    ringAt(R, 50, 23, 19, 5);
    R.part(P().rr(27, 40, 46, 58, 9).circ(50, 49, 4, true), col, { d: 6, ao: 0.4 });
    R.part(P().rr(32, 57, 36, 33, 3), C.paper, { d: 2 }); no(R, o, 50, 73.5, 15, C.ink);
  } else if (v === 1) {                             // big iron ring of a caretaker
    ringAt(R, 50, 36, 31, 7, tintOr(o.tint2, IR));
    mini(R, 18, 58, 11, 30, 0.55, BR); mini(R, 84, 56, 11, 30, -0.6, IR, true); mini(R, 34, 70, 12, 30, 0.2, ST, true); mini(R, 68, 70, 12, 30, -0.2, C.copper);
    if (o.mark) { R.part(P().circ(50, 36, 19), col, { d: 5 }); no(R, o, 50, 36, 13, inkOn(col)); }
  } else {                                          // carabiner
    mini(R, 62, 50, 14, 46, -0.25, c2); mini(R, 82, 44, 12, 40, -0.7, ST, true);
    R.part(P().rp([4, 42, 42, 36, 48, 88, 10, 95], 6), shade(C.paper, -0.05), { d: 4 }); no(R, o, 27, 67, 16, C.ink);
    R.fill(P().poly([5, 45, 42, 39.4, 43, 47, 6, 53]), col, { a: 0.9 });
    R.tube(P().rp([18, 8, 78, 4, 86, 22, 74, 40, 24, 38], 14), col, 8.5); R.line(P().m(34, 7).l(62, 5), OUTLINE, 1.2, { a: 0.6 });
  }
}};

D.key_card = { w: 100, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#3e6470'), c2 = tintOr(o.tint2, C.flare), a = v === 1 ? 0.07 : -0.16, T = () => P(a, 50, 50);
  const p2 = diag(a).at, small = R.lod > 26;
  if (v === 1) {                                    // staff pass with photo and clip
    const b = R.part(T().rr(18, 14, 64, 84, 7).rr(42, 19, 16, 5, 2.5, true), '#d3d2c4', { d: 7 });
    R.fill(T().rect(18, 27, 64, 14), col, { clip: b });
    const f = R.part(T().rr(24, 45, 25, 30, 2), shade(col, 0.35), { d: 2, hw: 0.8 });
    R.fill(T().circ(36.5, 56, 6.4).ell(36.5, 75, 11, 10), shade(col, -0.45), { clip: f });
    R.fill(T().rect(54, 47, 22, 4).rect(54, 55, 18, 3.4).rect(54, 62, 21, 3.4), '#2c3434', { a: 0.6 }); R.fill(T().rect(18, 79, 64, 7), c2, { clip: b });
    R.part(T().rr(43, 1, 14, 22, 3), C.steelL, { d: 3 });
    const [x, y] = p2(50, 34); no(R, o, x, y, 9, inkOn(col), { rot: a });
    return;
  }
  const bad = v === 4, out = bad ? T().poly([1, 24, 7, 18, 70, 18, 78, 30, 88, 33, 99, 46, 99, 76, 93, 82, 7, 82, 1, 76]) : T().rr(1, 18, 98, 64, 7);
  const b = R.part(out, v === 2 ? '#d6d5c8' : v === 3 ? '#2d3437' : col, { d: 8 });
  if (v === 0 || bad) {                             // magnetic stripe card
    R.fill(T().rect(1, 26, 98, 14), '#1c2223', { clip: b }); R.fill(T().rect(1, 74, 98, 4), c2, { clip: b });
    const [x, y] = p2(34, 57); no(R, o, x, y, 17, inkOn(col), { rot: a });
    if (small) R.fill(T().rect(64, 48, 26, 4).rect(64, 56, 20, 3.4).rect(64, 63, 24, 3.4), inkOn(col), { a: 0.5, clip: b });
    if (bad) R.part(T().rr(66, 20, 16, 66, 1), '#c9b98d', { d: 2, alpha: 0.85, out: false, hw: 0.8 });
  } else if (v === 2) {                             // chip card
    R.fill(T().poly([58, 18, 100, 18, 100, 82, 38, 82]), col, { clip: b }); R.fill(T().poly([52, 18, 58, 18, 38, 82, 32, 82]), c2, { clip: b });
    const c = R.part(T().rr(9, 32, 24, 20, 3), C.gold, { d: 3 }); R.line(T().m(9, 38.6).l(33, 38.6).m(9, 45.4).l(33, 45.4).m(21, 32).l(21, 52), shade(C.gold, -0.5), 1, { a: 0.8, clip: c });
    const [x, y] = p2(74, 52); no(R, o, x, y, 16, inkOn(col), { rot: a });
    if (small) R.fill(T().rect(8, 62, 22, 4).rect(8, 70, 16, 4), '#2c3434', { a: 0.55 });
  } else {                                          // restricted area card
    const h = T(); for (let i = -1; i < 5; i++) h.poly([1, 18 + i * 18, 24, 8 + i * 18, 24, 17 + i * 18, 1, 27 + i * 18]);
    R.fill(T().rect(1, 18, 23, 64), col, { clip: b }); R.fill(h, '#1c2223', { clip: b }); R.fill(T().rect(1, 70, 98, 5), c2, { clip: b, a: 0.9 });
    const [x, y] = p2(61, 45); no(R, o, x, y, 20, col, { rot: a });
  }
}};

D.key_punch = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, v === 2 ? ST : '#cdb27c'), c2 = tintOr(o.tint2, C.rust), seed = [...(o.mark || 'x')].reduce((n, c) => n * 7 + c.charCodeAt(0), 3) % 900;
  if (v === 0) {                                    // tabulating card
    const a = -0.13, T = () => P(a, 50, 50), b = R.part(T().poly([1, 32, 14, 17, 99, 17, 99, 83, 1, 83]), col, { d: 6 });
    R.fill(T().rect(1, 17, 98, 13), c2, { clip: b });
    const h = T(); for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) if (hash(seed + j * 13 + i * 3) > 0.52) h.rect(43 + i * 5.3, 36 + j * 11, 3.4, 7.6);
    R.fill(h, '#171d1d'); R.line(T().m(38, 34).l(38, 79), shade(col, -0.5), 1, { a: 0.6 });
    const [x, y] = diag(a).at(20, 56); no(R, o, x, y, 16, '#2b2219', { rot: a });
  } else if (v === 1) {                             // edge-notched card
    const T = () => P(0.09, 50, 50), b = R.part(T().rr(15, 2, 70, 96, 4), col, { d: 6 }), h = T();
    for (let i = 0; i < 7; i++) for (const s of [0, 1]) { const y = 12 + i * 12.6, x = s ? 79 : 21; if (hash(seed + i * 5 + s * 31) > 0.5) h.circ(x, y, 3); else h.poly(s ? [77, y - 3, 86, y - 4, 86, y + 4, 77, y + 3] : [23, y - 3, 14, y - 4, 14, y + 4, 23, y + 3]); }
    R.fill(h, '#171d1d', { clip: b }); R.fill(T().rect(29, 8, 42, 9), c2);
    no(R, o, 50, 44, 20, '#2b2219', { rot: 0.09 }); R.fill(T().rect(31, 68, 38, 3.6).rect(31, 76, 30, 3.6).rect(31, 84, 34, 3.6), '#2b2219', { a: 0.5 });
  } else {                                          // pierced steel plate
    ringAt(R, 20, 20, 13, 4.4);
    const T = () => P(0.12, 50, 54), s = T().rp([14, 26, 28, 14, 92, 14, 92, 96, 14, 96], [4, 4, 6, 6, 6]).circ(27, 29, 4.6, true);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (hash(seed + j * 11 + i * 7) > 0.42) s.circ(26 + i * 17, 60 + j * 14, 5.2, true);
    R.part(s, col, { d: 6, hw: 1.5 }); R.fill(T().rect(38, 22, 48, 24), c2); no(R, o, 62, 35, 13, C.bone, { rot: 0.12 });
  }
}};

D.key_fob = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#3f6680'), c2 = tintOr(o.tint2, shade(col, 0.35));
  if (v === 0) {                                    // teardrop
    const T = () => P(0.3, 50, 55); ringAt(R, 66, 13, 11, 4.4);
    const b = R.part(T().m(50, 4).c(62, 4, 64, 20, 72, 30).c(94, 56, 82, 98, 50, 98).c(18, 98, 6, 56, 28, 30).c(36, 20, 38, 4, 50, 4).z().circ(50, 14, 4, true), col, { d: 9 });
    R.part(T().circ(50, 65, 24), c2, { d: 4 }); glint(R, T().m(26, 50).q(30, 34, 40, 27).l(43, 30).q(34, 38, 31, 51).z(), 0.3, b);
    const [x, y] = diag(0.3, 50, 55).at(50, 65); no(R, o, x, y, 16.5, inkOn(c2));
  } else if (v === 1) {                             // remote with a button and a lamp
    ringAt(R, 50, 13, 11, 4.4); R.part(P().rr(42, 16, 16, 14, 4), C.steel, { d: 3 });
    R.part(P().rp([24, 24, 76, 24, 82, 34, 78, 90, 66, 98, 34, 98, 22, 90, 18, 34], 10), col, { d: 9 });
    R.part(P().circ(50, 49, 15), c2, { d: 5, ao: 0.4 }); R.part(P().circ(50, 29.5, 3), '#8ed36a', { d: 1, hw: 0.7 });
    R.part(P().rr(29, 70, 42, 19, 3), C.paper, { d: 2, hw: 0.8 }); no(R, o, 50, 79.5, 9.5, C.ink);
  } else if (v === 2) {                             // wrist band
    R.tube(P().ell(50, 46, 40, 34), col, 14); R.line(P().ell(50, 46, 40, 34), shade(col, 0.4), 1, { a: 0.4 });
    const f = R.part(P().rr(17, 44, 66, 52, 18), shade(col, -0.12), { d: 8, ao: 0.4 }); R.part(P().rr(24, 50, 52, 39, 12), c2, { d: 4 }); no(R, o, 50, 69.5, 16, inkOn(c2), { clip: f });
  } else {                                          // round coin with a milled edge
    const s = P(), n = 22; const pts = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 41 : 45, a = i * Math.PI / n; pts.push(50 + r * Math.cos(a), 54 + r * Math.sin(a)); }
    R.part(s.poly(pts).circ(50, 19, 4.4, true), col, { d: 8 }); ringAt(R, 50, 9, 9, 4);
    R.part(P().circ(50, 58, 28), c2, { d: 5, ao: 0.3 }); no(R, o, 50, 58, 19, inkOn(c2));
  }
}};

D.key_brass = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v || 0, m = tintOr(o.tint, BR), k = v === 1 ? [62, 40, 0.1] : [74, 50, -0.35];
  R.line(P().m(48, v === 1 ? 36 : 22).c(48, 2, 82, 0, k[0] + 2, k[1] - 8), OUTLINE, 5, { a: 0.8 }); R.line(P().m(48, v === 1 ? 36 : 22).c(48, 2, 82, 0, k[0] + 2, k[1] - 8), C.steelL, 3, { dash: [0.1, 4.6] });
  if (v === 1) mini(R, 76, 24, 12, 34, 1.7, ST); else mini(R, 82, 46, 13, 42, -0.18, v === 2 ? BR : ST, v === 3);
  const oct = (cx, cy, r) => { const p = []; for (let i = 0; i < 8; i++) p.push(cx + r * Math.cos(Math.PI / 8 + i * Q), cy + r * Math.sin(Math.PI / 8 + i * Q)); return P().poly(p); };
  const sh = (d) => (v === 0 ? P().circ(42, 56, 40 - d) : v === 1 ? P().ell(50, 66, 48 - d, 31 - d) : v === 2 ? oct(43, 56, 43 - d) : P().rp([6 + d, 34 + d * 0.6, 22, 16 + d, 58, 16 + d, 74 - d, 34 + d * 0.6, 74 - d, 97 - d, 6 + d, 97 - d], 4));
  R.part(sh(0).circ(v === 1 ? 50 : 42, v === 1 ? 42 : 24, 3.8, true), m, { d: 7, hw: 1.6 });
  const cy = v === 1 ? 68 : v === 3 ? 63 : 60, cx = v === 1 ? 50 : v === 3 ? 40 : 42;
  if (o.tint2) R.fill(v === 1 ? P().ell(50, 68, 39, 20) : v === 3 ? P().rr(13, 42, 54, 47, 3) : v === 2 ? oct(43, 60, 30) : P().circ(42, 60, 28), o.tint2); else R.line(sh(6), shade(m, -0.5), 1.3, { a: 0.7 });
  no(R, o, cx, cy, v === 1 ? 19 : 20, o.tint2 ? inkOn(o.tint2) : shade(m, -0.78));
}};

D.key_note = { w: 100, h: 100, v: 5, draw(R, W, H, o) {
  const v = o.v || 0, a = [-0.1, 0.07, -0.06, 0.1, -0.12][v], T = () => P(a, 50, 50), at2 = diag(a).at, ink = '#28323f';
  const num = (x, y, r, col, k) => { const [X, Y] = at2(x, y); if (o.mark && !EMBLEMS[o.mark]) word(R, o.mark, X, Y, r, col, { rot: a + (k || 0), w: 74 }); else no(R, o, X, Y, r * 0.5, col, { rot: a }); };
  if (v === 0) {                                    // sticky note
    const col = tintOr(o.tint, '#d8bd55'), b = R.part(T().m(8, 8).l(92, 8).l(92, 70).q(84, 86, 68, 92).l(8, 92).z(), col, { d: 5 });
    R.part(T().m(92, 70).q(82, 72, 76, 70).q(74, 84, 68, 92).q(84, 86, 92, 70).z(), shade(col, 0.35), { d: 2 }); R.fill(T().rect(8, 8, 84, 11), shade(col, -0.25), { clip: b, a: 0.55 });
    num(50, 46, 38, ink, -0.05); R.line(T().m(20, 69).q(40, 64, 62, 68).m(20, 79).l(48, 77), tintOr(o.tint2, ink), 1.8, { a: 0.7 });
  } else if (v === 1) {                             // page torn from a pocket book
    const col = tintOr(o.tint, '#ded8c4'), b = R.part(T().poly([16, 2, 86, 2, 86, 90, 78, 97, 70, 91, 61, 98, 52, 92, 43, 98, 34, 92, 25, 97, 16, 91]), col, { d: 5 });
    const l = P(a, 50, 50); for (let y = 16; y < 94; y += 11) l.m(16, y).l(86, y); R.line(l, '#6f93a3', 1.1, { a: 0.65, clip: b }); R.line(T().m(30, 2).l(30, 98), C.rust, 1.2, { a: 0.6, clip: b });
    R.fill(many([[12], [30], [48], [66], [84]], (s, y) => { const [x, z] = at2(22, y); s.circ(x, z, 3.2); }), '#171d1d');
    num(57, 45, 37, tintOr(o.tint2, ink), -0.06); R.line(T().m(36, 66).l(76, 63).m(38, 70).l(74, 67), tintOr(o.tint2, ink), 2, { a: 0.8 });
  } else if (v === 2) {                             // flap of a cardboard box with tape
    const col = tintOr(o.tint, C.kraft), b = R.part(T().poly([3, 24, 60, 20, 97, 22, 95, 78, 60, 84, 30, 80, 5, 83]), col, { d: 7, tex: ribsTex });
    R.part(T().rr(34, 8, 26, 24, 1), '#cbbd93', { d: 2, alpha: 0.85, hw: 0.8 }); num(50, 56, 42, tintOr(o.tint2, '#221a14')); R.line(T().m(5, 74).l(95, 70), shade(col, 0.4), 1, { a: 0.4, clip: b });
  } else if (v === 3) {                             // photograph with a number under it
    const col = tintOr(o.tint, '#6e929b'); R.part(T().rr(10, 3, 80, 94, 3), '#dcd6c6', { d: 6 });
    const f = R.part(T().rect(17, 10, 66, 52), col, { d: 0, hl: 0 }); R.fill(T().rect(17, 42, 66, 20), shade(col, -0.45), { clip: f }); R.fill(T().poly([28, 42, 74, 42, 66, 52, 35, 52]).rect(44, 28, 18, 14).rect(52, 18, 5, 12), tintOr(o.tint2, '#2b3335'), { clip: f });
    num(50, 80, 28, ink);
  } else {                                          // match folder
    const col = tintOr(o.tint, C.rust); R.part(T().rr(12, 4, 76, 92, 4), col, { d: 8 }); R.part(T().rect(12, 78, 76, 12), '#3a322c', { d: 2, out: false });
    R.part(T().rr(17, 16, 66, 40, 2), tintOr(o.tint2, C.paper), { d: 2, hw: 0.8 }); num(50, 36, 33, '#241d17'); R.line(T().m(24, 64).l(76, 64).m(24, 70).l(60, 70), C.bone, 1.4, { a: 0.6 });
  }
}};

D.key_valve = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, '#a8412f'), m = '#7f8986', plate = (x, y, r) => { if (!o.mark) return; const c = tintOr(o.tint2, C.brass); R.part(P().circ(x, y, r).circ(x, y - r + 4, 2, true), c, { d: 3, ao: 0.4 }); no(R, o, x, y + 1.5, r * 0.68, inkOn(c)); };
  if (v === 0) {                                    // T-key with a square socket
    R.tube(P().m(32, 22).l(32, 66), m, 13); R.part(P().rp([14, 62, 50, 62, 54, 97, 10, 97], [5, 5, 3, 3]), m, { d: 7 }); R.part(P().rect(22, 78, 20, 19), '#161c1c', { d: 0, out: false, hl: 0.4, inset: true });
    R.tube(P().m(9, 14).l(91, 14), col, 17); R.part(P().rr(21, 3, 22, 24, 4), shade(m, -0.1), { d: 4 });
    R.line(P().m(80, 22).q(84, 30, 76, 40), C.steelL, 2.4); plate(74, 60, 22);
  } else if (v === 1) {                             // four-way key
    const T = () => P(Q, 50, 50); R.tube(T().m(6, 50).l(94, 50).m(50, 6).l(50, 94), m, 14);
    R.part(T().rr(-8, 36, 24, 28, 3).rr(84, 36, 24, 28, 3).rr(36, -8, 28, 24, 3).rr(36, 84, 28, 24, 3), shade(m, 0.1), { d: 5 });
    R.fill(T().rect(-8, 43, 10, 14).poly([98, 42, 108, 42, 108, 58, 98, 58]).rect(43, -8, 14, 10).rect(45, 98, 10, 10), '#161c1c'); R.part(P().circ(50, 50, 22), col, { d: 6, ao: 0.4 }); no(R, o, 50, 50, 15, inkOn(col));
  } else {                                          // crank
    R.tube(P().m(20, 60).l(20, 28).l(72, 28).l(72, 78), m, 12); R.part(P().rp([57, 70, 87, 70, 90, 98, 54, 98], 4), m, { d: 6 }); R.fill(P().rect(64, 82, 16, 16), '#161c1c');
    R.part(P().rr(8, 48, 24, 48, 9), col, { d: 7 }); R.part(P().circ(72, 28, 10).circ(20, 28, 9), shade(m, -0.1), { d: 3 }); plate(45, 46, 18);
  }
}};

D.key_ship = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, col = tintOr(o.tint, v ? '#3e6470' : '#b98a55'), c2 = tintOr(o.tint2, v === 2 ? C.flare : C.rust);
  if (v === 0) {                                    // cork float
    const g = diag(-Q, 50, 50), T = g.T; mini(R, 76, 26, 13, 36, -0.35, BR, true); R.tube(P().m(56, 44).q(60, 22, 74, 20), '#c9b17f', 4);
    const b = R.part(T().rr(-18, 25, 78, 46, 20), col, { d: 10 }); R.fill(T().rect(4, 25, 34, 46), c2, { clip: b }); R.fill(T().circ(-8, 40, 2.4).circ(-6, 56, 2).circ(48, 38, 2.4).circ(50, 57, 2), shade(col, -0.5), { clip: b, a: 0.8 });
    const [x, y] = g.at(21, 48); no(R, o, x, y, 16, inkOn(c2), { rot: -Q });
  } else if (v === 1) {                             // long cabin tag
    mini(R, 82, 36, 13, 46, -0.15, BR); ringAt(R, 60, 17, 13, 4.4);
    const T = () => P(0.12, 36, 54), b = R.part(T().rp([36, 4, 62, 24, 62, 84, 36, 100, 10, 84, 10, 24], 5).circ(36, 17, 4, true), col, { d: 8 }); glint(R, T().poly([14, 27, 20, 22, 20, 88, 14, 84]), 0.28, b);
    R.line(T().rp([36, 25, 56, 33, 56, 80, 36, 91, 16, 80, 16, 33], 3), c2, 1.8, { a: 0.9 }); no(R, o, 35.5, 58, 18, tintOr(o.tint2, C.bone));
  } else {                                          // little life buoy
    mini(R, 84, 34, 12, 48, -0.12, ST); R.tube(P().m(60, 28).q(68, 10, 82, 24), '#c9b17f', 4);
    const s = P().circ(40, 58, 40).circ(40, 58, 21, true), b = R.part(s, '#d8d1bf', { d: 7 }), w = P();
    for (let i = 0; i < 4; i++) { const a = Q + i * TAU / 4 - 0.4; w.m(40, 58).e(40, 58, 42, 42, a, a + 0.8).z(); } R.fill(w, c2, { clip: b }); R.fill(P().circ(40, 58, 21), '#2b3436'); no(R, o, 40, 58, 15, C.bone);
  }
}};

D.key_safe = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v || 0, m = tintOr(o.tint, ST), g = diag(Q), T = g.T;
  R.part(T().poly([78, 26, 86, 26, 86, 33, 92, 33, 92, 26, 100, 26, 100, 34, 108, 34, 108, 66, 100, 66, 100, 74, 92, 74, 92, 67, 86, 67, 86, 74, 78, 74]), m, { d: 6 });
  R.tube(T().m(36, 50).l(116, 50), m, 13); R.part(T().rr(38, 38, 9, 24, 3).rr(52, 40, 5, 20, 2), shade(m, 0.12), { d: 3 });
  if (v === 0) R.part(T().rp([-10, 28, 8, 12, 34, 34, 40, 50, 34, 66, 8, 88, -10, 72, -4, 50], [8, 14, 5, 3, 5, 14, 8, 6]).circ(12, 31, 6, true).circ(12, 69, 6, true), m, { d: 6 });
  else if (v === 1) R.tube(T().ell(14, 50, 20, 24), m, 10);
  else R.part(T().rr(-14, 22, 54, 56, 12), m, { d: 7, hw: 1.6 });
  if (v === 2) { const [x, y] = g.at(13, 50); if (o.tint2) R.fill(T().rr(-7, 29, 40, 42, 7), o.tint2); no(R, o, x, y, 17, inkOn(tintOr(o.tint2, m))); return; }
  if (!o.mark) return;
  const c = tintOr(o.tint2, C.rust); R.line(P().m(26, 34).c(20, 60, 24, 66, 26, 70), OUTLINE, 4.4); R.line(P().m(26, 34).c(20, 60, 24, 66, 26, 70), C.steelL, 2.6, { dash: [0.1, 4.2] });
  R.part(P().circ(25, 78, 20.5).circ(25, 62.5, 2.2, true), c, { d: 4 }); no(R, o, 25, 80, 14, inkOn(c));
}};
