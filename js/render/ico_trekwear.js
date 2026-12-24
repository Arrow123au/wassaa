// 渡りの支度 — protective clothing, optics and the loads carried on the crossing.
import { P, C, OUTLINE, shade, glint } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

function panel(R, v, c, r = 3, d = 3) {
  R.part(P().rp(v, r), c, { d });
}

function buckle(R, x, y, c) {
  box(R, x - 8, y - 5, 16, 10, C.steelL, 2, 1.5);
  slit(R, x - 5, y - 2.5, 10, 5, C.ink, .85);
  slit(R, x, y - 1.5, 7, 3, c, 1);
}

function snap(R, x, y, c, w = 17, h = 21) {
  box(R, x, y, w, h, c, 3, 2);
  panel(R, [x - 1, y - 1, x + w + 1, y - 1, x + w + 1, y + 6, x + w / 2, y + 10, x - 1, y + 6], shade(c, .14), 2, 1.6);
  R.fill(P().circ(x + w / 2, y + 7, 2), C.gold);
}

// Armour. Keep the neckline open between the two straps.
function brace(R, a, b, k) {
  for (const x of [22, 62]) {
    box(R, x, 5, 16, 44, shade(a, -.12), 5);
    box(R, x - 1, 17, 18, 5, b, 2, 1);
  }
  panel(R, [20, 25, 80, 25, 88, 54, 82, 87, 18, 87, 12, 54], shade(a, -.23), 8);
  if (k === 2) {
    for (const x of [5, 75]) {
      box(R, x, 14, 20, 39, a, 7);
      box(R, x - 1, 18, 22, 16, b, 5);
    }
  }
}

plate('kw_wrap', 100, 4, (R, a, b, k, m) => {
  for (const x of [18, 67]) box(R, x, 7, 15, 34, b, 5);
  if (k === 1) box(R, 31, 7, 38, 21, shade(a, -.16), 7);
  const n = k === 3 ? 5 : 4, step = k === 3 ? 14 : 16;
  for (let i = n - 1; i >= 0; --i) {
    const y = 17 + step * i, t = (i & 1 ? -1 : 1) * (k === 2 ? 10 : 5);
    panel(R, [9, y, 91, y + t, 89, y + 22 + t, 11, y + 22], i === n - 1 ? b : shade(a, -.08 * i), 6);
  }
  R.tube(P().m(70, 15).l(64, 83), C.leather, 8);
  buckle(R, 67, 53, b);
  if (k === 2) snap(R, 15, 57, b, 26, 25);
  seal(R, m, 38, 39, 12, a);
});

plate('kw_scales', 100, 4, (R, a, b, k, m) => {
  brace(R, a, b, k);
  if (k === 1) box(R, 30, 4, 40, 18, b, 6);
  const n = k === 3 ? 5 : 4;
  for (let i = n - 1; i >= 0; i--) {
    const x = i ? 17 + (i & 1) * 4 : 24, y = 19 + i * (k === 3 ? 13 : 15);
    panel(R, [x, y, 100 - x, y, 103 - x, y + 13, 50, y + 25, x - 3, y + 13], i === 1 ? b : shade(a, -.06 * i), 3);
    for (const px of [x + 5, 95 - x]) dot(R, px, y + 9, 2, C.steelL, 1);
  }
  seal(R, m, 50, 32, 10, a);
});

plate('kw_bib', 82, 4, (R, a, b, k, m) => {
  R.tube(P().m(20, 30).q(20, -13, 51, 12).l(62, 31), C.leather, 7);
  box(R, 5, 41, 72, 12, b, 4);
  panel(R, [20, 19, 62, 19, 70, 50, 73, 92, 9, 92, 12, 50], a, 5);
  for (const x of [26, 56]) dot(R, x, 25, 2.7, C.brass);
  if (k === 3 || k === 1) {
    for (const x of [11, 43]) {
      box(R, x, 58, 28, 37, shade(a, -.1), 4);
      ribs(R, x + 6, 64, 4, 5, 22);
    }
  } else {
    box(R, 10, 56, 62, 31, shade(a, -.15), 5);
    ribs(R, 17, 61, 8, 7, 20, b);
  }
  box(R, 13, 46, 56, 9, b);
  if (k === 2 || k === 1) snap(R, 16, 54, b, 23, 22);
  else buckle(R, 57, 50, a);
  seal(R, m, 41, 33, 10, a);
});

