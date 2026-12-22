// FOGLINE — item icons of js/data/cat/meds.js: medicine (md_*), food and drink (fd_*).
// Style and rules: docs/CATALOG.md and iconkit.js. The first-aid mark is teal or bone on teal, never red on white.
import { D, P, C, OUTLINE, TAU, shade, tintOr, glint, label, mark, word, crossPts, weaveTex, stitch, ribsTex, stippleTex, grooveTex, crescent, hash } from './iconkit.js';

const PI = Math.PI, HP = PI / 2, GLASS = '#a9c6c0', INKY = '#20292a', RED = '#a8432f';
const TILT = [0, -PI / 4];
const flat = (o) => ({ line: false, out: false, ...o });
/** Upright cylinder (body) and a printed band around it. */
const cyl = (cx, y0, y1, rx, ry) => P().m(cx - rx, y0).e(cx, y0, rx, ry, PI, TAU).l(cx + rx, y1).e(cx, y1, rx, ry, 0, PI).z();
const band = (cx, y0, y1, rx, ry) => P().m(cx - rx, y0).e(cx, y0, rx, ry, PI, 0, true).l(cx + rx, y1).e(cx, y1, rx, ry, 0, PI).z();
const cross = (R, x, y, L, col, o) => R.part(P(o && o.rot || 0, x, y).rp(crossPts(x, y, L, L * 0.36), L * 0.03), col || C.medteal, { d: L * 0.09, hw: 0.8, line: false, out: false, ...o });
/** The mark of the item, or the medical cross. */
const med = (R, o, x, y, r, col, q) => (o.mark ? mark(R, o.mark, x, y, r, col || C.medteal, q) : cross(R, x, y, r * 1.8, col, q));
/** A round badge with the mark on it. */
function badge(R, o, x, y, r, ground, col, q) {
  R.part(P().circ(x, y, r), ground || C.bone, { d: r * 0.16, hw: 0.9, ao: 0.25, out: false });
  med(R, o, x, y, r * 0.66, col, q);
}
const byV = (...f) => (R, W, H, o) => f[o.v | 0](R, o, W, H);

// ===== medicine ===============================================================================
D.md_wrap = { w: 100, h: 92, v: 4, draw: byV(
  (R, o) => { // vacuum-packed pressure dressing
    const col = tintOr(o.tint, C.olive), b2 = tintOr(o.tint2, C.bone), T = () => P(-0.14, 50, 46);
    const b = R.part(T().rp([5, 14, 40, 11, 95, 14, 97, 46, 95, 80, 50, 83, 5, 80, 3, 48], 5), col, { d: 8 });
    R.line(T().m(13, 13).l(12, 81).m(88, 13).l(89, 81), OUTLINE, 1, { a: 0.4, clip: b });
    R.line(T().m(4, 24).l(12, 25).m(4, 36).l(12, 37).m(4, 48).l(12, 49).m(4, 60).l(12, 61).m(4, 71).l(12, 72).m(89, 24).l(96, 24).m(89, 36).l(97, 36).m(89, 48).l(97, 48).m(89, 60).l(97, 60).m(89, 71).l(96, 71), shade(col, 0.35), 0.8, { a: 0.6, clip: b });
    R.part(T().rr(18, 18, 64, 58, 12), shade(col, 0.07), flat({ d: 10, hw: 1.3 }));
    R.line(T().m(22, 30).l(30, 24).m(70, 72).l(79, 62).m(24, 66).l(30, 73).m(72, 22).l(78, 30), shade(col, -0.5), 1, { a: 0.6 });
    const l = R.part(T().rr(26, 27, 48, 36, 3), C.bone, { d: 3, hw: 0.9, ao: 0.3, out: false });
    R.fill(T().rect(26, 53, 48, 10), b2, { clip: l });
    med(R, o, 50, 40, 11, C.medteal, { rot: -0.14 });
  },
  (R, o) => { // elastic roll seen from its end, with two clips
    const col = tintOr(o.tint, '#c9a883');
    R.part(P().rp([40, 66, 92, 62, 98, 66, 97, 88, 40, 90], 2), shade(col, -0.06), { d: 5, tex: weaveTex });
    R.part(P().m(58, 6).l(40, 4).e(40, 47, 37, 43, -HP, HP, true).l(58, 90).e(58, 47, 36, 43, HP, -HP, true).z(), shade(col, -0.12), { d: 7, tex: weaveTex });
    const f = R.part(P().ell(40, 47, 36, 43), col, { d: 6 });
    R.line(P().ell(40, 47, 29, 35).ell(40, 47, 22.5, 27.5).ell(40, 47, 16, 20).ell(40, 47, 10, 12.6), shade(col, -0.5), 1.2, { a: 0.6, clip: f });
    R.fill(P().ell(40, 47, 4, 5.4), '#33362f', { a: 0.85 });
    if (o.tint2) R.line(P().m(44, 77).l(98, 76), o.tint2, 5, { u: true, cap: 'butt' });
    for (const x of [72, 85]) R.part(P(-0.1, x, 72).rr(x - 5, 64, 9, 17, 3), C.steelL, { d: 2, hw: 0.8, ao: 0.35, out: false });
  },
  (R, o) => { // folded cloth with a knot
    const col = tintOr(o.tint, '#d8cfb6'), b2 = tintOr(o.tint2, C.medteal);
    R.part(P().rp([50, 4, 99, 74, 90, 82, 10, 82, 1, 74], [6, 5, 5, 5, 5]), col, { d: 10, tex: weaveTex });
    R.part(P().rp([50, 24, 90, 82, 10, 82], [4, 4, 4]), shade(col, -0.1), { d: 7, hw: 1.2, tex: weaveTex, out: false });
    R.part(P().rp([50, 46, 76, 84, 24, 84], [4, 4, 4]), shade(col, 0.06), { d: 5, hw: 1.2, out: false });
    R.line(P().m(50, 9).l(95, 73).m(50, 9).l(5, 73), b2, 1.6, { a: 0.75, dash: [5, 3] });
    med(R, o, 50, 72, 9, b2);
  },
  (R, o) => { // stack of pads in a torn paper wrapper
    const col = tintOr(o.tint, '#e2dccb'), b2 = tintOr(o.tint2, C.teal);
    const T = () => P(-0.2, 50, 46);
    const w = R.part(T().rp([8, 30, 92, 30, 92, 88, 8, 88], 3), b2, { d: 6 });
    R.line(T().m(8, 80).l(92, 80), OUTLINE, 0.9, { a: 0.4, clip: w });
    for (let i = 0; i < 3; i++) R.part(T().rr(20 + i * 2, 24 - i * 9, 60, 46, 4), shade(col, -0.1 + i * 0.05), { d: 4, tex: weaveTex, ao: 0.2 });
    R.part(T().rp([8, 52, 24, 47, 38, 54, 54, 48, 72, 55, 92, 49, 92, 88, 8, 88], 1), shade(b2, 0.12), { d: 6 });
    med(R, o, 53, 69, 11, C.bone, { rot: -0.2 });
  }) };

D.md_tq = { w: 100, h: 92, v: 4, draw: byV(
  (R, o) => { // strap loop laid flat, plate and windlass
    const col = tintOr(o.tint, '#30393a'), b2 = tintOr(o.tint2, C.steelL);
    R.part(P(0.12, 76, 74).rp([66, 56, 84, 56, 84, 90, 75, 96, 66, 90], 2), shade(col, -0.05), { d: 4 });
    R.part(P().rr(3, 3, 88, 62, 27).rr(19, 18, 56, 31, 13, true), col, { d: 6, hw: 1.7 });
    R.line(P().rr(11, 10.5, 72, 46.5, 20), shade(col, 0.5), 1, { a: 0.55, dash: [4, 3] });
    R.part(P().rr(17, 42, 56, 32, 5), shade(b2, -0.42), { d: 5, hw: 1.4, ao: 0.4 });
    R.part(P().rr(56, 46, 12, 24, 2), C.bone, { d: 2, hw: 0.9, out: false }); med(R, o, 62, 58, 5);
    R.tube(P().m(12, 84).l(64, 32), b2, 11); R.part(P().circ(38, 58, 7), C.gunD, { d: 3, hw: 1.1, ao: 0.3 });
  },
  (R, o) => { // coil of rubber tube with a clamp
    const col = tintOr(o.tint, '#b98a4a'), b2 = tintOr(o.tint2, C.steel);
    R.tube(P().m(96, 84).c(70, 90, 40, 88, 20, 70), col, 9.5);
    for (const [y, r] of [[40, 38], [47, 34], [36, 28]]) R.tube(P().ell(48, y, r, r * 0.82), col, 9.5);
    R.tube(P().m(74, 20).c(84, 10, 90, 8, 96, 6), col, 9.5);
    R.part(P(-0.5, 62, 66).rr(48, 57, 34, 18, 4), b2, { d: 4, hw: 1.2, ao: 0.4 });
    R.part(P(-0.5, 62, 66).rr(54, 62, 22, 7, 3), C.gunD, flat({ d: 2, hw: 0.8, inset: true }));
  },
  (R, o) => { // loop with a ratchet buckle
    const col = tintOr(o.tint, '#c0672e'), b2 = tintOr(o.tint2, C.steel);
    R.part(P().ell(50, 54, 47, 36).ell(50, 54, 36, 25, true), col, { d: 6, hw: 1.6 });
    R.line(P().ell(50, 54, 41.5, 30.5), shade(col, -0.45), 1, { a: 0.6, dash: [4, 3] });
    R.part(P().rr(24, 4, 52, 34, 5), b2, { d: 6, ao: 0.4 });
    const t = P(); for (let x = 30; x < 68; x += 7) t.poly([x, 32, x + 6, 32, x + 6, 25]);
    R.fill(t, C.gunD, { a: 0.8 });
    R.part(P(-0.32, 60, 16).rr(28, 8, 66, 13, 5), C.gun, { d: 4, hw: 1.2, ao: 0.4 });
    R.part(P(-0.32, 60, 16).rr(76, 7, 18, 15, 6), col, { d: 3, hw: 1 });
    R.part(P().circ(37, 21, 5), C.steelL, { d: 1.6, hw: 0.8, out: false });
  },
  (R, o) => { // leather belt twisted tight with a spanner
    const col = tintOr(o.tint, C.leather), b2 = tintOr(o.tint2, C.steel);
    R.part(crescent(50, 30, 46, 22, 30), shade(col, -0.45), { d: 0, hw: 1, hl: 0.5 });
    const b = R.part(band(50, 30, 60, 46, 22), col, { d: 8, hw: 1.6 });
    R.line(P().m(5, 36).e(50, 35, 45, 21.5, PI, 0, true).m(5, 57).e(50, 56, 45, 21.5, PI, 0, true), shade(col, 0.55), 1, { a: 0.55, dash: [3.5, 2.6], clip: b });
    R.fill(P().circ(13, 60, 2.4).circ(22, 67, 2.4).circ(32, 71.5, 2.4), C.ink, { a: 0.8 });
    R.part(P().rr(68, 38, 24, 36, 4).rr(74, 44, 12, 24, 2, true), C.brass, { d: 3, hw: 1.3, ao: 0.4 });
    const T = () => P(-0.72, 48, 48);
    R.part(T().rr(6, 43, 84, 10, 3), b2, { d: 4, hw: 1.3, ao: 0.45 });
    R.part(T().rp([84, 38, 96, 35, 104, 39, 95, 44, 95, 52, 104, 57, 96, 61, 84, 58], [4, 4, 1, 2, 2, 1, 4, 4]), b2, { d: 4, hw: 1.3 }); R.part(T().circ(4, 48, 9).circ(4, 48, 4.4, true), b2, { d: 3, hw: 1.2 });
  }) };

D.md_tin = { w: 100, h: 82, v: 3, draw: byV(
  (R, o) => { // flat hinged tin, seen from above
    const col = tintOr(o.tint, '#d9d2bc'), b2 = tintOr(o.tint2, C.medteal);
    R.part(P().rr(3, 16, 94, 63, 12), shade(col, -0.2), { d: 8 });
    const lid = R.part(P().rr(3, 5, 94, 62, 12), col, { d: 7, hw: 1.6 });
    R.line(P().rr(9, 11, 82, 50, 8), shade(col, -0.4), 1, { a: 0.55, clip: lid });
    R.fill(P().rect(3, 27, 94, 18), b2, { clip: lid });
    R.part(P().circ(50, 36, 19), C.bone, { d: 3, hw: 1, ao: 0.25, out: false });
    med(R, o, 50, 36, 12.5);
    R.part(P().rr(42, 66, 16, 9, 2), C.steel, { d: 2, hw: 0.8, ao: 0.3, out: false });
    R.fill(P().ell(86, 58, 3.4, 1.4).ell(14, 14, 3, 1.2).ell(81, 63, 1.8, 1), C.rust, { a: 0.65 });
  },
  (R, o) => { // wooden medicine chest with drawers
    const col = tintOr(o.tint, '#8a5a36'), b2 = tintOr(o.tint2, C.bone);
    R.tube(P().m(36, 12).l(36, 3).l(64, 3).l(64, 12), C.brass, 5, { cap: 'butt' });
    const b = R.part(P().rr(4, 10, 92, 70, 4), col, { d: 7 });
    R.line(P().m(6, 20).q(40, 17, 94, 21).m(6, 73).q(50, 76, 94, 72), shade(col, -0.45), 0.9, { a: 0.5, clip: b });
    R.part(P().rr(10, 24, 50, 48, 2), shade(col, 0.1), { d: 4, hw: 1.1, out: false });
    R.part(P().rr(64, 24, 26, 22, 2).rr(64, 50, 26, 22, 2), shade(col, 0.1), { d: 3, hw: 1, out: false });
    R.part(P().circ(77, 35, 3.6).circ(77, 61, 3.6), C.brass, { d: 1.4, hw: 0.8, out: false });
    badge(R, o, 35, 48, 18, b2);
  },
  (R, o) => { // plastic box with rounded clips, upright
    const col = tintOr(o.tint, '#c86a32'), b2 = tintOr(o.tint2, C.bone);
    const b = R.part(P().rr(5, 6, 90, 72, 13), col, { d: 8 });
    R.line(P().m(5, 24).l(95, 24), OUTLINE, 1.5, { a: 0.6, clip: b });
    R.part(P().rr(16, 14, 16, 20, 4).rr(68, 14, 16, 20, 4), shade(col, -0.4), { d: 3, hw: 1, ao: 0.35, out: false });
    R.part(P().rr(22, 40, 56, 30, 4), b2, { d: 3, hw: 1, ao: 0.25, out: false });
    med(R, o, 50, 55, 11.5);
  }) };

D.md_kit = { w: 146, h: 74, v: 3, draw: byV(
  (R, o) => { // zipped hard shell
    const col = tintOr(o.tint, '#3f5852'), b2 = tintOr(o.tint2, C.bone);
    R.tube(P().m(56, 8).q(73, -3, 90, 8), C.rubber, 6);
    const b = R.part(P().rr(2, 6, 142, 66, 16), col, { d: 9 });
    R.line(P().rr(9, 13, 128, 52, 11), OUTLINE, 2, { a: 0.55, clip: b });
    R.line(P().rr(9, 13, 128, 52, 11), C.steelL, 0.8, { a: 0.4, dash: [2.4, 2.4] });
    R.fill(P().poly([88, 6, 112, 6, 92, 72, 68, 72]), b2, { a: 0.92, clip: b });
    badge(R, o, 38, 39, 19);
    R.part(P().rr(118, 12, 6, 17, 3), C.steelL, { d: 2, hw: 0.8, ao: 0.4 });
    R.line(P().m(108, 48).l(126, 48).m(108, 54).l(120, 54), b2, 1.4, { a: 0.7 });
  },
  (R, o) => { // roll-top fabric case with two straps
    const col = tintOr(o.tint, C.coyote), b2 = tintOr(o.tint2, C.bone);
    const b = R.part(P().rp([6, 14, 140, 14, 144, 40, 140, 72, 6, 72, 2, 40], 8), col, { d: 9 });
    R.part(P().rp([6, 5, 140, 5, 143, 24, 138, 34, 8, 34, 3, 24], 7), shade(col, -0.08), { d: 7, ao: 0.35 });
    stitch(R, P().m(12, 30).l(134, 30), b, 0.5);
    for (const x of [22, 108]) { R.part(P().rr(x, 3, 14, 48, 2), shade(col, -0.38), { d: 3, hw: 1, ao: 0.35 }); R.part(P().rr(x - 2, 42, 18, 14, 3), C.poly, { d: 3, hw: 1 }); }
    R.part(P().rr(50, 38, 46, 28, 3), b2, { d: 3, hw: 1, ao: 0.3, out: false });
    med(R, o, 73, 52, 11);
  },
  (R, o) => { // riveted aluminium box
    const col = tintOr(o.tint, C.steel), b2 = tintOr(o.tint2, C.medteal);
    R.tube(P().m(54, 12).l(54, 3).l(92, 3).l(92, 12), C.gunD, 5.5, { cap: 'butt' });
    const b = R.part(P().rr(2, 10, 142, 62, 5), col, { d: 8 });
    R.line(P().m(2, 28).l(144, 28), OUTLINE, 1.5, { a: 0.6, clip: b });
    R.fill(P().rect(2, 50, 142, 9), b2, { clip: b });
    R.part(P().rr(24, 20, 13, 18, 2).rr(109, 20, 13, 18, 2), C.steelL, { d: 2.5, hw: 0.9, ao: 0.35, out: false });
    R.fill(P().circ(8, 16, 1.6).circ(138, 16, 1.6).circ(8, 66, 1.6).circ(138, 66, 1.6), C.gunD, { a: 0.8 });
    badge(R, o, 73, 48, 18);
  }) };

D.md_case = { w: 112, h: 100, v: 2, draw: byV(
  (R, o) => { // rugged ribbed case
    const col = tintOr(o.tint, '#c4622c'), b2 = tintOr(o.tint2, C.bone);
    R.tube(P().m(38, 18).l(38, 6).l(74, 6).l(74, 18), C.rubber, 8, { cap: 'butt' });
    const b = R.part(P().rr(3, 16, 106, 80, 9), col, { d: 10 });
    R.part(P().rr(10, 16, 9, 80, 2).rr(93, 16, 9, 80, 2), shade(col, -0.08), { d: 3, hw: 1.1, out: false });
    R.line(P().m(3, 38).l(109, 38), OUTLINE, 1.7, { a: 0.6, clip: b });
    R.line(P().m(4, 40).l(108, 40), shade(col, 0.5), 0.9, { a: 0.5, clip: b });
    R.part(P().rr(25, 29, 15, 22, 3).rr(72, 29, 15, 22, 3), C.poly, { d: 3, hw: 1.1, ao: 0.35, out: false });
    badge(R, o, 56, 67, 22, b2);
    R.part(P().rr(6, 93, 18, 7, 2).rr(88, 93, 18, 7, 2), C.rubber, { d: 2, hw: 0.9 });
  },
  (R, o) => { // open box, lid up, full of supplies
    const col = tintOr(o.tint, '#4f7f77'), b2 = tintOr(o.tint2, C.bone);
    const l = R.part(P().rr(8, 2, 96, 46, 6), shade(col, -0.12), { d: 7 });
    R.part(P().rr(15, 8, 82, 36, 3), shade(col, -0.42), flat({ d: 5, hw: 0.9, inset: true }));
    R.line(P().m(28, 14).l(52, 14).m(28, 19).l(46, 19), C.bone, 1.2, { a: 0.6, clip: l });
    med(R, o, 78, 21, 9, C.bone);
    R.part(P().rr(14, 30, 18, 34, 3), C.amber, { d: 4, hw: 1 }); R.part(P().rr(15, 23, 16, 9, 2), C.bone, { d: 2, hw: 0.9 });
    R.part(P().rr(34, 33, 24, 30, 9), '#dcd4c0', { d: 5, hw: 1.2, tex: weaveTex }); R.fill(P().ell(46, 39, 4, 3), '#4b4a42');
    R.part(P().rr(61, 26, 13, 38, 3), C.teal, { d: 3, hw: 1 });
    R.part(P().rr(76, 34, 22, 30, 2), RED, { d: 4, hw: 1 }); R.fill(P().rect(76, 40, 22, 6), C.bone, { a: 0.8 });
    R.part(P().rp([3, 52, 109, 52, 105, 98, 7, 98], [3, 3, 7, 7]), col, { d: 9, ao: 0.4 });
    R.part(P().rr(22, 60, 68, 28, 3), b2, { d: 3, hw: 1, ao: 0.25, out: false });
    cross(R, 56, 74, 22);
  }) };

