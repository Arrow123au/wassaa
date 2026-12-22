// FOGLINE — item icons of js/data/cat/rare.js: one drawing for each of the 36 phantom items (prefix rx_).
import { D, P, C, OUTLINE, TAU, EMBLEMS, at, shade, css, parseColor, tintOr, screw, glint, word, star, crescent, guard, slots, rail, lathe, hash } from './iconkit.js';

const rgba = (c, a) => css(parseColor(c), a);
/** Colour wash over a shape: radial (r > 0) or linear from (x0, y0) to (x1, y1). stops: [[t, colour, alpha], ...] */
function radial(R, sh, x, y, r, stops, add) {
  R.fn((ctx) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (const [t, c, a] of stops) g.addColorStop(t, rgba(c, a));
    if (add) ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g; ctx.beginPath(); sh.emit(ctx, 0, 0); ctx.fill('evenodd');
  });
}
function linear(R, sh, x0, y0, x1, y1, stops) {
  R.fn((ctx) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [t, c, a] of stops) g.addColorStop(t, rgba(c, a));
    ctx.fillStyle = g; ctx.beginPath(); sh.emit(ctx, 0, 0); ctx.fill('evenodd');
  });
}
/** Faceted stone: body, light table, sparkle. */
function gem(R, x, y, rx, ry, col) {
  R.part(P().poly([x, y - ry, x + rx, y - ry * 0.2, x, y + ry, x - rx, y - ry * 0.2]), col, { d: rx * 0.6, hw: 0.9 });
  R.fill(P().poly([x, y - ry * 0.7, x, y + ry * 0.55, x - rx * 0.62, y - ry * 0.16]), '#ffffff', { a: 0.42 });
}
/** Several shapes that do not overlap as one (one part instead of many). */
function merge(list) {
  const m = P();
  for (const s of list) { m.o.push(...s.o); m._b(s.x0, s.y0); m._b(s.x1, s.y1); }
  return m;
}
/** Rows of feather or scale arcs (one path). */
function scales(x0, y0, x1, y1, w, h, dir = 1) {
  const s = P();
  for (let y = y0, k = 0; y <= y1; y += h, k++) for (let x = x0 + (k % 2) * w / 2; x <= x1; x += w) s.m(x - w / 2, y).e(x, y, w / 2, h * 0.95, Math.PI, 0, dir > 0);
  return s;
}
/** Wavy grain of layered steel (one path). */
function damask(x0, y0, x1, y1, n, amp, len) {
  const s = P();
  for (let i = 0; i < n; i++) {
    const y = y0 + (y1 - y0) * (i + 0.5) / n;
    s.m(x0, y);
    for (let x = x0, k = i; x < x1; x += len, k++) s.q(x + len / 2, y + (k % 2 ? amp : -amp) * (0.6 + hash(i * 9 + k) * 0.8), x + len, y);
  }
  return s;
}

// ===== relics of the town and of the sea ======================================================
D.rx_bell = { w: 100, h: 100, draw(R) {
  R.glow(50, 52, 58, '#d9a24e', 0.42);
  const br = '#a97a3c';
  R.tube(P().m(50, 74).l(50, 88), C.steelD, 4);
  R.part(P().circ(50, 88, 6.4), C.steelD, { d: 3 });
  R.tube(P().m(50, 93).q(56, 97, 64, 95), '#d8cdb0', 3.4);
  R.part(P().rr(14, 2, 72, 10, 3), C.wood, { d: 4 });
  screw(R, 22, 7, 2.6, C.brass); screw(R, 78, 7, 2.6, C.brass);
  R.tube(P().m(41, 21).c(37, 8, 63, 8, 59, 21), br, 5.5);
  const b = R.part(P().m(35, 25).c(36, 16, 64, 16, 65, 25).c(67, 48, 70, 59, 83, 72).l(83, 78).l(17, 78).l(17, 72).c(30, 59, 33, 48, 35, 25).z(), br, { d: 13, hw: 2 });
  linear(R, b, 30, 0, 76, 0, [[0, '#fff0c0', 0], [0.26, '#ffe9ae', 0.55], [0.42, '#ffe9ae', 0], [1, '#2a1c10', 0.35]]);
  const pat = P().m(60, 18).l(68, 20).l(70, 52).q(66, 60, 64, 50).q(61, 40, 60, 30).z().m(20, 70).q(29, 60, 31, 70).q(34, 80, 40, 72).q(47, 66, 50, 74).l(50, 80).l(16, 80).z().m(70, 60).l(86, 72).l(84, 80).l(74, 80).q(76, 70, 70, 60).z();
  R.fill(pat, '#5fae97', { a: 0.6, clip: b });
  R.line(P().m(33, 30).q(50, 34, 67, 30).m(33, 34).q(50, 38, 67, 34).m(24, 65).q(50, 71, 76, 65), '#5a3a18', 1, { a: 0.75, clip: b });
  R.part(P().rr(11, 73, 78, 9, 4.5), shade(br, 0.1), { d: 4, hw: 1.6, ao: 0.35 });
  word(R, '十三', 50.8, 51, 17, '#4a2e12'); word(R, '十三', 50, 50, 17, '#f0d28c');
  R.fill(star(38, 74, 8, 1.6), '#fff6d8', { a: 0.95 });
}};

D.rx_fresnel = { w: 100, h: 100, draw(R) {
  R.glow(50, 46, 62, '#ffe39a', 0.62);
  R.fn((ctx) => { // two beams
    for (const x1 of [-2, 102]) {
      const g = ctx.createLinearGradient(50, 0, x1, 0);
      g.addColorStop(0.45, rgba('#fff2c4', 0.75)); g.addColorStop(1, rgba('#ffe39a', 0));
      ctx.fillStyle = g; ctx.beginPath(); P().poly([50, 40, x1, 24, x1, 64, 50, 50]).emit(ctx, 0, 0); ctx.fill();
    }
  });
  const br = '#a88344';
  R.part(P().poly(lathe(50, [[2, 3], [7, 5], [10, 14], [14, 20]])), br, { d: 5 });
  const X = (y) => 31 * Math.sqrt(Math.max(0, 1 - ((y - 46) / 52) ** 2)); // half width of the glass
  const gl = '#8dbdb8';
  // rings of prisms above and below the drum
  for (const [a, b] of [[14, 19], [19.5, 24.5], [25, 30], [62, 67], [67.5, 72.5], [73, 78]]) {
    const wa = X(a), wb = X(b), up = b < 40 ? -2.6 : 2.6;
    R.part(P().m(50 - wa, a).q(50, a + up, 50 + wa, a).l(50 + wb, b).q(50, b + up, 50 - wb, b).z(), a % 2 ? gl : shade(gl, 0.14), { d: 2.4, hw: 1.4, out: a !== 19.5 });
  }
  const drum = R.part(P().m(50 - X(31), 31).q(50, 28, 50 + X(31), 31).q(82.5, 46, 50 + X(61), 61).q(50, 64, 50 - X(61), 61).q(17.5, 46, 50 - X(31), 31).z(), gl, { d: 5, hw: 1.6 });
  for (const [r, c] of [[15.5, shade(gl, 0.2)], [11.5, shade(gl, 0.05)], [7.6, shade(gl, 0.35)]]) R.part(P().circ(50, 46, r), c, { d: 2.4, hw: 1.3, out: false });
  radial(R, P().rect(16, 12, 68, 68), 50, 46, 36, [[0, '#fff6cf', 0.95], [0.22, '#ffe08a', 0.7], [0.6, '#ffc861', 0.22], [1, '#ffc861', 0]]);
  R.line(P().m(28, 38).l(28, 54).m(24.5, 40).l(24.5, 52).m(72, 38).l(72, 54).m(75.5, 40).l(75.5, 52), '#e8fbf4', 1.2, { a: 0.65, clip: drum });
  // brass ribs
  R.tube(P().m(33, 14).q(6, 46, 33, 79), br, 3); R.tube(P().m(67, 14).q(94, 46, 67, 79), br, 3);
  R.part(P().rr(27, 11, 46, 4.5, 2), br, { d: 2, ao: 0.3 });
  R.part(P().rr(26, 77, 48, 5, 2), br, { d: 2, ao: 0.3 });
  R.part(P().poly(lathe(50, [[82, 13], [90, 11], [91, 24], [98, 27]])), '#3d5148', { d: 6 });
  for (const x of [32, 50, 68]) screw(R, x, 94.6, 1.9, C.brass);
  R.fill(star(50, 46, 26, 2), '#fffbe6', { a: 0.9 });
}};

D.rx_chrono = { w: 98, h: 100, draw(R) {
  R.glow(49, 62, 54, '#f2c266', 0.42);
  const wd = '#7c3f27', br = '#c4994a';
  // open lid with green lining, as wide as the box
  R.part(P().rp([8, 1, 90, 1, 95, 28, 3, 28], 2.5), shade(wd, -0.12), { d: 3, hw: 1.6 });
  R.part(P().rp([13, 5, 85, 5, 89, 25, 9, 25], 1.5), '#2f6a58', { d: 4, inset: true, out: false });
  R.part(P().rp([36, 9, 62, 9, 64, 19, 34, 19], 1.5), '#d8c590', { d: 1.5, out: false });
  R.part(P().rr(1, 30, 96, 68, 3), wd, { d: 6, hw: 1.6 });
  for (const x of [22, 70]) R.part(P().rr(x, 26, 9, 7, 1.5), br, { d: 1.6 });
  R.part(P().rr(9, 36, 80, 56, 3), '#2f6a58', { d: 5, inset: true, out: false });
  for (const [x, y, a] of [[1, 98, 1], [97, 98, -1]]) R.part(P().poly([x, y, x + 12 * a, y, x, y - 12]), br, { d: 1.6, out: false });
  R.part(P().circ(49, 64, 30.5).circ(49, 64, 26.5, true), br, { d: 2, hw: 1.2 });
  R.part(P().circ(49, 63, 25), br, { d: 5, hw: 1.6 });
  const f = R.part(P().circ(49, 63, 20.5), '#eee4c8', { d: 2.5, inset: true, out: false });
  const t = P(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, c = Math.cos(a), s = Math.sin(a), r = i % 3 ? 16.6 : 14.6; t.m(49 + 19 * c, 63 + 19 * s).l(49 + r * c, 63 + r * s); }
  R.line(t, C.ink, 1.3, { a: 0.85 });
  R.line(P().circ(49, 72.5, 5), '#7d5a2a', 0.9, { a: 0.8 });
  R.line(P().m(49, 72.5).l(52, 69.6), '#b23a2b', 1.1);
  R.line(P().m(49, 63).l(39.5, 56).m(49, 63).l(57.5, 48.6), '#24485e', 2.2);
  R.part(P().circ(49, 63, 2.2), br, { d: 1, out: false });
  R.fill(P().m(31, 60).e(49, 63, 18.4, 18.4, 3.3, 4.6).q(38, 50, 31, 60).z(), '#ffffff', { a: 0.4, clip: f });
}};

D.rx_compass = { w: 100, h: 100, draw(R) {
  R.glow(50, 52, 58, '#48d8d0', 0.5);
  const br = '#b08a48';
  R.part(P().circ(50, 7, 6.6).circ(50, 7, 3.4, true), br, { d: 1.6 });
  const o8 = (r) => { const p = []; for (let i = 0; i < 8; i++) p.push(50 + r * Math.cos((i + 0.5) * TAU / 8), 54 + r * Math.sin((i + 0.5) * TAU / 8)); return p; };
  R.part(P().rp(o8(46), 5), br, { d: 7, hw: 2 });
  R.part(P().circ(50, 54, 37), '#1d3440', { d: 5, inset: true, out: false });
  const tk = P(); for (let i = 0; i < 32; i++) { const a = i * TAU / 32, r = i % 4 ? 32.4 : 30; tk.m(50 + 35.5 * Math.cos(a), 54 + 35.5 * Math.sin(a)).l(50 + r * Math.cos(a), 54 + r * Math.sin(a)); }
  R.line(tk, '#cfe3dc', 1, { a: 0.7 });
  // the rose: eight points, each half light and half dark
  for (const [n, L, t, o, c, d] of [[4, 21, 6, Math.PI / 4, '#7d9a9c', '#3f5a62'], [4, 29, 7.5, 0, '#ece1c4', '#8d8468']]) {
    const li = P(), da = P();
    for (let i = 0; i < n; i++) {
      const a = o + i * TAU / 4, c1 = Math.cos(a), s1 = Math.sin(a), q = a + Math.PI / 4, q2 = a - Math.PI / 4;
      li.poly([50, 54, 50 + t * Math.cos(q), 54 + t * Math.sin(q), 50 + L * c1, 54 + L * s1]);
      da.poly([50, 54, 50 + t * Math.cos(q2), 54 + t * Math.sin(q2), 50 + L * c1, 54 + L * s1]);
    }
    R.fill(li, c); R.fill(da, d);
  }
  // the needle: off every point, aglow
  const N = () => P(2.2, 50, 54);
  R.line(N().m(50, 54).l(83, 54), '#46e0d4', 7, { a: 0.35 });
  R.part(N().poly([50, 48.5, 85, 54, 50, 59.5]), '#5fe6da', { d: 2, out: false, hw: 1 });
  R.part(N().poly([50, 48.5, 24, 54, 50, 59.5]), '#a9443a', { d: 2, out: false, hw: 1 });
  R.part(P().circ(50, 54, 4.6), br, { d: 2, out: false });
  R.fill(crescent(50, 54, 34, 34, 7), '#ffffff', { a: 0.17 });
}};

D.rx_gougai = { w: 138, h: 88, draw(R) {
  R.glow(66, 46, 72, '#e87862', 0.36);
  const S = () => P(-0.05, 69, 44);
  R.part(S().poly([14, 12, 130, 10, 134, 82, 18, 84]), shade(C.paper, -0.3), { d: 4 });
  const pg = R.part(S().poly([6, 6, 126, 4, 128, 78, 8, 80]), '#ddd2b6', { d: 5, hw: 1.4 });
  R.line(S().m(68, 4).l(69, 80), '#8f8262', 1.2, { a: 0.55, clip: pg });
  // the red banner with the word, the black headline
  R.part(S().rect(100, 10, 21, 46), '#b53427', { d: 0, hl: 0, out: false });
  word(R, '号', 109.4, 20, 19, '#f3e9d2', { rot: -0.05 }); word(R, '外', 110.6, 42.4, 19, '#f3e9d2', { rot: -0.05 });
  R.fill(S().rect(87, 10, 8, 62).rect(77, 10, 5, 40), '#26282a', { a: 0.92 });
  // the photograph: a harbour under a clear sky
  const ph = R.part(S().rect(12, 11, 52, 34), '#a9a48f', { d: 0, hl: 0.3, out: false });
  R.fill(S().rect(12, 33, 52, 12), '#4d5352', { a: 0.9, clip: ph });
  R.fill(S().circ(50, 21, 5.6), '#f1ead4', { clip: ph });
  R.fill(S().poly([20, 34, 20, 18, 34, 15, 34, 18, 24, 21, 24, 34]).poly([36, 34, 39, 40, 58, 40, 61, 34]).rect(44, 28, 9, 6), '#2f3434', { clip: ph });
  const l = P(-0.05, 69, 44);
  for (let x = 13; x < 63; x += 4.6) l.m(x, 50).l(x, 60 + 14 * (0.4 + 0.6 * hash(x)));
  for (let x = 101; x < 122; x += 4.6) l.m(x, 61).l(x, 73);
  for (let x = 73; x < 84; x += 4.6) l.m(x, 55).l(x, 73);
  R.line(l, '#4a473e', 1.5, { a: 0.65, u: true });
  R.part(S().poly([6, 6, 20, 5.8, 7.2, 18]), shade('#ddd2b6', -0.12), { d: 1.6, out: false });
}};

