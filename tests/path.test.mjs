// Tests for js/world/path.js — run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPath, smoothPath, lineWalkable, nearestWalkable, pathStats } from '../js/world/path.js';
import { makeRng } from '../js/core/util.js';

const T = 32;
const c = (t) => t * T + T / 2; // tile -> world px centre

/** Grid from ASCII rows ('#' blocked). Counts walkable() calls. */
function gridFrom(rows) {
  const h = rows.length, w = rows[0].length;
  const g = { w, h, calls: 0, walkable(x, y) { this.calls++; return x >= 0 && y >= 0 && x < w && y < h && rows[y][x] !== '#'; } };
  return g;
}
function randomGrid(rng, w, h, p) {
  const cells = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) cells[i] = rng() < p ? 1 : 0;
  return { w, h, cells, walkable: (x, y) => x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x] === 0 };
}
const toTile = (px) => Math.floor(px / T);

/** Reference Dijkstra (8-dir, no corner cutting). Returns cost or Infinity. */
function dijkstra(grid, sx, sy, gx, gy) {
  const { w, h } = grid;
  const dist = new Float64Array(w * h).fill(Infinity);
  const done = new Uint8Array(w * h);
  dist[sy * w + sx] = 0;
  const open = [sy * w + sx];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    const cur = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (done[cur]) continue;
    done[cur] = 1;
    const x = cur % w, y = (cur - x) / w;
    if (x === gx && y === gy) return dist[cur];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (!grid.walkable(nx, ny)) continue;
      if (dx && dy && (!grid.walkable(x + dx, y) || !grid.walkable(x, y + dy))) continue;
      const nd = dist[cur] + (dx && dy ? Math.SQRT2 : 1);
      if (nd < dist[ny * w + nx]) { dist[ny * w + nx] = nd; open.push(ny * w + nx); }
    }
  }
  return Infinity;
}

/** Validate a findPath result: tile centres, 8-neighbour steps, walkable, no corner cutting. Returns cost. */
function checkPath(grid, path, sx, sy) {
  assert.ok(Array.isArray(path) && path.length % 2 === 0 && path.length >= 2);
  let px = sx, py = sy, cost = 0;
  for (let i = 0; i < path.length; i += 2) {
    const x = path[i], y = path[i + 1];
    assert.equal((x - T / 2) % T, 0, 'x is a tile centre');
    assert.equal((y - T / 2) % T, 0, 'y is a tile centre');
    const tx = toTile(x), ty = toTile(y), dx = tx - px, dy = ty - py;
    assert.ok(grid.walkable(tx, ty), `waypoint ${tx},${ty} walkable`);
    assert.ok(Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx || dy), `step ${dx},${dy}`);
    if (dx && dy) assert.ok(grid.walkable(px + dx, py) && grid.walkable(px, py + dy), `corner cut at ${px},${py} -> ${tx},${ty}`);
    cost += dx && dy ? Math.SQRT2 : 1;
    px = tx; py = ty;
  }
  return cost;
}

test('straight line in the open', () => {
  const g = gridFrom(['........', '........', '........']);
  assert.deepEqual(findPath(g, c(0), c(1), c(5), c(1)), [c(1), c(1), c(2), c(1), c(3), c(1), c(4), c(1), c(5), c(1)]);
  // exact (non-centre) world positions map to their tiles
  assert.deepEqual(findPath(g, 3, 40, 100, 40), [c(1), c(1), c(2), c(1), c(3), c(1)]);
  // diagonal
  assert.deepEqual(findPath(g, c(0), c(0), c(2), c(2)), [c(1), c(1), c(2), c(2)]);
});

test('routes around walls optimally', () => {
  const g = gridFrom([
    '..#.....',
    '..#.##..',
    '..#..#..',
    '.....#..',
  ]);
  const p = findPath(g, c(0), c(0), c(7), c(0));
  const cost = checkPath(g, p, 0, 0);
  assert.ok(Math.abs(cost - dijkstra(g, 0, 0, 7, 0)) < 1e-9, `cost ${cost}`);
  assert.deepEqual(p.slice(-2), [c(7), c(0)]);
});

