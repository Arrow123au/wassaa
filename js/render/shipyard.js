// Site art for 黒崎造船所: hull No. 14 on its berth, the drained dry dock, the gantry crane, the yard's stock and the
// crane barge. All geometry comes from the map definition (tools/mapgen_shipyard.mjs), which writes it together with
// the collision grid. The static parts are painted chunk by chunk: clipped to the chunk, no RNG or animation state.
import { TAU } from '../core/util.js';
import { disc, ring, steel } from './refinery.js';

const T = 32;
const INK = '#060a0a';
const CHALK = 'rgba(224,218,198,';
const SHADE = 'rgba(2,6,6,';
const WOOD = ['#5d4830', '#6c5338', '#54412c', '#77603f'];
const PLATE = ['#4d5652', '#5b645d', '#565048', '#634838', '#48524f'];
/** Thickness of hull plating as drawn, px. The map generator blocks the tiles under its middle line. */
export const SKIN = 23;

/** Stable pseudo-random number 0..1 for a position (chunks are painted in any order, so there is no RNG state). */
function rnd(a, b = 0) { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function blot(g, x, y, rx, ry, color, a = 0) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
function line(g, color, width, pts) {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}
/** Bolted rust patches inside a w × h box. */
function rust(g, w, h, n, seed, alpha = 0.3) {
  for (let i = 0; i < n; i++) blot(g, 6 + rnd(seed, i) * (w - 12), 5 + rnd(i, seed) * (h - 10), 2 + rnd(seed + 3, i) * 7, 1.5 + rnd(i, seed + 5) * 3, 'rgba(126,66,38,' + alpha + ')', rnd(seed, i + 9) * 3);
}
// Stencil digits on a 6 × 10 grid, stroked, so numbers look the same on every device (only the ones in use).
function digit(g, d) {
  g.beginPath();
  if (d === '1') { g.moveTo(1, 2.4); g.lineTo(3.4, 0.4); g.lineTo(3.4, 10); }
  else if (d === '2') { g.moveTo(0.5, 2.6); g.bezierCurveTo(1, -0.6, 5.8, -0.4, 5.5, 3); g.bezierCurveTo(5.3, 5, 2, 7.2, 0.6, 9.6); g.lineTo(6, 9.6); }
  else if (d === '3') { g.moveTo(0.5, 1.8); g.bezierCurveTo(1.6, -0.4, 5.6, 0, 5.3, 2.8); g.bezierCurveTo(5.1, 4.6, 3.4, 4.8, 2.2, 4.8); g.moveTo(2.4, 4.8); g.bezierCurveTo(4.2, 4.8, 5.8, 5.4, 5.7, 7.4); g.bezierCurveTo(5.5, 10.4, 1.2, 10.4, 0.3, 8.2); }
  else { g.moveTo(4.4, 10); g.lineTo(4.4, 0.4); g.lineTo(0.3, 7); g.lineTo(6.2, 7); }
  g.stroke();
}
function number(g, n, x, y, size, color) {
  g.save(); g.translate(x, y); g.scale(size / 10, size / 10);
  g.strokeStyle = color; g.lineWidth = 1.7;
  for (const d of String(n)) { digit(g, d); g.translate(7.6, 0); }
  g.restore();
}

// ── hull ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Half beam in px at row y (Catmull-Rom through the samples of the map definition). */
function beam(sh, y) {
  const hb = sh.hb, n = hb.length - 1, v = Math.max(0, Math.min(n, y - sh.y0)), i = Math.min(n - 1, Math.floor(v)), t = v - i;
  const a = hb[Math.max(0, i - 1)], b = hb[i], c = hb[i + 1], d = hb[Math.min(n, i + 2)];
  return T * 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}
/** Closed band of the shell on side s between rows a and b; o0/o1 = distance from its outer edge, px inwards. */
function strake(g, sh, s, a, b, o0, o1) {
  const cx = sh.cx * T;
  g.beginPath();
  for (let y = a; y <= b; y += 0.5) g.lineTo(cx + s * Math.max(0, beam(sh, y) - o0), y * T);
  for (let y = b; y >= a; y -= 0.5) g.lineTo(cx + s * Math.max(0, beam(sh, y) - o1), y * T);
  g.closePath();
}
function outline(g, sh, off) {
  const cx = sh.cx * T, y0 = sh.y0, y1 = y0 + sh.hb.length - 1;
  g.beginPath();
  for (let y = y0; y <= y1; y += 0.5) g.lineTo(cx - Math.max(0, beam(sh, y) - off), y * T);
  for (let y = y1; y >= y0; y -= 0.5) g.lineTo(cx + Math.max(0, beam(sh, y) - off), y * T);
  g.closePath();
}
/** Floor under a hull: its footprint, the lofted outline and centre line, rust and weld marks. */
function hullGround(g, sh) {
  const cx = sh.cx * T, y0 = sh.y0 * T, h = (sh.hb.length - 1) * T;
  outline(g, sh, 4); g.fillStyle = 'rgba(7,11,11,0.34)'; g.fill();
  outline(g, sh, -7); g.strokeStyle = CHALK + '0.36)'; g.lineWidth = 2.5; g.stroke();
  g.setLineDash([14, 9]); line(g, CHALK + '0.2)', 1.5, [cx, y0 + 8, cx, y0 + h]); g.setLineDash([]);
  for (let i = 0; i < h / 40; i++) {
    const y = y0 + 40 * i + 20 * rnd(i, sh.y0), b = beam(sh, y / T);
    if (b > 60) blot(g, cx + (rnd(i, 3) < 0.5 ? -1 : 1) * (b - 24 - 60 * rnd(i, 8)), y, 9 + 15 * rnd(i, 5), 5 + 8 * rnd(i, 6), 'rgba(122,62,38,0.16)', rnd(i));
  }
}
/** Shell plating: oxide primer, a bright cut edge along the top, stringers and seams on the inside. */
function plating(g, sh, [s, a, n]) {
  const b = a + n, lit = s > 0;
  strake(g, sh, s, a, b, -3, SKIN + 2); g.fillStyle = INK; g.fill();
  strake(g, sh, s, a, b, -1, 9); g.fillStyle = lit ? '#40211a' : '#8d4d39'; g.fill();
  strake(g, sh, s, a, b, 13, SKIN); g.fillStyle = lit ? '#91513c' : '#47261c'; g.fill();
  strake(g, sh, s, a, b, 16.5, 18); g.fillStyle = lit ? '#57281c' : '#673929'; g.fill();
  strake(g, sh, s, a, b, 8, 13); g.fillStyle = '#c9b08f'; g.fill();
  strake(g, sh, s, a, b, 11.5, 13); g.fillStyle = '#7d5a45'; g.fill();
  const cx = sh.cx * T;
  for (let y = a + 0.5; y < b; y += 1) {
    const x = cx + s * beam(sh, y);
    line(g, 'rgba(12,8,6,0.55)', 1.6, [x, y * T, x - s * SKIN, y * T]);
    if (rnd(y, sh.cx) < 0.5) blot(g, x - s * 5, y * T + 9, 3, 6, 'rgba(196,120,78,0.35)');
  }
  for (let y = a + 0.25; y < b; y += 0.5) {   // frame ends inside the plating, like teeth in a jaw
    const x = cx + s * (beam(sh, y) - 19), q = 15 - 4 * rnd(y, 2);
    if ((x - cx) * s < q + 4) continue;
    g.fillStyle = INK; g.beginPath(); g.moveTo(x + s, y * T - 5); g.lineTo(x - s * q, y * T + 1); g.lineTo(x + s, y * T + 7); g.fill();
    g.fillStyle = '#b5ad93'; g.beginPath(); g.moveTo(x, y * T - 3.5); g.lineTo(x - s * (q - 3), y * T + 0.6); g.lineTo(x, y * T + 4); g.fill();
  }
}
/** Heavy cast stem where both sides meet. */
function stem(g, sh) {
  const x = sh.cx * T, y = (sh.down ? sh.y0 + sh.hb.length - 1 : sh.y0) * T, d = sh.down ? -1 : 1;
  for (const [r, c, o] of [[15, INK, 0], [13, '#8f8872', 0], [9, '#cfc7ac', -2]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - r * 0.45 + o, y - d * (6 + (r - 13))); g.lineTo(x + r * 0.45 + o, y - d * (6 + (r - 13)));
    g.lineTo(x + r + o, y + d * 34); g.lineTo(x - r + o, y + d * 34); g.fill();
  }
  line(g, 'rgba(40,36,28,0.7)', 2, [x, y, x, y + d * 34]);
}
/** The closing frame across the stern, with the passage to the launching ways in the middle. */
function transom(g, sh) {
  const cx = sh.cx * T, y = (sh.y0 + sh.hb.length - 1) * T, b = beam(sh, y / T), gap = sh.transom * T;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const x = cx + s * (b + 12) - 15; rect(g, x - 1, y - 31 + i * 10, 32, 10, INK); rect(g, x, y - 30 + i * 10, 30, 8, WOOD[(i + s + 1) % 4]); rect(g, x, y - 30 + i * 10, 30, 1.5, 'rgba(255,232,196,0.2)'); }   // cribbing under the corner
    const x0 = Math.min(cx + s * (b + 2), cx + s * gap), w = b + 2 - gap;
    rect(g, x0, y - 30, w, 34, INK);
    rect(g, x0 + 2, y - 28, w - 4, 22, '#7d4432');
    rect(g, x0 + 2, y - 28, w - 4, 4, '#c9b08f');
    rect(g, x0 + 2, y - 6, w - 4, 8, '#3a1f18');
    for (let i = 16; i < w - 8; i += 24) rect(g, x0 + i, y - 24, 2, 18, 'rgba(20,10,8,0.6)');
    disc(g, cx + s * (gap + 32), y - 15, 13, INK); disc(g, cx + s * (gap + 32), y - 15, 10, '#a59b80'); disc(g, cx + s * (gap + 32), y - 15, 6, '#121716');   // shaft tubes
  }
}

/** One frame: a bone-coloured steel rib, thick at the shell and sweeping aft to its foot. Outer end at u = 0, foot at L. */
function ribPath(g, L, dx, dy) {
  g.beginPath(); g.moveTo(dx - 1, dy - 2);
  g.bezierCurveTo(dx + L * 0.42, dy - 4, dx + L * 0.8, dy + 6, dx + L + 1, dy + 23);
  g.quadraticCurveTo(dx + L + 3, dy + 31, dx + L - 6, dy + 30);
  g.bezierCurveTo(dx + L * 0.72, dy + 20, dx + L * 0.4, dy + 18, dx - 1, dy + 21);
  g.closePath();
}
function rib(g, r) {
  const L = r.n * T, k = r.x * 7 + r.y;
  g.save();
  if (r.s < 0) g.translate(r.x * T, r.y * T); else { g.translate((r.x + r.n) * T, r.y * T); g.scale(-1, 1); }
  for (const [u, v, n] of [[8, 9, 3], [L - 30, 1, 4]]) {   // cribbing
    rect(g, u - 1, v - 1, 24, n * 8 + 1, INK);
    for (let j = 0; j < n; j++) { rect(g, u, v + j * 8, 22, 7, WOOD[(k + j) % 4]); rect(g, u, v + j * 8, 22, 1.5, 'rgba(255,232,196,0.12)'); }
  }
  ribPath(g, L, 0, 6); g.fillStyle = INK; g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; ribPath(g, L, 0, 0); g.stroke();
  ribPath(g, L, 0, 4); g.fillStyle = '#4f4b3d'; g.fill();
  const tone = g.createLinearGradient(0, 0, L, 0);
  tone.addColorStop(0, '#cdc6ac'); tone.addColorStop(0.5, '#aea78c'); tone.addColorStop(1, '#7f7a65');
  ribPath(g, L, 0, 0); g.fillStyle = tone; g.fill();
  g.save(); g.clip();
  const edge = (dy, color) => { g.strokeStyle = color; g.lineWidth = 3; g.beginPath(); g.moveTo(-1, dy); g.bezierCurveTo(L * 0.42, dy - 2, L * 0.8, dy + 8, L + 1, dy + 25); g.stroke(); };
  edge(-1, 'rgba(255,250,228,0.55)'); edge(19, 'rgba(38,34,24,0.4)'); edge(8, 'rgba(60,54,40,0.22)');
  for (let i = 0; i < r.n * 1.5; i++) blot(g, 8 + rnd(k, i) * (L - 20), 3 + rnd(i, k) * 14, 3 + rnd(k + i) * 6, 2.4, 'rgba(136,72,40,' + (0.24 + 0.3 * rnd(i, k + 2)).toFixed(2) + ')', 0.2);
  g.restore();
  for (let i = 0; i < r.n; i++) {   // lightening holes
    const f = (i + 0.75) / (r.n + 0.35), u = L * f, v = 9 + 14 * f * f, q = 4.6 - f * 2;
    blot(g, u, v, q * 1.4, q, '#24211a', f * 0.5); blot(g, u - 0.7, v + 0.9, q * 1.1, q * 0.7, '#3d392d', f * 0.5);
  }
  rect(g, -2, -4, 7, 30, INK); rect(g, -1, -3, 5, 27, '#8a8570'); rect(g, -1, -3, 1.6, 27, '#d8d1b6');   // shell flange
  g.restore();
}
function ribShadow(g, r) {
  const L = r.n * T;
  g.save();
  if (r.s < 0) g.translate(r.x * T + 9, r.y * T + 13); else { g.translate((r.x + r.n) * T + 9, r.y * T + 13); g.scale(-1, 1); }
  ribPath(g, L, 0, 0); g.fillStyle = SHADE + '0.44)'; g.fill();
  g.restore();
}
/** The unseen upper half of a frame still throws its shadow across the lane, up to the centre line. */
function archShadow(g, r) {
  if (r.cx == null) return;
  const x0 = (r.s < 0 ? r.x + r.n : r.x) * T, x1 = r.cx * T, y = r.y * T + 24, dx = x1 - x0;
  g.fillStyle = SHADE + '0.3)'; g.beginPath(); g.moveTo(x0, y - 9);
  g.quadraticCurveTo(x0 + dx * 0.5, y - 1, x1, y + 17); g.lineTo(x1, y + 22); g.quadraticCurveTo(x0 + dx * 0.5, y + 12, x0, y + 9); g.fill();
}
/** Keel girder on its blocks: waist high, runs down the centre line. */
function keelBar(g, k) {
  const w = k.w * T, h = k.h * T;
  g.save(); g.translate(k.x * T, k.y * T);
  rect(g, 3, 5, w - 2, h, SHADE + '0.4)');
  for (let y = 2, j = 0; y < h - 10; y += 16, j++) {
    rect(g, 1, y - 1, w - 2, 13, INK); rect(g, 2, y, w - 4, 11, WOOD[(j + k.y) % 4]); rect(g, 2, y, w - 4, 2, 'rgba(255,232,196,0.14)');
    disc(g, 6, y + 5.5, 1.3, '#1d1812'); disc(g, w - 6, y + 5.5, 1.3, '#1d1812');
  }
  rect(g, 14, -1, 36, h + 2, INK); rect(g, 15, 0, 34, h, '#7c7763');
  rect(g, 15, 0, 7, h, '#a8a188'); rect(g, 43, 0, 6, h, '#4c4839'); rect(g, 28, 0, 8, h, '#bdb59a'); rect(g, 34, 0, 2, h, '#5f5b4a');
  for (let y = 8; y < h; y += 16) { disc(g, 18.5, y, 1.5, '#37342a'); disc(g, 46, y, 1.5, '#1c1a14'); }
  g.translate(14, 0); rust(g, 36, h, k.h + 1, k.y, 0.42);
  g.restore();
}

