// FOGLINE — line-of-sight visibility polygon (geometry agent). Pure module: no DOM, safe in node.
//
// visibilityPolygon() is an angular sweep (in the spirit of Red Blob Games' "2D visibility"):
//  1. every candidate wall segment is translated to the origin, clipped to the square of half-size
//     `radius`, oriented so it runs in increasing angle, and becomes an add/remove event pair keyed by
//     a pseudo-angle (position along the perimeter of the unit square — monotonic with atan2, no trig);
//  2. events are sorted (allocation-free quicksort on typed arrays) and swept from angle -PI to +PI
//     while an unordered "active" set holds the segments spanning the current angle;
//  3. for every interval between consecutive event angles the nearest active segment is sampled just
//     after the interval start and just before its end (two samples, so segments that cross each other
//     inside an interval are resolved by inserting their intersection point);
//  4. polygon vertices are emitted where the nearest segment changes; the square's edges are the
//     default occluder (its 4 corners are events), so empty input yields the clipped square.
// All scratch memory lives in module-level typed arrays that only grow; a call allocates nothing.

const TOL_GROUP = 1e-9; // events closer than this (pseudo-angle units ~ radians) form one group
const NARROW = 1e-6;    // intervals narrower than this are sampled once, in the middle
const LAMBDA = 1e-5;    // relative offset of the start/end samples inside an interval
const EPS_PT = 1e-6;    // px; consecutive output points closer than this are merged

// ---- scratch buffers (grown on demand, never shrunk) ----
let cap = 0;
let SAX, SAY, SBX, SBY, SEX, SEY, SC; // per clipped segment, origin-relative: start A, end B, B-A, cross(A,B)
let POS, ACT;                        // POS[seg] = index in ACT or -1; ACT = active segment list
let EKEY, EID;                       // sort key (pseudo-angle) and event id, permuted together by the sort
let EU, EV;                          // per event id: direction scaled onto the unit square (max(|u|,|v|) = 1)
const STACK = new Int32Array(256);   // quicksort range stack
let nAct = 0;

// ---- output state for emit() ----
let OUT = null, ON = 0, OCAP = 0;
// Double-valued scratch state lives in a typed array: writing doubles into module-level `let`s can box
// them (a HeapNumber allocation per write on some V8 versions); typed-array stores never allocate.
const DS = new Float64Array(8);
const OX = 0, OY = 1, RR = 2, LX = 3, LY = 4, LB0 = 5, LB1 = 6; // indices into DS

function grow(n) {
  let c = cap > 0 ? cap : 512;
  while (c < n) c *= 2;
  cap = c;
  SAX = new Float64Array(c); SAY = new Float64Array(c);
  SBX = new Float64Array(c); SBY = new Float64Array(c);
  SEX = new Float64Array(c); SEY = new Float64Array(c);
  SC = new Float64Array(c);
  POS = new Int32Array(c).fill(-1);
  ACT = new Int32Array(c);
  const e = 2 * c + 8;
  EKEY = new Float64Array(e); EID = new Int32Array(e);
  EU = new Float64Array(e); EV = new Float64Array(e);
}
grow(512);

/**
 * Store event `e` for the origin-relative point (x,y) (must not be (0,0)). Returns its pseudo-angle:
 * the position along the perimeter of the unit square, 0 at west, 2 north, 4 east, 6 south, 8 west
 * again — i.e. increasing with atan2(y,x) from -PI to PI (canvas convention, y down).
 */
function setEvent(e, x, y) {
  const ax = x < 0 ? -x : x, ay = y < 0 ? -y : y;
  let s, u, v;
  if (ax >= ay) {
    u = x < 0 ? -1 : 1; v = y / ax;
    s = x < 0 ? (v <= 0 ? -v : 8 - v) : 4 + v;
  } else {
    v = y < 0 ? -1 : 1; u = x / ay;
    s = y < 0 ? 2 + u : 6 - u;
  }
  if (s === 0) s = 0; // normalise -0
  EKEY[e] = s; EID[e] = e; EU[e] = u; EV[e] = v;
  return s;
}

function setSynthetic(e, s, u, v) { EKEY[e] = s; EID[e] = e; EU[e] = u; EV[e] = v; }

