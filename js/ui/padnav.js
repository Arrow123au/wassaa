// The menus with the controller. A ring lies around the thing the next press goes to; the d-pad or the left stick carries it to
// the nearest thing in that direction, × presses it, ○ goes back, L1 and R1 turn the tabs over, the right stick scrolls. A line at
// the foot of the screen says what the buttons do here. It works on whatever the screens draw: buttons, inputs, items, [data-pad].
// Places that do more with the buttons (the bags, the hub) hand in what they know with add(): padplaces.js.
// Everything happens in update(), once a frame. Nothing is to be seen until a controller is used.
import { Pad } from '../core/pad.js';
import { emit, on } from '../core/events.js';
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { glyph, repaint } from './padglyph.js';

const SEL = 'button, a[href], input:not([type="hidden"]), select, summary, [role="button"], [role="option"], [tabindex="0"], [data-pad], .ii, .lr';
const NOT = '.ig, .inv-slots, [data-nopad]';                              // whole grids: one stop each for the keyboard, not for the ring
const REP_FIRST = 340, REP_NEXT = 115, REP_FAST = 62, FAST_AFTER = 7;     // ms: a held direction goes on, and faster after a while
const PRESS_FIRST = 430, PRESS_NEXT = 95;                                 // … and so does a held × on [data-padrep] (one more, one less)
const STICK_ON = 0.55, STICK_OFF = 0.35;
const SCROLL = 1500;                                                      // px a second with the right stick pushed all the way
const EDGE = 14;                                                          // px that a thing brought into view keeps from the edge
const SETTLE = 280, SURPRISE = 700;                                       // ms a dialog takes no press: one the player asked for, one that came by itself

const DIRS = ['up', 'down', 'left', 'right'];
const places = [];

let ring = null, bar = null;
let cur = null;                 // the element the ring is around …
let mark = null;                // … and what is known of it, to find it again when its screen has been drawn anew
let place = null, rootEl = null, placeKey = '', lastAct = null;
let shown = false, ringBox = '', shownBar = '', barT = 0;
let acted = false;              // the controller was in use in the frame before
let dir = '', dirT = 0, dirN = 0, stickDir = '', rep = false, okT = 0, guardT = 0, pressT = -1e9;
let hunt = null;                // { d, n }: the list has been scrolled on, look again
let lane = null;                // the row and the column along which the ring has come through a grid of items: { x, y } px from the corner of cur
let seize = null;               // { fn, until }: the settings want to know the next button (capture)
const memory = new Map();       // place key -> mark

// ------------------------------------------------------------------ looking around
export function visible(el) {
  if (!el || !el.isConnected) return false;
  if (el.checkVisibility ? !el.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true }) : !el.getClientRects().length) return false;
  const r = el.getBoundingClientRect();
  return r.width > 3 && r.height > 3;
}
const isThing = (el) => !el.matches(NOT) && !el.closest('[inert]') && (!el.matches('.ii, .lr') || !!el._it);
const usable = (el) => !el.disabled && isThing(el) && visible(el);

function scrolls(el, x) {
  if (x ? el.scrollWidth <= el.clientWidth + 1 : el.scrollHeight <= el.clientHeight + 1) return false;
  const o = getComputedStyle(el)[x ? 'overflowX' : 'overflowY'];
  return o === 'auto' || o === 'scroll';
}
/** The nearest box around an element that scrolls (x: sideways), inside the place. */
function scrollerOf(el, x = false) {
  for (let e = el && el.parentElement; e && e !== document.body; e = e.parentElement) { if (scrolls(e, x)) return e; if (e === rootEl) break; }
  return null;
}
export const boxOf = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
/** What the boxes around an element leave of its rectangle; null when nothing is left. */
function seen(el) {
  const r = boxOf(el);
  for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
    const o = getComputedStyle(e);
    if (o.display !== 'contents' && (o.overflowX !== 'visible' || o.overflowY !== 'visible')) {
      const q = e.getBoundingClientRect();
      if (o.overflowX !== 'visible') { r.l = Math.max(r.l, q.left); r.r = Math.min(r.r, q.right); }
      if (o.overflowY !== 'visible') { r.t = Math.max(r.t, q.top); r.b = Math.min(r.b, q.bottom); }
    }
    if (o.position === 'fixed') break;
  }
  return r.r - r.l > 2 && r.b - r.t > 2 ? r : null;
}
const things = () => [...rootEl.querySelectorAll(SEL)].filter(usable);