D.md_pouch = { w: 88, h: 96, v: 3, draw: byV(
  (R, o) => { // belt pouch, flap and buckle
    const col = tintOr(o.tint, C.olive), b2 = tintOr(o.tint2, C.bone);
    R.part(P().rr(18, 1, 11, 16, 2).rr(59, 1, 11, 16, 2), shade(col, -0.3), { d: 2.5, hw: 1 });
    const b = R.part(P().rp([6, 10, 82, 10, 86, 52, 80, 94, 8, 94, 2, 52], 9), col, { d: 9 });
    R.part(P().rp([4, 8, 84, 8, 86, 38, 74, 54, 14, 54, 2, 38], 7), shade(col, 0.05), { d: 7, ao: 0.4 });
    stitch(R, P().m(8, 36).l(17, 49).l(71, 49).l(80, 36), b, 0.5);
    R.part(P().rr(36, 40, 16, 32, 2), shade(col, -0.35), { d: 3, hw: 1, ao: 0.35, out: false });
    R.part(P().rr(33, 58, 22, 13, 3), C.poly, { d: 3, hw: 1, out: false });
    badge(R, o, 44, 27, 15.5, b2);
    R.line(P().m(12, 82).l(76, 82), shade(col, -0.5), 1, { a: 0.5, clip: b });
  },
  (R, o) => { // round-cornered zip pouch
    const col = tintOr(o.tint, '#446a83'), b2 = tintOr(o.tint2, C.bone);
    R.tube(P().m(74, 18).c(90, 6, 92, 34, 80, 34), shade(col, -0.3), 5);
    const b = R.part(P().rr(3, 12, 78, 80, 14), col, { d: 9 });
    R.line(P().m(3, 30).l(81, 30), OUTLINE, 2.4, { a: 0.6, clip: b });
    R.line(P().m(5, 30).l(79, 30), C.steelL, 1, { a: 0.55, dash: [2.4, 2.4] });
    R.part(P().rr(14, 27, 7, 18, 3), C.steelL, { d: 2, hw: 0.9, ao: 0.35, out: false });
    R.part(P().rp([14, 46, 72, 46, 72, 84, 14, 84], 6), shade(col, 0.08), { d: 4, hw: 1.1, out: false });
    R.part(P().rr(24, 49, 38, 30, 3), b2, { d: 2.5, hw: 1, ao: 0.25, out: false });
    med(R, o, 43, 64, 12);
  },
  (R, o) => { // hand-sewn drawstring bag
    const col = tintOr(o.tint, '#9a8a66'), b2 = tintOr(o.tint2, C.medteal);
    R.part(P().sm([26, 4, 62, 4, 74, 16, 58, 28, 30, 28, 14, 16]), shade(col, -0.08), { d: 6 });
    R.part(P().sm([30, 24, 58, 24, 86, 50, 86, 90, 44, 98, 2, 90, 2, 50]), col, { d: 11, tex: weaveTex });
    R.line(P().m(36, 32).l(28, 46).m(44, 32).l(44, 44).m(52, 32).l(60, 46), shade(col, -0.5), 1.2, { a: 0.6 });
    R.tube(P().m(27, 27).q(44, 32, 61, 27), b2, 5); R.tube(P().m(58, 28).l(74, 42).m(58, 28).l(66, 48), b2, 3.4);
    R.part(P(-0.08, 44, 66).rr(26, 49, 36, 34, 2), C.bone, { d: 3, hw: 1, ao: 0.25, out: false });
    R.line(P(-0.08, 44, 66).rr(28.5, 51.5, 31, 29, 1), shade(col, -0.5), 1, { a: 0.7, dash: [3, 2.4] });
    med(R, o, 44, 66, 11, b2, { rot: -0.08 });
  }) };

D.md_pack = { w: 110, h: 100, v: 2, draw: byV(
  (R, o) => { // shoulder bag of the rescue crews
    const col = tintOr(o.tint, '#bf5f2d'), b2 = tintOr(o.tint2, '#d8d3bd');
    R.tube(P().m(12, 40).c(14, -6, 96, -6, 98, 40), shade(col, -0.55), 7);
    R.part(P().rr(1, 42, 20, 46, 6), shade(col, -0.14), { d: 5 }); R.part(P().rr(89, 42, 20, 46, 6), shade(col, -0.14), { d: 5 });
    const b = R.part(P().rr(10, 26, 90, 70, 9), col, { d: 10 });
    R.part(P().rp([10, 24, 100, 24, 100, 46, 94, 54, 16, 54, 10, 46], 6), shade(col, 0.05), { d: 6, ao: 0.4 });
    R.fill(P().rect(10, 82, 90, 7), b2, { a: 0.9, clip: b });
    R.part(P().rr(26, 22, 9, 46, 2).rr(75, 22, 9, 46, 2), shade(col, -0.45), { d: 2.5, hw: 1, ao: 0.35, out: false });
    R.part(P().rr(23, 56, 15, 12, 3).rr(72, 56, 15, 12, 3), C.poly, { d: 2.5, hw: 1, out: false });
    badge(R, o, 55, 55, 18.5);
    stitch(R, P().m(16, 49).l(94, 49), b, 0.5);
  },
  (R, o) => { // leather doctor's bag
    const col = tintOr(o.tint, C.leather), b2 = tintOr(o.tint2, C.brass);
    R.tube(P().m(36, 26).c(34, 2, 76, 2, 74, 26), shade(col, -0.35), 7.5);
    const b = R.part(P().rp([22, 24, 88, 24, 106, 52, 108, 96, 2, 96, 4, 52], [5, 5, 14, 9, 9, 14]), col, { d: 12 });
    R.line(P().m(22, 30).q(12, 52, 14, 95).m(88, 30).q(98, 52, 96, 95), shade(col, -0.55), 1.4, { a: 0.7, clip: b });
    R.fill(P().rr(3, 86, 104, 10, 3), shade(col, -0.4), { a: 0.7, clip: b });
    R.part(P().rr(18, 20, 74, 10, 4), b2, { d: 3.5, hw: 1.2 });
    R.part(P().rr(45, 22, 20, 18, 3), b2, { d: 3, hw: 1.1, ao: 0.4 });
    R.fill(P().circ(55, 32, 2.6).rect(54, 32, 2, 5), C.ink, { a: 0.85 });
    badge(R, o, 55, 62, 14);
    glint(R, P().sm([20, 40, 28, 36, 24, 58, 17, 70]), 0.14, b);
  }) };

// ----- instruments
function scalpel(R, T, x, y, L) { // blade up
  R.part(T().rr(x - 2.4, y + 15, 4.8, L - 15, 1.6), C.steel, { d: 1.6, hw: 0.9, ao: 0.4 });
  R.part(T().rp([x - 2.4, y + 17, x - 2.4, y + 5, x + 2.6, y, x + 2.6, y + 17], [0, 2, 1, 0]), C.steelL, { d: 1, hw: 0.9, ao: 0.3 });
}
function scissors(R, T, x, y, L) {
  for (const s of [-1, 1]) R.part(T().rp([x + s * 0.4, y, x + s * 3, y + L * 0.5, x - s * 3, y + L * 0.72, x - s * 5.4, y + L * 0.72, x - s * 1.8, y + L * 0.42], 0.8), C.steelL, { d: 1.2, hw: 0.8, ao: 0.35 });
  const r = T(); for (const s of [-1, 1]) r.ell(x + s * 6, y + L * 0.84, 5.4, 7).ell(x + s * 6, y + L * 0.84, 2.8, 4.2, true);
  R.part(r, C.steel, { d: 1.4, hw: 0.8, ao: 0.35 });
}
function forceps(R, T, x, y, L) {
  R.part(T().rp([x - 1, y, x + 5, y + L * 0.6, x + 1.6, y + L, x - 1.6, y + L, x - 5, y + L * 0.6], [1, 5, 1.5, 1.5, 5]).rp([x, y + 9, x + 2.4, y + L * 0.6, x, y + L * 0.86, x - 2.4, y + L * 0.6], 2, true), C.steelL, { d: 1.4, hw: 0.9, ao: 0.35 });
}
D.md_surg = { w: 150, h: 74, v: 2, draw: byV(
  (R, o) => { // instrument roll, spread out
    const col = tintOr(o.tint, '#4d6b63'), b2 = tintOr(o.tint2, C.bone), T = () => P();
    R.part(P().rr(2, 5, 128, 64, 4), col, { d: 6, tex: weaveTex });
    R.part(P().rr(118, 2, 24, 70, 11), shade(col, -0.1), { d: 7 });
    R.line(P().ell(130, 9, 6, 4).ell(130, 9, 2.4, 1.6), shade(col, -0.6), 1, { a: 0.7 });
    scalpel(R, T, 40, 10, 50); scalpel(R, T, 53, 13, 47); forceps(R, T, 69, 9, 50); scissors(R, T, 90, 9, 54);
    const p = R.part(P().rp([2, 40, 110, 40, 110, 69, 2, 69], [1, 1, 2, 4]), shade(col, 0.07), { d: 4, hw: 1.2, ao: 0.35 });
    R.line(P().m(32, 40).l(32, 69).m(46, 40).l(46, 69).m(60, 40).l(60, 69).m(78, 40).l(78, 69), shade(col, -0.5), 1, { a: 0.7, dash: [3, 2], clip: p });
    R.part(P().rr(7, 12, 20, 22, 2), b2, { d: 2, hw: 0.9, out: false }); med(R, o, 17, 23, 7.5);
    R.tube(P().m(142, 34).c(150, 38, 148, 52, 143, 60), b2, 3);
  },
  (R, o) => { // open hard case with foam
    const col = tintOr(o.tint, '#39424a'), b2 = tintOr(o.tint2, '#5d8780');
    const T = (a, x, y) => () => P(a, x, y);
    const b = R.part(P().rr(2, 4, 146, 68, 8), col, { d: 8 });
    R.part(P().rr(9, 10, 132, 55, 4), shade(b2, -0.3), flat({ d: 5, hw: 1, inset: true }));
    R.part(P().rr(13, 14, 34, 47, 3), C.bone, { d: 3, hw: 1, ao: 0.3, out: false });
    med(R, o, 30, 34, 13); R.line(P().m(20, 53).l(40, 53), INKY, 1.2, { a: 0.5 });
    scissors(R, T(1.2, 82, 38), 82, 6, 58);
    scalpel(R, T(HP, 82, 38), 66, -6, 48); forceps(R, T(HP, 92, 38), 114, -8, 54);
    R.part(P().rr(118, 16, 9, 26, 4), C.glass, { d: 2, hw: 1, ao: 0.35 }); R.part(P().rr(130, 16, 9, 26, 4), C.amber, { d: 2, hw: 1, ao: 0.35 });
    R.part(P().rr(40, 66, 15, 8, 2).rr(95, 66, 15, 8, 2), C.steel, { d: 2, hw: 0.9 });
  }) };
D.md_suture = { w: 100, h: 92, v: 2, draw: byV(
  (R, o) => { // skin stapler
    const col = tintOr(o.tint, '#d5d2c2'), b2 = tintOr(o.tint2, C.medteal);
    R.part(P().rp([44, 44, 70, 40, 60, 88, 40, 88], [5, 5, 6, 6]), b2, { d: 6 });
    R.part(P().rp([2, 26, 12, 10, 64, 8, 96, 22, 97, 38, 78, 48, 12, 46, 2, 40], [5, 8, 12, 8, 6, 10, 5, 3]), col, { d: 9 });
    R.part(P().rp([73, 42, 92, 38, 90, 74, 80, 82], [4, 5, 7, 4]), shade(col, -0.12), { d: 5, ao: 0.35 });
    R.part(P().rp([1, 26, 9, 20, 9, 46, 1, 42], 2), C.steelL, { d: 2.5, hw: 1 });
    R.part(P().rr(24, 18, 34, 15, 4), '#3a4a48', flat({ d: 2, hw: 0.9, inset: true }));
    const t = P(); for (let x = 27; x < 55; x += 5) t.m(x, 30).l(x, 22).l(x + 3, 22).l(x + 3, 30);
    R.line(t, C.steelL, 1.1); med(R, o, 76, 27, 7, b2);
  },
  (R, o) => { // foil pack with a curved needle and thread
    const col = tintOr(o.tint, '#9fb3ad'), b2 = tintOr(o.tint2, '#3d6f8c'), T = () => P(0.13, 50, 46);
    const b = R.part(T().rr(8, 6, 74, 80, 3), col, { d: 6 });
    R.line(T().m(8, 16).l(82, 16).m(8, 77).l(82, 77), OUTLINE, 1, { a: 0.45, clip: b });
    R.part(T().rr(16, 22, 58, 22, 2), C.bone, { d: 2, hw: 0.9, out: false }); med(R, o, 30, 31, 8);
    R.line(T().m(42, 29).l(68, 29).m(42, 36).l(60, 36), INKY, 1.4, { a: 0.55 });
    R.line(P().m(88, 50).c(90, 30, 44, 44, 36, 58).c(28, 74, 64, 80, 70, 66).c(74, 54, 50, 50, 52, 64), OUTLINE, 5, { u: true, a: 0.5 });
    R.line(P().m(88, 50).c(90, 30, 44, 44, 36, 58).c(28, 74, 64, 80, 70, 66).c(74, 54, 50, 50, 52, 64), b2, 2.6, { u: true });
    R.tube(P().m(88, 50).c(104, 70, 86, 92, 62, 88), C.steelL, 4.6);
    R.part(P().rr(83, 45, 10, 7, 2), C.steel, { d: 1.5, hw: 0.8 });
  }) };

D.md_splint = { w: 96, h: 92, v: 3, draw: byV(
  (R, o) => { // rolled foam splint
    const col = tintOr(o.tint, '#c8702f'), b2 = tintOr(o.tint2, '#4a6d85');
    R.part(cyl(48, 24, 72, 44, 18), col, { d: 11 });
    R.part(P().rp([60, 38, 74, 33, 74, 88, 60, 91], 1), shade(col, -0.18), { d: 3, hw: 1, out: false });
    const f = R.part(P().ell(48, 24, 44, 18), shade(b2, -0.2), { d: 3 });
    R.line(P().ell(48, 24, 35, 14).ell(48, 24, 25, 9.8).ell(48, 24, 15, 5.8), col, 4.6, { u: true, clip: f });
    R.line(P().ell(48, 24, 38, 15.4).ell(48, 24, 28, 11).ell(48, 24, 18, 7), OUTLINE, 0.8, { a: 0.55, clip: f });
    R.fill(P().ell(48, 24, 7, 2.8), C.ink, { a: 0.75 });
    R.part(P().rr(14, 50, 34, 26, 3), C.bone, { d: 2.5, hw: 1, ao: 0.25, out: false }); med(R, o, 31, 63, 9);
  },
  (R, o) => { // three slats tied with cloth
    const col = tintOr(o.tint, '#a08058'), b2 = tintOr(o.tint2, C.bone);
    for (const [x, y, a, k] of [[20, 5, -0.1, -0.14], [58, 3, 0.1, -0.05], [38, 1, 0, 0.06]]) {
      const s = R.part(P(a, x + 9, 46).rp([x, y + 3, x + 12, y, x + 20, y + 5, x + 20, y + 84, x + 3, y + 88], [4, 3, 3, 5, 3]), shade(col, k), { d: 5 });
      R.line(P(a, x + 9, 46).m(x + 7, y + 8).q(x + 9, 44, x + 6, y + 80).m(x + 14, y + 12).q(x + 12, 40, x + 15, y + 74), shade(col, -0.5), 0.9, { a: 0.5, clip: s });
    }
    for (const y of [24, 62]) R.part(P(-0.08, 48, y).rr(11, y - 6, 76, 14, 4), b2, { d: 4, hw: 1.1, ao: 0.4, tex: weaveTex });
    R.part(P().rp([68, 28, 88, 44, 80, 50, 64, 32], 2), b2, { d: 2.5, hw: 1 });
    R.part(P().circ(69, 26, 6.6), shade(b2, -0.05), { d: 3, hw: 1 });
  },
  (R, o) => { // plaster roll in front of its foil bag
    const col = tintOr(o.tint, '#7f9aa6'), b2 = tintOr(o.tint2, C.medteal);
    const b = R.part(P(-0.1, 40, 40).rp([6, 4, 16, 8, 26, 3, 38, 8, 50, 3, 60, 8, 70, 4, 70, 82, 6, 82], [1, 1, 1, 1, 1, 1, 1, 4, 4]), col, { d: 8 });
    R.line(P(-0.1, 40, 40).m(12, 14).l(12, 78).m(64, 14).l(64, 78), shade(col, 0.5), 1.4, { a: 0.55, clip: b });
    R.part(P(-0.1, 40, 40).rr(18, 15, 40, 26, 3), C.bone, { d: 2.5, hw: 1, ao: 0.25, out: false }); med(R, o, 36, 28, 10, b2, { rot: -0.1 });
    R.part(P().rp([34, 80, 92, 76, 94, 90, 34, 92], 2), '#cfcaba', { d: 3, tex: weaveTex });
    R.part(P().m(46, 44).l(82, 44).e(82, 66, 11, 22, -HP, HP).l(46, 88).e(46, 66, 13, 22, HP, PI * 1.5).z(), '#dcd8ca', { d: 9, tex: weaveTex, ao: 0.4 });
    const f = R.part(P().ell(46, 66, 13, 22), '#e2decf', { d: 3 }); R.line(P().ell(46, 66, 9, 15.6).ell(46, 66, 5.4, 9.6), '#8d8a7c', 1.2, { a: 0.8, clip: f }); R.fill(P().ell(46, 66, 2.4, 4.4), C.ink, { a: 0.75 });
  }) };
D.md_brace = { w: 160, h: 74, v: 3, draw: byV(
  (R, o) => { // padded splint with three straps
    const col = tintOr(o.tint, C.steel), b2 = tintOr(o.tint2, '#38556b');
    R.part(P().rr(2, 15, 156, 44, 20), b2, { d: 8 });
    const m = R.part(P().rr(12, 24, 136, 24, 11), col, { d: 6, ao: 0.35, out: false });
    R.fill(P().circ(26, 36, 3).circ(56, 36, 3).circ(104, 36, 3).circ(134, 36, 3), C.ink, { a: 0.6 });
    R.line(P().m(18, 29).l(142, 29), '#fff', 1, { a: 0.35, clip: m });
    for (const x of [34, 73, 112]) { R.part(P().rr(x, 6, 14, 62, 3), shade(b2, -0.4), { d: 3, hw: 1.1, ao: 0.4 }); R.part(P().rr(x - 3, 28, 20, 16, 3), C.poly, { d: 3, hw: 1, out: false }); }
    if (o.mark) mark(R, o.mark, 137, 36, 7, C.bone);
  },
  (R, o) => { // ladder of wire
    const col = tintOr(o.tint, C.steelL), b2 = tintOr(o.tint2, C.bone);
    const s = P(); for (let x = 16; x < 150; x += 13) s.m(x, 14).l(x, 60);
    R.tube(s, shade(col, -0.12), 4.2);
    R.tube(P().rr(4, 12, 152, 50, 12), col, 6);
    R.part(P().rr(52, 5, 44, 64, 4), b2, { d: 6, hw: 1.3, ao: 0.45, tex: weaveTex });
    R.line(P().m(62, 6).l(62, 68).m(86, 6).l(86, 68), shade(b2, -0.45), 0.9, { a: 0.5 });
    med(R, o, 74, 37, 13);
  },
  (R, o) => { // hinged knee brace
    const col = tintOr(o.tint, '#3a4346'), b2 = tintOr(o.tint2, '#b7602c');
    R.part(P(0.1, 40, 40).rr(2, 14, 68, 50, 10), col, { d: 8 }); R.part(P(-0.1, 118, 40).rr(90, 14, 68, 50, 10), col, { d: 8 });
    R.line(P(0.1, 40, 40).rr(8, 20, 56, 38, 6), C.bone, 0.9, { a: 0.35, dash: [3, 3] }); R.line(P(-0.1, 118, 40).rr(96, 20, 56, 38, 6), C.bone, 0.9, { a: 0.35, dash: [3, 3] });
    R.part(P(0.1, 40, 40).rr(20, 10, 12, 58, 3).rr(46, 10, 12, 58, 3), b2, { d: 3, hw: 1.1, ao: 0.35 }); R.part(P(-0.1, 118, 40).rr(100, 10, 12, 58, 3).rr(126, 10, 12, 58, 3), b2, { d: 3, hw: 1.1, ao: 0.35 });
    R.tube(P().m(14, 33).l(80, 42).l(146, 33), C.steelL, 10);
    R.part(P().circ(80, 41, 14), C.steel, { d: 4, hw: 1.3, ao: 0.4 }); R.part(P().circ(80, 41, 6), C.gunD, { d: 2, hw: 0.9, out: false });
  }) };