D.rx_stamp = { w: 84, h: 100, draw(R) {
  R.glow(42, 50, 56, '#7fd6a4', 0.42);
  const S = () => P(0.07, 42, 50);
  // perforated edge
  const e = S(), n = 7, m = 9, x0 = 7, y0 = 6, w = 70, h = 88, a = w / n, b = h / m;
  e.m(x0, y0);
  for (let i = 0; i < n; i++) e.l(x0 + i * a + a * 0.24, y0).e(x0 + (i + 0.5) * a, y0, a * 0.26, a * 0.26, Math.PI, 0, true);
  e.l(x0 + w, y0);
  for (let i = 0; i < m; i++) e.l(x0 + w, y0 + i * b + b * 0.24).e(x0 + w, y0 + (i + 0.5) * b, a * 0.26, a * 0.26, -Math.PI / 2, Math.PI / 2, true);
  e.l(x0 + w, y0 + h);
  for (let i = n - 1; i >= 0; i--) e.l(x0 + i * a + a * 0.76, y0 + h).e(x0 + (i + 0.5) * a, y0 + h, a * 0.26, a * 0.26, 0, Math.PI, true);
  e.l(x0, y0 + h);
  for (let i = m - 1; i >= 0; i--) e.l(x0, y0 + i * b + b * 0.76).e(x0, y0 + (i + 0.5) * b, a * 0.26, a * 0.26, Math.PI / 2, Math.PI * 1.5, true);
  R.part(e.z(), '#e6dcc2', { d: 4, hw: 1.2 });
  R.fill(S().rect(14, 13, 56, 74), '#2f6b58');
  const pic = R.part(S().rr(18, 24, 48, 52, 10), '#cfe0c8', { d: 2, inset: true, out: false });
  // the lighthouse, upside down: sea on top, lamp below
  const U = () => P(0.07 + Math.PI, 42, 50);
  R.fill(U().rect(14, 62, 60, 16), '#3e7f8c', { clip: pic });
  R.line(U().m(14, 66).q(24, 62, 34, 66).q(44, 70, 54, 66).q(62, 62, 72, 66), '#cfe0c8', 1.1, { clip: pic });
  R.fill(U().poly([42, 33, 16, 24, 16, 42]).poly([42, 33, 70, 24, 70, 42]), '#f0c860', { a: 0.85, clip: pic });
  R.part(U().poly([37, 38, 47, 38, 50, 66, 34, 66]), '#b8402f', { d: 3, out: false });
  R.fill(U().poly([36, 45, 48, 45, 48.7, 52, 35.2, 52]), '#efe6cc');
  R.part(U().rr(37, 30, 10, 8, 1), '#f7dc84', { d: 1.5, out: false });
  R.part(U().poly([35, 30, 42, 24, 49, 30]), '#243c3a', { d: 1, out: false });
  word(R, '霧浜', 31, 17.8, 9, '#e8dfc6', { rot: 0.07 }); word(R, '10', 60, 82, 11, '#e8dfc6', { rot: 0.07 });
}};

// ===== evidence about the white tide ==========================================================
D.rx_core = { w: 100, h: 100, draw(R) {
  R.glow(50, 50, 64, '#a8fff0', 0.62);
  const st = '#6b777a';
  // far rods, glass
  R.tube(P().m(37, 18).l(37, 82), shade(st, -0.35), 3); R.tube(P().m(63, 18).l(63, 82), shade(st, -0.35), 3);
  const gl = P().m(20, 20).q(8, 50, 20, 80).l(80, 80).q(92, 50, 80, 20).z();
  R.part(gl, '#24494b', { d: 6, hw: 1.6 });
  radial(R, gl, 50, 50, 42, [[0, '#f4fffb', 0.95], [0.3, '#b9f6ea', 0.75], [0.7, '#5fb9b0', 0.35], [1, '#2f6f6c', 0]]);
  R.fill(P().m(18, 72).q(30, 60, 42, 72).q(54, 82, 66, 70).q(76, 62, 86, 70).l(80, 80).l(20, 80).z(), '#e4fff8', { a: 0.5, clip: gl });
  R.line(P().m(26, 30).q(40, 22, 38, 36).q(34, 48, 24, 46).m(74, 66).q(62, 78, 64, 62).q(68, 52, 78, 56).m(60, 26).q(72, 26, 72, 38), '#f2fffb', 2.4, { a: 0.6, clip: gl });
  // the crystal
  for (const [a, L, w, c] of [[-2.55, 25, 6, '#9fd8d0'], [-0.5, 27, 6.4, '#8cc8c4'], [0.75, 23, 6.4, '#7bb8b6'], [2.35, 24, 6, '#a6dcd4'], [-1.62, 31, 7.6, '#d3f3ea'], [1.5, 24, 6.4, '#8fc9c6']]) {
    const T = P(a, 50, 50);
    R.part(T.poly([46, 50 - w, 50 + L * 0.72, 50 - w * 0.7, 50 + L, 50, 50 + L * 0.72, 50 + w * 0.7, 46, 50 + w]), c, { d: 4, hw: 1.3, out: false });
  }
  R.part(P().poly([50, 38, 61, 46, 58, 60, 44, 61, 39, 47]), '#eafdf6', { d: 4, hw: 1.2, out: false });
  R.fill(P().poly([50, 38, 50, 51, 39, 47]), '#ffffff', { a: 0.9 });
  R.fill(P().rr(17, 28, 4, 36, 2), '#ffffff', { a: 0.4 });
  // near rods and caps
  R.tube(P().m(21, 16).q(8, 50, 21, 84), st, 5); R.tube(P().m(79, 16).q(92, 50, 79, 84), st, 5);
  for (const y of [5, 79]) {
    const cap = R.part(P().rp([12, y + 8, 20, y, 80, y, 88, y + 8, 88, y + 16, 12, y + 16], 2), st, { d: 5, hw: 1.5, ao: 0.4 });
    const z = P(); for (let x = 8; x < 92; x += 14) z.poly([x, y + 16, x + 7, y + 16, x + 13, y + 9, x + 6, y + 9]);
    R.fill(z, '#c89a3c', { a: 0.85, clip: cap });
  }
  R.part(P().rr(40, 0.5, 20, 6, 2), C.steelD, { d: 2 });
  R.part(P().rr(24, 94, 52, 5, 2), C.steelD, { d: 2 });
  R.fill(star(50, 36, 17, 1.9), '#ffffff', { a: 0.95 });
}};

D.rx_order = { w: 148, h: 82, draw(R) {
  R.glow(88, 44, 74, '#d2574a', 0.42);
  const lt = '#28404a';
  R.part(P().rp([2, 8, 74, 4, 146, 8, 146, 78, 74, 74, 2, 78], 3), lt, { d: 5, hw: 1.5 });
  for (const [x, y, sx, sy] of [[2, 8, 1, 1], [146, 8, -1, 1], [2, 78, 1, -1], [146, 78, -1, -1]]) R.part(P().poly([x, y, x + 11 * sx, y - 0.6 * sy, x, y + 11 * sy]), '#c09546', { d: 1.4, out: false });
  R.fill(EMBLEMS.anchor(at(37, 41, 17)), '#c9a052', { a: 0.95 });
  R.line(P().circ(37, 41, 23), '#c9a052', 1.3, { a: 0.8 });
  R.line(P().m(74, 5).l(74, 73), OUTLINE, 1.6, { a: 0.7 });
  // the sheet
  const pg = R.part(P().poly([79, 9, 140, 11, 139, 73, 79, 70]), '#e3d9bd', { d: 3, hw: 1.2, ao: 0.4 });
  R.fill(P().rect(86, 16, 34, 5.5), '#26292a', { a: 0.9 });
  word(R, '港ヲ閉ヂヨ', 103, 31, 11, '#1f2223', { w: 40 });
  R.fill(P().rect(86, 41, 27, 3).rect(86, 48, 22, 3).rect(86, 55, 25, 3), '#26292a', { a: 0.5 });
  R.line(P().circ(131, 19, 5), '#b23a2b', 1.4, { a: 0.9, clip: pg });
  // ribbon and wax
  R.part(P().poly([117, 54, 126, 54, 122, 81, 116.5, 76, 111, 79]), '#33586e', { d: 2, ao: 0.3 });
  R.part(P().poly([123, 54, 132, 52, 138, 78, 131.5, 75, 127, 80]), '#3d6882', { d: 2, ao: 0.3 });
  R.part(P().sm([113, 40, 124, 36, 135, 40, 138, 50, 134, 60, 123, 63, 113, 60, 109, 50]), '#b32f25', { d: 5, hw: 1.7, ao: 0.4 });
  R.part(P().circ(123.5, 49.5, 8.6), '#a02a21', { d: 2.4, inset: true, out: false });
  R.fill(EMBLEMS.helm(at(123.5, 49.5, 7)), '#f08a72', { a: 0.9 });
}};

D.rx_plate = { w: 100, h: 92, draw(R) {
  R.glow(50, 46, 58, '#9fb9e0', 0.42);
  R.part(P().rr(2, 3, 96, 86, 4), '#6a4a30', { d: 6, hw: 1.6 });
  R.line(P().m(3, 4).l(13, 14).m(97, 4).l(87, 14).m(3, 88).l(13, 78).m(97, 88).l(87, 78), '#2c1c10', 1.1, { a: 0.6 });
  const g = R.part(P().rect(11, 12, 78, 68), '#8f9ba3', { d: 3, inset: true, out: false });
  linear(R, g, 0, 12, 0, 62, [[0, '#2a333c', 0.95], [0.75, '#6d7a84', 0.7], [1, '#b9c4c8', 0.4]]);
  // a negative: the sea is bright, the people and cranes are pale, the wall of white is black
  R.fill(P().rect(11, 57, 78, 24), '#cdd6d6', { clip: g });
  R.fill(P().m(46, 58).c(40, 44, 50, 40, 47, 30).c(48, 18, 62, 24, 62, 16).c(70, 8, 76, 14, 90, 10).l(90, 58).z(), '#0e1418', { a: 0.96, clip: g });
  R.line(P().m(46, 58).c(40, 44, 50, 40, 47, 30).c(48, 18, 62, 24, 62, 16).c(70, 8, 76, 14, 90, 10), '#8ea3b8', 1.4, { a: 0.8, clip: g });
  R.line(P().m(58, 58).q(52, 46, 62, 38).q(66, 30, 74, 28).m(74, 58).q(68, 48, 80, 42), '#56677a', 1.6, { a: 0.7, clip: g });
  R.fill(P().poly([17, 60, 17, 30, 40, 23, 40, 26, 21, 33, 21, 60]).poly([31, 60, 31, 44, 34, 44, 34, 60]), '#f0f3ec', { clip: g });
  R.line(P().m(38, 26).l(38, 38).m(19, 30).l(32, 44), '#f0f3ec', 1.1, { clip: g });
  R.part(P().rect(11, 65, 62, 6), '#5b666c', { d: 1.4, out: false, line: false });
  const pp = P(); for (const x of [23, 29, 42, 48, 61]) pp.circ(x, 58.4, 2).poly([x - 2.1, 61, x + 2.1, 61, x + 1.6, 68, x - 1.6, 68]);
  R.fill(pp, '#fbfbf2', { clip: g });
  R.line(P().m(89, 62).l(76, 70).l(79, 80).m(76, 70).l(68, 73), '#f4fbff', 1.2, { a: 0.9, clip: g });
  R.fill(P().poly([11, 12, 34, 12, 11, 48]), '#ffffff', { a: 0.13, clip: g });
  R.part(P().rr(43, 82, 14, 5, 1), '#d9cba4', { d: 1, out: false });
  for (const [x, y] of [[7, 46], [93, 46]]) R.part(P().rr(x - 3, y - 6, 6, 12, 2), C.brass, { d: 2, out: false });
}};

// ===== art ====================================================================================
D.rx_screen = { w: 158, h: 98, draw(R) {
  R.glow(78, 48, 84, '#f0c45a', 0.42);
  const xs = [3, 41, 79, 117, 155], f = (x) => { const k = Math.floor((x - 3) / 38), t = (x - 3) / 38 - k; return (k % 2 ? 1 - t : t) * 8; };
  const S = (p) => p.map((v, i) => (i % 2 ? v + (v < 50 ? f(p[i - 1]) : -f(p[i - 1]) * 0.4) : v));
  const all = P();
  for (let i = 0; i < 4; i++) {
    const a = xs[i], b = xs[i + 1] - 0.01;
    R.part(P().poly(S([a, 2, b, 2, b, 96, a, 96])), '#2a2220', { d: 3, hw: 1.3 });
    const g = P().poly(S([a + 3, 7, b - 3, 7, b - 3, 90, a + 3, 90]));
    R.part(g, i === 3 ? '#e2dcc6' : i % 2 ? '#b98f3c' : '#d3a94c', { d: 0, hl: 0.5, out: false });
    all.poly(S([a + 3, 7, b - 3, 7, b - 3, 90, a + 3, 90]));
  }
  // gold leaf squares
  const lf = P(); for (let i = 0; i < 3; i++) for (let y = 20; y < 60; y += 13) lf.m(xs[i] + 4, y + (i % 2 ? 6 : 1)).l(xs[i + 1] - 4, y + (i % 2 ? 1 : 6));
  R.line(lf, '#7c5a20', 0.8, { a: 0.45, clip: all });
  R.fill(P().circ(30, 26, 9), '#e9e6da', { a: 0.95, clip: all });
  // the seas, painted deeper storm by storm, fading out before the last panel
  const wave = (y, h, c, x1) => { const s = P().m(0, 100).l(0, y); for (let x = 0; x < x1; x += 30) s.c(x + 8, y - h, x + 18, y - h * 1.15, x + 25, y - h * 0.45).c(x + 18, y - h * 0.6, x + 17, y + 1, x + 30, y); s.l(x1, 100).z(); return R.fill(s, c, { clip: all }); };
  wave(58, 22, '#5f8d92', 119); wave(71, 22, '#2f6473', 119); wave(85, 19, '#1d3f52', 119);
  const foam = (y, h, x1) => { const s = P(); for (let x = 0; x < x1; x += 30) s.m(x + 3, y - h * 0.42).c(x + 10, y - h, x + 18, y - h * 1.15, x + 25, y - h * 0.45).m(x + 25, y - h * 0.45).l(x + 27.5, y - h * 0.62).m(x + 21, y - h * 0.62).l(x + 21.5, y - h * 0.36); return s; };
  for (const [y, h] of [[58, 22], [71, 22], [85, 19]]) R.line(foam(y, h, 110), '#f2efdf', 1.7, { clip: all, a: 0.95 });
  // a small boat
  R.fill(P().poly([57, 38, 78, 34, 74, 41, 61, 43]), '#3a1f16', { clip: all }); R.fill(P().poly([66, 15, 76, 31, 65, 34]), '#a63c2c', { clip: all });
  linear(R, P().poly(S([110, 7, 117, 7, 117, 90, 98, 90, 98, 40])), 96, 0, 117, 0, [[0, '#e2dcc6', 0], [1, '#e2dcc6', 0.55]]);
  for (const x of [41, 79, 117]) for (const y of [18, 80]) R.fill(P().rr(x - 2, y + (x === 79 ? 0 : 6 * (y < 50 ? 1 : -0.4)), 4, 5, 1), '#d9b25a');
}};