test('follows a serpentine corridor', () => {
  const g = gridFrom([
    '#########',
    '#.......#',
    '#######.#',
    '#.......#',
    '#.#######',
    '#.......#',
    '#########',
  ]);
  const p = findPath(g, c(1), c(1), c(7), c(5));
  const cost = checkPath(g, p, 1, 1);
  assert.ok(Math.abs(cost - dijkstra(g, 1, 1, 7, 5)) < 1e-9);
  assert.equal(p.length / 2, 6 + 2 + 6 + 2 + 6); // every corridor tile once
});

test('unreachable goal returns null', () => {
  const g = gridFrom(['..#..', '..#..', '..#..']);
  assert.equal(findPath(g, c(0), c(0), c(4), c(1)), null);
  assert.equal(pathStats.found, false);
  // a goal enclosed by walls (no walkable tile within the snap radius is reachable either)
  const g2 = gridFrom(['.....', '.###.', '.#.#.', '.###.', '.....']);
  assert.equal(findPath(g2, c(0), c(0), c(2), c(2)), null);
});

test('no diagonal corner cutting', () => {
  // the diagonal (0,0)->(1,1) would clip the corner of the wall at (1,0)
  assert.deepEqual(findPath(gridFrom(['.#', '..']), c(0), c(0), c(1), c(1)), [c(0), c(1), c(1), c(1)]);
  // diagonal gap between two blocks is not passable at all
  assert.equal(findPath(gridFrom(['.#', '#.']), c(0), c(0), c(1), c(1)), null);
  // randomized: every diagonal step keeps both orthogonal tiles walkable (checked in checkPath)
  const rng = makeRng(11);
  for (let i = 0; i < 40; i++) {
    const g = randomGrid(rng, 30, 30, 0.3);
    const s = nearestWalkable(g, rng.int(0, 29), rng.int(0, 29), 30), e = nearestWalkable(g, rng.int(0, 29), rng.int(0, 29), 30);
    if (!s || !e) continue;
    const p = findPath(g, c(s[0]), c(s[1]), c(e[0]), c(e[1]), { maxNodes: 100000 });
    if (p) checkPath(g, p, s[0], s[1]);
  }
});

test('maxNodes cutoff returns null', () => {
  const rows = Array.from({ length: 60 }, () => '.'.repeat(60));
  const g = gridFrom(rows);
  assert.equal(findPath(g, c(0), c(0), c(59), c(59), { maxNodes: 10 }), null);
  assert.equal(pathStats.cutoff, true);
  assert.ok(pathStats.expanded <= 11);
  const p = findPath(g, c(0), c(0), c(59), c(59), { maxNodes: 4000 });
  assert.equal(p.length / 2, 59);
  assert.equal(pathStats.cutoff, false);
  // unreachable goal on a big map stops at the budget instead of flooding everything
  const walled = rows.slice();
  walled[30] = '#'.repeat(60);
  assert.equal(findPath(gridFrom(walled), c(0), c(0), c(0), c(59), { maxNodes: 500 }), null);
  assert.ok(pathStats.cutoff && pathStats.expanded <= 501);
});

test('paths are optimal (within the 0.1% tie-break weight) on random grids', () => {
  const rng = makeRng(2024);
  let compared = 0;
  for (let i = 0; i < 60; i++) {
    const g = randomGrid(rng, 40, 30, 0.25);
    const s = nearestWalkable(g, rng.int(0, 39), rng.int(0, 29), 40), e = nearestWalkable(g, rng.int(0, 39), rng.int(0, 29), 40);
    if (!s || !e || (s[0] === e[0] && s[1] === e[1])) continue;
    const p = findPath(g, c(s[0]), c(s[1]), c(e[0]), c(e[1]), { maxNodes: 1e6 });
    const ref = dijkstra(g, s[0], s[1], e[0], e[1]);
    if (ref === Infinity) { assert.equal(p, null); continue; }
    const cost = checkPath(g, p, s[0], s[1]);
    assert.ok(cost <= ref * (1 + 1e-3) + 1e-9, `cost ${cost} vs optimal ${ref}`);
    compared++;
  }
  assert.ok(compared > 30);
});

