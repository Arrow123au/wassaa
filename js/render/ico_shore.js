// Coastal treasures. Cold glass, warm mounts, and a facet that catches the light even at one cell.
import { P, glint } from './iconkit.js';
import { plate, box, dot, slit } from './tidepaint.js';

const ink = '#152139', moon = '#f9eece', tin = '#b4d0de', gold = '#edab47', brass = '#a86532';
const red = '#cf4853', rose = '#ff977f', blue = '#3652af', dark = '#274361', aqua = '#32818d', ice = '#80efe1';
const form = (id, w, draw) => plate('sh_' + id, w, 1, draw);
const poly = (...pts) => P().poly(pts);
function flash(R, x, y, a = 6) {
  R.glow(x, y, a * 2.4, '#ffe9c3', .42);
  R.fill(poly(x - a, y, x - 1, y - 1, x, y - a * 1.45, x + 1, y - 1, x + a, y, x + 1, y + 1, x, y + a * 1.45, x - 1, y + 1), '#fffbe1', { add: true });
}
function gem(R, x, y, r, c = ice) {
  dot(R, x, y, r, c, r * .45);
  glint(R, P().ell(x - r * .26, y - r * .38, r * .38, r * .23), .83);
}
const stroke = (R, p, c = moon, w = 1.7) => R.line(p, c, w, { u: true });
function base(R, x, y, w, c = brass) {
  box(R, x - w / 2, y, w, 12, c, 4, 4);
  slit(R, x - w / 2 + 3, y + 3, w - 6, 2, moon);
  slit(R, x - w / 2 + 5, y + 8, w - 10, 1.5, ink);
}
function ring(R, x, y, r, c = gold) {
  R.part(P().circ(x, y, r).circ(x, y, r * .72, true), c, { d: 3 });
}
function dial(R, x, y, r, n, start = 0, end = Math.PI * 2) {
  const p = P();
  for (let j = 0; j < n; j++) {
    const a = start + (end - start) * j / n, u = Math.cos(a), v = Math.sin(a), l = j % 3 === 0 ? 6 : 3;
    p.m(x + u * r, y + v * r).l(x + u * (r - l), y + v * (r - l));
  }
  stroke(R, p, moon, 1.6);
}

form('beacon', 100, R => {
  R.part(P().rr(12, 9, 76, 75, 17), dark, { d: 8 });
  R.fill(P().rr(20, 16, 60, 60, 10), blue);
  for (const [x, y, c] of [[35, 30, red], [64, 42, aqua]]) {
    R.fill(poly(x - 11, 75, x - 5, y, x + 5, y, x + 10, 75), moon);
    R.fill(poly(x - 7, y + 18, x + 6, y + 11, x + 7, y + 19, x - 8, y + 26), c);
    R.fill(poly(x - 9, y, x, y - 10, x + 9, y), gold);
    R.glow(x, y + 4, 16, '#ffcc5a', .92);
  }
  R.fill(P().m(15, 64).q(34, 78, 50, 67).q(72, 55, 85, 69).l(81, 81).l(17, 81).z(), ice);
  base(R, 50, 79, 86); flash(R, 35, 34);
});

form('tide', 100, R => {
  const body = poly(7, 43, 27, 11, 72, 8, 94, 39, 78, 76, 45, 94, 14, 72);
  R.part(body, blue, { d: 5 });
  R.fill(P().m(10, 56).c(49, 63, 55, 14, 94, 39).l(78, 76).l(45, 94).l(14, 72).z(), aqua);
  R.fill(poly(27, 11, 44, 34, 72, 8, 58, 36, 93, 39, 52, 42, 45, 94, 26, 50, 7, 43, 34, 36), ice, { a: .36 });
  stroke(R, P().m(12, 58).c(52, 62, 53, 18, 91, 39), moon, 2);
  const bubbles = P();
  for (const [x, y] of [[19, 58], [30, 56], [40, 52], [52, 44], [63, 38], [74, 35], [84, 36]]) bubbles.circ(x, y, 2.5);
  R.fill(bubbles, moon); glint(R, poly(27, 11, 62, 9, 42, 21, 15, 36)); flash(R, 26, 16);
});

