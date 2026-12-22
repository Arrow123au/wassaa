// FOGLINE — item icons of js/data/cat/goods_b.js: household things, cloth, office, jewellery, art, documents, collectables,
// toys, sport, souvenirs. Every variant of a form is a drawing of its own; tint, tint2 and mark tell series apart.
import {
  D, P, C, OUTLINE, TAU, shade, tintOr, crescent, star, lathe, label, mark, word, glint, screw, stitch, weaveTex, stippleTex, grooveTex, hash,
} from './iconkit.js';

/** Register a form with one drawing (R, o) per variant. */
const form = (key, w, h, list, more) => { D['gb_' + key] = { w, h, v: list.length, ...more, draw(R, W, H, o) { list[(o.v | 0) % list.length](R, o); } }; };
const T = (o, c) => tintOr(o.tint, c), T2 = (o, c) => tintOr(o.tint2, c);
const K = '#1b1f1e', RED = '#b03a2c', WHITE = '#dfd9c8', GOLD = C.gold;
const HOLE = { d: 0, hl: 0.5, hw: 0.8, inset: true, line: false, out: false, grad: false };
const IN = { d: 0, hl: 0.5, hw: 0.8, inset: true, out: false };           // sunken window
const ON = { d: 1.6, hw: 0.8, out: false };                              // small thing lying on another
const poly = (p, r) => P().rp(p, r || 0);
const lat = (cx, prof, r) => P().rp(lathe(cx, prof), r || 0);
/** Ring of n points: f(cos, sin, i). */
const round = (n, f, a0 = -Math.PI / 2) => { for (let i = 0; i < n; i++) f(Math.cos(a0 + i * TAU / n), Math.sin(a0 + i * TAU / n), i); };
/** Lines of unreadable writing. */
function txt(R, x, y, w, n, step, clip, a = 0.5, rot = 0, col = C.ink) {
  const s = P(rot, x, y);
  for (let i = 0; i < n; i++) s.m(x, y + i * step).l(x + w * (i === n - 1 ? 0.55 : 0.82 + 0.18 * hash(i + w)), y + i * step);
  R.line(s, col, Math.max(1, R.lod * 0.016), { a, clip });
}
/** A chain or beaded string along a path. */
function chain(R, path, col, w = 4) {
  R.tube(path, col, w);
  R.line(path, OUTLINE, w * 0.55, { u: true, dash: [w * 0.5, w * 1.1], a: 0.6, cap: 'butt' });
}
/** Emblems: a flying crane and a curling wave of our own, everything else from the kit. */
function emb(R, m, cx, cy, r, col, o = {}) {
  if (m !== 'crane' && m !== 'wave') { mark(R, m, cx, cy, r, col, o); return; }
  const s = P(o.rot || 0, 0, 0, r / 10, cx, cy);
  if (m === 'crane') s.m(-11, 5).l(-4.4, 2.2).c(-8, -1, -9, -6, -7.4, -11).c(-4, -8, 0, -5, 1.6, -0.8).c(4, -2, 5, -5.4, 7.2, -6.2).l(11, -5.4).l(7.8, -4).c(6.6, -0.6, 5, 2.2, 2, 3.6).c(4.4, 5, 6.6, 7.6, 7.4, 11).c(2, 9.6, -1.4, 7.6, -2.8, 4.8).l(-10.6, 7.4).z();
  else s.m(-11, 8).c(-9, -3, -3, -10, 4, -8).c(9, -6.6, 11, -2, 8.6, 1.8).c(7.6, -1.6, 4.4, -2.8, 2.6, -0.6).c(0.6, 2.4, 4, 7, 11, 8).z().circ(-3.4, 3, 1.5, true);
  R.fill(s, col, { a: o.a, clip: o.clip });
}
/** Little pictures on photographs, paintings, stamps, globes. All flat fills inside the box x y w h. */
function scene(R, m, x, y, w, h, clip, old) {
  const S = () => P(0, 0, 0, 1), X = (u) => x + u * w, Y = (v) => y + v * h, k = Math.min(w, h);
  const pg = (p) => { const q = []; for (let i = 0; i < p.length; i += 2) q.push(X(p[i]), Y(p[i + 1])); return S().poly(q); };
  const f = (s, c, a) => R.fill(s, c, { clip, a });
  const bg = (c) => f(S().rect(x, y, w, h), c);
  switch (m) {
    case 'port':
      bg('#c8a878'); f(S().circ(X(0.78), Y(0.3), k * 0.12), '#e8cf94'); f(pg([0, 0.72, 1, 0.72, 1, 1, 0, 1]), '#3f666c');
      f(pg([0.12, 0.74, 0.2, 0.22, 0.26, 0.22, 0.24, 0.42, 0.42, 0.42, 0.42, 0.74, 0.36, 0.74, 0.36, 0.5, 0.23, 0.5, 0.19, 0.74]), '#7a2f26');
      f(pg([0.08, 0.2, 0.8, 0.12, 0.8, 0.2, 0.08, 0.3]), '#7a2f26'); f(pg([0.5, 0.56, 0.96, 0.56, 0.96, 0.74, 0.5, 0.74]), '#2f4a55'); f(pg([0.5, 0.56, 0.66, 0.56, 0.66, 0.74, 0.5, 0.74]), '#b8683a'); break;
    case 'flar':
      bg('#46505a'); f(pg([0, 0.55, 1, 0.35, 1, 1, 0, 1]), '#7d5a4c', 0.8); f(pg([0.68, 0.3, 0.74, 0.3, 0.8, 0.86, 0.62, 0.86]), '#1d2527');
      f(S().m(X(0.71), Y(0.02)).q(X(0.9), Y(0.2), X(0.71), Y(0.32)).q(X(0.56), Y(0.2), X(0.71), Y(0.02)).z(), '#ec8a3c'); f(pg([0.06, 0.56, 0.34, 0.56, 0.34, 0.86, 0.06, 0.86]), '#a9b3ab');
      f(pg([0.38, 0.66, 0.58, 0.66, 0.58, 0.86, 0.38, 0.86]), '#8a968f'); f(pg([0, 0.84, 1, 0.84, 1, 1, 0, 1]), '#1d2527'); break;
    case 'ship':
      bg('#a7b7ad'); f(pg([0, 0.7, 1, 0.7, 1, 1, 0, 1]), '#3d6068'); f(pg([0.36, 0.36, 0.7, 0.36, 0.7, 0.54, 0.36, 0.54]), '#e0d9c5'); f(pg([0.48, 0.14, 0.6, 0.14, 0.6, 0.38, 0.48, 0.38]), '#a5402f');
      f(pg([0.06, 0.52, 0.96, 0.52, 0.84, 0.78, 0.16, 0.78]), '#263237'); f(pg([0.12, 0.7, 0.88, 0.7, 0.84, 0.78, 0.16, 0.78]), '#8e3f2f'); break;
    case 'lite':
      bg('#38525f'); f(pg([0.52, 0.2, 0, 0, 0, 0.36]), '#e9d794', 0.75); f(pg([0, 0.74, 1, 0.74, 1, 1, 0, 1]), '#234049'); f(pg([0.38, 1, 0.48, 0.72, 0.86, 0.68, 1, 0.84, 1, 1]), '#4a4336');
      f(pg([0.54, 0.26, 0.68, 0.26, 0.74, 0.74, 0.48, 0.74]), '#e4ddca'); f(pg([0.52, 0.44, 0.7, 0.44, 0.72, 0.56, 0.5, 0.56]), '#a93e30'); f(pg([0.53, 0.12, 0.69, 0.12, 0.69, 0.26, 0.53, 0.26]), '#e9c55c'); break;
    case 'fog':
      bg('#87958f'); f(pg([0.1, 0.2, 0.3, 0.2, 0.3, 0.8, 0.1, 0.8]), '#5c6a66'); f(pg([0.62, 0.34, 0.9, 0.34, 0.9, 0.8, 0.62, 0.8]), '#667470');
      f(S().circ(X(0.46), Y(0.44), k * 0.08).rr(X(0.46) - k * 0.09, Y(0.44) + k * 0.1, k * 0.18, k * 0.34, k * 0.05), '#28302f'); f(pg([0, 0.62, 0.4, 0.56, 1, 0.66, 1, 1, 0, 1]), '#dfe6de', 0.85); break;
    case 'face':
      bg('#7c7458'); f(S().ell(X(0.5), Y(1.02), w * 0.36, h * 0.36), '#2f3f49'); f(pg([0.42, 0.6, 0.58, 0.6, 0.5, 0.86]), '#e5dcc6'); f(S().ell(X(0.5), Y(0.4), k * 0.23, k * 0.25), '#2c2420');
      f(S().ell(X(0.5), Y(0.46), k * 0.17, k * 0.21), '#d6ac86'); break;
    case 'crew':
      bg('#94876a'); f(pg([0, 0, 1, 0, 1, 0.3, 0, 0.44]), '#5b6a66'); for (let i = 0; i < 4; i++) { const cx = X(0.16 + i * 0.23); f(S().rr(cx - w * 0.09, Y(0.52), w * 0.18, h * 0.6, k * 0.04).circ(cx, Y(0.4), k * 0.11), i % 2 ? '#2f3f49' : '#4a3a30'); } break;
    case 'mt':
      bg('#dcc697'); f(S().circ(X(0.72), Y(0.28), k * 0.13), '#b8442f'); f(pg([0, 0.86, 0.36, 0.2, 0.52, 0.48, 0.62, 0.38, 1, 0.86]), '#4c6260'); f(pg([0.26, 0.38, 0.36, 0.2, 0.47, 0.4, 0.38, 0.36, 0.33, 0.44]), '#ece5d2');
      f(pg([0, 0.8, 0.5, 0.72, 1, 0.8, 1, 1, 0, 1]), '#7d8b63'); break;
    case 'flwr':
      bg('#4a3d36'); f(pg([0, 0.8, 1, 0.8, 1, 1, 0, 1]), '#7a5a3c'); f(pg([0.4, 0.56, 0.6, 0.56, 0.66, 0.9, 0.34, 0.9]), '#7f9a98'); f(S().circ(X(0.34), Y(0.42), k * 0.13).circ(X(0.66), Y(0.44), k * 0.12), '#c9a24a');
      f(S().circ(X(0.5), Y(0.26), k * 0.16), '#b8523c'); break;
    case 'wall':   // the white tide on the horizon
      bg('#7fa0ae'); f(S().circ(X(0.2), Y(0.16), k * 0.1), '#eedaa0'); f(S().m(X(-0.05), Y(0.7)).l(X(-0.05), Y(0.44)).q(X(0.1), Y(0.3), X(0.24), Y(0.4)).q(X(0.4), Y(0.24), X(0.58), Y(0.36)).q(X(0.76), Y(0.2), X(1.05), Y(0.34)).l(X(1.05), Y(0.7)).z(), '#eef0e8');
      f(pg([0, 0.56, 1, 0.5, 1, 0.66, 0, 0.66]), '#c2cfca'); f(pg([0, 0.65, 1, 0.65, 1, 1, 0, 1]), '#2b4f5c'); f(pg([0.36, 0.72, 0.62, 0.72, 0.57, 0.8, 0.41, 0.8]), '#1c2526'); f(pg([0.46, 0.6, 0.51, 0.6, 0.51, 0.73, 0.46, 0.73]), '#1c2526'); break;
    case 'sea': default:
      bg('#b9c6b4'); f(S().circ(X(0.72), Y(0.26), k * 0.11), '#eedaa0'); f(pg([0, 0.55, 1, 0.55, 1, 1, 0, 1]), '#46757d'); f(pg([0, 0.76, 0.5, 0.7, 1, 0.8, 1, 1, 0, 1]), '#2f565f');
      f(pg([0.36, 0.2, 0.36, 0.6, 0.14, 0.6]), '#e8e0cc'); f(pg([0.4, 0.28, 0.58, 0.6, 0.4, 0.6]), '#c98b4a'); f(pg([0.12, 0.64, 0.62, 0.64, 0.54, 0.76, 0.2, 0.76]), '#7a3a2a');
  }
  if (old) R.fill(S().rect(x, y, w, h), '#8a6a3c', { a: 0.34, clip });
}
/** Cut stones. kind: round (side), step (top), cab, pear. */
function gem(R, kind, cx, cy, r, col, opt) {
  const q = (p) => p.map((v, i) => (i % 2 ? cy : cx) + v * r), hi = shade(col, 0.55), lo = shade(col, -0.42);
  let g;
  if (kind === 'step') {
    g = R.part(P().poly(q([-0.62, -1, 0.62, -1, 1, -0.62, 1, 0.62, 0.62, 1, -0.62, 1, -1, 0.62, -1, -0.62])), col, { d: r * 0.3, ...opt });
    R.fill(P().poly(q([-0.62, -1, 0.62, -1, 0.42, -0.56, -0.42, -0.56, -0.56, -0.42, -0.56, 0.42, -1, 0.62, -1, -0.62])), hi, { a: 0.6 });
    R.fill(P().poly(q([1, -0.62, 1, 0.62, 0.62, 1, -0.62, 1, -0.42, 0.56, 0.42, 0.56, 0.56, 0.42, 0.56, -0.42])), lo, { a: 0.7 });
    R.fill(P().poly(q([-0.4, -0.5, 0.1, -0.5, -0.5, 0.3, -0.5, -0.4])), '#ffffff', { a: 0.5 });
  } else if (kind === 'cab') {
    g = R.part(P().ell(cx, cy, r, r * 0.8), col, { d: r * 0.4, ...opt });
    R.fill(P().ell(cx + r * 0.2, cy + r * 0.3, r * 0.6, r * 0.34), hi, { a: 0.35, clip: g });
    glint(R, P().ell(cx - r * 0.35, cy - r * 0.36, r * 0.34, r * 0.18, false, -0.5), 0.75, g);
  } else if (kind === 'pear') {
    g = R.part(P().m(cx, cy - r * 1.25).c(cx + r * 0.3, cy - r * 0.6, cx + r, cy - r * 0.2, cx + r, cy + r * 0.3).c(cx + r, cy + r * 1.2, cx - r, cy + r * 1.2, cx - r, cy + r * 0.3).c(cx - r, cy - r * 0.2, cx - r * 0.3, cy - r * 0.6, cx, cy - r * 1.25).z(), col, { d: r * 0.35, ...opt });
    R.fill(P().poly(q([0, -1.2, -0.4, 0, 0, 0.5, -0.9, 0.5, -0.9, 0])), hi, { a: 0.5, clip: g });
    R.fill(P().poly(q([0, 0.5, 0.5, 0, 1, 0.3, 0.6, 1.2, -0.6, 1.2])), lo, { a: 0.55, clip: g });
    R.fill(P().poly(q([0, -0.6, 0.45, 0, 0, 0.5, -0.4, 0])), hi, { a: 0.45 });
  } else {
    g = R.part(P().poly(q([-1, -0.25, -0.55, -0.8, 0.55, -0.8, 1, -0.25, 0, 0.95])), col, { d: r * 0.22, ...opt });
    R.fill(P().poly(q([-0.55, -0.8, 0.55, -0.8, 0.32, -0.52, -0.32, -0.52])), '#ffffff', { a: 0.55 });
    R.fill(P().poly(q([-1, -0.25, -0.32, -0.52, 0, 0.95])), hi, { a: 0.55 });
    R.fill(P().poly(q([1, -0.25, 0.32, -0.52, 0, 0.95])), lo, { a: 0.65 });
    R.line(P().m(cx - r, cy - r * 0.25).l(cx + r, cy - r * 0.25), lo, 0.9, { a: 0.6 });
  }
  return g;
}

