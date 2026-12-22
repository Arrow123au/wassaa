// FOGLINE — js/render/soft.js: small helpers for soft pictures (alpha sprites, value noise), shared by render.js and haze.js.
// Everything here runs when sprites are built, never per frame (except clamp, sstep and calm).

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Smooth step of x: 0 below 0, 1 above 1. */
export const sstep = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

let mq = null;
try { mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null; } catch (e) { mq = null; }
let forced = null;
/** Does the player want less motion (no strobing, slower fades)? Read live: the setting may change during a raid. */
export const calm = () => (forced != null ? forced : !!(mq && mq.matches));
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