/** Liang–Barsky helper: constrain p*t <= q. Returns false when the segment is rejected. */
function lb(p, q) {
  if (p === 0) return q >= 0;
  const r = q / p;
  if (p < 0) { if (r > DS[LB1]) return false; if (r > DS[LB0]) DS[LB0] = r; }
  else { if (r < DS[LB0]) return false; if (r < DS[LB1]) DS[LB1] = r; }
  return true;
}

/** In-place sort of EKEY[0..n) ascending, carrying EID along (median-of-3 Hoare quicksort + insertion). */
function sortEvents(n) {
  let sp = 0;
  STACK[sp++] = 0; STACK[sp++] = n - 1;
  while (sp > 0) {
    let hi = STACK[--sp], lo = STACK[--sp];
    while (hi - lo > 20) {
      const mid = (lo + hi) >>> 1;
      if (EKEY[mid] < EKEY[lo]) swapEv(lo, mid);
      if (EKEY[hi] < EKEY[lo]) swapEv(lo, hi);
      if (EKEY[hi] < EKEY[mid]) swapEv(mid, hi);
      const pivot = EKEY[mid];
      let i = lo - 1, j = hi + 1;
      for (;;) {
        do i++; while (EKEY[i] < pivot);
        do j--; while (EKEY[j] > pivot);
        if (i >= j) break;
        swapEv(i, j);
      }
      // recurse into the smaller half first (push the larger) to bound the stack
      if (j - lo < hi - j) { STACK[sp++] = j + 1; STACK[sp++] = hi; hi = j; }
      else { STACK[sp++] = lo; STACK[sp++] = j; lo = j + 1; }
    }
    for (let i = lo + 1; i <= hi; i++) {
      const k = EKEY[i], id = EID[i];
      let j = i - 1;
      while (j >= lo && EKEY[j] > k) { EKEY[j + 1] = EKEY[j]; EID[j + 1] = EID[j]; j--; }
      EKEY[j + 1] = k; EID[j + 1] = id;
    }
  }
}

function swapEv(a, b) {
  const k = EKEY[a]; EKEY[a] = EKEY[b]; EKEY[b] = k;
  const i = EID[a]; EID[a] = EID[b]; EID[b] = i;
}

/** Nearest active segment along direction (dx,dy), or -1 when nothing is active. */
function nearest(dx, dy) {
  let best = -1, bt = Infinity;
  for (let k = 0; k < nAct; k++) {
    const j = ACT[k];
    const den = dx * SEY[j] - dy * SEX[j];
    if (den > 0) {
      const t = SC[j] / den;
      if (t < bt) { bt = t; best = j; }
    }
  }
  return best;
}

/** Append an origin-relative point to the output (merging near-duplicates, never overflowing). */
function emit(x, y) {
  const dx = x - DS[LX], dy = y - DS[LY];
  if (dx < EPS_PT && dx > -EPS_PT && dy < EPS_PT && dy > -EPS_PT) return;
  if (ON >= OCAP) return;
  OUT[2 * ON] = DS[OX] + x;
  OUT[2 * ON + 1] = DS[OY] + y;
  ON++;
  DS[LX] = x; DS[LY] = y;
}

/** Emit the point where direction (u,v) meets segment s (or the clip square when s < 0). */
function emitHit(s, u, v) {
  const R = DS[RR];
  if (s < 0) { emit(u * R, v * R); return; }
  const den = u * SEY[s] - v * SEX[s];
  if (den > 0) {
    let t = SC[s] / den;
    if (t > R) t = R; // (u,v) lies on the unit square, so t = R is the clip boundary
    emit(u * t, v * t);
    return;
  }
  // numerically degenerate direction: fall back to the endpoint closest in angle
  const ax = SAX[s], ay = SAY[s], bx = SBX[s], by = SBY[s];
  const ca = Math.abs(u * ay - v * ax) / (Math.abs(ax) + Math.abs(ay));
  const cb = Math.abs(u * by - v * bx) / (Math.abs(bx) + Math.abs(by));
  if (ca <= cb) emit(ax, ay); else emit(bx, by);
}

/**
 * Segments a and b were nearest at the start / end of the interval (lu,lv)..(nu,nv) respectively:
 * they cross inside it. Emit their intersection if it really lies inside the interval and on both.
 */
