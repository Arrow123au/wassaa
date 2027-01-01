// FOGLINE — js/render/fx.js  (owner: fx agent)
// Particles, decals, dynamic lights and screen shake. Purely visual: never touches raid state.
//
// Frame order (the caller owns the camera; every coordinate here is in world px):
//   FX.update(dt)                    once per rendered frame (dt in seconds; skip or pass 0 while paused)
//   const s = FX.getShake()          add (s.x, s.y) to the camera's screen translation (s.r = tiny roll, optional)
//   ...apply camera transform...     world → screen (any scale / DPR is fine)
//   static tiles → FX.drawGround(ctx) → props / corpses / actors → FX.drawAir(ctx) → lighting (reads FX.lights)
// Spawners (muzzle, impact, blood, ...) may be called at any time — simulation step or render step.
//
// Contract notes
// - Every public function tolerates bad input (NaN / undefined / unknown names are ignored or defaulted)
//   and never throws; draw passes are guarded so a canvas error cannot kill the game loop.
// - Fixed-size struct-of-arrays pools (600 particles, 300 decals, ...). Spawning never allocates.
//   When a pool is full the particle closest to death is recycled; the oldest decals fade out.
// - Visual randomness uses an internal xorshift PRNG (FX.seed(n) → reproducible). It never calls
//   Math.random and never consumes the raid rng, so FX / quality settings cannot change the simulation.
// - One 'lighter' composite section per frame (flashes, tracers, hot sparks). No shadowBlur / filter.
// - Sprites (puffs, flashes, decals) are painted once into a single atlas canvas on the first draw.

import { TAU, clamp, wrapAngle } from '../core/util.js';
import { calm } from './soft.js';

const PI = Math.PI;
const fin = Number.isFinite;
const dict = (o) => Object.assign(Object.create(null), o);

/* ================================================================ capacities & tuning */
const AIR_CAP = 360;        // sparks, chips, shards, drops, dust / smoke / mist puffs   (drawAir)
const GROUND_CAP = 240;     // casings, blood drops in flight, footstep dust, ripples      (drawGround)
const FLASH_CAP = 24;       // muzzle flashes + impact glints
const TRACER_CAP = 160;
const TEXT_CAP = 32;
const LIGHT_CAP = 48;
const DECAL_CAP = 300;
const DECAL_FADE = 32;      // in a full decal ring the oldest N fade out progressively

const GRAV = 560;           // px/s² for things with height (casings, blood drops)
const Z_LIFT = 0.55;        // screen-y lift per px of height (fake 3/4 view)
const WIND_X = 7, WIND_Y = -4;  // harbour breeze drifting smoke and dust (px/s)
const FLASH_LIFE = 0.048;
const TRACER_LIFE = 0.1;
const PELLET_TRACER = 0.32; // shotgun pellets fly in a bunch: dimmer tracers so they don't add up to a white bar
const TEXT_LIFE = 1.05;
const POOL_GROW = 2.8;      // seconds for a blood pool to spread to full size
const MAX_SHAKE = 10, MAX_ROT = 0.012, SHAKE_FREQ = 24, TRAUMA_DECAY = 2.5; // trauma 1 → 0 in 0.4 s
const KICK_PX = 6, KICK_MAX = 6, KICK_DECAY = 16;
const SR = 2;               // sprite pixels per world pixel in the atlas

// particle types
const P_STREAK = 1, P_PUFF = 2, P_CASING = 3, P_DROP = 4, P_GPUFF = 5, P_RIPPLE = 6;

// streak classes (short motion-blurred lines)
const S_HOT = 0, S_CONC = 1, S_BRICK = 2, S_WOOD = 3, S_GLASS = 4, S_WATER = 5, S_DIRT = 6, S_BLOOD = 7, S_COUNT = 8;
const S_COL = ['#fff3d2', '#c3c8be', '#b57a66', '#b99466', '#e2f1ec', '#cfe6e0', '#8f8570', '#7c1f19'];
const S_W = [1.2, 1.3, 1.3, 1.2, 1.1, 1.2, 1.4, 1.6];
const S_LEN = [0.024, 0.016, 0.016, 0.018, 0.02, 0.022, 0.016, 0.02]; // seconds of motion blur
const HOT_COL = ['#fff6dc', '#ffc66c', '#ff7d3a'];   // hot sparks cool from white-gold to flare orange
const HOT_W = [1.3, 1.15, 1.0];
const HOT_GW = [3.6, 3.0, 2.2];
const HOT_A = [1, 0.9, 0.7];
const BUCKET_A = [0.95, 0.62, 0.32];

// puff tints
const T_CONC = 0, T_BRICK = 1, T_DIRT = 2, T_SMOKE = 3, T_MIST = 4, T_WATER = 5, T_WOOD = 6, T_GLASS = 7, T_STEP = 8, T_FLARE = 9, T_DARK = 10, T_GAS = 11, T_COUNT = 12;
const T_COL = ['#bfc3b8', '#a97f6d', '#8f8571', '#8d9793', '#7a1e18', '#d6eae4', '#9a8366', '#d3e6e1', '#969e92', '#c4614f', '#3d4240', '#b2b65e'];
const PUFF_VARS = 3;

// weapon classes (muzzle look)
const W_PISTOL = 0, W_SMG = 1, W_SHOTGUN = 2, W_RIFLE = 3, W_DMR = 4, W_SNIPER = 5, W_LMG = 6, W_LAST = 6;
const MUZ = [
  /* pistol  */ { len: 13, wid: 9, halo: 20, light: 150, smoke: 1, smokeSize: 0.8 },
  /* smg     */ { len: 15, wid: 9, halo: 22, light: 160, smoke: 1, smokeSize: 0.85 },
  /* shotgun */ { len: 20, wid: 21, halo: 34, light: 215, smoke: 3, smokeSize: 1.25 },
  /* rifle   */ { len: 28, wid: 10, halo: 28, light: 190, smoke: 2, smokeSize: 1.0 },
  /* dmr     */ { len: 32, wid: 11, halo: 32, light: 205, smoke: 2, smokeSize: 1.1 },
  /* sniper  */ { len: 40, wid: 14, halo: 38, light: 240, smoke: 3, smokeSize: 1.3 },
  /* lmg     */ { len: 26, wid: 13, halo: 30, light: 200, smoke: 2, smokeSize: 1.1 },
];
// flash styles beyond weapon classes: glint, ricochet star, fireball (hot / white), ring of an explosion
const FS_IMPACT = 7, FS_PING = 8, FS_BALL = 9, FS_BALLW = 10, FS_RING = 11;
const LIGHT_MUZZLE = '#ffd08c', LIGHT_SPARK = '#ffb064', LIGHT_PING = '#ffe4b4', LIGHT_FLARE = '#ff4d3a', LIGHT_DAWN = '#ffad6b';

// surfaces
const SF_CONCRETE = 0, SF_BRICK = 1, SF_METAL = 2, SF_WOOD = 3, SF_GLASS = 4, SF_WATER = 5, SF_DIRT = 6,
  SF_FLESH = 7, SF_ARMOR = 8, SF_HELMET = 9, SF_GRASS = 10, SF_COUNT = 11;
const SURF_CODE = dict({
  concrete: 0, wall: 0, stone: 0, asphalt: 0, pavement: 0, indoor: 0, floor: 0, tile: 0, plaster: 0,
  brick: 1, metal: 2, steel: 2, iron: 2, container: 2, fence: 2, vehicle: 2, car: 2, door: 2,
  wood: 3, crate: 3, tree: 3, glass: 4, window: 4, water: 5,
  dirt: 6, gravel: 6, sand: 6, sandbag: 6, mud: 6, ground: 6,
  flesh: 7, body: 7, blood: 7, armor: 8, vest: 8, plate: 8, helmet: 9, grass: 10,
});
const CHAR_SURF = dict({
  '#': 'concrete', '%': 'brick', H: 'metal', w: 'glass', f: 'metal', '~': 'water', T: 'wood', v: 'metal', c: 'wood',
  D: 'metal', K: 'wood', W: 'metal', M: 'metal', F: 'metal', X: 'metal', S: 'metal', L: 'metal',
  '"': 'grass', ',': 'asphalt', '.': 'concrete', ':': 'gravel', _: 'indoor', '=': 'metal', '+': 'indoor', B: 'concrete', P: 'concrete',
});

// decals
const DK_BLOOD = 0, DK_DRIP = 1, DK_POOL = 2, DK_HOLE_C = 3, DK_HOLE_M = 4, DK_HOLE_W = 5, DK_SCUFF = 6,
  DK_SCORCH = 7, DK_CRACK = 8, DK_COUNT = 9;
const DK_NAMES = ['blood', 'drip', 'pool', 'hole', 'hole_metal', 'hole_wood', 'scuff', 'scorch', 'crack'];
const DK_VARS = [3, 3, 2, 4, 4, 4, 2, 2, 3];
// small, roughly round decals: drawn axis-aligned (no per-decal setTransform; variants carry the rotation)
// and de-duplicated when they land on top of a recent one of the same kind
const DK_TINY = new Uint8Array([0, 1, 0, 1, 1, 1, 0, 0, 1]);
const DK_SIZE = [7, 2, 18, 3.4, 3.4, 3.4, 7, 26, 6];   // default half-extent (world px)
const DK_ALIAS = dict({
  blood: 0, splat: 0, spray: 0, blood_splat: 0, drip: 1, drop: 1, droplet: 1, pool: 2, blood_pool: 2, bloodpool: 2,
  hole: 3, bullet: 3, bullethole: 3, bullet_hole: 3, hole_concrete: 3, hole_brick: 3, hole_wall: 3,
  hole_metal: 4, hole_steel: 4, hole_wood: 5, scuff: 6, scrape: 6, mark: 6, scorch: 7, burn: 7, blast: 7,
  crack: 8, glass: 8, hole_glass: 8,
});

// quality presets (profile.settings.quality)
const QUALITY = dict({
  low: { name: 'low', mul: 0.45, smoke: false, stepDust: false, halo: false, casingLife: 3, decals: 140 },
  med: { name: 'med', mul: 0.75, smoke: true, stepDust: true, halo: true, casingLife: 4, decals: 220 },
  high: { name: 'high', mul: 1, smoke: true, stepDust: true, halo: true, casingLife: 5, decals: 300 },
});
let Q = QUALITY.high;

/* ================================================================ PRNG (visual only) */
let rs = 0x2f6b1d35;
function rnd() { let s = rs; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; rs = s; return (s >>> 0) / 4294967296; }
function rr(a, b) { return a + (b - a) * rnd(); }
/** Quality- and intensity-scaled particle count with stochastic rounding. */
function cnt(base, m) { const v = base * Q.mul * m; const n = v | 0; return n + (rnd() < v - n ? 1 : 0); }

/* ================================================================ particle pools (SoA) */
function makePool(cap) {
  const F = () => new Float32Array(cap);
  return {
    cap, n: 0, rr: 0,
    x: F(), y: F(), z: F(), vx: F(), vy: F(), vz: F(), life: F(), max: F(), size: F(), grow: F(),
    rot: F(), vrot: F(), a0: F(), drag: F(),
    type: new Uint8Array(cap), sub: new Uint8Array(cap), vari: new Uint8Array(cap),
  };
}
const air = makePool(AIR_CAP);
const ground = makePool(GROUND_CAP);

/** Slot for a new particle; when full, recycles the sampled particle with the least life left. */
function palloc(p) {
  if (p.n < p.cap) return p.n++;
  let best = 0, bl = Infinity;
  for (let k = 0; k < 6; k++) {
    p.rr += 67; if (p.rr >= p.cap) p.rr -= p.cap;
    const l = p.life[p.rr];
    if (l < bl) { bl = l; best = p.rr; }
  }
  return best;
}
function pkill(p, i) {
  const j = --p.n;
  if (i === j) return;
  p.x[i] = p.x[j]; p.y[i] = p.y[j]; p.z[i] = p.z[j]; p.vx[i] = p.vx[j]; p.vy[i] = p.vy[j]; p.vz[i] = p.vz[j];
  p.life[i] = p.life[j]; p.max[i] = p.max[j]; p.size[i] = p.size[j]; p.grow[i] = p.grow[j];
  p.rot[i] = p.rot[j]; p.vrot[i] = p.vrot[j]; p.a0[i] = p.a0[j]; p.drag[i] = p.drag[j];
  p.type[i] = p.type[j]; p.sub[i] = p.sub[j]; p.vari[i] = p.vari[j];
}
// Spawning is done in bursts: one helper call per effect writes n particles straight into the typed
// arrays, so no per-particle helper call boxes its float arguments.

/** Reset the non-kinematic fields of slot i (integer arguments only). */
function pinit(p, i, type, sub) {
  p.type[i] = type; p.sub[i] = sub; p.vari[i] = (rnd() * PUFF_VARS) | 0;
  p.z[i] = 0; p.vz[i] = 0; p.size[i] = 1; p.grow[i] = 0; p.rot[i] = 0; p.vrot[i] = 0; p.a0[i] = 1;
}

/** n motion-blurred streaks of class cls from (x,y) along dir ± spread; speed v0..v1, life l0..l1 s. */
function sparks(n, cls, x, y, dir, spread, v0, v1, l0, l1, drag) {
  const p = air;
  for (let k = 0; k < n; k++) {
    const i = palloc(p);
    pinit(p, i, P_STREAK, cls);
    const a = dir + (rnd() * 2 - 1) * spread, sp = v0 + (v1 - v0) * rnd(), life = l0 + (l1 - l0) * rnd();
    p.x[i] = x; p.y[i] = y; p.vx[i] = Math.cos(a) * sp; p.vy[i] = Math.sin(a) * sp;
    p.life[i] = life; p.max[i] = life; p.drag[i] = drag;
  }
}

/**
 * n soft puffs of `tint` into pool p (P_PUFF in the air, P_GPUFF on the ground): position (x,y) ± jit,
 * velocity along dir ± spread at v0..v1 px/s, radius s0..s1 growing at g0..g1 px/s (decelerating),
 * life l0..l1 s, peak alpha a0..a1.
 */
function puffs(p, type, n, tint, x, y, jit, dir, spread, v0, v1, s0, s1, g0, g1, l0, l1, a0, a1, drag) {
  // density LOD: in a crowded pool (sustained fire) keep fewer, slightly larger puffs — they overlap anyway
  const keep = Math.min(1, Math.max(0.35, 1.45 - (p.n / p.cap) * 1.6));
  const big = 1.4 - keep * 0.4;
  if (keep < 1) n = (n * keep + rnd()) | 0;
  for (let k = 0; k < n; k++) {
    const i = palloc(p);
    pinit(p, i, type, tint);
    const a = dir + (rnd() * 2 - 1) * spread, sp = v0 + (v1 - v0) * rnd(), life = l0 + (l1 - l0) * rnd();
    p.x[i] = x + (rnd() * 2 - 1) * jit; p.y[i] = y + (rnd() * 2 - 1) * jit;
    p.vx[i] = Math.cos(a) * sp; p.vy[i] = Math.sin(a) * sp;
    p.size[i] = (s0 + (s1 - s0) * rnd()) * big; p.grow[i] = g0 + (g1 - g0) * rnd();
    p.life[i] = life; p.max[i] = life; p.a0[i] = a0 + (a1 - a0) * rnd(); p.drag[i] = drag;
  }
}

/** Expanding water ring on the ground. */
function ripple(x, y, r0, grow, life, alpha) {
  const p = ground, i = palloc(p);
  pinit(p, i, P_RIPPLE, 0);
  p.x[i] = x; p.y[i] = y; p.vx[i] = 0; p.vy[i] = 0;
  p.size[i] = r0; p.grow[i] = grow; p.life[i] = life; p.max[i] = life; p.a0[i] = alpha; p.drag[i] = 0;
}

/** n drops (sub 0 = blood → drip decal on landing, 1 = water → tiny ripple) thrown along dir ± spread
 *  at v0..v1 px/s from height z0..z1 with upward speed vz0..vz1. */
