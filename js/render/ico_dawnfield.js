// 霧が晴れる日 — drawings: 弾・投げ物・薬・食料・工具. Home-made grenades, house remedies, dishes of the five districts, small tools.
import { P, C, OUTLINE, TAU, glint, hash, mark, shade } from './iconkit.js';
import { plate, box, dot, slit, ribs, seal } from './tidepaint.js';

const WHITE = '#e9e2d0', RICE = '#ece5d2', NORI = '#26352e', BROTH = '#9a6636', GREEN = '#6f8a4a';

/** A cord that burns: from (x, y) up and aside. */
function wick(R, x, y, dx = 13, hot = true) {
  R.tube(P().m(x, y).q(x + dx * .1, y - 13, x + dx, y - 15), C.kraft, 3.4);
  if (hot) { R.fill(P().circ(x + dx, y - 15, 4.2), C.flare); R.fill(P().circ(x + dx - 1, y - 16, 1.9), C.goldL); }
}
/** Two or three lines of steam above something hot. */
function steam(R, x, y, n = 2, gap = 14) {
  const p = P();
  for (let i = 0; i < n; i++) { const q = x + i * gap; p.m(q, y).c(q - 7, y - 7, q + 7, y - 11, q, y - 19); }
  R.line(p, '#dfe8e2', 2.2, { a: .62, cap: 'round' });
}
/** Small things strewn inside a shape: one path a colour, so that a handful of rice costs three strokes of the brush and not thirty. */
function bits(R, clip, x, y, w, h, n, r, cols, seed = 1) {
  cols.forEach((c, j) => {
    const p = P();
    for (let i = j; i < n; i += cols.length) { const q = r * (.7 + hash(seed + i) * .6), u = x + hash(seed + i * 3) * w, v = y + hash(seed + i * 3 + 1) * h; p.m(u + q, v).ell(u, v, q, r * .72); }
    R.fill(p, c, clip ? { clip } : undefined);
  });
}
const bow = (R, x, y, c, r = 11) => { R.tube(P().m(x, y).q(x - 1.6 * r, y - r, x - r, y + 1).q(x - .6 * r, y + 3, x, y).q(x + 1.6 * r, y - r, x + r, y + 1).q(x + .6 * r, y + 3, x, y), c, 3.2); dot(R, x, y, 3.3, c); };

// ---------------------------------------------------------------- home-made grenades
plate('df_jar', 76, 4, (R, a, b, k, m) => {
  const body = P().rp([13, 30, 63, 30, 70, 42, 70, 95, 6, 95, 6, 42], 9);
  wick(R, 40, 16, k & 1 ? -14 : 14);
  R.part(body, '#7e9a94', { d: 5 });
  R.fill(P().rect(6, 47, 64, 48), shade(b, -.42), { clip: body });
  if (k === 0) for (let i = 0; i < 9; i++) dot(R, 17 + (i % 3) * 20 + (Math.floor(i / 3) % 2) * 4, 55 + Math.floor(i / 3) * 14, 8, i % 2 ? b : shade(b, .3), 2);
  else if (k === 1) { const p = P(); for (let i = 0; i < 13; i++) { const x = 11 + hash(i) * 48, y = 50 + hash(i + 40) * 34; p.m(x, y).l(x + 13 - hash(i + 9) * 24, y + 9); } R.line(p, C.steelL, 2.6, { clip: body }); }
  else bits(R, body, 9, 50, 58, 42, k === 2 ? 26 : 44, k === 2 ? 4.6 : 2.4, [b, shade(b, .35), shade(b, -.2)], k);
  box(R, 10, 18, 56, 16, a, 4); ribs(R, 15, 20, 9, 5.6, 11, shade(a, -.5));
  R.part(P().rr(20, 60, 36, 23, 2), C.paper, { d: 1.5 }); mark(R, m || 'flame', 38, 71.5, 8.5, C.ink);
  glint(R, P().rr(11, 42, 4, 44, 2), .42);
});
plate('df_bundle', 92, 5, (R, a, b, k, m) => {
  if (k === 4) { box(R, 8, 34, 76, 56, a, 5); ribs(R, 14, 40, 3, 30, 44, shade(a, -.4)); }
  else { const n = 2 + (k % 3); for (let i = 0; i < n; i++) { const w = 76 / n; box(R, 8 + i * w, 22 + (i % 2) * 5, w - 1.5, 70 - (i % 2) * 5, i % 2 ? shade(a, .12) : a, k === 1 ? 9 : 4); R.fill(P().ell(8 + i * w + w / 2 - .7, 24 + (i % 2) * 5, w * .3, 2.6), shade(a, -.5)); } }
  for (const y of k === 2 ? [40, 74] : [57]) { box(R, 4, y - 8, 84, 15, b, 2, 2); R.line(P().m(6, y + 3).l(86, y + 1), shade(b, -.45), 1.1, { a: .7 }); }
  if (k > 2) { dot(R, 46, 54, 19, C.bone); R.line(P().circ(46, 54, 15).m(46, 54).l(46, 43).m(46, 54).l(54, 58), C.ink, 1.8); box(R, 40, 31, 12, 6, C.brass, 2); }
  else if (m) { dot(R, 46, k === 2 ? 57 : 57, 10, C.paper, 1); mark(R, m, 46, 57, 7.5, C.ink); }
  wick(R, k === 1 ? 30 : 50, 21, k & 1 ? -15 : 15, k !== 4);
});
plate('df_sack', 86, 3, (R, a, b, k, m) => {       // a tied bag that bursts
  const c = R.part(P().sm([30, 30, 56, 30, 78, 58, 70, 92, 16, 92, 8, 58]), a, { d: 9 });
  R.part(P().sm([22, 10, 34, 18, 43, 8, 52, 18, 64, 10, 56, 32, 30, 32]), shade(a, .12), { d: 4 });
  R.tube(P().m(28, 31).q(43, 38, 58, 31), b, 5); if (k) { R.tube(P().m(56, 32).q(76, 34, 74, 50), b, 3); }
  const p = P(); p.m(22, 46).q(18, 66, 26, 86).m(64, 46).q(68, 66, 60, 86); R.line(p, shade(a, -.34), 2, { clip: c, a: .55 });
  if (k === 1) for (let i = 0; i < 5; i++) dot(R, 12 + i * 15, 90 - (i % 2) * 5, 3.4, b, 1);
  for (const [x, y, r] of k === 2 ? [[14, 22, 5], [76, 20, 6]] : [[10, 30, 8], [76, 22, 10], [68, 12, 6]]) R.fill(P().circ(x, y, r), k === 2 ? b : WHITE, { a: .55 });
  mark(R, m || 'drop', 43, 64, 14, k === 0 ? shade(a, -.55) : C.bone);
});
plate('df_lamp', 84, 5, (R, a, b, k, m) => {       // paper lanterns and festival balls: light in the sky, light on the ground
  const tall = k === 1, sh = k === 3 ? P().poly([42, 14, 76, 84, 8, 84]) : tall ? P().rr(20, 15, 44, 72, 12) : P().ell(42, 53, 35, k === 4 ? 31 : 34);
  R.glow(42, 52, 46, b, .3);
  R.tube(P().m(42, 16).l(42, 3), C.wood, 3);
  R.part(sh, a, { d: 8 });
  if (k !== 4) { const p = P(); for (let y = 27; y < 82; y += 9) p.m(6, y).q(42, y + 5, 78, y); R.line(p, shade(a, -.45), 1.5, { a: .62, clip: sh }); }
  else for (let i = 0; i < 6; i++) R.line(P().m(42, 53).l(42 + Math.cos(i * TAU / 6) * 36, 53 + Math.sin(i * TAU / 6) * 32), b, 3.4, { clip: sh });
  R.fill(P().ell(42, 56, 17, 20), b, { a: .5, clip: sh });
  mark(R, m || 'sun', 42, 55, k === 3 ? 12 : 15, C.ink, { a: .78 });
  if (k < 3) { box(R, 27, tall ? 11 : 16, 30, 7, C.wood, 2, 2); box(R, 29, tall ? 83 : 82, 26, 7, C.wood, 2, 2); }
  R.tube(P().m(42, 88).l(42, 98), b, 4);
});
plate('df_clack', 108, 6, (R, a, b, k, m) => {     // things that make a noise by themselves
  if (k === 0) { R.tube(P().m(18, 12).q(54, -4, 92, 12), C.kraft, 3.4); R.part(P().rp([10, 15, 98, 15, 90, 88, 18, 88], 4), a, { d: 5 }); for (let i = 0; i < 4; i++) box(R, 21 + i * 17, 32 + (i % 2) * 6, 12, 44, b, 5); seal(R, m, 54, 24, 7, a); }
  else if (k === 1) { box(R, 22, 6, 64, 11, C.wood, 4); const cord = P(), gap = P(), shine = P(), bell = [[26, 42, 17], [56, 34, 15], [84, 45, 17], [41, 70, 17], [71, 72, 16]];
    for (const [x, y, r] of bell) { cord.m(x, y - r).l(x * .6 + 21, 15); gap.rect(x - r * .55, y + 2, r * 1.1, 4).m(x + 3, y + 4).circ(x, y + 4, 3); shine.m(x - 1, y - 6).ell(x - 5, y - 6, 4, 2.4); }
    R.tube(cord, C.kraft, 2.2); for (const [x, y, r] of bell) dot(R, x, y, r, a, 5); R.fill(gap, OUTLINE); glint(R, shine, .5); }
  else if (k === 2) { R.part(P().sm([14, 54, 30, 26, 64, 30, 99, 22, 84, 66, 50, 82, 24, 74]), a, { d: 7 }); dot(R, 31, 43, 5, C.bone); R.fill(P().circ(31, 43, 2.2), C.ink); R.part(P().poly([14, 50, 1, 58, 16, 62]), C.brass); R.part(P().sm([48, 46, 88, 40, 66, 66]), b, { d: 3 }); R.tube(P().m(54, 80).l(54, 92).m(40, 95).l(70, 95), C.steelD, 4); R.tube(P().m(75, 72).l(93, 86), C.steelL, 4); dot(R, 95, 88, 6, C.steelL); }
  else if (k === 3) { R.tube(P().m(54, 90).l(54, 66), C.wood, 6); R.part(P().ell(54, 44, 42, 34), a, { d: 5 }); R.part(P().ell(54, 44, 34, 27), C.bone, { d: 3 }); mark(R, m || 'wave', 54, 44, 16, b); for (const s of [-1, 1]) { R.line(P().m(54 + s * 42, 40).l(54 + s * 50, 62), C.kraft, 2); dot(R, 54 + s * 49, 65, 6, b); } }
  else if (k === 5) { R.tube(P().m(30, 46).c(30, 12, 78, 12, 78, 46), C.steelD, 5.4); R.part(P().sm([22, 50, 84, 50, 94, 76, 80, 94, 28, 94, 14, 76]), a, { d: 8 }); R.part(P().poly([82, 56, 104, 34, 110, 42, 92, 74]), a, { d: 4 }); box(R, 97, 24, 13, 14, b, 3, 3); R.line(P().e(104, 20, 9, 9, -2.6, -.5).m(88, 6).q(104, -8, 120, 6), C.bone, 2.6, { a: .8 }); dot(R, 53, 44, 6, b); R.line(P().m(12, 84).q(54, 92, 96, 84), b, 4); mark(R, m || 'note', 53, 70, 12, C.bone); }
  else { box(R, 12, 40, 84, 48, a, 6); for (let i = 0; i < 9; i++) slit(R, 20 + i * 4.4, 50, 2.1, 27); dot(R, 78, 63, 11, b); R.line(P().m(78, 63).l(78, 54), C.ink, 2); R.tube(P().m(84, 40).l(97, 8), C.steelL, 3.6); R.part(P().rr(25, 26, 28, 14, 3), b); mark(R, m || 'note', 39, 33, 6, C.ink); }
});
plate('df_bulb', 74, 4, (R, a, b, k, m) => {       // flashes out of a lamp drawer
  if (k < 2) {
    const r = k ? 24 : 30;
    R.glow(37, 36, 40, b, .32);
    R.part(P().m(37 - r, 36).c(37 - r, 36 - r * 1.3, 37 + r, 36 - r * 1.3, 37 + r, 36).c(37 + r, 54, 51, 56, 50, 68).l(24, 68).c(23, 56, 37 - r, 54, 37 - r, 36).z(), shade(b, .35), { d: 5 });
    R.line(P().m(31, 66).l(28, 42).l(34, 48).l(37, 38).l(40, 48).l(46, 42).l(43, 66), '#a8552f', 2);
    box(R, 22, 64, 30, 30, a, 4); ribs(R, 24, 68, 1, 0, 0); for (const y of [71, 78, 85]) R.line(P().m(22, y).l(52, y - 3), shade(a, -.5), 1.8);
    glint(R, P().ell(25, 25, 5, 9, false, .5), .6);
  } else {
    box(R, 12, k === 2 ? 30 : 14, 50, k === 2 ? 62 : 78, a, 6);
    if (k === 2) { R.tube(P().m(18, 30).q(37, 6, 56, 30), C.steelL, 3.4); for (let i = 0; i < 6; i++) { const x = 18 + (i % 2) * 20, y = 37 + Math.floor(i / 2) * 17; R.part(P().poly([x, y + 3, x + 12, y, x + 17, y + 11, x + 4, y + 14]), i % 2 ? b : '#b9c8c6', { d: 2 }); } }
    else { box(R, 17, 20, 40, 30, C.gunD, 4); R.fill(P().rr(21, 24, 32, 22, 3), shade(b, .3)); R.line(P().m(21, 35).l(53, 35).m(37, 24).l(37, 46), C.steelL, 1.4); ribs(R, 22, 60, 7, 5, 24, shade(a, -.5)); }
    seal(R, m, 37, k === 2 ? 88 : 72, 7, a);
  }
  wick(R, 50, k < 2 ? 92 : k === 2 ? 88 : 90, 16, false);
});
plate('df_pot', 88, 5, (R, a, b, k, m) => {        // clay: smoke pots, fire pots, stinking ones
  const body = k === 1 ? P().sm([24, 34, 64, 34, 82, 66, 66, 95, 22, 95, 6, 66]) : k === 2 ? P().rp([14, 34, 74, 34, 66, 95, 22, 95], 7) : P().sm([18, 36, 70, 36, 83, 62, 64, 95, 24, 95, 5, 62]);
  if (k < 4) wick(R, 44, 22, k & 1 ? -15 : 15);
  R.part(body, a, { d: 9 });
  box(R, k === 2 ? 11 : 22, 24, k === 2 ? 66 : 44, 13, k === 3 ? C.paper : shade(a, -.25), 5);
  if (k === 3) { R.part(P().rp([14, 26, 74, 26, 79, 44, 9, 44], 8), C.paper, { d: 2 }); R.tube(P().m(13, 38).l(75, 38), b, 3.4); }
  if (k === 4) for (let i = 0; i < 7; i++) dot(R, 16 + i * 9.5, 52 + (i % 2) * 11, 3.1, OUTLINE, 0);
  R.line(P().m(6, 75).q(44, 84, 82, 75), b, 5, { clip: body, a: .9 });
  mark(R, m || 'flame', 44, 60, 13, k === 4 ? b : shade(b, .2));
  glint(R, P().ell(23, 52, 4, 11, false, .3), .28);
});
plate('df_tin', 106, 4, (R, a, b, k, m) => {       // a tin that once held something to eat
  const top = k & 1 ? 40 : 30;
  box(R, 8, top, 90, 92 - top, a, k > 1 ? 20 : 9, 6);
  R.part(P().ell(53, top + 1, 45, k > 1 ? 15 : 11), C.steelL, { d: 3 });
  R.line(P().ell(53, top + 1, 36, k > 1 ? 10 : 7), shade(C.steel, -.4), 1.5);
  R.fill(P().rect(8, top + 24, 90, 24), b, { clip: P().rr(8, top, 90, 92 - top, 9) });
  mark(R, m || 'fish', 53, top + 36, 11, C.bone);
  box(R, 42, top - 19, 22, 18, C.gunD, 3); R.tube(P().m(64, top - 14).q(90, top - 17, 87, top + 10), C.steelL, 5);
  R.line(P().circ(34, top - 11, 8), C.brass, 3.4);
  if (k & 1) { R.tube(P().m(12, top + 15).l(95, top + 17), C.kraft, 4); R.tube(P().m(20, 86).l(90, 86), C.kraft, 4); }
});