// ================================================================================================ household
form('kettle', 102, 90, [
  (R, o) => { // enamel kettle
    const c = T(o, '#a63f31');
    R.tube(P().m(24, 44).c(24, 0, 76, 0, 76, 44), C.steelD, 4);
    R.tube(P().m(37, 12.5).q(50, 8.5, 63, 12.5), '#3a2a20', 8);
    R.part(poly([70, 60, 90, 28, 100, 33, 86, 76], [4, 2, 2, 6]), shade(c, -0.08), { d: 4 });
    const b = R.part(P().m(28, 38).c(14, 42, 8, 62, 10, 80).q(11, 88, 18, 88).l(82, 88).q(89, 88, 90, 80).c(92, 62, 86, 42, 72, 38).z(), c, { d: 9 });
    R.part(P().ell(50, 39, 24, 6.5), shade(c, 0.1), { d: 3 });
    R.part(P().circ(50, 30, 5.5), '#3a2a20', { d: 2 });
    if (o.mark) emb(R, o.mark, 50, 66, 13, WHITE, { a: 0.85, clip: b });
    glint(R, P().m(19, 76).c(17, 62, 21, 53, 29, 47).c(24, 57, 24, 66, 25, 76).z(), 0.35, b);
  },
  (R, o) => { // cast-iron kettle with a studded belly
    const c = T(o, '#3d4242');
    R.tube(P().m(22, 46).c(16, -8, 84, -8, 78, 46), shade(c, 0.06), 5);
    R.part(poly([76, 52, 94, 34, 101, 40, 88, 68], [4, 2, 2, 6]), c, { d: 4 });
    const b = R.part(P().ell(50, 62, 39, 26), c, { d: 9 });
    const s = P(); for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - (r % 2); i++) s.circ(20 + i * 7.5 + (r % 2) * 3.7, 54 + r * 7, 1.9);
    R.fill(s, shade(c, 0.45), { a: 0.75, clip: b });
    R.part(P().rr(32, 82, 36, 7, 2), shade(c, -0.1), { d: 3 });
    R.part(P().ell(50, 40, 21, 6), shade(c, 0.12), { d: 2.5 });
    R.part(P().circ(50, 31, 5), C.brass, { d: 2 });
  },
  (R, o) => { // side-handled clay teapot
    const c = T(o, '#a4543a');
    R.part(poly([66, 48, 95, 30, 101, 42, 72, 66], [2, 5, 5, 2]), shade(c, -0.05), { d: 4.5 });
    R.part(poly([26, 50, 3, 32, 12, 26, 34, 42], [3, 2, 2, 3]), c, { d: 3 });
    const b = R.part(P().m(20, 44).c(4, 58, 10, 88, 30, 88).l(62, 88).c(84, 88, 88, 58, 72, 44).z(), c, { d: 9 });
    if (o.mark) emb(R, o.mark, 44, 66, 13, T2(o, '#e2cda0'), { a: 0.8, clip: b });
    R.part(P().ell(46, 42, 28, 8), shade(c, 0.08), { d: 3 });
    R.part(P().circ(46, 31, 6), shade(c, -0.05), { d: 2 });
    glint(R, P().ell(23, 60, 4, 10, false, 0.25), 0.3, b);
  },
]);
form('pot', 116, 96, [
  (R, o) => { // earthenware pot for the table
    const c = T(o, '#8c6a4a'), g = T2(o, '#e4d8bc');
    R.part(P().rr(2, 48, 20, 13, 5).rr(94, 48, 20, 13, 5), shade(c, -0.15), { d: 4 });
    const b = R.part(P().m(10, 46).l(106, 46).c(106, 76, 84, 94, 74, 94).l(42, 94).c(32, 94, 10, 76, 10, 46).z(), c, { d: 10 });
    R.fill(P().rect(8, 74, 100, 22), shade(c, -0.4), { a: 0.5, clip: b });
    const l = R.part(P().m(6, 48).c(12, 14, 104, 14, 110, 48).q(58, 56, 6, 48).z(), g, { d: 9 });
    R.line(P().m(12, 45).q(58, 54, 104, 45), shade(c, -0.1), 2.2, { clip: l });
    emb(R, o.mark || 'flower', 34, 35, 8.5, '#50707a', { clip: l }); emb(R, o.mark || 'flower', 83, 37, 7, '#50707a', { clip: l });
    R.part(P().rr(47, 8, 22, 15, 6), g, { d: 4 });
    glint(R, P().ell(50, 27, 14, 3, false, -0.06), 0.5, l);
  },
  (R, o) => { // pressure cooker
    const c = T(o, C.steel);
    R.part(poly([80, 34, 114, 30, 116, 42, 82, 48], [2, 5, 5, 2]), K, { d: 4 });
    R.part(P().rr(0, 38, 18, 10, 4), K, { d: 3 });
    const b = R.part(P().rr(10, 44, 80, 50, 8), c, { d: 11 });
    R.part(P().m(6, 46).c(10, 22, 90, 22, 94, 46).z(), shade(c, 0.12), { d: 6 });
    R.part(P().rr(6, 42, 88, 8, 3), shade(c, -0.12), { d: 3 });
    R.part(P().rr(43, 6, 14, 20, 4), K, { d: 4 });
    R.part(P().rr(39, 14, 22, 7, 2), T2(o, C.flare), { d: 2 });
    R.part(P().circ(74, 30, 4), C.brass, { d: 1.5 });
    glint(R, P().rr(20, 54, 7, 34, 3), 0.4, b);
    R.line(P().m(12, 80).l(88, 80), OUTLINE, 1, { a: 0.35, clip: b });
  },
]);
form('pan', 176, 82, [(R, o) => { // iron frying pan
  const c = T(o, '#343a3b');
  R.part(poly([90, 32, 170, 21, 176, 26, 174, 36, 96, 50], [3, 5, 4, 5, 3]), shade(c, 0.08), { d: 4 });
  R.fill(P().ell(166, 29, 4.5, 2.6, false, -0.12), OUTLINE, { a: 0.9 });
  R.part(P().ell(53, 45, 52, 35), c, { d: 8 });
  R.part(P().ell(53, 41, 48, 30), shade(c, 0.12), { d: 2 });
  const i = R.part(P().ell(53, 45, 41, 24), shade(c, -0.25), { d: 7, inset: true, hl: 0.5 });
  R.fill(P().ell(60, 50, 26, 13), '#6b4a34', { a: 0.4, clip: i });
  glint(R, crescent(53, 45, 36, 19, 5), 0.16, i);
}]);
form('mug', 88, 88, [
  (R, o) => { // enamel mug
    const c = T(o, WHITE), e = T2(o, '#2f4f66');
    R.part(P().ell(66, 50, 21, 22).ell(66, 50, 12.5, 13.5, true), c, { d: 4 });
    const b = R.part(poly([8, 14, 68, 14, 65, 84, 11, 84], [1, 1, 7, 7]), c, { d: 9 });
    R.part(P().ell(38, 14, 31, 8), e, { d: 1.5 });
    R.part(P().ell(38, 14.5, 26, 5.4), '#5a3a28', { d: 3, inset: true, out: false });
    emb(R, o.mark || 'anchor', 38, 51, 17, e, { clip: b });
    R.fill(P().poly([58, 84, 66, 74, 66, 85]), K, { a: 0.7, clip: b });
  },
  (R, o) => { // tall tea cup without a handle
    const c = T(o, '#6f8a86'), e = T2(o, '#e4dcc4');
    const b = R.part(poly([14, 10, 74, 10, 69, 78, 60, 88, 28, 88, 19, 78], [1, 1, 6, 3, 3, 6]), c, { d: 9 });
    R.fill(P().rect(0, 30, 90, 34), e, { clip: b, a: 0.95 });
    R.line(P().m(0, 26).l(90, 26).m(0, 68).l(90, 68), e, 1.4, { clip: b });
    R.part(P().ell(44, 10, 30, 7.5), shade(c, 0.12), { d: 1.5 });
    R.part(P().ell(44, 10.8, 25, 5), '#7f8a45', { d: 3, inset: true, out: false });
    emb(R, o.mark || 'wave', 44, 47, 15, '#33413f', { clip: b });
    glint(R, P().rr(20, 20, 4, 56, 2), 0.35, b);
  },
]);
form('bowl', 104, 82, [
  (R, o) => { // rice bowl
    const c = T(o, '#dcd6c4'), e = T2(o, '#3f5f7c');
    R.part(P().rr(36, 70, 32, 11, 3), c, { d: 3 });
    const b = R.part(P().m(4, 20).c(6, 54, 28, 74, 40, 74).l(64, 74).c(76, 74, 98, 54, 100, 20).z(), c, { d: 11 });
    const s = P(); for (let i = 0; i < 9; i++) s.m(6 + i * 11.5, 24).q(20 + i * 8, 50, 40 + i * 3, 74); R.line(s, e, 2.6, { u: true, clip: b, a: 0.85 });
    R.part(P().ell(52, 20, 49, 13), shade(c, 0.1), { d: 2 });
    R.part(P().ell(52, 21.5, 43, 9.5), c, { d: 6, inset: true, out: false });
    if (o.mark) emb(R, o.mark, 52, 22, 6, e);
  },
  (R, o) => { // lidded soup bowl
    const c = T(o, '#5b2a22'), e = T2(o, GOLD);
    R.part(P().rr(36, 71, 32, 10, 3), c, { d: 3 });
    const b = R.part(P().m(6, 38).c(8, 62, 30, 75, 42, 75).l(62, 75).c(74, 75, 96, 62, 98, 38).z(), c, { d: 10 });
    const l = R.part(P().m(4, 38).c(12, 10, 92, 10, 100, 38).q(52, 48, 4, 38).z(), shade(c, 0.06), { d: 8 });
    R.part(P().rr(38, 6, 28, 10, 4), c, { d: 3 });
    emb(R, o.mark || 'maple', 32, 30, 8, e, { clip: l }); emb(R, o.mark || 'maple', 70, 58, 10, e, { clip: b });
    glint(R, P().ell(30, 21, 14, 2.6, false, -0.3), 0.5, l);
  },
  (R, o) => { // stack of plates
    const c = T(o, '#d8d3c4'), e = T2(o, '#4e7a78');
    for (let i = 0; i < 4; i++) R.part(P().m(6, 58 - i * 10).c(14, 74 - i * 10, 30, 78 - i * 10, 52, 78 - i * 10).c(74, 78 - i * 10, 90, 74 - i * 10, 98, 58 - i * 10).z(), i % 2 ? shade(c, -0.1) : c, { d: 5 });
    R.part(P().ell(52, 28, 49, 19), c, { d: 4 });
    R.line(P().ell(52, 28, 43, 15.5), e, 2.6, { u: true });
    R.part(P().ell(52, 29, 30, 9.5), shade(c, -0.03), { d: 3, inset: true, out: false });
    if (o.mark) emb(R, o.mark, 52, 29, 7, e);
  },
  (R, o) => { // tea bowl mended with gold
    const c = T(o, '#35403c');
    R.part(P().rr(34, 71, 34, 10, 3), '#8a6b4c', { d: 3 });
    const b = R.part(P().m(8, 18).c(6, 46, 12, 74, 34, 75).l(70, 75).c(92, 74, 97, 46, 95, 16).z(), c, { d: 11 });
    R.fill(P().m(0, 60).q(30, 52, 50, 64).q(76, 72, 104, 54).l(104, 90).l(0, 90).z(), '#8a6b4c', { clip: b });
    R.part(P().ell(51.5, 17, 44, 12), shade(c, 0.12), { d: 2 });
    R.part(P().ell(51.5, 18.5, 38, 8.5), shade(c, -0.25), { d: 5, inset: true, out: false });
    R.line(P().pl([30, 26, 36, 40, 28, 52, 40, 75]).m(36, 40).pl([36, 40, 58, 46, 66, 62, 62, 75]).pl([58, 46, 78, 34, 82, 24]), GOLD, 3.4, { u: true, clip: b });
    R.line(P().pl([31, 27, 36, 40, 29, 51]), C.goldL, 1.3, { u: true, clip: b });
  },
]);
form('thermos', 54, 100, [
  (R, o) => { // vacuum flask with a cup lid
    const c = T(o, '#3f6a72'), e = T2(o, '#c9a24a');
    R.part(P().rr(12, 2, 30, 22, 5), '#b9b3a2', { d: 6 });
    R.part(P().rr(14, 22, 26, 7, 1), C.steel, { d: 2 });
    const b = R.part(poly([13, 27, 41, 27, 48, 36, 48, 98, 6, 98, 6, 36], [2, 2, 5, 5, 5, 5]), c, { d: 8 });
    R.fill(P().rect(0, 52, 54, 22), e, { clip: b, a: 0.9 }); R.line(P().m(0, 49).l(54, 49).m(0, 77).l(54, 77).m(18, 40).l(18, 98).m(36, 40).l(36, 98), e, 2, { u: true, clip: b, a: 0.8 });
    if (o.mark) emb(R, o.mark, 27, 63, 10, K, { clip: b });
    R.part(P().rr(5, 90, 44, 9, 3), C.steel, { d: 3 });
    glint(R, P().rr(11, 38, 4, 48, 2), 0.4, b);
  },
  (R, o) => { // pump pot
    const c = T(o, '#cfc6ae'), e = T2(o, '#b0503f');
    R.tube(P().m(6, 34).c(0, 2, 54, 2, 48, 34), C.steelD, 4);
    R.part(P().rr(1, 30, 13, 11, 3), K, { d: 3 });
    const b = R.part(P().rr(6, 36, 42, 60, 6), c, { d: 9 });
    R.part(poly([8, 22, 46, 22, 50, 38, 4, 38], [6, 6, 2, 2]), e, { d: 5 });
    R.part(P().rr(17, 14, 20, 11, 4), K, { d: 3 });
    emb(R, o.mark || 'flower', 27, 60, 12, e, { clip: b }); R.fill(P().circ(15, 78, 3).circ(38, 80, 3.4), '#6f8a5a', { clip: b });
    R.part(P().rr(4, 90, 46, 9, 3), e, { d: 3 });
    glint(R, P().rr(11, 42, 4, 44, 2), 0.45, b);
  },
]);
form('knife', 176, 58, [(R, o) => { // heavy fish knife
  const c = T(o, C.steelL);
  const b = R.part(P().m(68, 8).l(150, 14).c(162, 18, 170, 30, 175, 52).l(68, 50).z(), c, { d: 5 });
  R.fill(P().m(68, 38).l(150, 40).q(166, 46, 175, 52).l(68, 50).z(), '#e8ebe2', { a: 0.75, clip: b });
  R.part(P().rr(56, 12, 15, 25, 2), K, { d: 4 });
  R.part(poly([2, 11, 60, 13, 60, 36, 4, 38], [7, 1, 1, 7]), T2(o, '#b58f5e'), { d: 7 });
  R.line(P().m(6, 20).q(30, 18, 58, 21).m(6, 28).q(30, 31, 58, 28), OUTLINE, 0.8, { a: 0.3 });
  if (o.mark) emb(R, o.mark, 88, 25, 9, '#4c5555', { a: 0.8 });
  R.line(P().m(72, 11).l(146, 16), '#ffffff', 1, { a: 0.6 });
}]);
form('spoon', 100, 100, [
  (R, o) => { // ladle
    const c = T(o, C.steelL), a = -0.785, q = () => P(a, 30, 70);
    R.tube(q().m(34, 70).l(112, 70).q(120, 70, 120, 76), c, 6.5);
    R.part(P().ell(28, 72, 26, 22, false, -0.5), c, { d: 6 });
    R.part(P().ell(30, 69, 21, 15, false, -0.5), shade(c, -0.18), { d: 5, inset: true, out: false });
    glint(R, P().ell(22, 72, 7, 3, false, -0.9), 0.5);
    R.part(q().rr(74, 65, 28, 10, 4), T2(o, K), { d: 3 });
  },
  (R, o) => { // copper grater
    const c = T(o, C.copper), a = -0.785, q = () => P(a, 42, 58);
    R.part(q().rr(70, 51, 48, 14, 5), T2(o, '#8a6238'), { d: 5 });
    const b = R.part(q().rp([-8, 26, 60, 34, 76, 50, 76, 66, 60, 82, -8, 90], [8, 8, 3, 3, 8, 8]), c, { d: 7 });
    const t = q(); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) t.poly([1 + i * 8.5, 38 + j * 9.5, 6 + i * 8.5, 41 + j * 9.5, 1 + i * 8.5, 44 + j * 9.5]);
    R.fill(t, '#f0c69c', { a: 0.95, clip: b }); 
    R.line(q().rr(-3, 31, 66, 54, 4), OUTLINE, 1, { a: 0.4, clip: b });
  },
]);
form('cooker', 106, 96, [(R, o) => { // rice cooker
  const c = T(o, WHITE), e = T2(o, '#a8513e');
  R.tube(P().m(16, 34).c(16, 0, 90, 0, 90, 34), K, 6);
  const b = R.part(P().rr(6, 38, 94, 54, 12), c, { d: 11 });
  R.part(P().m(8, 42).c(10, 12, 96, 12, 98, 42).z(), shade(c, 0.05), { d: 7 });
  R.part(P().rr(4, 38, 98, 8, 3), C.steel, { d: 3 });
  R.part(P().rr(44, 11, 18, 9, 3), K, { d: 3 });
  R.part(P().rr(32, 58, 42, 28, 5), e, { d: 3, out: false });
  R.part(P().rr(46, 63, 14, 18, 3), K, { d: 3, out: false });
  R.fill(P().circ(39, 66, 3), '#ffb24a'); R.fill(P().circ(67, 66, 3), '#5d2a20');
  if (o.mark) emb(R, o.mark, 20, 70, 7, e);
  R.part(P().rr(14, 90, 16, 6, 2).rr(76, 90, 16, 6, 2), K, { d: 2 });
}]);
form('toaster', 124, 92, [
  (R, o) => { // pop-up toaster
    const c = T(o, C.steelL);
    R.part(P().rr(26, 4, 34, 44, 9), '#c08a4a', { d: 5 }); R.part(P().rr(66, 10, 34, 40, 9), '#a86f38', { d: 5 });
    R.part(P().rr(110, 36, 13, 9, 3), K, { d: 2 });
    const b = R.part(P().rr(8, 30, 104, 56, 15), c, { d: 11 });
    R.part(P().rr(20, 33, 84, 8, 4), K, { ...HOLE });
    R.part(P().rr(40, 54, 40, 18, 3), T2(o, RED), { d: 2, out: false });
    if (o.mark) emb(R, o.mark, 60, 63, 7, WHITE);
    R.part(P().rr(4, 82, 112, 9, 3), K, { d: 3 });
    glint(R, P().rr(16, 48, 6, 28, 3), 0.55, b);
  },
]);
form('efan', 88, 100, [(R, o) => { // electric fan
  const c = T(o, '#6f9a96');
  R.part(P().rr(39, 66, 10, 24, 2), C.steel, { d: 3 });
  R.part(poly([22, 86, 66, 86, 74, 99, 14, 99], [5, 5, 3, 3]), c, { d: 5 });
  R.part(P().circ(34, 93, 2.6).circ(44, 93, 2.6).circ(54, 93, 2.6), WHITE, { d: 1, out: false });
  R.part(P().circ(44, 38, 37), '#263231', { d: 0, hw: 1 });
  const bl = P(); round(3, (cx, sy, i) => { const a = -Math.PI / 2 + i * TAU / 3; bl.m(44, 38).c(44 + 40 * Math.cos(a - 0.75), 38 + 40 * Math.sin(a - 0.75), 44 + 44 * Math.cos(a + 0.35), 38 + 44 * Math.sin(a + 0.35), 44 + 12 * Math.cos(a + 0.85), 38 + 12 * Math.sin(a + 0.85)).z(); });
  R.part(bl, c, { d: 4, out: false });
  const w = P(); round(16, (x, y) => w.m(44 + 8 * x, 38 + 8 * y).l(44 + 36 * x, 38 + 36 * y)); w.circ(44, 38, 24); R.line(w, '#d5dad0', 0.9, { a: 0.55 });
  R.part(P().circ(44, 38, 38).circ(44, 38, 34, true), C.steelL, { d: 2 });
  R.part(P().circ(44, 38, 8), T2(o, WHITE), { d: 3 });
}]);
form('lamp', 62, 100, [
  (R, o) => { // desk lamp with a bell shade
    const c = T(o, '#3e6b52');
    R.glow(30, 50, 40, '#ffe0a0', 0.35);
    R.tube(P().m(34, 90).l(34, 56).c(34, 44, 46, 44, 46, 22).q(46, 12, 36, 12), C.brass, 4.5);
    R.part(P().ell(24, 46, 21, 5.5), '#f2dfa8', { d: 2 });
    const b = R.part(P().m(18, 12).l(32, 12).c(33, 30, 48, 34, 48, 46).q(24, 54, 1, 46).c(1, 34, 16, 30, 18, 12).z(), c, { d: 8 });
    R.part(P().rr(17, 5, 16, 9, 3), C.brass, { d: 3 });
    R.part(P().ell(34, 91, 24, 8), c, { d: 5 });
    R.part(P().ell(34, 88, 9, 3.4), C.brass, { d: 1.5 });
    glint(R, P().m(8, 44).c(9, 36, 18, 30, 20, 18).c(23, 32, 15, 38, 14, 46).z(), 0.35, b);
  },
  (R, o) => { // oil lamp
    const c = T(o, C.brass);
    R.glow(31, 40, 34, '#ffc26a', 0.5);
    R.part(P().m(23, 4).l(39, 4).c(40, 16, 50, 26, 50, 40).c(50, 52, 42, 56, 42, 62).l(20, 62).c(20, 56, 12, 52, 12, 40).c(12, 26, 22, 16, 23, 4).z(), '#a9c4bc', { alpha: 0.42, d: 4 });
    R.fill(P().m(31, 24).c(36, 36, 40, 42, 37, 52).l(25, 52).c(22, 42, 27, 36, 31, 24).z(), '#ffb84a'); R.fill(P().ell(31, 47, 3.4, 6), '#fff2c0');
    glint(R, P().m(18, 34).c(18, 26, 24, 20, 26, 12).c(27, 22, 22, 30, 22, 46).z(), 0.55);
    R.part(P().rr(17, 58, 28, 10, 3), shade(c, -0.1), { d: 3 }); R.part(P().rr(43, 60, 12, 6, 3), c, { d: 2 });
    R.part(P().m(20, 68).l(42, 68).c(58, 72, 56, 88, 44, 90).l(18, 90).c(6, 88, 4, 72, 20, 68).z(), T2(o, c), { d: 7 });
    R.part(P().rr(12, 89, 38, 10, 3), c, { d: 4 });
  },
  (R, o) => { // paper floor lantern
    const c = T(o, '#5a3a28');
    R.glow(31, 50, 46, '#ffdca0', 0.45);
    const b = R.part(P().rect(10, 12, 42, 72), '#f0dcae', { d: 5, sh: 0.45 });
    R.fill(P().ell(31, 62, 18, 22), '#ffc870', { a: 0.6, clip: b });
    if (o.mark) emb(R, o.mark, 31, 34, 12, T2(o, '#7a4a34'), { a: 0.75, clip: b });
    R.line(P().m(31, 12).l(31, 84).m(10, 48).l(52, 48), c, 2.2, { u: true, a: 0.9 });
    R.part(P().rr(5, 6, 52, 8, 2).rr(5, 82, 52, 8, 2), c, { d: 3 });
    R.part(P().rr(6, 4, 6, 95, 2).rr(50, 4, 6, 95, 2), c, { d: 2.5 });
  },
]);
form('clock', 92, 100, [
  (R, o) => { // twin-bell alarm clock
    const c = T(o, '#4c7f86');
    R.tube(P().m(26, 86).l(16, 97).m(66, 86).l(76, 97), C.steelD, 7);
    R.tube(P().m(34, 12).q(46, 0, 58, 12), C.steel, 4);
    R.part(P(-0.55, 24, 22).m(8, 28).c(8, 6, 40, 6, 40, 28).z(), C.brass, { d: 5 }); R.part(P(0.55, 68, 22).m(52, 28).c(52, 6, 84, 6, 84, 28).z(), C.brass, { d: 5 });
    R.part(P().rr(43, 10, 6, 14, 2), C.steelD, { d: 2 });
    R.part(P().circ(46, 58, 37), c, { d: 9 });
    R.part(P().circ(46, 58, 28), '#e9e1ca', { d: 3, inset: true, out: false });
    const t = P(); round(12, (x, y, i) => t.m(46 + 25 * x, 58 + 25 * y).l(46 + (i % 3 ? 22 : 18) * x, 58 + (i % 3 ? 22 : 18) * y)); R.line(t, K, 2, { u: true });
    R.line(P().m(46, 58).l(34, 50).m(46, 58).l(56, 39), K, 4, { u: true }); R.line(P().m(46, 58).l(50, 77), C.flare, 1.8, { u: true });
    R.fill(P().circ(46, 58, 3.4), K);
  },
  (R, o) => { // hourglass
    const c = T(o, '#7a4c2c'), s = T2(o, '#d8b878');
    const g = R.part(P().m(24, 14).l(68, 14).c(70, 38, 51, 42, 51, 50).c(51, 58, 70, 62, 68, 86).l(24, 86).c(22, 62, 41, 58, 41, 50).c(41, 42, 22, 38, 24, 14).z(), '#a9c4bc', { alpha: 0.42, d: 5 });
    R.fill(P().m(28, 30).q(46, 35, 64, 30).c(62, 42, 48, 43, 46, 50).c(44, 43, 30, 42, 28, 30).z(), s, { clip: g });
    R.fill(P().m(22, 86).c(28, 74, 40, 72, 46, 64).c(52, 72, 64, 74, 70, 86).z(), s, { clip: g }); R.line(P().m(46, 48).l(46, 68), s, 2.4, { u: true });
    glint(R, P().m(29, 18).c(29, 30, 35, 36, 39, 41).c(33, 38, 26, 32, 27, 18).z(), 0.6, g);
    R.part(P().rr(11, 6, 6, 88, 2).rr(75, 6, 6, 88, 2), c, { d: 2.5 });
    R.part(P().rr(6, 2, 80, 13, 4), c, { d: 4 }); R.part(P().rr(6, 85, 80, 13, 4), c, { d: 4 });
  },
]);
form('wash', 104, 88, [
  (R, o) => { // palm-fibre scrubber
    const c = T(o, '#8a5a34');
    R.tube(P().m(40, 26).c(30, -4, 74, -4, 64, 26), '#b99a68', 5);
    const b = R.part(P().ell(52, 54, 49, 31), c, { d: 9, tex(ctx, R2, p, sh) { ctx.lineWidth = Math.max(R2.u * 0.9, 1.6); for (let j = 0; j < 2; j++) { ctx.strokeStyle = j ? p.lo : p.hi; ctx.globalAlpha = 0.55; ctx.beginPath(); for (let i = j; i < 100; i += j ? 1 : 3) { const a = hash(i) * TAU, r = 0.35 + 0.65 * hash(i + 50); ctx.moveTo(52 + 46 * r * Math.cos(a), 54 + 28 * r * Math.sin(a)); ctx.lineTo(52 + 46 * r * Math.cos(a) + 7 * Math.cos(a), 54 + 28 * r * Math.sin(a) + 9 * Math.sin(a)); } ctx.stroke(); } } });
    R.fill(P().ell(52, 54, 26, 11), shade(c, -0.45), { a: 0.75, clip: b });
    R.line(P().ell(52, 54, 26, 11), '#d0b080', 2, { u: true, a: 0.7 });
    const s = P(); round(14, (x, y) => s.m(52 + 48 * x, 54 + 30 * y).l(52 + 53 * x, 54 + 34 * y)); R.line(s, shade(c, -0.1), 2.6, { u: true });
  },
  (R, o) => { // bar of soap, half unwrapped
    const c = T(o, '#d9cf9e'), e = T2(o, '#4d7f86');
    const b = R.part(poly([32, 30, 92, 12, 102, 44, 44, 68], [8, 8, 8, 8]), c, { d: 9 });
    word(R, '石', 74, 37, 17, shade(c, -0.4), { rot: -0.28, a: 0.8 });
    glint(R, P(-0.29, 62, 24).rr(40, 22, 44, 4, 2), 0.6, b);
    const w = R.part(poly([4, 38, 44, 26, 52, 36, 48, 44, 60, 50, 56, 58, 64, 64, 18, 80], [6, 2, 1, 1, 1, 1, 1, 7]), WHITE, { d: 6, ao: 0.4 });
    R.fill(P().poly([4, 50, 60, 33, 66, 46, 10, 64]), e, { clip: w }); emb(R, o.mark || 'bird', 27, 52, 9, WHITE, { rot: -0.28, clip: w });
    R.part(P().circ(86, 72, 9).circ(72, 78, 5), '#c6dcd8', { alpha: 0.6, d: 2, hl: 1 });
  },
  (R, o) => { // paper roll
    const c = T(o, '#d8d4c8');
    R.part(P().m(74, 34).l(96, 38).l(94, 84).l(84, 80).l(74, 85).z(), shade(c, 0.05), { d: 4 });
    const b = R.part(P().m(12, 26).l(12, 66).c(16, 84, 84, 84, 88, 66).l(88, 26).z(), c, { d: 12 });
    R.part(P().ell(50, 26, 38, 19), shade(c, 0.12), { d: 2 });
    R.line(P().ell(50, 26, 31, 15).ell(50, 26, 24, 11.5), OUTLINE, 0.9, { a: 0.25 });
    R.part(P().ell(50, 26, 15, 7.5), '#a98a5e', { d: 1.5, out: false }); R.fill(P().ell(50, 27.5, 11.5, 5.4), '#3a2f24');
    R.line(P().m(12, 54).c(20, 70, 80, 70, 88, 54), OUTLINE, 1, { a: 0.3, dash: [3, 3], clip: b });
  },
  (R, o) => { // mosquito coil in a tin
    const c = T(o, '#5d7a4c');
    R.part(P().ell(52, 60, 49, 26), T2(o, '#8a3f33'), { d: 6 });
    R.part(P().ell(52, 56, 43, 21), '#3a2320', { ...IN });
    const s = P(); for (let i = 0; i <= 70; i++) { const a = i * 0.255 + 0.6, r = 5 + i * 0.44; s[i ? 'l' : 'm'](52 + r * Math.cos(a), 54 + r * 0.52 * Math.sin(a)); }
    R.tube(s, c, 4.6);
    const e = [52 + 35.8 * Math.cos(70 * 0.255 + 0.6), 54 + 35.8 * 0.52 * Math.sin(70 * 0.255 + 0.6)];
    R.glow(e[0], e[1], 14, '#ff8a4a', 0.6); R.fill(P().circ(e[0], e[1], 4), '#ff9a4a');
    R.line(P().m(e[0], e[1] - 4).c(e[0] - 12, e[1] - 18, e[0] + 10, e[1] - 24, e[0] - 2, e[1] - 44), '#d8ded6', 3, { u: true, a: 0.55 });
  },
]);
form('umbrella', 220, 56, [
  (R, o) => { // long black umbrella
    const c = T(o, '#2f3a44');
    R.tube(P().m(176, 26).l(203, 26).c(220, 26, 220, 50, 203, 50).l(198, 50), T2(o, '#8a5a34'), 7);
    R.tube(P().m(2, 26).l(20, 26), C.steelL, 4);
    const b = R.part(P().m(14, 24).c(60, 14, 130, 8, 172, 8).l(180, 18).l(174, 26).l(180, 34).l(172, 44).c(130, 44, 60, 38, 14, 30).z(), c, { d: 7 });
    R.line(P().m(18, 25).q(100, 18, 172, 18).m(18, 27).q(100, 28, 172, 27).m(18, 28).q(100, 35, 172, 36), OUTLINE, 1.2, { a: 0.6, clip: b });
    R.part(poly([128, 7, 138, 7, 138, 45, 128, 45], 2), shade(c, 0.12), { d: 2, out: false }); R.part(P().circ(133, 26, 4), C.brass, { d: 1.5, out: false });
    glint(R, P().m(40, 20).q(100, 12, 160, 11).q(100, 16, 40, 23).z(), 0.3, b);
  },
  (R, o) => { // oiled-paper umbrella
    const c = T(o, '#a8432f'), e = T2(o, '#e0cfa4');
    R.tube(P().m(168, 28).l(217, 28), '#a98a5a', 7);
    const b = R.part(poly([12, 18, 150, 9, 178, 14, 178, 42, 150, 47, 12, 38], [3, 2, 4, 4, 2, 3]), c, { d: 8 });
    R.fill(P().rect(92, 0, 34, 60), e, { clip: b });
    const s = P(); for (let i = 0; i < 5; i++) s.m(14, 21 + i * 3.6).l(178, 15 + i * 6.5); R.line(s, OUTLINE, 1, { a: 0.45, clip: b });
    R.part(poly([1, 16, 20, 14, 20, 42, 1, 40], 4), K, { d: 4 });
    R.part(P().rr(160, 11, 9, 34, 2), K, { d: 3 });
    if (o.mark) emb(R, o.mark, 109, 28, 10, c, { clip: b });
  },
]);
form('match', 104, 84, [
  (R, o) => { // matchbox
    const c = T(o, '#b5432f'), e = T2(o, '#ddb75e');
    R.part(poly([48, 14, 98, 2, 104, 30, 56, 48], 2), '#c0a070', { d: 4 });
    const m = P(-0.23, 76, 26); for (let i = 0; i < 4; i++) m.rr(52, 13 + i * 7, 42, 4, 1); R.part(m, '#e3cfa0', { d: 1.2, out: false });
    const h = P(-0.23, 76, 26); for (let i = 0; i < 4; i++) h.ell(95, 15 + i * 7, 5, 3.4); R.part(h, '#7c2a22', { d: 1.4, out: false });
    R.part(poly([12, 70, 74, 48, 76, 60, 15, 83], 2), '#4a3a34', { d: 3 });
    const b = R.part(poly([2, 30, 62, 12, 74, 48, 12, 70], 3), c, { d: 6, ao: 0.4 });
    R.part(P(-0.32, 38, 40).rr(17, 25, 42, 30, 2), e, { d: 2, out: false }); emb(R, o.mark || 'flame', 38, 40, 12, shade(c, -0.25), { rot: -0.32 });
  },
  (R, o) => { // candles
    const c = T(o, '#dcd2b4');
    const one = (x, y, h) => { R.part(P().rr(x, y, 17, h, 4), c, { d: 5 }); R.line(P().m(x + 8.5, y + 1).l(x + 9.5, y - 9), K, 2.2, { u: true }); };
    one(12, 28, 50); one(33, 14, 64); one(76, 24, 54); one(55, 19, 60);
    const w = R.part(P().rr(6, 46, 92, 24, 3), T2(o, '#6b7f8f'), { d: 5, ao: 0.4 });
    if (o.mark) emb(R, o.mark, 52, 58, 9, WHITE, { clip: w }); R.line(P().m(8, 50).l(96, 50).m(8, 66).l(96, 66), WHITE, 1.2, { a: 0.6, clip: w });
  },
]);
form('jar', 74, 100, [
  (R, o) => { // tea caddy covered with patterned paper
    const c = T(o, '#7d3a34'), e = T2(o, '#d6ab55');
    const b = R.part(P().rr(6, 30, 62, 68, 5), c, { d: 10 });
    emb(R, o.mark || 'maple', 24, 50, 12, e, { clip: b }); emb(R, o.mark || 'maple', 52, 68, 14, e, { clip: b, rot: 0.6 }); emb(R, o.mark || 'maple', 22, 84, 9, WHITE, { clip: b, a: 0.8 });
    const l = R.part(P().rr(5, 6, 64, 27, 5), c, { d: 9 }); emb(R, o.mark || 'maple', 48, 21, 9, WHITE, { clip: l, a: 0.8 });
    R.part(P().ell(37, 7, 31, 5.5), shade(c, 0.15), { d: 1.5 });
    R.line(P().m(5, 33).l(69, 33), e, 2.4, { u: true });
    glint(R, P().rr(12, 12, 4, 80, 2), 0.35, b);
  },
  (R, o) => { // cut-glass decanter
    const c = T(o, '#2f5f8c');
    R.part(P().circ(37, 10, 9), c, { d: 3 }); R.part(P().rr(30, 17, 14, 8, 1), '#cfe0dc', { d: 2 });
    const b = R.part(poly([28, 24, 46, 24, 48, 44, 68, 60, 68, 97, 6, 97, 6, 60, 26, 44], [2, 2, 5, 9, 5, 5, 9, 5]), c, { d: 8 });
    const s = P(); for (let i = -2; i < 6; i++) s.m(i * 15, 98).l(i * 15 + 34, 62).m(i * 15 + 34, 98).l(i * 15, 62); R.line(s, '#d6e6e2', 2, { u: true, a: 0.85, clip: P().rect(0, 62, 74, 36) });
    R.line(P().m(6, 61).l(68, 61).m(30, 30).l(27, 46).m(37, 30).l(37, 48).m(44, 30).l(47, 46), '#d6e6e2', 2, { u: true, a: 0.8, clip: b });
    glint(R, P().rr(11, 62, 4, 30, 2), 0.5, b);
  },
]);

// ================================================================================================ clothing
const seam = (R, s, clip) => R.line(s, OUTLINE, 1.1, { a: 0.5, clip });
form('shirt', 108, 96, [
  (R, o) => { // work jacket
    const c = T(o, '#5c6f7d'), e = T2(o, '#c98b2f');
    R.part(poly([30, 8, 4, 30, 2, 78, 20, 80, 34, 44], [8, 8, 3, 3, 4]), shade(c, -0.08), { d: 6 }); R.part(poly([78, 8, 104, 30, 106, 78, 88, 80, 74, 44], [8, 8, 3, 3, 4]), shade(c, -0.12), { d: 6 });
    const b = R.part(poly([32, 6, 76, 6, 84, 24, 84, 94, 24, 94, 24, 24], [6, 6, 8, 4, 4, 8]), c, { d: 9 });
    R.fill(P().rect(24, 40, 60, 9), e, { clip: b, a: 0.95 });
    R.part(poly([34, 4, 54, 16, 48, 26, 28, 14], 3), shade(c, 0.1), { d: 3 }); R.part(poly([74, 4, 54, 16, 60, 26, 80, 14], 3), shade(c, 0.1), { d: 3 });
    R.line(P().m(54, 18).l(54, 94), OUTLINE, 1.6, { a: 0.7 }); R.part(P().rr(30, 58, 17, 20, 2).rr(61, 58, 17, 20, 2), shade(c, 0.05), { d: 3, out: false }); seam(R, P().m(30, 64).l(47, 64).m(61, 64).l(78, 64));
    if (o.mark) emb(R, o.mark, 70, 33, 5.5, WHITE);
  },
  (R, o) => { // hand-knitted jumper
    const c = T(o, '#3f5a72'), e = T2(o, '#e0d6bd');
    R.part(poly([30, 10, 4, 34, 2, 80, 20, 83, 34, 48], [10, 10, 3, 3, 4]), shade(c, -0.06), { d: 6 }); R.part(poly([78, 10, 104, 34, 106, 80, 88, 83, 74, 48], [10, 10, 3, 3, 4]), shade(c, -0.1), { d: 6 });
    const b = R.part(poly([32, 8, 76, 8, 84, 26, 84, 93, 24, 93, 24, 26], [8, 8, 9, 4, 4, 9]), c, { d: 9, tex: weaveTex });
    R.fill(P().rect(20, 36, 70, 3.4).rect(20, 58, 70, 3.4), e, { clip: b });
    const s = P(); for (let i = 0; i < 5; i++) s.poly([24 + i * 13, 48.5, 30.5 + i * 13, 41, 37 + i * 13, 48.5, 30.5 + i * 13, 56]); R.fill(s, e, { clip: b });
    R.part(P().rr(24, 84, 60, 10, 3), shade(c, -0.1), { d: 3, tex: grooveTex, out: false });
    R.part(P().ell(54, 11, 19, 9), shade(c, 0.12), { d: 2 }); R.part(P().ell(54, 11, 13, 5), '#1f2826', { ...IN });
  },
  (R, o) => { // festival coat, back
    const c = T(o, '#2f4a7a'), e = T2(o, '#e4dcc6');
    const s = R.part(poly([4, 14, 104, 14, 104, 50, 82, 50, 82, 94, 26, 94, 26, 50, 4, 50], [3, 3, 3, 2, 3, 3, 2, 3]), c, { d: 9 });
    R.fill(P().rect(0, 43, 108, 5).rect(20, 84, 70, 5), e, { clip: s }); const w = P(); for (let i = 0; i < 6; i++) w.poly([26 + i * 10, 84, 31 + i * 10, 76, 36 + i * 10, 84]); R.fill(w, e, { clip: s });
    R.part(poly([40, 8, 68, 8, 72, 17, 36, 17], 3), RED, { d: 3 });
    R.part(P().circ(54, 48, 21), e, { d: 1, hl: 0.3, line: false, out: false }); emb(R, o.mark || '祭', 54, 49, 15, RED);
    seam(R, P().m(26, 16).l(26, 50).m(82, 16).l(82, 50), s);
  },
  (R, o) => { // heavy seaman's coat
    const c = T(o, '#2c3844');
    R.part(poly([28, 10, 2, 34, 4, 86, 22, 88, 34, 50], [9, 9, 3, 3, 4]), shade(c, -0.05), { d: 6 }); R.part(poly([80, 10, 106, 34, 104, 86, 86, 88, 74, 50], [9, 9, 3, 3, 4]), shade(c, -0.1), { d: 6 });
    const b = R.part(poly([32, 6, 76, 6, 86, 26, 88, 95, 20, 95, 22, 26], [6, 6, 8, 4, 4, 8]), c, { d: 9 });
    R.part(poly([54, 38, 30, 34, 24, 14, 40, 2, 54, 20], [2, 4, 4, 4, 2]), shade(c, 0.12), { d: 4 }); R.part(poly([54, 38, 78, 34, 84, 14, 68, 2, 54, 20], [2, 4, 4, 4, 2]), shade(c, 0.08), { d: 4 });
    seam(R, P().m(66, 40).l(66, 95), b); const s = P(); for (let i = 0; i < 3; i++) s.circ(42, 50 + i * 14, 4).circ(60, 50 + i * 14, 4); R.part(s, C.brass, { d: 1.6, out: false });
    R.part(P().rr(26, 72, 12, 5, 1).rr(72, 72, 12, 5, 1), shade(c, 0.12), { d: 2, out: false });
  },
]);
form('shoes', 108, 88, [
  (R, o) => { // rubber boots
    const c = T(o, '#c2952f');
    const one = (x, y, k) => { R.part(P().m(x + 6, y).l(x + 32, y).l(x + 33, y + 40).c(x + 36, y + 48, x + 58, y + 48, x + 60, y + 66).l(x + 4, y + 66).q(x + 1, y + 40, x + 6, y).z(), shade(c, k), { d: 7 }); R.part(P().rr(x + 2, y + 64, 60, 9, 3), '#3a3228', { d: 3 }); R.part(P().rr(x + 4, y - 2, 30, 9, 3), shade(c, 0.12), { d: 2.5 }); };
    one(42, 4, -0.18); one(4, 14, 0); glint(R, P().rr(12, 28, 5, 34, 2.5), 0.45);
  },
  (R, o) => { // canvas gym shoes
    const c = T(o, '#dcd6c6'), e = T2(o, '#a8432f');
    const one = (x, y, k) => { const b = R.part(P().m(x + 4, y + 4).l(x + 26, y).c(x + 34, y + 14, x + 52, y + 18, x + 66, y + 24).q(x + 76, y + 28, x + 76, y + 38).l(x + 2, y + 38).q(x, y + 20, x + 4, y + 4).z(), shade(c, k), { d: 6 }); R.fill(P().m(x + 60, y).l(x + 90, y).l(x + 90, y + 50).l(x + 60, y + 50).q(x + 52, y + 32, x + 60, y).z(), e, { clip: b }); R.line(P().m(x + 28, y + 10).l(x + 22, y + 18).m(x + 36, y + 15).l(x + 30, y + 23).m(x + 45, y + 19).l(x + 39, y + 27), e, 2.4, { u: true }); R.part(P().rr(x, y + 36, 78, 10, 4), WHITE, { d: 3 }); R.line(P().m(x + 3, y + 41).l(x + 75, y + 41), e, 1.8, { u: true }); };
    one(26, 4, -0.12); one(3, 38, 0);
  },
  (R, o) => { // wooden clogs
    const c = T(o, '#c09a64'), e = T2(o, '#a03a30');
    const one = (x, y) => { R.part(poly([x + 14, y + 20, x + 24, y + 17, x + 24, y + 34, x + 14, y + 37], 1).rp([x + 40, y + 13, x + 50, y + 10, x + 50, y + 27, x + 40, y + 30], 1), shade(c, -0.25), { d: 2 }); const b = R.part(P(-0.27, x + 32, y + 12).rr(x - 2, y, 68, 24, 9), c, { d: 5 }); R.line(P(-0.27, x + 32, y + 12).m(x + 4, y + 6).l(x + 60, y + 6).m(x + 4, y + 17).l(x + 60, y + 17), shade(c, -0.4), 1, { a: 0.4, clip: b }); R.tube(P(-0.27, x + 32, y + 12).m(x + 16, y + 4).c(x + 34, y - 6, x + 46, y + 4, x + 52, y + 12).c(x + 46, y + 20, x + 34, y + 30, x + 16, y + 20), e, 6.4); };
    one(38, 12); one(4, 44);
  },
]);
form('hat', 100, 84, [
  (R, o) => { // knitted cap
    const c = T(o, '#a5472f'), e = T2(o, '#e0d6bd');
    R.part(P().circ(50, 13, 12), e, { d: 5, tex: stippleTex });
    const b = R.part(P().m(10, 64).c(6, 10, 94, 10, 90, 64).z(), c, { d: 10, tex: grooveTex });
    R.fill(P().rect(0, 38, 100, 9), e, { clip: b, a: 0.9 });
    R.part(P().rr(5, 58, 90, 24, 8), shade(c, 0.06), { d: 6, tex: grooveTex }); if (o.mark) emb(R, o.mark, 50, 70, 8, e);
  },
  (R, o) => { // ship's officer cap
    const c = T(o, '#dcd7c8'), e = T2(o, '#232b34');
    R.part(P().m(4, 32).c(2, 10, 30, 6, 52, 6).c(74, 6, 100, 12, 96, 32).c(94, 40, 80, 44, 78, 48).l(22, 48).c(18, 44, 6, 40, 4, 32).z(), c, { d: 8 });
    R.part(poly([20, 42, 80, 42, 82, 62, 18, 62], [3, 3, 2, 2]), e, { d: 5 });
    R.part(P().m(14, 60).q(50, 68, 86, 60).c(90, 74, 72, 82, 50, 82).c(28, 82, 10, 74, 14, 60).z(), K, { d: 4 }); glint(R, P().m(22, 68).q(36, 75, 54, 76).q(36, 79, 22, 68).z(), 0.4);
    R.tube(P().m(19, 60).q(50, 67, 81, 60), GOLD, 4); R.part(P().circ(50, 45, 12), GOLD, { d: 3 }); emb(R, o.mark || 'anchor', 50, 45, 8.5, e);
  },
  (R, o) => { // work gloves
    const c = T(o, '#dad3bf'), e = T2(o, '#b9a03c');
    const one = (rot, ox, k) => { const q = () => P(rot, ox, 50); const b = R.part(q().m(ox - 15, 62).l(ox - 16, 26).q(ox - 16, 18, ox - 11.5, 18).q(ox - 8, 18, ox - 8, 24).l(ox - 8, 14).q(ox - 8, 7, ox - 3.8, 7).q(ox, 7, ox, 14).l(ox, 12).q(ox, 5, ox + 4, 5).q(ox + 8, 5, ox + 8, 12).l(ox + 8, 18).q(ox + 8, 12, ox + 12, 12).q(ox + 16, 12, ox + 16, 20).l(ox + 16, 40).l(ox + 24, 30).q(ox + 31, 28, ox + 30, 36).l(ox + 16, 60).l(ox + 15, 64).z(), shade(c, k), { d: 5, tex: weaveTex }); const l = q(); [-8, 0, 8].forEach((d) => l.m(ox + d, 22).l(ox + d, 38)); seam(R, l, b); R.part(q().rr(ox - 17, 61, 34, 17, 3), e, { d: 4, tex: grooveTex }); };
    one(0.2, 66, -0.1); one(-0.16, 30, 0);
  },
  (R, o) => { // leather gloves, one on the other
    const c = T(o, C.leather);
    const one = (rot, ox, k) => { const q = () => P(rot, ox, 50); const b = R.part(q().m(ox - 15, 50).l(ox - 17, 24).q(ox - 17, 16, ox - 12, 16).q(ox - 8, 16, ox - 8, 22).l(ox - 8, 12).q(ox - 8, 4, ox - 3.8, 4).q(ox, 4, ox, 12).l(ox, 10).q(ox, 2, ox + 4, 2).q(ox + 8, 2, ox + 8, 10).l(ox + 8, 17).q(ox + 8, 10, ox + 12, 10).q(ox + 17, 10, ox + 17, 18).l(ox + 17, 38).l(ox + 25, 28).q(ox + 33, 26, ox + 31, 35).l(ox + 17, 58).l(ox + 20, 80).l(ox - 20, 80).z(), shade(c, k), { d: 6 }); const l = q(); [-8, 0, 8].forEach((d) => l.m(ox + d, 20).l(ox + d - d * 0.2, 46)); seam(R, l, b); R.part(q().rr(ox - 20, 60, 38, 7, 2), shade(c, -0.25), { d: 2, out: false }); R.part(q().rr(ox - 4, 58, 9, 11, 2), C.brass, { d: 2, out: false }); };
    one(0.24, 68, -0.12); one(-0.12, 32, 0); glint(R, P(-0.12, 32, 50).rr(20, 22, 3.4, 24, 1.7), 0.25);
  },
]);
form('fabric', 128, 86, [
  (R, o) => { // bolt of kimono cloth
    const c = T(o, '#6f3f5a'), e = T2(o, '#e0c48c');
    const f = R.part(P().m(24, 40).l(112, 40).l(122, 80).q(70, 88, 34, 80).z(), shade(c, 0.05), { d: 6 });
    emb(R, o.mark || 'flower', 56, 65, 10, e, { clip: f }); emb(R, o.mark || 'flower', 94, 70, 9, e, { clip: f, a: 0.9 });
    const b = R.part(poly([16, 8, 112, 8, 112, 52, 16, 52], [18, 6, 6, 18]), c, { d: 11 });
    emb(R, o.mark || 'flower', 48, 24, 9, e, { clip: b }); emb(R, o.mark || 'flower', 82, 36, 10, e, { clip: b }); emb(R, o.mark || 'flower', 98, 16, 6, e, { clip: b, a: 0.8 });
    R.part(P().ell(16, 30, 12, 22), shade(c, -0.12), { d: 3 }); R.line(P().ell(16, 30, 7.5, 14), e, 1.4, { a: 0.6 }); R.part(P().ell(16, 30, 4, 7), '#c0a070', { d: 1, out: false });
  },
  (R, o) => { // folded blankets
    const c = T(o, '#77705c'), e = T2(o, '#a03e30');
    const one = (y, col, k) => { const b = R.part(poly([6, y, 122, y, 124, y + 26, 4, y + 26], [10, 4, 4, 10]), col, { d: 7, tex: weaveTex }); R.fill(P().rect(k, y, 9, 28).rect(k + 14, y, 4, 28), e, { clip: b }); R.line(P().m(14, y + 13).l(124, y + 13), OUTLINE, 1.4, { a: 0.5, clip: b }); };
    one(56, shade(c, -0.1), 84); one(31, c, 84); one(6, shade(c, 0.08), 84); if (o.mark) emb(R, o.mark, 36, 19, 9, e);
  },
  (R, o) => { // patterned hand towel, folded
    const c = T(o, '#e0dac8'), e = T2(o, '#2f5a86');
    const b = R.part(poly([10, 26, 118, 26, 122, 82, 6, 82], 3), c, { d: 5, tex: weaveTex });
    for (let j = 0; j < 3; j++) { const s = P(); for (let i = 0; i < 6; i++) { const x = 14 + i * 20 + (j % 2) * 10, y = 46 + j * 14; s.m(x - 10, y).e(x, y, 10, 11, Math.PI, 0).l(x + 6, y).e(x, y, 6, 6.6, 0, Math.PI, true).z(); } R.fill(s, e, { clip: b, a: 0.9 }); }
    const t = R.part(poly([14, 6, 114, 6, 118, 32, 10, 32], 3), shade(c, 0.05), { d: 4 }); R.fill(P().rect(0, 12, 128, 5), e, { clip: t }); emb(R, o.mark || 'wave', 64, 24, 5, e, { clip: t });
  },
]);
form('yarn', 100, 88, [(R, o) => { // ball of wool with needles
  const c = T(o, '#b5653f');
  R.tube(P().m(8, 6).l(62, 62), '#c9ab74', 4.4); R.tube(P().m(90, 4).l(40, 60), '#c9ab74', 4.4); R.part(P().circ(8, 6, 5).circ(90, 4, 5), RED, { d: 2 });
  R.tube(P().m(70, 80).c(86, 90, 92, 76, 98, 84), c, 3.6);
  const b = R.part(P().circ(50, 54, 32), c, { d: 9 });
  const s = P(); for (let i = -3; i < 4; i++) { s.m(18, 54 + i * 8).q(50, 30 + i * 9, 84, 44 + i * 8); } R.line(s, OUTLINE, 1.1, { a: 0.4, clip: b });
  const t = P(); for (let i = 0; i < 5; i++) t.m(36 + i * 8, 84).q(22 + i * 9, 58, 44 + i * 9, 26); R.line(t, shade(c, 0.45), 3, { u: true, a: 0.55, clip: P().circ(50, 54, 30) });
}]);
form('sewing', 128, 96, [(R, o) => { // sewing machine
  const c = T(o, '#26302f'), e = T2(o, GOLD);
  R.part(poly([2, 82, 126, 82, 126, 95, 2, 95], 3), '#8a5a34', { d: 5 });
  R.part(P().rr(14, 72, 100, 12, 3), c, { d: 4 });
  R.part(P().circ(116, 34, 11).circ(116, 34, 5, true), C.steel, { d: 3 });
  R.part(P().rr(30, 6, 8, 14, 2), '#c9b98a', { d: 2 }); R.part(P().rr(27, 3, 14, 4, 1).rr(27, 17, 14, 4, 1), C.brass, { d: 1 });
  R.tube(P().m(19, 48).l(19, 72), C.steelL, 3.4);
  const b = R.part(poly([10, 18, 106, 18, 108, 76, 82, 76, 80, 46, 40, 42, 30, 42, 28, 56, 10, 56], [9, 9, 3, 3, 9, 4, 4, 4, 6]), c, { d: 8 });
  R.line(P().m(34, 28).q(60, 24, 92, 28).m(34, 35).q(60, 39, 92, 35), e, 1.8, { u: true, clip: b }); emb(R, o.mark || 'flower', 94, 54, 9, e, { clip: b });
  R.part(P().circ(19, 34, 5), e, { d: 1.6, out: false }); glint(R, P().rr(20, 21, 74, 3, 1.5), 0.3, b);
}]);

