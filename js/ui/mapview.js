// The window onto the chart of a raid (hud.js, 地図): how large the chart is drawn and which part of it is in sight.
// The whole of it at first; from there + and −, two fingers, the wheel, L2 and R2 (Q and E) make it larger, a drag or the right stick moves it.
// Lengths are px of the page (scale.js), places on the chart are tiles.
//   size(bw, bh, w, h)   the window and the chart; keeps what is in the middle there, or starts with the whole chart
//   zoom(f, x, y)        f times as large, with the point x, y of the window staying where it is (the middle, when none is given)
//   step(by, tx, ty)     one step nearer (1) or further off (-1), around the tile tx, ty (where the player is) until it has been moved by hand
//   pan(dx, dy)          moves the chart
//   goTo(tx, ty)         that tile to the middle, as far as the edges allow
//   s, ox, oy            px a tile, and where the chart's upper left corner lies in the window
//   whole, most          is all of it in sight; is it as large as it gets
import { clamp } from '../core/util.js';

const NEAR = 12;                 // px a tile, as near as it gets …
const LEAST = 1.8;               // … and on a chart that is large already, at least so many times the whole
const STEP = 1.7;                // one press of a button
const SAME = 1.02;               // that near to the whole it is the whole

export class MapView {
  constructor() { this.s = this.fit = 0; this.ox = this.oy = 0; this.bw = this.bh = this.w = this.h = 0; this.cx = this.cy = 0; this.follow = true; }

  get whole() { return this.s <= this.fit * SAME; }
  get max() { return Math.max(NEAR, this.fit * LEAST); }
  get most() { return this.s >= this.max / SAME; }

  /** Another chart, or a new raid: all of it. */
  reset() { this.s = this.fit = 0; this.follow = true; }

  size(bw, bh, w, h) {
    const same = this.s > 0 && this.w === w && this.h === h, whole = !same || this.whole;
    this.bw = bw; this.bh = bh; this.w = w; this.h = h;
    this.fit = Math.min(bw / w, bh / h);
    if (whole) { this.s = this.fit; this.cx = w / 2; this.cy = h / 2; this.follow = true; } else this.s = clamp(this.s, this.fit, this.max);
    this.lie();
  }

  /** The chart's corner from what is in the middle; never further than to its edges, and in the middle where there is room beside it. */
  lie() {
    const { s, bw, bh, w, h } = this;
    const at = (c, b, n) => (n * s <= b ? (b - n * s) / 2 : clamp(b / 2 - c * s, b - n * s, 0));
    this.ox = Math.round(at(this.cx, bw, w)); this.oy = Math.round(at(this.cy, bh, h));
    this.cx = (bw / 2 - this.ox) / s; this.cy = (bh / 2 - this.oy) / s;
  }

  zoom(f, x = this.bw / 2, y = this.bh / 2) {
    let s = clamp(this.s * f, this.fit, this.max);
    if (s <= this.fit * SAME) s = this.fit;
    if (s === this.s) return false;
    const tx = (x - this.ox) / this.s, ty = (y - this.oy) / this.s;
    this.s = s; this.follow = s === this.fit;
    this.cx = tx + (this.bw / 2 - x) / s; this.cy = ty + (this.bh / 2 - y) / s;
    this.lie();
    return true;
  }

  goTo(tx, ty) { this.follow = true; this.cx = tx; this.cy = ty; this.lie(); }

  step(by, tx, ty) {
    const { follow } = this;
    if (!this.zoom(by > 0 ? STEP : 1 / STEP)) return false;
    if (follow) this.goTo(tx, ty);
    return true;
  }

  /** @returns {boolean} whether it has moved */
  pan(dx, dy) {
    const { ox, oy } = this;
    this.cx -= dx / this.s; this.cy -= dy / this.s;
    this.lie();
    if (this.ox === ox && this.oy === oy) return false;
    this.follow = false;
    return true;
  }
}

/**
 * Fingers, the pen and the mouse on the window. `at(e)` says where in it an event is, in px of the page.
 * on.zoom(f, x, y), on.pan(dx, dy), on.tap(): a short press without a move.
 */
export function mapGestures(el, at, on) {
  const down = new Map();
  let moved = false, many = false;
  const mid = () => { const [a, b = a] = [...down.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (e.pointerType === 'mouse' && e.button) return;
    if (!down.size) moved = many = false;
    if (down.size === 2) return;
    down.set(e.pointerId, { ...at(e), x0: at(e).x, y0: at(e).y });
    if (down.size === 2) many = moved = true;
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* it is gone again */ }
  });
  el.addEventListener('pointermove', (e) => {
    const p = down.get(e.pointerId);
    if (!p) return;
    const q = at(e), was = mid();
    if (!moved) {
      if (Math.hypot(q.x - p.x0, q.y - p.y0) < 8) return;           // a finger is never quite still
      moved = true;
    }
    p.x = q.x; p.y = q.y;
    const now = mid();
    if (many && down.size === 2 && was.d > 12 && now.d > 12) on.zoom(now.d / was.d, now.x, now.y);
    on.pan(now.x - was.x, now.y - was.y);
  });
  const up = (e) => {
    e.stopPropagation();
    if (!down.delete(e.pointerId)) return;
    if (!down.size && !moved && e.type === 'pointerup') on.tap(e);
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    const by = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 300 : 1), q = at(e);
    if (by) on.zoom(Math.exp(-clamp(by, -240, 240) * (e.ctrlKey ? 0.012 : 0.0025)), q.x, q.y);   // with ctrlKey it is two fingers on a track pad
  }, { passive: false });
}
