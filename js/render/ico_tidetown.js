// 潮の記憶 — traces of the households, shops and children of the bay.
import { P, C, TAU, OUTLINE, mark, shade, screw, glint, stitch } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

// The morning market
plate('ty_fan', 100, 2, (R, a, b, k, m) => {
  const path = P().m(50, 69).c(-20, 60, 7, 7, 42, 7).c(110, 1, 98, 65, 50, 69).z();
  R.tube(P().m(50, 61).l(50, 94), C.kraft, 9);
  const frame = P();
  for (let i = -9; i <= 9; i++) {
    const ang = i * .14;
    frame.m(50, 69).l(50 + 41 * Math.sin(ang), 43 - 36 * Math.cos(ang));
  }
  if (k) R.part(path, a, { d: 3 });
  R.line(frame, k ? C.ink : b, k ? 1.4 : 2.1, { u: true, a: k ? .33 : 1, clip: path });
  R.tube(path, k ? b : a, 4);
  box(R, 43, 64, 14, 11, a);
  if (k) mark(R, m, 50, 37, 24, b);
});
plate('ty_candle', 100, 2, (R, a, b, k) => {
  R.tube(P().ell(73, 56, 17, 14), a, 7);
  R.part(P().m(7, 65).q(40, 75, 78, 65).l(68, 78).l(26, 82).z(), a);
  box(R, 28, 79, 35, 8, a);
  if (k) {
    box(R, 20, 14, 45, 56, b, 7);
    mark(R, 'wave', 43, 48, 18, C.goldL);
    ribs(R, 24, 15, 5, 9, 53);
    box(R, 19, 10, 47, 9, a);
    box(R, 17, 64, 52, 9, a);
  } else {
    box(R, 29, 27, 25, 41, b, 5);
    R.tube(P().m(41, 30).l(38, 15), C.rubber, 4);
    R.fill(P().ell(40, 28, 12, 4).rr(43, 26, 6, 18, 3), C.bone);
    slit(R, 26, 58, 32, 9, a, 1);
  }
});
plate('ty_broom', 174, 2, (R, a, b, k) => {
  R.part(P().rp([9, 38, 82, 43, 80, 60, 8, 65], 6).circ(18, 51, 4, true), C.wood);
  const t = k ? 77 : 90, s = k ? 28 : 12;
  R.part(P().rp([74, 34, 163, s, 162, t, 74, 66], 6), b);
  const straw = P();
  for (let i = 1; i <= 11; i++) straw.m(89, 32 + i * 3).l(162, s + i * (t - s) / 12);
  R.line(straw, C.wood, 1.4, { a: .57 });
  box(R, 69, 31, 25, 40, a, 5);
  ribs(R, 77, 32, 3, 5, 39, C.paper);
  R.tube(P().m(111, k ? 33 : 27).l(111, k ? 69 : 75), a, 6);
});
plate('ty_hamper', 152, 1, (R, a, b) => {
  R.tube(P().m(39, 49).c(41, 1, 99, -9, 113, 47), a, 9);
  const body = P().rp([9, 43, 142, 43, 124, 92, 28, 92], 5);
  R.part(body, a);
  for (let i = 0; i < 4; i++) {
    ribs(R, 17 + i * 3, 51 + 9 * i, 10 - i, 11, 8, C.wood, -2);
    R.line(P().m(12, 56 + 10 * i).l(137, 56 + 10 * i), b, 4, { u: true, clip: body, a: .78 });
  }
  box(R, 6, 38, 140, 12, b, 5);
  for (const x of [38, 112]) screw(R, x, 45, 5.5);
});
plate('ty_mirror', 79, 1, (R, a, b) => {
  R.part(P().rp([31, 53, 47, 53, 50, 94, 29, 94], 6).circ(40, 86, 3, true), b);
  dot(R, 39, 37, 32, a, 5);
  dot(R, 39, 37, 27, '#97b5be');
  R.fill(P().rp([19, 42, 38, 15, 51, 16, 25, 52], 3), C.bone, { a: .68 });
  R.line(P().m(33, 54).l(54, 23), C.bone, 3, { a: .83 });
  slit(R, 34, 69, 10, 7, a);
});
plate('ty_iron', 124, 2, (R, a, b, k) => {
  if (k) {
    R.tube(P().m(47, 40).l(110, 11).m(50, 53).l(109, 84), b, 11);
    box(R, 6, 16, 65, 68, a, 12, 7);
    for (const y of [36, 62]) {
      R.part(P().ell(38, y, 24, 12), shade(a, -.43));
      mark(R, 'fish', 38, y, 13, b);
    }
    return;
  }
  R.tube(P().m(41, 56).q(48, 21, 102, 24).l(101, 62), b, 12);
  R.part(P().m(7, 73).q(44, 39, 96, 48).l(115, 75).z(), a, { d: 9 });
  box(R, 5, 71, 111, 11, C.steel);
  slit(R, 70, 57, 14, 8, b);
});
plate('ty_hifi', 137, 2, (R, a, b, k) => {
  box(R, 13, k ? 50 : 14, 111, k ? 41 : 74, a, 9, 7);
  if (k) {
    R.tube(P().m(108, 55).q(119, 35, 97, 25), C.brass, 9);
    R.part(P().m(108, 24).l(39, 8).l(53, 52).l(105, 35).z(), b);
    R.part(P().ell(46, 31, 34, 22, false, .27), C.brass);
    R.part(P().ell(47, 31, 29, 18, false, .27), C.wood);
    dot(R, 49, 30, 7, C.ink);
    slit(R, 25, 60, 70, 17);
    for (const y of [61, 71]) slit(R, 35, y, 53, 6, b);
  } else {
    box(R, 21, 22, 95, 24, C.ink);
    slit(R, 26, 27, 85, 11, b);
    ribs(R, 28, 25, 17, 5, 7, C.bone);
    slit(R, 69, 25, 2, 17, C.flare, 1);
    box(R, 21, 49, 66, 32, b, 5);
    ribs(R, 28, 52, 10, 6, 26);
  }
  dot(R, 104, 67, 12, C.gunD);
  dot(R, 104, 67, 8, b);
});
plate('ty_mill', 82, 1, (R, a, b) => {
  R.part(P().rp([13, 23, 69, 23, 56, 52, 25, 52], 7), b);
  R.tube(P().m(41, 21).l(41, 12).l(11, 12), C.steel, 4);
  dot(R, 11, 12, 8, a);
  box(R, 11, 20, 59, 7, C.brass);
  box(R, 15, 43, 54, 49, a);
  box(R, 10, 41, 63, 9, b);
  box(R, 22, 58, 39, 27, C.wood);
  dot(R, 41, 72, 5, C.brass);
});