// ── yard props: each is drawn at its own origin, w × h px ────────────────────────────────────────────────────────────

/** Timber cradle under a heavy piece: it takes up the whole footprint that the piece blocks. */
function cradle(g, w, h, k = 0) {
  rect(g, 1, 1, w - 2, h - 2, 'rgba(8,11,11,0.62)');
  for (const x of [5, w - 18]) { rect(g, x - 1, 0, 15, h, INK); rect(g, x, 1, 13, h - 2, '#4a3a27'); rect(g, x, 1, 2, h - 2, 'rgba(255,232,196,0.14)'); }
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * (h - 18) / 2;
    rect(g, 0, y - 1, w, 14, INK); rect(g, 1, y, w - 2, 11, WOOD[(k + i) % 3]); rect(g, 1, y, w - 2, 1.5, 'rgba(255,232,196,0.2)'); rect(g, 9, y + 6, w - 24, 1, 'rgba(20,14,8,0.5)'); rect(g, w - 5, y, 4, 11, '#8b6d4b');
  }
}

const LONG = new Set(['pipes', 'bars', 'timber', 'shaft', 'jig', 'staging', 'chain']);
const TALL = new Set(['curved', 'engine', 'block', 'cabin', 'light', 'winch']);
const PROP = {
  /** Steel plates on dunnage, chalked for the cutting bay. */
  plates(g, w, h, k) {
    for (const f of [0.1, 0.46, 0.82]) { rect(g, w * f - 1, 0, 11, h, INK); rect(g, w * f, 1, 9, h - 2, WOOD[1]); }
    for (let i = 0; i < 4; i++) {
      const a = rnd(k, i), W = w - 9 - i * 2 - a * 8, H = h - 9 - i - 5 * rnd(i, k);
      g.save(); g.translate(w / 2 + (a - 0.5) * 9, h / 2 + (rnd(i, k) - 0.5) * 6 - i); g.rotate((rnd(k + i, 4) - 0.5) * 0.045);
      rect(g, -W / 2 - 1, -H / 2 - 1, W + 2, H + 4, INK);
      rect(g, -W / 2, -H / 2, W, H, PLATE[Math.floor(rnd(k, i + 7) * PLATE.length)]);
      rect(g, -W / 2, -H / 2, W, 1.5, 'rgba(236,240,226,0.3)'); rect(g, -W / 2, -H / 2, 1.5, H, 'rgba(236,240,226,0.2)');
      rect(g, -W / 2, H / 2, W, 2, '#20211d');
      if (i === 3) {
        g.translate(-W / 2, -H / 2); rust(g, W, H, 4, k);
        rect(g, W * 0.62, 2, 9, H - 4, 'rgba(196,150,69,0.4)');
        g.setLineDash([7, 5]); line(g, CHALK + '0.45)', 1.3, [6, H * 0.36, W * 0.56, H * 0.36, W * 0.56, H - 3]); g.setLineDash([]);
        for (const f of [0.16, 0.38]) { const X = W * f; line(g, CHALK + '0.55)', 1.3, [X - 5, H * 0.66, X + 5, H * 0.66]); line(g, CHALK + '0.55)', 1.3, [X, H * 0.66 - 5, X, H * 0.66 + 5]); }
      }
      g.restore();
    }
  },
  /** Loose pipes between chocks. */
  pipes(g, w, h, k) {
    rect(g, 10, 0, 8, h, WOOD[0]); rect(g, w - 20, 0, 8, h, WOOD[0]);
    const n = Math.max(2, Math.round(h / 13)), d = (h - 4) / n;
    for (let i = 0; i < n; i++) {
      const x = 2 + rnd(k, i) * 9, L = w - 4 - x - rnd(i, k) * 9, y = 2 + i * d, c = rnd(k + 1, i);
      rect(g, x - 1, y - 0.5, L + 2, d, INK);
      steel(g, x, y, L, d - 1, c < 0.4 ? '#b98a68' : c < 0.7 ? '#98a295' : '#7f9389', c < 0.4 ? '#3f271d' : '#26302d');
      disc(g, x + 1, y + d / 2 - 0.5, d / 2 - 1, '#0d1211'); disc(g, x + L - 1, y + d / 2 - 0.5, d / 2 - 1, '#58625b'); disc(g, x + L - 1, y + d / 2 - 0.5, d / 2 - 3, '#0a0e0d');
    }
    rect(g, w * 0.4, 1, 3, h - 2, '#232a28'); rect(g, w * 0.4, 1, 1, h - 2, 'rgba(255,255,255,0.2)');
  },
  /** Rolled sections: H beams and bulb flats for frames. */
  bars(g, w, h, k) {
    rect(g, 14, 0, 9, h, WOOD[2]); rect(g, w - 26, 0, 9, h, WOOD[2]);
    const n = Math.max(2, Math.round(h / 10)), d = (h - 3) / n;
    for (let i = 0; i < n; i++) {
      const x = 1 + rnd(k, i) * 12, L = w - 2 - x - rnd(i, k) * 12, y = 1 + i * d;
      rect(g, x - 1, y, L + 2, d, INK); rect(g, x, y + 0.5, L, d - 1.5, rnd(k, i + 4) < 0.4 ? '#7a4a37' : '#8c8671');
      rect(g, x, y + 0.5, L, 1.4, 'rgba(246,240,216,0.42)'); rect(g, x, y + d * 0.42, L, d * 0.22, 'rgba(18,16,12,0.55)');
    }
  },
  timber(g, w, h, k) {
    const n = Math.max(2, Math.round(h / 11)), d = (h - 3) / n;
    for (let i = 0; i < n; i++) {
      const x = 1 + rnd(k, i) * 10, L = w - 2 - x - rnd(i, k) * 10, y = 1 + i * d;
      rect(g, x - 1, y - 0.5, L + 2, d + 0.5, INK); rect(g, x, y, L, d - 1, WOOD[(k + i) % 4]);
      rect(g, x, y, L, 1.5, 'rgba(255,232,196,0.18)'); rect(g, x + 4, y + d * 0.55, L - 12, 1, 'rgba(20,14,8,0.5)');
      rect(g, x + L - 4, y, 4, d - 1, '#8b6d4b'); rect(g, x, y, 3, d - 1, '#3b2d1d');
    }
  },
  /** Curved shell plates standing in a rack, nested like bowls. */
  curved(g, w, h, k) {
    rect(g, 0, 0, w, h, INK); rect(g, 2, 2, w - 4, h - 9, '#1b2322'); rect(g, 2, h - 8, w - 4, 6, '#2d2a24');
    const n = Math.floor((h - 26) / 9.5);
    for (let i = 0; i <= n; i++) {
      const y = 22 + i * 9.5, c = rnd(k, i), e = 7 + rnd(i, k) * 7;
      const arc = (o, color, width) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(e, y + o); g.quadraticCurveTo(w / 2, y - 30 + o, w - e, y + o); g.stroke(); };
      arc(2.5, INK, 8); arc(0, c < 0.45 ? '#7d4533' : c < 0.75 ? '#a29b82' : '#5e6963', 6); arc(-2.2, 'rgba(255,246,222,0.4)', 1.4);
    }
    for (const x of [3, w * 0.36, w * 0.64, w - 9]) { rect(g, x, 2, 6, h - 4, '#3f4b48'); rect(g, x, 2, 1.6, h - 4, '#7d8b85'); rect(g, x + 1, h - 9, 4, 5, '#b98b42'); }
  },
  /** Stockless anchor, taken off its hawse and laid on a timber cradle. */
  anchor(g, w, h) {
    cradle(g, w, h, 1);
    g.translate(w / 2, h / 2);
    for (const [o, c, lw] of [[2, INK, 5], [0, '#4a5450', 0]]) {
      g.fillStyle = c; g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath();
      g.moveTo(-6, -34 + o); g.lineTo(6, -34 + o); g.lineTo(8, 18 + o); g.lineTo(30, 16 + o); g.lineTo(40, -16 + o); g.lineTo(44, 24 + o); g.lineTo(20, 40 + o);
      g.lineTo(-20, 40 + o); g.lineTo(-44, 24 + o); g.lineTo(-40, -16 + o); g.lineTo(-30, 16 + o); g.lineTo(-8, 18 + o); g.closePath(); g.fill(); if (lw) g.stroke();
    }
    rect(g, -5, -33, 3, 52, '#93a098'); line(g, '#8d9a92', 2, [-39, -12, -30, 18, -20, 24]); rect(g, -18, 26, 36, 4, '#2b3331'); disc(g, 0, 30, 5, '#76827b');
    g.translate(0, -39); ring(g, 8, 6, INK); ring(g, 8, 3, '#8d9a92'); g.translate(0, 39);
    g.translate(-w / 2, -h / 2); rust(g, w, h * 0.7, 5, 11, 0.4);
  },
  /** Anchor chain flaked down in long bights. */
  chain(g, w, h, k) {
    const rows = Math.max(1, Math.floor(h / 17)), d = h / rows;
    rect(g, 1, 1, w - 2, h - 2, 'rgba(12,14,13,0.6)');
    for (let j = 0; j < rows; j++) for (let x = 9, i = 0; x < w - 5; x += 12.5, i++) {
      const y = j * d + d / 2 + Math.sin(i * 0.9 + j * 2 + k) * 2.4;
      if (i & 1) { rect(g, x - 9, y - 3, 18, 6, INK); rect(g, x - 8, y - 2, 16, 4, '#6f7973'); rect(g, x - 8, y - 2, 16, 1.2, '#a5afa6'); }
      else { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 8, 5, 0, 0, TAU); g.stroke(); g.strokeStyle = i % 4 ? '#7b5a45' : '#7d8780'; g.lineWidth = 3.4; g.stroke(); }
    }
  },
  /** Ship's propeller lying on its face. */
  screw(g, w, h) {
    const R = w / 2 - 3;
    cradle(g, w, h);
    g.translate(w / 2, w / 2);
    for (const [ox, oy, c] of [[4, 7, SHADE + '0.45)'], [0, 1.5, INK], [0, 0, '#9d7c45']]) {
      g.save(); g.translate(ox, oy); g.fillStyle = c; g.rotate(0.35);
      for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.moveTo(R * 0.12, 0); g.bezierCurveTo(R * 0.34, -R * 0.62, R * 1.02, -R * 0.5, R, 0.1 * R); g.bezierCurveTo(R * 0.9, R * 0.3, R * 0.42, R * 0.24, R * 0.12, 0); g.fill(); }
      g.restore();
    }
    g.save(); g.rotate(0.35);
    for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); line(g, 'rgba(255,232,176,0.5)', 1.6, [R * 0.3, -R * 0.28, R * 0.62, -R * 0.36, R * 0.92, -R * 0.12]); blot(g, R * 0.62, -R * 0.04, R * 0.26, R * 0.09, 'rgba(62,44,20,0.5)', 0.15); }
    g.restore();
    disc(g, 0, 0, R * 0.25, INK); disc(g, 0, 0, R * 0.21, '#b8945a'); disc(g, -1, -1, R * 0.13, '#dabb80'); disc(g, 0, 0, R * 0.08, '#1a140c');
  },
  /** Propeller shaft on chocks. */
  shaft(g, w, h) {
    for (const f of [0.18, 0.76]) { rect(g, w * f - 1, 1, 14, h - 2, INK); rect(g, w * f, 2, 12, h - 4, WOOD[0]); }
    rect(g, 4, h / 2 - 9, w - 8, 18, INK); steel(g, 5, h / 2 - 8, w - 10, 15, '#c3c8ba', '#3c4643');
    for (const x of [5, w * 0.52, w - 12]) { rect(g, x - 1, h / 2 - 13, 9, 26, INK); steel(g, x, h / 2 - 12, 7, 23, '#9ca69c', '#2f3936'); }
  },
  /** Low work staging: scaffold boards on trestles. */
  staging(g, w, h, k) {
    for (const x of [5, w / 2 - 3, w - 11]) { rect(g, x - 1, 0, 8, h, INK); rect(g, x, 1, 6, h - 2, '#6b7772'); rect(g, x, 1, 1.6, h - 2, '#a9b4ab'); }
    for (let i = 0; i < 3; i++) {
      const x = 1 + 4 * rnd(k, i), L = w - 3 - x - 5 * rnd(i, k), y = 5 + i * 7.4;
      rect(g, x - 1, y - 1, L + 2, 9, INK); rect(g, x, y, L, 6.6, i === 1 ? '#8a7350' : '#77603f'); rect(g, x, y, L, 1.4, 'rgba(255,240,208,0.3)'); rect(g, x + 6, y + 3.4, L - 16, 1, 'rgba(24,16,8,0.45)');
    }
  },
  /** Flat transfer car on the track, a formed shell plate chocked on its deck. */
  cart(g, w, h) {
    for (const x of [9, w - 25]) for (const y of [8, h - 18]) { rect(g, x - 1, y - 1, 18, 12, INK); rect(g, x, y, 16, 10, '#3a4441'); }
    rect(g, 1, 13, w - 2, h - 24, INK); rect(g, 2, 14, w - 4, h - 32, '#a77f35'); rect(g, 2, 14, w - 4, 2, '#dcb566'); rect(g, 2, h - 18, w - 4, 6, '#5b431c');
    rect(g, 14, 9, 7, h - 18, WOOD[1]); rect(g, w - 21, 9, 7, h - 18, WOOD[1]);
    g.beginPath(); g.moveTo(8, 12); g.quadraticCurveTo(w / 2, 2, w - 8, 12); g.lineTo(w - 8, h - 14); g.quadraticCurveTo(w / 2, h - 24, 8, h - 14); g.closePath();
    g.fillStyle = '#7d4432'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    for (let i = 1; i < 5; i++) { const f = i / 5, x = 8 + (w - 16) * f, d = 20 * f * (1 - f); rect(g, x - 1.5, 12 - d, 3, h - 26, '#a35c45'); }
    g.strokeStyle = 'rgba(255,214,186,0.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, 13); g.quadraticCurveTo(w / 2, 3, w - 9, 13); g.stroke();
  },
  /** Low assembly jig: beams with screw jacks. */
  jig(g, w, h) {
    for (const y of [4, h - 13]) { rect(g, 0, y - 1, w, 11, INK); rect(g, 1, y, w - 2, 8, '#596560'); rect(g, 1, y, w - 2, 2, '#93a098'); }
    for (let x = 12; x < w; x += 24) { rect(g, x - 4, 2, 8, h - 4, '#39433f'); disc(g, x, h / 2, 6, INK); disc(g, x, h / 2, 4.4, '#b98b42'); disc(g, x, h / 2, 1.8, '#2b2417'); }
  },
  /** Dock keel block: concrete foot, oak cap, crushed by the last hull that sat on it. */
  keel(g, w, h, k) {
    for (const x of [2, w / 2 + 1]) {
      const v = w / 2 - 4;
      rect(g, x - 1, 1, v + 2, h - 2, INK); rect(g, x, 2, v, h - 4, '#57625d'); rect(g, x, 2, v, 2, '#8a968f'); rect(g, x, h - 9, v, 6, '#2c3532');
      rect(g, x + 3, 12, v - 6, h - 28, INK); rect(g, x + 4, 13, v - 8, h - 30, WOOD[(k + (x > 9 ? 1 : 0)) % 4]);
      for (let y = 18; y < h - 20; y += 7) rect(g, x + 4, y, v - 8, 1, 'rgba(18,12,6,0.55)');
      blot(g, x + v / 2, h / 2, v * 0.3, 7, 'rgba(116,58,34,0.45)');
    }
  },
  /** The engine lifted out of ship No. 13: six cylinders, exhaust trunk, turbocharger, flywheel. */
  engine(g, w, h) {
    rect(g, 0, 0, w, h, INK); rect(g, 1, 1, w - 2, h - 8, '#2a3330'); rect(g, 1, h - 7, w - 2, 6, '#161d1b');                // skid it was lifted out on
    for (let x = 8; x < w - 12; x += 40) { rect(g, x - 1, 1, 18, h - 2, INK); rect(g, x, 1, 16, h - 2, WOOD[(x / 40) & 3]); rect(g, x, 1, 16, 1.5, 'rgba(255,232,196,0.2)'); }
    rect(g, 1, 1, w - 2, 1.5, '#5d6965'); rect(g, 13, 7, w - 34, h - 13, INK); rect(g, 14, 8, w - 36, h - 23, '#4d675f'); rect(g, 14, h - 15, w - 36, 8, '#223029'); rect(g, 14, 8, w - 36, 2, '#93ab9f');
    rect(g, 14, h - 34, w - 36, 17, '#2a3835');                                        // side platform
    for (let x = 17; x < w - 24; x += 5) rect(g, x, h - 33, 1.5, 15, '#5a6a65');
    line(g, '#c49645', 2, [14, h - 17, w - 22, h - 17]);
    for (let i = 0; i < 6; i++) {
      const x = 38 + i * 25;
      rect(g, x - 11, 24, 22, 36, '#1a2522'); rect(g, x - 10, 25, 20, 34, '#6d897e'); rect(g, x - 10, 25, 20, 2, '#a9bfb2');
      disc(g, x, 42, 9.5, INK); disc(g, x, 42, 8.2, '#8fa79b'); disc(g, x - 1, 41, 5, '#c0d0c4'); disc(g, x, 42, 2.6, '#26312d');
      for (let a = 0; a < 6; a++) disc(g, x + 7 * Math.cos(a * TAU / 6), 42 + 7 * Math.sin(a * TAU / 6), 1, '#26312d');
      rect(g, x - 4, 14, 8, 12, INK); steel(g, x - 3, 14, 6, 11, '#b07a5a', '#4b2b1f');
    }
    rect(g, 22, 9, w - 62, 11, INK); steel(g, 23, 10, w - 64, 9, '#c38e6b', '#4d2c1f');
    disc(g, w - 32, 22, 17, INK); disc(g, w - 32, 22, 15, '#7d8a83'); disc(g, w - 33, 21, 10, '#b7c1b6');
    for (let a = 0; a < 9; a++) line(g, '#33403c', 1.6, [w - 32, 22, w - 32 + 9 * Math.cos(a * TAU / 9), 22 + 9 * Math.sin(a * TAU / 9)]);
    disc(g, w - 32, 22, 3.4, '#262f2c');
    rect(g, 1, 14, 13, h - 28, INK); steel(g, 2, 15, 11, h - 30, '#a6afa3', '#323b38'); for (let y = 18; y < h - 16; y += 5) rect(g, 2, y, 11, 1.4, 'rgba(12,16,15,0.6)');
    rect(g, w - 22, h / 2 - 9, 20, 18, INK); steel(g, w - 22, h / 2 - 8, 14, 16, '#a6afa3', '#323b38'); rect(g, w - 8, h / 2 - 14, 6, 28, '#7d8780');
    rust(g, w, h - 20, 9, 13, 0.3);
  },
  /** A finished piece of double bottom: cells of floors and girders. On the square it rides a multi-axle transporter. */
  block(g, w, h, k) {
    let y0 = 0;
    if (w >= 6 * T) {
      rect(g, 0, 0, w, h, INK);
      for (let x = 8; x < w - 14; x += 22) { rect(g, x, 1, 14, 8, '#1f2624'); rect(g, x, h - 10, 14, 8, '#1f2624'); rect(g, x + 2, 2, 10, 2, '#46504c'); }
      rect(g, 2, 8, w - 4, h - 16, '#a77f35'); rect(g, w - 9, 8, 7, h - 16, '#1f2624');
      y0 = 10; g.translate(12, 10); w -= 26; h -= 21;
    }
    rect(g, 0, 0, w, h, INK); rect(g, 2, 2, w - 4, h - 11, '#7a4232'); rect(g, 2, h - 9, w - 4, 7, '#37201a');
    const nx = Math.round((w - 6) / 26), ny = Math.max(1, Math.round((h - 14) / 26)), cw = (w - 7) / nx, ch = (h - 15) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = 4 + i * cw, y = 4 + j * ch;
      rect(g, x + 1, y + 1, cw - 4, ch - 4, '#241815'); rect(g, x + 1, y + 1, cw - 4, 4, '#120d0c'); rect(g, x + 1, y + 1, 3, ch - 4, '#120d0c');
      blot(g, x + cw / 2 - 1, y + ch / 2, cw * 0.2, ch * 0.16, '#3d2820'); rect(g, x, y, cw - 2, 1.5, '#b8765a'); rect(g, x, y, 1.5, ch - 2, '#a0634b');
    }
    line(g, '#c98a6b', 1.4, [2, 2.5, w - 2, 2.5]); rust(g, w, h, 6, k, 0.28);
    if (y0) for (const x of [8, w - 14]) rect(g, x, -2, 5, h + 3, '#c9b08f');
  },
  /** Mooring winch: cable drum and motor. */
  winch(g, w, h) {
    rect(g, 0, 0, w, h, INK); rect(g, 2, 2, w - 4, h - 9, '#3f4b48'); rect(g, 2, h - 7, w - 4, 5, '#1f2725'); rect(g, 2, 2, w - 4, 2, '#7d8b85');
    rect(g, 9, 9, w - 28, h - 24, INK); for (let y = 11; y < h - 17; y += 4) { rect(g, 10, y, w - 30, 3, '#8d8671'); rect(g, 10, y, w - 30, 1, '#cbc3a8'); }
    rect(g, 7, 7, 4, h - 20, '#a77f35'); rect(g, w - 21, 7, 4, h - 20, '#a77f35'); rect(g, w - 16, 12, 11, h - 30, '#56736a'); rect(g, w - 16, 12, 11, 2, '#93ab9f');
  },
  /** The hand wheel of the floodgate, worn bright where someone held it. */
  capstan(g, w, h) {
    g.translate(w / 2, h / 2); g.scale(Math.min(w, h) / T, Math.min(w, h) / T);
    disc(g, 3, 5, 14, SHADE + '0.45)'); disc(g, 0, 0, 14.5, INK); disc(g, 0, 0, 13, '#3a4542'); ring(g, 10.5, 4, '#8a6d3a'); ring(g, 10.8, 1.4, '#e0c183');
    g.save(); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); rect(g, 2, -1.3, 9, 2.6, '#a98548'); } g.restore(); disc(g, 0, 0, 3.4, '#d3b071');
  },
  /** Deckhouse of the work pontoon. */
  cabin(g, w, h) {
    rect(g, 0, 0, w, h, INK); rect(g, 2, 2, w - 4, h - 12, '#8f9689'); rect(g, 2, h - 10, w - 4, 8, '#2f3937'); rect(g, 2, 2, w - 4, 3, '#cdd2c2');
    for (let x = 8; x < w - 10; x += 15) rect(g, x, h - 9, 10, 5, '#1f3a3c');
    rect(g, 10, 10, w * 0.42, h - 30, '#6d756b'); rect(g, 10, 10, w * 0.42, 2, '#b9c0b1'); disc(g, w - 22, 22, 10, INK); disc(g, w - 22, 22, 8, '#7d4432'); disc(g, w - 22, 22, 5, '#0d1110');
    rust(g, w, h - 12, 6, 21, 0.3);
  },
  /** Harbour light at the end of the mole, seen from above. */
  light(g, w) {
    g.translate(w / 2, w / 2);
    disc(g, 7, 11, w / 2 - 2, SHADE + '0.42)'); disc(g, 0, 0, w / 2 - 1, INK); disc(g, 0, 0, w / 2 - 3, '#4a5653'); ring(g, w / 2 - 6, 3, '#63706b');
    disc(g, 0, 0, 31, INK); disc(g, 0, 0, 29, '#c4c4b2'); ring(g, 25, 7, '#a34a35');
    g.save(); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); rect(g, 27, -1, 5, 2, '#d7d3bf'); } g.restore();
    const glow = g.createRadialGradient(0, 0, 3, 0, 0, 44);
    glow.addColorStop(0, 'rgba(255,214,128,0.95)'); glow.addColorStop(0.3, 'rgba(240,164,76,0.4)'); glow.addColorStop(1, 'rgba(240,164,76,0)');
    disc(g, 0, 0, 17, INK); disc(g, 0, 0, 15, '#24403c'); disc(g, 0, 0, 44, glow);
    g.save(); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); rect(g, 10, -0.8, 6, 1.6, '#17201e'); } g.restore(); disc(g, 0, 0, 5, '#ffe9b0');
  },
  /** Concrete wave breakers. */
  tetra(g, w, h, k) {
    for (let y = T / 2, i = 0; y < h; y += T, i++) {
      g.save(); g.translate(w / 2 + (rnd(k, i) - 0.5) * 5, y);
      disc(g, 3, 5, 14, SHADE + '0.4)'); g.rotate(rnd(i, k) * TAU);
      for (const [r, c, o] of [[8, INK, 0], [6.5, '#69746f', 0], [3, '#8d9891', -1.5]]) { g.strokeStyle = c; g.lineWidth = r * 1.5; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 3; a++) { g.moveTo(0, 0); g.lineTo(9 * Math.cos(a * TAU / 3) + o, 9 * Math.sin(a * TAU / 3) + o); } g.stroke(); }
      g.lineCap = 'butt'; disc(g, 0, 0, 5.5, '#a3ada5'); disc(g, 0, 0, 5.5, 'rgba(30,38,36,0.25)');
      g.restore();
    }
  },
};
// ── The east workshops and the salvage beach ─────────────────────────────────────────
// Local coordinates are in pixels. All solids, including the four parts of the sub,
// are clipped to the exact footprints in the collision grid.
function trim(g, w, h, color, edge = '#8d9790') {
  rect(g, 0, 0, w, h, INK);
  rect(g, 2, 2, w - 4, h - 4, color);
  rect(g, 2, 2, w - 4, 2, edge);
  rect(g, 2, 4, 2, h - 6, edge);
  rect(g, w - 5, 3, 3, h - 6, SHADE + '0.42)');
  rect(g, 3, h - 6, w - 6, 4, SHADE + '0.47)');
}
function studs(g, x, y, dx, dy, n) {
  for (let i = 0; i < n; i++) {
    disc(g, x + dx * i, y + dy * i, 2.8, INK);
    disc(g, x + dx * i - .5, y + dy * i - .7, 1.8, '#aeb6a8');
  }
}
function warningStrip(g, x, y, w) {
  rect(g, x, y, w, 8, '#151a18');
  for (let i = 0; i < w - 13; i += 16) {
    line(g, '#d7a24b', 6, [x + i + 4, y + 6, x + i + 10, y + 2]);
  }
}
function vent(g, x, y, w, h) {
  rect(g, x, y, w, h, '#101716');
  for (let v = y + 2; v < y + h - 2; v += 6) rect(g, x + 2, v, w - 4, 2, '#697775');
}
function inspectionCover(g, x, y, r, color) {
  g.save(); g.translate(x, y);
  disc(g, 0, 0, r, INK);
  disc(g, 0, 0, r - 3, color);
  ring(g, r - 5, 2, '#909d93');
  for (let i = 0; i < 8; i++) {
    disc(g, 0, r - 8, 1.8, INK); g.rotate(TAU / 8);
  }
  rect(g, -r * .46, -3, r * .92, 6, INK);
  rect(g, -r * .44, -2, r * .88, 3, '#a7ada2');
  g.restore();
}