test('start/goal snapping and same-tile queries', () => {
  const g = gridFrom([
    '......',
    '.####.',
    '.####.',
    '......',
  ]);
  // goal inside the block snaps to the nearest walkable tile (Euclidean)
  const p = findPath(g, c(0), c(0), c(2), c(1));
  assert.deepEqual(p.slice(-2), [c(2), c(0)]);
  // start inside the block: the snapped start tile is the first waypoint
  const q = findPath(g, c(2), c(2), c(5), c(3));
  assert.deepEqual(q.slice(0, 2), [c(2), c(3)]);
  checkPath(g, q.slice(2), 2, 3);
  // same tile -> just the goal centre
  assert.deepEqual(findPath(g, 3, 3, 20, 25), [c(0), c(0)]);
  // nothing walkable within 3 tiles -> null; a bigger snap radius finds it
  const big = gridFrom(['.' + '#'.repeat(9), '#'.repeat(10)]);
  assert.equal(findPath(big, c(0), c(0), c(9), c(1)), null);
  assert.ok(findPath(big, c(0), c(0), c(9), c(1), { snap: 12 }));
  // out-of-grid positions snap back in
  assert.ok(findPath(g, -10, -10, c(5), c(3)));
});

test('nearestWalkable', () => {
  const g = gridFrom(['###', '#.#', '###']);
  assert.deepEqual(nearestWalkable(g, 1, 1, 3), [1, 1]);
  assert.deepEqual(nearestWalkable(g, 0, 0, 3), [1, 1]);
  assert.deepEqual(nearestWalkable(g, -2, -2, 3), [1, 1]);
  assert.equal(nearestWalkable(g, -3, -3, 3), null);
  assert.equal(nearestWalkable(g, 0, 0, 0), null);
  assert.equal(nearestWalkable(gridFrom(['###']), 1, 0, 3), null);
  // nearest by Euclidean distance: (0,3) is 3 tiles away, (4,0) is 4
  const g2 = gridFrom(['####.', '#####', '#####', '.####']);
  assert.deepEqual(nearestWalkable(g2, 0, 0, 5), [0, 3]);
  // ring order is not distance order: alone, the ring-3 corner (3,3) is found (d^2=18), but next to
  // the ring-4 edge tile (4,0) (d^2=16) it loses, so the search must continue one ring further
  const g3 = gridFrom(['#####', '#####', '#####', '###.#', '#####']);
  const g4 = gridFrom(['####.', '#####', '#####', '###.#', '#####']);
  assert.deepEqual(nearestWalkable(g3, 0, 0, 5), [3, 3]);
  assert.deepEqual(nearestWalkable(g4, 0, 0, 5), [4, 0]);
  assert.deepEqual(nearestWalkable(g2, 1.7, 0.2, 5), nearestWalkable(g2, 1, 0, 5)); // fractional input floors
});

test('smoothing keeps paths walkable', () => {
  const rng = makeRng(77);
  let total = 0, kept = 0, checked = 0;
  for (let i = 0; i < 80; i++) {
    const g = randomGrid(rng, 40, 30, i % 2 ? 0.15 : 0.3);
    const s = nearestWalkable(g, rng.int(0, 39), rng.int(0, 29), 40), e = nearestWalkable(g, rng.int(0, 39), rng.int(0, 29), 40);
    if (!s || !e) continue;
    const p = findPath(g, c(s[0]), c(s[1]), c(e[0]), c(e[1]), { maxNodes: 1e6 });
    if (!p || p.length < 6) continue;
    for (const withStart of [false, true]) {
      const sm = withStart ? smoothPath(g, p, 12, T, c(s[0]), c(s[1])) : smoothPath(g, p, 12, T);
      assert.ok(sm.length >= 2 && sm.length <= p.length);
      assert.deepEqual(sm.slice(-2), p.slice(-2), 'goal kept');
      if (!withStart) assert.deepEqual(sm.slice(0, 2), p.slice(0, 2), 'first waypoint kept');
      // smoothed points are a subsequence of the original path
      let j = 0;
      for (let k = 0; k < sm.length; k += 2) {
        while (j < p.length && (p[j] !== sm[k] || p[j + 1] !== sm[k + 1])) j += 2;
        assert.ok(j < p.length, 'subsequence');
      }
      // every smoothed segment is clear for the circle
      let ax = withStart ? c(s[0]) : sm[0], ay = withStart ? c(s[1]) : sm[1];
      for (let k = withStart ? 0 : 2; k < sm.length; k += 2) {
        assert.ok(lineWalkable(g, ax, ay, sm[k], sm[k + 1], 12, T), `segment ${ax},${ay} -> ${sm[k]},${sm[k + 1]}`);
        ax = sm[k]; ay = sm[k + 1]; checked++;
      }
      total += p.length / 2; kept += sm.length / 2;
    }
  }
  assert.ok(checked > 100);
  assert.ok(kept < total * 0.6, `smoothing removed too little: ${kept}/${total}`);
});

