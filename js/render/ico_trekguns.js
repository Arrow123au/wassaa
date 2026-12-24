// 渡りの支度 — each frame has its own outline. The same painted furniture and
// fittings recur on the magazines and barrels that go with it.
import { P, C, D, OUTLINE, guard, shade, glint, mark } from './iconkit.js';
import { plate, box, calibre, dot, slit, ribs, seal } from './tidepaint.js';

function cut(R, points, color, radius = 2, depth = 3) {
  R.part(P().rp(points, radius), color, { d: depth });
}

function catchPin(R, x, y, r = 2.5) {
  R.fill(P().circ(x, y, r + 1.1), C.ink);
  R.fill(P().circ(x - .3, y - .5, r), C.steelL);
  slit(R, x - r, y - .6, 2 * r, 1.2);
}

function muzzle(R, end, y, length, height, a, quiet) {
  const start = end - length;
  box(R, start, y - height / 2, length, height, a, 2, height / 4);
  slit(R, end - 5, y - height / 2, 3, height, C.ink);
  if (quiet) {
    slit(R, start + 6, y - height / 2, 6, height, C.gunD);
    ribs(R, start + 17, y - 5, 4, 4, 10, C.bone, -1, .48);
    glint(R, P().rr(start + 2, y - height / 2 + 2, length - 8, 2, 1), .32);
  } else if (length > 14) {
    ribs(R, start + 4, y - height / 2, 3, 3.5, height * .62, OUTLINE, -1, .8);
  }
}

// The compact frame slopes down at the nose. The gull has a stepped rib
// and counterweight, the wheel a separate hammer and fluted cylinder.
function sidearm(key, width, end, height, variants) {
  plate(key, width, variants, (R, a, b, k, m) => {
    const pocket = key === 'kg_kwz', gull = key === 'kg_gul', wheel = key === 'kg_rvl';
    const y = k === 2 ? 23 : 13, heel = pocket ? 78 : 88;
    const tip = end - (k === 0 ? 11 : k === 3 ? 36 : k === 1 ? 0 : 4);
    const dark = shade(a, -.45), metal = shade(a, -.2);
    guard(R, 40, y + 24, pocket ? 79 : 88, y + 47, C.gun, 3.5);
    R.line(P().m(65, y + 27).l(61, y + 34).l(65, y + 39), C.steelD, 4);
    cut(R, [10, y + 12, tip - 6, y + 14, tip - 9, y + 30, 64, y + 30, 44, heel, 6, heel, 24, y + 33, 10, y + 29], dark, 4, 5);
    cut(R, [24, y + 27, 58, y + 28, 42, heel - 1, 7, heel - 1], b, wheel ? 9 : 4, 4);
    if (!wheel) box(R, 5, heel - 4, 40, k === 1 ? 12 : 6, metal, 2, 2);
    seal(R, m, 32, (heel + y + 24) / 2, 11, b);
    if (wheel) {
      box(R, 31, y + 5, tip - 31, 20, a, 3, 5);
      box(R, 75, y + 22, tip - 83, 9, dark);
      cut(R, [17, y + 14, 8, y + 1, 15, y - 1, 33, y + 6, 53, y + 5, 49, y + 30, 22, y + 30], metal);
      box(R, 49, y, 45, 36, a, 7, 6);
      for (const dy of [6, 17, 28]) slit(R, 55, y + dy, k === 1 ? 30 : 23, 4, dark);
      catchPin(R, 39, y + 15, 3);
    } else {
      const slope = pocket ? 12 : 4;
      cut(R, [11, y + 4, 18, y, tip - slope, y, tip, y + slope, tip, y + height, 11, y + height], a, 2, 5);
      ribs(R, 20, y + 4, pocket ? 3 : 5, 4.5, height - 8, C.ink, -4, .8);
      slit(R, 52, y + 4, 24, 7, C.gunD, 1);
      slit(R, 54, y + 5, 14, 3, C.steelL);
      if (gull) {
        box(R, 85, y + height - 2, tip - 88, 12, metal, 2, 3);
        ribs(R, tip - 30, y + 4, 4, 6, 9, dark, 3, .9);
      }
      catchPin(R, 48, y + 26);
    }
    R.fill(P().rr(18, y - 5, 11, 5, 1).rr(tip - 14, y - 6, 7, 6, 1), C.gunD);
    if (k === 1) {
      box(R, pocket ? 74 : 87, y + 23, tip - (pocket ? 84 : 100), 11, metal, 3, 3);
      slit(R, 11, heel + 1, 26, 3, b, 1);
    }
    if (k === 2) {
      cut(R, [26, y, 32, y - 14, 55, y - 14, 61, y], C.gunD);
      slit(R, 36, y - 11, 17, 6, C.teal, .95);
      if (m === 'sun') {
        box(R, tip - 29, y + 25, 25, 12, dark, 3, 2);
        slit(R, tip - 10, y + 26, 6, 10, C.goldL, 1);
      }
    }
    if (k === 3) muzzle(R, width - 3, y + 10, width - tip + 1, 22, C.gun, true);
    else slit(R, tip - 6, y + 3, 5, 14, dark, .9);
  });
}
sidearm('kg_kwz', 121, 117, 19, 3);
sidearm('kg_hnd', 162, 157, 23, 4);
sidearm('kg_rvl', 183, 179, 24, 3);
sidearm('kg_gul', 195, 191, 21, 4);

