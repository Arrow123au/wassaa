// 潮の記憶 — protective workwear and cargo equipment. Muted green, rust and faded blue, cut from the same sailcloth.
import { P, C, OUTLINE, mark, shade, screw, stitch } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';


function pocket(R, x, y, w, h, a, b, buckle = 1) {
  box(R, x, y, w, h, a, 3);
  box(R, x - .6, y - 2, w + 1.2, h * .45, b, 2, 2);
  if (buckle) {
    slit(R, x + w * .39, y + 1, w * .22, h * .76, C.rubber);
    slit(R, x + w * .33, y + h * .41, w * .34, 4, C.steelL);
  }
}
function vest(kind, n) {
  const sleeve = kind === 'coat', plateArmour = kind === 'lam' || kind === 'shield', rig = kind === 'shield' || kind === 'cable';
  plate('tw_' + kind, 104, n, (R, a, b, k, m) => {
    const f = k % 2 * 3, h = rig ? 81 : 93;
    const coat = P().rp([18, 11, 34, 6, 44, 15, 60, 15, 70, 6, 86, 11, 80, 35, 87, 46, 87 - f, h, 17 + f, h, 17, 46, 24, 35], 4);
    if (sleeve) {
      const right = P().rp([75, 8, 91, 14, 102, 65, 87, 73, 68, 34], 5);
      const left = P().rp([29, 8, 13, 14, 2, 65, 17, 73, 36, 34], 5);
      for (const arm of [left, right]) {
        R.part(arm, shade(a, -.17));
        R.fill(P().rect(0, 44 - f, 104, 7), b, { clip: arm });
      }
      box(R, 33, 4, 38, 15, shade(a, -.24));
    }
    R.part(coat, a, { d: 9 });
    R.fill(P().rr(36, 12, 32, 10, 6), C.ink, { clip: coat });
    const suspenders = P();
    for (const x of [21, 72]) suspenders.rr(x, 9, 11, h - 15, 3);
    R.fill(suspenders, shade(a, -.37), { clip: coat });
    if (plateArmour) {
      const guard = P();
      for (let i = 0; i < (rig ? 3 : 5); i++) {
        const y = 20 + 13 * i, x = i ? 23 - f : 28;
        guard.rp([x, y, 104 - x, y, 106 - x, y + 9, 52, y + 14, x - 2, y + 9], 2);
      }
      R.part(guard, k % 2 ? b : shade(a, .21));
      if (k > 2) R.line(P().m(52, 20).l(52, h - 13), OUTLINE, 1, { a: .65 });
    } else if (sleeve) {
      slit(R, 50, 17, 4, 75, C.rubber);
      pocket(R, 24, 33, 21, 23, a, b);
      if (k % 2) pocket(R, 58, 33, 21, 23, b, a);
      else seal(R, m, 68, 42, 10, a);
      slit(R, 21, 70, 61, 9, b);
      slit(R, 47, 69, 11, 11, C.rubber);
    } else {
      const lace = P();
      for (let i = 0; i < 3; i++) {
        const y = 23 + i * 14;
        lace.m(29, y).l(74, y + 14).m(74, y).l(29, y + 14);
      }
      R.tube(lace, b, k % 2 ? 4 : 6);
    }
    if (rig) {
      box(R, 7, 58, 90, 22, C.rubber);
      const wide = k % 2, n = wide ? 3 : 4, w = 84 / n;
      for (let i = 0; i < n; i++) pocket(R, 11 + i * w, 53 - (i === 0 ? f : 0), w - 3, 33 + f, i % 2 ? b : a, shade(a, .14));
    } else if (!sleeve) {
      box(R, 15, 69 + f, 74, 10, C.gunD);
      box(R, 43, 67 + f, 18, 14, C.steelD, 2);
      slit(R, 46, 71 + f, 12, 5);
    }
    if (!sleeve) seal(R, m, 52, 34, 12, a);
    stitch(R, P().m(23, h - 5).l(81, h - 5), coat);
  });
}
vest('coat', 6);
vest('lash', 5);
vest('lam', 6);
vest('cable', 7);
vest('shield', 5);

