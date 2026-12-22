// FOGLINE — js/render/sprites.js (art agent)
//
// Procedural world art for the raid view. Canvas 2D primitives only: no images, no emoji,
// no shadowBlur / filters. Everything is drawn in WORLD coordinates (1 unit = 1 px at zoom 1);
// the caller applies the camera transform.
//
//   paintTiles(ctx, map, tx0, ty0, tw, th)   static layer (floors, walls, props) for a tile rect
//   drawActor(ctx, a, t)                     living character
//   drawCorpse(ctx, a, t)                    dead character
//   drawContainer(ctx, c, t, hi)             lootable container (+ soft highlight pulse)
//   drawGroundItem(ctx, g, t)                dropped item
//   drawSwitch(ctx, s, t, hi)                wall control panel with lamp
//   drawExtract(ctx, ex, t)                  extraction zone ground markings
//   drawWater(ctx, x0, y0, x1, y1, t, map)   animated ripples over visible water tiles
//
// Static painting is deterministic (integer hashes of tile coordinates, never Math.random) and
// seamless across chunk borders: every call clips to its own rect; floors and shadows never leave
// their tile and only look at neighbours through map.charAt; walls, container stacks, wrecks,
// cover and trees are drawn from the rect plus a 1-tile margin in one fixed global order; multi-tile
// units ('H' stacks, 'v' wrecks) come from a per-map partition cached by map.version, so every tile
// of a block agrees on its unit. Verified op-for-op (whole map vs 16x16 / 7x5 / 3x4 / 2x1 / 1x1
// chunks). Pixels can still differ by a few levels on anti-aliased edges that cross a chunk edge:
// Chrome rasterises a path slightly differently when a clip cuts through it (not visible).

import { SUPPLY } from '../config.js';
import { TAU, wrapAngle } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { paintRefinery } from './refinery.js';
import { paintShipyard, paintYardGround, ownedTiles } from './shipyard.js';

const TS = 32;                 // design tile size (SPEC TILE)
const OUT = '#060a0a';         // outline for characters and props
const BONE = '#e8e4d8';
const FLARE = '#ff4d3a';
const RIM = 'rgba(236,240,232,0.26)';

let _warned = 0;
function warn(e) { if (_warned++ < 4) { try { console.warn('[sprites]', e); } catch (_) { /* ignore */ } } }
const fin = (v, d) => (typeof v === 'number' && v - v === 0 ? v : d);

/* =========================================================================================
 * Hashing (deterministic per-tile variation)
 * ======================================================================================= */

function hashInt(x, y, s) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x632be5ab, 0x165667b1) ^ Math.imul((s | 0) + 0x5bd1e995, 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
const h01 = (x, y, s) => hashInt(x, y, s) / 4294967296;

// Tiny module-level xorshift stream, re-seeded per tile/object (allocation free).
let RS = 1;
function seed(x, y, s) { RS = hashInt(x, y, s) | 1; }
function rnd() { let v = RS; v ^= v << 13; v ^= v >>> 17; v ^= v << 5; RS = v; return (v >>> 0) / 4294967296; }

function strHash(s) {
  if (typeof s === 'number') return hashInt(s | 0, 7, 3);
  s = s == null ? '' : String(s);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h ^ (h >>> 15)) >>> 0;
}

/* =========================================================================================
 * Colour helpers (module init only)
 * ======================================================================================= */

function hex2(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbHex(r, g, b) {
  const c = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
  return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1);
}
function mix(a, b, t) { const A = hex2(a), B = hex2(b); return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function mul(a, k) { const A = hex2(a); return rgbHex(A[0] * k, A[1] * k, A[2] * k); }
function desat(a, t) {
  const A = hex2(a), l = A[0] * 0.3 + A[1] * 0.59 + A[2] * 0.11;
  return rgbHex(A[0] + (l - A[0]) * t, A[1] + (l - A[1]) * t, A[2] + (l - A[2]) * t);
}
function rgba(hex, a) { const A = hex2(hex); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }

/* =========================================================================================
 * Path helpers
 * ======================================================================================= */

/** Rounded-rect sub-path (no ctx.roundRect: older iOS Safari lacks it). */
function rr(g, x, y, w, h, r) {
  if (r <= 0.01) { g.rect(x, y, w, h); return; }
  if (r > w / 2) r = w / 2;
  if (r > h / 2) r = h / 2;
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function circ(g, x, y, r) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
function fillCirc(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

/* =========================================================================================
 * Map access for the static painter
 * ======================================================================================= */

let X = null;   // ctx being painted
let M = null;   // map being painted

function C(tx, ty) { const c = M.charAt(tx, ty); return typeof c === 'string' ? c : ''; }
let OWN = null; // tiles a site landmark draws itself (ownedTiles), or null
/** Like C, but tiles drawn by a landmark read as open floor: no default wall joins, stacks, cover or tile shadows there. */
function S(tx, ty) { return OWN && tx >= 0 && ty >= 0 && tx < M.w && ty < M.h && OWN[ty * M.w + tx] ? '.' : C(tx, ty); }
const FLOORS = '",.:_=+';
const CONTS = 'KWMFXSLBP';
const isFloorC = (c) => c.length === 1 && FLOORS.indexOf(c) >= 0;
const isContC = (c) => c.length === 1 && CONTS.indexOf(c) >= 0;
/** Tall blockers that cast shadows. */
const isTall = (c) => c === '#' || c === '%' || c === 'H' || c === 'D';
/** Joins visually with a wall (no lip / edge drawn). Map edge counts as joined. */
const joinWall = (c) => c === '#' || c === '%' || c === 'H' || c === 'D' || c === '' || c === ' ';
/** Part of a wall line (for window / door / doorway orientation). */
const wallish = (c) => c === '#' || c === '%' || c === 'H' || c === 'D' || c === 'w';
const isWater = (c) => c === '~';
const isLand = (c) => c !== '~' && c !== '' && c !== ' ';
const roadish = (c) => c === ',' || c === 'v';

function fcOf(tx, ty) {
  let f = '';
  if (typeof M.floorChar === 'function') { try { f = M.floorChar(tx, ty); } catch (e) { f = ''; } }
  if (typeof f !== 'string' || !isFloorC(f)) return '';
  return f === '+' ? '_' : f;
}
/** Floor char of a tile (floors as-is, container/spawn tiles via map.floorChar). '' if none. */
function effFloor(tx, ty) {
  const c = C(tx, ty);
  if (isFloorC(c)) return c;
  if (isContC(c)) return fcOf(tx, ty) || '.';
  return '';
}
const FL_ORDER = '_=.:,"';
const _cnt = new Int16Array(8);
let _mfx = 0, _mfy = 0;
/** Most common floor among the 4 neighbours (dflt wins ties); sets _mfx/_mfy to a source tile. */
function majorityFloor(tx, ty, dflt) {
  _cnt.fill(0);
  for (let i = 0; i < 4; i++) {
    const nx = tx + (i === 2 ? -1 : i === 3 ? 1 : 0), ny = ty + (i === 0 ? -1 : i === 1 ? 1 : 0);
    let f = effFloor(nx, ny);
    if (f === '+') f = '_';
    const k = f ? FL_ORDER.indexOf(f) : -1;
    if (k >= 0) _cnt[k]++;
  }
  let best = -1, bestN = 0;
  const dk = FL_ORDER.indexOf(dflt);
  for (let k = 0; k < FL_ORDER.length; k++) {
    const n = _cnt[k];
    if (n > bestN || (n === bestN && n > 0 && k === dk)) { best = k; bestN = n; }
  }
  if (best < 0) { _mfx = tx; _mfy = ty; return dflt; }
  const f = FL_ORDER[best];
  for (let i = 0; i < 4; i++) {
    const nx = tx + (i === 2 ? -1 : i === 3 ? 1 : 0), ny = ty + (i === 0 ? -1 : i === 1 ? 1 : 0);
    let e = effFloor(nx, ny);
    if (e === '+') e = '_';
    if (e === f) { _mfx = nx; _mfy = ny; break; }
  }
  return f;
}
/** Floor to show for a neighbouring tile seen through a doorway/window half. */
function sideFloor(tx, ty) {
  const f = effFloor(tx, ty);
  if (f && f !== '+') return f;
  if (f === '+') return '_';
  const c = C(tx, ty);
  if (c === '~') return '~';
  if (c === 'f' || c === 'T' || c === 'v' || c === 'c') return majorityFloor(tx, ty, '.');
  return '_';
}

/* ------------------------------------------------------------- indoor room materials */
// Each connected region of '_' floor (doorways split rooms) gets one material, so rooms read as
// distinct spaces while staying seamless across chunks. Cached per map object + version.
const _rooms = new WeakMap();
function roomMat(tx, ty) {
  const w = M.w | 0, h = M.h | 0;
  if (w > 0 && h > 0 && w * h <= 4194304 && tx >= 0 && ty >= 0 && tx < w && ty < h) {
    let rc = null;
    try { rc = _rooms.get(M); } catch (e) { rc = null; }
    const ver = M.version | 0;
    if (!rc || rc.ver !== ver || rc.w !== w || rc.h !== h) {
      rc = buildRooms(w, h, ver);
      try { _rooms.set(M, rc); } catch (e) { /* non-object map */ }
    }
    const m = rc.mat[ty * w + tx];
    if (m !== 255) return m;
  }
  return hashInt(tx >> 3, ty >> 3, 41) % 4;
}
function buildRooms(w, h, ver) {
  const n = w * h, mat = new Uint8Array(n).fill(255), room = new Uint8Array(n), q = new Int32Array(n);
  for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) if (effFloor(tx, ty) === '_') room[ty * w + tx] = 1;
  for (let i = 0; i < n; i++) {
    if (!room[i] || mat[i] !== 255) continue;
    const m = hashInt(i, 1, 43) % 4;
    let qh = 0, qt = 0;
    q[qt++] = i; mat[i] = m;
    while (qh < qt) {
      const j = q[qh++], jx = j % w;
      if (jx > 0 && room[j - 1] && mat[j - 1] === 255) { mat[j - 1] = m; q[qt++] = j - 1; }
      if (jx < w - 1 && room[j + 1] && mat[j + 1] === 255) { mat[j + 1] = m; q[qt++] = j + 1; }
      if (j >= w && room[j - w] && mat[j - w] === 255) { mat[j - w] = m; q[qt++] = j - w; }
      if (j < n - w && room[j + w] && mat[j + w] === 255) { mat[j + w] = m; q[qt++] = j + w; }
    }
  }
  return { ver, w, h, mat };
}

/* =========================================================================================
 * Floors (pass 1) — every painter stays strictly inside its 32x32 tile
 * ======================================================================================= */

const DARK_SPK = 'rgba(0,0,0,0.24)';

function speckle(x, y, n, col, sz) {
  const g = X;
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < n; i++) g.rect(x + 1 + ((rnd() * (30 - sz)) | 0), y + 1 + ((rnd() * (30 - sz)) | 0), sz, sz);
  g.fill();
}
/** Ellipse fully inside the tile. */
function blot(x, y, rxMin, rxVar, ryMin, ryVar, col) {
  const g = X, rx = rxMin + rnd() * rxVar, ry = ryMin + rnd() * ryVar, m = (rx > ry ? rx : ry) + 1;
  const cx = x + m + rnd() * (TS - 2 * m), cy = y + m + rnd() * (TS - 2 * m);
  g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, rnd() * 3, 0, TAU); g.fill();
}
function crack(x, y, col) {
  const g = X;
  let px = x + 4 + rnd() * 24, py = y + 4 + rnd() * 24;
  g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py);
  let a = rnd() * TAU;
  for (let i = 0; i < 4; i++) {
    a += (rnd() - 0.5) * 1.6;
    px = Math.min(x + 31, Math.max(x + 1, px + Math.cos(a) * (3 + rnd() * 5)));
    py = Math.min(y + 31, Math.max(y + 1, py + Math.sin(a) * (3 + rnd() * 5)));
    g.lineTo(px, py);
  }
  g.stroke();
}
function litter(x, y) {
  // a pale paper scrap or a dark leaf, rotated quad fully inside the tile
  const g = X, cx = x + 7 + rnd() * 18, cy = y + 7 + rnd() * 18, a = rnd() * TAU, w = 2 + rnd() * 2.5, h = 1.5 + rnd() * 2;
  const ca = Math.cos(a), sa = Math.sin(a);
  g.fillStyle = rnd() < 0.6 ? 'rgba(214,208,190,0.55)' : 'rgba(70,58,40,0.7)';
  g.beginPath();
  g.moveTo(cx + ca * w - sa * h, cy + sa * w + ca * h);
  g.lineTo(cx - ca * w - sa * h, cy - sa * w + ca * h);
  g.lineTo(cx - ca * w + sa * h, cy - sa * w - ca * h);
  g.lineTo(cx + ca * w + sa * h, cy + sa * w - ca * h);
  g.closePath(); g.fill();
}

function fGrass(tx, ty, x, y) {
  const g = X;
  seed(tx, ty, 1);
  g.fillStyle = '#29321f';
  g.fillRect(x, y, TS, TS);
  for (let i = 0; i < 3; i++) blot(x, y, 4, 5, 3, 4, rnd() < 0.55 ? 'rgba(78,92,58,0.34)' : 'rgba(10,16,10,0.30)');
  speckle(x, y, 7, 'rgba(12,18,10,0.45)', 1);
  g.lineWidth = 1; g.lineCap = 'round';
  g.strokeStyle = '#46553a'; g.beginPath();
  for (let i = 0; i < 6; i++) {
    const bx = x + 4 + rnd() * 24, by = y + 6 + rnd() * 24;
    g.moveTo(bx - 2, by); g.lineTo(bx - 2.7, by - 3);
    g.moveTo(bx, by); g.lineTo(bx + 0.4, by - 4.3);
    g.moveTo(bx + 2, by); g.lineTo(bx + 2.8, by - 2.8);
  }
  g.stroke();
  g.strokeStyle = 'rgba(8,12,8,0.55)'; g.beginPath();
  for (let i = 0; i < 4; i++) {
    const bx = x + 4 + rnd() * 24, by = y + 6 + rnd() * 24;
    g.moveTo(bx - 1.5, by); g.lineTo(bx - 2, by - 2.6);
    g.moveTo(bx + 1, by); g.lineTo(bx + 1.6, by - 3);
  }
  g.stroke();
  g.lineCap = 'butt';
  if (rnd() < 0.07) speckle(x, y, 3, 'rgba(200,196,170,0.5)', 1);      // pale weeds
  if (rnd() < 0.05) litter(x, y);
  // ragged edge where the grass meets hard ground
  edgeSoil(tx, ty, x, y);
}
function edgeSoil(tx, ty, x, y) {
  const g = X;
  const n = C(tx, ty - 1), s = C(tx, ty + 1), w = C(tx - 1, ty), e = C(tx + 1, ty);
  g.fillStyle = 'rgba(14,16,10,0.38)';
  if (n !== '"' && isFloorC(n)) g.fillRect(x, y, TS, 2);
  if (s !== '"' && isFloorC(s)) g.fillRect(x, y + 30, TS, 2);
  if (w !== '"' && isFloorC(w)) g.fillRect(x, y, 2, TS);
  if (e !== '"' && isFloorC(e)) g.fillRect(x + 30, y, 2, TS);
}

function fAsphalt(tx, ty, x, y, marks) {
  const g = X;
  seed(tx, ty, 2);
  g.fillStyle = '#1b2326';
  g.fillRect(x, y, TS, TS);
  speckle(x, y, 16, 'rgba(150,172,178,0.075)', 1);
  speckle(x, y, 12, DARK_SPK, 1);
  if (rnd() < 0.5) blot(x, y, 4, 6, 2, 3, 'rgba(120,150,160,0.035)');   // wet sheen
  const r = rnd();
  if (r < 0.06) {            // puddle reflecting the dusk sky
    const rx = 5 + rnd() * 5, ry = 3 + rnd() * 3, cx = x + rx + 2 + rnd() * (28 - 2 * rx), cy = y + ry + 2 + rnd() * (28 - 2 * ry);
    g.fillStyle = '#131b1f'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(160,185,188,0.16)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, rx - 0.5, ry - 0.5, 0, 3.6, 5.6); g.stroke();
    g.fillStyle = 'rgba(170,196,198,0.10)'; g.fillRect(cx - rx * 0.5, cy - 0.5, rx * 0.8, 1);
  } else if (r < 0.12) {
    blot(x, y, 4, 4, 3, 3, 'rgba(6,8,10,0.38)');                         // oil stain
  } else if (r < 0.2) {
    const pw = 8 + (rnd() * 14 | 0), ph = 6 + (rnd() * 12 | 0), px = x + 1 + (rnd() * (30 - pw) | 0), py = y + 1 + (rnd() * (30 - ph) | 0);
    g.fillStyle = 'rgba(46,56,58,0.5)'; g.fillRect(px, py, pw, ph);    // patch repair
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px, py + ph - 1, pw, 1);
  }
  if (rnd() < 0.14) crack(x, y, 'rgba(4,7,8,0.6)');
  if (rnd() < 0.03) litter(x, y);
  if (marks && roadish(C(tx, ty))) roadMarks(tx, ty, x, y);   // also under wrecks: lines stay continuous
}

/** Lane markings on long straight road bands (centre dashes + faint edge lines). */
function roadMarks(tx, ty, x, y) {
  const g = X;
  let up = 0, dn = 0, lf = 0, rt = 0;
  while (up < 10 && roadish(C(tx, ty - up - 1))) up++;
  while (dn < 10 && roadish(C(tx, ty + dn + 1))) dn++;
  while (lf < 10 && roadish(C(tx - lf - 1, ty))) lf++;
  while (rt < 10 && roadish(C(tx + rt + 1, ty))) rt++;
  const bh = up + dn + 1, bw = lf + rt + 1;
  if (bh >= 3 && bh <= 9 && lf >= 2 && rt >= 2 && bw >= 7 && straight(tx, ty - up, ty + dn, true)) {
    const cy = (ty - up) * TS + bh * TS / 2;
    g.fillStyle = 'rgba(222,216,196,0.40)';
    if ((tx & 1) === 0) {
      if (cy > y && cy < y + TS) g.fillRect(x + 5, cy - 1, 22, 2);
      else if (cy === y + TS) g.fillRect(x + 5, y + 31, 22, 1);
      else if (cy === y) g.fillRect(x + 5, y, 22, 1);
      g.fillStyle = 'rgba(10,14,15,0.45)';
      if (cy > y && cy < y + TS) { g.fillRect(x + 9 + (rnd() * 14 | 0), cy - 1, 1, 1); g.fillRect(x + 7 + (rnd() * 18 | 0), cy, 1, 1); }
    }
    if (bh >= 4) {
      g.fillStyle = 'rgba(210,206,190,0.13)';
      if (up === 0) g.fillRect(x, y + 4, TS, 2);
      if (dn === 0) g.fillRect(x, y + 26, TS, 2);
    }
  } else if (bw >= 3 && bw <= 9 && up >= 2 && dn >= 2 && bh >= 7 && straight(ty, tx - lf, tx + rt, false)) {
    const cx = (tx - lf) * TS + bw * TS / 2;
    g.fillStyle = 'rgba(222,216,196,0.40)';
    if ((ty & 1) === 0) {
      if (cx > x && cx < x + TS) g.fillRect(cx - 1, y + 5, 2, 22);
      else if (cx === x + TS) g.fillRect(x + 31, y + 5, 1, 22);
      else if (cx === x) g.fillRect(x, y + 5, 1, 22);
    }
    if (bw >= 4) {
      g.fillStyle = 'rgba(210,206,190,0.13)';
      if (lf === 0) g.fillRect(x + 4, y, 2, TS);
      if (rt === 0) g.fillRect(x + 26, y, 2, TS);
    }
  }
}
/** Road band edges continue straight 2 tiles before and after (no intersection / parking lot). */
function straight(at, lo, hi, horiz) {
  for (let o = -2; o <= 2; o += 4) {
    if (horiz) {
      if (!roadish(C(at + o, lo)) || !roadish(C(at + o, hi))) return false;
      if (roadish(C(at + o, lo - 1)) || roadish(C(at + o, hi + 1))) return false;
    } else {
      if (!roadish(C(lo, at + o)) || !roadish(C(hi, at + o))) return false;
      if (roadish(C(lo - 1, at + o)) || roadish(C(hi + 1, at + o))) return false;
    }
  }
  return true;
}

