// FOGLINE — item icons of js/data/cat/parts_b.js: stocks, grips, barrels, internals, throwables, tools.
// Butt to the left, muzzle to the right, like the weapons in icons.js.
import { D, P, C, TAU, OUTLINE, shade, tintOr, screw, glint, stitch, mark, word, lathe, stippleTex, ribsTex, grooveTex, slots, rail, crescent } from './iconkit.js';

const HOLE = '#12191a';
const fine = (R, t) => (R.lod > 44 ? t : null);
/** Dark opening in a part. */
const pit = (R, sh, a) => R.fill(sh, HOLE, { a: a || 0.8 });
/** n strokes across a box: vertical ones, or horizontal ones with hor. */
function ticks(R, x, y, w, h, n, hor, a, lw) {
  const s = P();
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; if (hor) s.m(x, y + h * t).l(x + w, y + h * t); else s.m(x + w * t, y).l(x + w * t, y + h); }
  return R.line(s, OUTLINE, lw || 1, { a: a || 0.5 });
}
/** Rubber butt pad. */
function pad(R, x, y0, y1, w, col, n = 5) {
  R.part(P().rr(x, y0, w, y1 - y0, [w * 0.45, 2, 2, w * 0.45]), col || '#343a3a', { d: w * 0.3 });
  ticks(R, x + 2, y0 + 7, w - 5, y1 - y0 - 14, n, true, 0.6);
}
function grain(R, clip, y0, y1, x0, x1) {
  const s = P(), n = 4;
  for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + 0.6) / n; s.m(x0, y + 4).c(x0 + (x1 - x0) * 0.3, y - 5, x0 + (x1 - x0) * 0.55, y + 6, x1, y - 3); }
  R.line(s, OUTLINE, 0.9, { a: 0.3, clip });
}
/** Coil spring between two points on a horizontal line. */
function coil(R, x0, x1, cy, r, n, w, col) {
  const s = P(), p = (x1 - x0) / n;
  s.m(x0, cy + r);
  for (let i = 0; i < n; i++) s.l(x0 + p * (i + 0.5), cy - r).l(x0 + p * (i + 1), cy + r);
  R.tube(s, col, w);
}
const pin = (R, x, y, r, col) => R.part(P().circ(x, y, r), col || C.steel, { d: r * 0.5, hw: 0.8, ao: 0.3 });

// =============================================================================================
// Stocks
D.pb_stk_slide = { w: 220, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a');
  R.part(P().rr(96, 23, 106, 25, 3), '#5b6567', { d: 7 });
  R.part(P().rr(200, 26, 18, 19, 2), C.steel, { d: 5 }); ticks(R, 202, 27, 15, 17, 4, false, 0.6);
  R.part(P().rr(184, 17, 13, 37, 2), C.gunD, { d: 5, ao: 0.4 }); ticks(R, 184, 21, 13, 29, 4, true, 0.6);
  if (o.v === 3) {   // bare tube with a foam sleeve
    const s = R.part(P().rr(20, 15, 146, 41, 12), col, { d: 11 });
    ticks(R, 34, 17, 118, 37, 5, false, 0.3, 1.2);
    R.part(P().rr(130, 13, 12, 45, 3), ac, { d: 5, ao: 0.4 }); R.part(P().rr(44, 13, 12, 45, 3), ac, { d: 5, ao: 0.4 });
    R.part(P().rr(6, 19, 18, 33, 6), '#343a3a', { d: 5 });
    if (o.mark) mark(R, o.mark, 93, 36, 12, C.bone, { a: 0.85, clip: s });
    return;
  }
  if (o.v === 0) {
    pit(R, P().circ(158, 42, 2.6).circ(170, 42, 2.6), 0.7);
    R.part(P().rp([60, 52, 112, 52, 104, 62, 70, 76], 4), ac, { d: 4 });
    R.part(P().rp([16, 14, 130, 14, 138, 22, 138, 46, 116, 52, 74, 58, 44, 88, 16, 90], [2, 5, 5, 6, 8, 6, 8, 2]), col, { d: 12 });
    R.line(P().m(26, 24).l(126, 24), C.bone, 1, { a: 0.18 });
    pit(R, P().rr(30, 54, 20, 9, 4.5), 0.7); R.line(P().m(62, 34).l(128, 34).m(62, 41).l(128, 41), OUTLINE, 1.2, { a: 0.45 });
  } else if (o.v === 1) {
    const s = P().rp([16, 13, 132, 13, 140, 22, 140, 45, 122, 51, 62, 90, 16, 92], [2, 5, 5, 5, 6, 10, 2]);
    s.rp([34, 54, 92, 54, 56, 78, 34, 78], [3, 3, 6, 3], true);
    R.part(s, col, { d: 9 });
    ticks(R, 60, 18, 70, 18, 6, false, 0.45, 1.3);
    R.part(P().rr(110, 42, 20, 13, 4), ac, { d: 4, ao: 0.4 });
  } else {
    R.part(P().rp([16, 34, 130, 40, 112, 56, 76, 62, 48, 90, 16, 92], [2, 4, 6, 8, 8, 2]), shade(col, -0.14), { d: 9 });
    R.part(P().rr(24, 9, 116, 37, 15), col, { d: 11, ao: 0.4 });
    R.part(P().rr(130, 15, 12, 26, 4), ac, { d: 4 });
    R.line(P().m(38, 28).l(122, 28), OUTLINE, 1.2, { a: 0.4 }); pit(R, P().rr(28, 58, 11, 22, 4), 0.7);
    R.part(P().rr(66, 50, 26, 11, 4), ac, { d: 3, ao: 0.4 });
  }
  pad(R, 3, 9, 95, 16);
  if (o.mark) mark(R, o.mark, 82, 32, 11, C.bone, { a: 0.85 });
}};

D.pb_stk_fixed = { w: 220, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a');
  R.part(P().rr(188, 20, 28, 30, 3), C.gunD, { d: 7 }); ticks(R, 204, 21, 11, 28, 3, false, 0.6);
  if (o.v === 0) {
    const s = R.part(P().rp([14, 12, 150, 12, 196, 17, 196, 49, 166, 54, 56, 90, 14, 92], [2, 8, 3, 3, 12, 8, 2]), col, { d: 14, tex: fine(R, stippleTex) });
    R.line(P().m(26, 26).l(180, 28), OUTLINE, 1.2, { a: 0.4, clip: s });
    pit(R, P().rr(54, 74, 26, 7, 3.5), 0.75);
    R.part(P().rr(1, 10, 15, 84, 3), ac, { d: 4 }); R.part(P().rr(4, 34, 9, 34, 2), C.steelD, { d: 2 });
    if (o.mark) mark(R, o.mark, 46, 48, 15, shade(col, 0.45), { a: 0.8 });
  } else if (o.v === 1) {
    const s = P().rp([14, 12, 160, 12, 196, 18, 196, 48, 164, 52, 60, 92, 14, 92], [2, 8, 3, 3, 10, 8, 2]);
    s.rp([30, 42, 66, 42, 66, 70, 44, 78, 30, 78], 5, true).rp([78, 42, 112, 42, 108, 54, 78, 66], 5, true).rp([124, 40, 152, 40, 146, 46, 122, 50], 3, true);
    R.part(s, col, { d: 6 });
    R.part(P().rr(50, 6, 92, 16, 7), ac, { d: 5, ao: 0.4 });
    pin(R, 180, 34, 5); pad(R, 1, 8, 96, 14);
    if (o.mark) mark(R, o.mark, 172, 34, 8, C.bone);
  } else {
    const s = R.part(P().rp([44, 14, 150, 10, 196, 18, 196, 50, 164, 54, 116, 62, 92, 88, 44, 90], [2, 10, 3, 3, 8, 12, 8, 2]), col, { d: 13 });
    R.line(P().m(66, 30).q(110, 24, 170, 32), OUTLINE, 1.3, { a: 0.4, clip: s }); ticks(R, 126, 28, 40, 18, 5, false, 0.45, 1.3);
    pit(R, P().rr(60, 46, 13, 28, 6), 0.75);
    pad(R, 14, 8, 95, 32, ac, 6);
    if (o.mark) mark(R, o.mark, 94, 44, 12, C.bone, { a: 0.85 });
  }
}};

D.pb_stk_prec = { w: 220, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#6b7463'), ck = tintOr(o.tint2, '#3a4040');
  const pl = () => { R.part(P().rr(14, 30, 30, 8, 3), C.steelL, { d: 2 }); R.part(P().rr(14, 60, 30, 8, 3), C.steelL, { d: 2 }); };
  R.part(P().rr(82, 20, 8, 20, 2), C.steelL, { d: 2 }); R.part(P().rr(132, 20, 8, 20, 2), C.steelL, { d: 2 });
  if (o.v === 0) {
    pl();
    const s = P().rp([34, 26, 60, 32, 206, 32, 206, 58, 152, 58, 118, 84, 48, 86, 34, 78], [4, 6, 3, 3, 8, 8, 5, 4]);
    s.rp([56, 54, 116, 54, 96, 72, 56, 72], 5, true);
    R.part(s, col, { d: 7 }); slots(R, 154, 200, 41, 8, 16, 11);
  } else if (o.v === 1) {
    R.part(P().rr(24, 32, 176, 17, 3), col, { d: 6 });
    R.part(P().rp([50, 48, 66, 48, 150, 48, 74, 88, 50, 88], [1, 1, 3, 6, 5]).rp([66, 58, 112, 58, 72, 78, 66, 76], 3, true), shade(col, -0.12), { d: 5 });
    ticks(R, 150, 34, 40, 13, 6, false, 0.6, 1.3); R.part(P().rr(22, 62, 32, 9, 3), C.steelL, { d: 2 });
    R.part(P().rr(190, 24, 26, 42, 3), C.gun, { d: 6 }); pin(R, 203, 56, 5);
  } else {
    pl();
    R.part(P().rp([34, 24, 90, 32, 168, 32, 168, 56, 130, 58, 104, 78, 40, 80], [4, 5, 3, 3, 8, 6, 4]), col, { d: 9 });
    pit(R, P().rr(56, 54, 32, 14, 6), 0.8);
    R.part(P().rr(163, 25, 22, 38, 3), C.steelD, { d: 5 }); pin(R, 174, 34, 5, C.steelL);
    R.part(P().rr(184, 30, 32, 27, 3), col, { d: 6 }); R.part(P().rr(176, 50, 9, 9, 2), C.flare, { d: 2 });
    R.part(P().rr(68, 78, 9, 14, 1), C.steelL, { d: 2 }); R.part(P().rr(60, 90, 25, 8, 3), '#343a3a', { d: 2 });
  }
  R.part(P().rr(60, 4, 100, 22, [11, 11, 4, 4]), ck, { d: 7, ao: 0.4 });
  if (R.lod > 40) stitch(R, P().m(70, 21).l(150, 21));
  pin(R, 111, 42, 7, C.steelD); ticks(R, 107, 37, 8, 10, 3, false, 0.6);
  pad(R, 1, 6, 94, 16);
  if (o.mark) mark(R, o.mark, 40, 46, 8, C.bone, { a: 0.9 });
}};

D.pb_stk_wood = { w: 220, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#8a5833'), pl = tintOr(o.tint2, C.steelD);
  let s;
  R.part(P().rr(202, 28, 16, 16, 2), C.gunD, { d: 4 });
  if (o.v === 0 || o.v === 3) {
    s = R.part(P().m(12, 14).c(60, 20, 110, 14, 206, 20).l(206, 52).c(160, 50, 130, 60, 104, 66).c(70, 74, 40, 88, 12, 94).z(), col, { d: 14 });
    grain(R, s, 18, 76, 10, 208);
  } else if (o.v === 1) {
    s = R.part(P().m(12, 14).c(70, 12, 110, 16, 206, 18).l(206, 48).l(186, 52).c(178, 66, 172, 82, 162, 94).c(150, 100, 138, 94, 138, 86).c(142, 74, 136, 66, 118, 68).c(80, 74, 44, 84, 12, 92).z(), col, { d: 12 });
    grain(R, s, 16, 80, 10, 208);
    R.part(P().rp([152, 60, 174, 60, 162, 88, 146, 86], 5), shade(col, -0.2), { d: 2, inset: true, hl: 0.3, tex: fine(R, stippleTex) });
  } else {
    const h = P().m(12, 20).c(30, 8, 100, 4, 128, 12).c(150, 20, 180, 18, 206, 18).l(206, 48).l(190, 52).c(184, 68, 180, 80, 172, 92).c(160, 100, 140, 96, 136, 88).c(110, 76, 50, 84, 12, 94).z();
    h.m(124, 38).c(112, 40, 108, 56, 122, 64).c(138, 70, 152, 62, 156, 48).c(156, 38, 140, 36, 124, 38).z();
    s = R.part(h, col, { d: 11 }); grain(R, s, 12, 84, 10, 208);
  }
  R.part(P().rr(2, o.v === 2 ? 18 : 12, 12, o.v === 2 ? 78 : 83, [4, 1, 1, 4]), pl, { d: 4 });
  if (o.v === 3) {   // laced leather cuff as a cheek rest
    const c = R.part(P().rp([40, 9, 122, 8, 122, 66, 40, 86], 4), C.leather, { d: 8, ao: 0.4 });
    R.line(P().m(58, 76).l(70, 62).l(80, 72).l(92, 58).l(102, 67).l(112, 54), C.manila, 1.4, { clip: c }); stitch(R, P().m(44, 16).l(118, 15), c, 0.5);
  } else if (o.v === 0) pin(R, 74, 72, 4);
  if (o.mark) mark(R, o.mark, o.v === 2 ? 62 : 66, 42, 15, tintOr(o.tint2, C.brass), { a: 0.95 });
}};

D.pb_stk_fold = { w: 220, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5f6868'), ac = tintOr(o.tint2, '#343a3a');
  const hinge = () => {
    R.part(P().rr(186, 18, 30, 44, 3), C.gun, { d: 8 }); R.part(P().rr(180, 14, 13, 52, 4), C.steelD, { d: 4, ao: 0.4 });
    ticks(R, 180, 18, 13, 44, 3, true, 0.7, 1.3); pin(R, 206, 40, 5, C.flare);
  };
  if (o.v === 0) {
    R.tube(P().m(184, 26).l(26, 20).l(26, 82).l(60, 78).l(184, 52), col, 12);
    R.tube(P().m(92, 24).l(92, 70), col, 8);
    R.part(P().rr(108, 13, 58, 22, 9), ac, { d: 6, ao: 0.4 });
    hinge(); pad(R, 6, 8, 94, 18, ac);
  } else if (o.v === 1) {
    const s = P().rp([18, 14, 182, 20, 182, 58, 150, 58, 60, 88, 18, 90], [2, 3, 3, 8, 8, 2]);
    s.rp([38, 40, 132, 40, 132, 50, 60, 72, 38, 72], 6, true);
    R.part(s, col, { d: 8 }); ticks(R, 142, 28, 34, 22, 5, false, 0.45, 1.3);
    R.line(P().m(30, 26).l(130, 29), OUTLINE, 1.2, { a: 0.4 }); hinge(); pad(R, 2, 9, 95, 20, ac);
  } else if (o.v === 2) {
    R.part(P().rp([30, 60, 196, 28, 199, 42, 34, 76], 3), shade(col, -0.15), { d: 5 });
    R.part(P().rp([26, 24, 192, 20, 192, 36, 26, 42], 3), col, { d: 6 });
    slots(R, 60, 170, 27, 7, 22, 13);
    R.part(P().rp([6, 10, 26, 14, 32, 88, 14, 94], [8, 3, 3, 8]), ac, { d: 5, ao: 0.4 }); ticks(R, 11, 24, 15, 58, 5, true, 0.55, 1.2);
    R.part(P().circ(196, 34, 17), C.gun, { d: 6, ao: 0.4 }); pin(R, 196, 34, 7);
  } else {   // machine gun stock with a flip-up shoulder plate
    const s = R.part(P().rp([20, 22, 120, 22, 182, 26, 182, 58, 130, 62, 104, 88, 20, 92], [2, 6, 3, 3, 8, 8, 2]), col, { d: 14, tex: fine(R, stippleTex) });
    R.part(P().rp([4, 3, 70, 3, 78, 10, 78, 17, 18, 17, 4, 24], [5, 5, 4, 2, 4, 3]), C.steelD, { d: 4 });
    pit(R, P().rr(56, 60, 32, 15, 7), 0.8); R.line(P().m(40, 36).l(168, 40), OUTLINE, 1.2, { a: 0.4, clip: s });
    ticks(R, 116, 44, 44, 12, 6, false, 0.45, 1.2); hinge(); pad(R, 3, 20, 96, 18, ac);
  }
  if (o.mark) mark(R, o.mark, o.v === 3 ? 100 : 158, o.v === 3 ? 48 : 39, 10, C.bone, { a: 0.9 });
}};

