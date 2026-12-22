// FOGLINE — item icons of js/data/cat/goods_a.js: electronics, tools, ironware, machine parts, chemicals, building
// material, clinic supplies and ship's gear. Form prefix ga_. The kit and its rules: iconkit.js, docs/CATALOG.md.
import { D, P, EMBLEMS, at, C, OUTLINE, TAU, shade, tintOr, screw, glint, label, mark, word, armsPoly, star, bolt, hash, crossPts, grooveTex } from './iconkit.js';

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const DK = '#2d3131', ST = C.steel, SL = C.steelL, SD = C.steelD, LCD = '#a3b19a', INK = '#1b2422', RED = '#a8402e', IRON = '#4d5452';
const rr = (x, y, w, h, r) => P().rr(x, y, w, h, r || 0), ci = (x, y, r) => P().circ(x, y, r), el = (x, y, a, b) => P().ell(x, y, a, b);
const po = (p, r) => (r ? P().rp(p, r) : P().poly(p)), pl = (...p) => P().pl(p);
const T = (o, fb) => tintOr(o.tint, fb), T2 = (o, fb) => tintOr(o.tint2, fb);
/** Many detail strokes in one paint call: f(shape, i) for i = 0 .. n-1. */
const many = (n, f, s = P()) => { for (let i = 0; i < n; i++) f(s, i); return s; };
const ngon = (cx, cy, r, n, a0 = 0) => { const p = []; for (let i = 0; i < n; i++) p.push(cx + r * cos(a0 + i * TAU / n), cy + r * sin(a0 + i * TAU / n)); return p; };
const cog = (cx, cy, r1, r2, n) => { const p = [], s = TAU / n; for (let i = 0; i < n; i++) for (const [k, r] of [[0, r2], [0.16, r1], [0.48, r1], [0.64, r2]]) p.push(cx + r * cos((i + k) * s), cy + r * sin((i + k) * s)); return p; };
/** Upright cylinder: body with curved ends and its lid. Returns the body. */
function cyl(R, cx, y, rx, h, e, col, top, opt) {
  const b = R.part(P().m(cx - rx, y).l(cx - rx, y + h).e(cx, y + h, rx, e, PI, 0, true).l(cx + rx, y).e(cx, y, rx, e, 0, PI, true).z(), col, { d: rx * 0.5, ...opt });
  if (top !== null) R.part(el(cx, y, rx, e), top || shade(col, 0.16), { d: e * 0.4, hw: 0.9 });
  return b;
}
/** Band around such a cylinder. */
const EMB = (n, x, y, r) => EMBLEMS[n](at(x, y, r));
const band = (cx, y, rx, h, e) => P().m(cx - rx, y).e(cx, y, rx, e, PI, 0, true).l(cx + rx, y + h).e(cx, y + h, rx, e, 0, PI, false).z();
/** Box in oblique view, front face at (x, y, w, h), depth (dx, -dy). Returns the front. */
function box(R, x, y, w, h, dx, dy, col, opt) {
  R.part(po([x + w, y, x + w + dx, y - dy, x + w + dx, y + h - dy, x + w, y + h]), shade(col, -0.25), { d: 2 });
  R.part(po([x, y, x + dx, y - dy, x + w + dx, y - dy, x + w, y]), shade(col, 0.14), { d: 2 });
  return R.part(rr(x, y, w, h, 1), col, { d: Math.min(w, h) * 0.12, ...opt });
}
const knob = (R, x, y, r, a = -0.9, col = DK) => { R.part(ci(x, y, r), col, { d: r * 0.5, hw: 1, ao: 0.35 }); R.line(pl(x + cos(a) * r * 0.2, y + sin(a) * r * 0.2, x + cos(a) * r * 0.85, y + sin(a) * r * 0.85), C.bone, 1.1); };
const screen = (R, x, y, w, h, col, r = 2) => R.part(rr(x, y, w, h, r), col, { d: 3, inset: true, hw: 0.8, hl: 0.5 });
/** Tube with the lay of a rope. */
const rope = (R, sh, col, w, o) => { R.tube(sh, col, w, o); R.line(sh, shade(col, -0.6), w * 0.8, { u: true, cap: 'butt', a: 0.38, dash: [w * 0.22, w * 0.42] }); };
const thread = (R, x0, x1, y0, y1, step, clip) => R.line(many(Math.max(1, Math.floor((y1 - y0) / step)), (s, i) => s.m(x0, y0 + (i + 0.7) * step).l(x1, y0 + (i + 0.2) * step)), OUTLINE, 0.9, { a: 0.55, clip });

// ===== electronics ===============================================================================================
D.ga_clampm = { w: 54, h: 108, draw(R, W, H, o) { // clamp meter
  R.part(ci(27, 25, 24).circ(27, 25, 14, true), DK, { d: 6, hw: 1.5 }); R.line(pl(27, 1, 27, 11), C.bone, 1.6, { a: 0.7 }); R.line(P().e(27, 25, 19, 19, PI * 1.1, PI * 1.45), RED, 2.4); R.part(rr(-1, 50, 14, 22, 5), '#3f4849');
  const b = R.part(rr(5, 40, 46, 67, [6, 6, 13, 13]), T(o, RED), { d: 8, hw: 1.5 }); R.part(rr(11, 45, 34, 57, 6), '#343b3c', { d: 3 }); screen(R, 14, 77, 28, 17, LCD); word(R, '86.4', 28, 86, 15, INK, { w: 24 });
  knob(R, 28, 60, 11.5, -2, '#59625f'); glint(R, rr(8, 45, 2, 50, 1), 0.3, b);
}};
D.ga_meter = { w: 84, h: 100, v: 2, draw(R, W, H, o) { // multimeter, needle tester
  const v = o.v ? 2 : 0, col = T(o, v ? '#3a4244' : '#bd9433');
  R.tube(P().m(28, 84).c(34, 104, 74, 104, 72, 62), RED, 3.6);
  R.tube(P().m(16, 84).c(20, 110, 88, 108, 80, 66), '#23292a', 3.6);
  R.part(rr(68, 30, 8, 36, 3), RED, { d: 3 }); R.part(po([70.5, 30, 72, 12, 73.5, 30]), SL, { d: 1 });
  R.part(rr(4, 3, 56, 90, 8), col, { d: 8 });
  const f = R.part(rr(9, 8, 46, 80, 5), v ? '#4b3324' : DK, { d: 4 });
  if (v === 2) {
    const d = screen(R, 12, 11, 40, 34, '#e6dcc0', 3);
    R.line(P().m(16, 32).e(32, 52, 26, 26, -2.25, -0.9), RED, 1.3, { clip: d });
    R.line(P().m(17, 37).e(32, 54, 22, 22, -2.3, -0.84), INK, 1.4, { clip: d, a: 0.8 });
    R.line(pl(33, 44, 42, 18), INK, 1.5, { clip: d });
  } else { screen(R, 13, 12, 38, 19, LCD); word(R, '12.07', 32, 22, 17, INK, { w: 33 }); }
  const cy = v ? 62 : 54;
  R.line(many(10, (s, i) => { const a = i * TAU / 10; s.m(32 + 14.5 * cos(a), cy + 14.5 * sin(a)).l(32 + 17 * cos(a), cy + 17 * sin(a)); }), '#e0b45a', 1.3, { clip: f });
  knob(R, 32, cy, 12, -2.2, '#495052');
  R.fill(ci(16, 82, 3.6).circ(48, 82, 3.6), '#0f1515'); R.fill(ci(28, 82, 3.6), '#d0563f');
}};
D.ga_bench = { w: 130, h: 90, v: 4, draw(R, W, H, o) { // oscilloscope, power supply, signal generator, monitoring receiver
  const v = o.v | 0, col = T(o, ['#a9ad9c', '#5d6b6c', '#8f8a72', '#4d5848'][v]);
  if (v === 3) R.part(po([112, 22, 118, -4, 120, -4, 118, 22]), SL, { d: 1 }); else R.tube(P().m(22, 14).l(26, 3).l(104, 3).l(108, 14), SD, 4.5);
  R.part(rr(14, 80, 14, 9, 2).rr(102, 80, 14, 9, 2), DK);
  const b = R.part(rr(3, 12, 124, 71, 6), col, { d: 9 });
  if (v === 0) {
    const s = screen(R, 9, 19, 68, 56, '#143029', 4);
    R.line(many(4, (q, i) => q.m(9, 30 + i * 11).l(77, 30 + i * 11).m(20 + i * 14, 19).l(20 + i * 14, 75)), '#5d8780', 0.7, { a: 0.5, clip: s });
    R.line(P().m(11, 40).c(18, 16, 24, 16, 30, 40).c(36, 62, 42, 62, 48, 40).c(54, 16, 60, 16, 66, 40).l(74, 58), '#9fe8b4', 1.7, { clip: s });
    R.line(pl(11, 66, 24, 66, 24, 57, 38, 57, 38, 66, 52, 66, 52, 57, 66, 57, 66, 66, 75, 66), '#e0b45a', 1.3, { clip: s });
    knob(R, 94, 29, 8, -0.8); knob(R, 114, 29, 8, -2); knob(R, 94, 50, 6, -1.4); knob(R, 114, 50, 6, 0.4);
    R.part(ci(94, 69, 5).circ(114, 69, 5), SL, { d: 2 }); R.fill(ci(94, 69, 2).circ(114, 69, 2), INK);
  } else if (v === 1) {
    for (const [x, t] of [[10, '24.0'], [68, '5.12']]) { screen(R, x, 19, 52, 22, '#2a1210'); word(R, t, x + 26, 30.5, 21, '#ff6a4a', { w: 44 }); }
    knob(R, 25, 58, 10, -0.6); knob(R, 53, 58, 7, -2);
    for (const [x, c] of [[78, '#c04a35'], [96, '#1c2222'], [114, '#4f8a5a']]) { R.part(po(ngon(x, 62, 8.5, 6)), c, { d: 3, ao: 0.4 }); R.part(ci(x, 62, 3.4), SL, { d: 1 }); }
  } else if (v === 2) {
    const d = R.part(P().m(12, 62).e(48, 62, 36, 36, PI, 0).z(), '#e6dcc0', { d: 3, inset: true });
    R.line(many(13, (s, i) => { const a = PI + (i + 0.5) * PI / 13; s.m(48 + 26 * cos(a), 62 + 26 * sin(a)).l(48 + (i % 3 ? 31 : 34) * cos(a), 62 + (i % 3 ? 31 : 34) * sin(a)); }), INK, 1.2, { clip: d });
    R.line(pl(48, 62, 66, 34), RED, 1.8, { clip: d });
    R.part(ci(48, 62, 13), DK, { d: 5, ao: 0.4 }); R.line(ci(48, 62, 9), ST, 1.2, { a: 0.6 });
    knob(R, 100, 29, 8, -0.4); knob(R, 100, 50, 8, -2.3); R.part(ci(100, 71, 5), SL, { d: 2 }); R.fill(ci(100, 71, 2), INK);
    R.fill(ci(117, 24, 2.6), '#ff7a4a');
  } else {
    const s = screen(R, 9, 19, 82, 40, '#101c22', 3);
    R.line(many(26, (q, i) => q.m(12 + i * 3, 56).l(12 + i * 3, 53 - 26 * Math.pow(hash(i + 9), 3) - (i === 8 ? 24 : i === 18 ? 15 : 0))), '#e8a04a', 1.5, { clip: s, cap: 'butt' });
    R.line(pl(11, 38, 89, 38), '#9fe8b4', 0.9, { a: 0.6 });
    R.part(many(8, (q, i) => q.rr(10 + (i % 8) * 10, 65, 7.5, 9, 1.5)), '#c9c5ae', { d: 1.5 });
    knob(R, 109, 38, 13, -0.7, '#22282a'); knob(R, 101, 67, 6, -2); knob(R, 118, 67, 6, -1);
  }
  glint(R, rr(8, 14.5, 114, 1.8, 1), 0.3, b);
}};
D.ga_chip = { w: 100, h: 92, v: 4, draw(R, W, H, o) { // flat pack, two DIPs, DIP with a window, gold-lidded ceramic
  const v = o.v | 0;
  if (v === 0) {
    const q = (i) => 23 + i * 7.4;
    R.part(many(7, (s, i) => s.rect(q(i), 3, 4, 86).rect(5, q(i) - 3.6, 13, 4).rect(82, q(i) - 3.6, 13, 4)), SL, { d: 1.2, hw: 0.7 });
    const b = R.part(rr(17, 13, 66, 66, 4), T(o, '#2b3032'), { d: 7 });
    R.fill(ci(26, 22, 3), '#8d9692', { a: 0.8 }); mark(R, o.mark || 'M8', 50, 43, 15, '#c8cbbd', { a: 0.85 });
    R.fill(rr(32, 63, 36, 3).rr(38, 69, 24, 3), '#9aa39d', { a: 0.6, clip: b });
  } else if (v === 1) {
    for (const [x, y, a, c] of [[50, 28, -0.24, '#474f52'], [50, 65, 0.1, T(o, '#5a4a44')]]) {
      const t = () => P(a, x, y);
      R.part(many(7, (s, i) => s.rect(x - 33 + i * 10.3, y - 18, 4, 36), t()), SL, { d: 1.2, hw: 0.8 });
      R.part(t().rr(x - 39, y - 12, 78, 24, 2), c, { d: 5 });
      R.fill(t().ell(x - 37, y, 4.5, 4.5), '#0f1515'); word(R, '27C', x + 4, y, 16, '#e4ddcc', { rot: a, a: 0.8 });
    }
  } else if (v === 2) {
    const a = -0.42, t = () => P(a, 50, 46);
    R.part(many(8, (s, i) => s.rect(9 + i * 11, 16, 4.6, 60), t()), C.gold, { d: 1.4, hw: 0.8 });
    const b = R.part(t().rr(2, 24, 96, 44, 2), T(o, '#6d5a61'), { d: 7 });
    R.part(t().circ(50, 46, 17), C.gold, { d: 3 });
    const g = R.part(t().circ(50, 46, 13.5), '#8fb3b5', { d: 4, inset: true });
    R.part(t().rect(43, 39, 14, 14), '#8a6a9a', { d: 2, hw: 1 });
    glint(R, t().poly([38, 48, 48, 32, 52, 32, 40, 54]), 0.5, g); R.fill(t().circ(3, 46, 6), '#1c1719', { clip: b });
  } else {
    R.part(many(9, (s, i) => s.rect(13 + i * 8.6, 0, 4.4, 92)), C.gold, { d: 1.2 }); R.part(many(9, (s, i) => s.rect(1, 9 + i * 8.6, 98, 4.4)), C.gold, { d: 1.2 });
    R.part(po([18, 5, 94, 5, 94, 87, 6, 87, 6, 17], 2), T(o, '#5a4c5c'), { d: 7 });
    R.line(rr(16, 14, 68, 64, 2), C.goldL, 1.2, { a: 0.6 });
    const g = R.part(rr(25, 22, 50, 48, 2), C.gold, { d: 6, hw: 1.4, ao: 0.4 });
    mark(R, o.mark || 'star4', 50, 46, 14, '#7c5a1c'); glint(R, po([25, 50, 53, 22, 63, 22, 25, 60]), 0.35, g);
  }
}};
D.ga_cap = { w: 84, h: 100, v: 2, draw(R, W, H, o) { // screw-terminal can, a handful of small ones
  const col = T(o, '#3c5c70');
  if (!(o.v | 0)) {
    const b = cyl(R, 42, 24, 34, 60, 11, col, '#c9cbbf');
    R.fill(P().rect(54, 26, 12, 72), C.bone, { a: 0.8, clip: b }); R.fill(rr(57, 40, 6, 3).rr(57, 56, 6, 3).rr(57, 72, 6, 3), INK, { clip: b });
    word(R, '4700', 28, 58, 17, C.bone, { w: 30 }); R.line(rr(14, 72, 26, 2), C.bone, 1, { a: 0.5 });
    for (const x of [28, 56]) { cyl(R, x, 12, 7.5, 11, 3, SL, '#dfe0d4'); R.line(pl(x - 5, 13, x + 5, 11), INK, 1.2, { a: 0.7 }); }
    glint(R, rr(13, 30, 4, 52, 2), 0.35, b);
    return;
  }
  for (const [x, y, w, h, c] of [[57, 8, 12, 44, '#33393b'], [18, 22, 12, 42, col], [38, 36, 14, 42, shade(col, -0.25)]]) {
    R.tube(pl(x - 4, y + h, x - 6, 98).m(x + 5, y + h).l(x + 6, 94), SL, 2.6);
    const b = cyl(R, x, y, w, h, 4, c, '#cfd0c4'); R.fill(P().rect(x + w * 0.3, y, w * 0.45, h + 6), C.bone, { a: 0.7, clip: b });
    R.line(pl(x - 5, y - 2, x + 5, y + 2, x, y, x + 5, y - 2), INK, 0.8, { a: 0.6 });
  }
}};
D.ga_axial = { w: 100, h: 86, v: 2, draw(R, W, H, o) { // resistors on their paper tape, rectifier diodes
  if (!(o.v | 0)) {
    R.tube(many(4, (s, i) => s.m(8, 14 + i * 19.5).l(92, 14 + i * 19.5)), SL, 2);
    R.part(rr(3, 2, 15, 82, 1).rr(82, 2, 15, 82, 1), T(o, '#d9c48c'), { d: 3 });
    const b = R.part(many(4, (s, i) => { const y = 14 + i * 19.5; s.rp([28, y - 7, 38, y - 5, 62, y - 5, 72, y - 7, 72, y + 7, 62, y + 5, 38, y + 5, 28, y + 7], 4); }), '#c9a877', { d: 4 });
    [['#8a3b2a', 32], ['#2a2f2e', 42], ['#c98a2e', 50], ['#b79a3c', 65]].forEach(([c, x], k) => R.fill(many(4, (s, i) => s.rect(x + (k === 1 ? (i % 2) * 2 : 0), 6 + i * 19.5, 4, 17)), c, { clip: b }));
    return;
  }
  for (const [x, y, a] of [[50, 22, 0.28], [50, 44, -0.1], [50, 66, -0.42]]) {
    const t = () => P(a, x, y); R.tube(t().m(x - 46, y).l(x + 46, y), SL, 3.4);
    const b = R.part(t().rr(x - 23, y - 10, 46, 20, 4), '#2a2f31', { d: 6 }); R.fill(t().rect(x + 10, y - 11, 7, 22), T(o, '#c9cbbf'), { clip: b });
  }
}};
D.ga_trafo = { w: 100, h: 90, v: 2, draw(R, W, H, o) { // laminated core, ring core
  if (!(o.v | 0)) {
    R.tube(P().m(38, 16).c(36, 4, 30, 6, 24, 2), RED, 4); R.tube(P().m(58, 16).c(60, 4, 66, 8, 74, 2), '#d9cfb6', 4);
    R.part(rr(2, 74, 96, 12, 2).circ(8, 80, 2.6, true).circ(92, 80, 2.6, true), SD, { d: 3 });
    const f = R.part(rr(10, 22, 80, 56, 2), '#596265', { d: 5 });
    R.line(many(12, (s, i) => s.m(10, 26 + i * 4.4).l(90, 26 + i * 4.4)), OUTLINE, 0.8, { a: 0.4, clip: f });
    const c = R.part(rr(26, 14, 48, 70, 9), T(o, '#c9a24a'), { d: 9, ao: 0.4 });
    R.part(rr(26, 34, 48, 26, 0), C.paper, { d: 3 }); mark(R, o.mark || '100V', 50, 47, 11, INK, { a: 0.8, clip: c });
    screw(R, 17, 30, 4); screw(R, 83, 30, 4); screw(R, 17, 68, 4); screw(R, 83, 68, 4);
    return;
  }
  R.tube(P().m(30, 74).c(28, 86, 18, 86, 10, 88).m(66, 76).c(70, 88, 82, 84, 90, 88), C.copper, 4);
  const b = R.part(ci(50, 43, 40).circ(50, 43, 15, true), T(o, '#b8693f'), { d: 11, hw: 1.6 });
  R.line(many(44, (s, i) => { const a = i * TAU / 44; s.m(50 + 15 * cos(a), 43 + 15 * sin(a)).l(50 + 40 * cos(a + 0.1), 43 + 40 * sin(a + 0.1)); }), '#4d2413', 1, { a: 0.6, clip: b });
  R.line(P().m(18, 32).e(50, 43, 33, 33, PI + 0.32, PI * 1.6), '#f3c39a', 1.8, { a: 0.6 });
}};
D.ga_vtube = { w: 60, h: 100, v: 3, draw(R, W, H, o) { // receiving valve, transmitting valve, figure tube
  const v = o.v | 0;
  if (v === 1) {
    R.part(rr(24, 1, 12, 12, 3), SL); R.part(rr(10, 62, 40, 32, 2), SD, { d: 7 });
    R.part(many(5, (s, i) => s.rr(5, 60 + i * 7.4, 50, 4.4, 1)), T(o, '#b8693f'), { d: 1.6 });
    R.glow(30, 38, 26, '#ff9a4a', 0.35);
    R.part(rr(20, 24, 20, 34, 2), '#7c8583', { d: 5 }); R.line(pl(24, 28, 24, 54, 30, 54, 30, 28, 36, 28, 36, 54), '#ffb066', 1.6);
    const g = R.part(P().m(12, 60).l(12, 30).c(12, 16, 22, 12, 30, 12).c(38, 12, 48, 16, 48, 30).l(48, 60).z(), '#a9c6c0', { alpha: 0.32, d: 4, hl: 0.9 });
    R.part(rr(9, 55, 42, 7, 2), '#d9d3c0', { d: 2 }); glint(R, rr(16, 24, 4, 30, 2), 0.6, g);
    R.tube(pl(20, 95, 20, 99).m(40, 95).l(40, 99), SL, 3);
    return;
  }
  R.tube(many(4, (s, i) => s.m(17 + i * 8.7, 88).l(17 + i * 8.7, 98)), C.brass, 2.6);
  R.part(rr(12, 76, 36, 14, [2, 2, 5, 5]), '#3b2a22', { d: 5 });
  if (v === 2) {
    R.glow(30, 42, 40, '#ff8a3a', 0.5); R.part(rr(13, 18, 34, 54, 3), '#23201d', { d: 3 });
    R.line(many(7, (s, i) => s.m(13, 14 + i * 9).l(47, 26 + i * 9).m(13, 26 + i * 9).l(47, 14 + i * 9)), '#8b8577', 0.6, { a: 0.4 });
    const n = P().m(21, 27).l(39, 27).l(27, 62); R.line(n, '#ff6a2a', 5.5, { u: true }); R.line(n, '#ffe0a8', 2.4, { u: true });
  } else {
    R.glow(30, 60, 26, '#ff8a3a', 0.4); R.part(rr(18, 30, 24, 42, 2), '#6f7674', { d: 6 }); R.fill(rr(28, 34, 4, 34, 2), '#ffa552');
    R.line(pl(14, 30, 46, 30).m(14, 70).l(46, 70), '#c9c0a8', 1.6);
  }
  const g = R.part(P().m(10, 78).l(10, 26).c(10, 12, 24, 10, 27, 8).c(28, 0, 32, 0, 33, 8).c(36, 10, 50, 12, 50, 26).l(50, 78).z(), '#a9c6c0', { alpha: v ? 0.18 : 0.28, d: 3, hl: 0.9 });
  if (!v) R.fill(P().m(10, 27).c(10, 12, 24, 10, 27, 8).l(33, 8).c(36, 10, 50, 12, 50, 27).c(40, 22, 20, 22, 10, 27).z(), T(o, '#c6ccc6'), { a: 0.85, clip: g });
  glint(R, rr(14, 24, 3.4, 48, 1.7), 0.6, g);
}};
D.ga_motor = { w: 104, h: 76, draw(R, W, H, o) { // small motor with a pinion
  R.part(rr(72, 34, 26, 7, 2), SL, { d: 2 }); R.part(many(5, (s, i) => s.rr(84, 27 + i * 4.4, 14, 3, 1)), C.brass, { d: 1 });
  R.tube(P().m(12, 26).c(2, 18, 8, 6, 20, 4), RED, 4); R.tube(P().m(12, 50).c(2, 58, 6, 70, 18, 72), '#23292a', 4);
  R.part(rr(66, 24, 9, 27, 3), SD);
  const b = R.part(rr(16, 10, 53, 55, 11), T(o, ST), { d: 15 });
  R.part(rr(8, 14, 16, 47, [8, 2, 2, 8]), '#3a4141', { d: 8 });
  R.fill(rr(34, 18, 18, 5, 2.5).rr(34, 52, 18, 5, 2.5), '#151b1b', { a: 0.75 });
  R.part(rr(28, 28, 32, 18, 1), C.paper, { d: 2 }); mark(R, o.mark || '12V', 44, 37, 9, INK); glint(R, rr(28, 13, 36, 2.6, 1.3), 0.4, b);
}};
D.ga_servo = { w: 156, h: 82, draw(R, W, H, o) { // servo motor with flange, brake and plugs
  const col = T(o, '#34393c');
  R.part(rr(124, 35, 30, 13, 2), SL, { d: 4 }); R.fill(rr(136, 38, 14, 3), '#454c4b');
  R.part(rr(28, 4, 16, 14, 2).rr(52, 8, 16, 10, 2), C.brass, { d: 3 });
  R.part(rr(4, 18, 26, 48, 5), T2(o, '#9c3d30'), { d: 8 });
  const b = R.part(rr(26, 14, 86, 56, 3), col, { d: 12 });
  R.line(many(6, (s, i) => s.m(32, 21 + i * 8.6).l(108, 21 + i * 8.6)), OUTLINE, 1.6, { a: 0.6, clip: b }); R.line(many(6, (s, i) => s.m(32, 23.4 + i * 8.6).l(108, 23.4 + i * 8.6)), SL, 0.8, { a: 0.3, clip: b });
  R.part(rr(44, 27, 42, 26, 1), SL, { d: 2, ao: 0.4 }); mark(R, o.mark || 'AC', 56, 40, 9, INK); R.fill(rr(68, 32, 14, 3).rr(68, 39, 14, 3).rr(68, 46, 9, 3), INK, { a: 0.6 });
  R.part(rr(108, 7, 13, 70, 2), shade(col, 0.2), { d: 4 }); R.part(rr(120, 24, 6, 36, 2), ST, { d: 3 });
  screw(R, 114.5, 14, 3.6); screw(R, 114.5, 70, 3.6);
}};
D.ga_enc = { w: 100, h: 90, v: 2, draw(R, W, H, o) { // shaft encoder with its slotted disc, potentiometer
  if (!(o.v | 0)) {
    R.tube(P().m(70, 66).c(82, 88, 92, 72, 98, 86), '#23292a', 6);
    R.part(po([10, 6, 78, 6, 84, 12, 84, 76, 78, 82, 10, 82, 4, 76, 4, 12], 3), T(o, '#5b6668'), { d: 7 });
    screw(R, 13, 15, 4); screw(R, 75, 15, 4); screw(R, 13, 73, 4); screw(R, 75, 73, 4);
    R.part(ci(44, 44, 32), '#1d2424', { d: 4, inset: true });
    const d = R.part(ci(44, 44, 28), '#a8bdb8', { d: 5 });
    R.line(many(36, (s, i) => { const a = i * TAU / 36; s.m(44 + 18 * cos(a), 44 + 18 * sin(a)).l(44 + 25 * cos(a), 44 + 25 * sin(a)); }), INK, 1.5, { cap: 'butt', clip: d });
    R.part(ci(44, 44, 11), C.brass, { d: 4 }); R.part(ci(44, 44, 5), SL, { d: 2 });
    R.part(rr(56, 36, 26, 17, 2), '#2c5a47', { d: 3, ao: 0.4 }); R.fill(ci(63, 44, 3), '#ff6a4a');
    return;
  }
  R.tube(pl(26, 74, 22, 90).m(46, 76).l(46, 90).m(66, 74).l(70, 90), C.brass, 5);
  R.part(rr(40, 2, 13, 28, 2), SL, { d: 4 }); const n = R.part(rr(34, 24, 25, 20, 2), C.brass, { d: 6 }); thread(R, 33, 60, 25, 43, 3.6, n);
  R.part(rr(24, 38, 45, 9, 2), ST, { d: 2 }); R.part(P().m(10, 48).c(10, 40, 82, 40, 82, 48).l(82, 70).c(82, 82, 10, 82, 10, 70).z(), T(o, '#7d8885'), { d: 9 });
  R.fill(rr(26, 57, 40, 12, 1), '#4a3527'); mark(R, '10K', 46, 63, 8, C.paper);
}};
D.ga_rel = { w: 78, h: 100, v: 3, draw(R, W, H, o) { // relay under a clear cover, timer, breaker
  const v = o.v | 0;
  if (v < 2) R.part(many(4, (s, i) => s.rect(14 + i * 14, 84, 6, 15)), C.brass, { d: 1.5 });
  if (v === 0) {
    R.part(rr(12, 40, 30, 34, 3), C.copper, { d: 7 }); R.line(many(8, (s, i) => s.m(12, 44 + i * 4).l(42, 43 + i * 4)), '#4d2413', 0.9, { a: 0.6 });
    R.part(rr(10, 34, 34, 6, 1).rr(10, 74, 34, 6, 1), '#e4ddcc'); R.part(rr(12, 24, 44, 6, 1), SL); R.part(rr(48, 24, 8, 52, 1), C.brass); R.part(ci(56, 46, 5), SL);
    const g = R.part(rr(5, 8, 68, 74, 5), T(o, '#b9cfc8'), { alpha: 0.3, d: 5, hl: 0.9 });
    glint(R, po([12, 70, 12, 14, 26, 14]), 0.35, g); R.fill(rr(22, 12, 36, 8, 1), C.paper); R.fill(rr(26, 14.6, 28, 2.6), INK, { a: 0.7 });
    R.part(rr(3, 78, 72, 9, 2), '#2a3032', { d: 3 });
  } else if (v === 1) {
    R.part(rr(4, 6, 70, 80, 5), T(o, '#c9c5b2'), { d: 7 }); R.part(ci(39, 42, 29), '#2a3032', { d: 4 });
    R.line(many(12, (s, i) => { const a = i * TAU / 12; s.m(39 + 21 * cos(a), 42 + 21 * sin(a)).l(39 + 26 * cos(a), 42 + 26 * sin(a)); }), C.bone, 1.4);
    R.part(ci(39, 42, 16), T2(o, '#c56a2e'), { d: 5, ao: 0.4 }); R.part(P(0.6, 39, 42).rr(36, 27, 6, 30, 2), '#e4ddcc', { d: 2 });
    R.fill(ci(16, 79, 3), '#e8a04a'); R.fill(rr(26, 76, 38, 5, 1), INK, { a: 0.6 });
  } else {
    const b = R.part(po([10, 2, 68, 2, 68, 24, 74, 28, 74, 70, 68, 74, 68, 97, 10, 97, 10, 74, 4, 70, 4, 28, 10, 24], 2), T(o, '#343b3c'), { d: 7 });
    R.part(ci(24, 14, 7).circ(54, 14, 7).circ(24, 86, 7).circ(54, 86, 7), SL, { d: 3 }); R.line(pl(20, 16, 28, 12).m(50, 16).l(58, 12).m(20, 88).l(28, 84).m(50, 88).l(58, 84), INK, 1.4);
    R.fill(rr(12, 28, 54, 11, 1), T2(o, '#4f8a5a'), { clip: b }); R.fill(rr(26, 44, 26, 24, 2), '#0f1515');
    R.part(rr(29, 40, 20, 18, 3), '#e4ddcc', { d: 6, ao: 0.5 }); word(R, '30A', 39, 34, 10, C.bone);
  }
}};
D.ga_store = { w: 76, h: 100, v: 3, draw(R, W, H, o) { // opened hard disk, solid state drive, tape cartridge
  const v = o.v | 0;
  if (v === 0) {
    R.part(rr(3, 2, 70, 96, 4), T(o, '#6b7573'), { d: 6 }); R.part(rr(7, 6, 62, 74, 14), '#22292a', { d: 4, inset: true });
    const p = R.part(ci(38, 38, 29), '#c3cac6', { d: 6, hw: 1.4 }); R.fill(po([38, 38, 14, 12, 26, 4]), '#ffffff', { a: 0.6, clip: p }); R.fill(po([38, 38, 64, 58, 52, 70]), '#ffffff', { a: 0.4, clip: p });
    R.line(ci(38, 38, 20).circ(38, 38, 25), INK, 0.7, { a: 0.3 }); R.part(ci(38, 38, 9), ST, { d: 3 });
    R.part(po([56, 76, 62, 70, 42, 46, 39, 48], 2), C.brass, { d: 2, ao: 0.5 }); R.part(ci(58, 74, 7), SL, { d: 3 });
    R.part(rr(10, 84, 38, 11, 1), '#2f5b46', { d: 2 }); R.fill(many(7, (s, i) => s.rect(13 + i * 5, 90, 3, 5)), C.gold);
  } else if (v === 1) {
    R.fill(rr(14, 90, 48, 9), '#111'); R.part(rr(12, 88, 52, 10, 1), '#1d2424', { d: 2 }); R.fill(many(9, (s, i) => s.rect(16 + i * 5, 92, 3, 6)), C.gold);
    const b = R.part(rr(4, 2, 68, 88, 5), T(o, '#39434a'), { d: 7 }); screw(R, 11, 9, 3); screw(R, 65, 9, 3); screw(R, 11, 83, 3); screw(R, 65, 83, 3);
    label(R, 12, 20, 52, 50, o, { band: T2(o, '#4f7f8c'), bandH: 0.44 }); glint(R, po([4, 40, 42, 2, 50, 2, 4, 48]), 0.12, b);
  } else {
    R.part(po([4, 6, 72, 6, 72, 94, 4, 94], 4), T(o, '#39434a'), { d: 6 }); R.part(rr(8, 2, 60, 6, 1), '#22292a');
    R.fill(many(6, (s, i) => s.rect(8, 80 + i * 2.6, 60, 1)), '#0f1515', { a: 0.7 });
    R.part(ci(38, 32, 21), '#1d2424', { d: 3, inset: true }); R.part(ci(38, 32, 17).circ(38, 32, 7, true), '#7a4a2e', { d: 3 }); R.part(po(cog(38, 32, 8, 6, 8)), '#e4ddcc', { d: 2 });
    label(R, 10, 57, 56, 21, o, { band: T2(o, '#b98a3a'), bandH: 0.5, lines: 1 });
  }
}};
D.ga_ram = { w: 156, h: 62, rot: [-0.12], draw(R, W, H, o) { // memory module
  const b = R.part(po([3, 5, 153, 5, 153, 24, 149, 27, 153, 30, 153, 56, 82, 56, 80, 51, 76, 51, 74, 56, 3, 56, 3, 30, 7, 27, 3, 24], 1), T(o, C.pcb), { d: 5 });
  R.fill(many(30, (s, i) => { if (i !== 14) s.rect(7 + i * 4.8, 47, 3, 9); }), C.gold, { clip: b });
  R.part(many(8, (s, i) => s.rr(11 + i * 17.2, 13, 13.4, 22, 1)), '#272d30', { d: 3, ao: 0.4 });
  R.line(many(8, (s, i) => s.m(14 + i * 17.2, 19).l(21 + i * 17.2, 19).m(14 + i * 17.2, 23).l(19 + i * 17.2, 23)), '#b9bdb0', 0.8, { a: 0.6 });
  R.fill(many(12, (s, i) => s.rect(12 + i * 11.6, 39, 5, 3)), '#c9b07a', { a: 0.9 });
}};
D.ga_sd = { w: 76, h: 100, draw(R, W, H, o) { // memory card with an empty name strip
  const a = -0.12, t = () => P(a, 38, 50), b = R.part(t().rp([8, 6, 52, 6, 68, 24, 68, 94, 8, 94], 4), T(o, '#33424c'), { d: 7 });
  R.part(many(6, (s, i) => s.rr(13 + i * 7, 11 + (i > 4 ? 6 : 0), 4.8, 15, 1), t()), C.gold, { d: 1.6 });
  R.part(t().rr(13, 38, 50, 34, 2), C.paper, { d: 3 }); R.line(t().m(18, 50).l(57, 50).m(18, 61).l(48, 61), '#7f8b88', 1.1, { a: 0.7 });
  R.part(t().rr(5, 34, 5, 10, 1), '#d8d2bf', { d: 1 }); mark(R, o.mark, 26, 83, 8, '#d8b25a', { rot: a, clip: b });
}};
D.ga_cell = { w: 86, h: 96, v: 4, draw(R, W, H, o) { // round cells, button cells, block, welded pack
  const v = o.v | 0, col = T(o, ['#3a5862', '#b9bfb8', '#7a3b2e', '#4a8078'][v]), c2 = T2(o, C.brass);
  if (v === 0) {
    for (const [x, y, a] of [[60, 48, 0.16], [27, 50, -0.1]]) {
      const t = () => P(a, x, y); R.part(t().rr(x - 6, y - 46, 12, 10, 2), SL, { d: 2 });
      const b = R.part(t().rr(x - 16, y - 40, 32, 84, 5), col, { d: 11 }); R.fill(t().rect(x - 17, y - 41, 34, 28), c2, { clip: b });
      R.fill(t().rect(x - 17, y - 14, 34, 3), C.bone, { clip: b, a: 0.8 }); mark(R, o.mark || 'bolt', x + 1, y + 12, 10, C.bone, { rot: a, clip: b }); glint(R, t().rr(x - 12, y - 36, 4, 76, 2), 0.35, b);
    }
  } else if (v === 1) {
    for (const [x, y, r] of [[56, 24, 22], [28, 44, 26], [58, 68, 26]]) {
      R.part(el(x, y + 6, r, r * 0.82), SD, { d: 3 }); R.part(el(x, y, r, r * 0.82), col, { d: 6, hw: 1.6 }); R.line(el(x, y, r * 0.78, r * 0.64), INK, 0.9, { a: 0.45 });
      R.fill(po(crossPts(x, y - r * 0.2, r * 0.6, r * 0.16)), INK, { a: 0.6 }); R.fill(rr(x - r * 0.4, y + r * 0.26, r * 0.8, r * 0.13), INK, { a: 0.4 });
    }
  } else if (v === 2) {
    R.part(ci(28, 12, 7), SL, { d: 3 }); R.part(po(ngon(56, 12, 9, 6)), SL, { d: 3 }); R.fill(po(ngon(56, 12, 4.4, 6)), INK);
    const b = R.part(rr(12, 16, 60, 78, 4), col, { d: 9 }); R.fill(P().rect(12, 16, 60, 30), c2, { clip: b }); R.fill(P().rect(12, 46, 60, 3), C.bone, { a: 0.8, clip: b });
    mark(R, o.mark || '9V', 42, 70, 14, C.bone); R.line(pl(12, 20, 72, 20), INK, 1, { a: 0.6 }); glint(R, rr(16, 22, 4, 66, 2), 0.3, b);
  } else {
    for (const x of [18, 42, 66]) { const b = cyl(R, x, 12, 14, 70, 4, col, '#cfd0c4'); glint(R, rr(x - 10, 18, 3.4, 60, 1.7), 0.35, b); }
    R.part(rr(12, 8, 38, 7, 2), SL, { d: 2, ao: 0.4 }); R.part(rr(3, 38, 78, 24, 2), '#2a3032', { d: 4, ao: 0.4 }); mark(R, o.mark || '3.7V', 42, 50, 13, '#e0b45a');
    R.tube(P().m(64, 10).c(74, 0, 82, 6, 84, 18), RED, 3.6);
  }
}};
D.ga_leadacc = { w: 130, h: 92, draw(R, W, H, o) { // lead battery
  const b = box(R, 4, 32, 104, 56, 18, 12, T(o, '#2f3638'));
  for (const [x, c] of [[24, '#b8452f'], [92, '#22282a']]) { R.part(rr(x - 9, 17, 20, 10, 2), c, { d: 3 }); R.part(rr(x - 5, 9, 11, 11, 2), '#a9aaa0', { d: 3 }); }
  R.part(many(4, (s, i) => s.ell(41 + i * 13, 26, 4.6, 2.4)), T2(o, '#c9a24a'), { d: 1 });
  R.tube(P().m(18, 38).c(24, 52, 88, 52, 94, 38), '#1d2424', 4.4);
  label(R, 20, 54, 72, 28, o, { band: T2(o, '#c9a24a'), bandH: 0.5, lines: 1, markCol: INK }); glint(R, rr(8, 35, 96, 2, 1), 0.3, b);
}};
D.ga_tpack = { w: 100, h: 86, draw(R, W, H, o) { // slide-in battery of a power tool
  R.part(rr(22, 6, 56, 22, 3), '#272d2e', { d: 5 }); R.part(many(4, (s, i) => s.rr(30 + i * 11, 2, 5, 15, 1)), C.brass, { d: 1.4 });
  R.part(po([10, 24, 90, 24, 97, 36, 97, 74, 90, 83, 10, 83, 3, 74, 3, 36], 5), T(o, '#33393a'), { d: 9 });
  R.part(po([10, 24, 90, 24, 97, 36, 97, 42, 3, 42, 3, 36], 4), T2(o, '#b8892c'), { d: 3 });
  R.part(rr(14, 50, 50, 24, 3), '#20272a', { d: 3, inset: true }); mark(R, o.mark || '18V', 39, 62, 13, C.bone);
  R.fill(ci(74, 58, 3).circ(83, 58, 3), '#8fd08a'); R.fill(ci(74, 68, 3), '#8fd08a'); R.fill(ci(83, 68, 3), '#4b5452'); R.part(rr(38, 28, 24, 8, 3), '#d8d2bf', { d: 2 });
}};
D.ga_yagi = { w: 160, h: 80, draw(R, W, H, o) { // directional aerial: boom with shrinking bars
  const m = T(o, SL), b = (x, l) => R.tube(pl(x - l * 0.28, 40 - l, x + l * 0.28, 40 + l), m, 4.4);
  R.part(po([28, 44, 40, 44, 40, 79, 28, 79], 2), SD, { d: 3 });
  b(12, 37); b(58, 29); b(84, 25); b(110, 21); b(134, 17);
  R.tube(P().m(25, 7).l(41, 7).l(51, 69).l(36, 73).z(), C.copper, 4); R.tube(pl(4, 40, 152, 40), T2(o, '#8f9a97'), 7);
  R.part(rr(28, 32, 22, 17, 3), '#2a3032', { d: 4, ao: 0.4 }); R.tube(P().m(40, 50).c(44, 70, 58, 72, 70, 78), '#23292a', 4);
}};
D.ga_dish = { w: 104, h: 100, draw(R, W, H, o) { // folding satellite dish on a tripod
  R.tube(pl(48, 62, 20, 96).m(56, 62).l(84, 96).m(52, 62).l(52, 98), SD, 5); R.part(rr(38, 54, 28, 16, 4), '#2a3032', { d: 5 });
  const r = -0.55, d = R.part(P().ell(46, 38, 28, 41, false, r + 0.1), T(o, '#c9cbbd'), { d: 5, hw: 1.6 });
  R.part(P().ell(48.5, 36.5, 23.5, 36, false, r + 0.1), shade(T(o, '#c9cbbd'), -0.12), { d: 8, inset: true, hw: 0.8 });
  R.line(many(3, (s, i) => s.m(48, 36).l(48 + 30 * cos(i * PI / 3 - 0.7), 36 + 38 * sin(i * PI / 3 - 0.7)).m(48, 36).l(48 - 30 * cos(i * PI / 3 - 0.7), 36 - 38 * sin(i * PI / 3 - 0.7))), INK, 0.9, { a: 0.35, clip: d });
  R.tube(pl(34, 66, 88, 22).m(64, 6).l(88, 22), ST, 3); R.part(P(-0.45, 88, 22).rr(80, 14, 18, 16, 4), T2(o, '#b8532f'), { d: 4 }); R.part(ci(48, 36, 4), ST);
}};
D.ga_mod = { w: 100, h: 88, v: 3, draw(R, W, H, o) { // radio module, camera module, positioning module
  const v = o.v | 0;
  if (v === 0) { R.tube(P().m(74, 20).c(90, 18, 82, 4, 92, 3), '#23292a', 3.4); R.part(rr(88, 0, 9, 46, 4), '#2a3032', { d: 3 }); }
  if (v === 2) { R.tube(P().m(22, 72).c(8, 96, 40, 92, 52, 84), '#23292a', 4); R.part(rr(50, 78, 14, 9, 2), C.gold, { d: 2 }); }
  R.part(rr(5, 10, 78, 68, 3).circ(12, 17, 3, true).circ(76, 17, 3, true).circ(12, 71, 3, true).circ(76, 71, 3, true), T(o, ['#2f5b46', '#2c4a5c', '#3b3f56'][v]), { d: 5 });
  R.fill(many(9, (s, i) => s.rect(16 + i * 6.4, 71, 3.6, 7)), C.gold);
  if (v === 0) {
    const s = R.part(rr(18, 22, 44, 38, 2), SL, { d: 5, hw: 1.4, ao: 0.4 }); mark(R, o.mark || 'wave', 40, 41, 11, '#4b5553', { clip: s });
    R.part(ci(72, 30, 6).circ(72, 30, 2.5, true), C.gold, { d: 2 }); R.part(rr(66, 44, 12, 14, 1), '#23292a');
  } else if (v === 1) {
    R.part(rr(18, 18, 52, 48, 4), '#23292a', { d: 5, ao: 0.4 }); R.part(ci(44, 42, 25), '#3a4244', { d: 6 }); R.line(ci(44, 42, 21), SL, 1, { a: 0.5 });
    const g = R.part(ci(44, 42, 17), T2(o, '#2b4656'), { d: 6, inset: true }); R.part(ci(44, 42, 8), '#101a22', { d: 3 }); R.fill(P().ell(38, 35, 6, 3.6, false, -0.7), '#cfe6ea', { a: 0.75, clip: g });
  } else {
    R.part(rr(19, 17, 48, 48, 3), '#d8cdb0', { d: 6, hw: 1.4, ao: 0.4 }); R.part(rr(25, 23, 36, 36, 2), '#c7ccc7', { d: 4 }); R.part(ci(38, 44, 3.6), '#8d7a4a'); mark(R, o.mark || 'star4', 49, 35, 7, '#5b6664');
  }
}};
D.ga_gyro = { w: 100, h: 100, draw(R, W, H, o) { // gyroscope in its rings
  const b = T(o, C.brass);
  R.part(po([30, 88, 70, 88, 76, 98, 24, 98], 2), '#33393a', { d: 3 }); R.part(rr(44, 76, 12, 14, 2), SD);
  R.part(ci(50, 44, 42).circ(50, 44, 35, true), b, { d: 5, hw: 1.4 }); R.part(ci(50, 6, 4).circ(50, 82, 4), SL);
  R.part(P().ell(50, 44, 34, 16, false, -0.5).ell(50, 44, 28, 10.5, true, -0.5), ST, { d: 3 });
  const w = P(0.35, 50, 44).ell(50, 44, 13, 30); R.part(w, T2(o, '#b8bfb9'), { d: 6, hw: 1.6 }); R.part(P(0.35, 50, 44).ell(47.6, 44, 8.6, 23), shade(b, -0.1), { d: 4 });
  R.tube(P(0.35, 50, 44).m(24, 44).l(76, 44), SL, 4.4); R.part(ci(48, 43, 6), b, { d: 3 }); R.part(ci(26, 35, 4).circ(74, 53, 4), b, { d: 2 });
}};
D.ga_tab = { w: 132, h: 88, v: 2, draw(R, W, H, o) { // rugged tablet, fish finder
  const v = o.v | 0, col = T(o, ['#b8892c', '#3a4244'][v]);
  if (v) { R.tube(P().m(14, 60).c(4, 90, 128, 90, 118, 60), SD, 7); R.part(rr(2, 30, 14, 22, 4).rr(116, 30, 14, 22, 4), '#22282a', { d: 4 }); R.part(rr(40, 76, 52, 11, 3), '#2a3032'); }
  R.part(rr(v ? 9 : 3, 3, v ? 114 : 126, v ? 74 : 82, 8), col, { d: 7 });
  if (!v) R.part(po([22, 6, 110, 6, 110, 82, 22, 82], 3), '#2d3436', { d: 3 });
  const s = screen(R, v ? 15 : 28, v ? 9 : 12, v ? 80 : 76, v ? 62 : 64, v ? '#143a52' : '#223a38', 3);
  if (!v) {
    R.fill(P().m(28, 60).c(46, 46, 56, 62, 72, 44).c(84, 30, 92, 40, 104, 26).l(104, 76).l(28, 76).z(), '#5d8780', { a: 0.9, clip: s });
    R.line(pl(36, 20, 54, 34, 50, 52, 76, 62, 92, 50), '#ffb066', 1.8, { clip: s, dash: [5, 3] }); R.fill(ci(36, 20, 3.6).circ(92, 50, 4.4), '#ff6a4a');
    R.part(ci(116, 44, 5), '#e4ddcc', { d: 2 }); R.fill(rr(9, 34, 6, 20, 3), '#1d2424', { a: 0.6 });
  } else {
    R.fill(P().m(15, 54).c(30, 48, 44, 60, 60, 54).c(74, 48, 84, 56, 95, 50).l(95, 71).l(15, 71).z(), '#c9592e', { clip: s }); R.fill(P().m(15, 61).c(30, 55, 44, 66, 60, 60).c(74, 55, 84, 62, 95, 57).l(95, 71).l(15, 71).z(), '#e8b04a', { clip: s });
    R.line(P().m(28, 34).q(36, 24, 44, 34).m(56, 44).q(66, 32, 76, 44).m(60, 26).q(66, 19, 72, 26), '#8fe0a8', 3.2, { u: true, clip: s }); word(R, '38', 25, 17, 12, C.bone);
    R.part(ci(109, 20, 7), '#22282a', { d: 3 }); R.part(many(3, (q, i) => q.rr(101, 34 + i * 12, 16, 8, 2)), '#c9c5ae', { d: 2 });
  }
  glint(R, po(v ? [15, 40, 46, 9, 58, 9, 15, 52] : [28, 44, 60, 12, 72, 12, 28, 56]), 0.13, s);
}};
D.ga_crypt = { w: 134, h: 84, draw(R, W, H, o) { // speech scrambler with letter wheels
  R.tube(P().m(44, 12).l(48, 3).l(86, 3).l(90, 12), SD, 5);
  const b = R.part(rr(3, 10, 128, 71, 5), T(o, '#4b5644'), { d: 8 }); R.part(rr(9, 16, 82, 27, 3), '#1d2424', { d: 3, inset: true });
  R.part(many(5, (s, i) => s.rr(13 + i * 15.6, 18, 12, 23, 2)), '#d9d0b4', { d: 3 }); ['K', '7', 'R', 'S', '2'].forEach((c, i) => word(R, c, 19 + i * 15.6, 30, 16, INK));
  R.part(many(12, (s, i) => s.rr(12 + (i % 6) * 13.4, 50 + (i > 5 ? 13 : 0), 10, 9.6, 2)), '#c9c5ae', { d: 2 });
  R.part(ci(110, 30, 13), SL, { d: 4 }); R.fill(ci(110, 28, 3).rect(108.6, 29, 2.8, 9), INK); R.part(rr(102, 53, 17, 20, 2), '#2a3032', { d: 2 }); R.part(rr(106, 50, 9, 14, 3), T2(o, '#c2452f'), { d: 3, ao: 0.4 });
  glint(R, rr(8, 12.4, 118, 1.8, 1), 0.3, b);
}};

