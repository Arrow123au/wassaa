// Duty bands, field gear and single-charge line casters.
import { P, C, shade } from './iconkit.js';
import { plate, box, ribs, slit } from './tidepaint.js';
import { rubber, iron, silver, cream, panel, pin, stud, striped } from './coastpaint.js';

plate('cs_band', 116, 104, (R, a, b, v, m) => {
  const y = 16 + (v % 3) * 3;
  R.part(P().ell(58, y, 48, 12), shade(a, -.5));
  R.part(P().m(10, y).q(58, y + 21, 106, y).l(106, 78).q(50, 104, 10, 78).z(), a, { d: 4 });
  for (const h of [y + 7, 70]) R.line(P().m(13, h).q(58, h + 20, 103, h), b, (v & 4) ? 4 : 2);
  pin(R, m, 58, 55, 20, b);
  striped(R, 18, 41, 11, 22, b, 1 + v % 2);
  for (let i = 0; i < (v >> 3) % 5; i++) slit(R, 76 + i * 3, 48, 2, 14, b);
  stud(R, 94, 51, 3, cream); stud(R, 94, 63, 3, cream);
});

plate('cs_hold', 102, 96, (R, a, b, v, m) => {
  const k = v >> 3, side = 9 + (v % 4), top = 13 + (k % 3) * 4;
  R.tube(P().m(35, top).q(52, -3, 69, top), rubber, 7);
  box(R, side, top, 102 - 2 * side, 94 - top, rubber, 11);
  box(R, side + 5, top, 92 - 2 * side, 89 - top, a, 9);
  for (const x of [19, 75]) slit(R, x, top + 1, 7, 84 - top, C.ink);
  panel(R, [side + 2, top, 100 - side, top, 93 - side, top + 24, 49, top + 36, side + 5, top + 24], shade(a, .15), 7);
  pin(R, m, 51, top + 14, 12, b);
  if (k % 2) {
    for (const x of [20, 53]) {
      box(R, x, 56, 30, 34, a, 6);
      slit(R, x + 4, 63, 22, 4, b);
    }
  } else {
    box(R, 22, 56, 58, 33, a, 5);
    striped(R, 28, 61, 45, 7, b, 2 + (k % 4));
    ribs(R, 29, 73, 6, 7, 11, rubber);
  }
  if (v & 4) box(R, 5, top + 24, 15, 47, iron, 5);
});

plate('cs_tile', 106, 48, (R, a, b, v, m) => {
  const k = (v >> 3) + 1, slope = 8 + v % 4 * 4;
  for (let i = (k % 2) + 1; i >= 0; i--) {
    const x = 9 + 6 * i, y = 16 - 5 * i;
    panel(R, [x + slope, y, x + 74 - slope, y, x + 74, y + 21, x + 71, y + 71, x + 36, y + 77, x + 3, y + 71, x, y + 21], i ? iron : a, 5);
  }
  pin(R, m, 45, 47, 16, b);
  striped(R, 24, 69, 41, 7, b, k);
  stud(R, 20, 39); stud(R, 70, 39);
});

plate('cs_blade', 123, 72, (R, a, b, v, m) => {
  const z = v >> 3, y = 53 + v % 4 * 2;
  R.tube(P().m(11, 85).l(68, y - 14), iron, 17);
  R.tube(P().m(13, 85).l(50, y), a, 19);
  pin(R, m, 23, 77, 8, b);
  for (let i = 0; i < z % 4; i++) R.line(P().m(28 + i * 4, 66 - i * 3).l(35 + i * 4, 74 - i * 3), b, 1.2);
  if (z === 4) {
    panel(R, [56, y - 17, 73, 7, 92, 18, 89, 34, 113, 41, 91, 69, 70, 54], iron);
    R.line(P().m(111, 41).l(91, 66), cream, 3);
  } else if (z >= 5) {
    R.tube(P().m(61, y - 10).l(92, 15).q(118, 6, 104, 39), silver, z === 7 ? 15 : 11);
    striped(R, 88, 13, 11, 8, b, 1);
  } else {
    const h = z === 2 ? 44 : 23;
    panel(R, [46, y - 5, 85, 17, 115, 8, 102, h, 64, y + 9], silver, 3);
    R.line(P().m(63, y + 6).l(99, h - 1).l(111, 13), cream, 2);
    R.tube(P().m(40, y - 12).l(64, y + 13), rubber, 7);
    R.line(P().m(60, y - 5).l(92, 22), iron, 1);
  }
});

plate('cs_cast', 166, 32, (R, a, b, v, m) => {
  const y = 43 + v % 3 * 3, type = v >> 3;
  panel(R, [31, y, 65, y, 47, 90, 22, 90], rubber);
  box(R, 11, y - 23, 136, 44, a, 8);
  box(R, 122, y - 28, 35, 53, iron, 5);
  box(R, 11, y - 25, 14, 48, rubber, 3);
  striped(R, 83, y - 22, 29, 43, b, 1 + type);
  pin(R, m, 51, y, 17, b);
  slit(R, 39, 76, 5, 9, b);
  ribs(R, 128, y - 22, 4, 7, 41, rubber);
});
