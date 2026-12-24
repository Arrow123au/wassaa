// 渡りの支度 — the equipment of a travelling clinic and the provisions and keepsakes of a ferry town.
import { P, C, OUTLINE, glint, mark, shade } from './iconkit.js';
import { plate, box, dot, slit, ribs, seal } from './tidepaint.js';

function clinic(R, x, y, r, m) {
  R.fill(P().rr(x - r, y - r, r * 2, r * 2, 3), C.medteal);
  mark(R, 'cross', x, y, r * .77, C.bone);
  if (m) mark(R, m, x + r * 1.58, y, r * .48, C.ink);
}

function cord(R, x, y, c, r = 13) {
  const bow = P().m(x, y).q(x - 1.6 * r, y - r, x - r, y).q(x - .8 * r, y + r * .32, x, y)
    .q(x + 1.5 * r, y - r, x + r, y).q(x + .8 * r, y + r * .32, x, y).l(x + r * .7, y + r * .8);
  R.tube(bow, c, 3.5);
  dot(R, x, y, 3.5, c);
}

// Medicine. The name of each plate also picks the gesture in the runner's hands.
plate('kf_patch', 104, 4, (R, a, b, k, m) => {
  const x = k === 2 ? 6 : 14, top = k === 1 ? 14 : 5;
  if (k & 1) box(R, 22, 5, 73, 79, shade(a, -.22), 6);
  R.part(P().rp([x, top, 89, top, 89, 76, 71, 95, x, 95], 5), C.paper, { d: 3 });
  R.fill(P().rect(x + 3, top + 8, 83 - x, k === 3 ? 42 : 27), a);
  ribs(R, x + 5, top + 2, 10, (79 - x) / 9, 5);
  const tab = k & 2 ? 50 : 41;
  R.part(P().rp([x - 3, tab + 10, 81, tab - 1, 84, tab + 24, x, tab + 34], 9), b, { d: 2 });
  ribs(R, x + 4, tab + 15, 4, 4.2, 11, C.ink, 2);
  clinic(R, 50, tab + 17, 11, m);
  R.fill(P().poly([70, 94, 71, 76, 89, 75]), shade(a, .35));
  glint(R, P().rr(x + 3, top + 4, 3, 38, 1), .32);
});

plate('kf_tq', 123, 4, (R, a, b, k, m) => {
  const y = k === 2 ? 34 : 23;
  R.tube(P().m(84, 78).c(8, 109, 1, y, 38, y).l(83, y), a, 19);
  R.line(P().m(53, 82).c(15, 85, 9, y + 2, 38, y + 2), C.paper, 1.8, { a: .6 });
  box(R, 48, y - 18, 58, 53, C.gunD, 6);
  box(R, 56, y - 12, 42, 39, b, k === 1 ? 13 : 4);
  R.tube(P().m(81, y + 15).l(k & 1 ? 69 : 43, 86), a, 14);
  R.tube(P().m(81, y + 15).l(108, 87), k & 2 ? C.steel : b, 12);
  dot(R, 80, y + 13, 10, C.steelL);
  slit(R, 74, y + 12, 12, 3);
  ribs(R, 93, 64, 4, 2.6, 13, OUTLINE, 5);
  seal(R, m, 28, y + 6, 9, a);
});

plate('kf_wrap', 151, 4, (R, a, b, k, m) => {
  const l = k & 1 ? 25 : 13, top = k & 2 ? 28 : 19;
  box(R, l, top, 139 - l, 86 - top, shade(a, -.32), 11);
  for (let j = 0; j < 4; j++) {
    const x = l + 16 + j * 24, y = [12, 3, 17, 8][(j + k) % 4];
    box(R, x, y, j === 1 ? 14 : 9, 42, j === 2 ? C.brass : C.steelL, 4, 2);
    slit(R, x + 2, y + 3, 5, 11);
  }
  R.part(P().rp([l, top + 2, 141, top + 7, 141, 89, l, 91], 9), a, { d: 6 });
  R.line(P().m(l + 9, top + 11).l(132, top + 15).l(132, 80).l(l + 8, 82), C.paper, 1.6, { a: .63 });
  R.part(P().ell(l, 56, 11, 34), b, { d: 3 });
  R.fill(P().ell(l, 56, 4.5, 22), shade(a, -.55));
  if (k === 1) R.fill(P().rp([l, top, 141, top + 7, 133, 55, 81, 67, l, 49], 5), b);
  if (k === 3) R.tube(P().m(l + 9, top + 5).l(125, 89), b, 10);
  const ties = [[l + 20, 108], [108], [l + 20, 105, 121], []];
  for (const x of ties[k]) box(R, x, top, 12, 94 - top, b, 2, 2);
  clinic(R, 72, 60, 14, m);
});

