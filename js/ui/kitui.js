// Shared pieces of the hub screens: line icons, pictures of items (painted a few per frame), re-rendering that keeps scroll
// and focus, long lists of which only the rows in view exist, and what a screen remembers on this device. The screens
// themselves are deployui, shopui, careui, jobsui, dexui, recordsui, settingsui and resultui; hubparts.js lists the tabs.
// Every value from items/profile goes into HTML through esc().
import { esc } from '../core/util.js';
import { rectOf } from '../core/scale.js';
import { def, itemSize, itemBadge } from '../game/itemutil.js';
import { nm, noTwin } from './dialog.js';

// plates.js is loaded dynamically so a missing or broken art module can never stop the game from booting.
let Icons = null;
const iconsReady = import('../render/plates.js').then((m) => { Icons = m; return true; }, (e) => { console.warn('[screens] plates.js unavailable', e); return false; });

// ------------------------------------------------------------------ small helpers
export const pick = (a) => (a && a.length ? a[Math.floor(Math.random() * a.length)] : '');
export function isTouch() { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }
export function isIOS() {
  try { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; }
}
/** Item name that wraps only where kanji or hiragana meet a katakana word (大容量|バッテリー). */
export const itemName = (d) => nm(d.name);
export const reducedMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
/** scrollIntoView that jumps instead of gliding when the player asked for less motion. */
export function reveal(el, block = 'nearest') {
  try { el.scrollIntoView({ block, behavior: reducedMotion() ? 'instant' : 'smooth' }); } catch (e) { /* old engines */ }
}
/** What goes on below the edge of a scrolled box fades out there (.more, css/game.css): a clean edge looks like the end. Call it again when something else stands in the box. */
export function fadeOut(box) {
  if (!box) return;
  const look = () => { box.classList.toggle('more', box.scrollHeight - box.clientHeight - box.scrollTop > 6); };
  if (!box._fades) { box._fades = true; box.addEventListener('scroll', look, { passive: true }); if (window.ResizeObserver) new ResizeObserver(look).observe(box); }
  look();
}
/** Run fn and swallow errors (UI must never take the game down). */
export function safe(fn, fallback) { try { return fn(); } catch (e) { console.error('[screens]', e); return fallback; } }

