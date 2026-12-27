// FOGLINE — js/render/thrown.js
//
// Things that are thrown, on the game canvas (world transform set by render.js): the objects in the air and on the ground,
// the runner's preview while he aims, burning ground and burning flares. Smoke, gas and light in the fog: haze.js. Sparks,
// smoke and marks: fx.js.
//
//   drawThrowable(g, d, x, y, ang, k)   one object by its definition (also in a hand and lying about as loot)
//   drawThrown(g, raid, t, sees)        raid.thrown: arc, shadow, blinking fuse
//   drawThrowAim(g, at, p, t, zoom)     p.throwAt: arc, landing point, reach, in the colour of the kind
//   drawBurning / drawFlames            raid.clouds fire: glowing ground (under people) / flames (over them)
//   drawFlares                          raid.clouds flare
import { arcHeight, flight } from '../raid/throw.js';
import { alphaSprite, calm, clamp, fbm, hash2, makeCanvas, sstep } from './soft.js';

const TAU = Math.PI * 2;
const OUT = '#060a0a';
/** One colour per kind, the same in the preview, on the fuse and in the hand. */
export const KIND_COL = { frag: '#ff7a4a', smoke: '#c3cec7', flash: '#f6f0cf', fire: '#ffa03c', decoy: '#8fd2dc', gas: '#c4ca5c', flare: '#ff5a50' };
const HOT = { frag: 1, flash: 1, fire: 1, gas: 1 };          // kinds nobody wants to stand next to

/* ------------------------------------------------------------------------------------------ objects */
const lighter = (c) => c || '#8a8f86';
/**
 * A throwable from above, about 14 world px long, lying along ang. d: definition (icon, tint, tint2, kind). k: scale.
 */