function screwBed(g, w, h) {
  trim(g, w, h, '#394545');
  for (const x of [8, w - 46]) for (const y of [8, h - 46]) {
    rect(g, x, y, 38, 38, '#232d2b');
    studs(g, x + 8, y + 8, 22, 0, 2); studs(g, x + 8, y + 30, 22, 0, 2);
  }
  g.translate(w / 2, h / 2);
  ring(g, 111, 13, '#202726'); ring(g, 116, 1.4, '#707e76');
  const bronze = g.createLinearGradient(-10, -54, 36, 44);
  for (const [t,c] of [[0,'#554329'],[.35,'#ac8242'],[.63,'#dbb46c'],[.68,'#bd9150'],[1,'#66432b']]) bronze.addColorStop(t,c);
  for (let i = 0; i < 5; i++) {
    g.rotate(TAU / 5);
    g.beginPath(); g.moveTo(12, -10);
    g.bezierCurveTo(37, -34, 62, -70, 93, -53);
    g.bezierCurveTo(122, -38, 119, 9, 99, 19);
    g.bezierCurveTo(74, 32, 50, 11, 12, 12);
    g.closePath(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = bronze; g.fill();
    g.beginPath(); g.moveTo(21, -10); g.bezierCurveTo(61, -14, 93, -26, 102, -42);
    g.strokeStyle = 'rgba(254,224,158,0.47)'; g.lineWidth = 3; g.stroke();
    for (let j = 0; j < 4; j++) blot(g, 57 + j * 11, -4 - j * 5, 4, 2, '#886039', -.3);
  }
  disc(g, 0, 0, 28, INK); disc(g, 0, 0, 25, '#c79a59');
  ring(g, 21, 3, '#845a32'); disc(g, 0, 0, 14, '#262925'); ring(g, 12, 2, '#65513c');
  for (let i = 0; i < 10; i++) { disc(g, 0, 18, 2, '#51341d'); g.rotate(TAU / 10); }
}

function pressureVessel(g, w, h, k, half) {
  trim(g, w, h, '#453933');
  const barrel = g.createLinearGradient(0, 0, w, 0);
  for (const [t,c] of [[0,'#362c27'],[.14,'#755646'],[.31,'#b08a6c'],[.51,'#946449'],[.83,'#68402e'],[1,'#37271e']]) barrel.addColorStop(t,c);
  rect(g, 2, 5, w - 4, h - 10, barrel); rust(g, w, h, half ? 16 : 55, k);
  for (const y of [3, 35, h / 2 - 5, h - 45, h - 14]) {
    steel(g, 1, y, w - 2, 10, '#888579', '#252b28');
    studs(g, 8, y + 5, 14, 0, Math.floor(w / 14));
  }
  if (half) {
    rect(g, w / 2 - 4, 12, 7, h - 23, '#855036');
    rect(g, w / 2 - 3, 12, 2, h - 23, '#deb98a');
  } else {
    inspectionCover(g, w * .5, 74, 20, '#78543d');
    vent(g, 28, h - 93, 40, 32);
    number(g, 2 + Math.floor(rnd(k) * 3), w / 2 - 6, h - 171, 18, CHALK + '0.6)');
  }
}
function submarine(g, w, h, k, part) {
  const bow = part === 'bow', end = part === 'stern';
  const green = '#3d6261';
  trim(g, w, h, green, '#94aea4');
  const sx = part === 'starboard' ? 96 : 0;
  const skin = g.createLinearGradient(-sx, 0, 160 - sx, 0);
  for (const [t,c] of [[0,'#172629'],[.15,'#396261'],[.33,'#6b8982'],[.58,'#4d6c68'],[.87,'#294747'],[1,'#172b30']]) skin.addColorStop(t,c);
  rect(g, 2, 2, w - 4, h - 4, skin);
  for (let y = 10; y < h; y += 44) {
    rect(g, 2, y, w - 4, 2, '#213b3b'); rect(g, 3, y + 2, w - 6, 1, '#85978c');
    studs(g, 9, y - 4, 23, 0, Math.ceil((w - 18) / 23));
  }
  rust(g, w, h, 11, k, .17);
  if (bow || end) {
    g.save();
    if (end) { g.translate(w, h); g.rotate(Math.PI); }
    g.fillStyle = '#172422'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0);
    g.lineTo(w, 78); g.bezierCurveTo(w - 5, -16, 5, -16, 0, 78); g.closePath(); g.fill();
    for (const x of [14, w - 24]) {
      steel(g, x, 46, 10, h - 52, '#bcc6b4', '#56645d');
      disc(g, x + 5, 54, 3, '#ffc275');
    }
    if (end) {
      rect(g, 45, 19, 70, 40, '#233e3d');
      for (const x of [48,83]) vent(g, x, 22, 29, 34);
      inspectionCover(g, 80, 104, 29, green);
      for (const y of [154, 174]) steel(g, 39, y, 82, 12, '#adbcb1', '#2d4847');
      warningStrip(g, 39, h - 19, 86);
    } else {
      inspectionCover(g, 80, 54, 27, green);
      warningStrip(g, 36, h - 19, 88);
    }
    g.restore();
    number(g, 21, 67, end ? 83 : 84, 20, CHALK + '0.65)');
  } else {
    const x = part === 'port' ? w - 6 : 2;
    rect(g, x, 2, 4, h - 4, '#bd9b61');
    if (w > 36) {
      inspectionCover(g, 31, 60, 17, green);
      vent(g, 17, h - 88, 26, 47);
    }
  }
}