/** A word kept on this device only (best effort): which hint was read, which sub-tab was open. Never part of the save. */
export const memo = {
  get(k) { try { return localStorage.getItem('fogline.' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('fogline.' + k, v); } catch (e) { /* storage blocked */ } },
};

// ------------------------------------------------------------------ SVG icons (original, 24×24 line art)
const ICON_PATHS = {
  deploy: '<circle cx="12" cy="12" r="7.2"/><path d="M12 2.5v4.2M12 17.3v4.2M2.5 12h4.2M17.3 12h4.2"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
  stash: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.6"/><path d="M3.5 12h17M12 4.5v15"/>',
  trade: '<path d="M4 8.5h15.5L16 5M20 15.5H4.5L8 19"/>',
  tasks: '<rect x="5" y="4.2" width="14" height="16.8" rx="2"/><path d="M9 4.2V2.8h6v1.4M8.6 12.6l2.4 2.4 4.4-4.8"/>',
  records: '<path d="M5.5 20v-6M10 20V8.5M14.5 20v-9M19 20V4.5M3 20.5h18"/>',
  settings: '<path d="M4 7h9.2M17.8 7H20M4 17h2.2M10.8 17H20"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>',
  cloud: '<path d="M7.2 18.5h10.3a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.6 9.7a4.4 4.4 0 0 0 .6 8.8z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/>',
  rotate: '<rect x="8" y="3.5" width="8" height="14" rx="1.6" transform="rotate(-90 12 12)"/><path d="M5.5 5.2A9 9 0 0 1 17 4.4M17 4.4l-2.6-.9M17 4.4l-.6 2.7"/>',
  speaker: '<path d="M4.5 9.2v5.6h3.6l4.9 4V5.2l-4.9 4z"/><path d="M16.2 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6.3a8.2 8.2 0 0 1 0 11.4"/>',
  chevron: '<path d="M9.5 5.5l6.5 6.5-6.5 6.5"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  warn: '<path d="M12 3.8l9.2 16H2.8z"/><path d="M12 10v4.6M12 17.4v.4"/>',
  check: '<path d="M5 12.6l4.4 4.4L19 7.4"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.2 2"/>',
  fog: '<path d="M3 8.5h11M7 12.5h14M3 16.5h9.5M15.5 16.5H18"/>',
  exit: '<path d="M13.5 4.5h5v15h-5M10 8.2L6.2 12l3.8 3.8M6.4 12H16"/>',
  box: '<path d="M3.8 7.6L12 3.6l8.2 4v8.8L12 20.4l-8.2-4z"/><path d="M3.8 7.6L12 11.6l8.2-4M12 11.6v8.8"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M6 12h12M12 6v12"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  skull: '<path d="M6 15.5c-1.5-1.4-2.2-3.4-2.2-5.4a8.2 8.2 0 0 1 16.4 0c0 2-.7 4-2.2 5.4v3.4H6z"/><circle cx="9" cy="11.2" r="1.6"/><circle cx="15" cy="11.2" r="1.6"/><path d="M10.4 18.9v-2M13.6 18.9v-2"/>',
  star: '<path d="M12 3.8l2.5 5.3 5.7.7-4.2 3.9 1.1 5.7L12 16.6l-5.1 2.8L8 13.7 3.8 9.8l5.7-.7z"/>',
  flare: '<path d="M12 20.5V12"/><path d="M12 12c-2.2-1.6-2.4-4.2-1-6.2.5 1.3 1.4 1.8 2.1 1.6-.4-1.6.3-3.2 1.5-3.9-.3 2.1 1.9 3.3 1.9 5.7 0 1.6-1.6 2.8-4.5 2.8z"/>',
  // 隠れ家 (hideout): a shack above the waterline; its modules
  hideout: '<path d="M3.5 11.2L12 4.5l8.5 6.7"/><path d="M6 9.6V17h12V9.6"/><path d="M10.4 17v-3.8h3.2V17"/><path d="M2.8 20.6c1.5-1 3.1-1 4.6 0s3.1 1 4.6 0 3.1-1 4.6 0 3.1 1 4.6 0"/>',
  bench: '<path d="M3 12.5h18M5 12.5V20M19 12.5V20M5 16.5h14"/><path d="M7.5 10.2l5.4-5.4M11.4 3.3l4.3 4.3"/>',
  net: '<path d="M3.5 6h17"/><path d="M5 6c.8 6.4 3.4 11 7 14 3.6-3 6.2-7.6 7-14"/><path d="M8.6 6l5.6 11.4M15.4 6L9.8 17.4M6 10.6h12M7.9 14.8h8.2"/>',
  med: '<path d="M12 20s-7.8-4.7-7.8-10.4A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.8 2.4C19.8 15.3 12 20 12 20z"/><path d="M5.5 12.6h3.2l1.6-2.6 2.2 4.6 1.6-2h4.4"/>',
  safe: '<rect x="3.8" y="4" width="16.4" height="14.6" rx="1.8"/><circle cx="12" cy="11.3" r="3.4"/><path d="M12 7.9v1.3M12 13.4v1.3M8.6 11.3h1.3M14.1 11.3h1.3M6.6 18.6v1.8M17.4 18.6v1.8"/>',
  coin: '<circle cx="12" cy="12" r="8.2"/><path d="M14.6 9.3a3.4 3.4 0 1 0 0 5.4"/>',
  // traders and collections
  swap: '<path d="M7.5 4.5v14M7.5 18.5L4 15M7.5 18.5L11 15M16.5 19.5v-14M16.5 5.5L13 9M16.5 5.5L20 9"/>',
  heal: '<path d="M9.4 4.2h5.2v5.2h5.2v5.2h-5.2v5.2H9.4v-5.2H4.2V9.4h5.2z"/>',
  wrench: '<path d="M20.2 7.6a4.7 4.7 0 0 1-6.4 5.2L7.1 19.5a1.9 1.9 0 0 1-2.7-2.7l6.7-6.7a4.7 4.7 0 0 1 5.2-6.4L13.5 6.6l.5 3 3 .5z"/>',
  shield: '<path d="M12 3.2l7.2 2.7v5.3c0 4.7-2.9 7.9-7.2 9.7-4.3-1.8-7.2-5-7.2-9.7V5.9z"/><path d="M8.9 11.9l2.2 2.2 4-4.3"/>',
  ear: '<path d="M4 5h16v11h-8.8L6.8 19.8V16H4z"/><path d="M8.2 10.5h.1M12 10.5h.1M15.8 10.5h.1"/>',
  book: '<path d="M12 6.3C9.8 5 7 4.5 3.6 4.7v13.4c3.4-.2 6.2.3 8.4 1.6 2.2-1.3 5-1.8 8.4-1.6V4.7C17 4.5 14.2 5 12 6.3zM12 6.3v13.4"/>',
  shelf: '<path d="M3.5 10.5h17M3.5 20h17M5.5 10.5V5.8h3.8v4.7M12 10.5V4h2.8v6.5M5.5 20v-5h5.3v5M14 20l1.9-5.6 3 1-1.6 4.6"/>',
  radio: '<path d="M2.8 12h2.4l1.5-4.6 2.3 9.8 2.5-13 2.5 14.4 2-9 1.5 2.4h3.7"/>',
  eye: '<path d="M2.8 12S6.2 6 12 6s9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.2 5.2"/>',
  pin: '<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  drop: '<path d="M12 3.5s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  meal: '<path d="M6 3.5v5.7a2.6 2.6 0 0 0 5.2 0V3.5M8.6 3.5v17M17.2 20.5v-17c-2.4 1.6-3.2 4.3-3.2 7 0 1.7 1.2 2.5 3.2 2.5"/>',
  key: '<circle cx="8" cy="12" r="4.2"/><path d="M12.2 12h8.3M17 12v3.5M20.5 12v2.6"/>',
};

/** Inline SVG icon (stroke = currentColor). */
export function svg(name, cls = '') {
  return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICON_PATHS[name] || '') + '</svg>';
}