function drops(n, sub, x, y, dir, spread, v0, v1, z0, z1, vz0, vz1) {
  const p = ground;
  for (let k = 0; k < n; k++) {
    const i = palloc(p);
    pinit(p, i, P_DROP, sub);
    const a = dir + (rnd() * 2 - 1) * spread, sp = v0 + (v1 - v0) * rnd();
    p.x[i] = x; p.y[i] = y; p.vx[i] = Math.cos(a) * sp; p.vy[i] = Math.sin(a) * sp;
    p.z[i] = z0 + (z1 - z0) * rnd(); p.vz[i] = vz0 + (vz1 - vz0) * rnd();
    p.life[i] = 1.6; p.max[i] = 1.6; p.drag[i] = 1.2;
  }
}

/* ================================================================ flashes (muzzle cones, impact glints) */
const fX = new Float32Array(FLASH_CAP), fY = new Float32Array(FLASH_CAP), fC = new Float32Array(FLASH_CAP),
  fS = new Float32Array(FLASH_CAP), fLife = new Float32Array(FLASH_CAP), fMax = new Float32Array(FLASH_CAP),
  fKx = new Float32Array(FLASH_CAP), fKy = new Float32Array(FLASH_CAP), fHalo = new Float32Array(FLASH_CAP);
const fStyle = new Uint8Array(FLASH_CAP), fVar = new Uint8Array(FLASH_CAP);
let fN = 0;
function addFlash(x, y, c, s, style, kx, ky, life, halo) {
  let i;
  if (fN < FLASH_CAP) i = fN++;
  else { i = 0; for (let k = 1; k < FLASH_CAP; k++) if (fLife[k] < fLife[i]) i = k; }
  fX[i] = x; fY[i] = y; fC[i] = c; fS[i] = s; fStyle[i] = style; fVar[i] = rnd() < 0.5 ? 0 : 1;
  fKx[i] = kx; fKy[i] = ky; fLife[i] = life; fMax[i] = life; fHalo[i] = halo;
}
function fkill(i) {
  const j = --fN; if (i === j) return;
  fX[i] = fX[j]; fY[i] = fY[j]; fC[i] = fC[j]; fS[i] = fS[j]; fLife[i] = fLife[j]; fMax[i] = fMax[j];
  fKx[i] = fKx[j]; fKy[i] = fKy[j]; fHalo[i] = fHalo[j]; fStyle[i] = fStyle[j]; fVar[i] = fVar[j];
}

/* ================================================================ tracers */
const tX0 = new Float32Array(TRACER_CAP), tY0 = new Float32Array(TRACER_CAP), tX1 = new Float32Array(TRACER_CAP),
  tY1 = new Float32Array(TRACER_CAP), tLife = new Float32Array(TRACER_CAP), tMax = new Float32Array(TRACER_CAP),
  tLen = new Float32Array(TRACER_CAP), tInt = new Float32Array(TRACER_CAP);
const tCol = new Array(TRACER_CAP).fill('#ffe9b0');
const tDone = new Uint8Array(TRACER_CAP);
let tN = 0;
function tkill(i) {
  const j = --tN; if (i === j) return;
  tX0[i] = tX0[j]; tY0[i] = tY0[j]; tX1[i] = tX1[j]; tY1[i] = tY1[j]; tLife[i] = tLife[j]; tMax[i] = tMax[j];
  tLen[i] = tLen[j]; tInt[i] = tInt[j]; tCol[i] = tCol[j];
}

/* ================================================================ floating text */
const xX = new Float32Array(TEXT_CAP), xY = new Float32Array(TEXT_CAP), xLife = new Float32Array(TEXT_CAP),
  xMax = new Float32Array(TEXT_CAP);
const xSize = new Uint8Array(TEXT_CAP);
const xStr = new Array(TEXT_CAP).fill(''), xCol = new Array(TEXT_CAP).fill('#e8e4d8');
let xN = 0;
function xkill(i) {
  const j = --xN; if (i === j) { xStr[j] = ''; return; }
  xX[i] = xX[j]; xY[i] = xY[j]; xLife[i] = xLife[j]; xMax[i] = xMax[j]; xSize[i] = xSize[j]; xStr[i] = xStr[j]; xCol[i] = xCol[j];
  xStr[j] = '';
}
const FONT_FAMILY = '"Big Shoulders Display", "Zen Kaku Gothic New", system-ui, sans-serif';
const fontCache = [];
function fontFor(px) { return fontCache[px] || (fontCache[px] = '700 ' + px + 'px ' + FONT_FAMILY); }

/* ================================================================ lights */
/** Active dynamic lights for the lighting pass: [{ x, y, r, i, color }]. Same array object forever. */
const lights = [];
const LP = [];
for (let k = 0; k < LIGHT_CAP; k++) LP.push({ x: 0, y: 0, r: 0, i: 0, color: LIGHT_MUZZLE, life: 0, max: 1, i0: 0, on: false });
function addLight(x, y, r, inten, color, life) {
  let L = null, worst = null;
  for (let k = 0; k < LIGHT_CAP; k++) {
    const o = LP[k];
    if (!o.on) { L = o; break; }
    if (!worst || o.life < worst.life) worst = o;
  }
  const fresh = !!L;
  if (!L) L = worst;
  L.x = x; L.y = y; L.r = r; L.i0 = inten; L.i = inten; L.color = color; L.life = life; L.max = life; L.on = true;
  if (fresh) lights.push(L); // visible immediately, whatever the call order in the frame
  return L;
}

/* ================================================================ decals (ring buffer) */
const dX = new Float32Array(DECAL_CAP), dY = new Float32Array(DECAL_CAP), dCos = new Float32Array(DECAL_CAP),
  dSin = new Float32Array(DECAL_CAP), dSize = new Float32Array(DECAL_CAP), dAge = new Float32Array(DECAL_CAP),
  dAlpha = new Float32Array(DECAL_CAP);
const dKind = new Uint8Array(DECAL_CAP), dVar = new Uint8Array(DECAL_CAP);
let dHead = 0, dCount = 0, dCap = DECAL_CAP;
const dSeq = new Float64Array(DECAL_CAP); // insertion order (monotonic)
const dBake = new Uint8Array(DECAL_CAP);  // 1 = rasterised into the chunk cache (not drawn individually)
let seqNext = 0;
function addDecal(kind, x, y, ang, size, alpha) {
  if (DK_TINY[kind] === 1 || kind === DK_SCUFF) {
    // sustained fire piles holes onto the same spot: refresh a recent overlapping decal instead
    const r = Math.max(1.2, size * 0.7);
    let j = dHead;
    for (let k = Math.min(dCount, 24); k > 0; k--) {
      j = j === 0 ? DECAL_CAP - 1 : j - 1;
      if (dKind[j] === kind && Math.abs(dX[j] - x) < r && Math.abs(dY[j] - y) < r && dSize[j] >= size * 0.8) {
        if (dAlpha[j] < alpha) dAlpha[j] = alpha;
        return;
      }
    }
  }
  const i = dHead;
  dHead = dHead + 1 >= DECAL_CAP ? 0 : dHead + 1;
  if (dCount < dCap) dCount++;
  dSeq[i] = seqNext++; dBake[i] = 0;
  dX[i] = x; dY[i] = y; dCos[i] = Math.cos(ang); dSin[i] = Math.sin(ang); dSize[i] = size; dAge[i] = 0;
  dAlpha[i] = alpha; dKind[i] = kind; dVar[i] = (rnd() * DK_VARS[kind]) | 0;
}

/* ================================================================ shake state */
let trauma = 0, shakeT = 0, kickX = 0, kickY = 0;
const SHK = { x: 0, y: 0, r: 0 };
const NOISE = new Float32Array(256);
(() => { let s = 0x1b873593; for (let i = 0; i < 256; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; NOISE[i] = ((s >>> 0) / 4294967296) * 2 - 1; } })();
function noise1(t) {
  const fl = Math.floor(t), f = t - fl, i = fl & 255;
  const a = NOISE[i], b = NOISE[(i + 1) & 255];
  return a + (b - a) * (f * f * (3 - 2 * f));
}

/* ================================================================ misc state */
let collider = null;     // optional (x, y) => true if solid (casings bounce off walls)
let frameImpacts = 0;    // impacts spawned since the last update (auto LOD for shotgun clusters)
let warned = false;
function warn(e) { if (!warned) { warned = true; try { console.error('[fx] draw error (further errors muted)', e); } catch (_) { /* no console */ } } }

function wcode(w) {
  switch (w) {
    case 'smg': return W_SMG;
    case 'shotgun': case 'sg': return W_SHOTGUN;
    case 'rifle': case 'ar': case 'br': return W_RIFLE;
    case 'dmr': return W_DMR;
    case 'sniper': case 'sr': return W_SNIPER;
    case 'lmg': return W_LMG;
    default: return W_PISTOL;
  }
}
function surfCode(s) {
  if (typeof s === 'string') {
    let v = SURF_CODE[s];
    if (v === undefined && s.length === 1) { const n = CHAR_SURF[s]; if (n) v = SURF_CODE[n]; }
    return v === undefined ? SF_CONCRETE : v;
  }
  if (typeof s === 'number' && s >= 0 && s < SF_COUNT) return s | 0;
  return SF_CONCRETE;
}

/* ================================================================ spawners */

const FLARE_R = 230, FLARE_I = 1.9;
let flareL = null, flareT = 0, flareG = 1;
/**
 * The burning hand flare: call it every frame. It keeps one flickering light alive (which goes out by itself after the
 * last call) under a slow column of smoke with a few sparks.
 */
function flare(x, y, dt, power, seen) {
  if (!fin(x) || !fin(y) || !(dt > 0)) return;
  const k = fin(power) ? clamp(power, 0, 1) : 1;
  flareT += dt;
  // The renderer dims lights behind walls and fog to a third. A brighter one there still shows from afar, and a weaker
  // one in plain sight does not wash out the crate beside it. The change takes a moment, like the eye does.
  flareG += ((seen ? 0.75 : 1.3) - flareG) * Math.min(1, dt * 5);
  // the pool may have handed the record to a muzzle flash in the meantime
  if (!flareL || !flareL.on || flareL.color !== LIGHT_FLARE) flareL = addLight(x, y, FLARE_R, FLARE_I, LIGHT_FLARE, 0.3);
  flareL.x = x; flareL.y = y; flareL.life = flareL.max = 0.3;
  flareL.r = FLARE_R * (0.55 + 0.45 * k * flareG) * (1 + 0.035 * noise1(flareT * 9));
  flareL.i = flareL.i0 = FLARE_I * k * flareG * (0.88 + 0.12 * noise1(flareT * 13 + 51.7));
  flareBits(x, y, dt, k);
}
/** Red smoke and sparks of a burning flare (no light). */
function flareBits(x, y, dt, k) {
  if (Q.smoke && rnd() < Math.min(1, dt * 9 * k)) {
    puffs(air, P_PUFF, 1, T_FLARE, x, y - 4, 2, -PI * 0.42, 0.3, 16, 34, 3, 5, 15, 24, 1.5, 2.6, 0.24, 0.38, 0.9);
  }
  if (rnd() < Math.min(1, dt * 9 * k)) sparks(1, S_HOT, x, y, -PI * 0.5, 1.3, 28, 92, 0.08, 0.2, 4);
}

/* ================================================================ things that go off */
let mapRef = null;       // the map of the raid (FX.world): walls stop soot and splinters, low cover does not
/** Is the way from (x0, y0) to (x1, y1) free of walls? */
const reaches = (x0, y0, x1, y1) => mapRef === null || mapRef.raySight(x0, y0, x1, y1);
/** Burnt mark of radius r, smaller when a wall is near: it must not lie on top of the wall. */
function soot(x, y, r, alpha) {
  let free = r;
  for (let k = 0; k < 12 && mapRef !== null; k++) {
    const c = Math.cos(k * TAU / 12), s = Math.sin(k * TAU / 12);
    while (free > 10 && !reaches(x, y, x + c * free, y + s * free)) free -= 6;
  }
  r = Math.max(10, Math.min(r, free * 1.12 + 4));
  addDecal(DK_SCORCH, x, y, rnd() * TAU, r, alpha);
}
/** Lumps of ground, splinters of the casing: they fly, bounce and lie there for a while. kind 3 stone, 4 metal still hot. */
function debris(n, kind, x, y, v0, v1, z1) {
  for (let k = 0; k < n; k++) {
    const p = ground, i = palloc(p), a = rnd() * TAU, v = rr(v0, v1), life = Q.casingLife * rr(0.7, 1);
    pinit(p, i, P_CASING, kind);
    p.x[i] = x + Math.cos(a) * 6; p.y[i] = y + Math.sin(a) * 6; p.vx[i] = Math.cos(a) * v; p.vy[i] = Math.sin(a) * v;
    p.z[i] = 4; p.vz[i] = rr(70, z1); p.rot[i] = rnd() * TAU; p.vrot[i] = rr(-24, 24);
    p.life[i] = life; p.max[i] = life; p.drag[i] = 0;
  }
}

/**
 * Something thrown goes off (event 'boom'): kind frag | flash | fire | smoke | gas | flare, or 'dawn' for the light of 暁の羅針; r its reach in px, near 0..1 how
 * close the player is (shake). surface as in impact(): water splashes instead of throwing dirt and keeps no mark.
 */