D.md_blister = { w: 100, h: 84, v: 3, draw: byV(
  (R, o) => { // round tablets on foil
    const col = tintOr(o.tint, '#e4decb'), b2 = tintOr(o.tint2, '#8fa6a6'), T = () => P(-0.2, 50, 42);
    const b = R.part(T().rr(6, 10, 88, 64, 6), b2, { d: 6 });
    R.line(T().m(6, 42).l(94, 42).m(50, 10).l(50, 74), OUTLINE, 0.9, { a: 0.35, dash: [3, 2.4], clip: b });
    const w = P(-0.2, 50, 42), p = P(-0.2, 50, 42);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { w.circ(17.5 + i * 21.6, 26 + j * 32, 9.6); p.circ(17.5 + i * 21.6, 26 + j * 32, 7.2); }
    R.part(w, shade(b2, 0.3), { d: 2.5, hw: 1.1, out: false }); R.part(p, col, flat({ d: 2.6, hw: 1.1 }));
  },
  (R, o) => { // capsules in two colours
    const col = tintOr(o.tint, RED), b2 = tintOr(o.tint2, C.bone), T = () => P(0.16, 50, 42);
    const b = R.part(T().rr(5, 9, 90, 66, 6), '#93a5a5', { d: 6 });
    R.line(T().m(5, 42).l(95, 42), OUTLINE, 0.9, { a: 0.35, dash: [3, 2.4], clip: b });
    const l = T(), r = T(), bed = T();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = 11 + i * 21, y = 13.5 + j * 32; bed.rr(x - 1.5, y - 1.5, 18, 27, 9); l.rr(x + 1, y + 1, 13, 12, [6.5, 6.5, 0, 0]); r.rr(x + 1, y + 11.5, 13, 11.5, [0, 0, 6.5, 6.5]); }
    R.part(bed, '#b7c5c2', { d: 2.5, hw: 1, out: false }); R.part(l, col, flat({ d: 2.4, hw: 1 })); R.part(r, b2, flat({ d: 2.4, hw: 1 }));
  },
  (R, o) => { // half-used strip with a printed back
    const col = tintOr(o.tint, '#5aa396'), b2 = tintOr(o.tint2, '#b9c4bd'), T = () => P(-0.34, 50, 44), T2 = () => P(0.3, 40, 48);
    const k = R.part(T2().rr(6, 26, 80, 34, 4), b2, { d: 5 });
    R.line(T2().m(12, 35).l(74, 35).m(12, 42).l(60, 42).m(12, 49).l(74, 49), col, 2.2, { a: 0.75, clip: k });
    R.part(T().rr(2, 28, 96, 34, 5), shade(b2, -0.12), { d: 5, ao: 0.45 });
    const e = T(), p = T(), t = T();
    for (let i = 0; i < 4; i++) { const x = 16 + i * 22.6; (i === 1 ? e : p).circ(x, 45, 11); if (i !== 1) t.circ(x, 45, 8.4); }
    R.part(p, shade(b2, 0.35), { d: 2.6, hw: 1.1, out: false }); R.part(t, col, flat({ d: 3, hw: 1.2 }));
    R.part(e, '#39433f', flat({ d: 2, hw: 1, inset: true })); R.fill(T().poly([30, 38, 38, 34, 36, 42, 45, 38, 42, 46, 34, 44]), shade(b2, 0.3));
  }) };

D.md_pill = { w: 68, h: 100, v: 3, draw: byV(
  (R, o) => { // white plastic bottle
    const col = tintOr(o.tint, '#d9d5c5'), b2 = tintOr(o.tint2, C.medteal);
    R.part(P().rr(4, 26, 60, 72, [14, 14, 7, 7]), col, { d: 8 });
    label(R, 4.5, 44, 59, 38, { ...o, tint2: b2, mark: o.mark || 'cross' }, { bandH: 0.6, bandY: 0, r: 0, lines: 1, part: { out: false } });
    const c = R.part(P().rr(9, 3, 50, 23, 4), b2, { d: 6 });
    const g = P(); for (let x = 14; x < 57; x += 6) g.m(x, 7).l(x, 24); R.line(g, OUTLINE, 1.1, { a: 0.4, clip: c });
  },
  (R, o) => { // amber glass with tablets
    const col = tintOr(o.tint, '#d9cfb0'), b2 = tintOr(o.tint2, '#a35d22');
    const p = P(); for (const [x, y] of [[18, 90], [32, 91], [47, 89], [24, 79], [40, 80], [53, 79], [15, 70], [31, 69], [46, 70], [22, 59], [38, 59], [52, 60]]) p.ell(x, y, 7.6, 5.4);
    R.part(P().rr(8, 50, 52, 46, 6), shade(b2, -0.45), flat({ d: 5, hl: 0 })); R.part(p, shade(col, -0.12), flat({ d: 2.5, hw: 1.1 }));
    const g = R.part(P().rp([20, 22, 48, 22, 64, 36, 64, 98, 4, 98, 4, 36], [2, 2, 11, 8, 8, 11]), b2, { alpha: 0.5, d: 5, hl: 0.9 });
    R.part(P().rr(5, 44, 58, 28, 0), C.bone, { d: 5, hw: 1, out: false }); med(R, o, 34, 58, 11);
    R.part(P().rr(15, 3, 38, 20, 4), '#2f3433', { d: 5, tex: R.lod > 40 ? grooveTex : null });
    glint(R, P().rr(9, 38, 3.4, 54, 1.7), 0.5, g);
  },
  (R, o) => { // tube of effervescent tablets
    const col = tintOr(o.tint, '#d8903a'), b2 = tintOr(o.tint2, C.bone), T = () => P(0.2, 30, 60);
    R.part(P().ell(55, 86, 12, 11), shade(b2, -0.14), { d: 3 }); R.part(P().ell(53, 83, 12, 11), b2, { d: 3 }); R.line(P().m(46, 87).l(60, 79), shade(b2, -0.5), 1.4, { a: 0.7 });
    const b = R.part(T().rr(14, 22, 34, 74, 4), col, { d: 7 });
    R.fill(T().rect(14, 38, 34, 20), b2, { clip: b }); if (o.mark) mark(R, o.mark, 33, 48, 9, shade(col, -0.25), { rot: 0.2 }); else R.fill(T().circ(31, 48, 6), shade(col, -0.2));
    R.line(T().m(20, 66).l(41, 66).m(20, 73).l(36, 73), b2, 1.4, { a: 0.8 });
    R.part(T().rr(12, 4, 38, 19, 5), b2, { d: 5 });
    glint(R, T().rr(17, 26, 3, 66, 1.5), 0.35, b);
  }) };

D.md_tube = { w: 150, h: 60, rot: TILT, v: 2, draw: byV(
  (R, o) => { // plastic tube
    const col = tintOr(o.tint, '#d6d2c0'), b2 = tintOr(o.tint2, '#4e8c7c');
    const b = R.part(P().rp([4, 4, 12, 4, 112, 9, 120, 20, 120, 40, 112, 51, 12, 56, 4, 56], [1, 1, 5, 6, 6, 5, 1, 1]), col, { d: 9 });
    R.line(P().m(6, 5).l(6, 55).m(10, 5).l(10, 55), OUTLINE, 1.1, { a: 0.4, clip: b });
    R.fill(P().rect(24, 0, 60, 60), b2, { clip: b }); R.fill(P().rect(88, 0, 6, 60), b2, { a: 0.7, clip: b });
    med(R, o, 54, 30, 16, C.bone);
    glint(R, P().rr(16, 12, 98, 4, 2), 0.35, b);
    R.part(P().rr(120, 11, 28, 38, 5), shade(b2, -0.15), { d: 6, tex: ribsTex });
  },
  (R, o) => { // metal tube, rolled up from the end
    const col = tintOr(o.tint, '#a3aaa2'), b2 = tintOr(o.tint2, '#b5612f');
    const b = R.part(P().rp([20, 8, 60, 13, 112, 8, 124, 22, 124, 38, 112, 52, 58, 46, 20, 52], [2, 9, 6, 6, 6, 6, 9, 2]), col, { d: 8 });
    R.fill(P().rect(52, 0, 54, 60), C.bone, { clip: b }); R.fill(P().rect(52, 0, 54, 14).rect(52, 46, 54, 14), b2, { clip: b });
    R.line(P().m(30, 18).l(46, 24).m(28, 42).l(44, 35).m(34, 30).l(48, 30), shade(col, -0.6), 1.2, { a: 0.6 });
    med(R, o, 79, 30, 12, shade(b2, -0.15));
    R.part(P().rr(8, 3, 16, 54, 8), shade(col, 0.1), { d: 5 }); R.line(P().m(16, 8).l(16, 52), OUTLINE, 1.1, { a: 0.45 });
    R.part(P().rr(123, 20, 8, 20, 1), C.steelD, { d: 2 }); R.part(P().rp([130, 13, 148, 17, 148, 43, 130, 47], 3), INKY, { d: 4 });
  }) };
D.md_drop = { w: 70, h: 100, v: 2, draw: byV(
  (R, o) => { // eye drops with a loose cap
    const col = tintOr(o.tint, '#4f9fb0'), b2 = tintOr(o.tint2, C.bone);
    R.glow(34, 62, 36, col, 0.22);
    R.part(P().rr(11, 44, 48, 52, 8), col, flat({ d: 7 }));
    const g = R.part(P().rp([24, 24, 46, 24, 62, 36, 62, 98, 8, 98, 8, 36], [2, 2, 8, 9, 9, 8]), '#bcd3cf', { alpha: 0.35, d: 4, hl: 0.9 });
    R.part(P().rr(14, 52, 42, 34, 3), b2, { d: 3, hw: 1, out: false }); mark(R, o.mark || 'eye', 35, 69, 14, shade(col, -0.3));
    R.part(P().rp([25, 2, 45, 2, 50, 26, 20, 26], [6, 6, 2, 2]), shade(col, -0.2), { d: 5 });
    glint(R, P().rr(12, 40, 3, 50, 1.5), 0.55, g);
  },
  (R, o) => { // nasal spray
    const col = tintOr(o.tint, '#d6d6c8'), b2 = tintOr(o.tint2, '#5b83a0');
    R.part(P().rr(8, 46, 54, 52, 9), col, { d: 8 });
    R.part(P().rr(6, 34, 58, 13, 5), b2, { d: 4 }); R.part(P().rp([28, 2, 42, 2, 46, 20, 48, 35, 22, 35, 24, 20], [5, 5, 4, 1, 1, 4]), shade(col, 0.1), { d: 4 });
    R.fill(P().rect(8, 60, 54, 22), b2, { a: 0.95 }); mark(R, o.mark || 'wave', 35, 71, 9, C.bone);
    R.fill(P().circ(35, 5, 1.8), C.ink, { a: 0.7 }); glint(R, P().rr(13, 52, 3, 40, 1.5), 0.4);
  }) };
D.md_saline = { w: 78, h: 100, v: 1, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#a9d0d0'), b2 = tintOr(o.tint2, C.medteal);
  R.tube(P().m(46, 84).c(48, 100, 72, 100, 71, 78).c(70, 62, 76, 50, 72, 36), shade(col, 0.1), 4);
  R.part(P().rr(11, 27, 48, 53, 9), col, flat({ d: 7 }));
  const g = R.part(P().rp([10, 4, 60, 4, 65, 14, 65, 78, 56, 86, 14, 86, 5, 78, 5, 14], [3, 3, 6, 8, 5, 5, 8, 6]).rr(28, 8, 14, 5, 2.5, true), '#c6dad5', { alpha: 0.5, d: 5, hl: 0.9 });
  R.line(P().m(10, 28).q(35, 31, 60, 27), '#e8f1ec', 1.4, { a: 0.85, clip: g });
  R.part(P().rr(14, 37, 38, 34, 2), C.bone, { d: 2.5, hw: 1, out: false }); med(R, o, 33, 49, 9.5, b2); R.fill(P().rect(14, 62, 38, 9), b2);
  R.part(P().rr(20, 84, 9, 13, 2), b2, { d: 2.5 }); R.part(P().rr(41, 84, 9, 9, 2), '#d8d9cc', { d: 2 });
  R.line(P().m(56, 38).l(61, 38).m(56, 46).l(61, 46).m(56, 54).l(61, 54).m(56, 62).l(61, 62), INKY, 1.1, { a: 0.6 });
  glint(R, P().rr(8.6, 16, 3, 58, 1.5), 0.6, g);
}};

/** Move everything drawn so far sideways: a slanted long thing may use the empty corners of its box and gets bigger. */
const ARGS = [[0], [0], [0, 2], [0, 2, 4], [], [0], [0, 2]], LEN = [2, 2, 4, 6, 0, 8, 5];
function slide(R, dx) {
  const seen = new Set();
  const go = (sh) => { if (!sh || seen.has(sh)) return; seen.add(sh); sh.x0 += dx; sh.x1 += dx; for (let i = 0; i < sh.o.length;) { const c = sh.o[i]; for (const k of ARGS[c]) sh.o[i + 1 + k] += dx; i += 1 + LEN[c]; } };
  for (const op of R.ops) { go(op.sh); go(op.o && op.o.clip); if (op.f) { const f = op.f; op.f = (ctx, r) => { ctx.translate(dx, 0); f(ctx, r); }; } }
}
const slid = (dx, draw) => (R, W, H, o) => { draw(R, W, H, o); slide(R, dx); };
D.md_inj = { w: 136, h: 56, rot: [-PI / 4], v: 5, draw: slid(-14, byV(
  (R, o) => { // pen
    const col = tintOr(o.tint, '#c65a36'), b2 = tintOr(o.tint2, C.bone);
    R.part(P().rr(2, 15, 24, 26, 6), b2, { d: 5 });
    const b = R.part(P().rr(20, 8, 98, 40, 11), col, { d: 9 });
    R.part(P().rr(78, 8, 15, 40, 1), b2, { d: 5, hw: 1, out: false });
    R.part(P().rr(32, 19, 38, 18, 7), '#223231', flat({ d: 2.5, hw: 1, inset: true })); R.fill(P().rr(36, 23, 24, 10, 4), shade(col, 0.4));
    if (o.mark) mark(R, o.mark, 105, 29, 9, b2);
    R.part(P().rp([116, 13, 150, 16, 162, 24, 162, 32, 150, 40, 116, 43], [3, 6, 5, 5, 6, 3]), shade(b2, -0.12), { d: 6 });
    glint(R, P().rr(27, 12, 86, 3, 1.5), 0.35, b);
  },
  (R, o) => { // square field injector with a safety pin
    const col = tintOr(o.tint, '#5b6a4a'), b2 = tintOr(o.tint2, '#c98d2e');
    const b = R.part(P().rp([10, 3, 108, 3, 120, 14, 120, 42, 108, 53, 10, 53], [6, 5, 5, 5, 5, 6]), col, { d: 9 });
    R.part(P().rr(2, 15, 13, 26, 3), b2, { d: 4 });
    R.fill(P().poly([30, 3, 42, 3, 32, 53, 20, 53]).poly([50, 3, 62, 3, 52, 53, 40, 53]), b2, { a: 0.95, clip: b });
    R.part(P().rr(68, 14, 40, 28, 4), C.bone, { d: 3, hw: 1, ao: 0.25, out: false }); if (o.mark) mark(R, o.mark, 88, 28.5, 11, INKY);
    R.part(P().rp([119, 17, 140, 20, 140, 36, 119, 39], 3), C.gunD, { d: 4 }); R.part(P().rr(139, 22, 23, 12, 5), b2, { d: 4 });
    R.tube(P().ell(16, 46, 9, 7), C.steelL, 3);
  },
  (R, o) => { // prefilled glass syringe
    const liq = tintOr(o.tint, '#4f8ea8'), b2 = tintOr(o.tint2, '#d9d8ca');
    R.part(P().rr(0, 12, 8, 32, 3), b2, { d: 3 }); R.part(P().rr(6, 23, 38, 10, 1), shade(b2, -0.14), { d: 3 });
    R.part(P().rr(36, 4, 9, 48, 3), b2, { d: 3 });
    R.part(P().rr(56, 13, 66, 30, 3), liq, flat({ d: 7 })); R.part(P().rr(47, 12, 11, 32, 2), C.rubber, flat({ d: 2 }));
    const g = R.part(P().rr(44, 9, 82, 38, 6), '#cfe1dd', { alpha: 0.22, d: 5, sh: 0.5, hl: 0.9 });
    R.part(P().rr(101, 10, 19, 36, 1), C.bone, { d: 4, hw: 1, out: false }); if (o.mark) mark(R, o.mark, 110.5, 28.5, 8, shade(liq, -0.4)); else R.fill(P().rect(101, 24, 19, 8), shade(liq, -0.2));
    if (R.lod > 14) R.line(P().m(66, 10).l(66, 18).m(76, 10).l(76, 22).m(86, 10).l(86, 18), INKY, 1, { a: 0.6 });
    R.part(P().rp([125, 17, 138, 21, 138, 35, 125, 39], 2), b2, { d: 3 }); R.part(P().rr(137, 20, 26, 16, 6), shade(liq, -0.15), { d: 4 });
    glint(R, P().rr(50, 14, 70, 3.4, 1.7), 0.55, g);
  },
  (R, o) => { // squeeze tube with a needle cap
    const col = tintOr(o.tint, '#7fae9f'), b2 = tintOr(o.tint2, '#33413f');
    const b = R.part(P().rp([4, 2, 14, 2, 86, 12, 100, 22, 100, 34, 86, 44, 14, 54, 4, 54], [1, 1, 8, 5, 5, 8, 1, 1]), col, { d: 9 });
    R.line(P().m(8, 3).l(8, 53).m(13, 3).l(13, 53), OUTLINE, 1.2, { a: 0.45, clip: b });
    R.fill(P().rect(24, 0, 12, 56).rect(76, 0, 7, 56), b2, { clip: b }); if (o.mark) mark(R, o.mark, 57, 28.5, 12, b2); else R.fill(P().circ(57, 28, 9), b2);
    R.part(P().rr(98, 16, 13, 24, 2), b2, { d: 4 }); R.part(P().rr(109, 20, 54, 16, 8), C.bone, { d: 5 });
    R.line(P().m(122, 28).l(152, 28), INKY, 1, { a: 0.4 }); glint(R, P().rr(18, 11, 66, 3.6, 1.8), 0.4, b);
  },
  (R, o) => { // two chambers, one trigger
    const col = tintOr(o.tint, '#a8432f'), b2 = tintOr(o.tint2, '#3d7f92');
    R.part(P().rr(2, 8, 12, 40, 4), C.gunD, { d: 4 }); R.part(P().rr(12, 14, 26, 8, 1).rr(12, 34, 26, 8, 1), C.steel, { d: 2.4 });
    R.part(P().rr(34, 2, 10, 52, 3), C.gun, { d: 3 });
    R.part(P().rr(42, 4, 74, 22, 6), col, { d: 6 }); R.part(P().rr(42, 30, 74, 22, 6), b2, { d: 6 });
    glint(R, P().rr(47, 7.4, 62, 3, 1.5).rr(47, 33.4, 62, 3, 1.5), 0.5);
    R.part(P().rr(90, 2, 18, 52, 3), C.bone, { d: 4, hw: 1.1, ao: 0.3 }); if (o.mark) mark(R, o.mark, 99, 28.5, 8, INKY);
    R.part(P().rp([114, 3, 126, 5, 138, 20, 138, 36, 126, 51, 114, 53], 4), C.gun, { d: 6 }); R.part(P().rr(137, 21, 26, 14, 5), C.steelL, { d: 4 });
  })) };
D.md_amp = { w: 100, h: 84, v: 2, draw: byV(
  (R, o) => { // open box with three ampoules
    const col = tintOr(o.tint, '#4f7f9a'), b2 = tintOr(o.tint2, '#c9ae6a');
    R.part(P().rp([6, 30, 94, 30, 94, 40, 6, 40], 1), '#2f3a38', { d: 2 });
    for (const x of [18, 41, 64]) {
      const g = R.part(P().rp([x + 7, 1, x + 11, 1, x + 13, 9, x + 11, 16, x + 18, 25, x + 18, 60, x, 60, x, 25, x + 7, 16, x + 5, 9], [2, 2, 3, 2, 5, 1, 1, 5, 2, 3]), b2, { d: 5, hl: 0.9 });
      R.fill(P().rect(x, 32, 18, 6), C.bone, { a: 0.9, clip: g }); glint(R, P().rr(x + 3, 24, 2.6, 30, 1.3), 0.6, g);
    }
    R.part(P().rr(3, 40, 94, 42, 4), col, { d: 7, ao: 0.4 }); R.part(P().rr(26, 47, 48, 28, 2), C.bone, { d: 2.5, hw: 1, out: false }); med(R, o, 50, 61, 11);
  },
  (R, o) => { // two-part kit: paste syringe and hardener
    const col = tintOr(o.tint, '#8a96a0'), b2 = tintOr(o.tint2, '#c07a35');
    const b = R.part(P().rr(3, 6, 94, 74, 7), shade(col, -0.3), { d: 7 });
    R.part(P().rr(10, 13, 80, 60, 4), shade(col, -0.62), flat({ d: 4, hw: 1, inset: true }));
    for (const [y, c] of [[20, b2], [38, C.bone]]) { R.part(P().rr(15, y, 7, 14, 2), C.steelL, { d: 2, hw: 0.9, ao: 0.3 }); R.part(P().rr(21, y + 4, 12, 6, 1), C.steel, { d: 1.5, hw: 0.8 }); R.part(P().rr(32, y - 1, 38, 16, 4), c, { d: 4, hw: 1.1, ao: 0.3 }); R.part(P().rp([69, y + 2, 84, y + 5, 84, y + 9, 69, y + 12], 1.5), C.steelL, { d: 2, hw: 0.9 }); }
    R.part(P().rr(16, 57, 68, 13, 2), C.bone, { d: 2, hw: 0.9, out: false }); med(R, o, 27, 63.5, 5.4); R.line(P().m(38, 61.5).l(76, 61.5).m(38, 66).l(64, 66), INKY, 1.2, { a: 0.5, clip: b });
  }) };