// A stock ends at the left edge of the receiver. Wire stocks leave daylight
// through the middle, so even the small silhouette reads against the cell.
function shoulder(R, x, style, a, b, k) {
  const edge = shade(b, -.34);
  if (style === 'wire') {
    const path = P().m(x + 4, 35).l(9, 35).l(9, 67).l(x + 4, 43);
    R.line(path, C.gunD, 6);
    R.line(path, shade(b, -.12), 3);
    box(R, 3, 29, 9, 44, b);
  } else if (style === 'pad') {
    cut(R, [6, 27, x + 5, 28, x + 5, 46, 21, 54, 11, 64, 6, 64], b, 4);
    box(R, 3, 26, 8, 41, C.rubber);
    slit(R, 14, 34, x - 14, 7, a);
  } else if (style === 'field') {
    cut(R, [6, 42, x - 29, 31, x - 5, 35, x + 9, 30, x + 12, 54, x - 7, 51, x - 25, 60, 7, 78], b, 5, 5);
    box(R, 3, 39, 8, 41, edge, 3, 2);
    R.line(P().m(16, 48).l(x - 27, 38).l(x - 14, 41).m(19, 54).l(x - 33, 46), edge, 1.4);
    if (k === 1 || k === 2) cut(R, [18, 39, 23, 31, x - 26, 26, x - 16, 35], a, 2);
  } else {
    box(R, 10, 30, x + 2, 14, C.gunD, 2);
    const mid = k === 0 ? x * .52 : x * .74;
    cut(R, [6, 25, mid, 25, mid + 9, 36, mid - 3, 50, 17, 60, 10, 69, 6, 69], b, 3, 4);
    box(R, 3, 24, 8, 47, C.rubber);
    slit(R, 16, 34, mid - 14, 6, edge, .95);
    if (style === 'club') {
      box(R, 14, 19, mid, 10, a);
      box(R, 18, 56, 11, 15, C.gunD, 2);
    } else ribs(R, 16, 43, 5, 4, 7, edge, -2);
  }
}

function handle(R, x, b, k) {
  guard(R, x, 44, x + 29, 66, C.gunD);
  R.line(P().m(x + 14, 51).l(x + 10, 56).l(x + 13, 60), C.steelD, 3);
  const foot = k === 0 ? 83 : 90;
  cut(R, [x - 9, 46, x + 11, 48, x + 5, foot - 8, x + 7, foot, x - 17, foot, x - 11, 55], b, 3, 4);
  ribs(R, x - 9, 62, 3, 4, 17, OUTLINE, -2, .42);
}