function boom(kind, x, y, r, near, surface) {
  if (!fin(x) || !fin(y)) return;
  const R = fin(r) && r > 0 ? clamp(r, 24, 320) : 120, nr = (fin(near) ? clamp(near, 0, 1) : 0) * (calm() ? 0.4 : 1), wet = surface === 'water';
  const mark = !wet && FX.autoDecals !== false, still = calm();
  if (wet) { splash(x, y, 1.6); ripple(x, y, 6, 90, 1.1, 0.5); }
  switch (kind) {
    case 'frag': {
      addFlash(x, y, 1, 0, FS_BALL, R * 0.5, 0, 0.24, R * 0.8);
      addFlash(x, y, 1, 0, FS_RING, R * 0.98, 0, 0.3, 0);
      addLight(x, y, R * 2.3, still ? 0.7 : 1, LIGHT_MUZZLE, 0.32);
      shake(0.16 + 0.84 * nr);
      sparks(cnt(30, 1), S_HOT, x, y, 0, PI, 260, 820, 0.12, 0.36, 3.4);
      sparks(cnt(18, 1), wet ? S_WATER : S_CONC, x, y, 0, PI, 120, 430, 0.28, 0.6, 3);
      if (!wet) { debris(cnt(12, 1), 3, x, y, 60, 210, 210); debris(cnt(7, 1), 4, x, y, 90, 260, 170); }
      const dust = wet ? T_WATER : surface === 'grass' || surface === 'gravel' || surface === 'dirt' ? T_DIRT : T_CONC;
      // the dust rolls outwards in a ring, the smoke stays over the crater and drifts off
      puffs(air, P_PUFF, cnt(20, 1), dust, x, y, 10, 0, PI, R * 0.9, R * 2.1, 12, 18, 62, 104, 0.9, 1.9, 0.26, 0.4, 4);
      puffs(air, P_PUFF, cnt(8, 1), dust, x, y, 8, 0, PI, 30, 90, 14, 20, 50, 80, 1.2, 2.2, 0.26, 0.36, 2);
      puffs(air, P_PUFF, cnt(10, 1), T_DARK, x, y - 6, 12, -PI * 0.45, 1.5, 12, 58, 10, 18, 44, 72, 1.6, 3.2, 0.3, 0.46, 1.3);
      if (mark) {
        soot(x, y, R * 0.42, 0.95);
        for (let k = 0; k < 7; k++) {
          const a = rnd() * TAU, d = R * rr(0.3, 0.8), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
          if (reaches(x, y, px, py)) addDecal(k & 1 ? DK_SCUFF : DK_HOLE_C, px, py, a, k & 1 ? 7 : 3, 0.8);
        }
      }
      break;
    }
    case 'flash':
      addFlash(x, y, 1, 0, FS_BALLW, R * (still ? 0.3 : 0.52), 0, still ? 0.4 : 0.2, R * 0.7);
      if (!still) addFlash(x, y, 1, 0, FS_RING, R * 0.8, 0, 0.24, 0);
      addLight(x, y, R * 2.4, still ? 0.6 : 1, '#f2f1ea', still ? 0.5 : 0.28);
      shake(0.1 + 0.4 * nr);
      sparks(cnt(18, 1), S_HOT, x, y, 0, PI, 200, 520, 0.1, 0.24, 4);
      puffs(air, P_PUFF, cnt(6, 1), T_SMOKE, x, y, 5, -PI * 0.45, 1.8, 14, 60, 5, 9, 26, 40, 0.9, 1.7, 0.2, 0.3, 2);
      if (mark) addDecal(DK_SCORCH, x, y, rnd() * TAU, 13, 0.8);
      break;
    case 'dawn':     // 暁の羅針 (raid/charm.js): a morning that opens and fades. Nothing burns, so nothing stays on the ground
      addFlash(x, y, 1, 0, FS_BALLW, R * (still ? 0.28 : 0.46), 0, still ? 0.5 : 0.32, R * 0.7);
      if (!still) { addFlash(x, y, 1, 0, FS_RING, R * 0.95, 0, 0.5, 0); addFlash(x, y, 1, 0, FS_RING, R * 0.5, 0, 0.34, 0); }
      addLight(x, y, R * 2.2, still ? 0.6 : 1, '#ffd9a0', 0.5);
      addLight(x, y, R * 1.1, 0.5, '#ffc27a', 2.5);
      sparks(cnt(22, 1), S_HOT, x, y, 0, PI, 60, 260, 0.4, 0.9, 2);
      break;
    case 'fire':
      addFlash(x, y, 1, 0, FS_BALL, R * 0.6, 0, 0.3, R * 0.8);
      addLight(x, y, R * 2.2, 0.9, LIGHT_SPARK, 0.4);
      shake(0.08 + 0.22 * nr);
      sparks(cnt(26, 1), S_HOT, x, y, 0, PI, 90, 380, 0.25, 0.6, 3);
      puffs(air, P_PUFF, cnt(5, 1), T_DARK, x, y - 6, 12, -PI * 0.45, 0.9, 14, 46, 8, 13, 30, 46, 1.2, 2.2, 0.26, 0.38, 1.2);
      if (mark) {
        soot(x, y, R * 0.5, 0.85);
        for (let k = 0; k < 9; k++) { const a = k * 0.698 + rnd() * 0.5, d = R * rr(0.5, 0.8), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (reaches(x, y, px, py)) soot(px, py, R * rr(0.24, 0.34), 0.7); }
      }
      break;
    case 'smoke': case 'gas': {
      const tint = kind === 'gas' ? T_GAS : T_SMOKE;
      sparks(cnt(6, 1), S_HOT, x, y, 0, PI, 60, 200, 0.08, 0.2, 5);
      puffs(air, P_PUFF, cnt(9, 1), tint, x, y, 4, 0, PI, 60, 170, 6, 10, 38, 60, 0.7, 1.3, 0.3, 0.45, 2.6);
      if (mark) addDecal(DK_SCORCH, x, y, rnd() * TAU, 9, 0.6);
      break;
    }
    case 'flare':
      addFlash(x, y, 1, 0, FS_PING, 1.5, 1, 0.14, 26);
      sparks(cnt(14, 1), S_HOT, x, y, -PI * 0.5, 1.8, 60, 240, 0.14, 0.34, 3.4);
      if (mark) addDecal(DK_SCORCH, x, y, rnd() * TAU, 11, 0.7);
      break;
    default: break;
  }
}

/** A thrown thing hits the ground: a little dust, or a splash. */
function bounce(x, y, surface) {
  if (!fin(x) || !fin(y)) return;
  if (surface === 'water') { splash(x, y, 0.6); return; }
  puffs(ground, P_GPUFF, cnt(3, 1), surface === 'gravel' || surface === 'grass' ? T_DIRT : T_STEP, x, y, 3, 0, PI, 14, 40, 2, 3, 12, 18, 0.3, 0.5, 0.16, 0.24, 4);
  if (surface === 'metal' || surface === 'concrete' || surface === 'asphalt') sparks(cnt(2, 1), S_HOT, x, y, 0, PI, 60, 150, 0.06, 0.12, 6);
}

/** One crack of a decoy. */
function pop(x, y) {
  if (!fin(x) || !fin(y)) return;
  if (!calm()) { addFlash(x, y, 1, 0, FS_PING, rr(0.8, 1.2), 1, 0.06, 18); addLight(x, y, 90, 0.5, LIGHT_PING, 0.06); }
  sparks(cnt(5, 1), S_HOT, x, y, 0, PI, 70, 240, 0.08, 0.18, 5);
  puffs(air, P_PUFF, 1, T_SMOKE, x, y, 2, -PI * 0.45, 0.5, 10, 26, 2, 4, 12, 18, 0.5, 0.8, 0.18, 0.26, 2);
}

/** Somebody stands in a fire (or in gas): sparks and a wisp off him. */
function burn(x, y, kind) {
  if (!fin(x) || !fin(y)) return;
  if (kind === 'gas') { puffs(air, P_PUFF, 1, T_GAS, x, y - 4, 4, -PI * 0.45, 0.8, 10, 26, 3, 5, 14, 20, 0.5, 0.9, 0.22, 0.3, 1.6); return; }
  sparks(cnt(5, 1), S_HOT, x, y, -PI * 0.45, 1.4, 40, 150, 0.2, 0.5, 2.2);
  puffs(air, P_PUFF, 1, T_DARK, x, y - 6, 4, -PI * 0.45, 0.5, 16, 34, 3, 5, 14, 22, 0.7, 1.2, 0.24, 0.34, 1.2);
}

/** Work at a lock: scraping sparks with every blow, a small burst when it gives. way: key | pick | force. */
function pry(x, y, phase, way) {
  if (!fin(x) || !fin(y) || way === 'key' || (phase !== 'tick' && phase !== 'done')) return;
  const n = phase === 'done' ? 12 : way === 'force' ? 6 : 3;
  sparks(cnt(n, 1), S_HOT, x, y + 4, PI * 0.5, 1.2, 60, phase === 'done' ? 260 : 170, 0.08, 0.22, 4.5);
  if (way === 'force') puffs(ground, P_GPUFF, 1, T_STEP, x, y + 8, 4, PI * 0.5, 0.8, 10, 26, 2, 3, 10, 14, 0.3, 0.5, 0.14, 0.2, 4);
}

/** The spade: earth flies to one side, and when the chest is up a good cloud of it. */
function dig(x, y, done) {
  if (!fin(x) || !fin(y)) return;
  puffs(ground, P_GPUFF, cnt(done ? 9 : 4, 1), T_DIRT, x, y, done ? 12 : 6, -PI * 0.5, done ? PI : 1.1, 26, done ? 90 : 70, 2.4, 4, 14, 26, 0.4, 0.8, 0.3, 0.5, 4);
}

// Drops of the bleeding: who bled where last, by actor id.
const TR_X = new Float32Array(256), TR_Y = new Float32Array(256), TR_D = new Float32Array(256);
const TR_GAP = [0, 34, 21, 11];
/** How badly somebody bleeds: 0 not, 1 a little, 2 from several wounds, 3 heavily. */
function bleedLevel(a) {
  if (!(a.bleed > 0)) return 0;
  const h = a.body && a.body.heavy;
  if (h) for (const k in h) if (h[k]) return 3;
  return a.body ? (a.bleed > 1 ? 2 : 1) : Math.min(3, a.bleed);
}
function trail(a, dt) {
  const lv = bleedLevel(a), i = a.id & 255;
  const dx = a.x - TR_X[i], dy = a.y - TR_Y[i], d = Math.sqrt(dx * dx + dy * dy);
  TR_X[i] = a.x; TR_Y[i] = a.y;
  if (!lv) { TR_D[i] = 0; return; }
  TR_D[i] += (d < 60 ? d : 0) + dt * (lv === 3 ? 10 : 5);        // standing still it drips too, slowly
  if (TR_D[i] < TR_GAP[lv] * (1 + 0.3 * NOISE[(seqNext + i) & 255])) return;
  TR_D[i] = 0;
  const jx = rr(-4, 4), jy = rr(-4, 4), ang = d > 0.01 ? Math.atan2(dy, dx) : rnd() * TAU;
  if (collider !== null && collider(a.x + jx, a.y + jy)) return;
  addDecal(DK_DRIP, a.x + jx, a.y + jy, ang, lv === 3 ? rr(2.8, 4.8) : lv === 2 ? rr(2.2, 3.5) : rr(1.8, 2.8), 0.95);
  if (lv === 3 && rnd() < 0.3) addDecal(DK_BLOOD, a.x + jx * 1.6, a.y + jy * 1.6, ang, rr(5, 7.5), 0.85);
}

/**
 * What the raid itself keeps going, once per frame (render.js): sparks and smoke of fires, flares and burning bottles, and the
 * trails of the bleeding. Everything here is small and random; lights and flames are drawn by the renderer.
 */
function world(raid, dt) {
  if (!raid || !(dt > 0) || FX.autoDecals === false) return;
  mapRef = raid.map;
  if (dt > 0.1) dt = 0.1;
  const p = raid.player, acts = raid.actors, cs = raid.clouds, th = raid.thrown;
  for (let k = 0; k < acts.length; k++) {
    const a = acts[k];
    if (a.dead || (a !== p && (Math.abs(a.x - p.x) > 900 || Math.abs(a.y - p.y) > 900))) continue;
    if (a.bleed > 0 || TR_D[a.id & 255] > 0) trail(a, dt);
  }
  if (cs) for (let k = 0; k < cs.length; k++) {
    const c = cs[k], left = c.dur - c.t;
    if (outsideOf(p, c.x, c.y)) continue;
    if (c.kind === 'fire') {
      const w = Math.min(1, left / 2);
      if (rnd() < dt * (4 + c.r * 0.14) * Q.mul * w) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * c.r * 0.9; sparks(1, S_HOT, c.x + Math.cos(a) * q, c.y + Math.sin(a) * q, -PI * 0.42, 0.6, 40, 120, 0.35, 0.8, 1.6); }
      if (Q.smoke && rnd() < dt * (2 + c.r * 0.045) * w) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * c.r * 0.7; puffs(air, P_PUFF, 1, T_DARK, c.x + Math.cos(a) * q, c.y + Math.sin(a) * q - 8, 4, -PI * 0.42, 0.3, 18, 40, 7, 11, 28, 44, 1.4, 2.5, 0.2, 0.32, 0.7); }
    } else if (c.kind === 'flare') flareBits(c.x + 5, c.y - 1, dt, Math.min(1, left / 6));
  }
  if (th) for (let k = 0; k < th.length; k++) {
    const g = th[k];
    if (g.kind === 'fire' && rnd() < dt * 26) sparks(1, S_HOT, g.x, g.y - (g.z || 0) * 0.9, 0, PI, 10, 40, 0.16, 0.34, 2);
    else if (g.kind === 'flare') flareBits(g.x, g.y - (g.z || 0) * 0.9, dt, 1);
  }
}
const outsideOf = (p, x, y) => Math.abs(x - p.x) > 1100 || Math.abs(y - p.y) > 1100;

function muzzle(x, y, ang, wclass, hush, dawn) {
  if (!fin(x) || !fin(y)) return;
  if (!fin(ang)) ang = 0;
  const w = wcode(wclass), m = MUZ[w];
  const c = Math.cos(ang), s = Math.sin(ang);
  if (dawn) {          // the gun of the lighthouse: a little morning that lingers after the shot
    addLight(x + c * 24, y + s * 24, m.light * (hush ? 0.9 : 1.4), 0.62, LIGHT_DAWN, 0.24);
    if (rnd() < 0.8 * Q.mul) sparks(1, S_HOT, x + c * 9, y + s * 9, ang, 0.5, 40, 130, 0.25, 0.5, 2);
  }
  if (hush === 2) {   // silencer: no flame, a breath of gas and a glimmer
    addFlash(x, y, c, s, FS_IMPACT, 1, 1, FLASH_LIFE, m.halo * 0.26);
    addLight(x, y, m.light * 0.3, 0.26, LIGHT_MUZZLE, 0.05);
    if (Q.smoke) puffs(air, P_PUFF, 1, T_SMOKE, x + c * 3, y + s * 3, 1, ang, 0.2, 18, 46, 1.6, 2.6, 9, 14, 0.5, 0.8, 0.13, 0.19, 2.6);
    return;
  }
  const hid = hush === 1 ? 0.52 : 1;   // flash hider: a short flame, half the light
  addFlash(x, y, c, s, w, rr(0.86, 1.2) * hid, rr(0.85, 1.15) * hid * (rnd() < 0.5 ? -1 : 1), FLASH_LIFE, m.halo * hid * rr(0.9, 1.1));
  addLight(x + c * 10, y + s * 10, m.light * (0.4 + 0.6 * hid) * rr(0.92, 1.08), hid, LIGHT_MUZZLE, 0.05);
  if (Q.smoke) {
    const k = m.smokeSize;
    puffs(air, P_PUFF, cnt(m.smoke, 1), T_SMOKE, x + c * 6, y + s * 6, 3, ang, 0.35, 22, 70,
      2 * k, 3.5 * k, 13 * k, 20 * k, 0.65, 1.05, 0.15, 0.22, 2.6);
  }
  if (w === W_SHOTGUN) sparks(cnt(3, 1), S_HOT, x + c * 7, y + s * 7, ang, 0.36, 240, 440, 0.07, 0.15, 4);
  else if (w >= W_RIFLE && rnd() < 0.6 * Q.mul * hid) sparks(1, S_HOT, x + c * 10, y + s * 10, ang, 0.12, 320, 520, 0.04, 0.08, 5);
}

function tracer(x0, y0, x1, y1, color, intensity) {
  if (!fin(x0) || !fin(y0) || !fin(x1) || !fin(y1)) return;
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
  if (l2 < 0.25 || l2 > 16e6) return;
  let i;
  if (tN < TRACER_CAP) i = tN++;
  else { i = 0; for (let k = 1; k < TRACER_CAP; k += 3) if (tLife[k] < tLife[i]) i = k; }
  tX0[i] = x0; tY0[i] = y0; tX1[i] = x1; tY1[i] = y1; tLen[i] = Math.sqrt(l2);
  const inten = fin(intensity) ? clamp(intensity, 0.05, 1) : 1;
  tLife[i] = tMax[i] = TRACER_LIFE * (0.55 + 0.45 * inten); // dim tracers (pellets) also get shorter tails
  tCol[i] = typeof color === 'string' && color ? color : '#ffe9b0';
  tInt[i] = inten;
}