plate('kw_suit', 100, 4, (R, a, b, k, m) => {
  for (const x of [26, 52]) {
    box(R, x, 49, 22, 46, shade(a, -.18), 6);
    box(R, x - 1, 68, 24, k === 1 ? 23 : 16, k === 1 ? b : a, 4);
  }
  for (const x of [7, 75]) {
    box(R, x, 13, 18, 54, a, 7);
    box(R, x - 1, 42, 20, 17, shade(a, -.2));
    if (k !== 0) box(R, x - 1, 14, 20, 18, b, 6);
  }
  box(R, 33, 4, 34, 20, b, 6);
  slit(R, 39, 6, 22, 8, C.gunD, .94);
  panel(R, [18, 15, 82, 15, 73, 57, 27, 57], a, 5);
  panel(R, [33, 19, 67, 19, 71, 39, 50, 48, 29, 39], k === 2 ? b : shade(a, .13));
  seal(R, m, 50, 31, 10, a);
  box(R, 23, 49, 54, 10, C.leather);
  buckle(R, 50, 54, b);
  if (k === 0 || k === 3) for (const x of [22, 61]) snap(R, x, 47, b, 17, 19);
});

plate('kw_coat', 103, 4, (R, a, b, k, m) => {
  const arm = k >= 2 ? 80 : 53;
  for (const side of [-1, 1]) {
    const x = 51 + side * 29;
    R.tube(P().m(x, 22).l(x + side * 10, arm), a, 17);
    box(R, x + side * 10 - 9, arm - 5, 18, 9, b, 2);
  }
  panel(R, [21, 17, 39, 9, 63, 9, 81, 17, 75, 51, 81, 91, 21, 91, 27, 51], a, 6);
  slit(R, 50, 17, 3, 74);
  for (const s of [-1, 1]) {
    panel(R, [51, 32, 51 + s * 19, 18, 51 + s * 12, 5, 51 + s * 4, 9], b, 2);
    if (k & 1) snap(R, s === -1 ? 26 : 57, 59, b, 18, 23);
  }
  if (k === 2) box(R, 24, 58, 54, 9, b);
  else if (k === 3) panel(R, [27, 31, 48, 39, 48, 50, 27, 43], b);
  else ribs(R, 32, 37, 4, 4, 12, b);
  seal(R, m, 64, 39, 10, a);
});

plate('kw_stave', 100, 4, (R, a, b, k, m) => {
  const l = k === 0 ? 20 : 13;
  for (const x of [24, 60]) box(R, x, 5, 16, 35, b);
  if (k === 2) for (const x of [4, 69]) box(R, x, 9, 27, 26, b, 8);
  R.part(P().m(l + 6, 16).l(94 - l, 16).q(107 - l, 51, 93 - l, 91)
    .q(50, 100, l + 7, 91).q(l - 7, 48, l + 6, 16).z(), a, { d: 7 });
  for (const t of [-2, -1, 0, 1, 2]) {
    R.line(P().m(50 + t * 9, 20).q(50 + t * 16, 54, 50 + t * 9, 91), OUTLINE, 2, { a: .56 });
  }
  for (const y of k === 3 ? [24, 50, 75] : [27, 69]) {
    R.tube(P().m(l, y).q(50, y + 10, 100 - l, y), b, 9);
    dot(R, l + 8, y + 2, 2.5, C.steelL);
  }
  seal(R, m, 50, k === 3 ? 39 : 51, 12, a);
  if (k === 1) buckle(R, 50, 74, b);
});

