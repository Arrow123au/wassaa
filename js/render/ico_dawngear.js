// 霧が晴れる日 — drawings: 工房の装備一式. Each crew (js/data/gearsets.js) wears its two colours and its sign on every piece; the forms are shared by all of
// them, twelve of each kind in two cuts. a, b: the two colours, k: the cut (1, 2), m: the sign.
import { P, C, OUTLINE, shade, glint } from './iconkit.js';
import { plate as form, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

/** The cuts of a form are 1, 2 … here; the catalogue writes the first without a number, the second as .1 */
const plate = (key, w, cuts, draw) => form(key, w, cuts, (R, a, b, v, m, o) => draw(R, a, b, (v || 0) + 1, m, o));

const panel = (R, v, c, r = 3, d = 3) => R.part(P().rp(v, r), c, { d });
/** The outline of a vest, 90 wide, with the neck open. */
const TORSO = [14, 8, 32, 6, 38, 21, 52, 21, 58, 6, 76, 8, 74, 33, 84, 44, 81, 93, 9, 93, 6, 44, 16, 33];
const torso = (R, c, d = 5) => panel(R, TORSO, c, 4, d);
const rivets = (R, list, c = C.steelL, r = 2) => { for (let i = 0; i < list.length; i += 2) dot(R, list[i], list[i + 1], r, c, 1); };
const strap = (R, x, y, h, c, w = 9) => { box(R, x, y, w, h, c, 3, 2); box(R, x - 1.5, y + h * 0.42, w + 3, 7, C.steelL, 2, 1); };
const pouch = (R, x, y, w, h, c, flap = shade(c, 0.16)) => { box(R, x, y, w, h, c, 3, 3); panel(R, [x - 1, y - 1, x + w + 1, y - 1, x + w + 1, y + h * 0.34, x + w / 2, y + h * 0.48, x - 1, y + h * 0.34], flap, 2, 2); dot(R, x + w / 2, y + h * 0.36, 1.8, C.brass, 1); };

// ------------------------------------------------------------------ armour
plate('dga_bib', 90, 2, (R, a, b, k, m) => {
  R.tube(P().m(24, 18).q(45, -12, 66, 18), C.leather, 6);
  panel(R, [25, 15, 65, 15, 70, 42, 82, 50, 78, 94, 12, 94, 8, 50, 20, 42], a, 5, 5);
  box(R, 6, 48, 78, 9, b, 3, 2);
  if (k === 2) { pouch(R, 15, 63, 26, 25, shade(a, -0.14)); pouch(R, 49, 63, 26, 25, shade(a, -0.14)); R.tube(P().m(28, 64).l(28, 50), C.steelL, 3); } else { box(R, 20, 64, 50, 25, shade(a, -0.15), 4); ribs(R, 28, 69, 6, 7, 15); }
  seal(R, m, 45, 31, 10, b);
});
plate('dga_cork', 90, 2, (R, a, b, k, m) => {
  torso(R, shade(a, -0.3));
  if (k === 2) R.tube(P().m(25, 24).q(24, 4, 45, 4).q(66, 4, 65, 24), b, 13);
  for (const x of [10, 48]) for (let i = 0; i < 4; i++) box(R, x + (i ? 0 : 3), 26 + i * 16.5, 32 - (i ? 0 : 3), 14, i % 2 ? shade(a, 0.1) : a, 4, 3);
  for (const y of [44, 77]) box(R, 7, y - 2, 76, 5, b, 2, 1.5);
  seal(R, m, 45, 60, 9, b);
});
plate('dga_scale', 90, 2, (R, a, b, k, m) => {
  torso(R, shade(a, -0.35));
  const n = k === 2 ? 5 : 6, w = 68.4 / n;
  for (let y = 4; y >= 0; y--) for (let x = 0; x < n; x++) box(R, 11 + x * w, 26 + y * 13, w - 0.4, 16, y === 2 ? b : shade(a, (x + y) % 2 ? 0.05 : -0.08), 3, 2);
  if (k === 2) for (const x of [0, 66]) for (let i = 1; i >= 0; i--) box(R, x, 12 + i * 14, 24, 17, i === 1 ? b : a, 4, 2.5);
  seal(R, m, 45, 42, 10, a);
});
plate('dga_dive', 90, 2, (R, a, b, k, m) => {
  panel(R, [12, 36, 78, 36, 82, 94, 8, 94], shade(a, -0.2), 8, 5);
  R.part(P().ell(45, 38, 42, 27), b, { d: 6 });
  R.part(P().ell(45, 24, 21, 12), C.brass, { d: 4 }); R.fill(P().ell(45, 24, 15, 8), C.ink, { a: 0.85 });
  rivets(R, [10, 40, 20, 54, 35, 60, 55, 60, 70, 54, 80, 40], C.goldL, 2.6);
  if (k === 2) { R.tube(P().m(76, 46).q(92, 66, 70, 88), C.rubber, 6); dot(R, 70, 86, 6, C.brass, 2); } else box(R, 22, 78, 46, 8, C.leather, 3);
  seal(R, m, 45, k === 2 ? 76 : 69, 8, a);
});
plate('dga_quilt', 90, 2, (R, a, b, k, m) => {
  panel(R, [24, 6, 66, 6, 88, 24, 86, 58, 74, 58, 74, 94, 16, 94, 16, 58, 4, 58, 2, 24], a, 5, 5);
  for (let y = 18; y < 92; y += 9) R.line(P().m(18, y).l(72, y), shade(a, 0.45), 1, { dash: [3, 3], a: 0.7 });
  if (k === 2) { box(R, 14, 56, 62, 11, b, 3, 2); panel(R, [45, 56, 62, 56, 64, 80, 52, 74], shade(b, -0.15), 2); }
  for (const s of [-1, 1]) panel(R, [45 + s * 20, 6, 45 + s * 11, 6, 45 + s * (k === 2 ? 1 : 5), 56, 45 + s * 9, k === 2 ? 56 : 92, 45 + s * 14, k === 2 ? 56 : 92], b, 2, 2);
  seal(R, m, 45 + (k === 2 ? 0 : 19), k === 2 ? 30 : 32, 8, shade(a, -0.2));
});
plate('dga_rope', 90, 2, (R, a, b, k, m) => {
  torso(R, a);
  if (k === 1) for (let i = 0; i < 8; i++) R.tube(P().m(11 - (i > 2 ? 2 : 0), 30 + i * 8).q(45, 36 + i * 8, 79 + (i > 2 ? 2 : 0), 30 + i * 8), i % 3 === 1 ? shade(b, -0.18) : b, 7);
  else {
    const net = P(); for (let i = -6; i < 9; i++) net.m(8 + i * 11, 26).l(8 + i * 11 + 66, 92).m(82 - i * 11, 26).l(82 - i * 11 - 66, 92);
    R.line(net, b, 1.6, { a: 0.95, clip: P().rp(TORSO, 4) });
    for (const [x, y] of [[16, 50], [74, 50], [20, 84], [70, 84]]) dot(R, x, y, 6.5, shade(b, 0.12), 3);
  }
  seal(R, m, 45, 54, 11, a);
});
plate('dga_rivet', 90, 2, (R, a, b, k, m) => {
  for (const x of [16, 62]) box(R, x, 4, 12, 34, C.leather, 4);
  panel(R, [18, 22, 36, 26, 54, 26, 72, 22, 82, 46, 78, k === 2 ? 66 : 92, 12, k === 2 ? 66 : 92, 8, 46], a, 6, 6);
  rivets(R, [20, 29, 70, 29, 14, 47, 76, 47, 17, 61, 73, 61], C.steelL, 2.6);
  if (k === 2) for (let i = 2; i >= 0; i--) panel(R, [11 + i, 62 + i * 10, 79 - i, 62 + i * 10, 77 - i, 76 + i * 10, 13 + i, 76 + i * 10], i === 1 ? b : shade(a, -0.1), 3, 3);
  else { R.line(P().m(45, 27).l(45, 91), OUTLINE, 1.4, { a: 0.6 }); box(R, 10, 72, 70, 8, b, 2, 2); }
  seal(R, m, 45, 48, 11, b);
});
plate('dga_slate', 90, 2, (R, a, b, k, m) => {
  for (const x of [17, 62]) strap(R, x, 3, 34, b, 11);
  if (k === 2) {
    panel(R, [12, 24, 60, 20, 80, 30, 84, 74, 70, 94, 18, 92, 6, 70], a, 3, 7);
    R.line(P().m(60, 21).l(52, 40).l(62, 55).m(8, 66).l(24, 62).l(30, 74), OUTLINE, 1.3, { a: 0.6 });
    box(R, 4, 60, 82, 8, b, 2, 2);
  } else for (let y = 3; y >= 0; y--) for (let x = 0; x < 4; x++) panel(R, [10 + x * 18 + (y % 2) * 4, 25 + y * 16, 26 + x * 18 + (y % 2) * 4, 25 + y * 16, 25 + x * 18 + (y % 2) * 4, 44 + y * 16, 12 + x * 18 + (y % 2) * 4, 46 + y * 16], shade(a, ((x * 2 + y) % 3 - 1) * 0.13), 2, 3);
  seal(R, m, 45, 45, 10, b);
});
plate('dga_cross', 90, 2, (R, a, b, k, m) => {
  torso(R, shade(a, -0.28));
  for (const s of [-1, 1]) R.tube(P().m(45 - s * 27, 10).l(45 + s * 32, 88), b, 9);
  if (k === 2) { dot(R, 45, 50, 25, a, 6); R.line(P().circ(45, 50, 19), OUTLINE, 1.2, { a: 0.5 }); } else box(R, 22, 28, 46, 44, a, 6, 6);
  box(R, 8, 78, 74, 9, C.leather, 3, 2); dot(R, 45, 82.5, 5, C.brass, 2);
  seal(R, m, 45, 50, 12, b);
});
plate('dga_cape', 90, 2, (R, a, b, k, m) => {
  panel(R, [18, 40, 72, 40, 78, 94, 12, 94], shade(a, -0.22), 4, 4);
  ribs(R, 24, 58, 5, 10.5, 32, OUTLINE, 0, 0.4);
  if (k === 2) R.part(P().sm([45, 2, 66, 8, 68, 28, 45, 36, 22, 28, 24, 8]), shade(a, -0.1), { d: 5 });
  R.part(P().sm([30, 14, 60, 14, 80, 34, 88, 60, 66, 57, 45, 64, 24, 57, 2, 60, 10, 34]), a, { d: 6 });
  R.line(P().m(5, 55).q(24, 52, 45, 59).q(66, 52, 85, 55), b, 2.4);
  dot(R, 45, 24, 5, C.brass, 2); seal(R, m, 45, 43, 9, b);
});
plate('dga_stave', 90, 2, (R, a, b, k, m) => {
  for (const x of [20, 59]) box(R, x, 3, 11, 28, C.leather, 4);
  const bow = k === 2 ? 7 : 0;
  for (let i = 0; i < 7; i++) { const x = 9 + i * 10.4, o = Math.abs(i - 3) * (k === 2 ? 2.6 : 0); panel(R, [x, 22 + o, x + 9.6, 22 + o, x + 9.6, 94 - o, x, 94 - o], shade(a, i % 2 ? -0.08 : 0.07), 3, 3); }
  for (const y of [32, 56, 80]) R.tube(P().m(7, y).q(45, y + bow, 83, y), b, 6);
  seal(R, m, 45, 45, 10, shade(a, -0.3));
});
plate('dga_uni', 90, 2, (R, a, b, k, m) => {
  panel(R, [26, 8, 64, 8, 86, 20, 88, 62, 74, 62, 76, 94, 14, 94, 16, 62, 2, 62, 4, 20], a, 5, 5);
  panel(R, [34, 4, 56, 4, 52, 20, 45, 24, 38, 20], b, 2, 2);
  for (const x of [8, 64]) box(R, x, 15, 18, 7, b, 3, 2);
  if (k === 2) { panel(R, [24, 24, 66, 24, 64, 52, 45, 62, 26, 52], C.steel, 5, 5); box(R, 15, 70, 60, 9, C.leather, 2, 2); } else for (const x of [33, 57]) for (let i = 0; i < 5; i++) dot(R, x, 30 + i * 13, 3, C.brass, 1.5);
  seal(R, m, 45, k === 2 ? 40 : 52, 9, shade(a, -0.25));
});

// ------------------------------------------------------------------ helmets
const dome = (R, c, y = 54, rx = 37, ry = 40) => R.part(P().m(50 - rx, y).c(50 - rx, y - ry * 1.32, 50 + rx, y - ry * 1.32, 50 + rx, y).z(), c, { d: 7 });
plate('dgh_dive', 100, 2, (R, a, b, k, m) => {
  R.part(P().ell(50, 86, 38, 10), shade(b, -0.1), { d: 4 }); dot(R, 50, 48, 38, b, 8);
  for (const x of [12, 88]) R.part(P().ell(x, 48, 7, 14), shade(a, -0.1), { d: 3 });
  lens(R, 50, 50, 22, C.teal);
  if (k === 2) { for (const x of [41, 50, 59]) R.tube(P().m(x, 31).l(x, 69), a, 3.4); box(R, 41, 2, 18, 12, C.brass, 4, 3); } else { dot(R, 50, 14, 7, a, 3); rivets(R, [25, 30, 75, 30, 25, 70, 75, 70], C.goldL, 2.6); }
  seal(R, m, 50, 86, 8, a);
});
plate('dgh_mine', 100, 3, (R, a, b, k, m) => {
  dome(R, a, 62); if (k === 2) R.tube(P().m(50, 14).l(50, 60), shade(a, 0.14), 8); else ribs(R, 30, 30, 2, 40, 28, OUTLINE, 0, 0.35);
  R.part(P().ell(50, 65, 46, 9), shade(a, -0.14), { d: 4 });
  if (k === 3) { box(R, 18, 31, 64, 24, C.leather, 5, 3); lens(R, 32, 43, 12, C.goldL); lens(R, 68, 43, 12, C.goldL); } else { box(R, 37, 30, 26, 24, C.leather, 4, 3); lens(R, 50, 42, k === 2 ? 13 : 10, C.goldL); }
  R.tube(P().m(20, 70).q(26, 96, 50, 94).q(74, 96, 80, 70), C.leather, 4);
  if (k === 2) R.tube(P().m(62, 44).q(92, 46, 84, 64), C.rubber, 3.5);
  seal(R, m, 50, 80, 8, b);
});
plate('dgh_kasa', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(20, 60).q(30, 92, 50, 92).q(70, 92, 80, 60), C.leather, 4); box(R, 27, 56, 46, 18, shade(b, -0.1), 6, 4);
  if (k === 2) R.part(P().m(4, 62).c(6, 14, 94, 14, 96, 62).q(50, 78, 4, 62).z(), a, { d: 6 }); else R.part(P().m(50, 8).l(97, 60).q(50, 78, 3, 60).z(), a, { d: 6 });
  const w = P(); for (let i = -3; i <= 3; i++) w.m(50 + (k === 2 ? i * 5 : 0), k === 2 ? 25 : 10).l(50 + i * 14, 66 - Math.abs(i) * 1.5); R.line(w, shade(a, -0.4), 1.2, { a: 0.7 });
  R.line(P().m(5, 59).q(50, 75, 95, 59), b, 3); seal(R, m, 50, 47, 10, b);
});
plate('dgh_hood', 100, 2, (R, a, b, k, m) => {
  R.part(P().sm([50, 4, 80, 14, 90, 46, 84, 76, 94, 95, 6, 95, 16, 76, 10, 46, 20, 14]), a, { d: 7 });
  R.fill(P().ell(50, 50, 25, 23), C.ink, { a: 0.9 }); R.line(P().ell(50, 50, 27, 25), b, 2.6);
  if (k === 2) panel(R, [24, 50, 50, 56, 76, 50, 78, 74, 50, 92, 22, 74], b, 5, 4); else { R.line(P().m(50, 76).l(50, 94), b, 2); rivets(R, [34, 86, 66, 86], C.brass, 2.5); }
  seal(R, m, 50, 17, 9, shade(a, -0.25));
});
plate('dgh_cap', 100, 2, (R, a, b, k, m) => {
  if (k === 2) panel(R, [14, 54, 86, 54, 90, 92, 62, 84, 38, 84, 10, 92], shade(a, -0.18), 5, 4);
  R.part(P().sm([50, 10, 84, 16, 95, 34, 84, 50, 16, 50, 5, 34, 16, 16]), a, { d: 6 });
  box(R, 14, 45, 72, 15, b, 4, 4); R.part(P().m(20, 60).q(50, 52, 80, 60).q(72, 80, 50, 80).q(28, 80, 20, 60).z(), C.rubber, { d: 3 });
  seal(R, m, 50, 31, 12, b);
});
plate('dgh_bowl', 100, 2, (R, a, b, k, m) => {
  if (k === 2) for (let i = 0; i < 7; i++) box(R, 15 + i * 10, 58, 9, 32 - Math.abs(i - 3) * -2, shade(C.steel, i % 2 ? -0.1 : 0.05), 2, 2);
  dome(R, a, 60, 40, 42); box(R, 8, 53, 84, 12, b, 4, 4); rivets(R, [18, 59, 34, 59, 66, 59, 82, 59], C.steelL, 2.4);
  if (k === 2) { R.fill(P().rr(25, 66, 50, 22, 8), C.ink, { a: 0.85 }); box(R, 45, 52, 10, 36, b, 3, 3); } else { R.tube(P().m(14, 64).l(30, 92), C.leather, 6); R.tube(P().m(86, 64).l(70, 92), C.leather, 6); box(R, 34, 84, 32, 10, C.leather, 4, 3); }
  seal(R, m, 50, 34, 11, b);
});
plate('dgh_veil', 100, 2, (R, a, b, k, m) => {
  const body = k === 2 ? [22, 38, 78, 38, 80, 90, 20, 90] : [18, 40, 82, 40, 92, 92, 8, 92];
  panel(R, body, shade(C.fog, -0.45), 5, 4); const n = P(); for (let i = 0; i < 16; i++) n.m(4 + i * 7, 40).l(-12 + i * 7, 92).m(-8 + i * 7, 40).l(8 + i * 7, 92); R.line(n, C.ink, 0.9, { a: 0.55, clip: P().rp(body, 5) });
  R.part(P().ell(50, 38, 47, 11), a, { d: 5 }); R.part(P().m(28, 36).c(28, 6, 72, 6, 72, 36).z(), a, { d: 5 }); R.line(P().m(28, 33).q(50, 39, 72, 33), b, 4);
  if (k === 2) for (const x of [22, 74]) box(R, x, 42, 5, 48, b, 2, 2); else R.tube(P().m(9, 92).q(50, 98, 91, 92), b, 5);
  seal(R, m, 50, 21, 8, b);
});
plate('dgh_crest', 100, 2, (R, a, b, k, m) => {
  panel(R, [16, 56, 84, 56, 92, 90, 70, 82, 30, 82, 8, 90], shade(a, -0.24), 5, 4); R.fill(P().rr(28, 62, 44, 20, 7), C.ink, { a: 0.8 });
  dome(R, a, 62, 36, 38);
  if (k === 2) { for (const s of [-1, 1]) R.tube(P().m(50 + s * 10, 40).q(50 + s * 40, 30, 50 + s * 42, 4), b, 7); seal(R, m, 50, 36, 14, b); } else { R.part(P().m(44, 56).l(42, 12).q(50, -2, 58, 12).l(56, 56).z(), b, { d: 4 }); ribs(R, 46, 14, 3, 4, 36); seal(R, m, 50, 52, 9, a); }
  box(R, 12, 58, 76, 8, shade(b, -0.16), 3, 3);
});
plate('dgh_cage', 100, 2, (R, a, b, k, m) => {
  R.fill(P().rr(22, 46, 56, 44, 14), C.ink, { a: 0.85 }); dome(R, a, 56, 38, 42);
  for (const x of k === 2 ? [30, 70] : [26, 38, 50, 62, 74]) R.tube(P().m(x, 54).q(x + (x - 50) * 0.2, 74, 50 + (x - 50) * 0.62, 92), C.steelL, 3.6);
  for (const y of k === 2 ? [64, 74, 84] : [72]) R.tube(P().m(19 + (y - 60) * 0.5, y).q(50, y + 8, 81 - (y - 60) * 0.5, y), C.steelL, 3.6);
  box(R, 9, 49, 82, 10, b, 4, 4); seal(R, m, 50, 31, 11, b);
});
plate('dgh_flap', 100, 2, (R, a, b, k, m) => {
  for (const s of [-1, 1]) R.part(P().sm([50 + s * 24, 46, 50 + s * 44, 44, 50 + s * 42, 78, 50 + s * 26, 88, 50 + s * 20, 66]), shade(a, -0.14), { d: 4 });
  dome(R, a, 56, 38, 42); R.line(P().m(50, 13).l(50, 50), shade(a, -0.4), 1.3);
  if (k === 2) { R.tube(P().m(13, 55).q(50, 42, 87, 55), b, 13); for (const x of [26, 74]) R.part(P().ell(x, 74, 9, 12), b, { d: 3 }); seal(R, m, 50, 30, 10, b); } else { R.tube(P().m(12, 42).q(50, 32, 88, 42), C.leather, 6); lens(R, 35, 40, 13, C.glass); lens(R, 65, 40, 13, C.glass); seal(R, m, 50, 66, 9, b); }
});
plate('dgh_mask', 100, 2, (R, a, b, k, m) => {
  R.part(P().sm([50, 30, 84, 38, 82, 72, 66, 94, 34, 94, 18, 72, 16, 38]), b, { d: 6 }); dome(R, a, 46, 40, 34);
  if (k === 2) { lens(R, 34, 58, 11, C.teal); lens(R, 66, 58, 11, C.teal); dot(R, 50, 82, 9, C.gunD, 3); ribs(R, 45, 78, 3, 5, 8, C.bone); } else { for (const x of [26, 56]) slit(R, x, 54, 18, 6, C.ink, 0.95); ribs(R, 38, 72, 5, 6, 14); }
  box(R, 8, 41, 84, 8, shade(a, -0.2), 3, 3); seal(R, m, 50, 25, 10, b);
});
plate('dgh_bell', 100, 2, (R, a, b, k, m) => {
  R.part(P().m(28, 16).q(50, 2, 72, 16).l(80, 72).q(92, 82, 92, 92).l(8, 92).q(8, 82, 20, 72).z(), a, { d: 7 });
  for (const y of [70, 80]) R.line(P().m(17, y).q(50, y + 6, 83, y), b, 2.4);
  if (k === 2) { R.tube(P().circ(50, 8, 6), C.brass, 4); for (const x of [30, 46, 62]) slit(R, x, 42, 8, 15, C.ink, 0.95); } else { slit(R, 27, 44, 46, 9, C.ink, 0.95); slit(R, 47, 48, 6, 20, C.ink, 0.9); }
  seal(R, m, 50, 27, 10, b);
});