// ---------------------------------------------------------------- house remedies
plate('df_leaf', 104, 4, (R, a, b, k, m) => {
  const l = P().sm([52, 6, 92, 26, 98, 60, 72, 92, 32, 92, 6, 60, 12, 26]);
  R.part(l, a, { d: 7 });
  const v = P().m(52, 8).l(52, 92);
  for (let i = 0; i < 5; i++) v.m(52, 22 + i * 14).l(12 + i * 3, 12 + i * 15).m(52, 22 + i * 14).l(92 - i * 3, 12 + i * 15);
  R.line(v, shade(a, .34), 1.5, { clip: l, a: .6 });
  if (k & 1) R.part(P().rp([26, 32, 80, 28, 84, 74, 24, 76], 6), C.paper, { d: 3 });
  R.tube(P().m(8, 50).q(52, 60, 97, 48), b, 4.4); if (k > 1) R.tube(P().m(46, 7).q(58, 50, 50, 93), b, 4.4);
  bow(R, 52, 54, b, 13);
  if (m) mark(R, m, 52, 74, 8, k & 1 ? C.ink : C.bone);
});
plate('df_clam', 108, 4, (R, a, b, k, m) => {
  const up = P().m(12, 47).c(6, -8, 102, -8, 96, 47).q(54, 60, 12, 47).z(), lo = P().m(8, 58).c(6, 104, 102, 104, 100, 58).q(54, 44, 8, 58).z();
  R.part(up, a, { d: 6 });
  const p = P(); for (let i = -3; i <= 3; i++) p.m(54, 54).q(54 + i * 12, 30, 54 + i * 14, 6 + Math.abs(i) * 4); R.line(p, shade(a, -.4), 1.6, { clip: up, a: .6 });
  R.part(lo, shade(a, .12), { d: 6 });
  R.part(P().ell(54, 66, 37, 16), b, { d: 3 });
  if (k & 1) R.line(P().m(34, 66).q(46, 56, 54, 66).q(62, 76, 74, 64), shade(b, .4), 3, { a: .8 });
  else glint(R, P().ell(42, 62, 9, 3.4), .5);
  if (k > 1) R.tube(P().m(60, 64).l(92, 34), C.wood, 5);
  mark(R, m, 54, 28, 9, C.ink, { a: .7 });
});
plate('df_drops', 62, 5, (R, a, b, k, m) => {
  const sq = k & 1;
  R.part(sq ? P().rr(8, 38, 46, 57, 6) : P().sm([31, 36, 52, 46, 56, 74, 46, 95, 16, 95, 6, 74, 10, 46]), a, { d: 7 });
  box(R, 21, 26, 20, 15, C.gunD, 3); if (k < 3) R.part(P().rr(24, 4, 14, 25, 7), b, { d: 3 }); else { box(R, 18, 16, 26, 14, C.wood, 4); }
  R.part(P().rr(13, 54, 36, 27, 2), C.paper, { d: 1.5 }); R.fill(P().rect(13, 57, 36, 5), b); mark(R, m || 'drop', 31, 71, 7.5, C.ink);
  glint(R, P().rr(12, 46, 3.4, 40, 2), .4);
  if (k === 4) bow(R, 31, 44, b, 10);
});
plate('df_blis', 104, 4, (R, a, b, k, m) => {
  const c = k & 1 ? 5 : 4, r = k > 1 ? 2 : 3, gone = k === 2 ? 3 : k === 3 ? 1 : 0;
  R.part(P(-.07, 52, 50).rr(7, 12, 90, 76, 6), '#aab3b0', { d: 3 });
  const s = P(-.07, 52, 50).rect(7, 12, 90, 13); R.fill(s, a); mark(R, m || 'cross', 18, 21, 5, C.bone, { rot: -.07 });
  const pill = [P(), P()], out = P(), shine = P();
  for (let i = 0; i < c * r; i++) {
    const x = 14 + (i % c + .5) * (76 / c), y = 28 + (Math.floor(i / c) + .5) * (56 / r), w = k > 1 ? 11 : 7.2;
    if (i < gone) { out.m(x + w * .8, y).ell(x, y, w * .8, 7); continue; }
    pill[k & 2 && i % 2 ? 1 : 0].m(x + w, y).ell(x, y, w, k > 1 ? 11 : 7.6); shine.m(x + .3, y - 3).ell(x - 2.5, y - 3, 2.8, 1.7);
  }
  R.part(pill[0], b, { d: 2 }); if (k & 2) R.part(pill[1], shade(b, .3), { d: 2 });
  if (gone) R.fill(out, OUTLINE, { a: .6 });
  glint(R, shine, .5);
});
plate('df_inh', 86, 4, (R, a, b, k, m) => {
  if (k & 1) { R.part(P().sm([20, 20, 66, 20, 80, 58, 62, 84, 24, 84, 6, 58]), a, { d: 7 }); R.part(P().sm([26, 42, 60, 42, 66, 60, 43, 72, 20, 60]), C.gunD, { d: 4 }); R.tube(P().m(8, 30).q(43, 2, 78, 30), b, 4); for (const x of [24, 62]) { dot(R, x, 80, 11, b); ribs(R, x - 6, 76, 4, 4, 8); } }
  else { box(R, 24, 5, 32, 46, C.steelL, 9); R.part(P().rp([18, 32, 62, 32, 62, 66, 84, 72, 80, 95, 30, 95, 18, 84], 6), a, { d: 6 }); R.fill(P().ell(77, 83, 4, 9), OUTLINE, { a: .8 }); box(R, 22, 42, 35, 18, b, 3, 2); }
  mark(R, m || 'wave', k & 1 ? 43 : 40, k & 1 ? 56 : 51, 8, C.bone);
  if (k > 1) for (let i = 0; i < 3; i++) R.fill(P().circ(6 + i * 7, 92 - i * 5, 2.4), '#dfe8e2', { a: .7 });
});
plate('df_inj', 100, 5, (R, a, b, k, m) => {       // a spring injector, needle down to the right
  const q = () => P(.72, 50, 50);
  R.tube(q().m(92, 50).l(112, 50), C.steelL, 3);
  if (k === 4) { R.line(q().circ(-4, 50, 9), C.steelL, 4.4); R.line(q().circ(34, 73, 7), C.steelL, 3.4); }
  R.part(q().rr(78, 40, 16, 20, 4), C.bone, { d: 4 });
  R.part(q().rr(-2, 36, 18, 28, 5), k & 2 ? b : C.gunD, { d: 5 });
  R.part(q().rr(12, 31, 68, 38, k & 1 ? 18 : 8), a, { d: 8 });
  R.part(q().rr(28, 39, 36, 22, 5), '#9fb7b2', { d: 3 }); R.fill(q().rr(30, 41, k === 2 ? 17 : 27, 18, 3), b, { a: .92 });
  const p = q(); for (let i = 0; i < 5; i++) p.m(34 + i * 6, 41).l(34 + i * 6, 48); R.line(p, OUTLINE, 1.6, { a: .7 });
  if (m) mark(R, m, 72 + 50 - 65, 72 - 7, 6.4, C.bone, { a: .9 });
  glint(R, q().rr(17, 34.5, 56, 3, 1.5), .45);
});
plate('df_gauze', 106, 4, (R, a, b, k, m) => {
  if (k > 1) R.part(P().rp([36, 60, 102, 66, 98, 94, 36, 92], 3), C.bone, { d: 3 });
  R.part(P().ell(47, 48, 41, 42), a, { d: 7 });
  R.line(P().ell(47, 48, 31, 32).ell(47, 48, 21, 22), shade(a, -.35), 1.6, { a: .65 });
  R.part(P().ell(47, 48, 12, 12.5), shade(a, -.5), { d: 2 });
  if (k & 1) { R.tube(P().m(16, 20).l(80, 76), b, 6); R.tube(P().m(80, 20).l(16, 76), b, 6); }
  R.tube(P().m(72, 20).q(98, 12, 94, 36).l(80, 44), C.steelL, 3); dot(R, 95, 33, 4, C.steelL);
  dot(R, 76, 76, 15, b); mark(R, m || 'cross', 76, 76, 10, C.bone);
});
plate('df_brace', 190, 4, (R, a, b, k, m) => {     // splints of what was at hand, lying
  const n = 2 + (k & 1);
  for (let i = 0; i < n; i++) { const y = (k & 1 ? 20 : 26) + i * (k & 1 ? 20 : 30), c = k > 1 ? shade(C.steel, i * .12 - .1) : a; box(R, 8 + (i % 2) * 7, y, 168, 17, c, k === 2 ? 2 : 8, 4); if (k < 2) for (const x of [50, 96, 140]) R.line(P().m(x + i * 6, y + 1).l(x + i * 6, y + 16), shade(c, -.45), 2); else for (let j = 0; j < 6; j++) R.fill(P().circ(26 + j * 27, y + 8, 2.8), OUTLINE, { a: .7 }); }
  for (const x of k === 3 ? [32, 92, 150] : [40, 138]) { R.part(P().rp([x, 13, x + 20, 13, x + 22, 88, x - 2, 88], 5), b, { d: 4 }); R.line(P().m(x + 2, 22).l(x + 19, 80), shade(b, -.4), 1.4, { a: .6 }); }
  seal(R, m || 'cross', k === 3 ? 76 : 98, 50, 11, C.medteal);
});
plate('df_wash', 96, 2, (R, a, b, k, m) => {       // crushed ice in a cloth bag, soap on a cord
  if (k) { R.tube(P().m(48, 32).c(28, -6, 68, -6, 48, 32), C.kraft, 3.4); R.part(P().rr(12, 30, 72, 50, 17), a, { d: 9 }); R.line(P().rr(21, 38, 54, 34, 11), shade(a, -.3), 2); mark(R, m, 48, 55, 12, shade(a, -.45)); for (const [x, q, r] of [[12, 84, 7], [28, 91, 5], [82, 86, 8]]) R.part(P().circ(x, q, r), '#c9dcd8', { d: 2, alpha: .85 }); glint(R, P().ell(30, 37, 11, 3, false, -.1), .6); return; }
  for (const [x, y, t] of [[30, 20, .2], [50, 12, -.3], [66, 22, .5]]) R.part(P(t, x, y).rr(x - 11, y - 11, 22, 22, 4), b, { d: 4 });
  R.part(P().sm([26, 32, 70, 32, 88, 62, 76, 94, 20, 94, 8, 62]), a, { d: 9 }); R.part(P().sm([20, 26, 48, 34, 76, 26, 72, 42, 48, 46, 24, 42]), shade(a, .14), { d: 3 });
  R.tube(P().m(22, 40).q(48, 50, 74, 40), C.medteal, 5); R.part(P().circ(48, 68, 15), C.bone, { d: 3 }); mark(R, m || 'snow', 48, 68, 11, C.medteal); dot(R, 84, 90, 5, '#cfe5e6', 1);
});
plate('df_brew', 126, 4, (R, a, b, k, m) => {      // what has to be boiled: clay pot with a handle at its side, bowl and ladle, iron pot, tall can
  if (k === 0) { R.tube(P().m(96, 52).l(122, 40), a, 11); R.part(P().poly([24, 48, 2, 34, 6, 28, 32, 40]), a, { d: 3 }); R.part(P().sm([26, 42, 88, 42, 106, 66, 84, 95, 32, 95, 12, 66]), a, { d: 9 }); R.part(P().ell(57, 42, 29, 9), shade(a, -.16), { d: 2 }); dot(R, 57, 31, 7, b); R.line(P().m(14, 74).q(58, 84, 102, 74), b, 5); mark(R, m || 'leaf', 57, 62, 12, C.bone); steam(R, 84, 24, 2, 12); }
  else if (k === 1) { R.part(P().m(10, 44).l(106, 44).c(104, 78, 82, 92, 74, 92).l(42, 92).c(34, 92, 12, 78, 10, 44).z(), a, { d: 8 }); R.part(P().ell(58, 44, 47, 15), b, { d: 3 }); R.line(P().e(54, 45, 26, 7, 0, 4.2), shade(b, .4), 3, { a: .6 }); R.tube(P().m(74, 40).l(118, 4), C.wood, 6); R.part(P().ell(72, 43, 12, 6, false, -.4), C.wood, { d: 2 }); mark(R, m || 'flower', 58, 70, 12, shade(a, .5)); steam(R, 32, 24, 2, 16); }
  else if (k === 2) { R.line(P().e(63, 44, 50, 42, Math.PI, 0), C.steelD, 5); R.part(P().m(10, 44).l(116, 44).c(118, 84, 96, 94, 88, 94).l(38, 94).c(30, 94, 8, 84, 10, 44).z(), a, { d: 9 }); R.part(P().ell(63, 43, 54, 12), C.wood, { d: 4 }); R.line(P().m(12, 41).l(114, 41).m(14, 47).l(112, 47), shade(C.wood, -.45), 1.4, { a: .6 }); box(R, 42, 26, 42, 9, C.wood, 3); for (let i = 0; i < 7; i++) dot(R, 24 + i * 13, 64 + (i % 2) * 9, 2.8, shade(a, .35), 0); mark(R, m, 63, 78, 10, b); }
  else { R.tube(P().m(88, 34).c(122, 34, 116, 84, 86, 80), shade(a, -.1), 8); box(R, 30, 22, 60, 72, a, 10, 8); R.part(P().ell(60, 24, 30, 9), shade(a, .2), { d: 1 }); R.part(P().ell(60, 25, 24, 6), b, { d: 1 }); R.part(P().rr(38, 42, 44, 34, 3), C.paper, { d: 2 }); mark(R, m || 'leaf', 60, 59, 12, C.medteal); steam(R, 48, 18, 2, 20); }
});
plate('df_arm', 186, 1, (R, a, b, k, m) => {       // a mechanical right arm that only ever sews
  box(R, 4, 26, 46, 50, b, 8, 7); R.fill(P().rr(12, 36, 22, 14, 3), C.ink); R.line(P().m(14, 43).l(19, 43).l(22, 38).l(26, 48).l(32, 42), '#8fd0a8', 2); dot(R, 24, 63, 5, C.brass);
  box(R, 44, 36, 48, 28, a, 12, 6); R.tube(P().m(50, 30).q(74, 18, 98, 32), C.rubber, 4.4); dot(R, 98, 48, 18, C.steelL, 5); dot(R, 98, 48, 8, b);
  R.part(P().rp([104, 34, 142, 26, 150, 44, 112, 62], 8), a, { d: 6 }); dot(R, 146, 38, 10, C.steelL, 3);
  R.tube(P().m(150, 42).q(164, 46, 162, 62).m(150, 34).q(174, 32, 176, 50).m(144, 46).q(150, 58, 148, 70), C.steelL, 5); R.tube(P().m(166, 62).l(152, 92), C.steel, 3); R.line(P().m(152, 92).q(120, 96, 128, 78).q(134, 66, 118, 70), C.medred, 1.9);
  mark(R, m, 67, 50, 9, C.bone);
});
plate('df_drawer', 128, 4, (R, a, b, k, m) => {    // a medicine chest with drawers, paper bags, a tray
  R.tube(P().m(44, 14).q(64, -4, 84, 14), C.steelL, 4);
  box(R, 8, 13, 112, 82, a, 4, 8);
  const c = 2 + (k & 1), r = k > 1 ? 3 : 2, w = 104 / c, h = 74 / r;
  for (let i = 0; i < c * r; i++) { const x = 12 + (i % c) * w, y = 17 + Math.floor(i / c) * h; box(R, x, y, w - 4, h - 4, i === r ? b : shade(a, .16), 2, 2); dot(R, x + w / 2 - 2, y + h * .66, 3.1, C.brass, 1); R.fill(P().rect(x + w * .24, y + h * .16, w * .42, h * .22), C.paper); }
  seal(R, m || 'cross', 64, 56, 12, C.medteal);
});
plate('df_sachet', 94, 4, (R, a, b, k, m) => {     // a folded paper of powder, a tea bag on its thread
  if (k & 1) { R.tube(P().m(44, 40).c(28, 6, 82, 20, 76, 4), C.bone, 2); box(R, 64, 2, 24, 18, b, 2); R.part(P().rp([24, 40, 64, 40, 80, 62, 80, 96, 8, 96, 8, 62], 3), C.bone, { d: 5 }); bits(R, P().rr(12, 62, 64, 31, 3), 12, 64, 64, 30, 34, 3.4, [a, shade(a, -.3), shade(a, .2)], k); mark(R, m, 76, 11, 6.5, C.bone); }
  else { R.part(P().rp([10, 22, 84, 14, 90, 88, 14, 95], 3), C.paper, { d: 5 }); R.part(P().poly([10, 22, 84, 14, 50, 58]), shade(C.paper, -.14), { d: 2 }); R.fill(P().poly([12, 74, 89, 67, 90, 82, 13, 89]), a); mark(R, m || 'leaf', 50, 47, 12, b); }
  if (k > 1) bow(R, 49, k & 1 ? 42 : 80, b, 11);
});

