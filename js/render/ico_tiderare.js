// 潮の記憶 — 48 pieces. Cool glass and brass at the harbour, hot amber at the works,
// verdigris and silver at the shipyard. A point of reflected light ties the three groups together.
import { D, P, C, TAU, mark, shade, glint } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens, seal } from './tidepaint.js';
import './ico_tideguns.js';
import './ico_tideparts.js';
import './ico_tidegear.js';

const sun = '#ffd884', gold = '#d3963f', tide = '#65c7cb', sea = '#246277', sky = '#bcf3ef';
const ruby = '#e55532', ember = '#ff9947', wax = '#943733', jade = '#36a286', deep = '#203440';
const pearl = '#fbf5da', silver = '#bbd4d9', dusk = '#6d5576';

function gem(R, x, y, r, col) {
  R.fill(P().poly([x, y - r, x + r, y, x, y + r, x - r, y]), shade(col, -.16));
  R.fill(P().poly([x, y - r, x, y + r, x - r, y]), col);
  R.fill(P().poly([x, y - r, x + r, y, x - r, y]), pearl, { a: .46 });
}
function spark(R, x, y, r, col = pearl) {
  R.glow(x, y, r * 2.3, col, .43);
  R.fill(P().poly([x, y - r, x + r * .18, y - r * .15, x + r, y, x + r * .18, y + r * .16,
    x, y + r, x - r * .15, y + r * .16, x - r, y, x - r * .15, y - r * .15]), col, { add: true });
}
function ring(R, x, y, r, w, col) {
  R.part(P().circ(x, y, r).circ(x, y, r - w, true), col, { d: w * .4 });
}
function dial(R, x, y, r, n, col) {
  const strokes = P();
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, dx = Math.cos(a), dy = Math.sin(a), h = i % 3 ? 3 : 6;
    strokes.m(x + dx * r, y + dy * r).l(x + dx * (r - h), y + dy * (r - h));
  }
  R.line(strokes, col, 1.45, { u: true });
}
function dots(R, x, y, n, step, r, col) {
  const row = P();
  for (let i = 0; i < n; i++) row.circ(x + i * step, y, r);
  R.fill(row, col);
}
function relic(key, width, col, art) {
  plate('tr_' + key, width, 1, (R) => {
    R.glow(width * .5, 50, 58, col, .28);
    art(R);
  });
}

