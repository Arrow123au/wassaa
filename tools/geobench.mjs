// Geometry benchmark: visibility polygon + A* on a generated 120x90 city-like grid (and on the real
// port map when it loads). Usage: node tools/geobench.mjs [seed]
// Targets (SPEC wave-1 brief): 400 segments < 0.4 ms in node (≈ 1.5 ms on a phone); typical A* query on
// 120x90 < 2 ms in node.
import { visibilityPolygon, buildTileSegments } from '../js/world/vis.js';
import { findPath, smoothPath, pathStats } from '../js/world/path.js';
import { makeRng } from '../js/core/util.js';

const SEED = Number(process.argv[2] || 20261221);
const TILE = 32;
const VIS_TARGET_MS = 0.4, PATH_TARGET_MS = 2;

// ---------------------------------------------------------------- city generator
// 0 = open floor, 1 = wall/tree/container (blocks movement + sight), 2 = low cover/water/fence (movement only)
function makeCity(seed, W = 120, H = 90) {
  const rng = makeRng(seed);
  const t = new Uint8Array(W * H);
  const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const set = (x, y, v) => { if (inb(x, y)) t[y * W + x] = v; };
  const get = (x, y) => (inb(x, y) ? t[y * W + x] : 1);
  const rect = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v); };
  // harbour water along the south edge, quay fence
  rect(0, H - 6, W - 1, H - 1, 2);
  for (let x = 0; x < W; x++) if (rng() < 0.7) set(x, H - 7, 2);
  // street grid (3-wide roads)
  const xs = [0], ys = [0];
  while (xs[xs.length - 1] < W - 22) xs.push(xs[xs.length - 1] + rng.int(15, 21));
  while (ys[ys.length - 1] < H - 26) ys.push(ys[ys.length - 1] + rng.int(13, 18));
  xs.push(W - 1); ys.push(H - 8);
  for (let bi = 0; bi + 1 < xs.length; bi++) {
    for (let bj = 0; bj + 1 < ys.length; bj++) {
      const bx0 = xs[bi] + 3, bx1 = xs[bi + 1] - 1, by0 = ys[bj] + 3, by1 = ys[bj + 1] - 1;
      if (bx1 - bx0 < 6 || by1 - by0 < 6) continue;
      const kind = rng();
      if (kind < 0.62) building(bx0 + rng.int(0, 1), by0 + rng.int(0, 1), bx1 - rng.int(0, 1), by1 - rng.int(0, 1));
      else if (kind < 0.82) containerYard(bx0, by0, bx1, by1);
      else park(bx0, by0, bx1, by1);
    }
  }
  // cars on the roads
  for (let i = 0; i < 90; i++) {
    const x = rng.int(1, W - 3), y = rng.int(1, H - 9);
    if (get(x, y) === 0 && get(x + 1, y) === 0) { set(x, y, 2); set(x + 1, y, 2); }
  }
  // outer wall
  for (let x = 0; x < W; x++) { set(x, 0, 1); set(x, H - 1, 1); }
  for (let y = 0; y < H; y++) { set(0, y, 1); set(W - 1, y, 1); }
  return { w: W, h: H, t, walkable: (x, y) => inb(x, y) && t[y * W + x] === 0, blocksSight: (x, y) => inb(x, y) && t[y * W + x] === 1 };

  function building(x0, y0, x1, y1) {
    for (let x = x0; x <= x1; x++) { set(x, y0, 1); set(x, y1, 1); }
    for (let y = y0; y <= y1; y++) { set(x0, y, 1); set(x1, y, 1); }
    rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 0);
    // windows (see-through, not walkable)
    for (let x = x0 + 2; x < x1 - 1; x++) { if (rng() < 0.15) set(x, y0, 2); if (rng() < 0.15) set(x, y1, 2); }
    // doors
    const doors = rng.int(1, 3);
    for (let d = 0; d < doors; d++) {
      const side = rng.int(0, 3);
      if (side < 2) { const x = rng.int(x0 + 1, x1 - 2); const y = side ? y1 : y0; set(x, y, 0); set(x + 1, y, 0); }
      else { const y = rng.int(y0 + 1, y1 - 2); const x = side === 2 ? x0 : x1; set(x, y, 0); set(x, y + 1, 0); }
    }
    // partitions with a door each
    if (x1 - x0 > 8) { const px = rng.int(x0 + 3, x1 - 3); for (let y = y0; y <= y1; y++) set(px, y, 1); set(px, rng.int(y0 + 1, y1 - 1), 0); }
    if (y1 - y0 > 8) {
      const py = rng.int(y0 + 3, y1 - 3);
      for (let x = x0; x <= x1; x++) set(x, py, 1);
      set(rng.int(x0 + 1, x1 - 1), py, 0);
      set(rng.int(x0 + 1, x1 - 1), py, 0);
    }
    // furniture / crates
    for (let i = 0; i < (x1 - x0) * (y1 - y0) * 0.04; i++) { const x = rng.int(x0 + 1, x1 - 1), y = rng.int(y0 + 1, y1 - 1); if (get(x, y) === 0) set(x, y, 2); }
  }
  function containerYard(x0, y0, x1, y1) {
    for (let y = y0 + 1; y + 1 <= y1 - 1; y += 4) {
      for (let x = x0 + 1; x + 4 <= x1 - 1; x += 6 + rng.int(0, 2)) if (rng() < 0.8) rect(x, y, x + 4, y + 1, 1);
    }
    for (let i = 0; i < 8; i++) set(rng.int(x0, x1), rng.int(y0, y1), 2);
  }
  function park(x0, y0, x1, y1) {
    for (let i = 0; i < (x1 - x0) * (y1 - y0) * 0.06; i++) set(rng.int(x0, x1), rng.int(y0, y1), rng() < 0.6 ? 1 : 2);
  }
}