function fConcrete(tx, ty, x, y) {
  const g = X;
  seed(tx, ty, 3);
  const v = rnd();
  g.fillStyle = v < 0.25 ? '#2b3533' : v < 0.5 ? '#2d3735' : v < 0.75 ? '#283130' : '#2f3937';
  g.fillRect(x, y, TS, TS);
  g.fillStyle = 'rgba(255,255,255,0.028)';
  g.fillRect(x + 2 + (rnd() * 10 | 0), y + 2 + (rnd() * 10 | 0), 8 + (rnd() * 10 | 0), 6 + (rnd() * 10 | 0));
  speckle(x, y, 9, DARK_SPK, 1);
  speckle(x, y, 6, 'rgba(200,214,208,0.06)', 1);
  // slab seams (top/left edge of every slab)
  g.fillStyle = 'rgba(5,9,9,0.55)'; g.fillRect(x, y, TS, 1); g.fillRect(x, y, 1, TS);
  g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(x + 1, y + 1, 31, 1); g.fillRect(x + 1, y + 1, 1, 31);
  const r = rnd();
  if (r < 0.1) crack(x, y, 'rgba(6,9,9,0.55)');
  else if (r < 0.2) blot(x, y, 3, 5, 2, 4, 'rgba(10,14,13,0.3)');
  else if (r < 0.26) litter(x, y);
  hardEdges(tx, ty, x, y);
}

function fGravel(tx, ty, x, y) {
  const g = X;
  seed(tx, ty, 4);
  g.fillStyle = '#2c2b25';
  g.fillRect(x, y, TS, TS);
  if (rnd() < 0.5) blot(x, y, 4, 6, 3, 5, 'rgba(18,17,14,0.35)');
  speckle(x, y, 16, '#3c3a32', 1);
  speckle(x, y, 10, '#46443a', 1);
  speckle(x, y, 12, '#1b1a16', 1);
  speckle(x, y, 4, '#504d42', 2);
  if (rnd() < 0.05) {
    blot(x, y, 4, 4, 2, 2, '#191c1d');                       // puddle
  }
  if (rnd() < 0.04) litter(x, y);
  hardEdges(tx, ty, x, y);
}

/** Kerb stones next to roads and quay edges next to water (drawn on this tile's side). */
function hardEdges(tx, ty, x, y) {
  const g = X;
  const n = C(tx, ty - 1), s = C(tx, ty + 1), w = C(tx - 1, ty), e = C(tx + 1, ty);
  const self = C(tx, ty);
  if (self === '.') {
    g.fillStyle = '#45504d';
    if (n === ',') g.fillRect(x, y, TS, 3);
    if (s === ',') g.fillRect(x, y + 29, TS, 3);
    if (w === ',') g.fillRect(x, y, 3, TS);
    if (e === ',') g.fillRect(x + 29, y, 3, TS);
    g.fillStyle = 'rgba(0,0,0,0.45)';
    if (n === ',') g.fillRect(x, y, TS, 1);
    if (s === ',') g.fillRect(x, y + 31, TS, 1);
    if (w === ',') g.fillRect(x, y, 1, TS);
    if (e === ',') g.fillRect(x + 31, y, 1, TS);
  }
  if (!(isWater(n) || isWater(s) || isWater(w) || isWater(e))) return;
  // quay edge
  g.fillStyle = '#4e5a57';
  if (isWater(n)) g.fillRect(x, y, TS, 4);
  if (isWater(s)) g.fillRect(x, y + 28, TS, 4);
  if (isWater(w)) g.fillRect(x, y, 4, TS);
  if (isWater(e)) g.fillRect(x + 28, y, 4, TS);
  g.fillStyle = 'rgba(255,255,255,0.07)';
  if (isWater(n)) g.fillRect(x, y + 3, TS, 1);
  if (isWater(s)) g.fillRect(x, y + 28, TS, 1);
  if (isWater(w)) g.fillRect(x + 3, y, 1, TS);
  if (isWater(e)) g.fillRect(x + 28, y, 1, TS);
  g.fillStyle = 'rgba(0,0,0,0.5)';
  if (isWater(n)) g.fillRect(x, y, TS, 1);
  if (isWater(s)) g.fillRect(x, y + 31, TS, 1);
  if (isWater(w)) g.fillRect(x, y, 1, TS);
  if (isWater(e)) g.fillRect(x + 31, y, 1, TS);
  // mooring bollard now and then
  if (h01(tx, ty, 5) < 0.3) {
    let bx = x + 16, by = y + 16;
    if (isWater(n)) by = y + 8; else if (isWater(s)) by = y + 24; else if (isWater(w)) bx = x + 8; else bx = x + 24;
    fillCirc(g, bx + 1, by + 1.5, 3.6, 'rgba(0,0,0,0.35)');
    fillCirc(g, bx, by, 3.4, '#11171a');
    fillCirc(g, bx, by, 2.4, '#2a3335');
    fillCirc(g, bx - 0.8, by - 0.8, 0.9, 'rgba(255,255,255,0.18)');
  }
}

const WOOD = ['#3b3128', '#41362c', '#362d25', '#3e3329'];
const TILEC = ['#3a4442', '#36403e', '#3c4644', '#333d3b'];
function fIndoor(tx, ty, x, y, mtx, mty) {
  const g = X;
  const m = roomMat(mtx, mty);
  if (m <= 1) {
    // wood boards; planks are 96px long with staggered joints in WORLD space (seamless)
    for (let k = 0; k < 4; k++) {
      const row = (m === 0 ? ty : tx) * 4 + k;
      const off = hashInt(row, 0, 51) % 96;
      const base = m === 0 ? x : y, pos = m === 0 ? y + k * 8 : x + k * 8;
      for (let n = Math.floor((base - off) / 96); ; n++) {
        const p0 = off + n * 96;
        if (p0 >= base + TS) break;
        const a = Math.max(p0, base), b = Math.min(p0 + 96, base + TS);
        const v = hashInt(row, n, 52);
        g.fillStyle = WOOD[v & 3];
        if (m === 0) g.fillRect(a, pos, b - a, 8); else g.fillRect(pos, a, 8, b - a);
        g.fillStyle = 'rgba(0,0,0,0.13)';
        const gr = 2 + ((v >>> 5) % 4);
        if (m === 0) g.fillRect(a, pos + gr, b - a, 1); else g.fillRect(pos + gr, a, 1, b - a);
        if (p0 >= base) { g.fillStyle = '#1f1914'; if (m === 0) g.fillRect(p0, pos, 1, 8); else g.fillRect(pos, p0, 8, 1); }
      }
      g.fillStyle = '#211b16';
      if (m === 0) g.fillRect(x, pos + 7, TS, 1); else g.fillRect(pos + 7, y, 1, TS);
      g.fillStyle = 'rgba(255,236,210,0.035)';
      if (m === 0) g.fillRect(x, pos, TS, 1); else g.fillRect(pos, y, 1, TS);
    }
    seed(tx, ty, 54);
    if (rnd() < 0.18) blot(x, y, 4, 5, 3, 4, 'rgba(190,176,150,0.05)');   // scuffed wear
  } else if (m === 2) {
    // ceramic tiles 16px
    g.fillStyle = '#1f2726'; g.fillRect(x, y, TS, TS);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const v = hashInt(tx * 2 + i, ty * 2 + j, 53);
      const px = x + i * 16, py = y + j * 16;
      if (v % 23 === 0) { g.fillStyle = '#242c2b'; g.fillRect(px + 1, py + 1, 15, 15); continue; } // missing tile
      g.fillStyle = TILEC[v & 3]; g.fillRect(px + 1, py + 1, 15, 15);
      g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(px + 1, py + 1, 15, 1);
      if (v % 11 === 0) {
        g.strokeStyle = 'rgba(8,10,10,0.6)'; g.lineWidth = 1; g.beginPath();
        g.moveTo(px + 2, py + 3 + (v >>> 8) % 10); g.lineTo(px + 8, py + 8); g.lineTo(px + 15, py + 4 + (v >>> 12) % 10); g.stroke();
      }
    }
  } else {
    // worn checker linoleum 16px
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const gx = tx * 2 + i, gy = ty * 2 + j, v = hashInt(gx, gy, 55);
      g.fillStyle = ((gx + gy) & 1) ? ((v & 1) ? '#38423f' : '#3a4441') : ((v & 1) ? '#262e2d' : '#283130');
      g.fillRect(x + i * 16, y + j * 16, 16, 16);
    }
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, y, TS, 1); g.fillRect(x, y, 1, TS);
    seed(tx, ty, 56);
    if (rnd() < 0.3) blot(x, y, 3, 6, 2, 4, 'rgba(20,24,22,0.35)');
  }
  seed(tx, ty, 57);
  if (rnd() < 0.08) litter(x, y);
  if (rnd() < 0.05) crack(x, y, 'rgba(10,10,8,0.4)');
}

function fIndustrial(tx, ty, x, y) {
  const g = X;
  const pv = hashInt(tx >> 1, ty >> 1, 61);
  g.fillStyle = (pv & 3) === 0 ? '#29312f' : (pv & 3) === 1 ? '#262e2d' : (pv & 3) === 2 ? '#2b3332' : '#283030';
  g.fillRect(x, y, TS, TS);
  if ((pv >>> 4) % 3 === 0) {
    // diamond tread, aligned to an 8px world lattice
    g.strokeStyle = 'rgba(160,178,172,0.10)'; g.lineWidth = 1; g.beginPath();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const cx = x + i * 8 + 4, cy = y + j * 8 + 4;
      if (((tx * 4 + i + ty * 4 + j) & 1) === 0) { g.moveTo(cx - 2, cy + 1); g.lineTo(cx + 1, cy - 2); } else { g.moveTo(cx - 2, cy - 1); g.lineTo(cx + 1, cy + 2); }
    }
    g.stroke();
  } else {
    seed(tx, ty, 62);
    speckle(x, y, 8, 'rgba(170,186,180,0.05)', 1);
    speckle(x, y, 8, DARK_SPK, 1);
  }
  // plate seams on even tile boundaries + rivets
  g.fillStyle = 'rgba(4,7,7,0.6)';
  if ((tx & 1) === 0) g.fillRect(x, y, 1, TS);
  if ((ty & 1) === 0) g.fillRect(x, y, TS, 1);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  if ((tx & 1) === 0) g.fillRect(x + 1, y, 1, TS);
  if ((ty & 1) === 0) g.fillRect(x, y + 1, TS, 1);
  g.fillStyle = 'rgba(150,166,160,0.28)';
  const rx = (tx & 1) === 0 ? x + 4 : x + 28, ry = (ty & 1) === 0 ? y + 4 : y + 28;
  g.fillRect(rx - 1, ry - 1, 2, 2); g.fillRect(rx - 1, y + 15, 2, 2); g.fillRect(x + 15, ry - 1, 2, 2);
  seed(tx, ty, 63);
  const r = rnd();
  if (r < 0.1) blot(x, y, 4, 5, 3, 4, 'rgba(4,6,6,0.4)');                   // oil
  else if (r < 0.16) blot(x, y, 2, 3, 2, 2, 'rgba(110,64,38,0.22)');        // rust bloom
  if (rnd() < 0.04) litter(x, y);
  hardEdges(tx, ty, x, y);
}

function fWater(tx, ty, x, y) {
  const g = X;
  seed(tx, ty, 7);
  g.fillStyle = '#0a2528';
  g.fillRect(x, y, TS, TS);
  for (let i = 0; i < 2; i++) blot(x, y, 5, 6, 2, 3, rnd() < 0.5 ? 'rgba(24,66,68,0.28)' : 'rgba(2,12,14,0.32)');
  const n = isLand(C(tx, ty - 1)), s = isLand(C(tx, ty + 1)), w = isLand(C(tx - 1, ty)), e = isLand(C(tx + 1, ty));
  // shallow glow near land (stacked strips → soft gradient)
  g.fillStyle = 'rgba(48,112,110,0.075)';
  for (let k = 0; k < 3; k++) {
    const d = 5 + k * 5;
    if (n) g.fillRect(x, y, TS, d);
    if (s) g.fillRect(x, y + TS - d, TS, d);
    if (w) g.fillRect(x, y, d, TS);
    if (e) g.fillRect(x + TS - d, y, d, TS);
  }
  const nw = !n && !w && isLand(C(tx - 1, ty - 1)), ne = !n && !e && isLand(C(tx + 1, ty - 1));
  const sw = !s && !w && isLand(C(tx - 1, ty + 1)), se = !s && !e && isLand(C(tx + 1, ty + 1));
  if (nw) g.fillRect(x, y, 8, 8);
  if (ne) g.fillRect(x + 24, y, 8, 8);
  if (sw) g.fillRect(x, y + 24, 8, 8);
  if (se) g.fillRect(x + 24, y + 24, 8, 8);
  // shadow under the quay lip
  g.fillStyle = 'rgba(0,0,0,0.42)';
  if (n) g.fillRect(x, y, TS, 3);
  if (s) g.fillRect(x, y + 29, TS, 3);
  if (w) g.fillRect(x, y, 3, TS);
  if (e) g.fillRect(x + 29, y, 3, TS);
  // foam
  if (n || s || w || e) {
    g.fillStyle = 'rgba(206,224,218,0.32)'; g.beginPath();
    for (let i = 0; i < 6; i++) {
      const l = 2 + rnd() * 4, p = 1 + rnd() * (TS - l - 2), d = 4 + rnd() * 3;
      if (n) g.rect(x + p, y + d, l, 1.2);
      if (s) g.rect(x + p, y + TS - d - 1.2, l, 1.2);
      if (w) g.rect(x + d, y + p, 1.2, l);
      if (e) g.rect(x + TS - d - 1.2, y + p, 1.2, l);
    }
    g.fill();
  }
}

/** Paint the floor `ch` over tile (tx,ty); (mtx,mty) is the tile whose room material to use. */
function paintFloor(ch, tx, ty, mtx, mty) {
  const x = tx * TS, y = ty * TS;
  switch (ch) {
    case '"': fGrass(tx, ty, x, y); break;
    case ',': fAsphalt(tx, ty, x, y, true); break;
    case '.': fConcrete(tx, ty, x, y); break;
    case ':': fGravel(tx, ty, x, y); break;
    case '_': case '+': fIndoor(tx, ty, x, y, mtx, mty); break;
    case '=': fIndustrial(tx, ty, x, y); break;
    case '~': fWater(tx, ty, x, y); break;
    default: fConcrete(tx, ty, x, y);
  }
}
/** Paint `ch` clipped to a sub-rect of the tile (window / doorway halves). */
function paintFloorPart(ch, tx, ty, mtx, mty, cx, cy, cw, chh) {
  const g = X;
  g.save();
  try { g.beginPath(); g.rect(cx, cy, cw, chh); g.clip(); paintFloor(ch, tx, ty, mtx, mty); } finally { g.restore(); }
}

/** Orientation of a gap tile in a wall line: true = wall runs east-west. */
function gapHoriz(tx, ty) {
  const we = (wallish(C(tx - 1, ty)) ? 1 : 0) + (wallish(C(tx + 1, ty)) ? 1 : 0);
  const ns = (wallish(C(tx, ty - 1)) ? 1 : 0) + (wallish(C(tx, ty + 1)) ? 1 : 0);
  return we >= ns;
}

function pSplitFloor(tx, ty) {
  const x = tx * TS, y = ty * TS;
  if (gapHoriz(tx, ty)) {
    paintFloorPart(sideFloor(tx, ty - 1), tx, ty, tx, ty - 1, x, y, TS, 16);
    paintFloorPart(sideFloor(tx, ty + 1), tx, ty, tx, ty + 1, x, y + 16, TS, 16);
  } else {
    paintFloorPart(sideFloor(tx - 1, ty), tx, ty, tx - 1, ty, x, y, 16, TS);
    paintFloorPart(sideFloor(tx + 1, ty), tx, ty, tx + 1, ty, x + 16, y, 16, TS);
  }
}

function pDoorway(tx, ty) {
  const g = X, x = tx * TS, y = ty * TS;
  const hz = wallish(C(tx - 1, ty)) && wallish(C(tx + 1, ty));
  const vt = wallish(C(tx, ty - 1)) && wallish(C(tx, ty + 1));
  if (hz && !vt) {
    pSplitFloor(tx, ty);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y + 13, TS, 6);
    g.fillStyle = '#353b39'; g.fillRect(x + 2, y + 14, 28, 4);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 2, y + 14, 28, 1);
    g.fillStyle = '#131817'; g.fillRect(x, y + 10, 3, 12); g.fillRect(x + 29, y + 10, 3, 12);
  } else if (vt && !hz) {
    pSplitFloor(tx, ty);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 13, y, 6, TS);
    g.fillStyle = '#353b39'; g.fillRect(x + 14, y + 2, 4, 28);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 14, y + 2, 1, 28);
    g.fillStyle = '#131817'; g.fillRect(x + 10, y, 12, 3); g.fillRect(x + 10, y + 29, 12, 3);
  } else {
    let f = majorityFloor(tx, ty, '_');
    paintFloor(f, tx, ty, _mfx, _mfy);
  }
}

/* =========================================================================================
 * Ambient occlusion / cast shadows (pass 2) — light from the north-west
 * ======================================================================================= */

const AO_LAYERS = [4, 6, 'rgba(2,6,6,0.17)', 8, 11, 'rgba(2,6,6,0.12)', 13, 17, 'rgba(2,6,6,0.07)'];
function aoTile(tx, ty, x, y) {
  const g = X;
  const n = isTall(S(tx, ty - 1)), w = isTall(S(tx - 1, ty)), nw = isTall(S(tx - 1, ty - 1));
  if (n || w || nw) {
    for (let i = 0; i < AO_LAYERS.length; i += 3) {
      const sx = AO_LAYERS[i], sy = AO_LAYERS[i + 1];
      g.fillStyle = AO_LAYERS[i + 2];
      g.beginPath();
      if (n && w) {
        g.moveTo(x, y); g.lineTo(x + TS, y); g.lineTo(x + TS, y + sy); g.lineTo(x + sx, y + sy); g.lineTo(x + sx, y + TS); g.lineTo(x, y + TS);
      } else if (n) {
        if (nw) g.rect(x, y, TS, sy);
        else { g.moveTo(x, y); g.lineTo(x + TS, y); g.lineTo(x + TS, y + sy); g.lineTo(x + sx, y + sy); }
      } else if (w) {
        if (nw) g.rect(x, y, sx, TS);
        else { g.moveTo(x, y); g.lineTo(x + sx, y + sy); g.lineTo(x + sx, y + TS); g.lineTo(x, y + TS); }
      } else g.rect(x, y, sx, sy);
      g.closePath(); g.fill();
    }
  }
  const e = isTall(S(tx + 1, ty)), s = isTall(S(tx, ty + 1));
  if (e || s) {
    g.fillStyle = 'rgba(2,6,6,0.16)';
    if (e) g.fillRect(x + 29, y, 3, TS);
    if (s) g.fillRect(x, y + 29, TS, 3);
    g.fillStyle = 'rgba(2,6,6,0.08)';
    if (e) g.fillRect(x + 26, y, 3, TS);
    if (s) g.fillRect(x, y + 26, TS, 3);
  }
}

/* =========================================================================================
 * Walls and wall-line pieces (pass 3) — inside their tile
 * ======================================================================================= */

const LIP = 9;
const CW_TOP = ['#4a5653', '#4c5855', '#485451', '#4e5a57'];
const BR_TOP = ['#523e36', '#59433b', '#4c3932', '#544039', '#473630'];