// The tailor
plate('ty_scarf', 113, 5, (R, a, b, k, m) => {
  if (k === 1 || k === 3) {
    const hood = P().rp([5, 18, 108, 18, 92, 44, 61, 91, 26, 61], 7);
    R.part(hood, a, { d: 6 });
    R.line(P().m(25, 50).l(60, 81).l(91, 37), b, 5, { u: true, clip: hood });
    box(R, 6, 17, 102, 18, shade(a, .24), 6);
    mark(R, m || 'leaf', 57, 49, 13, b);
    return;
  }
  if (k === 2) {
    R.part(P().m(13, 26).l(30, 13).c(32, 55, 76, 59, 84, 14).l(103, 30).q(105, 67, 62, 88).l(55, 72).l(49, 86).q(9, 58, 13, 26).z(), a);
    for (const [x, y] of [[25, 35], [40, 55], [57, 60], [75, 54], [88, 34]]) mark(R, 'flower', x, y, 7, b);
    stitch(R, P().m(16, 27).q(57, 98, 98, 26));
    return;
  }
  const x = k ? 8 : 23;
  box(R, x, 18, 113 - 2 * x, 64, a, 11);
  R.part(P().ell(56, 20, 55 - x, 10).ell(56, 20, 45 - x, 5, true), b);
  ribs(R, x + 4, 30, k ? 11 : 8, 8, 48, OUTLINE, -2, .32);
  slit(R, x, k ? 57 : 67, 113 - 2 * x, k ? 13 : 6, b, .86);
  if (k) mark(R, 'arrow', 54, 45, 14, b);
});
plate('ty_apron', 91, 2, (R, a, b, k, m) => {
  R.tube(P().m(28, 34).q(43, -18, 63, 34), b, 6);
  R.tube(P().m(6, 72).l(20, 53).m(67, 51).l(85, 72), b, 7);
  const bib = P().m(28, 27).l(62, 27).q(63, 45, 74, 51).l(79, 92).l(12, 92).l(17, 51).q(25, 45, 28, 27).z();
  R.part(bib, a, { d: 5 });
  stitch(R, P().m(20, 52).l(17, 88).l(74, 88).l(71, 52));
  box(R, 26, 60, 40, 21, b, 4);
  if (k) mark(R, m, 46, 43, 12, C.brass);
  else slit(R, 19, 51, 53, 4, b);
});
plate('ty_socks', 106, 2, (R, a, b, k) => {
  for (let i = 0; i < 2; i++) {
    const x = 9 + 29 * i, y = 8 + 11 * i, flat = k ? 23 : 0;
    const boot = P(0, 0, 0, 1, x, y).rp([3, flat, 36, flat, 36, 42, 63, 56, 60, 73, 3, 73], 7);
    R.part(boot, i ? a : shade(a, -.31));
    box(R, x, y + flat, 38, 12, b);
    R.fill(P().rr(x + 40, y + 47, 27, 29, 8).rr(x - 1, y + 55, 22, 22, 4), b, { clip: boot });
    if (k) box(R, x + 2, y + 67, 62, 7, C.rubber);
    else ribs(R, x + 5, y + 2, 6, 5, 9);
  }
});
plate('ty_belt', 126, 3, (R, a, b, k) => {
  if (k === 1) {
    R.part(P().rr(14, 14, 98, 72, 14).rr(23, 23, 80, 54, 6, true), a, { d: 6 });
    R.tube(P().m(53, 17).l(53, 80), a, 11);
    R.tube(P().m(54, 44).l(113, 53), b, 9);
    return;
  }
  box(R, 5, 26, 116, 48, a, 13, 7);
  stitch(R, P().m(14, 32).l(112, 32).m(14, 67).l(112, 67));
  if (k) {
    R.part(P().rp([21, 48, 31, 27, 63, 11, 95, 27, 105, 48, 95, 72, 63, 89, 31, 72], 9), b);
    dot(R, 63, 49, 29, a);
    mark(R, 'crown', 63, 47, 20, C.goldL);
  } else {
    for (const x of [20, 35, 50]) screw(R, x, 50, 4, C.gunD);
    R.part(P().rr(58, 23, 51, 54, 7).rr(65, 31, 36, 38, 3, true), b);
    R.tube(P().m(61, 50).l(103, 50), C.steel, 4);
  }
});
plate('ty_sew', 104, 3, (R, a, b, k) => {
  if (!k) {
    for (const [x, y, c] of [[16, 21, b], [43, 12, C.medred], [82, 18, C.fog]]) {
      R.tube(P().m(54, 69).l(x, y), C.steelL, 3);
      dot(R, x, y, 5, c);
    }
    R.part(P().ell(52, 64, 43, 24), a);
    R.line(P().m(52, 40).l(52, 87).m(33, 42).q(22, 61, 32, 83).m(70, 42).q(81, 60, 72, 83), b, 2);
  } else if (k === 1) {
    for (let i = 0; i < 4; i++) R.part(P().ell(32 + 13 * i, 50, 13, 42, false, .29), i % 2 ? a : shade(a, .45));
    R.part(P(.25, 53, 49).rr(20, 39, 66, 23, 3), b);
    mark(R, 'wave', 52, 50, 11, C.bone);
  } else {
    box(R, 8, 9, 85, 79, a, 4);
    ribs(R, 12, 11, 10, 8, 81);
    for (let j = 0; j < 3; j++) {
      const y = 13 + j * 24;
      R.line(P().m(11, y).l(32, y + 16).l(53, y).l(74, y + 16).l(91, y), b, 7, { u: true });
    }
    slit(R, 16, 13, 4, 71, C.paper);
  }
});