function emitCross(a, b, lu, lv, nu, nv) {
  const exA = SEX[a], eyA = SEY[a], exB = SEX[b], eyB = SEY[b];
  const den = exA * eyB - eyA * exB;
  if (den * den <= 1e-24 * (exA * exA + eyA * eyA) * (exB * exB + eyB * eyB)) return; // parallel
  const dx = SAX[b] - SAX[a], dy = SAY[b] - SAY[a];
  const ua = (dx * eyB - dy * exB) / den;
  const ub = (dx * eyA - dy * exA) / den;
  if (!(ua >= -1e-9 && ua <= 1 + 1e-9 && ub >= -1e-9 && ub <= 1 + 1e-9)) return;
  const x = SAX[a] + ua * exA, y = SAY[a] + ua * eyA;
  if (lu * y - lv * x <= 0 || x * nv - y * nu <= 0) return; // not strictly inside the interval
  emit(x, y);
}

/**
 * Compute the visibility polygon around (ox,oy).
 *
 * @param {Float32Array|number[]} segs wall segments [x0,y0,x1,y1, ...] in world px (any angle).
 * @param {Int32Array|number[]|null} idx indices of the segments to use (e.g. from map.segsNear);
 *   pass null to use segments 0..count-1 (count < 0 or undefined = all).
 * @param {number} count number of entries of `idx` to use.
 * @param {number} ox origin x (world px)
 * @param {number} oy origin y (world px)
 * @param {number} radius half-size of the axis-aligned clip square around the origin (px).
 * @param {Float32Array|number[]} out receives x,y pairs in world px (preallocate >= 4096 floats).
 * @returns {number} number of points written. The polygon is star-shaped around the origin, sorted by
 *   increasing angle (atan2 from -PI to PI, i.e. clockwise on a y-down canvas), not explicitly closed
 *   (last point connects to the first). Returns 0 for invalid radius/origin/output.
 *   Segments through the origin (edge-on / origin on an endpoint) do not occlude.
 */
export function visibilityPolygon(segs, idx, count, ox, oy, radius, out) {
  try {
    return sweep(segs, idx, count, ox, oy, radius, out);
  } catch (e) {
    return 0;
  }
}

