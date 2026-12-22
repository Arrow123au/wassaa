// FOGLINE — item icons of js/data/cat/guns.js: 113 weapons in 19 family forms and the ammunition.
// A weapon is put together from the helpers below by a spec (one per variant): stock, receiver, handguard, magazine,
// sights, muzzle. tint = furniture (stock, grip, handguard), tint2 = metal of the receiver.
import { C, D, OUTLINE, P, TAU, clamp, glint, grooveTex, guard, rail, ribsTex, shade, slots, stippleTex, tintOr } from './iconkit.js';

const HOLE = { d: 0, hw: 0.8, hl: 0.5, inset: true, line: false, out: false, grad: false };
const DARK = '#141a1a', SCOPE = '#1f2526';
const box = (R, x0, y0, x1, y1, r, col, o) => R.part(P().rr(x0, y0, x1 - x0, y1 - y0, r), col, o);

// ----- stocks: from the butt x0 to the rear of the receiver x1; y = top of the receiver --------
const butt = (R, x0, y0, y1, w = 11) => box(R, x0, y0, x0 + w, y1, 3, C.rubber, { d: 3 });
const STOCK = {
  tele(R, x0, x1, y, c) {
    const L = x1 - x0;
    box(R, x0 + L * 0.4, y + 9, x1 + 4, y + 21, 3, C.gunD, { d: 4 });
    R.part(P().rp([x0 + 9, y + 1, x0 + L * 0.68, y + 7, x0 + L * 0.68, y + 28, x0 + L * 0.48, y + 32, x0 + L * 0.38, y + 54, x0 + 9, y + 56], [3, 3, 2, 6, 6, 3]), c, { d: 7 });
    butt(R, x0, y - 2, y + 59);
  },
  fix(R, x0, x1, y, c) {
    R.part(P().rp([x0 + 9, y + 5, x1 + 5, y + 4, x1 + 5, y + 31, x1 - 12, y + 33, x0 + 24, y + 57, x0 + 9, y + 59], [2, 2, 2, 10, 5, 3]), c, { d: 8 });
    if (R.lod > 36) box(R, x0 + 18, y + 14, x0 + 18 + (x1 - x0) * 0.36, y + 20, 3, shade(c, -0.25), HOLE);
    butt(R, x0, y + 3, y + 61, 10);
  },
  hunt(R, x0, x1, y, c) {   // wood with a wrist, no separate grip
    R.part(P().rp([x0 + 7, y + 15, x1 - 34, y + 9, x1 - 14, y + 5, x1 + 6, y + 4, x1 + 26, y + 33, x1 + 8, y + 36, x1 - 10, y + 52, x1 - 24, y + 51, x1 - 30, y + 41, x0 + 7, y + 66], [2, 12, 8, 2, 2, 8, 5, 6, 12, 2]), c, { d: 9 });
    if (R.lod > 40) { const g = P(); for (let i = 0; i < 3; i++) g.m(x0 + 16, y + 26 + i * 9).q(x0 + (x1 - x0) * 0.4, y + 20 + i * 8, x1 - 32, y + 18 + i * 6); R.line(g, OUTLINE, 0.8, { a: 0.3 }); }
    box(R, x0, y + 13, x0 + 8, y + 68, 2, C.rust, { d: 2 });
  },
  thumb(R, x0, x1, y, c) {
    const s = P().rp([x0 + 9, y + 3, x1 + 5, y + 3, x1 + 14, y + 34, x1 + 8, y + 38, x1 + 1, y + 76, x1 - 21, y + 76, x1 - 22, y + 60, x0 + 9, y + 64], [2, 2, 2, 4, 5, 5, 6, 3]);
    s.rp([x1 - 46, y + 19, x1 - 12, y + 18, x1 - 8, y + 26, x1 - 17, y + 49, x1 - 44, y + 51], [7, 5, 4, 7, 7], true);
    R.part(s, c, { d: 7 });
    butt(R, x0, y + 1, y + 67);
  },
  skel(R, x0, x1, y, c) {
    const s = P().rp([x0 + 8, y + 5, x1 + 3, y + 7, x1 + 3, y + 27, x0 + 24, y + 58, x0 + 8, y + 58], [2, 2, 2, 5, 2]);
    s.rp([x0 + 16, y + 13, x1 - 7, y + 14.5, x1 - 7, y + 22, x0 + 22, y + 49, x0 + 16, y + 49], [2, 2, 3, 3, 2], true);
    R.part(s, c, { d: 3.5 });
    butt(R, x0, y + 1, y + 63, 9);
  },
  wire(R, x0, x1, y) {
    R.tube(P().pl([x1 + 3, y + 10, x0 + 8, y + 10, x0 + 4, y + 14, x0 + 4, y + 52, x0 + 8, y + 55, x0 + 15, y + 52, x0 + 24, y + 28, x1 + 3, y + 25]), C.steelD, 4.6);
    box(R, x1 - 7, y + 5, x1 + 4, y + 30, 2, C.gunD, { d: 3 });
  },
  pdw(R, x0, x1, y, c) {
    box(R, x0 + 6, y + 6, x1 + 4, y + 11, 2, C.steelD, { d: 1.8 });
    box(R, x0 + 6, y + 23, x1 + 4, y + 28, 2, C.steelD, { d: 1.8 });
    R.part(P().rp([x0, y, x0 + 13, y + 2, x0 + 13, y + 36, x0 + 9, y + 56, x0, y + 57], [3, 3, 5, 3, 3]), c, { d: 4 });
    box(R, x1 - 9, y + 2, x1 + 4, y + 32, 2, C.gunD, { d: 3 });
  },
  strut(R, x0, x1, y, c) {
    box(R, x0 + 6, y + 9, x1 + 4, y + 19, 4, C.gunD, { d: 3 });
    box(R, x0 + (x1 - x0) * 0.45, y + 5, x1 - 8, y + 23, 4, c, { d: 4 });
    R.part(P().rp([x0, y + 1, x0 + 11, y + 1, x0 + 13, y + 22, x0 + 22, y + 52, x0 + 14, y + 58, x0 + 3, y + 52], [3, 3, 3, 4, 4, 5]), C.rubber, { d: 3.5 });
  },
  chassis(R, x0, x1, y, c) {
    R.part(P().rp([x0 + 10, y + 12, x1 + 4, y + 12, x1 + 4, y + 30, x1 - 22, y + 34, x0 + 40, y + 58, x0 + 10, y + 60], [2, 2, 2, 5, 6, 3])
      .rp([x0 + 30, y + 25, x1 - 28, y + 25, x1 - 32, y + 31, x0 + 36, y + 48, x0 + 30, y + 48], [3, 3, 3, 3, 3], true), c, { d: 5 });
    R.part(P().rp([x0 + 18, y, x1 - 20, y + 2, x1 - 16, y + 12, x0 + 16, y + 12], [4, 4, 1, 1]), shade(c, -0.18), { d: 3 });
    butt(R, x0, y + 1, y + 64, 12);
    box(R, x0 + 22, y + 56, x0 + 30, y + 67, 2, C.steelD, { d: 2 });
  },
  club(R, x0, x1, y, c) {
    R.part(P().rp([x0 + 8, y + 2, x0 + 24, y + 7, x1 + 4, y + 5, x1 + 4, y + 27, x0 + 44, y + 33, x0 + 30, y + 62, x0 + 8, y + 64], [3, 6, 2, 2, 12, 6, 3]), c, { d: 8 });
    butt(R, x0, y, y + 66, 10);
  },
  cap(R, x0, x1, y) {
    box(R, x1 - 9, y + 4, x1 + 4, y + 30, 4, C.gunD, { d: 3 });
    R.tube(P().circ(x1 - 11, y + 24, 5), C.steelD, 3);
  },
  folded(R, x0, x1, y) { box(R, x1 - 8, y + 3, x1 + 4, y + 30, 3, C.gunD, { d: 3 }); },
};

// ----- receivers ------------------------------------------------------------------------------
const port = (R, x, y, w, h) => R.line(P().rr(x, y, w, h, 1.5), OUTLINE, 0.9, { a: 0.5 });
const BODY = {
  flat(R, x0, x1, y, c, mx, mw) {
    R.part(P().rp([x0 + 2, y + 22, x1 - 6, y + 22, x1 - 8, y + 34, mx + mw + 2, y + 39, mx - 4, y + 39, x0 + 34, y + 36, x0 + 2, y + 34], 2), shade(c, 0.05), { d: 5 });
    box(R, x0, y, x1, y + 24, [2, 1, 1, 2], c, { d: 7 });
    port(R, x0 + (x1 - x0) * 0.46, y + 5, (x1 - x0) * 0.36, 11);
    box(R, x0 - 3, y + 3, x0 + 6, y + 9, 1.5, C.gunD, { d: 1.5 });
  },
  slab(R, x0, x1, y, c) {
    R.part(P().rp([x0, y + 3, x0 + 8, y, x1, y, x1, y + 35, x0, y + 35], [2, 4, 2, 2, 3]), c, { d: 9 });
    R.line(P().m(x0 + 10, y + 21).l(x1 - 8, y + 21).m(x0 + 10, y + 26).l(x1 - 30, y + 26), OUTLINE, 1.1, { a: 0.5 });
    box(R, x1 - 34, y + 5, x1 - 12, y + 14, 1.5, C.gunD, { d: 1.5, hl: 0.4, inset: true });
    box(R, x1 - 22, y + 6, x1 - 12, y + 13, 2, C.steel, { d: 2, hw: 0.8 });
  },
  dome(R, x0, x1, y, c) {
    box(R, x0, y + 15, x1, y + 36, [1, 1, 3, 3], c, { d: 6 });
    R.part(P().rp([x0, y + 17, x0 + 3, y + 4, x0 + 14, y, x1 - 20, y, x1 - 12, y + 5, x1, y + 6, x1, y + 17], [1, 6, 6, 5, 3, 1, 1]), shade(c, -0.1), { d: 5 });
    if (R.lod > 34) { const g = P(); for (let x = x0 + 18; x < x1 - 26; x += 9) g.m(x, y + 2).l(x, y + 14); R.line(g, OUTLINE, 1, { a: 0.4 }); }
    box(R, x1 - 34, y + 11, x1 - 18, y + 15.5, 2, C.steel, { d: 1.5, hw: 0.8 });
  },
  round(R, x0, x1, y, c) {
    R.part(P().rp([x0 + 8, y + 18, x1 - 2, y + 18, x1 - 4, y + 36, x0 + 6, y + 36], [1, 1, 3, 4]), shade(c, 0.06), { d: 5 });
    box(R, x0 - 2, y + 1, x1 + 2, y + 23, 8, c, { d: 7 });
    R.line(P().m(x0 + 12, y + 9).l(x1 - 14, y + 9), OUTLINE, 1.8, { a: 0.6 });
    box(R, x1 - 30, y + 4, x1 - 24, y + 12, 2, C.steelL, { d: 2, hw: 0.8 });
  },
  step(R, x0, x1, y, c, mx, mw) {
    const m = x0 + (x1 - x0) * 0.42;
    R.part(P().rp([x0, y + 8, m - 6, y + 7, m, y, x1, y, x1, y + 30, mx + mw + 4, y + 40, mx - 5, y + 40, m - 8, y + 35, x0, y + 33], [3, 3, 2, 2, 5, 2, 2, 3, 3]), c, { d: 8 });
    port(R, m + 8, y + 7, x1 - m - 18, 10);
    R.part(P().circ(x0 + 10, y + 22, 3.4), C.steel, { d: 1.2, hw: 0.8 });
  },
  bolt(R, x0, x1, y, c) {   // bolt action
    box(R, x0, y + 5, x1 + 2, y + 20, [6, 2, 2, 3], c, { d: 5 });
    R.part(P().rp([x0 + 14, y + 7, x1 - 24, y + 7, x1 - 24, y + 14, x0 + 14, y + 14], 2), C.steelL, { d: 2, inset: true, hw: 0.8 });
    R.tube(P().pl([x0 + 14, y + 13, x0 + 9, y + 26, x0 + 2, y + 34]), C.steel, 4);
    R.part(P().circ(x0 + 1, y + 36, 5), C.steelD, { d: 2 });
  },
  brk(R, x0, x1, y, c) {   // break action, engraved side plate
    R.part(P().rp([x0, y + 5, x0 + 12, y + 2, x1, y + 2, x1, y + 34, x0 + 22, y + 37, x0, y + 31], [3, 4, 1, 3, 6, 3]), c, { d: 6 });
    R.line(P().rp([x0 + 10, y + 11, x1 - 10, y + 10, x1 - 16, y + 27, x0 + 18, y + 29], 5), OUTLINE, 0.9, { a: 0.5 });
    R.part(P().circ(x1 - 9, y + 27, 3.6), C.steelD, { d: 1.4, hw: 0.8 });
    R.part(P().rp([x0 - 2, y + 4, x0 + 12, y - 2, x0 + 14, y + 2, x0 + 4, y + 7], 1.5), C.steelD, { d: 1.2 });
  },
};

