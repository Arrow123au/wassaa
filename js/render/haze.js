// FOGLINE — js/render/haze.js
//
// What hangs in the air: smoke that hides, gas, light caught by the fog, people seen only by their warmth, and the
// white-out after a flash. render.js calls it while it paints the fog buffer (a quarter of the pixels or fewer, above
// the game canvas, enlarged by the browser): everything here is soft and cheap and lies over people and ground.
//
//   start(f, fs, fx, fy, x0, y0, x1, y1)   this frame's buffer, its world transform and the world rect in view
//   eye(p, R)                               who looks (position, facing) and how far
//   drawCloudsBehind / drawClouds           smoke (with the dark behind it) and gas: the part walls hide / the part in sight
//   drawShaft / shaftGlow / shaftAt         the beam of a lamp: thins the fog, lights it, lights the ground / how much of it falls on a spot
//   glimpseHole(a, k) / drawGlimpse(...)    somebody beyond the sight on whom such a light falls: gap in the fog / dark outline on lit ground
//   warmHole(a) / drawWarm(g, a, t)         a person seen by a thermal device: gap in fog and smoke / glowing shape
//   drawBlind(b, w, h)                      raid.blind: white, then the picture comes back in patches
//
// Shapes and movement of a cloud follow from its id and the time, there is no state. Nothing is allocated per frame.
import { VISION } from '../config.js';
import { alphaSprite, calm, clamp, fbm, hash2, makeCanvas, sstep } from './soft.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const CONE = ((VISION && VISION.coneDeg) || 115) * 0.5 * DEG;
const PERI = (VISION && VISION.peripheral) || 90;
const SEE_NEAR = 52;                       // px a person inside smoke still sees (throw.js smoked)
const CORE = 0.894;                        // share of a cloud's radius that hides (sqrt 0.8, throw.js smoked)
const LAMP_HALF = 15 * DEG;                // half angle of the lamp's beam in the sprite

/** Colours of a cloud: [light side, dark side, body]. */
const TINTS = {
  white: [[190, 197, 190], [92, 103, 98], [138, 148, 142]],
  orange: [[212, 146, 88], [104, 60, 34], [158, 100, 58]],
  green: [[144, 172, 134], [58, 80, 57], [100, 127, 95]],
  black: [[84, 89, 88], [20, 25, 25], [46, 52, 51]],
  gas: [[190, 194, 108], [92, 100, 44], [146, 152, 76]],
};
const SMOKE_OF = { th_smoke_orange: 'orange', th_smoke_green: 'green', th_smoke_black: 'black' };
const css = (c) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';

/* ------------------------------------------------------------------------------------------ sprites */
const PUFF = 64;
let maps = null;                           // [{ a, l }]: alpha and light of the three billow shapes, coloured per tint
let sets = Object.create(null);            // tint → { puffs, body, midCss }
let SP = null;

function buildMaps() {
  maps = [];
  for (let k = 1; k <= 3; k++) {
    const a = new Float32Array(PUFF * PUFF), l = new Float32Array(PUFF * PUFF);
    for (let y = 0; y < PUFF; y++) {
      for (let x = 0; x < PUFF; x++) {
        const ex = (x + 0.5) / PUFF * 2 - 1, ey = (y + 0.5) / PUFF * 2 - 1, r = Math.sqrt(ex * ex + ey * ey);
        const i = y * PUFF + x;
        if (r >= 1) continue;
        const rim = 0.66 + 0.62 * (fbm(ex * 1.7 + k * 5.3, ey * 1.7 + k * 2.9, k * 37, 3) - 0.5);
        const m = fbm(ex * 2.9 + 9, ey * 2.9 + k * 3.1, k * 53, 3);
        a[i] = (1 - sstep((r - rim + 0.2) / 0.36)) * (0.7 + 0.3 * m) * (1 - sstep((r - 0.86) / 0.14));
        l[i] = clamp(0.52 - (ex * 0.42 + ey * 0.62) * 0.62 + (m - 0.5) * 1.5, 0, 1);
      }
    }
    maps.push({ a, l });
  }
}

