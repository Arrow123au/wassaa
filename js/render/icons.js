// FOGLINE — item icons (art): the public API and the first 59 drawings. The engine and the drawing helpers are in iconkit.js,
// the drawings of the catalogue (js/data/cat/) in ico_*.js. No images, no emoji, no text except tiny marks on ammo and labels.
import {
  C, D, OUTLINE, P, TAU, armsPoly, bolt, clamp, crescent, crossPts, css, glint, grooveTex, guard, hash, lathe, mx, rail, ribsTex, screw, shade, slots, star, stippleTex, stitch, sym, symR, tintOr, weaveTex, webbing, zipper,
} from './iconkit.js';
export { drawIcon, iconOpts, iconBlob, iconCanvas, iconURL, forms, formV } from './iconkit.js';
import './ico_guns.js';
import './ico_parts_a.js';
import './ico_parts_b.js';
import './ico_armor.js';
import './ico_bags.js';
import './ico_meds.js';
import './ico_goods_a.js';
import './ico_goods_b.js';
import './ico_rare.js';

/** The first forms (SPEC §6.1); the catalogue has more, see forms(). */
export const ICON_KEYS = Object.freeze([
  'pistol', 'smg', 'shotgun', 'rifle', 'dmr', 'ammo_small', 'ammo_rifle', 'ammo_shell', 'vest_soft', 'vest_plate', 'vest_heavy',
  'helmet_cap', 'helmet', 'helmet_heavy', 'rig', 'backpack_small', 'backpack', 'backpack_large', 'bandage', 'medkit', 'surgkit',
  'syringe', 'watch', 'ring', 'lighter', 'drive', 'phone', 'board', 'battery', 'vial', 'ampoule', 'binoculars', 'camera', 'toolkit',
  'goldbar', 'documents', 'luckycat', 'bottle', 'radio', 'can', 'bolts', 'wires', 'tape', 'fuelcan', 'keycard',
  'reel', 'relay', 'chart', 'prism', 'mallet', 'axe',
  'hemostat', 'antidote', 'v_gauge', 'v_manifest', 'v_catalyst', 'v_flarebox', 'j_valve', 'j_filter',
]);


// ----- weapons -------------------------------------------------------------------------------
D.pistol = { w: 150, h: 100, draw(R, W, H, o) {
  const fr = tintOr(o.tint, C.poly), sl = C.gun;
  R.part(P().rr(15, 4.5, 12, 8, 1.5), sl, { d: 2, line: false });
  R.part(P().rr(133, 5.5, 6, 7, 1.2), sl, { d: 2, line: false });
  const f = P().rp([14, 35, 141, 35, 141, 47, 107, 49, 106, 66, 99, 74, 69, 74, 61, 70, 50, 96, 7, 96, 10, 52, 5, 43],
    [2, 1, 3, 2, 7, 7, 4, 7, 3, 4, 8, 4]);
  f.rp([69, 50, 99, 50, 98, 63, 93, 68, 73, 68, 68, 63], [2, 2, 5, 5, 4, 4], true);
  R.part(f, fr, { d: 7 });
  R.part(P().rp([18, 56, 55, 56, 47, 88, 14, 88], 4), shade(fr, -0.1), { d: 3, hl: 0.4, inset: true, tex: R.lod > 44 ? stippleTex : null });
  R.part(P().rp([81, 50, 86, 50, 89.5, 58, 88.5, 64.5, 85, 65.5, 83.5, 59], 1.5), C.gunD, { d: 1.5, hw: 0.7 });
  R.part(P().rp([5, 93, 51, 93, 50, 99, 6, 99], 1.8), shade(fr, -0.08), { d: 2 });
  R.part(P().rp([10, 10, 141, 10, 147, 16, 147, 37, 10, 37], [2.5, 2, 1.5, 1, 1]), sl, { d: 8, hw: 1.3 });
  if (R.lod > 26) { const sr = P(); for (let x = 20; x <= 38; x += 4.6) sr.m(x, 14).l(x, 33); R.line(sr, OUTLINE, 1, { a: 0.55 }); }
  R.line(P().m(104, 14).l(104, 33), OUTLINE, 0.8, { a: 0.35 });
  R.part(P().rr(64, 38.5, 30, 4.4, 2), C.steelD, { d: 1.5, hw: 0.7, ao: 0.35 });
  R.fill(P().rr(143.5, 21, 3, 8, 1), OUTLINE, { a: 0.65 });
}};

D.smg = { w: 200, h: 100, minW: 178, maxW: 240, draw(R, W, H, o) {
  const fu = tintOr(o.tint, C.poly), rc = C.gun;
  const F = W - 178, sx1 = 164 + F;
  const st = P().rp([6, 27, 50, 27, 50, 49, 15, 67, 6, 67], [2, 1, 2, 3, 2]);
  st.rp([14, 34, 42, 34, 42, 44.5, 19, 58, 14, 58], [2, 2, 3, 3, 2], true);
  R.part(st, C.gunD, { d: 3 });
  R.part(P().rr(0, 22, 9, 51, 3), C.rubber, { d: 3 });
  R.part(P().rp([116, 44, 136, 44, 142, 94, 122, 96], [1, 1, 2, 2]), C.gunD, { d: 6, tex: R.lod > 44 ? ribsTex : null });
  R.part(P().rp([120, 92, 143, 90, 145, 98, 122, 100], 1.5), C.poly, { d: 2 });
  R.part(P().rp([70, 46, 96, 46, 88, 95, 62, 95], [2, 2, 5, 5]), fu, { d: 6, tex: R.lod > 44 ? stippleTex : null });
  guard(R, 93, 45, 117, 65, fu, 3.4);
  R.part(P().rp([102, 48, 106, 48, 108, 55, 106.5, 59.5, 103, 56], 1), C.gunD, { d: 1 });
  R.part(P().rp([44, 16, 146, 16, 150, 20, 150, 48, 44, 48], [3, 2, 2, 2, 3]), rc, { d: 9 });
  rail(R, 56, 134, 10.5, 6);
  R.part(P().rp([139, 16, 140, 7.5, 146, 7.5, 148, 16], 1), rc, { d: 2, line: false });
  R.part(P().rr(148, 21, sx1 - 148, 22, 2), C.gunD, { d: 6 });
  if (sx1 - 148 > 20) slots(R, 154, sx1 - 4, 28.5, 8, 10, 6);
  R.part(P().rr(sx1 - 2, 24.5, W - sx1 + 2, 15, 2), C.gunD, { d: 4 });
  R.line(P().m(W - 7, 27).l(W - 7, 37), OUTLINE, 1, { a: 0.6 });
  R.line(P().m(96, 25).l(134, 25), OUTLINE, 1.4, { a: 0.7 });
  R.part(P().rr(124, 21, 9, 8, 2), C.steel, { d: 2, hw: 0.8, ao: 0.4 });
  R.part(P().circ(76, 39, 3.2), C.steel, { d: 1.2, hw: 0.7 });
  if (o.variant === 'silenced') {
    R.part(P().rr(W - 36, 21, 36, 22, 4), C.poly, { d: 5 });
    R.fill(P().rect(W - 33, 22, 5, 20), fu);
    R.part(P().rr(80, 2, 23, 12, 3), C.gunD, { d: 3 });
    R.fill(P().rect(99, 4, 3, 8), C.flare);
  }
}};

D.shotgun = { w: 400, h: 100, minW: 330, maxW: 470, draw(R, W, H, o) {
  const fu = tintOr(o.tint, '#3b403a'), auto = o.variant === 'auto';
  const e = W - 330;
  const rx0 = Math.round(102 + e * 0.3), rx1 = rx0 + 70;
  const px0 = rx1 + 24 + e * 0.15, px1 = px0 + 78 + e * 0.14;
  const mx = W - (auto ? 24 : 36) - e * 0.1;
  R.part(P().rr(rx1 - 8, 26, W - rx1 + 6, 10, 2), C.gunD, { d: 3, hw: 1.1 });
  R.part(P().rp([W - 14, 27, W - 8, 27, W - 9, 19, W - 13, 19], 1), C.gunD, { d: 1.5, line: false });
  R.part(P().rr(rx1 - 8, 38.5, mx - rx1 + 8, 11.5, 2), C.gun, { d: 3.5 });
  R.part(P().rr(mx - 2, 36.5, 10, 15, 3), C.gunD, { d: 3 });
  R.part(P().rr(mx - 24, 24.5, 9, 27.5, 2), C.gunD, { d: 3 });
  // pistol-grip stock
  const st = P().rp([rx0 + 6, 21, 40, 27, 12, 27, 9, 31, 9, 74, 16, 77, rx0 - 62, 62, rx0 - 40, 59, rx0 - 48, 93, rx0 - 24, 95, rx0 - 12, 58, rx0 + 10, 55],
    [2, 16, 3, 3, 3, 4, 12, 3, 5, 5, 3, 2]);
  R.part(st, fu, { d: 7 });
  R.part(P().rp([rx0 - 44, 66, rx0 - 17, 66, rx0 - 24, 90, rx0 - 45, 88], 3), shade(fu, -0.12), { d: 2, hl: 0.35, inset: true, tex: R.lod > 44 ? stippleTex : null });
  if (R.lod > 40) R.fill(P().rr(34, 36, 40, 6, 3), OUTLINE, { a: 0.35 });
  R.part(P().rp([1, 27, 12, 26, 13, 78, 2, 79], [3, 1, 1, 3]), C.rubber, { d: 3 });
  guard(R, rx0 - 6, 54, rx0 + 28, 74, C.gunD, 3.4);
  R.part(P().rp([rx0 + 7, 57, rx0 + 11, 57, rx0 + 13, 65, rx0 + 11.5, 70, rx0 + 8.5, 66], 1), C.steelD, { d: 1 });
  R.part(P().rr(rx0, 19, rx1 - rx0, 37, [4, 3, 2, 3]), C.gun, { d: 9 });
  R.part(P().rp([rx0 + 4, 19, rx0 + 18, 19, rx0 + 16, 12, rx0 + 6, 12], 1.5), C.gunD, { d: 2, line: false });
  // side saddle with four shells
  R.part(P().rr(rx0 + 8, 24, 48, 22, 2), C.gunD, { d: 3, ao: 0.4 });
  for (let i = 0; i < 4; i++) {
    const x = rx0 + 11 + i * 11.2;
    R.part(P().rr(x, 21.5, 8.4, 17, [2.5, 2.5, 0, 0]), '#a6402f', { d: 3, hw: 0.8 });
    R.part(P().rr(x, 38.5, 8.4, 6, [0, 0, 1.5, 1.5]), C.brass, { d: 2, hw: 0.8 });
  }
  if (auto) { // no pump: fixed vented handguard up to the receiver, bolt handle
    R.part(P().rp([rx1 - 3, 23, px1 + 2, 25, px1 - 2, 57, rx1 - 3, 55], [2, 3, 8, 2]), fu, { d: 7 });
    slots(R, rx1 + 8, px1 - 6, 31, 6.5, 16, 10);
    R.part(P().rr(rx1 - 14, 46.5, 18, 5.5, 2.5), C.steelL, { d: 1.5, hw: 0.8, ao: 0.4 });
  } else R.part(P().rr(px0, 35, px1 - px0, 26, 6), fu, { d: 7, tex: R.lod > 30 ? grooveTex : null });
  R.part(P().circ(mx + 2.5, 44, 2.6), C.steelD, { d: 1, line: false });
}};

D.rifle = { w: 340, h: 100, minW: 285, maxW: 420, draw(R, W, H, o) {
  const is762 = o.caliber === '762';
  const fu = tintOr(o.tint, is762 ? '#525a42' : C.poly), rc = C.gun;
  const rx0 = Math.round(W * 0.25) + 4, rx1 = rx0 + 92, hf = W - (is762 ? 30 : 40), mx = rx0 + 64;
  R.part(P().rr(rx0 - 46, 25.5, 50, 13, 3), C.gunD, { d: 4 });
  R.part(P().rp([10, 17, rx0 - 32, 23, rx0 - 32, 45, rx0 - 52, 49, 32, 71, 10, 73], [3, 3, 2, 6, 6, 3]), fu, { d: 7 });
  R.part(P().rr(1, 14, 12, 62, 3), C.rubber, { d: 3 });
  const mag = is762 ? P().rp([mx - 2, 47, mx + 30, 47, mx + 35, 93, mx + 3, 95], [1, 1, 3, 3])
    : P().m(mx, 47).l(mx + 26, 47).q(mx + 28, 73, mx + 45, 91).l(mx + 23, 99).q(mx + 9, 78, mx, 47).z();
  R.part(mag, is762 ? C.gunD : '#7b6a4c', { d: 6, tex: R.lod > 44 ? ribsTex : null });
  R.part(P().rp([rx0 + 10, 50, rx0 + 34, 50, rx0 + 26, 96, rx0 + 2, 96], [2, 2, 5, 5]), fu, { d: 6, tex: R.lod > 44 ? stippleTex : null });
  guard(R, rx0 + 32, 50, mx + 1, 64, rc, 2.8);
  R.part(P().rp([rx0 + 44, 52, rx0 + 48, 52, rx0 + 50, 58, rx0 + 48.5, 61.5, rx0 + 45.5, 58.5], 1), C.steelD, { d: 1 });
  R.part(P().rp([rx0 + 2, 38, rx1 - 6, 38, rx1 - 8, 50, mx + 30, 55, mx - 4, 55, rx0 + 34, 52, rx0 + 2, 50], 2), shade(rc, 0.04), { d: 5 });
  R.part(P().rp([rx0, 16, rx1, 16, rx1, 40, rx0, 40], [2, 1, 1, 2]), rc, { d: 7 });
  R.part(P().rp([rx1 - 2, 17, hf, 19, hf, 41, rx1 - 2, 43], [2, 3, 3, 2]), fu, { d: 7 });
  if (hf - rx1 > 50) slots(R, rx1 + 10, hf - 10, 25.5, 7, is762 ? 12 : 15, is762 ? 7 : 10);
  rail(R, rx0 + 3, hf - 4, 10.5, 6);
  R.part(P().rp([rx0 + 8, 11, rx0 + 24, 11, rx0 + 21, 3, rx0 + 11, 3], 1.5), C.gunD, { d: 2 });
  R.part(P().rp([hf - 17, 11, hf - 7, 11, hf - 9, 2, hf - 15, 2], 1.2), C.gunD, { d: 2 });
  R.part(P().rr(hf - 2, 26, W - 22 - hf + 2, 8, 1), C.gunD, { d: 2 });
  R.part(P().rp([W - 24, 22.5, W, 23.5, W, 36.5, W - 24, 37.5], 1.5), C.gunD, { d: 4 });
  if (R.lod > 30) R.line(P().m(W - 16, 26).l(W - 16, 34).m(W - 9, 26).l(W - 9, 34), OUTLINE, 1, { a: 0.7 });
  R.part(P().rr(rx0 - 3, 18, 9, 6, 1.5), C.gunD, { d: 1.5 });
  R.part(P().circ(rx0 + 20, 45, 3), C.steel, { d: 1.2, hw: 0.7 });
  R.line(P().m(rx0 + 42, 21).l(rx0 + 76, 21).l(rx0 + 76, 33).l(rx0 + 42, 33).z(), OUTLINE, 0.8, { a: 0.35 });
}};

