// 潮の記憶・鴎崎 — enamel, sea glass, warm brass and a thread of blue.
// The same drawings are silhouettes before recovery. Keep the loops, notches and handles open.
import { P, C, mark, glint, screw, stitch, zipper, guard, rail, slots, weaveTex, grooveTex } from './iconkit.js';
import { plate, box, dot, slit, ribs, lens } from './tidepaint.js';

const ink = '#142934', deep = '#244958', teal = '#347779', mint = '#86ddd2', blue = '#326ab5';
const cream = '#fff0cc', silver = '#c0d6d7', brass = '#d59748', coral = '#db6247', wood = '#985337';
const shine = (R, x, y, r = 6, c = cream) => {
  R.glow(x, y, r * 2.6, c, .4);
  R.fill(P().m(x, y - r).q(x, y, x + r * .8, y).q(x, y, x, y + r)
    .q(x, y, x - r * .8, y).q(x, y, x, y - r), c, { add: true });
};
function bird(R, x, y, r, c) {
  R.line(P().m(x - r, y - r * .36).q(x - r * .35, y - r * .38, x, y + r * .28)
    .q(x + r * .19, y - r * .46, x + r, y - r * .58), c, 2.3, { u: true });
}

plate('cd_bobbin', 108, 1, (R) => {
  R.part(P().rr(14, 69, 66, 21, 9), C.bone, { d: 6 });
  R.part(P().rr(21, 18, 52, 60, 5), blue, { d: 10 });
  const turns = P();
  for (let y = 26; y <= 74; y += R.lod > 48 ? 4 : 8) turns.m(22, y - 3).q(45, y + 2, 72, y - 4);
  R.line(turns, '#99d7ff', 1.3, { u: true, a: .78 });
  R.line(P().m(23, 42).l(70, 65).m(23, 52).l(71, 38).m(23, 60).l(64, 27), '#acdfff', 1.1, { a: .7 });
  R.part(P().ell(47, 18, 34, 12), cream, { d: 5 });
  R.fill(P().ell(47, 16, 12, 5), ink);
  R.tube(P().m(62, 46).c(86, 53, 74, 92, 92, 88).c(110, 84, 98, 57, 78, 76).q(53, 98, 24, 94), '#6298ed', 3.3);
  R.line(P().m(27, 79).l(27, 32), mint, 3.7, { a: .25, u: true });
  shine(R, 23, 14);
});

plate('cd_ewer', 170, 1, (R) => {
  R.tube(P().m(120, 30).c(165, 4, 183, 74, 119, 72), brass, 9);
  R.part(P().m(8, 28).l(38, 18).q(58, 14, 61, 37).q(65, 61, 87, 43)
    .l(114, 30).c(159, 38, 144, 89, 103, 89).l(76, 89).q(48, 83, 48, 48)
    .q(49, 26, 38, 28).l(8, 32).z(), silver, { d: 8 });
  R.fill(P().poly([7, 28, 35, 19, 32, 29, 8, 32]), brass);
  dot(R, 43, 23, 3, ink);
  R.part(P().m(70, 62).q(83, 45, 131, 42).q(110, 83, 78, 75).z(), cream, { d: 5 });
  R.line(P().m(80, 66).q(99, 67, 119, 52).m(78, 60).l(102, 54), brass, 1.1);
  R.part(P().ell(105, 32, 24, 7), brass, { d: 3 });
  R.fill(P().ell(105, 31, 17, 4), ink);
  R.fill(P().m(9, 34).q(18, 50, 9, 50).q(1, 50, 9, 34), mint);
  shine(R, 59, 50, 8);
});

