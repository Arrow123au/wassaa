// FOGLINE — icon kit (art): the engine every item picture is drawn with. Canvas 2D paths only: no images, no emoji.
// js/render/icons.js holds the drawings of the 73 items that stand in js/data/items.js and the public API; those of the catalogue are in ico_*.js.
//
// A form is registered as  D.<key> = { w, h, v?, minW?, maxW?, rot?, alt?, draw(R, W, H, o) }:
//   w, h        design box in units (h is usually 100); drawIcon() fits it into the cells, keeping its aspect
//   v           number of variants: o.v is 0 .. v-1 (def.iv modulo v)
//   minW, maxW  long things stretch between these widths to use their cells
//   rot         angles (rad) it may be turned by when that fills the cells better, e.g. [0, -Math.PI / 4]
//   alt         { maxA, w, h, draw } another drawing for boxes narrower than width / height = maxA
// o = { tint, tint2, v, mark, caliber, variant, id }. Shading model per part: base colour (soft gradient), a darker shadow
// plane on the far side, a crisp highlight rim on the light side, a thin inner line, plus one shared dark silhouette outline
// and a soft drop shadow. Light always comes from the top-left of the SCREEN, also for rotated icons.

export const TAU = Math.PI * 2;
export const NOO = Object.freeze({});
export const ZERO_ROT = Object.freeze([0]);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// Materials (muted, realistic). Icons pick from these; `def.tint` replaces each icon's main material.
export const C = {
  gun: '#434b4d', gunD: '#30373a', poly: '#2d3131', steel: '#8b9493', steelL: '#bcc3bf', steelD: '#5f6868',
  olive: '#5e6545', oliveD: '#464c36', ranger: '#4d5848', tan: '#aa976d', coyote: '#8c7655', khaki: '#918563',
  brass: '#bf9343', copper: '#b8693f', bone: '#e4ddcc', paper: '#ddd5bf', manila: '#c7a76a', kraft: '#9f7d52',
  medred: '#bf3d2e', medteal: '#238474', flare: '#ff4d3a', gold: '#d6a63a', goldL: '#f0cf72', wood: '#76492d', leather: '#6f4631',
  rubber: '#272b2b', slate: '#4b5a5d', teal: '#5d8780', blue: '#3e5d6b', rust: '#8e3f2f', fog: '#c4ebe1',
  pcb: '#2f5b46', amber: '#b4682a', ink: '#151b1b', glass: '#9fb7b2',
};
export const OUTLINE = '#0b1110';
export const OUT_A = 0.82;
export const LX = -0.6, LY = -0.8; // unit vector pointing TOWARD the light (screen space: top-left)