plate('tw_tray', 156, 6, (R, a, b, k, m) => {
  const n = 2 + k % 3, step = 146 / n;
  const belt = P().m(22, 51).q(17, 0, 56, 12).l(60, 46).m(96, 46).l(100, 12).q(140, 0, 134, 51);
  R.tube(belt, shade(a, -.26), 12);
  box(R, 3, 41, 150, 33, shade(b, -.25));
  for (let i = 0; i < n; i++) pocket(R, 7 + i * step, 32 + (i % 2) * 5, step - 4, 50, a, b, 1);
  if (k > 2) slit(R, 10, 69, 136, 7, C.bone);
  else seal(R, m, 79, 32, 11, b);
});

function head(kind, n) {
  plate('tw_' + kind, 112, n, (R, a, b, k, m) => {
    const cap = kind === 'cap', bar = kind === 'shutter', h = cap ? 75 : 82, y = 6 + (k % 3) * 4;
    if (!cap) R.tube(P().m(22, 61).q(32, 104, 68, 90).l(87, 67), C.rubber, 7);
    const shell = P().m(8, 63).q(8, y, 50, y).c(89, y, 95, 31, 99, 59).l(94, h - 9).l(66, h - 10).l(48, h).l(15, h).z();
    R.part(shell, a, { d: 8 });
    R.fill(P().rect(2, 42 - k, 109, k % 2 ? 11 : 6), b, { clip: shell });
    if (cap) {
      R.part(P().rp([35, 55, 94, 53, 110, 63, 106, 67, 36, 65], 3), shade(a, -.18));
      R.line(P().m(42, 11).q(22, 26, 24, 57), C.bone, .8, { a: .43 });
      seal(R, m, 63, 33, 14, a);
    } else if (bar) {
      R.part(P().rp([39, 36, 101, 34, 105, 81 - k, 74, 94, 52, 82], 4), b, { d: 6 });
      slit(R, 47, 42, 54, 20);
      slit(R, 54, 46, 43, k % 2 ? 5 : 10, C.teal);
      R.fill(P().poly([59, 56, 73, 46, 81, 46, 68, 56]), C.fog, { a: .54 });
      ribs(R, 62, 68, k + 2, 6, 10, OUTLINE, 2);
      dot(R, 40, 46, 10, C.steelD); screw(R, 40, 46, 5);
    } else {
      R.tube(P().m(18, 32).q(31, y - 14, 75, 13), b, 11);
      box(R, 12, 55, 31, 25, C.gunD);
      mark(R, m, 28, 68, 11, C.bone);
      box(R, 58, 46, 49, 13, shade(b, -.26));
      if (k % 2) ribs(R, 65, 49, 5, 8, 8);
    }
  });
}
head('cap', 6);
head('ridge', 5);
head('shutter', 5);

