// 渡りの支度 — small fittings, thrown supplies and repair tools. The mating
// end of each muzzle is on the left, the front of each sight on the right.
import { P, C, OUTLINE, shade, glint, mark } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

function panel(R, points, col, r = 3, d = 4) {
  R.part(P().rp(points, r), col, { d });
}

function screw(R, x, y, r = 3) {
  R.fill(P().circ(x, y, r + .9), C.ink);
  R.fill(P().circ(x, y - .3, r), C.steelL);
  R.line(P().m(x - r * .6, y + r * .45).l(x + r * .6, y - r * .45), C.gunD, 1.25);
}

function socket(R, x, y, b) {
  box(R, x, y - 14, 35, 28, C.steelD, 3, 6);
  ribs(R, x + 4, y - 13, 4, 4, 26, C.ink, -3, .72);
  box(R, x + 17, y - 20, 16, 40, b, 3, 6);
  slit(R, x + 20, y - 16, 9, 4);
  slit(R, x + 20, y + 11, 9, 4);
}

// Slotted brake, fabric-wrapped can, and open fork.
plate('kp_fin', 130, 4, (R, a, b, k, m) => {
  const h = [23, 28, 32, 24][k], n = k % 2 ? 2 : 3, lip = k === 2 ? 9 : 4;
  socket(R, 5, 50, b);
  panel(R, [33, 33, 52, 50 - h, 111, 50 - h, 119, 38, 119, 62, 111, 50 + h, 52, 50 + h, 33, 67], a, 4, 8);
  for (let i = 0; i < n; i++) {
    const x = 69 + i * (37 / n), w = 30 / n - 2, lean = k === 1 ? 8 : k === 2 ? -7 : 1;
    const y = 55 - h, end = 45 + h;
    R.fill(P().rp([x, y, x + w, y, x + w + lean, end, x + lean, end], 2), C.ink);
    R.line(P().m(x + 1 + lean, end).l(x + w + lean, end).l(x + w, y + 3), shade(a, .36), 1.5);
  }
  if (k === 3) box(R, 55, 45, 55, 10, b, 2, 2);
  box(R, 109, 26 - lip / 2, 12, 48 + lip, shade(a, -.2), 4, 4);
  R.part(P().ell(121, 50, 5, 21), C.steel, { d: 2 });
  R.fill(P().ell(122, 50, 3, 13), C.ink);
  seal(R, m, 49, 50, 14, b);
  glint(R, P().rr(53, 52 - h, 50, 2, 1), .45);
});

plate('kp_hush', 213, 4, (R, a, b, k, m) => {
  const h = [27, 30, 35, 25][k], y = 50 - h, r = k === 2 ? 17 : 7;
  socket(R, 6, 50, b);
  box(R, 29, y, 175, h * 2, shade(a, -.27), r, 10);
  box(R, 41, y - 2, 141, 2 * h + 4, a, r, 9);
  ribs(R, 187, y + 4, 4, 3.6, h * 2 - 8);
  R.fill(P().ell(203, 50, 5, h * .54), OUTLINE);
  if (k === 1 || k === 3) {
    ribs(R, 86, y, 7, 12, h * 2, C.ink, -20, .5);
    ribs(R, 88, y, 7, 12, h * 2, C.bone, -20, .5);
  } else {
    for (const p of [-12, 0, 12]) slit(R, 103, 48 + p, 53, 5, C.ink, .6);
  }
  for (const x of k === 3 ? [47, 70, 163] : [47, 163]) {
    box(R, x, y - 4, 12, 2 * h + 8, b, 4);
    slit(R, x + 1, y + 8, 10, 3);
  }
  seal(R, m, k === 3 ? 118 : 79, 50, 18, b);
  glint(R, P().rr(52, y + 3, 120, 3, 1.5), .32);
});

plate('kp_hood', 131, 4, (R, a, b, k, m) => {
  socket(R, 5, 50, b);
  const end = [115, 124, 110, 121][k], gap = [13, 18, 10, 22][k];
  const dark = shade(a, -.28);
  panel(R, [47, 31, end - 10, 24, 115, 33, 107, 66, end - 5, 76, 48, 67], dark, 5);
  slit(R, 83, 36, 27, 27, C.ink);
  for (const s of [-1, 1]) {
    const y = 50 + s * gap;
    panel(R, [49, 50 + s * 23, end - 9, y + s * 17, end, y + s * 2,
      end - 6, y - s * 3, 69, 50 + s * 7, 48, 50], a, k === 0 ? 8 : 3, 5);
    R.line(P().m(70, 50 + s * 16).l(end - 12, y + s * 9), b, 3.6);
  }
  if (k === 3) {
    for (const y of [39, 53]) box(R, 52, y, 61, 8, b);
  } else if (k !== 2) box(R, 51, 45, k === 1 ? 70 : 47, 10, b);
  box(R, 33, 24, 32, 52, a, 6, 7);
  seal(R, m, 49, 50, 13, b);
  ribs(R, 39, 27, 5, 5, 6);
});