D.rx_mask = { w: 86, h: 100, draw(R) {
  R.glow(43, 50, 56, '#b08cf0', 0.46);
  R.tube(P().m(9, 42).c(-2, 56, 12, 68, 5, 92), '#7e2f45', 4); R.tube(P().m(77, 42).c(88, 56, 74, 68, 81, 92), '#7e2f45', 4);
  for (const x of [5, 81]) R.part(P().rp([x - 3, 86, x + 3, 86, x + 4, 99, x - 4, 99], 1), '#93394f', { d: 2 });
  const f = R.part(P().m(43, 3).c(66, 3, 77, 18, 76, 42).c(75, 68, 60, 97, 43, 97).c(26, 97, 11, 68, 10, 42).c(9, 18, 20, 3, 43, 3).z(), '#e9e0cc', { d: 9, hw: 2 });
  linear(R, f, 14, 0, 74, 0, [[0, '#7e8fae', 0.5], [0.46, '#a9a6b4', 0.2], [0.54, '#ffffff', 0], [1, '#e8a888', 0.3]]);
  // hair, parted
  R.fill(P().m(43, 1).c(66, 1, 80, 18, 78, 44).c(76, 28, 66, 15, 43, 13).c(20, 15, 10, 28, 8, 44).c(6, 18, 20, 1, 43, 1).z(), '#1e1c22', { clip: f });
  R.line(P().m(20, 17).q(12, 26, 11, 44).m(66, 17).q(74, 26, 75, 44), '#57506a', 1.1, { a: 0.8, clip: f });
  R.line(P().m(43, 2).l(43, 13), '#e9e0cc', 1.2, { a: 0.8 });
  // smudged brows high on the forehead
  R.fill(P().ell(28, 27, 7, 3.2, false, -0.16).ell(58, 27, 7, 3.2, false, 0.16), '#3a3440', { a: 0.75 });
  // eyes: the left one falls, the right one laughs
  R.fill(P().m(18, 47).q(27, 42, 36, 46).q(28, 53, 18, 47).z().m(50, 47).q(59, 39, 69, 45).q(59, 45.5, 50, 47).z().m(50, 47).q(60, 43, 69, 45).q(60, 50, 50, 47).z(), '#201c22');
  R.line(P().m(17, 45).q(27, 40, 37, 44.4).m(49, 45.4).q(59, 37, 70, 44), '#6d5b58', 1.4, { a: 0.8 });
  R.line(P().m(43, 40).q(39, 56, 37, 62).q(43, 67, 49, 62), '#a08a78', 1.8, { a: 0.9 });
  // mouth
  R.fill(P().m(28, 79).q(32, 71, 43, 74).q(52, 72, 60, 69).q(55, 82, 43, 81).q(34, 80, 28, 79).z(), '#a22d2c');
  R.fill(P().m(33, 76.6).q(43, 75.4, 55, 73.6).q(50, 77.6, 43, 77.8).z(), '#2a1212');
  R.part(P().m(26, 53).c(30, 60, 29, 65, 26, 65).c(23, 65, 22, 60, 26, 53).z(), '#8fc3ea', { d: 1.6, out: false });
  R.fill(P().ell(62, 60, 7, 4.4), '#d88a70', { a: 0.34 });
  R.line(P().m(14, 62).l(20, 66).l(19, 72), '#8f8470', 0.9, { a: 0.8, clip: f });
}};

D.rx_teabowl = { w: 100, h: 86, draw(R) {
  R.glow(50, 40, 58, '#5a8cff', 0.5);
  R.part(P().rp([36, 72, 64, 72, 62, 85, 38, 85], 2), '#6d5a4c', { d: 4 });
  const b = R.part(P().m(3, 27).c(8, 50, 30, 74, 36, 77).l(64, 77).c(70, 74, 92, 50, 97, 27).z(), '#1f2740', { d: 9, hw: 1.8 });
  R.fill(P().m(12, 40).q(24, 60, 38, 72).q(30, 60, 26, 46).z(), '#6b86c8', { a: 0.4, clip: b });
  R.line(P().m(29, 71).q(36, 76, 44, 72).q(50, 69, 56, 73).q(64, 77, 72, 70), '#0d1120', 3, { a: 0.8, clip: b });
  R.part(P().ell(50, 27, 47, 21), '#aeb7bd', { d: 3, hw: 1.6 });
  const i = R.part(P().ell(50, 27.6, 42.5, 18), '#141a30', { d: 5, inset: true, out: false });
  radial(R, i, 50, 32, 40, [[0, '#4a79e0', 0.85], [0.5, '#3a4fa8', 0.45], [1, '#1a2040', 0]]);
  // oil spots with bright rims, crowded toward the bottom of the bowl
  const sp = [[50, 33, 6.5], [35, 28, 5.5], [65, 29, 5.6], [23, 22, 4.4], [78, 24, 4.6], [43, 20, 4.4], [58, 19, 4], [32, 39, 4], [68, 39.5, 3.8], [31, 15, 3], [71, 14.6, 3], [14, 29, 3], [87, 31, 3]];
  const o = P(), n = P(), c = P(); for (const [x, y, r] of sp) { o.ell(x, y, r, r * 0.55); n.ell(x, y, r * 0.62, r * 0.34); c.ell(x - r * 0.1, y, r * 0.24, r * 0.14); }
  R.fill(o, '#7fd0ff', { a: 0.95, clip: i }); R.fill(n, '#27459c', { clip: i }); R.fill(c, '#eaf8ff', { clip: i });
  R.line(P().m(8, 23).e(50, 27.6, 42.5, 18, Math.PI + 0.2, Math.PI * 1.45), '#f4f8ff', 1.2, { a: 0.7 });
}};

D.rx_violin = { w: 284, h: 88, draw(R) {
  R.glow(92, 40, 92, '#e0563a', 0.42); R.glow(200, 36, 60, '#e0563a', 0.2);
  const wd = '#9c4a28', eb = '#26211f';
  // bow
  R.tube(P().m(30, 82).q(150, 74, 274, 80), '#6b3a24', 3.4); R.line(P().m(34, 85.5).l(268, 84), '#e8dfc6', 1.6, { a: 0.9 });
  R.part(P().rr(30, 80, 15, 7, 1.5), eb, { d: 2 });
  // body: two bouts and a waist
  const b = R.part(P().m(6, 40).c(6, 8, 30, 2, 52, 7).c(66, 10, 68, 17, 80, 18).c(92, 19, 94, 12, 108, 11).c(132, 8, 146, 20, 146, 40).c(146, 60, 132, 72, 108, 69).c(94, 68, 92, 61, 80, 62).c(68, 63, 66, 70, 52, 73).c(30, 78, 6, 72, 6, 40).z(), wd, { d: 11, hw: 2.2 });
  R.line(P().m(11, 40).c(11, 14, 32, 8, 51, 12).c(64, 14, 68, 22, 80, 23).c(93, 24, 96, 17, 108, 16).c(128, 14, 141, 23, 141, 40).c(141, 57, 128, 66, 108, 64).c(96, 63, 93, 56, 80, 57).c(68, 58, 64, 66, 51, 68).c(32, 72, 11, 66, 11, 40).z(), '#4a1d10', 1, { a: 0.6 });
  R.line(P().m(10, 30).q(70, 22, 144, 31).m(8, 52).q(60, 58, 144, 50).m(16, 62).q(40, 66, 60, 64), '#5e2614', 1.4, { a: 0.4, clip: b });
  R.fill(P().m(14, 26).c(20, 11, 38, 9, 54, 13).c(40, 15, 26, 20, 18, 34).z(), '#ffcf96', { a: 0.5, clip: b });
  R.fill(P().circ(118, 21, 2.2).circ(127, 60, 2.2).circ(26, 62, 2.2), '#2a120a', { a: 0.9 }); // old treenail holes
  // f-holes
  R.line(P().m(64, 27).c(72, 20, 78, 34, 90, 27).m(64, 53).c(72, 60, 78, 46, 90, 53), '#1c0d08', 2.6);
  R.fill(P().circ(64, 27.4, 2.1).circ(90, 26.6, 2.1).circ(64, 52.6, 2.1).circ(90, 53.4, 2.1), '#1c0d08');
  // tailpiece, bridge, fingerboard, neck
  R.part(P().rr(1, 36, 7, 8, 2), eb, { d: 2 });
  R.part(P().rp([14, 36.5, 52, 31.5, 52, 48.5, 14, 43.5], 2), eb, { d: 3, ao: 0.4 });
  R.part(P().rr(138, 34, 100, 12, 3), shade(wd, -0.1), { d: 4 });
  R.part(P().rp([104, 34, 228, 36, 228, 44, 104, 46], 1.5), eb, { d: 3, ao: 0.4 });
  R.part(P().rp([72, 27, 77, 27, 77, 53, 72, 53], 1), '#d9b782', { d: 1.6, ao: 0.4 });
  R.line(P().m(50, 35).l(230, 37.6).m(50, 38.4).l(230, 39.4).m(50, 41.8).l(230, 40.8).m(50, 45).l(230, 42.6), '#ded9cb', 0.9, { a: 0.85 });
  // pegbox, pegs, head carved as a whale tail
  for (const [x, y] of [[238, 25], [250, 25], [243, 46], [255, 46]]) R.part(P().rp([x, y, x + 5, y, x + 4, y + 9, x + 1, y + 9], 1.5), eb, { d: 2 });
  R.part(P().rp([228, 33.5, 262, 34, 262, 45, 228, 46.5], 2), shade(wd, -0.05), { d: 4 });
  R.part(P().m(258, 40).c(264, 38, 266, 34, 266, 26).c(268, 20, 276, 16, 283, 18).c(280, 24, 278, 32, 276, 40).c(278, 48, 280, 56, 283, 62).c(276, 64, 268, 60, 266, 54).c(266, 46, 264, 42, 258, 40).z(), shade(wd, 0.05), { d: 4, hw: 1.5 });
}};

D.rx_rosewin = { w: 100, h: 100, draw(R) {
  R.glow(50, 50, 62, '#5aa8ff', 0.5);
  R.part(P().circ(50, 50, 48), '#7d776a', { d: 7, hw: 2 });
  R.line(P().m(50, 2).l(50, 10).m(98, 50).l(90, 50).m(50, 98).l(50, 90).m(2, 50).l(10, 50).m(16, 16).l(22, 22).m(84, 16).l(78, 22).m(16, 84).l(22, 78).m(84, 84).l(78, 78), '#2a2823', 1.2, { a: 0.7 });
  const g = R.part(P().circ(50, 50, 40), '#1c4f86', { d: 0, hl: 0, out: false });
  const cl = [];
  for (let i = 0; i < 12; i++) { // outer ring of glass
    const a = i * TAU / 12, b = a + TAU / 12;
    cl.push(P().m(50 + 31 * Math.cos(a), 50 + 31 * Math.sin(a)).l(50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)).e(50, 50, 40, 40, a, b).l(50 + 31 * Math.cos(b), 50 + 31 * Math.sin(b)).e(50, 50, 31, 31, b, a, true).z());
  }
  const col = ['#2f8f8a', '#c08a2c', '#7a3f8c'];
  for (let k = 0; k < 3; k++) { const s = P(); s.o = []; for (let i = k; i < 12; i += 3) { s.o.push(...cl[i].o); s._b(8, 8); s._b(92, 92); } R.fill(s, col[k]); }
  const inn = P().circ(50, 50, 31);
  R.fill(P().rect(18, 18, 64, 26), '#e0a63c', { clip: inn });
  R.fill(P().circ(50, 38, 12), '#c8452e', { clip: inn });
  R.fill(P().m(18, 46).q(26, 38, 34, 45).q(42, 52, 50, 45).q(58, 38, 66, 45).q(74, 52, 84, 44).l(84, 84).l(18, 84).z(), '#2d7fc0', { clip: inn });
  R.fill(P().m(18, 64).q(28, 56, 38, 64).q(50, 73, 62, 64).q(72, 56, 84, 64).l(84, 84).l(18, 84).z(), '#1e5796', { clip: inn });
  // the fish
  const fi = P().m(25, 57).c(35, 42, 54, 43, 64, 55).l(76, 46).l(73, 57).l(76, 69).l(64, 60).c(54, 71, 35, 71, 25, 57).z();
  R.part(fi, '#e8e2cc', { d: 0, hl: 0, out: false, line: false });
  R.fill(P().m(40, 45).c(48, 44, 58, 48, 64, 55).l(76, 46).l(73, 57).l(41, 57).z(), '#f08a5a', { clip: fi });
  // lead
  const pb = P().circ(50, 50, 40).circ(50, 50, 31).circ(50, 38, 12).pl([38, 38, 21, 30]).pl([62, 38, 79, 30]).pl([50, 26, 50, 19]).pl([40, 46, 40, 68]).pl([52, 46.5, 53, 67]).pl([41, 57, 73, 57]).pl([30, 64, 26, 70]).pl([48, 69, 48, 81]).pl([66, 63, 72, 72]);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; pb.m(50 + 31 * Math.cos(a), 50 + 31 * Math.sin(a)).l(50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)); }
  R.line(pb, '#14181c', 1.9, { u: true }); R.line(fi, '#14181c', 2, { u: true });
  R.fill(P().circ(33.5, 54.5, 2.2), '#14181c');
  radial(R, g, 34, 28, 52, [[0, '#ffffff', 0.5], [0.5, '#ffffff', 0.12], [1, '#06101c', 0.35]]);
}};