// ---------------------------------------------------------------- segment index (mirrors GameMap.segsNear)
function makeIndex(segs, pxW, pxH, C = 8 * TILE) {
  const bw = Math.ceil(pxW / C), bh = Math.ceil(pxH / C);
  const lists = Array.from({ length: bw * bh }, () => []);
  const n = segs.length / 4;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  for (let i = 0; i < n; i++) {
    const x0 = Math.min(segs[4 * i], segs[4 * i + 2]), x1 = Math.max(segs[4 * i], segs[4 * i + 2]);
    const y0 = Math.min(segs[4 * i + 1], segs[4 * i + 3]), y1 = Math.max(segs[4 * i + 1], segs[4 * i + 3]);
    for (let by = cl(Math.floor(y0 / C), 0, bh - 1); by <= cl(Math.floor(y1 / C), 0, bh - 1); by++)
      for (let bx = cl(Math.floor(x0 / C), 0, bw - 1); bx <= cl(Math.floor(x1 / C), 0, bw - 1); bx++) lists[by * bw + bx].push(i);
  }
  const buckets = lists.map((l) => Int32Array.from(l));
  const stamp = new Int32Array(n);
  let gen = 0;
  return (x, y, r, out) => {
    const bx0 = cl(Math.floor((x - r) / C), 0, bw - 1), bx1 = cl(Math.floor((x + r) / C), 0, bw - 1);
    const by0 = cl(Math.floor((y - r) / C), 0, bh - 1), by1 = cl(Math.floor((y + r) / C), 0, bh - 1);
    gen++;
    let k = 0;
    for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
      const b = buckets[by * bw + bx];
      for (let j = 0; j < b.length; j++) { const i = b[j]; if (stamp[i] !== gen) { stamp[i] = gen; out[k++] = i; } }
    }
    return k;
  };
}

// ---------------------------------------------------------------- helpers
const stats = (arr) => {
  const a = Float64Array.from(arr).sort();
  const n = a.length;
  if (!n) return { n: 0, mean: 0, p50: 0, p95: 0, max: 0 };
  let s = 0;
  for (const v of a) s += v;
  return { n, mean: s / n, p50: a[n >> 1], p95: a[Math.min(n - 1, Math.floor(n * 0.95))], max: a[n - 1] };
};
const us = (ms) => (ms * 1000).toFixed(1).padStart(7) + 'us';
const msf = (ms) => ms.toFixed(3).padStart(7) + 'ms';
const line = (label, s, f = us) => console.log(`  ${label.padEnd(34)} n=${String(s.n).padStart(5)} mean ${f(s.mean)}  p50 ${f(s.p50)}  p95 ${f(s.p95)}  max ${f(s.max)}`);
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok, detail }); };

function randomFloor(grid, rng) {
  for (;;) {
    const x = Math.floor(rng() * grid.w), y = Math.floor(rng() * grid.h);
    if (grid.walkable(x, y)) return [x, y];
  }
}