// A common foot lets a narrow pistol sight read differently from an open
// long-gun sight, even when the two windows share their enamel colour.
function foot(R, x, y, w, a, b) {
  box(R, x + 5, y + 6, w - 10, 12, C.gunD, 2);
  panel(R, [x, y + 3, x + 5, y - 7, x + w - 7, y - 7, x + w, y + 4, x + w - 3, y + 9, x + 1, y + 9], a, 2, 3);
  R.fill(P().circ(x + 10, y + 1, 4).circ(x + w - 10, y + 1, 4), C.ink);
  R.fill(P().circ(x + 10, y, 2.5).circ(x + w - 10, y, 2.5), C.steelL);
  slit(R, x + 20, y - 3, w - 40, 6, b, .85);
}

plate('kp_notch', 103, 4, (R, a, b, k, m) => {
  const y = [22, 13, 8, 19][k], w = [41, 30, 36, 35][k], round = k === 1 ? 24 : 5;
  foot(R, 6, 74, 91, C.gunD, b);
  if (k === 0) {
    for (const x of [10, 66]) {
      panel(R, [x, 65, x + 3, y, x + 17, y, x + 24, 46, x + 24, 65], a, 5, 6);
      dot(R, x + 11, y + 10, 5, C.bone);
    }
    box(R, 47, 38, 9, 25, C.steel, 2);
    dot(R, 51.5, 39, 4, C.flare);
  } else {
    box(R, 52 - w, y, w * 2, 68 - y, a, round, 6);
    box(R, 61 - w, y + 8, 2 * w - 18, 51 - y, C.gunD, round, 3);
    R.fill(P().rr(64 - w, y + 11, 2 * w - 24, 44 - y, round), C.teal);
    glint(R, P().ell(41, y + 18, 8, 3, false, -.5), .55);
    if (k === 2) R.line(P().m(31, 36).l(73, 36), C.bone, 2);
    dot(R, 52, 36, 3.8, C.flare, 1);
  }
  box(R, 12, 58, 79, 12, a, 4);
  seal(R, m, 52, 66, 11, b);
});

plate('kp_bead', 125, 4, (R, a, b, k, m) => {
  const y = [6, 25, 11, 8][k], round = [16, 12, 4, 28][k];
  foot(R, 7, 77, 111, C.steelD, b);
  panel(R, [13, 69, 21, 40, 92, 46, 114, 68], shade(a, -.4), 5, 5);
  box(R, 19, y, 82, 69 - y, a, round, 6);
  R.fill(P().rr(30, y + 8, 60, 53 - y, round), C.ink);
  const win = P().rr(34, y + 11, 52, 46 - y, round);
  R.fill(win, k === 2 ? C.blue : C.teal);
  glint(R, P().rp([35, 50, 35, 12, 74, 12], 2), .22, win);
  const yc = 33 + y * .36;
  if (k === 3 || k === 0) R.line(P().circ(60, yc, 10), k ? C.fog : C.manila, 2.8);
  else R.line(P().m(37, yc).l(83, yc).m(60, yc + 9).l(60, yc - 9), C.bone, 2.2);
  dot(R, 60, yc, 3.2, C.flare, 1);
  box(R, 14, 61, 93, 12, b, 3);
  box(R, 98, 34, 17, 25, C.gun, 4);
  ribs(R, 102, 36, 4, 3, 21, C.steelL);
  seal(R, m, 33, 68, 12, a);
  slit(R, 48, 65, 48, 4, C.gunD);
});

function bell(R, x, y, h, b, col) {
  box(R, x - 17, y - h, 16, 2 * h, b, 4, 6);
  R.part(P().ell(x, y, h * .34, h), C.gunD, { d: 3 });
  R.fill(P().ell(x + 1, y, h * .24, h * .78), col);
  glint(R, P().ell(x, y - h * .3, h * .12, h * .28, false, .18), .68);
}