D.pb_stk_skel = { w: 220, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#8d979a'), ac = tintOr(o.tint2, '#3a4040');
  R.part(P().rr(196, 20, 20, 32, 3), C.gunD, { d: 5 }); ticks(R, 205, 21, 10, 30, 3, false, 0.6);
  if (o.v === 0) {
    const s = P().rp([16, 10, 40, 10, 150, 22, 200, 22, 200, 50, 172, 50, 42, 92, 16, 92], [2, 4, 8, 3, 3, 6, 6, 2]);
    s.rp([32, 24, 74, 28, 50, 52, 32, 52], 4, true).rp([88, 31, 156, 37, 158, 42, 66, 72, 58, 62], 4, true).rp([32, 62, 46, 62, 54, 76, 32, 80], 3, true);
    R.part(s, col, { d: 4 }); pin(R, 182, 36, 6);
    R.part(P().rr(66, 11, 62, 15, 7), ac, { d: 4, ao: 0.4 });
  } else if (o.v === 1) {
    R.part(P().rp([22, 74, 128, 42, 140, 42, 140, 48, 30, 88], 3), shade(col, -0.18), { d: 4 });
    R.part(P().rr(18, 24, 182, 21, 6), col, { d: 7 });
    R.part(P().rr(46, 13, 92, 39, 11), ac, { d: 9, ao: 0.4 }); if (R.lod > 24) ticks(R, 54, 14, 76, 37, 5, false, 0.35, 1.3);
    pit(R, P().circ(160, 34, 4).circ(178, 34, 4));
  } else {   // two swept ribs, brazed
    R.tube(P().m(198, 28).c(150, 26, 90, 8, 22, 18), col, 11);
    R.tube(P().m(198, 44).c(150, 50, 90, 84, 22, 86), col, 11);
    R.tube(P().m(66, 18).c(84, 34, 84, 56, 70, 76), shade(col, -0.1), 8); R.tube(P().m(122, 24).l(118, 60), shade(col, -0.1), 8);
    R.part(P().rr(184, 18, 18, 36, 4), C.steelD, { d: 5 });
    if (o.mark) { R.part(P().circ(96, 46, 14), ac, { d: 4 }); mark(R, o.mark, 96, 46, 10, C.goldL); }
  }
  pad(R, 2, 6, 96, 16);
  if (o.mark && o.v !== 2) mark(R, o.mark, o.v === 1 ? 92 : 97, o.v === 1 ? 33 : 18, o.v === 1 ? 12 : 7, C.bone, { a: 0.9 });
}};

D.pb_stk_wire = { w: 220, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7c8789'), ac = tintOr(o.tint2, '#343a3a');
  if (o.v === 0) {
    R.tube(P().m(204, 26).l(46, 22).q(28, 22, 25, 38).l(16, 80).q(14, 92, 28, 90).l(44, 86).q(54, 84, 60, 74).l(74, 56).q(80, 50, 92, 50).l(204, 50), col, 10);
    R.part(P().rr(192, 16, 24, 44, 4), C.gun, { d: 6 }); pin(R, 204, 38, 5);
    R.part(P().rr(110, 17, 30, 14, 5), ac, { d: 4, ao: 0.3 });
  } else if (o.v === 1) {
    R.part(P().rr(22, 23, 180, 12, 4), col, { d: 4 }); R.part(P().rr(22, 49, 180, 12, 4), col, { d: 4 });
    const s = P(); for (let i = 0; i < 4; i++) s.circ(116 + i * 17, 29, 3).circ(116 + i * 17, 55, 3); pit(R, s);
    R.part(P().rr(182, 15, 34, 54, 4), C.gun, { d: 8 }); pin(R, 198, 42, 7);
    R.part(P().rr(76, 18, 12, 48, 4), C.gunD, { d: 4, ao: 0.4 }); pad(R, 4, 6, 95, 24, ac, 6);
  } else if (o.v === 2) {
    R.tube(P().m(200, 28).l(30, 20).l(18, 86).l(36, 88).l(200, 48), col, 9);
    R.part(P().rp([44, 9, 164, 15, 164, 37, 44, 33], 10), ac, { d: 8, ao: 0.4 }); ticks(R, 60, 12, 90, 22, 5, false, 0.35, 1.4);
    R.part(P().rr(188, 18, 28, 40, 4), C.gun, { d: 7 }); R.line(P().m(194, 38).l(210, 38), OUTLINE, 1.6, { a: 0.6 });
  } else {
    const s = P().rp([12, 8, 32, 12, 70, 24, 200, 24, 200, 50, 80, 50, 46, 60, 34, 94, 14, 96], [6, 6, 10, 3, 3, 10, 12, 4, 6]);
    for (let i = 0; i < 5; i++) s.circ(84 + i * 21, 37, 6.4, true);
    R.part(s, col, { d: 5 }); R.line(P().m(22, 20).q(30, 50, 22, 86), OUTLINE, 1.3, { a: 0.4 });
    R.part(P().rr(190, 16, 26, 42, 4), C.gun, { d: 6 }); pin(R, 203, 37, 6);
    R.part(P().rr(4, 8, 13, 88, 5), ac, { d: 4 });
  }
}};

D.pb_stk_shot = { w: 220, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4d5848'), ac = tintOr(o.tint2, '#a6402f');
  R.part(P().rr(200, 26, 18, 18, 2), C.gunD, { d: 4 });
  if (o.v === 1) {
    const s = R.part(P().rp([14, 18, 130, 16, 206, 20, 206, 50, 182, 54, 168, 95, 138, 95, 146, 62, 118, 60, 62, 70, 14, 88], [2, 20, 3, 3, 4, 8, 6, 8, 10, 12, 2]), col, { d: 10 });
    R.part(P().rp([154, 58, 176, 58, 165, 90, 145, 90], 5), shade(col, -0.16), { d: 2, inset: true, hl: 0.3, tex: fine(R, stippleTex) });
    pit(R, P().rr(36, 38, 58, 11, 5.5), 0.7); R.line(P().m(110, 28).l(190, 30), OUTLINE, 1.2, { a: 0.35, clip: s }); pad(R, 1, 13, 93, 16);
    return;
  }
  const x = o.v === 3 ? 46 : 14;
  const s = R.part(P().rp([x, 14, 130, 16, 206, 20, 206, 50, 170, 58, 118, 64, x, o.v === 3 ? 84 : 92], [2, 20, 3, 3, 14, 20, 2]), col, { d: 13 });
  if (o.v === 0) {
    R.part(P().rp([146, 28, 194, 28, 188, 46, 142, 50], 5), shade(col, -0.16), { d: 2, inset: true, hl: 0.3 }); ticks(R, 148, 30, 40, 16, 6, false, 0.5, 1.2);
    R.line(P().m(28, 30).l(124, 30).m(28, 74).l(110, 54), OUTLINE, 1.3, { a: 0.4, clip: s }); pit(R, P().ell(52, 72, 5, 4), 0.8);
  } else if (o.v === 2) {
    const b = R.part(P().rp([32, 10, 126, 12, 126, 66, 32, 88], 4), shade(col, -0.25), { d: 6, ao: 0.4 });
    for (let i = 0; i < 4; i++) { const X = 38 + i * 21; R.part(P().rr(X, 21 - i * 0.3, 15, 36, [4, 4, 1, 1]), ac, { d: 5 }); R.fill(P().rect(X + 0.7, 48, 13.6, 9), C.brass); }
    R.part(P().rect(33, 36, 92, 8), shade(col, -0.05), { d: 2, ao: 0.3 }); stitch(R, P().m(36, 15).l(122, 17), b, 0.4);
  } else {   // recoil unit: two guide rods and a spring in front of the pad
    R.part(P().rr(14, 24, 40, 9, 3), C.steelL, { d: 3 }); R.part(P().rr(14, 68, 40, 9, 3), C.steelL, { d: 3 });
    coil(R, 18, 46, 50, 10, 4, 4.5, C.brass);
    R.line(P().m(70, 30).l(150, 30), OUTLINE, 1.3, { a: 0.4 }); pit(R, P().rr(70, 46, 30, 10, 5), 0.7); pin(R, 164, 38, 6);
  }
  pad(R, 1, 9, 96, 16);
  if (o.mark) mark(R, o.mark, 96, 42, 12, C.bone, { a: 0.85 });
}};

D.pb_stk_bird = { w: 112, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#76492d');
  R.part(P().rr(90, 18, 20, 18, 2), C.gunD, { d: 4 });
  const s = R.part(P().m(96, 8).l(96, 44).c(76, 46, 70, 54, 62, 72).c(56, 92, 36, 100, 18, 92).c(4, 84, 6, 66, 18, 60).c(32, 52, 34, 34, 48, 20).c(60, 8, 78, 8, 96, 8).z(), col, { d: 13 });
  grain(R, s, 20, 90, 4, 98);
  R.part(P().rp([46, 32, 72, 24, 60, 52, 40, 66], 6), shade(col, -0.2), { d: 2, inset: true, hl: 0.3, tex: fine(R, stippleTex) });
  ticks(R, 46, 30, 20, 28, 4, true, 0.5, 1.2);
  R.tube(P().circ(20, 84, 9), C.steelL, 4); pin(R, 84, 26, 5);
}};

// Full stocks of bolt-action rifles, three cells long: butt, grip, fore-end.
D.pb_stk_chas = { w: 340, h: 100, minW: 300, maxW: 345, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#8a5833'), ac = tintOr(o.tint2, '#343a3a'), F = W;
  if (o.v === 1) {
    const s = P().rp([16, 14, 44, 14, 66, 28, 200, 24, 212, 50, 176, 52, 164, 94, 138, 94, 142, 58, 62, 70, 44, 90, 16, 92], [2, 5, 6, 2, 2, 5, 5, 5, 8, 8, 6, 2]);
    s.rp([34, 36, 122, 42, 122, 50, 58, 60, 34, 74], 5, true);
    R.part(s, col, { d: 6 });
    R.part(P().rp([196, 22, F - 6, 22, F - 2, 27, F - 2, 45, F - 10, 51, 196, 53], [2, 3, 2, 3, 4, 2]), shade(col, 0.05), { d: 8 });
    R.fill(P().rect(206, 22, 70, 7), HOLE, { a: 0.75 });
    slots(R, 212, F - 12, 35, 8, 22, 14);
    R.part(P().rp([144, 56, 168, 56, 160, 90, 144, 90], 4), ac, { d: 5, tex: fine(R, stippleTex) });
    R.part(P().rr(56, 8, 74, 18, 8), ac, { d: 6, ao: 0.4 }); pin(R, 92, 36, 6, C.steelL);
    R.part(P().rr(196, 50, 34, 9, 2), C.gunD, { d: 3 }); pad(R, 1, 8, 97, 16);
    if (o.mark) mark(R, o.mark, 188, 40, 10, C.goldL);
    return;
  }
  const y1 = 47, s = P();
  if (o.v === 2) {
    s.m(14, 18).c(40, 8, 100, 6, 126, 18).c(150, 26, 160, 24, 184, 24).l(F - 14, 24).q(F, 26, F - 2, 36).q(F - 6, 50, F - 24, 50).l(214, 54).l(178, 56).c(172, 70, 168, 84, 160, 94).c(146, 100, 126, 92, 122, 82).c(90, 76, 50, 84, 14, 94).z();
    s.m(118, 40).c(104, 42, 100, 56, 114, 64).c(130, 70, 144, 62, 148, 50).c(148, 40, 132, 38, 118, 40).z();
  } else s.m(14, 16).c(60, 14, 100, 18, 136, 28).c(150, 30, 160, 25, 180, 25).l(F - 12, 27).q(F + 2, 32, F - 6, 42).q(F - 14, y1 + 2, F - 40, y1 + 1).l(214, 54).l(180, 54).c(168, 56, 164, 66, 156, 76).c(146, 84, 134, 76, 128, 70).c(100, 66, 50, 82, 14, 92).z();
  const b = R.part(s, col, { d: 11 });
  R.fill(P().rect(184, 23, 78, 6), HOLE, { a: 0.75, clip: b });
  if (o.v === 2) {
    const l = P(); for (let i = 0; i < 5; i++) l.m(8, 28 + i * 15).c(110, 14 + i * 15, 180, 40 + i * 9, F, 30 + i * 5);
    R.line(l, ac, 2.6, { a: 0.85, clip: b });
  } else if (o.v === 0) grain(R, b, 18, 78, 8, F);
  R.part(P().rr(192, 52, 40, 7, 2), C.gunD, { d: 2 }); pin(R, 184, 42, 4.5);
  if (o.v === 0) { ticks(R, F - 96, 34, 52, 12, 7, false, 0.5, 1.2); R.part(P().rp([F - 14, 27, F - 1, 31, F - 5, 42, F - 18, 47], 3), ac, { d: 3 }); }
  if (o.v === 3) {
    R.part(P().rp([40, 7, 118, 11, 122, 30, 40, 26], [8, 8, 3, 3]), ac, { d: 5, ao: 0.4 });
    R.part(P().rect(54, 9, 7, 72), '#343a3a', { d: 2, ao: 0.3 }); R.part(P().rect(98, 11, 7, 57), '#343a3a', { d: 2, ao: 0.3 });
    R.line(P().m(236, 40).l(F - 24, 38), OUTLINE, 1.4, { a: 0.45 });
  }
  pad(R, 1, 12, 95, 14);
  if (o.mark) mark(R, o.mark, 68, 48, 16, tintOr(o.tint2, C.brass));
}};