function feed(R, x, type, a, b, k) {
  const dark = shade(a, -.42), y = k === 1 ? 95 : k === 2 ? 87 : 80;
  if (type === 'round') {
    dot(R, x + 16, 68, k === 0 ? 20 : 26, dark, 5);
    dot(R, x + 16, 68, k === 0 ? 13 : 18, b, 3);
    catchPin(R, x + 16, 68, 5);
  } else if (type === 'belt') {
    cut(R, [x - 5, 49, x + 42, 49, x + 45, y - 4, x + 39, y, x - 7, y - 2], dark);
    box(R, x - 7, 56, 51, 9, b, 2, 2);
    ribs(R, x, 69, 5, 9, y - 74, C.steelL);
    const belt = P();
    for (let n = 0; n < 7; n++) belt.rr(x + n * 6, 39 + n * n * .26, 4, 12, 1.6);
    R.fill(belt, C.brass);
  } else if (type === 'bow') {
    cut(R, [x, 47, x + 23, 47, x + 27, 66, x + 42, y - 9, x + 21, y, x + 6, 72], a, 3, 4);
    R.line(P().m(x + 7, 55).l(x + 11, 69).l(x + 21, y - 8).m(x + 14, 55).l(x + 18, 68).l(x + 27, y - 11), dark, 2);
    cut(R, [x + 18, y - 5, x + 40, y - 14, x + 44, y - 8, x + 21, y + 1], b, 1, 2);
  } else {
    const stick = type === 'stick', width = stick ? 15 : type === 'wide' ? 34 : 24;
    const end = type === 'small' ? y - 15 : y, dx = stick ? -7 : type === 'tilt' ? 10 : 3;
    cut(R, [x, 43, x + width, 43, x + width + dx, end, x + dx, end], dark);
    box(R, x + dx - 1, end - 6, width + 2, 7, b, 2, 2);
    ribs(R, x + 5, 54, stick ? 2 : 4, (width - 5) / 4, end - 63, C.steelL, dx * .55);
  }
}

function scope(R, x, k, large) {
  const len = large ? 78 : 52;
  box(R, x + 8, 17, len - 16, 11, C.gunD);
  box(R, x, 10, len, 11, C.steelD, 2, 2);
  box(R, x + 2, 7, k === 2 ? 20 : 11, 17, C.gun, 3, 2);
  cut(R, [x + len - 26, 10, x + len - 15, 5, x + len, 5, x + len, 25, x + len - 15, 25, x + len - 26, 20], C.gunD);
  slit(R, x + len - 6, 6, 5, 18, k === 2 ? C.fog : C.teal, 1);
  box(R, x + len * .42, 3, 9, 14, C.gunD, 1);
  glint(R, P().rr(x + 4, 9, 6, 2, 1), .55);
}

