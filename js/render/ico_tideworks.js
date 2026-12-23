// 潮の記憶 — workbench, factory and coastal equipment. The stamp on an object is optional.
import { P, C, TAU, OUTLINE, shade, mark, glint, screw, stitch } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';

function circle(R, x, y, r, hole, col, depth = 5) {
  R.part(P().circ(x, y, r).circ(x, y, hole, true), col, { d: depth });
}
function marks(R, x, y, r, n, col, tilt = 0) {
  const path = P();
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, u = Math.cos(a), v = Math.sin(a);
    path.m(x + u * r, y + v * r).l(x + u * r * .67 - v * tilt, y + v * r * .67 + u * tilt);
  }
  R.line(path, col, 1.3, { a: .84 });
}
function pipe(R, x, y, w, h, col) {
  box(R, x, y, w, h, col, h / 5, h / 4);
  slit(R, x + 3, y + 4, w - 6, h / 6, C.bone, .22);
}
function studs(R, x, y, w, h) {
  R.fill(P().circ(x, y, 3).circ(x + w, y, 3).circ(x + w, y + h, 3).circ(x, y + h, 3), C.steelL);
  R.fill(P().circ(x, y, 1.6).circ(x + w, y, 1.6).circ(x + w, y + h, 1.6).circ(x, y + h, 1.6), C.gunD);
}
function screen(R, x, y, w, h, a) {
  box(R, x, y, w, h, C.ink, 4);
  slit(R, x + 4, y + 4, w - 8, h - 8, a, .96);
}