// ------------------------------------------------------------------ pictures of items
// A picture takes a phone one to four milliseconds to draw and there are 3,279 of them, so the markup only reserves the
// place: a <canvas> that names the item. paintIcons() (called by post) fills those it has drawn before at once, the others
// a few per frame, the latest request first.
const FRAME_MS = 5;
const queue = [];
const drawn = new Set();         // keys that iconkit has very likely in its cache
let pumping = false, iconsDown = false;

/** The place of an item's picture. px: the longer side it is shown at (CSS px); dark: only its shape (not known yet). */
export function itemImg(d, rotated = false, cls = '', px = 56, dark = false) {
  return '<canvas class="it-img' + (cls ? ' ' + cls : '') + '" width="1" height="1" aria-hidden="true" data-ic="' + esc(d.id) + '" data-px="' + px + '"' + (rotated ? ' data-rot="1"' : '') + (dark ? ' data-dark="1"' : '') + '></canvas>';
}

function paint(c) {
  c._done = true;
  const d = def(c.dataset.ic), rot = !!c.dataset.rot;
  const w = d.w || 1, h = d.h || 1, px = Number(c.dataset.px) || 56;
  const src = Icons.iconCanvas(d, Math.max(14, Math.min(px, Math.round(px * 1.35 / Math.max(w, h)))), 2, rot);
  if (!src || !src.width) return;
  c.width = src.width; c.height = src.height;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  if (c.dataset.dark) {
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#263633';
    g.fillRect(0, 0, c.width, c.height);
  }
}
const keyOf = (c) => c.dataset.ic + c.dataset.px + (c.dataset.rot || '');
function paintNow(c) {
  const k = keyOf(c);
  if (drawn.size > 420) drawn.clear();
  drawn.add(k);
  try { paint(c); } catch (e) { /* a broken picture stays empty */ }
}
/** Without the art module the short name stands in for the picture. */
function chips(list) {
  for (const c of list) {
    const d = def(c.dataset.ic), s = document.createElement('span');
    s.className = c.className + ' it-ph';
    s.textContent = c.dataset.dark ? '？' : d.short || d.name;
    c.replaceWith(s);
  }
}
function pump() {
  const end = performance.now() + FRAME_MS;
  while (queue.length && performance.now() < end) {
    const batch = queue[queue.length - 1], c = batch.shift();
    if (!batch.length) queue.pop();
    if (c && c.isConnected && !c._done) paintNow(c);
  }
  pumping = queue.length > 0;
  if (pumping) requestAnimationFrame(pump);
}
export function paintIcons(root) {
  const list = [...root.querySelectorAll('canvas[data-ic]')].filter((c) => !c._done);
  if (!list.length) return;
  if (iconsDown) { chips(list); return; }
  if (!Icons) { iconsReady.then((ok) => { iconsDown = !ok; paintIcons(root); }); return; }
  const end = performance.now() + FRAME_MS;
  const later = list.filter((c) => { if (!drawn.has(keyOf(c)) && performance.now() > end) return true; paintNow(c); return false; });
  if (!later.length) return;
  if (later.length > MANY && typeof IntersectionObserver === 'function') { near ||= new IntersectionObserver(arrived, { rootMargin: '240px' }); for (const c of later) near.observe(c); return; }
  want(later);
}
// iOS may throw canvases away while the tab is hidden: the pictures on the page are painted again, as time allows
globalThis.document?.addEventListener?.('visibilitychange', () => {
  if (document.hidden || !Icons) return;
  drawn.clear();
  for (const c of document.querySelectorAll('canvas[data-ic]')) c._done = false;
  paintIcons(document);
});
function want(list) {
  queue.push(list);
  if (queue.length > 12) queue.splice(0, 2, queue[0].concat(queue[1]).filter((c) => c.isConnected && !c._done));   // the oldest come last, those of a screen the player left never
  if (!pumping) { pumping = true; requestAnimationFrame(pump); }
}
// A page with hundreds of pictures (26 collections) draws those that come near the window, not all of them in the order of the page.
const MANY = 60;
let near = null;
function arrived(seen) {
  const l = seen.filter((e) => e.isIntersecting).map((e) => e.target);
  for (const c of l) near.unobserve(c);
  if (l.length) want(l);
}

