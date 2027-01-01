// 霧が晴れる日 — drawings: 59 guns in 19 family forms and four boxes of ammunition.
// They look as if a workshop in the harbour had built them: planks, cord, rivets, brass tubes. Every variant is a row of a table and
// has an outline of its own. tint = furniture (stock, grip, handguard), tint2 = metal of the receiver, mark = the seal on the side.
import { C, D, OUTLINE, P, glint, guard, mark, rail, ribsTex, shade, slots, stippleTex, tintOr } from './iconkit.js';
import { calibre } from './tidepaint.js';

export const DARK = '#141a1a', GLASS = '#7cc0b4';
const HOLE = { d: 0, hw: 0.8, hl: 0.5, inset: true, line: false, out: false, grad: false };
export const box = (R, x0, y0, x1, y1, r, col, o) => R.part(P().rr(x0, y0, x1 - x0, y1 - y0, r), col, o || { d: 4 });
export const cut = (R, p, r, col, d = 5, o) => R.part(P().rp(p, r), col, { d, ...o });
export const nail = (R, x, y, r = 2.4) => R.part(P().circ(x, y, r), C.steelL, { d: 1, hw: 0.7 });
export const seam = (R, p, a = 0.5, w = 1.1) => R.line(P().pl(p), OUTLINE, w, { a });
/** Cord wound around something: slanted strokes between x0 and x1. */
export function cord(R, x0, x1, y0, y1, col, step = 5) {
  box(R, x0, y0, x1, y1, 2.5, col, { d: 4 });
  if (R.lod < 26) return;
  const s = P(); for (let x = x0 + 3; x < x1 - 1; x += step) s.m(x + 1.5, y0 + 1).l(x - 1.5, y1 - 1);
  R.line(s, OUTLINE, 1.1, { a: 0.5 });
}

// ----- stocks: x0 = butt, x1 = rear of the receiver, y = its top -----------------------------------------------
const STOCK = {
  plank(R, x0, x1, y, c) {          // a board sawn to length, two bolts
    cut(R, [x0 + 4, y + 8, x1 + 4, y + 6, x1 + 4, y + 27, x0 + 26, y + 36, x0 + 22, y + 58, x0 + 4, y + 60], [2, 1, 1, 3, 3, 2], c, 7);
    seam(R, [x0 + 12, y + 17, x1 - 4, y + 15], 0.35); seam(R, [x0 + 12, y + 25, x1 - 10, y + 22], 0.3);
    nail(R, x0 + 13, y + 32); nail(R, x0 + 13, y + 48); box(R, x0, y + 6, x0 + 6, y + 62, 1, C.rust, { d: 2 });
  },
  crutch(R, x0, x1, y, c) {         // one bent pipe with a leather pad
    R.tube(P().pl([x1 + 3, y + 15, x0 + 22, y + 15, x0 + 8, y + 24]), C.steelD, 6);
    R.tube(P().pl([x1 + 2, y + 27, x0 + 30, y + 30, x0 + 8, y + 44]), C.steelD, 4.4);
    cut(R, [x0, y + 4, x0 + 11, y + 6, x0 + 13, y + 32, x0 + 9, y + 62, x0, y + 62], [5, 4, 8, 4, 4], c, 5);
  },
  ladder(R, x0, x1, y, c) {
    box(R, x0 + 6, y + 6, x1 + 4, y + 13, 2, c, { d: 3 }); cut(R, [x0 + 6, y + 48, x1 + 4, y + 23, x1 + 4, y + 31, x0 + 12, y + 57], 2, c, 3);
    const n = Math.max(2, Math.round((x1 - x0) / 24)); for (let i = 0; i < n; i++) { const x = x0 + 16 + i * (x1 - x0 - 24) / n; box(R, x, y + 12, x + 5, y + 46 - (x - x0) / (x1 - x0) * 20, 1, C.steelD, { d: 2 }); }
    box(R, x0, y + 2, x0 + 9, y + 61, 3, C.rubber, { d: 3 });
  },
  hook(R, x0, x1, y, c) {           // crescent butt on a thin wrist, like a boat hook
    cut(R, [x0 + 2, y + 2, x0 + 20, y + 8, x1 - 20, y + 12, x1 + 4, y + 6, x1 + 4, y + 30, x1 - 22, y + 29, x0 + 26, y + 40, x0 + 3, y + 64, x0 + 11, y + 32], [3, 10, 10, 2, 2, 10, 10, 2, 16], c, 8);
    R.line(P().m(x0 + 7, y + 9).q(x0 + 15, y + 33, x0 + 8, y + 55), C.brass, 3, { a: 0.95 });
  },
  cheek(R, x0, x1, y, c) {          // block on two posts
    box(R, x0 + 8, y + 15, x1 + 4, y + 26, 2, C.gunD, { d: 3 });
    cut(R, [x0 + 9, y + 22, x0 + 34, y + 22, x0 + 30, y + 40, x0 + 17, y + 62, x0 + 9, y + 62], [1, 2, 4, 3, 1], c, 5);
    box(R, x0 + 22, y + 2, x0 + 26, y + 16, 1, C.steelL, { d: 1.4 }); box(R, x1 - 22, y + 2, x1 - 18, y + 16, 1, C.steelL, { d: 1.4 });
    box(R, x0 + 14, y - 3, x1 - 10, y + 8, 5, c, { d: 4 }); box(R, x0, y + 12, x0 + 10, y + 64, 3, C.rubber, { d: 3 });
  },
  paddle(R, x0, x1, y, c) {         // the blade of an oar
    cut(R, [x0 + 3, y + 12, x0 + 30, y + 6, x1 - 16, y + 14, x1 + 4, y + 8, x1 + 4, y + 28, x1 - 14, y + 27, x0 + 32, y + 50, x0 + 3, y + 52], [12, 14, 8, 2, 2, 8, 14, 14], c, 8);
    R.line(P().m(x0 + 12, y + 31).l(x1 - 10, y + 20), OUTLINE, 1.2, { a: 0.35 }); nail(R, x1 - 2, y + 18, 2);
  },
  coil(R, x0, x1, y, c) {           // spring in the open
    box(R, x0 + 8, y + 15, x1 + 4, y + 21, 2, C.steelD, { d: 2 });
    const s = P(); for (let x = x0 + 12; x < x1 - 8; x += 7) s.m(x, y + 9).l(x + 5, y + 27); R.line(s, C.steelL, 2.6); R.line(s, OUTLINE, 0.8, { a: 0.35 });
    box(R, x1 - 9, y + 6, x1 + 4, y + 30, 3, C.gunD, { d: 3 }); cut(R, [x0, y + 3, x0 + 12, y + 3, x0 + 14, y + 40, x0 + 6, y + 56, x0, y + 56], [4, 3, 6, 4, 3], c, 4);
  },
  bag(R, x0, x1, y, c) {            // solid, with a pouch of cloth laced on
    cut(R, [x0 + 6, y + 6, x1 + 4, y + 5, x1 + 4, y + 30, x1 - 14, y + 34, x0 + 20, y + 60, x0 + 6, y + 60], [3, 1, 1, 8, 5, 3], c, 7);
    box(R, x0 + 16, y + 12, x1 - 10, y + 36, 6, C.canvas || C.khaki, { d: 6 }); seam(R, [x0 + 18, y + 20, x1 - 12, y + 20], 0.5); nail(R, (x0 + x1) / 2, y + 24, 2);
    box(R, x0, y + 4, x0 + 8, y + 62, 3, C.rubber, { d: 3 });
  },
  cap(R, x0, x1, y) { box(R, x1 - 8, y + 5, x1 + 4, y + 30, 4, C.gunD, { d: 4 }); R.tube(P().circ(x1 - 12, y + 17, 5), C.steelD, 2.6); },
};