// Electrical
plate('tx_pcb', 129, 5, (R, a, b, k) => {
  const x = k % 2 ? 48 : 17;
  box(R, 6, 9, 117, 78, a, 4, 6);
  slit(R, 29, 80, 76, 14, C.brass, 1);
  ribs(R, 35, 80, 10, 7, 14);
  studs(R, 13, 16, 102, 63);
  R.line(P().m(24, 18).l(85, 18).l(107, 45).l(107, 72).l(24, 72).l(24, 43).l(61, 43).m(19, 48).l(19, 24).l(85, 24), b, 1.2);
  box(R, x, 29, 48, 34, C.rubber);
  ribs(R, x + 4, 25, 6, 7, 6, C.steelL);
  ribs(R, x + 4, 61, 6, 7, 6, C.steelL);
  const x1 = k % 2 ? 29 : 89;
  if (k === 2) {
    circle(R, 53, 47, 22, 10, C.brass);
    marks(R, 53, 47, 19, 12, C.ink);
    R.tube(P().m(48, 50).l(61, 34), C.copper, 5);
  }
  if (k > 2) {
    box(R, 84, 7, 21, 29, C.steelL);
    slit(R, 88, 10, 13, 15);
  }
  for (const y of [36, 56]) dot(R, x1, y, 9, b);
  slit(R, x + 6, 36, 20, 3, b);
});
plate('tx_cable', 110, 1, (R, a, b) => {
  for (let i = 0; i < 3; i++) R.tube(P().ell(57, 42 + 9 * i, 43 - i * 4, 28, false, -.46), a, 9);
  R.tube(P().m(20, 86).q(42, 90, 72, 59), C.copper, 5);
  R.tube(P().m(65, 65).l(90, 45), a, 10);
  R.part(P(.34, 64, 23).rr(51, 9, 26, 34, 4), b);
  slit(R, 18, 80, 17, 10, b);
});
plate('tx_diode', 83, 3, (R, a, b, k) => {
  const x = 21 - k * 6;
  if (!k) R.tube(P().m(34, 55).l(34, 95).m(50, 52).l(50, 82), C.steel, 4);
  const dome = P().m(x, 68).l(x, 40).c(x, -3, 84 - x, -3, 84 - x, 40).l(84 - x, 68).z();
  R.part(dome, a, { d: 6 });
  R.line(P().m(x + 7, 50).q(x + 5, 17, 42, 14), C.bone, 2.9, { a: .66 });
  if (k) box(R, x + 2, 61, 80 - x * 2, 30, C.gunD);
  box(R, x - 5, 54, 94 - 2 * x, 14, b);
  if (k === 1) ribs(R, 23, 71, 6, 7, 15, C.steelL);
  if (k === 2) lens(R, 43, 36, 23, '#8fbfcd');
});
plate('tx_sink', 138, 2, (R, a, b, k) => {
  box(R, 7, 22, 124, 56, C.gunD, 5);
  const fins = P();
  for (let i = 0; i < 10; i++) fins.rr(12 + 12 * i, 14 + i % 2 * 5, 7, 70, 2);
  R.part(fins, a, { d: 3 });
  if (k) {
    dot(R, 65, 50, 33, C.steelD);
    marks(R, 65, 50, 29, 12, b, 10);
    dot(R, 65, 50, 12, a);
  }
  studs(R, 13, 16, 112, 68);
});
plate('tx_plug', 137, 3, (R, a, b, k) => {
  const start = k === 2 ? 34 : 6;
  pipe(R, start, 35, 84, 30, C.rubber);
  pipe(R, 31, 24, 72, 52, a);
  ribs(R, 36, 28, 4, 6, 44);
  box(R, 62, 20, 12, 60, b);
  R.part(P().ell(101, 50, 26, 28), a);
  R.part(P().ell(105, 50, 19, 21), k === 2 ? b : C.gunD);
  if (k !== 2) {
    const pins = P();
    for (const dx of [-7, 6]) for (const dy of [-6, 7]) pins.circ(106 + dx, 50 + dy, 3.7);
    R.part(pins, k ? C.copper : C.goldL);
  } else box(R, 97, 37, 10, 26, C.steelD);
});
plate('tx_loop', 106, 2, (R, a, b, k) => {
  if (!k) box(R, 21, 77, 64, 18, C.wood);
  circle(R, 52, 47, 43, k ? 27 : 34, a);
  R.line(P().circ(52, 47, 39), b, 1.4);
  if (k) marks(R, 52, 47, 36, 8, C.bone, 4);
  else {
    R.line(P().m(17, 32).l(88, 63).m(32, 80).l(72, 12), C.brass, 2);
    dot(R, 53, 47, 9, b);
  }
});
plate('tx_counter', 141, 2, (R, a, b, k) => {
  box(R, 6, 12, 129, 76, a, 7, 8);
  studs(R, 13, 21, 115, 59);
  screen(R, 18, 22, 105, 37, C.gunD);
  // A gate's last twenty names. Elsewhere the master clock stopped at 02:17.
  const digits = k ? ['0', '2', '1', '7'] : ['0', '0', '2', '0'];
  const path = P();
  digits.forEach((d, i) => {
    const x = 28 + i * 21 + (i > 1 ? 5 : 0);
    if (d === '0') path.rr(x, 31, 14, 19, 2);
    if (d === '1') path.m(x + 3, 35).l(x + 9, 31).l(x + 9, 50);
    if (d === '2') path.m(x, 31).l(x + 14, 31).l(x + 14, 40).l(x, 40).l(x, 50).l(x + 14, 50);
    if (d === '7') path.m(x, 31).l(x + 14, 31).l(x + 4, 50);
  });
  R.line(path, k ? C.fog : C.manila, 3, { u: true });
  if (k) R.fill(P().circ(69, 36, 2).circ(69, 44, 2), C.fog);
  dot(R, 102, 72, 9, b);
  ribs(R, 26, 66, 6, 9, 12, C.bone);
});