const ASIDE = 1200;                                                       // what sideways means a thing that is not beside it
/**
 * How far it is from rectangle a to rectangle b in a direction; Infinity when it does not lie there. `way` (y for left and right, x for
 * up and down): of two things that lie equally near the one on this line is meant, else the one whose middle is nearer.
 */
export function cost(a, b, d, way) {
  const hor = d === 'left' || d === 'right', back = d === 'left' || d === 'up';
  const gap = hor ? (back ? a.l - b.r : b.l - a.r) : (back ? a.t - b.b : b.t - a.b);
  const mid = hor ? ((b.l + b.r) - (a.l + a.r)) / 2 : ((b.t + b.b) - (a.t + a.b)) / 2;
  if ((back ? -mid : mid) < 2) return Infinity;                                    // its middle has to lie further that way …
  const size = hor ? Math.min(a.r - a.l, b.r - b.l) : Math.min(a.b - a.t, b.b - b.t);
  if (gap < -Math.max(6, size * 0.45)) return Infinity;                            // … and most of it beyond the edge
  const over = hor ? Math.max(0, b.t - a.b, a.t - b.b) : Math.max(0, b.l - a.r, a.l - b.r);
  const mids = hor ? Math.abs((b.t + b.b) - (a.t + a.b)) / 2 : Math.abs((b.l + b.r) - (a.l + a.r)) / 2;
  const skew = way === undefined ? mids : Math.max(0, hor ? b.t - way : b.l - way, hor ? way - b.b : way - b.r) + mids * 0.02;
  // sideways whatever is beside it comes before all that is not; up and down the next line comes before one further on that lies straight below
  return Math.max(0, gap) + (hor ? (over ? ASIDE : 0) + over * 3 : Math.min(over * 3, 70)) + Math.min(skew, 400) * 0.22;
}

/** Up and down a line of the settings is one thing, however far apart its controls stand. */
const lineOf = (el) => el.closest('.st-row, [data-padline]');

/** Something of another list that is scrolled out of sight: it waits at the edge of its list, a strip two px high. */
function atEdge(el) {
  const sc = scrollerOf(el), q = sc && seen(sc);
  if (!q) return null;
  const r = boxOf(el), below = r.t >= q.b - 2;
  if (!below && r.b > q.t + 2) return null;
  return { l: Math.max(r.l, q.l), r: Math.min(r.r, q.r), t: below ? q.b - 2 : q.t, b: below ? q.b : q.t + 2, far: below ? r.t - q.b : q.t - r.b };
}

/** In a grid of items small ones lie between big ones: there the ring keeps the row or column of cells that it goes along, or it would pass them by. */
const gridOf = (el) => (el && el._it ? el.closest('.ig') : null);
const LANE = 20;                                                          // px: about the middle of a cell
const middle = (el) => { const r = el.getBoundingClientRect(); return { x: r.width / 2 - 1, y: r.height / 2 - 1 }; };
/** The lane after a step: the line it came along, just inside the thing. */
function laneIn(el, d, x, y) {
  const r = boxOf(el), w = r.r - r.l, h = r.b - r.t, clamp = (v, m) => Math.max(1, Math.min(m - 1, v));
  if (d === 'left' || d === 'right') return { x: d === 'right' ? Math.min(LANE, w / 2) : w - Math.min(LANE, w / 2), y: clamp(y - r.t, h) };
  return { x: clamp(x - r.l, w), y: d === 'down' ? Math.min(LANE, h / 2) : h - Math.min(LANE, h / 2) };
}