function impact(x, y, ang, surface, nx, ny, power) {
  if (!fin(x) || !fin(y)) return;
  if (!fin(ang)) ang = 0;
  const sc = surfCode(surface);
  // spray direction: back toward the shooter, or reflected off the surface normal when known
  let back = ang + PI;
  let nang = NaN;
  if (fin(nx) && fin(ny)) { if (nx !== 0 || ny !== 0) nang = Math.atan2(ny, nx); }
  else if (fin(nx)) nang = nx; // normal given as an angle
  if (nang === nang) { const refl = 2 * nang - ang + PI; back = refl + wrapAngle(nang - refl) * 0.45; }
  frameImpacts++;
  let pw = fin(power) ? clamp(power, 0.1, 2) : 1;
  if (frameImpacts > 6) pw *= Math.max(0.2, 6 / frameImpacts);
  const cb = Math.cos(back), sb = Math.sin(back);
  const ex = x + cb * 1.5, ey = y + sb * 1.5; // emit just off the surface
  const decals = FX.autoDecals !== false;

  switch (sc) {
    case SF_WATER: splash(x, y, pw); return;
    case SF_FLESH: blood(x, y, ang, 0.7 * pw); return;
    case SF_METAL: {
      sparks(cnt(7, pw), S_HOT, ex, ey, back, 1.25, 170, 440, 0.1, 0.3, 3.2);
      sparks(cnt(1.5, pw), S_HOT, ex, ey, back, 1.5, 30, 90, 0.25, 0.5, 2); // slow embers
      if (rnd() < 0.7 * pw) puffs(air, P_PUFF, 1, T_SMOKE, ex, ey, 0, back, 0.6, 15, 40, 1.5, 2.5, 10, 16, 0.35, 0.55, 0.28, 0.28, 4.2);
      addFlash(ex, ey, cb, sb, FS_IMPACT, 1, 1, 0.05, rr(9, 13));
      addLight(ex, ey, rr(44, 60), 0.6, LIGHT_SPARK, 0.07);
      if (decals) addDecal(DK_HOLE_M, x, y, rr(0, TAU), rr(2.9, 3.6), 0.95);
      return;
    }
    case SF_ARMOR: case SF_HELMET: {
      const helm = sc === SF_HELMET;
      sparks(cnt(helm ? 6 : 4, pw), S_HOT, ex, ey, back, 1.3, 130, 340, 0.08, 0.22, 3.6);
      if (rnd() < 0.6 * pw) puffs(air, P_PUFF, 1, T_SMOKE, ex, ey, 0, back, 0.7, 10, 30, 1.5, 2.2, 8, 12, 0.3, 0.45, 0.25, 0.25, 4.2);
      addFlash(ex, ey, cb, sb, helm ? FS_PING : FS_IMPACT, rr(0.85, 1.15), 1, 0.06, helm ? 12 : 9);
      addLight(ex, ey, helm ? 48 : 38, helm ? 0.6 : 0.45, helm ? LIGHT_PING : LIGHT_SPARK, 0.07);
      return;
    }
    case SF_WOOD: {
      sparks(cnt(4, pw), S_WOOD, ex, ey, back, 1.1, 110, 260, 0.14, 0.3, 5);
      puffs(air, P_PUFF, cnt(1.5, pw), T_WOOD, ex, ey, 0, back, 0.9, 15, 45, 2, 3, 12, 18, 0.4, 0.6, 0.38, 0.5, 4.2);
      if (decals) addDecal(DK_HOLE_W, x, y, back, rr(3.0, 3.7), 0.95);
      return;
    }
    case SF_GLASS: {
      const n = cnt(7, pw), through = (n * 0.45 + rnd()) | 0;
      sparks(through, S_GLASS, ex, ey, ang, 0.8, 90, 260, 0.15, 0.32, 4);
      sparks(n - through, S_GLASS, ex, ey, back, 0.8, 90, 260, 0.15, 0.32, 4);
      if (rnd() < 0.8 * pw) puffs(air, P_PUFF, 1, T_GLASS, ex, ey, 0, back, 0.8, 10, 30, 1.5, 2.5, 10, 14, 0.3, 0.45, 0.3, 0.3, 4.2);
      if (decals) addDecal(DK_CRACK, x, y, rr(0, TAU), rr(4.5, 6.5), 0.9);
      return;
    }
    case SF_DIRT: case SF_GRASS: {
      puffs(air, P_PUFF, cnt(2.5, pw), T_DIRT, ex, ey, 0, back, 1.0, 18, 50, 2.4, 3.4, 16, 24, 0.5, 0.8, 0.42, 0.58, 4.2);
      sparks(cnt(3, pw), S_DIRT, ex, ey, back, 1.0, 100, 240, 0.12, 0.24, 6);
      if (decals) addDecal(DK_SCUFF, x, y, ang, rr(5, 7.5), 0.8);
      return;
    }
    default: { // concrete / brick / unknown
      const brick = sc === SF_BRICK;
      puffs(air, P_PUFF, cnt(2.4, pw), brick ? T_BRICK : T_CONC, ex, ey, 0, back, 0.9, 18, 55, 2.2, 3.2, 16, 26, 0.45, 0.75, 0.42, 0.6, 4.2);
      sparks(cnt(4, pw), brick ? S_BRICK : S_CONC, ex, ey, back, 1.05, 130, 300, 0.1, 0.22, 6);
      if (rnd() < 0.3 * Q.mul * pw) sparks(1, S_HOT, ex, ey, back, 0.8, 200, 380, 0.06, 0.12, 5);
      if (decals) addDecal(DK_HOLE_C, x, y, rr(0, TAU), rr(3.0, 3.8), 0.95);
    }
  }
}

function blood(x, y, ang, amount) {
  if (!fin(x) || !fin(y)) return;
  if (!fin(ang)) ang = 0;
  let a = fin(amount) ? amount : 1;
  if (a <= 0) return;
  if (a > 2) a = 2;
  const c = Math.cos(ang), s = Math.sin(ang);
  const vm = 0.6 + a * 0.4, gm = 0.7 + a * 0.3, dm = 0.7 + a * 0.3;
  puffs(air, P_PUFF, cnt(1 + a * 0.8, 1), T_MIST, x + c * 2, y + s * 2, 0, ang, 0.55, 25 * vm, 80 * vm,
    1.5, 2.4, 11 * gm, 18 * gm, 0.24, 0.38, 0.45, 0.6, 5);
  drops(cnt(1 + a * 2.2, 1), 0, x + c * 3, y + s * 3, ang, 0.45, 50 * dm, 150 * dm, 7, 12, 10, 50);
  if (FX.autoDecals !== false && a >= 0.3) {
    const o = rr(4, 9);
    addDecal(DK_BLOOD, x + c * o, y + s * o, ang + rr(-0.25, 0.25), (3.5 + 4 * a) * rr(0.85, 1.15), 0.85);
  }
}

function casing(x, y, ang, wclass) {
  if (!fin(x) || !fin(y)) return;
  if (!fin(ang)) ang = 0;
  const w = wcode(wclass);
  const ej = ang + PI * 0.5 + 0.25 + rr(-0.35, 0.35); // to the right, slightly backwards
  const sp = rr(45, 85), life = Q.casingLife * rr(0.9, 1.1);
  const p = ground, i = palloc(p);
  pinit(p, i, P_CASING, w === W_SHOTGUN ? 2 : w >= W_RIFLE ? 1 : 0);
  p.x[i] = x; p.y[i] = y; p.vx[i] = Math.cos(ej) * sp; p.vy[i] = Math.sin(ej) * sp;
  p.z[i] = 9; p.vz[i] = rr(55, 105); p.rot[i] = ang + rr(-0.6, 0.6); p.vrot[i] = rr(-26, 26);
  p.life[i] = life; p.max[i] = life; p.drag[i] = 0;
}

function splash(x, y, power) {
  if (!fin(x) || !fin(y)) return;
  const pw = fin(power) ? clamp(power, 0.1, 2) : 1;
  ripple(x, y, 1.5, rr(26, 32) * (0.7 + 0.3 * pw), 0.6, 0.55);
  if (pw > 0.4) ripple(x, y, 0.5, rr(15, 19), 0.85, 0.35);
  sparks(cnt(5, pw), S_WATER, x, y, 0, PI, 50, 150, 0.16, 0.28, 3.2);
  drops(cnt(5, pw), 1, x, y, 0, PI, 25, 85, 1, 3, 70, 135);
  puffs(air, P_PUFF, cnt(1.6, pw), T_WATER, x, y, 2, 0, PI, 0, 11, 2, 3, 13, 19, 0.3, 0.45, 0.35, 0.5, 3);
}

function dust(x, y, ang, surface, mag) {
  if (!fin(x) || !fin(y)) return;
  if (!fin(ang)) ang = 0;
  const m = fin(mag) ? clamp(mag, 0, 1.5) : 0.7;
  const sc = surface == null ? SF_CONCRETE : surfCode(surface);
  if (sc === SF_WATER) { ripple(x, y, 1, 12 + 14 * m, 0.5, 0.25 + 0.15 * m); return; }
  if (!Q.stepDust || sc === SF_METAL || sc === SF_GRASS || sc === SF_FLESH || m <= 0.05) return;
  const tint = sc === SF_DIRT ? T_DIRT : sc === SF_WOOD ? T_WOOD : T_STEP;
  const am = (0.6 + 0.5 * m) * (surface === 'indoor' ? 0.6 : 1), gm = 0.6 + 0.4 * m;
  puffs(ground, P_GPUFF, cnt(1 + m * 0.6, 1), tint, x, y, 3, ang + PI, 0.7, 8 * m, 24 * m,
    1.8, 2.6, 9 * gm, 14 * gm, 0.35, 0.55, 0.14 * am, 0.2 * am, 3.5);
}

function decal(kind, x, y, ang, size) {
  if (!fin(x) || !fin(y)) return;
  let k = -1;
  if (typeof kind === 'string') { const v = DK_ALIAS[kind]; if (v !== undefined) k = v; }
  else if (typeof kind === 'number' && kind >= 0 && kind < DK_COUNT) k = kind | 0;
  if (k < 0) return;
  if (!fin(ang)) ang = 0;
  const sz = fin(size) && size > 0 ? Math.min(size, 256) : DK_SIZE[k];
  addDecal(k, x, y, ang, sz, k === DK_POOL ? 0.92 : k === DK_SCORCH ? 0.85 : 0.9);
}

function shake(amount, ang) {
  if (!fin(amount) || amount <= 0) return;
  trauma = Math.min(1, trauma + amount);
  if (fin(ang)) {
    const k = Math.min(amount, 1) * KICK_PX;
    kickX += Math.cos(ang) * k; kickY += Math.sin(ang) * k;
    const m = Math.sqrt(kickX * kickX + kickY * kickY);
    if (m > KICK_MAX) { kickX *= KICK_MAX / m; kickY *= KICK_MAX / m; }
  }
}

function getShake() {
  const sc = fin(FX.shakeScale) ? clamp(FX.shakeScale, 0, 2) : 1;
  const t2 = trauma * trauma * sc;
  const ph = shakeT * SHAKE_FREQ;
  SHK.x = t2 * MAX_SHAKE * noise1(ph) + kickX * sc;
  SHK.y = t2 * MAX_SHAKE * noise1(ph + 97.3) + kickY * sc;
  SHK.r = t2 * MAX_ROT * noise1(ph * 0.8 + 191.7);
  return SHK;
}

const NEAR = new Int16Array(TEXT_CAP), NEARY = new Float32Array(TEXT_CAP);
function text(x, y, str, color, size) {
  if (!fin(x) || !fin(y) || str == null) return;
  if (typeof str !== 'string') str = String(str);
  if (!str) return;
  const sz = fin(size) ? clamp(Math.round(size), 7, 48) : 13;
  // the newest text sits at the spawn point; recent texts there are pushed up one line each, and the
  // third-oldest one at a crowded spot fades out early (no tall columns of numbers)
  const gap = Math.max(11, sz * 0.95);
  let n = 0;
  for (let j = 0; j < xN; j++) {
    if (Math.abs(xX[j] - x) >= 26) continue;
    const t = 1 - xLife[j] / xMax[j];
    const cy = xY[j] - 22 * (1 - (1 - t) * (1 - t)); // displayed y (texts rise 22 px, ease-out)
    const dy = y - cy;
    if (dy > -gap && dy < gap * 2.5) {
      // insertion sort while collecting: lowest on screen (largest y) first
      let b = n - 1;
      while (b >= 0 && NEARY[b] < cy) { NEAR[b + 1] = NEAR[b]; NEARY[b + 1] = NEARY[b]; b--; }
      NEAR[b + 1] = j; NEARY[b + 1] = cy; n++;
    }
  }
  let limit = y - gap;
  for (let a = 0; a < n; a++) {
    const j = NEAR[a], cy = NEARY[a];
    if (cy > limit) xY[j] -= cy - limit;
    if (a >= 2 && xLife[j] > xMax[j] * 0.1) xLife[j] = xMax[j] * 0.1;
    limit = Math.min(cy, limit) - gap;
  }
  let i;
  if (xN < TEXT_CAP) i = xN++;
  else { i = 0; for (let k = 1; k < TEXT_CAP; k++) if (xLife[k] < xLife[i]) i = k; }
  xX[i] = x; xY[i] = y; xLife[i] = TEXT_LIFE; xMax[i] = TEXT_LIFE;
  xStr[i] = str; xCol[i] = typeof color === 'string' && color ? color : '#e8e4d8';
  xSize[i] = sz;
}

/* ================================================================ update */

function update(dt) {
  if (!(dt > 0)) dt = 0;
  else if (dt > 0.1) dt = 0.1;
  frameImpacts = 0;
  shakeT += dt;
  trauma = Math.max(0, trauma - TRAUMA_DECAY * dt);
  const kd = Math.exp(-KICK_DECAY * dt);
  kickX *= kd; kickY *= kd;
  if (Math.abs(kickX) < 0.01) kickX = 0;
  if (Math.abs(kickY) < 0.01) kickY = 0;
  if (dt === 0) { rebuildLights(0); return; }
  updAir(dt);
  updGround(dt);
  for (let i = fN - 1; i >= 0; i--) { fLife[i] -= dt; if (fLife[i] <= 0) fkill(i); }
  for (let i = tN - 1; i >= 0; i--) { tLife[i] -= dt; if (tLife[i] <= 0) tkill(i); }
  for (let i = xN - 1; i >= 0; i--) { xLife[i] -= dt; if (xLife[i] <= 0) xkill(i); }
  for (let k = 0, i = dHead; k < dCount; k++) { i = i === 0 ? DECAL_CAP - 1 : i - 1; if (dAge[i] < 60) dAge[i] += dt; }
  rebuildLights(dt);
}

function rebuildLights(dt) {
  let n = 0;
  for (let k = 0; k < LIGHT_CAP; k++) {
    const L = LP[k];
    if (!L.on) continue;
    L.life -= dt;
    if (L.life <= 0) { L.on = false; continue; }
    const f = 1.6 * L.life / L.max;
    L.i = L.i0 * (f > 1 ? 1 : f);
    lights[n++] = L;
  }
  if (lights.length !== n) lights.length = n;
}

function updAir(dt) {
  const p = air;
  const wx = WIND_X * dt, wy = WIND_Y * dt;
  for (let i = p.n - 1; i >= 0; i--) {
    const life = p.life[i] - dt;
    if (life <= 0) { pkill(p, i); continue; }
    p.life[i] = life;
    const f = 1 - p.drag[i] * dt, d = f > 0 ? f : 0;
    const vx = p.vx[i] * d, vy = p.vy[i] * d;
    p.vx[i] = vx; p.vy[i] = vy;
    p.x[i] += vx * dt; p.y[i] += vy * dt;
    if (p.type[i] === P_PUFF) {
      p.x[i] += wx; p.y[i] += wy;
      p.size[i] += p.grow[i] * dt;
      const g = 1 - 2.4 * dt; p.grow[i] *= g > 0 ? g : 0;
    }
  }
}

function updGround(dt) {
  const p = ground;
  const wx = WIND_X * 0.5 * dt, wy = WIND_Y * 0.5 * dt;
  for (let i = p.n - 1; i >= 0; i--) {
    const life = p.life[i] - dt;
    if (life <= 0) { pkill(p, i); continue; }
    p.life[i] = life;
    const type = p.type[i];
    if (type === P_CASING || type === P_DROP) {
      let z = p.z[i], vz = p.vz[i], vx = p.vx[i], vy = p.vy[i];
      if (z > 0 || vz > 0) {
        vz -= GRAV * dt; z += vz * dt;
        if (type === P_DROP) { const f = 1 - p.drag[i] * dt; vx *= f; vy *= f; }
        if (z <= 0) {
          z = 0;
          if (type === P_DROP) {
            const lx = p.x[i], ly = p.y[i], water = p.sub[i] === 1;
            pkill(p, i); // kill first: the ripple may append to this pool
            if (water) ripple(lx, ly, 0.5, 9 + 5 * rnd(), 0.4, 0.3); else landDrop(lx, ly, vx, vy);
            continue;
          }
          if (vz < -45) { // bounce
            vz = -vz * 0.32; vx *= 0.55; vy *= 0.55;
            p.vrot[i] = -p.vrot[i] * 0.55 + rr(-8, 8);
          } else vz = 0;
        }
      } else { // sliding on the ground
        const f = 1 - 7 * dt, d = f > 0 ? f : 0;
        vx *= d; vy *= d; p.vrot[i] *= d;
        if (vx * vx + vy * vy < 0.5) { vx = 0; vy = 0; p.vrot[i] = 0; }
      }
      let nx = p.x[i] + vx * dt, ny = p.y[i] + vy * dt;
      if (collider !== null && (vx !== 0 || vy !== 0)) {
        if (collider(nx, p.y[i])) { vx = -vx * 0.35; nx = p.x[i]; }
        if (collider(nx, ny)) { vy = -vy * 0.35; ny = p.y[i]; }
      }
      p.x[i] = nx; p.y[i] = ny; p.z[i] = z; p.vz[i] = vz; p.vx[i] = vx; p.vy[i] = vy;
      p.rot[i] += p.vrot[i] * dt;
    } else if (type === P_GPUFF) {
      const f = 1 - p.drag[i] * dt, d = f > 0 ? f : 0;
      p.vx[i] *= d; p.vy[i] *= d;
      p.x[i] += p.vx[i] * dt + wx; p.y[i] += p.vy[i] * dt + wy;
      p.size[i] += p.grow[i] * dt;
      const g = 1 - 2.4 * dt; p.grow[i] *= g > 0 ? g : 0;
    } else { // ripple
      p.size[i] += p.grow[i] * dt;
      const g = 1 - 1.4 * dt; p.grow[i] *= g > 0 ? g : 0;
    }
  }
}