// Hand tools
plate('tx_awl', 167, 4, (R, a, b, k) => {
  if (k === 1) {
    const bars = P();
    for (const y of [12, 41, 70]) bars.rp([5, y, 81, y, 162, y + 9, 160, y + 19, 10, y + 17], 4);
    R.part(bars, C.steelL, { d: 4 });
    box(R, 35, 6, 34, 87, a);
    R.fill(P().rect(45, 8, 7, 83), b);
  } else {
    R.part(P().rp([43, 39, 143, 44, 164, 50, 142, 56, 43, 61], 2), C.steelL, { d: 3 });
    box(R, 6, 28 - k, 67, 44 + 2 * k, a, k ? 7 : 22, 8);
    box(R, 61, 31, 16, 38, b);
    if (k === 2) ribs(R, 84, 44, 11, 5, 10);
    if (k === 3) R.line(P().ell(123, 50, 13, 3), C.gunD, 1.1);
    R.line(P().m(14, 45).q(26, 35, 54, 38), C.bone, 1, { a: .53 });
  }
});
plate('tx_brush', 128, 3, (R, a, b, k) => {
  if (k === 1) {
    box(R, 6, 29, 116, 48, a, 13);
    box(R, 4, 14, 120, 29, b, 11);
    ribs(R, 12, 43, 26, 4, 31);
  } else {
    pipe(R, 6, 38, 74, 24, a);
    const h = k ? 16 : 33;
    R.part(P().rp([76, 50 - h, 123, 50 - h, 121, 50 + h, 74, 50 + h], 3), b);
    box(R, 68, 49 - h, 22, 2 + h * 2, C.steel);
    const fibres = P();
    for (let y = 55 - h; y < 50 + h; y += 5) fibres.m(90, y).l(121, y);
    R.line(fibres, C.leather, .8, { a: .6 });
    slit(R, 12, 46, 9, 8);
  }
});
plate('tx_scrape', 174, 1, (R, a, b) => {
  pipe(R, 46, 40, 72, 20, C.steelD);
  R.part(P().rp([98, 39, 167, 8, 167, 92, 98, 61], 3), C.steel);
  ribs(R, 131, 31, 5, 6, 38, C.steelD, -5);
  slit(R, 160, 14, 6, 72, C.bone);
  box(R, 6, 28, 68, 44, a, 9);
  ribs(R, 17, 32, 6, 8, 35, b);
  screw(R, 106, 50, 5);
});
plate('tx_pry', 181, 1, (R, a, b) => {
  R.tube(P().m(6, 65).c(39, 56, 31, 28, 86, 33).l(168, 33), a, 17);
  box(R, 73, 21, 66, 24, b, 6);
  ribs(R, 82, 24, 7, 8, 18);
  R.part(P().poly([157, 25, 178, 17, 170, 32, 178, 47, 157, 41]), a);
  slit(R, 12, 59, 9, 5, C.steelL);
});
plate('tx_square', 143, 3, (R, a, b, k) => {
  R.part(P().rp([5, 7, 28, 7, 28, 71, 137, 71, 137, 93, 5, 93], 3), a);
  if (k) R.tube(P().m(16, 16).l(124, 81), b, 12);
  if (k === 2) R.line(P().m(16, 81).l(65, 44), C.steelD, 6);
  ribs(R, 35, 72, 16, 6, 9);
  ribs(R, 34, 71, 4, 30, 14, C.ink);
  dot(R, 16, k ? 17 : 82, 7, b);
});
plate('tx_jet', 155, 1, (R, a, b) => {
  R.tube(P().m(21, 75).q(42, 8, 78, 49).q(138, 79, 142, 23), C.rubber, 9);
  R.part(P().rp([117, 27, 131, 5, 151, 12, 144, 42], 4), C.steelL);
  box(R, 14, 22, 85, 70, a, 19, 6);
  pipe(R, 6, 41, 53, 35, b);
  R.part(P().ell(19, 58, 14, 18), C.gunD);
  ribs(R, 59, 31, 5, 7, 40);
  mark(R, 'drop', 37, 58, 10, C.bone);
});