function next(from, d, at = cur, ln = lane) {
  const sc = at && scrollerOf(at), sx = at && scrollerOf(at, true), ver = d === 'up' || d === 'down', line = ver && at && lineOf(at);
  if (line) { const l = boxOf(line); from = { l: l.l, r: l.r, t: Math.min(from.t, l.t), b: Math.max(from.b, l.b) }; }
  const all = things(), grid = gridOf(at), a = grid && boxOf(at), l = grid && (ln || middle(at)), on = grid ? (ver ? a.l + l.x : a.t + l.y) : undefined;
  let best = null, low = Infinity;
  for (const el of all) {
    if (el === at || (at && (el.contains(at) || at.contains(el))) || (line && line.contains(el))) continue;
    const mine = !!((sc && sc.contains(el)) || (sx && sx.contains(el)));
    let b = mine ? boxOf(el) : seen(el), far = 0;                                   // elsewhere what can be seen counts …
    if (!b) { b = atEdge(el); if (!b || !(b.r > b.l)) continue; far = (ver ? 40 : 9000) + Math.min(900, Math.max(0, b.far)) * 0.05; }   // … before what is scrolled away
    if (mine && ver) { const l = lineOf(el); if (l) b = boxOf(l); }
    if (mine && !ver && (b.t >= from.b || b.b <= from.t) && !seen(el)) continue;    // sideways never to something far up or down the list
    let c = cost(from, b, d, grid && grid === gridOf(el) ? on : undefined) + far;
    if (c === Infinity) continue;
    if ((sc || sx) && !mine) c += ver && sc ? 5000 : 60;                            // rather stay in the list: up and down to its very end
    if (c < low) { low = c; best = el; }
  }
  // a row that has been broken: from the end of one line to the start of the next
  if (!ver && at && low >= ASIDE && !at._it) { const kin = [...at.parentElement.children].filter((e) => all.includes(e)), n = kin[kin.indexOf(at) + (d === 'right' ? 1 : -1)]; if (n && kin.includes(at)) return n; }
  // into a row of tabs or choices from outside: to the one that is open or chosen
  const row = best && best.closest('[role="tablist"], [role="radiogroup"], .st-seg');
  if (row && !(at && row.contains(at))) { const o = [...row.querySelectorAll('[aria-selected="true"], [aria-checked="true"], [aria-pressed="true"], .on')].find(usable); if (o && (seen(o) || (sc && sc.contains(o)))) best = o; }
  return best;
}

// ------------------------------------------------------------------ the ring
const dataOf = (el) => { const k = JSON.stringify(el.dataset); return k === '{}' ? '' : el.tagName + k; };
const keyOf = (el) => (el.id ? '#' + el.id : el.tagName + JSON.stringify(el.dataset) + (el.getAttribute('aria-label') || el.textContent || '').slice(0, 60));
const markOf = (el, it = el._it || null) => ({ el, it, rep: !!el.closest('[data-padrep]'), k: it ? '' : keyOf(el), d: it ? '' : dataOf(el), box: el.closest('.ig, .inv-list, .inv-slots') || scrollerOf(el), r: boxOf(el) });
const typed = (el) => el.tagName === 'INPUT' && !/^(range|checkbox|radio|button|submit)$/.test(el.type);

/** Put the ring around an element. */
function focus(el, { scroll = true, sound = false } = {}) {
  if (!el) return;
  const moved = el !== cur;
  cur = el;
  if (moved) lane = null;
  if (scroll) bring(el);
  // a text field brings up the keyboard: only when it is pressed
  if (!typed(el)) { try { el.focus({ preventScroll: true }); } catch (e) { /* cannot have it */ } } else if (document.activeElement && document.activeElement !== el && document.activeElement !== document.body) document.activeElement.blur();
  lastAct = document.activeElement;
  mark = markOf(el);
  if (place) memory.set(placeKey, mark);
  if (moved) barT = 0;
  if (moved && sound) App.sfx('ui.tab', { vol: 0.3 });
}