// ----- receivers: x0..x1, y = top; 34 high ------------------------------------------------------------------------
const BODY = {
  slab(R, x0, x1, y, m) {
    cut(R, [x0, y + 3, x1 - 10, y, x1 + 2, y + 10, x1 + 2, y + 27, x1 - 12, y + 35, x0, y + 33], [3, 3, 3, 3, 4, 3], m, 7);
    for (const t of [0.1, 0.36, 0.64, 0.9]) nail(R, x0 + (x1 - x0) * t, y + 28, 1.8);
    box(R, x0 + (x1 - x0) * 0.45, y + 7, x1 - 14, y + 15, 2, DARK, HOLE);
  },
  boiler(R, x0, x1, y, m) {         // a round drum with bands
    box(R, x0 + 3, y + 20, x1 - 2, y + 35, 2, shade(m, -0.16), { d: 4 }); box(R, x0 - 2, y, x1 + 2, y + 25, 9, m, { d: 9 });
    for (const t of [0.16, 0.5, 0.84]) { const x = x0 + (x1 - x0) * t; box(R, x - 3, y - 1.5, x + 3, y + 26.5, 1.5, C.brass, { d: 3, hw: 0.9 }); }
  },
  wedge(R, x0, x1, y, m) {
    cut(R, [x0, y - 3, x0 + 24, y - 3, x1 + 2, y + 9, x1 + 2, y + 25, x1 - 16, y + 35, x0, y + 35], [6, 5, 2, 2, 5, 3], m, 7);
    seam(R, [x0 + 8, y + 22, x1 - 4, y + 22]); box(R, x0 + 22, y + 9, x0 + 44, y + 16, 2, C.steelL, { d: 2, hw: 0.8 });
  },
  window(R, x0, x1, y, m) {         // you can look at the wheels
    cut(R, [x0, y + 8, x0 + 10, y, x1 - 6, y, x1 + 2, y + 6, x1 + 2, y + 34, x0, y + 34], [3, 3, 3, 2, 3, 3], m, 7);
    const a = x0 + 12, b = x1 - 12, w = P().rr(a, y + 7, b - a, 18, 4); R.part(w, DARK, HOLE);
    const r = 6.5; for (let x = a + 9, i = 0; x < b - 4; x += 15, i++) { R.part(P().circ(x, y + 16, r), i % 2 ? C.steelL : C.brass, { d: 2, hw: 0.8 }); R.fill(P().circ(x, y + 16, 2), DARK); }
  },
  frame(R, x0, x1, y, m) {          // skeleton, bolt carrier inside
    box(R, x0 + 2, y + 5, x1 - 2, y + 21, 3, C.steelD, { d: 4 });
    const s = P().rp([x0, y, x1 + 2, y, x1 + 2, y + 34, x0, y + 34], 3), n = 2, w = (x1 - x0 - 8) / n;
    for (let i = 0; i < n; i++) s.rp([x0 + 6 + i * w, y + 6, x0 + w + i * w, y + 6, x0 + w - 6 + i * w, y + 20, x0 + 6 + i * w, y + 20], 3, true);
    R.part(s, m, { d: 5 });
  },
  hump(R, x0, x1, y, m) {
    cut(R, [x0, y + 10, x0 + 14, y + 9, x0 + 26, y - 4, x1 - 22, y - 4, x1 - 10, y + 7, x1 + 2, y + 8, x1 + 2, y + 32, x0, y + 34], [3, 4, 7, 7, 4, 2, 3, 3], m, 8);
    R.line(P().m(x0 + 28, y + 3).l(x1 - 24, y + 3), C.brass, 2); box(R, x1 - 34, y + 13, x1 - 12, y + 21, 2, DARK, HOLE);
  },
  lever(R, x0, x1, y, m) {          // loop under the trigger
    R.tube(P().pl([x1 - 10, y + 33, x1 - 4, y + 44, x0 + 30, y + 52, x0 + 6, y + 50, x0 - 2, y + 40, x0 + 8, y + 33]), C.steelD, 4.2);
    cut(R, [x0, y + 7, x0 + 18, y + 1, x1 + 2, y + 1, x1 + 2, y + 35, x0 + 6, y + 35, x0, y + 28], [3, 6, 1, 1, 4, 3], m, 6);
    R.line(P().rp([x0 + 14, y + 9, x1 - 8, y + 8, x1 - 8, y + 27, x0 + 14, y + 28], 5), OUTLINE, 1, { a: 0.45 });
  },
  tube(R, x0, x1, y, m) {           // slim turn-bolt with a knob
    box(R, x0 - 2, y + 7, x1 + 4, y + 22, [7, 2, 2, 7], m, { d: 6 }); box(R, x0 + 22, y + 9, x1 - 18, y + 15, 2, C.steelL, { d: 1.6, inset: true, hw: 0.8 });
    R.tube(P().pl([x0 + 12, y + 15, x0 + 8, y + 28, x0 - 2, y + 33]), C.steel, 4); R.part(P().circ(x0 - 3, y + 34, 5.4), C.brass, { d: 2 });
  },
};

// ----- handguards -------------------------------------------------------------------------------------------------
const FORE = {
  truss(R, x0, x1, y, c) {
    box(R, x0 - 2, y + 2, x1, y + 8, 1.5, c, { d: 2.4 }); box(R, x0 - 2, y + 23, x1 - 6, y + 29, 1.5, c, { d: 2.4 });
    const s = P(), n = Math.max(2, Math.round((x1 - x0) / 20)), w = (x1 - x0 - 6) / n; for (let i = 0; i < n; i++) s.m(x0 + i * w, y + 24).l(x0 + (i + 0.5) * w, y + 7).l(x0 + (i + 1) * w, y + 24);
    R.line(s, c, 3.6); R.line(s, OUTLINE, 0.8, { a: 0.3 });
  },
  wrap(R, x0, x1, y, c) { box(R, x0 - 2, y + 4, x1, y + 24, 3, C.gunD, { d: 5 }); cord(R, x0 + 3, x1 - 6, y + 2, y + 28, c); },
  fins(R, x0, x1, y, c) {
    box(R, x0 - 2, y + 8, x1, y + 21, 2, c, { d: 4 });
    const s = P(); for (let x = x0 + 2; x + 5 < x1; x += 9) s.rr(x, y + 1, 4.5, 27, 1.5); R.part(s, c, { d: 2, hw: 0.9 });
  },
  boat(R, x0, x1, y, c) { cut(R, [x0 - 2, y + 9, x1 + 4, y + 7, x1 - 4, y + 22, x0 + (x1 - x0) * 0.6, y + 33, x0 - 2, y + 34], [1, 3, 6, 14, 2], c, 8); seam(R, [x0 + 4, y + 18, x1 - 8, y + 15], 0.35); },
  twin(R, x0, x1, y, c) { box(R, x0 - 2, y + 2, x1, y + 12, 4, c, { d: 4 }); box(R, x0 - 2, y + 17, x1 - 8, y + 27, 4, c, { d: 4 }); box(R, x1 - 18, y, x1 - 12, y + 29, 1.5, C.gunD, { d: 2 }); },
  shroud(R, x0, x1, y, c) {
    box(R, x0 - 2, y + 2, x1, y + 27, 8, c, { d: 7 }); const s = P(); for (let x = x0 + 9, i = 0; x < x1 - 5; x += 9, i++) s.circ(x, y + (i % 2 ? 19 : 10), 2.9); R.part(s, DARK, HOLE);
  },
  scoop(R, x0, x1, y, c) { cut(R, [x0 - 2, y + 3, x1 - 2, y + 4, x1 + 4, y + 13, x1 - 6, y + 17, x1 - 12, y + 31, x0 + 12, y + 31, x0 - 2, y + 27], [2, 4, 3, 4, 6, 8, 2], c, 7); slots(R, x0 + 6, x1 - 8, y + 9, 5, 13, 8); },
  pump(R, x0, x1, y, c) { cord(R, x0 + 10, x1, y + 12, y + 35, c, 6); box(R, x0 + 6, y + 10, x0 + 12, y + 37, 2, C.steelD, { d: 2 }); },
  grip(R, x0, x1, y, c) { box(R, x0 - 2, y + 4, x1, y + 22, 2, C.gunD, { d: 4 }); cut(R, [x1 - 24, y + 20, x1 - 8, y + 20, x1 - 10, y + 36, x1 - 16, y + 54, x1 - 26, y + 52], [1, 2, 5, 5, 5], c, 5); },
  long(R, x0, x1, y, c) { cut(R, [x0 - 70, y + 17, x1, y + 17, x1 + 5, y + 23, x1 - 3, y + 29, x0 - 4, y + 35, x0 - 70, y + 36], [1, 3, 3, 6, 8, 2], c, 7); box(R, x1 - 16, y + 9, x1 - 10, y + 30, 1.5, C.brass, { d: 2 }); },
  none() {},
};

