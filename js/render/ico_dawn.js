// 暁級: brass of a lighthouse, a lens that holds the morning, cloth the colour of the sky before the sun.
import { D, P, C, glint, guard } from './iconkit.js';
import { plate, box, dot, slit } from './tidepaint.js';

const ink = '#1b2338', night = '#2d3a5c', dusk = '#6b4a63', rose = '#e9785a', gold = '#f2c98a', pale = '#fff2cf', brass = '#b98548', steel = '#4a5668';
const poly = (...pts) => P().poly(pts);

/** A lens of cut glass: rings, and the sun behind them. */
function lamp(R, x, y, r) {
  R.glow(x, y, r * 2.3, '#ffc27a', .55);
  dot(R, x, y, r, brass, 3);
  R.fill(P().circ(x, y, r * .82), night);
  R.fill(P().circ(x, y, r * .7), rose);
  R.fill(P().circ(x, y + r * .1, r * .5), gold);
  R.fill(P().circ(x, y + r * .14, r * .26), pale);
  R.line(P().circ(x, y, r * .7).m(x + r * .5, y).circ(x, y, r * .5), pale, 1, { a: .55 });
  glint(R, P().ell(x - r * .3, y - r * .36, r * .32, r * .14, false, -.5), .9);
}

D.dw_gun = { w: 250, h: 100, draw(R) {
  R.part(P().rp([6, 36, 52, 32, 66, 40, 66, 52, 46, 54, 20, 74, 8, 72], 4), night);          // stock, painted like the night
  R.fill(P().rp([14, 42, 46, 39, 50, 45, 22, 62, 14, 61], 3), dusk);
  R.part(P().rr(3, 34, 7, 41, 3), ink);
  R.part(P().rr(150, 39, 88, 8, 2), steel);                                                    // barrel
  R.part(P().rr(216, 34, 30, 18, 4), brass, { d: 3 });                                         // the lantern at the muzzle
  for (const x of [221, 228, 235]) R.fill(P().rr(x, 37, 4, 12, 1.5), pale);
  R.glow(246, 43, 26, '#ffbf73', .8);
  R.part(P().rp([58, 30, 158, 30, 166, 38, 166, 52, 62, 54], 4), '#cdb98c');                   // receiver of pale brass
  R.part(P().rp([112, 34, 196, 34, 200, 40, 196, 52, 112, 53], 3), night);
  const vent = P(); for (let x = 128; x < 190; x += 11) vent.rr(x, 39, 7, 7, 3);
  R.fill(vent, gold, { a: .9 });
  R.part(P().rp([104, 54, 124, 54, 130, 86, 110, 90], 3), dusk);                               // magazine with a window
  R.fill(P().rp([111, 58, 119, 58, 123, 82, 115, 84], 2), gold);
  guard(R, 78, 54, 100, 68, steel);
  R.part(P().rp([66, 52, 82, 53, 74, 82, 58, 80], 4), ink);
  R.part(P().rr(74, 20, 62, 9, 3), steel);
  lamp(R, 90, 17, 13); lamp(R, 122, 17, 9);
  R.line(P().m(64, 36).l(104, 36).m(64, 49).l(100, 49), pale, 1.3, { a: .8 });
} };

plate('dw_lamp', 100, 1, R => {
  R.glow(50, 54, 60, '#ffb873', .5);
  R.line(P().circ(50, 13, 8), brass, 4);
  dot(R, 50, 55, 38, brass, 6);
  R.fill(P().circ(50, 55, 31), ink);
  R.fill(P().circ(50, 55, 28), night);
  R.fill(P().m(23, 62).q(50, 46, 77, 62).q(68, 83, 50, 83).q(32, 83, 23, 62).z(), rose);
  R.fill(P().m(28, 67).q(50, 55, 72, 67).q(64, 83, 50, 83).q(36, 83, 28, 67).z(), gold);
  const marks = P();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a), l = i % 4 ? 3 : 6; marks.m(50 + c * 29, 55 + s * 29).l(50 + c * (29 - l), 55 + s * (29 - l)); }
  R.line(marks, pale, 1.4);
  R.part(poly(50, 27, 57, 56, 50, 62, 43, 56), pale, { d: 2 });
  R.part(poly(50, 79, 55, 58, 50, 62, 45, 58), dusk, { d: 1 });
  dot(R, 50, 56, 5, gold, 1);
  glint(R, P().ell(38, 39, 11, 5, false, -.6), .85);
});

D.dw_bag = { w: 128, h: 128, draw(R) {
  R.glow(64, 78, 64, '#ffb06c', .35);
  R.tube(P().m(44, 20).l(50, 6).l(78, 6).l(84, 20), brass, 6);
  R.part(P().rr(2, 44, 24, 62, 11).rr(102, 44, 24, 62, 11), dusk, { d: 6 });
  R.part(P().rr(18, 16, 92, 106, 22), night, { d: 9 });
  R.fill(P().m(20, 70).q(64, 52, 108, 70).l(108, 104).q(106, 120, 90, 121).l(38, 121).q(21, 119, 20, 104).z(), dusk);
  R.fill(P().m(21, 86).q(64, 68, 107, 86).l(108, 104).q(106, 120, 90, 121).l(38, 121).q(21, 119, 20, 104).z(), rose);
  R.fill(P().m(23, 102).q(64, 88, 105, 102).q(104, 120, 90, 121).l(38, 121).q(24, 119, 23, 102).z(), gold);
  R.part(P().rr(16, 14, 96, 30, 13), '#c7ab7d', { d: 6 });
  for (const x of [34, 84]) { box(R, x, 12, 10, 44, brass, 3, 3); slit(R, x + 2.5, 44, 5, 6, pale); }
  lamp(R, 64, 74, 17);
  R.line(P().m(30, 24).l(30, 34).m(50, 28).l(78, 28), ink, 1.4, { a: .6 });
  for (const y of [58, 84]) R.part(P().rr(0, y, 128, 6, 2.5), '#3d4664', { d: 2 });
  lamp(R, 64, 74, 15);
} };

plate('dw_shard', 100, 1, R => {
  R.glow(50, 52, 50, '#ffb873', .65);
  R.part(poly(50, 6, 74, 34, 66, 92, 38, 94, 22, 46), rose, { d: 6 });
  R.fill(poly(50, 6, 74, 34, 52, 48), gold);
  R.fill(poly(50, 6, 52, 48, 22, 46), pale);
  R.fill(poly(22, 46, 52, 48, 38, 94), dusk, { a: .7 });
  R.fill(poly(74, 34, 66, 92, 52, 48), gold, { a: .65 });
  R.line(P().m(50, 6).l(52, 48).l(22, 46).m(52, 48).l(74, 34).m(52, 48).l(38, 94).m(52, 48).l(66, 92), pale, 1.3, { a: .85 });
  glint(R, poly(44, 16, 48, 14, 42, 38, 32, 41), .95);
  R.part(poly(80, 66, 90, 74, 84, 90, 76, 82), gold, { d: 2 });
});