function setOf(name) {
  let s = sets[name];
  if (s) return s;
  if (!maps) buildMaps();
  const [hi, lo, mid] = TINTS[name];
  const puffs = [];
  for (let k = 0; k < 3; k++) {
    const c = makeCanvas(PUFF, PUFF), x2 = c.getContext('2d'), img = x2.createImageData(PUFF, PUFF), d = img.data, m = maps[k];
    for (let i = 0; i < PUFF * PUFF; i++) {
      const l = m.l[i];
      d[4 * i] = lo[0] + (hi[0] - lo[0]) * l; d[4 * i + 1] = lo[1] + (hi[1] - lo[1]) * l; d[4 * i + 2] = lo[2] + (hi[2] - lo[2]) * l;
      d[4 * i + 3] = m.a[i] * 255;
    }
    x2.putImageData(img, 0, 0);
    puffs.push(c);
  }
  s = sets[name] = { puffs, body: alphaSprite(64, (r) => 1 - sstep((r - 0.66) / 0.34), mid[0], mid[1], mid[2]), midCss: css(mid) };
  return s;
}

/** Light of a beam at an angle th from its middle and at the share l of its length: soft sides, thinner with the distance. */
const lobe = (th, l) => (1 - sstep((th - LAMP_HALF * 0.45) / (LAMP_HALF * 0.75))) * (1 - sstep((l - 0.12) / 0.88)) * Math.min(1, l / 0.05);
/** The beam of a lamp pointing east: apex at the left edge. */
function shaftAlpha(r, dx, dy) {
  const x = (dx + 1) / 2, y = dy * Math.tan(LAMP_HALF + 5 * DEG);
  return x <= 0 ? 0 : lobe(Math.abs(Math.atan2(y, x)), Math.sqrt(x * x + y * y));
}
/** How much of a beam (apex bx, by, direction ang, length len in px) falls on a spot: 0..1, the same shape as its picture. */
export function shaftAt(bx, by, ang, len, x, y) {
  const dx = x - bx, dy = y - by, l = Math.sqrt(dx * dx + dy * dy) / len;
  if (!(l < 1)) return 0;
  let th = Math.abs(Math.atan2(dy, dx) - ang) % TAU;
  if (th > Math.PI) th = TAU - th;
  return lobe(th, l);
}

/** A warm body from above, facing east: head hottest, then shoulders and arms; the weapon in the hands is cold. */
function warmPicture() {
  const n = 72, c = makeCanvas(n, n), g = c.getContext('2d'), img = g.createImageData(n, n), d = img.data;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = (x + 0.5 - n / 2) / 1.8, py = (y + 0.5 - n / 2) / 1.8;   // world px from the body's centre
      const torso = 1 - Math.sqrt((px + 1.5) * (px + 1.5) / 44 + py * py / 135);
      const head = 1 - Math.sqrt((px - 1.5) * (px - 1.5) + py * py) / 6.6;
      let arm = 0;
      for (const s of [-1, 1]) {
        const ax = 1, ay = 9.5 * s, bx = 13.5, by = 3 * s, vx = bx - ax, vy = by - ay;
        const q = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy), 0, 1);
        arm = Math.max(arm, 1 - Math.hypot(px - ax - vx * q, py - ay - vy * q) / 3.4);
      }
      const h = clamp(Math.max(torso * 0.9, arm * 0.5) + Math.max(0, head) * 1.1 - (px > 4 && Math.abs(py) < 1.2 ? 0.2 : 0), 0, 1);
      // cold edge deep red, then amber, the head almost white
      const r = 150 + 105 * sstep(h / 0.4), gg = 34 + 150 * sstep((h - 0.1) / 0.55) + 56 * sstep((h - 0.6) / 0.4), b = 20 + 30 * sstep(h / 0.5) + 168 * sstep((h - 0.62) / 0.4);
      const i = (y * n + x) * 4;
      d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255 * sstep(h / 0.34);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** The dark outline of a person from above, facing east: head, shoulders, arms and the weapon before them. */