// ---------------------------------------------------------------------------------------------
// Colour helpers
export const SHADE = [12, 27, 26], LIGHT = [248, 241, 224], INK = [11, 17, 16];
const _rgb = new Map();
let _probe = null;
export function parseHex(s) {
  if (typeof s !== 'string' || s[0] !== '#') return null;
  const h = s.slice(1);
  if (/^[0-9a-f]{3}$/i.test(h)) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  return null;
}
export function parseFn(s) {
  const m = typeof s === 'string' && /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
/** Parse any CSS colour to [r,g,b] (named colours / hsl need a DOM canvas). Returns null if invalid. */
export function parseColor(c) {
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
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c, a) => {
  const r = Math.round(clamp(c[0], 0, 255)), g = Math.round(clamp(c[1], 0, 255)), b = Math.round(clamp(c[2], 0, 255));
  return a == null || a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`;
};
/** Lighten (t>0, toward warm light) or darken (t<0, toward cool shade) a colour; returns a CSS string. */
export function shade(c, t) {
  const b = parseColor(c) || [128, 128, 128];
  return css(t >= 0 ? mix(b, LIGHT, t) : mix(b, SHADE, -t));
}
const _pal = new Map();
/** Derived shading palette for a base colour. */
export function pal(c) {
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
export function tintOr(t, fb) { return t && parseColor(t) ? t : fb; }

// ---------------------------------------------------------------------------------------------
// Shape: a replayable path in design units with a bounding box, optional similarity transform.
export class Shape {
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
export const P = (rot, ox, oy, k, tx, ty) => new Shape(rot || 0, ox || 0, oy || 0, k || 1, tx || 0, ty || 0);
/** Mirror a left-half outline (flat points top→bottom, first and last ON the axis x=cx) into a closed polygon. */
export function sym(cx, half) {
  const out = half.slice();
  for (let i = half.length - 4; i >= 2; i -= 2) out.push(2 * cx - half[i], half[i + 1]);
  return out;
}
/** Radii matching sym(): axis vertices once, interior vertices mirrored. */
export const symR = (r) => r.concat(r.slice(1, -1).reverse());
/** Mirror an x coordinate list helper: returns a function mapping x → 2cx − x. */
export const mx = (cx) => (x) => 2 * cx - x;
/** Lathe profile [[y, halfWidth], ...] (top→bottom) → flat symmetric polygon around cx. */
export function lathe(cx, prof) {
  const out = [];
  for (const [y, w] of prof) out.push(cx + w, y);
  for (let i = prof.length - 1; i >= 0; i--) out.push(cx - prof[i][1], prof[i][0]);
  return out;
}

// ---------------------------------------------------------------------------------------------
// Recorder: icon draw functions push ops; render() replays them in passes.
export const K_PART = 1, K_TUBE = 2, K_LINE = 3, K_FILL = 4, K_TEXT = 5, K_GLOW = 6, K_FN = 7;
export class Rec {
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

export function bigRect(ctx, sh, m) { ctx.rect(sh.x0 - m, sh.y0 - m, sh.x1 - sh.x0 + 2 * m, sh.y1 - sh.y0 + 2 * m); }

export function drawPart(ctx, R, op) {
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
  const m = 20 + bw + bh, sgn = o.inset ? -1 : 1;
  const dep = o.d != null ? o.d : clamp(Math.min(bw, bh) * 0.24, R.u * 1.4, 12);
  const hw = (o.hw != null ? o.hw : clamp(0.75 + R.lod * 0.006, 1.05, 2.1)) * R.u;
  const plane = dep > 0 && o.sh !== 0, rim = o.hl !== 0 && hw > 0;
  if (o.tex || plane || rim) { // a flat part needs no clip (the costly step)
    ctx.save();
    ctx.clip('evenodd');
    if (o.tex) { ctx.globalAlpha = 1; o.tex(ctx, R, p, sh); }
    if (plane) { // shadow plane: part minus itself shifted toward the light
      ctx.beginPath(); bigRect(ctx, sh, m); sh.emit(ctx, lx * dep * sgn, ly * dep * sgn);
      ctx.fillStyle = p.lo; ctx.globalAlpha = (o.sh != null ? o.sh : 0.85) * (o.alpha != null ? Math.max(o.alpha, 0.5) : 1);
      ctx.fill('evenodd');
    }
    if (rim) { // highlight rim on light-facing edges
      ctx.beginPath(); bigRect(ctx, sh, m); sh.emit(ctx, -lx * hw * sgn, -ly * hw * sgn);
      ctx.fillStyle = p.hi; ctx.globalAlpha = o.hl != null ? o.hl : 0.85;
      ctx.fill('evenodd');
    }
    ctx.restore();
  }
  if (o.line !== false) {
    ctx.beginPath(); sh.emit(ctx, 0, 0);
    ctx.lineWidth = R.lw * (o.lw || 1); ctx.strokeStyle = o.lc || p.ln; ctx.globalAlpha = o.la != null ? o.la : 0.9;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export function drawTube(ctx, R, op) {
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

export function withClip(ctx, clip, f) {
  if (!clip) { f(); return; }
  ctx.save(); ctx.beginPath(); clip.emit(ctx, 0, 0); ctx.clip('evenodd'); f(); ctx.restore();
}

export function render(ctx, R) {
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

export function dropShadow(ctx, R) {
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

export const BADGE_FONT = '"Big Shoulders Display", "Arial Narrow", "Roboto Condensed", Arial, sans-serif';
export function drawBadge(ctx, R, op) {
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
export const D = Object.create(null);

/** Every registered form (icon key), and how many variants one has. */
export const forms = () => Object.keys(D).filter((k) => k[0] !== '_');
export const formV = (key) => (D[key] && D[key].v) || 1;

/** Derive drawIcon opts from an item def. */
export function iconOpts(def) {
  if (!def || typeof def !== 'object') return {};
  const id = typeof def.id === 'string' ? def.id : '';
  let variant = '';
  if (/_ap$|_ap_|armou?r.?pierc/i.test(id)) variant = 'ap';
  else if (/slug/i.test(id)) variant = 'slug';
  else if (id === 'smg_tern') variant = 'silenced';
  else if (id === 'sg_cormorant') variant = 'auto';
  return { tint: def.tint, tint2: def.tint2, v: def.iv | 0, mark: def.mark || '', caliber: def.caliber || def.rounds, variant, id };
}

/**
 * Draw one item icon fitted into the rect (keeps aspect, small padding, transparent background).
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} key form, see forms() (unknown → neutral parcel glyph)
 * @param {number} x @param {number} y @param {number} w @param {number} h target rect in ctx units
 * @param {object} [opts] { tint, tint2, v (variant number), mark (emblem or up to four characters), caliber,
 *   variant ('ap'|'slug'|'silenced'|'auto'), px (ctx units
 *   per CSS px, default 1), pad (ctx units), shadow (default true), rot (radians the ctx is already rotated by,
 *   so the light stays top-left on screen), strict (tests: throw on an unknown key or a broken drawing) }
 */
export function drawIcon(ctx, key, x, y, w, h, opts) {
  if (!ctx || typeof ctx.save !== 'function' || !(w > 0) || !(h > 0) || !isFinite(x + y + w + h)) return;
  const o = opts && typeof opts === 'object' ? opts : NOO;
  if (o.strict && !D[key]) throw new Error('no drawing for icon key ' + key);
  let spec = (typeof key === 'string' && D[key]) || D._fallback;
  const px = o.px > 0 ? o.px : 1;
  const pad = o.pad != null && o.pad >= 0 ? o.pad : clamp(Math.min(w, h) * 0.085, 2 * px, 9 * px);
  const bw = w - 2 * pad, bh = h - 2 * pad;
  if (bw < 2 || bh < 2) return;
  if (spec.alt && bw / bh <= spec.alt.maxA) spec = spec.alt; // taller variant for tall boxes
  const H = spec.h || 100;
  let W = spec.w || 100;
  if (spec.minW) W = clamp((bw / bh) * H, spec.minW, spec.maxW);
  let ang = 0, best = -1;
  for (const a of spec.rot || ZERO_ROT) {
    const c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    const sc = Math.min(bw / (W * c + H * sn), bh / (W * sn + H * c));
    if (sc > best * 1.001) { best = sc; ang = a; }
  }
  const s = best;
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
    if (o.strict) throw e; // never throw from the UI path; a broken icon simply renders partially
  } finally {
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------------------------
// Cache: WeakMap(def object) → Map(numKey → entry) for allocation-free hits; a string-keyed map (least recently used first)
// so that look-alike def objects never draw twice and the 1,700 items of the catalogue never pile up in memory. As soon as
// the data URL exists the canvas behind it is let go: the DOM shows the URL.
const MAX_CACHE = 520;
const _byDef = new WeakMap();
const _byKey = new Map();
// iOS may throw the canvases of a hidden tab away: what has no data URL yet is painted again when it is asked for
globalThis.document?.addEventListener?.('visibilitychange', () => { if (document.hidden) for (const e of _byKey.values()) e.c = null; });
const cellsOf = (v) => (Number.isFinite(+v) && +v >= 1 ? Math.min(12, Math.round(+v)) : 1);
function entryFor(def, cellPx, dpr, rotated) {
  const d = def && typeof def === 'object' ? def : { icon: typeof def === 'string' ? def : '', w: 1, h: 1 };
  const cp = clamp(Number.isFinite(+cellPx) ? +cellPx : 48, 8, 256);
  const dp = clamp(Number.isFinite(+dpr) ? +dpr : 2, 0.5, 4);
  const nk = Math.round(cp * 8) * 100000 + Math.round(dp * 100) * 2 + (rotated ? 1 : 0);
  let inner = d === def ? _byDef.get(d) : null;
  let e = inner && inner.get(nk);
  if (e && !e.gone) { e.used = ++_tick; return e; }
  const o = iconOpts(d);
  const sk = `${d.icon}|${cellsOf(d.w)}|${cellsOf(d.h)}|${o.tint || ''}|${o.tint2 || ''}|${o.v}|${o.mark}|${o.caliber || ''}|${o.variant}|${nk}`;
  e = _byKey.get(sk);
  if (!e) {
    e = { make: () => makeCanvas(d, o, cp, dp, !!rotated), c: null, url: null, used: 0, gone: false };
    _byKey.set(sk, e);
    if (_byKey.size > MAX_CACHE) {   // drop the eighth that was not asked for the longest
      for (const [k, x] of [..._byKey].sort((a, b) => a[1].used - b[1].used).slice(0, MAX_CACHE >> 3)) if (x !== e) { x.gone = true; x.c = x.url = null; _byKey.delete(k); }
    }
  }
  e.used = ++_tick;
  if (d === def) {
    if (!inner) { inner = new Map(); _byDef.set(d, inner); }
    inner.set(nk, e);
  }
  return e;
}
let _tick = 0;
export function newCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  return null;
}
export function makeCanvas(d, o, cellPx, dpr, rotated) {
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
    drawIcon(ctx, d.icon, 0, 0, W, H, { ...o, rot, cell: cellPx });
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
  try { const e = entryFor(def, cellPx, dpr, rotated); return e.c || (e.c = e.make()); } catch (e) { return null; }
}

/**
 * Cached PNG data URL of iconCanvas(...) ('' if unavailable). Use as <img src> or CSS background-image
 * with background-size = the CSS size of the item box.
 */
export function iconURL(def, cellPx = 48, dpr = 2, rotated = false) {
  try {
    const e = entryFor(def, cellPx, dpr, rotated);
    if (e.url == null) { const c = e.c || e.make(); e.url = c && typeof c.toDataURL === 'function' ? c.toDataURL('image/png') : ''; e.c = null; }
    return e.url;
  } catch (e) { return ''; }
}

/** The same picture as an object URL, encoded when the browser has time: done(url), '' if unavailable. The caller revokes it. */
export function iconBlob(def, cellPx, dpr, rotated, done) {
  try {
    const e = entryFor(def, cellPx, dpr, rotated), c = e.c || e.make();
    e.c = null;
    c.toBlob((b) => done(b ? URL.createObjectURL(b) : ''));
  } catch (e) { done(''); }
}

// =============================================================================================
// Shared detail helpers
export function screw(R, x, y, r, col) {
  R.part(P().circ(x, y, r), col || C.steel, { d: r * 0.6, hw: 0.8, line: true });
  if (R.lod > 60) R.line(P().m(x - r * 0.6, y + r * 0.35).l(x + r * 0.6, y - r * 0.35), OUTLINE, 0.7, { a: 0.7 });
}
/** Dashed stitch line inside a part. */
export function stitch(R, sh, clip, a) {
  if (R.lod < 46) return;
  R.line(sh, 'rgba(240,232,210,1)', 0.7, { a: a || 0.28, dash: [R.u * 2.2, R.u * 1.8], clip });
}
/** Horizontal MOLLE-style webbing row with bar tacks. */
export function webbing(R, x0, x1, y, h, col, clip) {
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
export function zipper(R, sh, tabX, tabY, col) {
  R.line(sh, OUTLINE, 1.6, { a: 0.55 });
  if (R.lod > 50) R.line(sh, 'rgba(210,200,170,1)', 0.7, { a: 0.35, dash: [R.u * 1.2, R.u * 1.2] });
  if (tabX != null) R.part(P().rr(tabX - 2.2, tabY - 1, 4.4, 9, 1.6), col || C.steelD, { d: 1.5, hw: 0.8 });
}
/** Glossy specular streak (flat, additive-ish white). */
export function glint(R, sh, a, clip) { R.fill(sh, '#ffffff', { a: a == null ? 0.5 : a, clip }); }

// =============================================================================================
// Drawing helpers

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
export function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function stippleTex(ctx, R, p, sh) {
  const step = Math.max(R.u * 2.4, 2.2);
  ctx.fillStyle = p.lo; ctx.globalAlpha = 0.7;
  let i = 0;
  for (let y = sh.y0 + step * 0.4; y < sh.y1; y += step) for (let x = sh.x0 + step * 0.4; x < sh.x1; x += step) {
    i++;
    ctx.fillRect(x + (hash(i) - 0.5) * step * 0.6, y + (hash(i + 77) - 0.5) * step * 0.6, step * 0.36, step * 0.36);
  }
}
export function ribsTex(ctx, R, p, sh) {
  const step = Math.max(R.u * 3.2, 4.5);
  ctx.lineWidth = R.u * 0.9;
  for (let y = sh.y0 + step; y < sh.y1 - step * 0.5; y += step) {
    ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(sh.x0, y); ctx.lineTo(sh.x1, y); ctx.stroke();
    ctx.strokeStyle = p.hi; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(sh.x0, y + R.u); ctx.lineTo(sh.x1, y + R.u); ctx.stroke();
  }
}
export function grooveTex(ctx, R, p, sh) { // vertical grooves (pump, grips)
  const step = Math.max(R.u * 3.4, 6);
  ctx.lineWidth = R.u * 1.1;
  for (let x = sh.x0 + step * 0.8; x < sh.x1 - step * 0.4; x += step) {
    ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(x, sh.y0); ctx.lineTo(x, sh.y1); ctx.stroke();
    ctx.strokeStyle = p.hi; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x - R.u, sh.y0); ctx.lineTo(x - R.u, sh.y1); ctx.stroke();
  }
}
/** Accessory rail with teeth along the top edge. */
export function rail(R, x0, x1, y, h, col) {
  const pts = [x0, y + h, x0, y + 1.8];
  if (R.lod >= 34) {
    for (let x = x0 + 1.6; x + 3.2 < x1 - 1; x += 5.4) pts.push(x, y + 1.8, x, y, x + 3.2, y, x + 3.2, y + 1.8);
  } else pts.push(x0 + 1, y, x1 - 1, y);
  pts.push(x1, y + 1.8, x1, y + h);
  return R.part(P().poly(pts), col || C.gunD, { d: h * 0.45, hw: 0.8 });
}
export function slots(R, x0, x1, y, h, step, w) {
  const sh = P();
  for (let x = x0; x + w <= x1; x += step) sh.rr(x, y, w, h, Math.min(w, h) / 2);
  R.part(sh, '#141a1a', { d: 0, hw: 0.8, hl: 0.5, inset: true, line: false, out: false, grad: false });
}
export function guard(R, x0, y0, x1, y1, col, t) { // trigger guard loop with opening
  t = t || 3;
  const g = P().rp([x0, y0, x1, y0, x1, y1 - 6, x1 - 6, y1, x0, y1], [1, 1, 5, 6, 1]);
  g.rp([x0 + t, y0 + t * 0.6, x1 - t, y0 + t * 0.6, x1 - t, y1 - 6 - t * 0.3, x1 - 6 - t * 0.3, y1 - t, x0 + t, y1 - t], [1, 1, 3, 4, 1], true);
  R.part(g, col, { d: 1.6, hw: 0.8 });
}

// ----- medical --------------------------------------------------------------------------------
// The first-aid mark is teal, like the one on the medical lockers in a raid. A red cross on white is a protected emblem.
export function crossPts(cx, cy, L, T) {
  const a = L / 2, b = T / 2;
  return [cx - b, cy - a, cx + b, cy - a, cx + b, cy - b, cx + a, cy - b, cx + a, cy + b, cx + b, cy + b, cx + b, cy + a, cx - b, cy + a, cx - b, cy + b, cx - a, cy + b, cx - a, cy - b, cx - b, cy - b];
}
export function weaveTex(ctx, R, p, sh) {
  if (R.lod < 44) return;
  const st = Math.max(R.u * 2.6, 3);
  ctx.strokeStyle = p.lo; ctx.globalAlpha = 0.28; ctx.lineWidth = R.u * 0.6;
  ctx.beginPath();
  for (let x = sh.x0 - (sh.y1 - sh.y0); x < sh.x1; x += st) { ctx.moveTo(x, sh.y1); ctx.lineTo(x + (sh.y1 - sh.y0), sh.y0); }
  for (let x = sh.x0; x < sh.x1 + (sh.y1 - sh.y0); x += st) { ctx.moveTo(x, sh.y1); ctx.lineTo(x - (sh.y1 - sh.y0), sh.y0); }
  ctx.stroke();
}
/** Region inside ellipse E(cx,cy,rx,ry) but outside the same ellipse moved down by dy (inner back wall). */
export function crescent(cx, cy, rx, ry, dy, sh = P()) {
  const t = Math.asin(clamp(dy / (2 * ry), 0, 1));
  return sh.m(cx + rx * Math.cos(Math.PI - t), cy + ry * Math.sin(Math.PI - t))
    .e(cx, cy, rx, ry, Math.PI - t, TAU + t).e(cx, cy + dy, rx, ry, -t, t - Math.PI, true).z();
}
/** Four-pointed star: sparkle on glass and metal, compass rose. */
export function star(cx, cy, r, t) {
  return P().poly([cx, cy - r, cx + t, cy - t, cx + r, cy, cx + t, cy + t, cx, cy + r, cx - t, cy + t, cx - r, cy, cx - t, cy - t]);
}
// ----- junk -----------------------------------------------------------------------------------
export function bolt(R, x, y, ang, len, hr, col) {
  const T = () => P(ang, x, y);
  R.part(T().rr(x + 1, y - hr * 0.48, len, hr * 0.96, 1.2), col, { d: hr * 0.35, hw: 0.9, tex: (ctx, R2, p, sh) => {} });
  if (R.lod > 28) {
    const th = T();
    for (let t = x + len * 0.3; t < x + len - 1; t += 3.2) th.m(t, y - hr * 0.48).l(t + 1.8, y + hr * 0.48);
    R.line(th, OUTLINE, 0.8, { a: 0.5 });
  }
  R.part(T().rr(x - 11, y - hr, 13, hr * 2, 2), shade(col, 0.05), { d: 3, hw: 1 });
  R.line(T().m(x - 7, y - hr + 0.5).l(x - 7, y + hr - 0.5).m(x - 2.5, y - hr + 0.5).l(x - 2.5, y + hr - 0.5), OUTLINE, 0.8, { a: 0.45 });
}
export function armsPoly(cx, cy, angs, L, t) {
  const pts = [], n = angs.length;
  for (let i = 0; i < n; i++) {
    const a = angs[i], b = angs[(i + 1) % n];
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const vx = Math.cos(b), vy = Math.sin(b), mx2 = -vy, my2 = vx;
    pts.push(cx + L * ux - t * nx, cy + L * uy - t * ny, cx + L * ux + t * nx, cy + L * uy + t * ny);
    const det = -ux * vy + vx * uy;
    const rx = -t * (mx2 + nx), ry = -t * (my2 + ny);
    const s = (rx * -vy - -vx * ry) / (det || 1e-6);
    pts.push(cx + t * nx + s * ux, cy + t * ny + s * uy);
  }
  return pts;
}

// ---------------------------------------------------------------------------------------------
// Emblems and words on labels, patches, coins, keys ... (def.mark)
/** Shape in a local box of -10 .. 10 units around (cx, cy), scaled to radius r. */
export const at = (cx, cy, r, rot = 0) => P(rot, 0, 0, r / 10, cx, cy);
const ngon = (s, n, r, a0 = -Math.PI / 2, x = 0, y = 0) => { const p = []; for (let i = 0; i < n; i++) p.push(x + r * Math.cos(a0 + i * TAU / n), y + r * Math.sin(a0 + i * TAU / n)); return s.poly(p); };
const spikes = (s, n, r1, r2, a0 = -Math.PI / 2) => { const p = []; for (let i = 0; i < 2 * n; i++) { const r = i % 2 ? r2 : r1, a = a0 + i * Math.PI / n; p.push(r * Math.cos(a), r * Math.sin(a)); } return s.poly(p); };
/** name → function that adds the emblem to a shape made by at(). One flat fill each (holes by reversed winding). */
export const EMBLEMS = {
  fish: (s) => s.m(-9, 0).c(-5, -7, 3, -6, 5, -1).l(10, -6).l(10, 6).l(5, 1).c(3, 6, -5, 7, -9, 0).z().circ(-4.6, -1.4, 1.1, true),
  crab: (s) => s.ell(0, 2, 6, 4.4).ell(-8, -5, 2.6, 3.4).ell(8, -5, 2.6, 3.4).poly([-6.4, -2.4, -4.6, 0, -3, -1.6, -6, -4.4]).poly([6.4, -2.4, 4.6, 0, 3, -1.6, 6, -4.4]).rect(-9, 5, 4, 1.4).rect(5, 5, 4, 1.4).circ(-2, 0.6, 0.9, true).circ(2, 0.6, 0.9, true),
  bird: (s) => s.m(-10, -3).c(-6, -8, -2, -6, 0, -1).c(2, -6, 6, -8, 10, -3).c(6, -4, 3, -1, 0, 5).c(-3, -1, -6, -4, -10, -3).z(),
  crane: (s) => s.m(-9, 7).l(-3, 1).c(-4, -4, 0, -8, 3, -8).l(9, -6).l(4, -5).c(1, -4, 1, 0, 4, 2).c(6, 5, 1, 8, -3, 6).z(),
  cat: (s) => s.poly([-8, -9, -3, -5, 3, -5, 8, -9, 8, 2, 4, 8, -4, 8, -8, 2]).circ(-3.2, 0, 1.2, true).circ(3.2, 0, 1.2, true),
  paw: (s) => s.ell(0, 4, 5, 4).ell(-6.6, -1, 2, 2.6).ell(-2.4, -5.4, 2, 2.8).ell(2.4, -5.4, 2, 2.8).ell(6.6, -1, 2, 2.6),
  skull: (s) => s.m(-7, 1).c(-9, -10, 9, -10, 7, 1).l(4.4, 4).l(4.4, 8.6).l(-4.4, 8.6).l(-4.4, 4).z().circ(-3, -1, 1.9, true).circ(3, -1, 1.9, true).rect(-0.7, 5, 1.4, 3.6, true),
  leaf: (s) => s.m(-8, 8).c(-9, -4, 0, -9, 9, -8).c(10, 2, 3, 9, -5, 6).l(-7, 9).z(),
  flower: (s) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; s.circ(5 * Math.cos(a), 5 * Math.sin(a), 3.5); } return s.circ(0, 0, 1.7, true); },
  maple: (s) => s.poly([0, -10, 2.4, -5, 6, -7, 5.4, -2, 10, -1.6, 6, 2, 7, 5, 1, 4.6, 1, 10, -1, 10, -1, 4.6, -7, 5, -6, 2, -10, -1.6, -5.4, -2, -6, -7, -2.4, -5]),
  wave: (s) => s.m(-10, 3).c(-6, -5, -3, -5, 0, 0).c(3, 5, 6, 5, 10, -3).l(10, 1).c(6, 9, 3, 9, 0, 4).c(-3, -1, -6, -1, -10, 7).z(),
  drop: (s) => s.m(0, -10).c(4, -4, 7, 0, 7, 3.4).c(7, 12, -7, 12, -7, 3.4).c(-7, 0, -4, -4, 0, -10).z(),
  flame: (s) => s.m(1, -10).c(2, -5, 7, -3, 7, 3).c(7, 11, -7, 11, -7, 3).c(-7, 0, -5, -2, -4, -4).c(-3, -2, -2, -1, -1, -1).c(1, -4, 0, -7, 1, -10).z(),
  bolt: (s) => s.poly([3, -10, -7, 2, -1, 2, -3, 10, 7, -3, 1, -3]),
  snow: (s) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a), n = Math.sin(a); s.poly([-9 * c - 0.9 * n, -9 * n + 0.9 * c, 9 * c - 0.9 * n, 9 * n + 0.9 * c, 9 * c + 0.9 * n, 9 * n - 0.9 * c, -9 * c + 0.9 * n, -9 * n - 0.9 * c]); } return s; },
  sun: (s) => spikes(s, 9, 10, 6.4),
  moon: (s) => s.m(4, -9).c(-10, -9, -10, 9, 4, 9).c(-3, 5, -3, -5, 4, -9).z(),
  star: (s) => spikes(s, 5, 10, 4.2),
  star4: (s) => spikes(s, 4, 10, 3),
  eye: (s) => s.m(-10, 0).q(0, -9, 10, 0).q(0, 9, -10, 0).z().circ(0, 0, 3.6, true).circ(0, 0, 1.6),
  heart: (s) => s.m(0, 9).c(-12, 0, -9, -9, -4, -8).c(-1, -8, 0, -5, 0, -4).c(0, -5, 1, -8, 4, -8).c(9, -9, 12, 0, 0, 9).z(),
  crown: (s) => s.poly([-9, 7, -9, -5, -4.5, 0, 0, -8, 4.5, 0, 9, -5, 9, 7]),
  gear: (s) => { spikes(s, 10, 10, 7.4); return s.circ(0, 0, 3.2, true); },
  helm: (s) => { s.circ(0, 0, 7).circ(0, 0, 4.8, true).circ(0, 0, 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, c = Math.cos(a), n = Math.sin(a); s.poly([-10 * c - 0.7 * n, -10 * n + 0.7 * c, 10 * c - 0.7 * n, 10 * n + 0.7 * c, 10 * c + 0.7 * n, 10 * n - 0.7 * c, -10 * c + 0.7 * n, -10 * n - 0.7 * c]); } return s; },
  anchor: (s) => s.circ(0, -7.4, 2.6).circ(0, -7.4, 1.1, true).rect(-1, -5, 2, 13).rect(-5, -3.4, 10, 1.9).m(-9, 2).c(-8, 8, -3, 10, 0, 10).c(3, 10, 8, 8, 9, 2).l(6, 3.6).c(5, 6.6, 2, 7.6, 0, 7.6).c(-2, 7.6, -5, 6.6, -6, 3.6).z(),
  ship: (s) => s.poly([-10, 2, 10, 2, 6.5, 8, -7, 8]).rect(-5, -3, 8, 4).rect(-1, -8, 3, 4.4),
  tower: (s) => s.poly([-2.6, -5, 2.6, -5, 4.6, 10, -4.6, 10]).rect(-3.4, -9, 6.8, 3).poly([-4, -8.6, -10, -10.5, -10, -5.6]).poly([4, -8.6, 10, -10.5, 10, -5.6]),
  mount: (s) => s.poly([-10, 7, -3, -6, 0.5, 0, 3, -3, 10, 7]),
  key: (s) => s.circ(-5, 0, 4.6).circ(-5, 0, 2, true).rect(-1, -1.2, 11, 2.4).rect(5, 0.6, 2, 3.8).rect(8, 0.6, 2, 3),
  note: (s) => s.ell(-4, 6.4, 3.4, 2.6).rect(-1.8, -9, 1.8, 15.6).poly([-1.8, -9, 7, -6.6, 7, -2.8, -1.8, -5.2]),
  hex: (s) => { ngon(s, 6, 10); return s.poly([0, 6, -5.2, 3, -5.2, -3, 0, -6, 5.2, -3, 5.2, 3], true); },
  tri: (s) => s.poly([0, -9, 10, 8, -10, 8]),
  warn: (s) => s.poly([0, -10, 10.5, 8, -10.5, 8]).rect(-1.1, -4, 2.2, 6.6, true).rect(-1.1, 4, 2.2, 2.2, true),
  rad: (s) => { s.circ(0, 0, 2); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; s.m(3.4 * Math.cos(a - 0.5), 3.4 * Math.sin(a - 0.5)).e(0, 0, 9.6, 9.6, a - 0.5, a + 0.5).e(0, 0, 3.4, 3.4, a + 0.5, a - 0.5, true).z(); } return s; },
  cross: (s) => s.poly([-3, -9, 3, -9, 3, -3, 9, -3, 9, 3, 3, 3, 3, 9, -3, 9, -3, 3, -9, 3, -9, -3, -3, -3]),
  x: (s) => s.poly([-9, -6.5, -6.5, -9, 0, -2.5, 6.5, -9, 9, -6.5, 2.5, 0, 9, 6.5, 6.5, 9, 0, 2.5, -6.5, 9, -9, 6.5, -2.5, 0]),
  check: (s) => s.poly([-9.5, 0.5, -6.5, -2.6, -2.6, 1.6, 6.8, -8, 9.6, -5, -2.6, 7.6]),
  arrow: (s) => s.poly([0, -10, 9, 0, 3.6, 0, 3.6, 10, -3.6, 10, -3.6, 0, -9, 0]),
  ring: (s) => s.circ(0, 0, 9).circ(0, 0, 5.6, true),
  dot: (s) => s.circ(0, 0, 6.6),
  bars: (s) => s.rect(-9, -8, 2, 16).rect(-6, -8, 1, 16).rect(-4, -8, 3, 16).rect(0.4, -8, 1.2, 16).rect(3, -8, 2.2, 16).rect(6.4, -8, 0.9, 16).rect(8.2, -8, 1.2, 16),
  band: (s) => s.rect(-10, -5.4, 20, 3).rect(-10, 2.4, 20, 3),
  quarter: (s) => s.m(0, 0).l(0, -9).e(0, 0, 9, 9, -Math.PI / 2, 0).z().m(0, 0).l(0, 9).e(0, 0, 9, 9, Math.PI / 2, Math.PI).z(),
  shield: (s) => s.m(-8, -8).l(0, -10).l(8, -8).c(8.6, 2, 5, 7, 0, 10).c(-5, 7, -8.6, 2, -8, -8).z(),
};
/** The mark of an item: an emblem by name, or up to four characters, centred on (cx, cy) within radius r. */
export function mark(R, m, cx, cy, r, col, o = NOO) {
  if (!m) return;
  if (Object.prototype.hasOwnProperty.call(EMBLEMS, m)) R.fill(EMBLEMS[m](at(cx, cy, r, o.rot || 0)), col, { a: o.a, clip: o.clip });
  else word(R, m, cx, cy, r * (m.length > 2 ? 1.25 : 1.8), col, { w: r * 2.1, ...o });
}
/** Text on the thing itself (label, plate, dial): centred on (cx, cy), `size` units high, squeezed to o.w units; o: rot, a, clip, w. */
export function word(R, str, cx, cy, size, col, o = NOO) {
  if (!str || size * R.s < 3.2) return;   // too small to be more than dirt
  R.fn((ctx) => {
    if (o.clip) { ctx.beginPath(); o.clip.emit(ctx, 0, 0); ctx.clip('evenodd'); }
    ctx.translate(cx, cy);
    if (o.rot) ctx.rotate(o.rot);
    ctx.font = `800 ${size}px ${BADGE_FONT}`;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const tw = ctx.measureText(str).width || 1, k = o.w && tw > o.w ? o.w / tw : 1;
    ctx.scale(k, 1);
    ctx.fillStyle = col; ctx.globalAlpha = o.a != null ? o.a : 1;
    ctx.fillText(str, -tw / 2, size * 0.06);
  });
}
/** A printed label on a flat or gently curved front: ground, coloured band with the mark, a few lines of "text". */
export function label(R, x, y, w, h, o, opt = NOO) {
  const ink = opt.ink || C.ink, band = opt.band || o.tint2 || C.flare, bh = opt.bandH != null ? opt.bandH : 0.46;
  const sh = R.part(P().rr(x, y, w, h, opt.r != null ? opt.r : Math.min(w, h) * 0.08), opt.ground || C.paper, { d: Math.min(w, h) * 0.12, hw: 0.8, ao: 0.25, lw: 0.8, ...opt.part });
  if (bh > 0) R.fill(P().rect(x, y + h * (opt.bandY != null ? opt.bandY : 0.14), w, h * bh), band, { clip: sh });
  if (o.mark && opt.mark !== false) mark(R, o.mark, x + w / 2, y + h * ((opt.bandY != null ? opt.bandY : 0.14) + bh / 2), Math.min(w * 0.42, h * Math.max(bh, 0.3) * 0.44), opt.markCol || C.bone, { clip: sh });
  if (R.lod > 34 && opt.lines !== 0) {
    const t = P(), y0 = y + h * ((opt.bandY != null ? opt.bandY : 0.14) + bh) + h * 0.12, n = opt.lines || 2;
    for (let i = 0; i < n; i++) t.rect(x + w * 0.14, y0 + i * h * 0.13, w * (i % 2 ? 0.5 : 0.7), Math.max(h * 0.05, R.u * 0.8));
    R.fill(t, ink, { a: 0.55, clip: sh });
  }
  return sh;
}