export function drawThrowable(g, d, x, y, ang, k) {
  g.save();
  g.translate(x, y); g.rotate(ang); g.scale(k, k);
  const a = lighter(d && d.tint), b = (d && d.tint2) || '#2a3030', kind = d && d.kind;
  switch (d && d.icon) {
    case 'tf_pod':
    case 'pb_th_frag':
      g.fillStyle = OUT; g.beginPath(); g.ellipse(-0.6, 0, 6.2, 5.2, 0, 0, TAU); g.fill(); g.fillRect(4, -2.1, 4, 4.2);
      g.fillStyle = a; g.beginPath(); g.ellipse(-0.6, 0, 5.2, 4.2, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(-3.4, -3.4, 0.9, 6.8); g.fillRect(-0.9, -4.2, 0.9, 8.4); g.fillRect(1.6, -3.6, 0.9, 7.2);
      g.fillStyle = b; g.fillRect(4.4, -1.4, 3, 2.8);
      g.fillStyle = 'rgba(232,228,216,0.75)'; g.fillRect(-3.2, -2.6, 9.6, 0.9);
      break;
    case 'pb_th_stick':
      g.fillStyle = OUT; g.fillRect(-9, -1.9, 12, 3.8); g.fillRect(1.4, -4, 8.2, 8);
      g.fillStyle = b; g.fillRect(-8.2, -1.1, 10.4, 2.2);
      g.fillStyle = a; g.fillRect(2.2, -3.2, 6.6, 6.4);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(2.2, -3.2, 6.6, 1.2);
      break;
    case 'pb_th_fire':
      if (d.iv) {
        g.fillStyle = OUT; g.beginPath(); g.roundRect(-6.8, -4.2, 13.6, 8.4, 2); g.fill();
        g.fillStyle = a; g.beginPath(); g.roundRect(-6, -3.4, 12, 6.8, 1.6); g.fill();
        g.fillStyle = b; g.fillRect(-1.6, -3.4, 2.4, 6.8);
      } else {
        g.fillStyle = OUT; g.beginPath(); g.roundRect(-8, -4, 11.4, 8, 3); g.fill(); g.fillRect(2.4, -1.9, 5.6, 3.8);
        g.fillStyle = a; g.beginPath(); g.roundRect(-7.2, -3.2, 9.8, 6.4, 2.4); g.fill(); g.fillRect(2, -1.1, 4.4, 2.2);
        g.fillStyle = 'rgba(255,190,96,0.8)'; g.fillRect(-5.8, -2, 6, 4);
        g.fillStyle = '#d9c9a4'; g.fillRect(6, -1.4, 2.6, 2.8);
      }
      break;
    case 'pb_th_decoy':
      if (d.iv) {
        g.fillStyle = OUT; g.fillRect(-6.4, -4.6, 12.8, 9.2);
        g.fillStyle = a; for (let i = 0; i < 3; i++) g.fillRect(-5.6, -3.9 + i * 2.7, 11.2, 2.1);
        g.fillStyle = b; g.fillRect(-1.2, -4.2, 2.2, 8.4);
      } else {
        g.fillStyle = OUT; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.arc(-3.6, -5, 2.6, 0, TAU); g.arc(3.6, -5, 2.6, 0, TAU); g.fill();
        g.fillStyle = b; g.beginPath(); g.arc(-3.6, -5, 1.7, 0, TAU); g.arc(3.6, -5, 1.7, 0, TAU); g.fill();
        g.fillStyle = a; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill();
        g.fillStyle = '#e8e4d8'; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
        g.strokeStyle = OUT; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -2.6); g.lineTo(0, 0); g.lineTo(1.9, 0.8); g.stroke();
      }
      break;
    case 'pb_th_ball':
      g.fillStyle = OUT; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill();
      g.fillStyle = a; g.beginPath(); g.arc(0, 0, 4.1, 0, TAU); g.fill();
      g.fillStyle = b; g.fillRect(-4, -0.8, 8, 1.6);
      break;
    case 'tf_flare':
    case 'pb_th_flare':
      g.fillStyle = OUT; g.fillRect(-8.4, -2, 16.4, 4);
      g.fillStyle = a; g.fillRect(-7.6, -1.2, 12, 2.4);
      g.fillStyle = '#f0dcc0'; g.fillRect(4.4, -1.2, 2.8, 2.4);
      break;
    default: {   // cans: smoke, flash (with holes), gas
      g.fillStyle = OUT; g.beginPath(); g.roundRect(-7, -4, 13, 8, 1.8); g.fill(); g.fillRect(5, -2.2, 3.4, 4.4);
      g.fillStyle = a; g.beginPath(); g.roundRect(-6.2, -3.2, 11.4, 6.4, 1.2); g.fill();
      g.fillStyle = b; g.fillRect(-3.4, -3.2, 2.6, 6.4);
      if (kind === 'flash') { g.fillStyle = OUT; for (let i = 0; i < 3; i++) { g.fillRect(-0.2 + i * 1.8, -2.1, 1, 1.2); g.fillRect(-0.2 + i * 1.8, 0.9, 1, 1.2); } }
      g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(-6.2, -3.2, 11.4, 1.1);
      g.fillStyle = '#c9c4b2'; g.fillRect(5.2, -1.4, 2.4, 2.8);
    }
  }
  g.restore();
}

