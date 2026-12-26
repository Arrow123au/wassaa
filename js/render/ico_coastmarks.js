// Navigational charts and field instruments.
import { P, C } from './iconkit.js';
import { plate, box, lens } from './tidepaint.js';
import { iron, cream, panel, stud, pin, striped } from './coastpaint.js';

plate('cs_chart', 140, 48, (R, a, b, v, m) => {
  for (let i = 0; i < 3; i++) {
    const x = 7 + i * 42, y = i & 1 ? 18 : 6, end = i & 1 ? 6 : 18;
    panel(R, [x, y, x + 42, end, x + 42, end + 74, x, y + 74], i === 1 ? '#b4af91' : cream);
  }
  const y = 32 + v % 4 * 7;
  R.line(P().m(9, y).q(29, y + 11, 52, 52).q(92, 38, 133, 47), a, 4);
  R.line(P().m(11, 68).l(33, y).l(70, 65).l(109, 29), iron, 1.4, { dash: [5, 4] });
  for (const [x, y] of [[32, 56], [70, 64], [109, 29]]) stud(R, x, y, 4, C.flare);
  pin(R, m, 105, 67, 13, b);
});

plate('cs_scope', 92, 136, (R, a, b, v, m) => {
  const x = v % 4 * 8 + 19;
  box(R, x, 3, 7, 35, iron);
  box(R, x - 3, 5, 13, 8, b);
  box(R, 12, 26, 68, 68, a, 8);
  lens(R, 47, 49, 21, '#306363');
  R.line(P().m(47, 50).l(55 + v % 6, 38 + v % 8), cream, 2);
  R.fill(P().circ(47, 50, 3), b);
  striped(R, 21, 77, 29, 7, b, v % 6);
  pin(R, m, 65, 78, 11, b);
  stud(R, 23, 37, 3, cream);
});