// ---------------------------------------------------------------- visibility benchmark
function benchVis(label, segs, segsNear, grid, rng) {
  const out = new Float32Array(4096), idx = new Int32Array(segs.length / 4 + 16);
  const origins = [];
  for (let i = 0; i < 3000; i++) { const [x, y] = randomFloor(grid, rng); origins.push([x * TILE + 2 + rng() * 28, y * TILE + 2 + rng() * 28]); }
  console.log(`\n[visibility] ${label}: ${segs.length / 4} segments`);
  for (const R of [560, 380]) {
    for (let w = 0; w < 3; w++) for (const [x, y] of origins) visibilityPolygon(segs, idx, segsNear(x, y, R, idx), x, y, R, out);
    const all = [], dense = [], near = [], counts = [], pts = [];
    for (const [x, y] of origins) {
      const t0 = performance.now();
      const n = segsNear(x, y, R, idx);
      const t1 = performance.now();
      const c = visibilityPolygon(segs, idx, n, x, y, R, out);
      const t2 = performance.now();
      near.push(t1 - t0); all.push(t2 - t1); counts.push(n); pts.push(c);
      if (n >= 300) dense.push(t2 - t1);
    }
    const cs = stats(counts), ps = stats(pts);
    console.log(` R=${R}: segments per query mean ${cs.mean.toFixed(0)} max ${cs.max}; polygon points mean ${ps.mean.toFixed(0)} max ${ps.max}`);
    line('visibilityPolygon', stats(all));
    if (dense.length) line('visibilityPolygon (>=300 segs)', stats(dense));
    line('bucket lookup (segsNear)', stats(near));
  }
  return origins;
}

/** Exactly-400-segment stress: the 400 segments nearest to the origin, from the densest city spots. */
function benchVis400(segs, grid, rng) {
  const out = new Float32Array(4096), idx = new Int32Array(400);
  const n = segs.length / 4;
  const d2 = new Float64Array(n), order = new Int32Array(n);
  const times = [], cnt = [];
  const R = 560;
  console.log('\n[visibility] stress: exactly 400 nearest segments per query (R=560)');
  for (let q = 0; q < 400; q++) {
    const [tx, ty] = randomFloor(grid, rng);
    const ox = tx * TILE + 16, oy = ty * TILE + 16;
    for (let i = 0; i < n; i++) {
      const mx = (segs[4 * i] + segs[4 * i + 2]) / 2 - ox, my = (segs[4 * i + 1] + segs[4 * i + 3]) / 2 - oy;
      d2[i] = mx * mx + my * my; order[i] = i;
    }
    order.sort((a, b) => d2[a] - d2[b]);
    idx.set(order.subarray(0, 400));
    for (let w = 0; w < 5; w++) visibilityPolygon(segs, idx, 400, ox, oy, R, out);
    const t0 = performance.now();
    for (let rep = 0; rep < 20; rep++) visibilityPolygon(segs, idx, 400, ox, oy, R, out);
    times.push((performance.now() - t0) / 20);
    cnt.push(visibilityPolygon(segs, idx, 400, ox, oy, R, out));
  }
  const s = stats(times);
  line('visibilityPolygon (400 segs)', s);
  console.log(`  polygon points mean ${stats(cnt).mean.toFixed(0)}`);
  check('visibility: 400 segments mean < ' + VIS_TARGET_MS + ' ms', s.mean < VIS_TARGET_MS, us(s.mean).trim());
  check('visibility: 400 segments p95 < ' + VIS_TARGET_MS + ' ms', s.p95 < VIS_TARGET_MS, us(s.p95).trim());

  // synthetic worst case: 100 random boxes (400 short segments, many visible corners)
  const rngB = makeRng(4242);
  const box = new Float32Array(1600);
  for (let b = 0; b < 100; b++) {
    const x = rngB.range(-540, 500), y = rngB.range(-540, 500), w = rngB.range(12, 40), h = rngB.range(12, 40);
    box.set([x, y, x + w, y, x + w, y, x + w, y + h, x + w, y + h, x, y + h, x, y + h, x, y], b * 16);
  }
  const bidx = Int32Array.from({ length: 400 }, (_, i) => i);
  const bt = [];
  for (let q = 0; q < 300; q++) {
    const ox = rngB.range(-30, 30), oy = rngB.range(-30, 30);
    for (let w = 0; w < 3; w++) visibilityPolygon(box, bidx, 400, ox, oy, R, out);
    const t0 = performance.now();
    for (let rep = 0; rep < 10; rep++) visibilityPolygon(box, bidx, 400, ox, oy, R, out);
    bt.push((performance.now() - t0) / 10);
  }
  const sb = stats(bt);
  line('100 random boxes (400 segs)', sb);
  check('visibility: 100-box scene (400 segs) mean < ' + VIS_TARGET_MS + ' ms', sb.mean < VIS_TARGET_MS, us(sb.mean).trim());
}

