// FOGLINE — procedural inventory item icons (art agent).
// Canvas 2D path drawing only: no images, no emoji, no text except tiny caliber marks on ammo.
// Every icon is authored in its own design box (H is usually 100 units) and fitted into the target
// rect by drawIcon() keeping its aspect. Long guns stretch within a sane range, a few long small items
// may tilt diagonally to use square cells. Shading model per part: base colour (soft gradient), a darker
// shadow plane on the far side, a crisp highlight rim on the light side, a thin inner line, plus one
// shared dark silhouette outline and a soft drop shadow. Light always comes from the top-left of the
// SCREEN, also for rotated icons (the light vector is counter-rotated into icon space).

const TAU = Math.PI * 2;
const NOO = Object.freeze({});
const ZERO_ROT = Object.freeze([0]);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** Icon vocabulary (SPEC §6.1) — the only valid values for item `def.icon`. */
export const ICON_KEYS = Object.freeze([
  'pistol', 'smg', 'shotgun', 'rifle', 'dmr', 'ammo_small', 'ammo_rifle', 'ammo_shell', 'vest_soft', 'vest_plate', 'vest_heavy',
  'helmet_cap', 'helmet', 'helmet_heavy', 'rig', 'backpack_small', 'backpack', 'backpack_large', 'bandage', 'medkit', 'surgkit',
  'syringe', 'watch', 'ring', 'lighter', 'drive', 'phone', 'board', 'battery', 'vial', 'ampoule', 'binoculars', 'camera', 'toolkit',
  'goldbar', 'documents', 'luckycat', 'bottle', 'radio', 'can', 'bolts', 'wires', 'tape', 'fuelcan', 'keycard',
]);

// ---------------------------------------------------------------------------------------------
// Materials (muted, realistic). Icons pick from these; `def.tint` replaces each icon's main material.
const C = {
  gun: '#434b4d', gunD: '#30373a', poly: '#2d3131', steel: '#8b9493', steelL: '#bcc3bf', steelD: '#5f6868',
  olive: '#5e6545', oliveD: '#464c36', ranger: '#4d5848', tan: '#aa976d', coyote: '#8c7655', khaki: '#918563',
  brass: '#bf9343', copper: '#b8693f', bone: '#e4ddcc', paper: '#ddd5bf', manila: '#c7a76a', kraft: '#9f7d52',
  medred: '#bf3d2e', flare: '#ff4d3a', gold: '#d6a63a', goldL: '#f0cf72', wood: '#76492d', leather: '#6f4631',
  rubber: '#272b2b', slate: '#4b5a5d', teal: '#5d8780', blue: '#3e5d6b', rust: '#8e3f2f', fog: '#c4ebe1',
  pcb: '#2f5b46', amber: '#b4682a', ink: '#151b1b', glass: '#9fb7b2',
};
const OUTLINE = '#0b1110';
const OUT_A = 0.82;
const LX = -0.6, LY = -0.8; // unit vector pointing TOWARD the light (screen space: top-left)