plate('kf_pail', 124, 4, (R, a, b, k, m) => {
  const side = k & 1 ? 6 : 15, bottom = k < 2 ? 23 : 13;
  R.tube(P().m(20, 50).l(32, 9).l(91, 9).l(105, 50), C.steelL, 5);
  box(R, 43, 3, 40, 12, C.gunD, 4);
  R.part(P().rp([side, 29, 124 - side, 29, 124 - bottom, 95, bottom, 95], 8), a, { d: 8 });
  R.fill(P().rr(bottom, 73, 124 - 2 * bottom, 14, 2), b);
  box(R, side - 3, 24, 130 - 2 * side, 16, b, 5);
  for (const x of [side + 7, 117 - side]) dot(R, x, 42, 5, C.steelL);
  if (k & 2) for (const x of [29, 84]) box(R, x, 21, 11, 33, C.steelD, 3);
  box(R, 39, 46, 48, 32, C.bone, 4, 1);
  clinic(R, 56, 62, 13, m);
  glint(R, P().rr(bottom + 4, 52, 4, 29, 2), .3);
});

plate('kf_salve', 118, 4, (R, a, b, k, m) => {
  const y = k === 2 ? 39 : 32, lip = k & 1 ? 14 : 7;
  R.part(P().m(lip, y).l(118 - lip, y).l(118 - lip, 77).q(59, 112, lip, 77).z(), C.steel, { d: 5 });
  R.fill(P().m(lip, 49).q(59, 70, 118 - lip, 49).l(118 - lip, 72).q(59, 98, lip, 72).z(), a);
  R.part(P().ell(59, y, 55 - lip, 24), b, { d: 6 });
  R.fill(P().ell(59, y, 48 - lip, 19), k === 3 ? C.paper : shade(a, -.16));
  R.line(P().m(29, y + 6).q(41, y + 22, 84, y + 11), C.bone, 1.3, { a: .74 });
  mark(R, m, 59, y - 1, 14, k === 3 ? a : C.bone);
  clinic(R, 59, 73, 9);
  for (const x of [27, 77]) ribs(R, x, 64, 4, 4, 8, C.bone);
  glint(R, P().ell(42, y - 14, 17, 3, false, -.22), .6);
});

plate('kf_pill', 88, 4, (R, a, b, k, m) => {
  const w = [57, 74, 62, 69][k], l = (88 - w) / 2, top = [28, 34, 22, 28][k];
  box(R, 22, 15, 44, 24, C.steelD, 6);
  box(R, l, top, w, 96 - top, a, k & 1 ? 9 : 18, 7);
  R.fill(P().rr(l + 1, top + 12, w - 2, 34, 4), C.paper);
  slit(R, l + 2, top + 35, w - 4, 8, b, 1);
  clinic(R, 38, top + 24, 10, m);
  box(R, 13, 4, 62, k === 2 ? 12 : 18, b, 4);
  ribs(R, 21, 6, 10, 5, k === 2 ? 7 : 12);
  if (k & 2) for (const x of [33, 46, 58]) R.fill(P().ell(x, 84, 6, 3.5, false, -.4), C.bone);
  glint(R, P().rr(l + 5, top + 8, 4, 44, 2), .4);
});