// =============================================================================================
// Grips for pistols
const plate = (dx, dy, r) => P(r, 30 + dx, 50 + dy).rp([12 + dx, 6 + dy, 48 + dx, 6 + dy, 50 + dx, 16 + dy, 44 + dx, 44 + dy, 42 + dx, 92 + dy, 8 + dx, 92 + dy, 6 + dx, 80 + dy, 14 + dx, 40 + dy], [4, 4, 5, 10, 5, 5, 6, 14]);
D.pb_grp_panel = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, C.brass);
  R.part(plate(44, 0, 0.16), shade(col, -0.2), { d: 6 }); pit(R, P().circ(84, 20, 3.4).circ(68, 78, 3.4));
  const f = R.part(plate(4, 0, 0.16), col, { d: 8, ao: 0.4 });
  if (o.v === 0) {
    const s = P(0.16, 34, 50); for (let i = -6; i < 9; i++) s.m(i * 11, 20).l(i * 11 + 60, 80).m(i * 11 + 60, 20).l(i * 11, 80);
    R.line(s, OUTLINE, 1.1, { a: 0.45, clip: P(0.16, 34, 50).rr(17, 24, 28, 54, 5) });
  } else if (o.v === 1) {
    grain(R, f, 10, 90, 0, 60); R.part(P(0.16, 34, 50).poly([32, 34, 42, 50, 32, 66, 22, 50]), ac, { d: 3 });
  } else if (o.v === 2) {
    R.line(P(0.16, 34, 50).rr(16, 14, 27, 71, 6), ac, 1.4, { a: 0.8, clip: f });
    R.part(P().circ(34, 49, 15), ac, { d: 3 }); mark(R, o.mark || 'wave', 34, 49, 11, HOLE);
  } else {
    const s = P(); for (let i = 0; i < 9; i++) s.m(-6, 12 + i * 11).q(30, 4 + i * 11, 62, 20 + i * 11);
    R.line(s, ac, 2.2, { a: 0.75, clip: f });
    R.part(P(0.16, 34, 50).rp([8, 16, 42, 10, 50, 18, 46, 27, 14, 28], 6), shade(col, 0.1), { d: 4, ao: 0.4 });
  }
  if (o.v !== 3) screw(R, 41, 17, 5, C.steelL); screw(R, 25, 82, 5, C.steelL);
}};

D.pb_grp_sleeve = { w: 84, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#2c3233');
  const base = o.v === 3;
  const body = o.v === 0 ? P().rp([20, 12, 72, 12, 76, 22, 66, 30, 72, 42, 60, 50, 66, 62, 54, 70, 58, 84, 52, 94, 4, 94, 10, 60], [8, 4, 5, 6, 6, 6, 6, 6, 6, 6, 8, 12])
    : P().rp([22, 12, 74, 12, 76, 24, 60, 94, 5, 94, 14, 50], [8, 4, 6, 7, 8, 14]);
  const s = R.part(body, col, { d: 12, tex: o.v === 0 ? fine(R, stippleTex) : null });
  if (o.v === 1) {
    const h = P(), r = 6.6;
    for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const x = 14 + i * 12.6 + (j % 2) * 6.3, y = 30 + j * 11.4; const p = []; for (let k = 0; k < 6; k++) p.push(x + r * 0.86 * Math.sin(k * TAU / 6), y + r * 0.86 * Math.cos(k * TAU / 6)); h.poly(p); }
    R.fill(h, shade(col, -0.4), { a: 0.75, clip: s });
  } else if (o.v === 2) {
    const a = P(), b = P(); for (let i = 0; i < 9; i++) { a.m(-4, 34 + i * 11).l(86, 12 + i * 11); b.m(-4, 36.4 + i * 11).l(86, 14.4 + i * 11); }
    R.line(a, OUTLINE, 1.5, { a: 0.6, clip: s }); R.line(b, C.bone, 0.9, { a: 0.35, clip: s });
    R.part(P().rp([48, 78, 80, 88, 78, 97, 44, 88], 2), shade(col, 0.1), { d: 3 });
  } else if (o.v === 0) pit(R, P().ell(30, 46, 6, 10, false, 0.25), 0.4);
  else ticks(R, 18, 30, 46, 40, 6, true, 0.5, 1.5);
  R.part(P().ell(48, 13, 27, 8), shade(col, 0.08), { d: 3 }); R.fill(P().ell(48, 14, 20, 5), HOLE, { a: 0.95 });
  if (base) { R.part(P().rp([4, 78, 64, 78, 78, 98, 0, 98], [3, 3, 3, 3]), ac, { d: 6, ao: 0.4 }); R.line(P().m(6, 90).l(70, 90), C.bone, 1, { a: 0.3 }); }
  if (o.mark) mark(R, o.mark, 38, 56, 13, C.goldL, { a: 0.9, rot: 0.2 });
}};

D.pb_grp_mono = { w: 96, h: 100, v: 2, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7d4c2e'), ac = tintOr(o.tint2, C.brass);
  let s;
  if (o.v === 0) {
    s = R.part(P().m(28, 6).c(44, 2, 66, 6, 80, 6).c(84, 24, 70, 34, 66, 48).c(62, 66, 66, 78, 58, 90).c(46, 102, 18, 98, 14, 84).c(12, 66, 22, 48, 22, 32).c(22, 22, 20, 12, 28, 6).z(), col, { d: 14 });
    grain(R, s, 14, 92, 8, 84);
    pin(R, 42, 40, 7.5, ac); R.line(P().m(38, 40).l(46, 40), OUTLINE, 1.4);
  } else {
    s = R.part(P().m(24, 8).l(76, 4).c(86, 14, 76, 24, 68, 32).c(78, 40, 66, 46, 64, 52).c(74, 60, 62, 66, 60, 70).c(66, 74, 80, 80, 78, 90).c(60, 98, 30, 98, 10, 92).c(4, 80, 16, 58, 18, 40).c(12, 32, 8, 20, 24, 8).z(), col, { d: 11, tex: null });
    grain(R, s, 14, 92, 6, 84);
    R.part(P().rp([4, 80, 74, 80, 92, 86, 90, 97, 6, 97], 5), shade(col, 0.08), { d: 5, ao: 0.4 });
    R.part(P().ell(42, 52, 15, 21, false, 0.2), shade(col, -0.18), { d: 2, inset: true, hl: 0.4, tex: fine(R, stippleTex) });
    pin(R, 80, 91, 3.6, ac);
  }
  R.part(P().rr(38, 0.5, 34, 9, 2), C.steelD, { d: 3 });
  if (o.mark) mark(R, o.mark, 42, 53, 11, ac);
}};

// =============================================================================================
// Grips for long guns
function clampTop(R, x0, x1, y, col) {
  R.part(P().rp([x0, y, x1, y, x1, y + 15, x1 - 5, y + 19, x0 + 5, y + 19, x0, y + 15], 2), col || '#525c5e', { d: 5 });
  R.fill(P().rp([x0 + 9, y - 0.5, x1 - 9, y - 0.5, x1 - 14, y + 6, x0 + 14, y + 6], 1), HOLE, { a: 0.85 });
  pin(R, x1 - 7, y + 12, 4.4, C.steelL);
}
D.pb_grp_vert = { w: 84, h: 100, v: 6, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a'), cx = 42;
  if (o.v === 0) {
    R.part(P().rp([24, 18, 60, 18, 58, 94, 26, 94], [2, 2, 7, 7]), col, { d: 11 }); ticks(R, 28, 34, 28, 42, 6, true, 0.55, 1.6);
    R.part(P().rr(23, 84, 38, 13, 5), ac, { d: 4 });
  } else if (o.v === 1) {
    R.part(P().m(22, 18).l(62, 18).c(54, 34, 54, 42, 60, 56).c(66, 70, 64, 86, 58, 96).l(26, 96).c(20, 86, 18, 70, 24, 56).c(30, 42, 30, 34, 22, 18).z(), col, { d: 12, tex: fine(R, stippleTex) });
    R.part(P().rr(24, 56, 36, 22, 8), ac, { d: 4 }); ticks(R, 28, 58, 28, 18, 3, true, 0.6, 1.4);
  } else if (o.v === 2) {
    const p = [[18, 14]]; for (let i = 0; i < 5; i++) p.push([22 + i * 14, 19], [30 + i * 14, 19], [32 + i * 14, 15]); p.push([97, 17]);
    R.part(P().rp(lathe(cx, p), 3), col, { d: 11 }); ticks(R, 27, 26, 30, 70, 5, true, 0.45, 1.6);
  } else if (o.v === 3) {
    const s = P().rp([20, 18, 64, 18, 60, 50, 64, 96, 20, 96, 24, 50], [2, 2, 14, 6, 6, 14]);
    s.rp([34, 28, 50, 28, 47, 48, 37, 48], 3, true).rp([37, 58, 47, 58, 51, 84, 33, 84], 4, true);
    R.part(s, col, { d: 5 }); R.fill(P().rr(24, 88, 36, 4, 2), ac, { a: 0.8 });
  } else if (o.v === 4) {
    R.part(P().rp([16, 18, 68, 18, 64, 40, 68, 66, 58, 76, 26, 76, 16, 66, 20, 40], [2, 2, 10, 6, 5, 5, 6, 10]), col, { d: 12 });
    ticks(R, 24, 34, 36, 24, 4, true, 0.55, 1.6); R.part(P().rr(22, 66, 40, 12, 5), ac, { d: 4 });
  } else {   // turned wood with a cord winding
    const s = R.part(P().rp(lathe(cx, [[18, 16], [34, 13], [60, 17], [88, 14], [97, 18]]), 5), col, { d: 11 }); grain(R, s, 60, 100, 20, 64);
    R.part(P().rr(27, 30, 30, 32, 6), ac, { d: 6, ao: 0.4 }); ticks(R, 27, 31, 30, 30, 7, true, 0.6, 1.3);
  }
  clampTop(R, 12, 72, 2);
  if (o.mark) mark(R, o.mark, cx, o.v === 4 ? 46 : 58, 11, C.bone, { a: 0.9 });
}};

D.pb_grp_angle = { w: 124, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a');
  if (o.v === 0) {
    const s = R.part(P().rp([8, 22, 116, 22, 118, 32, 98, 38, 58, 86, 38, 95, 18, 88, 12, 60], [3, 4, 5, 14, 14, 10, 10, 20]), col, { d: 14, tex: fine(R, stippleTex) });
    R.line(P().m(94, 36).l(42, 92).m(80, 34).l(28, 90).m(66, 32).l(18, 80), OUTLINE, 1.6, { a: 0.4, clip: s });
  } else if (o.v === 1) {
    const s = P().rp([8, 20, 116, 20, 118, 34, 104, 40, 50, 95, 22, 95, 8, 76], [3, 4, 6, 10, 10, 12, 10]);
    s.rp([28, 38, 84, 38, 44, 78, 28, 74], 7, true);
    R.part(s, col, { d: 8 }); ticks(R, 60, 24, 40, 9, 5, false, 0.4, 1.3);
  } else {
    R.part(P().m(6, 22).l(118, 22).c(112, 34, 96, 34, 78, 42).c(60, 50, 52, 66, 32, 68).c(12, 70, 6, 50, 6, 22).z(), col, { d: 11 });
    pit(R, P().ell(28, 48, 9, 7), 0.6); R.line(P().m(100, 30).q(70, 38, 54, 54), OUTLINE, 1.5, { a: 0.4 });
  }
  R.part(P().rr(6, 8, 112, 17, 3), ac, { d: 5 }); R.fill(P().rect(16, 7.5, 92, 5), HOLE, { a: 0.8 });
  pin(R, 24, 18, 4.5, C.steelL); pin(R, 100, 18, 4.5, C.steelL);
  if (o.mark) mark(R, o.mark, 40, o.v === 1 ? 86 : 54, o.v === 1 ? 7 : 14, C.bone, { a: 0.9 });
}};

D.pb_grp_stop = { w: 112, h: 78, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a');
  if (o.v === 0) {
    R.part(P().m(14, 22).l(98, 22).c(84, 30, 70, 46, 62, 70).c(58, 78, 48, 76, 46, 68).c(42, 48, 30, 32, 14, 22).z(), col, { d: 9 });
    R.line(P().m(40, 28).c(50, 40, 54, 52, 54, 66), OUTLINE, 1.5, { a: 0.4 });
    R.part(P().rr(6, 6, 100, 19, 4), shade(col, 0.06), { d: 5 }); pin(R, 24, 16, 5, C.steelL); pin(R, 88, 16, 5, C.steelL);
  } else if (o.v === 1) {
    R.part(P().rp([10, 20, 102, 20, 102, 46, 94, 72, 84, 50, 74, 72, 64, 50, 54, 72, 44, 50, 10, 46], [2, 2, 2, 3, 2, 3, 2, 3, 3, 4]), col, { d: 7 });
    R.part(P().rr(4, 6, 104, 19, 4), ac, { d: 5 }); pin(R, 20, 16, 5, C.steelL); pin(R, 92, 16, 5, C.steelL); pit(R, P().rr(16, 32, 20, 8, 4), 0.7);
  } else {
    for (const [x, w, h] of [[4, 46, 36], [60, 48, 56]]) {
      R.part(P().rp([x + 4, 20, x + w - 4, 20, x + w - 10, 18 + h, x + 12, 18 + h], [2, 2, 8, 8]), col, { d: 8 });
      R.part(P().rr(x, 6, w, 18, 4), ac, { d: 5 }); pin(R, x + w / 2, 15, 5, C.steelL);
    }
    ticks(R, 72, 34, 24, 30, 4, true, 0.5, 1.5); ticks(R, 16, 32, 22, 16, 2, true, 0.5, 1.5);
  }
  if (o.mark) mark(R, o.mark, 54, 38, 8, C.bone, { a: 0.9 });
}};

D.pb_grp_pist = { w: 88, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a');
  let s;
  if (o.v === 0) {
    s = R.part(P().rp([22, 6, 76, 6, 78, 20, 66, 32, 70, 42, 60, 50, 50, 94, 8, 94, 18, 46, 6, 14], [3, 3, 8, 8, 5, 8, 6, 6, 14, 6]), col, { d: 12 });
    R.part(P().rp([26, 34, 54, 34, 42, 84, 17, 84], 6), shade(col, -0.18), { d: 2, inset: true, hl: 0.35, tex: fine(R, stippleTex) }); ticks(R, 24, 38, 24, 42, 5, true, 0.45, 1.5);
  } else if (o.v === 1) {
    s = R.part(P().rp([10, 6, 78, 6, 78, 18, 66, 26, 64, 94, 24, 94, 26, 30, 4, 16], [5, 3, 4, 8, 6, 6, 14, 5]), col, { d: 12 });
    R.part(P().rr(31, 32, 28, 52, 7), ac, { d: 4, tex: fine(R, stippleTex) }); if (!o.mark) ticks(R, 34, 38, 22, 40, 4, false, 0.5, 1.5);
  } else if (o.v === 2) {
    s = P().rp([16, 6, 78, 6, 78, 20, 64, 28, 52, 94, 8, 94, 20, 42, 8, 16], [4, 3, 6, 8, 6, 6, 12, 6]);
    s.rp([32, 28, 52, 28, 48, 48, 28, 48], 3, true).rp([26, 56, 46, 56, 40, 84, 20, 84], 3, true);
    R.part(s, col, { d: 5 });
  } else {
    s = R.part(P().m(14, 8).l(76, 6).c(84, 20, 66, 24, 64, 34).c(72, 42, 60, 46, 58, 54).c(66, 62, 54, 66, 54, 74).c(62, 76, 74, 80, 72, 92).c(54, 100, 24, 98, 6, 92).c(6, 74, 20, 58, 20, 40).c(20, 30, 0, 24, 14, 8).z(), col, { d: 11 });
    grain(R, s, 14, 92, 2, 78); R.part(P().rp([4, 82, 60, 80, 82, 86, 80, 97, 6, 97], 5), o.tint2 ? ac : shade(col, 0.1), { d: 5, ao: 0.4 });
  }
  R.part(P().rr(30, 1, 40, 10, 2), C.steelD, { d: 3 }); pin(R, 60, 17, 4.4, C.steelL);
  if (o.mark) mark(R, o.mark, o.v === 1 ? 45 : 36, 58, 11, o.v === 3 ? C.goldL : C.bone, { a: 0.9 });
}};