// Hardware & machine room
plate('tx_shim', 118, 4, (R, a, b, k) => {
  const fill = P();
  for (const [x, y, r] of [[41, 41, 35], [83, 63, 30]]) {
    circle(R, x, y, r, r * .52, x === 41 ? a : b);
    if (k % 2) fill.poly([x - 6, y - r, x + 3, y - r, x + 12, y - r * .4, x + 5, y - r * .4]);
    if (k === 2) R.line(P().circ(x, y, r * .77), C.ink, 1.5);
    if (k === 3) marks(R, x, y, r - 2, 8, C.leather);
  }
  if (k % 2) R.fill(fill, C.gunD);
});
plate('tx_pins', 141, 5, (R, a, b, k) => {
  const lines = P(), heads = P(), n = k === 2 ? 2 : k === 4 ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const y = 9 + (i + .5) * 82 / n, x = 5 + i % 2 * 12;
    const h = k === 2 ? 22 : k === 4 ? 11 : 8;
    lines.rr(x + 4, y - h * .5, 113, h, 4);
    if (k === 0) lines.rp([x + 68, y, x + 112, y - 8, x + 113, y - 3], 3);
    if (k < 4) heads.rr(x, y - h * .8, 15, h * 1.6, 4);
  }
  R.part(lines, a, { d: 2.5 });
  if (k < 4) R.part(heads, b);
  else box(R, 44, 7, 35, 85, C.paper);
  R.line(P().m(38, 10).l(41, 90), b, 3);
});
plate('tx_grate', 134, 4, (R, a, b, k) => {
  box(R, 6, 9, 122, 82, a);
  slit(R, 17, 19, 100, 62, C.ink);
  const rows = P(), step = 16 - 2 * k;
  for (let y = 24; y <= 80; y += step) rows.m(14, y).l(120, y);
  R.line(rows, b, 3.4, { u: true });
  ribs(R, 20, 18, 7 + 2 * k, 96 / (7 + 2 * k), 64, a, k % 2 ? 5 : 0, 1);
  studs(R, 12, 14, 110, 71);
  R.line(P().m(11, 86).l(120, 86), C.steelL, 1);
});
plate('tx_clevis', 100, 5, (R, a, b, k) => {
  const w = 22 + k * 2;
  R.tube(P().m(50 - w, 78).l(50 - w, 33).c(50 - w, 1, 50 + w, 1, 50 + w, 33).l(50 + w, k === 1 ? 39 : 78), a, 16);
  if (k === 1) {
    R.tube(P().m(29, 79).q(68, 102, 77, 54), a, 13);
    R.line(P().m(38, 37).l(75, 54), b, 5);
  } else {
    pipe(R, 9, 67, 81, 16, b);
    for (const x of [39 - w, 39 + w]) box(R, x, 53, 22, 38, a);
    if (k > 1) dot(R, 50, 30, 14, C.steelD);
    if (k === 3) ribs(R, 35, 68, 5, 6, 13);
  }
  screw(R, 50 - w, 74, 6);
});
plate('tx_button', 103, 1, (R, a, b) => {
  box(R, 9, 8, 85, 84, C.steelD, 9);
  studs(R, 20, 18, 63, 63);
  dot(R, 52, 53, 34, b);
  dot(R, 52, 47, 27, a, 7);
  glint(R, P().ell(44, 34, 12, 4, false, -.39), .46);
});
plate('tx_dial', 102, 5, (R, a, b, k) => {
  pipe(R, 34, 68, 32, 28, b);
  dot(R, 51, 42, 40, a);
  dot(R, 51, 42, 33, k ? C.paper : C.copper);
  if (!k) {
    R.fill(P().ell(51, 42, 25, 28), C.rust);
    ribs(R, 33, 23, 5, 9, 38);
    glint(R, P().ell(39, 35, 5, 14, false, .6), .5);
  } else {
    marks(R, 51, 42, 30, k === 3 ? 12 : 24, C.gunD);
    const a0 = -.73 * k;
    R.line(P().m(51, 42).l(51 + 26 * Math.cos(a0), 42 + 26 * Math.sin(a0)), C.gunD, 2.4);
    R.line(P().m(51, 42).l(65, k > 2 ? 53 : 22), C.medred, 1.5);
    dot(R, 51, 42, 5, b);
  }
  ribs(R, 40, 81, 5, 5, 12);
});
plate('tx_rotor', 110, 4, (R, a, b, k) => {
  const x = k ? 55 : 69, n = 5 + k;
  if (k) dot(R, x, 50, 45, b);
  else R.part(P().ell(56, 49, 50, 34, false, -.4), a);
  if (k === 1) {
    circle(R, x, 50, 44, 29, C.rubber);
    marks(R, x, 50, 42, 26, C.steelL);
  }
  if (k > 1) {
    const fans = P();
    for (let j = 0; j < n; j++) {
      const a1 = TAU * j / n, a2 = a1 + 3 / n;
      fans.m(x, 50).l(x + 42 * Math.cos(a1), 50 + 42 * Math.sin(a1))
        .q(x + 50 * Math.cos(a2), 50 + 50 * Math.sin(a2), x + 31 * Math.cos(a2), 50 + 31 * Math.sin(a2)).z();
    }
    R.part(fans, a, { d: 3 });
  }
  circle(R, x, 50, 20, 10, k ? C.steel : b);
  screw(R, x, 50, 6);
});
plate('tx_manifold', 171, 2, (R, a, b, k) => {
  const group = P(), screws = P();
  for (let i = 0; i < 3 + k; i++) {
    const x = 23 + i * (k ? 37 : 53);
    group.rr(x, 22, 16, 69, 3);
    screws.rr(x - 6, 10, 28, 17, 3);
  }
  R.part(group, C.steelL);
  R.part(screws, b);
  pipe(R, 5, 40, 161, 31, a);
  ribs(R, 17, 45, 3, 6, 21);
  ribs(R, 139, 45, 3, 6, 21);
  dot(R, 85, 55, 21, C.gunD);
  marks(R, 85, 55, 17, 12, C.bone);
  R.line(P().m(85, 55).l(98, 49), C.flare, 2);
});