// Receiver, fore-end and feed positions are tied to a family. The fourth
// cut, where present, carries the permanently quiet muzzle.
function frame(key, width, x, body, stock, feedType, fore, top, variants = 4) {
  plate('kg_' + key, width, variants, (R, a, b, k, m) => {
    const end = width - (k === 0 ? 16 : 3), joint = x + body, dark = shade(a, -.38);
    const reversed = key === 'yad', compact = width < 210, quiet = k === 3;
    const tube = fore === 'pump' || fore === 'rail', heavy = ['orc', 'wal', 'mam'].includes(key);
    const latch = reversed ? joint - 28 : x + (compact ? 12 : 18);
    const barrel = heavy || tube ? 12 : 9, length = quiet ? (compact ? 48 : 55) : heavy ? 25 : 14;
    const nose = Math.min(joint + (compact ? 28 : fore === 'jacket' ? 75 : 62), end - length - 4);
    shoulder(R, x, stock, a, b, k);
    box(R, joint - 9, 32 - barrel / 2, end - joint + 7, barrel, C.steelD, 2, 3);
    if (tube) box(R, joint - 4, 38, end - joint - length - 2, 10, dark, 2, 2);
    if (!tube || quiet) muzzle(R, end, 32, length, quiet ? 21 : heavy ? 18 : 14, quiet ? dark : C.gunD, quiet);
    else slit(R, end - 9, 20, 6, 7, C.copper, 1);
    handle(R, latch, b, k);
    if (feedType) feed(R, reversed ? x + 2 : latch + (compact ? 30 : 33), feedType, a, b, k);
    if (top === 'carry' || (compact && k === 1)) {
      const loop = P().rp([x + 6, 33, x + 16, 11, x + 54, 11, x + 61, 31], 3);
      loop.rp([x + 15, 26, x + 20, 17, x + 49, 17, x + 53, 26], 2, true);
      R.part(loop, C.gunD, { d: 2 });
    }
    if (top === 'scope' || top === 'long') scope(R, x - (k === 1 ? 7 : 1), k, top === 'long');
    else if (top === 'fin' || k === 2 && top !== 'carry') {
      cut(R, [x + 6, 30, x + 14, 10, x + 29, 10, x + 34, 31], C.gunD);
      slit(R, x + 18, 13, 9, 7, k === 2 ? C.fog : C.teal);
    } else if (top !== 'carry') slit(R, x + 5, 20, 14, 8, C.ink);
    const step = ['kum', 'her', 'cor'].includes(key) ? 11 : 3;
    cut(R, [x, 24 + step, x + step, 24, joint - step, 24, joint + 4, 28, joint + 4, 45, joint - 6, 52, x + 2, 52], a, step, 5);
    slit(R, x + 8, 28, body - 13, 2, C.bone, .48);
    const stampX = reversed ? joint - 22 : x + 14;
    seal(R, m, stampX, 39, 10, a);
    const port = reversed ? x + 12 : x + 29;
    slit(R, port, 34, 20, 7, dark, 1);
    slit(R, port + 2, 35, 11, 3, C.steelL, .84);
    if (top === 'long') {
      R.line(P().m(port + 8, 36).l(port - 2, 46), C.gunD, 4);
      dot(R, port - 2, 47, 4, C.gun, 2);
    } else if (!heavy) catchPin(R, port + 11, 46, 2);
    const start = joint - (fore === 'pump' ? -6 : 2), span = nose - start;
    if (fore === 'pump' || fore === 'wood') {
      cut(R, [start, 33, nose, 33, nose - 4, 49, start + 7, 51, start, 46], b, 3, 4);
      ribs(R, start + 8, 36, 6, (span - 12) / 6, 10, dark, -2);
    } else if (fore === 'jacket' || fore === 'rail') {
      box(R, start, 23, span, 24, b, 3, 4);
      const vents = P();
      for (let i = 0; i < 4; i++) vents.rr(start + 5 + i * (span - 8) / 4, 29, (span - 13) / 4, 6, 2);
      R.fill(vents, dark);
      slit(R, start + 4, 39, span - 8, 3);
    } else {
      cut(R, [start, 26, nose, 28, nose - 3, 43, start + 3, 47], b, 3, 3);
      ribs(R, start + 6, 30, 5, (span - 10) / 5, 11, dark, -1);
    }
    if (!tube && !compact) box(R, nose - 5, 19, 7, 17, C.gunD, 1, 2);
    if (k === 2 && ((m === 'sun' && (key === 'yad' || key === 'kes')) || (key === 'wsp' && m === 'flame'))) {
      box(R, nose - 23, 44, 24, 11, dark);
      slit(R, nose - 5, 45, 6, 9, C.goldL, 1);
    }
    if (heavy && (k === 2 || key === 'wal' || (key === 'orc' && quiet))) {
      R.line(P().m(nose - 11, 43).l(nose + 14, 76).m(nose - 10, 43).l(nose - 20, 76), C.steelD, 4);
      catchPin(R, nose - 11, 43);
    }
  });
}

//                  width, shoulder, receiver, stock, magazine, handguard, sight
frame('wsp', 186, 44, 69, 'wire', 'stick', 'rib', 'low', 3);
frame('trn', 199, 47, 67, 'wire', 'stick', 'wood', 'low');
frame('tob', 174, 27, 81, 'pad', 'tilt', 'jacket', 'low', 3);
frame('mul', 272, 83, 54, 'field', null, 'pump', 'low');
frame('cor', 264, 74, 78, 'field', 'small', 'rail', 'low');