plate('cd_return', 166, 1, (R) => {
  const ticket = (x, y, c) => R.part(P().m(x, y).l(x + 126, y).l(x + 126, y + 22)
    .c(x + 113, y + 22, x + 113, y + 38, x + 126, y + 38).l(x + 126, y + 59)
    .l(x, y + 59).l(x, y + 38).c(x + 13, y + 38, x + 13, y + 22, x, y + 22).z(), c, { d: 3 });
  ticket(6, 7, teal);
  R.line(P().m(17, 14).l(110, 14).m(17, 21).l(79, 21), mint, 2, { u: true });
  ticket(33, 33, C.paper);
  R.line(P().rr(46, 38, 99, 49, 1), wood, 1);
  R.line(P().m(118, 34).l(118, 91), wood, 1, { dash: [3, 4] });
  R.fill(P().poly([48, 78, 71, 58, 95, 77, 103, 65, 114, 82, 48, 82]), teal);
  R.line(P().m(49, 49).l(113, 62).m(90, 58).l(90, 64), deep, 1.2);
  slit(R, 82, 62, 16, 9, coral, 1);
  R.fill(P().circ(132, 54, 9), coral);
  bird(R, 132, 55, 7, cream);
  ribs(R, 125, 70, 4, 4, 11, deep);
  shine(R, 38, 36, 5);
});

plate('cd_lullaby', 114, 1, (R) => {
  R.part(P().ell(57, 80, 44, 14), wood, { d: 6 });
  box(R, 29, 62, 56, 21, deep);
  dot(R, 57, 74, 10, brass);
  if (R.lod > 48) screw(R, 57, 74, 5);
  R.tube(P().m(19, 51).l(28, 25).m(91, 51).l(83, 28), brass, 5);
  for (const x of [27, 85]) {
    R.part(P().m(x - 11, 48).q(x, 4, x + 11, 48).z(), x === 27 ? coral : teal, { d: 3 });
    dot(R, x, 19, 9, C.bone);
    R.line(P().m(x - 5, 19).l(x - 3, 19).m(x + 3, 19).l(x + 5, 19), ink, 1.7);
  }
  R.part(P().m(38, 43).q(54, 23, 77, 44).z(), blue, { d: 4 });
  dot(R, 46, 36, 6, cream);
  R.part(P().m(6, 37).q(57, 54, 108, 37).q(86, 86, 25, 63).z(), coral, { d: 6 });
  R.line(P().m(13, 45).q(57, 60, 101, 45), cream, 3, { u: true });
  bird(R, 57, 61, 11, cream);
  R.tube(P().m(10, 68).q(20, 57, 31, 68).q(41, 79, 51, 68).m(64, 68).q(74, 57, 84, 68).q(95, 79, 105, 68), mint, 4);
  shine(R, 88, 12);
});

plate('cd_plummet', 54, 1, (R) => {
  R.tube(P().m(26, 31).c(9, 27, 7, 5, 24, 5).c(42, 5, 46, 22, 28, 31), C.manila, 5);
  R.part(P().rp([20, 27, 34, 27, 45, 79, 40, 90, 14, 90, 9, 79], 4), silver, { d: 6 });
  R.fill(P().poly([21, 32, 26, 32, 21, 83, 12, 83]), cream);
  R.fill(P().poly([29, 32, 34, 32, 43, 81, 34, 81]), C.steelD);
  box(R, 16, 26, 22, 9, brass);
  R.line(P().m(17, 47).l(36, 47).m(15, 54).l(38, 54).m(14, 61).l(39, 61), teal, 3, { u: true });
  R.part(P().ell(27, 88, 16, 6), ink, { d: 3 });
  R.fill(P().circ(20, 87, 2).circ(25, 90, 1.8).circ(34, 87, 1).circ(37, 88, 1.6), mint);
  shine(R, 31, 88, 4);
});