plate('kp_scope', 236, 4, (R, a, b, k, m) => {
  const r = [26, 33, 27, 38][k], head = k === 2 ? 169 : 153;
  foot(R, 71, 74, 85, C.steelD, b);
  box(R, 22, 31, 170, 29, a, 8, 5);
  panel(R, [head, 31, 190, 46 - r, 214, 46 - r, 214, 46 + r, 190, 46 + r, head, 60], a, 5, 8);
  bell(R, 218, 46, r, b, k === 1 ? C.amber : C.teal);
  box(R, 10, 23, 61, 45, a, 7, 6);
  box(R, 5, 20, 23, 51, C.gunD, 4, 6);
  ribs(R, 9, 25, 4, 5, 41, C.steelL);
  for (const x of [72, 139]) {
    box(R, x, 24, 15, 44, b);
    screw(R, x + 7.5, 46, 3.8);
  }
  box(R, 98, k === 0 ? 18 : 9, 28, 29, C.gun, 3);
  ribs(R, 103, k === 0 ? 20 : 11, 5, 4.3, 9, C.bone);
  dot(R, 112, 45, 20, b, 5);
  seal(R, m, 112, 45, 15, a);
  glint(R, P().rr(32, 26, 33, 3, 1), .34);
  if (k === 2) for (const y of [32, 38]) slit(R, 183, y, 16, 2, b, .88);
});

// Low-light lenses have a green face. The thermal window has an amber ring.
plate('kp_lumen', 166, 4, (R, a, b, k, m) => {
  const heat = k > 1, col = heat ? '#ff9b4f' : '#89e3bd', top = k % 2 ? 8 : 21;
  foot(R, 37, 77, 93, C.gunD, b);
  box(R, 7, 27, 48, 37, C.gunD, 8, 5);
  ribs(R, 12, 32, 5, 4, 27, C.steelL, -2);
  panel(R, [34, 26, 49, top, 95, top, 109, 21, 142, 21, 142, 68, 128, 73, 46, 73, 34, 61], a, 5, 6);
  box(R, 108, 16, 38, 57, shade(a, -.38), 6);
  bell(R, 151, 44, heat ? 34 : 29, b, col);
  box(R, 44, top + 6, 54, 24, C.gunD, 4);
  R.fill(P().rr(48, top + 10, 46, 16, 2), shade(col, -.6));
  R.line(P().m(51, top + 20).l(61, top + 20).l(66, top + 14).l(75, top + 22).l(82, top + 16).l(91, top + 16), col, 2.2);
  if (heat) for (const x of [56, 67, 78]) slit(R, x, 57, 7, 6, C.copper, .92);
  else ribs(R, 57, 54, 6, 5, 10, C.ink, -3);
  seal(R, m, 108, 48, 15, b);
  screw(R, 45, 58);
  glint(R, P().rr(51, top + 1, 39, 2, 1), .5);
});

// The size of the reflector increases with the lamp's reach. A separate
// little coloured spot identifies the laser, including on the paired units.
function clip(R, x, y, w, a) {
  box(R, x + 4, y - 6, w - 8, 15, C.gunD, 2);
  box(R, x, y, w, 13, a, 3, 2);
  screw(R, x + 11, y + 6);
  screw(R, x + w - 11, y + 6);
}

plate('kp_beam', 142, 4, (R, a, b, k, m) => {
  const h = [20, 27, 27, 35][k], x = k === 0 ? 76 : 68, col = k === 0 ? C.manila : k === 3 ? C.fog : C.bone;
  clip(R, 23, 19, 55, b);
  box(R, 6, 40, 95, 36, C.gunD, 9, 6);
  box(R, 21, 35, 68, 46, a, 6, 7);
  ribs(R, 27, 41, 4, 4, 34, OUTLINE, -2);
  panel(R, [x, 38, 102, 58 - h, 121, 58 - h, 121, 58 + h, 102, 58 + h, x, 78], a, k === 2 ? 4 : 9, 6);
  for (const p of k === 3 ? [76, 85, 94] : k === 1 ? [80, 89] : [84]) slit(R, p, 38, 4, 40);
  bell(R, 125, 58, h, b, col);
  seal(R, m, 56, 58, 14, b);
  glint(R, P().rr(25, 37, 38, 2, 1), .45);
});