// ----- handguards -----------------------------------------------------------------------------
const FORE = {
  slot(R, x0, x1, y, c) { R.part(P().rp([x0 - 2, y + 1, x1, y + 3, x1, y + 24, x0 - 2, y + 27], [2, 3, 3, 2]), c, { d: 7 }); slots(R, x0 + 7, x1 - 6, y + 10, 7, 15, 10); },
  hole(R, x0, x1, y, c) { box(R, x0 - 2, y + 2, x1, y + 26, 3, c, { d: 7 }); slots(R, x0 + 7, x1 - 5, y + 10.5, 7, 12, 7); },
  jacket(R, x0, x1, y, c) { box(R, x0 - 2, y + 4, x1, y + 24, 4, C.gunD, { d: 5 }); slots(R, x0 + 6, x1 - 5, y + 7.5, 5, 11, 6.5); slots(R, x0 + 11, x1 - 5, y + 15.5, 5, 11, 6.5); },
  rib(R, x0, x1, y, c) { R.part(P().rp([x0 - 2, y + 3, x1, y + 5, x1, y + 24, x1 - 6, y + 28, x0 - 2, y + 30], [2, 3, 4, 4, 3]), c, { d: 7, tex: grooveTex }); },
  wood(R, x0, x1, y, c) {
    box(R, x0 - 2, y + 2, x1 - 6, y + 11, [2, 4, 1, 1], shade(c, 0.06), { d: 3 });
    R.part(P().rp([x0 - 2, y + 12, x1, y + 12, x1 - 2, y + 27, x0 + 6, y + 33, x0 - 2, y + 33], [1, 3, 6, 6, 2]), c, { d: 6 });
    if (R.lod > 40) R.line(P().m(x0 + 8, y + 20).q((x0 + x1) / 2, y + 17, x1 - 10, y + 19), OUTLINE, 0.9, { a: 0.35 });
  },
  rail(R, x0, x1, y, c) {
    box(R, x0 - 2, y + 3, x1, y + 25, 1.5, c, { d: 6 });
    const t = P(); for (let x = x0 + 2; x + 4 < x1; x += 7) t.rect(x, y + 25, 4, 4);
    R.part(t, C.gunD, { d: 1.5, hw: 0.8 });
    R.line(P().m(x0 + 4, y + 14).l(x1 - 4, y + 14), OUTLINE, 1.6, { a: 0.55, dash: [5, 4] });
  },
  skel(R, x0, x1, y, c) {
    const s = P().rp([x0 - 2, y + 1, x1, y + 2, x1 - 5, y + 25, x0 - 2, y + 28], [2, 2, 4, 2]), n = Math.max(1, Math.round((x1 - x0 - 10) / 24)), w = (x1 - x0 - 12) / n;
    for (let i = 0; i < n; i++) { const a = x0 + 6 + i * w; s.rp([a + 4, y + 8, a + w - 3, y + 8, a + w - 7, y + 20, a, y + 20], 2.5, true); }
    R.part(s, c, { d: 4 });
  },
  taper(R, x0, x1, y, c) { R.part(P().rp([x0 - 2, y, x1 - 8, y + 5, x1, y + 10, x1 - 3, y + 22, x0 + 14, y + 33, x0 - 2, y + 33], [2, 5, 4, 5, 8, 2]), c, { d: 7 }); if (x1 - x0 > 34) slots(R, x0 + 10, x1 - 14, y + 12, 5, 13, 9); },
  half(R, x0, x1, y, c) { R.part(P().rp([x0 - 2, y + 15, x1, y + 15, x1 - 4, y + 29, x0 + 4, y + 33, x0 - 2, y + 33], [1, 2, 6, 5, 2]), c, { d: 6, tex: R.lod > 40 ? stippleTex : null }); },
  long(R, x0, x1, y, c) { // stock of a bolt-action rifle runs on under the barrel
    R.part(P().rp([x0 - 80, y + 16, x1, y + 17, x1 + 3, y + 23, x1 - 4, y + 29, x0 - 6, y + 34, x0 - 80, y + 36], [2, 3, 3, 6, 8, 2]), c, { d: 7 });
  },
  pump(R, x0, x1, y, c) { box(R, x0 + 14, y + 11, x1, y + 34, 6, c, { d: 7, tex: grooveTex }); },
  none() {},
};

// ----- magazines: x = left edge of the well, y = lower edge of the receiver ---------------------
const MW = { box: 28, curve: 25, slant: 24, stick: 19, long: 22, short: 28, drum: 28, dual: 34, belt: 30, big: 34, none: 26, pan: 26, side: 26, stub: 22 };
const MAGS = {
  box(R, x, y, b, c, t) { R.part(P().rp([x, y, x + 28, y, x + 32, b, x + 4, b + 1], [1, 1, 3, 3]), c, { d: 6, tex: t }); },
  big(R, x, y, b, c, t) { R.part(P().rp([x, y, x + 34, y, x + 37, b, x + 3, b + 1], [1, 1, 3, 3]), c, { d: 7, tex: t }); box(R, x + 1, b - 4, x + 39, b + 1, 1.5, C.poly, { d: 2 }); },
  curve(R, x, y, b, c, t) { const h = b - y; R.part(P().m(x, y).l(x + 25, y).q(x + 27, y + h * 0.5, x + 44, b - 7).l(x + 22, b + 1).q(x + 8, y + h * 0.6, x, y).z(), c, { d: 6, tex: t }); },
  slant(R, x, y, b, c, t) { const h = (b - y) * 0.32; R.part(P().rp([x, y, x + 24, y, x + 24 + h, b - 4, x + h + 1, b + 1], [1, 1, 3, 3]), c, { d: 6, tex: t }); },
  stick(R, x, y, b, c, t) { R.part(P().rp([x, y, x + 19, y, x + 22, b - 2, x + 4, b], [1, 1, 2, 2]), c, { d: 5, tex: t }); box(R, x + 3, b - 4, x + 24, b + 1, 1.5, C.poly, { d: 2 }); },
  long(R, x, y, b, c, t) { R.part(P().m(x, y).l(x + 21, y).q(x + 22, (y + b) / 2, x + 30, b - 3).l(x + 10, b + 1).q(x + 2, (y + b) / 2, x, y).z(), c, { d: 5, tex: t }); },
  short(R, x, y, b, c) { R.part(P().rp([x, y, x + 28, y, x + 29, y + 15, x + 2, y + 16], [1, 1, 3, 3]), c, { d: 4 }); },
  stub(R, x, y, b, c) { R.part(P().rp([x, y, x + 22, y, x + 20, y + 9, x + 3, y + 9], [1, 1, 4, 4]), c, { d: 3 }); },
  drum(R, x, y, b, c) {
    const r = Math.min(23, (b - y) / 2 + 3), cx = x + 15, cy = b - r + 1;
    box(R, x + 1, y - 3, x + 27, cy, 1, C.gunD, { d: 4 });
    R.part(P().circ(cx, cy, r), c, { d: 7 });
    R.part(P().circ(cx, cy, r * 0.6), shade(c, 0.05), { d: 2, inset: true, hl: 0.5 });
    R.part(P().circ(cx, cy, 4), C.steelD, { d: 1.4 });
  },
  dual(R, x, y, b, c, t) { MAGS.slant(R, x - 4, y, b, shade(c, -0.15), t); MAGS.slant(R, x + 12, y, b - 7, c, t); const h = (b - y) * 0.5; R.fill(P().poly([x + h * 0.3 - 3, y + h, x + h * 0.3 + 35, y + h - 3, x + h * 0.3 + 38, y + h + 6, x + h * 0.3, y + h + 9]), C.khaki); },
  belt(R, x, y, b, c) {   // ammunition box with a belt
    box(R, x - 8, y + 2, x + 48, b, 4, c, { d: 8 });
    R.line(P().m(x - 4, y + 11).l(x + 44, y + 11).m(x + 14, y + 11).l(x + 14, b - 4).m(x + 28, y + 11).l(x + 28, b - 4), OUTLINE, 1.1, { a: 0.45 });
    box(R, x + 16, y + 6, x + 27, y + 15, 2, C.steel, { d: 2, hw: 0.8 });
  },
  none() {}, pan() {}, side() {},
};

