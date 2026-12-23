// 潮の記憶 — field supplies. Reuse the familiar silhouettes of everyday products.
// A body colour and a separate colour for caps, lids and ribbons let stores keep their regional designs.
import { P, C, OUTLINE, mark, glint, screw, shade, stitch, crossPts } from './iconkit.js';
import { plate, box, dot, slit, ribs, seal } from './tidepaint.js';

function cross(R, x, y, size) {
  R.fill(P().rr(x - size * .64, y - size * .64, size * 1.28, size * 1.28, 4), C.medteal);
  R.fill(P().rp(crossPts(x, y, size, size * .34), 1), C.bone);
}
function cap(R, x, y, w, h, col) {
  box(R, x, y, w, h, col, 3, 3);
  ribs(R, x + 4, y + 2, Math.floor((w - 6) / 5), 5, h - 4, OUTLINE, 0, .5);
}
function label(R, x, y, w, h, col, m, a) {
  slit(R, x, y, w, h, col, .95);
  mark(R, m || 'wave', x + w * .5, y + h * .5, Math.min(w, h) * .42, a);
}
function ring(R, x, y, col) {
  R.part(P().circ(x, y, 13).circ(x, y, 9, true), col);
}

// Thrown devices. Their silhouettes in flight follow the same categories (thrown.js).
plate('tf_pod', 94, 4, (R, a, b, k, m) => {
  const h = 25 + k * 2, r = 27 + k * 3;
  ring(R, 65, 18, C.steelL);
  box(R, 33, 10, 27, 29, C.gunD);
  const shell = P().ell(46, 59, r, 36);
  R.part(shell, a, { d: 8 });
  const cuts = P();
  for (let y = 35; y <= 85; y += 14) cuts.m(6, y - 4).q(44, y + 2, 86, y - 4);
  for (let i = -2; i <= 2; i++) cuts.m(46 + i * 8, 24).q(46 + i * 20, 66, 46 + i * 8, 91);
  R.line(cuts, OUTLINE, 1.4, { clip: shell, a: .52 });
  R.fill(P().rect(7, 60 - h * .5, 78, h), b, { clip: shell });
  mark(R, m, 46, 59, 11, C.ink);
  R.tube(P().m(34, 8).l(65, 8).l(82, 28).l(86, 62), C.steel, 6);
});
plate('tf_fin', 86, 6, (R, a, b, k, m) => {
  const y = k % 2 ? 15 : 24;
  box(R, 28, 4, 29, 26, C.gunD);
  ring(R, 60, 18, C.steelL);
  R.part(P().rp([20, 48, 67, 48, 80, 88, 55, 78, 37, 78, 7, 89], 3), b);
  box(R, 19, y, 48, 94 - y, a, 10, 6);
  label(R, 19, y + 13, 48, 29, b, m, C.ink);
  slit(R, 21, 78, 44, 6, b);
  ribs(R, 26, 65, k + 2, 5.6, 10, C.bone);
  glint(R, P().rr(24, y + 3, 3, 50, 2), .37);
});
plate('tf_prism', 87, 3, (R, a, b, k) => {
  ring(R, 60, 17, C.brass);
  box(R, 29, 7, 28, 23, C.gunD);
  const casing = P().rp([17, 21, 68, 21, 77, 36, 67, 89, 20, 89, 9, 36], 5);
  R.part(casing, a);
  const slots = P();
  for (let i = 0; i < k + 3; i++) slots.rr(20 + i * (k > 1 ? 10 : 13), 32, 6, 46, 3);
  R.fill(slots, C.ink);
  label(R, 12, 39, 61, 27, b, 'star', C.bone);
  box(R, 16, 84, 53, 11, C.steelD);
});
plate('tf_whistle', 106, 4, (R, a, b, k, m) => {
  const w = k % 2 ? 32 : 27;
  R.tube(P().m(30, 38).q(9, 1, 54, 7).l(81, 15), b, 5);
  box(R, 7, 19, 92, 72, a, 11, 8);
  label(R, 69, 26, 25, 23, b, m, C.ink);
  dot(R, 42, 55, w, C.steelD);
  dot(R, 42, 55, w - 6, C.rubber);
  dot(R, 42, 55, 11 + k, b);
  R.line(P().circ(42, 55, w - 10), C.steel, .9);
  ribs(R, 76, 55, 3, 6, 27);
  slit(R, 18, 15, 17, 7, '#e87d50');
});
plate('tf_flare', 89, 4, (R, a, b, k) => {
  const turn = (k - 1.5) * .14 - .38;
  const T = () => P(turn, 44, 50);
  R.part(T().rr(31, 8, 27, 86, 6), a, { d: 7 });
  R.part(T().rr(29, 5, 31, 21, 4), b);
  R.fill(T().rect(31, 32, 27, 17).rect(31, 76, 27, 8), C.bone);
  R.fill(T().poly([36, 43, 45, 35, 53, 43]), a);
  const stripes = T();
  for (let i = 0; i <= k; i++) stripes.rect(31, 54 + i * 5, 27, 2);
  R.fill(stripes, b);
  glint(R, T().rr(34, 14, 3, 74, 1.5), .43);
});