// ----- magazines: x = middle of the well, y = top, b = lower end -----------------------------------------------------
const MAG = {
  box(R, x, y, b, c) { cut(R, [x - 13, y, x + 13, y, x + 15, b - 2, x - 11, b], [1, 1, 3, 3], c, 6, { tex: R.lod > 44 ? ribsTex : null }); },
  fan(R, x, y, b, c) { const h = b - y; R.part(P().m(x - 12, y).l(x + 12, y).q(x + 15, y + h * 0.6, x + 40, b - 12).l(x + 24, b + 2).q(x - 6, y + h * 0.8, x - 12, y).z(), c, { d: 6, tex: R.lod > 44 ? ribsTex : null }); },
  jar(R, x, y, b, c) { box(R, x - 9, y, x + 9, y + 14, 1, C.gunD, { d: 3 }); cut(R, [x - 15, y + 9, x + 15, y + 9, x + 19, y + 20, x + 17, b, x - 17, b, x - 19, y + 20], [5, 5, 6, 8, 8, 6], c, 8); glint(R, P().ell(x - 9, (y + b) / 2 + 3, 2.4, (b - y) * 0.2), 0.3); },
  crate(R, x, y, b, c) { box(R, x - 22, y + 4, x + 22, b, 2, c, { d: 7 }); for (const t of [0.36, 0.68]) seam(R, [x - 21, y + (b - y) * t, x + 21, y + (b - y) * t], 0.6, 1.4); nail(R, x - 17, y + 11, 1.8); nail(R, x + 17, b - 6, 1.8); },
  drum(R, x, y, b, c) { const r = Math.min(24, (b - y) / 2 + 2), cy = b - r; box(R, x - 11, y - 2, x + 11, cy, 1, C.gunD, { d: 3 }); R.part(P().circ(x, cy, r), c, { d: 8 }); const s = P(); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; s.m(x + Math.cos(q) * r * 0.3, cy + Math.sin(q) * r * 0.3).l(x + Math.cos(q) * r * 0.82, cy + Math.sin(q) * r * 0.82); } R.line(s, OUTLINE, 1.6, { a: 0.5 }); nail(R, x, cy, 3.4); },
  twin(R, x, y, b, c) { for (const q of [-13, 15]) { const r = Math.min(15, (b - y) / 2); R.part(P().circ(x + q, b - r, r), c, { d: 6 }); nail(R, x + q, b - r, 2.6); } box(R, x - 12, y - 2, x + 14, y + (b - y) * 0.45, 2, C.gunD, { d: 3 }); },
  slim(R, x, y, b, c) { cut(R, [x - 9, y, x + 9, y, x + 14, b - 3, x - 3, b], [1, 1, 3, 3], c, 5); box(R, x - 5, b - 4, x + 16, b + 1, 1.5, C.brass, { d: 1.6, hw: 0.8 }); },
  flat(R, x, y, b, c) { cut(R, [x - 15, y, x + 15, y, x + 13, y + 14, x - 12, y + 16], [1, 1, 3, 3], c, 4); },
  hopper(R, x, y, b, c) { cut(R, [x - 22, y - 52, x + 22, y - 52, x + 11, y - 24, x - 11, y - 24], [3, 3, 1, 1], c, 6); seam(R, [x - 17, y - 45, x + 17, y - 45], 0.6, 1.4); },
  none() {}, roll() {}, pods() {},
};

// ----- sights: a..b = receiver, f = end of the handguard, y = its top ------------------------------------------------
const SIGHT = {
  leaf(R, a, b, f, y) { cut(R, [a + 8, y + 2, a + 24, y + 2, a + 28, y - 9, a + 23, y - 10], 1.5, C.steelD, 2); cut(R, [f - 14, y + 8, f - 4, y + 8, f - 7, y - 8, f - 11, y - 8], 1, C.gunD, 2); },
  hoop(R, a, b, f, y) { R.tube(P().circ(a + 16, y - 6, 5), C.brass, 2.6); box(R, f - 12, y - 2, f - 7, y + 8, 1, C.gunD, { d: 2 }); R.tube(P().circ(f - 9.5, y - 7, 4.4), C.brass, 2.4); },
  brass(R, a, b, f, y) {            // ship's telescope in three steps
    const e = Math.min(f - 4, a + 128), n = (e - a) / 3; for (const x of [a + 14, e - 24]) box(R, x, y - 8, x + 7, y + 3, 1, C.gunD, { d: 2 });
    box(R, a - 4, y - 17, a + n, y - 8, 2, C.brass, { d: 3 }); box(R, a + n - 3, y - 18.5, a + n * 2, y - 6.5, 2, C.gold, { d: 4 }); box(R, a + n * 2 - 3, y - 20, e, y - 5, 2.5, C.brass, { d: 5 }); R.fill(P().rr(e - 3, y - 18, 2.6, 11, 1.2), GLASS, { a: 0.95 });
  },
  scope(R, a, b, f, y) {
    const e = Math.min(f - 2, a + 122), t = y - 18; box(R, a + 22, y - 9, a + 32, y + 3, 1.5, C.gunD, { d: 2 }); box(R, e - 46, y - 9, e - 36, y + 3, 1.5, C.gunD, { d: 2 });
    box(R, a + 8, t, e - 18, t + 11, 4, '#262c2d', { d: 4, hw: 1.3 }); cut(R, [a - 4, t - 3, a + 12, t - 2, a + 18, t + 1, a + 18, t + 10, a + 12, t + 13, a - 4, t + 14], [2, 1, 1, 1, 1, 2], C.rubber, 4);
    cut(R, [e - 30, t + 1, e - 18, t - 5, e, t - 5, e, t + 16, e - 18, t + 16, e - 30, t + 10], [1, 2, 2, 2, 2, 1], '#1f2526', 5); box(R, (a + e) / 2 - 12, t - 7, (a + e) / 2 + 1, t + 2, 2, C.gunD, { d: 2 }); R.fill(P().rr(e - 3.4, t - 2.5, 2.8, 16, 1.3), GLASS, { a: 0.9 });
  },
  peri(R, a, b, f, y) { const x = a + (b - a) * 0.3; cut(R, [x, y + 2, x, y - 10, x + 10, y - 19, x + 38, y - 19, x + 38, y - 7, x + 20, y - 6, x + 18, y + 2], [1, 4, 4, 2, 2, 3, 1], '#232a2b', 5); R.fill(P().rr(x + 34.5, y - 17, 2.8, 8, 1.2), C.flare, { a: 0.95 }); },
  twin(R, a, b, f, y) { const x = a + (b - a) * 0.22; box(R, x, y - 7, x + 44, y + 2, 1.5, C.gunD, { d: 2 }); box(R, x + 4, y - 13, x + 48, y - 5, 3, '#232a2b', { d: 3 }); box(R, x - 2, y - 21, x + 38, y - 12, 3, '#2c3332', { d: 3 }); R.fill(P().rr(x + 45, y - 12, 2.4, 6, 1).rr(x + 35, y - 20, 2.4, 7, 1), GLASS, { a: 0.95 }); },
  owl(R, a, b, f, y) { const x = a + 6; box(R, x + 6, y - 6, x + 46, y + 2, 1.5, C.gunD, { d: 2 }); cut(R, [x, y - 20, x + 52, y - 23, x + 62, y - 24, x + 62, y - 2, x + 50, y - 3, x, y - 5], [4, 2, 2, 2, 2, 4], '#2b3330', 7); R.fill(P().rr(x + 58, y - 21, 3.2, 16, 1.5), '#9fd8b4', { a: 0.95 }); box(R, x + 18, y - 26, x + 30, y - 19, 2, C.gunD, { d: 2 }); },
  fork(R, a, b, f, y) { for (const x of [a + 12, f - 14]) { box(R, x, y - 9, x + 3.4, y + 8, 1, C.gunD, { d: 1.6 }); box(R, x + 7, y - 9, x + 10.4, y + 8, 1, C.gunD, { d: 1.6 }); } },
  none() {},
};