// The reserve lamp: one narrow opening in a rotating hood, pitched down to the water.
plate('cd_fairway', 106, 1, (R) => {
  R.tube(P().m(26, 38).c(17, -5, 80, -5, 70, 38), brass, 5);
  R.part(P().rr(21, 28, 53, 54, 9), deep, { d: 7 });
  R.part(P().ell(47, 83, 39, 12), brass, { d: 6 });
  R.part(P().ell(47, 79, 33, 9), ink, { d: 4 });
  box(R, 19, 63, 56, 17, teal, 5, 6);
  box(R, 13, 62, 68, 8, brass);
  R.part(P().rr(23, 30, 47, 34, 5), mint, { d: 5 });
  R.line(P().m(26, 37).l(69, 37).m(25, 42).l(70, 42).m(24, 55).l(70, 55).m(24, 60).l(70, 60), '#e2ffe7', 2, { u: true });
  R.part(P().m(20, 30).q(40, 34, 48, 32).l(48, 64).q(29, 66, 20, 61).z(), brass, { d: 5 });
  R.line(P().m(54, 33).l(54, 64).m(69, 33).l(69, 64), deep, 3.6, { u: true });
  R.part(P().poly([13, 28, 32, 16, 61, 16, 81, 28, 78, 33, 15, 33]), teal, { d: 5 });
  box(R, 28, 15, 38, 7, brass);
  ribs(R, 35, 16, 5, 6, 4);
  dot(R, 33, 47, 9, deep);
  bird(R, 33, 48, 7, cream);
  dot(R, 47, 80, 5, brass);
  for (const x of [23, 71]) screw(R, x, 86, 2);
  R.glow(65, 48, 34, '#ffbc4e', .8);
  R.fill(P().poly([57, 44, 103, 49, 100, 69, 57, 51]), '#ffe899', { a: .5, add: true });
  R.fill(P().poly([57, 46, 102, 56, 100, 61, 57, 49]), cream, { a: .8, add: true });
  shine(R, 62, 47, 15, '#faffd4');
  shine(R, 22, 26);
});

plate('cd_pinking', 184, 1, (R) => {
  R.part(P().m(51, 61).l(74, 45).l(176, 71).q(149, 79, 75, 59).l(60, 68).z(), C.steel, { d: 4 });
  R.part(P().m(50, 61).l(76, 43).l(179, 20).q(169, 35, 78, 58).l(57, 72).z(), silver, { d: 4 });
  glint(R, P().poly([79, 55, 167, 27, 150, 36, 84, 58]), .88);
  R.tube(P().m(72, 50).l(57, 39).c(25, -2, 3, 27, 19, 48).q(29, 59, 48, 43), teal, 8);
  R.tube(P().m(72, 53).l(56, 62).c(20, 38, -7, 80, 20, 87).c(46, 94, 62, 77, 56, 62), teal, 9);
  R.tube(P().m(48, 28).l(58, 39), C.leather, 8);
  R.line(P().m(45, 32).l(51, 26).m(50, 37).l(56, 31).m(55, 42).l(61, 36), C.manila, 1);
  dot(R, 77, 51, 7, brass);
  R.line(P().m(74, 54).l(81, 48), wood, 1.2);
  bird(R, 101, 44, 9, deep);
  shine(R, 158, 25, 8);
});

plate('cd_flint', 104, 1, (R) => {
  const body = R.part(P().poly([8, 54, 29, 18, 65, 8, 83, 18, 96, 58, 72, 87, 27, 92, 13, 79]), '#ce6e22', { d: 10 });
  R.fill(P().poly([7, 53, 29, 17, 65, 7, 83, 18, 63, 31, 43, 32]), '#ffe084', { clip: body });
  R.fill(P().poly([8, 54, 42, 32, 27, 92, 12, 78]), '#ee9f36');
  R.fill(P().poly([43, 32, 64, 30, 78, 64, 27, 91]), '#ffc647');
  R.fill(P().poly([77, 64, 83, 19, 95, 58, 72, 87, 27, 92]), '#9d481f');
  R.fill(P().poly([8, 54, 29, 18, 44, 32]), cream, { a: .6 });
  R.line(P().m(37, 75).l(43, 51).l(54, 47).m(52, 67).l(58, 53).l(63, 59).l(57, 61).m(24, 54).l(16, 63), wood, 2.3, { u: true, a: .68 });
  R.line(P().m(70, 16).l(78, 8).m(79, 24).l(93, 18).m(81, 31).l(98, 38), '#ffbc52', 2.7, { u: true });
  shine(R, 74, 26, 14);
  shine(R, 28, 26, 7);
});