plate('kf_drop', 78, 4, (R, a, b, k, m) => {
  const y = k & 1 ? 30 : 40, w = k & 2 ? 31 : 23;
  R.part(P().rp([33, 4, 45, 4, 52, y + 2, 26, y + 2], 5), b, { d: 3 });
  R.part(P().rp([22, y, 56, y, 39 + w, y + 18, 39 + w, 95, 39 - w, 95, 39 - w, y + 18], k === 3 ? 12 : 7), C.glass, { d: 5 });
  box(R, 19, y - 9, 40, 13, a, 3);
  ribs(R, 24, y - 7, 6, 6, 8);
  R.fill(P().rr(42 - w, 55, w * 2 - 6, 35, 6), a);
  R.fill(P().rr(40 - w, 60, w * 2 - 2, 22, 3), b);
  seal(R, m, 39, 71, 13, a);
  glint(R, P().rr(44 - w, y + 16, 4, 27, 2), .56);
});

plate('kf_inj', 203, 4, (R, a, b, k, m) => {
  const len = k === 3 ? 183 : 155, h = k & 1 ? 32 : 24;
  R.tube(P().m(len - 8, 51).l(197, 51), C.steelL, 4);
  if (m === 'tri') R.tube(P().m(146, 59).l(197, 59), C.steelL, 3);
  box(R, 13, 43, 65, 16, C.steel, 4);
  box(R, 5, 26, 13, 50, b, 4);
  box(R, 127, 39, len - 124, 24, C.steelL, 3);
  box(R, 48, 51 - h, 95, h * 2, C.glass, 8, 6);
  R.fill(P().rr(62, 56 - h, 76, h * 2 - 10, 4), a);
  ribs(R, 77, 55 - h, 9, 6, 12, C.paper, 0, .93);
  box(R, 41, 11, 14, 80, b, 4);
  if (k > 1) box(R, 126, 48 - h, 14, h * 2 + 6, b, 3);
  seal(R, m, 91, 53, 13, a);
  glint(R, P().rr(60, 54 - h, 71, 3, 1), .62);
});

// Food. A split leaf, lacquer, paper tabs and the seams of the tins catch the light.
plate('kf_bamboo', 142, 4, (R, a, b, k, m) => {
  const l = k & 1 ? 22 : 8, t = k & 2 ? 15 : 23;
  R.part(P().rp([l, 36, 110, t - 6, 136, 29, 130, 77, l + 14, 93, l, 77], 9), C.oliveD, { d: 6 });
  R.part(P().rp([l, 32, 111, t - 10, 134, t + 4, 129, 65, l + 13, 79, l, 69], 6), C.olive, { d: 4 });
  R.fill(P().poly([l, 35, 96, 46, 130, t + 3, 116, t - 8, l + 7, t + 5]), shade(C.olive, .26));
  const veins = P();
  for (let i = 0; i < 6; i++) veins.m(l + 5 + i * 14, 36 + i).l(l + 12 + i * 14, 70 - i);
  R.line(veins, C.bone, 1.8, { a: .45 });
  R.fill(P().rp([43, t + 2, 93, t - 5, 107, 80, 59, 88], 3), a);
  for (const x of k & 1 ? [36, 105] : [46]) R.tube(P().m(x, t + 4).l(x + 9, 85 - (x - 36) * .14), C.manila, 5);
  cord(R, 43, 30, C.paper, 14);
  seal(R, m, 76, 47, 19, b);
});

plate('kf_tray', 144, 4, (R, a, b, k, m) => {
  const x = k & 1 ? 5 : 13, y = k === 2 ? 6 : 14;
  box(R, x, y + 10, 144 - x * 2, 83 - y, C.leather, 11, 6);
  if (k & 2) slit(R, x + 7, 78, 130 - x * 2, 4, b, 1);
  box(R, x, y, 144 - x * 2, 73 - y, a, 7);
  box(R, x + 7, y + 6, 130 - x * 2, 59 - y, C.wood, 5, 1);
  const split = k & 1 ? 65 : 79;
  R.fill(P().rr(x + 10, y + 9, split - x - 13, 53 - y, 4), C.paper);
  ribs(R, x + 16, y + 15, 5, 6, 12, C.kraft, -4, .46);
  const center = (split + 131 - x) / 2;
  if (k === 0) {
    box(R, split + 7, 26, 29, 32, C.copper, 6, 2);
    ribs(R, split + 12, 30, 3, 7, 23, C.wood, 4, .8);
  } else if (k === 1) {
    for (let i = 0; i < 6; i++) dot(R, split + 15 + 15 * (i % 3), i < 3 ? 33 : 50, 7, [C.olive, C.gold, C.rust][i % 3]);
  } else if (k === 2) {
    R.fill(P().ell(center, 36, 18, 21), C.oliveD);
    mark(R, 'fish', center, 36, 16, C.paper);
  } else {
    for (let i = 0; i < 3; i++) {
      const p = P().rp([80, 29 + i * 12, 113, 23 + i * 12, 116, 32 + i * 12, 83, 38 + i * 12], 3);
      R.part(p, [C.olive, C.gold, C.copper][i], { d: 2 });
    }
  }
  R.fill(P().rr(split - 21, y - 3, 29, 97 - y, 2), b);
  seal(R, m, split - 7, 44, 13, a);
  glint(R, P().rr(x + 7, y + 2, 113, 2, 1), .58);
});