// ----- sights: x0..x1 = receiver, x2 = front of the handguard, y = top of the rail -------------------
const scope = (R, x0, x1, y, big, lens = '#7cc0b4') => {   // y = lower edge of the tube rings
  const m = (x0 + x1) / 2, h = big ? 12 : 9.6, t = y - 5 - h;
  box(R, x0 + 24, y - 7, x0 + 35, y + 3, 1.5, C.gunD, { d: 2 });
  box(R, x1 - 46, y - 7, x1 - 35, y + 3, 1.5, C.gunD, { d: 2 });
  box(R, x0 + 14, t, x1 - 22, t + h, h / 2, '#262c2d', { d: 4, hw: 1.3 });
  box(R, m - 9, t - 6, m + 5, t + 3, 2, C.gunD, { d: 2 });
  const e = big ? 3.5 : 2.5, f = big ? 7 : 4.6;
  R.part(P().rp([x0, t - e, x0 + 16, t - e, x0 + 23, t, x0 + 23, t + h, x0 + 16, t + h + e, x0, t + h + e], [2, 2, 1, 1, 2, 2]), SCOPE, { d: 4, hw: 1.3 });
  R.part(P().rp([x1 - 34, t, x1 - 22, t - f, x1, t - f, x1, t + h + f, x1 - 22, t + h + f, x1 - 34, t + h], [1, 2, 2, 2, 2, 1]), SCOPE, { d: 5, hw: 1.3 });
  R.fill(P().rr(x1 - 3.2, t - f + 2.5, 2.6, h + 2 * f - 5, 1.3), lens, { a: 0.9 });
};
const post = (R, x, y, h = 9, w = 10, b = 1) => R.part(P().rp([x - w / 2, y + b, x + w / 2, y + b, x + w / 2 - 2, y - h, x - w / 2 + 2, y - h], 1.2), C.gunD, { d: 2 });
const SIGHT = {
  iron(R, x0, x1, x2, y, c, b) { post(R, x0 + 15, y, 8, 15); post(R, x2 - 10, y, 9, 10, b); },
  ring(R, x0, x1, x2, y, c, b) { R.tube(P().circ(x0 + 14, y - 5, 4.4), C.gunD, 3); R.part(P().rp([x2 - 16, y + b, x2 - 4, y + b, x2 - 6, y - 5, x2 - 14, y - 5], 1), C.gunD, { d: 2 }); R.tube(P().circ(x2 - 10, y - 7, 4), C.gunD, 2.6); },
  dot(R, x0, x1, x2, y) { const x = x0 + (x1 - x0) * 0.4; box(R, x - 2, y - 4, x + 28, y + 2, 1.5, C.gunD, { d: 2 }); box(R, x, y - 14, x + 26, y - 2, 4, SCOPE, { d: 3, hw: 1.2 }); R.fill(P().rr(x + 22, y - 12, 3, 8, 1.2), C.flare, { a: 0.9 }); },
  holo(R, x0, x1, x2, y) {
    const x = x0 + (x1 - x0) * 0.42;
    R.part(P().rp([x, y + 1, x, y - 7, x + 8, y - 8, x + 10, y - 17, x + 28, y - 17, x + 30, y + 1], [2, 2, 2, 3, 3, 2]).rp([x + 14, y - 13.5, x + 25, y - 13.5, x + 26, y - 5, x + 13, y - 5], 1, true), SCOPE, { d: 2.5, hw: 1.2 });
    R.fill(P().rect(x + 14, y - 13, 11.5, 8), '#6fae9f', { a: 0.55 });
  },
  carry(R, x0, x1, x2, y, c) {
    R.part(P().rp([x0 + 6, y + 2, x0 + 13, y - 14, x1 - 12, y - 14, x1 - 2, y + 2], [1, 4, 5, 1]).rp([x0 + 17, y - 2, x0 + 20, y - 8, x1 - 18, y - 8, x1 - 13, y - 2], [2, 3, 3, 2], true), C.gun, { d: 3 });
    post(R, x2 - 8, y + 3, 13, 9);
  },
  tall(R, x0, x1, x2, y) { post(R, x0 + 12, y, 6, 14); R.part(P().rp([x2 - 6, y + 13 , x2 + 8, y + 13, x2 + 4, y - 11, x2 - 1, y - 11], 1.5), C.gunD, { d: 2 }); },
  scope(R, x0, x1, x2, y) { const a = x0 - 2; scope(R, a, a + clamp(x2 - a - 6, 96, 142), y + 1, true); },
  lpv(R, x0, x1, x2, y) { scope(R, x0 + 2, x0 + 92, y + 1, false); },
  night(R, x0, x1, x2, y) { box(R, x0 + 6, y - 5, x0 + 60, y + 2, 1.5, C.gunD, { d: 2 }); box(R, x0 + 2, y - 23, x0 + 76, y - 3, 4, '#2b3330', { d: 6, hw: 1.3 }); box(R, x0 - 8, y - 20, x0 + 6, y - 6, 4, C.rubber, { d: 3 }); box(R, x0 + 72, y - 25, x0 + 88, y - 1, 3, SCOPE, { d: 4 }); R.fill(P().rr(x0 + 84.5, y - 22, 3, 18, 1.4), '#8fd0a2', { a: 0.9 }); box(R, x0 + 26, y - 28, x0 + 42, y - 20, 2, C.gunD, { d: 2 }); },
  low(R, x0, x1, x2, y) { post(R, x2 - 6, y + 4, 8, 6); },
  none() {},
};

// ----- muzzles: x0 = start, x1 = end, y = bore axis ------------------------------------------------
const MUZ = {
  flash(R, x0, x1, y) { R.part(P().rp([x0, y - 7, x1, y - 6, x1, y + 6, x0, y + 7], 1.5), C.gunD, { d: 4 }); if (R.lod > 30) { const g = P(); for (let x = x0 + 6; x < x1 - 2; x += 6) g.m(x, y - 4).l(x, y + 4); R.line(g, OUTLINE, 1.2, { a: 0.7 }); } },
  brake(R, x0, x1, y) {
    const m = (x0 + x1) / 2;
    R.part(P().rp([x0, y - 6, x0 + 4, y - 9, m - 2, y - 9, m, y - 5, m + 2, y - 9, x1, y - 9, x1, y + 9, m + 2, y + 9, m, y + 5, m - 2, y + 9, x0 + 4, y + 9, x0, y + 6], 1.2), C.gunD, { d: 4 });
    R.fill(P().rect(x0 + 6, y - 4, 3, 8).rect(m + 4, y - 4, 3, 8), DARK, { a: 0.85 });
  },
  sup(R, x0, x1, y, c) { box(R, x0, y - 11, x1, y + 11, 4, C.poly, { d: 6, hw: 1.3 }); R.line(P().m(x0 + 7, y - 10).l(x0 + 7, y + 10).m(x1 - 6, y - 10).l(x1 - 6, y + 10), OUTLINE, 1.1, { a: 0.6 }); R.fill(P().rect(x0 + 9, y - 10, 5, 20), c, { a: 0.95 }); },
  cone(R, x0, x1, y) { R.part(P().rp([x0, y - 5, x1 - 4, y - 10, x1, y - 9, x1, y + 9, x1 - 4, y + 10, x0, y + 5], 1.5), C.gunD, { d: 4 }); },
  comp(R, x0, x1, y) { box(R, x0, y - 9, x1, y + 8, 2, C.gun, { d: 4 }); R.fill(P().rect(x0 + 5, y - 8, 4, 7).rect(x0 + 12, y - 8, 4, 7), DARK, { a: 0.9 }); },
  arrow(R, x0, x1, y) { R.part(P().rp([x0, y - 6, x0 + 8, y - 8, x1, y - 13, x1 - 5, y - 3, x1 - 5, y + 3, x1, y + 13, x0 + 8, y + 8, x0, y + 6], 1.5), C.gunD, { d: 4 }); R.part(P().rect((x0 + x1) / 2 - 3, y - 11, 5, 22), C.gun, { d: 2 }); },
  bead(R, x0, x1, y) { R.part(P().circ(x1 - 5, y - 7, 2.6), C.brass, { d: 1, hw: 0.7 }); },
  none() {},
};

function pistolGrip(R, x, y, b, c, k = 0) {
  const s = k === 1 ? P().rp([x, y, x + 24, y, x + 20, y + 22, x + 14, b, x - 8, b], [2, 2, 8, 5, 5]) : k === 2 ? P().rp([x + 2, y, x + 26, y, x + 25, b, x + 3, b], [2, 2, 4, 4]) : P().rp([x, y, x + 24, y, x + 16, b, x - 8, b], [2, 2, 5, 5]);
  R.part(s, c, { d: 6, tex: R.lod > 44 ? stippleTex : null });
}
const trigger = (R, x, y) => R.part(P().rp([x, y, x + 4, y, x + 6, y + 7, x + 4.4, y + 10, x + 1.4, y + 7], 1), C.steelD, { d: 1 });

/**
 * A long gun. s: L [stock, receiver, handguard, barrel, muzzle] lengths at the narrowest box · st body fore mag sight mz: helper names ·
 * y top of the receiver · mx place of the magazine (0..1 of the receiver) · mc colour of the magazine · mb lower end of it · bt barrel thickness ·
 * under: 'v' 'ang' 'bi' 'bif' 'lamp' · tube / ou: magazine tube or second barrel (share of the barrel) · grip: 0..2, -1 none · nr no rail
 */
function longGun(R, W, o, s, base) {
  const c = tintOr(o.tint, C.poly), m = tintOr(o.tint2, C.gun), y = s.y != null ? s.y : 17;
  let [sl, rl, hl, bl, ml] = s.L;
  const e = Math.max(0, W - base);
  if (hl) { sl += e * 0.24; hl += e * 0.42; bl += e * 0.34; } else { sl += e * 0.36; bl += e * 0.64; }
  const x0 = Math.max(0, (W - sl - rl - hl - bl - ml) / 2), a = x0 + sl, b = a + rl, f = b + hl, z = f + bl, end = z + ml;
  const by = y + (s.by != null ? s.by : 13.5), bt = s.bt || 8, low = y + 35, gb = Math.min(98, y + 80);
  const mag = s.mag || 'none', mw = MW[mag], mx = a + (rl - mw) * (s.mx != null ? s.mx : 0.9), mc = s.mc || C.gunD;
  const noGrip = s.grip === -1 || s.st === 'hunt' || s.st === 'thumb', rib = R.lod > 44 ? ribsTex : null;
  // behind: barrel, tubes, stock, magazine
  if (s.under === 'bi') { const h = f + (s.bx || -6); R.tube(P().pl([h, by + 6, h - 12, 97]), C.steelD, 4.4); R.tube(P().pl([h + 3, by + 6, h + 15, 97]), C.steelD, 4.4); }
  if (s.ou) box(R, b - 4, by + bt / 2 + 0.6, end - 1, by + bt * 1.5 + 0.6, 2, C.gun, { d: 3 });
  if (s.tube) box(R, b - 6, by + bt / 2 + 1.5, b + (end - b) * s.tube, by + bt / 2 + 12.5, 2.5, C.gun, { d: 3.5 });
  if (s.gas) box(R, b, y + 1, f + bl * s.gas, y + 8, 3, C.gunD, { d: 2 });
  box(R, b - 4, by - bt / 2, ml && s.mz !== 'bead' ? z + 3 : end, by + bt / 2, 1.6, s.bc || C.gunD, { d: bt * 0.36, hw: 1.1 });
  if (s.flute && R.lod > 30) R.line(P().m(f + 5, by).l(z - 4, by), OUTLINE, 1.4, { a: 0.5 });
  STOCK[s.st](R, x0, a, y, c, s);
  if (!noGrip) pistolGrip(R, a + 10, low - 1, gb, s.gc || c, s.grip);
  MAGS[mag](R, mx, low - 3, s.mb || Math.min(97, y + 77), mc, rib);
  if (s.st === 'hunt') guard(R, a + 14, y + 33, a + 44, y + 52, C.gunD, 2.8);
  else guard(R, a + (noGrip ? 8 : 32), low - 1, Math.max(a + 48, Math.min(mx + 1, a + 66)), low + 15, m, 2.8);
  trigger(R, a + (s.st === 'hunt' ? 26 : noGrip ? 28 : 43), low + 1);
  // front: handguard, receiver, rail, sights
  if (s.fore === 'long') FORE.long(R, b, f, y, c);
  BODY[s.body](R, a, b, y, m, mx, mw);
  if (s.fore && s.fore !== 'long') FORE[s.fore](R, b, f, y, s.fc || c);
  if (s.mz) MUZ[s.mz](R, z, end, by, s.sc || c);
  if (s.tube) box(R, b + (end - b) * s.tube - 9, by - bt / 2 - 1.5, b + (end - b) * s.tube, by + bt / 2 + 13.5, 2, C.gunD, { d: 2.5 });
  let ry = y;
  if (!s.nr) { rail(R, a + 3, s.rf && hl ? f - 3 : b - 2, y - 5, 6); ry = y - 5; }
  SIGHT[s.sight || 'iron'](R, a, b, s.sight === 'low' ? end : hl > 20 ? f : b + 6, ry, c, s.rf ? 1 : 12);
  // extras
  if (mag === 'pan') { R.part(P().rp([a + 14, y - 1, a + 20, y - 14, b - 6, y - 14, b, y - 1], [3, 5, 5, 3]), mc, { d: 5 }); R.line(P().m(a + 20, y - 7).l(b - 6, y - 7), OUTLINE, 1.1, { a: 0.5 }); }
  if (mag === 'side') { box(R, b - 40, y + 7, b - 14, y + 27, 3, mc, { d: 6 }); R.line(P().rr(b - 35, y + 11, 16, 12, 2), OUTLINE, 1, { a: 0.5 }); }
  if (mag === 'belt') { const r = P(); for (let i = 0; i < 5; i++) r.rr(mx + 4 + i * 6, y + 21, 4.2, 15, 1.6); R.part(r, C.brass, { d: 1.6, hw: 0.8, ao: 0.3 }); }
  if (s.st === 'folded') { box(R, a + 6, y + 9, a + 10 + sl * 0.2 + rl * 0.9, y + 15, 2, C.steelD, { d: 2, ao: 0.35 }); box(R, b - 6, y + 4, b + 3, y + 40, 3, C.rubber, { d: 3, ao: 0.35 }); }
  if (s.shells) for (let i = 0; i < s.shells; i++) { const x = a + 9 + i * 11; box(R, x, y + 3.5, x + 8.4, y + 20, [2.5, 2.5, 0, 0], s.shc || '#a6402f', { d: 3, hw: 0.8 }); box(R, x, y + 20, x + 8.4, y + 26, [0, 0, 1.5, 1.5], C.brass, { d: 2, hw: 0.8 }); }
  const u = s.under, ux = f - (s.ux || 26);
  if (u === 'v') R.part(P().rp([ux - 6, y + 25, ux + 8, y + 25, ux + 7, y + 60, ux - 4, y + 60], [2, 2, 5, 5]), C.poly, { d: 4, ao: 0.3 });
  if (u === 'ang') R.part(P().rp([ux - 22, y + 25, ux + 12, y + 25, ux - 10, y + 48, ux - 18, y + 47], [2, 3, 5, 5]), C.poly, { d: 4, ao: 0.3 });
  if (u === 'bif') { R.tube(P().pl([f - 6, y + 31, Math.max(b + 6, f - 64), y + 33]), C.steelD, 4); box(R, f - 11, y + 25, f - 1, y + 35, 2, C.gunD, { d: 2 }); }
  if (u === 'lamp') { box(R, f - 34, y + 26, f - 6, y + 37, 3, C.gunD, { d: 3 }); box(R, f - 8, y + 24, f + 2, y + 39, 2, SCOPE, { d: 3 }); R.fill(P().rr(f - 0.6, y + 26, 2.4, 11, 1), '#e3d9a8', { a: 0.9 }); }
  if (s.stripe) R.fill(P().rect(a + (rl) * 0.2, y + 26, 16, 4), s.stripe, { a: 0.95 });
  if (s.strap) R.line(P().m(x0 + 16, y + 56).q((x0 + f) / 2, 118, f - 6, y + 27), s.strap, 3.4, { a: 0.95 });
}
const family = (key, minW, maxW, list) => { D[key] = { w: (minW + maxW) / 2, h: 100, minW, maxW, v: list.length, draw(R, W, H, o) { longGun(R, W, o, list[o.v % list.length], minW); } }; };