// ------------------------------------------------------------------ rigs
plate('dgr_belt', 190, 2, (R, a, b, k, m) => {
  R.tube(P().m(8, 42).q(95, 60, 182, 42), a, 20);
  const n = k === 2 ? 5 : 4, w = k === 2 ? 27 : 33;
  for (let i = 0; i < n; i++) if (k === 2 ? i !== 2 : true) pouch(R, 12 + i * (166 / n), 40 + (i && i < n - 1 ? 6 : 0), w, 46, i % 2 ? shade(b, -0.1) : b);
  box(R, 82, 40, 26, 24, C.brass, 4, 3); seal(R, m, 95, 52, 9, a);
});
plate('dgr_roll', 100, 2, (R, a, b, k, m) => {
  for (const s of [-1, 1]) R.tube(P().m(50 + s * 34, 30).q(50 + s * 30, 2, 50, 4), C.leather, 6);
  panel(R, [6, 26, 94, 26, 90, 92, 10, 92], a, 5, 5); box(R, 8, 60, 84, 30, shade(a, -0.16), 4, 3);
  const tools = k === 2 ? 7 : 5; for (let i = 0; i < tools; i++) { const x = 15 + i * (70 / (tools - 1)); R.tube(P().m(x, 34 + (i % 3) * 6).l(x, 66), i % 2 ? C.steelL : C.wood, 5); dot(R, x, 35 + (i % 3) * 6, 4.4, i % 2 ? b : C.brass, 2); }
  box(R, 8, 58, 84, 7, b, 2, 2); seal(R, m, 50, 78, 10, b);
});
plate('dgr_sash', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(8, 12).q(46, 40, 92, 88), a, 19); if (k === 2) R.tube(P().m(92, 12).q(54, 40, 8, 88), shade(a, -0.15), 19);
  for (let i = 0; i < 5; i++) { const t = i / 4, x = 16 + t * 66, y = 19 + t * 62; box(R, x - 7, y - 9, 15, 20, b, 4, 3); dot(R, x, y - 5, 2, C.brass, 1); }
  if (k === 2) for (const t of [0.05, 0.95]) { const x = 84 - t * 68, y = 19 + t * 62; box(R, x - 7, y - 9, 15, 20, b, 4, 3); }
  seal(R, m, 50, 50, 13, a);
});
plate('dgr_apron', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(4, 22).q(50, 34, 96, 22), b, 9); panel(R, [14, 24, 86, 24, 92, 94, 8, 94], a, 5, 5);
  const row = k === 2 ? [[14, 56, 22], [39, 56, 22], [64, 56, 22]] : [[14, 54, 34], [52, 54, 34]]; for (const [x, y, w] of row) pouch(R, x, y, w, 34, shade(a, -0.15), b);
  R.line(P().m(18, 48).l(82, 48), shade(a, 0.4), 1.1, { dash: [3, 3], a: 0.8 }); seal(R, m, 50, 38, 9, b);
});
plate('dgr_net', 100, 2, (R, a, b, k, m) => {
  const shape = [18, 8, 36, 6, 42, 24, 58, 24, 64, 6, 82, 8, 84, 40, 92, 94, 8, 94, 16, 40]; panel(R, shape, shade(a, -0.3), 5, 4);
  const n = P(); for (let i = -7; i < 11; i++) n.m(i * 11, 20).l(i * 11 + 74, 94).m(100 - i * 11, 20).l(26 - i * 11, 94); R.line(n, a, 2, { a: 0.95, clip: P().rp(shape, 5) });
  for (const [x, y] of k === 2 ? [[18, 50], [34, 62], [66, 62], [82, 50], [50, 86]] : [[22, 88], [41, 90], [60, 90], [79, 88]]) dot(R, x, y, 7.5, b, 4);
  seal(R, m, 50, k === 2 ? 42 : 52, 12, b);
});
plate('dgr_plate', 90, 2, (R, a, b, k, m) => {
  torso(R, shade(a, -0.12)); panel(R, [24, 26, 66, 26, 70, 46, 66, 56, 24, 56, 20, 46], b, 5, 5);
  for (let i = 0; i < (k === 2 ? 4 : 3); i++) pouch(R, 11 + i * (k === 2 ? 17.3 : 23), 61, k === 2 ? 15.5 : 21, 29, shade(a, 0.06), shade(b, -0.12));
  if (k === 2) for (const x of [8, 70]) box(R, x, 34, 12, 20, C.leather, 3, 2); seal(R, m, 45, 41, 11, a);
});
plate('dgr_flask', 100, 2, (R, a, b, k, m) => {
  for (const s of [-1, 1]) R.tube(P().m(50 + s * 8, 92).q(50 + s * 40, 52, 50 + s * 22, 6), C.leather, 7);
  const n = k === 2 ? 3 : 2; for (let i = 0; i < n; i++) { const w = k === 2 ? 20 : 27, x = 50 + (i - (n - 1) / 2) * (w + 6) - w / 2; R.part(P().rr(x, 30, w, 60, w / 2.2), i === 1 && k === 2 ? b : a, { d: 6 }); box(R, x + w / 2 - 5, 18, 10, 14, C.brass, 2, 2); glint(R, P().ell(x + w * 0.28, 50, 2, 13), 0.5); }
  for (const y of [44, 74]) box(R, 14, y, 72, 8, shade(b, -0.12), 3, 2); seal(R, m, 50, 62, 11, b);
});
plate('dgr_twin', 100, 2, (R, a, b, k, m) => {
  for (const s of [-1, 1]) R.tube(P().m(50 + s * 30, 48).q(50 + s * 22, 2, 50, 5), C.leather, 7);
  for (const x of [4, 52]) { box(R, x, 38, 44, 54, a, 6, 5); panel(R, [x - 1, 36, x + 45, 36, x + 45, 58, x + 22, k === 2 ? 74 : 62, x - 1, 58], b, 4, 3); dot(R, x + 22, k === 2 ? 66 : 57, 3, C.brass, 1.5); }
  if (k === 2) for (const x of [10, 58]) box(R, x, 76, 32, 12, shade(a, -0.16), 3, 2); seal(R, m, 50, 22, 11, a);
});
plate('dgr_chest', 100, 2, (R, a, b, k, m) => {
  for (const x of [18, 70]) strap(R, x, 3, 34, C.leather, 12); box(R, 6, 28, 88, 64, a, 4, 6);
  const cols = k === 2 ? 3 : 2, rows = k === 2 ? 3 : 2, w = 78 / cols, h = 56 / rows; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { box(R, 12 + x * w, 33 + y * h, w - 3, h - 3, (x + y) % 2 ? shade(b, -0.1) : b, 2, 2.5); dot(R, 12 + x * w + (w - 3) / 2, 33 + y * h + (h - 3) / 2, 2.6, C.brass, 1); }
  seal(R, m, 50, 17, 11, a);
});
plate('dgr_hook', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(24, 6).q(50, 46, 24, 92), a, 11); R.tube(P().m(76, 6).q(50, 46, 76, 92), a, 11); box(R, 8, 52, 84, 15, b, 4, 4);
  for (const x of k === 2 ? [18, 38, 62, 82] : [24, 76]) { R.tube(P().m(x, 66).l(x, 80).q(x, 92, x + 9, 88), C.steelL, 4); dot(R, x, 67, 4, C.steel, 2); }
  if (k === 1) R.tube(P().ell(50, 82, 12, 12), C.khaki, 7); seal(R, m, 50, 59, 11, a);
});
plate('dgr_long', 90, 2, (R, a, b, k, m) => {
  torso(R, a); R.line(P().m(45, 22).l(45, 92), OUTLINE, 1.6, { a: 0.7 });
  if (k === 2) for (const x of [12, 50]) for (const y of [34, 64]) pouch(R, x, y, 28, 25, shade(a, -0.14), b); else for (const x of [12, 25, 52, 65]) { box(R, x, 42, 12, 48, shade(a, -0.15), 3, 3); box(R, x - 0.5, 40, 13, 10, b, 2, 2); }
  seal(R, m, 45, k === 2 ? 62 : 30, 9, b);
});
plate('dgr_keg', 100, 2, (R, a, b, k, m) => {
  for (const s of [-1, 1]) R.tube(P().m(50 + s * 24, 40).q(50 + s * 20, 2, 50, 5), C.leather, 6);
  R.part(P().m(12, 34).q(50, 26, 88, 34).q(98, 62, 88, 90).q(50, 98, 12, 90).q(2, 62, 12, 34).z(), a, { d: 7 }); const s = P(); for (let i = 1; i < 6; i++) s.m(12 + i * 12.6, 32).q(50 + (i - 3) * 15.5, 62, 12 + i * 12.6, 93); R.line(s, OUTLINE, 1, { a: 0.45 });
  for (const y of k === 2 ? [42, 82] : [46]) R.tube(P().m(8, y).q(50, y - 4, 92, y), C.steel, 5); if (k === 1) R.tube(P().m(8, 80).q(50, 86, 92, 80), C.steel, 5); else { box(R, 72, 60, 16, 9, C.brass, 2, 2); }
  seal(R, m, 50, 63, 14, b);
});

