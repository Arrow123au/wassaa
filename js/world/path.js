// FOGLINE — grid pathfinding (geometry agent). Pure module: no DOM, safe in node.
//
// findPath(): A* over the tile grid, 8 directions (orthogonal cost 1, diagonal sqrt2), diagonal moves only
// when both orthogonal neighbours are walkable (no corner cutting), octile heuristic with a tiny weight
// (1 + 1/1024) as tie-breaker (paths stay within 0.1% of optimal, far fewer expansions in open areas).
// The open list is a binary heap over typed arrays with lazy deletion; per-node arrays are stamped with a
// query generation so nothing is cleared between queries. walkable() results are memoised per query.
// smoothPath()/lineWalkable(): greedy string pulling validated by sampling a circle's bounding box.

const SQRT2 = Math.SQRT2;
const DIAG_EXTRA = SQRT2 - 1;
const HWEIGHT = 1 + 1 / 1024;

let capN = 0;
let GS;    // Float64Array g score
let PAR;   // Int32Array parent node index
let OPEN;  // Int32Array generation stamp: GS/PAR valid for this query
let CLOSED; // Int32Array generation stamp: node closed
let WG;    // Int32Array generation stamp for the walkability memo
let WV;    // Uint8Array memoised walkability
let HF = new Float64Array(4096); // heap: f scores
let HI = new Int32Array(4096);   // heap: node indices
let HN = 0;
let gen = 0;

// per-query state (module level to keep the hot loop free of closures)
let GRID = null, GW = 0, GH = 0, GTX = 0, GTY = 0;
let SNAP = -1; // packed result of snap()

/** Stats of the last findPath call (for tools/debug): expanded nodes, heap pushes, result. */
export const pathStats = { expanded: 0, pushed: 0, found: false, cutoff: false };

function ensureGrid(n) {
  if (n <= capN) return;
  let c = capN > 0 ? capN : 1024;
  while (c < n) c *= 2;
  capN = c;
  GS = new Float64Array(c);
  PAR = new Int32Array(c);
  OPEN = new Int32Array(c);
  CLOSED = new Int32Array(c);
  WG = new Int32Array(c);
  WV = new Uint8Array(c);
}

function nextGen() {
  if (gen >= 0x7ffffff0) {
    gen = 0;
    if (capN) { OPEN.fill(0); CLOSED.fill(0); WG.fill(0); }
  }
  return ++gen;
}

function growHeap() {
  const nf = new Float64Array(HF.length * 2); nf.set(HF); HF = nf;
  const ni = new Int32Array(HI.length * 2); ni.set(HI); HI = ni;
}

function hpush(f, node) {
  if (HN >= HF.length) growHeap();
  let k = HN++;
  while (k > 0) {
    const p = (k - 1) >> 1;
    const pf = HF[p];
    if (pf <= f) break;
    HF[k] = pf; HI[k] = HI[p];
    k = p;
  }
  HF[k] = f; HI[k] = node;
}

function hpop() {
  const top = HI[0];
  const n = --HN;
  if (n > 0) {
    const f = HF[n], node = HI[n];
    let k = 0;
    for (;;) {
      let c = 2 * k + 1;
      if (c >= n) break;
      if (c + 1 < n && HF[c + 1] < HF[c]) c++;
      if (HF[c] >= f) break;
      HF[k] = HF[c]; HI[k] = HI[c];
      k = c;
    }
    HF[k] = f; HI[k] = node;
  }
  return top;
}

/** Memoised walkability for the current query (out of bounds = blocked). */
function walk(x, y) {
  if (x < 0 || y < 0 || x >= GW || y >= GH) return false;
  const i = y * GW + x;
  if (WG[i] === gen) return WV[i] === 1;
  const ok = !!GRID.walkable(x, y);
  WG[i] = gen; WV[i] = ok ? 1 : 0;
  return ok;
}

/** Plain bounds-checked walkability (no memo). */
function walkRaw(grid, x, y) {
  return x >= 0 && y >= 0 && x < grid.w && y < grid.h && !!grid.walkable(x, y);
}