form('chime', 64, R => {
  ring(R, 32, 12, 8);
  R.part(P().m(7, 57).q(17, 50, 14, 32).c(16, 10, 48, 10, 50, 32).q(47, 50, 57, 57).z(), brass, { d: 4 });
  const colors = [red, rose, gold, ice, aqua, blue, '#9b7dcd'];
  colors.forEach((c, i) => R.fill(P().rr(12 + i * 6, 34 + Math.abs(i - 3) * 2, 4.8, 14 - Math.abs(i - 3) * 2, 2), c));
  box(R, 4, 53, 56, 6, gold);
  stroke(R, P().m(32, 59).l(32, 86), tin, 2.5);
  R.part(poly(30, 68, 43, 66, 37, 94, 24, 96), aqua, { d: 2 });
  dot(R, 32, 62, 4, red); flash(R, 22, 22, 5);
});

form('snow', 100, R => {
  dot(R, 50, 44, 39, dark, 7);
  R.fill(P().m(17, 58).q(46, 53, 81, 58).q(53, 98, 17, 58), tin);
  R.fill(poly(25, 46, 75, 46, 63, 57, 35, 57), brass);
  stroke(R, P().m(26, 45).l(74, 45).m(49, 45).l(49, 23).m(61, 39).l(73, 57), gold, 2.6);
  R.fill(poly(46, 24, 46, 42, 32, 42), moon);
  const snow = P();
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4, r = 8 + 25 * ((i * 7) % 23) / 23;
    snow.circ(50 + r * Math.cos(a), 40 + r * Math.sin(a), i % 3 ? 1 : 1.9);
  }
  R.fill(snow, '#f5faff');
  stroke(R, P().m(18, 42).q(21, 18, 44, 12), ice, 3);
  base(R, 50, 76, 66); flash(R, 28, 22);
});

form('track', 164, R => {
  R.part(P().rr(5, 12, 154, 76, 8), dark, { d: 7 });
  R.fill(P().rr(13, 20, 138, 60, 4), aqua);
  R.fill(P().circ(123, 34, 12), moon);
  const glass = P().m(13, 66).l(149, 66).m(13, 71).l(149, 71);
  for (let i = 0; i < 3; i++) {
    const x = 18 + 41 * i;
    glass.rr(x, 42, 39, 19, 4).circ(x + 8, 63, 3).circ(x + 31, 63, 3);
    for (let k = 0; k < 4; k++) glass.rect(x + 4 + 8 * k, 46, 5, 6);
  }
  stroke(R, glass, moon, 1.65);
  glint(R, poly(12, 18, 63, 18, 26, 79, 12, 80), .24);
  for (const x of [12, 151]) box(R, x - 5, 77, 10, 14, gold);
  flash(R, 136, 54);
});

form('tern', 164, R => {
  R.part(P().m(88, 52).q(54, 7, 8, 19).q(49, 33, 58, 66).l(23, 73).l(60, 82).q(92, 74, 104, 58).l(127, 51)
    .l(110, 46).q(117, 21, 156, 8).q(108, 6, 88, 52).z(), red, { d: 7 });
  R.fill(poly(8, 19, 57, 30, 83, 56, 50, 34), rose);
  R.fill(poly(155, 8, 111, 20, 91, 49, 122, 20), gold);
  R.fill(P().m(52, 77).q(83, 70, 93, 51).q(98, 41, 111, 48).l(125, 51).l(103, 58).q(78, 82, 52, 77), moon);
  R.fill(P().circ(104, 50, 2.4), ink);
  stroke(R, P().m(121, 51).q(134, 66, 128, 79).m(124, 51).q(122, 62, 128, 79), gold);
  gem(R, 128, 82, 8, blue); flash(R, 125, 78);
});