function sweep(segs, idx, count, ox, oy, radius, out) {
  if (!out || !(out.length >= 8)) return 0;
  const R = +radius;
  if (!(R > 0 && R < Infinity)) return 0;
  ox = +ox; oy = +oy;
  if (!(ox - ox === 0 && oy - oy === 0)) return 0;

  const segLen = segs && segs.length ? segs.length : 0;
  let n;
  if (idx) n = Math.min(count > 0 ? Math.floor(count) : 0, idx.length >>> 0);
  else n = count === undefined || count === null || count < 0 ? segLen >> 2 : Math.min(Math.floor(count) || 0, segLen >> 2);
  if (!segLen) n = 0;
  if (n > cap) grow(n);
  POS.fill(-1, 0, n);
  nAct = 0;

  // ---- 1. clip, orient and turn segments into events ----
  let nSeg = 0;
  for (let k = 0; k < n; k++) {
    const j = idx ? idx[k] : k;
    if (!(j >= 0)) continue;
    const o = 4 * j;
    if (o + 3 >= segLen) continue;
    let ax = segs[o] - ox, ay = segs[o + 1] - oy, bx = segs[o + 2] - ox, by = segs[o + 3] - oy;
    if (!(ax - ax === 0 && ay - ay === 0 && bx - bx === 0 && by - by === 0)) continue; // NaN / Infinity
    if ((ax < -R && bx < -R) || (ax > R && bx > R) || (ay < -R && by < -R) || (ay > R && by > R)) continue;
    if (ax < -R || ax > R || ay < -R || ay > R || bx < -R || bx > R || by < -R || by > R) {
      const dx = bx - ax, dy = by - ay;
      DS[LB0] = 0; DS[LB1] = 1;
      if (!(lb(-dx, ax + R) && lb(dx, R - ax) && lb(-dy, ay + R) && lb(dy, R - ay))) continue;
      const t0 = DS[LB0], t1 = DS[LB1];
      if (!(t1 > t0)) continue;
      bx = ax + t1 * dx; by = ay + t1 * dy;
      ax = ax + t0 * dx; ay = ay + t0 * dy;
      ax = ax < -R ? -R : ax > R ? R : ax; ay = ay < -R ? -R : ay > R ? R : ay;
      bx = bx < -R ? -R : bx > R ? R : bx; by = by < -R ? -R : by > R ? R : by;
    }
    let ex = bx - ax, ey = by - ay;
    if (!(ex * ex + ey * ey > 1e-18)) continue; // zero length
    let C = ax * by - ay * bx;
    if (C === 0) continue; // collinear with the origin (edge-on, or origin on the segment/endpoint)
    if (ax * bx + ay * by > 0 && C * C <= 1e-20 * (ax * ax + ay * ay) * (bx * bx + by * by)) continue; // ~edge-on
    if (C < 0) { // orient by increasing angle
      let t = ax; ax = bx; bx = t; t = ay; ay = by; by = t;
      ex = -ex; ey = -ey; C = -C;
    }
    SAX[nSeg] = ax; SAY[nSeg] = ay; SBX[nSeg] = bx; SBY[nSeg] = by;
    SEX[nSeg] = ex; SEY[nSeg] = ey; SC[nSeg] = C;
    const e0 = 2 * nSeg, e1 = e0 + 1;
    const s0 = setEvent(e0, ax, ay);
    const s1 = setEvent(e1, bx, by);
    if (s1 === 0) EKEY[e1] = 8; // ends exactly on the west ray (angle +PI)
    else if (s1 < s0) {
      if (s0 - s1 > 2) { POS[nSeg] = nAct; ACT[nAct++] = nSeg; } // spans the +-PI seam: active from the start
      else EKEY[e1] = s0; // rounding glitch on a hair-thin span: zero extent
    }
    nSeg++;
  }

  // synthetic events: sweep start/end on the west ray and the 4 square corners
  const base = 2 * nSeg;
  setSynthetic(base, 0, -1, 0);
  setSynthetic(base + 1, 8, -1, 0);
  setSynthetic(base + 2, 1, -1, -1);
  setSynthetic(base + 3, 3, 1, -1);
  setSynthetic(base + 4, 5, 1, 1);
  setSynthetic(base + 5, 7, -1, 1);
  const nEv = base + 6;
  sortEvents(nEv);

  // ---- 2. sweep ----
  OUT = out; ON = 0; OCAP = out.length >> 1;
  DS[OX] = ox; DS[OY] = oy; DS[RR] = R; DS[LX] = NaN; DS[LY] = NaN;
  let i = 0, sPrev = -1, sFirst = -1, first = true;
  while (i < nEv) {
    // group of (nearly) simultaneous events [i, g1)
    let g1 = i + 1, lastK = EKEY[i];
    while (g1 < nEv && EKEY[g1] - lastK <= TOL_GROUP) { lastK = EKEY[g1]; g1++; }
    let terminal = false, corner = -1;
    for (let k = i; k < g1; k++) { // adds first, so a zero-extent segment never stays active
      const e = EID[k];
      if (e < base) {
        if ((e & 1) === 0) { const s = e >> 1; if (POS[s] < 0) { POS[s] = nAct; ACT[nAct++] = s; } }
      } else if (e === base + 1) terminal = true;
      else if (e >= base + 2) corner = e;
    }
    for (let k = i; k < g1; k++) {
      const e = EID[k];
      if (e < base && (e & 1) === 1) {
        const s = e >> 1, p = POS[s];
        if (p >= 0) { const last = ACT[--nAct]; ACT[p] = last; POS[last] = p; POS[s] = -1; }
      }
    }
    const eF = EID[i], eL = EID[g1 - 1];
    if (terminal || g1 >= nEv) { // back on the west ray: close the polygon
      if (sPrev === sFirst) {
        // same occluder continues across the seam: the seam vertex is redundant, drop it
        if (ON > 1) { out.copyWithin(0, 2, 2 * ON); ON--; }
      } else {
        emitHit(sPrev, EU[eF], EV[eF]);
      }
      break;
    }
    const lu = EU[eL], lv = EV[eL];
    const eN = EID[g1], nu = EU[eN], nv = EV[eN];
    let sA = -1, sB = -1;
    if (nAct > 0) {
      if (EKEY[g1] - lastK < NARROW) sA = sB = nearest(lu + nu, lv + nv);
      else {
        sA = nearest(lu + LAMBDA * (nu - lu), lv + LAMBDA * (nv - lv));
        sB = nAct === 1 ? sA : nearest(nu + LAMBDA * (lu - nu), nv + LAMBDA * (lv - nv));
      }
    }
    if (first) { first = false; sFirst = sA; emitHit(sA, lu, lv); }
    else if (sPrev !== sA) { emitHit(sPrev, EU[eF], EV[eF]); emitHit(sA, lu, lv); }
    else if (sA < 0 && corner >= 0) emit(EU[corner] * R, EV[corner] * R);
    if (sA !== sB && sA >= 0 && sB >= 0) emitCross(sA, sB, lu, lv, nu, nv);
    sPrev = sB;
    i = g1;
  }
  // final duplicate (last point == first point)
  if (ON > 1) {
    const dx = out[2 * ON - 2] - out[0], dy = out[2 * ON - 1] - out[1];
    if (dx * dx + dy * dy < 1e-8) ON--;
  }
  OUT = null;
  return ON;
}