// ================================================================================================ office
form('calc', 76, 100, [(R, o) => { // desk calculator
  const c = T(o, '#3b4346');
  R.part(P().rr(3, 2, 70, 96, 8), c, { d: 8 });
  R.part(P().rr(11, 11, 54, 21, 3), '#a9b89a', { ...IN }); word(R, o.mark || '404', 46, 22, 17, '#2a332a', { w: 34 });
  const k = P(), m = P(); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) (i === 3 ? m : k).rr(11 + i * 14, 40 + r * 14, 11.5, 10.5, 2);
  R.part(k, WHITE, { d: 2.4, out: false }); R.part(m, T2(o, '#c26a34'), { d: 2.4, out: false });
}]);
form('abacus', 168, 76, [(R, o) => { // abacus
  const c = T(o, '#5a3a26'), e = T2(o, '#a5683a');
  R.part(P().rr(2, 2, 164, 72, 4), '#d8c79c', { d: 0, hl: 0 });
  const l = P(); for (let i = 0; i < 11; i++) l.m(17 + i * 13.4, 8).l(17 + i * 13.4, 68); R.line(l, '#6a5030', 1.6, { u: true });
  const b = P(); for (let i = 0; i < 11; i++) { const x = 17 + i * 13.4, up = hash(i + 3) > 0.5, n = Math.floor(hash(i + 9) * 4); const bead = (y) => b.poly([x - 5.8, y, x - 2, y - 3.7, x + 2, y - 3.7, x + 5.8, y, x + 2, y + 3.7, x - 2, y + 3.7]); bead(up ? 13.5 : 19.4); for (let j = 0; j < 4; j++) bead(35.6 + j * 7.5 + (j >= n ? 5 : 0)); }
  R.part(b, e, { d: 2, out: false });
  R.part(P().rr(0, 0, 168, 76, 5).rr(9, 9, 150, 58, 2, true), c, { d: 4 }); R.part(P().rect(8, 24, 152, 5), c, { d: 2, out: false });
}]);
form('typew', 120, 100, [(R, o) => { // typewriter
  const c = T(o, '#3e5450');
  const p = R.part(poly([32, 2, 88, 2, 88, 42, 32, 42], 1), C.paper, { d: 3 }); txt(R, 39, 10, 42, 4, 6.5, p);
  R.part(P().rr(10, 30, 100, 13, 5), K, { d: 4 }); R.part(P().rr(2, 28, 9, 17, 3).rr(109, 28, 9, 17, 3), C.steel, { d: 3 });
  const b = R.part(poly([18, 40, 102, 40, 116, 88, 112, 97, 8, 97, 4, 88], [5, 5, 5, 4, 4, 5]), c, { d: 9 });
  R.part(P().m(36, 46).q(60, 40, 84, 46).l(80, 58).q(60, 52, 40, 58).z(), '#1f2827', { ...IN });
  const k = P(); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) k.circ(18 + i * 10 + r * 2 + (r === 2 ? -2 : 0), 66 + r * 9, 3.6);
  R.part(k, T2(o, WHITE), { d: 1.4, out: false }); R.part(P().rr(34, 90, 52, 5, 2), T2(o, WHITE), { d: 1.4, out: false });
  if (o.mark) emb(R, o.mark, 60, 62, 5, GOLD); glint(R, P().rr(26, 42, 40, 2.4, 1.2), 0.4, b);
}]);
form('pen', 100, 100, [
  (R, o) => { // fountain pen
    const c = T(o, '#22403c'), q = () => P(-0.785, 50, 50);
    R.part(q().rp([-8, 50, 12, 43, 16, 57], [0, 2, 2]), GOLD, { d: 2 }); R.line(q().m(-6, 50).l(9, 50), OUTLINE, 1.1);
    R.part(q().rp([12, 43, 26, 41, 26, 59, 12, 57], 1), K, { d: 3 });
    R.part(q().rr(25, 39, 45, 22, 4), c, { d: 6 }); R.part(q().rr(64, 37.5, 48, 25, 6), c, { d: 6 });
    R.part(q().rect(62, 37.5, 6, 25), GOLD, { d: 3 }); R.part(q().rr(72, 34, 34, 6, 3), GOLD, { d: 2 });
    glint(R, q().rr(28, 42, 32, 3, 1.5), 0.4);
    R.line(P().m(6, 92).c(16, 84, 22, 98, 34, 90).c(42, 86, 46, 96, 56, 92), '#5f7f9a', 2.4, { u: true, a: 0.8 });
  },
  (R, o) => { // writing brush
    const c = T(o, '#b08a54'), q = () => P(-0.785, 50, 50);
    R.tube(q().m(112, 50).c(122, 46, 122, 58, 112, 52), RED, 2.4);
    R.part(q().rr(28, 43, 86, 14, 4), c, { d: 5 }); R.line(q().m(52, 43).l(52, 57).m(82, 43).l(82, 57), OUTLINE, 1.2, { a: 0.5 });
    R.part(q().rr(18, 41, 14, 18, 2), K, { d: 4 });
    R.part(q().m(20, 42).c(6, 38, 0, 46, -14, 51).c(0, 56, 6, 62, 20, 58).z(), '#e2d9c2', { d: 4 }); R.fill(q().m(4, 43).c(-2, 46, -6, 48, -14, 51).c(-4, 55, 0, 57, 5, 58).q(0, 50, 4, 43).z(), K);
    if (o.mark) emb(R, o.mark, 62, 38, 5, K, { rot: -0.785 }); R.part(P().rr(56, 74, 40, 20, 3), '#2f3635', { d: 4 }); R.part(P().rr(61, 78, 22, 12, 3), '#141a1a', { ...IN });
  },
  (R, o) => { // drawing compasses
    const c = T(o, C.steelL);
    R.line(P().e(50, 26, 66, 66, 0.75, 1.75), '#5f7f9a', 2.6, { u: true, a: 0.8 });
    R.part(poly([46, 22, 54, 26, 24, 92, 20, 94, 19, 90], [2, 2, 1, 1, 1]), c, { d: 3 }); R.part(poly([46, 26, 54, 22, 82, 84, 74, 88], [2, 2, 1, 1]), shade(c, -0.08), { d: 3 });
    R.part(P().rr(38, 53, 24, 5, 2), C.brass, { d: 2 }); R.part(P().circ(50, 55.5, 5), C.brass, { d: 2 });
    R.part(P(-0.43, 78, 84).rr(72, 74, 12, 18, 2), T2(o, '#c58b3a'), { d: 3 }); R.part(P(-0.43, 78, 84).poly([74, 92, 82, 92, 78, 99]), K, { d: 1 });
    R.part(P().circ(50, 22, 11), C.brass, { d: 4 }); R.part(P().rr(45, 1, 10, 14, 3), c, { d: 3, tex: grooveTex });
  },
  (R, o) => { // bundle of pencils
    const c = T(o, '#b8443a'), e = T2(o, '#4d7a5a'), q = () => P(-0.785, 50, 50);
    [[38, c], [62, shade(c, -0.25)], [50, e]].forEach(([y, col], i) => { const x = i === 2 ? -6 : 2; R.part(q().rp([x, y, x + 18, y - 6.5, x + 18, y + 6.5], 1), '#d9b67e', { d: 2 }); R.fill(q().poly([x, y, x + 6, y - 2.4, x + 6, y + 2.4]), K); const b = R.part(q().rr(x + 17, y - 6.5, 80, 13, 1.5), col, { d: 4 }); R.fill(q().rect(x + 88, y - 7, 5, 14), GOLD, { clip: b }); });
    R.part(q().rr(54, 29, 12, 42, 3), '#c9b98a', { d: 3, ao: 0.4 });
  },
]);
form('ink', 86, 92, [(R, o) => { // ink bottle
  const c = T(o, '#27425e');
  R.part(poly([24, 22, 62, 22, 62, 32, 82, 48, 82, 90, 4, 90, 4, 48, 24, 32], [2, 2, 2, 8, 6, 6, 8, 2]), c, { d: 9 });
  R.part(P().rr(20, 2, 46, 23, 5), K, { d: 6, tex: grooveTex });
  label(R, 13, 52, 60, 30, o, { band: T2(o, '#c9a24a'), bandH: 0.6, lines: 0, markCol: K });
  glint(R, P().m(10, 82).l(10, 52).l(26, 38).l(28, 41).l(16, 54).l(16, 82).z(), 0.35);
  R.fill(P().ell(74, 88, 9, 3.4), c, { a: 0.9 });
}]);
form('seal', 90, 100, [
  (R, o) => { // rubber stamp with a turned handle
    const c = T(o, '#8a4f2c');
    R.part(P().rr(8, 74, 74, 9, 2), RED, { d: 2 }); 
    R.part(P().circ(45, 14, 13), c, { d: 5 }); R.part(lat(45, [[24, 7], [34, 10], [48, 8], [58, 14]], [2, 6, 6, 1, 1, 6, 6, 2]), c, { d: 5 });
    const b = R.part(P().rr(10, 56, 70, 20, 4), c, { d: 6 }); R.part(P().rr(28, 60, 34, 12, 2), C.brass, { d: 2, out: false }); word(R, o.mark || '済', 45, 66, 10, K);
    R.line(P().rr(20, 87, 50, 11, 2), RED, 2, { u: true, a: 0.8 }); R.fill(P().rect(30, 90, 30, 5), RED, { a: 0.6 }); glint(R, P().ell(41, 9, 5, 3, false, -0.5), 0.5);
  },
  (R, o) => { // square seal of an office, with its red pad
    const c = T(o, '#6b4a30');
    R.part(P().ell(62, 74, 27, 19), GOLD, { d: 5 }); R.part(P().ell(62, 71, 21, 13.5), RED, { ...IN });
    const q = () => P(-0.35, 34, 40); R.part(q().rr(16, 4, 34, 56, 4), c, { d: 8 }); R.part(q().rr(16, 54, 34, 12, 1), shade(c, -0.2), { d: 3 }); R.fill(q().rect(17, 63, 32, 4), RED);
    R.line(q().m(24, 8).q(27, 30, 24, 52).m(38, 8).q(36, 30, 40, 52), OUTLINE, 1, { a: 0.4 });
    const p = R.part(P(0.06, 24, 82).rr(4, 66, 36, 32, 2), C.paper, { d: 3 }); R.line(P(0.06, 24, 82).rect(10, 71, 24, 22), RED, 2.6, { u: true, clip: p }); word(R, o.mark || '港', 22, 83, 18, RED, { rot: 0.06 });
  },
  (R, o) => { // dater
    const c = T(o, '#8a3a2e');
    R.part(P().rr(30, 2, 30, 30, 10), c, { d: 7 }); R.part(P().rr(40, 30, 10, 20, 2), C.steelL, { d: 3 });
    R.part(poly([16, 44, 74, 44, 74, 52, 66, 52, 66, 82, 24, 82, 24, 52, 16, 52], 2), C.steelL, { d: 5 }); R.part(P().rr(29, 54, 32, 26, 2), '#2a2f2e', { ...IN });
    const s = P(); for (let i = 0; i < 4; i++) s.rr(30.5 + i * 7.6, 52, 6, 30, 2); R.part(s, T2(o, '#c86a3c'), { d: 2, out: false }); const l = P(); for (let j = 0; j < 4; j++) l.m(30, 58 + j * 7).l(60, 58 + j * 7); R.line(l, OUTLINE, 1.2, { a: 0.6 });
    R.part(P().circ(19, 66, 6).circ(71, 66, 6), c, { d: 2.4 }); word(R, o.mark || '3.14', 45, 92, 18, '#7f9fc4', { w: 60 });
  },
]);
form('clips', 104, 88, [(R, o) => { // paper clips spilling out of their box
  const c = T(o, '#3f6d8c');
  R.part(poly([8, 30, 74, 30, 74, 76, 8, 76], 3), '#29302f', { d: 0, hl: 0.3 });
  const clip = (x, y, a, col) => R.tube(P(a, x, y).m(x - 9, y + 4).l(x + 9, y + 4).q(x + 14, y + 4, x + 14, y).q(x + 14, y - 5, x + 9, y - 5).l(x - 10, y - 5).q(x - 13.5, y - 5, x - 13.5, y - 1).q(x - 13.5, y + 1, x - 9, y + 1).l(x + 6, y + 1), col, 2.6);
  clip(28, 34, -0.9, C.steelL); clip(46, 30, 0.7, C.copper); clip(60, 36, -0.3, C.steelL);
  const b = R.part(poly([4, 42, 78, 42, 74, 86, 8, 86], 4), c, { d: 8, ao: 0.3 }); R.part(P().rr(16, 52, 50, 24, 2), WHITE, { d: 2, out: false }); emb(R, o.mark || 'fish', 41, 64, 11, c, { clip: b });
  clip(88, 60, 1.1, C.steelL); clip(88, 80, 0.1, C.copper); clip(90, 32, -0.4, C.steelL);
}]);
form('shears', 100, 100, [(R, o) => { // office scissors
  const c = T(o, K), q = () => P(-0.785, 46, 54);
  R.part(q().rp([42, 54, 48, 47, 112, 51, 114, 54, 50, 62], [3, 3, 1, 1, 3]), shade(C.steelL, -0.12), { d: 3 }); R.part(q().rp([42, 52, 50, 44, 112, 45, 112, 48, 48, 60], [3, 3, 1, 1, 3]), C.steelL, { d: 3 });
  const loop = (y) => R.part(q().ell(12, y, 20, 13).ell(12, y, 12, 6.8, true), c, { d: 4 }); R.part(q().rp([26, 34, 48, 48, 46, 56, 24, 42], 3), c, { d: 3 }); R.part(q().rp([26, 72, 50, 54, 52, 62, 26, 80], 3), c, { d: 3 }); loop(34); loop(76);
  R.part(q().circ(51, 53, 4.6), C.brass, { d: 1.6 }); if (o.mark) emb(R, o.mark, 72, 28, 5, K, { rot: -0.785 });
}]);
form('press', 120, 86, [
  (R, o) => { // stapler
    const c = T(o, '#9c3b30');
    R.part(poly([4, 72, 116, 72, 118, 82, 4, 84], [4, 3, 3, 4]), K, { d: 4 }); R.part(P().rr(94, 66, 18, 7, 2), C.steelL, { d: 2 });
    R.part(P(-0.2, 14, 62).rr(10, 52, 102, 11, 3), C.steel, { d: 4 }); R.part(P().rr(6, 44, 26, 32, 6), shade(c, -0.2), { d: 5 });
    const b = R.part(P(-0.27, 14, 50).m(6, 56).l(6, 44).q(8, 32, 28, 32).l(96, 34).c(110, 36, 114, 46, 112, 56).z(), c, { d: 7 }); glint(R, P(-0.27, 14, 50).rr(20, 36, 66, 3.6, 1.8), 0.45, b);
    R.part(P().circ(19, 58, 4.6), C.steelL, { d: 1.6, out: false }); if (o.mark) emb(R, o.mark, 62, 36, 7, WHITE, { rot: -0.27 });
    R.tube(P().m(50, 80).l(50, 74).l(64, 74).l(64, 80), C.steelL, 2.4);
  },
  (R, o) => { // tape dispenser
    const c = T(o, '#54707c');
    R.part(P().circ(46, 38, 31).circ(46, 38, 15, true), '#cdb684', { d: 6 }); R.line(P().circ(46, 38, 25).circ(46, 38, 20), OUTLINE, 0.9, { a: 0.3 });
    R.fill(P().m(64, 13).q(90, 24, 108, 40).l(106, 46).q(88, 30, 60, 18).z(), '#e2d2a4', { a: 0.85 });
    const b = R.part(P().m(4, 52).c(10, 42, 22, 42, 30, 50).q(46, 62, 62, 50).c(70, 40, 86, 40, 104, 42).l(114, 38).l(116, 78).q(116, 84, 108, 84).l(10, 84).q(4, 84, 4, 78).z(), c, { d: 9 });
    R.part(poly([102, 36, 114, 33, 116, 42, 104, 44], 1), C.steelL, { d: 2 }); R.part(P().circ(46, 38, 9), K, { d: 3 }); if (o.mark) emb(R, o.mark, 56, 70, 9, WHITE, { clip: b });
  },
]);
form('ream', 128, 86, [(R, o) => { // pack of copy paper
  const c = T(o, '#dcd6c6'), e = T2(o, '#3f7a8a');
  R.part(poly([98, 34, 124, 18, 124, 58, 98, 80], 2), shade(c, -0.2), { d: 4 }); R.part(poly([4, 34, 34, 14, 124, 18, 98, 36], 2), shade(c, 0.1), { d: 3 });
  const b = R.part(poly([4, 34, 98, 36, 98, 80, 4, 78], 2), c, { d: 6 }); R.fill(P().poly([4, 44, 98, 46, 98, 70, 4, 68]), e, { clip: b }); word(R, o.mark || 'A4', 34, 57, 20, WHITE); R.fill(P().poly([60, 52, 90, 53, 90, 56, 60, 55]).poly([60, 60, 80, 61, 80, 64, 60, 63]), WHITE, { a: 0.7 });
  R.fill(P().poly([98, 46, 124, 28, 124, 48, 98, 70]), shade(e, -0.25)); const t = R.part(poly([28, 10, 60, 6, 96, 12, 84, 24, 40, 22], 1), WHITE, { d: 2 }); txt(R, 44, 13, 34, 2, 4.5, t, 0.35);
}]);
form('dial', 124, 98, [(R, o) => { // rotary telephone
  const c = T(o, K);
  R.tube(P().m(108, 84).c(124, 84, 122, 70, 116, 60).c(112, 50, 122, 46, 112, 34), shade(c, 0.1), 4.4);
  R.part(poly([34, 30, 90, 30, 114, 88, 110, 96, 14, 96, 10, 88], [10, 10, 7, 4, 4, 7]), c, { d: 9 });
  R.part(P().ell(62, 66, 27, 24), shade(c, 0.15), { d: 3, out: false }); R.part(P().ell(62, 66, 23, 20), C.steelL, { d: 2, out: false });
  const h = P(); round(10, (x, y) => h.ell(62 + 16.5 * x, 66 + 14.5 * y, 3.6, 3.2), 0.5); R.part(h, K, { ...HOLE }); R.part(P().ell(62, 66, 8.5, 7.5), T2(o, WHITE), { d: 2, out: false });
  R.part(P().m(2, 30).c(0, 6, 34, 2, 62, 2).c(90, 2, 124, 6, 122, 30).c(120, 38, 94, 40, 92, 30).c(90, 20, 80, 20, 62, 20).c(44, 20, 34, 20, 32, 30).c(30, 40, 4, 38, 2, 30).z(), c, { d: 7 });
  glint(R, P().m(16, 16).q(40, 6, 70, 7).q(40, 10, 17, 20).z(), 0.4); if (o.mark) word(R, o.mark, 62, 66, 8, K);
}]);

