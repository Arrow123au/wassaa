// Four points about an empty sea. Each custodian wears one part of the same suit.
import { D, P, weaveTex } from './iconkit.js';

const ink = '#14222b', hull = '#344957', rim = '#94b7ba', shell = '#e6e8da';
const brass = '#cc954b', gold = '#ffdf91', wake = '#69f6ed', glass = '#2f878d';
const opal = ['#fb9388', '#ffd782', '#d2f49b', '#66ecdf', '#69b5f9', '#b795f3', '#f09bc4'];
const thick = { u: true };
function sheen(R, path, x, y, a, b) {
  R.fn(ctx => {
    const g = ctx.createLinearGradient(x, y, a, b);
    opal.forEach((c, i) => g.addColorStop(i / (opal.length - 1), c));
    ctx.fillStyle = g;
    ctx.beginPath(); path.emit(ctx, 0, 0); ctx.fill('evenodd');
  });
}
function seal(R, x, y, r) {
  const wind = P();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    wind.m(x + r * c, y + r * s).l(x + r * (.42 * c - .24 * s), y + r * (.42 * s + .24 * c))
      .l(x + .29 * r * c, y + .29 * r * s).l(x + r * (.42 * c + .24 * s), y + r * (.42 * s - .24 * c)).z();
  }
  R.fill(P().circ(x, y, r * .87), ink);
  R.line(P().circ(x, y, r * .74), rim, .8, { a: .8 });
  sheen(R, wind, x - r, y - r, x + r, y + r);
  R.fill(P().circ(x, y, r * .14), shell);
}

D.oa_pass = { w: 110, h: 90, draw(R) {
  R.glow(49, 45, 62, wake, .35);
  const card = P().rp([1, 23, 91, 2, 106, 11, 109, 65, 15, 88, 2, 79], 6);
  R.part(card, glass, { d: 5, hw: 1.5 });
  R.fill(P().poly([0, 27, 105, 2, 111, 59, 1, 86]), ink, { clip: card });
  R.fill(P().poly([4, 31, 83, 12, 5, 69]), '#236671', { a: .9 });
  R.line(P().m(5, 37).l(78, 19).m(7, 71).l(64, 57).l(82, 62).l(106, 56), wake, 1, { a: .72 });
  sheen(R, P().poly([2, 27, 98, 4, 101, 7, 2, 31]), 5, 20, 105, 5);
  const chip = P(-.23, 23, 51);
  R.part(chip.rr(11, 42, 24, 18, 3), brass, { d: 1 });
  R.line(P(-.23, 23, 51).m(11, 48).l(35, 48).m(11, 54).l(35, 54).m(18, 42).l(18, 60).m(28, 42).l(28, 60), ink, .9);
  R.fill(P(-.23, 23, 51).rr(19, 46, 8, 10, 2), gold);
  const datum = P();
  for (let i = 0; i < 6; ++i) datum.m(16 + i * 4, 74 - i).l(16.2 + i * 4, 78 - i);
  R.line(datum, shell, 1, { a: .9 });
  R.line(P().circ(70, 41, 19), brass, 3, thick);
  seal(R, 70, 41, 24);
  R.fill(P().rr(96, 15, 4, 13, 2), ink);
  R.line(P().m(98, 16).l(98, 25), shell, 1.3);
  R.fill(P().poly([41, 18, 50, 16, 32, 78, 23, 80]), '#f0ffff', { a: .14 });
} };

