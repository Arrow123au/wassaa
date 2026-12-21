// Tests for js/world/vis.js — run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visibilityPolygon, pointInPolygon, polygonArea, buildTileSegments } from '../js/world/vis.js';
import { makeRng } from '../js/core/util.js';

const OUT = new Float32Array(1 << 14);

/** Run visibilityPolygon on a list of [x0,y0,x1,y1] walls; returns { n, pts:[[x,y],...], area }. */
function vis(walls, ox = 0, oy = 0, R = 100, out = OUT) {
  const segs = Float32Array.from(walls.flat());
  const n = segs.length / 4;
  const idx = Int32Array.from({ length: n }, (_, i) => i);
  const c = visibilityPolygon(segs, idx, n, ox, oy, R, out);
  const pts = [];
  for (let i = 0; i < c; i++) pts.push([out[2 * i], out[2 * i + 1]]);
  return { n: c, pts, area: polygonArea(out, c) };
}

const near = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;
function assertPts(actual, expected, eps = 1e-3) {
  assert.equal(actual.length, expected.length, `point count ${JSON.stringify(actual)}`);
  for (let i = 0; i < expected.length; i++) {
    assert.ok(near(actual[i][0], expected[i][0], eps) && near(actual[i][1], expected[i][1], eps),
      `point ${i}: got ${actual[i]} expected ${expected[i]} in ${JSON.stringify(actual)}`);
  }
}

/** Angles (around the origin) are non-decreasing from -PI and every point lies inside the square. */
function assertSortedInSquare(res, ox, oy, R) {
  let prev = -Infinity;
  for (const [x, y] of res.pts) {
    assert.ok(Math.abs(x - ox) <= R + 1e-3 && Math.abs(y - oy) <= R + 1e-3, `point ${x},${y} outside square`);
    let a = Math.atan2(y - oy, x - ox);
    if (prev === -Infinity && a === Math.PI) a = -Math.PI; // a first vertex exactly on the west seam is the sweep start
    assert.ok(a >= prev - 1e-6, `angles not sorted: ${a} after ${prev}`);
    prev = a;
  }
}

test('empty input returns the clipped square', () => {
  const r = vis([], 10, 20, 50);
  assertPts(r.pts, [[-40, -30], [60, -30], [60, 70], [-40, 70]]);
  assert.ok(near(r.area, 100 * 100));
  // count 0 with a non-empty buffer, and segs = null
  assert.equal(visibilityPolygon(new Float32Array([1, 2, 3, 4]), new Int32Array([0]), 0, 0, 0, 10, OUT), 4);
  assert.equal(visibilityPolygon(null, null, 0, 0, 0, 10, OUT), 4);
});

test('single wall casts a shadow (exact vertices)', () => {
  const r = vis([[20, -10, 20, 10]]);
  assertPts(r.pts, [[-100, -100], [100, -100], [100, -50], [20, -10], [20, 10], [100, 50], [100, 100], [-100, 100]]);
  assert.ok(near(r.area, 40000 - 4800));
  assert.equal(pointInPolygon(60, 0, OUT, r.n), false); // in the shadow
  assert.equal(pointInPolygon(60, 45, OUT, r.n), true); // beside the shadow
  assert.equal(pointInPolygon(10, 0, OUT, r.n), true); // in front of the wall
  assertSortedInSquare(r, 0, 0, 100);
});

test('wall across the +-PI seam (west) and walls ending exactly on it', () => {
  const full = vis([[-20, -10, -20, 10]]);
  assert.ok(near(full.area, 35200));
  assert.equal(pointInPolygon(-60, 0, OUT, full.n), false);
  assertSortedInSquare(full, 0, 0, 100);
  assert.ok(near(vis([[-20, 0, -20, 10]]).area, 37600));
  assert.ok(near(vis([[-20, -10, -20, 0]]).area, 37600));
  assert.ok(near(vis([[-20, 10, -20, 0]]).area, 37600)); // reversed endpoint order
  const split = vis([[-20, -10, -20, 0], [-20, 0, -20, 10]]);
  assert.ok(near(split.area, 35200));
  assertSortedInSquare(split, 0, 0, 100);
});