function pWall(c, tx, ty) {
  const g = X, x = tx * TS, y = ty * TS;
  const brick = c === '%';
  const jn = joinWall(S(tx, ty - 1)), js = joinWall(S(tx, ty + 1)), je = joinWall(S(tx + 1, ty)), jw = joinWall(S(tx - 1, ty));
  const topH = js ? TS : TS - LIP;
  seed(tx, ty, 21);
  if (brick) {
    g.fillStyle = '#2e221e'; g.fillRect(x, y, TS, topH);
    const vert = (jn || js) && !(je || jw);
    if (!vert) {
      for (let k = 0; k < 4; k++) {
        const cy = y + k * 8;
        if (cy >= y + topH) break;
        const hh = Math.min(8, y + topH - cy), row = ty * 4 + k, off = (row & 1) ? 8 : 0;
        for (let bx = Math.floor((x - off) / 16) * 16 + off; bx < x + TS; bx += 16) {
          const a = Math.max(bx + 1, x), b = Math.min(bx + 16, x + TS);
          g.fillStyle = BR_TOP[hashInt(bx, row, 5) % 5];
          if (b > a) g.fillRect(a, cy + 1, b - a, hh - 1);
        }
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const cx = x + k * 8, col = tx * 4 + k, off = (col & 1) ? 8 : 0;
        for (let by = Math.floor((y - off) / 16) * 16 + off; by < y + topH; by += 16) {
          const a = Math.max(by + 1, y), b = Math.min(by + 16, y + topH);
          g.fillStyle = BR_TOP[hashInt(col, by, 6) % 5];
          if (b > a) g.fillRect(cx + 1, a, 7, b - a);
        }
      }
    }
    g.fillStyle = 'rgba(255,220,200,0.035)'; g.fillRect(x, y, TS, topH);
  } else {
    g.fillStyle = CW_TOP[(rnd() * 4) | 0]; g.fillRect(x, y, TS, topH);
    g.fillStyle = 'rgba(255,255,255,0.03)'; g.fillRect(x + 3 + (rnd() * 8 | 0), y + 3 + (rnd() * 6 | 0), 12 + (rnd() * 8 | 0), Math.max(2, topH - 12));
    speckle(x, y, 10, 'rgba(0,0,0,0.16)', 1);
    speckle(x, y, 6, 'rgba(255,255,255,0.06)', 1);
    // formwork seam every other tile along the wall
    const vert = (jn || js) && !(je || jw);
    g.fillStyle = 'rgba(0,0,0,0.16)';
    if (vert) { if ((ty & 1) === 0) g.fillRect(x + 3, y, 26, 1); } else if ((tx & 1) === 0) g.fillRect(x, y + 3, 1, Math.max(0, topH - 6));
    if (rnd() < 0.12) { g.fillStyle = 'rgba(110,62,36,0.25)'; g.fillRect(x + 4 + (rnd() * 20 | 0), y + 2, 2, Math.max(2, topH - 4)); } // rust streak
  }
  // exposed edges: lit top/left rims, dark right rim, tall south face
  if (!jn) { g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y + 1, TS, 2); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x, y, TS, 1); }
  if (!jw) { g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x + 1, y, 2, topH); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x, y, 1, topH); }
  if (!je) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + 28, y, 4, topH); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x + 31, y, 1, topH); }
  if (!js) {
    const ly = y + topH;
    g.fillStyle = brick ? '#3a2722' : '#2c3533'; g.fillRect(x, ly, TS, LIP);
    if (brick) {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      for (let k = 1; k < 3; k++) g.fillRect(x, ly + k * 3, TS, 1);
      for (let k = 0; k < 3; k++) {
        const off = ((ty + k) & 1) ? 4 : 0;
        for (let bx = Math.floor((x - off) / 8) * 8 + off; bx < x + TS; bx += 8) if (bx >= x) g.fillRect(bx, ly + k * 3, 1, 3);
      }
    } else {
      g.fillStyle = 'rgba(0,0,0,0.18)';
      for (let k = 0; k < 3; k++) g.fillRect(x + 3 + (rnd() * 26 | 0), ly + 1, 1, LIP - 2); // rain streaks
    }
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, ly, TS, 1);
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, y + 31, TS, 1);
    if (!je) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 28, ly, 4, LIP); }
    if (!jw) { g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x, ly, 1, LIP); }
  }
}

function pWindow(tx, ty) {
  const g = X, x = tx * TS, y = ty * TS;
  const hz = gapHoriz(tx, ty);
  seed(tx, ty, 31);
  const broken = rnd() < 0.35;
  // frame band 12px through the middle of the wall line
  if (hz) {
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(x, y + 22, TS, 3);
    g.fillStyle = '#1c2423'; g.fillRect(x, y + 10, TS, 12);
    g.fillStyle = '#46524f'; g.fillRect(x, y + 10, TS, 2);
    g.fillStyle = '#2f3836'; g.fillRect(x, y + 20, TS, 2);
  } else {
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(x + 22, y, 3, TS);
    g.fillStyle = '#1c2423'; g.fillRect(x + 10, y, 12, TS);
    g.fillStyle = '#46524f'; g.fillRect(x + 10, y, 2, TS);
    g.fillStyle = '#2f3836'; g.fillRect(x + 20, y, 2, TS);
  }
  // glass
  if (!broken) {
    g.fillStyle = 'rgba(112,164,166,0.42)';
    if (hz) g.fillRect(x, y + 13, TS, 6); else g.fillRect(x + 13, y, 6, TS);
    g.strokeStyle = 'rgba(226,242,236,0.42)'; g.lineWidth = 1; g.beginPath();
    if (hz) { g.moveTo(x + 5, y + 18.5); g.lineTo(x + 9, y + 13.5); g.moveTo(x + 10, y + 18.5); g.lineTo(x + 12, y + 16); g.moveTo(x + 21, y + 18.5); g.lineTo(x + 25, y + 13.5); }
    else { g.moveTo(x + 13.5, y + 5); g.lineTo(x + 18.5, y + 9); g.moveTo(x + 13.5, y + 10); g.lineTo(x + 16, y + 12); g.moveTo(x + 13.5, y + 21); g.lineTo(x + 18.5, y + 25); }
    g.stroke();
  } else {
    g.fillStyle = 'rgba(112,164,166,0.38)'; g.beginPath();
    if (hz) { g.moveTo(x, y + 13); g.lineTo(x + 7, y + 13); g.lineTo(x, y + 19); g.moveTo(x + TS, y + 19); g.lineTo(x + 24, y + 19); g.lineTo(x + TS, y + 13); }
    else { g.moveTo(x + 13, y); g.lineTo(x + 13, y + 7); g.lineTo(x + 19, y); g.moveTo(x + 19, y + TS); g.lineTo(x + 19, y + 24); g.lineTo(x + 13, y + TS); }
    g.fill();
    // glass shards on the floor halves
    g.fillStyle = 'rgba(200,230,226,0.45)'; g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rnd() * 28 + 2, b = rnd() < 0.5 ? 3 + rnd() * 5 : 24 + rnd() * 5;
      if (hz) g.rect(x + a, y + b, 1, 1); else g.rect(x + b, y + a, 1, 1);
    }
    g.fill();
  }
  // mullion
  g.fillStyle = '#121918';
  if (hz) g.fillRect(x + 15, y + 11, 2, 10); else g.fillRect(x + 11, y + 15, 10, 2);
}

function pFence(tx, ty) {
  const g = X, x = tx * TS, y = ty * TS;
  const conn = (c) => c === 'f' || wallish(c);
  let n = conn(S(tx, ty - 1)), s = conn(S(tx, ty + 1)), w = conn(S(tx - 1, ty)), e = conn(S(tx + 1, ty));
  if (!n && !s && !w && !e) { w = true; e = true; }
  const hx0 = w ? x : x + 16, hx1 = e ? x + TS : x + 16, vy0 = n ? y : y + 16, vy1 = s ? y + TS : y + 16;
  // shadows
  g.fillStyle = 'rgba(0,0,0,0.28)';
  if (w || e) g.fillRect(hx0, y + 17, hx1 - hx0, 3);
  if (n || s) g.fillRect(x + 17, vy0, 3, vy1 - vy0);
  // mesh
  g.strokeStyle = 'rgba(168,184,178,0.36)'; g.lineWidth = 0.8; g.beginPath();
  if (w || e) for (let i = hx0; i < hx1; i += 3) { g.moveTo(i, y + 14); g.lineTo(Math.min(i + 3, hx1), y + 17.5); g.moveTo(i, y + 17.5); g.lineTo(Math.min(i + 3, hx1), y + 14); }
  if (n || s) for (let i = vy0; i < vy1; i += 3) { g.moveTo(x + 14, i); g.lineTo(x + 17.5, Math.min(i + 3, vy1)); g.moveTo(x + 17.5, i); g.lineTo(x + 14, Math.min(i + 3, vy1)); }
  g.stroke();
  // top rail
  g.fillStyle = 'rgba(196,208,202,0.55)';
  if (w || e) g.fillRect(hx0, y + 15, hx1 - hx0, 1);
  if (n || s) g.fillRect(x + 15, vy0, 1, vy1 - vy0);
  // post (every other tile, and at corners / junctions)
  const arms = (n ? 1 : 0) + (s ? 1 : 0) + (w ? 1 : 0) + (e ? 1 : 0);
  const corner = (n || s) && (w || e);
  if (((tx + ty) & 1) === 0 || corner || arms !== 2) {
    fillCirc(g, x + 17, y + 17.5, 2.6, 'rgba(0,0,0,0.35)');
    fillCirc(g, x + 16, y + 16, 2.4, '#5b6461');
    fillCirc(g, x + 15.5, y + 15.4, 0.9, 'rgba(255,255,255,0.3)');
  }
}

function pVaultDoor(tx, ty) {
  const g = X, x = tx * TS, y = ty * TS;
  const hz = gapHoriz(tx, ty);
  const js = joinWall(C(tx, ty + 1)), je = joinWall(C(tx + 1, ty));
  const topH = js ? TS : TS - LIP;
  g.fillStyle = '#242b2b'; g.fillRect(x, y, TS, TS);
  // steel slab
  g.fillStyle = '#3c4646';
  if (hz) g.fillRect(x + 3, y + 3, 26, topH - 5); else g.fillRect(x + 3, y + 3, topH - 6, 26);
  g.fillStyle = 'rgba(255,255,255,0.10)';
  if (hz) g.fillRect(x + 3, y + 3, 26, 1); else g.fillRect(x + 3, y + 3, 1, 26);
  // reinforcement bars + bolts
  g.fillStyle = '#2a3232';
  if (hz) { g.fillRect(x + 3, y + 8, 26, 3); g.fillRect(x + 3, y + topH - 9, 26, 3); }
  else { g.fillRect(x + 8, y + 3, 3, 26); g.fillRect(x + topH - 10, y + 3, 3, 26); }
  g.fillStyle = 'rgba(190,200,196,0.4)';
  for (let i = 0; i < 4; i++) {
    if (hz) { g.fillRect(x + 6 + i * 6.5, y + 9, 1.5, 1.5); g.fillRect(x + 6 + i * 6.5, y + topH - 8, 1.5, 1.5); }
    else { g.fillRect(x + 9, y + 6 + i * 6.5, 1.5, 1.5); g.fillRect(x + topH - 9, y + 6 + i * 6.5, 1.5, 1.5); }
  }
  // hinge cylinders
  g.fillStyle = '#56605f';
  if (hz) { g.fillRect(x + 1, y + 6, 3, 5); g.fillRect(x + 1, y + topH - 11, 3, 5); }
  else { g.fillRect(x + 6, y + 1, 5, 3); g.fillRect(x + topH - 12, y + 1, 5, 3); }
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(x, y, TS, 1); g.fillRect(x, y, 1, TS);
  // tall south face with keypad (or keypad on the slab when the face is hidden)
  let kx = x + 22, ky = y + 13;
  if (!js) {
    const ly = y + topH;
    g.fillStyle = '#1d2424'; g.fillRect(x, ly, TS, LIP);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, ly, TS, 1);
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, y + 31, TS, 1);
    kx = x + 22; ky = ly + 2;
  } else if (!je) {
    kx = x + 24; ky = y + 12;
  }
  g.fillStyle = '#0c1010'; g.fillRect(kx, ky, 7, 6);
  g.fillStyle = '#30393a'; g.fillRect(kx + 1, ky + 1, 3, 4);
  g.fillStyle = rgba(FLARE, 0.12); g.beginPath(); g.arc(kx + 5.3, ky + 2.5, 5, 0, TAU); g.fill();
  g.fillStyle = rgba(FLARE, 0.25); g.beginPath(); g.arc(kx + 5.3, ky + 2.5, 2.8, 0, TAU); g.fill();
  fillCirc(g, kx + 5.3, ky + 2.5, 1.3, FLARE);
}

/* ------------------------------------------------------------- shipping containers */
const SHIP = ['#2f5552', '#35506a', '#6a3a28', '#3a4d3b', '#66665c', '#58302c', '#2c4a5c', '#76583a'];
let _gx0 = 0, _gy0 = 0, _gw = 1, _gh = 1, _gHoriz = true;
/**
 * Split a block of same chars into units (containers / vehicles): orientation from the longer run,
 * lanes of ~laneW tiles across, segments of ~segL(laneWidth) tiles along. Writes _gx0/_gy0/_gw/_gh.
 */
function groupRect(ch, tx, ty, segMul, segMin, wideLanes) {
  let l = 0, r = 0, u = 0, d = 0;
  while (l < 40 && C(tx - l - 1, ty) === ch) l++;
  while (r < 40 && C(tx + r + 1, ty) === ch) r++;
  while (u < 40 && C(tx, ty - u - 1) === ch) u++;
  while (d < 40 && C(tx, ty + d + 1) === ch) d++;
  const rowLen = l + r + 1, colLen = u + d + 1;
  _gHoriz = rowLen >= colLen;
  const across = _gHoriz ? colLen : rowLen, along = _gHoriz ? rowLen : colLen;
  const ia = _gHoriz ? u : l, il = _gHoriz ? l : u;   // index of this tile across / along
  const lanes = Math.max(1, wideLanes ? Math.floor(across / 2) : Math.round(across / 2));
  const k = Math.min(lanes - 1, Math.floor(ia * lanes / across));
  const a0 = Math.floor(k * across / lanes), a1 = Math.floor((k + 1) * across / lanes);
  const laneW = a1 - a0;
  const n = Math.max(1, Math.round(along / Math.max(segMin, laneW * segMul)));
  const j = Math.min(n - 1, Math.floor(il * n / along));
  const s0 = Math.floor(j * along / n), s1 = Math.floor((j + 1) * along / n);
  if (_gHoriz) { _gx0 = tx - l + s0; _gw = s1 - s0; _gy0 = ty - u + a0; _gh = laneW; }
  else { _gy0 = ty - u + s0; _gh = s1 - s0; _gx0 = tx - l + a0; _gw = laneW; }
}

/*
 * Multi-tile units: blocks of 'H' (container stacks) and 'v' (vehicle wrecks) are cut once per map
 * version into rectangles (greedy, row-major seeds, larger of the row-first / column-first
 * rectangle) and those into units, so every tile of a block agrees on its unit whatever chunk is
 * being painted. Maps without w/h fall back to the local groupRect() guess.
 */
const UNIT_SPLIT = { H: [2.5, 2, false], v: [2, 2, true] };
const _units = new WeakMap();
function unitsOf() {
  const w = M.w | 0, h = M.h | 0;
  if (!(w > 0 && h > 0 && w * h <= 4194304)) return null;
  let u = null;
  try { u = _units.get(M); } catch (e) { u = null; }
  const ver = M.version | 0;
  if (!u || u.ver !== ver || u.w !== w || u.h !== h) {
    u = buildUnits(w, h, ver);
    try { _units.set(M, u); } catch (e) { /* non-object map */ }
  }
  return u;
}
function buildUnits(w, h, ver) {
  const n = w * h, kind = new Uint8Array(n), id = new Int32Array(n).fill(-1), rects = [];
  for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) { const c = S(tx, ty); kind[ty * w + tx] = c === 'H' ? 1 : c === 'v' ? 2 : 0; }
  const free = (x, y, k) => x < w && y < h && kind[y * w + x] === k && id[y * w + x] < 0;
  for (let ty = 0; ty < h; ty++) for (let tx = 0; tx < w; tx++) {
    const k = kind[ty * w + tx];
    if (!k || id[ty * w + tx] >= 0) continue;
    let rw = 1, rh = 1, cw = 1, chh = 1;
    while (free(tx + rw, ty, k)) rw++;
    for (let ok = true; ok && ty + rh < h;) { for (let x = tx; x < tx + rw; x++) if (!free(x, ty + rh, k)) { ok = false; break; } if (ok) rh++; }
    while (free(tx, ty + chh, k)) chh++;
    for (let ok = true; ok && tx + cw < w;) { for (let y = ty; y < ty + chh; y++) if (!free(tx + cw, y, k)) { ok = false; break; } if (ok) cw++; }
    let gw = rw, gh = rh;
    if (cw * chh > rw * rh || (cw * chh === rw * rh && Math.min(cw, chh) > Math.min(rw, rh))) { gw = cw; gh = chh; }
    const sp = UNIT_SPLIT[k === 1 ? 'H' : 'v'];
    const horiz = gw >= gh, across = horiz ? gh : gw, along = horiz ? gw : gh;
    const lanes = Math.max(1, sp[2] ? Math.floor(across / 2) : Math.round(across / 2));
    for (let L = 0; L < lanes; L++) {
      const a0 = Math.floor(L * across / lanes), a1 = Math.floor((L + 1) * across / lanes), laneW = a1 - a0;
      const nseg = Math.max(1, Math.round(along / Math.max(sp[1], laneW * sp[0])));
      for (let j = 0; j < nseg; j++) {
        const s0 = Math.floor(j * along / nseg), s1 = Math.floor((j + 1) * along / nseg);
        const ux = horiz ? tx + s0 : tx + a0, uy = horiz ? ty + a0 : ty + s0, uw = horiz ? s1 - s0 : laneW, uh = horiz ? laneW : s1 - s0;
        const uid = rects.length / 5;
        rects.push(ux, uy, uw, uh, horiz ? 1 : 0);
        for (let y = uy; y < uy + uh; y++) for (let x = ux; x < ux + uw; x++) id[y * w + x] = uid;
      }
    }
  }
  return { ver, w, h, id, rects: Int32Array.from(rects) };
}

/*
 * Units touching the paint rect plus a 1-tile margin are collected and drawn in one fixed global
 * order (unit id), so the draw order never depends on where a chunk starts.
 * Flat records, stride 6: key, gx, gy, gw, gh, horiz.
 */
const _done = new Set();
const _grp = [];
const _tmp6 = [0, 0, 0, 0, 0, 0];
function collectGroups(ch, x0, y0, x1, y1) {
  _grp.length = 0;
  _done.clear();
  const U = unitsOf(), sp = UNIT_SPLIT[ch];
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
    if (S(tx, ty) !== ch) continue;
    const u = U && tx >= 0 && ty >= 0 && tx < U.w && ty < U.h ? U.id[ty * U.w + tx] : -1;
    if (u >= 0) {
      if (_done.has(u)) continue;
      _done.add(u);
      const r = U.rects, o = u * 5;
      _grp.push(u, r[o], r[o + 1], r[o + 2], r[o + 3], r[o + 4]);
    } else {
      groupRect(ch, tx, ty, sp[0], sp[1], sp[2]);
      const key = 1e9 + _gy0 * 65536 + _gx0;
      if (_done.has(key)) continue;
      _done.add(key);
      _grp.push(key, _gx0, _gy0, _gw, _gh, _gHoriz ? 1 : 0);
    }
  }
  _done.clear();
  // insertion sort by key (lists are short)
  const n = _grp.length / 6;
  for (let i = 1; i < n; i++) {
    const k = _grp[i * 6];
    if (_grp[i * 6 - 6] <= k) continue;
    for (let q = 0; q < 6; q++) _tmp6[q] = _grp[i * 6 + q];
    let j = i - 1;
    while (j >= 0 && _grp[j * 6] > k) { for (let q = 0; q < 6; q++) _grp[j * 6 + 6 + q] = _grp[j * 6 + q]; j--; }
    for (let q = 0; q < 6; q++) _grp[j * 6 + 6 + q] = _tmp6[q];
  }
}
function drawShipBox(gx, gy, gw, gh, horiz) {
  const g = X, x = gx * TS, y = gy * TS, w = gw * TS, h = gh * TS;
  const v = hashInt(gx, gy, 71);
  const col = SHIP[v % SHIP.length];
  const lipS = !joinWall(S(gx + (gw >> 1), gy + gh)), lipE = !joinWall(S(gx + gw, gy + (gh >> 1)));
  const bh = lipS ? h - 6 : h;
  g.fillStyle = col; g.fillRect(x + 1, y + 1, w - 2, bh - 1);
  // corrugated roof ridges, perpendicular to the length
  g.fillStyle = 'rgba(0,0,0,0.20)';
  if (horiz) for (let i = x + 5; i < x + w - 4; i += 4) g.fillRect(i, y + 4, 1, bh - 7);
  else for (let i = y + 5; i < y + bh - 4; i += 4) g.fillRect(x + 4, i, w - 7, 1);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  if (horiz) for (let i = x + 7; i < x + w - 4; i += 4) g.fillRect(i, y + 4, 1, bh - 7);
  else for (let i = y + 7; i < y + bh - 4; i += 4) g.fillRect(x + 4, i, w - 7, 1);
  // side rails + end frames
  g.fillStyle = 'rgba(0,0,0,0.25)';
  if (horiz) { g.fillRect(x + 1, y + 1, w - 2, 3); g.fillRect(x + 1, y + bh - 3, w - 2, 3); g.fillRect(x + 1, y + 1, 4, bh - 2); g.fillRect(x + w - 5, y + 1, 4, bh - 2); }
  else { g.fillRect(x + 1, y + 1, 3, bh - 2); g.fillRect(x + w - 4, y + 1, 3, bh - 2); g.fillRect(x + 1, y + 1, w - 2, 4); g.fillRect(x + 1, y + bh - 5, w - 2, 4); }
  g.fillStyle = 'rgba(255,255,255,0.09)';
  if (horiz) g.fillRect(x + 1, y + 1, w - 2, 1); else g.fillRect(x + 1, y + 1, 1, bh - 2);
  // faded stencil panel + rust
  seed(gx, gy, 72);
  g.fillStyle = 'rgba(232,228,216,0.07)';
  if (horiz && w > 80) g.fillRect(x + w * (0.3 + rnd() * 0.2), y + 6, Math.min(40, w * 0.25), Math.max(4, bh - 12));
  else if (!horiz && h > 80) g.fillRect(x + 6, y + h * (0.3 + rnd() * 0.2), Math.max(4, w - 12), Math.min(40, h * 0.25));
  const rust = 2 + (rnd() * 4 | 0);
  for (let i = 0; i < rust; i++) {
    const rx = x + 4 + rnd() * (w - 12), ry = y + 4 + rnd() * (bh - 12);
    g.fillStyle = 'rgba(118,62,34,0.34)';
    g.beginPath(); g.ellipse(rx + 3, ry + 3, 2 + rnd() * 5, 1.5 + rnd() * 3, rnd() * 3, 0, TAU); g.fill();
  }
  // corner castings
  g.fillStyle = '#151b1b';
  g.fillRect(x + 1, y + 1, 4, 4); g.fillRect(x + w - 5, y + 1, 4, 4); g.fillRect(x + 1, y + bh - 5, 4, 4); g.fillRect(x + w - 5, y + bh - 5, 4, 4);
  if (lipS) {
    g.fillStyle = mul(col, 0.55); g.fillRect(x, y + bh, w, 6);
    g.fillStyle = 'rgba(0,0,0,0.28)';
    if (horiz) for (let i = x + 3; i < x + w - 2; i += 4) g.fillRect(i, y + bh, 1, 6);
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, y + h - 1, w, 1);
  }
  if (lipE) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w - 3, y, 3, h); }
  g.strokeStyle = 'rgba(4,7,7,0.85)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/* =========================================================================================
 * Overhanging props (pass 4): low cover, vehicle wrecks, trees
 * ======================================================================================= */

