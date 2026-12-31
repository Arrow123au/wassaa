// 海図の余白 — equipment left at the sounding stations.
// Double stripes, depth ticks and the little enamel badges recur across
// the three silhouettes of rifles and the five groups of protective gear.
import { D, P, shade, tintOr, screw, glint, guard, stitch, mark } from './iconkit.js';

const ink = '#152325', steel = '#435458', rubber = '#273636', pewter = '#8c9d99';
const colors = o => [tintOr(o.tint, '#5a7471'), tintOr(o.tint2, '#d9aa6c')];
function scale(R, x, y, count, step, light) {
  const path = P();
  for (let i = 0; i < count; ++i) path.m(x + i * step, y).l(x + i * step, y + (i % 4 ? 2 : 4));
  R.line(path, light, .95, { a: .82 });
}
function emblem(R, o, x, y, r, trim) {
  R.fill(P().circ(x, y, r), ink, { a: .88 });
  R.line(P().circ(x, y, r - .8), trim, .8);
  mark(R, o.mark || 'wave', x, y, r * .74, trim);
}

const shells = [[8, 19, 27, 6, 16], [36, 34, 13, 18, 50], [31, 8, 49, 44, 21]];
function rifle(form) {
  const W = [234, 175, 206][form];
  return { w: W, h: 86, v: 5, draw(R, w, h, o) {
    const [paint, trim] = colors(o), { v } = o, n = shells[form][v];
    const dark = shade(paint, -.37), lip = shade(paint, .43);
    const neck = [71, 43, 58][form], face = neck + 56, pivot = neck + 15;
    const quiet = form === 0 ? v === 3 : form === 1 ? v === 4 : v === 3;
    const nose = w - (quiet ? 43 : 14 + (v % 3) * 4);
    // Three butt profiles. A negative space is kept open even in a small cell.
    const heel = v === 1 ? 6 : v === 2 ? 12 : 3;
    if (v === 2 || v === 4) {
      const stock = P().rp([heel, 30, neck + 5, 30, neck + 5, 43, heel + 5, 61, heel, 60], 3);
      stock.rp([heel + 8, 39, neck - 8, 39, heel + 7, 52], 2, true);
      R.part(stock, paint);
      R.part(P().rr(heel + 3, 27, neck - heel - 10, 8, 3), dark);
    } else {
      const dip = v === 0 ? 6 : 0;
      R.part(P().rp([heel, 29, neck - 19, 29, neck - 8, 33, neck + 5, 33, neck + 4, 45,
        neck - 13, 43, neck - 24, 50 + dip, heel + 2, 61, heel - 1, 60], 3), paint);
      R.fill(P().rp([heel + 6, 43, neck - 18, 37, neck - 24, 44, heel + 6, 53], 2), dark);
      if (v === 1) scale(R, heel + 7, 33, Math.floor((neck - heel - 21) / 3), 3, trim);
      if (v === 3) R.part(P().rr(heel + 6, 23, neck - heel - 17, 11, 4), rubber);
    }
    R.part(P().rp([heel - 2, 28, heel + 4, 29, heel + 6, 60, heel + 1, 63], 2), rubber);
    R.fill(P().poly([heel + 9, 29, heel + 13, 29, heel + 14, 52, heel + 10, 55]), trim);
    // The extended measuring rod and the sleeve, short nose or long muffler.
    R.part(P().rr(face - 6, 33, w - face + 2, form === 2 ? 9 : 7, 2), steel);
    R.part(P().rr(nose, quiet ? 28 : 31, w - nose - 2, quiet ? 17 : 12, 2), quiet ? dark : rubber);
    if (quiet) {
      R.line(P().m(nose + 6, 29).l(nose + 6, 44).m(w - 9, 29).l(w - 9, 44), trim, 2.3);
      R.line(P().m(nose + 10, 31).l(w - 13, 31), lip, 1.6);
    } else {
      for (let x = nose + 4; x < w - 4; x += 4) R.fill(P().rr(x, 32, 1.7, 7, .6), ink);
    }
    const end = Math.min(nose - 2, face + [43, 32, 41, 23, 56][v]);
    R.part(P().rp([face - 10, 28, end - 2, 28, end, 38, end - (v === 1 ? 13 : 4), 47, face - 8, 47], 3), paint);
    const vents = P();
    for (let i = face + 3; i < end - 4; i += 6) vents.rr(i, 33, 3.3, v === 3 ? 3 : 6, 1.4);
    R.fill(vents, ink, { a: .8 });
    R.line(P().m(end - 9, 30).l(end - 9, 42), trim, 4);
    if (v % 2 === 0) R.part(P().rp([end - 12, 28, end - 8, 17, end - 5, 17, end - 5, 28], 1), rubber);
    // Grip and bow are shifted towards the nose on the short models.
    const x = form === 1 ? neck + 34 : pivot;
    guard(R, x - 4, 48, x + 18, 63, steel);
    R.line(P().m(x + 8, 50).q(x + 4, 55, x + 8, 58), pewter, 2);
    R.part(P().rp([x - 14, 45, x + 2, 48, x - 7, 76, x - 23, 73, x - 15, 54], 3), dark);
    R.line(P().m(x - 16, 68).l(x - 7, 70).m(x - 14, 63).l(x - 5, 65), lip, 1.3);
    const m = form === 1 ? neck - 7 : neck + 34;
    if (n > 40) {
      const mx = form === 1 ? m - 3 : m + 10, r = form === 1 ? 17 : 21;
      R.part(P().circ(mx, 60, r), rubber);
      R.part(P().circ(mx, 60, r * .73), paint);
      emblem(R, o, mx, 62, 8, trim);
    } else {
      const base = n <= 8 ? 59 : n < 20 ? 65 : n < 29 ? 72 : 81;
      const s = n >= 30 ? (form === 1 ? -6 : 8) : v % 2 ? -3 : 2;
      const mag = P().m(m, 45).l(m + 17, 45).q(m + 16, 54, m + 17 + s, base - 2)
        .l(m + s, base).q(m, 57, m, 45).z();
      R.part(mag, form === 1 ? dark : steel);
      R.line(P().m(m - 2 + s, base - 4).l(m + 18 + s, base - 6), trim, v === 0 ? 3 : 4, { clip: mag });
      if (n > 18) R.line(P().m(m + 6, 55).l(m + s + 5, base - 8).m(m + 11, 55).l(m + s + 10, base - 9), ink, 2);
    }
    R.part(P().rp([neck - 5, 29, neck + 3, 24, face - 10, 24, face + 3, 32,
      face + 3, 51, face - 10, 53, neck + 14, 51, neck - 6, 44], 3), paint);
    R.fill(P().rp([neck - 3, 41, face + 3, 41, face + 2, 50, neck + 8, 47], 2), dark);
    R.part(P().rr(neck + 14, 32, 30, 7, 2), ink, { d: 1 });
    R.fill(P().rr(neck + 21, 33, 19, 2, 1), pewter);
    R.line(P().m(neck + 29, 38).l(neck + 25, 43), trim, 3);
    R.line(P().m(neck + 1, 27).l(face - 12, 27), lip, 1.4);
    emblem(R, o, neck + 5, 36, 7.1, trim);
    if (R.lod > 60) { screw(R, neck + 17, 45, 1.6); screw(R, face - 6, 46, 1.6); }
    if (form === 0 || v === 1 || v === 3) {
      const lens = form === 0 ? 36 + v * 2 : 24, a = neck + 15;
      R.part(P().rr(a, 13, lens - 9, 12, 2), rubber);
      R.part(P().rr(a - 8, 8, lens, 10, 3), steel);
      R.part(P().rr(a - 10, 6, 10, 14, 3), dark);
      R.part(P().rr(a + lens - 13, 4, 11, 17, 2), dark);
      R.line(P().m(a + lens - 5, 6).l(a + lens - 5, 18), trim, 1.8);
    } else {
      R.part(P().rp([neck + 1, 26, neck + 5, 15, neck + 28, 15, neck + 33, 26], 2)
        .rp([neck + 9, 24, neck + 11, 20, neck + 24, 20, neck + 25, 24], 1, true), steel);
    }
  } };
}
D.so_passage = rifle(0);
D.so_bank = rifle(1);
D.so_buoy = rifle(2);