function heur(x, y) {
  let dx = x - GTX; if (dx < 0) dx = -dx;
  let dy = y - GTY; if (dy < 0) dy = -dy;
  return (dx > dy ? dx + DIAG_EXTRA * dy : dy + DIAG_EXTRA * dx) * HWEIGHT;
}

function relax(node, x, y, g, from) {
  if (CLOSED[node] === gen) return;
  if (OPEN[node] === gen && g >= GS[node]) return;
  OPEN[node] = gen; GS[node] = g; PAR[node] = from;
  hpush(g + heur(x, y), node);
  pathStats.pushed++;
}

/**
 * Nearest walkable tile to (tx,ty) by Euclidean distance within Chebyshev radius maxR.
 * Writes the packed index y*w+x into SNAP (or -1). Bounds-checked; uses grid.walkable directly.
 */
function snap(grid, tx, ty, maxR) {
  SNAP = -1;
  const w = grid.w, h = grid.h;
  if (walkRaw(grid, tx, ty)) { SNAP = ty * w + tx; return; }
  let bestD = Infinity;
  for (let r = 1; r <= maxR; r++) {
    for (let dy = -r; dy <= r; dy++) {
      const edgeRow = dy === -r || dy === r;
      const step = edgeRow ? 1 : 2 * r;
      for (let dx = -r; dx <= r; dx += step) {
        const x = tx + dx, y = ty + dy;
        const d = dx * dx + dy * dy;
        if (d < bestD && walkRaw(grid, x, y)) { bestD = d; SNAP = y * w + x; }
      }
    }
    if (SNAP >= 0 && bestD <= (r + 1) * (r + 1)) return;
  }
}

function validGrid(grid) {
  return !!grid && grid.w > 0 && grid.h > 0 && typeof grid.walkable === 'function' &&
    Number.isFinite(grid.w) && Number.isFinite(grid.h);
}

/**
 * Nearest walkable tile to (tx,ty) (Euclidean, ties: first found) within a square of radius maxR tiles.
 * @param {{w:number,h:number,walkable:(tx:number,ty:number)=>boolean}} grid
 * @param {number} tx tile x
 * @param {number} ty tile y
 * @param {number} [maxR=3] search radius in tiles
 * @returns {[number,number]|null} the tile itself when walkable; null when nothing is found
 */
export function nearestWalkable(grid, tx, ty, maxR = 3) {
  try {
    if (!validGrid(grid)) return null;
    tx = Math.floor(tx); ty = Math.floor(ty);
    if (!Number.isFinite(tx) || !Number.isFinite(ty)) return null;
    const r = Math.max(0, Math.min(256, Math.floor(+maxR) || 0));
    snap(grid, tx, ty, r);
    if (SNAP < 0) return null;
    const x = SNAP % grid.w;
    return [x, (SNAP - x) / grid.w];
  } catch (e) {
    return null;
  }
}

/**
 * A* path between two world positions.
 * @param {{w:number,h:number,walkable:(tx:number,ty:number)=>boolean}} grid tile grid (e.g. the GameMap)
 * @param {number} sx start x (world px)
 * @param {number} sy start y (world px)
 * @param {number} gx goal x (world px)
 * @param {number} gy goal y (world px)
 * @param {{maxNodes?:number, tile?:number, snap?:number}} [opts] maxNodes: expansion budget (default 4000);
 *   tile: tile size px (default 32); snap: radius in tiles for snapping start/goal onto walkable tiles (default 3)
 * @returns {number[]|null} flat [x1,y1, x2,y2, ...] world-px tile centers; the start tile is excluded and the
 *   goal tile included (when the start had to be snapped, the snapped tile comes first). Start and goal in
 *   the same tile → [goalCenterX, goalCenterY]. null when unreachable, over budget or on bad input.
 */
export function findPath(grid, sx, sy, gx, gy, opts) {
  pathStats.expanded = 0; pathStats.pushed = 0; pathStats.found = false; pathStats.cutoff = false;
  try {
    return astar(grid, sx, sy, gx, gy, opts);
  } catch (e) {
    return null;
  } finally {
    GRID = null;
  }
}

