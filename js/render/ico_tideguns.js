// 潮の記憶 — the field arms. Family determines the frame, the receiver and magazine move together.
// An enamel stamp in the furniture identifies the handling of a gun even when its legend is hidden.
import { D, P, C, OUTLINE, guard, shade, mark, tintOr } from './iconkit.js';

const band = (R, x, y, w, h, c, r = 1.5) => R.part(P().rr(x, y, w, h, r), c, { d: h * 0.24 });
const dye = { bird: '#98cfbc', wave: '#8bb9ca', fish: '#e5c48b', crane: '#e7e1d4', crab: '#e69762', flame: '#e77857', drop: '#93b2c8' };
const brass = '#ddbd77';
function vents(R, x, y, n, step, h, tilt = 2, ink = OUTLINE) {
  const g = P();
  for (let i = 0; i < n; i++, x += step) g.poly([x, y, x + step * .5, y, x + step * .5 - tilt, y + h, x - tilt, y + h]);
  R.fill(g, ink, { a: .76 });
}
function stamp(R, o, x, y, r) {
  R.fill(P().circ(x, y, r), OUTLINE, { a: .72 });
  mark(R, o.mark || 'wave', x, y, r * .84, dye[o.mark] || C.bone);
}

// Handguns. The deeply set cylinder and short rounded grip identify a revolver.
function pistol(family, count) {
  const wheel = family === 'rvl', slim = family === 'gul', short = family === 'kwz';
  D['tg_' + family] = { w: short ? 158 : 185, h: 100, v: count, draw(R, W, H, o) {
    const k = o.v, grip = tintOr(o.tint, C.wood), steel = tintOr(o.tint2, C.steelD);
    const slide = (short ? 99 : slim ? 149 : 118) + k * (wheel ? 12 : 7);
    const y = (short ? 17 : 10) + (k % 3) * 2, x = 18, ring = x + 54;
    const low = k === 0 ? 88 : 95;
    const brake = k % 3 === 1, muffler = o.mark === 'drop';
    guard(R, 48, 39, 93, 71, C.gunD, 5);
    R.line(P().m(69, 45).q(79, 59, 72, 61), brass, 1.5);
    R.part(P().rp([x, 28, 100, 28, 94, 51, 61, 52, 48, low, 6, low, 22, 49, 10, 44], 4), steel, { d: 5 });
    R.part(P().rp([23, 47, 57, 49, 44, low - 5, 11, low - 5], wheel ? 9 : 4), grip, { d: 4 });
    stamp(R, o, 33, 66, 12);
    if (!wheel) band(R, 6, low - 5, 44, k > 2 ? 9 : 5, C.gunD);
    const end = Math.min(W - 8, slide + (wheel ? 6 : 2));
    band(R, 22, y + 5, end - 20, slim ? 14 : 19, C.gunD);
    if (wheel) {
      band(R, 51, y + 3, 44, 36, grip, 5);
      vents(R, 55, y + 12, 3, 12, 14, 0);
      R.fill(P().circ(ring, y + 30, 2.2), C.steelL);
      band(R, 15, y - 2, 19, 23, steel, 4);
    } else {
      const top = slim ? 21 : 28;
      R.part(P().rp([14, y + 4, 20, y, end - 4, y, end, y + 6, end, y + top, 14, y + top], 2), steel, { d: 6 });
      vents(R, 22, y + 4, 4 + k % 2, 6, top - 9, 4);
      R.fill(P().rr(64, y + 3, 23, 8, 1), C.gunD);
      if (brake) vents(R, end - 20, y + 3, 3, 6, 14);
    }
    if (muffler) band(R, end - 4, y + 3, W - end + 2, 21, C.gunD, 4);
    if (slim || k > 2) band(R, 23, y - 8, 23, 8, C.gunD);
    R.fill(P().rr(end - 12, y - 3, 9, wheel ? 9 : 5, 1), dye[o.mark] || brass);
  }};
}
pistol('hnd', 6);
pistol('kwz', 4);
pistol('rvl', 5);
pistol('gul', 5);