plate('kf_bundle', 155, 4, (R, a, b, k, m) => {
  const n = k & 1 ? 5 : 4;
  for (let j = 0; j < n; j++) {
    const y = 10 + j * (69 / (n - 1)), x = 4 + (j + k) % 3 * 7, end = 146 - (j * 3 + k) % 4 * 5;
    const c = [C.kraft, C.copper, C.wood, C.tan][(j + k) % 4];
    R.part(P().rp([x, y + 4, 39, y, end - 20, y + 3, end, y, end - 5, y + 13, 36, y + 17, x, y + 14], 4), c, { d: 3 });
    R.line(P().m(x + 5, y + 7).l(57, y + 4).l(end - 9, y + 7), C.paper, 1.8, { a: .56 });
  }
  const mid = k & 2 ? 91 : 62;
  R.part(P().rp([mid - 15, 6, mid + 27, 7, mid + 18, 96, mid - 22, 96], 4), a, { d: 2 });
  R.tube(P().m(36, 9).l(37, 94).m(114, 10).l(110, 91), b, 6);
  cord(R, 36, 31, C.manila, 16);
  seal(R, m, mid, 51, 17, b);
});

plate('kf_bowl', 123, 4, (R, a, b, k, m) => {
  const y = k === 2 ? 26 : 33, base = k & 1 ? 32 : 39;
  box(R, base, 78, 123 - base * 2, 17, a, 6);
  R.part(P().m(6, y).q(10, 88, 61, 88).q(112, 88, 116, y).z(), a, { d: 5 });
  R.line(P().m(11, y + 16).q(61, 80, 112, y + 16), b, k & 2 ? 8 : 4);
  R.part(P().ell(61, y, 56, 22), C.bone, { d: 3 });
  R.fill(P().ell(61, y + 2, 49, 17), [C.amber, C.manila, C.kraft, C.tan][k]);
  R.fill(P().ell(49, y - 1, 25, 10), k & 1 ? C.goldL : C.paper);
  for (let j = 0; j < 5; j++) {
    const x = 29 + 13 * j;
    R.fill(P().ell(x, y + [5, -4, 4, -5, 5][j], 8, j & 1 ? 3 : 6, false, j % 2 - .53), [C.rust, C.oliveD, C.paper][(j + k) % 3]);
  }
  R.line(P().m(34, y + 1).q(56, y + 18, 73, y + 6), C.bone, 2.5);
  seal(R, m, 61, 68, 11, a);
  glint(R, P().ell(31, y + 26, 4, 11, false, -.6), .37);
});

plate('kf_tin', 106, 4, (R, a, b, k, m) => {
  const x = k & 2 ? 5 : 14, y = k & 1 ? 30 : 14;
  box(R, x, y, 106 - x * 2, 93 - y, C.steelL, 10);
  R.fill(P().rr(x + 1, y + 6, 104 - x * 2, 80 - y, 3), a);
  R.fill(P().poly([x + 1, 58, 105 - x, y + 8, 105 - x, 48, x + 1, 83]), b);
  slit(R, x + 3, 79, 100 - x * 2, 3, C.steelD);
  slit(R, x - 1, 87, 108 - x * 2, 4, C.bone);
  R.part(P().ell(53, y, 55 - x, 10), C.steel, { d: 4 });
  R.line(P().ell(53, y, 48 - x, 7), C.bone, 1.7);
  const tab = k & 1 ? 35 : 64;
  R.fill(P().ell(tab, y, 12, 6).ell(tab, y, 6, 3, true), C.gunD);
  seal(R, m, 53, k & 1 ? 60 : 50, k & 1 ? 16 : 21, a);
  glint(R, P().rr(x + 6, y + 11, 5, 61 - y, 2), .36);
});

