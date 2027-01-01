// 霧が晴れる日 — drawings: 霧札と宝の地図. 24 woodcut cards (the border tells the level I–IV) and the ten things a treasure chart is drawn on.
import { P, C, OUTLINE, shade, mark, glint, word } from './iconkit.js';
import { plate, box, dot, slit, ribs } from './tidepaint.js';

const LV = ['一', '二', '三', '四'];
/** A card: a = ground, b = ink of the picture. pic(R, b, a) paints around (37, 40), about 24 units each way. */
function card(id, pic) {
  plate('sl_' + id, 74, 4, (R, a, b, k) => {
    const rim = k === 3 ? C.gold : k === 2 ? C.steelL : shade(a, -.42);
    box(R, 6, 4, 64, 93, shade(a, -.34), 5, 4);
    const sh = box(R, 3, 2, 64, 93, k > 1 ? rim : a, 5, 4);
    if (k > 1) R.fill(P().rr(7, 6, 56, 85, 3), a, { clip: sh });
    R.line(P().rr(k > 1 ? 9.5 : 7, k > 1 ? 8.5 : 6, k > 1 ? 51 : 56, k > 1 ? 80 : 85, 3), k > 1 ? rim : shade(a, -.5), k ? 1.7 : 1.1, { a: .85 });
    if (k === 1) R.line(P().rr(10, 9, 50, 79, 2), shade(a, -.5), .9, { a: .7 });
    if (k === 3) for (const [x, y] of [[11, 10], [59, 10], [11, 87], [59, 87]]) R.fill(P().circ(x, y, 3.2), rim);
    pic(R, b, a);
    R.fill(P().rr(20, 71, 30, 15, 2), b);
    word(R, LV[k], 35, 78.5, 13, k === 3 ? C.goldL : a, { w: 24 });
  });
}
const X = 35, Y = 40;