// ----- muzzles: z..e, y = axis of the bore ---------------------------------------------------------------------------
const MUZ = {
  horn(R, z, e, y) { R.part(P().m(z, y - 5).q(e - 8, y - 5, e, y - 14).l(e, y + 14).q(e - 8, y + 5, z, y + 5).z(), C.brass, { d: 5 }); },
  cage(R, z, e, y) { box(R, z, y - 4, e, y + 4, 1, C.gunD, { d: 2 }); for (let x = z + 2; x + 4 <= e; x += 8) box(R, x, y - 9, x + 4, y + 9, 2, C.steelD, { d: 2, hw: 0.9 }); },
  can(R, z, e, y, c) { box(R, z, y - 11, e, y + 11, 5, C.poly, { d: 7, hw: 1.3 }); cord(R, z + 8, e - 10, y - 12, y + 12, c, 5); },
  roll(R, z, e, y, c) { const n = Math.max(2, Math.round((e - z) / 20)), w = (e - z) / n; for (let i = 0; i < n; i++) box(R, z + i * w, y - 12 + i % 2, z + (i + 1) * w - 1, y + 12 - i % 2, 4, i % 2 ? c : C.poly, { d: 6 }); },
  claw(R, z, e, y) { cut(R, [z, y - 6, e - 4, y - 9, e, y - 13, e, y - 3, z + 10, y - 2, z + 10, y + 2, e, y + 3, e, y + 13, e - 4, y + 9, z, y + 6], 1.2, C.steelD, 3); },
  cup(R, z, e, y) { box(R, z, y - 8, e, y + 8, 3, C.gunD, { d: 4 }); slots(R, z + 4, e - 2, y - 5, 10, 7, 3.4); },
  bead(R, z, e, y) { R.part(P().circ(e - 4, y - 7, 2.8), C.brass, { d: 1, hw: 0.7 }); },
  none() {},
};

/**
 * A long gun. L = [stock, receiver, handguard, bare barrel, muzzle] at the narrowest box; the rest of the box goes to stock, handguard and barrel.
 * st body fore mag si mz: names from the tables · y top of the receiver · mx place of the magazine (0..1) · mb its lower end · bt barrel thickness ·
 * g: 1 no grip (the stock has a wrist) · tube / ou / legs / strap / rails / shells / belt / lamp: extras · three: three barrels
 */
function long(R, W, o, s, base) {
  const c = tintOr(o.tint, C.wood), m = tintOr(o.tint2, C.gun), y = s.y == null ? 20 : s.y, [sl, rl, hl, , ml] = s.L, e = Math.max(0, W - base);
  const a = sl + e * 0.26, b = a + rl, f = b + hl + (hl ? e * 0.4 : 0), end = W, z = end - ml, by = y + 14, bt = s.bt || 8, low = y + 33, gx = a + (s.bull ? rl * 0.44 : 0), mc = s.mc ? shade(m, s.mc) : shade(c, -0.25);
  if (s.legs) for (const q of [-13, 15]) R.tube(P().pl([f - 8 - (s.lx || 0), by + 6, f - 8 - (s.lx || 0) + q, 97]), C.steelD, 4.6);
  if (s.ou) box(R, b - 4, by + bt / 2, end - 1, by + bt * 1.5 + 1, 2, C.gun, { d: 3 });
  if (s.three) box(R, b - 4, by - bt * 1.45, end - 1, by - bt / 2, 2, C.gun, { d: 3 });
  if (s.tube) box(R, b - 6, by + bt / 2 + 1, b + (end - b) * s.tube, by + bt / 2 + 12, 3, C.gun, { d: 3.5 });
  if (s.mag === 'roll') { box(R, b - 2, y + 26, f + 2, y + 44, 8, mc, { d: 7 }); for (const t of [0.25, 0.5, 0.75]) { const x = b + (f - b) * t; seam(R, [x, y + 27, x - 5, y + 43], 0.5, 1.5); } box(R, f - 2, y + 24, f + 4, y + 46, 2, C.brass, { d: 2 }); }
  box(R, b - 4, by - bt / 2, s.mz && s.mz !== 'bead' ? z + 3 : end, by + bt / 2, 1.6, s.bc || C.gunD, { d: bt * 0.4, hw: 1.1 });
  if (s.taper) cut(R, [f - 4, by - bt, f + (end - f) * 0.4, by - bt / 2 + 0.5, f + (end - f) * 0.4, by + bt / 2 - 0.5, f - 4, by + bt], 1, C.gunD, 4);
  STOCK[s.st](R, 1, a, y, c);
  if (!s.g) cut(R, s.gs ? [gx + 8, low - 2, gx + 32, low - 2, gx + 29, low + 18, gx + 24, y + 78, gx + 2, y + 78, gx + 4, low + 18] : [gx + 10, low - 2, gx + 33, low - 2, gx + 27, y + 62, gx + 23, y + 78, gx, y + 78], [1, 1, 8, 5, 5, 8].slice(0, s.gs ? 6 : 5), s.gc || c, 6, { tex: R.lod > 44 ? stippleTex : null });
  const mx = s.bull ? a + 20 : a + 24 + (rl - 38) * (s.mx == null ? 0.9 : s.mx);
  if (s.mag !== 'hopper') MAG[s.mag || 'none'](R, mx, low - 3, s.mb || Math.min(97, y + 76), mc);
  guard(R, gx + (s.g ? 8 : 31), low - 1, s.bull ? gx + 62 : Math.min(a + (s.g ? 38 : 62), Math.max(a + 50, mx - 12)), low + 15, m, 2.8);
  R.part(P().rp([gx + (s.g ? 22 : 42), low, gx + (s.g ? 26 : 46), low, gx + (s.g ? 27 : 47), low + 7, gx + (s.g ? 24 : 44), low + 10], 1), C.steelD, { d: 1 });
  if (s.fore === 'long') FORE.long(R, b, f, y, c);
  if (s.mag === 'hopper') MAG.hopper(R, mx, low - 3, 0, mc);
  BODY[s.body](R, a, b, y, m);
  if (s.fore !== 'long') FORE[s.fore || 'none'](R, b, f, y, s.fc ? shade(c, s.fc) : c);
  MUZ[s.mz || 'none'](R, z, end, by, c);
  if (s.mag === 'pods') for (let i = 0; i < 4; i++) { const x = a + 12 + i * 13; box(R, x, y - 8, x + 9, y + 8, [3, 3, 1, 1], i % 2 ? C.rust : C.flare, { d: 3, hw: 0.9 }); }
  if (s.rails) rail(R, a + 4, f - 3, y - 4, 5);
  SIGHT[s.si || 'leaf'](R, a, b, f, s.rails ? y - 4 : s.body === 'tube' ? y + 6 : y);
  if (s.belt) { const r = P(); for (let i = 0; i < 6; i++) r.rr(mx - 14 + i * 5.6, y + 18, 4, 16, 1.6); R.part(r, C.brass, { d: 1.6, hw: 0.8 }); }
  if (s.shells) for (let i = 0; i < s.shells; i++) { const x = a + 8 + i * 11; box(R, x, y + 5, x + 8, y + 20, [2.5, 2.5, 0, 0], C.rust, { d: 3, hw: 0.8 }); box(R, x, y + 20, x + 8, y + 26, [0, 0, 1.5, 1.5], C.brass, { d: 2, hw: 0.8 }); }
  if (s.lamp) { box(R, f - 32, y + 26, f - 4, y + 38, 3, C.gunD, { d: 3 }); R.fill(P().rr(f - 6, y + 27, 2.8, 10, 1), '#e3d9a8', { a: 0.95 }); }
  if (s.hand) { R.tube(P().pl([b - 30, y + 2, b - 26, y - 11, b + 12, y - 11, b + 16, y + 3]), c, 5); }
  if (s.strap) R.line(P().m(12, y + 52).q((a + f) / 2, 112, f - 8, y + 28), s.strap, 3.2, { a: 0.95 });
  const busy = s.body === 'window' || s.body === 'boiler' || s.body === 'frame';   // no flat side at the height of the bore
  mark(R, o.mark || 'wave', a + rl * (s.bull ? 0.3 : busy ? 0.14 : 0.2), y + (busy ? 29 : 15), busy ? 4.6 : 6, C.bone, { a: 0.9 });
}
const family = (key, minW, maxW, list) => { D[key] = { w: (minW + maxW) / 2, h: 100, minW, maxW, v: list.length, draw(R, W, H, o) { long(R, W, o, list[o.v % list.length], minW); } }; };