plate('kf_sweets', 99, 4, (R, a, b, k, m) => {
  const dx = k & 1 ? 20 : 11;
  R.part(P().rp([dx, 7, 99 - dx, 7, 89, 16, 77, 26, 94, 86, 87, 95, 9, 95, 5, 82, 20, 25, 11, 15], 5), a, { d: 6 });
  R.fill(P().poly([dx, 7, 99 - dx, 7, 86, 17, 13, 17]), b);
  ribs(R, 24, 6, 11, 5, 12, C.ink);
  if (k & 2) { R.tube(P().m(20, 26).l(77, 26), b, 6); cord(R, 42, 25, C.paper); }
  const y = k & 2 ? 55 : 46;
  R.fill(P().rr(24, y - 19, 51, 39, k & 1 ? 17 : 4), b);
  seal(R, m, 49, y, 17, a);
  for (let j = 0; j < 4; j++) dot(R, 22 + 18 * j, 80 + (j % 2 ? 2 : -1), 8, [C.paper, C.goldL, C.copper, C.teal][(j + k) % 4]);
  glint(R, P().rp([19, 35, 26, 35, 17, 72, 14, 75], 2), .31);
});

// Drinks: arch handles, bamboo nodes, a leather seam and the square shoulder of returnable bottles.
plate('kf_kettle', 132, 4, (R, a, b, k, m) => {
  const mid = 77, y = k & 1 ? 50 : 43;
  R.tube(P().m(43, 56).c(35, -10, 119, -10, 112, 56), C.gunD, 9);
  R.tube(P().m(56, 13).q(mid, -1, 100, 13), b, 10);
  R.part(P().rp([51, 59, 28, 54, 19, 29, 4, 30, 16, 69, 47, 86], 5), a, { d: 5 });
  box(R, 4, 26, 19, 9, b, 2);
  if (k & 2) {
    R.part(P().ell(mid, 66, 49, 30), a, { d: 6 });
    ribs(R, 42, 58, 13, 6, 18, b, 0, .74);
  } else {
    R.part(P().rp([42, y, 110, y, 126, 79, 114, 95, 38, 95, 29, 73], 11), a, { d: 6 });
    slit(R, 36, 74, 84, 7, b, .97);
  }
  R.part(P().ell(mid, y - 3, k === 1 ? 44 : 39, 9), b, { d: 3 });
  box(R, 66, y - 16, 22, 12, C.gunD, 5);
  seal(R, m, mid, 69, 16, a);
  glint(R, P().ell(45, 57, 4, 11, false, .32), .46);
});

plate('kf_cane', 85, 4, (R, a, b, k, m) => {
  const x = k & 2 ? 7 : 16, w = 77 - 2 * x;
  R.tube(P().m(54, 28).c(93, 10, 71, 84, 51, 84), C.kraft, 6);
  box(R, 25, 4, 26, 15, C.wood, 3);
  box(R, x, 14, w, 80, k & 1 ? C.olive : C.tan, 9, 5);
  ribs(R, x + 5, 18, 7, (w - 10) / 6, 75, C.bone, 1, .43);
  for (const y of k & 1 ? [17, 74, 85] : [16, 28, 83]) box(R, x - 4, y, w + 8, 7, a, 3, 2);
  slit(R, x, 39, w, 28, b, .96);
  seal(R, m, 38, 53, 13, a);
  if (k & 2) cord(R, 48, 21, C.bone, 12);
});