// ================================================================================================ jewellery
const band = (R, g, y = 58) => { R.part(crescent(46, y + 3, 29, 18, 7), shade(g, -0.35), { d: 0, hw: 0.8, hl: 0.4, line: false, out: false }); R.part(P().ell(46, y, 38, 28).ell(46, y + 3, 29, 18, true), g, { d: 7, hw: 1.5 }); };
form('ring', 92, 92, [
  (R, o) => { const g = T(o, C.steelL); band(R, g, 62); R.part(P().rr(28, 34, 36, 9, 3), g, { d: 3 }); R.part(P().rr(26, 5, 40, 34, 8), g, { d: 3 }); gem(R, 'step', 46, 22, 16, T2(o, '#2f7a5c')); },
  (R, o) => { // pearl between two leaves
    const g = T(o, GOLD); band(R, g, 62); R.part(P().m(20, 30).q(30, 18, 40, 34).q(28, 42, 20, 30).z().m(72, 30).q(62, 18, 52, 34).q(64, 42, 72, 30).z(), g, { d: 2.5 });
    const b = R.part(P().circ(46, 20, 17), T2(o, '#e6dccb'), { d: 7 }); R.fill(P().ell(49, 28, 10, 5), '#e8b8a4', { a: 0.4, clip: b }); glint(R, P().ell(40, 13, 5, 3.4, false, -0.6), 0.9, b);
  },
  (R, o) => { // signet
    const g = T(o, GOLD); band(R, g, 62); R.part(poly([20, 40, 26, 12, 66, 12, 72, 40, 58, 46, 34, 46], 5), g, { d: 4 });
    const f = R.part(P().ell(46, 24, 26, 19), shade(g, 0.12), { d: 4 }); R.line(P().ell(46, 24, 21, 15), shade(g, -0.4), 1.2, { a: 0.7 }); emb(R, o.mark || 'anchor', 46, 24, 12, shade(g, -0.6), { clip: f });
  },
  (R, o) => { // two linked wedding bands
    const g = T(o, GOLD), g2 = T2(o, C.steelL);
    const one = (x, y, r, c) => { R.part(P().ell(x, y, 30, 26, false, r).ell(x + 1, y + 1, 22, 18, true, r), c, { d: 6, hw: 1.4 }); };
    one(58, 56, 0.4, g2); one(33, 36, -0.3, g); R.part(P().m(58, 30).l(66, 32).l(62, 47).l(53, 46).z(), g2, { d: 3, out: false, line: false, hl: 0.3 });
    const s = P(); for (let i = 0; i < 6; i++) { const a = 2 + i * 0.36; s.circ(33 + 26 * Math.cos(a), 36 + 22 * Math.sin(a), 1.6); } R.fill(s, shade(g, -0.5), { a: 0.7 });
  },
  (R, o) => { // cluster round a cabochon
    const g = T(o, C.steelL); band(R, g, 64); R.part(P().ell(46, 25, 30, 24), g, { d: 4 }); const s = P(); round(12, (x, y) => s.circ(46 + 24.5 * x, 25 + 18.5 * y, 4.6)); R.part(s, '#d8e8e4', { d: 1.8, out: false }); gem(R, 'cab', 46, 25, 17, T2(o, '#7d2f45'));
  },
]);
const numerals = (R, x, y, r, ry = r) => { const t = P(); round(12, (c, s, i) => t.m(x + r * c, y + ry * s).l(x + r * (i % 3 ? 0.86 : 0.7) * c, y + ry * (i % 3 ? 0.86 : 0.7) * s)); R.line(t, K, 2, { u: true }); };
form('watch', 80, 100, [
  (R, o) => { // pocket watch
    const g = T(o, C.steelL);
    chain(R, P().m(46, 10).c(76, 2, 84, 26, 74, 40).c(70, 56, 82, 66, 74, 84), g, 5); R.tube(P().m(74, 84).l(68, 94), g, 5);
    R.part(P().circ(38, 11, 8.5).circ(38, 11, 4.5, true), g, { d: 2.4 }); R.part(P().rr(33, 16, 10, 10, 2), g, { d: 2.4, tex: grooveTex });
    R.part(P().circ(36, 60, 35), g, { d: 8, hw: 1.4 }); const d = R.part(P().circ(36, 60, 27), '#e8e0c8', { d: 4, inset: true, out: false }); numerals(R, 36, 60, 24);
    R.part(P().circ(36, 74, 6.5), '#d5ccb0', { ...IN }); R.line(P().m(36, 60).l(25, 53).m(36, 60).l(48, 45), T2(o, '#27425e'), 3.4, { u: true }); R.line(P().m(36, 74).l(39, 70), K, 1.4, { u: true }); glint(R, P().m(13, 56).q(17, 40, 32, 36).q(20, 44, 17, 60).z(), 0.45, d);
  },
  (R, o) => { // square dress watch
    const g = T(o, GOLD), s = T2(o, '#2d2623');
    R.part(P().rr(22, 0, 36, 34, 3), s, { d: 4 }); R.part(P().rr(22, 68, 36, 32, 3), s, { d: 4 }); stitch(R, P().m(26, 2).l(26, 24).m(54, 2).l(54, 24).m(26, 78).l(26, 98).m(54, 78).l(54, 98), null, 0.4);
    R.part(P().rr(65, 45, 9, 10, 2), g, { d: 2 }); R.part(P().rr(12, 20, 56, 60, 5), g, { d: 7 }); const d = R.part(P().rr(20, 28, 40, 44, 2), '#ece4cf', { d: 3, inset: true, out: false });
    R.line(P().m(40, 31).l(40, 38).m(40, 62).l(40, 69).m(23, 50).l(30, 50).m(50, 50).l(57, 50), K, 2.6, { u: true }); R.line(P().m(40, 50).l(40, 36).m(40, 50).l(50, 57), K, 3, { u: true }); R.fill(P().poly([20, 28, 38, 28, 20, 56]), '#ffffff', { a: 0.35, clip: d });
  },
  (R, o) => { // diver's watch on a steel band
    const c = T(o, '#274b5e'), g = C.steel;
    [[0, 0], [11, 0], [80, 0], [90, 0]].forEach(([y]) => R.part(P().rr(24, y, 32, 11, 2), g, { d: 3 })); R.part(P().rr(68, 43, 11, 13, 3), g, { d: 3 });
    R.part(P().circ(40, 50, 34), g, { d: 7 }); R.part(P().circ(40, 50, 30.5), c, { d: 3, out: false }); const t = P(); round(12, (x, y, i) => i && t.m(40 + 29 * x, 50 + 29 * y).l(40 + 25 * x, 50 + 25 * y)); R.line(t, '#d8e0d6', 2, { u: true }); R.fill(P().poly([36, 21, 44, 21, 40, 28]), T2(o, C.flare));
    R.part(P().circ(40, 50, 21.5), '#14191b', { ...IN }); const n = P(); round(12, (x, y) => n.circ(40 + 17 * x, 50 + 17 * y, 2)); R.fill(n, '#bfe0c8'); R.line(P().m(40, 50).l(31, 45).m(40, 50).l(45, 37), '#d8efdc', 3.6, { u: true }); R.fill(P().circ(40, 50, 2.6), '#d8efdc');
  },
  (R, o) => { // nurse's fob watch, worn upside down
    const g = T(o, C.steelL), e = T2(o, '#4f8a80');
    R.part(P().rr(14, 2, 52, 12, 5), g, { d: 3 }); if (o.mark) emb(R, o.mark, 40, 8, 4, K); chain(R, P().m(28, 14).l(32, 38), g, 4); chain(R, P().m(52, 14).l(48, 38), g, 4); R.part(P().rr(33, 30, 14, 10, 3), g, { d: 2 });
    R.part(P().circ(40, 66, 31), e, { d: 7 }); R.part(P().circ(40, 66, 24), '#ece6d4', { d: 3, inset: true, out: false }); numerals(R, 40, 66, 21); R.line(P().m(40, 66).l(40, 80).m(40, 66).l(29, 71), K, 3, { u: true }); R.line(P().m(40, 66).l(54, 54), RED, 1.8, { u: true });
  },
  (R, o) => { // stopwatch
    const g = T(o, C.steelL); R.part(P().rr(34, 2, 12, 16, 3), g, { d: 3, tex: grooveTex }); R.part(P(0.7, 40, 58).rr(35, 12, 10, 12, 3), g, { d: 3 }); R.part(P(-0.7, 40, 58).rr(35, 12, 10, 12, 3), T2(o, RED), { d: 3 });
    R.part(P().circ(40, 58, 38), g, { d: 8 }); R.part(P().circ(40, 58, 31), '#ece6d4', { d: 4, inset: true, out: false }); const t = P(); round(20, (x, y, i) => t.m(40 + 29 * x, 58 + 29 * y).l(40 + (i % 5 ? 25 : 21) * x, 58 + (i % 5 ? 25 : 21) * y)); R.line(t, K, 1.7, { u: true });
    R.part(P().circ(40, 46, 7), '#d8d0b8', { ...IN }); R.line(P().m(37, 66).l(54, 38), RED, 2.6, { u: true }); R.fill(P().circ(40, 58, 3.4), K); word(R, '30', 40, 77, 10, K);
  },
]);
form('brooch', 100, 92, [
  (R, o) => { // cameo
    const g = T(o, GOLD); R.part(P().ell(50, 46, 37, 45), g, { d: 5 }); const s = P(); round(18, (x, y) => s.circ(50 + 33 * x, 46 + 41 * y, 3)); R.fill(s, shade(g, 0.4), { a: 0.9 });
    const b = R.part(P().ell(50, 46, 28, 35.5), T2(o, '#8c4f3c'), { d: 4, inset: true, out: false });
    R.part(P().m(36, 81).c(38, 66, 50, 70, 50, 58).c(42, 58, 40, 54, 41, 49).l(37, 47).l(42, 38).c(42, 24, 62, 20, 67, 34).c(70, 46, 62, 52, 62, 60).c(66, 68, 70, 70, 71, 80).z(), '#ece2cc', { d: 4, out: false }); R.line(P().m(48, 28).q(60, 28, 62, 44).m(52, 24).q(66, 26, 67, 42), '#b09a80', 1.6, { u: true, clip: b });
  },
  (R, o) => { // scallop shell
    const c = T(o, '#d6a08c'); R.part(poly([32, 72, 68, 72, 74, 88, 26, 88], 4), GOLD, { d: 4 });
    const s = P().m(50, 84); for (let i = 0; i <= 8; i++) { const a = Math.PI + 0.12 + i * (Math.PI - 0.24) / 8; s.l(50 + 46 * Math.cos(a), 70 + 62 * Math.sin(a) * (0.96)); if (i < 8) { const b = a + (Math.PI - 0.24) / 16; s.q(50 + 54 * Math.cos(a + 0.06), 70 + 72 * Math.sin(a + 0.06), 50 + 51 * Math.cos(b), 70 + 67 * Math.sin(b)); } } const b = R.part(s.z(), c, { d: 9 });
    const l = P(); for (let i = 1; i < 8; i++) { const a = Math.PI + 0.12 + i * (Math.PI - 0.24) / 8; l.m(50, 84).l(50 + 46 * Math.cos(a), 70 + 60 * Math.sin(a)); } R.line(l, shade(c, -0.45), 1.5, { a: 0.7, clip: b }); R.line(P().m(18, 52).q(50, 14, 82, 52), shade(c, 0.5), 4, { u: true, a: 0.5, clip: b }); R.part(P().circ(50, 80, 9), '#ece4d6', { d: 3 }); glint(R, P().ell(47, 77, 3, 2), 0.9);
  },
  (R, o) => { // spray of leaves with pearls
    const g = T(o, C.steelL); R.tube(P().m(14, 86).c(34, 66, 52, 50, 74, 10), g, 4.6);
    const lf = (x, y, a, k) => R.part(P(a, x, y).m(x, y).q(x + 14, y - 13, x + 34, y).q(x + 14, y + 13, x, y).z(), k, { d: 4 }); lf(34, 67, -1.9, g); lf(38, 63, 0.1, shade(g, -0.08)); lf(51, 48, -2, g); lf(56, 42, 0, shade(g, -0.08)); lf(70, 20, -1.2, g);
    const p = P().circ(30, 84, 8).circ(46, 76, 7).circ(82, 58, 6.5); R.part(p, T2(o, '#e8decb'), { d: 3 }); glint(R, P().circ(27, 81, 2.4).circ(43.5, 73.5, 2).circ(80, 56, 2), 0.9);
  },
  (R, o) => { // enamelled dragonfly
    const c = T(o, '#3f8a86'), g = T2(o, GOLD); const w = (a, l, y) => R.part(P(a, 50, y).ell(50 + l * 0.56, y, l * 0.5, 8), c, { alpha: 0.85, d: 3 }); w(-0.32, 52, 34); w(Math.PI + 0.32, 52, 34); w(0.28, 46, 42); w(Math.PI - 0.28, 46, 42);
    R.line(P().m(56, 32).l(94, 20).m(44, 32).l(6, 20).m(56, 44).l(90, 53).m(44, 44).l(10, 53), g, 1.6, { u: true, a: 0.9 });
    R.part(P().rr(46, 40, 8, 50, 4), g, { d: 3 }); R.line(P().m(46, 58).l(54, 58).m(46, 67).l(54, 67).m(46, 76).l(54, 76), OUTLINE, 1.4, { a: 0.6 }); R.part(P().ell(50, 36, 8, 12), g, { d: 3 }); R.part(P().circ(44, 20, 6.4).circ(57, 20, 6.4), RED, { d: 2.4 });
  },
  (R, o) => { // sash clasp: silver waves and a moon
    const g = T(o, C.steelL); R.part(P().rr(0, 34, 100, 24, 3), T2(o, '#6a3040'), { d: 4 }); R.part(P().rr(14, 16, 72, 60, 14), g, { d: 7 }); const b = R.part(P().rr(21, 23, 58, 46, 9), '#26343c', { ...IN }); R.part(P().circ(61, 37, 9), GOLD, { d: 3, out: false });
    R.part(P().m(20, 58).c(28, 40, 38, 42, 44, 52).c(50, 42, 60, 46, 64, 56).c(70, 50, 76, 52, 80, 58).l(80, 70).l(20, 70).z(), g, { d: 4, out: false }); R.line(P().m(24, 64).q(34, 54, 44, 62).q(56, 54, 66, 64), OUTLINE, 1.2, { a: 0.5, clip: b });
  },
]);
form('comb', 104, 84, [
  (R, o) => { // half-moon comb
    const c = T(o, '#a5713a'); const t = P(); for (let i = 0; i < 17; i++) t.rect(10 + i * 5, 46, 2.9, 33 - Math.abs(i - 8) * 1.6); R.part(t, shade(c, -0.12), { d: 1.4 });
    const b = R.part(P().m(3, 48).c(8, 8, 32, 3, 52, 3).c(72, 3, 96, 8, 101, 48).q(52, 38, 3, 48).z(), c, { d: 7 }); const e = T2(o, GOLD); emb(R, o.mark || 'crane', 40, 23, 13, e, { clip: b }); R.fill(P().circ(66, 18, 3).circ(74, 26, 3.6).circ(64, 30, 2.4), e); glint(R, P().m(16, 28).q(28, 10, 48, 7).q(28, 14, 20, 30).z(), 0.4, b);
  },
  (R, o) => { // hairpin with a glass bead
    const g = T(o, GOLD), c = T2(o, '#3f7f98'); R.tube(P().m(56, 34).l(6, 76), g, 5); R.tube(P().m(62, 40).l(14, 80), g, 5); const b = R.part(P().circ(72, 24, 20), c, { d: 7 }); R.fill(P().circ(66, 28, 4).circ(78, 32, 4).circ(80, 18, 4), WHITE, { a: 0.8, clip: b }); glint(R, P().ell(65, 14, 6, 3.6, false, -0.6), 0.85, b); R.part(P(-0.7, 56, 38).rr(48, 32, 14, 9, 3), g, { d: 2.4 });
  },
  (R, o) => { // silver hairpin with dangling plates
    const g = T(o, C.steelL); R.tube(P().m(6, 8).l(60, 28), g, 4.6); const f = R.part(P().m(48, 12).q(70, -4, 98, 14).q(92, 38, 62, 42).z(), g, { d: 5 }); emb(R, o.mark || 'flower', 74, 21, 10, T2(o, '#8c3f52'), { clip: f });
    const l = P(), pl = P(); for (let i = 0; i < 6; i++) { const x = 60 + i * 7.4, y = 40 - i * 4.4; l.m(x, y).l(x, y + 22); pl.rr(x - 3, y + 22, 6, 17 + (i % 2) * 5, 2); } R.tube(l, g, 1.8); R.part(pl, g, { d: 2 });
  },
]);
form('stone', 92, 88, [
  (R, o) => { const c = T(o, '#3a5f9c'); gem(R, 'round', 46, 45, 42, c); R.line(P().m(18, 34).l(30, 60).m(74, 34).l(60, 60), shade(c, 0.6), 1.2, { a: 0.5 }); R.fill(star(24, 22, 11, 2.2), '#ffffff', { a: 0.95 }); },
  (R, o) => { gem(R, 'step', 46, 44, 38, T(o, '#2f7f5c')); R.line(P().poly([26, 22, 66, 22, 68, 24, 68, 64, 66, 66, 26, 66, 24, 64, 24, 24]), OUTLINE, 1, { a: 0.35 }); R.fill(star(70, 20, 11, 2.2), '#ffffff', { a: 0.9 }); },
  (R, o) => { const c = T(o, '#8a96a8'); const g = gem(R, 'cab', 46, 44, 42, c); R.fill(star(46, 40, 24, 2), '#ffffff', { a: 0.75, clip: g }); R.fill(P(0.785, 46, 40).poly([46, 20, 48, 38, 66, 40, 48, 42, 46, 60, 44, 42, 26, 40, 44, 38]), '#ffffff', { a: 0.45, clip: g }); },
  (R, o) => { gem(R, 'pear', 46, 46, 34, T(o, '#b5862c')); R.fill(star(32, 40, 9, 2), '#ffffff', { a: 0.9 }); },
  (R, o) => { // crystals on their matrix
    const c = T(o, '#8465a0'); const cr = (x, y, a, h, w) => { const q = () => P(a, x, y); R.part(q().poly([x - w, y, x - w, y - h, x, y - h - w * 1.3, x + w, y - h, x + w, y]), c, { d: 4, alpha: 0.95 }); R.fill(q().poly([x - w, y, x - w, y - h, x, y - h - w * 1.3, x - w * 0.2, y - h, x - w * 0.2, y]), shade(c, 0.5), { a: 0.55 }); };
    cr(26, 66, -0.5, 28, 9); cr(66, 66, 0.5, 26, 10); cr(46, 66, 0, 40, 12); cr(58, 72, 0.18, 22, 8); R.part(P().sm([4, 62, 20, 56, 46, 64, 74, 56, 90, 66, 86, 86, 46, 90, 8, 86]), T2(o, '#6a6358'), { d: 7, tex: stippleTex });
  },
  (R, o) => { // pearl in its shell
    const c = T(o, '#6c6a62'); R.part(P().m(8, 44).c(8, 4, 82, 0, 86, 42).q(46, 34, 8, 44).z(), c, { d: 6 }); R.part(P().m(14, 42).c(16, 14, 76, 10, 80, 40).q(46, 34, 14, 42).z(), '#cfd8d0', { d: 5, inset: true, out: false }); R.part(P().m(4, 48).q(46, 30, 90, 46).c(88, 82, 62, 87, 46, 87).c(26, 87, 6, 80, 4, 48).z(), c, { d: 8 }); const b = R.part(P().ell(47, 53, 35, 16), '#d8d4cc', { d: 5, inset: true, out: false }); R.fill(P().ell(34, 58, 16, 6), '#e2a8a0', { a: 0.4, clip: b });
    R.part(P().circ(52, 47, 15), T2(o, '#ece4d8'), { d: 6 }); glint(R, P().ell(46.5, 41, 4.6, 3.2, false, -0.6), 0.95);
  },
]);
form('neck', 98, 100, [
  (R, o) => { // string of pearls
    const c = T(o, '#e6dccb'); R.line(P().ell(49, 46, 40, 40), OUTLINE, 2, {}); const s = P(); for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (i + 0.5) * TAU / 24, r = 3.6 + 3 * Math.sin((i + 0.5) / 24 * Math.PI); s.circ(49 + 40 * Math.cos(a), 46 + 42 * Math.sin(a), r); } R.part(s, c, { d: 3 }); const g = P(); for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (i + 0.5) * TAU / 24; g.circ(47.6 + 40 * Math.cos(a), 44 + 42 * Math.sin(a), 1.5); } glint(R, g, 0.9); R.part(P().rr(43, 0, 12, 8, 2), GOLD, { d: 2 });
  },
  (R, o) => { // pendant with a drop
    const g = T(o, GOLD); chain(R, P().m(49, 52).c(20, 36, 4, 20, 22, 4).c(40, -2, 60, -2, 76, 4).c(94, 20, 78, 36, 49, 52), g, 4.4); R.part(P().circ(49, 53, 6).circ(49, 53, 2.6, true), g, { d: 2 }); R.part(P().m(49, 54).c(56, 62, 74, 70, 74, 82).c(74, 104, 24, 104, 24, 82).c(24, 70, 42, 62, 49, 54).z(), g, { d: 4 }); gem(R, 'pear', 49, 80, 15, T2(o, '#4d7fa8'));
  },
  (R, o) => { // open locket
    const g = T(o, C.brass); chain(R, P().m(30, 34).c(6, 18, 24, 0, 49, 4).c(74, 0, 92, 18, 68, 34), g, 4.4);
    const h = (x) => { R.part(P().ell(x, 66, 22, 30), g, { d: 5 }); return R.part(P().ell(x, 66, 16, 23.5), '#cbbd98', { d: 2, inset: true, out: false }); }; const a = h(25), b = h(73); scene(R, 'face', 9, 42, 32, 46, a, true); txt(R, 62, 58, 22, 3, 8, b, 0.7); R.part(P().rr(46, 58, 7, 16, 2), g, { d: 2 });
  },
]);
form('drops', 100, 86, [
  (R, o) => { // earrings
    const g = T(o, GOLD), c = T2(o, '#a83a4a'); [26, 74].forEach((x) => { R.tube(P().m(x, 26).c(x + 2, 4, x - 18, 2, x - 14, 18), g, 3); R.part(P().circ(x, 28, 7), g, { d: 2.4 }); R.part(P().rr(x - 2, 33, 4, 8, 1), g, { d: 1 }); gem(R, 'pear', x, 62, 17, c); });
  },
  (R, o) => { // cuff links
    const g = T(o, C.steelL), e = T2(o, '#2f4a66'); const one = (x, y) => { R.part(P().rr(x - 6, y + 8, 12, 26, 2), g, { d: 3 }); R.part(P(-0.25, x, y + 36).rr(x - 16, y + 31, 32, 10, 5), g, { d: 3 }); R.part(P().ell(x, y, 23, 21), g, { d: 5 }); const f = R.part(P().ell(x, y, 17, 15), e, { d: 3, inset: true, out: false }); emb(R, o.mark || 'helm', x, y, 11, g, { clip: f }); }; one(72, 40); one(27, 24);
  },
  (R, o) => { // cigarette case
    const g = T(o, C.steelL), e = T2(o, GOLD); const c = P(); for (let i = 0; i < 5; i++) c.rr(20 + i * 11, 2, 9, 26, 2); R.part(c, '#e2d8c0', { d: 2.6 }); const b = R.part(P().rr(6, 16, 88, 66, 8), g, { d: 8 }); const l = P(); for (let i = 0; i < 9; i++) l.m(-10 + i * 14, 82).l(24 + i * 14, 16); R.line(l, OUTLINE, 1, { a: 0.28, clip: b }); R.part(P().ell(50, 49, 19, 16), e, { d: 3, out: false }); emb(R, o.mark || 'ship', 50, 49, 11, K); R.part(P().rr(42, 12, 16, 7, 2), e, { d: 2 }); glint(R, P().poly([14, 78, 14, 24, 20, 20, 20, 78]), 0.4, b);
  },
]);