const BAG = ['#5d5743', '#665f4a', '#545039', '#6b634c'];
function drawBag(cx, cy, horiz, v) {
  const g = X;
  const L = 12.5, W = 8.5;
  g.save();
  g.translate(cx, cy);
  g.rotate((horiz ? 0 : Math.PI / 2) + ((v & 15) - 7.5) * 0.012);
  g.fillStyle = OUT; g.beginPath(); rr(g, -L / 2 - 0.9, -W / 2 - 0.9, L + 1.8, W + 1.8, 4.6); g.fill();
  g.fillStyle = BAG[(v >>> 4) & 3]; g.beginPath(); rr(g, -L / 2, -W / 2, L, W, 3.8); g.fill();
  g.fillStyle = 'rgba(255,248,230,0.10)'; g.fillRect(-L / 2 + 2, -W / 2 + 1, L - 4, 2);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-L / 2 + 1.5, W / 2 - 2.2, L - 3, 1.4);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(L / 2 - 3, -W / 2 + 1, 1, W - 2);
  g.restore();
}
function drawSandbags(tx, ty, l, r, u, d) {
  const g = X, x = tx * TS, y = ty * TS;
  if (l || r || (!u && !d)) {
    g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(l ? x : x + 2, y + 9, (l ? 0 : -2) + (r ? TS : TS - 2), 20);
    for (let row = 0; row < 2; row++) {
      const cy = y + (row ? 21 : 11), off = row ? 6 : 0;
      for (let k = Math.floor((x - off) / 11.5) - 1; ; k++) {
        const cx = k * 11.5 + off + 5.75;
        if (cx >= x + TS) break;
        if (cx < x) continue;
        if ((!l && cx < x + 5) || (!r && cx > x + TS - 5)) continue;
        drawBag(cx, cy, true, hashInt(k, ty * 2 + row, 91));
      }
    }
  }
  if (u || d) {
    g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(x + 9, u ? y : y + 2, 20, (u ? 0 : -2) + (d ? TS : TS - 2));
    for (let col = 0; col < 2; col++) {
      const cx = x + (col ? 21 : 11), off = col ? 6 : 0;
      for (let k = Math.floor((y - off) / 11.5) - 1; ; k++) {
        const cy = k * 11.5 + off + 5.75;
        if (cy >= y + TS) break;
        if (cy < y) continue;
        if ((!u && cy < y + 5) || (!d && cy > y + TS - 5)) continue;
        drawBag(cx, cy, false, hashInt(tx * 2 + col, k, 92));
      }
    }
  }
}
function crateTop(cx, cy, s, v) {
  const g = X, hs = s / 2;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(cx - hs + 3, cy - hs + 4, s, s);
  g.fillStyle = OUT; g.fillRect(cx - hs - 1, cy - hs - 1, s + 2, s + 2);
  g.fillStyle = (v & 1) ? '#55442f' : '#4d3e2b'; g.fillRect(cx - hs, cy - hs, s, s);
  g.fillStyle = 'rgba(0,0,0,0.28)';
  const pl = s / 4;
  for (let i = 1; i < 4; i++) g.fillRect(cx - hs + 2, cy - hs + i * pl, s - 4, 1);
  g.fillStyle = '#6a5639';
  g.fillRect(cx - hs, cy - hs, s, 2.2); g.fillRect(cx - hs, cy + hs - 2.2, s, 2.2);
  g.fillRect(cx - hs, cy - hs, 2.2, s); g.fillRect(cx + hs - 2.2, cy - hs, 2.2, s);
  g.strokeStyle = '#6a5639'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - hs + 2, cy - hs + 2); g.lineTo(cx + hs - 2, cy + hs - 2); g.stroke();
  if ((v >>> 3) % 3 === 0) { g.fillStyle = 'rgba(232,228,216,0.18)'; g.fillRect(cx - 3, cy + hs - 7, 7, 3); }
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx - hs, cy + hs - 1, s, 1); g.fillRect(cx + hs - 1, cy - hs, 1, s);
}
function barrel(cx, cy, r, v) {
  const g = X;
  fillCirc(g, cx + 2.5, cy + 3, r, 'rgba(0,0,0,0.35)');
  fillCirc(g, cx, cy, r + 1, OUT);
  fillCirc(g, cx, cy, r, (v & 1) ? '#3d5653' : '#6a3a26');
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r * 0.68, 0, TAU); g.stroke();
  fillCirc(g, cx + r * 0.35, cy - r * 0.1, r * 0.18, '#151a1a');
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.arc(cx, cy, r - 1, 3.6, 4.9); g.stroke();
}
function drawCover(tx, ty) {
  const l = C(tx - 1, ty) === 'c', r = C(tx + 1, ty) === 'c', u = C(tx, ty - 1) === 'c', d = C(tx, ty + 1) === 'c';
  const indoor = majorityFloor(tx, ty, '.') === '_' || C(tx, ty - 1) === '_' || C(tx, ty + 1) === '_';
  const v = hashInt(tx, ty, 93);
  const x = tx * TS, y = ty * TS;
  if (!indoor && (l || r || u || d)) { drawSandbags(tx, ty, l, r, u, d); return; }
  if (indoor || v % 5 < 3) {
    if ((v >>> 4) % 3 === 0) { crateTop(x + 11, y + 12, 15, v); crateTop(x + 22, y + 21, 13, v >>> 1); }
    else crateTop(x + 16, y + 16, 25, v);
  } else {
    barrel(x + 11, y + 12, 7, v); barrel(x + 22, y + 20, 7, v >>> 1);
    if ((v >>> 6) & 1) barrel(x + 9, y + 25, 5.5, v >>> 2);
  }
}

/* ------------------------------------------------------------- vehicle wrecks */
const CAR = ['#3e5a58', '#3d4f62', '#6e6a5e', '#5f3628', '#4a5040', '#3a3f41', '#5a4a33'];
function wheel(g, x, y, w, h) { g.fillStyle = '#0d1111'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 1, y, w - 2, 1); }
function drawVehicle(gx, gy, gw, gh, horiz) {
  const g = X;
  const v = hashInt(gx, gy, 95);
  const L = (horiz ? gw : gh) * TS, W = (horiz ? gh : gw) * TS;
  g.save();
  try {
    g.translate((gx + gw / 2) * TS, (gy + gh / 2) * TS);
    if (!horiz) g.rotate(Math.PI / 2);
    if (v & 1) g.rotate(Math.PI);
    seed(gx, gy, 96);
    g.rotate((rnd() - 0.5) * 0.1);
    if (W < 40) {
      if (L < 40) tireStack(g, v); else motorbike(g, L, v);
    } else if (W >= 90 || L >= 170) van(g, L, W, v);
    else car(g, L, W, v);
  } finally { g.restore(); }
}
function car(g, L, W, v) {
  const bl = L - 10, bw = Math.min(W - 10, 54);
  const burnt = (v >>> 3) % 5 === 0;
  const paint = burnt ? '#2a2826' : CAR[(v >>> 6) % CAR.length];
  const x0 = -bl / 2, y0 = -bw / 2;
  g.fillStyle = 'rgba(0,0,0,0.40)'; g.beginPath(); rr(g, x0 + 3, y0 + 5, bl, bw, 8); g.fill();
  // wheels (one missing on some wrecks)
  const wl = Math.min(15, bl * 0.17), wx = bl * 0.31, miss = (v >>> 9) & 3;
  if (miss !== 0) wheel(g, wx - wl / 2, y0 - 2.5, wl, 5);
  if (miss !== 1) wheel(g, -wx - wl / 2, y0 - 2.5, wl, 5);
  wheel(g, wx - wl / 2, -y0 - 2.5, wl, 5);
  if (miss !== 3) wheel(g, -wx - wl / 2, -y0 - 2.5, wl, 5);
  // body
  g.fillStyle = OUT; g.beginPath(); rr(g, x0 - 1.2, y0 - 1.2, bl + 2.4, bw + 2.4, 9); g.fill();
  g.fillStyle = paint; g.beginPath(); rr(g, x0, y0, bl, bw, 8); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x0 + 3, -y0 - 4, bl - 6, 3);          // lower sill in shade
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x0 + 4, y0 + 1.5, bl - 8, 2);   // upper rim
  // hood / glass / roof / rear glass
  const hx = bl * 0.2, wx0 = bl * 0.06, rx0 = -bl * 0.24, rbx = -bl * 0.34;
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(hx + 4, -0.5, bl / 2 - hx - 8, 1);    // hood crease
  g.fillStyle = burnt ? '#0b0e0e' : '#142024';
  g.beginPath(); g.moveTo(hx, y0 + 4); g.lineTo(hx, -y0 - 4); g.lineTo(wx0, -y0 - 2.5); g.lineTo(wx0, y0 + 2.5); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(rx0, y0 + 2.5); g.lineTo(rx0, -y0 - 2.5); g.lineTo(rbx, -y0 - 4.5); g.lineTo(rbx, y0 + 4.5); g.closePath(); g.fill();
  if (!burnt) {
    g.strokeStyle = 'rgba(200,226,224,0.30)'; g.lineWidth = 1; g.beginPath();
    g.moveTo(hx - 2, y0 + 6); g.lineTo(wx0 + 3, y0 + 12);
    const cy = (v >>> 12) % 10 - 5;
    g.moveTo(wx0 + 6, cy); g.lineTo(hx - 3, cy - 6); g.moveTo(wx0 + 6, cy); g.lineTo(hx - 2, cy + 5); g.moveTo(wx0 + 6, cy); g.lineTo(wx0 + 2, cy + 8);
    g.stroke();
  }
  g.fillStyle = burnt ? '#232221' : mix(paint, '#a8aca4', 0.16);
  g.beginPath(); rr(g, rx0, y0 + 3.5, wx0 - rx0, bw - 7, 3); g.fill();
  if (burnt) {
    g.fillStyle = '#121414';
    g.fillRect(rx0 + 3, y0 + 6, (wx0 - rx0) * 0.4, bw - 12); g.fillRect(rx0 + (wx0 - rx0) * 0.55, y0 + 6, (wx0 - rx0) * 0.38, bw - 12);
  }
  // mirrors
  g.fillStyle = OUT; g.fillRect(hx - 3, y0 - 3, 3, 3); g.fillRect(hx - 3, -y0, 3, 3);
  // rust & damage
  seed(v, 3, 97);
  const nr = 3 + (rnd() * 4 | 0);
  for (let i = 0; i < nr; i++) {
    const px = x0 + 6 + rnd() * (bl - 12), py = y0 + 4 + rnd() * (bw - 8);
    g.fillStyle = burnt ? 'rgba(96,58,34,0.55)' : 'rgba(112,58,32,0.5)';
    g.beginPath(); g.ellipse(px, py, 1.5 + rnd() * 4, 1 + rnd() * 2.5, rnd() * 3, 0, TAU); g.fill();
  }
  if ((v >>> 15) & 1) { g.fillStyle = '#0c1010'; g.fillRect(rx0 + 4, (v >>> 16) & 1 ? y0 - 1 : -y0 - 2, wx0 - rx0 - 2, 3); }   // missing door
  // glass bits on the ground
  g.fillStyle = 'rgba(200,226,222,0.45)';
  for (let i = 0; i < 5; i++) g.fillRect(x0 + rnd() * bl, (rnd() < 0.5 ? y0 - 4 : -y0 + 2) + rnd() * 2, 1, 1);
}
function van(g, L, W, v) {
  const bl = L - 10, bw = Math.min(W - 12, 80);
  const x0 = -bl / 2, y0 = -bw / 2;
  const paint = CAR[(v >>> 6) % CAR.length], cabL = Math.min(46, bl * 0.28);
  g.fillStyle = 'rgba(0,0,0,0.40)'; g.fillRect(x0 + 4, y0 + 6, bl, bw);
  for (let i = 0; i < 3; i++) { wheel(g, -bl * 0.32 + i * bl * 0.3 - 7, y0 - 3, 14, 5); wheel(g, -bl * 0.32 + i * bl * 0.3 - 7, -y0 - 2, 14, 5); }
  // cab
  const cx0 = bl / 2 - cabL;
  g.fillStyle = OUT; g.beginPath(); rr(g, cx0 - 1, y0 + 3, cabL + 2, bw - 6, 8); g.fill();
  g.fillStyle = paint; g.beginPath(); rr(g, cx0, y0 + 4, cabL, bw - 8, 7); g.fill();
  g.fillStyle = '#142024'; g.fillRect(cx0 + cabL * 0.55, y0 + 8, cabL * 0.2, bw - 16);
  g.fillStyle = mix(paint, '#a8aca4', 0.15); g.fillRect(cx0 + 3, y0 + 8, cabL * 0.45, bw - 16);
  // cargo box
  const bx1 = cx0 - 3;
  g.fillStyle = OUT; g.fillRect(x0 - 1, y0 - 1, bx1 - x0 + 2, bw + 2);
  g.fillStyle = '#5a5f5a'; g.fillRect(x0, y0, bx1 - x0, bw);
  g.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = x0 + 5; i < bx1 - 3; i += 5) g.fillRect(i, y0 + 3, 1, bw - 6);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0, y0, bx1 - x0, 3); g.fillRect(x0, -y0 - 3, bx1 - x0, 3);
  seed(v, 5, 98);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = 'rgba(112,58,32,0.45)';
    g.beginPath(); g.ellipse(x0 + 6 + rnd() * (bx1 - x0 - 12), y0 + 5 + rnd() * (bw - 10), 2 + rnd() * 6, 1.5 + rnd() * 3, rnd() * 3, 0, TAU); g.fill();
  }
  g.fillStyle = 'rgba(232,228,216,0.08)'; g.fillRect(x0 + (bx1 - x0) * 0.3, y0 + 8, (bx1 - x0) * 0.35, bw - 16);
}
function motorbike(g, L, v) {
  const len = Math.min(L - 10, 50);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(3, 4, len / 2, 8, 0, 0, TAU); g.fill();
  for (let s = -1; s <= 1; s += 2) {
    fillCirc(g, s * len * 0.36, 0, 7.5, OUT);
    fillCirc(g, s * len * 0.36, 0, 6.5, '#171b1b');
    fillCirc(g, s * len * 0.36, 0, 2.6, '#4b5452');
  }
  g.strokeStyle = OUT; g.lineWidth = 4.2; g.beginPath(); g.moveTo(-len * 0.36, 0); g.lineTo(len * 0.3, -2); g.stroke();
  g.strokeStyle = '#3f4847'; g.lineWidth = 2.4; g.stroke();
  g.fillStyle = OUT; g.beginPath(); g.ellipse(2, -2.5, 8.5, 5, 0, 0, TAU); g.fill();
  g.fillStyle = CAR[(v >>> 6) % CAR.length]; g.beginPath(); g.ellipse(2, -2.5, 7.5, 4, 0, 0, TAU); g.fill();
  g.fillStyle = '#151817'; g.fillRect(-11, -4.5, 9, 4);
  g.strokeStyle = OUT; g.lineWidth = 2; g.beginPath(); g.moveTo(len * 0.3, -9); g.lineTo(len * 0.33, 6); g.stroke();
}
function tireStack(g, v) {
  const n = 2 + (v >>> 4) % 2;
  for (let i = 0; i < n; i++) {
    const cx = (i === 0 ? -4 : i === 1 ? 5 : -1), cy = (i === 0 ? -3 : i === 1 ? 2 : 7);
    fillCirc(g, cx + 2, cy + 3, 8, 'rgba(0,0,0,0.35)');
    fillCirc(g, cx, cy, 8.5, OUT);
    fillCirc(g, cx, cy, 7.6, '#1a1e1e');
    fillCirc(g, cx, cy, 4.2, '#2e3535');
    fillCirc(g, cx, cy, 2.6, '#0a0d0d');
  }
}