// 霧浜港湾地区
relic('rollcall', 86, sun, (R) => {
  R.tube(P().m(44, 35).c(-9, 4, 41, 0, 52, 10).q(69, 18, 45, 31), C.copper, 5);
  const tag = P().rp([34, 14, 52, 14, 76, 38, 76, 91, 10, 91, 10, 38], 6).circ(43, 27, 6, true);
  R.part(tag, gold, { d: 6 });
  R.line(P().rp([37, 19, 49, 19, 71, 40, 71, 85, 15, 85, 15, 40], 4), sun, 1.6);
  R.tube(P().m(42, 16).l(44, 28), C.brass, 4);
  R.fill(P().m(32, 53).c(26, 66, 40, 60, 37, 73).c(35, 84, 53, 79, 50, 67).c(55, 58, 58, 43, 41, 48).z(), C.leather);
  R.fill(P().circ(50, 41, 5).circ(41, 41, 3.5).circ(34, 43, 3).circ(29, 47, 2.2).circ(26, 52, 1.9), C.leather);
  spark(R, 68, 37, 9);
});
relic('lighthouse', 58, sky, (R) => {
  box(R, 4, 4, 50, 11, deep);
  R.part(P().rp([9, 15, 49, 15, 39, 58, 19, 58], 2), sky, { d: 5 });
  R.fill(P().poly([11, 21, 42, 36, 40, 45, 14, 31]), sea);
  R.fill(P().poly([19, 17, 26, 17, 27, 55, 22, 55]), pearl, { a: .65 });
  box(R, 10, 55, 38, 6, gold);
  box(R, 16, 61, 26, 14, sea);
  R.fill(P().poly([25, 68, 33, 68, 57, 96, 1, 96]), tide, { a: .45 });
  ribs(R, 18, 61, 4, 7, 15, sky);
  R.part(P().poly([12, 75, 46, 75, 29, 94]), C.copper);
  spark(R, 29, 69, 12);
});
relic('skyline', 153, tide, (R) => {
  for (const [y, col] of [[24, deep], [14, sea], [4, tide]]) {
    const map = P().rp([4, 31 + y, 66, 4 + y, 149, 27 + y, 82, 71 + y], 4);
    R.part(map, col, { d: 4, alpha: .9 });
    R.line(P().m(23, 32 + y).l(104, 37 + y).l(94, 56 + y).m(84, 16 + y).l(38, 43 + y), sky, 1.3, { clip: map, a: .8 });
  }
  const streets = P().m(18, 32).l(48, 30).l(57, 41).l(79, 35).l(93, 44).l(133, 29);
  R.line(streets, sun, 2);
  for (const [x, y, h] of [[48, 30, 13], [57, 41, 22], [79, 35, 27], [93, 44, 20], [104, 53, 15]]) {
    R.fill(P().poly([x - 4, y - h, x + 5, y - h - 2, x + 5, y - 2, x - 4, y + 1]), sea);
    R.line(P().m(x - 4, y).l(x - 4, y - h).l(x + 6, y - h - 2), pearl, 1.4);
  }
  spark(R, 79, 7, 8);
});
relic('waltz', 103, sun, (R) => {
  dot(R, 52, 50, 46, C.gunD);
  const grooves = P();
  for (let i = 22; i <= 44; i += 3) grooves.circ(52, 50, i);
  R.line(grooves, C.brass, 1, { u: true });
  R.fill(P().poly([32, 9, 52, 50, 69, 92, 87, 80, 52, 50, 15, 23]), C.paper, { a: .27 });
  dot(R, 52, 50, 19, gold);
  ring(R, 52, 50, 13, 3, wax);
  R.fill(P().circ(52, 50, 4), deep);
  spark(R, 22, 20, 10);
});
relic('swallow', 115, sun, (R) => {
  R.tube(P().m(55, 35).l(55, 90), C.copper, 5);
  R.tube(P().m(12, 64).l(104, 64).m(25, 80).l(85, 49), gold, 4);
  R.part(P().poly([89, 54, 110, 64, 89, 74, 93, 64]), sun);
  R.part(P().poly([6, 51, 24, 56, 24, 73, 6, 77, 11, 64]), gold);
  R.part(P().m(48, 54).q(39, 49, 33, 36).q(3, 31, 16, 8).q(17, 20, 39, 17)
    .l(29, 5).q(54, 12, 55, 29).l(67, 27).q(73, -3, 87, 15).l(101, 19).l(86, 25)
    .q(83, 45, 64, 55).z(), gold, { d: 4 });
  R.fill(P().m(36, 28).q(56, 60, 68, 34).q(50, 37, 36, 28), sun);
  R.fill(P().circ(81, 17, 2.6), deep);
  dot(R, 55, 87, 8, C.brass);
  spark(R, 87, 23, 10);
});
relic('comet', 106, sky, (R) => {
  dot(R, 53, 51, 46, gold);
  dot(R, 53, 51, 40, deep);
  dial(R, 53, 51, 38, 36, sun);
  R.line(P().ell(50, 51, 31, 17, false, -.68).ell(53, 49, 18, 29, false, -.61), tide, 1);
  const path = P().m(32, 55);
  for (const [x, y] of [[23, 48], [37, 32], [58, 25], [54, 47], [77, 55], [69, 67], [43, 75]]) {
    path.l(x, y);
    R.fill(P().circ(x, y, 2), sun);
  }
  R.line(path, sun, .7);
  R.tube(P().m(23, 82).l(83, 20), gold, 4);
  dot(R, 53, 51, 5, silver);
  ring(R, 74, 31, 10, 3, C.brass);
  spark(R, 74, 31, 12);
});
relic('envelope', 174, sun, (R) => {
  box(R, 7, 8, 160, 84, C.paper, 3);
  R.fill(P().poly([8, 8, 166, 8, 166, 27, 87, 74, 8, 27]), '#eaa974');
  R.fill(P().circ(95, 28, 14), pearl);
  R.fill(P().poly([34, 42, 46, 36, 57, 36, 58, 27, 62, 27, 62, 33, 73, 33, 73, 39, 139, 40, 87, 69]), sea);
  R.line(P().m(54, 46).l(94, 48).m(93, 52).l(120, 47), sky, 1.4);
  R.part(P().poly([7, 22, 87, 66, 167, 22, 167, 92, 7, 92]), C.paper);
  R.line(P().m(10, 89).l(70, 57).m(163, 89).l(102, 56), C.kraft, 1.2);
  dot(R, 87, 67, 15, wax); mark(R, 'wave', 87, 67, 10, sun);
  spark(R, 96, 25, 10);
});
relic('whale', 227, sky, (R) => {
  R.part(P().rp([8, 38, 127, 38, 127, 62, 8, 62], 11), sea);
  box(R, 115, 37, 46, 26, deep, 4);
  R.part(P().poly([159, 39, 180, 36, 219, 50, 180, 64, 159, 61]), sun, { d: 3 });
  R.line(P().m(180, 50).l(219, 50), deep, 1.1);
  R.fill(P().circ(180, 50, 4), deep);
  ribs(R, 121, 38, 3, 8, 24, gold, 0, 1);
  R.fill(P().m(31, 48).q(62, 57, 70, 47).q(88, 37, 92, 48).q(96, 59, 63, 55).l(38, 52).l(31, 57).z(), sky);
  box(R, 9, 68, 98, 25, deep, 8);
  box(R, 95, 68, 10, 25, gold);
  R.tube(P().m(18, 76).l(79, 76), gold, 4);
  spark(R, 190, 41, 11);
});
relic('echo', 100, sun, (R) => {
  const shell = P().m(24, 78).q(-4, 64, 9, 27).q(10, 14, 22, 17).q(35, 2, 49, 9).q(69, 1, 80, 17)
    .q(96, 22, 92, 51).q(88, 74, 62, 80).l(63, 94).l(32, 94).l(36, 81).z();
  R.part(shell, gold, { d: 7 });
  const veins = P();
  for (let i = 0; i < 11; i++) veins.m(49, 87).q(28 + i * 4, 54, -12 + i * 12, 4);
  R.line(veins, C.leather, 2.5, { clip: shell });
  R.line(veins, sun, 1.55, { clip: shell });
  dot(R, 49, 76, 10, pearl);
  spark(R, 56, 71, 14);
});
relic('platform', 190, sun, (R) => {
  for (const dir of [-1, 1]) {
    const y = 50 + dir * 30;
    R.tube(P().m(8, y - dir * 5).q(45, y + dir * 7, 95, 50).l(143, 50 - dir * 17).l(173, 50 - dir * 13), silver, 11);
    R.tube(P().m(6, y - dir * 4).q(27, y + dir * 2, 63, y - dir * 12), wax, 15);
    box(R, 148, 42 - dir * 15, 29, 16, gold);
  }
  dot(R, 96, 50, 17, deep);
  dot(R, 96, 50, 11, gold);
  gem(R, 160, 50, 9, sun);
  spark(R, 89, 43, 10);
});