// ===== tools =====================================================================================================
D.ga_wrench = { w: 160, h: 60, v: 4, rot: [-0.15], draw(R, W, H, o) { // combination, adjustable, pipe wrench, ratchet
  const v = o.v | 0, st = T(o, [SL, '#8d9896', '#a33f2e', SL][v]);
  if (v === 0) {
    const b = R.part(po([28, 23, 124, 21, 124, 39, 28, 37]), st, { d: 6 }); R.fill(rr(48, 27, 52, 6, 3), '#4b5553', { a: 0.5, clip: b });
    R.part(ci(22, 30, 20).poly(ngon(22, 30, 11, 12), true), st, { d: 6 }); R.part(P().m(150, 12).e(134, 30, 24, 24, -0.75, 0.75, true).l(139, 41).l(127, 38).l(127, 22).l(139, 19).z(), st, { d: 6 });
  } else if (v === 1) {
    R.part(po([4, 21, 104, 19, 104, 41, 4, 39], 8), st, { d: 6 }); R.fill(ci(13, 30, 4.6), INK); R.fill(rr(30, 26, 58, 8, 4), OUTLINE, { a: 0.35 });
    R.part(po([112, 34, 156, 34, 156, 46, 138, 56, 116, 50], 3), shade(st, -0.12), { d: 5 });
    R.part(po([96, 18, 112, 6, 136, 1, 157, 8, 157, 18, 128, 21, 126, 44, 104, 46], 5), st, { d: 6 });
    R.part(rr(106, 26, 19, 12, 2), C.brass, { d: 3, tex: grooveTex });
  } else if (v === 2) {
    const h = R.part(po([4, 22, 98, 20, 112, 30, 98, 42, 4, 40], 7), st, { d: 7 }); R.fill(rr(16, 27, 70, 8, 4), OUTLINE, { a: 0.32, clip: h }); R.fill(ci(10, 31, 3.4), INK);
    R.part(rr(102, 1, 14, 58, 2), SL, { d: 4 }); thread(R, 101, 117, 26, 58, 4); R.part(rr(97, 28, 24, 11, 2), SD, { d: 3 });
    R.part(po([102, 1, 154, 1, 157, 6, 154, 14, 116, 15, 112, 22, 102, 22], 3), '#69736f', { d: 4 }); R.part(po([110, 26, 152, 24, 152, 36, 122, 40], 3), '#59625f', { d: 4 });
    R.line(many(7, (s, i) => s.m(122 + i * 4.6, 12).l(124.3 + i * 4.6, 16).m(122 + i * 4.6, 24).l(124.3 + i * 4.6, 28)), C.bone, 1.2, { a: 0.7 });
  } else {
    R.part(rr(58, 23, 66, 14, 4), st, { d: 5 }); const g = R.part(rr(3, 17, 66, 26, 9), T2(o, '#33393a'), { d: 8 }); R.line(many(11, (s, i) => s.m(12 + i * 5, 18).l(12 + i * 5, 42)), OUTLINE, 1.1, { a: 0.5, clip: g });
    R.part(ci(134, 30, 23), st, { d: 7 }); R.part(ci(134, 30, 15), SD, { d: 3 }); R.part(rr(126, 22, 16, 16, 1), SL, { d: 4, ao: 0.5 }); R.fill(ci(134, 30, 3), INK); R.part(rr(110, 26, 14, 8, 3), '#a8402e', { d: 2 });
  }
}};
D.ga_torque = { w: 250, h: 58, rot: [-0.06], draw(R, W, H, o) {
  R.part(rr(60, 22, 146, 15, 4), T(o, SL), { d: 6 }); R.part(ci(222, 29, 24), T(o, SL), { d: 7 }); R.part(ci(222, 29, 15), SD, { d: 3 }); R.part(rr(214, 21, 16, 16, 1), SL, { d: 4, ao: 0.5 });
  const g = R.part(rr(3, 14, 78, 30, 8), T2(o, '#33393a'), { d: 9 }); R.line(many(16, (s, i) => s.m(8 + i * 3.4, 15).l(14 + i * 3.4, 43).m(14 + i * 3.4, 15).l(8 + i * 3.4, 43)), OUTLINE, 0.8, { a: 0.5, clip: g });
  R.part(rr(70, 14, 22, 30, 3), C.brass, { d: 6 }); R.line(many(6, (s, i) => s.m(74 + i * 3, 15).l(74 + i * 3, i % 2 ? 22 : 27)), INK, 1); R.part(rr(100, 24, 48, 10, 1), C.paper, { d: 1 });
  R.line(many(12, (s, i) => s.m(103 + i * 3.8, 25).l(103 + i * 3.8, i % 3 ? 29 : 33)), INK, 0.9); R.part(rr(188, 16, 9, 27, 2), RED, { d: 3 });
}};
D.ga_driver = { w: 150, h: 46, rot: [-PI / 4], draw(R, W, H, o) {
  R.part(rr(70, 19, 66, 8, 1), SL, { d: 3 }); R.part(po([134, 19, 144, 16, 149, 21, 149, 25, 144, 30, 134, 27]), SD, { d: 2 }); R.part(rr(60, 14, 14, 18, 3), SL, { d: 5 });
  const h = R.part(rr(6, 4, 60, 38, [14, 8, 8, 14]), T(o, '#a8402e'), { d: 11 }); R.part(rr(1, 13, 9, 20, 4), SL, { d: 3 });
  R.fill(rr(18, 10, 42, 5, 2.5).rr(18, 20.5, 42, 5, 2.5).rr(18, 31, 42, 5, 2.5), T2(o, '#2a2f2e'), { a: 0.75, clip: h });
}};
D.ga_fine = { w: 90, h: 100, draw(R, W, H, o) { // watchmaker's screwdrivers
  [[18, -0.2, '#a8402e'], [45, 0, '#c9a24a'], [72, 0.2, '#3e6d7b']].forEach(([x, a, c]) => {
    const t = () => P(a, 45, 130); R.part(t().rr(43.4, 60, 3.2, 38, 0), SL, { d: 1 });
    const b = R.part(t().rr(39, 14, 12, 50, 2), T(o, '#8f9a97'), { d: 4 }); R.line(many(9, (s, i) => s.m(39, 30 + i * 3).l(51, 30 + i * 3), t()), OUTLINE, 0.9, { a: 0.55, clip: b });
    R.part(t().rr(40, 18, 10, 6, 1), c, { d: 2 }); R.part(t().rr(37, 5, 16, 10, 5), SL, { d: 3 });
  });
}};
D.ga_hexkey = { w: 100, h: 92, draw(R, W, H, o) { // nested angle keys
  const k = T(o, '#59625f');
  [[10, 8, 9], [27, 24, 7.4], [42, 39, 6], [55, 53, 4.6], [66, 65, 3.4]].forEach(([x, y, w], i) => R.tube(P().m(x + 1, 88).l(x + 1, y + 8).q(x + 1, y, x + 9, y).l(96, y), i % 2 ? shade(k, 0.16) : k, w, { cap: 'butt' }));
  R.part(P(0, 0, 0).rr(3, 56, 74, 15, 4), T2(o, '#a8402e'), { d: 5, ao: 0.4 }); R.fill(ci(10, 63.5, 2.6).circ(70, 63.5, 2.6), '#1d1512', { a: 0.6 });
}};
D.ga_pliers = { w: 74, h: 100, v: 3, draw(R, W, H, o) { // flat, cutting, long nose
  const v = o.v | 0, h = T(o, ['#a8402e', '#3e6d7b', '#b98a2c'][v]), y = [34, 32, 48][v], st = T2(o, '#8a9492');
  R.tube(P().m(43, y + 4).c(62, y + 22, 66, 72, 58, 94), h, 12); R.tube(P().m(31, y + 4).c(12, y + 22, 8, 72, 16, 94), h, 12);
  R.line(P().m(50, y + 22).c(56, 66, 57, 80, 55, 92).m(20, y + 24).c(14, 66, 14, 80, 16, 92), '#000', 1, { a: 0.25 });
  const jl = [[37, 2, 30, 2, 24, 8, 20, 26, 26, 42, 40, 44], [36, 12, 27, 6, 16, 14, 16, 26, 26, 40, 40, 42], [36, 1, 33, 1, 25, 34, 24, 48, 30, 58, 40, 60]][v];
  R.part(po(jl, 3), st, { d: 5 }); R.part(po(jl.map((q, i) => (i % 2 ? q : 74 - q)), 3), shade(st, -0.08), { d: 5 });
  if (v === 0) R.line(many(5, (s, i) => s.m(33, 6 + i * 3.6).l(41, 6 + i * 3.6)), INK, 1, { a: 0.6 }); else if (v === 2) R.line(many(6, (s, i) => s.m(34, 6 + i * 4).l(40, 6 + i * 4)), INK, 0.9, { a: 0.5 }); else R.line(pl(22, 22, 36, 12.6).m(52, 22).l(38, 12.6), C.bone, 1.4);
  R.part(ci(37, y, 9), SL, { d: 3, ao: 0.4 }); R.fill(ci(37, y, 3), INK, { a: 0.6 });
}};
D.ga_crimp = { w: 62, h: 130, draw(R, W, H, o) { // crimping tool
  R.tube(P().m(40, 44).c(52, 66, 56, 90, 52, 122), T(o, '#a8402e'), 12); R.tube(P().m(22, 44).c(10, 66, 6, 90, 10, 122), T(o, '#a8402e'), 12); R.tube(pl(20, 58, 42, 58), ST, 5);
  R.part(po([14, 14, 24, 3, 48, 3, 54, 14, 50, 46, 34, 56, 18, 48], 5), T2(o, '#4b5553'), { d: 7 }); R.part(po([30, 1, 56, 1, 58, 20, 34, 24], 3), SL, { d: 4 }); R.part(po([20, 26, 50, 26, 50, 36, 20, 36], 2), SL, { d: 3 });
  R.fill(ci(29, 25, 2.6).circ(37, 25, 3.4).circ(46, 25, 4.2), INK); screw(R, 24, 14, 4); screw(R, 34, 46, 6, C.brass);
}};
D.ga_hammer = { w: 100, h: 100, draw(R, W, H, o) { // claw hammer
  const t = () => P(0.72, 50, 50); R.part(t().rp([44, 22, 56, 22, 58, 78, 60, 110, 40, 110, 42, 78], 4), T(o, C.wood), { d: 5 });
  R.part(t().rp([41, 70, 59, 70, 61, 111, 39, 111], 5), T2(o, '#2d3331'), { d: 5 }); R.line(many(6, (s, i) => s.m(39, 77 + i * 5).l(61, 77 + i * 5), t()), OUTLINE, 1, { a: 0.6 });
  R.part(t().m(24, 4).l(24, 22).l(34, 20).l(60, 22).c(74, 22, 84, 26, 92, 36).c(92, 20, 80, 6, 62, 4).l(34, 6).z(), '#7f8a88', { d: 6, hw: 1.5 }); R.part(t().rr(14, 1, 13, 24, 3), SL, { d: 4 });
  R.line(t().m(74, 12).c(82, 17, 88, 26, 91, 34), OUTLINE, 1.8, { a: 0.7 });
}};
D.ga_testham = { w: 52, h: 130, draw(R, W, H, o) { // inspection hammer: small head, long slim handle
  R.part(po([22.5, 18, 29.5, 18, 31, 90, 21, 90], 2), T(o, '#b08a54'), { d: 3 }); R.part(rr(19, 78, 14, 50, 5), T2(o, '#a8402e'), { d: 5 }); R.line(many(7, (s, i) => s.m(19, 86 + i * 5).l(33, 86 + i * 5)), OUTLINE, 1, { a: 0.5 });
  R.part(po([2, 8, 14, 4, 38, 4, 38, 28, 14, 28, 2, 22], 3), ST, { d: 5 }); R.part(rr(37, 6, 13, 20, 4), SL, { d: 4 }); R.part(rr(20, 1, 12, 30, 2), SD, { d: 3 });
  R.line(P().m(26, 128).c(20, 136, 8, 124, 14, 112), C.paper, 1.4);
}};
D.ga_saw = { w: 172, h: 74, v: 2, draw(R, W, H, o) { // hacksaw, fine back saw
  if (!(o.v | 0)) {
    R.tube(P().m(52, 42).l(52, 9).l(160, 9).l(166, 15).l(166, 56), T(o, '#a8402e'), 8); const b = R.part(rr(46, 51, 122, 9, 1), SL, { d: 2 }); R.fill(many(38, (s, i) => s.poly([47 + i * 3.2, 60, 48.6 + i * 3.2, 56.6, 50.2 + i * 3.2, 60])), '#22292a', { a: 0.8, clip: b });
    R.part(rr(160, 48, 9, 15, 2), SD, { d: 3 }); R.part(po([44, 34, 58, 38, 58, 62, 40, 70, 14, 72, 3, 62, 8, 38, 22, 30], 7).rp([20, 44, 38, 44, 38, 58, 20, 60], 6, true), '#33393a', { d: 6 });
    return;
  }
  const h = R.part(rr(3, 26, 74, 19, 8), T(o, '#c2a566'), { d: 6 }); R.line(many(22, (s, i) => s.m(6 + i * 3.3, 26).l(10 + i * 3.3, 45)), '#5b4322', 1, { a: 0.6, clip: h });
  R.part(po([74, 30, 88, 24, 88, 40, 74, 41], 1), SD, { d: 3 }); const b = R.part(po([86, 25, 169, 20, 169, 62, 98, 62, 90, 46]), '#b9c1bd', { d: 5, hw: 1.6 });
  R.line(many(28, (s, i) => s.m(99 + i * 2.5, 62).l(100.2 + i * 2.5, 58)), INK, 0.9, { a: 0.8, clip: b }); R.part(po([84, 18, 170, 13, 170, 24, 84, 29], 2), T2(o, C.brass), { d: 4 }); mark(R, o.mark || '海', 114, 43, 8, '#59625f', { a: 0.8 });
}};
D.ga_drill = { w: 112, h: 100, draw(R, W, H, o) { // cordless drill
  R.part(rr(96, 22, 15, 5, 1), SL, { d: 2 }); R.part(po([74, 13, 90, 15, 97, 21, 97, 28, 90, 34, 74, 36], 2), '#2a3032', { d: 5 });
  R.part(po([28, 40, 52, 40, 46, 80, 20, 80], 4), '#33393a', { d: 6 }); R.part(po([8, 77, 58, 77, 60, 97, 6, 97], 4), '#2a3032', { d: 5 });
  const b = R.part(po([10, 9, 66, 7, 78, 14, 78, 37, 66, 45, 22, 46, 8, 38], 7), T(o, '#b8892c'), { d: 9 }); R.part(rr(50, 45, 10, 14, 3), '#a8402e', { d: 3 }); R.part(rr(60, 6, 12, 38, 2), '#33393a', { d: 4 });
  R.fill(many(4, (s, i) => s.rr(16 + i * 6, 16, 3, 18, 1.5)), '#1d2424', { a: 0.75, clip: b }); mark(R, o.mark || 'crab', 48, 25, 8, INK); R.fill(rr(14, 84, 38, 5, 1), T(o, '#b8892c'));
}};
D.ga_grind = { w: 160, h: 76, draw(R, W, H, o) { // angle grinder
  R.tube(P().m(4, 38).c(-6, 38, 2, 62, 12, 70), '#23292a', 5); const b = R.part(rr(4, 20, 92, 32, 10), '#33393a', { d: 9 }); R.fill(many(6, (s, i) => s.rr(14 + i * 6, 26, 3, 20, 1.5)), '#0f1515', { a: 0.7, clip: b });
  R.part(rr(58, 17, 40, 38, 5), T(o, '#3e6d7b'), { d: 9 }); mark(R, o.mark || 'bolt', 78, 36, 9, C.bone);
  R.part(rr(114, 2, 12, 26, 4), '#23292a', { d: 4 }); R.part(ci(126, 44, 31), '#6d5a45', { d: 4 }); R.line(ci(126, 44, 26).circ(126, 44, 19), INK, 1, { a: 0.35 });
  R.part(P().m(94, 44).e(126, 44, 33, 33, PI, TAU).l(148, 44).l(140, 36).l(112, 36).l(104, 44).z(), ST, { d: 5, ao: 0.4 }); R.part(ci(126, 44, 9), SL, { d: 3 }); R.fill(ci(126, 44, 3), INK);
}};
D.ga_caliper = { w: 172, h: 72, draw(R, W, H, o) { // vernier caliper
  const s = T(o, SL); R.part(po([4, 14, 30, 14, 30, 34, 20, 70, 14, 70, 10, 34, 4, 30], 1), s, { d: 4 }); R.part(po([16, 1, 20, 1, 26, 16, 10, 16]), s, { d: 2 });
  R.part(rr(8, 14, 162, 16, 1), s, { d: 3 }); R.line(many(30, (q, i) => q.m(36 + i * 4.4, 30).l(36 + i * 4.4, i % 5 ? 26 : 21)), INK, 0.9, { a: 0.85 });
  R.part(po([34, 1, 38, 1, 48, 12, 34, 12]), shade(s, -0.1), { d: 2 }); R.part(po([34, 10, 88, 10, 88, 40, 52, 40, 42, 70, 36, 70, 34, 40], 1).rect(42, 15, 40, 12, true), shade(s, -0.12), { d: 4 });
  R.line(many(10, (q, i) => q.m(44 + i * 4, 28).l(44 + i * 4, 33)), INK, 0.9); R.part(rr(64, 38, 16, 9, 3), SD, { d: 3 }); R.part(ci(62, 8, 4.6), C.brass, { d: 2 });
}};
D.ga_micro = { w: 116, h: 82, draw(R, W, H, o) { // micrometer
  R.part(rr(22, 12, 34, 9, 1), SL, { d: 3 });
  R.part(P().m(4, 6).l(22, 6).l(22, 26).c(18, 62, 58, 62, 56, 26).l(56, 4).l(70, 4).l(70, 30).c(70, 88, 2, 88, 4, 30).z(), T(o, '#4b6a70'), { d: 8 }); R.part(rr(20, 11, 7, 11, 1), C.brass);
  R.part(rr(66, 8, 20, 17, 2), SL, { d: 4 }); R.line(many(5, (s, i) => s.m(69 + i * 3, 16.5).l(69 + i * 3, i % 2 ? 12 : 21)), INK, 1);
  const t = R.part(rr(82, 4, 22, 25, 2), '#aab3af', { d: 6 }); R.line(many(6, (s, i) => s.m(83, 7 + i * 4).l(i % 2 ? 90 : 87, 7 + i * 4)), INK, 0.9); R.line(many(4, (s, i) => s.m(94 + i * 2.6, 4).l(94 + i * 2.6, 29)), INK, 0.7, { a: 0.5, clip: t });
  R.part(rr(103, 9, 11, 15, 2), SD, { d: 3 }); R.part(rr(20, 58, 32, 12, 1), C.paper, { d: 1 }); word(R, '0-25', 36, 64.5, 10, INK);
}};
D.ga_tapem = { w: 104, h: 88, draw(R, W, H, o) { // steel tape measure
  R.part(po([70, 68, 100, 68, 100, 79, 70, 79]), '#d8b23e', { d: 2 }); R.line(many(6, (s, i) => s.m(76 + i * 4, 79).l(76 + i * 4, i % 2 ? 75 : 72)), INK, 1); R.part(rr(97, 65, 5, 21, 1), SL, { d: 2 });
  const b = R.part(P().m(12, 82).c(2, 82, 3, 66, 4, 50).c(5, 18, 24, 4, 46, 4).c(68, 4, 82, 20, 82, 50).l(82, 82).z(), T(o, '#a8402e'), { d: 9 });
  R.part(ci(43, 44, 28), T2(o, '#2d3331'), { d: 5, ao: 0.3 }); R.part(ci(43, 44, 22), SL, { d: 4 }); mark(R, o.mark || '5.5', 43, 44, 14, INK); R.part(rr(74, 28, 11, 18, 3), '#2a2f2e', { d: 3 }); glint(R, P().m(8, 46).c(10, 22, 24, 10, 42, 8).c(24, 14, 14, 28, 12, 46).z(), 0.3, b);
}};
D.ga_sumi = { w: 156, h: 76, draw(R, W, H, o) { // carved ink pot of a carpenter
  const w = T(o, '#7a4a2a'); R.tube(P().m(120, 26).c(138, 8, 146, 20, 150, 40), '#22282a', 2); R.part(P().m(146, 40).l(154, 40).l(151, 60).l(149, 60).z(), '#b9a06a', { d: 2 });
  const b = R.part(P().m(4, 52).c(4, 34, 20, 26, 38, 28).c(54, 22, 62, 36, 74, 34).c(90, 30, 104, 14, 124, 18).c(144, 22, 142, 40, 130, 52).c(118, 70, 22, 74, 4, 52).z(), w, { d: 10 });
  R.part(el(106, 36, 22, 10), '#171b1b', { d: 3, inset: true }); R.fill(el(106, 39, 16, 5), '#3b4646'); R.part(ci(42, 32, 25), shade(w, 0.12), { d: 6 }); R.part(po(cog(42, 32, 20, 16, 10)), shade(w, -0.18), { d: 3 }); R.part(ci(42, 32, 6), C.brass, { d: 2 });
  R.tube(P().m(52, 12).c(64, 6, 70, 16, 66, 22), '#33393a', 3.4); R.line(P().m(14, 56).c(30, 68, 60, 50, 74, 60).c(90, 68, 104, 54, 122, 54), shade(w, -0.5), 1.8, { clip: b }); R.line(P().m(60, 34).c(76, 40, 84, 34, 92, 32), '#d9cfb6', 1);
}};
D.ga_level = { w: 170, h: 46, rot: [-0.08], draw(R, W, H, o) { // spirit level
  const b = R.part(rr(3, 6, 164, 34, 3), T(o, '#b8892c'), { d: 7 }); R.fill(P().rect(3, 6, 164, 5).rect(3, 35, 164, 5), T2(o, SD), { a: 0.7, clip: b }); R.part(rr(1, 4, 8, 38, 2).rr(161, 4, 8, 38, 2), '#2a2f2e', { d: 3 });
  R.fill(rr(61, 9, 48, 24, 4).circ(30, 23, 13).circ(140, 23, 13), '#1d2424'); const g = R.part(rr(64, 13, 42, 15, 7), '#b9d25a', { d: 5, hw: 1.3 }); R.part(el(86, 19, 9, 4.6), '#eef3c8', { d: 1 }); R.line(pl(74, 13, 74, 28).m(98, 13).l(98, 28), INK, 1.3, { clip: g });
  R.part(P(0.79, 30, 23).rr(21, 19, 18, 8, 4), '#b9d25a', { d: 2 }); R.part(rr(136, 13, 8, 20, 4), '#b9d25a', { d: 2 });
}};
D.ga_laserl = { w: 90, h: 100, draw(R, W, H, o) { // line laser
  R.glow(45, 44, 44, '#ff5a3a', 0.35); R.tube(pl(32, 74, 22, 97).m(58, 74).l(68, 97).m(45, 74).l(45, 98), SD, 5);
  R.fill(po([45, 41, 0, 38, 0, 46]).poly([45, 41, 90, 38, 90, 46]), '#ff6a4a', { a: 0.75 });
  const b = R.part(rr(18, 6, 54, 62, 9), T(o, '#3a4244'), { d: 8 }); R.part(rr(14, 60, 62, 15, 4), T2(o, '#b8892c'), { d: 5 }); R.part(rr(30, 2, 30, 8, 3), '#23292a', { d: 2 }); R.part(rr(26, 28, 38, 26, 5), '#141b1c', { d: 3, inset: true });
  R.fill(rr(28, 39.6, 34, 3.4, 1.7), '#ff6a4a'); R.fill(rr(43.4, 30, 3.4, 22, 1.7), '#ff6a4a'); R.fill(ci(45, 41.4, 4.6), '#ffe2d0'); R.part(ci(33, 18, 4).circ(57, 18, 4), '#b9d25a', { d: 2 }); glint(R, rr(21, 12, 3, 46, 1.5), 0.25, b);
}};
D.ga_torchg = { w: 174, h: 66, draw(R, W, H, o) { // cutting torch
  const br = T(o, C.brass); R.part(rr(2, 12, 16, 11, 2).rr(2, 34, 16, 11, 2), br, { d: 4 }); R.part(rr(8, 15, 5, 5, 1), '#a8402e'); R.part(rr(16, 9, 62, 39, 5), T2(o, '#33393a'), { d: 9 }); R.line(many(8, (s, i) => s.m(22 + i * 7, 10).l(22 + i * 7, 47)), OUTLINE, 1.2, { a: 0.5 });
  R.tube(pl(76, 18, 146, 18).m(76, 28).l(146, 28).m(76, 38).l(146, 30), br, 4.6); R.part(rr(84, 40, 7, 14, 1), SD); R.part(po(cog(87, 58, 8, 6.5, 8)), '#a8402e', { d: 3 }); R.part(rr(80, 4, 34, 7, 3), SL, { d: 2 });
  R.part(po([142, 10, 160, 10, 164, 22, 156, 36, 142, 36], 4), SD, { d: 5 }); R.part(po([150, 32, 164, 26, 170, 46, 160, 50], 2), br, { d: 4 }); R.part(po([160, 48, 169, 45, 171, 60, 165, 62], 1), C.copper, { d: 2 });
}};
D.ga_iron = { w: 166, h: 60, rot: [-0.1], draw(R, W, H, o) { // soldering iron
  R.tube(P().m(8, 28).c(-10, 34, 0, 58, 30, 54).c(48, 52, 56, 58, 70, 57), '#23292a', 4); R.glow(158, 26, 16, '#ff8a3a', 0.35); R.part(rr(82, 19, 56, 13, 2), SL, { d: 5 }); R.line(many(6, (s, i) => s.m(96 + i * 6, 19).l(96 + i * 6, 32)), INK, 1, { a: 0.45 });
  R.part(po([136, 21, 150, 22, 164, 25, 164, 27, 150, 30, 136, 30]), C.copper, { d: 2 }); const h = R.part(po([8, 18, 60, 14, 72, 8, 78, 8, 78, 43, 72, 43, 60, 37, 8, 33], 4), T(o, '#7a4a2a'), { d: 7 }); R.part(rr(76, 14, 9, 23, 2), SD, { d: 3 });
  R.fill(rr(24, 20, 30, 3, 1.5).rr(24, 27, 30, 3, 1.5), '#2a1a10', { a: 0.6, clip: h });
}};
D.ga_clamp = { w: 92, h: 100, draw(R, W, H, o) { // screw clamp
  const c = T(o, '#3e6d7b'); R.part(rr(58, 40, 11, 52, 2), SL, { d: 4 }); thread(R, 57, 70, 44, 90, 4.4); R.tube(pl(46, 94, 82, 90), ST, 5);
  R.part(po([10, 8, 24, 2, 78, 2, 78, 20, 50, 20, 28, 26, 26, 50, 28, 62, 50, 64, 50, 56, 78, 56, 78, 74, 48, 80, 20, 78, 8, 66], 6), c, { d: 8 }); R.fill(po([14, 14, 20, 10, 20, 66, 14, 62], 2), OUTLINE, { a: 0.3 });
  R.part(rr(54, 19, 20, 7, 2), SD, { d: 2 }); R.part(rr(53, 33, 21, 9, 3), SD, { d: 3 }); mark(R, o.mark || '75', 38, 11, 7, C.bone, { a: 0.8 });
}};
D.ga_dialg = { w: 78, h: 100, draw(R, W, H, o) { // dial gauge
  R.part(rr(35, 74, 9, 16, 1), SL, { d: 3 }); R.part(rr(37, 88, 5, 8, 1), SD); R.part(ci(39.5, 96, 3.4), RED, { d: 1 }); R.part(rr(35, 1, 9, 12, 2), SL, { d: 3 });
  R.part(ci(39, 43, 36), T(o, '#33393a'), { d: 8, hw: 1.6 }); const d = R.part(ci(39, 43, 29), '#ece5d0', { d: 4, inset: true, hl: 0.5 });
  R.line(many(40, (s, i) => { const a = i * TAU / 40, q = i % 4 ? 25.6 : 22.5; s.m(39 + q * cos(a), 43 + q * sin(a)).l(39 + 28 * cos(a), 43 + 28 * sin(a)); }), INK, 0.8, { a: 0.85 });
  R.line(ci(29, 49, 6.5), INK, 0.8, { a: 0.7 }); R.line(pl(29, 49, 26, 44.6), INK, 1); R.fill(po([36, 50, 42, 48, 54, 24]), RED); R.part(ci(39, 43, 4), C.brass, { d: 2 }); word(R, '0.01', 46, 57, 8, INK); glint(R, P().m(16, 36).q(20, 20, 36, 17).q(24, 24, 20, 40).z(), 0.5, d);
}};
D.ga_gblock = { w: 136, h: 86, draw(R, W, H, o) { // gauge blocks in their case
  const w = T(o, '#6f4631'); R.part(po([14, 3, 122, 3, 130, 34, 6, 34], 3), shade(w, -0.1), { d: 5 }); R.part(po([20, 8, 116, 8, 122, 30, 14, 30], 2), '#5a2f3a', { d: 3, inset: true }); word(R, '0級', 68, 20, 14, '#d8b25a');
  const b = R.part(rr(3, 33, 130, 50, 4), w, { d: 7 }); R.part(rr(9, 38, 118, 35, 2), '#3b2030', { d: 3, inset: true });
  R.part(many(11, (s, i) => s.rect(13 + i * 10.4, 41, 3 + ((i * 5) % 7), 28 - (i % 3) * 3)), '#cfd5cf', { d: 2, hw: 1.2, ao: 0.4 }); R.part(rr(58, 73, 20, 9, 2), C.brass, { d: 3 }); glint(R, rr(8, 35, 120, 1.6, 0.8), 0.3, b);
}};
D.ga_kanna = { w: 162, h: 72, draw(R, W, H, o) { // Japanese plane
  const w = T(o, '#b98f5a'); R.part(po([4, 34, 24, 22, 160, 22, 142, 34]), shade(w, 0.16), { d: 2 }); R.part(po([142, 34, 160, 22, 160, 48, 142, 62]), shade(w, -0.25), { d: 2 });
  const b = R.part(rr(4, 34, 138, 28, 1), w, { d: 5 }); R.line(P().m(8, 42).c(40, 38, 90, 48, 138, 42).m(8, 52).c(50, 48, 80, 58, 138, 53), shade(w, -0.45), 0.9, { a: 0.6, clip: b });
  R.part(po([64, 31, 96, 31, 108, 24, 76, 24]), '#2a1f18', { d: 1 }); R.part(po([80, 30, 104, 30, 90, 2, 66, 2], 2), '#7d8886', { d: 5, hw: 1.6 }); R.part(po([90, 29, 110, 29, 102, 12, 82, 12], 2), '#4b5452', { d: 4 }); mark(R, o.mark || '鷹', 80, 12, 7, '#22292a', { rot: -0.1 });
  R.tube(P().m(8, 68).c(20, 58, 32, 72, 44, 66).c(52, 62, 44, 56, 38, 62), '#e0c690', 4); mark(R, '浜', 124, 48, 6, '#7a3020', { a: 0.8 });
}};