// ===== jewels and curiosities =================================================================
D.rx_pearl = { w: 100, h: 100, draw(R) {
  R.glow(50, 42, 58, '#cdb8ff', 0.6);
  const ag = '#9aa7b4';
  R.part(P().poly(lathe(50, [[78, 9], [84, 8], [87, 24], [98, 29]])), '#2c2f45', { d: 6, hw: 1.5 });
  R.part(P().rr(26, 86, 48, 4, 2), ag, { d: 1.6, out: false });
  const o = R.part(P().circ(50, 40, 34), '#cfcadb', { d: 0, hw: 0, line: true });
  radial(R, o, 38, 26, 62, [[0, '#ffffff', 0.98], [0.2, '#f6eef4', 0.9], [0.45, '#d2c4e2', 0.75], [0.7, '#8fa9c4', 0.75], [0.9, '#e2b7c4', 0.8], [1, '#7884a8', 0.9]]);
  // the fog inside
  R.line(P().m(22, 50).c(32, 38, 42, 56, 54, 46).c(64, 38, 70, 48, 80, 42), '#ffffff', 5, { a: 0.5, u: true, clip: o });
  R.line(P().m(30, 62).c(42, 52, 50, 68, 62, 58).c(68, 54, 72, 58, 76, 56), '#ffffff', 4, { a: 0.45, u: true, clip: o });
  R.line(P().m(44, 26).c(56, 18, 62, 32, 74, 26), '#8d86b8', 2.4, { a: 0.4, u: true, clip: o });
  // three silver waves hold it
  const w = (s) => P().m(50, 82).c(50 + s * 20, 82, 50 + s * 42, 70, 50 + s * 41, 44).c(50 + s * 40, 34, 50 + s * 30, 34, 50 + s * 29, 42).c(50 + s * 33, 40, 50 + s * 34, 46, 50 + s * 32, 52).c(50 + s * 28, 64, 50 + s * 14, 72, 50, 73).z();
  R.part(w(-1), ag, { d: 4, hw: 1.7, ao: 0.4 }); R.part(w(1), ag, { d: 4, hw: 1.7, ao: 0.4 });
  R.part(P().m(40, 80).c(41, 70, 45, 62, 52, 59).c(58, 57, 62, 62, 58, 65).c(56, 63, 53, 65, 54, 69).q(55, 76, 61, 80).z(), shade(ag, 0.14), { d: 3, hw: 1.4, ao: 0.4 });
  R.fill(P().ell(37, 22, 8, 5.4, false, -0.6), '#ffffff', { a: 0.9 });
  R.fill(star(70, 17, 10, 1.8), '#ffffff', { a: 0.95 });
}};

D.rx_tiara = { w: 172, h: 84, draw(R) {
  R.glow(86, 48, 86, '#5fa8f5', 0.45);
  const ag = '#a3b0ba';
  const X = (s, x) => 86 + s * x;
  // waves rising to the middle; each one a crest that curls over
  const crest = (s, x, y, k) => P().m(X(s, x + 17 * k), y + 25 * k).c(X(s, x + 19 * k), y + 8 * k, X(s, x + 10 * k), y - 5 * k, X(s, x - 5 * k), y).c(X(s, x - 11 * k), y + 3 * k, X(s, x - 10 * k), y + 11 * k, X(s, x - 4 * k), y + 11 * k).c(X(s, x - 5 * k), y + 5 * k, X(s, x + 3 * k), y + 4 * k, X(s, x + 5 * k), y + 11 * k).q(X(s, x + 6 * k), y + 18 * k, X(s, x + 1 * k), y + 27 * k).z();
  R.part(P().poly([86, 0, 95, 18, 93, 60, 79, 60, 77, 18]), shade(ag, 0.1), { d: 4, hw: 1.6 });
  for (const [x, y, k] of [[63, 40, 0.86], [43, 29, 1.12], [21, 17, 1.44]]) R.part(merge([crest(-1, x, y, k), crest(1, x, y, k)]), ag, { d: 3.4, hw: 1.5 });
  // band
  const bd = P().m(2, 58).q(86, 82, 170, 58).l(167, 71).q(86, 96, 5, 71).z(); // smile of the band
  R.part(bd, ag, { d: 4, hw: 1.7, ao: 0.35 });
  const yb = (x) => 64.5 + 12 * (1 - ((x - 86) / 84) ** 2);
  for (const [l, c] of [[[42, 130], '#dfeef2'], [[20, 64, 108, 152], '#2f6fc0']]) R.part(merge(l.map((x) => P().ell(x, yb(x), 4.6, 4))), c, { d: 1.8, hw: 1, out: false });
  gem(R, 86, 73, 9, 9, '#2a62c4');
  // the drop in the middle
  R.part(P().m(86, 14).c(93, 26, 98, 34, 98, 42).c(98, 58, 74, 58, 74, 42).c(74, 34, 79, 26, 86, 14).z(), '#2c6ad0', { d: 6, hw: 1.8, ao: 0.4 });
  R.fill(P().poly([86, 20, 86, 40, 77, 44]), '#a8d6ff', { a: 0.7 }); R.fill(P().poly([86, 40, 95, 45, 86, 53, 77, 44]), '#5fa2f0', { a: 0.6 });
  for (const s of [-1, 1]) R.fill(P().circ(X(s, 29), 40, 2.6).circ(X(s, 49), 47, 2.2), '#cfeaff');
  R.fill(star(80, 26, 9, 1.6), '#ffffff', { a: 0.95 }); R.fill(star(130, 34, 7, 1.3), '#ffffff', { a: 0.9 });
}};

D.rx_amber = { w: 88, h: 100, draw(R) {
  R.glow(44, 52, 58, '#ff9a2e', 0.62);
  const b = R.part(P().sm([30, 6, 58, 1, 78, 20, 86, 52, 74, 84, 48, 99, 20, 92, 4, 66, 6, 34]), '#c26a1c', { d: 9, hw: 2 });
  radial(R, b, 54, 64, 56, [[0, '#ffd873', 0.95], [0.4, '#f7a532', 0.65], [0.8, '#a94c10', 0.1], [1, '#7a2f0a', 0.35]]);
  // the seahorse
  const s = P().m(50, 20).c(58, 19, 63, 25, 61, 33).c(64, 40, 66, 50, 60, 60).c(56, 67, 54, 72, 57, 78).c(59, 84, 50, 88, 46, 83).c(43, 78, 49, 74, 51, 78).c(50, 81, 47, 80, 48, 78).c(44, 80, 48, 86, 53, 82).c(50, 74, 46, 66, 47, 58).c(40, 52, 42, 44, 47, 40).c(48, 37, 46, 35, 44, 35).l(29, 38).l(28, 33).l(41, 29).c(42, 23, 45, 20, 50, 20).z();
  R.fill(s, '#4a1a08', { a: 0.92 });
  R.fill(P().poly([61, 40, 71, 37, 72, 50, 62, 54]).poly([49, 21, 48, 13, 53, 17, 57, 12, 57, 22]), '#4a1a08', { a: 0.8 });
  R.line(P().m(46, 45).l(62, 43).m(45, 50).l(63, 49).m(47, 55).l(62, 55).m(49, 61).l(59, 62).m(51, 67).l(56, 68), '#ffb84a', 1.1, { a: 0.75 });
  R.fill(P().circ(47.5, 27.5, 1.7), '#ffdf9a');
  R.fill(P().circ(22, 62, 3).circ(28, 72, 2).circ(72, 66, 2.6).circ(20, 50, 1.6).circ(68, 76, 1.6), '#ffe7a8', { a: 0.6 });
  R.fill(P().m(14, 40).c(14, 22, 26, 12, 42, 9).c(30, 17, 22, 26, 20, 42).c(18, 48, 14, 48, 14, 40).z(), '#fff3cf', { a: 0.7, clip: b });
  R.line(P().m(77, 58).q(74, 80, 54, 91), '#ffe09a', 2, { a: 0.7 });
}};

D.rx_pallas = { w: 100, h: 94, draw(R) {
  R.glow(50, 42, 58, '#d6e25a', 0.46);
  R.part(P().rp([24, 76, 76, 76, 84, 93, 16, 93], 2), '#26282b', { d: 5 });
  R.part(P().rr(34, 83, 32, 6, 1), C.brass, { d: 1.4, out: false });
  const pts = [12, 24, 30, 6, 56, 3, 82, 12, 97, 36, 92, 62, 70, 80, 40, 82, 14, 70, 3, 46];
  R.part(P().rp(pts, 7), '#4a4038', { d: 6, hw: 1.6 });
  const k = 0.9, f = pts.map((v, i) => (i % 2 ? 42 + (v - 42) * k : 50 + (v - 50) * k));
  const s = R.part(P().rp(f, 6), '#aab1b0', { d: 3, hw: 1.5, out: false });
  R.line(P().m(10, 60).l(60, 4).m(26, 78).l(90, 16).m(20, 20).l(80, 78), '#e8ecea', 1, { a: 0.5, clip: s });
  // clear green stones, cut flat, set in the iron: hand-laid polygons with narrow walls of metal between them
  const cells = [[17, 27, 31, 12, 43, 17, 40, 31, 24, 36], [47, 14, 62, 8, 72, 14, 66, 26, 50, 28], [76, 16, 86, 23, 90, 36, 78, 36, 71, 26],
    [10, 40, 22, 40, 26, 52, 18, 63, 10, 54], [28, 39, 43, 35, 52, 45, 44, 57, 31, 54], [53, 33, 68, 30, 74, 42, 66, 53, 56, 47],
    [78, 42, 92, 41, 89, 57, 78, 60, 71, 53], [24, 60, 41, 61, 43, 75, 30, 76, 20, 69], [48, 60, 61, 54, 69, 63, 62, 76, 49, 75]];
  const bd = P(), hi = P(), hl = P();
  for (const c of cells) {
    let x = 0, y = 0; for (let i = 0; i < 10; i += 2) { x += c[i] / 5; y += c[i + 1] / 5; }
    bd.rp(c, 2.4); hi.poly([c[0], c[1], c[2], c[3], c[4], c[5], x, y].map((v, i) => (i % 2 ? y + (v - y) * 0.84 : x + (v - x) * 0.84)));
    hl.poly([c[0], c[1], c[2], c[3], x, y].map((v, i) => (i % 2 ? y + (v - y) * 0.7 : x + (v - x) * 0.7)));
  }
  R.part(bd, '#8b9a22', { d: 3, hw: 1.3, out: false });
  R.fill(hi, '#cfdc4e', { a: 0.75 }); R.fill(hl, '#fbffd2', { a: 0.7 });
  R.fill(star(62, 36, 9, 1.6), '#ffffff', { a: 0.9 });
}};

D.rx_shipbottle = { w: 176, h: 88, draw(R) {
  R.glow(74, 44, 82, '#ffc25a', 0.5);
  R.part(P().rp([26, 70, 40, 70, 46, 87, 16, 87], 2), C.wood, { d: 4 }); R.part(P().rp([98, 70, 112, 70, 122, 87, 92, 87], 2), C.wood, { d: 4 });
  const g = P().m(14, 8).l(112, 8).c(132, 8, 132, 28, 148, 30).l(158, 30).l(158, 50).l(148, 50).c(132, 52, 132, 74, 112, 74).l(14, 74).c(2, 74, 2, 8, 14, 8).z();
  R.part(g, '#3c5f5a', { d: 7, hw: 1.8 });
  radial(R, g, 66, 42, 72, [[0, '#f6d794', 0.75], [0.45, '#a5a878', 0.5], [1, '#2f5a56', 0.1]]);
  // sea, hull, three masts
  R.fill(P().m(4, 58).q(16, 52, 28, 58).q(42, 64, 56, 57).q(70, 51, 84, 58).q(98, 64, 112, 57).q(122, 53, 132, 60).l(118, 74).l(12, 74).q(4, 70, 4, 58).z(), '#23576b', { clip: g });
  R.line(P().m(4, 63).q(18, 58, 32, 64).q(46, 69, 60, 63).q(76, 58, 92, 64).q(106, 69, 122, 63), '#8fc4c4', 1.2, { a: 0.7, clip: g });
  R.line(P().m(36, 48).l(36, 18).m(62, 48).l(62, 12).m(86, 48).l(86, 19).m(104, 40).l(86, 20).m(24, 42).l(36, 20), '#3a2216', 1.5);
  const sail = (x, y, w, h) => P().m(x - w, y).q(x, y - 1.4, x + w, y).q(x + w * 1.5, y + h / 2, x + w * 0.9, y + h).q(x, y + h - 2, x - w * 0.9, y + h).q(x - w * 0.4, y + h / 2, x - w, y).z();
  const sl = P(); for (const [x, y, w, h] of [[36, 20, 7, 10], [36, 32, 9, 11], [62, 14, 8, 11], [62, 27, 10.5, 15], [86, 21, 7, 9], [86, 32, 9, 11]]) sl.o.push(...sail(x, y, w, h).o), sl._b(x - w, y), sl._b(x + w, y + h);
  R.part(sl, '#e6dbbd', { d: 2.4, hw: 0.9, out: false, lw: 0.9 });
  R.part(P().m(20, 45).l(29, 48).l(94, 48).l(110, 41).c(108, 52, 102, 59, 94, 61).l(32, 61).c(25, 58, 21, 52, 20, 45).z(), '#5b3020', { d: 5, hw: 1.2, out: false });
  R.line(P().m(25, 52).l(103, 51.4), '#c79a52', 1.1, { a: 0.8 });
  const la = P(); for (const x of [36, 46, 56, 66, 76, 86, 96]) la.circ(x, 55.4, 1.9); la.circ(22, 42, 2.4).circ(62, 9.6, 2.2);
  R.line(la, '#ffcf62', 3, { a: 0.35 }); R.fill(la, '#fff0b0');
  // glass on top
  R.fill(P().rr(14, 12, 92, 5, 2.5), '#ffffff', { a: 0.5 }); R.fill(P().rr(8, 24, 3.4, 30, 1.7), '#ffffff', { a: 0.3 });
  R.part(P().rr(155, 27, 7, 26, 2.5), '#567a74', { d: 3 });
  R.part(P().rp([161, 31, 174, 33, 174, 47, 161, 49], 2), '#b98a5a', { d: 4 });
  R.tube(P().m(144, 28).l(144, 52), '#d8c294', 3.4); R.tube(P().m(149, 29).l(149, 51), '#d8c294', 3.4);
}};