test('room with a doorway: visibility leaks only through the door', () => {
  const walls = [[-50, -50, 50, -50], [-50, 50, 50, 50], [-50, -50, -50, 50], [50, -50, 50, -10], [50, 10, 50, 50]];
  const r = vis(walls, 0, 0, 200);
  // room 100x100 + wedge through the 20px door: integral of 2x/5 from 50 to 200 = 7500
  assert.ok(near(r.area, 10000 + 7500, 1e-2), `area ${r.area}`);
  assertPts(r.pts, [[-50, -50], [50, -50], [50, -10], [200, -40], [200, 40], [50, 10], [50, 50], [-50, 50]]);
  assert.equal(pointInPolygon(150, 0, OUT, r.n), true);
  assert.equal(pointInPolygon(150, 25, OUT, r.n), true);
  assert.equal(pointInPolygon(150, 35, OUT, r.n), false);
  assert.equal(pointInPolygon(-100, 0, OUT, r.n), false);
  assert.equal(pointInPolygon(0, 120, OUT, r.n), false);
  assert.equal(pointInPolygon(40, 40, OUT, r.n), true);
});

test('point inside a closed box sees exactly the box', () => {
  const box = [[-30, -30, 30, -30], [30, -30, 30, 30], [30, 30, -30, 30], [-30, 30, -30, -30]];
  const r = vis(box, 0, 0, 100);
  assertPts(r.pts, [[-30, -30], [30, -30], [30, 30], [-30, 30]]);
  assert.ok(near(r.area, 3600));
  // off-centre origin, segments given in mixed directions
  const r2 = vis([[30, -30, -30, -30], [30, 30, 30, -30], [30, 30, -30, 30], [-30, -30, -30, 30]], 17, -9, 100);
  assert.ok(near(r2.area, 3600));
  assert.equal(r2.n, 4);
});

test('origin exactly on segment endpoints / on a segment', () => {
  // origin at the corner of a box: the two edges touching it are edge-on, the far edges occlude
  const box = [[0, 0, 40, 0], [40, 0, 40, 40], [40, 40, 0, 40], [0, 40, 0, 0]];
  const r = vis(box, 0, 0, 100);
  assert.ok(near(r.area, 40000 - (10000 - 1600)), `area ${r.area}`);
  assertPts(r.pts, [[-100, -100], [100, -100], [100, 0], [40, 0], [40, 40], [0, 40], [0, 100], [-100, 100]]);
  // L-shape meeting at the origin occludes nothing
  assert.ok(near(vis([[0, 0, 50, 0], [0, 0, 0, 50]]).area, 40000));
  // origin on the interior of a wall: that wall is edge-on, other walls still work
  const r3 = vis([[-50, 0, 50, 0], [20, -10, 20, 10]]);
  assert.ok(near(r3.area, 35200));
  // origin on the shared endpoint of a corridor of walls
  const r4 = vis([[0, 0, 0, -30], [0, 0, 30, 0], [30, 0, 30, -30]], 0, 0, 100);
  assert.ok(r4.area > 0 && r4.area <= 40000 + 1e-3);
  assertSortedInSquare(r4, 0, 0, 100);
});

test('collinear / degenerate / invalid segments are ignored', () => {
  const clean = vis([[20, -10, 20, 10]]).area;
  const messy = vis([
    [20, -10, 20, 10],
    [20, -10, 20, 10], // duplicate
    [20, -10, 20, 0], [20, -5, 20, 5], // overlapping collinear
    [5, 5, 5, 5], // zero length
    [30, 0, 80, 0], // collinear with the origin (edge-on)
    [-10, -10, -40, -40], // collinear with the origin, other side
    [NaN, 0, 10, 10], [0, Infinity, 10, 10], // non-finite
  ]);
  assert.ok(near(messy.area, clean), `${messy.area} vs ${clean}`);
  assertSortedInSquare(messy, 0, 0, 100);
  // out-of-range indices, negative index, count larger than idx
  const segs = new Float32Array([20, -10, 20, 10]);
  const n = visibilityPolygon(segs, new Int32Array([0, 5, -1, 99]), 10, 0, 0, 100, OUT);
  assert.ok(near(polygonArea(OUT, n), clean));
});