/* ------------------------------------------------------------- trees */
let _tcx = 0, _tcy = 0, _tR = 16, _tKind = 0;
function treeGeom(tx, ty) {
  seed(tx, ty, 81);
  _tcx = tx * TS + 16 + (rnd() - 0.5) * 5;
  _tcy = ty * TS + 16 + (rnd() - 0.5) * 5;
  _tKind = rnd();
  _tR = 14.5 + rnd() * 4;
}
function treeShadow(tx, ty) {
  treeGeom(tx, ty);
  const g = X;
  g.fillStyle = _tKind > 0.84 ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.34)';
  g.beginPath(); g.ellipse(_tcx + 6, _tcy + 7, _tR, _tR * 0.86, 0, 0, TAU); g.fill();
}
function lobes(g, cx, cy, R, n, rot) {
  circ(g, cx, cy, R * 0.62);
  for (let i = 0; i < n; i++) {
    const a = rot + i * TAU / n, lr = R * (0.42 + rnd() * 0.14);
    circ(g, cx + Math.cos(a) * (R - lr), cy + Math.sin(a) * (R - lr), lr);
  }
}
function treeCanopy(tx, ty) {
  treeGeom(tx, ty);
  const g = X, cx = _tcx, cy = _tcy, R = _tR, kind = _tKind;
  const rot = rnd() * TAU;
  if (kind < 0.6) {
    const n = 6 + (rnd() * 3 | 0);
    const s0 = RS;
    g.fillStyle = 'rgba(3,8,5,0.9)'; g.beginPath(); lobes(g, cx, cy, R + 1.5, n, rot); g.fill();
    RS = s0;
    g.fillStyle = '#1d2b23'; g.beginPath(); lobes(g, cx, cy, R, n, rot); g.fill();
    g.fillStyle = '#2b3f31'; g.beginPath(); lobes(g, cx - 2.2, cy - 2.4, R * 0.7, 5, rot + 0.6); g.fill();
    g.fillStyle = '#3a5241'; g.beginPath(); lobes(g, cx - 4, cy - 4.4, R * 0.4, 4, rot + 1.2); g.fill();
    g.fillStyle = 'rgba(176,198,164,0.16)'; g.beginPath();
    for (let i = 0; i < 9; i++) { const a = rnd() * TAU, d = rnd() * R * 0.8; g.rect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.2, 1.2); }
    g.fill();
  } else if (kind < 0.84) {
    star(g, cx, cy, R + 1.6, R * 0.66, 11, rot, 'rgba(3,8,5,0.9)');
    star(g, cx, cy, R, R * 0.62, 11, rot, '#17251e');
    star(g, cx - 1.5, cy - 1.8, R * 0.72, R * 0.45, 9, rot + 0.3, '#22372b');
    star(g, cx - 2.6, cy - 3, R * 0.42, R * 0.26, 7, rot + 0.6, '#304a39');
    fillCirc(g, cx - 0.5, cy - 0.5, 1.6, '#3a3128');
  } else {
    // dead tree: bare branches (the White Tide killed the grove)
    g.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      g.strokeStyle = pass === 0 ? 'rgba(3,6,5,0.85)' : '#4b4237';
      const s0 = RS;
      for (let i = 0; i < 7; i++) {
        const a = rot + i * TAU / 7 + (rnd() - 0.5) * 0.5, len = R * (0.6 + rnd() * 0.45);
        const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len;
        g.lineWidth = pass === 0 ? 3.6 : 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke();
        const fa = a + (rnd() < 0.5 ? 0.6 : -0.6), fl = len * 0.4;
        g.lineWidth = pass === 0 ? 2.4 : 1.1; g.beginPath(); g.moveTo(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len * 0.55);
        g.lineTo(cx + Math.cos(a) * len * 0.55 + Math.cos(fa) * fl, cy + Math.sin(a) * len * 0.55 + Math.sin(fa) * fl); g.stroke();
      }
      if (pass === 0) RS = s0;
    }
    g.lineCap = 'butt';
    fillCirc(g, cx, cy, 3.8, '#060908');
    fillCirc(g, cx, cy, 3, '#3a3229');
  }
}
function star(g, cx, cy, R, r, n, rot, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + i * Math.PI / n, d = (i & 1) ? r : R;
    if (i === 0) g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); else g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
  }
  g.closePath(); g.fill();
}

/* =========================================================================================
 * paintTiles
 * ======================================================================================= */

/**
 * Paint the static layer (floors, walls, fences, water, trees, wrecks, cover…) for a tile rect.
 * Caller has translated so that world px map 1:1 (tile (tx,ty) covers [tx*TILE,(tx+1)*TILE)).
 * Output is clipped to the rect and is identical whether the map is painted in one call or in
 * chunks of any size. Container/spawn chars only get their floor (containers are dynamic).
 * Never throws; bad input paints nothing.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{charAt:(tx:number,ty:number)=>string, floorChar?:Function, w?:number, h?:number, tile?:number, version?:number}} map
 * @param {number} tx0 first tile column
 * @param {number} ty0 first tile row
 * @param {number} tw  width in tiles
 * @param {number} th  height in tiles
 */
export function paintTiles(ctx, map, tx0, ty0, tw, th) {
  if (!ctx || !map || typeof map.charAt !== 'function') return;
  tx0 = Math.floor(fin(tx0, 0)); ty0 = Math.floor(fin(ty0, 0));
  tw = Math.floor(fin(tw, 0)); th = Math.floor(fin(th, 0));
  if (tw <= 0 || th <= 0 || tw * th > 262144) return;
  const scale = fin(map.tile, TS) > 0 ? fin(map.tile, TS) / TS : 1;
  const prevX = X, prevM = M, prevOwn = OWN;
  const site = map.def?.id === 'refinery' ? map.def : null, yard = map.def?.id === 'shipyard' && map.def.shells ? map.def : null;
  X = ctx; M = map; OWN = yard ? ownedTiles(map) : null;
  ctx.save();
  try {
    if (scale !== 1) ctx.scale(scale, scale);
    const x0 = tx0 * TS, y0 = ty0 * TS, x1 = (tx0 + tw) * TS, y1 = (ty0 + th) * TS;
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    // round joins: a stroke never reaches further than lineWidth/2 from its path (no miter spikes)
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const tx1 = tx0 + tw, ty1 = ty0 + th;
    // pass 1 — floors / bases
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
      const c = C(tx, ty);
      switch (c) {
        case '': break;
        case ' ': ctx.fillStyle = '#080c0c'; ctx.fillRect(tx * TS, ty * TS, TS, TS); break;
        case '"': case ',': case '.': case ':': case '_': case '=': paintFloor(c, tx, ty, tx, ty); break;
        case '~': fWater(tx, ty, tx * TS, ty * TS); break;
        case '+': pDoorway(tx, ty); break;
        case 'H': if (OWN && OWN[ty * map.w + tx]) paintFloor(majorityFloor(tx, ty, '.'), tx, ty, _mfx, _mfy); break;
        case '#': case '%': case 'D': break;
        case 'w': pSplitFloor(tx, ty); break;
        case 'f': paintFloor(majorityFloor(tx, ty, ':'), tx, ty, _mfx, _mfy); break;
        case 'T': paintFloor(majorityFloor(tx, ty, '"'), tx, ty, _mfx, _mfy); break;
        case 'v': paintFloor(majorityFloor(tx, ty, ','), tx, ty, _mfx, _mfy); break;
        case 'c': paintFloor(majorityFloor(tx, ty, '.'), tx, ty, _mfx, _mfy); break;
        default: paintFloor(isContC(c) ? (fcOf(tx, ty) || majorityFloor(tx, ty, '.')) : '.', tx, ty, tx, ty);
      }
    }
    if (yard) paintYardGround(ctx, yard, TS, tx0, ty0, tx1, ty1);
    // pass 2 — cast shadows / ambient occlusion on everything that is not a tall blocker
    for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) {
      const c = S(tx, ty);
      if (c === '' || c === ' ' || isTall(c)) continue;
      aoTile(tx, ty, tx * TS, ty * TS);
    }
    // pass 3 — wall-line pieces, then container stacks. Everything from here on is drawn from the
    // rect plus a 1-tile margin (in global order) so overhangs and AA bleed match a whole-map paint.
    const mx0 = tx0 - 1, my0 = ty0 - 1, mx1 = tx1 + 1, my1 = ty1 + 1;
    for (let ty = my0; ty < my1; ty++) for (let tx = mx0; tx < mx1; tx++) {
      const c = S(tx, ty);
      if (c === '#' || c === '%') pWall(c, tx, ty);
      else if (c === 'w') pWindow(tx, ty);
      else if (c === 'f') pFence(tx, ty);
      else if (c === 'D') pVaultDoor(tx, ty);
    }
    collectGroups('H', mx0, my0, mx1, my1);
    for (let i = 0; i < _grp.length; i += 6) drawShipBox(_grp[i + 1], _grp[i + 2], _grp[i + 3], _grp[i + 4], _grp[i + 5] === 1);
    // pass 4 — props that overhang their tile: wrecks, low cover, tree shadows, canopies
    collectGroups('v', mx0, my0, mx1, my1);
    for (let i = 0; i < _grp.length; i += 6) drawVehicle(_grp[i + 1], _grp[i + 2], _grp[i + 3], _grp[i + 4], _grp[i + 5] === 1);
    for (let ty = my0; ty < my1; ty++) for (let tx = mx0; tx < mx1; tx++) {
      if (S(tx, ty) !== 'c') continue;
      if (site?.racks.some(({ x, y, w, h }) => tx >= x && tx < x + w && ty >= y && ty < y + h)) continue;
      drawCover(tx, ty);
    }
    if (site) paintRefinery(ctx, site, TS, mx0, my0, mx1, my1);
    if (yard) paintShipyard(ctx, yard, TS, mx0, my0, mx1, my1);
    for (let ty = my0; ty < my1; ty++) for (let tx = mx0; tx < mx1; tx++) if (C(tx, ty) === 'T') treeShadow(tx, ty);
    for (let ty = my0; ty < my1; ty++) for (let tx = mx0; tx < mx1; tx++) if (C(tx, ty) === 'T') treeCanopy(tx, ty);
  } catch (e) {
    warn(e);
  } finally {
    ctx.restore();
    _done.clear();
    _grp.length = 0;
    X = prevX; M = prevM; OWN = prevOwn;
  }
}

/* =========================================================================================
 * Characters
 * ======================================================================================= */

function derive(p, fn) {
  const o = {};
  for (const k in p) { const v = p[k]; o[k] = typeof v === 'string' && v.length === 7 && v[0] === '#' ? fn(v) : v; }
  return o;
}
function finishPal(p) {
  const flash = derive(p, (c) => mix(c, '#fff4ec', 0.62));
  const dead = derive(p, (c) => mul(desat(c, 0.55), 0.8));
  p.flash = flash; p.dead = dead; flash.flash = flash; flash.dead = dead; dead.flash = flash; dead.dead = dead;
  return p;
}
const GUNC = { g: '#1a2020', g2: '#2b3333', g3: '#232a2a', w: '#5a3f2a', o: '#3c4848' };
const BASE = { boot: '#1c1a17', glove: '#26231f', hair: '#2f261e', skin: '#c19d82', roll: '#77725f', visor: '#11181a', band: '', mask: '', hood: '', patch: '' };
function pal(o) { const p = Object.assign({}, BASE, o); p.capDk = mul(p.cap, 0.78); return finishPal(p); }

const PAL_RUNNER = pal({
  cloth: '#ab9870', cloth2: '#958259', pants: '#55503e', vest: '#68654a', vest2: '#4e4c36', vestHi: '#838062', pouch: '#5b5840',
  helm: '#787152', cap: '#686146', pack: '#5f5943', pack2: '#48432f',
});
const PAL_WARDEN = pal({
  cloth: '#3b4242', cloth2: '#313838', pants: '#232828', vest: '#2a3131', vest2: '#1f2525', vestHi: '#4a5353', pouch: '#343c3c',
  helm: '#2f3636', cap: '#2a3030', pack: '#272d2d', pack2: '#1d2222', band: '#e8e4d8', skin: '#b49a86',
});
const PAL_RIVAL = pal({
  cloth: '#506883', cloth2: '#435a72', pants: '#2f3b49', vest: '#3b4f65', vest2: '#2d3d4e', vestHi: '#5b7590', pouch: '#455a70',
  helm: '#41566b', cap: '#3a4c60', pack: '#35475c', pack2: '#283646', skin: '#bf9a7f',
});
const PAL_BOSS = pal({
  cloth: '#2c3131', cloth2: '#252a2a', pants: '#1c2020', vest: '#3b4343', vest2: '#2a3131', vestHi: '#8c9696', pouch: '#323a3a',
  helm: '#2f3535', cap: '#2f3535', pack: '#262b2b', pack2: '#1e2323', mask: '#aab3b1', skin: '#b09784',
});
// 残火 — red fire helmet, dark visor and reflective bands on the turnout coat.
const PAL_EMBER = pal({
  cloth: '#92432c', cloth2: '#603927', pants: '#242d2a', vest: '#34413f', vest2: '#222d2c', vestHi: '#cf9758', pouch: '#3e4540',
  helm: '#c5482d', cap: '#ab3525', pack: '#393d38', pack2: '#222929', band: '#efcf79', stripe: '#f3d991',
});
// 鯨骨 — deep navy welding coat, brass welding face-shield and pale cyan shipyard band.
const PAL_KEEL = pal({
  cloth: '#263a49', cloth2: '#1d2d39', pants: '#1c2428', vest: '#2d3b3e', vest2: '#1f292c', vestHi: '#b88a4b', pouch: '#324145',
  helm: '#2b3e4c', cap: '#22313c', pack: '#2a3438', pack2: '#1c2427', mask: '#c28e4e', band: '#8fd2dc', stripe: '#8fd2dc',
});
const PAL_CIV = pal({
  cloth: '#4b5661', cloth2: '#434d57', pants: '#2f3438', vest: '#4a4f4c', vest2: '#3a3f3d', vestHi: '#5d6360', pouch: '#444947',
  helm: '#4a4a40', cap: '#3e4a52', pack: '#46443b', pack2: '#38362f', hair: '#2a2520', skin: '#b39883',
});
const RAG = ['#6e5438', '#5b4a35', '#74603f', '#4f5536', '#66503f', '#5a5a3c'];
const RAG2 = ['#565e3b', '#6b5a3e', '#4a4f35', '#7a6648', '#5c4a3a'];
const HOODS = ['#3c382e', '#4b3f31', '#2f3329', '#5a3f2c'];
const PAL_STRAY = [];
for (let i = 0; i < 8; i++) {
  const a = RAG[i % RAG.length], b = RAG2[(i * 3 + 1) % RAG2.length];
  PAL_STRAY.push(pal({
    cloth: a, cloth2: b, pants: ['#3f3a2f', '#4a4334', '#363a2c'][i % 3], vest: '#57493a', vest2: '#44382b', vestHi: '#6d5d48', pouch: '#4e4232',
    helm: '#4d4b3a', cap: '#3e3a31', pack: '#4c4434', pack2: '#3b3428', skin: i & 1 ? '#b8927a' : '#a8846a',
    hood: (i % 3 === 0) ? HOODS[i % HOODS.length] : '', patch: (i % 2 === 0) ? RAG2[(i + 2) % RAG2.length] : '',
  }));
}

function palOf(a) {
  switch (a.faction) {
    case 'stray': return PAL_STRAY[strHash(a.id) % PAL_STRAY.length];
    case 'warden': return PAL_WARDEN;
    case 'rival': return PAL_RIVAL;
    case 'boss': return a.bossMap === 'shipyard' ? PAL_KEEL : a.bossMap === 'refinery' ? PAL_EMBER : PAL_BOSS;
    case 'civ': case 'civilian': return PAL_CIV;
    default: return PAL_RUNNER;
  }
}

const WCLASS_BY_PREFIX = [['pistol', 'pistol'], ['smg', 'smg'], ['sg', 'shotgun'], ['ar', 'rifle'], ['br', 'rifle'], ['dmr', 'dmr']];
function wclassFromId(id) {
  if (typeof id !== 'string') return null;
  const u = id.indexOf('_'), n = u < 0 ? id.length : u;   // prefix before '_', without allocating
  for (let i = 0; i < WCLASS_BY_PREFIX.length; i++) {
    const p = WCLASS_BY_PREFIX[i][0];
    if (p.length === n && id.startsWith(p)) return WCLASS_BY_PREFIX[i][1];
  }
  return 'rifle';
}
function wclassOf(a) {
  if (typeof a.wclass === 'string' && a.wclass) return a.wclass;
  if (a.weaponDef && typeof a.weaponDef.wclass === 'string') return a.weaponDef.wclass;
  const w = Array.isArray(a.weapons) ? a.weapons[a.wi | 0] : null;
  if (w && w.id) return wclassFromId(w.id);
  return null;
}
function armorTierOf(a) {
  if (typeof a.armorTier === 'number') return a.armorTier;
  const id = a.armor && a.armor.id;
  return id === 'vest_soft' ? 2 : id === 'vest_plate' ? 3 : id === 'vest_heavy' ? 4 : id ? 3 : 0;
}
function helmetTierOf(a) {
  if (typeof a.helmetTier === 'number') return a.helmetTier;
  const id = a.helmet && a.helmet.id;
  return id === 'helm_cap' ? 1 : id === 'helm_combat' ? 3 : id === 'helm_heavy' ? 4 : id ? 3 : 0;
}
function packOf(a) {
  if (typeof a.packSize === 'number') return a.packSize;
  return 0;
}

// Weapon silhouettes, top view, origin at the grip hand, +x along the barrel.
// part: [x, y, w, h, colourKey]; grip: [x,y] in the aim frame; sup: support-hand x (weapon frame).
const GUNS = {
  pistol: { grip: [10.5, 0.6], sup: 0, parts: [[-1.5, -1.5, 9, 3, 'g'], [-0.5, -0.6, 7.5, 1.2, 'g2']] },
  smg: { grip: [6.5, 3.4], sup: 9.5, parts: [[-8, -0.8, 7, 1.6, 'g2'], [-2, -1.9, 10.5, 3.8, 'g'], [8.5, -1.2, 5, 2.4, 'g3']] },
  shotgun: { grip: [6, 3.6], sup: 12.5, parts: [[-10, -1.6, 9, 3.2, 'w'], [-1, -1.8, 7, 3.6, 'g'], [6, -1.1, 15.5, 2.2, 'g2'], [9.5, -2.2, 6.5, 4.4, 'w']] },
  rifle: { grip: [6, 3.6], sup: 12.5, parts: [[-10, -1.5, 9, 3, 'g2'], [-1, -1.8, 9.5, 3.6, 'g'], [8.5, -1.6, 8, 3.2, 'g3'], [16.5, -0.7, 6, 1.4, 'g'], [1, -1.3, 5, 2.6, 'o']] },
  dmr: { grip: [6, 3.6], sup: 14.5, parts: [[-11, -1.6, 10, 3.2, 'g2'], [-1, -1.7, 11, 3.4, 'g'], [10, -1.4, 9, 2.8, 'g3'], [19, -0.6, 10, 1.2, 'g'], [0, -1.6, 11, 3.2, 'o'], [-0.8, -2.2, 2.2, 4.4, 'o'], [9.6, -2.2, 2.2, 4.4, 'o']] },
};
function drawGun(g, spec) {
  const P = spec.parts;
  g.fillStyle = OUT;
  for (let i = 0; i < P.length; i++) { const p = P[i]; g.fillRect(p[0] - 1, p[1] - 1, p[2] + 2, p[3] + 2); }
  for (let i = 0; i < P.length; i++) { const p = P[i]; g.fillStyle = GUNC[p[4]]; g.fillRect(p[0], p[1], p[2], p[3]); }
  g.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < P.length; i++) { const p = P[i]; g.fillRect(p[0], p[1], p[2], 0.8); }
  if (spec === GUNS.rifle || spec === GUNS.dmr) {
    const o = P[4];
    g.fillStyle = 'rgba(150,210,206,0.65)'; g.fillRect(o[0] + o[2] - 1, o[1] + 0.6, 1, o[3] - 1.2);
  }
}

function leg(g, P, side, fx) {
  g.strokeStyle = OUT; g.lineWidth = 5.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-1, side * 0.95); g.lineTo(fx, side); g.stroke();
  g.strokeStyle = P.pants; g.lineWidth = 3.8; g.stroke();
  g.fillStyle = OUT; g.beginPath(); g.ellipse(fx + 1.4, side, 3.9, 2.8, 0, 0, TAU); g.fill();
  g.fillStyle = P.boot; g.beginPath(); g.ellipse(fx + 1.4, side, 3, 2, 0, 0, TAU); g.fill();
}