// Repairs, locks and small tool containers.
plate('tf_tin', 103, 4, (R, a, b, k, m) => {
  const y = 32 - 5 * k;
  box(R, 12, y, 78, 84 - y, a, 6, 7);
  R.part(P().ell(51, 82, 39, 11), shade(a, -.25));
  R.fill(P().rect(13, 62, 76, 19), a);
  R.part(P().ell(51, y, 39, 10), b);
  R.line(P().ell(51, y, 30, 6), C.steelD, 1.1);
  label(R, 14, y + 16, 74, 26, b, m, C.ink);
  ribs(R, 33, 78 - k, 7, 6, 7);
});
plate('tf_vise', 153, 4, (R, a, b, k) => {
  const p = 58 + k * 8;
  box(R, 11, 76, 108, 15, C.steelD);
  box(R, 27, 57, 77, 22, a);
  R.tube(P().m(19, 52).l(136, 52), C.steel, 12);
  ribs(R, 63, 46, 8, 8, 12, C.ink, 5);
  R.part(P().rp([11, 12, 48, 12, 48, 50, 61, 69, 26, 69, 22, 32, 10, 30], 5), a);
  box(R, p, 12, 32, 53, a);
  box(R, p - 4, 8, 15, 27, b);
  box(R, 38, 8, 14, 27, b);
  screw(R, 36, 45, 6);
  R.tube(P().m(133, 21).l(142, 83), b, 8);
  dot(R, 138, 52, 9, C.gunD);
});
plate('tf_probe', 146, 3, (R, a, b, k, m) => {
  R.tube(P().m(18, 65).q(2, 8, 71, 17).q(135, 23, 134, 47), C.rubber, 5);
  box(R, 9, 12, 76, 81, a, 8, 5);
  box(R, 17, 19, 60, 38, C.gunD);
  slit(R, 22, 23, 50, 27, '#95c6af');
  R.line(P().m(24, 39).l(36, 39).l(44, 28).l(52, 46 - k * 4).l(70, 32), C.ink, 1.8);
  seal(R, m, 65, 73, 12, a);
  dot(R, 33, 73, 11, b);
  R.tube(P().m(103, 19).l(109, 56), C.steelL, 7);
  box(R, 103, 44, 36, 48, b, 9);
  ribs(R, 110, 61, 4, 6, 25);
});
plate('tf_comb', 112, 3, (R, a, b, k) => {
  ring(R, 55, 79, b);
  for (let i = -2; i <= 2; i++) {
    const x = 55 + 21 * i, y = 5 + (k + Math.abs(i)) % 3 * 5;
    R.tube(P().m(54 + 9 * i, 70).l(x, y + 4).l(x + 5, y), C.steelL, 4);
  }
  const grips = P();
  for (let i = -2; i <= 2; i++) grips.m(54 + i * 10, 69).l(55 + 15 * i, 42);
  R.tube(grips, a, 10);
  box(R, 20, 62, 70, 19, b, 5);
  screw(R, 30, 71, 4); screw(R, 79, 71, 4);
});