// ================================================================================================ art
form('statue', 84, 104, [
  (R, o) => { // marble bust
    const c = T(o, '#cfc8b8'); R.part(P().circ(67, 17, 10), shade(c, -0.12), { d: 4 }); R.part(poly([24, 84, 60, 84, 66, 102, 18, 102], 2), '#4a4a46', { d: 5 }); R.part(P().m(6, 86).c(6, 66, 28, 66, 32, 58).l(52, 58).c(56, 66, 78, 66, 78, 86).q(42, 94, 6, 86).z(), c, { d: 8 }); R.part(P().rr(33, 46, 18, 20, 4), shade(c, -0.12), { d: 4 });
    R.part(P().m(24, 26).c(22, 4, 60, 2, 62, 28).c(62, 46, 52, 56, 42, 56).c(30, 56, 25, 44, 24, 26).z(), c, { d: 7 }); R.part(P().m(20, 32).c(10, 4, 36, -4, 46, 3).c(66, 0, 74, 24, 66, 42).c(60, 40, 62, 26, 50, 18).c(38, 24, 30, 20, 26, 34).z(), shade(c, -0.08), { d: 4 }); R.line(P().m(32, 32).l(39, 32).m(47, 32).l(54, 32).m(43, 32).l(42, 41).l(45, 41).m(38, 48).q(43, 50, 48, 47), shade(c, -0.6), 2, { u: true, a: 0.8 });
  },
  (R, o) => { // small stone guardian with a red bib
    const c = T(o, '#8f948c'); R.part(P().rr(8, 92, 68, 11, 3), shade(c, -0.15), { d: 4, tex: stippleTex }); R.part(P().m(20, 94).c(8, 66, 16, 46, 42, 46).c(68, 46, 76, 66, 64, 94).z(), c, { d: 9, tex: stippleTex }); R.part(P().circ(42, 26, 24), c, { d: 8, tex: stippleTex });
    R.part(P().m(18, 48).q(42, 60, 66, 48).l(64, 66).q(42, 82, 20, 66).z(), T2(o, RED), { d: 4 }); R.line(P().m(28, 27).q(32, 31, 37, 27).m(47, 27).q(52, 31, 56, 27).m(37, 38).q(42, 41, 47, 38), K, 2.4, { u: true, a: 0.85 }); R.part(P().ell(42, 84, 12, 6), shade(c, 0.08), { d: 3, out: false }); R.fill(P().circ(26, 16, 5).circ(60, 40, 4), '#6c7d52', { a: 0.6 });
  },
  (R, o) => { // bronze heron
    const c = T(o, '#5f7a68'); R.part(P().ell(42, 97, 32, 7), T2(o, '#5a3a28'), { d: 4 }); R.tube(P().m(44, 66).l(42, 95).m(52, 66).l(58, 78).l(48, 84), c, 4); R.part(P().m(14, 60).c(26, 34, 56, 34, 68, 52).c(80, 60, 80, 72, 74, 80).c(56, 76, 30, 78, 14, 60).z(), c, { d: 7 }); R.line(P().m(30, 58).q(50, 52, 74, 74).m(34, 64).q(50, 62, 66, 74), OUTLINE, 1.4, { a: 0.5 });
    R.tube(P().m(24, 54).c(8, 42, 40, 32, 24, 16), c, 9); R.part(P().m(14, 12).c(20, 2, 36, 6, 34, 16).c(32, 24, 22, 24, 16, 18).l(0, 20).z(), c, { d: 3 }); R.tube(P().m(32, 10).l(48, 12), c, 2.8); R.fill(P().circ(22, 13, 2), GOLD);
  },
]);
form('carving', 116, 90, [
  (R, o) => { // wooden bear with a salmon
    const c = T(o, '#5e4030'); R.part(P().rr(6, 80, 104, 9, 3), '#a57c4a', { d: 4 }); R.part(poly([84, 50, 104, 50, 100, 82, 84, 82], 4).rp([40, 54, 54, 54, 52, 82, 36, 82], 4), shade(c, -0.25), { d: 4 });
    R.part(P().m(20, 40).c(34, 14, 58, 22, 72, 18).c(100, 14, 112, 40, 106, 62).l(98, 82).l(74, 82).l(74, 64).l(52, 62).l(40, 82).l(20, 82).c(26, 66, 18, 60, 20, 40).z(), c, { d: 9 }); R.part(P().circ(18, 18, 6).circ(42, 14, 6), c, { d: 3 }); R.part(P().m(4, 40).c(4, 14, 46, 8, 46, 34).c(46, 52, 24, 58, 12, 54).c(4, 52, 4, 46, 4, 40).z(), c, { d: 6 });
    R.line(P().m(58, 28).l(66, 38).m(72, 26).l(82, 38).m(86, 28).l(96, 42).m(62, 44).l(68, 54).m(80, 48).l(88, 58), shade(c, 0.35), 2, { u: true, a: 0.7 }); R.part(P().m(0, 52).c(8, 42, 24, 44, 32, 50).l(42, 44).l(42, 60).l(32, 55).c(22, 62, 8, 60, 0, 52).z(), '#c98a72', { d: 3 }); R.fill(P().circ(16, 32, 2.8).circ(30, 30, 2.8), K); R.fill(P().ell(6, 41, 4, 3), K);
  },
  (R, o) => { // netsuke: a curled rabbit on its cord
    const c = T(o, '#dccba4'); R.tube(P().m(92, 20).c(112, 4, 118, 30, 104, 40).c(96, 50, 110, 60, 106, 78), T2(o, '#8a3a34'), 4.6); R.part(P().m(20, 60).c(16, 24, 60, 14, 82, 26).c(110, 40, 104, 84, 72, 86).l(34, 86).c(24, 84, 20, 74, 20, 60).z(), c, { d: 10 });
    R.part(P().m(34, 34).c(44, 8, 88, 4, 92, 18).c(86, 30, 56, 32, 44, 42).z(), shade(c, 0.06), { d: 4 }); R.line(P().m(48, 32).c(58, 20, 74, 14, 86, 17), '#a07a4c', 1.8, { u: true, a: 0.8 }); R.part(P().ell(28, 48, 25, 20), c, { d: 6 }); R.fill(P().circ(20, 44, 3.6), '#6b2a22'); R.line(P().m(4, 50).q(8, 56, 14, 54).m(60, 62).q(76, 48, 92, 62).m(38, 76).q(48, 70, 58, 80), '#8a6640', 2, { u: true, a: 0.8 }); glint(R, P().ell(34, 35, 8, 3, false, -0.2), 0.5);
  },
]);
form('vase', 84, 104, [
  (R, o) => { // tall painted vase
    const c = T(o, '#d9dbd2'), e = T2(o, '#36587c'); const b = R.part(P().m(30, 4).l(54, 4).c(50, 14, 50, 22, 50, 28).c(76, 38, 78, 66, 60, 90).l(62, 102).l(22, 102).l(24, 90).c(6, 66, 8, 38, 34, 28).c(34, 22, 34, 14, 30, 4).z(), c, { d: 9 });
    R.fill(P().rect(0, 24, 84, 4).rect(0, 88, 84, 4), e, { clip: b }); emb(R, o.mark || 'crane', 40, 57, 19, e, { clip: b }); R.fill(P().circ(20, 46, 3).circ(62, 74, 4).circ(66, 48, 2.6), e, { clip: b, a: 0.8 }); R.part(P().ell(42, 4.5, 13, 3.5), e, { d: 1 }); glint(R, P().m(17, 66).c(14, 50, 22, 38, 34, 33).c(24, 42, 20, 54, 23, 72).z(), 0.55, b);
  },
  (R, o) => { // storage jar with running glaze
    const c = T(o, '#7a5236'), e = T2(o, '#6f9083'); const b = R.part(P().m(24, 14).l(60, 14).c(60, 22, 82, 26, 82, 52).c(82, 78, 66, 92, 62, 102).l(22, 102).c(18, 92, 2, 78, 2, 52).c(2, 26, 24, 22, 24, 14).z(), c, { d: 11 });
    R.fill(P().m(-4, 0).l(88, 0).l(88, 50).q(80, 60, 74, 48).q(68, 84, 60, 52).q(54, 70, 48, 54).q(40, 92, 32, 54).q(24, 66, 18, 50).q(8, 74, -4, 46).z(), e, { clip: b, a: 0.95 }); R.part(P().rr(20, 6, 44, 11, 5), e, { d: 3 }); R.part(P().rr(6, 34, 12, 9, 4).rr(66, 34, 12, 9, 4), shade(e, -0.15), { d: 3 }); glint(R, P().m(12, 52).c(12, 38, 22, 30, 30, 28).c(22, 36, 18, 44, 18, 58).z(), 0.5, b); if (o.mark) emb(R, o.mark, 42, 84, 8, '#cfae7c', { clip: b });
  },
  (R, o) => { // sake flask and cup
    const c = T(o, '#8f9a8c'), e = T2(o, '#7c3b2c'); const b = R.part(P().m(22, 6).l(40, 6).c(36, 16, 38, 28, 42, 36).c(62, 50, 58, 96, 54, 100).l(8, 100).c(4, 96, 0, 50, 20, 36).c(24, 28, 26, 16, 22, 6).z(), c, { d: 9 }); R.fill(P().rect(-4, 50, 70, 4).rect(-4, 86, 70, 4), e, { clip: b }); emb(R, o.mark || 'moon', 31, 70, 12, e, { clip: b }); R.part(P().ell(31, 6.5, 10, 3), shade(c, 0.15), { d: 1 });
    R.part(P().m(50, 74).l(84, 74).c(84, 90, 76, 96, 74, 102).l(60, 102).c(58, 96, 50, 90, 50, 74).z(), c, { d: 5 }); R.part(P().ell(67, 74, 17, 4.6), shade(c, 0.12), { d: 1 }); R.fill(P().ell(67, 75, 13, 2.8), '#e4ddc4', { a: 0.9 }); glint(R, P().rr(12, 56, 4, 28, 2), 0.45, b);
  },
]);
form('paint', 124, 100, [
  (R, o) => { // canvas in a carved gilt frame
    const g = T(o, GOLD), w = P().rr(0, 0, 124, 100, 4).rect(20, 18, 84, 64, true); const c = P().rect(18, 16, 88, 68); R.part(c, '#5a5a50', { d: 0, hl: 0 }); scene(R, o.mark || 'sea', 18, 16, 88, 68, c); R.line(P().m(30, 30).l(60, 28).m(70, 62).l(98, 60).m(34, 72).l(58, 74), '#f0e6c8', 1.4, { a: 0.25 });
    R.part(w, g, { d: 6, hw: 1.4 }); R.line(P().rect(8, 7, 108, 86), shade(g, -0.45), 1.6, { a: 0.7 }); const s = P(); [[8, 8], [116, 8], [8, 92], [116, 92], [62, 7], [62, 93], [7, 50], [117, 50]].forEach(([x, y]) => s.circ(x, y, 6)); R.part(s, shade(g, 0.15), { d: 2.6 });
  },
  (R, o) => { // plain wooden frame
    const g = T(o, C.wood); const m = P().rect(8, 8, 108, 84); R.part(m, T2(o, C.paper), { d: 0, hl: 0 }); const c = P().rect(22, 21, 80, 58); scene(R, o.mark || 'mt', 22, 21, 80, 58, c); R.line(P().rect(22, 21, 80, 58), OUTLINE, 1.2, { a: 0.6 }); R.fill(P().poly([8, 8, 54, 8, 8, 70]), '#ffffff', { a: 0.12 }); R.part(P().rr(0, 0, 124, 100, 2).rect(9, 9, 106, 82, true), g, { d: 4 });
  },
]);
form('scroll', 60, 116, [(R, o) => { // hanging scroll
  const c = T(o, '#4d6a66'); R.tube(P().m(18, 12).l(30, 1).l(42, 12), '#c9b98a', 2.6); R.part(P().rr(4, 10, 52, 7, 3), C.wood, { d: 3 }); const b = R.part(P().rect(6, 15, 48, 88), c, { d: 4 }); R.fill(P().rect(6, 24, 48, 4).rect(6, 90, 48, 4), GOLD, { a: 0.7, clip: b }); const p = R.part(P().rect(12, 31, 36, 56), C.paper, { d: 0, hl: 0.4, out: false });
  if (o.mark === 'mt') { R.fill(P().m(12, 74).c(20, 44, 28, 40, 32, 58).c(36, 50, 42, 52, 48, 70).l(48, 78).l(12, 80).z(), '#3b4644', { a: 0.75, clip: p }); R.fill(P().rect(12, 62, 36, 5).rect(12, 72, 36, 5), C.paper, { a: 0.75, clip: p }); R.fill(P().circ(40, 40, 3.6), RED); } else word(R, o.mark || '波', 30, 57, 33, K, { clip: p });
  R.fill(P().rect(40, 79, 5, 5), RED); R.part(P().rr(5, 100, 50, 9, 3), C.wood, { d: 3 }); R.part(P().rr(0, 100, 7, 9, 2).rr(53, 100, 7, 9, 2), T2(o, '#e0d6bd'), { d: 2 });
}]);
form('lacquer', 108, 92, [
  (R, o) => { // three-tiered box
    const c = T(o, '#1f2221'), e = T2(o, GOLD); [66, 45, 24].forEach((y) => { const b = R.part(P().rr(8, y, 92, 24, 3), c, { d: 6 }); R.line(P().m(8, y + 3).l(100, y + 3), '#b8452f', 3, { u: true, clip: b }); }); const b = R.part(P().rr(4, 8, 100, 18, 5), c, { d: 5 }); emb(R, o.mark || 'crane', 32, 58, 19, e); emb(R, o.mark || 'crane', 76, 48, 13, e); R.fill(P().circ(60, 78, 4).circ(80, 80, 6).circ(18, 38, 3), e); glint(R, P().rr(12, 11, 60, 3, 1.5), 0.5, b);
  },
  (R, o) => { // round tea caddy with scale waves
    const c = T(o, '#8a2f26'), e = T2(o, GOLD); const b = R.part(P().m(14, 42).l(94, 42).c(96, 70, 84, 90, 70, 91).l(38, 91).c(24, 90, 12, 70, 14, 42).z(), c, { d: 10 });
    const s = P(); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 4 + i * 20 + (r % 2) * 10, y = 66 + r * 11; s.m(x - 10, y).e(x, y, 10, 10, Math.PI, 0).m(x - 5.6, y).e(x, y, 5.6, 5.6, Math.PI, 0); } R.line(s, e, 2.2, { u: true, clip: b });
    const l = R.part(P().m(12, 42).c(10, 12, 32, 4, 54, 4).c(76, 4, 98, 12, 96, 42).q(54, 50, 12, 42).z(), c, { d: 9 }); emb(R, 'moon', 68, 24, 9, e, { clip: l }); glint(R, P().m(21, 36).c(21, 19, 34, 12, 48, 10).c(35, 16, 29, 22, 28, 38).z(), 0.55, l);
  },
  (R, o) => { // writing box, open
    const c = T(o, '#232524'), e = T2(o, GOLD); const l = R.part(poly([30, 4, 104, 4, 98, 42, 26, 42], 3), c, { d: 5 }); emb(R, o.mark || 'moon', 48, 23, 12, e, { clip: l }); R.line(P().m(62, 34).q(72, 16, 94, 12).m(68, 36).q(78, 24, 92, 24), e, 1.8, { u: true, clip: l });
    R.part(poly([10, 42, 98, 42, 104, 88, 4, 88], 4), c, { d: 5 }); const t = R.part(poly([15, 47, 93, 47, 97, 82, 11, 82], 2), '#7a2c24', { ...IN }); R.part(P().rr(20, 51, 28, 27, 3), '#4a5254', { d: 3, out: false }); R.part(P().rr(24, 55, 20, 9, 3), '#101515', { ...IN }); R.tube(P().m(58, 54).l(90, 54).m(57, 64).l(90, 64), '#b08a54', 4.6, { out: false }); R.part(P().rr(58, 71, 20, 7, 1), K, { d: 2, out: false });
  },
]);
form('strings', 224, 78, [
  (R, o) => { // violin
    const c = T(o, '#9a4a24'); R.part(P().rr(150, 32, 48, 13, 3), '#a56a3a', { d: 4 }); R.part(P().m(192, 30).c(214, 28, 224, 34, 220, 44).c(216, 54, 202, 52, 204, 44).l(192, 47).z(), c, { d: 4 }); R.part(P().rr(196, 18, 4, 14, 2).rr(206, 18, 4, 14, 2).rr(198, 46, 4, 14, 2), K, { d: 1 });
    const b = R.part(P().m(8, 39).c(4, 6, 40, 0, 62, 12).c(74, 20, 86, 20, 98, 12).c(122, 2, 144, 16, 142, 39).c(144, 62, 122, 76, 98, 66).c(86, 58, 74, 58, 62, 66).c(40, 78, 4, 72, 8, 39).z(), c, { d: 9 }); R.line(P().m(68, 24).c(76, 18, 82, 30, 92, 24).m(68, 54).c(76, 60, 82, 48, 92, 54), K, 2.6, { u: true });
    R.part(poly([96, 34, 188, 36, 188, 42, 96, 44], 1), K, { d: 2 }); R.part(poly([20, 33, 56, 36, 56, 42, 20, 45], 3), K, { d: 2, out: false }); R.part(P().rr(76, 28, 4, 22, 1), '#d8b888', { d: 1, out: false }); R.line(P().m(56, 37).l(196, 37).m(56, 39).l(200, 39).m(56, 41).l(196, 41), '#e6e2d4', 0.9, { a: 0.75 }); R.part(P().ell(16, 58, 13, 9), K, { d: 3 }); glint(R, P().m(16, 30).q(24, 12, 48, 12).q(30, 18, 22, 32).z(), 0.4, b);
  },
  (R, o) => { // three-stringed lute
    const c = T(o, '#7a4028'); R.part(P().rr(66, 33, 134, 11, 3), c, { d: 4 }); R.part(poly([196, 30, 214, 26, 223, 36, 220, 44, 196, 46], 4), c, { d: 4 }); R.part(P().rr(198, 14, 5, 18, 2).rr(206, 46, 5, 18, 2).rr(212, 12, 5, 16, 2), '#e2d9c2', { d: 1.5 }); const b = R.part(P().m(6, 14).q(40, 2, 74, 14).q(82, 39, 74, 64).q(40, 76, 6, 64).q(-2, 39, 6, 14).z(), c, { d: 5 });
    R.part(P().m(11, 18).q(40, 8, 69, 18).q(75, 39, 69, 60).q(40, 70, 11, 60).q(5, 39, 11, 18).z(), T2(o, '#e2d9c0'), { d: 3, inset: true, out: false }); R.line(P().m(6, 36).l(206, 36).m(6, 39).l(210, 39).m(6, 42).l(206, 42), '#6a5a3c', 1, { a: 0.8 }); R.part(P().rr(22, 29, 5, 20, 1), '#e8e0cc', { d: 1.4, out: false }); R.part(poly([84, 58, 126, 52, 134, 74, 88, 66], 3), '#e4d6b0', { d: 3 });
  },
]);
form('accord', 128, 96, [(R, o) => { // accordion
  const c = T(o, '#8f2f2c'); const f = P(); for (let i = 0; i < 6; i++) f.poly([40 + i * 9, 12 + (i % 2) * 5, 49 + i * 9, 12 + ((i + 1) % 2) * 5, 49 + i * 9, 86 - ((i + 1) % 2) * 5, 40 + i * 9, 86 - (i % 2) * 5]); R.part(f, '#4a403c', { d: 3 }); const l = P(); for (let i = 0; i < 6; i += 2) l.m(49 + i * 9, 12).l(49 + i * 9, 86); R.line(l, GOLD, 1.8, { u: true });
  R.part(P().rr(2, 6, 40, 86, 6), c, { d: 7 }); R.part(P().rr(92, 6, 34, 86, 6), c, { d: 7 }); const k = P(); for (let i = 0; i < 9; i++) k.rect(4, 13 + i * 8, 16, 7.2); R.part(k, WHITE, { d: 1, out: false }); const bk = P(); [0, 1, 3, 4, 5, 7].forEach((i) => bk.rect(4, 18.4 + i * 8, 9, 4.6)); R.fill(bk, K);
  const g = P(); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) g.circ(99 + i * 6.8, 20 + j * 9.6, 2.4); R.part(g, WHITE, { d: 1, out: false }); R.line(P().m(26, 20).l(36, 14).m(26, 34).l(36, 28).m(26, 48).l(36, 42).m(26, 62).l(36, 56).m(26, 76).l(36, 70), GOLD, 2.6, { u: true }); if (o.mark) emb(R, o.mark, 66, 48, 8, GOLD);
}]);
form('horn', 136, 84, [
  (R, o) => { // cornet
    const c = T(o, C.brass); R.tube(P().m(6, 26).l(108, 26).m(30, 58).c(12, 58, 12, 40, 30, 42).l(92, 42).c(108, 42, 108, 60, 92, 60).l(30, 60), c, 6.4); R.part(P().m(100, 22).c(116, 20, 124, 12, 130, 2).c(138, 16, 138, 38, 130, 52).c(124, 40, 116, 32, 100, 30).z(), c, { d: 5 }); R.part(P().ell(131, 27, 4.6, 25), shade(c, -0.4), { d: 2, inset: true, out: false }); R.part(poly([0, 20, 9, 23, 9, 30, 0, 33], 1), C.steelL, { d: 2 });
    [48, 62, 76].forEach((x) => { R.part(P().rr(x - 5, 28, 11, 40, 3), c, { d: 3 }); R.part(P().rr(x - 1.4, 14, 4, 15, 1), C.steelL, { d: 1 }); R.part(P().ell(x + 0.5, 13, 5, 3), T2(o, WHITE), { d: 1 }); }); glint(R, P().m(102, 23).c(114, 22, 122, 16, 127, 9).c(122, 20, 114, 25, 102, 26).z(), 0.6);
  },
  (R, o) => { // conch trumpet
    const c = T(o, '#d2b48c'); R.tube(P().m(30, 50).c(34, 84, 72, 88, 92, 70), T2(o, RED), 4.4);
    const b = R.part(P().m(18, 42).l(36, 27).q(40, 20, 48, 20).q(54, 10, 66, 11).c(78, -2, 116, 0, 130, 22).c(138, 38, 132, 60, 112, 78).c(100, 84, 86, 80, 76, 70).c(66, 72, 56, 66, 52, 60).c(42, 60, 38, 56, 36, 52).l(18, 48).z(), c, { d: 10 });
    R.line(P().m(36, 27).q(42, 40, 36, 52).m(48, 20).q(58, 40, 52, 60).m(66, 11).q(82, 38, 76, 70), shade(c, -0.55), 2.6, { u: true, a: 0.8, clip: b });
    const f = P(); [[43, 34], [44, 46], [58, 26], [62, 42], [60, 54], [78, 18], [92, 12], [86, 32]].forEach(([x, y]) => f.ell(x, y, 4, 2.6, false, 0.6)); R.fill(f, '#8a5230', { a: 0.75, clip: b });
    R.part(P().m(124, 26).c(134, 44, 122, 66, 104, 74).c(94, 70, 92, 54, 102, 42).c(108, 34, 116, 28, 124, 26).z(), '#e0b09a', { d: 6, inset: true, out: false }); R.fill(P().m(122, 34).c(126, 48, 116, 62, 106, 68).c(102, 60, 106, 46, 122, 34).z(), '#6a3426', { a: 0.75 });
    R.part(poly([1, 38, 10, 40, 22, 36, 24, 54, 10, 50, 1, 52], 2), C.brass, { d: 4 }); R.part(P().rr(26, 60, 9, 20, 3), T2(o, RED), { d: 3, tex: grooveTex });
  },
]);
form('mask', 84, 104, [
  (R, o) => { // carved mask of a young woman
    const c = T(o, '#e2d6bc'); R.tube(P().m(8, 46).c(-6, 70, 14, 84, 4, 102).m(76, 46).c(90, 70, 70, 84, 80, 102), T2(o, RED), 3.6); const b = R.part(P().m(42, 2).c(74, 2, 80, 30, 78, 52).c(76, 78, 56, 98, 42, 98).c(28, 98, 8, 78, 6, 52).c(4, 30, 10, 2, 42, 2).z(), c, { d: 9 }); R.fill(P().m(42, 2).c(60, 10, 72, 24, 76, 56).l(90, 40).l(80, -4).l(4, -4).l(-6, 40).l(8, 56).c(12, 24, 24, 10, 42, 2).z(), '#23211f', { clip: b });
    R.fill(P().ell(27, 26, 8, 3.4).ell(57, 26, 8, 3.4), '#5b5148', { a: 0.7 }); R.fill(P().m(18, 47).q(28, 41, 37, 48).q(28, 52, 18, 47).z().m(47, 48).q(56, 41, 66, 47).q(56, 52, 47, 48).z(), K); R.line(P().m(42, 50).c(40, 58, 36, 62, 38, 64).q(42, 66, 46, 64), shade(c, -0.55), 1.8, { u: true }); R.fill(P().m(31, 75).q(38, 70, 42, 73).q(46, 70, 53, 75).q(42, 85, 31, 75).z(), '#a23a30'); R.fill(P().rect(36, 75, 12, 2.4), K);
  },
  (R, o) => { // horned demon mask
    const c = T(o, '#a8382c'); R.part(P().m(20, 28).c(6, 22, 4, 10, 8, 0).c(14, 10, 24, 12, 32, 18).z().m(64, 28).c(78, 22, 80, 10, 76, 0).c(70, 10, 60, 12, 52, 18).z(), '#dcc890', { d: 4 }); R.part(P().m(42, 12).c(72, 12, 82, 34, 78, 54).c(82, 66, 64, 100, 42, 100).c(20, 100, 2, 66, 6, 54).c(2, 34, 12, 12, 42, 12).z(), c, { d: 9 });
    R.part(P().m(10, 38).c(20, 26, 34, 32, 40, 44).c(30, 42, 20, 42, 10, 38).z().m(74, 38).c(64, 26, 50, 32, 44, 44).c(54, 42, 64, 42, 74, 38).z(), '#2a2320', { d: 1, out: false }); R.part(P().circ(26, 48, 7).circ(58, 48, 7), GOLD, { d: 2, out: false }); R.fill(P().circ(27, 49, 3).circ(57, 49, 3), K); R.part(P().m(42, 46).c(48, 56, 56, 60, 52, 66).l(32, 66).c(28, 60, 36, 56, 42, 46).z(), shade(c, 0.08), { d: 3, out: false });
    R.part(P().m(16, 74).q(42, 66, 68, 74).q(62, 92, 42, 92).q(22, 92, 16, 74).z(), '#2a1512', { ...IN }); R.fill(P().poly([20, 74, 28, 73, 25, 86]).poly([64, 74, 56, 73, 59, 86]).rect(31, 72, 22, 5), GOLD);
  },
]);
form('incense', 96, 104, [(R, o) => { // bronze incense burner
  const c = T(o, '#6b6a48'); R.line(P().m(48, 16).c(34, 6, 62, 0, 50, -14), '#d8ded6', 3, { u: true, a: 0.5 }); R.part(P().m(20, 78).l(32, 78).l(26, 101).l(16, 101).z().m(76, 78).l(64, 78).l(70, 101).l(80, 101).z(), c, { d: 4 }); R.part(P().ell(9, 54, 9, 13).ell(9, 54, 4.6, 8, true).ell(87, 54, 9, 13).ell(87, 54, 4.6, 8, true), c, { d: 3 });
  const b = R.part(P().m(10, 48).l(86, 48).c(88, 74, 70, 86, 48, 86).c(26, 86, 8, 74, 10, 48).z(), c, { d: 9 }); emb(R, o.mark || 'wave', 48, 67, 14, T2(o, C.brass), { clip: b }); R.part(P().rr(6, 42, 84, 9, 3), shade(c, 0.1), { d: 3 }); const l = R.part(P().m(16, 42).c(18, 24, 34, 22, 48, 22).c(62, 22, 78, 24, 80, 42).z(), c, { d: 6 }); R.fill(P().ell(30, 35, 5, 3).ell(48, 33, 5, 3).ell(66, 35, 5, 3), '#101514', { clip: l }); R.part(P().m(38, 24).c(36, 10, 46, 6, 52, 8).c(62, 8, 62, 18, 58, 24).z(), T2(o, C.brass), { d: 3 }); glint(R, P().rr(20, 54, 4, 16, 2), 0.35, b);
}]);
form('ogi', 128, 84, [(R, o) => { // folding fan
  const c = T(o, GOLD), e = T2(o, '#a83a2c'); const a0 = -2.72, a1 = -0.42, X = 64, Y = 76, n = 12; const at = (a, r) => [X + r * Math.cos(a), Y + r * Math.sin(a) * 1.04]; const ribs = P(); for (let i = 0; i <= n; i += 1) { const a = a0 + (a1 - a0) * i / n; ribs.m(X, Y).l(...at(a, 40)); } R.tube(ribs, '#4a2f20', 2.4);
  const s = P().m(...at(a0, 34)); for (let i = 0; i <= n; i++) s.l(...at(a0 + (a1 - a0) * i / n, i % 2 ? 70 : 72.5)); for (let i = n; i >= 0; i--) s.l(...at(a0 + (a1 - a0) * i / n, i % 2 ? 33 : 35)); const b = R.part(s.z(), c, { d: 5 }); R.fill(P().circ(78, 26, 13), e, { clip: b }); emb(R, o.mark || 'crane', 40, 34, 12, WHITE, { clip: b });
  const f = P(); for (let i = 1; i < n; i += 2) { const a = a0 + (a1 - a0) * i / n, d = (a1 - a0) / n; f.m(...at(a, 34)).l(...at(a, 71)).l(...at(a + d, 72)).l(...at(a + d, 34)).z(); } R.fill(f, OUTLINE, { a: 0.17, clip: b }); R.part(P().circ(X, Y, 5), C.brass, { d: 2 });
}]);
form('tsuba', 92, 92, [(R, o) => { // pierced sword guard
  const c = T(o, '#3b3d3c'), e = T2(o, GOLD); 
  const b = P().m(46, 2).c(70, 2, 74, 10, 82, 18).c(92, 30, 92, 62, 82, 74).c(74, 82, 70, 90, 46, 90).c(22, 90, 18, 82, 10, 74).c(0, 62, 0, 30, 10, 18).c(18, 10, 22, 2, 46, 2).z(); b.poly([46, 24, 53, 32, 52, 66, 40, 66, 39, 32], true).ell(24, 48, 7, 13, true).ell(68, 48, 7, 13, true); R.part(b, c, { d: 5, tex: stippleTex, hw: 1.6 }); R.line(P().m(46, 6).c(68, 6, 72, 13, 79, 20).c(88, 32, 88, 60, 79, 72).c(72, 79, 68, 86, 46, 86).c(24, 86, 20, 79, 13, 72).c(4, 60, 4, 32, 13, 20).c(20, 13, 24, 6, 46, 6).z(), e, 2.2, { u: true, a: 0.8 });
  emb(R, o.mark || 'wave', 27, 23, 10, e); emb(R, o.mark || 'wave', 66, 76, 9, e); R.fill(P().circ(66, 20, 3).circ(26, 74, 3), e);
}]);
form('screen', 136, 100, [(R, o) => { // small folding screen
  const c = T(o, '#cfa84c'), e = T2(o, '#2f5f74'); for (let i = 0; i < 4; i++) { const x = 2 + i * 33, a = i % 2 ? 8 : 0, z = i % 2 ? 0 : 8; const b = R.part(poly([x, a, x + 33, z, x + 33, 88 + z, x, 88 + a]), i % 2 ? shade(c, -0.14) : c, { d: 3 });
    R.fill(P().m(x, 92).l(x, [66, 60, 74, 66][i]).c(x + 10, [46, 74, 60, 80][i], x + 22, [60, 58, 76, 64][i], x + 33, [60, 74, 66, 58][i]).l(x + 33, 100).z(), e, { clip: b }); if (i === 2) R.fill(P().circ(x + 16, 26, 10), RED, { clip: b }); else emb(R, o.mark || 'bird', x + 16, [30, 44, 0, 34][i], [11, 8, 0, 10][i], WHITE, { clip: b }); R.line(P().poly([x, a, x + 33, z, x + 33, 88 + z, x, 88 + a]), '#3a2418', 3.4, { u: true }); }
}]);