// ----- pistols --------------------------------------------------------------------------------
/** s: L slide length · h height of it · y top · gw grip width · gb lower end of the grip · k rake · sl slide style · d share of the frame under the slide · b bare barrel … */
function handGun(R, W, o, s) {
  const fr = tintOr(o.tint, C.poly), sc = tintOr(o.tint2, C.gun), L = s.L || 137, h = s.h || 27, y = s.y || 10, gw = s.gw || 40, gb = s.gb || 96, k = s.k != null ? s.k : 11;
  const ext = (s.b || 0) + (s.comp ? 20 : 0) + (s.sup || 0), x = (W - L - ext) / 2, fy = y + h - 2, X = x + L, g = x + gw + 17, sty = s.sl || 0, by = y + h * 0.42;
  if (s.b) box(R, X - 4, by - 4.5, X + s.b, by + 4.5, 1.5, s.bc || C.steelD, { d: 3 });
  if (!s.dot) box(R, x + 5, y - 5.5, x + 16, y + 3, 1.5, sc, { d: 2, line: false });
  if (sty !== 2) box(R, X - 13, y - 5, X - 7, y + 3, 1.2, sc, { d: 2, line: false });
  if (s.hm) R.part(P().rp([x - 1, y + 8, x - 9, y - 1, x - 5, y - 4, x + 4, y + 6], 2), C.steelD, { d: 1.6 });
  if (s.mg) box(R, x + 1 - k, gb - 4, x + gw + 1 - k, gb + s.mg, 2, C.gunD, { d: 3 });
  const xd = x + L * (s.d || 0.95);
  const f = P().rp([x + 4, fy, xd, fy, xd, fy + 11, g + 37, fy + 14, g + 36, fy + 31, g + 29, fy + 39, g, fy + 39, g - 8, fy + 35, x + gw + 1 - k + 4, gb, x - k + 1, gb, x, fy + 17, x - (s.bv || 5), fy + 7],
    [2, 1, 3, 2, 7, 7, 4, 7, 3, 4, 8, 4]);
  f.rp([g, fy + 15, g + 30, fy + 15, g + 29, fy + 28, g + 24, fy + 33, g + 4, fy + 33, g - 1, fy + 28], [2, 2, 5, 5, 4, 4], true);
  R.part(f, fr, { d: 7 });
  R.part(P().rp([x + 7, fy + 21, x + gw + 4, fy + 21, x + gw - k + 7, gb - 8, x + 6 - k, gb - 8], 4), s.gp || shade(fr, -0.12), { d: 3, hl: 0.45, inset: !s.gp, tex: R.lod > 44 && !s.gp ? stippleTex : null });
  R.part(P().rp([g + 12, fy + 15, g + 17, fy + 15, g + 20, fy + 24, g + 19, fy + 30, g + 15, fy + 31, g + 14, fy + 24], 1.5), s.tc || C.gunD, { d: 1.5, hw: 0.7 });
  if (!s.mg) box(R, x - k - 1, gb - 3, x + gw + 5 - k, gb + 3, 1.8, shade(fr, -0.1), { d: 2 });
  if (sty === 2) {   // open top: slide behind, bare barrel in front
    const m = x + L * 0.52;
    box(R, m - 6, y + 3, X, y + 14, 2, C.steelD, { d: 3.5, hw: 1.2 });
    box(R, m - 6, y + 14, xd, y + h, 1.5, sc, { d: 4 });
    R.part(P().rp([X - 11, y + 4, X - 3, y + 4, X - 5, y - 4, X - 9, y - 4], 1), C.gunD, { d: 1.5 });
    R.part(P().rp([x, y, m, y, m + 6, y + 6, m + 6, y + h, x, y + h], [3, 2, 2, 1, 1]), sc, { d: 7, hw: 1.3 });
  } else if (sty === 5) {   // fixed heavy barrel, small bolt at the back
    box(R, x + L * 0.36, y + 1, X, y + 18, 3, sc, { d: 6, hw: 1.3 });
    box(R, x + 2, y + 15, xd, y + h, 2, shade(sc, 0.06), { d: 4 });
    box(R, x + 2, y + 1, x + L * 0.38, y + 18, 3, C.steel, { d: 5, hw: 1.3 });
  } else R.part(P().rp([x, y, X - (sty === 3 ? 4 : 6), y, X, y + (sty === 3 ? 10 : 6), X, y + h, x, y + h], [2.5, sty === 3 ? 12 : 3, sty === 3 ? 8 : 3, 1, 1]), sc, { d: 8, hw: 1.3 });
  if (sty === 1) { slots(R, x + L * 0.38, X - 10, y + 6, 8, 17, 12); }
  if (sty === 4) { R.line(P().m(x + 34, y + h - 9).l(X - 6, y + h - 9), OUTLINE, 1.3, { a: 0.5 }); box(R, x + L * 0.42, y + 4, x + L * 0.62, y + 12, 1.5, C.steel, { d: 2, hw: 0.8 }); }
  if (R.lod > 26) { const sr = P(); for (let i = 0; i < 5; i++) sr.m(x + 8 + i * 4.6, y + 4).l(x + 8 + i * 4.6, y + (sty === 5 ? 15 : h - 4)); R.line(sr, OUTLINE, 1, { a: 0.5 }); }
  if (sty === 0 || sty === 3) R.line(P().rr(x + L * 0.44, y + 3, L * 0.2, h * 0.36, 1.5), OUTLINE, 1, { a: 0.55 });
  if (s.comp) { box(R, X, y + 1, X + 19, y + h, 2, C.steelD, { d: 5, hw: 1.2 }); R.fill(P().rect(X + 5, y + 2, 3.4, 9).rect(X + 11, y + 2, 3.4, 9), DARK, { a: 0.85 }); }
  if (s.sup) { box(R, X + 2, y - 1, X + s.sup, y + h - 4, 4, C.poly, { d: 6, hw: 1.3 }); R.fill(P().rect(X + 8, y, 5, h - 6), s.rc || C.teal); }
  if (s.dot) { R.part(P().rp([x + 12, y + 1, x + 13, y - 8, x + 34, y - 8, x + 36, y + 1], [1, 3, 3, 1]), SCOPE, { d: 2 }); R.fill(P().rr(x + 30, y - 6, 3, 5, 1), C.flare, { a: 0.9 }); }
  if (s.lamp) { box(R, xd - 34, fy + 11, xd - 1, fy + 24, 3, C.gunD, { d: 3 }); R.fill(P().rr(xd - 4, fy + 13, 2.6, 9, 1), '#e3d9a8', { a: 0.9 }); }
  if (s.mk) R.fill(P().rect(x + 38, y + h - 6, 14, 3), s.mk);
  if (!s.comp && !s.sup && !s.b) R.fill(P().rr(X - 3.6, by - 4, 3, 8, 1), OUTLINE, { a: 0.65 });
}
const pistols = (key, list, w = 200) => { D[key] = { w, h: 100, v: list.length, draw(R, W, H, o) { handGun(R, W, o, list[o.v % list.length]); } }; };

/** s: bl barrel · bh height of it · cw cylinder · ch height · lug full underlug · rib · g grip 'bird' | 'big' | 'wood' */
function revolver(R, W, o, s) {
  const gr = tintOr(o.tint, C.wood), m = tintOr(o.tint2, C.steelD), bl = s.bl, cw = s.cw || 38, ch = s.ch || 33;
  const tot = 60 + cw + 10 + bl, x = (W - tot) / 2, cx = x + 58, fx = cx + cw + 4, X = fx + 6 + bl, y = 12;
  R.part(P().rp([x + 18, y + 6, x + 10, y - 5, x + 16, y - 8, x + 28, y + 5], 2.5), C.steelD, { d: 2 });
  // grip
  const g = s.g === 'bird' ? P().rp([x + 20, y + 22, x + 48, y + 34, x + 36, y + 56, x + 30, y + 72, x + 8, y + 66, x + 6, y + 44], [6, 6, 12, 8, 10, 12])
    : s.g === 'big' ? P().rp([x + 20, y + 18, x + 50, y + 34, x + 46, y + 52, x + 44, y + 86, x + 6, y + 87, x + 4, y + 60, x + 12, y + 40], [6, 6, 6, 4, 4, 10, 10])
      : P().rp([x + 20, y + 20, x + 48, y + 34, x + 38, y + 58, x + 36, y + 80, x + 2, y + 82, x + 2, y + 66, x + 12, y + 42], [6, 6, 10, 5, 6, 8, 12]);
  R.part(g, gr, { d: 7, tex: s.g === 'big' && R.lod > 44 ? stippleTex : null });
  guard(R, x + 44, y + 36, x + 82, y + 60, m, 3.6);
  R.part(P().rp([x + 58, y + 38, x + 63, y + 38, x + 65, y + 46, x + 63, y + 53, x + 59, y + 47], 1.5), C.gunD, { d: 1.2 });
  // barrel
  const bh = s.bh || 13;
  if (s.lug) box(R, fx, y + 4 + bh - 3, X - (s.lug === 2 ? bl * 0.55 : 2), y + 4 + bh + 9, [0, 2, 5, 0], shade(m, -0.08), { d: 4 });
  else box(R, fx, y + 6 + bh, fx + bl * 0.6, y + 11 + bh, 2, C.steel, { d: 2 });
  if (s.oct) { R.part(P().rect(fx, y + 3, X - fx, bh + 2), m, { d: 4, hw: 1.3 }); R.line(P().m(fx + 2, y + 8.5).l(X, y + 8.5), OUTLINE, 0.9, { a: 0.4 }); }
  else box(R, fx, y + 4, X, y + 4 + bh, [0, 2, 2, 0], m, { d: 5, hw: 1.3 });
  if (s.rib) { box(R, fx, y - 1, X - 2, y + 5, 1, shade(m, -0.1), { d: 2 }); slots(R, fx + 6, X - 8, y + 1.4, 2.4, 12, 8); }
  if (s.brake) R.fill(P().rect(X - 14, y + 4, 3.4, 9).rect(X - 8, y + 4, 3.4, 9), DARK, { a: 0.85 });
  R.part(P().rp([X - 14, y + (s.rib ? 0 : 5), X - 3, y + (s.rib ? 0 : 5), X - 4, y - 5, X - 8, y - 5], 1), s.fs || C.gunD, { d: 1.5 });
  // frame with a window for the cylinder
  R.part(P().rp([x + 18, y + 4, x + 28, y - 1, fx + 4, y - 1, fx + 8, y + 5, fx + 8, y + ch + 6, x + 52, y + 42, x + 30, y + 38, x + 18, y + 24], [4, 3, 3, 2, 4, 4, 6, 6]), m, { d: 7, hw: 1.3 });
  box(R, cx - 3, y + 5, cx + cw + 3, y + 5 + ch - 3, 2, DARK, { d: 0, hl: 0, out: false });
  const c = box(R, cx, y + 3, cx + cw, y + 3 + ch, 4, s.cc || C.steel, { d: 9, hw: 1.4 });
  const fl = P(); for (let i = 0; i < 3; i++) fl.rr(cx + cw * 0.36, y + 6.5 + i * (ch - 4) / 3, cw * 0.62, (ch - 4) / 3 - 4, 3.5);
  R.part(fl, s.cc || C.steelD, { d: 2, inset: true, out: false, hl: 0.6 });
  R.part(P().circ(x + 38, y + 24, 3), C.steelL, { d: 1, hw: 0.7 });
  if (s.rail) rail(R, x + 34, fx + 2, y - 6, 6);
  if (s.gold) R.line(P().m(fx + 8, y + 4 + bh * 0.5).l(X - 6, y + 4 + bh * 0.5), C.gold, 1.6, { a: 0.9 });
}