function workshopProp(g, p, w, h, k) {
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  switch (p.style) {
    case 'propeller': screwBed(g, w, h); break;
    case 'boiler': case 'half':
      pressureVessel(g, w, h, k, p.style === 'half'); break;
    case 'bow': case 'stern': case 'port': case 'starboard':
      submarine(g, w, h, k, p.style); break;
    case 'frame': case 'rib':
      trim(g, w, h, '#763e30', '#bd7b59');
      for (let y = 7; y < h - 12; y += 31) {
        rect(g, 8, y, w - 16, 15, '#352621');
        rect(g, 11, y + 2, w - 22, 8, '#241f1b');
        rect(g, 6, y + 17, w - 12, 3, '#cf7351');
        studs(g, 8, y + 23, w - 16, 0, 2);
      }
      rust(g, w, h, 24, k);
      break;
    case 'templates':
      trim(g, w, h, '#3d3d30');
      for (let x = 6; x < w - 7; x += 11) {
        const y = 6 + 7 * rnd(x,k);
        rect(g, x, y, 9, h - y - 6, WOOD[x % 4]); rect(g, x, y, 8, 1.7, '#d9c7a0');
      }
      for (let x = 21; x < w; x += 51) rect(g, x, 0, 5, h, '#6d8280');
      break;
    case 'gantry':
      trim(g, w, h, '#525b54');
      for (const x of [7,w - 15]) steel(g, x, 5, 8, h - 10, '#e8a84c', '#975721');
      warningStrip(g, 0, h - 10, w);
      line(g, '#ceb76c', 4, [10, 6, w - 11, h - 14]);
      line(g, '#ac803c', 4, [10, h - 14, w - 11, 6]);
      break;
    case 'saw':
      trim(g, w, h, '#435654');
      for (let x = 11; x < w; x += 17) rect(g, x, 6, 8, h - 12, '#202d2b');
      g.translate(w / 2, h / 2); disc(g, 0, 0, 21, '#a0b0ac');
      for (let i = 0; i < 18; i++) { rect(g, -2, 19, 5, 6, '#c3cbc0'); g.rotate(TAU / 18); }
      ring(g, 17, 2, '#697777'); disc(g, 0, 0, 8, INK); disc(g, 0, 0, 4, '#c89e4f');
      break;
    case 'forge':
      trim(g, w, h, '#524a3e'); g.translate(w / 2, h / 2);
      disc(g, 0, 0, 42, '#211e19'); ring(g, 38, 5, '#9b7651');
      for (let i = 0; i < 12; i++) {
        rect(g, -8, -34, 15, 10, i % 3 === 1 ? '#733c29' : '#984d28');
        g.rotate(TAU / 12);
      }
      disc(g, 0, 0, 20, '#49211b'); ring(g, 18, 3, '#c26832');
      for (let i = 0; i < 10; i++) blot(g, 25 * rnd(k,i) - 13, 21 * rnd(i,k) - 10, 1 + i % 4, 1.9, '#c77d41', i);
      break;
    case 'battery':
      trim(g, w, h, '#3d5451');
      for (let y = 6; y < h - 21; y += 23) {
        rect(g, 4, y, w - 8, 19, '#121b19'); rect(g, 6, y + 3, w - 12, 13, '#657371');
        disc(g, 10, y + 9, 3, '#b65543'); disc(g, w - 10, y + 9, 3, '#b3bc9e');
      }
      break;
    case 'bridgePanel':
      trim(g, w, h, '#415654');
      vent(g, 6, 6, 27, 20);
      for (const [i,c] of ['#8cb984','#e3b15f','#80463b'].entries()) {
        disc(g, 44 + 15 * i, 15, 7, INK); disc(g, 44 + 15 * i, 15, 4.5, c);
      }
      rect(g, w - 13, 5, 5, 21, '#bcc0a7');
      break;
    case 'bunks':
      trim(g, w, h, '#373f3b');
      for (const x of [4, w / 2 + 2]) {
        rect(g, x, 4, w / 2 - 6, h - 10, '#716e59');
        rect(g, x + 3, 6, w / 2 - 12, 12, '#bcb59a');
        rect(g, x + 1, 22, w / 2 - 8, h - 30, rnd(k,x) > .5 ? '#4c665d' : '#4e585a');
        rect(g, x + 1, 22, w / 2 - 8, 3, '#a49f83');
        for (let y = 29; y < h - 13; y += 8) line(g, SHADE + '0.24)', 1, [x + 2, y, x + 20, y + 2]);
      }
      for (let y = 0; y < h; y += 16) rect(g, 0, y, w, 1, '#26332e');
      break;
    case 'screen':
      trim(g, w, h, '#455961');
      rect(g, 8, 4, 9, h - 9, '#9db0aa');
      for (let y = 9; y < h - 7; y += 15) line(g, '#ce9949', 6, [18, y, w - 3, y + 8]);
      break;
    case 'logs':
      trim(g, w, h, '#463825');
      for (let y = 8; y < h - 6; y += 15) steel(g, 3, y - 5, w - 6, 13, '#a2784b', '#423021');
      for (const x of [12, w - 16]) rect(g, x, 0, 4, h, '#292f2e');
      break;
    case 'platform':
      trim(g, w, h, '#535f59');
      for (let x = 8; x < w - 8; x += 15) rect(g, x, 6, 7, h - 16, '#2d3936');
      warningStrip(g, 0, h - 11, w);
      break;
  }
}

// Small floor paintings. The large loft drawing is made in four clipped panels,
// all measured from the same centre line. No full-map canvas is allocated.
function bodyPlan(g, w, h, k, p) {
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  for (let i = 0; i < h; i += 16) {
    rect(g, 0, i, w, 16, ['#4d483c','#464339','#504a40','#4a463d'][Math.floor(rnd(k,i) * 4)]);
    rect(g, 0, i, w, 1, '#242720');
    for (let x = (i % 48) * 3; x < w; x += 140) rect(g, x, i, 1.5, 16, '#2d2c22');
  }
  g.translate(-p.dx * T, -p.dy * T);
  const chalk = CHALK + '0.82)';
  for (let x = 32; x <= 864; x += 32) {
    line(g, CHALK + '0.26)', 1, [x, 21, x, 491]);
    if (x % 64 === 0) for (const y of [32,480]) line(g, chalk, 2, [x - 6, y, x + 6, y]);
  }
  for (let y = 32; y <= 480; y += 32) line(g, CHALK + '0.22)', 1, [18, y, 878, y]);
  for (const y of [144,368]) line(g, chalk, 2, [20, y, 876, y]);
  for (const side of [-1,1]) {
    g.save(); g.translate(0, 144); g.scale(1,side);
    for (const b of [32,65,91]) {
      g.beginPath(); g.moveTo(66,0); g.bezierCurveTo(77,b,180,b,310,b);
      g.lineTo(520,b); g.bezierCurveTo(700,b,761,b * .35,835,0);
      g.lineWidth = b === 91 ? 3.5 : 1.4; g.strokeStyle = chalk; g.stroke();
    }
    g.restore();
  }
  g.strokeStyle = chalk; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(69, 325); g.lineTo(82,390); g.lineTo(201,430); g.lineTo(717,430);
  g.bezierCurveTo(804, 429, 825, 383, 845, 278); g.bezierCurveTo(724,347,298,339,69,325); g.stroke();
  g.lineWidth = 1.8;
  for (let x = 144; x <= 750; x += 48) {
    g.beginPath(); g.moveTo(x,333); g.bezierCurveTo(x + 9, 391, x + 2, 414, x - 17, 430); g.stroke();
  }
  for (const [x,y,n] of [[37,110,1],[37,350,2],[814,406,4]]) number(g,n,x,y,20,chalk);
}
function planks(g, w, h, vertical, dark = false) {
  if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); [w,h] = [h,w]; }
  rect(g, 0, 0, w, h, dark ? '#273133' : '#3b403a');
  for (let x = 1; x < w; x += 16) {
    rect(g, x, 2, 14, h - 4, dark ? '#506160' : WOOD[(x >> 4) % 4]);
    rect(g, x, 4, 1, h - 8, CHALK + '0.18)');
  }
  for (const y of [1,h - 5]) {
    rect(g, 0, y, w, 4, '#969480');
    for (let x = 8; x < w; x += 32) disc(g, x, y + 2, 2, INK);
  }
}
function floatingLogs(g, w, h, k, p) {
  if (p.south) {
    // The east-west bundles are on top of the vertical ones.
    g.beginPath();
    for (let i = 0; i < p.h; i++) {
      const y = p.y + i;
      if (y < 45 || (y >= 48 && y < 53) || (y >= 57 && y < 61) || (y >= 64 && y < 69)
        || (y >= 73 && y < 76) || y >= 79) g.rect(0, i * T, w, T);
    }
    g.clip(); g.translate(w,0); g.rotate(Math.PI / 2); [w,h] = [h,w];
  }
  rect(g, 0, 0, w, h, '#0a2525');
  for (let y = 0; y < h; y += 16) {
    const stagger = Math.floor(rnd(y,k) * 9);
    for (let x = -stagger; x < w; x += 96) {
      const left = Math.max(x, 0), length = Math.min(x + 94, w) - left;
      if (length <= 0) continue;
      steel(g, left, y + 1, length, 14, (x + y) % 3 ? '#816044' : '#9e7951', '#342e22');
      line(g, SHADE + '0.35)', 1.5, [left, y + 5, left + length, y + 7]);
      if (x > 0) rect(g, x, y + 3, 3, 10, '#c8a470');
    }
  }
  for (let x = 18; x < w; x += 84) {
    rect(g, x, 0, 7, h, INK);
    rect(g, x + 2, 0, 3, h, '#a69876');
    for (let y = 1; y < h; y += 16) rect(g, x + 1, y, 5, 3, '#564935');
  }
}
function launch(g, w, h) {
  g.translate(w / 2, h / 2);
  const r = Math.min(w * .43, h * .2), len = h * .46;
  g.fillStyle = '#925437'; g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, -len); g.quadraticCurveTo(r, -len * .8, r, -len * .26);
  g.lineTo(.91 * r, len); g.lineTo(-.91 * r, len); g.lineTo(-r, -len * .26);
  g.quadraticCurveTo(-r, -len * .8, 0, -len); g.closePath(); g.fill(); g.stroke();
  rect(g, -r + 5, -len * .43, r * 2 - 10, len * 1.32, '#392e24');
  for (const y of [-.28,.2,.66]) rect(g, -r, len * y, r * 2, 8, '#bba57c');
  rect(g, -6, len - 11, 12, 19, '#161a19');
}
const WORKSHOP_FLOOR = {
  bodyPlan,
  gangway(g,w,h) { planks(g,w,h,false); },
  walkway(g,w,h) { planks(g,w,h,true); },
  drawbridge(g,w,h) {
    planks(g,w,h,false,true);
    for (let x = 10; x < w; x += 26) rect(g,x,h / 2 - 2,16,4,CHALK+'0.64)');
    for (const x of [3, w - 14]) {
      rect(g,x,0,11,h,INK); rect(g,x+2,0,5,h,'#9c752c');
      studs(g,x+6,10,0,21,9);
    }
  },
  pad(g,w,h) {
    g.translate(w / 2,h / 2); ring(g,161,16,'#262e2c'); ring(g,166,2,'#92937e');
    for (let i = 0; i < 32; i++) { rect(g,153,-4,16,8,'#9a7940'); g.rotate(TAU / 32); }
  },
  pit(g,w,h,k) {
    rect(g,T,T,w-2*T,h-2*T,'#1d1a18');
    rect(g,T+6,T+6,w-2*T-12,h-2*T-12,'#352b24');
    g.translate(w/2,h/2); ring(g,77,9,'#120f0f'); ring(g,70,3,'#966546');
    for (let i=0;i<7;i++) {
      g.rotate(TAU/7);
      blot(g,54,0,14,7,'#1b1816',i+k); rect(g,11,-5,41,10,'#271a15');
    }
  },
  tension(g,w,h) {
    rect(g,0,11,w,h-22,'#232b2a');
    steel(g,0,15,w,h-30,'#353e3c','#0b100f');
    for (const y of [7,h-11]) rect(g,0,y,w,4,'#929c8e');
    for (let x=0;x<w;x+=16) rect(g,x,1,2,x%64 ? 6 : 11,'#d6b06d');
    for (let x=0;x<w;x+=48) rect(g,x,h/2-1,35,2,'#848f84');
  },
  lograft: floatingLogs,
  towrail(g,w,h) {
    for (const y of [0,h-T]) {
      for (let x=0;x<w;x+=16) rect(g,x+1,y+4,8,24,'#29302d');
      for (const t of [6,22]) steel(g,0,y+t,w,5,'#bdc4b8','#34433d');
      rect(g,0,y+14,w,3,'#aa7833');
    }
  },
  model(g,w,h) { g.translate(0,h); g.rotate(-Math.PI/2); launch(g,h,w); },
  tubeHatch(g,w,h) {
    planks(g,w,h,false,true);
    for (const y of [1,h-10]) warningStrip(g,0,y,w);
  },
  grating(g,w,h) {
    rect(g,0,0,w,h,'#283635');
    for (let y=0;y<h;y+=6) rect(g,3,y,w-6,2,'#677974');
    for (const x of [1,w-3]) rect(g,x,0,2,h,'#98a398');
  },
  launch,
  stakes(g,w,h) {
    for (const [x,y] of [[12,h-19],[168,h-19]]) {
      disc(g,x+3,y+5,12,INK); disc(g,x,y,12,'#786147'); disc(g,x,y,7,'#9c825e');
    }
    line(g,'#b39c75',3,[168,h-19,204,h-105]);      // to the stern of the boat
  },
  stopbar(g,w,h) {
    for (let y=7;y<h-8;y+=18) line(g,CHALK+'0.6)',6,[w-24,y+11,w-16,y]);
  },
  section(g,w,h) {
    // Cross-cut ends run back towards the keel of the same broken ship.
    g.fillStyle = 'rgba(97,58,39,0.44)';
    g.beginPath(); g.moveTo(38,14); g.lineTo(w-38,14); g.lineTo(w-38,h-74);
    g.quadraticCurveTo(w/2,h+25,38,h-74); g.closePath(); g.fill();
    g.lineWidth=8; g.strokeStyle='#784b37'; g.stroke();
    for (let y=6;y<h-35;y+=32) {
      rect(g,0,y,w,8,'#322d28'); rect(g,0,y,w,2,'#987155');
    }
    for (const x of [92,w-95]) rect(g,x,0,3,h,'#716552');
    number(g,13,w/2-29,62,38,CHALK+'0.6)');
  },
  sawcuts(g,w,h) {
    for (let x=5;x<w;x+=39) line(g,'#282621',2,[x,0,x+4,h]);
    for (let y=8;y<h;y+=36) line(g,'#795437',2,[0,y,w,y-8]);
  },
  rug(g,w,h,k) {
    rect(g,0,0,w,h,rnd(k)<.5?'#674d42':'#495752');
    for (const x of [6,w-10]) rect(g,x,0,4,h,'#a99e81');
  },
  bath(g,w,h) {
    rect(g,0,0,w,h,'#777969'); rect(g,7,7,w-14,h-14,'#365753');
    for (let i=16;i<w;i+=16) {
      rect(g,i,7,1,h-14,'#627d74'); rect(g,7,i,w-14,1,'#627d74');
    }
    for (let i=8;i<h-4;i+=23) rect(g,0,i,6,2,'#bbb8a5');
  },
  carrierGate(g,w,h) {
    rect(g,0,0,9,h,'#171c1a');
    for(let y=8;y<h-12;y+=22) line(g,'#d7a249',6,[2,y,8,y+10]);
    for(const y of [h/2-22,h/2+22]) line(g,CHALK+'0.55)',5,[w/2,y-12,w/2-15,y,w/2,y+12]);
  },
  // Match the stepped tops of the nine piles. The apron below them is low cover.
  heap(g,w,h,k,p) {
    g.beginPath();
    g.rect(T,0,w-2*T,h-T); g.rect(0,2*T,T,h-3*T); g.rect(w-T,T,T,h-3*T);
    g.clip();
    rect(g,0,0,w,h,'#262d2b');
    const metal = [['#8a5340','#604238','#784d39'],['#6b7d77','#525f5a','#506162'],['#706459','#51463e','#706c59']][p.n];
    for (let i=0;i<w*h/370;i++) {
      const x=rnd(k,i)*w, y=rnd(i,k)*(h-T), l=26+Math.floor(rnd(k+1,i)*54);
      const d = [9,14,27][p.n];
      g.save(); g.translate(x,y); g.rotate((rnd(k-i)-.5)*1.8);
      rect(g,-l/2-2,-d/2-1,l+4,d+5,'rgba(4,8,8,0.8)');
      rect(g,-l/2,-d/2,l,d,metal[i%3]);
      rect(g,-l/2,-d/2,l,2,CHALK+'0.38)');
      if (!p.n) rect(g,-l/2,1,l,2,'#302826');
      if (p.n===1) {
        rect(g,-l/2,3,l,4,'#3d4844');
        blot(g,l/2-1,0,3,6,INK);
      }
      if (p.n===2) {
        rect(g,-l/2+1,-d/2,2,d,'#7f7768');
        for (const x of [4-l/2,l/2-4]) disc(g,x,-8,2,INK);
        rust(g,l/2,d/2,2,k-i);
      }
      g.restore();
    }
  },
  tube(g,w,h) {
    rect(g,0,0,w,h,'#242925');
    for(let y=6;y<h;y+=20) rect(g,0,y,w,3,'#51514a');
    for(const y of [6,h-16]) warningStrip(g,0,y,w);
  },
  chalk(g,w,h) {
    for (let i=0;i<4;i++) {
      const x=i*w/4;
      line(g,CHALK+'0.3)',2,[x,1,x,h-1,x+65,h-1]);
      number(g,1+i,x+25,h/2-12,22,CHALK+'0.58)');
    }
  },
};