card('wall', (R, b, a) => {
  R.fill(P().circ(X, 30, 6).m(25, 62).c(25, 42, 45, 42, 45, 62).z(), b, { a: .5 });
  for (const [x, y, w] of [[13, 24, 30], [22, 36, 36], [12, 48, 34], [24, 59, 34]]) R.fill(P().rr(x, y, w, 6.4, 3.2), b);
  for (const [x, y, w] of [[46, 25, 10], [12, 37, 7], [50, 49, 7]]) R.fill(P().rr(x, y, w, 4.4, 2.2), b, { a: .75 });
});
card('dusk', (R, b, a) => {
  R.fill(P().rr(11, 13, 48, 54, 2), b);
  mark(R, 'moon', 31, 31, 14, C.goldL); mark(R, 'star4', 48, 22, 5, C.bone); mark(R, 'star4', 46, 41, 3.4, C.bone);
  R.fill(P().poly([11, 67, 11, 55, 21, 47, 31, 55, 31, 59, 43, 59, 43, 52, 52, 52, 52, 60, 59, 60, 59, 67]), a);
  R.fill(P().rect(18, 57, 5, 5), C.goldL);
});
card('rain', (R, b) => {
  const r = P(); for (const [x, y, l] of [[20, 13, 18], [32, 16, 24], [44, 12, 16], [56, 18, 20], [16, 36, 14], [28, 44, 12], [41, 36, 16], [52, 44, 12]]) r.m(x, y).l(x - l * .32, y + l);
  R.line(r, b, 3.4);
  for (const [x, y, w] of [[24, 63, 11], [47, 61, 9]]) R.line(P().ell(x, y, w, 3), b, 1.9);
});
card('calm', (R, b) => {
  R.fill(P().m(18, 40).e(35, 40, 17, 17, Math.PI, 0).z(), C.flare);
  for (const [x, y, w] of [[11, 42, 48], [16, 49, 38], [22, 55.5, 26], [28, 62, 14]]) R.fill(P().rr(x, y, w, 3.6, 1.8), b);
  R.line(P().m(35, 19).l(35, 13).m(18, 25).l(14, 20).m(52, 25).l(56, 20), C.flare, 2.6);
});
card('twin', (R, b, a) => {
  const man = (x, y, s) => P().circ(x, y, 9 * s).m(x - 16 * s, y + 29 * s).c(x - 16 * s, y + 8 * s, x + 16 * s, y + 8 * s, x + 16 * s, y + 29 * s).z();
  R.fill(man(45, 27, 1), b, { a: .45 });
  R.fill(man(28, 33, 1.06), b);
  R.fill(P().rr(22, 30.5, 12, 3.4, 1.4), C.flare); R.fill(P().rr(41, 25, 11, 2.8, 1.2), C.flare, { a: .8 });
});
card('latch', (R, b, a) => {
  R.fill(P().rect(13, 14, 21, 52).rect(36, 14, 21, 52), b);
  for (const x of [17, 40]) ribs(R, x, 18, 3, 6.5, 44, a, 0, .55);
  R.part(P().poly([9, 34, 36, 32, 32, 38, 38, 42, 9, 44]), C.rust, { d: 2 }); R.part(P().poly([42, 30, 61, 26, 61, 36, 44, 42, 46, 36]), C.rust, { d: 2 });
  for (const [x, y] of [[15, 39], [55, 33]]) R.fill(P().circ(x, y, 2), C.brass);
});
card('ebb', (R, b) => {
  R.fill(P().m(11, 64).c(13, 28, 34, 10, 54, 22).c(60, 26, 59, 35, 51, 36).c(52, 30, 46, 27, 40, 31).c(32, 37, 36, 52, 59, 54).l(59, 64).z(), b);
  R.line(P().m(17, 60).c(20, 42, 27, 31, 38, 25), C.bone, 2.4);
  for (const [x, y, r] of [[49, 15, 2.6], [57, 17, 2], [60, 42, 2.4]]) R.fill(P().circ(x, y, r), b);
});
card('slack', (R, b, a) => {
  R.fill(P().circ(X, Y, 25), b); R.fill(P().circ(X, Y, 20.5), C.bone);
  const t = P(); for (let i = 0; i < 12; i++) { const c = Math.cos(i * Math.PI / 6), s = Math.sin(i * Math.PI / 6), q = i % 3 ? 17.4 : 15; t.m(X + c * q, Y + s * q).l(X + c * 19.4, Y + s * 19.4); }
  R.line(t, b, 1.9); R.line(P().m(X, Y).l(X + 9, Y - 8), C.flare, 3.6); R.fill(P().circ(X, Y, 3.2), b);
});
card('crows', (R, b) => {
  const crow = (x, y, s, f) => P().m(x - 13 * s * f, y - 7 * s).c(x - 6 * s * f, y - 13 * s, x - 2 * s * f, y - 5 * s, x, y - 2 * s).c(x + 3 * s * f, y - 11 * s, x + 11 * s * f, y - 12 * s, x + 14 * s * f, y - 4 * s).c(x + 7 * s * f, y - 5 * s, x + 5 * s * f, y + 3 * s, x + 2 * s * f, y + 6 * s).l(x - 5 * s * f, y + 9 * s).l(x - 2 * s * f, y + 3 * s).c(x - 5 * s * f, y, x - 8 * s * f, y - 4 * s, x - 13 * s * f, y - 7 * s).z();
  for (const q of [[27, 28, 1.05, 1], [47, 41, .9, -1], [24, 54, .86, 1], [50, 21, .6, -1], [45, 61, .55, 1]]) R.fill(crow(...q), b);
});
card('lee', (R, b) => {
  R.line(P().m(10, 27).l(40, 27).c(53, 27, 52, 12, 41, 14).c(36, 15, 36, 20, 40, 20.5), b, 3);
  R.line(P().m(10, 38).l(49, 38).c(62, 38, 61, 53, 50, 52).c(45, 51, 45, 46, 49, 45.5), b, 3);
  R.line(P().m(10, 49).l(32, 49).c(43, 49, 42, 63, 32, 62).c(28, 61, 28, 57, 31, 56.5), b, 3);
});
card('iron', (R, b, a) => {
  R.part(P().m(18, 15).l(27, 13).q(35, 21, 43, 13).l(52, 15).c(52, 30, 56, 32, 54, 48).c(50, 60, 42, 65, 35, 67).c(28, 65, 20, 60, 16, 48).c(14, 32, 18, 30, 18, 15).z(), C.steel, { d: 4 });
  R.line(P().m(35, 21).l(35, 65).m(17, 44).q(35, 52, 53, 44), b, 2.6);
  for (const [x, y] of [[23, 22], [47, 22], [22, 51], [48, 51]]) R.fill(P().circ(x, y, 2.3), b);
});
card('bare', (R, b) => {
  R.fill(P().m(28, 34).c(38, 27, 49, 34, 47, 45).c(45, 54, 44, 66, 35, 66).c(26, 66, 29, 55, 27, 48).c(26, 42, 24, 38, 28, 34).z(), b);
  for (const [x, y, r] of [[25, 24, 5.4], [34.5, 19.5, 4.2], [42.5, 20.5, 3.7], [49, 24.5, 3.3], [53.5, 30.5, 2.9]]) R.fill(P().circ(x, y, r), b);
});
card('sack', (R, b, a) => {
  R.part(P().m(29, 23).c(10, 36, 11, 60, 20, 64).l(33, 60).l(37, 66).l(42, 60).l(51, 64).c(59, 58, 60, 36, 41, 23).z(), b, { d: 4 });
  R.fill(P().poly([26, 13, 44, 13, 41, 22, 29, 22]), b); R.line(P().m(26, 23).l(44, 23), C.flare, 3);
  R.fill(P().circ(37, 69, 1.8), C.goldL); for (const [x, y] of [[31, 44], [40, 40], [37, 51]]) R.line(P().m(x - 4, y).l(x + 4, y), a, 1.8);
});
card('hands', (R, b) => {
  const f = P(); for (const [x0, y0, x1, y1] of [[25, 46, 18, 26], [31, 42, 28, 17], [38, 42, 39, 15], [44, 44, 50, 20], [46, 53, 59, 38]]) f.m(x0, y0).l(x1, y1);
  R.line(f, b, 7.2); R.fill(P().m(21, 43).c(28, 37, 44, 37, 49, 46).c(50, 58, 43, 66, 35, 67).c(26, 66, 20, 56, 21, 43).z(), b);
  R.line(P().circ(35, 52, 7), C.goldL, 2); R.fill(P().circ(35, 52, 2.6), C.goldL);
});
card('smith', (R, b, a) => {
  R.part(P().rr(14, 34, 30, 32, 4), C.brass, { d: 4 }); R.line(P().m(20, 34).l(20, 26).c(20, 13, 38, 13, 38, 26).l(38, 34), b, 5);
  R.fill(P().circ(29, 47, 5).poly([26.4, 48, 31.6, 48, 33.5, 60, 24.5, 60]), b);
  R.line(P().m(47, 62).l(56, 31), C.wood, 4.4); R.part(P().rp([47, 20, 62, 24, 60, 33, 45, 29], 1.5), C.steelD, { d: 2 });
});
card('hush', (R, b, a) => {
  R.fill(P().m(11, 41).c(20, 26, 29, 27, 35, 32).c(41, 27, 50, 26, 59, 41).c(50, 57, 20, 57, 11, 41).z(), C.medred);
  R.line(P().m(11, 41).c(22, 38, 30, 43, 35, 41).c(40, 43, 48, 38, 59, 41), b, 2.8);
  const s = P(); for (const x of [18, 26.5, 35, 43.5, 52]) s.m(x - 2, 30).l(x + 2, 53); R.line(s, b, 2.6);
});
card('fire', (R, b) => {
  mark(R, 'flame', 35, 29, 17, C.flare); mark(R, 'flame', 35, 35, 9, C.goldL);
  R.fill(P().poly([20, 44, 50, 44, 45, 52, 25, 52]), b); R.line(P().m(27, 51).l(20, 67).m(43, 51).l(50, 67).m(24, 60).l(46, 60), b, 3.2);
});
card('mute', (R, b, a) => {
  R.part(P().m(35, 14).c(47, 16, 46, 32, 48, 42).l(54, 50).l(16, 50).l(22, 42).c(24, 32, 23, 16, 35, 14).z(), b, { d: 4 });
  R.fill(P().rr(27, 50, 16, 10, 4), C.bone); R.line(P().m(28, 53).l(42, 57).m(28, 57).l(42, 53), b, 1.4); R.line(P().m(13, 65).l(57, 65), b, 2.6);
  R.line(P().m(20, 44).l(50, 44), a, 1.8);
});
card('flare', (R, b) => {
  R.fill(P().m(16, 32).c(18, 8, 52, 8, 54, 32).q(48, 27, 41, 32).q(35, 27, 29, 32).q(22, 27, 16, 32).z(), b);
  R.line(P().m(17, 32).l(30, 50).m(29, 32).l(33, 50).m(41, 32).l(37, 50).m(53, 32).l(40, 50), b, 1.4);
  R.part(P().rr(26, 49, 18, 14, 2), C.flare, { d: 3 }); R.line(P().m(35, 49).l(35, 63), b, 1.8); R.glow(35, 57, 20, C.flare, .55);
});
card('ember', (R, b, a) => {
  R.fill(P().m(10, 64).c(18, 40, 27, 34, 36, 35).c(47, 36, 53, 46, 60, 64).z(), b);
  R.glow(35, 51, 17, C.flare, .8); for (const [x, y, r] of [[35, 52, 5], [26, 57, 2.6], [44, 56, 3]]) R.fill(P().circ(x, y, r), x === 35 ? C.goldL : C.flare);
  R.line(P().m(33, 31).c(28, 26, 38, 22, 33, 15).m(41, 31).c(37, 27, 45, 23, 41, 18), b, 2.2, { a: .7 });
});
card('worm', (R, b) => {
  R.line(P().m(13, 52).c(14, 66, 27, 66, 29, 55).c(31, 45, 43, 46, 44, 55).c(46, 66, 58, 64, 57, 51).c(56, 40, 46, 38, 38, 34), b, 6.4);
  R.fill(P().circ(30, 26, 11.5), b); R.line(P().m(23, 17).l(18, 11).m(37, 17).l(42, 11), b, 2.6);
  for (const x of [26, 34.5]) { R.fill(P().circ(x, 25, 3.3), C.bone); R.fill(P().circ(x + .7, 25.4, 1.5), OUTLINE); }
  R.line(P().m(25, 31.5).q(30, 35, 35, 31.5), C.flare, 2);
});
card('frost', (R, b) => {
  const s = P(); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3 - Math.PI / 2, c = Math.cos(t), n = Math.sin(t); s.m(X, Y).l(X + c * 25, Y + n * 25);
    for (const u of [-.55, .55]) s.m(X + c * 14, Y + n * 14).l(X + c * 14 + Math.cos(t + u) * 9, Y + n * 14 + Math.sin(t + u) * 9); }
  R.line(s, b, 3.4); R.fill(P().circ(X, Y, 4.6), C.bone);
});
card('fort', (R, b, a) => {
  R.part(P().poly([14, 66, 14, 24, 21, 24, 21, 29, 27, 29, 27, 24, 43, 24, 43, 29, 49, 29, 49, 24, 56, 24, 56, 66]), b, { d: 4 });
  R.fill(P().m(28, 66).l(28, 53).e(35, 53, 7, 7, Math.PI, 0).l(42, 66).z(), a);
  R.line(P().m(14, 36).l(56, 36).m(14, 46).l(27, 46).m(43, 46).l(56, 46), a, 1.5, { a: .7 }); R.line(P().m(35, 24).l(35, 10), b, 2); R.fill(P().poly([36, 10, 49, 14, 36, 19]), C.flare);
});
card('clay', (R, b) => {
  R.fill(P().m(10, 66).l(10, 53).c(20, 46, 29, 55, 39, 50).c(48, 46, 54, 50, 60, 54).l(60, 66).z(), C.rust);
  R.line(P().m(49, 15).l(31, 41), C.wood, 4.2); R.line(P().m(44, 11).l(54, 18), b, 4);
  R.part(P().m(36, 37).l(27, 31).c(17, 41, 18, 50, 21, 55).c(28, 55, 35, 48, 36, 37).z(), C.steel, { d: 3 });
  for (const [x, y, r] of [[44, 60, 2.4], [51, 57, 1.7], [30, 61, 1.9]]) R.fill(P().circ(x, y, r), b);
});