// 潮見製油所
relic('crimson', 70, ruby, (R) => {
  R.tube(P().m(13, 46).c(-2, -9, 73, -9, 57, 46), C.brass, 4);
  box(R, 12, 26, 46, 55, wax, 8, 8);
  box(R, 8, 20, 54, 12, deep);
  box(R, 6, 74, 58, 20, C.gunD, 6);
  R.fill(P().rr(18, 32, 34, 42, 8), ruby);
  R.fill(P().rr(26, 38, 18, 32, 7), ember);
  ribs(R, 20, 41, 3, 8, 10, pearl, 5, .98);
  ribs(R, 26, 55, 2, 8, 10, pearl, 5, .98);
  R.tube(P().m(9, 72).l(9, 35).m(61, 34).l(61, 72), gold, 4);
  slit(R, 21, 80, 28, 5, C.copper);
  spark(R, 46, 44, 10, sun);
});
relic('droplet', 89, tide, (R) => {
  const vial = P().m(31, 11).l(58, 11).l(58, 29).c(58, 38, 87, 38, 81, 66)
    .c(77, 94, 67, 95, 44, 95).c(20, 95, 6, 85, 7, 60).c(8, 39, 31, 37, 31, 29).z();
  R.part(vial, sea, { d: 7 });
  R.fill(P().m(1, 64).q(18, 59, 42, 69).q(63, 77, 87, 55).l(92, 100).l(0, 100).z(), tide, { clip: vial });
  R.line(P().m(18, 77).q(2, 55, 30, 40).m(69, 81).l(72, 77), pearl, 2.2, { a: .77 });
  glint(R, P().ell(54, 86, 15, 3, false, -.2), .47);
  R.part(P().m(45, 65).c(34, 55, 29, 35, 44, 35).c(61, 35, 53, 55, 45, 65).z(), pearl);
  box(R, 27, 5, 35, 17, gold, 4);
  ribs(R, 33, 7, 5, 6, 12, wax, -3);
  box(R, 24, 20, 41, 6, silver);
  gem(R, 55, 26, 7, ruby);
  spark(R, 40, 40, 11);
});
relic('crown', 104, ember, (R) => {
  R.tube(P().m(46, 9).c(-8, 3, 3, 76, 52, 78).c(102, 76, 112, 2, 58, 9), gold, 4);
  R.tube(P().m(11, 32).q(52, 87, 93, 32), sun, 2.5);
  for (let i = -3; i <= 3; i++) {
    const u = i * .44, x = 52 + Math.sin(u) * 40, y = 31 + Math.cos(u) * 43;
    gem(R, x, y, i ? 8 : 12, i === 2 ? sky : ruby);
  }
  ring(R, 52, 10, 7, 3, C.brass);
  gem(R, 52, 89, 8, ember);
  spark(R, 48, 70, 10);
});
relic('book', 177, sun, (R) => {
  box(R, 5, 15, 167, 78, wax, 7, 5);
  for (const x of [10, 89]) {
    R.part(P().m(x, 12).q(x + 39, 2, x + 78, 12).l(x + 78, 86).q(x + 39, 77, x, 86).z(), C.paper);
    ribs(R, x + 10, 21, 6, 12, 54, C.copper, 0, .45);
    const rules = P();
    for (let i = 0; i < 6; i++) {
      const y = 20 + i * 10;
      rules.m(x + 9, y).q(x + 37, y - 3, x + 69, y);
    }
    R.line(rules, C.kraft, .85);
    R.line(P().m(x + 14, 47).l(x + 13, 25).m(x + 27, 36).l(x + 29, 53).m(x + 39, 24).l(x + 37, 63), C.gunD, 2);
  }
  slit(R, 83, 10, 7, 81, wax);
  R.fill(P().poly([79, 8, 86, 9, 98, 97, 89, 94, 84, 98]), sea);
  R.line(P().m(152, 22).l(153, 52).m(145, 33).l(160, 31), sea, 2.5);
  spark(R, 151, 33, 10, sky);
});
relic('torch', 105, ruby, (R) => {
  for (const x of [12, 77]) box(R, x, 77, 16, 19, C.brass);
  box(R, 27, 4, 51, 20, C.copper);
  box(R, 9, 16, 87, 72, deep, 13, 7);
  ribs(R, 18, 21, 7, 11, 8, ember);
  dot(R, 53, 53, 32, C.copper);
  dot(R, 53, 53, 25, wax);
  dot(R, 53, 53, 16, ember);
  mark(R, 'flame', 53, 53, 12, sun);
  R.line(P().m(33, 68).l(33, 38).m(73, 68).l(73, 38), deep, 3);
  R.fill(P().rr(3, 28, 9, 45, 3).rr(93, 28, 9, 45, 3), gold);
  spark(R, 47, 45, 10);
});
relic('mirror', 114, ember, (R) => {
  R.tube(P().m(52, 44).l(101, 87), gold, 17);
  ring(R, 101, 87, 9, 4, C.copper);
  dot(R, 46, 45, 42, gold);
  dial(R, 46, 45, 40, 30, wax);
  const glass = dot(R, 46, 45, 33, dusk);
  R.fill(P().rect(10, 40, 74, 48), wax, { clip: glass });
  R.fill(P().circ(39, 50, 15), ember);
  R.fill(P().rect(10, 51, 74, 48), deep, { clip: glass });
  R.line(P().m(8, 50).l(80, 50).m(32, 56).l(54, 56).m(39, 60).l(51, 60).m(35, 64).l(43, 64), sun, 1.4, { clip: glass });
  R.fill(P().poly([50, 9, 68, 9, 24, 73, 6, 73]), pearl, { clip: glass, a: .28 });
  gem(R, 88, 76, 7, ruby);
  spark(R, 68, 19, 9);
});
relic('sample', 261, ember, (R) => {
  box(R, 5, 19, 251, 74, C.gunD, 6);
  const hues = [wax, ruby, ember, sun, jade, sea, tide, dusk, gold, C.copper, C.steelD, sky];
  const lids = P(), tubes = P(), g = P();
  for (let i = 0; i < hues.length; i++) {
    const x = 14 + i * 20;
    lids.rr(x, 6, 13, 13, 2);
    tubes.rr(x, 18, 13, 61, 5);
    g.rr(x + 2, 22, 3, 42, 1);
  }
  R.part(tubes, C.steel, { d: 3 });
  R.part(lids, gold);
  hues.forEach((c, i) => slit(R, 15 + 20 * i, 31 + i % 4 * 6, 11, 43 - i % 4 * 6, c, 1));
  R.fill(g, pearl, { a: .61 });
  box(R, 3, 68, 255, 14, C.wood);
  dots(R, 21, 75, 12, 20, 2.5, sun);
  spark(R, 242, 32, 15);
});
relic('fork', 59, sky, (R) => {
  R.tube(P().m(12, 8).l(12, 43).c(12, 65, 47, 65, 47, 43).l(47, 8).m(30, 59).l(30, 90), silver, 9);
  box(R, 22, 71, 16, 25, deep);
  for (const x of [6, 41]) box(R, x, 3, 12, 17, C.steelD);
  ribs(R, 24, 75, 3, 4, 14, sun);
  dot(R, 30, 59, 8, gold);
  R.line(P().m(23, 17).q(29, 25, 23, 33).m(36, 17).q(30, 25, 36, 33), sky, 1.25);
  spark(R, 10, 7, 8);
});
relic('tideclock', 112, sky, (R) => {
  R.tube(P().m(12, 11).l(12, 84).l(99, 84).l(99, 12), C.copper, 12);
  box(R, 18, 82, 76, 14, deep);
  box(R, 4, 26, 16, 43, tide, 4);
  box(R, 92, 26, 16, 43, tide, 4);
  dot(R, 56, 44, 40, wax);
  dot(R, 56, 44, 34, C.paper);
  dial(R, 56, 44, 31, 36, deep);
  R.line(P().m(67, 34).l(56, 44).l(81, 49), C.ink, 2.5);
  R.line(P().m(56, 44).l(38, 58), ruby, 1.1);
  dot(R, 56, 44, 5, gold);
  mark(R, 'drop', 56, 62, 8, sea);
  spark(R, 32, 18, 9);
});
relic('blanket', 174, sun, (R) => {
  const fabric = P().rp([9, 12, 71, 8, 104, 19, 165, 11, 160, 88, 104, 93, 72, 84, 10, 90], 4);
  R.part(fabric, C.manila, { d: 5 });
  ribs(R, 20, 20, 18, 8, 58, pearl, 0, .24);
  R.line(fabric, pearl, 1.6, { dash: [3, 3] });
  R.fill(P().poly([37, 58, 137, 54, 117, 72, 55, 72]), sea);
  R.fill(P().poly([86, 20, 122, 49, 86, 50, 86, 24, 82, 23, 82, 50, 48, 51, 82, 23]), deep);
  R.line(P().m(85, 17).l(85, 62).m(39, 79).q(70, 70, 94, 78).q(119, 86, 145, 74).q(178, 45, 166, 95), sea, 2.1);
  dots(R, 63, 64, 6, 10, 1.9, sky);
  R.line(P().m(24, 14).l(24, 84).m(151, 16).l(150, 86), wax, 1.6, { dash: [6, 4] });
  spark(R, 85, 22, 8);
});

