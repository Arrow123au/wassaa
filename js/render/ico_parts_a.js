// FOGLINE — item icons of js/data/cat/parts_a.js: muzzle devices, sights, magazines, lights and lasers.
// Round things are seen a little from the front: the muzzle (or lens) end on the right shows its face as a narrow ellipse,
// the far end bulges to the left. seg() is that silhouette, round() paints it with the light of a lying cylinder.
import { D, P, C, OUTLINE, TAU, shade, tintOr, screw, glint, mark, rail, stippleTex, ribsTex } from './iconkit.js';

const K = 0.3, HP = Math.PI / 2;
const HOLE = '#10191a', WARM = '#ffe6a8';

/** Light of a lying cylinder: bright band above the middle, dark belly. */
function cylTex(ctx, R, p, sh) {
  const g = ctx.createLinearGradient(0, sh.y0, 0, sh.y1);
  g.addColorStop(0, p.b); g.addColorStop(0.2, p.hi); g.addColorStop(0.42, p.b); g.addColorStop(0.72, p.lo); g.addColorStop(1, p.lo);
  ctx.globalAlpha = 0.85; ctx.fillStyle = g; ctx.fillRect(sh.x0 - 1, sh.y0 - 1, sh.x1 - sh.x0 + 2, sh.y1 - sh.y0 + 2);
}
const CYL = { d: 0, hw: 0.8, hl: 0.5, tex: cylTex };
/** Cylinder or cone from x0 (radius r0) to x1 (radius r1). */
const seg = (x0, x1, cy, r0, r1 = r0, k = K) => P().m(x0, cy - r0).l(x1, cy - r1).e(x1, cy, r1 * k, r1, -HP, HP).l(x0, cy + r0).e(x0, cy, r0 * k, r0, HP, HP * 3).z();
const round = (R, x0, x1, cy, r0, r1, col, o) => R.part(seg(x0, x1, cy, r0, r1), col, o ? { ...CYL, ...o } : CYL);
/** Ring around a cylinder (both edges bulge to the left). */
const band = (x0, x1, cy, r, k = K) => P().m(x0, cy - r).l(x1, cy - r).e(x1, cy, r * k, r, -HP, -HP * 3, true).l(x0, cy + r).e(x0, cy, r * k, r, HP, HP * 3).z();
/** Front face with the bore. */
function face(R, x, cy, r, col, bore) {
  R.part(P().ell(x, cy, r * K, r), shade(col, 0.12), { d: r * 0.18, hw: 0.8, hl: 0.6 });
  R.fill(P().ell(x + r * 0.02, cy, bore * K * 1.15, bore), HOLE);
}
function arcs(R, xs, cy, r, w = 1, a = 0.6) {
  const s = P();
  for (const x of xs) s.m(x, cy + r).e(x, cy, r * K, r, HP, HP * 3);
  R.line(s, OUTLINE, w, { a, cap: 'butt' });
}
/** Knurled collar. */
function knurl(R, x0, x1, cy, r, col) {
  round(R, x0, x1, cy, r, r, col);
  const s = P();
  for (const t of [-0.72, -0.4, -0.05, 0.3, 0.62]) s.m(x0 - r * K * Math.sqrt(1 - t * t) + 1, cy + r * t).l(x1 - 1, cy + r * t);
  R.line(s, OUTLINE, 0.8, { a: 0.5 });
}
/** Thread stub at the barrel end. */
function thread(R, x0, x1, cy, r, col = C.steelD) {
  round(R, x0, x1, cy, r, r, col);
  const xs = []; for (let x = x0 + 3; x < x1; x += 4) xs.push(x);
  arcs(R, xs, cy, r, 0.8, 0.55);
}
/** Holes cut into a wall: dark with a lit lower edge. */
const cut = (R, sh, col = HOLE) => R.part(sh, col, { d: 0, hw: 0.8, hl: 0.45, inset: true, line: false, out: false, grad: false });
/** Glass seen from the front right. col = glass, r = radius. */
function lens(R, x, cy, r, ring, col = '#2f6a6c', k = 0.36) {
  R.part(P().ell(x, cy, r * k, r), ring, { d: r * 0.12, hw: 0.9, hl: 0.7 });
  const g = R.part(P().ell(x + 0.4, cy, (r - 3.4) * k, r - 3.4), col, { d: r * 0.35, hl: 0.35, hw: 0.7, inset: true, line: false });
  R.fill(P().ell(x - r * 0.1, cy - r * 0.32, r * 0.13, r * 0.34, false, 0.18), '#e9fff8', { a: 0.6, clip: g });
}
/** Lit dot with a halo. */
function dot(R, x, y, r, col) { R.fill(P().circ(x, y, r * 2.1), col, { a: 0.3 }); R.fill(P().circ(x, y, r), col); R.fill(P().circ(x - r * 0.25, y - r * 0.3, r * 0.4), '#fff1e0', { a: 0.8 }); }

// ----- silencers -------------------------------------------------------------------------------
// v: 0 classic · 1 stepped · 2 cooling fins · 3 square · 4 wrapped · 5 made from a can · 6 perforated sleeve · 7 tapered with
// a lock lever · 8 hexagonal · 9 slab for shotguns
D.pa_sil = { w: 200, h: 100, v: 10, minW: 150, maxW: 335, draw(R, W, H, o) {
  const v = o.v, cy = 50, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.steelD), x1 = W - 14;
  const mk = (x, r = 13, c = shade(col, 0.55)) => mark(R, o.mark, x, cy + 1, r, c, { a: 0.85 });
  if (v === 0) {
    knurl(R, 12, 36, cy, 24, t2);
    const b = round(R, 34, x1, cy, 32, 32, col);
    R.fill(band(x1 - 26, x1 - 17, cy, 32), t2, { a: 0.9, clip: b }); arcs(R, [x1 - 26, x1 - 17, 46], cy, 32);
    mk((40 + x1 - 26) / 2); face(R, x1, cy, 32, col, 10);
  } else if (v === 1) {
    knurl(R, 10, 24, cy, 20, t2);
    const m = 24 + (W - 38) * 0.42;
    round(R, 22, m, cy, 38, 38, col); arcs(R, [32, m - 9], cy, 38);
    R.part(P().ell(m, cy, 38 * K, 38), shade(col, 0.08), { d: 6 });
    round(R, m, x1, cy, 25, 25, shade(col, 0.1)); arcs(R, [x1 - 16, x1 - 11], cy, 25);
    mk((22 + m) / 2 - 4, 14); face(R, x1, cy, 25, col, 9);
  } else if (v === 2) {
    knurl(R, 10, 26, cy, 20, t2);
    round(R, 24, x1, cy, 22, 22, shade(col, -0.25));
    const n = Math.round((W - 70) / 19), st = (x1 - 46) / n;
    for (let i = 0; i < n; i++) { round(R, 30 + i * st, 30 + i * st + st * 0.42, cy, 34, 34, i === n - 1 ? t2 : col); }
    round(R, x1 - 14, x1, cy, 27, 27, col); face(R, x1, cy, 27, col, 10);
  } else if (v === 3 || v === 9) {
    const h = v === 9 ? 76 : 62, y = v === 9 ? 13 : 19;
    thread(R, 10, 30, v === 9 ? 38 : cy, 15);
    const b = R.part(P().rp([28, y, x1, y, x1, y + h, 28, y + h], [6, 2, 2, 6]), col, { d: 9, hw: 1.2 });
    R.fill(P().rect(28, y, x1 - 28, h * 0.2), shade(col, 0.3), { a: 0.5, clip: b });
    if (v === 3) { const s = P(); for (let x = 48; x < x1 - 26; x += 21) s.poly([x, y + 22, x + 7, y + 22, x + 17, y + h - 10, x + 10, y + h - 10]); cut(R, s, shade(col, -0.5)); }
    else { R.line(P().m(30, y + 47).l(x1, y + 47), OUTLINE, 1.4, { a: 0.65 }); const s = P(); for (let x = 44; x < x1 - 16; x += 24) s.circ(x, y + 60, 4); cut(R, s); mk((28 + x1) / 2, 13); }
    R.fill(P().rect(x1 - 15, y, 6, h), t2, { clip: b });
    R.part(P().rp([x1, y, x1 + 11, y + 5, x1 + 11, y + h - 5, x1, y + h], 1.5), shade(col, 0.14), { d: 3 });
    R.fill(P().ell(x1 + 5.5, v === 9 ? 38 : cy, 3.6, v === 9 ? 14 : 10), HOLE);
  } else if (v === 4) {
    knurl(R, 10, 28, cy, 21, C.steelD);
    round(R, 24, x1, cy, 24, 24, C.gun);
    const b = round(R, 32, x1 - 20, cy, 33, 33, col, { hl: 0.3 }), s = P(), s2 = P();
    for (let x = 22; x < x1 + 10; x += 17) { s.m(x + 16, cy - 34).q(x - 2, cy, x + 4, cy + 34); s2.m(x + 19, cy - 34).q(x + 1, cy, x + 7, cy + 34); }
    R.line(s, OUTLINE, 1.2, { a: 0.6, clip: b }); R.line(s2, shade(col, 0.4), 0.9, { a: 0.5, clip: b });
    R.part(band(52, 61, cy, 34.5), t2, { d: 3 }); R.part(band(x1 - 45, x1 - 36, cy, 34.5), t2, { d: 3 });
    R.part(P().rp([50, 84, 60, 84, 64, 97, 53, 95], 1.5), t2, { d: 2 });
    face(R, x1, cy, 24, C.gun, 9);
  } else if (v === 5) {
    thread(R, 12, 52, cy, 12, C.steel);
    R.part(P().rp([44, 38, 58, 38, 58, 62, 44, 62], 2), C.steelD, { d: 4 });
    const b = round(R, 58, x1 - 12, cy, 40, 40, col);
    round(R, 56, 66, cy, 37, 41, C.steel); arcs(R, [x1 - 20], cy, 40, 1.2);
    R.fill(band(84, x1 - 32, cy, 40), t2, { clip: b, a: 0.92 }); arcs(R, [84, x1 - 32], cy, 40, 0.8, 0.5);
    mk((78 + x1 - 32) / 2, 17, C.bone);
    R.part(P().ell(x1 - 12, cy, 12, 40), C.steel, { d: 5 }); R.part(P().ell(x1 - 12, cy, 8.4, 30), shade(C.steel, -0.2), { d: 3, inset: true });
    R.fill(P().ell(x1 - 12, cy, 3.6, 10), HOLE);
  } else if (v === 6) {
    knurl(R, 10, 30, cy, 22, C.steelD);
    const b = round(R, 28, x1, cy, 33, 33, col), s = P(), n = Math.max(4, Math.round((W - 70) / 22)), st = (x1 - 58) / n;
    for (let i = 0; i < n; i++) { s.ell(42 + i * st, cy - 17, 5, 5.5).ell(42 + (i + 0.5) * st, cy + 1, 6, 6.6).ell(42 + i * st, cy + 19, 5, 5.5); }
    cut(R, s, t2); R.fill(band(x1 - 9, x1, cy, 33), shade(col, -0.35), { clip: b }); face(R, x1, cy, 33, col, 11);
  } else if (v === 7) {
    knurl(R, 10, 30, cy, 24, t2);
    R.part(P().rp([18, 24, 26, 10, 50, 8, 50, 15, 34, 26], 2), C.steel, { d: 3 });
    round(R, 28, 50, cy, 36, 36, shade(col, -0.12));
    round(R, 48, x1, cy, 36, 21, col); const L = x1 - 48;
    for (const t of [0.2, 0.3, 0.72, 0.8]) arcs(R, [48 + L * t], cy, 36 - 15 * t, 1.1);
    mk(48 + L * 0.5, 11); face(R, x1, cy, 21, col, 9);
  } else {
    thread(R, 10, 30, cy, 16);
    R.part(P().poly([28, 17, x1, 17, x1 + 8, 33, x1 + 8, 67, x1, 83, 28, 83, 20, 67, 20, 33]), col, { d: 0 });
    R.fill(P().poly([28, 17, x1, 17, x1 + 8, 34, 20, 34]), shade(col, 0.32), { a: 0.9 });
    R.fill(P().poly([20, 65, x1 + 8, 65, x1, 83, 28, 83]), shade(col, -0.45), { a: 0.9 });
    R.line(P().m(20, 34).l(x1, 34).m(20, 65).l(x1, 65), OUTLINE, 0.8, { a: 0.5 });
    const s = P(); for (let x = 46; x < x1 - 30; x += 24) s.rr(x, 44, 15, 11, 5); cut(R, s, t2);
    R.part(P().poly([x1 - 5, 17, x1 + 6, 17, x1 + 12, 34, x1 + 12, 66, x1 + 6, 83, x1 - 5, 83, x1 - 10, 66, x1 - 10, 34]), shade(col, 0.14), { d: 4 });
    R.fill(P().ell(x1 + 1, cy, 4, 11), HOLE);
  }
} };