// Field medicine
plate('tf_coil', 106, 6, (R, a, b, k) => {
  const y = k % 2 ? 26 : 17;
  box(R, 20, y, 68, 71, a, 12, 6);
  const end = P().ell(43, y + 35, 35, 36);
  R.part(end, b, { d: 6 });
  const bands = P();
  for (let i = 7; i <= 33; i += k % 3 + 5) bands.circ(43, y + 35, i);
  R.line(bands, shade(b, -.49), .85);
  R.fill(P().circ(43, y + 35, 6), C.rubber);
  R.part(P().rp([43, y + 2, 90, y + 8, 100, y + 61, 61, y + 58], 4), a);
  ribs(R, 54, y + 8, 6, 6, 44, b, 10);
  cross(R, 74, y + 30, 22);
});
plate('tf_pump', 91, 5, (R, a, b, k, m) => {
  const w = 50 + k % 3 * 9, x = 47 - w / 2;
  box(R, 37, 9, 19, 30, C.steelL);
  R.part(P().rp([7, 14, 26, 4, 63, 4, 63, 16, 29, 15, 9, 22], 4), b);
  box(R, x, 29, w, 66, a, k % 2 ? 11 : 5, 6);
  cap(R, 26, 20, 41, 14, C.steelD);
  slit(R, x, 50, w, 26, b);
  cross(R, 46, 63, 25);
  glint(R, P().rr(x + 5, 39, 4, 48, 2), .4);
  mark(R, m, 47, 86, 7, C.bone);
});
plate('tf_pouch', 123, 4, (R, a, b, k, m) => {
  const x = k % 2 ? 13 : 6;
  R.tube(P().m(36, 35).l(36, 9).l(86, 9).l(86, 36), C.rubber, 9);
  const bag = box(R, x, 20, 123 - x * 2, 73, a, 12, 10);
  stitch(R, P().rr(x + 6, 26, 111 - x * 2, 61, 7), bag);
  box(R, x, 26, 123 - x * 2, 31, b, 7);
  slit(R, 20, 39, 84, 8);
  for (const s of [x + 11, 98 - x]) {
    slit(R, s, 22, 14, 64, C.rubber);
    slit(R, s - 2, 48, 18, 10, C.steelL);
  }
  cross(R, 61, 48, 31);
  mark(R, m, 61, 79, 8, b);
});
plate('tf_dual', 150, 5, (R, a, b, k) => {
  R.tube(P().m(112, 24).c(157, 10, 158, 94, 116, 75), C.steel, 5);
  for (const [y, col] of [[12, a], [55, b]]) {
    box(R, 8 + 2 * k, y + 6, 22, 19, C.steelD);
    box(R, 25, y, 95, 32, col, 9, 6);
    glint(R, P().rr(35, y + 5, 60, 4, 2), .55);
    ribs(R, 42, y + 18, 6, 9, 10);
  }
  box(R, 93 - k, 9, 22, 81, C.gunD);
  cross(R, 103 - k, 50, 24);
});