function outline(r, dx, dy) {
  const x = dx * 20, y = dy * 20;                                         // world px from the body's centre
  let h = Math.max(1 - Math.sqrt((x + 1.5) * (x + 1.5) / 46 + y * y / 140), 1 - Math.sqrt((x - 1.5) * (x - 1.5) + y * y) / 7);
  for (let s = -1; s < 2; s += 2) {
    const q = clamp(((x - 1) * 12.5 + (y - 9.5 * s) * -6.5 * s) / 198.5, 0, 1);
    h = Math.max(h, 1 - Math.hypot(x - 1 - 12.5 * q, y - 9.5 * s + 6.5 * s * q) / 3.8);
  }
  if (x > 4 && x < 19) h = Math.max(h, 1 - Math.abs(y - 1) / 2.2);
  return sstep(h / 0.3);
}

export function build() {
  for (const p of kept) p.id = -1;
  try {
    sets = Object.create(null);
    if (!maps) buildMaps();
    setOf('white');
    SP = {
      hole: alphaSprite(64, (r) => 1 - sstep((r - 0.42) / 0.58), 0, 0, 0),
      patch: alphaSprite(64, (r, x, y) => (1 - sstep((r - 0.2) / 0.8)) * (0.6 + 0.4 * fbm(x * 2.2 + 4, y * 2.2 + 7, 5, 3)), 0, 0, 0),
      shaft: alphaSprite(192, shaftAlpha, 236, 238, 214, 96),
      halo: alphaSprite(64, (r) => (r >= 1 ? 0 : Math.pow(1 - r, 1.6)), 255, 138, 52),
      warm: warmPicture(),
      leg: alphaSprite(24, (r) => 1 - sstep((r - 0.3) / 0.7), 214, 74, 30),
      dark: alphaSprite(72, outline, 9, 13, 14),
      foot: alphaSprite(24, (r) => 1 - sstep((r - 0.3) / 0.7), 9, 13, 14),
      lit: alphaSprite(64, (r) => 1 - sstep((r - 0.25) / 0.75), 226, 230, 206),
    };
  } catch (e) { SP = null; }
}

/* ------------------------------------------------------------------------------------------ frame */
let f = null, fs = 1, fx = 0, fy = 0, vx0 = 0, vy0 = 0, vx1 = 0, vy1 = 0;
let px = 0, py = 0, face = 0, R = 560, lite = false;

export function start(ctx, s, ox, oy, x0, y0, x1, y1) { f = ctx; fs = s; fx = ox; fy = oy; vx0 = x0; vy0 = y0; vx1 = x1; vy1 = y1; }
/** Who looks, how far, and whether the device is slow (fewer billows). */
export function eye(p, reach, low) { px = p.x; py = p.y; face = p.face || 0; R = reach; lite = !!low; tick++; }

const world = () => f.setTransform(fs, 0, 0, fs, fx, fy);
const away = (x, y, r) => x + r < vx0 || x - r > vx1 || y + r < vy0 || y - r > vy1;

/** How well the runner sees a spot: 1 in the view cone, half beside and behind, less far out. */
function litAt(x, y) {
  const dx = x - px, dy = y - py, d = Math.sqrt(dx * dx + dy * dy);
  let da = Math.abs(Math.atan2(dy, dx) - face) % TAU;
  if (da > Math.PI) da = TAU - da;
  const cone = Math.max(1 - sstep((da - CONE + 0.14) / 0.28), 1 - sstep((d - PERI) / 50));
  return (0.52 + 0.48 * cone) * (1 - 0.62 * sstep((d - R * 0.72) / (R * 0.45)));
}

/** n billows, the first third large ones in the middle, the others small ones along the rim: they make the outline. */
function billows(c, puffs, n, alpha, spread, size, speed, t, flat) {
  const core = Math.ceil(n * 0.34);
  for (let i = 0; i < n; i++) {
    const h = hash2(c.id, i, 7), h2 = hash2(i, c.id, 13), dir = i & 1 ? 1 : -1, rim = i >= core;
    const q = (rim ? 0.86 + 0.2 * h2 : 0.55 * Math.sqrt((i + 0.4) / core)) * spread * c.r;
    const an = i * 2.39996 + h * 1.4 + t * speed * (0.5 + h2) * dir;
    const x = c.x + Math.cos(an) * q, y = c.y + Math.sin(an) * q;
    const s = c.r * size * (rim ? 0.56 + 0.34 * h : 1.02 + 0.2 * h2) * (1 + 0.06 * Math.sin(t * (0.6 + h) + h2 * 6.3));
    if (away(x, y, s)) continue;
    const a = (h - 0.5) * 1.1 + t * speed * 0.4 * (h2 - 0.5), co = Math.cos(a) * fs, si = Math.sin(a) * fs;
    f.setTransform(co, si, -si, co, fx + x * fs, fy + y * fs);
    f.globalAlpha = alpha * (flat || litAt(x, y));
    f.drawImage(puffs[(i + c.id) % 3], -s, -s, 2 * s, 2 * s);
  }
}