// ---------------------------------------------------------------- the kitchens of five districts
plate('df_bento', 132, 5, (R, a, b, k, m) => {
  box(R, 5, 10, 122, 82, a, k === 1 ? 26 : 8, 7);
  const q = R.part(P().rr(12, 17, 108, 66, k === 1 ? 20 : 4), shade(a, -.45), { d: 2 });
  const rice = R.part(P().rr(15, 20, k === 3 ? 102 : 50, k === 3 ? 30 : 60, 5), RICE, { d: 3 }); bits(R, rice, 17, 22, k === 3 ? 96 : 46, k === 3 ? 26 : 56, 26, 2.1, ['#fff8e6', '#cfc6ae'], k); if (k !== 2) dot(R, k === 3 ? 66 : 40, k === 3 ? 35 : 50, 7, '#a8362c', 2); else R.fill(P().rect(15, 42, 50, 15), NORI, { clip: rice });
  const x = k === 3 ? 15 : 70, y = k === 3 ? 54 : 20;
  R.part(P().sm([x + 2, y + 8, x + 18, y + 1, x + 44, y + 7, x + 40, y + 21, x + 12, y + 22]), b, { d: 4 }); R.line(P().m(x + 9, y + 8).l(x + 34, y + 15), shade(b, .4), 2, { a: .6 });
  for (let i = 0; i < 3; i++) dot(R, x + 9 + i * 14, y + (k === 3 ? 12 : 34), 6.5, ['#d8a63f', GREEN, '#b5523a'][(i + k) % 3], 2);
  if (k !== 3) R.part(P().rr(x, y + 44, 46, 15, 5), k & 1 ? '#c98d5a' : GREEN, { d: 3 }); else { R.part(P().rr(66, 57, 48, 20, 5), '#d0a14c', { d: 3 }); ribs(R, 72, 59, 7, 6, 16); }
  if (k === 4) { R.part(P().rp([100, 4, 131, 30, 131, 92, 92, 92], 4), C.paper, { d: 3 }); mark(R, m, 112, 66, 11, C.medred); } else if (m) mark(R, m, 119, 88, 6, C.bone);
  void q;
});
plate('df_bun', 104, 5, (R, a, b, k, m) => {
  const one = (x, y, r, c) => { R.part(P().m(x - r, y + r * .5).c(x - r, y - r, x + r, y - r, x + r, y + r * .5).q(x, y + r * .95, x - r, y + r * .5).z(), c, { d: r * .2 }); };
  if (k < 2) { steam(R, 36, 24, 3, 15); one(52, 62, 42, a); if (k) { mark(R, m || 'flower', 52, 58, 15, b); } else { const p = P(); for (let i = -3; i < 4; i++) p.m(52, 34).q(52 + i * 9, 38, 52 + i * 11, 56); R.line(p, shade(a, -.38), 2); dot(R, 52, 34, 5, b); } }
  else if (k === 2) { one(30, 68, 27, a); one(74, 68, 27, shade(a, .1)); one(52, 38, 27, a); for (const [x, y] of [[30, 64], [74, 64], [52, 34]]) mark(R, m || 'dot', x, y, 8, b); }
  else { R.part(P().sm([8, 40, 52, 8, 97, 40, 92, 56, 12, 56]), a, { d: 7 }); R.part(P().sm([6, 52, 30, 60, 50, 53, 74, 61, 99, 52, 92, 68, 12, 68]), GREEN, { d: 2 }); box(R, 11, 62, 83, 13, b, 6); box(R, 8, 74, 89, 18, shade(a, -.06), 9); if (k === 4) { R.part(P().poly([0, 60, 104, 60, 92, 98, 12, 98]), C.paper, { d: 3 }); mark(R, m || 'wave', 52, 79, 11, b); } else for (let i = 0; i < 9; i++) R.fill(P().ell(24 + i * 7, 24 + (i % 3) * 5, 2.2, 1.3), C.bone); }
});
plate('df_stick', 176, 5, (R, a, b, k, m) => {     // on a stick, lying
  for (const y of k === 1 ? [32, 70] : [50]) {
    R.tube(P().m(4, y).l(172, y), C.kraft, 4.4);
    const n = k === 2 ? 3 : 4;
    for (let i = 0; i < n; i++) {
      const x = 34 + i * (k === 2 ? 40 : 30), c = i % 2 ? b : a;
      if (k === 2) R.part(P().ell(x + 6, y, 20, 25), c, { d: 6 });
      else if (k === 3) { R.part(P().sm([x - 15, y - 15, x + 12, y - 19, x + 17, y + 14, x - 10, y + 20]), c, { d: 5 }); R.line(P().m(x - 9, y - 9).l(x + 10, y + 11), shade(c, -.5), 2.6, { a: .65 }); }
      else box(R, x - 13, y - (k === 1 ? 14 : 20), 25, k === 1 ? 28 : 40, c, k === 4 ? 12 : 5, 5);
      glint(R, P().ell(x - 4, y - (k === 1 ? 8 : 12), 5, 2.3), .4);
    }
  }
  if (k === 4) R.line(P().m(22, 40).q(60, 56, 84, 40).q(110, 58, 142, 42), C.amber, 5, { a: .85 });
  if (m) { box(R, 148, 38, 20, 24, C.paper, 2); mark(R, m, 158, 50, 7, C.ink); }
});
plate('df_noodle', 124, 5, (R, a, b, k, m) => {
  R.tube(P().m(74, 44).l(116, 2), C.wood, 3.6); R.tube(P().m(82, 46).l(121, 9), C.wood, 3.6);
  const bowl = P().m(6, 44).l(118, 44).c(116, 78, 92, 88, 84, 90).l(40, 90).c(32, 88, 8, 78, 6, 44).z();
  R.part(bowl, a, { d: 8 }); box(R, 42, 88, 40, 8, shade(a, -.2), 2);
  const t = R.part(P().ell(62, 44, 55, k === 4 ? 21 : 19), b, { d: 3 });
  const p = P(); for (let i = 0; i < 7; i++) p.m(14 + i * 5, 46 + (i % 3) * 4).c(36 + i * 6, 28 + i * 2, 52 + i * 4, 64 - i * 3, 78 + i * 4, 40 + (i % 2) * 7); R.line(p, k === 1 ? '#8d7a67' : '#ecd9a4', 2.9, { clip: t });
  if (k !== 1) { R.part(P().ell(40, 40, 12, 8), k === 2 ? '#d98a6a' : '#b06a4b', { d: 2 }); R.line(P().ell(40, 40, 7, 4), C.bone, 1.3); }
  R.fill(P().ell(66, 51, 6, 4).ell(75, 47, 4, 3).ell(59, 54, 4, 2.6), GREEN); if (k & 1) R.part(P().rr(82, 24, 20, 22, 2), NORI, { d: 2 }); else { R.part(P().ell(88, 42, 11, 8), C.bone, { d: 1 }); dot(R, 88, 42, 4.6, '#dd9a34', 1); }
  mark(R, m || 'wave', 62, 72, 9, shade(a, .5)); if (k > 2) steam(R, 30, 22, 2, 20);
});
plate('df_rice', 102, 5, (R, a, b, k, m) => {
  const one = (x, y, r) => { const s = R.part(P().rp([x, y - r, x + r * 1.06, y + r * .8, x - r * 1.06, y + r * .8], r * .42), a, { d: r * .18 }); bits(R, s, x - r, y - r * .8, r * 2, r * 1.5, 20, 2, ['#fffaf0', shade(a, -.18)], x); return s; };
  if (k === 1) { const s = one(33, 58, 32), t = one(72, 62, 28); R.fill(P().rect(21, 60, 24, 30), NORI, { clip: s }); R.fill(P().rect(61, 64, 22, 30), NORI, { clip: t }); dot(R, 72, 48, 5, b, 1); }
  else if (k === 2) { const s = one(51, 54, 48); R.line(P().m(18, 62).l(84, 54).m(22, 76).l(88, 68).m(34, 42).l(68, 38), '#7b4522', 4, { clip: s, a: .7 }); dot(R, 51, 58, 9, b); }
  else if (k === 3) { for (const [x, y] of [[27, 34], [75, 34], [27, 74], [75, 74]]) { R.part(P().ell(x, y, 23, 18), NORI, { d: 4 }); R.part(P().ell(x, y - 2, 18, 13), a, { d: 1 }); dot(R, x, y - 2, 6.5, b, 1); } }
  else if (k === 4) { R.part(P().rp([6, 72, 50, 90, 98, 70, 70, 96, 30, 97], 4), GREEN, { d: 3 }); one(51, 48, 44); R.tube(P().m(12, 64).q(51, 76, 92, 62), b, 4.5); }
  else { const s = one(51, 54, 48); R.fill(P().rect(34, 56, 34, 42), NORI, { clip: s }); mark(R, m, 51, 72, 9, C.bone); R.fill(P().circ(51, 38, 4.6), b); }
});
plate('df_nabe', 132, 4, (R, a, b, k, m) => {      // an earthen pot over a flame, or its lid on
  for (const s of [-1, 1]) R.tube(P().m(66 + s * 50, 50).q(66 + s * 68, 48, 66 + s * 60, 64), shade(a, -.25), 7);
  R.part(P().m(12, 42).l(120, 42).c(118, 82, 96, 92, 84, 92).l(48, 92).c(36, 92, 14, 82, 12, 42).z(), a, { d: 9 });
  if (k & 1) { R.part(P().m(10, 42).c(18, 6, 114, 6, 122, 42).z(), shade(a, .1), { d: 6 }); dot(R, 66, 14, 8, b); R.line(P().m(26, 33).q(66, 20, 106, 33), b, 4, { a: .8 }); steam(R, 108, 20, 2, 11); }
  else { const t = R.part(P().ell(66, 42, 54, 16), b, { d: 3 }); for (let i = 0; i < 9; i++) R.part(P().ell(24 + i * 10.4, 38 + hash(i + k) * 10, 8, 5.4), ['#d9c89a', '#b5523a', GREEN, '#c98d5a', C.bone][(i * 3 + k) % 5], { d: 1, clip: t }); steam(R, 44, 20, 3, 20); }
  mark(R, m || 'flower', 66, 68, 12, shade(a, .5));
});
plate('df_fry', 110, 5, (R, a, b, k, m) => {
  R.part(P().rp([6, 58, 102, 44, 106, 86, 14, 97], 4), C.paper, { d: 4 }); R.fill(P().poly([12, 84, 106, 72, 106, 80, 13, 92]), b, { a: .8 });
  const crumb = (s, x, y, w, h, c) => bits(R, s, x, y, w, h, 20, 2.3, [shade(c, .35), shade(c, -.3)], x);
  if (k === 0) for (const [x, y] of [[36, 52], [74, 46], [54, 26]]) { const s = R.part(P().ell(x, y, 25, 17), a, { d: 5 }); crumb(s, x - 22, y - 14, 44, 27, a); }
  else if (k === 1) for (let i = 0; i < 3; i++) { const x = 30 + i * 24, s = R.part(P().sm([x - 8, 76, x - 11, 42, x, 20, x + 11, 42, x + 8, 76]), a, { d: 4 }); crumb(s, x - 10, 26, 20, 46, a); R.part(P().poly([x - 7, 22, x - 1, 3, x + 3, 15, x + 11, 7, x + 6, 24]), '#c4543a', { d: 2 }); }
  else if (k === 2) for (let i = 0; i < 9; i++) box(R, 20 + i * 8, 14 + hash(i) * 18, 8, 54, i % 2 ? a : shade(a, .15), 2, 2);
  else { const s = R.part(P().sm([10, 48, 30, 16, 80, 12, 100, 44, 76, 72, 28, 76]), a, { d: 7 }); crumb(s, 14, 18, 82, 52, a); if (k === 4) for (let i = 0; i < 3; i++) R.line(P().m(36 + i * 16, 18).l(32 + i * 18, 72), OUTLINE, 2.2, { a: .5 }); }
  mark(R, m, 88, 82, 8, C.ink);
});
plate('df_mochi', 108, 4, (R, a, b, k, m) => {
  R.part(P().rp([3, 70, 54, 52, 105, 68, 92, 94, 16, 95], 9), GREEN, { d: 4 }); R.line(P().m(8, 76).q(54, 66, 100, 74), shade(GREEN, .4), 1.6, { a: .6 });
  const spots = k & 1 ? [[54, 50, 36]] : [[32, 60, 23], [76, 60, 23], [54, 32, 23]];
  for (const [x, y, r] of spots) { R.part(P().ell(x, y, r, r * .8), a, { d: r * .24 }); if (k === 2) bits(R, P().ell(x, y, r, r * .8), x - r, y - r, r * 2, r * 1.8, 18, 1.9, [b, shade(b, .3)], x); else if (k === 0) R.fill(P().ell(x, y - r * .28, r * .62, r * .3), b); glint(R, P().ell(x - r * .4, y - r * .42, r * .2, r * .11), .55); }
  if (k & 1) { mark(R, m || 'flower', 54, 46, 14, b); if (k === 3) R.part(P().rp([24, 54, 84, 54, 88, 74, 20, 74], 6), b, { d: 3 }); }
});
plate('df_shell', 112, 4, (R, a, b, k, m) => {
  const s = R.part(P().m(56, 97).l(40, 92).c(2, 70, -2, 30, 26, 14).q(56, -2, 86, 14).c(114, 30, 110, 70, 72, 92).z(), a, { d: 7 });
  const p = P(); for (let i = -4; i <= 4; i++) p.m(56, 94).q(56 + i * 10, 50, 56 + i * 12.4, 10 + Math.abs(i) * 6); R.line(p, shade(a, -.42), 2, { clip: s, a: .6 });
  R.part(P().ell(56, 50, 33, 27), BROTH, { d: 2 }); R.part(P().ell(56, 46, 24, 19), b, { d: 6 });
  if (k & 1) R.line(P().m(42, 38).l(70, 54).m(44, 52).l(66, 34), '#8a4f26', 3, { a: .7 }); else { R.part(P().ell(70, 58, 12, 7, false, -.5), '#d7763f', { d: 2 }); }
  if (k > 1) bits(R, null, 42, 34, 30, 24, 10, 2.6, [GREEN, '#87a35a'], k); else steam(R, 46, 22, 2, 16);
  mark(R, m, 56, 82, 7, C.ink);
});
plate('df_fish', 190, 5, (R, a, b, k, m) => {
  if (k === 1) { R.part(P().ell(95, 62, 92, 30), C.bone, { d: 4 }); R.line(P().ell(95, 62, 78, 23), C.blue, 2); }
  if (k === 4) R.part(P().rr(6, 26, 178, 56, 6), C.kraft, { d: 4 });
  const y = k === 1 ? 52 : 52, f = R.part(P().m(14, y).c(40, y - 42, 116, y - 32, 150, y - 4).l(180, y - 25).l(173, y).l(181, y + 24).l(150, y + 6).c(116, y + 32, 40, y + 38, 14, y).z(), a, { d: 9 });
  R.fill(P().ell(84, y + 20, 70, 14), shade(a, .42), { clip: f, a: .7 });
  if (k === 2) { R.part(P().sm([50, y - 15, 130, y - 6, 128, y + 5, 54, y + 14]), b, { d: 4 }); ribs(R, 60, y - 9, 8, 8.5, 17); } else if (k !== 3) ribs(R, 62, y - 20, 4, 17, 30, '#3f2a1c', 9, .7);
  else { R.tube(P().m(4, y + 2).l(188, y - 10), C.wood, 4); ribs(R, 62, y - 22, 5, 15, 34, '#3f2a1c', 5, .75); }
  R.line(P().e(45, y, 15, 24, -1.1, 1.1), shade(a, -.5), 2.2, { clip: f }); dot(R, 31, y - 7, 4.6, C.bone, 1); R.fill(P().circ(31, y - 7, 2), C.ink);
  if (k & 1) { R.part(P().ell(150, 78, 15, 9), b, { d: 3 }); } if (m) mark(R, m, 116, y + 3, 9, shade(a, -.6));
});
plate('df_cake', 112, 5, (R, a, b, k, m) => {
  if (k === 2) { for (let i = 0; i < 2; i++) { R.part(P().ell(56, 72 - i * 30, 46 - i * 4, 23), a, { d: 6 }); R.part(P().ell(56, 67 - i * 30, 38 - i * 4, 15), i ? a : b, { d: 2 }); } mark(R, m || 'wave', 56, 37, 14, shade(a, -.5)); return; }
  if (k === 3) { R.part(P().ell(56, 54, 48, 42), a, { d: 7 }); R.part(P().ell(56, 50, 20, 15), OUTLINE, { d: 2 }); R.part(P().sm([14, 38, 40, 14, 74, 13, 98, 40, 82, 48, 72, 36, 42, 36, 28, 50]), b, { d: 3 }); for (let i = 0; i < 8; i++) R.fill(P(i, 20 + i * 11, 26 + (i % 3) * 7).rect(18 + i * 11, 25 + (i % 3) * 7, 6, 2.2), ['#cf5a45', '#e3c35a', '#7ba0a8'][i % 3]); return; }
  R.part(P().poly([8, 44, 76, 18, 104, 34, 104, 74, 36, 94, 8, 82]), a, { d: 7 });
  R.part(P().poly([8, 44, 76, 18, 104, 34, 36, 58]), k === 1 ? b : shade(a, -.34), { d: 2 });
  R.line(P().m(36, 76).l(104, 56), b, k === 4 ? 9 : 4.5, { a: .9 }); R.line(P().m(36, 58).l(36, 94), OUTLINE, 1.2, { a: .5 }); if (k === 1) { dot(R, 62, 30, 8, '#b93a34'); } if (k === 4) { R.part(P().rp([6, 62, 38, 72, 38, 97, 6, 86], 2), C.paper, { d: 2 }); } mark(R, m, 70, 72, 8, shade(a, -.55));
});
plate('df_ice', 72, 4, (R, a, b, k, m) => {
  if (k & 1) { R.part(P().poly([14, 46, 58, 46, 37, 98]), '#c08d4e', { d: 5 }); R.line(P().m(20, 50).l(46, 74).m(52, 50).l(28, 74).m(32, 48).l(50, 62), shade('#c08d4e', -.4), 1.6); R.part(P().circ(36, 30, 26), a, { d: 7 }); if (k === 3) { R.part(P().circ(24, 24, 17), b, { d: 4 }); } R.part(P().sm([12, 42, 24, 50, 36, 43, 48, 51, 60, 42, 56, 36, 16, 36]), shade(a, .1), { d: 2 }); glint(R, P().ell(26, 18, 7, 4, false, -.5), .5); mark(R, m, 37, 30, 9, shade(a, -.5)); }
  else { box(R, 31, 72, 11, 26, C.kraft, 4, 2); const s = R.part(P().rp([12, 26, 24, 5, 50, 5, 62, 26, 62, 76, 12, 76], 9), a, { d: 7 }); R.fill(P().rect(8, k ? 44 : 50, 60, 34), b, { clip: s }); for (const x of [26, 44]) R.line(P().m(x, 18).l(x, 68), shade(a, -.35), 3, { a: .5 }); if (k) { R.fill(P().circ(56, 10, 11), '#1b2624'); } glint(R, P().rr(17, 24, 4, 34, 2), .5); mark(R, m, 37, 58, 9, C.bone); }
});
plate('df_mug', 98, 6, (R, a, b, k, m) => {
  const tall = k & 1, x = 12, w = 58, y = tall ? 22 : 36;
  if (k < 4) steam(R, 30, y - 4, 2, 20);
  if (k !== 3) R.tube(P().m(68, y + 14).c(96, y + 10, 94, 84, 66, 80), shade(a, -.1), 8);
  R.part(P().rp([x, y, x + w, y, x + w - 4, 95, x + 4, 95], k > 2 ? 14 : 7), a, { d: 8 });
  R.part(P().ell(x + w / 2, y + 2, w / 2, 9), shade(a, .2), { d: 1 }); R.part(P().ell(x + w / 2, y + 3, w / 2 - 5, 6), b, { d: 1 });
  if (k === 4) { for (const [u, v] of [[32, y - 2], [50, y]]) R.part(P().rp([u, v, u + 13, v - 4, u + 16, v + 8, u + 3, v + 10], 3), '#b9d2d2', { d: 2 }); } if (k === 5) { dot(R, 42, y, 11, C.bone, 2); dot(R, 32, y + 3, 7, C.bone, 1); }
  if (k === 2) R.part(P().ell(41, 94, 44, 6), shade(a, .15), { d: 2 });
  mark(R, m || 'wave', 41, 66, 13, shade(a, .55));
});
plate('df_kettle', 128, 4, (R, a, b, k, m) => {
  R.tube(P().m(30, 40).c(28, -8, 98, -8, 96, 40), k & 1 ? C.kraft : C.steelD, 6);
  R.part(P().sm([96, 46, 122, 30, 126, 38, 104, 78]), a, { d: 5 });
  const s = R.part(k > 1 ? P().rp([22, 36, 100, 36, 110, 90, 12, 90], 12) : P().sm([32, 38, 92, 38, 108, 68, 88, 94, 34, 94, 14, 68]), a, { d: 9 });
  R.part(P().ell(62, 38, 27, 8), shade(a, -.15), { d: 2 }); dot(R, 62, 28, 6.5, b);
  R.line(P().m(8, 78).q(62, 88, 116, 78), b, 5, { clip: s }); mark(R, m || 'leaf', 60, 62, 13, shade(a, .55)); if (k === 3) { box(R, 2, 78, 27, 18, b, 5); }
});
plate('df_glass', 70, 5, (R, a, b, k, m) => {
  R.tube(P().m(40, 60).l(56, 3), k & 1 ? b : C.bone, 4);
  const s = R.part(P().rp([10, 22, 60, 22, 54, 95, 16, 95], 5), '#a9bfb9', { d: 4 });
  R.fill(P().rect(8, k === 2 ? 46 : 32, 56, 66), a, { clip: s }); if (k > 2) R.fill(P().rect(8, 70, 56, 30), b, { clip: s, a: .85 });
  for (let i = 0; i < 7; i++) { if (k === 1) R.part(P().rp([18 + (i % 2) * 17, 34 + Math.floor(i / 2) * 13, 31 + (i % 2) * 17, 31 + Math.floor(i / 2) * 13, 33 + (i % 2) * 17, 42 + Math.floor(i / 2) * 13, 21 + (i % 2) * 17, 45 + Math.floor(i / 2) * 13], 2), '#c4d7d3', { d: 1, alpha: .7 }); else R.fill(P().circ(18 + hash(i + k) * 34, 42 + hash(i + 20) * 46, k === 3 ? 4.6 : 2.2), k === 3 ? '#2b2420' : '#eef4ec', { a: .75, clip: s }); }
  R.part(P().circ(58, 24, 11), k & 2 ? '#d98a3a' : '#c9b94d', { d: 2 }); R.line(P().m(58, 15).l(58, 33).m(50, 20).l(66, 29), C.bone, 1.4);
  glint(R, P().rr(16, 28, 4, 56, 2), .5); mark(R, m, 36, 80, 9, C.bone, { a: .9 });
});
plate('df_gourd', 76, 4, (R, a, b, k, m) => {
  const s = R.part(P().sm([38, 18, 54, 28, 48, 47, 66, 62, 64, 88, 38, 97, 12, 88, 10, 62, 28, 47, 22, 28]), a, { d: 8 });
  box(R, 31, 6, 14, 14, k & 1 ? C.brass : C.wood, 3);
  R.tube(P().m(24, 46).q(38, 52, 52, 46), b, 5.5); R.tube(P().m(50, 47).q(70, 42, 66, 20).q(62, 6, 46, 12), b, 3);
  if (k > 1) { const p = P(); for (let i = 0; i < 5; i++) p.m(10, 58 + i * 9).q(38, 66 + i * 9, 66, 58 + i * 9); R.line(p, b, 2.2, { clip: s, a: .7 }); }
  mark(R, m || 'maple', 38, 73, 13, shade(a, k > 1 ? .55 : -.5)); glint(R, P().ell(24, 66, 4, 11, false, .2), .35);
});
plate('df_maki', 124, 4, (R, a, b, k, m) => {
  R.part(P().rr(3, 72, 118, 18, 4), C.wood, { d: 4 }); for (const x of [16, 94]) box(R, x, 87, 13, 9, shade(C.wood, -.3), 1, 2);
  if (k < 2) {
    const at = k ? [[43, 20, 19], [81, 20, 19], [23, 52, 20], [61, 52, 20], [99, 52, 20]] : [[23, 52, 20], [61, 52, 20], [99, 52, 20]], cols = [b, '#c1564a', GREEN], rice = P(), core = [P(), P(), P()];
    at.forEach(([x, y, r], i) => { R.part(P().circ(x, y, r), NORI, { d: 4 }); rice.m(x + r * .8, y).circ(x, y, r * .8); core[k ? i % 3 : 0].m(x + r * .36, y).circ(x, y, r * .36); });
    R.part(rice, a, { d: 1 }); core.forEach((c, i) => { if (k || !i) R.part(c, cols[i], { d: 1 }); });
  }
  else for (let i = 0; i < 2; i++) { const x = 8 + i * 56; R.part(P().rr(x, 46, 52, 28, 11), a, { d: 4 }); R.part(P().sm([x - 3, 50, x + 12, 28, x + 46, 30, x + 56, 52, x + 28, 56]), b, { d: 5 }); ribs(R, x + 12, 35, 4, 9, 16, C.bone, 5, .6); if (k === 3) box(R, x + 20, 30, 12, 44, NORI, 1, 2); }
  mark(R, m, 110, 81, 6, C.bone);
});
plate('df_curry', 136, 4, (R, a, b, k, m) => {
  R.part(P().ell(68, 56, 65, 39), C.bone, { d: 6 }); R.line(P().ell(68, 54, 56, 31), m ? C.blue : C.medred, 2);
  const q = P().ell(68, 54, 51, 28), r = R.part(P().sm([20, 50, 40, 26, 72, 30, 76, 54, 62, 78, 30, 74]), RICE, { d: 4 }); bits(R, r, 20, 28, 56, 48, 26, 2, ['#fffaf0', '#cfc6ae'], 4);
  R.part(P().sm([62, 32, 96, 28, 118, 52, 98, 80, 62, 80, 70, 56]), a, { d: 4 });
  for (let i = 0; i < 5; i++) R.part(P().ell(80 + hash(i) * 28, 42 + hash(i + 30) * 28, 6.4, 5), i % 2 ? b : shade(b, .25), { d: 2, clip: q });
  if (k & 1) { R.part(P().sm([22, 42, 54, 24, 66, 48, 36, 66]), '#b87b3c', { d: 4 }); ribs(R, 32, 36, 4, 9, 22, OUTLINE, 5); } if (k > 1) { dot(R, 44, 44, 14, C.bone); dot(R, 44, 44, 6.5, '#dd9a34', 1); }
  R.tube(P().m(108, 84).l(130, 62), C.steelL, 4); R.part(P().ell(105, 87, 9, 6, false, -.7), C.steelL, { d: 2 }); mark(R, m, 30, 86, 6, C.ink);
});