D.rx_musicbox = { w: 160, h: 92, draw(R) {
  R.glow(74, 50, 80, '#f08cb0', 0.42);
  const wd = '#5a2a30', br = '#c79c4c';
  // lid with inlaid moon and waves
  const lid = R.part(P().rp([14, 2, 128, 2, 140, 40, 2, 40], 3), wd, { d: 5, hw: 1.6 });
  R.line(P().rp([19, 6, 123, 6, 132, 36, 10, 36], 2), br, 1.1, { a: 0.9 });
  R.fill(EMBLEMS.moon(at(106, 18, 10)), '#d8ecdf');
  R.line(P().m(18, 28).q(28, 20, 38, 27).q(48, 34, 58, 27).q(68, 20, 78, 27).q(88, 34, 98, 28).m(14, 34).q(28, 28, 42, 33).q(56, 38, 70, 33).q(84, 28, 98, 33).q(112, 38, 126, 33), '#a8dcd2', 2, { a: 0.9, clip: lid });
  R.fill(star(52, 14, 5, 1.1), '#f3e6d0'); R.fill(star(78, 11, 3.6, 0.9), '#f3e6d0');
  // inside
  R.part(P().rect(6, 38, 130, 26), '#241416', { d: 5, inset: true });
  R.part(P().rr(14, 42, 90, 20, 5), br, { d: 7, hw: 2 });
  const pin = P(); for (let i = 0; i < 46; i++) pin.circ(20 + hash(i) * 78, 45 + Math.floor(hash(i + 50) * 5) * 3.2, 0.9);
  R.fill(pin, '#5e3a10', { a: 0.95 });
  R.part(P().rr(104, 46, 9, 12, 2), C.steel, { d: 3, out: false }); R.part(P().circ(122, 51, 8.5).circ(122, 51, 3, true), br, { d: 2.4, out: false });
  const cb = P(); for (let x = 16; x < 102; x += 4.2) cb.rect(x, 57, 2.8, 9); cb.rect(14, 64, 92, 4);
  R.part(cb, '#aeb8ba', { d: 1.4, hw: 0.9, out: false });
  // the case in front
  const f = R.part(P().rp([2, 66, 140, 66, 136, 91, 6, 91], 3), wd, { d: 6, hw: 1.6 });
  R.line(P().m(10, 71).l(132, 71).m(12, 86).l(130, 86), br, 1.1, { a: 0.85, clip: f });
  R.fill(EMBLEMS.wave(at(71, 78.5, 6)), '#a8dcd2'); R.fill(EMBLEMS.note(at(48, 78.5, 5)), '#d8ecdf'); R.fill(EMBLEMS.note(at(94, 78.5, 5)), '#d8ecdf');
  // crank
  R.tube(P().m(136, 78).l(148, 78).l(148, 58), C.steel, 3.6); R.part(P().rr(143, 45, 10, 15, 4), '#e0d3b4', { d: 3 });
}};

D.rx_karakuri = { w: 58, h: 118, draw(R) {
  R.glow(29, 56, 62, '#f07a6a', 0.42);
  const ki = '#2f4d74', skin = '#ecdfc8';
  // wheels and base
  R.part(P().circ(17, 110, 6.4), C.brass, { d: 2.4 }); R.part(P().circ(41, 110, 6.4), C.brass, { d: 2.4 });
  R.part(P().rr(6, 102, 46, 7, 2), C.wood, { d: 3 });
  // skirt, robe
  const sk = R.part(P().m(17, 66).l(41, 66).c(46, 82, 52, 94, 54, 104).l(4, 104).c(6, 94, 12, 82, 17, 66).z(), '#a83c34', { d: 7, hw: 1.6 });
  R.line(P().m(22, 72).l(15, 103).m(29, 72).l(29, 103).m(36, 72).l(43, 103), '#5e1a1a', 1.2, { a: 0.7, clip: sk });
  const b = R.part(P().m(20, 36).l(38, 36).c(48, 39, 52, 48, 53, 62).l(43, 68).l(41, 72).l(17, 72).l(15, 68).l(5, 62).c(6, 48, 10, 39, 20, 36).z(), ki, { d: 6, hw: 1.6 });
  R.line(scales(4, 46, 56, 72, 8, 5), '#9cc0d8', 0.9, { a: 0.6, clip: b });
  R.fill(P().poly([21, 36, 29, 50, 37, 36, 33, 35, 25, 35]), '#efe6d2');
  R.line(P().m(20, 36).l(30, 52).m(38, 36).l(27, 53), '#d06a50', 2.4, { u: true });
  R.part(P().rr(16, 62, 26, 9, 1.5), '#c79a45', { d: 2.4, out: false });
  // head
  R.part(P().ell(29, 20, 14.5, 16), skin, { d: 5, hw: 1.6 });
  const hd = P().m(14, 22).c(11, 6, 20, 1, 29, 1).c(38, 1, 47, 6, 44, 22).c(43, 13, 38, 11, 29, 11).c(20, 11, 15, 13, 14, 22).z();
  R.part(hd, '#211c22', { d: 3, hw: 1.2 });
  R.part(P().rr(23, -2, 12, 6, 3), '#211c22', { d: 2 }); R.tube(P().m(20, 4).l(38, 4), '#cf4a3c', 2.2);
  R.fill(P().ell(23.4, 21.5, 2, 1.2).ell(34.6, 21.5, 2, 1.2), '#2a1c1c'); R.fill(P().ell(29, 28.6, 2.2, 1.3), '#b8322c');
  R.fill(P().ell(20.4, 26, 2.6, 1.6).ell(37.6, 26, 2.6, 1.6), '#e09880', { a: 0.55 });
  // tray, cup, hands
  R.part(P().rp([7, 56, 51, 56, 48, 62, 10, 62], 1.5), '#2a1a18', { d: 2.4, hw: 1.4, ao: 0.4 });
  R.part(P().m(20, 44).l(38, 44).c(38, 52, 34, 56, 29, 56).c(24, 56, 20, 52, 20, 44).z(), '#8fc0b0', { d: 4, hw: 1.4, ao: 0.4 });
  R.fill(P().ell(29, 44.6, 7.6, 1.6), '#4a5a2e');
  R.part(P().circ(9, 58, 4).circ(49, 58, 4), skin, { d: 2 });
}};

// ===== weapons (muzzle to the right) ==========================================================
D.rx_minogame = { w: 178, h: 102, draw(R) {
  R.glow(84, 42, 86, '#4fc79a', 0.45);
  const st = '#5f7a72', dk = '#33443f', sh = '#9a6e34';
  // tassel of green silk, like the weed on an old turtle
  const ts = R.part(P().m(14, 82).l(27, 86).q(34, 94, 30, 102).l(3, 102).q(4, 90, 14, 82).z(), '#3f8f62', { d: 4 });
  R.line(P().m(17, 85).q(10, 94, 9, 102).m(20, 86).q(17, 94, 17, 102).m(24, 87).q(25, 94, 24, 102), '#1c4a34', 1.1, { a: 0.8, clip: ts });
  // barrel: full lug, rib
  R.part(P().rp([92, 34, 158, 34, 152, 45, 92, 47], 3), dk, { d: 4 });
  const ba = R.part(P().rr(88, 18, 86, 18, 2), st, { d: 6, hw: 1.8 });
  R.line(damask(88, 18, 176, 36, 5, 2.2, 13), '#b8dccb', 1, { a: 0.6, clip: ba });
  R.part(P().rp([90, 12, 168, 12, 170, 19, 90, 19], 1), dk, { d: 2 });
  slots(R, 96, 160, 14, 2.6, 12, 7);
  R.part(P().rr(168, 15, 8, 23, 2).rp([160, 5, 168, 12, 154, 12], 1), C.brass, { d: 2.6 });
  // frame, hammer, trigger
  R.part(P().rp([36, 6, 45, 4, 47, 9, 43, 12, 48, 20, 40, 24], 1.5), dk, { d: 2.6 });
  const fr = R.part(P().rp([44, 13, 96, 13, 96, 50, 86, 58, 58, 58, 46, 48, 38, 30], [4, 1, 3, 5, 5, 4, 5]), st, { d: 6, hw: 1.7 });
  R.line(damask(38, 44, 98, 60, 4, 1.8, 11), '#b8dccb', 0.9, { a: 0.45, clip: fr });
  guard(R, 58, 55, 88, 74, dk, 3); R.part(P().rp([71, 57, 76, 57, 76, 66, 72, 69], 1), C.brass, { d: 1 });
  // cylinder of eight
  R.part(P().rr(57, 19, 30, 32, 4), shade(st, 0.12), { d: 8, hw: 1.8, ao: 0.4 });
  R.part(merge([24, 33, 42].map((y) => P().rr(66, y, 19, 5, 2.5))), dk, { d: 1.6, inset: true, out: false, line: false });
  R.line(P().m(61.5, 20).l(61.5, 50), OUTLINE, 1, { a: 0.5 });
  // grip of shell plates
  const gp = R.part(P().m(40, 28).c(38, 44, 26, 58, 12, 76).c(10, 84, 22, 92, 32, 89).c(42, 78, 52, 66, 57, 54).c(52, 48, 46, 40, 44, 30).z(), sh, { d: 7, hw: 1.8 });
  const hx = P(), hk = P(); for (const [x, y, r] of [[45, 50, 7], [36, 60, 7.4], [27, 72, 7.4], [47, 62, 5], [37, 74, 5.4], [31, 52, 4.4], [20, 80, 4]]) { const p = []; for (let i = 0; i < 6; i++) p.push(x + r * Math.cos(0.9 + i * TAU / 6), y + r * Math.sin(0.9 + i * TAU / 6)); hx.poly(p); hk.poly(p.map((v, i) => (i % 2 ? y + (v - y) * 0.5 : x + (v - x) * 0.5))); }
  R.fill(hx, '#3e2814', { a: 0.85, clip: gp }); R.fill(hk, '#c08a3e', { a: 0.9, clip: gp });
}};

D.rx_kagero = { w: 160, h: 104, draw(R) {
  R.glow(80, 48, 84, '#b69cff', 0.48);
  const ti = '#a9aeb4', dk = '#3c4048', wg = '#8f7fd0';
  // wing stock: a wire loop with a membrane
  const w1 = P().m(58, 26).c(40, 10, 14, 8, 4, 20).c(-1, 34, 12, 54, 26, 56).c(40, 54, 52, 44, 58, 38).z();
  R.fill(w1, wg, { a: 0.42 }); 
  R.line(P().m(58, 32).q(30, 24, 5, 24).m(46, 29).q(34, 40, 22, 55).m(38, 26).q(26, 30, 9, 42).m(48, 28).q(40, 18, 28, 12).m(36, 26).q(26, 18, 14, 14).m(30, 25).q(24, 34, 16, 50), '#e2d8ff', 1, { a: 0.75 });
  R.tube(w1, ti, 3.6);
  // barrel
  R.part(P().rr(124, 31, 30, 6.4, 1.5), dk, { d: 2 }); R.part(P().rr(144, 28.5, 14, 11.4, 2), ti, { d: 2.6 });
  R.line(P().m(148, 30).l(148, 38).m(152, 30).l(152, 38), OUTLINE, 1.2, { a: 0.7 });
  // magazine: clear, the rounds show
  const mg = P().m(88, 46).l(104, 46).q(106, 72, 116, 92).l(100, 98).q(89, 76, 88, 46).z();
  R.part(mg, '#6f66a4', { d: 4, hw: 1.4 });
  const rd = P(); for (let i = 0; i < 7; i++) rd.rr(91 + i * i * 0.23, 51 + i * 6, 12, 3.4, 1.5); R.fill(rd, '#e0b45e', { a: 0.95, clip: mg });
  R.part(P().rp([99, 92, 118, 87, 120, 93, 101, 100], 1.5), dk, { d: 1.6 });
  // open grip
  R.part(P().rp([58, 46, 76, 46, 70, 86, 50, 86], [2, 2, 5, 5]).rp([63, 53, 70, 53, 65, 79, 56.5, 79], 2, true), ti, { d: 3, hw: 1.6 });
  guard(R, 74, 46, 91, 60, dk, 2.6); R.part(P().rp([81, 47, 84.4, 47, 85, 56, 82, 57], 1), wg, { d: 1 });
  // receiver, pierced
  const rc = P().rp([54, 24, 122, 24, 128, 30, 128, 39, 118, 48, 60, 48, 52, 40], 4);
  rc.rp([84, 29, 96, 29, 90, 42, 78, 42], 2, true).rp([101, 29, 111, 29, 105, 42, 95, 42], 2, true).rp([116, 29, 122, 32, 118, 40, 110, 42], 2, true);
  R.part(P().rect(74, 27, 48, 17), dk, { d: 0, hl: 0, out: false });
  R.line(P().m(76, 35).l(122, 35), '#d6b26a', 3.4, { u: true });
  R.part(rc, ti, { d: 4, hw: 1.7 });
  R.part(P().rr(57, 28, 17, 5, 2), dk, { d: 1.4, out: false });
  // upper wing over the barrel
  const w2 = P().m(76, 26).c(92, 4, 124, 0, 142, 8).c(146, 16, 130, 24, 118, 26).z();
  R.part(w2, wg, { d: 3, hw: 1.5, alpha: 0.8 });
  R.line(P().m(80, 25).q(108, 12, 142, 10).m(98, 17).q(108, 20, 116, 26).m(96, 18).q(104, 8, 116, 3.6).m(112, 13).q(120, 17, 128, 22).m(108, 14).q(116, 8, 128, 4.6), '#e9e2ff', 1, { a: 0.85 });
  R.part(P().rp([60, 24, 62, 15, 68, 15, 70, 24], 1), dk, { d: 1.6 });
  R.fill(star(92, 10, 6, 1.2), '#ffffff', { a: 0.9 });
}};