plate('kp_dot', 134, 4, (R, a, b, k, m) => {
  const col = m === 'drop' ? '#86e993' : m === 'wave' ? '#88e4ff' : C.flare;
  const y = k % 2 ? 52 : 60;
  clip(R, 27, 18, 63, b);
  if (k > 1) box(R, 28, 65, 44, 17, b, 4);
  panel(R, [18, 33, 92, 33, 109, y, 86, y + 16, 18, y + 16, 6, y - 5], a, 6, 6);
  box(R, 71, y - 14, 45, 28, C.gunD, 4);
  ribs(R, 78, y - 12, 5, 4, 24, C.steelL, -2);
  lens(R, 113, y, k === 1 ? 12 : 15, col);
  dot(R, 113, y, 4, C.bone, 1);
  slit(R, 21, 37, 27, 5, b, .86);
  seal(R, m, 52, y - 2, 14, b);
  screw(R, 24, y + 3);
});

plate('kp_duo', 145, 4, (R, a, b, k, m) => {
  const h = [16, 20, 24, 24][k];
  clip(R, 19, 11, 66, C.steelD);
  box(R, 5, 24, 87, 61, a, 7, 6);
  box(R, 15, 35, 36, 42, shade(a, -.35), 6);
  seal(R, m, 33, 56, 14, b);
  box(R, 54, 25, k === 3 ? 64 : 54, 24, b, 4);
  lens(R, k === 3 ? 119 : 106, 37, 12, C.flare);
  slit(R, 60, 34, 29, 6);
  panel(R, [55, 51, 110, 69 - h, 126, 69 - h, 126, 69 + h, 109, 69 + h, 55, 85], a, 4, 6);
  bell(R, 129, 69, h, b, k === 0 ? C.manila : k === 1 ? C.bone : C.fog);
  ribs(R, 70, 57, k + 4, 5, 22, C.ink, -7);
  glint(R, P().rr(14, 26, 33, 2, 1), .45);
});

// A pair of sloping grip scales, a short upright handle and a loop with a
// real opening. Large areas of negative space stay legible on a one-cell bag.
plate('kp_scale', 100, 4, (R, a, b, k, m) => {
  const heel = [82, 91, 85, 79][k], r = k === 1 ? 13 : 6;
  panel(R, [52, 11, 97, 11, 83, 51, 80, heel + 5, 31, heel + 5], shade(a, -.32), r, 6);
  ribs(R, 68, 48, 4, 4, 24, b, -4);
  panel(R, [31, 6, 79, 6, 68, 27, 53, heel - 10, 58, heel, 6, heel, 13, 53], a, r, 6);
  panel(R, [36, 13, 66, 13, 46, heel - 8, 15, heel - 8], b, r, 2);
  const p = P();
  for (let j = 0; j < 6; j++) {
    const x = 22 + j * 4.5;
    if (k === 0) p.circ(x, 60 + j % 2 * 4, 1.5);
    else p.m(x, 63).l(x + 9, 32);
  }
  if (k === 0) R.fill(p, C.ink);
  else R.line(p, C.ink, 1.5, { a: .56 });
  if (k === 2) for (let j = 0; j < 4; j++) R.line(P().m(32 - j * 2, 36 + j * 6).l(54 - j * 2, 46 + j * 6), C.ink, 1.3);
  seal(R, m, 43, 39, 13, a);
  screw(R, 52, 19);
  screw(R, 31, heel - 12);
  if (k === 3) for (let j = 0; j < 3; j++) box(R, 60 - j * 4, 32 + j * 13, 11, 9, a, 4, 2);
});

plate('kp_peg', 88, 4, (R, a, b, k, m) => {
  const x = [43, 36, 47, 43][k], h = k === 3 ? 77 : 90;
  clip(R, 10, 13, 68, a);
  panel(R, [24, 25, 66, 25, x + 15, 49, x + 19, h - 6, x - 19, h - 6, x - 15, 44], a, k === 2 ? 3 : 11, 7);
  box(R, x - 22, h - 9, 44, 14, shade(a, -.25), 5);
  if (k === 2) R.tube(P().m(x + 11, 72).l(71, 43).l(71, 25), C.steelD, 8);
  if (k === 1) ribs(R, x - 12, 50, 6, 5, 26, b, -2, .87);
  else for (let i = 0; i < (k === 3 ? 2 : 4); i++) slit(R, x - 15, 51 + 7 * i, 30, 3, b, .86);
  box(R, 21, 25, 46, 10, b, 3);
  seal(R, m, 43, 39, 12, a);
  screw(R, x, h - 2, 2.6);
});