function torso(g, P, at, pk, lightA) {
  // torso
  g.lineWidth = 1.6; g.strokeStyle = OUT;
  g.fillStyle = P.cloth; g.beginPath(); g.ellipse(-0.6, 0, 7.6, 11.2, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.ellipse(-3.2, 0, 4.2, 9.4, 0, 0, TAU); g.fill();
  if (P.patch) { g.fillStyle = P.patch; g.fillRect(-4.5, 2.5, 5, 4.2); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-4.5, 2.5, 5, 0.8); }
  // vest
  if (at >= 4) {
    g.fillStyle = OUT; g.beginPath(); g.ellipse(0, -10.4, 5.3, 3.8, 0, 0, TAU); g.ellipse(0, 10.4, 5.3, 3.8, 0, 0, TAU); g.fill();
    g.fillStyle = P.vest2; g.beginPath(); g.ellipse(0, -10.4, 4.4, 3, 0, 0, TAU); g.ellipse(0, 10.4, 4.4, 3, 0, 0, TAU); g.fill();
    g.fillStyle = OUT; g.beginPath(); rr(g, -7.6, -9, 15.2, 18, 3.4); g.fill();
    g.fillStyle = P.vest; g.beginPath(); rr(g, -6.8, -8.2, 13.6, 16.4, 2.8); g.fill();
    g.fillStyle = P.vestHi; g.fillRect(4.2, -7.4, 1.6, 14.8);
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(-6.8, -2.8, 13.6, 1); g.fillRect(-6.8, 2.6, 13.6, 1);
    g.fillStyle = P.pouch; g.fillRect(-5.4, -6.8, 2.8, 4); g.fillRect(-5.4, 2.8, 2.8, 4);
  } else if (at >= 3) {
    g.fillStyle = P.vest2; g.fillRect(-5, -10, 7, 2.5); g.fillRect(-5, 7.5, 7, 2.5);
    g.fillStyle = OUT; g.beginPath(); rr(g, -6.9, -8.3, 13.8, 16.6, 3); g.fill();
    g.fillStyle = P.vest; g.beginPath(); rr(g, -6.1, -7.5, 12.2, 15, 2.5); g.fill();
    g.fillStyle = P.pouch; g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 0.8;
    for (let i = 0; i < 3; i++) { g.fillRect(3, -6.1 + i * 4.2, 3.4, 3.5); g.strokeRect(3, -6.1 + i * 4.2, 3.4, 3.5); }
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-6.1, -0.5, 8.4, 1);
  } else if (at >= 1) {
    g.fillStyle = OUT; g.beginPath(); g.ellipse(-0.3, 0, 6.9, 9.4, 0, 0, TAU); g.fill();
    g.fillStyle = P.vest; g.beginPath(); g.ellipse(-0.3, 0, 6.1, 8.6, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 0.9; g.beginPath();
    g.moveTo(-5, -3.4); g.lineTo(5, -3.4); g.moveTo(-5.6, 0); g.lineTo(5.6, 0); g.moveTo(-5, 3.4); g.lineTo(5, 3.4); g.stroke();
  }
  // backpack
  if (pk >= 2) {
    g.fillStyle = OUT; g.beginPath(); rr(g, -15.2, -8.8, 11.6, 17.6, 3.4); g.fill();
    g.fillStyle = P.pack; g.beginPath(); rr(g, -14.4, -8, 10, 16, 2.8); g.fill();
    g.fillStyle = P.pack2; g.fillRect(-14.4, -8, 3.4, 16);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-10.5, -4.5, 6, 1); g.fillRect(-10.5, 3.5, 6, 1);
    g.fillStyle = OUT; g.beginPath(); rr(g, -17.4, -9.8, 5.2, 19.6, 2.6); g.fill();
    g.fillStyle = P.roll; g.beginPath(); rr(g, -16.8, -9.2, 4, 18.4, 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-16.8, -4, 4, 0.8); g.fillRect(-16.8, 3.2, 4, 0.8);
  } else if (pk === 1) {
    g.fillStyle = OUT; g.beginPath(); rr(g, -12.4, -6.6, 8.2, 13.2, 3); g.fill();
    g.fillStyle = P.pack; g.beginPath(); rr(g, -11.7, -5.9, 6.8, 11.8, 2.4); g.fill();
    g.fillStyle = P.pack2; g.fillRect(-11.7, -5.9, 2.6, 11.8);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-8.6, -0.5, 3.6, 1);
  }
  // rim light from the north-west (world space)
  g.strokeStyle = RIM; g.lineWidth = 1.1;
  g.beginPath(); g.ellipse(-0.6, 0, 6.8, 10.4, 0, lightA - 0.75, lightA + 0.75); g.stroke();
}

function headTop(g, P, ht, lightA, sd, stray) {
  const hx = 0.9;
  g.lineWidth = 1.4; g.strokeStyle = OUT;
  let r = 5.2;
  if (ht >= 4) {
    r = 7;
    g.fillStyle = OUT; g.fillRect(hx - 3, -7.6, 4.4, 15.2);
    g.fillStyle = P.helm; g.beginPath(); g.arc(hx, 0, r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = P.vest2; g.fillRect(hx - 2.4, -7.3, 3.2, 2); g.fillRect(hx - 2.4, 5.3, 3.2, 2);
    if (P.stripe) { g.fillStyle = P.stripe; g.fillRect(hx - 5, -1, 7, 2); }
    if (P.mask) {
      g.fillStyle = P.mask; g.beginPath(); g.arc(hx, 0, r - 0.4, -1.3, 1.3); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#0b0f0f'; g.lineWidth = 1.1; g.beginPath();
      g.moveTo(hx + 3.6, -3.2); g.lineTo(hx + 5.3, -1.2); g.moveTo(hx + 3.6, 3.2); g.lineTo(hx + 5.3, 1.2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(hx + 2.2, -0.4, 1, 0.8);
    } else {
      g.strokeStyle = P.visor; g.lineWidth = 2.8; g.beginPath(); g.arc(hx, 0, r - 1.8, -0.95, 0.95); g.stroke();
      g.strokeStyle = 'rgba(160,200,200,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.arc(hx, 0, r - 1.2, -0.6, -0.1); g.stroke();
    }
  } else if (ht >= 2) {
    r = 6.4;
    g.fillStyle = P.helm; g.beginPath(); g.arc(hx, 0, r, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.9; g.beginPath(); g.arc(hx, 0, r - 1.3, 0, TAU); g.stroke();
    g.fillStyle = OUT; g.fillRect(hx + 4.2, -1.6, 3.2, 3.2);
    g.fillStyle = '#3a4141'; g.fillRect(hx + 4.6, -1.1, 2.2, 2.2);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(hx - 1.5, -r + 0.6, 3, 1.2); g.fillRect(hx - 1.5, r - 1.8, 3, 1.2);
  } else if (ht === 1) {
    g.fillStyle = OUT; g.beginPath(); g.ellipse(hx + 4.2, 0, 4, 5, 0, -1.57, 1.57); g.fill();
    g.fillStyle = P.capDk; g.beginPath(); g.ellipse(hx + 4, 0, 3.2, 4.2, 0, -1.57, 1.57); g.fill();
    g.fillStyle = P.cap; g.beginPath(); g.arc(hx, 0, 5.3, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(hx, 0, 1, 0, TAU); g.fill();
    r = 5.3;
  } else if (P.hood) {
    g.fillStyle = P.hood; g.beginPath(); g.arc(hx - 0.4, 0, 6, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = P.skin; g.beginPath(); g.ellipse(hx + 3.4, 0, 2.2, 3.4, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(hx + 2.6, 0, 1.2, 3, 0, 0, TAU); g.fill();
    r = 6;
  } else {
    g.fillStyle = P.skin; g.beginPath(); g.ellipse(hx + 2.4, 0, 3.1, 3.8, 0, 0, TAU); g.fill(); g.stroke();
    const beanie = stray && (sd >>> 3) % 3 === 0;
    g.fillStyle = beanie ? P.cloth2 : P.hair; g.beginPath(); g.arc(hx - 0.4, 0, 5, 0, TAU); g.fill(); g.stroke();
    if (beanie) { g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.8; g.beginPath(); g.arc(hx - 0.4, 0, 3.4, 0, TAU); g.stroke(); }
  }
  g.strokeStyle = RIM; g.lineWidth = 1; g.beginPath(); g.arc(hx, 0, r - 0.9, lightA - 0.9, lightA + 0.9); g.stroke();
}

function arms(g, P, lsx, lsy, rsx, rsy, lhx, lhy, rhx, rhy, band) {
  g.lineCap = 'round';
  g.strokeStyle = OUT; g.lineWidth = 5.6; g.beginPath();
  g.moveTo(lsx, lsy); g.lineTo(lhx, lhy); g.moveTo(rsx, rsy); g.lineTo(rhx, rhy); g.stroke();
  g.strokeStyle = P.cloth2; g.lineWidth = 3.8; g.beginPath();
  g.moveTo(lsx, lsy); g.lineTo(lhx, lhy); g.moveTo(rsx, rsy); g.lineTo(rhx, rhy); g.stroke();
  if (band) {
    g.strokeStyle = band; g.lineWidth = 3.9; g.lineCap = 'butt'; g.beginPath();
    g.moveTo(lsx + (lhx - lsx) * 0.14, lsy + (lhy - lsy) * 0.14); g.lineTo(lsx + (lhx - lsx) * 0.36, lsy + (lhy - lsy) * 0.36); g.stroke();
  }
  g.lineCap = 'butt';
  g.lineWidth = 1; g.strokeStyle = OUT; g.fillStyle = P.glove;
  g.beginPath(); g.arc(lhx, lhy, 2.3, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.arc(rhx, rhy, 2.3, 0, TAU); g.fill(); g.stroke();
}

function medPack(g, x, y) {
  g.fillStyle = OUT; g.fillRect(x - 3.6, y - 2.9, 7.2, 5.8);
  g.fillStyle = '#d6d1c2'; g.fillRect(x - 3, y - 2.3, 6, 4.6);
  g.fillStyle = '#3d8b80'; g.fillRect(x - 3, y - 0.6, 6, 1.2); g.fillRect(x - 0.6, y - 2.3, 1.2, 4.6);
}

function actorBody(g, a, x, y, t) {
  const P0 = palOf(a);
  const hurt = fin(a.hurtT, 99);
  const P = hurt >= 0 && hurt < 0.12 ? P0.flash : P0;
  const sneak = !!a.sneaking, moving = !!a.moving, sprint = !!a.sprinting && moving;
  const r0 = fin(a.r, 12);
  const k = (r0 > 0 ? r0 : 12) / 12 * (sneak ? 0.9 : 1);
  const face = fin(a.face, 0), aim = fin(a.aim, face);
  const wc = wclassOf(a), at = armorTierOf(a), ht = helmetTierOf(a), pk = packOf(a);
  const sd = strHash(a.id);
  g.translate(x, y);
  if (k !== 1) g.scale(k, k);
  // ground shadow
  g.fillStyle = 'rgba(0,0,0,0.30)'; g.beginPath(); g.ellipse(2.2, 3.2, 12.5, 11, 0, 0, TAU); g.fill();
  // legs (stride along the movement direction; backpedal keeps hips facing forward)
  let legA = face, back = 1;
  const vx = fin(a.vx, 0), vy = fin(a.vy, 0);
  if (moving && vx * vx + vy * vy > 1) {
    legA = Math.atan2(vy, vx);
    const d = wrapAngle(legA - face);
    if (d > 1.9 || d < -1.9) { legA += Math.PI; back = -1; }
  }
  const amp = moving ? (sprint ? 8.5 : sneak ? 3.6 : 6) : 0;
  const freq = sprint ? 15.5 : sneak ? 7 : 11;
  const ph = t * freq + (sd & 1023) * 0.006136;
  const sw = Math.sin(ph) * amp * back;
  g.rotate(legA);
  leg(g, P, -4.4, sneak ? sw * 0.8 - 1 : sw); leg(g, P, 4.4, sneak ? -sw * 0.8 - 1 : -sw);
  g.rotate(-legA);
  // torso, vest, pack
  const lightW = -2.356;
  g.rotate(face);
  torso(g, P, at, pk, lightW - face);
  g.rotate(-face);
  // weapon + arms in the aim frame
  const d = face - aim, cd = Math.cos(d), sn = Math.sin(d);
  const lsx = 0.4 * cd + 9.6 * sn, lsy = 0.4 * sn - 9.6 * cd;   // left shoulder (0.4,-9.6) in face frame
  const rsx = 0.4 * cd - 9.6 * sn, rsy = 0.4 * sn + 9.6 * cd;   // right shoulder (0.4, 9.6)
  g.rotate(aim);
  const spec = wc ? (GUNS[wc] || GUNS.rifle) : null;
  if (spec) {
    let gx = spec.grip[0], gy = spec.grip[1], wr = 0, sx = spec.sup, sy = 0;
    let mag = false, heal = false;
    if (a.heal) {
      heal = true; wr = 1.1; gx -= 3; gy += 1.5;
    } else if (a.reload) {
      const tot = fin(a.reload.total, 1) || 1, p = Math.min(1, Math.max(0, fin(a.reload.t, 0) / tot));
      const e = Math.sin(p * Math.PI);
      wr = 0.5 * e; gx -= 2 * e;
      sx = sx + (1.5 - sx) * e; sy = -3.6 * e;
      mag = e > 0.55;
    } else if (sprint) {
      wr = -0.72; gx -= 3; gy -= 0.5;
    } else if (a.swap) {
      wr = 0.8; gx -= 2;
    }
    g.translate(gx, gy); g.rotate(wr);
    drawGun(g, spec);
    if (mag) { g.fillStyle = OUT; g.fillRect(sx - 1.8, sy - 3.4, 3.6, 4.4); g.fillStyle = '#2b3333'; g.fillRect(sx - 1.2, sy - 2.8, 2.4, 3.2); }
    g.rotate(-wr); g.translate(-gx, -gy);
    const cw = Math.cos(wr), sw2 = Math.sin(wr);
    if (heal) {
      arms(g, P, lsx, lsy, rsx, rsy, 8.2, -2.6, 8.2, 2.6, P.band);
      medPack(g, 9.8, 0);
    } else if (spec === GUNS.pistol) {
      arms(g, P, lsx, lsy, rsx, rsy, gx + 0.6 * cw + 1.6 * sw2, gy + 0.6 * sw2 - 1.6 * cw, gx - 1.1 * sw2, gy + 1.1 * cw, P.band);
    } else {
      arms(g, P, lsx, lsy, rsx, rsy, gx + sx * cw - sy * sw2, gy + sx * sw2 + sy * cw, gx - 0.9 * sw2, gy + 0.9 * cw, P.band);
    }
  } else {
    // unarmed: hands low and swinging
    const s = moving ? Math.sin(ph) * 3.2 : 0;
    if (a.heal) { arms(g, P, lsx, lsy, rsx, rsy, 8.2, -2.6, 8.2, 2.6, P.band); medPack(g, 9.8, 0); }
    else arms(g, P, lsx, lsy, rsx, rsy, 4 + s, -8.8, 4 - s, 8.8, P.band);
  }
  g.rotate(-aim);
  // head on top
  g.rotate(face);
  headTop(g, P, ht, lightW - face, sd, a.faction === 'stray');
  g.rotate(-face);
}

/**
 * Draw a living actor (top-down soldier) at a.x,a.y. Reads faction, face, aim, moving, sprinting,
 * sneaking, vx, vy, r, wclass (or weapons/wi), armorTier, helmetTier, packSize, reload, heal, swap,
 * hurtT. Never throws.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} a actor
 * @param {number} t time in seconds (animation clock)
 */
export function drawActor(ctx, a, t) {
  if (!ctx || !a) return;
  const x = fin(a.x, NaN), y = fin(a.y, NaN);
  if (x !== x || y !== y) return;
  ctx.save();
  try { actorBody(ctx, a, x, y, fin(t, 0)); } catch (e) { warn(e); } finally { ctx.restore(); }
}

const POSE_LH = [[7, -17], [17, -8], [-5, -12.5]];
const POSE_RH = [[10, 15], [1, 14.5], [3, 15]];
function corpseFigure(g, P, at, ht, pk, sd) {
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(-3, 2, 20, 12.5, 0, 0, TAU); g.fill();
  const pose = sd % 3;
  const la = pose === 0 ? 0.3 : pose === 1 ? 0.12 : 0.42, lb = pose === 2 ? 0.05 : 0.22;
  // legs
  for (let s = -1; s <= 1; s += 2) {
    const sp = s < 0 ? la : lb;
    const fx = -6 - 15 * Math.cos(sp), fy = s * (3.2 + 15 * Math.sin(sp));
    g.lineCap = 'round';
    g.strokeStyle = OUT; g.lineWidth = 6; g.beginPath(); g.moveTo(-5, s * 3.2); g.lineTo(fx, fy); g.stroke();
    g.strokeStyle = P.pants; g.lineWidth = 4.2; g.stroke();
    g.fillStyle = OUT; g.beginPath(); g.ellipse(fx - 1.2, fy, 3.2, 2.7, sp * s, 0, TAU); g.fill();
    g.fillStyle = P.boot; g.beginPath(); g.ellipse(fx - 1.2, fy, 2.4, 1.9, sp * s, 0, TAU); g.fill();
  }
  // arms
  const lh = POSE_LH[pose], rh = POSE_RH[pose];
  g.strokeStyle = OUT; g.lineWidth = 5.6; g.beginPath(); g.moveTo(4, -7.5); g.lineTo(lh[0], lh[1]); g.moveTo(4, 7.5); g.lineTo(rh[0], rh[1]); g.stroke();
  g.strokeStyle = P.cloth2; g.lineWidth = 3.8; g.stroke();
  g.lineCap = 'butt';
  g.lineWidth = 1; g.strokeStyle = OUT; g.fillStyle = P.glove;
  g.beginPath(); g.arc(lh[0], lh[1], 2.2, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.arc(rh[0], rh[1], 2.2, 0, TAU); g.fill(); g.stroke();
  // pack under / beside the body
  if (pk) { g.fillStyle = OUT; g.beginPath(); rr(g, -9, -15, 12, 7, 2.5); g.fill(); g.fillStyle = P.pack; g.beginPath(); rr(g, -8.3, -14.3, 10.6, 5.6, 2); g.fill(); }
  // torso
  g.lineWidth = 1.5; g.strokeStyle = OUT; g.fillStyle = P.cloth;
  g.beginPath(); g.ellipse(0, 0, 8.6, 9.8, 0, 0, TAU); g.fill(); g.stroke();
  if (at >= 3) { g.fillStyle = OUT; g.beginPath(); rr(g, -6.4, -7.4, 12.8, 14.8, 2.6); g.fill(); g.fillStyle = P.vest; g.beginPath(); rr(g, -5.7, -6.7, 11.4, 13.4, 2.2); g.fill(); }
  else if (at >= 1) { g.fillStyle = P.vest; g.beginPath(); g.ellipse(0, 0, 6.4, 7.6, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(-2.5, 2, 5, 6, 0, 0, TAU); g.fill();
  // head (turned slightly)
  const hy = pose === 1 ? -1.5 : 1.2;
  g.lineWidth = 1.3; g.strokeStyle = OUT;
  if (ht >= 2) { g.fillStyle = P.helm; g.beginPath(); g.arc(12.2, hy, ht >= 4 ? 6.4 : 5.8, 0, TAU); g.fill(); g.stroke(); if (P.mask) { g.fillStyle = P.mask; g.beginPath(); g.arc(12.2, hy, 5.8, -1.2 + 0.3, 1.2 + 0.3); g.closePath(); g.fill(); } }
  else {
    g.fillStyle = P.skin; g.beginPath(); g.arc(12, hy, 4.8, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = ht === 1 ? P.cap : (P.hood || P.hair); g.beginPath(); g.arc(12.6, hy, 4.6, -1.9, 1.9, true); g.closePath(); g.fill();
  }
}

/**
 * Draw a dead actor: a fallen, desaturated figure (no gore). Uses a.face (fall direction),
 * a.id (pose variation) and a.deathT (seconds since death, for a short settle). Never throws.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} a actor
 * @param {number} t time in seconds
 */
export function drawCorpse(ctx, a, t) {
  if (!ctx || !a) return;
  const x = fin(a.x, NaN), y = fin(a.y, NaN);
  if (x !== x || y !== y) return;
  ctx.save();
  try {
    const P = palOf(a).dead, sd = strHash(a.id);
    const r0 = fin(a.r, 12), k = (r0 > 0 ? r0 : 12) / 12;
    const dt = fin(a.deathT, 9), settle = dt < 0.3 ? 0.82 + 0.18 * (dt / 0.3) : 1;
    ctx.translate(x, y);
    ctx.rotate(fin(a.face, 0) + Math.PI + (((sd >>> 8) & 255) / 255 - 0.5) * 1.1);
    ctx.scale(k * settle, k * settle);
    corpseFigure(ctx, P, armorTierOf(a), helmetTierOf(a), packOf(a), sd);
  } catch (e) { warn(e); } finally { ctx.restore(); }
}

/* =========================================================================================
 * Containers
 * ======================================================================================= */

const KIND_MAP = {
  K: 'crate', crate: 'crate', box: 'crate', W: 'weapon', weapon: 'weapon', weaponcase: 'weapon', weapon_case: 'weapon', gun: 'weapon',
  M: 'med', med: 'med', medical: 'med', medcab: 'med', F: 'file', file: 'file', files: 'file', filing: 'file', cabinet: 'file',
  X: 'tool', tool: 'tool', tools: 'tool', toolbox: 'tool', S: 'safe', safe: 'safe', L: 'locker', locker: 'locker',
  B: 'body', body: 'body', corpse: 'body', supply: 'supply',
};
const _kindCache = new Map();
function kindOf(k) {
  if (typeof k !== 'string' || !k) return 'crate';
  let r = KIND_MAP[k];
  if (r) return r;
  r = _kindCache.get(k);
  if (r) return r;
  const s = k.toLowerCase();
  r = KIND_MAP[s] || (s.includes('med') ? 'med' : s.includes('weap') || s.includes('gun') ? 'weapon' : s.includes('file') || s.includes('doc') ? 'file'
    : s.includes('tool') ? 'tool' : s.includes('safe') ? 'safe' : s.includes('lock') ? 'locker' : s.includes('body') || s.includes('corpse') ? 'body' : 'crate');
  if (_kindCache.size < 64) _kindCache.set(k, r);
  return r;
}
// highlight / dim bounds per kind: [x, y, w, h]
const KB = {
  crate: [-13, -13, 26, 26], weapon: [-16, -8, 32, 16], med: [-13, -10, 26, 20], file: [-10, -11, 20, 22],
  tool: [-11, -7, 22, 14], safe: [-12, -12, 24, 24], locker: [-15, -8, 30, 16], body: [-19, -13, 38, 26],
  supply: [-16, -13, 32, 26], supplyOpen: [-16, -23, 32, 36],
};

function boxShadow(g, b) { g.fillStyle = 'rgba(0,0,0,0.36)'; g.fillRect(b[0] + 2.5, b[1] + 3.5, b[2], b[3]); }
/** Generic box with a visible front (south) face. */
function box(g, x, y, w, h, lip, top, side) {
  g.fillStyle = OUT; g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle = side; g.fillRect(x, y + h - lip, w, lip);
  g.fillStyle = top; g.fillRect(x, y, w, h - lip);
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y, w, 1);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y + h - lip, w, 1);
}
function lootHint(g, x, y, w, h, sd) {
  // small shapes suggesting items inside an open container
  seed(sd, 3, 101);
  const cols = ['#8b8f86', '#5d6d4f', '#a39373', '#4e5a63', '#c9c2ae'];
  for (let i = 0; i < 3; i++) {
    const iw = 3 + rnd() * (w * 0.3), ih = 2.5 + rnd() * (h * 0.35);
    const ix = x + 1 + rnd() * Math.max(0.5, w - iw - 2), iy = y + 1 + rnd() * Math.max(0.5, h - ih - 2);
    g.fillStyle = OUT; g.fillRect(ix - 0.6, iy - 0.6, iw + 1.2, ih + 1.2);
    g.fillStyle = cols[(rnd() * cols.length) | 0]; g.fillRect(ix, iy, iw, ih);
  }
}

function cCrate(g, st, loot, sd) {
  boxShadow(g, KB.crate);
  if (st === 0) {
    box(g, -12, -12, 24, 24, 4, '#56452f', '#3e3122');
    g.fillStyle = 'rgba(0,0,0,0.3)';
    for (let i = 1; i < 3; i++) g.fillRect(-11, -12 + i * 6.7, 22, 1);
    g.fillStyle = '#6c583b';
    g.fillRect(-12, -12, 24, 2.4); g.fillRect(-12, 5.6, 24, 2.4); g.fillRect(-12, -12, 2.4, 20); g.fillRect(9.6, -12, 2.4, 20);
    g.strokeStyle = '#6c583b'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, 6); g.stroke();
    g.fillStyle = 'rgba(232,228,216,0.16)'; g.fillRect(-4, -1, 8, 3.2);
    g.fillStyle = 'rgba(20,16,12,0.7)';
    g.fillRect(-11, -11, 1, 1); g.fillRect(10, -11, 1, 1); g.fillRect(-11, 6, 1, 1); g.fillRect(10, 6, 1, 1);
  } else {
    // lid off, leaning on the east side
    g.save(); g.translate(13, 2); g.rotate(0.35);
    g.fillStyle = OUT; g.fillRect(-4, -13, 8, 26); g.fillStyle = '#5c4a32'; g.fillRect(-3.2, -12.2, 6.4, 24.4);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-3.2, -4, 6.4, 1); g.fillRect(-3.2, 4, 6.4, 1);
    g.restore();
    box(g, -12, -12, 24, 24, 4, '#6c583b', '#3e3122');
    g.fillStyle = '#18130e'; g.fillRect(-9.4, -9.4, 18.8, 15);
    if (loot) { g.fillStyle = '#6e5f3e'; g.fillRect(-9.4, 2, 18.8, 3.6); lootHint(g, -9, -9, 18, 12, sd); }
    else { g.fillStyle = 'rgba(122,106,70,0.5)'; g.fillRect(-7, 1, 5, 1); g.fillRect(1, -4, 6, 1); g.fillRect(-3, 3.5, 7, 1); }
  }
}
function cWeapon(g, st, loot, sd) {
  boxShadow(g, KB.weapon);
  if (st === 0) {
    box(g, -15, -6.5, 30, 13, 3, '#3a4035', '#262b23');
    g.fillStyle = 'rgba(0,0,0,0.28)'; for (let i = -10; i <= 10; i += 5) g.fillRect(i, -5.5, 1, 8);
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(-14, -5.5, 28, 1.5);
    g.fillStyle = '#8c938e'; g.fillRect(-9, 4, 3.4, 3); g.fillRect(5.6, 4, 3.4, 3);
    g.fillStyle = OUT; g.fillRect(-4, 5.5, 8, 2.6); g.fillStyle = '#1b1f1c'; g.fillRect(-3.4, 6, 6.8, 1.6);
  } else {
    // lid flipped open to the north
    g.fillStyle = OUT; g.fillRect(-16, -19.5, 32, 14); g.fillStyle = '#2f352b'; g.fillRect(-15, -18.5, 30, 12);
    g.fillStyle = '#1a1e1e'; g.fillRect(-13, -16.5, 26, 8);
    g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = -12; i < 13; i += 3) g.fillRect(i, -16.5, 1, 8);
    box(g, -15, -6.5, 30, 13, 3, '#3a4035', '#262b23');
    g.fillStyle = '#171b1b'; g.fillRect(-13, -4.8, 26, 7.6);
    if (loot) { g.save(); g.translate(-6, -1); g.scale(0.9, 0.9); drawGun(g, GUNS.rifle); g.restore(); }
    else { g.fillStyle = '#0b0e0e'; g.fillRect(-11, -2.4, 20, 2.6); g.fillRect(-11, -1.2, 4, 3); }
  }
}
function cMed(g, st, loot, sd) {
  boxShadow(g, KB.med);
  box(g, -12, -9, 24, 17, 4, '#9ea59d', '#6c736c');
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-11, -8, 22, 1);
  // teal cross mark on the lid
  g.fillStyle = '#2f7a70'; g.fillRect(-1.6, -7, 3.2, 9); g.fillRect(-5.5, -4.1, 11, 3.2);
  if (st === 0) {
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-0.4, 4, 0.8, 4);
    g.fillStyle = '#c9cfc7'; g.fillRect(-3, 5.4, 1.6, 1.4); g.fillRect(1.4, 5.4, 1.6, 1.4);
  } else {
    // doors swung open to the south, shelves visible
    g.fillStyle = '#121616'; g.fillRect(-11, 4, 22, 4);
    if (loot) { g.fillStyle = '#d4cfc0'; g.fillRect(-9, 4.8, 3, 2.4); g.fillRect(-4, 4.8, 2, 2.4); g.fillStyle = '#3d8b80'; g.fillRect(2, 4.8, 3, 2.4); }
    g.fillStyle = OUT;
    g.save(); g.translate(-12, 8); g.rotate(1.05); g.fillRect(-0.8, -1, 12.5, 3); g.fillStyle = '#8d948c'; g.fillRect(0, -0.4, 11.4, 1.8); g.restore();
    g.fillStyle = OUT;
    g.save(); g.translate(12, 8); g.rotate(-1.05); g.fillRect(-11.7, -1, 12.5, 3); g.fillStyle = '#8d948c'; g.fillRect(-11.4, -0.4, 11.4, 1.8); g.restore();
  }
}
function cFile(g, st, loot, sd) {
  boxShadow(g, KB.file);
  box(g, -9, -10.5, 18, 21, 5, '#59625f', '#3e4644');
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(-8, -9.5, 16, 2);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-8, -3, 16, 1);
  if (st === 0) {
    g.fillStyle = '#9aa29f'; g.fillRect(-2.5, 7.4, 5, 1.4);
  } else {
    // a drawer pulled out to the south, papers inside
    g.fillStyle = OUT; g.fillRect(-8.4, 5, 16.8, 10.6);
    g.fillStyle = '#4b5452'; g.fillRect(-7.6, 5.8, 15.2, 9);
    g.fillStyle = '#1a1f1e'; g.fillRect(-6.4, 6.4, 12.8, 6.4);
    if (loot) { g.fillStyle = '#d8d2c0'; for (let i = 0; i < 4; i++) g.fillRect(-6 + i * 3.2, 6.6, 2.2, 6); g.fillStyle = '#b05a3c'; g.fillRect(-2.8, 6.6, 1, 6); }
    g.fillStyle = '#9aa29f'; g.fillRect(-2.5, 13.6, 5, 1.2);
  }
}
function cTool(g, st, loot, sd) {
  boxShadow(g, KB.tool);
  if (st === 0) {
    box(g, -10, -6, 20, 12, 3, '#8a4a2b', '#5e331e');
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-9, -1.5, 18, 1);
    g.fillStyle = OUT; g.fillRect(-5, -3.4, 10, 2.6); g.fillStyle = '#1d1f1f'; g.fillRect(-4.4, -2.9, 8.8, 1.6);
    g.fillStyle = '#9aa29f'; g.fillRect(-8.5, 3.4, 2.4, 2); g.fillRect(6.1, 3.4, 2.4, 2);
  } else {
    // cantilever trays fanned out north and south
    g.fillStyle = OUT; g.fillRect(-11, -11.5, 22, 7); g.fillRect(-11, 4.5, 22, 7);
    g.fillStyle = '#7a4226'; g.fillRect(-10.2, -10.7, 20.4, 5.4); g.fillRect(-10.2, 5.3, 20.4, 5.4);
    g.fillStyle = '#1a1512'; g.fillRect(-9, -9.7, 18, 3.4); g.fillRect(-9, 6.3, 18, 3.4);
    box(g, -10, -5, 20, 10, 2.5, '#5e331e', '#4a2817');
    g.fillStyle = '#16110e'; g.fillRect(-8.6, -3.6, 17.2, 5.8);
    if (loot) { g.fillStyle = '#8e9692'; g.fillRect(-7, -2.6, 8, 1.4); g.fillRect(2, -1.2, 5, 2.6); g.fillStyle = '#b8a070'; g.fillRect(-6, -8.6, 4, 1.4); g.fillRect(3, 7.2, 3, 1.4); }
  }
}
function cSafe(g, st, loot, sd) {
  boxShadow(g, KB.safe);
  box(g, -11, -11, 22, 22, 6, '#323a3a', '#222828');
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(-10, -10, 20, 1.2); g.fillRect(-10, -10, 1.2, 14);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-7.5, -7.5, 15, 9);
  g.fillStyle = '#3a4343'; g.fillRect(-6.8, -6.8, 13.6, 7.6);
  if (st === 0) {
    fillCirc(g, -3.5, 8, 2.6, OUT); fillCirc(g, -3.5, 8, 2, '#8d9695'); fillCirc(g, -3.5, 8, 0.7, '#222828');
    g.fillStyle = '#8d9695'; g.fillRect(2.5, 7.2, 5, 1.6);
  } else {
    // heavy door swung open from the west hinge
    g.fillStyle = '#0a0d0d'; g.fillRect(-10, 5.6, 20, 4.8);
    if (loot) { g.fillStyle = '#b39b52'; g.fillRect(-7, 6.6, 5, 2.6); g.fillStyle = '#d6d0bf'; g.fillRect(-1, 6.6, 4, 2.6); }
    g.save(); g.translate(-11, 11); g.rotate(1.75);
    g.fillStyle = OUT; g.fillRect(-1, -1, 23, 6); g.fillStyle = '#323a3a'; g.fillRect(0, 0, 21, 4);
    fillCirc(g, 14, 2, 1.6, '#8d9695');
    g.restore();
  }
}
function cLocker(g, st, loot, sd) {
  boxShadow(g, KB.locker);
  box(g, -14, -7, 28, 14, 4, '#3d5452', '#2b3c3b');
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-0.5, -6, 1, 13);
  g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(-13, -6, 26, 1.5);
  g.fillStyle = 'rgba(0,0,0,0.4)';
  for (let i = 0; i < 3; i++) { g.fillRect(-11 + i * 2, 3.8, 1, 2); g.fillRect(3 + i * 2, 3.8, 1, 2); }
  g.fillStyle = '#8c9694'; g.fillRect(-3, 4, 1, 2.4); g.fillRect(11, 4, 1, 2.4);
  if (st !== 0) {
    g.fillStyle = '#090c0c'; g.fillRect(0.5, 3, 13.5, 4);
    if (loot) { g.fillStyle = '#5d6d4f'; g.fillRect(3, 3.6, 4, 2.6); g.fillStyle = '#c9c2ae'; g.fillRect(8, 3.6, 3, 2.6); }
    g.save(); g.translate(14, 7); g.rotate(-1.9);
    g.fillStyle = OUT; g.fillRect(-1, -1.2, 15, 3); g.fillStyle = '#466160'; g.fillRect(0, -0.6, 13, 1.8);
    g.restore();
  }
}
function cBody(g, st, loot, sd) {
  g.save();
  g.rotate((((sd >>> 4) & 255) / 255) * TAU);
  corpseFigure(g, PAL_CIV.dead, (sd >>> 12) % 3 === 0 ? 2 : 0, 0, (sd >>> 14) & 1, sd);
  g.restore();
  if (st !== 0) {
    seed(sd, 9, 103);
    g.fillStyle = 'rgba(210,204,186,0.55)';
    for (let i = 0; i < 4; i++) g.fillRect(-14 + rnd() * 28, -10 + rnd() * 20, 2 + rnd() * 2, 1.4);
  }
}