// Enamel rivets and contrasting tabs are kept large enough for a phone.
function pocket(R, x, y, w, h, paint, trim, kind = 0) {
  const shell = P().rr(x, y, w, h, 2.6);
  R.part(shell, shade(paint, -.09), { d: 2.7 });
  stitch(R, P().rr(x + 1.7, y + 1.7, w - 3.4, h - 3.4, 2), shell, .34);
  const dy = Math.min(10, h * .45);
  R.fill(P().rp([x, y, x + w, y, x + w, y + dy - 2, x + w * .53, y + dy + 1, x, y + dy - 2], 1.6), shade(paint, .22));
  if (kind === 1) R.fill(P().rr(x + w / 2 - 2, y, 4, h - 3, 1), trim);
  else if (kind === 2) R.line(P().m(x + 3, y + dy - 4).l(x + w - 3, y + dy - 4), trim, 2);
  R.fill(P().circ(x + w / 2, y + dy - 2, 1.6), ink);
}
function strap(R, x, y, length, lean, paint, trim, buckle) {
  const p = P().rp([x, y, x + 11, y, x + 11 + lean, y + length, x + lean, y + length], 2);
  R.part(p, shade(paint, -.29), { d: 1.5 });
  stitch(R, P().m(x + 2.5, y + 2).l(x + 2.5 + lean, y + length - 1), p, .5);
  if (buckle) {
    R.fill(P().rr(x - 1 + lean * .61, y + length * .51, 13, 7, 1.6), ink);
    R.fill(P().rr(x + 1 + lean * .61, y + length * .51 + 1, 9, 3, .7), trim);
  }
}
function vest(overcoat) {
  return { w: 102, h: 111, v: 5, draw(R, w, h, o) {
    const { v } = o, [cloth, trim] = colors(o), deep = shade(cloth, -.37);
    const shoulders = overcoat ? [true, false, true, false, false][v] : v > 2;
    const collar = overcoat ? v === 3 : v === 0 || v === 2 || v === 4;
    const hi = shade(cloth, .24);
    if (collar) {
      R.part(P().rr(28, 2, 46, 26, 7), deep);
      R.fill(P().ell(51, 8, 18, 4.7), ink);
      R.line(P().m(34, 6).q(48, 16, 68, 6), trim, 2.8);
    }
    for (const k of [0, 1]) {
      const side = k ? 1 : -1, x = k ? 79 : 23;
      if (shoulders) {
        R.part(P().rp([x, 15, x + 12 * side, 21, x + 22 * side, 49, x + 4 * side, 58, x - 7 * side, 40], 4), deep);
        const edge = P().rp([x - 5 * side, 16, x + 11 * side, 17, x + 19 * side, 38, x + 3 * side, 45, x - 7 * side, 29], 4);
        R.part(edge, cloth);
        R.line(P().m(x, 36).l(x + 18 * side, 29), trim, 4, { clip: edge });
      }
    }
    const waist = v === 4 && overcoat ? 78 : v === 0 ? 94 : 101;
    if (waist === 78) for (const x of [18, 53]) {
      R.part(P().rp([x, 65, x + 30, 65, x + 31, 105, x + 1, 109], 3), cloth);
      R.line(P().m(x + 5, 89).l(x + 25, 87).m(x + 5, 96).l(x + 25, 94), trim, 2);
    }
    const cut = P().m(19, 14).l(35, 9).q(51, collar ? 21 : 40, 67, 9).l(83, 14)
      .q(77, 35, 89, 48).l(87, waist - 6).q(86, waist + 2, 71, waist)
      .l(26, waist).q(14, waist, 14, waist - 7).l(13, 48).q(24, 36, 19, 14).z();
    R.part(cut, cloth, { d: 4 });
    stitch(R, P().m(18, 47).l(19, waist - 5).l(84, waist - 5).l(85, 47), cut, .55);
    R.line(P().m(30, 13).q(51, collar ? 35 : 50, 72, 13), deep, 5, { clip: cut });
    R.line(P().m(29, 11).q(51, collar ? 33 : 48, 73, 11), trim, 2, { clip: cut });
    if (overcoat) {
      R.fill(P().rr(48, 28, 6, waist - 29, 1), deep);
      R.line(P().m(50, 32).l(50, waist - 2), pewter, 1.2);
      R.fill(P().rr(48, 32, 5, 9, 1.4), trim);
      if (v === 1) {
        R.part(P().rp([26, 24, 76, 24, 83, 92, 19, 92], 5), hi);
        R.line(P().m(26, 33).l(76, 33).m(23, 81).l(79, 81), trim, 5);
        pocket(R, 33, 50, 36, 26, cloth, trim, 2);
        emblem(R, o, 51, 42, 7, trim);
      } else {
        for (const x of [18, 56]) {
          R.line(P().m(x, 51).l(x + 28, 51), trim, v === 4 ? 5 : 2);
          if (v === 2) {
            for (let i = 0; i < 3; i++) R.part(P().rr(x + 2, 56 + i * 10, 24, 12, 2), i === 1 ? hi : deep);
          } else pocket(R, x + 2, 56, 24, waist === 78 ? 18 : 28, cloth, trim, v % 2);
        }
        if (v === 3) R.tube(P().m(76, 16).l(28, 88), deep, 9);
        emblem(R, o, 68, 39, 8, trim);
        scale(R, 26, 41, 6, 3.2, trim);
      }
    } else {
      strap(R, 19, 10, 50, 5, cloth, trim, true);
      strap(R, 72, 10, 50, -5, cloth, trim, true);
      const chest = P().rp([34, 27, 68, 27, 79, 43, 79, 77, 68, 85, 34, 85, 23, 77, 23, 43], 4);
      R.part(chest, hi, { d: 4 });
      if (v === 0 || v === 2 || v === 3) {
        R.fill(P().rp([34, 31, 68, 31, 64, 48, 38, 48], 2), deep);
        R.line(P().m(26, 45).l(51, 60).l(76, 45), trim, 4);
        if (v === 2) scale(R, 28, 68, 16, 3, deep);
        if (v === 3) R.line(P().m(26, 53).l(51, 69).l(76, 53), deep, 4);
      } else {
        for (let a = 0; a < 4; a++) R.part(P().rr(31 - a, 35 + 10 * a, 40 + a * 2, 12, 3), a % 2 ? cloth : deep, { d: 1.5 });
        R.line(P().m(36, 27).l(36, 74).m(66, 27).l(66, 74), trim, v === 4 ? 4 : 2);
      }
      R.part(P().rr(12, 74, 78, 12, 3), deep);
      R.fill(P().rr(43, 75, 16, 10, 2), trim);
      R.fill(P().rr(47, 77, 8, 6, 1), rubber);
      emblem(R, o, 51, 40, 9, trim);
      if (v === 4) {
        R.tube(P().m(56, 49).q(70, 65, 81, 56).l(82, 26), ink, 4);
        R.line(P().m(56, 49).q(70, 65, 81, 56).l(82, 26), '#8fc7ba', 1.5);
        R.part(P().rr(44, 53, 15, 13, 3), rubber);
        R.line(P().pl([46, 60, 49, 60, 51, 56, 54, 63, 56, 60]), '#a6e0b2', 1.5);
      }
    }
  } };
}
D.so_cape = vest(true);
D.so_keel = vest(false);