D.oa_chain = { w: 112, h: 112, draw(R) {
  R.glow(56, 54, 65, '#65aad4', .48);
  R.part(P().rp([27, 5, 42, 3, 49, 17, 63, 17, 70, 3, 85, 5, 103, 38, 93, 62, 98, 100,
    80, 109, 32, 109, 14, 100, 19, 62, 9, 38], 4), hull, { d: 8, tex: weaveTex });
  R.part(P().rp([23, 8, 40, 5, 36, 40, 11, 52, 2, 43, 8, 21], 5)
    .rp([89, 8, 72, 5, 76, 40, 101, 52, 110, 43, 104, 21], 5), rim, { d: 6 });
  R.part(P().rp([30, 21, 56, 26, 82, 21, 93, 53, 82, 91, 56, 97, 30, 91, 19, 53], 6), '#446070', { d: 10 });
  R.fill(P().poly([56, 26, 80, 23, 91, 52, 81, 90, 56, 96]), ink, { a: .45 });
  for (const y of [53, 67, 81]) {
    const a = y / 5 + 10;
    R.part(P().rp([a, y, 56, y + 8, 112 - a, y, 110 - a, y + 12, 56, y + 21, a + 2, y + 12], 3), y === 81 ? hull : '#67888e', { d: 4 });
  }
  sheen(R, P().poly([23, 49, 56, 56, 89, 49, 89, 53, 56, 61, 23, 53]), 23, 48, 89, 52);
  R.tube(P().m(14, 20).q(28, 44, 56, 44).q(84, 44, 98, 20), ink, 7);
  const links = P(), edges = P(), eyelets = P();
  for (const k of [-1, 1]) {
    for (let i = 0; i < 5; ++i) {
      const x = 56 + k * (13 + 7 * i), y = 43 - i * 2 - i * i;
      links.ell(x, y, 5, 3, false, -k * (.18 + .17 * i));
      edges.m(x - 2, y - 3).l(x, y - 3);
    }
    for (let i = 0; i < 4; ++i) eyelets.circ(56 + k * (35 + i), 62 + 9 * i, 2);
  }
  R.line(links, brass, 2.4, thick); R.line(edges, gold, 1.1);
  R.fill(eyelets, brass);
  R.part(P().circ(56, 43, 13), brass, { d: 5 }); seal(R, 56, 43, 12);
  R.line(P().m(10, 36).l(19, 45).m(102, 36).l(93, 45).m(35, 98).l(56, 104).l(77, 98), gold, 2, thick);
} };

D.oa_glass = { w: 110, h: 100, draw(R) {
  R.glow(56, 45, 60, '#edac83', .45);
  R.part(P().m(5, 57).q(1, 6, 52, 2).q(93, 2, 101, 41).l(93, 86).l(65, 97).l(31, 90).l(9, 75).z(), '#566778', { d: 9 });
  R.part(P().m(4, 46).q(9, 4, 52, 3).q(90, 2, 102, 40).q(45, 40, 22, 56).z(), '#a8c1ba', { d: 5 });
  R.fill(P().m(16, 30).q(32, 3, 64, 7).q(37, 7, 26, 29).z(), shell);
  R.line(P().m(47, 33).q(60, 17, 60, 7).m(53, 32).q(64, 17, 64, 8), hull, 1.3);
  R.part(P().m(28, 46).q(60, 29, 104, 36).l(108, 45).l(96, 73).l(70, 82).l(44, 74).z(), brass, { d: 5 });
  const lens = P().m(37, 48).q(58, 34, 104, 40).l(94, 69).q(69, 81, 47, 68).z();
  R.fill(lens, ink);
  sheen(R, P().m(40, 48).q(68, 35, 101, 41).l(91, 57).l(72, 56).l(58, 63).l(45, 60).z(), 71, 59, 66, 35);
  R.fill(P().m(57, 43).q(68, 39, 75, 40).l(51, 64).z().poly([87, 39, 91, 39, 71, 68]), shell, { a: .66, clip: lens });
  R.line(P().m(55, 66).q(78, 76, 94, 62), '#f98664', 1.4);
  R.part(P().rp([39, 62, 55, 72, 79, 81, 95, 72, 91, 91, 61, 98, 39, 84], 3), hull, { d: 4 });
  R.line(P().m(52, 76).l(70, 84).m(54, 82).l(68, 88).m(80, 87).l(89, 84), rim, 2, thick);
  R.part(P().rr(3, 37, 34, 40, 12), hull, { d: 7 });
  R.part(P().circ(21, 57, 13), '#b8b699', { d: 3 }); seal(R, 21, 57, 12);
  R.tube(P().m(27, 74).q(31, 98, 54, 93), brass, 4);
} };