form('fan', 150, R => {
  const p = P();
  for (let i = 0; i <= 12; i++) {
    const a = (i - 6) * .18, x = 75 + Math.sin(a) * (i % 2 ? 75 : 82), y = 89 - Math.cos(a) * (i % 2 ? 75 : 82);
    if (i) p.l(x, y); else p.m(x, y);
  }
  R.part(p.l(75, 92).z(), gold, { d: 5 });
  const ribs = P();
  for (let i = -6; i <= 6; i++) {
    const a = i * .18, r = i % 2 ? 74 : 81;
    ribs.m(75, 89).l(75 + Math.sin(a) * r, 89 - Math.cos(a) * r);
  }
  stroke(R, ribs, brass, 2);
  stroke(R, P().m(21, 58).q(75, -4, 129, 58), moon, 3);
  R.fill(P().m(37, 64).q(75, 23, 113, 64).l(75, 89).z(), red, { a: .77 });
  gem(R, 75, 84, 9); flash(R, 47, 15);
});

form('pearl', 100, R => {
  ring(R, 50, 13, 9);
  dot(R, 50, 55, 37, gold, 6);
  dot(R, 50, 55, 31, ink, 9);
  R.fill(P().m(42, 25).c(24, 44, 41, 78, 80, 59).c(64, 102, -5, 76, 26, 36).z(), moon);
  R.fill(P().ell(52, 35, 17, 7), blue, { a: .67 });
  stroke(R, P().m(38, 17).l(50, 26).l(63, 17), rose, 4);
  glint(R, P().ell(42, 33, 7, 4), .75); flash(R, 30, 49, 8);
});

form('arms', 100, R => {
  const paths = P();
  for (let i = 0; i < 8; i++) {
    const x = 10 + i * 11.4, y = 11 + Math.abs(i - 3.5) * 5;
    paths.m(50, 72).q(x + (i < 4 ? -7 : 7), 72, x, y);
    gem(R, x, y, 5.1, [rose, ice, moon, red][i % 4]);
  }
  R.tube(paths, gold, 4.5);
  R.part(P().ell(50, 76, 37, 14), brass, { d: 3 });
  R.fill(P().ell(50, 73, 30, 7), ink);
  stroke(R, P().m(17, 80).q(50, 97, 83, 80), moon, 2.1); flash(R, 33, 20);
});

form('anchor', 100, R => {
  R.part(P().ell(49, 56, 37, 34).ell(49, 54, 27, 23, true), gold, { d: 6 });
  stroke(R, P().m(15, 61).q(48, 109, 83, 61), moon, 2);
  ring(R, 50, 17, 10, tin);
  R.tube(P().m(50, 27).l(50, 62).m(34, 33).l(66, 33).m(26, 43).q(50, 80, 74, 43), tin, 6);
  R.fill(poly(19, 38, 34, 45, 24, 52), moon); R.fill(poly(81, 38, 66, 45, 76, 52), moon);
  gem(R, 50, 33, 7, aqua); flash(R, 22, 37);
});

form('scallop', 100, R => {
  const shell = P().m(20, 80).q(-2, 39, 15, 27).q(18, 13, 36, 16).q(51, 1, 65, 16)
    .q(83, 12, 87, 30).q(103, 47, 79, 80).l(63, 89).l(35, 89).z();
  R.part(shell, gold, { d: 8 });
  const ribs = P();
  for (let i = -4; i <= 4; i++) ribs.m(50 + i * 2, 79).l(50 + i * 9, 14 + i * i * 1.7);
  stroke(R, ribs, brass, 2.2);
  R.part(P().ell(50, 64, 37, 26), tin, { d: 4 });
  R.fill(P().ell(50, 64, 31, 20), aqua);
  glint(R, poly(25, 60, 56, 46, 41, 81, 23, 72), .59);
  stroke(R, P().m(33, 77).l(65, 49), moon);
  gem(R, 50, 85, 7, red); flash(R, 24, 47);
});