D.dmr = { w: 400, h: 100, minW: 340, maxW: 470, draw(R, W, H, o) {
  const fu = tintOr(o.tint, C.tan), rc = C.gun;
  const rx0 = Math.round(W * 0.27), rx1 = rx0 + 98, hf = W - 62, mx = rx0 + 66;
  // folded bipod
  if (R.lod > 30) R.tube(P().m(hf - 74, 54.5).l(hf - 12, 54.5), C.gunD, 3.4);
  // stock with cheek riser
  R.part(P().rp([12, 25, rx0 - 2, 29, rx0 + 6, 58, rx0 - 26, 62, 36, 84, 12, 86], [3, 2, 2, 8, 8, 3]), fu, { d: 8 });
  R.part(P().rp([30, 18, rx0 - 26, 21, rx0 - 22, 30, 28, 29], [4, 4, 2, 2]), shade(fu, -0.06), { d: 3, ao: 0.3 });
  R.part(P().rr(2, 22, 13, 66, 3), C.rubber, { d: 3 });
  const mag = o.caliber === '556' ? P().m(mx + 1, 59).l(mx + 25, 59).q(mx + 27, 77, mx + 41, 90).l(mx + 21, 98).q(mx + 8, 81, mx + 1, 59).z()
    : P().rp([mx - 1, 59, mx + 31, 59, mx + 33, 91, mx + 1, 92], [1, 1, 3, 3]);
  R.part(mag, C.gunD, { d: 6, tex: R.lod > 44 ? ribsTex : null });
  R.part(P().rp([rx0 + 12, 60, rx0 + 34, 60, rx0 + 27, 98, rx0 + 4, 98], [2, 2, 5, 5]), fu, { d: 6, tex: R.lod > 44 ? stippleTex : null });
  guard(R, rx0 + 32, 60, mx + 1, 74, rc, 2.8);
  R.part(P().rp([rx0 + 45, 62, rx0 + 49, 62, rx0 + 51, 68, rx0 + 49.5, 71.5, rx0 + 46.5, 68.5], 1), C.steelD, { d: 1 });
  R.part(P().rp([rx0, 48, rx1 - 6, 48, rx1 - 8, 60, mx + 34, 63, mx - 4, 63, rx0 + 34, 62, rx0, 60], 2), shade(rc, 0.04), { d: 5 });
  R.part(P().rp([rx0 - 2, 28, rx1, 28, rx1, 50, rx0 - 2, 50], 2), rc, { d: 7 });
  R.part(P().rp([rx1 - 2, 29, hf, 31, hf, 50, rx1 - 2, 52], [2, 3, 3, 2]), fu, { d: 7 });
  if (hf - rx1 > 50) slots(R, rx1 + 10, hf - 8, 37, 6, 14, 9);
  rail(R, rx0 + 2, hf - 6, 22.5, 6);
  R.part(P().rr(hf - 2, 35, W - 26 - hf + 2, 8, 1), C.gunD, { d: 2 });
  R.part(P().rp([W - 28, 31.5, W, 32.5, W, 45.5, W - 28, 46.5], 2), C.gunD, { d: 4 });
  if (R.lod > 30) R.line(P().m(W - 20, 35).l(W - 20, 43).m(W - 12, 35).l(W - 12, 43), OUTLINE, 1, { a: 0.7 });
  // scope on rings
  const sx0 = rx0 + 4, sx1 = Math.min(rx0 + 168, hf - 30), mid = (sx0 + sx1) / 2;
  R.part(P().rr(sx0 + 30, 15, 11, 9, 1.5), C.gunD, { d: 2 });
  R.part(P().rr(sx1 - 54, 15, 11, 9, 1.5), C.gunD, { d: 2 });
  R.part(P().rr(sx0 + 18, 7, sx1 - sx0 - 40, 12, 5), '#262c2d', { d: 4, hw: 1.3 });
  glint(R, P().rr(sx0 + 24, 9.2, sx1 - sx0 - 54, 1.8, 0.9), 0.22);
  R.part(P().rr(mid - 7, 0.5, 14, 9, 2), C.gunD, { d: 2 });
  R.part(P().rr(mid - 1, 10, 12, 8, 2), C.gunD, { d: 2, ao: 0.3 });
  R.part(P().rp([sx0, 3.5, sx0 + 20, 3.5, sx0 + 28, 7, sx0 + 28, 19, sx0 + 20, 22.5, sx0, 22.5], [2, 2, 1, 1, 2, 2]), '#1f2526', { d: 4, hw: 1.3 });
  R.part(P().rp([sx1 - 38, 7, sx1 - 24, 0.8, sx1, 0.8, sx1, 25.2, sx1 - 24, 25.2, sx1 - 38, 19], [1, 2, 2, 2, 2, 1]), '#1f2526', { d: 5, hw: 1.3 });
  if (R.lod > 34) R.line(P().m(sx1 - 24, 2).l(sx1 - 24, 24).m(sx0 + 20, 5).l(sx0 + 20, 21), OUTLINE, 0.9, { a: 0.6 });
  R.fill(P().rr(sx1 - 3.2, 3.5, 2.6, 19, 1.3), '#7cc0b4', { a: 0.9 });
  R.part(P().rr(rx0 + 60, 41, 9, 5, 1.5), C.steel, { d: 1, hw: 0.7 });
}};

// ----- ammunition ----------------------------------------------------------------------------
const RY = 0.3;
const caliberMark = (c) => (c === '9mm' ? '9' : c === '556' ? '5.56' : c === '762' ? '7.62' : c === '12g' ? '12G' : '');
function badge(R, o, fb) {
  const t = caliberMark(o.caliber) || fb;
  if (t) R.text(t, 0, R.H, clamp(R.lod * 0.21, 7.5, 12));
}
function bulletShape(cx, top, r, bh, ry, round, k) {
  const tip = top - bh;
  const s = k ? P(0, cx, tip, k) : P();
  if (round) s.m(cx - r, top + ry).c(cx - r * 1.02, top - bh * 0.6, cx - r * 0.5, tip, cx, tip).c(cx + r * 0.5, tip, cx + r * 1.02, top - bh * 0.6, cx + r, top + ry).z();
  else s.m(cx - r, top + ry).c(cx - r * 1.04, top - bh * 0.42, cx - r * 0.34, top - bh * 0.86, cx, tip).c(cx + r * 0.34, top - bh * 0.86, cx + r * 1.04, top - bh * 0.42, cx + r, top + ry).z();
  return s;
}
function pistolRound(R, cx, base, r, caseCol, ap) {
  const ry = r * RY, top = base - r * 3.7, bh = r * 2.3;
  R.part(bulletShape(cx, top, r * 0.9, bh, ry * 0.6, true), C.copper, { d: r * 0.5, hw: 1.1 });
  if (ap) R.part(bulletShape(cx, top, r * 0.9, bh, ry * 0.6, true, 0.46), '#262b2c', { d: r * 0.3, hw: 0.9, line: false });
  R.part(P().m(cx - r, top).e(cx, top, r, ry, Math.PI, 0, true).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).z(), caseCol, { d: r * 0.55, hw: 1.2 });
  R.line(P().m(cx - r, base - r * 0.5).e(cx, base - r * 0.5, r, ry, Math.PI, 0, true), OUTLINE, 0.8, { a: 0.45 });
}
function rifleRound(R, cx, base, r, caseCol, ap) {
  const ry = r * RY, rn = r * 0.62;
  const yb = base - r * 5.8, ys = yb - r * 0.9, mouth = ys - r * 1.15, bh = r * 3.2;
  R.part(bulletShape(cx, mouth, rn * 0.95, bh, rn * RY * 0.6, false), C.copper, { d: r * 0.35, hw: 1 });
  if (ap) R.part(bulletShape(cx, mouth, rn * 0.95, bh, rn * RY * 0.6, false, 0.42), '#232829', { d: r * 0.25, hw: 0.9, line: false });
  const cs = P().m(cx - rn, mouth).e(cx, mouth, rn, rn * RY, Math.PI, 0, true).l(cx + rn, ys).l(cx + r, yb).l(cx + r, base)
    .e(cx, base, r, ry, 0, Math.PI).l(cx - r, yb).l(cx - rn, ys).z();
  R.part(cs, caseCol, { d: r * 0.55, hw: 1.1 });
  R.line(P().m(cx - r, base - r * 0.7).e(cx, base - r * 0.7, r, ry, Math.PI, 0, true), OUTLINE, 0.8, { a: 0.45 });
}
function shell(R, cx, base, r, hull) {
  const ry = r * RY, top = base - r * 5.4, head = base - r * 1.2;
  R.part(P().m(cx - r, top).e(cx, top, r, ry, Math.PI, TAU).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).z(), hull, { d: r * 0.6, hw: 1.2 });
  R.part(P().ell(cx, top, r * 0.86, ry * 0.8), shade(hull, -0.12), { d: 1.2, hl: 0.5, inset: true });
  if (R.lod > 34) {
    const cr = P();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; cr.m(cx, top).l(cx + Math.cos(a) * r * 0.78, top + Math.sin(a) * ry * 0.72); }
    R.line(cr, OUTLINE, 0.7, { a: 0.55 });
  }
  if (R.lod > 46) { const rb = P(); for (let x = cx - r * 0.5; x <= cx + r * 0.55; x += r * 0.35) rb.m(x, top + ry + 2).l(x, head - 2); R.line(rb, '#000', 0.7, { a: 0.18 }); }
  R.part(P().m(cx - r, head).e(cx, head, r, ry, Math.PI, 0, true).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).z(), C.brass, { d: r * 0.5, hw: 1.1 });
}
D.ammo_small = { w: 100, h: 100, draw(R, W, H, o) {
  const cc = tintOr(o.tint, C.brass), ap = o.variant === 'ap';
  pistolRound(R, 46, 72, 11.5, cc, ap);
  pistolRound(R, 78, 70, 11.5, cc, ap);
  pistolRound(R, 62, 96, 11.5, cc, ap);
  badge(R, o, '9');
}};
D.ammo_rifle = { w: 100, h: 100, draw(R, W, H, o) {
  const cc = tintOr(o.tint, C.brass), ap = o.variant === 'ap';
  if (o.caliber === '762') { rifleRound(R, 62, 97.5, 8.8, cc, ap); rifleRound(R, 84, 97.5, 8.8, cc, ap); }
  else { rifleRound(R, 57, 88.5, 8, cc, ap); rifleRound(R, 87, 88.5, 8, cc, ap); rifleRound(R, 72, 98.5, 8, cc, ap); }
  badge(R, o, '5.56');
}};
D.ammo_shell = { w: 100, h: 100, draw(R, W, H, o) {
  const hull = tintOr(o.tint, o.variant === 'slug' ? '#3e6d8c' : '#b0402f');
  shell(R, 84, 84, 13, hull);
  shell(R, 58, 97, 13, hull);
  badge(R, o, '12G');
}};

// ----- armour ---------------------------------------------------------------------------------
D.vest_soft = { w: 84, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4f5d60');
  const body = R.part(P().rp(sym(42, [42, 21, 30, 3, 18, 3, 5, 33, 5, 88, 42, 94]), symR([10, 2, 3, 14, 4, 40])), col, { d: 7 });
  stitch(R, P().m(8, 46).l(76, 46).m(8, 60).l(76, 60).m(8, 74).l(76, 74), body, 0.3);
  stitch(R, P().m(9, 85).q(42, 91, 75, 85), body, 0.3);
  R.part(P().rr(18, 3.5, 12.5, 12, 2), shade(col, -0.16), { d: 2, hw: 0.8, ao: 0.3 });
  R.part(P().rr(53.5, 3.5, 12.5, 12, 2), shade(col, -0.16), { d: 2, hw: 0.8, ao: 0.3 });
  R.part(P().rr(27, 31, 30, 11, 2), shade(col, 0.12), { d: 2, hw: 0.8, ao: 0.3 });
  for (const y of [50, 66]) {
    R.part(P().rr(0, y, 14, 8, 2), C.rubber, { d: 2.5, hw: 0.8, ao: 0.35 });
    R.part(P().rr(70, y, 14, 8, 2), C.rubber, { d: 2.5, hw: 0.8, ao: 0.35 });
  }
}};

D.vest_plate = { w: 92, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#8a7455'), dk = shade(col, -0.18);
  const X = mx(46);
  R.part(P().rp([1, 50, 16, 47, 16, 88, 2, 86], 3), dk, { d: 4 });
  R.part(P().rp([X(1), 50, X(16), 47, X(16), 88, X(2), 86], 3), dk, { d: 4 });
  R.part(P().rp([20, 2, 33, 2, 36, 26, 22, 26], 3), dk, { d: 3 });
  R.part(P().rp([X(20), 2, X(33), 2, X(36), 26, X(22), 26], 3), dk, { d: 3 });
  const bag = R.part(P().rp(sym(46, [46, 16, 28, 16, 14, 30, 14, 90, 46, 90]), symR([0, 6, 4, 5, 0])), col, { d: 7 });
  R.part(P().rr(29, 22, 34, 14, 2), shade(col, 0.12), { d: 2, hw: 0.8, ao: 0.3 });
  webbing(R, 18, 74, 41, 5.5, col, bag);
  webbing(R, 18, 74, 50, 5.5, col, bag);
  for (let i = 0; i < 3; i++) {
    const x = 18 + i * 19.2;
    R.part(P().rr(x, 61, 17.6, 27, 3), shade(col, -0.04), { d: 5, ao: 0.4 });
    R.part(P().rr(x - 0.6, 57.5, 18.8, 11, [3, 3, 2, 2]), shade(col, 0.06), { d: 3, hw: 0.9, ao: 0.35 });
    R.part(P().rr(x + 6.8, 66, 4, 6, 1.4), C.rubber, { d: 1, hw: 0.6, line: false });
  }
  R.part(P().rr(3, 62, 10, 7, 1.5), C.rubber, { d: 2, hw: 0.7 });
  R.part(P().rr(X(13), 62, 10, 7, 1.5), C.rubber, { d: 2, hw: 0.7 });
  stitch(R, P().m(17, 32).l(17, 87).m(75, 32).l(75, 87), bag, 0.25);
}};