/** Does it stand still while the box around it scrolls (the buttons at the foot of a card)? */
function sticks(el, sc) {
  for (let e = el; e && e !== sc; e = e.parentElement) if (getComputedStyle(e).position === 'sticky') return true;
  return false;
}
/** Scroll the boxes around it so far that it can be seen, with a little of what comes next. */
function bring(el) {
  for (const x of [false, true]) {
    const sc = scrollerOf(el, x);
    if (!sc || sticks(el, sc)) continue;
    const a = el.getBoundingClientRect(), q = sc.getBoundingClientRect();
    const lo = x ? a.left - q.left : a.top - q.top, hi = x ? a.right - q.right : a.bottom - q.bottom, size = x ? q.width : q.height, own = x ? a.width : a.height;
    const m = Math.min(Math.max(EDGE, Math.min(own * 0.6, 46)), Math.max(0, (size - own) / 2));
    const by = lo < m ? lo - m : hi > -m ? Math.min(hi + m, lo - m) : 0;
    if (by) { if (x) sc.scrollLeft += by; else sc.scrollTop += by; }
  }
}

function nearest(list, r) {
  if (!r) return list[0] || null;
  const x = (r.l + r.r) / 2, y = (r.t + r.b) / 2;
  let best = null, low = Infinity;
  for (const el of list) { const b = boxOf(el), d = Math.hypot((b.l + b.r) / 2 - x, ((b.t + b.b) / 2 - y) * 1.6); if (d < low) { low = d; best = el; } }
  return best;
}
/** The thing a mark was taken of: itself, the same item or button drawn anew, or (an item that is gone) its neighbour. */
function recall(m, all) {
  if (!m) return null;
  if (m.el && all.includes(m.el) && (m.el._it || null) === m.it) return m.el;
  if (m.it) {
    const mates = all.filter((e) => e._it && (!m.box || m.box.contains(e)));
    return mates.find((e) => e._it === m.it) || nearest(mates, m.r);
  }
  let same = m.k ? all.filter((e) => !e._it && keyOf(e) === m.k) : [];
  if (!same.length && m.d) same = all.filter((e) => dataOf(e) === m.d);
  return nearest(same, m.r);
}

/** One more, one less (data-padrep): drawn anew at the end of its way it cannot be pressed, but the ring stays, or the next press would do the opposite. */
const atEnd = () => (mark && mark.k && mark.rep ? [...rootEl.querySelectorAll('[data-padrep] :disabled')].find((e) => keyOf(e) === mark.k && visible(e)) : null);

/** The thing in the ring is gone (sold, taken, drawn anew): the same in its new place, else what lies nearest. */
function refind() {
  const all = things();
  let el = recall(mark, all) || atEnd();
  const act = document.activeElement;
  if (!el && act !== lastAct && all.includes(act)) el = act;
  if (!el) {
    const near = all.filter((e) => seen(e)), own = mark && mark.box && mark.box.isConnected ? near.filter((e) => mark.box.contains(e)) : [], body = near.filter((e) => !e.closest('.hub-tabs, header'));
    el = nearest(own.length ? own : body.length ? body : near.length ? near : all, mark && mark.r);
  }
  if (el) focus(el); else cur = null;
}

/** Where the ring starts in a place it comes to; `again`: a dialog that was opened from here has closed. */
function first(again) {
  const all = things(), act = document.activeElement, own = all.filter((e) => !e.closest('[role="tablist"], header')), open = all.filter((e) => e.getAttribute('aria-selected') === 'true'), was = memory.get(placeKey);
  const el = (place.first && place.first(all)) || (!again && all.find((e) => e.matches('[data-padfirst]'))) || recall(was, all) || (own.includes(act) && act) || (again && was && nearest(own.filter(seen), was.r)) ||
    own.find((e) => e.matches('.primary:not([data-close])') && seen(e)) || own.find(seen) ||
    open.find((e) => seen(e) && !e.closest('.hub-tabs')) || own[0] || open[0] || all[0];
  if (el) focus(el); else cur = null;
}