// ------------------------------------------------------------------ packs
const arms = (R, c = C.leather, w = 80) => { for (const x of [w * 0.18, w * 0.72]) box(R, x, 4, w * 0.1, 40, c, 4, 2); };
plate('dgb_creel', 84, 2, (R, a, b, k, m) => {
  arms(R, C.leather, 84); panel(R, [10, 22, 74, 22, 68, 94, 16, 94], a, 6, 6); const w = P(); for (let y = 32; y < 92; y += 9) for (let x = 0; x < 6; x++) w.m(14 + x * 10 + ((y / 9) & 1) * 5, y).l(20 + x * 10 + ((y / 9) & 1) * 5, y); R.line(w, shade(a, -0.5), 2.2, { a: 0.75 });
  if (k === 2) { R.part(P().ell(42, 22, 36, 9), b, { d: 4 }); box(R, 36, 20, 12, 16, C.leather, 3, 2); } else R.tube(P().ell(42, 23, 33, 7), b, 6); seal(R, m, 42, 58, 12, b);
});
plate('dgb_frame', 84, 2, (R, a, b, k, m) => {
  for (const x of [16, 68]) R.tube(P().m(x - 4, 96).l(x, 4), C.wood, 6); for (const y of [16, 84]) R.tube(P().m(12, y).l(72, y), C.wood, 5);
  if (k === 2) { box(R, 14, 24, 56, 26, a, 4, 5); box(R, 10, 52, 64, 28, b, 4, 5); } else { box(R, 12, 24, 60, 54, a, 7, 6); ribs(R, 22, 30, 5, 10, 42, OUTLINE, 0, 0.3); }
  R.tube(P().m(28, 20).l(28, 82), C.leather, 4); R.tube(P().m(56, 20).l(56, 82), C.leather, 4); seal(R, m, 42, k === 2 ? 64 : 50, 12, k === 2 ? a : b);
});
plate('dgb_dry', 84, 2, (R, a, b, k, m) => {
  arms(R, C.rubber, 84); R.part(P().rr(12, 20, 60, 76, 16), a, { d: 7 }); R.tube(P().m(8, 18).q(42, 8, 76, 18), b, 12); glint(R, P().ell(24, 52, 3, 20), 0.45);
  if (k === 2) { for (const x of [3, 69]) box(R, x, 46, 13, 40, shade(a, -0.14), 5, 3); box(R, 20, 74, 44, 16, b, 4, 3); } else for (const y of [36, 80]) box(R, 11, y, 62, 7, b, 2, 2); seal(R, m, 42, 57, 13, b);
});
plate('dgb_net', 84, 2, (R, a, b, k, m) => {
  const s = P().sm([42, 12, 66, 24, 78, 62, 64, 92, 42, 97, 20, 92, 6, 62, 18, 24]); R.part(s, shade(a, -0.32), { d: 6 }); const n = P(); for (let i = -7; i < 10; i++) n.m(i * 11, 10).l(i * 11 + 86, 98).m(84 - i * 11, 10).l(-2 - i * 11, 98); R.line(n, a, 2.1, { a: 0.95, clip: s });
  R.tube(P().m(42, 15).q(20, -4, 42, 3).q(64, -4, 42, 15), C.khaki, 5); for (const [x, y] of k === 2 ? [[10, 54], [14, 78], [74, 54], [70, 78], [42, 94]] : [[27, 22], [42, 18], [57, 22]]) dot(R, x, y, 8, b, 4); seal(R, m, 42, 58, 13, b);
});
plate('dgb_post', 96, 3, (R, a, b, k, m) => {
  R.tube(P().m(10, 42).q(48, -24, 86, 42), C.leather, 7); box(R, 6, 30, 84, 62, a, 6, 6); panel(R, [4, 28, 92, 28, 92, 54, 48, k === 2 ? 76 : 66, 4, 54], k === 2 ? b : shade(a, 0.12), 5, 4);
  if (k === 2) { box(R, 42, 66, 12, 14, C.brass, 3, 2); seal(R, m, 48, 48, 12, a); } else if (k === 3) { for (const x of [13, 52]) pouch(R, x, 62, 30, 26, shade(a, -0.14), b); box(R, 22, 36, 52, 15, '#e9dfc0', 2, 2); R.line(P().m(22, 36).l(48, 46).l(74, 36), OUTLINE, 1.6, { a: 0.6 }); seal(R, m, 48, 44, 8, b); } else { for (const x of [20, 66]) strap(R, x, 46, 36, b, 9); seal(R, m, 48, 48, 12, b); }
});
plate('dgb_tank', 84, 2, (R, a, b, k, m) => {
  arms(R, C.leather, 84); if (k === 2) for (const x of [8, 44]) { R.part(P().rr(x, 16, 32, 78, 15), a, { d: 7 }); box(R, x + 11, 6, 10, 12, C.brass, 2, 2); glint(R, P().ell(x + 8, 46, 2.4, 18), 0.5); } else { R.part(P().rr(12, 14, 60, 82, 20), a, { d: 8 }); box(R, 34, 4, 16, 14, C.brass, 3, 3); glint(R, P().ell(24, 48, 3, 20), 0.5); }
  for (const y of [34, 76]) box(R, 6, y, 72, 8, b, 3, 2.5); if (k === 1) R.tube(P().m(50, 10).q(84, 12, 76, 44), C.rubber, 4.5); seal(R, m, 42, 58, 11, b);
});
plate('dgb_trunk', 90, 2, (R, a, b, k, m) => {
  for (const x of [16, 64]) box(R, x, 3, 10, 24, C.leather, 4, 2); box(R, 6, 20, 78, 74, a, 5, 7); box(R, 6, 20, 78, k === 2 ? 20 : 26, shade(a, 0.1), 5, 4);
  for (const x of [12, 70]) box(R, x, 20, 8, 74, b, 2, 2); rivets(R, [10, 26, 80, 26, 10, 88, 80, 88], C.brass, 2.6); if (k === 2) for (const y of [58, 76]) { slit(R, 24, y, 42, 2.4); dot(R, 45, y + 8, 2.5, C.brass, 1); } else box(R, 38, 40, 14, 14, C.brass, 3, 3); seal(R, m, 45, k === 2 ? 46 : 72, 10, b);
});
plate('dgb_cloth', 90, 2, (R, a, b, k, m) => {
  R.part(P().sm([45, 28, 76, 36, 86, 66, 72, 92, 45, 96, 18, 92, 4, 66, 14, 36]), a, { d: 7 });
  const d = P(); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) if (k === 1) d.circ(17 + x * 14 + (y % 2) * 5, 48 + y * 12, 2.6); else d.rect(16 + x * 13, 46 + y * 12, 7, 4); R.fill(d, b, { a: 0.9 });
  for (const s of [-1, 1]) R.part(P().sm([45, 30, 45 + s * 14, 8, 45 + s * 34, 10, 45 + s * 22, 30]), shade(a, 0.08), { d: 4 }); dot(R, 45, 31, 9, shade(a, -0.1), 4); seal(R, m, 45, 64, 13, b);
});
plate('dgb_coil', 90, 2, (R, a, b, k, m) => {
  for (const x of [18, 62]) box(R, x, 2, 10, 32, C.leather, 4, 2); if (k === 2) { box(R, 14, 20, 62, 74, a, 8, 6); for (let i = 0; i < 4; i++) R.tube(P().ell(45, 70, 34 - i * 6, 20 - i * 4), i % 2 ? shade(b, -0.16) : b, 6); seal(R, m, 45, 38, 11, b); } else { for (let i = 0; i < 4; i++) R.tube(P().circ(45, 58, 36 - i * 7.5), i % 2 ? shade(b, -0.18) : b, 7.5); box(R, 38, 16, 14, 78, a, 4, 4); seal(R, m, 45, 57, 12, a); }
});
plate('dgb_tall', 78, 2, (R, a, b, k, m) => {
  R.tube(P().m(27, 12).q(39, -6, 51, 12), C.leather, 5); R.part(P().rr(12, 14, 54, 81, 11), a, { d: 7 }); R.part(P().rp([9, 12, 69, 12, 70, 32, 39, 40, 8, 32], 7), b, { d: 5 });
  for (const x of [2, 62]) box(R, x, 48, 14, 36, shade(a, -0.15), 4, 3); if (k === 2) { R.tube(P().m(6, 92).l(72, 92), C.khaki, 11); box(R, 18, 48, 42, 30, shade(a, -0.12), 5, 3); } else box(R, 18, 58, 42, 32, shade(a, -0.12), 5, 3); R.line(P().m(22, k === 2 ? 56 : 66).l(56, k === 2 ? 56 : 66), b, 2); seal(R, m, 39, 25, 9, a);
});
plate('dgb_lamp', 84, 2, (R, a, b, k, m) => {
  arms(R, C.leather, 84); box(R, 10, 30, 64, 64, a, 5, 6); panel(R, [42, 8, 76, 30, 8, 30], shade(a, -0.15), 3, 4); R.tube(P().circ(42, 8, 5), C.brass, 3.4);
  const g = k === 2 ? [[18, 40, 20, 44], [46, 40, 20, 44]] : [[20, 40, 44, 42]]; for (const [x, y, w, h] of g) { R.fill(P().rr(x, y, w, h, 3), C.goldL, { a: 0.92 }); R.line(P().m(x + w / 2, y).l(x + w / 2, y + h).m(x, y + h / 2).l(x + w, y + h / 2), a, 2.2); } seal(R, m, 42, k === 2 ? 36 : 61, k === 2 ? 8 : 12, b);
});
plate('dgb_shell', 90, 2, (R, a, b, k, m) => {
  for (const x of [20, 60]) box(R, x, 2, 10, 30, C.leather, 4, 2); R.part(P().sm([45, 14, 74, 24, 86, 56, 72, 88, 45, 97, 18, 88, 4, 56, 16, 24]), a, { d: 8 });
  const s = P(); if (k === 2) { for (let i = -3; i <= 3; i++) s.m(45, 95).q(45 + i * 9, 56, 45 + i * 12, 24 + Math.abs(i) * 5); } else { s.pl([45, 32, 62, 44, 62, 66, 45, 78, 28, 66, 28, 44, 45, 32]); s.m(45, 32).l(45, 15).m(62, 44).l(80, 36).m(62, 66).l(80, 78).m(45, 78).l(45, 96).m(28, 66).l(10, 78).m(28, 44).l(10, 36); } R.line(s, shade(a, -0.5), 2, { a: 0.8 }); R.line(P().sm([45, 14, 74, 24, 86, 56, 72, 88, 45, 97, 18, 88, 4, 56, 16, 24]), b, 2.6); seal(R, m, 45, 55, 11, b);
});