function podTop(R, cx, y, col) {
  R.part(P().rr(cx - 30, y, 60, 15, 3), col, { d: 5 }); R.fill(P().rect(cx - 20, y - 0.5, 40, 5), HOLE, { a: 0.85 }); pin(R, cx, y + 11, 4, C.steelL);
}
D.pb_grp_bipod = { w: 176, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#6d777a'), ac = tintOr(o.tint2, '#343a3a'), cx = 88;
  for (const sx of [1, -1]) {
    const X = (x) => cx + sx * x, a = sx * -0.76;
    if (o.v === 0) { R.tube(P().m(X(12), 24).l(X(68), 88), col, 9); R.tube(P().m(X(12), 24).l(X(40), 56), shade(col, -0.2), 14); }
    else if (o.v === 1) {
      const s = P(a, X(10), 22).rp([X(10) - 8, 20, X(10) + 8, 20, X(10) + 8, 112, X(10) - 8, 112], 3); R.part(s, col, { d: 5 });
      const n = P(a, X(10), 22); for (let i = 0; i < 5; i++) n.circ(X(10), 48 + i * 12, 3.2); pit(R, n);
    } else { R.part(P(a, X(12), 22).rr(X(12) - 11, 16, 22, 58, 5), shade(col, -0.1), { d: 6 }); R.part(P(a, X(12), 22).rr(X(12) - 6, 68, 12, 40, 2), C.steelL, { d: 4 }); }
    if (o.v === 2) R.part(P().rp([X(58), 84, X(84), 84, X(86), 98, X(54), 98], 4), ac, { d: 4 }); else R.part(P().circ(X(o.v ? 72 : 70), 88, 9), ac, { d: 4 });
  }
  if (o.v === 0) coil(R, 62, 114, 38, 5, 6, 3.4, C.steelL);
  else R.part(P().rr(cx - 26, 30, 52, 9, 3), C.steelD, { d: 3 });
  R.part(P().rr(cx - 24, 14, 48, 18, 6), C.gun, { d: 6 }); podTop(R, cx, 3, C.gunD);
}};

D.pb_grp_bipodf = { w: 200, h: 88, draw(R, W, H, o) {   // folded forward
  const col = tintOr(o.tint, '#6d777a'), ac = tintOr(o.tint2, '#343a3a');
  for (const [y, k] of [[34, -0.16], [60, 0]]) {
    R.part(P().rr(58, y, 100, 15, 4), shade(col, k), { d: 5 }); R.part(P().rr(146, y + 3, 34, 9, 2), C.steelL, { d: 3 }); R.part(P().rr(176, y - 2, 20, 19, 6), ac, { d: 4 });
    ticks(R, 74, y + 2, 56, 11, 5, false, 0.55, 1.5);
  }
  R.part(P().rr(18, 26, 48, 54, 7), C.gun, { d: 9 }); pin(R, 50, 42, 6, C.steelL); pin(R, 50, 67, 6, C.steelL);
  R.part(P().rr(4, 8, 74, 22, 4), C.gunD, { d: 6 }); R.fill(P().rect(16, 7.5, 50, 7), HOLE, { a: 0.85 });
  R.tube(P().m(28, 56).l(8, 72), C.steelD, 7);
}};

D.pb_grp_pod = { w: 104, h: 100, v: 2, draw(R, W, H, o) {   // vertical grip with legs inside
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, '#343a3a'), cx = 52;
  for (const sx of [1, -1]) { R.tube(P().m(cx + sx * 6, 62).l(cx + sx * 36, 88), C.steelL, 8); R.part(P().rr(cx + sx * 38 - 12, 84, 24, 13, 5), ac, { d: 4 }); }
  R.part(P().rp([34, 18, 70, 18, 67, 72, 37, 72], [2, 2, 6, 6]), col, { d: 11 });
  if (o.v) { grain(R, P().rect(36, 20, 32, 50), 22, 74, 32, 72); R.part(P().rr(33, 62, 38, 12, 4), C.brass, { d: 4 }); }
  else { ticks(R, 40, 30, 24, 28, 4, true, 0.55, 1.6); R.part(P().rr(33, 62, 38, 12, 4), ac, { d: 4 }); }
  clampTop(R, 22, 82, 2);
}};

D.pb_grp_fold = { w: 126, h: 100, v: 2, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, C.flare);
  const T = () => P(o.v ? -0.6 : -0.9, 34, 28);
  R.part(T().rp([20, 26, 48, 26, 47, 100, 21, 100], [3, 3, 8, 8]), col, { d: 9 });
  const l = T(); for (let i = 0; i < 5; i++) l.m(24, 52 + i * 9).l(44, 52 + i * 9); R.line(l, OUTLINE, 1.6, { a: 0.55 });
  if (o.v) R.part(T().rr(12, 82, 44, 14, 6), shade(col, 0.1), { d: 4, ao: 0.4 });
  R.part(P().rr(4, 4, 118, 18, 3), '#525c5e', { d: 5 }); R.fill(P().rect(14, 3.5, 98, 6), HOLE, { a: 0.85 });
  R.part(P().circ(34, 28, 15), C.steelD, { d: 5, ao: 0.4 }); pin(R, 34, 28, 7, C.steelL);
  R.part(P().rr(84, 20, 24, 11, 3), ac, { d: 3 });
}};

D.pb_grp_wrap = { w: 110, h: 90, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4a5253'), ac = tintOr(o.tint2, C.manila);
  if (o.v === 0) {   // two rail covers
    for (const [y, k] of [[10, -0.15], [50, 0]]) {
      const pts = [6, y + 6]; for (let x = 6; x < 100; x += 14) pts.push(x + 1, y, x + 10, y, x + 11.5, y + 6);
      pts.push(104, y + 6, 104, y + 32, 6, y + 32); R.part(P().rp(pts, 2), shade(col, k), { d: 7 });
      ticks(R, 12, y + 16, 86, 11, 9, false, 0.55, 1.6);
    }
    if (o.mark) mark(R, o.mark, 55, 72, 9, ac);
  } else if (o.v === 1) {
    const s = R.part(P().rp([6, 14, 104, 8, 102, 78, 8, 84], 7), col, { d: 8 }); stitch(R, P().rp([12, 20, 98, 14, 96, 72, 14, 78], 5), s, 0.5);
    R.fill(P().rp([40, 10, 70, 8, 70, 82, 40, 84], 2), HOLE, { a: 0.65, clip: s });
    const l = P(); for (let i = 0; i < 4; i++) l.m(36, 20 + i * 16).l(74, 32 + i * 16).m(74, 20 + i * 16).l(36, 32 + i * 16);
    R.line(l, ac, 2.4, { clip: s }); pit(R, P().circ(36, 20, 3).circ(74, 20, 3).circ(36, 72, 3).circ(74, 72, 3));
  } else {   // hank of cord
    R.tube(P().m(84, 62).c(100, 66, 104, 80, 92, 86), ac, 6); R.tube(P().m(26, 28).c(10, 24, 4, 10, 16, 6), ac, 6);
    const s = R.part(P().rr(14, 16, 82, 58, 14), col, { d: 11 });
    const l = P(), m = P(); for (let i = 0; i < 9; i++) { l.m(12 + i * 10, 14).l(20 + i * 10, 76); m.m(15 + i * 10, 14).l(23 + i * 10, 76); }
    R.line(l, OUTLINE, 1.5, { a: 0.6, clip: s }); R.line(m, C.bone, 1, { a: 0.3, clip: s });
    R.part(P().rr(10, 34, 90, 20, 7), ac, { d: 5, ao: 0.4 }); R.line(P().m(14, 44).l(96, 44), OUTLINE, 1.2, { a: 0.5 });
  }
}};

// =============================================================================================
// Barrels. The box is about 178 units long in two cells and 275 in three.
const BR = { w: 178, h: 80, minW: 176, maxW: 282 };
function thread(R, x, cy, w, r, col) { R.part(P().rr(x, cy - r, w, 2 * r, 2), col || C.steelL, { d: r * 0.5 }); ticks(R, x + 1, cy - r, w - 2, 2 * r, Math.max(3, Math.round(w / 4)), false, 0.6, 1); }
function flutes(R, x0, x1, cy, r) {
  const a = P(), b = P(); for (const k of [-0.42, 0.12, 0.62]) { a.m(x0, cy + r * k).l(x1, cy + r * k); b.m(x0, cy + r * k + 2.4).l(x1, cy + r * k + 2.4); }
  R.line(a, HOLE, 2.6, { a: 0.75 }); R.line(b, C.bone, 0.9, { a: 0.4 });
}
D.pb_brl_rif = { ...BR, v: 6, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5a6568'), ac = tintOr(o.tint2, C.steelD), cy = 42, gx = Math.round(W * 0.62), v = o.v;
  if (v === 0 || v === 4) R.tube(P().m(38, 20).l(gx, 20), C.steelL, 6);
  R.part(P().rr(2, cy - 15, 24, 30, 2), C.steel, { d: 7 }); ticks(R, 3, cy - 14, 9, 28, 4, true, 0.75, 1.8);
  const r1 = v === 0 || v === 4 ? 13 : v === 3 ? 16 : 15, r2 = v === 0 || v === 4 ? 9.5 : r1;
  thread(R, W - 17, cy, 15, r2 * 0.68);
  if (r2 !== r1) { R.part(P().rr(gx - 4, cy - r2, W - gx - 10, 2 * r2, 2), col, { d: r2 * 0.6 }); R.part(P().rp([30, cy - r1, gx - 24, cy - r1, gx - 8, cy - r2, gx - 8, cy + r2, gx - 24, cy + r1, 30, cy + r1], 2), col, { d: r1 * 0.6 }); }
  else R.part(P().rr(30, cy - r1, W - 46, 2 * r1, 3), v === 3 ? C.steelD : col, { d: r1 * 0.55 });
  if (v === 1) { R.line(P().m(W * 0.4, cy - r1).l(W * 0.4, cy + r1).m(W - 26, cy - r1).l(W - 26, cy + r1), OUTLINE, 1.2, { a: 0.5 }); R.part(P().rr(gx - 2, cy - r1 - 5, 22, 2 * r1 + 8, 3), ac, { d: 5 }); }
  if (v === 2) flutes(R, 54, W - 34, cy, r1);
  if (v === 3) {
    const s = R.part(P().rr(50, cy - r1 - 1.5, W - 82, 2 * r1 + 3, 5), tintOr(o.tint, '#383f40'), { d: 11 });
    const a = P(), b = P(); for (let x = 30; x < W; x += 13) { a.m(x, cy - r1 - 2).l(x + 26, cy + r1 + 2); b.m(x + 26, cy - r1 - 2).l(x, cy + r1 + 2); }
    R.line(a, C.bone, 1.4, { a: 0.3, clip: s }); R.line(b, OUTLINE, 1.6, { a: 0.6, clip: s });
  }
  if (v === 5) { const s = P(); for (let i = 0, x = 60; x < W - 30; x += 14, i++) for (const y of i % 2 ? [-8, 3] : [-3, 8]) s.circ(x, cy + y, 3.2); pit(R, s, 0.75); }
  if (v === 0) R.part(P().rr(gx - 10, 14, 24, cy + 14 - 14 + 2, 4), ac, { d: 6 });
  if (v === 4) { const t = P().rp([gx - 16, cy + 14, gx - 12, 30, gx - 5, 2, gx + 5, 2, gx + 12, 30, gx + 16, cy + 14], [3, 3, 2, 2, 3, 3]); t.poly([gx, 12, gx + 6, 27, gx - 6, 27], true); R.part(t, ac, { d: 5 }); R.part(P().rr(gx - 4, cy + 14, 20, 10, 2), ac, { d: 3 }); }
  R.part(P().rr(24, cy - 21, 14, 42, 3), C.gun, { d: 6, ao: 0.35 }); ticks(R, 24, cy - 17, 14, 34, 4, true, 0.65, 1.4);
  if (o.mark) mark(R, o.mark, 48 + r1, cy, r1 * 0.62, C.bone, { a: 0.9 });
}};

D.pb_brl_sni = { w: 270, h: 80, minW: 176, maxW: 282, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5a6568'), ac = tintOr(o.tint2, C.steelD), cy = 40, v = o.v;
  thread(R, 3, cy, 26, 13, C.steel);
  if (v === 0) {
    R.part(P().m(36, cy - 20).l(78, cy - 20).c(110, cy - 12, 130, cy - 11, W - 8, cy - 9).l(W - 8, cy + 9).c(130, cy + 11, 110, cy + 12, 78, cy + 20).l(36, cy + 20).z(), col, { d: 11 });
    R.part(P().rr(W - 40, cy - 21, 9, 14, 2), ac, { d: 3 }); R.part(P().rr(W - 12, cy - 11, 10, 22, 3), col, { d: 4 });
    R.part(P().rr(W * 0.5, cy - 21, 22, 13, 2), ac, { d: 4 });
  } else {
    const r = v === 3 ? 19 : 16.5;
    thread(R, W - 20, cy, 17, 12);
    const s = R.part(P().rr(36, cy - r, W - 54, 2 * r, 3), col, { d: v === 2 ? 0.01 : r * 0.6, sh: v === 2 ? 0 : 0.85 });
    if (v === 1) { const a = P(), b = P(); for (let x = 74; x < W - 46; x += 22) { a.m(x, cy + r - 5).c(x + 6, cy + 4, x + 12, cy - 4, x + 20, cy - r + 5); b.m(x + 3, cy + r - 5).c(x + 9, cy + 4, x + 15, cy - 4, x + 23, cy - r + 5); } R.line(a, HOLE, 4, { a: 0.75, clip: s }); R.line(b, C.bone, 1, { a: 0.45, clip: s }); }
    if (v === 2) {
      R.fill(P().rect(36, cy - r, W - 54, r * 0.62), shade(col, 0.28), { clip: s, a: 0.9 }); R.fill(P().rect(36, cy + r * 0.4, W - 54, r), shade(col, -0.45), { clip: s, a: 0.9 });
      R.line(P().m(36, cy - r * 0.38).l(W - 18, cy - r * 0.38).m(36, cy + r * 0.4).l(W - 18, cy + r * 0.4), OUTLINE, 1.1, { a: 0.6 });
      R.line(P().m(W - 40, cy - r).l(W - 40, cy + r).m(68, cy - r).l(68, cy + r), ac, 3, { clip: s });
    }
    if (v === 3) { ticks(R, 120, cy - r, W - 176, 2 * r, 9, false, 0.7, 2.6); R.part(P().rr(W - 46, cy - r - 4, 26, 2 * r + 8, 4), ac, { d: 8 }); R.part(P().rr(74, cy - r - 3, 16, 2 * r + 6, 3), ac, { d: 6 }); }
  }
  R.part(P().rp([27, cy - 27, 37, cy - 27, 37, cy + 34, 27, cy + 34], 2), C.steel, { d: 4, ao: 0.35 });
  if (o.mark) mark(R, o.mark, 54, cy, 12, C.goldL);
}};