/* ------------------------------------------------------------------------------------------ in the air, on the ground */
/** sees(x, y): the renderer's test. The runner always sees what he threw himself, until it is over the wall. */
export function drawThrown(g, raid, t, sees) {
  const L = raid.thrown;
  if (!L || !L.length) return;
  const still = calm();
  for (let i = 0; i < L.length; i++) {
    const o = L[i], z = o.z || 0, live = o.live > 0;
    if (!sees(o.x, o.y)) continue;
    const y = o.y - z * 0.9, col = KIND_COL[o.kind] || KIND_COL.smoke, left = Math.max(o.fuse, o.fly) - o.t;
    // shadow: falls behind and shrinks as the thing rises
    g.globalAlpha = 0.42 * (1 - z / 90);
    g.fillStyle = '#000';
    g.beginPath(); g.ellipse(o.x + 2 + z * 0.22, o.y + 3 + z * 0.12, 7 - z * 0.05, 4.4 - z * 0.03, 0, 0, TAU); g.fill();
    g.globalAlpha = 1;
    const dir = Math.atan2(o.ty - o.sy, o.tx - o.sx);
    if (!o.landed && !still) {   // a short trail so that the eye finds it
      g.strokeStyle = col; g.lineCap = 'round';
      const k0 = Math.max(0, (o.t - 0.1) / o.fly), k1 = Math.min(1, o.t / o.fly), h = arcHeight(o.d, o.fly) * 0.9;
      const ax = o.sx + (o.tx - o.sx) * k0, ay = o.sy + (o.ty - o.sy) * k0 - Math.sin(k0 * Math.PI) * h, m = (k0 + k1) / 2;
      const mx = o.sx + (o.tx - o.sx) * m, my = o.sy + (o.ty - o.sy) * m - Math.sin(m * Math.PI) * h;
      g.globalAlpha = 0.16; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(mx, my); g.lineTo(o.x, y); g.stroke();
      g.globalAlpha = 0.34; g.lineWidth = 1.6; g.beginPath(); g.moveTo(mx, my); g.lineTo(o.x, y); g.stroke();
      g.globalAlpha = 1; g.lineCap = 'butt';
    }
    const jig = live && !still ? Math.sin(t * 60 + i) * 0.7 : 0;
    drawThrowable(g, o.d, o.x + jig, y, o.landed ? dir + 0.7 + (o.id % 5) * 0.5 : dir + t * 13, 1 + z / 110);
    if (o.kind === 'fire' && !(o.d && o.d.iv)) { g.globalCompositeOperation = 'lighter'; flame(g, o.x + 3, y - 1, 20, t, o.id, 1); flame(g, o.x + 2, y - 1, 14, t + 0.45, o.id + 3, 1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (live) { rings(g, o.x, o.y, t, col, still); continue; }
    if (o.kind === 'flare') { g.globalCompositeOperation = 'lighter'; glow(g, o.x, y, 26, 0.8, 'red'); g.globalCompositeOperation = 'source-over'; continue; }
    fuse(g, o, y, t, col, left, still);
  }
  g.globalAlpha = 1;
}

/** The fuse: a light that blinks faster and faster, and for dangerous things a ring that closes on them. */
function fuse(g, o, y, t, col, left, still) {
  const all = Math.max(o.fuse, o.fly), k = clamp(left / all, 0, 1);
  const on = still || Math.sin(o.t * (5 + 26 * (1 - k)) * 1.6) > -0.1;
  if (on) {
    g.globalCompositeOperation = 'lighter';
    glow(g, o.x, y, 13, 0.75, o.kind === 'flash' ? 'white' : HOT[o.kind] ? 'red' : 'warm');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = col; g.globalAlpha = 1;
    g.beginPath(); g.arc(o.x, y, 1.7, 0, TAU); g.fill();
  }
  if (!o.landed || !HOT[o.kind]) return;
  const r = 9 + 24 * k;
  g.strokeStyle = col;
  g.globalAlpha = 0.24; g.lineWidth = 4.5; g.beginPath(); g.arc(o.x, o.y, r, 0, TAU); g.stroke();
  g.globalAlpha = 0.95; g.lineWidth = 1.7; g.beginPath(); g.arc(o.x, o.y, r, 0, TAU); g.stroke();
  g.globalAlpha = 1;
}

/** A decoy at work: rings of noise. */
function rings(g, x, y, t, col, still) {
  g.strokeStyle = col; g.lineWidth = 1.4;
  for (let i = 0; i < 2; i++) {
    const k = still ? 0.35 + i * 0.35 : (t * 1.5 + i * 0.5) % 1;
    g.globalAlpha = 0.6 * (1 - k);
    g.beginPath(); g.arc(x, y, 8 + 26 * k, 0, TAU); g.stroke();
  }
  g.globalAlpha = 1;
}

/* ------------------------------------------------------------------------------------------ preview */
const STEPS = 18;
/** Height of the arc over the ground as throw.js flies it (px on the picture). */
const lift = (at, d) => arcHeight(at, flight(at, d)) * 0.9;

/** The arc from the hand to the landing point as short strokes. Also used to thin the fog over it. */
export function arcPath(g, p, at, shift) {
  const dx = at.x - p.x, dy = at.y - p.y, d = Math.sqrt(dx * dx + dy * dy), h = lift(at, d);
  if (d < 20) return;
  const k0 = 13 / d;
  g.beginPath();
  for (let i = 0; i < STEPS; i++) {
    const a = k0 + (1 - k0) * clamp((i + shift) / STEPS, 0, 1), b = k0 + (1 - k0) * clamp((i + shift + 0.56) / STEPS, 0, 1);
    if (b <= a) continue;
    g.moveTo(p.x + dx * a, p.y + dy * a - Math.sin(a * Math.PI) * h);
    g.lineTo(p.x + dx * b, p.y + dy * b - Math.sin(b * Math.PI) * h);
  }
}

/** p.throwAt while the runner aims a throw. zoom: CSS px per world px (lines keep their width on the glass). */
export function drawThrowAim(g, at, p, t, zoom) {
  const col = KIND_COL[at.kind] || KIND_COL.smoke, still = calm(), w = 1 / zoom, r = Math.max(10, at.r || 60);
  g.lineCap = 'round';
  // how far the arm reaches
  if (at.range > 0) {
    g.strokeStyle = '#e8e4d8'; g.globalAlpha = 0.13; g.lineWidth = w;
    const a = Math.atan2(at.y - p.y, at.x - p.x);
    g.beginPath(); g.arc(p.x, p.y, at.range, a - 0.5, a + 0.5); g.stroke();
  }
  // what it reaches where it lands
  g.fillStyle = col; g.globalAlpha = 0.1;
  g.beginPath(); g.arc(at.x, at.y, r, 0, TAU); g.fill();
  g.strokeStyle = OUT; g.globalAlpha = 0.45; g.lineWidth = 3.6 * w; g.beginPath(); g.arc(at.x, at.y, r, 0, TAU); g.stroke();
  g.strokeStyle = col; g.globalAlpha = 0.9; g.lineWidth = 1.6 * w; g.stroke();
  // four ticks inward, turning slowly: this ring is a sight, not a thing on the ground
  const spin = still ? 0 : t * 0.5;
  g.lineWidth = 2.6 * w;
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = spin + i * TAU / 4, c = Math.cos(a), s = Math.sin(a);
    g.moveTo(at.x + c * r, at.y + s * r); g.lineTo(at.x + c * (r - 9 * w), at.y + s * (r - 9 * w));
  }
  g.stroke();
  // the arc, running towards the landing point
  const shift = still ? 0 : (t * 2.2) % 1;
  g.strokeStyle = OUT; g.globalAlpha = 0.5; g.lineWidth = 5 * w; arcPath(g, p, at, shift); g.stroke();
  g.strokeStyle = col; g.globalAlpha = 0.95; g.lineWidth = 2.4 * w; g.stroke();
  // landing point
  g.globalAlpha = 1; g.lineWidth = 1.8 * w;
  g.beginPath(); g.arc(at.x, at.y, 5 * w, 0, TAU); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(at.x, at.y, 1.8 * w, 0, TAU); g.fill();
  g.lineCap = 'butt';
}

/* ------------------------------------------------------------------------------------------ fire and flares */
let SP = null;
const FLAMES = 5;
/**
 * One flame, foot at the bottom middle, painted for 'lighter': pale yellow at the root, orange, dark red tips with frayed edges.
 */
function flameSprite(seed) {
  const w = 40, h = 60, c = makeCanvas(w, h), x2 = c.getContext('2d'), img = x2.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) {
    const v = 1 - (y + 0.5) / h, sway = (fbm(v * 2.2 + seed * 3.1, seed, 11, 2) - 0.5) * 1.1 * v * (0.6 + v);
    const wide = 1.42 * Math.pow(v + 0.03, 0.42) * Math.pow(1 - v, 0.8);
    for (let x = 0; x < w; x++) {
      const u = ((x + 0.5) / w * 2 - 1) * 1.08 - sway;
      const half = wide * (0.62 + 0.76 * fbm(v * 5.2 + seed * 1.7, u * 1.8 + 9, 23, 3));
      const e = 1 - Math.abs(u) / Math.max(0.02, half);
      if (e <= 0) continue;
      const k = clamp(e * 0.95 + (1 - v) * 0.42 - 0.3, 0, 1), a = sstep(e / 0.5) * sstep((v + 0.02) / 0.12), i = (y * w + x) * 4;
      d[i] = 176 + 79 * sstep(k / 0.4);
      d[i + 1] = 38 + 188 * Math.pow(k, 0.9);
      d[i + 2] = 10 + 150 * k * k * k;
      d[i + 3] = 255 * a * (0.34 + 0.56 * k);
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}
/** Burning ground under one flame: soot with coals in it. hot = the coals alone, for the glow that comes and goes. */
function coals(seed, hot) {
  const n = 64, c = makeCanvas(n, n), x2 = c.getContext('2d'), img = x2.createImageData(n, n), d = img.data;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const ex = (x + 0.5) / n * 2 - 1, ey = (y + 0.5) / n * 2 - 1, r = Math.sqrt(ex * ex + ey * ey);
      const in1 = 1 - sstep((r - 0.42 - 0.3 * fbm(ex * 2.4 + seed, ey * 2.4, 41, 2)) / 0.3);
      const f = fbm(ex * 5 + seed * 3, ey * 5 + 4, 67, 3), g = sstep((f - 0.5) / 0.14) * in1 * (1 - r * 0.6), i = (y * n + x) * 4;
      if (hot) { d[i] = 255; d[i + 1] = 96 + 90 * g; d[i + 2] = 30 + 40 * g; d[i + 3] = 255 * g * 0.9; } else { d[i] = 12; d[i + 1] = 10; d[i + 2] = 9; d[i + 3] = 235 * in1; }
    }
  }
  x2.putImageData(img, 0, 0);
  return c;
}
const mirror = (c) => { const m = makeCanvas(c.width, c.height), g = m.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return m; };
export function build() {
  for (const f of FIRE) f.baked = false;
  try {
    const g1 = (r) => (r >= 1 ? 0 : Math.pow(1 - r, 1.8)), many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1));
    const flames = many(FLAMES, flameSprite);
    SP = {
      flame: flames.concat(flames.map(mirror)), soot: many(2, (i) => coals(i, false)), coal: many(2, (i) => coals(i, true)),
      red: alphaSprite(48, g1, 255, 72, 48), warm: alphaSprite(48, g1, 255, 150, 66), white: alphaSprite(48, g1, 255, 250, 236),
    };
  } catch (e) { SP = null; }
}
function glow(g, x, y, r, a, which) {
  if (!SP) return;
  g.globalAlpha = a;
  g.drawImage(SP[which], x - r, y - r, 2 * r, 2 * r);
}
/** One flame with its foot at (x, y), h px high: it is born, licks upward and tears off. 'lighter' is on. */
function flame(g, x, y, h, t, id, a) {
  if (!SP) return;
  const s = calm() ? 0.3 : 1, k = t * (1.15 + (id % 7) * 0.1) * s + (id % 13) * 0.077, i = Math.floor(k), f = k - i, e = Math.sin(f * Math.PI);
  const hh = h * (0.5 + 0.62 * f), w = h * 0.66 * (0.66 + 0.4 * e), n = i + id, sp = SP.flame[n % FLAMES + (n & 1) * FLAMES];   // the second half are the mirrored ones
  g.globalAlpha = a * Math.min(1, e * 1.5);
  g.drawImage(sp, x - w / 2, y - hh - f * h * 0.16, w, hh);
}