// ===== ironware ==================================================================================================
const nail = (R, x, y, a, len, head, w, col) => { const t = () => P(a, x, y); R.part(t().poly([x - w, y, x + w, y, x + w * 0.8, y + len - 6, x, y + len, x - w * 0.8, y + len - 6]), col, { d: w }); R.part(t().rr(x - head, y - 4, head * 2, 6, 2), shade(col, 0.12), { d: 2 }); };
D.ga_screws = { w: 100, h: 92, v: 4, draw(R, W, H, o) { // wood screws, boat nails, rivets, flanged bolts
  const v = o.v | 0, col = T(o, ['#c0a058', '#6b625a', '#8a8f8a', '#8fa3b0'][v]);
  if (v === 0) {
    for (const [x, y, a, l] of [[20, 14, -0.5, 66], [82, 10, 0.55, 70], [14, 60, -1.35, 70], [52, 8, 0.05, 72]]) {
      const t = () => P(a, x, y), s = R.part(t().poly([x - 5, y, x + 5, y, x + 5, y + l * 0.7, x, y + l, x - 5, y + l * 0.7]), col, { d: 4 });
      R.line(many(8, (q, i) => q.m(x - 6, y + 14 + i * 6.4).l(x + 6, y + 10 + i * 6.4), t()), OUTLINE, 1.2, { a: 0.65, clip: s }); R.part(t().ell(x, y, 10.5, 7), shade(col, 0.14), { d: 3 }); R.fill(t().rect(x - 7, y - 1.4, 14, 2.8).rect(x - 1.4, y - 5, 2.8, 3.6).rect(x - 1.4, y + 1.4, 2.8, 3.6), INK, { a: 0.75 });
    }
  } else if (v === 1) {
    [[16, 12, -0.42, 80], [84, 14, 0.5, 78], [36, 8, -0.1, 84], [62, 8, 0.16, 82]].forEach(([x, y, a, l], i) => nail(R, x, y, a, l, 9, 4.4, i % 2 ? shade(col, 0.12) : col));
    R.fill(el(42, 52, 4, 8).ell(66, 40, 3, 7), C.rust, { a: 0.55 });
  } else if (v === 2) {
    for (const [x, y, a] of [[26, 22, -0.5], [70, 24, 0.35], [24, 66, -1.2], [70, 66, 0.8]]) {
      const t = () => P(a, x, y); R.part(t().rr(x - 6.5, y, 13, 34, 2), col, { d: 5 }); R.part(t().m(x - 16, y + 3).c(x - 16, y - 15, x + 16, y - 15, x + 16, y + 3).z(), shade(col, 0.1), { d: 6, hw: 1.4 }); if (y < 40) R.fill(t().ell(x + 4, y - 4, 5, 3), C.rust, { a: 0.4 });
    }
  } else {
    for (const [x, y, a] of [[28, 20, -0.3], [72, 24, 0.4]]) {
      const t = () => P(a, x, y), s = R.part(t().rr(x - 7, y, 14, 64, 2), col, { d: 5, hw: 1.4 });
      R.line(many(9, (q, i) => q.m(x - 8, y + 26 + i * 4.4).l(x + 8, y + 23 + i * 4.4), t()), OUTLINE, 1, { a: 0.6, clip: s }); R.part(t().rr(x - 19, y + 2, 38, 6, 3), shade(col, 0.16), { d: 2 }); R.part(t().rp([x - 12, y - 14, x + 12, y - 14, x + 13, y + 3, x - 13, y + 3], 2), col, { d: 5, hw: 1.4 }); R.line(t().m(x - 4, y - 13).l(x - 4, y + 2).m(x + 5, y - 13).l(x + 5, y + 2), OUTLINE, 0.9, { a: 0.5 }); R.fill(t().rect(x - 7, y + 52, 14, 5), T2(o, '#7a5aa0'), { a: 0.6, clip: s });
    }
  }
}};
D.ga_nut = { w: 98, h: 92, v: 4, draw(R, W, H, o) { // big nut, washers on a wire, eye bolt, wing nuts
  const v = o.v | 0, col = T(o, ['#7d8784', SL, '#7d8784', '#aeb7b3'][v]);
  if (v === 0) {
    const h = ngon(49, 50, 44, 6, 0.1); R.part(po(h), shade(col, -0.3), { d: 4 });
    const b = R.part(po(h.map((q, i) => (i % 2 ? q - 9 : q))).circ(49, 41, 21, true), col, { d: 8, hw: 1.8 }); R.part(ci(49, 41, 21), '#2a3130', { d: 6, inset: true }); R.line(many(4, (s, i) => s.ell(49, 42 + i * 1.6, 20 - i * 2.4, 19 - i * 2.4)), SL, 1.1, { a: 0.55 }); R.line(ci(49, 41, 33), OUTLINE, 1, { a: 0.35, clip: b }); R.fill(el(20, 56, 7, 4), C.rust, { a: 0.45, clip: b });
  } else if (v === 1) {
    R.tube(P().m(8, 60).c(-4, 20, 40, -2, 72, 10).c(100, 22, 96, 60, 84, 72), C.copper, 3.4);
    [[14, 62, 16, -0.3], [28, 66, 18, -0.15], [43, 68, 19, 0], [58, 66, 20, 0.12], [73, 60, 20, 0.3]].forEach(([x, y, r, a], i) => R.part(P().ell(x, y, r * 0.8, r, false, a).ell(x, y, r * 0.34, r * 0.44, true, a), i === 2 ? C.brass : i % 2 ? shade(col, -0.15) : col, { d: 4, hw: 1.3, ao: 0.4 }));
  } else if (v === 2) {
    const s = R.part(rr(41, 46, 16, 46, 2), col, { d: 5 }); thread(R, 40, 58, 58, 92, 4.4, s); R.part(rr(28, 48, 42, 8, 3), shade(col, 0.12), { d: 3 });
    R.part(ci(49, 26, 25).circ(49, 26, 13.5, true), col, { d: 7, hw: 1.6 }); R.part(po(ngon(49, 68, 17, 6).map((q, i) => (i % 2 ? 68 + (q - 68) * 0.5 : q))), T2(o, C.brass), { d: 4 }); word(R, '1t', 49, 5.4, 6, INK);
  } else {
    for (const [x, y, k] of [[32, 32, 0.95], [64, 64, 1.1]]) {
      const t = () => P(k > 1 ? 0.3 : -0.35, x, y, k, 0, 0);
      R.part(t().m(x - 9, y + 6).c(x - 22, y + 4, x - 32, y - 12, x - 26, y - 22).c(x - 20, y - 28, x - 12, y - 14, x - 4, y - 8).l(x + 4, y - 8).c(x + 12, y - 14, x + 20, y - 28, x + 26, y - 22).c(x + 32, y - 12, x + 22, y + 4, x + 9, y + 6).z(), col, { d: 5, hw: 1.5, ao: 0.4 });
      R.part(t().m(x - 13, y - 4).l(x + 13, y - 4).l(x + 15, y + 12).c(x + 10, y + 18, x - 10, y + 18, x - 15, y + 12).z(), shade(col, -0.06), { d: 5 }); R.part(t().ell(x, y - 4, 13, 5.6), shade(col, 0.15), { d: 2 }); R.fill(t().ell(x, y - 4, 7.4, 3.2), INK);
    }
  }
}};
D.ga_spring = { w: 88, h: 96, v: 3, draw(R, W, H, o) { // compression, tension, clock spring
  const v = o.v | 0, col = T(o, ['#5d7f8c', SL, '#7f8fa8'][v]);
  if (v === 0) {
    R.tube(many(6, (s, i) => s.m(76, 14 + i * 14).c(70, 4 + i * 14, 20, 4 + i * 14, 12, 8 + i * 14)), shade(col, -0.35), 8);
    R.tube(many(6, (s, i) => s.m(12, 8 + i * 14).c(16, 22 + i * 14, 72, 26 + i * 14, 76, 14 + i * 14)), col, 9);
  } else if (v === 1) {
    const t = () => P(0.62, 44, 48); R.tube(t().m(44, 22).c(44, 12, 32, 14, 32, 4).c(32, -8, 54, -8, 54, 2), col, 5); R.tube(t().m(44, 76).c(44, 84, 56, 84, 56, 94).c(56, 106, 34, 106, 34, 96), col, 5);
    R.part(t().rr(31, 20, 26, 57, 5), shade(col, -0.35), { d: 6 }); R.tube(many(10, (s, i) => s.m(32, 25 + i * 5.4).l(56, 21.6 + i * 5.4), t()), col, 4.4, { cap: 'butt' });
  } else {
    const s = P().m(50, 46); for (let i = 1; i <= 66; i++) { const a = i * 0.36, r = 5 + i * 0.52; s.l(46 + r * cos(a), 48 + r * sin(a)); } R.tube(s, col, 4); R.part(ci(47, 48, 6), C.brass, { d: 2 }); R.part(ci(83, 28, 5), C.brass, { d: 2 }); R.fill(ci(83, 28, 2), INK);
  }
}};
D.ga_chain = { w: 100, h: 92, v: 2, draw(R, W, H, o) { // heap of links, roller chain
  const col = T(o, ['#a3aca8', '#8a8f86'][o.v | 0]);
  if (!(o.v | 0)) {
    const lk = (l, c, w) => R.tube(l.reduce((s, [x, y, a]) => s.ell(x, y, 12.5, 7.6, false, a), P()), c, w);
    lk([[24, 62, 0.4], [50, 74, 0], [76, 62, -0.5], [62, 40, 0.5], [38, 42, -0.4]], shade(col, -0.3), 5.6); lk([[14, 46, 1.2], [38, 70, 0.3], [64, 71, -0.3], [85, 46, 1.6], [50, 38, 0.1]], shade(col, -0.05), 5.6); lk([[28, 30, -0.7], [48, 17, -0.3], [70, 20, 0.5], [82, 78, 0.3], [20, 80, -0.2]], col, 5.6);
    return;
  }
  const q = []; for (let i = 0; i < 10; i++) { const a = -2.6 + i * 0.52; q.push([50 + 34 * cos(a) * (i > 7 ? 0.9 : 1), 48 + 34 * sin(a)]); } q.push([22, 78], [8, 62]);
  const link = (k, c, w) => R.tube(q.reduce((s, p, i) => (i % 2 === k && q[i + 1] ? s.m(p[0], p[1]).l(q[i + 1][0], q[i + 1][1]) : s), P()), c, w);
  link(1, shade(col, -0.35), 13); link(0, col, 15); R.part(q.reduce((s, p) => s.circ(p[0], p[1], 4), P()), C.brass, { d: 1.6, hw: 0.8 }); R.fill(q.reduce((s, p) => s.circ(p[0], p[1], 1.5), P()), INK, { a: 0.7 });
}};
D.ga_hookch = { w: 156, h: 78, draw(R, W, H, o) { // load chain with its hook
  const c = T(o, '#5b6361'); R.tube(many(4, (s, i) => s.ell(18 + i * 23, 30 + (i % 2) * 2, 13, 8.6)), shade(c, -0.05), 6.4); R.tube(many(4, (s, i) => s.m(20 + i * 23, 31).l(38 + i * 23, 31)), shade(c, 0.2), 7);
  R.tube(P().m(8, 38).c(6, 62, 24, 70, 44, 66).c(60, 62, 66, 70, 74, 74), shade(c, -0.15), 7); R.part(rr(94, 21, 18, 20, 4), T2(o, '#b8892c'), { d: 5 });
  R.part(P().m(110, 24).l(126, 22).c(150, 20, 158, 40, 150, 56).c(142, 74, 114, 76, 106, 58).l(103, 48).l(114, 52).c(120, 62, 132, 60, 137, 50).c(141, 40, 134, 34, 124, 36).l(110, 38).z(), T2(o, '#b8892c'), { d: 7, hw: 1.6 }); R.tube(pl(122, 37, 109, 50), SL, 3.4);
}};
D.ga_lock = { w: 80, h: 100, v: 5, draw(R, W, H, o) { // padlock, number lock, cylinder and key, shrouded lock, storehouse lock
  const v = o.v | 0;
  if (v === 0) {
    R.tube(P().m(20, 50).l(20, 28).c(20, 0, 60, 0, 60, 28).l(60, 50), SL, 10); const b = R.part(rr(7, 42, 66, 54, 8), T(o, C.brass), { d: 10, hw: 1.6 }); R.line(many(4, (s, i) => s.m(7, 50 + i * 4).l(73, 50 + i * 4)), OUTLINE, 0.8, { a: 0.35, clip: b }); mark(R, o.mark, 40, 74, 13, '#5e4316', { a: 0.85 }); if (!o.mark) R.fill(ci(40, 74, 5).rect(38, 77, 4, 11), INK);
  } else if (v === 1) {
    R.tube(P().m(22, 40).l(22, 24).c(22, 0, 58, 0, 58, 24).l(58, 40), SL, 9); R.part(rr(12, 32, 56, 65, 10), T(o, '#33393a'), { d: 9 }); R.part(rr(22, 40, 36, 50, 3), '#12181a', { d: 3, inset: true });
    R.part(many(4, (s, i) => s.rr(25, 42 + i * 12, 30, 10.4, 2)), '#cfc9b4', { d: 3 }); ['4', '0', '7', '1'].forEach((c, i) => word(R, c, 40, 47.6 + i * 12, 11, INK)); R.fill(po([16, 60, 21, 64, 16, 68]), '#d8563f');
  } else if (v === 2) {
    R.part(po([36, 40, 60, 32, 66, 90, 42, 98], 3), shade(C.brass, -0.2), { d: 5 }); R.part(ci(32, 32, 29), T(o, SL), { d: 7, hw: 1.6 }); R.part(ci(32, 32, 18), C.brass, { d: 5 }); R.fill(rr(28, 19, 8, 26, 3), INK);
    R.part(ci(62, 70, 15).circ(66, 74, 4, true), C.gold, { d: 4, ao: 0.4 }); R.part(po([50, 60, 57, 66, 40, 88, 36, 85, 40, 80, 35, 78, 40, 73]), C.gold, { d: 2 });
  } else if (v === 3) {
    R.part(P().m(6, 42).l(6, 26).c(6, -6, 74, -6, 74, 26).l(74, 42).l(60, 42).l(60, 30).c(60, 12, 20, 12, 20, 30).l(20, 42).z(), T(o, '#4b5457'), { d: 8, hw: 1.6 }); R.tube(pl(27, 28, 53, 28), SL, 8);
    R.part(rr(3, 36, 74, 61, 9), T(o, '#4b5457'), { d: 11, hw: 1.6 }); screw(R, 13, 46, 3.6); screw(R, 67, 46, 3.6); screw(R, 13, 87, 3.6); screw(R, 67, 87, 3.6); R.part(ci(40, 66, 16), T2(o, C.brass), { d: 5, ao: 0.4 }); R.fill(ci(40, 66, 9), '#141b1c'); R.part(ci(40, 66, 4), SL, { d: 1 });
  } else {
    R.tube(P().m(16, 40).l(16, 16).l(64, 16).l(64, 40), '#59605e', 8); const b = R.part(po([4, 36, 76, 36, 70, 92, 60, 97, 20, 97, 10, 92], 3), T(o, '#4a4640'), { d: 9, hw: 1.5 }); R.part(po([10, 42, 70, 42, 67, 54, 13, 54]), C.brass, { d: 3 });
    R.part(po(ngon(40, 75, 15, 8, 0.39)), C.brass, { d: 4, ao: 0.4 }); mark(R, o.mark || 'wave', 40, 48, 5, INK, { a: 0.6 }); R.fill(ci(40, 72, 4).poly([38, 74, 42, 74, 44, 84, 36, 84]), INK); R.part(ci(16, 86, 3).circ(64, 86, 3), C.brass, { d: 1, hw: 0.7 }); glint(R, P().poly([8, 60, 11, 90, 14, 90, 11, 60]), 0.15, b);
  }
}};
D.ga_safel = { w: 100, h: 100, draw(R, W, H, o) { // works of a vault door
  R.part(many(3, (s, i) => s.rr(1, 20 + i * 24, 98, 12, 3)), SL, { d: 5, hw: 1.4 }); R.part(rr(12, 6, 76, 88, 5), T(o, '#4c5a60'), { d: 9 }); for (const [x, y] of [[20, 14], [80, 14], [20, 86], [80, 86]]) screw(R, x, y, 4.4, C.brass);
  R.part(ci(50, 47, 32), SL, { d: 7, hw: 1.6 }); R.line(many(40, (s, i) => { const a = i * TAU / 40, q = i % 5 ? 28 : 25; s.m(50 + q * cos(a), 47 + q * sin(a)).l(50 + 31 * cos(a), 47 + 31 * sin(a)); }), INK, 1); R.part(ci(50, 47, 23), '#22292b', { d: 5, ao: 0.4 });
  R.part(po(armsPoly(50, 47, [0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3], 21, 4), 3), C.brass, { d: 3 }); R.part(ci(50, 47, 9), C.brass, { d: 4 }); R.fill(po([50, 9, 46, 3, 54, 3]), '#d8563f'); R.part(rr(34, 84, 32, 8, 1), C.brass, { d: 2 });
}};
D.ga_hinge = { w: 100, h: 92, v: 3, draw(R, W, H, o) { // watertight-door hinge, lever handle, hasp
  const v = o.v | 0, col = T(o, ['#6f7b78', C.brass, '#8a8f8a'][v]);
  if (v === 0) {
    R.part(po([4, 10, 42, 10, 42, 82, 4, 82, 0, 70, 0, 22], 3), col, { d: 6 }); R.part(po([58, 10, 96, 10, 100, 22, 100, 70, 96, 82, 58, 82], 3), shade(col, -0.08), { d: 6 });
    for (const [x, y] of [[16, 22], [30, 46], [16, 70], [84, 22], [70, 46], [84, 70]]) { R.fill(ci(x, y, 6), '#161d1d'); R.line(ci(x, y, 6), SL, 1, { a: 0.5 }); }
    R.part(rr(41, 3, 18, 86, 6), shade(col, 0.12), { d: 7, hw: 1.5 }); R.line(many(4, (s, i) => s.m(41, 20 + i * 17).l(59, 20 + i * 17)), OUTLINE, 1.6, { a: 0.75 }); R.part(rr(44, 0, 12, 6, 3), C.brass, { d: 2 });
  } else if (v === 1) {
    R.part(rr(8, 4, 28, 84, 12), shade(col, -0.05), { d: 6, hw: 1.5 }); screw(R, 22, 12, 3.4, C.brass); screw(R, 22, 80, 3.4, C.brass); R.fill(ci(22, 63, 4.4).rect(20, 65, 4, 10), INK);
    R.part(P().m(22, 22).c(40, 20, 54, 32, 72, 28).c(82, 26, 90, 28, 97, 38).c(98, 44, 90, 46, 86, 41).c(78, 34, 66, 42, 52, 42).c(40, 42, 34, 40, 22, 42).z(), col, { d: 6, hw: 1.7, ao: 0.5 }); R.part(ci(22, 32, 12), shade(col, 0.1), { d: 5 });
  } else {
    R.part(rr(4, 28, 30, 38, 3), col, { d: 5 }); screw(R, 12, 36, 3.4); screw(R, 12, 58, 3.4); R.part(rr(28, 24, 10, 46, 4), shade(col, 0.12), { d: 4 }); R.part(rr(36, 32, 56, 30, [2, 12, 12, 2]).rr(62, 41, 18, 11, 5, true), col, { d: 5 });
    R.tube(P().m(71, 47).c(71, 28, 71, 20, 78, 20).c(86, 20, 86, 34, 86, 47), SL, 5.4); R.tube(P().m(80, 70).c(84, 78, 96, 74, 92, 64), '#7a6a50', 3); R.part(P(0.5, 74, 76).rr(56, 72, 34, 7, 3), C.wood, { d: 3 }); R.fill(el(48, 56, 6, 3), C.rust, { a: 0.5 });
  }
}};
D.ga_carab = { w: 76, h: 100, v: 2, draw(R, W, H, o) { // carabiner, bow shackle
  const col = T(o, ['#b8532f', '#8a9492'][o.v | 0]);
  if (!(o.v | 0)) { R.tube(P().m(58, 30).c(60, 0, 20, 0, 16, 22).l(12, 74).c(12, 100, 60, 102, 62, 74), col, 11); R.tube(pl(60, 32, 62, 72), SL, 7.5); R.part(P(-0.05, 61, 52).rr(53.5, 38, 15, 26, 3), T2(o, '#33393a'), { d: 5, ao: 0.4 }); R.line(many(5, (s, i) => s.m(54, 42 + i * 4.6).l(68, 42 + i * 4.6)), OUTLINE, 1, { a: 0.55 }); mark(R, '24', 14, 56, 5, C.bone, { rot: -1.5, a: 0.8 }); return; }
  R.tube(P().m(20, 80).c(22, 62, 8, 52, 8, 34).c(8, 0, 68, 0, 68, 34).c(68, 52, 54, 62, 56, 80), col, 12); R.part(ci(20, 82, 12).circ(56, 82, 12), col, { d: 5, hw: 1.5 }); R.part(rr(2, 76, 72, 12, 4), T2(o, '#c08a2c'), { d: 5, ao: 0.4 }); R.part(po(ngon(8, 82, 12, 6)), T2(o, '#c08a2c'), { d: 4 }); mark(R, '3t', 38, 12, 6, INK);
}};
D.ga_turnb = { w: 172, h: 60, rot: [-0.12], draw(R, W, H, o) { // turnbuckle
  const c = T(o, '#9aa39f'); const s = R.part(rr(28, 26, 116, 9, 1), SL, { d: 3 }); R.line(many(24, (q, i) => q.m(44 + i * 4, 26).l(46 + i * 4, 35)), OUTLINE, 0.9, { a: 0.5, clip: s });
  R.part(ci(18, 30, 17).circ(18, 30, 8.6, true), c, { d: 5, hw: 1.5 }); R.tube(P().m(142, 30).l(148, 30).c(150, 8, 170, 14, 168, 32).c(166, 50, 150, 48, 146, 44), c, 8);
  R.part(rr(46, 12, 80, 37, 12).rr(60, 20, 52, 21, 6, true), T2(o, '#5d6b6c'), { d: 5, hw: 1.5 }); R.part(po(ngon(42, 30, 11, 6)), c, { d: 3 }); 
}};
D.ga_caster = { w: 86, h: 100, draw(R, W, H, o) { // swivel caster
  R.part(rr(6, 2, 74, 11, 2).circ(15, 7.5, 2.6, true).circ(71, 7.5, 2.6, true), SL, { d: 3 }); R.part(rr(22, 13, 42, 9, 4), SD, { d: 3 }); R.part(ci(44, 68, 30), T(o, '#2d3331'), { d: 8, hw: 1.5 }); R.part(ci(44, 68, 19), T2(o, '#b8892c'), { d: 5 });
  R.part(po([24, 20, 62, 20, 66, 40, 52, 76, 36, 76, 20, 44], 6), ST, { d: 7, hw: 1.4, ao: 0.4 }); R.part(po(ngon(44, 67, 8, 6)), SL, { d: 3 }); R.part(po([64, 30, 82, 24, 85, 31, 68, 42], 3), '#a8402e', { d: 3 });
}};
D.ga_wirer = { w: 100, h: 92, draw(R, W, H, o) { // coil of wire rope with an eye
  const c = T(o, SL); rope(R, el(50, 50, 44, 36), shade(c, -0.25), 7.5); rope(R, el(49, 48, 37, 29), c, 7.5); rope(R, el(51, 50, 30, 22), shade(c, -0.12), 7.5);
  R.part(rr(41, 6, 12, 26, 2).rr(40, 66, 12, 26, 2), T2(o, '#a8402e'), { d: 4, ao: 0.4 }); rope(R, P().m(70, 66).c(80, 74, 98, 76, 95, 86).c(90, 96, 74, 84, 68, 70), c, 6); R.part(P(0.8, 69, 67).rr(60, 62, 17, 10, 2), SD, { d: 3 });
}};