/** 0..1: how much of a cloud there is (it wells up at once and is gone in the last second). */
const body = (c) => Math.min(1, 0.25 + c.t / 0.5) * clamp((c.dur - c.t) / 1.2, 0, 1);

/** The dark behind a cloud, seen from the runner: three fans, each a little narrower, make a soft edge. */
function shade(c, k, dark, reach) {
  const dx = c.x - px, dy = c.y - py, D = Math.sqrt(dx * dx + dy * dy);
  if (D - c.r > reach) return;
  k *= sstep((D - CORE * 0.97 * c.r) / (0.13 * c.r + 6));                  // from inside there is no behind
  if (k <= 0) return;
  const th = Math.atan2(dy, dx), far = reach * 1.5;
  f.fillStyle = dark;
  f.globalAlpha = 0.42 * k;
  for (let i = 0; i < 3; i++) {
    const rr = CORE * c.r * (1.02 - i * 0.07), s = Math.min(0.999, rr / D), b = Math.asin(s), l = Math.sqrt(Math.max(0, D * D - rr * rr));
    const c0 = Math.cos(th - b), s0 = Math.sin(th - b), c1 = Math.cos(th + b), s1 = Math.sin(th + b);
    f.beginPath();
    f.moveTo(px + c0 * l, py + s0 * l);
    f.lineTo(px + c1 * l, py + s1 * l);
    f.lineTo(px + c1 * far, py + s1 * far);
    f.lineTo(px + Math.cos(th) * far * 1.5, py + Math.sin(th) * far * 1.5);
    f.lineTo(px + c0 * far, py + s0 * far);
    f.closePath();
    f.fill();
  }
}

/** One cloud, painted now into f: a soft body and the billows on it. dim: the part a wall hides, only a hint of it. */
function paintCloud(c, s, gas, t, k, slow, flat) {
  const b = c.r * (gas ? 1.06 : 1.04);
  f.setTransform(fs, 0, 0, fs, fx, fy);
  f.globalAlpha = k * (gas ? 0.24 : 0.94) * (flat ? 1 : litAt(c.x, c.y));
  f.drawImage(s.body, c.x - b, c.y - b, 2 * b, 2 * b);
  if (gas) billows(c, s.puffs, lite ? 7 : 11, 0.34 * k, 0.84, 0.6, 0.3 * slow, t, flat);
  else billows(c, s.puffs, lite ? 11 : 17, 0.88 * k, 0.86, 0.56, 0.09 * slow, t, flat);
}