function drawProp(g, p, openings) {
  const w = p.w * T, h = p.h * T, k = p.x * 13 + p.y * 7;
  g.save(); g.translate(p.x * T, p.y * T);
  // The stacks at the bridge heads must not cast shadows onto the old dock.
  if (openings?.some(([x, y, dx, dy]) => p.x >= x && p.x < x + dx && p.y >= y && p.y < y + dy)) {
    g.beginPath(); g.rect(0, 0, w, h); g.clip();
  }
  if (TALL.has(p.kind) && p.kind !== 'light') { rect(g, 7, 10, w, h, SHADE + '0.3)'); rect(g, 4, 6, w, h, SHADE + '0.3)'); }
  else if (!['capstan', 'light', 'tetra'].includes(p.kind)) rect(g, 3, 5, w - 1, h - 1, SHADE + '0.38)');
  // a turned prop keeps the light on its upper left: its local top edge becomes the left edge
  if (p.style) workshopProp(g, p, w, h, k);
  else if (LONG.has(p.kind) && p.h > p.w) { g.translate(0, h); g.rotate(-Math.PI / 2); PROP[p.kind](g, h, w, k); } else PROP[p.kind](g, w, h, k);
  g.restore();
}

// ── rails, crane feet ────────────────────────────────────────────────────────────────────────────────────────────────

function paintRail(g, r) {
  const L = (r.vertical ? r.h : r.w) * T, W = 2 * T;
  g.save(); g.translate(r.x * T, r.y * T);
  if (r.vertical) { g.translate(0, L); g.rotate(-Math.PI / 2); }
  rect(g, 0, 5, L, W - 10, 'rgba(6,11,11,0.36)');
  for (let x = 6; x < L - 6; x += 22) { rect(g, x, 8, 8, W - 16, '#2b312d'); rect(g, x, 8, 8, 1, 'rgba(255,255,255,0.07)'); }
  for (const y of [15, W - 19]) { rect(g, 0, y - 1, L, 7, '#121918'); rect(g, 0, y, L, 4, '#7f8c86'); rect(g, 0, y, L, 1.4, '#c9d2ca'); }
  for (const x of [1, L - 11]) { rect(g, x, 8, 10, W - 16, INK); rect(g, x + 1, 9, 8, W - 18, '#b98b42'); rect(g, x + 1, 20, 8, 7, '#1a2220'); rect(g, x + 1, W - 28, 8, 7, '#1a2220'); }
  g.restore();
}
/** Foot of the gantry: wheel bogie on the rail and the lower part of the leg. */
function craneFoot(g, x, y) {
  g.save(); g.translate(x * T, y * T);
  rect(g, 9, 14, 60, 60, SHADE + '0.38)');
  rect(g, 2, 0, 60, 64, INK);
  for (const wy of [3, 48]) { rect(g, 12, wy, 12, 13, '#262e2c'); rect(g, 40, wy, 12, 13, '#262e2c'); rect(g, 12, wy, 12, 2, '#6b7772'); rect(g, 40, wy, 12, 2, '#6b7772'); }
  rect(g, 4, 11, 56, 38, '#6b4f22'); rect(g, 4, 11, 56, 32, '#b98f3e'); rect(g, 4, 11, 56, 3, '#e2bd70');
  g.save(); g.beginPath(); g.rect(4, 43, 56, 7); g.clip(); g.fillStyle = '#17191a';
  for (let i = -10; i < 70; i += 14) { g.beginPath(); g.moveTo(i, 50); g.lineTo(i + 7, 43); g.lineTo(i + 14, 43); g.lineTo(i + 7, 50); g.fill(); }
  g.restore();
  rect(g, 17, 15, 30, 25, INK); rect(g, 19, 17, 26, 21, '#caa253'); rect(g, 19, 17, 26, 3, '#ecd08f'); rect(g, 38, 17, 7, 21, '#84642a');
  g.restore();
}

// ── dry dock ─────────────────────────────────────────────────────────────────────────────────────────────────────────

function paintDock(g, d) {
  const x = d.x * T, y = d.y * T, w = d.w * T, h = d.h * T, D = d.step * T;
  // broad coping round the basin with a worn yellow edge line
  rect(g, x - 40, y - 40, w + 40, h + 80, 'rgba(122,136,128,0.13)');
  for (let i = -1; i < d.w / 2; i++) { rect(g, x + i * 64 + 24, y - 40, 1.5, 40, 'rgba(4,8,8,0.5)'); rect(g, x + i * 64 + 24, y + h, 1.5, 40, 'rgba(4,8,8,0.5)'); }
  for (let j = 0; j < d.h / 2; j++) rect(g, x - 40, y + j * 64 + 14, 40, 1.5, 'rgba(4,8,8,0.5)');
  const mark = (px, py, pw, ph, k) => { if (rnd(k, d.x) > 0.16) rect(g, px, py, pw, ph, 'rgba(202,154,70,' + (0.34 + 0.36 * rnd(k, 5)).toFixed(2) + ')'); };
  for (let i = 0; i * 26 < w + 10; i++) { mark(x - 9 + i * 26, y - 12, 23, 4.5, i); mark(x - 9 + i * 26, y + h + 8, 23, 4.5, i + 60); }
  for (let j = 0; j * 26 < h + 14; j++) mark(x - 12, y - 8 + j * 26, 4.5, 23, j + 120);
  // altars: steps go down on three sides, the floodgate closes the fourth
  const n = 5, s = D / n;
  for (let i = 0; i < n; i++) {
    const o = i * s, X = x + o, Y = y + o, wi = w - o, hi = h - 2 * o, c = 1 - i / (n + 1.2);
    rect(g, X, Y, wi, hi, 'rgb(' + Math.round(26 + 48 * c) + ',' + Math.round(34 + 54 * c) + ',' + Math.round(33 + 50 * c) + ')');
    rect(g, X, Y, wi, 5, SHADE + '0.5)'); rect(g, X, Y, 5, hi, SHADE + '0.45)');                                    // north and west faces lie in shade
    rect(g, X, Y + hi - 3, wi, 3, 'rgba(226,234,220,0.24)'); rect(g, X, Y + hi - s, wi, 1.5, SHADE + '0.4)');       // the south steps catch the light
    if (i > 1) { rect(g, X, Y + 5, wi, 3, 'rgba(46,78,60,0.35)'); rect(g, X, Y + hi - s + 2, wi, 4, 'rgba(46,78,60,0.3)'); }
  }
  // basin floor: wet concrete, slab joints, silt along the walls
  const fx = x + D, fy = y + D, fw = w - D - T, fh = h - 2 * D;
  rect(g, fx, fy, fw, fh, '#1c2625');
  for (let i = 0; i < fw / 96; i++) for (let j = 0; j < fh / 112; j++) {
    rect(g, fx + i * 96, fy + j * 112, 95, 111, 'rgba(190,214,204,' + (0.015 + 0.05 * rnd(i, j + 2)).toFixed(3) + ')');
    rect(g, fx + i * 96, fy + j * 112, 95, 1.2, 'rgba(210,228,220,0.07)');
  }
  for (let i = 0; i < 3; i++) { rect(g, fx, fy, fw, 34 - i * 11, SHADE + '0.2)'); rect(g, fx, fy, 26 - i * 8, fh, SHADE + '0.18)'); }
  const cy = fy + fh / 2;
  // where ship No. 13 lay: a hull-shaped patch without silt, bow towards the dock head
  g.beginPath(); g.moveTo(fx + 26, cy);
  g.bezierCurveTo(fx + 90, cy - 130, fx + 190, cy - 178, fx + 300, cy - 180); g.lineTo(fx + fw - 70, cy - 172); g.lineTo(fx + fw - 44, cy - 128);
  g.lineTo(fx + fw - 44, cy + 128); g.lineTo(fx + fw - 70, cy + 172); g.lineTo(fx + 300, cy + 180); g.bezierCurveTo(fx + 190, cy + 178, fx + 90, cy + 130, fx + 26, cy);
  g.fillStyle = 'rgba(134,148,136,0.13)'; g.fill(); g.setLineDash([26, 12, 9, 14]); g.strokeStyle = CHALK + '0.22)'; g.lineWidth = 3; g.stroke(); g.setLineDash([]);
  rect(g, fx + 20, cy + 45, fw - 30, 12, '#0a1010'); rect(g, fx + 20, cy + 45, fw - 30, 1.5, 'rgba(0,0,0,0.6)');     // drain
  for (let i = fx + 24; i < fx + fw - 16; i += 9) rect(g, i, cy + 46, 5, 10, '#4a5753');
  rect(g, fx + fw - 58, cy + 62, 46, 40, INK); for (let i = 0; i < 6; i++) rect(g, fx + fw - 55 + i * 7, cy + 65, 4, 34, '#46524e');   // sump
  for (let i = 0; i < 13; i++) {   // puddles mirror the evening sky
    const px = fx + 30 + rnd(i, 21) * (fw - 70), py = fy + 26 + rnd(i, 33) * (fh - 48), rx = 20 + 30 * rnd(i, 4), ry = 8 + 12 * rnd(i, 6);
    blot(g, px, py, rx, ry, '#142f31'); blot(g, px - rx * 0.12, py - 1, rx * 0.82, ry * 0.72, '#1d4042'); blot(g, px - rx * 0.25, py - ry * 0.3, rx * 0.4, ry * 0.16, 'rgba(190,220,214,0.22)');
  }
  line(g, 'rgba(202,154,70,0.28)', 3, [fx + 30, cy, fx + fw - 80, cy]);
  for (const [sx, sy, sw, sh, dir] of d.stairs) dockStair(g, sx * T, sy * T, sw * T, sh * T, dir);
  const post = (px, py) => { if (!d.stairs.some(([sx, sy, sw, sh]) => px > sx * T - 12 && px < (sx + sw) * T + 12 && py > sy * T - 12 && py < (sy + sh) * T + 12)) bollard(g, px, py); };
  for (let i = 0; i * 96 < w - 40; i++) { post(x + 48 + i * 96, y + 9); post(x + 48 + i * 96, y + h - 8); }
  for (let j = 0; j < 6; j++) post(x + 8, y + 48 + j * 96);
  number(g, d.no, x - 80, y + h / 2 - 158, 50, CHALK + '0.42)');
  paintGate(g, d.gate, fx + fw);
}
function bollard(g, x, y) { disc(g, x + 2, y + 3, 8, SHADE + '0.5)'); disc(g, x, y, 7.5, INK); disc(g, x, y, 6, '#4d5a56'); disc(g, x - 1.5, y - 1.5, 3, '#9aa69e'); }
function dockStair(g, x, y, w, h, dir) {
  g.save(); g.translate(x + w / 2, y + h / 2);
  const flat = dir === 'w' || dir === 'e';
  g.rotate(dir === 'n' ? 0 : dir === 's' ? Math.PI : dir === 'w' ? -Math.PI / 2 : Math.PI / 2);
  const W = flat ? h : w, H = flat ? w : h, n = 8;   // local y runs down into the basin
  for (let i = 0; i < n; i++) {
    const c = 1 - i / (n + 2), yy = -H / 2 + i * H / n;
    rect(g, -W / 2, yy, W, H / n + 0.5, 'rgb(' + Math.round(38 + 46 * c) + ',' + Math.round(46 + 50 * c) + ',' + Math.round(44 + 46 * c) + ')');
    rect(g, -W / 2, yy, W, 2, dir === 's' ? 'rgba(226,234,220,0.35)' : 'rgba(226,234,220,0.2)'); rect(g, -W / 2, yy + H / n - 2, W, 2, SHADE + '0.4)');
  }
  if (flat) for (let i = 0; i < 3; i++) line(g, 'rgba(202,154,70,0.55)', 5, [-W / 4, -H / 2 + 8 + i * 18, 0, -H / 2 + 20 + i * 18, W / 4, -H / 2 + 8 + i * 18]);
  for (const s of [-1, 1]) { rect(g, s * (W / 2 - 2) - 2.5, -H / 2 - 4, 5, H + 8, INK); rect(g, s * (W / 2 - 2) - 1.5, -H / 2 - 4, 3, H + 8, '#c49645'); }
  g.restore();
}
/** The floodgate (caisson): a walkable steel deck between the basin and the sea. */
function paintGate(g, [gx, gy, gw, gh], face) {
  const x = gx * T, y = gy * T, w = gw * T, h = gh * T;
  rect(g, face, y + 2 * T, x - face, h - 4 * T, '#1b2422');                                                             // stiffened skin towards the basin
  for (let j = y + 2 * T + 4; j < y + h - 2 * T; j += 22) { rect(g, face + 4, j, x - face - 4, 5, '#46524e'); rect(g, face + 4, j, x - face - 4, 1.5, '#84918a'); if (rnd(j) < 0.6) rect(g, face + 6, j + 6, 5, 14, 'rgba(126,66,38,0.5)'); }
  rect(g, x, y, w, h, '#36423f');
  for (let j = 0; j < h; j += 48) { rect(g, x, y + j, w, 1.5, 'rgba(4,8,8,0.7)'); rect(g, x, y + j + 1.5, w, 1, 'rgba(255,255,255,0.08)'); for (const i of [14, w / 2, w - 14]) disc(g, x + i, y + j + 7, 1.6, 'rgba(190,204,196,0.35)'); }
  for (let j = 8; j < h; j += 12) for (let i = 18; i < w - 14; i += 12) rect(g, x + i + ((j / 12) & 1) * 6, y + j, 5, 1.2, 'rgba(180,198,190,0.09)');
  for (const i of [2, w - 9]) { rect(g, x + i, y, 7, h, '#232b29'); for (let j = 0; j < h; j += 26) rect(g, x + i, y + j, 7, 13, '#b98b42'); }
  rect(g, x + w - 2, y, 6, h, INK); rect(g, x + w - 1, y, 2, h, '#5d6965');                                              // seal on the sea side
  g.save(); g.translate(x, y); rust(g, w, h, 12, 5, 0.26); g.restore();
}