// ------------------------------------------------------------------ auxiliary gear
plate('dgx_gog', 190, 2, (R, a, b, k, m) => {
  R.tube(P().m(6, 52).q(95, 20, 184, 52), b, 15); if (k === 2) { R.part(P().rr(32, 26, 126, 54, 24), a, { d: 7 }); R.fill(P().rr(41, 34, 108, 37, 17), C.teal, { a: 0.95 }); glint(R, P().ell(66, 44, 18, 4, false, -0.2), 0.7); R.line(P().m(95, 32).l(95, 74), a, 4); } else { lens(R, 62, 52, 31, C.teal); lens(R, 128, 52, 31, C.teal); box(R, 87, 45, 16, 12, a, 4, 3); R.line(P().circ(62, 52, 30), a, 4); R.line(P().circ(128, 52, 30), a, 4); } seal(R, m, k === 2 ? 95 : 95, k === 2 ? 86 : 78, 11, a);
});
plate('dgx_mask', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(10, 20).q(50, 44, 90, 20), C.leather, 6); R.part(P().sm([50, 22, 80, 34, 82, 66, 64, 90, 36, 90, 18, 66, 20, 34]), a, { d: 7 }); if (k === 2) { for (const x of [16, 84]) { dot(R, x, 66, 15, b, 5); ribs(R, x - 6, 60, 3, 6, 12); } } else { dot(R, 50, 72, 17, b, 5); ribs(R, 41, 65, 4, 6, 14); } seal(R, m, 50, k === 2 ? 60 : 42, k === 2 ? 13 : 11, k === 2 ? b : shade(a, -0.25));
});
plate('dgx_ear', 190, 2, (R, a, b, k, m) => {
  R.tube(P().m(34, 62).c(34, -14, 156, -14, 156, 62), a, 11); for (const x of [34, 156]) { R.part(P().rr(x - 23, 38, 46, 56, 18), a, { d: 7 }); dot(R, x, 66, 15, b, 4); ribs(R, x - 8, 60, 4, 5.5, 12); } if (k === 2) { R.tube(P().m(48, 82).q(90, 98, 104, 80), C.rubber, 5); dot(R, 105, 78, 8, C.gunD, 3); } else R.tube(P().m(146, 20).l(168, 2), C.steelL, 4); seal(R, m, 95, 22, 13, b);
});
plate('dgx_loupe', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(6, 26).q(50, 4, 94, 26), C.leather, 8); if (k === 2) { lens(R, 38, 54, 27, C.glass); lens(R, 72, 66, 17, C.teal); R.line(P().circ(38, 54, 26), a, 4); R.tube(P().m(38, 28).l(38, 16), b, 7); } else { box(R, 34, 20, 32, 34, a, 5, 5); lens(R, 50, 64, 27, C.teal); R.line(P().circ(50, 64, 26), b, 4); } seal(R, m, k === 2 ? 80 : 50, k === 2 ? 30 : 29, 11, k === 2 ? b : shade(a, -0.2));
});
plate('dgx_lamp', 100, 2, (R, a, b, k, m) => {
  R.tube(P().m(6, 48).q(50, 22, 94, 48), a, 18); if (k === 2) { box(R, 26, 26, 48, 56, b, 6, 6); R.fill(P().rr(33, 34, 34, 40, 4), C.goldL); R.line(P().m(50, 34).l(50, 74).m(33, 54).l(67, 54), b, 2.6); dot(R, 50, 22, 6, C.brass, 2); } else { dot(R, 50, 52, 29, b, 7); lens(R, 50, 52, 22, C.goldL); R.glow(50, 52, 50, C.goldL, 0.3); } seal(R, m, 50, 88, 10, a);
});
plate('dgx_scarf', 100, 2, (R, a, b, k, m) => {
  panel(R, k === 2 ? [56, 40, 86, 44, 92, 94, 66, 96] : [26, 44, 50, 48, 46, 96, 20, 92], shade(a, -0.12), 4, 4); if (k === 2) panel(R, [34, 46, 56, 44, 52, 90, 30, 92], shade(a, -0.2), 4, 4); R.tube(P().ell(50, 36, 36, 20), a, 20); for (const x of k === 2 ? [70, 78] : [28, 36]) R.line(P().m(x, 58).l(x + (k === 2 ? 3 : -2), 92), b, 3); R.line(P().ell(50, 38, 36, 20, false), b, 2.2, { dash: [7, 6] }); seal(R, m, k === 2 ? 42 : 62, 54, 12, b);
});
plate('dgx_glove', 100, 2, (R, a, b, k, m) => {
  for (let i = 0; i < 4; i++) R.part(P().rr(25 + i * 14, 10 + [6, 0, 2, 10][i], 12.5, 46, 6), a, { d: 4 }); R.tube(P().m(26, 62).q(10, 54, 10, 38), a, 13); box(R, 24, 42, 56, 34, a, 9, 5); panel(R, [22, 72, 82, 72, 88, 95, 16, 95], b, 5, 4); if (k === 2) for (let i = 0; i < 4; i++) box(R, 26 + i * 14, 36, 11, 12, C.steel, 3, 2.5); else for (const y of [46, 66]) R.line(P().m(28, y).l(76, y), shade(a, -0.45), 1.3, { dash: [3, 3] }); seal(R, m, 52, 60, 11, b);
});
plate('dgx_horn', 100, 2, (R, a, b, k, m) => {
  if (k === 2) { R.tube(P().m(14, 24).c(60, 6, 78, 46, 42, 56), C.leather, 4); R.part(P().rr(16, 44, 64, 30, 14), a, { d: 6 }); box(R, 72, 48, 20, 12, a, 3, 3); R.fill(P().rr(34, 46, 14, 10, 2), C.ink); dot(R, 32, 62, 10, b, 3); } else { R.part(P().m(20, 84).q(46, 76, 58, 40).l(90, 10).l(96, 56).q(64, 60, 30, 94).z(), a, { d: 6 }); R.part(P().ell(90, 34, 9, 27, false, -0.14), b, { d: 4 }); dot(R, 22, 88, 8, C.brass, 3); } seal(R, m, k === 2 ? 56 : 54, k === 2 ? 64 : 60, k === 2 ? 10 : 11, b);
});
plate('dgx_visor', 190, 2, (R, a, b, k, m) => {
  R.tube(P().m(8, 34).q(95, 10, 182, 34), a, 18); R.part(P().m(20, 36).q(95, 16, 170, 36).q(172, 78, k === 2 ? 130 : 158, 88).q(95, k === 2 ? 74 : 100, k === 2 ? 60 : 32, 88).q(18, 78, 20, 36).z(), k === 2 ? C.amber : C.teal, { d: 5, alpha: 0.95 }); glint(R, P().ell(58, 48, 24, 5, false, -0.15), 0.6); for (const x of [18, 172]) dot(R, x, 34, 12, b, 4); seal(R, m, 95, 28, 14, b);
});
plate('dgx_wrist', 100, 2, (R, a, b, k, m) => {
  box(R, 30, 2, 40, 96, C.leather, 7, 5); ribs(R, 42, 8, 2, 14, 12); dot(R, 50, 50, 35, a, 7); R.fill(P().circ(50, 50, 26), C.bone); const t = P(); for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; t.m(50 + Math.cos(q) * 25, 50 + Math.sin(q) * 25).l(50 + Math.cos(q) * 20, 50 + Math.sin(q) * 20); } R.line(t, C.ink, 1.3); if (k === 2) { R.fill(P().poly([50, 28, 56, 50, 44, 50]), '#b6553d'); R.fill(P().poly([50, 72, 56, 50, 44, 50]), C.slate); } else R.line(P().m(50, 50).l(50, 32).m(50, 50).l(64, 56), C.ink, 2.6); dot(R, 50, 50, 3.5, b, 1); seal(R, m, 50, 91, 8, b);
});
plate('dgx_band', 100, 2, (R, a, b, k, m) => {
  R.part(P().m(8, 26).q(50, 8, 92, 26).l(92, 74).q(50, 92, 8, 74).z(), a, { d: 7 }); for (const y of [30, 72]) R.line(P().m(9, y).q(50, y + (y < 50 ? -17 : 17), 91, y), b, 3.2); if (k === 2) { R.tube(P().m(70, 78).l(74, 97), b, 6); R.tube(P().m(82, 74).l(88, 94), b, 6); } else for (const x of [14, 84]) rivets(R, [x, 42, x, 58], C.brass, 2.5); seal(R, m, 50, 50, 20, b);
});
plate('dgx_tube', 100, 2, (R, a, b, k, m) => {
  if (k === 2) { R.tube(P().m(70, 4).l(70, 56).q(70, 86, 42, 84).q(26, 82, 26, 68), a, 11); box(R, 62, 2, 17, 14, b, 3, 3); box(R, 14, 58, 26, 14, C.rubber, 5, 3); } else { R.tube(P().m(18, 74).c(4, 20, 96, 20, 82, 74), a, 9); dot(R, 50, 64, 22, b, 6); for (const y of [56, 64, 72]) slit(R, 38, y, 24, 4); for (const x of [18, 82]) dot(R, x, 78, 9, C.brass, 3); } seal(R, m, k === 2 ? 44 : 50, k === 2 ? 38 : 32, 12, k === 2 ? b : shade(a, -0.2));
});
