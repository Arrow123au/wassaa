// Crimped ammo cartons and strapped shipping trunks. Exposed edges show which way the lid opens.
import { P, shade } from './iconkit.js';
import { plate, box, slit, ribs, calibre } from './tidepaint.js';
import { rubber, iron, cream, ochre, panel, stud, pin, striped } from './coastpaint.js';

plate('cs_carton', 116, 64, (R, a, b, v, m, o) => {
  const pack = v >> 4, t = 32 + (v % 4) * 3, end = 90 - v % 3 * 3;
  panel(R, [8, t, 32, t - 17, 108, t - 17, end, t + 1], shade(a, .3), 2);
  panel(R, [end, t, 108, t - 17, 108, 72, end, 88], shade(a, -.18));
  box(R, 7, t, end - 7, 87 - t, a, 4);
  panel(R, [19, t, 43, t - 16, 57, t - 16, 33, t, 33, 87, 19, 87], b, 1, 1);
  slit(R, 8, t + 5, end - 9, 3, rubber);
  for (let i = 0; i <= pack; i++) {
    const x = 38 + 10 * i;
    R.fill(P().rr(x, t + 16, 7, 21, 1), cream);
    R.fill(P().rp([x + 1, t + 16, x + 3, t + 10, x + 6, t + 16], 1), ochre);
    slit(R, x, t + 33, 7, 2);
  }
  pin(R, m, 26, 62, 12, b);
  ribs(R, 94, t + 7, 3, 5, 24, rubber);
  if (o.caliber) calibre(R, o);
});

plate('cs_parcel', 154, 112, (R, a, b, v, m) => {
  const k = v >> 4, x = 17 + 5 * (v % 4), t = 19 + (v >> 2) % 4 * 3;
  box(R, 6, t + 1, 142, 89 - t, shade(a, -.19), 9);
  box(R, 6, t - 7, 142, 23, a, 6);
  for (const i of [x, 143 - x]) {
    box(R, i - 5, t - 8, 14, 101 - t, iron, 3);
    box(R, i - 7, t + 9, 18, 21, rubber, 3);
    stud(R, i + 2, t + 19, 4, b);
  }
  slit(R, 43, t + 17, 68, 5, b);
  box(R, 56, t - 14, 40, 13, rubber, 4);
  slit(R, 61, t - 10, 29, 4, a);
  if (k & 1) box(R, 45, t + 23, 64, 33, a, 5);
  pin(R, m, 76, 61, 18, b);
  striped(R, 47, 81, 60, 6, b, k + 1);
});