function landDrop(x, y, vx, vy) {
  if (FX.autoDecals === false) return;
  if (collider !== null && collider(x, y)) return;
  addDecal(DK_DRIP, x, y, Math.atan2(vy, vx), rr(1.3, 2.4), 0.9);
}

/* ================================================================ sprite atlas */
let ATLAS = null;   // canvas holding every sprite
let SPR = null;     // sprite records; null when no canvas implementation is available
let sprTried = false;

function mkCanvas(w, h) {
  try {
    if (typeof document !== 'undefined' && document && typeof document.createElement === 'function') {
      const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
    }
  } catch (_) { /* fall through */ }
  try { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); } catch (_) { /* none */ }
  return null;
}
function hexRgb(h) { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
function rgba(rgb, a) { return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')'; }
function mkRng(seed) { let s = seed | 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }

function buildSprites() {
  sprTried = true;
  try {
    const W = 512, H = 832;
    const atlas = mkCanvas(W, H);
    const g = atlas && atlas.getContext ? atlas.getContext('2d') : null;
    if (!g || typeof g.createRadialGradient !== 'function') return;
    const R = mkRng(0x5eed);
    let cx = 1, cy = 1, rowH = 0;
    // shelf-pack a w×h cell, clip to it, translate to its origin and paint
    const cell = (w, h, paint) => {
      w = Math.ceil(w); h = Math.ceil(h);
      if (cx + w + 1 > W) { cx = 1; cy += rowH + 2; rowH = 0; }
      if (cy + h + 1 > H) return null;
      const rec = { sx: cx, sy: cy, sw: w, sh: h, ox: w / 2, oy: h / 2, r: w / 2 };
      g.save(); g.beginPath(); g.rect(cx, cy, w, h); g.clip(); g.translate(cx, cy);
      paint(g, w, h, rec);
      g.restore();
      cx += w + 2; if (h > rowH) rowH = h;
      return rec;
    };
    const spr = { puff: [], flash: [], halo: null, ping: null, ball: null, ballw: null, decal: [] };
    // big things first (shelf packing works best tallest-first)
    for (let k = 0; k < DK_COUNT; k++) spr.decal.push([]);
    for (let v = 0; v < DK_VARS[DK_POOL]; v++) spr.decal[DK_POOL].push(cell(96, 96, (c, w, h) => paintPool(c, w, h, R)));
    for (let v = 0; v < DK_VARS[DK_SCORCH]; v++) spr.decal[DK_SCORCH].push(cell(124, 124, (c, w, h) => paintScorch(c, w, h, R)));
    spr.ball = cell(128, 128, (c, w, h) => paintBall(c, w, h, R, false));
    spr.ballw = cell(128, 128, (c, w, h) => paintBall(c, w, h, R, true));
    for (let cls = 0; cls <= W_LAST; cls++) {
      const list = [];
      for (let v = 0; v < 2; v++) list.push(makeFlash(cell, cls, R));
      spr.flash.push(list);
    }
    spr.halo = cell(64, 64, paintHalo);
    for (let v = 0; v < DK_VARS[DK_BLOOD]; v++) spr.decal[DK_BLOOD].push(cell(48, 48, (c, w, h) => paintSplat(c, w, h, R)));
    spr.ping = cell(40, 40, paintPing);
    for (let t = 0; t < T_COUNT; t++) {
      const rgb = hexRgb(T_COL[t]);
      for (let v = 0; v < PUFF_VARS; v++) spr.puff.push(cell(32, 32, (c, w, h) => paintPuff(c, w, h, rgb, R)));
    }
    for (let v = 0; v < DK_VARS[DK_SCUFF]; v++) spr.decal[DK_SCUFF].push(cell(32, 32, (c, w, h) => paintScuff(c, w, h, R)));
    for (let v = 0; v < DK_VARS[DK_CRACK]; v++) spr.decal[DK_CRACK].push(cell(28, 28, (c, w, h) => paintCrack(c, w, h, R)));
    for (let v = 0; v < DK_VARS[DK_DRIP]; v++) spr.decal[DK_DRIP].push(cell(16, 16, (c, w, h) => paintDrip(c, w, h, R)));
    for (let v = 0; v < DK_VARS[DK_HOLE_C]; v++) spr.decal[DK_HOLE_C].push(cell(16, 16, (c, w, h) => paintHole(c, w, h, R, 0)));
    for (let v = 0; v < DK_VARS[DK_HOLE_M]; v++) spr.decal[DK_HOLE_M].push(cell(16, 16, (c, w, h) => paintHole(c, w, h, R, 1)));
    for (let v = 0; v < DK_VARS[DK_HOLE_W]; v++) spr.decal[DK_HOLE_W].push(cell(16, 16, (c, w, h) => paintHole(c, w, h, R, 2)));
    // every slot must exist, otherwise fall back to primitive drawing
    const ok = spr.halo && spr.ping && spr.ball && spr.ballw && spr.puff.every(Boolean) && spr.flash.every((l) => l.every(Boolean)) &&
      spr.decal.every((l) => l.length > 0 && l.every(Boolean));
    if (!ok) return;
    ATLAS = atlas; SPR = spr;
  } catch (e) { warn(e); SPR = null; ATLAS = null; }
}

function blob(g, x, y, rx, ry, rot, stops) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (let k = 0; k < stops.length; k += 2) gr.addColorStop(stops[k], stops[k + 1]);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
  g.restore();
}
function disc(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

function paintPuff(g, w, h, rgb, R) {
  const c = w / 2;
  blob(g, c, c, w * 0.47, h * 0.47, 0, [0, rgba(rgb, 0.4), 0.55, rgba(rgb, 0.2), 1, rgba(rgb, 0)]);
  for (let k = 0; k < 4; k++) {
    const a = R() * TAU, d = R() * w * 0.17, r = w * (0.19 + R() * 0.13);
    blob(g, c + Math.cos(a) * d, c + Math.sin(a) * d, r, r * (0.85 + R() * 0.3), R() * TAU,
      [0, rgba(rgb, 0.36), 0.6, rgba(rgb, 0.15), 1, rgba(rgb, 0)]);
  }
}

// muzzle flashes: origin = muzzle at (ox, oy), +x = firing direction, painted in world units ×SR
const HOT0 = 'rgba(255,253,246,1)', HOT1 = 'rgba(255,238,196,0.85)', HOT2 = 'rgba(255,214,140,0)';
const FL0 = 'rgba(255,226,160,0.9)', FL1 = 'rgba(255,160,76,0.5)', FL2 = 'rgba(255,96,48,0)';
/** Soft flame cone: nested wedges (narrower = brighter) filled with a radial gradient from the muzzle. */
function softWedge(g, len, half, a0) {
  for (let k = 0; k < 4; k++) {
    const f = 1 - k * 0.22;
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, len * (0.7 + 0.3 * f));
    gr.addColorStop(0, 'rgba(255,232,176,' + (a0 * 0.34).toFixed(3) + ')');
    gr.addColorStop(0.5, 'rgba(255,150,70,' + (a0 * 0.16).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255,110,50,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, len, -half * f, half * f); g.closePath(); g.fill();
  }
}
function makeFlash(cell, cls, R) {
  const m = MUZ[cls], L = m.len, Wd = m.wid;
  const wide = cls === W_SHOTGUN;
  const hw = wide ? Wd * 0.62 : Math.max(Wd * 0.62, cls >= W_RIFLE ? L * 0.5 : Wd * 0.6);
  const w = (L * 1.12 + 6) * SR, h = (hw * 2 + 6) * SR;
  return cell(w, h, (g, cw, ch, rec) => {
    rec.ox = 3 * SR; rec.oy = ch / 2;
    g.translate(rec.ox, rec.oy); g.scale(SR, SR);
    softWedge(g, L * (wide ? 1.12 : 0.9), wide ? 0.5 : cls === W_PISTOL ? 0.38 : cls === W_SMG ? 0.32 : 0.2, wide ? 1.5 : 1);
    if (wide) {
      // short, wide fan: five bright flame tongues + powder specks, small hot core
      blob(g, L * 0.3, 0, L * 0.36, Wd * 0.28, 0, [0, 'rgba(255,214,140,0.55)', 0.6, 'rgba(255,140,64,0.22)', 1, FL2]);
      const lobes = 5;
      for (let k = 0; k < lobes; k++) {
        const a = (k / (lobes - 1) - 0.5) * 0.84 + (R() - 0.5) * 0.1;
        const d = L * (0.4 + R() * 0.14) * (k === 2 ? 1.12 : 1);
        blob(g, Math.cos(a) * d, Math.sin(a) * d, d, Wd * (0.065 + R() * 0.03), a,
          [0, 'rgba(255,242,206,0.95)', 0.45, 'rgba(255,186,100,0.6)', 1, FL2]);
      }
      for (let k = 0; k < 8; k++) { // unburnt powder specks
        const a = (R() - 0.5) * 1.0, d = L * (0.72 + R() * 0.5);
        g.fillStyle = 'rgba(255,220,150,' + (0.5 + R() * 0.5).toFixed(2) + ')';
        disc(g, Math.cos(a) * d, Math.sin(a) * d, 0.35 + R() * 0.4);
      }
      blob(g, L * 0.1, 0, L * 0.17, Wd * 0.15, 0, [0, HOT0, 0.5, HOT1, 1, HOT2]);
      return;
    }
    blob(g, L * 0.42, 0, L * 0.48, Wd * 0.38, 0, [0, FL0, 0.45, FL1, 1, FL2]);
    blob(g, L * 0.56, 0, L * 0.5, Wd * (0.11 + R() * 0.04), 0, [0, 'rgba(255,244,210,0.95)', 0.6, 'rgba(255,190,100,0.45)', 1, FL2]);
    if (cls !== W_PISTOL) {
      const petals = cls === W_DMR ? 4 : cls === W_RIFLE ? 2 : 2;
      for (let k = 0; k < petals; k++) {
        const side = k % 2 ? -1 : 1;
        const a = side * (k < 2 ? 1.12 + R() * 0.22 : 1.55 + R() * 0.18);
        const len = L * (cls === W_SMG ? 0.16 : k < 2 ? 0.24 : 0.17) * (0.85 + R() * 0.3);
        const bx = L * 0.06;
        blob(g, bx + Math.cos(a) * len, Math.sin(a) * len, len, Wd * 0.1, a, [0, 'rgba(255,240,200,0.9)', 0.55, FL1, 1, FL2]);
      }
    }
    blob(g, L * 0.12, 0, L * 0.2, Wd * 0.3, 0, [0, HOT0, 0.55, HOT1, 1, HOT2]);
  });
}
/** An explosion from above: white core, tongues of flame, dark red rim. white = a flash grenade. */
function paintBall(g, w, h, R, white) {
  const c = w / 2;
  blob(g, c, c, c * 0.92, c * 0.92, 0, white
    ? [0, 'rgba(255,255,252,0.9)', 0.35, 'rgba(236,242,240,0.42)', 1, 'rgba(200,220,220,0)']
    : [0, 'rgba(255,214,140,0.8)', 0.4, 'rgba(255,132,54,0.4)', 1, 'rgba(180,50,20,0)']);
  const n = white ? 14 : 11;
  for (let k = 0; k < n; k++) {
    const a = (k + R() * 0.7) / n * TAU, l = c * (0.62 + R() * 0.34), t = c * (white ? 0.045 : 0.1 + R() * 0.07);
    blob(g, c + Math.cos(a) * l * 0.5, c + Math.sin(a) * l * 0.5, l * 0.5, t, a, white
      ? [0, 'rgba(255,255,255,0.95)', 0.6, 'rgba(230,240,240,0.4)', 1, 'rgba(220,235,235,0)']
      : [0, 'rgba(255,236,190,0.9)', 0.5, 'rgba(255,150,64,0.5)', 1, 'rgba(255,90,40,0)']);
  }
  blob(g, c, c, c * 0.42, c * 0.42, 0, [0, HOT0, 0.5, white ? 'rgba(246,250,248,0.8)' : HOT1, 1, white ? 'rgba(240,248,246,0)' : HOT2]);
}
function paintHalo(g, w) {
  const c = w / 2;
  blob(g, c, c, c, c, 0, [0, 'rgba(255,222,160,0.8)', 0.3, 'rgba(255,176,96,0.36)', 0.65, 'rgba(255,120,60,0.1)', 1, 'rgba(255,100,50,0)']);
}
function paintPing(g, w) {
  const c = w / 2;
  blob(g, c, c, c * 0.95, c * 0.12, 0, [0, HOT0, 0.4, HOT1, 1, HOT2]);
  blob(g, c, c, c * 0.12, c * 0.95, 0, [0, HOT0, 0.4, HOT1, 1, HOT2]);
  blob(g, c, c, c * 0.5, c * 0.07, PI / 4, [0, HOT1, 1, HOT2]);
  blob(g, c, c, c * 0.5, c * 0.07, -PI / 4, [0, HOT1, 1, HOT2]);
  blob(g, c, c, c * 0.3, c * 0.3, 0, [0, HOT0, 0.5, 'rgba(255,220,160,0.5)', 1, HOT2]);
}