/** The blockade's supply case (js/raid/supply.js): olive steel, corner castings, two straps and a sling with its lifting ring. */
function cSupply(g, st, loot, burning, t) {
  boxShadow(g, KB.supply);
  if (st === 0) {
    box(g, -15, -12, 30, 24, 5, '#59634c', '#3a4234');
    g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(-15, -5.4, 30, 1); g.fillRect(-15, 0.4, 30, 1);   // pressed ribs
    // stencilled marking: bars instead of letters
    g.fillStyle = 'rgba(232,228,216,0.72)';
    g.fillRect(-4.6, 3, 1.6, 3); g.fillRect(-2, 3, 0.8, 3); g.fillRect(-0.4, 3, 2.4, 3); g.fillRect(2.8, 3, 0.8, 3); g.fillRect(4.2, 3, 1, 3);
    supplyStrap(g, -10.6, -12); supplyStrap(g, 7.6, -12);
  } else {
    // the lid hangs open to the north
    g.fillStyle = OUT; g.fillRect(-16, -22.5, 32, 12); g.fillStyle = '#4b543f'; g.fillRect(-15, -21.5, 30, 10);
    g.fillStyle = '#20251f'; g.fillRect(-13, -19.8, 26, 7);
    box(g, -15, -12, 30, 24, 5, '#59634c', '#3a4234');
    g.fillStyle = '#12161a'; g.fillRect(-12.4, -9.6, 24.8, 15);
    if (loot) {
      g.fillStyle = '#5a5f4a'; g.fillRect(-12.4, 1.6, 24.8, 3.8);
      g.save(); g.translate(-4.4, -5.4); g.scale(0.72, 0.72); drawGun(g, GUNS.rifle); g.restore();
      g.fillStyle = OUT; g.fillRect(-11.4, -1.6, 10.2, 5.4); g.fillRect(1.2, -1.6, 7, 5.4);
      g.fillStyle = '#c23f2e'; for (let i = 0; i < 3; i++) g.fillRect(-10.6 + i * 3.2, -0.8, 2.2, 3.8);   // hand flares
      g.fillStyle = '#d4cfc0'; g.fillRect(2, -0.8, 5.4, 3.8);
      g.fillStyle = '#2f7a70'; g.fillRect(4, -0.4, 1.4, 3); g.fillRect(3.2, 0.4, 3, 1.4);
    } else {
      // empty foam: only the cut-outs are left
      g.fillStyle = '#2b302b'; g.fillRect(-12.4, -9.6, 24.8, 15);
      g.fillStyle = '#0d1012'; g.fillRect(-10.6, -7, 20, 3); g.fillRect(-10.6, -5, 5, 3); g.fillRect(-10.6, 0, 9, 3.4); g.fillRect(1.6, 0, 6, 3.4);
    }
    supplyStrap(g, -10.6, 7); supplyStrap(g, 7.6, 7);
  }
  // corner castings
  for (let i = 0; i < 4; i++) {
    const x = i & 1 ? 11.6 : -16, y = i & 2 ? 8.6 : -13;
    g.fillStyle = OUT; g.fillRect(x, y, 4.4, 4.4);
    g.fillStyle = '#98a198'; g.fillRect(x + 0.8, y + 0.8, 2.8, 2.8);
  }
  if (st === 0) {
    // four sling legs from the corners to the lifting ring
    g.beginPath(); g.moveTo(-13.6, -10.6); g.lineTo(13.6, 6); g.moveTo(13.6, -10.6); g.lineTo(-13.6, 6);
    g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = '#b3bab0'; g.lineWidth = 1; g.stroke();
    fillCirc(g, 0, -2.3, 5.2, OUT); fillCirc(g, 0, -2.3, 4.3, '#c9cfc5'); fillCirc(g, 0, -2.3, 2.2, '#2a3028');
  }
  supplyFlare(g, burning, t);
}
function supplyStrap(g, x, y) {
  g.fillStyle = '#22271f'; g.fillRect(x, y, 3, 12 - y);
  g.fillStyle = '#b9a36b'; g.fillRect(x - 0.3, 8.2, 3.6, 2);
}
/** The hand flare on the ground beside the case, its tip at SUPPLY.flare. Spent, only a charred stick is left. */
function supplyFlare(g, burning, t) {
  g.save();
  g.translate(SUPPLY.flare[0], SUPPLY.flare[1]);
  g.fillStyle = 'rgba(0,0,0,0.34)'; g.beginPath(); g.ellipse(1, 0.4, 5.5, 4, 0, 0, TAU); g.fill();   // scorched ground
  g.rotate(2.1);
  g.fillStyle = OUT; g.fillRect(-1, -2.4, 13, 4.8);
  g.fillStyle = burning ? '#d2402f' : '#6b3a31'; g.fillRect(-0.2, -1.6, 9, 3.2);
  g.fillStyle = '#d9d3c1'; g.fillRect(8.8, -1.6, 2.4, 3.2);
  if (burning) {
    const k = 0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 7.1);
    fillCirc(g, -0.6, 0, 6.4 + 2.4 * k, 'rgba(255,77,58,0.3)');
    fillCirc(g, -0.6, 0, 3.4 + 1.2 * k, 'rgba(255,150,120,0.75)');
    fillCirc(g, -0.6, 0, 2 + 0.6 * k, '#fff1e2');
  } else { g.fillStyle = '#151313'; g.fillRect(-1, -1.8, 3.4, 3.6); }
  g.restore();
}

/**
 * Draw a lootable container centred on c.x,c.y (one tile). Kind from c.kind ('crate', 'weapon',
 * 'med', 'file', 'tool', 'safe', 'locker', 'body', 'supply' or legend chars). Closed → !c.opened;
 * opened (lid / doors open, contents visible) → c.opened; searched and empty → opened + dimmed.
 * hi=true adds a soft bone-white pulsing outline. Optional c.rot (radians) rotates the prop.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} c container
 * @param {number} t time in seconds
 * @param {boolean} [hi] highlight (nearest interactable)
 */