/** Where the ring lies around an element: { x, y, w, h, rad }; null when nothing of it can be seen. */
function ringOf(el) {
  const r = visible(el) ? seen(el) : null;
  if (!r) return null;
  const s = getComputedStyle(el), o = el.localName !== 'button' || parseFloat(s.borderTopWidth) || el.textContent.trim() ? 3 : -1;   // a bare sign (×) is smaller than what can be pressed of it
  if (el.type === 'range') { const more = Math.max(0, (r.b - r.t - 30) / 2); r.t += more; r.b -= more; }                          // … and so is a slider: its name stands close above it
  const w = Math.round(r.r - r.l) + 2 * o, h = Math.round(r.b - r.t) + 2 * o, x = Math.round(r.l) - o, y = Math.round(r.t) - o;
  return { x, y, w, h, rad: Math.min(parseFloat(s.borderTopLeftRadius) || 4, 26) + o };
}
function drawRing() {
  const b = cur && !(place.holds && place.holds()) ? ringOf(cur) : null;
  if (!b) { if (ringBox) { ringBox = ''; ring.classList.remove('on'); } return; }
  const { x, y, w, h, rad } = b;
  const box = x + ',' + y + ',' + w + ',' + h + ',' + rad;
  if (box === ringBox) return;
  if (!ringBox) { ring.classList.add('jump'); requestAnimationFrame(() => ring.classList.remove('jump')); }
  ringBox = box;
  ring.style.cssText = 'transform:translate(' + x + 'px,' + y + 'px);width:' + w + 'px;height:' + h + 'px;border-radius:' + rad + 'px';
  ring.classList.add('on');
}

// ------------------------------------------------------------------ the line at the foot
/** It takes its height from the screens (css/pad.css): who measures them has to do it again (event `pad_bar`). */
function showBar(v) {
  shown = v;
  bar.classList.toggle('on', v);
  document.body.classList.toggle('padmenu', v);
  emit('pad_bar', { on: v });
}

function drawBar(t) {
  if (t < barT) return;
  barT = t + 300;
  const l = (place.legend && place.legend(cur)) || PadNav.usual(), key = Pad.state.kind + innerWidth + JSON.stringify(l);
  if (key === shownBar) return;
  shownBar = key;
  bar.innerHTML = l.map(([names, word]) => '<span data-b="' + names + '">' + String(names).split(' ').map((n) => glyph(n)).join('') + '<b>' + word + '</b></span>').join('');
  fitBar();
}
const SPARE = ['rs', 'dpad', 'l1 r1', 'l2 r2'];                             // what a narrow line does without, the first first
/** On a narrow phone closer together, and what then still does not fit goes. */
function fitBar() {
  const over = () => !!bar.lastElementChild && bar.lastElementChild.getBoundingClientRect().right > bar.getBoundingClientRect().right - parseFloat(getComputedStyle(bar).paddingRight) + 0.5;
  bar.classList.remove('slim');
  if (!over()) return;
  bar.classList.add('slim');
  for (const b of SPARE) { if (!over()) return; const e = bar.querySelector('[data-b="' + b + '"]'); if (e) e.remove(); }
}

// ------------------------------------------------------------------ what the buttons do
function step(d) {
  if (place.move && place.move(d, cur)) { barT = 0; return; }
  if (!cur || !isThing(cur) || !visible(cur)) { refind(); return; }
  if (cur.type === 'range' && (d === 'left' || d === 'right')) { slide(cur, d === 'right' ? 1 : -1); return; }
  const here = seen(cur);
  let from = here || boxOf(cur);
  if (!here) {                                                     // scrolled away with the stick: go on with what can be seen
    const sc = scrollerOf(cur), q = sc && boxOf(sc);
    if (q) { const above = from.b < q.t + 3, y = above ? q.t : q.b; d = above ? 'down' : 'up'; from = { l: from.l, r: from.r, t: above ? y - 2 : y + 1, b: above ? y - 1 : y + 2 }; }
  }
  const el = next(from, d);
  if (el) { go(el, d); return; }
  // the end of what is drawn, but not of the list: scroll on and look again
  const x = d === 'left' || d === 'right', sc = scrollerOf(cur, x);
  if (!sc) return;
  const at = x ? sc.scrollLeft : sc.scrollTop, by = (x ? sc.clientWidth : sc.clientHeight) * 0.5 * (d === 'left' || d === 'up' ? -1 : 1);
  if (x) sc.scrollLeft += by; else sc.scrollTop += by;
  if ((x ? sc.scrollLeft : sc.scrollTop) !== at) hunt = { d, n: 4 };
}