plate('kf_skin', 110, 4, (R, a, b, k, m) => {
  const neck = k & 1 ? 35 : 55, edge = k === 2 ? 18 : 6;
  R.tube(P().m(neck, 23).q(103, 1, 102, 50).l(89, 74), C.wood, 6);
  R.part(P().m(neck - 13, 16).l(neck + 13, 16).c(neck + 18, 44, 102, 27, 103 - edge, 68)
    .q(100 - edge, 98, 60, 96).q(7, 100, edge, 62).q(edge, 42, neck - 13, 16).z(), a, { d: 6 });
  R.line(P().m(neck - 7, 24).q(edge + 5, 46, edge + 7, 64).q(edge + 9, 93, 64, 88).q(92 - edge, 86, 96 - edge, 70), b, 2.5);
  box(R, neck - 10, 3, 20, 20, C.kraft, 4);
  box(R, neck - 17, 14, 34, 10, b, 3);
  if (k & 2) R.fill(P().rp([edge, 61, 83, 40, 97, 64, 22, 86], 8), b);
  else cord(R, neck, 24, C.manila);
  const x = k & 1 ? 43 : 54;
  seal(R, m, x, 61, 19, C.leather);
  glint(R, P().ell(neck - 14, 42, 5, 10, false, .7), .28);
});

plate('kf_flask', 77, 4, (R, a, b, k, m) => {
  const l = k & 1 ? 5 : 11, t = k & 2 ? 18 : 29;
  R.part(P().rp([26, 10, 51, 10, 51, t, 77 - l, t + 9, 77 - l, 95, l, 95, l, t + 9, 26, t], 6), C.glass, { d: 5 });
  R.fill(P().rr(l + 3, t + 11, 71 - l * 2, 80 - t, 5), a);
  box(R, 21, 4, 35, 13, b, 4);
  ribs(R, 26, 6, 6, 5, 9);
  slit(R, l + 2, 49, 73 - 2 * l, 29, b, 1);
  if (k === 0) slit(R, l, 81, 77 - 2 * l, 4, C.bone);
  if (k === 3) R.line(P().m(31, 17).l(27, 49).m(47, 17).l(50, 49), C.brass, 2);
  seal(R, m, 38, 63, 17, a);
  glint(R, P().rr(l + 4, t + 8, 4, 50, 2), .56);
});

// Small goods. A hole in a ticket, the lid on a box and the end of a roll show their thickness.
plate('kf_tag', 98, 4, (R, a, b, k, m) => {
  R.tube(P().m(44, 31).c(13, -14, 88, 4, 55, 30), C.manila, 6);
  if (k === 1) {
    dot(R, 49, 58, 38, b, 5);
    dot(R, 49, 58, 31, a, 3);
    R.line(P().circ(49, 58, 27), C.brass, 2);
  } else {
    const x = k === 2 ? 8 : 17;
    R.part(P().rp([x, 34, 33, 19, 65, 19, 98 - x, 34, 98 - x, 93, x, 93], 4), a, { d: 5 });
    R.fill(P().rr(x + 5, 38, 88 - x * 2, 45, k === 3 ? 16 : 4), b);
    if (k === 3) for (const y of [47, 58, 69]) slit(R, x - 5, y, 12, 4, C.brass, 1);
    else ribs(R, 28, 86, 10, 4.6, 4, b);
  }
  seal(R, m, 49, 59, 20, a);
  dot(R, 49, 26, 6, C.brass);
  R.fill(P().circ(49, 26, 3), C.gunD);
});

plate('kf_chest', 141, 4, (R, a, b, k, m) => {
  const x = k & 1 ? 5 : 14;
  box(R, x, 26, 141 - x * 2, 65, a, 8, 8);
  R.part(P().rp([x, 25, x + 14, 7, 129 - x, 7, 141 - x, 25, 141 - x, 38, x, 38], 5), b, { d: 3 });
  R.line(P().m(x + 3, 26).l(137 - x, 26), C.bone, 2.1, { a: .7 });
  if (k === 1) {
    for (const y of [43, 65]) {
      box(R, 18, y, 104, 19, shade(a, -.18), 4, 2);
      box(R, 57, y + 4, 27, 7, C.brass, 2, 2);
    }
    mark(R, m, 70, 17, 10, C.ink);
  } else {
    slit(R, x, 39, 141 - x * 2, 5);
    for (const l of [x + 8, 123 - x]) {
      box(R, l, 23, 10, 65, k & 2 ? C.brass : C.leather, 3, 2);
      dot(R, l + 5, 76, 3, C.steelL);
    }
    box(R, 57, 33, 27, 26, C.brass, 5);
    seal(R, m, 70, 54, 14, a);
    if (k === 3) dot(R, 70, 76, 5, C.goldL);
  }
});