plate('cd_lilac', 88, 1, (R) => {
  R.tube(P().m(27, 18).c(21, 3, 54, -1, 50, 16).q(49, 21, 41, 26).l(45, 79)
    .m(22, 45).l(40, 21).l(66, 38).m(44, 35).l(58, 64).m(42, 41).l(32, 65), brass, 4);
  R.part(P().m(42, 24).q(58, 6, 77, 15).q(65, 30, 42, 24), teal, { d: 3 });
  R.line(P().m(44, 24).l(70, 16), mint, 1);
  for (const [x, y, r] of [[20, 44, 13], [65, 42, 12], [32, 64, 11], [57, 63, 10], [45, 84, 12]]) {
    R.fill(P().poly([x, y - r * 1.5, x + r, y, x, y + r, x - r, y]), '#824ab2');
    R.fill(P().poly([x, y - r * 1.5, x, y + r, x - r, y]), '#c296e4');
    R.line(P().m(x - r, y).l(x, y + r).l(x + r, y), '#542851', 1);
    glint(R, P().poly([x, y - r, x - r * .28, y + 2, x - r * .8, y]), .7);
  }
  shine(R, 52, 79, 10);
  shine(R, 14, 39, 7);
});

plate('cd_bellows', 116, 1, (R) => {
  R.tube(P().m(14, 69).c(1, 49, 9, 34, 27, 29), C.copper, 10);
  R.part(P().poly([4, 65, 85, 65, 110, 77, 110, 90, 29, 90, 4, 78]), wood, { d: 7 });
  R.part(P().poly([18, 29, 88, 17, 104, 37, 104, 77, 34, 78, 18, 68]), C.leather, { d: 9 });
  for (let j = 0; j < 3; j++) {
    const y = 67 - j * 10;
    R.part(P().poly([15, y - 6, 33, y, 107, y - 5 * j, 104, y + 7 - 5 * j, 33, y + 7, 17, y]), j === 1 ? '#ac4837' : '#864235', { d: 4 });
  }
  R.part(P().poly([13, 31, 88, 10, 107, 23, 107, 33, 33, 52, 13, 40]), brass, { d: 5 });
  R.part(P().poly([13, 29, 87, 7, 108, 20, 34, 43]), wood, { d: 4 });
  R.fill(P().ell(58, 25, 14, 6, false, -.25).ell(82, 19, 7, 5), ink, { a: .67 });
  R.line(P().m(43, 48).l(43, 83).m(95, 35).l(95, 83), C.manila, 5, { u: true });
  for (const x of [43, 95]) screw(R, x, 84, 3, brass);
  shine(R, 102, 21);
});

plate('cd_sanderling', 185, 1, (R) => {
  guard(R, 51, 39, 90, 68, C.gunD, 4);
  R.tube(P().m(68, 46).q(62, 56, 72, 61), brass, 3);
  R.part(P().rp([23, 30, 111, 30, 105, 49, 61, 49, 48, 90, 13, 88, 26, 48, 11, 44], 4), deep, { d: 6 });
  R.part(P().rp([27, 49, 55, 49, 45, 87, 16, 86], 4), C.gunD, { d: 4, tex: grooveTex });
  box(R, 10, 84, 41, 9, ink);
  R.line(P().m(22, 73).l(47, 78).m(20, 79).l(46, 83), mint, 2, { u: true });
  box(R, 108, 18, 70, 20, ink, 6, 5);
  R.fill(P().rect(124, 18, 5, 19).rect(131, 18, 2, 19).rect(168, 18, 4, 19), teal);
  R.part(P().rp([12, 35, 18, 14, 104, 14, 114, 21, 114, 36], 3), silver, { d: 5 });
  R.fill(P().rect(17, 9, 12, 6).rect(96, 9, 5, 6), C.gunD);
  ribs(R, 25, 17, 6, 4, 13, deep, -4);
  slit(R, 52, 16, 27, 9, ink, .92);
  bird(R, 96, 25, 10, teal);
  R.line(P().m(27, 39).l(103, 39), brass, 2, { u: true });
  dot(R, 38, 61, 7, brass);
  shine(R, 106, 16);
});