D.md_inhal = { w: 100, h: 96, v: 2, draw: byV(
  (R, o) => { // round powder inhaler
    const col = tintOr(o.tint, '#4d8f86'), b2 = tintOr(o.tint2, C.bone);
    R.part(P(-0.5, 46, 50).rr(68, 36, 32, 28, 8), b2, { d: 6 });
    R.part(P(-0.5, 46, 50).ell(98, 50, 3.6, 9), C.ink, flat({ d: 0, hl: 0.6, inset: true }));
    R.part(P().circ(46, 52, 42), col, { d: 10 }); R.part(P().circ(46, 52, 28), shade(col, 0.12), { d: 5, hw: 1.3, out: false });
    mark(R, o.mark || 'wave', 46, 52, 17, b2);
    R.part(P(0.5, 46, 52).rr(38, 86, 16, 9, 3), b2, { d: 2, hw: 1 });
    R.part(P().rr(6, 26, 15, 12, 2), '#1d2625', flat({ d: 1, hl: 0.7, inset: true })); word(R, '30', 13.5, 32, 9, C.fog);
    R.fill(P().circ(90, 8, 2.6).circ(97, 15, 2).circ(97, 3, 1.8), C.fog, { a: 0.9 });
  },
  (R, o) => { // oxygen can with a cup mask
    const col = tintOr(o.tint, '#4c89a5'), b2 = tintOr(o.tint2, C.bone), T = () => P(0.14, 50, 50);
    const b = R.part(T().rr(27, 38, 46, 58, [10, 10, 6, 6]), col, { d: 9 });
    R.fill(T().rect(27, 56, 46, 22), b2, { clip: b }); if (o.mark) mark(R, o.mark, 49, 67, 11, shade(col, -0.25), { rot: 0.14 }); else word(R, 'O2', 49, 67, 20, shade(col, -0.25), { rot: 0.14 });
    R.part(T().rr(38, 28, 24, 12, 2), C.steelL, { d: 3 });
    R.part(T().rp([8, 12, 16, 3, 84, 3, 92, 12, 70, 32, 30, 32], [5, 6, 6, 5, 8, 8]), '#c4d8d2', { d: 7, alpha: 0.9 });
    R.part(T().ell(50, 8, 40, 6), '#5d7570', flat({ d: 2, hw: 1.1, inset: true })); glint(R, T().rr(31, 44, 4, 46, 2), 0.35, b);
  }) };
D.md_patch = { w: 100, h: 88, v: 2, draw: byV(
  (R, o) => { // plaster strips, fanned
    const col = tintOr(o.tint, '#c99a6c'), b2 = tintOr(o.tint2, '#e2d6bd');
    for (const [a, x, y] of [[-0.95, 40, 48], [-0.45, 48, 50], [0.05, 52, 58]]) {
      const T = () => P(a, x, y), s = R.part(T().rr(x - 44, y - 13, 88, 26, 13), col, { d: 5, ao: 0.4 });
      R.part(T().rr(x - 15, y - 11.5, 30, 23, 2), b2, { d: 2.5, hw: 1, out: false });
      if (R.lod > 40) { const h = T(); for (const k of [-36, -30, -24, 24, 30, 36]) h.circ(x + k, y - 4, 1.2).circ(x + k, y + 4, 1.2); R.fill(h, shade(col, -0.5), { a: 0.7, clip: s }); }
    }
    if (o.mark) mark(R, o.mark, 52, 58, 8, C.medteal, { rot: 0.05 });
  },
  (R, o) => { // cooling patch peeled off its film
    const col = tintOr(o.tint, '#8fb7a6'), b2 = tintOr(o.tint2, '#4d7f8f'), T = () => P(-0.12, 50, 44);
    R.part(T().rr(4, 8, 92, 74, 5), '#c9d3cc', { d: 5 });
    const p = R.part(T().rr(10, 13, 80, 64, 10), col, { d: 6, tex: weaveTex, out: false });
    R.line(T().rr(15, 18, 70, 54, 7), shade(col, -0.45), 0.9, { a: 0.5, dash: [3, 3], clip: p });
    R.part(T().rp([4, 82, 4, 40, 40, 50, 50, 82], [4, 2, 14, 2]), b2, { d: 6, ao: 0.45 }); R.line(T().m(10, 52).q(32, 56, 42, 80), shade(b2, 0.5), 1.4, { a: 0.6 });
    mark(R, o.mark || 'snow', 60, 38, 17, C.bone, { rot: -0.12 });
  }) };
D.md_spray = { w: 58, h: 100, v: 2, draw: byV(
  (R, o) => { // aerosol
    const col = tintOr(o.tint, '#4f8fa0'), b2 = tintOr(o.tint2, C.bone);
    const b = R.part(P().rr(6, 28, 46, 70, [15, 15, 5, 5]), col, { d: 8 });
    R.part(P().rr(5, 90, 48, 8, 3), C.steel, { d: 2.4, hw: 1 });
    R.fill(P().poly([6, 50, 52, 42, 52, 74, 6, 82]), b2, { clip: b }); mark(R, o.mark || 'cross', 29, 62, 13, C.medteal);
    R.part(P().rr(17, 18, 24, 12, 2), C.steelL, { d: 3 }); R.part(P().rp([18, 2, 40, 2, 42, 19, 16, 19], [5, 5, 2, 2]), b2, { d: 4 });
    R.part(P().rr(13, 6, 10, 6, 2), shade(col, -0.35), { d: 1.4, hw: 0.9 }); glint(R, P().rr(11, 36, 4, 50, 2), 0.4, b);
  },
  (R, o) => { // antiseptic bottle with a spout
    const col = tintOr(o.tint, '#8c4a22'), b2 = tintOr(o.tint2, '#d8c9a0');
    R.part(P().rr(8, 48, 42, 47, 6), shade(col, -0.35), flat({ d: 6 }));
    const g = R.part(P().rp([19, 24, 39, 24, 54, 38, 54, 98, 4, 98, 4, 38], [2, 2, 10, 7, 7, 10]), col, { alpha: 0.72, d: 5, hl: 0.9 });
    R.part(P().rr(5, 50, 48, 32, 0), b2, { d: 5, hw: 1, out: false }); med(R, o, 29, 65, 11);
    R.part(P().rr(14, 14, 30, 12, 3), C.bone, { d: 4 }); R.part(P().rp([24, 0, 32, 0, 36, 15, 20, 15], [4, 4, 1, 1]), C.bone, { d: 3 });
    glint(R, P().rr(9, 38, 3.4, 54, 1.7), 0.5, g);
  }) };
D.md_sach = { w: 98, h: 90, v: 2, draw: byV(
  (R, o) => { // folded paper powders of the old pharmacy
    const col = tintOr(o.tint, '#ddd3b8'), b2 = tintOr(o.tint2, RED);
    for (const [a, x, y] of [[-0.3, 36, 42], [0.16, 56, 50]]) {
      const T = () => P(a, x, y);
      R.part(T().rp([x - 34, y - 30, x + 20, y - 30, x + 38, y - 8, x + 34, y + 32, x - 34, y + 32], 2), col, { d: 6, ao: 0.4 });
      R.part(T().poly([x + 20, y - 30, x + 38, y - 8, x + 10, y + 2]), shade(col, -0.14), { d: 3, hw: 1, out: false });
      R.line(T().m(x - 34, y - 10).l(x + 10, y + 2).l(x + 34, y + 30), shade(col, -0.45), 1, { a: 0.6 });
    }
    R.part(P(0.16, 50, 62).rr(28, 50, 44, 24, 2), shade(b2, 0.05), flat({ d: 2, hw: 0.9 })); mark(R, o.mark || 'leaf', 48, 62, 8.6, C.bone, { rot: 0.16 });
  },
  (R, o) => { // foil sachet, corner torn
    const col = tintOr(o.tint, '#5f93a8'), b2 = tintOr(o.tint2, C.bone), T = () => P(0.12, 49, 45);
    const b = R.part(T().rp([12, 4, 70, 4, 78, 14, 86, 12, 86, 86, 12, 86], [2, 1, 1, 1, 2, 2]), col, { d: 7 });
    R.line(T().m(12, 13).l(86, 13).m(12, 77).l(86, 77), OUTLINE, 1.2, { a: 0.45, clip: b });
    R.fill(T().m(12, 56).c(36, 47, 60, 65, 86, 54).l(86, 77).l(12, 77).z(), b2, { clip: b });
    mark(R, o.mark || 'drop', 51, 33, 14, b2, { rot: 0.12 }); if (o.mark !== '') R.line(T().m(24, 66).l(70, 66).m(24, 72).l(56, 72), shade(col, -0.3), 1.6, { a: 0.8 });
    glint(R, T().poly([16, 14, 24, 14, 20, 76, 16, 76]), 0.3, b);
    R.fill(P().circ(92, 10, 2.4).circ(88, 4, 1.8).circ(95, 18, 1.8), b2, { a: 0.9 });
  }) };
D.md_carton = { w: 100, h: 82, v: 1, draw(R, W, H, o) { // medicine box, a strip peeking out
  const col = tintOr(o.tint, C.bone), b2 = tintOr(o.tint2, '#3f7f8f');
  R.part(P(0.1, 84, 40).rr(66, 26, 32, 38, 3), '#9fb0ae', { d: 4 }); R.part(P(0.1, 84, 40).circ(90, 37, 5.4).circ(90, 52, 5.4), C.bone, { d: 1.8, hw: 0.9, out: false });
  R.part(P().poly([4, 24, 14, 8, 88, 8, 78, 24]), shade(col, 0.1), { d: 2.5 });
  R.part(P().poly([78, 24, 88, 8, 88, 62, 78, 78]), shade(col, -0.35), { d: 3 });
  const f = R.part(P().rect(4, 24, 74, 54), col, { d: 5 });
  R.fill(P().poly([4, 24, 34, 24, 20, 78, 4, 78]), b2, { clip: f }); R.fill(P().rect(4, 68, 74, 10), b2, { clip: f });
  mark(R, o.mark || 'cross', 52, 44, 14, b2); R.line(P().m(36, 62).l(70, 62), INKY, 1.4, { a: 0.5 });
}};

// ===== food and drink =========================================================================
const canTop = (R, cx, y, rx, ry, ring) => {
  const lid = R.part(P().ell(cx, y, rx, ry), shade(C.steel, 0.12), { d: 2, hl: 0.7 });
  R.line(P().ell(cx, y, rx * 0.86, ry * 0.8), OUTLINE, 0.9, { a: 0.45, clip: lid });
  if (ring) { R.tube(P().ell(cx + rx * 0.3, y - 0.5, rx * 0.2, ry * 0.32), C.steelL, 1.9); R.fill(P().circ(cx + rx * 0.08, y, 1.6), C.steelD); }
};
D.fd_can = { w: 78, h: 96, v: 3, draw: byV(
  (R, o) => { // ordinary tin, label all round
    const col = tintOr(o.tint, '#a63c2c'), b2 = tintOr(o.tint2, C.paper);
    R.part(cyl(39, 15, 84, 36, 11), C.steel, { d: 9 });
    R.part(band(39, 22, 78, 36, 11), col, { d: 10, out: false });
    R.part(band(39, 62, 71, 36, 11), b2, flat({ d: 8, hl: 0.4 }));
    R.part(P().ell(39, 49, 19, 17.5), b2, { d: 3, hw: 1, out: false }); mark(R, o.mark, 39, 49, 12.5, shade(col, -0.12));
    canTop(R, 39, 15, 36, 11, true);
  },
  (R, o) => { // tall soup tin in two halves
    const col = tintOr(o.tint, '#b1402f'), b2 = tintOr(o.tint2, C.paper);
    R.part(cyl(39, 12, 87, 29, 8), C.steel, { d: 8 });
    R.part(band(39, 17, 50, 29, 8), col, { d: 8, out: false }); R.part(band(39, 50, 82, 29, 8), b2, { d: 8, out: false });
    R.part(P().circ(39, 55, 14), C.gold, { d: 3, hw: 1, ao: 0.25, out: false }); mark(R, o.mark, 39, 55, 10, shade(col, -0.35));
    R.line(P().m(14, 77).e(39, 77, 25, 7, PI, 0, true), col, 2.2, { a: 0.8 }); canTop(R, 39, 12, 29, 8, false);
  },
  (R, o) => { // opened tin with bread in it
    const col = tintOr(o.tint, '#6f8a5f'), b2 = tintOr(o.tint2, C.paper);
    R.part(P(0.5, 70, 24).ell(66, 18, 11, 20), C.steelL, { d: 4, hw: 1.2 });
    R.part(cyl(36, 36, 86, 33, 9), C.steel, { d: 9 });
    R.part(P().m(8, 38).c(0, 14, 16, 4, 34, 5).c(56, 4, 72, 14, 64, 38).e(36, 38, 28, 7, 0, PI).z(), '#c08a48', { d: 8 });
    R.line(P().m(18, 16).q(30, 22, 40, 13).m(38, 24).q(48, 24, 56, 18), '#f0d79a', 2, { a: 0.75 });
    R.part(band(36, 44, 82, 33, 9), col, { d: 9, out: false }); R.part(P().rr(16, 53, 40, 26, 3), b2, { d: 3, hw: 1, out: false }); mark(R, o.mark, 36, 66, 10.5, shade(col, -0.25));
  }) };
D.fd_tin = { w: 100, h: 74, v: 2, draw: byV(
  (R, o) => { // low round tin
    const col = tintOr(o.tint, '#a23b32'), b2 = tintOr(o.tint2, C.paper);
    R.part(cyl(50, 27, 51, 47, 20), C.steel, { d: 8 }); R.part(band(50, 33, 47, 47, 20), col, { d: 8, out: false });
    R.part(P().ell(50, 27, 47, 20), shade(C.steel, 0.15), { d: 2.4, hl: 0.8 });
    const l = R.part(P().ell(50, 26.5, 39, 15.5), col, { d: 2, hw: 1.1, out: false });
    R.fill(P().rect(10, 20, 80, 13), b2, { clip: l }); mark(R, o.mark, 42, 26.5, 12, shade(col, -0.2), { clip: l });
    R.tube(P().ell(72, 26, 8, 4), C.steelL, 2.6);
  },
  (R, o) => { // flat square tin with a ring
    const col = tintOr(o.tint, '#c79a35'), b2 = tintOr(o.tint2, C.paper), T = (dy) => P(-0.16, 50, 36, 1, 0, dy);
    R.part(T(9).rr(4, 8, 92, 48, 14), C.steelD, { d: 6 }); R.part(T(0).rr(4, 8, 92, 48, 14), C.steelL, { d: 5 });
    const l = R.part(T(0).rr(10, 13, 80, 38, 9), col, { d: 3, hw: 1.2, out: false });
    R.part(T(0).ell(40, 32, 22, 14), b2, { d: 2, hw: 1, out: false }); mark(R, o.mark, 40, 34, 13, shade(col, -0.35), { rot: -0.16 });
    R.line(T(0).rr(14, 17, 72, 30, 7), b2, 1.1, { a: 0.6, clip: l });
    R.tube(T(0).ell(79, 32, 7, 8.5), C.steelL, 3.4); R.fill(T(0).circ(69, 32, 2.2), C.gunD);
  }) };
D.fd_pouch = { w: 84, h: 98, v: 2, draw: byV(
  (R, o) => { // retort pouch, standing
    const col = tintOr(o.tint, '#b5762c'), b2 = tintOr(o.tint2, C.paper);
    const b = R.part(P().rp([8, 3, 76, 3, 79, 52, 82, 92, 42, 97, 2, 92, 5, 52], [2, 2, 20, 7, 20, 7, 20]), col, { d: 9 });
    R.line(P().m(8, 12).l(76, 12), OUTLINE, 1.2, { a: 0.5, clip: b }); R.fill(P().poly([76, 14, 72, 17, 76, 20]), OUTLINE, { a: 0.7 });
    R.part(P().ell(42, 56, 29, 24), b2, { d: 4, hw: 1.1, out: false }); R.part(P().ell(42, 57, 23, 17), shade(col, -0.28), flat({ d: 3, hw: 1, inset: true }));
    mark(R, o.mark, 42, 57, 12.5, C.bone);
    R.line(P().m(22, 23).l(62, 23), b2, 3.4, { u: true }); R.line(P().m(8, 88).q(42, 78, 76, 88), shade(col, -0.5), 1.1, { a: 0.6, clip: b });
    glint(R, P().poly([10, 14, 17, 14, 13, 84, 8, 84]), 0.28, b);
  },
  (R, o) => { // foil bag with a zip and a window
    const col = tintOr(o.tint, '#9aa39a'), b2 = tintOr(o.tint2, '#5b6a4a');
    const b = R.part(P().rp([5, 4, 79, 4, 82, 92, 74, 97, 10, 97, 2, 92], [2, 2, 5, 5, 5, 5]), col, { d: 8 });
    R.line(P().m(4, 14).l(80, 14).m(4, 19).l(80, 19), OUTLINE, 1.1, { a: 0.4, clip: b });
    R.fill(P().rect(0, 28, 84, 34), b2, { clip: b }); mark(R, o.mark, 42, 45, 14, C.bone);
    R.line(P().m(14, 72).l(70, 72).m(14, 79).l(56, 79).m(14, 86).l(62, 86), INKY, 1.6, { a: 0.55 });
    glint(R, P().poly([10, 21, 20, 21, 14, 92, 7, 92]), 0.35, b); R.line(P().m(66, 66).l(76, 92).m(60, 90).l(72, 95), '#fff', 1, { a: 0.35, clip: b });
  }) };
D.fd_jelly = { w: 74, h: 100, v: 1, draw(R, W, H, o) { // spouted jelly drink
  const col = tintOr(o.tint, '#7c5a94'), b2 = tintOr(o.tint2, C.paper);
  const b = R.part(P().rp([10, 24, 30, 18, 44, 18, 64, 24, 69, 60, 72, 94, 37, 99, 2, 94, 5, 60], [6, 4, 4, 6, 20, 6, 20, 6, 20]), '#a9b3ae', { d: 8 });
  R.fill(P().m(0, 42).c(22, 30, 50, 54, 74, 38).l(74, 100).l(0, 100).z(), col, { clip: b });
  R.part(P().circ(37, 64, 18), b2, { d: 3, hw: 1.1, ao: 0.25, out: false }); mark(R, o.mark, 37, 64, 13, shade(col, -0.15));
  R.part(P().rr(29, 12, 16, 11, 2), b2, { d: 3 }); const c = R.part(P().rr(24, 1, 26, 13, 4), col, { d: 4 }); R.line(P().m(31, 3).l(31, 13).m(37, 3).l(37, 13).m(43, 3).l(43, 13), OUTLINE, 1, { a: 0.4, clip: c });
  glint(R, P().poly([11, 27, 18, 25, 13, 90, 7, 90]), 0.35, b);
}};