plate('kp_loop', 132, 4, (R, a, b, k, m) => {
  const y = [80, 90, 74, 85][k], x = [29, 19, 39, 49][k], r = k === 1 ? 20 : 7;
  const ring = P().rp([10, 20, 124, 20, x + 50, y, x, y], r);
  ring.rp([38, 34, 102, 34, x + 43, y - 15, x + 14, y - 15], r * .55, true);
  R.part(ring, a, { d: 6 });
  clip(R, 9, 12, 114, C.steelD);
  panel(R, [11, 28, 40, 28, x + 23, y - 2, x - 2, y - 2], b, 8, 4);
  seal(R, m, 24 + (x - 10) * .35, 43, 12, a);
  R.line(P().m(x + 12, y - 6).l(x + 39, y - 6), C.bone, 2, { a: .5 });
  screw(R, x + 45, y - 9);
  if (k === 2) box(R, 85, 25, 32, 14, b);
  else box(R, x + 2, y - 4, 39, 8, b, 3);
});

// Shoulder pads are on the left throughout. The three families differ in
// frame, lower edge and cheek rest, not just in their trim.
function pad(R, x, top, bottom, a) {
  panel(R, [x, top, x + 12, top - 3, x + 20, bottom - 2, x + 4, bottom], a, 5, 4);
  for (let y = top + 7; y < bottom - 4; y += 9) slit(R, x + (y - top) * .07, y, 10, 3);
}

plate('kp_pipe', 198, 4, (R, a, b, k, m) => {
  const x = [76, 103, 62, 89][k], top = k === 1 ? 10 : 20;
  box(R, 33, 27, 154, 24, C.steelD, 8, 5);
  box(R, 171, 19, 22, 38, shade(a, -.32), 4);
  box(R, 167, 22, 9, 32, b, 3);
  glint(R, P().rr(x, 30, 159 - x, 3, 1), .5);
  ribs(R, 116, 42, 9, 5, 7, C.ink);
  R.tube(P().m(28, 83).l(x + 29, 48), shade(a, -.32), k === 3 ? 8 : 13);
  panel(R, [10, 20, 25, top, x, top, x + 12, 26, x + 12, 53, x - 14, 55, 28, 85, 16, 85], a, 6, 6);
  if (k === 2) box(R, 21, 12, 55, 14, b, 5);
  else box(R, 19, top - 5, x - 19, 10, b, 4);
  pad(R, 5, 16, 92, C.rubber);
  seal(R, m, 45, 41, 15, b);
  screw(R, x + 2, 35);
  box(R, x - 6, 54, 22, 10, b, 4);
  screw(R, 182, 38, 4);
});

plate('kp_plank', 188, 4, (R, a, b, k, m) => {
  const h = [82, 91, 76, 87][k], x = [95, 69, 116, 92][k];
  box(R, 143, 23, 39, 32, C.gunD, 5);
  panel(R, [10, 19, 71, 10, 92, 21, 163, 21, 163, 57, 131, 50, x, 57, 31, h, 16, h], a, 9, 7);
  const face = P().m(26, 28).q(65, 18, 95, 29).l(140, 29).l(143, 40).q(80, 40, 32, h - 17).z();
  R.part(face, b, { d: 3 });
  for (let j = 0; j < 3; j++) R.line(P().m(24, 57 + j * 8).q(75, 28 + j * 6, 125, 34 + j * 2), C.ink, 1.6, { a: .33, clip: face });
  if (k === 0) box(R, 110, 23, 15, 29, C.leather);
  else if (k === 2) box(R, 26, 9, 66, 15, shade(a, -.35), 6);
  else slit(R, 76, 32, 40, 5, C.ink, .68);
  pad(R, 6, 17, h + 4, shade(a, -.5));
  seal(R, m, 49, 41, 16, a);
  screw(R, 153, 36, 4);
  screw(R, 173, 40);
  box(R, 89, 52, 15, 13, C.steelD);
  slit(R, 92, 58, 9, 3);
});

plate('kp_brace', 207, 4, (R, a, b, k, m) => {
  const y = [32, 23, 38, 29][k], end = [103, 159, 130, 185][k];
  R.tube(P().m(21, y).l(184, y).l(184, y + 14).l(end, y + 14).l(25, 83), C.steelD, 13);
  R.tube(P().m(21, y - 2).l(179, y - 2), a, 9);
  if (k === 1 || k === 3) R.tube(P().m(63, y).l(52, 73), a, 8);
  if (k === 2) R.tube(P().m(25, 75).q(77, 65, 122, 44), b, 6);
  box(R, 27, y - 13, k === 3 ? 82 : 58, 25, b, 8, 5);
  ribs(R, 36, y - 9, 6, 6, 18, C.ink, -4);
  pad(R, 6, 14, 92, a);
  box(R, 168, y - 17, 31, 50, a, 6);
  dot(R, 169, y + 8, 17, b, 4);
  seal(R, m, 169, y + 8, 13, a);
  for (const yy of [y - 8, y + 24]) screw(R, 190, yy);
  screw(R, 25, 80, 4);
});