// ===== machine parts =============================================================================================
D.ga_valve = { w: 104, h: 90, v: 2, draw(R, W, H, o) { // ball valve, solenoid valve
  const v = o.v | 0, b = T(o, v ? C.brass : '#a7a28f');
  R.part(rr(2, 40, 22, 40, 2).rr(80, 40, 22, 40, 2), shade(b, -0.08), { d: 6 }); R.line(many(2, (s, i) => s.m(2 + i * 78, 52).l(24 + i * 78, 52).m(2 + i * 78, 67).l(24 + i * 78, 67)), OUTLINE, 0.9, { a: 0.5 }); R.part(v ? rr(20, 40, 64, 38, 5) : ci(52, 60, 27), b, { d: 9, hw: 1.5 });
  if (!v) { R.part(rr(44, 22, 16, 18, 2), SL, { d: 4 }); R.part(po([38, 14, 62, 10, 98, 4, 103, 10, 98, 17, 64, 24, 40, 26], 4), T2(o, '#a8402e'), { d: 6, ao: 0.4 }); R.part(po(ngon(51, 17, 8, 6)), SL, { d: 3 }); mark(R, o.mark || '1/2', 52, 62, 9, INK, { a: 0.7 }); return; }
  R.tube(P().m(70, 16).c(90, 12, 92, 26, 102, 24), '#23292a', 5); R.part(rr(46, 32, 12, 10, 1), SL); R.part(rr(28, 3, 48, 33, 4), T2(o, '#2f3b44'), { d: 8 }); R.part(rr(34, 10, 28, 18, 1), C.paper, { d: 2 }); mark(R, o.mark || 'bolt', 48, 19, 7, INK); R.fill(po([34, 58, 60, 58, 60, 53, 70, 60, 60, 67, 60, 62, 34, 62]), INK, { a: 0.55 });
}};
D.ga_gatev = { w: 104, h: 104, draw(R, W, H, o) { // flanged gate valve
  const c = T(o, '#3f6470'); R.part(rr(47, 14, 10, 30, 2), SL, { d: 3 }); R.part(el(52, 12, 38, 10).ell(52, 12, 30, 6, true), T2(o, '#a8402e'), { d: 4, hw: 1.5 }); R.tube(pl(23, 12, 81, 12), T2(o, '#a8402e'), 5); R.part(ci(52, 12, 7), SL, { d: 3 });
  R.part(po([36, 38, 68, 38, 74, 62, 30, 62], 4), c, { d: 7 }); R.part(rr(28, 50, 48, 9, 2), shade(c, 0.1), { d: 3 }); R.part(rr(14, 60, 76, 32, 8), c, { d: 9, hw: 1.5 }); R.part(rr(2, 48, 14, 54, 2).rr(88, 48, 14, 54, 2), shade(c, 0.08), { d: 5, hw: 1.4 });
  R.part(rr(0, 53, 4, 8, 1).rr(0, 71, 4, 8, 1).rr(0, 89, 4, 8, 1).rr(100, 53, 4, 8, 1).rr(100, 71, 4, 8, 1).rr(100, 89, 4, 8, 1), SL, { d: 1 }); R.part(ci(34, 54.5, 3).circ(52, 54.5, 3).circ(70, 54.5, 3), SL, { d: 1 }); mark(R, o.mark || '100A', 52, 77, 11, C.bone, { a: 0.85 }); R.fill(el(76, 87, 8, 3), C.rust, { a: 0.5 });
}};
D.ga_safev = { w: 66, h: 124, draw(R, W, H, o) { // spring-loaded safety valve
  const c = T(o, C.brass); R.tube(P().m(33, 12).c(48, 0, 62, 10, 62, 34), SL, 5); R.part(rr(25, 2, 16, 14, 4), '#a8402e', { d: 4 }); R.part(po([20, 14, 46, 14, 50, 22, 16, 22]), c, { d: 3 }); R.part(rr(15, 58, 36, 9, 2).rr(22, 20, 22, 4, 1), c, { d: 3 });
  R.tube(many(5, (s, i) => s.m(20, 27 + i * 7).l(46, 30.4 + i * 7)), '#8fa3a8', 5); R.tube(pl(15, 22, 15, 60).m(51, 22).l(51, 60), SD, 5);
  R.part(rr(46, 74, 18, 26, 2), shade(c, -0.1), { d: 5 }); R.part(po([12, 66, 54, 66, 50, 104, 16, 104], 5), c, { d: 8, hw: 1.5 }); R.part(rr(8, 102, 50, 12, 2), shade(c, -0.05), { d: 4 }); const s = R.part(rr(20, 113, 26, 10, 1), shade(c, -0.15), { d: 3 }); thread(R, 19, 47, 113, 123, 3, s); R.part(rr(22, 78, 20, 14, 1), C.paper, { d: 1 }); word(R, '0.9', 32, 85.4, 10, INK);
}};
D.ga_bearing = { w: 100, h: 100, v: 2, draw(R, W, H, o) { // ball bearing, taper roller bearing
  const c = T(o, SL);
  if (!(o.v | 0)) {
    R.part(ci(50, 50, 47).circ(50, 50, 36, true), c, { d: 8, hw: 1.8 }); R.part(ci(50, 50, 36).circ(50, 50, 27, true), '#2b3232', { d: 3, inset: true }); R.part(many(9, (s, i) => s.circ(50 + 31.4 * cos(i * TAU / 9), 50 + 31.4 * sin(i * TAU / 9), 7.6)), T2(o, '#cfd5d0'), { d: 4, hw: 1.6 });
    R.part(ci(50, 50, 26).circ(50, 50, 16.5, true), c, { d: 6, hw: 1.6 }); glint(R, P().m(12, 34).q(20, 14, 40, 7).q(24, 18, 17, 38).z(), 0.6); return;
  }
  R.part(P().ell(50, 58, 47, 38), shade(c, -0.25), { d: 7, hw: 1.6 }); R.part(P().ell(50, 50, 47, 38).ell(50, 50, 38, 30, true), c, { d: 5, hw: 1.6 }); R.part(P().ell(50, 50, 38, 30), '#2b3232', { d: 4, inset: true });
  R.part(many(12, (s, i) => { const a = i * TAU / 12, x = cos(a), y = sin(a) * 0.79, q = 4.4; s.poly([50 + 24 * x - y * q, 44 + 24 * y + x * q, 50 + 36 * x - y * q * 1.4, 49 + 36 * y + x * q * 1.4, 50 + 36 * x + y * q * 1.4, 49 + 36 * y - x * q * 1.4, 50 + 24 * x + y * q, 44 + 24 * y - x * q]); }), T2(o, '#cfd5d0'), { d: 2.4, hw: 1.2 });
  R.part(P().ell(50, 38, 25, 19.5), c, { d: 5, hw: 1.6 }); R.part(P().ell(50, 38, 16, 12), '#1d2424', { d: 5, inset: true });
}};
D.ga_pillow = { w: 144, h: 92, draw(R, W, H, o) { // bearing in its housing
  const c = T(o, '#3f6470'); R.part(P().m(4, 90).l(4, 72).c(24, 70, 26, 62, 32, 40).c(38, -8, 106, -8, 112, 40).c(118, 62, 120, 70, 140, 72).l(140, 90).z(), c, { d: 10, hw: 1.6 }); R.part(el(18, 74, 9, 4).ell(126, 74, 9, 4), SL, { d: 2 });
  R.part(ci(72, 44, 33), shade(c, -0.25), { d: 5, inset: true }); R.part(ci(72, 44, 30), SL, { d: 6, hw: 1.5 }); R.part(ci(72, 44, 22), '#8a4a2e', { d: 4 }); R.part(ci(72, 44, 17), SL, { d: 5 }); R.fill(ci(72, 44, 11), '#141b1b'); R.part(rr(68, 0, 8, 9, 2), C.brass, { d: 2 }); screw(R, 72, 30, 2.6); mark(R, o.mark || 'P208', 72, 84, 7, C.bone, { a: 0.8 });
}};
D.ga_gaug = { w: 84, h: 100, v: 2, draw(R, W, H, o) { // digital pressure gauge, dial thermometer with its stem
  const v = o.v | 0;
  if (!v) {
    const s = R.part(rr(34, 80, 16, 19, 1), C.brass, { d: 4 }); thread(R, 33, 51, 86, 99, 3.6, s); R.part(rr(28, 72, 28, 12, 2), SL, { d: 4 }); R.part(ci(42, 40, 39), T(o, '#3e6d7b'), { d: 9, hw: 1.6 }); R.part(ci(42, 40, 32), '#23292a', { d: 4 });
    screen(R, 16, 22, 52, 25, LCD); word(R, o.mark || '1.013', 42, 35.4, 21, INK, { w: 46 }); R.part(ci(28, 58, 5).circ(42, 58, 5).circ(56, 58, 5), '#d8d2bf', { d: 2 }); return;
  }
  R.part(rr(38.5, 56, 7, 42, 3), SL, { d: 2 }); R.part(po(ngon(42, 66, 13, 6).map((q, i) => (i % 2 ? 66 + (q - 66) * 0.6 : q))), C.brass, { d: 4 }); R.part(ci(42, 32, 31), T(o, SL), { d: 7, hw: 1.6 }); const d = R.part(ci(42, 32, 25), '#ece5d0', { d: 4, inset: true, hl: 0.5 });
  R.line(P().m(42 + 18 * cos(2.4), 32 + 18 * sin(2.4)).e(42, 32, 18, 18, 2.4, 4.2), '#4f8296', 5, { u: true, cap: 'butt' }); R.line(P().m(42 + 18 * cos(5.4), 32 + 18 * sin(5.4)).e(42, 32, 18, 18, 5.4, 7), C.medred, 5, { u: true, cap: 'butt' });
  R.line(many(11, (s, i) => { const a = 2.4 + i * 0.46; s.m(42 + 20 * cos(a), 32 + 20 * sin(a)).l(42 + 24 * cos(a), 32 + 24 * sin(a)); }), INK, 1); R.fill(P(-0.7, 42, 32).poly([36, 34, 36, 30, 61, 32]), INK); R.part(ci(42, 32, 3.6), RED, { d: 1 }); word(R, '°C', 42, 46, 9, INK); glint(R, P().m(22, 26).q(26, 14, 38, 10).q(28, 18, 26, 30).z(), 0.5, d);
}};
D.ga_rota = { w: 50, h: 124, draw(R, W, H, o) { // variable-area flow meter
  const m = T(o, SL); R.part(rr(16, 0, 18, 12, 1).rr(16, 112, 18, 12, 1), C.brass, { d: 4 }); R.part(rr(4, 10, 42, 15, 3).rr(4, 98, 42, 15, 3), m, { d: 5, hw: 1.4 }); R.part(rr(5, 24, 6, 76, 1).rr(39, 24, 6, 76, 1), SD, { d: 2 });
  const g = R.part(po([18, 24, 32, 24, 30, 100, 20, 100]), '#a9c6c0', { alpha: 0.4, d: 3, hl: 0.9 }); R.fill(po([19, 56, 31, 56, 30, 100, 20, 100]), T2(o, '#6fa9b5'), { a: 0.55, clip: g });
  R.part(po([17, 50, 33, 50, 25, 66], 1), RED, { d: 3 }); R.line(many(13, (s, i) => s.m(33, 30 + i * 5.4).l(i % 3 ? 36 : 39, 30 + i * 5.4)), INK, 1.1); R.line(many(13, (s, i) => s.m(11, 30 + i * 5.4).l(i % 3 ? 14 : 17, 30 + i * 5.4)), C.bone, 1); glint(R, rr(20.6, 28, 2.4, 68, 1.2), 0.6, g); mark(R, o.mark || 'drop', 25, 105.6, 5, INK, { a: 0.7 });
}};
D.ga_gear = { w: 100, h: 100, v: 2, draw(R, W, H, o) { // spur wheel, planetary set
  const c = T(o, ['#7f8885', '#66716f'][o.v | 0]);
  if (!(o.v | 0)) { R.part(po(cog(53, 53, 47, 38, 16)), shade(c, -0.4), { d: 2 }); const b = R.part(po(cog(48, 48, 47, 38, 16)).circ(48, 48, 12, true).rect(44, 32, 8, 5, true), c, { d: 7, hw: 1.6 }); R.line(ci(48, 48, 30).circ(48, 48, 18), OUTLINE, 1.2, { a: 0.4, clip: b }); R.fill(ci(48, 24, 5).circ(69, 60, 5).circ(27, 60, 5), '#151c1c', { a: 0.85 }); R.line(many(16, (s, i) => { const a = (i + 0.32) * TAU / 16; s.m(48 + 41 * cos(a), 48 + 41 * sin(a)).l(48 + 45 * cos(a), 48 + 45 * sin(a)); }), '#8a6a9a', 2, { a: 0.5 }); return; }
  R.part(ci(50, 50, 48), c, { d: 8, hw: 1.6 }); R.part(po(cog(50, 50, 39, 34, 30)), '#1d2424', { d: 4, inset: true }); for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * TAU / 3, x = 50 + 21.5 * cos(a), y = 50 + 21.5 * sin(a); R.part(po(cog(x, y, 14.5, 11, 11)), SL, { d: 4 }); R.part(ci(x, y, 5), C.brass, { d: 2 }); }
  R.part(po(cog(50, 50, 11, 8, 9)), T2(o, C.brass), { d: 3, ao: 0.4 }); R.fill(ci(50, 50, 3.6), INK); R.fill(many(6, (s, i) => s.circ(50 + 43.5 * cos(i * TAU / 6), 50 + 43.5 * sin(i * TAU / 6), 2.4)), INK, { a: 0.8 });
}};
D.ga_piston = { w: 78, h: 100, draw(R, W, H, o) { // piston on its rod
  const c = T(o, '#aeb5b0'), t = () => P(0.2, 38, 30); R.part(t().poly([33, 34, 43, 34, 46, 78, 30, 78]), ST, { d: 4 }); R.part(P().circ(29.6, 81, 17).circ(29.6, 81, 9, true), ST, { d: 5, hw: 1.5 }); R.part(t().rr(16, 74, 9, 13, 2).rr(51, 74, 9, 13, 2), SD, { d: 2 });
  const b = R.part(t().rr(11, 6, 56, 46, [3, 3, 6, 6]), c, { d: 11, hw: 1.6 }); R.fill(t().rect(10, 14, 58, 4).rect(10, 21, 58, 4).rect(10, 28, 58, 3), '#2b3232', { clip: b }); R.part(t().ell(39, 6, 28, 7), shade(c, 0.14), { d: 3 }); R.part(t().circ(39, 41, 8), '#1d2424', { d: 3, inset: true }); R.fill(t().ell(36, 6, 12, 3), '#3b3a35', { a: 0.4 });
}};
D.ga_plug = { w: 42, h: 116, v: 2, rot: [-PI / 4], draw(R, W, H, o) { // spark plug, fuel injector
  if (!(o.v | 0)) {
    R.part(rr(17, 1, 8, 12, 2), SL, { d: 2 }); const p = R.part(po([14, 12, 28, 12, 31, 48, 11, 48], 3), '#ddd6c4', { d: 5 }); R.line(many(4, (s, i) => s.m(11, 18 + i * 6).l(31, 18 + i * 6)), '#8a8370', 1.1, { a: 0.7, clip: p }); R.part(rr(5, 46, 32, 18, 3), T(o, ST), { d: 5 }); R.line(pl(15, 47, 15, 63).m(27, 47).l(27, 63), OUTLINE, 1, { a: 0.5 }); R.part(rr(7, 64, 28, 6, 2), C.copper, { d: 2 });
    const t = R.part(rr(11, 70, 20, 30, 1), T(o, ST), { d: 5 }); thread(R, 10, 32, 71, 99, 4, t); R.part(rr(18, 100, 6, 6, 1), '#ddd6c4', { d: 1 }); R.tube(pl(28, 100, 28, 111, 20, 111), SD, 4); return;
  }
  R.part(rr(24, 10, 17, 17, 2), '#2b3438', { d: 4 }); R.part(rr(12, 1, 14, 16, 3), SL, { d: 4 }); R.part(rr(13, 4, 12, 4, 2), '#a8402e', { d: 1 }); R.part(rr(8, 16, 22, 36, 4), T(o, '#4a7b86'), { d: 7 }); R.part(rr(11, 52, 16, 26, 2), SL, { d: 5 }); R.part(rr(9, 60, 20, 6, 2), '#23292a', { d: 2 });
  R.part(po([13, 78, 25, 78, 23, 102, 15, 102], 2), SD, { d: 3 }); R.part(rr(17, 102, 4, 10, 2), C.brass, { d: 1 }); R.line(many(3, (s, i) => s.m(8, 24 + i * 9).l(30, 24 + i * 9)), OUTLINE, 1, { a: 0.4 });
}};
D.ga_impel = { w: 100, h: 100, draw(R, W, H, o) { // closed pump impeller
  const c = T(o, '#a97c3c'); R.part(ci(50, 50, 48), shade(c, -0.25), { d: 6, hw: 1.6 }); R.part(many(7, (s, i) => { const a = i * TAU / 7, q = (r, t) => [50 + r * cos(a + t), 50 + r * sin(a + t)]; const [x0, y0] = q(17, 0), [cx, cy] = q(36, 0.25), [x1, y1] = q(46, 0.95), [x2, y2] = q(46, 0.78), [dx, dy] = q(34, 0), [x3, y3] = q(17, -0.4); s.m(x0, y0).q(cx, cy, x1, y1).l(x2, y2).q(dx, dy, x3, y3).z(); }), shade(c, 0.12), { d: 3, hw: 1.6, ao: 0.5 });
  R.part(ci(50, 50, 19), c, { d: 6, hw: 1.5 }); R.part(ci(50, 50, 9).rect(47, 38, 6, 5), '#1b2222', { d: 3, inset: true, line: false }); R.line(ci(50, 50, 46), shade(c, 0.4), 1.2, { a: 0.5 });
}};
D.ga_turbo = { w: 112, h: 100, draw(R, W, H, o) { // turbocharger
  const c = T(o, '#8d9490'), h = T2(o, '#7a4a36'); R.part(P().m(52, 14).l(104, 4).l(108, 26).l(78, 36).z(), h, { d: 5 }); R.part(ci(76, 50, 33), h, { d: 9, hw: 1.5 }); R.part(rr(98, 2, 12, 26, 2), shade(h, 0.1), { d: 4 });
  R.part(rr(52, 30, 20, 42, 3), SD, { d: 5 }); R.part(P().m(6, 58).l(6, 92).l(34, 92).l(34, 84).z(), c, { d: 6 }); R.part(rr(1, 88, 38, 11, 2), shade(c, 0.1), { d: 4 }); R.part(ci(42, 52, 39), c, { d: 11, hw: 1.7 }); R.part(ci(42, 52, 27), shade(c, 0.12), { d: 4 }); R.part(ci(42, 52, 22), '#1b2222', { d: 5, inset: true });
  R.part(many(9, (s, i) => { const a = i * TAU / 9, q = (r, t) => [42 + r * cos(a + t), 52 + r * sin(a + t)]; const [a0, b0] = q(6, 0), [a1, b1] = q(21, 0.2), [a2, b2] = q(21, 0.52), [a3, b3] = q(6, 0.5); s.poly([a0, b0, a1, b1, a2, b2, a3, b3]); }), SL, { d: 2, hw: 1.2 }); R.part(ci(42, 52, 7), C.brass, { d: 3 }); screw(R, 16, 29, 3); screw(R, 69, 77, 3); screw(R, 20, 82, 3);
}};
D.ga_sens = { w: 88, h: 96, v: 2, draw(R, W, H, o) { // proximity switch, gas detector
  if (!(o.v | 0)) {
    const t = () => P(0.6, 44, 48); R.tube(t().m(44, 84).c(44, 100, 28, 96, 24, 108), T2(o, '#c08a2c'), 7); const b = R.part(t().rr(33, 4, 22, 72, 2), C.brass, { d: 7 }); R.line(many(15, (s, i) => s.m(32, 14 + i * 4).l(56, 12 + i * 4), t()), OUTLINE, 1, { a: 0.5, clip: b }); R.part(t().rr(32, -8, 24, 15, 4), T(o, '#3e6d7b'), { d: 5 });
    R.part(t().rp([24, 26, 30, 22, 58, 22, 64, 26, 64, 32, 58, 36, 30, 36, 24, 32], 1), SL, { d: 3, ao: 0.4 }); R.part(t().rp([24, 50, 30, 46, 58, 46, 64, 50, 64, 56, 58, 60, 30, 60, 24, 56], 1), SL, { d: 3, ao: 0.4 }); R.part(t().rr(35, 74, 18, 12, 3), '#23292a', { d: 4 }); R.fill(t().circ(44, 70, 2.6), '#ff9a4a'); return;
  }
  R.tube(P().m(26, 10).c(26, -2, 62, -2, 62, 10), SD, 5); const b = R.part(rr(10, 8, 68, 86, 11), T(o, '#c08a2c'), { d: 8 }); R.part(rr(16, 14, 56, 74, 6), '#2b3234', { d: 4 }); R.part(ci(44, 32, 14), SD, { d: 5 }); R.fill(many(7, (s, i) => (i ? s.circ(44 + 8 * cos(i * TAU / 6), 32 + 8 * sin(i * TAU / 6), 2.4) : s.circ(44, 32, 2.4))), '#0f1515');
  screen(R, 21, 51, 46, 18, LCD); word(R, '0.0 %', 44, 60.6, 15, INK, { w: 40 }); R.part(ci(30, 79, 5).circ(44, 79, 5), '#d8d2bf', { d: 2 }); R.part(ci(59, 79, 5.4), '#c2452f', { d: 2 }); R.fill(ci(22, 20, 2.6), '#8fd08a'); glint(R, rr(13, 18, 2, 62, 1), 0.3, b);
}};
D.ga_tc = { w: 172, h: 60, rot: [-0.12], draw(R, W, H, o) { // thermocouple with its head
  R.tube(P().m(18, 12).c(6, -2, -4, 14, 4, 30), '#c08a2c', 5); R.part(rr(50, 25, 118, 8, 4), T(o, SL), { d: 3 }); R.part(rr(60, 17, 20, 24, 2), SD, { d: 5 }); R.line(pl(67, 18, 67, 40).m(74, 18).l(74, 40), OUTLINE, 1, { a: 0.5 }); R.part(rr(44, 20, 18, 18, 1), ST, { d: 4 });
  R.part(rr(8, 10, 40, 40, 9), T2(o, '#7d8a86'), { d: 8, hw: 1.5 }); R.part(rr(4, 5, 48, 13, 5), shade(T2(o, '#7d8a86'), 0.12), { d: 4 }); R.part(rr(15, 26, 24, 14, 1), C.paper, { d: 1 }); mark(R, o.mark || 'K', 27, 33, 7, INK); R.fill(rr(150, 26, 17, 6, 3), '#8a4a2e', { a: 0.55 });
}};
D.ga_ring = { w: 100, h: 88, v: 3, draw(R, W, H, o) { // V belts, O rings, spiral gasket
  const v = o.v | 0;
  if (v === 0) { const c = T(o, '#2f3534'); for (const [dx, k] of [[4, -0.2], [0, 0]]) { const s = P(-0.35, 50, 44).ell(50 + dx, 44 + dx * 1.6, 44, 24); R.tube(s, shade(c, k), 10); R.line(s, '#0b1111', 6, { u: true, cap: 'butt', a: 0.55, dash: [2, 4.4] }); } R.part(P(-0.35, 50, 44).rr(36, 60, 28, 12, 1), T2(o, '#c9a24a'), { d: 2 }); mark(R, 'B52', 57, 63, 5, INK, { rot: -0.35 }); return; }
  if (v === 1) { for (const [x, y, r, w, c] of [[36, 48, 32, 6, T(o, '#2b3030')], [74, 26, 18, 5, '#8a3b2a'], [74, 66, 16, 4, '#3e5a4c'], [34, 46, 17, 4, '#2b3030'], [36, 50, 6, 3, '#8a3b2a'], [92, 48, 6, 3, '#2b3030']]) R.tube(ci(x, y, r), c, w); return; }
  const g = R.part(P().ell(50, 44, 47, 41).ell(50, 44, 25, 21, true), T(o, '#c2a14a'), { d: 5, hw: 1.6 }); R.line(many(5, (s, i) => s.ell(50, 44, 29 + i * 2.6, 25 + i * 2.3)), T2(o, '#4b5553'), 1.4, { a: 0.75, clip: g }); R.line(P().ell(50, 44, 42, 36.4), OUTLINE, 1, { a: 0.4 }); mark(R, '4K', 50, 5.6, 3.6, INK, { a: 0.7 });
}};
D.ga_hyd = { w: 250, h: 66, draw(R, W, H, o) { // hydraulic cylinder
  R.part(rr(146, 25, 74, 15, 2), '#cdd3ce', { d: 5, hw: 1.6 }); R.part(ci(232, 33, 17).circ(232, 33, 8, true), SD, { d: 5 }); R.part(ci(16, 33, 16).circ(16, 33, 7.4, true), SD, { d: 5 }); R.part(rr(44, 2, 13, 14, 2).rr(124, 2, 13, 14, 2), C.brass, { d: 3 });
  const b = R.part(rr(28, 11, 122, 44, 4), T(o, '#b8892c'), { d: 13, hw: 1.5 }); R.part(rr(136, 7, 17, 52, 3).rr(26, 7, 14, 52, 3), shade(T(o, '#b8892c'), -0.2), { d: 5 }); R.fill(many(5, (s, i) => s.poly([52 + i * 8, 55, 57 + i * 8, 55, 67 + i * 8, 40, 62 + i * 8, 40])), INK, { a: 0.6, clip: b }); mark(R, o.mark || '20t', 110, 32, 12, INK, { a: 0.8 }); glint(R, rr(44, 16, 88, 3, 1.5), 0.35, b);
}};
D.ga_pend = { w: 60, h: 130, draw(R, W, H, o) { // crane control pendant
  R.tube(P().m(30, 26).c(30, 14, 33, 12, 30, 5), '#23292a', 9); R.line(many(4, (s, i) => s.m(25, 8 + i * 4).l(36, 8 + i * 4)), SD, 1.2); R.part(po([20, 20, 40, 20, 56, 32, 56, 118, 48, 128, 12, 128, 4, 118, 4, 32], 6), T(o, '#c08a2c'), { d: 9, hw: 1.5 });
  R.part(ci(30, 40, 10), '#c2452f', { d: 5, ao: 0.4 }); R.part(ci(18, 66, 9).circ(42, 66, 9).circ(18, 90, 9).circ(42, 90, 9), '#23292a', { d: 4, ao: 0.4 }); R.fill(po([18, 61, 23, 69, 13, 69]).poly([42, 71, 47, 63, 37, 63]).poly([13, 90, 21, 85, 21, 95]).poly([47, 90, 39, 85, 39, 95]), C.bone); R.part(rr(16, 106, 28, 13, 1), C.paper, { d: 1 }); mark(R, o.mark || '3号', 30, 113, 6, INK);
}};
D.ga_pump = { w: 124, h: 100, draw(R, W, H, o) { // gear pump, cover off
  const c = T(o, '#4b6a5c'); R.part(rr(14, 86, 92, 12, 2), shade(c, -0.2), { d: 3 }); R.part(rr(98, 38, 24, 11, 2), SL, { d: 4 }); R.part(rr(0, 40, 14, 28, 2), shade(c, 0.1), { d: 4 }); R.part(rr(12, 6, 88, 84, 14), c, { d: 9, hw: 1.6 }); for (const [x, y] of [[21, 15], [91, 15], [21, 81], [91, 81]]) screw(R, x, y, 4.2);
  R.part(P().m(30, 34).e(56, 34, 26, 24, PI, TAU).l(82, 62).e(56, 62, 26, 24, 0, PI).z(), '#1b2222', { d: 5, inset: true }); R.part(po(cog(56, 33, 21, 14.5, 10)), C.brass, { d: 4, hw: 1.4 }); R.part(P(0.3, 56, 65).poly(cog(56, 65, 21, 14.5, 10)), SL, { d: 4, hw: 1.4 }); R.part(ci(56, 33, 6).circ(56, 65, 6), SD, { d: 2 });
}};
D.ga_fan = { w: 96, h: 96, draw(R, W, H, o) { // cooling fan
  R.tube(P().m(84, 88).c(92, 98, 98, 90, 97, 80), RED, 3); const c = T(o, '#2d3433'); R.part(rr(2, 2, 92, 92, 8).circ(48, 48, 41, true).circ(10, 10, 3.6, true).circ(86, 10, 3.6, true).circ(10, 86, 3.6, true).circ(86, 86, 3.6, true), c, { d: 5, hw: 1.4 });
  R.part(many(7, (s, i) => { const a = i * TAU / 7, q = (r, t) => [48 + r * cos(a + t), 48 + r * sin(a + t)]; const [x0, y0] = q(12, 0), [cx, cy] = q(32, -0.15), [x1, y1] = q(39, 0.35), [x2, y2] = q(39, 0.95), [dx, dy] = q(26, 0.75), [x3, y3] = q(12, 0.8); s.m(x0, y0).q(cx, cy, x1, y1).l(x2, y2).q(dx, dy, x3, y3).z(); }), T2(o, '#59676a'), { d: 4, hw: 1.3 }); R.part(ci(48, 48, 16), c, { d: 5, hw: 1.3 }); R.part(ci(48, 48, 11), C.paper, { d: 2 }); mark(R, o.mark || '24V', 48, 48, 7, INK);
}};
D.ga_plc = { w: 154, h: 86, draw(R, W, H, o) { // rack controller
  R.part(rr(0, 34, 154, 18, 2), SL, { d: 4 }); const c = T(o, '#4b5a60');
  [[4, 44, 0], [50, 32, 1], [84, 32, 1], [118, 32, 2]].forEach(([x, w, k], i) => { R.part(rr(x, 4, w, 78, 3), i ? c : shade(c, -0.25), { d: 5 }); if (k) { R.fill(many(12, (s, j) => s.rect(x + 5 + (j % 2) * 7, 12 + (j >> 1) * 5, 4, 3)), k === 2 ? '#e8a04a' : '#8fd08a'); R.part(rr(x + 4, 46, w - 8, 30, 1), '#22292a', { d: 2 }); R.fill(many(12, (s, j) => s.circ(x + 9 + (j % 3) * 7, 51 + ((j / 3) | 0) * 6.6, 2)), C.brass); } });
  screen(R, 9, 10, 34, 22, '#16323a'); word(R, 'RUN', 26, 21.4, 14, '#8fe0a8', { w: 28 }); R.part(ci(18, 46, 6), SL, { d: 2 }); R.part(rr(30, 41, 11, 9, 2), '#c2452f', { d: 2 }); R.part(rr(9, 58, 34, 16, 1), C.paper, { d: 1 }); mark(R, o.mark || 'flame', 26, 66, 7, INK, { a: 0.8 });
}};
D.ga_blade = { w: 62, h: 104, draw(R, W, H, o) { // turbine blade
  const c = T(o, '#b0a898'); const b = R.part(P().m(20, 66).c(10, 44, 16, 18, 30, 2).c(42, 4, 52, 10, 56, 18).c(44, 34, 42, 50, 50, 66).z(), c, { d: 11, hw: 2 }); R.fill(many(7, (s, i) => s.ell(23 + i * 0.6, 58 - i * 7, 1.5, 1.5)), INK, { a: 0.85 }); R.fill(many(6, (s, i) => s.ell(33 + i, 56 - i * 7, 1.3, 1.3)), INK, { a: 0.7 });
  R.part(po([8, 64, 56, 64, 60, 72, 4, 72], 1), shade(c, 0.1), { d: 3 }); R.part(po([14, 72, 50, 72, 45, 78, 50, 83, 43, 88, 46, 94, 38, 102, 26, 102, 18, 94, 21, 88, 14, 83, 19, 78], 2), shade(c, -0.12), { d: 6, hw: 1.5 }); glint(R, P().m(24, 60).c(17, 40, 24, 20, 34, 8).c(28, 24, 25, 40, 29, 60).z(), 0.3, b); R.fill(P().m(44, 10).l(56, 18).c(50, 26, 47, 34, 46, 42).z(), '#8a6a9a', { a: 0.3, clip: b });
}};