frame('kes', 262, 69, 81, 'solid', 'box', 'rib', 'carry');
frame('kum', 265, 71, 83, 'solid', 'bow', 'wood', 'fin');
frame('yad', 232, 33, 99, 'pad', 'bow', 'jacket', 'carry');
frame('vul', 288, 83, 90, 'field', 'small', 'wood', 'fin', 3);
frame('she', 281, 82, 79, 'field', 'tilt', 'rib', 'scope');
frame('her', 305, 88, 87, 'field', 'small', 'wood', 'scope');
frame('owl', 316, 86, 70, 'field', 'small', 'wood', 'long');
frame('orc', 333, 78, 94, 'club', 'wide', 'jacket', 'long');
frame('wal', 303, 78, 93, 'solid', 'round', 'jacket', 'carry', 3);
frame('mam', 303, 72, 106, 'club', 'belt', 'wood', 'fin');

// Loose rounds in a holder, or a labelled carton with one sample outside.
function round(R, x, y, h, r, tip, flat) {
  const shoulder = y + h * .37, foot = y + h;
  if (flat) {
    box(R, x - r, y, 2 * r, h, tip, 2, 3);
    slit(R, x - r, y + h - 14, r * 2, 11, C.brass, 1);
    ribs(R, x - r + 4, y + 6, 3, (r - 2) / 2, h - 24, C.bone, 0, .48);
  } else {
    cut(R, [x - r, foot, x - r, shoulder + 5, x - r * .66, shoulder, x - r * .66, y + h * .2,
      x - 1.5, y, x + 1.5, y, x + r * .66, y + h * .2, x + r * .66, shoulder,
      x + r, shoulder + 5, x + r, foot], C.brass, 2, 3);
    R.fill(P().rp([x - r * .66, y + h * .26, x - 1.5, y, x + 1.5, y, x + r * .66, y + h * .26], 1), tip);
    glint(R, P().rr(x - r * .69, shoulder + 7, r * .38, h * .6 - 12, 1), .52);
  }
  slit(R, x - r, foot - 6, r * 2, 3, C.leather);
  slit(R, x - r - 1, foot - 3, r * 2 + 2, 4, C.brass, 1);
}

plate('kg_clip', 99, 4, (R, a, b, k, m) => {
  const n = k === 1 ? 4 : k === 2 ? 2 : 3;
  const step = 81 / n, h = [73, 59, 88, 66][k];
  for (let i = 0; i < n; i++) {
    const tip = i % 2 ? shade(a, .08) : a;
    round(R, 9 + (i + .5) * step, 92 - h - (i % 2 ? 3 : 0), h, step * .42, tip, k === 3);
  }
  box(R, 4, 63, 91, 20, b, 3);
  ribs(R, 10, 66, 10, 8, 13, shade(b, -.42), -2);
  dot(R, 49, 73, 16, a, 2);
  mark(R, m, 49, 73, 12, C.bone);
});

plate('kg_case', 105, 4, (R, a, b, k, m) => {
  const top = k === 1 ? 40 : k === 3 ? 10 : 25;
  cut(R, [6, top, 20, top - 7, 80, top - 7, 91, top, 91, 81, 77, 90, 6, 90], a, 3, 6);
  slit(R, 7, top - 1, 70, 4, b, 1);
  slit(R, 6, top + 12, 74, 17, b, .93);
  slit(R, 74, top, 16, 79 - top, shade(a, -.46), .85);
  seal(R, m, 38, top + 20, 17, a);
  if (k !== 1) {
    ribs(R, 14, 74, 9, 5, 9);
    slit(R, 14, 67, 30 + k * 5, 3, b);
  }
  round(R, 85, 15 - k * 3, 79 + k * 3, 12, b, false);
});

for (const key of ['kg_clip', 'kg_case']) {
  const { draw } = D[key];
  D[key].draw = (R, W, H, o) => { draw(R, W, H, o); calibre(R, o); };
}

// A squared box, a curved double row, and a reel with a visible hub.
plate('kg_tin', 67, 4, (R, a, b, k, m) => {
  const top = k === 0 ? 20 : 8;
  box(R, 15, top - 5, 32, 11, C.brass, 4, 2);
  cut(R, [8, top, 43, top, 52, top + 11, 56, 90, 12, 90], a, 3, 5);
  slit(R, 13, top + 9, 32, 6, C.gunD);
  if (k % 2) {
    for (let i = 0; i < 4; i++) slit(R, 20 + i * 7, top + 20, 4, 48, shade(a, -.4));
  } else {
    ribs(R, 18, top + 18, 6, 5, 35, shade(a, -.45), 2);
  }
  box(R, 13, k === 2 ? 53 : 36, 41, 22, b, 2, 2);
  seal(R, m, 33, k === 2 ? 64 : 47, 12, b);
  box(R, 8, 84, k === 3 ? 57 : 52, 11, shade(a, -.32));
  if (k === 3) slit(R, 18, 88, 34, 4, b);
});