// ------------------------------------------------------------------------------------------------
// What a chart is drawn on. a = the material, b = the colour of its worth, m = the stamp of the map (港 潮 黒 鴎 環), k = which coast is drawn
const COAST = [
  (x, y, s) => P().m(x - 24 * s, y - 9 * s).c(x - 12 * s, y - 20 * s, x - 7 * s, y + 3 * s, x + 4 * s, y - 6 * s).c(x + 13 * s, y - 13 * s, x + 16 * s, y - 2 * s, x + 25 * s, y - 8 * s),
  (x, y, s) => P().m(x - 24 * s, y + 7 * s).c(x - 17 * s, y - 10 * s, x - 5 * s, y - 2 * s, x - 2 * s, y - 14 * s).c(x + 7 * s, y - 20 * s, x + 11 * s, y - 2 * s, x + 24 * s, y - 2 * s),
  (x, y, s) => P().m(x - 20 * s, y - 14 * s).c(x - 24 * s, y + 4 * s, x - 7 * s, y + 9 * s, x + 3 * s, y + 3 * s).c(x + 14 * s, y - 2 * s, x + 11 * s, y - 15 * s, x + 23 * s, y - 15 * s),
];
/** The drawing itself: a coast, steps, and a cross of ink. */
function ink(R, x, y, s, k, col = C.ink) {
  R.line(COAST[k % 3](x, y, s), col, 1.9, { a: .85 });
  const [cx, cy] = [[13, 9], [9, 10], [-9, -5]][k % 3].map((v) => v * s);
  const t = P(); for (let i = 1; i < 5; i++) t.m(x + cx * 2.1 - cx * i * .42 - (k % 3 === 2 ? 0 : 14 * s) + i * 2.6 * s, y + 15 * s - i * 1.5 * s).l(x + cx * 2.1 - cx * i * .42 - (k % 3 === 2 ? 0 : 14 * s) + i * 2.6 * s + 2.6 * s, y + 14.4 * s - i * 1.5 * s);
  R.line(t, col, 1.7, { a: .8 });
  const q = 5.2 * s; R.line(P().m(x + cx - q, y + cy - q).l(x + cx + q, y + cy + q).m(x + cx + q, y + cy - q).l(x + cx - q, y + cy + q), col, 3.1 * Math.sqrt(s));
}
const stamp = (R, m, x, y, r, b) => { R.fill(P().rr(x - r, y - r, r * 2, r * 2, 2), b); mark(R, m, x, y, r * .92, C.bone); };