// ----- pistols ---------------------------------------------------------------------------------------------------------
/** L length · h height of the slide · y top · gb lower end of the grip · sl shape of the slide · gr shape of the grip · b bare barrel · can silencer · mag magazine that sticks out */
function hand(R, W, o, s) {
  const c = tintOr(o.tint, C.wood), m = tintOr(o.tint2, C.gun), L = s.L, h = s.h || 26, y = s.y || 13, gb = s.gb || 92, ext = (s.b || 0) + (s.can || 0), x = (W - L - ext) / 2 + (s.dx || 4), X = x + L, by = y + h * 0.42, fy = y + h - 2, gw = s.gw || 36;
  if (s.b) box(R, X - 5, by - (s.bt || 5), X + s.b, by + (s.bt || 5), 1.5, C.steelD, { d: 3 });
  if (s.mag) { const q = s.mag; if (q === 'drum') { R.part(P().circ(x + 14, gb - 2, 17), shade(c, -0.25), { d: 6 }); nail(R, x + 14, gb - 2, 3); } else if (q === 'front') MAG.slim(R, X - 30, fy + 8, 97, shade(c, -0.2)); else box(R, x - 2, gb - 8, x + gw - 6, 99, 2, C.gunD, { d: 3 }); }
  guard(R, x + gw + 4, fy + 8, x + gw + 42, fy + (s.ring ? 36 : 30), s.ring ? C.brass : m, 3.2);
  R.part(P().rp([x + gw + 18, fy + 9, x + gw + 23, fy + 9, x + gw + 25, fy + 19, x + gw + 20, fy + 25], 1.2), C.steelD, { d: 1.2 });
  const G = { rake: [x + 2, fy, x + gw + 8, fy, x + gw + 2, fy + 22, x + gw - 9, gb, x - 12, gb, x - 2, fy + 20], post: [x + 2, fy, x + gw + 8, fy, x + gw + 5, fy + 20, x + gw + 6, gb, x + 1, gb, x + 3, fy + 20], bird: [x - 2, fy, x + gw + 10, fy, x + gw, fy + 24, x + gw - 2, gb - 12, x + 8, gb, x - 8, gb - 14, x - 2, fy + 18], knife: [x - 3, fy - 2, x + gw + 8, fy, x + gw - 4, fy + 26, x + gw - 22, gb + 4, x - 6, gb, x + 4, fy + 24] };
  cut(R, [x, fy - 1, X - (s.cutd || 6), fy - 1, X - (s.cutd || 6), fy + 9, x + 6, fy + 12], [1, 1, 4, 2], shade(c, -0.18), 4);
  cut(R, G[s.gr || 'rake'], s.gr === 'bird' ? [2, 3, 10, 9, 10, 10, 8] : s.gr === 'knife' ? [3, 2, 12, 6, 4, 10] : [3, 3, 8, 4, 4, 8], c, 7, { tex: R.lod > 44 && !s.cord ? stippleTex : null });
  if (s.cord && R.lod > 24) { const q = P(); for (let t = fy + 18; t < gb - 6; t += 6) q.m(x - (t - fy) * 0.13 + 3, t + 3).l(x + gw - (t - fy) * 0.13, t); R.line(q, OUTLINE, 1.3, { a: 0.5 }); }
  mark(R, o.mark || 'wave', x + gw * 0.46 - (s.gr === 'post' ? 0 : 4), (fy + gb) / 2 + 2, 7, C.bone, { a: 0.9 });
  const sl = s.sl || 'flat';
  if (sl === 'flat') { box(R, x - 2, y, X, y + h, 2.5, m, { d: 8 }); box(R, x + L * 0.46, y + 3, x + L * 0.64, y + h * 0.5, 2, C.steelL, { d: 2, hw: 0.8 }); }
  if (sl === 'nose') cut(R, [x - 2, y + 4, x + 8, y, X - 26, y, X, y + h * 0.5, X, y + h, x - 2, y + h], [3, 4, 5, 4, 2, 2], m, 8);
  if (sl === 'saw') { const p = [x - 2, y + h, x - 2, y]; for (let q = x + 8; q < X - 12; q += 11) p.push(q, y, q + 4, y - 4, q + 8, y); p.push(X, y + 2, X, y + h); R.part(P().poly(p), m, { d: 7 }); }
  if (sl === 'pipe') { box(R, x - 2, y + h * 0.55, X - 8, y + h, 2, shade(m, -0.15), { d: 4 }); box(R, x - 6, y - 1, X, y + h * 0.66, 7, m, { d: 7 }); for (const t of [0.3, 0.74]) box(R, x + L * t, y - 2.5, x + L * t + 6, y + h * 0.7, 1.5, C.brass, { d: 2.4, hw: 0.9 }); }
  if (sl === 'open') { box(R, x + 10, y + 7, X - 4, y + 15, 3, C.steelL, { d: 3 }); const q = P().rp([x - 2, y, X, y + 2, X, y + h, x - 2, y + h], 3); q.rp([x + L * 0.34, y + 5, X - 14, y + 6, X - 14, y + h * 0.58, x + L * 0.34, y + h * 0.58], 3, true); R.part(q, m, { d: 5 }); }
  if (sl === 'step') { cut(R, [x - 2, y - 2, x + L * 0.42, y - 2, x + L * 0.48, y + 6, X, y + 6, X, y + h, x - 2, y + h], [4, 3, 2, 3, 1, 1], m, 7); box(R, x + 8, y + 3, x + L * 0.3, y + 10, 2, DARK, HOLE); }
  if (R.lod > 24) { const q = P(); for (let i = 0; i < 4; i++) q.m(x + 5 + i * 5, y + 4).l(x + 3 + i * 5, y + h - 4); R.line(q, OUTLINE, 1.1, { a: 0.5 }); }
  if (s.can) { box(R, X + (s.b || 0) * 0.2, y - 2, X + ext, y + h - 3, 5, C.poly, { d: 7, hw: 1.3 }); cord(R, X + ext - s.can * 0.72, X + ext - s.can * 0.26, y - 3, y + h - 2, c, 5); }
  if (s.ham) cut(R, [x + 1, y + 8, x - 11, y - 3, x - 6, y - 7, x + 6, y + 4], 2, C.steelD, 2);
  if (s.si === 'peri') SIGHT.peri(R, x - 6, X - 20, X, y); else if (s.si === 'owl') SIGHT.owl(R, x - 2, X, X, y); else if (s.si === 'lens') { box(R, x + 6, y - 8, X - 20, y + 1, 4, C.brass, { d: 4 }); R.fill(P().rr(X - 23, y - 7, 2.6, 7, 1), GLASS); } else { box(R, x + 4, y - 5, x + 14, y + 2, 1.2, C.gunD, { d: 2 }); box(R, X - 11, y - 5, X - 6, y + 3, 1.2, C.gunD, { d: 2 }); }
  if (s.lamp) { box(R, X - 42, fy + 9, X - 6, fy + 22, 4, C.gunD, { d: 3 }); R.fill(P().rr(X - 9, fy + 10.5, 2.8, 10, 1), '#e3d9a8', { a: 0.95 }); }
  if (s.stub) cut(R, [X - 34, fy + 8, X - 18, fy + 8, X - 20, fy + 30, X - 28, fy + 34, X - 36, fy + 30], [1, 2, 4, 5, 4], c, 4);
}
/** bl barrel · cyl kind of the cylinder · bar kind of the barrel · gr 1 = bird's head, 2 = long post */
function wheel(R, W, o, s) {
  const c = tintOr(o.tint, C.wood), m = tintOr(o.tint2, C.steelD), y = 14, tot = 104 + s.bl, x = (W - tot) / 2, k = x + 54, kw = s.cw || 38, f = k + kw + 4, X = x + tot, g = s.gr;
  cut(R, [x + 20, y + 4, x + 6, y - 8, x + 12, y - 11, x + 30, y + 2], 2.5, C.steelD, 2);
  cut(R, g === 1 ? [x + 18, y + 18, x + 46, y + 32, x + 34, y + 54, x + 34, y + 70, x + 16, y + 80, x + 2, y + 62, x + 8, y + 40] : g === 2 ? [x + 16, y + 16, x + 48, y + 32, x + 44, y + 54, x + 46, y + 84, x + 10, y + 84, x + 8, y + 44] : [x + 18, y + 18, x + 46, y + 32, x + 36, y + 58, x + 30, y + 83, x - 2, y + 80, x + 8, y + 44], [5, 5, 10, 7, 9, 10, 10].slice(0, g === 1 ? 7 : 6), c, 8);
  mark(R, o.mark || 'gear', x + 23, y + 56, 7, C.bone, { a: 0.9 }); guard(R, x + 44, y + 35, x + 80, y + 59, s.ring ? C.brass : m, 3.6);
  R.part(P().rp([x + 57, y + 37, x + 62, y + 37, x + 64, y + 46, x + 60, y + 53], 1.5), C.steelD, { d: 1.2 });
  if (s.bar === 'oct') { box(R, f, y + 3, X, y + 18, 1, m, { d: 4 }); seam(R, [f + 2, y + 8, X - 1, y + 8], 0.45); box(R, f, y + 18, X - 20, y + 23, 2, C.steelD, { d: 2 }); }
  if (s.bar === 'pipe') { box(R, f, y + 4, X, y + 16, 2, m, { d: 5 }); for (let q = f + 8; q < X - 6; q += 14) box(R, q, y + 1.5, q + 5, y + 18.5, 1.5, C.brass, { d: 2.4, hw: 0.9 }); }
  if (s.bar === 'twin') { box(R, f, y, X, y + 11, 2, m, { d: 4 }); box(R, f, y + 13, X - 4, y + 24, 2, shade(m, -0.12), { d: 4 }); box(R, X - 14, y - 2, X - 8, y + 26, 1.5, C.gunD, { d: 2 }); }
  if (s.bar === 'slab') { const q = P().rp([f, y - 3, X, y - 3, X, y + 16, X - 16, y + 27, f, y + 27], [1, 3, 3, 5, 1]); q.rr(f + 8, y + 4, Math.max(8, X - f - 26), 8, 3, true); R.part(q, m, { d: 5 }); box(R, f + 6, y + 5, X - 2, y + 11, 1, C.steelD, { d: 2 }); }
  cut(R, [X - 13, y + 4, X - 3, y + 4, X - 5, y - 9, X - 9, y - 9], 1, s.ring ? C.brass : C.gunD, 1.6);
  cut(R, [x + 16, y + 4, x + 28, y - 4, f + 4, y - 4, f + 7, y + 3, f + 7, y + 39, x + 52, y + 41, x + 30, y + 37, x + 16, y + 24], [4, 4, 2, 3, 4, 6, 6, 6], m, 7);
  box(R, k - 3, y + 1, k + kw + 3, y + 35, 2, DARK, { d: 0, hl: 0, out: false });
  if (s.cyl === 'gear') { box(R, k + 2, y, k + kw - 2, y + 35, 3, C.steel, { d: 8 }); for (let i = 0; i < 5; i++) box(R, k - 1, y + 1 + i * 7, k + kw + 1, y + 4.6 + i * 7, 1, C.brass, { d: 1.4, hw: 0.7 }); }
  else { box(R, k, y, k + kw, y + 35, s.cyl === 'egg' ? 13 : 4, C.steel, { d: 9 }); const q = P(); for (let i = 0; i < 3; i++) s.cyl === 'holes' ? q.circ(k + kw * 0.3, y + 7 + i * 10.5, 3.4).circ(k + kw * 0.72, y + 7 + i * 10.5, 3.4) : q.rr(k + kw * 0.3, y + 4 + i * 10.5, kw * 0.66, 6, 3); R.part(q, C.steelD, { d: 2, inset: true, out: false, hl: 0.6 }); }
  nail(R, x + 37, y + 22, 3);
  if (s.lens) { box(R, x + 26, y - 16, f + 20, y - 6, 4, C.brass, { d: 4 }); box(R, k, y - 8, k + 8, y - 2, 1, C.gunD, { d: 1.5 }); R.fill(P().rr(f + 17, y - 15, 2.6, 8, 1), GLASS); }
}
const pistols = (key, list, draw = hand) => { D[key] = { w: 200, h: 100, v: list.length, draw(R, W, H, o) { draw(R, W, o, list[o.v % list.length]); } }; };