D.vest_heavy = { w: 96, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#3e443a'), X = mx(48);
  R.part(P().rp([2, 22, 20, 12, 32, 16, 30, 44, 6, 50], [6, 6, 4, 4, 6]), shade(col, 0.05), { d: 6 });
  R.part(P().rp([X(2), 22, X(20), 12, X(32), 16, X(30), 44, X(6), 50], [6, 6, 4, 4, 6]), shade(col, 0.05), { d: 6 });
  R.part(P().rp([34, 84, 62, 84, 59, 100, 37, 100], [2, 2, 7, 7]), shade(col, -0.08), { d: 4 });
  R.part(P().rp([25, 30, 29, 5, 67, 5, 71, 30], [3, 10, 10, 3]), shade(col, 0.06), { d: 14 });
  const body = R.part(P().rp(sym(48, [48, 30, 35, 14, 30, 14, 16, 20, 13, 88, 48, 93]), symR([12, 3, 3, 6, 6, 24])), col, { d: 8 });
  R.tube(P().m(32, 14.5).q(35, 31, 48, 31.5).q(61, 31, 64, 14.5), shade(col, 0.1), 5.5);
  R.part(P().rp(sym(48, [48, 40, 30, 36, 22, 40, 22, 68, 48, 72]), symR([0, 6, 3, 5, 14])), '#7b8584', { d: 7, hw: 1.3, ao: 0.4 });
  for (const [x, y] of [[26.5, 43.5], [X(26.5), 43.5], [26.5, 63], [X(26.5), 63]]) screw(R, x, y, 2.1, C.steelL);
  R.part(P().rr(16, 72, 18, 15, 3), shade(col, 0.05), { d: 3, ao: 0.4 });
  R.part(P().rr(X(34), 72, 18, 15, 3), shade(col, 0.05), { d: 3, ao: 0.4 });
  R.part(P().rr(10, 50, 8, 7, 1.5), C.rubber, { d: 2, hw: 0.7 });
  R.part(P().rr(X(18), 50, 8, 7, 1.5), C.rubber, { d: 2, hw: 0.7 });
  stitch(R, P().m(17, 24).l(15, 86).m(79, 24).l(81, 86), body, 0.25);
}};

D.helmet_cap = { w: 100, h: 76, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#867b5c');
  const crown = R.part(P().m(8, 61).c(3, 32, 22, 5, 47, 5).c(72, 5, 87, 24, 88, 47).l(86, 56).l(10, 64).z(), col, { d: 9 });
  R.part(P().rr(6, 52, 15, 10, 2.5), shade(col, -0.25), { d: 2, hw: 0.7, ao: 0.3 });
  R.part(P().rr(22, 25, 24, 14, 2), shade(col, -0.1), { d: 2, hl: 0.5, ao: 0.25 });
  R.line(P().m(47, 6).q(30, 20, 25, 61).m(47, 6).q(65, 22, 70, 56), OUTLINE, 0.9, { a: 0.45, clip: crown });
  stitch(R, P().m(12, 57).q(50, 50, 85, 50), crown, 0.3);
  R.part(P().m(64, 51).c(82, 45, 97, 51, 99, 59).c(99.5, 63.5, 94, 65, 86, 63).l(64, 61).z(), shade(col, -0.06), { d: 4, hw: 1.2, ao: 0.4 });
  R.part(P().circ(47, 6, 3.4), shade(col, -0.1), { d: 1.5, hw: 0.8 });
  if (R.lod > 40) { R.fill(P().circ(35, 16, 1.4).circ(60, 15, 1.4), OUTLINE, { a: 0.6 }); }
}};

D.helmet = { w: 100, h: 84, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5f6748');
  R.tube(P().m(46, 41).q(44, 71, 56, 72).q(67, 72.5, 64, 41), '#2b302c', 3.4);
  R.part(P().rr(51.5, 67.5, 9, 7, 2), C.steelD, { d: 2, hw: 0.8 });
  const sh = R.part(P().m(6, 64).c(1, 30, 25, 4, 51, 4).c(79, 4, 97, 22, 96, 46).l(93, 53).l(81, 55).q(75, 40, 65, 40).l(45, 40).q(35, 41, 31, 61).l(8, 66).z(), col, { d: 11 });
  R.part(P().rr(33, 12, 27, 14, 2.5), shade(col, -0.14), { d: 2, hl: 0.5, ao: 0.25 });
  R.tube(P().m(27, 50).q(31, 33, 46, 33).l(66, 33).q(78, 33, 85, 48), '#2a2f2e', 4.6);
  R.part(P().rp([79, 12, 90, 17, 92, 31, 81, 33], 2), '#2b302f', { d: 3, ao: 0.35 });
  R.part(P().circ(15, 57, 4.2), '#2b302f', { d: 1.5, hw: 0.8 });
  if (R.lod > 40) stitch(R, P().m(10, 60).c(7, 32, 28, 9, 51, 9), sh, 0.0);
}};

D.helmet_heavy = { w: 100, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#3d433c'), st = '#7a8483', X = mx(50);
  R.part(P().m(6, 70).c(2, 22, 26, 3, 50, 3).c(74, 3, 98, 22, 94, 70).l(84, 74).l(16, 74).z(), col, { d: 10 });
  R.part(P().rp([13, 29, 87, 29, 89, 38, 11, 38], 3), shade(col, -0.1), { d: 3, ao: 0.3 });
  R.part(P().circ(10, 56, 8.5), shade(col, -0.05), { d: 3 });
  R.part(P().circ(90, 56, 8.5), shade(col, -0.05), { d: 3 });
  R.part(P().rr(12, 41, 10, 10, 2), C.steelD, { d: 2, hw: 0.7 });
  R.part(P().rr(X(22), 41, 10, 10, 2), C.steelD, { d: 2, hw: 0.7 });
  const v = R.part(P().rp(sym(50, [50, 34, 22, 34, 15, 42, 16, 74, 26, 92, 50, 98]), symR([0, 4, 6, 10, 14, 6])), st, { d: 9, hw: 1.4, ao: 0.4 });
  R.part(P().rr(23, 47, 54, 9.5, 4.5), '#111817', { d: 0, hl: 0.55, inset: true, hw: 1 });
  R.fill(P().rr(28, 49.5, 24, 1.8, 0.9), '#8fd1c4', { a: 0.55 });
  R.line(P().m(50, 60).l(50, 96), shade(st, 0.5), 1.2, { a: 0.7, clip: v });
  R.line(P().m(51.2, 60).l(51.2, 96), OUTLINE, 0.9, { a: 0.5, clip: v });
  const holes = P();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) holes.circ(39 + i * 7.4 + (r ? 3.7 : 0), 77 + r * 6.5, 1.7);
  R.fill(holes, '#111817', { a: 0.9 });
  for (const [x, y] of [[21.5, 40], [X(21.5), 40], [23, 80], [X(23), 80]]) screw(R, x, y, 2, C.steelL);
}};

// ----- load bearing -------------------------------------------------------------------------
function rigDraw(R, W, H, o, tall) {
  const col = tintOr(o.tint, C.olive), dk = shade(col, -0.2), X = mx(W / 2);
  const top = tall ? 46 : 28, bot = tall ? H - 8 : 82;
  R.part(P().rp([22, 0, 34, 0, 36, top + 4, 24, top + 4], 2), dk, { d: 3 });
  R.part(P().rp([X(22), 0, X(34), 0, X(36), top + 4, X(24), top + 4], 2), dk, { d: 3 });
  R.part(P().rr(22.5, top * 0.36, 11, 6, 1.5), C.rubber, { d: 1.5, hw: 0.7 });
  R.part(P().rr(X(33.5), top * 0.36, 11, 6, 1.5), C.rubber, { d: 1.5, hw: 0.7 });
  const body = R.part(P().rr(4, top, W - 8, bot - top, 6), col, { d: 6 });
  const n = 4, gap = 2.5, pw = (W - 16 - gap * (n - 1)) / n;
  let py = top + 8;
  if (tall) { // upper row: admin pouch + two small utility pouches
    R.part(P().rr(10, top + 6, W * 0.42, 20, 3), shade(col, 0.06), { d: 4, ao: 0.4 });
    R.part(P().rr(10 + W * 0.42 + 3, top + 6, W - 26 - W * 0.42, 20, 3), shade(col, 0.02), { d: 4, ao: 0.4 });
    R.line(P().m(13, top + 13).l(10 + W * 0.42 - 3, top + 13), OUTLINE, 1.4, { a: 0.45 });
    py = top + 31;
  }
  const ph = bot - py - 3;
  for (let i = 0; i < n; i++) {
    const x = 8 + i * (pw + gap);
    R.part(P().rr(x, py + 3, pw, ph - 3, 3), shade(col, -0.03), { d: 5, ao: 0.4 });
    R.part(P().rp([x - 0.5, py, x + pw + 0.5, py, x + pw + 0.5, py + 12, x + pw / 2, py + 16, x - 0.5, py + 12], [2, 2, 2, 3, 2]), shade(col, 0.07), { d: 3, hw: 0.9, ao: 0.35 });
    R.part(P().rr(x + pw / 2 - 2, py + 13, 4, 6.5, 1.4), C.rubber, { d: 1, hw: 0.6, line: false });
  }
  R.part(P().rr(0, bot - 26, 9, 8, 2), C.rubber, { d: 2, hw: 0.7 });
  R.part(P().rr(W - 9, bot - 26, 9, 8, 2), C.rubber, { d: 2, hw: 0.7 });
  stitch(R, P().m(7, bot - 3).l(W - 7, bot - 3), body, 0.3);
}
D.rig = { w: 100, h: 90, alt: { maxA: 0.82, w: 88, h: 124, draw(R, W, H, o) { rigDraw(R, W, H, o, true); } },
  draw(R, W, H, o) { rigDraw(R, W, H, o, false); } };

D.backpack_small = { w: 96, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#4b5753');
  R.tube(P().m(20, 46).c(14, 6, 70, -4, 84, 40), shade(col, -0.25), 9);
  R.part(P().rr(70, 15, 11, 9, 2, false), C.rubber, { d: 2, hw: 0.8 });
  const b = R.part(P().rp([14, 40, 80, 33, 91, 56, 85, 95, 20, 98, 8, 68], [10, 12, 12, 14, 14, 12]), col, { d: 9 });
  zipper(R, P().m(20, 46).q(50, 37, 80, 40), 76, 40);
  const pk = R.part(P().rp([22, 58, 78, 53, 81, 87, 26, 91], [8, 8, 9, 9]), shade(col, 0.07), { d: 5, ao: 0.4 });
  zipper(R, P().m(27, 61).q(50, 55, 74, 57), 70, 57);
  R.part(P().rr(42, 70, 16, 9, 2), shade(col, -0.18), { d: 1.5, hl: 0.4, ao: 0.25 });
  stitch(R, P().m(26, 86).q(52, 88, 76, 84), pk, 0.3);
}};

D.backpack = { w: 76, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#5a6243'), dk = shade(col, -0.22);
  R.part(P().rr(1, 18, 11, 64, 5), dk, { d: 4 });
  R.part(P().rr(64, 18, 11, 64, 5), dk, { d: 4 });
  R.tube(P().m(30, 12).q(38, -1, 46, 12), C.rubber, 4.5);
  const b = R.part(P().rp([10, 7, 66, 7, 70, 96, 6, 96], [20, 20, 7, 7]), col, { d: 8 });
  zipper(R, P().m(14, 36).c(14, 12, 62, 12, 62, 36), 59, 22);
  const pk = R.part(P().rp([14, 52, 62, 52, 64, 92, 12, 92], [10, 10, 6, 6]), shade(col, 0.06), { d: 5, ao: 0.4 });
  zipper(R, P().m(18, 58).q(38, 53, 58, 58), 22, 56);
  for (const x of [21, 49]) {
    R.part(P().rr(x, 38, 6, 59, 1), dk, { d: 2, hw: 0.8, ao: 0.35 });
    R.part(P().rr(x - 1.5, 63, 9, 7, 1.6), C.rubber, { d: 1.5, hw: 0.7 });
  }
  stitch(R, P().m(16, 88).l(60, 88), pk, 0.3);
}};

D.backpack_large = { w: 84, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7d6a4f'), dk = shade(col, -0.2), X = mx(42);
  R.part(P().rp([0, 44, 12, 40, 12, 84, 3, 84], [4, 2, 2, 4]), dk, { d: 4 });
  R.part(P().rp([X(0), 44, X(12), 40, X(12), 84, X(3), 84], [4, 2, 2, 4]), dk, { d: 4 });
  const b = R.part(P().rp([8, 12, 76, 12, 78, 86, 6, 86], [10, 10, 6, 6]), col, { d: 8 });
  const roll = R.part(P().rr(3, 80, 78, 19, 9), '#5f6a5d', { d: 6, ao: 0.4 });
  if (R.lod > 40) R.line(P().ell(11, 89.5, 4.5, 7.5).ell(11, 89.5, 2, 3.6), OUTLINE, 0.8, { a: 0.4, clip: roll });
  for (const x of [20, 58]) R.part(P().rr(x, 78.5, 6.5, 22, 1), C.rubber, { d: 2, hw: 0.7 });
  webbing(R, 15, 69, 32, 4.5, col, b);
  webbing(R, 15, 69, 40, 4.5, col, b);
  webbing(R, 15, 69, 48, 4.5, col, b);
  const pk = R.part(P().rp([14, 56, 70, 56, 71, 79, 13, 79], 6), shade(col, 0.06), { d: 4, ao: 0.4 });
  zipper(R, P().m(17, 61).l(67, 61), 62, 61);
  R.part(P().rp([5, 3, 79, 3, 81, 24, 3, 24], [12, 12, 4, 4]), shade(col, 0.05), { d: 6, ao: 0.4 });
  R.part(P().rr(38, 18, 8, 20, 2), dk, { d: 2, hw: 0.8, ao: 0.35 });
  R.part(P().rr(36.5, 30, 11, 7, 1.6), C.rubber, { d: 1.5, hw: 0.7 });
  stitch(R, P().m(16, 76).l(68, 76), pk, 0.3);
}};


D.bandage = { w: 100, h: 86, draw(R, W, H, o) {
  const gz = tintOr(o.tint, '#e7e1d1');
  R.part(P().rp([24, 58, 72, 58, 99, 75, 94, 86, 50, 86], [2, 2, 3, 3, 3]), shade(gz, -0.05), { d: 4, tex: weaveTex });
  R.part(P().poly(crossPts(79, 76.5, 10, 3.6)), C.medteal, { d: 1, hw: 0.6, line: false, out: false });
  R.part(P().m(26, 14).l(70, 14).e(70, 42, 12, 28, -Math.PI / 2, Math.PI / 2).l(26, 70).e(26, 42, 12, 28, Math.PI / 2, Math.PI * 1.5).z(), gz, { d: 10, tex: weaveTex });
  R.part(P().rr(42, 14, 15, 56), shade(C.paper, -0.04), { d: 5, hw: 0.9, ao: 0.25 });
  R.part(P().poly(crossPts(49.5, 42, 12, 4.4)), C.medteal, { d: 1.2, hw: 0.7, line: false });
  const face = R.part(P().ell(26, 42, 12, 28), shade(gz, -0.02), { d: 3, hl: 0.6 });
  R.line(P().ell(26, 42, 8.6, 20.5).ell(26, 42, 5.4, 13), shade(gz, -0.35), 0.8, { a: 0.7, clip: face });
  R.fill(P().ell(26, 42, 2.6, 6.4), '#3a3f3b', { a: 0.85 });
}};