// ===== chemicals =================================================================================================
D.ga_pail = { w: 88, h: 96, v: 2, draw(R, W, H, o) { // paint tin with a run of paint, open tin with a brush
  const v = o.v | 0, c = T(o, '#8e3f2f'); R.tube(P().m(8, 34).c(0, 78, 88, 78, 80, 34), SD, 3.4);
  const b = cyl(R, 44, 24, 37, 58, 10, '#aeb5b0', null); R.fill(band(44, 36, 38, 40, 10), T2(o, C.paper), { clip: b }); R.fill(band(44, 36, 38, 5, 10), c, { clip: b }); mark(R, o.mark, 44, 67, 13, c);
  R.part(el(44, 24, 37, 10), SL, { d: 3 });
  if (!v) { R.part(el(44, 23, 29, 7), shade(c, 0.05), { d: 3 }); R.fill(P().m(58, 30).c(62, 34, 66, 32, 70, 30).l(70, 48).c(70, 54, 65, 54, 65, 48).l(64, 42).c(62, 40, 60, 44, 60, 50).c(60, 56, 56, 54, 56, 48).z(), c, { clip: b }); return; }
  R.part(el(44, 25, 31, 7.4), c, { d: 3, inset: true }); R.part(P(0.5, 60, 14).rr(56, -14, 8, 22, 3), C.wood, { d: 3 }); R.part(P(0.5, 60, 14).rr(51, 6, 18, 8, 1), SL, { d: 2 }); R.part(P(0.5, 60, 14).rr(51, 14, 18, 14, 2), shade(c, -0.15), { d: 3 });
}};
D.ga_tinr = { w: 72, h: 100, draw(R, W, H, o) { // oblong solvent can
  R.tube(P().m(18, 16).l(20, 6).l(44, 6).l(46, 16), SD, 4.4); R.part(rr(49, 4, 14, 12, 2), T2(o, '#a8402e'), { d: 4 }); const b = R.part(rr(5, 14, 62, 83, 4), T(o, '#4f7f8c'), { d: 9 }); R.part(rr(3, 13, 66, 5, 2).rr(3, 93, 66, 5, 2), SL, { d: 2 });
  R.fill(P().poly([5, 60, 67, 36, 67, 46, 5, 70]), C.bone, { a: 0.75, clip: b }); R.part(P(PI / 4, 36, 40).rr(24, 28, 24, 24, 1), C.paper, { d: 2 }); mark(R, o.mark || 'flame', 36, 40, 8.5, '#b5402c'); R.fill(rr(12, 76, 40, 3).rr(12, 82, 30, 3), C.bone, { a: 0.7 }); glint(R, rr(9, 22, 3, 66, 1.5), 0.3, b);
}};
D.ga_spray = { w: 46, h: 100, v: 2, draw(R, W, H, o) { // spray can with a cap, with a straw
  const v = o.v | 0, c = T(o, '#3e6d7b'); if (v) { R.tube(pl(25, 9, 45, 3), '#c2452f', 2.4); R.part(po([16, 6, 26, 4, 29, 15, 15, 15], 2), '#c2452f', { d: 3 }); } else R.part(po([10, 4, 36, 4, 38, 24, 8, 24], 4), T2(o, '#d8d2bf'), { d: 6 });
  R.part(P().m(7, 30).c(8, 18, 16, 14, 23, 14).c(30, 14, 38, 18, 39, 30).z(), SL, { d: 4 }); if (!v) R.part(rr(8, 14, 30, 11, 2), T2(o, '#d8d2bf'), { d: 4 });
  const b = R.part(rr(5, 27, 36, 70, 3), c, { d: 10 }); R.part(rr(4, 26, 38, 4, 2).rr(4, 94, 38, 4, 2), SL, { d: 1.6 }); R.fill(P().rect(5, 42, 36, 30), v ? T2(o, '#d8b23e') : C.paper, { clip: b }); mark(R, o.mark || 'drop', 23, 57, 10, v ? INK : c, { clip: b }); R.fill(rr(10, 78, 24, 2.4).rr(10, 83, 18, 2.4), C.bone, { a: 0.7 }); glint(R, rr(9, 31, 3.4, 60, 1.7), 0.4, b);
}};
D.ga_jug = { w: 80, h: 100, v: 2, draw(R, W, H, o) { // handled jug, water-type can with a spout
  const v = o.v | 0;
  if (!v) {
    const c = T(o, '#d6d2c2'), b = R.part(P().m(18, 14).l(34, 14).c(42, 14, 76, 22, 76, 44).l(76, 90).c(76, 96, 72, 98, 68, 98).l(12, 98).c(8, 98, 4, 96, 4, 90).l(4, 40).c(4, 28, 14, 26, 18, 14).z().rp([46, 30, 62, 38, 64, 62, 54, 62, 48, 44], 5, true), c, { d: 9, hw: 1.5 });
    R.part(rr(15, 2, 22, 14, 3), T2(o, '#a8402e'), { d: 5 }); R.line(many(4, (s, i) => s.m(20 + i * 4, 3).l(20 + i * 4, 15)), OUTLINE, 0.9, { a: 0.5 }); R.part(rr(10, 54, 38, 34, 2), C.paper, { d: 2 }); R.fill(P().rect(10, 58, 38, 18), T2(o, '#a8402e'), { clip: b }); mark(R, o.mark || 'drop', 29, 67, 7, C.bone); R.fill(rr(14, 80, 28, 2.4), INK, { a: 0.6 }); return;
  }
  const c = T(o, '#b0432f'), b = R.part(po([6, 26, 16, 14, 74, 14, 77, 22, 77, 90, 70, 98, 10, 98, 3, 90, 3, 34], 5).rr(34, 20, 32, 9, 4, true), c, { d: 9, hw: 1.5 });
  R.part(P(-0.6, 14, 14).rr(6, 5, 17, 13, 3), T2(o, '#2d3331'), { d: 4 }); R.line(rr(11, 40, 58, 50, 4), shade(c, 0.35), 1, { a: 0.5, clip: b }); R.line(pl(14, 42, 66, 88).m(66, 42).l(14, 88), shade(c, -0.3), 2.4, { a: 0.6 }); R.part(rr(24, 52, 32, 24, 2), C.paper, { d: 2, ao: 0.4 }); mark(R, o.mark || 'flame', 40, 64, 9, c);
}};
D.ga_drum = { w: 78, h: 100, v: 2, draw(R, W, H, o) { // steel drum, fibre drum with a clamp ring
  const v = o.v | 0, c = T(o, v ? '#a8865a' : '#3e5d6b'); const b = cyl(R, 39, 14, 36, 72, 10, c, shade(c, v ? -0.2 : 0.1)); if (v) { R.part(band(39, 13, 37, 5, 10), SL, { d: 2 }); R.part(rr(56, 18, 14, 9, 2), SD, { d: 2 }); R.part(band(39, 84, 37, 4, 10), SL, { d: 2 }); }
  else { R.part(band(39, 38, 37, 4, 10), shade(c, 0.1), { d: 2 }); R.part(band(39, 62, 37, 4, 10), shade(c, 0.1), { d: 2 }); R.part(el(22, 14, 6, 2.4), SL, { d: 1 }); R.part(el(58, 15, 3.6, 1.6), SL, { d: 1 }); R.line(el(39, 14, 33, 8.4), OUTLINE, 1, { a: 0.4 }); }
  R.part(rr(18, 46, 42, v ? 34 : 26, 1), T2(o, C.paper), { d: 2 }); mark(R, o.mark || 'drop', 39, v ? 60 : 59, v ? 11 : 10, v ? INK : c); if (v) R.fill(rr(24, 73, 30, 2.6), INK, { a: 0.6 }); glint(R, rr(7, 28, 4, 58, 2), 0.3, b); if (!v) R.fill(el(66, 88, 9, 4), C.rust, { a: 0.5, clip: b });
}};
D.ga_reag = { w: 62, h: 100, v: 4, draw(R, W, H, o) { // brown bottle, wide jar with powder, stoppered flask, dropper bottle
  const v = o.v | 0;
  if (v === 1) {
    const b = R.part(rr(4, 24, 54, 74, 9), '#b9ccc6', { alpha: 0.42, d: 5, hl: 0.9 }); R.part(P().m(7, 54).c(18, 46, 36, 58, 55, 50).l(55, 88).c(55, 94, 52, 95, 48, 95).l(14, 95).c(10, 95, 7, 94, 7, 88).z(), T(o, '#7fae5a'), { d: 6, line: false }); R.part(rr(6, 5, 50, 20, 4), T2(o, '#2d3331'), { d: 6 }); R.line(many(9, (s, i) => s.m(11 + i * 5, 7).l(11 + i * 5, 24)), OUTLINE, 0.9, { a: 0.5 });
    R.part(rr(12, 62, 38, 24, 1), C.paper, { d: 2 }); mark(R, o.mark || 'x', 31, 71, 7, INK); R.fill(rr(18, 80, 26, 2.4), INK, { a: 0.6 }); glint(R, rr(8, 32, 3.4, 56, 1.7), 0.6, b); return;
  }
  if (v === 3) {
    R.part(rr(24, 0, 14, 20, 7), '#2d3331', { d: 4 }); R.part(rr(18, 18, 26, 13, 2), T2(o, '#2d3331'), { d: 4 }); const b = R.part(rr(9, 32, 44, 65, 9), T(o, '#4f7f8c'), { d: 8 }); R.part(rr(23, 30, 16, 5, 1), T(o, '#4f7f8c')); R.part(rr(9, 50, 44, 32), C.paper, { d: 5, line: false }); R.fill(P().rect(9, 50, 11, 32), '#c2452f', { clip: b }); R.fill(P().rect(20, 50, 11, 32), '#d8b23e', { clip: b }); R.fill(P().rect(31, 50, 11, 32), '#6f9a4a', { clip: b }); R.fill(P().rect(42, 50, 11, 32), '#4a5a96', { clip: b }); word(R, 'pH', 31, 74, 13, INK); R.fill(P().rect(9, 82, 44, 2), INK, { a: 0.5, clip: b }); glint(R, rr(13, 36, 3, 56, 1.5), 0.4, b); return;
  }
  const am = T(o, v ? '#d9b45a' : '#8a4f22');
  if (v === 0) R.part(rr(20, 1, 22, 17, 3), T2(o, '#23292a'), { d: 5 }); else { R.part(P().ell(31, 8, 11, 7), '#c6d6d0', { d: 4, hw: 1.4 }); R.part(rr(25, 13, 12, 12, 1), '#a9bdb7', { d: 3 }); }
  const sh = () => P().m(23, 18).l(39, 18).l(39, 28).c(40, 36, 57, 36, 57, 50).l(57, 90).c(57, 95, 54, 98, 50, 98).l(12, 98).c(8, 98, 5, 95, 5, 90).l(5, 50).c(5, 36, 22, 36, 23, 28).z();
  if (v) R.part(P().m(7, 52).l(55, 52).l(55, 90).c(55, 94, 52, 96, 49, 96).l(13, 96).c(10, 96, 7, 94, 7, 90).z(), am, { d: 6, line: false }); const b = R.part(sh(), v ? '#b9ccc6' : am, v ? { alpha: 0.35, d: 4, hl: 0.9 } : { d: 9 });
  R.part(rr(10, 56, 42, 28, 1), C.paper, { d: 2 }); R.fill(P().rect(10, 59, 42, 13), T2(o, v ? '#3e6d7b' : '#23292a')); mark(R, o.mark || 'moon', 31, 65.6, 6, C.bone); R.fill(rr(15, 76, 32, 2).rr(15, 80, 22, 2), INK, { a: 0.55 }); glint(R, P().m(10, 50).c(10, 42, 18, 40, 22, 38).c(16, 44, 14, 48, 14, 88).l(10, 88).z(), 0.4, b);
}};
D.ga_gasc = { w: 76, h: 92, v: 2, draw(R, W, H, o) { // flat stove cartridge, slim cassette
  const c = T(o, '#3e6d7b');
  if (!(o.v | 0)) { R.part(rr(30, 2, 16, 12, 2), SL, { d: 4 }); R.part(P().m(4, 46).c(6, 22, 24, 12, 38, 12).c(52, 12, 70, 22, 72, 46).z(), shade(c, 0.1), { d: 7, hw: 1.5 }); const b = R.part(P().m(4, 44).l(72, 44).l(72, 78).c(72, 92, 4, 92, 4, 78).z(), c, { d: 9 }); R.fill(P().rect(4, 47, 68, 22), T2(o, C.bone), { clip: b }); mark(R, o.mark || 'mount', 38, 58, 10, c); R.line(pl(4, 45, 72, 45), OUTLINE, 1, { a: 0.6 }); R.fill(rr(12, 74, 34, 3), C.bone, { a: 0.7 }); return; }
  R.part(rr(32, 1, 12, 9, 2), SL, { d: 3 }); R.part(P().m(18, 20).c(18, 8, 58, 8, 58, 20).z(), SL, { d: 3 }); R.part(po([58, 14, 66, 14, 66, 22, 58, 22]), SD); const b = R.part(rr(16, 18, 44, 72, 4), c, { d: 11 }); R.part(rr(14, 17, 48, 5, 2), SL, { d: 2 }); R.fill(po([16, 74, 60, 40, 60, 60, 16, 90]), T2(o, '#d8b23e'), { clip: b }); mark(R, o.mark || 'flame', 38, 40, 11, C.bone); glint(R, rr(21, 24, 4, 60, 2), 0.35, b);
}};
D.ga_cyl = { w: 52, h: 132, v: 2, draw(R, W, H, o) { // gas cylinder with a guard, with a pressure regulator
  const v = o.v | 0, c = T(o, '#6b7573'); const b = R.part(P().m(6, 52).c(6, 34, 18, 32, 20, 26).l(32, 26).c(34, 32, 46, 34, 46, 52).l(46, 122).c(46, 132, 6, 132, 6, 122).z(), c, { d: 12, hw: 1.6 }); R.fill(P().rect(4, 24, 44, 24), T2(o, '#4f8a5a'), { clip: b });
  R.part(rr(19, 14, 14, 14, 2), C.brass, { d: 4 }); if (!v) { R.part(po([12, 4, 40, 4, 42, 26, 36, 26, 34, 12, 18, 12, 16, 26, 10, 26], 3), SD, { d: 4 }); R.part(rr(20, 7, 12, 8, 2), '#a8402e', { d: 2 }); }
  else { R.part(rr(32, 16, 12, 8, 1), C.brass, { d: 2 }); R.part(rr(20, 5, 12, 10, 3), '#23292a', { d: 3 }); R.part(ci(12, 16, 11), C.brass, { d: 4 }); R.part(ci(12, 16, 7.6), C.bone, { d: 1 }); R.line(pl(12, 16, 16, 11), RED, 1.4); R.part(rr(42, 14, 7, 12, 2), C.brass, { d: 2 }); }
  R.part(rr(12, 66, 28, 30, 2), C.paper, { d: 3 }); mark(R, o.mark || 'Ar', 26, 78, 10, INK); R.fill(rr(16, 89, 20, 2.4), INK, { a: 0.6 }); glint(R, rr(11, 54, 4, 66, 2), 0.4, b);
}};
D.ga_tubeg = { w: 140, h: 54, v: 3, rot: [-PI / 4], draw(R, W, H, o) { // squeeze tube, grease cartridge, twin syringe
  const v = o.v | 0, c = T(o, ['#a8402e', '#b8892c', '#d8d2bf'][v]);
  if (v === 0) { const b = R.part(po([4, 3, 12, 3, 104, 10, 112, 18, 112, 36, 104, 44, 12, 51, 4, 51], 3), c, { d: 9, hw: 1.5 }); R.line(pl(12, 4, 12, 50).m(8, 4).l(8, 50), OUTLINE, 1, { a: 0.45 }); R.part(rr(111, 20, 6, 14, 1), SL); R.part(po([116, 16, 136, 21, 136, 33, 116, 38], 2), T2(o, '#2d3331'), { d: 4 }); R.fill(po([34, 4, 84, 7, 84, 47, 34, 50]), C.paper, { clip: b }); mark(R, o.mark || 'gear', 59, 27, 13, c); return; }
  if (v === 1) { R.part(rr(126, 20, 13, 14, 2), '#2d3331', { d: 3 }); const b = R.part(rr(8, 5, 116, 44, 4), c, { d: 11, hw: 1.5 }); R.part(rr(3, 4, 10, 46, 3).rr(118, 6, 9, 42, 3), SL, { d: 4 }); R.fill(P().rect(34, 5, 58, 44), T2(o, '#2d3331'), { clip: b }); mark(R, o.mark || 'drop', 63, 27, 13, c); glint(R, rr(16, 10, 100, 3.4, 1.7), 0.35, b); return; }
  R.part(rr(2, 6, 7, 42, 2), '#23292a', { d: 2 }); R.part(rr(8, 14, 36, 8, 1).rr(8, 32, 36, 8, 1), '#59605e', { d: 2 }); R.part(rr(40, 2, 6, 50, 2), c, { d: 2 }); R.part(rr(44, 7, 66, 18, 3), T2(o, '#c08a2c'), { d: 6 }); R.part(rr(44, 29, 66, 18, 3), '#7f9aa0', { d: 6 }); R.part(po([110, 14, 122, 21, 122, 33, 110, 40], 2), c, { d: 3 }); R.part(rr(121, 23, 16, 8, 2), c, { d: 2 }); word(R, 'A', 78, 17, 13, INK); word(R, 'B', 78, 39, 13, INK);
}};
D.ga_oiler = { w: 112, h: 88, draw(R, W, H, o) { // oil can with a long spout
  const c = T(o, '#3e6d7b'); R.tube(P().m(58, 44).c(74, 18, 88, 18, 106, 5), C.brass, 5); R.tube(P().m(8, 60).c(-4, 30, 24, 22, 36, 34), c, 6.4); R.part(po([32, 20, 48, 20, 54, 44, 24, 44], 3), shade(c, 0.1), { d: 5 }); R.part(rr(31, 8, 18, 14, 4), C.brass, { d: 4 });
  R.part(P().m(6, 74).c(8, 48, 24, 40, 42, 40).c(60, 40, 76, 48, 78, 74).z(), c, { d: 10, hw: 1.6 }); R.part(rr(3, 72, 78, 13, 5), shade(c, -0.12), { d: 4 }); mark(R, o.mark || 'drop', 42, 60, 9, C.bone, { a: 0.85 }); R.fill(P().m(106, 9).c(110, 15, 111, 21, 106, 21).c(101, 21, 102, 15, 106, 9).z(), '#c08a2c');
}};
D.ga_canis = { w: 62, h: 124, draw(R, W, H, o) { // shielded canister with a sight glass
  const f = T2(o, C.fog); R.glow(31, 66, 44, f, 0.4); R.tube(P().m(16, 20).l(16, 7).l(46, 7).l(46, 20), SD, 5); R.part(rr(24, 10, 14, 12, 2), C.brass, { d: 3 }); const b = R.part(rr(5, 18, 52, 100, 13), T(o, '#4b6a70'), { d: 12, hw: 1.6 }); R.part(rr(2, 28, 58, 8, 3).rr(2, 98, 58, 8, 3), SL, { d: 3 });
  R.part(rr(18, 44, 26, 44, 13), '#1b2222', { d: 4 }); const g = R.part(rr(22, 48, 18, 36, 9), f, { d: 4, hw: 1.3 }); R.fill(P().m(22, 62).q(27, 58, 31, 62).q(36, 66, 40, 61).l(40, 48).l(22, 48).z(), '#223c3a', { a: 0.55, clip: g }); glint(R, rr(24.6, 52, 2.6, 26, 1.3), 0.7, g); mark(R, o.mark || 'warn', 12.5, 67, 5, '#d8b23e', { clip: b }); R.part(rr(26, 117, 10, 7, 1), C.brass, { d: 2 });
}};