// Stationery and shop fittings
plate('ty_tags', 106, 4, (R, a, b, k) => {
  const paper = [a, b, C.rust, C.olive, C.blue, C.steelL, C.kraft];
  for (let i = [2, 3, 0, 6][k]; i >= 0; i--) {
    const stub = P(-.26 + i * (k === 3 ? .112 : .24), 50, 18).rp([38, 9, 61, 9, 68, 20, 68, 88, 30, 88, 30, 20], 2);
    R.part(stub, k === 0 ? shade(a, -i * .09) : paper[i], { d: 2 });
  }
  dot(R, 50, 19, 6, b);
  R.tube(P().m(49, 19).q(17, 2, 9, 34), C.kraft, 3);
  if (k === 2) mark(R, 'tower', 59, 58, 15, C.bone);
  else R.line(P(-.26, 50, 18).m(36, 49).l(60, 49).m(36, 57).l(56, 57).m(36, 65).l(55, 65), C.ink, 2);
});
plate('ty_roll', 103, 2, (R, a, b, k) => {
  const x = k ? 12 : 21, w = 92 - x;
  R.part(P().rp([x, 12, 92, 12, 90, 54, 62, 89, 7, 88, x, 52], 6), a);
  R.part(P().ell(57, 16, w / 2, 10), shade(a, .42));
  R.fill(P().ell(57, 16, 13, 5), C.wood);
  R.line(P().m(x + 1, 27).l(x + 3, 53).l(14, 84).m(88, 26).l(86, 53).l(61, 84), b, 4, { u: true });
  ribs(R, 25, 69, 10, 4, 7, b, -4);
  slit(R, x + 7, 41, 46, 3, b);
});
plate('ty_case', 155, 4, (R, a, b, k) => {
  if (k === 3) {
    box(R, 22, 15, 112, 71, a, 14);
    box(R, 29, 21, 98, 58, b, 11);
    mark(R, 'flower', 78, 50, 24, C.bone);
    box(R, 65, 72, 27, 16, C.brass);
    return;
  }
  box(R, 7, 20, 141, 60, a, 7, 6);
  box(R, 14, 26, 126, 47, C.wood, 4);
  if (k === 2) {
    R.part(P().ell(42, 50, 23, 19), b);
    dot(R, 42, 49, 11, C.ink);
    R.tube(P().m(77, 50).l(133, 50), C.steelL, 12);
  } else {
    for (let i = 0; i < 3; i++) {
      const y = 35 + i * 14;
      box(R, 20, y - 5, 94 - i * 8, 10, [C.rust, b, C.manila][i]);
      R.fill(P().poly([114 - i * 8, y - 5, 130 - i * 8, y, 114 - i * 8, y + 5]), C.bone);
    }
    box(R, k ? 91 : 19, 20, k ? 56 : 63, 60, a, 6);
    seal(R, k ? 'note' : 'leaf', k ? 118 : 51, 48, 19, b);
  }
});
plate('ty_rule', 174, 2, (R, a, b, k) => {
  R.part(k ?
    P().rr(6, 30, 162, 40, 3).circ(19, 52, 5, true) :
    P().rp([7, 9, 167, 86, 7, 86], 5).rp([27, 41, 27, 66, 84, 66], 2, true), a);
  const y = k ? 31 : 86;
  ribs(R, 16, y, 35, 4, k ? 9 : -8);
  ribs(R, 16, y, 7, 20, k ? 14 : -13);
  slit(R, k ? 45 : 12, k ? 56 : 25, k ? 97 : 6, k ? 7 : 43, b);
});
plate('ty_press', 115, 2, (R, a, b, k) => {
  box(R, 7, 65, 101, 18, b, 7);
  if (k) {
    R.part(P().m(16, 65).c(16, 11, 99, 11, 99, 65).z(), a, { d: 6 });
    glint(R, P().ell(37, 42, 10, 4, false, -.6), .69);
    R.tube(P().m(58, 27).l(58, 17), C.steel, 5);
    box(R, 46, 12, 23, 10, b);
    box(R, 12, 60, 90, 8, a);
  } else {
    R.part(P().rp([12, 64, 25, 38, 86, 38, 102, 64], 6), a);
    box(R, 37, 20, 39, 25, b, 10);
    slit(R, 37, 53, 39, 4, b);
  }
});
plate('ty_stamp', 119, 3, (R, a, b, k) => {
  if (k === 2) {
    box(R, 10, 11, 99, 78, a, 5, 7);
    for (const x of [36, 81]) for (const y of [32, 68]) seal(R, 'anchor', x, y, 16, b);
  } else {
    box(R, 10, 74, 98, 19, C.gunD, 5);
    box(R, 16, 22, 84, 57, a, 10);
    box(R, 26, 50, 64, 29, C.ink);
    box(R, 30, 61, 55, 7, C.steelL);
    ribs(R, 33, 60, 9, 6, 8);
    if (k) {
      box(R, 29, 15, 60, 27, b);
      ribs(R, 35, 17, 9, 6, 24);
      R.tube(P().m(94, 64).l(108, 11), C.brass, 5);
      dot(R, 108, 10, 8, C.wood);
    } else {
      box(R, 24, 30, 69, 14, b);
      box(R, 29, 6, 60, 14, C.wood);
      for (const x of [32, 86]) screw(R, x, 37, 4);
    }
  }
});