// Meals, skewers, candy, and two sizes of cold drinks.
plate('tf_tray', 130, 5, (R, a, b, k, m) => {
  R.part(P().ell(65, 50, 61, 44), a);
  R.part(P().ell(65, 50, 53, 36), b);
  R.fill(P().ell(65, 50, 49, 32), k === 0 ? C.kraft : C.paper);
  const garnish = P();
  if (k === 0) {
    R.part(P().ell(65, 51, 38, 26, false, -.3), shade(b, -.24));
    R.part(P().ell(64, 50, 30, 19, false, -.3), C.manila);
    ribs(R, 43, 42, 4, 10, 20, C.leather, 9);
  } else if (k === 2) {
    for (const [x, y, color] of [[35, 48, C.olive], [67, 28, C.rust], [90, 55, C.olive], [50, 64, C.copper]]) {
      R.fill(P().ell(x, y, 9, 4, false, .42), color);
    }
    ribs(R, 32, 37, 6, 10, 22, C.gunD, -7);
    ribs(R, 40, 47, 6, 10, 22, C.gunD, 6);
  } else if (k === 4) {
    for (const [x, y, col] of [[49, 38, a], [80, 40, C.bone], [62, 64, C.teal]]) {
      dot(R, x, y, 15, col);
      mark(R, m, x, y, 10, shade(col, -.27));
    }
  } else {
    for (let i = 0; i < 5; i++) garnish.rr(29 + 14 * i, 28 + (i % 2) * 6, 13, 40, 6);
    R.part(garnish, k === 1 ? '#de9064' : C.copper, { d: 5 });
    R.fill(P().m(18, 50).q(54, 61, 101, 45).q(90, 57, 62, 65).l(45, 70).z(), C.pcb);
    ribs(R, 38, 37, 4, 14, 22, C.paper, -5);
  }
  slit(R, 63, 7, 5, 12, C.brass);
});
plate('tf_skewer', 216, 3, (R, a, b, k) => {
  R.tube(P().m(6, 51).l(210, 51), C.manila, 7);
  const cut = P();
  for (let i = 0; i < 4; i++) {
    const x = 18 + i * 34;
    if (k === 2) cut.ell(x + 14, 49, 16, 28, false, .68);
    else cut.rp([x, 25 + 4 * (i % 2), x + 32, 24, x + 31, 76 - i * 2, x + 2, 72], k ? 10 : 4);
  }
  R.part(cut, a, { d: 8 });
  if (k === 1) slit(R, 38, 23, 54, 56, C.pcb);
  ribs(R, 30, 32, 7, 18, 35, k === 2 ? C.leather : C.copper, -6);
  R.line(P().m(23, 32).q(61, 39, 146, 28), b, 2, { a: .68 });
});
plate('tf_soup', 119, 4, (R, a, b, k, m) => {
  R.part(P().m(6, 31).q(11, 85, 60, 87).q(106, 85, 113, 31).z(), a, { d: 8 });
  box(R, 37, 81, 46, 10, a);
  R.part(P().ell(60, 32, 54, 24), C.bone);
  R.fill(P().ell(60, 33, 48, 19), k === 2 ? C.manila : C.kraft);
  if (k % 2) {
    const strips = P();
    for (let i = 0; i < 4; i++) strips.m(29, 30 + i * 4).q(56, 14 + i * 4, 90, 29 + i * 4);
    R.line(strips, C.bone, 2);
  }
  R.fill(P().ell(42, 31, 11, 6, false, .4).ell(82, 40, 12, 6, false, -.3), k ? C.olive : C.pcb);
  R.fill(P().circ(67, 25, 3).circ(51, 39, 4).circ(74, 34, 2), C.rust);
  mark(R, m, 60, 69, 11, b);
});
plate('tf_stack', 131, 4, (R, a, b, k, m) => {
  const y = k === 2 ? 55 : 64;
  for (let i = 0; i < (k === 2 ? 3 : 2); i++) {
    const top = y - i * (k === 2 ? 20 : 30);
    box(R, 5, top, 121, k === 2 ? 26 : 30, i % 2 ? b : a, 6);
    slit(R, 8, top + 3, 115, 4, C.leather);
  }
  box(R, 4, k === 2 ? 8 : 22, 123, 15, a);
  box(R, 44, k === 2 ? 7 : 20, 42, k === 2 ? 78 : 76, C.paper, 3);
  ribs(R, 50, 31, 6, 6, 12, b);
  seal(R, m, 65, 60, 16, a);
});
plate('tf_toast', 129, 2, (R, a, b, k) => {
  for (const [y, col] of [[30, C.kraft], [23, '#628852'], [16, k ? C.copper : C.goldL], [7, b]]) {
    R.part(P().rp([8, y, 121, y + 60, 8, y + 60], 5), col, { d: 6 });
  }
  R.fill(P().poly([15, 17, 97, 60, 15, 60]), C.paper);
  R.fill(P().poly([54, 35, 75, 47, 75, 91, 54, 91]), a);
  ribs(R, 59, 48, 3, 5, 37, b);
});
plate('tf_jelly', 113, 2, (R, a, b, k) => {
  const jelly = P().rp([25, 17, 86, 17, 106, 83, 8, 83], k ? 5 : 15);
  R.part(jelly, a, { d: 7 });
  R.fill(P().ell(63, 60, 32, 12, false, -.44), b, { a: .66, clip: jelly });
  R.part(P().ell(56, 18, 32, 10), shade(a, .23));
  R.fill(P().ell(56, 16, 20, 5), b);
  glint(R, P().poly([27, 28, 33, 30, 23, 76, 15, 74]), .64);
  box(R, 5, 80, 103, 11, C.steelL);
});
plate('tf_bar', 138, 3, (R, a, b, k, m) => {
  box(R, 7, 17, 124, 68, C.paper, 4);
  box(R, 15, 14, 108, 70, a, 6);
  label(R, 26, 26, 59, 45, b, m, shade(a, -.46));
  ribs(R, 100, 25, 3 + k, 4, 47);
  slit(R, 29, 76, 52, 3, C.bone);
});