// A row describes a range of frames, from a wire-stock harbour carbine to a belt-fed gun.
// [members, width, back of receiver, receiver width, style].
const frames = {
  wsp: [7, 188, 47, 76, 'wire'], trn: [5, 195, 37, 81, 'quiet'], tob: [6, 188, 33, 90, 'flat'],
  mul: [7, 326, 99, 68, 'pump'], cor: [7, 336, 94, 84, 'sport'],
  kes: [7, 338, 96, 92, 'slide'], kum: [7, 346, 89, 104, 'curve'], vul: [6, 359, 94, 105, 'heavy'],
  yad: [6, 286, 33, 124, 'rear'],
  she: [6, 390, 98, 111, 'scope'], her: [6, 395, 111, 106, 'scope'],
  owl: [7, 423, 118, 99, 'bolt'], orc: [5, 439, 112, 130, 'brake'],
  wal: [5, 382, 91, 125, 'belt'], mam: [5, 406, 111, 125, 'box'],
};
for (const [family, [v, w, start, width, kind]] of Object.entries(frames)) {
  D['tg_' + family] = { w, h: 100, v, draw(R, W, H, o) {
    const k = o.v, a = tintOr(o.tint, C.khaki), b = tintOr(o.tint2, C.steelD), stripe = dye[o.mark] || C.bone;
    const rear = kind === 'rear', pump = kind === 'pump', belt = kind === 'belt' || kind === 'box';
    const small = W < 200, bolt = kind === 'bolt' || kind === 'brake', quiet = o.mark === 'drop';
    const scoped = bolt || kind === 'scope' || k >= 4 && !small && !belt;
    const x = start + (k % 3 - 1) * (small ? 4 : 8), y = scoped ? 32 : 20;
    const end = x + width, mz = W - (quiet ? W * .19 : kind === 'brake' ? 48 : k % 2 ? 24 : 12);
    const gx = x + (rear ? 78 : small ? 8 : 16), gy = y + 26;
    const dense = kind === 'heavy' || kind === 'sport' || pump || bolt && k % 2 === 0;
    // Rear end: old walnut, open strut, cheek piece or curved wire.
    if (small && kind !== 'flat') {
      R.tube(P().m(5, y + 42).l(5, y + 11).l(x + 6, y + 11).m(5, y + 39).l(x, y + 15), b, 6);
    } else {
      const h = dense || belt ? 46 : 36;
      const stock = P().rp([4, y + 3, x * .66, y + 3, x + 15, y + 10, x + 4, y + 25, 15, y + h, 4, y + h], 4);
      if (!dense && !rear && x > 55) stock.rp([18, y + 13, x - 22, y + 14, 18, y + h - 10], 3, true);
      R.part(stock, a, { d: 6 });
      band(R, 2, y + 1, 9, h + 2, C.rubber);
      if (x > 61 && k % 2) band(R, 16, y - 3, x * .55, 9, b);
      if (x > 60) vents(R, 16, y + 4, 2, 9, 25, 4, stripe);
    }
    band(R, end - 4, y + 8, W - end, belt || bolt ? 12 : 10, C.gunD);
    if (!pump) {
      band(R, mz, y + (quiet ? 1 : 4), W - mz - 1, quiet ? 24 : 18, quiet ? a : b, 3);
      if (!quiet && W - mz > 16) vents(R, mz + 5, y + 8, kind === 'brake' ? 5 : 2, 7, 10);
    } else band(R, end - 9, y + 25, W - end - 25 - (k % 3) * 22, 9, b);
    guard(R, gx + 11, gy - 3, gx + 43, gy + 15, C.gunD, 4);
    R.fill(P().rp([gx + 22, gy, gx + 28, gy, gx + 25, gy + 11, gx + 21, gy + 9], 1), brass);
    R.part(P().rp([gx, gy - 7, gx + 20, gy - 7, gx + 19, gy + 7, gx + 7, gy + 35, gx - 16, gy + 35], 3), a, { d: 4 });
    const mag = rear ? x + 15 : end - (small ? 23 : 36);
    if (belt) {
      const wide = kind === 'box' ? 65 : 56;
      band(R, mag - 24, gy - 3, wide, k % 2 ? 43 : 51, a, 5);
      vents(R, mag - 16, gy + 2, 5, 9, 32, 0, shade(a, -.45));
      vents(R, mag - 19, gy - 5, 6, 8, 17, 0, brass);
    } else if (pump) {
      if (k > 1) vents(R, x + 15, y + 12, 4, 12, 18, 0, C.copper);
    } else if (k >= 5 && !bolt && kind !== 'scope' && !rear) {
      R.part(P().circ(mag + 13, 74, 23), b);
      R.line(P().circ(mag + 13, 74, 15), C.gunD, 1.5);
    } else {
      const mw = small ? 16 : bolt ? 34 : 27;
      const dx = rear ? -9 : kind === 'curve' ? 19 : small ? k % 2 ? -8 : 6 : 8;
      const base = bolt ? 78 : scoped ? 85 : (k < 2 ? 80 : 95);
      R.part(P().rp([mag, gy - 6, mag + mw, gy - 6, mag + mw + dx * .25, gy + 15, mag + mw + dx, base - 4, mag + dx, base, mag + dx * .25, gy + 15], 2), shade(b, -.18), { d: 4 });
      R.fill(P().poly([mag + dx, base - 8, mag + dx + mw - 2, base - 12, mag + dx + mw, base - 5, mag + dx, base]), stripe);
    }
    R.part(P().rp([x, y, end, y, end + 7, y + 23, end - 4, gy + 4, x + 9, gy + 3, x, gy - 3], 3), rear ? a : b, { d: 5 });
    const fw = (mz - end) * (small ? .84 : .46 + (k % 3) * .12), fy = pump ? y + 18 : y + 2;
    if (fw >= 10) {
      band(R, end, fy, fw, pump ? 19 : 24, a, 4);
      vents(R, end + 6, fy + 5, Math.floor((fw - 9) / 9), 9, pump ? 10 : 7, k % 2 ? 3 : 0);
      R.fill(P().rect(end + fw - 10, fy + 1, 5, pump ? 17 : 22), stripe, { a: .8 });
    }
    stamp(R, o, x + 16, y + 13, 10);
    R.fill(P().rr(x + 34, y + 5, width * .41, 8, 3), OUTLINE);
    R.fill(P().rr(x + 38, y + 6, 11 + k, 4, 1), C.steelL);
    if (scoped) {
      band(R, x + 19, y - 14, 57, 14, b);
      band(R, x - 23, 9, 131, 12, C.gunD);
      band(R, x - 25, 5, 26, 20, a);
      band(R, x + 83, 3, 30, 24, C.gunD);
      R.fill(P().rr(x + 108, 6, 6, 18, 2), stripe);
    } else if (k > 1 || belt) {
      band(R, x + 12, y - 12, 29, 12, C.gunD);
      R.fill(P().rr(x + 33, y - 12, 6, 9, 2), stripe);
    } else R.fill(P().rect(x + 6, y - 6, 9, 7), b);
    if (belt || kind === 'brake') R.tube(P().m(end + 39, y + 23).l(end + 18, 95).m(end + 42, y + 23).l(end + 64, 94), C.steelD, 6);
  }};
}