// Where a fire burns: spots found once per cloud, only on ground its centre can see, so that a fire keeps to its side of a wall.
const SPOTS = 40, FIRES = 8;
const FIRE = Array.from({ length: FIRES }, () => ({ id: -1, used: 0, n: 0, x: new Float32Array(SPOTS), y: new Float32Array(SPOTS), d: new Float32Array(SPOTS), s: new Uint8Array(SPOTS), cv: null, baked: false }));
let fireSeq = 0;
function spotsOf(map, c) {
  let f = null, old = FIRE[0];
  for (let i = 0; i < FIRES; i++) { if (FIRE[i].id === c.id && FIRE[i].cx === c.x) { f = FIRE[i]; break; } if (FIRE[i].used < old.used) old = FIRE[i]; }
  if (!f) {
    f = old; f.id = c.id; f.cx = c.x; f.n = 0; f.baked = false;
    const n = clamp(Math.round(c.R * c.R / 400), 8, SPOTS);
    for (let k = 0; k < n; k++) {
      const h = hash2(c.id, k, 3), h2 = hash2(k, c.id, 5), q = c.R * 0.9 * Math.sqrt((k + 0.35) / n), a = k * 2.39996 + c.id;
      const x = c.x + Math.cos(a) * q + (h - 0.5) * 12, y = c.y + Math.sin(a) * q + (h2 - 0.5) * 12;
      if (k && map && !(map.raySight(c.x, c.y, x, y) && map.raySight(c.x, c.y, x, y + 9))) continue;
      // sorted from the back to the front (insertion: there are few)
      let j = f.n++;
      for (; j > 0 && f.y[j - 1] > y; j--) { f.x[j] = f.x[j - 1]; f.y[j] = f.y[j - 1]; f.d[j] = f.d[j - 1]; f.s[j] = f.s[j - 1]; }
      f.x[j] = x; f.y[j] = y; f.d[j] = q; f.s[j] = (h2 * 251) | 0;
    }
  }
  f.used = ++fireSeq;
  return f;
}