/** Small read-only grid view (pockets / pouch). */
export function miniGrid(grid, cls = '') {
  if (!grid) return '';
  let h = '<div class="mg' + (cls ? ' ' + cls : '') + '" data-cols="' + grid.w + '" data-rows="' + grid.h + '">';
  for (const e of grid.items) {
    const d = def(e.it), [w, hh] = itemSize(e.it), badge = itemBadge(e.it);
    h += '<span class="mg-it r' + (d.rarity || 1) + '" data-gx="' + e.x + '" data-gy="' + e.y + '" data-gw="' + w + '" data-gh="' + hh + '" title="' + esc(d.name) + '">' +
      itemImg(d, !!e.it.r) + (badge ? '<b class="mg-b num">' + esc(badge) + '</b>' : '') + '</span>';
  }
  return h + '</div>';
}

// ------------------------------------------------------------------ folded groups
/** A group that opens on a tap; `open` (an object of the screen) remembers which are, so that a new render keeps them. */
export function foldHTML(open, key, title, note, body, cls = '') {
  return '<details class="panel fold' + (cls ? ' ' + cls : '') + '"' + (open[key] ? ' open' : '') + '><summary data-act="fold" data-k="' + esc(key) + '">' + title + (note ? '<span class="fold-s">' + note + '</span>' : '') + svg('chevron') + '</summary>' + body + '</details>';
}
/** The tap on such a group (act 'fold'). */
export function toggleFold(open, btn, e, first) {
  const d = btn.closest('details');
  if (e) e.preventDefault();            // set here and not by the browser, so that `open` always knows
  open[btn.dataset.k] = d.open = !d.open;
  if (d.open) { paintIcons(d); if (first && d.querySelector(first)) reveal(d.querySelector(first)); }
}

// ------------------------------------------------------------------ rendering
const CONTROL_KEYS = ['act', 'id', 'i', 'k', 'v', 'u', 'map'];
/**
 * Replace innerHTML keeping the keyboard focus and the scroll position of the element and of children tagged data-sk.
 * mount(el): builds the long lists of the new markup (longList), before the positions come back.
 */