D.rx_toki = { w: 344, h: 112, draw(R) {
  R.glow(110, 56, 110, '#f59a94', 0.42); R.glow(250, 44, 80, '#f59a94', 0.22);
  const pk = '#e0b0a4', vm = '#b5412f', sv = '#a3aaa8', dk = '#2b3336';
  // barrel with rib, tube below
  R.part(P().rr(176, 42, 128, 9, 4), dk, { d: 3 }); R.part(P().rr(298, 40, 14, 13, 3), sv, { d: 3 });
  R.part(P().rr(170, 25, 172, 12, 2), dk, { d: 4, hw: 1.6 });
  R.part(P().rr(172, 19, 164, 4, 1), '#3f4a4d', { d: 1.2 }); slots(R, 180, 330, 23, 2.6, 13, 8);
  R.part(P().rr(326, 23, 17, 16, 2.5), sv, { d: 3.4 }); R.part(P().circ(332, 16.5, 3.4), '#e0503a', { d: 1.4 });
  R.part(P().rr(284, 23, 9, 31, 2), sv, { d: 2.4 });
  // stock: a bird's neck
  const sk = R.part(P().m(112, 28).c(92, 30, 84, 38, 66, 40).l(8, 44).q(3, 45, 4, 52).l(12, 100).q(14, 106, 21, 103).l(76, 70).c(86, 64, 92, 72, 100, 78).c(108, 80, 114, 72, 112, 62).l(116, 54).z(), pk, { d: 10, hw: 2 });
  linear(R, sk, 4, 0, 96, 0, [[0, vm, 0.6], [0.3, vm, 0.12], [1, vm, 0]]);
  R.line(P().m(14, 60).q(46, 58, 82, 44).m(16, 72).q(50, 66, 88, 48).m(18, 84).q(50, 74, 92, 54).m(20, 96).q(50, 80, 84, 64).m(30, 50).l(36, 60).m(46, 48).l(53, 57).m(62, 44).l(70, 51).m(30, 68).l(37, 78).m(47, 63).l(54, 73), '#a8483a', 1.2, { a: 0.55, clip: sk });
  R.part(P().rp([2, 44, 10, 43, 20, 103, 12, 106], 2), dk, { d: 2.4 });
  // receiver, engraved silver
  guard(R, 118, 56, 152, 76, dk, 3); R.part(P().rp([133, 57, 138, 57, 139, 66, 135, 69], 1), '#d2a24a', { d: 1 });
  const rc = R.part(P().rp([108, 22, 178, 20, 180, 54, 166, 60, 118, 60, 106, 46], [5, 2, 3, 4, 5, 5]), sv, { d: 7, hw: 1.9 });
  // the crested bird on the side
  R.fill(P().m(170, 32).c(158, 24, 148, 28, 142, 34).c(132, 34, 122, 40, 114, 52).c(126, 48, 134, 50, 144, 48).c(154, 46, 154, 38, 160, 35).c(164, 34, 167, 34, 176, 40).z(), vm, { a: 0.9, clip: rc });
  R.line(P().m(122, 49).q(132, 42, 144, 40).m(126, 51).q(136, 46, 146, 44), '#f3d8cc', 1, { a: 0.8 });
  R.part(P().rr(140, 24, 26, 6.4, 2), dk, { d: 1.8, inset: true, out: false });
  R.part(P().circ(162, 27.2, 2.6), '#d2a24a', { d: 1, out: false });
  // forend
  const fe = R.part(P().m(182, 36).l(268, 38).q(280, 42, 276, 52).q(270, 60, 256, 58).l(186, 58).q(180, 56, 180, 46).z(), pk, { d: 7, hw: 1.9 });
  linear(R, fe, 182, 0, 280, 0, [[0, vm, 0], [0.6, vm, 0.08], [1, vm, 0.6]]);
  R.line(P().m(186, 44).l(272, 46).m(186, 51).l(272, 52).m(200, 44).l(208, 51).m(218, 44).l(226, 51).m(236, 45).l(244, 52).m(254, 45).l(262, 52), '#a8483a', 1.2, { a: 0.55, clip: fe });
  R.tube(P().m(272, 57).q(292, 74, 276, 84), vm, 3); R.part(P().rp([271, 82, 281, 82, 283, 99, 269, 99], 1), vm, { d: 2.6 });
}};

D.rx_ojiro = { w: 344, h: 116, draw(R) {
  R.glow(60, 48, 82, '#ffe7b8', 0.42); R.glow(210, 44, 100, '#ffd68a', 0.26);
  const wh = '#d9d2be', br = '#5a4532', dk = '#2f3536', yl = '#d09a38';
  // barrel and the yellow beak
  R.part(P().rr(256, 34, 58, 8.4, 1), dk, { d: 2.4 });
  R.part(P().rr(262, 47, 34, 5, 2), dk, { d: 1.6 });
  R.part(P().m(306, 28).l(328, 28).c(338, 29, 342, 38, 340, 52).c(336, 46, 330, 47, 306, 47).z(), yl, { d: 5, hw: 1.8 });
  R.line(P().m(314, 31).l(314, 42).m(321, 31).l(321, 42), OUTLINE, 1.6, { a: 0.75 });
  // stock: a white tail, open in the middle
  const sk = P().m(104, 26).l(20, 20).q(6, 20, 6, 32).l(8, 84).q(9, 92, 18, 89).l(62, 68).q(76, 62, 82, 70).l(92, 58).l(106, 52).z();
  sk.rp([34, 40, 84, 42, 78, 52, 60, 57, 34, 66], 6, true);
  const s2 = R.part(sk, wh, { d: 8, hw: 2 });
  R.line(P().m(26, 26).q(60, 34, 100, 33).m(12, 34).l(24, 36).m(13, 50).l(26, 48).m(14, 64).l(27, 60).m(16, 78).l(34, 70).m(38, 72).l(58, 62).m(92, 34).l(96, 50), '#8f866e', 1.4, { a: 0.7, clip: s2 });
  R.part(P().rr(1, 20, 9, 70, 3), dk, { d: 3 });
  // magazine, grip
  const mg = R.part(P().m(166, 56).l(192, 56).q(195, 80, 212, 100).l(188, 111).q(170, 88, 166, 56).z(), br, { d: 6, hw: 1.7 });
  R.line(P().m(171, 66).l(192, 64).m(174, 78).l(196, 74).m(179, 90).l(202, 85), '#c9a36a', 1.4, { a: 0.55, clip: mg });
  R.part(P().rp([106, 56, 130, 56, 120, 102, 96, 100], [2, 2, 6, 6]), wh, { d: 6, hw: 1.7 });
  guard(R, 128, 56, 168, 74, dk, 3); R.part(P().rp([143, 58, 148, 58, 150, 66, 146, 70], 1), yl, { d: 1 });
  // receiver
  R.part(P().rp([98, 40, 206, 40, 206, 54, 196, 60, 112, 60, 98, 52], 3), shade(dk, 0.08), { d: 5 });
  const rc = R.part(P().rp([96, 20, 208, 20, 208, 44, 96, 44], [5, 2, 2, 3]), br, { d: 7, hw: 1.8 });
  R.part(P().rr(152, 25, 34, 9, 2), dk, { d: 2, inset: true, out: false }); R.part(P().rr(182, 27, 12, 5, 2), C.steelL, { d: 1.4, out: false });
  R.fill(EMBLEMS.bird(at(122, 32, 12)), '#e6d8b4', { a: 0.9, clip: rc });
  // forend: layered feathers
  const fe = R.part(P().rp([204, 19, 264, 22, 272, 32, 266, 52, 204, 56], [2, 6, 6, 6, 2]), br, { d: 7, hw: 1.8 });
  const ft = P(); for (let y = 0; y < 3; y++) for (let x = 0; x < 5 - (y % 2); x++) { const X = 210 + x * 14 + (y % 2) * 7, Y = 25 + y * 9; ft.m(X, Y).q(X + 13, Y + 0.6, X + 17, Y + 4.4).q(X + 10, Y + 8.4, X, Y + 7).z(); }
  R.fill(ft, '#8a6c4c', { a: 0.9, clip: fe }); R.line(ft, '#241a10', 0.9, { a: 0.7, clip: fe });
  rail(R, 100, 262, 13.5, 7, dk);
  R.part(P().rp([110, 14, 126, 14, 123, 5, 113, 5], 1.5), dk, { d: 2 }); R.part(P().rp([246, 15, 256, 15, 254, 4, 248, 4], 1), yl, { d: 1.6 });
}};

D.rx_ikkaku = { w: 408, h: 116, draw(R) {
  R.glow(300, 50, 110, '#a8d8ff', 0.45); R.glow(110, 60, 110, '#6fa8e0', 0.3);
  const iv = '#dcd0ae', sk = '#54697a', dk = '#2a3238', br = '#b8924c';
  // folded bipod
  R.tube(P().m(196, 66).l(268, 63), dk, 4); R.tube(P().m(196, 72).l(262, 71), dk, 4);
  // the horn: a tapering, twisted barrel
  const hn = R.part(P().poly([188, 36, 394, 43, 394, 53, 188, 60]), iv, { d: 7, hw: 1.9 });
  const tw = P(), tl = P();
  for (let x = 182, st = 15; x < 396; x += st, st *= 0.965) { const h = 12 - (x - 188) * 0.034; tw.m(x, 48 - h - 1).q(x + st * 0.25, 48 + 1, x + st * 0.95, 48 + h + 1); tl.m(x + 3, 48 - h).q(x + 3 + st * 0.25, 48, x + 3 + st * 0.7, 48 + h * 0.4); }
  R.line(tw, '#5e4d2e', 1.9, { a: 0.9, clip: hn }); R.line(tl, '#fffbe8', 1.5, { a: 0.7, clip: hn });
  R.part(P().rp([388, 39, 406, 41, 406, 55, 388, 57], 2), dk, { d: 3 });
  R.line(P().m(394, 43).l(394, 53).m(400, 43).l(400, 53), br, 1.4, { a: 0.9 });
  // stock in the speckled grey of the whale
  const s = P().m(206, 46).l(214, 52).q(214, 64, 200, 66).l(136, 68).l(128, 72).q(122, 78, 120, 98).q(118, 106, 104, 104).q(94, 102, 98, 92).q(102, 76, 90, 74).q(66, 78, 46, 94).l(18, 98).q(10, 98, 9, 88).l(6, 40).q(6, 32, 16, 32).l(72, 36).q(90, 40, 104, 46).z();
  s.rp([36, 54, 78, 56, 74, 64, 46, 78, 36, 78], 6, true);
  const b = R.part(s, sk, { d: 9, hw: 2 });
  const sp = P(); for (let i = 0; i < 46; i++) { const r = 1 + hash(i + 9) * 2.2; sp.ell(12 + hash(i) * 196, 34 + hash(i + 200) * 66, r * 1.3, r, false, hash(i)); }
  R.fill(sp, '#c3d2d8', { a: 0.6, clip: b });
  R.part(P().rr(1, 32, 10, 66, 3), C.rubber, { d: 3 }); R.part(P().rp([28, 26, 74, 28, 78, 37, 26, 35], 4), dk, { d: 3 });
  // action
  R.part(P().rp([152, 62, 186, 62, 188, 88, 156, 90], 3), dk, { d: 5, hw: 1.5 });
  guard(R, 122, 66, 154, 82, dk, 3); R.part(P().rp([135, 68, 139, 68, 141, 76, 137, 79], 1), br, { d: 1 });
  R.part(P().rp([98, 38, 200, 34, 206, 40, 206, 58, 98, 58], [5, 3, 2, 3, 3]), dk, { d: 6, hw: 1.6 });
  R.part(P().rr(146, 41, 34, 9, 3), C.steelL, { d: 2, out: false }); R.tube(P().m(124, 48).l(116, 64), C.steelL, 4); R.part(P().circ(115, 66, 5), iv, { d: 2 });
  for (const x of [190, 199]) R.part(P().rr(x, 33, 5, 29, 1.5), br, { d: 1.8, out: false });
  // scope
  for (const x of [122, 172]) R.part(P().rr(x, 24, 10, 14, 1.5), br, { d: 2 });
  R.part(P().rr(108, 13, 92, 13, 5), '#262e33', { d: 4, hw: 1.5 });
  R.part(P().rp([98, 8, 116, 8, 124, 13, 124, 26, 116, 31, 98, 31], 2), '#20272b', { d: 4 }); R.part(P().rp([180, 13, 196, 5, 222, 5, 222, 34, 196, 34, 180, 26], 2), '#20272b', { d: 5, hw: 1.5 });
  R.part(P().rr(142, 4, 15, 11, 2), br, { d: 2.4 }); R.part(P().rr(203, 5, 5, 29, 1), br, { d: 1.6, out: false });
  R.fill(P().rr(218, 8, 3.4, 23, 1.6), '#8fd0ff', { a: 0.95 }); glint(R, P().rr(126, 15.4, 50, 2, 1), 0.28);
}};

// ===== ammunition =============================================================================
D.rx_nagi = { w: 100, h: 100, draw(R) {
  R.glow(52, 44, 56, '#8fd0ff', 0.6);
  const one = (cx, base, k, dim) => {
    const r = 10.5 * k, rn = r * 0.64, ry = r * 0.3, yb = base - r * 5, ys = yb - r, mo = ys - r * 0.9;
    // bullet: pearl with a dark ring of ripples
    const bl = R.part(P().m(cx - rn, mo + 1).c(cx - rn * 1.05, mo - r * 1.6, cx - rn * 0.36, mo - r * 2.7, cx, mo - r * 3.3).c(cx + rn * 0.36, mo - r * 2.7, cx + rn * 1.05, mo - r * 1.6, cx + rn, mo + 1).z(), shade('#c3d6de', dim), { d: r * 0.45, hw: 1.3 });
    R.line(P().m(cx - r, mo - r * 0.5).q(cx, mo - r * 0.2, cx + r, mo - r * 0.5).m(cx - r, mo - r).q(cx, mo - r * 0.7, cx + r, mo - r), '#3f6f94', 1.2, { a: 0.85, clip: bl });
    const cs = R.part(P().m(cx - rn, mo).e(cx, mo, rn, ry * 0.6, Math.PI, 0, true).l(cx + rn, ys).l(cx + r, yb).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).l(cx - r, yb).l(cx - rn, ys).z(), shade('#2f5673', dim), { d: r * 0.6, hw: 1.5 });
    const w = P(); for (let i = 0; i < 4; i++) { const y = yb + r * (0.7 + i * 0.95); w.m(cx - r, y).q(cx - r * 0.5, y - r * 0.42, cx, y).q(cx + r * 0.5, y + r * 0.42, cx + r, y); }
    R.line(w, '#a8d8ee', 1.3, { a: 0.85, clip: cs });
    R.part(P().m(cx - r * 1.05, base - r * 0.5).e(cx, base - r * 0.5, r * 1.05, ry, Math.PI, 0, true).l(cx + r * 1.05, base).e(cx, base, r * 1.05, ry, 0, Math.PI).z(), shade('#b9c4c6', dim), { d: r * 0.5, hw: 1.1 });
  };
  one(41, 86, 0.8, -0.12); one(66, 94, 0.9, 0);
  R.fill(star(63, 20, 10, 1.6), '#ffffff', { a: 0.95 });
  R.text('7.62', 0, 100, Math.min(12, Math.max(7.5, R.lod * 0.21)));
}};