export function drawContainer(ctx, c, t, hi) {
  if (!ctx || !c) return;
  const x = fin(c.x, NaN), y = fin(c.y, NaN);
  if (x !== x || y !== y) return;
  t = fin(t, 0);
  ctx.save();
  try {
    const kind = kindOf(c.kind);
    const items = c.grid && Array.isArray(c.grid.items) ? c.grid.items.length : 0;
    const st = c.opened || c.searched ? 1 : 0;
    const loot = st === 1 && items > 0;
    const empty = st && c.searched && items === 0;
    const sd = strHash(c.id != null ? c.id : (fin(c.tx, 0) * 997 + fin(c.ty, 0)));
    ctx.translate(x, y);
    const rot = fin(c.rot, 0);
    if (rot) ctx.rotate(rot);
    ctx.lineCap = 'butt';
    switch (kind) {
      case 'weapon': cWeapon(ctx, st, loot, sd); break;
      case 'med': cMed(ctx, st, loot, sd); break;
      case 'file': cFile(ctx, st, loot, sd); break;
      case 'tool': cTool(ctx, st, loot, sd); break;
      case 'safe': cSafe(ctx, st, loot, sd); break;
      case 'locker': cLocker(ctx, st, loot, sd); break;
      case 'body': cBody(ctx, st, loot, sd); break;
      case 'supply': cSupply(ctx, st, loot, !!c.burning, t); break;
      default: cCrate(ctx, st, loot, sd);
    }
    const b = KB[kind === 'supply' && st ? 'supplyOpen' : kind] || KB.crate;
    if (empty) {
      ctx.fillStyle = 'rgba(8,12,12,0.38)';
      if (kind === 'body') { ctx.beginPath(); ctx.ellipse(0, 0, 18, 12, 0, 0, TAU); ctx.fill(); }
      else ctx.fillRect(b[0] - 1, b[1] - 1, b[2] + 2, b[3] + 2);
    }
    if (hi) {
      const p = 0.5 + 0.5 * Math.sin(t * 4.4);
      ctx.strokeStyle = BONE;
      ctx.globalAlpha = 0.16 + 0.14 * p; ctx.lineWidth = 4;
      ctx.beginPath(); rr(ctx, b[0] - 5, b[1] - 5, b[2] + 10, b[3] + 10, 6); ctx.stroke();
      ctx.globalAlpha = 0.5 + 0.4 * p; ctx.lineWidth = 1.4;
      ctx.beginPath(); rr(ctx, b[0] - 3.5, b[1] - 3.5, b[2] + 7, b[3] + 7, 4.5); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  } catch (e) { warn(e); } finally { ctx.restore(); }
}

/* =========================================================================================
 * Ground items
 * ======================================================================================= */

const _catCache = new Map();
function itemCat(id) {
  if (typeof id !== 'string' || !id) return 'bag';
  let c = _catCache.get(id);
  if (c) return c;
  const p = id.split('_')[0];
  if (p === 'pistol' || p === 'smg' || p === 'sg' || p === 'ar' || p === 'br' || p === 'dmr') c = 'gun';
  else if (/^a(9|556|762|12)$/.test(p) || p === 'ammo') c = 'ammo';
  else if (p === 'vest' || p === 'armor') c = 'armor';
  else if (p === 'helm' || p === 'helmet') c = 'helmet';
  else if (p === 'bp' || p === 'rig' || p === 'bag') c = 'bag';
  else if (ITEMS[id]?.type === 'med') c = 'med';
  else if (p === 'v') c = 'val';
  else if (p === 'j') c = 'junk';
  else if (p === 'key' || id.includes('card')) c = 'key';
  else c = 'bag';
  if (_catCache.size < 256) _catCache.set(id, c);
  return c;
}

/**
 * Draw a dropped item (g.it item instance) at g.x,g.y with a faint glint. The silhouette is
 * chosen from the item id prefix (guns, ammo, armour, helmet, bags, meds, valuables, junk, keys).
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number,it?:{id?:string},id?:string}} gi ground item
 * @param {number} t time in seconds
 */
export function drawGroundItem(ctx, gi, t) {
  if (!ctx || !gi) return;
  const x = fin(gi.x, NaN), y = fin(gi.y, NaN);
  if (x !== x || y !== y) return;
  t = fin(t, 0);
  ctx.save();
  try {
    const id = gi.it && typeof gi.it.id === 'string' ? gi.it.id : '';
    const sd = strHash(gi.id != null ? gi.id : id + x + ',' + y);
    const cat = itemCat(id);
    const g = ctx;
    g.translate(x, y);
    g.rotate((((sd & 1023) / 1023) - 0.5) * 2.2);
    g.lineCap = 'butt';
    switch (cat) {
      case 'gun': {
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-9, -1, 22, 4.5);
        const spec = GUNS[wclassFromId(id)] || GUNS.rifle;
        g.translate(-4, 0); drawGun(g, spec);
        break;
      }
      case 'ammo':
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-4, -2, 10, 7);
        g.fillStyle = OUT; g.fillRect(-5.6, -4, 10.2, 7.4);
        g.fillStyle = '#4f5a43'; g.fillRect(-4.8, -3.2, 8.6, 5.8);
        g.fillStyle = 'rgba(232,228,216,0.5)'; g.fillRect(-4.8, -1, 8.6, 1.2);
        g.fillStyle = '#b8945a'; g.fillRect(5.4, 1.2, 3, 1.2); g.fillRect(4.8, 3.4, 3, 1.2);
        break;
      case 'armor':
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-5, -4, 13, 12);
        g.fillStyle = OUT; g.beginPath(); rr(g, -7, -6.4, 14, 12.8, 2.6); g.fill();
        g.fillStyle = '#5d5c43'; g.beginPath(); rr(g, -6.2, -5.6, 12.4, 11.2, 2); g.fill();
        g.fillStyle = '#4a4935'; g.fillRect(-6.2, -1, 12.4, 2);
        g.fillStyle = '#545340'; g.fillRect(2, -4.6, 3, 3); g.fillRect(2, 1.6, 3, 3);
        break;
      case 'helmet':
        fillCirc(g, 2, 2.5, 6.4, 'rgba(0,0,0,0.35)');
        fillCirc(g, 0, 0, 6.6, OUT); fillCirc(g, 0, 0, 5.6, '#5c5a46');
        g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 4.2, 0, TAU); g.stroke();
        g.strokeStyle = RIM; g.beginPath(); g.arc(0, 0, 4.8, 3.4, 4.6); g.stroke();
        break;
      case 'med':
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-3, -2, 9, 7);
        medPack(g, 0, 0);
        break;
      case 'val':
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(2, 2.5, 6, 4.6, 0, 0, TAU); g.fill();
        g.fillStyle = OUT; g.beginPath(); g.ellipse(0, 0.6, 6, 4.8, 0, 0, TAU); g.fill();
        g.fillStyle = '#4a3f33'; g.beginPath(); g.ellipse(0, 0.6, 5.1, 3.9, 0, 0, TAU); g.fill();
        g.fillStyle = '#2a231c'; g.fillRect(-1, -4.4, 2, 2.6);
        g.fillStyle = '#b8a35e'; g.fillRect(-1.6, -5.2, 3.2, 1.2);
        break;
      case 'junk':
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-3, -1, 9, 6);
        g.fillStyle = OUT; g.fillRect(-5.2, -3.2, 5.4, 5.4); g.fillRect(0.4, -0.8, 5.6, 4.6);
        g.fillStyle = '#6d7471'; g.fillRect(-4.5, -2.5, 4, 4);
        g.fillStyle = '#7b5a3c'; g.fillRect(1.1, -0.1, 4.2, 3.2);
        break;
      case 'key':
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-3, -1, 9, 6);
        g.fillStyle = OUT; g.fillRect(-5, -3.4, 10, 6.8);
        g.fillStyle = '#d8d3c4'; g.fillRect(-4.3, -2.7, 8.6, 5.4);
        g.fillStyle = FLARE; g.fillRect(-4.3, -1, 8.6, 1.3);
        break;
      default:
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); rr(g, -5, -2, 14, 9, 3.5); g.fill();
        g.fillStyle = OUT; g.beginPath(); rr(g, -7.4, -4.9, 14.8, 9.8, 4.2); g.fill();
        g.fillStyle = '#4f4b3b'; g.beginPath(); rr(g, -6.6, -4.1, 13.2, 8.2, 3.6); g.fill();
        g.fillStyle = '#3c392d'; g.fillRect(-1, -4.1, 2, 8.2);
        g.strokeStyle = OUT; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -4.5, 3.2, 3.6, 5.8); g.stroke();
    }
  } catch (e) { warn(e); } finally { ctx.restore(); }
  try {
    const sd = strHash(gi.id != null ? gi.id : (gi.it && gi.it.id) || '');
    const ph = (t * 0.45 + (sd & 255) / 255) % 1;
    const k = ph < 0.18 ? Math.sin(ph / 0.18 * Math.PI) : 0;
    const base = 0.16;
    ctx.save();
    ctx.translate(x - 5, y - 5);
    ctx.globalAlpha = Math.min(1, base + k * 0.8);
    ctx.fillStyle = BONE;
    const s = 1.6 + k * 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(0.55, -0.55); ctx.lineTo(s, 0); ctx.lineTo(0.55, 0.55);
    ctx.lineTo(0, s); ctx.lineTo(-0.55, 0.55); ctx.lineTo(-s, 0); ctx.lineTo(-0.55, -0.55); ctx.closePath();
    ctx.fill();
    ctx.restore();
  } catch (e) { warn(e); }
}

/* =========================================================================================
 * Switch (wall control panel)
 * ======================================================================================= */

/**
 * Draw a wall-mounted control panel centred on s.x,s.y. Lamp: dull when s.on is false,
 * bright bone-white blinking when on. hi=true adds the same pulse outline as containers.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number,on?:boolean}} s switch
 * @param {number} t time in seconds
 * @param {boolean} [hi] highlight
 */
export function drawSwitch(ctx, s, t, hi) {
  if (!ctx || !s) return;
  const x = fin(s.x, NaN), y = fin(s.y, NaN);
  if (x !== x || y !== y) return;
  t = fin(t, 0);
  ctx.save();
  try {
    const g = ctx, on = !!s.on;
    g.translate(x, y);
    // conduit into the wall
    g.fillStyle = OUT; g.fillRect(-2.4, -16, 4.8, 10);
    g.fillStyle = '#4a5352'; g.fillRect(-1.6, -16, 3.2, 10);
    g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(-7, -4, 18, 15);
    box(g, -9, -7, 18, 15, 4, '#3b4545', '#262e2e');
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(-8, -6, 16, 1);
    // lever
    g.fillStyle = '#141919'; g.fillRect(-6.5, -4.5, 8, 5);
    g.save(); g.translate(-2.5, -2); g.rotate(on ? -0.7 : 0.7);
    g.fillStyle = OUT; g.fillRect(-1.3, -7, 2.6, 7.5); g.fillStyle = '#8f9897'; g.fillRect(-0.7, -6.4, 1.4, 6.4);
    fillCirc(g, 0, -7, 1.7, OUT); fillCirc(g, 0, -7, 1.1, on ? '#d8d2c2' : '#6f7675');
    g.restore();
    // lamp
    const lx = 4.6, ly = -2.6;
    fillCirc(g, lx, ly, 2.8, OUT);
    if (on) {
      const blink = 0.62 + 0.38 * (Math.sin(t * 7.5) > -0.1 ? 1 : 0.2);
      g.globalAlpha = 0.16 * blink; fillCirc(g, lx, ly, 9, BONE);
      g.globalAlpha = 0.3 * blink; fillCirc(g, lx, ly, 5, BONE);
      g.globalAlpha = 1; fillCirc(g, lx, ly, 2.1, mix('#9a968c', '#fffbf0', blink));
    } else {
      fillCirc(g, lx, ly, 2.1, '#3a2723');
      fillCirc(g, lx - 0.6, ly - 0.6, 0.7, 'rgba(255,255,255,0.12)');
    }
    if (hi) {
      const p = 0.5 + 0.5 * Math.sin(t * 4.4);
      g.strokeStyle = BONE; g.globalAlpha = 0.5 + 0.4 * p; g.lineWidth = 1.4;
      g.beginPath(); rr(g, -12.5, -19, 25, 30.5, 4.5); g.stroke();
      g.globalAlpha = 1;
    }
  } catch (e) { warn(e); } finally { ctx.restore(); }
}

/* =========================================================================================
 * Extraction zones
 * ======================================================================================= */

const DASH_EX = [10, 7];
const DASH_RED = [6, 8];
const NO_DASH = [];

function chevron(g, x, y, dx, dy, s) {
  // V pointing along (dx,dy)
  const px = -dy, py = dx;
  g.moveTo(x - dx * s + px * s, y - dy * s + py * s);
  g.lineTo(x, y);
  g.lineTo(x - dx * s - px * s, y - dy * s - py * s);
}

/**
 * Draw extraction-zone ground markings for the rect ex.x,ex.y,ex.w,ex.h (world px, top-left).
 * ex.open → dashed bone-white border, slow pulse, inward chevrons; ex.active (player standing in
 * it, extracting) → stronger, faster pulse and converging rings; closed → faint flare-red dashes.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number,w:number,h:number,open?:boolean,active?:boolean}} ex
 * @param {number} t time in seconds
 */
export function drawExtract(ctx, ex, t) {
  if (!ctx || !ex) return;
  const x = fin(ex.x, NaN), y = fin(ex.y, NaN), w = fin(ex.w, 0), h = fin(ex.h, 0);
  if (x !== x || y !== y || !(w > 4) || !(h > 4)) return;
  t = fin(t, 0);
  ctx.save();
  try {
    const g = ctx, open = !!ex.open, act = open && !!ex.active;
    g.lineCap = 'butt'; g.lineJoin = 'miter';
    const cl = Math.min(14, w / 3, h / 3);
    if (open) {
      const pu = 0.5 + 0.5 * Math.sin(t * (act ? 5.2 : 1.7));
      g.fillStyle = BONE;
      g.globalAlpha = act ? 0.09 + 0.08 * pu : 0.035 + 0.035 * pu;
      g.fillRect(x, y, w, h);
      // painted hatch
      g.save();
      g.beginPath(); g.rect(x + 4, y + 4, w - 8, h - 8); g.clip();
      g.globalAlpha = act ? 0.09 : 0.05; g.strokeStyle = BONE; g.lineWidth = 3; g.beginPath();
      for (let i = -h; i < w; i += 14) { g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); }
      g.stroke();
      g.restore();
      // marching dashed border
      g.strokeStyle = BONE; g.lineWidth = 2;
      g.globalAlpha = (act ? 0.72 : 0.45) + 0.25 * pu;
      g.setLineDash(DASH_EX); g.lineDashOffset = -t * (act ? 26 : 9);
      g.strokeRect(x + 2, y + 2, w - 4, h - 4);
      g.setLineDash(NO_DASH);
      // solid corner brackets
      g.globalAlpha = act ? 0.95 : 0.75; g.lineWidth = 3; g.beginPath();
      g.moveTo(x + 1.5, y + 1.5 + cl); g.lineTo(x + 1.5, y + 1.5); g.lineTo(x + 1.5 + cl, y + 1.5);
      g.moveTo(x + w - 1.5 - cl, y + 1.5); g.lineTo(x + w - 1.5, y + 1.5); g.lineTo(x + w - 1.5, y + 1.5 + cl);
      g.moveTo(x + w - 1.5, y + h - 1.5 - cl); g.lineTo(x + w - 1.5, y + h - 1.5); g.lineTo(x + w - 1.5 - cl, y + h - 1.5);
      g.moveTo(x + 1.5 + cl, y + h - 1.5); g.lineTo(x + 1.5, y + h - 1.5); g.lineTo(x + 1.5, y + h - 1.5 - cl);
      g.stroke();
      // inward chevrons on each side, sliding in
      const sl = ((t * (act ? 1.6 : 0.7)) % 1);
      g.lineWidth = 2; g.lineJoin = 'round';
      for (let i = 0; i < 2; i++) {
        const f = (sl + i * 0.5) % 1, off = 8 + f * 10;
        g.globalAlpha = (act ? 0.9 : 0.6) * Math.sin(f * Math.PI);
        g.beginPath();
        if (h > 30) { chevron(g, x + off, y + h / 2, 1, 0, 4); chevron(g, x + w - off, y + h / 2, -1, 0, 4); }
        if (w > 30) { chevron(g, x + w / 2, y + off, 0, 1, 4); chevron(g, x + w / 2, y + h - off, 0, -1, 4); }
        g.stroke();
      }
      if (act) {
        const m = Math.min(w, h) / 2;
        for (let i = 0; i < 2; i++) {
          const f = (t * 0.9 + i * 0.5) % 1, ins = f * m * 0.85;
          g.globalAlpha = 0.55 * (1 - f); g.lineWidth = 2;
          g.strokeRect(x + ins, y + ins, w - 2 * ins, h - 2 * ins);
        }
      }
    } else {
      g.strokeStyle = FLARE; g.lineWidth = 1.5;
      g.globalAlpha = 0.3 + 0.08 * Math.sin(t * 1.2);
      g.setLineDash(DASH_RED); g.lineDashOffset = 0;
      g.strokeRect(x + 2, y + 2, w - 4, h - 4);
      g.setLineDash(NO_DASH);
      g.globalAlpha = 0.42; g.lineWidth = 2; g.beginPath();
      const s = Math.min(5, cl / 2);
      for (let i = 0; i < 4; i++) {
        const cx = (i === 0 || i === 3) ? x + 7 : x + w - 7, cy = i < 2 ? y + 7 : y + h - 7;
        g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s); g.moveTo(cx + s, cy - s); g.lineTo(cx - s, cy + s);
      }
      g.stroke();
    }
  } catch (e) { warn(e); } finally { ctx.setLineDash && ctx.setLineDash(NO_DASH); ctx.restore(); }
}

/* =========================================================================================
 * Water overlay
 * ======================================================================================= */

/**
 * Animated ripples and glints over the water tiles ('~') inside the world rect [x0,x1]×[y0,y1].
 * Cheap (≈2 strokes per visible water tile, batched into 3 paths). Never throws.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 world rect
 * @param {number} t time in seconds
 * @param {{charAt:Function, w?:number, h?:number, tile?:number}} map
 */
export function drawWater(ctx, x0, y0, x1, y1, t, map) {
  if (!ctx || !map || typeof map.charAt !== 'function') return;
  const ts = fin(map.tile, TS) > 0 ? fin(map.tile, TS) : TS;
  const k = ts / TS;
  let tx0 = Math.floor(Math.min(fin(x0, 0), fin(x1, 0)) / ts), tx1 = Math.floor(Math.max(fin(x0, 0), fin(x1, 0)) / ts);
  let ty0 = Math.floor(Math.min(fin(y0, 0), fin(y1, 0)) / ts), ty1 = Math.floor(Math.max(fin(y0, 0), fin(y1, 0)) / ts);
  if (map.w > 0) { tx0 = Math.max(0, tx0); tx1 = Math.min(map.w - 1, tx1); }
  if (map.h > 0) { ty0 = Math.max(0, ty0); ty1 = Math.min(map.h - 1, ty1); }
  if (tx1 < tx0 || ty1 < ty0 || (tx1 - tx0 + 1) * (ty1 - ty0 + 1) > 20000) return;
  t = fin(t, 0);
  ctx.save();
  try {
    if (k !== 1) ctx.scale(k, k);
    ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.strokeStyle = '#a9cdc6';
    for (let b = 0; b < 3; b++) {
      ctx.globalAlpha = 0.07 + 0.07 * (0.5 + 0.5 * Math.sin(t * 1.15 + b * 2.09));
      ctx.beginPath();
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (map.charAt(tx, ty) !== '~') continue;
        const hh = hashInt(tx, ty, 9);
        if (hh % 3 !== b) continue;
        const ox = 6 + ((hh >>> 3) & 15), oy = 6 + ((hh >>> 8) & 15);
        const dr = ((t * 4 + ((hh >>> 13) & 31)) % 12) - 6;
        const px = tx * TS + ox + dr * 0.5, py = ty * TS + oy;
        ctx.moveTo(px - 4, py); ctx.quadraticCurveTo(px, py - 2, px + 4, py);
        if (hh & 0x100000) { const qx = tx * TS + 4 + ((hh >>> 21) & 15) - dr * 0.4, qy = ty * TS + 6 + ((hh >>> 25) & 15); ctx.moveTo(qx - 3, qy); ctx.quadraticCurveTo(qx, qy - 1.6, qx + 3, qy); }
      }
      ctx.stroke();
    }
    // occasional glints
    ctx.fillStyle = '#e8f2ec';
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const hh = hashInt(tx, ty, 10);
      if ((hh & 7) !== 0 || map.charAt(tx, ty) !== '~') continue;
      const ph = (t * 0.5 + ((hh >>> 4) & 255) / 255) % 1;
      if (ph > 0.12) continue;
      ctx.globalAlpha = Math.sin(ph / 0.12 * Math.PI) * 0.7;
      ctx.fillRect(tx * TS + 6 + ((hh >>> 12) & 15), ty * TS + 6 + ((hh >>> 16) & 15), 2, 1);
    }
  } catch (e) { warn(e); } finally { ctx.restore(); }
}

/** Faction palettes (read-only) for other modules that want matching colours (HUD markers etc.). */
export const FACTION_COLORS = Object.freeze({
  runner: PAL_RUNNER.cloth, stray: RAG[0], warden: PAL_WARDEN.cloth, rival: PAL_RIVAL.cloth, boss: PAL_BOSS.mask,
});