// ----- dried fish
function smallFish(R, x, y, L, w, a, col, hang) { // head up
  const T = () => P(a, x, y);
  const b = R.part(T().m(x, y).c(x + w, y + L * 0.12, x + w, y + L * 0.6, x + w * 0.2, y + L * 0.82).l(x + w * 0.7, y + L).l(x - w * 0.7, y + L).l(x - w * 0.2, y + L * 0.82).c(x - w, y + L * 0.6, x - w, y + L * 0.12, x, y).z(), col, { d: w * 0.7, hw: 1.3 });
  R.fill(T().circ(x, y + L * 0.13, 2.6), C.ink); R.line(T().m(x - w * 0.8, y + L * 0.24).q(x, y + L * 0.3, x + w * 0.8, y + L * 0.24), shade(col, -0.6), 1, { a: 0.7, clip: b });
}
D.fd_fish = { w: 100, h: 90, v: 4, draw: byV(
  (R, o) => { // split and dried
    const col = tintOr(o.tint, '#c79a62'), b2 = tintOr(o.tint2, '#6b6a5e'), T = () => P(-0.3, 50, 45);
    const b = R.part(T().m(3, 45).c(2, 30, 14, 14, 34, 12).c(56, 10, 70, 26, 80, 40).l(97, 24).l(93, 45).l(97, 66).l(80, 50).c(70, 64, 56, 80, 34, 78).c(14, 76, 2, 60, 3, 45).z(), b2, { d: 6 });
    R.part(T().m(20, 45).c(18, 30, 26, 19, 36, 18).c(54, 17, 66, 32, 77, 45).c(66, 58, 54, 73, 36, 72).c(26, 71, 18, 60, 20, 45).z(), col, { d: 6, hw: 1.3, out: false });
    R.line(T().m(14, 45).l(84, 45), shade(col, -0.6), 2, { a: 0.8 });
    R.line(T().m(34, 44).l(26, 26).m(46, 44).l(38, 22).m(58, 44).l(50, 26).m(34, 46).l(26, 64).m(46, 46).l(38, 68).m(58, 46).l(50, 64), shade(col, 0.55), 1.3, { a: 0.75 });
    R.fill(T().circ(12, 34, 3).circ(12, 56, 3), C.ink); R.line(T().m(84, 41).l(94, 31).m(84, 49).l(94, 59), shade(b2, 0.4), 1, { a: 0.6, clip: b });
  },
  (R, o) => { // small ones on a stick
    const col = tintOr(o.tint, '#7d8f94');
    for (const [x, a, k] of [[14, 0.06, -0.08], [38, 0.02, 0.02], [62, -0.02, -0.04], [86, -0.07, 0.05]]) smallFish(R, x, 8, 78, 11, a, shade(col, k));
    R.tube(P().m(2, 20).l(98, 15), tintOr(o.tint2, '#c7a55a'), 4.6);
  },
  (R, o) => { // flattened squid
    const col = tintOr(o.tint, '#c08a58'), T = () => P(0.16, 50, 45);
    for (const [x, x2, y2] of [[42, 26, 88], [46, 38, 92], [50, 50, 86], [54, 62, 92], [58, 74, 87]]) R.tube(T().m(x, 60).q(x, 74, x2, y2), shade(col, -0.08), 5);
    R.part(T().rp([50, 0, 82, 26, 66, 30, 68, 58, 60, 68, 40, 68, 32, 58, 34, 30, 18, 26], [4, 6, 3, 6, 6, 6, 6, 3, 6]), col, { d: 8 });
    R.line(T().m(50, 8).l(50, 62).m(40, 22).l(42, 60).m(60, 22).l(58, 60), shade(col, -0.45), 1.1, { a: 0.55 });
    R.fill(T().ell(44, 63, 2.6, 3).ell(56, 63, 2.6, 3), C.ink, { a: 0.8 }); R.fill(T().circ(38, 40, 1.4).circ(60, 36, 1.4).circ(46, 30, 1.2).circ(56, 50, 1.4), '#f0dcb4', { a: 0.7 });
  },
  (R, o) => { // hard block of bonito, with shavings
    const col = tintOr(o.tint, '#6e4630'), b2 = tintOr(o.tint2, '#d49a78');
    R.part(P(-0.35, 50, 36).m(2, 38).c(16, 18, 66, 10, 98, 34).c(80, 52, 24, 58, 2, 38).z(), col, { d: 9 });
    R.part(P(-0.35, 50, 36).m(16, 36).c(32, 24, 64, 20, 86, 33).c(64, 34, 36, 38, 16, 36).z(), shade(b2, -0.25), { d: 3, hw: 1.2, out: false });
    R.line(P(-0.35, 50, 36).m(26, 45).q(54, 50, 82, 40), shade(col, 0.4), 1.2, { a: 0.5 });
    for (const [x, y, a] of [[20, 74, 0.2], [42, 80, -0.3], [66, 76, 0.4], [84, 68, -0.2], [54, 70, 0.1]]) R.part(P(a, x, y).m(x - 13, y).c(x - 6, y - 12, x + 6, y + 6, x + 13, y - 5).c(x + 8, y + 9, x - 6, y - 3, x - 13, y).z(), b2, { d: 1.6, hw: 1 });
  }) };
D.fd_jerky = { w: 100, h: 84, v: 1, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#9a4a30'), b2 = tintOr(o.tint2, C.kraft);
  for (const [a, k] of [[-0.42, -0.16], [-0.14, 0], [0.14, -0.08], [0.42, 0.06]]) {
    const T = () => P(a, 50, 70, 1, 0, 0), y = 0, s = R.part(P(a, 50, 100).sm([42, 8, 56, 6, 61, 22, 56, 50, 60, 76, 52, 92, 42, 86, 39, 58, 44, 34, 38, 18]), shade(col, k), { d: 5, ao: 0.35 });
    R.line(P(a, 50, 100).m(48, 12).q(52, 40, 47, 82).m(54, 16).q(56, 46, 53, 78), shade(col, 0.45), 1.3, { a: 0.55, clip: s });
  }
  R.part(P().rr(30, 58, 40, 14, 4), b2, { d: 4, hw: 1.2, ao: 0.4 }); R.line(P().m(32, 63).l(68, 63).m(32, 67.5).l(68, 67.5), shade(b2, -0.5), 1, { a: 0.6 }); if (o.mark) mark(R, o.mark, 50, 65, 6, C.bone);
}};

D.fd_cracker = { w: 100, h: 88, v: 3, draw: byV(
  (R, o) => { // round rice crackers
    const col = tintOr(o.tint, '#b9752f'), b2 = tintOr(o.tint2, '#25332b');
    const disc = (x, y, r, c) => { const s = R.part(P().circ(x, y, r), c, { d: 7, ao: 0.4 }); const t = P(); for (let i = 0; i < 9; i++) t.circ(x + (hash(i + x) - 0.5) * r * 1.4, y + (hash(i + 40 + x) - 0.5) * r * 1.4, 1.2 + hash(i) * 2); R.fill(t, shade(c, 0.4), { a: 0.6, clip: s }); R.line(P().e(x, y, r * 0.82, r * 0.82, 0.2, 1.8), shade(c, -0.5), 1.2, { a: 0.5 }); return s; };
    disc(66, 34, 32, shade(col, -0.1)); disc(34, 52, 33, col);
    R.part(P(-0.2, 34, 52).rect(24, 20, 22, 64), b2, { d: 4, hw: 1, out: false, tex: weaveTex });
    if (o.mark) mark(R, o.mark, 76, 30, 10, shade(col, -0.45), { a: 0.8 });
  },
  (R, o) => { // square ship's biscuits
    const col = tintOr(o.tint, '#cba263');
    for (const [x, y, a, k] of [[40, 5, 0.18, -0.14], [34, 14, 0.06, -0.06], [10, 22, -0.1, 0.03]]) {
      const T = () => P(a, x + 28, y + 28), s = R.part(T().rr(x, y, 60, 58, 5), shade(col, k), { d: 7, ao: 0.4 });
      const h = T(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) h.circ(x + 10.5 + i * 13, y + 10 + j * 12.6, 2); R.fill(h, shade(col, -0.7), { a: 0.75, clip: s });
    }
    if (o.mark) { R.part(P(-0.1, 38, 50).rr(26, 40, 28, 22, 3), shade(col, 0.1), flat({ d: 2, hw: 1 })); mark(R, o.mark, 39, 50, 9.5, shade(col, -0.55), { rot: -0.1 }); }
  },
  (R, o) => { // paper bag of hardtack
    const col = tintOr(o.tint, C.kraft), b2 = tintOr(o.tint2, '#cba263');
    for (const [x, y, a] of [[22, 20, -0.4], [46, 13, 0.2], [70, 21, 0.5], [34, 28, 0.1], [58, 28, -0.2]]) { R.part(P(a, x, y).rr(x - 14, y - 10, 28, 20, 9), b2, { d: 4, hw: 1.2 }); R.fill(P(a, x, y).circ(x - 5, y, 1.7).circ(x + 5, y, 1.7), shade(b2, -0.65), { a: 0.8 }); }
    const b = R.part(P().rp([6, 38, 18, 32, 32, 38, 48, 32, 64, 38, 80, 32, 94, 38, 90, 86, 10, 86], [1, 1, 1, 1, 1, 1, 1, 4, 4]), col, { d: 9, ao: 0.4 });
    R.line(P().m(18, 34).l(20, 86).m(82, 34).l(80, 86), shade(col, -0.45), 1.1, { a: 0.5, clip: b }); mark(R, o.mark, 50, 62, 14, shade(col, -0.65));
  }) };
D.fd_bag = { w: 80, h: 98, v: 3, draw: byV(
  (R, o) => { // pillow bag
    const col = tintOr(o.tint, '#5b8a4a'), b2 = tintOr(o.tint2, C.paper);
    const z = [4, 2]; for (let i = 0; i < 9; i++) z.push(8 + i * 8, i % 2 ? 2 : 5); z.push(76, 2, 73, 48, 76, 96); for (let i = 8; i >= 0; i--) z.push(8 + i * 8, i % 2 ? 96 : 93); z.push(4, 96, 7, 48);
    const b = R.part(P().poly(z), col, { d: 9 });
    R.line(P().m(5, 11).l(75, 11).m(5, 87).l(75, 87), OUTLINE, 1.2, { a: 0.45, clip: b });
    R.fill(P().poly([0, 60, 80, 42, 80, 66, 0, 84]), b2, { clip: b }); mark(R, o.mark, 40, 37, 17, b2);
    R.part(P().ell(40, 69, 15, 10, false, -0.2), '#d8a848', { d: 4, hw: 1.1, out: false }); R.line(P().m(30, 70).q(40, 64, 50, 66), '#8d6420', 1.1, { a: 0.6 });
    glint(R, P().poly([10, 14, 18, 14, 15, 84, 9, 84]), 0.3, b); R.line(P().m(60, 16).l(52, 26).m(66, 18).l(62, 28), shade(col, -0.5), 1.2, { a: 0.55 });
  },
  (R, o) => { // paper sack, top folded over
    const col = tintOr(o.tint, '#a5814f'), b2 = tintOr(o.tint2, C.paper);
    const b = R.part(P().rp([7, 20, 73, 20, 76, 92, 70, 97, 10, 97, 4, 92], [1, 1, 4, 4, 4, 4]), col, { d: 9 });
    R.line(P().m(16, 24).l(14, 96).m(64, 24).l(66, 96), shade(col, -0.45), 1.1, { a: 0.5, clip: b });
    R.part(P().rp([5, 4, 75, 4, 77, 27, 3, 27], 2), shade(col, -0.1), { d: 5, ao: 0.4 }); R.line(P().m(5, 15).l(75, 15), shade(col, -0.5), 1, { a: 0.5 });
    R.part(P().rr(17, 40, 46, 40, 3), b2, { d: 3, hw: 1.1, ao: 0.25, out: false }); mark(R, o.mark, 40, 56, 13, shade(col, -0.45)); R.line(P().m(25, 74).l(55, 74), INKY, 1.4, { a: 0.5 });
  },
  (R, o) => { // clear bag, tied
    const col = tintOr(o.tint, '#c9955a'), b2 = tintOr(o.tint2, RED);
    R.part(P().sm([26, 2, 38, 8, 54, 1, 60, 14, 48, 28, 32, 28, 20, 14]), '#b4c9c2', { alpha: 0.75, d: 5 });
    R.part(P().sm([34, 36, 46, 36, 74, 56, 73, 90, 40, 95, 7, 90, 6, 56]), shade(col, -0.35), flat({ d: 6 }));
    const a = P(), c = P(); let i = 0; for (const [x, y] of [[20, 84], [36, 87], [52, 86], [64, 80], [14, 70], [28, 73], [44, 74], [58, 68], [20, 58], [36, 60], [52, 56], [40, 47]]) (i++ % 3 ? a : c).ell(x, y, 8.4, 6.8, false, hash(i) * 3);
    R.part(a, col, flat({ d: 3, hw: 1.2 })); R.part(c, shade(col, 0.18), flat({ d: 3, hw: 1.2 }));
    const g = R.part(P().sm([34, 24, 46, 24, 79, 50, 78, 92, 40, 99, 2, 92, 1, 50]), GLASS, { alpha: 0.22, d: 5, hl: 0.9 });
    R.tube(P().m(30, 27).l(51, 27), b2, 6); if (o.mark) { R.part(P().rr(25, 60, 30, 24, 3), C.paper, { d: 2.5, hw: 1, ao: 0.3, out: false }); mark(R, o.mark, 40, 72, 9, b2); }
    glint(R, P().sm([12, 50, 18, 46, 13, 76, 8, 82]), 0.5, g);
  }) };
D.fd_bar = { w: 134, h: 64, rot: [-0.62], v: 2, draw: byV(
  (R, o) => { // chocolate, half unwrapped
    const col = tintOr(o.tint, '#8c2f2a'), b2 = tintOr(o.tint2, C.gold), ch = '#5a3424';
    const b = R.part(P().rr(66, 6, 64, 52, 3), ch, { d: 5 });
    R.part(P().rr(75, 10, 15, 20, 2).rr(94, 10, 15, 20, 2).rr(113, 10, 14, 20, 2).rr(75, 34, 15, 20, 2).rr(94, 34, 15, 20, 2).rr(113, 34, 14, 20, 2), shade(ch, 0.1), { d: 3, hw: 1.3, out: false });
    R.part(P().rp([48, 3, 74, 3, 68, 12, 79, 19, 70, 30, 80, 38, 70, 48, 76, 61, 48, 61], 1), '#c5c9bf', { d: 4, ao: 0.35 });
    const w = R.part(P().rr(3, 2, 58, 60, 3), col, { d: 6, ao: 0.4 }); R.fill(P().rect(48, 2, 5, 60), b2, { clip: w });
    R.part(P().circ(26, 32, 15), b2, { d: 2.5, hw: 1, out: false }); mark(R, o.mark, 26, 32, 11, shade(col, -0.2)); glint(R, P().rr(7, 6, 50, 3, 1.5), 0.25, w);
  },
  (R, o) => { // flow-packed bar
    const col = tintOr(o.tint, '#c08a35'), b2 = tintOr(o.tint2, '#3a4a40');
    const z = [1, 9]; for (let y = 9; y < 55; y += 8) z.push(6, y + 4, 1, y + 8); z.push(16, 58, 67, 61, 118, 58); for (let y = 57; y > 9; y -= 8) z.push(133, y, 128, y - 4); z.push(133, 9, 118, 6, 67, 3, 16, 6);
    const b = R.part(P().poly(z), col, { d: 8 });
    R.line(P().m(12, 7).l(12, 57).m(122, 7).l(122, 57), OUTLINE, 1.3, { a: 0.5, clip: b }); R.fill(P().poly([36, 0, 104, 0, 92, 64, 24, 64]), b2, { clip: b });
    mark(R, o.mark, 64, 32, 19, C.bone); R.line(P().m(18, 18).l(26, 24).m(106, 44).l(116, 50).m(108, 16).l(116, 12), shade(col, -0.5), 1.3, { a: 0.6 });
    glint(R, P().rr(16, 9, 100, 4, 2), 0.35, b);
  }) };
D.fd_yokan = { w: 112, h: 76, v: 1, draw(R, W, H, o) { // block of bean jelly, two slices cut
  const col = tintOr(o.tint, '#4e2a2c'), b2 = tintOr(o.tint2, '#b8a468');
  R.part(P().rp([2, 58, 98, 50, 110, 64, 14, 75], 3), shade(b2, -0.1), { d: 4 }); R.line(P().m(8, 63).l(102, 55).m(12, 69).l(106, 60), shade(b2, -0.45), 1, { a: 0.5 });
  const T = (x) => { R.part(P().poly([x, 26, x + 10, 24, x + 24, 38, x + 24, 63, x + 14, 65, x, 50]), shade(col, -0.15), { d: 3 }); R.part(P().rp([x, 26, x + 14, 40, x + 14, 65, x, 50], 1.5), shade(col, 0.12), { d: 3, hw: 1.4 }); };
  R.part(P().poly([34, 16, 88, 8, 106, 24, 52, 33]), shade(col, 0.14), { d: 2, hw: 1.4 }); const s = R.part(P().poly([52, 33, 106, 24, 106, 50, 52, 60]), col, { d: 5 }); R.part(P().poly([34, 16, 52, 33, 52, 60, 34, 42]), shade(col, 0.06), { d: 3 });
  R.part(P().poly([70, 11, 88, 8, 106, 24, 106, 50, 88, 53.4, 88, 27]), b2, { d: 4, hw: 1.2 }); mark(R, o.mark, 97, 39, 8, shade(col, 0)); glint(R, P().poly([40, 17, 62, 13.6, 66, 17, 44, 20.6]), 0.3); glint(R, P().poly([55, 36, 84, 31, 84, 34, 55, 39]), 0.2, s);
  T(20); T(4);
}};
D.fd_mochi = { w: 100, h: 84, v: 2, draw: byV(
  (R, o) => { // two round cakes, one cut open
    const col = tintOr(o.tint, '#e0d8c6'), b2 = tintOr(o.tint2, '#5a2f30');
    R.part(P().rp([4, 62, 90, 58, 97, 74, 12, 82], 4), '#c9b98f', { d: 4 });
    R.part(P().m(40, 40).c(40, 4, 96, 4, 96, 40).c(97, 62, 40, 64, 40, 40).z(), shade(col, -0.05), { d: 9 }); mark(R, o.mark, 70, 26, 10, shade(col, -0.55), { a: 0.75 });
    R.part(P().m(4, 52).c(2, 16, 58, 14, 60, 50).c(62, 74, 6, 78, 4, 52).z(), col, { d: 7, ao: 0.4 });
    R.part(P().ell(35, 52, 24, 19), shade(col, 0.08), { d: 2.6, hw: 1.1, out: false }); R.part(P().ell(35, 53, 17.5, 13), b2, flat({ d: 4, hw: 1.2 })); R.fill(P().ell(30, 50, 2.6, 2).ell(40, 56, 3, 2).ell(37, 47, 2, 1.6), shade(b2, 0.35), { a: 0.7 });
  },
  (R, o) => { // three dumplings in leaves, hanging from one cord
    const col = tintOr(o.tint, '#7c8a4a'), b2 = tintOr(o.tint2, '#c9b27a');
    R.tube(P().m(20, 22).c(24, 4, 40, 4, 50, 3).c(60, 4, 76, 4, 80, 22).m(50, 3).l(50, 22), b2, 4);
    for (const [x, k] of [[20, -0.1], [80, -0.04], [50, 0.06]]) {
      const s = R.part(P().m(x - 8, 12).l(x, 17).l(x + 8, 12).l(x + 5, 24).c(x + 23, 34, x + 23, 58, x + 5, 68).l(x + 9, 82).l(x, 77).l(x - 9, 82).l(x - 5, 68).c(x - 23, 58, x - 23, 34, x - 5, 24).z(), shade(col, k), { d: 7, ao: 0.4 });
      R.line(P().m(x, 26).l(x, 66).m(x - 4, 26).q(x - 14, 46, x - 4, 66).m(x + 4, 26).q(x + 14, 46, x + 4, 66), shade(col, -0.5), 1, { a: 0.55, clip: s });
      R.tube(P().m(x - 5, 24).l(x + 5, 24).m(x - 17, 46).l(x + 17, 46).m(x - 5, 68).l(x + 5, 68), b2, 3.6);
    }
    if (o.mark) mark(R, o.mark, 50, 46, 7, C.bone);
  }) };
D.fd_candy = { w: 100, h: 86, v: 3, draw: byV(
  (R, o) => { // open tin of drops
    const col = tintOr(o.tint, '#8f3f35'), b2 = tintOr(o.tint2, C.gold);
    R.part(P(-0.25, 66, 26).ell(64, 26, 34, 24), b2, { d: 5 }); const l = R.part(P(-0.25, 66, 26).ell(64, 26, 28, 19), col, { d: 3, hw: 1.2, out: false }); mark(R, o.mark, 66, 22, 13, C.bone, { clip: l });
    R.part(cyl(42, 50, 66, 40, 17), col, { d: 7, ao: 0.45 }); R.part(P().ell(42, 50, 40, 17), b2, { d: 2.4 }); R.fill(P().ell(42, 51, 34, 13.4), '#2c2320', { a: 0.9 });
    const cs = ['#c9553c', '#d9a93c', '#7fa65a', '#d9d2bc', '#b3678a']; let i = 0;
    for (const [x, y] of [[20, 51], [34, 57], [50, 57], [64, 52], [28, 46], [42, 48], [56, 45]]) R.part(P().ell(x, y, 7.6, 5.8), cs[i++ % 5], { d: 2.4, hw: 1.2, out: false });
  },
  (R, o) => { // wrapped sweets
    const col = tintOr(o.tint, '#4a332a'), b2 = tintOr(o.tint2, C.gold);
    for (const [x, y, a, c, d] of [[34, 24, -0.35, shade(col, 0.18), b2], [66, 40, 0.3, b2, col], [34, 62, 0.1, col, b2]]) {
      const T = () => P(a, x, y); R.part(T().poly([x - 13, y, x - 32, y - 14, x - 27, y - 3, x - 34, y + 3, x - 28, y + 12]).poly([x + 13, y, x + 32, y - 13, x + 28, y - 2, x + 34, y + 4, x + 27, y + 13]), c, { d: 3, ao: 0.4 });
      const s = R.part(T().ell(x, y, 19, 15.5), c, { d: 6, ao: 0.4 }); R.fill(T().poly([x - 5, y - 18, x + 5, y - 18, x + 1, y + 18, x - 9, y + 18]), d, { clip: s }); glint(R, T().ell(x - 7, y - 7, 5, 2.4, false, -0.5), 0.45, s);
    }
    if (o.mark) { R.fill(P().circ(34, 62, 9.4), C.paper); mark(R, o.mark, 34, 62, 7.4, shade(col, -0.1)); }
  },
  (R, o) => { // little sliding box
    const col = tintOr(o.tint, '#c9a24a'), b2 = tintOr(o.tint2, '#6d3524'), T = () => P(-0.22, 50, 43);
    R.part(T().rr(46, 16, 50, 54, 2), C.paper, { d: 5 }); R.part(T().rr(70, 21, 21, 20, 3).rr(70, 45, 21, 20, 3), '#a4662f', { d: 4, hw: 1.3, ao: 0.3, out: false });
    R.part(T().poly([4, 78, 66, 78, 66, 72, 4, 72]), shade(col, -0.4), { d: 2 }); const b = R.part(T().rr(4, 12, 62, 62, 2), col, { d: 7, ao: 0.4 });
    R.fill(T().rect(4, 18, 62, 5).rect(4, 63, 62, 5), b2, { clip: b }); R.part(T().circ(35, 43, 17), b2, { d: 3, hw: 1, out: false }); mark(R, o.mark, 34.5, 46, 12, C.bone, { rot: -0.22 });
  }) };