// ===== armour =================================================================================
D.rx_baleen = { w: 100, h: 100, draw(R) {
  R.glow(50, 54, 60, '#5f9ad8', 0.45);
  const bk = '#333d48', cd = '#3f8f94', iv = '#d9cfb2';
  // straps, collar of baleen bristles
  R.part(P().rp([24, 8, 38, 6, 40, 30, 22, 30], 4), bk, { d: 4 }); R.part(P().rp([62, 6, 76, 8, 78, 30, 60, 30], 4), bk, { d: 4 });
  const co = R.part(P().m(32, 14).c(32, 2, 68, 2, 68, 14).l(64, 26).q(50, 32, 36, 26).z(), '#5b636b', { d: 5, hw: 1.6 });
  const br = P(); for (let i = 0; i <= 12; i++) br.m(32 + i * 3, 4).l(38 + i * 2, 30); R.line(br, '#1a2026', 1, { a: 0.7, clip: co });
  // shoulder pieces of three laths
  for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) { const X = (x) => 50 + s * x, y = 18 + i * 10; R.part(P().rp([X(27 + i * 2), y, X(40 + i * 3), y + 4, X(44 + i * 2.4), y + 15, X(28 + i * 2), y + 13], 2.5), shade(bk, 0.1 - i * 0.05), { d: 3.4, hw: 1.5 }); }
  // skirts
  for (const [a, b, t] of [[17, 33, -5], [33.5, 49.5, -1.6], [50.5, 66.5, 1.6], [67, 83, 5]]) { const f = R.part(P().rp([a, 72, b, 72, b + t, 97, a + t, 97], 2), shade(bk, -0.06), { d: 4, hw: 1.4 }); R.line(P().m(a, 80).l(b + t, 80).m(a + t, 88).l(b + t, 88), cd, 2, { a: 0.95, clip: f }); }
  // the body: overlapping rows of polished laths, laced
  const row = (y, w0, w1, h, c) => {
    const p = R.part(P().rp([50 - w0, y, 50 + w0, y, 50 + w1, y + h, 50 - w1, y + h], 3), c, { d: 4.5, hw: 1.8, ao: 0.45 });
    const l = P(), g = P(); for (let x = 50 - w1 + 5; x < 50 + w1; x += 5.6) { l.m(x, y).l(x, y + h); g.m(x + 1.6, y + 2).l(x + 1.6, y + h * 0.62); }
    R.line(l, '#10161b', 1.1, { a: 0.75, clip: p }); R.line(g, '#a8bccb', 1.2, { a: 0.5, clip: p });
  };
  row(62, 31, 34, 13, bk); row(50, 29, 31, 14, shade(bk, 0.05)); row(38, 28, 29.5, 14, shade(bk, 0.09)); row(25, 24, 28.5, 15, shade(bk, 0.13));
  R.line(P().m(22, 38).l(78, 38).m(21, 50.5).l(79, 50.5).m(20, 62.6).l(80, 62.6), cd, 2.2, { a: 0.95 });
  const kn = P(); for (const y of [38, 50.5, 62.6]) for (const x of [26, 34, 42, 50, 58, 66, 74]) kn.m(x - 1.4, y - 3).l(x - 1.4, y + 3).m(x + 1.4, y - 3).l(x + 1.4, y + 3); R.line(kn, '#7fd0cc', 1.3, { a: 0.95 });
  // whale tail of ivory
  R.part(P().m(50, 60).c(48, 52, 46, 48, 45, 44).c(40, 44, 34, 40, 32, 31).c(39, 31, 46, 32, 50, 37).c(54, 32, 61, 31, 68, 31).c(66, 40, 60, 44, 55, 44).c(54, 48, 52, 52, 50, 60).z(), iv, { d: 3.4, hw: 1.6, ao: 0.5 });
  R.part(P().rr(16, 74, 68, 5.6, 2), cd, { d: 2, ao: 0.3 }); R.part(P().rr(43, 72, 14, 9, 2), iv, { d: 2.4 });
}};

D.rx_kintsugi = { w: 74, h: 104, draw(R) {
  R.glow(37, 54, 60, '#bfe8c0', 0.5);
  const ce = '#8fb5a5', gd = '#dcae48', le = '#5c3a2a';
  R.part(P().rp([10, 4, 22, 2, 26, 26, 12, 28], 3), le, { d: 3 }); R.part(P().rp([52, 2, 64, 4, 62, 28, 48, 26], 3), le, { d: 3 });
  for (const y of [50, 68]) { R.part(P().rr(0, y, 12, 8, 2), le, { d: 2 }); R.part(P().rr(62, y, 12, 8, 2), le, { d: 2 }); }
  const b = R.part(P().m(20, 14).c(26, 28, 48, 28, 54, 14).l(64, 18).c(62, 34, 66, 42, 70, 48).c(66, 64, 68, 76, 66, 88).c(56, 104, 18, 104, 8, 88).c(6, 76, 8, 64, 4, 48).c(8, 42, 12, 34, 10, 18).z(), ce, { d: 11, hw: 2.3 });
  radial(R, b, 26, 40, 46, [[0, '#e8f7ea', 0.6], [0.5, '#cfe8da', 0.2], [1, '#3e6a62', 0.25]]);
  // thrown rings under the glaze, moulded muscles of the wheel
  R.line(P().m(8, 62).q(37, 74, 68, 62).m(8, 77).q(37, 90, 67, 77), '#4e7a6e', 1.2, { a: 0.6, clip: b });
  // the gold seams
  const g1 = P().pl([11, 24, 24, 38, 21, 50, 36, 58, 48, 50, 57, 56, 70, 47]), g2 = P().pl([36, 58, 33, 72, 42, 82, 38, 100]), g3 = P().pl([48, 50, 45, 36, 53, 20]), g4 = P().pl([33, 72, 18, 78, 9, 90]), g5 = P().pl([42, 82, 56, 80, 67, 86]);
  for (const g of [g1, g2, g3, g4, g5]) R.line(g, '#5a3c10', 5, { u: true, a: 0.75, clip: b });
  for (const [g, w] of [[g1, 3.3], [g2, 3.1], [g3, 2.8], [g4, 2.5], [g5, 2.5]]) R.line(g, gd, w, { u: true, clip: b });
  for (const g of [g1, g2, g3]) R.line(g, '#fff0b8', 1, { u: true, a: 0.9, clip: b });
  R.fill(P().circ(24, 38, 2.6).circ(36, 58, 3.6).circ(48, 50, 3).circ(33, 72, 3).circ(42, 82, 2.8), gd); R.fill(P().circ(35.2, 57, 1.4).circ(47.2, 49.2, 1.1), '#fff3c4');
  R.fill(P().m(14, 46).c(13, 38, 15, 32, 16, 26).c(20, 34, 18, 44, 18, 54).q(15, 54, 14, 46).z(), '#ffffff', { a: 0.55, clip: b });
  R.line(P().m(20, 15).c(26, 28, 48, 28, 54, 15), gd, 2.2, { a: 0.9 });
  R.part(P().circ(16, 20, 3), C.brass, { d: 1.2 }); R.part(P().circ(58, 20, 3), C.brass, { d: 1.2 });
}};

D.rx_starhelm = { w: 104, h: 96, draw(R) {
  R.glow(52, 44, 60, '#a8b8ff', 0.5);
  const ir = '#6e7887', dk = '#2c313b';
  // neck guard of three plates
  for (const [k, y] of [[2, 74], [1, 64], [0, 54]]) R.part(P().m(12 - k * 4, y).l(32, y - 3).l(30 + k * 2, y + 17).q(14, y + 19, 2 - k * 0.6 + (2 - k) * 2, y + 15).z(), shade(ir, -0.12 - k * 0.05), { d: 4, hw: 1.6 });
  for (const [k, y] of [[2, 74], [1, 64], [0, 54]]) R.part(P().m(92 + k * 4, y).l(72, y - 3).l(74 - k * 2, y + 17).q(90, y + 19, 102 + k * 0.6 - (2 - k) * 2, y + 15).z(), shade(ir, -0.22 - k * 0.05), { d: 4, hw: 1.6 });
  // face opening, throat strap
  R.part(P().rp([30, 54, 74, 54, 71, 84, 52, 92, 33, 84], 6), '#14181e', { d: 0, hl: 0.4 });
  R.tube(P().m(33, 74).q(52, 94, 71, 74), '#8c3a3a', 4);
  // the bowl
  const b = R.part(P().m(10, 58).c(6, 24, 26, 5, 52, 5).c(78, 5, 98, 24, 94, 58).q(52, 46, 10, 58).z(), ir, { d: 12, hw: 2.3 });
  // crystal lattice of meteoric iron: three directions of bright bands
  const l1 = P(), l2 = P(), l3 = P();
  for (let i = -6; i < 12; i++) { const x = i * 11 + hash(i + 20) * 5; l1.m(x, 64).l(x + 40, 0); if (i % 2) l2.m(x + 10, 0).l(x + 52, 64); else l2.m(x + 4, 0).l(x + 44, 62); }
  for (let y = 12; y < 60; y += 10) l3.m(4, y + hash(y) * 4).l(100, y - 5 + hash(y + 3) * 4);
  R.line(l1, '#c5cfdf', 2.2, { u: true, a: 0.6, clip: b }); R.line(l2, '#39414f', 1.8, { u: true, a: 0.7, clip: b }); R.line(l3, '#aebbd0', 1.4, { u: true, a: 0.5, clip: b });
  radial(R, b, 34, 20, 60, [[0, '#ffffff', 0.5], [0.4, '#ffffff', 0.08], [1, '#0c1018', 0.5]]);
  // ridge, brow, rivets
  R.part(P().m(48.5, 2).l(55.5, 2).l(57, 50).l(47, 50).z(), shade(ir, 0.12), { d: 2.6, hw: 1.5, ao: 0.4 });
  R.part(P().m(6, 58).q(52, 42, 98, 58).l(95, 66).q(52, 52, 9, 66).z(), dk, { d: 3, hw: 1.7, ao: 0.4 });
  for (const [x, y] of [[18, 59], [34, 55.6], [70, 55.6], [86, 59]]) screw(R, x, y, 1.9, C.steelL);
  // the star, an eight-pointed uncut splinter
  R.fill(star(52, 35, 21, 2.6), '#cfe0ff', { a: 0.5 });
  R.part(P().poly([52, 16, 55, 30, 66, 35, 55, 40, 52, 58, 49, 40, 38, 35, 49, 30]), '#dfe8f6', { d: 3, hw: 1.3, ao: 0.4 });
  R.fill(P().poly([52, 16, 52, 35, 38, 35, 49, 30]), '#ffffff', { a: 0.85 });
}};

D.rx_abysseye = { w: 172, h: 86, draw(R) {
  R.glow(82, 46, 78, '#ff7a35', 0.6); R.glow(146, 14, 30, '#8ff0ff', 0.6);
  const lt = '#3b3436', br = '#8f6d44', sk = '#46535c';
  // head strap
  R.part(P().rp([0, 34, 40, 26, 40, 66, 0, 58], 5), lt, { d: 5, hw: 1.5 }); R.part(P().rp([126, 26, 172, 34, 172, 58, 126, 66], 5), lt, { d: 5, hw: 1.5 });
  R.line(P().m(3, 39).l(38, 32).m(3, 54).l(38, 61).m(130, 32).l(169, 39).m(130, 61).l(169, 54), '#b09a7a', 1, { a: 0.6, dash: [3, 2.4] });
  R.part(P().rr(10, 35, 9, 22, 2), br, { d: 2.4 }); R.part(P().rr(152, 35, 9, 22, 2), br, { d: 2.4 });
  // the lure
  R.tube(P().m(112, 18).c(118, 2, 134, 0, 144, 10), sk, 3.4);
  R.part(P().circ(146, 14, 6.4), '#bdf6ff', { d: 2, hw: 1.2 }); R.fill(P().circ(144.4, 12.4, 2.6), '#ffffff', { a: 0.95 });
  // housing with gill fins
  R.part(P().sm([36, 30, 56, 8, 84, 2, 112, 8, 132, 30, 134, 58, 114, 80, 84, 85, 54, 80, 34, 58]), sk, { d: 9, hw: 2 });
  R.line(P().m(44, 26).q(37, 44, 44, 64).m(49, 22).q(41, 44, 49, 70).m(124, 26).q(131, 44, 124, 64).m(119, 22).q(127, 44, 119, 70), '#1c242a', 1.8, { a: 0.8 });
  R.part(P().circ(84, 44, 34), br, { d: 6, hw: 2 });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; R.fill(P().circ(84 + 31 * Math.cos(a), 44 + 31 * Math.sin(a), 1.7), '#2a1c10', { a: 0.9 }); }
  // eye: burning iris around a wide pupil
  const e = R.part(P().circ(84, 44, 27.5), '#e06a24', { d: 0, hl: 0, out: false });
  radial(R, e, 84, 44, 28, [[0, '#ffe08a', 1], [0.45, '#ffb13e', 0.95], [0.72, '#e4602a', 0.6], [1, '#5a140a', 0.95]]);
  const ry = P(); for (let i = 0; i < 26; i++) { const a = i * TAU / 26, r0 = 13, r1 = 21 + hash(i) * 5; ry.m(84 + r0 * Math.cos(a), 44 + r0 * Math.sin(a)).l(84 + r1 * Math.cos(a + 0.08), 44 + r1 * Math.sin(a + 0.08)); }
  R.line(ry, '#7a1e08', 1.1, { a: 0.7, clip: e });
  R.fill(P().circ(84, 44, 12.6), '#0d0a10'); R.line(P().circ(84, 44, 12.6), '#ffd070', 1.3, { a: 0.8 });
  R.fill(P().ell(84, 46, 7, 5), '#4a1420', { a: 0.9 });
  R.fill(P().m(60, 40).c(62, 26, 74, 18, 88, 19).c(78, 24, 70, 32, 68, 44).q(62, 48, 60, 40).z(), '#ffffff', { a: 0.5, clip: e }); R.fill(P().circ(97, 57, 3.2), '#ffffff', { a: 0.55 });
}};

