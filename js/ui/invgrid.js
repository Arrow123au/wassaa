// The pieces the inventory is built of: elements and buttons, item pictures (drawn a few per frame), cells with items, and
// grids and lists that only build the rows in sight. invui.js puts them together; modui.js and bodyui.js use the same ones.
import { SEARCH } from '../config.js';
import { UI, rectOf } from '../core/scale.js';
import { def, itemSize, magOf, wear } from '../game/itemutil.js';
import { gunDef, partsOf } from '../game/gun.js';
import { usedCells } from '../game/inventory.js';
import { gradeBadge } from './itemfacts.js';
import { rarOf } from './invlist.js';
import { fmt as fmtN } from '../core/util.js';

// ------------------------------------------------------------------ elements
export function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
export function button(cls, label, act) {
  const b = h('button', cls, label);
  b.type = 'button';
  if (act) b.dataset.a = act;
  return b;
}
const PATHS = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  rot: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.6 3.8v4.6H15"/>',
  sort: '<path d="M4 6.5h16M4 12h11M4 17.5h6"/>',
  stow: '<path d="M4 13.5v6h16v-6"/><path d="M12 4v10M7.8 10 12 14.2 16.2 10"/>',
  shield: '<path d="M12 3.2l7 2.8v5.3c0 4.4-2.9 7.7-7 9.5-4.1-1.8-7-5.1-7-9.5V6z"/>',
  drop: '<path d="M12 3.2c-2.9 4.1-5.6 7.3-5.6 10.6a5.6 5.6 0 0 0 11.2 0c0-3.3-2.7-6.5-5.6-10.6z"/>',
  arrow: '<path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  lock: '<rect x="5.5" y="11" width="13" height="9" rx="1.6"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
  wide: '<path d="M4 12h16M7.5 8 3.8 12l3.7 4M16.5 8l3.7 4-3.7 4"/>',
  narrow: '<path d="M3 12h6.5M21 12h-6.5M6 8.4 9.7 12 6 15.6M18 8.4 14.3 12l3.7 3.6"/>',
  food: '<path d="M12.8 3 6.6 13h4.6L10 21l7-11h-4.8z"/>',
  sup: '<rect x="2.5" y="8" width="14" height="8" rx="2"/><path d="M6.5 8v8M16.5 12h5"/>',
  scope: '<circle cx="12" cy="12" r="7"/><path d="M12 2.5v6M12 15.5v6M2.5 12h6M15.5 12h6"/>',
  star: '<path d="M12 3.6l2.5 5.4 5.9.7-4.4 4 1.2 5.8-5.2-2.9-5.2 2.9 1.2-5.8-4.4-4 5.9-.7z"/>',
  filter: '<path d="M4 5.5h16l-6.2 7.4V19l-3.6-2v-4.1z"/>',
  list: '<path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20"/><path d="M4 6.5h.8M4 12h.8M4 17.5h.8"/>',
  grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="1"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1"/>',
  coin: '<ellipse cx="12" cy="6.8" rx="7" ry="3"/><path d="M5 6.8v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/><path d="M5 11.8v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  check: '<path d="M5.5 12.5l4.3 4.3L18.5 8"/>',
  up: '<path d="M12 5l7 12H5z"/>', down: '<path d="M12 19 5 7h14z"/>',
  body: '<circle cx="12" cy="5" r="2.6"/><path d="M8 21v-6.5L6 13V9.5h12V13l-2 1.5V21M12 15.5V21"/>',
  book: '<path d="M12 6.6C10 5.3 7.4 4.9 4 5v12.6c3.4-.1 6 .3 8 1.6 2-1.3 4.6-1.7 8-1.6V5c-3.4-.1-6 .3-8 1.6zM12 6.6v12.6"/>',
  bone: '<path d="M8.2 15.8a2.2 2.2 0 1 1-3-2.6 2.2 2.2 0 0 1 2.9-2.9l5.3-5.3a2.2 2.2 0 1 1 3.9-1 2.2 2.2 0 1 1-1 3.9L11 13.2"/>',
};
/** A line drawing of 24×24 as a string (css: stroke = text colour). */
export const svg = (name) => '<svg class="ic ic-' + name + '" viewBox="0 0 24 24" aria-hidden="true">' + PATHS[name] + '</svg>';