// Small parts on the workbench: a bent latch, a spring on a spindle and
// a wheel with cut-out teeth. Deep bores catch the light along their top edge.
plate('kp_latch', 109, 4, (R, a, b, k, m) => {
  const x = [24, 40, 21, 34][k], y = k === 3 ? 40 : 26;
  R.tube(P().m(17, 22).l(13, 43).l(40, 53), C.steel, 8);
  panel(R, [12, 13, 47, 10, 56, 18, 99, 18, 95, y + 15, 75, y + 9, 61, 57,
    22, 51, 28, 36, 11, 32], a, 4, 5);
  R.part(P().m(40, 42).l(63, 46).q(x + 36, 85, x, 94).l(x - 6, 88).q(x + 28, 73, 40, 42).z(), b, { d: 4 });
  slit(R, 23, 18, 18, 6, C.ink);
  box(R, 67, 25, 35, 12, C.steelD, 3);
  ribs(R, 72, 27, 5, 5, 8, C.bone, 1);
  dot(R, 48, 40, 20, b, 4);
  seal(R, m, 48, 40, 14, a);
  screw(R, 88, 31);
  if (k % 2) box(R, 71, 7, 20, 13, b, 3);
});

plate('kp_spring', 137, 4, (R, a, b, k, m) => {
  const r = [20, 15, 26, 21][k], n = 5 + k;
  box(R, 6, 37, 121, 26, C.steelD, 8);
  glint(R, P().rr(14, 41, 106, 4, 2), .55);
  box(R, 8, 50 - r - 6, 15, 2 * r + 12, a, 5);
  const coil = P();
  for (let i = 0; i < n; i++) {
    const x = 26 + i * (72 / n);
    coil.m(x, 50 + r).c(x - 2, 48, x + 1, 50 - r, x + 11, 50 - r);
  }
  R.tube(coil, k === 2 ? C.brass : shade(b, .19), 6);
  box(R, 102, 50 - r - 2, 27, 2 * r + 4, a, 6);
  seal(R, m, 114, 50, 13, a);
  for (const p of [-12, 12]) screw(R, 15, 50 + p, 2.6);
  if (k === 3) {
    box(R, 30, 72, 63, 13, a);
    ribs(R, 36, 75, 6, 9, 7, b, -2);
  }
});

plate('kp_cam', 104, 4, (R, a, b, k, m) => {
  const wheel = [], n = 7 + k;
  for (let i = 0; i < n * 4; i++) {
    const t = (i - .5) * Math.PI / (n * 2), r = i % 4 < 2 ? 46 : 37;
    wheel.push(52 + Math.cos(t) * r, 50 + Math.sin(t) * r);
  }
  const holes = P();
  for (let i = 0; i < 3 + k; i++) {
    const t = i * Math.PI * 2 / (3 + k);
    holes.circ(52 + Math.cos(t) * 26, 50 + Math.sin(t) * 26, 5, true);
  }
  R.part(P().rp(wheel, 2), a, { d: 5 });
  R.part(P().circ(52, 50, 34).circ(52, 50, 17, true), b, { d: 4 });
  R.line(holes, C.steelL, 2.5, { a: .65 });
  R.fill(holes, C.ink);
  dot(R, 52, 50, 17, C.gunD, 3);
  seal(R, m, 52, 50, 14, a);
  if (k % 2) screw(R, 52, 24);
  glint(R, P().ell(33, 21, 9, 1.4, false, -.5), .55);
});

// The stamped signs on the three containers double as a quick indication
// of contents: a sunburst for a flash, a star for a flare, sound for a decoy.
function tab(R, x, y, col) {
  R.part(P().circ(x, y, 10).circ(x, y, 6, true), C.steelL, { d: 1.6 });
  box(R, x + 6, y - 3, 23, 6, col, 2, 1);
}