// ── paint and fittings flush with the ground: each is drawn at its own origin, w × h px ──────────────────────────────

const worn = (k, i, a) => 'rgba(202,154,70,' + (a * (0.35 + 0.65 * rnd(k, i))).toFixed(2) + ')';
const DECAL = {
  ...WORKSHOP_FLOOR,
  /** Outline of a storage bay, worn by the forklifts. */
  bay(g, w, h, k) {
    for (let x = 0, i = 0; x < w; x += 24, i++) { const l = Math.min(20, w - x); rect(g, x, 0, l, 3, worn(k, i, 0.5)); rect(g, x, h - 3, l, 3, worn(k, i + 40, 0.5)); }
    for (let y = 0, i = 0; y < h; y += 24, i++) { const l = Math.min(20, h - y); rect(g, 0, y, 3, l, worn(k, i + 80, 0.5)); rect(g, w - 3, y, 3, l, worn(k, i + 120, 0.5)); }
  },
  number(g, w, h, k, p) { number(g, p.no, 0, 0, h, CHALK + '0.4)'); },
  /** Steel threshold with the track of a sliding door. */
  sill(g, w, h) {
    const up = h > w; if (up) { g.translate(0, h); g.rotate(-Math.PI / 2); [w, h] = [h, w]; }
    rect(g, 0, 0, w, h, '#2f3937');
    for (let y = 4; y < h - 2; y += 8) for (let x = 4 + (y & 8 ? 6 : 0); x < w - 4; x += 12) rect(g, x, y, 5, 1.3, 'rgba(190,206,198,0.15)');
    rect(g, 0, 12, w, 8, '#0d1312'); rect(g, 0, 12, w, 1.4, '#76837d'); rect(g, 0, 19, w, 1.4, '#55615c'); rect(g, 0, 0, w, 1.4, 'rgba(190,206,198,0.3)'); rect(g, 0, h - 1.4, w, 1.4, 'rgba(4,8,8,0.6)');
    for (const x of [0, w - 7]) for (let y = 0; y < h; y += 10) rect(g, x, y, 7, 5, '#b98b42');
  },
  /** Mould loft: the frames of No. 14 drawn full size on a pale floor, stern sections left, bow sections right. */
  loft(g, w, h) {
    rect(g, 3, 3, w - 6, h - 6, 'rgba(206,208,186,0.17)'); g.strokeStyle = CHALK + '0.2)'; g.lineWidth = 1;
    g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(8, h * i / 7); g.lineTo(w - 8, h * i / 7); g.moveTo(w * i / 7, 8); g.lineTo(w * i / 7, h - 8); } g.stroke();
    line(g, CHALK + '0.55)', 2, [w / 2, 10, w / 2, h - 16]);
    for (const s of [-1, 1]) for (let i = 1; i <= 6; i++) {
      const b = (w / 2 - 14) * i / 6, f = s > 0 ? 0.55 : 0.9;
      g.strokeStyle = i & 1 ? CHALK + '0.55)' : 'rgba(214,120,84,0.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(w / 2 + s * b, 16);
      g.bezierCurveTo(w / 2 + s * b * f, h * 0.55, w / 2 + s * b * f * 0.9, h - 20 - i * 3, w / 2, h - 18); g.stroke();
    }
  },
  /** Keep-clear lines along the transfer track. */
  lane(g, w, h, k) { for (let x = 0, i = 0; x < w; x += 30, i++) { rect(g, x, 0, 26, 3, worn(k, i, 0.55)); rect(g, x, h - 3, 26, 3, worn(k, i + 50, 0.55)); } },
  /** Primer overspray round a clean rectangle where a plate lay. */
  spray(g, w, h, k) {
    g.fillStyle = 'rgba(134,62,40,0.13)';
    for (let i = 0; i < 4; i++) { g.beginPath(); g.rect(-9 + i * 5, -8 + i * 5, w + 18 - i * 10, h + 16 - i * 10); g.rect(13, 12, w - 26, h - 24); g.fill('evenodd'); }
    for (let i = 0; i < 9; i++) blot(g, rnd(k, i) * w, i & 1 ? 3 : h - 3, 5 + 8 * rnd(i, k), 3, 'rgba(150,72,46,0.2)');
  },
  hatch(g, w, h, k) {
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.lineWidth = 5;
    for (let i = -h, j = 0; i < w; i += 22, j++) { g.strokeStyle = worn(k, j, 0.42); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
    g.restore(); g.strokeStyle = 'rgba(202,154,70,0.34)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  },
  /** Cable trench under steel covers. */
  trench(g, w, h, k) {
    const up = h > w; if (up) { g.translate(w, 0); g.rotate(Math.PI / 2); [w, h] = [h, w]; }
    rect(g, 0, 0, w, h, 'rgba(8,13,12,0.5)');
    for (let x = 1, i = 0; x < w - 2; x += 38, i++) { const l = Math.min(36, w - x - 1); rect(g, x, 2, l, h - 4, rnd(k, i) < 0.2 ? '#4a3a30' : '#36423f'); rect(g, x, 2, l, 1.2, 'rgba(200,214,206,0.2)'); rect(g, x + 4, h / 2 - 1, 5, 2, '#141b19'); }
  },
  /** Chalk strokes: three, a pause, two. */
  tally(g, w, h, k) { for (let i = 0; i < 5; i++) { const x = 3 + i * 6 + (i > 2 ? 9 : 0); line(g, CHALK + '0.72)', 2.2, [x + 2 * rnd(k, i), 1, x - 1 + 2 * rnd(i, k), h - 2]); } },
  /** A lighter sunk at its moorings, seen through the water. */
  wreck(g, w, h, k, p) {
    const L = p.len * T, B = L * 0.13;
    const hull = (o) => { g.beginPath(); g.moveTo(-L / 2 + o, 0); g.bezierCurveTo(-L * 0.38, -B * 0.9 + o, -L * 0.22, -B + o, 0, -B + o); g.lineTo(L * 0.46 - o, -B * 0.86 + o); g.lineTo(L / 2 - o, 0); g.lineTo(L * 0.46 - o, B * 0.86 - o); g.lineTo(0, B - o); g.bezierCurveTo(-L * 0.22, B - o, -L * 0.38, B * 0.9 - o, -L / 2 + o, 0); };
    g.translate(w / 2, h / 2); g.rotate(p.a);
    g.save(); g.translate(8, 12); hull(-3); g.fillStyle = 'rgba(2,10,12,0.4)'; g.fill(); g.restore();
    hull(0); g.fillStyle = 'rgba(92,112,92,0.24)'; g.fill(); g.strokeStyle = 'rgba(158,180,150,0.3)'; g.lineWidth = 3; g.stroke();
    hull(9); g.fillStyle = 'rgba(4,20,22,0.45)'; g.fill(); g.save(); g.clip();
    for (let x = -L / 2 + 22, i = 0; x < L / 2; x += 19, i++) if (rnd(k, i) > 0.18) line(g, 'rgba(150,170,140,' + (0.12 + 0.12 * rnd(i, k)).toFixed(2) + ')', 4, [x, -B, x + 5, 0, x, B]);
    line(g, 'rgba(150,170,140,0.26)', 5, [-L / 2 + 14, 0, L / 2 - 16, 0]); g.restore();
    rect(g, L * 0.24, -B * 0.5, L * 0.13, B, 'rgba(92,112,92,0.3)');
  },
  /** Closed rolling gate across the road, on the line of the fence. */
  gate(g, w, h) {
    rect(g, -10, 24, w + 20, 3, '#0c1211'); rect(g, -10, 24, w + 20, 1, '#6b7772');
    rect(g, 14, 15, w - 26, 13, SHADE + '0.4)'); rect(g, 10, 8, w - 20, 14, INK); rect(g, 11, 9, w - 22, 12, '#b98b42'); rect(g, 11, 9, w - 22, 2, '#e6c57c');
    g.save(); g.beginPath(); g.rect(11, 11, w - 22, 8); g.clip(); g.fillStyle = '#1b1d1a';
    for (let x = 0; x < w; x += 26) { g.beginPath(); g.moveTo(x, 19); g.lineTo(x + 8, 11); g.lineTo(x + 20, 11); g.lineTo(x + 12, 19); g.fill(); }
    g.restore(); rect(g, 11, 19, w - 22, 2, '#5b431c');
    for (const x of [-12, w - 12]) { rect(g, x + 5, 8, 26, 28, SHADE + '0.4)'); rect(g, x - 1, 1, 26, 29, INK); rect(g, x, 2, 24, 20, '#5d6965'); rect(g, x, 2, 24, 2, '#98a59e'); rect(g, x, 22, 24, 7, '#2a3431'); disc(g, x + 12, 12, 5, INK); disc(g, x + 12, 12, 3.6, '#e8a24a'); }
  },
  /** Pool of light in front of a wall lamp. */
  lamp(g, w, h, k, p) {
    const cx = p.dir === 'w' ? w : p.dir === 'e' ? 0 : w / 2, cy = p.dir === 'n' ? h : p.dir === 's' ? 0 : h / 2, R = Math.min(w, h);
    const q = g.createRadialGradient(cx, cy, 4, cx, cy, R);
    q.addColorStop(0, 'rgba(250,200,122,0.34)'); q.addColorStop(0.35, 'rgba(238,172,96,0.16)'); q.addColorStop(1, 'rgba(232,160,84,0)');
    rect(g, 0, 0, w, h, q);
  },
};
const LATE = new Set(['lamp', 'gate', 'heap']);   // also has a part above the walls and fences
function drawDecal(g, p) { g.save(); g.translate(p.x * T, p.y * T); DECAL[p.kind](g, p.w * T, p.h * T, Math.round(p.x * 13 + p.y * 7), p); g.restore(); }
/** The lamp itself: a small hood on the outer face of the wall. */
function lampHead(g, p) {
  const x = (p.dir === 'w' ? p.x + p.w : p.dir === 'e' ? p.x : p.x + p.w / 2) * T, y = (p.dir === 'n' ? p.y + p.h : p.dir === 's' ? p.y : p.y + p.h / 2) * T;
  disc(g, x, y, 15, 'rgba(255,206,128,0.16)'); disc(g, x, y, 6.5, INK); disc(g, x, y, 5, '#b98b42'); disc(g, x, y, 3, '#ffe2a0');
}

// ── ground pass (after the floors, before wall shadows) ──────────────────────────────────────────────────────────────

/** Rows of the berth slab that still show through the water of the basin. */
const RAMP = 4;
/** Berth slab: runs down to the water, wetter and greener the lower it lies, and goes under without a quay edge. */
function paintBerth(g, b) {
  const x = b.x * T, y = b.y * T, w = b.w * T, h = b.h * T, foot = y + h;
  // a hull has to slide over this line: cover the lip, posts and foam that every other shore gets
  rect(g, x + T, foot - 26, w - 2 * T, 26, '#2b3533');
  const deep = g.createLinearGradient(0, foot, 0, foot + RAMP * T);
  deep.addColorStop(0, 'rgba(32,58,54,0.96)'); deep.addColorStop(0.12, 'rgba(26,56,54,0.8)'); deep.addColorStop(1, 'rgba(18,52,52,0)');
  rect(g, x + T, foot, w - 2 * T, RAMP * T, deep);
  for (let i = 1; i <= b.w - 2; i++) {
    rect(g, x + i * T, foot - 26, 1, 26, 'rgba(5,9,9,0.55)');
    for (let j = 0; j < RAMP; j++) rect(g, x + i * T, foot + j * T, 1, T, `rgba(4,14,14,${0.3 - 0.08 * j})`);
    for (let j = 0; j < 3; j++) rect(g, x + (i + rnd(i, j + 40) * 0.7) * T, foot + 3 + 9 * rnd(i, j + 50), 5 + 12 * rnd(i, j + 60), 1.4, 'rgba(206,224,218,0.2)');   // lapping water
  }
  for (const [a, c] of [[0, 24], [27, b.h - 27]]) {   // the road crosses between the two hull blocks
    rect(g, x, y + a * T, w, c * T, 'rgba(116,112,94,0.12)');
    rect(g, x, y + a * T, 3, c * T, 'rgba(202,154,70,0.42)'); rect(g, x + w - 3, y + a * T, 3, c * T, 'rgba(202,154,70,0.42)');
    for (let j = 0; j <= c; j += 6) { rect(g, x, y + (a + j) * T - 1, w, 2, 'rgba(4,8,8,0.5)'); rect(g, x, y + (a + j) * T + 1, w, 1, 'rgba(255,255,255,0.06)'); }
  }
  const wet = g.createLinearGradient(0, y + h - 9 * T, 0, y + h);
  wet.addColorStop(0, 'rgba(12,40,38,0)'); wet.addColorStop(1, 'rgba(10,40,36,0.62)');
  rect(g, x, y + h - 9 * T, w, 9 * T, wet);
  for (let i = 0; i < 26; i++) rect(g, x + 10 + rnd(i, 2) * (w - 40), y + h - 10 - rnd(i, 7) * 60, 14 + 22 * rnd(i, 3), 2.5, 'rgba(74,112,78,0.3)');
}
/** Greased launching ways; they carry on under water and fade out. */
function paintWay(g, [wx, wy, ww, wh], shore) {
  const x = wx * T, w = ww * T;
  for (let y = wy * T, i = 0; y < (wy + wh) * T; y += 32, i++) {
    const wet = y >= shore, a = wet ? Math.max(0, 0.42 - (y - shore) / 420) : 0.72;
    if (a <= 0) break;
    g.globalAlpha = a;
    rect(g, x, y, w, 32, '#2b2218');
    for (let j = 0; j < 4; j++) { rect(g, x + 6 + j * 13.4, y, 12.4, 32, WOOD[(i + j * 3) % 4]); if ((i + j) % 3 === 0) rect(g, x + 6 + j * 13.4, y + 15, 12.4, 1.5, '#1c150d'); }
    rect(g, x + 16, y, 9, 32, 'rgba(18,18,14,0.45)'); rect(g, x + 40, y, 9, 32, 'rgba(18,18,14,0.45)');
    rect(g, x, y, 5, 32, '#59645f'); rect(g, x + w - 5, y, 5, 32, '#59645f'); rect(g, x, y, 1.5, 32, '#a9b4ab');
  }
  g.globalAlpha = 1;
}
/** Quay edge with fenders, mooring posts and a striped lip. */
function paintQuay(g, q) {
  const x = (q.x + q.w) * T, y0 = q.y * T, h = q.h * T;
  rect(g, x - 10, y0, 10, h, '#111c19');
  g.fillStyle = '#c3984e';
  for (let y = y0; y < y0 + h - 10; y += 24) { g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 1, y + 5); g.lineTo(x - 1, y + 16); g.lineTo(x - 10, y + 11); g.fill(); }
  for (let y = y0 + T; y < y0 + h; y += 3 * T) { disc(g, x + 1, y, 10, '#111816'); disc(g, x + 1, y, 5, '#24403c'); disc(g, x - 18, y, 7, '#151c19'); disc(g, x - 19, y - 2, 5, '#96927d'); }
}
function paintWeigh(g, r) {
  const x = r.x * T, y = r.y * T, w = r.w * T, h = r.h * T;
  rect(g, x, y, w, h, INK); rect(g, x + 3, y + 3, w - 6, h - 6, '#39443f');
  for (let j = 10; j < h - 8; j += 11) for (let i = 8; i < w - 10; i += 11) rect(g, x + i + ((j / 11) & 1) * 5, y + j, 5, 1.4, 'rgba(190,206,198,0.16)');
  rect(g, x + 3, y + h / 2, w - 6, 2, INK); for (const i of [0, w - 7]) for (let j = 0; j < h; j += 22) rect(g, x + i, y + j, 7, 11, '#b98b42');
}
function paintPontoon(g, p) {
  const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T;
  rect(g, x - 5, y - 5, w + 10, h + 10, INK); rect(g, x - 3, y - 3, w + 6, h + 6, '#6d3b2c'); rect(g, x + 2, y + 2, w - 4, h - 4, '#333f3d');
  for (let i = 0; i < w; i += 64) { rect(g, x + i, y + 2, 1.5, h - 4, 'rgba(4,8,8,0.7)'); rect(g, x + i + 1.5, y + 2, 1, h - 4, 'rgba(255,255,255,0.08)'); }
  rect(g, x + 2, y + h / 2, w - 4, 1.5, 'rgba(4,8,8,0.6)');
  g.save(); g.translate(x, y); rust(g, w, h, 16, 31, 0.24); g.restore();
  for (let i = 40; i < w; i += 96) { disc(g, x + i, y + h + 4, 9, '#0c1313'); disc(g, x + i, y + h + 4, 4.5, '#2b3635'); }
  for (const [bx, by, bw, bh] of p.bridges) { rect(g, bx * T - 2, by * T - 9, bw * T + 4, bh * T + 14, INK); rect(g, bx * T, by * T - 8, bw * T, bh * T + 12, '#55615c'); for (let j = -4; j < bh * T; j += 7) rect(g, bx * T + 4, by * T + j, bw * T - 8, 2, '#2c3634'); rect(g, bx * T, by * T - 8, 3, bh * T + 12, '#c49645'); rect(g, (bx + bw) * T - 3, by * T - 8, 3, bh * T + 12, '#c49645'); }
}

