// Mounting hardware. Rails, clamp rings and bridge supports.
import { C, rail, slots, shade } from './iconkit.js';
import { plate, box, ribs, lens } from './tidepaint.js';
import { rubber, iron, panel, stud, pin, striped, hoop } from './coastpaint.js';

plate('cs_tac', 143, 64, (R, a, b, v, m) => {
  const x = 10 + (v % 5) * 5, y = 39 + ((v >> 2) % 4) * 5, high = (v & 8) !== 0;
  rail(R, 9, 134, 74, 13);
  panel(R, [12, 76, 19, y + 12, x + 9, y, 107, y, 125, y + 8, 132, 76], a);
  box(R, 13, 66, 117, 14, iron);
  striped(R, 37, 68, 32, 7, b, v % 4);
  stud(R, 23, 73, 3); stud(R, 116, 73, 3);
  if (v >= 32) {
    box(R, x, y - 19, 103 - x, 28, rubber);
    lens(R, 99, y - 6, 21, C.flare); ribs(R, x + 7, y - 16, 5, 6, 21, C.steelL);
    pin(R, m, 86, 70, 10, b);
  } else {
    if (high) {
      hoop(R, 90, y - 12, 23, 9, a);
      box(R, 55, y - 16, 9, 30, rubber);
    } else rail(R, x, 125 - (v % 4) * 4, y - 9, 12, shade(a, .17));
    slots(R, x + 8, 80, y + 6, 60 - y, 9, 5);
    pin(R, m, 101, 55, 11, b);
  }
});