test('smoothPath edge cases', () => {
  const g = gridFrom(['.....', '.....']);
  assert.deepEqual(smoothPath(g, [], 12, T), []);
  assert.deepEqual(smoothPath(g, null, 12, T), []);
  assert.deepEqual(smoothPath(g, [c(1), c(0)], 12, T), [c(1), c(0)]);
  // straight run collapses to its ends
  assert.deepEqual(smoothPath(g, [c(1), c(0), c(2), c(0), c(3), c(0), c(4), c(0)], 12, T), [c(1), c(0), c(4), c(0)]);
  // with a start position the first waypoint can go too
  assert.deepEqual(smoothPath(g, [c(1), c(1), c(2), c(1), c(3), c(0)], 12, T, c(0), c(0)), [c(3), c(0)]);
  // a wall forces the corner to stay
  const w = gridFrom(['...', '.#.', '...']);
  assert.deepEqual(smoothPath(w, [c(0), c(1), c(0), c(2), c(1), c(2), c(2), c(2)], 12, T), [c(0), c(1), c(0), c(2), c(2), c(2)]);
  // bad grid: collinear compression only, no throw
  assert.deepEqual(smoothPath(null, [c(1), c(0), c(2), c(0), c(3), c(0)], 12, T), [c(1), c(0), c(3), c(0)]);
});

test('lineWalkable', () => {
  const g = gridFrom([
    '.....',
    '..#..',
    '.....',
  ]);
  assert.equal(lineWalkable(g, c(0), c(0), c(4), c(0), 12, T), true);
  assert.equal(lineWalkable(g, c(0), c(1), c(4), c(1), 0, T), false); // straight through the wall
  assert.equal(lineWalkable(g, c(0), c(0), c(4), c(2), 0, T), false); // diagonal through the wall tile
  // passing beside the wall: fine for a point, blocked for a fat circle whose box overlaps the wall
  assert.equal(lineWalkable(g, c(0), 20, c(4), 20, 0, T), true);
  assert.equal(lineWalkable(g, c(0), 20, c(4), 20, 14, T), false);
  // circle touching the tile edge exactly is allowed (y = 16, r = 16 -> box [0,32))
  assert.equal(lineWalkable(g, c(0), 16, c(4), 16, 16, T), true);
  // leaving the grid is blocked
  assert.equal(lineWalkable(g, c(0), c(0), -40, c(0), 0, T), false);
  // degenerate segment
  assert.equal(lineWalkable(g, c(0), c(0), c(0), c(0), 12, T), true);
  assert.equal(lineWalkable(g, c(2), c(1), c(2), c(1), 0, T), false);
  // bad input
  assert.equal(lineWalkable(null, 0, 0, 1, 1, 0, T), false);
  assert.equal(lineWalkable(g, NaN, 0, 1, 1, 0, T), false);
  assert.equal(lineWalkable(g, 0, 0, 1, NaN, 0, T), false);
  // a thin line clipping a blocked tile's corner for ~5.7 px is blocked (no sampling gaps)
  const hole = gridFrom(['...', '.#.', '...']);
  assert.equal(lineWalkable(hole, 1, 29, 41, 69, 0, T), false);
  assert.equal(lineWalkable(hole, 41, 69, 1, 29), false); // reversed, default radius/tile
  assert.equal(lineWalkable(hole, 1, 33.5, 41, 73.5, 0, T), true); // passes just outside the corner (32,64)
});