D.medkit = { w: 100, h: 88, draw(R, W, H, o) {
  const col = tintOr(o.tint, C.bone);
  R.tube(P().m(36, 18).l(36, 7).l(64, 7).l(64, 18), C.rubber, 6.5, { cap: 'butt' });
  const b = R.part(P().rr(4, 15, 92, 71, 10), col, { d: 9 });
  R.line(P().m(5, 32).l(95, 32), OUTLINE, 1.3, { a: 0.55, clip: b });
  R.line(P().m(5, 33.8).l(95, 33.8), '#ffffff', 0.8, { a: 0.35, clip: b });
  R.part(P().rr(12, 26, 11, 13, 2), C.steelD, { d: 2.5, hw: 0.8, ao: 0.3 });
  R.part(P().rr(77, 26, 11, 13, 2), C.steelD, { d: 2.5, hw: 0.8, ao: 0.3 });
  R.part(P().rp(crossPts(50, 59, 40, 14), 1.5), C.medteal, { d: 4, hw: 1, ao: 0.25 });
}};

D.surgkit = { w: 124, h: 74, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#3f5852');
  const b = R.part(P().rr(2, 6, 120, 66, 12), col, { d: 9 });
  zipper(R, P().rr(8, 12, 108, 54, 8), 98, 10);
  R.part(P().rr(12, 20, 34, 34, 4), C.bone, { d: 4, hw: 1, ao: 0.35 });
  R.part(P().rp(crossPts(29, 37, 24, 8.5), 1), C.medteal, { d: 2, hw: 0.8, line: false });
  // surgical scissors lying across the case
  const a = -0.62, ox = 64, oy = 56, T = () => P(a, ox, oy);
  R.part(T().rp([ox + 26, oy - 3.4, ox + 72, oy - 0.8, ox + 72, oy + 0.6, ox + 28, oy + 1.2], 0.8), C.steelL, { d: 1.2, hw: 0.7, ao: 0.35 });
  R.part(P(a + 0.09, ox + 30, oy).rp([ox + 26, oy - 1.2, ox + 70, oy - 0.6, ox + 70, oy + 0.8, ox + 28, oy + 3.4], 0.8), C.steel, { d: 1.2, hw: 0.7, ao: 0.35 });
  R.part(T().rp([ox + 4, oy - 6.5, ox + 30, oy - 2.4, ox + 30, oy + 0.6, ox + 6, oy - 2.2], 1), C.steel, { d: 1.2, hw: 0.7 });
  R.part(T().rp([ox + 4, oy + 6.5, ox + 30, oy + 2.4, ox + 30, oy - 0.6, ox + 6, oy + 2.2], 1), C.steel, { d: 1.2, hw: 0.7 });
  R.part(T().circ(ox - 2, oy - 7.5, 6.2).circ(ox - 2, oy - 7.5, 3.6, true), C.steelL, { d: 1.8, hw: 0.8, ao: 0.35 });
  R.part(T().circ(ox - 2, oy + 7.5, 6.2).circ(ox - 2, oy + 7.5, 3.6, true), C.steelL, { d: 1.8, hw: 0.8, ao: 0.35 });
  R.part(T().circ(ox + 30, oy, 2.2), C.steelD, { d: 0.8, hw: 0.5 });
}};

D.syringe = { w: 170, h: 50, rot: [0, -Math.PI / 4, -Math.PI / 2], draw(R, W, H, o) {
  const liq = tintOr(o.tint, '#d4553d'), wh = '#dfe3dc';
  R.part(P().rr(0, 8, 7, 34, 2.5), wh, { d: 2 });
  R.part(P().rr(6, 21, 36, 8, 1), shade(wh, -0.12), { d: 2 });
  R.part(P().rr(37, 1, 8, 48, 3), wh, { d: 2.5 });
  const liquid = R.part(P().rr(55, 12.5, 81, 25, 3), liq, { d: 6, hw: 0.8, line: false, out: false });
  R.part(P().rr(46, 11.5, 10, 27, 2), C.rubber, { d: 2, line: false, out: false });
  const glass = R.part(P().rr(44, 9, 93, 32, 6), '#cfe1dd', { alpha: 0.2, d: 5, sh: 0.5, hl: 0.9 });
  if (R.lod > 26) {
    const t = P();
    for (let x = 64, i = 0; x < 132; x += 8, i++) t.m(x, 9.5).l(x, i % 2 ? 15 : 19);
    R.line(t, OUTLINE, 0.9, { a: 0.55 });
  }
  glint(R, P().rr(50, 13.5, 82, 3, 1.5), 0.55, glass);
  R.part(P().rp([136, 15, 150, 19, 150, 31, 136, 35], 2), shade(wh, -0.08), { d: 2.5 });
  R.part(P().rr(149, 18.5, 21, 13, 5), '#4d8a83', { d: 3, hw: 1 });
}};

// ----- valuables ------------------------------------------------------------------------------
function hand(cx, cy, ang, len, w, back) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  return P().poly([cx - c * back + nx * w * 0.6, cy - s * back + ny * w * 0.6, cx + c * len, cy + s * len, cx - c * back - nx * w * 0.6, cy - s * back - ny * w * 0.6]);
}
D.watch = { w: 72, h: 100, draw(R, W, H, o) {
  const metal = tintOr(o.tint, C.gold), strap = C.leather;
  const s1 = R.part(P().rp([21, 0, 51, 0, 49, 30, 23, 30], [3, 3, 1, 1]), strap, { d: 4 });
  const s2 = R.part(P().rp([23, 70, 49, 70, 51, 100, 21, 100], [1, 1, 3, 3]), strap, { d: 4 });
  R.fill(P().circ(36, 83, 1.9).circ(36, 92, 1.9), OUTLINE, { a: 0.8 });
  stitch(R, P().m(24.5, 2).l(26, 26).m(47.5, 2).l(46, 26), s1, 0.3);
  stitch(R, P().m(26, 74).l(24.5, 98).m(46, 74).l(47.5, 98), s2, 0.3);
  R.part(P().rr(19, 19, 34, 13, 2.5), metal, { d: 3 });
  R.part(P().rr(19, 68, 34, 13, 2.5), metal, { d: 3 });
  R.part(P().rr(59, 45.5, 8, 9, 1.8), metal, { d: 2, hw: 0.8 });
  R.part(P().circ(36, 50, 27.5).circ(36, 50, 21.5, true), metal, { d: 6, hw: 1.3 });
  const dial = R.part(P().circ(36, 50, 21.5), '#e6dec6', { d: 4, hw: 0.8, hl: 0.5 });
  const tk = P();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, r0 = i % 3 ? 17.5 : 14.5;
    tk.m(36 + Math.cos(a) * r0, 50 + Math.sin(a) * r0).l(36 + Math.cos(a) * 19.5, 50 + Math.sin(a) * 19.5);
  }
  R.line(tk, '#2a2f2e', R.lod > 40 ? 1.1 : 0.9, { a: 0.9 });
  R.fill(hand(36, 50, -2.53, 11, 3.6, 2.5), '#1d2322');
  R.fill(hand(36, 50, -0.52, 16.5, 2.8, 2.5), '#1d2322');
  if (R.lod > 30) R.line(P().m(36 - Math.cos(1.2) * 4, 50 - Math.sin(1.2) * 4).l(36 + Math.cos(1.2) * 17, 50 + Math.sin(1.2) * 17), C.flare, 0.8, { a: 0.95 });
  R.fill(P().circ(36, 50, 2), '#1d2322');
  glint(R, P().m(19, 44).q(22, 32, 34, 29.5).q(25, 35, 21.5, 47).z(), 0.45, dial);
}};

D.ring = { w: 90, h: 88, draw(R, W, H, o) {
  const g = tintOr(o.tint, C.gold);
  R.part(crescent(45, 61, 29, 18, 7), shade(g, -0.35), { d: 0, hw: 0.8, hl: 0.4, line: false, out: false });
  R.part(P().ell(45, 58, 38, 27).ell(45, 61, 29, 18, true), g, { d: 7, hw: 1.5 });
  R.part(P().rp([30, 30, 60, 30, 54, 41, 36, 41], 2), g, { d: 3 });
  R.part(P().rr(30, 18, 4, 14, 1.5), shade(g, -0.05), { d: 1, hw: 0.6 });
  R.part(P().rr(56, 18, 4, 14, 1.5), shade(g, -0.05), { d: 1, hw: 0.6 });
  const gem = R.part(P().poly([27, 22, 36, 11, 54, 11, 63, 22, 45, 36]), '#c9e4df', { d: 4, hw: 1.2 });
  R.fill(P().poly([36, 11, 54, 11, 50, 16, 40, 16]), '#ffffff', { a: 0.5 });
  R.fill(P().poly([27, 22, 40, 16, 45, 36]), '#8fb9b4', { a: 0.55 });
  R.fill(P().poly([63, 22, 50, 16, 45, 36]), '#5f8f8a', { a: 0.6 });
  R.line(P().m(27, 22).l(63, 22).m(40, 16).l(45, 36).m(50, 16).l(45, 36).m(36, 11).l(40, 16).m(54, 11).l(50, 16), '#3f6662', 0.7, { a: 0.6, clip: gem });
  if (R.lod > 30) R.fill(star(36, 14.5, 6, 1.3), '#ffffff', { a: 0.95 });
}};

D.lighter = { w: 64, h: 100, draw(R, W, H, o) {
  const m = tintOr(o.tint, C.brass);
  R.part(P().rp([43, 3, 62, 3, 62, 43, 45, 43], [7, 7, 2, 2]), m, { d: 5 });
  R.part(P().circ(33.5, 11.5, 5.4), C.steelD, { d: 2 });
  if (R.lod > 34) R.line(P().m(30, 9).l(37, 9).m(29.5, 12).l(37.5, 12).m(30, 15).l(37, 15), OUTLINE, 0.7, { a: 0.5 });
  R.part(P().rr(18, 6.5, 6, 9, 1.5), '#e3d8bf', { d: 1.5, hw: 0.6 });
  const ch = R.part(P().rr(10, 13, 30, 32, 2.5), C.steel, { d: 5 });
  const h = P();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) h.circ(17 + i * 8, 22 + r * 10, 2.7);
  R.part(h, '#141a1a', { d: 0, hl: 0.5, hw: 0.8, inset: true, line: false, out: false, grad: false });
  R.part(P().rr(41, 38, 9, 10, 2.5), shade(m, -0.15), { d: 2 });
  const b = R.part(P().rr(6, 42, 52, 56, 6), m, { d: 9 });
  R.line(P().m(7, 48).l(57, 48), OUTLINE, 1.1, { a: 0.5, clip: b });
  R.line(P().m(7, 49.6).l(57, 49.6), '#ffffff', 0.7, { a: 0.3, clip: b });
  if (R.lod > 44) { const br = P(); for (let x = 10; x < 56; x += 2.6) br.m(x, 51).l(x, 95); R.line(br, '#ffffff', 0.5, { a: 0.08, clip: b }); }
  R.part(P().poly([32, 62, 41, 71, 32, 80, 23, 71]), shade(m, -0.12), { d: 1.5, hl: 0.6, hw: 0.8, inset: true, line: false });
}};

D.drive = { w: 100, h: 52, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#323b3d');
  R.part(P().rr(70, 13, 29, 26, 2), C.steelL, { d: 4 });
  R.fill(P().rr(80, 18.5, 6, 5, 1).rr(89, 18.5, 6, 5, 1), OUTLINE, { a: 0.8 });
  const b = R.part(P().rp([2, 5, 72, 5, 76, 11, 76, 41, 72, 47, 2, 47], [9, 3, 3, 3, 3, 9]).circ(12, 26, 4.6, true), col, { d: 8 });
  R.part(P().rr(58, 5.5, 7, 41), C.flare, { d: 3, hw: 0.8, line: true, out: false });
  if (R.lod > 30) { const rb = P(); for (let x = 24; x <= 36; x += 4) rb.m(x, 12).l(x, 40); R.line(rb, OUTLINE, 1, { a: 0.5, clip: b }); }
  R.glow(46, 26, 9, '#7fd8c8', 0.55);
  R.part(P().circ(46, 26, 2.6), '#8fe0d0', { d: 0.6, hw: 0.6, line: false });
}};

D.phone = { w: 58, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#2a3133');
  R.part(P().rr(0, 26, 4, 13, 1.2), shade(col, 0.1), { d: 1, line: false });
  R.part(P().rr(54, 22, 4, 9, 1.2), shade(col, 0.1), { d: 1, line: false });
  R.part(P().rr(1.5, 1.5, 55, 97, 9), col, { d: 5, hw: 1.2 });
  const scr = R.part(P().rr(5.5, 9, 47, 82, 4), '#173033', { d: 0, hl: 0.5, hw: 0.8, inset: true, lc: '#0b1110' });
  R.fill(P().rr(11, 17, 36, 7, 2).rr(11, 28, 26, 5, 2).rr(11, 37, 30, 5, 2), '#7fc7b8', { a: 0.16, clip: scr });
  R.fill(P().poly([5.5, 9, 34, 9, 5.5, 54]), '#ffffff', { a: 0.08, clip: scr });
  R.fill(P().rr(22, 4.2, 14, 2.6, 1.3), OUTLINE, { a: 0.8 });
  R.fill(P().circ(42, 5.5, 1.7), OUTLINE, { a: 0.8 });
  const cr = P().m(39, 68).l(52, 57).m(39, 68).l(49, 84).m(39, 68).l(23, 88).m(39, 68).l(13, 64).m(39, 68).l(31, 52)
    .m(45, 62).l(48, 52).m(31, 79).l(21, 76).m(45, 77).l(52, 74);
  R.line(cr, '#dfe9e4', 0.75, { a: 0.6, clip: scr });
}};

D.board = { w: 128, h: 76, draw(R, W, H, o) {
  const col = tintOr(o.tint, C.pcb), au = '#c9a24a';
  const pcb = R.part(P().rp([2, 3, 126, 3, 126, 64, 110, 64, 110, 73, 18, 73, 18, 64, 2, 64], [2.5, 2.5, 2.5, 1, 1, 1, 1, 2.5]), col, { d: 5 });
  const fg = P();
  for (let i = 0; i < 12; i++) fg.rr(22.5 + i * 7.2, 65.5, 4.4, 7.5, 0.8);
  R.fill(fg, au, { a: 0.95 });
  if (R.lod > 30) {
    const tr = P().m(54, 24).l(60, 24).l(64, 19).m(54, 34).l(70, 34).l(76, 40).l(96, 40).m(38, 46).l(38, 56).l(30, 62)
      .m(88, 18).l(94, 18).m(80, 50).l(104, 50).l(108, 46).m(12, 30).l(18, 30).m(12, 22).l(20, 22).m(70, 60).l(70, 54).l(86, 54);
    R.line(tr, au, 0.8, { a: 0.6, clip: pcb });
  }
  for (const [x, y] of [[8, 9], [120, 9], [8, 58], [120, 58]]) { R.fill(P().circ(x, y, 3.6), au, { a: 0.9 }); R.fill(P().circ(x, y, 1.9), '#0f1515'); }
  const pins = P();
  for (let i = 0; i < 6; i++) { const t = 17 + i * 5; pins.rect(t, 11.5, 2, 3).rect(t, 45.5, 2, 3).rect(19.5, t - 3, 3, 2).rect(53.5, t - 3, 3, 2); }
  R.fill(pins, C.steelL, { a: 0.9 });
  const chip = R.part(P().rr(22, 14, 32, 32, 1.5), '#1e2425', { d: 3, hw: 0.9, ao: 0.4 });
  R.fill(P().circ(26.5, 18.5, 1.4), '#5b6566');
  R.part(P().rr(64, 12, 24, 13, 1), '#1e2425', { d: 2, hw: 0.8, ao: 0.4 });
  R.part(P().rr(64, 32, 18, 11, 1), '#1e2425', { d: 2, hw: 0.8, ao: 0.4 });
  for (const y of [18, 40]) {
    R.part(P().circ(102, y, 7), '#3e6a73', { d: 2.5, hw: 1, ao: 0.4 });
    R.part(P().circ(102, y, 4.6), C.steelL, { d: 1, hw: 0.6, line: false });
    R.line(P().m(99.5, y).l(104.5, y).m(102, y - 2.5).l(102, y + 2.5), OUTLINE, 0.8, { a: 0.6 });
  }
  R.part(P().rr(86, 52, 9, 4, 1.5), '#c9b48a', { d: 1, hw: 0.5, ao: 0.3 });
  R.part(P().rr(60, 52, 9, 4, 1.5), '#c9b48a', { d: 1, hw: 0.5, ao: 0.3 });
  if (R.lod > 40) R.line(P().rr(19, 11, 38, 38, 1).rr(61, 9, 30, 19, 1), '#e8f0ea', 0.6, { a: 0.3 });
}};

