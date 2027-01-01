// 霧が晴れる日 — drawings: 品物. What the town left: the keeper's tower, the night of the fog, ships, letters, instruments, toys, kitchens, music and the five shores.
import { P, C, TAU, OUTLINE, mark, shade, screw, glint, word, lathe, EMBLEMS, at } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

const GLASS = '#a7c2bd', FIRE = '#f3c566', IVORY = '#e5dcc4';
/** Clear glass: one thin wall, a streak of light on its left. */
const glass = (R, sh, gx, gy, gw, gh, col = GLASS) => { R.part(sh, col, { alpha: .58, d: 3 }); R.fill(P().rr(gx, gy, gw, gh, gw / 2), C.bone, { a: .6 }); return sh; };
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