plate('kw_mail', 100, 4, (R, a, b, k, m) => {
  brace(R, a, b, k);
  panel(R, [24, 23, 76, 23, 78, 76, 50, 94, 22, 76], shade(a, -.18), 5);
  const thread = P(), light = P();
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5 - (j % 2); i++) {
    const x = 29 + 10.5 * i + (j % 2) * 5, y = 31 + j * 8.5;
    thread.m(x - 5, y).q(x, y + 12, x + 5, y);
    light.m(x - 5, y).l(x - 3, y + 3);
  }
  R.line(thread, b, 2.6);
  R.line(light, C.bone, 1.4, { a: .54 });
  R.tube(P().m(26, 19).l(48, 45).l(74, 19), C.leather, 8);
  seal(R, m, 49, 45, 11, a);
  if (k === 1 || k === 3) box(R, 17, 66, 66, 11, b);
  if (k === 3) buckle(R, 50, 71, a);
});

// Head protection. The open shells face right. Closed visors are shown head-on.
function chin(R, x, y, b) {
  R.tube(P().m(x, y).q(x + 6, 113, x + 39, 81).l(x + 47, y - 5), C.leather, 5.6);
  buckle(R, x + 24, 88, b);
}

function shell(R, a, b, k) {
  R.part(P().m(8, 68).c(5, 34, 17, 10, 49, 10).c(79, 10, 91, 28, 94, 54)
    .l(67, 56).q(54, 57, 50, 77).l(22, 80).q(9, 79, 8, 68).z(), a, { d: 6 });
  R.tube(P().m(9, 57).q(54, 44, 93, 50), b, 7);
  if (k & 1) R.tube(P().m(17, 36).q(28, 9, 64, 15), b, 6);
  else ribs(R, 23, 32, 4, 5, 10, OUTLINE, -3);
  dot(R, 20, 69, 3.6, C.steelL);
}

plate('kw_lamp', 114, 4, (R, a, b, k, m) => {
  chin(R, 28, 68, b);
  shell(R, a, b, k);
  seal(R, m, 39, 56, 12, a);
  const count = k === 0 ? 1 : k === 2 ? 3 : 2, y = k === 3 ? 58 : 29;
  R.tube(P().m(47, 14).q(68, 6, 79, 25).l(85, y), C.gunD, 8);
  box(R, 69, y - 10, 31, 23, b);
  if (k === 3 || (k === 2 && m === 'flame')) {
    panel(R, [58, 43, 85, 42, 94, 80, 69, 90, 52, 70], C.gunD, 8);
    ribs(R, 71, 75, 4, 4, 7, C.steelL, 2);
  }
  const r = [0, 15, 11, 9][count];
  for (let i = 0; i < count; i++) {
    const x = count === 3 && i === 1 ? 76 : 94;
    lens(R, x, y + (i - (count - 1) / 2) * (count === 3 ? 13 : 21), r, k === 3 ? C.teal : C.goldL);
  }
});

plate('kw_face', 100, 4, (R, a, b, k, m) => {
  box(R, 5, 31, 90, 38, shade(a, -.18), 9);
  R.part(P().m(12, 63).l(12, 39).c(12, -6, 88, -6, 88, 39).l(88, 63)
    .q(79, 93, 50, 94).q(21, 93, 12, 63).z(), a, { d: 6 });
  const t = k === 1 ? 49 : 55;
  panel(R, [12, 35, 88, 35, 84, t, 50, t + 6, 16, t], C.gunD, 5);
  panel(R, [19, 39, 81, 39, 78, t - 3, 50, t, 22, t - 3], k === 0 ? C.steelD : C.teal, 2, 1);
  glint(R, P().poly([30, 40, 44, 40, 35, t - 3, 24, t - 4]), .38);
  if (k === 2) box(R, 45, 32, 10, 33, b);
  if (m === 'moon') for (const x of [35, 65]) lens(R, x, 44, 10);
  if (k === 3) for (const x of [13, 66]) box(R, x, 51, 21, 26, shade(b, -.14), 6);
  panel(R, [26, 66, 50, t + 3, 74, 66, 68, 83, 50, 92, 32, 83], b);
  ribs(R, 37, 67, 6, 5, k === 1 ? 8 : 14, OUTLINE);
  for (const x of [20, 80]) dot(R, x, 40, 2.6, C.steelL);
  seal(R, m, 50, 22, 10, a);
});