D.battery = { w: 124, h: 60, rot: [0, -Math.PI / 2], draw(R, W, H, o) {
  const col = tintOr(o.tint, '#3a5862');
  R.part(P().rr(104, 20, 13, 20, 3.5), C.steelL, { d: 3 });
  const b = R.part(P().rr(4, 5, 104, 50, 9), col, { d: 10 });
  R.part(P().rr(4, 5, 11, 50, [9, 0, 0, 9]), C.steel, { d: 8, line: true });
  R.part(P().rr(34, 5, 44, 50), C.bone, { d: 9, hw: 1, line: true, out: false });
  R.part(P().rr(34, 26, 44, 8), '#2b2f2d', { d: 2, hl: 0.4, line: false, out: false });
  R.part(P().poly(crossPts(92, 30, 13, 4)), C.bone, { d: 1, hw: 0.7, line: false });
  R.part(P().rr(19, 28, 9, 4, 1), C.bone, { d: 1, hw: 0.6, line: false });
  glint(R, P().rr(16, 10.5, 88, 3, 1.5), 0.3, b);
}};

D.vial = { w: 56, h: 100, draw(R, W, H, o) {
  const fog = tintOr(o.tint, C.fog);
  R.glow(28, 62, 40, fog, 0.5);
  const liq = R.part(P().rr(11.5, 40, 33, 55, [2, 2, 16.5, 16.5]), fog, { d: 5, hw: 1, hl: 0.9, line: false });
  if (R.lod > 26) R.line(P().m(16, 58).q(26, 50, 34, 58).q(40, 64, 30, 72).m(20, 80).q(28, 74, 38, 82), '#ffffff', 1.4, { a: 0.55, clip: liq });
  R.line(P().ell(28, 40, 16.5, 2.4), shade(fog, 0.3), 0.9, { a: 0.8 });
  const glass = R.part(P().rr(9, 20, 38, 77, [3, 3, 19, 19]), '#a9c6c0', { alpha: 0.28, d: 3, hl: 0.9 });
  glint(R, P().rr(13.5, 26, 3, 56, 1.5), 0.6, glass);
  glint(R, P().circ(38, 30, 1.6), 0.7, glass);
  R.part(P().rr(10, 17, 36, 6, 2), C.steelD, { d: 2 });
  const cap = R.part(P().rr(12, 2, 32, 17, 3), C.steel, { d: 5 });
  if (R.lod > 30) { const rd = P(); for (let x = 16; x < 42; x += 3.6) rd.m(x, 4).l(x, 17); R.line(rd, OUTLINE, 0.8, { a: 0.4, clip: cap }); }
}};

D.ampoule = { w: 44, h: 100, draw(R, W, H, o) {
  const gl = tintOr(o.tint, '#c08032');
  const prof = [[2, 0.6], [5, 4.4], [11, 5.6], [18, 4.6], [23, 2.6], [26, 2.6], [29, 5], [32, 6], [35, 4.6], [39, 9], [43, 14.5], [47, 16.5], [92, 16.5], [97, 12.5], [99.5, 0.5]];
  R.glow(22, 70, 26, '#f0c070', 0.16);
  R.part(P().sm(lathe(22, [[56, 14.5], [60, 14.7], [91, 14.7], [95.5, 11.4], [97.8, 0.5]])), shade(gl, -0.15), { d: 5, hw: 1, line: false, alpha: 0.95 });
  const g = R.part(P().sm(lathe(22, prof)), gl, { alpha: 0.42, d: 4, hl: 0.9 });
  R.part(P().rr(8, 64, 28, 15, 2), C.bone, { d: 3, hw: 0.8, out: false });
  R.line(P().m(11, 69.5).l(33, 69.5).m(11, 73.5).l(27, 73.5), '#2c3130', 0.8, { a: 0.6 });
  R.part(P().rr(17, 23.6, 10, 3.2, 1.6), C.medred, { d: 1, hw: 0.5, line: false });
  glint(R, P().rr(11, 48, 2.6, 40, 1.3), 0.6, g);
  glint(R, P().rr(18.5, 6, 1.8, 10, 0.9), 0.6, g);
}};

D.binoculars = { w: 120, h: 74, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#485244');
  R.part(P().rr(17, 1, 26, 12, 5), C.rubber, { d: 3 });
  R.part(P().rr(77, 1, 26, 12, 5), C.rubber, { d: 3 });
  R.part(P().rr(10, 8, 40, 42, 12), shade(col, -0.08), { d: 6 });
  R.part(P().rr(70, 8, 40, 42, 12), shade(col, -0.08), { d: 6 });
  R.part(P().rr(46, 14, 28, 20, 5), C.rubber, { d: 4 });
  R.part(P().rr(52, 5, 16, 12, 4), C.steelD, { d: 3, tex: R.lod > 40 ? grooveTex : null });
  for (const x of [30, 90]) {
    R.part(P().circ(x, 47, 26), col, { d: 8, hw: 1.3, tex: R.lod > 50 ? stippleTex : null });
    const lens = R.part(P().circ(x, 47, 18.5), '#1d3a3c', { d: 6, hl: 0.5, hw: 1, inset: true });
    R.line(P().m(x - 11, 42).q(x - 9, 34, x - 1, 32), '#ffffff', 1.6, { a: 0.55, clip: lens });
    R.fill(P().circ(x + 7, 55, 2.2), '#9fe0d3', { a: 0.35 });
  }
}};

D.camera = { w: 128, h: 76, draw(R, W, H, o) {
  const top = tintOr(o.tint, '#9aa3a0');
  R.part(P().rr(0, 26, 6, 9, 1.5), C.steel, { d: 1.5, line: false });
  R.part(P().rr(122, 26, 6, 9, 1.5), C.steel, { d: 1.5, line: false });
  R.part(P().rr(56, 1, 16, 5, 1), C.steelD, { d: 1.5 });
  R.part(P().rr(100, 11, 10, 9, 2.5), C.steelL, { d: 2, hw: 0.8 });
  R.part(P().rp([42, 19, 50, 4, 78, 4, 86, 19], [2, 3, 3, 2]), shade(top, -0.06), { d: 4 });
  R.part(P().rr(4, 18, 120, 56, 9), '#272c2d', { d: 7, tex: R.lod > 44 ? stippleTex : null });
  R.part(P().rr(4, 18, 120, 15, [9, 9, 0, 0]), top, { d: 4, hw: 1.2 });
  R.part(P().rr(13, 21.5, 13, 8, 1.5), '#1f3638', { d: 0, hl: 0.6, inset: true });
  R.part(P().rr(104, 14, 16, 4.4, 2), C.rubber, { d: 1, hw: 0.6 });
  R.part(P().circ(64, 51, 24), '#3a4142', { d: 6, hw: 1.2, tex: R.lod > 40 ? grooveTex : null, ao: 0.45 });
  R.part(P().circ(64, 51, 18), '#161b1c', { d: 3, hw: 1 });
  const lens = R.part(P().circ(64, 51, 12.5), '#1f3d40', { d: 4, hl: 0.5, inset: true });
  R.line(P().m(56, 47).q(58, 41, 64, 40), '#ffffff', 1.5, { a: 0.6, clip: lens });
  R.fill(P().circ(69, 56, 2), '#a6e3d6', { a: 0.4 });
  R.part(P().circ(102, 42, 3.4), C.steelD, { d: 1, hw: 0.6 });
}};

D.toolkit = { w: 132, h: 78, draw(R, W, H, o) {
  const col = tintOr(o.tint, C.blue);
  R.tube(P().m(46, 28).l(46, 13).q(46, 6, 53, 6).l(79, 6).q(86, 6, 86, 13).l(86, 28), '#2a3031', 7);
  const b = R.part(P().rp([6, 38, 126, 38, 124, 76, 8, 76], [1, 1, 4, 4]), col, { d: 8 });
  R.part(P().rp([5, 24, 127, 24, 129, 40, 3, 40], [4, 4, 1, 1]), shade(col, 0.08), { d: 4 });
  R.line(P().m(9, 55).l(123, 55), OUTLINE, 1, { a: 0.35, clip: b });
  R.line(P().m(9, 56.6).l(123, 56.6), '#ffffff', 0.7, { a: 0.18, clip: b });
  R.part(P().rr(18, 31, 13, 15, 2), C.steel, { d: 2.5, hw: 0.8, ao: 0.35 });
  R.part(P().rr(101, 31, 13, 15, 2), C.steel, { d: 2.5, hw: 0.8, ao: 0.35 });
  R.fill(P().ell(14, 70, 5, 3).ell(119, 48, 4, 2.5).ell(70, 72, 7, 2.5), C.rust, { a: 0.55, clip: b });
  // wrench lying in front
  const a = -0.2, T = () => P(a, 66, 66);
  R.part(T().rr(44, 62.5, 50, 7, 3.5), C.steelL, { d: 2, hw: 0.8, ao: 0.4 });
  R.part(T().circ(40, 66, 8.2).circ(40, 66, 4, true), C.steelL, { d: 2.5, hw: 0.9, ao: 0.4 });
  R.part(T().m(96, 58).l(104, 57).q(110, 58, 110, 61).l(104, 62).l(104, 70).l(110, 71).q(110, 74, 104, 75).l(96, 74).q(91, 70, 91, 66).q(91, 62, 96, 58).z(), C.steelL, { d: 2.5, hw: 0.9, ao: 0.4 });
}};

D.goldbar = { w: 116, h: 66, draw(R, W, H, o) {
  const g = tintOr(o.tint, C.gold);
  const front = R.part(P().poly([16, 22, 100, 22, 112, 60, 4, 60]), g, { d: 9, hw: 1.3 });
  R.part(P().poly([26, 5, 90, 5, 100, 22, 16, 22]), shade(g, 0.3), { d: 3, hw: 1.3 });
  R.part(P().poly([36, 9, 80, 9, 85, 18.5, 31, 18.5]), shade(g, 0.12), { d: 1.6, hl: 0.7, hw: 0.9, inset: true, line: true });
  glint(R, P().poly([30, 22, 44, 22, 32, 60, 18, 60]), 0.3, front);
  glint(R, P().poly([50, 22, 54, 22, 44, 60, 40, 60]), 0.22, front);
  R.line(P().m(17, 22).l(99, 22), '#fff6d0', 1.1, { a: 0.8 });
}};

/** A ship's log lying open: ruled pages, a quarantine stamp, and sea water run through the column of the times. */
function logBook(R, o) {
  const cv = tintOr(o.tint, '#5b8280'), m = mx(61);
  R.part(P().rp([3, 15, 57, 9, 65, 9, 119, 15, 119, 79, 65, 83, 57, 83, 3, 79], [4, 2, 2, 4, 4, 2, 2, 4]), shade(cv, -0.12), { d: 5, hw: 1.4 });
  const pageOf = (x) => P().m(x(8), 17).c(x(24), 8, x(46), 7, x(61), 15).l(x(61), 78).c(x(46), 70, x(24), 71, x(8), 76).z();
  const left = R.part(pageOf((x) => x), C.paper, { d: 3 }), right = R.part(pageOf(m), shade(C.paper, -0.04), { d: 3 });
  const rows = P(), ink = P(), cols = P();
  for (let i = 0; i < 7; i++) {
    const y = 23 + i * 7;
    rows.m(9, y + 1).q(34, y - 6, 59, y + 1).m(63, y + 1).q(88, y - 6, 113, y + 1);
    if (i < 6) ink.m(29, y + 2).l(29 + 11 + (i * 7) % 13, y + 1.6).m(80, y + 1.6).l(80 + 9 + (i * 5) % 11, y + 2);
  }
  cols.m(24, 12).l(24, 73).m(76, 12).l(76, 75);
  R.line(rows, '#6b7f86', 0.7, { a: 0.55 });
  R.line(cols, '#b0503c', 0.9, { a: 0.7 });
  if (R.lod > 24) R.line(ink, '#2f3b40', 1.4, { a: 0.72 });
  // the stain, darker at its tide mark
  const wet = P().sm([5, 20, 17, 16, 27, 24, 23, 35, 30, 46, 21, 58, 26, 68, 14, 78, 4, 70]);
  R.fill(wet, '#5fa0b4', { a: 0.42, clip: left });
  R.line(wet, '#2f6f86', 1.1, { a: 0.6, clip: left });
  R.line(P().circ(101, 61, 8.5).m(93.6, 58.6).l(108.4, 58.6).m(93.6, 63.8).l(108.4, 63.8), '#c0402f', 1.3, { a: 0.85, clip: right });
  R.fill(P().poly([56, 12, 61, 15, 66, 12, 64, 79, 61, 78, 58, 79]), '#1b2426', { a: 0.26 });
  R.part(P().poly([67, 74, 72.5, 73, 72.5, 90, 69.8, 86.5, 67, 90]), '#b23a2e', { d: 1.5, hw: 0.8 });
}