D.fd_jar = { w: 72, h: 94, v: 3, draw: byV(
  (R, o) => { // honey, jam: cloth over the lid
    const col = tintOr(o.tint, '#d0892a'), b2 = tintOr(o.tint2, '#a8503c');
    R.glow(36, 60, 40, col, 0.18); R.part(P().rr(8, 34, 56, 55, 10), col, flat({ d: 9, hw: 1.6 }));
    const g = R.part(P().rr(4, 26, 64, 66, 13), '#d9d2b4', { alpha: 0.28, d: 5, hl: 0.9 });
    R.part(P().rr(19, 47, 34, 28, 3), C.paper, { d: 3, hw: 1, ao: 0.2, out: false }); mark(R, o.mark, 36, 61, 11, shade(col, -0.4));
    R.part(P().rp([10, 4, 62, 4, 70, 30, 60, 27, 50, 32, 36, 28, 22, 32, 12, 27, 2, 30], [8, 8, 2, 4, 4, 4, 4, 4, 2]), b2, { d: 6, ao: 0.35 }); R.line(P().m(8, 12).l(64, 12).m(22, 4).l(18, 30).m(36, 4).l(36, 28).m(50, 4).l(54, 30), C.paper, 1.6, { a: 0.4 });
    R.tube(P().m(6, 21).q(36, 25, 66, 21), C.kraft, 3); glint(R, P().rr(8, 40, 4, 44, 2), 0.5, g);
  },
  (R, o) => { // pickles standing in brine
    const col = tintOr(o.tint, '#6f7f3a'), b2 = tintOr(o.tint2, C.steel);
    R.part(P().rr(8, 26, 56, 63, 8), shade(col, -0.45), flat({ d: 6 }));
    const s = P(), t = P(); [[9, 34, -0.05], [22, 30, 0.04], [36, 32, -0.04], [49, 33, 0.06]].forEach(([x, y, a], i) => (i % 2 ? s : t).rr(x, y, 14, 53, 7));
    R.part(t, col, flat({ d: 4, hw: 1.3 })); R.part(s, shade(col, 0.14), flat({ d: 4, hw: 1.3 })); R.line(P().m(8, 29).l(64, 29), shade(col, 0.6), 1.3, { a: 0.7 });
    const g = R.part(P().rr(4, 18, 64, 74, 10), GLASS, { alpha: 0.2, d: 4, hl: 0.9 });
    R.part(P().rr(6, 2, 60, 18, 4), b2, { d: 5, tex: R.lod > 40 ? grooveTex : null }); if (o.mark) { R.part(P().rr(18, 48, 36, 28, 2), C.paper, { d: 2.5, hw: 1, ao: 0.3, out: false }); mark(R, o.mark, 36, 62, 11, shade(col, -0.35)); }
    glint(R, P().rr(8, 26, 4, 58, 2), 0.5, g);
  },
  (R, o) => { // small round things under a cork
    const col = tintOr(o.tint, '#d8603a'), b2 = tintOr(o.tint2, col);
    R.part(P().rr(8, 34, 56, 55, 14), shade(col, -0.4), flat({ d: 6 }));
    const a = P(), c = P(); let i = 0; for (const [x, y] of [[18, 82], [30, 84], [43, 84], [55, 80], [13, 71], [25, 72], [37, 73], [49, 71], [60, 68], [18, 60], [31, 61], [43, 60], [55, 57], [13, 49], [25, 49], [37, 49], [50, 47], [31, 40], [44, 38], [58, 44]]) (i++ % 2 ? a : c).circ(x, y, 6);
    R.part(a, col, flat({ d: 2.6, hw: 1.3 })); R.part(c, b2, flat({ d: 2.6, hw: 1.3 }));
    const g = R.part(P().rp([18, 18, 54, 18, 54, 26, 69, 38, 69, 92, 3, 92, 3, 38, 18, 26], [2, 2, 3, 12, 13, 13, 12, 3]), GLASS, { alpha: 0.2, d: 4, hl: 0.9 });
    R.part(P().rp([18, 2, 54, 2, 51, 21, 21, 21], 3), '#b08a58', { d: 5, tex: stippleTex }); glint(R, P().rr(7, 42, 4, 42, 2), 0.55, g);
    if (o.mark) { R.part(P().circ(38, 66, 13), C.paper, { d: 2.4, hw: 1, ao: 0.3, out: false }); mark(R, o.mark, 38, 66, 9, shade(col, -0.4)); }
  }) };
D.fd_crock = { w: 90, h: 94, v: 2, draw: byV(
  (R, o) => { // glazed crock, paper lid
    const col = tintOr(o.tint, '#7b4a2c'), b2 = tintOr(o.tint2, C.paper);
    const b = R.part(P().sm([20, 20, 70, 20, 92, 40, 82, 90, 45, 96, 8, 90, -2, 40]), col, { d: 12 });
    R.fill(P().m(0, 48).l(0, 22).l(90, 22).l(90, 46).c(80, 62, 76, 44, 66, 54).c(56, 70, 50, 46, 40, 52).c(28, 62, 22, 46, 14, 56).c(8, 60, 4, 52, 0, 48).z(), shade(col, -0.4), { a: 0.75, clip: b });
    R.part(P().rp([18, 4, 72, 4, 80, 26, 68, 23, 56, 28, 45, 24, 33, 28, 22, 23, 10, 26], [9, 9, 2, 4, 4, 4, 4, 4, 2]), b2, { d: 5, ao: 0.4 }); R.tube(P().m(15, 18).q(45, 23, 75, 18), C.kraft, 3.4);
    R.part(P().rp([30, 44, 60, 44, 60, 78, 30, 78], 2), C.paper, { d: 3, hw: 1, ao: 0.3, out: false }); mark(R, o.mark, 45, 61, 12, RED); glint(R, P().sm([14, 38, 20, 34, 16, 60, 11, 66]), 0.3, b);
  },
  (R, o) => { // cooper's tub
    const col = tintOr(o.tint, '#b98d55'), b2 = tintOr(o.tint2, '#8a5a30');
    const b = R.part(P().m(4, 26).e(45, 26, 41, 13, PI, TAU).l(79, 82).e(45, 82, 34, 11, 0, PI).z(), col, { d: 10 });
    R.line(P().m(16, 34).l(20, 88).m(29, 38).l(31, 92).m(45, 39).l(45, 93).m(61, 38).l(59, 92).m(74, 34).l(70, 88), shade(col, -0.5), 1.1, { a: 0.6, clip: b });
    for (const [y, rx] of [[46, 38.4], [72, 35.2]]) R.part(band(45, y, y + 6, rx, 12), '#8b7a3e', { d: 2.4, hw: 1.1, out: false });
    R.part(P().ell(45, 26, 41, 13), shade(col, 0.1), { d: 2.4 }); R.part(P().ell(45, 27, 35, 10), b2, { d: 4, hw: 1.2, out: false, inset: true }); R.line(P().m(22, 27).q(36, 22, 44, 27).q(54, 32, 68, 26), shade(b2, 0.4), 1.6, { a: 0.6 });
    R.tube(P().m(58, 26).l(84, 4), '#a87e4a', 6); R.part(P(-0.7, 56, 27).ell(56, 27, 10, 6), '#a87e4a', { d: 2.4, hw: 1 }); if (o.mark) mark(R, o.mark, 45, 62, 9, shade(col, -0.65));
  }) };
D.fd_cup = { w: 88, h: 90, v: 2, draw: byV(
  (R, o) => { // tall noodle cup, lid half off
    const col = tintOr(o.tint, '#3e6f8a'), b2 = tintOr(o.tint2, C.paper);
    R.part(P().sm([46, 14, 78, -4, 88, 8, 80, 22]), '#c3c8bf', { d: 3 });
    const b = R.part(P().m(4, 20).e(42, 20, 38, 11, PI, TAU).l(70, 82).e(42, 82, 28, 7, 0, PI).z(), b2, { d: 10 });
    R.fill(P().m(0, 34).e(42, 32, 42, 12, PI, 0, true).l(84, 62).e(42, 60, 42, 12, 0, PI).z(), col, { clip: b }); mark(R, o.mark, 42, 55, 14.5, C.bone);
    R.part(P().ell(42, 20, 38, 11), shade(b2, 0.1), { d: 2.4 }); R.part(P().ell(42, 20.6, 33, 8.6), '#d9ab52', { d: 2, hw: 1, out: false }); R.line(P().m(16, 20).q(24, 14, 32, 20).q(40, 27, 48, 19).q(56, 12, 66, 20).m(22, 25).q(32, 18, 42, 24).q(52, 29, 62, 23), '#8f6420', 1.3, { a: 0.7 });
    R.part(P().m(4, 19).e(42, 19, 38, 11, PI, PI * 1.72).q(38, 20, 20, 26).z(), '#d2cdba', { d: 3, hw: 1.2 });
  },
  (R, o) => { // bowl with a printed lid
    const col = tintOr(o.tint, '#b5452f'), b2 = tintOr(o.tint2, C.paper);
    const b = R.part(P().m(2, 30).l(86, 30).c(84, 62, 70, 74, 64, 84).l(24, 84).c(18, 74, 4, 62, 2, 30).z(), col, { d: 11 });
    R.line(P().m(8, 50).q(44, 66, 80, 50), b2, 4, { u: true, a: 0.85, clip: b }); R.line(P().m(11, 57).q(44, 73, 77, 57), b2, 1.6, { u: true, a: 0.7, clip: b });
    R.part(P().ell(44, 28, 43, 19), shade(b2, -0.06), { d: 4 }); const l = R.part(P().ell(44, 26, 38, 16), b2, { d: 2, hw: 1, out: false }); R.fill(P().m(4, 26).l(84, 26).l(84, 46).l(4, 46).z(), col, { a: 0.9, clip: l }); R.part(P().ell(44, 26, 16, 11), C.gold, { d: 2, hw: 1, out: false }); mark(R, o.mark, 44, 26, 9, shade(col, -0.3));
  }) };
D.fd_noodle = { w: 100, h: 86, v: 2, draw: byV(
  (R, o) => { // block of noodles sticking out of the packet
    const col = tintOr(o.tint, '#b8432e'), b2 = tintOr(o.tint2, C.paper), T = () => P(-0.18, 50, 43);
    R.part(T().rr(46, 14, 50, 60, 7), '#d3a552', { d: 6 }); const n = P(-0.18, 50, 43); for (let y = 19; y < 72; y += 7) { n.m(48, y); for (let x = 48; x < 94; x += 10) n.q(x + 2.5, y - 5, x + 5, y).q(x + 7.5, y + 5, x + 10, y); } R.line(n, '#8c5f1f', 1.3, { a: 0.7 });
    const b = R.part(T().rp([3, 8, 60, 8, 66, 18, 60, 28, 67, 39, 60, 50, 67, 62, 61, 80, 3, 80], 1), col, { d: 8, ao: 0.4 });
    R.line(T().m(9, 8).l(9, 80), OUTLINE, 1.2, { a: 0.45, clip: b }); R.fill(T().rect(9, 58, 60, 12), b2, { clip: b }); mark(R, o.mark, 33, 38, 15, b2, { rot: -0.18 }); glint(R, T().rr(14, 13, 44, 3, 1.5), 0.35, b);
  },
  (R, o) => { // bundles of dry noodles
    const col = tintOr(o.tint, '#ddd0ab'), b2 = tintOr(o.tint2, '#7a3f4e');
    for (const [y, dx, k] of [[8, 6, -0.12], [32, -2, 0], [56, 3, -0.05]]) {
      const s = R.part(P().rp([4 + dx, y, 94 + dx, y, 96 + dx, y + 11, 94 + dx, y + 23, 4 + dx, y + 23, 2 + dx, y + 11], 3), shade(col, k), { d: 6, ao: 0.35 });
      const n = P(); for (let i = 1; i < 6; i++) n.m(3 + dx, y + i * 3.8).l(95 + dx, y + i * 3.8); R.line(n, shade(col, -0.45), 0.9, { a: 0.6, clip: s });
      R.part(P().rr(42 + dx, y - 1.5, 15, 26, 2), b2, { d: 4, hw: 1.2 });
    }
    if (o.mark) mark(R, o.mark, 47.5, 43.5, 6, C.bone);
  }) };
D.fd_oni = { w: 98, h: 88, v: 2, draw: byV(
  (R, o) => { // rice triangle with seaweed
    const col = tintOr(o.tint, '#e3dfd2'), b2 = tintOr(o.tint2, '#c8674a');
    R.part(P().rp([62, 10, 97, 72, 88, 80, 44, 80], [12, 9, 6, 8]), shade(col, -0.16), { d: 7 });
    const T = () => P(), r = R.part(P().rp([40, 3, 82, 76, 78, 85, 4, 85, 0, 76], [16, 8, 7, 7, 8]), col, { d: 9, ao: 0.4 });
    if (R.lod > 26) { const g = P(); for (let i = 0; i < 20; i++) g.ell(12 + hash(i) * 56, 26 + hash(i + 50) * 54, 3, 1.5, false, hash(i + 9) * 3); R.fill(g, shade(col, -0.35), { a: 0.35, clip: r }); }
    R.part(P().rp([24, 46, 58, 46, 62, 86, 20, 86], [2, 2, 3, 3]), '#25352d', { d: 5, hw: 1.2, out: false, tex: weaveTex }); R.part(P().ell(40, 24, 8, 6), b2, { d: 3, hw: 1.1, out: false }); if (o.mark) mark(R, o.mark, 41, 66, 10, '#8fa58c');
  },
  (R, o) => { // parcel of bamboo sheath
    const col = tintOr(o.tint, '#c2a468'), b2 = tintOr(o.tint2, '#7c6a3c'), T = () => P(-0.12, 49, 46);
    const b = R.part(T().rp([5, 24, 93, 20, 97, 74, 90, 80, 8, 82, 1, 74], 6), col, { d: 9 });
    R.line(T().m(8, 34).l(92, 30).m(6, 46).l(94, 42).m(6, 70).l(94, 66), shade(col, -0.4), 1, { a: 0.55, clip: b }); R.fill(T().ell(20, 62, 6, 3).ell(74, 34, 7, 3).ell(84, 58, 4, 5).ell(34, 40, 4, 2), shade(col, -0.45), { a: 0.6, clip: b });
    R.part(T().poly([5, 24, 40, 22, 26, 58, 4, 70]), shade(col, 0.1), { d: 4, hw: 1.2, ao: 0.3, out: false }); R.part(T().poly([93, 20, 62, 21, 74, 56, 96, 66]), shade(col, 0.04), { d: 4, hw: 1.2, ao: 0.3, out: false });
    R.tube(T().m(1, 52).l(97, 48), b2, 5); R.tube(T().m(49, 21).l(50, 81), b2, 5); R.tube(T().m(50, 50).c(34, 28, 30, 48, 50, 50).c(68, 28, 74, 46, 50, 50).m(50, 50).l(40, 66).m(50, 50).l(62, 64), b2, 4);
  }) };
D.fd_bento = { w: 104, h: 86, v: 2, draw: byV(
  (R, o) => { // aluminium lunch box, open
    const col = tintOr(o.tint, '#a9b0aa'), b2 = tintOr(o.tint2, '#a83a34');
    R.part(P().rr(3, 12, 98, 70, 12), col, { d: 8 }); R.part(P().rr(9, 17, 86, 56, 8), '#3b4442', flat({ d: 4, hw: 1, inset: true }));
    const r = R.part(P().rr(11, 19, 52, 52, 7), '#e2ded1', { d: 5, hw: 1.1, out: false }); if (R.lod > 26) { const g = P(); for (let i = 0; i < 16; i++) g.ell(16 + hash(i) * 42, 24 + hash(i + 30) * 42, 2.8, 1.4, false, hash(i + 5) * 3); R.fill(g, '#a9a28c', { a: 0.5, clip: r }); }
    R.part(P().circ(37, 45, 9), b2, { d: 3, hw: 1.2, ao: 0.3, out: false });
    R.part(P().rr(66, 20, 27, 15, 4), '#d9b34a', { d: 4, hw: 1.2, out: false }); R.part(P().rr(66, 38, 27, 17, 5), '#c37a4c', { d: 4, hw: 1.2, out: false }); R.line(P().m(68, 43).l(91, 43).m(68, 49).l(91, 49), '#f0c8a0', 1.4, { a: 0.6 }); R.part(P().rr(66, 58, 27, 13, 5), '#58743c', { d: 3, hw: 1.2, out: false });
    R.part(P().rr(2, 2, 100, 9, 4), C.wood, { d: 3 }); R.line(P().m(6, 6.5).l(98, 6.5), OUTLINE, 1.2, { a: 0.6 });
  },
  (R, o) => { // boxes in a wrapping cloth
    const col = tintOr(o.tint, '#5a4a78'), b2 = tintOr(o.tint2, '#d9c9a0');
    const b = R.part(P().rp([6, 34, 98, 34, 102, 78, 94, 85, 10, 85, 2, 78], [8, 8, 6, 5, 5, 6]), col, { d: 10 });
    R.fill(P().circ(18, 68, 5).circ(34, 76, 5).circ(86, 68, 5).circ(70, 76, 5).circ(12, 46, 4).circ(92, 46, 4), b2, { a: 0.7, clip: b }); R.part(P().poly([6, 36, 52, 26, 98, 36, 52, 76]), shade(col, 0.08), { d: 6, hw: 1.3, out: false });
    R.part(P().sm([50, 32, 34, 4, 14, 4, 8, 20, 30, 34]), col, { d: 6, ao: 0.4 }); R.part(P().sm([54, 32, 70, 2, 92, 4, 96, 20, 74, 34]), shade(col, 0.06), { d: 6, ao: 0.4 }); R.part(P().sm([40, 26, 52, 20, 64, 26, 63, 40, 52, 44, 41, 40]), shade(col, 0.12), { d: 5, ao: 0.4 });
    R.line(P().m(20, 12).q(34, 20, 44, 28).m(86, 12).q(72, 20, 60, 28), shade(col, -0.5), 1.4, { a: 0.6 }); mark(R, o.mark, 52, 58, 11, b2);
  }) };
D.fd_brick = { w: 100, h: 82, v: 1, draw(R, W, H, o) { // vacuum-packed emergency food
  const col = tintOr(o.tint, '#c46a2c'), b2 = tintOr(o.tint2, C.bone);
  R.part(P().poly([64, 32, 95, 17, 95, 57, 64, 80]), shade(col, -0.3), { d: 4 }); R.part(P().poly([5, 24, 40, 8, 95, 17, 64, 32]), shade(col, 0.16), { d: 3 });
  const f = R.part(P().rp([5, 24, 64, 32, 64, 80, 5, 70], 2), col, { d: 7 });
  R.part(P().poly([12, 34, 57, 40, 57, 60, 12, 53]), b2, { d: 2.4, hw: 1, out: false }); mark(R, o.mark, 34.5, 47, 9.5, shade(col, -0.3), { rot: 0.12 }); R.line(P().m(14, 62).l(54, 69), b2, 1.6, { a: 0.7 });
  R.part(P().poly([40, 8, 52, 10, 76, 26, 64, 32]), shade(col, -0.1), { d: 2, hw: 1.1, out: false }); R.line(P().m(8, 27).l(20, 31).m(58, 76).l(50, 72).m(70, 36).l(88, 26).m(70, 70).l(86, 58), shade(col, 0.5), 1.1, { a: 0.5 }); glint(R, P().poly([7, 27, 12, 28, 12, 68, 7, 67]), 0.3, f);
}};
D.fd_ration = { w: 146, h: 74, v: 2, draw: byV(
  (R, o) => { // cardboard box with stencils and a strap
    const col = tintOr(o.tint, C.kraft), b2 = tintOr(o.tint2, C.oliveD);
    R.part(P().poly([3, 20, 20, 4, 143, 4, 126, 20]), shade(col, 0.12), { d: 3 }); R.part(P().poly([126, 20, 143, 4, 143, 54, 126, 71]), shade(col, -0.3), { d: 4 });
    const f = R.part(P().rect(3, 20, 123, 51), col, { d: 7 }); R.fill(P().rect(3, 58, 123, 8), b2, { clip: f }); mark(R, o.mark, 36, 39, 15, b2);
    R.line(P().m(62, 32).l(86, 32).m(62, 40).l(80, 40).m(62, 48).l(86, 48), b2, 2, { a: 0.8 }); R.part(P().rect(94, 20, 11, 51), shade(b2, 0.1), { d: 3, hw: 1.1, ao: 0.3 }); R.part(P().poly([94, 20, 105, 20, 122, 4, 111, 4]), shade(b2, 0.2), { d: 2, hw: 1 }); R.part(P().rr(91, 38, 17, 11, 2), C.steel, { d: 2.4, hw: 1, out: false });
  },
  (R, o) => { // sealed tray pack
    const col = tintOr(o.tint, C.ranger), b2 = tintOr(o.tint2, C.bone);
    const b = R.part(P().rp([3, 12, 143, 8, 145, 64, 5, 70], 6), col, { d: 8 }); R.line(P().m(14, 12).l(16, 69).m(132, 9).l(134, 64), OUTLINE, 1.2, { a: 0.45, clip: b });
    R.part(P().rr(22, 17, 60, 45, 6), shade(col, 0.1), { d: 6, hw: 1.3, out: false }); R.part(P().rr(88, 17, 38, 20, 5).rr(88, 41, 38, 21, 5), shade(col, 0.1), { d: 5, hw: 1.3, out: false });
    R.part(P().rr(30, 26, 44, 27, 2), b2, { d: 2.4, hw: 1, out: false }); mark(R, o.mark, 52, 39.5, 11, shade(col, -0.35)); R.line(P().m(94, 25).l(118, 25).m(94, 49).l(112, 49), b2, 1.6, { a: 0.6 }); R.fill(P().poly([145, 30, 139, 33, 145, 36]), OUTLINE, { a: 0.8 });
  }) };