// decals: dark, desaturated, stylised (nothing gory)
const BLOOD = '#581512', BLOOD_DARK = '#2c0a09', POOL = '#41100e';
function paintSplat(g, w, h, R) {
  const cx = w * 0.4, cy = h / 2;
  g.fillStyle = BLOOD;
  const n = 4 + ((R() * 3) | 0);
  for (let k = 0; k < n; k++) disc(g, cx + (R() - 0.3) * w * 0.2, cy + (R() - 0.5) * h * 0.2, w * (0.06 + R() * 0.07));
  const s = 3 + ((R() * 4) | 0);
  for (let k = 0; k < s; k++) {
    const d = w * (0.16 + R() * 0.3), off = (R() - 0.5) * h * 0.32 * (d / w + 0.3);
    disc(g, cx + d, cy + off, w * (0.012 + R() * 0.026));
  }
  g.globalAlpha = 0.45; g.fillStyle = BLOOD_DARK; disc(g, cx, cy, w * 0.055); g.globalAlpha = 1;
}
function paintDrip(g, w, h, R) {
  const c = w / 2;
  g.fillStyle = BLOOD;
  disc(g, c, c, w * (0.2 + R() * 0.08));
  const n = 1 + ((R() * 2) | 0);
  for (let k = 0; k < n; k++) { const a = R() * TAU, d = w * (0.28 + R() * 0.12); disc(g, c + Math.cos(a) * d, c + Math.sin(a) * d, w * (0.05 + R() * 0.05)); }
}
function paintPool(g, w, h, R) {
  const c = w / 2;
  // lumpy silhouette (core + ring of lumps + two short runnels), feathered rim, darker centre, dull sheen
  const pts = [[c, c, w * 0.21]];
  const n = 11;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + R() * 0.45, d = w * (0.13 + R() * 0.12);
    pts.push([c + Math.cos(a) * d, c + Math.sin(a) * d, w * (0.06 + R() * 0.085)]);
  }
  for (let k = 0; k < 2; k++) {
    const a = R() * TAU;
    for (let j = 0; j < 4; j++) { const d = w * (0.24 + j * 0.045); pts.push([c + Math.cos(a) * d, c + Math.sin(a) * d, w * (0.045 - j * 0.009)]); }
  }
  g.fillStyle = 'rgba(60,15,13,0.38)';
  for (const p of pts) disc(g, p[0], p[1], p[2] + w * 0.022);
  g.fillStyle = POOL;
  for (const p of pts) disc(g, p[0], p[1], p[2]);
  g.globalAlpha = 0.45; g.fillStyle = BLOOD_DARK; disc(g, c, c, w * 0.13); g.globalAlpha = 1;
  g.fillStyle = 'rgba(170,90,80,0.12)'; disc(g, c - w * 0.07, c - w * 0.09, w * 0.045); // dull wet sheen
}
function paintHole(g, w, h, R, mat) {
  const c = w / 2;
  g.fillStyle = 'rgba(6,10,9,0.3)'; disc(g, c, c, w * 0.34); // soot / impact smudge
  if (mat === 0) { // concrete: chipped light rim
    g.fillStyle = 'rgba(196,204,194,0.5)';
    for (let k = 0; k < 5; k++) { const a = R() * TAU, d = w * (0.18 + R() * 0.16); disc(g, c + Math.cos(a) * d, c + Math.sin(a) * d, w * (0.04 + R() * 0.05)); }
    g.fillStyle = 'rgba(70,82,77,0.85)'; disc(g, c, c, w * 0.22);
    g.fillStyle = '#070b0a'; disc(g, c, c, w * 0.15);
  } else if (mat === 1) { // metal: bright scraped ring
    g.strokeStyle = 'rgba(214,224,218,0.6)'; g.lineWidth = w * 0.07;
    g.beginPath(); g.arc(c, c, w * 0.2, R() * TAU, R() * TAU + 4.2); g.stroke();
    g.fillStyle = '#0c1211'; disc(g, c, c, w * 0.14);
  } else { // wood: splinters along the grain (each variant has its own direction: tiny decals aren't rotated)
    g.strokeStyle = 'rgba(190,150,100,0.65)'; g.lineWidth = w * 0.06;
    g.beginPath();
    const grain = R() * PI;
    for (let k = 0; k < 4; k++) { const a = grain + (R() - 0.5) * 0.9 + (k % 2 ? PI : 0); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * w * 0.36, c + Math.sin(a) * w * 0.36); }
    g.stroke();
    g.fillStyle = '#1b110a'; disc(g, c, c, w * 0.15);
  }
}
function paintScuff(g, w, h, R) {
  const cy = h / 2;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(8,12,11,0.5)';
  for (let k = 0; k < 3; k++) {
    g.lineWidth = h * (0.05 + R() * 0.06);
    const o = (R() - 0.5) * h * 0.18;
    g.beginPath(); g.moveTo(w * (0.08 + R() * 0.15), cy + o * 0.4); g.lineTo(w * (0.82 + R() * 0.1), cy + o); g.stroke();
  }
  g.fillStyle = 'rgba(160,170,160,0.35)'; disc(g, w * 0.88, cy, h * 0.06);
}
function paintScorch(g, w, h, R) {
  const c = w / 2;
  // soot thrown outwards: soft body, rays of different length, crumbs at their ends
  blob(g, c, c, c * 0.74, c * 0.74, 0, [0, 'rgba(4,5,5,0.86)', 0.4, 'rgba(6,7,7,0.62)', 1, 'rgba(8,8,8,0)']);
  const n = 26;
  for (let k = 0; k < n; k++) {
    const a = (k + R() * 0.8) / n * TAU, l = c * (0.5 + R() * R() * 0.48), t = c * (0.035 + R() * 0.05);
    blob(g, c + Math.cos(a) * l * 0.52, c + Math.sin(a) * l * 0.52, l * 0.52, t, a, [0, 'rgba(5,6,6,0.6)', 0.6, 'rgba(6,7,7,0.34)', 1, 'rgba(6,7,7,0)']);
    if (R() < 0.6) { g.fillStyle = 'rgba(7,8,8,0.5)'; disc(g, c + Math.cos(a) * l * 1.02, c + Math.sin(a) * l * 1.02, 0.6 + R() * 1.2); }
  }
  // the middle: burnt pale in places
  for (let k = 0; k < 5; k++) { const a = R() * TAU, d = c * R() * 0.2, r = c * (0.04 + R() * 0.07); blob(g, c + Math.cos(a) * d, c + Math.sin(a) * d, r, r * 0.7, a, [0, 'rgba(120,112,98,0.3)', 1, 'rgba(120,112,98,0)']); }
}
function paintCrack(g, w, h, R) {
  const c = w / 2;
  g.strokeStyle = 'rgba(214,232,226,0.7)'; g.lineWidth = 0.9; g.lineCap = 'round';
  g.beginPath();
  const n = 5 + ((R() * 3) | 0);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU + R() * 0.6, l = c * (0.5 + R() * 0.45);
    const mx = c + Math.cos(a) * l * 0.5 + (R() - 0.5) * 2, my = c + Math.sin(a) * l * 0.5 + (R() - 0.5) * 2;
    g.moveTo(c, c); g.lineTo(mx, my); g.lineTo(c + Math.cos(a) * l, c + Math.sin(a) * l);
  }
  g.stroke();
  g.fillStyle = 'rgba(230,242,238,0.8)'; disc(g, c, c, 1.3);
}

/* ================================================================ drawing */
// camera matrix of the current draw call + world-space view rect for culling
let ba = 1, bb = 0, bc = 0, bd = 1, be = 0, bf = 0, hasM = false;
let vx0 = -1e9, vy0 = -1e9, vx1 = 1e9, vy1 = 1e9;

function readView(ctx) {
  hasM = false; vx0 = -1e9; vy0 = -1e9; vx1 = 1e9; vy1 = 1e9;
  let m = null;
  try { m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null; } catch (_) { m = null; }
  if (!m || !fin(m.a)) return;
  ba = m.a; bb = m.b; bc = m.c; bd = m.d; be = m.e; bf = m.f; hasM = true;
  const cv = ctx.canvas, W = cv ? cv.width : 0, H = cv ? cv.height : 0;
  const det = ba * bd - bb * bc;
  if (!(W > 0) || !(H > 0) || !det) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let k = 0; k < 4; k++) {
    const dx = ((k & 1) ? W : 0) - be, dy = ((k & 2) ? H : 0) - bf;
    const wx = (bd * dx - bc * dy) / det, wy = (ba * dy - bb * dx) / det;
    if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy;
  }
  vx0 = x0 - 48; vy0 = y0 - 48; vx1 = x1 + 48; vy1 = y1 + 48;
}
/** Set world→canvas transform for a sprite at (x,y) rotated (c,s) and scaled (kx,ky); popT undoes the fallback path. */
function pushT(ctx, x, y, c, s, kx, ky) {
  if (hasM) ctx.setTransform(kx * (ba * c + bc * s), kx * (bb * c + bd * s), ky * (bc * c - ba * s), ky * (bd * c - bb * s), ba * x + bc * y + be, bb * x + bd * y + bf);
  else { ctx.save(); ctx.translate(x, y); ctx.transform(c * kx, s * kx, -s * ky, c * ky, 0, 0); }
}
function popT(ctx) { if (!hasM) ctx.restore(); }
function resetT(ctx) { if (hasM) ctx.setTransform(ba, bb, bc, bd, be, bf); }
const outside = (x, y, r) => x + r < vx0 || x - r > vx1 || y + r < vy0 || y - r > vy1;

// counting sort scratch (indices grouped by draw key → one path per group)
const KEYS = new Uint8Array(Math.max(AIR_CAP, GROUND_CAP));
const ORDER = new Uint16Array(Math.max(AIR_CAP, GROUND_CAP));
const KCNT = new Uint16Array(64), KSTART = new Uint16Array(64), KPOS = new Uint16Array(64);
function sortKeys(n, nk) {
  for (let k = 0; k < nk; k++) KCNT[k] = 0;
  for (let i = 0; i < n; i++) { const k = KEYS[i]; if (k !== 255) KCNT[k]++; }
  let acc = 0;
  for (let k = 0; k < nk; k++) { KSTART[k] = acc; KPOS[k] = acc; acc += KCNT[k]; }
  for (let i = 0; i < n; i++) { const k = KEYS[i]; if (k !== 255) ORDER[KPOS[k]++] = i; }
}

function drawGround(ctx) {
  if (!ctx || typeof ctx.save !== 'function') return;
  if (!sprTried) buildSprites();
  readView(ctx);
  ctx.save();
  try {
    if (dCount) drawDecals(ctx);
    if (ground.n) drawGroundParticles(ctx);
  } catch (e) { warn(e); }
  ctx.restore();
}

/* ---------------------------------------------------------------- decal chunk cache
 * Settled decals are rasterised once into small world-space chunk canvases (CHUNK world px square, at the
 * camera's device-px scale) and blitted with one drawImage per visible chunk, instead of one transform +
 * drawImage per decal. Decals near the ring's tail (about to fade), growing pools and huge decals stay
 * "live" and are drawn individually. Chunks are rebuilt only when decals leave them (in batches of
 * LIVE_BATCH as the fade window advances) or when the camera scale changes. */
const CHUNK = 128, CH_MAX = 40, CH_PAD = 2, LIVE_BATCH = 24;
const chunkMap = new Map();  // key → chunk record (in use)
const chunkRecs = [];        // every record ever created (free ones are reused)
let DS = 0;                  // chunk raster scale (device px per world px); 0 = cache off
let liveSeq = 0;             // decals with seq < liveSeq are never baked (fade window + batch)
let bakeFrame = 0, liveDrawn = 0, cacheBroken = false, lastBake = 0;
let RX0 = 0, RX1 = 0, RY0 = 0, RY1 = 0; // chunk index range of the decal last passed to dRange
const ckey = (cx, cy) => (cx + 32768) * 65536 + (cy + 32768);

function dRange(i) {
  const h = dSize[i] * 1.42 + 1;
  RX0 = Math.floor((dX[i] - h) / CHUNK); RX1 = Math.floor((dX[i] + h) / CHUNK);
  RY0 = Math.floor((dY[i] - h) / CHUNK); RY1 = Math.floor((dY[i] + h) / CHUNK);
}
/** Forget every bake (chunks are kept for reuse). */
function freeChunks() {
  for (let k = 0; k < chunkRecs.length; k++) chunkRecs[k].inUse = false;
  chunkMap.clear();
  dBake.fill(0);
  liveSeq = 0; lastBake = 0;
}
/** Forget every bake and release the chunk canvases' memory (raid start / end). */
function releaseChunks() {
  freeChunks();
  for (let k = 0; k < chunkRecs.length; k++) { const c = chunkRecs[k]; c.cv.width = 1; c.cv.height = 1; }
  chunkRecs.length = 0;
  DS = 0;
}
function unbake(i) {
  dBake[i] = 0;
  dRange(i);
  for (let cy = RY0; cy <= RY1; cy++) for (let cx = RX0; cx <= RX1; cx++) {
    const c = chunkMap.get(ckey(cx, cy));
    if (c !== undefined) c.dirty = true;
  }
}
function evictChunk(c) {
  const x0 = c.cx * CHUNK, y0 = c.cy * CHUNK;
  chunkMap.delete(ckey(c.cx, c.cy)); c.inUse = false;
  for (let k = 0, i = dHead; k < dCount; k++) {
    i = i === 0 ? DECAL_CAP - 1 : i - 1;
    if (dBake[i] !== 1) continue;
    const h = dSize[i] * 1.42 + 1;
    if (dX[i] + h < x0 || dX[i] - h > x0 + CHUNK || dY[i] + h < y0 || dY[i] - h > y0 + CHUNK) continue;
    unbake(i);
  }
}
function getChunk(cx, cy) {
  const key = ckey(cx, cy);
  const have = chunkMap.get(key);
  if (have !== undefined) return have;
  const px = CHUNK * DS + CH_PAD * 2;
  let c = null;
  for (let k = 0; k < chunkRecs.length; k++) if (!chunkRecs[k].inUse) { c = chunkRecs[k]; break; }
  if (c === null && chunkRecs.length < CH_MAX) {
    const cv = mkCanvas(px, px);
    const g = cv && cv.getContext ? cv.getContext('2d') : null;
    if (!g || typeof g.drawImage !== 'function' || typeof g.clearRect !== 'function') { cacheBroken = true; return null; }
    c = { cv, g, cx: 0, cy: 0, inUse: false, dirty: true, used: 0 };
    chunkRecs.push(c);
  }
  if (c === null) { // evict the least recently drawn chunk that has been off screen for a while (no thrashing)
    for (let k = 0; k < chunkRecs.length; k++) { const r = chunkRecs[k]; if (bakeFrame - r.used > 30 && (c === null || r.used < c.used)) c = r; }
    if (c === null) return null;
    evictChunk(c);
  }
  if (c.cv.width !== px) { c.cv.width = px; c.cv.height = px; }
  c.cx = cx; c.cy = cy; c.inUse = true; c.dirty = true; c.used = bakeFrame;
  chunkMap.set(key, c);
  return c;
}
function paintInto(c, i) {
  const g = c.g, kind = dKind[i], sp = SPR.decal[kind][dVar[i]];
  const s = DS * dSize[i] / sp.r;
  const tx = (dX[i] - c.cx * CHUNK) * DS + CH_PAD, ty = (dY[i] - c.cy * CHUNK) * DS + CH_PAD;
  if (DK_TINY[kind] === 1) g.setTransform(s, 0, 0, s, tx, ty);
  else g.setTransform(s * dCos[i], s * dSin[i], -s * dSin[i], s * dCos[i], tx, ty);
  g.globalAlpha = dAlpha[i];
  g.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, -sp.ox, -sp.oy, sp.sw, sp.sh);
}
function bake(i) {
  dRange(i);
  if ((RX1 - RX0 + 1) * (RY1 - RY0 + 1) > 4) return; // huge decal: stays live
  const x0 = RX0, x1 = RX1, y0 = RY0, y1 = RY1;
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (getChunk(cx, cy) === null) return;
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
    const c = chunkMap.get(ckey(cx, cy));
    if (c !== undefined && !c.dirty) paintInto(c, i);
  }
  dBake[i] = 1;
}
function rebuild(c, i0) {
  const g = c.g, x0 = c.cx * CHUNK, y0 = c.cy * CHUNK;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.clearRect(0, 0, c.cv.width, c.cv.height);
  for (let k = 0, i = i0; k < dCount; k++, i = i + 1 >= DECAL_CAP ? 0 : i + 1) {
    if (dBake[i] !== 1) continue;
    const h = dSize[i] * 1.42 + 1;
    if (dX[i] + h < x0 || dX[i] - h > x0 + CHUNK || dY[i] + h < y0 || dY[i] - h > y0 + CHUNK) continue;
    paintInto(c, i);
  }
  c.dirty = false;
}