D.documents = { w: 122, h: 84, draw(R, W, H, o) {
  if (o.id === 'v_logbook') { logBook(R, o); return; }
  const mn = tintOr(o.tint, C.manila);
  R.part(P().rp([28, 2, 104, 4, 103, 42, 27, 42], 1.5), shade(C.paper, -0.05), { d: 3 });
  const pa = R.part(P().rp([14, 6, 92, 10, 90, 48, 12, 46], 1.5), C.paper, { d: 3 });
  R.line(P().m(22, 16).l(70, 18).m(22, 23).l(82, 25.5).m(22, 30).l(76, 32.3), '#3b3f3c', 0.8, { a: 0.4, clip: pa });
  R.part(P().rp([4, 14, 40, 14, 46, 20, 118, 20, 118, 80, 4, 80], 3), shade(mn, -0.14), { d: 5 });
  const fr = R.part(P().rp([2, 30, 112, 26, 120, 82, 6, 84], 3), mn, { d: 7, ao: 0.4 });
  const st = P(-0.1, 80, 54);
  st.rr(60, 44, 40, 20, 2);
  R.line(st, '#c0402f', 1.5, { a: 0.85, clip: fr });
  R.line(P(-0.1, 80, 54).rr(63.5, 47.5, 33, 13, 1.5), '#c0402f', 0.8, { a: 0.7, clip: fr });
  R.line(P().circ(26, 66, 9).circ(26, 66, 6.5), '#c0402f', 1, { a: 0.6, clip: fr });
  R.tube(P().m(100, 30).l(100, 8).q(100, 2, 105, 2).q(110, 2, 110, 8).l(110, 27).q(110, 31, 106.5, 31).q(103, 31, 103, 27).l(103, 11), C.steelL, 2.2);
}};

D.luckycat = { w: 90, h: 100, draw(R, W, H, o) {
  const bod = tintOr(o.tint, '#e8e1cf'), red = '#b8392b', gold = C.gold;
  R.part(P().rp([61, 66, 69, 32, 72, 14, 88, 13, 90, 28, 81, 68], [6, 6, 8, 8, 6, 6]), bod, { d: 6 });
  if (R.lod > 36) R.line(P().m(77, 14).l(77, 19).m(82.5, 14).l(82.5, 19), shade(bod, -0.35), 0.8, { a: 0.8 });
  R.part(P().rp([17, 54, 71, 54, 80, 98, 9, 98], [14, 14, 7, 7]), bod, { d: 10 });
  R.part(P().rp([12, 32, 18, 4, 40, 16], [3, 2, 3]), bod, { d: 4 });
  R.part(P().rp([48, 16, 61, 8.6, 63.5, 14.5, 70.5, 12.5, 76, 32], [3, 1, 0, 1, 3]), bod, { d: 4 }); // chipped ear
  const head = R.part(P().ell(44, 38, 31, 26), bod, { d: 8 });
  R.fill(P().poly([19, 26, 21, 11, 33, 18]), '#c96a5a', { a: 0.9 });
  R.fill(P().poly([55, 18, 60, 15, 63, 19, 67.4, 18, 69, 26]), '#c96a5a', { a: 0.9 });
  R.fill(P().ell(25, 21, 9, 7), '#c98b4a', { a: 0.75, clip: head });
  R.part(P().m(16, 58).q(44, 73, 72, 58).l(72, 65).q(44, 80, 16, 65).z(), red, { d: 3, hw: 0.9, ao: 0.3 });
  R.part(P().circ(44, 74, 6), gold, { d: 2.5, hw: 1 });
  R.line(P().m(44, 75).l(44, 79.5).m(39, 73).l(49, 73), OUTLINE, 0.9, { a: 0.6 });
  R.part(P().ell(31, 86, 16, 10), gold, { d: 3.5, hw: 1.1, ao: 0.35 });
  R.line(P().ell(31, 86, 11.5, 6.6), shade(gold, -0.35), 0.8, { a: 0.7 });
  R.part(P().ell(18, 81, 8, 7), bod, { d: 2.5, ao: 0.35 });
  R.line(P().m(27, 37).q(32, 31.5, 37, 37).m(51, 37).q(56, 31.5, 61, 37), '#1f2524', 1.6, { a: 0.95 });
  R.fill(P().poly([41.5, 42, 46.5, 42, 44, 45.2]), '#c45a4a');
  R.line(P().m(40, 47.5).q(42, 50, 44, 47.5).q(46, 50, 48, 47.5), '#1f2524', 1, { a: 0.85 });
  if (R.lod > 34) R.line(P().m(14, 43).l(30, 44).m(15, 49).l(30, 47).m(74, 43).l(58, 44).m(73, 49).l(58, 47), '#1f2524', 0.7, { a: 0.55 });
  glint(R, P().ell(30, 22, 7, 3.6, false, -0.5), 0.5, head);
}};

D.bottle = { w: 48, h: 100, draw(R, W, H, o) {
  const lab = tintOr(o.tint, '#e2d8bf');
  const outer = [16, 10, 32, 10, 32, 26, 45, 40, 45, 97, 3, 97, 3, 40, 16, 26];
  R.part(P().rp([6, 47, 42, 47, 42, 94.5, 6, 94.5], [2, 2, 3, 3]), '#a9662a', { d: 7, hw: 1, line: false, out: false });
  const g = R.part(P().rp(outer, [1, 1, 6, 8, 4, 4, 8, 6]), '#5a6a64', { alpha: 0.45, d: 4, hl: 0.9 });
  R.line(P().m(5, 47).l(43, 47), '#e8b878', 0.9, { a: 0.7 });
  R.part(P().rr(6, 56, 36, 28, 2), lab, { d: 4, hw: 1, out: false });
  R.part(P().rr(6, 61.5, 36, 5), '#2c2622', { d: 1, hl: 0, line: false, out: false });
  R.part(P().circ(24, 75, 4.2), C.gold, { d: 1.5, hw: 0.7, line: false });
  R.part(P().rr(16, 15, 16, 6, 1), C.gold, { d: 1.5, hw: 0.7 });
  R.part(P().rr(15, 0, 18, 13, 2.5), '#3a2a20', { d: 3 });
  glint(R, P().rr(8, 44, 3, 48, 1.5), 0.45, g);
  glint(R, P().rr(19, 14, 2, 12, 1), 0.4, g);
}};

D.radio = { w: 58, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#41493b');
  R.tube(P().m(15, 32).l(15, 4), C.rubber, 7);
  R.part(P().rr(10.5, 0, 9, 6, 3), C.rubber, { d: 1.5 });
  R.part(P().rr(31, 18, 11, 12, 2), C.rubber, { d: 2, tex: R.lod > 40 ? grooveTex : null });
  R.part(P().rr(45, 21, 7, 9, 2), C.rubber, { d: 1.5 });
  R.part(P().rr(1, 44, 6, 20, 2), C.rubber, { d: 2 });
  const b = R.part(P().rp([6, 28, 52, 28, 52, 98, 6, 98], 6), col, { d: 8 });
  R.part(P().rr(12.5, 35.5, 33, 15, 2), '#1f3533', { d: 0, hl: 0.6, hw: 0.8, inset: true });
  R.fill(P().rect(16, 45, 3, 3).rect(20.5, 43, 3, 5).rect(25, 41, 3, 7), '#8fd2c2', { a: 0.6 });
  const g = P();
  for (let y = 58; y <= 90; y += 6) g.rr(14, y, 30, 2.8, 1.4);
  R.part(g, '#151b1b', { d: 0, hl: 0.5, hw: 0.7, inset: true, line: false, out: false, grad: false });
  R.fill(P().circ(40, 32, 1.6), C.flare, { a: 0.95 });
}};

D.can = { w: 80, h: 92, draw(R, W, H, o) {
  const lab = tintOr(o.tint, '#a63c2c');
  R.part(P().m(6, 16).e(40, 16, 34, 10, Math.PI, TAU).l(74, 80).e(40, 80, 34, 10, 0, Math.PI).z(), C.steel, { d: 9, hw: 1.3 });
  const l = R.part(P().m(6, 25).e(40, 25, 34, 10, Math.PI, 0, true).l(74, 71).e(40, 71, 34, 10, 0, Math.PI).z(), '#d8ccb0', { d: 9, line: true, out: false });
  R.part(P().m(6, 38).e(40, 38, 34, 10, Math.PI, 0, true).l(74, 54).e(40, 54, 34, 10, 0, Math.PI).z(), lab, { d: 9, hl: 0.6, line: false, out: false });
  R.fill(P().ell(37, 56, 10, 4.6).poly([46, 56, 54, 51, 54, 61]), '#efe6d2', { a: 0.9 });
  R.fill(P().circ(31, 55, 1.1), lab);
  if (R.lod > 30) R.line(P().m(7, 21).e(40, 21, 34, 10, Math.PI, 0, true).m(7, 75).e(40, 75, 34, 10, Math.PI, 0, true), OUTLINE, 0.8, { a: 0.45 });
  const lid = R.part(P().ell(40, 16, 34, 10), shade(C.steel, 0.12), { d: 2, hl: 0.6 });
  R.line(P().ell(40, 16, 29, 8), OUTLINE, 0.8, { a: 0.45, clip: lid });
  R.tube(P().ell(51, 14.5, 6, 3), C.steelL, 1.8);
  R.fill(P().circ(45, 15, 1.6), C.steelD);
}};

D.bolts = { w: 92, h: 82, draw(R, W, H, o) {
  const st = tintOr(o.tint, C.steel);
  bolt(R, 22, 17, 0.42, 58, 10, shade(st, -0.08));
  bolt(R, 14, 63, -0.55, 70, 12, st);
  const hex = [];
  for (let i = 0; i < 6; i++) { const a = 0.26 + (i / 6) * TAU; hex.push(70 + Math.cos(a) * 15, 61 + Math.sin(a) * 15); }
  R.part(P().poly(hex).circ(70, 61, 6.2, true), shade(st, 0.06), { d: 4, hw: 1.1 });
  R.line(P().circ(70, 61, 10.5), OUTLINE, 0.8, { a: 0.35 });
  R.fill(P().ell(56, 73, 4, 2.4).ell(38, 45, 3, 2), C.rust, { a: 0.5 });
}};

D.wires = { w: 100, h: 92, draw(R, W, H, o) {
  const ins = tintOr(o.tint, '#4b6e6f');
  R.tube(P().ell(46, 44, 39, 30, false, -0.12), shade(ins, -0.12), 6.5);
  R.tube(P().ell(48, 46, 33, 24, false, -0.1), ins, 6.5);
  R.tube(P().ell(45, 43, 27, 18.5, false, -0.15), shade(ins, 0.1), 6.5);
  R.part(P(-0.25, 12, 44).rr(5, 32, 13, 24, 2), '#2a2f2e', { d: 3, hw: 0.8 });
  R.tube(P().m(74, 62).c(84, 70, 82, 82, 93, 86), '#a8402e', 5);
  R.tube(P().m(60, 70).c(63, 82, 72, 88, 82, 90), '#d9cfb6', 5);
  R.tube(P().m(93, 86).l(98.5, 88), C.copper, 2.6, { line: false });
  R.tube(P().m(82, 90).l(88, 90.5), C.copper, 2.6, { line: false });
}};

// Field finds from the 霧中通信 stations.
D.reel = { w: 100, h: 100, draw(R, W, H, o) {
  const rim = tintOr(o.tint, C.teal), cx = 48, cy = 48;
  R.tube(P().m(62, 88).c(76, 98, 84, 88, 98, 95), '#5a4032', 4.4);
  R.part(P().circ(cx + 3, cy + 3, 46), shade(rim, -0.45), { d: 0, hl: 0 });
  // wound tape seen through the windows of the front flange
  R.part(P().circ(cx, cy, 40), '#5a4032', { d: 0, hl: 0, out: false, line: false });
  R.line(P().circ(cx, cy, 34).circ(cx, cy, 29).circ(cx, cy, 24).circ(cx, cy, 19), '#c79a78', 0.7, { a: 0.4 });
  const f = P().circ(cx, cy, 46);
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 - Math.PI / 2, a0 = a - 0.66, a1 = a + 0.66;
    f.m(cx + Math.cos(a0) * 18, cy + Math.sin(a0) * 18).l(cx + Math.cos(a0) * 36, cy + Math.sin(a0) * 36).e(cx, cy, 36, 36, a0, a1)
      .l(cx + Math.cos(a1) * 18, cy + Math.sin(a1) * 18).e(cx, cy, 18, 18, a1, a0, true).z();
  }
  R.part(f, rim, { d: 4, hw: 1.3 });
  R.part(P().circ(cx, cy, 12), C.steelL, { d: 3.5, hw: 1 });
  R.fill(P().circ(cx, cy, 4.6), C.ink);
  R.line(P().m(cx, cy - 10).l(cx, cy - 6).m(cx + 8.6, cy + 5).l(cx + 5.2, cy + 3).m(cx - 8.6, cy + 5).l(cx - 5.2, cy + 3), C.ink, 1.5);
  // label with the ship's number
  R.part(P().rr(38, 67, 20, 13, 1.5), C.bone, { d: 2, hw: 0.7, out: false });
  R.line(P().m(42, 71.5).l(54, 71.5).m(42, 75.5).l(50, 75.5), C.medred, 1.1);
}};

D.relay = { w: 96, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, C.copper);
  for (const x of [20, 62]) {
    R.part(P().rr(x, 1, 14, 18, 2.5), C.brass, { d: 3, hw: 1 });
    if (R.lod > 30) R.line(P().m(x, 6).l(x + 14, 5).m(x, 9.5).l(x + 14, 8.5), OUTLINE, 0.8, { a: 0.5 });
    R.part(P().rr(x - 4, 12, 22, 10, 2), C.steel, { d: 3, hw: 1 });
  }
  R.part(P().rr(4, 19, 88, 78, 9), '#3f484a', { d: 9, hw: 1.4 });
  const pl = R.part(P().rr(11, 26, 74, 60, 5), col, { d: 4, hw: 1.2, ao: 0.4 });
  // scorched corner
  R.fill(P().ell(82, 86, 40, 26, false, -0.5), '#1d120d', { a: 0.34, clip: pl });
  R.fill(P().ell(88, 90, 28, 17, false, -0.5), '#120c09', { a: 0.5, clip: pl });
  const sl = P();
  for (let x = 20; x < 52; x += 9) sl.rr(x, 38, 5.4, 34, 2.7);
  R.part(sl, '#1a2020', { d: 0, hl: 0.6, hw: 0.9, inset: true, line: false, out: false, grad: false });
  R.part(P().rr(59, 37, 18, 18, 3), C.poly, { d: 2, hl: 0.5, inset: true, out: false });
  R.fill(P().circ(68, 46, 8), C.flare, { a: 0.28 });
  R.part(P().circ(68, 46, 5), C.flare, { d: 1.8, hw: 0.9, line: false, out: false });
  R.part(P().rr(59, 63, 18, 7, 1.5), C.bone, { d: 1.5, hw: 0.7, out: false });
  for (const x of [17, 79]) for (const y of [31.5, 80.5]) screw(R, x, y, 2.6, C.steelL);
}};