// ===== bags ===================================================================================
D.rx_sailpack = { w: 100, h: 102, draw(R) {
  R.glow(50, 54, 62, '#ffe0a0', 0.42);
  const cv = '#d2c6a4', rd = '#9c4234', wd = '#8a5a34', rp = '#b8965c';
  // side pockets, a block on the left, a coil of line on the right
  R.part(P().rp([2, 48, 18, 44, 18, 88, 5, 86], 6), shade(cv, -0.18), { d: 5 }); R.part(P().rp([82, 44, 98, 48, 95, 86, 82, 88], 6), shade(cv, -0.24), { d: 5 });
  // the sail bag: full, belly out
  const b = R.part(P().m(20, 26).c(12, 44, 6, 66, 12, 92).q(14, 100, 26, 100).l(74, 100).q(86, 100, 88, 92).c(94, 66, 88, 44, 80, 26).z(), cv, { d: 12, hw: 2.3 });
  // cloths of the sail with double seams, a dark red patch, reef points
  R.line(P().m(33, 26).c(28, 50, 26, 76, 29, 100).m(50, 26).l(50, 100).m(67, 26).c(72, 50, 74, 76, 71, 100), '#8f8260', 1.3, { a: 0.85, clip: b });
  if (R.lod > 46) R.line(P().m(35, 26).c(30, 50, 28, 76, 31, 100).m(52, 26).l(52, 100).m(69, 26).c(74, 50, 76, 76, 73, 100), '#8f8260', 0.7, { a: 0.7, clip: b, dash: [2, 1.6] });
  R.part(P().m(54, 77).l(90, 68).c(90.4, 78, 90, 86, 88, 92).q(86, 100, 74, 100).l(59, 100).z(), rd, { d: 0, hl: 0.4, out: false });
  R.line(P().m(57, 79).l(87.4, 71).q(88, 84, 85.6, 91).q(84, 97, 74, 97).l(61.4, 97).z(), '#ecd0b0', 1, { a: 0.8, dash: [2.6, 2] });
  R.fill(EMBLEMS.ship(at(36, 60, 15)), '#33586a', { a: 0.9, clip: b }); R.fill(P().poly([33, 47, 33, 34, 22, 48]).poly([35.5, 47, 35.5, 37, 45, 47]), '#33586a', { a: 0.9, clip: b });
  R.line(P().m(18, 82).q(36, 88, 54, 82).m(24, 83).l(23, 91).m(33, 85).l(33, 93).m(42, 85).l(43, 93), rp, 1.8, { a: 0.95, clip: b });
  // the top: canvas rolled on a spar, lashed with rope
  R.part(P().rr(26, 18, 48, 14, 4), shade(cv, -0.2), { d: 4, ao: 0.4 });
  R.part(P().rr(4, 7, 92, 7, 3.5), wd, { d: 3, hw: 1.6 });
  R.part(P().rr(14, 3, 72, 21, 9), shade(cv, 0.1), { d: 7, hw: 2, ao: 0.4 });
  R.line(P().m(18, 10).q(50, 7, 82, 11).m(18, 17).q(50, 14, 82, 18), '#8f8260', 1.1, { a: 0.7 });
  for (const x of [28, 50, 72]) { R.tube(P().m(x - 2, 1.6).q(x + 3, 13, x - 1, 26), rp, 3.6); }
  // brass eyelets and lacing down to a wooden toggle
  R.line(P().m(28, 36).l(50, 44).l(72, 36), rp, 2.6, { u: false }); R.tube(P().m(49, 26).l(50, 48), rp, 3.6);
  R.part(P().rr(39, 45, 22, 7, 3.5), wd, { d: 2.6, hw: 1.5, ao: 0.4 });
  for (const [x, y] of [[28, 36], [72, 36], [88, 54], [12, 54]]) R.part(P().circ(x, y, 3.4).circ(x, y, 1.5, true), C.brass, { d: 1, out: false });
  R.part(P().ell(10, 70, 7, 9.4), wd, { d: 3.4, hw: 1.5 }); R.part(P().circ(10, 70, 3), C.brass, { d: 1.2, out: false });
  R.tube(P().ell(90, 68, 6, 9.6), rp, 3.4); R.tube(P().ell(91, 71, 6, 9.6), rp, 3.4);
}};

D.rx_seasilk = { w: 156, h: 104, draw(R) {
  R.glow(78, 54, 84, '#e09a4a', 0.5);
  const sl = '#97683a', dk = '#50351f', na = '#cfe0da';
  // straps and the back seen through the opening
  R.part(P().rp([46, 4, 110, 4, 114, 40, 42, 40], 6), dk, { d: 0, hl: 0.4 });
  const half = (s) => {
    const X = (x) => 78 + s * x;
    const p = R.part(P().m(X(20), 2).l(X(38), 4).c(X(42), 20, X(52), 30, X(72), 34).c(X(76), 56, X(74), 80, X(76), 98).q(X(40), 106, X(3), 99).l(X(3), 46).c(X(12), 34, X(18), 20, X(20), 2).z(), sl, { d: 9, hw: 2 });
    linear(R, p, X(4), 0, X(76), 30, [[0, '#ffe0a0', 0], [0.22, '#ffdc98', 0.5], [0.42, '#ffdc98', 0.02], [0.66, '#ffd890', 0.42], [0.86, '#ffd890', 0]]);
    R.line(scales(X(s > 0 ? 6 : 74), 42, X(s > 0 ? 74 : 6), 60, 10, 6), '#4c2f16', 0.9, { a: 0.55, clip: p });
    // pockets: two deep ones, one small above
    for (const [a, b, y0, y1] of [[7, 37, 62, 95], [41, 71, 62, 95]]) {
      const l = Math.min(X(a), X(b));
      const q = R.part(P().rr(l, y0, 30, y1 - y0, [2, 2, 9, 9]), shade(sl, 0.06), { d: 5, hw: 1.6, ao: 0.4 });
      linear(R, q, l, y0, l + 30, y1, [[0, '#ffe4a8', 0.45], [0.35, '#ffe4a8', 0], [0.6, '#ffe4a8', 0.3], [1, '#3a200e', 0.3]]);
      R.part(P().m(l - 1.4, y0 - 5).l(l + 31.4, y0 - 5).l(l + 31.4, y0 + 4).q(l + 15, y0 + 15, l - 1.4, y0 + 4).z(), shade(sl, -0.12), { d: 3, hw: 1.5, ao: 0.4 });
      R.part(P().circ(l + 15, y0 + 5.4, 3.6), na, { d: 1.6, hw: 1, out: false });
    }
    // border of shell beads along the opening
    const bd = P(); for (let i = 0; i < 7; i++) bd.circ(X(6), 48 + i * 7.8, 1.7); R.fill(bd, na, { a: 0.95 });
    R.line(P().m(X(17), 4).c(X(15), 22, X(10), 34, X(3), 45), na, 1.8, { a: 0.8 });
  };
  half(-1); half(1);
  // clasp: a fan shell
  R.part(P().m(78, 60).l(68, 48).c(66, 38, 90, 38, 88, 48).z(), na, { d: 3, hw: 1.6, ao: 0.5 });
  R.line(P().m(78, 58).l(72, 43).m(78, 58).l(78, 41).m(78, 58).l(84, 43), '#4c7a78', 1, { a: 0.8 });
}};

// ===== medicine and the key ===================================================================
D.rx_shellsalve = { w: 104, h: 96, draw(R) {
  R.glow(52, 58, 58, '#ffc6d8', 0.62);
  const sh = '#b98f86', L = 9;
  // upper shell, open behind: a ribbed fan, mother of pearl inside
  const fan = P(); fan.m(40, 56);
  for (let i = 0; i <= L; i++) { const a = Math.PI * (1.06 - 1.12 * -0 - i * 1.12 / L) , x = 52 + 46 * Math.cos(-a), y = 50 + 47 * Math.sin(-a); if (!i) fan.l(x, y); else { const m = Math.PI * (1.06 - (i - 0.5) * 1.12 / L); fan.q(52 + 53 * Math.cos(-m), 50 + 54 * Math.sin(-m), x, y); } }
  const f = R.part(fan.l(64, 56).z(), sh, { d: 7, hw: 2 });
  const inn = P().ell(52, 40, 38, 33);
  R.part(inn, '#d7cbd6', { d: 5, inset: true, out: false, hw: 1.2 });
  linear(R, inn, 16, 10, 88, 66, [[0, '#a8d8dc', 0.6], [0.35, '#f2c4d2', 0.65], [0.65, '#c8c2ec', 0.6], [1, '#bfe6cf', 0.6]]);
  const rb = P(); for (let i = 1; i < 8; i++) { const a = Math.PI * (1 + i / 8); rb.m(52, 64).l(52 + 37 * Math.cos(a), 42 + 34 * Math.sin(a)); } R.line(rb, '#8d7c96', 1, { a: 0.5, clip: inn });
  // lower shell, filled with salve
  R.part(P().m(4, 60).c(8, 84, 34, 95, 52, 95).c(70, 95, 96, 84, 100, 60).z(), sh, { d: 8, hw: 2 });
  R.line(P().m(18, 66).q(26, 84, 40, 93).m(35, 68).q(40, 84, 47, 94).m(52, 70).l(52, 95).m(69, 68).q(64, 84, 57, 94).m(86, 66).q(78, 84, 64, 93), '#6e4640', 1.4, { a: 0.65 });
  R.part(P().ell(52, 60, 48, 13), '#ead9d6', { d: 2.4, hw: 1.6 });
  const sv = R.part(P().ell(52, 60.6, 41, 9.6), '#e6c4cf', { d: 3, inset: true, out: false });
  radial(R, sv, 46, 58, 40, [[0, '#ffffff', 0.95], [0.5, '#ffe6ee', 0.6], [1, '#d59ab0', 0.2]]);
  R.line(P().m(26, 60).c(34, 53, 48, 55, 50, 60).c(52, 65, 38, 66, 38, 61).c(38, 57, 62, 55, 72, 61), '#c98aa2', 1.5, { a: 0.75, clip: sv });
  // spatula of bone
  R.part(P(-0.62, 62, 58).rp([58, 55, 100, 56, 102, 60, 58, 61, 52, 58], 2), '#e4d9ba', { d: 2, ao: 0.4 });
  R.fill(star(36, 26, 11, 1.8), '#ffffff', { a: 0.95 }); R.fill(star(70, 18, 6, 1.2), '#ffffff', { a: 0.85 });
}};

D.rx_serum = { w: 84, h: 104, draw(R) {
  R.glow(42, 62, 56, '#ff5a5a', 0.6);
  // flask: long sealed neck, round belly
  const g = P().m(37, 10).c(37, 4, 47, 4, 47, 10).l(47.5, 34).c(60, 38, 74, 50, 74, 68).c(74, 88, 60, 101, 42, 101).c(24, 101, 10, 88, 10, 68).c(10, 50, 24, 38, 36.5, 34).z();
  R.part(g, '#7fa3a6', { d: 7, hw: 1.9 });
  const lq = P().m(12, 62).q(26, 56, 42, 61).q(58, 67, 72, 60).c(74, 84, 60, 98, 42, 98).c(24, 98, 10, 84, 12, 62).z();
  R.part(lq, '#a8202a', { d: 8, out: false, hl: 0.5, lw: 0.6 });
  radial(R, lq, 44, 78, 32, [[0, '#ffd9c8', 0.95], [0.3, '#ff7a62', 0.7], [1, '#a8202a', 0]]);
  // white mist turning in the blood
  R.line(P().m(24, 74).c(30, 64, 48, 66, 50, 76).c(52, 88, 34, 90, 34, 81).c(34, 75, 42, 75, 43, 80), '#fff2ea', 3.4, { u: true, a: 0.85, clip: lq });
  R.line(P().m(60, 72).q(66, 80, 56, 90), '#fff2ea', 2.4, { u: true, a: 0.6, clip: lq });
  R.fill(P().m(17, 66).c(17, 54, 24, 46, 33, 41).c(28, 50, 24, 58, 23, 70).c(22, 78, 18, 76, 17, 66).z(), '#ffffff', { a: 0.6 }); R.fill(P().rr(38.6, 10, 2.6, 24, 1.3), '#ffffff', { a: 0.6 });
  // seal of wax and wire, paper tag
  R.part(P().rr(34.5, 1, 15, 13, 5), '#2c6a62', { d: 3.4, hw: 1.5 });
  R.part(P().rr(34, 30, 16, 6.4, 2), C.brass, { d: 2.4, hw: 1.3, ao: 0.3 });
  R.line(P().m(49, 33).q(58, 30, 62, 25), '#cbb98e', 1.6);
  const T = () => P(0.32, 68, 26);
  const t = R.part(T().rp([57, 15, 82, 15, 82, 40, 57, 40, 53, 27], [1.5, 1.5, 1.5, 1.5, 1]), '#ddd2b4', { d: 3, hw: 1.3, ao: 0.4 });
  R.fill(EMBLEMS.cross(at(69, 22, 5.4, 0.32)), '#238474'); R.fill(T().rect(61, 30, 17, 2.2).rect(61, 34.4, 12, 2.2), '#33383a', { a: 0.75, clip: t });
}};

D.rx_masterkey = { w: 128, h: 72, rot: [0, -Math.PI / 4], draw(R) {
  R.glow(36, 36, 52, '#58e0c8', 0.6); R.glow(100, 36, 40, '#f0c060', 0.36);
  const br = '#c0954a', st = '#77878c';
  // bits cut like a harbour wall, on both sides of the shank
  R.part(P().poly([84, 38, 122, 38, 122, 70, 113, 70, 113, 58, 107, 58, 107, 66, 99, 66, 99, 54, 93, 54, 93, 70, 84, 70]), st, { d: 5, hw: 1.9 });
  R.part(P().poly([92, 34, 92, 12, 100, 12, 100, 20, 107, 20, 107, 8, 116, 8, 116, 34]), st, { d: 4, hw: 1.8 });
  R.part(P().rr(60, 29, 68, 14, 4), st, { d: 5, hw: 2 });
  R.part(merge([P().rr(62, 22, 9, 28, 2.5), P().rr(74, 25, 6, 22, 2)]), br, { d: 3.4, hw: 1.8 });
  // bow: a ship's wheel around a lamp of green glass
  R.part(merge([0, 1, 2, 3, 4, 5, 6, 7].map((i) => P(i * TAU / 8 + TAU / 16, 35, 36).rr(60, 32.6, 9.5, 6.8, 3))), br, { d: 2.4, hw: 1.5 });
  R.part(P().circ(35, 36, 27.5).circ(35, 36, 18.5, true), br, { d: 5, hw: 2 });
  const gl = R.part(P().circ(35, 36, 18.5), '#2c8c80', { d: 3, hl: 0.4, out: false });
  radial(R, gl, 32, 33, 20, [[0, '#f0fff8', 0.95], [0.45, '#8ff0da', 0.65], [1, '#2c8c80', 0]]);
  const sp = P(); for (let i = 0; i < 4; i++) { const a = i * TAU / 8 + TAU / 16; sp.m(35 + 19 * Math.cos(a), 36 + 19 * Math.sin(a)).l(35 - 19 * Math.cos(a), 36 - 19 * Math.sin(a)); }
  R.line(sp, br, 3.4, { u: true });
  R.part(P().circ(35, 36, 6.4), br, { d: 2.2, hw: 1.4, out: false });
}};