plate('kf_figure', 117, 4, (R, a, b, k, m) => {
  // Tower lantern, bronze fish, salt bird and a boat with a single sail.
  box(R, 13, 79, 91, 16, C.wood, 5);
  box(R, 33, 82, 51, 10, C.brass, 2, 1);
  slit(R, 41, 86, 35, 2);
  if (k === 0) {
    R.part(P().rp([42, 31, 74, 31, 86, 79, 30, 79], 4), a, { d: 4 });
    box(R, 38, 16, 41, 22, C.goldL, 3, 3);
    ribs(R, 43, 18, 4, 10, 18);
    box(R, 27, 35, 63, 8, b, 2, 3);
    R.part(P().rp([27, 17, 59, 3, 90, 17], 2), b, { d: 3 });
    if (m === 'moon') R.fill(P().circ(58, 27, 9), C.slate);
    seal(R, m, 58, 61, 14, a);
  } else if (k === 1) {
    box(R, 52, 47, 13, 33, b, 3);
    R.part(P().rp([34, 39, 59, 12, 74, 31, 81, 69, 48, 57], 4), b, { d: 3 });
    R.part(P().m(110, 37).q(82, 3, 33, 37).l(5, 24).l(13, 49).l(7, 72).l(35, 52).q(85, 74, 110, 37).z(), a, { d: 5 });
    dot(R, 89, 34, 6, C.goldL);
    R.fill(P().circ(91, 34, 3), C.ink);
    ribs(R, 51, 35, 4, 7, 18, b, -6, .9);
    glint(R, P().ell(60, 27, 24, 3, false, -.24), .5);
  } else if (k === 2) {
    R.tube(P().m(45, 54).l(52, 81).m(59, 50).l(67, 81), C.brass, 5);
    R.part(P().m(9, 31).q(46, 44, 60, 37).q(62, 0, 87, 10).q(98, 16, 85, 28)
      .c(74, 30, 89, 63, 50, 63).q(24, 64, 9, 31).z(), a, { d: 4 });
    R.fill(P().poly([90, 16, 114, 22, 86, 25]), C.brass);
    R.fill(P().circ(81, 17, 3), C.ink);
    R.part(P().rp([9, 20, 64, 44, 49, 56, 30, 44], 5), b, { d: 3 });
    ribs(R, 17, 27, 4, 6, 16, C.bone, 15, .8);
  } else {
    R.tube(P().m(52, 7).l(52, 65), C.kraft, 5);
    R.part(P().m(56, 6).q(96, 20, 95, 50).l(56, 57).z(), b, { d: 3 });
    R.fill(P().poly([47, 16, 47, 55, 13, 56]), C.paper);
    mark(R, m, 72, 36, 13, C.wood);
    R.part(P().rp([6, 59, 111, 54, 88, 81, 28, 81], 4), a, { d: 4 });
    R.line(P().m(21, 67).l(94, 64), C.goldL, 3);
  }
});

plate('kf_cloth', 151, 4, (R, a, b, k, m) => {
  const l = k === 3 ? 24 : 9, w = 129 - l;
  box(R, l, 26, w, 63, shade(a, -.29), 11);
  if (k & 1) ribs(R, l + 4, 81, 17, 5.6, 15, b, -4, .95);
  R.part(P().rp([l, 17, 127, 10, 127, 73, l, 81], 6), a, { d: 4 });
  R.fill(P().poly([l + 3, 29, 123, 22, 123, 60, l + 3, 68]), b);
  for (const x of k & 2 ? [l + 13, 101] : [l + 17]) {
    R.tube(P().m(x, 17).l(x, 84), C.manila, 8);
    if (x < 55) cord(R, x, 34, C.paper, 13);
  }
  R.part(P().ell(127, 42, 16, 32), shade(a, .33), { d: 3 });
  R.fill(P().ell(127, 42, 10, 23), b);
  R.fill(P().ell(127, 42, 5, 14), shade(a, -.59));
  seal(R, m, 73, 44, 19, a);
  glint(R, P().ell(69, 18, 30, 2, false, -.07), .6);
});