export { fmtN };
export const fmtKg = (kg) => (kg > 0 && kg < 0.1 ? kg.toFixed(2) : (kg || 0).toFixed(1));
/** 1,234 · 12.3万 · 123万: money where there is no room. */
export const fmtShort = (n) => (n < 1e4 ? fmtN(n) : (n < 1e5 ? (Math.floor(n / 1e3) / 10).toFixed(1).replace(/\.0$/, '') : fmtN(Math.floor(n / 1e4))) + '万');

// ------------------------------------------------------------------ pictures
// The art module is loaded dynamically, so a broken one costs only the pictures. A picture that was not drawn yet waits for
// its turn: DRAW_MS per frame, so that a stash of 600 things opens at once and fills up while the player looks at it.
const DRAW_MS = 7, KEEP = 1500, OUT = 6, LATE_MS = 120;   // OUT: pictures being encoded at a time; KEEP: a few kB each
let movedT = -1e4;                                         // when a list was last scrolled: then the pictures step back
let iconURL = null, iconBlob = null, raf = 0;     // iconBlob: encoded in the background; null once a page refuses such pictures
const urls = new Map(), queue = [], waiting = [];
export const ready = () => !!iconURL;
import('../render/plates.js').then((m) => {
  if (!m || typeof m.iconURL !== 'function') return;
  iconURL = m.iconURL; iconBlob = m.iconBlob || null;
  for (const f of waiting) { try { f(); } catch (e) { /* the screen is gone */ } }
}).catch(() => { /* names instead of pictures */ });
/** f() runs once the pictures can be drawn (at once if they can already). */
export function whenReady(f) { if (iconURL) f(); else waiting.push(f); }

export const iconCellFor = (cell) => (cell <= 42 ? 40 : cell <= 50 ? 48 : 56);
/** Px of a picture for each px of the page: what the screen has, in a scaled page more of it. */
const dpr = () => { try { const v = (window.devicePixelRatio || 1) * UI.z; return v > 2.5 && UI.z > 1 ? 3 : v > 1.1 ? 2 : 1; } catch (e) { return 1; } };
const keyOf = (d, rot, px) => (d.id || '?') + ':' + (rot ? 1 : 0) + ':' + px + ':' + dpr();
/** The picture of an item as a data URL ('' without the art module). Drawn now, whatever it takes: for single pictures. */
export function iconSrc(d, rot, px) {
  if (!iconURL) return '';
  const k = keyOf(d, rot, px);
  let u = urls.get(k);
  if (u === undefined) {
    try { u = iconURL(d, px, dpr(), !!rot) || ''; } catch (e) { u = ''; }
    keep(k, u);
  }
  return u;
}
function keep(k, u) {
  urls.set(k, u);
  if (urls.size <= KEEP) return;
  const [old, v] = urls.entries().next().value;
  urls.delete(old);
  if (v.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(v), 4000);   // it may be loading right now
}
/**
 * Draw a picture whose turn has come; the encoding does not hold up the frame. The browser does it when it is idle, which a
 * running raid never is: a picture that is LATE_MS late is encoded on the spot, and so is the rest of the queue.
 */