test('lineWalkable is exact for the swept bounding box (randomized)', () => {
  const rng = makeRng(31);
  // reference: segment vs every blocked tile grown by r (open overlap, slab test)
  const sweptHits = (grid, x0, y0, x1, y1, r) => {
    for (let ty = -1; ty <= grid.h; ty++) for (let tx = -1; tx <= grid.w; tx++) {
      if (grid.walkable(tx, ty)) continue;
      let t0 = 0, t1 = 1, ok = true;
      for (const [o, d, lo, hi] of [[x0, x1 - x0, tx * T - r, (tx + 1) * T + r], [y0, y1 - y0, ty * T - r, (ty + 1) * T + r]]) {
        if (d === 0) { if (!(o > lo && o < hi)) ok = false; continue; }
        const a = (lo - o) / d, b = (hi - o) / d;
        t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
      }
      if (ok && t1 - t0 > 1e-6) return true;
    }
    return false;
  };
  let blocked = 0;
  for (let i = 0; i < 3000; i++) {
    const g = randomGrid(rng, 10, 10, 0.2);
    const r = [0, 3, 8, 12][i & 3];
    const p = () => r + 0.5 + rng() * (10 * T - 2 * r - 1);
    const x0 = p(), y0 = p(), x1 = p(), y1 = p();
    const ref = !sweptHits(g, x0, y0, x1, y1, r);
    if (!ref) blocked++;
    assert.equal(lineWalkable(g, x0, y0, x1, y1, r, T), ref, `r=${r} ${x0},${y0} -> ${x1},${y1}`);
  }
  assert.ok(blocked > 300 && blocked < 2900);
});

test('bad input never throws', () => {
  const g = gridFrom(['...']);
  assert.equal(findPath(null, 0, 0, 10, 10), null);
  assert.equal(findPath({}, 0, 0, 10, 10), null);
  assert.equal(findPath(g, NaN, 0, 10, 10), null);
  assert.equal(findPath(g, 0, 0, Infinity, 10), null);
  const throwing = { w: 5, h: 5, walkable() { throw new Error('boom'); } };
  assert.equal(findPath(throwing, 0, 0, 100, 100), null);
  assert.equal(nearestWalkable(throwing, 1, 1, 3), null);
  assert.equal(lineWalkable(throwing, 0, 0, 100, 100, 12, T), false);
  assert.equal(nearestWalkable(null, 0, 0), null);
  assert.equal(nearestWalkable(g, NaN, 0), null);
  // opts with nonsense values fall back to defaults
  assert.deepEqual(findPath(g, c(0), c(0), c(2), c(0), { maxNodes: -1, tile: 0 }), [c(1), c(0), c(2), c(0)]);
});

test('generation stamping: repeated and interleaved queries are consistent', () => {
  const rng = makeRng(5);
  const a = randomGrid(rng, 50, 40, 0.25), b = randomGrid(rng, 120, 90, 0.2);
  const qa = [nearestWalkable(a, 1, 1, 50), nearestWalkable(a, 48, 38, 50)];
  const qb = [nearestWalkable(b, 2, 2, 50), nearestWalkable(b, 117, 87, 50)];
  const pa = findPath(a, c(qa[0][0]), c(qa[0][1]), c(qa[1][0]), c(qa[1][1]), { maxNodes: 1e6 });
  const pb = findPath(b, c(qb[0][0]), c(qb[0][1]), c(qb[1][0]), c(qb[1][1]), { maxNodes: 1e6 });
  for (let i = 0; i < 20; i++) {
    assert.deepEqual(findPath(a, c(qa[0][0]), c(qa[0][1]), c(qa[1][0]), c(qa[1][1]), { maxNodes: 1e6 }), pa);
    assert.deepEqual(findPath(b, c(qb[0][0]), c(qb[0][1]), c(qb[1][0]), c(qb[1][1]), { maxNodes: 1e6 }), pb);
  }
  // walkability changes between queries are picked up (no stale memo)
  const g = gridFrom(['....', '....']);
  const open = { w: 4, h: 2, blocked: false, walkable(x, y) { return x >= 0 && y >= 0 && x < 4 && y < 2 && !(this.blocked && x === 2); } };
  assert.ok(findPath(open, c(0), c(0), c(3), c(0)));
  open.blocked = true;
  assert.equal(findPath(open, c(0), c(0), c(3), c(0)), null);
  assert.ok(findPath(g, c(0), c(0), c(3), c(1)));
});

test('custom tile size', () => {
  const g = gridFrom(['....', '.##.', '....']);
  const p = findPath(g, 8, 8, 56, 40, { tile: 16 });
  assert.deepEqual(p.slice(-2), [56, 40]);
  for (let i = 0; i < p.length; i++) assert.equal((p[i] - 8) % 16, 0);
});
