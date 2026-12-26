// 冬の船便. Cut-out marks on the seven existing coastal shapes.
// On provision boxes they identify the contents even when the painted lid is out of sight.
import { EMBLEMS } from './iconkit.js';

Object.assign(EMBLEMS, {
  rime: (s) => s.poly([0, -10, 2, -4, 7, -7, 5, -2, 10, 0, 4, 2, 7, 7, 2, 4, 0, 10, -2, 4, -7, 7, -5, 2, -10, 0, -4, -2, -7, -7, -2, -4]).circ(0, 0, 1.6, true),
  skiff: (s) => s.poly([-10, 3, 10, 3, 6, 8, -5, 8]).poly([-2, -10, -2, 1, -9, 1]).poly([0, -9, 8, 1, 0, 1]),
  spire: (s) => s.poly([-5, 9, -2, -4, -4, -4, -4, -6, 0, -10, 4, -6, 4, -4, 2, -4, 5, 9]).circ(0, 1, 1.3, true)
    .poly([-10, -6, -6, -5, -10, -2]).poly([10, -6, 6, -5, 10, -2]),
  petrel: (s) => s.m(-10, -7).c(-2, -6, 1, -1, 2, 1).l(9, -6).l(6, 2).l(10, 5).l(4, 5).c(1, 10, -7, 8, -8, 4).l(-2, 5).z(),
  gale: (s) => s.m(-9, -1).l(3, -1).c(12, -1, 10, -10, 4, -9).l(1, -6).c(8, -8, 8, -4, 3, -4).l(-9, -4).z()
    .m(-5, 1).l(6, 1).c(11, 2, 9, 10, 2, 8).l(0, 5).c(6, 7, 8, 4, 4, 4).l(-5, 4).z(),
  floe: (s) => s.poly([-10, 2, -6, -6, -3, -1, 1, -9, 9, 2]).poly([-9, 4, 9, 4, 2, 10, -3, 8]),
});