// ----- brakes, compensators, flash hiders, chokes (one cell) -----------------------------------
// v: 0 slab with three chambers · 1 round, drilled · 2 swept fins · 3 one open chamber · 4 double drum · 5 twin baffles
D.pa_brake = { w: 100, h: 84, v: 6, draw(R, W, H, o) {
  const v = o.v, cy = 42, col = tintOr(o.tint, C.steelD), t2 = tintOr(o.tint2, C.steel);
  if (v === 0) {
    thread(R, 8, 22, cy, 15, t2);
    R.part(P().rp([20, 12, 82, 12, 92, 18, 92, 66, 82, 72, 20, 72], [6, 2, 2, 2, 2, 6]), col, { d: 6, hw: 1.2 });
    const s = P(); for (const x of [30, 47, 64]) s.rp([x, 24, x + 10, 24, x + 7, 60, x - 3, 60], 3); cut(R, s);
    R.line(P().m(82, 13).l(82, 71), OUTLINE, 0.9, { a: 0.5 }); R.fill(P().ell(87, cy, 3, 9), HOLE);
  } else if (v === 1) {
    knurl(R, 9, 24, cy, 20, t2); round(R, 22, 84, cy, 29, 29, col);
    const s = P(); for (const [x, y] of [[32, -16], [48, -16], [64, -16], [24, 1], [40, 1], [56, 1], [72, 1], [32, 18], [48, 18], [64, 18]]) s.ell(x, cy + y, 4.8, 5.6);
    cut(R, s); face(R, 84, cy, 29, col, 9);
  } else if (v === 2) {
    thread(R, 6, 24, cy, 12, t2); round(R, 22, 90, cy, 13, 13, shade(col, -0.2));
    for (const x of [30, 50, 70]) R.part(P().rp([x + 14, cy - 11, x + 14, cy + 11, x - 4, 80, x - 12, 80, x, cy, x - 12, 4, x - 4, 4], 1.5), col, { d: 4 });
    face(R, 91, cy, 13, col, 6);
  } else if (v === 3) {
    knurl(R, 6, 24, cy, 22, t2);
    R.part(P().rp([22, 12, 90, 12, 90, 72, 22, 72], [7, 4, 4, 7]).rp([42, 25, 72, 25, 66, 59, 42, 59], 3, true), col, { d: 6, hw: 1.2 });
    R.fill(P().rect(43, 38, 26, 8), t2, { a: 0.55 });
    R.fill(P().rr(84, 32, 4, 20, 2), HOLE); screw(R, 32, 20, 3.4); screw(R, 32, 64, 3.4);
  } else if (v === 4) {
    thread(R, 5, 26, cy, 13, t2);
    for (const x of [24, 58]) { round(R, x, x + 20, cy, 36, 36, col); cut(R, P().rr(x + 2, cy - 18, 11, 36, 5)); R.part(P().ell(x + 20, cy, 10.8, 36), shade(col, 0.1), { d: 5 }); if (x < 50) round(R, x + 20, 60, cy, 15, 15, t2); }
    R.fill(P().ell(78, cy, 3.6, 11), HOLE);
  } else {
    knurl(R, 6, 22, cy, 18, t2); round(R, 20, 92, cy, 15, 15, shade(col, -0.25));
    for (const x of [30, 52, 74]) round(R, x, x + 7, cy, 33, 33, col);
    const s = P().ell(81, cy, 4, 13); R.fill(s, HOLE); R.line(P().m(26, cy - 26).l(80, cy - 26).m(26, cy + 26).l(80, cy + 26), shade(col, 0.2), 1.6);
  }
} };
// for heavy rifles, two cells: v 0 ladder · 1 anvil blocks · 2 gills
D.pa_brakex = { w: 200, h: 100, v: 3, draw(R, W, H, o) {
  const v = o.v, cy = 50, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.steel);
  knurl(R, 12, 40, cy, 24, t2);
  if (v === 0) {
    const s = P().rp([38, 14, 172, 14, 186, 22, 186, 78, 172, 86, 38, 86], [8, 2, 3, 3, 2, 8]);
    for (const x of [58, 86, 114, 142]) s.rp([x + 6, 27, x + 20, 27, x + 12, 73, x - 2, 73], 3, true);
    R.part(s, col, { d: 8, hw: 1.3 }); R.fill(P().rect(56, 43, 100, 14), shade(col, -0.4), { a: 0.85 }); R.fill(P().ell(180, cy, 4, 12), HOLE);
  } else if (v === 1) {
    round(R, 38, 186, cy, 17, 17, shade(col, -0.2));
    for (const x of [48, 96, 144]) { R.part(P().rp([x, 6, x + 26, 12, x + 36, 38, x + 36, 62, x + 26, 88, x, 94, x + 9, 50], 3), col, { d: 7, hw: 1.2 }); cut(R, P().rr(x + 15, 36, 9, 28, 4)); }
    face(R, 187, cy, 17, t2, 9);
  } else {
    round(R, 38, 180, cy, 36, 36, col); const s = P();
    for (let i = 0; i < 6; i++) s.m(56 + i * 20, 24).q(48 + i * 20, 50, 60 + i * 20, 78).l(69 + i * 20, 76).q(58 + i * 20, 50, 65 + i * 20, 24).z();
    cut(R, s); face(R, 180, cy, 36, col, 12); R.fill(band(42, 47, cy, 36), t2);
  }
} };
// v: 0 block with two ports · 1 round with top slots · 2 slant cut · 3 long with a weight below · 4 gills
D.pa_comp = { w: 100, h: 84, v: 5, draw(R, W, H, o) {
  const v = o.v, cy = 42, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.steelD);
  if (v === 0 || v === 3) {
    const y1 = v === 3 ? 52 : 66;
    thread(R, 6, 24, v === 3 ? 32 : 38, 10, t2);
    R.part(P().rp([20, 24, 80, 24, 80, y1, 26, y1, 20, y1 - 8], [2, 1, 1, 2, 2]), col, { d: 6 });
    R.part(P().poly([20, 24, 32, 10, 92, 10, 80, 24]), shade(col, 0.22), { d: 1 });
    R.part(P().poly([80, 24, 92, 10, 92, y1 - 13, 80, y1]), shade(col, -0.12), { d: 2 });
    cut(R, P().poly([33, 21, 39, 13, 52, 13, 46, 21]).poly([56, 21, 62, 13, 75, 13, 69, 21]));
    R.fill(P().ell(86, v === 3 ? 31 : 38, 3.2, 8.5), HOLE);
    if (v === 3) { R.part(P().rp([14, 52, 84, 52, 84, 76, 24, 76, 14, 68], 3), t2, { d: 5 }); const s = P(); for (const x of [26, 38, 50, 62]) s.rect(x, 53, 5, 6); cut(R, s); screw(R, 74, 67, 4); }
    else { const s = P(); for (const x of [30, 38, 46]) s.m(x, 34).l(x + 5, 58); R.line(s, OUTLINE, 1.2, { a: 0.55 }); R.fill(P().rect(58, 40, 14, 14), t2); mark(R, o.mark, 65, 47, 6, C.bone); }
  } else if (v === 1) {
    knurl(R, 7, 26, cy, 21, t2); round(R, 24, 84, cy, 30, 30, col); const s = P();
    for (const x of [32, 46, 60]) s.rp([x, 13, x + 8, 13, x + 6, 40, x - 2, 40], 3); cut(R, s);
    R.fill(band(26, 31, cy, 30), t2, { a: 0.8 }); face(R, 84, cy, 30, col, 9);
  } else if (v === 2) {
    thread(R, 6, 24, cy, 17, t2);
    const f = R.part(P().poly([50, 12, 56, 13, 95, 66, 92, 72, 84, 70, 48, 20]).z(), shade(col, 0.2), { d: 2 });
    R.part(P().m(22, 12).l(52, 12).c(62, 24, 84, 56, 90, 72).l(22, 72).e(22, cy, 9, 30, HP, HP * 3).z(), col, CYL);
    R.fill(P().ell(70, 42, 5, 24, false, -0.62), HOLE, { a: 0.9 }); arcs(R, [30], cy, 30); void f;
  } else {
    knurl(R, 7, 22, cy, 17, t2); round(R, 20, 86, cy, 25, 25, col); const s = P();
    for (const x of [34, 48, 62]) s.poly([x, 19, x + 9, 19, x - 1, 50, x - 8, 47]); cut(R, s, t2); face(R, 86, cy, 25, col, 8);
    R.part(P().rr(24, 6, 44, 11, 3), t2, { d: 3 });
  }
} };
// v: 0 cage · 1 three prongs · 2 cone · 3 long, slotted · 4 crown with twisted slots · 5 bell
D.pa_hider = { w: 100, h: 72, v: 6, draw(R, W, H, o) {
  const v = o.v, cy = 36, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.steelD);
  if (v === 0) {
    knurl(R, 7, 26, cy, 24, t2); round(R, 24, 88, cy, 25, 25, col);
    cut(R, P().rr(34, 15, 40, 7, 3.5).rr(34, 29, 40, 9, 4).rr(34, 45, 40, 7, 3.5)); face(R, 88, cy, 25, col, 13);
  } else if (v === 1) {
    R.part(P().rp([34, 31, 90, 31, 96, 36, 90, 41, 34, 41], 2), shade(col, -0.25), { d: 2 });
    R.part(P().rp([30, 8, 84, 4, 94, 10, 90, 17, 40, 25, 30, 25], [4, 3, 3, 3, 3, 2]), col, { d: 4 });
    R.part(P().rp([30, 47, 40, 47, 90, 55, 94, 62, 84, 68, 30, 64], [2, 3, 3, 3, 3, 4]), col, { d: 4 });
    knurl(R, 7, 24, cy, 20, t2); round(R, 22, 38, cy, 28, 28, col);
  } else if (v === 2) {
    thread(R, 6, 20, cy, 11, t2); round(R, 18, 34, cy, 15, 15, col); round(R, 32, 84, cy, 15, 34, col); arcs(R, [44], cy, 20);
    R.part(P().ell(84, cy, 11, 34), shade(col, 0.16), { d: 3 }); R.part(P().ell(85, cy, 8.4, 28.5), '#1b2526', { d: 9, inset: true, hl: 0.3 }); R.fill(P().ell(80.5, cy, 2.4, 7), '#050909');
  } else if (v === 3) {
    knurl(R, 4, 16, cy, 18, t2); round(R, 14, 90, cy, 18, 18, col);
    cut(R, P().rr(22, 22, 14, 6, 3).rr(42, 22, 14, 6, 3).rr(62, 22, 14, 6, 3).rr(32, 34, 14, 7, 3.5).rr(52, 34, 14, 7, 3.5).rr(70, 34, 12, 7, 3.5).rr(22, 46, 14, 5, 2.5).rr(42, 46, 14, 5, 2.5).rr(62, 46, 14, 5, 2.5));
    face(R, 91, cy, 18, col, 9);
  } else if (v === 4) {
    knurl(R, 7, 24, cy, 21, t2); round(R, 22, 50, cy, 29, 29, col);
    for (const [y, h] of [[8, 13], [28, 16], [51, 13]]) R.part(P().rp([44, y, 90, y + 5, 95, y + h * 0.5 + 4, 88, y + h + 3, 44, y + h], [1, 3, 2, 3, 1]), y === 28 ? shade(col, 0.1) : col, { d: 4 });
    R.part(band(40, 49, cy, 29), t2, { d: 3 });
  } else {
    knurl(R, 6, 20, cy, 16, t2); round(R, 18, 54, cy, 19, 19, col); cut(R, P().ell(28, cy - 5, 4, 5).ell(41, cy - 5, 4, 5));
    R.part(P().m(52, 17).c(64, 17, 70, 10, 84, 3).e(84, cy, 11, 33, -HP, HP).c(70, 62, 64, 55, 52, 55).e(52, cy, 6, 19, HP, HP * 3).z(), t2, CYL);
    R.part(P().ell(84, cy, 11, 33), shade(t2, 0.12), { d: 3 }); R.part(P().ell(85, cy, 8, 27), '#1b2526', { d: 8, inset: true, hl: 0.3 });
  }
} };
// v: 0 screw-in tube · 1 ported · 2 duck bill · 3 breaching crown · 4 adjustable with a scale
D.pa_choke = { w: 100, h: 76, v: 5, draw(R, W, H, o) {
  const v = o.v, cy = 38, col = tintOr(o.tint, C.steel), t2 = tintOr(o.tint2, C.brass);
  if (v === 0) {
    thread(R, 9, 34, cy, 21, col); round(R, 32, 66, cy, 21, 21, col); knurl(R, 64, 86, cy, 27, t2);
    R.part(P().ell(86, cy, 8.1, 27), shade(t2, 0.12), { d: 3 }); R.fill(P().ell(86, cy, 6, 19), HOLE); mark(R, o.mark, 48, cy, 9, OUTLINE, { a: 0.6 });
  } else if (v === 1) {
    thread(R, 6, 26, cy, 20, t2); round(R, 24, 87, cy, 26, 26, col); const s = P();
    for (const x of [34, 47, 60, 73]) s.rr(x, 18, 6.5, 14, 3).rr(x - 4, 40, 6.5, 14, 3); cut(R, s);
    R.part(P().ell(87, cy, 7.8, 26), shade(col, 0.12), { d: 3 }); R.fill(P().ell(87, cy, 5.6, 18), HOLE);
  } else if (v === 2) {
    knurl(R, 6, 26, cy, 21, t2);
    R.part(P().rp([24, 17, 40, 17, 78, 3, 88, 3, 88, 73, 78, 73, 40, 59, 24, 59], [4, 4, 6, 2, 2, 6, 4, 4]), col, { d: 8, hw: 1.2 });
    R.line(P().m(44, 24).l(80, 12).m(44, 52).l(80, 64), OUTLINE, 1.1, { a: 0.5 });
    R.part(P().rr(84, 2, 11, 72, 4), shade(col, 0.15), { d: 2 }); R.fill(P().rr(87, 9, 5, 58, 2.5), HOLE);
  } else if (v === 3) {
    thread(R, 6, 24, cy, 19, t2);
    R.part(P().m(22, 10).l(74, 10).l(95, 14).l(80, 21).l(97, 29).l(81, 37).l(97, 46).l(80, 54).l(95, 62).l(74, 66).l(22, 66).e(22, cy, 8, 28, HP, HP * 3).z(), col, CYL);
    cut(R, P().ell(38, cy - 9, 5, 7).ell(56, cy - 9, 5, 7).ell(47, cy + 13, 5, 6)); R.fill(band(24, 29, cy, 28), t2);
  } else {
    thread(R, 6, 22, cy, 18, C.steelD); round(R, 20, 50, cy, 29, 29, col);
    knurl(R, 48, 68, cy, 33, t2); round(R, 66, 88, cy, 27, 20, col);
    R.part(P().ell(88, cy, 6, 20), shade(col, 0.12), { d: 3 }); R.fill(P().ell(88, cy, 4.2, 14), HOLE);
    const s = P(); for (let i = 0; i < 5; i++) s.m(38, 20 + i * 8).l(i % 2 ? 43 : 46, 20 + i * 8); R.line(s, OUTLINE, 1.2, { a: 0.75 });
    R.fill(P().poly([30, 32, 36, 36, 30, 40]), C.flare);
  }
} };
// barrel shrouds: v 0 round holes · 1 half shield with slots · 2 wooden sleeve
D.pa_shroud = { w: 200, h: 90, v: 3, minW: 180, maxW: 215, draw(R, W, H, o) {
  const v = o.v, cy = 45, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.steelD), x1 = W - 12;
  round(R, 8, x1 + 2, cy, 9, 9, C.steelD); R.fill(P().ell(x1 + 3, cy, 1.6, 5), HOLE);
  if (v === 0) {
    round(R, 16, x1 - 12, cy, 30, 30, col); const s = P();
    for (let x = 32, i = 0; x < x1 - 24; x += 15, i++) s.ell(x, i % 2 ? cy + 1 : cy - 15, 5.4, 6).ell(x, i % 2 ? cy + 22 : cy + 13, 5, 4.6);
    cut(R, s); R.part(band(16, 24, cy, 32), t2, { d: 3 }); R.part(P().ell(x1 - 12, cy, 9, 30), shade(col, 0.12), { d: 3 }); R.fill(P().ell(x1 - 12, cy, 6.4, 22), '#1b2526'); round(R, x1 - 14, x1 + 2, cy, 9, 9, C.steel); R.fill(P().ell(x1 + 2, cy, 1.8, 5), HOLE);
  } else if (v === 1) {
    R.part(P().m(20, 54).l(20, 30).c(20, 14, 26, 12, 34, 12).l(x1 - 20, 12).c(x1 - 12, 12, x1 - 6, 16, x1 - 6, 30).l(x1 - 6, 54).z(), col, { d: 9, hw: 1.3 });
    const s = P(); for (let x = 36; x < x1 - 34; x += 28) s.rr(x, 24, 18, 9, 4.5).rr(x + 6, 39, 18, 7, 3.5); cut(R, s);
    for (const x of [40, x1 - 40]) { R.part(P().rr(x, 50, 12, 24, 3), t2, { d: 3 }); screw(R, x + 6, 68, 4); }
  } else {
    round(R, 18, x1 - 16, cy, 28, 24, col); const g = P();
    for (let i = 0; i < 4; i++) g.m(30, 28 + i * 10).c(70, 24 + i * 11, 110, 34 + i * 8, x1 - 26, 29 + i * 9); R.line(g, OUTLINE, 0.9, { a: 0.4 });
    cut(R, P().rr(50, 34, 26, 8, 4).rr(88, 34, 26, 8, 4).rr(126, 34, 26, 8, 4)); R.part(band(18, 28, cy, 30), t2, { d: 3 }); R.part(band(x1 - 28, x1 - 18, cy, 27), t2, { d: 3 });
  }
} };