form('spiral', 156, R => {
  R.part(P().m(7, 57).q(9, 13, 64, 22).q(103, 23, 138, 44).l(151, 42).l(147, 60)
    .c(99, 54, 93, 93, 57, 81).q(30, 99, 7, 57).z(), moon, { d: 8 });
  const whorl = P().m(113, 38).q(101, 49, 120, 62).m(88, 29).q(70, 48, 98, 66)
    .m(82, 73).c(14, 124, -5, 32, 49, 33).c(86, 33, 67, 78, 41, 59).q(31, 49, 50, 49);
  R.tube(whorl, gold, 6.5);
  R.part(poly(128, 39, 150, 38, 150, 64, 130, 65), brass, { d: 4 });
  gem(R, 48, 51, 6, red); flash(R, 37, 29); flash(R, 136, 44, 4);
});

form('watch', 90, R => {
  ring(R, 45, 12, 9); box(R, 36, 16, 18, 9, brass);
  dot(R, 45, 57, 38, gold, 6); dot(R, 45, 57, 32, ink, 5);
  dial(R, 45, 57, 29, 24);
  R.fill(P().m(33, 48).q(21, 56, 35, 63).q(14, 58, 33, 48), moon);
  stroke(R, P().m(24, 67).q(34, 62, 46, 68).q(55, 73, 66, 67), ice);
  stroke(R, P().m(32, 43).l(45, 57).l(64, 37), gold, 3.2);
  stroke(R, P().m(40, 51).l(56, 74), red, 1.6);
  gem(R, 45, 57, 3.8); flash(R, 20, 32);
});

form('balance', 110, R => {
  R.tube(P().m(55, 15).l(55, 83).m(11, 35).q(54, 9, 99, 35), gold, 5);
  for (const [x, c] of [[24, gold], [86, tin]]) {
    stroke(R, P().m(x - 18, 58).l(x, 28).l(x + 18, 58).m(x, 28).l(x, 57), c, 2.3);
    R.part(P().m(x - 20, 56).l(x + 20, 56).q(x, 79, x - 20, 56), c, { d: 4 });
    gem(R, x, 28, 4, rose);
  }
  base(R, 55, 81, 53, dark); gem(R, 55, 19, 9, aqua); flash(R, 50, 15);
});

form('orbit', 106, R => {
  base(R, 53, 82, 58);
  R.tube(P().m(29, 79).l(74, 11), tin, 4);
  dot(R, 53, 46, 22, blue, 6);
  for (let i = 0; i < 3; i++) {
    const a = i * 1.03 - .31;
    R.tube(P().ell(53, 46, 45, 17, false, a), [gold, tin, rose][i], 3.8);
    gem(R, 53 + Math.cos(a) * 45, 46 + Math.sin(a) * 45, 4, [red, ice, moon][i]);
  }
  const glints = P().circ(36, 35, 2).circ(61, 41, 2).circ(47, 60, 1.5).circ(64, 61, 1);
  R.fill(glints, moon);
  flash(R, 45, 42, 9); flash(R, 73, 16);
});

form('arc', 142, R => {
  R.part(P().m(9, 61).q(57, 121, 130, 68).l(120, 52).q(62, 92, 23, 46).z(), tin, { d: 6 });
  R.tube(P().m(16, 54).l(66, 16).l(126, 62).m(66, 16).l(60, 85), gold, 6);
  const ticks = P();
  for (let i = -6; i < 7; i++) {
    const x = 65 + 9 * i, y = 85 - i * i * .68 + i * .6;
    ticks.m(x, y + 2).l(x - i * .75, y - (i % 3 ? 3 : 7));
  }
  stroke(R, ticks, ink, 1.6);
  R.tube(P().m(78, 43).l(124, 24), dark, 14);
  R.part(P().ell(124, 24, 5, 10, false, -.35), ice, { d: 3 });
  gem(R, 65, 16, 11, aqua); gem(R, 60, 82, 5, red); flash(R, 59, 12);
});