D.oa_wire = { w: 156, h: 108, draw(R) {
  R.glow(77, 57, 70, '#bf84de', .45);
  const straps = P();
  for (const x of [22, 109]) straps.rr(x, 4, 25, 81, 10).rr(x + 7, 11, 11, 48, 4, true);
  R.part(straps, '#887887', { d: 4, tex: weaveTex });
  R.part(P().rp([6, 40, 43, 29, 78, 41, 113, 29, 150, 40, 153, 80, 129, 100, 76, 104, 27, 100, 3, 80], 7), hull, { d: 7 });
  R.line(P().m(11, 48).l(44, 36).l(78, 47).l(112, 36).l(145, 48), gold, 2, thick);
  const pockets = P(), flaps = P(), catches = P(), stitches = P();
  for (let i = 0; i < 6; ++i) {
    const x = 4 + 25 * i, y = 47 + (i === 0 || i === 5 ? 0 : 7);
    pockets.rr(x, y, 22, 44, 5);
    flaps.rp([x, y, x + 22, y, x + 21, y + 15, x + 11, y + 21, x + 1, y + 15], 3);
    catches.rr(x + 7, y + 12, 8, 15, 2);
    stitches.m(x + 4, y + 26).l(x + 4, y + 39).l(x + 18, y + 39).l(x + 18, y + 26);
  }
  R.part(pockets, '#5f5971', { d: 5, tex: weaveTex }); R.part(flaps, '#86a1ac', { d: 3 });
  R.part(catches, brass, { d: 2 }); R.line(stitches, shell, .65, { dash: [2, 2], a: .8 });
  R.part(P().rr(18, 16, 32, 12, 2).rr(106, 16, 32, 12, 2), brass, { d: 3 });
  R.fill(P().rr(23, 20, 22, 4, 1).rr(111, 20, 22, 4, 1), ink);
  R.tube(P().m(17, 37).q(53, 13, 78, 40).q(106, 60, 138, 36), ink, 7);
  sheen(R, P().m(16, 35).q(53, 11, 78, 38).q(105, 58, 138, 34).l(140, 38).q(105, 62, 78, 42).q(53, 15, 18, 39).z(), 16, 24, 140, 47);
  R.part(P().circ(78, 45, 15), brass, { d: 4 }); seal(R, 78, 45, 14);
} };

D.oa_well = { w: 128, h: 106, draw(R) {
  R.glow(65, 55, 62, wake, .38);
  R.tube(P().m(46, 19).l(51, 5).l(76, 5).l(82, 19), brass, 6);
  R.part(P().rr(27, 14, 74, 87, 22), hull, { d: 9, tex: weaveTex });
  R.part(P().rr(5, 27, 22, 67, 11).rr(101, 27, 22, 67, 11), '#75a19d', { d: 7 });
  R.part(P().rr(8, 20, 16, 11, 4).rr(104, 20, 16, 11, 4), brass, { d: 3 });
  for (const y of [42, 73]) R.part(P().rr(2, y, 124, 10, 3), '#556277', { d: 3 });
  R.part(P().rr(24, 14, 80, 26, 12), '#638d99', { d: 6, tex: weaveTex });
  R.part(P().rr(37, 10, 9, 37, 3).rr(82, 10, 9, 37, 3), '#a4916a', { d: 4 });
  R.line(P().m(51, 21).l(77, 21).m(51, 25).l(69, 25), shell, 1.5, { a: .65 });
  R.part(P().rr(30, 39, 68, 62, 13), '#365763', { d: 8 });
  R.line(P().rr(34, 44, 60, 52, 10), rim, .9, { dash: [3, 3] });
  R.part(P().circ(64, 68, 24), brass, { d: 5 });
  R.part(P().circ(64, 68, 20), ink, { inset: true });
  sheen(R, P().circ(64, 68, 19).circ(64, 68, 15, true), 46, 61, 82, 75);
  seal(R, 64, 68, 16);
  R.line(P().m(13, 34).l(13, 40).m(13, 54).l(13, 68).m(109, 54).l(109, 68), shell, 2, thick);
  R.tube(P().m(117, 27).q(128, 6, 88, 16), brass, 4);
} };