// ── gantry crane: the part overhead (render.js draws it above the actors) and its shadow on the berth ────────────────

const GIRDER = 30, SPAN = 46, OVER = 26;   // girder width, distance of its outer edge from the crane's middle, cantilever (px)
function rectGap(px, py, x0, y0, x1, y1) { return Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1)); }
/** Distance (px) from a point to the nearest steel overhead; 0 = underneath. Runs every frame while the crane is in view. */
export function craneClearance(c, x, y) {
  const cy = (c.y + c.h / 2) * T;
  let d = rectGap(x, y, c.x * T - OVER, cy - SPAN - 22, (c.x + c.w) * T + OVER, cy + SPAN + 22);
  for (let k = 0; k < 2; k++) { const lx = c.legs[k * 2][0] * T; d = Math.min(d, rectGap(x, y, lx + 8, c.y * T - 6, lx + 56, (c.y + c.h) * T + 6)); }
  return d;
}
function craneShadow(g, c) {
  const x0 = c.x * T - OVER, w = c.w * T + 2 * OVER, cy = (c.y + c.h / 2) * T, tx = (c.x + c.w * c.trolley) * T;
  g.save(); g.translate(34, 50); g.fillStyle = SHADE + '0.27)';
  g.beginPath();   // one path, so crossing parts do not darken twice
  g.rect(x0, cy - SPAN, w, GIRDER); g.rect(x0, cy + SPAN - GIRDER, w, GIRDER); g.rect(tx - 48, cy - SPAN + GIRDER, 96, 2 * (SPAN - GIRDER));
  for (let k = 0; k < 2; k++) { const lx = c.legs[k * 2][0] * T + 12, y0 = c.y * T, y1 = cy - SPAN; g.rect(lx, y0, 40, y1 - y0); g.rect(lx, cy + SPAN, 40, y1 - y0); g.rect(lx, cy - SPAN + GIRDER, 40, 2 * (SPAN - GIRDER)); }
  g.fill(); g.restore();
}
/** Box beam of the crane, seen from above: worn ochre, light from the top left, panel joints, rust. */
function boxBeam(g, x, y, w, h, k) {
  const flat = w > h, L = flat ? w : h;
  rect(g, x - 2, y - 2, w + 4, h + 4, INK);
  rect(g, x, y, w, h, '#b58b3d');
  if (flat) { rect(g, x, y, w, 3, '#e6c57c'); rect(g, x, y + h - 7, w, 7, '#6b4c1d'); } else { rect(g, x, y, 3, h, '#e6c57c'); rect(g, x + w - 7, y, 7, h, '#6b4c1d'); }
  for (let i = 0; i < L; i += 52) {
    if (flat) { rect(g, x + i, y, 1.6, h, 'rgba(24,16,6,0.6)'); rect(g, x + i + 1.6, y, 1, h - 7, 'rgba(255,236,190,0.35)'); disc(g, x + i + 7, y + 7, 1.4, 'rgba(40,28,10,0.7)'); disc(g, x + i + 7, y + h - 12, 1.4, 'rgba(40,28,10,0.7)'); }
    else { rect(g, x, y + i, w, 1.6, 'rgba(24,16,6,0.6)'); rect(g, x, y + i + 1.6, w - 7, 1, 'rgba(255,236,190,0.35)'); }
  }
  g.save(); g.translate(x, y); rust(g, w, h - 4, Math.round(L / 34), k, 0.36); g.restore();
}
/** Girders, trolley, hook and cab of the gantry in world px. */
export function paintCraneTop(g, c) {
  const x0 = c.x * T - OVER, x1 = (c.x + c.w) * T + OVER, cy = (c.y + c.h / 2) * T, tx = (c.x + c.w * c.trolley) * T;
  const n0 = cy - SPAN, s0 = cy + SPAN - GIRDER, in0 = n0 + GIRDER;
  // bracing between the girders: the ground stays visible through it
  for (let x = x0 + 14, i = 0; x < x1 - 40; x += 64, i++) {
    line(g, INK, 6, i & 1 ? [x, in0, x + 64, s0] : [x, s0, x + 64, in0]); line(g, '#a37c37', 3, i & 1 ? [x, in0, x + 64, s0] : [x, s0, x + 64, in0]);
    rect(g, x - 3, in0, 7, s0 - in0, INK); rect(g, x - 2, in0, 5, s0 - in0, '#8f6c2f'); rect(g, x - 2, in0, 1.5, s0 - in0, '#d9b469');
  }
  // legs meet the girders in two cross beams
  for (let k = 0; k < 2; k++) {
    const lx = c.legs[k * 2][0] * T + 12;
    boxBeam(g, lx, c.y * T - 6, 40, c.h * T + 12, 3 + k);
    for (const y of [c.y * T + 8, (c.y + c.h) * T - 56]) { rect(g, lx - 5, y - 2, 50, 52, INK); rect(g, lx - 3, y, 46, 48, '#c79c4a'); rect(g, lx - 3, y, 46, 3, '#efd291'); rect(g, lx - 3, y + 41, 46, 7, '#6b4c1d'); disc(g, lx + 20, y + 22, 9, INK); disc(g, lx + 20, y + 22, 7, '#2a3431'); disc(g, lx + 18, y + 20, 3, '#74817b'); }
  }
  boxBeam(g, x0, n0, x1 - x0, GIRDER, 7); boxBeam(g, x0, s0, x1 - x0, GIRDER, 8);
  // walkway with a hand rail along the north girder
  rect(g, x0 + 30, n0 - 15, x1 - x0 - 60, 13, INK); rect(g, x0 + 31, n0 - 14, x1 - x0 - 62, 11, '#38433f');
  for (let x = x0 + 34; x < x1 - 34; x += 6) rect(g, x, n0 - 13, 2.4, 9, '#1a2220');
  rect(g, x0 + 31, n0 - 15, x1 - x0 - 62, 2, '#d9b469'); for (let x = x0 + 32; x < x1 - 34; x += 44) disc(g, x, n0 - 14, 2.4, '#e6c57c');
  // trolley rails, end stops, the yard's name
  for (const y of [n0 + 13, s0 + 11]) { rect(g, x0 + 10, y, x1 - x0 - 20, 4, '#2b2213'); rect(g, x0 + 10, y, x1 - x0 - 20, 1.6, '#c6cfc6'); }
  for (const x of [x0 + 4, x1 - 13]) for (const y of [n0 + 4, s0 + 2]) { rect(g, x, y, 9, 19, INK); rect(g, x + 1, y + 1, 7, 17, '#a3402f'); }
  g.fillStyle = 'rgba(28,20,8,0.82)'; g.font = '400 24px "Dela Gothic One", "Zen Kaku Gothic New", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 5; i++) { const x = x0 + 172 + i * 46; rect(g, x - 17, s0 + 1, 34, GIRDER - 9, '#d5cfb6'); g.fillStyle = '#23201a'; g.fillText('黒崎造船所'[i], x, s0 + 13); }
  // trolley: frame on four wheels, two rope drums, hoist motor; the hook block shows between the drums
  const w = 98, hh = SPAN + 7;
  rect(g, tx - w / 2 - 2, cy - hh - 2, w + 4, 2 * hh + 4, INK); rect(g, tx - w / 2, cy - hh, w, 2 * hh, '#3d4c48'); rect(g, tx - w / 2, cy - hh, w, 3, '#93a79d'); rect(g, tx - w / 2, cy - hh, 3, 2 * hh, '#71867d'); rect(g, tx - w / 2, cy + hh - 8, w, 8, '#1c2523');
  for (const sx of [-1, 1]) for (const y of [cy - hh + 6, cy + hh - 26]) { rect(g, tx + sx * (w / 2 + 1) - 5, y, 10, 18, INK); rect(g, tx + sx * (w / 2 + 1) - 3, y + 2, 6, 14, '#6b7772'); }
  rect(g, tx - 25, cy - 24, 50, 48, '#0b1110');
  for (const sx of [-1, 1]) {
    rect(g, tx + sx * 34 - 11, cy - 38, 22, 76, INK); rect(g, tx + sx * 34 - 9, cy - 36, 18, 72, '#7d7763');
    for (let y = -34; y < 34; y += 5) { rect(g, tx + sx * 34 - 9, cy + y, 18, 2.4, '#b9b296'); rect(g, tx + sx * 34 - 9, cy + y + 2.4, 18, 1, '#3f3b2f'); }
    line(g, '#c2c8bb', 1.6, [tx + sx * 25, cy - 8, tx + sx * 9, cy]); line(g, '#c2c8bb', 1.6, [tx + sx * 25, cy + 8, tx + sx * 9, cy + 3]);
  }
  rect(g, tx - 15, cy - 15, 30, 30, INK); rect(g, tx - 13, cy - 13, 26, 26, '#c49645'); for (let i = 0; i < 3; i++) rect(g, tx - 13, cy - 11 + i * 9, 26, 4, '#1d1c17'); disc(g, tx, cy, 6, INK); disc(g, tx, cy, 4, '#dfe3d6');
  rect(g, tx - 18, cy + 28, 36, 18, INK); rect(g, tx - 16, cy + 30, 32, 14, '#a3402f'); rect(g, tx - 16, cy + 30, 32, 2, '#d88469');
  // driver's cab under the south girder, a light still burning
  const kx = c.legs[0][0] * T + 76, ky = s0 + GIRDER - 6;
  rect(g, kx - 2, ky - 2, 62, 46, INK); rect(g, kx, ky, 58, 42, '#8f9689'); rect(g, kx, ky, 58, 3, '#d3d8c8'); rect(g, kx, ky, 3, 42, '#b9c0b1'); rect(g, kx + 5, ky + 8, 48, 14, '#6d756b');
  rect(g, kx + 3, ky + 27, 52, 12, '#0d1413'); for (let i = 0; i < 3; i++) { rect(g, kx + 5 + i * 17, ky + 29, 14, 8, '#c08a3f'); rect(g, kx + 5 + i * 17, ky + 29, 14, 2.4, '#ffdf9a'); }
}