form('horn', 163, R => {
  R.tube(P().m(17, 46).l(98, 46).c(134, 47, 118, 80, 96, 80).l(57, 80)
    .c(32, 80, 33, 57, 56, 57).l(95, 57), gold, 9);
  R.part(P().m(82, 52).q(136, 44, 143, 11).l(146, 81).q(132, 60, 82, 63).z(), gold, { d: 7 });
  R.part(P().ell(145, 46, 12, 36), brass, { d: 5 });
  R.fill(P().ell(146, 46, 8, 26), ink, { a: .78 });
  box(R, 5, 38, 17, 16, tin, 5);
  stroke(R, P().m(50, 59).l(50, 31).m(62, 59).l(62, 31).m(74, 59).l(74, 31), tin, 5);
  flash(R, 111, 46); flash(R, 141, 14);
});

form('diver', 72, R => {
  ring(R, 59, 60, 9, brass);
  R.tube(P().m(25, 66).l(20, 89).l(10, 89).m(42, 67).l(46, 89).l(55, 89), brass, 10);
  box(R, 18, 39, 33, 34, dark, 9);
  R.tube(P().m(19, 47).q(3, 54, 10, 71).m(52, 44).l(63, 36).l(61, 26), gold, 8);
  dot(R, 34, 28, 23, brass, 6); dot(R, 29, 27, 16, gold, 4);
  gem(R, 29, 27, 12, aqua); gem(R, 62, 21, 6, moon);
  stroke(R, P().m(25, 51).l(25, 68).m(43, 51).l(43, 68).m(19, 62).l(50, 62), tin, 3);
  flash(R, 20, 18, 5);
});

form('seal', 100, R => {
  R.part(poly(16, 53, 48, 34, 87, 48, 87, 75, 48, 94, 16, 77), dark, { d: 7 });
  R.part(poly(16, 53, 48, 36, 87, 48, 49, 70), aqua, { d: 3 });
  stroke(R, P().m(17, 70).l(48, 86).l(86, 69).m(49, 69).l(49, 91), gold, 3);
  ring(R, 50, 28, 21);
  box(R, 35, 43, 30, 10, brass);
  gem(R, 50, 28, 11, red);
  for (const x of [26, 62]) stroke(R, P().m(x, 58).q(x + 6, 52, x + 10, 60), moon, 2);
  flash(R, 35, 14);
});

form('whale', 160, R => {
  R.part(P().m(6, 51).c(9, 10, 80, 14, 98, 43).q(125, 68, 128, 39).q(108, 38, 106, 16)
    .q(127, 18, 132, 31).q(139, 14, 156, 22).q(151, 38, 138, 41)
    .c(145, 93, 36, 99, 15, 67).z(), moon, { d: 8 });
  R.fill(P().m(9, 55).q(26, 76, 75, 68).q(93, 67, 128, 64).q(56, 108, 9, 55), tin);
  R.part(P().ell(59, 36, 25, 14), brass, { d: 5 });
  R.fill(P().ell(59, 35, 19, 9), ink);
  R.tube(P().m(54, 35).q(83, 9, 119, 10), red, 2.8);
  gem(R, 27, 51, 5, blue); flash(R, 44, 29);
});

form('bloom', 62, R => {
  R.tube(P().m(26, 40).l(29, 94).m(37, 40).l(36, 92), gold, 3.5);
  R.fill(P().m(34, 61).q(12, 63, 8, 49).q(29, 48, 34, 61), aqua);
  const petals = P();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, x = 31 + Math.cos(a) * 17, y = 29 + Math.sin(a) * 17;
    petals.ell(x, y, 10, 6, false, a);
  }
  R.part(petals, tin, { d: 2 });
  gem(R, 31, 29, 12, ice); dot(R, 31, 29, 4, gold);
  stroke(R, P().m(43, 47).l(48, 65).m(40, 44).l(43, 56), tin, 1.7);
  gem(R, 48, 68, 4, rose); flash(R, 18, 14, 5);
});