// ----- sights ------------------------------------------------------------------------------------
// irons, v: 0 notch and post · 1 ghost ring · 2 folding · 3 fibre rod on a rib · 4 hooded post · 5 low, three dots · 6 tangent leaf
D.pa_iron = { w: 100, h: 82, v: 7, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.bone);
  const foot = (x, w, y = 62) => { R.part(P().rr(x, y, w, 17, 3), shade(col, -0.12), { d: 4 }); R.fill(P().rect(x + 2, y + 11, w - 4, 2), OUTLINE, { a: 0.6 }); };
  if (v === 0) {
    foot(2, 48); foot(56, 42);
    R.part(P().rp([6, 64, 6, 24, 18, 24, 18, 42, 32, 42, 32, 24, 44, 24, 44, 64], [1, 3, 2, 3, 3, 2, 3, 1]), col, { d: 5 });
    R.part(P().rp([60, 64, 64, 44, 72, 36, 83, 36, 91, 44, 95, 64], 3), col, { d: 5 });
    R.part(P().rr(72, 8, 11, 40, 2), shade(col, 0.15), { d: 3 }); R.fill(P().circ(77.5, 16, 3.8), t2); R.fill(P().circ(12, 33, 3.4).circ(38, 33, 3.4), t2);
  } else if (v === 1) {
    foot(6, 54); foot(68, 26);
    R.part(P().rp([22, 64, 26, 46, 40, 46, 44, 64], 2), col, { d: 4 });
    R.part(P().circ(33, 29, 25).circ(33, 29, 14.5, true), col, { d: 5, hw: 1.2 });
    R.part(P().rr(56, 25, 8, 9, 2), t2, { d: 2 }); R.part(P().rr(77, 20, 8, 44, 2), col, { d: 3 }); R.fill(P().rect(78, 22, 6, 9), t2);
  } else if (v === 2) {
    R.part(P().rp([44, 58, 90, 40, 96, 52, 56, 72], 3), shade(col, -0.05), { d: 4 }); R.part(P().rr(82, 30, 12, 22, 3), shade(col, 0.1), { d: 3 });
    R.part(P().rr(2, 60, 94, 19, 4), shade(col, -0.12), { d: 5 }); R.fill(P().rect(6, 72, 86, 2), OUTLINE, { a: 0.55 });
    R.part(P().rp([16, 62, 12, 34, 14, 12, 26, 2, 44, 2, 56, 12, 58, 34, 54, 62], [2, 4, 8, 6, 6, 8, 4, 2]).circ(35, 25, 14, true), col, { d: 6, hw: 1.4 });
    R.part(P().rr(10, 52, 50, 13, 6), t2, CYL); R.line(P().m(26, 53).l(26, 64).m(44, 53).l(44, 64), OUTLINE, 1.2, { a: 0.6 }); R.line(P().m(35, 11).l(35, 19).m(35, 31).l(35, 39).m(21, 25).l(29, 25).m(41, 25).l(49, 25), C.steelL, 1.6);
  } else if (v === 3) {
    R.part(P().rp([2, 54, 98, 54, 98, 66, 2, 66], 2), shade(col, -0.1), { d: 4 }); const s = P(); for (let x = 10; x < 92; x += 13) s.rect(x, 66, 7, 10); R.part(s, shade(col, -0.2), { d: 2 });
    R.part(P().rp([10, 56, 14, 26, 28, 22, 34, 56], 2), col, { d: 4 }); R.part(P().rp([74, 56, 78, 22, 92, 26, 94, 56], 2), col, { d: 4 });
    R.part(P().rr(18, 29, 72, 13, 6), t2, CYL); R.fill(P().ell(88, 35.5, 5, 6.5), shade(t2, 0.6)); glint(R, P().rr(26, 31, 44, 3, 1.5), 0.55);
  } else if (v === 4) {
    foot(14, 72); R.part(P().rp([32, 64, 38, 44, 62, 44, 68, 64], 2), col, { d: 4 });
    R.part(P().circ(50, 32, 30).circ(50, 32, 21.5, true), col, { d: 6, hw: 1.3 }); R.part(P().rp([46, 58, 47.5, 24, 52.5, 24, 54, 58], 1), shade(col, 0.15), { d: 2 });
    R.part(P().circ(50, 24, 5), t2, { d: 2 }); 
  } else if (v === 5) {
    R.part(P().rp([32, 30, 36, 6, 64, 6, 68, 30], 3), shade(col, 0.06), { d: 4 }); dot(R, 50, 17, 4.6, t2);
    R.part(P().rp([4, 76, 10, 38, 38, 38, 38, 56, 62, 56, 62, 38, 90, 38, 96, 76], [3, 4, 2, 3, 3, 2, 4, 3]), col, { d: 7, hw: 1.3 });
    dot(R, 23, 52, 5.2, t2); dot(R, 77, 52, 5.2, t2); R.line(P().m(14, 68).l(86, 68), OUTLINE, 1.2, { a: 0.5 });
  } else {
    R.part(P().rr(4, 60, 92, 18, 3), shade(col, -0.1), { d: 5 });
    R.part(P().rp([14, 62, 74, 6, 86, 16, 34, 66], 2), t2, { d: 4 }); const s = P(); for (let i = 0; i < 6; i++) s.m(29 + i * 8.6, 50 - i * 8).l(34 + i * 8.6, 55 - i * 8); R.line(s, OUTLINE, 1.2, { a: 0.7 });
    R.part(P().rp([38, 32, 48, 22, 66, 40, 56, 50], 3), col, { d: 4 }); R.part(P().rp([68, 6, 78, 0, 94, 14, 86, 22], 2).poly([78, 7, 82, 5, 86, 9, 82, 12], true), col, { d: 3 }); screw(R, 22, 66, 5);
  }
} };
/** Reticles in a window: 0 dot · 1 ring and dot · 2 chevron · 3 cross · 4 bracket T. */
function reticle(R, kind, x, y, r, col) {
  if (kind === 0) return dot(R, x, y, r * 0.3, col);
  const s = P();
  if (kind === 1) { s.circ(x, y, r * 0.86); R.line(s, col, 1.7); R.fill(P().circ(x, y, r * 0.2), col); }
  else if (kind === 2) { s.m(x - r * 0.7, y + r * 0.7).l(x, y - r * 0.4).l(x + r * 0.7, y + r * 0.7); R.line(s, col, 2.1); }
  else if (kind === 3) { s.m(x - r, y).l(x - r * 0.35, y).m(x + r * 0.35, y).l(x + r, y).m(x, y - r).l(x, y - r * 0.35).m(x, y + r * 0.35).l(x, y + r); R.line(s, col, 1.7); R.fill(P().circ(x, y, r * 0.16), col); }
  else { s.m(x - r, y).l(x - r * 0.3, y).m(x + r * 0.3, y).l(x + r, y).m(x, y + r * 0.2).l(x, y + r); R.line(s, col, 2); }
}
/** Pane with sky in it: sh = outline, reflection as two slanted streaks. */
function pane(R, sh, col = '#3c6f73', a = 0.92) {
  const g = R.part(sh, col, { d: 5, inset: true, hl: 0.3, hw: 0.8, alpha: a, line: false, out: false }), w = sh.x1 - sh.x0, h = sh.y1 - sh.y0;
  R.fill(P().poly([sh.x0 + w * 0.08, sh.y1, sh.x0 + w * 0.5, sh.y0, sh.x0 + w * 0.72, sh.y0, sh.x0 + w * 0.3, sh.y1]), '#dffaf2', { a: 0.24, clip: g });
  return g;
}
// dot sights, v: 0 open frame · 1 short tube · 2 closed box · 3 round window on a foot · 4 wide with solar cells · 5 notched frame
// with a wheel · 6 thick ring with turrets
D.pa_dot = { w: 94, h: 94, v: 7, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.flare);
  if (v === 0) {
    R.part(P().rp([14, 6, 80, 6, 84, 14, 84, 66, 10, 66, 10, 14], [10, 10, 4, 2, 2, 4]).rp([22, 15, 72, 15, 74, 54, 20, 54], 5, true), col, { d: 5, hw: 1.3 });
    pane(R, P().rp([22, 15, 72, 15, 74, 54, 20, 54], 5)); reticle(R, 0, 47, 36, 14, t2);
    R.part(P().rp([4, 60, 90, 60, 90, 78, 80, 88, 14, 88, 4, 78], 4), shade(col, -0.08), { d: 7 }); R.fill(P().rr(56, 68, 20, 9, 3), t2, { a: 0.85 }); screw(R, 20, 73, 5);
  } else if (v === 1) {
    R.part(P().rp([22, 62, 70, 62, 76, 90, 14, 90], 3), shade(col, -0.15), { d: 6 }); R.line(P().m(18, 81).l(74, 81), OUTLINE, 1.6, { a: 0.6 });
    R.part(P().rr(34, 2, 20, 16, 3), shade(col, 0.05), { d: 4 });
    round(R, 10, 24, 42, 29, 29, C.rubber); round(R, 20, 72, 42, 27, 27, col); round(R, 64, 78, 42, 31, 31, col); arcs(R, [30], 42, 27);
    R.part(P().circ(44, 45, 10), shade(col, 0.1), { d: 3 }); R.line(P().m(38, 45).l(50, 45), OUTLINE, 1.4, { a: 0.7 });
    lens(R, 79, 42, 31, col, '#4a6f78', 0.38); R.fill(P().circ(80, 44, 3.6), t2);
  } else if (v === 2) {
    R.part(P().rp([8, 14, 18, 4, 76, 4, 86, 14, 86, 70, 8, 70], [6, 6, 6, 6, 3, 3]).rr(22, 17, 50, 38, 5, true), col, { d: 7, hw: 1.3 });
    pane(R, P().rr(22, 17, 50, 38, 5)); reticle(R, 0, 47, 37, 13, t2);
    R.part(P().rp([14, 68, 80, 68, 86, 90, 8, 90], 3), shade(col, -0.16), { d: 5 }); R.part(P().rr(82, 24, 10, 12, 3), C.rubber, { d: 2 }); R.part(P().rr(82, 42, 10, 12, 3), C.rubber, { d: 2 }); R.fill(P().rect(22, 60, 50, 3), OUTLINE, { a: 0.5 });
  } else if (v === 3) {
    R.part(P().rp([30, 52, 64, 52, 74, 76, 20, 76], 3), col, { d: 5 }); R.part(P().rr(6, 72, 82, 18, 4), shade(col, -0.1), { d: 5 });
    R.part(P().circ(47, 34, 33).circ(47, 34, 26, true), col, { d: 5, hw: 1.3 }); pane(R, P().circ(47, 34, 26)); reticle(R, 0, 47, 35, 14, t2);
    R.part(P().rr(66, 58, 18, 14, 4), t2, { d: 4, tex: R.lod > 40 ? stippleTex : null });
  } else if (v === 4) {
    R.part(P().rp([2, 20, 92, 20, 92, 72, 2, 72], [5, 5, 3, 3]).rr(12, 29, 70, 34, 4, true), col, { d: 5, hw: 1.2 });
    pane(R, P().rr(12, 29, 70, 34, 4)); reticle(R, 0, 47, 47, 13, t2);
    const c = R.part(P().rp([10, 7, 84, 7, 90, 21, 4, 21], 2), '#28405e', { d: 2 }); R.line(P().m(26, 7).l(23, 21).m(40, 7).l(39, 21).m(54, 7).l(55, 21).m(68, 7).l(71, 21), '#9fb6c8', 1, { a: 0.7, clip: c });
    R.part(P().rp([16, 70, 78, 70, 84, 89, 10, 89], 3), shade(col, -0.14), { d: 5 });
  } else if (v === 5) {
    R.part(P().rp([30, 3, 64, 3, 88, 34, 78, 66, 16, 66, 6, 34], [7, 7, 8, 3, 3, 8]).rp([34, 13, 60, 13, 77, 35, 70, 56, 24, 56, 17, 35], 5, true), col, { d: 5, hw: 1.3 });
    pane(R, P().rp([34, 13, 60, 13, 77, 35, 70, 56, 24, 56, 17, 35], 5), '#46666b'); reticle(R, 2, 47, 36, 14, t2);
    R.part(P().rr(12, 62, 70, 26, 4), shade(col, -0.1), { d: 6 }); R.part(P().ell(30, 75, 11, 10), C.rubber, { d: 3, tex: R.lod > 30 ? ribsTex : null }); R.fill(P().rect(52, 71, 20, 4), t2);
  } else {
    R.part(P().rr(39, 0, 16, 14, 3), shade(col, 0.1), { d: 3 }); R.part(P().rr(80, 32, 13, 17, 3), shade(col, 0.1), { d: 3 });
    R.part(P().rp([26, 66, 68, 66, 76, 91, 18, 91], 3), shade(col, -0.15), { d: 5 });
    R.part(P().circ(47, 41, 36).circ(47, 41, 23, true), col, { d: 8, hw: 1.4 }); pane(R, P().circ(47, 41, 23), '#35606a'); reticle(R, 0, 47, 41, 15, t2);
    R.line(P().circ(47, 41, 29.5), OUTLINE, 1, { a: 0.45 });
  }
} };
// window sights that look like a holographic one, v: 0 square hood · 1 battery across the front · 2 arch · 3 hood with ears ·
// 4 slanted glass without a hood
D.pa_holo = { w: 104, h: 92, v: 5, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.flare);
  R.part(P().rp([2, 62, 98, 62, 102, 68, 102, 86, 2, 86], 4), shade(col, -0.08), { d: 6 }); R.line(P().m(6, 80).l(98, 80), OUTLINE, 1.4, { a: 0.5 });
  if (v === 0) {
    R.part(P().rp([14, 4, 90, 4, 96, 66, 8, 66], [6, 6, 2, 2]).rp([23, 13, 81, 13, 85, 57, 19, 57], 3, true), col, { d: 6, hw: 1.4 });
    pane(R, P().rp([23, 13, 81, 13, 85, 57, 19, 57], 3)); reticle(R, 1, 52, 36, 16, t2); R.fill(P().rr(12, 69, 10, 7, 2).rr(26, 69, 10, 7, 2), t2, { a: 0.75 });
  } else if (v === 1) {
    R.part(P().rr(22, 4, 62, 60, 5).rr(31, 12, 44, 42, 3, true), col, { d: 5, hw: 1.3 }); pane(R, P().rr(31, 12, 44, 42, 3)); reticle(R, 4, 53, 32, 15, t2);
    round(R, 14, 88, 70, 15, 15, shade(col, 0.1)); R.part(P().ell(88, 70, 5, 15), t2, { d: 3 }); arcs(R, [26, 76], 70, 15);
  } else if (v === 2) {
    R.part(P().m(8, 66).l(8, 42).c(8, -8, 96, -8, 96, 42).l(96, 66).z().m(20, 56).l(84, 56).l(84, 42).c(84, 8, 20, 8, 20, 42).z(), col, { d: 6, hw: 1.4 });
    pane(R, P().m(20, 56).l(84, 56).l(84, 42).c(84, 8, 20, 8, 20, 42).z(), '#446a64'); reticle(R, 3, 52, 38, 15, t2);
    R.part(P().circ(16, 73, 7), C.steelD, { d: 3 }); R.part(P().circ(34, 73, 7), C.steelD, { d: 3 }); R.fill(P().rr(58, 70, 32, 5, 2), OUTLINE, { a: 0.55 });
  } else if (v === 3) {
    R.part(P().rp([4, 18, 18, 12, 18, 66, 4, 66], 3), shade(col, -0.15), { d: 3 }); R.part(P().rp([86, 12, 100, 18, 100, 66, 86, 66], 3), shade(col, -0.15), { d: 3 });
    R.part(P().rr(16, 2, 72, 64, 12).rr(27, 13, 50, 42, 6, true), col, { d: 7, hw: 1.4 }); pane(R, P().rr(27, 13, 50, 42, 6), '#4b5f78'); reticle(R, 1, 52, 34, 14, t2);
    screw(R, 16, 74, 5); R.fill(P().rr(66, 69, 26, 8, 3), '#0f2320'); R.fill(P().rect(70, 71.5, 5, 3).rect(78, 71.5, 5, 3).rect(86, 71.5, 3, 3), t2);
  } else {
    pane(R, P().rp([30, 6, 88, 2, 94, 58, 24, 60], 4), '#7a6a4c', 0.95); R.line(P().rp([30, 6, 88, 2, 94, 58, 24, 60], 4), OUTLINE, 1.6); reticle(R, 2, 58, 32, 15, t2);
    R.part(P().rp([20, 64, 24, 40, 31, 40, 30, 64], 2), col, { d: 3 }); R.part(P().rp([88, 64, 88, 38, 95, 38, 98, 64], 2), col, { d: 3 });
    R.part(P().rp([2, 66, 24, 50, 40, 66], 3), col, { d: 4 }); R.part(P().rr(52, 69, 34, 10, 3), t2, { d: 2 });
  }
} };
// compact prism sights, v: 0 wedge housing · 1 light rod on top · 2 box with irons on top · 3 stubby with a lever
D.pa_prism = { w: 116, h: 92, v: 4, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.flare), cy = 42;
  R.part(P().rp([28, 66, 90, 66, 96, 88, 20, 88], 3), shade(col, -0.16), { d: 5 }); R.line(P().m(24, 79).l(93, 79), OUTLINE, 1.5, { a: 0.6 });
  if (v === 3) {
    round(R, 8, 20, cy, 28, 28, C.rubber); round(R, 18, 92, cy, 30, 30, col); round(R, 40, 58, cy, 33, 33, t2);
    R.part(P().rp([44, 12, 47, 0, 56, 0, 58, 12], 2), t2, { d: 2 }); lens(R, 93, cy, 30, col, '#3a6a70'); R.part(P().circ(74, 46, 8), shade(col, 0.12), { d: 3 });
    return;
  }
  round(R, 5, 24, cy, 23, 23, C.rubber); arcs(R, [10, 15], cy, 23);
  if (v === 2) {
    R.part(P().rp([20, 14, 92, 10, 92, 72, 26, 72, 20, 64], 5), col, { d: 9, hw: 1.3 }); R.part(P().rp([24, 14, 27, 2, 37, 2, 40, 14], 1.5), shade(col, 0.1), { d: 2 }); R.part(P().rp([78, 12, 81, 0, 86, 0, 90, 12], 1.5), shade(col, 0.1), { d: 2 });
    R.fill(P().rr(32, 26, 40, 22, 3), shade(col, -0.35)); mark(R, o.mark || 'eye', 52, 37, 9, t2); screw(R, 34, 62, 4); screw(R, 74, 62, 4);
  } else {
    R.part(P().rp([20, 24, 40, 14, 68, 8, 94, 8, 94, 74, 66, 72, 40, 66, 20, 60], 5), col, { d: 9, hw: 1.3 });
    R.part(P().circ(52, 40, 11), shade(col, 0.1), { d: 4 }); R.line(P().m(45, 40).l(59, 40), OUTLINE, 1.5, { a: 0.7 });
    if (v === 1) { R.part(P().rr(28, 3, 58, 12, 6), t2, CYL); glint(R, P().rr(36, 5, 34, 3, 1.5), 0.55); R.part(P().rr(24, 6, 9, 13, 2), col, { d: 2 }); R.part(P().rr(80, 2, 9, 13, 2), col, { d: 2 }); }
    else { R.part(P().rr(42, 2, 18, 14, 3), shade(col, 0.05), { d: 3 }); R.fill(P().rect(70, 24, 5, 34), t2, { a: 0.85 }); }
  }
  lens(R, 94, 41, 32, col, v === 1 ? '#7a5038' : '#2f6a6c');
} };
// scopes (two or three cells), v: 0 classic · 1 straight, with a lever · 2 big bell in a one-piece mount · 3 long sunshade ·
// 4 old brass one · 5 rangefinder on top · 6 rubber armour · 7 small, for a pistol
D.pa_scope = { w: 215, h: 100, v: 8, minW: 190, maxW: 335, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.steelD), cy = v === 5 ? 56 : 47, m = W * 0.46, x1 = W - 15;
  const foot = (x, r, c = shade(col, -0.1)) => { R.part(P().rp([x - 3, cy + 6, x + 15, cy + 6, x + 19, 92, x - 7, 92], 2), c, { d: 4 }); };
  const ring = (x, r) => { R.part(band(x, x + 12, cy, r), shade(col, 0.06), { d: 3 }); };
  const turret = (x, r, h, c = t2) => { R.part(P().rr(x - 9, cy - r - h, 18, h + 6, 2.5), c, { d: 4 }); R.line(P().m(x - 4, cy - r - h + 3).l(x - 4, cy - r - 1).m(x + 1, cy - r - h + 3).l(x + 1, cy - r - 1), OUTLINE, 0.9, { a: 0.5 }); };
  const knob = (x, r) => { R.part(P().circ(x, cy + 2, r), t2, { d: 3 }); R.line(P().circ(x, cy + 2, r * 0.55), OUTLINE, 0.9, { a: 0.6 }); };
  if (v === 2 || v === 6) R.part(P().rp([m - 46, 76, m + 52, 76, m + 58, 94, m - 52, 94], 3), shade(col, -0.16), { d: 5 });
  if (v === 1) {
    foot(m - 42, 20); foot(m + 34, 20); round(R, 8, 30, cy, 27, 25, C.rubber); round(R, 28, x1, cy, 19, 19, col);
    round(R, 34, 52, cy, 24, 24, t2); R.part(P().rp([36, 24, 38, 6, 47, 6, 50, 24], 2), t2, { d: 3 });
    R.part(P().rr(m - 16, cy - 21, 34, 42, 4), col, { d: 6 }); turret(m, 20, 13); knob(m, 9); ring(m - 40, 22); ring(m + 34, 22); round(R, x1 - 22, x1, cy, 22, 22, col); lens(R, x1, cy, 22, col, '#3a6a74');
  } else if (v === 4) {
    foot(m - 40, 14, C.steelD); foot(m + 40, 14, C.steelD); round(R, 8, 40, cy, 21, 18, t2); round(R, 38, x1 - 40, cy, 13, 13, col); arcs(R, [58, 64, x1 - 58, x1 - 52], cy, 13);
    round(R, x1 - 42, x1, cy, 18, 23, t2); ring(m - 38, 17); ring(m + 42, 17); R.part(P().rr(m - 6, cy - 28, 14, 18, 3), col, { d: 3 }); knob(m + 1, 8); lens(R, x1, cy, 23, col, '#5a7f78');
  } else if (v === 7) {
    R.part(P().rp([m - 40, 72, m + 44, 72, m + 50, 92, m - 46, 92], 3), shade(col, -0.16), { d: 5 }); foot(m - 30, 20); foot(m + 22, 20);
    round(R, 12, 48, cy, 26, 22, col); round(R, 46, x1 - 40, cy, 18, 18, col); round(R, x1 - 42, x1 - 30, cy, 18, 27, col); round(R, x1 - 31, x1, cy, 27, 27, col); arcs(R, [22, 28, x1 - 10], cy, 24);
    ring(m - 28, 21); ring(m + 22, 21); turret(m + 2, 17, 12); lens(R, x1, cy, 27, t2, '#3b5f7a');
  } else {
    const ob = v === 2 ? 39 : v === 3 ? 25 : v === 6 ? 33 : 31, tr = v === 6 ? 21 : 15, ey = v === 6 ? 29 : 25, bl = v === 3 ? 92 : v === 6 ? 60 : 46;
    foot(m - 40, tr); foot(m + 32, tr);
    round(R, 7, 24, cy, ey + 1, ey, C.rubber); round(R, 22, 46, cy, ey, ey - 1, col); round(R, 44, 56, cy, ey - 1, tr, col);
    round(R, 54, x1 - bl - 14, cy, tr, tr, col); round(R, x1 - bl - 18, x1 - bl + 6, cy, tr, ob, col); round(R, x1 - bl + 5, x1, cy, ob, ob, v === 3 ? shade(col, -0.08) : col);
    ring(m - 38, tr + 3); ring(m + 32, tr + 3);
    if (v === 0) { R.fill(band(34, 40, cy, ey), t2); arcs(R, [x1 - 8], cy, ob); }
    if (v === 2) { arcs(R, [x1 - 8, x1 - 14], cy, ob); R.line(P().m(m - 44, 85).l(m + 50, 85), OUTLINE, 1.2, { a: 0.5 }); }
    if (v === 3) { arcs(R, [x1 - 80, x1 - 60, x1 - 8], cy, ob, 1.2); mark(R, o.mark, x1 - 34, cy + 2, 12, shade(t2, 0.4)); }
    if (v === 6) { const s = P(); for (let x = 62; x < x1 - bl - 14; x += 9) s.m(x, cy + tr - 3).l(x, cy - tr + 5); R.line(s, OUTLINE, 1.3, { a: 0.4 }); arcs(R, [x1 - 44, x1 - 36, x1 - 28, 30, 36], cy, ob - 2, 1.2, 0.5); }
    if (v === 5) {
      R.part(P().rp([m - 32, 10, m + 38, 10, m + 38, 42, m - 32, 42], [6, 3, 2, 3]), t2, { d: 7, hw: 1.2 }); R.fill(P().rr(m - 24, 16, 32, 15, 2), '#10201d'); R.fill(P().rect(m - 20, 20, 4, 7).rect(m - 13, 20, 4, 7).rect(m - 6, 20, 4, 7), '#8fe0c0');
      R.part(P().ell(m + 38, 26, 5, 11), '#6d4a3a', { d: 3, inset: true }); knob(m, 9);
    } else { turret(m + 2, tr - 1, v === 2 ? 20 : 15); knob(m + 2, 9); }
    lens(R, x1, cy, ob, col, v === 3 ? '#6b4a34' : v === 2 ? '#345d80' : v === 6 ? '#456b46' : '#2f6a6c');
    if (v === 3) { const s = P(); for (const y of [-14, -7, 0, 7, 14]) s.m(x1 - 5, cy + y).l(x1 + 6, cy + y); R.line(s, OUTLINE, 0.9, { a: 0.6 }); }
  }
} };
// night and thermal sights (two cells), v: 0 fat light-amplifying tube · 1 thermal box with a cup · 2 thermal with a side screen · 3 two eyes
D.pa_night = { w: 200, h: 100, v: 4, minW: 180, maxW: 300, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.oliveD), t2 = tintOr(o.tint2, '#7fd08a'), cy = 48, x1 = W - 18, m = W * 0.45;
  R.part(P().rp([m - 44, 74, m + 44, 74, m + 52, 95, m - 52, 95], 3), C.gunD, { d: 5 }); R.line(P().m(m - 46, 86).l(m + 46, 86), OUTLINE, 1.4, { a: 0.5 });
  if (v === 0) {
    round(R, 8, 34, cy, 30, 24, C.rubber); round(R, 32, x1 - 60, cy, 30, 30, col); round(R, x1 - 62, x1 - 42, cy, 30, 42, col); round(R, x1 - 43, x1, cy, 42, 42, col); arcs(R, [x1 - 34, x1 - 26, 46], cy, 41);
    R.part(P().rr(m - 30, 4, 54, 24, 7), shade(col, 0.08), { d: 6 }); R.part(P().circ(m + 14, 16, 8), C.steelD, { d: 3 }); R.glow(x1, cy, 40, t2, 0.35); lens(R, x1, cy, 42, col, shade(t2, -0.35));
  } else if (v === 1) {
    round(R, 6, 20, cy, 31, 31, C.rubber); round(R, 18, 38, cy, 31, 22, C.rubber);
    R.part(P().rp([34, 14, 48, 8, x1 - 40, 8, x1 - 34, 14, x1 - 34, 80, 34, 80], 5), col, { d: 9, hw: 1.3 }); for (const [i, c] of [[0, C.steelD], [1, C.steelD], [2, t2]]) R.part(P().circ(m - 28 + i * 22, 24, 7), c, { d: 2 });
    R.fill(P().rect(46, 44, x1 - 96, 5).rect(46, 55, x1 - 96, 5).rect(46, 66, x1 - 96, 5), OUTLINE, { a: 0.5 }); round(R, x1 - 38, x1, cy, 35, 37, shade(col, -0.1)); arcs(R, [x1 - 24, x1 - 16], cy, 36); lens(R, x1, cy, 37, C.gunD, t2);
  } else if (v === 2) {
    R.part(P().rr(60, 12, x1 - 90, 66, 6), col, { d: 9, hw: 1.3 }); R.part(P().rr(6, 6, 74, 62, 7), shade(col, -0.1), { d: 6, hw: 1.3 }); const s = R.part(P().rr(14, 14, 58, 44, 3), '#1c1530', { d: 4, inset: true });
    R.fill(P().ell(40, 58, 26, 13), '#6b2f62', { clip: s }); R.fill(P().circ(43, 30, 6.5).rr(34, 36, 18, 26, 7), '#e07a3a', { clip: s }); R.fill(P().circ(43, 30, 3).rr(39, 40, 8, 14, 4), '#ffd890', { clip: s });
    R.part(P().rr(92, 4, 34, 13, 4), C.steelD, { d: 3 }); round(R, x1 - 34, x1, cy, 32, 34, shade(col, -0.05)); arcs(R, [x1 - 20], cy, 33); lens(R, x1, cy, 34, C.gunD, t2);
  } else {
    round(R, 8, 26, 50, 28, 26, C.rubber); R.part(P().rp([24, 10, x1 - 30, 4, x1 - 30, 86, 24, 80], 7), col, { d: 9, hw: 1.3 }); R.part(P().circ(52, 26, 8), C.steelD, { d: 3 }); R.fill(P().rr(68, 20, 40, 11, 3), '#10201d'); R.fill(P().rect(72, 23.5, 12, 4).rect(88, 23.5, 6, 4), t2);
    R.line(P().m(34, 54).l(x1 - 50, 54), OUTLINE, 1.2, { a: 0.5 }); round(R, x1 - 34, x1 - 2, 24, 21, 21, col); lens(R, x1 - 2, 24, 21, C.gunD, t2); round(R, x1 - 34, x1, 66, 24, 24, col); lens(R, x1, 66, 24, C.gunD, '#2f6a6c');
  }
} };
// small thermal sights (one cell), v: 0 cube with a hooded screen · 1 flat one for a pistol · 2 clip-on tube
D.pa_therm = { w: 100, h: 92, v: 3, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, '#c9703a');
  if (v === 2) {
    R.part(P().rp([22, 70, 72, 70, 78, 90, 16, 90], 3), C.gunD, { d: 5 }); round(R, 14, 78, 42, 34, 38, col); arcs(R, [24, 32, 68], 42, 35); R.part(P().rr(34, 1, 28, 14, 4), shade(col, 0.1), { d: 4 }); R.fill(P().circ(48, 8, 3), t2);
    lens(R, 79, 42, 38, C.gunD, t2); return;
  }
  const y = v === 1 ? 22 : 4, h = v === 1 ? 46 : 64;
  R.part(P().rp([12, y + h - 2, 88, y + h - 2, 94, 90, 6, 90], 3), shade(col, -0.15), { d: 5 });
  R.part(P().rr(8, y, 84, h, 8), col, { d: 7, hw: 1.4 }); const s = R.part(P().rr(17, y + 9, 54, h - 18, 3), '#1c1530', { d: 4, inset: true });
  const cy = y + h / 2, k = v === 1 ? 0.62 : 1; R.fill(P().ell(42, cy + 24 * k, 28, 12), '#6b2f62', { clip: s }); R.fill(P().circ(44, cy - 10 * k, 7 * k).rr(44 - 9 * k, cy - 3 * k, 18 * k, 34, 7), t2, { clip: s }); R.fill(P().circ(44, cy - 10 * k, 3.4 * k).rr(44 - 4 * k, cy + 2 * k, 8 * k, 16 * k, 3), '#ffe0a0', { clip: s });
  R.part(P().circ(81, y + 14, 5), C.steelD, { d: 2 }); R.part(P().circ(81, y + h - 14, 5), t2, { d: 2 });
  if (v === 0) R.part(P().rp([14, 6, 24, 0, 66, 0, 76, 6], 2), C.rubber, { d: 2 }); else R.part(P().rr(20, 14, 26, 10, 3), C.steelD, { d: 3 });
} };