pistols('gun_hnd', [
  { L: 116, gb: 86, gw: 36, d: 0.93 },                                            // terrier: short
  { L: 142, sl: 5, b: 10, d: 0.7, mk: '#d8b04a' },                                // setter: fixed barrel trainer
  { L: 136, h: 29, d: 0.96, mk: '#b9c4c1', lamp: 1 },                              // husky
  { L: 134, h: 31, y: 9, sl: 4, d: 0.62, hm: 1, gp: C.wood, gw: 42, bv: 9 },        // mastiff
  { L: 164, h: 26, sl: 1, d: 0.8, dot: 1, y: 13, tc: C.brass },                    // pointer
  { L: 140, h: 27, sl: 1, comp: 1, dot: 1, y: 12, mg: 3, gb: 94, bv: 10, tc: C.flare }, // saluki
  { L: 154, h: 32, y: 9, sl: 4, d: 0.98, gw: 45, hm: 1, bv: 10, k: 14, gp: '#3a2c24' }, // wolfhound
]);
pistols('gun_kwz', [
  { L: 92, h: 22, y: 20, gb: 74, gw: 30, sl: 2, d: 0.94, k: 6 },
  { L: 100, h: 27, y: 16, gb: 80, gw: 34, sl: 3, d: 0.94, k: 8 },
  { L: 98, h: 24, y: 18, gb: 86, gw: 34, sl: 3, d: 0.9, sup: 72, k: 9 },
  { L: 106, h: 34, y: 12, gb: 82, gw: 42, sl: 3, d: 0.95, k: 6 },
  { L: 104, h: 26, y: 16, gb: 86, gw: 36, sl: 4, d: 0.7, hm: 1, gp: C.bone, bv: 8, tc: C.gold },
  { L: 104, h: 25, y: 16, gb: 82, gw: 34, sl: 1, d: 0.95, k: 12, mg: 8 },
], 180);
D.gun_rvl = { w: 205, h: 100, v: 6, draw(R, W, H, o) {
  revolver(R, W, o, [
    { bl: 34, cw: 34, ch: 32, g: 'bird', lug: 1 },
    { bl: 92, cw: 34, ch: 27, bh: 10, g: 'wood', fs: C.brass },
    { bl: 58, cw: 38, ch: 38, bh: 17, g: 'wood', oct: 1 },
    { bl: 72, cw: 40, ch: 34, g: 'big', lug: 2, rib: 1 },
    { bl: 66, cw: 38, ch: 34, g: 'wood', lug: 1, gold: 1, fs: C.gold },
    { bl: 92, cw: 42, ch: 36, bh: 15, g: 'big', lug: 1, rib: 1, brake: 1, rail: 1 },
  ][o.v % 6]);
}};
pistols('gun_gul', [
  { L: 150, h: 24, sl: 5, d: 0.62, k: 18, gw: 38 },
  { L: 146, h: 24, sl: 2, d: 0.9, k: 14, gw: 38 },
  { L: 148, h: 26, sl: 0, d: 0.97, k: 13, b: 14, lamp: 1 },
  { L: 122, h: 24, sl: 2, d: 0.96, k: 14, gb: 90, mg: 9, dot: 1, y: 13 },
  { L: 166, h: 26, sl: 1, d: 0.96, k: 16, b: 12, mg: 3, gb: 94, bv: 9, tc: C.gold },
]);

// ----- submachine guns ----------------------------------------------------------------------------
family('gun_wsp', 178, 240, [
  { L: [42, 74, 0, 42, 10], st: 'wire', body: 'round', mag: 'stick', mx: 0.98, sight: 'low', nr: 1, mz: 'flash', bt: 7 },
  { L: [34, 78, 22, 16, 12], st: 'pdw', body: 'flat', fore: 'hole', mag: 'stick', mx: 1, sight: 'ring', mz: 'flash' },
  { L: [44, 74, 28, 16, 0], st: 'strut', body: 'slab', fore: 'half', mag: 'long', mx: 0.94, sight: 'iron', nr: 1, bt: 9 },
  { L: [46, 80, 30, 6, 12], st: 'skel', body: 'slab', fore: 'rib', mag: 'drum', mx: 0.94, sight: 'dot', mz: 'comp' },
  { L: [48, 72, 38, 12, 0], st: 'hunt', body: 'round', fore: 'jacket', mag: 'stick', mx: 0.95, sight: 'low', nr: 1, bt: 7 },
  { L: [46, 72, 30, 22, 8], st: 'tele', body: 'flat', fore: 'skel', mag: 'long', mx: 0.96, sight: 'lpv', y: 30, mz: 'flash' },
  { L: [40, 78, 34, 4, 18], st: 'skel', body: 'step', fore: 'rail', mag: 'stick', mx: 0.9, sight: 'holo', y: 23, mz: 'brake', under: 'v', ux: 14, rf: 1 },
  { L: [44, 82, 30, 4, 16], st: 'tele', body: 'step', fore: 'taper', mag: 'dual', mx: 0.96, sight: 'dot', mz: 'cone', y: 20 },
]);
family('gun_trn', 178, 240, [
  { L: [36, 70, 0, 4, 66], st: 'wire', body: 'round', mag: 'stick', mx: 0.98, sight: 'iron', mz: 'sup', nr: 1 },
  { L: [38, 74, 18, 0, 46], st: 'pdw', body: 'slab', fore: 'half', mag: 'box', mx: 0.98, sight: 'dot', mz: 'sup', y: 20 },
  { L: [44, 72, 0, 0, 62], st: 'skel', body: 'step', mag: 'long', mx: 0.96, sight: 'holo', y: 23, mz: 'sup' },
  { L: [42, 76, 26, 0, 34], st: 'tele', body: 'dome', fore: 'rail', mag: 'curve', mx: 0.8, sight: 'dot', mz: 'sup', y: 21, rf: 1, mb: 90 },
  { L: [46, 74, 22, 0, 36], st: 'thumb', body: 'flat', fore: 'skel', mag: 'long', mx: 0.98, sight: 'lpv', y: 30, mz: 'sup' },
]);
family('gun_tob', 178, 240, [
  { L: [14, 84, 0, 30, 10], st: 'cap', body: 'round', mag: 'stick', mx: 0.7, sight: 'low', nr: 1, mz: 'flash', bt: 7 },
  { L: [14, 92, 0, 10, 14], st: 'folded', body: 'slab', mag: 'stick', mx: 0.62, sight: 'iron', nr: 1, mz: 'flash', by: 11 },
  { L: [34, 70, 26, 34, 0], st: 'wire', body: 'flat', fore: 'half', mag: 'stick', mx: 1, sight: 'tall', bt: 6 },
  { L: [32, 82, 26, 12, 12], st: 'pdw', body: 'step', fore: 'taper', mag: 'slant', mx: 0.9, sight: 'iron', mz: 'cone' },
  { L: [40, 72, 44, 6, 12], st: 'strut', body: 'round', fore: 'jacket', mag: 'long', mx: 1, sight: 'ring', nr: 1, mz: 'flash', bt: 7 },
  { L: [36, 96, 18, 8, 12], st: 'pdw', body: 'slab', fore: 'half', mag: 'pan', mc: '#6d7f7a', sight: 'none', nr: 1, mz: 'flash', y: 24, under: 'v', ux: 4 },
  { L: [38, 74, 40, 6, 20], st: 'skel', body: 'step', fore: 'skel', mag: 'long', mx: 0.96, sight: 'holo', y: 23, mz: 'brake', rf: 1, under: 'ang', ux: 14 },
]);

// ----- shotguns -----------------------------------------------------------------------------------
family('gun_mul', 300, 440, [
  { L: [86, 48, 40, 126, 0], st: 'hunt', body: 'brk', fore: 'half', sight: 'none', nr: 1, mz: 'bead', bt: 10, y: 24 },
  { L: [82, 48, 44, 118, 0], st: 'hunt', body: 'brk', fore: 'half', sight: 'none', nr: 1, mz: 'bead', bt: 14, by: 11, y: 24, strap: C.leather },
  { L: [84, 50, 58, 108, 0], st: 'hunt', body: 'brk', fore: 'half', sight: 'none', nr: 1, mz: 'bead', bt: 9.5, by: 8.5, ou: 1, y: 24 },
  { L: [84, 68, 66, 78, 0], st: 'hunt', body: 'slab', fore: 'pump', sight: 'none', nr: 1, mz: 'bead', bt: 10, by: 7, tube: 0.72, y: 22 },
  { L: [76, 66, 62, 66, 0], st: 'fix', body: 'dome', fore: 'pump', sight: 'low', nr: 1, bt: 9, by: 7, tube: 0.9 },
  { L: [16, 54, 46, 60, 0], st: 'cap', body: 'brk', fore: 'half', sight: 'none', nr: 1, mz: 'bead', bt: 14, by: 11, y: 12, grip: 1 },
  { L: [84, 70, 70, 78, 0], st: 'thumb', body: 'slab', fore: 'pump', sight: 'ring', bt: 10, by: 7, tube: 0.98, shells: 4 },
  { L: [16, 84, 84, 92, 18], st: 'folded', body: 'slab', fore: 'pump', sight: 'ring', bt: 9, by: 7, tube: 0.78, mz: 'comp', shc: C.gold },
  { L: [68, 84, 76, 46, 18], st: 'tele', body: 'step', fore: 'pump', sight: 'dot', bt: 11, by: 7, tube: 0.86, mz: 'brake', y: 21, shells: 0, under: 'lamp' },
]);
family('gun_cor', 300, 440, [
  { L: [80, 60, 62, 84, 0], st: 'hunt', body: 'dome', fore: 'half', sight: 'none', nr: 1, mz: 'bead', bt: 9, by: 8, tube: 0.46, y: 22 },
  { L: [80, 70, 68, 76, 0], st: 'fix', body: 'slab', fore: 'slot', sight: 'low', nr: 1, bt: 10, by: 8, tube: 0.78 },
  { L: [64, 74, 58, 66, 16], st: 'pdw', body: 'flat', fore: 'hole', mag: 'curve', mx: 0.94, sight: 'iron', mz: 'flash', bt: 9 },
  { L: [80, 76, 70, 52, 20], st: 'thumb', body: 'flat', fore: 'rib', mag: 'big', mx: 0.98, sight: 'ring', mz: 'comp', bt: 11, rf: 1 },
  { L: [58, 82, 84, 34, 22], st: 'skel', body: 'step', fore: 'rail', mag: 'long', mx: 0.9, sight: 'holo', y: 23, mz: 'brake', bt: 11, rf: 1, under: 'v' },
  { L: [70, 84, 66, 40, 18], st: 'strut', body: 'slab', fore: 'jacket', mag: 'drum', mx: 0.92, sight: 'tall', mz: 'cone', bt: 11, nr: 1 },
  { L: [72, 80, 88, 26, 24], st: 'tele', body: 'step', fore: 'skel', mag: 'box', mx: 0.94, sight: 'dot', y: 21, mz: 'arrow', bt: 10, rf: 1, under: 'ang' },
]);

