// 霧が晴れる日 — drawings: 品物. What the town left: the keeper's tower, the night of the fog, ships, letters, instruments, toys, kitchens, music and the five shores.
import { P, C, TAU, OUTLINE, mark, shade, screw, glint, word, lathe, EMBLEMS, at } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

const GLASS = '#a7c2bd', FIRE = '#f3c566', IVORY = '#e5dcc4';
/** Clear glass: one thin wall, a streak of light on its left. */
const glass = (R, sh, gx, gy, gw, gh, col = GLASS, alpha = .58) => { R.part(sh, col, { alpha, d: 3 }); R.fill(P().rr(gx, gy, gw, gh, gw / 2), C.bone, { a: .6 }); return sh; };
const turned = (R, cx, prof, col, r = 2, d = 5) => R.part(P().rp(lathe(cx, prof), r), col, { d });
const poly = (R, pts, col, r = 2, d = 4) => R.part(P().rp(pts, r), col, { d });
const cord = (R, pts, col = C.kraft, w = 3) => R.tube(P().pl(pts), col, w);
const lines = (R, x, y, w, n, step, col = C.ink, a = .5) => { const s = P(); for (let i = 0; i < n; i++) s.m(x, y + i * step).l(x + w * (i === n - 1 ? .6 : 1), y + i * step); R.line(s, col, 1.2, { a }); };