// ----- magazines ------------------------------------------------------------------------------------
/** Body of a magazine: centre line from (x, y0) down to y1 with a bend to the right; at(t, s) = point at t (0 top … 1 foot), s (-.5 … .5) across. */
function body(x, y0, y1, w, bend = 0, lean = 0, pw = 1.9) {
  const at = (t, s) => { const dx = (bend * pw * Math.pow(Math.max(t, 0.001), pw - 1) + lean) / (y1 - y0), n = Math.hypot(1, dx), k = Math.min(1, Math.max(0, t) * 5); return [x + bend * Math.pow(Math.max(t, 0), pw) + lean * t + s * w / (1 + (n - 1) * k), y0 + (y1 - y0) * t - s * w * dx / n * k]; };
  const strip = (t0, t1, s0, s1, n = 6) => { const p = [], e = bend ? n : 1; for (let i = 0; i <= e; i++) p.push(...at(t0 + (t1 - t0) * i / e, s1)); for (let i = e; i >= 0; i--) p.push(...at(t0 + (t1 - t0) * i / e, s0)); return P().poly(p); };
  return { at, strip, w, ang: (t) => -Math.atan((bend * pw * Math.pow(Math.max(t, 0.001), pw - 1) + lean) / (y1 - y0)) };
}
/** Cartridge lying between the feed lips, tip to the right. */
function topRound(R, x, y, w, h, tip = C.copper) {
  R.part(P().rp([x + w * 0.62, y, x + w * 0.84, y + h * 0.12, x + w, y + h * 0.5, x + w * 0.84, y + h * 0.88, x + w * 0.62, y + h], [1, 3, 1, 3, 1]), tip, { d: 1.5, hw: 0.8 });
  R.part(P().rr(x, y, w * 0.66, h, 1.4), C.brass, { d: h * 0.3, hw: 0.8 });
}
/** Rounds behind a slot or a clear wall. */
function rounds(R, b, t0, t1, s0, s1, n, col = C.brass, clip) {
  const s = P(), hi = P();
  for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * (i + 0.5) / n, dt = (t1 - t0) / n * 0.36, a = b.at(t - dt, s0), c = b.at(t - dt, s1), d = b.at(t + dt, s1), e = b.at(t + dt, s0); s.poly([...a, ...c, ...d, ...e]); hi.poly([...a, ...c, ...b.at(t - dt * 0.3, s1), ...b.at(t - dt * 0.3, s0)]); }
  R.fill(s, col, { clip }); R.fill(hi, C.goldL, { a: 0.55, clip });
}
function ribs(R, b, ts, s0, s1, col, w = 1.3) {
  const s = P(), l = P();
  for (const t of ts) { s.m(...b.at(t, s0)).l(...b.at(t, s1)); l.m(...b.at(t + 0.018, s0)).l(...b.at(t + 0.018, s1)); }
  R.line(s, OUTLINE, w, { a: 0.6 }); R.line(l, shade(col, 0.45), 0.9, { a: 0.55 });
}
function plate(R, b, col, t = 0.93, over = 0.09, h = 0.085) { R.part(P().rp([...b.at(t, -0.5 - over), ...b.at(t, 0.5 + over), ...b.at(t + h, 0.5 + over), ...b.at(t + h, -0.5 - over)], 2), col, { d: 3 }); }
const loop = (R, b, col, w = 5) => { const a = b.at(1, -0.28), c = b.at(1, 0.28); R.tube(P().m(...a).c(a[0] - 2, a[1] + 15, c[0] + 2, c[1] + 15, c[0], c[1]), col, w); };
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