// Keepsakes
function pearl(R, x, y, r, a) {
  dot(R, x, y, r, a, r * .28);
  glint(R, P().ell(x - .3 * r, y - .35 * r, .32 * r, .18 * r, false, -.5), .85);
}
plate('ty_beads', 111, 3, (R, a, b, k) => {
  if (!k) {
    pearl(R, 55, 50, 41, a);
    R.line(P().m(21, 48).q(39, 87, 85, 41).m(40, 54).q(73, 71, 91, 32), b, 2.5);
  } else {
    const pos = (i) => [55 + i * 12, k === 2 ? 51 - 6 * i : 79 - i * i * 3.25];
    R.tube(P().m(...pos(-4)).q(55, k === 2 ? 49 : 129, ...pos(4)), b, 4);
    for (let i = 4; i >= 0; i--) {
      const c = shade(a, k === 1 ? i * .13 : i * -.04);
      pearl(R, ...pos(i), 10 - i, c);
      if (i) pearl(R, ...pos(-i), 10 - i, c);
    }
  }
});
plate('ty_pin', 111, 4, (R, a, b, k) => {
  R.tube(P().m(21, 85).l(90, 16), C.steelL, 5);
  if (k === 0) {
    R.part(P().rp([46, 9, 46, 65, 9, 65], 5), a);
    R.part(P().rp([52, 12, 97, 62, 52, 62], 5), b);
    R.part(P().rp([6, 69, 104, 69, 79, 86, 28, 86], 4), a);
  } else if (k === 1) {
    R.part(P().rp([9, 11, 51, 41, 99, 14, 83, 51, 63, 63, 81, 86, 54, 72, 27, 87, 43, 62, 18, 46], 4), a);
    pearl(R, 53, 50, 14, b);
  } else {
    R.part(P().rp([10, 30, 34, 29, 55, 7, 76, 29, 101, 30, 91, 68, 55, 92, 18, 67], 3), b);
    dot(R, 55, 49, 31, a);
    mark(R, k === 2 ? 'star' : 'bird', 55, 48, 21, C.goldL);
    R.line(P().m(43, 81).l(56, 87).l(69, 81), C.ink, 1.6);
  }
});
plate('ty_brace', 111, 3, (R, a, b, k) => {
  R.part(P().ell(54, 50, 46, 37, false, -.64).ell(54, 50, 34, 25, true, -.64), a);
  R.line(P().ell(54, 50, 39, 30, false, -.64), b, 1.5, { dash: [4, 3] });
  if (!k) {
    R.tube(P().m(16, 69).q(5, 82, 30, 73).l(46, 91).m(29, 70).l(7, 86), b, 6);
    dot(R, 23, 69, 9, a);
  } else if (k === 1) {
    R.part(P(.8, 25, 26).rr(9, 13, 29, 27, 8), b);
    screw(R, 23, 27, 6, C.steelL);
    screw(R, 86, 61, 6, C.steelL);
  } else {
    dot(R, 80, 73, 17, b);
    mark(R, 'helm', 80, 73, 14, C.bone);
    pearl(R, 25, 28, 10, b);
  }
});
plate('ty_shard', 98, 2, (R, a, b, k) => {
  const piece = k ? P().rp([23, 10, 86, 21, 74, 54, 84, 71, 37, 91, 8, 67, 29, 43], 1) :
    P().m(8, 21).q(73, 13, 90, 82).l(63, 91).l(37, 60).l(24, 67).z();
  R.part(piece, a, { d: 7 });
  R.line(P().m(7, 28).q(68, 20, 86, 83).m(7, 38).q(66, 29, 76, 89), b, 4, { u: true, clip: piece });
  mark(R, k ? 'wave' : 'ship', k ? 47 : 44, 58, k ? 18 : 13, b, { clip: piece });
});
plate('ty_print', 110, 4, (R, a, b, k) => {
  box(R, 9, 10, 92, 80, C.paper, 1);
  box(R, 15, 16, 80, 68, a, 1);
  R.fill(P().m(16, 71).q(39, 48, 55, 63).q(78, 76, 93, 58).l(93, 82).l(16, 82).z(), b, { a: .7 });
  mark(R, ['fish', 'mount', 'ship', 'star4'][k], 53, 43, 24, C.bone);
  if (k === 1) ribs(R, 27, 20, 8, 9, 42, C.steelL, -7, .35);
  if (k === 2) for (const x of [26, 77, 85]) slit(R, x, 54, 4, 12, C.goldL, 1);
  if (k === 3) R.line(P().m(81, 19).l(64, 35).m(91, 23).l(74, 39), b, 2);
  slit(R, 19, 63, 10, 15, C.medred, .94);
});
plate('ty_flute', 165, 2, (R, a, b, k) => {
  if (k) {
    R.part(P().m(18, 40).c(73, 37, 66, 4, 110, 12).c(163, 21, 146, 86, 109, 86).q(83, 89, 65, 64).l(18, 58).z(), a);
    R.line(P().m(118, 59).c(98, 71, 80, 42, 111, 33).q(135, 31, 131, 58), b, 3, { u: true });
    for (const [x, y] of [[51, 50], [64, 47], [78, 43], [85, 60]]) dot(R, x, y, 5, C.ink);
  } else {
    box(R, 7, 36, 150, 29, a, 4);
    slit(R, 12, 40, 137, 5, C.paper, .31);
    for (const x of [20, 57, 73, 89, 105, 121]) R.fill(P().circ(x, 49, x === 20 ? 6 : 4), OUTLINE);
    for (const x of [35, 136]) box(R, x, 34, 10, 33, b);
    R.tube(P().m(140, 69).q(142, 84, 120, 89), b, 4);
  }
});
plate('ty_bird', 119, 2, (R, a, b, k) => {
  if (k) R.part(P().rp([9, 9, 58, 38, 101, 32, 100, 58, 55, 76, 39, 59], 6), b);
  R.part(P().m(8, 49).q(44, 64, 54, 52).l(73, 27).q(112, 10, 95, 59).c(86, 98, 33, 99, 8, 49).z(), a);
  R.part(P().rp([91, 37, 115, 45, 93, 51], 4), C.copper);
  if (k) {
    R.part(P().rp([7, 30, 58, 56, 76, 56, 55, 76, 27, 71], 4), shade(a, -.36));
    screw(R, 63, 61, 5, b);
    dot(R, 84, 36, 4, C.ink);
  } else {
    R.line(P().m(80, 38).q(85, 45, 90, 38), C.ink, 2);
    R.part(P().rp([16, 54, 57, 60, 67, 75, 42, 77], 11), b);
  }
});
plate('ty_dish', 102, 2, (R, a, b, k) => {
  dot(R, 51, 50, 45, a, 5);
  dot(R, 51, 50, 36, b);
  dot(R, 51, 50, 32, a);
  mark(R, k ? 'wave' : 'crane', 51, 50, 23, b);
  const pattern = P();
  for (let i = 0; i < 24; i++) pattern.circ(51 + 40 * Math.cos(i * TAU / 24), 50 + 40 * Math.sin(i * TAU / 24), 2);
  R.fill(pattern, b);
  glint(R, P().ell(28, 33, 9, 3, false, -.73), .48);
});
plate('ty_harp', 95, 1, (R, a, b) => {
  const strings = P();
  for (let i = 0; i < 8; i++) strings.m(25 + 6 * i, 29 - i * 2).l(25 + 6 * i, 49 + 5 * i);
  R.line(strings, C.goldL, 1.2);
  R.tube(P().m(14, 26).c(54, 40, 47, 2, 79, 16).l(72, 82), a, 10);
  R.part(P().rp([6, 19, 61, 66, 88, 80, 72, 93, 17, 54], 4), b);
  dot(R, 14, 23, 8, C.gold);
  mark(R, 'wave', 39, 56, 11, C.bone);
  R.tube(P().m(58, 10).q(83, 4, 82, 28), b, 5);
});