const life = (c) => Math.min(1, c.t / 0.25) * clamp((c.dur - c.t) / 1.8, 0, 1);
const BAKE = 1.5;                                             // px per world px: it is all soft
/** The burning ground of one fire as two pictures: soot with half of the embers, and the other half, which comes and goes. */
function bakeGround(f, c) {
  const half = Math.ceil(c.R * 0.9 + 46), px = Math.ceil(half * 2 * BAKE);
  if (!f.cv || f.cv[0].width !== px) { try { f.cv = [makeCanvas(px, px), makeCanvas(px, px)]; } catch (e) { f.cv = null; return false; } }
  f.half = half;
  for (let i = 0; i < 2; i++) {
    const g = f.cv[i].getContext('2d');
    if (!g) return false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, px, px);
    g.setTransform(BAKE, 0, 0, BAKE, (half - c.x) * BAKE, (half - c.y) * BAKE);
    const lay = (pics, take) => { for (let k = 0; k < f.n; k++) if (take(f.s[k])) { const r = 21 + (f.s[k] & 7); g.drawImage(pics[f.s[k] & 1], f.x[k] - r, f.y[k] - r, 2 * r, 2 * r); } };
    if (!i) { g.globalAlpha = 0.6; lay(SP.soot, () => true); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = i ? 1 : 0.62;
    lay(SP.coal, (q) => !(q & 2) === !i);
    g.globalAlpha = 1;
  }
  return (f.baked = true);
}
/** Burning ground, under the people. inView(x, y, margin) of the renderer. */
export function drawBurning(g, raid, t, inView) {
  const cs = raid.clouds;
  if (!SP || !cs) return;
  const still = calm();
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c.kind !== 'fire' || !inView(c.x, c.y, c.r + 30)) continue;
    const f = spotsOf(raid.map, c), a = life(c), reach = c.r + 6;
    const slow = still ? 0.7 : 0.62 + 0.34 * Math.sin(t * 3.1 + c.id), quick = still ? 0.7 : 0.62 + 0.34 * Math.sin(t * 3.9 + c.id + 2.2);
    if (c.r >= c.R - 0.5 && (f.baked || bakeGround(f, c))) {              // grown: the ground is two pictures
      const q = f.half, x = c.x - q, y = c.y - q;
      g.globalAlpha = a; g.drawImage(f.cv[0], x, y, 2 * q, 2 * q);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = a * quick; g.drawImage(f.cv[1], x, y, 2 * q, 2 * q);
    } else {
      g.globalAlpha = 0.6 * a;
      for (let k = 0; k < f.n; k++) if (f.d[k] < reach) { const r = 21 + (f.s[k] & 7); g.drawImage(SP.soot[f.s[k] & 1], f.x[k] - r, f.y[k] - r, 2 * r, 2 * r); }
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < f.n; k++) {
        if (f.d[k] >= reach) continue;
        const r = 21 + (f.s[k] & 7);
        g.globalAlpha = a * (f.s[k] & 2 ? slow : quick);
        g.drawImage(SP.coal[f.s[k] & 1], f.x[k] - r, f.y[k] - r, 2 * r, 2 * r);
      }
    }
    glow(g, c.x, c.y, c.r * 1.3, 0.42 * a, 'warm');
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = 1;
}