export function paintYardGround(g, def, tile, x0, y0, x1, y1) {
  const vis = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  const b = def.berth, d = def.dock;
  if (vis(b.x, b.y, b.w, b.h + RAMP)) paintBerth(g, b);
  for (const r of def.shells) if (vis(r.cx - 9, r.y0 - 1, 18, r.hb.length + 2)) hullGround(g, r);
  for (const p of def.decals) if (!LATE.has(p.kind) && vis(p.x - 1, p.y - 1, p.w + 2, p.h + 2)) drawDecal(g, p);
  for (const w of def.ways) if (vis(w[0], w[1], w[2], w[3])) paintWay(g, w, (b.y + b.h) * T);
  for (const r of def.rails) if (vis(r.x, r.y, r.w, r.h)) paintRail(g, r);
  if (vis(d.x - 3, d.y - 2, d.w + 8, d.h + 4)) paintDock(g, d);
  if (vis(def.quay.x, def.quay.y, def.quay.w + 1, def.quay.h)) paintQuay(g, def.quay);
  if (vis(def.weigh.x, def.weigh.y, def.weigh.w, def.weigh.h)) paintWeigh(g, def.weigh);
  if (vis(def.pontoon.x - 1, def.pontoon.y - 2, def.pontoon.w + 2, def.pontoon.h + 3)) paintPontoon(g, def.pontoon);
  for (const r of def.ribs) if (vis(r.x - 4, r.y, r.n + 8, 3)) archShadow(g, r);
  if (vis(def.crane.x - 1, def.crane.y, def.crane.w + 4, def.crane.h + 3)) craneShadow(g, def.crane);
  for (const p of def.decals) if (p.kind === 'lamp' && vis(p.x, p.y, p.w, p.h)) drawDecal(g, p);
}

/** Landmarks standing on the ground, in one fixed order: shadows, low things, then hulls, tall props and crane feet. */
export function paintShipyard(g, def, tile, x0, y0, x1, y1) {
  const vis = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  for (const r of def.ribs) if (vis(r.x, r.y, r.n + 1, 2)) ribShadow(g, r);
  for (const sh of def.shells) for (const p of sh.plates) {
    if (!vis(sh.cx - 9, p[1], 18, p[2] + 1)) continue;
    g.save(); g.translate(8, 12); strake(g, sh, p[0], p[1], p[1] + p[2], -2, 26); g.fillStyle = SHADE + '0.42)'; g.fill(); g.restore();
  }
  for (const k of def.keel) if (vis(k.x, k.y, k.w, k.h + 1)) keelBar(g, k);
  for (const p of def.props) if (p.kind !== 'boxes' && vis(p.x, p.y, p.w + 1, p.h + 1)) drawProp(g, p, def.opened);
  for (const sh of def.shells) {
    for (const p of sh.plates) if (vis(sh.cx - 9, p[1], 18, p[2])) plating(g, sh, p);
    const tip = sh.down ? sh.y0 + sh.hb.length - 2 : sh.y0;
    if (!sh.transom && vis(sh.cx - 1, tip - 1, 2, 4)) stem(g, sh);
    if (sh.transom && vis(sh.cx - 8, sh.y0 + sh.hb.length - 3, 16, 3)) transom(g, sh);
  }
  for (const r of def.ribs) if (vis(r.x, r.y - 1, r.n, 3)) rib(g, r);
  for (const [x, y] of def.crane.legs) if (vis(x, y, 3, 3)) craneFoot(g, x, y);
  for (const p of def.decals) if (LATE.has(p.kind) && vis(p.x - 1, p.y - 1, p.w + 2, p.h + 2)) (p.kind === 'lamp' ? lampHead : drawDecal)(g, p);
}

const _own = new WeakMap();
/** Tiles whose picture belongs to a landmark; the default painters for walls, stacks, fences and cover skip them. */
export function ownedTiles(map) {
  let o = _own.get(map.def);
  if (o) return o;
  o = new Uint8Array(map.w * map.h);
  const own = (x, y, w, h) => {
    for (let j = Math.floor(y); j < y + h; j++) for (let i = Math.floor(x); i < x + w; i++) if ('Hcf'.includes(map.charAt(i, j)) && map.charAt(i, j)) o[j * map.w + i] = 1;
  };
  const { shells, ribs, keel, props, crane, dock } = map.def;
  for (const s of shells) { const b = Math.ceil(Math.max(...s.hb)); own(s.cx - b, s.y0, 2 * b, s.hb.length); }
  for (const r of ribs) own(r.x, r.y, r.n, 1);
  for (const r of [...keel, ...props]) if (r.kind !== 'boxes') own(r.x, r.y, r.w, r.h);
  for (const [x, y] of crane.legs) own(x, y, 2, 2);
  own(dock.x, dock.y, dock.w, dock.h);
  _own.set(map.def, o);
  return o;
}

/** Draw the arriving crane barge (起重機船) alongside the eastern fitting-out quay. */
export function drawBarge(g, quay, ex, t, tile, inView) {
  if (ex.openAt == null) return;
  const left = Math.max(0, ex.openAt - t);
  const x = (quay.x + quay.w + 2.0) * tile;
  const y = ex.y + ex.h / 2 - tile * 0.85 * left;
  if (!inView(x, y, 185)) return;
  g.save();
  g.translate(x + 1.0 * Math.sin(t * 1.3), y + 1.4 * Math.sin(t * 1.8));
  g.rotate(0.009 * Math.sin(t * 1.0));
  if (left > 0) {
    g.strokeStyle = 'rgba(151,191,177,0.28)'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const d = (i * 18 + t * 28) % 72;
      g.beginPath(); g.ellipse(0, -96 - d, 44 + d * 0.22, 8, 0, 0, Math.PI); g.stroke();
    }
  }
  // Heavy rectangular steel pontoon hull
  g.fillStyle = '#101818';
  g.fillRect(-48, -96, 96, 192);
  g.fillStyle = '#2d3b3c';
  g.fillRect(-44, -92, 88, 184);
  g.strokeStyle = '#754430'; g.lineWidth = 4;
  g.strokeRect(-44, -92, 88, 184);
  // Hazard stripes on bow & stern
  g.fillStyle = '#c49848';
  g.fillRect(-42, -90, 84, 8);
  g.fillRect(-42, 82, 84, 8);
  // Fender tyres along port side
  for (let jy = -70; jy <= 70; jy += 35) {
    disc(g, -48, jy, 8, '#0c1313');
    disc(g, -48, jy, 4, '#2b3635');
  }
  // Aft deckhouse & winch drums
  g.fillStyle = '#1b2625'; g.fillRect(-32, -72, 64, 44);
  g.fillStyle = '#8b9991'; g.fillRect(-28, -68, 56, 36);
  disc(g, -14, -14, 11, '#1d2726'); disc(g, -14, -14, 7, '#7c674c');
  disc(g, 14, -14, 11, '#1d2726'); disc(g, 14, -14, 7, '#7c674c');
  // A-frame derrick crane base & lattice boom angled over the quay
  disc(g, 0, 24, 22, '#1c2524');
  disc(g, 0, 24, 16, '#4c5b58');
  g.save();
  g.translate(0, 24);
  g.rotate(-0.42);
  g.strokeStyle = '#111817'; g.lineWidth = 11;
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, -92); g.lineTo(4, -92); g.lineTo(10, 0); g.stroke();
  g.strokeStyle = '#c57b3c'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-9, 0); g.lineTo(-3, -92); g.moveTo(9, 0); g.lineTo(3, -92); g.stroke();
  g.strokeStyle = '#d6b06a'; g.lineWidth = 2;
  for (let by = -14; by >= -84; by -= 14) {
    g.beginPath(); g.moveTo(-7, by); g.lineTo(7, by - 8); g.moveTo(7, by); g.lineTo(-7, by - 8); g.stroke();
  }
  disc(g, 0, -94, 7, '#222b2a');
  disc(g, 0, -94, 3.5, '#ff6d42');
  g.restore();
  // Pulsing beacon
  disc(g, 0, 24, 5, '#ff7746');
  disc(g, 0, 24, 10 + 3 * Math.sin(t * 4.8), 'rgba(255,105,62,0.32)');
  g.restore();
}

/** Exit 資材運搬車: the gate in the west wall. Its lamp blinks from the call on, the leaf slides aside, and the truck backs in with its ramp down. */
export function drawCarrier(g, ex, t, tile, inView) {
  const y = ex.y + ex.h / 2;
  if (!inView(ex.x, y, 300)) return;
  const left = ex.openAt == null ? Infinity : ex.openAt - t, ajar = Math.max(0, Math.min(1, (10 - left) / 4)), x = ex.x - tile;
  g.save(); g.translate(x, y);                                                     // x = 0: the outer face of the wall
  rect(g, 0, -60, tile, 120, '#161d1c'); rect(g, 0, -60, tile, 5, SHADE + '0.6)');
  for (const i of [18, 26]) rect(g, i, -60, 2, 120, '#3d4845');                      // the rail the leaf runs on
  if (left < 6) { g.save(); g.translate(-44 * Math.max(0, left), 0); truck(g, t, left <= 0); g.restore(); }
  g.save(); g.translate(17, -58 - 114 * ajar);
  rect(g, -1, -1, 13, 118, INK); rect(g, 1, 1, 9, 114, '#66736b'); rect(g, 1, 1, 2, 114, '#a4ae9f');
  for (let j = 8; j < 110; j += 18) line(g, '#d7a249', 4, [2, j + 8, 9, j]);
  g.restore();
  for (const s of [-1, 1]) { rect(g, -2, s * 66 - 7, tile + 6, 14, INK); rect(g, 0, s * 66 - 5, tile + 2, 10, '#8d978c'); rect(g, 0, s * 66 - 5, tile + 2, 2, '#c3cab9'); }
  const lamp = left === Infinity ? '255,96,66,' : left > 0 ? '255,190,88,' : '131,226,164,', lit = left === Infinity || left <= 0 || t % 0.9 < 0.5;
  rect(g, tile, 64, 8, 4, INK);                                                     // on a bracket in front of the post: the wall itself lies in the dark
  disc(g, tile + 9, 66, 5, INK); disc(g, tile + 9, 66, 3.4, 'rgba(' + lamp + (lit ? '1)' : '0.25)')); if (lit) disc(g, tile + 9, 66, 12, 'rgba(' + lamp + '0.2)');
  g.restore();
}

/** Seen from above, its tail to the east: cab, load of plates under chains, an empty stretch of deck and the ramp. */
function truck(g, t, down) {
  rect(g, -176, -44, 266, 98, SHADE + '0.42)');
  for (const s of [-1, 1]) for (const i of [-160, -84, -58, 2, 28]) rect(g, i, s * 48 - 6, 22, 12, '#0b1010');
  rect(g, -112, -49, 196, 98, INK); rect(g, -110, -47, 192, 94, '#4b5853');
  for (let i = -104; i < 80; i += 12) rect(g, i, -44, 2, 88, 'rgba(8,13,12,0.34)');
  for (const s of [-1, 1]) { rect(g, -110, s * 45 - 2, 192, 4, '#a9803d'); for (let i = -104; i < 78; i += 22) rect(g, i, s * 45 - 2, 9, 4, '#1b211e'); }
  for (let i = 0; i < 3; i++) { rect(g, -102 + i * 4, -36 + i * 5, 92, 62, INK); rect(g, -100 + i * 4, -34 + i * 5, 88, 58, PLATE[i]); rect(g, -100 + i * 4, -34 + i * 5, 88, 2, '#8b968c'); }
  for (const i of [-72, -28]) line(g, '#a6afa3', 2.5, [i, -44, i + 3, 0, i, 44]);
  rect(g, -178, -41, 60, 82, INK); rect(g, -176, -39, 56, 78, '#a8502f'); rect(g, -176, -39, 56, 3, '#d98a5e');
  rect(g, -168, -33, 13, 66, '#16211f'); rect(g, -166, -31, 4, 62, '#5d7a78'); rect(g, -150, -30, 26, 60, '#8d4227');
  disc(g, -137, 0, 4, '#ffb95c'); disc(g, -137, 0, 11 + 3 * Math.sin(t * 6), 'rgba(255,176,76,0.24)');
  if (down) {
    rect(g, 84, -41, 30, 86, SHADE + '0.4)'); rect(g, 82, -42, 30, 84, INK); rect(g, 83, -40, 27, 80, '#5e6b64');
    for (let i = 86; i < 108; i += 6) rect(g, i, -38, 2, 76, '#29322f');
  } else { rect(g, 80, -42, 7, 84, INK); rect(g, 81, -40, 4, 80, '#7a877f'); }
  for (const s of [-1, 1]) { disc(g, 80, s * 43, 3, '#ff5a3c'); disc(g, 80, s * 43, 8, 'rgba(255,90,60,0.25)'); }
}

/** Exit 丸太いかだ: on the days it is open a raft lies outside the log pond, a pole on its logs and a lantern at its end. */
export function drawRaft(g, ex, t, tile, inView) {
  const x = ex.x + ex.w + tile / 2, y = ex.y + ex.h / 2;
  if (!ex.open || !inView(x, y, 120)) return;
  g.save(); g.translate(x + 0.5 * Math.sin(t * 1.1), y + 1.2 * Math.sin(t * 0.9));
  line(g, '#ae9063', 2, [-8, -34, -26, -40]); line(g, '#ae9063', 2, [-8, 40, -26, 46]);
  rect(g, -12, -72, 28, 152, SHADE + '0.45)');
  for (let i = 0; i < 4; i++) {
    const a = -76 + 6 * rnd(i, 7), b = 74 + 6 * rnd(7, i), c = -13 + i * 6.6;
    rect(g, c - 0.8, a - 1, 7.4, b - a + 2, INK); rect(g, c, a, 5.8, b - a, WOOD[i]); rect(g, c, a, 1.6, b - a, '#a5835a'); rect(g, c, a, 5.8, 3, '#d3b17b'); rect(g, c, b - 3, 5.8, 3, '#c39d68');
  }
  for (const j of [-52, 0, 50]) { rect(g, -14, j - 3, 28, 7, INK); rect(g, -13, j - 2, 26, 5, '#7d6240'); for (let i = 0; i < 4; i++) rect(g, -11.6 + i * 6.6, j - 3, 3, 7, '#c9b083'); }
  line(g, INK, 4.5, [-7, 44, 5, -66]); line(g, '#c2a06b', 2.5, [-7, 44, 5, -66]);
  const f = 1 + 0.12 * Math.sin(t * 9) * Math.sin(t * 5.3);
  rect(g, -4, 58, 8, 9, INK); disc(g, 0, 62, 26 * f, 'rgba(255,196,104,0.13)'); disc(g, 0, 62, 12 * f, 'rgba(255,205,120,0.28)'); disc(g, 0, 62, 3, '#fff0c0');
  g.restore();
}
