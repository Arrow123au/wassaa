// Shared math / random helpers. No DOM access here (safe to import from node tests).

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const dist2 = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay; return dx * dx + dy * dy; };
export const dist = (ax, ay, bx, by) => Math.sqrt(dist2(ax, ay, bx, by));
/** Wrap angle to (-PI, PI]. */
export const wrapAngle = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
/** Signed smallest difference b - a. */
export const angleDiff = (a, b) => wrapAngle(b - a);
/** Move angle a toward b by at most step radians. */
export const turnToward = (a, b, step) => { const d = angleDiff(a, b); return Math.abs(d) <= step ? b : a + Math.sign(d) * step; };
/** 1234567 → '1,234,567', as toLocaleString does here; its first call takes a slow phone a sixth of a second. */
export const fmt = (n) => { const r = Math.round(n || 0); return (r < 0 ? '-' : '') + String(Math.abs(r)).replace(/\B(?=(\d{3})+$)/g, ','); };
export const fmtTime = (s) => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60); const r = s % 60; return m + ':' + String(r).padStart(2, '0'); };

/**
 * Seeded RNG (mulberry32). Returns a function rng() -> [0,1) with helpers:
 * rng.int(a,b) inclusive, rng.range(a,b) float, rng.pick(arr), rng.chance(p),
 * rng.weighted([[value, weight], ...]), rng.shuffle(arr) (in place), rng.seed
 */
export function makeRng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  const rng = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.seed = seed >>> 0;
  // Restore the exact next draw (also when the internal state is zero).
  rng.checkpoint = () => { const at = s; return () => { s = at; }; };
  rng.int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  rng.range = (a, b) => a + rng() * (b - a);
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  rng.chance = (p) => rng() < p;
  rng.weighted = (entries) => {
    let total = 0;
    for (const e of entries) total += e[1];
    let r = rng() * total;
    for (const e of entries) { r -= e[1]; if (r < 0) return e[0]; }
    return entries.length ? entries[entries.length - 1][0] : undefined;
  };
  rng.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  return rng;
}

/**
 * The own row of the nth thing of a raid: it hangs on the seed and on n alone, never on what has been rolled before. So it is the
 * same on every page of a raid that several people play, and nobody's luck moves anybody else's.
 */
export const rowOf = (seed, n) => makeRng((seed ^ Math.imul(n, 0x9e3779b1)) >>> 0);

let _uid = 0;
/** Short unique id (unique within a session; prefixed with a time-based salt for saves). */
const _salt = (Date.now() % 1679616).toString(36);
export const uid = (p = 'i') => p + _salt + (++_uid).toString(36);

/** Escape text for safe insertion into HTML strings. */
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