function astar(grid, sx, sy, gx, gy, opts) {
  if (!validGrid(grid)) return null;
  const tile = opts && opts.tile > 0 ? +opts.tile : 32;
  const maxNodes = opts && opts.maxNodes > 0 ? Math.floor(opts.maxNodes) : 4000;
  const snapR = opts && opts.snap >= 0 ? Math.min(64, Math.floor(opts.snap)) : 3;
  const W = Math.floor(grid.w), H = Math.floor(grid.h);
  const stx = Math.floor(sx / tile), sty = Math.floor(sy / tile);
  const gtx = Math.floor(gx / tile), gty = Math.floor(gy / tile);
  if (!Number.isFinite(stx) || !Number.isFinite(sty) || !Number.isFinite(gtx) || !Number.isFinite(gty)) return null;

  snap(grid, stx, sty, snapR);
  const start = SNAP;
  if (start < 0) return null;
  snap(grid, gtx, gty, snapR);
  const goal = SNAP;
  if (goal < 0) return null;
  const startSnapped = !(stx === start % W && sty === Math.floor(start / W) && stx >= 0 && stx < W);
  const half = tile / 2;

  if (start === goal) {
    pathStats.found = true;
    const x = goal % W;
    return [x * tile + half, (goal - x) / W * tile + half];
  }

  ensureGrid(W * H);
  GRID = grid; GW = W; GH = H;
  GTX = goal % W; GTY = (goal - GTX) / W;
  nextGen();
  HN = 0;

  {
    const x = start % W, y = (start - x) / W;
    OPEN[start] = gen; GS[start] = 0; PAR[start] = -1;
    hpush(heur(x, y), start);
  }
  let expanded = 0;
  let found = false;
  while (HN > 0) {
    const cur = hpop();
    if (CLOSED[cur] === gen) continue;
    CLOSED[cur] = gen;
    if (cur === goal) { found = true; break; }
    if (++expanded > maxNodes) { pathStats.cutoff = true; break; }
    const cx = cur % W, cy = (cur - cx) / W;
    const g = GS[cur];
    const wE = walk(cx + 1, cy), wW = walk(cx - 1, cy), wS = walk(cx, cy + 1), wN = walk(cx, cy - 1);
    if (wE) relax(cur + 1, cx + 1, cy, g + 1, cur);
    if (wW) relax(cur - 1, cx - 1, cy, g + 1, cur);
    if (wS) relax(cur + W, cx, cy + 1, g + 1, cur);
    if (wN) relax(cur - W, cx, cy - 1, g + 1, cur);
    const gd = g + SQRT2;
    if (wE && wS && walk(cx + 1, cy + 1)) relax(cur + W + 1, cx + 1, cy + 1, gd, cur);
    if (wE && wN && walk(cx + 1, cy - 1)) relax(cur - W + 1, cx + 1, cy - 1, gd, cur);
    if (wW && wS && walk(cx - 1, cy + 1)) relax(cur + W - 1, cx - 1, cy + 1, gd, cur);
    if (wW && wN && walk(cx - 1, cy - 1)) relax(cur - W - 1, cx - 1, cy - 1, gd, cur);
  }
  pathStats.expanded = expanded;
  if (!found) return null;
  pathStats.found = true;

  // reconstruct: goal back to (excluding) start
  let len = 0;
  for (let c = goal; c !== start && c >= 0; c = PAR[c]) len++;
  const extra = startSnapped ? 1 : 0;
  const res = new Array(2 * (len + extra)).fill(0);
  let k = res.length;
  for (let c = goal; c !== start && c >= 0; c = PAR[c]) {
    const x = c % W, y = (c - x) / W;
    res[--k] = y * tile + half;
    res[--k] = x * tile + half;
  }
  if (extra) {
    const x = start % W, y = (start - x) / W;
    res[0] = x * tile + half; res[1] = y * tile + half;
  }
  return res;
}