plate('df_ika', 168, 2, (R, a, b, k, m) => {       // a squid, stuffed with rice or split and grilled
  for (let i = 0; i < 6; i++) { const y = 30 + i * 8; R.tube(P().m(108, 50 + (i - 2.5) * 5).q(138, y - 4 + (i % 2) * 8, 156 + (i % 3) * 4, y + (i - 2.5) * 4), i % 2 ? shade(a, .14) : a, 5.4); }
  R.part(P().poly([46, 22, 8, 50, 46, 78, 58, 50]), shade(a, -.12), { d: 4 });
  const s = R.part(P().m(14, 50).c(40, 18, 96, 22, 112, 34).q(120, 50, 112, 66).c(96, 78, 40, 82, 14, 50).z(), a, { d: 9 });
  if (k) { const p = P(); for (let i = 0; i < 4; i++) p.m(46 + i * 15, 26).l(42 + i * 15, 74); R.line(p, '#5a2f22', 3, { clip: s, a: .6 }); R.line(P().m(20, 52).q(60, 44, 106, 54), C.amber, 3.4, { clip: s, a: .7 }); }
  else { const c = R.part(P().ell(104, 50, 10, 17), b, { d: 2 }); bits(R, c, 96, 36, 16, 28, 16, 2, ['#fff8e6', '#c9bd9f'], 3); R.line(P().m(88, 27).l(92, 73), C.kraft, 2.4, { a: .8 }); }
  dot(R, 97, 34, 4.4, C.bone, 1); R.fill(P().circ(98, 34, 2), C.ink); mark(R, m, 62, 50, 9, shade(a, -.5)); glint(R, P().ell(46, 36, 14, 3.4, false, -.2), .4);
});
plate('df_roast', 136, 3, (R, a, b, k, m) => {     // a whole bird, two legs, a smoked breast in slices
  R.part(P().ell(68, 78, 64, 17), C.bone, { d: 5 }); R.line(P().ell(68, 77, 54, 12), C.blue, 1.8);
  if (k === 0) {
    R.part(P().sm([22, 62, 34, 34, 66, 22, 100, 32, 116, 58, 96, 80, 44, 82]), a, { d: 11 });
    R.part(P().sm([72, 58, 92, 40, 116, 50, 112, 70, 88, 76]), shade(a, .1), { d: 6 }); R.tube(P().m(112, 54).l(128, 40), C.bone, 6); dot(R, 129, 37, 5, C.bone, 2); dot(R, 124, 43, 4, C.bone, 2);
    R.part(P().sm([34, 52, 52, 44, 66, 56, 50, 70, 36, 66]), shade(a, .06), { d: 5 }); glint(R, P().ell(58, 31, 15, 4, false, -.1), .45); for (const x of [14, 30, 104]) R.part(P().ell(x, 80, 9, 5, false, .4), GREEN, { d: 2 });
  } else if (k === 1) for (const [x, y] of [[20, 0], [62, 6]]) { R.tube(P().m(x + 40, y + 30).l(x + 58, y + 8), C.bone, 6.4); dot(R, x + 60, y + 4, 5, C.bone, 2); R.part(P().sm([x, y + 56, x + 6, y + 34, x + 28, y + 24, x + 46, y + 34, x + 38, y + 60, x + 16, y + 70]), a, { d: 9 }); glint(R, P().ell(x + 20, y + 36, 9, 3.4, false, -.4), .5); }
  else for (let i = 4; i >= 0; i--) { const x = 20 + i * 18; R.part(P().ell(x + 12, 54 - i * 2, 18, 25, false, .24), shade(a, -.1), { d: 4 }); R.part(P().ell(x + 9, 55 - i * 2, 14, 20, false, .24), b, { d: 2 }); }
  mark(R, m, 22, 84, 6, C.ink);
});
plate('df_gyoza', 124, 3, (R, a, b, k, m) => {     // dumplings with a crust, spring rolls, a folded omelette
  R.part(P().ell(62, 72, 59, 22), C.bone, { d: 5 }); R.line(P().ell(62, 71, 50, 16), C.medteal, 1.8);
  if (k === 0) { R.part(P().ell(62, 64, 50, 20), b, { d: 2, alpha: .9 }); for (const [x, y] of [[36, 50], [66, 42], [92, 54], [54, 68]]) { R.part(P().m(x - 22, y + 8).c(x - 20, y - 20, x + 20, y - 20, x + 22, y + 8).q(x, y + 16, x - 22, y + 8).z(), a, { d: 5 }); R.line(P().m(x - 15, y - 3).l(x - 11, y + 2).m(x - 7, y - 9).l(x - 5, y - 3).m(x + 1, y - 11).l(x + 1, y - 5).m(x + 9, y - 9).l(x + 7, y - 3).m(x + 16, y - 3).l(x + 12, y + 2), shade(a, -.45), 1.8); } }
  else if (k === 1) for (const [x, y] of [[20, 60], [34, 46], [48, 32]]) { box(R, x, y, 66, 18, a, 8, 5); R.part(P().ell(x + 63, y + 9, 5, 8), b, { d: 1 }); }
  else { R.part(P().sm([14, 58, 30, 34, 78, 26, 110, 46, 100, 72, 40, 78]), a, { d: 9 }); R.line(P().m(30, 52).q(50, 40, 66, 52).q(82, 62, 98, 46), b, 6, { a: .95 }); }
  mark(R, m, 104, 82, 6, C.ink);
});
plate('df_fair', 82, 3, (R, a, b, k, m) => {       // from a night stall: candy floss, a candied apple, shaved ice
  if (k === 0) { R.tube(P().m(41, 60).l(41, 98), C.wood, 4.4); R.part(P().sm([41, 4, 62, 10, 76, 28, 72, 50, 56, 64, 41, 70, 24, 64, 9, 50, 6, 28, 20, 10]), a, { d: 9 }); const p = P(); p.m(20, 28).q(40, 14, 60, 26).m(14, 42).q(40, 30, 68, 42).m(22, 56).q(42, 46, 60, 55); R.line(p, shade(a, .45), 3.4, { a: .65 }); mark(R, m, 41, 40, 11, b, { a: .75 }); }
  else if (k === 1) { R.tube(P().m(41, 56).l(41, 98), C.kraft, 4.6); dot(R, 41, 38, 31, a, 9); R.part(P().sm([14, 50, 26, 62, 41, 60, 56, 66, 68, 50, 60, 58, 41, 56, 24, 58]), b, { d: 2 }); glint(R, P().ell(29, 24, 9, 5.5, false, -.6), .75); R.fill(P().ell(44, 9, 6, 3), OUTLINE); }
  else { R.part(P().sm([10, 52, 20, 26, 41, 6, 62, 26, 72, 52]), C.bone, { d: 6 }); R.part(P().sm([18, 42, 28, 20, 41, 8, 54, 20, 64, 42, 54, 38, 46, 50, 38, 38, 28, 48]), b, { d: 2 }); R.part(P().rp([8, 50, 74, 50, 62, 82, 20, 82], 5), a, { d: 5 }); box(R, 26, 80, 30, 12, a, 3); R.tube(P().m(58, 30).l(78, 8), C.steelL, 4); mark(R, m, 41, 66, 9, C.bone); }
});
plate('df_basket', 138, 2, (R, a, b, k, m) => {
  R.tube(P().m(18, 52).c(22, -10, 116, -10, 120, 52), shade(a, -.15), 6);
  const list = k ? [[32, 40, 18, GREEN], [58, 30, 20, '#87a35a'], [88, 32, 19, GREEN], [108, 44, 15, '#a9bd6a'], [74, 44, 13, b], [44, 48, 11, b]] : [[32, 42, 16, '#c9452f'], [60, 32, 19, '#e0a03a'], [90, 34, 18, '#8fae4a'], [110, 46, 13, '#7a4a7a'], [76, 48, 13, b], [46, 50, 12, '#e6c65a']];
  for (const [x, y, r, c] of list) { dot(R, x, y, r, c, 5); glint(R, P().ell(x - r * .4, y - r * .4, r * .28, r * .16), .5); }
  const s = R.part(P().rp([8, 52, 130, 52, 116, 94, 22, 94], 7), a, { d: 7 });
  const p = P(); for (let i = 0; i < 9; i++) p.m(14 + i * 14, 52).l(20 + i * 12.4, 94); p.m(8, 66).l(130, 66).m(12, 80).l(126, 80); R.line(p, shade(a, -.42), 1.9, { clip: s, a: .7 });
  box(R, 5, 48, 128, 9, shade(a, .12), 4, 3); mark(R, m, 69, 74, 11, C.bone);
});
plate('df_block', 100, 2, (R, a, b, k, m) => {     // a block of ice in its tongs, bean curd on a plate
  if (k) { R.part(P().ell(50, 80, 48, 16), C.bone, { d: 4 }); R.line(P().ell(50, 79, 39, 11), C.blue, 1.8); }
  const y = k ? 4 : 10;
  R.part(P().poly([12, 34 + y, 56, 20 + y, 90, 32 + y, 88, 68 + y, 46, 82 + y, 12, 66 + y]), a, { d: 8 });
  R.part(P().poly([12, 34 + y, 56, 20 + y, 90, 32 + y, 46, 47 + y]), shade(a, .3), { d: 2 }); R.line(P().m(46, 47 + y).l(46, 82 + y), shade(a, -.35), 1.5, { a: .6 });
  if (!k) { R.line(P().m(58, 52 + y).l(70, 64 + y).l(66, 74 + y).m(22, 46 + y).l(32, 58 + y), '#eef6f4', 2.2, { a: .8 }); R.tube(P().m(28, 2).q(6, 22, 11, 52).m(72, 2).q(98, 22, 90, 54), C.steelD, 5); dot(R, 50, 12, 5, C.steelD); R.tube(P().m(28, 2).l(50, 12).l(72, 2), C.steelD, 4.4); mark(R, m, 30, 64 + y, 8, shade(a, -.5)); }
  else { bits(R, null, 42, 27 + y, 22, 10, 14, 2.8, [b, GREEN], 5); R.part(P().sm([60, 34 + y, 84, 33 + y, 80, 50 + y, 72, 44 + y, 64, 52 + y]), '#3a2620', { d: 2, alpha: .85 }); }
});
plate('df_vial', 74, 3, (R, a, b, k, m) => {       // the little fish of the lunch box, dew under a cork, a meal in one capsule
  if (k === 0) { box(R, 28, 2, 18, 15, b, 4); const s = R.part(P().m(37, 14).c(70, 26, 62, 62, 44, 74).l(58, 96).l(37, 88).l(16, 96).l(30, 74).c(12, 62, 4, 26, 37, 14).z(), '#c9d2c4', { d: 7 }); R.fill(P().rect(2, 36, 70, 36), a, { clip: s }); dot(R, 28, 28, 3.6, C.ink, 0); R.line(P().e(37, 42, 11, 7, .3, 2.8).e(37, 54, 9, 6, .3, 2.8), shade(a, .5), 2, { a: .6 }); glint(R, P().ell(23, 42, 3, 13, false, .15), .5); }
  else if (k === 1) { box(R, 27, 4, 20, 17, C.kraft, 4); const s = R.part(P().sm([28, 20, 46, 20, 48, 36, 64, 54, 64, 84, 37, 97, 10, 84, 10, 54, 26, 36]), '#b3cdcc', { d: 6 }); R.fill(P().rect(4, 60, 68, 40), a, { clip: s, a: .9 }); R.line(P().m(10, 60).q(37, 66, 64, 60), C.bone, 2, { clip: s, a: .7 }); for (const [x, y, r] of [[18, 30, 5], [60, 34, 4], [56, 22, 3]]) dot(R, x, y, r, '#cfe5e6', 1); R.tube(P().m(25, 34).q(37, 40, 49, 34), b, 4); mark(R, m, 37, 74, 11, C.bone); glint(R, P().ell(19, 64, 3, 12, false, .1), .55); }
  else { R.part(P().ell(37, 86, 30, 10), C.gunD, { d: 4 }); const q = () => P(.5, 37, 46); R.part(q().rr(21, 6, 32, 42, 16), a, { d: 7 }); R.part(q().rr(21, 42, 32, 42, 16), b, { d: 7 }); R.fill(q().rect(21, 41, 32, 9), shade(a, -.1)); glint(R, q().rr(26, 14, 4, 54, 2), .55); mark(R, m, 30, 62, 8, C.ink); }
});