{ const g = D.gun_mul, draw = g.draw; g.alt = { maxA: 1.9, w: 182, h: 100, draw }; }   // sawn-off gun in 3x2 cells
// ----- rifles -------------------------------------------------------------------------------------
family('gun_kes', 285, 420, [
  { L: [74, 88, 56, 40, 14], st: 'fix', body: 'flat', fore: 'rib', mag: 'box', mx: 0.94, sight: 'carry', nr: 1, y: 19, mz: 'flash' },
  { L: [62, 86, 50, 28, 24], st: 'tele', body: 'flat', fore: 'hole', mag: 'curve', mx: 0.94, sight: 'iron', mz: 'cone' },
  { L: [70, 88, 74, 24, 14], st: 'tele', body: 'step', fore: 'skel', mag: 'curve', mx: 0.94, sight: 'dot', mz: 'flash', y: 21, rf: 1 },
  { L: [76, 88, 62, 32, 18], st: 'fix', body: 'slab', fore: 'slot', mag: 'slant', mx: 0.94, sight: 'ring', mz: 'comp', rf: 1 },
  { L: [60, 84, 62, 22, 26], st: 'strut', body: 'flat', fore: 'rail', mag: 'curve', mx: 0.94, sight: 'holo', y: 23, mz: 'brake', rf: 1, under: 'v', ux: 18 },
  { L: [68, 86, 82, 14, 26], st: 'tele', body: 'step', fore: 'rail', mag: 'box', mx: 0.92, sight: 'lpv', y: 31, mz: 'brake', rf: 1, under: 'ang' },
  { L: [72, 88, 84, 20, 18], st: 'skel', body: 'flat', fore: 'slot', mag: 'curve', mx: 0.94, sight: 'holo', y: 23, mz: 'flash', rf: 1, under: 'lamp' },
  { L: [72, 86, 70, 52, 4], st: 'thumb', body: 'flat', fore: 'taper', mag: 'slant', mx: 0.96, sight: 'lpv', y: 31, bt: 9, flute: 1 },
  { L: [68, 90, 80, 0, 46], st: 'chassis', body: 'step', fore: 'skel', mag: 'box', mx: 0.94, sight: 'lpv', y: 31, mz: 'sup', rf: 1 },
]);
family('gun_kum', 285, 420, [
  { L: [72, 80, 58, 52, 0], st: 'fix', body: 'dome', fore: 'wood', mag: 'curve', mx: 0.84, sight: 'tall', nr: 1, gas: 0.3, bt: 7 },
  { L: [64, 82, 50, 52, 14], st: 'wire', body: 'dome', fore: 'rib', mag: 'curve', mx: 0.84, sight: 'tall', nr: 1, gas: 0.3, mz: 'flash', bt: 7 },
  { L: [62, 82, 60, 34, 22], st: 'skel', body: 'dome', fore: 'hole', mag: 'long', mx: 0.86, sight: 'tall', nr: 1, gas: 0.4, mz: 'cone' },
  { L: [66, 84, 60, 44, 16], st: 'pdw', body: 'dome', fore: 'taper', mag: 'slant', mx: 0.86, sight: 'dot', y: 21, gas: 0.25, mz: 'flash' },
  { L: [66, 84, 70, 24, 24], st: 'strut', body: 'dome', fore: 'rail', mag: 'curve', mx: 0.84, sight: 'holo', y: 24, mz: 'brake', rf: 1, under: 'v' },
  { L: [72, 84, 66, 40, 20], st: 'thumb', body: 'dome', fore: 'wood', mag: 'drum', mx: 0.84, sight: 'tall', gas: 0.3, mz: 'cone', nr: 1 },
  { L: [72, 86, 76, 28, 20], st: 'tele', body: 'dome', fore: 'skel', mag: 'long', mx: 0.88, sight: 'lpv', y: 31, mz: 'comp', rf: 1, gas: 0.3 },
  { L: [68, 88, 78, 0, 48], st: 'skel', body: 'dome', fore: 'rail', mag: 'dual', mx: 0.82, sight: 'dot', y: 21, mz: 'sup', rf: 1 },
]);
family('gun_vul', 300, 430, [
  { L: [88, 82, 62, 52, 12], st: 'hunt', body: 'dome', fore: 'wood', mag: 'short', mx: 0.88, sight: 'tall', nr: 1, y: 20, gas: 0.4, mz: 'flash' },
  { L: [68, 88, 60, 32, 20], st: 'pdw', body: 'flat', fore: 'slot', mag: 'box', mx: 0.94, sight: 'ring', mz: 'flash', rf: 1 },
  { L: [78, 90, 70, 44, 16], st: 'fix', body: 'slab', fore: 'hole', mag: 'box', mx: 0.94, sight: 'carry', nr: 1, y: 19, mz: 'flash', bt: 9 },
  { L: [78, 92, 76, 26, 28], st: 'club', body: 'slab', fore: 'jacket', mag: 'big', mx: 0.94, sight: 'iron', mz: 'brake', bt: 10, under: 'bif', rf: 1 },
  { L: [76, 90, 84, 20, 28], st: 'tele', body: 'step', fore: 'skel', mag: 'slant', mx: 0.96, sight: 'lpv', y: 31, mz: 'brake', rf: 1, under: 'ang', bt: 9 },
  { L: [78, 94, 88, 12, 28], st: 'chassis', body: 'step', fore: 'rail', mag: 'big', mx: 0.94, sight: 'holo', y: 24, mz: 'arrow', rf: 1, bt: 10, under: 'v' },
]);

/** Bullpups: the magazine sits behind the grip. s: h hull shape · mag · sight · fl length of the front · bl barrel · mz */
function bullpup(R, W, o, s) {
  const c = tintOr(o.tint, C.poly), m = tintOr(o.tint2, C.gun), y = s.y || 19, e = W - 250;
  const tot = s.b + s.f + s.bl + s.ml + e, x = Math.max(0, (W - tot) / 2), a = x + s.b + e * 0.4, f = a + s.f + e * 0.35, z = x + tot - s.ml, by = y + 15, gx = a - 14;
  box(R, f - 6, by - 4.5, z + 3, by + 4.5, 1.6, C.gunD, { d: 3 });
  const mx = x + s.b * 0.42 + e * 0.1, rib = R.lod > 44 ? ribsTex : null;
  MAGS[s.mag](R, mx, y + 34, Math.min(97, y + 74), s.mc || C.gunD, rib);
  pistolGrip(R, gx, y + 32, Math.min(98, y + 78), s.gc || c, s.grip || 0);
  if (s.h !== 3) guard(R, gx + 20, y + 32, gx + 48, y + 49, s.h === 1 ? c : m, 3);
  trigger(R, gx + 30, y + 34);
  const H = [
    () => P().rp([x + 7, y + 2, a + 6, y, f - 14, y + 4, f, y + 9, f - 4, y + 28, gx + 40, y + 34, gx - 6, y + 37, mx + 38, y + 40, mx - 6, y + 40, x + 7, y + 52], [3, 6, 5, 4, 6, 5, 4, 3, 5, 3]),
    () => P().rp([x + 7, y + 6, x + 40, y, f, y, f, y + 26, gx + 44, y + 36, mx + 36, y + 37, mx + 34, y + 44, mx - 6, y + 44, x + 24, y + 56, x + 7, y + 56], [4, 8, 3, 8, 6, 3, 2, 4, 6, 3]),
    () => P().rp([x + 7, y + 9, mx + 20, y + 7, mx + 34, y, f, y + 2, f, y + 25, gx + 40, y + 32, mx + 34, y + 38, mx - 5, y + 38, x + 18, y + 46, x + 7, y + 46], [3, 5, 5, 2, 3, 4, 3, 3, 5, 3]),
    () => P().rp([x + 7, y + 2, x + 30, y, f - 4, y + 1, f, y + 8, f - 6, y + 34, gx + 58, y + 53, gx + 22, y + 54, gx + 18, y + 38, mx + 36, y + 39, mx - 6, y + 42, x + 7, y + 48], [6, 6, 5, 4, 8, 6, 3, 4, 3, 4, 5])
      .rp([gx + 26, y + 36, gx + 50, y + 34, gx + 50, y + 46, gx + 27, y + 47], [4, 6, 5, 3], true),
  ][s.h]();
  R.part(H, c, { d: 9 });
  box(R, x, y + (s.h === 2 ? 5 : 0), x + 10, y + (s.h === 2 ? 50 : 55), 3, C.rubber, { d: 3 });
  // metal upper
  const ux0 = mx + (s.h === 2 ? 34 : 6), ux1 = f - (s.h === 1 ? 4 : 20);
  box(R, ux0, y - 1, ux1, y + 13, 2, m, { d: 4, ao: 0.25 });
  box(R, mx + 2, y + 15, mx + 28, y + 24, 2, C.gunD, { d: 2, inset: true, hl: 0.5 });
  box(R, ux1 - 30, y + 3, ux1 - 16, y + 9, 2, C.steel, { d: 1.6, hw: 0.8 });
  if (s.win) slots(R, gx + 40, f - 8, y + 16, 6, 13, 8.5);
  if (s.half) box(R, f - 6, by - 7, f + s.half, by + 7, 2, C.gunD, { d: 4 });
  if (s.mz) MUZ[s.mz](R, z, z + s.ml, by, s.sc || c);
  let ry = y - 1;
  if (!s.nr) { rail(R, ux0 + 2, ux1 - 2, y - 6, 6); ry = y - 6; }
  SIGHT[s.sight](R, ux0 - 2, Math.min(ux1, ux0 + 84), ux1, ry, c, 1);
  if (s.under === 'v') R.part(P().rp([f - 26, y + 25, f - 12, y + 25, f - 13, y + 58, f - 24, y + 58], [2, 2, 5, 5]), C.poly, { d: 4, ao: 0.3 });
  if (s.stripe) R.fill(P().poly([x + 18, y + 12, x + 24, y + 12, x + 18, y + 34, x + 12, y + 34]), s.stripe, { a: 0.95 });
}
const YAD = [
  { b: 118, f: 58, bl: 42, ml: 12, h: 2, mag: 'curve', sight: 'carry', nr: 1, mz: 'flash', y: 20 },
  { b: 116, f: 62, bl: 44, ml: 14, h: 0, mag: 'long', sight: 'tall', nr: 1, mz: 'cone' },
  { b: 118, f: 70, bl: 34, ml: 16, h: 1, mag: 'box', sight: 'iron', mz: 'flash', win: 1 },
  { b: 112, f: 54, bl: 20, ml: 16, h: 3, mag: 'curve', sight: 'dot', mz: 'comp', y: 21 },
  { b: 122, f: 66, bl: 30, ml: 26, h: 0, mag: 'slant', sight: 'holo', mz: 'brake', y: 24, half: 16 },
  { b: 118, f: 72, bl: 26, ml: 20, h: 1, mag: 'dual', sight: 'lpv', mz: 'brake', y: 31, win: 1, under: 'v' },
  { b: 124, f: 64, bl: 0, ml: 54, h: 3, mag: 'box', sight: 'lpv', mz: 'sup', y: 31 },
];
D.gun_yad = { w: 280, h: 100, minW: 250, maxW: 370, v: YAD.length, draw(R, W, H, o) { bullpup(R, W, o, YAD[o.v % YAD.length]); } };