// The school and the bath house
plate('ty_slip', 93, 4, (R, a, b, k) => {
  if (k === 2) {
    box(R, 12, 13, 73, 81, b);
    box(R, 8, 9, 74, 81, C.kraft);
  }
  box(R, 6, 6, 71, 82, a);
  if (k === 3) {
    R.tube(P().m(6, 25).l(78, 25).m(23, 8).l(23, 87), C.kraft, 4);
    seal(R, 'tower', 47, 51, 16, b);
    slit(R, 35, 69, 27, 5, b);
    return;
  }
  slit(R, 12, 11, k === 1 ? 35 : 56, 12, b, .92);
  for (let i = 0; i < (k === 1 ? 3 : 6); i++) slit(R, 14, 29 + 8 * i, 55 - i % 3 * 7, 2, C.ink, .47);
  if (k !== 1) slit(R, 47, 30, 2, 36, C.ink, .42);
  seal(R, k ? 'star' : 'ring', 59, 71, 11, C.medred);
});
plate('ty_score', 153, 2, (R, a, b, k) => {
  if (k) box(R, 10, 17, 137, 76, b);
  box(R, 6, 8, 136, 79, a, 2);
  mark(R, 'note', 22, 25, 12, b);
  slit(R, 39, 15, 80, 7, b);
  for (const y of [39, 66]) {
    const staff = P(), notes = P(), stems = P();
    for (let i = 0; i < 5; i++) staff.m(15, y + i * 4).l(134, y + i * 4);
    for (let i = 0; i < 6; i++) {
      const x = 20 + 20 * i, h = y + 3 + (i * y + k * 3) % 13;
      notes.ell(x, h, 4, 3, false, -.3);
      stems.m(x + 3, h).l(x + 3, h - 12);
    }
    R.line(staff, OUTLINE, .6, { a: .58 });
    R.line(stems, OUTLINE, .9);
    R.fill(notes, C.ink);
  }
});
plate('ty_chip', 96, 4, (R, a, b, k) => {
  if (k === 1 || k === 2) {
    if (k === 1) box(R, 45, 6, 31, 26, b, 5);
    dot(R, 46, 52, 39, a);
    dot(R, 46, 52, 30, b);
    R.line(P().circ(46, 52, 33), C.bone, 1.1, { dash: [3, 3] });
    mark(R, k === 1 ? 'drop' : 'paw', 46, 52, 18, a);
  } else {
    R.tube(P().ell(48, 20, 22, 14), b, 5);
    box(R, 12, 25, 72, 66, a, 9);
    dot(R, 48, 32, 5, C.gunD);
    mark(R, k === 0 ? '37' : 'wave', 49, 61, 23, b);
    slit(R, 21, 81, 52, 3, b);
  }
});
plate('ty_label', 110, 4, (R, a, b, k) => {
  if (k === 3) R.tube(P().m(34, 34).q(54, -17, 74, 34), C.kraft, 6);
  const x = k === 2 ? 25 : 11;
  box(R, x, 21, 110 - 2 * x, 65, a, k === 2 ? 14 : 5);
  if (!k) {
    R.part(P().rp([5, 22, 26, 39, 26, 67, 5, 86], 2), b);
    R.part(P().rp([105, 22, 84, 39, 84, 67, 105, 86], 2), b);
  } else {
    slit(R, x + 8, 27, 94 - x * 2, 5, b);
    slit(R, x + 8, 76, 94 - x * 2, 5, b);
  }
  mark(R, ['flower', 'fish', 'note', 'leaf'][k], 55, 54, 20, b);
});
plate('ty_flag', 137, 2, (R, a, b, k) => {
  R.tube(P().m(18, 9).l(18, 94), C.kraft, 7);
  const flag = P().m(21, 15).c(52, 0, 86, 38, 127, 16).l(123, 65).c(74, 84, 65, 48, 21, 65).z();
  R.part(flag, a);
  if (k) {
    const squares = P();
    for (let i = 0; i < 6; i++) for (let j = i % 2; j < 4; j += 2) {
      squares.rect(21 + 18 * i, 8 + j * 17 + (i > 1 ? 11 : 0), 18, 17);
    }
    R.fill(squares, b, { clip: flag });
  } else mark(R, 'sun', 66, 41, 20, b);
  dot(R, 18, 8, 6, C.brass);
});
plate('ty_duck', 120, 2, (R, a, b, k) => {
  if (k) {
    R.part(P().m(6, 42).q(33, 63, 58, 53).c(34, 4, 111, -4, 96, 49).c(108, 93, 20, 111, 6, 42).z(), a);
    R.part(P().rp([90, 35, 115, 38, 106, 50, 89, 49], 5), b);
    R.part(P().ell(44, 68, 22, 11, false, .27), b);
    dot(R, 81, 31, 5, C.ink);
  } else {
    R.part(P().rp([6, 17, 48, 49, 6, 83, 14, 49], 5), b);
    R.part(P().ell(69, 51, 42, 32), a);
    R.part(P().rp([46, 47, 69, 63, 48, 67], 6), b);
    dot(R, 89, 43, 7, C.ink);
    R.line(P().m(100, 64).q(91, 66, 87, 61), OUTLINE, 1.6);
  }
  glint(R, P().ell(66, 27, 9, 4, false, -.57), .63);
});
plate('ty_cart', 126, 2, (R, a, b, k) => {
  if (!k) R.tube(P().m(25, 59).l(114, 20), C.wood, 9);
  else {
    R.tube(P().m(102, 77).l(70, 16).l(25, 16), C.wood, 8);
    R.tube(P().m(45, 17).l(45, 39), C.ink, 3);
    box(R, 31, 32, 28, 28, a);
    mark(R, 'x', 45, 46, 11, b);
  }
  R.part(P().rp([8, k ? 57 : 23, 91, k ? 57 : 23, 84, 70, 24, 70], 4), a);
  if (!k) {
    ribs(R, 23, 26, 7, 9, 37);
    box(R, 8, 24, 81, 10, b);
  }
  for (const x of [28, 82]) {
    dot(R, x, 74, 16, C.rubber);
    dot(R, x, 74, 9, b);
  }
});
plate('ty_hoop', 108, 2, (R, a, b, k) => {
  if (k) {
    R.part(P().circ(54, 50, 43).circ(54, 50, 23, true), a);
    for (let i = 0; i < 4; i++) R.part(P(i * TAU / 4, 54, 50).rr(45, 6, 18, 22, 4), b);
    R.line(P().circ(54, 50, 38), C.bone, .9);
  } else {
    box(R, 16, 76, 78, 15, C.wood);
    box(R, 47, 10, 14, 71, b, 7);
    for (const [i, c] of [b, a, C.rust].entries()) R.tube(P().ell(51 + i * 2, 70 - i * 16, 40 - i * 2, 12, false, -.2 + .15 * i), c, 7);
  }
});
plate('ty_boat', 136, 3, (R, a, b, k) => {
  if (k === 1) {
    R.tube(P().m(57, 8).l(57, 74), C.wood, 5);
    R.part(P().rp([61, 6, 112, 59, 61, 59], 3), a);
    R.part(P().rp([52, 18, 52, 61, 14, 61], 2), b);
  } else {
    if (k) R.tube(P().ell(71, 18, 17, 12), b, 5);
    else box(R, 25, 17, 18, 49, C.ink);
    box(R, 43, 30, 57, 35, C.bone);
    for (const x of [50, 66, 82]) slit(R, x, 38, 10, 14);
    box(R, 39, 26, 64, 8, b);
  }
  R.part(P().rp([6, 63, 130, 63, 102, 88, 26, 88], 4), a);
  slit(R, 23, 70, 85, 5, b, 1);
  if (k === 2) dot(R, 63, 88, 8, C.gold);
});
plate('ty_blocks', 104, 2, (R, a, b, k) => {
  if (k) {
    box(R, 12, 6, 77, 87, C.wood);
    for (let i = 0; i < 5; i++) box(R, i === 2 ? 31 : 18, 11 + 16 * i, i === 2 ? 49 : 65, 14, i % 2 ? a : b, 2);
    dot(R, 89, 50, 7, C.brass);
  } else {
    R.part(P().rp([8, 36, 37, 9, 66, 36], 3), b);
    box(R, 8, 39, 57, 22, a);
    for (const x of [10, 41, 72]) box(R, x, 63, 26, 25, x === 41 ? C.kraft : b);
    dot(R, 81, 48, 14, a);
    mark(R, 'star', 22, 75, 10, C.bone);
  }
});
plate('ty_maze', 100, 2, (R, a, b, k) => {
  box(R, 6, 6, 88, 88, a, 8);
  box(R, 13, 13, 74, 74, C.gunD);
  const path = P().m(17, 32).l(49, 32).l(49, 49).l(34, 49).l(34, 70).m(65, 15).l(65, 67).l(47, 67).l(47, 85);
  R.tube(path, b, 6);
  R.tube(P().m(69, 50).l(85, 50), b, 6);
  pearl(R, k ? 25 : 75, k ? 22 : 77, 8, k ? C.flare : C.goldL);
  slit(R, 19, 75, 10, 8, C.steelL);
});
plate('ty_baton', 184, 3, (R, a, b, k) => {
  if (k === 2) {
    for (const y of [43, 56]) R.part(P().rp([7, y - 3, 173, y - 5, 173, y + 5, 7, y + 3], 2), C.kraft);
    box(R, 5, 33, 128, 35, a);
    mark(R, 'crane', 30, 50, 15, b);
    for (const x of [108, 117]) slit(R, x, 35, 4, 31, b);
  } else if (k) {
    R.tube(P().m(16, 51).l(125, 51), C.wood, 12);
    box(R, 7, 31, 16, 39, b, 6);
    R.part(P().rp([95, 50, 124, 21, 173, 19, 173, 82, 124, 80], 9), a, { d: 6 });
    R.line(P().m(105, 51).l(165, 51), b, 2.1);
    slit(R, 148, 24, 10, 53, b);
  } else {
    box(R, 6, 34, 171, 34, a, 11, 7);
    for (const x of [17, 135]) {
      box(R, x, 31, 31, 39, b, 4);
      ribs(R, x + 4, 33, 5, 5, 36);
    }
    slit(R, 55, 42, 70, 5, C.bone, .51);
    mark(R, 'arrow', 91, 54, 13, b);
  }
});
plate('ty_target', 96, 1, (R, a, b) => {
  R.tube(P().m(49, 42).l(49, 91), C.wood, 13);
  for (let j = 0; j < 5; j++) dot(R, 47, 44, 39 - j * 8, j % 2 ? b : a);
  R.tube(P().m(51, 44).l(87, 13), C.steel, 4);
  R.part(P().rp([66, 29, 71, 8, 86, 13, 91, 29], 3), C.medred);
});
plate('ty_fin', 161, 2, (R, a, b, k) => {
  const fin = P().rp([7, 31, 52, 29, 146, 12, k ? 137 : 154, 50, 148, 89, 52, 71, 7, 69], 7);
  R.part(fin, a, { d: 6 });
  for (const i of [-1, 1]) R.tube(P().m(47, 50 + i * 14).l(143, 50 + i * 32), b, 5);
  R.part(P().rr(10, 32, 67, 37, 17).rr(15, 40, 44, 21, 9, true), b);
  slit(R, 20, 43, 32, 15, C.ink);
  R.line(P().m(85, 43).l(128, 37).m(85, 58).l(128, 63), C.bone, 1, { a: .62 });
});
plate('ty_glove', 96, 2, (R, a, b, k) => {
  if (k) {
    for (let i = 0; i < 4; i++) {
      const y = [17, 8, 10, 19][i];
      box(R, 11 + i * 15, y, 13, 34, a, 5);
      slit(R, 12 + i * 15, y + 1, 11, 6, b);
    }
    box(R, 11, 36, 60, 49, a, 10);
    slit(R, 19, 41, 44, 14, b, .85);
  } else {
    R.part(P().m(16, 75).c(0, 17, 10, 9, 56, 9).q(94, 13, 71, 72).z(), a, { d: 8 });
    glint(R, P().ell(27, 22, 12, 6, false, -.5), .3);
  }
  R.part(P().rp([54, 61, 76, 33, 89, 41, 68, 79, 56, 76], 7), shade(a, -.19));
  box(R, 15, 70, 54, 21, b, 4);
  slit(R, 23, 77, 24, 7, C.paper);
  stitch(R, P().m(16, 65).l(55, 65));
});
plate('ty_sand', 90, 3, (R, a, b, k) => {
  box(R, 29, 6, 32, 18, C.wood, 4);
  const flask = P().m(28, 20).l(62, 20).l(62, 31).q(93, 64, 75, 89).q(45, 97, 15, 89).q(-2, 64, 28, 31).z();
  R.part(flask, C.glass, { d: 5 });
  R.fill(P().m(9, 45).q(34, 35, 79, 50).l(80, 89).l(12, 89).z(), a, { clip: flask });
  R.fill(P().m(6, 77).q(53, 49, 84, 62).l(86, 92).l(6, 92).z(), b, { clip: flask });
  if (k === 1) R.fill(P().m(8, 74).q(29, 63, 83, 80).l(83, 91).l(8, 91).z(), C.rust, { clip: flask });
  if (k === 2) mark(R, 'snow', 45, 60, 20, C.fog);
  box(R, 25, 17, 40, 9, b);
  R.line(P().m(19, 65).l(25, 47), C.bone, 2.2, { a: .65 });
});
plate('ty_drum', 107, 2, (R, a, b, k) => {
  box(R, 13, 26, 81, 62, a, 9);
  R.part(P().ell(54, 85, 40, 8), b);
  R.part(P().ell(54, 24, 42, 16), b);
  R.part(P().ell(54, 24, 35, 10), C.paper);
  const rope = P().m(14, 31);
  for (let i = 1; i < 9; i++) rope.l(14 + i * 10, i % 2 ? 84 : 39 - Math.abs(i - 4));
  R.line(rope, b, 4, { u: true });
  if (k) seal(R, 'flower', 53, 60, 18, b);
  else slit(R, 14, 53, 79, 6, b);
});