// ================================================================================================ documents
form('letter', 108, 82, [
  (R, o) => { // sealed envelope
    const c = T(o, C.paper); const b = R.part(P().rr(3, 10, 102, 68, 2), c, { d: 6 }); R.line(P().m(4, 78).l(44, 44).m(104, 78).l(64, 44), OUTLINE, 1.1, { a: 0.4, clip: b }); R.part(poly([3, 11, 105, 11, 58, 52, 50, 52], [1, 1, 5, 5]), shade(c, 0.08), { d: 3, ao: 0.4 }); R.part(P().sm([42, 42, 50, 36, 60, 38, 66, 46, 62, 56, 53, 59, 44, 55]), T2(o, RED), { d: 4 }); emb(R, o.mark || 'anchor', 54, 47.5, 7, shade(T2(o, RED), -0.5));
  },
  (R, o) => { // letter drawn from its envelope
    const c = T(o, '#b9a67c'); const p = R.part(P(-0.08, 54, 30).rr(16, 2, 74, 60, 1), C.paper, { d: 3 }); txt(R, 24, 12, 56, 6, 7, p, 0.6, -0.08, T2(o, '#2f4a66')); R.part(poly([2, 40, 54, 66, 106, 36, 106, 80, 2, 80], [2, 6, 2, 2, 2]), c, { d: 6, ao: 0.4 }); R.line(P().m(3, 79).l(46, 60).m(105, 79).l(62, 60), OUTLINE, 1.1, { a: 0.4 }); if (o.mark) emb(R, o.mark, 78, 20, 8, RED, { a: 0.8, clip: p });
  },
  (R, o) => { // bundle of letters tied with string
    const c = T(o, '#d2c49c'); R.part(P(0.07, 54, 40).rr(6, 24, 96, 52, 2), shade(c, -0.22), { d: 4 }); R.part(P(-0.05, 54, 40).rr(4, 17, 98, 54, 2), shade(c, -0.1), { d: 4 }); const b = R.part(P().rr(5, 8, 98, 56, 2), c, { d: 5 }); const s = R.part(P().rect(82, 13, 15, 18), T2(o, '#4d7a86'), { d: 1, out: false }); if (o.mark) emb(R, o.mark, 89.5, 22, 5.5, WHITE, { clip: s }); R.line(P().circ(76, 24, 9), K, 1.6, { a: 0.55, clip: b }); txt(R, 18, 30, 46, 3, 8, b, 0.6); R.tube(P().m(36, 7).l(38, 72).m(4, 40).l(104, 42), '#8a3a30', 3); R.tube(P().m(37, 41).c(20, 26, 22, 50, 37, 41).c(54, 30, 54, 54, 37, 41), '#8a3a30', 3);
  },
  (R, o) => { // letter in a bottle
    const c = T(o, '#7fa394'); const q = () => P(-0.35, 54, 44); R.part(q().rr(24, 34, 50, 22, 6), C.paper, { d: 4, line: false, out: false }); R.line(q().m(28, 42).l(64, 42).m(28, 48).l(58, 48), '#2f4a66', 1.6, { u: true, a: 0.6 }); const s = R.part(q().rr(42, 33, 6, 24, 1), RED, { d: 1, out: false }); const b = R.part(q().m(4, 28).q(4, 22, 12, 22).l(66, 22).c(82, 22, 80, 37, 90, 37).l(104, 37).l(104, 53).l(90, 53).c(80, 53, 82, 68, 66, 68).l(12, 68).q(4, 68, 4, 62).z(), c, { alpha: 0.45, d: 6, hl: 1 }); R.part(q().rr(100, 38, 15, 14, 3), '#b08a54', { d: 3 }); glint(R, q().rr(12, 27, 52, 4, 2), 0.6, b);
  },
  (R, o) => { // envelope that was sent back
    const c = T(o, '#b9c0ac'), e = T2(o, '#2f6a64'); const b = R.part(P().rr(3, 6, 102, 70, 2), c, { d: 6 }); R.part(P().rect(82, 11, 17, 21), e, { d: 1.4, out: false }); emb(R, 'eye', 90.5, 21, 6, WHITE); R.line(P().circ(74, 25, 10).circ(74, 25, 6.5), K, 1.6, { a: 0.55, clip: b }); txt(R, 12, 17, 34, 3, 7, b, 0.55); R.line(P().m(34, 46).l(84, 46).m(34, 55).l(70, 55), K, 3, { u: true, a: 0.6 });
    R.line(P(-0.16, 40, 58).rr(12, 44, 50, 24, 2), RED, 3, { u: true, a: 0.9, clip: b }); emb(R, o.mark || 'x', 37, 56.5, 12, RED, { rot: -0.16, clip: b });
  },
]);
form('ledger', 86, 102, [
  (R, o) => { // bound ledger
    const c = T(o, '#3a5560'), e = T2(o, '#8a3a30'); R.part(P().rr(10, 6, 74, 92, 2), '#cfc4a4', { d: 4 }); R.line(P().m(82, 10).l(82, 96).m(79, 10).l(79, 96), OUTLINE, 0.9, { a: 0.35 }); const b = R.part(P().rr(3, 2, 74, 95, 4), c, { d: 7 }); R.fill(P().rect(3, 2, 15, 95).poly([77, 2, 77, 20, 59, 2]).poly([77, 97, 77, 79, 59, 97]), e, { clip: b }); R.line(P().m(18, 2).l(18, 97), OUTLINE, 1.2, { a: 0.5 }); const l = R.part(P().rr(26, 20, 42, 30, 2), C.paper, { d: 2, out: false }); if (o.mark) emb(R, o.mark, 47, 34, 12, K, { clip: l }); R.line(P().m(30, 46).l(64, 46), K, 1.2, { a: 0.5 }); if (R.lod > 30) R.line(P().m(26, 84).l(52, 84), shade(c, 0.4), 2, { u: true, a: 0.5 });
  },
  (R, o) => { // waterproof log with a strap and pencil
    const c = T(o, '#c07a2c'); R.part(P().rr(8, 5, 74, 92, 5), shade(c, -0.35), { d: 4 }); const b = R.part(P().rr(3, 2, 74, 94, 8), c, { d: 7 }); R.line(P().rr(8, 7, 64, 84, 5), OUTLINE, 1.1, { a: 0.35 }); emb(R, o.mark || 'tower', 34, 34, 17, T2(o, K), { a: 0.85, clip: b }); R.fill(P().rect(18, 60, 32, 4).rect(18, 68, 24, 4), T2(o, K), { a: 0.6 }); R.part(P().rr(60, 0, 10, 99, 2), K, { d: 3 }); R.part(P().rr(57, 44, 16, 13, 2), C.steel, { d: 2 }); R.part(P().rr(76, 18, 8, 52, 2), '#c9a24a', { d: 2.4 }); R.part(poly([76, 70, 84, 70, 80, 80], 1), '#e0c69a', { d: 1 });
  },
  (R, o) => { // three notebooks with index slips
    const c = T(o, '#6f8a78'), e = T2(o, '#b0563c'); const one = (r, x, y, col) => R.part(P(r, 44, 50).rr(x, y, 62, 84, 4), col, { d: 5 }); R.part(P(0.16, 44, 50).rr(76, 20, 9, 8, 1).rr(76, 34, 9, 8, 1).rr(76, 48, 9, 8, 1), GOLD, { d: 1 }); one(0.16, 17, 10, e); one(0.03, 14, 9, '#c0b48e'); const b = one(-0.08, 8, 8, c); R.fill(P(-0.08, 44, 50).rect(8, 8, 9, 84), K, { a: 0.75, clip: b }); const l = R.part(P(-0.08, 44, 50).rr(25, 22, 36, 24, 2), C.paper, { d: 1.6, out: false }); if (o.mark) emb(R, o.mark, 42, 36, 10, K, { clip: l, rot: -0.08 });
  },
  (R, o) => { // pocket diary with a ribbon
    const c = T(o, '#5c3426'); R.part(P().m(48, 88).l(60, 88).l(60, 101).l(54, 96).l(48, 101).z(), RED, { d: 2 }); R.part(P().rr(14, 8, 64, 84, 3), '#d6cbaa', { d: 4 }); const b = R.part(P().rr(8, 5, 64, 84, 7), c, { d: 7 }); stitch(R, P().rr(12, 9, 56, 76, 5), b, 0.5); emb(R, o.mark || 'star4', 40, 40, 15, T2(o, GOLD), { clip: b }); R.part(P().rr(56, 40, 26, 13, 5), shade(c, -0.12), { d: 3 }); R.part(P().circ(64, 46.5, 4), C.brass, { d: 1.6, out: false });
  },
]);
form('open', 128, 86, [(R, o) => { // open book, written full
  const c = T(o, '#5c3a2a'); R.part(P().rr(2, 12, 124, 72, 4), c, { d: 5 }); const l = R.part(P().m(64, 14).c(50, 4, 22, 4, 7, 10).l(7, 76).c(22, 70, 50, 70, 64, 80).z(), C.paper, { d: 4 }); const r = R.part(P().m(64, 14).c(78, 4, 106, 4, 121, 10).l(121, 76).c(106, 70, 78, 70, 64, 80).z(), shade(C.paper, -0.06), { d: 4 }); txt(R, 15, 21, 40, 7, 7.4, l, 0.6, 0, T2(o, '#2f3f52'));
  if (o.mark) { emb(R, o.mark, 93, 32, 15, '#4c5a5c', { a: 0.8, clip: r }); txt(R, 74, 55, 38, 3, 7, r, 0.6, 0, T2(o, '#2f3f52')); } else txt(R, 74, 21, 38, 4, 7.4, r, 0.6, 0, T2(o, '#2f3f52')); R.tube(P().m(64, 14).c(68, 40, 62, 66, 72, 85), RED, 3); R.line(P().m(64, 14).l(64, 80), OUTLINE, 1.4, { a: 0.5 });
}, (R, o) => { // neighbourhood circular: a folder with a list of seals
  const c = T(o, '#4d7a5e'); R.part(poly([4, 8, 62, 8, 62, 84, 4, 84], 4), shade(c, 0.05), { d: 5 }); R.part(poly([62, 8, 124, 8, 124, 84, 62, 84], 4), c, { d: 5 }); R.part(P().rr(60, 6, 6, 80, 2), shade(c, -0.25), { d: 2 });
  const l = R.part(P().rect(10, 16, 44, 62), C.paper, { d: 2, out: false }), r = R.part(P().rect(72, 14, 46, 64), WHITE, { d: 2, out: false }); R.fill(P().rect(16, 22, 32, 6), K, { a: 0.75 }); txt(R, 16, 36, 32, 5, 8, l, 0.55);
  const g = P(); for (let i = 1; i < 5; i++) g.m(72, 14 + i * 12.8).l(118, 14 + i * 12.8); g.m(95, 14).l(95, 78); R.line(g, K, 1.2, { a: 0.45, clip: r }); const s = P(); [[83, 20.4], [106, 20.4], [83, 33.2], [83, 58.8]].forEach(([x, y]) => s.circ(x, y, 4.4)); R.line(s, RED, 2.6, { u: true }); R.part(P().rr(24, 2, 18, 13, 2), C.steel, { d: 3 }); R.tube(P().m(122, 12).c(132, 20, 116, 30, 126, 44), WHITE, 2.4);
}]);
form('report', 84, 102, [
  (R, o) => { // stapled report with a curve
    const c = T(o, C.paper), e = T2(o, RED); R.part(P(0.06, 42, 50).rr(8, 6, 68, 90, 1), shade(c, -0.18), { d: 3 }); const p = R.part(P().rr(6, 4, 68, 92, 1), c, { d: 4 }); R.fill(P().rect(14, 12, 40, 5), K, { a: 0.7 }); R.line(P().m(15, 26).l(15, 56).l(66, 56), K, 1.6, { u: true, a: 0.7 }); R.line(P().m(17, 52).c(34, 52, 40, 50, 46, 38).c(50, 28, 56, 28, 64, 28), e, 3.4, { u: true, clip: p }); txt(R, 14, 66, 50, 3, 7, p, 0.45); R.line(P().m(9, 14).l(16, 8), C.steelD, 2.4, { u: true }); if (o.mark) { R.line(P(-0.2, 56, 82).rr(40, 73, 32, 18, 2), RED, 2.2, { u: true, a: 0.8, clip: p }); emb(R, o.mark, 56, 82, 8, RED, { rot: -0.2, clip: p, a: 0.85 }); }
  },
  (R, o) => { // clipboard
    const c = T(o, '#7d5a38'); R.part(P().rr(4, 8, 76, 93, 5), c, { d: 5 }); const p = R.part(P().rect(11, 17, 62, 78), C.paper, { d: 3, out: false }); const b = P(), k = P(); for (let i = 0; i < 6; i++) { b.rect(17, 31 + i * 10.4, 7, 7); if (i !== 3) k.m(18, 34 + i * 10.4).l(20, 37 + i * 10.4).l(26, 29 + i * 10.4); } R.line(b, K, 1.1, { a: 0.6, clip: p }); R.line(k, T2(o, RED), 2.2, { u: true }); txt(R, 30, 35, 36, 6, 10.4, p, 0.5); R.part(poly([24, 6, 34, 6, 36, 0, 48, 0, 50, 6, 60, 6, 62, 21, 22, 21], 2), C.steel, { d: 3 }); if (o.mark) emb(R, o.mark, 62, 84, 9, RED, { a: 0.75, clip: p });
  },
  (R, o) => { // lever-arch file
    const c = T(o, '#3f5a78'); R.part(poly([28, 4, 82, 10, 82, 90, 28, 98], 2), shade(c, -0.18), { d: 4 }); R.part(poly([72, 8, 80, 10, 80, 90, 72, 92]), C.paper, { d: 2 }); const b = R.part(P().rr(2, 2, 32, 98, 3), c, { d: 6 }); const l = R.part(P().rr(7, 12, 22, 44, 2), C.paper, { d: 2, out: false }); if (o.mark) emb(R, o.mark, 18, 28, 10, K, { clip: l }); R.line(P().m(10, 44).l(26, 44).m(10, 50).l(22, 50), K, 1.1, { a: 0.5 }); R.part(P().circ(18, 76, 8), C.steel, { d: 2, out: false }); R.fill(P().circ(18, 76, 4.6), '#101514'); const t = P().rr(80, 18, 4, 12, 1).rr(80, 36, 4, 12, 1).rr(80, 54, 4, 12, 1); R.part(t, T2(o, '#c9a24a'), { d: 1 });
  },
  (R, o) => { // confidential envelope with string closure
    const c = T(o, C.kraft); const b = R.part(P().rr(5, 6, 74, 94, 2), c, { d: 6 }); R.part(poly([5, 6, 79, 6, 72, 34, 12, 34], [2, 2, 4, 4]), shade(c, 0.08), { d: 3, ao: 0.4 }); R.line(P().m(42, 28).c(56, 36, 30, 46, 42, 50).c(52, 50, 50, 36, 42, 28), RED, 1.9, { u: true }); R.part(P().circ(42, 27, 5).circ(42, 49, 5), RED, { d: 1.8, out: false }); const e = T2(o, RED); R.line(P(-0.14, 42, 74).rr(16, 62, 52, 25, 2), e, 3, { u: true, a: 0.9, clip: b }); emb(R, o.mark || '極秘', 42, 74.5, 11.5, e, { rot: -0.14, clip: b });
  },
]);
form('photo', 104, 86, [
  (R, o) => { // single print
    const c = T(o, C.paper), q = P(-0.09, 52, 43).rr(6, 8, 92, 70, 1); R.part(q, c, { d: 4 }); const i = P(-0.09, 52, 43).rect(12, 14, 80, 58); R.fn((ctx) => { ctx.translate(52, 43); ctx.rotate(-0.09); ctx.translate(-52, -43); }); R.fill(i, '#4a4a40'); scene(R, o.mark || 'sea', 9, 8, 86, 70, i, o.tint2 !== undefined); R.line(P(-0.09, 52, 43).m(74, 8).l(98, 30), WHITE, 1.4, { a: 0.6 }); R.fill(P(-0.09, 52, 43).poly([98, 8, 98, 20, 86, 8]), shade(c, -0.3), { a: 0.9 });
  },
  (R, o) => { // prints in a paper sleeve
    const c = T(o, '#4d7a72'); [[0.16, -0.1], [0.02, 0]].forEach(([r, k]) => R.part(P(r, 52, 60).rr(14, 3, 72, 56, 1), shade(C.paper, k), { d: 3 })); const i = P(0.02, 52, 60).rect(19, 8, 62, 46); R.fill(i, '#4a4a40'); scene(R, o.mark || 'port', 18, 6, 64, 50, i, true); const b = R.part(poly([4, 42, 38, 42, 44, 50, 100, 50, 100, 84, 4, 84], 3), c, { d: 5, ao: 0.4 }); R.fill(P().rect(4, 62, 96, 9), T2(o, '#d8b85e'), { clip: b }); R.fill(P().rect(12, 74, 34, 4), WHITE, { a: 0.6 });
  },
  (R, o) => { // instant photo
    const c = T(o, WHITE); const q = () => P(0.1, 52, 43); R.part(q().rr(18, 1, 68, 84, 2), c, { d: 4 }); const i = q().rect(24, 7, 56, 54); R.fill(i, '#3a3f3a'); scene(R, o.mark || 'fog', 20, 5, 64, 60, i); R.fill(q().poly([24, 7, 54, 7, 24, 40]), '#ffffff', { a: 0.14, clip: i }); R.line(q().m(32, 70).q(40, 66, 46, 71).q(56, 67, 70, 72).m(34, 77).l(52, 77), '#2f3f52', 1.8, { u: true, a: 0.75 });
  },
  (R, o) => { // group picture torn in two
    const c = T(o, C.paper); const L = P(-0.07, 30, 43).poly([3, 10, 48, 10, 42, 22, 50, 34, 42, 48, 50, 60, 44, 76, 3, 76]), Q = P(0.1, 74, 43).poly([56, 10, 101, 10, 101, 76, 52, 76, 58, 60, 50, 48, 58, 34, 50, 22]); R.part(L, c, { d: 3 }); R.part(Q, c, { d: 3 }); const a = P(-0.07, 30, 43).poly([8, 15, 45, 15, 41, 23, 47, 34, 40, 48, 47, 60, 43, 71, 8, 71]), b = P(0.1, 74, 43).poly([57, 15, 96, 15, 96, 71, 55, 71, 60, 60, 53, 48, 60, 34, 54, 23]); scene(R, o.mark || 'crew', 6, 12, 92, 62, a, true); scene(R, o.mark || 'crew', 6, 16, 92, 62, b, true);
  },
  (R, o) => { // set of picture postcards
    const c = T(o, C.paper); R.part(P(0.18, 52, 50).rr(8, 14, 84, 60, 2), '#8a9a92', { d: 3 }); R.part(P(0.07, 52, 50).rr(8, 13, 84, 60, 2), '#b8a47c', { d: 3 }); const b = R.part(P().rr(8, 12, 84, 60, 2), c, { d: 4 }); const i = P().rect(12, 16, 76, 52); scene(R, o.mark || 'lite', 12, 16, 76, 52, i); const w = R.part(P().rr(6, 48, 88, 15, 1), T2(o, '#8a3a30'), { d: 3 }); R.fill(P().rect(22, 53, 40, 2.4).rect(22, 58, 26, 2), WHITE, { a: 0.8, clip: w }); R.fill(P().circ(76, 55.5, 4.4), GOLD);
  },
]);
form('film', 104, 90, [
  (R, o) => { // 35 mm cartridge
    const c = T(o, '#c79a38'), e = T2(o, '#2f4a50'); const f = R.part(poly([44, 34, 102, 34, 102, 78, 44, 78], 1), '#3a2a22', { d: 3 }); const h = P(); for (let i = 0; i < 5; i++) h.rect(56 + i * 9.4, 37, 5, 5).rect(56 + i * 9.4, 70, 5, 5); R.fill(h, '#cfd6cc', { clip: f, a: 0.9 }); R.fill(P().rect(58, 46, 18, 20).rect(80, 46, 18, 20), '#b0713c', { a: 0.6 }); R.part(P().rr(22, 2, 14, 12, 2), K, { d: 3 }); const b = R.part(P().rr(6, 14, 46, 70, 4), c, { d: 9 }); R.part(P().rr(3, 10, 52, 9, 3).rr(3, 79, 52, 9, 3), C.steelD, { d: 3 }); R.fill(P().rect(6, 38, 46, 26), e, { clip: b }); word(R, o.mark || '400', 28, 51, 19, WHITE, { w: 38 });
  },
  (R, o) => { // film can with a label
    const c = T(o, C.steel); R.part(P().ell(50, 58, 47, 29), shade(c, -0.18), { d: 5 }); const b = R.part(P().ell(50, 46, 48, 36), c, { d: 7 }); R.line(P().ell(50, 46, 41, 30), OUTLINE, 1.2, { a: 0.5 }); R.line(P().ell(50, 46, 17, 12), OUTLINE, 1.2, { a: 0.35 }); const l = R.part(P(-0.12, 50, 46).rr(24, 32, 54, 27, 2), C.paper, { d: 2, out: false }); emb(R, o.mark || 'eye', 38, 47, 9, T2(o, RED), { clip: l, rot: -0.12 }); R.line(P(-0.12, 50, 46).m(51, 40).l(73, 40).m(51, 47).l(70, 47).m(51, 54).l(73, 54), K, 1.4, { a: 0.55 }); glint(R, P().m(8, 40).q(16, 20, 40, 14).q(22, 24, 14, 42).z(), 0.45, b); R.part(P().rr(80, 58, 16, 9, 2), RED, { d: 2 });
  },
  (R, o) => { // strips of negatives in a sleeve
    const c = T(o, '#7a4a2c'); R.part(P().rr(4, 4, 96, 82, 3), '#b9c6bd', { d: 4, alpha: 0.9 }); for (let r = 0; r < 3; r++) { const s = R.part(P().rect(9, 9 + r * 25, 86, 21), c, { d: 1.6, out: false }); const f = P(), h = P(); for (let i = 0; i < 4; i++) f.rect(13 + i * 20.6, 13.5 + r * 25, 17, 12); for (let i = 0; i < 12; i++) h.rect(11 + i * 7, 10 + r * 25, 3.4, 2).rect(11 + i * 7, 27 + r * 25, 3.4, 2); R.fill(f, '#d6a878', { a: 0.75, clip: s }); R.fill(h, '#dfe6de', { a: 0.8 }); }
    const m = P().circ(22, 20, 4).rect(36, 17, 10, 8).poly([58, 26, 64, 15, 70, 26]).poly([16, 50, 26, 40, 30, 51]).circ(63, 44, 4).rect(78, 41, 9, 9).circ(43, 70, 4).poly([58, 76, 72, 66, 72, 76]); R.fill(m, '#4a2a18', { a: 0.85 }); R.fill(P().poly([4, 4, 60, 4, 4, 60]), '#ffffff', { a: 0.14 }); if (o.mark) R.line(P().rr(33, 35, 20, 17, 2), T2(o, C.flare), 3, { u: true });
  },
]);
form('media', 100, 90, [
  (R, o) => { // floppy disk
    const c = T(o, '#38505e'); const b = R.part(poly([7, 2, 84, 2, 94, 12, 94, 88, 7, 88], 3), c, { d: 7 }); R.part(P().rr(26, 2, 46, 26, 2), C.steelL, { d: 3, out: false }); R.fill(P().rect(54, 6, 11, 18), '#1d2527'); const l = R.part(P().rr(17, 42, 67, 46, 2), C.paper, { d: 2, out: false }); R.fill(P().rect(17, 42, 67, 9), T2(o, '#b0563c'), { clip: l }); emb(R, o.mark || '09', 50, 66, 11, K, { clip: l }); R.line(P().m(24, 82).l(76, 82), K, 1.1, { a: 0.4 }); glint(R, P().rr(11, 8, 3, 70, 1.5), 0.25, b);
  },
  (R, o) => { // compact cassette
    const c = T(o, '#4b4a46'); R.part(P().rr(1, 12, 98, 66, 5), c, { d: 7 }); const l = R.part(P().rr(9, 18, 82, 42, 3), T2(o, '#d6c69c'), { d: 2, out: false }); R.fill(P().rect(9, 48, 82, 5), RED, { clip: l }); R.line(P().m(26, 25).l(78, 25), K, 1.3, { a: 0.55 }); if (o.mark) emb(R, o.mark, 17, 25, 5, RED); R.part(P().rr(24, 31, 52, 17, 8), '#2a2725', { ...IN }); R.part(P().circ(35, 39.5, 6.4).circ(35, 39.5, 3, true).circ(65, 39.5, 6.4).circ(65, 39.5, 3, true), WHITE, { d: 1.6, out: false }); R.part(poly([22, 78, 27, 64, 73, 64, 78, 78], 1), shade(c, -0.15), { d: 2, out: false }); R.fill(P().circ(34, 72, 2.4).circ(66, 72, 2.4).circ(50, 72, 2), '#101514');
  },
  (R, o) => { // optical disc
    const c = T(o, '#a9bcbc'); const b = R.part(P().circ(50, 45, 43).circ(50, 45, 7, true), c, { d: 5 }); R.fill(P().m(50, 45).l(20, 6).l(48, 0).z().m(50, 45).l(82, 86).l(52, 92).z(), '#e2efe8', { a: 0.6, clip: b }); R.fill(P().m(50, 45).l(48, 0).l(66, 2).z().m(50, 45).l(34, 88).l(18, 78).z(), '#d8a0a8', { a: 0.4, clip: b }); R.fill(P().m(50, 45).l(66, 2).l(82, 14).z().m(50, 45).l(18, 78).l(6, 62).z(), '#d6cf88', { a: 0.4, clip: b }); R.line(P().circ(50, 45, 16).circ(50, 45, 38), OUTLINE, 1, { a: 0.4 }); if (o.mark) word(R, o.mark, 50, 70, 13, '#24303a', { rot: -0.06 });
  },
  (R, o) => { // memory card in a plastic case
    const c = T(o, '#24303a'); R.part(P().rr(5, 4, 90, 82, 7), '#a9c0b8', { alpha: 0.65, d: 5, hl: 1 }); R.part(poly([26, 12, 64, 12, 76, 24, 76, 78, 26, 78], 3), c, { d: 6 }); const g = P(); for (let i = 0; i < 5; i++) g.rect(31 + i * 7, 15, 4.6, 13); R.part(g, GOLD, { d: 1, out: false }); const l = R.part(P().rr(32, 36, 38, 34, 2), T2(o, '#a8432f'), { d: 2, out: false }); emb(R, o.mark || 'drop', 51, 53, 11, WHITE, { clip: l }); glint(R, P().poly([12, 10, 30, 10, 12, 50]), 0.35);
  },
  (R, o) => { // magnetic tape cartridge
    const c = T(o, '#2c3232'); R.part(P().rr(4, 6, 92, 78, 5), c, { d: 7 }); const w = R.part(P().rr(14, 14, 72, 34, 4), '#5a4434', { ...IN }); R.fill(P().circ(32, 31, 15).circ(70, 31, 10), '#1a1512', { clip: w }); R.part(P().circ(32, 31, 5).circ(70, 31, 5), WHITE, { d: 1.4, out: false }); R.fill(P().poly([14, 14, 46, 14, 24, 48, 14, 48]), '#ffffff', { a: 0.16, clip: w }); const l = R.part(P().rr(14, 55, 72, 22, 2), T2(o, '#cfd2b4'), { d: 2, out: false }); word(R, o.mark || 'FOG', 34, 66.5, 15, K, { w: 34, clip: l }); R.line(P().m(56, 62).l(80, 62).m(56, 70).l(76, 70), K, 1.2, { a: 0.5 });
  },
]);
form('permit', 90, 102, [
  (R, o) => { // pass book
    const c = T(o, '#6b2f35'), e = T2(o, GOLD); R.part(P(0.1, 45, 51).rr(14, 7, 64, 88, 4), C.paper, { d: 3 }); const b = R.part(P().rr(10, 4, 66, 92, 6), c, { d: 7 }); R.line(P().m(18, 4).l(18, 96), OUTLINE, 1.2, { a: 0.45, clip: b }); emb(R, o.mark || 'helm', 46, 38, 19, e, { clip: b }); R.fill(P().rect(30, 68, 32, 4.6).rect(35, 78, 22, 3.4), e, { a: 0.9 });
  },
  (R, o) => { // identity card on a lanyard
    const c = T(o, WHITE), e = T2(o, '#2f6a72'); R.tube(P().m(38, 26).c(20, 2, 34, 0, 45, 2).c(56, 0, 70, 2, 52, 26), e, 5); R.part(P().rr(38, 20, 14, 12, 3), C.steel, { d: 3 }); const b = R.part(P().rr(10, 30, 70, 68, 5), c, { d: 5 }); R.fill(P().rect(10, 30, 70, 14), e, { clip: b }); const p = P().rect(16, 50, 26, 32); scene(R, 'face', 16, 50, 26, 32, p); R.line(P().rect(16, 50, 26, 32), OUTLINE, 1, { a: 0.6 }); txt(R, 48, 54, 26, 4, 8, b, 0.6); R.fill(P().rect(16, 87, 58, 6), K, { a: 0.75 }); if (o.mark) emb(R, o.mark, 68, 37, 5.5, WHITE);
  },
  (R, o) => { // order with seal and ribbon
    const c = T(o, '#e0d8be'), e = T2(o, RED); const p = R.part(P().rr(6, 3, 78, 95, 1), c, { d: 4 }); R.line(P().rect(12, 9, 66, 83), e, 1.4, { a: 0.6 }); word(R, o.mark || '通達', 45, 23, 17, K, { w: 50 }); txt(R, 19, 38, 52, 5, 7.4, p, 0.55); R.part(poly([54, 78, 62, 78, 60, 101, 56, 96, 51, 100], 0).poly([64, 78, 72, 78, 77, 99, 71, 96, 67, 101]), e, { d: 2 }); const s = P(); round(12, (x, y) => s.circ(63 + 11 * x, 76 + 11 * y, 3.6)); R.part(P().circ(63, 76, 14), e, { d: 4 }); R.fill(star(63, 76, 8, 2.6), shade(e, -0.4));
  },
]);
form('sheet', 132, 88, [
  (R, o) => { // folded map with a route
    const c = T(o, '#c8c69a'), e = T2(o, '#5f8f94'); for (let i = 0; i < 4; i++) { const x = 2 + i * 32, a = i % 2 ? 9 : 2, z = i % 2 ? 2 : 9; const b = R.part(poly([x, a, x + 32, z, x + 32, 78 + z, x, 78 + a]), i % 2 ? shade(c, -0.14) : c, { d: 2 }); R.fill(P().m(x, 90).l(x, [60, 52, 44, 56][i]).q(x + 16, [66, 34, 58, 50][i], x + 32, [52, 44, 56, 26][i]).l(x + 32, 90).z(), e, { clip: b, a: 0.9 }); }
    R.line(P().m(14, 26).l(34, 34).l(58, 22).l(84, 32).l(104, 20), RED, 3, { u: true, dash: [6, 4] }); R.line(P().m(8, 48).q(40, 40, 60, 38).m(70, 14).q(96, 40, 128, 14), OUTLINE, 1, { a: 0.35 }); emb(R, 'x', 106, 20, 7, RED); if (o.mark) emb(R, o.mark, 26, 68, 8.5, WHITE, { a: 0.9 });
  },
  (R, o) => { // rolled drawings, one unrolled
    const c = T(o, '#3a5f86'); const p = R.part(poly([14, 10, 122, 4, 126, 64, 16, 72], 2), c, { d: 4 }); const s = P().m(28, 56).l(40, 34).l(98, 30).l(110, 50).l(28, 56).m(50, 33).l(50, 20).l(76, 18).l(76, 31).m(62, 32).l(62, 53).m(80, 31).l(82, 52); R.line(s, '#d8e4e0', 1.8, { u: true, a: 0.9, clip: p }); R.line(P().m(30, 63).l(110, 57).m(30, 60).l(30, 66).m(110, 54).l(110, 60), '#d8e4e0', 1.3, { u: true, a: 0.7 }); if (o.mark) emb(R, o.mark, 100, 16, 8, '#e8d08a'); R.part(P(-0.06, 64, 74).rr(2, 65, 126, 15, 7), shade(c, 0.35), { d: 5 }); R.part(P(-0.06, 64, 74).ell(6, 72.5, 4.5, 7.5), shade(c, -0.2), { d: 1.5 }); R.part(P(-0.06, 64, 74).rr(56, 64, 9, 17, 2), T2(o, RED), { d: 2 });
  },
  (R, o) => { // tide table with a curve and red circles
    const c = T(o, C.paper); const p = R.part(P().rr(3, 4, 126, 80, 2), c, { d: 4 }); R.fill(P().rect(3, 4, 126, 13), T2(o, '#2f5a6a'), { clip: p }); const g = P(); for (let i = 1; i < 10; i++) g.m(3 + i * 12.6, 18).l(3 + i * 12.6, 84); for (let i = 1; i < 5; i++) g.m(3, 17 + i * 13.4).l(129, 17 + i * 13.4); R.line(g, OUTLINE, 0.8, { a: 0.22, clip: p }); const w = P().m(5, 52); for (let i = 0; i < 5; i++) w.c(13 + i * 25, 22 - i * 1.5, 18 + i * 25, 22 - i * 1.5, 30 + i * 25, i === 3 ? 26 : 74); R.line(w, '#2f5a86', 3.2, { u: true, clip: p }); R.line(P().circ(104, 28, 11), RED, 3, { u: true }); if (o.mark) emb(R, o.mark, 14, 10.5, 5, WHITE); R.part(P().circ(66, 7, 4), GOLD, { d: 1.6 });
  },
]);

// ================================================================================================ collections
form('coin', 92, 92, [
  (R, o) => { const c = T(o, C.steelL); const b = R.part(P().circ(46, 46, 43), c, { d: 5, hw: 1.6 }); const t = P(); round(28, (x, y) => t.m(46 + 40 * x, 46 + 40 * y).l(46 + 36.5 * x, 46 + 36.5 * y)); R.line(t, shade(c, -0.5), 1.6, { u: true, a: 0.7 }); R.line(P().circ(46, 46, 33), shade(c, -0.5), 1.2, { a: 0.7 }); emb(R, o.mark || 'ship', 47.5, 47.5, 22, shade(c, 0.6), { a: 0.9 }); emb(R, o.mark || 'ship', 46, 46, 22, shade(c, -0.55), { clip: b }); glint(R, P().m(10, 40).q(16, 18, 38, 9).q(22, 22, 16, 42).z(), 0.4, b); },
  (R, o) => { const c = T(o, C.copper); const s = P().circ(46, 46, 43).rect(35, 35, 22, 22, true); const b = R.part(s, c, { d: 5, hw: 1.6 }); R.line(P().circ(46, 46, 37).rect(31, 31, 30, 30), shade(c, -0.5), 1.8, { u: true, a: 0.7 }); const m = [...(o.mark || '霧浜通宝')]; [[46, 19], [46, 74], [73, 46], [19, 46]].forEach(([x, y], i) => m[i] && word(R, m[i], x, y, 18, shade(c, -0.6))); R.fill(P().circ(20, 24, 6).circ(70, 70, 7), '#5f8f7a', { a: 0.45, clip: b }); },
  (R, o) => { // stacks of tokens
    const c = T(o, C.brass), e = T2(o, C.steelL); const st = (x, y, n, col) => { for (let i = 0; i < n; i++) R.part(P().ell(x, y - i * 8.6, 21, 9), i % 2 ? shade(col, -0.1) : col, { d: 4 }); emb(R, o.mark || 'star', x, y - (n - 1) * 8.6 - 0.6, 6, shade(col, -0.55)); }; st(66, 62, 3, e); st(26, 66, 5, c); st(52, 80, 2, c); },
  (R, o) => { // coin in a collector's case
    const c = T(o, GOLD); R.part(P().rr(2, 2, 88, 88, 8), T2(o, '#2c2f3a'), { d: 5 }); R.part(P().rr(8, 8, 76, 76, 5), '#5a2a30', { ...IN }); const b = R.part(P().circ(46, 44, 29), c, { d: 4, hw: 1.6 }); R.line(P().circ(46, 44, 24), shade(c, -0.45), 1.6, { u: true, a: 0.8 }); emb(R, o.mark || 'crane', 46, 44, 16, shade(c, -0.55), { clip: b }); R.fill(P().poly([8, 8, 52, 8, 8, 60]), '#ffffff', { a: 0.16 }); R.part(P().rr(28, 78, 36, 6, 1), C.brass, { d: 1, out: false }); R.fill(star(66, 24, 8, 1.8), '#ffffff', { a: 0.9 }); },
]);
const perf = (x, y, w, h, n, m, s = P()) => { const a = w / n, b = h / m; s.m(x, y); for (let i = 0; i < n; i++) s.l(x + i * a + a * 0.25, y).q(x + (i + 0.5) * a, y + 5, x + (i + 0.75) * a, y).l(x + (i + 1) * a, y); for (let i = 0; i < m; i++) s.l(x + w, y + i * b + b * 0.25).q(x + w - 5, y + (i + 0.5) * b, x + w, y + (i + 0.75) * b).l(x + w, y + (i + 1) * b); for (let i = n; i > 0; i--) s.l(x + i * a - a * 0.25, y + h).q(x + (i - 0.5) * a, y + h - 5, x + (i - 0.75) * a, y + h).l(x + (i - 1) * a, y + h); for (let i = m; i > 0; i--) s.l(x, y + i * b - b * 0.25).q(x + 5, y + (i - 0.5) * b, x, y + (i - 0.75) * b).l(x, y + (i - 1) * b); return s.z(); };
form('stamp', 84, 98, [
  (R, o) => { R.part(perf(4, 3, 76, 92, 7, 8), T(o, '#e6dfcc'), { d: 4 }); const i = P().rect(12, 11, 60, 76); scene(R, o.mark || 'ship', 12, 11, 60, 76, i); R.line(P().rect(12, 11, 60, 76), OUTLINE, 1.2, { a: 0.6 }); word(R, '10', 24, 21, 15, WHITE); if (o.tint2) R.line(P().circ(74, 84, 22).circ(74, 84, 17).m(40, 78).l(4, 74).m(41, 84).l(4, 80).m(42, 90).l(4, 87), o.tint2, 2.2, { u: true, a: 0.8, clip: P().rect(4, 3, 76, 92) }); },
  (R, o) => { const c = T(o, '#e6dfcc'), e = T2(o, '#8a3f4a'); for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) { const x = 3 + k * 39, y = 4 + r * 45; R.part(perf(x, y, 39, 45, 4, 5), c, { d: 2 }); R.fill(P().rect(x + 5.5, y + 5.5, 28, 34), e); emb(R, o.mark || 'crane', x + 19.5, y + 21, 11, WHITE); } R.line(P().m(6, 94).l(80, 94), OUTLINE, 1, { a: 0.3 }); },
  (R, o) => { // stock book
    const c = T(o, '#4d2f36'); R.part(P().rr(3, 4, 78, 92, 4), c, { d: 6 }); R.part(P().rect(12, 9, 66, 82), '#22282a', { ...IN }); const cs = ['#a8432f', '#3f6d8c', '#c79a38', '#4d7a5a', '#8a5a7a', '#d8d0b8', '#b8683a', '#4f8a88', '#7a3a30']; for (let r = 0; r < 3; r++) { for (let k = 0; k < 3; k++) R.part(P().rect(16 + k * 20.4, 13 + r * 26, 16, 19), cs[r * 3 + k], { d: 1.6, out: false, lc: WHITE }); } R.fill(P().rect(12, 26, 66, 8).rect(12, 52, 66, 8).rect(12, 78, 66, 8), '#c8d4cc', { a: 0.3 }); R.line(P().m(12, 26).l(78, 26).m(12, 52).l(78, 52).m(12, 78).l(78, 78), WHITE, 1, { a: 0.6 }); },
]);
form('cards', 96, 98, [
  (R, o) => { // framed collector's card
    const c = T(o, '#a8783a'), e = T2(o, '#2f4a58'); const b = R.part(P(0.07, 48, 49).rr(14, 3, 68, 92, 5), c, { d: 5 }); const i = P(0.07, 48, 49).rr(20, 17, 56, 44, 2); R.fill(i, e); emb(R, o.mark || 'crab', 49, 39, 18, shade(c, 0.45), { clip: i, rot: 0.07 }); R.line(i, OUTLINE, 1.2, { a: 0.6 }); R.fill(P(0.07, 48, 49).rr(20, 8, 40, 6, 2), WHITE, { a: 0.85 }); const p = P(0.07, 48, 49).rr(20, 65, 56, 24, 2); R.fill(p, C.paper); txt(R, 24, 71, 44, 3, 6, p, 0.55, 0.07); R.fill(star(69, 12, 5, 1.5), WHITE); R.fill(P().poly([14, 0, 44, 0, 24, 96, 0, 96]), '#ffffff', { a: 0.13, clip: b });
  },
  (R, o) => { // fan of flower cards
    const c = T(o, '#c9bd98'), e = T2(o, RED); [[-0.42, 'moon', '#2a2a30'], [-0.08, 'maple', '#b0583a'], [0.26, 'crane', '#d6cba6']].forEach(([r, m, bg]) => { const q = () => P(r, 48, 118); R.part(q().rr(28, 6, 40, 66, 3), K, { d: 3 }); const f = q().rr(32, 10, 32, 58, 1); R.fill(f, bg); R.fill(q().poly([32, 68, 32, 48, 48, 40, 64, 50, 64, 68]), m === 'moon' ? '#51604c' : m === 'maple' ? '#6e3024' : '#46604f', { clip: f }); const a = [48, 28], dx = a[0] - 48, dy = a[1] - 118; emb(R, m, 48 + dx * Math.cos(r) - dy * Math.sin(r), 118 + dx * Math.sin(r) + dy * Math.cos(r), 11, m === 'moon' ? '#e2d49a' : m === 'maple' ? '#e0a040' : WHITE, { rot: r, clip: f }); }); R.part(P().rr(20, 74, 56, 22, 3), e, { d: 4 }); word(R, o.mark || '花', 48, 85.5, 16, c);
  },
  (R, o) => { // sealed foil pack
    const c = T(o, '#3a6f86'), e = T2(o, GOLD); const b = R.part(P().rect(16, 10, 64, 80), c, { d: 7 }); R.part(P().rect(14, 3, 68, 10).rect(14, 87, 68, 10), C.steelL, { d: 2, tex: grooveTex }); R.fill(star(48, 50, 46, 14), shade(c, 0.35), { a: 0.7, clip: b }); emb(R, o.mark || 'bolt', 48, 48, 19, e, { clip: b }); R.fill(P().rr(24, 72, 48, 10, 2), K, { a: 0.8 }); R.fill(P().rect(30, 75.5, 36, 3), WHITE, { a: 0.8 }); glint(R, P().poly([20, 14, 30, 14, 26, 86, 18, 86]), 0.4, b);
  },
]);
form('badge', 92, 98, [
  (R, o) => { const c = T(o, '#3d6a5c'), e = T2(o, WHITE); R.part(P().circ(46, 49, 43), C.steelL, { d: 4 }); const b = R.part(P().circ(46, 49, 39), c, { d: 6 }); R.line(P().circ(46, 49, 33), e, 2.4, { u: true }); emb(R, o.mark || 'bird', 46, 49, 22, e, { clip: b }); glint(R, P().m(12, 44).q(18, 22, 40, 14).q(24, 26, 18, 46).z(), 0.5, b); R.tube(P().m(76, 78).l(90, 92), C.steel, 2.6); },
  (R, o) => { // shield
    const c = T(o, '#2f4a6a'), g = T2(o, GOLD); R.part(P().m(46, 2).c(56, 10, 74, 12, 88, 10).c(90, 54, 74, 82, 46, 96).c(18, 82, 2, 54, 4, 10).c(18, 12, 36, 10, 46, 2).z(), g, { d: 5 }); const b = R.part(P().m(46, 11).c(56, 18, 70, 20, 80, 19).c(81, 54, 68, 76, 46, 87).c(24, 76, 11, 54, 12, 19).c(22, 20, 36, 18, 46, 11).z(), c, { d: 5, out: false }); emb(R, o.mark || 'key', 46, 43, 20, g, { clip: b }); R.fill(P().rect(0, 65, 92, 8), g, { clip: b }); },
  (R, o) => { // medal on its ribbon
    const c = T(o, C.brass), e = T2(o, '#3a5a78'); const r = R.part(poly([22, 1, 70, 1, 70, 32, 46, 48, 22, 32], 1), e, { d: 4 }); R.fill(P().rect(30, 0, 6, 50).rect(56, 0, 6, 50), WHITE, { clip: r, a: 0.9 }); R.part(P().rr(18, 0, 56, 7, 2), c, { d: 2 }); R.part(P().circ(46, 49, 6).circ(46, 49, 3, true), c, { d: 2 }); const s = P(); const pts = []; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, k = i % 2 ? 21 : 26; pts.push(46 + k * Math.cos(a), 73 + k * Math.sin(a)); } const b = R.part(s.poly(pts), c, { d: 5 }); R.part(P().circ(46, 73, 15), shade(c, 0.12), { d: 3, out: false }); emb(R, o.mark || 'anchor', 46, 73, 11, shade(c, -0.6), { clip: b }); },
]);
form('crown', 98, 92, [
  (R, o) => { const c = T(o, RED), e = T2(o, '#e6d9b4'); const p = P(); const n = 21; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? 40.5 : 45; p[i ? 'l' : 'm'](49 + r * Math.cos(a), 46 + r * Math.sin(a)); } R.part(p.z(), c, { d: 6 }); const b = R.part(P().circ(49, 46, 33), shade(c, 0.06), { d: 4, out: false }); R.line(P().circ(49, 46, 28), e, 2.4, { u: true }); emb(R, o.mark || 'maple', 49, 46, 18, e, { clip: b }); glint(R, P().m(22, 40).q(28, 22, 46, 18).q(32, 28, 28, 42).z(), 0.5, b); R.fill(P().ell(70, 72, 9, 4, false, -0.7), '#8a5a34', { a: 0.7 }); },
  (R, o) => { // a handful of bottle caps
    const cs = [T(o, RED), '#3f6d8c', T2(o, '#c79a38'), '#4d7a5a', '#d2c8b0'], ms = ['fish', 'star', 'wave', 'leaf', o.mark || 'sun']; [[24, 32], [72, 28], [48, 50], [22, 68], [76, 68]].forEach(([x, y], k) => { const p = P(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? 20 : 23; p[i ? 'l' : 'm'](x + r * Math.cos(a), y + r * 0.92 * Math.sin(a)); } R.part(p.z(), cs[k], { d: 4 }); emb(R, ms[k], x, y, 10, k === 4 ? K : '#e6d9b4'); }); },
]);
form('model', 136, 92, [
  (R, o) => { // model ship on a stand
    const c = T(o, '#2f3d44'), e = T2(o, '#8e3f2f'); R.part(poly([14, 82, 122, 82, 126, 91, 10, 91], 2), C.wood, { d: 3 }); R.part(P().rr(38, 72, 7, 12, 1).rr(92, 72, 7, 12, 1), C.brass, { d: 2 }); R.line(P().m(8, 46).l(60, 8).l(104, 20).l(130, 44), '#c9b98a', 1.2, { a: 0.8 }); R.tube(P().m(60, 46).l(60, 7).m(104, 46).l(104, 18), '#c9a56a', 2.6);
    R.part(P().rr(68, 14, 12, 22, 1), e, { d: 3 }); R.part(P().rr(46, 34, 48, 14, 2), '#ded6c0', { d: 4 }); R.part(P().rr(50, 24, 22, 12, 2), '#ded6c0', { d: 3 }); R.fill(P().rect(53, 28, 4, 4).rect(60, 28, 4, 4).rect(52, 39, 4, 4).rect(62, 39, 4, 4).rect(72, 39, 4, 4).rect(82, 39, 4, 4), '#2b3a40'); const b = R.part(P().m(4, 44).q(64, 50, 132, 40).l(118, 74).l(22, 74).c(12, 70, 6, 56, 4, 44).z(), c, { d: 7 }); R.fill(P().rect(0, 62, 136, 14), e, { clip: b }); R.line(P().m(0, 61).l(136, 61), WHITE, 1.8, { u: true, clip: b }); if (o.mark) emb(R, o.mark, 26, 54, 5, WHITE);
  },
  (R, o) => { // ship in a bottle
    const c = T(o, '#9fc0b4'); R.part(P().rr(20, 80, 12, 11, 2).rr(82, 80, 12, 11, 2), C.wood, { d: 3 }); R.fill(P().m(8, 64).q(30, 56, 54, 62).q(80, 68, 102, 60).l(100, 80).l(10, 80).z(), '#3f6d74'); R.part(P().m(24, 54).l(84, 54).l(76, 68).l(34, 68).z(), '#7a4528', { d: 3, out: false }); R.line(P().m(40, 56).l(40, 26).m(58, 56).l(58, 20).m(74, 56).l(74, 30), '#5a3a22', 2.4, { u: true }); R.part(P().m(33, 32).q(43, 40, 34, 51).l(50, 51).q(55, 40, 48, 32).z().m(53, 25).q(62, 38, 54, 51).l(70, 51).q(74, 38, 68, 25).z(), T2(o, '#e4dcc6'), { d: 3, out: false });
    const b = R.part(P().m(16, 8).l(94, 8).c(110, 10, 108, 34, 118, 35).l(132, 35).l(132, 55).l(118, 55).c(108, 56, 110, 82, 94, 82).l(16, 82).q(2, 80, 2, 66).l(2, 24).q(2, 8, 16, 8).z(), c, { alpha: 0.3, d: 6, hl: 1 }); R.part(P().rr(124, 34, 12, 22, 3), '#a67c4a', { d: 3 }); glint(R, P().rr(16, 13, 72, 5, 2.5), 0.6, b);
  },
  (R, o) => { // model tramcar
    const c = T(o, '#4d7a5a'), e = T2(o, '#d8c79c'); R.part(poly([4, 80, 132, 80, 132, 91, 4, 91], 2), C.wood, { d: 3 }); R.line(P().m(8, 80).l(128, 80), C.steelL, 2.6, { u: true }); R.tube(P().m(66, 20).l(84, 6).l(100, 6), C.steelD, 3); R.part(P().circ(34, 74, 7).circ(50, 74, 7).circ(86, 74, 7).circ(102, 74, 7), K, { d: 2.4 }); const b = R.part(P().rr(8, 22, 120, 50, 8), e, { d: 7 }); R.fill(P().rect(0, 50, 136, 30), c, { clip: b }); R.part(P().rr(4, 16, 128, 10, 4), shade(c, -0.15), { d: 3 }); const w = P(); for (let i = 0; i < 6; i++) w.rr(28 + i * 14, 30, 11, 15, 1); R.part(w, '#2c4148', { ...IN }); R.part(P().rr(13, 30, 11, 38, 1).rr(112, 30, 11, 38, 1), shade(c, 0.1), { d: 2, out: false }); word(R, o.mark || '7', 68, 60, 14, e);
  },
]);
form('record', 108, 96, [
  (R, o) => { // LP half out of its sleeve
    const c = T(o, '#a5562f'), e = T2(o, '#e0cfa0'); R.part(P().circ(64, 48, 43), '#1a1d1d', { d: 5 }); R.line(P().circ(64, 48, 37).circ(64, 48, 31).circ(64, 48, 25), '#5a6260', 0.9, { a: 0.7 }); R.fill(P().m(64, 48).l(96, 16).l(106, 30).z(), '#ffffff', { a: 0.16 }); R.part(P().circ(64, 48, 14), e, { d: 2, out: false }); const b = R.part(P().rr(2, 5, 70, 86, 2), c, { d: 5, ao: 0.5 }); if (['port', 'lite', 'mt', 'sea', 'face', 'fog'].includes(o.mark)) scene(R, o.mark, 8, 20, 58, 58, P().rect(8, 20, 58, 58)); else emb(R, o.mark || 'note', 37, 50, 24, e, { clip: b }); R.fill(P().rect(8, 10, 40, 5), e, { a: 0.9 });
  },
  (R, o) => { // old shellac record in a paper cover
    const c = T(o, '#b39a6a'), e = T2(o, '#8a2f2a'); const b = R.part(poly([4, 4, 104, 4, 104, 93, 4, 93], 2), c, { d: 5 }); R.line(P().rect(9, 9, 90, 79), OUTLINE, 1.1, { a: 0.3 }); R.part(P().circ(54, 50, 33), '#1a1d1d', { ...IN }); R.line(P().circ(54, 50, 28).circ(54, 50, 23.5), '#5a6260', 0.9, { a: 0.7 }); R.part(P().circ(54, 50, 19), e, { d: 2, out: false }); emb(R, o.mark || 'bird', 54, 42, 7, GOLD); R.line(P().m(44, 56).l(64, 56).m(47, 61).l(61, 61), GOLD, 1.8, { u: true }); R.fill(P().circ(54, 50, 2.6), c); R.fill(P().poly([104, 74, 104, 93, 86, 93]), shade(c, -0.4), { clip: b });
  },
]);
form('ticket', 116, 76, [(R, o) => { // old tickets, punched
  const c = T(o, '#c9b27a'), e = T2(o, '#4d7a5a'); const one = (r, y, col, m) => { const q = () => P(r, 58, 38); const s = q().m(8, y).l(108, y).l(108, y + 13).e(108, y + 19, 6, 6, -Math.PI / 2, Math.PI / 2, true).l(108, y + 38).l(8, y + 38).l(8, y + 25).e(8, y + 19, 6, 6, Math.PI / 2, -Math.PI / 2, true).z(); const b = R.part(s, col, { d: 4 }); R.line(q().m(78, y + 2).l(78, y + 36), OUTLINE, 1.4, { a: 0.55, dash: [4, 3] }); R.fill(q().rect(18, y + 7, 50, 5).rect(18, y + 29, 34, 3.4), K, { a: 0.6 }); R.fill(q().circ(58, y + 28, 4), '#141a1a'); emb(R, m, 93, y + 19 + Math.sin(r) * 34, 8, K, { a: 0.7, rot: r, clip: b }); word(R, o.mark || '一等', 36, y + 20 - Math.sin(r) * 20, 13, RED, { rot: r }); }; one(0.16, 6, e, 'ship'); one(-0.12, 28, c, 'helm');
}]);