// ---------------------------------------------------------------- small tools
plate('df_hand', 130, 4, (R, a, b, k, m) => {      // mallet in cloth, horseshoe magnet, spoon handle, file
  if (k === 0) { R.tube(P().m(14, 90).l(82, 36), a, 11); R.part(P(.66, 88, 32).rr(62, 12, 52, 38, 8), shade(a, -.2), { d: 7 }); R.part(P(.66, 88, 32).rr(92, 9, 26, 44, 9), b, { d: 5 }); R.line(P(.66, 88, 32).m(98, 11).l(98, 51).m(106, 11).l(106, 51), shade(b, -.4), 1.7); R.tube(P().m(93, 64).q(104, 74, 98, 86), b, 3.4); }
  else if (k === 1) { R.line(P().m(24, 90).l(24, 46).c(24, 11, 106, 11, 106, 46).l(106, 90), OUTLINE, 30); R.line(P().m(24, 88).l(24, 46).c(24, 11, 106, 11, 106, 46).l(106, 88), a, 25); R.line(P().m(20, 68).l(20, 44).c(20, 18, 50, 12, 74, 14), shade(a, .4), 4, { a: .6, cap: 'round' }); box(R, 11, 70, 26, 24, b, 2, 4); box(R, 93, 70, 26, 24, b, 2, 4); mark(R, m, 65, 20, 7.5, C.bone); R.line(P().m(50, 92).l(58, 80).l(66, 92).l(74, 80).l(82, 92), C.flare, 2.6, { a: .75 }); }
  else if (k === 2) { R.tube(P().m(10, 84).l(84, 34), a, 8); R.part(P(-.6, 98, 25).ell(98, 25, 23, 15), a, { d: 6 }); R.fill(P(-.6, 98, 25).ell(98, 26, 16, 9), shade(a, -.35)); R.part(P().poly([2, 92, 14, 74, 24, 82, 10, 96]), C.steelL, { d: 3 }); R.tube(P().m(38, 64).l(56, 53), b, 11); }
  else { R.part(P().rp([6, 58, 92, 20, 99, 34, 12, 74], 3), C.steel, { d: 4 }); const p = P(); for (let i = 0; i < 12; i++) p.m(16 + i * 6.6, 56 - i * 2.9).l(21 + i * 6.6, 66 - i * 2.9); R.line(p, OUTLINE, 1.5, { a: .55 }); R.tube(P().m(98, 26).l(124, 15), a, 13); R.part(P().rp([30, 78, 104, 50, 109, 62, 35, 92], 3), C.steelD, { d: 4 }); R.tube(P().m(106, 55).l(126, 48), b, 11); }
});
plate('df_worn', 104, 4, (R, a, b, k, m) => {      // bound on: eye patch, strap with a buckle, knitted band, dressing of leather
  if (k === 0) { R.tube(P().m(4, 20).q(40, 28, 52, 34).q(74, 20, 100, 10), b, 4.4); R.tube(P().m(22, 52).q(4, 52, 3, 74).m(82, 48).q(102, 52, 100, 74), b, 4); R.part(P().sm([18, 38, 52, 26, 86, 36, 84, 64, 54, 92, 24, 68]), a, { d: 7 }); R.line(P().sm([26, 42, 52, 33, 79, 41, 77, 62, 54, 83, 31, 64]), shade(a, .4), 1.6, { a: .6, dash: [4, 3] }); mark(R, m, 53, 56, 13, b); glint(R, P().ell(36, 40, 9, 3, false, -.4), .35); }
  else if (k === 1) { R.line(P().ell(50, 50, 38, 33), OUTLINE, 23); R.line(P().ell(50, 50, 38, 33), a, 18); R.line(P().ell(50, 50, 38, 33), shade(a, .4), 1.5, { dash: [4, 4], a: .6 }); R.part(P().rr(2, 42, 28, 32, 4), b, { d: 4 }); R.fill(P().rr(9, 49, 14, 18, 2), OUTLINE); R.tube(P().m(16, 58).l(32, 58), C.steelL, 3.4); R.part(P().sm([62, 76, 88, 80, 101, 92, 84, 97, 58, 90]), a, { d: 3 }); for (const x of [72, 82]) dot(R, x, 87, 2.2, OUTLINE, 0); }
  else { const s = R.part(P().rp([20, 8, 84, 8, 90, 50, 82, 94, 22, 94, 14, 50], 9), a, { d: 8 }); const p = P(); for (let i = 0; i < (k === 2 ? 9 : 4); i++) { const y = k === 2 ? 14 + i * 9.5 : 18 + i * 21; p.m(12, y).q(52, y + 7, 92, y); } R.line(p, k === 2 ? shade(a, -.34) : b, k === 2 ? 2.2 : 6, { clip: s, a: .85 }); if (k === 2) { for (const y of [10, 82]) box(R, 17, y, 70, 10, b, 4, 2); } else for (const y of [30, 72]) box(R, 74, y - 7, 15, 14, C.brass, 2, 3); R.part(P().circ(52, 50, 15), shade(a, .18), { d: 3 }); mark(R, m, 52, 50, 11, k === 2 ? b : C.ink); }
});
plate('df_brush', 142, 4, (R, a, b, k, m) => {
  R.tube(P().m(6, 78).l(66, 62), a, 13); R.part(P().poly([62, 54, 104, 42, 108, 62, 67, 73]), C.steelL, { d: 4 });
  const p = P(); for (let i = 0; i < 13; i++) p.m(68 + i * 3, 52 - i * .8).l(64 + i * 4.4, (k & 1 ? 26 : 32) - i); R.line(p, k & 1 ? C.brass : C.bone, 2.5);
  if (k > 1) { box(R, 104, 24, 32, 70, b, 6, 6); box(R, 112, 9, 16, 17, C.steelL, 3); R.part(P().rr(108, 46, 24, 28, 2), C.paper, { d: 1 }); mark(R, m || 'drop', 120, 60, 8, C.ink); }
  else { R.part(P().rr(104, 54, 34, 40, 5), b, { d: 5 }); mark(R, m || 'gear', 121, 74, 11, C.bone); }
});
plate('df_kit', 184, 5, (R, a, b, k, m) => {       // an opened roll with a row of tools
  R.part(P().rp([6, 14, 176, 10, 180, 90, 8, 94], 6), a, { d: 7 }); R.fill(P().rect(10, 56, 166, 34), shade(a, -.3), { a: .75 });
  const n = 5 + (k % 3), rod = P(), bar = P(), head = P(), ring = P(), grip = [P(), P()];
  for (let i = 0; i < n; i++) {
    const x = 22 + i * (146 / n), c = (i + k) % 3, top = 24 + hash(i + k) * 10;
    (c === 2 ? bar : rod).m(x, 60).l(x, top);
    if (c === 0) ring.m(x + 5.6, top - 3).circ(x, top - 3, 5.6); else if (c === 2) head.rr(x - 7, 16, 14, 12, 2); else head.rr(x - 3.4, top - 5, 6.8, 9, 2);
    grip[i % 2].rr(x - 6, 58, 12, 26, 4);
  }
  R.tube(rod, C.steelL, 4.4); R.tube(bar, C.brass, 7); R.line(ring, C.steelL, 3); R.part(head, C.steel, { d: 2 });
  R.part(grip[0], shade(b, -.3), { d: 3 }); R.part(grip[1], b, { d: 3 });
  R.line(P().m(10, 56).l(177, 53), C.bone, 1.6, { dash: [5, 4], a: .6 }); if (m) { R.part(P().rr(150, 66, 24, 22, 2), C.paper, { d: 1 }); mark(R, m, 162, 77, 8, C.ink); }
  if (k > 2) R.tube(P().m(4, 50).q(-2, 74, 14, 97), b, 4);
});
plate('df_picker', 152, 4, (R, a, b, k, m) => {    // a pistol-shaped or motor-driven pick
  R.tube(P().m(96, 32).l(148, k & 1 ? 26 : 32), C.steelL, 3.6); if (k & 1) R.tube(P().m(96, 40).l(138, 44).l(140, 38), C.steelL, 3);
  box(R, 20, 14, 82, 36, a, 9, 6); R.part(P().rp([24, 44, 56, 44, 48, 95, 14, 92], 7), b, { d: 5 }); ribs(R, 24, 56, 4, 6, 30, OUTLINE, -3);
  R.tube(P().m(60, 50).q(64, 68, 54, 72), C.steelD, 4); R.line(P().m(58, 76).q(82, 76, 80, 50), C.gunD, 4.5);
  if (k > 1) { R.part(P().rr(50, 20, 34, 17, 3), C.ink, { d: 2 }); R.line(P().m(54, 30).l(61, 30).l(65, 24).l(70, 34).l(80, 28), '#8fd0a8', 2); } else dot(R, 78, 32, 9, C.brass); seal(R, m, 34, 31, 8, a);
});
plate('df_ring', 106, 4, (R, a, b, k, m) => {
  R.line(P().circ(53, 26, 20), C.steelL, 6);
  const n = 3 + (k & 1);
  for (let i = 0; i < n; i++) {
    const t = (i - (n - 1) / 2) * .46, s = P(t, 53, 44), c = [C.brass, a, C.steelL, b][(i + k) % 4];
    R.part(P(t, 53, 44).rr(46, 42, 14, 20, 6), c, { d: 3 }); R.part(P(t, 53, 44).rr(50, 60, 6.5, 34, 1), c, { d: 2 }); R.part(P(t, 53, 44).rect(56, 78, 8, 5).rect(56, 87, 6, 5), c, { d: 1 }); void s;
  }
  if (k > 1) { R.part(P().rp([62, 6, 98, 10, 96, 36, 60, 32], 4), C.paper, { d: 2 }); mark(R, m || 'key', 79, 21, 9, C.ink); } else seal(R, m, 53, 12, 9, a);
});
plate('df_ear', 112, 4, (R, a, b, k, m) => {       // to listen to a lock
  R.tube(P().m(18, 6).q(14, 40, 42, 50).q(66, 40, 62, 6), C.steelL, 4.6); for (const x of [18, 62]) dot(R, x, 7, 6, b);
  R.tube(P().m(42, 50).c(44, 104, 100, 96, 88, 56), k & 1 ? b : C.rubber, 6);
  dot(R, 86, 42, 21, a, 5); dot(R, 86, 42, 13.5, C.steelL, 3); mark(R, m || 'eye', 86, 42, 9, C.ink); if (k > 1) { box(R, 6, 60, 34, 34, a, 5); dot(R, 23, 74, 9, C.bone); R.line(P().m(23, 74).l(28, 67), C.medred, 2); }
});
plate('df_plates', 122, 5, (R, a, b, k, m) => {
  const n = 2 + (k % 3);
  for (let i = n - 1; i >= 0; i--) { const x = 8 + i * 9, y = 20 + i * -5 + 6; R.part(k & 1 ? P().rp([x + 14, y, x + 66, y, x + 78, y + 15, x + 70, 88 - i * 6, x + 10, 88 - i * 6, x, y + 15], 6) : P().rr(x, y, 78, 62 - i * 2, 7), i % 2 ? shade(a, .2) : a, { d: 5 }); }
  for (const [x, y] of [[20, 37], [72, 37], [20, 76], [72, 76]]) dot(R, x, y, 3.4, C.steelL, 1);
  mark(R, m || 'shield', 46, 56, 13, shade(a, .5)); R.tube(P().m(86, 92).c(120, 96, 122, 52, 98, 46), b, 6); dot(R, 98, 92, 11, b); R.fill(P().circ(98, 92, 4), OUTLINE);
});
plate('df_torch', 118, 4, (R, a, b, k, m) => {
  box(R, 12, 36, 44, 59, a, k & 1 ? 16 : 7, 7); R.fill(P().rect(12, 62, 44, 14), b); mark(R, m || 'flame', 34, 69, 8, C.bone);
  box(R, 24, 22, 20, 17, C.gunD, 3); R.tube(P().m(34, 24).q(36, 8, 78, 18), C.steelL, 6); box(R, 74, 10, 20, 15, C.brass, 3);
  R.part(P().m(94, 12).q(116, 14, 117, 21).q(108, 27, 94, 24).z(), '#86b6c8', { d: 1 }); R.fill(P().ell(99, 18, 6, 3), C.goldL); dot(R, 52, 24, 6.5, b);
  if (k > 1) { R.line(P().m(66, 92).c(66, 50, 112, 50, 108, 90).c(104, 100, 80, 96, 82, 78), C.steelL, 3.4); }
});
plate('df_kintsugi', 104, 4, (R, a, b, k, m) => {  // powder, glue and a fine brush: things that are mended and not thrown away
  R.part(P().ell(40, 66, 36, 26), a, { d: 7 }); R.part(P().ell(40, 58, 30, 15), b, { d: 2 }); bits(R, P().ell(40, 58, 30, 15), 12, 46, 56, 24, 22, 2.4, [C.goldL, shade(b, .3)], k);
  R.tube(P().m(52, 54).l(94, 8), C.wood, 5); R.part(P().poly([44, 62, 50, 50, 58, 56, 50, 66]), C.ink, { d: 1 });
  if (k & 1) { box(R, 68, 56, 32, 38, shade(a, .15), 4, 4); R.part(P().rr(72, 64, 24, 18, 2), C.paper, { d: 1 }); } else { box(R, 74, 62, 22, 32, b, 6, 4); box(R, 79, 52, 12, 12, C.gunD, 2); }
  mark(R, m || 'star', k & 1 ? 84 : 85, k & 1 ? 73 : 78, 7.5, C.ink);
});
plate('df_parts', 104, 5, (R, a, b, k, m) => {     // springs in a tray, resin cloth, oily rag, waxed thread, cloth tape
  if (k === 0) { box(R, 6, 30, 92, 62, a, 6, 6); R.fill(P().rr(12, 37, 80, 48, 3), shade(a, -.5)); const p = P(); for (const [x, y, n, h] of [[20, 44, 6, 12], [56, 42, 5, 16], [22, 66, 5, 14], [56, 68, 6, 11]]) for (let i = 0; i < n; i++) p.m(x + i * 5.4, y).l(x + i * 5.4 + 3.4, y + h); R.line(p, C.steelL, 3); R.line(P().circ(85, 48, 4).m(87, 76).circ(83, 76, 4), b, 2.6); mark(R, m, 52, 89, 4, C.bone); }
  else if (k === 1) { R.part(P().poly([6, 40, 62, 26, 76, 76, 18, 92]), a, { d: 5 }); R.part(P().poly([6, 40, 62, 26, 65, 40, 10, 54]), shade(a, .16), { d: 2 }); const p = P(); for (let i = 0; i < 6; i++) p.m(14 + i * 9, 56 - i * 2).l(20 + i * 9, 88 - i * 2); R.line(p, shade(a, -.35), 1.3, { a: .6 }); box(R, 64, 38, 34, 52, b, 6, 6); R.part(P().ell(81, 38, 17, 6), C.gunD, { d: 1 }); R.tube(P().m(82, 38).l(94, 6), C.wood, 4.4); R.part(P().rr(69, 54, 24, 22, 2), C.paper, { d: 1 }); mark(R, m, 81, 65, 8, C.ink); }
  else if (k === 2) { R.part(P().sm([10, 32, 30, 14, 52, 26, 78, 12, 96, 36, 86, 60, 94, 84, 62, 92, 36, 84, 12, 92, 18, 62]), a, { d: 8 }); R.line(P().m(30, 18).q(44, 46, 30, 80).m(78, 16).q(58, 50, 74, 86), shade(a, -.35), 2, { a: .6 }); for (const [x, y, r] of [[44, 48, 12], [70, 64, 9], [28, 70, 6]]) R.fill(P().ell(x, y, r, r * .7, false, .4), shade(b, -.3), { a: .75 }); for (const y of [34, 50, 66]) dot(R, 54, y, 2.8, C.bone, 1); }
  else if (k === 3) { box(R, 24, 10, 56, 13, C.wood, 3, 3); box(R, 24, 80, 56, 13, C.wood, 3, 3); box(R, 31, 22, 42, 60, a, 5, 7); ribs(R, 32, 26, 9, 6, 40, '#000', 0, .18); const p = P(); for (let y = 27; y < 80; y += 6) p.m(31, y).l(73, y + 4); R.line(p, shade(a, -.4), 1.6, { a: .7 }); R.tube(P().m(72, 70).c(94, 74, 100, 44, 88, 30), a, 2.6); R.tube(P().m(92, 42).l(84, 8), C.steelL, 3.2); mark(R, m, 52, 52, 10, b); }
  else { R.part(P().poly([52, 74, 100, 66, 100, 88, 52, 92]), shade(a, .12), { d: 3 }); R.part(P().ell(46, 50, 41, 41), a, { d: 9 }); R.part(P().ell(46, 50, 21, 21), b, { d: 3 }); R.fill(P().ell(46, 50, 15, 15), OUTLINE); R.line(P().ell(46, 50, 33, 33), shade(a, -.3), 1.6, { a: .6 }); mark(R, m, 80, 79, 7, C.ink); }
});
plate('df_oiler', 76, 5, (R, a, b, k, m) => {      // candle stub, grease, needle oiler, squirt can, acid
  if (k === 0) { R.glow(38, 20, 22, '#f0b050', .4); R.part(P().ell(38, 86, 33, 10), C.steelL, { d: 3 }); R.part(P().sm([18, 44, 30, 38, 48, 40, 58, 46, 58, 84, 18, 84]), a, { d: 7 }); R.part(P().sm([14, 66, 22, 50, 26, 84, 16, 86]), shade(a, .14), { d: 2 }); R.tube(P().m(38, 42).l(39, 32), C.ink, 2.6); R.fill(P().m(39, 8).c(52, 24, 46, 34, 39, 35).c(31, 34, 28, 24, 39, 8).z(), b); R.fill(P().ell(39, 29, 3, 5), C.goldL); }
  else if (k === 1) { R.part(P().ell(38, 30, 35, 16, false, -.1), C.steelL, { d: 5 }); mark(R, m, 38, 29, 10, shade(C.steel, -.5)); box(R, 4, 56, 68, 34, a, 10, 7); R.part(P().ell(38, 57, 34, 13), C.steelL, { d: 2 }); R.part(P().ell(38, 57, 28, 9.5), b, { d: 2 }); R.line(P().m(22, 58).q(34, 50, 42, 57).q(50, 64, 58, 54), shade(b, -.3), 2.6, { a: .7 }); }
  else if (k === 2) { const q = () => P(.5, 38, 50); R.tube(q().m(38, 0).l(38, 20), C.steelL, 2.6); R.part(q().poly([31, 30, 35, 17, 41, 17, 45, 30]), C.brass, { d: 3 }); R.part(q().rr(28, 28, 20, 66, 6), a, { d: 6 }); R.fill(q().rr(33, 40, 10, 34, 4), b); glint(R, q().rr(31, 34, 2.6, 52, 1), .5); dot(R, 62, 12, 3.4, b, 1); }
  else if (k === 3) { R.tube(P().m(38, 44).l(58, 4), C.steelL, 4.4); R.part(P().poly([24, 54, 34, 36, 46, 36, 54, 54]), C.brass, { d: 4 }); R.part(P().sm([10, 62, 20, 52, 58, 52, 67, 62, 67, 86, 58, 94, 20, 94, 10, 86]), a, { d: 8 }); R.line(P().m(10, 64).l(67, 64).m(10, 84).l(67, 84), b, 3); mark(R, m, 38, 74, 9, C.bone); glint(R, P().rr(16, 62, 4, 22, 2), .4); }
  else { box(R, 27, 4, 22, 15, C.gunD, 4); const s = R.part(P().rp([30, 18, 46, 18, 46, 38, 72, 90, 64, 97, 12, 97, 4, 90, 30, 38], 4), '#a9bfb9', { d: 5 }); R.fill(P().rect(0, 64, 76, 36), a, { clip: s }); for (const [x, y, r] of [[30, 74, 3.4], [46, 82, 4.4], [38, 58, 2.6], [24, 86, 2.4]]) R.fill(P().circ(x, y, r), shade(a, .5), { a: .8 }); R.part(P().poly([38, 66, 54, 91, 22, 91]), C.goldL, { d: 1 }); mark(R, m || 'warn', 38, 83, 8, C.ink); }
});
plate('df_tub', 142, 2, (R, a, b, k, m) => {       // the humming wash tub, the crucible with its spout
  if (k === 0) { box(R, 8, 34, 126, 58, a, 8, 9); R.part(P().rr(14, 30, 114, 18, 6), C.steelL, { d: 3 }); R.fill(P().rr(20, 33, 102, 12, 4), b); R.line(P().m(24, 38).q(36, 33, 48, 38).q(60, 43, 72, 38).q(84, 33, 96, 38).q(108, 43, 118, 38), C.bone, 2, { a: .8 }); R.tube(P().m(40, 34).q(40, 6, 71, 6).q(102, 6, 102, 34), C.steelL, 4); R.part(P().rr(50, 58, 62, 24, 4), C.ink, { d: 2 }); R.line(P().m(54, 70).l(66, 70).l(70, 62).l(76, 78).l(82, 64).l(87, 70).l(106, 70), '#8fd0a8', 2); dot(R, 30, 70, 9, C.brass); mark(R, m, 30, 70, 6, C.ink); return; }
  R.glow(66, 36, 48, b, .45);
  R.tube(P().m(108, 54).l(140, 36), C.steelD, 7); R.part(P().m(18, 34).l(108, 34).c(106, 76, 90, 92, 80, 92).l(46, 92).c(36, 92, 20, 76, 18, 34).z(), a, { d: 9 }); R.part(P().poly([24, 30, 4, 26, 6, 38, 22, 46]), a, { d: 3 });
  R.part(P().ell(63, 35, 44, 12), b, { d: 2 }); R.fill(P().ell(58, 33, 26, 5), C.goldL, { a: .9 }); R.tube(P().m(8, 32).q(0, 50, 3, 74), b, 6); R.fill(P().ell(6, 84, 8, 4), C.goldL); mark(R, m, 63, 68, 13, shade(b, .1));
});
plate('df_chest', 136, 3, (R, a, b, k, m) => {     // a tool box whose trays unfold
  const w = k === 2 ? 112 : 124, x = 68 - w / 2;
  R.tube(P().m(44, 26).q(68, 0, 92, 26), C.steelD, 6);
  for (const s of [-1, 1]) { R.line(P().m(68 + s * 20, 58).l(68 + s * 46, 34), C.steelL, 3.4); box(R, s < 0 ? 2 : 74, 24, 60, 19, k === 1 ? b : shade(a, .14), 3, 4); }
  const p = P(), q = P(); for (const u of [12, 24, 36, 48, 84, 96, 108, 122]) (u % 24 ? p : q).m(u, 26).l(u + 3, 12 + hash(u) * 6); R.tube(p, C.steelL, 4); R.tube(q, C.brass, 5.4);
  box(R, x, 48, w, 46, a, 5, 9); R.fill(P().rect(x + 4, 62, w - 8, 3), shade(a, -.5)); for (const u of [x + 16, x + w - 30]) box(R, u, 56, 14, 14, C.brass, 2, 3);
  R.part(P().rr(50, 68, 36, 20, 3), C.paper, { d: 1.5 }); mark(R, m || 'gear', 68, 78, 9, k === 1 ? C.medteal : C.ink); if (k === 2) R.line(P().m(x + 8, 86).l(46, 86).m(90, 86).l(x + w - 8, 86), b, 3);
});