test('segments are clipped to the square', () => {
  assert.ok(near(vis([[50, -1000, 50, 1000]]).area, 150 * 200));
  assert.ok(near(vis([[150, -10, 150, 10], [-500, 500, 500, 500]]).area, 40000)); // fully outside
  // a wall exactly on the square boundary changes nothing
  assert.ok(near(vis([[100, -100, 100, 100]]).area, 40000));
  // a diagonal crossing the whole square: only the half-plane x + y <= 50 is visible
  const r = vis([[-1000, 1050, 1050, -1000]]);
  const expected = 40000 - (150 * 150) / 2; // hidden triangle (100,-50) (100,100) (-50,100)
  assert.ok(near(r.area, expected, 1e-2), `${r.area} vs ${expected}`);
});

test('bad parameters never throw', () => {
  const segs = new Float32Array([20, -10, 20, 10]);
  const idx = new Int32Array([0]);
  assert.equal(visibilityPolygon(segs, idx, 1, 0, 0, 0, OUT), 0);
  assert.equal(visibilityPolygon(segs, idx, 1, 0, 0, -5, OUT), 0);
  assert.equal(visibilityPolygon(segs, idx, 1, 0, 0, NaN, OUT), 0);
  assert.equal(visibilityPolygon(segs, idx, 1, NaN, 0, 10, OUT), 0);
  assert.equal(visibilityPolygon(segs, idx, 1, 0, 0, 10, null), 0);
  assert.equal(visibilityPolygon(segs, idx, 1, 0, 0, 10, new Float32Array(4)), 0);
  assert.equal(visibilityPolygon(undefined, undefined, undefined, 0, 0, 10, OUT), 4);
  // idx = null uses the first `count` segments (count < 0 / undefined = all)
  assert.ok(near(polygonArea(OUT, visibilityPolygon(segs, null, -1, 0, 0, 100, OUT)), 35200));
  assert.ok(near(polygonArea(OUT, visibilityPolygon(segs, null, undefined, 0, 0, 100, OUT)), 35200));
  // plain arrays work too
  const arr = new Array(64).fill(0);
  assert.equal(visibilityPolygon([20, -10, 20, 10], [0], 1, 0, 0, 100, arr), 8);
  // tiny output buffer: truncated but no overflow / throw
  const small = new Float32Array(10);
  const c = visibilityPolygon(segs, idx, 1, 0, 0, 100, small);
  assert.ok(c <= 5);
});

test('many segments (buffer growth) and repeated calls are deterministic', () => {
  const rng = makeRng(99);
  const walls = [];
  for (let i = 0; i < 3000; i++) {
    const x = rng.range(-900, 900), y = rng.range(-900, 900);
    walls.push([x, y, x + rng.range(-20, 20), y + rng.range(-20, 20)]);
  }
  const big = new Float32Array(1 << 16);
  const a = vis(walls, 3, 7, 1000, big);
  const copy = Array.from(big.subarray(0, 2 * a.n));
  vis([[20, -10, 20, 10]]); // unrelated call in between
  const b = vis(walls, 3, 7, 1000, big);
  assert.equal(a.n, b.n);
  assert.deepEqual(Array.from(big.subarray(0, 2 * b.n)), copy);
  assert.ok(a.area > 0 && a.area <= 4e6);
  assertSortedInSquare(a, 3, 7, 1000);
});

// ---------- randomized comparison against brute-force line of sight ----------