function drawDecals(ctx) {
  const n = dCount, cap = dCap;
  let i0 = dHead - n; if (i0 < 0) i0 += DECAL_CAP;
  bakeFrame++; liveDrawn = 0;
  // ---- chunk cache
  let cache = FX.bakeDecals !== false && SPR !== null && hasM && !cacheBroken;
  if (!cache && DS !== 0) { freeChunks(); DS = 0; }
  if (cache) {
    const sc = Math.sqrt(ba * ba + bb * bb);
    // raster at exactly the camera scale when a chunk is then a whole number of device px (render.js quantises
    // its scale so): the blit is a 1:1 copy at integer offsets, no resampling. Otherwise the nearest bucket.
    const cpx = CHUNK * sc, exact = bb === 0 && sc >= 0.5 && sc <= 3 && Math.abs(cpx - Math.round(cpx)) < 1e-6;
    const ds = exact ? sc : sc <= 1.15 ? 1 : sc <= 1.7 ? 1.5 : 2;
    if (ds !== DS) { freeChunks(); DS = ds; }
    // keep the fade window (+ a batch, so chunks aren't rebuilt for every new decal) live
    if (n >= cap) {
      const oldest = seqNext - n;
      if (oldest + DECAL_FADE > liveSeq) {
        liveSeq = oldest + DECAL_FADE + LIVE_BATCH;
        for (let k = 0, i = i0; k < n && dSeq[i] < liveSeq; k++, i = i + 1 >= DECAL_CAP ? 0 : i + 1) if (dBake[i] === 1) unbake(i);
      }
    }
    for (let k = 0; k < chunkRecs.length; k++) { // chunks on screen now can't be evicted this frame
      const c = chunkRecs[k];
      if (c.inUse && !(c.cx * CHUNK > vx1 || (c.cx + 1) * CHUNK < vx0 || c.cy * CHUNK > vy1 || (c.cy + 1) * CHUNK < vy0)) c.used = bakeFrame;
    }
    // bake in batches (≥ 12 waiting or every ~0.4 s): modifying a chunk canvas forces the browser to flush it
    // before the next blit, so we don't want to touch chunks every frame under sustained fire
    let waiting = 0;
    for (let k = 0, i = i0; k < n; k++, i = i + 1 >= DECAL_CAP ? 0 : i + 1) {
      if (dBake[i] !== 0 || dSeq[i] < liveSeq || dAlpha[i] < 0.02) continue;
      if (dKind[i] === DK_POOL && dAge[i] < POOL_GROW) continue;
      if (outside(dX[i], dY[i], dSize[i] * 1.5)) continue;
      waiting++;
    }
    if (waiting >= 12 || (waiting > 0 && bakeFrame - lastBake >= 24)) {
      lastBake = bakeFrame;
      for (let k = 0, i = i0; k < n; k++, i = i + 1 >= DECAL_CAP ? 0 : i + 1) {
        if (dBake[i] !== 0 || dSeq[i] < liveSeq || dAlpha[i] < 0.02) continue;
        if (dKind[i] === DK_POOL && dAge[i] < POOL_GROW) continue;
        if (outside(dX[i], dY[i], dSize[i] * 1.5)) continue;
        bake(i);
        if (cacheBroken) { freeChunks(); DS = 0; cache = false; break; } // no chunk canvases: draw everything live
      }
    }
  }
  if (cache) {
    ctx.globalAlpha = 1;
    const cw = CHUNK * DS;
    for (let k = 0; k < chunkRecs.length; k++) {
      const c = chunkRecs[k];
      if (!c.inUse || c.used !== bakeFrame) continue; // off screen
      if (c.dirty) rebuild(c, i0);
      ctx.drawImage(c.cv, CH_PAD, CH_PAD, cw, cw, c.cx * CHUNK, c.cy * CHUNK, CHUNK, CHUNK);
    }
  }
  // ---- live decals. pass 0: rotated ones (pools, sprays, scuffs, scorch) with a composed transform each;
  // pass 1: tiny round ones (holes, drips, cracks) axis-aligned under the camera transform
  let lastA = -1;
  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) resetT(ctx);
    for (let k = 0, i = i0; k < n; k++, i = i + 1 >= DECAL_CAP ? 0 : i + 1) {
      const kind = dKind[i];
      if (DK_TINY[kind] !== pass || dBake[i] === 1) continue;
      let a = dAlpha[i];
      const room = cap - (n - 1 - k); // 1 for the oldest decal of a full ring
      if (room < DECAL_FADE) a *= room / DECAL_FADE;
      if (a < 0.02) continue;
      let sz = dSize[i];
      if (kind === DK_POOL) { const t = dAge[i] / POOL_GROW; if (t < 1) sz *= 0.22 + 0.78 * (1 - (1 - t) * (1 - t)); }
      const x = dX[i], y = dY[i];
      if (outside(x, y, sz * 1.5)) continue;
      if (a !== lastA) { ctx.globalAlpha = a; lastA = a; }
      liveDrawn++;
      if (SPR !== null) {
        const sp = SPR.decal[kind][dVar[i]];
        const k2 = sz / sp.r;
        if (pass === 0) {
          pushT(ctx, x, y, dCos[i], dSin[i], k2, k2);
          ctx.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, -sp.ox, -sp.oy, sp.sw, sp.sh);
          popT(ctx);
        } else {
          ctx.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, x - sp.ox * k2, y - sp.oy * k2, sp.sw * k2, sp.sh * k2);
        }
      } else {
        ctx.fillStyle = kind <= DK_POOL ? BLOOD : '#0a0f0e';
        ctx.beginPath(); ctx.arc(x, y, kind <= DK_POOL ? sz * 0.6 : sz * 0.4, 0, TAU); ctx.fill();
      }
    }
  }
  resetT(ctx);
}

function drawPuffP(ctx, p, i) {
  const life = p.life[i], max = p.max[i];
  const f = life / max, t = 1 - f;
  const a = p.a0[i] * (t < 0.12 ? t / 0.12 : 1) * f;
  if (a < 0.015) return;
  const s = p.size[i], x = p.x[i], y = p.y[i];
  if (outside(x, y, s)) return;
  ctx.globalAlpha = a;
  if (SPR !== null) {
    const sp = SPR.puff[p.sub[i] * PUFF_VARS + p.vari[i]];
    ctx.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, x - s, y - s, s * 2, s * 2);
  } else {
    ctx.fillStyle = T_COL[p.sub[i]];
    ctx.beginPath(); ctx.arc(x, y, s * 0.7, 0, TAU); ctx.fill();
  }
}

const CASE_HL = [1.15, 1.6, 2.1, 1.7, 1.5]; // half length per casing kind (pistol/smg, rifle, shotgun shell, lump of stone, splinter)
const CASE_W = [1.7, 1.6, 2.5, 2.7, 1.3];
const CASE_COL = ['#b48f47', '#be9a50', '#94352a', '#5d625b', '#c8743c'];
const CASE_N = 5;
const CASE_A = [1, 0.55, 0.25];
function drawGroundParticles(ctx) {
  const p = ground, n = p.n;
  // footstep dust & ripples
  let ripples = 0, items = 0;
  for (let i = 0; i < n; i++) {
    const t = p.type[i];
    if (t === P_GPUFF) drawPuffP(ctx, p, i);
    else if (t === P_RIPPLE) ripples++;
    else items++;
  }
  if (ripples) {
    ctx.strokeStyle = '#d6eae4';
    for (let i = 0; i < n; i++) {
      if (p.type[i] !== P_RIPPLE) continue;
      const f = p.life[i] / p.max[i], x = p.x[i], y = p.y[i], r = p.size[i];
      if (outside(x, y, r)) continue;
      ctx.globalAlpha = p.a0[i] * f;
      ctx.lineWidth = 0.6 + 1.2 * f;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, TAU); ctx.stroke();
    }
  }
  if (!items) return;
  // casings & drops: keys = kind*3 + fade bucket, then the drops (blood, water)
  for (let i = 0; i < n; i++) {
    const t = p.type[i];
    if (t === P_CASING) {
      if (outside(p.x[i], p.y[i], 8)) { KEYS[i] = 255; continue; }
      const l = p.life[i];
      KEYS[i] = p.sub[i] * 3 + (l > 0.8 ? 0 : l > 0.4 ? 1 : 2);
    } else KEYS[i] = t === P_DROP ? CASE_N * 3 + p.sub[i] : 255;
  }
  sortKeys(n, CASE_N * 3 + 2);
  ctx.lineCap = 'butt';
  // shadows (one pass per fade bucket)
  ctx.strokeStyle = '#040807';
  for (let b = 0; b < 3; b++) {
    let any = false;
    ctx.beginPath();
    for (let kind = 0; kind < CASE_N; kind++) {
      const k = kind * 3 + b, st = KSTART[k], en = st + KCNT[k];
      for (let j = st; j < en; j++) {
        const i = ORDER[j], hl = CASE_HL[kind], c = Math.cos(p.rot[i]) * hl, s = Math.sin(p.rot[i]) * hl;
        const x = p.x[i] + 0.7, y = p.y[i] + 0.9;
        ctx.moveTo(x - c, y - s); ctx.lineTo(x + c, y + s); any = true;
      }
    }
    if (!any) continue;
    ctx.globalAlpha = 0.42 * CASE_A[b]; ctx.lineWidth = 2.2; ctx.stroke();
  }
  // bodies
  for (let kind = 0; kind < CASE_N; kind++) {
    for (let b = 0; b < 3; b++) {
      const k = kind * 3 + b, st = KSTART[k], en = st + KCNT[k];
      if (st === en) continue;
      ctx.beginPath();
      for (let j = st; j < en; j++) {
        const i = ORDER[j], z = p.z[i], hl = CASE_HL[kind] * (1 + z * 0.02);
        const c = Math.cos(p.rot[i]) * hl, s = Math.sin(p.rot[i]) * hl, x = p.x[i], y = p.y[i] - z * Z_LIFT;
        ctx.moveTo(x - c, y - s); ctx.lineTo(x + c, y + s);
      }
      ctx.strokeStyle = CASE_COL[kind]; ctx.lineWidth = CASE_W[kind]; ctx.globalAlpha = CASE_A[b]; ctx.stroke();
      if (kind === 2) { // brass head of shotgun shells
        ctx.beginPath();
        for (let j = st; j < en; j++) {
          const i = ORDER[j], z = p.z[i], hl = CASE_HL[2] * (1 + z * 0.02);
          const c = Math.cos(p.rot[i]) * hl, s = Math.sin(p.rot[i]) * hl, x = p.x[i], y = p.y[i] - z * Z_LIFT;
          ctx.moveTo(x + c * 0.45, y + s * 0.45); ctx.lineTo(x + c, y + s);
        }
        ctx.strokeStyle = '#c4a058'; ctx.stroke();
      }
    }
  }
  // drops in flight: blood, water
  ctx.lineCap = 'round';
  const DROP = CASE_N * 3;
  for (let k = DROP; k <= DROP + 1; k++) {
    if (!KCNT[k]) continue;
    ctx.beginPath();
    const st = KSTART[k], en = st + KCNT[k];
    for (let j = st; j < en; j++) {
      const i = ORDER[j], x = p.x[i], y = p.y[i] - p.z[i] * Z_LIFT;
      ctx.moveTo(x - p.vx[i] * 0.02, y - p.vy[i] * 0.02 + p.vz[i] * 0.01); ctx.lineTo(x, y);
    }
    ctx.strokeStyle = k === DROP ? S_COL[S_BLOOD] : S_COL[S_WATER]; ctx.lineWidth = k === DROP ? 1.5 : 1.2;
    ctx.globalAlpha = k === DROP ? 0.9 : 0.75; ctx.stroke();
  }
}

function drawAir(ctx) {
  if (!ctx || typeof ctx.save !== 'function') return;
  if (!sprTried) buildSprites();
  readView(ctx);
  ctx.save();
  try {
    const p = air, n = p.n;
    // 1) puffs (normal blending)
    for (let i = 0; i < n; i++) if (p.type[i] === P_PUFF) drawPuffP(ctx, p, i);
    // 2) streaks grouped by class & bucket
    let streaks = 0;
    for (let i = 0; i < n; i++) {
      if (p.type[i] !== P_STREAK || outside(p.x[i], p.y[i], 12)) { KEYS[i] = 255; continue; }
      const f = p.life[i] / p.max[i];
      const cls = p.sub[i];
      KEYS[i] = cls * 3 + (cls === S_HOT ? (f > 0.65 ? 0 : f > 0.3 ? 1 : 2) : (f > 0.66 ? 0 : f > 0.33 ? 1 : 2));
      streaks++;
    }
    ctx.lineCap = 'round';
    if (streaks) { sortKeys(n, S_COUNT * 3); drawStreaks(ctx, false); }
    // 3) additive section: flashes, tracers, hot sparks
    ctx.globalCompositeOperation = 'lighter';
    if (fN) drawFlashes(ctx);
    if (tN) drawTracers(ctx);
    ctx.lineCap = 'round';
    if (streaks) drawStreaks(ctx, true);
    ctx.globalCompositeOperation = 'source-over';
    // 4) floating text
    if (xN && FX.separateText !== true) drawTexts(ctx);
  } catch (e) { warn(e); }
  ctx.restore();
}

function streakPath(ctx, p, st, en, len) {
  for (let j = st; j < en; j++) {
    const i = ORDER[j], x = p.x[i], y = p.y[i];
    let dx = p.vx[i] * len, dy = p.vy[i] * len;
    if (dx * dx + dy * dy < 0.36) { dx = 0.6; dy = 0; }
    ctx.moveTo(x - dx, y - dy); ctx.lineTo(x, y);
  }
}
function drawStreaks(ctx, hot) {
  const p = air;
  for (let cls = 0; cls < S_COUNT; cls++) {
    if ((cls === S_HOT) !== hot) continue;
    for (let b = 0; b < 3; b++) {
      const k = cls * 3 + b, st = KSTART[k], en = st + KCNT[k];
      if (st === en) continue;
      ctx.beginPath();
      streakPath(ctx, p, st, en, S_LEN[cls]);
      if (hot) {
        ctx.strokeStyle = HOT_COL[b];
        ctx.globalAlpha = 0.22 * HOT_A[b]; ctx.lineWidth = HOT_GW[b]; ctx.stroke();
        ctx.globalAlpha = HOT_A[b]; ctx.lineWidth = HOT_W[b]; ctx.stroke();
      } else {
        ctx.strokeStyle = S_COL[cls]; ctx.lineWidth = S_W[cls]; ctx.globalAlpha = BUCKET_A[b]; ctx.stroke();
      }
    }
  }
}

function drawFlashes(ctx) {
  if (SPR === null) {
    ctx.fillStyle = '#ffd9a0';
    for (let i = 0; i < fN; i++) {
      const t = 1 - fLife[i] / fMax[i], R = fHalo[i];
      ctx.globalAlpha = 0.8 * (1 - t * 0.5);
      ctx.beginPath(); ctx.arc(fX[i] + fC[i] * R * 0.2, fY[i] + fS[i] * R * 0.2, R * 0.35, 0, TAU); ctx.fill();
    }
    return;
  }
  const h = SPR.halo;
  for (let i = 0; i < fN; i++) { // soft halos, drawn with the camera transform
    const st = fStyle[i];
    if ((!Q.halo && st <= W_LAST) || st === FS_RING) continue;
    const t = 1 - fLife[i] / fMax[i], R = fHalo[i] * (1 + t * 0.35);
    const off = st <= W_LAST ? R * 0.3 : 0, x = fX[i] + fC[i] * off, y = fY[i] + fS[i] * off;
    if (outside(x, y, R)) continue;
    ctx.globalAlpha = (st <= W_LAST ? 0.55 : 0.7) * (1 - t * (st >= FS_BALL ? 0.95 : 0.5));
    ctx.drawImage(ATLAS, h.sx, h.sy, h.sw, h.sh, x - R, y - R, R * 2, R * 2);
  }
  for (let i = 0; i < fN; i++) { // flame cones / ricochet stars, each with its own transform
    const st = fStyle[i];
    if (st === FS_IMPACT) continue;
    const x = fX[i], y = fY[i];
    if (outside(x, y, st >= FS_BALL ? fKx[i] * 1.2 : 48)) continue;
    const t = 1 - fLife[i] / fMax[i];
    if (st >= FS_BALL) { resetT(ctx); drawBlast(ctx, i, st, t); continue; }
    ctx.globalAlpha = 1 - t * 0.5;
    if (st <= W_LAST) {
      const sp = SPR.flash[st][fVar[i]];
      pushT(ctx, x, y, fC[i], fS[i], fKx[i] * (1 + t * 0.25) / SR, fKy[i] / SR);
      ctx.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, -sp.ox, -sp.oy, sp.sw, sp.sh);
    } else {
      const sp = SPR.ping, k = fKx[i] * (1 - t * 0.4) * 0.45;
      pushT(ctx, x, y, fC[i], fS[i], k, k);
      ctx.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, -sp.ox, -sp.oy, sp.sw, sp.sh);
    }
    popT(ctx);
  }
  resetT(ctx);
}