/** One step on, along its lane. */
function go(el, d) {
  const l = laneTo(el, d);
  focus(el, { sound: true });
  lane = l;
}
/** What the lane is after a step from `at` in direction d to `el`; null outside a grid of items. */
function laneTo(el, d, at = cur, ln = lane) {
  const g = gridOf(at);
  if (!g || g !== gridOf(el)) return null;
  const a = boxOf(at), l = ln || middle(at);
  return laneIn(el, d, a.l + l.x, a.t + l.y);
}

function slide(el, by) {
  const lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max, st = +el.step || 1, many = dirN > 14 && (hi - lo) / st > 40 ? 5 : 1;
  const v = Math.min(hi, Math.max(lo, Math.round((+el.value - lo) / st + by * many) * st + lo));
  if (Math.abs(v - el.value) < st / 1000) return;
  el.value = String(+v.toFixed(6));
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Press the thing in the ring as a finger would. */
function press(el) {
  if (!el || !usable(el) || el.type === 'range') return;
  if (typed(el)) { el.focus(); if (el.select) el.select(); lastAct = el; return; }
  if (el.tagName === 'SELECT') { el.selectedIndex = (el.selectedIndex + 1) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); return; }
  el.click();
}

/** The rows of tabs inside a place that L2 and R2 turn over: the one around the ring, else the first that can be seen. */
function subs() {
  const rows = [...rootEl.querySelectorAll('[data-padtabs], [role="tablist"]:not(.hub-tabs)')].map((row) => [...row.querySelectorAll('[role="tab"], button')].filter(usable)).filter((l) => l.length > 1);
  return rows.find((l) => cur && l[0].parentElement.contains(cur)) || rows.find((l) => l.some(seen)) || [];
}
function turn(list, by) {
  if (!list || list.length < 2) return;
  const at = Math.max(0, list.findIndex((b) => b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')));
  const b = list[(at + by + list.length) % list.length], here = list.includes(cur);
  bring(b);
  b.click();
  if (here && place) { mark = markOf(b); cur = null; }              // the ring was in this row: it goes along
}

/** What the right stick scrolls: the box around the ring, else the largest there is. */
let boxT = -1e9, boxWas = null, boxKey = '';
function scrollBox(x = false) {
  const own = cur && scrollerOf(cur, x);
  if (own) return own;
  const t = performance.now(), k = placeKey + x;
  if (t - boxT < 400 && boxKey === k && (!boxWas || boxWas.isConnected)) return boxWas;
  let best = null, size = 0;
  for (const el of [rootEl, ...rootEl.querySelectorAll('div, section, ul, nav, main')]) {
    if ((x ? el.scrollWidth <= el.clientWidth + 1 : el.scrollHeight <= el.clientHeight + 1) || el.clientHeight < 40) continue;
    const a = el.clientWidth * el.clientHeight;
    if (a > size && scrolls(el, x) && visible(el)) { size = a; best = el; }
  }
  boxT = t; boxKey = k; boxWas = best;
  return best;
}
let scrollRest = 0;
function scrollBy(dt) {
  const s = Pad.state;
  if (s.rm < 0.12) { scrollRest = 0; return; }
  const x = Math.abs(s.rx) > Math.abs(s.ry) * 1.6, v = x ? s.rx : s.ry, sc = scrollBox(x);
  if (!sc) return;
  scrollRest += v * Math.abs(v) * SCROLL * dt;
  const by = Math.trunc(scrollRest);
  if (!by) return;
  scrollRest -= by;
  if (x) sc.scrollLeft += by; else sc.scrollTop += by;
}

/** The direction held this frame, d-pad before stick, '' for none. */
function heldDir() {
  for (const d of DIRS) if (Pad.held(d)) return d;
  const s = Pad.state;
  if (s.lm < (stickDir ? STICK_OFF : STICK_ON)) { stickDir = ''; return ''; }
  const hor = Math.abs(s.lx), ver = Math.abs(s.ly), was = stickDir === 'left' || stickDir === 'right';
  if (hor > ver * (stickDir && !was ? 1.5 : 1.05)) stickDir = s.lx < 0 ? 'left' : 'right';
  else if (ver > hor * (stickDir && was ? 1.5 : 1.05)) stickDir = s.ly < 0 ? 'up' : 'down';
  return stickDir;
}

const OTHERS = ['square', 'triangle', 'l3', 'r3', 'create', 'touch', 'options'];
function buttons(t, dt) {
  // directions, with their repeat
  const d = heldDir();
  if (d !== dir) { dir = d; dirT = t + REP_FIRST; dirN = 0; if (d) step(d); }
  else if (d && t >= dirT) { dirN++; dirT = t + (dirN > FAST_AFTER ? REP_FAST : REP_NEXT); step(d); }
  if (hunt) {                                                      // a list that is drawn as it scrolls
    const el = d && d !== hunt.d ? null : cur && cur.isConnected ? next(boxOf(cur), hunt.d) : null;
    if (el) { const d1 = hunt.d; hunt = null; go(el, d1); } else if (--hunt.n <= 0) hunt = null;
  }
  if (!(place.scroll && place.scroll(dt))) scrollBy(dt);
  if (Pad.anyHit()) { pressT = t; barT = 0; }
  if (t < guardT || document.body.classList.contains('scr-fresh')) { Pad.takeAll(); return; }   // what has just come up takes no press meant for what was there (main.js TAP_GUARD)
  const p = place, has = (b) => !!(p.press && p.press(cur, b));
  if (Pad.take(Pad.ok)) {
    rep = !!(cur && cur.closest('[data-padrep]')); okT = t + PRESS_FIRST;
    if (!has('ok')) press(cur);
  } else if (rep && Pad.held(Pad.ok)) { if (t >= okT && cur && cur.isConnected && cur.closest('[data-padrep]')) { okT = t + PRESS_NEXT; press(cur); } } else rep = false;
  if (Pad.take(Pad.back) && !has('back')) App.back();
  for (const b of OTHERS) if (Pad.hit(b) && has(b)) Pad.take(b);
  if (p === dialog && Pad.take('options')) App.back();             // the raid must not hear it: it would clear the dialog away unanswered
  const by = Pad.take('r1') ? 1 : Pad.take('l1') ? -1 : 0, sub = Pad.take('r2') ? 1 : Pad.take('l2') ? -1 : 0;
  if (by && !has(by > 0 ? 'r1' : 'l1')) turn(p.tabs ? p.tabs() : null, by);
  if (sub && !has(sub > 0 ? 'r2' : 'l2')) turn(subs(), sub);
}

// ------------------------------------------------------------------ places
const dialog = {
  on() { const m = document.getElementById('modal'); return m && m.classList.contains('on') ? m.firstElementChild : null; },
};
const screen = {
  on: () => (G.screen === 'raid' ? null : document.getElementById('scr-' + G.screen)),
  key: () => G.screen,
  home: () => G.screen === 'title',
};
function findPlace() {
  let el = dialog.on();
  if (el) return [dialog, el];
  for (const p of places) if ((el = p.on())) return [p, el];
  return (el = screen.on()) ? [screen, el] : [null, null];
}

export const PadNav = {
  /**
   * A place that knows more about itself. `on()` gives its element while it is what the player sees, else null; the rest is
   * optional: key() a name under which the place of the ring is remembered; first(all) where to start; press(el, button) for 'ok',
   * 'back', 'square', 'l1' … → used?; move(dir, el) → used?; holds() something is in the hand: no ring; scroll(dt) → used?;
   * tabs() what L1 and R1 turn over; home() nowhere to go back to; frame() once a frame; legend(el) [[buttons, word] …], or null for the usual one.
   */
  add(p) { places.push(p); return p; },

  init() {
    if (ring || typeof document === 'undefined') return;
    ring = document.createElement('div'); ring.id = 'padring'; ring.setAttribute('aria-hidden', 'true');
    bar = document.createElement('div'); bar.id = 'padbar'; bar.setAttribute('aria-hidden', 'true');
    document.body.append(ring, bar);
    for (const ev of ['pad', 'pad_signs']) on(ev, () => { shownBar = ''; barT = 0; repaint(); });
  },

  /** Once a frame, after Pad.poll() and before the raid takes its presses. */
  update(dt, t = performance.now()) {
    if (!ring) return;
    if (seize) {
      const b = Pad.anyHit(), f = seize.fn;
      Pad.takeAll();
      if (!b && t < seize.until) return;
      seize = null; guardT = t + SETTLE;
      f(b);
    }
    const act = Pad.state.used, back = act && !acted, [p, el] = act ? findPlace() : [null, null];
    acted = act;
    if (!p) {
      if (shown) { ringBox = ''; ring.classList.remove('on'); showBar(false); }
      place = null; rootEl = null; cur = null; hunt = null; rep = false; dir = act ? heldDir() : '';
      if (act && Pad.hit(Pad.buttonOf('pause'))) pressT = t;       // the dialog that comes now is the one asked for
      return;
    }
    const k = p.key ? p.key() : '';
    if (p === place && k === placeKey && el !== rootEl && p !== dialog) { rootEl = el; refind(); }   // drawn anew: a card after its item has changed
    if (p !== place || el !== rootEl || k !== placeKey) {
      const again = place === dialog;
      place = p; rootEl = el; placeKey = k; cur = null; mark = null; hunt = null; rep = false; barT = 0;
      dir = heldDir(); dirT = t + REP_FIRST;                       // a direction that is still held goes on after a pause
      if (p === dialog) { memory.delete(k); guardT = back ? 0 : t + (t - pressT < 600 ? SETTLE : SURPRISE); }
      if (!shown) showBar(true);
      first(again);
      if (back && G.screen !== 'title') Pad.takeAll();             // taken up again after the finger or the mouse: the first press only shows the ring
    } else if (!(p.holds && p.holds())) {
      const a = document.activeElement;
      if (!cur || !cur.isConnected || (cur._it || null) !== (mark ? mark.it : null) || (!cur.disabled && !usable(cur))) refind();
      // busy for a moment, or for good; one more and one less keep the ring at their end: the next press must not do the opposite
      else if (cur.disabled && !cur.closest('[data-padrep]')) { if (!mark.off) mark.off = t; else if (t - mark.off > 600) refind(); }
      else if (a && a !== cur && a !== lastAct && a !== document.body && rootEl.contains(a) && a.matches(SEL) && usable(a)) focus(a);   // the screen has moved the focus itself
      if (cur && !cur.disabled && mark) mark.off = 0;
    }
    buttons(t, dt);
    if (place !== p || !rootEl.isConnected) return;
    if (p.frame) p.frame(dt);
    if (cur && cur.isConnected && mark) mark.r = boxOf(cur);
    lastAct = document.activeElement;
    drawRing(); drawBar(t);
  },

  /** The usual line at the foot. */
  usual() {
    const l = [];
    if (cur) l.push(cur.type === 'range' ? ['dpadx', '調整'] : [Pad.ok, typed(cur) ? '入力' : '決定']);
    if (!(place && place.home && place.home())) l.push([Pad.back, '戻る']);
    if (place && place.tabs) l.push(['l1 r1', 'タブ']);
    if (rootEl && subs().length) l.push(['l2 r2', '切り替え']);
    if (rootEl && scrollBox()) l.push(['rs', 'スクロール']);
    return l;
  },

  /** The next button pressed goes to fn(name) and does nothing else; '' when none was pressed within `ms`. */
  capture(fn, ms = 6000) { seize = { fn, until: performance.now() + ms }; },

  /** Is there anything for the right stick? */
  scrollable: () => !!rootEl && !!scrollBox(),

  get cur() { return cur; },
  get root() { return rootEl; },
  focus, press, things, scrollerOf, seen,
  /** For the tests: where the ring lies around a thing; and where a direction leads from a thing on which it has come along a lane: [thing, lane], or null. On a slider left and right are its own. */
  ringOf,
  way(el, d, ln = null) {
    const to = el.type === 'range' && (d === 'left' || d === 'right') ? null : next(boxOf(el), d, el, ln);
    return to ? [to, laneTo(to, d, el, ln)] : null;
  },
  get lane() { return lane; },
  /** Look for the ring's place anew in the next frame: at this item, or where it was. */
  seek(it, r) { mark = { el: null, it, k: '', d: '', box: null, r }; cur = null; barT = 0; },
};