plate('kp_shell', 92, 4, (R, a, b, k, m) => {
  const flash = m === 'sun' || m === 'star4', r = [25, 14, 20, 8][k], w = [34, 30, 36, 28][k];
  tab(R, 21, 16, C.steel);
  box(R, 34, 8, 27, 25, C.gunD, 4);
  box(R, 47 - w, 25, 2 * w, 69, a, r, 8);
  if (flash) {
    for (const y of [36, 78]) {
      box(R, 44 - w, y - 3, 2 * w + 6, 9, C.bone, 3);
      for (let i = 0; i < 5; i++) slit(R, 21 + 11 * i, y - 1, 7, 5);
    }
    box(R, 48 - w, 51, w * 2 - 2, 16, b, 2);
  } else {
    for (const y of [42, 56, 70]) slit(R, 49 - w, y, w * 2 - 4, 4);
    for (const x of [33, 56]) slit(R, x, 30, 4, 58);
    slit(R, 19, 34, 6, 43, b, .6);
  }
  seal(R, m, 45, 60, 16, flash ? C.amber : b);
  panel(R, [32, 6, 62, 6, 85, 32, 85, 67, 78, 66, 76, 35, 58, 14, 32, 14], flash ? C.gold : C.steel, 3, 2);
  screw(R, 43, 10);
});

plate('kp_can', 87, 4, (R, a, b, k, m) => {
  const sound = m === 'note', flare = m === 'star', y = [21, 26, 17, 23][k];
  if (sound) {
    R.tube(P().m(26, 32).l(14, 7), C.ink, 5);
    dot(R, 14, 7, 3, C.steel);
    box(R, 51, y - 10, 16, 12, b);
  } else if (flare) box(R, 29, 6, 30, y, C.rust, 5);
  else {
    box(R, 41, 11, 15, y - 7, C.steelD, 3);
    tab(R, 29, 14, b);
  }
  const x = k === 2 ? 17 : 11, w = 87 - 2 * x;
  box(R, x, y, w, 92 - y, a, k === 3 ? 10 : 5, 10);
  for (const t of [y, 87]) box(R, x - 2, t, w + 4, 8, flare ? C.flare : C.steel, 3);
  if (sound) {
    box(R, x + 6, 35, w - 12, 46, C.gunD, 5);
    for (let i = 0; i < 5; i++) slit(R, x + 9, 40 + 8 * i, w - 18, 3, C.steel, .85);
    if (k === 2) {
      box(R, 26, 26, 31, 11, C.rubber, 2);
      for (const p of [29, 38, 47]) slit(R, p, 29, 7, 5, C.fog, .92);
    } else dot(R, 63, 32, 3, C.flare);
  } else {
    box(R, x + 1, 43, w - 2, 28, b, 2, 2);
    if (flare) for (const p of [38, 74]) slit(R, x, p, w, 4, C.bone, .95);
    else ribs(R, x + 9, 75, k === 2 ? 6 : 8, 6, 8, C.ink, -3);
  }
  seal(R, m, 43, 57, 15, flare ? C.rust : a);
  glint(R, P().rr(x + 4, y + 3, 3, 82 - y, 1), .36);
});

plate('kp_pot', 96, 4, (R, a, b, k, m) => {
  const fire = m === 'flame', flare = m === 'star';
  const accent = fire ? C.copper : flare ? C.flare : C.olive;
  const neck = [39, 29, 46, 35][k], w = k === 2 ? 27 : 36;
  if (fire) {
    R.tube(P().m(47, 27).q(64, 6, 83, 11), C.bone, 6);
    R.line(P().m(76, 10).l(84, 11), C.rust, 5);
  } else if (flare) box(R, 35, 6, 26, 16, C.flare);
  else tab(R, 23, 14, C.steel);
  box(R, 33, 15, 30, neck, a, 5);
  box(R, 28, 13, 40, 13, b, 4);
  ribs(R, 33, 15, 7, 5, 9);
  const jar = P().rp([33, neck - 7, 63, neck - 7, 48 + w, neck + 7, 44 + w, 94, 52 - w, 94, 48 - w, neck + 7], k === 1 ? 7 : 14);
  R.part(jar, a, { d: 9 });
  R.fill(P().rect(10, 53, 76, 27), accent, { clip: jar });
  for (const p of [49, 80]) R.fill(P().rect(10, p, 76, 4), b, { clip: jar });
  glint(R, P().rr(55 - w, neck + 7, 5, 73 - neck, 2), .38, jar);
  seal(R, m, 48, 66, 16, accent);
});