function helmet(full) {
  return { w: 108, h: 100, v: 5, draw(R, w, h, o) {
    const [paint, trim] = colors(o), { v } = o;
    const low = [56, 59, 53, 56, 63][v], brow = [6, 9, 4, 8, 3][v];
    const shadeColor = shade(paint, -.38), shell = P().m(6, low).q(7, brow + 3, 49, brow)
      .q(91, brow - 2, 99, 41).l(101, 52).q(80, 48, 67, 56)
      .l(53, low + 12).q(29, low + 18, 11, low + 8).z();
    // Rear webbing hangs below an open ear, the last belt cradles the neck.
    if (!full) {
      const sling = P().m(25, 54).q(43, 109, 75, 84).l(85, 49).m(70, 86).l(39, 52);
      R.tube(sling, rubber, 5.3);
      stitch(R, sling, null, .72);
      R.part(P(-.32, 63, 86).rr(56, 82, 15, 8, 2), trim);
      if (v === 4) {
        R.tube(P().m(30, 43).l(13, 80).m(41, 47).l(29, 85), shadeColor, 10);
        R.line(P().m(30, 43).l(13, 80).m(41, 47).l(29, 85), trim, 2);
      }
    } else {
      R.part(P().rp([24, 42, 94, 39, 86, 86, 68, 96, 33, 84, 20, 67], 6), rubber);
      R.part(P().rp([27, 46, 44, 48, 57, 83, 20, 74], 4), shadeColor);
    }
    R.part(shell, paint, { d: 5, hw: 1.3 });
    glint(R, P().m(8, 43).q(23, 6, 61, 9).q(38, 12, 25, 43).z(), .12, shell);
    if (v === 4 || v === 1) {
      const ridge = P().m(18, 51).q(20, 9, 60, brow - 1).q(82, 11, 87, 36).l(76, 37)
        .q(67, 8, 51, 14).q(32, 21, 29, 51).z();
      R.fill(ridge, trim, { clip: shell });
    } else if (v === 2) {
      R.part(P().rp([36, 6, 72, 4, 90, 19, 82, 29, 52, 28], 4), shadeColor);
      R.line(P().m(47, 9).l(71, 8).l(84, 19), trim, 3);
    } else {
      R.line(P().m(10, 37).q(63, 14, 97, 27), trim, v ? 7 : 4, { clip: shell });
      R.line(P().m(10, 43).q(63, 20, 97, 33), ink, 1.6, { clip: shell });
    }
    R.part(P().m(4, low - 7).q(48, 52, 69, 40).q(93, 34, 103, 43)
      .l(102, 49).q(78, 44, 62, 53).q(40, 63, 6, low + 3).z(), rubber, { d: 2 });
    R.line(P().m(8, low - 5).q(48, 53, 65, 44).q(82, 39, 100, 43), pewter, 1.2);
    if (full) {
      const lensY = [80, 66, 77, 70, 63][v];
      const lens = P().m(43, 51).q(72, 38, 101, 45).l(100, lensY - 5).q(77, lensY + 5, 53, lensY).z();
      R.part(lens, ['#7da6a2', '#36494c', '#427887', '#57747a', '#242d42'][v], { d: 2.8 });
      glint(R, P().poly([48, 49, 68, 43, 83, 85, 68, 85]), .26, lens);
      glint(R, P().poly([77, 43, 82, 43, 92, 81, 88, 81]), .35, lens);
      R.line(P().m(56, 53).q(80, 45, 98, 48), '#d6e9dc', 1.6, { a: .7 });
      if (v === 0) scale(R, 69, 68, 7, 3.5, ink);
      if (v !== 0 && v !== 2) {
        R.part(P().rp([44, lensY - 8, 67, lensY - 1, 99, lensY - 5, 96, 87, 69, 96, 48, 87], 5), shadeColor);
        const holes = P();
        for (let i = 0; i < 5; i++) holes.rr(63 + i * 6, lensY + 5 - i, 3, 11, 1);
        R.fill(holes, ink);
        R.line(P().m(59, 89).l(69, 91).l(92, 84), trim, 2.5);
        if (v === 3) R.part(P().rr(77, 72, 27, 8, 3), trim);
      } else R.line(P().m(62, 83).q(79, 87, 96, 79), trim, 3);
    } else {
      if (v === 1 || v === 2) {
        R.part(P().rp([61, 42, 99, 40, 107, 50, 87, 49, 64, 54], 3), paint);
        if (v === 1) scale(R, 73, 44, 8, 3.4, trim);
        else R.part(P().rp([86, 29, 98, 28, 102, 48, 88, 49], 2), rubber);
      }
      if (v === 0 || v === 3) {
        R.part(P().m(10, 48).l(12, 69).l(26, 74).q(32, 48, 52, 60).l(59, 44).z(), paint);
        R.line(P().m(21, 68).q(30, 48, 48, 55), trim, 3);
      } else R.part(P().rp([14, 49, 54, 46, 50, 69, 43, 78, 23, 75], 5), paint);
    }
    const x = full ? 37 : 46, y = full ? 54 : 39;
    if (full) R.part(P().circ(x, y, 14.5), paint);
    emblem(R, o, x, y, full ? 11 : 10, trim);
    if (R.lod > 52) { screw(R, 16, 45, 1.8); screw(R, 65, 35, 1.8); }
  } };
}
D.so_dome = helmet(true);
D.so_visor = helmet(false);