plate('kw_brim', 126, 4, (R, a, b, k, m) => {
  chin(R, 40, 51, a);
  if (k === 3) panel(R, [13, 54, 51, 43, 40, 89, 18, 83], shade(a, -.2));
  R.part(P().m(17, 56).c(25, 2, 81, -6, 92, 54).z(), a, { d: 6 });
  if (k === 1) R.tube(P().m(32, 24).q(58, 6, 80, 31), b, 7);
  box(R, 19, 41, 74, 15, b, 6);
  const tip = [60, 52, 44, 62][k];
  R.part(P().m(7, 54).q(50, 45, 118, tip - 3).q(125, tip + 2, 116, tip + 7)
    .q(58, 68, 9, 64).q(2, 60, 7, 54).z(), shade(a, -.14), { d: 3 });
  if (k === 2) lens(R, 90, 59, 7);
  for (const x of [27, 38]) dot(R, x, 48, 2.5, C.steelL);
  seal(R, m, 64, 34, 12, a);
});

plate('kw_bell', 99, 4, (R, a, b, k, m) => {
  const y = k === 2 ? 16 : 8;
  chin(R, 27, 64, b);
  R.part(P().m(7, 66).c(21, 42, 4, y, 50, y).c(94, y, 79, 43, 92, 66)
    .q(52, 82, 7, 66).z(), a, { d: 6 });
  for (const s of [-1, 1]) R.line(P().m(50 + s * 9, y + 1).q(50 + s * 22, 33, 50 + s * 23, 61), shade(a, -.52), 2.4);
  R.tube(P().m(9, 62).q(49, 75, 90, 62), b, 10);
  if (k === 1) snap(R, 8, 43, C.leather, 22, 28);
  if (k === 2) box(R, 26, 10, 48, 11, b, 4);
  if (k === 3) box(R, 45, 4, 11, 61, b, 5);
  seal(R, m, 50, 40, 13, a);
});

plate('kw_ears', 110, 4, (R, a, b, k, m) => {
  chin(R, 32, 59, b);
  shell(R, a, b, k);
  R.tube(P().m(48, 12).q(29, 31, 32, 62), C.gunD, 7);
  if (k === 1 || k === 3) R.tube(P().m(25, 62).l(45, 80).l(79, 78), C.steelD, 3);
  if (k === 1 || k === 3) box(R, 72, 73, 17, 10, C.rubber, 5);
  if (k === 2) {
    box(R, 12, 37, 39, 47, C.gunD, 11);
    box(R, 16, 41, 31, 39, b, 9);
  } else {
    dot(R, 32, 61, 22, C.gunD);
    dot(R, 32, 61, 17, b);
  }
  if (k === 3) R.tube(P().m(14, 58).l(8, 10), C.steelD, 4);
  seal(R, m, 32, 61, 11, b);
});

// Goggles, a field viewer, listening dishes and a cloth filter.
plate('kw_night', 156, 4, (R, a, b, k, m) => {
  const dark = k >= 2;
  R.tube(P().m(13, 59).q(3, 10, 64, 15).l(104, 15).q(147, 16, 143, 58), shade(a, -.26), 12);
  for (const x of [5, 131]) box(R, x, 43, 20, 30, b, 4);
  panel(R, [13, 32, 143, 32, 143, 76, 101, 82, 78, 67, 55, 82, 13, 76], a, 9);
  for (const x of [45, 111]) {
    if (dark) {
      if (k === 3) box(R, x - 26, 18, 52, 48, shade(a, -.2), 12);
      dot(R, x, 60, 30, b, 5);
      lens(R, x, 60, 25, k === 2 ? C.teal : '#3e8580');
    } else {
      box(R, x - 27, 38, 54, 35, C.gunD, 8);
      box(R, x - 23, 41, 46, 28, k ? C.amber : C.blue, 6);
      glint(R, P().poly([x - 8, 42, x + 7, 42, x - 7, 67, x - 19, 67]), .37);
    }
  }
  seal(R, m, 78, 31, 11, a);
  if (k === 1) box(R, 68, 50, 20, 8, b);
});