// Materials, chemical stores, clinic
plate('tx_wipes', 121, 4, (R, a, b, k) => {
  box(R, 5, 33, 111, 56, a, 5);
  box(R, 5, 30, 111, 22, shade(a, .2));
  slit(R, 28, 35, 65, 11);
  R.part(P().rp([36, 40, 21, 22, 55, 8, 77, 9, 75, 24, 96, 41], 3), b);
  if (k === 3) ribs(R, 40, 15, 6, 5, 20, C.kraft);
  else R.line(P().m(47, 38).l(48, 20).l(62, 14), C.gunD, 1, { a: .45 });
  slit(R, 24, 62, 70, 13, b);
  seal(R, ['drop', 'eye', 'gear', 'heart'][k], 61, 69, 16, a);
});
plate('tx_sachet', 97, 4, (R, a, b, k) => {
  const sack = P().rp([9, 7, 89, 7, 85, 27, 93, 78, 87, 94, 8, 94, 4, 77, 12, 24], 5);
  R.part(sack, a, { d: 10 });
  stitch(R, P().m(12, 13).l(88, 13).m(10, 87).l(89, 87), sack);
  ribs(R, 21, 18, 8, 8, 7, C.bone, 2);
  slit(R, 18, 32, 61, 43, b, .88);
  mark(R, ['drop', 'sun', 'gear', 'leaf'][k], 48, 53, 17, shade(a, -.3));
  R.line(P().m(11, 82).l(27, 74).m(87, 78).l(74, 72), C.ink, 1.4, { a: .5 });
});
plate('tx_block', 132, 5, (R, a, b, k) => {
  const top = P().poly([7, 31, 42, 10, 126, 19, 91, 42]);
  R.part(top, shade(a, .22));
  R.part(P().poly([91, 42, 126, 19, 126, 69, 91, 89]), shade(a, -.18));
  const face = R.part(P().poly([7, 31, 91, 42, 91, 89, 7, 76]), a);
  if (k === 2) {
    const lines = P();
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) lines.circ(16 + 13 * i, 42 + 13 * j + i * 2, 3);
    R.fill(lines, C.gunD);
  } else if (k < 2) {
    R.fill(P().poly([30, 34, 60, 38, 60, 84, 30, 79]), b);
    mark(R, k ? 'flame' : 'wave', 45, 56, 13, C.leather);
    R.fill(P().poly([30, 34, 65, 13, 96, 16, 60, 38]), shade(b, .2));
  } else {
    const bands = P();
    for (let y = 41; y < 72; y += k === 3 ? 9 : 15) bands.m(7, y).l(91, y + 12);
    R.line(bands, b, 3, { clip: face });
    R.line(P().m(91, 49).l(125, 27).m(92, 78).l(125, 57), b, 2);
  }
});
plate('tx_amp', 118, 6, (R, a, b, k) => {
  const glass = P(), fill = P(), lids = P(), limit = k === 3 || k === 5 ? 3 : 2, step = 102 / limit;
  if (k === 5) box(R, 4, 15, 110, 69, C.gunD);
  for (let i = 0; i < limit; i++) {
    const x = 9 + step * (i + .5), r = step * .37;
    glass.rp([x - 8, 15, x + 8, 15, x + 8, 30, x + r, 39, x + r, 92, x - r, 92, x - r, 39, x - 8, 30], 5);
    fill.rr(x - r + 2, 44 + i * 5, r * 2 - 4, 45 - i * 5, 3);
    lids.rr(x - 11, 6, 22, 14, 3);
  }
  R.part(glass, C.glass);
  R.part(lids, b);
  if (k !== 4) R.fill(fill, a);
  for (let i = 0; i < limit; i++) {
    const x = 9 + step * (i + .5);
    glint(R, P().rr(x - step * .26, 41, 3, 37, 1.5), .62);
    if (k === 3) R.fill(P().circ(x, 59, 3 + i), C.bone);
    if (k === 0) {
      R.fill(P().circ(x, 56 + 6 * i, 5), C.paper);
      ribs(R, x - 12, 75, 5, 6, 8);
    }
    if (k === 1 || k === 2) {
      slit(R, x - 11, 65, 22, 8, b);
      if (k === 1) mark(R, 'wave', x, 58, 10, C.copper);
    }
  }
  if (k === 5) box(R, 6, 66, 107, 28, b);
});
plate('tx_corner', 110, 3, (R, a, b, k) => {
  const bracket = k === 1 ? P().rp([42, 7, 67, 7, 67, 37, 103, 37, 103, 62, 67, 62, 67, 93, 42, 93, 42, 62, 6, 62, 6, 37, 42, 37], 3)
    : P().rp([12, 10, 43, 10, 43, 60, 99, 60, 99, 90, 12, 90], 4);
  R.part(bracket, a, { d: 6 });
  if (k === 2) R.tube(P().m(25, 22).l(89, 72), b, 10);
  const holes = P();
  for (const [x, y] of k === 1 ? [[18, 50], [55, 19], [55, 80], [93, 50]] : [[28, 22], [28, 46], [56, 74], [84, 74]]) holes.circ(x, y, 5);
  R.fill(holes, OUTLINE);
  R.line(holes, C.steelL, 1.4);
  screw(R, k === 1 ? 54 : 28, k === 1 ? 50 : 74, 8, b);
});
plate('tx_wedge', 155, 2, (R, a, b, k) => {
  R.part(P().poly([7, 70, 43, 45, 149, 9, 117, 30]), shade(a, .15));
  R.part(P().poly([117, 30, 149, 9, 149, 69, 117, 91]), shade(a, -.33));
  R.part(P().poly([7, 70, 117, 30, 117, 91]), a, { d: 2 });
  R.line(P().m(32, 67).q(91, 65, 111, 48).m(50, 73).l(109, 78), b, 1.3);
  if (k) seal(R, 'ship', 94, 63, 18, a);
});
plate('tx_pane', 130, 3, (R, a, b, k) => {
  box(R, 7, 8, 116, 84, C.steelD);
  box(R, 10, 10, 110, 73, a, 2);
  if (k === 1) seal(R, 'wave', 65, 46, 28, b);
  else {
    const lines = P();
    for (let y = 12; y < 77; y += 10) lines.m(12, y + 6).c(49, y - 7, 64, y + 19, 118, y + 4);
    R.line(lines, b, 2.1, { a: .8 });
    R.fill(P().poly([24, 80, 56, 11, 79, 11, 46, 80]), C.bone, { a: .42 });
  }
  studs(R, 18, 18, 94, 56);
});
plate('tx_kidney', 143, 2, (R, a, b, k) => {
  const pan = P().m(7, 61).c(-2, 8, 128, -8, 136, 51).c(140, 99, 97, 87, 73, 78).c(47, 73, 11, 108, 7, 61).z();
  R.part(pan, a, { d: 8 });
  R.part(P(0, 71, 50, .84).m(7, 61).c(-2, 8, 128, -8, 136, 51).c(140, 99, 97, 87, 73, 78).c(47, 73, 11, 108, 7, 61).z(), shade(a, -.2), { inset: true });
  R.line(P().m(26, 68).q(25, 21, 97, 34), C.bone, 2.2);
  if (k) ribs(R, 44, 37, 5, 14, 30, b, 7, 1);
});
plate('tx_eye', 130, 3, (R, a, b, k) => {
  if (k === 1) {
    R.tube(P().m(8, 49).c(0, 0, 126, 0, 121, 49).m(40, 43).l(92, 43), b, 8);
    for (const x of [34, 96]) lens(R, x, 53, 28, C.glass);
  } else {
    R.tube(P().m(63, 51).l(117, 82), b, 15);
    dot(R, 44, 45, 40, a);
    if (k === 2) {
      lens(R, 44, 45, 31, C.glass);
      marks(R, 44, 45, 37, 12, C.bone);
    } else {
      dot(R, 44, 45, 7, C.rubber);
      R.line(P().circ(44, 45, 24), b, 2);
    }
  }
});