plate('ch_fold', 104, 3, (R, a, b, k, m) => {   // folded in four and opened again
  R.part(P().poly([8, 20, 34, 12, 60, 20, 96, 11, 96, 82, 60, 92, 34, 83, 8, 92]), a, { d: 4 });
  R.fill(P().poly([34, 12, 60, 20, 60, 92, 34, 83]), shade(a, -.16)); R.line(P().m(8, 56).l(34, 48).l(60, 56).l(96, 47), shade(a, -.4), 1.3, { a: .7 });
  ink(R, 52, 46, 1.35, k); stamp(R, m, 84, 75, 8, b);
});
plate('ch_roll', 112, 3, (R, a, b, k, m) => {   // a scroll, half open
  R.part(P().rect(18, 24, 76, 54), a, { d: 3 }); ink(R, 52, 46, 1.25, k);
  for (const x of [15, 97]) { R.tube(P().m(x, 16).l(x, 87), shade(a, -.1), 14); for (const y of [12, 91]) dot(R, x, y, 5.4, C.wood); }
  stamp(R, m, 78, 66, 7.4, b);
});
plate('ch_bottle', 66, 3, (R, a, b, k, m) => {  // a message in a bottle
  R.part(P().m(25, 8).l(41, 8).l(41, 27).c(43, 36, 56, 37, 56, 51).l(56, 86).q(56, 95, 47, 95).l(19, 95).q(10, 95, 10, 86).l(10, 51).c(10, 37, 23, 36, 25, 27).z(), a, { d: 6 });
  R.part(P().rr(26, 2, 14, 12, 2), C.wood, { d: 3 });
  const sh = R.part(P().rp([18, 46, 46, 41, 50, 84, 21, 89], 2), C.paper, { d: 2 }); R.fill(P().rect(10, 48, 50, 4), shade(C.paper, -.25), { clip: sh, a: .6 });
  ink(R, 33, 66, .62, k); stamp(R, m, 42, 80, 5.6, b); glint(R, P().rr(14, 48, 4, 36, 2), .6); glint(R, P().rr(28, 15, 2.6, 14, 1), .5);
});
plate('ch_towel', 104, 3, (R, a, b, k, m) => {  // a wash cloth with a dyed hem
  R.part(P().m(8, 16).c(30, 10, 60, 22, 96, 13).c(92, 40, 99, 62, 95, 88).c(70, 82, 38, 95, 9, 87).c(13, 62, 5, 40, 8, 16).z(), a, { d: 5 });
  for (const y of [23, 29]) R.line(P().m(10, y).c(32, y - 6, 60, y + 6, 95, y - 3), b, 2.8); ink(R, 50, 54, 1.25, k);
  const f = P(); for (let x = 14; x < 94; x += 9) f.m(x, 86).l(x - 1, 95); R.line(f, shade(a, -.3), 1.8); stamp(R, m, 82, 73, 7.6, b);
});
plate('ch_wrap', 98, 3, (R, a, b, k, m) => {    // wrapping paper, crumpled, with a shop's stripes
  const sh = R.part(P().poly([9, 22, 24, 9, 45, 15, 66, 7, 90, 18, 86, 43, 93, 66, 84, 90, 58, 84, 37, 94, 12, 84, 16, 58, 6, 42]), a, { d: 4 });
  for (let i = 0; i < 5; i++) R.fill(P().poly([2 + i * 22, 0, 10 + i * 22, 0, -12 + i * 22, 100, -20 + i * 22, 100]), b, { clip: sh, a: .3 });
  R.line(P().m(24, 9).l(40, 40).l(16, 58).m(40, 40).l(66, 34).l(86, 43).m(66, 34).l(58, 84), shade(a, -.38), 1.2, { a: .6 }); ink(R, 48, 48, 1.25, k); stamp(R, m, 76, 76, 7.6, b);
});
plate('ch_note', 82, 3, (R, a, b, k, m) => {    // a page torn from a ruled book
  R.part(P().m(10, 6).l(74, 6).l(74, 78).l(66, 84).l(58, 79).l(49, 88).l(40, 82).l(30, 93).l(21, 86).l(10, 92).z(), a, { d: 4 });
  const l = P(); for (let y = 20; y < 76; y += 9) l.m(20, y).l(72, y); R.line(l, C.blue, 1, { a: .5 }); R.line(P().m(22, 7).l(22, 84), C.medred, 1.4, { a: .6 });
  for (const y of [18, 36, 54, 72]) R.fill(P().circ(15, y, 2.3), OUTLINE, { a: .8 }); ink(R, 47, 42, 1.08, k); stamp(R, m, 62, 67, 7.4, b);
});
plate('ch_plank', 88, 3, (R, a, b, k, m) => {   // cut into a wooden tag
  R.part(P().rp([20, 6, 68, 6, 80, 22, 80, 94, 8, 94, 8, 22], 3), a, { d: 7 });
  const g = P(); for (const [x, w] of [[17, 3], [30, -3], [58, 3], [71, -2]]) g.m(x, 26).c(x + w, 45, x - w, 68, x + w, 91); R.line(g, shade(a, -.4), 1.4, { a: .6 });
  dot(R, 44, 17, 5, OUTLINE, 1); R.line(P().m(44, 17).c(30, 4, 56, -4, 52, 10), b, 3); ink(R, 43, 52, 1.16, k, shade(a, -.72)); stamp(R, m, 66, 80, 7.6, b);
});
plate('ch_blue', 106, 3, (R, a, b, k, m) => {   // a blueprint
  box(R, 8, 10, 90, 78, a, 2, 4); const g = P(); for (let x = 20; x < 98; x += 13) g.m(x, 12).l(x, 86); for (let y = 22; y < 88; y += 13) g.m(10, y).l(96, y); R.line(g, C.bone, .7, { a: .35 });
  R.line(P().rect(13, 15, 80, 68), C.bone, 1.4, { a: .8 }); ink(R, 49, 45, 1.35, k, C.bone); box(R, 70, 66, 23, 17, C.bone, 1, 1); stamp(R, m, 81.5, 74.5, 7, b);
});
plate('ch_sea', 100, 3, (R, a, b, k, m) => {    // a corner cut out of a sea chart: depth lines, a rose
  R.part(P().m(8, 8).l(92, 8).l(92, 60).c(78, 62, 72, 76, 74, 92).l(8, 92).z(), a, { d: 4 });
  for (const q of [0, 1, 2]) R.line(P().m(92, 22 + q * 11).c(66 - q * 6, 24 + q * 12, 58 - q * 8, 50 + q * 12, 30 - q * 8, 92), C.teal, 1.3, { a: .7 });
  ink(R, 40, 40, 1.2, k); mark(R, 'star4', 80, 22, 9, C.ink); stamp(R, m, 20, 79, 7.6, b);
});
plate('ch_sail', 104, 3, (R, a, b, k, m) => {   // sailcloth: stitched hem, eyelets, a patch
  R.part(P().m(10, 12).q(52, 20, 94, 12).q(88, 50, 94, 90).q(52, 82, 10, 90).q(17, 50, 10, 12).z(), a, { d: 6 });
  const s = P(); for (let x = 20; x < 88; x += 8) s.m(x, 21).l(x + 4, 21.5).m(x, 80.5).l(x + 4, 80); R.line(s, C.bone, 1.9);
  for (const [x, y] of [[17, 19], [87, 19], [17, 83], [87, 83]]) { dot(R, x, y, 4, C.brass, 1); R.fill(P().circ(x, y, 1.7), OUTLINE); } ink(R, 50, 48, 1.3, k); stamp(R, m, 76, 69, 7.6, b);
});
