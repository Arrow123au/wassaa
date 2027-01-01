// 霧が晴れる日 — drawings: お守り. Small things on a string, one cell each. a, b: the two colours, k: the cut (0, 1), m: an emblem where there is room for one.
import { P, C, OUTLINE, shade, glint, mark } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens } from './tidepaint.js';

const panel = (R, v, c, r = 3, d = 3) => R.part(P().rp(v, r), c, { d });
const blob = (R, v, c, d = 4) => R.part(P().sm(v), c, { d });
const ell = (R, x, y, rx, ry, c, d = 3) => R.part(P().ell(x, y, rx, ry), c, { d });
const ink = (R, x, y, r, c = C.ink) => R.fill(P().circ(x, y, r), c, { a: 0.9 });
const thin = (R, path, c = OUTLINE, w = 2, a = 0.75) => R.line(path, c, w, { a });
const shine = (R, x, y, rx, ry, a = 0.5) => glint(R, P().ell(x, y, rx, ry, false, -0.5), a);
/** The string it hangs on: an eye at the top and two ends, down to y. */
const string = (R, c, y = 24, w = 4.5) => { R.tube(P().m(50, y).q(30, 2, 50, 4).q(70, 2, 50, y), c, w); };
const knob = (R, x, y, c, r = 6) => dot(R, x, y, r, c, 2);

