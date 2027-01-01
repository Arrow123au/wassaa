// 霧が晴れる日 — drawings: dawnbounty. Letters with a price on something: thirteen kinds of paper, each told apart by its outline at the
// size of a phone (poster, torn bill, envelope with wax, knotted letter, postcard, telegram, luggage tag, photograph, scroll, ruled
// leaf, red envelope, letter in a bottle, bill pinned with a knife). Variants change who or what is on them; tints tell letters apart.
import { D, P, C, OUTLINE, TAU, shade, tintOr, mark, glint, hash } from './iconkit.js';

const INKY = '#22282a', RED = '#a8342a', WAX = '#8f2b26';
const T = (o, c) => tintOr(o.tint, c), T2 = (o, c) => tintOr(o.tint2, c);
const poly = (p, r) => P().rp(p, r || 0);
/** Lines of writing nobody can read at this size. */
function lines(R, x, y, w, n, step, col = INKY, a = 0.6, rot = 0, h = 2.6) {
  const s = P(rot, x, y);
  for (let i = 0; i < n; i++) s.rect(x, y + i * step, w * (i === n - 1 ? 0.6 : 0.84 + 0.16 * hash(i * 3 + w)), h);
  R.fill(s, col, { a });
}
/** A head on a bill: 0 cap, 1 hood, 2 mask, 3 long hair. */
function face(R, k, x, y, r, skin, cloth) {
  R.fill(P().m(x - r * 1.7, y + r * 2.5).c(x - r * 1.6, y + r * 1.1, x - r * 0.6, y + r * 1.1, x, y + r * 1.1).c(x + r * 0.6, y + r * 1.1, x + r * 1.6, y + r * 1.1, x + r * 1.7, y + r * 2.5).z(), cloth);
  if (k === 1) R.fill(P().m(x - r * 1.35, y + r * 1.3).c(x - r * 1.6, y - r * 1.9, x + r * 1.6, y - r * 1.9, x + r * 1.35, y + r * 1.3).z(), cloth);
  if (k === 3) R.fill(P().m(x - r * 1.25, y + r * 1.7).c(x - r * 1.7, y - r * 1.7, x + r * 1.7, y - r * 1.7, x + r * 1.25, y + r * 1.7).z(), INKY);
  R.fill(P().ell(x, y, r * 0.86, r * 1.08), skin);
  if (k === 0) R.fill(P().m(x - r * 1.15, y - r * 0.35).c(x - r * 1.1, y - r * 1.7, x + r * 1.1, y - r * 1.7, x + r * 1.15, y - r * 0.35).l(x + r * 1.5, y - r * 0.15).l(x - r * 1.15, y - r * 0.15).z(), INKY);
  if (k === 2) { R.fill(P().ell(x, y, r * 0.95, r * 1.18), '#d8d1bc'); R.fill(P().ell(x - r * 0.36, y - r * 0.15, r * 0.24, r * 0.16).ell(x + r * 0.36, y - r * 0.15, r * 0.24, r * 0.16), INKY); R.fill(P().ell(x, y + r * 0.5, r * 0.3, r * 0.1), RED); return; }
  R.fill(P().rect(x - r * 0.5, y + r * 0.02, r * 0.32, r * 0.2).rect(x + r * 0.2, y + r * 0.02, r * 0.32, r * 0.2), INKY);
}
const form = (key, v, draw) => { D['bw_' + key] = { w: 96, h: 96, v, draw(R, W, H, o) { draw(R, o, (o.v | 0) % v); } }; };