// ---- the keeper's tower
plate('dg_burner', 74, 3, (R, a, b, k) => {
  if (k === 2) {
    R.tube(P().m(18, 46).c(18, 2, 56, 2, 56, 46), C.steelD, 3.5);
    glass(R, P().ell(37, 50, 15, 19), 28, 40, 4, 16);
    R.fill(P().m(37, 36).c(46, 50, 42, 60, 37, 60).c(31, 60, 29, 50, 37, 36).z(), FIRE);
    poly(R, [25, 24, 49, 24, 68, 42, 6, 42], a);
    turned(R, 37, [[66, 18], [72, 26], [90, 24], [94, 18]], b);
    return;
  }
  if (k) glass(R, P().rp(lathe(37, [[3, 9], [20, 10], [34, 18], [50, 12], [56, 12]]), 3), 27, 14, 4, 30);
  R.fill(P().m(37, k ? 26 : 8).c(48, k ? 42 : 26, 44, 50, 37, 52).c(30, 50, 26, k ? 42 : 26, 37, k ? 26 : 8).z(), FIRE);
  turned(R, 37, [[48, 8], [56, 14], [60, 24], [66, 24], [70, 12]], b);
  ribs(R, 18, 60, 9, 5, 6);
  turned(R, 37, [[69, 15], [75, 32], [88, 32], [95, 24]], a);
  box(R, 58, 52, 14, 7, C.brass);
});
plate('dg_lenspan', 86, 3, (R, a, b, k, m) => {
  const f = k === 2 ? P().circ(43, 47, 40) : k ? P().rp([14, 4, 72, 4, 82, 96, 4, 96], 5) : P().rr(6, 4, 74, 92, 5);
  R.part(f, a, { d: 6 });
  const inn = k === 2 ? P().circ(43, 47, 33) : k ? P().rp([20, 11, 66, 11, 74, 89, 12, 89], 3) : P().rr(13, 11, 60, 78, 3);
  R.part(inn, b, { d: 4 });
  const arcs = P();
  for (let r = 8; r < 52; r += 7) arcs.circ(43, k === 2 ? 47 : 50, r);
  R.line(arcs, C.bone, 2.2, { u: true, a: .72, clip: inn });
  R.line(arcs, shade(b, -.4), 1, { a: .45, clip: inn });
  dot(R, 43, k === 2 ? 47 : 50, 7, shade(b, .25));
  glint(R, P().poly([20, 14, 32, 14, 18, 70, 15, 60]), .4, inn);
  if (k !== 2) for (const [x, y] of [[10, 9], [76, 9], [10, 91], [76, 91]]) screw(R, k ? 43 + (x - 43) * (y < 50 ? .86 : 1.04) : x, y, 2.6, C.brass);
  else { box(R, 34, 84, 18, 12, a); mark(R, m, 43, 90, 5, C.bone); }
});
plate('dg_beacon', 66, 4, (R, a, b, k, m) => {
  if (k === 2) {
    const s = P(); s.pl([20, 88, 29, 32]).pl([46, 88, 37, 32]).pl([22, 74, 44, 74]).pl([25, 56, 41, 56]).pl([22, 74, 41, 56]).pl([44, 74, 25, 56]);
    R.tube(s, a, 4); box(R, 24, 26, 18, 8, b); box(R, 27, 12, 12, 15, FIRE); poly(R, [22, 13, 33, 3, 44, 13], a);
    box(R, 8, 86, 50, 10, C.slate, 3); return;
  }
  const t = k === 1 ? 15 : 11;
  const body = R.part(P().rp(k === 1 ? [18, 30, 48, 30, 48, 86, 18, 86] : [33 - t, 30, 33 + t, 30, 51, 86, 15, 86], 2), a, { d: 8 });
  if (k === 0) for (const y of [38, 58, 77]) R.fill(P().rect(8, y, 50, 9), b, { clip: body });
  if (k === 1) { const s = P(); for (let y = 38; y < 86; y += 8) s.m(18, y).l(48, y); R.line(s, OUTLINE, 1, { a: .35 }); slit(R, 30, 66, 8, 20, C.wood, 1); }
  if (k === 3) { mark(R, m || 'wave', 33, 62, 11, b); }
  box(R, 15, 26, 36, 6, b); box(R, 24, 13, 18, 14, FIRE, 2); ribs(R, 30, 13, 2, 6, 14); poly(R, [20, 14, 33, 2, 46, 14], b);
  if (k === 3) turned(R, 33, [[84, 20], [90, 28], [96, 28]], C.wood); else poly(R, [4, 96, 9, 86, 24, 83, 46, 84, 60, 88, 63, 96], C.slate, 4);
});
plate('dg_foghorn', 158, 2, (R, a, b, k, m) => {
  if (k) {
    R.part(P().m(20, 42).l(92, 38).q(128, 34, 150, 8).l(150, 88).q(128, 62, 92, 58).l(20, 54).z(), a, { d: 9 });
    R.part(P().ell(150, 48, 6, 40), shade(a, -.45)); box(R, 6, 38, 18, 20, b); poly(R, [44, 55, 64, 55, 74, 94, 34, 94], C.gun); mark(R, m, 106, 48, 8, b); return;
  }
  poly(R, [10, 52, 78, 52, 78, 92, 10, 92], b, 5, 8);
  const s = P(); for (let y = 58; y < 90; y += 7) s.m(12, y).l(76, y); R.line(s, OUTLINE, 1.6, { a: .45 });
  box(R, 6, 46, 76, 9, C.wood); box(R, 6, 89, 76, 8, C.wood);
  cord(R, [44, 46, 44, 22, 22, 22], C.steel, 5); dot(R, 20, 22, 6, C.wood);
  R.part(P().m(76, 60).l(104, 54).q(132, 48, 148, 22).l(148, 94).q(132, 78, 104, 72).l(76, 70).z(), a, { d: 8 });
  R.part(P().ell(148, 58, 6, 36), shade(a, -.45));
});
plate('dg_crank', 112, 3, (R, a, b, k, m) => {
  if (k === 1) {
    const ch = P(); for (let i = 0; i < 6; i++) ch.ell(56 + (i % 2 ? 1 : 0), 6 + i * 8, i % 2 ? 2.4 : 5, 5.5); R.line(ch, C.steel, 2.6, { u: true });
    turned(R, 56, [[46, 7], [53, 9], [56, 24], [90, 24], [96, 18]], a, 3, 9); R.fill(P().rect(32, 66, 48, 10), b); mark(R, m, 56, 71, 6, C.bone); return;
  }
  if (k === 2) {
    box(R, 10, 12, 92, 78, a, 4, 7); box(R, 18, 20, 76, 62, shade(a, -.5));
    for (const [x, y, r] of [[42, 46, 20], [70, 62, 14], [74, 36, 10]]) { R.fill(EMBLEMS.gear(at(x, y, r)), OUTLINE, { a: .6 }); R.part(EMBLEMS.gear(at(x, y, r * .95)), b, { d: 3 }); }
    for (const x of [15, 97]) for (const y of [17, 85]) screw(R, x, y, 3); return;
  }
  R.tube(P().pl([20, 74, 20, 30, 74, 30]), a, 11); turned(R, 20, [[66, 9], [72, 12], [92, 12], [96, 8]], b);
  R.part(P().circ(80, 30, 17).circ(80, 30, 7, true), a, { d: 5 }); R.fill(P().rect(75, 25, 10, 10), OUTLINE); screw(R, 20, 30, 5, C.brass);
});
plate('dg_oilskin', 100, 3, (R, a, b, k, m) => {
  if (k === 1) {
    R.part(P().m(2, 72).q(20, 50, 28, 46).c(28, 10, 74, 10, 74, 46).q(86, 54, 98, 80).q(60, 62, 2, 72).z(), a, { d: 8 });
    R.line(P().m(28, 46).q(52, 54, 74, 46), OUTLINE, 1.6, { a: .5 }); R.line(P().m(51, 18).l(51, 50), OUTLINE, 1, { a: .35 }); cord(R, [30, 66, 40, 92, 62, 88, 74, 62], b, 2.6); mark(R, m, 52, 36, 8, b); return;
  }
  if (k === 2) {
    box(R, 8, 30, 84, 52, a, 8, 8); R.line(P().m(10, 48).q(50, 54, 90, 46).m(10, 64).q(50, 70, 90, 62), OUTLINE, 1.6, { a: .4 });
    cord(R, [34, 30, 34, 82], b, 4); cord(R, [66, 30, 66, 82], b, 4); R.tube(P().ell(50, 27, 9, 6), b, 3); mark(R, m, 50, 58, 10, b); return;
  }
  const s = P().m(50, 4).c(66, 4, 70, 16, 68, 26).l(88, 36).l(97, 70).l(84, 76).l(78, 58).l(80, 96).l(20, 96).l(22, 58).l(16, 76).l(3, 70).l(12, 36).l(32, 26).c(30, 16, 34, 4, 50, 4).z();
  R.part(s, a, { d: 8 }); R.fill(P().ell(50, 20, 11, 12), shade(a, -.55)); R.line(P().m(50, 32).l(50, 95), OUTLINE, 1.4, { a: .55 });
  for (const y of [42, 56, 70]) { R.fill(P().rect(43, y, 14, 3), b); dot(R, 50, y + 1.5, 2.6, C.brass, 1); } mark(R, m, 66, 46, 6, b);
});
// ---- the night of the fog
plate('dg_flarecap', 94, 3, (R, a, b, k, m) => {
  if (k === 1) {
    R.part(P(-.18, 47, 50).rr(4, 40, 74, 20, 4), a, { d: 5 }); R.fill(P(-.18, 47, 50).rect(54, 40, 7, 20), b); R.part(P(-.18, 47, 50).ell(78, 50, 5, 10), OUTLINE);
    R.part(P().ell(70, 80, 16, 12), b, { d: 3 }); R.line(P().ell(70, 80, 10, 7), OUTLINE, 1.2, { a: .5 }); R.line(P().pl([8, 84, 24, 80, 34, 88]), C.steelD, 2.2, { u: true }); return;
  }
  if (k === 2) { for (let i = 0; i < 4; i++) { box(R, 12 + i * 18, 14 + (i % 2) * 8, 15, 52, i % 2 ? b : a, 3); R.fill(P().rect(12 + i * 18, 26 + (i % 2) * 8, 15, 4), C.bone, { a: .7 }); } box(R, 5, 48, 84, 46, C.kraft, 3, 7); mark(R, m || 'flame', 47, 72, 14, a); return; }
  [[10, 28, 0], [36, 10, 1], [62, 36, 0]].forEach(([x, y, c]) => { box(R, x, y, 22, 92 - y, c ? b : a, 3, 5); R.part(P().ell(x + 11, y + 2, 11, 5), '#1c1f1f'); R.fill(P().rect(x, y + 16, 22, 5), C.bone, { a: .75 }); box(R, x - 1, 86, 24, 9, C.brass); });
});
plate('dg_barrier', 176, 2, (R, a, b, k, m) => {
  for (const x of k ? [30, 146] : [26, 150]) { cord(R, [x, 26, x - 15, 95], C.steelD, 6); cord(R, [x, 26, x + 15, 95], C.steelD, 6); }
  const bar = R.part(P().rr(4, k ? 10 : 20, 168, k ? 52 : 26, 4), a, { d: 6 });
  if (k) { box(R, 14, 17, 148, 38, C.paper, 2, 3); mark(R, m || 'warn', 42, 37, 14, b); lines(R, 68, 27, 82, 3, 9); return; }
  for (let x = -10; x < 180; x += 34) R.fill(P().poly([x, 46, x + 15, 20, x + 32, 20, x + 17, 46]), b, { clip: bar });
  box(R, 10, 66, 156, 10, a); for (const x of [22, 154]) { lens(R, x, 12, 8, C.amber); }
});
plate('dg_armband', 114, 3, (R, a, b, k, m) => {
  const band = (y, h, c, d, e) => { R.part(P().m(6, y).q(57, y + 16, 108, y).l(108, y + h).q(57, y + h + 16, 6, y + h).z(), c, { d: 6 }); R.line(P().m(6, y + 5).q(57, y + 21, 108, y + 5).m(6, y + h - 5).q(57, y + h + 11, 108, y + h - 5), d, 2.4, { u: true }); mark(R, e, 57, y + h / 2 + 8, h * .29, d); };
  if (k === 1) { band(6, 32, b, C.bone, m); band(46, 36, a, C.bone, m); return; }
  band(22, 48, a, b, m);
  if (k === 2) { cord(R, [20, 72, 26, 90, 50, 84, 74, 92], C.bone, 3); R.part(P().m(74, 82).l(98, 82).l(98, 90).c(98, 101, 78, 101, 78, 90).l(74, 90).z(), C.brass); } else for (const x of [14, 100]) { slit(R, x - 1, 28, 2, 38, OUTLINE, .4); screw(R, x, 48, 2.5, C.steel); }
});
plate('dg_siren', 112, 2, (R, a, b, k) => {
  if (k) {
    cord(R, [56, 50, 56, 96], C.steelD, 8); box(R, 40, 40, 32, 20, C.gun);
    for (const s of [-1, 1]) { const x = (v) => 56 + s * v; R.part(P().m(x(12), 40).l(x(34), 26).l(x(48), 14).l(x(48), 70).l(x(34), 60).l(x(12), 56).z(), a, { d: 6 }); R.part(P().ell(x(48), 42, 5, 28), shade(a, -.5)); }
    R.fill(P().rect(50, 74, 12, 6), b); return;
  }
  poly(R, [24, 90, 42, 58, 70, 58, 88, 90], C.gun); dot(R, 56, 42, 34, a, 9); R.part(P().circ(56, 42, 25), shade(a, -.45));
  for (let i = 0; i < 8; i++) { const t = i * TAU / 8; R.fill(P(t, 56, 42).rr(53.5, 20, 5, 15, 2), b); } dot(R, 56, 42, 8, C.steel);
  cord(R, [56, 42, 96, 52], C.steel, 5); box(R, 90, 48, 13, 24, C.wood, 5); box(R, 14, 88, 84, 8, C.gunD);
});
plate('dg_mega', 124, 2, (R, a, b, k, m) => {
  R.part(P().m(14, 42).l(44, 36).l(100, 10).l(100, 88).l(44, 62).l(14, 56).z(), a, { d: 9 }); R.part(P().ell(101, 49, 9, 39), shade(a, -.4)); R.part(P().ell(103, 49, 6, 28), OUTLINE, { alpha: .6 });
  if (k) { box(R, 4, 37, 13, 24, b, 5); R.tube(P().m(44, 62).c(48, 84, 68, 84, 72, 74), b, 5); ribs(R, 50, 36, 1, 1, 26); return; }
  box(R, 5, 38, 11, 22, C.rubber, 4); R.tube(P().m(42, 62).l(50, 92).l(64, 92).l(64, 74), b, 8); mark(R, m, 70, 48, 13, b); R.line(P().m(44, 37).l(44, 61), OUTLINE, 1.4, { a: .5 });
});
plate('dg_trunk', 134, 3, (R, a, b, k, m) => {
  R.tube(P().m(50, 20).c(50, 4, 84, 4, 84, 20), C.leather, 6);
  const s = R.part(P().rr(5, 18, 124, 76, k === 2 ? 4 : 9), a, { d: 9 });
  if (k === 2) { const w = P(); for (let x = 8; x < 130; x += 9) w.m(x, 18).l(x, 94); for (let y = 24; y < 94; y += 9) w.m(5, y).l(129, y); R.line(w, shade(a, -.4), 1.6, { a: .5, clip: s }); box(R, 3, 16, 128, 22, shade(a, -.06), 4, 4); }
  if (k === 1) { cord(R, [40, 18, 40, 94], b, 4); cord(R, [94, 18, 94, 94], b, 4); cord(R, [5, 56, 129, 56], b, 4); R.tube(P().ell(67, 52, 9, 6), b, 3); return; }
  for (const x of [28, 98]) box(R, x, 18, 9, 76, b, 1, 2);
  for (const x of [32, 102]) box(R, x - 6, 42, 13, 11, C.brass, 2, 2);
  if (!k) { R.fill(P(-.14, 62, 50).rect(50, 38, 26, 17), C.paper); R.fill(P(-.14, 62, 50).rect(50, 38, 26, 5), C.medteal); R.fill(P(.2, 80, 76).circ(78, 74, 9), b === C.paper ? C.rust : C.bone, { a: .8 }); }
  mark(R, m, 67, 72, 8, b);
});
// ---- ships
plate('dg_lifevest', 98, 2, (R, a, b, k, m) => {
  if (k) { const s = P().m(49, 5).c(92, 5, 96, 40, 82, 92).l(60, 92).l(60, 62).c(74, 20, 24, 20, 38, 62).l(38, 92).l(16, 92).c(2, 40, 6, 5, 49, 5).z(); R.part(s, a, { d: 8 }); cord(R, [14, 66, 84, 66], b, 5); box(R, 42, 61, 14, 10, C.gun); mark(R, m, 25, 44, 7, b); return; }
  for (const x of [8, 52]) { R.part(P().rp(x < 20 ? [14, 10, 40, 6, 46, 94, 8, 94] : [58, 6, 84, 10, 90, 94, 52, 94], 7), a, { d: 7 }); for (const y of [36, 60]) R.line(P().m(x + 3, y).l(x + 35, y), OUTLINE, 1.6, { a: .45 }); }
  for (const y of [46, 72]) { cord(R, [6, y, 92, y], b, 5); box(R, 43, y - 5, 12, 10, C.gun, 2, 2); } mark(R, m, 71, 24, 8, b); R.part(P().rr(20, 18, 7, 14, 3), C.goldL, { d: 2 });
});
plate('dg_telegraph', 78, 2, (R, a, b, k) => {
  const y = k ? 48 : 34, r = k ? 37 : 30;
  if (!k) { turned(R, 39, [[56, 9], [82, 11], [88, 24], [96, 26]], a); }
  else box(R, 20, 84, 38, 11, C.wood);
  dot(R, 39, y, r, a, 8); dot(R, 39, y, r * .8, C.paper, 3);
  const s = P(); for (let i = 0; i < 9; i++) { const t = Math.PI + i * Math.PI / 8; s.m(39, y).l(39 + Math.cos(t) * r * .8, y + Math.sin(t) * r * .8); } R.line(s, C.ink, 1.1, { a: .6 });
  R.fill(P().m(39, y).e(39, y, r * .78, r * .78, -Math.PI / 2, -Math.PI / 4).z(), b, { a: .8 });
  R.tube(P().m(39, y).l(39 + r * .85, y - r * .95), C.steel, 6); dot(R, 39 + r * .9, y - r, 7, b); dot(R, 39, y, 8, C.brass);
});
plate('dg_port', 100, 3, (R, a, b, k, m) => {
  const e = (q, c) => (k === 2 ? P().ell(50, 50, q * .82, q) : P().circ(50, 50, q, c));
  R.part(e(47), a, { d: 8 }); const g = e(33); R.part(g, k === 1 ? '#56696b' : '#7fa7ad', { d: 5 });
  R.fill(P().m(10, 62).q(32, 54, 50, 62).q(70, 70, 92, 60).l(92, 90).l(10, 90).z(), b, { a: .75, clip: g });
  glint(R, P().poly([30, 24, 42, 20, 28, 58, 21, 50]), .45, g);
  if (k === 1) R.line(P().pl([20, 40, 44, 48, 52, 40, 80, 62]).pl([44, 48, 40, 82]).pl([52, 40, 60, 18]), C.bone, 1.6, { a: .9, clip: g });
  for (let i = 0; i < 8; i++) { const t = i * TAU / 8 + .39; screw(R, 50 + Math.cos(t) * (k === 2 ? 33 : 40), 50 + Math.sin(t) * 40, 3.2, C.brass); }
  box(R, k === 2 ? 2 : 0, 42, 10, 16, b); if (m) mark(R, m, 62, 42, 9, C.bone, { a: .8 });
});
plate('dg_nameboard', 214, 3, (R, a, b, k, m) => {
  if (k === 2) { R.part(P().ell(107, 50, 100, 40), a, { d: 8 }); R.line(P().ell(107, 50, 90, 32), b, 2.6, { u: true }); } else { R.part(P().m(4, 32).q(107, k ? 4 : 30, 210, 32).l(200, 50).l(210, 74).q(107, k ? 46 : 72, 4, 74).l(14, 52).z(), a, { d: 8 }); R.line(P().m(22, 40).q(107, k ? 15 : 38, 192, 40).m(22, 66).q(107, k ? 41 : 64, 192, 66), b, 2.4, { u: true }); }
  const y = k === 1 ? 42 : 52; if (m && EMBLEMS[m]) { mark(R, m, 107, y, 13, b); for (const x of [58, 156]) R.fill(P().rect(x - 18, y - 2, 36, 4), b); } else word(R, m || '', 107, y, 30, b, { w: 150 });
  for (const x of [26, 188]) screw(R, x, k === 1 ? 50 : 52, 4, C.brass);
});
plate('dg_wheel', 100, 2, (R, a, b, k) => {
  const n = k ? 6 : 8; for (let i = 0; i < n / 2; i++) { const t = i * TAU / n, c = Math.cos(t), s = Math.sin(t); R.tube(P().m(50 - c * 47, 50 - s * 47).l(50 + c * 47, 50 + s * 47), a, 6.5); }
  R.part(P().circ(50, 50, 35).circ(50, 50, 25, true), a, { d: 5 }); R.line(P().circ(50, 50, 30), b, k ? 4 : 2, { u: true });
  dot(R, 50, 50, 11, b); dot(R, 50, 50, 4, C.steel); if (k) { cord(R, [28, 72, 20, 90, 34, 96], C.kraft, 4); }
});
plate('dg_figure', 136, 2, (R, a, b, k) => {
  poly(R, [4, 62, 40, 40, 62, 58, 46, 94, 8, 94], C.wood, 6, 8);
  if (k) {
    R.part(P().m(26, 70).c(40, 20, 84, 10, 112, 30).c(126, 34, 132, 44, 130, 50).c(112, 54, 104, 56, 92, 70).c(74, 90, 44, 92, 26, 70).z(), a, { d: 9 }); R.part(P().m(70, 24).c(64, 8, 76, 2, 90, 4).q(84, 12, 92, 24).z(), a, { d: 3 }); R.part(P().m(64, 66).q(76, 92, 60, 96).q(46, 88, 50, 68).z(), b, { d: 3 });
  } else {
    R.part(P().m(22, 82).c(30, 40, 70, 34, 86, 24).c(92, 10, 112, 12, 114, 26).l(132, 32).l(114, 38).c(108, 62, 76, 92, 22, 82).z(), a, { d: 9 }); R.part(P().m(28, 76).c(36, 46, 58, 42, 80, 46).c(72, 66, 54, 80, 28, 76).z(), b, { d: 5 }); R.fill(P().poly([114, 27, 132, 32, 114, 37]), C.goldL);
  }
  dot(R, k ? 110 : 102, k ? 38 : 24, 3.4, C.ink, 0); R.line(P().m(34, 74).q(50, 56, 70, 52).m(40, 80).q(58, 66, 74, 60), OUTLINE, 1.4, { a: .45 });
});
plate('dg_flags', 164, 3, (R, a, b, k, m) => {
  if (k === 2) { for (const s of [-1, 1]) { const x = (v) => 82 + s * v; cord(R, [x(-44), 94, x(40), 8], C.wood, 5); R.part(P().poly([x(38), 8, x(74), 22, x(58), 58, x(20), 44]), s < 0 ? a : b, { d: 5 }); R.fill(P().poly([x(38), 8, x(74), 22, x(20), 44]), s < 0 ? b : a, { a: .9 }); } return; }
  if (k) { box(R, 8, 40, 148, 48, C.kraft, 7, 8); [a, b, C.goldL, C.blue, C.paper].forEach((c, i) => { box(R, 16 + i * 27, 12, 23, 52, c, 8, 5); R.line(P().ell(27.5 + i * 27, 16, 6, 3), OUTLINE, 1.2, { a: .5 }); }); box(R, 8, 52, 148, 40, C.kraft, 5, 6); cord(R, [20, 72, 144, 72], b, 4); mark(R, m, 82, 72, 10, a); return; }
  R.line(P().m(2, 10).q(82, 34, 162, 10), C.bone, 2.6, { u: true });
  [[6, a, b], [46, b, C.bone], [86, a, C.goldL], [126, C.blue, a]].forEach(([x, c, d], i) => { const y = 14 + (i % 3 ? 7 : 0); const f = R.part(P().poly(i % 2 ? [x, y, x + 32, y, x + 32, y + 46, x + 16, y + 34, x, y + 46] : [x, y, x + 32, y, x + 30, y + 58, x + 2, y + 58]), c, { d: 5 }); R.fill(i % 2 ? P().circ(x + 16, y + 20, 8) : P().rect(x, y + 20, 32, 16), d, { clip: f }); });
});
// ---- letters
plate('dg_mailbag', 100, 3, (R, a, b, k, m) => {
  if (k === 1) { R.part(P().m(36, 26).c(4, 40, 0, 94, 18, 95).l(82, 95).c(100, 94, 96, 40, 64, 26).z(), a, { d: 9 }); R.part(P().m(30, 6).q(50, 14, 70, 6).l(62, 26).l(38, 26).z(), a, { d: 4 }); cord(R, [34, 25, 66, 25], b, 6); R.fill(P().rect(8, 54, 84, 5), b, { a: .8 }); mark(R, m || 'bird', 50, 74, 13, b); return; }
  R.tube(P().m(14, 42).c(10, -14, 90, -14, 86, 42), b, 6); box(R, 8, 34, 84, 60, a, 7, 9);
  R.part(P().m(7, 32).l(93, 32).l(90, 66).q(50, k ? 84 : 76, 10, 66).z(), shade(a, .08), { d: 6 });
  if (k === 2) { for (const x of [28, 66]) { box(R, x, 40, 8, 40, b, 1, 2); box(R, x - 2, 64, 12, 9, C.brass, 2, 2); } mark(R, m, 51, 50, 8, b); } else { mark(R, m || 'bird', 50, 52, 13, b); box(R, 44, 68, 12, 12, C.brass); }
});
plate('dg_postbox', 64, 3, (R, a, b, k, m) => {
  if (k === 0) { turned(R, 32, [[22, 22], [84, 22], [84, 27], [96, 27]], a, 2, 8); R.part(P().m(4, 24).c(6, 4, 58, 4, 60, 24).z(), a, { d: 5 }); slit(R, 18, 32, 28, 5); box(R, 19, 44, 26, 18, b, 2, 2); lines(R, 22, 49, 20, 3, 4); mark(R, m, 32, 73, 7, b); return; }
  if (k === 2) { poly(R, [2, 34, 32, 8, 62, 34], b, 3, 5); box(R, 7, 32, 50, 62, a, 2, 7); slit(R, 16, 42, 32, 5); mark(R, m || 'bird', 32, 66, 12, b); return; }
  box(R, 5, 14, 54, 80, a, 6, 8); R.part(P().rr(2, 8, 60, 14, 6), b, { d: 4 }); slit(R, 14, 29, 36, 5); box(R, 12, 42, 40, 42, shade(a, -.1), 3, 3); mark(R, m, 30, 62, 11, b); dot(R, 46, 64, 3.5, C.brass, 1);
});
plate('dg_rack', 126, 2, (R, a, b, k, m) => {
  if (k) { poly(R, [8, 94, 14, 18, 112, 18, 118, 94], shade(a, -.2), 3); for (let i = 0; i < 3; i++) { const y = 20 + i * 22; for (const x of [22 + i * 7, 62 - i * 5]) { R.part(P((i - 1) * .05, x + 20, y).rect(x, y - 10, 38, 30), i % 2 ? C.paper : IVORY, { d: 2 }); } box(R, 10, y + 10, 106, 16, a, 2, 4); } mark(R, m, 63, 72, 7, b); return; }
  box(R, 3, 4, 120, 92, a, 3, 8);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 10 + c * 28, y = 11 + r * 28; R.fill(P().rect(x, y, 23, 22), OUTLINE, { a: .7 }); if ((r * 5 + c * 3) % 4) R.fill(P().rect(x + 2, y + 8 + (c % 2) * 4, 19, 14 - (c % 2) * 4), (r + c) % 3 ? C.paper : b); R.line(P().m(x, y + 18).l(x + 23, y + 18), OUTLINE, 1, { a: .5 }); }
  mark(R, m, 63, 93, 3, b);
});
plate('dg_wax', 104, 3, (R, a, b, k, m) => {
  if (k === 1) { box(R, 4, 22, 96, 62, b, 2, 6); R.line(P().pl([5, 24, 52, 58, 99, 24]), OUTLINE, 1.6, { a: .55 }); R.part(P().sm([38, 46, 54, 41, 68, 50, 66, 66, 52, 73, 37, 64]), a, { d: 4 }); mark(R, m || 'anchor', 52, 57, 9, shade(a, -.45)); return; }
  if (k === 2) { R.tube(P().m(14, 84).l(60, 42), C.wood, 9); R.part(P().ell(74, 32, 24, 15, false, -.5), C.brass, { d: 5 }); R.fill(P().ell(74, 29, 18, 9, false, -.5), a); R.part(P().sm([20, 22, 34, 18, 42, 30, 34, 42, 20, 38]), a, { d: 4 }); mark(R, m, 30, 30, 7, b); return; }
  R.part(P(-.5, 52, 50).rr(8, 54, 74, 13, 3), a, { d: 4 }); R.fill(P(-.5, 52, 50).rect(8, 54, 8, 13), OUTLINE, { a: .5 });
  turned(R, 72, [[10, 9], [20, 13], [34, 8], [48, 8], [56, 17], [66, 17]], b); R.part(P().sm([14, 72, 34, 66, 50, 74, 46, 92, 24, 95, 10, 86]), a, { d: 4 }); mark(R, m || 'anchor', 30, 81, 9, shade(a, -.45));
});
plate('dg_parcel', 110, 4, (R, a, b, k, m) => {
  if (k === 3) { R.part(P().m(10, 92).c(-4, 50, 30, 40, 44, 40).l(66, 40).c(82, 40, 114, 50, 100, 92).z(), a, { d: 9 }); R.part(P().m(55, 42).c(30, 2, 8, 12, 12, 24).q(26, 30, 52, 46).z(), a, { d: 5 }); R.part(P().m(55, 42).c(80, 2, 102, 12, 98, 24).q(84, 30, 58, 46).z(), a, { d: 5 }); dot(R, 55, 42, 9, a); R.line(P().m(50, 50).q(30, 62, 24, 90).m(60, 50).q(80, 62, 86, 90), OUTLINE, 1.3, { a: .45 }); mark(R, m || 'flower', 55, 72, 12, b); return; }
  if (k === 2) { R.part(P(-.5, 55, 50).rr(0, 36, 110, 27, 5), a, { d: 7 }); R.part(P(-.5, 55, 50).ell(110, 49, 5, 13), shade(a, -.3)); R.part(P(-.5, 55, 50).rect(34, 36, 36, 27), b, { d: 2 }); mark(R, m, 55, 50, 9, C.ink); R.line(P(-.5, 55, 50).m(20, 36).l(20, 63).m(88, 36).l(88, 63), C.ink, 2, { a: .6 }); return; }
  const y = k ? 40 : 18, h = k ? 44 : 76; box(R, 6, y, 98, h, a, 3, 9); R.line(P().m(6, y + h * .24).l(104, y + h * .2), OUTLINE, 1, { a: .4 });
  cord(R, [40, y, 40, y + h], b, 3.4); cord(R, [6, y + h * .5, 104, y + h * .5], b, 3.4); R.tube(P().m(40, y + h * .5).c(22, y + h * .2, 20, y + h * .6, 40, y + h * .5).c(60, y + h * .2, 62, y + h * .6, 40, y + h * .5), b, 3);
  R.fill(P().rect(62, y + h * .6, 34, h * .32), C.paper); lines(R, 65, y + h * .7, 26, 2, h * .12); R.fill(P().rect(84, y + 5, 14, 14), C.medteal); mark(R, m, 91, y + 12, 5, C.bone);
});
plate('dg_wire', 124, 2, (R, a, b, k) => {
  if (k) { R.part(P().ell(48, 50, 42, 42), b, { d: 7 }); R.part(P().ell(48, 50, 30, 30), C.paper, { d: 3 }); dot(R, 48, 50, 9, a); R.part(P().m(48, 92).l(118, 92).l(118, 78).l(50, 78).z(), C.paper, { d: 2 }); const s = P(); for (const [x, w] of [[56, 3], [64, 9], [78, 3], [86, 3], [94, 10], [109, 3]]) s.rect(x, 83, w, 4); R.fill(s, C.ink, { a: .8 }); return; }
  R.part(P(-.05, 62, 50).rect(8, 10, 108, 80), a, { d: 5 }); R.fill(P(-.05, 62, 50).rect(8, 10, 108, 13), b);
  for (let i = 0; i < 4; i++) { const w = [92, 84, 90, 52][i]; R.part(P(-.05, 62, 50).rect(15, 30 + i * 14, w, 9), C.bone, { d: 1, hw: .6 }); R.line(P(-.05, 62, 50).m(19, 35 + i * 14).l(11 + w, 35 + i * 14), C.ink, 2.6, { a: .7, dash: [7, 3] }); }
});
plate('dg_knife', 184, 3, (R, a, b, k, m) => {
  R.part(P().m(62, 42).l(150, 40).q(174, 44, 180, 52).q(160, 60, 62, 60).z(), k === 2 ? C.kraft : a, { d: 6 }); R.line(P().m(66, 50).l(168, 51), OUTLINE, 1, { a: .35 });
  if (k === 1) { R.part(P().m(66, 51).c(48, 30, 24, 32, 16, 46).l(2, 34).l(6, 51).l(2, 68).l(16, 56).c(24, 72, 48, 72, 66, 51).z(), b, { d: 6 }); dot(R, 50, 47, 3, C.ink, 0); R.line(P().m(40, 38).q(34, 51, 40, 65), OUTLINE, 1.4, { a: .6 }); return; }
  box(R, 4, 38, 60, 26, b, k ? 4 : 11, 6); if (k === 2) for (const x of [20, 46]) R.line(P().m(x, 38).l(x, 64), OUTLINE, 1.6, { a: .5 }); box(R, 59, 36, 8, 30, C.brass, 2, 2); mark(R, m, 32, 51, 9, C.bone);
});
// ---- instruments
plate('dg_barom', 86, 3, (R, a, b, k) => {
  const y = k === 1 ? 62 : 48, r = k === 1 ? 32 : 40;
  if (k === 1) { turned(R, 43, [[2, 8], [12, 13], [24, 9], [40, 13]], a, 3); box(R, 38, 10, 10, 26, C.paper, 2, 1); R.line(P().m(43, 32).l(43, 18), b, 2.6, { u: true }); }
  if (k === 2) box(R, 2, 6, 82, 86, a, 6, 8); else dot(R, 43, y, r, a, 7);
  dot(R, 43, y, r * .76, b === C.khaki ? C.paper : IVORY, 3);
  const s = P(); for (let i = 0; i < 11; i++) { const t = 2.5 + i * .43; s.m(43 + Math.cos(t) * r * .7, y + Math.sin(t) * r * .7).l(43 + Math.cos(t) * r * .56, y + Math.sin(t) * r * .56); } R.line(s, C.ink, 1.5, { a: .7 });
  R.fill(P(.5, 43, y).poly([41, y + 7, 45, y + 7, 43, y - r * .62]), C.ink); R.fill(P(-.5, 43, y).poly([41.5, y + 6, 44.5, y + 6, 43, y - r * .56]), b); dot(R, 43, y, 4, C.brass, 1);
  glint(R, P().ell(43 - r * .32, y - r * .4, r * .22, r * .09, false, -.6), .55); if (!k) R.tube(P().ell(43, 6, 5, 4), C.brass, 3);
});
plate('dg_graph', 134, 2, (R, a, b, k) => {
  if (k) { box(R, 5, 70, 124, 24, a, 4, 7); R.part(P().rp([12, 26, 120, 26, 126, 70, 6, 70], 2), C.paper, { d: 3 }); const g = P(); for (let y = 34; y < 70; y += 9) g.m(10, y).l(122, y); R.line(g, C.teal, 1, { a: .45 }); R.line(P().pl([10, 50, 26, 46, 38, 54, 50, 48, 58, 30, 64, 66, 70, 34, 78, 58, 90, 48, 120, 50]), b, 2.4, { u: true }); R.tube(P().m(120, 72).l(120, 12).l(70, 32), C.steel, 3.5); screw(R, 120, 12, 4); return; }
  box(R, 4, 82, 126, 13, C.wood, 3, 5); R.part(P().rp([14, 82, 14, 12, 120, 12, 120, 82], 6), a, { d: 5, alpha: .35 });
  turned(R, 44, [[24, 24], [80, 24]], C.paper, 3, 8); const g = P(); for (let y = 32; y < 80; y += 8) g.m(20, y).l(68, y); R.line(g, C.teal, 1, { a: .5 }); R.line(P().pl([20, 54, 30, 50, 38, 58, 46, 44, 54, 40, 62, 48, 68, 46]), b, 2.4, { u: true });
  cord(R, [66, 45, 108, 40], C.steel, 3); box(R, 100, 30, 12, 52, C.brass); dot(R, 92, 68, 9, C.steel);
});
plate('dg_cups', 104, 2, (R, a, b, k) => {
  R.tube(P().m(52, 40).l(52, 84), C.steelD, 7); poly(R, [28, 96, 38, 82, 66, 82, 76, 96], a);
  if (k) { R.tube(P().m(8, 34).l(96, 34), C.steel, 5); poly(R, [78, 20, 102, 34, 78, 48], b); R.part(P().m(2, 14).l(34, 24).l(34, 44).l(2, 54).l(10, 34).z(), b, { d: 5 }); dot(R, 52, 34, 8, a); cord(R, [52, 60, 30, 60], C.steel, 3); cord(R, [52, 60, 74, 60], C.steel, 3); return; }
  for (const [x, y] of [[14, 22], [90, 22], [52, 48]]) { R.tube(P().m(52, 30).l(x, y), C.steel, 4); R.part(P().m(x - 14, y).e(x, y, 14, 15, Math.PI, 0, true).z(), b, { d: 5 }); R.part(P().ell(x, y, 14, 5), shade(b, -.45)); } dot(R, 52, 30, 8, a);
});
plate('dg_theod', 96, 2, (R, a, b, k) => {
  for (const x of [10, 48, 86]) cord(R, [48, 58, x, 97], C.wood, 6); box(R, 28, 50, 40, 12, C.brass); 
  if (k) { box(R, 6, 24, 80, 18, a, 7, 6); lens(R, 88, 33, 10, C.teal); box(R, 0, 27, 10, 12, C.gun); box(R, 30, 14, 34, 8, b, 4, 3); R.fill(P().rr(40, 15.5, 12, 5, 2), C.goldL); box(R, 40, 40, 16, 12, a); return; }
  R.part(P().m(24, 52).l(28, 10).l(38, 8).l(40, 34).l(56, 34).l(58, 8).l(68, 10).l(72, 52).z(), a, { d: 6 }); R.part(P().circ(48, 26, 17).circ(48, 26, 10, true), b, { d: 3 }); R.tube(P().m(22, 34).l(76, 16), C.gun, 11); lens(R, 78, 15, 8); 
});
plate('dg_weigh', 126, 3, (R, a, b, k) => {
  if (k === 1) { box(R, 22, 34, 82, 60, a, 9, 9); dot(R, 63, 64, 24, C.paper, 3); const s = P(); for (let i = 0; i < 10; i++) { const t = i * TAU / 10; s.m(63 + Math.cos(t) * 21, 64 + Math.sin(t) * 21).l(63 + Math.cos(t) * 16, 64 + Math.sin(t) * 16); } R.line(s, C.ink, 1.3, { a: .7 }); R.line(P().m(63, 64).l(75, 48), b, 3, { u: true }); dot(R, 63, 64, 3.5, C.brass, 1); box(R, 56, 22, 14, 13, C.steel); R.part(P().m(8, 10).l(118, 10).q(100, 26, 63, 26).q(26, 26, 8, 10).z(), b, { d: 5 }); return; }
  if (k === 2) { R.tube(P().m(6, 26).l(120, 20), a, 6); const t = P(); for (let x = 46; x < 118; x += 8) t.m(x, 21).l(x, 27); R.line(t, C.bone, 1.2, { a: .7 }); cord(R, [30, 25, 30, 4], C.kraft, 3); for (const x of [-16, 16]) cord(R, [14, 26, 14 + x * .8 + 4, 74], C.kraft, 2); R.part(P().m(-2, 72).l(38, 72).q(18, 92, -2, 72).z(), b, { d: 4 }); cord(R, [88, 22, 88, 50], C.kraft, 2.4); turned(R, 88, [[48, 6], [56, 13], [80, 15], [86, 8]], C.gun); return; }
  turned(R, 63, [[10, 4], [80, 5], [86, 24], [96, 28]], a); R.tube(P().m(16, 22).q(63, 8, 110, 22), a, 5);
  for (const x of [18, 108]) { R.line(P().pl([x - 15, 62, x, 22, x + 15, 62]), C.brass, 2, { u: true }); R.part(P().m(x - 19, 61).l(x + 19, 61).q(x, 82, x - 19, 61).z(), b, { d: 4 }); } dot(R, 63, 13, 6, C.brass); box(R, 98, 50, 9, 12, C.steel, 2, 2); box(R, 109, 54, 7, 8, C.steel, 2, 2);
});
plate('dg_rain', 62, 2, (R, a, b, k) => {
  if (k) { glass(R, P().rp(lathe(31, [[4, 20], [8, 16], [84, 16], [88, 16]]), 2), 19, 14, 4, 60); R.fill(P().rect(15.5, 54, 31, 32), b, { a: .8 }); const s = P(); for (let y = 20; y < 84; y += 8) s.m(34, y).l(46, y); R.line(s, C.ink, 1.4, { a: .65 }); turned(R, 31, [[86, 22], [96, 26]], a); return; }
  R.part(P().m(4, 8).l(58, 8).l(38, 32).l(24, 32).z(), b, { d: 5 }); R.part(P().ell(31, 9, 27, 6), shade(b, -.5)); turned(R, 31, [[28, 20], [90, 20], [96, 23]], a, 3, 8); box(R, 26, 42, 10, 40, GLASS, 3, 2); R.fill(P().rect(28, 62, 6, 18), C.blue); for (const y of [36, 86]) R.line(P().m(11, y).l(51, y), OUTLINE, 1.3, { a: .5 });
});
plate('dg_scope', 186, 3, (R, a, b, k, m) => {
  if (k === 1) { for (const x of [60, 96, 130]) cord(R, [94, 46, x, 97], C.wood, 5); R.part(P(-.16, 93, 36).rr(18, 22, 100, 24, 5), a, { d: 6 }); R.part(P(-.16, 93, 36).rr(112, 18, 54, 32, 5), b, { d: 7 }); R.part(P(-.16, 93, 36).rr(4, 27, 18, 14, 3), C.gun); lens(R, 166, 22, 12); return; }
  const r = k ? -.14 : 0, T = () => P(r, 93, 50);
  R.part(T().rr(4, 38, 54, 24, 4), C.brass, { d: 6 }); R.part(T().rr(50, 33, 52, 34, 4), k ? a : C.brass, { d: 7 }); R.part(T().rr(96, 27, 82, 46, 5), a, { d: 9 });
  for (const [x, y, h] of [[54, 32, 36], [98, 26, 48], [172, 25, 50]]) R.part(T().rr(x, y, 8, h, 2), b, { d: 2 }); if (k) { const s = T(); for (let x = 108; x < 170; x += 8) s.m(x, 30).l(x + 5, 70); R.line(s, OUTLINE, 1.2, { a: .35 }); cord(R, [70, 70, 84, 90, 120, 84], b, 3); }
  mark(R, m, 135, k ? 43 : 50, 11, b); R.part(T().rr(0, 42, 8, 16, 3), C.gun);
});
plate('dg_sundial', 108, 2, (R, a, b, k) => {
  if (k) { turned(R, 54, [[74, 6], [84, 9], [88, 24], [96, 26]], C.wood); for (const [rx, ry, t] of [[38, 38, 0], [38, 13, .35], [13, 38, .35]]) R.tube(P().ell(54, 40, rx, ry, false, t), a, 4.5); R.tube(P().m(28, 68).l(80, 12), b, 3.4); dot(R, 54, 40, 7, b); return; }
  R.part(P().ell(54, 72, 50, 20), shade(a, -.25), { d: 6 }); R.part(P().ell(54, 64, 50, 20), a, { d: 4 }); const s = P(); for (let i = 0; i < 9; i++) { const t = .1 + i * .37; s.m(54 + Math.cos(t) * 28, 64 + Math.sin(t) * 11).l(54 + Math.cos(t) * 43, 64 + Math.sin(t) * 17); } R.line(s, C.ink, 2, { a: .7 });
  R.fill(P().poly([50, 64, 92, 60, 90, 66]), OUTLINE, { a: .4 }); R.part(P().poly([50, 66, 56, 66, 64, 10, 60, 10]), b, { d: 2 }); R.part(P().poly([24, 62, 56, 66, 62, 10]), b, { d: 4 });
});
// ---- toys
plate('dg_train', 174, 3, (R, a, b, k, m) => {
  const wheels = (l, r, c = C.gun) => { for (const x of l) { dot(R, x, 82, r, c, 3); dot(R, x, 82, r * .4, b, 1); } };
  if (k === 1) { box(R, 8, 24, 158, 52, a, 8, 8); box(R, 4, 18, 166, 9, b); for (let x = 18; x < 150; x += 27) box(R, x, 34, 20, 20, GLASS, 2, 2); R.fill(P().rect(8, 62, 158, 6), b); wheels([40, 62, 112, 134], 11); cord(R, [72, 18, 92, 4, 112, 18], C.steel, 3); mark(R, m, 87, 71, 4, C.bone); return; }
  if (k === 2) { poly(R, [10, 34, 164, 34, 156, 72, 18, 72], a, 3, 8); ribs(R, 30, 36, 6, 23, 34); R.part(P().sm([16, 36, 40, 16, 70, 22, 96, 10, 130, 22, 160, 36]), b, { d: 5 }); wheels([42, 132], 14); box(R, 0, 64, 174, 6, C.gunD, 2, 2); mark(R, m, 87, 53, 9, b); return; }
  box(R, 14, 20, 50, 56, a, 4, 7); box(R, 22, 30, 24, 20, GLASS, 2, 2); box(R, 8, 13, 62, 9, b, 3); R.part(P().rr(60, 36, 86, 38, 9), a, { d: 9 }); R.fill(P().rect(84, 36, 6, 38), b); R.fill(P().rect(118, 36, 6, 38), b); turned(R, 128, [[8, 11], [14, 9], [36, 7]], C.gunD); dot(R, 98, 33, 8, b); poly(R, [144, 70, 156, 70, 170, 88, 144, 88], b); dot(R, 147, 54, 7, FIRE, 2); wheels([32, 78, 108, 136], 13);
});
plate('dg_plane', 146, 2, (R, a, b, k, m) => {
  R.part(P().m(6, 30).l(26, 30).l(40, 48).q(90, 34, 124, 44).q(140, 52, 124, 62).q(70, 74, 34, 62).z(), a, { d: 7 }); R.part(P().rp([6, 30, 10, 14, 24, 14, 32, 40], 3), b, { d: 3 });
  if (k) { box(R, 52, 16, 60, 9, b, 4); box(R, 46, 60, 66, 10, b, 4); R.line(P().pl([60, 24, 60, 62]).pl([100, 24, 100, 62]).pl([60, 62, 100, 24]), C.steel, 2, { u: true }); dot(R, 70, 84, 8, C.gun); dot(R, 102, 84, 8, C.gun); cord(R, [76, 70, 70, 84], C.steel, 3); cord(R, [96, 70, 102, 84], C.steel, 3); } else { poly(R, [56, 44, 100, 40, 84, 70, 60, 70], b, 4, 5); R.part(P().m(46, 84).l(104, 80).q(116, 88, 98, 96).l(54, 96).z(), C.steel, { d: 4 }); cord(R, [66, 70, 62, 84], C.steelD, 3); cord(R, [88, 68, 90, 82], C.steelD, 3); R.part(P().m(88, 42).q(98, 28, 110, 42).z(), GLASS, { d: 2 }); }
  R.part(P().ell(136, 52, 4, 24), C.brass, { d: 2 }); dot(R, 133, 52, 5, C.steel); mark(R, m, k ? 82 : 46, 53, 6, k ? C.bone : b);
});
plate('dg_marble', 100, 3, (R, a, b, k, m) => {
  const ball = (x, y, r, c, d) => { dot(R, x, y, r, c, r * .5); R.fill(P().m(x - r * .7, y + r * .3).q(x, y - r * .9, x + r * .7, y - r * .2).q(x, y + r * .1, x - r * .7, y + r * .3).z(), d, { a: .85 }); glint(R, P().ell(x - r * .35, y - r * .45, r * .25, r * .14, false, -.5), .75); };
  if (k === 2) { ball(30, 36, 24, a, b); ball(70, 56, 27, b, a); ball(28, 78, 17, C.amber, C.bone); return; }
  if (k === 1) { const g = P().rp(lathe(50, [[14, 24], [22, 24], [30, 34], [92, 34]]), 6); R.part(g, GLASS, { alpha: .4, d: 3 }); [[34, 82, a], [52, 84, b], [70, 80, C.teal], [42, 66, C.amber], [61, 67, a], [33, 51, b], [52, 50, C.goldL], [68, 52, C.blue]].forEach(([x, y, c]) => { dot(R, x, y, 9, c, 4); R.fill(P().ell(x - 3, y - 3, 2.6, 1.6), C.bone, { a: .8 }); }); box(R, 24, 6, 52, 12, b, 3); R.fill(P().rr(20, 34, 4, 46, 2), C.bone, { a: .5 }); return; }
  R.part(P().m(36, 30).c(0, 50, 4, 95, 30, 95).l(64, 95).c(92, 95, 92, 50, 58, 30).z(), a, { d: 8 }); R.part(P().m(30, 10).q(47, 18, 64, 10).l(58, 30).l(36, 30).z(), a, { d: 4 }); cord(R, [34, 30, 60, 30, 78, 42], b, 4); mark(R, m, 46, 64, 13, b); ball(82, 84, 13, b, C.bone); ball(88, 62, 9, C.teal, C.bone);
});
plate('dg_kokeshi', 58, 4, (R, a, b, k, m) => {
  const w = [13, 18, 11, 16][k]; turned(R, 29, k === 3 ? [[42, 14], [60, 20], [88, 22], [96, 20]] : k === 1 ? [[44, 12], [56, w], [72, 14], [90, w + 2], [96, w]] : [[42, w], [90, w + 2], [96, w + 1]], a, 4, 8);
  const r = k === 2 ? 17 : 20; dot(R, 29, 24, r, IVORY, 6); R.part(P().m(29 - r, 24).e(29, 24, r, r, Math.PI, TAU).q(29, k % 2 ? 26 : 10, 29 - r, 24).z(), C.ink, { d: 3 }); if (k === 3) { R.part(P().circ(9, 12, 8), C.ink, { d: 2 }); R.part(P().circ(49, 12, 8), C.ink, { d: 2 }); } else R.fill(P().rr(22, 2, 14, 6, 3), b);
  R.line(P().m(20, 27).q(23, 24, 25, 27).m(33, 27).q(36, 24, 38, 27), C.ink, 1.5); R.fill(P().ell(29, 35, 2.4, 1.6), C.medred); mark(R, m || 'flower', 29, 64, w * .55, b); R.line(P().m(29 - w, 84).l(29 + w, 84), b, 3, { u: true }); R.line(P().m(29 - w, 50).l(29 + w, 50), b, 2, { u: true });
});
plate('dg_fold', 114, 4, (R, a, b, k) => {
  const f = (p, c, d = 2) => R.part(P().poly(p), c, { d });
  if (k === 1) { f([4, 46, 110, 46, 88, 86, 26, 86], a, 5); f([57, 8, 84, 46, 30, 46], b); f([57, 8, 84, 46, 57, 46], shade(b, -.15)); f([4, 46, 57, 62, 110, 46, 57, 50], shade(a, -.25)); return; }
  if (k === 2) { f([57, 10, 104, 62, 10, 62], a, 4); f([57, 10, 57, 62, 10, 62], shade(a, .1)); f([2, 62, 112, 62, 100, 82, 14, 82], b, 4); f([36, 34, 6, 6, 46, 24], b); f([78, 34, 108, 6, 68, 24], b); return; }
  if (k === 3) { f([57, 20, 86, 50, 57, 92, 28, 50], a, 4); f([57, 20, 57, 92, 28, 50], shade(a, .12)); f([28, 50, 4, 62, 10, 90, 38, 66], b); f([86, 50, 110, 62, 104, 90, 76, 66], b); f([38, 34, 20, 20, 32, 46], b); f([76, 34, 94, 20, 82, 46], b); R.fill(P().circ(45, 38, 3.4).circ(69, 38, 3.4), C.ink); return; }
  f([57, 54, 6, 76, 40, 40], shade(a, -.1)); f([57, 54, 40, 6, 66, 30, 74, 54], a, 3); f([57, 54, 74, 4, 92, 50, 74, 62], b, 3); f([57, 54, 100, 54, 62, 90, 44, 74], shade(a, .1), 4); f([88, 54, 108, 22, 113, 30, 98, 58], a); f([108, 22, 114, 34, 106, 31], b); R.line(P().pl([57, 54, 62, 88]).pl([40, 40, 57, 54, 66, 30]), OUTLINE, 1, { a: .4 });
});
plate('dg_kaleido', 152, 2, (R, a, b, k, m) => {
  if (k) { box(R, 10, 30, 82, 46, a, 7, 7); R.part(P().rp([88, 26, 124, 18, 124, 86, 88, 80], 4), b, { d: 5 }); lens(R, 126, 52, 16); cord(R, [50, 76, 50, 96], C.wood, 9); box(R, 28, 12, 6, 24, C.paper, 1, 1); box(R, 42, 12, 24, 24, C.paper, 1, 2); mark(R, m, 54, 22, 7, C.teal); return; }
  const T = () => P(-.35, 76, 50), s = R.part(T().rr(16, 32, 112, 36, 5), a, { d: 8 }); const z = T(); for (let x = 30; x < 120; x += 18) z.poly([x, 50, x + 9, 34, x + 18, 50, x + 9, 66]); R.fill(z, b, { a: .75, clip: s });
  for (const x of [12, 120]) R.part(T().rr(x, 29, 12, 42, 3), C.brass, { d: 3 }); R.part(T().ell(134, 50, 7, 20), '#8a5fa0', { d: 2 }); R.fill(T().poly([134, 36, 139, 50, 134, 64, 129, 50]), C.goldL); R.part(T().rr(5, 42, 9, 16, 3), C.gun);
});
plate('dg_tinpet', 116, 3, (R, a, b, k) => {
  const turn = (x, y) => { R.tube(P().m(x, y).l(x, y - 14), C.steel, 4); R.tube(P().ell(x - 6, y - 19, 6, 5).ell(x + 6, y - 19, 6, 5), C.brass, 3); };
  if (k === 1) { turn(58, 36); const l = P(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) l.m(58 + s * 30, 58 + i * 6).l(58 + s * 50, 68 + i * 11); R.tube(l, b, 4); R.part(P().ell(58, 58, 38, 24), a, { d: 8 }); for (const s of [-1, 1]) { R.part(P().circ(58 + s * 42, 32, 13).poly([58 + s * 42, 30, 58 + s * 30, 16, 58 + s * 54, 16], true), a, { d: 4 }); dot(R, 58 + s * 12, 42, 5, C.bone, 1); R.fill(P().circ(58 + s * 12, 42, 2.4), C.ink); } R.line(P().m(40, 62).q(58, 74, 76, 62), b, 2.6, { u: true }); return; }
  if (k === 2) { turn(50, 40); R.part(P().m(18, 64).c(20, 36, 52, 30, 74, 36).c(76, 16, 104, 16, 104, 38).c(102, 74, 70, 86, 42, 82).c(26, 80, 20, 74, 18, 64).z(), a, { d: 8 }); poly(R, [102, 34, 115, 40, 102, 46], C.goldL, 1, 1); R.part(P().m(28, 62).q(46, 44, 68, 54).q(56, 78, 28, 62).z(), b, { d: 4 }); poly(R, [20, 62, 2, 48, 6, 70], b); dot(R, 92, 32, 4, C.ink, 0); for (const x of [48, 64]) cord(R, [x, 82, x, 94, x + 10, 94], C.brass, 3.4); return; }
  turn(54, 34); R.part(P().m(10, 54).c(28, 20, 70, 24, 86, 50).l(112, 32).l(108, 56).l(112, 80).l(86, 62).c(68, 86, 28, 84, 10, 54).z(), a, { d: 8 }); const s = P(); for (let x = 38; x < 80; x += 11) s.m(x, 38).q(x + 8, 53, x, 68); R.line(s, b, 2.6, { u: true }); dot(R, 26, 48, 6, C.bone, 1); R.fill(P().circ(25, 48, 3), C.ink); for (const x of [34, 66]) { dot(R, x, 86, 8, C.gun); dot(R, x, 86, 3, C.brass, 0); }
});
plate('dg_yoyo', 94, 3, (R, a, b, k, m) => {
  if (k === 1) { cord(R, [47, 60, 47, 97], C.wood, 7); for (const s of [-1, 1]) { R.line(P().m(47 + s * 30, 34).q(47 + s * 44, 42, 47 + s * 40, 56), C.kraft, 2.6, { u: true }); dot(R, 47 + s * 39, 59, 6, b); } box(R, 14, 8, 66, 54, a, 12, 6); R.part(P().ell(47, 35, 27, 24), C.paper, { d: 3 }); mark(R, m, 47, 35, 15, a); return; }
  if (k === 2) { R.part(P().m(20, 8).l(74, 8).q(78, 36, 56, 44).l(56, 80).q(56, 92, 74, 94).l(20, 94).q(38, 92, 38, 80).l(38, 44).q(16, 36, 20, 8).z(), a, { d: 7 }); R.fill(P().rect(38, 52, 18, 6).rect(38, 64, 18, 6), b); R.line(P().m(47, 46).q(92, 60, 80, 78), C.bone, 2, { u: true }); dot(R, 80, 80, 12, b, 5); return; }
  R.line(P().m(52, 20).q(60, 2, 84, 6), C.bone, 2.4, { u: true }); R.tube(P().ell(85, 8, 6, 5), C.bone, 2.4); R.part(P().ell(40, 58, 36, 38), shade(a, -.35), { d: 5 }); R.part(P().ell(50, 56, 36, 38), a, { d: 8 }); R.line(P().ell(50, 56, 27, 29), b, 3, { u: true }); mark(R, m || 'star', 50, 56, 16, b); glint(R, P().ell(36, 34, 9, 4, false, -.7), .5);
});
plate('dg_puppet', 92, 2, (R, a, b, k, m) => {
  if (k) { cord(R, [10, 6, 82, 14], C.wood, 6); cord(R, [60, 2, 34, 18], C.wood, 6); R.line(P().m(18, 8).l(14, 58).m(46, 12).l(46, 30).m(76, 14).l(78, 58), C.bone, 1.4); R.part(P().circ(46, 40, 13), IVORY, { d: 4 }); poly(R, [34, 32, 46, 18, 58, 32], b); poly(R, [34, 54, 58, 54, 62, 76, 30, 76], a, 4); cord(R, [34, 58, 14, 60], a, 7); cord(R, [58, 58, 78, 60], a, 7); cord(R, [38, 76, 32, 95], b, 7); cord(R, [54, 76, 60, 95], b, 7); R.fill(P().circ(41, 40, 2).circ(51, 40, 2), C.ink); return; }
  R.part(P().m(30, 46).l(6, 40).c(-2, 50, 4, 58, 12, 58).l(26, 62).l(20, 96).l(72, 96).l(66, 62).l(80, 58).c(90, 58, 94, 48, 86, 40).l(62, 46).z(), a, { d: 8 }); R.part(P().circ(28, 12, 9).circ(64, 12, 9), b, { d: 3 }); R.part(P().circ(46, 28, 23), b, { d: 7 }); R.part(P().ell(46, 36, 10, 8), IVORY, { d: 2 }); R.fill(P().circ(37, 25, 2.8).circ(55, 25, 2.8).ell(46, 33, 3.6, 2.4), C.ink); mark(R, m, 46, 72, 10, b); R.line(P().m(21, 90).l(71, 90), b, 3, { u: true });
});
// ---- kitchens
plate('dg_noren', 156, 3, (R, a, b, k, m) => {
  const n = [3, 4, 2][k], w = 140 / n; for (let i = 0; i < n; i++) { const x = 8 + i * w; R.part(P().m(x, 14).l(x + w - 3, 14).l(x + w - 4, 88).q(x + w / 2, 94 + (i % 2) * 4, x + 1, 88).z(), a, { d: 6 }); R.fill(P().rect(x + 1, k === 1 ? 72 : 80, w - 5, k === 1 ? 10 : 3), b, { a: .85 }); if (k !== 2) mark(R, [...(m || 'wave')].length === n && !EMBLEMS[m] ? [...m][i] : m, x + w / 2 - 1, 50, Math.min(17, w * .38), b); } if (k === 2) mark(R, m, 76, 48, 24, b); cord(R, [1, 11, 155, 11], C.wood, 7); for (const x of [18, 76, 136]) box(R, x, 7, 7, 13, b, 1, 1);
});
plate('dg_steam', 118, 2, (R, a, b, k) => {
  if (k) { R.part(P().rp([12, 34, 106, 34, 98, 94, 20, 94], 4), a, { d: 9 }); ribs(R, 28, 36, 6, 12.5, 56); R.line(P().m(13, 48).l(105, 48).m(18, 82).l(100, 82), C.brass, 4, { u: true }); R.part(P().ell(59, 32, 50, 12), shade(a, .12), { d: 4 }); box(R, 30, 14, 58, 12, b, 3); R.part(P(-.25, 90, 20).rr(74, 4, 40, 7, 3), C.kraft); return; }
  for (const y of [44, 68]) { box(R, 8, y, 102, 24, a, 4, 7); R.line(P().m(10, y + 6).l(108, y + 6).m(10, y + 18).l(108, y + 18), OUTLINE, 1.2, { a: .35 }); for (const x of [30, 82]) box(R, x, y, 5, 24, b, 1, 1); } R.part(P().m(4, 44).q(10, 20, 59, 18).q(108, 20, 114, 44).z(), shade(a, .1), { d: 5 }); const s = P(); for (let i = 0; i < 7; i++) s.m(59, 20).l(10 + i * 16.4, 43); R.line(s, OUTLINE, 1, { a: .3 }); R.tube(P().m(48, 20).q(59, 6, 70, 20), b, 5); R.line(P().m(28, 14).q(22, 8, 28, 2).m(92, 14).q(98, 8, 92, 2), C.bone, 1.8, { a: .6 });
});
plate('dg_mold', 126, 3, (R, a, b, k) => {
  box(R, 3, 18, 104, 66, a, 7, 9); R.part(P().rr(104, 40, 20, 20, 8), a, { d: 4 }); const h = shade(a, -.5), L = shade(a, -.72);
  if (k === 0) { R.part(P().m(14, 52).c(28, 24, 64, 24, 76, 48).l(96, 32).l(92, 52).l(96, 72).l(76, 58).c(62, 80, 28, 80, 14, 52).z(), h, { d: 4, inset: true }); const s = P(); for (let x = 42; x < 74; x += 9) s.m(x, 40).q(x + 7, 52, x, 64); R.line(s, L, 2); R.fill(P().circ(28, 48, 3.5), b); } else if (k === 1) { for (const [x, y, r] of [[34, 50, 20], [78, 50, 20]]) { R.fill(EMBLEMS[x < 50 ? 'flower' : 'maple'](at(x, y, r)), h); R.line(P().circ(x, y, r * 1.12), L, 1.5, { a: .6 }); dot(R, x, y, 4, b, 1); } } else { for (const x of [34, 78]) { R.part(P().m(x, 74).c(x - 30, 50, x - 18, 26, x, 28).c(x + 18, 26, x + 30, 50, x, 74).z(), h, { d: 3, inset: true }); const s = P(); for (let i = -2; i <= 2; i++) s.m(x, 72).l(x + i * 8, 32 + Math.abs(i) * 4); R.line(s, L, 1.8); dot(R, x, 72, 3, b, 1); } }
});
plate('dg_chop', 174, 3, (R, a, b, k, m) => {
  const stick = (y0, y1, c = a) => { R.tube(P().m(8, y0).l(166, y1), c, 6); R.tube(P().m(8, y0).l(52, y0 + (y1 - y0) * .28), b, 7); };
  if (k === 1) { R.part(P().rr(4, 50, 166, 32, 10), a, { d: 7 }); R.fill(P().rr(12, 56, 120, 20, 7), OUTLINE, { a: .6 }); cord(R, [20, 62, 128, 62], b, 5); cord(R, [20, 70, 128, 70], b, 5); R.part(P().rr(96, 20, 74, 26, 9), a, { d: 6 }); mark(R, m, 133, 33, 9, b); return; }
  if (k === 2) { for (let i = 0; i < 7; i++) cord(R, [6, 30 + i * 7, 168, 26 + i * 8], i % 2 ? a : shade(a, .15), 6); box(R, 62, 22, 34, 62, b, 3, 4); mark(R, m, 79, 53, 12, C.bone); return; }
  stick(34, 22); stick(52, 40); R.part(P().m(108, 74).q(130, 60, 152, 74).l(156, 88).l(104, 88).z(), C.bone, { d: 4 }); mark(R, m || 'wave', 130, 79, 6, b);
});
plate('dg_bento', 116, 3, (R, a, b, k, m) => {
  if (k === 1) { box(R, 4, 30, 108, 56, a, 15, 9); R.part(P().rr(2, 20, 112, 24, 13), shade(a, .12), { d: 5 }); box(R, 50, 36, 16, 16, C.steelD, 3, 2); mark(R, m, 58, 68, 10, b); cord(R, [20, 20, 96, 14], b, 5); return; }
  if (k === 2) { R.tube(P().m(22, 40).l(22, 8).l(94, 8).l(94, 40), a, 8); for (let i = 0; i < 3; i++) { box(R, 14, 30 + i * 21, 88, 20, i % 2 ? shade(a, .1) : a, 2, 5); R.line(P().m(18, 34 + i * 21).l(98, 34 + i * 21), b, 1.8, { u: true }); } mark(R, m, 58, 62, 9, b); box(R, 8, 91, 100, 6, a); return; }
  for (let i = 0; i < 2; i++) { box(R, 8, 42 + i * 26, 100, 25, a, 4, 7); R.line(P().m(10, 46 + i * 26).l(106, 46 + i * 26), b, 2.4, { u: true }); } box(R, 4, 28, 108, 15, a, 4, 5); mark(R, m || 'flower', 58, 68, 13, b); R.tube(P().m(28, 28).l(28, 94), b, 4); R.part(P().m(28, 30).q(12, 8, 8, 22).q(14, 30, 28, 30).q(44, 8, 48, 22).q(42, 30, 28, 30).z(), b, { d: 3 });
});
plate('dg_tokkuri', 106, 3, (R, a, b, k, m) => {
  if (k === 1) { turned(R, 48, [[4, 9], [12, 7], [22, 10], [34, 34], [70, 38], [94, 30]], a, 6, 10); cord(R, [40, 16, 56, 16], C.kraft, 5); R.tube(P().m(56, 16).c(94, 14, 98, 44, 82, 48), C.kraft, 4); mark(R, m, 46, 62, 17, b); return; }
  if (k === 2) { turned(R, 48, [[30, 16], [40, 30], [72, 32], [94, 24]], a, 4, 8); R.tube(P().m(74, 52).q(92, 46, 98, 30), a, 8); R.tube(P().m(20, 44).c(-4, 40, -2, 78, 22, 74), a, 6); box(R, 30, 20, 36, 11, b, 4); dot(R, 48, 17, 6, b); mark(R, m, 48, 62, 12, b); return; }
  turned(R, 34, [[4, 13], [8, 13], [22, 7], [36, 12], [58, 26], [84, 26], [95, 20]], a, 5, 9); mark(R, m, 34, 66, 13, b); R.line(P().m(20, 44).q(34, 50, 48, 44), b, 2, { u: true }); R.part(P().m(66, 66).l(102, 66).q(100, 92, 90, 93).l(78, 93).q(68, 92, 66, 66).z(), a, { d: 5 }); R.part(P().ell(84, 66, 18, 5), shade(a, -.4)); R.line(P().m(68, 76).l(100, 76), b, 2, { u: true });
});
plate('dg_menu', 92, 3, (R, a, b, k, m) => {
  if (k === 1) { cord(R, [28, 20, 12, 97], C.wood, 6); cord(R, [64, 20, 80, 97], C.wood, 6); poly(R, [16, 8, 76, 8, 84, 84, 8, 84], a, 3, 5); poly(R, [22, 15, 70, 15, 77, 77, 15, 77], '#2c3a36', 1, 3); mark(R, m, 46, 29, 9, b); const s = P(); for (let i = 0; i < 4; i++) s.m(23, 46 + i * 9).l(52, 46 + i * 9).m(60, 46 + i * 9).l(70, 46 + i * 9); R.line(s, C.bone, 2, { a: .75 }); return; }
  if (k === 2) { cord(R, [2, 10, 90, 10], C.wood, 6); for (let i = 0; i < 4; i++) { const h = [70, 58, 78, 64][i]; R.line(P().m(13 + i * 22, 10).l(13 + i * 22, 22), C.kraft, 2, { u: true }); box(R, 4 + i * 22, 20, 18, h, i % 2 ? shade(a, .14) : a, 2, 4); R.line(P().m(13 + i * 22, 28).l(13 + i * 22, h + 8), b, 4, { u: true, dash: [6, 4], a: .85 }); } return; }
  R.line(P().pl([20, 20, 46, 3, 72, 20]), C.kraft, 3, { u: true }); box(R, 6, 18, 80, 76, a, 4, 7); box(R, 13, 25, 66, 62, C.paper, 1, 2); mark(R, m, 46, 40, 11, b); const s = P(); for (let i = 0; i < 5; i++) s.m(22 + i * 12, 56).l(22 + i * 12, 80 - (i % 2) * 7); R.line(s, C.ink, 3, { u: true, a: .7 });
});
plate('dg_mortar', 118, 2, (R, a, b, k) => {
  R.tube(P().m(58, 46).l(100, 6), k ? C.steel : C.wood, 11); if (!k) dot(R, 101, 7, 8, C.wood);
  R.part(P().m(6, 40).l(106, 40).c(104, 74, 84, 84, 76, 90).l(36, 90).c(28, 84, 8, 74, 6, 40).z(), a, { d: 9 }); R.part(P().ell(56, 40, 50, 13), shade(a, -.35), { d: 4 }); const s = P(); for (let i = 0; i < 12; i++) { const t = i * TAU / 12; s.m(56 + Math.cos(t) * 12, 42 + Math.sin(t) * 3).l(56 + Math.cos(t) * 46, 40 + Math.sin(t) * 11); } R.line(s, b, 1.4, { a: .7 }); R.tube(P().m(58, 46).l(70, 34), k ? C.steel : C.wood, 11); R.line(P().m(12, 58).q(56, 72, 100, 58), b, 5, { u: true, a: .8 }); box(R, 32, 88, 48, 7, k ? a : b);
});
plate('dg_siphon', 76, 2, (R, a, b, k) => {
  if (k) { R.part(P().m(10, 26).l(66, 26).l(46, 56).l(30, 56).z(), a, { d: 5 }); R.part(P().ell(38, 26, 28, 7), C.paper, { d: 2 }); glass(R, P().rp(lathe(38, [[56, 12], [64, 14], [82, 26], [96, 26]]), 3), 18, 74, 4, 16); R.fill(P().rp(lathe(38, [[80, 23], [94, 24]]), 3), '#4a2e20'); R.tube(P().m(64, 78).q(76, 80, 70, 92), b, 4); R.line(P().m(28, 16).q(22, 9, 28, 2).m(44, 16).q(50, 9, 44, 2), C.bone, 2, { a: .6 }); return; }
  box(R, 10, 88, 58, 9, a); cord(R, [64, 90, 64, 20], C.steelD, 5); cord(R, [64, 42, 40, 42], C.steelD, 5); glass(R, P().rp(lathe(36, [[4, 15], [34, 17], [42, 6], [48, 5]]), 3), 24, 9, 4, 22); R.fill(P().rect(20.5, 20, 31, 15), '#5a3926', { a: .9 }); box(R, 20, 1, 32, 6, b); glass(R, P().circ(36, 62, 17), 25, 54, 4, 14); R.fill(P().m(20, 66).l(52, 66).e(36, 62, 16, 16, .25, Math.PI - .25).z(), '#5a3926'); R.fill(P().m(36, 78).q(42, 86, 36, 88).q(30, 86, 36, 78).z(), FIRE);
});
// ---- music
plate('dg_harmonica', 156, 2, (R, a, b, k, m) => {
  if (k) { R.part(P().rr(4, 34, 148, 46, 10), b, { d: 7 }); R.part(P().rr(10, 22, 136, 30, 8), a, { d: 6 }); mark(R, m, 78, 37, 9, C.bone); const s = P(); for (let x = 16; x < 142; x += 10.4) s.rect(x, 58, 6, 9).rect(x, 69, 6, 7); R.fill(s, OUTLINE, { a: .8 }); return; }
  box(R, 6, 42, 144, 24, b, 2, 4); const s = P(); for (let x = 13; x < 142; x += 10.2) s.rect(x, 47, 7, 14); R.fill(s, OUTLINE, { a: .85 }); R.part(P().m(4, 44).q(78, 16, 152, 44).z(), a, { d: 6 }); R.part(P().m(4, 64).q(78, 92, 152, 64).z(), a, { d: 6 }); mark(R, m, 78, 36, 8, C.ink, { a: .6 }); screw(R, 14, 42, 3); screw(R, 142, 42, 3);
});
plate('dg_metro', 76, 2, (R, a, b, k) => {
  if (k) { box(R, 8, 22, 60, 72, a, 9, 8); dot(R, 38, 54, 22, C.paper, 3); const s = P(); for (let i = 0; i < 12; i++) { const t = i * TAU / 12; s.m(38 + Math.cos(t) * 20, 54 + Math.sin(t) * 20).l(38 + Math.cos(t) * 16, 54 + Math.sin(t) * 16); } R.line(s, C.ink, 1.3, { a: .7 }); R.line(P().m(38, 54).l(50, 42), b, 3, { u: true }); R.tube(P().ell(38, 12, 9, 8), C.steel, 4); box(R, 26, 82, 24, 6, b, 2, 1); return; }
  poly(R, [26, 6, 50, 6, 68, 90, 8, 90], a, 4, 8); poly(R, [31, 15, 45, 15, 54, 66, 22, 66], C.paper, 2, 3); const s = P(); for (let y = 20; y < 64; y += 6) s.m(34, y).l(42, y); R.line(s, C.ink, 1.2, { a: .6 }); R.tube(P().m(38, 70).l(56, 10), C.steel, 3); R.part(P(.29, 50, 30).rp([44, 24, 56, 24, 54, 36, 46, 36], 2), b, { d: 2 }); box(R, 4, 88, 68, 8, shade(a, -.2)); dot(R, 38, 78, 4, C.brass, 1);
});
plate('dg_cymbal', 116, 2, (R, a, b, k, m) => {
  if (k) { cord(R, [14, 96, 14, 8], C.wood, 7); cord(R, [102, 96, 102, 8], C.wood, 7); cord(R, [6, 10, 110, 10], C.wood, 8); R.line(P().m(40, 12).l(36, 28).m(76, 12).l(80, 28), b, 3, { u: true }); dot(R, 58, 54, 34, a, 8); R.line(P().circ(58, 54, 26), OUTLINE, 1.5, { a: .4 }); dot(R, 58, 54, 11, shade(a, .15), 3); mark(R, m, 58, 54, 7, b); return; }
  for (const [x, t] of [[36, -.35], [78, .3]]) { R.part(P().ell(x, 52, 26, 42, false, t), a, { d: 7 }); R.line(P().ell(x, 52, 19, 32, false, t).ell(x, 52, 13, 22, false, t), OUTLINE, 1.2, { a: .35 }); dot(R, x, 52, 8, shade(a, .15), 3); R.part(P().rr(x - 5, 46, 10, 26, 4), b, { d: 2 }); }
});
plate('dg_shami', 250, 2, (R, a, b, k, m) => {
  if (k) { R.part(P().m(6, 50).c(14, 10, 70, 14, 104, 42).l(104, 58).c(70, 86, 14, 90, 6, 50).z(), a, { d: 9 }); box(R, 100, 42, 96, 16, C.wood, 3, 5); R.tube(P().m(194, 50).l(216, 50).l(232, 18), C.wood, 10); for (const x of [202, 214]) cord(R, [x, 34, x, 66], b, 5); R.line(P().m(36, 45).l(206, 45).m(36, 50).l(206, 50).m(36, 55).l(206, 55), C.bone, 1); R.fill(P().ell(72, 36, 6, 2.4).ell(72, 64, 6, 2.4), OUTLINE); mark(R, m, 34, 50, 9, b); ribs(R, 112, 42, 4, 16, 16, C.bone); return; }
  box(R, 10, 20, 62, 62, a, 10, 7); box(R, 17, 27, 48, 48, IVORY, 6, 3); box(R, 70, 45, 140, 12, C.wood, 3, 4); R.part(P().rp([206, 43, 232, 36, 244, 24, 246, 36, 234, 62, 206, 59], 3), C.wood, { d: 4 }); for (const [x, y] of [[212, 30], [222, 72], [230, 26]]) cord(R, [x, y, 220, 50], b, 5); R.line(P().m(26, 48).l(216, 48).m(26, 51).l(216, 51).m(26, 54).l(216, 54), C.paper, 1); R.part(P().m(96, 64).l(128, 70).l(146, 92).l(104, 88).z(), C.bone, { d: 3 }); mark(R, m, 42, 64, 8, b);
});
plate('dg_mic', 76, 3, (R, a, b, k) => {
  if (k === 1) { R.part(P(.6, 38, 50).rp([28, 36, 48, 36, 44, 104, 32, 104], 4), a, { d: 5 }); R.part(P(.6, 38, 50).circ(38, 20, 18), C.steel, { d: 6 }); const s = P(.6, 38, 50); for (let i = -2; i <= 2; i++) s.m(38 + i * 6, 4).l(38 + i * 6, 36).m(22, 20 + i * 6).l(54, 20 + i * 6); R.line(s, OUTLINE, 1.1, { a: .5, clip: P(.6, 38, 50).circ(38, 20, 17) }); R.part(P(.6, 38, 50).rr(24, 32, 28, 7, 2), b, { d: 2 }); return; }
  if (k === 2) { R.tube(P().circ(38, 34, 30), a, 6); for (let i = 0; i < 4; i++) { const t = i * TAU / 4 + .78; R.line(P().m(38 + Math.cos(t) * 28, 34 + Math.sin(t) * 28).l(38 + Math.cos(t) * 14, 34 + Math.sin(t) * 14), C.steel, 2, { u: true }); } dot(R, 38, 34, 15, b, 5); ribs(R, 30, 24, 5, 4, 20); R.tube(P().m(38, 66).l(38, 88), C.steel, 6); turned(R, 38, [[86, 16], [96, 24]], a); return; }
  box(R, 17, 4, 42, 52, a, 16, 7); const s = P(); for (let y = 14; y < 50; y += 7) s.m(20, y).l(56, y); R.line(s, OUTLINE, 2, { a: .55 }); R.fill(P().rect(17, 27, 42, 6), b); R.tube(P().m(10, 32).c(10, 66, 66, 66, 66, 32), C.steel, 4); R.tube(P().m(38, 58).l(38, 86), C.steel, 6); turned(R, 38, [[84, 14], [95, 26]], b);
});
plate('dg_furin', 66, 4, (R, a, b, k, m) => {
  cord(R, [33, 2, 33, 14], C.kraft, 2.4); const s = [P().m(8, 52).c(0, 6, 66, 6, 58, 52).z(), P().rp([24, 12, 42, 12, 56, 50, 10, 50], 5), P().m(12, 52).l(16, 24).q(33, 2, 50, 24).l(54, 52).z(), P().circ(33, 34, 21)][k];
  if (k === 1 || k === 2) R.part(s, a, { d: 7 }); else glass(R, s, 15, 22, 4, 18, a); R.part(P().ell(33, k === 3 ? 53 : 51, k === 3 ? 11 : 23, 4), shade(a, -.4), { d: 1 }); mark(R, m || 'fish', 34, 33, 10, b); if (k === 2) R.line(P().m(14, 42).l(52, 42), b, 2.4, { u: true }); cord(R, [33, 48, 33, 66], C.kraft, 2); R.part(P(k % 2 ? .12 : -.12, 33, 70).rect(26, 65, 15, 31), C.paper, { d: 2 }); R.fill(P(k % 2 ? .12 : -.12, 33, 70).rect(26, 86, 15, 5), b); dot(R, 33, 57, 4, C.brass, 1);
});
plate('dg_stand', 100, 2, (R, a, b, k, m) => {
  if (k) { R.part(P().rp([8, 24, 48, 30, 48, 90, 8, 84], 2), C.paper, { d: 4 }); R.part(P().rp([48, 30, 90, 24, 90, 84, 48, 90], 2), IVORY, { d: 4 }); const s = P(); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { s.m(14, 38 + i * 15 + j * 2.6).l(43, 42 + i * 15 + j * 2.6); s.m(53, 42 + i * 15 + j * 2.6).l(84, 38 + i * 15 + j * 2.6); } R.line(s, C.ink, .9, { a: .55 }); R.fill(P().ell(24, 44, 3, 2).ell(36, 56, 3, 2).ell(62, 50, 3, 2).ell(76, 64, 3, 2), b); R.tube(P().m(14, 94).l(96, 12), C.bone, 3.6); R.tube(P().m(8, 99).l(26, 82), a, 9); return; }
  for (const x of [22, 50, 78]) cord(R, [50, 66, x, 97], C.steelD, 5); R.tube(P().m(50, 48).l(50, 72), C.steel, 6); poly(R, [6, 10, 94, 10, 86, 54, 14, 54], a, 3, 6); R.part(P(-.04, 50, 30).rect(24, 14, 50, 34), C.paper, { d: 2 }); lines(R, 29, 21, 40, 4, 6); mark(R, m || 'note', 62, 32, 8, b); box(R, 10, 52, 80, 6, b);
});
plate('dg_xylo', 146, 2, (R, a, b, k) => {
  poly(R, [8, 34, 138, 20, 138, 28, 8, 46], C.wood, 2, 2); poly(R, [8, 66, 138, 74, 138, 84, 8, 80], C.wood, 2, 2); const c = [a, b, C.amber, C.goldL, C.olive, C.teal, C.blue, '#6b5a86'];
  for (let i = 0; i < 8; i++) { const h = 74 - i * 6.4, x = 12 + i * 16; box(R, x, 54 - h / 2, 12, h, k ? (i % 2 ? shade(a, .12) : a) : c[i], 3, 3); R.fill(P().circ(x + 6, 54 - h / 2 + 7, 1.8).circ(x + 6, 54 + h / 2 - 7, 1.8), OUTLINE); } cord(R, [60, 96, 124, 62], C.kraft, 4); dot(R, 126, 60, 8, b, 3);
});
plate('dg_ocarina', 118, 3, (R, a, b, k, m) => {
  const s = k === 1 ? P().m(10, 50).c(20, 14, 88, 16, 110, 50).c(90, 84, 22, 86, 10, 50).z() : k === 2 ? P().m(18, 46).c(18, 18, 52, 14, 70, 34).q(92, 20, 112, 34).q(96, 46, 92, 62).c(76, 90, 22, 84, 18, 46).z() : P().m(8, 62).c(6, 40, 46, 24, 104, 34).c(118, 40, 112, 56, 96, 62).c(66, 84, 14, 88, 8, 62).z();
  if (k !== 2) R.part(k ? P().rp([44, 10, 62, 10, 66, 30, 42, 30], 4) : P().rp([46, 10, 64, 14, 70, 36, 48, 38], 4), a, { d: 4 }); R.part(s, a, { d: 9 }); const h = P(); for (const [x, y] of [[32, 54], [46, 48], [62, 46], [78, 48], [38, 66], [56, 64]]) h.circ(x, y, 3.6); R.fill(h, OUTLINE, { a: .85 }); if (k === 2) { dot(R, 30, 38, 3.4, C.ink, 0); poly(R, [20, 40, 4, 46, 20, 52], C.goldL, 1, 1); } else mark(R, m, 92, 50, 7, b); R.line(k ? P().m(18, 62).q(58, 84, 100, 62) : P().m(16, 74).q(56, 82, 92, 60), b, 2.4, { u: true }); cord(R, [k === 2 ? 108 : 104, k === 2 ? 36 : 44, 114, 64, 104, 84], C.kraft, 2.4);
});
// ---- the five shores
plate('dg_lever', 94, 3, (R, a, b, k, m) => {
  if (k === 1) { cord(R, [47, 2, 47, 20], C.rubber, 7); box(R, 24, 18, 46, 76, a, 8, 8); for (const [y, c] of [[34, C.medred], [52, C.goldL], [70, '#5f9a6b']]) { dot(R, 47, y, 8.5, C.gunD, 1); dot(R, 47, y, 6, c, 2); } mark(R, m, 47, 86, 5, b); return; }
  if (k === 2) { box(R, 8, 10, 78, 84, a, 4, 8); for (let i = 0; i < 3; i++) { box(R, 18 + i * 22, 20, 14, 30, OUTLINE, 2, 1); R.tube(P().m(25 + i * 22, 36).l(25 + i * 22, i === 1 ? 46 : 24), C.steel, 5); dot(R, 25 + i * 22, i === 1 ? 46 : 23, 5, b, 1); } box(R, 18, 62, 58, 20, C.paper, 1, 2); lines(R, 23, 68, 46, 2, 7); return; }
  box(R, 10, 56, 74, 38, a, 4, 8); R.part(P().m(14, 58).e(47, 58, 33, 30, Math.PI, 0).z(), shade(a, -.15), { d: 5 }); slit(R, 44, 32, 6, 28); R.tube(P().m(47, 52).l(68, 16), C.steel, 7); dot(R, 69, 13, 10, b, 4); mark(R, m, 47, 77, 9, C.bone); for (const x of [18, 76]) screw(R, x, 88, 3);
});
plate('dg_hook', 126, 2, (R, a, b, k, m) => {
  if (k) { box(R, 34, 4, 58, 42, a, 7, 9); for (const x of [47, 79]) { dot(R, x, 24, 13, shade(a, -.3), 3); dot(R, x, 24, 4, C.steel, 1); } R.fill(P().poly([34, 38, 42, 30, 52, 30, 44, 38]).poly([56, 38, 64, 30, 74, 30, 66, 38]).poly([78, 38, 86, 30, 92, 30, 92, 38]), b); R.tube(P().m(63, 46).l(63, 56).c(84, 58, 86, 92, 62, 92).c(46, 92, 42, 80, 44, 72), C.steelD, 10); cord(R, [50, 62, 58, 78], C.steel, 3.4); return; }
  R.tube(P().m(36, 50).l(70, 50).c(110, 50, 122, 84, 88, 90).c(74, 91, 68, 82, 66, 76), C.steel, 9); poly(R, [72, 80, 60, 62, 76, 72], C.steelL, 1, 1); box(R, 20, 14, 20, 74, a, 9, 7); R.fill(P().rect(20, 28, 20, 5).rect(20, 70, 20, 5), b); mark(R, m, 30, 51, 7, b);
});
plate('dg_hat', 126, 4, (R, a, b, k, m) => {
  if (k === 2) { R.part(P().m(30, 8).q(62, -4, 96, 8).l(104, 56).q(90, 92, 63, 97).q(36, 92, 22, 56).z(), a, { d: 9 }); box(R, 36, 26, 54, 26, C.gunD, 4, 4); R.fill(P().rr(41, 31, 44, 16, 2), '#3f6a55'); glint(R, P().poly([46, 32, 56, 32, 48, 46, 43, 46]), .4); R.tube(P().m(24, 24).q(10, 10, 20, 2), b, 5); mark(R, m, 63, 72, 10, b); return; }
  if (k === 3) { R.part(P().m(16, 44).c(6, 20, 40, 12, 63, 12).c(90, 12, 120, 20, 110, 44).l(98, 58).l(28, 58).z(), a, { d: 8 }); box(R, 28, 54, 70, 16, b, 2, 4); R.part(P().m(26, 68).q(63, 78, 100, 68).q(96, 92, 63, 92).q(30, 92, 26, 68).z(), C.gunD, { d: 5 }); mark(R, m, 63, 42, 11, C.goldL); dot(R, 30, 62, 3.5, C.brass, 1); dot(R, 96, 62, 3.5, C.brass, 1); return; }
  R.part(P().m(14, 66).c(10, 20, 40, 10, 62, 10).c(88, 10, 114, 22, 110, 66).z(), a, { d: 9 }); R.part(P().m(50, 12).q(62, 6, 74, 12).l(76, 64).l(48, 64).z(), shade(a, .1), { d: 3 }); R.part(P().m(6, 64).q(62, 54, 120, 66).q(118, 78, 62, 76).q(8, 78, 6, 64).z(), a, { d: 4 }); R.fill(P().m(14, 56).q(62, 46, 110, 56).l(110, 62).q(62, 52, 14, 62).z(), b); if (k) { box(R, 46, 22, 32, 16, C.gun, 5, 4); lens(R, 62, 30, 11, C.goldL); } else mark(R, m, 62, 34, 12, b); cord(R, [26, 76, 44, 95, 78, 95, 98, 76], C.kraft, 3);
});
plate('dg_clockin', 94, 2, (R, a, b, k, m) => {
  if (k) { box(R, 4, 6, 86, 88, a, 3, 7); for (let i = 0; i < 6; i++) { const x = 11 + (i % 3) * 25, y = 14 + (i > 2 ? 40 : 0); box(R, x, y, 21, 24, i % 4 === 1 ? b : C.paper, 1, 2); lines(R, x + 4, y + 7, 13, 3, 5, C.ink, .55); box(R, x - 2, y + 18, 25, 12, shade(a, -.15), 1, 2); } return; }
  box(R, 8, 4, 78, 90, a, 7, 9); dot(R, 47, 34, 24, C.brass, 3); dot(R, 47, 34, 20, C.paper, 2); const s = P(); for (let i = 0; i < 12; i++) { const t = i * TAU / 12; s.m(47 + Math.cos(t) * 18, 34 + Math.sin(t) * 18).l(47 + Math.cos(t) * 14, 34 + Math.sin(t) * 14); } R.line(s, C.ink, 1.5, { a: .7 }); R.line(P().pl([47, 20, 47, 34, 57, 40]), C.ink, 2.6, { u: true }); slit(R, 24, 66, 46, 7); R.part(P().rect(31, 70, 32, 22), C.paper, { d: 2 }); lines(R, 36, 77, 22, 3, 5); R.fill(P().rect(31, 70, 32, 3), b); mark(R, m, 17, 84, 5, b);
});
plate('dg_rivet', 160, 2, (R, a, b, k, m) => {
  if (k) { R.tube(P().m(6, 24).l(96, 48), a, 8); R.tube(P().m(6, 78).l(96, 52), a, 8); dot(R, 98, 50, 9, C.steel, 3); R.tube(P().m(100, 50).q(122, 28, 150, 44), a, 8); R.tube(P().m(100, 50).q(122, 74, 150, 58), a, 8); dot(R, 148, 51, 9, FIRE, 3); R.glow(148, 51, 24, FIRE, .5); R.tube(P().m(6, 24).l(34, 32), b, 11); R.tube(P().m(6, 78).l(34, 70), b, 11); return; }
  box(R, 34, 22, 84, 32, a, 9, 8); box(R, 114, 28, 24, 20, C.steel, 2, 4); box(R, 136, 33, 20, 10, C.gunD, 2, 2); R.part(P().rp([14, 26, 42, 24, 38, 58, 28, 94, 6, 88, 16, 56], 6), b, { d: 6 }); R.tube(P().m(46, 54).q(54, 72, 36, 74), C.gun, 4); cord(R, [14, 90, 6, 98], C.rubber, 8); ribs(R, 58, 26, 5, 9, 24); mark(R, m, 106, 38, 8, b);
});
plate('dg_sample', 116, 3, (R, a, b, k, m) => {
  const phial = (x, y, w, h, c) => { box(R, x + w * .3, y - 9, w * .4, 11, C.wood, 2, 1); glass(R, P().rr(x, y, w, h, 4), x + 2.5, y + 5, 2.4, h * .6); R.fill(P().rr(x + 1, y + h * .4, w - 2, h * .58, 3), c, { a: .88 }); R.fill(P().rect(x + 1, y + h * .55, w - 2, h * .18), C.paper); };
  if (k === 1) { glass(R, P().rp(lathe(58, [[10, 10], [34, 10], [84, 44], [94, 40]]), 4), 36, 56, 5, 26); R.fill(P().rp(lathe(58, [[62, 29], [84, 42], [92, 39]]), 3), a, { a: .9 }); box(R, 44, 2, 28, 10, b, 3); box(R, 44, 64, 28, 18, C.paper, 1, 1); mark(R, m, 58, 73, 7, C.ink); return; }
  if (k === 2) { for (let i = 0; i < 4; i++) phial(13 + i * 24, 20 + (i % 2) * 4, 18, 50, [a, b, C.amber, C.ink][i]); box(R, 4, 52, 108, 42, C.wood, 3, 7); mark(R, m, 58, 73, 11, C.kraft); R.tube(P().m(44, 62).l(72, 62), OUTLINE, 3); return; }
  for (let i = 0; i < 4; i++) phial(12 + i * 24, 18, 20, 66, [a, b, '#3a2c22', C.amber][i]); box(R, 4, 44, 108, 8, C.steel, 2, 2); box(R, 4, 84, 108, 10, C.gun, 2, 3);
});
plate('dg_coral', 114, 4, (R, a, b, k) => {
  if (k === 1) { R.part(P().m(57, 92).c(10, 80, -4, 44, 18, 22).q(36, 4, 57, 10).q(80, 4, 96, 22).c(118, 44, 104, 80, 57, 92).z(), a, { d: 9 }); const s = P(); for (let i = -4; i <= 4; i++) s.m(57, 90).q(57 + i * 11, 60, 57 + i * 10.5, 16 + Math.abs(i) * 4); R.line(s, shade(a, -.4), 2, { a: .7 }); R.line(P().m(14, 42).q(57, 22, 100, 42).m(20, 58).q(57, 40, 94, 58), b, 2.6, { u: true, a: .8 }); box(R, 44, 86, 26, 9, a, 3); return; }
  if (k === 2) { dot(R, 57, 52, 40, a, 9); const s = P(); for (let i = 0; i < 5; i++) { const t = i * TAU / 5 - 1.57; for (let j = 1; j < 7; j++) s.circ(57 + Math.cos(t) * (6 + j * 5), 48 + Math.sin(t) * (6 + j * 5), 1.9); } R.fill(s, b); dot(R, 57, 48, 5, b, 1); R.line(P().circ(57, 52, 34), shade(a, -.4), 1.4, { a: .5, dash: [2, 3] }); return; }
  if (k === 3) { R.part(P().m(4, 70).c(24, 50, 40, 60, 54, 46).c(64, 30, 74, 34, 84, 12).c(92, 8, 94, 16, 88, 30).c(100, 30, 108, 24, 112, 32).c(104, 46, 84, 44, 78, 56).c(92, 62, 104, 60, 108, 70).c(84, 78, 60, 72, 44, 80).c(28, 90, 8, 84, 4, 70).z(), a, { d: 8 }); R.line(P().m(14, 72).q(36, 62, 58, 56).m(24, 78).q(50, 68, 68, 60).m(68, 46).q(80, 36, 86, 18), shade(a, -.45), 1.5, { a: .7 }); R.fill(P().ell(56, 63, 5, 3), OUTLINE, { a: .7 }); R.fill(P().ell(22, 76, 7, 3).ell(74, 56, 5, 2.4), b, { a: .85 }); return; }
  poly(R, [18, 96, 26, 84, 88, 84, 98, 96], C.slate, 4); const br = [[57, 88, 57, 50, 11], [57, 62, 30, 40, 9], [57, 54, 82, 32, 9], [30, 42, 14, 20, 7], [32, 42, 36, 12, 7], [57, 52, 58, 10, 8], [82, 34, 74, 12, 6], [82, 34, 102, 16, 7], [82, 36, 100, 48, 6], [30, 44, 10, 52, 6]]; const thin = P(), tips = P(); for (const [x, y, u, v, w] of br) if (w > 8) R.tube(P().m(x, y).l(u, v), a, w); else { thin.m(x, y).l(u, v); tips.circ(u, v, 3); } R.tube(thin, a, 7); R.fill(tips, b);
});
plate('dg_seaglass', 104, 3, (R, a, b, k) => {
  const f = (p, c, d = 7) => { const s = R.part(P().rp(p, 9), c, { d, alpha: .9 }); R.fill(P().ell(p[0] + 12, p[1] + 11, 8, 3.4, false, -.5), C.bone, { a: .55, clip: s }); };
  if (k === 1) { cord(R, [30, 4, 50, 40, 74, 4], C.kraft, 3); f([28, 38, 74, 32, 84, 66, 52, 95, 22, 72], a, 9); R.line(P().circ(51, 42, 6), C.brass, 3, { u: true }); return; }
  if (k === 2) { dot(R, 52, 52, 41, a, 10); R.fill(P().ell(38, 32, 14, 7, false, -.6), C.bone, { a: .6 }); const s = P(); s.m(14, 40).q(52, 62, 90, 40).m(14, 66).q(52, 84, 90, 66).m(34, 14).q(26, 52, 36, 90).m(70, 14).q(78, 52, 68, 90); R.line(s, b, 3, { u: true }); dot(R, 52, 11, 6, b); return; }
  f([8, 46, 40, 30, 54, 54, 34, 84, 10, 74], a); f([48, 14, 80, 8, 96, 34, 70, 46], b); f([54, 58, 88, 54, 98, 78, 74, 94, 56, 82], C.amber);
});
plate('dg_jar', 74, 4, (R, a, b, k, m) => {
  const g = P().rp(lathe(37, [[14, 22], [20, 22], [28, 31], [92, 31], [96, 28]]), 5);
  if (k === 1) { R.fill(P().rect(8, 74, 58, 20), C.tan); R.part(P().m(22, 74).c(14, 58, 30, 46, 40, 52).c(56, 50, 58, 68, 48, 76).z(), b, { d: 4 }); R.fill(P().ell(36, 64, 5, 7, false, .5), shade(b, -.4)); } else if (k === 2) { R.tube(P().m(36, 90).q(30, 60, 40, 38), C.olive, 3.4); for (const [x, y, t] of [[24, 62, .6], [48, 54, -.6], [28, 46, .7], [48, 40, -.5]]) R.part(P().ell(x, y, 10, 4.6, false, t), b, { d: 2 }); R.fill(P().rect(8, 86, 58, 8), C.wood); } else if (k === 3) { R.fill(P().rp(lathe(37, [[44, 30], [94, 29]]), 4), b, { a: .85 }); for (const [x, y] of [[26, 60], [44, 54], [50, 76], [30, 80]]) dot(R, x, y, 6, shade(b, .25), 2); } else { R.fill(P().rect(7, 40, 60, 54), b, { a: .4 }); R.part(P().m(20, 62).c(28, 44, 48, 46, 50, 60).l(60, 52).l(58, 72).l(50, 66).c(44, 78, 26, 78, 20, 62).z(), C.bone, { d: 3 }); R.fill(P().circ(28, 60, 2), C.ink); }
  glass(R, g, 12, 34, 4, 44, GLASS, .3); box(R, 13, 4, 48, 13, a, 3, 4); if (k !== 1) { box(R, 22, 76, 30, 14, C.paper, 1, 1); mark(R, m, 37, 83, 5.5, C.ink); }
});
plate('dg_ward', 96, 3, (R, a, b, k, m) => {
  if (k === 1) { box(R, 14, 10, 68, 84, C.wood, 4, 6); box(R, 20, 20, 56, 68, C.paper, 1, 2); box(R, 34, 4, 28, 14, C.steel, 4, 4); R.line(P().pl([24, 64, 34, 52, 42, 60, 52, 40, 60, 54, 72, 46]), b, 2.6, { u: true }); R.fill(P().rect(24, 25, 48, 7), a); lines(R, 25, 72, 44, 3, 5); return; }
  if (k === 2) { R.tube(P().circ(28, 28, 18), C.steel, 5); R.part(P(.5, 30, 46).rr(22, 42, 15, 48, 4), C.brass, { d: 3 }); R.part(P(-.35, 46, 46).rr(44, 36, 34, 54, 8), a, { d: 6 }); mark(R, m || '三', 70, 62, 12, b); return; }
  box(R, 6, 16, 84, 68, a, k ? 20 : 6, 8); R.line(P().rr(13, 23, 70, 54, 4), b, 2.4, { u: true }); mark(R, m || '三', 48, 51, 18, b); for (const x of [14, 82]) screw(R, x, 24, 3.4, C.brass); cord(R, [22, 17, 48, 2, 74, 17], C.steel, 3);
});
plate('dg_cert', 118, 3, (R, a, b, k, m) => {
  if (k === 1) { R.part(P(.06, 60, 50).rr(20, 10, 76, 80, 5), shade(a, -.2), { d: 4 }); box(R, 14, 8, 76, 82, a, 5, 7); R.line(P().rr(21, 15, 62, 68, 3), b, 1.8, { u: true }); mark(R, m || 'anchor', 52, 42, 17, b); R.fill(P().rect(32, 68, 40, 4).rect(38, 76, 28, 3), b); R.part(P().poly([84, 6, 92, 6, 92, 36, 88, 30, 84, 36]), C.medred, { d: 1 }); return; }
  if (k === 2) { for (let i = 0; i < 3; i++) { const T = P(-.16 + i * .16, 59, 96); R.part(T.rr(30, 14, 58, 76, 3), [shade(a, -.15), b, a][i], { d: 3 }); } R.fill(P(.16, 59, 96).rect(30, 24, 58, 9), b); R.line(P(.16, 59, 96).m(38, 46).l(80, 46).m(38, 56).l(80, 56).m(38, 66).l(66, 66), C.ink, 1.4, { a: .6 }); mark(R, m, 76, 70, 8, b, { rot: .16 }); return; }
  box(R, 5, 12, 108, 76, C.paper, 2, 5); R.line(P().rect(11, 18, 96, 64), a, 2.4, { u: true }); R.fill(P().rect(34, 25, 50, 7), a); lines(R, 20, 41, 78, 4, 8); R.fill(P().circ(88, 68, 14), b, { a: .9 }); R.line(P().circ(88, 68, 10.5), C.paper, 1.3); mark(R, m, 88, 68, 7, C.paper); R.fill(P().poly([5, 12, 20, 12, 5, 27]), a);
});
// ---- the five stories of the morning
plate('dg_x_log', 150, 1, (R, a, b) => {
  R.glow(75, 40, 70, FIRE, .5); R.part(P().rp([4, 26, 146, 26, 150, 92, 0, 92], 4), a, { d: 6 });
  R.part(P().m(75, 30).q(40, 12, 9, 22).l(5, 84).q(42, 74, 75, 88).z(), C.paper, { d: 4 }); R.part(P().m(75, 30).q(110, 12, 141, 22).l(145, 84).q(108, 74, 75, 88).z(), IVORY, { d: 4 });
  for (let i = 0; i < 5; i++) { R.line(P().m(15, 32 + i * 10).q(44, 25 + i * 10, 68, 37 + i * 10), C.ink, 1.3, { a: .55 }); if (i < 2) R.line(P().m(84, 37 + i * 10).q(110, 26 + i * 10, 134, 32 + i * 10), C.ink, 1.3, { a: .55 }); }
  R.fill(EMBLEMS.sun(at(112, 62, 17)), b); R.fill(P().circ(112, 62, 8), FIRE); R.part(P().poly([72, 28, 79, 28, 79, 97, 75.5, 91, 72, 97]), C.medred, { d: 2 }); R.tube(P().m(122, 90).l(146, 50), C.ink, 4); R.fill(P().poly([118, 96, 121, 87, 126, 90]), C.brass); for (const x of [6, 138]) R.fill(P().rect(x, 84, 7, 7), C.brass);
});
plate('dg_x_air', 84, 1, (R, a, b) => {
  R.glow(42, 54, 60, FIRE, .75); const g = P().rp(lathe(42, [[18, 17], [25, 17], [36, 34], [88, 34], [95, 29]]), 7);
  R.part(g, '#7fa4ad', { d: 8 }); R.fill(P().rect(6, 62, 72, 34), '#456a72', { clip: g }); R.fill(P().circ(42, 62, 15), FIRE, { clip: P().rect(0, 30, 84, 32) }); const r = P(); for (let i = 0; i < 7; i++) { const t = Math.PI + i * Math.PI / 6; r.m(42 + Math.cos(t) * 19, 62 + Math.sin(t) * 19).l(42 + Math.cos(t) * 30, 62 + Math.sin(t) * 28); } R.line(r, C.goldL, 2.4, { u: true, a: .8, clip: g }); R.fill(P().rect(34, 66, 16, 3).rect(37, 72, 10, 2.6).rect(39, 78, 6, 2.4), C.goldL, { a: .9 }); R.fill(P().poly([60, 62, 62, 46, 66, 46, 68, 62]), C.ink, { a: .8 }); R.fill(P().rect(61.5, 42, 5, 4), C.goldL);
  glass(R, g, 13, 42, 4.5, 40, '#e8f0e0', .2); box(R, 21, 6, 42, 15, a, 4, 4); cord(R, [20, 23, 64, 23], b, 3); R.part(P(.15, 66, 30).rr(62, 24, 14, 20, 2), C.paper, { d: 1 }); cord(R, [62, 23, 68, 27], b, 1.6);
});
plate('dg_x_clock', 88, 1, (R, a, b) => {
  R.glow(44, 36, 54, FIRE, .45); R.part(P().m(8, 96).l(8, 34).c(8, -6, 80, -6, 80, 34).l(80, 96).z(), a, { d: 9 }); box(R, 3, 90, 82, 8, shade(a, -.2)); dot(R, 44, 36, 30, C.brass, 4); dot(R, 44, 36, 25, IVORY, 3);
  const s = P(); for (let i = 0; i < 12; i++) { const t = i * TAU / 12; s.m(44 + Math.cos(t) * 23, 36 + Math.sin(t) * 23).l(44 + Math.cos(t) * (i % 3 ? 19 : 16), 36 + Math.sin(t) * (i % 3 ? 19 : 16)); } R.line(s, C.ink, 1.8, { a: .8 }); R.fill(P().m(44, 36).e(44, 36, 22, 22, -Math.PI / 2, .2).z(), b, { a: .35 }); R.line(P().pl([44, 17, 44, 36, 56, 46]), C.ink, 3, { u: true }); R.line(P().m(44, 40).l(36, 20), C.medred, 1.6, { u: true }); dot(R, 44, 36, 3.5, C.brass, 1);
  box(R, 24, 70, 40, 20, OUTLINE, 3, 1); R.tube(P().m(44, 68).l(52, 82), C.brass, 2.6); dot(R, 53, 82, 7, C.goldL, 3); for (const x of [14, 74]) turned(R, x, [[66, 3], [70, 4], [86, 4], [90, 3]], C.brass, 1, 2);
});
plate('dg_x_lamp', 88, 1, (R, a, b) => {
  R.glow(44, 54, 62, '#f7efd2', .8); R.tube(P().m(18, 30).c(18, -4, 70, -4, 70, 30), C.brass, 5); poly(R, [30, 14, 58, 14, 72, 32, 16, 32], a, 3, 5); box(R, 12, 30, 64, 8, C.brass, 2, 3);
  const g = P().rr(17, 37, 54, 42, 6); R.part(g, '#e9e6d2', { d: 5 }); R.line(P().m(17, 45).l(71, 45).m(17, 53).l(71, 53).m(17, 62).l(71, 62).m(17, 71).l(71, 71), '#9fb3ab', 2.2, { u: true, a: .8 }); dot(R, 44, 58, 11, '#fffbe8', 2); for (const x of [14, 42, 70]) box(R, x - 1, 36, 5, 44, C.brass, 1, 2); box(R, 10, 78, 68, 16, a, 4, 6); word(R, '十三', 44, 86, 12, b, { w: 30 }); glint(R, P().rr(23, 42, 4, 30, 2), .6);
});
plate('dg_x_scroll', 200, 1, (R, a, b) => {
  R.glow(100, 50, 84, FIRE, .4); const g = P().rect(16, 14, 168, 70); R.part(g, '#d9c89c', { d: 4 }); R.fill(P().rect(16, 14, 168, 40), '#e2a06a', { a: .75, clip: g }); R.fill(P().circ(104, 52, 15), '#d8573c', { clip: P().rect(16, 14, 168, 40) }); R.fill(P().rect(16, 54, 168, 30), '#4f7d80', { clip: g }); R.line(P().m(22, 62).q(50, 56, 78, 62).m(90, 64).q(118, 58, 150, 64).m(40, 74).q(80, 68, 122, 74).m(130, 77).q(150, 72, 178, 77), C.bone, 2, { u: true, a: .8 });
  R.fill(P().poly([34, 54, 38, 30, 45, 30, 49, 54]).rect(36, 24, 11, 6), C.ink, { a: .85 }); R.fill(P().rect(38.5, 25, 6, 4), FIRE); R.fill(P().poly([132, 54, 168, 54, 160, 63, 138, 63]).rect(143, 44, 14, 10), C.ink, { a: .8 }); R.fill(P().ell(66, 28, 15, 3).ell(150, 24, 18, 3).ell(80, 22, 10, 2.4), C.bone, { a: .8 }); for (const x of [3, 181]) { turned(R, x + 8, [[6, 4], [10, 4], [12, 8], [86, 8], [88, 4], [94, 4]], a, 2, 5); R.fill(P().rect(x, 20, 16, 4).rect(x, 74, 16, 4), b); } cord(R, [8, 90, 20, 97, 34, 92], b, 3);
});