D.pb_brl_smg = { ...BR, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5a6568'), ac = tintOr(o.tint2, C.steelD), cy = 40, v = o.v;
  R.part(P().rr(2, cy - 14, 30, 28, 2), C.steel, { d: 7 }); R.fill(P().rr(6, cy - 8, 16, 6, 2), HOLE, { a: 0.6 });
  if (v === 0) {
    R.part(P().rp([40, cy - 14, 92, cy - 14, 104, cy - 10, W - 24, cy - 10, W - 24, cy + 10, 104, cy + 10, 92, cy + 14, 40, cy + 14], 2), col, { d: 8 });
    thread(R, W - 26, cy, 22, 8); R.part(P().rr(100, cy - 16, 14, 32, 3), ac, { d: 5 }); R.part(P().rp([128, cy - 9, 142, cy - 9, 139, 12, 131, 12], 2), ac, { d: 3 });
  } else if (v === 1) {
    R.part(P().rr(W - 18, cy - 8, 16, 16, 2), C.steelL, { d: 4 });
    R.part(P().rr(42, cy - 20, W - 58, 40, 6), col, { d: 11 });
    const s = P(); let i = 0; for (let x = 58; x < W - 26; x += 13, i++) for (const y of i % 2 ? [0] : [-10, 10]) s.circ(x, cy + y, 4.6); pit(R, s, 0.85);
  } else if (v === 2) {
    R.part(P().rr(42, cy - 23, W - 48, 46, 8), col, { d: 13 });
    R.line(P().m(62, cy - 23).l(62, cy + 23).m(W - 22, cy - 23).l(W - 22, cy + 23), OUTLINE, 1.4, { a: 0.6 });
    R.fill(P().rect(70, cy - 22, 9, 44), ac, { a: 0.95 }); ticks(R, 88, cy - 22, W - 120, 44, 5, false, 0.35, 1.4);
  } else {
    R.part(P().rr(40, cy - 9, W - 60, 18, 2), col, { d: 6 }); thread(R, W - 24, cy, 20, 8);
    const s = P(); for (let x = 48; x < W - 34; x += 12) s.rr(x, cy - 24, 7, 48, 2); R.part(s, shade(col, 0.06), { d: 3 });
  }
  R.part(P().rr(28, cy - 21, 16, 42, 3), C.gun, { d: 6, ao: 0.35 }); ticks(R, 28, cy - 17, 16, 34, 4, true, 0.65, 1.4);
  if (o.mark) mark(R, o.mark, v === 2 ? 110 : 80, cy, 10, C.bone, { a: 0.9 });
}};

D.pb_brl_sg = { ...BR, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5a6568'), ac = tintOr(o.tint2, '#4d5848'), cy = 34, v = o.v, lug = Math.round(W * 0.55);
  R.part(P().rr(2, cy - 17, 36, 34, 3), C.steelD, { d: 8 }); R.part(P().rr(8, cy - 10, 20, 10, 3), C.steelL, { d: 3 });
  R.part(P().circ(lug + 9, cy + 25, 13).circ(lug + 9, cy + 25, 6, true), C.steelD, { d: 4 });
  R.part(P().rr(36, cy - 13, W - 40, 26, 3), col, { d: 9 });
  if (v === 0) { R.part(P().circ(W - 16, cy - 15, 4.4), C.brass, { d: 1.6 }); R.line(P().m(W - 28, cy - 12).l(W - 28, cy + 12), OUTLINE, 1.2, { a: 0.5 }); R.part(P().rr(60, cy + 6, 22, 14, 2), C.gunD, { d: 3 }); }
  if (v === 1) {
    const p = P(); for (let x = 46; x < W - 14; x += 22) p.rect(x, cy - 19, 7, 8); R.part(p, C.steelD, { d: 2 });
    R.part(P().rr(38, cy - 25, W - 48, 8, 2), C.steel, { d: 2.5 }); R.part(P().circ(W - 14, cy - 27, 4), C.flare, { d: 1.4 });
  }
  if (v === 2) {
    R.part(P().rp([48, cy - 20, W - 40, cy - 20, W - 34, cy - 14, W - 34, cy + 4, 48, cy + 4], 4), ac, { d: 7, ao: 0.4 });
    slots(R, 58, W - 42, cy - 12, 8, 21, 14); R.part(P().rr(52, cy + 2, 8, 14, 2), C.gunD, { d: 2 }); R.part(P().rr(W - 50, cy + 2, 8, 14, 2), C.gunD, { d: 2 });
  }
  if (v === 3) { R.part(P().rr(W - 46, cy - 19, 40, 38, 4), ac, { d: 8 }); ticks(R, W - 42, cy - 18, 22, 36, 5, false, 0.6, 1.6); R.part(P().circ(W - 56, cy - 16, 4), C.brass, { d: 1.4 }); }
  if (o.mark) mark(R, o.mark, 54, cy, 9, C.bone, { a: 0.85 });
}};

D.pb_brl_lmg = { w: 270, h: 88, minW: 194, maxW: 300, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5a6568'), ac = tintOr(o.tint2, '#8a5833'), cy = 58, v = o.v;
  R.tube(P().m(92, cy - 14).l(96, 22).q(98, 14, 108, 14).l(150, 14), C.steelD, 7);
  R.part(P().rr(108, 5, 62, 18, 8), ac, { d: 6 }); ticks(R, 116, 6, 46, 16, 4, false, 0.4, 1.4);
  R.part(P().rr(2, cy - 16, 30, 32, 2), C.steel, { d: 7 }); ticks(R, 3, cy - 15, 11, 30, 4, true, 0.75, 1.8);
  thread(R, W - 20, cy, 18, 9);
  R.part(P().rr(34, cy - (v === 2 ? 12 : 17), W - 54, v === 2 ? 24 : 34, 3), col, { d: 10 });
  if (v === 0) { R.line(P().m(W * 0.7, cy - 17).l(W * 0.7, cy + 17), OUTLINE, 1.3, { a: 0.5 }); R.part(P().rr(W * 0.7, cy - 20, 24, 42, 3), C.steelD, { d: 6 }); R.part(P().rr(W * 0.7 + 2, cy - 32, 7, 14, 2), C.steelD, { d: 2 }); }
  if (v === 1) { const s = P(); for (let x = 110; x < W - 40; x += 13) s.rr(x, cy - 25, 7, 50, 2); R.part(s, shade(col, 0.06), { d: 3 }); }
  if (v === 2) { R.part(P().rr(104, cy - 24, W - 132, 48, 8), shade(col, 0.05), { d: 13 }); const s = P(); for (let x = 116; x < W - 46; x += 20) s.rr(x, cy - 14, 12, 8, 4).rr(x + 5, cy + 4, 12, 8, 4); pit(R, s, 0.85); }
  R.part(P().rr(30, cy - 24, 15, 48, 3), C.gun, { d: 6, ao: 0.35 }); R.part(P().rr(80, cy - 21, 22, 42, 4), C.gun, { d: 7, ao: 0.35 });
  if (o.mark) mark(R, o.mark, 62, cy, 11, C.goldL);
}};

function pisBarrel(R, W, H, o) {
  const col = tintOr(o.tint, '#6d7a7e'), ac = tintOr(o.tint2, C.steelL), cy = 26, v = o.v, end = W - 4, x1 = v === 1 ? end - 24 : end, sm = W < 120;
  R.part(P().rp([14, cy + 8, 40, cy + 8, 40, cy + 20, 32, 60, 20, 60, 14, cy + 20], [1, 1, 3, 6, 6, 3]), shade(col, -0.1), { d: 5 }); pit(R, P().ell(27, cy + 25, 4.8, 4.8));
  if (v === 1) { thread(R, x1 - 4, cy, 28, 10, ac); R.part(P().rr(x1 - 6, cy - 16, 7, 32, 2), shade(col, 0.1), { d: 4 }); }
  if (v === 3) {
    const s = R.part(P().rr(34, cy - 16, x1 - 34, 32, 2), col, { sh: 0 });
    R.fill(P().rect(34, cy - 16, 100, 10), shade(col, 0.3), { clip: s, a: 0.9 }); R.fill(P().rect(34, cy + 6, 100, 12), shade(col, -0.42), { clip: s, a: 0.9 });
    R.line(P().m(34, cy - 6).l(x1, cy - 6).m(34, cy + 6).l(x1, cy + 6), OUTLINE, 1, { a: 0.6 }); R.part(P().rr(end - 14, cy - 22, 9, 8, 2), ac, { d: 2 });
  } else R.part(P().rr(34, cy - 13, x1 - 34, 26, [2, 4, 4, 2]), col, { d: 9 });
  if (v === 0) R.line(P().m(end - 11, cy - 12).l(end - 11, cy + 12), OUTLINE, 1.4, { a: 0.6 });
  if (v === 2) { R.line(P().m(50, cy + 5).l(end - 8, cy + 5), HOLE, 2.4, { a: 0.7 }); const s = P(); for (let i = 0; i < 3; i++) s.rr(end - 38 + i * 12, cy - 14, 6.5, 14, 2); pit(R, s, 0.95); }
  R.part(P().rr(3, cy - 20, 41, 38, 3), shade(col, 0.1), { d: 9 }); R.fill(P().rr(10, cy - 13, 24, 9, 2), HOLE, { a: 0.55 });
  if (o.mark) mark(R, o.mark, 24, cy + 4, 7, OUTLINE, { a: 0.8 });
}
D.pb_brl_pis = { w: 134, h: 62, v: 4, draw: pisBarrel, alt: { maxA: 1.3, w: 98, h: 64, draw: pisBarrel } };

// =============================================================================================
// Internals
D.pb_inr_trig = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#59646a'), ac = tintOr(o.tint2, C.steelL), v = o.v;
  if (v === 2) {   // bare trigger, sear and spring
    R.tube(P().m(60, 30).l(88, 14), C.steelD, 7); coil(R, 58, 92, 40, 7, 4, 4, C.brass);
    R.part(P().m(20, 16).l(60, 14).l(66, 30).l(56, 40).c(50, 56, 54, 74, 68, 88).c(66, 96, 56, 96, 50, 92).c(34, 78, 32, 56, 36, 42).l(18, 34).z(), col, { d: 9 });
    pin(R, 46, 26, 7, ac); R.line(P().m(43, 50).q(42, 70, 54, 85), C.bone, 1.2, { a: 0.35 }); R.part(P().rr(8, 14, 20, 12, 3), C.steelD, { d: 3 });
    if (o.mark) mark(R, o.mark, 80, 74, 13, tintOr(o.tint2, C.bone));
    return;
  }
  const tr = v === 1 ? P().rp([40, 48, 58, 48, 54, 96, 42, 98], [2, 2, 4, 4]) : P().m(38, 48).l(60, 48).c(54, 62, 58, 78, 72, 90).c(70, 98, 60, 98, 54, 95).c(38, 84, 36, 66, 38, 48).z();
  R.part(tr, ac, { d: 5 });
  if (v === 1) { const s = P(); for (let i = 0; i < 3; i++) s.circ(48.5, 66 + i * 10, 2.6); pit(R, s); }
  if (v === 3) { R.part(P().rr(74, 52, 7, 22, 2), C.steelL, { d: 2 }); R.part(P().rr(70, 70, 15, 9, 3), C.brass, { d: 3 }); R.part(P().rr(16, 52, 7, 14, 2), C.steelL, { d: 2 }); }
  const b = P().rp([6, 14, 34, 14, 40, 8, 66, 8, 72, 14, 94, 14, 94, 54, 6, 54], [4, 3, 3, 3, 3, 4, 4, 4]);
  if (v === 3) b.rr(38, 20, 36, 22, 5, true);
  R.part(b, col, { d: 9 });
  if (v === 3) { coil(R, 38, 74, 31, 6, 5, 3.6, C.steelL); R.line(P().m(10, 48).l(90, 48), C.goldL, 1.2, { a: 0.6 }); } else R.part(P().rp([40, 18, 64, 18, 70, 28, 58, 40, 44, 36], 5), C.steelD, { d: 4, ao: 0.4 });
  pin(R, 20, 34, 6.5, C.steelL); pin(R, 82, 34, 6.5, C.steelL);
  if (o.mark) mark(R, o.mark, v === 3 ? 56 : 54, v === 3 ? 31 : 29, 8, C.goldL);
}};

D.pb_inr_spring = { w: 132, h: 48, v: 3, rot: [0, -Math.PI / 4], draw(R, W, H, o) {
  const col = tintOr(o.tint, C.steelL), ac = tintOr(o.tint2, C.steelD);
  if (o.v === 0) {
    R.part(P().rr(6, 19, 120, 10, 3), ac, { d: 3 }); coil(R, 18, 112, 24, 13, 9, 5, col);
    R.part(P().rr(2, 7, 14, 34, 4), ac, { d: 5 }); R.part(P().rr(114, 11, 15, 26, 4), ac, { d: 4 });
  } else if (o.v === 1) {
    coil(R, 6, 98, 13, 9, 10, 4.6, shade(col, -0.12)); coil(R, 32, 126, 35, 9, 10, 4.6, col);
  } else {
    coil(R, 12, 120, 24, 7, 13, 3.6, ac); coil(R, 12, 120, 24, 17, 7, 5.6, col);
    R.part(P().rr(2, 4, 11, 40, 4), C.gun, { d: 4 }); R.part(P().rr(119, 4, 11, 40, 4), C.gun, { d: 4 });
  }
}};

D.pb_inr_bolt = { w: 176, h: 72, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7c888b'), ac = tintOr(o.tint2, C.steelL), cy = 36;
  if (o.v === 0) {
    R.part(P().rr(140, cy - 11, 20, 22, 2), ac, { d: 5 }); R.part(P().rr(156, cy - 15, 17, 30, 3), ac, { d: 5 }); ticks(R, 156, cy - 14, 17, 28, 4, true, 0.75, 1.8);
    R.part(P().rp([4, cy - 18, 146, cy - 18, 146, cy + 18, 110, cy + 18, 104, cy + 8, 60, cy + 8, 54, cy + 18, 4, cy + 18], 3), col, { d: 10 });
    R.part(P().rr(56, cy - 31, 54, 16, 4), shade(col, 0.06), { d: 5 }); pin(R, 68, cy - 24, 3.4, C.steelD); pin(R, 98, cy - 24, 3.4, C.steelD);
    if (o.mark !== 'hole') { pit(R, P().rp([112, cy - 8, 134, cy - 8, 134, cy, 120, cy + 6, 112, cy + 6], 2)); ticks(R, 14, cy - 8, 34, 22, 6, false, 0.5, 1.4); }
    else pit(R, P().rr(12, cy - 8, 20, 16, 5).rr(38, cy - 8, 14, 12, 4).rr(110, cy - 8, 12, 16, 4).rr(128, cy - 8, 10, 16, 4), 0.95);
  } else if (o.v === 1) {
    const s = R.part(P().rp([4, 10, 148, 10, 148, 56, 96, 56, 90, 66, 60, 66, 54, 56, 4, 56], [5, 3, 3, 3, 3, 3, 3, 5]), col, { d: 13 });
    R.part(P().rr(144, cy - 18, 26, 32, 3), ac, { d: 6 }); R.fill(P().rr(158, cy - 10, 10, 15, 3), HOLE, { a: 0.75 });
    R.part(P().rr(88, 2, 20, 16, 5), ac, { d: 4 }); pit(R, P().rr(30, 26, 46, 10, 5), 0.75); ticks(R, 114, 16, 28, 34, 5, false, 0.5, 1.5);
    if (o.mark) mark(R, o.mark, 95, 38, 11, C.bone, { clip: s, a: 0.85 });
  } else if (o.v === 2) {
    R.part(P().rr(150, 10, 22, 34, 3), ac, { d: 6 }); ticks(R, 158, 11, 13, 32, 3, true, 0.7, 1.8);
    R.part(P().rr(30, 14, 124, 26, 4), col, { d: 8 }); R.line(P().m(60, 28).l(140, 28), HOLE, 2, { a: 0.55 });
    R.part(P().rr(4, 11, 32, 32, [10, 3, 3, 10]), C.gun, { d: 7 });
    R.tube(P().m(48, 32).q(52, 48, 66, 56), ac, 10); R.part(P().circ(74, 59, 11.5), tintOr(o.tint2, C.gun), { d: 5 }); glint(R, P().ell(70, 55, 3, 2.2), 0.4);
  } else {
    R.part(P().rr(84, 14, 78, 13, 4), ac, { d: 4 }); R.part(P().rr(154, 9, 19, 23, 4), ac, { d: 5 }); ticks(R, 156, 10, 14, 21, 3, false, 0.6, 1.4);
    R.part(P().rr(100, 38, 34, 22, 3), shade(col, 0.12), { d: 5 }); R.part(P().rr(128, 34, 13, 30, 3), ac, { d: 4 });
    R.part(P().rp([4, 12, 90, 12, 104, 22, 104, 62, 30, 62, 4, 48], [4, 3, 4, 3, 6, 4]), col, { d: 12 }); pit(R, P().rr(22, 32, 44, 10, 5)); ticks(R, 78, 24, 18, 30, 3, false, 0.5, 1.4);
    if (o.mark) mark(R, o.mark, 46, 22, 7, C.goldL);
  }
}};