// Clouds roll slowly: each keeps a picture of itself that is painted again every few frames, in turn, and only moved between.
const KEEP = 8, REACH = 1.62, EVERY = 8;
const kept = Array.from({ length: KEEP }, () => ({ id: -1, cx: 0, cv: null, g: null, used: 0, next: 0, r: 1, fs: 0 }));
let tick = 0, painted = -1;
/** The picture of a cloud, or null when it is still growing or all pictures are taken. */
function pictureOf(c, s, gas, t, slow) {
  if (c.t < 0.7) return null;
  let p = null, old = kept[0];
  for (let i = 0; i < KEEP; i++) { if (kept[i].id === c.id && kept[i].cx === c.x) { p = kept[i]; break; } if (kept[i].used < old.used) old = kept[i]; }
  if (!p) { if (old.used >= tick - 1 && old.id !== -1) return null; p = old; p.id = c.id; p.cx = c.x; p.next = 0; }
  p.used = tick;
  if (tick < p.next && p.fs === fs) return p;
  if (p.next && p.fs === fs && painted === tick) return p;                      // one a frame is enough
  const px = Math.ceil(2 * REACH * c.r * fs);
  if (!(px > 2) || px > 1400) return null;
  if (!p.cv) { p.cv = makeCanvas(px, px); p.g = p.cv.getContext('2d'); } else if (p.cv.width < px || p.cv.width > px * 1.5) p.cv.width = p.cv.height = px;
  if (!p.g) return null;
  const n = p.cv.width, F0 = f, x0 = fx, y0 = fy, a0 = vx0, b0 = vy0, a1 = vx1, b1 = vy1;
  p.r = n / 2 / fs; p.fs = fs; p.next = tick + EVERY; painted = tick;
  f = p.g; fx = n / 2 - c.x * fs; fy = n / 2 - c.y * fs; vx0 = vy0 = -1e9; vx1 = vy1 = 1e9;
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, n, n);
  paintCloud(c, s, gas, t, 1, slow, 0);
  f = F0; fx = x0; fy = y0; vx0 = a0; vy0 = b0; vx1 = a1; vy1 = b1;
  return p;
}
function cloud(c, t, dim, slow) {
  const gas = c.kind === 'gas', s = setOf(gas ? 'gas' : SMOKE_OF[c.d && c.d.id] || 'white'), k = body(c) * dim, p = pictureOf(c, s, gas, t, slow);
  if (!p) { paintCloud(c, s, gas, t, k, slow, dim < 1 ? 1 : 0); return; }
  f.setTransform(fs, 0, 0, fs, fx, fy);
  f.globalAlpha = dim < 1 ? Math.min(1, k * 1.35) : k;
  f.drawImage(p.cv, c.x - p.r, c.y - p.r, 2 * p.r, 2 * p.r);
}

/** Does the runner see any of it? (centre and four points on the way to the rim; seen: the renderer's own test) */
function noticed(c, seen) {
  if (c.kind !== 'smoke' && c.kind !== 'gas') return false;
  if (!(c.r > 4) || away(c.x, c.y, c.r * 1.3)) return false;
  const q = c.r * 0.7;
  return (px - c.x) * (px - c.x) + (py - c.y) * (py - c.y) < c.r * c.r || seen(c.x, c.y) || seen(c.x + q, c.y) || seen(c.x - q, c.y) || seen(c.x, c.y + q) || seen(c.x, c.y - q);
}

/**
 * The part of the clouds that walls hide: a dim mass, so that a cloud does not end like cut paper at the edge of sight.
 * Drawn without the clip, before drawClouds. Returns false when there is no cloud to be seen at all.
 */
export function drawCloudsBehind(raid, t, seen) {
  const cs = raid.clouds;
  if (!SP || !cs) return false;
  let any = false;
  const slow = calm() ? 0.35 : 1;
  f.globalCompositeOperation = 'source-over';
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (!noticed(c, seen)) continue;
    any = true;
    cloud(c, t, 0.3, slow);
  }
  f.globalAlpha = 1;
  return any;
}

/** How deep in smoke the runner stands, 0..1: from the middle of a cloud only an arm's length is in sight (clearRound). */
export function depth(raid) {
  const cs = raid.clouds;
  let deep = 0;
  if (cs) for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c.kind !== 'smoke' || !(c.r > 4)) continue;
    const D = Math.sqrt((c.x - px) * (c.x - px) + (c.y - py) * (c.y - py));
    const k = (1 - sstep((D - CORE * 0.97 * c.r) / (0.13 * c.r + 6))) * body(c);
    if (k > deep) deep = k;
  }
  return deep;
}

/**
 * Smoke and gas in sight. Smoke hides (raid.los agrees): what lies behind it is dark. Clip to the lit polygon first.
 * @param {string} dark colour of the unseen @param {number} reach px the sight reaches at most
 */
export function drawClouds(raid, t, dark, reach) {
  if (!SP) return;
  const cs = raid.clouds, n = cs.length, slow = calm() ? 0.35 : 1;
  f.globalCompositeOperation = 'source-over';
  world();
  for (let i = 0; i < n; i++) if (cs[i].kind === 'smoke' && cs[i].r > 4) shade(cs[i], body(cs[i]), dark, reach);
  for (let i = 0; i < n; i++) {
    const c = cs[i], gas = c.kind === 'gas';
    if ((!gas && c.kind !== 'smoke') || !(c.r > 4) || away(c.x, c.y, c.r * 1.3)) continue;
    cloud(c, t, 1, slow);
    if (gas) {                                                              // in the middle of it the whole view turns yellow
      const D = Math.sqrt((c.x - px) * (c.x - px) + (c.y - py) * (c.y - py)), v = (1 - sstep((D - c.r * 0.7) / (c.r * 0.4))) * body(c);
      if (v > 0.01) { f.setTransform(1, 0, 0, 1, 0, 0); f.globalAlpha = 0.16 * v; f.fillStyle = setOf('gas').midCss; f.fillRect(0, 0, 1e4, 1e4); }
    }
  }
  f.globalAlpha = 1;
}