D.so_frame = { w: 110, h: 100, v: 5, draw(R, w, h, o) {
  const { v } = o, [paint, trim] = colors(o), base = shade(paint, -.35);
  if (v > 2) R.part(P().rp([34, 4, 76, 4, 72, 33, 38, 33], 7), base);
  if (v === 4) {
    R.part(P().rp([2, 27, 23, 10, 34, 35, 4, 57], 4), paint);
    R.part(P().rp([87, 10, 108, 27, 105, 57, 76, 35], 4), paint);
    R.line(P().m(5, 42).l(23, 29).m(87, 29).l(105, 42), trim, 4);
  }
  R.part(P().rr(13, 42, 84, 49, 6), base);
  for (const x of [23, 75]) strap(R, x, 2, 58, x < 50 ? 7 : -7, paint, trim, false);
  R.part(P().rp([24, 21, 86, 21, 91, 52, 82, 73, 27, 73, 19, 52], 6), paint);
  stitch(R, P().rr(28, 25, 54, 28, 2), null, .46);
  for (const x of [29, 69]) {
    R.part(P().rr(x - 1, 16, 14, 19, 2), rubber);
    R.fill(P().rr(x + 2, 18, 8, 12, 1), trim);
    R.line(P().m(x, 24).l(x + 12, 24), ink, 2.5);
  }
  emblem(R, o, 55, 34, 10, trim);
  R.line(P().m(21, 46).l(90, 46), trim, 2);
  R.part(P().rr(4, 60, 102, 22, 4), rubber);
  if (v === 0) {
    pocket(R, 9, 50, 41, 36, paint, trim, 2);
    pocket(R, 59, 50, 41, 36, paint, trim, 2);
    R.tube(P().m(18, 72).q(54, 99, 93, 70), trim, 3.1);
  } else if (v === 1 || v === 3) {
    const count = v === 1 ? 5 : 3, dx = 100 / count;
    for (let i = 0; i < count; i++) {
      const top = v === 1 ? 49 + 3 * (i % 2) : i === 1 ? 54 : 45;
      pocket(R, 6 + dx * i, top, dx - 3, 88 - top, paint, trim, i % 2 ? 0 : 1);
    }
    if (v === 3) scale(R, 46, 71, 7, 3, trim);
  } else if (v === 2) {
    for (let i = 0; i < 4; i++) {
      pocket(R, 7 + i * 24, 48, 22, 20, paint, trim, 2);
      pocket(R, 7 + i * 24, 69, 22, 22, shade(paint, -.14), trim, 0);
    }
  } else {
    for (const x of [6, 79]) pocket(R, x, 50, 24, 39, paint, trim, 1);
    pocket(R, 32, 49, 45, 45, paint, trim, 2);
    R.fill(P().rp([43, 66, 66, 66, 66, 80, 55, 86, 43, 80], 1.5), base);
    mark(R, 'wave', 55, 74, 9, trim);
  }
} };