form('poster', 4, (R, o, v) => {                       // a bill with a head on it, the price below
  const c = T(o, '#b9a27a'), b = R.part(poly([14, 4, 82, 4, 83, 92, 13, 92], 1), c, { d: 4 });
  R.fill(P().rect(20, 9, 56, 11), T2(o, '#4f3c2a'), { clip: b });
  const w = R.part(P().rect(24, 25, 48, 42), shade(c, 0.28), { d: 1.4, out: false });
  R.fn((ctx) => { ctx.beginPath(); w.emit(ctx, 0, 0); ctx.clip(); });
  face(R, v, 48, 43, 11, shade(c, -0.05), T2(o, '#4f3c2a'));
  R.fill(P().rect(20, 72, 56, 13), RED, { clip: b }); R.fill(P().rect(27, 76.5, 42, 4), C.paper, { a: 0.9 });
  R.fill(P().circ(48, 5.5, 2.6), C.steelD);
});
form('torn', 2, (R, o, v) => {                         // torn off a wall, a corner gone, a strip of tape
  const c = T(o, '#cdbb93');
  const b = R.part(poly(v ? [8, 12, 52, 7, 60, 22, 88, 14, 86, 70, 70, 80, 62, 92, 12, 86, 17, 60, 7, 44] : [10, 8, 84, 12, 90, 50, 80, 58, 86, 84, 48, 78, 38, 92, 9, 84, 15, 50], 1), c, { d: 4 });
  R.fill(P(0.02, 48, 30).rect(20, 24, 46, 8), RED, { clip: b });
  lines(R, 20, 40, 52, 5, 8.2, INKY, 0.62, 0.02);
  R.fill(P(-0.3, 20, 14).rect(4, 8, 32, 11), '#e6e0cc', { a: 0.7 });
});
form('photo', 3, (R, o, v) => {                        // a print with somebody ringed in red
  const c = T(o, C.paper); R.part(P(0.09, 48, 48).rr(13, 6, 68, 82, 2), shade(C.paper, -0.2), { d: 3 });
  const b = R.part(P(-0.06, 48, 48).rr(13, 6, 70, 84, 2), C.paper, { d: 4 }), i = P(-0.06, 48, 48).rect(19, 12, 58, 58);
  R.fill(i, shade(c, -0.25), { clip: b }); R.fill(P(-0.06, 48, 48).rect(19, 52, 58, 18), shade(c, -0.5), { clip: i });
  R.fn((ctx) => { ctx.beginPath(); i.emit(ctx, 0, 0); ctx.clip(); });
  const x = [40, 56, 48][v]; if (v !== 2) face(R, 0, v ? 34 : 64, 42, 8, shade(c, 0.1), '#39423f');
  face(R, [3, 1, 0][v], x, 42, 10, shade(c, 0.3), '#2d3436');
  R.line(P().ell(x, 44, 17, 20), RED, 3.6, { u: true });
  R.fill(P(-0.06, 48, 48).rect(24, 77, 34, 3.4), INKY, { a: 0.6 });
});
form('tag', 2, (R, o, v) => {                          // luggage tag on a string
  const c = T(o, '#c9a86a'), q = () => P(v ? 0.32 : -0.3, 48, 50);
  R.line(q().m(48, 14).c(36, -6, 70, -8, 82, 6), '#d9d2bd', 3, { u: true });
  const b = R.part(q().rp([30, 8, 66, 8, 80, 24, 80, 90, 16, 90, 16, 24], 4), c, { d: 5 });
  R.part(q().circ(48, 19, 6).circ(48, 19, 2.8, true), C.brass, { d: 1.4, out: false });
  R.fill(q().rect(24, 33, 48, 9), RED, { clip: b }); const s = q(); for (let k = 0; k < 4; k++) s.rect(25, 50 + k * 9, k === 3 ? 26 : 46, 3); R.fill(s, INKY, { a: 0.6, clip: b });
});
form('fold', 2, (R, o, v) => {                         // a letter folded to a strip and tied in a knot
  const c = T(o, '#c7b9a4');
  R.part(P(v ? 0.62 : -0.62, 48, 50).rr(40, 2, 17, 92, 2), shade(c, -0.14), { d: 4 });
  const b = R.part(P(v ? -0.62 : 0.62, 48, 50).rr(40, 2, 17, 92, 2), c, { d: 4 });
  const s = P(v ? -0.62 : 0.62, 48, 50); for (let k = 0; k < 3; k++) s.rect(46, 8 + k * 7, 3, 4); R.fill(s, INKY, { a: 0.6, clip: b });
  R.part(poly([32, 44, 50, 34, 66, 42, 65, 58, 47, 66, 31, 58], 5), shade(c, 0.16), { d: 5 }); R.line(P().m(36, 47).l(60, 58).m(38, 57).l(60, 44), OUTLINE, 1.1, { a: 0.4 });
});
form('card', 3, (R, o, v) => {                         // picture postcard of the shore, stamp in the corner
  const c = T(o, '#8ea7b0'), q = () => P([-0.08, 0.06, 0][v], 48, 48), b = R.part(q().rr(4, 16, 88, 64, 2), C.paper, { d: 4 }), i = q().rect(9, 21, 78, 46);
  R.fill(i, shade(c, 0.22), { clip: b }); R.fill(q().rect(9, 50, 78, 17), shade(c, -0.35), { clip: i });
  if (v !== 1) { R.fill(q().poly([28, 51, 30, 30, 38, 30, 40, 51]), '#ece5d2', { clip: i }); R.fill(q().rect(29, 24, 10, 7), RED, { clip: i }); R.fill(q().poly([39, 27, 84, 20, 84, 34]), '#f6e9b8', { a: 0.75, clip: i }); } else R.fill(q().poly([22, 50, 68, 50, 60, 60, 30, 60]).poly([44, 48, 44, 27, 62, 46]), '#ece5d2', { clip: i });
  R.part(q().rect(72, 61, 15, 17), RED, { d: 1, out: false }); R.fill(q().rect(12, 71, 40, 3), INKY, { a: 0.6, clip: b });
});
form('wire', 2, (R, o, v) => {                         // telegram: strips of type glued on a form
  const c = T(o, '#d5cfb8'), b = R.part(P().rr(6, 10, 84, 76, 1), c, { d: 4 }), q = P(v ? 0.02 : -0.02, 48, 48);
  R.fill(P().rect(6, 10, 84, 13), '#2c4f4b', { clip: b }); mark(R, 'wave', 18, 16.5, 5, C.paper);
  for (const [x, y, w] of [[13, 31, 62], [13, 44, 70], [13, 57, v ? 40 : 54]]) { q.rect(x, y, w, 9); }
  R.part(q, '#f4eedd', { d: 1.2, out: false }); const s = P(); for (const [x, y, n] of [[17, 34, 9], [17, 47, 10], [17, 60, v ? 5 : 7]]) for (let k = 0; k < n; k++) s.rect(x + k * 6.3, y, 4, 4); R.fill(s, INKY, { a: 0.8 });
  R.line(P().circ(74, 73, 9), RED, 2.4, { u: true, a: 0.85 });
});
form('note', 3, (R, o, v) => {                         // ruled leaf out of a book, a clip on top
  const c = T(o, '#c2c6b2'), e = []; for (let k = 0; k <= 12; k++) e.push(12 + (k % 2) * 4, 88 - k * 6.6);
  const b = R.part(P().poly([...e, 84, 9, 84, 88]), shade(c, 0.18), { d: 4 }); const g = P(); for (let k = 0; k < 8; k++) g.m(18, 22 + k * 8.4).l(84, 22 + k * 8.4); R.line(g, '#5f8b95', 1, { a: 0.6, clip: b });
  R.line(P().m(26, 10).l(26, 88), RED, 1.2, { a: 0.6, clip: b });
  if (v === 1) { R.line(P().m(38, 62).l(38, 40).l(52, 30).l(66, 40).l(66, 62).z().m(46, 62).l(46, 50).l(56, 50).l(56, 62), INKY, 2.6, { u: true }); } else lines(R, 32, 26, 44, v ? 7 : 6, 8.4, '#2c3f58', 0.8);
  if (v === 2) R.line(P().ell(54, 60, 22, 9), RED, 2.6, { u: true });
  R.tube(P().m(60, 20).l(60, 5).c(60, -1, 70, -1, 70, 5).l(70, 22).c(70, 26, 64, 26, 64, 22).l(64, 8), C.steelL, 2.4);
});
form('red', 2, (R, o, v) => {                          // coloured envelope, the letter looking out
  const c = T(o, RED); R.part(P(v ? 0.05 : -0.05, 48, 30).rect(17, 6, 62, 50), C.paper, { d: 3 }); lines(R, 24, 14, 46, 3, 7, INKY, 0.6, v ? 0.05 : -0.05);
  const b = R.part(P().rr(7, 30, 82, 56, 3), c, { d: 6 }); R.part(poly([7, 31, 48, 62, 89, 31, 89, 86, 7, 86], [2, 4, 2, 3, 3]), shade(c, 0.1), { d: 3, ao: 0.4 });
  R.line(P().m(8, 85).l(38, 56).m(88, 85).l(58, 56), OUTLINE, 1.1, { a: 0.4, clip: b }); if (v) R.fill(P().rect(56, 72, 26, 6), '#e9dfc6', { a: 0.9 }); else R.part(P().circ(48, 62, 6), C.gold, { d: 1.6 });
});
form('bottle', 2, (R, o, v) => {                       // came over the sea
  const c = T(o, '#7fa394'), q = () => P(v ? 0.5 : -0.5, 48, 50);
  R.part(q().rr(33, 36, 30, 46, 6), C.paper, { d: 3, out: false }); const s = q(); for (let k = 0; k < 4; k++) s.rect(38, 43 + k * 8, 20, 3); R.fill(s, INKY, { a: 0.7 }); R.fill(q().rect(33, 56, 30, 5), RED);
  const b = R.part(q().m(40, 8).l(56, 8).l(56, 22).c(56, 30, 70, 30, 70, 42).l(70, 86).c(70, 92, 66, 94, 60, 94).l(36, 94).c(30, 94, 26, 92, 26, 86).l(26, 42).c(26, 30, 40, 30, 40, 22).z(), c, { alpha: 0.5, d: 6, hl: 1 });
  R.part(q().rr(41, -1, 14, 13, 2), '#a87a4c', { d: 3 }); glint(R, q().rr(31, 42, 4, 34, 2), 0.6, b);
});
form('seal', 2, (R, o, v) => {                         // folded sheet with wax and a ribbon
  const c = T(o, '#cfd3c2'), w = T2(o, WAX), b = R.part(P().rr(6, 18, 84, 62, 2), c, { d: 5 });
  R.part(v ? poly([6, 18, 90, 18, 90, 50, 6, 50], 2) : poly([6, 18, 90, 18, 48, 58], 2), shade(c, 0.14), { d: 3, ao: 0.5 });
  if (v) R.fill(P().rect(42, 18, 12, 62), shade(w, 0.1), { clip: b }); const s = []; for (let k = 0; k < 10; k++) { const r = 15 + (k % 2) * 2.4; s.push(48 + Math.cos(k * TAU / 10) * r, 51 + Math.sin(k * TAU / 10) * r); }
  R.part(P().sm(s), w, { d: 4, hw: 1 }); R.line(P().circ(48, 51, 10), shade(w, -0.3), 1.4, { a: 0.8 }); mark(R, o.mark || (v ? 'star' : 'anchor'), 48, 51, 7, shade(w, 0.45));
});
form('roll', 2, (R, o, v) => {                         // scroll with a cord
  const c = T(o, '#c2ab7a'), e = T2(o, '#8c3b32'), q = () => P(v ? 0.36 : -0.36, 48, 48);
  const b = R.part(q().rect(14, 30, 68, 42), shade(c, 0.2), { d: 3 }); const s = q(); for (let k = 0; k < 3; k++) s.rect(22, 50 + k * 7, k === 2 ? 30 : 50, 3); R.fill(s, INKY, { a: 0.6, clip: b });
  R.part(q().rr(8, 20, 80, 21, 10), c, { d: 7 }); R.part(q().ell(85, 30.5, 5, 10.5), shade(c, -0.35), { d: 2 }); R.line(q().ell(85, 30.5, 2.2, 5), OUTLINE, 1.2, { a: 0.7 });
  R.part(q().rect(40, 19, 10, 23), e, { d: 2, out: false }); R.tube(q().m(45, 42).c(38, 54, 52, 58, 44, 72), e, 4);
});
form('knife', 2, (R, o, v) => {                        // pinned to a door with a small knife
  const c = T(o, '#c4b48f'), b = R.part(P(v ? 0.1 : -0.08, 48, 60).poly([16, 30, 80, 27, 83, 90, 50, 86, 18, 92]), c, { d: 4 });
  lines(R, 27, 54, 42, 4, 8, INKY, 0.65, v ? 0.1 : -0.08); R.fill(P(v ? 0.1 : -0.08, 48, 60).rect(24, 40, 46, 7), RED, { clip: b });
  const q = () => P(v ? -0.5 : 0.55, 48, 42); R.part(q().poly([44, 24, 52, 24, 52, 40, 48, 50, 44, 40]), C.steelL, { d: 2 }); R.part(q().rr(37, 19, 22, 6, 2), C.brass, { d: 2 }); R.part(q().rr(43, -8, 10, 28, 3), '#5a3a26', { d: 4 });
  R.fill(q().circ(48, -2, 1.6).circ(48, 6, 1.6), C.brass);
});