// curved rifle magazines, v: 0 stamped steel · 1 polymer with a window · 2 waffle · 3 clear · 4 pull loop · 5 two, taped
D.pa_magc = { w: 66, h: 100, v: 6, minW: 45, maxW: 68, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.steelD, C.poly, C.gun, '#7f8d84', C.olive, C.tan][v]), t2 = tintOr(o.tint2, [C.steelD, C.brass, C.gunD, C.flare, C.flare, C.rubber][v]);
  const w = Math.min(41, W * 0.6), big = W < 56;
  if (v === 5) {
    const w5 = W * 0.4, bd = W * 0.09, a = body(w5 / 2 + 2, 14, 90, w5, bd), b = body(W - w5 / 2 - bd - 2, 10, 86, w5, bd);   // the second one stands on its head
    topRound(R, 2, 5, w5 * 1.14, big ? 7 : 9.5); topRound(R, W - w5 - 3, 86, w5 * 1.14, big ? 7 : 9.5);
    for (const [q, i] of [[a, 0], [b, 1]]) { R.part(q.strip(0, 1, -0.5, 0.5), i ? shade(col, -0.12) : col, { d: 5, hw: 1.2 }); ribs(R, q, [0.18, 0.3, 0.7, 0.82], -0.3, 0.34, col); plate(R, q, C.gunD, i ? -0.03 : 0.95); }
    R.part(P().rp([1, 41, W - 4, 38, W - 1, 61, 4, 64], 2), t2, { d: 4, ao: 0.4 }); R.line(P().m(4, 49).l(W - 4, 46).m(4, 57).l(W - 3, 54), OUTLINE, 1, { a: 0.45 }); return;
  }
  const b = body(w / 2 + 3, 14, v === 4 ? 88 : 95, w, W - w - 8);
  topRound(R, 4, big ? 6 : 3, w * 1.12, big ? 7 : 10);
  if (v === 3) {
    R.part(b.strip(0, 1, -0.5, 0.5), '#22302f', { d: 0 }); rounds(R, b, 0.05, 0.9, -0.36, 0.4, big ? 11 : 8);
    R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 5, alpha: 0.42, hw: 1.3 }); R.fill(b.strip(0.06, 0.9, -0.42, -0.3), '#ffffff', { a: 0.35 }); R.part(b.strip(0.74, 0.8, -0.38, 0.42), t2, { d: 1, line: false }); plate(R, b, shade(col, -0.4)); return;
  }
  R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 7, hw: 1.3 });
  if (v === 0) { R.line(P().m(...b.at(0.1, -0.2)).q(...b.at(0.5, -0.17), ...b.at(0.9, -0.2)).m(...b.at(0.1, 0.12)).q(...b.at(0.5, 0.14), ...b.at(0.9, 0.12)), OUTLINE, 1.4, { a: 0.55 }); ribs(R, b, seq(0.3, 0.8, big ? 6 : 4), -0.14, 0.42, col); R.fill(P().circ(...b.at(0.13, 0.22), 2.4), HOLE); }
  if (v === 1) { ribs(R, b, seq(0.5, 0.86, big ? 6 : 4), -0.4, 0.4, col); R.part(b.strip(0.12, 0.44, -0.14, 0.2), '#141b1a', { d: 0, inset: true, hl: 0.4 }); rounds(R, b, 0.13, 0.43, -0.1, 0.16, big ? 5 : 3, t2); }
  if (v === 2) { const s = P(); for (const t of seq(0.18, 0.82, big ? 6 : 4)) for (const q of [-0.24, 0.2]) s.poly([...b.at(t - 0.045, q - 0.15), ...b.at(t - 0.045, q + 0.15), ...b.at(t + 0.045, q + 0.15), ...b.at(t + 0.045, q - 0.15)]); R.part(s, t2, { d: 1.6, inset: true, line: false, out: false }); }
  if (v === 4) { ribs(R, b, seq(0.18, 0.74, big ? 8 : 6), -0.38, 0.4, col); R.part(b.strip(0.8, 0.97, -0.58, 0.58), C.rubber, { d: 3 }); loop(R, b, t2); } else plate(R, b, v === 1 ? shade(col, 0.1) : C.gunD);
} };
// straight box magazines of the big calibers, v: 0 ribbed steel · 1 round holes · 2 light, skeleton · 3 pull tab · 4 low sniper box ·
// 5 polymer with a side window
D.pa_magb = { w: 72, h: 100, v: 6, minW: 45, maxW: 92, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.gun, C.steelD, C.steel, C.tan, C.gun, C.poly][v]), t2 = tintOr(o.tint2, [C.steelD, C.brass, C.brass, C.flare, C.steel, C.brass][v]), big = W < 56;
  if (v === 4) {
    const w = W - 14, b = body(w / 2 + 3, 32, 86, w, 0, 7);
    topRound(R, 5, 14, w * 1.04, 11, t2 === C.steel ? C.copper : t2); topRound(R, 8, 23, w * 0.98, 10, t2 === C.steel ? C.copper : t2);
    R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 8, hw: 1.3 }); R.part(b.strip(0.2, 0.76, -0.34, 0.36), shade(col, -0.1), { d: 3, inset: true }); mark(R, o.mark, ...b.at(0.48, 0), 11, shade(col, 0.5), { a: 0.9 }); plate(R, b, C.gunD, 0.92, 0.06, 0.14); return;
  }
  const w = Math.min(52, W * 0.72), ln = Math.min(11, W - w - 6), ox = (W - w - ln) / 2 - 2, b = body(ox + w / 2, 15, v === 3 ? 87 : 95, w, 0, ln);
  topRound(R, ox + 1, 4, w * 1.14, big ? 8 : 10);
  if (v === 2) R.part(b.strip(0, 1, -0.5, 0.5), '#1c2625', { d: 0 }); 
  if (v === 2) { rounds(R, b, 0.06, 0.9, -0.38, 0.4, big ? 10 : 7, t2); const f = b.strip(0, 1, -0.5, 0.5); for (const [a, c] of big ? [[0.1, 0.34], [0.42, 0.62], [0.7, 0.88]] : [[0.12, 0.46], [0.56, 0.87]]) f.poly([...b.at(a, -0.3), ...b.at(c, -0.3), ...b.at(c, 0.32), ...b.at(a, 0.32)]); R.part(f, col, { d: 4, hw: 1.3 }); plate(R, b, C.gunD); return; }
  R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 8, hw: 1.3 });
  if (v === 0) { ribs(R, b, seq(0.22, 0.84, big ? 8 : 5), -0.38, 0.4, col, 1.6); R.part(b.strip(0.02, 0.13, -0.5, 0.5), t2, { d: 2 }); }
  if (v === 1) { R.line(P().m(...b.at(0.08, 0.26)).l(...b.at(0.9, 0.26)), OUTLINE, 1.2, { a: 0.5 }); const s = P(), z = P(); for (const t of seq(0.18, 0.8, big ? 6 : 4)) { s.circ(...b.at(t, -0.12), w * 0.13); z.circ(...b.at(t, -0.12), w * 0.085); } cut(R, s); R.fill(z, t2); }
  if (v === 3) { const s = P(); for (const t of seq(0.16, 0.7, big ? 5 : 3)) s.poly([...b.at(t, -0.36), ...b.at(t + 0.09, 0), ...b.at(t, 0.36), ...b.at(t + 0.06, 0.36), ...b.at(t + 0.15, 0), ...b.at(t + 0.06, -0.36)]); R.fill(s, shade(col, -0.45), { a: 0.8 }); R.part(b.strip(0.82, 0.98, -0.57, 0.57), C.rubber, { d: 3 }); loop(R, b, t2, 5.5); return; }
  if (v === 5) { R.part(b.strip(0.12, 0.84, 0.02, 0.3), '#141b1a', { d: 0, inset: true, hl: 0.4 }); rounds(R, b, 0.13, 0.83, 0.05, 0.27, big ? 9 : 6, t2); ribs(R, b, seq(0.2, 0.8, 4), -0.4, -0.12, col); }
  plate(R, b, C.gunD);
} };
// pistol magazines, v: 0 plain with count holes · 1 bumper foot · 2 long · 3 clear · 4 finger hook · 5 loop · 6 nickel, small
D.pa_magp = { w: 60, h: 100, v: 7, minW: 45, maxW: 70, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.gun, C.gun, C.steelD, '#8d9a92', C.steel, C.poly, C.steelL][v]), t2 = tintOr(o.tint2, [C.brass, C.rust, C.brass, C.brass, C.rubber, C.flare, C.brass][v]), big = W < 52;
  const w = big ? 27 : v === 6 ? 32 : 38, end = v === 5 ? 86 : v === 1 ? 84 : v === 6 ? 84 : 92, b = body(W - w / 2 - 5, 16, end, w, 0, -Math.min(17, W - w - 9));
  const rx = W - w - 7; R.part(P().rp([rx + w * 0.55, 5, rx + w * 0.9, 6, rx + w * 1.12, 10, rx + w * 0.9, 14, rx + w * 0.55, 15], [1, 3, 3, 3, 1]), C.copper, { d: 2 }); R.part(P().rr(rx, 5, w * 0.62, 10, 1.5), C.brass, { d: 3, hw: 0.8 });
  if (v === 3) { R.part(b.strip(0, 1, -0.5, 0.5), '#22302f', { d: 0 }); rounds(R, b, 0.03, 0.88, -0.36, 0.38, big ? 11 : 8, t2); R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 4, alpha: 0.4, hw: 1.3 }); R.fill(b.strip(0.05, 0.88, -0.42, -0.28), '#ffffff', { a: 0.35 }); plate(R, b, C.gunD, 0.92, 0.12, 0.11); return; }
  R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 6, hw: 1.3 });
  if (v === 5) ribs(R, b, seq(0.2, 0.7, 5), -0.36, 0.36, col);
  else { const s = P(), z = P(); for (const t of seq(0.2, 0.8, big ? 8 : v === 6 ? 4 : 5)) { s.circ(...b.at(t, 0.12), big ? 3 : 3.8); z.circ(...b.at(t, 0.12), big ? 1.9 : 2.5); } cut(R, s); R.fill(z, t2 === C.rust || t2 === C.rubber || v === 1 || v === 4 ? C.brass : t2); R.line(P().m(...b.at(0.06, -0.24)).l(...b.at(0.92, -0.24)), OUTLINE, 1.1, { a: 0.45 }); }
  if (v === 1) R.part(P().rp([...b.at(0.94, -0.66), ...b.at(0.94, 0.62), ...b.at(1.2, 0.66), ...b.at(1.2, -0.7)], 4), t2, { d: 4, hw: 1.2 });
  else if (v === 4) R.part(P().rp([...b.at(0.9, -0.6), ...b.at(0.9, 0.5), ...b.at(0.84, 0.95), ...b.at(0.98, 1.05), ...b.at(1.09, 0.6), ...b.at(1.09, -0.6)], 3), t2, { d: 4, hw: 1.2 });
  else if (v === 5) { R.part(b.strip(0.86, 1, -0.6, 0.6), C.rubber, { d: 3 }); loop(R, b, t2); }
  else if (v === 2) { R.part(b.strip(0.44, 0.54, -0.6, 0.6), C.rubber, { d: 3 }); plate(R, b, C.gunD, 0.94, 0.12, 0.07); } else plate(R, b, v === 6 ? shade(col, -0.2) : C.gunD, 0.92, 0.14, 0.11);
} };
// magazines of submachine guns, v: 0 straight stick · 1 slight curve · 2 clear and fat · 3 two in a clamp · 4 pull tab · 5 oblique ribs
D.pa_mags = { w: 52, h: 100, v: 6, minW: 42, maxW: 62, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.gun, C.steelD, '#7d8c93', C.gun, C.ranger, C.poly][v]), t2 = tintOr(o.tint2, [C.steelD, C.brass, C.flare, C.steel, C.flare, C.brass][v]), big = W < 49;
  const tr = (x, w) => { R.part(P().ell(x + w * 0.78, 9, w * 0.3, 4.6), C.copper, { d: 2 }); R.part(P().rr(x, 4.4, w * 0.74, 9.2, 1.5), C.brass, { d: 3, hw: 0.8 }); };
  if (v === 3) {
    const w = W * 0.38, a = body(w / 2 + 2, 14, 94, w), b = body(W - w / 2 - 3, 22, 98, w); tr(2, w);
    for (const q of [a, b]) { R.part(q.strip(0, 1, -0.5, 0.5), col, { d: 5, hw: 1.2 }); ribs(R, q, [0.14, 0.24, 0.7, 0.8], -0.3, 0.34, col); plate(R, q, C.gunD, q === a ? 0.94 : -0.02, 0.1, 0.07); }
    R.part(P().rr(0, 44, W, 17, 3), t2, { d: 4, ao: 0.4 }); screw(R, W / 2, 52.5, 4.4, C.steelL); return;
  }
  const w = v === 2 ? W * 0.66 : W * (big ? 0.54 : 0.6), b = v === 1 ? body(w / 2 + 3, 14, 95, w, W - w - 9) : body(w / 2 + (v === 4 || v === 0 ? 5 : 3), 14, v === 4 ? 87 : 95, w, 0, v === 5 ? W - w - 8 : 3);
  tr(b.at(0, -0.5)[0], w);
  if (v === 2) { R.part(b.strip(0, 1, -0.5, 0.5), '#1e2a2c', { d: 0 }); rounds(R, b, 0.03, 0.9, -0.38, 0, big ? 12 : 9); rounds(R, b, 0.07, 0.94, 0.04, 0.4, big ? 12 : 9); R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 4, alpha: 0.35, hw: 1.3 }); R.fill(b.strip(0.04, 0.9, -0.42, -0.3), '#ffffff', { a: 0.35 }); plate(R, b, t2); return; }
  R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 6, hw: 1.3 });
  if (v === 0) { ribs(R, b, seq(0.16, 0.86, big ? 11 : 8), -0.36, 0.36, col); R.part(b.strip(0, 0.08, -0.5, 0.5), t2, { d: 2 }); }
  if (v === 1) { const s = P(), z = P(); for (const t of seq(0.16, 0.82, big ? 8 : 6)) { s.circ(...b.at(t, 0.05), w * 0.15); z.circ(...b.at(t, 0.05), w * 0.1); } cut(R, s); R.fill(z, t2); }
  if (v === 5) { const s = P(); for (const t of seq(0.14, 0.8, big ? 8 : 6)) s.poly([...b.at(t, -0.4), ...b.at(t - 0.05, 0.4), ...b.at(t - 0.01, 0.4), ...b.at(t + 0.04, -0.4)]); R.fill(s, shade(col, 0.4), { a: 0.7 }); }
  if (v === 4) { R.line(P().m(...b.at(0.1, -0.18)).l(...b.at(0.78, -0.18)).m(...b.at(0.1, 0.2)).l(...b.at(0.78, 0.2)), OUTLINE, 1.4, { a: 0.5 }); R.fill(b.strip(0.3, 0.42, -0.5, 0.5), t2, { a: 0.85 }); R.part(b.strip(0.82, 0.98, -0.62, 0.62), C.rubber, { d: 3 }); loop(R, b, t2); } else plate(R, b, C.gunD);
} };
// drums, v: 0 stamped, spokes · 1 double · 2 clear lid · 3 on a long neck (pistols, submachine guns) · 4 snail · 5 for shells
D.pa_drum = { w: 92, h: 100, v: 6, minW: 45, maxW: 100, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, [C.steelD, C.steelD, C.brass, C.steelD, C.brass, '#a6402f'][v]);
  const neck = (x, y0, y1, w, lean = 0) => { topRound(R, x - w / 2, y0 - 10, w * 1.14, 9.5); const b = body(x, y0, y1, w, 0, lean); R.part(b.strip(0, 1, -0.5, 0.5), shade(col, 0.05), { d: 5 }); ribs(R, b, seq(0.25, 0.8, 3), -0.34, 0.34, col); return b; };
  const ringOf = (cx, cy, r, rr, n, c, a0 = 0) => { const s = P(); for (let i = 0; i < n; i++) s.circ(cx + r * Math.cos(a0 + i * TAU / n), cy + r * Math.sin(a0 + i * TAU / n), rr); R.fill(s, c); };
  if (v === 1) {
    neck(W / 2, 13, 58, W * 0.24); const r = W * 0.265;
    for (const x of [r + 1, W - r - 1]) { R.part(P().circ(x, 68, r), col, { d: 7, hw: 1.4 }); R.part(P().circ(x, 68, r * 0.7), shade(col, -0.12), { d: 3, inset: true }); const s = P(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; s.m(x + r * 0.3 * Math.cos(a), 68 + r * 0.3 * Math.sin(a)).l(x + r * 0.62 * Math.cos(a), 68 + r * 0.62 * Math.sin(a)); } R.line(s, OUTLINE, 1.5, { a: 0.6 }); R.part(P().circ(x, 68, r * 0.24), t2, { d: 2 }); }
    return;
  }
  if (v === 3) {
    const r = Math.min(W / 2 - 2, 25), b = neck(W / 2 + 6, 12, 60, W * 0.42, -8); void b;
    R.part(P().circ(W / 2, 73, r), col, { d: 7, hw: 1.4 }); R.part(P().circ(W / 2, 73, r * 0.74), shade(col, -0.14), { d: 3, inset: true }); ringOf(W / 2, 73, r * 0.52, r * 0.12, 8, C.brass); R.part(P().circ(W / 2, 73, r * 0.26), t2, { d: 2 }); return;
  }
  const cx = W / 2, cy = 62, r = Math.min(37, W / 2 - 2);
  if (v === 4) {
    neck(cx + r * 0.62, 13, 56, W * 0.28); R.part(P().m(cx + r, cy).e(cx, cy, r, r, 0, HP * 3).l(cx + r * 0.3, cy - r).l(cx + r, cy - r * 0.2).z(), col, { d: 8, hw: 1.4 });
    const s = P().m(cx + r * 0.74, cy - 4); for (let i = 1; i <= 40; i++) { const a = i * 0.27 - 0.1, q = r * (0.76 - i * 0.0145); s.l(cx + q * Math.cos(a), cy + q * Math.sin(a)); } R.line(s, OUTLINE, 5, { a: 0.75 }); R.line(s, t2, 2.6, { dash: [R.u * 2, R.u * 1.3], cap: 'butt' }); R.part(P().circ(cx, cy, r * 0.17), C.steel, { d: 2 }); return;
  }
  if (v === 5) { const x = cx - 14; R.part(P().rr(x + 22, 4, 9, 13, 1.5), C.brass, { d: 2 }); R.part(P().rr(x - 6, 4, 29, 13, 3), t2, { d: 4 }); R.part(P().rr(x - 8, 15, 42, 30, 3), shade(col, 0.05), { d: 5 }); }
  else neck(cx, 13, 40, W * 0.34);
  R.part(P().circ(cx, cy, r), col, { d: 9, hw: 1.5 });
  if (v === 0) { R.part(P().circ(cx, cy, r * 0.8), shade(col, 0.06), { d: 4, inset: true }); const s = P(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; s.m(cx + r * 0.34 * Math.cos(a), cy + r * 0.34 * Math.sin(a)).l(cx + r * 0.72 * Math.cos(a), cy + r * 0.72 * Math.sin(a)); } R.line(s, OUTLINE, 2, { a: 0.55 }); R.part(P().circ(cx, cy, r * 0.26), t2, { d: 3 }); R.part(P().rp([cx - 2, cy - 4, cx + r * 0.5, cy + 6, cx + r * 0.46, cy + 12, cx - 3, cy + 3], 1.5), C.steel, { d: 1.5 }); }
  if (v === 2) { R.part(P().circ(cx, cy, r * 0.86), '#1b2827', { d: 4, inset: true }); ringOf(cx, cy, r * 0.68, r * 0.115, 15, t2); ringOf(cx, cy, r * 0.68, r * 0.05, 15, C.copper); ringOf(cx, cy, r * 0.42, r * 0.1, 9, t2, 0.2); R.fill(P().m(cx - r * 0.7, cy - r * 0.1).q(cx - r * 0.6, cy - r * 0.7, cx, cy - r * 0.76).q(cx - r * 0.4, cy - r * 0.5, cx - r * 0.5, cy - r * 0.05).z(), '#ffffff', { a: 0.3 }); R.part(P().circ(cx, cy, r * 0.2), C.steelD, { d: 2 }); }
  if (v === 5) { R.part(P().circ(cx, cy, r * 0.84), '#1b2827', { d: 4, inset: true }); ringOf(cx, cy, r * 0.6, r * 0.2, 8, t2, 0.2); ringOf(cx, cy, r * 0.6, r * 0.1, 8, C.brass, 0.2); R.part(P().circ(cx, cy, r * 0.22), C.steelD, { d: 2 }); }
} };
// shotguns: tube extensions, v: 0 with nut and clamp · 1 spring showing · 2 long carbon tube · 3 loader with shells inside
D.pa_tube = { w: 215, h: 84, v: 4, minW: 180, maxW: 335, draw(R, W, H, o) {
  const v = o.v, cy = 42, col = tintOr(o.tint, [C.gun, C.steel, '#3a3f42', '#7d8c93'][v]), t2 = tintOr(o.tint2, [C.steelD, C.flare, '#c4702f', '#a6402f'][v]), x1 = W - 14;
  if (v === 3) {
    R.part(seg(16, x1, cy, 26), '#1d2828', { d: 0 }); const n = Math.floor((x1 - 40) / 33);
    for (let i = 0; i < n; i++) { const x = 30 + i * 33; R.part(P().rr(x, cy - 18, 9, 36, 1), C.brass, { d: 3, line: false, out: false }); R.part(P().rr(x + 9, cy - 17, 20, 34, 2), t2, { ...CYL, out: false }); }
    R.part(seg(16, x1, cy, 26), col, { d: 0, alpha: 0.28, hw: 1.2 }); R.fill(P().rr(24, cy - 20, x1 - 40, 6, 3), '#ffffff', { a: 0.4 }); round(R, 8, 26, cy, 29, 29, C.rubber); R.part(P().ell(x1, cy, 8, 26), C.steelD, { d: 4 }); return;
  }
  if (v === 1) {
    const s = P(); for (let x = 12; x < W * 0.42; x += 11) s.m(x, cy + 16).l(x + 6, cy - 16).l(x + 11, cy + 16); R.line(s, OUTLINE, 5, { a: 0.9 }); R.line(s, C.steelL, 2.6);
    round(R, W * 0.28, W * 0.38, cy, 19, 19, t2); round(R, W * 0.4, x1, cy, 25, 25, col); knurl(R, W * 0.38, W * 0.38 + 18, cy, 28, C.steelD); R.part(P().ell(x1, cy, 7.5, 25), shade(col, 0.1), { d: 4 }); arcs(R, [x1 - 10], cy, 25); return;
  }
  thread(R, 8, 26, cy, 20); knurl(R, 24, 48, cy, 29, v ? C.steelD : t2); const b = round(R, 46, x1, cy, 24, 24, col);
  if (v === 2) { const s = P(); for (let x = 30; x < x1; x += 13) s.m(x, cy + 24).l(x + 26, cy - 24).m(x + 26, cy + 24).l(x, cy - 24); R.line(s, '#7a858a', 0.9, { a: 0.5, clip: b }); R.fill(band(60, 70, cy, 24), t2); R.fill(band(x1 - 24, x1 - 8, cy, 24), t2); }
  else { R.part(P().rr(W * 0.56, 4, 22, 70, 5), t2, { d: 5, ao: 0.4 }); screw(R, W * 0.56 + 11, 64, 5, C.steelL); arcs(R, [x1 - 14, x1 - 8], cy, 24); cut(R, P().ell(78, cy - 2, 5, 5).ell(100, cy - 2, 5, 5)); }
  R.part(P().ell(x1, cy, 7.2, 24), shade(col, 0.12), { d: 4 }); R.part(P().ell(x1 + 1, cy, 3, 10), C.steelD, { d: 2 });
} };
// shell boxes, v: 0 steel with a window · 1 polymer, curved · 2 pull loop
D.pa_magsg = { w: 74, h: 100, v: 3, minW: 46, maxW: 76, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.gun, C.poly, C.slate][v]), t2 = tintOr(o.tint2, '#a6402f'), big = W < 58, w = Math.min(56, W * 0.78), ln = Math.min(v === 1 ? 17 : 10, W - w - 7);
  const b = v === 1 ? body(w / 2 + 2, 20, 95, w, ln) : body(w / 2 + 3, 20, v === 2 ? 87 : 95, w, 0, ln);
  R.part(P().rr(3, 5, 9, 14, 1.5), C.brass, { d: 2 }); R.part(P().rr(11, 5.5, w * 0.82, 13, [1, 5, 5, 1]), t2, { d: 4 });
  R.part(b.strip(0, 1, -0.5, 0.5), col, { d: 8, hw: 1.4 });
  const win = b.strip(0.12, v === 2 ? 0.74 : 0.86, -0.32, 0.34), n = big ? 6 : 4, e = v === 2 ? 0.73 : 0.85; R.part(win, '#141b1a', { d: 0, inset: true, hl: 0.4 });
  const s = P(), z = P(); for (let i = 0; i < n; i++) { const t = 0.13 + (e - 0.13) * (i + 0.5) / n, d = (e - 0.13) / n * 0.42; s.poly([...b.at(t - d, -0.14), ...b.at(t - d, 0.31), ...b.at(t + d, 0.31), ...b.at(t + d, -0.14)]); z.poly([...b.at(t - d, -0.3), ...b.at(t - d, -0.15), ...b.at(t + d, -0.15), ...b.at(t + d, -0.3)]); }
  R.fill(s, t2); R.fill(z, C.brass); if (v === 0) R.part(b.strip(0.46, 0.53, -0.5, 0.5), col, { d: 1.5 }); if (v === 1) R.fill(b.strip(0.12, 0.86, -0.04, 0.04), shade(col, 0.05));
  if (v === 2) { R.part(b.strip(0.82, 0.98, -0.56, 0.56), C.rubber, { d: 3 }); loop(R, b, C.flare, 5.5); } else plate(R, b, C.gunD);
} };
// belt containers of machine guns, v: 0 steel box · 1 soft pouch · 2 polymer half drum · 3 twin box
D.pa_belt = { w: 108, h: 100, v: 4, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.olive, C.ranger, C.gun, C.steelD][v]), t2 = tintOr(o.tint2, C.steelD);
  const s = P(), z = P(), l = P(); // the belt hangs out at the top left
  for (let i = 0; i < 6; i++) { const x = 60 - i * 9.4, y = 10 + (i > 2 ? (i - 2) * (i - 2) * 2.2 : 0); s.rr(x, y + 9, 7, 21, 1.5); z.poly([x + 0.8, y + 10, x + 3.5, y, x + 6.2, y + 10]); l.rect(x - 1.8, y + 18, 9.4, 5); }
  R.part(z, C.copper, { d: 1.5 }); R.part(s, C.brass, { d: 2.4, hw: 0.8 }); R.part(l, C.steelD, { d: 1, hw: 0.6 });
  if (v === 0) {
    R.part(P().rr(10, 34, 90, 62, 5), col, { d: 9, hw: 1.4 }); R.part(P().rr(5, 28, 100, 14, 4), shade(col, 0.08), { d: 4 }); R.part(P().rr(80, 34, 14, 24, 3), t2, { d: 3 }); R.line(P().rr(20, 52, 52, 34, 3), OUTLINE, 1.1, { a: 0.45 }); mark(R, o.mark || 'star', 46, 69, 12, shade(col, 0.55), { a: 0.85 });
  } else if (v === 1) {
    const b = R.part(P().rp([12, 36, 98, 34, 102, 84, 88, 97, 22, 97, 6, 84], [8, 8, 14, 16, 16, 14]), col, { d: 10, hw: 1.4 }); R.part(P().rp([8, 32, 102, 30, 102, 46, 8, 48], 4), shade(col, -0.12), { d: 4 });
    for (const x of [26, 72]) { R.part(P().rr(x, 34, 11, 46, 2), t2, { d: 3 }); R.part(P().rr(x - 2, 62, 15, 10, 2), C.rubber, { d: 2 }); } R.line(P().m(14, 86).q(54, 94, 94, 86), 'rgba(240,232,210,1)', 0.9, { a: 0.4, dash: [4, 3], clip: b });
  } else if (v === 2) {
    R.part(P().m(6, 36).l(102, 36).l(102, 56).c(102, 110, 6, 110, 6, 56).z(), col, { d: 10, hw: 1.4 }); R.part(P().rr(2, 30, 104, 13, 4), shade(col, 0.08), { d: 4 });
    const w = R.part(P().m(24, 54).l(84, 54).c(84, 92, 24, 92, 24, 54).z(), '#182322', { d: 3, inset: true }), q = P(); for (let y = 58; y < 84; y += 8) for (let x = 28 + (y % 16 ? 4 : 0); x < 82; x += 9) q.circ(x, y, 3.3); R.fill(q, C.brass, { clip: w }); R.fill(P().poly([34, 54, 48, 54, 36, 80, 28, 72]), '#ffffff', { a: 0.25, clip: w });
  } else {
    R.part(P().rr(4, 40, 46, 56, 5), shade(col, -0.05), { d: 7, hw: 1.3 }); R.part(P().rr(56, 34, 48, 62, 5), col, { d: 8, hw: 1.3 }); R.part(P().rr(44, 54, 18, 24, 3), t2, { d: 3 });
    for (const x of [12, 65]) { R.part(P().rr(x, 58, 28, 28, 3), shade(col, -0.12), { d: 2, inset: true }); } mark(R, 'tri', 26, 72, 8, t2 === C.steelD ? C.flare : t2); mark(R, 'tri', 79, 72, 8, t2 === C.steelD ? C.flare : t2); R.part(P().rr(58, 29, 44, 10, 3), shade(col, 0.1), { d: 3 });
  }
} };