/**
 * Even-odd point-in-polygon test.
 * @param {number} px
 * @param {number} py
 * @param {Float32Array|number[]} poly x,y pairs
 * @param {number} n number of points (as returned by visibilityPolygon)
 * @returns {boolean}
 */
export function pointInPolygon(px, py, poly, n) {
  if (!poly) return false;
  let m = n | 0;
  const lim = poly.length >> 1;
  if (m > lim) m = lim;
  if (m < 3) return false;
  let inside = false;
  let xj = poly[2 * m - 2], yj = poly[2 * m - 1];
  for (let i = 0; i < m; i++) {
    const xi = poly[2 * i], yi = poly[2 * i + 1];
    if ((yi > py) !== (yj > py) && px < xi + ((py - yi) * (xj - xi)) / (yj - yi)) inside = !inside;
    xj = xi; yj = yi;
  }
  return inside;
}

/**
 * Signed shoelace area of a polygon (positive for the order visibilityPolygon produces).
 * @param {Float32Array|number[]} poly x,y pairs
 * @param {number} n number of points
 * @returns {number}
 */
export function polygonArea(poly, n) {
  if (!poly) return 0;
  let m = n | 0;
  const lim = poly.length >> 1;
  if (m > lim) m = lim;
  if (m < 3) return 0;
  let a = 0;
  let xj = poly[2 * m - 2], yj = poly[2 * m - 1];
  for (let i = 0; i < m; i++) {
    const xi = poly[2 * i], yi = poly[2 * i + 1];
    a += xj * yi - xi * yj;
    xj = xi; yj = yi;
  }
  return a / 2;
}

/**
 * Build merged sight-blocking edge segments for a tile grid (same layout as GameMap.segs: boundary
 * edges between blocking and open tiles, merged into maximal runs per facing, so they never cross).
 * Build-time helper for tests/tools; not a hot path.
 * @param {number} w grid width (tiles)
 * @param {number} h grid height (tiles)
 * @param {(tx:number, ty:number) => boolean} blocks true when the tile blocks sight
 * @param {number} [tile=32] tile size in px
 * @param {boolean} [outsideBlocks=true] treat out-of-grid as blocking (adds edges along the border)
 * @returns {Float32Array} [x0,y0,x1,y1, ...]
 */
export function buildTileSegments(w, h, blocks, tile = 32, outsideBlocks = true) {
  const segs = [];
  if (!(w > 0 && h > 0) || typeof blocks !== 'function') return new Float32Array(0);
  const B = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? !!outsideBlocks : !!blocks(x, y));
  for (let y = 0; y <= h; y++) {
    let start = -1, kind = 0;
    for (let x = 0; x <= w; x++) {
      let k = 0;
      if (x < w) { const a = B(x, y - 1), b = B(x, y); if (a !== b) k = a ? 1 : 2; }
      if (k !== kind) { if (kind) segs.push(start * tile, y * tile, x * tile, y * tile); start = x; kind = k; }
    }
  }
  for (let x = 0; x <= w; x++) {
    let start = -1, kind = 0;
    for (let y = 0; y <= h; y++) {
      let k = 0;
      if (y < h) { const a = B(x - 1, y), b = B(x, y); if (a !== b) k = a ? 1 : 2; }
      if (k !== kind) { if (kind) segs.push(x * tile, start * tile, x * tile, y * tile); start = y; kind = k; }
    }
  }
  return new Float32Array(segs);
}