plate('kg_bow', 80, 4, (R, a, b, k, m) => {
  const elbow = 45 + k * 5;
  box(R, 8, 4, 33, 12, C.brass, 4);
  cut(R, [4, 10, 44, 10, 48, elbow - 10, 73, 70, 39, 94, 11, elbow + 9], a, 5, 5);
  const grooves = P();
  for (const x of [0, 9, 18]) grooves.m(14 + x, 25).l(19 + x, elbow + 1 - x * .45).l(40 + x, 82 - x * .55);
  R.line(grooves, shade(a, -.45), 3);
  cut(R, [35, 88, 70, 64, 77, 74, 42, 97], b, 2, 2);
  slit(R, 5, 15, 38, 6, b, .96);
  if (k % 2) slit(R, 37, 25, 6, 17, C.steelL);
  seal(R, m, k < 2 ? 29 : 35, k < 2 ? 39 : 60, 13, b);
});

plate('kg_coil', 106, 4, (R, a, b, k, m) => {
  const x = k === 3 ? 14 : 34;
  box(R, x, 4, 37, 25, C.gun, 3);
  slit(R, x + 2, 6, 31, 6, C.brass);
  if (k === 0 || k === 3) {
    box(R, 5, 23, 96, 70, a, 6, 5);
    ribs(R, 12, 33, 8, 11, 48, shade(a, -.48), 0);
  } else dot(R, 53, 56, 41, a, 5);
  dot(R, 53, 56, 32, shade(a, -.3), 3);
  dot(R, 53, 56, 26, b, 4);
  for (const u of [-1, 1]) catchPin(R, 53 + 29 * u, 56);
  seal(R, m, 53, 56, 17, b);
  if (k === 2) slit(R, 43, 17, 20, 5, b);
});

// Spare barrels always face the same way as the assembled gun.
plate('kg_flute', 225, 4, (R, a, b, k, m) => {
  const end = k === 0 ? 190 : 220, collar = k === 2 ? 91 : 64;
  box(R, 11, 32, end - 17, 30, shade(a, -.28), 4, 6);
  cut(R, [7, 21, 51, 21, collar, 32, collar, 60, 41, 63, 33, 82, 10, 82], a, 4, 6);
  slit(R, 10, 26, 29, 5, C.bone, .55);
  seal(R, m, 31, 46, 15, b);
  catchPin(R, 21, 71, 4);
  for (const y of [38, 45, 52]) slit(R, collar + 9, y, end - collar - 44, 4);
  box(R, collar, 26, 9, 42, b, 2);
  muzzle(R, end, 47, 32, k === 3 ? 44 : 38, b, false);
  if (k === 1 || k === 3) cut(R, [end - 37, 32, end - 23, 10, end - 16, 10, end - 16, 32], shade(a, -.38));
});

plate('kg_sleeve', 207, 4, (R, a, b, k, m) => {
  const end = k === 1 ? 176 : 202;
  box(R, 6, 34, end - 6, 32, C.steelD, 5, 6);
  box(R, 7, 28, 27, 45, b, 3);
  slit(R, 12, 34, 8, 33);
  cut(R, [33, 22, 82 + 13 * k, 22, 104 + 13 * k, 36, 104 + 13 * k, 65, 80 + 13 * k, 78, 33, 78], a, 6, 5);
  box(R, 37, 20, 11, 60, shade(a, -.3), 2);
  seal(R, m, 69, 50, 18, b);
  if (k > 0) ribs(R, 91, 33, k * 2, 7, 34, C.ink, -4);
  slit(R, 109 + 13 * k, 39, end - 139 - 13 * k, 6, C.bone, .5);
  box(R, end - 24, 30, 19, 40, b, 3);
  if (k === 2 || k === 3) box(R, end - 46, 25, 9, 50, a);
});