// ---------------------------------------------------------------------------------------------
// Colour helpers
const SHADE = [12, 27, 26], LIGHT = [248, 241, 224], INK = [11, 17, 16];
const _rgb = new Map();
let _probe = null;
function parseHex(s) {
  if (typeof s !== 'string' || s[0] !== '#') return null;
  const h = s.slice(1);
  if (/^[0-9a-f]{3}$/i.test(h)) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  return null;
}
function parseFn(s) {
  const m = typeof s === 'string' && /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
/** Parse any CSS colour to [r,g,b] (named colours / hsl need a DOM canvas). Returns null if invalid. */
function parseColor(c) {
  if (Array.isArray(c)) return c;
  if (typeof c !== 'string' || !c) return null;
  if (_rgb.has(c)) return _rgb.get(c);
  let v = parseHex(c) || parseFn(c);
  if (!v && typeof document !== 'undefined') {
    try {
      _probe = _probe || document.createElement('canvas').getContext('2d');
      _probe.fillStyle = '#010203';
      _probe.fillStyle = c;
      const out = _probe.fillStyle;
      if (out !== '#010203' || c.replace(/\s/g, '').toLowerCase() === '#010203') v = parseHex(out) || parseFn(out);
    } catch (e) { v = null; }
  }
  _rgb.set(c, v || null);
  return v || null;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c, a) => {
  const r = Math.round(clamp(c[0], 0, 255)), g = Math.round(clamp(c[1], 0, 255)), b = Math.round(clamp(c[2], 0, 255));
  return a == null || a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`;
};
/** Lighten (t>0, toward warm light) or darken (t<0, toward cool shade) a colour; returns a CSS string. */
function shade(c, t) {
  const b = parseColor(c) || [128, 128, 128];
  return css(t >= 0 ? mix(b, LIGHT, t) : mix(b, SHADE, -t));
}
const _pal = new Map();
/** Derived shading palette for a base colour. */
function pal(c) {
  let p = _pal.get(c);
  if (p) return p;
  const b = parseColor(c) || [128, 128, 128];
  const lum = (0.299 * b[0] + 0.587 * b[1] + 0.114 * b[2]) / 255;
  p = {
    b: css(b),
    lo: css(mix(b, SHADE, 0.24 + 0.28 * (1 - lum))),
    hi: css(mix(b, LIGHT, 0.26 + 0.32 * (1 - lum))),
    ln: css(mix(b, INK, 0.7)),
    g0: css(mix(b, LIGHT, 0.08 + 0.06 * (1 - lum))),
    g1: css(mix(b, SHADE, 0.12)),
    lum,
  };
  _pal.set(c, p);
  return p;
}
/** def.tint if it is a valid colour, else the fallback material. */
function tintOr(t, fb) { return t && parseColor(t) ? t : fb; }

// ---------------------------------------------------------------------------------------------
// Shape: a replayable path in design units with a bounding box, optional similarity transform.
class Shape {
  constructor(rot = 0, ox = 0, oy = 0, k = 1, tx = 0, ty = 0) {
    this.o = [];
    this.x0 = Infinity; this.y0 = Infinity; this.x1 = -Infinity; this.y1 = -Infinity;
    this.ca = Math.cos(rot) * k; this.sa = Math.sin(rot) * k; this.k = k; this.rot = rot;
    this.ox = ox; this.oy = oy; this.tx = tx; this.ty = ty;
    this.id = rot === 0 && k === 1 && tx === 0 && ty === 0;
  }
  _x(x, y) { return this.id ? x : this.ox + this.tx + (x - this.ox) * this.ca - (y - this.oy) * this.sa; }
  _y(x, y) { return this.id ? y : this.oy + this.ty + (x - this.ox) * this.sa + (y - this.oy) * this.ca; }
  _b(x, y) { if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; }
  _p(code, x, y) { const X = this._x(x, y), Y = this._y(x, y); this.o.push(code, X, Y); this._b(X, Y); return this; }
  m(x, y) { return this._p(0, x, y); }
  l(x, y) { return this._p(1, x, y); }
  q(cx, cy, x, y) {
    const a = this._x(cx, cy), b = this._y(cx, cy), X = this._x(x, y), Y = this._y(x, y);
    this.o.push(2, a, b, X, Y); this._b(a, b); this._b(X, Y); return this;
  }
  c(ax, ay, bx, by, x, y) {
    const a = this._x(ax, ay), b = this._y(ax, ay), c = this._x(bx, by), d = this._y(bx, by), X = this._x(x, y), Y = this._y(x, y);
    this.o.push(3, a, b, c, d, X, Y); this._b(a, b); this._b(c, d); this._b(X, Y); return this;
  }
  z() { this.o.push(4); return this; }
  /** Elliptical arc segment (continues the current subpath). Angles in radians, canvas convention. */
  e(cx, cy, rx, ry, a0, a1, ccw = false, rot = 0) {
    const X = this._x(cx, cy), Y = this._y(cx, cy), RX = Math.max(0, rx * this.k), RY = Math.max(0, ry * this.k);
    this.o.push(5, X, Y, RX, RY, rot + this.rot, a0, a1, ccw ? 1 : 0);
    const r = Math.max(RX, RY); this._b(X - r, Y - r); this._b(X + r, Y + r); return this;
  }
  /** arcTo corner. */
  t(x1, y1, x2, y2, r) {
    const a = this._x(x1, y1), b = this._y(x1, y1), c = this._x(x2, y2), d = this._y(x2, y2);
    this.o.push(6, a, b, c, d, Math.max(0, r * this.k)); this._b(a, b); return this;
  }
  /** Closed ellipse (ccw = reversed winding, for holes). */
  ell(cx, cy, rx, ry, ccw = false, rot = 0) {
    this.m(cx + rx * Math.cos(rot), cy + rx * Math.sin(rot));
    return (ccw ? this.e(cx, cy, rx, ry, TAU, 0, true, rot) : this.e(cx, cy, rx, ry, 0, TAU, false, rot)).z();
  }
  circ(cx, cy, r, ccw = false) { return this.ell(cx, cy, r, r, ccw); }
  rect(x, y, w, h, ccw = false) {
    return ccw ? this.m(x, y).l(x, y + h).l(x + w, y + h).l(x + w, y).z() : this.m(x, y).l(x + w, y).l(x + w, y + h).l(x, y + h).z();
  }
  /** Rounded rect; r = number or [tl,tr,br,bl]. */
  rr(x, y, w, h, r = 0, ccw = false) { return this.rp([x, y, x + w, y, x + w, y + h, x, y + h], r, ccw); }
  /** Straight polygon from flat [x0,y0,x1,y1,...]. */
  poly(p, ccw = false) {
    const n = p.length >> 1;
    if (n < 2) return this;
    if (!ccw) { this.m(p[0], p[1]); for (let i = 1; i < n; i++) this.l(p[2 * i], p[2 * i + 1]); }
    else { this.m(p[2 * n - 2], p[2 * n - 1]); for (let i = n - 2; i >= 0; i--) this.l(p[2 * i], p[2 * i + 1]); }
    return this.z();
  }
  /** Polygon with rounded corners (radius per vertex or one for all), radii clamped to fit. */
  rp(p, r = 0, ccw = false) {
    const n = p.length >> 1;
    if (n < 3) return this.poly(p, ccw);
    const ix = (i) => (ccw ? n - 1 - i : i);
    const X = (i) => p[2 * ix(((i % n) + n) % n)], Y = (i) => p[2 * ix(((i % n) + n) % n) + 1];
    const Rr = (i) => (typeof r === 'number' ? r : (r[ix(((i % n) + n) % n)] || 0));
    this.m((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2);
    for (let i = 0; i < n; i++) {
      const ax = X(i - 1) - X(i), ay = Y(i - 1) - Y(i), bx = X(i + 1) - X(i), by = Y(i + 1) - Y(i);
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      let rad = Rr(i);
      if (rad > 0 && la > 0 && lb > 0) {
        const th = Math.acos(clamp((ax * bx + ay * by) / (la * lb), -1, 1));
        rad = Math.min(rad, Math.min(la, lb) * 0.5 * Math.tan(th / 2));
      }
      if (rad > 0.01) this.t(X(i), Y(i), X(i + 1), Y(i + 1), rad);
      else this.l(X(i), Y(i));
    }
    return this.z();
  }
  /** Smooth closed curve through midpoints of the given control polygon (quadratic B-spline). */
  sm(p, ccw = false) {
    const n = p.length >> 1;
    if (n < 3) return this.poly(p, ccw);
    const ix = (i) => (ccw ? n - 1 - (((i % n) + n) % n) : (((i % n) + n) % n));
    const X = (i) => p[2 * ix(i)], Y = (i) => p[2 * ix(i) + 1];
    this.m((X(-1) + X(0)) / 2, (Y(-1) + Y(0)) / 2);
    for (let i = 0; i < n; i++) this.q(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
    return this.z();
  }
  /** Open polyline (for tubes / detail strokes). */
  pl(p) { this.m(p[0], p[1]); for (let i = 2; i < p.length; i += 2) this.l(p[i], p[i + 1]); return this; }
  /** Replay into a canvas context with an offset. */
  emit(ctx, dx, dy) {
    const o = this.o, n = o.length;
    let i = 0;
    while (i < n) {
      switch (o[i]) {
        case 0: ctx.moveTo(o[i + 1] + dx, o[i + 2] + dy); i += 3; break;
        case 1: ctx.lineTo(o[i + 1] + dx, o[i + 2] + dy); i += 3; break;
        case 2: ctx.quadraticCurveTo(o[i + 1] + dx, o[i + 2] + dy, o[i + 3] + dx, o[i + 4] + dy); i += 5; break;
        case 3: ctx.bezierCurveTo(o[i + 1] + dx, o[i + 2] + dy, o[i + 3] + dx, o[i + 4] + dy, o[i + 5] + dx, o[i + 6] + dy); i += 7; break;
        case 4: ctx.closePath(); i += 1; break;
        case 5: ctx.ellipse(o[i + 1] + dx, o[i + 2] + dy, o[i + 3], o[i + 4], o[i + 5], o[i + 6], o[i + 7], !!o[i + 8]); i += 9; break;
        case 6: ctx.arcTo(o[i + 1] + dx, o[i + 2] + dy, o[i + 3] + dx, o[i + 4] + dy, o[i + 5]); i += 6; break;
        default: return;
      }
    }
  }
}
/** New shape; optional rotation (rad) about (ox,oy), uniform scale k and translation (tx,ty). */
const P = (rot, ox, oy, k, tx, ty) => new Shape(rot || 0, ox || 0, oy || 0, k || 1, tx || 0, ty || 0);
/** Mirror a left-half outline (flat points listed top→bottom) around x=cx into a full closed polygon. */
function sym(cx, half) {
  const out = half.slice();
  for (let i = half.length - 2; i >= 0; i -= 2) out.push(2 * cx - half[i], half[i + 1]);
  return out;
}
const symR = (r) => r.concat(r.slice().reverse());
/** Lathe profile [[y, halfWidth], ...] (top→bottom) → flat symmetric polygon around cx. */
function lathe(cx, prof) {
  const out = [];
  for (const [y, w] of prof) out.push(cx + w, y);
  for (let i = prof.length - 1; i >= 0; i--) out.push(cx - prof[i][1], prof[i][0]);
  return out;
}

// ---------------------------------------------------------------------------------------------
// Recorder: icon draw functions push ops; render() replays them in passes.
const K_PART = 1, K_TUBE = 2, K_LINE = 3, K_FILL = 4, K_TEXT = 5, K_GLOW = 6, K_FN = 7;
class Rec {
  constructor(W, H, s, u, lx, ly, lod, o) {
    this.W = W; this.H = H; this.s = s; this.u = u; this.lx = lx; this.ly = ly; this.lod = lod; this.o = o; this.ops = [];
    this.out = clamp(0.85 + lod * 0.004, 1.1, 1.5) * u; // silhouette outline width (units)
    this.lw = clamp(0.55 + lod * 0.004, 0.75, 1.1) * u; // inner line width (units)
  }
  /** CSS px → design units. */
  px(n) { return n * this.u; }
  /** Shaded solid part. o: d (shadow depth units), sh/hl (alphas, 0 = off), hw (rim px), grad, line, ao, alpha, inset, tex, out, cast. */
  part(sh, col, o) { this.ops.push({ k: K_PART, sh, p: pal(col), o: o || NOO }); return sh; }
  /** Round tube along an open/closed path, width in units. */
  tube(sh, col, w, o) { this.ops.push({ k: K_TUBE, sh, p: pal(col), w, o: o || NOO }); return sh; }
  /** Detail stroke. w in CSS px (o.u = true → units). o: a (alpha), dash [units], cap, clip (Shape). */
  line(sh, col, w, o) { this.ops.push({ k: K_LINE, sh, c: col, w, o: o || NOO }); return sh; }
  /** Flat fill (decals, holes, glints). o: a (alpha), clip (Shape), add (lighter blend). */
  fill(sh, col, o) { this.ops.push({ k: K_FILL, sh, c: col, o: o || NOO }); return sh; }
  /** Small badge text (ammo caliber marks only). size in CSS px. */
  text(str, x, y, size, o) { this.ops.push({ k: K_TEXT, str, x, y, size, o: o || NOO }); }
  /** Soft radial glow drawn behind everything. */
  glow(cx, cy, r, col, a) { this.ops.push({ k: K_GLOW, cx, cy, r, c: col, a }); }
  /** Escape hatch: f(ctx, R) in design space. */
  fn(f) { this.ops.push({ k: K_FN, f }); }
}

function bigRect(ctx, sh, m) { ctx.rect(sh.x0 - m, sh.y0 - m, sh.x1 - sh.x0 + 2 * m, sh.y1 - sh.y0 + 2 * m); }

function drawPart(ctx, R, op) {
  const sh = op.sh, p = op.p, o = op.o;
  const bw = sh.x1 - sh.x0, bh = sh.y1 - sh.y0;
  if (!(bw > 0 && bh > 0)) return;
  const lx = R.lx, ly = R.ly;
  if (o.ao) { // contact shadow cast onto parts below
    const k = R.u * (o.aod || 1.8);
    ctx.globalAlpha = typeof o.ao === 'number' ? o.ao : 0.4;
    ctx.fillStyle = OUTLINE;
    ctx.beginPath(); sh.emit(ctx, -lx * k, -ly * k); ctx.fill('evenodd');
    ctx.globalAlpha = 1;
  }
  ctx.beginPath(); sh.emit(ctx, 0, 0);
  if (o.grad === false) ctx.fillStyle = p.b;
  else {
    const cx = (sh.x0 + sh.x1) / 2, cy = (sh.y0 + sh.y1) / 2, ext = (Math.abs(lx) * bw + Math.abs(ly) * bh) / 2 || 1;
    const g = ctx.createLinearGradient(cx + lx * ext, cy + ly * ext, cx - lx * ext, cy - ly * ext);
    g.addColorStop(0, p.g0); g.addColorStop(1, p.g1);
    ctx.fillStyle = g;
  }
  ctx.globalAlpha = o.alpha != null ? o.alpha : 1;
  ctx.fill('evenodd');
  ctx.save();
  ctx.clip('evenodd');
  const m = 20 + bw + bh;
  if (o.tex) { ctx.globalAlpha = 1; o.tex(ctx, R, p, sh); }
  const inset = !!o.inset, sgn = inset ? -1 : 1;
  const dep = o.d != null ? o.d : clamp(Math.min(bw, bh) * 0.24, R.u * 1.4, 12);
  if (dep > 0 && o.sh !== 0) { // shadow plane: part minus itself shifted toward the light
    ctx.beginPath(); bigRect(ctx, sh, m); sh.emit(ctx, lx * dep * sgn, ly * dep * sgn);
    ctx.fillStyle = p.lo; ctx.globalAlpha = (o.sh != null ? o.sh : 0.85) * (o.alpha != null ? Math.max(o.alpha, 0.5) : 1);
    ctx.fill('evenodd');
  }
  const hw = (o.hw != null ? o.hw : clamp(0.75 + R.lod * 0.006, 1.05, 2.1)) * R.u;
  if (o.hl !== 0 && hw > 0) { // highlight rim on light-facing edges
    ctx.beginPath(); bigRect(ctx, sh, m); sh.emit(ctx, -lx * hw * sgn, -ly * hw * sgn);
    ctx.fillStyle = p.hi; ctx.globalAlpha = o.hl != null ? o.hl : 0.85;
    ctx.fill('evenodd');
  }
  ctx.restore();
  if (o.line !== false) {
    ctx.beginPath(); sh.emit(ctx, 0, 0);
    ctx.lineWidth = R.lw * (o.lw || 1); ctx.strokeStyle = o.lc || p.ln; ctx.globalAlpha = o.la != null ? o.la : 0.9;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawTube(ctx, R, op) {
  const sh = op.sh, p = op.p, w = op.w, o = op.o;
  ctx.lineJoin = 'round'; ctx.lineCap = o.cap || 'round';
  if (o.line !== false) {
    ctx.beginPath(); sh.emit(ctx, 0, 0);
    ctx.strokeStyle = OUTLINE; ctx.globalAlpha = OUT_A; ctx.lineWidth = w + R.lw * 2.4; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath(); sh.emit(ctx, 0, 0); ctx.strokeStyle = p.b; ctx.lineWidth = w; ctx.stroke();
  const k = w * 0.24;
  ctx.beginPath(); sh.emit(ctx, -R.lx * k, -R.ly * k); ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.85; ctx.lineWidth = w * 0.5; ctx.stroke();
  if (o.hl !== 0) {
    const kh = w * 0.26;
    ctx.beginPath(); sh.emit(ctx, R.lx * kh, R.ly * kh); ctx.strokeStyle = p.hi; ctx.globalAlpha = 0.75;
    ctx.lineWidth = Math.max(w * 0.2, R.u * 0.8); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.lineCap = 'round';
}

function withClip(ctx, clip, f) {
  if (!clip) { f(); return; }
  ctx.save(); ctx.beginPath(); clip.emit(ctx, 0, 0); ctx.clip('evenodd'); f(); ctx.restore();
}

function render(ctx, R) {
  const ops = R.ops;
  for (const op of ops) if (op.k === K_GLOW) {
    const g = ctx.createRadialGradient(op.cx, op.cy, 0, op.cx, op.cy, op.r);
    const c = parseColor(op.c) || [200, 230, 220];
    g.addColorStop(0, css(c, op.a)); g.addColorStop(0.45, css(c, op.a * 0.4)); g.addColorStop(1, css(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(op.cx, op.cy, op.r, 0, TAU); ctx.fill();
  }
  if (R.o.shadow !== false) dropShadow(ctx, R);
  // shared silhouette outline: one stroke for all parts (no alpha build-up), tubes separately
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = OUTLINE; ctx.globalAlpha = OUT_A;
  ctx.beginPath();
  let any = false;
  for (const op of ops) if (op.k === K_PART && op.o.out !== false) { op.sh.emit(ctx, 0, 0); any = true; }
  if (any) { ctx.lineWidth = R.out * 2; ctx.stroke(); }
  for (const op of ops) if (op.k === K_TUBE && op.o.out !== false) {
    ctx.beginPath(); op.sh.emit(ctx, 0, 0); ctx.lineWidth = op.w + R.out * 2; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const op of ops) {
    switch (op.k) {
      case K_PART: drawPart(ctx, R, op); break;
      case K_TUBE: drawTube(ctx, R, op); break;
      case K_LINE: withClip(ctx, op.o.clip, () => {
        ctx.beginPath(); op.sh.emit(ctx, 0, 0);
        ctx.strokeStyle = op.c; ctx.globalAlpha = op.o.a != null ? op.o.a : 1;
        ctx.lineWidth = op.o.u ? op.w : op.w * R.u; ctx.lineCap = op.o.cap || 'round'; ctx.lineJoin = 'round';
        if (op.o.dash) ctx.setLineDash(op.o.dash);
        ctx.stroke();
        if (op.o.dash) ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }); break;
      case K_FILL: withClip(ctx, op.o.clip, () => {
        ctx.beginPath(); op.sh.emit(ctx, 0, 0);
        ctx.fillStyle = op.c; ctx.globalAlpha = op.o.a != null ? op.o.a : 1;
        if (op.o.add) ctx.globalCompositeOperation = 'lighter';
        ctx.fill('evenodd');
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      }); break;
      case K_TEXT: drawBadge(ctx, R, op); break;
      case K_FN: ctx.save(); try { op.f(ctx, R); } finally { ctx.restore(); } break;
      default: break;
    }
  }
}

function dropShadow(ctx, R) {
  if (typeof ctx.getTransform !== 'function') return;
  const m = ctx.getTransform();
  const dev = Math.hypot(m.a, m.b) * R.u; // device px per CSS px
  if (!(dev > 0) || !isFinite(dev)) return;
  const K = 4096;
  ctx.save();
  ctx.setTransform(m.a, m.b, m.c, m.d, m.e - K, m.f);
  ctx.shadowColor = 'rgba(0,5,5,0.5)';
  ctx.shadowBlur = 2.4 * dev;
  ctx.shadowOffsetX = K + 1.1 * dev;
  ctx.shadowOffsetY = 1.7 * dev;
  ctx.fillStyle = '#000'; ctx.strokeStyle = '#000';
  ctx.beginPath();
  for (const op of R.ops) if (op.k === K_PART && op.o.cast !== false && op.o.out !== false) op.sh.emit(ctx, 0, 0);
  ctx.fill('nonzero');
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const op of R.ops) if (op.k === K_TUBE && op.o.out !== false) { ctx.beginPath(); op.sh.emit(ctx, 0, 0); ctx.lineWidth = op.w; ctx.stroke(); }
  ctx.restore();
}

const BADGE_FONT = '"Big Shoulders Display", "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
function drawBadge(ctx, R, op) {
  const fs = op.size * R.u;
  ctx.save();
  ctx.font = `800 ${fs}px ${BADGE_FONT}`;
  ctx.textBaseline = 'alphabetic';
  const tw = ctx.measureText(op.str).width;
  const padX = fs * 0.28, h = fs * 1.02;
  const x = op.x, y = op.y; // bottom-left of the badge
  const bx = x, by = y - h, bw = tw + padX * 2;
  const r = Math.min(h * 0.28, R.u * 2.5);
  ctx.beginPath(); P().rr(bx, by, bw, h, r).emit(ctx, 0, 0);
  ctx.fillStyle = 'rgba(11,17,16,0.84)'; ctx.fill();
  ctx.lineWidth = R.u * 0.8; ctx.strokeStyle = 'rgba(232,228,216,0.28)'; ctx.stroke();
  ctx.fillStyle = op.o.color || '#e8e4d8';
  ctx.fillText(op.str, bx + padX, y - h * 0.17);
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// Icon registry: D[key] = { w, h, minW?, maxW?, rot?: [angles], draw(R, W, H, o) }
const D = Object.create(null);

/** Derive drawIcon opts from an item def (tint, caliber, variant). */
export function iconOpts(def) {
  if (!def || typeof def !== 'object') return {};
  const id = typeof def.id === 'string' ? def.id : '';
  let variant = '';
  if (/_ap$|_ap_|armou?r.?pierc/i.test(id)) variant = 'ap';
  else if (/slug/i.test(id)) variant = 'slug';
  return { tint: def.tint, caliber: def.caliber, variant, id };
}

/**
 * Draw one item icon fitted into the rect (keeps aspect, small padding, transparent background).
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} key icon key from ICON_KEYS (unknown → neutral parcel glyph)
 * @param {number} x @param {number} y @param {number} w @param {number} h target rect in ctx units
 * @param {object} [opts] { tint, caliber ('9mm'|'556'|'762'|'12g'), variant ('ap'|'slug'), px (ctx units per
 *   CSS px, default 1), pad (ctx units), shadow (default true), rot (radians the ctx is already rotated by,
 *   so the light stays top-left on screen) }
 */
export function drawIcon(ctx, key, x, y, w, h, opts) {
  if (!ctx || typeof ctx.save !== 'function' || !(w > 0) || !(h > 0) || !isFinite(x + y + w + h)) return;
  const o = opts && typeof opts === 'object' ? opts : NOO;
  const spec = (typeof key === 'string' && D[key]) || D._fallback;
  const px = o.px > 0 ? o.px : 1;
  const pad = o.pad != null && o.pad >= 0 ? o.pad : clamp(Math.min(w, h) * 0.085, 2 * px, 9 * px);
  const bw = w - 2 * pad, bh = h - 2 * pad;
  if (bw < 2 || bh < 2) return;
  const H = spec.h || 100;
  let W = spec.w || 100;
  if (spec.minW) W = clamp((bw / bh) * H, spec.minW, spec.maxW);
  let ang = 0, best = -1;
  for (const a of spec.rot || ZERO_ROT) {
    const c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    const sc = Math.min(bw / (W * c + H * sn), bh / (W * sn + H * c)) * (a === 0 ? 1.12 : 1);
    if (sc > best) { best = sc; ang = a; }
  }
  const s = best / (ang === 0 ? 1.12 : 1);
  if (!(s > 0) || !isFinite(s)) return;
  const la = -(ang + (+o.rot || 0));
  const lx = LX * Math.cos(la) - LY * Math.sin(la), ly = LX * Math.sin(la) + LY * Math.cos(la);
  const lod = (Math.min(W, H) * s) / px;
  const R = new Rec(W, H, s, px / s, lx, ly, lod, o);
  ctx.save();
  try {
    ctx.translate(x + w / 2, y + h / 2);
    if (ang) ctx.rotate(ang);
    ctx.scale(s, s);
    ctx.translate(-W / 2, -H / 2);
    spec.draw(R, W, H, o);
    render(ctx, R);
  } catch (e) {
    // never throw from the UI path; a broken icon simply renders partially
  } finally {
    ctx.restore();
  }
}

/** Convenience: draw an item def's icon (uses def.icon / tint / caliber / id variant). */
export function drawIconDef(ctx, def, x, y, w, h, extra) {
  const o = iconOpts(def);
  if (extra) Object.assign(o, extra);
  drawIcon(ctx, def && def.icon, x, y, w, h, o);
}

// ---------------------------------------------------------------------------------------------
// Cache: WeakMap(def object) → Map(numKey → entry) for allocation-free hits; string-keyed backup map
// so look-alike def objects (e.g. freshly built placeholder defs) never regenerate.
const MAX_CACHE = 360;
let _byDef = new WeakMap();
const _byKey = new Map();
const cellsOf = (v) => (Number.isFinite(+v) && +v >= 1 ? Math.min(12, Math.round(+v)) : 1);
function entryFor(def, cellPx, dpr, rotated) {
  const d = def && typeof def === 'object' ? def : { icon: typeof def === 'string' ? def : '', w: 1, h: 1 };
  const cp = clamp(Number.isFinite(+cellPx) ? +cellPx : 48, 8, 256);
  const dp = clamp(Number.isFinite(+dpr) ? +dpr : 2, 0.5, 4);
  const nk = Math.round(cp * 8) * 100000 + Math.round(dp * 100) * 2 + (rotated ? 1 : 0);
  let inner = d === def ? _byDef.get(d) : null;
  let e = inner && inner.get(nk);
  if (e) return e;
  const o = iconOpts(d);
  const sk = `${d.icon}|${cellsOf(d.w)}|${cellsOf(d.h)}|${o.tint || ''}|${o.caliber || ''}|${o.variant}|${nk}`;
  e = _byKey.get(sk);
  if (!e) {
    e = { c: makeCanvas(d, o, cp, dp, !!rotated), url: null };
    _byKey.set(sk, e);
    if (_byKey.size > MAX_CACHE) _byKey.delete(_byKey.keys().next().value);
  }
  if (d === def) {
    if (!inner) { inner = new Map(); _byDef.set(d, inner); }
    inner.set(nk, e);
  }
  return e;
}
function newCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  return null;
}
function makeCanvas(d, o, cellPx, dpr, rotated) {
  const cw = cellsOf(d.w), ch = cellsOf(d.h);
  const W = cw * cellPx, H = ch * cellPx;
  const c = newCanvas(Math.max(1, Math.round((rotated ? H : W) * dpr)), Math.max(1, Math.round((rotated ? W : H) * dpr)));
  if (!c) return null;
  try {
    if (c.style) { c.style.width = (rotated ? H : W) + 'px'; c.style.height = (rotated ? W : H) + 'px'; }
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let rot = 0;
    if (rotated) { ctx.translate(0, W); ctx.rotate(-Math.PI / 2); rot = -Math.PI / 2; } // muzzle/top turns to face up
    drawIcon(ctx, d.icon, 0, 0, W, H, { tint: o.tint, caliber: o.caliber, variant: o.variant, rot, cell: cellPx });
  } catch (e) { /* degrade: blank canvas */ }
  return c;
}

/**
 * Cached icon canvas for an item def: def.w*cellPx × def.h*cellPx CSS px (swapped when rotated, icon turned
 * 90° counter-clockwise), backing store multiplied by dpr. Do not draw into or resize it; to show it in the
 * DOM prefer iconURL(). Returns null when no canvas implementation exists (e.g. node).
 * @param {{id?:string, icon:string, w:number, h:number, tint?:string, caliber?:string}} def
 * @param {number} [cellPx=48] @param {number} [dpr=2] @param {boolean} [rotated=false]
 * @returns {HTMLCanvasElement|OffscreenCanvas|null}
 */
export function iconCanvas(def, cellPx = 48, dpr = 2, rotated = false) {
  try { return entryFor(def, cellPx, dpr, rotated).c; } catch (e) { return null; }
}

/**
 * Cached PNG data URL of iconCanvas(...) ('' if unavailable). Use as <img src> or CSS background-image
 * with background-size = the CSS size of the item box.
 */
export function iconURL(def, cellPx = 48, dpr = 2, rotated = false) {
  try {
    const e = entryFor(def, cellPx, dpr, rotated);
    if (e.url == null) e.url = e.c && typeof e.c.toDataURL === 'function' ? e.c.toDataURL('image/png') : '';
    return e.url;
  } catch (e) { return ''; }
}

/** Drop all cached canvases/URLs (e.g. after web fonts load, so ammo marks use the display font). */
export function clearIconCache() { _byDef = new WeakMap(); _byKey.clear(); }

// =============================================================================================
// Shared detail helpers
const BASE = { line: true };
function screw(R, x, y, r, col) {
  R.part(P().circ(x, y, r), col || C.steel, { d: r * 0.6, hw: 0.8, line: true });
  if (R.lod > 60) R.line(P().m(x - r * 0.6, y + r * 0.35).l(x + r * 0.6, y - r * 0.35), OUTLINE, 0.7, { a: 0.7 });
}
/** Dashed stitch line inside a part. */
function stitch(R, sh, clip, a) {
  if (R.lod < 46) return;
  R.line(sh, 'rgba(240,232,210,1)', 0.7, { a: a || 0.28, dash: [R.u * 2.2, R.u * 1.8], clip });
}
/** Horizontal MOLLE-style webbing row with bar tacks. */
function webbing(R, x0, x1, y, h, col, clip) {
  const s = R.part(P().rect(x0, y, x1 - x0, h), shade(col, -0.12), { d: h * 0.45, hw: 0.9, ao: 0.3 });
  if (R.lod > 54) {
    const sh = P();
    const step = Math.max(9, (x1 - x0) / Math.max(2, Math.round((x1 - x0) / 11)));
    for (let x = x0 + step; x < x1 - 2; x += step) sh.m(x, y + 0.6).l(x, y + h - 0.6);
    R.line(sh, OUTLINE, 0.9, { a: 0.55, clip: clip || s });
  }
  return s;
}
/** Zipper: dark track plus a small pull tab. */
function zipper(R, sh, tabX, tabY, col) {
  R.line(sh, OUTLINE, 1.6, { a: 0.55 });
  if (R.lod > 50) R.line(sh, 'rgba(210,200,170,1)', 0.7, { a: 0.35, dash: [R.u * 1.2, R.u * 1.2] });
  if (tabX != null) R.part(P().rr(tabX - 2.2, tabY - 1, 4.4, 9, 1.6), col || C.steelD, { d: 1.5, hw: 0.8 });
}
/** Glossy specular streak (flat, additive-ish white). */
function glint(R, sh, a, clip) { R.fill(sh, '#ffffff', { a: a == null ? 0.5 : a, clip }); }

// =============================================================================================
// ICONS
// (All drawing in design units, y down, light from the top-left. Order = back to front.)

// ----- fallback: neutral parcel ------------------------------------------------------------
D._fallback = { w: 90, h: 86, draw(R, W, H, o) {
  const col = tintOr(o.tint, C.kraft);
  R.part(P().poly([62, 40, 86, 28, 86, 70, 62, 84]), shade(col, -0.22), { d: 4 });
  R.part(P().poly([6, 32, 62, 40, 62, 84, 6, 76]), col, { d: 8 });
  R.part(P().poly([6, 32, 30, 20, 86, 28, 62, 40]), shade(col, 0.16), { d: 3 });
  R.part(P().poly([28, 25.5, 40, 22.2, 76, 30, 66, 35]), shade(C.paper, -0.15), { d: 1.5, line: false, out: false, hl: 0.5 });
  R.part(P().poly([40, 37.6, 50, 39, 50, 81.2, 40, 79.8]), shade(C.paper, -0.15), { d: 2, line: false, out: false, hl: 0.5 });
}};

// ----- textures & gun helpers ----------------------------------------------------------------
function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function stippleTex(ctx, R, p, sh) {
  const step = Math.max(R.u * 2.4, 2.2);
  ctx.fillStyle = p.lo; ctx.globalAlpha = 0.7;
  let i = 0;
  for (let y = sh.y0 + step * 0.4; y < sh.y1; y += step) for (let x = sh.x0 + step * 0.4; x < sh.x1; x += step) {
    i++;
    ctx.fillRect(x + (hash(i) - 0.5) * step * 0.6, y + (hash(i + 77) - 0.5) * step * 0.6, step * 0.36, step * 0.36);
  }
}
function ribsTex(ctx, R, p, sh) {
  const step = Math.max(R.u * 3.2, 4.5);
  ctx.lineWidth = R.u * 0.9;
  for (let y = sh.y0 + step; y < sh.y1 - step * 0.5; y += step) {
    ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(sh.x0, y); ctx.lineTo(sh.x1, y); ctx.stroke();
    ctx.strokeStyle = p.hi; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(sh.x0, y + R.u); ctx.lineTo(sh.x1, y + R.u); ctx.stroke();
  }
}
function grooveTex(ctx, R, p, sh) { // vertical grooves (pump, grips)
  const step = Math.max(R.u * 3.4, 6);
  ctx.lineWidth = R.u * 1.1;
  for (let x = sh.x0 + step * 0.8; x < sh.x1 - step * 0.4; x += step) {
    ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(x, sh.y0); ctx.lineTo(x, sh.y1); ctx.stroke();
    ctx.strokeStyle = p.hi; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x - R.u, sh.y0); ctx.lineTo(x - R.u, sh.y1); ctx.stroke();
  }
}
/** Accessory rail with teeth along the top edge. */
function rail(R, x0, x1, y, h, col) {
  const pts = [x0, y + h, x0, y + 1.8];
  if (R.lod >= 34) {
    for (let x = x0 + 1.6; x + 3.2 < x1 - 1; x += 5.4) pts.push(x, y + 1.8, x, y, x + 3.2, y, x + 3.2, y + 1.8);
  } else pts.push(x0 + 1, y, x1 - 1, y);
  pts.push(x1, y + 1.8, x1, y + h);
  return R.part(P().poly(pts), col || C.gunD, { d: h * 0.45, hw: 0.8 });
}
function slots(R, x0, x1, y, h, step, w) {
  const sh = P();
  for (let x = x0; x + w <= x1; x += step) sh.rr(x, y, w, h, Math.min(w, h) / 2);
  R.part(sh, '#141a1a', { d: 0, hw: 0.8, hl: 0.5, inset: true, line: false, out: false, grad: false });
}
function guard(R, x0, y0, x1, y1, col, t) { // trigger guard loop with opening
  t = t || 3;
  const g = P().rp([x0, y0, x1, y0, x1, y1 - 6, x1 - 6, y1, x0, y1], [1, 1, 5, 6, 1]);
  g.rp([x0 + t, y0 + t * 0.6, x1 - t, y0 + t * 0.6, x1 - t, y1 - 6 - t * 0.3, x1 - 6 - t * 0.3, y1 - t, x0 + t, y1 - t], [1, 1, 3, 4, 1], true);
  R.part(g, col, { d: 1.6, hw: 0.8 });
}

// ----- weapons -------------------------------------------------------------------------------
D.pistol = { w: 150, h: 100, draw(R, W, H, o) {
  const fr = tintOr(o.tint, C.poly), sl = C.gun;
  R.part(P().rr(15, 4.5, 12, 8, 1.5), sl, { d: 2, line: false });
  R.part(P().rr(133, 5.5, 6, 7, 1.2), sl, { d: 2, line: false });
  const f = P().rp([14, 35, 141, 35, 141, 47, 107, 49, 106, 66, 99, 74, 69, 74, 61, 70, 50, 96, 7, 96, 10, 52, 5, 43],
    [2, 1, 3, 2, 7, 7, 4, 7, 3, 4, 8, 4]);
  f.rp([69, 50, 99, 50, 98, 63, 93, 68, 73, 68, 68, 63], [2, 2, 5, 5, 4, 4], true);
  R.part(f, fr, { d: 7 });
  R.part(P().rp([18, 56, 55, 56, 47, 88, 14, 88], 4), shade(fr, -0.1), { d: 3, hl: 0.4, inset: true, tex: R.lod > 44 ? stippleTex : null });
  R.part(P().rp([81, 50, 86, 50, 89.5, 58, 88.5, 64.5, 85, 65.5, 83.5, 59], 1.5), C.gunD, { d: 1.5, hw: 0.7 });
  R.part(P().rp([5, 93, 51, 93, 50, 99, 6, 99], 1.8), shade(fr, -0.08), { d: 2 });
  R.part(P().rp([10, 10, 141, 10, 147, 16, 147, 37, 10, 37], [2.5, 2, 1.5, 1, 1]), sl, { d: 8, hw: 1.3 });
  if (R.lod > 26) { const sr = P(); for (let x = 20; x <= 38; x += 4.6) sr.m(x, 14).l(x, 33); R.line(sr, OUTLINE, 1, { a: 0.55 }); }
  R.line(P().m(104, 14).l(104, 33), OUTLINE, 0.8, { a: 0.35 });
  R.part(P().rr(64, 38.5, 30, 4.4, 2), C.steelD, { d: 1.5, hw: 0.7, ao: 0.35 });
  R.fill(P().rr(143.5, 21, 3, 8, 1), OUTLINE, { a: 0.65 });
}};

D.smg = { w: 200, h: 100, minW: 178, maxW: 240, draw(R, W, H, o) {
  const fu = tintOr(o.tint, C.poly), rc = C.gun;
  const F = W - 178, sx1 = 164 + F;
  const st = P().rp([6, 27, 50, 27, 50, 49, 15, 67, 6, 67], [2, 1, 2, 3, 2]);
  st.rp([14, 34, 42, 34, 42, 44.5, 19, 58, 14, 58], [2, 2, 3, 3, 2], true);
  R.part(st, C.gunD, { d: 3 });
  R.part(P().rr(0, 22, 9, 51, 3), C.rubber, { d: 3 });
  R.part(P().rp([116, 44, 136, 44, 142, 94, 122, 96], [1, 1, 2, 2]), C.gunD, { d: 6, tex: R.lod > 44 ? ribsTex : null });
  R.part(P().rp([120, 92, 143, 90, 145, 98, 122, 100], 1.5), C.poly, { d: 2 });
  R.part(P().rp([70, 46, 96, 46, 88, 95, 62, 95], [2, 2, 5, 5]), fu, { d: 6, tex: R.lod > 44 ? stippleTex : null });
  guard(R, 93, 45, 117, 65, fu, 3.4);
  R.part(P().rp([102, 48, 106, 48, 108, 55, 106.5, 59.5, 103, 56], 1), C.gunD, { d: 1 });
  R.part(P().rp([44, 16, 146, 16, 150, 20, 150, 48, 44, 48], [3, 2, 2, 2, 3]), rc, { d: 9 });
  rail(R, 56, 134, 10.5, 6);
  R.part(P().rp([139, 16, 140, 7.5, 146, 7.5, 148, 16], 1), rc, { d: 2, line: false });
  R.part(P().rr(148, 21, sx1 - 148, 22, 2), C.gunD, { d: 6 });
  if (sx1 - 148 > 20) slots(R, 154, sx1 - 4, 28.5, 8, 10, 6);
  R.part(P().rr(sx1 - 2, 24.5, W - sx1 + 2, 15, 2), C.gunD, { d: 4 });
  R.line(P().m(W - 7, 27).l(W - 7, 37), OUTLINE, 1, { a: 0.6 });
  R.line(P().m(96, 25).l(134, 25), OUTLINE, 1.4, { a: 0.7 });
  R.part(P().rr(124, 21, 9, 8, 2), C.steel, { d: 2, hw: 0.8, ao: 0.4 });
  R.part(P().circ(76, 39, 3.2), C.steel, { d: 1.2, hw: 0.7 });
}};

D.shotgun = { w: 400, h: 100, minW: 330, maxW: 470, draw(R, W, H, o) {
  const fu = tintOr(o.tint, '#3b403a');
  const e = W - 330;
  const rx0 = Math.round(102 + e * 0.3), rx1 = rx0 + 70;
  const px0 = rx1 + 24 + e * 0.15, px1 = px0 + 78 + e * 0.14;
  const mx = W - 36 - e * 0.1;
  R.part(P().rr(rx1 - 8, 26, W - rx1 + 6, 10, 2), C.gunD, { d: 3, hw: 1.1 });
  R.part(P().rp([W - 14, 27, W - 8, 27, W - 9, 19, W - 13, 19], 1), C.gunD, { d: 1.5, line: false });
  R.part(P().rr(rx1 - 8, 38.5, mx - rx1 + 8, 11.5, 2), C.gun, { d: 3.5 });
  R.part(P().rr(mx - 2, 36.5, 10, 15, 3), C.gunD, { d: 3 });
  R.part(P().rr(mx - 24, 24.5, 9, 27.5, 2), C.gunD, { d: 3 });
  // pistol-grip stock
  const st = P().rp([rx0 + 6, 21, 40, 27, 12, 27, 9, 31, 9, 74, 16, 77, rx0 - 62, 62, rx0 - 40, 59, rx0 - 48, 93, rx0 - 24, 95, rx0 - 12, 58, rx0 + 10, 55],
    [2, 16, 3, 3, 3, 4, 12, 3, 5, 5, 3, 2]);
  R.part(st, fu, { d: 7 });
  R.part(P().rp([rx0 - 44, 66, rx0 - 17, 66, rx0 - 24, 90, rx0 - 45, 88], 3), shade(fu, -0.12), { d: 2, hl: 0.35, inset: true, tex: R.lod > 44 ? stippleTex : null });
  if (R.lod > 40) R.fill(P().rr(34, 36, 40, 6, 3), OUTLINE, { a: 0.35 });
  R.part(P().rp([1, 27, 12, 26, 13, 78, 2, 79], [3, 1, 1, 3]), C.rubber, { d: 3 });
  guard(R, rx0 - 6, 54, rx0 + 28, 74, C.gunD, 3.4);
  R.part(P().rp([rx0 + 7, 57, rx0 + 11, 57, rx0 + 13, 65, rx0 + 11.5, 70, rx0 + 8.5, 66], 1), C.steelD, { d: 1 });
  R.part(P().rr(rx0, 19, rx1 - rx0, 37, [4, 3, 2, 3]), C.gun, { d: 9 });
  R.part(P().rp([rx0 + 4, 19, rx0 + 18, 19, rx0 + 16, 12, rx0 + 6, 12], 1.5), C.gunD, { d: 2, line: false });
  // side saddle with four shells
  R.part(P().rr(rx0 + 8, 24, 48, 22, 2), C.gunD, { d: 3, ao: 0.4 });
  for (let i = 0; i < 4; i++) {
    const x = rx0 + 11 + i * 11.2;
    R.part(P().rr(x, 21.5, 8.4, 17, [2.5, 2.5, 0, 0]), '#a6402f', { d: 3, hw: 0.8 });
    R.part(P().rr(x, 38.5, 8.4, 6, [0, 0, 1.5, 1.5]), C.brass, { d: 2, hw: 0.8 });
  }
  R.part(P().rr(px0, 35, px1 - px0, 26, 6), fu, { d: 7, tex: R.lod > 30 ? grooveTex : null });
  R.part(P().circ(mx + 2.5, 44, 2.6), C.steelD, { d: 1, line: false });
}};

D.rifle = { w: 340, h: 100, minW: 285, maxW: 420, draw(R, W, H, o) {
  const is762 = o.caliber === '762';
  const fu = tintOr(o.tint, is762 ? '#525a42' : C.poly), rc = C.gun;
  const rx0 = Math.round(W * 0.25) + 4, rx1 = rx0 + 92, hf = W - (is762 ? 30 : 40), mx = rx0 + 64;
  R.part(P().rr(rx0 - 46, 25.5, 50, 13, 3), C.gunD, { d: 4 });
  R.part(P().rp([10, 17, rx0 - 32, 23, rx0 - 32, 45, rx0 - 52, 49, 32, 71, 10, 73], [3, 3, 2, 6, 6, 3]), fu, { d: 7 });
  R.part(P().rr(1, 14, 12, 62, 3), C.rubber, { d: 3 });
  const mag = is762 ? P().rp([mx - 2, 47, mx + 30, 47, mx + 35, 93, mx + 3, 95], [1, 1, 3, 3])
    : P().m(mx, 47).l(mx + 26, 47).q(mx + 28, 73, mx + 45, 91).l(mx + 23, 99).q(mx + 9, 78, mx, 47).z();
  R.part(mag, is762 ? C.gunD : '#7b6a4c', { d: 6, tex: R.lod > 44 ? ribsTex : null });
  R.part(P().rp([rx0 + 10, 50, rx0 + 34, 50, rx0 + 26, 96, rx0 + 2, 96], [2, 2, 5, 5]), fu, { d: 6, tex: R.lod > 44 ? stippleTex : null });
  guard(R, rx0 + 32, 50, mx + 1, 64, rc, 2.8);
  R.part(P().rp([rx0 + 44, 52, rx0 + 48, 52, rx0 + 50, 58, rx0 + 48.5, 61.5, rx0 + 45.5, 58.5], 1), C.steelD, { d: 1 });
  R.part(P().rp([rx0 + 2, 38, rx1 - 6, 38, rx1 - 8, 50, mx + 30, 55, mx - 4, 55, rx0 + 34, 52, rx0 + 2, 50], 2), shade(rc, 0.04), { d: 5 });
  R.part(P().rp([rx0, 16, rx1, 16, rx1, 40, rx0, 40], [2, 1, 1, 2]), rc, { d: 7 });
  R.part(P().rp([rx1 - 2, 17, hf, 19, hf, 41, rx1 - 2, 43], [2, 3, 3, 2]), fu, { d: 7 });
  if (hf - rx1 > 50) slots(R, rx1 + 10, hf - 10, 25.5, 7, is762 ? 12 : 15, is762 ? 7 : 10);
  rail(R, rx0 + 3, hf - 4, 10.5, 6);
  R.part(P().rp([rx0 + 8, 11, rx0 + 24, 11, rx0 + 21, 3, rx0 + 11, 3], 1.5), C.gunD, { d: 2 });
  R.part(P().rp([hf - 17, 11, hf - 7, 11, hf - 9, 2, hf - 15, 2], 1.2), C.gunD, { d: 2 });
  R.part(P().rr(hf - 2, 26, W - 22 - hf + 2, 8, 1), C.gunD, { d: 2 });
  R.part(P().rp([W - 24, 22.5, W, 23.5, W, 36.5, W - 24, 37.5], 1.5), C.gunD, { d: 4 });
  if (R.lod > 30) R.line(P().m(W - 16, 26).l(W - 16, 34).m(W - 9, 26).l(W - 9, 34), OUTLINE, 1, { a: 0.7 });
  R.part(P().rr(rx0 - 3, 18, 9, 6, 1.5), C.gunD, { d: 1.5 });
  R.part(P().circ(rx0 + 20, 45, 3), C.steel, { d: 1.2, hw: 0.7 });
  R.line(P().m(rx0 + 42, 21).l(rx0 + 76, 21).l(rx0 + 76, 33).l(rx0 + 42, 33).z(), OUTLINE, 0.8, { a: 0.35 });
}};

D.dmr = { w: 400, h: 100, minW: 340, maxW: 470, draw(R, W, H, o) {
  const fu = tintOr(o.tint, C.tan), rc = C.gun;
  const rx0 = Math.round(W * 0.27), rx1 = rx0 + 98, hf = W - 62, mx = rx0 + 66;
  // folded bipod
  if (R.lod > 30) R.tube(P().m(hf - 74, 54.5).l(hf - 12, 54.5), C.gunD, 3.4);
  // stock with cheek riser
  R.part(P().rp([12, 25, rx0 - 2, 29, rx0 + 6, 58, rx0 - 26, 62, 36, 84, 12, 86], [3, 2, 2, 8, 8, 3]), fu, { d: 8 });
  R.part(P().rp([30, 18, rx0 - 26, 21, rx0 - 22, 30, 28, 29], [4, 4, 2, 2]), shade(fu, -0.06), { d: 3, ao: 0.3 });
  R.part(P().rr(2, 22, 13, 66, 3), C.rubber, { d: 3 });
  R.part(P().rp([mx - 1, 59, mx + 31, 59, mx + 33, 91, mx + 1, 92], [1, 1, 3, 3]), C.gunD, { d: 6, tex: R.lod > 44 ? ribsTex : null });
  R.part(P().rp([rx0 + 12, 60, rx0 + 34, 60, rx0 + 27, 98, rx0 + 4, 98], [2, 2, 5, 5]), fu, { d: 6, tex: R.lod > 44 ? stippleTex : null });
  guard(R, rx0 + 32, 60, mx + 1, 74, rc, 2.8);
  R.part(P().rp([rx0 + 45, 62, rx0 + 49, 62, rx0 + 51, 68, rx0 + 49.5, 71.5, rx0 + 46.5, 68.5], 1), C.steelD, { d: 1 });
  R.part(P().rp([rx0, 48, rx1 - 6, 48, rx1 - 8, 60, mx + 34, 63, mx - 4, 63, rx0 + 34, 62, rx0, 60], 2), shade(rc, 0.04), { d: 5 });
  R.part(P().rp([rx0 - 2, 28, rx1, 28, rx1, 50, rx0 - 2, 50], 2), rc, { d: 7 });
  R.part(P().rp([rx1 - 2, 29, hf, 31, hf, 50, rx1 - 2, 52], [2, 3, 3, 2]), fu, { d: 7 });
  if (hf - rx1 > 50) slots(R, rx1 + 10, hf - 8, 37, 6, 14, 9);
  rail(R, rx0 + 2, hf - 6, 22.5, 6);
  R.part(P().rr(hf - 2, 35, W - 26 - hf + 2, 8, 1), C.gunD, { d: 2 });
  R.part(P().rp([W - 28, 31.5, W, 32.5, W, 45.5, W - 28, 46.5], 2), C.gunD, { d: 4 });
  if (R.lod > 30) R.line(P().m(W - 20, 35).l(W - 20, 43).m(W - 12, 35).l(W - 12, 43), OUTLINE, 1, { a: 0.7 });
  // scope on rings
  const sx0 = rx0 + 4, sx1 = Math.min(rx0 + 168, hf - 30), mid = (sx0 + sx1) / 2;
  R.part(P().rr(sx0 + 30, 15, 11, 9, 1.5), C.gunD, { d: 2 });
  R.part(P().rr(sx1 - 54, 15, 11, 9, 1.5), C.gunD, { d: 2 });
  R.part(P().rr(sx0 + 18, 7, sx1 - sx0 - 40, 12, 5), '#262c2d', { d: 4, hw: 1.3 });
  glint(R, P().rr(sx0 + 24, 9.2, sx1 - sx0 - 54, 1.8, 0.9), 0.22);
  R.part(P().rr(mid - 7, 0.5, 14, 9, 2), C.gunD, { d: 2 });
  R.part(P().rr(mid - 1, 10, 12, 8, 2), C.gunD, { d: 2, ao: 0.3 });
  R.part(P().rp([sx0, 3.5, sx0 + 20, 3.5, sx0 + 28, 7, sx0 + 28, 19, sx0 + 20, 22.5, sx0, 22.5], [2, 2, 1, 1, 2, 2]), '#1f2526', { d: 4, hw: 1.3 });
  R.part(P().rp([sx1 - 38, 7, sx1 - 24, 0.8, sx1, 0.8, sx1, 25.2, sx1 - 24, 25.2, sx1 - 38, 19], [1, 2, 2, 2, 2, 1]), '#1f2526', { d: 5, hw: 1.3 });
  if (R.lod > 34) R.line(P().m(sx1 - 24, 2).l(sx1 - 24, 24).m(sx0 + 20, 5).l(sx0 + 20, 21), OUTLINE, 0.9, { a: 0.6 });
  R.fill(P().rr(sx1 - 3.2, 3.5, 2.6, 19, 1.3), '#7cc0b4', { a: 0.9 });
  R.part(P().rr(rx0 + 60, 41, 9, 5, 1.5), C.steel, { d: 1, hw: 0.7 });
}};

// ----- ammunition ----------------------------------------------------------------------------
const RY = 0.3;
const caliberMark = (c) => (c === '9mm' ? '9' : c === '556' ? '5.56' : c === '762' ? '7.62' : c === '12g' ? '12G' : '');
function badge(R, o, fb) {
  const t = caliberMark(o.caliber) || fb;
  if (t) R.text(t, 0, R.H, clamp(R.lod * 0.21, 7.5, 12));
}
function bulletShape(cx, top, r, bh, ry, round, k) {
  const tip = top - bh;
  const s = k ? P(0, cx, tip, k) : P();
  if (round) s.m(cx - r, top + ry).c(cx - r * 1.02, top - bh * 0.6, cx - r * 0.5, tip, cx, tip).c(cx + r * 0.5, tip, cx + r * 1.02, top - bh * 0.6, cx + r, top + ry).z();
  else s.m(cx - r, top + ry).c(cx - r * 1.04, top - bh * 0.42, cx - r * 0.34, top - bh * 0.86, cx, tip).c(cx + r * 0.34, top - bh * 0.86, cx + r * 1.04, top - bh * 0.42, cx + r, top + ry).z();
  return s;
}
function pistolRound(R, cx, base, r, caseCol, ap) {
  const ry = r * RY, top = base - r * 3.7, bh = r * 2.3;
  R.part(bulletShape(cx, top, r * 0.9, bh, ry * 0.6, true), C.copper, { d: r * 0.5, hw: 1.1 });
  if (ap) R.part(bulletShape(cx, top, r * 0.9, bh, ry * 0.6, true, 0.46), '#262b2c', { d: r * 0.3, hw: 0.9, line: false });
  R.part(P().m(cx - r, top).e(cx, top, r, ry, Math.PI, 0, true).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).z(), caseCol, { d: r * 0.55, hw: 1.2 });
  R.line(P().m(cx - r, base - r * 0.5).e(cx, base - r * 0.5, r, ry, Math.PI, 0, true), OUTLINE, 0.8, { a: 0.45 });
}
function rifleRound(R, cx, base, r, caseCol, ap) {
  const ry = r * RY, rn = r * 0.62;
  const yb = base - r * 5.8, ys = yb - r * 0.9, mouth = ys - r * 1.15, bh = r * 3.2;
  R.part(bulletShape(cx, mouth, rn * 0.95, bh, rn * RY * 0.6, false), C.copper, { d: r * 0.35, hw: 1 });
  if (ap) R.part(bulletShape(cx, mouth, rn * 0.95, bh, rn * RY * 0.6, false, 0.42), '#232829', { d: r * 0.25, hw: 0.9, line: false });
  const cs = P().m(cx - rn, mouth).e(cx, mouth, rn, rn * RY, Math.PI, 0, true).l(cx + rn, ys).l(cx + r, yb).l(cx + r, base)
    .e(cx, base, r, ry, 0, Math.PI).l(cx - r, yb).l(cx - rn, ys).z();
  R.part(cs, caseCol, { d: r * 0.55, hw: 1.1 });
  R.line(P().m(cx - r, base - r * 0.7).e(cx, base - r * 0.7, r, ry, Math.PI, 0, true), OUTLINE, 0.8, { a: 0.45 });
}
function shell(R, cx, base, r, hull) {
  const ry = r * RY, top = base - r * 5.4, head = base - r * 1.2;
  R.part(P().m(cx - r, top).e(cx, top, r, ry, Math.PI, TAU).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).z(), hull, { d: r * 0.6, hw: 1.2 });
  R.part(P().ell(cx, top, r * 0.86, ry * 0.8), shade(hull, -0.12), { d: 1.2, hl: 0.5, inset: true });
  if (R.lod > 34) {
    const cr = P();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; cr.m(cx, top).l(cx + Math.cos(a) * r * 0.78, top + Math.sin(a) * ry * 0.72); }
    R.line(cr, OUTLINE, 0.7, { a: 0.55 });
  }
  if (R.lod > 46) { const rb = P(); for (let x = cx - r * 0.5; x <= cx + r * 0.55; x += r * 0.35) rb.m(x, top + ry + 2).l(x, head - 2); R.line(rb, '#000', 0.7, { a: 0.18 }); }
  R.part(P().m(cx - r, head).e(cx, head, r, ry, Math.PI, 0, true).l(cx + r, base).e(cx, base, r, ry, 0, Math.PI).z(), C.brass, { d: r * 0.5, hw: 1.1 });
}
D.ammo_small = { w: 100, h: 100, draw(R, W, H, o) {
  const cc = tintOr(o.tint, C.brass), ap = o.variant === 'ap';
  pistolRound(R, 46, 72, 11.5, cc, ap);
  pistolRound(R, 78, 70, 11.5, cc, ap);
  pistolRound(R, 62, 96, 11.5, cc, ap);
  badge(R, o, '9');
}};
D.ammo_rifle = { w: 100, h: 100, draw(R, W, H, o) {
  const cc = tintOr(o.tint, C.brass), ap = o.variant === 'ap';
  if (o.caliber === '762') { rifleRound(R, 62, 97.5, 8.8, cc, ap); rifleRound(R, 84, 97.5, 8.8, cc, ap); }
  else { rifleRound(R, 57, 88.5, 8, cc, ap); rifleRound(R, 87, 88.5, 8, cc, ap); rifleRound(R, 72, 98.5, 8, cc, ap); }
  badge(R, o, '5.56');
}};
D.ammo_shell = { w: 100, h: 100, draw(R, W, H, o) {
  const hull = tintOr(o.tint, o.variant === 'slug' ? '#3e6d8c' : '#b0402f');
  shell(R, 84, 84, 13, hull);
  shell(R, 58, 97, 13, hull);
  badge(R, o, '12G');
}};

//@@ICONS@@