pistols('dg_hnd', [
  { L: 128, sl: 'step', gr: 'rake', cord: 1, gb: 90 },
  { L: 146, h: 30, y: 11, sl: 'saw', gr: 'post', ham: 1 },
  { L: 132, sl: 'pipe', gr: 'post', mag: 'drum', gb: 76, h: 28 },
  { L: 104, sl: 'nose', gr: 'rake', can: 62, cord: 1 },
]);
pistols('dg_kwz', [
  { L: 88, h: 20, y: 22, gb: 78, gw: 28, sl: 'nose', gr: 'bird' },
  { L: 96, h: 27, y: 16, gb: 82, gw: 32, sl: 'step', gr: 'knife', ring: 1 },
  { L: 92, h: 22, y: 18, gb: 76, gw: 29, sl: 'open', gr: 'post', b: 16, bt: 4, mag: 'long' },
]);
pistols('dg_rvl', [
  { bl: 42, bar: 'oct', cyl: 'flute', gr: 0 },
  { bl: 64, bar: 'pipe', cyl: 'holes', gr: 1, cw: 42 },
  { bl: 74, bar: 'slab', cyl: 'egg', gr: 2, ring: 1, lens: 1 },
  { bl: 56, bar: 'twin', cyl: 'gear', gr: 0, cw: 44 },
], wheel);
pistols('dg_gul', [
  { L: 138, h: 22, y: 17, sl: 'open', gr: 'rake', b: 30, bt: 4, stub: 1 },
  { L: 126, h: 20, y: 20, sl: 'pipe', gr: 'knife', b: 48, bt: 3.4, si: 'lens' },
  { L: 150, h: 25, y: 19, sl: 'nose', gr: 'post', b: 26, mag: 'front', cutd: 46 },
  { L: 112, h: 28, y: 13, sl: 'flat', gr: 'post', can: 66, mag: 'front', cutd: 10 },
]);
family('dg_wsp', 178, 240, [
  { L: [44, 82, 26, 16, 10], y: 20, st: 'crutch', body: 'boiler', fore: 'grip', mag: 'slim', si: 'hoop', mz: 'cup' },
  { L: [50, 84, 24, 6, 14], y: 21, st: 'ladder', body: 'wedge', fore: 'fins', mag: 'box', mx: 0.75, si: 'leaf', mz: 'cage', mc: -0.3 },
  { L: [34, 90, 34, 10, 10], y: 24, st: 'cap', body: 'window', fore: 'shroud', mag: 'hopper', mx: 0.55, si: 'none', mz: 'claw' },
]);
family('dg_trn', 178, 240, [
  { L: [46, 70, 4, 0, 58], y: 20, st: 'coil', body: 'slab', fore: 'none', mag: 'slim', si: 'fork', mz: 'can' },
  { L: [48, 66, 6, 0, 58], y: 26, st: 'hook', body: 'hump', fore: 'none', mag: 'box', si: 'owl', mz: 'roll' },
  { L: [52, 74, 2, 0, 50], y: 22, st: 'paddle', body: 'tube', fore: 'none', mag: 'fan', mx: 0.6, si: 'brass', mz: 'can', gs: 1 },
]);
family('dg_tob', 178, 240, [
  { L: [46, 80, 34, 8, 10], y: 20, st: 'plank', body: 'frame', fore: 'twin', mag: 'box', mc: -0.2, si: 'leaf', mz: 'cup' },
  { L: [44, 84, 30, 10, 10], y: 20, st: 'crutch', body: 'hump', fore: 'boat', mag: 'drum', mx: 0.85, si: 'hoop', mz: 'horn' },
  { L: [40, 78, 44, 4, 12], y: 22, st: 'coil', body: 'window', fore: 'truss', mag: 'roll', si: 'peri', mz: 'claw', },
]);
family('dg_mul', 300, 440, [
  { L: [92, 52, 54, 100, 2], y: 22, st: 'hook', body: 'slab', fore: 'boat', mag: 'none', si: 'none', mz: 'bead', ou: 1, bt: 10, g: 1, strap: '#8a5a34' },
  { L: [88, 66, 66, 78, 2], y: 20, st: 'paddle', body: 'lever', fore: 'long', mag: 'none', si: 'leaf', mz: 'bead', tube: 0.82, bt: 9, g: 1 },
  { L: [84, 62, 56, 96, 2], y: 26, st: 'bag', body: 'boiler', fore: 'wrap', mag: 'none', si: 'none', mz: 'bead', ou: 1, three: 1, bt: 9, g: 1 },
  { L: [80, 74, 72, 62, 12], y: 20, st: 'plank', body: 'window', fore: 'pump', mag: 'none', si: 'hoop', mz: 'cup', tube: 0.8, bt: 10 },
]);
family('dg_cor', 300, 440, [
  { L: [78, 82, 64, 60, 16], y: 19, st: 'ladder', body: 'slab', fore: 'fins', mag: 'box', si: 'leaf', mz: 'cage', bt: 11 },
  { L: [72, 84, 62, 26, 56], y: 20, st: 'bag', body: 'frame', fore: 'scoop', mag: 'crate', mx: 0.8, si: 'peri', mz: 'roll', bt: 11 },
  { L: [70, 86, 70, 54, 20], y: 19, st: 'cheek', body: 'boiler', fore: 'shroud', mag: 'drum', mx: 0.85, si: 'hoop', mz: 'horn', bt: 12, hand: 1 },
]);
family('dg_kes', 285, 420, [
  { L: [76, 74, 62, 56, 17], y: 20, st: 'plank', body: 'wedge', fore: 'wrap', mag: 'box', si: 'leaf', mz: 'cup', strap: '#6e5a3c' },
  { L: [72, 72, 78, 46, 17], y: 21, st: 'crutch', body: 'frame', fore: 'truss', mag: 'fan', mx: 0.75, si: 'peri', mz: 'claw', rails: 1 },
  { L: [74, 78, 74, 42, 17], y: 24, st: 'cheek', body: 'hump', fore: 'scoop', mag: 'slim', si: 'twin', mz: 'cage', gs: 1 },
]);
family('dg_kum', 285, 420, [
  { L: [82, 78, 58, 52, 15], y: 20, st: 'paddle', body: 'boiler', fore: 'boat', mag: 'fan', si: 'leaf', mz: 'claw' },
  { L: [68, 82, 66, 52, 17], y: 20, st: 'coil', body: 'slab', fore: 'twin', mag: 'fan', mx: 0.7, si: 'hoop', mz: 'horn', lamp: 1 },
  { L: [72, 80, 60, 56, 17], y: 20, st: 'ladder', body: 'hump', fore: 'shroud', mag: 'drum', si: 'fork', mz: 'cage' },
]);
family('dg_vul', 300, 430, [
  { L: [92, 74, 70, 50, 14], y: 21, st: 'hook', body: 'slab', fore: 'long', mag: 'box', mb: 84, si: 'brass', mz: 'cup', g: 1 },
  { L: [84, 84, 66, 50, 16], y: 20, st: 'bag', body: 'window', fore: 'fins', mag: 'box', mc: -0.2, si: 'peri', mz: 'cage', bt: 9 },
  { L: [80, 82, 64, 26, 48], y: 26, st: 'cheek', body: 'wedge', fore: 'truss', mag: 'crate', mx: 0.85, si: 'scope', mz: 'can', legs: 1 },
]);
family('dg_yad', 260, 380, [
  { L: [14, 118, 40, 70, 18], y: 20, st: 'cap', body: 'boiler', fore: 'grip', mag: 'drum', mx: -0.02, si: 'hoop', mz: 'claw', bull: 1 },
  { L: [20, 110, 50, 62, 18], y: 24, st: 'cap', body: 'hump', fore: 'scoop', mag: 'fan', mx: -0.02, si: 'twin', mz: 'cup', bull: 1 },
  { L: [16, 120, 44, 30, 50], y: 22, st: 'cap', body: 'window', fore: 'twin', mag: 'box', mx: -0.02, si: 'peri', mz: 'roll', bull: 1 },
]);
family('dg_she', 300, 430, [
  { L: [84, 76, 68, 58, 14], y: 25, st: 'paddle', body: 'frame', fore: 'boat', mag: 'slim', mb: 88, si: 'brass', mz: 'cup' },
  { L: [80, 74, 74, 54, 18], y: 26, st: 'crutch', body: 'wedge', fore: 'truss', mag: 'box', si: 'scope', mz: 'claw' },
  { L: [78, 78, 66, 26, 52], y: 27, st: 'ladder', body: 'boiler', fore: 'twin', mag: 'fan', mx: 0.7, si: 'twin', mz: 'roll', gs: 1 },
]);
family('dg_her', 330, 460, [
  { L: [104, 70, 76, 68, 12], y: 25, st: 'hook', body: 'hump', fore: 'long', mag: 'flat', si: 'brass', mz: 'cup', g: 1, bt: 9 },
  { L: [92, 84, 72, 64, 18], y: 26, st: 'bag', body: 'slab', fore: 'wrap', mag: 'box', mb: 90, si: 'scope', mz: 'cage', bt: 9, legs: 1, lx: 6 },
  { L: [88, 86, 74, 62, 20], y: 27, st: 'cheek', body: 'frame', fore: 'fins', mag: 'box', mc: -0.3, si: 'owl', mz: 'horn', bt: 11, legs: 1 },
]);
family('dg_owl', 330, 460, [
  { L: [106, 66, 72, 84, 2], y: 24, st: 'hook', body: 'tube', fore: 'long', mag: 'none', si: 'scope', mz: 'none', g: 1, taper: 1 },
  { L: [98, 70, 78, 70, 14], y: 27, st: 'paddle', body: 'tube', fore: 'boat', mag: 'flat', si: 'brass', mz: 'cage', g: 1, strap: '#5f4a38' },
  { L: [88, 72, 60, 54, 56], y: 26, st: 'crutch', body: 'tube', fore: 'wrap', mag: 'slim', mb: 84, si: 'twin', mz: 'can', gs: 1 },
]);
family('dg_orc', 340, 480, [
  { L: [96, 78, 60, 86, 20], y: 25, st: 'bag', body: 'slab', fore: 'twin', mag: 'box', mb: 88, si: 'scope', mz: 'horn', bt: 10, legs: 1 },
  { L: [88, 86, 66, 74, 26], y: 26, st: 'coil', body: 'boiler', fore: 'fins', mag: 'crate', mx: 0.9, mb: 92, si: 'scope', mz: 'claw', bt: 12, legs: 1 },
  { L: [92, 80, 70, 78, 20], y: 27, st: 'cheek', body: 'frame', fore: 'truss', mag: 'box', mc: -0.2, mb: 90, si: 'brass', mz: 'cage', bt: 9, legs: 1, lx: 20 },
]);
family('dg_wal', 310, 440, [
  { L: [78, 92, 64, 62, 14], y: 20, st: 'ladder', body: 'boiler', fore: 'shroud', mag: 'crate', mx: 0.85, si: 'hoop', mz: 'horn', bt: 10, legs: 1, belt: 1, hand: 1 },
  { L: [82, 88, 58, 66, 16], y: 20, st: 'bag', body: 'hump', fore: 'fins', mag: 'drum', mx: 0.8, si: 'leaf', mz: 'cage', bt: 11, legs: 1, lx: -20 },
]);
family('dg_mam', 320, 450, [
  { L: [86, 90, 66, 60, 18], y: 20, st: 'plank', body: 'slab', fore: 'twin', mag: 'twin', mx: 0.8, si: 'fork', mz: 'claw', bt: 11, legs: 1 },
  { L: [80, 96, 62, 62, 20], y: 21, st: 'cheek', body: 'window', fore: 'truss', mag: 'crate', mx: 0.9, si: 'peri', mz: 'cup', bt: 12, legs: 1, belt: 1 },
]);