// ===== building material ==========================================================================================
D.ga_sack = { w: 84, h: 100, draw(R, W, H, o) { // sewn paper sack
  const c = T(o, '#b9a67e'), b = R.part(P().m(8, 8).l(76, 8).c(80, 26, 82, 60, 78, 92).c(66, 98, 18, 98, 6, 92).c(2, 60, 4, 26, 8, 8).z(), c, { d: 10, hw: 1.5 }); R.part(po([6, 3, 78, 3, 78, 13, 6, 13], 2), shade(c, 0.15), { d: 3 }); R.line(pl(8, 8, 76, 8), '#a8402e', 1.6, { dash: [4, 3] });
  R.fill(P().m(0, 34).l(84, 30).l(84, 66).l(0, 66).z(), T2(o, '#4f7f8c'), { clip: b }); mark(R, o.mark || 'tower', 42, 49, 14, C.bone, { clip: b }); R.fill(rr(20, 74, 44, 3.4).rr(26, 81, 32, 3.4), INK, { a: 0.6 }); R.line(P().m(14, 18).c(18, 24, 14, 28, 18, 32).m(70, 70).c(66, 78, 72, 82, 68, 90), shade(c, -0.4), 1.2, { a: 0.6 });
}};
D.ga_bagl = { w: 130, h: 84, draw(R, W, H, o) { // opened bag with powder running out and a scoop
  const c = T(o, '#8f8a70'), f = T2(o, '#d8c9a8'); R.part(P().m(66, 74).c(72, 44, 92, 34, 104, 52).c(112, 60, 124, 72, 127, 80).l(56, 80).z(), f, { d: 6, hw: 1.4 });
  const b = R.part(P().m(4, 74).c(0, 50, 4, 26, 16, 16).c(36, 6, 66, 8, 84, 14).c(76, 26, 72, 58, 82, 78).c(54, 84, 20, 84, 4, 74).z(), c, { d: 9, hw: 1.5 }); R.part(P().ell(82, 46, 8, 32, false, 0.06), shade(c, -0.4), { d: 3, inset: true }); R.fill(P().ell(84, 58, 6, 19, false, 0.06), f); R.part(rr(20, 30, 42, 34, 2), C.paper, { d: 2 }); mark(R, o.mark || 'wave', 41, 47, 12, '#4f7f8c');
  R.part(P(-0.5, 104, 48).rr(92, 42, 24, 14, [2, 7, 7, 2]), SL, { d: 4, ao: 0.4 }); R.tube(P(-0.5, 104, 48).m(115, 49).l(128, 49), C.wood, 5); R.line(P().m(20, 20).c(28, 26, 22, 30, 30, 34), shade(c, -0.4), 1.2, { a: 0.6, clip: b });
}};
D.ga_roll = { w: 100, h: 92, v: 3, draw(R, W, H, o) { // glass wool, roofing sheet, lead sheet
  const v = o.v | 0, c = T(o, ['#cdb35a', '#33393a', '#7c858a'][v]);
  if (v === 0) {
    const b = R.part(P().m(28, 6).l(80, 6).c(104, 10, 104, 84, 80, 88).l(28, 88).z(), c, { d: 10, hw: 1.5, tex: (ctx, Q, p, s) => { ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.45; ctx.lineWidth = Q.u; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = 30 + hash(i) * 62, y = 8 + hash(i + 50) * 76; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y - 4 + hash(i + 9) * 8, x + 9, y + 1); } ctx.stroke(); } });
    R.fill(P().rect(52, 4, 9, 88).rect(78, 4, 9, 88), T2(o, '#a8402e'), { clip: b, a: 0.85 }); R.part(el(28, 47, 25, 41), shade(c, 0.12), { d: 6 }); const s = P().m(28, 47); for (let i = 1; i < 50; i++) { const a = i * 0.45, r = i / 50; s.l(28 + 21 * r * cos(a), 47 + 36 * r * sin(a)); } R.line(s, shade(c, -0.45), 2); return;
  }
  if (v === 1) { const b = cyl(R, 42, 16, 26, 64, 9, c, shade(c, 0.2)); R.line(el(42, 16, 17, 5.6).ell(42, 16, 10, 3.2), INK, 1.4); R.fill(el(42, 16, 5, 1.8), '#0c1111'); R.part(po([66, 20, 96, 28, 96, 90, 66, 82], 1), shade(c, 0.1), { d: 3 }); R.part(band(42, 40, 26.6, 13, 9), T2(o, '#b8892c'), { d: 2 }); mark(R, o.mark || 'drop', 42, 55, 7, INK); R.fill(many(6, (q, i) => q.circ(72 + (i % 3) * 9, 38 + i * 7, 1)), SL, { a: 0.6 }); glint(R, rr(20, 24, 3.6, 54, 1.8), 0.3, b); return; }
  R.part(po([30, 56, 94, 46, 98, 78, 36, 90], 2), shade(c, 0.1), { d: 4, hw: 1.5 }); R.part(P().m(20, 14).l(80, 4).c(96, 6, 98, 44, 88, 50).l(28, 62).z(), c, { d: 12, hw: 1.6 }); R.part(P().ell(22, 38, 16, 24, false, -0.12), shade(c, 0.12), { d: 5, hw: 1.5 }); R.line(P().ell(22, 38, 11, 17, false, -0.12).ell(22, 38, 6, 10, false, -0.12), INK, 1.4, { a: 0.7 }); mark(R, o.mark || 'rad', 60, 30, 11, '#e0b45a', { rot: -0.15, a: 0.9 }); R.line(pl(44, 84, 92, 74), '#c9d2d2', 1.4, { a: 0.6 });
}};
D.ga_pane = { w: 100, h: 100, v: 2, draw(R, W, H, o) { // chequered plate, wired glass
  if (!(o.v | 0)) { const c = T(o, '#7d8784'); R.part(po([14, 8, 96, 4, 96, 88, 14, 92], 2), shade(c, -0.25), { d: 4 }); const b = R.part(po([5, 12, 88, 8, 88, 92, 5, 96], 2), c, { d: 5, hw: 1.6 }); const even = P(), odd = P(); for (let i = 0; i < 36; i++) { const x = 13.5 + (i % 6) * 13.2, y = 19 + ((i / 6) | 0) * 13.6, k = ((i % 6) + ((i / 6) | 0)) % 2; (k ? odd : even).ell(x, y, 5.8, 2, false, k ? 0.8 : -0.8); } R.part(even, shade(c, 0.25), { d: 1.4, hw: 1 }); R.part(odd, shade(c, 0.25), { d: 1.4, hw: 1 }); R.fill(el(74, 86, 12, 5).ell(12, 60, 5, 10), C.rust, { a: 0.5, clip: b }); return; }
  R.part(rr(4, 88, 92, 10, 2), C.wood, { d: 3 }); const g = R.part(po([12, 6, 90, 6, 90, 90, 12, 90], 1), T(o, '#8fb3ae'), { d: 5, hw: 2 }); R.line(many(9, (s, i) => s.m(12 + i * 13 - 40, 90).l(12 + i * 13 + 44, 6).m(12 + i * 13 - 40, 6).l(12 + i * 13 + 44, 90)), '#3a4a48', 1, { a: 0.7, clip: g }); glint(R, po([12, 60, 60, 6, 78, 6, 12, 80]), 0.28, g); R.part(po([9, 3, 24, 3, 24, 8, 14, 8, 14, 18, 9, 18]).poly([93, 3, 78, 3, 78, 8, 88, 8, 88, 18, 93, 18]), C.kraft, { d: 2 });
}};
D.ga_slab = { w: 150, h: 78, v: 5, draw(R, W, H, o) { // plywood, corrugated sheet, laminated glass, vacuum panel, carbon plate
  const v = o.v | 0, c = T(o, ['#b98f5a', '#7f9a96', '#9cc3b8', '#c3c8c4', '#2c3336'][v]);
  if (v === 0) { [54, 40, 26].forEach((y, k) => { R.part(po([4, y, 40, y - 24, 146, y - 24, 112, y]), shade(c, k * 0.06), { d: 3 }); R.part(po([112, y, 146, y - 24, 146, y - 14, 112, y + 11]), shade(c, -0.3), { d: 1 }); R.part(rr(4, y, 108, 11, 0), shade(c, -0.08), { d: 1 }); R.line(pl(4, y + 3.6, 112, y + 3.6).m(4, y + 7.2).l(112, y + 7.2), '#4d3018', 1, { a: 0.7 }); }); R.line(P().m(30, 20).c(60, 10, 80, 22, 128, 8).m(46, 10).c(70, 4, 90, 14, 120, 4), shade(c, -0.4), 1, { a: 0.7 }); return; }
  if (v === 1) { const n = 7, w = 15; const p = P().m(4, 40); for (let i = 0; i < n; i++) p.q(4 + i * w + w * 0.25, 28, 4 + (i + 0.5) * w, 40).q(4 + i * w + w * 0.75, 52, 4 + (i + 1) * w, 40); const e = 4 + n * w; p.l(e + 38, 12); for (let i = n; i > 0; i--) p.q(4 + i * w - w * 0.25 + 38, 24, 4 + (i - 0.5) * w + 38, 12).q(4 + i * w - w * 0.75 + 38, 0, 4 + (i - 1) * w + 38, 12); p.z(); const b = R.part(p, c, { d: 5, hw: 1.6 }); R.line(many(n, (s, i) => s.m(4 + i * w + 3.6, 35).l(42 + i * w + 3.6, 7)), shade(c, 0.45), 3, { a: 0.7, clip: b }); R.line(many(n, (s, i) => s.m(4 + i * w + 11, 46).l(42 + i * w + 11, 18)), shade(c, -0.5), 3.4, { a: 0.7, clip: b }); R.tube(P().m(4, 60).l(109, 60).l(147, 32), shade(c, -0.25), 5); R.fill(el(92, 40, 14, 5).ell(40, 14, 7, 3), C.rust, { a: 0.6, clip: b }); return; }
  if (v === 2) { for (const [y, k, a] of [[58, '#6f9a8f', 0.9], [48, '#d9cfa8', 1], [38, '#6f9a8f', 0.9], [28, '#d9cfa8', 1], [18, c, 1]]) { R.part(po([4, y, 42, y - 16, 146, y - 16, 110, y]), y === 18 ? c : k, { d: 3, alpha: a, hw: 1.6 }); R.part(po([4, y, 110, y, 146, y - 16, 146, y - 7, 110, y + 9, 4, y + 9]), shade(k, -0.12), { d: 2, hw: 1.2 }); } glint(R, po([40, 12, 66, 2, 86, 2, 58, 13]), 0.45); R.line(P().m(94, 8).l(104, 12).l(98, 16).m(104, 12).l(116, 9).m(104, 12).l(106, 17), C.bone, 1.2, { a: 0.8 }); return; }
  const b = R.part(po([4, 34, 44, 6, 146, 6, 110, 34]), c, { d: 5, hw: 1.6 }); R.part(po([110, 34, 146, 6, 146, v === 3 ? 38 : 18, 110, v === 3 ? 70 : 48]), shade(c, -0.25), { d: 2 }); const f = R.part(rr(4, 34, 106, v === 3 ? 36 : 14, 1), shade(c, v === 3 ? -0.06 : 0.12), { d: 4 });
  if (v === 3) { R.fill(rr(4, 44, 106, 16), T2(o, '#d8b98a'), { clip: f }); R.line(P().m(14, 30).l(52, 12).l(70, 28).m(60, 8).l(96, 30).m(112, 10).l(88, 20), '#7d8784', 1.2, { a: 0.8, clip: b }); R.part(po([60, 14, 92, 14, 84, 24, 50, 24]), T2(o, '#c08a2c'), { d: 1 }); mark(R, o.mark || 'snow', 30, 52, 7, INK); glint(R, po([20, 24, 46, 8, 56, 8, 30, 26]), 0.6, b); return; }
  R.line(many(26, (s, i) => s.m(-20 + i * 7, 34).l(20 + i * 7, 6)), '#59666b', 2.6, { a: 0.75, clip: b, dash: [4, 4] }); R.line(many(26, (s, i) => s.m(4 + i * 5, 34).l(-10 + i * 5 + 24, 6)), '#0d1213', 1.6, { a: 0.5, clip: b, dash: [4, 5] }); R.part(po([28, 62, 60, 46, 146, 46, 116, 62]), shade(c, 0.05), { d: 3, hw: 1.4 }); R.part(po([28, 62, 116, 62, 146, 46, 146, 54, 116, 71, 28, 71]), shade(c, 0.14), { d: 2 }); glint(R, po([24, 30, 56, 8, 70, 8, 38, 30]), 0.2, b);
}};
D.ga_pipes = { w: 250, h: 74, draw(R, W, H, o) { // scaffolding tubes
  const c = T(o, '#8d9894'); [[34, 14, 0], [6, 22, 0.05], [52, 40, -0.12], [14, 48, 0.08]].forEach(([x, y, k]) => { const b = R.part(rr(x, y, 184, 20, [2, 10, 10, 2]), shade(c, k), { d: 8, hw: 1.6 }); R.part(el(x + 184, y + 10, 7, 10), shade(c, 0.15), { d: 2 }); R.fill(el(x + 184.6, y + 10, 4.6, 7.2), '#141b1b'); if (k > 0) R.fill(el(x + 40, y + 14, 16, 4).ell(x + 120, y + 6, 9, 3), C.rust, { a: 0.5, clip: b }); });
  R.part(rr(66, 8, 9, 62, 3).rr(178, 8, 9, 62, 3), T2(o, '#b8892c'), { d: 3, ao: 0.4 });
}};
D.ga_elbow = { w: 100, h: 90, draw(R, W, H, o) { // plastic elbow and socket
  const c = T(o, '#7d8a92'); R.part(P().m(14, 40).c(14, 10, 40, 6, 62, 6).l(62, 34).c(48, 34, 42, 36, 42, 48).l(14, 48).z(), c, { d: 8, hw: 1.6 }); R.part(rr(9, 40, 38, 16, 2), shade(c, 0.1), { d: 5, hw: 1.4 }); R.part(rr(56, 1, 15, 38, 2), shade(c, 0.1), { d: 5, hw: 1.4 }); R.part(el(70, 20, 6, 19), shade(c, 0.2), { d: 2 }); R.fill(el(71, 20, 4, 14), '#141b1c');
  const b = R.part(rr(38, 56, 52, 32, 3), T2(o, '#5e7a88'), { d: 8, hw: 1.5, ao: 0.4 }); R.part(el(89, 72, 7, 16), shade(T2(o, '#5e7a88'), 0.2), { d: 2 }); R.fill(el(90, 72, 4.6, 11.4), '#141b1c'); R.line(pl(63, 56, 63, 88), OUTLINE, 1.4, { a: 0.5, clip: b }); word(R, '50A', 50, 72, 9, C.bone, { a: 0.8, rot: -PI / 2 });
}};
D.ga_coil = { w: 100, h: 92, draw(R, W, H, o) { // soft tube in a coil
  const c = T(o, C.copper); R.tube(el(50, 52, 41, 33).ell(50, 50, 32, 25), shade(c, -0.25), 9); R.tube(el(50, 42, 41, 33).ell(50, 41, 31, 24), c, 9); R.tube(P().m(18, 62).c(24, 88, 60, 88, 92, 82), c, 9); R.part(rr(88, 75, 9, 14, 2), T2(o, '#3e6d7b'), { d: 3 }); R.part(rr(44, 4, 13, 21, 2), C.paper, { d: 2, ao: 0.4 });
}};
D.ga_brick = { w: 110, h: 88, v: 2, draw(R, W, H, o) { // fire bricks, painted tiles
  const v = o.v | 0, c = T(o, '#c79a5e');
  if (!v) { const b = (x, y, k) => { const f = box(R, x, y, 62, 22, 22, 14, shade(c, k)); R.fill(many(6, (s, i) => s.ell(x + 8 + hash(i + x) * 46, y + 4 + hash(i + y) * 14, 1.8, 1.2)), '#6d4a26', { a: 0.6, clip: f }); return f; }; b(4, 60, -0.1); b(24, 36, 0.06); const f = b(2, 16, 0); mark(R, o.mark || 'SK34', 33, 27, 8, '#6d4a26', { clip: f }); return; }
  R.part(po([30, 10, 104, 22, 92, 86, 18, 74], 2), '#c9cdbf', { d: 4 }); const a = 0.16, t = () => P(a, 55, 44), b = R.part(t().rr(18, 8, 72, 72, 2), '#ddd9c8', { d: 5, hw: 1.6 }); R.fill(t().rect(18, 8, 72, 34), T(o, '#4a7f9a'), { clip: b, a: 0.85 }); R.fill(t().poly([22, 50, 46, 18, 54, 26, 60, 20, 88, 52, 88, 56, 22, 56]), '#34586e', { clip: b }); R.fill(t().poly([39, 27, 46, 18, 54, 26, 50, 31, 46, 27, 43, 32]), '#e8e6da', { clip: b }); R.fill(t().m(18, 58).q(30, 50, 42, 58).q(54, 66, 66, 58).q(78, 50, 90, 58).l(90, 80).l(18, 80).z(), T2(o, '#5d9aa0'), { clip: b });
  R.line(t().m(24, 68).q(32, 62, 40, 68).m(56, 72).q(64, 66, 72, 72), '#e8e6da', 1.6, { clip: b }); R.line(t().m(54, 8).l(54, 80).m(18, 44).l(90, 44), '#4b5553', 1.6, { a: 0.7, clip: b }); glint(R, t().poly([20, 34, 44, 10, 50, 10, 20, 42]), 0.35, b);
}};
D.ga_onig = { w: 104, h: 98, draw(R, W, H, o) { // ogre roof tile
  const c = T(o, '#6d777a'); R.part(P().m(52, 6).c(76, 6, 96, 24, 96, 50).c(104, 66, 100, 90, 92, 96).l(72, 88).l(32, 88).l(12, 96).c(4, 90, 0, 66, 8, 50).c(8, 24, 28, 6, 52, 6).z(), c, { d: 10, hw: 1.7 }); R.part(P().m(24, 26).c(14, 18, 14, 8, 20, 0).c(24, 8, 32, 12, 38, 18).z().m(80, 26).c(90, 18, 90, 8, 84, 0).c(80, 8, 72, 12, 66, 18).z(), shade(c, 0.15), { d: 4, hw: 1.5 });
  R.part(P().m(20, 38).c(28, 28, 42, 32, 50, 42).c(40, 40, 28, 44, 20, 46).z().m(84, 38).c(76, 28, 62, 32, 54, 42).c(64, 40, 76, 44, 84, 46).z(), shade(c, 0.12), { d: 3, ao: 0.5 }); R.fill(el(34, 48, 7, 5.6).ell(70, 48, 7, 5.6), '#12191a'); R.fill(ci(35, 48, 2.6).circ(69, 48, 2.6), T2(o, '#d8b25a')); R.part(P().m(44, 48).c(40, 58, 38, 62, 44, 66).c(48, 69, 56, 69, 60, 66).c(66, 62, 64, 58, 60, 48).z(), shade(c, 0.1), { d: 5 });
  R.fill(P().m(24, 68).c(36, 76, 68, 76, 80, 68).c(78, 84, 64, 86, 52, 86).c(40, 86, 26, 84, 24, 68).z(), '#12191a'); R.part(po([30, 71, 38, 73, 35, 84]).poly([74, 71, 66, 73, 69, 84]).rect(42, 74, 6, 5).rect(49, 74, 6, 5).rect(56, 74, 6, 5), '#c9ccc0', { d: 1.4 }); R.line(P().m(12, 62).c(18, 70, 12, 78, 20, 84).m(92, 62).c(86, 70, 92, 78, 84, 84).m(40, 16).q(52, 24, 64, 16), INK, 1.8, { a: 0.6 });
}};
D.ga_caulk = { w: 172, h: 54, rot: [-0.1], draw(R, W, H, o) { // sealant cartridge
  const c = T(o, '#d8d2bf'); R.part(po([118, 20, 164, 24, 170, 25, 170, 29, 164, 30, 118, 34]), shade(c, -0.05), { d: 3 }); R.part(rr(110, 14, 10, 26, 2), shade(c, -0.1), { d: 3 }); const b = R.part(rr(6, 5, 106, 44, 3), c, { d: 12, hw: 1.6 }); R.part(rr(3, 4, 8, 46, 2), SD, { d: 3 }); R.fill(P().rect(24, 5, 70, 44), T2(o, '#4f7f8c'), { clip: b }); mark(R, o.mark || 'drop', 46, 26, 11, C.bone); R.fill(rr(62, 18, 26, 3.4).rr(62, 26, 20, 3.4).rr(62, 34, 23, 3.4), C.bone, { a: 0.75 }); glint(R, rr(12, 10, 98, 3, 1.5), 0.4, b);
}};
D.ga_tokob = { w: 260, h: 66, draw(R, W, H, o) { // polished ebony post
  const c = T(o, '#3a2620'), b = R.part(P().m(8, 12).c(70, 6, 150, 16, 236, 9).l(238, 55).c(160, 62, 90, 52, 8, 58).z(), c, { d: 13, hw: 2 }); R.part(P().ell(237, 32, 13, 23), '#8a5a38', { d: 4 }); R.line(P().ell(237, 32, 9.4, 17).ell(237, 32, 6, 11).ell(237, 32, 2.6, 5), '#3a2015', 1.2, { a: 0.8 });
  R.line(P().m(10, 24).c(70, 16, 150, 30, 224, 20).m(10, 40).c(60, 34, 120, 46, 224, 38).m(10, 49).c(80, 44, 160, 52, 224, 48), '#7a4a30', 1.6, { a: 0.7, clip: b }); R.fill(P().ell(120, 34, 12, 5).ell(120, 34, 6, 2.4, true), '#1a100d', { clip: b }); R.part(rr(30, 6, 24, 54, 2).rr(176, 7, 24, 54, 2), T2(o, '#c9b98e'), { d: 5 }); R.tube(many(2, (s, i) => s.m(34 + i * 146, 24).l(50 + i * 146, 24)), '#a8402e', 3); glint(R, P().m(10, 16).c(70, 10, 150, 20, 224, 13).l(224, 16).c(150, 24, 70, 14, 10, 20).z(), 0.45, b);
}};