/** Flames, over the people who stand in them. few: lowest quality, every other flame. */
export function drawFlames(g, raid, t, inView, few) {
  const cs = raid.clouds;
  if (!SP || !cs) return;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c.kind !== 'fire' || !inView(c.x, c.y, c.r + 50)) continue;
    const f = spotsOf(raid.map, c), a = life(c), reach = c.r + 6;
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < f.n; k++) {
      if (f.d[k] >= reach || (few && (k & 1))) continue;
      const s = f.s[k], h = (50 + (s & 31) + (few ? 12 : 0)) * (0.55 + 0.45 * a) * (1.12 - 0.42 * f.d[k] / c.R);
      flame(g, f.x[k], f.y[k] + 14, h, t, s, a);
      if (!few && (f.n < 14 || k & 1)) flame(g, f.x[k] + (s & 15) - 7, f.y[k] + 10, h * 0.72, t + 0.47, s + 3, a * 0.85);
    }
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = 1;
}

/** Burning flares on the ground: the stick, its white-hot end and the red light close round it. */
export function drawFlares(g, raid, t, inView) {
  const cs = raid.clouds;
  if (!SP || !cs) return;
  const still = calm();
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c.kind !== 'flare' || !inView(c.x, c.y, 60)) continue;
    const a = Math.min(1, c.t / 0.2) * clamp((c.dur - c.t) / 4, 0, 1), fl = still ? 1 : 0.88 + 0.12 * Math.sin(t * 27 + c.id) * Math.sin(t * 17);
    g.fillStyle = OUT; g.globalAlpha = 1; g.fillRect(c.x - 9, c.y - 2, 15, 4);
    g.fillStyle = '#b23a30'; g.fillRect(c.x - 8.2, c.y - 1.2, 11, 2.4);
    if (a <= 0) continue;
    g.globalCompositeOperation = 'lighter';
    glow(g, c.x + 5, c.y - 1, 46 * fl, 0.7 * a, 'red');
    glow(g, c.x + 5, c.y - 1, 15 * fl, a, 'white');
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = 1;
}