// Harbour gear
plate('tx_bobbin', 105, 4, (R, a, b, k) => {
  if (k === 1) {
    R.tube(P().m(28, 43).q(15, 6, 52, 6).q(91, 6, 76, 44), b, 7);
    R.part(P().rp([40, 32, 66, 32, 91, 90, 52, 95, 14, 90], 4), a);
    for (let i = -3; i <= 3; i++) R.line(P().m(52 + 3 * i, 45).l(52 + 9 * i, 91), b, 1.5);
    box(R, 32, 30, 42, 15, C.brass);
  } else {
    box(R, 26, 12, 52, 74, a);
    for (const y of [9, 80]) box(R, 15, y, 74, 12, b);
    const coil = P();
    for (let i = 0; i < 8; i++) coil.m(26, 31 + i * 6).l(78, 22 + i * 6);
    if (k) {
      R.tube(coil, k === 3 ? C.steel : C.kraft, 6);
      R.tube(P().m(72, 55).q(96, 42, 94, 84), b, 3);
    } else ribs(R, 33, 25, 5, 9, 51);
  }
});
plate('tx_oar', 233, 1, (R, a, b) => {
  R.tube(P().m(16, 26).l(16, 74).m(16, 50).l(169, 50), C.steelL, 11);
  R.part(P().rp([115, 50, 155, 17, 225, 12, 225, 88, 155, 83], 9), a);
  R.line(P().m(115, 50).l(219, 50), b, 6);
  R.line(P().m(162, 27).l(219, 25).m(162, 73).l(219, 75), shade(a, -.32), 1.6);
  box(R, 56, 37, 42, 26, C.gunD);
  screw(R, 78, 50, 7);
});
plate('tx_look', 178, 2, (R, a, b, k) => {
  if (k) box(R, 29, 30, 89, 40, b);
  for (const y of k ? [26, 74] : [50]) {
    pipe(R, 10, y - 13, 100, 26, C.gunD);
    pipe(R, 37, y - 19, 111, 38, a);
    ribs(R, 47, y - 14, 6, 8, 28);
    box(R, 118, y - 22, 22, 44, b);
    lens(R, 149, y, 22, C.teal);
  }
});
plate('tx_wheel', 102, 2, (R, a, b, k) => {
  const handles = P();
  for (let i = 0; i < 8; i++) {
    const ang = i * TAU / 8;
    handles.m(51, 50).l(51 + Math.cos(ang) * 46, 50 + Math.sin(ang) * 46);
  }
  R.tube(handles, a, k ? 7 : 4);
  circle(R, 51, 50, 37, k ? 27 : 32, a);
  R.line(P().circ(51, 50, 33), b, 1.5);
  if (!k) R.part(P().rp([49, 49, 71, 6, 66, 41, 93, 47], 3), b);
  dot(R, 51, 50, 12, b);
  screw(R, 51, 50, 6);
});