D.pb_inr_buf = { w: 98, h: 62, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7c888b'), ac = tintOr(o.tint2, '#3b4344'), cy = 31;
  if (o.v === 0) {
    R.part(P().rr(74, cy - 13, 21, 26, 6), ac, { d: 5 });
    R.part(P().rr(16, cy - 19, 62, 38, 4), col, { d: 11 }); R.part(P().rr(3, cy - 28, 18, 56, 4), col, { d: 8 });
    R.line(P().m(30, cy - 18).l(30, cy + 18).m(68, cy - 18).l(68, cy + 18), OUTLINE, 1.8, { a: 0.6 }); if (o.mark) mark(R, o.mark, 49, cy, 11, HOLE, { a: 0.75 });
  } else if (o.v === 1) {
    R.part(P().rr(60, cy - 8, 32, 16, 3), C.steelL, { d: 5 }); R.part(P().rr(85, cy - 17, 11, 34, 4), ac, { d: 4 });
    R.part(P().rr(3, cy - 23, 62, 46, 7), col, { d: 14 }); R.part(P().rr(11, cy - 25, 11, 50, 3), C.brass, { d: 5 }); R.part(P().rr(56, cy - 25, 11, 50, 3), C.steelD, { d: 5 });
    if (o.mark) mark(R, o.mark, 39, cy, 11, C.bone);
  } else for (let i = 0; i < 5; i++) R.part(P().rr(i % 2 ? 24 + (i >> 1) * 33 : 2 + (i >> 1) * 33, cy - (i % 2 ? 20 : 28), i % 2 ? 11 : 24, i % 2 ? 40 : 56, i % 2 ? 2 : 8), i % 2 ? C.steelL : col, { d: 7 });
}};

D.pb_inr_gas = { w: 110, h: 90, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#69757a'), ac = tintOr(o.tint2, C.brass);
  if (o.v === 0) {   // adjustable gas block with its tube
    R.tube(P().m(6, 20).l(46, 20).q(54, 20, 60, 26), C.steelL, 8);
    R.part(P().rr(36, 12, 54, 72, 7), col, { d: 11 }); R.part(P().circ(63, 60, 18), shade(col, 0.1), { d: 4 }); R.fill(P().circ(63, 60, 12), HOLE, { a: 0.95 });
    R.part(P().rr(86, 18, 19, 20, 3), ac, { d: 5 }); ticks(R, 87, 19, 17, 18, 4, true, 0.65, 1.3); pin(R, 50, 26, 5, C.steelL); pin(R, 74, 26, 5, C.steelL);
  } else if (o.v === 1) {   // piston with rings and return spring
    const T = () => P(-0.6, 55, 45);
    R.part(T().rr(0, 40, 80, 11, 3), C.steelL, { d: 4 }); R.part(T().rr(68, 32, 40, 27, 4), col, { d: 8 });
    R.line(T().m(80, 32).l(80, 59).m(87, 32).l(87, 59).m(94, 32).l(94, 59), OUTLINE, 1.8, { a: 0.7 });
    R.part(T().rr(-2, 34, 16, 23, 4), ac, { d: 5 }); const s = T().m(16, 54); for (let i = 0; i < 6; i++) s.l(20 + i * 8, 37).l(24 + i * 8, 54); R.tube(s, C.steel, 3.6);
  } else {   // regulator dial
    R.part(P().rr(4, 34, 44, 24, 4), C.steelL, { d: 7 }); pit(R, P().circ(16, 46, 3).circ(28, 46, 4.4));
    const g = P(); const p = []; for (let i = 0; i < 24; i++) { const r = i % 2 ? 35 : 39, a = i * TAU / 24; p.push(70 + r * Math.cos(a), 45 + r * Math.sin(a)); } R.part(g.poly(p), col, { d: 9 });
    R.part(P().circ(70, 45, 25), shade(col, 0.14), { d: 4 }); for (const [a, r] of [[-2.4, 2.4], [-1.57, 3.4], [-0.75, 4.6]]) pit(R, P().circ(70 + 17 * Math.cos(a), 45 + 17 * Math.sin(a), r), 0.85);
    R.part(P(0.6, 70, 45).rr(66, 40, 8, 30, 3), ac, { d: 3, ao: 0.4 });
  }
}};

D.pb_inr_small = { w: 100, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7c888b'), ac = tintOr(o.tint2, C.brass);
  if (o.v === 0) {   // hammer, sear, spring on a cloth
    R.part(P().rp([6, 14, 90, 4, 96, 86, 12, 96], 6), tintOr(o.tint2, '#5b3b3a'), { d: 5 }); stitch(R, P().rp([12, 20, 86, 10, 90, 80, 17, 90], 4), null, 0.5);
    R.part(P().m(20, 24).l(46, 18).l(50, 36).c(44, 44, 46, 52, 52, 58).c(56, 74, 34, 80, 28, 66).c(26, 54, 34, 46, 28, 38).l(20, 38).z(), col, { d: 7, ao: 0.4 }); pin(R, 40, 64, 5.5, C.steelD);
    R.part(P(0.5, 70, 32).rp([56, 26, 84, 26, 84, 34, 70, 40, 56, 36], 3), col, { d: 4, ao: 0.4 });
    coil(R, 60, 88, 62, 7, 5, 3.4, C.goldL); mark(R, o.mark || 'star4', 74, 80, 8, C.goldL);
  } else if (o.v === 1) {   // firing pin with its spring, diagonal
    const T = () => P(-0.78, 50, 50);
    R.part(T().rp([-12, 44, 60, 44, 72, 47, 108, 47, 112, 50, 108, 53, 72, 53, 60, 56, -12, 56], 2), col, { d: 5 });
    R.part(T().rr(-16, 38, 16, 24, 4), ac, { d: 5 }); R.part(T().rr(56, 40, 9, 20, 3), ac, { d: 4 });
    const s = T().m(4, 60); for (let i = 0; i < 6; i++) s.l(8 + i * 8, 40).l(12 + i * 8, 60); R.tube(s, C.brass, 4);
  } else {   // two extractor claws with pins
    for (const [x, y, r, k] of [[-4, -22, -0.35, -0.12], [4, 14, -0.35, 0]]) {
      const T = () => P(r, 50 + x, 50 + y);
      R.part(T().rp([8 + x, 42 + y, 78 + x, 42 + y, 94 + x, 48 + y, 94 + x, 66 + y, 84 + x, 66 + y, 80 + x, 58 + y, 8 + x, 58 + y], [5, 6, 4, 2, 3, 3, 5]), shade(col, k), { d: 6 });
      R.part(T().circ(48 + x, 50 + y, 5), HOLE, { d: 0 }); R.line(T().m(16 + x, 46 + y).l(34 + x, 46 + y), C.bone, 1.2, { a: 0.5 });
    }
    R.part(P(-0.35, 76, 86).rr(58, 82, 36, 9, 4), ac, { d: 3 });
  }
}};

D.pb_inr_lever = { w: 118, h: 92, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#69757a'), ac = tintOr(o.tint2, C.brass);
  if (o.v === 0) {   // T-shaped charging handle
    R.part(P().rr(30, 37, 84, 17, 3), col, { d: 6 }); pit(R, P().rr(58, 42, 46, 7, 3.5), 0.75);
    R.part(P().rp([6, 8, 24, 4, 34, 12, 36, 34, 36, 57, 34, 79, 24, 88, 6, 84, 14, 60, 14, 32], [6, 5, 6, 4, 4, 6, 5, 6, 6, 6]), shade(col, 0.08), { d: 7 });
    ticks(R, 10, 12, 20, 18, 4, true, 0.6, 1.4); ticks(R, 10, 62, 20, 18, 4, true, 0.6, 1.4); R.part(P().rr(22, 60, 12, 20, 4), ac, { d: 3 });
  } else if (o.v === 1) {   // big round knob on a stem
    R.part(P(0.5, 40, 36).rr(-2, 28, 60, 16, 4), C.steelL, { d: 6 }); R.part(P(0.5, 40, 36).rr(2, 23, 12, 26, 3), C.steelD, { d: 4 });
    R.part(P().circ(80, 56, 32), col, { d: 14 }); R.part(P().circ(80, 56, 14), ac, { d: 4 }); glint(R, P().ell(67, 38, 9, 5, false, -0.6), 0.28);
    if (o.mark) mark(R, o.mark, 80, 56, 10, HOLE);
  } else {   // extended slide stop
    R.part(P().rp([6, 24, 74, 18, 108, 6, 114, 16, 112, 34, 82, 42, 20, 44, 6, 40], [5, 8, 5, 4, 6, 8, 5, 5]), col, { d: 8 });
    ticks(R, 82, 12, 26, 22, 5, false, 0.6, 1.6); R.part(P().rr(14, 38, 15, 46, 5), C.steelL, { d: 5 }); R.line(P().m(15, 74).l(28, 74), OUTLINE, 1.6, { a: 0.7 });
    R.tube(P().m(44, 56).q(70, 74, 100, 60), ac, 5);
  }
}};

// =============================================================================================
// Throwables
function spoon(R, cx, y, h, sx = 1) {   // fuse head, lever, ring
  R.tube(P().circ(cx - sx * 19, y + 7, 9), C.steelL, 4);
  R.part(P().rr(cx - 10, y - 4, 20, 17, 3), C.steelD, { d: 5 });
  R.part(P().rp([cx - 8, y - 7, cx + sx * 16, y - 7, cx + sx * 26, y + 4, cx + sx * 26, y + h, cx + sx * 18, y + h, cx + sx * 17, y + 8, cx + sx * 12, y + 3, cx - 8, y + 2], [3, 4, 5, 3, 3, 4, 3, 2]), C.steel, { d: 3, ao: 0.4 });
}
D.pb_th_frag = { w: 78, h: 100, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5e6545'), ac = tintOr(o.tint2, C.gold), cx = 38;
  if (o.v === 3) {   // tin with nails, wire and tape
    const s = R.part(P().rr(12, 24, 52, 70, 6), col, { d: 13 }); ticks(R, 12, 30, 52, 60, 4, true, 0.35, 1.4);
    R.part(P().ell(38, 25, 26, 8), C.steelL, { d: 3 }); R.tube(P().m(38, 24).c(36, 8, 52, 2, 60, 10), '#7b5a3a', 5); R.part(P().circ(62, 11, 5), C.flare, { d: 2 });
    R.part(P().rect(10, 48, 56, 22), ac, { d: 5, ao: 0.4 }); const n = P(); for (let i = 0; i < 5; i++) n.rr(16 + i * 10, 38, 4, 44, 1).rr(14 + i * 10, 36, 8, 4, 1); R.part(n, C.steelL, { d: 1.5 });
    R.fill(P().rect(10, 54, 56, 10), ac, { a: 0.95 }); return;
  }
  if (o.v === 2) {
    R.part(P().rr(8, 26, 58, 70, 9), col, { d: 14 });
    const r = P(); for (let i = 0; i < 4; i++) r.rr(6, 32 + i * 16, 62, 9, 3); R.part(r, shade(col, 0.08), { d: 3 });
    R.fill(P().rect(8, 74, 58, 4), ac);
  } else {
    const s = R.part(P().ell(cx, 60, o.v ? 31 : 29, 36), col, { d: 15 });
    if (o.v === 1) {
      const l = P(); for (const x of [-18, 0, 18]) l.m(cx + x * 0.5, 24).q(cx + x * 1.5, 60, cx + x * 0.5, 97); for (const y of [40, 56, 72, 86]) l.m(4, y - 3).q(cx, y + 5, 74, y - 3);
      R.line(l, HOLE, 3, { a: 0.75, clip: s }); R.fill(P().rr(cx - 8, 22, 16, 6, 1), ac);
    } else { R.fill(P().rect(0, 37, 78, 6), ac, { clip: s }); R.line(P().m(8, 60).q(cx, 68, 68, 60), OUTLINE, 1.2, { a: 0.45, clip: s }); word(R, o.mark || '', cx, 77, 13, ac); }
  }
  spoon(R, cx, 13, 56);
}};

D.pb_th_stick = { w: 158, h: 54, rot: [0, -Math.PI / 4], draw(R, W, H, o) {
  const col = tintOr(o.tint, '#6a7354'), ac = tintOr(o.tint2, '#8a5833'), cy = 27;
  const s = R.part(P().rp([10, cy - 9, 92, cy - 8, 92, cy + 8, 10, cy + 9], 4), ac, { d: 6 }); grain(R, s, cy - 9, cy + 9, 10, 92);
  R.part(P().rr(2, cy - 11, 14, 22, 4), C.steelD, { d: 5 }); R.tube(P().m(4, cy).q(-2, cy + 14, 10, cy + 20), C.manila, 3);
  R.part(P().rr(88, cy - 14, 14, 28, 3), C.steelD, { d: 5 }); R.part(P().rr(98, cy - 24, 56, 48, 6), col, { d: 13 });
  R.fill(P().rect(136, cy - 23.5, 6, 47), C.gold); R.line(P().m(108, cy - 23).l(108, cy + 23), OUTLINE, 1.3, { a: 0.5 }); if (o.mark) mark(R, o.mark, 121, cy, 10, C.bone, { rot: Math.PI / 4 });
}};