export function setHTML(el, html, mount) {
  const keep = {};
  el.querySelectorAll('[data-sk]').forEach((s) => { keep[s.dataset.sk] = s.scrollTop; });
  const top = el.scrollTop, had = document.activeElement;
  const again = had && had.dataset.act && el.contains(had)
    ? CONTROL_KEYS.filter((k) => had.dataset[k] !== undefined).map((k) => '[data-' + k + '="' + CSS.escape(had.dataset[k]) + '"]').join('') : '';
  for (const l of el._lists || []) l.end();
  el._lists = [];
  el.innerHTML = html;
  post(el);
  if (mount) mount(el);
  if (top) el.scrollTop = top;
  el.querySelectorAll('[data-sk]').forEach((s) => { const v = keep[s.dataset.sk]; if (v) s.scrollTop = v; });
  for (const l of el._lists) l.update();
  if (again) el.querySelector(again)?.focus({ preventScroll: true });
}

/** Apply dynamic sizes after an innerHTML render (no inline style attributes in the markup) and fill in the pictures. */
export function post(el) {
  el.querySelectorAll('[data-p]').forEach((b) => b.style.setProperty('--p', b.dataset.p));
  el.querySelectorAll('[data-cols]').forEach((g) => { g.style.setProperty('--cols', g.dataset.cols); g.style.setProperty('--rows', g.dataset.rows); });
  el.querySelectorAll('[data-gx]').forEach((n) => {
    const x = +n.dataset.gx + 1, y = +n.dataset.gy + 1;
    n.style.gridColumn = x + ' / span ' + n.dataset.gw;
    n.style.gridRow = y + ' / span ' + n.dataset.gh;
  });
  el.querySelectorAll('[data-w]').forEach((n) => { n.style.setProperty('--w', n.dataset.w); n.style.setProperty('--x', n.dataset.x || 0); });
  el.querySelectorAll('[data-tint]').forEach((n) => n.style.setProperty('--tint', n.dataset.tint));
  paintIcons(el);
}

// ------------------------------------------------------------------ long lists
const FEW = 40;      // up to so many cells everything is built: nothing to gain, and find-in-page and screen readers see it all
/**
 * A list or grid of equally high cells of which only the rows near the window exist. Call it from the mount function of
 * setHTML(pane, …). box: the empty element for the cells inside `scroller`, the element that scrolls.
 * o: { n (cells), h (row height with its gap, CSS px), min (narrowest cell: a grid; 0: one column), gap, html(i), role }
 */
export function longList(pane, box, scroller, o) {
  const cells = new Map();
  let cols = 1, width = 0, top = 0, view = 0, raf = 0;
  const all = o.n <= (o.few ?? FEW);
  box.classList.add('wl');
  if (o.role !== '') box.setAttribute('role', o.role || 'list');
  const place = (el, i) => {
    const w = (width - (cols - 1) * (o.gap || 0)) / cols;
    el.style.width = w + 'px';
    el.style.height = o.h - (o.gap || 0) + 'px';
    el.style.transform = 'translate(' + (i % cols) * (w + (o.gap || 0)) + 'px,' + Math.floor(i / cols) * o.h + 'px)';
  };
  const measure = () => {
    width = box.clientWidth; view = scroller.clientHeight;
    top = rectOf(box).top - rectOf(scroller).top + scroller.scrollTop;
    cols = o.min ? Math.max(1, Math.floor((width + (o.gap || 0)) / (o.min + (o.gap || 0)))) : 1;
    box.style.height = Math.max(0, Math.ceil(o.n / cols) * o.h - (o.gap || 0)) + 'px';
  };
  const update = () => {
    raf = 0;
    if (!width || !box.isConnected) return;
    const at = scroller.scrollTop - top;
    const a = all ? 0 : Math.max(0, Math.floor(at / o.h) - 3) * cols;
    const b = all ? o.n : Math.min(o.n, Math.ceil((at + view) / o.h + 3) * cols);
    for (const [i, el] of cells) if (i < a || i >= b) { if (el.contains(document.activeElement)) continue; el.remove(); cells.delete(i); }
    let html = '';
    const fresh = [];
    for (let i = a; i < b; i++) if (!cells.has(i)) { html += '<div class="wl-c"' + (o.role !== '' ? ' role="' + (o.role ? 'option' : 'listitem') + '" aria-setsize="' + o.n + '" aria-posinset="' + (i + 1) + '"' : '') + '>' + o.html(i) + '</div>'; fresh.push(i); }
    if (!fresh.length) return;
    const t = document.createElement('div');
    t.innerHTML = html;
    [...t.children].forEach((el, k) => { place(el, fresh[k]); cells.set(fresh[k], el); });
    post(t);
    // in order, so that the Tab key and screen readers go through the list as it looks
    const next = [...cells.keys()].filter((i) => i > fresh[fresh.length - 1]).sort((x, y) => x - y)[0];
    box.insertBefore(fragment(t), next === undefined ? null : cells.get(next));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    if (box.clientWidth === width && scroller.clientHeight === view) return;
    measure();
    for (const [i, el] of cells) place(el, i);
    update();
  }) : null;
  scroller.addEventListener('scroll', onScroll, { passive: true });
  measure(); update();
  if (ro) { ro.observe(box); ro.observe(scroller); }
  const list = {
    update,
    /** Bring cell i into view and return its element. */
    show(i) {
      const y = top + Math.floor(i / cols) * o.h;
      if (y < scroller.scrollTop || y + o.h > scroller.scrollTop + view) scroller.scrollTop = Math.max(0, y - (view - o.h) / 2);
      update();
      return cells.get(i);
    },
    end() { scroller.removeEventListener('scroll', onScroll); if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); },
  };
  (pane._lists || (pane._lists = [])).push(list);
  return list;
}
function fragment(t) { const f = document.createDocumentFragment(); while (t.firstChild) f.appendChild(t.firstChild); return f; }