/** From inside a cloud: the arm's length round the runner stays clear. Call it outside of the clip. */
export function clearRound(k) {
  if (!SP || !(k > 0)) return;
  world();
  f.globalCompositeOperation = 'destination-out';
  f.globalAlpha = 0.94 * k;
  const r = SEE_NEAR * 1.7;
  f.drawImage(SP.hole, px - r, py - r, 2 * r, 2 * r);
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 1;
}

/** A soft gap in fog and dark (k 0..1), so that something small under it is not overlooked. */
export function thin(x, y, r, k) {
  if (!SP || away(x, y, r)) return;
  world();
  f.globalCompositeOperation = 'destination-out';
  f.globalAlpha = k;
  f.drawImage(SP.hole, x - r, y - r, 2 * r, 2 * r);
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 1;
}

/* ------------------------------------------------------------------------------------------ lamps */
/** The beam in the fog: the dark gives way (cut: how far, at k = 1) and what remains of the fog is lit (k 0..1). */
export function drawShaft(x, y, ang, len, k, cut = 0.74) {
  if (!SP || away(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5, len * 0.6)) return;
  const c = Math.cos(ang) * fs, s = Math.sin(ang) * fs, h = len * Math.tan(LAMP_HALF + 5 * DEG);
  f.setTransform(c, s, -s, c, fx + x * fs, fy + y * fs);
  f.globalCompositeOperation = 'destination-out';
  f.globalAlpha = cut * k;
  f.drawImage(SP.shaft, 0, -h, len, 2 * h);
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 0.2 * k;
  f.drawImage(SP.shaft, 0, -h, len, 2 * h);
  f.globalAlpha = 1;
}

/** The same beam on the ground (game canvas g with the world transform S, ox, oy); 'lighter' is set by the caller. */
export function shaftGlow(g, S, ox, oy, x, y, ang, len, k) {
  if (!SP || away(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5, len * 0.6)) return;
  const c = Math.cos(ang) * S, s = Math.sin(ang) * S, h = len * Math.tan(LAMP_HALF + 5 * DEG);
  g.setTransform(c, s, -s, c, ox + x * S, oy + y * S);
  g.globalAlpha = 0.2 * k;
  g.drawImage(SP.shaft, 0, -h, len, 2 * h);
  g.globalAlpha = 1;
}

/* ------------------------------------------------------------------------------------------ outlines in the light */
/** Somebody beyond the sight on whom a light falls (k 0..1): the fog gives way round him, just enough for his outline. */
export function glimpseHole(a, k) { thin(a.x, a.y, 36, 0.72 * k); }

const LONG = [1.6, 0.86];                      // somebody who lies on the ground
/** He himself, on the game canvas: lit ground and the dark shape of a person before it, nothing of clothes or weapon. g: world transform. */
export function drawGlimpse(g, a, t, k) {
  if (!SP) return;
  g.globalAlpha = 0.2 * k;
  g.drawImage(SP.lit, a.x - 36, a.y - 36, 72, 72);
  if (!a.down) step(g, SP.foot, a, t, 0.8 * k);
  g.globalAlpha = 0.92 * k;
  g.save();
  g.translate(a.x, a.y); g.rotate(a.aim ?? a.face ?? 0);
  if (a.down) g.scale(...LONG);
  g.drawImage(SP.dark, -20, -20, 40, 40);
  g.restore();
  g.globalAlpha = 1;
}