form('mask', 76, R => {
  R.part(P().m(6, 24).l(9, 7).l(27, 18).q(38, 13, 49, 18).l(68, 6).l(71, 32)
    .q(60, 89, 38, 94).q(15, 85, 6, 24).z(), moon, { d: 8 });
  R.fill(P().m(38, 18).l(48, 20).l(66, 11).q(74, 49, 44, 61).l(38, 87).z(), gold);
  for (const x of [11, 43]) {
    R.fill(P().m(x, 38).q(x + 10, 52, x + 20, 42).q(x + 5, 61, x, 38), ink);
    stroke(R, P().m(x + 1, 32).q(x + 11, 39, x + 20, 34), red, 3);
  }
  R.fill(poly(27, 71, 36, 67, 48, 71, 38, 77), red);
  stroke(R, P().m(13, 49).q(27, 54, 23, 64).m(62, 48).q(47, 54, 51, 66), aqua, 3.2);
  gem(R, 38, 27, 6, blue); flash(R, 57, 22, 5);
});

form('knot', 100, R => {
  const redCord = P().m(33, 90).q(73, 26, 32, 20).c(-5, 20, 13, 81, 53, 48).q(90, 15, 56, 8);
  const blueCord = P().m(69, 91).q(30, 16, 75, 25).c(112, 33, 77, 80, 53, 48).q(21, 6, 56, 8);
  R.tube(redCord, red, 9); R.tube(blueCord, blue, 9);
  stroke(R, redCord, rose); stroke(R, blueCord, ice);
  for (const x of [32, 69]) {
    box(R, x - 8, 82, 16, 7, gold);
    R.fill(poly(x - 6, 89, x + 6, 89, x + 10, 96, x - 11, 96), brass);
  }
  gem(R, 51, 45, 12, moon); flash(R, 46, 38, 7);
});

form('music', 116, R => {
  box(R, 15, 7, 86, 47, brass, 7);
  box(R, 21, 13, 74, 33, dark, 4);
  R.fill(P().circ(59, 30, 11), moon);
  R.part(poly(15, 50, 101, 50, 111, 68, 107, 92, 9, 92, 5, 68), red, { d: 6 });
  R.fill(poly(15, 50, 101, 50, 111, 69, 5, 69), ink);
  const waves = P();
  for (let i = 0; i < 4; i++) {
    const x = 13 + i * 22, y = 51 - i * 4;
    waves.m(x, 63).q(x + 13, y - 8, x + 22, y).q(x + 13, y + 9, x + 21, 63).z();
  }
  R.part(waves, aqua, { d: 3 });
  stroke(R, P().m(9, 71).l(107, 71).m(11, 86).l(106, 86), gold, 2.4);
  box(R, 50, 68, 16, 14, gold); gem(R, 58, 75, 4, blue); flash(R, 84, 40);
});

form('boat', 168, R => {
  R.part(P().m(5, 50).q(71, 62, 161, 39).l(139, 72).q(80, 92, 25, 76).z(), aqua, { d: 9 });
  R.part(poly(36, 53, 41, 30, 116, 23, 127, 48), blue, { d: 4 });
  R.part(poly(32, 33, 45, 23, 120, 17, 129, 25), ice, { d: 2 });
  const windows = P();
  for (let i = 0; i < 6; i++) windows.rr(45 + 13 * i, 35 - i, 8, 13, 2);
  R.fill(windows, moon);
  stroke(R, P().m(12, 55).q(80, 66, 154, 46), gold, 2.6);
  const fish = P();
  for (const x of [47, 84, 121]) {
    const y = x === 121 ? 64 : 70;
    fish.ell(x, y, 7, 3).m(x - 5, y).l(x - 12, y - 5).l(x - 12, y + 5).z();
  }
  R.fill(fish, ice); flash(R, 37, 32); flash(R, 146, 51);
});

form('crane', 110, R => {
  base(R, 36, 80, 61, dark);
  R.part(poly(14, 81, 30, 35, 31, 11, 52, 7, 47, 33, 60, 81, 48, 81, 34, 52, 24, 81), gold, { d: 4 });
  R.part(poly(8, 30, 18, 20, 98, 10, 104, 19, 37, 36), gold, { d: 4 });
  stroke(R, P().m(14, 25).l(35, 28).l(46, 21).l(57, 28).l(65, 17).l(78, 22).l(85, 13), brass, 2);
  stroke(R, P().m(87, 21).l(87, 64).m(93, 21).l(90, 64), tin, 1.7);
  box(R, 24, 33, 26, 15, red); slit(R, 28, 36, 17, 7, moon);
  R.tube(P().m(88, 58).l(88, 70).q(99, 83, 100, 69), gold, 4);
  flash(R, 39, 14);
});