// ------------------------------------------------------------------ plates and tablets
plate('dc_tag', 100, 2, (R, a, b, k, m) => {
  string(R, b, 26); if (k) panel(R, [26, 24, 74, 24, 84, 40, 84, 88, 16, 88, 16, 40], a, 6, 5); else dot(R, 50, 58, 36, a, 6);
  ink(R, 50, 31, 5); R.fill(P().circ(50, 62, 20), shade(a, -0.22)); mark(R, m, 50, 62, 16, shade(a, 0.42));
});
plate('dc_plate', 100, 2, (R, a, b, k, m) => {
  string(R, b, 22); R.part(P(-0.22, 50, 58).rr(24, 18, 52, 78, 24), a, { d: 5 }); ink(R, 43, 30, 5);
  if (k) { R.part(P(0.3, 56, 60).rr(36, 24, 46, 68, 22), shade(a, 0.14), { d: 4 }); mark(R, m, 58, 62, 14, OUTLINE); } else for (const y of [46, 58, 70]) thin(R, P().m(36, y - 2).l(66, y + 5), OUTLINE, 3, 0.6);
});
plate('dc_board', 100, 2, (R, a, b, k, m) => {
  string(R, b, 24); panel(R, k ? [22, 30, 50, 14, 78, 30, 78, 92, 22, 92] : [30, 16, 70, 16, 76, 94, 24, 94], a, 3, 5); ribs(R, k ? 32 : 36, 34, 3, 14, 54, shade(a, -0.4), 1, 0.45);
  ink(R, 50, 29, 4.5); mark(R, m, 50, 62, 18, shade(a, -0.6));
});
plate('dc_letter', 100, 2, (R, a, b, k, m) => {
  string(R, b, 30);
  if (k) { panel(R, [18, 34, 82, 34, 82, 86, 18, 86], a, 4, 4); thin(R, P().m(18, 36).l(50, 64).l(82, 36), OUTLINE, 2.4, 0.65); dot(R, 50, 64, 11, b, 3); mark(R, m, 50, 64, 7, C.bone); }
  else { panel(R, [36, 22, 64, 22, 70, 92, 30, 92], a, 3, 4); panel(R, [26, 46, 74, 40, 76, 56, 28, 62], shade(a, -0.1), 2, 3); dot(R, 50, 51, 7, b, 2); thin(R, P().m(40, 74).l(60, 74).m(40, 82).l(58, 82), OUTLINE, 2, 0.45); }
});
// ------------------------------------------------------------------ beads, glass and sound
plate('dc_beads', 100, 2, (R, a, b, k) => {
  const n = k ? 8 : 11, r = k ? 11 : 8.5; for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + 0.3; dot(R, 50 + Math.cos(t) * 33, 47 + Math.sin(t) * 31, r, i % (k ? 2 : 4) ? a : b, 3); }
  dot(R, 50, 82, k ? 13 : 11, b, 4); R.tube(P().m(50, 90).l(50, 98), C.khaki, 4);
});
plate('dc_bead', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 32, 5); dot(R, 50, 60, 33, a, 8); if (k) for (const [x, y] of [[36, 50], [60, 44], [68, 66], [46, 74]]) { dot(R, x, y, 7.5, b, 2); ink(R, x, y, 3); } else { R.fill(P().ell(50, 60, 32, 12), b, { a: 0.9 }); R.fill(P().ell(50, 59, 32, 5), shade(b, 0.35), { a: 0.9 }); }
  ell(R, 50, 30, 10, 4.5, C.brass, 2); shine(R, 38, 44, 10, 5, 0.65);
});
plate('dc_bell', 100, 2, (R, a, b, k) => {
  string(R, b, 26, 5);
  for (const [x, y, r] of k ? [[32, 64, 25], [68, 64, 25]] : [[50, 60, 34]]) { dot(R, x, y, r, a, 7); R.part(P().rr(x - r, y - 4, r * 2, 8, 3), shade(a, 0.18), { d: 2 }); slit(R, x - 2.5, y + r * 0.35, 5, r * 0.5); ink(R, x - 2, y + r * 0.34, r * 0.14); shine(R, x - r * 0.4, y - r * 0.5, r * 0.26, r * 0.13, 0.6); }
  knob(R, 50, 27, b, 7);
});
plate('dc_chime', 100, 2, (R, a, b, k) => {
  string(R, b, 22, 5); R.part(P().m(38, 22).c(40, 50, 26, 62, 18, 78).l(82, 78).c(74, 62, 60, 50, 62, 22).z(), a, { d: 7 }); box(R, 13, 74, 74, 9, shade(a, 0.14), 4, 3); dot(R, 50, 90, 8, C.steelD, 3);
  if (k) for (const y of [38, 62]) thin(R, P().m(y === 38 ? 38 : 28, y).l(y === 38 ? 62 : 72, y), shade(a, -0.5), 3, 0.8); else R.tube(P().m(32, 66).l(44, 52), shade(a, -0.35), 3);
  shine(R, 40, 50, 4, 15, 0.45);
});
plate('dc_wind', 100, 2, (R, a, b, k, m) => {
  string(R, C.khaki, 16, 4); R.part(P().m(20, 50).c(20, 8, 80, 8, 80, 50).q(50, 60, 20, 50).z(), a, { d: 7 }); R.fill(P().ell(50, 50, 29, 6), C.ink, { a: 0.75 });
  if (k) for (const x of [34, 50, 66]) R.fill(P().circ(x, 30 + (x === 50 ? -6 : 4), 5), b, { a: 0.95 }); else mark(R, m, 50, 32, 12, b);
  R.tube(P().m(50, 50).l(50, 66), C.khaki, 3); panel(R, [40, 64, 60, 64, 60, 96, 40, 96], C.paper, 2, 2); thin(R, P().m(50, 70).l(50, 90), b, 4, 0.9); shine(R, 34, 26, 5, 10, 0.6);
});
plate('dc_whistle', 100, 2, (R, a, b, k) => {
  string(R, b, 36, 5); if (k) { box(R, 14, 40, 72, 24, a, 11, 5); slit(R, 30, 40, 9, 13); for (const x of [52, 64, 76]) ink(R, x, 52, 3); } else { dot(R, 64, 62, 26, a, 6); panel(R, [10, 38, 66, 36, 66, 56, 12, 56], a, 3, 4); slit(R, 36, 36, 12, 11); dot(R, 64, 62, 12, shade(a, -0.28), 3); }
  knob(R, 50, 37, b, 5);
});
// ------------------------------------------------------------------ from the shore
plate('dc_shell', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 30, 4); R.part(P().m(50, 92).c(20, 82, 6, 58, 14, 40).q(20, 22, 34, 28).q(50, 14, 66, 28).q(80, 22, 86, 40).c(94, 58, 80, 82, 50, 92).z(), a, { d: 6 });
  for (const x of [20, 34, 50, 66, 80]) thin(R, P().m(50, 88).q((x + 50) / 2, 62, x, 36), k ? b : shade(a, -0.45), k ? 5 : 2.6, k ? 0.85 : 0.7); panel(R, [36, 82, 64, 82, 60, 96, 40, 96], b, 3, 3);
});
plate('dc_conch', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 20, 4);
  if (k) { for (const [y, w] of [[22, 9], [36, 17], [52, 25], [70, 33]]) ell(R, 50, y + 6, w, 11, y % 4 ? a : shade(a, 0.1), 4); ell(R, 56, 80, 15, 10, b, 2); } else { R.part(P().m(88, 56).c(90, 18, 30, 8, 18, 46).c(8, 82, 48, 102, 74, 84).c(60, 84, 54, 76, 60, 64).z(), a, { d: 6 }); R.tube(P().m(62, 62).c(40, 74, 34, 44, 54, 40).c(70, 38, 70, 56, 58, 54), b, 5); }
});
plate('dc_urchin', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 22, 4); dot(R, 50, 58, 36, a, 7);
  for (let i = 0; i < 5; i++) { const t = i * 1.2566 - 1.57; if (k) for (const q of [13, 22, 30]) R.fill(P().circ(50 + Math.cos(t) * q, 58 + Math.sin(t) * q, 2.6), b); else R.fill(P(t + 1.57, 50, 58).ell(50, 41, 5, 13), b, { a: 0.9 }); }
  ink(R, 50, 58, 4);
});
plate('dc_star', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 24, 4); const v = []; for (let i = 0; i < 10; i++) { const t = i * 0.6283 - 1.57, r = i % 2 ? (k ? 13 : 19) : 40; v.push(50 + Math.cos(t) * r, 58 + Math.sin(t) * r); }
  R.part(P().rp(v, k ? 2 : 9), a, { d: 5 }); for (let i = 0; i < 5; i++) { const t = i * 1.2566 - 1.57; if (k) thin(R, P().m(50, 58).l(50 + Math.cos(t) * 32, 58 + Math.sin(t) * 32), b, 3, 0.9); else for (const q of [12, 21, 29]) R.fill(P().circ(50 + Math.cos(t) * q, 58 + Math.sin(t) * q, 2.4), b); }
});
plate('dc_tooth', 100, 2, (R, a, b, k) => {
  string(R, b, 34, 5); if (k) { R.part(P().m(30, 26).c(74, 22, 86, 52, 70, 96).c(66, 66, 50, 54, 30, 50).z(), a, { d: 6 }); box(R, 24, 22, 22, 32, C.brass, 4, 4); } else { R.part(P().m(18, 34).q(50, 22, 82, 34).q(66, 62, 50, 96).q(34, 62, 18, 34).z(), a, { d: 6 }); R.part(P().m(14, 34).q(50, 16, 86, 34).q(50, 48, 14, 34).z(), b, { d: 4 }); }
  shine(R, 42, 56, 3.5, 11, 0.4);
});
plate('dc_stone', 100, 2, (R, a, b, k) => {
  R.tube(P().m(50, 50).q(26, 8, 50, 6).q(74, 8, 50, 50), b, 5); blob(R, k ? [22, 40, 44, 22, 76, 30, 88, 58, 72, 88, 36, 92, 14, 70] : [30, 24, 66, 26, 82, 56, 66, 92, 32, 90, 16, 56], a, 7); R.fill(P().ell(50, 46, 11, 9), C.ink); R.tube(P().m(50, 50).l(50, 34), b, 5);
  if (k) for (const y of [64, 74]) thin(R, P().m(24, y).q(50, y + 9, 80, y - 4), b, 4, 0.7); else shine(R, 34, 66, 5, 10, 0.25);
});
plate('dc_bottle', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 20, 4); box(R, 38, 14, 24, 16, C.coyote, 4, 3); R.part(P().m(40, 28).l(60, 28).c(60, 40, 78, 40, 78, 54).l(78, 88).q(78, 96, 70, 96).l(30, 96).q(22, 96, 22, 88).l(22, 54).c(22, 40, 40, 40, 40, 28).z(), C.glass, { d: 5 });
  R.fill(P().rp([27, k ? 66 : 74, 73, k ? 60 : 74, 73, 91, 27, 91], 4), a); if (k) { R.fill(P().rp([27, 78, 73, 72, 73, 91, 27, 91], 4), b); } else { dot(R, 42, 72, 5, b, 2); dot(R, 58, 76, 4, b, 2); } shine(R, 34, 62, 3.5, 14, 0.7);
});
// ------------------------------------------------------------------ animals
plate('dc_fish', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 34, 4); panel(R, [72, 56, 96, 34, 92, 56, 96, 78], b, 4, 4); R.part(P().m(6, 56).q(40, 18, 80, 56).q(40, 94, 6, 56).z(), a, { d: 6 });
  if (k) for (const x of [40, 52, 64]) thin(R, P().m(x, 40 + (x - 40) * 0.3).q(x + 7, 56, x, 72 - (x - 40) * 0.3), OUTLINE, 2.4, 0.6); else R.fill(P().ell(48, 58, 15, 5), b, { a: 0.9 }); dot(R, 24, 51, 6, C.bone, 2); ink(R, 24, 51, 2.8);
});
plate('dc_bird', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 30, 4);
  if (k) { R.part(P().m(50, 30).q(58, 46, 92, 30).q(84, 66, 58, 68).l(66, 94).l(50, 82).l(34, 94).l(42, 68).q(16, 66, 8, 30).q(42, 46, 50, 30).z(), a, { d: 5 }); dot(R, 50, 32, 9, b, 3); } else { R.part(P().m(14, 42).q(16, 24, 34, 24).q(50, 26, 52, 46).q(70, 44, 94, 58).q(80, 88, 46, 86).q(20, 82, 24, 50).z(), a, { d: 6 }); R.part(P().m(44, 52).q(70, 50, 84, 62).q(62, 76, 46, 68).z(), b, { d: 3 }); panel(R, [16, 36, 2, 44, 17, 47], C.gold, 1, 2); ink(R, 30, 36, 3.2); }
});
plate('dc_cat', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 24, 4); R.part(P().m(20, 20).l(38, 32).q(50, 28, 62, 32).l(80, 20).q(84, 50, 76, 62).q(64, 78, 50, 78).q(36, 78, 24, 62).q(16, 50, 20, 20).z(), a, { d: 6 });
  if (k) { thin(R, P().m(30, 50).q(37, 44, 44, 50).m(56, 50).q(63, 44, 70, 50), OUTLINE, 3.4, 0.95); } else for (const x of [37, 63]) { R.fill(P().ell(x, 49, 6.5, 7.5), C.goldL); R.fill(P().ell(x, 49, 2, 6.5), C.ink); }
  R.fill(P().rp([46, 59, 54, 59, 50, 64], 1), C.ink); box(R, 28, 76, 44, 10, b, 4, 3); dot(R, 50, 88, 8, C.brass, 3);
});
plate('dc_hare', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 20, 4); for (const s of [-1, 1]) { R.part(P(s * (k ? 0.55 : 0.16), 50, 60).ell(50 + s * 12, 30, 8.5, 25), a, { d: 4 }); R.fill(P(s * (k ? 0.55 : 0.16), 50, 60).ell(50 + s * 12, 30, 3.6, 17), b, { a: 0.85 }); }
  ell(R, 50, 68, 28, 25, a, 6); for (const x of [39, 61]) ink(R, x, 64, 3.6); R.fill(P().circ(50, 74, 3.4), b); thin(R, P().m(50, 77).l(50, 84), OUTLINE, 2.2, 0.7);
});
plate('dc_frog', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 30, 4); for (const x of [30, 70]) { dot(R, x, 34, 13, a, 4); dot(R, x, 33, 6.5, C.goldL, 1); ink(R, x, 33, 3); } ell(R, 50, 58, 38, 27, a, 6); R.fill(P().ell(50, 70, 24, 10), b, { a: 0.85 });
  thin(R, P().m(24, 56).q(50, 70, 76, 56), OUTLINE, 3, 0.85); if (k) { dot(R, 50, 88, 9, C.gold, 3); slit(R, 47.5, 85.5, 5, 5); } else for (const x of [24, 76]) ell(R, x, 86, 13, 6, a, 3);
});
plate('dc_turtle', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 20, 4); for (const [x, y] of [[20, 42], [80, 42], [24, 82], [76, 82]]) ell(R, x, y, 11, 8, b, 3); ell(R, 50, 24, 11, 12, b, 3); ell(R, 50, 62, 33, 31, a, 7);
  if (k) for (const q of [11, 21]) thin(R, P().ell(50, 62, q, q * 0.93), shade(a, -0.5), 3, 0.8); else { thin(R, P().rp([38, 48, 62, 48, 70, 62, 62, 76, 38, 76, 30, 62], 1), shade(a, -0.5), 3, 0.8); thin(R, P().m(38, 48).l(30, 38).m(62, 48).l(70, 38).m(70, 62).l(82, 62).m(30, 62).l(18, 62).m(62, 76).l(68, 86).m(38, 76).l(32, 86), shade(a, -0.5), 3, 0.8); }
});
// ------------------------------------------------------------------ little people
plate('dc_tin', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 18, 4); panel(R, k ? [36, 46, 64, 46, 76, 94, 24, 94] : [32, 46, 68, 46, 66, 94, 34, 94], a, 5, 5); dot(R, 50, 36, 14, shade(a, 0.16), 4); if (k) { panel(R, [24, 26, 50, 8, 76, 26, 70, 32, 30, 32], b, 3, 3); R.tube(P().m(80, 42).l(80, 92), C.wood, 4); } else { box(R, 32, 14, 36, 13, b, 4, 3); box(R, 26, 24, 48, 5, b, 2, 2); R.tube(P().m(33, 52).l(20, 72), a, 7); R.tube(P().m(67, 52).l(80, 72), a, 7); }
  for (const x of [45, 55]) ink(R, x, 37, 2.3); for (const y of [58, 68, 78]) R.fill(P().circ(50, y, 2.4), b);
});
plate('dc_doll', 100, 2, (R, a, b, k) => {
  string(R, b, 16, 4); R.part(P().m(40, 44).q(28, 70, 12, 90).q(24, 86, 32, 94).q(42, 86, 50, 94).q(58, 86, 68, 94).q(76, 86, 88, 90).q(72, 70, 60, 44).z(), a, { d: 5 }); dot(R, 50, 30, 20, shade(a, 0.1), 5); R.tube(P().m(36, 47).q(50, 54, 64, 47), b, 6);
  if (k) thin(R, P().m(38, 28).q(42, 23, 46, 28).m(54, 28).q(58, 23, 62, 28), OUTLINE, 3, 0.9); else for (const x of [42, 58]) ink(R, x, 28, 3.2); thin(R, P().m(43, 37).q(50, 42, 57, 37), OUTLINE, 2.6, 0.85);
});
plate('dc_mask', 100, 2, (R, a, b, k) => {
  R.tube(P().m(18, 42).q(50, -18, 82, 42), b, 5); R.part(P().m(18, 30).q(50, 10, 82, 30).q(88, 66, 50, 96).q(12, 66, 18, 30).z(), a, { d: 7 });
  if (k) { for (const s of [-1, 1]) panel(R, [50 + s * 8, 50, 50 + s * 28, 40, 50 + s * 26, 54], C.ink, 2, 1); panel(R, [34, 70, 66, 70, 58, 82, 42, 82], C.ink, 3, 1); for (const s of [-1, 1]) panel(R, [50 + s * 14, 25, 50 + s * 30, 6, 50 + s * 29, 29], b, 2, 3); } else { thin(R, P().m(28, 50).q(36, 40, 44, 50).m(56, 50).q(64, 40, 72, 50), OUTLINE, 4, 0.95); thin(R, P().m(34, 70).q(50, 84, 66, 70), OUTLINE, 4, 0.9); for (const x of [28, 72]) R.fill(P().circ(x, 64, 6), b, { a: 0.8 }); }
});
// ------------------------------------------------------------------ metal
plate('dc_key', 100, 2, (R, a, b, k) => {
  string(R, b, 22, 4); R.tube(P().ell(50, 32, k ? 17 : 15, k ? 13 : 15), a, 9); box(R, 45, 46, 10, 48, a, 3, 4); for (const [y, w] of k ? [[62, 18], [72, 12], [82, 22]] : [[76, 20], [86, 14]]) box(R, 53, y, w, 7, a, 2, 2.5); box(R, 41, 48, 18, 6, b, 2, 2);
});
plate('dc_lock', 100, 2, (R, a, b, k, m) => {
  string(R, C.khaki, 20, 4); R.tube(k ? P().m(32, 52).l(32, 36).q(32, 18, 50, 18).q(68, 18, 68, 30) : P().m(32, 52).l(32, 36).q(32, 18, 50, 18).q(68, 18, 68, 36).l(68, 52), C.steel, 9);
  R.part(k ? P().circ(50, 68, 27) : P().rr(20, 46, 60, 48, 8), a, { d: 7 }); if (k) { ink(R, 50, 64, 6); slit(R, 47, 66, 6, 14); } else { R.fill(P().circ(50, 70, 16), b); mark(R, m, 50, 70, 12, OUTLINE); }
});
plate('dc_coin', 100, 2, (R, a, b, k) => {
  string(R, b, 48, 5); dot(R, 50, 56, 38, a, 6); thin(R, P().circ(50, 56, 31), shade(a, -0.45), 2.6, 0.8); if (k) ink(R, 50, 56, 12); else R.fill(P().rect(39, 45, 22, 22), C.ink); R.tube(P().m(50, 50).q(40, 22, 46, 10), b, 5);
  for (const [x, y] of [[50, 76], [30, 56], [70, 56]]) thin(R, P().m(x - 5, y).l(x + 5, y).m(x, y - 5).l(x, y + 5), shade(a, -0.5), 2.6, 0.75);
});
plate('dc_coins', 100, 2, (R, a, b, k) => {
  R.tube(P().m(50, 4).l(50, 96), b, 6); for (const [i, y] of (k ? [24, 50, 76] : [22, 40, 58, 76]).entries()) { const r = k ? 17 : 14, x = k ? 50 : 50 + (i % 2 ? 9 : -9); dot(R, x, y, r, i % 2 ? shade(a, -0.14) : a, 4); R.fill(P().rect(x - 4, y - 4, 8, 8), C.ink); } R.tube(P().m(50, 92).l(42, 99).m(50, 92).l(58, 99), b, 4);
});
plate('dc_gear', 100, 2, (R, a, b, k) => {
  string(R, b, 24, 4); const n = k ? 8 : 12; for (let i = 0; i < n; i++) R.part(P((i / n) * 6.283, 50, 58).rr(k ? 42 : 45, 18, k ? 16 : 10, 16, 3), a, { d: 3 }); dot(R, 50, 58, 31, a, 5); if (k) { dot(R, 50, 58, 13, b, 3); ink(R, 50, 58, 5); } else { for (let i = 0; i < 4; i++) ink(R, 50 + Math.cos(i * 1.57 + 0.78) * 18, 58 + Math.sin(i * 1.57 + 0.78) * 18, 6.5); dot(R, 50, 58, 7, b, 2); }
});
plate('dc_nut', 100, 2, (R, a, b, k) => {
  string(R, b, 30, 5); if (k) { box(R, 42, 34, 16, 60, a, 3, 5); ribs(R, 44, 52, 7, 0.01, 1, a); for (let y = 54; y < 92; y += 8) thin(R, P().m(42, y + 3).l(58, y - 2), OUTLINE, 2.4, 0.7); panel(R, [28, 28, 72, 28, 78, 38, 72, 48, 28, 48, 22, 38], a, 2, 5); dot(R, 50, 38, 5, b, 2); } else { panel(R, [32, 26, 68, 26, 88, 58, 68, 90, 32, 90, 12, 58], a, 3, 7); dot(R, 50, 58, 19, shade(a, -0.3), 3); ink(R, 50, 58, 14); R.tube(P().m(50, 54).l(50, 24), b, 5); }
});
plate('dc_case', 100, 2, (R, a, b, k) => {
  string(R, b, 22, 4); for (const x of k ? [26, 50, 74] : [50]) { const w = k ? 9 : 14, t = k && x !== 50 ? 30 : 20; R.part(P().m(x - w * 0.72, t).l(x + w * 0.72, t).l(x + w * 0.72, t + 16).l(x + w, t + 26).l(x + w, 90).l(x - w, 90).l(x - w, t + 26).l(x - w * 0.72, t + 16).z(), a, { d: 5 }); box(R, x - w - 1, 84, w * 2 + 2, 8, shade(a, -0.1), 2, 2); R.fill(P().ell(x, t + 1, w * 0.55, 2.6), C.ink); } R.tube(P().m(k ? 14 : 34, 62).q(50, 70, k ? 86 : 66, 62), b, 5);
});
plate('dc_ring', 100, 2, (R, a, b, k, m) => {
  R.tube(P().ell(50, 62, 27, 27), a, 11); if (k) { dot(R, 50, 30, 17, a, 5); mark(R, m, 50, 30, 12, OUTLINE); } else { panel(R, [36, 20, 64, 20, 72, 32, 50, 50, 28, 32], b, 2, 5); thin(R, P().m(36, 20).l(50, 48).l(64, 20).m(28, 32).l(72, 32), C.bone, 1.8, 0.6); }
});
plate('dc_anchor', 100, 2, (R, a, b, k) => {
  string(R, b, 18, 4); R.tube(P().circ(50, 24, 8), a, 6); R.tube(P().m(50, 32).l(50, 88), a, 9); R.tube(P().m(32, 42).l(68, 42), a, 8); R.tube(P().m(14, 62).q(20, 90, 50, 90).q(80, 90, 86, 62), a, 9); panel(R, [6, 66, 14, 52, 24, 66], a, 1, 3); panel(R, [76, 66, 86, 52, 94, 66], a, 1, 3); if (k) R.tube(P().m(58, 32).q(30, 50, 56, 58).q(76, 66, 46, 82), b, 5);
});
// ------------------------------------------------------------------ thread, cloth and wood
plate('dc_knot', 100, 2, (R, a, b, k) => {
  if (k) { for (const r of [0, 1.57]) R.tube(P(r, 50, 44).ell(50, 44, 34, 14), r ? a : b, 7); R.tube(P().m(44, 58).l(32, 96), a, 6); R.tube(P().m(56, 58).l(68, 96), b, 6); } else { R.tube(P().m(50, 46).c(4, 4, 4, 84, 50, 46).c(96, 4, 96, 84, 50, 46), a, 9); R.tube(P().m(46, 52).l(30, 94), b, 7); R.tube(P().m(54, 52).l(70, 94), b, 7); R.tube(P().circ(50, 18, 8), b, 5); } dot(R, 50, k ? 44 : 47, 10, k ? C.brass : shade(a, 0.14), 4);
});
plate('dc_fist', 100, 2, (R, a, b, k) => {
  R.tube(P().m(50, 34).q(34, 2, 52, 4).q(68, 2, 50, 34), b, 8); dot(R, 50, 62, 32, a, 8); for (const q of [-14, 0, 14]) thin(R, P().m(50 + q, 33).q(50 + q * 2, 62, 50 + q, 91), OUTLINE, 2.6, 0.7); R.fill(P().ell(50, 62, k ? 33 : 24, 10), k ? b : shade(a, 0.14)); for (const q of [-5, 0, 5]) thin(R, P().m(26, 62 + q).l(74, 62 + q), OUTLINE, 1.8, 0.6);
});
plate('dc_braid', 100, 2, (R, a, b, k) => {
  R.tube(P().m(40, 12).c(4, 30, 10, 84, 50, 84).c(90, 84, 96, 30, 60, 12), a, 14); for (let i = 0; i < 9; i++) { const t = 0.15 + i * 0.335, x = 50 + Math.cos(t) * 34, y = 48 + Math.sin(t) * 35; R.fill(P(t, x, y).rect(x - 7, y - 3, 14, 6), i % (k ? 2 : 3) ? b : C.bone, { a: 0.9 }); } for (const x of [40, 60]) { dot(R, x, 13, 7, b, 2); R.tube(P().m(x, 8).l(x + (x > 50 ? 9 : -9), 2), a, 4); }
});
plate('dc_pouch', 100, 2, (R, a, b, k, m) => {
  string(R, b, 26, 5); panel(R, [30, 22, 70, 22, 80, 34, 80, 94, 20, 94, 20, 34], a, 5, 6); if (k) { for (const y of [44, 58, 72, 86]) for (const x of [30, 44, 58, 72]) R.fill(P(0.785, x - 1, y).rect(x - 4, y - 3, 6, 6), shade(a, 0.2), { a: 0.9 }); box(R, 36, 46, 28, 40, C.paper, 2, 2); mark(R, m, 50, 65, 11, shade(a, -0.35)); } else { box(R, 20, 42, 60, 9, b, 1, 2); mark(R, m, 50, 72, 15, b); } R.tube(P().m(38, 30).q(50, 38, 62, 30), b, 5); dot(R, 50, 32, 5.5, b, 2);
});
plate('dc_button', 100, 2, (R, a, b, k) => {
  string(R, b, 26, 4); dot(R, 50, 58, 36, a, 7); R.fill(P().circ(50, 58, 25), shade(a, -0.2)); for (const [x, y] of k ? [[41, 58], [59, 58]] : [[42, 50], [58, 50], [42, 66], [58, 66]]) ink(R, x, y, 5); if (k) R.tube(P().m(41, 58).l(59, 58), b, 5); else R.tube(P().m(42, 50).l(58, 66).m(58, 50).l(42, 66), b, 4);
});
plate('dc_thimble', 100, 2, (R, a, b, k) => {
  string(R, b, 22, 4); if (k) { box(R, 22, 18, 56, 13, C.wood, 4, 4); box(R, 30, 30, 40, 52, a, 4, 4); for (let y = 37; y < 80; y += 8) thin(R, P().m(30, y + 2).l(70, y - 2), shade(a, -0.45), 3, 0.7); box(R, 22, 81, 56, 13, C.wood, 4, 4); } else { R.part(P().m(30, 34).q(32, 16, 50, 16).q(68, 16, 70, 34).l(78, 86).l(22, 86).z(), a, { d: 7 }); box(R, 18, 82, 64, 11, b, 5, 4); for (const y of [34, 48, 62]) for (const x of [38, 50, 62]) ink(R, x, y, 2.6); }
});
plate('dc_top', 100, 2, (R, a, b, k) => {
  box(R, 46, 8, 8, 24, C.wood, 3, 3); if (k) { R.part(P().m(12, 42).q(50, 20, 88, 42).q(80, 66, 54, 88).l(46, 88).q(20, 66, 12, 42).z(), a, { d: 7 }); thin(R, P().m(14, 46).q(50, 64, 86, 46), b, 7, 0.95); } else { ell(R, 50, 46, 40, 20, a, 6); R.fill(P().ell(50, 42, 28, 11), b); R.fill(P().ell(50, 41, 16, 6), a); panel(R, [34, 64, 66, 64, 53, 90, 47, 90], shade(a, -0.12), 2, 4); } panel(R, [45, 86, 55, 86, 50, 98], C.steel, 1, 2);
});
// ------------------------------------------------------------------ what one carries about
plate('dc_match', 100, 2, (R, a, b, k, m) => {
  if (k) { for (const [x, r] of [[36, -0.3], [50, 0], [64, 0.3]]) { R.part(P(r, 50, 96).rr(x - 3, 22, 6, 74, 2), C.manila, { d: 2 }); dot(R, 50 + (x - 50) * 0.2 + Math.sin(r) * 76, 96 - Math.cos(r) * 76 + 4, 7, a, 3); } box(R, 30, 66, 40, 13, b, 3, 3); } else { box(R, 24, 10, 52, 26, C.paper, 2, 3); for (const x of [34, 45, 56, 67]) dot(R, x, 16, 5, a, 1.5); box(R, 16, 30, 68, 60, a, 4, 6); box(R, 16, 78, 68, 9, C.leather, 1, 1.5); R.fill(P().circ(50, 54, 17), b); mark(R, m, 50, 54, 13, OUTLINE); }
});
plate('dc_lamp', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 20, 4); R.glow(50, 58, 40, b, 0.35); panel(R, [34, 24, 66, 24, 74, 36, 26, 36], a, 3, 4); if (k) { ell(R, 50, 60, 27, 26, b, 5); for (const y of [50, 60, 70]) thin(R, P().m(24, y).q(50, y + 5, 76, y), shade(b, -0.45), 2, 0.6); } else { R.part(P().rr(30, 36, 40, 44, 5), b, { d: 4 }); R.fill(P().m(50, 44).q(62, 60, 50, 72).q(38, 60, 50, 44).z(), C.bone, { a: 0.95 }); for (const x of [30, 64]) box(R, x - 2, 36, 7, 46, a, 2, 2); } box(R, 26, 80, 48, 11, a, 3, 4);
});
plate('dc_candle', 100, 2, (R, a, b, k) => {
  R.fill(P().m(50, 4).q(64, 22, 50, 34).q(36, 22, 50, 4).z(), C.goldL); R.fill(P().m(50, 14).q(57, 25, 50, 32).q(43, 25, 50, 14).z(), C.bone); thin(R, P().m(50, 30).l(50, 42), OUTLINE, 3, 0.9); box(R, 35, 40, 30, 44, a, 5, 6); R.part(P().m(35, 46).q(50, 38, 65, 46).l(65, 58).q(60, 70, 57, 56).q(50, 50, 44, 60).q(38, 66, 35, 56).z(), shade(a, 0.16), { d: 2 }); if (k) { ell(R, 50, 86, 34, 8, b, 4); R.tube(P().circ(84, 78, 8), b, 5); } else panel(R, [26, 74, 74, 74, 66, 95, 34, 95], b, 3, 4);
});
plate('dc_compass', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 16, 4); dot(R, 50, 58, 37, a, 6); dot(R, 50, 58, 28, k ? C.ink : C.paper, 3); panel(R, [50, 34, 57, 58, 43, 58], b, 1, 2); panel(R, [43, 58, 57, 58, 50, 82], k ? C.bone : C.steelD, 1, 2); dot(R, 50, 58, 4, C.brass, 1.5); for (let i = 0; i < 4; i++) R.fill(P().circ(50 + Math.cos(i * 1.57) * 23, 58 + Math.sin(i * 1.57) * 23, 2), k ? b : OUTLINE); box(R, 44, 14, 12, 9, a, 3, 2);
});
plate('dc_clock', 100, 2, (R, a, b, k) => {
  string(R, b, 16, 4); dot(R, 50, 58, 37, a, 6); dot(R, 50, 58, 28, C.paper, 2); for (let i = 0; i < 12; i++) R.fill(P().circ(50 + Math.cos(i * 0.5236) * 23, 58 + Math.sin(i * 0.5236) * 23, i % 3 ? 1.4 : 2.6), OUTLINE); if (k) { thin(R, P().m(50, 58).l(50, 40).m(50, 58).l(62, 66), OUTLINE, 3.6, 0.95); R.line(P().m(34, 38).l(46, 56).l(40, 68).l(54, 80), OUTLINE, 1.8, { a: 0.8 }); } dot(R, 50, 58, 4.5, b, 1.5); box(R, 43, 12, 14, 11, a, 3, 3);
});
plate('dc_dice', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 28, 4); const pip = (x, y, r = 5) => R.fill(P().circ(x, y, r), b); if (k) { for (const [x, y, r] of [[8, 46, 0.14], [50, 42, -0.16]]) R.part(P(r, x + 21, y + 21).rr(x, y, 42, 42, 8), a, { d: 5 }); for (const [x, y] of [[20, 56], [38, 78], [29, 67]]) pip(x, y); for (const [x, y] of [[62, 54], [80, 52], [64, 74], [82, 70]]) pip(x, y, 4.6); } else { R.part(P(0.12, 50, 60).rr(18, 28, 64, 64, 11), a, { d: 7 }); for (const [x, y] of [[36, 44], [66, 48], [33, 74], [63, 78], [50, 61]]) pip(x, y, 6.5); }
});
plate('dc_feather', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 20, 4); const one = (r, c) => { R.part(P(r, 50, 20).m(50, 20).q(72, 40, 60, 84).q(54, 94, 50, 98).q(44, 92, 40, 84).q(28, 40, 50, 20).z(), c, { d: 4 }); R.line(P(r, 50, 20).m(50, 22).l(50, 94), OUTLINE, 2, { a: 0.6 }); R.fill(P(r, 50, 20).m(42, 80).q(50, 72, 59, 80).q(54, 94, 50, 97).q(45, 92, 42, 80).z(), b, { a: 0.9 }); };
  if (k) { one(0.42, shade(a, -0.12)); one(-0.42, shade(a, -0.12)); } one(0, a); dot(R, 50, 22, 7, C.brass, 2);
});
plate('dc_leaf', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 24, 4); if (k) { for (let i = 0; i < 4; i++) { const r = i * 1.5708 + 0.785; R.part(P(r, 50, 52).m(50, 52).c(26, 40, 30, 12, 50, 22).c(70, 12, 74, 40, 50, 52).z(), a, { d: 4 }); } R.tube(P().m(50, 54).q(54, 78, 66, 94), b, 5); } else { R.part(P().m(50, 16).c(92, 34, 84, 76, 50, 88).c(16, 76, 8, 34, 50, 16).z(), a, { d: 5 }); thin(R, P().m(50, 24).l(50, 86).m(50, 46).l(70, 36).m(50, 46).l(30, 36).m(50, 64).l(70, 56).m(50, 64).l(30, 56), shade(a, -0.5), 2.6, 0.8); R.tube(P().m(50, 86).l(52, 98), b, 5); }
});
plate('dc_acorn', 100, 2, (R, a, b, k) => {
  string(R, C.khaki, 22, 4); if (k) { ell(R, 50, 60, 31, 31, a, 7); thin(R, P().m(50, 30).q(38, 60, 50, 90).m(50, 30).q(78, 58, 60, 88).m(50, 30).q(22, 58, 40, 88), shade(a, -0.5), 3, 0.75); ell(R, 50, 30, 10, 6, b, 2); } else { R.part(P().m(26, 48).q(28, 78, 50, 96).q(72, 78, 74, 48).z(), a, { d: 7 }); R.part(P().m(20, 50).q(22, 24, 50, 24).q(78, 24, 80, 50).q(50, 58, 20, 50).z(), b, { d: 5 }); for (const x of [34, 50, 66]) for (const y of [34, 44]) R.fill(P().circ(x + (y === 44 ? 7 : 0) - 3, y, 2.2), shade(b, -0.4)); }
});
plate('dc_moon', 100, 2, (R, a, b, k) => {
  string(R, b, 20, 4); R.part(P().m(58, 16).c(20, 20, 12, 62, 36, 84).c(56, 100, 82, 88, 88, 66).c(66, 78, 44, 66, 44, 46).c(44, 32, 50, 22, 58, 16).z(), a, { d: 6 }); if (k) { const v = []; for (let i = 0; i < 10; i++) { const t = i * 0.6283 - 1.57, r = i % 2 ? 6 : 14; v.push(70 + Math.cos(t) * r, 46 + Math.sin(t) * r); } R.part(P().rp(v, 1), b, { d: 2 }); } else { dot(R, 68, 46, 9, b, 3); ink(R, 32, 56, 3); }
});