/* ------------------------------------------------------------------------------------------ warmth */
/** The two feet of somebody who walks (pic: a soft dot). */
function step(g, pic, a, t, alpha) {
  const sw = a.moving ? Math.sin(t * (a.sprinting ? 15.5 : 11)) * 5 : 0, mv = a.moving ? Math.atan2(a.vy || 0, a.vx || 0) : a.aim ?? a.face ?? 0;
  const lx = Math.cos(mv), ly = Math.sin(mv);
  g.globalAlpha = alpha;
  g.drawImage(pic, a.x + lx * sw - ly * 5 - 7, a.y + ly * sw + lx * 5 - 7, 14, 14);
  g.drawImage(pic, a.x - lx * sw + ly * 5 - 7, a.y - ly * sw - lx * 5 - 7, 14, 14);
}

/** Fog and smoke give way where a warm body stands, with a glow round it. */
export function warmHole(a) {
  if (!SP || away(a.x, a.y, 60)) return;
  world();
  f.globalCompositeOperation = 'destination-out';
  f.globalAlpha = 1;
  f.drawImage(SP.hole, a.x - 21, a.y - 21, 42, 42);
  f.globalCompositeOperation = 'source-over';
  f.globalAlpha = 0.5;
  f.drawImage(SP.halo, a.x - 40, a.y - 40, 80, 80);
  f.globalAlpha = 1;
}

/** The person as the thermal device shows him: heat and movement, no clothes, no weapon, no face. g: world transform. */
export function drawWarm(g, a, t) {
  if (!SP) return;
  if (!a.down) step(g, SP.leg, a, t, 0.85);
  g.globalAlpha = 1;
  g.save();
  g.translate(a.x, a.y); g.rotate(a.aim ?? a.face ?? 0);
  if (a.down) g.scale(...LONG);
  g.drawImage(SP.warm, -20, -20, 40, 40);
  g.restore();
}

/* ------------------------------------------------------------------------------------------ white-out */
let white = null, wctx = null;
/** 0..1: how much of the picture a flash still covers (k = share of the time that is over). */
export const blindness = (k) => (k < 0.34 ? 1 : k < 0.7 ? 1 - 0.42 * sstep((k - 0.34) / 0.36) : 0.58 * (1 - sstep((k - 0.7) / 0.3)));

/**
 * White at once; from a third of the time on the picture shows through in patches that grow and join. Less motion wanted:
 * a grey that comes and goes slowly.
 */
export function drawBlind(b, w, h) {
  if (!SP || !b || !(b.dur > 0)) return;
  const k = clamp(b.t / b.dur, 0, 1), soft = calm();
  const a = blindness(k) * (soft ? Math.min(1, b.t / 0.3) : Math.min(1, 0.6 + b.t / 0.08));
  if (a <= 0.003) return;
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.globalCompositeOperation = 'source-over';
  if (k <= 0.34) { f.globalAlpha = a * (soft ? 0.96 : 1); f.fillStyle = soft ? '#87918c' : '#f3f1e8'; f.fillRect(0, 0, w, h); f.globalAlpha = 1; return; }
  const bw = Math.max(2, Math.ceil(w / 2)), bh = Math.max(2, Math.ceil(h / 2));
  if (!white) { white = makeCanvas(bw, bh); wctx = white.getContext('2d'); }
  if (white.width !== bw || white.height !== bh) { white.width = bw; white.height = bh; }
  wctx.globalCompositeOperation = 'source-over';
  wctx.globalAlpha = 1;
  wctx.clearRect(0, 0, bw, bh);
  wctx.fillStyle = soft ? '#87918c' : '#f3f1e8';
  wctx.fillRect(0, 0, bw, bh);
  wctx.globalCompositeOperation = 'destination-out';
  const m = Math.max(bw, bh);
  for (let i = 0; i < 11; i++) {
    const h0 = hash2(i, 3, 91), h1 = hash2(i, 5, 17), g = sstep((k - 0.34 - h0 * 0.22) / 0.44);
    if (g <= 0) continue;
    const r = m * (0.12 + 0.26 * h1) * (0.35 + 0.9 * g);
    wctx.globalAlpha = 0.9 * g;
    wctx.drawImage(SP.patch, (0.06 + 0.88 * hash2(i, 9, 23)) * bw - r, (0.04 + 0.92 * hash2(i, 11, 29)) * bh - r, 2 * r, 2 * r);
  }
  f.globalAlpha = Math.min(1, a * 1.25);
  f.imageSmoothingEnabled = true;
  f.drawImage(white, 0, 0, w, h);
  f.globalAlpha = 1;
}