const orient = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
function losBrute(segs, n, ox, oy, px, py) {
  for (let i = 0; i < n; i++) {
    const x0 = segs[4 * i], y0 = segs[4 * i + 1], x1 = segs[4 * i + 2], y1 = segs[4 * i + 3];
    const d1 = orient(ox, oy, px, py, x0, y0), d2 = orient(ox, oy, px, py, x1, y1);
    if (!((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0))) continue;
    const d3 = orient(x0, y0, x1, y1, ox, oy), d4 = orient(x0, y0, x1, y1, px, py);
    if ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)) return false;
  }
  return true;
}
function distToPoly(px, py, poly, n) {
  let m = Infinity;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = poly[2 * j], ay = poly[2 * j + 1], ex = poly[2 * i] - ax, ey = poly[2 * i + 1] - ay;
    const l2 = ex * ex + ey * ey;
    let t = l2 ? ((px - ax) * ex + (py - ay) * ey) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = ax + t * ex - px, dy = ay + t * ey - py;
    m = Math.min(m, dx * dx + dy * dy);
  }
  return Math.sqrt(m);
}
/** Merge collinear boundary runs regardless of facing (creates X crossings at diagonal tile contacts). */
function naiveTileSegments(w, h, blocks, T) {
  const s = [];
  const B = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? true : blocks(x, y));
  for (let y = 0; y <= h; y++) {
    let st = -1;
    for (let x = 0; x <= w; x++) {
      const e = x < w && B(x, y - 1) !== B(x, y);
      if (e && st < 0) st = x;
      if (!e && st >= 0) { s.push(st * T, y * T, x * T, y * T); st = -1; }
    }
  }
  for (let x = 0; x <= w; x++) {
    let st = -1;
    for (let y = 0; y <= h; y++) {
      const e = y < h && B(x - 1, y) !== B(x, y);
      if (e && st < 0) st = y;
      if (!e && st >= 0) { s.push(x * T, st * T, x * T, y * T); st = -1; }
    }
  }
  return new Float32Array(s);
}
function compareWithBrute(segs, rng, trials, samples, R, originFn) {
  const n = segs.length / 4;
  const idx = Int32Array.from({ length: n }, (_, i) => i);
  let bad = 0, checked = 0;
  for (let t = 0; t < trials; t++) {
    const [ox, oy] = originFn(rng);
    const c = visibilityPolygon(segs, idx, n, ox, oy, R, OUT);
    const area = polygonArea(OUT, c);
    assert.ok(area > 0 && area <= 4 * R * R * (1 + 1e-5), `area ${area}`); // float32 output rounding
    for (let k = 0; k < samples; k++) {
      const px = ox + (rng() * 2 - 1) * R, py = oy + (rng() * 2 - 1) * R;
      checked++;
      if (losBrute(segs, n, ox, oy, px, py) !== pointInPolygon(px, py, OUT, c) && distToPoly(px, py, OUT, c) > 1e-2) bad++;
    }
  }
  return { bad, checked };
}

test('random tile maps agree with brute-force line of sight (facing-merged and crossing segments)', () => {
  const rng = makeRng(1234);
  const W = 36, H = 36, T = 32;
  const g = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) g[i] = rng() < 0.28 ? 1 : 0;
  const blocks = (x, y) => g[y * W + x] === 1;
  const freeOrigin = (aligned) => (r) => {
    for (;;) {
      const x = Math.floor(r() * W), y = Math.floor(r() * H);
      if (g[y * W + x]) continue;
      if (!aligned) return [x * T + r() * T, y * T + r() * T];
      return r() < 0.5 ? [x * T + 16, y * T + 16] : [x * T, y * T]; // tile centres / exact tile corners
    }
  };
  for (const segs of [buildTileSegments(W, H, blocks, T), naiveTileSegments(W, H, blocks, T)]) {
    for (const aligned of [false, true]) {
      const { bad, checked } = compareWithBrute(segs, rng, 80, 250, 300, freeOrigin(aligned));
      assert.equal(bad, 0, `${bad}/${checked} mismatches`);
    }
  }
});