plate('kw_scope', 176, 4, (R, a, b, k, m) => {
  const hot = k > 1, r = hot ? 39 : 31;
  R.tube(P().m(30, 61).q(34, 93, 91, 89).l(127, 75), C.leather, 6);
  box(R, 4, 28, 33, 46, C.gunD, 12);
  box(R, 17, 36, 60, 31, b, 4);
  box(R, 37, 23, 81, 56, a, 9);
  box(R, 42, 16, 24, 11, C.steelD);
  ribs(R, 46, 18, 4, 5, 7);
  seal(R, m, 66, 50, 16, a);
  if (k & 1) box(R, 81, 11, 38, 18, b, 5);
  box(R, 90, 51 - r, 45, 2 * r, b, 9);
  ribs(R, 96, 60 - r, 5, 5, r * 2 - 17);
  dot(R, 131, 51, r, a, 6);
  lens(R, 131, 51, r - 6, hot ? C.rust : C.blue);
  if (hot) {
    dot(R, 134, 53, 12, C.flare, 3);
    dot(R, 136, 51, 6, C.goldL);
    if (m === 'ring') lens(R, 105, 28, 15, C.teal);
  } else {
    R.line(P().m(115, 51).l(147, 51).m(131, 35).l(131, 67), C.bone, 2);
  }
});

plate('kw_dish', 128, 4, (R, a, b, k, m) => {
  const y = k & 1 ? 62 : 53;
  R.tube(P().m(25, y).c(19, -6, 100, -6, 100, y), C.steelD, 9);
  R.tube(P().m(36, 24).q(61, -2, 87, 23), b, 15);
  box(R, 78, y - 19, 31, 41, shade(a, -.2), 9);
  R.part(P().ell(104, y, 14, 24), b);
  dot(R, 33, y, 29, C.gunD);
  dot(R, 30, y, 24, a, 6);
  if (k === 2) {
    for (const x of [11, 17, 23, 29, 35, 41]) slit(R, x, y - 13, 2, 26);
    box(R, 51, 45, 48, 15, shade(b, -.15), 6);
  } else {
    R.line(P().circ(30, y, 19), b, 3);
  }
  seal(R, m, 30, y, 13, a);
  if (k & 1) {
    R.tube(P().m(41, y + 7).q(60, 97, 95, 83), C.gunD, 5);
    box(R, 84, 77, 25, 13, b, 5);
  }
  if (k === 3) {
    box(R, 54, 35, 55, 21, C.gunD);
    lens(R, 70, 51, 13, m === 'moon' ? C.teal : C.glass);
  }
});

plate('kw_mask', 118, 4, (R, a, b, k, m) => {
  R.tube(P().m(22, 66).c(-10, -9, 125, -9, 96, 66), shade(a, -.14), 8);
  panel(R, [7, 34, 56, 19, 111, 35, 99, 77, 58, 94, 18, 76], a, 10, 5);
  if (k & 1) {
    box(R, 16, 20, 85, 32, b, 7);
    box(R, 21, 24, 75, 23, C.gunD, 6);
    glint(R, P().poly([39, 25, 61, 25, 48, 46, 29, 46]), .35);
  } else {
    for (let j = 0; j < 3; j++) {
      const y = 36 + j * 10;
      R.line(P().m(20, y).l(58, y + 14).l(97, y), b, 3);
    }
  }
  if (k >= 2) for (const x of [21, 97]) {
    dot(R, x, 67, 16, C.gunD);
    dot(R, x, 67, 12, b);
    ribs(R, x - 7, 61, 4, 5, 12);
  }
  seal(R, m, 58, 68, 15, a);
});

// Rigs. Variants two and three have a hard plate beneath the webbing.
function carrier(R, a, b, k, w) {
  for (const x of [21, w - 37]) {
    box(R, x, 5, 16, 63, shade(a, -.13), 6);
    box(R, x - 1, 19, 18, 7, b, 2);
    slit(R, x + 3, 21, 10, 3);
  }
  if (k < 2) return;
  panel(R, [18, 24, w - 18, 24, w - 8, 52, w - 11, 78, w / 2, 95, 11, 78, 8, 52], C.steelD, 5);
  panel(R, [25, 16, w - 25, 16, w - 19, 33, w / 2, 55, 19, 33], a, 5);
  if (k === 3) box(R, w / 2 - 12, 6, 24, 16, b);
  for (const x of [28, w - 28]) dot(R, x, 29, 2.7, C.steelL);
}