// Open tins and paper sleeves. The small badge is the same calibre as in the older catalogue.
const cal = { 22: '5.6', '9mm': '9', 45: '11.4', 357: '9.1', 57: '5.7', 545: '5.45', 556: '5.56', '762s': '7.62S', 68: '6.8', 762: '7.62', 86: '8.6', 127: '12.7', '12g': '12', '20g': '20' };
for (const kind of ['pistol', 'rifle', 'big', 'shell']) {
  const large = kind === 'big', shell = kind === 'shell', short = kind === 'pistol';
  D['tg_am_' + kind] = { w: 100, h: 100, v: 4, draw(R, W, H, o) {
    const c = tintOr(o.tint, C.brass), stripe = tintOr(o.tint2, C.bone), k = o.v;
    const y = short ? 29 : shell ? 15 : large ? 5 : 10;
    const w = large || shell ? 24 : 19, left = 53 - w;
    band(R, 13, 42 - 4 * k, 78, 42, k % 2 ? C.leather : C.gunD, 6);
    for (let j = 0; j < 2; j++) {
      const x = left + (w + 5) * j - 3, top = y + (j === 1 ? k % 2 * 7 : 0);
      if (shell) {
        band(R, x, top, w, 65, stripe, 3);
        R.fill(P().ell(x + w / 2, top, w / 2, 3), C.bone);
        R.fill(P().rect(x, top + 7, w, 5), C.rubber);
      } else {
        const neck = top + (short ? 15 : 30), r = short ? w * .46 : w * .32, mid = x + w / 2;
        R.part(P().m(mid - r, neck + 4).q(mid - r, top, mid, top).q(mid + r, top, mid + r, neck + 4).z(), k > 1 ? C.steelL : C.copper);
        R.part(P().rp([mid - r, neck, mid + r, neck, x + w, neck + 9, x + w, 78, x, 78, x, neck + 9], 2), c);
        R.fill(P().rect(mid - r, neck, r * 2, 6), stripe);
      }
    }
    const a = 57 - 3 * k;
    R.part(P().rp([8, a, 92, a, 92, 93, 8, 93], 4), shade(c, -.37));
    R.fill(P().rect(10, a + 2, 80, 6), stripe);
    vents(R, 72 - k * 10, a + 12, k + 1, 10, 14, 5, stripe);
    R.text(cal[o.caliber] || '', 0, R.H, Math.min(12, Math.max(7.5, R.lod * .21)));
  }};
}