// ----- ammunition: four ways to keep it -------------------------------------------------------------------------------
const shot = (o) => o.caliber === '12g' || o.caliber === '20g';
/** One round standing at x, its base at b; n = length, r = half width, v = kind of the tip. */
function round(R, x, b, n, r, tip, v, o) {
  if (shot(o)) { box(R, x - r, b - n, x + r, b - n * 0.24, [2, 2, 0, 0], tip, { d: r * 0.7 }); box(R, x - r - 0.6, b - n * 0.26, x + r + 0.6, b, 1.4, C.brass, { d: r * 0.6, hw: 0.9 }); if (v === 1) R.fill(P().rect(x - r, b - n * 0.7, r * 2, n * 0.14), C.bone, { a: 0.85 }); return; }
  const t = b - n, h = n * 0.36, q = r * 0.78;
  if (v === 1) cut(R, [x - q, t + h, x - q, t + 2, x + q, t + 2, x + q, t + h], 1.5, tip, r * 0.5);
  else R.part(P().m(x - q, t + h + 1).c(x - q, t + h * 0.4, x - q * 0.3, t, x, t - (v === 2 ? 3 : 0)).c(x + q * 0.3, t, x + q, t + h * 0.4, x + q, t + h + 1).z(), tip, { d: r * 0.5, hw: 0.9 });
  box(R, x - r, t + h, x + r, b, [1.5, 1.5, 1, 1], C.brass, { d: r * 0.7, hw: 1 }); R.line(P().m(x - r, b - 3.4).l(x + r, b - 3.4), OUTLINE, 0.9, { a: 0.5 });
}
const ammo = (key, draw) => { D[key] = { w: 100, h: 100, v: 3, draw(R, W, H, o) { draw(R, tintOr(o.tint, C.manila), tintOr(o.tint2, C.gunD), o.v, o); mark(R, o.mark || 'wave', 82, 17, 10, C.bone, { a: 0.95 }); calibre(R, o); } }; };
ammo('dg_tin', (R, a, b, v, o) => {       // flat tin with the lid leaning behind
  cut(R, [8, 12, 92, 6, 94, 30, 10, 38], 5, shade(a, 0.12), 4); for (let i = 0; i < 4; i++) round(R, 26 + i * 17, 62, 34, 6.6, b, v, o);
  box(R, 10, 48, 94, 78, 5, a, { d: 7 }); seam(R, [14, 56, 90, 56], 0.5); mark(R, o.mark || 'wave', 52, 67, 8, C.bone, { a: 0.9 });
});
ammo('dg_band', (R, a, b, v, o) => {      // a strip of cloth loops
  for (let i = 0; i < 5; i++) round(R, 17 + i * 16, 76 - i * 4, 50, 6, b, v, o);
  cut(R, [4, 52, 96, 30, 98, 48, 6, 72], 4, a, 5); const s = P(); for (let i = 0; i < 4; i++) s.m(25 + i * 16, 49 - i * 4).l(25 + i * 16, 64 - i * 4); R.line(s, OUTLINE, 1.4, { a: 0.5 });
  R.line(P().m(6, 55).l(96, 33).m(7, 69).l(97, 46), C.bone, 1, { a: 0.5, dash: [3, 3] });
});
ammo('dg_wrap', (R, a, b, v, o) => {      // a paper twist, torn open
  round(R, 40, 70, 44, 7.5, b, v, o); round(R, 58, 74, 44, 7.5, b, v, o); round(R, 75, 70, 44, 7.5, b, v, o);
  cut(R, [14, 50, 30, 44, 42, 54, 56, 46, 70, 56, 90, 44, 86, 80, 18, 82], [2, 2, 2, 2, 2, 2, 8, 8], a, 6); R.line(P().m(20, 66).q(50, 74, 86, 62), C.flare, 2.6); seam(R, [34, 54, 30, 78], 0.3); seam(R, [66, 56, 72, 76], 0.3);
});
ammo('dg_case', (R, a, b, v, o) => {      // wooden block with holes
  for (let i = 0; i < 3; i++) round(R, 32 + i * 20, 56, 40, 7.5, shade(b, 0.1), v, o); for (let i = 0; i < 3; i++) round(R, 23 + i * 20, 66, 40, 7.5, b, v, o);
  cut(R, [6, 54, 88, 54, 96, 46, 96, 72, 88, 82, 6, 82], [2, 1, 1, 2, 2, 2], a, 7); seam(R, [88, 54, 88, 81], 0.5); seam(R, [10, 64, 84, 64], 0.3); seam(R, [10, 72, 84, 72], 0.3);
});