plate('kw_drawer', 124, 4, (R, a, b, k, m) => {
  carrier(R, a, b, k, 124);
  box(R, 6, 35, 112, 52, C.leather, 6);
  box(R, 10, 32, 104, 54, a, 6);
  const count = k & 1 ? 2 : 3, step = 45 / count;
  for (let i = 0; i < count; i++) {
    const y = 37 + i * step;
    box(R, 14, y, 61, step - 2, i === 0 ? b : shade(a, -.12), 2, 2);
    R.tube(P().m(36, y + 4).l(36, y + 8).l(53, y + 8).l(53, y + 4), C.brass, 3);
  }
  box(R, 81, 36, 29, 45, shade(a, -.16));
  seal(R, m, 95, 56, 13, b);
  slit(R, 86, 73, 19, 3, C.bone);
});

plate('kw_belt', 166, 4, (R, a, b, k, m) => {
  if (k >= 2) {
    carrier(R, a, b, k, 140);
    box(R, 130, 20, 14, 48, b);
  } else {
    R.tube(P().m(8, 57).c(26, 10, 140, 10, 158, 57), shade(a, -.3), 13);
  }
  box(R, 5, 41, 156, 31, a, 8);
  box(R, 5, 51, 156, 12, b, 3);
  for (const x of [16, 41, 101, 126]) {
    const y = ((x < 64) === !!(k & 1)) ? 28 : 35;
    snap(R, x, y, a, 23, 51);
    R.fill(P().rr(x + 3, y + 30, 17, 7, 1), b);
  }
  box(R, 67, 41, 31, 34, C.steelL);
  seal(R, m, 82, 58, 13, a);
});

plate('kw_vest', 111, 4, (R, a, b, k, m) => {
  carrier(R, a, b, k, 111);
  for (const left of [true, false]) {
    const x = left ? 10 : 58;
    panel(R, [x + 5, 31, x + 37, 31, x + 44, 85, x + 1, 89], shade(a, -.18), 4);
    for (const y of [37, 47, 57]) R.fill(P().rr(x + 4, y, 33, 5, 1), b);
    snap(R, x, 62, a, 21, 29);
    snap(R, x + 22, 62, b, 21, 29);
  }
  for (const y of [40, 55]) box(R, 44, y, 22, 6, C.gunD, 2);
  if (k & 1) snap(R, 12, 34, C.leather, 22, 22);
  seal(R, m, 78, 43, 13, a);
});

plate('kw_pouch', 97, 4, (R, a, b, k, m) => {
  carrier(R, a, b, k, 97);
  box(R, 6, 43, 85, 30, b, 6);
  const count = k & 1 ? 4 : 3, w = 82 / count;
  for (let i = 0; i < count; i++) {
    const x = 8 + i * w, y = 26 + 6 * (i % 2);
    box(R, x + 3, y - 8, w - 8, 38, C.steelD, 5);
    box(R, x + 2, y - 8, w - 6, 6, C.brass);
    snap(R, x, y, i === 1 ? b : a, w - 2, 60);
    slit(R, x + w / 2 - 2, y + 14, 3, 36);
  }
  box(R, 9, 54, 78, 11, C.leather);
  seal(R, m, 49, 59, 13, a);
});

// Luggage. Show the folded shape: narrow tubes, an open rack, a rigid chest and canvas.
function loop(R, x, w, y) {
  R.tube(P().m(x, y + 11).l(x + 4, y).l(x + w - 4, y).l(x + w, y + 11), C.leather, 5);
  box(R, x + 6, y - 3, w - 12, 6, C.gunD, 2);
}