// Ear cups, eyepieces and breathers all have an adjustable woven headband.
plate('tw_cans', 106, 6, (R, a, b, k, m) => {
  const g = P().m(12, 69).c(1, -10, 105, -10, 95, 69);
  R.tube(g, b, 9);
  if (k % 2) R.tube(P().m(27, 18).q(54, 2, 80, 19), a, 14);
  for (const x of [8, 66]) {
    box(R, x + (x === 8 ? 13 : -4), 50, 19, 43, C.rubber, 8);
    box(R, x, 52 - k, 30, 38 + k, a, 12);
    seal(R, m, x + 15, 70, 11, a);
  }
  if (k > 2) R.tube(P().m(84, 72).q(84, 97, 46, 96), C.steel, 4);
});
plate('tw_band', 155, 5, (R, a, b, k, m) => {
  const swathe = P().m(6, 23).q(77, k * 8, 149, 25).l(130, 82 - k).q(70, 98, 25, 78).z();
  R.part(swathe, a);
  for (let i = 0; i < 4; i++) R.line(P().m(14, i * 16 + 15).q(83, 38 + i * 14, 143, 10 + i * 15), b, 2, { clip: swathe });
  if (k < 3) {
    box(R, 32, 33, 90, 29, C.gunD, 6);
    R.fill(P().rp([37, 39, 111, 38, 83, 55, 41, 55], 2), C.teal);
    slit(R, 52, 45, 39, 3, C.fog);
  } else seal(R, m, 75, 54, 17, a);
});
plate('tw_valve', 108, 6, (R, a, b, k, m) => {
  R.tube(P().m(18, 68).c(-19, -10, 139, -10, 88, 68), C.rubber, 7);
  R.part(P().rp([10, 37, 41, 16, 61, 16, 99, 40, 85, 68, 67, 91, 41, 91, 19, 67], 11), a, { d: 11 });
  const y = k % 2 ? 55 : 64;
  dot(R, 55, 64, 19, C.gunD);
  ribs(R, 43, 56, 5, 6, 15, C.steelL);
  for (const x of k % 3 ? [20, 88] : [19]) {
    dot(R, x, y, 18, b);
    dot(R, x, y, 13, shade(a, -.34));
    mark(R, m, x, y, 10, C.bone);
  }
  slit(R, 42, 26, 22, 7, b);
});
plate('tw_heat', 135, 3, (R, a, b, k, m) => {
  R.tube(P().m(15, 57).c(1, -8, 136, -9, 118, 57), a, 16);
  box(R, 13, 32, 103, 45, C.gunD, 6);
  box(R, 43, 19, 49, 19, b);
  seal(R, m, 67, 28, 10, a);
  for (const x of k ? [34, 97] : [87]) {
    box(R, x - 29, 39, 59, 48, a);
    lens(R, x + 4, 68, 27, k === 2 ? '#ad673c' : '#497c75');
  }
  if (!k) ribs(R, 22, 45, 5, 6, 22, C.steelL);
});

// Angular transport frames, wicker panniers and rolled sailcloth.
plate('tw_basket', 109, 6, (R, a, b, k, m) => {
  const dx = 11 + 3 * (k % 3);
  R.tube(P().m(22, 38).q(57, -20, 90, 38), a, 8);
  const bag = P().rp([6, 25, 103, 25, 110 - dx, 94, dx, 94], 4);
  R.part(bag, b, { d: 7 });
  const weave = P();
  for (let y = 28; y < 90; y += 9) weave.m(3, y).l(106, y);
  for (let x = 2; x < 108; x += 9) weave.m(x, 22).l(x + (54 - x) * .21, 95);
  R.line(weave, shade(a, -.45), .86, { a: .62, clip: bag });
  box(R, 4, 20, 101, 11, a);
  if (k % 2) R.fill(P().rect(1, 54, 106, 15), a, { clip: bag });
  else R.fill(P().rect(25, 31, 11, 61).rect(71, 31, 11, 61), a, { clip: bag });
  seal(R, m, 54, 57, 14, a);
});
plate('tw_frame', 100, 6, (R, a, b, k, m) => {
  R.part(P().rr(14, 3, 70, 94, 7).rr(19, 9, 60, 83, 6, true), C.steelD);
  box(R, 19, 14 + k, 60, 67, a, 6, 7);
  box(R, 9, 9, 81, 21, b, 8, 5);
  for (const x of [3, 76]) pocket(R, x, 35, 20, 42, b, a);
  if (k % 2) pocket(R, 26, 32, 47, 32, a, shade(a, .13));
  else seal(R, m, 50, 47, 15, a);
  slit(R, 20, 62, 58, 8);
  slit(R, 43, 60, 12, 12, b);
  box(R, 25, 73, 49, 15, b, 3);
});
plate('tw_roll', 154, 5, (R, a, b, k, m) => {
  R.tube(P().m(44, 34).q(72, -13, 110, 34), b, 9);
  box(R, 4, 24, 136, 63, a, 14, 11);
  R.part(P().ell(132, 55, 17, 31), b);
  R.line(P().ell(134, 55, 9, 23), C.gunD, 1.1, { a: .76 });
  for (const x of [20 + k * 4, 96 - k]) {
    box(R, x, 21, 12, 68, shade(b, -.2));
    slit(R, x, 55, 12, 7, C.steelL);
  }
  if (k % 2) seal(R, m, 66, 55, 17, a);
  else pocket(R, 45, 33, 42, 38, b, a);
});