// ----- marksman and sniper rifles ------------------------------------------------------------------
family('gun_she', 300, 430, [
  { L: [82, 84, 66, 60, 0], st: 'hunt', body: 'flat', fore: 'half', mag: 'slant', mx: 0.96, sight: 'lpv', y: 31, bt: 7 },
  { L: [72, 86, 78, 46, 14], st: 'skel', body: 'flat', fore: 'slot', mag: 'curve', mx: 0.94, sight: 'lpv', y: 31, mz: 'flash', rf: 1, bt: 7 },
  { L: [80, 88, 84, 24, 24], st: 'thumb', body: 'step', fore: 'taper', mag: 'box', mx: 0.94, sight: 'scope', y: 33, mz: 'comp', rf: 1 },
  { L: [80, 90, 96, 0, 34], st: 'chassis', body: 'step', fore: 'skel', mag: 'box', mx: 0.94, sight: 'scope', y: 33, mz: 'brake', rf: 1, under: 'bif', bt: 9 },
]);
family('gun_her', 330, 460, [
  { L: [88, 84, 70, 84, 0], st: 'hunt', body: 'dome', fore: 'wood', mag: 'short', mx: 0.94, sight: 'lpv', y: 31, bt: 7, gas: 0.5 },
  { L: [84, 88, 76, 44, 30], st: 'thumb', body: 'dome', fore: 'rib', mag: 'box', mx: 0.94, sight: 'night', y: 33, mz: 'cone', nr: 1 },
  { L: [80, 90, 92, 48, 18], st: 'tele', body: 'step', fore: 'hole', mag: 'slant', mx: 0.94, sight: 'scope', y: 33, mz: 'flash', rf: 1 },
  { L: [92, 98, 86, 24, 30], st: 'club', body: 'slab', fore: 'jacket', mag: 'big', mx: 0.96, sight: 'scope', y: 33, mz: 'brake', bt: 11, under: 'bi' },
  { L: [90, 92, 104, 14, 30], st: 'chassis', body: 'step', fore: 'skel', mag: 'box', mx: 0.94, sight: 'scope', y: 33, mz: 'arrow', rf: 1, bt: 10, flute: 1, under: 'bif' },
]);
family('gun_owl', 330, 460, [
  { L: [86, 64, 60, 106, 0], st: 'hunt', body: 'bolt', fore: 'long', mag: 'stub', mx: 0.8, sight: 'lpv', y: 32, nr: 1, bt: 6.5 },
  { L: [78, 62, 50, 40, 78], st: 'hunt', body: 'bolt', fore: 'long', mag: 'short', mx: 0.9, sight: 'low', y: 28, nr: 1, mz: 'sup' },
  { L: [90, 68, 84, 86, 0], st: 'hunt', body: 'bolt', fore: 'long', mag: 'short', mx: 0.9, sight: 'scope', y: 33, nr: 1, bt: 8, strap: C.leather },
  { L: [88, 72, 88, 60, 16], st: 'thumb', body: 'bolt', fore: 'long', mag: 'box', mx: 0.98, sight: 'scope', y: 33, nr: 1, bt: 9, mz: 'flash', under: 'bif' },
  { L: [92, 78, 92, 38, 30], st: 'skel', body: 'bolt', fore: 'slot', mag: 'box', mx: 1, sight: 'scope', y: 33, mz: 'brake', bt: 10, flute: 1, rf: 1, under: 'bi' },
  { L: [94, 80, 98, 22, 36], st: 'chassis', body: 'bolt', fore: 'skel', mag: 'big', mx: 1, sight: 'scope', y: 33, mz: 'arrow', bt: 11, flute: 1, rf: 1, under: 'bi' },
]);
family('gun_orc', 340, 480, [
  { L: [80, 94, 60, 72, 32], st: 'club', body: 'slab', fore: 'jacket', mag: 'big', mx: 0.9, sight: 'scope', y: 33, by: 14, mz: 'arrow', bt: 14, under: 'bi', bx: 4 },
  { L: [78, 90, 78, 56, 38], st: 'chassis', body: 'bolt', fore: 'rail', mag: 'big', mx: 0.96, sight: 'scope', y: 33, mz: 'brake', bt: 15, flute: 1, rf: 1, under: 'bi', stripe: C.flare },
]);

// ----- light machine guns ---------------------------------------------------------------------------
family('gun_wal', 310, 440, [
  { L: [76, 90, 74, 48, 14], st: 'fix', body: 'flat', fore: 'rib', mag: 'drum', mx: 0.94, sight: 'carry', nr: 1, y: 20, mz: 'flash', bt: 10, under: 'bi' },
  { L: [70, 92, 66, 60, 18], st: 'skel', body: 'dome', fore: 'hole', mag: 'curve', mx: 0.88, sight: 'tall', nr: 1, gas: 0.4, mz: 'cone', bt: 9, under: 'bi' },
  { L: [74, 104, 84, 26, 22], st: 'tele', body: 'slab', fore: 'rail', mag: 'belt', mx: 0.68, sight: 'dot', y: 21, mz: 'brake', bt: 11, under: 'bi', rf: 1, bx: -10 },
]);
family('gun_mam', 320, 450, [
  { L: [82, 104, 56, 66, 12], st: 'club', body: 'slab', fore: 'wood', mag: 'belt', mx: 0.7, sight: 'tall', nr: 1, mz: 'flash', bt: 10, under: 'bi', bx: 30 },
  { L: [72, 106, 84, 30, 26], st: 'pdw', body: 'step', fore: 'skel', mag: 'belt', mx: 0.72, sight: 'holo', y: 24, mz: 'brake', bt: 11, under: 'bi', rf: 1 },
  { L: [80, 110, 72, 30, 28], st: 'thumb', body: 'dome', fore: 'jacket', mag: 'belt', mx: 0.74, sight: 'carry', y: 21, nr: 1, mz: 'arrow', bt: 14, under: 'bi', by: 14 },
]);