// 黒崎造船所
relic('heart', 117, jade, (R) => {
  box(R, 12, 80, 92, 15, deep, 5);
  box(R, 11, 30, 89, 49, C.steelD, 6);
  R.tube(P().m(8, 61).l(8, 19).q(10, 9, 51, 11).m(101, 53).l(110, 53).l(110, 24).l(87, 24), C.copper, 6);
  for (const x of [18, 40, 62, 84]) {
    box(R, x, 15, 16, 31, silver, 4);
    box(R, x - 2, 9, 20, 11, sea);
    ribs(R, x + 4, 24, 3, 4, 13);
  }
  box(R, 11, 40, 95, 28, sea);
  R.line(P().m(24, 59).l(51, 59).m(59, 63).l(84, 63), gold, 3);
  dot(R, 84, 61, 22, gold);
  dot(R, 84, 61, 17, deep);
  dot(R, 34, 64, 30, C.steel);
  dot(R, 34, 64, 26, deep);
  dial(R, 34, 64, 23, 12, sky);
  R.tube(P().m(18, 49).l(50, 79).m(18, 79).l(50, 49).m(84, 46).l(84, 76).m(69, 61).l(99, 61), jade, 5);
  dot(R, 34, 64, 11, gold);
  dot(R, 84, 61, 7, C.copper);
  R.line(P().m(34, 64).l(84, 61), sun, 4);
  dots(R, 18, 88, 8, 11, 2.1, silver);
  spark(R, 29, 58, 11);
});
relic('chisel', 203, sky, (R) => {
  const tang = P().rp([88, 39, 116, 39, 184, 30, 199, 35, 199, 68, 112, 61, 88, 61], 2);
  R.part(tang, silver, { d: 5 });
  R.fill(P().poly([103, 43, 183, 38, 183, 55, 103, 53]), C.steelD);
  R.fill(P().poly([183, 31, 199, 35, 199, 67, 183, 58]), pearl);
  box(R, 5, 26, 84, 48, C.wood, 20);
  box(R, 5, 27, 16, 46, C.steelL);
  box(R, 74, 28, 22, 44, gold);
  ribs(R, 28, 32, 5, 10, 36, C.copper, 6);
  seal(R, 'crane', 47, 50, 16, C.wood);
  R.line(P().m(9, 54).l(17, 35).m(10, 60).l(18, 43), deep, 1.1);
  spark(R, 189, 37, 13);
});
relic('orb', 104, sky, (R) => {
  R.tube(P().m(51, 72).l(51, 90), gold, 8);
  box(R, 17, 85, 68, 11, C.wood);
  box(R, 23, 83, 56, 6, C.copper);
  ring(R, 50, 42, 40, 4, gold);
  dot(R, 50, 42, 32, sea);
  R.line(P().ell(50, 42, 12, 31, false, .4).ell(50, 42, 31, 15, false, .4), tide, 1.4);
  dots(R, 38, 25, 3, 10, 1.8, pearl);
  R.line(P().m(35, 78).l(65, 6), C.brass, 2);
  R.tube(P().ell(50, 42, 47, 10, false, .4), sun, 3);
  ring(R, 89, 67, 10, 2, C.brass);
  R.line(P().m(89, 52).l(89, 82).m(75, 67).l(103, 67).m(80, 57).l(98, 77).m(80, 77).l(98, 57), gold, 1.6);
  spark(R, 63, 32, 9);
});
relic('wave', 196, sky, (R) => {
  box(R, 12, 16, 172, 68, C.paper);
  const mesh = P();
  for (let i = 0; i < 6; i++) mesh.m(21, 26 + 10 * i).l(177, 26 + 10 * i);
  R.line(mesh, C.kraft, .55, { a: .5 });
  ribs(R, 24, 23, 15, 10, 55, sea, 0, .28);
  const wave = P().m(20, 52);
  for (const [x, h] of [[35, 23], [51, 18], [66, 24], [111, 25], [127, 20], [155, 9]]) {
    wave.l(x - 6, 52).l(x - 4, 49).l(x, 52 - h).l(x + 2, 52 + h * .77).l(x + 6, 52);
  }
  R.line(wave.l(176, 52), deep, 2);
  for (const x of [4, 173]) {
    box(R, x, 8, 18, 84, C.manila, 7);
    R.part(P().ell(x + 9, 11, 9, 5).ell(x + 9, 11, 5, 2, true), C.paper);
  }
  spark(R, 155, 43, 7);
});
relic('chain', 106, jade, (R) => {
  R.part(P(-.59, 62, 40).rr(39, 3, 46, 74, 23).rr(53, 17, 18, 46, 9, true), C.steel, { d: 5 });
  R.part(P(-.59, 40, 58).rr(14, 20, 52, 76, 26).rr(29, 36, 22, 44, 11, true), gold, { d: 6 });
  R.tube(P().m(46, 34).l(66, 59), silver, 12);
  ribs(R, 33, 73, 4, 4, 12, C.leather, -5);
  R.line(P().m(27, 39).q(7, 61, 25, 78), sun, 2);
  spark(R, 21, 48, 12);
});
relic('moth', 122, tide, (R) => {
  R.tube(P().m(44, 7).q(61, 11, 61, 38).q(61, 11, 78, 7), gold, 3);
  for (const s of [-1, 1]) {
    const x = 61 + s * 34;
    R.part(P().ell(x + s * 6, 66, 16, 26, false, s * .43), jade);
    R.part(P().rp([61, 39, 61 + s * 41, 9, 61 + s * 58, 12, 61 + s * 43, 54, 61 + s * 3, 64], 7), sea);
    R.line(P().m(61, 44).l(x + s * 14, 18).m(61, 51).l(x + s * 17, 33).m(61, 56).l(x + s * 5, 49), gold, 1.6);
    gem(R, x, 35, 10, tide);
    R.fill(P().circ(x - s * 3, 71, 7), sun);
  }
  box(R, 52, 28, 18, 53, C.copper, 9);
  dots(R, 56, 56, 3, 5, 1.7, sky);
  lens(R, 61, 33, 11, tide);
  spark(R, 61, 31, 9);
});
relic('hull', 274, sun, (R) => {
  box(R, 4, 6, 266, 88, C.wood, 11, 7);
  R.line(P().rr(12, 14, 250, 72, 6), gold, 1.2);
  const body = P().m(18, 33).q(144, 46, 255, 24).l(226, 62).q(165, 78, 37, 63).z();
  R.part(body, C.manila);
  R.fill(P().rect(12, 52, 246, 22), wax, { clip: body });
  const strakes = P();
  for (let x = 31; x < 252; x += 13) strakes.m(x, 24).l(x + 4, 75);
  R.line(strakes, C.leather, 1.1, { clip: body, a: .41 });
  R.line(P().m(19, 40).q(152, 52, 251, 31), sun, 1.5);
  dots(R, 46, 46, 11, 12, 2, deep);
  R.line(P().m(191, 48).l(228, 40).m(188, 44).l(232, 42), C.wood, 1.1);
  box(R, 108, 72, 58, 12, gold);
  spark(R, 246, 28, 12);
});
relic('seal', 99, jade, (R) => {
  R.part(P().m(23, 56).c(78, 40, 6, -1, 56, 7).q(89, 11, 58, 35).l(81, 55).z(), jade);
  ring(R, 50, 29, 23, 12, jade);
  R.line(P().m(34, 26).q(44, 7, 60, 17), sky, 2.1);
  R.part(P().rp([10, 53, 83, 47, 92, 55, 92, 86, 79, 93, 9, 93], 3), shade(jade, -.2));
  box(R, 10, 51, 70, 31, jade);
  R.fill(P().poly([9, 83, 77, 83, 67, 93, 9, 93]), wax);
  R.line(P().m(17, 60).l(68, 60).m(17, 67).l(68, 67), sun, 1.4);
  seal(R, 'wave', 45, 65, 16, sea);
  spark(R, 36, 14, 12);
});
relic('depth', 184, sky, (R) => {
  box(R, 6, 14, 106, 72, deep, 11);
  box(R, 19, 27, 80, 48, C.steelD);
  for (const x of [25, 70]) {
    box(R, x, 22, 27, 58, C.copper, 6);
    ribs(R, x + 4, 27, 5, 4, 48, sun);
  }
  box(R, 94, 40, 34, 22, C.coyote);
  R.part(P().poly([55, 41, 65, 41, 140, 42, 179, 65, 138, 54, 60, 61]), silver);
  dot(R, 60, 51, 12, gold);
  gem(R, 60, 51, 7, jade);
  R.line(P().m(136, 21).q(162, 28, 168, 44).m(142, 16).q(171, 23, 176, 38), tide, 1.4);
  spark(R, 165, 57, 11);
});
relic('stars', 116, sky, (R) => {
  R.tube(P().m(7, 52).l(109, 52), C.brass, 5);
  R.tube(P().m(13, 53).q(59, -23, 104, 53).q(59, 123, 13, 53), silver, 4);
  for (const [x, y, r, col] of [[18, 53, 15, tide], [38, 30, 15, jade], [58, 68, 24, sea], [78, 30, 15, tide], [98, 53, 15, jade]]) {
    ring(R, x, y, r, 5, gold);
    gem(R, x, y, r - 1, col);
  }
  spark(R, 56, 58, 14);
});