test('random arbitrary-angle segments (including crossings) agree with brute force', () => {
  const rng = makeRng(777);
  for (const allowCross of [false, true]) {
    const list = [];
    const inter = (a, b) => orient(a[0], a[1], a[2], a[3], b[0], b[1]) * orient(a[0], a[1], a[2], a[3], b[2], b[3]) <= 0 &&
      orient(b[0], b[1], b[2], b[3], a[0], a[1]) * orient(b[0], b[1], b[2], b[3], a[2], a[3]) <= 0;
    for (let tries = 0; list.length < 120 && tries < 20000; tries++) {
      const x = rng() * 1000, y = rng() * 1000, a = rng() * Math.PI * 2, l = 10 + rng() * 120;
      const s = [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l];
      if (!allowCross && list.some((o) => inter(o, s))) continue;
      list.push(s);
    }
    const segs = Float32Array.from(list.flat());
    const { bad, checked } = compareWithBrute(segs, rng, 80, 250, 350, (r) => [100 + r() * 800, 100 + r() * 800]);
    assert.equal(bad, 0, `cross=${allowCross}: ${bad}/${checked} mismatches`);
  }
});

test('buildTileSegments produces merged, non-crossing edges', () => {
  // single blocking tile in a 3x3 grid, outside not blocking -> 4 edges of the tile
  const s = buildTileSegments(3, 3, (x, y) => x === 1 && y === 1, 32, false);
  assert.equal(s.length / 4, 4);
  // a 1x3 wall merges into 2 long + 2 short edges
  const s2 = buildTileSegments(5, 3, (x, y) => y === 1 && x >= 1 && x <= 3, 32, false);
  assert.equal(s2.length / 4, 4);
  // random grid: no two segments cross in their interiors
  const rng = makeRng(5);
  const g = new Uint8Array(20 * 20).map(() => (rng() < 0.4 ? 1 : 0));
  const segs = buildTileSegments(20, 20, (x, y) => g[y * 20 + x] === 1, 32);
  const n = segs.length / 4;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = segs.subarray(4 * i, 4 * i + 4), b = segs.subarray(4 * j, 4 * j + 4);
      const d1 = orient(a[0], a[1], a[2], a[3], b[0], b[1]), d2 = orient(a[0], a[1], a[2], a[3], b[2], b[3]);
      const d3 = orient(b[0], b[1], b[2], b[3], a[0], a[1]), d4 = orient(b[0], b[1], b[2], b[3], a[2], a[3]);
      assert.ok(!(d1 * d2 < 0 && d3 * d4 < 0), `segments ${i} and ${j} cross`);
    }
  }
  assert.equal(buildTileSegments(0, 5, () => true).length, 0);
});

test('pointInPolygon basics', () => {
  const sq = new Float32Array([0, 0, 10, 0, 10, 10, 0, 10]);
  assert.equal(pointInPolygon(5, 5, sq, 4), true);
  assert.equal(pointInPolygon(15, 5, sq, 4), false);
  assert.equal(pointInPolygon(-0.001, 5, sq, 4), false);
  // concave L shape
  const L = [0, 0, 20, 0, 20, 10, 10, 10, 10, 20, 0, 20];
  assert.equal(pointInPolygon(5, 15, L, 6), true);
  assert.equal(pointInPolygon(15, 15, L, 6), false);
  assert.equal(pointInPolygon(15, 5, L, 6), true);
  // degenerate input
  assert.equal(pointInPolygon(1, 1, sq, 2), false);
  assert.equal(pointInPolygon(1, 1, null, 4), false);
  assert.equal(pointInPolygon(5, 5, sq, 99), true); // n clamped to the buffer
  assert.equal(polygonArea(sq, 4), 100);
  assert.equal(polygonArea(sq, 2), 0);
});