D.fd_bread = { w: 104, h: 84, v: 2, draw: byV(
  (R, o) => { // dark loaf with a cut end
    const col = tintOr(o.tint, '#7a4a28'), b2 = tintOr(o.tint2, '#c39a62');
    const b = R.part(P().m(6, 64).c(-4, 30, 20, 14, 48, 12).c(80, 6, 104, 24, 98, 56).c(96, 78, 70, 78, 50, 78).c(30, 80, 10, 82, 6, 64).z(), col, { d: 11 });
    R.line(P().m(40, 18).q(54, 26, 52, 40).m(58, 14).q(72, 24, 70, 38).m(76, 15).q(88, 24, 86, 36), '#d9b57c', 3.4, { a: 0.75, clip: b }); R.fill(P().ell(60, 22, 5, 2).ell(80, 30, 4, 2).ell(48, 30, 3, 1.6), '#eadfc4', { a: 0.5 });
    R.part(P().ell(24, 52, 20, 26, false, 0.1), b2, { d: 4, hw: 1.3, ao: 0.3 }); R.fill(P().ell(18, 44, 2.4, 1.8).ell(28, 40, 2, 1.6).ell(20, 58, 2.6, 2).ell(30, 60, 2, 1.8).ell(26, 50, 1.6, 1.4).ell(16, 66, 1.8, 1.4), shade(b2, -0.45), { a: 0.7 }); if (o.mark) mark(R, o.mark, 74, 56, 10, shade(col, -0.5), { a: 0.8 });
  },
  (R, o) => { // sweet bun in a clear bag
    const col = tintOr(o.tint, '#b06a2c'), b2 = tintOr(o.tint2, '#a83f34');
    R.part(P().ell(52, 48, 37, 29), col, flat({ d: 11, hw: 2 })); R.fill(P().ell(44, 32, 17, 6, false, -0.2), '#e2a860', { a: 0.75 }); const s = P(); for (let i = 0; i < 9; i++) s.ell(46 + hash(i) * 26, 32 + hash(i + 20) * 14, 1.7, 1); R.fill(s, '#2c241d', { a: 0.85 });
    const z = [2, 10]; for (let y = 10; y < 74; y += 8) z.push(6, y + 4, 2, y + 8); z.push(18, 78, 52, 83, 86, 78); for (let y = 74; y > 10; y -= 8) z.push(102, y, 98, y - 4); z.push(102, 10, 86, 6, 52, 3, 18, 6);
    const g = R.part(P().poly(z), GLASS, { alpha: 0.24, d: 5, hl: 0.9 }); R.line(P().m(12, 9).l(12, 76).m(92, 9).l(92, 76), OUTLINE, 1.1, { a: 0.5, clip: g }); R.part(P().rr(32, 50, 40, 20, 3), b2, { d: 3, hw: 1, ao: 0.25, out: false }); mark(R, o.mark, 52, 60, 8.6, C.bone); glint(R, P().poly([18, 12, 32, 10, 22, 34, 16, 36]).poly([82, 60, 88, 48, 88, 68, 80, 74]), 0.4, g);
  }) };
D.fd_fruit = { w: 92, h: 92, v: 3, draw: byV(
  (R, o) => { // citrus, one half peeled
    const col = tintOr(o.tint, '#d9822b'), b2 = tintOr(o.tint2, '#5f7f3a');
    const a = R.part(P().ell(58, 34, 32, 29), shade(col, -0.05), { d: 10 }); R.fill(P().circ(48, 26, 1.4).circ(58, 20, 1.4).circ(70, 30, 1.4).circ(64, 42, 1.4), shade(col, -0.4), { a: 0.6, clip: a }); R.part(P().m(56, 8).c(66, -8, 84, -2, 88, 4).c(80, 12, 66, 14, 56, 8).z(), b2, { d: 4 });
    R.part(P().sm([2, 70, 10, 46, 26, 62, 34, 46, 50, 60, 68, 58, 66, 78, 46, 90, 16, 88]), col, { d: 6, ao: 0.4 }); R.part(P().ell(36, 64, 25, 20), '#e8b05a', { d: 5, hw: 1.3, out: false }); R.line(P().m(36, 64).l(14, 56).m(36, 64).l(26, 47).m(36, 64).l(46, 46).m(36, 64).l(59, 58).m(36, 64).l(56, 76).m(36, 64).l(38, 83).m(36, 64).l(17, 76), '#f4e3bb', 1.8, { a: 0.85 });
    if (o.mark) mark(R, o.mark, 66, 34, 8, C.bone, { a: 0.8 });
  },
  (R, o) => { // dried persimmons on a cord
    const col = tintOr(o.tint, '#a4582c'), b2 = tintOr(o.tint2, '#c7b07a');
    R.tube(P().m(34, 1).c(30, 30, 38, 60, 30, 84), b2, 3.6); R.tube(P().m(34, 1).c(48, 24, 62, 40, 64, 72), b2, 3.6);
    for (const [x, y, k] of [[26, 26, 0.02], [60, 36, -0.06], [30, 54, -0.04], [66, 64, 0.04], [28, 80, 0]]) { const s = R.part(P().m(x, y - 13).c(x + 20, y - 14, x + 18, y + 8, x, y + 13).c(x - 18, y + 8, x - 20, y - 14, x, y - 13).z(), shade(col, k), { d: 6, hw: 1.5, ao: 0.35 }); R.part(P().rp([x - 7, y - 12, x, y - 16, x + 7, y - 12, x, y - 8], 2), '#5c5a34', { d: 1.6, hw: 0.9 }); R.fill(P().ell(x + 4, y + 2, 6, 5), '#e8ddc8', { a: 0.4, clip: s }); }
  },
  (R, o) => { // apple
    const col = tintOr(o.tint, '#a8382e'), b2 = tintOr(o.tint2, '#d8b45a');
    R.tube(P().m(46, 24).c(46, 14, 50, 8, 56, 3), C.wood, 4.6); const s = R.part(P().m(46, 24).c(60, 8, 92, 16, 90, 48).c(88, 78, 66, 96, 46, 86).c(26, 96, 4, 78, 2, 48).c(0, 16, 32, 8, 46, 24).z(), col, { d: 14 });
    R.fill(P().sm([56, 40, 78, 36, 80, 66, 60, 82, 50, 62]), b2, { a: 0.35, clip: s }); R.fill(P().ell(46, 25, 13, 5), shade(col, -0.5), { a: 0.7, clip: s }); R.tube(P().m(46, 26).l(47, 18), C.wood, 4.6); R.part(P().m(50, 16).c(60, 0, 80, 2, 84, 8).c(76, 18, 62, 22, 50, 16).z(), '#6b8240', { d: 4 }); glint(R, P().ell(22, 38, 6, 12, false, 0.4), 0.4, s);
    if (o.mark) { R.part(P().ell(52, 58, 13, 11), C.paper, { d: 2, hw: 1, out: false }); mark(R, o.mark, 52, 58, 8, RED); }
  }) };
D.fd_imo = { w: 104, h: 84, v: 1, draw(R, W, H, o) { // flat slices of dried sweet potato, dusted white
  const col = tintOr(o.tint, '#c08a30'), b2 = tintOr(o.tint2, '#7d4a5e');
  for (const [x, y, a, k] of [[30, 34, -1.15, -0.14], [56, 30, -1.45, -0.05], [80, 38, -1.8, 0], [52, 62, -0.12, 0.08]]) {
    const T = () => P(a, x, y), out = [x - 34, y - 9, x - 24, y - 15, x + 14, y - 14, x + 33, y - 8, x + 36, y + 5, x + 24, y + 14, x - 20, y + 14, x - 36, y + 6];
    R.part(T().rp(out, [6, 8, 9, 5, 6, 8, 9, 5]), b2, { d: 3, ao: 0.4 }); const s = R.part(P(a, x, y, 0.88).rp(out, [6, 8, 9, 5, 6, 8, 9, 5]), shade(col, k), { d: 5, hw: 1.4, out: false });
    R.fill(T().ell(x - 12, y - 4, 13, 4, false, 0.1).ell(x + 14, y + 4, 11, 3.4, false, -0.15), '#f0dfb8', { a: 0.4, clip: s }); R.line(T().m(x - 22, y + 5).q(x, y, x + 22, y - 4), shade(col, -0.4), 1, { a: 0.5, clip: s });
  }
}};
D.fd_kama = { w: 110, h: 76, v: 2, draw: byV(
  (R, o) => { // steamed fish cake on its board
    const col = tintOr(o.tint, '#d8808a'), b2 = tintOr(o.tint2, '#e8e1d2');
    R.part(P().rp([6, 56, 92, 56, 108, 64, 108, 72, 22, 74, 6, 66], 2), '#c39a5e', { d: 4 });
    R.part(P().m(30, 60).l(30, 34).c(32, 8, 50, 6, 66, 4).l(80, 4).c(100, 6, 104, 24, 104, 60).z(), col, { d: 9 }); const f = R.part(P().m(4, 60).c(2, 20, 16, 6, 32, 6).c(50, 6, 60, 22, 58, 60).z(), col, { d: 3, hw: 1.2 }); R.part(P().m(9, 60).c(8, 26, 18, 13, 32, 13).c(45, 13, 54, 26, 53, 60).z(), b2, { d: 4, hw: 1, out: false });
    mark(R, o.mark, 31, 40, 10, col); R.line(P().m(70, 5).q(82, 24, 80, 60).m(86, 8).q(95, 28, 93, 60), shade(col, -0.45), 1.2, { a: 0.6 }); glint(R, P().rr(62, 10, 26, 3.4, 1.7), 0.35);
  },
  (R, o) => { // grilled fish tubes
    const col = tintOr(o.tint, '#d9bd8e'), b2 = tintOr(o.tint2, '#8a5228');
    for (const [y, a, k] of [[22, -0.12, -0.06], [52, -0.02, 0.04]]) { const T = () => P(a, 54, y), s = R.part(T().rr(12, y - 16, 94, 32, 9), shade(col, k), { d: 9, ao: 0.4 }); R.fill(T().sm([26, y - 16, 44, y - 16, 46, y + 2, 40, y + 16, 24, y + 14, 28, y]).sm([54, y - 14, 72, y - 17, 70, y, 74, y + 15, 56, y + 15, 58, y + 2]).sm([82, y - 14, 95, y - 14, 92, y, 96, y + 13, 84, y + 13]), b2, { a: 0.75, clip: s }); R.part(T().ell(13, y, 9, 16), shade(col, 0.12), { d: 3, hw: 1.2 }); R.part(T().ell(13, y, 4.6, 8.6), '#2c2018', flat({ d: 1, hl: 0.4, inset: true })); }
  }) };
D.fd_sausage = { w: 116, h: 84, v: 1, draw(R, W, H, o) { // fish sausages in film
  const col = tintOr(o.tint, '#c8553c'), b2 = tintOr(o.tint2, C.gold);
  for (const [y, k, m] of [[24, -0.1, 0], [54, 0.04, 1]]) { const T = () => P(-0.22, 58, y); R.part(T().poly([2, y - 8, 14, y - 3, 14, y + 3, 2, y + 9]).poly([114, y - 8, 102, y - 3, 102, y + 3, 114, y + 9]), shade(col, k + 0.2), { d: 2 }); const s = R.part(T().rr(12, y - 15, 92, 30, 13), shade(col, k), { d: 8, ao: 0.4 }); R.fill(T().rect(34, y - 16, 44, 32), b2, { clip: s }); if (m) mark(R, o.mark, 56, y + 0.6, 12, shade(col, -0.2), { rot: -0.22 }); R.part(T().rr(9, y - 5, 6, 10, 1.5).rr(101, y - 5, 6, 10, 1.5), C.steelL, { d: 2, hw: 0.9 }); glint(R, T().rr(20, y - 11, 76, 3.6, 1.8), 0.5, s); }
}};
D.fd_egg = { w: 100, h: 82, v: 1, draw(R, W, H, o) { // smoked eggs, one cut
  const col = tintOr(o.tint, '#a8713f'), b2 = tintOr(o.tint2, '#dd9a2e');
  R.part(P().ell(66, 28, 31, 25, false, -0.3), shade(col, -0.05), { d: 9 }); R.part(P().ell(30, 38, 28, 24, false, 0.25), col, { d: 9, ao: 0.4 }); glint(R, P().ell(22, 28, 8, 4, false, -0.5).ell(56, 15, 9, 4, false, -0.4), 0.35);
  R.part(P().ell(64, 58, 31, 21, false, -0.12), shade(col, -0.2), { d: 5, ao: 0.4 }); R.part(P().ell(63, 56, 27.5, 18, false, -0.12), '#e6e0d0', { d: 3, hw: 1.1, out: false }); R.part(P().ell(66, 56, 14, 11.5), b2, { d: 4, hw: 1.2, out: false }); if (o.mark) mark(R, o.mark, 28, 42, 9, shade(col, -0.5), { a: 0.8 });
}};
D.fd_cheese = { w: 100, h: 78, v: 1, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#d8ab4a'), b2 = tintOr(o.tint2, '#8c4a26');
  R.part(P().poly([4, 40, 62, 6, 96, 24, 96, 30, 6, 44]), shade(col, 0.16), { d: 3 }); const f = R.part(P().poly([4, 40, 84, 34, 84, 68, 4, 74]), col, { d: 6 }); R.part(P().m(84, 34).l(62, 6).c(86, 8, 98, 20, 97, 30).l(97, 60).l(84, 68).z(), b2, { d: 5 });
  R.part(P().poly([4, 40, 62, 6, 84, 34]), shade(col, 0.14), { d: 3, hw: 1.4, out: false }); R.part(P().ell(24, 58, 7, 6).ell(48, 50, 5, 4).ell(62, 62, 8, 5.6).ell(40, 66, 3.4, 2.6), shade(col, -0.35), flat({ d: 2.4, hw: 1.1, inset: true })); R.part(P().ell(52, 26, 7, 3.6).ell(34, 33, 4, 2), shade(col, -0.2), flat({ d: 2, hw: 1, inset: true })); if (o.mark) mark(R, o.mark, 90.5, 42, 6, C.bone); R.line(P().m(6, 72).l(82, 66), shade(b2, 0.1), 2, { a: 0.8, clip: f });
}};
D.fd_ham = { w: 152, h: 78, v: 1, draw(R, W, H, o) { // smoked leg in its net
  const col = tintOr(o.tint, '#8c3f2c'), b2 = tintOr(o.tint2, '#d8caa4');
  R.tube(P().m(112, 34).l(140, 22), '#ddd2b8', 11); R.part(P().circ(143, 15, 7).circ(147, 27, 7), '#ddd2b8', { d: 3, hw: 1.2 });
  const b = R.part(P().m(4, 40).c(2, 8, 40, 0, 72, 8).c(98, 14, 112, 20, 124, 24).c(130, 32, 126, 42, 116, 44).c(100, 54, 82, 76, 44, 75).c(16, 74, 4, 62, 4, 40).z(), col, { d: 13 });
  const n = P(); for (let i = 0; i < 8; i++) n.m(18 + i * 16, 0).l(-10 + i * 16, 78).m(-6 + i * 16, 0).l(30 + i * 16, 78); R.line(n, b2, 1.6, { a: 0.65, clip: b }); R.part(P().ell(18, 44, 13, 23, false, 0.08), '#c9786a', { d: 3, hw: 1.3, out: false }); R.part(P().ell(18, 42, 5, 6.5), '#e6dcc6', { d: 2, hw: 1, out: false }); R.line(P().m(10, 56).q(18, 62, 26, 56), '#f0d2c4', 1.8, { a: 0.7 });
  R.part(P(-0.1, 74, 44).rr(58, 32, 34, 25, 3), C.paper, { d: 3, hw: 1, ao: 0.35, out: false }); mark(R, o.mark, 75, 44, 10, shade(col, -0.2));
}};
D.fd_takuan = { w: 110, h: 76, v: 1, draw(R, W, H, o) { // pickled radish, sliced
  const col = tintOr(o.tint, '#d9b23a'), b2 = tintOr(o.tint2, '#7c8a4a');
  R.part(P().sm([90, 14, 104, 2, 110, 10, 102, 18, 108, 26, 96, 28]), b2, { d: 3 }); const b = R.part(P(-0.18, 60, 28).rp([28, 12, 92, 16, 102, 26, 100, 38, 90, 44, 28, 46], [6, 8, 6, 6, 8, 6]), col, { d: 9 }); R.line(P(-0.18, 60, 28).m(40, 18).q(60, 22, 90, 20).m(44, 38).q(66, 34, 94, 36), shade(col, -0.4), 1.2, { a: 0.55, clip: b });
  for (const [x, y] of [[36, 42], [26, 50], [15, 57]]) { R.part(P().ell(x + 3, y - 1, 13, 17, false, 0.2), shade(col, -0.2), { d: 2 }); R.part(P().ell(x, y, 13, 17, false, 0.2), shade(col, 0.16), { d: 3, hw: 1.3, ao: 0.3 }); } R.line(P().ell(15, 57, 7, 10, false, 0.2), shade(col, -0.25), 1.1, { a: 0.7 }); if (o.mark) mark(R, o.mark, 72, 28, 8, shade(col, -0.5));
}};

// ----- drinks
D.fd_dcan = { w: 56, h: 100, v: 3, draw: byV(
  (R, o) => { // long can
    const col = tintOr(o.tint, '#4d8a4a'), b2 = tintOr(o.tint2, C.paper);
    R.part(P().rp([12, 6, 44, 6, 53, 18, 53, 88, 45, 97, 11, 97, 3, 88, 3, 18], [2, 2, 6, 5, 4, 4, 5, 6]), C.steelL, { d: 8 });
    const b = R.part(P().rp([5, 18, 51, 18, 53, 22, 53, 86, 3, 86, 3, 22], 3), col, { d: 9, out: false }); R.fill(P().poly([3, 62, 53, 40, 53, 58, 3, 80]), b2, { a: 0.95, clip: b }); mark(R, o.mark, 28, 45, 16, b2 === C.paper ? C.bone : b2); R.part(P().circ(28, 45, 0.1), col, flat({ d: 0 }));
    R.part(P().ell(28, 7, 17, 5), C.steelL, { d: 1.6, hw: 1 }); R.fill(P().ell(30, 7, 7, 2), C.gunD, { a: 0.7 }); glint(R, P().rr(8, 20, 4, 64, 2), 0.42, b);
  },
  (R, o) => { // small coffee can
    const col = tintOr(o.tint, '#5a3a28'), b2 = tintOr(o.tint2, C.gold);
    R.part(cyl(28, 18, 90, 25, 7), C.steelL, { d: 8 }); R.part(band(28, 22, 87, 25, 7), col, { d: 9, out: false }); R.part(band(28, 27, 31, 25, 7), b2, flat({ d: 3, hl: 0.5 })); R.part(band(28, 77, 82, 25, 7), b2, flat({ d: 3, hl: 0.5 }));
    R.part(P().circ(28, 58, 17), b2, { d: 3, hw: 1.1, out: false }); mark(R, o.mark, 28, 58, 12, shade(col, -0.1)); canTop(R, 28, 18, 25, 7, true); glint(R, P().rr(7, 36, 3.6, 40, 1.8), 0.35);
  },
  (R, o) => { // bottle-shaped can
    const col = tintOr(o.tint, '#2f3a3c'), b2 = tintOr(o.tint2, '#b98a3c');
    const b = R.part(P().rp([18, 16, 38, 16, 40, 24, 52, 38, 52, 92, 46, 98, 10, 98, 4, 92, 4, 38, 16, 24], [1, 1, 6, 9, 4, 4, 4, 4, 9, 6]), col, { d: 9 }); R.fill(P().rect(0, 46, 56, 34), b2, { clip: b }); mark(R, o.mark, 28, 63, 13.5, shade(col, -0.1)); R.line(P().m(4, 43).l(52, 43).m(4, 83).l(52, 83), b2, 1.6, { a: 0.8, clip: b });
    const c = R.part(P().rr(15, 2, 26, 16, 3), C.steelL, { d: 4 }); R.line(P().m(20, 5).l(20, 17).m(25, 5).l(25, 17).m(30, 5).l(30, 17).m(35, 5).l(35, 17), OUTLINE, 1, { a: 0.4, clip: c }); glint(R, P().rr(8, 40, 4, 52, 2), 0.35, b);
  }) };