D.pb_th_can = { w: 74, h: 100, v: 6, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#6a7376'), ac = tintOr(o.tint2, C.bone), cx = 36;
  if (o.v === 3) {   // squat pot with a wide lid
    const s = R.part(P().rr(6, 36, 60, 60, 8), col, { d: 14 }); R.fill(P().rect(6, 58, 60, 20), ac, { clip: s }); mark(R, o.mark, cx, 68, 9, HOLE);
    R.part(P().rr(2, 24, 68, 17, 5), shade(col, 0.08), { d: 5 }); pit(R, P().circ(14, 32, 3).circ(25, 32, 3).circ(47, 32, 3).circ(58, 32, 3)); spoon(R, cx, 9, 34); return;
  }
  if (o.v === 4) {   // two slim tubes taped together
    for (const x of [4, 36]) { R.part(P().rr(x, 28, 31, 68, 5), col, { d: 9 }); R.part(P().rr(x - 1, 27, 33, 9, 3), shade(col, 0.12), { d: 3 }); const h = P(); for (let j = 0; j < 2; j++) h.rr(x + 8, 42 + j * 34, 15, 9, 4); pit(R, h, 0.9); }
    const t = R.part(P().rect(2, 55, 67, 15), ac, { d: 4, ao: 0.4 }); mark(R, o.mark, cx, 62.5, 7, HOLE, { clip: t }); spoon(R, cx, 13, 34); return;
  }
  if (o.v === 5) {   // a bean that hides in the hand
    R.part(P().rr(8, 34, 56, 62, 26), col, { d: 14 }); pit(R, P().circ(22, 56, 4.6).circ(36, 53, 4.6).circ(50, 56, 4.6), 0.9);
    R.part(P().circ(36, 76, 10), ac, { d: 3 }); mark(R, o.mark, 36, 76, 7, HOLE); spoon(R, cx, 18, 34); return;
  }
  const w = o.v === 1 ? 21 : 24, s = R.part(P().rr(cx - w, 24, 2 * w, 72, 5), col, { d: 12 });
  if (o.v === 0) { R.fill(P().rect(cx - w, 42, 2 * w, 30), ac, { clip: s, a: 0.95 }); R.line(P().m(cx - w, 42).l(cx + w, 42).m(cx - w, 72).l(cx + w, 72), OUTLINE, 1.1, { a: 0.5 }); mark(R, o.mark, cx - 1, 57, 12, HOLE, { a: 0.85 }); pit(R, P().circ(cx - 13, 32, 2.6).circ(cx, 33, 2.6)); }
  if (o.v === 1) {
    const h = P(); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) h.rr(cx - 14 + i * 16, 36 + j * 16, 10, 10, 4); pit(R, h, 0.9);
    R.part(P().rr(cx - 25, 23, 50, 10, 3), shade(col, 0.1), { d: 4 }); R.part(P().rr(cx - 25, 85, 50, 12, 3), ac, { d: 4 }); mark(R, o.mark, cx, 91, 5, HOLE);
  }
  if (o.v === 2) {
    R.part(P().rr(cx - 27, 22, 54, 14, 5), shade(col, -0.15), { d: 5 }); R.part(P().rr(cx - 27, 84, 54, 13, 5), shade(col, -0.15), { d: 5 });
    R.part(P().poly([cx - 1, 40, cx + 21, 79, cx - 23, 79]), ac, { d: 2 }); mark(R, o.mark || 'warn', cx - 1, 67, 9, HOLE);
  }
  spoon(R, cx, 13, 48);
}};

D.pb_th_fire = { w: 74, h: 100, v: 3, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5d7a56'), ac = tintOr(o.tint2, '#c9b88f'), cx = 37;
  if (o.v === 0) {
    R.glow(48, 10, 26, '#ff9a3c', 0.4);
    const s = R.part(P().rp(lathe(cx, [[24, 7], [40, 8], [54, 22], [96, 22]]), [2, 5, 12, 5, 5, 12, 5, 2]), col, { d: 11 });
    R.fill(P().rect(10, 60, 54, 40), C.amber, { a: 0.75, clip: s }); R.line(P().m(14, 60).l(60, 60), C.goldL, 1.2, { a: 0.7, clip: s }); glint(R, P().rr(20, 58, 5, 30, 2.5), 0.4);
    R.part(P().rp([30, 14, 44, 12, 46, 30, 58, 42, 50, 46, 40, 34, 29, 32], 3), ac, { d: 4 }); R.part(P().rr(28, 27, 18, 6, 2), C.steelD, { d: 2 });
    R.part(P().m(40, 0).c(42, 6, 50, 6, 48, 14).c(46, 20, 32, 20, 31, 13).c(31, 8, 38, 7, 40, 0).z(), '#e88a3a', { d: 3 }); R.fill(P().ell(40, 14, 4, 4), '#f7d47a');
  } else if (o.v === 1) {   // flat fuel tin with a flare strapped on
    const s = R.part(P().rr(6, 24, 50, 72, 6), col, { d: 11 }); R.part(P().rr(16, 14, 16, 12, 3), C.steelD, { d: 4 });
    R.line(P().m(14, 34).l(48, 86).m(48, 34).l(14, 86), OUTLINE, 2, { a: 0.35, clip: s }); R.fill(P().ell(48, 90, 8, 4).ell(12, 30, 5, 5), C.rust, { a: 0.6, clip: s });
    R.part(P().rr(46, 16, 16, 74, 4), '#c44a38', { d: 5, ao: 0.4 }); R.part(P().rr(45, 6, 18, 14, 4), C.bone, { d: 4 }); R.part(P().rect(4, 44, 62, 8), ac, { d: 2, ao: 0.3 }); R.part(P().rect(4, 72, 62, 8), ac, { d: 2, ao: 0.3 });
  } else {
    const s = R.part(P().rr(12, 24, 48, 72, 4), col, { d: 11 }); R.fill(P().rect(12, 36, 48, 7).rect(12, 82, 48, 7), ac, { clip: s });
    mark(R, 'flame', 36, 62, 15, ac); spoon(R, 36, 13, 40);
  }
}};

D.pb_th_decoy = { w: 100, h: 100, v: 2, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#a04a38'), ac = tintOr(o.tint2, C.brass);
  if (o.v === 0) {   // alarm clock wired to a horn
    R.part(P().rr(24, 82, 12, 14, 3), C.steelD, { d: 3 }); R.part(P().rr(58, 82, 12, 14, 3), C.steelD, { d: 3 });
    R.part(P(-0.5, 26, 18).ell(26, 18, 16, 11), ac, { d: 5 }); R.part(P(0.5, 68, 18).ell(68, 18, 16, 11), ac, { d: 5 }); R.part(P().rr(43, 6, 8, 20, 3), C.steelL, { d: 3 });
    R.part(P().circ(47, 56, 36), col, { d: 12 }); R.part(P().circ(47, 56, 26), C.paper, { d: 3, inset: true });
    R.line(P().m(47, 56).l(47, 38).m(47, 56).l(60, 62), C.ink, 2.4); ticks(R, 45, 32, 4, 48, 2, true, 0.8, 2); R.part(P().circ(47, 56, 3.4), C.flare, { d: 0 });
    R.part(P().rr(72, 58, 24, 36, 4), '#3b4344', { d: 5, ao: 0.4 }); ticks(R, 76, 64, 16, 16, 4, true, 0.8, 1.4); R.part(P().circ(84, 87, 3), C.flare, { d: 1 });
  } else {
    R.tube(P().m(50, 90).c(54, 50, 44, 40, 50, 6), C.manila, 5);
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const x = 50 + sx * 4, y = 20 + i * 19; R.part(P(sx * -0.42, x, y).rr(sx < 0 ? x - 34 : x, y - 6.5, 34, 13, 3), i % 2 === (sx > 0 ? 1 : 0) ? shade(col, -0.12) : col, { d: 4, line: false }); }
    const b = P(); for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const x = 50 + sx * 4, y = 20 + i * 19; const s = P(sx * -0.42, x, y); s.rect(sx < 0 ? x - 30 : x + 24, y - 6, 5, 12); R.fill(s, ac); }
  }
}};

D.pb_th_ball = { w: 96, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#b08a55'), ac = tintOr(o.tint2, '#9c3a2c'), cx = 46;
  R.tube(P().m(56, 30).c(60, 12, 74, 6, 84, 14), C.manila, 5); R.part(P().circ(86, 16, 5), C.flare, { d: 2 });
  const s = R.part(P().circ(cx, 60, 37), col, { d: 15 });
  R.line(P().m(18, 34).c(40, 50, 40, 76, 22, 90).m(74, 34).c(58, 52, 60, 78, 74, 86).m(8, 58).q(46, 48, 84, 62), OUTLINE, 1.2, { a: 0.4, clip: s });
  R.part(P().rect(cx - 38, 50, 76, 9), ac, { d: 2, line: false, out: false }); R.part(P().rp([40, 27, 62, 24, 64, 34, 44, 38], 3), ac, { d: 3 });
  // a painted chilli
  R.part(P().m(30, 68).c(40, 62, 54, 66, 64, 82).c(52, 84, 34, 84, 30, 68).z(), '#b8412f', { d: 4 }); R.line(P().m(31, 69).l(24, 63), '#5d7a45', 3);
}};

D.pb_th_flare = { w: 160, h: 44, rot: [-Math.PI / 4, 0], draw(R, W, H, o) {
  const col = tintOr(o.tint, '#c2432f'), ac = tintOr(o.tint2, C.bone), cy = 22;
  R.glow(150, cy, 34, '#ff6a4a', 0.5);
  const s = R.part(P().rr(6, cy - 13, 112, 26, 5), col, { d: 8 }); R.part(P().rr(2, cy - 15, 18, 30, 4), '#3b4344', { d: 6 }); R.fill(P().rect(36, cy - 13, 34, 26), ac, { clip: s });
  R.line(P().m(42, cy - 4).l(64, cy - 4).m(42, cy + 3).l(58, cy + 3), C.ink, 1.4, { a: 0.6 }); R.part(P().rr(112, cy - 10, 20, 20, 2), C.manila, { d: 5 });
  R.part(P().m(130, cy - 9).c(142, cy - 16, 150, cy - 4, 159, cy - 3).c(150, cy + 2, 146, cy + 16, 130, cy + 9).z(), '#ff7b52', { d: 3 }); R.fill(P().ell(137, cy, 7, 5), '#ffe0a0');
}};

// =============================================================================================
// Tools
D.pb_tl_oil = { w: 92, h: 100, draw(R, W, H, o) {   // oil bottle on a rag
  const col = tintOr(o.tint, '#b89a3e'), ac = tintOr(o.tint2, '#8f4a3c');
  R.part(P().rp([4, 72, 28, 60, 60, 66, 88, 58, 90, 82, 66, 97, 34, 92, 10, 97], 7), ac, { d: 7 }); R.line(P().m(14, 82).q(40, 74, 84, 80).m(62, 68).l(74, 92), OUTLINE, 1.3, { a: 0.4 });
  R.tube(P().m(44, 24).l(44, 14).l(66, 5), C.steelL, 5); R.part(P().rr(33, 20, 22, 14, 3), C.gun, { d: 5 });
  const s = R.part(P().rr(20, 32, 48, 56, [12, 12, 5, 5]), col, { d: 11, ao: 0.4 }); R.fill(P().rect(20, 48, 48, 24), C.paper, { clip: s, a: 0.95 }); mark(R, o.mark || 'drop', 44, 60, 9, C.ink);
}};

D.pb_tl_roll = { w: 200, h: 92, v: 2, draw(R, W, H, o) {   // canvas roll with rods and brushes, or with lock picks
  const col = tintOr(o.tint, '#6d6a4c'), ac = tintOr(o.tint2, C.brass);
  R.part(P().rr(172, 6, 24, 80, 10), shade(col, -0.14), { d: 8 });
  const s = R.part(P().rr(4, 10, 176, 74, 5), col, { d: 7 }); stitch(R, P().rr(9, 15, 166, 64, 4), s, 0.5);
  if (o.v === 0) {
    R.part(P().rr(18, 22, 98, 6, 2), C.steelL, { d: 2, ao: 0.4 }); R.part(P().rr(112, 18, 40, 14, 4), ac, { d: 4 }); ticks(R, 114, 18, 36, 14, 7, false, 0.6, 1.4);
    R.part(P().rr(18, 43, 90, 6, 2), C.steelL, { d: 2, ao: 0.4 }); R.part(P().rr(104, 39, 34, 14, 6), C.bone, { d: 4 }); ticks(R, 106, 39, 30, 14, 5, false, 0.35, 1.2);
    R.part(P().rr(18, 61, 84, 14, 5), '#8a5833', { d: 4, ao: 0.4 }); R.part(P().rr(98, 65, 46, 6, 2), C.steelL, { d: 2 });
    R.part(P().rect(46, 11, 13, 72), shade(col, -0.2), { d: 2, ao: 0.4 });
  } else {
    for (let i = 0; i < 6; i++) { const x = 22 + i * 24; const t = P().rr(x, 18, 6, 44, 2); if (i % 3 === 0) t.poly([x + 6, 18, x + 15, 24, x + 6, 27]); else if (i % 3 === 1) t.poly([x + 5, 18, x + 13, 18, x + 13, 23, x + 6, 24]); else t.circ(x + 7, 21, 5.5); R.part(t, i === 5 ? ac : C.steelL, { d: 2 }); }
    R.part(P().rect(5, 54, 174, 29), shade(col, -0.12), { d: 4, ao: 0.4 }); ticks(R, 14, 55, 150, 27, 6, false, 0.5, 1.3);
  }
}};

D.pb_tl_tin = { w: 104, h: 92, v: 2, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4b6a73'), ac = tintOr(o.tint2, C.brass);
  if (o.v === 0) {   // open tin with bore brushes
    R.part(P().rp([14, 6, 92, 6, 96, 40, 10, 40], 6), shade(col, -0.2), { d: 5, inset: true });
    for (let i = 0; i < 3; i++) { const x = 20 + i * 24; R.part(P().rr(x + 5, 30, 7, 34, 2), C.steelL, { d: 2 }); R.part(P().rr(x, 14, 17, 26, 5), [ac, C.bone, C.copper][i], { d: 5 }); ticks(R, x, 16, 17, 22, 5, true, 0.6, 1.3); }
    const s = R.part(P().rr(6, 42, 92, 44, 6), col, { d: 10 }); R.fill(P().rect(6, 54, 92, 16), C.paper, { clip: s }); mark(R, o.mark, 52, 62, 8, C.ink); R.line(P().m(8, 47).l(96, 47), C.bone, 1, { a: 0.35 });
  } else {   // low round tub, lid leaning
    R.part(P().ell(74, 34, 27, 28), shade(col, 0.1), { d: 6 }); R.line(P().ell(74, 34, 20, 21), OUTLINE, 1.2, { a: 0.45 }); mark(R, o.mark || 'gear', 76, 26, 10, ac);
    const s = R.part(P().m(4, 48).e(42, 48, 38, 14, Math.PI, 0, true).l(80, 74).e(42, 74, 38, 14, 0, Math.PI).z(), col, { d: 10 });
    R.part(P().ell(42, 48, 38, 14), shade(col, 0.15), { d: 3 }); R.part(P().ell(42, 49, 31, 10), '#c39a45', { d: 4, inset: true }); R.line(P().m(22, 48).c(34, 40, 46, 56, 62, 47), C.goldL, 1.6, { a: 0.8 });
    R.fill(P().m(4, 60).q(42, 84, 80, 60).l(80, 74).q(42, 98, 4, 74).z(), ac, { a: 0.9, clip: s });
  }
}};