/**
 * True when a circle of `radius` can travel the straight segment (x0,y0)→(x1,y1): the segment is sampled
 * every <= tile/4 px and every tile under the circle's bounding box (its footprint corners) must be walkable.
 * Conservative near convex corners. Out-of-grid tiles count as blocked.
 * @param {{w:number,h:number,walkable:(tx:number,ty:number)=>boolean}} grid
 * @param {number} x0 world px
 * @param {number} y0 world px
 * @param {number} x1 world px
 * @param {number} y1 world px
 * @param {number} [radius=0] px
 * @param {number} [tile=32] px
 * @returns {boolean}
 */
export function lineWalkable(grid, x0, y0, x1, y1, radius = 0, tile = 32) {
  try {
    if (!validGrid(grid)) return false;
    if (!(tile > 0)) tile = 32;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (!Number.isFinite(len) || !Number.isFinite(x0) || !Number.isFinite(y0)) return false;
    const r = radius > 1e-6 ? radius - 1e-6 : 0; // a circle that only touches a tile edge is fine
    const steps = Math.max(1, Math.ceil(len / (tile / 4)));
    const inv = 1 / tile;
    let px0 = 1e9, px1 = -1e9, py0 = 1e9, py1 = -1e9; // last checked tile box
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + dx * t, y = y0 + dy * t;
      const tx0 = Math.floor((x - r) * inv), tx1 = Math.floor((x + r) * inv);
      const ty0 = Math.floor((y - r) * inv), ty1 = Math.floor((y + r) * inv);
      if (tx0 === px0 && tx1 === px1 && ty0 === py0 && ty1 === py1) continue;
      for (let ty = ty0; ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          if (!walkRaw(grid, tx, ty)) return false;
        }
      }
      px0 = tx0; px1 = tx1; py0 = ty0; py1 = ty1;
    }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Remove waypoints that can be skipped: collinear points are dropped, then greedy string pulling keeps
 * a waypoint only when lineWalkable() fails for the straight segment that would skip it.
 * @param {{w:number,h:number,walkable:(tx:number,ty:number)=>boolean}} grid
 * @param {number[]} pts flat waypoints (as returned by findPath)
 * @param {number} [radius=12] mover radius px
 * @param {number} [tile=32] tile size px
 * @param {number} [sx] optional current position x: when given (with sy) the first waypoint may be skipped too
 * @param {number} [sy] optional current position y
 * @returns {number[]} new flat waypoint array; first (unless sx/sy given) and last waypoints are kept
 */
export function smoothPath(grid, pts, radius = 12, tile = 32, sx, sy) {
  try {
    if (!pts || pts.length < 2) return [];
    const m = pts.length >> 1;
    // 1. drop collinear interior points (same direction in and out)
    const c = [pts[0], pts[1]];
    for (let i = 1; i < m - 1; i++) {
      const ax = c[c.length - 2], ay = c[c.length - 1];
      const bx = pts[2 * i], by = pts[2 * i + 1], nx = pts[2 * i + 2], ny = pts[2 * i + 3];
      const d1x = bx - ax, d1y = by - ay, d2x = nx - bx, d2y = ny - by;
      const cr = d1x * d2y - d1y * d2x, dot = d1x * d2x + d1y * d2y;
      const l = (d1x * d1x + d1y * d1y) * (d2x * d2x + d2y * d2y);
      if (dot > 0 && cr * cr <= 1e-18 * l) continue;
      c.push(bx, by);
    }
    if (m > 1) c.push(pts[2 * m - 2], pts[2 * m - 1]);
    if (!validGrid(grid)) return c;
    const n = c.length >> 1;
    // 2. greedy string pulling
    const hasStart = Number.isFinite(sx) && Number.isFinite(sy);
    const out = [];
    let ax, ay, k;
    if (hasStart) { ax = sx; ay = sy; k = 0; }
    else { ax = c[0]; ay = c[1]; out.push(ax, ay); k = 1; }
    while (k < n) {
      let best = k;
      for (let j = k + 1; j < n; j++) {
        if (lineWalkable(grid, ax, ay, c[2 * j], c[2 * j + 1], radius, tile)) best = j;
        else break;
      }
      ax = c[2 * best]; ay = c[2 * best + 1];
      out.push(ax, ay);
      k = best + 1;
    }
    return out;
  } catch (e) {
    return pts && pts.length >= 2 ? Array.from(pts) : [];
  }
}