/** Fireball or pressure ring of an explosion ('lighter' is on): out fast, then slower while it fades. */
function drawBlast(ctx, i, st, t) {
  const x = fX[i], y = fY[i], e = 1 - (1 - t) * (1 - t) * (1 - t);
  if (st === FS_RING) {
    const r = fKx[i] * (0.18 + 0.82 * e);
    ctx.strokeStyle = '#ffe9c4';
    ctx.globalAlpha = 0.16 * (1 - t); ctx.lineWidth = 10 * (1 - t) + 2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 0.5 * (1 - t); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    return;
  }
  const sp = st === FS_BALLW ? SPR.ballw : SPR.ball, r = fKx[i] * (0.45 + 0.65 * e);
  pushT(ctx, x, y, Math.cos(fVar[i] * 1.7 + i), Math.sin(fVar[i] * 1.7 + i), 1, 1);
  ctx.globalAlpha = 1 - t * t;
  ctx.drawImage(ATLAS, sp.sx, sp.sy, sp.sw, sp.sh, -r, -r, 2 * r, 2 * r);
  popT(ctx);
}

const T_MUL = [0.1, 0.26, 0.46, 0.72, 1]; // tail → head alpha steps for long tracers
const T_BA = [0.18, 0.42, 0.68, 1];   // bucket alphas
function tbucket(a) { return a >= 0.8 ? 3 : a >= 0.55 ? 2 : a >= 0.3 ? 1 : a >= 0.06 ? 0 : -1; }
function drawTracers(ctx) {
  ctx.lineCap = 'butt'; // round caps would double up at segment joints in additive mode
  for (let i = 0; i < tN; i++) tDone[i] = 0;
  for (let first = 0; first < tN; first++) {
    if (tDone[first]) continue;
    const col = tCol[first];
    ctx.strokeStyle = col;
    for (let b = 0; b < 4; b++) {
      let any = false;
      ctx.beginPath();
      for (let i = first; i < tN; i++) {
        if (tDone[i] || tCol[i] !== col) continue;
        const f = tLife[i] / tMax[i] * tInt[i];
        const x0 = tX0[i], y0 = tY0[i], x1 = tX1[i], y1 = tY1[i];
        if (Math.max(x0, x1) < vx0 || Math.min(x0, x1) > vx1 || Math.max(y0, y1) < vy0 || Math.min(y0, y1) > vy1) continue;
        if (tLen[i] < 90) {
          if (tbucket(f) === b) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); any = true; }
        } else {
          const dx = (x1 - x0) / 5, dy = (y1 - y0) / 5;
          for (let pc = 0; pc < 5; pc++) {
            if (tbucket(f * T_MUL[pc]) !== b) continue;
            ctx.moveTo(x0 + dx * pc, y0 + dy * pc); ctx.lineTo(x0 + dx * (pc + 1), y0 + dy * (pc + 1)); any = true;
          }
        }
      }
      if (!any) continue;
      ctx.globalAlpha = T_BA[b] * 0.24; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.globalAlpha = T_BA[b]; ctx.lineWidth = 1.15; ctx.stroke();
    }
    for (let i = first; i < tN; i++) if (tCol[i] === col) tDone[i] = 1;
  }
}

function drawTexts(ctx) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0b1110'; ctx.lineWidth = 3;
  let lastFont = -1;
  for (let i = 0; i < xN; i++) {
    const t = 1 - xLife[i] / xMax[i];
    const e = 1 - (1 - t) * (1 - t);
    const x = xX[i], y = xY[i] - 22 * e;
    if (outside(x, y, 80)) continue;
    const a = t < 0.7 ? 1 : (1 - t) / 0.3;
    const pop = t < 0.1 ? 1.35 - t * 3.5 : 1;
    if (xSize[i] !== lastFont) { lastFont = xSize[i]; ctx.font = fontFor(lastFont); }
    pushT(ctx, x, y, 1, 0, pop, pop);
    ctx.globalAlpha = a * 0.8; ctx.strokeText(xStr[i], 0, 0);
    ctx.globalAlpha = a; ctx.fillStyle = xCol[i]; ctx.fillText(xStr[i], 0, 0);
    popT(ctx);
  }
  resetT(ctx);
}

function drawText(ctx) {
  if (!ctx || typeof ctx.save !== 'function' || !xN) return;
  readView(ctx);
  ctx.save();
  try { drawTexts(ctx); } catch (e) { warn(e); }
  ctx.restore();
}

/* ================================================================ misc API */

function reset() {
  air.n = 0; ground.n = 0; fN = 0; tN = 0;
  for (let i = 0; i < xN; i++) xStr[i] = '';
  xN = 0;
  dHead = 0; dCount = 0;
  releaseChunks();
  for (let k = 0; k < LIGHT_CAP; k++) LP[k].on = false;
  lights.length = 0;
  trauma = 0; kickX = 0; kickY = 0; shakeT = 0; frameImpacts = 0;
  SHK.x = 0; SHK.y = 0; SHK.r = 0;
  TR_D.fill(0); mapRef = null;
}

const STATS = { particles: 0, air: 0, ground: 0, decals: 0, flashes: 0, tracers: 0, texts: 0, lights: 0, trauma: 0, quality: 'high', sprites: false, chunks: 0, liveDecals: 0 };
function stats() {
  STATS.air = air.n; STATS.ground = ground.n; STATS.particles = air.n + ground.n; STATS.decals = dCount;
  STATS.flashes = fN; STATS.tracers = tN; STATS.texts = xN; STATS.lights = lights.length; STATS.trauma = trauma;
  STATS.quality = Q.name; STATS.sprites = SPR !== null; STATS.chunks = chunkMap.size; STATS.liveDecals = liveDrawn;
  return STATS;
}

function setQuality(level) {
  const key = typeof level === 'string' ? level : level && typeof level.quality === 'string' ? level.quality : 'high';
  Q = QUALITY[key] || QUALITY.high;
  dCap = Q.decals;
  if (dCount > dCap) dCount = dCap;
  freeChunks();
}

function bindEvents(on) {
  if (typeof on !== 'function') return () => {};
  const offs = [];
  const sub = (type, fn) => { try { const o = on(type, fn); if (typeof o === 'function') offs.push(o); } catch (_) { /* ignore */ } };
  sub('shot', (e) => {
    if (!e) return;
    muzzle(e.x, e.y, e.ang, e.wclass);
    const a = e.a;
    if (a && fin(a.x) && fin(a.y)) casing(a.x + (e.x - a.x) * 0.35, a.y + (e.y - a.y) * 0.35, e.ang, e.wclass);
    if (a && a.kind === 'player' && !a.remote) shake((fin(e.kick) ? e.kick : 0.2) * 0.55, e.ang);
  });
  sub('impact', (e) => {
    if (!e) return;
    const b = e.b;
    if (b && fin(b.x) && fin(b.y)) tracer(b.x, b.y, e.x, e.y, b.color, b.wclass === 'shotgun' ? PELLET_TRACER : 1);
    impact(e.x, e.y, e.ang, e.surface, e.nx, e.ny, b && b.wclass === 'shotgun' ? 0.45 : 1);
  });
  sub('hit', (e) => {
    if (!e) return;
    if (e.blocked) impact(e.x, e.y, e.ang, e.zone === 'head' ? 'helmet' : 'armor');
    else {
      blood(e.x, e.y, e.ang, clamp((fin(e.dmg) ? e.dmg : 30) / 36, 0.3, 1.4));
      if (e.armored) impact(e.x, e.y, e.ang, e.zone === 'head' ? 'helmet' : 'armor', undefined, undefined, 0.4);
    }
    const t = e.target;
    if (t && t.kind === 'player' && !t.remote) shake(clamp(0.22 + (fin(e.dmg) ? e.dmg : 20) / 90, 0.2, 0.75));
    if (FX.dmgText === true && fin(e.dmg) && t && t.kind !== 'player') text(e.x, e.y - 14, Math.round(e.dmg), e.zone === 'head' ? '#ff4d3a' : '#e8e4d8');
  });
  const pool = (e) => {
    const a = e && e.a;
    if (!a || !fin(a.x) || !fin(a.y) || e.fell) return;            // (fell: it has been there since he fell)
    decal('pool', a.x + rr(-3, 3), a.y + rr(-3, 3), rr(0, TAU), rr(14, 19));
  };
  sub('death', pool); sub('fall', pool);
  sub('step', (e) => {
    const a = e && e.a;
    if (!a || !((a.kind === 'player' && !a.remote) || a.seenByPlayer)) return; // never reveal hidden actors
    const mode = e.mode;
    const ang = fin(a.vx) && fin(a.vy) && (a.vx !== 0 || a.vy !== 0) ? Math.atan2(a.vy, a.vx) : a.face;
    dust(e.x, e.y, ang, e.surface, mode === 'sprint' ? 1 : mode === 'sneak' ? 0.25 : 0.6);
  });
  return () => { for (const o of offs) { try { o(); } catch (_) { /* ignore */ } } offs.length = 0; };
}

function trails(bullets) {
  if (!bullets || typeof bullets.length !== 'number') return;
  for (let i = 0; i < bullets.length; i++) {
    const b = bullets[i];
    if (b) tracer(b.px, b.py, b.x, b.y, b.color, b.wclass === 'shotgun' ? PELLET_TRACER : 1);
  }
}

/* ================================================================ public object */

/**
 * FX — particles, decals, dynamic lights and screen shake (SPEC §8).
 * All positions are world px; angles are radians (0 = east, clockwise positive).
 */
export const FX = {
  /** Active dynamic lights for the lighting pass: [{ x, y, r, i (0..1, a flare up to 2.5), color }]. Same array object forever;
   *  rebuilt by update(), and new lights are appended the moment they spawn. Treat as read-only. */
  lights,

  /** Clear every particle, decal, light, text and shake state (call at raid start / exit). */
  reset,
  /** Advance all effects by dt seconds (clamped to 0.1). Call once per rendered frame. */
  update,
  /** Ground pass in world coordinates: decals (blood, holes, scuffs, scorch), footstep dust, ripples, casings. */
  drawGround,
  /** Air pass in world coordinates: smoke/dust/mist puffs, chips, muzzle flashes, tracers, sparks, floating text. */
  drawAir,
  /** Floating text only (use with FX.separateText = true to draw text above fog/lighting). */
  drawText,

  /** Muzzle flash cone + core + halo, a 1–3 frame light (r 150–240), smoke wisps. (x,y) = muzzle tip, ang = aim.
   *  Optional 5th arg hush: 1 = flash hider (short flame, half the light), 2 = silencer (no flame, a breath of gas). A 6th, dawn: a warm light that stays for a moment. */
  muzzle,
  /** A thrown thing goes off: (kind, x, y, r, near 0..1, surface). frag | flash | fire | smoke | gas | flare. */
  boom,
  /** A thrown thing hits the ground: (x, y, surface). */
  bounce,
  /** One crack of a decoy: (x, y). */
  pop,
  /** Somebody burns or breathes gas: (x, y, kind). */
  burn,
  /** Work at a lock: (x, y, phase, way) of the event 'unlock'. */
  pry,
  dig,
  /** Once per frame with the raid: sparks and smoke of what burns, blood trails of the wounded. */
  world,
  /** Fading bright streak, tail (x0,y0) → head (x1,y1). Call once per bullet per frame with its previous and
   *  current position (see FX.trails), or once from muzzle to impact for an instant tracer.
   *  Optional 6th arg intensity 0.05..1 (FX.trails uses 0.4 for shotgun pellets). */
  tracer,
  /**
   * Bullet impact. ang = bullet travel direction. surface: 'concrete'|'wall'|'brick'|'metal'|'wood'|'glass'|
   * 'water'|'dirt'|'gravel'|'grass'|'flesh'|'armor'|'helmet' (or a map legend char). Optional normal (nx,ny)
   * vector — or a single normal angle in nx — reflects the debris; power 0.1..2 scales particle counts.
   * Leaves a bullet-hole / crack / scuff decal unless FX.autoDecals === false.
   * @param {number} x @param {number} y @param {number} ang @param {string} surface
   * @param {number} [nx] @param {number} [ny] @param {number} [power]
   */
  impact,
  /** Blood: a little dark-red mist, a few drops that land as small decals and a spray decal. amount ~0..2. */
  blood,
  /** Eject a casing to the right of the aim; it arcs, bounces, settles and fades (brass; red shell for shotguns). */
  casing,
  /** Add a decal. kind: 'blood'|'drip'|'pool' (grows)|'hole'|'hole_metal'|'hole_wood'|'scuff'|'scorch'|'crack'.
   *  size = half-extent in px (defaults per kind). Ring of 300; the oldest fade out. */
  decal,
  /** Water splash: ripples, droplets and spray. Optional power 0.1..2. */
  splash,
  /** Footstep dust kicked behind ang (movement dir). Optional surface (map step surface) and mag 0..1.5. */
  dust,
  /** Add trauma (0..1, accumulates, decays to 0 in ~0.4 s). Optional ang adds a short camera kick along ang. */
  shake,
  /** Current shake offset in screen px {x, y, r} (|x|,|y| ≤ ~10 + kick; r = roll in rad). Same object each call. */
  getShake,
  /** Floating text that pops, rises and fades (~1 s). color = CSS color (default bone), size = px (default 13). */
  text,
  /** The burning red hand flare beside the supply crate: call every frame with dt. Optional power 0..1 (dying down) and
   *  seen (in the player's sight, not behind a wall or fog). */
  flare,

  // ---- extras ----
  /** Reseed the visual PRNG (reproducible effects for tests / screenshots). */
  seed(n) { rs = (fin(n) ? (n >>> 0) : 0) || 0x2f6b1d35; for (let k = 0; k < 4; k++) rnd(); },
  /** 'low'|'med'|'high' (profile.settings.quality): particle counts, smoke, footstep dust, decal budget. */
  setQuality,
  /** Build the sprite atlas now (~5–10 ms once) instead of on the first draw, e.g. while a raid loads.
   *  Returns true when sprites are available (false → primitive fallback drawing). */
  prewarm() { if (!sprTried) buildSprites(); return !!SPR; },
  /** The canvases may be blank (iOS throws them away in the background): atlas and decals are painted again with the next draw. */
  forget() { sprTried = false; freeChunks(); DS = 0; },
  /** Optional solid test (x, y) => bool so casings bounce off walls instead of landing on them. null to clear. */
  setCollider(fn) { collider = typeof fn === 'function' ? fn : null; },
  /** One tracer per live bullet ({px,py,x,y,color}); call once per frame after bullets move. */
  trails,
  /** Subscribe to the core event bus (pass `on` from core/events.js): shot, impact, hit, death, step.
   *  Returns an unsubscribe function. Bullet trails still need FX.trails(raid.bullets) each frame. */
  bindEvents,
  /** Counts for debug overlays (same object each call): { particles, air, ground, decals, flashes, tracers, texts,
   *  lights, trauma, quality, sprites, chunks (decal cache canvases in use), liveDecals (drawn individually last frame) }. */
  stats,
  /** Leave decals automatically from impact()/blood() (default true). */
  autoDecals: true,
  /** Cache settled decals in small world-space chunk canvases (default true; ~40 × 0.15–0.3 MB max).
   *  Turn off to draw every decal individually (debugging / very low memory). */
  bakeDecals: true,
  /** When true drawAir() skips floating text; draw it later with FX.drawText(ctx). */
  separateText: false,
  /** Screen-shake multiplier 0..2 (accessibility setting; 0 disables). */
  shakeScale: 1,
  /** bindEvents only: show damage numbers on hit enemies. */
  dmgText: false,
  /** Capacities, for tests and tooling. */
  CAPS: Object.freeze({ particles: AIR_CAP + GROUND_CAP, air: AIR_CAP, ground: GROUND_CAP, decals: DECAL_CAP, flashes: FLASH_CAP, tracers: TRACER_CAP, texts: TEXT_CAP, lights: LIGHT_CAP }),
  DECAL_KINDS: Object.freeze(DK_NAMES.slice()),
};

export default FX;