D.pb_tl_case = { w: 204, h: 96, v: 4, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#525e4a'), ac = tintOr(o.tint2, C.steelL);
  if (o.v === 2) {   // doctor's bag of an armourer
    R.tube(P().m(74, 26).q(76, 4, 102, 4).q(128, 4, 130, 26), shade(col, -0.25), 8);
    const s = R.part(P().rp([34, 22, 170, 22, 196, 50, 192, 92, 12, 92, 8, 50], [10, 10, 12, 8, 8, 12]), col, { d: 13 }); R.part(P().rr(32, 17, 140, 13, 5), ac, { d: 4 });
    R.part(P().rr(92, 22, 20, 18, 3), C.brass, { d: 4 }); R.part(P().rp([28, 54, 82, 54, 80, 84, 30, 84], 5), shade(col, 0.06), { d: 4, ao: 0.3 }); R.part(P().rp([122, 54, 176, 54, 174, 84, 124, 84], 5), shade(col, 0.06), { d: 4, ao: 0.3 });
    R.part(P().rr(40, 44, 7, 32, 2), C.steelL, { d: 2 }); R.part(P().rr(56, 40, 9, 34, 3), '#a4472f', { d: 3 }); mark(R, o.mark || 'gear', 149, 69, 11, C.goldL); stitch(R, P().m(20, 88).l(184, 88), s, 0.5); return;
  }
  // open box seen from the front: lid behind, tools standing in it
  R.part(P().rp([14, 4, 190, 4, 196, 40, 8, 40], [6, 6, 2, 2]), shade(col, -0.22), { d: 5, inset: true });
  if (o.v === 0) {
    R.part(P(0.12, 50, 30).rr(26, 20, 60, 9, 3), C.steelL, { d: 3 }); R.part(P(0.12, 50, 30).rr(20, 15, 20, 18, 3), '#8a5833', { d: 4 });
    R.part(P().rr(104, 14, 9, 40, 3), C.steelL, { d: 3 }); R.part(P().rr(100, 10, 17, 24, 4), '#a4472f', { d: 4 }); R.part(P().circ(148, 28, 15).circ(148, 28, 8, true), C.steel, { d: 4 }); R.part(P().rr(172, 14, 11, 38, 4), C.gold, { d: 3 });
  } else if (o.v === 1) {
    coil(R, 24, 66, 26, 9, 6, 4.4, C.brass); coil(R, 74, 106, 26, 7, 6, 3.6, C.steelL); R.part(P().rr(116, 14, 12, 28, 3), C.steelL, { d: 3 }); R.part(P().circ(152, 28, 13).circ(152, 28, 6, true), C.steelL, { d: 4 }); R.part(P().rr(174, 14, 9, 30, 4), C.copper, { d: 3 });
  } else {
    R.part(P(-0.1, 60, 26).rr(24, 24, 74, 9, 4), '#a67a48', { d: 3 }); R.part(P(-0.1, 60, 26).rr(76, 10, 26, 34, 4), C.steelD, { d: 6 }); R.part(P().circ(140, 28, 16), '#8f4a3c', { d: 5 }); R.part(P().circ(140, 28, 6), C.bone, { d: 1 }); R.part(P().rp([164, 12, 186, 16, 184, 44, 162, 44], 3), '#6d7360', { d: 4 });
  }
  const s = R.part(P().rr(5, 40, 194, 52, [2, 2, 7, 7]), col, { d: 11 });
  if (o.v === 3) { grain(R, s, 44, 92, 4, 200); R.part(P().rp([5, 40, 24, 40, 5, 60], 1), C.brass, { d: 2 }); R.part(P().rp([199, 40, 199, 60, 180, 40], 1), C.brass, { d: 2 }); } else R.line(P().m(8, 50).l(196, 50), OUTLINE, 1.3, { a: 0.45, clip: s });
  R.part(P().rr(44, 36, 18, 18, 3), ac, { d: 4 }); R.part(P().rr(142, 36, 18, 18, 3), ac, { d: 4 }); if (o.v !== 3) R.part(P().rr(80, 60, 44, 24, 3), C.paper, { d: 2 });
  mark(R, o.mark || 'gear', 102, o.v === 3 ? 66 : 72, o.v === 3 ? 15 : 10, o.v === 3 ? C.goldL : C.ink);
}};

D.pb_tl_sonic = { w: 104, h: 100, draw(R, W, H, o) {   // ultrasonic bath
  const col = tintOr(o.tint, '#7e8b8c'), ac = tintOr(o.tint2, C.teal);
  R.part(P().rp([10, 26, 94, 26, 100, 90, 4, 90], [5, 5, 7, 7]), col, { d: 12 }); R.part(P().rr(12, 88, 16, 9, 3), '#343a3a', { d: 2 }); R.part(P().rr(76, 88, 16, 9, 3), '#343a3a', { d: 2 });
  R.part(P().ell(52, 26, 44, 13), C.steelL, { d: 4 }); R.part(P().ell(52, 27, 36, 9.5), ac, { d: 4, inset: true });
  coil(R, 30, 58, 21, 6, 5, 3.4, C.brass); R.part(P(-0.5, 70, 18).rr(60, 14, 26, 8, 3), C.steelD, { d: 3 }); R.fill(P().circ(28, 29, 2).circ(48, 32, 2.4).circ(66, 30, 1.8).circ(78, 26, 2), C.bone, { a: 0.8 });
  R.part(P().rr(18, 50, 40, 20, 3), HOLE, { d: 0 }); word(R, o.mark || '08:00', 38, 61, 14, '#8fe0c4', { w: 34 }); R.part(P().circ(78, 60, 11), '#343a3a', { d: 4 }); R.line(P().m(78, 60).l(84, 53), C.bone, 2);
  R.line(P().m(18, 80).l(86, 80), OUTLINE, 1.4, { a: 0.4 });
}};

D.pb_tl_sew = { w: 100, h: 96, draw(R, W, H, o) {   // spool, needle, thread
  const col = tintOr(o.tint, '#8d8a68'), ac = tintOr(o.tint2, '#a67a48');
  R.part(P().rr(10, 78, 56, 14, 5), ac, { d: 5 }); R.part(P().rr(16, 18, 44, 62, 3), col, { d: 11 }); ticks(R, 16, 20, 44, 58, 9, true, 0.45, 1.2); R.part(P().rr(10, 6, 56, 14, 5), ac, { d: 5 }); R.fill(P().ell(38, 11, 7, 2.6), HOLE, { a: 0.7 });
  R.tube(P().m(58, 40).c(80, 44, 60, 70, 78, 74).c(90, 74, 90, 52, 82, 24), col, 3.4);
  R.part(P(0.28, 82, 50).m(79, 10).q(82, 2, 85, 10).l(84.5, 70).l(82, 94).l(79.5, 70).z().rr(80.8, 12, 2.4, 12, 1.2, true), C.steelL, { d: 2 });
}};

D.pb_tl_patch = { w: 104, h: 96, draw(R, W, H, o) {   // stack of cloth patches, one with a stitched edge
  const col = tintOr(o.tint, '#7d7350'), ac = tintOr(o.tint2, '#5d6b6c');
  R.part(P(0.16, 50, 50).rr(16, 16, 78, 68, 4), shade(ac, -0.1), { d: 5 }); R.part(P(-0.06, 50, 50).rr(10, 14, 80, 68, 4), ac, { d: 5, ao: 0.4 });
  const T = () => P(-0.2, 50, 52), s = R.part(T().rr(10, 20, 72, 66, 5), col, { d: 7, ao: 0.4 });
  const w = T(); for (let i = 0; i < 6; i++) w.m(12, 28 + i * 10).l(80, 28 + i * 10).m(18 + i * 11, 22).l(18 + i * 11, 84); R.line(w, OUTLINE, 0.9, { a: 0.28, clip: s });
  R.line(T().rr(17, 27, 58, 52, 3), C.bone, 1.6, { a: 0.75, dash: [6, 4.4], clip: s }); R.part(T().rp([60, 20, 82, 20, 82, 42], 2), shade(col, 0.3), { d: 2 }); if (o.mark) mark(R, o.mark, 47, 55, 14, C.bone, { a: 0.85, rot: -0.2 });
}};

D.pb_tl_glue = { w: 104, h: 96, draw(R, W, H, o) {   // two tubes, resin and hardener
  const a = tintOr(o.tint, '#b9b7a4'), b = tintOr(o.tint2, '#4a6d78');
  for (const [x, c, r, l] of [[30, a, -0.16, 'A'], [68, b, 0.14, 'B']]) {
    const T = () => P(r, x, 50);
    R.part(T().rr(x - 6, 2, 12, 14, 3), l === 'A' ? '#343a3a' : C.flare, { d: 4 }); R.part(T().rp([x - 8, 14, x + 8, 14, x + 19, 26, x + 21, 84, x - 21, 84, x - 19, 26], [2, 2, 5, 2, 2, 5]), c, { d: 9 });
    R.part(T().rr(x - 23, 82, 46, 11, 2), C.steel, { d: 4 }); R.fill(T().rect(x - 19, 40, 38, 24), l === 'A' ? '#a4472f' : C.paper, { a: 0.95 }); word(R, l, x, 52, 24, l === 'A' ? C.bone : C.ink, { rot: r }); R.line(T().m(x - 14, 73).l(x + 12, 73), OUTLINE, 1.2, { a: 0.4 });
  }
}};

D.pb_tl_rivet = { w: 190, h: 92, draw(R, W, H, o) {   // riveting pliers with spare rivets
  const col = tintOr(o.tint, '#a4472f');
  R.part(P().rp([4, 74, 88, 44, 100, 56, 10, 88], [6, 4, 4, 6]), shade(col, -0.18), { d: 6 }); R.part(P().rp([4, 22, 20, 12, 104, 26, 108, 44, 88, 48], [8, 6, 5, 4, 6]), col, { d: 8 });
  R.part(P().rp([84, 22, 138, 22, 146, 30, 146, 52, 136, 60, 88, 60], 6), C.steelD, { d: 10 }); R.part(P().rr(142, 32, 26, 16, 3), C.steelL, { d: 5 }); R.part(P().rr(164, 36, 22, 8, 3), C.steel, { d: 3 }); pin(R, 104, 42, 8, C.steelL);
  for (const [x, y] of [[128, 78], [152, 74], [174, 80]]) { R.part(P().rr(x - 3, y - 12, 6, 14, 1), C.steelL, { d: 1.6 }); R.part(P().ell(x, y + 3, 9, 5), C.steelL, { d: 2.4 }); }
}};

D.pb_tl_tile = { w: 104, h: 98, draw(R, W, H, o) {   // ceramic hexagons
  const col = tintOr(o.tint, '#c9c4b0'), ac = tintOr(o.tint2, '#5d8780');
  const hx = (x, y, r) => { const p = []; for (let i = 0; i < 6; i++) p.push(x + r * Math.cos(i * TAU / 6), y + r * Math.sin(i * TAU / 6)); return p; };
  for (const [x, y, k] of [[26, 28, -0.16], [26, 72, -0.06], [66, 26, 0], [66, 72, 0.02]]) R.part(P().rp(hx(x, y + 3, 25), 3), shade(col, k), { d: 7 });
  R.part(P().rp(hx(48, 50, 25), 3), ac, { d: 7, ao: 0.5 }); mark(R, o.mark || 'shield', 48, 50, 11, C.bone, { a: 0.9 });
  R.part(P(0.3, 88, 50).rp([78, 34, 98, 34, 96, 62, 82, 66], 2), shade(col, -0.1), { d: 5 }); R.line(P().m(60, 14).l(70, 26).l(64, 34), OUTLINE, 1.3, { a: 0.6 });
}};

D.pb_tl_weld = { w: 196, h: 92, draw(R, W, H, o) {   // small torch with its gas bottle
  const col = tintOr(o.tint, '#4e6f7c'), ac = tintOr(o.tint2, C.brass);
  R.glow(186, 24, 22, '#7fc8ff', 0.5); R.tube(P().m(66, 66).c(96, 92, 100, 60, 96, 46), '#8f3d30', 6);
  R.part(P().rr(4, 38, 66, 46, [14, 6, 6, 14]), col, { d: 12 }); R.fill(P().rect(26, 38.6, 11, 45), C.goldL, { a: 0.85 }); R.part(P().rr(68, 52, 16, 18, 3), ac, { d: 4 }); R.part(P().rr(72, 42, 8, 12, 2), C.steelD, { d: 2 });
  R.part(P().rp([84, 30, 132, 18, 138, 34, 90, 50], 6), '#343a3a', { d: 7 }); R.tube(P().m(136, 25).l(156, 18).q(166, 16, 172, 22), ac, 8); R.part(P(0.6, 174, 22).rr(168, 16, 14, 12, 3), C.copper, { d: 3 });
  R.part(P().m(178, 25).l(194, 42).l(174, 33).z(), '#9fdcff', { d: 1 }); pin(R, 112, 32, 6, C.flare); mark(R, o.mark || 'flame', 52, 61, 11, C.bone, { a: 0.9 });
}};

D.pb_tl_wire = { w: 100, h: 92, draw(R, W, H, o) {   // bent wires on a ring
  const col = tintOr(o.tint, C.steelL);
  R.tube(P().circ(24, 24, 17), C.steelD, 6);
  R.tube(P().m(28, 38).l(44, 82).l(56, 78), col, 6); R.tube(P().m(36, 34).l(76, 70).l(88, 62), col, 6); R.tube(P().m(40, 24).l(84, 24).q(94, 26, 90, 36).l(82, 38), shade(col, -0.2), 6);
  R.part(P(0.72, 44, 40).rr(34, 34, 24, 12, 4), '#a4472f', { d: 3 });
}};

D.pb_tl_crow = { w: 206, h: 72, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#3f6277');
  R.tube(P().m(18, 58).c(2, 44, 10, 18, 34, 20).c(56, 22, 60, 44, 80, 46).l(180, 46), col, 15);
  R.part(P().rp([6, 48, 22, 62, 32, 70, 22, 71, 4, 62], 2), C.steelL, { d: 4 }); R.part(P().rp([176, 38, 204, 47, 204, 52, 176, 54], 2), C.steelL, { d: 4 });
  R.part(P().rr(100, 36.5, 54, 19, 5), tintOr(o.tint2, '#343a3a'), { d: 6 }); ticks(R, 104, 37, 46, 18, 6, false, 0.5, 1.5);
}};

D.pb_tl_cutter = { w: 210, h: 92, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#b04a34');
  R.tube(P().m(18, 20).l(76, 26).l(120, 38), col, 11); R.tube(P().m(18, 74).l(76, 66).l(120, 54), col, 11);
  R.part(P(0.1, 26, 20).rr(4, 12, 52, 18, 7), '#343a3a', { d: 6 }); R.part(P(-0.12, 26, 74).rr(4, 64, 52, 18, 7), '#343a3a', { d: 6 });
  R.part(P().rp([112, 30, 146, 28, 150, 64, 112, 62], 5), C.steelD, { d: 8 }); R.part(P().rp([140, 28, 176, 14, 204, 38, 200, 44, 172, 40, 150, 46], [4, 8, 3, 3, 8, 4]), C.steelL, { d: 6 }); R.part(P().rp([140, 64, 176, 78, 204, 54, 200, 48, 172, 52, 150, 46], [4, 8, 3, 3, 8, 4]), C.steel, { d: 6 });
  pin(R, 126, 46, 6, C.steelL); pin(R, 154, 34, 5, C.steelD); pin(R, 154, 58, 5, C.steelD);
}};

D.pb_tl_elec = { w: 92, h: 100, draw(R, W, H, o) {   // electronic lock opener with a cable and a blank card
  const col = tintOr(o.tint, '#4b5a5d'), ac = tintOr(o.tint2, '#8fe0c4');
  R.part(P(0.1, 70, 30).rr(48, 4, 38, 30, 3), C.bone, { d: 4 }); R.fill(P(0.1, 70, 30).rect(48, 9, 38, 7), C.ink); R.tube(P().m(52, 84).c(72, 104, 88, 86, 80, 58), '#8f3d30', 5); R.part(P().rr(73, 46, 14, 18, 3), C.steelL, { d: 4 });
  R.part(P().rr(6, 16, 54, 80, 7), col, { d: 9, ao: 0.4 }); const s = R.part(P().rr(13, 24, 40, 24, 3), HOLE, { d: 0 }); R.line(P().m(15, 40).l(22, 40).l(25, 30).l(30, 44).l(34, 34).l(38, 40).l(51, 40), ac, 1.6, { clip: s });
  const k = P(); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) k.rr(14 + i * 13.5, 56 + j * 11.5, 10, 8, 2); R.part(k, shade(col, 0.35), { d: 2 }); R.part(P().rr(14, 8, 7, 12, 2), C.steelD, { d: 2 });
}};