form('pump', 64, R => {
  box(R, 24, 5, 16, 18, brass);
  R.part(P().m(24, 16).l(40, 16).l(40, 29).q(51, 36, 51, 43).l(51, 88).q(32, 99, 13, 88)
    .l(13, 43).q(13, 35, 24, 29).z(), aqua, { d: 5 });
  R.fill(P().rr(19, 48, 26, 39, 6), gold);
  const bands = P();
  for (let i = 0; i < 5; i++) bands.m(12, 46 + i * 9).q(32, 52 + i * 9, 52, 46 + i * 9);
  stroke(R, bands, brass, 2.4);
  R.tube(P().m(46, 36).l(57, 30).l(57, 77).l(51, 80), tin, 3.5);
  glint(R, P().rr(20, 41, 4, 43, 2), .57);
  gem(R, 32, 33, 6, moon); flash(R, 24, 17, 4);
});

form('tram', 165, R => {
  R.tube(P().m(53, 27).l(75, 7).l(100, 26).m(58, 7).l(92, 7), gold, 4);
  for (const x of [32, 52, 110, 130]) dot(R, x, 82, 10, dark);
  box(R, 7, 24, 151, 57, tin, 10, 7);
  R.fill(P().rr(11, 56, 143, 14, 3), aqua);
  const windows = P();
  for (let i = 0; i < 8; i++) windows.rr(15 + 17.5 * i, 32, 14, 19, 2);
  R.fill(windows, dark);
  const flowers = P().circ(135, 41, 3).circ(141, 43, 2.5).circ(138, 38, 2.5);
  R.fill(flowers, ice);
  stroke(R, P().m(45, 30).l(45, 78).m(117, 30).l(117, 78).m(10, 74).l(151, 74), brass, 2);
  gem(R, 148, 63, 6, moon); flash(R, 148, 62);
});

form('dock', 117, R => {
  R.part(poly(7, 32, 33, 11, 110, 22, 110, 72, 87, 92, 7, 81), brass, { d: 6 });
  R.fill(poly(7, 32, 33, 11, 110, 22, 86, 47), tin);
  R.fill(poly(17, 35, 36, 20, 97, 29, 79, 78, 18, 70), dark);
  const beams = P();
  for (let i = 0; i < 6; i++) beams.m(17 + i * 3, 69 - i * 8).l(78 + i * 3, 77 - i * 8);
  stroke(R, beams, gold, 3);
  R.part(P().m(27, 55).q(37, 22, 90, 40).q(84, 67, 27, 55), red, { d: 5 });
  R.fill(poly(32, 51, 54, 39, 83, 42, 61, 52), moon);
  R.tube(P().m(89, 79).l(89, 43).l(107, 25).m(14, 72).l(14, 35).l(30, 18), ice, 3.5);
  box(R, 35, 77, 30, 8, gold); flash(R, 28, 20);
});

form('kite', 168, R => {
  R.part(poly(48, 43, 16, 8, 43, 11, 100, 39, 131, 30, 150, 34, 106, 53, 51, 90, 11, 92, 53, 57), tin, { d: 6 });
  R.fill(poly(26, 17, 61, 29, 89, 45, 20, 87, 47, 84, 101, 47), blue);
  R.part(P().m(7, 37).l(35, 44).q(125, 33, 159, 46).q(126, 66, 38, 56).l(13, 60).z(), aqua, { d: 6 });
  R.fill(poly(13, 41, 34, 47, 30, 56, 16, 57), red);
  R.part(P().ell(116, 44, 18, 8), dark, { d: 3 });
  glint(R, P().ell(111, 41, 10, 2)); stroke(R, P().m(45, 53).l(101, 50), gold, 3);
  flash(R, 134, 42, 7); flash(R, 31, 79, 4);
});