// ---------------------------------------------------------------- path benchmark
function benchPath(label, grid, rng) {
  console.log(`\n[pathfinding] ${label}: ${grid.w}x${grid.h}`);
  const pairsAny = [], pairsLocal = [];
  for (let i = 0; i < 2000; i++) pairsAny.push([randomFloor(grid, rng), randomFloor(grid, rng)]);
  while (pairsLocal.length < 2000) {
    const a = randomFloor(grid, rng);
    const b = [a[0] + rng.int(-25, 25), a[1] + rng.int(-25, 25)];
    if (grid.walkable(b[0], b[1])) pairsLocal.push([a, b]);
  }
  const c = (v) => v * TILE + TILE / 2;
  const run = (pairs, maxNodes) => {
    for (let w = 0; w < 2; w++) for (const [a, b] of pairs) findPath(grid, c(a[0]), c(a[1]), c(b[0]), c(b[1]), { maxNodes });
    const times = [], smooth = [], exp = [];
    let ok = 0, cut = 0, wp = 0, swp = 0;
    for (const [a, b] of pairs) {
      const t0 = performance.now();
      const p = findPath(grid, c(a[0]), c(a[1]), c(b[0]), c(b[1]), { maxNodes });
      times.push(performance.now() - t0);
      exp.push(pathStats.expanded);
      if (pathStats.cutoff) cut++;
      if (p) {
        ok++;
        const t1 = performance.now();
        const sp = smoothPath(grid, p, 12, TILE, c(a[0]), c(a[1]));
        smooth.push(performance.now() - t1);
        wp += p.length / 2; swp += sp.length / 2;
      }
    }
    return { t: stats(times), s: stats(smooth), e: stats(exp), ok, cut, wp: wp / Math.max(1, ok), swp: swp / Math.max(1, ok), n: pairs.length };
  };
  const local = run(pairsLocal, 4000);
  console.log(` local pairs (<=25 tiles apart, maxNodes 4000): found ${local.ok}/${local.n}, cutoff ${local.cut}, expanded mean ${local.e.mean.toFixed(0)}, waypoints ${local.wp.toFixed(1)} -> smoothed ${local.swp.toFixed(1)}`);
  line('findPath', local.t, msf);
  line('smoothPath (r=12)', local.s, msf);
  const any = run(pairsAny, 4000);
  console.log(` random pairs anywhere (maxNodes 4000): found ${any.ok}/${any.n}, cutoff ${any.cut}, expanded mean ${any.e.mean.toFixed(0)}, waypoints ${any.wp.toFixed(1)} -> smoothed ${any.swp.toFixed(1)}`);
  line('findPath', any.t, msf);
  line('smoothPath (r=12)', any.s, msf);
  const full = run(pairsAny.slice(0, 500), 1e6);
  console.log(` random pairs, unlimited budget: found ${full.ok}/${full.n}, expanded mean ${full.e.mean.toFixed(0)} max ${full.e.max}`);
  line('findPath', full.t, msf);
  check(`path (${label}): typical local query p50 < ${PATH_TARGET_MS} ms`, local.t.p50 < PATH_TARGET_MS, msf(local.t.p50).trim());
  check(`path (${label}): local query p95 < ${PATH_TARGET_MS} ms`, local.t.p95 < PATH_TARGET_MS, msf(local.t.p95).trim());
  check(`path (${label}): any-distance query p95 < ${PATH_TARGET_MS} ms`, any.t.p95 < PATH_TARGET_MS, msf(any.t.p95).trim());
}

// ---------------------------------------------------------------- main
console.log(`FOGLINE geobench — node ${process.version}, seed ${SEED}`);
const city = makeCity(SEED);
const citySegs = buildTileSegments(city.w, city.h, city.blocksSight, TILE);
let walk = 0;
for (let y = 0; y < city.h; y++) for (let x = 0; x < city.w; x++) if (city.walkable(x, y)) walk++;
console.log(`generated city ${city.w}x${city.h}: ${walk} walkable tiles (${(walk / city.w / city.h * 100).toFixed(0)}%), ${citySegs.length / 4} sight segments`);
if (process.argv.includes('--print')) {
  for (let y = 0; y < city.h; y++) {
    let s = '';
    for (let x = 0; x < city.w; x++) s += ' #c'[city.t[y * city.w + x]];
    console.log(s);
  }
}
const rng = makeRng(SEED ^ 0x5eed);
benchVis('generated city', citySegs, makeIndex(citySegs, city.w * TILE, city.h * TILE), city, rng);
benchVis400(citySegs, city, rng);
benchPath('generated city', city, rng);

try {
  const { GameMap } = await import('../js/world/map.js');
  const mdef = (await import('../js/data/map_port.js')).default;
  const map = new GameMap(mdef);
  benchVis('real map ' + map.id, map.segs, (x, y, r, out) => map.segsNear(x, y, r, out), map, rng);
  benchPath('real map ' + map.id, map, rng);
} catch (e) {
  console.log('\n(real map skipped: ' + e.message + ')');
}

console.log('\nTargets:');
let fails = 0;
for (const r of results) { console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  (${r.detail})`); if (!r.ok) fails++; }
process.exitCode = fails ? 1 : 0;
