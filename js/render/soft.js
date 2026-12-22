// FOGLINE — js/render/soft.js: small helpers for soft pictures (alpha sprites, value noise), shared by render.js and haze.js.
// Everything here runs when sprites are built, never per frame (except clamp, sstep and calm).

const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Smooth step of x: 0 below 0, 1 above 1. */
export const sstep = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

let mq = null;
try { mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null; } catch (e) { mq = null; }
let less = !!(mq && mq.matches), heard = false;
try { if (mq && mq.addEventListener) { mq.addEventListener('change', (e) => { less = e.matches; }); heard = true; } } catch (e) { heard = false; }
let forced = null;
/** Does the player want less motion (no strobing, slower fades)? Read live: the setting may change during a raid. */
export const calm = () => (forced != null ? forced : heard ? less : !!(mq && mq.matches));
/** Test pages: true / false instead of the device setting, null = back to it. */
export const setCalm = (v) => { forced = v; };

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w | 0);
  c.height = Math.max(1, h | 0);
  return c;
}

/** Alpha sprite w×h in one colour: fn(r, dx, dy) → 0..1, dx dy in -1..1 across the sprite, r their distance from the centre. */
export function alphaSprite(w, fn, r, g, b, h = w) {
  const c = makeCanvas(w, h), x2 = c.getContext('2d');
  const img = x2.createImageData(w, h), d = img.data, hw = w / 2, hh = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - hw) / hw, dy = (y + 0.5 - hh) / hh;
      const a = fn(Math.sqrt(dx * dx + dy * dy), dx, dy);
      const i = (y * w + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a <= 0 ? 0 : a >= 1 ? 255 : a * 255;
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}

export function hash2(ix, iy, s) {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
export function fbm(x, y, s, oct = 4) {
  let v = 0, amp = 0.5, f = 1, sum = 0;
  for (let o = 0; o < oct; o++) { v += amp * vnoise(x * f, y * f, s + o * 17); sum += amp; amp *= 0.5; f *= 2.03; }
  return v / sum;
}

/* ---------------------------------------------------------------- ink: hashes, colours and paths of the drawn things */
export function hashInt(x, y, s) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x632be5ab, 0x165667b1) ^ Math.imul((s | 0) + 0x5bd1e995, 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
export function strHash(s) {
  if (typeof s === 'number') return hashInt(s | 0, 7, 3);
  s = s == null ? '' : String(s);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h ^ (h >>> 15)) >>> 0;
}

// colours as '#rrggbb' (when something is painted into a cache, never per frame)
export function hex2(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function rgbHex(r, g, b) {
  const c = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
  return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1);
}
export function mix(a, b, t) { const A = hex2(a), B = hex2(b); return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
export function mul(a, k) { const A = hex2(a); return rgbHex(A[0] * k, A[1] * k, A[2] * k); }
export function desat(a, t) {
  const A = hex2(a), l = A[0] * 0.3 + A[1] * 0.59 + A[2] * 0.11;
  return rgbHex(A[0] + (l - A[0]) * t, A[1] + (l - A[1]) * t, A[2] + (l - A[2]) * t);
}
export function rgba(hex, a) { const A = hex2(hex); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }

/** Rounded-rect sub-path (no ctx.roundRect: older iOS Safari lacks it). */
export function rr(g, x, y, w, h, r) {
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
export function fillCirc(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