plate('kw_tube', 70, 4, (R, a, b, k, m) => {
  R.tube(P().m(46, 18).c(70, 18, 69, 78, 47, 78), C.leather, 6);
  if (k === 2) for (const x of [8, 44]) box(R, x, 22, 12, 64, shade(b, -.11), 5);
  const w = k === 2 ? 31 : 41, x = 31 - w / 2;
  box(R, x, 8, w, 85, a, 9, 6);
  box(R, x - 2, 8, w + 4, 16, b, 4);
  R.part(P().ell(31, 10, w / 2 + 1, 5), shade(b, .18));
  for (const y of k === 3 ? [27, 64, 81] : [73, 85]) box(R, x - 1, y, w + 2, 7, b, 2);
  if (k === 1) {
    R.tube(P().m(x + 4, 25).l(x + 4, 84), C.leather, 5);
    buckle(R, 18, 67, C.steelD);
  } else ribs(R, 23, 56, 4, 5, 10);
  seal(R, m, 31, 42, 11, a);
});

plate('kw_rack', 106, 4, (R, a, b, k, m) => {
  for (const x of [18, 77]) {
    box(R, x, 4, 10, 91, C.kraft);
    R.tube(P().m(x + 6, 15).q(x + (x < 50 ? -25 : 36), 50, x + 6, 82), C.leather, 6);
  }
  for (const y of [11, 40, 74]) {
    box(R, 12, y, 81, 10, b);
    for (const x of [23, 82]) R.fill(P().circ(x, y + 5, 2.7), C.steelL);
  }
  if (k & 1) {
    box(R, 27, 7, 51, 67, shade(a, -.2), 8);
    for (const x of [31, 69]) box(R, x, 7, 6, 68, C.leather);
  } else {
    R.tube(P().m(23, 19).l(82, 75).m(82, 19).l(23, 75), a, 7);
  }
  box(R, 8, 79, 90, 11, C.kraft);
  if (k >= 2) {
    snap(R, 21, 54, a, 30, 24);
    snap(R, 54, 54, b, 30, 24);
  } else buckle(R, 52, 69, b);
  seal(R, m, 52, 40, 13, a);
});

plate('kw_case', 100, 4, (R, a, b, k, m) => {
  loop(R, 31, 38, 8);
  box(R, 9, 16, 82, 78, shade(a, -.21), 8);
  box(R, 13, 15, 74, 73, a, 5);
  box(R, 10, 13, 80, 24, b, 6);
  if (k === 2) {
    for (const y of [46, 60, 74]) {
      box(R, 28, y, 45, 11, shade(a, -.15), 2, 1);
      slit(R, 43, y + 4, 15, 3);
    }
  } else {
    for (let i = 0; i < 3; i++) slit(R, 30, 59 + i * 8, 40, 3, C.gunD, .52);
  }
  for (const x of [16, 77]) {
    box(R, x, 15, 8, 75, k & 1 ? C.leather : C.steelD);
    buckle(R, x + 4, 37, b);
    if (k === 3 || k === 0) box(R, x - 6, 76, 20, 15, C.steelD, 3);
  }
  seal(R, m, 50, k === 2 ? 28 : 40, 14, a);
});

plate('kw_tent', 98, 4, (R, a, b, k, m) => {
  loop(R, 33, 32, 8);
  box(R, 6, 32, 86, 52, shade(a, -.12), 12);
  for (const x of [6, 76]) box(R, x, 43, 16, 12, b);
  box(R, 15, 21, 68, 70, a, 15);
  panel(R, [13, 17, 85, 17, 83, 43, 49, 54, 15, 43], shade(a, .12), 8, 4);
  if (k & 1) {
    snap(R, 18, 55, b, 28, 31);
    snap(R, 52, 55, b, 28, 31);
  } else {
    box(R, 22, 55, 54, 27, shade(a, -.16), 6);
    slit(R, 30, 62, 38, 3, C.steelL);
  }
  if (k >= 2) {
    box(R, 6, 9, 86, 22, b, 10);
    R.part(P().ell(16, 20, 9, 10), shade(b, -.21));
    R.line(P().m(15, 22).q(12, 13, 20, 19).q(19, 29, 10, 23), C.ink, 1.6);
  }
  for (const x of [25, 67]) {
    box(R, x, 12, 7, 43, C.leather, 2);
    buckle(R, x + 3.5, 46, b);
  }
  seal(R, m, 49, 36, 12, a);
});