// Fabric cases show what is tucked into the outer pocket. The metal tray
// holds a fan of keys for the locksmith, a clamp and guide for the gunsmith.
plate('kp_kit', 120, 4, (R, a, b, k, m) => {
  const brushKit = m === 'gear' || m === 'bolt', y = [32, 25, 33, 28][k];
  const dark = shade(a, -.3);
  R.tube(P().m(37, y + 2).l(40, 10).l(77, 10).l(82, y + 2), C.leather, 8);
  box(R, 10, y - 4, 99, 96 - y, dark, 10, 6);
  box(R, 6, y, 108, 94 - y, a, k === 2 ? 15 : 7, 6);
  box(R, 7, y, 106, 17, b, 5);
  for (const x of [16, 94]) {
    box(R, x, y - 3, 10, 87 - y, dark, 3);
    box(R, x - 2, y + 12, 14, 11, C.brass, 2, 2);
    slit(R, x + 1, y + 16, 8, 4);
  }
  if (m === 'star4' || m === 'drop') {
    panel(R, [37, 64, 21, 37, 49, 21, 69, 58], C.steelL);
    panel(R, [53, 35, 89, 29, 92, 63, 56, 76], C.bone, 5);
    R.line(P().m(59, 40).l(84, 36).l(86, 54), C.copper, 3);
    mark(R, m, 42, 41, 9, C.gun);
  } else if (brushKit) {
    R.tube(P().m(31, 75).l(80, 18), C.steelL, 5);
    R.tube(P().m(42, 76).l(92, 24), C.gunD, 6);
    const brush = P();
    for (let j = 0; j < 6; j++) brush.m(62 + j * 3, 29 - j * 3).l(73 + j * 3, 39 - j * 3);
    R.line(brush, C.manila, 3);
  } else {
    panel(R, [28, 39, 55, 31, 66, 65, 37, 72], C.leather);
    panel(R, [45, 37, 86, 32, 88, 69, 53, 70], C.paper);
    ribs(R, 54, 41, 5, 6, 12, C.steelD, 3);
    if (k % 2 === 0) {
      dot(R, 76, 40, 12, b);
      dot(R, 76, 40, 5, C.rubber);
    }
  }
  box(R, 28, 53, 63, 34, b, 5);
  slit(R, 33, 56, 53, 3);
  ribs(R, 34, 80, 10, 5.8, 3, C.bone, 1);
  seal(R, m, 60, 69, 14, a);
});

plate('kp_vise', 152, 4, (R, a, b, k, m) => {
  const pick = m === 'key', y = k === 3 ? 34 : 25;
  box(R, 7, y, 138, 93 - y, a, 8, 6);
  box(R, 12, y + 5, 128, 82 - y, C.gunD, 5);
  if (pick) {
    const x = [28, 36, 40, 34][k];
    if (k === 2) R.tube(P().m(23, 76).q(7, 10, 85, 32), C.bone, 4);
    for (let j = 0; j < [3, 2, 3, 4][k]; j++) {
      const tx = (k === 1 ? 96 : 69) + j * 23, ty = [9, 18, 29, 49][j];
      const metal = (j + k) % 2 ? C.steelL : C.brass;
      R.tube(P().m(x, 70).l(tx, ty), metal, k === 2 ? 8 : 6);
      panel(R, [tx - 9, ty + 3, tx, ty - 4, tx + 8, ty + 4, tx + 4, ty + 10], metal, 2, 2);
    }
    if (k === 1) {
      panel(R, [16, 60, 51, 46, 69, 60, 37, 83, 19, 79], b, 4);
      ribs(R, 27, 62, 5, 5, 13, C.ink, 7);
    } else R.part(P().circ(x, 67, 22).circ(x, 67, 12, true), b, { d: 4 });
    box(R, 79, 62, 57, 19, a, 4);
    seal(R, m, 108, 71, 14, b);
  } else {
    box(R, 31, 44, 82, 23, C.steelD, 4);
    R.tube(P().m(18, 55).l(136, 55), C.steelL, 7);
    ribs(R, 35, 49, 14, 6, 12, C.ink, -3);
    for (const x of [22, 84 + k * 7]) {
      box(R, x, 16, 22, 63, b, 5);
      box(R, x - 5, 10, 32, 14, a, 3);
      screw(R, x + 11, 64, 4);
    }
    box(R, 127, 35, 9, 43, C.steel, 2);
    seal(R, m, 66, 55, 17, a);
  }
  for (const x of [14, 133]) box(R, x, 80, 7, 15, C.steelL, 2);
});