// ===== clinic ====================================================================================================
D.ga_steth = { w: 100, h: 100, draw(R, W, H, o) { // stethoscope
  const c = T(o, '#3e6d7b'); R.tube(P().m(28, 6).c(14, 14, 22, 40, 42, 50).m(66, 6).c(80, 14, 72, 40, 52, 50), SL, 4.6); R.tube(P().m(28, 7).l(34, 4).m(66, 7).l(60, 4), '#23292a', 7.5); R.tube(P().m(39, 45).c(46, 54, 48, 58, 47, 66).c(46, 96, 6, 92, 10, 66).c(12, 50, 30, 60, 30, 74).c(32, 100, 66, 98, 74, 84).m(55, 45).c(50, 52, 47, 56, 47, 64), c, 7);
  R.part(ci(80, 72, 17), SL, { d: 5, hw: 1.6, ao: 0.4 }); R.part(ci(80, 72, 11), '#d8d2bf', { d: 3 }); R.line(ci(80, 72, 13.6), INK, 1, { a: 0.5 });
}};
D.ga_bp = { w: 110, h: 96, draw(R, W, H, o) { // cuff, bulb and dial
  const c = T(o, '#34506a'); R.part(P().m(4, 40).c(6, 30, 60, 26, 66, 34).l(68, 84).c(60, 94, 10, 94, 5, 86).z(), c, { d: 9, hw: 1.5 }); R.part(rr(12, 36, 22, 52, 2), shade(c, -0.25), { d: 2 }); R.part(rr(42, 50, 20, 26, 2), C.paper, { d: 2 }); mark(R, o.mark || 'cross', 52, 63, 7, C.medteal);
  R.tube(P().m(40, 34).c(36, 6, 58, 6, 64, 20).m(58, 36).c(72, 60, 100, 40, 94, 60), '#23292a', 5); R.part(P().m(86, 58).l(100, 58).c(108, 70, 106, 92, 93, 94).c(80, 92, 78, 70, 86, 58).z(), '#2b3032', { d: 7 }); R.part(rr(88, 50, 10, 9, 2), SL, { d: 2 });
  R.part(ci(80, 24, 22), SL, { d: 5, hw: 1.6 }); const d = R.part(ci(80, 24, 17), '#ece5d0', { d: 3, inset: true, hl: 0.5 }); R.line(many(11, (s, i) => { const a = 2.4 + i * 0.46; s.m(80 + 12.6 * cos(a), 24 + 12.6 * sin(a)).l(80 + 15.6 * cos(a), 24 + 15.6 * sin(a)); }), INK, 1, { clip: d }); R.line(pl(80, 24, 88, 14), RED, 1.6); R.fill(ci(80, 24, 2.4), INK);
}};
D.ga_oxim = { w: 104, h: 84, draw(R, W, H, o) { // clip for a fingertip
  const c = T(o, '#d2d5cb'); R.part(po([4, 60, 96, 50, 100, 62, 90, 76, 10, 80], 7), shade(c, -0.22), { d: 6 }); R.part(po([84, 44, 104, 50, 104, 64, 88, 62], 4), '#2b3032', { d: 3 }); R.part(P(-0.1, 52, 34).rr(4, 10, 92, 48, 13), c, { d: 10, hw: 1.7 }); const s = R.part(P(-0.1, 52, 34).rr(15, 17, 54, 32, 4), '#152022', { d: 3, inset: true });
  word(R, '97', 34, 34, 25, '#7fe0d0', { rot: -0.1 }); R.line(P(-0.1, 52, 34).m(50, 40).l(54, 40).l(57, 26).l(60, 44).l(62, 38).l(67, 38), '#ff8a5a', 1.6, { clip: s }); R.part(P(-0.1, 52, 34).circ(82, 34, 6.4), T2(o, C.medteal), { d: 3 }); R.fill(P(-0.1, 52, 34).rr(10, 59, 70, 5, 2), '#23292a', { a: 0.7 });
}};
D.ga_vital = { w: 112, h: 100, v: 2, draw(R, W, H, o) { // patient monitor, defibrillator
  const v = o.v | 0;
  if (!v) {
    const c = T(o, '#c3c6b8'); R.tube(P().m(36, 14).l(40, 3).l(72, 3).l(76, 14), SD, 5); R.part(rr(30, 86, 52, 12, 3), shade(c, -0.3), { d: 3 }); R.part(rr(3, 11, 106, 78, 8), c, { d: 9, hw: 1.6 }); const s = screen(R, 10, 18, 74, 60, '#13211f', 3);
    R.line(pl(12, 34, 22, 34, 25, 30, 28, 34, 31, 34, 34, 22, 37, 42, 40, 34, 50, 34, 53, 30, 56, 34, 60, 34), '#8fe08a', 2, { clip: s }); R.line(P().m(12, 54).q(18, 42, 24, 54).q(30, 42, 36, 54).q(42, 42, 48, 54).q(54, 42, 60, 54), '#7fd0e0', 2, { clip: s }); R.line(P().m(12, 70).c(24, 60, 30, 74, 42, 68).c(50, 64, 54, 72, 60, 68), '#e0b45a', 1.8, { clip: s });
    word(R, '72', 73, 32, 15, '#8fe08a'); word(R, '98', 73, 50, 15, '#7fd0e0'); word(R, '16', 73, 67, 13, '#e0b45a'); knob(R, 97, 72, 7.6, -1, '#3a4244'); R.part(many(3, (q, i) => q.rr(90, 22 + i * 12, 14, 8, 2)), T2(o, C.medteal), { d: 2 }); return;
  }
  const c = T(o, '#c08a2c'); R.tube(P().m(30, 20).c(30, 2, 82, 2, 82, 20), '#23292a', 8); R.part(rr(5, 16, 102, 80, 12), c, { d: 10, hw: 1.6 }); R.part(rr(12, 23, 88, 66, 8), '#2b3234', { d: 4 }); R.part(EMB('heart', 40, 48, 22), T2(o, '#d8d2bf'), { d: 5 }); R.fill(EMB('bolt', 40, 48, 12), '#c2452f');
  R.part(ci(80, 42, 13), '#c2452f', { d: 5, ao: 0.4, hw: 1.5 }); R.fill(EMB('bolt', 80, 42, 7), C.bone); R.part(rr(66, 64, 28, 12, 3), '#d8d2bf', { d: 3 }); R.fill(many(4, (s, i) => s.rr(16 + i * 11, 80, 8, 4, 1)), '#8fd08a', { a: 0.8 }); R.tube(P().m(66, 80).c(74, 92, 90, 90, 94, 80), '#d8d2bf', 3);
}};
D.ga_infp = { w: 104, h: 92, draw(R, W, H, o) { // infusion pump
  const c = T(o, '#c3c6b8'); R.part(rr(2, 26, 12, 36, 3), SD, { d: 4 }); R.tube(P().m(34, -2).l(34, 24).m(34, 70).c(34, 94, 60, 88, 76, 96), '#a9c6c0', 3.4); R.part(rr(10, 10, 92, 72, 7), c, { d: 9, hw: 1.6 }); R.part(rr(20, 17, 28, 58, 4), T2(o, '#4f7f8c'), { d: 5 }); R.part(many(5, (s, i) => s.rr(26, 27 + i * 8.6, 16, 5.6, 2)), '#d8d2bf', { d: 1.6 }); R.tube(pl(34, 8, 34, 24), '#a9c6c0', 3.4);
  screen(R, 54, 17, 42, 21, '#1d2f2b'); word(R, '42.0', 75, 28.6, 17, '#ffb066', { w: 36 }); R.part(many(6, (s, i) => s.rr(54 + (i % 3) * 14.6, 45 + ((i / 3) | 0) * 13, 11.6, 9.4, 2)), '#f0ead8', { d: 2 }); R.fill(ci(94, 13.8, 2), '#ff6a4a');
}};
D.ga_forc = { w: 78, h: 100, v: 4, draw(R, W, H, o) { // needle holder, surgical scissors, scalpel handles, dentist's probes
  const v = o.v | 0, c = T(o, SL);
  if (v < 2) {
    const y = v ? 42 : 34; R.part(ci(17, 85, 13).circ(17, 85, 7.4, true), v ? c : T2(o, C.gold), { d: 4 }); R.part(ci(61, 85, 13).circ(61, 85, 7.4, true), v ? c : T2(o, C.gold), { d: 4 }); R.part(po([35, y, 42, y - 2, 28, 75, 21, 74]), c, { d: 2.4 }); R.part(po([43, y, 36, y - 2, 50, 75, 57, 74]), shade(c, -0.1), { d: 2.4 });
    if (v) { R.part(P().m(44, 46).c(28, 34, 26, 14, 30, 1).c(38, 14, 42, 28, 46, 40).z(), c, { d: 4, hw: 1.6 }); R.part(P().m(34, 46).c(50, 34, 52, 14, 48, 1).c(40, 14, 36, 28, 32, 40).z(), shade(c, -0.06), { d: 4, hw: 1.6 }); } else { R.part(po([32, 40, 36, 2, 39, 2, 39, 40], 2), c, { d: 3 }); R.part(po([46, 40, 42, 2, 39, 2, 39, 40], 2), shade(c, -0.1), { d: 3 }); R.line(many(7, (s, i) => s.m(35, 5 + i * 3).l(43, 7 + i * 3)), INK, 0.9, { a: 0.6 }); R.part(rr(29, 66, 20, 6, 1), SD, { d: 1.6 }); }
    R.part(ci(39, y + 3, 5.6), SL, { d: 2, ao: 0.4 }); R.fill(ci(39, y + 3, 1.8), INK); return;
  }
  if (v === 2) { for (const [x, a, k] of [[27, -0.16, 0], [52, 0.12, 1]]) { const t = () => P(a, x, 50); const h = R.part(t().rp([x - 6, 96, x + 6, 96, x + 5, 40, x + 3, 32, x - 3, 32, x - 5, 40], 2), k ? shade(c, -0.12) : c, { d: 4, hw: 1.5 }); R.line(many(6, (s, i) => s.m(x - 6, 48 + i * 4).l(x + 6, 48 + i * 4), t()), OUTLINE, 1.1, { a: 0.55, clip: h }); if (!k) R.part(t().m(x - 4, 34).l(x - 3, 10).c(x - 1, 2, x + 6, 4, x + 6, 14).c(x + 6, 24, x + 4, 30, x + 4, 34).z(), '#d5dcd8', { d: 2.4, hw: 1.8 }); } R.part(po([58, 6, 72, 2, 76, 18, 62, 22], 1), T2(o, C.medteal), { d: 2 }); return; }
  const rod = (x, a, tip) => { const t = () => P(a, x, 60); R.tube(t().m(x, 96).l(x, 34), c, 5); const g = R.part(t().rr(x - 4.6, 52, 9.2, 32, 3), T2(o, '#4f7f8c'), { d: 3 }); R.line(many(6, (s, i) => s.m(x - 5, 56 + i * 4.4).l(x + 5, 56 + i * 4.4), t()), OUTLINE, 0.9, { a: 0.5, clip: g }); tip(t, x); };
  rod(20, -0.12, (t, x) => { R.tube(t().m(x, 34).l(x + 2, 24), c, 3); R.part(t().ell(x + 3, 13, 11, 12), SL, { d: 3, hw: 1.6 }); R.fill(t().ell(x + 3, 13, 7.6, 8.6), '#8fb3b5'); }); rod(42, 0.02, (t, x) => R.tube(t().m(x, 34).l(x, 22).c(x, 6, x + 14, 6, x + 13, 18), c, 2.8)); rod(62, 0.12, (t, x) => R.tube(t().m(x, 34).l(x - 3, 20).l(x + 4, 12).l(x + 3, 5), c, 2.8));
}};
D.ga_micros = { w: 74, h: 122, draw(R, W, H, o) { // microscope
  const c = T(o, '#c9c7b6'), d = '#2d3435'; R.part(P().m(8, 120).c(6, 108, 14, 104, 26, 104).l(62, 104).c(70, 104, 72, 112, 70, 120).z(), c, { d: 6, hw: 1.5 }); R.part(P().m(44, 40).c(64, 44, 74, 62, 70, 84).c(68, 96, 64, 102, 62, 106).l(46, 106).c(54, 90, 56, 74, 40, 62).z(), c, { d: 7, hw: 1.5 }); R.part(ci(61, 88, 8.6), d, { d: 4, ao: 0.4 });
  R.part(rr(6, 80, 46, 7, 2), d, { d: 2 }); R.fill(rr(16, 78, 18, 2.6), '#a9d0cc'); R.part(rr(18, 94, 16, 9, 3), '#d8d2bf', { d: 3 }); const t = () => P(-0.42, 40, 40); R.part(t().rr(30, 58, 8, 17, 1).rr(41, 58, 7, 12, 1), C.brass, { d: 3 }); R.part(t().rr(26, 50, 26, 10, 3), d, { d: 4 }); R.part(t().rr(30, 18, 18, 34, 3), c, { d: 6, hw: 1.5 }); R.part(t().rr(32, 2, 14, 18, 3), d, { d: 5 }); R.part(t().rr(30, 0, 18, 5, 2), T2(o, SL), { d: 2 });
}};
D.ga_lab = { w: 104, h: 84, v: 2, draw(R, W, H, o) { // petri dishes, rack of blood tubes
  if (!(o.v | 0)) { for (const [y, k] of [[56, 0], [34, 1]]) { R.part(P().m(6, y).l(6, y + 10).c(8, y + 30, 96, y + 30, 98, y + 10).l(98, y).z(), '#a9c6c0', { alpha: 0.6, d: 4, hl: 0.9 }); R.part(el(52, y, 46, 18), k ? T(o, '#c98f5a') : '#b9d0ca', { d: 4, hw: 1.6 }); } R.line(el(52, 34, 40, 14.4), '#dfeae4', 1.4, { a: 0.7 }); R.fill(el(38, 32, 7, 2.8).ell(56, 40, 9, 3.4).ell(68, 30, 5, 2).ell(48, 27, 3, 1.3), T2(o, '#e8dcc0')); glint(R, P().m(12, 30).q(24, 18, 46, 18).q(28, 22, 20, 36).z(), 0.5); return; }
  R.part(rr(4, 68, 96, 13, 3), T(o, '#4f7f8c'), { d: 4 }); R.part(many(5, (s, i) => s.rr(11 + i * 17.4, 12, 11, 62, 5)), '#b9d0ca', { alpha: 0.6, d: 3, hl: 0.9 }); R.fill(many(5, (s, i) => s.rr(12 + i * 17.4, i === 3 ? 58 : 38, 9, i === 3 ? 15 : 35, 4)), '#7a2f2a'); ['#8a5aa0', '#b8452f', '#c9a24a', '#4f8a5a', '#b8452f'].forEach((c, i) => R.part(rr(9 + i * 17.4, 3, 15, 13, 2), c, { d: 3 })); R.part(rr(4, 44, 96, 11, 3), T(o, '#4f7f8c'), { d: 4, ao: 0.4 }); R.fill(many(5, (s, i) => s.rect(12.5 + i * 17.4, 24, 8, 12)), C.paper);
}};
D.ga_centr = { w: 106, h: 100, draw(R, W, H, o) { // bench centrifuge, lid open
  const c = T(o, '#c3c6b8'); R.part(P().m(14, 44).c(14, 4, 92, 4, 92, 44).z(), '#a9c6c0', { alpha: 0.75, d: 6, hw: 1.7 }); R.line(P().m(22, 42).c(22, 14, 84, 14, 84, 42), C.bone, 1.4, { a: 0.6 }); R.part(P().m(4, 48).c(4, 40, 102, 40, 102, 48).l(102, 90).c(102, 98, 96, 98, 92, 98).l(14, 98).c(8, 98, 4, 96, 4, 90).z(), c, { d: 10, hw: 1.6 }); R.part(el(53, 48, 45, 15), shade(c, -0.15), { d: 3 }); R.part(el(53, 48, 39, 12), '#1b2425', { d: 4, inset: true });
  R.part(many(6, (s, i) => { const a = i * TAU / 6 + 0.3; s.ell(53 + 25 * cos(a), 47.5 + 7.4 * sin(a), 6.4, 3); }), T2(o, '#b8452f'), { d: 2 }); R.part(el(53, 47, 11, 4.4), SL, { d: 2 }); screen(R, 14, 70, 40, 18, '#1d2f2b'); word(R, '4000', 34, 79.6, 15, '#8fe08a', { w: 34 }); knob(R, 72, 79, 8, -0.8); R.part(ci(90, 79, 6), '#c2452f', { d: 3 });
}};
D.ga_dbox = { w: 114, h: 84, v: 2, draw(R, W, H, o) { // box of gloves, box of masks
  const v = o.v | 0, c = T(o, v ? '#c9cdbf' : '#3f7f86'); const f = box(R, 3, 32, 90, 49, 18, 15, c); 
  if (!v) { R.part(P().ell(57, 25, 27, 6), '#10201f', { d: 1, inset: true }); R.part(P().m(40, 26).c(36, 14, 34, 6, 39, 4).c(44, 3, 45, 10, 47, 14).c(46, 4, 50, -1, 54, 2).c(57, 4, 55, 10, 56, 14).c(60, 4, 66, 2, 68, 7).c(69, 14, 68, 20, 72, 28).c(62, 31, 48, 31, 40, 26).z(), T2(o, '#d8d6e0'), { d: 5, hw: 1.6 }); }
  else { R.part(P().m(30, 26).c(34, 6, 80, 4, 84, 22).c(70, 30, 44, 32, 30, 26).z(), T2(o, '#8fb9c0'), { d: 5, hw: 1.6 }); R.line(P().m(36, 20).c(50, 14, 66, 13, 80, 17).m(34, 24).c(50, 19, 66, 18, 82, 21), INK, 1, { a: 0.4 }); R.tube(P().m(32, 24).c(16, 14, 20, 34, 34, 30), C.bone, 2.4); }
  R.fill(rr(3, 40, 90, 24), v ? T2(o, '#8fb9c0') : C.bone, { clip: f, a: 0.85 }); mark(R, o.mark || 'cross', 22, 52, 9, v ? '#2f5b62' : c); R.fill(rr(38, 45, 46, 5).rr(38, 54, 34, 4), v ? '#2f5b62' : c, { a: 0.8 }); R.fill(rr(10, 70, 30, 3), INK, { a: 0.4 });
}};
D.ga_syrs = { w: 110, h: 80, draw(R, W, H, o) { // empty syringes in their peel packs
  for (const [y, a] of [[24, -0.1], [54, 0.08]]) { const t = () => P(a, 55, y); const b = R.part(t().rr(3, y - 17, 104, 34, 3), '#c3d2cc', { d: 4, hw: 1.5 }); R.fill(t().rect(3, y - 17, 15, 34), T(o, C.medteal), { clip: b }); R.part(t().rr(24, y - 9, 5, 18, 1).rr(28, y - 2.5, 16, 5, 0), '#e8e2d0', { d: 1.4 }); R.part(t().rr(41, y - 7, 40, 14, 2), '#e3ebe6', { d: 3 }); R.part(t().rr(44, y - 5, 7, 10, 1), '#23292a', { d: 1 }); R.line(many(6, (s, i) => s.m(56 + i * 4, y - 6).l(56 + i * 4, y - 1), t()), INK, 1); R.part(t().rp([81, y - 4, 87, y - 2, 99, y - 1.4, 99, y + 1.4, 87, y + 2, 81, y + 4], 1), T2(o, '#c08a2c'), { d: 1.4 }); }
}};
D.ga_ivb = { w: 82, h: 100, draw(R, W, H, o) { // drip set: bag, chamber, line
  R.tube(P().m(28, 80).l(28, 92).c(30, 106, 60, 104, 60, 84).l(60, 30).c(60, 10, 78, 12, 76, 34).l(74, 70), '#c3d8d2', 3.4); const b = R.part(P().m(12, 8).c(12, 2, 44, 2, 44, 8).l(52, 16).l(52, 58).c(52, 66, 36, 66, 34, 70).l(22, 70).c(20, 66, 4, 66, 4, 58).l(4, 16).z().rr(22, 6, 12, 4, 2, true), T(o, '#bfd2cc'), { d: 6, hw: 1.7 }); R.fill(P().m(4, 30).q(28, 26, 52, 30).l(52, 58).c(52, 66, 36, 66, 34, 70).l(22, 70).c(20, 66, 4, 66, 4, 58).z(), T2(o, '#7fb0ba'), { a: 0.6, clip: b });
  R.part(rr(13, 22, 30, 28, 1), C.paper, { d: 1 }); mark(R, o.mark || 'drop', 28, 32, 7, C.medteal); R.fill(rr(17, 42, 22, 2.6).rr(17, 46, 15, 2), INK, { a: 0.5 }); R.part(rr(23, 68, 10, 16, 3), '#d8e6e0', { d: 3 }); R.part(rr(54, 56, 13, 17, 3), T2(o, '#4f7f8c'), { d: 3 }); R.fill(ci(60.5, 64.5, 3.4), INK, { a: 0.6 }); R.part(po([70, 68, 78, 68, 76, 84, 74, 92, 72, 84], 1), '#4f8a5a', { d: 2 }); glint(R, rr(8, 18, 3, 40, 1.5), 0.6, b);
}};
D.ga_otos = { w: 84, h: 100, v: 2, draw(R, W, H, o) { // otoscope, forehead thermometer
  const v = o.v | 0;
  if (!v) { const h = R.part(P(0.12, 50, 60).rr(38, 40, 22, 58, 5), T(o, '#33393a'), { d: 7 }); R.line(many(9, (s, i) => s.m(36, 52 + i * 4.6).l(62, 54 + i * 4.6)), OUTLINE, 1, { a: 0.5, clip: h }); R.part(rr(44, 32, 16, 13, 2), SL, { d: 4 }); R.part(po([10, 19, 38, 10, 38, 34, 10, 25], 1), '#23292a', { d: 4 }); R.part(P().ell(54, 22, 23, 20), SL, { d: 7, hw: 1.7 }); R.part(P().ell(60, 21, 13, 14), '#23292a', { d: 3 }); R.part(P().ell(61, 21, 9, 10), '#9fc3c0', { d: 3, inset: true }); R.fill(el(9, 22, 3, 3.6), '#ffe2a0'); R.part(rr(52, 48, 9, 8, 2), T2(o, C.medteal), { d: 2 }); return; }
  const c = T(o, '#d2d5cb'); R.part(po([46, 44, 74, 44, 68, 94, 46, 98, 40, 92], 6), T2(o, '#4f8f94'), { d: 7 }); R.part(po([36, 48, 48, 48, 46, 62, 38, 58], 3), '#23292a', { d: 3 }); R.part(po([12, 12, 72, 4, 82, 12, 82, 42, 74, 50, 16, 46, 8, 38, 8, 20], 9), c, { d: 8, hw: 1.6 }); R.part(P().ell(10, 29, 7, 13), '#23292a', { d: 3 }); R.fill(P().ell(9, 29, 4, 8), '#7a2f2a'); const s = R.part(po([32, 15, 74, 11, 74, 36, 32, 36], 3), '#1d2f2b', { d: 3, inset: true }); word(R, '36.4', 53, 25, 17, '#8fe0a8', { w: 36, clip: s }); 
}};
D.ga_xray = { w: 82, h: 100, draw(R, W, H, o) { // chest film
  const t = () => P(-0.05, 41, 50); R.part(t().rr(4, 4, 74, 92, 2), T(o, '#17262e'), { d: 5, hw: 1.6 }); const c = '#a9c4cc'; R.fill(t().ell(26, 50, 13, 28).ell(56, 50, 13, 28), '#0a1216', { a: 0.8 }); R.line(many(5, (s, i) => s.m(38, 26 + i * 11).c(28, 20 + i * 11, 14, 26 + i * 11, 13, 38 + i * 10).m(44, 26 + i * 11).c(54, 20 + i * 11, 68, 26 + i * 11, 69, 38 + i * 10), t()), c, 2.6, { a: 0.75, u: true }); R.fill(many(11, (s, i) => s.rr(37.4, 13 + i * 7, 7.4, 5.2, 1.4), t()), c, { a: 0.85 }); R.line(t().m(38, 18).c(30, 14, 20, 16, 12, 22).m(44, 18).c(52, 14, 62, 16, 70, 22), c, 3.4, { u: true, a: 0.85 }); R.fill(t().m(42, 52).c(50, 46, 60, 58, 56, 72).c(50, 78, 42, 74, 42, 70).z(), c, { a: 0.5 }); word(R, 'R', 14, 14, 9, '#dfe8e4'); R.part(rr(34, 1, 14, 9, 1), T2(o, '#c08a2c'), { d: 2 });
}};
D.ga_hip = { w: 78, h: 100, draw(R, W, H, o) { // hip joint prosthesis
  const c = T(o, '#a9aeb0'); const b = R.part(P().m(36, 32).c(48, 30, 60, 32, 62, 42).c(62, 60, 50, 74, 46, 98).c(44, 102, 38, 100, 38, 96).c(38, 72, 30, 60, 28, 44).z(), c, { d: 6, hw: 1.9 }); R.fill(many(30, (s, i) => s.circ(38 + hash(i) * 20, 42 + hash(i + 40) * 24, 1.3)), INK, { a: 0.45, clip: b }); R.part(po([20, 26, 32, 18, 46, 34, 34, 44], 3), c, { d: 4 }); R.part(P().m(2, 24).c(2, -4, 46, -8, 48, 14).l(38, 20).c(30, 8, 14, 14, 12, 28).z(), T2(o, '#c8c2ae'), { d: 5, hw: 1.6 }); R.part(ci(25, 23, 14), '#dfe4e0', { d: 5, hw: 2 }); R.fill(ci(20, 17, 3.4), '#ffffff', { a: 0.6 }); 
}};
D.ga_endo = { w: 112, h: 100, draw(R, W, H, o) { // endoscope in its loop
  const c = T(o, '#262d2f'); R.tube(P().m(70, 40).c(110, 40, 114, 92, 66, 92).c(8, 94, -4, 40, 30, 34).c(74, 26, 98, 76, 58, 78).c(30, 80, 20, 58, 38, 54).c(52, 52, 58, 62, 50, 68), c, 7); R.tube(P().m(52, 66).l(47, 71), SL, 7.4); R.fill(ci(47, 71.4, 2.2), '#ffe2a0'); R.glow(46, 73, 15, '#ffe2a0', 0.5); R.line(many(9, (s, i) => s.m(66 - i * 5.4, 88.6 + (i > 5 ? -(i - 5) : 0)).l(66 - i * 5.4, 95 - (i > 5 ? i - 5 : 0))), C.bone, 1, { a: 0.6 });
  const t = () => P(-0.55, 66, 28); R.part(t().rr(38, 14, 48, 26, 8), '#33393b', { d: 7, hw: 1.5 }); R.part(t().rr(82, 18, 16, 18, 4), SL, { d: 4 }); R.part(t().poly(cog(56, 18, 13, 10, 10)), SL, { d: 4, ao: 0.4 }); R.part(t().circ(56, 18, 5), '#23292a', { d: 2 }); R.part(t().rr(70, 8, 7, 8, 2).rr(79, 9, 6, 7, 2), T2(o, '#a8402e'), { d: 2 });
}};