plate('cd_puffin', 264, 1, (R) => {
  // A short stock with the return tallies, a round magazine and a striped fore-end like a seabird's bill.
  R.part(P().rp([5, 29, 70, 30, 75, 47, 44, 53, 17, 70, 6, 69], 4), wood, { d: 6 });
  box(R, 5, 28, 8, 42, ink);
  R.fill(P().rp([17, 45, 41, 43, 17, 60], 3), deep);
  ribs(R, 28, 33, 3, 4, 8, cream, -3, .9);
  ribs(R, 45, 33, 2, 4, 8, cream, -3, .9);
  guard(R, 83, 47, 113, 65, ink);
  R.tube(P().m(96, 50).q(93, 55, 99, 59), brass, 2.4);
  R.part(P().rp([70, 47, 93, 48, 80, 87, 61, 86], 3), C.gunD, { d: 4, tex: grooveTex });
  R.tube(P().m(99, 29).l(103, 12).l(145, 12).l(151, 29), ink, 6);
  box(R, 110, 8, 29, 8, wood);
  dot(R, 130, 69, 25, deep, 5);
  dot(R, 130, 68, 19, teal, 4);
  dot(R, 130, 68, 11, ink);
  mark(R, 'anchor', 130, 68, 8, cream);
  R.tube(P().m(183, 34).l(254, 34), C.steelD, 8);
  R.tube(P().m(190, 44).l(231, 44), C.gunD, 6);
  box(R, 243, 27, 17, 14, ink);
  slots(R, 247, 29, 259, 8, 4, 2);
  R.part(P().poly([216, 32, 221, 15, 227, 15, 228, 36]), C.gunD, { d: 3 });
  R.part(P().rp([58, 27, 136, 24, 160, 30, 155, 54, 74, 54, 58, 47], 3), deep, { d: 7 });
  R.part(P().rp([145, 26, 201, 26, 218, 37, 208, 49, 145, 51], 4), coral, { d: 5 });
  R.fill(P().poly([144, 26, 158, 26, 150, 51, 142, 51]), cream);
  R.fill(P().poly([158, 26, 165, 26, 156, 51, 151, 51]), brass);
  rail(R, 67, 101, 19, 8);
  const vents = P();
  for (let x = 169; x < 207; x += 7) vents.rr(x, 31, 4, 9, 2);
  R.fill(vents, ink);
  R.line(P().m(166, 43).l(207, 43), brass, 1.4);
  slit(R, 93, 30, 39, 8, ink, 1);
  screw(R, 101, 34, 3, silver);
  bird(R, 77, 38, 10, cream);
  R.line(P().m(69, 45).l(144, 45), brass, 2, { u: true });
  shine(R, 156, 26);
});

plate('cd_haul', 113, 1, (R) => {
  R.tube(P().m(21, 53).q(45, 125, 90, 63), ink, 6);
  R.tube(P().m(18, 46).l(64, 93), C.leather, 4);
  R.part(P().m(9, 60).q(5, 8, 55, 8).q(96, 9, 98, 52).l(79, 60)
    .l(69, 73).l(29, 79).q(9, 74, 9, 60), C.bone, { d: 8 });
  R.part(P().m(9, 44).q(44, 34, 92, 42).l(97, 54).q(48, 49, 10, 57).z(), coral, { d: 3 });
  R.line(P().m(12, 48).q(58, 38, 94, 47), cream, 2.3, { u: true });
  R.part(P().rp([68, 50, 99, 49, 108, 56, 106, 63, 67, 60], 3), deep, { d: 4 });
  R.part(P().rp([72, 24, 90, 27, 102, 40, 91, 52, 73, 46], 5), teal, { d: 6 });
  lens(R, 94, 42, 11, '#ffe989');
  shine(R, 95, 42, 10);
  R.fill(P().poly([93, 41, 104, 52, 108, 72, 91, 49]), '#ffe197', { a: .34, add: true });
  R.fill(P().rr(33, 25, 6, 5, 2).rr(42, 25, 6, 5, 2).rr(51, 25, 6, 5, 2), deep);
  dot(R, 46, 57, 14, teal, 3);
  bird(R, 46, 58, 11, cream);
  screw(R, 24, 63, 3);
});