D.chart = { w: 166, h: 90, draw(R, W, H, o) {
  const sea = tintOr(o.tint, '#7ba3a3');
  const f = (x) => (x < 56 ? 13 - (x - 4) * 10 / 52 : x < 109 ? 3 + (x - 56) * 10 / 53 : 13 - (x - 109) * 10 / 53); // sheet folds at x = 56 and 109
  const S = (p) => p.map((v, i) => (i % 2 ? v + f(p[i - 1]) : v));
  for (const [a, b, k] of [[4, 56, 0], [56, 109, -0.17], [109, 162, 0.04]]) {
    R.part(P().poly(S([a, 0, b, 0, b, 74, a, 74])), shade(C.paper, k), { d: 3 });
    R.part(P().poly(S([Math.max(a, 9), 5, Math.min(b, 157), 5, Math.min(b, 157), 69, Math.max(a, 9), 69])), shade(sea, k), { d: 0, hl: 0, line: false, out: false });
  }
  // coast: the port top left, the refinery bottom right
  const land = P().poly(S([9, 5, 45, 5, 47, 15, 37, 18, 40, 28, 27, 31, 22, 42, 9, 46])).poly(S([157, 30, 147, 32, 143, 42, 128, 44, 122, 55, 109, 58, 100, 69, 109, 69, 157, 69])).poly(S([72, 45, 80, 42, 86, 47, 78, 52]));
  R.fill(land, shade(C.paper, -0.06));
  R.line(land, '#3d5a5c', 0.9, { a: 0.75 });
  if (R.lod > 30) R.line(P().pl(S([9, 54, 28, 49, 34, 37, 47, 33, 52, 5])).pl(S([90, 69, 109, 49, 118, 46, 124, 37, 138, 34, 143, 24, 157, 21])), '#3d5a5c', 0.7, { a: 0.4 });
  // red pencil course
  R.line(P().pl(S([41, 23, 56, 19, 70, 20, 90, 27, 109, 32, 131, 38])), '#c0392b', 2, { a: 0.95 });
  R.line(P().circ(37, 23 + f(37), 5), '#c0392b', 1.6);
  R.line(P().pl(S([129, 33, 139, 43])).pl(S([139, 33, 129, 43])), '#c0392b', 2);
  R.fill(star(82, 62 + f(82), 10, 2.6), '#33474a', { a: 0.8 }); // compass rose
}};

/** The glass of a lighthouse lamp: rings stepped around a bull's eye, in a brass hoop on its foot. */
function lampGlass(R, o) {
  const gl = tintOr(o.tint, '#7ec8d9'), eye = shade(gl, 0.34), cx = 55, cy = 42;
  R.glow(cx, cy, 55, shade(gl, 0.4), 0.4);
  R.part(P().rp([38, 76, 72, 76, 86, 91, 24, 91], [2, 2, 3, 3]), shade(C.brass, -0.12), { d: 4 });
  R.part(P().circ(cx, cy, 41.5).circ(cx, cy, 34, true), C.brass, { d: 5, hw: 1.4 });
  const g = R.part(P().circ(cx, cy, 34.5), gl, { d: 6, hw: 1.4 });
  // every step is lit at its upper edge and dark below it
  for (const r of [28.5, 22.5, 16.5]) {
    R.line(P().circ(cx, cy, r), shade(gl, -0.62), 1.3, { a: 0.75, clip: g });
    R.line(P().m(cx - (r + 1.8) * 0.94, cy - (r + 1.8) * 0.34).e(cx, cy, r + 1.8, r + 1.8, Math.PI * 1.11, Math.PI * 1.89), '#ffffff', 1.5, { a: 0.62, clip: g });
  }
  R.part(P().circ(cx, cy, 11.5), eye, { d: 5, hw: 1.3 });
  R.fill(P().poly([30, 6, 44, 2, 74, 78, 60, 82]), '#ffffff', { a: 0.2, clip: g });
  R.fill(P().ell(51, 37.5, 4.6, 3, false, -0.6), '#ffffff', { a: 0.95 });
  for (const [x, y] of [[28.4, 15.4], [81.6, 15.4], [28.4, 68.6], [81.6, 68.6]]) screw(R, x, y, 2.4, C.steelL);
}

D.prism = { w: 110, h: 92, draw(R, W, H, o) {
  if (o.id === 'v_lens') { lampGlass(R, o); return; }
  const br = tintOr(o.tint, C.brass);
  R.glow(56, 42, 54, C.flare, 0.42);
  // a thin white ray enters the glass, a warm spectrum fans out; both fade with the distance
  R.fn((ctx) => {
    for (const [c, x0, x1, pts] of [
      [[255, 246, 230], 27, -3, [-3, 21.8, 27, 37.3, 27, 40.7, -3, 25.2]],
      [[255, 208, 112], 74, 112, [74, 25, 112, 2, 112, 20]],
      [[255, 140, 70], 74, 112, [74, 25, 112, 20, 112, 38]],
      [[255, 74, 54], 74, 112, [74, 25, 112, 38, 112, 56]],
    ]) {
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0.6, css(c, 1)); g.addColorStop(1, css(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); P().poly(pts).emit(ctx, 0, 0); ctx.fill();
    }
  });
  // lamp bracket under the glass
  R.part(P().rp([8, 70, 64, 79, 103, 60, 103, 73, 64, 92, 8, 82], 2), br, { d: 4, hw: 1.2 });
  R.line(P().m(64, 79).l(64, 91), OUTLINE, 0.9, { a: 0.5 });
  for (const [x, y] of [[18, 78], [52, 84], [84, 77]]) screw(R, x, y, 2.6, C.steelL);
  // glass: lit side, dark front, the far edges seen through it
  R.part(P().poly([38, 6, 71, 1, 100, 58, 64, 76]), '#ff5a45', { d: 5, hw: 1.3 });
  const fr = R.part(P().poly([38, 6, 64, 76, 11, 68]), '#a63226', { d: 6, hw: 1.5 });
  R.fill(P().poly([38, 6, 50, 38, 27, 58, 15, 63]), '#ff8a72', { a: 0.28, clip: fr });
  R.line(P().m(38, 6).l(40, 53).l(11, 68).m(40, 53).l(64, 76), '#ffc9ba', 0.9, { a: 0.55, clip: fr });
  R.fill(P().poly([48, 5, 58, 3.4, 89, 63.5, 79, 68.5]), '#ffffff', { a: 0.3 });
  R.line(P().m(38, 6).l(64, 76).l(100, 58), '#ffe2d6', 1.3, { a: 0.9 });
  R.line(P().m(24, 38).l(47, 33), '#ffffff', 2.2, { u: true, a: 0.75, clip: fr });
  R.fill(star(71, 7, 8, 1.6), '#ffffff', { a: 0.95 });
}};

D.mallet = { w: 100, h: 100, draw(R, W, H, o) {
  const wood = tintOr(o.tint, C.wood), T = () => P(-Math.PI / 4, 42, 42);
  // ash handle, wedged through the head; three notches and two
  R.part(T().rr(37.5, 26, 9, 8, 1.5), shade(wood, 0.22), { d: 2 });
  const hd = R.part(T().rp([37.5, 50, 46.5, 50, 48.5, 112, 35.5, 112], [1, 1, 5, 5]), shade(wood, 0.22), { d: 4, hw: 1.2 });
  if (R.lod > 30) { const nt = T(); for (const y of [78, 82, 86, 93, 97]) nt.m(36, y).l(44, y); R.line(nt, OUTLINE, 1.2, { a: 0.6, clip: hd }); }
  // long caulking head: thick waist, slotted arms, iron hoops
  const b = R.part(T().rp([-6, 32, 23, 32, 29, 29, 55, 29, 61, 32, 90, 32, 90, 53, 61, 53, 55, 56, 29, 56, 23, 53, -6, 53], 2), wood, { d: 8, hw: 1.3 });
  R.fill(T().rr(5, 40, 14, 3.6, 1.8).rr(65, 40, 14, 3.6, 1.8), '#21140c', { a: 0.85 });
  if (R.lod > 30) R.line(T().m(30, 37).l(53, 36).m(31, 44).l(54, 44).m(66, 48).l(80, 48).m(4, 48).l(18, 48), shade(wood, -0.4), 0.8, { a: 0.55, clip: b });
  for (const x of [-8, 82]) R.part(T().rr(x, 30, 10, 25, 2), C.steel, { d: 5, hw: 1.2, ao: 0.35 });
  for (const x of [21, 58]) R.part(T().rr(x, 30.4, 5, 24.2, 1.2), C.steel, { d: 4, hw: 1, ao: 0.35 });
}};

D.axe = { w: 64, h: 132, draw(R, W, H, o) {
  const sv = tintOr(o.tint, C.steelL);
  R.part(P().m(31, 5).l(41, 5).c(42, 46, 39, 84, 45, 124).l(33, 126).c(29, 86, 32, 46, 31, 5).z(), '#6b3a2b', { d: 4, hw: 1.2 });
  R.part(P().rr(30.5, 118, 16, 12, 4), sv, { d: 4, hw: 1.1 });
  // silver head with a bright edge and the three cut lines of a launching axe
  const hd = R.part(P().m(46, 12).l(49, 15).l(49, 38).l(46, 41).l(29, 41).q(19, 42, 8, 61).q(-4, 33, 7, 3).q(18, 13, 29, 12).z(), sv, { d: 7, hw: 1.5 });
  R.fill(P().m(7, 3).q(-4, 33, 8, 61).l(13, 53).q(5, 33, 12, 7).z(), '#ffffff', { a: 0.5, clip: hd });
  R.line(P().m(12, 7).q(5, 33, 13, 53), '#5d6c70', 0.9, { a: 0.7, clip: hd });
  R.line(P().m(17, 19.5).l(29, 19.5).m(16, 26.5).l(29, 26.5).m(17, 33.5).l(29, 33.5), '#4f5e62', 1.3, { a: 0.85 });
  R.part(P().circ(39, 26.5, 4.6), C.gold, { d: 1.8, hw: 0.9, out: false });
  // red and white festival cord
  R.tube(P().m(41, 52).c(58, 56, 47, 74, 54, 84), '#c23a2c', 3.6);
  for (const i of [0, 1]) R.tube(P().m(30, 50.5 + i * 5).l(42.5, 47.5 + i * 5).m(30, 60.5 + i * 5).l(42.5, 57.5 + i * 5), i ? C.bone : '#c23a2c', 4.4, { cap: 'butt', line: !i });
  R.part(P().rr(49, 82, 10, 6, 2), C.gold, { d: 1.6, hw: 0.8 });
  const ts = R.part(P().rp([50, 87, 58, 87, 62, 106, 46, 106], [1, 1, 2, 2]), '#c23a2c', { d: 3, hw: 1 });
  R.line(P().m(52, 90).l(50.5, 106).m(54, 90).l(54, 106).m(56, 90).l(57.8, 106), OUTLINE, 0.8, { a: 0.45, clip: ts });
}};

// Shipyard-era finds: medicine, plant hardware, dock paperwork.
D.hemostat = { w: 100, h: 88, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#c8503c'), A = Math.PI, T = () => P(-0.26, 50, 44);
  const arc = (sh, a, b, d0, d1) => sh.m(50 + 44 * Math.cos(a * A), 27 + 20 * Math.sin(a * A) + d0) // patch of the near band between two angles
    .e(50, 27 + d0, 44, 20, a * A, b * A, true).l(50 + 44 * Math.cos(b * A), 27 + 20 * Math.sin(b * A) + d1).e(50, 27 + d1, 44, 20, b * A, a * A).z();
  // webbing loop: inside of the far half, near band
  R.part(crescent(50, 27, 44, 20, 32, T()), shade(col, -0.5), { d: 0, hw: 0.9, hl: 0.4 });
  const bd = R.part(arc(T(), 1, 0, 0, 32), col, { d: 8, hw: 1.3 });
  stitch(R, T().m(6, 31.5).e(50, 31.5, 44, 20, A, 0, true).m(6, 54.5).e(50, 54.5, 44, 20, A, 0, true), bd, 0.45);
  // label to the right, clear of the count badge
  R.part(arc(T(), 0.37, 0.1, 5, 26), C.bone, { d: 3, hw: 0.9, ao: 0.3, out: false });
  R.part(P(-0.6, 84, 46).poly(crossPts(84, 46, 14, 5)), C.medteal, { d: 1.2, hw: 0.7, line: false });
  // base plate, windlass rod, clip
  R.part(arc(T(), 0.86, 0.5, 3, 29), C.poly, { d: 4, ao: 0.4, out: false });
  R.tube(P().m(9, 83).l(55, 33), C.steelL, 9);
  R.part(P(-0.83, 38, 51).rr(32, 41, 11, 19, 3), C.rubber, { d: 3, hw: 0.9, ao: 0.4 });
}};

D.antidote = { w: 108, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#589c8e'), T = () => P(0.5, 60, 50, 1, 5, 6);
  // tilted so that the canister and the mouthpiece stay clear of the count badge; a dose of mist leaves to the left
  R.glow(10, 48, 24, C.fog, 0.45);
  R.fill(T().circ(7, 70, 3.4).circ(9, 60, 2.6).circ(-1, 64, 2.4).circ(0, 75, 2).circ(8, 80, 2), C.fog, { a: 0.95 });
  R.part(T().rr(54, -8, 28, 50, [10, 10, 2, 2]), C.steelL, { d: 8, hw: 1.4 });
  R.part(T().rect(54, 22, 28, 6), C.steelD, { d: 2, hw: 0.7, out: false });
  // one-piece body, bone rim around the mouthpiece
  R.part(T().rp([48, 31, 88, 31, 87, 86, 26, 86, 23, 59, 48, 55], [4, 4, 13, 3, 3, 7]), col, { d: 9, hw: 1.4 });
  R.part(T().rp([17, 56, 27, 55, 30, 88, 20, 89], 3), C.bone, { d: 4, hw: 1.1 });
  R.part(T().ell(19, 73, 3.8, 13, false, -0.1), '#17211f', { d: 0, hl: 0.55, inset: true, out: false });
  R.part(T().rr(56, 40, 24, 24, 3), C.bone, { d: 3, hw: 0.9, ao: 0.25, out: false });
  R.part(T().poly(crossPts(68, 52, 16, 5.6)), shade(col, -0.2), { d: 1.4, hw: 0.7, line: false });
}};

D.v_gauge = { w: 84, h: 100, draw(R, W, H, o) {
  const br = tintOr(o.tint, C.brass), cx = 42, cy = 41, at = (t) => (0.75 + 1.5 * t) * Math.PI;
  const stem = R.part(P().rr(34, 84, 16, 16, 2), shade(br, -0.14), { d: 4, hw: 1 });
  const th = P(); for (let y = 88; y < 99; y += 3.4) th.m(33, y + 1).l(51, y - 1);
  R.line(th, OUTLINE, 0.8, { a: 0.55, clip: stem });
  const nut = R.part(P().rr(28, 74, 28, 12.5, 2), br, { d: 3, hw: 1 });
  R.line(P().m(36, 74).l(36, 87).m(48, 74).l(48, 87), OUTLINE, 0.8, { a: 0.45, clip: nut });
  R.part(P().circ(cx, cy, 40).circ(cx, cy, 31.5, true), br, { d: 8, hw: 1.5 });
  const dial = R.part(P().circ(cx, cy, 31.5), '#ebe4cf', { d: 4, hw: 0.8, hl: 0.5, sh: 0.6, inset: true });
  R.line(P().m(cx + 24 * Math.cos(at(0.76)), cy + 24 * Math.sin(at(0.76))).e(cx, cy, 24, 24, at(0.76), at(1)), C.medred, 6.5, { u: true, cap: 'butt' });
  const tk = P();
  for (let i = 0; i <= 10; i++) {
    const a = at(i / 10), r0 = i % 5 ? 23.5 : 19.5;
    tk.m(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0).l(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28);
  }
  R.line(tk, '#2a2f2e', R.lod > 40 ? 1.1 : 0.9, { a: 0.9 });
  R.fill(hand(cx, cy, at(0.62), 24, 5.5, 9), '#1d2322');
  R.part(P().circ(cx, cy, 4.6), br, { d: 1.6, hw: 0.7, out: false });
  glint(R, P().m(17, 34).q(21, 17, 38, 12.5).q(26, 20, 21, 38).z(), 0.5, dial);
}};