// ----- lights and lasers ---------------------------------------------------------------------------
/** Lit lamp glass at the right end with a short beam. */
function lamp(R, x, y, r, ring, W, col = WARM) {
  R.fill(P().poly([x, y - r * 0.8, W, y - r * 1.25, W, y + r * 1.25, x, y + r * 0.8]), col, { a: 0.2 }); R.glow(x, y, r * 1.9, col, 0.5);
  R.part(P().ell(x, y, r * 0.38, r), ring, { d: 2, hl: 0.7 }); R.fill(P().ell(x + 0.5, y, (r - 3.4) * 0.38, r - 3.4), col); R.fill(P().ell(x + 0.5, y, r * 0.13, r * 0.38), '#fffbe8');
}
function beam(R, x, y, W, col, w = 1.8) { R.line(P().m(x, y).l(W, y), col, w * 2.6, { a: 0.25, cap: 'butt' }); R.line(P().m(x, y).l(W - 1, y), col, w, { cap: 'butt' }); R.fill(P().circ(x, y, 3.6), '#fff0dc', { a: 0.9 }); }
const clampFoot = (R, x, y, w, h, col = C.gunD) => { R.part(P().rp([x, y, x + w, y, x + w + 4, y + h, x - 4, y + h], 2), col, { d: 3 }); R.line(P().m(x, y + h * 0.55).l(x + w, y + h * 0.55), OUTLINE, 1.2, { a: 0.55 }); };
// lights, v: 0 torch in a ring · 1 block below a pistol · 2 right-angle head · 3 twin head · 4 work lamp · 5 slim stick with a wire · 6 small button lamp
D.pa_light = { w: 100, h: 84, v: 7, minW: 100, maxW: 200, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, [C.gun, C.poly, C.olive, C.gun, C.rust, C.steelD, C.poly][v]), t2 = tintOr(o.tint2, C.steelD), x1 = W - 14;
  if (v === 0) {
    clampFoot(R, W * 0.34, 54, W * 0.26, 26); knurl(R, 6, 20, 36, 14, t2); round(R, 18, x1 - 26, 36, 17, 17, col); const s = P(); for (const y of [26, 33, 40, 47]) s.m(26, y).l(x1 - 34, y); R.line(s, OUTLINE, 0.9, { a: 0.4 });
    round(R, x1 - 28, x1 - 16, 36, 17, 27, col); round(R, x1 - 17, x1, 36, 27, 27, col); arcs(R, [x1 - 9], 36, 27); R.part(band(W * 0.38, W * 0.38 + 14, 36, 20), t2, { d: 3 }); lamp(R, x1, 36, 27, col, W);
  } else if (v === 1) {
    rail(R, 12, 74, 8, 12, t2); R.part(P().rp([6, 18, 62, 18, 62, 70, 20, 70, 6, 58], [3, 2, 2, 4, 4]), col, { d: 7, hw: 1.3 }); R.part(P().rr(10, 34, 14, 14, 4), t2, { d: 3 }); R.fill(P().rect(32, 30, 20, 3).rect(32, 37, 20, 3).rect(32, 44, 20, 3), OUTLINE, { a: 0.55 }); round(R, 60, x1 - 4, 46, 27, 30, col); lamp(R, x1 - 4, 46, 30, col, W);
  } else if (v === 2) {
    R.part(P().rr(20, 26, 30, 56, 6), col, { d: 7, hw: 1.3 }); R.part(P().rr(17, 72, 36, 10, 3), t2, { d: 3 }); R.part(P().rp([14, 10, 26, 2, 62, 2, 62, 46, 14, 46], [6, 6, 2, 3, 5]), col, { d: 7, hw: 1.3 }); R.part(P().rr(24, 52, 9, 16, 4), t2, { d: 2 }); round(R, 60, x1 - 6, 26, 21, 25, shade(col, -0.1)); lamp(R, x1 - 6, 26, 25, C.gunD, W);
    R.part(P().rr(4, 34, 16, 24, 3), C.steelD, { d: 3 });
  } else if (v === 3) {
    clampFoot(R, 26, 2, 34, 18); R.part(P().rr(14, 18, 48, 62, 6), col, { d: 7, hw: 1.3 }); R.fill(P().rect(22, 26, 5, 46).rect(32, 26, 5, 46), OUTLINE, { a: 0.5 });
    for (const y of [32, 66]) { round(R, 54, x1 - 4, y, 14, 17, col); lamp(R, x1 - 4, y, 17, t2, W); }
  } else if (v === 4) {
    R.tube(P().m(14, 26).c(14, 2, 44, 2, 46, 22), C.steelD, 5); R.part(P().rr(6, 26, 48, 50, 7), col, { d: 8, hw: 1.3 }); R.part(P().rr(14, 40, 22, 14, 3), t2, { d: 2 }); round(R, 50, x1 - 8, 46, 24, 38, shade(col, 0.1)); lamp(R, x1 - 8, 46, 37, C.steel, W);
  } else if (v === 5) {
    R.tube(P().m(18, 32).c(4, 40, 4, 62, 24, 66).c(40, 69, 44, 76, 60, 74), C.rubber, 4); R.part(P().rr(56, 66, 32, 14, 4), t2, { d: 3 }); round(R, 14, 28, 28, 11, 11, t2); round(R, 26, x1 - 14, 28, 14, 14, col); clampFoot(R, 34, 40, 20, 14); round(R, x1 - 16, x1, 28, 18, 18, col); arcs(R, [36, 42, 48], 28, 14); lamp(R, x1, 28, 18, col, W);
  } else {
    clampFoot(R, 24, 2, 40, 18); R.part(P().rr(16, 18, 56, 54, 14), col, { d: 8, hw: 1.3 }); R.part(P().rr(8, 36, 14, 18, 4), t2, { d: 3 }); R.part(P().circ(46, 45, 22), t2, { d: 3 }); R.fill(P().circ(46, 45, 17.5), WARM); R.fill(P().circ(46, 45, 8), '#fffbe8'); R.glow(46, 45, 44, WARM, 0.5); R.fill(P().rr(80, 38, 14, 4, 2).poly([77, 26, 89, 18, 91, 21, 79, 30]).poly([79, 58, 91, 66, 89, 69, 77, 62]), WARM, { a: 0.8 });
  }
} };
// lasers, v: 0 box · 1 tube in a clamp · 2 hugs the trigger guard · 3 cube · 4 set in a sight rail
D.pa_laser = { w: 100, h: 80, v: 5, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.flare);
  if (v === 0) {
    clampFoot(R, 18, 56, 40, 20); R.part(P().rp([4, 16, 64, 16, 72, 24, 72, 58, 4, 58], [5, 3, 3, 3, 5]), col, { d: 8, hw: 1.4 }); R.part(P().rr(12, 8, 22, 12, 3), C.steelD, { d: 3 }); R.fill(P().rr(12, 28, 30, 18, 2), shade(col, 0.45), { a: 0.6 }); mark(R, 'warn', 27, 37, 7, OUTLINE); R.part(P().rr(68, 26, 11, 22, 3), C.steelD, { d: 3 }); beam(R, 79, 37, W, t2);
  } else if (v === 1) {
    clampFoot(R, 24, 50, 30, 26); round(R, 6, 18, 34, 18, 18, t2); round(R, 16, 68, 34, 20, 20, col); round(R, 64, 78, 34, 13, 13, C.steelD); R.part(band(28, 44, 34, 23), C.steelD, { d: 3 }); screw(R, 34, 34, 4.4, C.steelL); arcs(R, [54, 60], 34, 20); beam(R, 80, 34, W, t2);
  } else if (v === 2) {
    R.part(P().rp([6, 8, 78, 8, 78, 34, 58, 38, 58, 72, 12, 72, 6, 62], [4, 4, 3, 6, 6, 6, 3]).rr(20, 40, 28, 22, 8, true), col, { d: 6, hw: 1.4 }); R.part(P().rr(14, 14, 18, 12, 4), t2, { d: 3 }); screw(R, 46, 21, 4.4); R.part(P().rr(74, 13, 9, 16, 3), C.steelD, { d: 2 }); beam(R, 83, 21, W, t2);
  } else if (v === 3) {
    rail(R, 12, 64, 8, 12, C.steelD); R.part(P().rr(8, 18, 58, 52, 9), col, { d: 8, hw: 1.4 }); R.part(P().circ(28, 44, 11), C.steelD, { d: 3 }); R.line(P().m(28, 37).l(28, 46), OUTLINE, 1.6, { a: 0.7 }); R.part(P().circ(58, 44, 11), C.gunD, { d: 3 }); R.fill(P().circ(58, 44, 5.5), t2); beam(R, 60, 44, W, t2, 2.2);
  } else {
    R.part(P().rp([2, 40, 76, 40, 76, 62, 2, 62], 3), col, { d: 5, hw: 1.3 }); rail(R, 4, 74, 30, 12, col); R.part(P().rr(14, 62, 12, 12, 2), C.steelD, { d: 3 }); R.part(P().rr(52, 62, 12, 12, 2), C.steelD, { d: 3 }); R.fill(P().rr(12, 47, 40, 6, 3), t2, { a: 0.75 }); beam(R, 77, 51, W, t2, 2.2);
  }
} };
// light and laser, v: 0 pistol block · 1 flat box with knobs · 2 torch over a laser box · 3 box with a wired pad
D.pa_combo = { w: 100, h: 88, v: 4, minW: 100, maxW: 200, draw(R, W, H, o) {
  const v = o.v, col = tintOr(o.tint, C.gun), t2 = tintOr(o.tint2, C.flare), x1 = W - 14;
  if (v === 0) {
    rail(R, 10, 70, 2, 11, C.steelD); R.part(P().rp([4, 12, 64, 12, 64, 84, 20, 84, 4, 70], [3, 2, 2, 4, 5]), col, { d: 8, hw: 1.3 }); R.part(P().rr(10, 28, 13, 13, 4), C.steelD, { d: 2 }); R.fill(P().rect(30, 26, 24, 3).rect(30, 33, 24, 3), OUTLINE, { a: 0.55 }); round(R, 62, x1 - 2, 36, 21, 24, col); lamp(R, x1 - 2, 36, 24, col, W); R.part(P().rr(56, 64, 18, 16, 3), C.steelD, { d: 3 }); beam(R, 74, 72, W, t2);
  } else if (v === 1) {
    clampFoot(R, 20, 66, x1 - 50, 18); R.part(P().rp([4, 20, x1 - 14, 20, x1 - 8, 26, x1 - 8, 68, 4, 68], 4), col, { d: 8, hw: 1.4 }); R.part(P().rr(14, 8, 18, 15, 3), C.steelD, { d: 4 }); R.part(P().rr(40, 8, 18, 15, 3), t2, { d: 4 }); R.fill(P().rr(12, 34, x1 - 42, 22, 2), shade(col, -0.35)); mark(R, o.mark || 'band', (x1 - 18) / 2, 45, 8, C.bone, { a: 0.7 });
    lamp(R, x1 - 8, 36, 14, C.steelD, W); beam(R, x1 - 6, 59, W, t2);
  } else if (v === 2) {
    round(R, 6, 18, 28, 13, 13, C.steelD); round(R, 16, x1 - 24, 28, 16, 16, col); round(R, x1 - 26, x1 - 2, 28, 16, 25, col); lamp(R, x1 - 2, 28, 25, col, W); R.part(P().rr(10, 48, x1 - 28, 28, 4), shade(col, -0.1), { d: 6, hw: 1.3 }); R.part(P().rr(24, 40, 14, 12, 2), C.steelD, { d: 2 }); R.part(P().rr(20, 56, 12, 12, 3), t2, { d: 2 }); beam(R, x1 - 18, 63, W, t2); clampFoot(R, 34, 74, 24, 11);
  } else {
    R.part(P().rr(4, 18, x1 - 18, 38, 5), col, { d: 8, hw: 1.4 }); R.part(P().rr(12, 6, 26, 15, 3), C.steelD, { d: 4 }); R.fill(P().rr(12, 28, 22, 16, 2), '#10201d'); R.fill(P().rect(15, 33, 4, 6).rect(22, 33, 4, 6), t2); R.tube(P().m(16, 56).c(12, 78, 34, 62, 44, 74), C.rubber, 4); R.part(P().rr(42, 67, x1 - 44, 18, 4), t2, { d: 4, tex: R.lod > 30 ? ribsTex : null });
    lamp(R, x1 - 12, 30, 12, C.steelD, W); beam(R, x1 - 12, 48, W, t2);
  }
} };