D.fd_pet = { w: 48, h: 100, v: 2, draw: byV(
  (R, o) => { // ribbed water bottle
    const col = tintOr(o.tint, '#4f8fb0'), b2 = tintOr(o.tint2, C.paper), OUT = [17, 12, 31, 12, 32, 20, 45, 36, 43, 50, 45, 56, 45, 93, 39, 98, 9, 98, 3, 93, 3, 56, 5, 50, 3, 36, 16, 20];
    R.part(P().rp([6, 38, 42, 38, 42, 94, 6, 94], [8, 8, 5, 5]), '#8fbccb', flat({ d: 7, hw: 1.2 })); const g = R.part(P().rp(OUT, [1, 1, 5, 9, 4, 4, 4, 4, 4, 4, 4, 4, 9, 5]), '#bcd8dc', { alpha: 0.4, d: 5, hl: 0.9 });
    R.line(P().m(4, 81).l(44, 81).m(4, 87).l(44, 87).m(5, 92).l(43, 92), '#e4f1ee', 1.2, { a: 0.6, clip: g }); R.part(P().rect(3, 48, 42, 28), col, { d: 6, hw: 1, out: false }); R.fill(P().rect(3, 69, 42, 7), b2, { a: 0.9 }); mark(R, o.mark, 24, 59, 9.6, b2);
    const c = R.part(P().rr(14, 1, 20, 13, 3), col, { d: 3 }); R.line(P().m(19, 3).l(19, 13).m(24, 3).l(24, 13).m(29, 3).l(29, 13), OUTLINE, 0.9, { a: 0.4, clip: c }); glint(R, P().rr(8, 34, 3.4, 60, 1.7), 0.6, g);
  },
  (R, o) => { // square bottle full of colour
    const col = tintOr(o.tint, '#8a5a2c'), b2 = tintOr(o.tint2, '#d9cfa8');
    R.part(P().rr(5, 26, 38, 69, 6), col, flat({ d: 7, hw: 1.2 })); const g = R.part(P().rp([15, 13, 33, 13, 34, 18, 46, 28, 46, 94, 41, 98, 7, 98, 2, 94, 2, 28, 14, 18], [1, 1, 4, 6, 4, 4, 4, 4, 6, 4]), '#cfe0d6', { alpha: 0.22, d: 5, hl: 0.9 });
    R.part(P().rect(2, 42, 44, 38), b2, { d: 6, hw: 1, out: false }); R.fill(P().rect(2, 42, 44, 6).rect(2, 75, 44, 5), shade(col, -0.2)); mark(R, o.mark, 24, 61.5, 12, shade(col, -0.25)); const c = R.part(P().rr(12, 1, 24, 14, 3), b2, { d: 4 }); R.line(P().m(18, 3).l(18, 14).m(24, 3).l(24, 14).m(30, 3).l(30, 14), OUTLINE, 0.9, { a: 0.4, clip: c }); glint(R, P().rr(6, 28, 3, 64, 1.5), 0.5, g);
  }) };
D.fd_big = { w: 58, h: 124, v: 2, draw: byV(
  (R, o) => { // two litres with a grip
    const col = tintOr(o.tint, '#4f8fb0'), b2 = tintOr(o.tint2, C.paper);
    R.part(P().rr(6, 40, 46, 80, 7), '#8fbccb', flat({ d: 9, hw: 1.4 })); const g = R.part(P().rp([20, 14, 38, 14, 39, 22, 55, 38, 55, 118, 49, 123, 9, 123, 3, 118, 3, 38, 19, 22], [1, 1, 5, 9, 5, 5, 5, 5, 9, 5]), '#bcd8dc', { alpha: 0.4, d: 6, hl: 0.9 }); R.line(P().m(4, 95).l(54, 95).m(4, 103).l(54, 103).m(4, 111).l(54, 111), '#e4f1ee', 1.3, { a: 0.6, clip: g });
    R.part(P().rect(3, 48, 52, 40), col, { d: 7, hw: 1.1, out: false }); R.fill(P().rect(3, 78, 52, 10), b2, { a: 0.9 }); mark(R, o.mark, 29, 63, 13, b2); word(R, '2L', 29, 83.5, 10, shade(col, -0.35)); R.part(P().rr(17, 1, 24, 15, 3), col, { d: 4 }); glint(R, P().rr(8, 36, 4, 80, 2), 0.6, g); R.line(P().m(14, 36).q(29, 26, 44, 36), '#e4f1ee', 1.6, { a: 0.6, clip: g });
  },
  (R, o) => { // big sake bottle
    const col = tintOr(o.tint, '#3d5a40'), b2 = tintOr(o.tint2, C.paper);
    const g = R.part(P().rp([22, 10, 36, 10, 37, 34, 54, 54, 54, 118, 49, 123, 9, 123, 4, 118, 4, 54, 21, 34], [1, 1, 10, 14, 5, 5, 5, 5, 14, 10]), col, { d: 10 }); R.part(P().rr(7, 62, 44, 48, 2), b2, { d: 5, hw: 1.1, ao: 0.2, out: false }); R.fill(P().rect(7, 62, 44, 6).rect(7, 104, 44, 6), C.gold, { a: 0.9 }); mark(R, o.mark, 29, 86, 15, RED);
    R.part(P().rr(20, 34, 18, 9, 1), C.gold, { d: 2, hw: 1, out: false }); R.part(P().rr(19, 1, 20, 13, 3), b2, { d: 4 }); R.tube(P().m(20, 17).l(38, 17), RED, 4); glint(R, P().rr(9, 50, 3.6, 64, 1.8).rr(24, 18, 2.4, 14, 1.2), 0.4, g);
  }) };
D.fd_tank = { w: 100, h: 96, v: 2, draw: byV(
  (R, o) => { // plastic water canister
    const col = tintOr(o.tint, '#7fa9b5'), b2 = tintOr(o.tint2, '#c1502f');
    const b = R.part(P().rp([22, 14, 84, 14, 96, 28, 96, 86, 88, 94, 12, 94, 4, 86, 4, 34], [7, 7, 8, 7, 7, 7, 7, 10]).rr(42, 22, 34, 12, 6, true), col, { d: 11 }); R.part(P().rp([14, 6, 30, 4, 34, 18, 17, 24], 3), b2, { d: 4 }); R.line(P().m(6, 48).l(94, 48), '#dcebe6', 1.5, { a: 0.6, clip: b });
    R.fill(P().rect(0, 50, 100, 46), shade(col, -0.22), { a: 0.45, clip: b }); R.part(P().rr(24, 50, 52, 34, 4), shade(col, 0.12), { d: 3, hw: 1.2, out: false }); mark(R, o.mark, 50, 67, 13, shade(col, -0.5)); glint(R, P().rr(9, 40, 4, 44, 2), 0.45, b);
  },
  (R, o) => { // soft folding bag with a tap
    const col = tintOr(o.tint, '#a7c6c4'), b2 = tintOr(o.tint2, '#3f6f86');
    R.tube(P().m(30, 14).c(32, 0, 68, 0, 70, 14), b2, 6); const b = R.part(P().sm([16, 10, 84, 10, 92, 30, 99, 74, 88, 96, 50, 94, 12, 96, 1, 74, 8, 30]), col, { d: 11, alpha: 0.96 }); R.part(P().rr(14, 8, 72, 13, 4), b2, { d: 4 });
    R.line(P().m(8, 40).q(50, 48, 92, 40), '#e9f3ee', 1.6, { a: 0.7, clip: b }); R.line(P().m(18, 26).q(26, 34, 20, 44).m(80, 26).q(74, 36, 82, 46).m(16, 88).q(26, 78, 22, 68), shade(col, -0.45), 1.3, { a: 0.6, clip: b }); mark(R, o.mark, 46, 62, 17, b2);
    R.part(P().rr(74, 74, 15, 10, 3), b2, { d: 3, hw: 1 }); R.part(P().rr(78, 82, 8, 12, 2), b2, { d: 2.4, hw: 1 }); glint(R, P().sm([14, 34, 20, 30, 15, 66, 9, 70]), 0.45, b);
  }) };
D.fd_glass = { w: 50, h: 100, v: 4, draw: byV(
  (R, o) => { // marble soda
    const col = tintOr(o.tint, '#7fc0b4'), b2 = tintOr(o.tint2, '#3f7f9a');
    R.part(P().rr(9, 54, 32, 40, 6), shade(col, 0.15), flat({ d: 6 })); const g = R.part(P().rp([15, 12, 35, 12, 36, 28, 31, 38, 44, 52, 44, 92, 38, 98, 12, 98, 6, 92, 6, 52, 19, 38, 14, 28], [2, 2, 6, 4, 8, 5, 5, 5, 5, 8, 4, 6]), col, { alpha: 0.7, d: 6, hl: 0.9 });
    R.part(P().circ(25, 26, 7), '#d8ece4', { d: 3, hw: 1.2, out: false }); R.part(P().rr(6, 60, 38, 24, 0), C.paper, { d: 5, hw: 1, out: false }); mark(R, o.mark, 25, 72, 10, b2); R.part(P().rr(12, 2, 26, 12, 3), b2, { d: 4 }); glint(R, P().rr(10, 52, 3, 42, 1.5).rr(17, 16, 2.4, 16, 1.2), 0.6, g);
  },
  (R, o) => { // flat liquor bottle
    const col = tintOr(o.tint, '#9a5f28'), b2 = tintOr(o.tint2, C.paper);
    R.part(P().rr(7, 46, 36, 48, 5), col, flat({ d: 6, hw: 1.2 })); const g = R.part(P().rp([18, 14, 32, 14, 32, 24, 47, 34, 47, 94, 43, 98, 7, 98, 3, 94, 3, 34, 18, 24], [1, 1, 4, 9, 4, 4, 4, 4, 9, 4]), '#7d958a', { alpha: 0.4, d: 5, hl: 0.9 }); R.line(P().m(5, 46).l(45, 46), shade(col, 0.5), 1.1, { a: 0.8 });
    R.part(P().rp([9, 54, 41, 54, 41, 86, 9, 86], 2), b2, { d: 3, hw: 1, out: false }); R.fill(P().rect(9, 80, 32, 6), shade(col, -0.35)); mark(R, o.mark, 25, 67, 11, shade(col, -0.35)); R.part(P().rr(16, 1, 18, 15, 3), '#33302b', { d: 3 }); glint(R, P().rr(6.4, 38, 3, 54, 1.5), 0.5, g);
  },
  (R, o) => { // a cup of sake with a pull-off lid
    const col = tintOr(o.tint, '#3b6b8c'), b2 = tintOr(o.tint2, C.steelL);
    R.part(cyl(25, 38, 88, 20, 5), '#c9dcd4', flat({ d: 6 })); const g = R.part(cyl(25, 28, 89, 23, 7), '#c6dcd6', { alpha: 0.4, d: 6, hl: 0.9 }); R.part(band(25, 46, 74, 23, 7), col, { d: 8, out: false }); mark(R, o.mark, 25, 66, 12, C.bone);
    R.part(cyl(25, 22, 30, 24, 7), b2, { d: 4 }); R.part(P().ell(25, 22, 24, 7), shade(b2, 0.12), { d: 2 }); R.tube(P().ell(34, 20.5, 6, 2.6), b2, 2.4); glint(R, P().rr(5, 40, 3.4, 46, 1.7), 0.5, g);
  },
  (R, o) => { // little brown tonic bottle
    const col = tintOr(o.tint, '#7a4218'), b2 = tintOr(o.tint2, C.gold);
    const g = R.part(P().rp([17, 24, 33, 24, 34, 34, 45, 44, 45, 94, 40, 98, 10, 98, 5, 94, 5, 44, 16, 34], [1, 1, 4, 8, 4, 4, 4, 4, 8, 4]), col, { d: 8 }); R.part(P().rect(5, 52, 40, 34), b2, { d: 6, hw: 1, out: false }); R.fill(P().rect(5, 52, 40, 5).rect(5, 81, 40, 5), RED); mark(R, o.mark, 25, 69, 11, shade(col, -0.3));
    const c = R.part(P().rr(14, 10, 22, 16, 3), b2, { d: 4 }); R.line(P().m(19, 13).l(19, 25).m(25, 13).l(25, 25).m(31, 13).l(31, 25), OUTLINE, 0.9, { a: 0.4, clip: c }); glint(R, P().rr(9, 44, 3, 48, 1.5), 0.45, g);
  }) };
D.fd_carton = { w: 72, h: 100, v: 2, draw: byV(
  (R, o) => { // gable top
    const col = tintOr(o.tint, '#4c7ea0'), b2 = tintOr(o.tint2, C.bone);
    R.part(P().poly([48, 34, 70, 26, 70, 90, 48, 98]), shade(b2, -0.3), { d: 4 }); R.part(P().poly([48, 34, 70, 26, 58, 12, 40, 14]), shade(col, -0.3), { d: 3 }); R.part(P().poly([3, 34, 48, 34, 44, 13, 10, 13]), col, { d: 4 }); R.part(P().rect(8, 2, 48, 12), shade(col, 0.1), { d: 3 });
    const f = R.part(P().rect(3, 34, 45, 64), b2, { d: 6 }); R.fill(P().m(3, 78).c(16, 66, 30, 90, 48, 74).l(48, 98).l(3, 98).z(), col, { clip: f }); mark(R, o.mark, 25.5, 55, 14, col); R.fill(P().poly([48, 76, 70, 66, 70, 90, 48, 98]), col, { a: 0.7 }); R.line(P().m(8, 8).l(56, 8), OUTLINE, 1, { a: 0.4 });
  },
  (R, o) => { // little brick with a straw
    const col = tintOr(o.tint, '#b8453a'), b2 = tintOr(o.tint2, C.bone);
    R.tube(P().m(42, 34).l(42, 8).l(58, 3), b2, 5); R.part(P().poly([4, 34, 18, 24, 68, 24, 54, 34]), shade(col, 0.16), { d: 3 }); R.part(P().poly([54, 34, 68, 24, 68, 88, 54, 98]), shade(col, -0.3), { d: 4 });
    const f = R.part(P().rect(4, 34, 50, 64), col, { d: 7 }); R.fill(P().rect(4, 74, 50, 11), b2, { clip: f }); R.part(P().circ(29, 55, 15), b2, { d: 3, hw: 1, out: false }); mark(R, o.mark, 29, 55, 11, shade(col, -0.1)); R.tube(P().m(42, 30).l(42, 14), b2, 5);
  }) };
D.fd_flask = { w: 66, h: 100, v: 3, draw: byV(
  (R, o) => { // vacuum flask, cup on top
    const col = tintOr(o.tint, '#3f6f63'), b2 = tintOr(o.tint2, C.steelL);
    R.tube(P().m(54, 40).c(70, 42, 70, 72, 54, 76), C.rubber, 6); const b = R.part(P().rr(9, 28, 46, 70, 7), col, { d: 9 }); R.part(P().rr(8, 90, 48, 8, 3), b2, { d: 2.4, hw: 1 }); R.part(P().rr(9, 32, 46, 6, 1), b2, { d: 2, hw: 1, out: false });
    R.part(P().rp([14, 3, 50, 3, 55, 30, 9, 30], [6, 6, 2, 2]), b2, { d: 7 }); R.line(P().m(12, 13).l(52, 13), OUTLINE, 1, { a: 0.35 }); if (o.mark) mark(R, o.mark, 32, 63, 14, C.bone, { a: 0.9 }); else R.fill(P().rect(9, 56, 46, 5).rect(9, 65, 46, 3), b2, { a: 0.8 }); glint(R, P().rr(14, 40, 4.4, 48, 2.2), 0.35, b);
  },
  (R, o) => { // covered field canteen
    const col = tintOr(o.tint, C.olive), b2 = tintOr(o.tint2, C.steel);
    R.tube(P().m(14, 40).c(-2, 10, 66, 6, 54, 42), shade(col, -0.4), 5); R.part(P().rr(25, 6, 18, 18, 3), C.rubber, { d: 4, tex: R.lod > 40 ? grooveTex : null }); R.part(P().rr(23, 21, 22, 8, 1), b2, { d: 2.4 });
    const b = R.part(P().sm([20, 24, 48, 24, 66, 40, 66, 88, 50, 99, 16, 99, 0, 88, 0, 40]), col, { d: 11, tex: weaveTex }); R.part(P().rr(28, 27, 12, 70, 1), shade(col, -0.2), { d: 3, hw: 1.1, out: false }); R.line(P().m(3, 48).q(33, 54, 63, 48), shade(col, -0.5), 1.4, { a: 0.6, clip: b }); R.part(P().circ(34, 46, 5), C.brass, { d: 2, hw: 1, out: false }); if (o.mark) mark(R, o.mark, 34, 73, 12, C.bone, { a: 0.9 });
  },
  (R, o) => { // hip flask
    const col = tintOr(o.tint, C.steel), b2 = tintOr(o.tint2, C.leather);
    R.part(P().rr(26, 12, 14, 12, 1), C.steelD, { d: 3 }); R.part(P().rr(22, 2, 22, 13, 3), C.steelL, { d: 4 }); const b = R.part(P().rp([14, 22, 52, 22, 62, 36, 62, 90, 54, 98, 12, 98, 4, 90, 4, 36], [7, 7, 8, 7, 7, 7, 7, 8]), col, { d: 9 });
    R.part(P().rp([4, 46, 62, 46, 62, 88, 4, 88], 1), b2, { d: 7, hw: 1.2, out: false }); R.line(P().m(5, 51).l(61, 51).m(5, 83).l(61, 83), '#e0c8a0', 1, { a: 0.55, dash: [3, 2.6] }); mark(R, o.mark, 33, 67, 13, C.brass); glint(R, P().sm([10, 30, 20, 26, 22, 30, 12, 42]), 0.45, b);
  }) };
D.fd_stick = { w: 92, h: 92, v: 1, draw(R, W, H, o) { // powder sticks in a box
  const col = tintOr(o.tint, '#d8a03a'), b2 = tintOr(o.tint2, '#3f7f9a');
  for (const [x, y, a, k] of [[14, 14, -0.22, -0.1], [34, 5, -0.05, 0.05], [54, 8, 0.1, -0.04], [70, 16, 0.24, 0.02]]) { const T = () => P(a, x + 7, 60), s = R.part(T().rr(x, y, 15, 56, 1.5), shade(col, k), { d: 4 }); R.fill(T().rect(x, y + 10, 15, 12), C.paper, { clip: s }); R.line(T().m(x, y + 5).l(x + 15, y + 5), OUTLINE, 1, { a: 0.4, clip: s }); }
  R.part(P().poly([6, 46, 86, 46, 86, 54, 6, 54]), shade(b2, -0.5), { d: 1.6 }); const f = R.part(P().rr(5, 49, 82, 41, 3), b2, { d: 7, ao: 0.4 }); R.fill(P().rect(5, 79, 82, 6), col, { clip: f }); mark(R, o.mark, 46, 65, 12.5, C.bone);
}};
D.fd_tea = { w: 70, h: 96, v: 1, draw(R, W, H, o) { // tea caddy with patterned paper
  const col = tintOr(o.tint, '#6b3440'), b2 = tintOr(o.tint2, C.gold);
  const b = R.part(cyl(35, 14, 84, 31, 9), col, { d: 10 }); const s = P(); for (const [x, y] of [[14, 48], [52, 42], [18, 80], [55, 76], [34, 88]]) s.circ(x, y, 7).circ(x, y, 4.6, true).circ(x, y, 2.2); R.fill(s, b2, { a: 0.75, clip: b });
  R.part(band(35, 30, 33, 31, 9), OUTLINE, flat({ d: 0, hl: 0.4 })); R.part(P().ell(35, 14, 31, 9), shade(col, 0.16), { d: 2.4 }); R.part(P().ell(35, 13.6, 25, 6.4), b2, { d: 2, hw: 1, out: false }); R.part(P().rr(20, 48, 30, 38, 2), C.paper, { d: 3, hw: 1, ao: 0.25, out: false }); mark(R, o.mark, 35, 66, 12, shade(col, -0.1)); glint(R, P().rr(8, 38, 3.6, 40, 1.8), 0.3, b);
}};