D.v_manifest = { w: 128, h: 80, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#34506a'), flat = { d: 0, hl: 0 }, T = () => P(-0.05, 64, 40);
  R.part(T().rr(8, 12, 112, 64, 5), shade(col, -0.3), flat);
  // index tabs, then the page block over them
  for (const [y, c] of [[18, C.medred], [31, C.amber], [44, C.teal]]) R.part(T().rr(108, y, 19, 9.5, 2), c, flat);
  R.fill(T().rect(109, 24.5, 17, 2.4).rect(109, 37.5, 17, 2.4).rect(109, 50.5, 17, 2.4), OUTLINE, { a: 0.3 });
  R.part(T().rr(12, 13, 104, 59, 2), C.paper, { d: 5, hl: 0 });
  R.line(T().m(14, 66).l(114, 66).m(14, 69).l(114, 69).m(112.5, 16).l(112.5, 63), '#3b3f3c', 0.7, { a: 0.4 });
  // cover: spine with two brass bands, metal corners, ship label
  R.part(T().rr(3, 3, 107, 60, [8, 4, 4, 8]), col, { d: 6, hw: 1.3 });
  R.fill(T().rr(3, 3, 16, 60, [8, 0, 0, 8]), OUTLINE, { a: 0.22 });
  R.line(T().m(19, 3.4).l(19, 62.6), OUTLINE, 0.9, { a: 0.6 });
  R.line(T().m(3.6, 16).l(19, 16).m(3.6, 50).l(19, 50), C.brass, 1.6, { a: 0.9, cap: 'butt' });
  R.part(T().poly([96, 3, 110, 3, 110, 17]).poly([96, 63, 110, 63, 110, 49]), C.brass, { d: 2, hw: 0.8, out: false });
  R.part(T().rr(28, 14, 48, 32, 2), C.bone, { d: 3, hw: 0.9, ao: 0.25, out: false });
  R.line(T().m(34, 38).l(70, 38), '#3b3f3c', 0.9, { a: 0.5 });
  R.fill(T().poly([36, 26, 68, 26, 63, 34, 41, 34]).rect(47, 20, 9, 6).rect(58, 17, 3, 9), col);
  R.part(T().rr(83, 0, 9, 77, 2), C.leather, { d: 3, hw: 0.9, ao: 0.35 });
  R.part(T().rr(79, 25, 17, 15, 2.5).rr(83.5, 29, 8, 7, 1, true), C.brass, { d: 2.5, hw: 0.9, ao: 0.35 });
}};

D.v_catalyst = { w: 56, h: 118, draw(R, W, H, o) {
  const pt = tintOr(o.tint, '#e9dfc0'), cx = 28;
  R.glow(cx, 60, 52, '#ffd98a', 0.45);
  // threaded necks: the core is screwed into a pipe
  R.part(P().rr(21, 0, 14, 13, 2).rr(21, 106, 14, 12, 2), C.brass, { d: 4 });
  R.line(P().m(21, 4).l(35, 4).m(21, 7.4).l(35, 7.4).m(21, 111).l(35, 111).m(21, 114.4).l(35, 114.4), OUTLINE, 0.8, { a: 0.55 });
  // platinum honeycomb: dark cells, the amber depth of each shifted away from the light
  R.part(P().rr(8, 26, 40, 68, 3), pt, { d: 6, hw: 1.3 });
  const cells = (r, dx, dy) => {
    const sh = P(0, 0, 0, 1, dx, dy);
    for (let j = 0, y = 29.5; y < 95; j++, y += 9.97) for (let x = j % 2 ? cx - 17.25 : cx - 11.5; x < 47; x += 11.5) {
      sh.poly([x, y - r, x + r * 0.866, y - r / 2, x + r * 0.866, y + r / 2, x, y + r, x - r * 0.866, y + r / 2, x - r * 0.866, y - r / 2]);
    }
    return sh;
  };
  R.fill(cells(4.7, 0, 0), '#3a1f0b');
  R.fill(cells(3.7, 0.6, 0.8), '#a35c17');
  // sight glass, cage bars, knurled caps, brass rings
  glint(R, P().rr(13.5, 28, 3.6, 62, 1.8), 0.34);
  R.part(P().rr(3.5, 24, 8, 72, 2).rr(44.5, 24, 8, 72, 2), C.steel, { d: 2.6, hw: 1, ao: 0.4 });
  const cp = R.part(P().rr(2, 11, 52, 18, 4).rr(2, 90, 52, 18, 4), '#76817f', { d: 5, hw: 1.3 });
  if (R.lod > 30) { const kn = P(); for (let x = 8; x < 52; x += 5) kn.m(x, 14).l(x, 26).m(x, 93).l(x, 105); R.line(kn, OUTLINE, 0.9, { a: 0.35, clip: cp }); }
  R.part(P().rect(2, 25, 52, 5).rect(2, 88, 52, 5), C.brass, { d: 1.6, hw: 0.8, out: false });
  if (R.lod > 30) R.fill(star(37, 40, 8, 1.6), '#ffffff', { a: 0.95 });
}};

D.v_flarebox = { w: 148, h: 74, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#59644c');
  R.part(P().rp([13, 1, 135, 1, 142, 27, 6, 27], [6, 6, 1, 1]), shade(col, -0.12), { d: 3 });
  R.part(P().rp([20, 5, 128, 5, 133, 24, 15, 24], 2), shade(col, -0.38), { d: 3, inset: true, hl: 0.5, out: false });
  // fire placard to the right, clear of the name label
  R.line(P().m(32, 11.5).l(64, 11.5).m(32, 17).l(54, 17), C.bone, 1.8, { a: 0.5 });
  R.part(P().poly([106, 4.5, 117, 14.5, 106, 24.5, 95, 14.5]), C.flare, { d: 2, hw: 0.8, out: false });
  R.fill(P().m(106.8, 7.6).q(107.2, 10.8, 109.2, 12.8).q(111.6, 15.6, 109.6, 18.4).q(108, 20.4, 105.8, 20.4).q(103.2, 20.4, 102.2, 18).q(101.2, 15.4, 103, 13).q(103.6, 14.4, 104.6, 14.6).q(104.2, 11, 106.8, 7.6).z(), C.bone);
  R.part(P().rp([5, 25, 143, 25, 147, 62, 1, 62], 2), '#222928', { d: 4, inset: true });
  // three hand flares: dark grip, red tube with a paper band, striker cap; one shading pass for all of them
  const tube = P(), grip = P(), band = P(), cap = P(), lo = P(), hi = P();
  for (const [x, y, r] of [[14, 32.6, 5.6], [18, 44.6, 5.8], [11, 56.6, 6]]) {
    tube.rr(x + 20, y - r, 90, 2 * r, 1); grip.rr(x, y - r, 24, 2 * r, 2.6); band.rect(x + 40, y - r, 15, 2 * r); cap.rr(x + 106, y - r * 1.1, 13, r * 2.2, 2.8);
    lo.rr(x + 1, y + r * 0.25, 117, r * 0.8, r * 0.4); hi.rr(x + 2, y - r * 0.72, 115, r * 0.3, r * 0.15);
  }
  const flat = { d: 0, hl: 0 };
  R.part(tube, '#c93f2f', { d: 0, hl: 0, ao: 0.4 }); R.part(band, C.bone, flat); R.part(grip, '#2c3132', flat); R.part(cap, C.tan, flat);
  R.fill(lo, OUTLINE, { a: 0.36 });
  R.fill(hi, '#ffffff', { a: 0.34 });
  R.part(P().rp([0, 60, 148, 60, 144, 74, 4, 74], [2, 2, 5, 5]), col, { d: 4, hw: 1.2, ao: 0.35 });
  R.part(P().rr(24, 57, 14, 12, 2).rr(110, 57, 14, 12, 2), C.steel, { d: 2.5, hw: 0.8, ao: 0.35 });
}};

D.j_valve = { w: 100, h: 100, draw(R, W, H, o) {
  const br = tintOr(o.tint, C.brass), wh = '#a8402e';
  R.part(P().rr(14, 66, 72, 22, 3), shade(br, -0.08), { d: 7 });
  for (const x of [1, 79]) {
    const nt = R.part(P().rr(x, 59, 20, 36, 3), br, { d: 6, hw: 1.2 });
    R.line(P().m(x, 69).l(x + 20, 69).m(x, 85).l(x + 20, 85), OUTLINE, 0.9, { a: 0.45, clip: nt });
  }
  R.part(P().rp([36, 50, 64, 50, 74, 68, 70, 94, 50, 99, 30, 94, 26, 68], [3, 3, 8, 8, 14, 8, 8]), br, { d: 9, hw: 1.3 });
  R.part(P().rr(37, 42, 26, 12, 2.5), shade(br, 0.06), { d: 3, hw: 1 });
  R.part(P().rr(46, 22, 8, 22, 1.5), C.steelL, { d: 2.5, hw: 0.9 });
  R.tube(P().ell(50, 21, 38, 16), wh, 8);
  R.tube(P().m(50, 21).l(18, 13).m(50, 21).l(82, 13).m(50, 21).l(50, 36), wh, 5);
  R.part(P().ell(50, 19, 9, 6), br, { d: 2.5, hw: 0.9 });
}};

D.j_filter = { w: 100, h: 92, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#66724f'), T = () => P(-0.2, 50, 46);
  const nk = R.part(T().m(72, 30).l(92, 30).e(92, 46, 6, 16, -Math.PI / 2, Math.PI / 2).l(72, 62).z(), C.steelD, { d: 5, hw: 1 });
  const tl = T(); for (let x = 80; x < 94; x += 4.5) tl.m(x, 30).e(x, 46, 6, 16, -Math.PI / 2, Math.PI / 2);
  R.line(tl, OUTLINE, 0.9, { a: 0.6, clip: nk });
  const bd = R.part(T().m(34, 7).l(58, 7).e(58, 46, 27, 39, -Math.PI / 2, Math.PI / 2).l(34, 85).z(), col, { d: 9, hw: 1.3 });
  R.line(T().m(50, 7).e(50, 46, 27, 39, -Math.PI / 2, Math.PI / 2), C.bone, 5, { u: true, a: 0.85, clip: bd });
  R.part(T().ell(34, 46, 28, 39), shade(col, 0.1), { d: 3, hw: 1.3 });
  R.part(T().ell(34, 46, 22.5, 32.5), shade(col, -0.18), { d: 3, hl: 0.5, inset: true, out: false });
  const ho = T().ell(34, 46, 3, 4.4);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ho.ell(34 + Math.cos(a) * 8.8, 46 + Math.sin(a) * 12.8, 2.8, 4.1); }
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; ho.ell(34 + Math.cos(a) * 17, 46 + Math.sin(a) * 24.8, 2.5, 3.8); }
  R.fill(ho, '#10191a', { a: 0.95 });
}};

D.tape = { w: 100, h: 80, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#7f857d');
  R.part(P().rp([84, 44, 98, 46, 97, 70, 94, 74, 92, 70, 89, 75, 86, 70, 83, 52], [2, 2, 0, 0, 0, 0, 0, 2]), shade(col, 0.08), { d: 3 });
  R.part(P().m(4, 34).e(50, 34, 46, 28, Math.PI, TAU).l(96, 48).e(50, 48, 46, 28, 0, Math.PI).z(), shade(col, -0.08), { d: 6 });
  const top = R.part(P().ell(50, 34, 46, 28).ell(50, 34, 23, 13.5, true), col, { d: 3, hw: 1.2 });
  if (R.lod > 30) R.line(P().ell(50, 34, 39, 23.5).ell(50, 34, 31, 18.5), shade(col, -0.25), 0.7, { a: 0.5, clip: top });
  R.part(P().ell(50, 34, 23, 13.5).ell(50, 34, 18.5, 10.5, true), C.kraft, { d: 2, hw: 0.8 });
  R.part(crescent(50, 34, 18.5, 10.5, 12), shade(C.kraft, -0.3), { d: 0, hl: 0.4, hw: 0.8, line: false, out: false });
}};

D.fuelcan = { w: 80, h: 100, draw(R, W, H, o) {
  const col = tintOr(o.tint, '#8d3c2f');
  R.part(P().rp([16, 3, 64, 3, 64, 22, 16, 22], 3).rr(20, 8, 10, 8, 2, true).rr(35, 8, 10, 8, 2, true).rr(50, 8, 10, 8, 2, true), shade(col, -0.05), { d: 3 });
  R.part(P().rp([61, 9, 71, 2, 79, 12, 70, 20], 3), C.steelD, { d: 3 });
  const b = R.part(P().rr(3, 18, 74, 80, 7), col, { d: 9 });
  const a1 = Math.atan2(60, 50), a2 = Math.atan2(60, -50);
  R.part(P().rp(armsPoly(40, 58, [a1, a2, a1 + Math.PI, a2 + Math.PI], 36, 5), 2), shade(col, 0.1), { d: 3, hw: 1, ao: 0.3 });
  R.line(P().rr(7.5, 22.5, 65, 71, 5), shade(col, 0.35), 0.9, { a: 0.5, clip: b });
  if (R.lod > 46) R.line(P().m(12, 84).l(20, 80).m(58, 30).l(66, 27), '#e9dccb', 0.7, { a: 0.35 });
}};

D.keycard = { w: 100, h: 72, draw(R, W, H, o) {
  const a = -0.14, T = () => P(a, 50, 36);
  R.part(T().rr(6, 8, 88, 56, 6).rr(83, 27, 4.4, 12, 2.2, true), '#d3d8d0', { d: 6 });
  R.part(T().rr(6, 8, 88, 13, [6, 6, 0, 0]), tintOr(o.tint, C.flare), { d: 3, hw: 0.9, out: false });
  R.part(T().rect(6, 48, 88, 9), '#232a2a', { d: 2, hw: 0.7, hl: 0.4, out: false });
  const chip = R.part(T().rr(14, 27, 20, 16, 3), C.gold, { d: 3, hw: 0.9 });
  R.line(T().m(14, 32.5).l(34, 32.5).m(14, 37.5).l(34, 37.5).m(24, 27).l(24, 43), shade(C.gold, -0.4), 0.8, { a: 0.8, clip: chip });
  if (R.lod > 34) {
    const bc = P(a, 50, 36);
    let x = 42;
    for (let i = 0; i < 14; i++) { const w = 0.8 + hash(i + 5) * 1.6; bc.rect(x, 28, w, 13); x += w + 0.9 + hash(i + 31) * 1.2; }
    R.fill(bc, '#2b3131', { a: 0.75 });
  }
}};