plate('tf_sip', 94, 5, (R, a, b, k, m) => {
  const x = 24 + k * 10;
  const bag = P().rp([13, 26, x, 17, x + 14, 17, 81, 26, 76, 51, 82, 93, 7, 93, 14, 56], 4);
  R.part(bag, a, { d: 7 });
  R.line(bag, shade(a, -.45), 1, { dash: [2, 4] });
  cap(R, x - 3, 4, 20, 15, b);
  label(R, 17, 35, 55, 39, b, m, shade(a, -.35));
  ribs(R, 15, 84, 11, 6, 7, C.bone);
});
plate('tf_cup', 94, 4, (R, a, b, k, m) => {
  R.part(P().rp([10, 15, 84, 15, 72, 94, 22, 94], 7), a, { d: 8 });
  box(R, 8, 5, 78, 17, b);
  slit(R, 4, 18, 86, 7, C.bone);
  label(R, 18, 35, 58, 35, b, m, shade(a, -.38));
  ribs(R, 26, 75, k + 4, 6, 13);
});
plate('tf_flask', 65, 4, (R, a, b, k, m) => {
  R.tube(P().m(49, 36).q(72, 33, 51, 78), b, 6);
  box(R, 6, 17, 46, 79, a, 7);
  cap(R, 8, 4, 42, 18, b);
  slit(R, 6, 27, 46, 6, C.steelL);
  label(R, 10, 41, 38, 29, b, m, shade(a, -.32));
  ribs(R, 13, 79, k + 3, 6, 9, C.bone);
  glint(R, P().rr(11, 22, 3, 59, 1.5), .44);
});

plate('tf_rings', 115, 1, (R, a, b) => {
  for (const [x, y, r] of [[72, 40, 35], [41, 57, 36]]) {
    R.part(P().circ(x, y, r).circ(x, y, 11, true), b, { d: 6 });
    R.line(P().circ(x, y, r - 3), a, 3, { u: true });
    R.line(P().circ(x, y, 16), C.kraft, 1.5, { u: true });
    R.line(P().m(x, y - 25).l(x + 2, y - 19).m(x - 26, y + 9).l(x - 20, y + 6).m(x + 8, y + 27).l(x + 5, y + 19), C.copper, 1.5);
  }
});
plate('tf_loaf', 135, 2, (R, a, b, k) => {
  const bun = P().m(8, 67).c(2, 9, 119, 3, 127, 58).q(134, 82, 104, 84).l(30, 84).q(8, 81, 8, 67);
  R.part(bun, a, { d: 8 });
  if (k === 0) {
    R.line(P().m(8, 60).q(79, 69, 127, 58), C.kraft, 5);
    R.line(P().m(12, 59).q(79, 67, 124, 57), C.bone, 1.2);
    R.fill(P().ell(39, 70, 6, 4).ell(57, 71, 8, 6).ell(78, 71, 5, 4), b);
  } else {
    R.line(P().m(66, 46).q(65, 36, 50, 45).c(30, 62, 101, 72, 98, 43).c(94, 16, 20, 27, 21, 52).q(23, 76, 98, 71), b, 5, { u: true });
  }
  glint(R, P().ell(44, 30, 18, 4, false, -.33), .5);
});

plate('tf_surg', 172, 1, (R, a, b) => {
  box(R, 6, 22, 156, 62, a, 15, 8);
  box(R, 19, 25, 115, 56, C.gunD, 7);
  for (const y of [42, 64]) {
    R.tube(P().m(37, y).l(112, y), C.steelL, 4);
    R.part(P().circ(35, y, 10).circ(35, y, 6, true), C.steelL);
  }
  box(R, 62, 20, 28, 65, b);
  cross(R, 76, 51, 19);
  R.part(P().ell(148, 53, 18, 32), b);
  ribs(R, 140, 34, 4, 5, 38);
});