plate('cd_windear', 158, 1, (R) => {
  R.tube(P().m(29, 55).c(28, -6, 130, -6, 129, 55), ink, 12);
  R.line(P().m(28, 48).c(31, -7, 127, -7, 130, 48), silver, 2, { u: true });
  R.part(P().m(44, 17).q(79, -5, 114, 17).l(110, 28).q(79, 12, 48, 28).z(), teal, { d: 5, tex: weaveTex });
  const pads = P(), shells = P(), struts = P(), bands = P(), vents = P();
  for (const x of [0, 96]) {
    pads.rr(x + 24, 41, 27, 46, 11);
    shells.rr(x + 9, 46, 31, 44, 12);
    struts.m(x + 24, 34).l(x + 12, 42).l(x + 12, 71);
    bands.rect(x + 12, 53, 25, 5);
    for (let j = 0; j < 4; j++) vents.m(x + 18, 66 + j * 4).l(x + 33, 66 + j * 4);
  }
  R.part(pads, C.rubber, { d: 6 });
  R.part(shells, '#5ca799', { d: 6 });
  R.fill(bands, cream);
  R.line(vents, ink, 1.3);
  R.tube(struts, C.manila, 5);
  R.tube(P().m(120, 80).q(106, 94, 77, 83), brass, 3);
  box(R, 63, 76, 20, 12, deep, 5);
  shine(R, 109, 55);
});

plate('cd_rounds', 151, 1, (R) => {
  const leather = '#9d6848';
  R.tube(P().m(17, 58).q(35, 20, 23, 12).q(48, -4, 63, 36).m(132, 58).q(114, 20, 126, 12).q(101, -4, 86, 36), deep, 15);
  R.tube(P().m(35, 24).q(74, 46, 115, 24), C.coyote, 8);
  R.part(P().rp([4, 43, 42, 28, 109, 28, 147, 43, 142, 80, 78, 95, 9, 80], 6), teal, { d: 7, tex: weaveTex });
  R.line(P().m(8, 49).l(47, 37).l(103, 37).l(143, 49), mint, 5, { u: true });
  for (const x of [12, 106]) {
    const pocket = box(R, x, 42, 33, 36, leather, 4);
    stitch(R, P().rr(x + 3, 45, 27, 30, 3), pocket, .65);
    R.part(P().rp([x, 41, x + 33, 41, x + 33, 57, x + 17, 63, x, 57], 3), C.manila, { d: 3 });
  }
  dot(R, 29, 59, 5, brass);
  R.part(P().poly([114, 63, 122, 50, 130, 63]), brass, { d: 3 });
  box(R, 49, 35, 53, 51, deep, 7, 6);
  box(R, 52, 39, 47, 24, C.bone);
  mark(R, 'drop', 75, 51, 9, teal);
  zipper(R, P().m(55, 71).l(94, 71));
  R.fill(P().circ(70, 72, 4).circ(80, 72, 4), C.goldL);
  shine(R, 94, 41);
});

plate('cd_breather', 103, 1, (R) => {
  R.tube(P().m(34, 25).c(24, -1, 72, -1, 67, 25), deep, 8);
  R.part(P().rr(9, 24, 86, 63, 14), '#377b80', { d: 9, tex: weaveTex });
  const body = R.part(P().rr(19, 15, 65, 77, 15), C.manila, { d: 9, tex: weaveTex });
  stitch(R, P().rr(24, 22, 55, 65, 13), body, .72);
  R.part(P().rr(27, 29, 48, 50, 9), teal, { d: 6, tex: weaveTex });
  R.part(P().rr(16, 13, 70, 20, 10), '#4e908d', { d: 5 });
  R.fill(P().rect(25, 13, 7, 78).rect(70, 13, 7, 78), ink, { a: .9, clip: body });
  R.fill(P().rr(22, 29, 13, 8, 2).rr(67, 29, 13, 8, 2), brass);
  R.part(P().rr(32, 63, 38, 18, 4), deep, { d: 4 });
  mark(R, 'wave', 51, 72, 11, mint);
  R.tube(P().m(19, 77).q(-2, 47, 21, 47).l(43, 47), ink, 5);
  dot(R, 50, 47, 13, brass, 4);
  lens(R, 50, 47, 8, mint);
  R.line(P().m(50, 48).l(53, 42), ink, 1.3);
  box(R, 82, 35, 14, 34, coral, 6);
  box(R, 85, 30, 9, 8, brass);
  R.fill(P().rect(83, 48, 12, 7), cream);
  shine(R, 47, 43);
});