// ===== ship's gear ===============================================================================================
D.ga_sext = { w: 112, h: 100, draw(R, W, H, o) { // sextant
  const c = T(o, C.brass); R.part(P().m(50, 12).l(60, 12).l(100, 74).c(74, 100, 38, 100, 10, 76).z().poly([54, 26, 28, 70, 44, 78, 56, 60, 68, 78, 84, 69], true), c, { d: 5, hw: 1.7 }); R.part(P().m(6, 72).c(34, 94, 78, 94, 104, 70).l(108, 78).c(80, 104, 32, 104, 2, 80).z(), '#d9d3bd', { d: 3, hw: 1.3 }); R.line(many(23, (s, i) => { const x = 10 + i * 4.1, y = 81 + 12.4 * (1 - Math.pow((x - 55) / 50, 2)); s.m(x, y).l(x, y - (i % 4 ? 4 : 7)); }), INK, 1);
  R.part(po([51, 16, 59, 16, 44, 94, 33, 90], 2), shade(c, 0.15), { d: 3, ao: 0.5, hw: 1.5 }); R.part(po(cog(37, 93, 9, 7.4, 12)), SD, { d: 3 }); R.part(P(0.5, 55, 14).rr(46, 1, 18, 21, 1), '#8fb3b5', { d: 3, hw: 1.8 }); R.part(rr(12, 42, 5, 25, 1).rr(18, 44, 12, 20, 1), '#5a7f8a', { d: 3, hw: 1.4 }); R.part(po([68, 42, 102, 30, 106, 41, 72, 54], 2), '#33393a', { d: 5 }); R.part(po([98, 28, 108, 25, 112, 41, 102, 44], 2), c, { d: 3 }); R.part(ci(55, 16, 5), SL, { d: 2 }); R.part(ci(34, 52, 6).circ(40, 44, 5), '#a8402e', { d: 2, alpha: 0.9 });
}};
const rose = (R, cx, cy, r, dial, k = 0.94) => { R.line(many(32, (s, i) => { const a = i * TAU / 32, q = i % 4 ? 0.86 : 0.76; s.m(cx + r * q * cos(a), cy + r * k * q * sin(a)).l(cx + r * 0.95 * cos(a), cy + r * k * 0.95 * sin(a)); }), INK, 0.9, { clip: dial }); R.fill(star(cx, cy, r * 0.5, r * 0.08), INK, { a: 0.8 }); R.fill(star(cx, cy, r * 0.72, r * 0.12), INK); R.fill(po([cx, cy - r * 0.74, cx + r * 0.13, cy, cx - r * 0.13, cy]), C.medred); };
D.ga_comps = { w: 100, h: 96, v: 2, draw(R, W, H, o) { // compass in gimbals, hand bearing compass
  if (!(o.v | 0)) { const w = T(o, '#6b3f26'); R.part(rr(2, 4, 96, 88, 4), w, { d: 7, hw: 1.6 }); R.part(rr(9, 11, 82, 74, 2), shade(w, -0.45), { d: 5, inset: true }); R.part(ci(50, 48, 37).circ(50, 48, 33.5, true), C.brass, { d: 2, hw: 1.3 }); R.tube(pl(12, 48, 18, 48).m(82, 48).l(88, 48), C.brass, 4); R.part(ci(50, 48, 31), T2(o, C.brass), { d: 6, hw: 1.6 }); const d = R.part(ci(50, 48, 25), '#ece5d0', { d: 4, inset: true, hl: 0.5 }); rose(R, 50, 48, 24, d, 1); glint(R, P().m(30, 44).q(32, 28, 48, 25).q(38, 32, 36, 48).z(), 0.55, d); return; }
  R.tube(P().m(70, 82).c(90, 104, 104, 74, 90, 62), '#a8402e', 3.6); R.part(P(0.5, 60, 74).rr(48, 54, 22, 40, 8), '#2d3331', { d: 6 }); R.part(ci(44, 40, 38), T(o, '#b8892c'), { d: 8, hw: 1.6 }); R.part(ci(44, 40, 31), '#23292a', { d: 4 }); const d = R.part(ci(44, 40, 26), '#dfe8d8', { d: 4, inset: true }); rose(R, 44, 40, 25, d, 1); R.part(po([38, -1, 50, -1, 52, 12, 36, 12], 2), '#23292a', { d: 3 }); R.line(pl(44, 8, 44, 22), '#ff6a4a', 1.8); glint(R, P().m(24, 36).q(26, 20, 42, 17).q(32, 24, 30, 40).z(), 0.5, d);
}};
D.ga_chron = { w: 104, h: 104, draw(R, W, H, o) { // marine chronometer in its box
  const w = T(o, '#5b3322'); R.part(po([10, 2, 94, 2, 98, 32, 6, 32], 2), shade(w, 0.05), { d: 5, hw: 1.5 }); R.part(po([18, 7, 86, 7, 89, 27, 15, 27], 1), '#3b2030', { d: 3, inset: true }); R.part(rr(44, 12, 16, 9, 1), '#e4ddcc', { d: 1 }); R.part(rr(3, 30, 98, 72, 4), w, { d: 9, hw: 1.7 }); R.part(rr(10, 36, 84, 60, 2), shade(w, -0.5), { d: 4, inset: true });
  R.part(ci(52, 65, 31), T2(o, C.gold), { d: 6, hw: 1.8 }); const d = R.part(ci(52, 65, 25), '#efe9d6', { d: 4, inset: true, hl: 0.5 }); R.line(many(12, (s, i) => { const a = i * TAU / 12; s.m(52 + 18.6 * cos(a), 65 + 18.6 * sin(a)).l(52 + 23 * cos(a), 65 + 23 * sin(a)); }), INK, 1.7); R.line(ci(52, 76, 6.4), INK, 0.8, { a: 0.7 }); R.line(pl(52, 76, 55, 72), INK, 0.9); R.line(pl(52, 65, 41, 56), INK, 2.6); R.line(pl(52, 65, 64, 49), INK, 1.8); R.part(ci(52, 65, 2.8), C.gold, { d: 1 }); R.part(rr(0, 54, 6, 20, 2).rr(98, 54, 6, 20, 2), C.brass, { d: 2 }); glint(R, P().m(32, 60).q(34, 46, 48, 42).q(38, 50, 38, 64).z(), 0.55, d);
}};
D.ga_buoy = { w: 100, h: 100, v: 3, draw(R, W, H, o) { // lifebuoy, glass float in its net, net float
  const v = o.v | 0;
  if (v === 0) { R.line(ci(50, 50, 47), '#c9b98e', 3.6, { u: true }); const b = R.part(ci(50, 50, 45).circ(50, 50, 24, true), T(o, '#d86a3a'), { d: 9, hw: 1.8 }); R.fill(many(4, (s, i) => { const a = i * PI / 2 + 0.52; s.m(50 + 22 * cos(a), 50 + 22 * sin(a)).l(50 + 48 * cos(a), 50 + 48 * sin(a)).l(50 + 48 * cos(a + 0.5), 50 + 48 * sin(a + 0.5)).l(50 + 22 * cos(a + 0.5), 50 + 22 * sin(a + 0.5)).z(); }), T2(o, '#e4ddcc'), { clip: b }); R.line(ci(50, 50, 34), OUTLINE, 1, { a: 0.25, clip: b }); word(R, '霧浜', 50, 15.6, 10, INK, { a: 0.8 }); rope(R, P().m(14, 22).c(-2, 40, -2, 62, 14, 80).m(86, 22).c(102, 40, 102, 62, 86, 80), '#c9b98e', 3.6); return; }
  if (v === 1) { const g = T(o, '#5f9a86'); R.tube(P().m(66, 16).c(76, -2, 88, 2, 90, 14), '#8a6a42', 4); const b = R.part(ci(48, 54, 43), g, { d: 14, hw: 1.6 }); R.fill(ci(40, 46, 26), shade(g, 0.35), { a: 0.5, clip: b }); R.line(P().ell(48, 54, 14, 43).ell(48, 54, 32, 43).ell(48, 54, 43, 14).ell(48, 54, 43, 32).m(48, 11).l(48, 97).m(5, 54).l(91, 54), '#4b3621', 5, { u: true, clip: b }); R.line(P().ell(48, 54, 14, 43).ell(48, 54, 32, 43).ell(48, 54, 43, 14).ell(48, 54, 43, 32).m(48, 11).l(48, 97).m(5, 54).l(91, 54), T2(o, '#b59a68'), 3, { u: true, clip: b }); glint(R, P().ell(30, 34, 9, 5, false, -0.8), 0.75, b); glint(R, P().m(76, 78).q(68, 90, 54, 92).q(66, 84, 72, 74).z(), 0.3, b); return; }
  const c = T(o, '#c9a24a'); rope(R, P().m(4, 88).c(20, 70, 26, 60, 44, 52), '#4f7f8c', 6); const b = R.part(P(-0.6, 52, 46).ell(52, 46, 44, 29), c, { d: 11, hw: 1.7 }); R.line(P(-0.6, 52, 46).m(36, 17).c(28, 30, 28, 62, 36, 75).m(68, 17).c(76, 30, 76, 62, 68, 75), shade(c, -0.45), 1.6, { a: 0.7, clip: b }); mark(R, o.mark || '7', 54, 45, 12, shade(c, -0.6), { rot: -0.6, clip: b }); R.part(P(-0.6, 52, 46).ell(94, 46, 4, 9), '#23292a', { d: 1 }); rope(R, P().m(88, 22).c(94, 14, 96, 8, 98, 2), '#4f7f8c', 6);
}};
D.ga_fender = { w: 54, h: 128, draw(R, W, H, o) { // boat fender
  const c = T(o, '#d3d4c8'), e = T2(o, '#3a5f86'); rope(R, P().m(27, 14).c(27, 8, 20, 8, 19, 3).m(27, 118).l(27, 124), '#c9b98e', 6); const b = R.part(P().m(20, 12).l(34, 12).c(36, 20, 50, 22, 50, 38).l(50, 96).c(50, 112, 36, 114, 34, 122).l(20, 122).c(18, 114, 4, 112, 4, 96).l(4, 38).c(4, 22, 18, 20, 20, 12).z(), c, { d: 12, hw: 1.7 }); R.fill(P().rect(0, 8, 54, 20).rect(0, 106, 54, 20), e, { clip: b }); R.line(many(4, (s, i) => s.m(12 + i * 10, 32).l(12 + i * 10, 102)), shade(c, -0.4), 1.6, { a: 0.55, clip: b }); R.fill(ci(27, 17, 3.6).circ(27, 117, 3.6), INK); R.fill(el(38, 76, 8, 13).ell(14, 58, 4, 8), INK, { a: 0.25, clip: b });
}};
D.ga_stickf = { w: 34, h: 130, rot: [PI / 4], draw(R, W, H, o) { // hand-made stick float
  R.tube(pl(17, 112, 17, 127), SD, 2.4); R.part(po([14, 56, 20, 56, 18.6, 114, 15.4, 114]), '#c2a566', { d: 2 }); const b = R.part(P().m(14, 30).c(4, 46, 4, 74, 14, 88).l(20, 88).c(30, 74, 30, 46, 20, 30).z(), T(o, '#a8402e'), { d: 7, hw: 1.6 }); R.fill(P().rect(0, 50, 34, 4).rect(0, 57, 34, 3).rect(0, 70, 34, 6), T2(o, C.gold), { clip: b }); R.part(rr(14.4, 2, 5.2, 30, 2), '#e4ddcc', { d: 2 }); R.fill(P().rect(14, 4, 6, 6).rect(14, 17, 6, 5), '#ff6a3a'); R.line(ci(17, 124, 2.6), SL, 1.2); glint(R, P().m(10, 46).q(7, 60, 11, 74).l(13, 74).q(10, 60, 13, 44).z(), 0.5, b);
}};
D.ga_rope = { w: 104, h: 92, v: 3, draw(R, W, H, o) { // mooring coil, hank, heaving line with its knot
  const v = o.v | 0, c = T(o, ['#c2a975', '#6d4a30', '#d3cdb8'][v]);
  if (v === 0) { rope(R, el(50, 62, 43, 24), shade(c, -0.22), 12); rope(R, el(50, 50, 43, 24), shade(c, -0.08), 12); rope(R, el(50, 37, 43, 24), c, 12); rope(R, el(50, 37, 30, 14), shade(c, -0.1), 10); R.fill(el(50, 38, 22, 8), '#141b1b'); rope(R, P().m(20, 76).c(34, 92, 70, 92, 98, 84), c, 11); R.part(rr(94, 76, 8, 14, 2), T2(o, '#a8402e'), { d: 2 }); return; }
  if (v === 1) { rope(R, many(5, (s, i) => s.ell(50, 46, 44 - i * 4.4, 38 - i * 5)), c, 5.4); R.part(rr(41, 4, 19, 84, 5), shade(c, -0.15), { d: 6 }); R.line(many(13, (s, i) => s.m(41, 9 + i * 6.4).l(60, 5 + i * 6.4)), OUTLINE, 1.6, { a: 0.55 }); rope(R, P().m(56, 86).c(66, 92, 78, 82, 88, 90), c, 5.4); return; }
  rope(R, P().ell(38, 50, 33, 34), shade(c, -0.2), 6); rope(R, P().ell(38, 50, 25, 26).ell(39, 50, 17, 18), c, 6); rope(R, P().m(62, 28).c(74, 6, 88, 18, 84, 40), c, 6); R.part(ci(82, 60, 19), T2(o, '#a8402e'), { d: 8, hw: 1.6 }); const k = T2(o, '#a8402e'); R.line(many(3, (s, i) => s.m(66, 53 + i * 6).q(76, 49 + i * 6, 84, 54 + i * 6).m(84 + i * 5, 44).q(80 + i * 5, 58, 85 + i * 4, 76)), shade(k, -0.55), 2, { clip: ci(82, 60, 19) });
}};
D.ga_anch = { w: 92, h: 100, v: 2, draw(R, W, H, o) { // stocked anchor, grapnel
  const v = o.v | 0, c = T(o, ['#59636a', '#7d8784'][v]);
  R.tube(ci(46, 9, 6.4), SL, 3.6);
  if (!v) { R.part(P().m(4, 56).c(10, 84, 30, 96, 46, 99).c(62, 96, 82, 84, 88, 56).l(78, 64).c(74, 76, 62, 84, 51, 86).l(41, 86).c(30, 84, 18, 76, 14, 64).z(), c, { d: 5, hw: 1.7 }); R.part(po([1, 52, 14, 46, 22, 70, 12, 68], 2).rp([91, 52, 78, 46, 70, 70, 80, 68], 2), shade(c, 0.1), { d: 4, hw: 1.5 }); R.part(po([42, 14, 50, 14, 52, 92, 40, 92], 2), c, { d: 4, hw: 1.6 }); R.tube(pl(14, 26, 78, 26), T2(o, C.wood), 8); R.part(ci(13, 26, 5.4).circ(79, 26, 5.4), shade(c, 0.1), { d: 2 }); R.fill(el(47, 60, 3, 12).ell(26, 84, 7, 3), C.rust, { a: 0.6 }); return; }
  R.tube(P().m(46, 78).c(38, 74, 34, 62, 34, 52).m(46, 78).c(54, 74, 58, 62, 58, 52), shade(c, -0.3), 6); R.part(po([42, 14, 50, 14, 51, 82, 41, 82], 2), c, { d: 4, hw: 1.6 }); R.tube(P().m(46, 82).c(26, 98, 6, 84, 8, 56).m(46, 82).c(66, 98, 86, 84, 84, 56), c, 7.5); R.part(po([1, 60, 8, 42, 15, 60], 1).rp([77, 60, 84, 42, 91, 60], 1), shade(c, 0.1), { d: 3, hw: 1.5 }); R.part(rr(37, 74, 18, 16, 3), shade(c, 0.05), { d: 4 }); rope(R, P().m(46, 4).c(56, -4, 72, 6, 74, 24), T2(o, '#c2a975'), 5);
}};
D.ga_freel = { w: 104, h: 96, draw(R, W, H, o) { // fishing reel
  const c = T(o, '#3a4a58'); R.part(rr(20, 84, 58, 9, 4), SD, { d: 3 }); R.part(rr(40, 74, 16, 13, 2), SD, { d: 3 }); R.part(ci(46, 44, 40), c, { d: 9, hw: 1.7 }); R.part(ci(46, 44, 31), T2(o, C.gold), { d: 4, hw: 1.5 }); R.part(ci(46, 44, 26), shade(c, 0.05), { d: 5 }); R.fill(many(6, (s, i) => s.circ(46 + 18 * cos(i * TAU / 6), 44 + 18 * sin(i * TAU / 6), 4)), '#121a1c', { a: 0.85 }); mark(R, o.mark || 'fish', 46, 44, 9, T2(o, C.gold));
  R.part(P(0.5, 66, 50).rp([62, 45, 100, 46, 100, 55, 62, 56], 4), SL, { d: 4, hw: 1.5, ao: 0.5 }); R.part(P(0.5, 66, 50).circ(66, 50, 9), C.gold, { d: 4 }); R.part(ci(94, 68, 9.6), '#23292a', { d: 4, hw: 1.5 }); R.line(P().m(10, 26).c(4, 14, 0, 6, 0, 0), C.bone, 1.2);
}};
D.ga_lure = { w: 130, h: 64, v: 2, rot: [-0.55], draw(R, W, H, o) { // carved lure, squid jig
  const v = o.v | 0, c = T(o, ['#5d8c96', '#c25a7a'][v]);
  const hk = (x, y) => R.tube(P().m(x, y).l(x, y + 9).c(x, y + 20, x - 12, y + 18, x - 11, y + 9).m(x, y + 9).c(x, y + 20, x + 12, y + 18, x + 11, y + 9), SL, 2.2);
  if (!v) { hk(46, 40); hk(84, 40); R.tube(ci(121, 24, 4), SL, 2.2); R.part(po([106, 32, 122, 46, 112, 48, 100, 38], 2), '#c3d8d2', { d: 2, alpha: 0.85 }); const b = R.part(P().m(4, 24).c(30, 4, 84, 2, 116, 22).c(118, 30, 100, 44, 74, 45).c(44, 46, 20, 38, 4, 24).z(), '#cdbf9c', { d: 6, hw: 1.7 }); R.fill(P().m(0, 0).l(130, 0).l(130, 18).c(90, 30, 40, 26, 0, 26).z(), c, { clip: b }); R.fill(many(7, (s, i) => s.poly([22 + i * 11, 8, 27 + i * 11, 8, 23 + i * 11, 24, 20 + i * 11, 24])), INK, { a: 0.5, clip: b }); R.part(ci(101, 21, 5.6), C.gold, { d: 2 }); R.fill(ci(101, 21, 2.8), INK); R.line(P().m(90, 14).q(84, 26, 90, 40), '#a8402e', 2.4, { clip: b }); return; }
  R.tube(P().m(12, 30).l(4, 30).m(6, 30).c(-4, 24, -2, 16, 6, 15).m(6, 30).c(-4, 36, -2, 46, 6, 46).m(10, 30).c(2, 22, 6, 12, 14, 12).m(10, 30).c(2, 38, 6, 50, 14, 50), SL, 2); const b = R.part(P().m(10, 32).c(30, 20, 60, 8, 92, 12).c(112, 14, 124, 24, 126, 28).c(112, 40, 90, 44, 70, 42).c(48, 40, 28, 36, 10, 32).z(), c, { d: 7, hw: 1.7 }); R.line(many(12, (s, i) => s.m(20 + i * 7, 6).l(26 + i * 7, 46)), '#f0c8d0', 1, { a: 0.5, clip: b }); R.fill(P().m(10, 32).c(48, 40, 90, 46, 126, 28).l(126, 60).l(10, 60).z(), '#e8dcc0', { a: 0.75, clip: b }); R.part(po([88, 38, 102, 38, 98, 54, 88, 52], 2), SD, { d: 3 }); R.part(P().m(66, 34).c(56, 38, 46, 46, 42, 54).c(56, 52, 66, 46, 74, 38).z(), T2(o, '#c9a24a'), { d: 2 }); R.part(ci(110, 23, 5), C.gold, { d: 2 }); R.fill(ci(110, 23, 2.6), INK);
}};
D.ga_hooks = { w: 84, h: 100, draw(R, W, H, o) { // card of fish hooks
  const t = () => P(-0.08, 42, 50); R.part(t().rr(6, 3, 72, 94, 2).circ(42, 10, 3.4, true), T(o, '#cfc09a'), { d: 5, hw: 1.5 }); R.part(t().rr(6, 18, 72, 17, 0), T2(o, '#a8402e'), { d: 2, line: false }); mark(R, o.mark || 'fish', 42, 27, 9, C.bone, { rot: -0.08 }); R.tube(many(3, (s, i) => { const x = 20 + i * 21, l = 42 + i * 0; s.m(x + 6, l).l(x + 6, l + 28).c(x + 6, l + 46, x - 10, l + 44, x - 9, l + 28).l(x - 4, l + 34); }, t()), '#59656a', 3.2); R.part(t().rr(10, 48, 64, 6, 1), '#d8b98a', { d: 1.4 });
}};
D.ga_sink = { w: 100, h: 88, draw(R, W, H, o) { // lead sinkers
  const c = T(o, '#7b848a'); for (const [x, y, a, k] of [[24, 14, -0.25, 1], [72, 20, 0.35, 0.84], [48, 38, 0.02, 1]]) { const t = () => P(a, x, y, k); R.tube(t().circ(x, y, 5), C.brass, 2.6); const b = R.part(t().m(x - 5, y + 5).l(x + 5, y + 5).c(x + 10, y + 20, x + 19, y + 28, x + 18, y + 37).c(x + 16, y + 48, x - 16, y + 48, x - 18, y + 37).c(x - 19, y + 28, x - 10, y + 20, x - 5, y + 5).z(), c, { d: 8, hw: 1.7, ao: 0.4 }); mark(R, k === 1 ? '20' : '12', t()._x(x, y + 34), t()._y(x, y + 34), 7, '#3d464b', { rot: a, clip: b }); }
}};
D.ga_net = { w: 150, h: 84, draw(R, W, H, o) { // casting net spread from its ring, leads along the hem
  const c = T(o, '#5f9484'), cone = () => P().m(38, 30).c(70, 22, 100, 6, 128, 4).c(144, 20, 146, 58, 132, 78).c(100, 76, 66, 52, 38, 42).z(); rope(R, P().ell(18, 54, 14, 20).ell(19, 54, 7, 12), '#c9b98e', 5);
  const b = R.part(cone(), shade(c, -0.55), { d: 7, hw: 1.2 }); R.line(many(9, (s, i) => s.m(36, 31 + i * 1.3).q(86, 22 + i * 4.6, 134, 1 + i * 9.6)), c, 1.5, { clip: b }); R.line(many(9, (s, i) => s.m(46 + i * 10.4, 25 - i * 2.6).q(52 + i * 11.4, 36 + i * 0.6, 46 + i * 10.2, 47 + i * 3.8)), c, 1.4, { clip: b }); R.line(P().m(60, 28).q(96, 24, 134, 24).m(58, 40).q(96, 46, 136, 60), '#0f1a18', 3, { a: 0.35, clip: b });
  rope(R, P().m(128, 4).c(145, 20, 147, 58, 132, 78), '#c9b98e', 4.4); R.part(many(7, (s, i) => { const a = -0.92 + i * 0.31; s.ell(124 + 18 * cos(a * 1.1), 41 + 44 * sin(a), 4.4, 5.6, false, a * 0.5); }), '#8b949a', { d: 2, hw: 1.4 }); rope(R, P().m(22, 36).c(26, 22, 34, 24, 40, 36), '#c9b98e', 5); R.part(ci(39, 36, 8.6).circ(39, 36, 4, true), C.brass, { d: 3, hw: 1.4 });
}};
D.ga_lantern = { w: 62, h: 118, draw(R, W, H, o) { // ship's lantern
  const c = T(o, C.brass), g = T2(o, '#e8c98a'); R.glow(31, 66, 44, g, 0.4); R.tube(P().m(14, 26).c(10, -4, 52, -4, 48, 26), SD, 4); R.part(rr(23, 12, 16, 9, 3), shade(c, -0.1), { d: 3 }); R.part(po([18, 20, 44, 20, 54, 38, 8, 38], 2), c, { d: 5, hw: 1.6 }); const b = R.part(P().m(12, 40).c(8, 52, 8, 78, 12, 92).l(50, 92).c(54, 78, 54, 52, 50, 40).z(), g, { d: 7, hw: 1.6 }); R.line(many(8, (s, i) => s.m(8, 46 + i * 6).l(54, 46 + i * 6)), shade(g, -0.35), 1.2, { a: 0.55, clip: b }); R.fill(P().ell(31, 68, 6, 13), '#fff0c8', { a: 0.9 });
  R.tube(pl(9, 40, 9, 94).m(53, 40).l(53, 94), c, 3.6); R.part(rr(6, 36, 50, 6, 2).rr(6, 90, 50, 7, 2), c, { d: 2 }); R.part(po([10, 97, 52, 97, 56, 114, 6, 114], 3), shade(c, -0.08), { d: 5, hw: 1.5 }); R.part(rr(20, 101, 22, 9, 1), '#e4ddcc', { d: 1 }); mark(R, o.mark || 'anchor', 31, 105.4, 4, INK);
}};
D.ga_siglamp = { w: 136, h: 86, draw(R, W, H, o) { // signal lamp with its shutter
  const c = T(o, '#59686c'); R.glow(48, 40, 56, '#fff0c8', 0.35); R.tube(P().m(20, 46).c(20, 96, 78, 96, 78, 46), SD, 6); R.part(rr(38, 78, 24, 8, 2), DK, { d: 2 }); R.part(po([54, 6, 104, 12, 116, 24, 116, 54, 104, 66, 54, 74], 5), c, { d: 10, hw: 1.6 }); R.fill(many(4, (s, i) => s.rr(88 + i * 6, 22, 3, 30, 1.5)), '#161d1d', { a: 0.7 }); R.tube(P().m(112, 24).c(134, 18, 136, 60, 114, 54), '#2d3331', 7); R.part(P().ell(48, 40, 38, 38), shade(c, 0.12), { d: 6, hw: 1.8 }); const g = R.part(P().ell(48, 40, 31, 31), '#f0e2b0', { d: 5, inset: true });
  R.part(many(5, (s, i) => s.rr(14, 14 + i * 11.6, 68, 3.8, 1)), '#3a4446', { d: 2, clip: g }); R.line(pl(48, 9, 48, 71), '#3a4446', 3); R.part(rr(80, 0, 26, 9, 3), T2(o, '#a8402e'), { d: 3 });
}};
D.ga_bell = { w: 94, h: 100, draw(R, W, H, o) { // ship's bell
  const c = T(o, C.gold); R.tube(P().m(47, 12).c(36, -2, 58, -2, 47, 12), shade(c, -0.2), 5); R.part(rr(38, 10, 18, 11, 3), shade(c, -0.1), { d: 3 }); rope(R, pl(47, 84, 47, 99), '#e4ddcc', 6); R.part(ci(47, 84, 8), SD, { d: 3 }); const b = R.part(P().m(28, 20).c(34, 14, 60, 14, 66, 20).c(74, 30, 72, 58, 88, 74).l(92, 84).l(2, 84).l(6, 74).c(22, 58, 20, 30, 28, 20).z(), c, { d: 14, hw: 1.9 }); R.line(P().m(22, 40).q(47, 47, 72, 40).m(20, 46).q(47, 53, 74, 46).m(8, 74).q(47, 84, 86, 74), shade(c, -0.5), 1.8, { a: 0.75, clip: b }); mark(R, o.mark || 'anchor', 47, 62, 9, shade(c, -0.55), { a: 0.85 }); glint(R, P().m(32, 24).c(26, 40, 28, 54, 18, 70).l(26, 70).c(34, 54, 32, 40, 38, 23).z(), 0.55, b);
}};
D.ga_charts = { w: 150, h: 82, draw(R, W, H, o) { // rolled sea charts
  const c = T(o, '#d9cda6'); R.part(po([60, 40, 140, 30, 148, 70, 66, 80], 1), c, { d: 3, hw: 1.4 }); R.line(P().m(76, 48).c(90, 40, 98, 58, 112, 48).c(122, 42, 130, 54, 142, 46).m(80, 62).c(96, 56, 106, 70, 120, 60), T2(o, '#4f7f8c'), 1.8); R.fill(star(126, 60, 9, 1.6), '#a8402e'); for (const [x, y, a, k] of [[62, 20, 0.05, -0.12], [56, 38, -0.14, 0], [54, 56, 0.1, -0.06]]) { const t = () => P(a, x, y); R.part(t().rr(x - 52, y - 11, 100, 21, [5, 5, 5, 5]), shade(c, k), { d: 7, hw: 1.6 }); R.part(t().ell(x + 47, y - 0.5, 5.4, 10.5), shade(c, k + 0.15), { d: 2 }); R.line(t().ell(x + 47, y - 0.5, 3, 6.4), '#6d5a35', 1.4); } R.part(rr(30, 8, 9, 60, 2), T2(o, '#4f7f8c'), { d: 3, ao: 0.4 });
}};
D.ga_pulley = { w: 74, h: 108, draw(R, W, H, o) { // wooden block
  const c = T(o, '#8a5a34'); R.tube(P().m(37, 20).c(20, 14, 24, -2, 37, 1).c(50, -2, 54, 14, 37, 20), SD, 5.6); rope(R, P().m(24, 66).c(20, 84, 24, 96, 14, 108).m(50, 66).c(54, 86, 48, 98, 58, 110), '#d3c7a0', 7); R.part(P().m(37, 14).c(68, 18, 76, 44, 68, 68).c(62, 88, 12, 88, 6, 68).c(-2, 44, 6, 18, 37, 14).z(), c, { d: 11, hw: 1.7 }); R.part(rr(31, 13, 12, 72, 2), SD, { d: 3 }); R.part(ci(37, 50, 15), T2(o, C.brass), { d: 5, hw: 1.6, ao: 0.4 }); R.part(po(ngon(37, 50, 7, 6)), SL, { d: 3 }); R.line(P().m(14, 32).c(10, 46, 12, 60, 18, 72).m(60, 30).c(66, 46, 64, 60, 58, 74), shade(c, -0.5), 1.2, { a: 0.7 });
}};
D.ga_prop = { w: 104, h: 100, draw(R, W, H, o) { // propeller
  const c = T(o, '#b98a3e'); for (let i = 0; i < 3; i++) { const t = () => P(i * TAU / 3 + 0.2, 52, 53); const b = R.part(t().m(46, 44).c(22, 34, 22, 6, 46, 1).c(74, -2, 80, 22, 60, 44).z(), shade(c, [0.08, -0.12, -0.02][i]), { d: 8, hw: 1.9 }); R.line(t().m(52, 42).c(46, 28, 44, 16, 50, 5), shade(c, -0.45), 1.3, { a: 0.6, clip: b }); } R.part(ci(52, 53, 16), c, { d: 6, hw: 1.7, ao: 0.4 }); R.part(ci(52, 53, 9), SD, { d: 3 }); R.fill(ci(52, 53, 5).rect(50.4, 46, 3.2, 4), '#141b1b'); R.fill(el(30, 82, 6, 3).ell(78, 30, 4, 6), '#4f8a7a', { a: 0.5 });
}};
D.ga_cleat = { w: 128, h: 66, draw(R, W, H, o) { // mooring cleat
  const c = T(o, '#8a9492'); R.part(P().m(24, 64).c(26, 52, 34, 52, 38, 40).l(90, 40).c(94, 52, 102, 52, 104, 64).z().m(56, 58).l(72, 58).l(74, 44).l(54, 44).z(), c, { d: 5, hw: 1.6 }); R.part(P().m(4, 18).c(4, 8, 16, 8, 30, 14).c(46, 18, 82, 18, 98, 14).c(112, 8, 124, 8, 124, 18).c(124, 30, 104, 36, 90, 42).l(38, 42).c(24, 36, 4, 30, 4, 18).z(), shade(c, 0.08), { d: 8, hw: 1.8 }); R.fill(ci(33, 58, 3).circ(95, 58, 3), INK); rope(R, P().m(78, 9).c(72, 22, 62, 32, 50, 44), T2(o, '#4f7f8c'), 9); rope(R, P().m(48, 48).c(40, 58, 22, 50, 4, 60), T2(o, '#4f7f8c'), 9);
}};