// ----- ammunition ----------------------------------------------------------------------------------
// r radius of the case · b body · s shoulder · n neck · q neck radius · t length of the bullet · n3 rounds in a plain picture ·
// sp pointed (rifle) bullet · m the mark on the badge
const CAL = {
  '22':   { r: 8, b: 38, s: 0, n: 0, q: 7, t: 19, n3: 4, m: '5.6', rim: 1 },
  '9mm':  { r: 11.5, b: 42, s: 0, n: 0, q: 10.2, t: 25, n3: 3, m: '9' },
  '45':   { r: 14, b: 44, s: 0, n: 0, q: 12.8, t: 23, n3: 3, m: '11.4' },
  '357':  { r: 10.5, b: 57, s: 0, n: 0, q: 9.4, t: 21, n3: 3, m: '9.1', rim: 1 },
  '57':   { r: 8.6, b: 40, s: 5, n: 8, q: 6.2, t: 20, n3: 3, m: '5.7', sp: 1 },
  '545':  { r: 7.6, b: 40, s: 6, n: 8, q: 4.9, t: 29, n3: 3, m: '5.45', sp: 1 },
  '556':  { r: 8, b: 46, s: 7, n: 9, q: 5, t: 25, n3: 3, m: '5.56', sp: 1 },
  '762s': { r: 10, b: 38, s: 9, n: 7, q: 6.6, t: 27, n3: 3, m: '7.62S', sp: 1 },
  '68':   { r: 10.4, b: 48, s: 4, n: 9, q: 6, t: 27, n3: 3, m: '6.8', sp: 1 },
  '762':  { r: 9.6, b: 52, s: 8, n: 10, q: 6.2, t: 27, n3: 2, m: '7.62', sp: 1 },
  '86':   { r: 12, b: 52, s: 6, n: 10, q: 7.4, t: 29, n3: 2, m: '8.6', sp: 1 },
  '127':  { r: 16.5, b: 47, s: 9, n: 9, q: 10.6, t: 32, n3: 2, m: '12.7', sp: 1 },
};
const EY = 0.3;   // squeeze of the round bottom
const badge = (R, t) => R.text(t, 0, R.H, clamp(R.lod * 0.21, 7.5, 12));
/** Bullet kinds (= variants): 0 ball · 1 soft point · 2 steel core · 3 penetrator in a sleeve · 4 heavy subsonic · 5 tracer · 6 match · 7 training · 8 scored, breaks up */
function bullet(R, S, cx, y, c, v, tip) {
  const q = c.q, t = c.t * (v === 4 ? 0.92 : v === 6 ? 1.14 : v === 7 ? 0.62 : v === 1 ? 0.86 : 1), e = q * EY * 0.6, top = y - t, jacket = v === 4 || v === 7 || v === 6 ? tip : C.copper;
  const pd = { d: q * 0.5, hw: 1.1 };
  if (v === 3) {
    const d = q * 0.46;
    R.part(S().m(cx - d, y).l(cx - d, y - t * 0.7).q(cx - d * 0.8, y - t * 1.02, cx, y - t * 1.22).q(cx + d * 0.8, y - t * 1.02, cx + d, y - t * 0.7).l(cx + d, y).z(), tip, { d: d * 0.7, hw: 1.1 });
    R.part(S().rp([cx - q, y + e, cx - q, y - t * 0.24, cx - q * 0.7, y - t * 0.42, cx + q * 0.7, y - t * 0.42, cx + q, y - t * 0.24, cx + q, y + e], [0, 1, 1, 1, 1, 0]), C.poly, { d: q * 0.4, hw: 1 });
    return;
  }
  if (v === 7) { R.part(S().rp([cx - q, y + e, cx - q, top + 2, cx - q * 0.7, top, cx + q * 0.7, top, cx + q, top + 2, cx + q, y + e], [0, 2, 1, 1, 2, 0]), jacket, pd); R.part(S().ell(cx, top + 1.2, q * 0.6, q * 0.2), shade(jacket, -0.35), HOLE); return; }
  if (v === 4) { R.part(S().m(cx - q, y + e).l(cx - q, y - t * 0.4).c(cx - q, top, cx - q * 0.6, top, cx, top).c(cx + q * 0.6, top, cx + q, top, cx + q, y - t * 0.4).l(cx + q, y + e).z(), jacket, pd); R.fill(S().rect(cx - q, y - t * 0.36, q * 2, t * 0.14), C.bone, { a: 0.85 }); return; }
  if (v === 1) {
    if (c.sp) { R.part(S().m(cx - q, y + e).c(cx - q, y - t * 0.4, cx - q * 0.96, y - t * 0.4, cx - q * 0.9, y - t * 0.44).l(cx + q * 0.9, y - t * 0.44).c(cx + q * 0.96, y - t * 0.4, cx + q, y - t * 0.4, cx + q, y + e).z(), C.copper, pd); R.part(S().m(cx - q * 0.84, y - t * 0.42).c(cx - q * 0.8, y - t * 1.06, cx + q * 0.8, y - t * 1.06, cx + q * 0.84, y - t * 0.42).z(), shade(tip, 0.18), { d: q * 0.3, hw: 1 }); }
    else { R.part(S().m(cx - q, y + e).c(cx - q, y - t * 0.5, cx - q * 0.82, top + 2, cx - q * 0.66, top).l(cx + q * 0.66, top).c(cx + q * 0.82, top + 2, cx + q, y - t * 0.5, cx + q, y + e).z(), tip, pd); R.part(S().ell(cx, top + 0.6, q * 0.5, q * 0.22), DARK, HOLE); R.line(S().m(cx - q * 0.34, top + 2).l(cx - q * 0.44, y - t * 0.42).m(cx + q * 0.34, top + 2).l(cx + q * 0.44, y - t * 0.42), OUTLINE, 1, { a: 0.6 }); }
    return;
  }
  const w = (k) => (c.sp || v === 6 ? q * (1 - k * k * 0.98) : q * Math.sqrt(Math.max(0, 1 - Math.pow(k, 2.4))));   // half width at share k of the length
  const out = (k0) => { const s = S(), n = 6; s.m(cx - w(k0), y - t * k0 + (k0 ? 0 : e)); for (let i = 1; i <= n; i++) { const k = k0 + (1 - k0) * i / n; s.l(cx - w(k), y - t * k); } for (let i = n - 1; i >= 0; i--) { const k = k0 + (1 - k0) * i / n; s.l(cx + w(k), y - t * k + (i || k0 ? 0 : e)); } return s.z(); };
  R.part(out(0), jacket, pd);
  if (v === 2 || v === 5) R.part(out(0.42), tip, { d: q * 0.35, hw: 0.9, line: false });
  if (v === 6) R.part(out(0.66), '#a83c30', { d: q * 0.2, hw: 0.9, line: false });
  if (v === 8) { R.part(out(0.6), tip, { d: q * 0.3, hw: 0.9, line: false }); R.line(S().m(cx - q, y - t * 0.2).l(cx + q, y - t * 0.34).m(cx - q * 0.9, y - t * 0.42).l(cx + q * 0.86, y - t * 0.56).m(cx, y).l(cx, y - t * 0.6), OUTLINE, 1.1, { a: 0.65 }); }
}
function round(R, cx, base, c, v, cc, tip, rot = 0) {
  const S = () => P(rot, cx, base);
  const r = c.r, e = r * EY, yb = base - c.b, ys = yb - c.s, m = ys - c.n;
  bullet(R, S, cx, m, c, v, tip);
  const n = c.n ? c.q : r;
  R.part(S().m(cx - n, m).e(cx, m, n, n * EY, Math.PI, 0, true).l(cx + n, ys).l(cx + r, yb).l(cx + r, base).e(cx, base, r, e, 0, Math.PI).l(cx - r, yb).l(cx - n, ys).z(), cc, { d: r * 0.55, hw: 1.2 });
  if (c.rim) R.part(S().m(cx - r - 1.6, base - 3).e(cx, base - 3, r + 1.6, e, Math.PI, 0, true).l(cx + r + 1.6, base).e(cx, base, r + 1.6, e, 0, Math.PI).z(), shade(cc, -0.08), { d: 2, hw: 0.9 });
  else R.line(S().m(cx - r, base - r * 0.7).e(cx, base - r * 0.7, r, e, Math.PI, 0, true), OUTLINE, 0.9, { a: 0.5 });
}
const drawRounds = (R, W, H, o) => {
  const c = CAL[o.caliber] || CAL['9mm'], v = o.v, cc = tintOr(o.tint, C.brass), tip = tintOr(o.tint2, C.gunD), r = c.r, len = c.b + c.s + c.n + c.t;
  const front = 97 - r * EY, gap = r * 2.25, right = 98 - r;
  if (v === 5) R.glow(right - gap * 0.6, front - len * 0.86, 40, tip, 0.5);
  if (v === 6) {   // a pair in front of its carton
    box(R, 26, 24, 98, 80, 2, C.manila, { d: 7 });
    R.fill(P().rect(26, 33, 72, 11), '#3f5f6d', { a: 0.9 });
    round(R, right - gap - 2, front, c, v, cc, tip); round(R, right - 2, front, c, v, cc, tip);
  } else if (v === 7 || v === 4) {   // one stands, one leans across the free corner
    const rot = v === 7 ? -0.95 : -0.42;
    round(R, right - gap - r * 0.4 - (v === 4 ? 2 : 0), front - (v === 7 ? 5 : 1), c, v, shade(cc, -0.08), tip, rot); round(R, right, front, c, v, cc, tip);
  } else if (c.n3 === 2 || v === 3 || v === 1 && c.r > 8) {
    if (v === 1 && len < 78) round(R, right - gap * 0.5 - 0.5, front - 13, c, v, cc, tip);
    round(R, right - gap - 1, front - (v === 3 || v === 1 && len < 78 ? 0 : Math.min(8, Math.max(0, 95 - len) * 0.6)), c, v, cc, tip); round(R, right, front, c, v, cc, tip);
  } else {
    const n = c.n3 === 4 && v === 0 ? 4 : 3, bk = Math.min(11, Math.max(5, 96 - len));
    const x0 = right - gap * (n - 2);
    for (let i = 0; i < n - 1; i++) round(R, x0 + i * gap, front - bk, c, v, cc, tip);
    for (let i = 0; i < n - 2; i++) round(R, x0 + (i + 0.5) * gap, front, c, v, cc, tip);
  }
  if (v === 2) {   // charger strip that holds the row
    const w = gap + r * 2 + 4, x = 98 + 1.5 - w, y = front - r * 0.4 - 3;
    R.part(P().rp([x, y - 5, x + w, y - 5, x + w, y + 5, x + w - 3, y + 8, x + 3, y + 8, x, y + 5], 1.5), C.steelD, { d: 3, hw: 1 });
  }
  badge(R, c.m);
};
D.am_pistol = { w: 100, h: 100, v: 9, draw: drawRounds };
D.am_rifle = { w: 100, h: 100, v: 9, draw: drawRounds };
D.am_big = { w: 100, h: 100, v: 9, draw: drawRounds };

/** Shells. v: 0 buckshot · 1 slug · 2 darts · 3 rubber · 4 fine shot · 5 coarse shot · 6 steel-tipped slug · 7 low-noise, waxed · 8 magnum · 9 sleeved match slug */
function shell(R, cx, base, r, len, hull, v, tip, open, rot = 0) {
  const S = () => P(rot, cx, base), e = r * EY, top = base - len, hb = v === 8 ? r * 2.6 : v === 7 ? r * 0.8 : r * 1.25, head = base - hb;
  if (v === 1 || v === 6 || v === 9 || v === 3) {   // the projectile looks out
    if (v === 3) R.part(S().circ(cx, top - r * 0.5, r * 0.94), tip, { d: r * 0.5, hw: 1.3 });
    else if (v === 1) R.part(S().m(cx - r * 0.82, top + e).l(cx - r * 0.82, top - r * 0.45).c(cx - r * 0.7, top - r * 1.6, cx + r * 0.7, top - r * 1.6, cx + r * 0.82, top - r * 0.45).l(cx + r * 0.82, top + e).z(), tip, { d: r * 0.45, hw: 1.2 });
    else if (v === 6) R.part(S().rp([cx - r * 0.78, top + e, cx - r * 0.78, top - r * 0.3, cx, top - r * 1.7, cx + r * 0.78, top - r * 0.3, cx + r * 0.78, top + e], [0, 2, 1, 2, 0]), tip, { d: r * 0.45, hw: 1.3 });
    else { R.part(S().rp([cx - r * 0.34, top + e, cx - r * 0.34, top - r * 0.8, cx, top - r * 1.5, cx + r * 0.34, top - r * 0.8, cx + r * 0.34, top + e], [0, 2, 2, 2, 0]), tip, { d: r * 0.2, hw: 1 }); R.part(S().rp([cx - r * 0.84, top + e, cx - r * 0.84, top - r * 0.5, cx - r * 0.42, top - r * 0.5, cx - r * 0.42, top + e, cx + r * 0.42, top + e, cx + r * 0.42, top - r * 0.5, cx + r * 0.84, top - r * 0.5, cx + r * 0.84, top + e], 1), C.bone, { d: r * 0.2, hw: 1 }); }
  }
  R.part(S().m(cx - r, top).e(cx, top, r, e, Math.PI, TAU).l(cx + r, base).e(cx, base, r, e, 0, Math.PI).z(), hull, { d: r * 0.6, hw: 1.2 });
  if (v === 3 || v === 1 || v === 6 || v === 9) { R.line(S().m(cx - r, top + 3).e(cx, top + 3, r, e, Math.PI, 0, true), OUTLINE, 1, { a: 0.45 }); }
  else {
    R.part(S().ell(cx, top, r * 0.86, e * 0.8), v === 7 ? C.bone : shade(hull, -0.12), { d: 1.2, hl: 0.5, inset: true });
    if (R.lod > 34 && v !== 7) { const cr = S(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; cr.m(cx, top).l(cx + Math.cos(a) * r * 0.78, top + Math.sin(a) * e * 0.72); } R.line(cr, OUTLINE, 0.7, { a: 0.55 }); }
  }
  if (open) {   // cut-away window: what is inside
    const x = cx - r * 0.72, w = r * 1.44, y0 = top + e + r * 0.35, y1 = head - e * 0.2, h = y1 - y0;
    box(R, x, y0, x + w, y1, 2, DARK, { d: 0, hl: 0.4, inset: true, out: false });
    const s = P();
    if (v === 2) { for (let i = 0; i < 4; i++) { const a = x + w * (i + 0.5) / 4; s.poly([a - w * 0.07, y1 - 1, a - w * 0.05, y0 + h * 0.3, a, y0 + 1.5, a + w * 0.05, y0 + h * 0.3, a + w * 0.07, y1 - 1]); } R.fill(s, tip); }
    else {
      const n = v === 4 ? 4 : v === 5 ? 1.55 : 2, d = w / n, rows = Math.max(1, Math.floor(h / (d * 0.95)));
      for (let j = 0; j < rows; j++) for (let i = 0; i < Math.floor(n + 0.5); i++) { const a = n < 2 ? cx + (j % 2 !== i % 2 ? 99 : (j % 2 ? 1 : -1) * w * 0.17) : x + d * (i + 0.5); if (a < x + w) s.circ(a, y1 - d * (0.5 + j * 0.95), d * 0.45); }
      R.fill(s, tip); if (v !== 4) glint(R, P().circ(cx - w * 0.28, y1 - d * 0.6, d * 0.14), 0.4);
    }
  }
  R.part(S().m(cx - r, head).e(cx, head, r, e, Math.PI, 0, true).l(cx + r, base).e(cx, base, r, e, 0, Math.PI).z(), C.brass, { d: r * 0.5, hw: 1.1 });
  if (v === 7) R.fill(S().rect(cx - r, top + len * 0.36, r * 2, len * 0.12), C.bone, { a: 0.8 });
  if (v === 8) R.fill(S().rect(cx - r, top + len * 0.2, r * 2, 3).rect(cx - r, top + len * 0.32, r * 2, 3), C.gold, { a: 0.9 });
}
D.am_shell = { w: 100, h: 100, v: 10, draw(R, W, H, o) {
  const s20 = o.caliber === '20g', v = o.v, hull = tintOr(o.tint, s20 ? '#c39a3a' : '#b0402f'), tip = tintOr(o.tint2, C.steelD);
  const r = s20 ? 12 : 13.5, len = (s20 ? 66 : 68) - (v === 6 || v === 9 || v === 3 || v === 1 ? 10 : v === 7 ? 10 : 0) + (v === 8 ? 6 : 0), b = 97 - r * EY, x = 98 - r, win = v === 2 || v === 4 || v === 5;
  if (v === 3 || v === 7) { shell(R, x - r * 2.5, b - 5, r, len, shade(hull, -0.06), v, tip, false, -0.62); shell(R, x, b, r, len, hull, v, tip, false); }
  else { shell(R, x, b - (s20 ? 14 : 12), r, len, shade(hull, -0.06), v, tip, false); shell(R, x - r * 2.05, b, r, len, hull, v, tip, win); }
  badge(R, s20 ? '20G' : '12G');
}};