// ================================================================================================ toys
form('robot', 84, 102, [(R, o) => { // tin robot
  const c = T(o, '#7f9aa0'), e = T2(o, RED); R.tube(P().m(42, 14).l(42, 3), C.steelD, 3); R.part(P().circ(42, 4, 4), e, { d: 1.5 }); R.part(P().rr(2, 42, 13, 34, 5).rr(69, 42, 13, 34, 5), e, { d: 4 }); R.part(P().circ(8.5, 80, 6.4).circ(8.5, 80, 2.8, true).circ(75.5, 80, 6.4).circ(75.5, 80, 2.8, true), C.steel, { d: 2 }); R.part(P().rr(20, 80, 18, 20, 3).rr(46, 80, 18, 20, 3), e, { d: 4 });
  R.part(P().rr(14, 38, 56, 44, 4), c, { d: 7 }); R.part(P().rr(22, 13, 40, 26, 4), c, { d: 5 }); R.part(P().circ(33, 25, 5.6).circ(51, 25, 5.6), '#ecd27a', { d: 2, out: false }); R.fill(P().circ(33, 25, 2.2).circ(51, 25, 2.2), K); R.line(P().m(32, 34).l(52, 34), K, 2.6, { u: true }); R.part(P().rr(23, 46, 38, 18, 2), '#26302f', { ...IN }); R.line(P().m(26, 56).l(32, 50).l(38, 59).l(44, 50).l(50, 58).l(58, 52), GOLD, 2.2, { u: true }); R.part(P().circ(29, 73, 3.6).circ(42, 73, 3.6).circ(55, 73, 3.6), GOLD, { d: 1.4, out: false }); if (o.mark) emb(R, o.mark, 42, 55, 7, GOLD); screw(R, 18, 42, 2, C.steelL); screw(R, 66, 42, 2, C.steelL);
}]);
form('top', 98, 94, [
  (R, o) => { // wooden spinning top
    const c = T(o, '#b8432f'), e = T2(o, '#d8b45a'); R.part(poly([44, 74, 54, 74, 50, 92, 48, 92], 1), C.steelD, { d: 2 }); R.part(P().m(4, 40).c(10, 66, 34, 80, 49, 80).c(64, 80, 88, 66, 94, 40).z(), shade('#c99a5c', -0.1), { d: 7 }); R.part(P().ell(49, 40, 46, 21), c, { d: 3 }); R.part(P().ell(49, 40, 36, 16), e, { d: 0, hl: 0, out: false }); R.part(P().ell(49, 40, 26, 11), '#3f6d74', { d: 0, hl: 0, out: false }); R.part(P().ell(49, 40, 15, 6.4), WHITE, { d: 0, hl: 0, out: false }); R.part(P().rr(44, 6, 10, 35, 3), '#c99a5c', { d: 3 }); R.line(P().m(8, 36).q(14, 22, 36, 20), '#ffffff', 2, { u: true, a: 0.6 });
  },
  (R, o) => { // iron battle top with its cord
    const c = T(o, '#6a7270'), e = T2(o, '#c9b98a'); R.tube(P().m(8, 84).c(40, 96, 70, 92, 92, 78).c(98, 70, 84, 66, 80, 74), e, 5); R.line(P().m(8, 84).c(40, 96, 70, 92, 92, 78), OUTLINE, 2, { u: true, a: 0.4, dash: [2, 5] }); R.part(poly([12, 36, 86, 36, 54, 82, 44, 82], [4, 4, 5, 5]), shade(c, -0.12), { d: 7 }); R.line(P().m(22, 50).l(76, 50).m(30, 62).l(68, 62), OUTLINE, 1.4, { a: 0.5 }); const p = []; for (let i = 0; i < 6; i++) p.push(49 + 45 * Math.cos(i * TAU / 6), 32 + 23 * Math.sin(i * TAU / 6)); R.part(poly(p, 3), c, { d: 4 }); R.part(P().ell(49, 32, 28, 14), shade(c, -0.18), { d: 3, inset: true, out: false }); emb(R, o.mark || '鯨', 49, 32, 12, C.steelL);
  },
  (R, o) => { // yo-yo
    const c = T(o, '#3f6d8c'), e = T2(o, '#e0c050'); R.tube(P().m(38, 8).c(80, 0, 94, 22, 86, 54).c(82, 72, 92, 80, 88, 90), WHITE, 2.8); R.part(P().circ(88, 88, 5).circ(88, 88, 2.4, true), WHITE, { d: 1.6 }); R.part(P().circ(48, 48, 39), shade(c, -0.3), { d: 4 }); const b = R.part(P().circ(42, 48, 39), c, { d: 8 }); R.line(P().circ(42, 48, 31), e, 3.4, { u: true }); emb(R, o.mark || 'star', 42, 48, 20, e, { clip: b }); glint(R, P().m(10, 42).q(16, 22, 36, 14).q(22, 26, 16, 44).z(), 0.5, b);
  },
]);
form('doll', 80, 102, [
  (R, o) => { // rag doll
    const c = T(o, '#5f7f9a'), e = T2(o, '#8a4a2c'); R.part(P().rr(24, 78, 12, 23, 5).rr(44, 78, 12, 23, 5), '#e0c4a4', { d: 3 }); R.part(poly([10, 56, 24, 46, 28, 56, 14, 70], 5).rp([70, 56, 56, 46, 52, 56, 66, 70], 5), '#e0c4a4', { d: 3 }); const d = R.part(poly([28, 44, 52, 44, 66, 84, 14, 84], [5, 5, 4, 4]), c, { d: 6 }); R.fill(P().rect(0, 73, 80, 5), WHITE, { clip: d }); R.fill(P().circ(32, 60, 3).circ(46, 56, 3).circ(42, 67, 3).circ(28, 69, 2.6), WHITE, { clip: d, a: 0.85 }); R.part(P().circ(10, 34, 9).circ(70, 34, 9), e, { d: 3 }); R.part(P().circ(40, 26, 24), '#e0c4a4', { d: 6 });
    R.part(P().m(15, 28).c(12, -6, 68, -6, 65, 28).c(56, 24, 50, 14, 42, 13).c(34, 14, 24, 24, 15, 28).z(), e, { d: 4 }); R.part(P().circ(31, 30, 3.6).circ(50, 30, 3.6), K, { d: 1, out: false }); R.line(P().m(34, 40).q(40, 44, 47, 40), RED, 2.2, { u: true }); R.fill(P().circ(25, 37, 3.4).circ(56, 37, 3.4), '#c86a5a', { a: 0.5 });
  },
  (R, o) => { // turned wooden doll
    const c = T(o, '#d8b684'), e = T2(o, RED); const b = R.part(poly([26, 44, 54, 44, 60, 56, 60, 98, 20, 98, 20, 56], [4, 4, 10, 4, 4, 10]), c, { d: 7 }); R.fill(P().rect(10, 52, 60, 5).rect(10, 90, 60, 5), e, { clip: b }); R.fill(P().rect(10, 59, 60, 2.6), K, { clip: b }); emb(R, o.mark || 'flower', 40, 75, 11, e, { clip: b }); const h = R.part(P().ell(40, 25, 29, 24), c, { d: 7 }); R.fill(P().m(24, -2).l(56, -2).c(54, 14, 48, 16, 40, 16).c(32, 16, 26, 14, 24, -2).z().ell(9, 24, 5, 13).ell(71, 24, 5, 13), K, { clip: h }); R.fill(P().ell(40, 4, 11, 4), e, { clip: h }); R.line(P().m(26, 27).q(31, 24, 35, 27).m(45, 27).q(49, 24, 54, 27).m(40, 28).l(39, 34).l(42, 34), K, 1.9, { u: true }); R.fill(P().ell(40, 40, 3.4, 1.8), e);
  },
  (R, o) => { // plush seal pup
    const c = T(o, '#c8c6ba'); R.part(P().m(22, 78).c(4, 74, 0, 86, 6, 96).q(20, 96, 28, 88).z().m(58, 78).c(76, 74, 80, 86, 74, 96).q(60, 96, 52, 88).z(), shade(c, -0.12), { d: 4 }); const b = R.part(P().m(40, 4).c(66, 4, 72, 28, 66, 42).c(76, 60, 68, 96, 40, 96).c(12, 96, 4, 60, 14, 42).c(8, 28, 14, 4, 40, 4).z(), c, { d: 9, tex: stippleTex }); R.fill(P().ell(40, 74, 17, 18), '#e8e2d2', { a: 0.8, clip: b }); R.part(P().circ(28, 28, 5).circ(52, 28, 5), K, { d: 1, out: false }); R.fill(P().circ(26.6, 26.4, 1.7).circ(50.6, 26.4, 1.7), '#ffffff', { a: 0.9 }); R.part(P().ell(40, 38, 11, 8), '#ece6d8', { d: 2, out: false }); R.fill(P().ell(40, 34.5, 4.6, 3.2), K); R.line(P().m(40, 38).l(40, 42).m(24, 38).l(12, 36).m(24, 41).l(13, 43).m(56, 38).l(68, 36).m(56, 41).l(67, 43), K, 1.3, { u: true, a: 0.7 }); R.part(poly([14, 48, 66, 48, 64, 57, 16, 57], 3), T2(o, '#a8432f'), { d: 3 }); R.line(P().m(58, 72).l(68, 64).m(59, 66).l(67, 72), '#6a5a4a', 2, { u: true });
  },
]);
form('dice', 102, 90, [
  (R, o) => { // pair of dice
    const cube = (x, y, k, c, pip, n) => { const s = (p) => p.map((v, i) => (i % 2 ? y : x) + v * k); R.part(poly(s([0, 9, 22, 17, 22, 42, 0, 33]), 3), c, { d: 3 }); R.part(poly(s([22, 17, 44, 9, 44, 33, 22, 42]), 3), shade(c, -0.22), { d: 3 }); R.part(poly(s([0, 9, 22, 1, 44, 9, 22, 17]), 3), shade(c, 0.12), { d: 1 }); const p = P(), e = (u, v, a, b) => p.ell(x + u * k, y + v * k, a * k, b * k); if (n) { e(22, 9, 5, 2.4); } else { e(14, 9, 3, 1.5); e(30, 9, 3, 1.5); } e(6, 17, 2.4, 3); e(16, 32, 2.4, 3); e(11, 24.5, 2.4, 3); e(28, 21, 2.4, 3); e(38, 30, 2.4, 3); e(28, 32, 2.4, 3); e(38, 18, 2.4, 3); R.fill(p, pip); if (n) R.fill(P().ell(x + 22 * k, y + 9 * k, 5 * k, 2.4 * k), RED); };
    cube(44, 0, 1.25, T(o, '#e2d9c2'), K, true); cube(2, 32, 1.3, T2(o, '#8a2f2a'), WHITE, false);
  },
  (R, o) => { // marbles in a net bag, some rolled out
    const cs = [T(o, '#4f8f9a'), '#b8563a', '#c9a23a', '#5a7f4c', '#3f5f8c']; const n = T2(o, '#b8452f'); const g = R.part(P().m(40, 16).c(40, 30, 8, 44, 8, 66).c(8, 84, 28, 88, 48, 88).c(66, 88, 84, 84, 84, 66).c(84, 44, 54, 30, 54, 16).z(), '#39454a', { d: 6 });
    const ball = (x, y, r, c) => { const b = R.part(P().circ(x, y, r), c, { d: r * 0.35, out: false }); R.fill(P().m(x - r * 0.8, y + r * 0.3).q(x, y - r * 0.9, x + r * 0.8, y - r * 0.2).q(x, y + r * 0.2, x - r * 0.8, y + r * 0.3).z(), WHITE, { a: 0.7, clip: b }); glint(R, P().ell(x - r * 0.35, y - r * 0.45, r * 0.24, r * 0.16), 0.9); };
    ball(26, 70, 13, cs[1]); ball(53, 73, 13, cs[2]); ball(39, 50, 12, cs[0]); ball(63, 53, 11, cs[3]);
    const l = P(); for (let i = -4; i < 9; i++) l.m(i * 13, 90).l(i * 13 + 46, 24).m(i * 13 + 46, 90).l(i * 13, 24); R.line(l, n, 2, { u: true, a: 0.7, clip: g }); R.part(P().m(36, 4).l(58, 4).l(52, 17).l(42, 17).z(), '#39454a', { d: 2 }); R.part(P().rr(38, 14, 18, 7, 3), n, { d: 2 }); R.part(P().circ(90, 78, 10.5), cs[4], { d: 4 }); ball(90, 78, 10.5, cs[4]);
  },
  (R, o) => { // jigsaw puzzle
    const c = T(o, '#4d7f86'); R.part(P().rr(4, 26, 72, 60, 3), shade(c, -0.2), { d: 4 }); const b = R.part(P().rr(2, 4, 74, 74, 3), c, { d: 5 }); const i = P().rect(8, 18, 62, 54); scene(R, o.mark || 'lite', 8, 18, 62, 54, i); const g = P().m(8, 36).l(70, 36).m(8, 54).l(70, 54).m(28, 18).l(28, 72).m(49, 18).l(49, 72); R.line(g, WHITE, 1, { a: 0.55, clip: i }); R.fill(P().rect(8, 8, 40, 5), WHITE, { a: 0.85, clip: b });
    const pc = (x, y, r, col) => R.part(P(r, x, y).m(x - 10, y - 10).l(x - 4, y - 10).e(x, y - 12, 5, 5, 2.6, 0.5).l(x + 10, y - 10).l(x + 10, y - 4).e(x + 8, y, 5, 5, -2, 2, true).l(x + 10, y + 10).l(x - 10, y + 10).z(), col, { d: 3 }); pc(84, 72, 0.3, '#c98b4a'); pc(86, 38, -0.4, '#46757d');
  },
]);
form('car', 124, 86, [
  (R, o) => { // tin car
    const c = T(o, '#a83c30'), e = T2(o, '#e0d6bd'); R.part(P().m(28, 38).c(34, 8, 46, 6, 62, 6).c(80, 6, 90, 14, 98, 38).z(), e, { d: 5 }); R.part(poly([38, 34, 44, 16, 58, 14, 58, 34], 3).rp([64, 34, 64, 14, 78, 17, 88, 34], 3), '#2f4a50', { ...IN }); const b = R.part(P().m(4, 60).c(2, 40, 16, 36, 30, 35).l(96, 35).c(114, 36, 122, 44, 121, 64).l(4, 66).z(), c, { d: 7 }); R.fill(P().rect(0, 50, 124, 4), e, { clip: b }); R.part(P().rr(0, 58, 18, 8, 3).rr(108, 58, 16, 8, 3), C.steelL, { d: 2 }); R.part(P().circ(9, 47, 5), '#ecd27a', { d: 1.6 });
    R.part(P().circ(30, 66, 15).circ(94, 66, 15), K, { d: 4 }); R.part(P().circ(30, 66, 7).circ(94, 66, 7), C.steelL, { d: 2, out: false }); if (o.mark) emb(R, o.mark, 62, 44, 7, e); R.part(P().rr(117, 26, 5, 12, 1).circ(119.5, 22, 5), C.brass, { d: 1.6 }); glint(R, P().rr(22, 38, 60, 3, 1.5), 0.45, b);
  },
  (R, o) => { // wooden steam engine
    const c = T(o, '#3f6d5a'), e = T2(o, '#c2852f'); R.part(P().rr(72, 8, 48, 8, 3), RED, { d: 3 }); R.part(P().rr(78, 14, 36, 46, 2).rr(85, 20, 22, 17, 2, true), c, { d: 5 }); R.part(poly([16, 8, 36, 8, 31, 26, 21, 26], 2), e, { d: 3 }); R.part(P().rr(18, 22, 16, 14, 1), K, { d: 2 }); R.part(P().rr(50, 20, 14, 12, 5), GOLD, { d: 3 }); const b = R.part(P().rr(8, 30, 74, 30, 9), c, { d: 7 }); R.fill(P().rect(26, 28, 5, 34).rect(58, 28, 5, 34), e, { clip: b }); R.part(poly([2, 58, 118, 58, 118, 68, 10, 68], 2), RED, { d: 3 }); R.part(P().circ(24, 72, 12).circ(56, 72, 12), e, { d: 3 }); R.part(P().circ(96, 68, 16), e, { d: 4 }); R.fill(P().circ(24, 72, 4).circ(56, 72, 4).circ(96, 68, 5), K); R.tube(P().m(24, 72).l(96, 72), C.steelL, 3.4); if (o.mark) emb(R, o.mark, 44, 45, 8, WHITE);
  },
]);
form('knot', 100, 90, [(R, o) => { // linked wire puzzle
  const c = T(o, C.steelL), e = T2(o, C.brass); R.tube(P().m(66, 12).c(98, 12, 100, 64, 66, 64).c(34, 64, 34, 28, 52, 18), e, 7); R.tube(P().m(18, 22).c(-6, 40, 6, 84, 36, 82).c(70, 80, 66, 36, 38, 34).c(20, 34, 18, 52, 32, 58), c, 7); R.tube(P().m(52, 18).c(58, 14, 62, 12, 66, 12).c(80, 12, 90, 20, 92, 34), e, 7, { out: false }); R.part(P().circ(18, 21, 6).circ(33, 58, 6), c, { d: 2 }); R.part(P().circ(52, 19, 6), e, { d: 2 });
}]);
form('lcd', 110, 82, [(R, o) => { // pocket game with a liquid crystal picture
  const c = T(o, '#8f3a3c'), e = T2(o, C.steelL); const b = R.part(P().rr(2, 4, 106, 74, 10), c, { d: 8 }); R.part(P().rr(22, 10, 66, 50, 4), e, { d: 3, out: false }); const s = R.part(P().rr(28, 18, 54, 34, 2), '#a9b594', { ...IN }); R.fill(P().rect(28, 44, 54, 2), '#4c563f', { clip: s }); emb(R, o.mark || 'crab', 46, 37, 8, '#2c352a', { clip: s }); R.fill(P().rect(64, 22, 5, 5).rect(70, 30, 5, 5).rect(61, 38, 5, 5), '#2c352a', { a: 0.85 }); R.fill(P().rect(32, 21, 3, 6).rect(37, 21, 3, 6), '#2c352a', { a: 0.8 }); R.part(P().circ(12, 60, 7).circ(98, 60, 7), GOLD, { d: 2.4, out: false }); R.part(P().circ(12, 40, 4).circ(98, 40, 4), K, { d: 1.6, out: false }); R.fill(P().rect(38, 65, 34, 4), WHITE, { a: 0.75 }); glint(R, P().rr(12, 8, 50, 2.6, 1.3), 0.4, b);
}]);
form('kite', 86, 104, [(R, o) => { // paper kite
  const c = T(o, '#dcd2b8'), e = T2(o, RED); R.tube(P().m(24, 82).c(16, 90, 28, 94, 20, 103).m(62, 82).c(70, 90, 58, 94, 66, 103), C.paper, 4.4); const q = P().rr(6, 4, 74, 80, 1); const b = R.part(q, c, { d: 4 }); R.fill(P().rect(6, 4, 74, 9).rect(6, 75, 74, 9), '#2f5a86', { clip: b }); R.fill(P().circ(43, 44, 28), e, { clip: b }); emb(R, o.mark || '風', 43, 45, 25, WHITE, { clip: b }); R.line(P().m(6, 4).l(80, 84).m(80, 4).l(6, 84), '#8a6a3c', 1.4, { u: true, a: 0.45, clip: b }); R.line(P().m(6, 4).l(43, 30).l(80, 4), WHITE, 1.4, { u: true, a: 0.8 });
}]);
form('koma', 84, 98, [(R, o) => { // shogi piece
  const c = T(o, '#c99a5c'); R.part(poly([42, 6, 70, 18, 82, 97, 6, 97, 18, 18], 3), shade(c, -0.25), { d: 5 }); const b = R.part(poly([42, 1, 67, 13, 78, 90, 6, 90, 17, 13], 3), c, { d: 7 }); R.line(P().m(24, 14).q(20, 50, 22, 90).m(34, 8).q(32, 50, 36, 90).m(52, 7).q(54, 40, 50, 90).m(63, 14).q(64, 50, 66, 90), shade(c, -0.4), 1.2, { a: 0.35, clip: b }); const m = [...(o.mark || '王将')]; word(R, m[0], 42, m[1] ? 34 : 50, m[1] ? 34 : 46, K); if (m[1]) word(R, m[1], 42, 68, 34, K); glint(R, P().poly([20, 16, 24, 14, 14, 86, 9, 86]), 0.3, b);
}]);
form('goban', 116, 96, [(R, o) => { // game board with bowls of stones
  const c = T(o, '#cfa562'); R.part(P().rr(14, 72, 14, 20, 4).rr(88, 72, 14, 20, 4), shade(c, -0.3), { d: 4 }); R.part(poly([4, 50, 112, 50, 110, 80, 6, 80], 2), shade(c, -0.18), { d: 5 }); const b = R.part(poly([20, 6, 96, 6, 113, 52, 3, 52], 1), c, { d: 3 }); const g = P(); for (let i = 0; i <= 8; i++) g.m(25 + i * 8.2, 10).l(11 + i * 11.7, 48); for (let i = 0; i <= 6; i++) { const t = i / 6, y = 10 + 38 * t * (0.7 + 0.3 * t); g.m(25 - 14 * (y - 10) / 38, y).l(91 + 14 * (y - 10) / 38, y); } R.line(g, K, 0.9, { a: 0.6, clip: b }); R.part(P().ell(48, 22, 5, 3.4).ell(66, 30, 5.6, 3.8).ell(38, 38, 6, 4), K, { d: 1.4, out: false }); R.part(P().ell(57, 26, 5.4, 3.6).ell(74, 21, 5, 3.4).ell(54, 38, 6, 4), '#e8e2d2', { d: 1.4, out: false });
}]);
form('kendama', 92, 102, [(R, o) => { // cup and ball
  const c = T(o, '#c99a5c'), e = T2(o, RED); R.tube(P().m(46, 58).c(20, 62, 12, 50, 18, 34).c(20, 26, 22, 30, 24, 26), WHITE, 2.6); R.part(poly([42, 20, 50, 20, 48, 2, 45, 2], 1), c, { d: 2 }); R.part(lat(46, [[20, 6], [44, 8], [70, 7], [92, 10], [101, 14]], [2, 3, 3, 3, 2, 2, 3, 3, 3, 2]), c, { d: 5 }); R.part(poly([14, 34, 22, 44, 70, 44, 78, 34, 82, 62, 70, 54, 22, 54, 10, 62], [2, 5, 5, 2, 2, 5, 5, 2]), c, { d: 5 }); R.part(P().ell(46, 100, 14, 3), shade(c, -0.3), { d: 1 }); const b = R.part(P().circ(68, 22, 20), e, { d: 7 }); R.fill(P().ell(68, 22, 20, 5, false, 0.5), WHITE, { a: 0.85, clip: b }); glint(R, P().ell(60, 13, 5, 3, false, -0.6), 0.8, b);
}]);
form('pinwheel', 88, 102, [(R, o) => { // pinwheel
  const c = T(o, RED), e = T2(o, '#3f6d8c'); R.tube(P().m(44, 40).l(50, 100), '#c9a56a', 4.6); for (let i = 0; i < 4; i++) { const q = () => P(i * TAU / 4 + 0.2, 44, 40), k = i % 2 ? e : c; R.part(q().m(44, 40).l(44, 2).c(66, 0, 80, 12, 74, 26).z(), k, { d: 4 }); R.part(q().m(44, 40).l(44, 2).c(58, 6, 62, 18, 44, 40).z(), shade(WHITE, -0.05), { d: 3, out: false }); } R.part(P().circ(44, 40, 6), GOLD, { d: 2 }); 
}]);
form('piano', 128, 86, [(R, o) => { // toy piano
  const c = T(o, '#7a3030'); R.part(P().rr(10, 60, 10, 25, 2).rr(108, 60, 10, 25, 2), shade(c, -0.2), { d: 3 }); const b = R.part(P().rr(4, 4, 120, 50, 5), c, { d: 7 }); emb(R, o.mark || 'note', 64, 24, 13, T2(o, GOLD), { clip: b }); R.fill(P().rect(18, 10, 22, 3).rect(88, 10, 22, 3), GOLD, { a: 0.7 }); R.part(poly([2, 44, 126, 44, 128, 70, 0, 70], 3), c, { d: 4 }); const k = P(); for (let i = 0; i < 10; i++) k.rect(12 + i * 10.4, 46, 9.6, 19); R.part(k, WHITE, { d: 1.6, out: false }); const s = P(); [0, 1, 3, 4, 5, 7, 8].forEach((i) => s.rect(18.6 + i * 10.4, 46, 6.4, 11)); R.part(s, K, { d: 1.4, out: false }); glint(R, P().rr(12, 7, 70, 2.6, 1.3), 0.4, b);
}]);