const out = new Set();
let busy = false;
function draw(q) {
  if (!iconBlob || busy || urls.has(q.k)) { put(q, iconSrc(q.d, q.rot, q.px)); return; }
  q.t = performance.now(); out.add(q);
  iconBlob(q.d, q.px, dpr(), !!q.rot, (u) => {
    out.delete(q);
    if (!u || urls.has(q.k)) { if (u) URL.revokeObjectURL(u); if (q.img._want !== q.k) return; u = iconSrc(q.d, q.rot, q.px); } else keep(q.k, u);
    if (q.img._want === q.k) put(q, u);
  });
}
/** Show a finished picture. Where a page does not allow object URLs, this one and all others become data URLs. */
function put(q, u) {
  q.img.onerror = !u.startsWith('blob:') ? null : () => {
    q.img.onerror = null; iconBlob = null;
    for (const [k, v] of urls) if (v.startsWith('blob:')) urls.delete(k);
    show(q.img, iconSrc(q.d, q.rot, q.px));
  };
  show(q.img, u);
}
/** Draw a picture nobody looks at yet, in the browser's idle time. Returns false when there is nothing left to do for it. */
export function drawAhead(d, rot, px) {
  const k = keyOf(d, rot, px);
  if (!iconURL || queue.length || out.size || ahead.has(k) || urls.has(k)) return false;
  if (!iconBlob) { iconSrc(d, rot, px); return true; }
  ahead.add(k);
  iconBlob(d, px, dpr(), !!rot, (u) => { ahead.delete(k); if (u && !urls.has(k)) keep(k, u); else if (u) URL.revokeObjectURL(u); });
  return true;
}
const ahead = new Set();
function drawSome() {
  raf = 0;
  const t = performance.now();
  const moving = t - movedT < 160;
  if (!moving) for (const q of out) if (t - q.t > LATE_MS && t - movedT > 400) { busy = true; out.delete(q); queue.unshift(q); }
  while (queue.length && (busy || out.size < OUT) && performance.now() - t < (moving ? 3 : DRAW_MS)) {
    const q = queue.shift();
    if (q.img._want !== q.k) continue;             // the element shows something else by now
    draw(q);
  }
  if (!queue.length && !out.size) busy = false;
  if (queue.length || out.size) raf = requestAnimationFrame(drawSome);
}
function show(img, src) {
  img._want = null;
  if (src) { img.src = src; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
}
/** Show an item's picture in an <img>: at once if it was drawn before, else when its turn comes (`soon`: before all others). */
export function setIcon(img, d, rot, px, soon = false) {
  const k = keyOf(d, rot, px), u = iconURL ? urls.get(k) : '';
  if (u !== undefined) { put({ img, d, rot, px }, u); return; }
  img._want = k; img.hidden = true;
  queue[soon ? 'unshift' : 'push']({ img, k, d, rot, px });
  if (!raf) raf = requestAnimationFrame(drawSome);
}

// ------------------------------------------------------------------ signatures (did anything change?)
const ids = new WeakMap();
let nextId = 1;
/** Small stable number per object (allocates only the first time an object is seen). */
export function idOf(o) { let i = ids.get(o); if (!i) { i = nextId++; ids.set(o, i); } return i; }
/** Everything about an item that its cell shows: count, rounds, uses, condition, parts. Allocation free. */
export function itemSig(it) {
  let s = idOf(it) * 13 + (it.n || 1) * 3 + (it.r ? 1 : 0);
  if (it.ld) s = (s * 31 + (it.ld.n | 0)) | 0;
  if (it.q != null) s = (s * 31 + (it.q | 0)) | 0;
  if (it.d != null) s = (s * 31 + Math.ceil(it.d)) | 0;
  if (it.m != null) s = (s * 31 + Math.ceil(it.m)) | 0;
  if (it.ld && it.ld.a) s = (s * 31 + it.ld.a.length * 7 + it.ld.a.charCodeAt(it.ld.a.length - 1)) | 0;   // another round makes it another gun
  if (it.p) for (const k in it.p) { const v = it.p[k]; for (let i = 0; i < v.length; i++) s = (s * 31 + v.charCodeAt(i)) | 0; }
  return s;
}
/** Hash of a grid's contents (identity, position and itemSig of every item). Allocation free. */
export function gridSig(g, vis) {
  const items = g.items;
  let s = items.length * 7919 + (vis === Infinity ? 0 : vis * 131) + g.w * 3 + g.h * 5;
  for (let i = 0; i < items.length; i++) {
    const e = items[i];
    if (e && e.it) s = (s * 31 + itemSig(e.it) + e.x * 17 + e.y * 257) | 0;
  }
  return s;
}

// ------------------------------------------------------------------ item elements
export function itemEl() {
  const el = h('div', 'ii');
  el.tabIndex = -1; el.setAttribute('role', 'button');   // reached with the arrow keys (invkeys.js)
  const img = h('img', 'ii-i');
  img.alt = '';
  img.draggable = false;
  const lab = h('span', 'ii-s');
  const b = h('span', 'ii-b');
  el.append(img, lab, b);
  el._img = img; el._lab = lab; el._b = b;
  el._w0 = el._mk = el._fl = null;                 // condition bar, marks of a gun, flags: made when they are needed
  el._ik = el._lt = el._bt = el._cls = el._al = el._wk = el._mt = el._ft = null;
  el._x = el._y = el._w = el._h = -1;
  el._it = null; el._view = null; el._slot = null;
  return el;
}

/** The name in a grid cell. Ammo leaves out its caliber: the drawing shows it, and a small cell would cut 762AP to 762. Below 34 px not even FMJ fits. */
export function cellLabel(d, hasIcon, wCells, cell) {
  if (hasIcon && wCells < 2 && (d.type !== 'ammo' || cell < 34)) return '';
  const name = (hasIcon && wCells < 2 && d.cell) || d.short || d.name || '?';
  return hasIcon && d.type === 'ammo' ? name.replace(/^[\d.]+(?![\d.号])/, '') || name : name;
}
/** The number in the corner: pieces of a stack, rounds in a gun, uses that are left, points of armour. */
export function cellBadge(it, d = def(it)) {
  if (d.stack) return (it.n || 1) > 1 ? String(it.n) : '';
  if (d.type === 'weapon') return ((it.ld && it.ld.n) || 0) + '/' + magOf(it);
  if (d.uses > 1) return String(it.q ?? d.uses);
  const [now, , max] = wear(it);
  return max ? String(Math.ceil(now)) : '';
}
/** Name and number of a flat item in a small cell lie over each other when they are too wide for one line. A gun keeps its name, anything else its number. */
export function oneOf(d, lab, badge, rows, wide) {
  if (!lab || !badge || rows > 1) return [lab, badge];
  let w = badge.length * 6.5 + 12;
  for (const c of lab) w += c.charCodeAt(0) > 255 ? 11 : 6.5;
  return w <= wide ? [lab, badge] : d.type === 'weapon' ? [lab, ''] : ['', badge];
}
/** What the thin bar says: [share now, share it can be mended to] or null (nothing that wears or is used up; a gun as new). */
export function cellBar(it, d = def(it)) {
  const [now, top, max] = wear(it);
  if (max) return d.type === 'weapon' && now >= max ? null : [now / max, top / max];
  return d.uses > 1 ? [(it.q ?? d.uses) / d.uses, 1] : null;
}
/** Marks of a gun as HTML: how strong it is (unless `grade` is false), silencer, scope with its power, number of other parts. */
export function gunMarks(it, d = def(it), grade = true) {
  if (d.type !== 'weapon') return '';
  const g = gunDef(it), zoom = g.zoom > 1.2 ? g.zoom : 0;
  const more = partsOf(it).filter(([, p]) => !p.sup && !(p.zoom > 1.2)).length;
  return (grade ? gradeBadge(it) : '') + (g.sup ? svg('sup') : '') + (zoom ? svg('scope') + '<b>' + zoom + '</b>' : '') + (more ? '<b>+' + more + '</b>' : '');
}

/** Write a text or HTML into an optional child of an item element, which is made the first time. */
function extra(el, key, cls, cache, v) {
  if (el[cache] === v) return;
  el[cache] = v;
  if (!el[key]) { if (!v) return; el[key] = h('span', cls); el.appendChild(el[key]); }
  el[key].innerHTML = v; el[key].hidden = !v;
}
/**
 * Write an item's look into a (reused) element; only touches what changed.
 * o: { slot (it is worn: the slot has a name of its own), cls (more classes), flags (HTML of small signs at the lower left), plain (no marks and no bar) }
 */
export function paintItem(el, it, s, wCells, o = {}) {
  const d = def(it), rot = it.r ? 1 : 0, px = s.iconCell;
  const ik = keyOf(d, rot, px) + (iconURL ? 'i' : 't');
  if (el._ik !== ik) {
    el._ik = ik;
    setIcon(el._img, d, rot, px);
    el._hasIcon = !!iconURL;
  }
  let lab = o.lab === undefined ? cellLabel(d, el._hasIcon, wCells, s.cell) : o.lab, b = cellBadge(it, d);
  if (o.lab === undefined && !o.slot && s.cell < 34) [lab, b] = oneOf(d, lab, b, rot ? d.w : d.h, wCells * s.cell);
  if (el._lt !== lab) { el._lt = lab; el._lab.textContent = lab; }
  if (el._bt !== b) { el._bt = b; el._b.textContent = b; }
  const bar = cellBar(it, d), wk = bar ? Math.round(bar[0] * 100) + '/' + Math.round(bar[1] * 100) : '';
  if (el._wk !== wk) {
    el._wk = wk;
    if (bar) {
      if (!el._w0) { el._w0 = h('i', 'ii-w'); el.appendChild(el._w0); }
      el._w0.hidden = false;
      el._w0.className = 'ii-w' + (bar[0] < 0.15 ? ' bad' : bar[0] < 0.4 ? ' low' : '');
      el._w0.style.setProperty('--p', bar[0].toFixed(3));
      el._w0.style.setProperty('--m', bar[1].toFixed(3));
    } else if (el._w0) el._w0.hidden = true;
  }
  extra(el, '_mk', 'ii-m', '_mt', gunMarks(it, d));
  extra(el, '_fl', 'ii-f', '_ft', o.flags || '');
  const flat = d.type === 'weapon' && s.cell < 46 && (rot ? d.w : d.h) === 1;   // a pistol in a small cell: name and badge above each other, in a tiny one only the name
  const cls = 'ii r' + rarOf(d) + (flat ? (s.cell < 33 ? ' flat tiny' : ' flat') : '') + (el._hasIcon ? '' : ' noic') + (bar ? ' wb' : '') + (o.cls || '');
  if (el._cls !== cls) { el._cls = cls; el.className = cls; }
  const al = d.name + '|' + b;
  if (el._al !== al) {
    el._al = al;
    el.setAttribute('aria-label', d.name || '');
    el.setAttribute('aria-description', !b ? '' : d.stack ? b + '点' : d.type === 'weapon' ? '弾 ' + b.replace('/', '発、装弾数 ') : d.uses > 1 ? '残り' + b + '回' : '耐久 ' + b);
  }
}

export function posItem(el, x, y, w, hh, c) {
  const px = x * c + 1, py = y * c + 1, pw = w * c - 2, ph = hh * c - 2;
  if (el._x !== px || el._y !== py) { el._x = px; el._y = py; el.style.transform = 'translate(' + px + 'px,' + py + 'px)'; }
  if (el._w !== pw || el._h !== ph) { el._w = pw; el._h = ph; el.style.width = pw + 'px'; el.style.height = ph + 'px'; }
}

// ------------------------------------------------------------------ rows in sight
const AROUND = 4;   // rows built above and below what can be seen
/** First and last row to build of a tall element inside a scroller, or null (build everything). */
function band(sc, el, rowH, guess = 0) {
  if (!sc || !rowH) return null;
  if (guess) return [-AROUND, Math.ceil(guess / rowH) + AROUND];   // px in sight, unmeasured: a page just built has no layout yet
  const off = rectOf(el).top - rectOf(sc).top;
  const seen = sc.clientHeight || UI.h || 600;
  return [Math.floor(-off / rowH) - AROUND, Math.ceil((seen - off) / rowH) + AROUND];
}
/** Has the view been scrolled so far that rows are missing? */
function outside(b, sc, el, rowH, rows) {
  if (!b) return false;
  const n = band(sc, el, rowH), room = AROUND - 1;
  return (n[0] + room < b[0] && b[0] > 0) || (n[1] - room > b[1] && b[1] < rows);
}

// ------------------------------------------------------------------ grid view
export const SCALE_X = [];
for (let i = 0; i <= 50; i++) SCALE_X.push('scaleX(' + (i / 50) + ')');

export class GridView {
  /**
   * @param {object} s the session: cell, iconCell, visibleCount(grid), containerOf(grid), lookOf(it, view), held (element under the finger)
   * @param {string} key 'pockets'|'rig'|'bp'|'pouch'|'loot'|'stash'
   * @param {string} label
   */
  constructor(s, key, label) {
    this.s = s; this.key = key; this.grid = null;
    this.el = h('div', 'igw igw-' + key);
    this.head = h('div', 'igw-h');
    this.lab = h('span', 'igw-l', label);
    this.fill = h('span', 'igw-n');
    this.head.append(this.lab, this.fill);
    this.gridEl = h('div', 'ig');
    this.gridEl.tabIndex = 0; this.gridEl.setAttribute('role', 'group'); this.gridEl.setAttribute('aria-label', label || '中身');
    this.hl = h('div', 'ig-hl');
    this.gridEl.appendChild(this.hl);
    this.el.append(this.head, this.gridEl);
    this.map = new Map();     // item instance -> element
    this.spare = [];          // elements without an item
    this.pool = [];           // '?' placeholders for unrevealed container items
    this.gen = 0; this.cell = 0; this.gw = 0; this.gh = 0;
    this.vis = Infinity; this.sig = NaN;
    this.searchEl = null; this.need = 1; this.sweepQ = -1;
    this.scroller = null;     // set: only the rows in sight are built
    this.band = null;
    this.real = null;         // the grid of the profile this one is a picture of (a filtered stash)
    this._ft = null;
  }

  setGrid(g, real = null) {
    if (g && !Array.isArray(g.items)) g = null;
    this.real = g ? real : null;
    if (g !== this.grid) {
      this.grid = g;
      if (!real) this.clear();
      this.sig = NaN;
    }
    this.el.hidden = !g;
  }
  clear() { for (const el of this.map.values()) this.drop(el); this.map.clear(); }
  /** An element whose item is gone: kept hidden for the next one, unless there are many. */
  drop(el) {
    el._it = null;
    if (this.spare.length < 40) { el.hidden = true; this.spare.push(el); } else el.remove();
  }

  setLabel(t, full = t) { if (this.lab.textContent !== t || this.full !== full) { this.lab.textContent = t; this.full = full; this.gridEl.setAttribute('aria-label', full); } }

  render() {
    const g = this.grid;
    if (!g || !Array.isArray(g.items)) { this.el.hidden = true; return; }
    this.el.hidden = false;
    const s = this.s, c = s.cell;
    if (c !== this.cell || g.w !== this.gw || g.h !== this.gh) {
      this.cell = c; this.gw = g.w; this.gh = g.h;
      const st = this.gridEl.style;
      st.width = (g.w * c) + 'px';
      st.height = (g.h * c) + 'px';
      st.backgroundSize = c + 'px ' + c + 'px';
    }
    const vis = s.visibleCount(g);
    this.vis = vis;
    const b = this.band = band(this.scroller, this.gridEl, c, this.guess);
    const gen = ++this.gen;
    let hid = 0;
    this.searchEl = null;
    const items = g.items, fresh = [];
    for (let i = 0; i < items.length; i++) {
      const e = items[i];
      const it = e && e.it;
      if (!it) continue;
      const sz = itemSize(it);
      if (i >= vis) {
        let q = this.pool[hid];
        if (!q) { q = h('div', 'iq'); q.appendChild(h('span', 'iq-q', '?')); q._sw = h('i', 'iq-sw'); q.appendChild(q._sw); q._x = q._y = q._w = q._h = -1; this.pool.push(q); this.gridEl.appendChild(q); }
        q.hidden = false;
        posItem(q, e.x, e.y, sz[0], sz[1], c);
        const cur = i === vis;
        q.classList.toggle('cur', cur);
        if (cur) {
          this.searchEl = q;
          const cont = s.containerOf(g);
          const first = cont && cont.seen ? cont.seen.size === 0 : vis === 0;
          this.need = ((first ? SEARCH.open : 0) + SEARCH.base + SEARCH.perCell * sz[0] * sz[1]) / s.searchSpeed();
          this.sweepQ = -1;
        } else q._sw.style.transform = SCALE_X[0];
        hid++;
        continue;
      }
      let el = this.map.get(it);
      if (b && (e.y + sz[1] <= b[0] || e.y >= b[1]) && (!el || el !== s.held)) continue;   // out of sight
      if (!el) { fresh.push(e); continue; }
      el._gen = gen;
      this.paint(el, e, sz, c);
    }
    for (const [it, el] of this.map) if (el._gen !== gen) { this.map.delete(it); this.drop(el); }
    for (const e of fresh) {     // after the others are gone, so that their elements can be used again
      let el = this.spare.pop();
      if (el) el.hidden = false; else { el = itemEl(); this.gridEl.appendChild(el); }
      el._it = e.it; el._view = this; el._gen = gen;
      this.map.set(e.it, el);
      this.paint(el, e, itemSize(e.it), c);
    }
    for (let k = hid; k < this.pool.length; k++) if (!this.pool[k].hidden) this.pool[k].hidden = true;
    if (!this.head.hidden) {
      const ft = this.key === 'stash' ? s.stashLine(g) : usedCells(g) + '/' + (g.w * g.h);
      if (this._ft !== ft) { this._ft = ft; this.fill.textContent = ft; }
    }
    this.sig = gridSig(g, vis);
  }
  paint(el, e, sz, c) {
    paintItem(el, e.it, this.s, sz[0], this.s.lookOf(e.it, this));
    posItem(el, e.x, e.y, sz[0], sz[1], c);
  }
  /** The nearest known thing above or below the rows that are drawn; none: only empty places are left there. */
  beyond(d) {
    const b = this.band, up = d === 'up';
    return b && this.grid ? this.grid.items.filter((e, i) => i < this.vis && e?.it && !this.map.has(e.it) && (up ? e.y < b[0] : e.y >= b[1])).sort((p, q) => (up ? q.y - p.y : p.y - q.y) || p.x - q.x)[0] : undefined;
  }
  moreRows(d) { return !!this.beyond(d); }
  /** After scrolling: build the rows that came into sight. */
  scrolled() { movedT = performance.now(); this.check(); }
  /** Build rows that are in sight and missing. */
  check() { if (this.grid && !this.el.hidden && outside(this.band, this.scroller, this.gridEl, this.cell, this.gh)) this.render(); }

  /** Force every item element to repaint (icons arrived, cell size changed). */
  invalidate() { for (const el of [...this.map.values(), ...this.spare]) { el._ik = null; el._lt = null; el._x = -1; el._w = -1; } this.cell = 0; this.sig = NaN; }

  showHl(x, y, w, hh, ok) {
    const c = this.cell, st = this.hl.style;
    st.transform = 'translate(' + (x * c) + 'px,' + (y * c) + 'px)';
    st.width = (w * c) + 'px';
    st.height = (hh * c) + 'px';
    this.hl.className = 'ig-hl ' + (ok ? 'ok' : 'bad');
  }
  hideHl() { if (this.hl.className !== 'ig-hl') this.hl.className = 'ig-hl'; }
}

// ------------------------------------------------------------------ list view: one line per kind
export const ROW_H = 50;
export class ListView {
  /** paint(el, row): fills a row element (made by make()); both are the caller's. */
  constructor(cls, make, paint) {
    this.el = h('div', 'ilist ' + cls);
    this.make = make; this.paint = paint;
    this.rows = []; this.els = []; this.scroller = null; this.band = null; this.rowH = ROW_H;
  }
  setRows(rows) { this.rows = rows; this.el.style.height = rows.length * this.rowH + 'px'; this.render(); }
  render() {
    const b = this.band = band(this.scroller, this.el, this.rowH, this.guess) || [0, this.rows.length];
    const from = Math.max(0, b[0]), to = Math.min(this.rows.length, b[1]), n = Math.max(0, to - from);
    while (this.els.length < n) { const el = this.make(); el._at = -1; this.els.push(el); this.el.appendChild(el); }
    const free = [];
    const have = new Set();
    for (const el of this.els) { if (el._at >= from && el._at < to && !el.hidden && el._row === this.rows[el._at]) have.add(el._at); else free.push(el); }
    for (let i = from; i < to; i++) {
      if (have.has(i)) continue;
      const el = free.pop();
      el.hidden = false; el._at = i; el._row = this.rows[i];
      el.style.transform = 'translateY(' + i * this.rowH + 'px)';
      this.paint(el, this.rows[i]);
    }
    for (const el of free) { el.hidden = true; el._at = -1; el._row = null; }
  }
  scrolled() { movedT = performance.now(); this.check(); }
  /** Build rows that are in sight and missing. */
  check() { if (this.el.isConnected && outside(this.band, this.scroller, this.el, this.rowH, this.rows.length)) this.render(); }
}