// The same frames the player can modify, with a unique inlay, mechanism or fitting on each one.
function heirloom(id, key, v, metal, finish) {
  const base = D[key];
  D['tr_' + id] = { w: base.w, h: base.h, v: 1, draw(R, W, H, o) {
    R.glow(W * .48, 47, 62, metal, .33);
    base.draw(R, W, H, { ...o, v });
    finish(R);
  }};
}
heirloom('flying', 'tg_gul', 3, sky, (R) => {
  R.line(P().m(55, 30).q(73, 17, 112, 27).q(151, 38, 163, 20), sun, 2.6);
  ring(R, 132, 23, 9, 2.75, gold);
  gem(R, 132, 23, 6, tide);
  dots(R, 65, 36, 5, 8, 1.7, sun);
  spark(R, 139, 18, 8);
});
heirloom('loop', 'tg_trn', 3, tide, (R) => {
  R.tube(P().m(5, 57).q(14, 78, 25, 62).l(37, 43), gold, 3);
  dots(R, 10, 31, 4, 6, 2.6, sky);
  dots(R, 122, 39, 4, 8, 2.2, sky);
  ribs(R, 161, 23, 4, 8, 19, gold, 3, 1);
  spark(R, 10, 32, 8);
});
heirloom('feather', 'tg_her', 3, sky, (R) => {
  R.fill(P().m(18, 61).q(35, 29, 93, 42).q(57, 53, 18, 61).z(), sea);
  R.line(P().m(16, 63).l(89, 41).m(40, 54).l(49, 42).m(55, 50).l(64, 40), gold, 1.4);
  R.tube(P().m(198, 54).q(241, 41, 271, 53), sun, 3);
  ribs(R, 232, 34, 5, 9, 14, sea, 7, .95);
  spark(R, 209, 10, 10);
});
heirloom('ember', 'tg_kes', 2, ruby, (R) => {
  R.fill(P().m(22, 51).q(51, 34, 30, 25).q(56, 28, 56, 37).l(68, 26).q(73, 48, 22, 51), ember);
  R.line(P().m(28, 45).l(59, 36).m(174, 45).l(258, 45), sun, 1.8);
  for (const x of [218, 237, 256]) gem(R, x, 36, 7, sun);
  spark(R, 237, 32, 11);
});
heirloom('lantern', 'tg_cor', 3, ember, (R) => {
  R.tube(P().m(28, 31).l(58, 55).m(57, 30).l(28, 57), gold, 5);
  ring(R, 44, 42, 10, 3, C.copper);
  gem(R, 44, 42, 8, ruby);
  box(R, 290, 22, 32, 22, C.brass);
  slit(R, 296, 26, 20, 14, ruby, 1);
  R.line(P().m(273, 39).l(205, 39), sun, 2);
  spark(R, 305, 30, 11);
});
heirloom('keel', 'tg_orc', 3, sky, (R) => {
  R.line(P().m(21, 53).q(143, 67, 227, 54).l(388, 45), sun, 2);
  ribs(R, 25, 36, 7, 10, 18, tide, 4, 1);
  R.tube(P().m(10, 38).l(56, 41).l(90, 48), silver, 4);
  gem(R, 65, 42, 9, jade);
  R.line(P().m(259, 55).l(306, 40), sea, 2);
  spark(R, 66, 40, 11);
});
heirloom('pilot', 'tg_mam', 3, sun, (R) => {
  R.fill(P().m(16, 57).l(35, 31).l(42, 43).l(70, 30).l(56, 55).z(), deep);
  R.line(P().m(21, 51).l(54, 43).m(167, 47).l(208, 47), sun, 1.5);
  ring(R, 192, 69, 16, 4, C.brass);
  R.line(P().m(172, 69).l(212, 69).m(192, 49).l(192, 89).m(178, 55).l(206, 83).m(178, 83).l(206, 55), sun, 1.8);
  gem(R, 192, 69, 7, tide);
  spark(R, 200, 58, 10);
});
heirloom('ribs', 'tg_yad', 2, jade, (R) => {
  const bones = P();
  for (const x of [79, 93, 107, 121, 135, 149]) bones.m(x, 25).q(x + 21, 33, x + 6, 48);
  R.line(bones, sun, 3);
  R.line(P().m(34, 48).l(84, 46).l(161, 46).l(221, 29), sky, 1.3);
  gem(R, 186, 40, 8, tide);
  spark(R, 188, 40, 10);
});
heirloom('lucent', 'tp_heat', 2, sky, (R) => {
  R.line(P().m(116, 53).q(129, 41, 139, 53).q(152, 65, 163, 53).m(116, 53).q(129, 63, 140, 53).q(152, 42, 163, 53), sky, 1.7);
  R.line(P().circ(140, 51, 26), gold, 2);
  spark(R, 140, 53, 9);
});
heirloom('hush', 'tp_wick', 2, sun, (R) => {
  R.fill(P().poly([55, 17, 69, 17, 103, 83, 89, 83, 55, 17]), C.copper);
  R.line(P().m(42, 65).l(128, 18).m(70, 81).l(146, 43), gold, 2);
  spark(R, 108, 30, 10);
});
heirloom('twin', 'tp_duo', 2, ember, (R) => {
  R.line(P().circ(98, 51, 14).circ(85, 80, 8), sun, 1.7);
  dots(R, 39, 81, 3, 8, 2.5, pearl);
  spark(R, 95, 47, 13);
  spark(R, 82, 80, 7, ruby);
});
heirloom('tiller', 'tp_loop', 7, jade, (R) => {
  ring(R, 59, 43, 24, 6, gold);
  R.line(P().m(59, 13).l(59, 73).m(29, 43).l(89, 43).m(38, 22).l(80, 64).m(38, 64).l(80, 22), sun, 2.3);
  dot(R, 59, 43, 8, jade);
  spark(R, 46, 22, 11);
});
heirloom('squall', 'tw_shutter', 2, sky, (R) => {
  R.line(P().m(15, 41).q(25, 28, 60, 35).q(86, 30, 92, 26).m(55, 80).l(74, 90).l(100, 76), sun, 2.3);
  R.fill(P().poly([29, 35, 47, 20, 47, 28, 67, 23, 41, 37, 42, 31]), sky);
  spark(R, 88, 48, 10);
});
heirloom('wings', 'tw_frame', 2, sun, (R) => {
  for (const c of [-1, 1]) {
    R.fill(P().poly([50 + c * 8, 48, 50 + c * 44, 30, 50 + c * 39, 48, 50 + c * 10, 55]), sun);
    R.line(P().m(50 + 12 * c, 52).l(50 + 43 * c, 39), C.copper, 1.2);
  }
  R.fill(P().rect(28, 16, 44, 8), sky);
  R.line(P().m(28, 16).l(50, 23).l(72, 16), sea, 1.1);
  spark(R, 50, 19, 9);
});
heirloom('quartz', 'tw_valve', 2, ember, (R) => {
  const mask = P().rp([14, 26, 50, 14, 91, 26, 77, 48, 52, 42, 30, 48], 4);
  R.part(mask, C.ink);
  R.fill(P().poly([18, 32, 36, 18, 59, 18, 28, 52]), C.copper, { clip: mask });
  R.line(P().m(22, 42).l(44, 19).m(65, 42).l(86, 25), sun, 2.1, { clip: mask });
  spark(R, 28, 33, 11);
});
heirloom('scale', 'tw_coat', 2, ember, (R) => {
  for (const y of [28, 42, 56]) {
    const plates = P();
    for (const x of [26, 43, 60]) plates.rp([x, y, x + 16, y, x + 16, y + 12, x + 8, y + 17, x, y + 12], 2);
    R.part(plates, y === 42 ? C.copper : gold);
  }
  mark(R, 'flame', 51, 46, 15, wax);
  spark(R, 40, 26, 8);
});
heirloom('sheer', 'tw_lam', 3, sky, (R) => {
  R.part(P().rp([17, 73, 46, 73, 44, 96, 13, 91], 3).rp([58, 73, 87, 73, 91, 91, 60, 96], 3), jade);
  const lines = P();
  for (let i = 0; i < 3; i++) lines.m(24, 35 + 13 * i).l(52, 45 + 13 * i).l(80, 35 + 13 * i);
  R.line(lines, sea, 2);
  gem(R, 52, 72, 9, sun);
  spark(R, 63, 28, 9);
});
heirloom('loft', 'tw_shield', 1, jade, (R) => {
  for (const x of [18, 86]) {
    R.tube(P().m(x, 18).l(x, 46), sun, 3);
    ring(R, x, 21, 8, 3, gold);
    ring(R, x, 48, 7, 2, C.brass);
  }
  R.line(P().m(18, 21).q(56, 7, 86, 21), jade, 2);
  spark(R, 25, 19, 9);
});