// ================================================================================================ sport
form('ball', 92, 92, [
  (R, o) => { const c = T(o, '#dcd5c2'); const b = R.part(P().circ(46, 46, 42), c, { d: 10 }); R.line(P().m(14, 14).q(40, 46, 14, 80).m(78, 12).q(52, 46, 78, 80), T2(o, RED), 2.4, { u: true, clip: b }); const s = P(); for (let i = -4; i < 5; i++) { const y = 46 + i * 8, d = Math.abs(i) * Math.abs(i) * 0.8; s.m(22 - d, y - 2).l(32 - d, y + 1).m(70 + d, y - 2).l(60 + d, y + 1); } R.line(s, T2(o, RED), 2.2, { u: true, clip: b }); R.fill(P().ell(56, 72, 16, 7), '#8a7050', { a: 0.3, clip: b }); if (o.mark) emb(R, o.mark, 46, 46, 10, '#2f3f52', { a: 0.8 }); glint(R, P().ell(30, 22, 9, 5, false, -0.6), 0.5, b); },
  (R, o) => { // football
    const c = T(o, '#dcd8cc'); const b = R.part(P().circ(46, 46, 42), c, { d: 10 }); const pent = (x, y, r, a, s) => { const p = []; for (let i = 0; i < 5; i++) p.push(x + r * Math.cos(a + i * TAU / 5), y + r * Math.sin(a + i * TAU / 5)); return s.poly(p); }; const s = P(); pent(46, 46, 15, -Math.PI / 2, s); const l = P(); round(5, (x, y) => { s.circ(46 + 43 * x, 46 + 43 * y, 11); l.m(46 + 15 * x, 46 + 15 * y).l(46 + 33 * x, 46 + 33 * y); }); round(5, (x, y) => l.m(46 + 30 * x, 46 + 30 * y).l(46 + 42 * x, 46 + 42 * y), -Math.PI / 2 + TAU / 10); const h = P(), q = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 28 : 33; q.push(46 + r * Math.cos(a), 46 + r * Math.sin(a)); } R.line(h.poly(q), K, 1.8, { u: true, clip: b }); R.line(l, K, 1.8, { u: true, clip: b }); R.fill(s, T2(o, '#262b2c'), { clip: b }); glint(R, P().ell(28, 22, 9, 5, false, -0.6), 0.6, b);
  },
  (R, o) => { // volleyball
    const c = T(o, '#d8c04c'), e = T2(o, '#345f8c'); const b = R.part(P().circ(46, 46, 42), c, { d: 10 }); R.fill(P().m(46, 46).c(30, 30, 30, 10, 40, 0).l(-6, 0).l(0, 50).c(16, 40, 30, 40, 46, 46).z().m(46, 46).c(66, 36, 86, 42, 96, 54).l(96, 96).l(60, 96).c(66, 76, 60, 58, 46, 46).z(), e, { clip: b }); const l = P(); [0, 1, 2].forEach((i) => { const a = i * TAU / 3; [0, 9, 18].forEach((d) => l.m(...rot(46 + d * 0.6, 46 - d * 0.3, a)).c(...rot(32 + d, 30, a), ...rot(32 + d, 10, a), ...rot(42 + d, 0, a))); }); R.line(l, OUTLINE, 1.2, { a: 0.55, clip: b }); glint(R, P().ell(28, 22, 9, 5, false, -0.6), 0.55, b);
  },
  (R, o) => { // paper balloon
    const cs = [T(o, RED), '#e2dac6', T2(o, '#4d7f86'), '#d8b04a']; const b = R.part(P().circ(46, 48, 42), cs[1], { d: 9 }); for (let i = 0; i < 4; i++) { const x = [0, 26, 50, 72][i], w = [14, 16, 14, 18][i]; const u0 = (x - 46) / 42, u1 = (x + w - 46) / 42; const f = (u) => 46 + 46 * u; R.fill(P().m(46, 5).c(f(u0 * 1.3), 14, f(u0 * 1.3), 82, 46, 91).c(f(u1 * 1.3), 82, f(u1 * 1.3), 14, 46, 5).z(), cs[[0, 2, 3, 0][i]], { clip: b, a: 0.92 }); } R.part(P().circ(46, 9, 8), C.steelL, { d: 2 }); R.fill(P().circ(46, 9, 2.6), K); R.line(P().m(20, 60).l(28, 66).l(24, 76).m(66, 30).l(72, 40), OUTLINE, 1, { a: 0.35 }); glint(R, P().ell(28, 26, 8, 5, false, -0.6), 0.5, b);
  },
]);
function rot(x, y, a) { const c = Math.cos(a), s = Math.sin(a); return [46 + (x - 46) * c - (y - 46) * s, 46 + (x - 46) * s + (y - 46) * c]; }
form('mitt', 98, 98, [(R, o) => { // baseball glove with a ball
  const c = T(o, '#9a5c30'); R.part(P().rr(20, 2, 16, 52, 8).rr(38, 0, 16, 52, 8).rr(56, 4, 15, 50, 8).rr(73, 14, 14, 44, 7), c, { d: 5 }); R.part(P().m(4, 46).c(-2, 34, 12, 26, 18, 38).l(30, 54).l(24, 74).c(12, 72, 6, 58, 4, 46).z(), c, { d: 5 }); const b = R.part(P().m(20, 44).c(40, 34, 74, 34, 88, 48).c(92, 72, 78, 96, 52, 96).c(28, 96, 14, 70, 20, 44).z(), shade(c, 0.05), { d: 8 }); R.line(P().m(8, 30).l(22, 26).m(9, 38).l(22, 33).m(12, 22).l(22, 42), '#e0c89a', 2.4, { u: true, a: 0.9 }); R.part(P().rr(36, 84, 36, 10, 4), shade(c, -0.2), { d: 3 }); if (o.mark) emb(R, o.mark, 54, 88.5, 4, GOLD);
  R.part(P().circ(54, 62, 18), '#ddd6c4', { d: 5, ao: 0.5 }); R.line(P().m(42, 50).q(52, 62, 42, 74).m(66, 50).q(56, 62, 66, 74), T2(o, RED), 2, { u: true });
}]);
form('racket', 100, 100, [
  (R, o) => { // tennis racket and ball
    const c = T(o, '#b5653a'), q = () => P(0.785, 50, 50); const n = q(); for (let i = -4; i < 5; i++) { const h = Math.sqrt(1 - (i / 5) ** 2); n.m(26 - h * 30, 50 + i * 4.6).l(26 + h * 30, 50 + i * 4.6); const v = Math.sqrt(1 - (i / 5) ** 2); n.m(26 + i * 6.2, 50 - v * 23).l(26 + i * 6.2, 50 + v * 23); } R.fill(q().ell(26, 50, 33, 24), '#101615', { a: 0.35 }); R.line(n, '#e2dcc8', 1.2, { a: 0.8 }); R.part(q().ell(26, 50, 37, 28.5).ell(26, 50, 31, 23, true), c, { d: 3 }); R.part(q().rp([54, 38, 76, 47, 76, 53, 54, 62, 62, 50], 2), c, { d: 3 }); R.part(q().rr(74, 44, 46, 12, 4), T2(o, K), { d: 4 }); R.line(q().m(84, 44).l(90, 56).m(94, 44).l(100, 56).m(104, 44).l(110, 56), OUTLINE, 1.3, { a: 0.6 }); R.part(P().circ(80, 24, 14), '#b9c04c', { d: 4 }); R.line(P().m(70, 14).q(80, 24, 72, 36).m(90, 14).q(82, 26, 92, 32), WHITE, 2, { u: true });
  },
  (R, o) => { // table-tennis bats
    const c = T(o, '#a8362c'); const bat = (r, x, col) => { const q = () => P(r, 50, 74); R.part(q().rr(x - 6, 58, 12, 38, 4), '#c99a5c', { d: 3 }); const b = R.part(q().m(x - 13, 62).c(x - 38, 52, x - 32, 4, x, 4).c(x + 32, 4, x + 38, 52, x + 13, 62).z(), col, { d: 6 }); R.part(q().rp([x - 12, 58, x + 12, 58, x + 7, 68, x - 7, 68], 1), '#c99a5c', { d: 2, out: false }); return b; }; bat(0.5, 58, T2(o, '#2a3032')); const b = bat(-0.3, 40, c); if (o.mark) emb(R, o.mark, 26, 38, 10, WHITE, { a: 0.6, clip: b }); R.part(P().circ(82, 84, 11), '#e6dfce', { d: 3 });
  },
]);
form('weight', 112, 82, [
  (R, o) => { // dumb-bell
    const c = T(o, '#454d4f'); const q = () => P(-0.3, 56, 41); R.part(q().rr(28, 34, 56, 14, 3), C.steelL, { d: 5, tex: grooveTex }); [[14, 12, 58, 0], [2, 20, 42, 0.05]].forEach(([x, y, h, k]) => R.part(q().rr(x, y, 14, h, 4), shade(c, k), { d: 5 })); [[84, 12, 58, 0], [96, 20, 42, 0.05]].forEach(([x, y, h, k]) => R.part(q().rr(x, y, 14, h, 4), shade(c, k), { d: 5 })); word(R, o.mark || '5', 24, 51, 17, T2(o, WHITE), { rot: -1.87 }); glint(R, q().rr(17, 16, 3, 46, 1.5), 0.3);
  },
  (R, o) => { // kettlebell
    const c = T(o, '#5b3a36'); R.part(P().m(34, 40).c(22, 8, 40, 1, 56, 1).c(72, 1, 90, 8, 78, 40).l(68, 40).c(76, 16, 66, 12, 56, 12).c(46, 12, 36, 16, 44, 40).z(), C.steelD, { d: 4 }); const b = R.part(P().m(56, 26).c(84, 26, 90, 46, 86, 60).c(84, 74, 76, 80, 74, 81).l(38, 81).c(36, 80, 28, 74, 26, 60).c(22, 46, 28, 26, 56, 26).z(), c, { d: 9 }); R.part(P().circ(56, 54, 16), T2(o, WHITE), { d: 2, out: false }); word(R, o.mark || '12', 56, 55, 22, K); glint(R, P().ell(37, 40, 5, 9, false, 0.5), 0.35, b);
  },
]);
form('bat', 220, 48, [(R, o) => { // wooden bat
  const c = T(o, '#c79a5e'); R.part(P().rr(2, 13, 9, 22, 4), shade(c, -0.1), { d: 3 }); const b = R.part(P().m(8, 18).l(70, 17).c(110, 14, 130, 6, 160, 5).l(204, 5).q(217, 6, 217, 24).q(217, 42, 204, 43).l(160, 43).c(130, 42, 110, 34, 70, 31).l(8, 30).z(), c, { d: 8 }); R.fill(P().rect(8, 10, 50, 30), T2(o, K), { clip: b }); const t = P(); for (let i = 0; i < 6; i++) t.m(12 + i * 8, 34).l(18 + i * 8, 14); R.line(t, WHITE, 1.2, { a: 0.4, clip: b }); R.line(P().m(80, 20).q(140, 14, 214, 15).m(80, 27).q(140, 30, 214, 31), shade(c, -0.45), 1, { a: 0.4, clip: b }); emb(R, o.mark || 'bird', 172, 24, 11, '#5a3020', { a: 0.85, clip: b }); glint(R, P().rr(120, 9, 84, 3, 1.5), 0.35, b);
}]);
form('cup', 88, 102, [(R, o) => { // trophy
  const c = T(o, GOLD), e = T2(o, '#4a2c20'); R.part(P().m(22, 12).l(6, 12).c(2, 40, 16, 50, 32, 50).l(30, 42).c(18, 42, 10, 34, 12, 20).l(22, 20).z().m(66, 12).l(82, 12).c(86, 40, 72, 50, 56, 50).l(58, 42).c(70, 42, 78, 34, 76, 20).l(66, 20).z(), c, { d: 3 }); const b = R.part(P().m(18, 4).l(70, 4).c(70, 36, 62, 54, 50, 58).l(48, 74).l(60, 80).l(28, 80).l(40, 74).l(38, 58).c(26, 54, 18, 36, 18, 4).z(), c, { d: 8, hw: 1.6 }); R.part(P().ell(44, 5, 27, 4.6), shade(c, -0.35), { d: 2, inset: true }); emb(R, o.mark || 'star', 44, 29, 14, shade(c, -0.5), { clip: b }); glint(R, P().m(25, 12).l(30, 12).c(30, 30, 34, 42, 38, 48).c(30, 42, 26, 28, 25, 12).z(), 0.6, b);
  R.part(poly([22, 79, 66, 79, 72, 101, 16, 101], 2), e, { d: 5 }); R.part(P().rr(30, 85, 28, 10, 1), C.brass, { d: 1.6, out: false });
}]);
form('whistle', 104, 82, [(R, o) => { // referee's whistle
  const c = T(o, C.steelL); R.tube(P().m(94, 44).c(112, 20, 84, -4, 60, 6).c(30, 18, 14, 0, 4, 14), T2(o, '#2f5a86'), 5); const b = R.part(P().m(2, 28).l(62, 28).c(88, 28, 98, 42, 94, 56).c(90, 76, 66, 86, 50, 74).c(42, 68, 38, 58, 38, 50).l(2, 50).z(), c, { d: 7, hw: 1.5 }); R.part(poly([38, 24, 58, 24, 54, 42, 38, 42], 1), '#141a1a', { ...IN }); R.part(P().circ(66, 54, 14), shade(c, -0.12), { d: 3, inset: true, out: false }); R.part(P().circ(66, 54, 7), '#b08a54', { d: 2, out: false }); R.part(P().circ(95, 42, 6).circ(95, 42, 2.8, true), C.steel, { d: 2 }); glint(R, P().rr(6, 31, 28, 3.6, 1.8), 0.65, b);
}]);
form('rope', 98, 96, [(R, o) => { // skipping rope
  const c = T(o, '#d8c79c'), e = T2(o, RED); R.tube(P().ell(49, 40, 40, 32), c, 6); R.tube(P().ell(50, 42, 33, 25, false, 0.15), c, 6); R.tube(P().m(30, 62).c(20, 72, 18, 66, 22, 74).m(66, 64).c(80, 72, 78, 66, 76, 74), c, 6); const d = P().ell(49, 40, 40, 32); R.line(d, OUTLINE, 6, { u: true, a: 0.18, dash: [3, 5], cap: 'butt' }); [[-0.35, 20], [0.35, 78]].forEach(([r, x]) => { R.part(P(r, x, 72).rr(x - 7, 58, 14, 38, 5), e, { d: 4 }); R.line(P(r, x, 72).m(x - 7, 66).l(x + 7, 66).m(x - 7, 89).l(x + 7, 89), WHITE, 2.4, { u: true, a: 0.9 }); });
}]);
form('goggles', 118, 68, [(R, o) => { // swimming goggles
  const c = T(o, '#3f7f98'), e = T2(o, K); R.tube(P().m(8, 34).c(-6, 4, 40, -2, 59, 8).c(80, -2, 124, 4, 110, 34), e, 6.4); R.tube(P().m(50, 36).q(59, 28, 68, 36), e, 5); [[8, 0], [66, 1]].forEach(([x, m]) => { const p = m ? [x, 30, x + 14, 20, x + 40, 22, x + 46, 42, x + 34, 62, x + 8, 58] : [x + 44, 30, x + 30, 20, x + 4, 22, x - 2, 42, x + 10, 62, x + 36, 58]; R.part(P().sm(p), e, { d: 5 }); const k = (v, i) => (i % 2 ? 40.5 + (v - 40.5) * 0.7 : x + 22 + (v - x - 22) * 0.74); const l = R.part(P().sm(p.map(k)), c, { d: 4, out: false }); glint(R, P().ell(x + 15, 34, 7, 3, false, -0.5), 0.6, l); });
}]);

// ================================================================================================ souvenirs
form('globe', 90, 102, [(R, o) => { // snow globe
  const c = T(o, '#5a3a28'); const g = P().circ(45, 42, 39); if (o.mark === 'fog') R.glow(45, 42, 58, '#cfeee4', 0.55); R.part(g, '#7fa09c', { d: 0 }); scene(R, o.mark || 'lite', 7, 4, 76, 76, g); R.fill(P().m(4, 66).q(28, 58, 50, 66).q(70, 72, 88, 64).l(88, 84).l(4, 84).z(), '#e2e6dc', { clip: g }); const s = P(); for (let i = 0; i < 14; i++) s.circ(14 + 62 * hash(i + 4), 12 + 50 * hash(i + 31), 1.9); if (o.mark === 'fog') R.line(P().m(6, 40).c(26, 22, 40, 54, 62, 36).q(74, 28, 88, 38).m(4, 56).c(20, 44, 44, 68, 60, 52).q(74, 44, 88, 54).m(20, 24).q(38, 12, 52, 24).q(62, 32, 76, 22), '#eef6f0', 5, { u: true, a: 0.7, clip: g }); else R.fill(s, '#ffffff', { a: 0.9, clip: g }); R.part(g, '#a9c4bc', { alpha: 0.16, d: 8, hw: 2.2, hl: 1 }); glint(R, P().m(13, 40).q(17, 20, 36, 11).q(24, 22, 20, 40).z(), 0.65, g);
  R.part(poly([16, 76, 74, 76, 82, 100, 8, 100], 3), c, { d: 6 }); R.part(P().rr(24, 84, 42, 10, 1), T2(o, GOLD), { d: 2, out: false }); R.line(P().m(30, 89).l(60, 89), K, 1.6, { a: 0.6 });
}]);
form('keyfob', 74, 104, [
  (R, o) => { const c = T(o, '#3f6d8c'), e = T2(o, WHITE); fobTop(R); R.part(P().circ(37, 72, 31), C.steelL, { d: 3 }); const b = R.part(P().circ(37, 72, 27), c, { d: 5, out: false }); emb(R, o.mark || 'anchor', 37, 72, 18, e, { clip: b }); glint(R, P().m(14, 68).q(18, 54, 32, 48).q(22, 58, 19, 70).z(), 0.5, b); },
  (R, o) => { const c = T(o, '#a88752'), e = T2(o, K); fobTop(R); const b = R.part(P().rr(10, 44, 54, 58, 9).circ(37, 51, 4, true), c, { d: 6 }); R.line(P().m(14, 60).q(30, 56, 60, 62).m(12, 90).q(36, 96, 62, 88).m(12, 74).q(20, 72, 26, 76), shade(c, -0.4), 1.1, { a: 0.4, clip: b }); emb(R, o.mark || '潮見', 37, 78, o.mark && o.mark.length > 2 ? 18 : 14, e, { clip: b, a: 0.9 }); },
  (R, o) => { // squid
    const c = T(o, '#d8b8a0'), e = T2(o, '#a8523c'); fobTop(R); const l = P(); for (let i = 0; i < 5; i++) l.m(27 + i * 5, 80).q(20 + i * 8.5, 92, 24 + i * 6.5, 101); R.tube(l, shade(c, -0.1), 3.6);
    R.part(P().m(37, 40).c(52, 44, 66, 54, 64, 62).l(10, 62).c(8, 54, 22, 44, 37, 40).z(), e, { d: 3 }); const b = R.part(P().m(37, 40).c(50, 52, 52, 66, 49, 78).l(25, 78).c(22, 66, 24, 52, 37, 40).z(), c, { d: 5 }); R.part(P().rr(25, 74, 24, 11, 4), shade(c, -0.05), { d: 2.6 }); R.part(P().circ(29, 80, 4).circ(45, 80, 4), WHITE, { d: 0.8 }); R.fill(P().circ(29, 80, 2).circ(45, 80, 2), K);
    R.fill(P().circ(33, 60, 2).circ(41, 56, 1.8).circ(38, 67, 2.2).circ(30, 69, 1.6), e, { a: 0.8, clip: b });
  },
]);
function fobTop(R) { R.part(P().circ(37, 15, 14).circ(37, 15, 10, true), C.steelL, { d: 2.6 }); R.tube(P().m(37, 27).l(37, 48), C.steelL, 5); R.line(P().m(37, 27).l(37, 48), OUTLINE, 2.4, { u: true, dash: [2.6, 4], a: 0.7, cap: 'butt' }); }
form('pennant', 136, 82, [(R, o) => { // felt pennant
  const c = T(o, '#8a3036'), e = T2(o, '#e0d2a8'); const b = R.part(poly([10, 4, 134, 40, 10, 76], [2, 3, 2]), c, { d: 6, tex: weaveTex }); R.fill(P().rect(10, 0, 9, 82), e, { clip: b }); R.line(P().m(24, 13).l(118, 40).l(24, 67), e, 2, { u: true, a: 0.85 }); emb(R, o.mark || 'tower', 42, 40, 18, e, { clip: b }); R.fill(P().rr(66, 33, 36, 5.6, 1).rr(66, 42.5, 26, 4.6, 1), e, { a: 0.95 }); R.part(P().rr(3, 0, 9, 80, 2), '#8a6238', { d: 3 }); const t = P(); for (let i = 0; i < 5; i++) t.m(3, 10 + i * 15).l(-1, 14 + i * 15); R.line(t, e, 3, { u: true });
}]);
form('mini', 72, 106, [
  (R, o) => { // little lighthouse
    const c = T(o, RED); R.glow(36, 16, 26, '#ffe2a0', 0.5); R.part(P().sm([4, 88, 20, 84, 52, 84, 68, 88, 70, 104, 36, 106, 2, 104]), '#6b665a', { d: 6, tex: stippleTex }); const b = R.part(poly([25, 30, 47, 30, 54, 90, 18, 90], 1), WHITE, { d: 7 }); R.fill(P().rect(10, 38, 54, 14).rect(10, 66, 54, 13), c, { clip: b }); R.part(P().rr(20, 26, 32, 7, 2), K, { d: 2 }); R.part(P().rect(27, 12, 18, 15), '#f0cf78', { d: 3 }); R.line(P().m(33, 12).l(33, 27).m(39, 12).l(39, 27), K, 1.4, { u: true }); R.part(poly([22, 13, 36, 1, 50, 13], 2), c, { d: 3 }); R.part(P().rr(31, 80, 10, 11, 3), K, { d: 1, out: false }); if (o.mark) emb(R, o.mark, 36, 59, 5, K);
  },
  (R, o) => { // little flare tower
    const c = T(o, C.steel); R.glow(36, 14, 24, '#ff9a4a', 0.55); R.part(P().rr(4, 92, 64, 13, 3), C.wood, { d: 4 }); R.part(P().rr(46, 66, 20, 28, 5), T2(o, '#c9c4ae'), { d: 5 }); R.line(P().m(46, 74).l(66, 74), OUTLINE, 1, { a: 0.4 }); R.tube(P().m(30, 34).l(16, 92).m(34, 34).l(44, 92), c, 3.4); R.line(P().m(26, 50).l(38, 50).m(22, 66).l(40, 66).m(19, 80).l(42, 80).m(26, 50).l(40, 66).m(38, 50).l(22, 66).l(42, 80).m(40, 66).l(19, 80), c, 2.4, { u: true }); R.part(P().rr(28, 28, 8, 66, 2), c, { d: 3 }); R.part(P().rr(25, 24, 14, 7, 2), K, { d: 2 }); R.part(P().m(33, 1).c(46, 10, 44, 24, 32, 25).c(18, 24, 24, 12, 30, 12).c(33, 10, 33, 6, 33, 1).z(), '#e8762f', { d: 3 }); R.fill(P().m(33, 11).c(39, 16, 38, 23, 32, 24).c(26, 22, 30, 16, 33, 11).z(), '#ffd98a'); if (o.mark) emb(R, o.mark, 56, 82, 6, RED);
  },
  (R, o) => { // little gantry crane
    const c = T(o, '#c07a2c'); R.part(P().rr(2, 94, 68, 11, 3), C.wood, { d: 4 }); R.tube(P().m(16, 94).l(22, 32).m(44, 94).l(38, 32), c, 5); R.line(P().m(18, 72).l(42, 72).m(20, 52).l(40, 52).m(18, 72).l(40, 52).m(20, 52).l(42, 72), c, 3, { u: true }); R.line(P().m(6, 30).l(30, 6).l(68, 28), '#c9c4ae', 1.8, { u: true }); R.part(poly([25, 30, 28, 4, 33, 4, 36, 30], 1), c, { d: 2 }); R.part(P().rr(0, 28, 71, 8, 2), c, { d: 3 }); R.part(P().rr(1, 34, 13, 11, 2), K, { d: 3 }); R.part(P().rr(32, 36, 13, 12, 2), WHITE, { d: 3 }); R.line(P().m(61, 36).l(61, 62), K, 1.8, { u: true }); R.part(P().rr(52, 62, 18, 12, 1), T2(o, '#3f6d8c'), { d: 3, tex: grooveTex });
  },
]);
form('sweets', 128, 90, [
  (R, o) => { // open box of sweet buns
    const c = T(o, '#7a3a30'), e = T2(o, '#c79a5a'); const l = R.part(poly([26, 2, 124, 2, 118, 34, 20, 34], 2), c, { d: 5 }); emb(R, o.mark || 'wave', 46, 18, 10, GOLD, { clip: l }); R.fill(P().rect(66, 12, 40, 4).rect(66, 20, 28, 3), GOLD, { a: 0.85 }); R.part(poly([4, 36, 124, 36, 120, 88, 8, 88], 3), '#d8c9a0', { d: 5 }); R.part(poly([10, 41, 118, 41, 115, 80, 13, 80], 1), '#8a6a44', { ...IN }); const p = P(); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) if (r !== 1 || i !== 3) p.ell(27 + i * 25, 51 + r * 18, 10.6, 7.6); R.part(p, e, { d: 4, out: false }); for (let i = 0; i < 4; i++) emb(R, o.mark || 'wave', 27 + i * 25, 50, 5, '#6a3a20', { a: 0.8 });
  },
  (R, o) => { // round biscuit tin
    const c = T(o, '#3f6d74'), e = T2(o, GOLD); const b = R.part(P().m(6, 36).l(122, 36).l(122, 66).c(120, 92, 8, 92, 6, 66).z(), c, { d: 8 }); R.fill(P().m(0, 62).c(20, 86, 108, 86, 128, 62).l(128, 68).c(108, 92, 20, 92, 0, 68).z(), e, { clip: b }); R.part(P().ell(64, 34, 62, 31), shade(c, 0.1), { d: 4 }); R.line(P().ell(64, 33, 54, 26), e, 2.6, { u: true }); const i = P().ell(64, 33, 44, 20.5); R.fill(i, '#334'); scene(R, o.mark || 'lite', 20, 12, 88, 42, i); R.line(i, e, 1.6, { u: true }); glint(R, P().m(10, 30).q(22, 10, 54, 5).q(26, 14, 16, 32).z(), 0.45);
  },
]);
form('chochin', 78, 104, [(R, o) => { // paper lantern
  const c = T(o, RED), e = T2(o, K); R.glow(39, 52, 46, '#ff9a5a', 0.4); R.tube(P().m(39, 10).l(39, 1), C.steelD, 3); R.part(P().rr(21, 8, 36, 10, 2), K, { d: 3 }); const b = R.part(P().m(21, 16).l(57, 16).c(82, 28, 82, 76, 57, 88).l(21, 88).c(-4, 76, -4, 28, 21, 16).z(), c, { d: 9 }); const l = P(); for (let i = 1; i < 9; i++) l.m(0, 16 + i * 8).q(39, 22 + i * 8, 78, 16 + i * 8); R.line(l, OUTLINE, 1.1, { a: 0.35, clip: b }); emb(R, o.mark || '霧浜', 39, 52, 19, e, { clip: b }); R.part(P().rr(21, 86, 36, 10, 2), K, { d: 3 }); R.line(P().m(32, 97).l(31, 104).m(39, 97).l(39, 104).m(46, 97).l(47, 104), GOLD, 2, { u: true }); glint(R, P().m(12, 58).c(10, 40, 16, 30, 24, 24).c(19, 34, 17, 46, 18, 62).z(), 0.3, b);
}]);
form('charm', 66, 106, [(R, o) => { // brocade amulet
  const c = T(o, '#8a2f3a'), e = T2(o, GOLD); R.tube(P().m(33, 34).c(8, 8, 26, -4, 33, 6).c(40, -4, 58, 8, 33, 34), WHITE, 3.6); R.tube(P().m(33, 32).c(20, 38, 16, 46, 20, 56).m(33, 32).c(46, 38, 50, 46, 46, 56), WHITE, 3.4); const b = R.part(poly([18, 26, 48, 26, 62, 42, 62, 104, 4, 104, 4, 42], [2, 2, 5, 4, 4, 5]), c, { d: 7 }); const p = P(); for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const x = 8 + i * 17 + (r % 2) * 8, y = 48 + r * 13; p.poly([x, y - 4, x + 5, y, x, y + 4, x - 5, y]); } R.fill(p, e, { a: 0.5, clip: b }); const l = R.part(P().rr(20, 50, 26, 48, 1), C.paper, { d: 2, out: false }); const m = [...(o.mark || '海')]; if (m.length === 2) { word(R, m[0], 33, 63, 20, K, { clip: l }); word(R, m[1], 33, 85, 20, K, { clip: l }); } else emb(R, o.mark || '海', 33, 74, 12, K, { clip: l }); R.part(P().circ(33, 34, 5.4), WHITE, { d: 2 });
}]);