// ------------------------------------------------------------------ a sheet over the screen
const SETTLE = 280;   // ms in which a sheet that has just come up takes no taps: the second half of a double tap
const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select, summary, [tabindex="0"]';
/**
 * A panel in #modal with content of its own: the card of an item, what a trade needs. A tap on a [data-act] inside calls
 * click(button, sheet); [data-close], the dark around it and Escape close it.
 * Returns { root, done: Promise of what close(value) was given (null: just closed), close }
 */
export function sheet(html, { cls = '', label = '', click } = {}) {
  const m = document.getElementById('modal'), from = document.activeElement, born = performance.now();
  if (!m) return { root: null, done: Promise.resolve(null), close() {} };
  m.innerHTML = '<div class="dlg ' + cls + '" role="dialog" aria-modal="true" aria-label="' + esc(label) + '" tabindex="-1">' + html + '</div>';
  m.classList.add('on');
  const root = m.firstElementChild;
  let resolve, over = false;
  const s = { root, done: new Promise((r) => { resolve = r; }), close(v = null) {
    if (over) return;
    over = true;
    window.removeEventListener('keydown', keys, true);
    m.removeEventListener('click', tap);
    gone.disconnect();
    if (root.isConnected) { m.classList.remove('on'); m.innerHTML = ''; }
    if (from && from.isConnected && from !== document.body) from.focus({ preventScroll: true });
    resolve(v);
  } };
  const tap = (e) => {
    if (performance.now() - born < SETTLE) return;
    const b = e.target.closest('[data-act]');
    if (e.target === m || e.target.closest('[data-close]')) s.close(); else if (b && !b.disabled && click) safe(() => click(b, s, e));
    if (over) noTwin(e);
  };
  const keys = (e) => {
    if (!root.isConnected) { s.close(); return; }                        // another dialog took its place
    if (e.defaultPrevented) return;                                      // the ring has used it (padnav.js)
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); s.close(); return; }
    if (e.key !== 'Tab') return;
    const all = [...root.querySelectorAll(FOCUSABLE)].filter((b) => b.offsetParent), at = all.indexOf(document.activeElement);
    if (!all.length) return;
    if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
  };
  const gone = new MutationObserver(() => { if (!root.isConnected) s.close(); });
  gone.observe(m, { childList: true });
  window.addEventListener('keydown', keys, true);
  m.addEventListener('click', tap);
  post(root);
  root.focus({ preventScroll: true });
  return s;
}

// ------------------------------------------------------------------ one hint at a time
/** A line that explains a screen once: gone for good after a tap on it. '' when it was read. */
export function hintHTML(id, text) {
  if (memo.get('hint.' + id)) return '';
  return '<button type="button" class="hint" data-act="hint" data-id="' + esc(id) + '"><span>' + text + '</span><i>' + 'わかった' + '</i></button>';
}
export function hintRead(btn) { memo.set('hint.' + btn.dataset.id, '1'); btn.remove(); }
