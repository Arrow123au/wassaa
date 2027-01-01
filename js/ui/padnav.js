// The menus with the controller. A ring lies around the thing the next press goes to; the d-pad or the left stick carries it to
// the nearest thing in that direction, × presses it, ○ goes back, L1 and R1 turn the tabs over, the right stick scrolls. A line at
// the foot of the screen says what the buttons do here. It works on whatever the screens draw: buttons, inputs, items, [data-pad].
// Places that do more with the buttons (the bags, the hub) hand in what they know with add(): padplaces.js.
// Everything happens in update(), once a frame. Nothing is to be seen until a controller is used.
// The keyboard is one more hand for the same ring: the first arrow key brings it up, the mouse or a finger sends it away. Enter decides,
// Space too (an item it takes into the hand), M moves an item on, Q and E turn the tabs over; Esc goes back as it always does. A key
// works at once, in key(); what a held one goes on doing is left to update().
import { Pad } from '../core/pad.js';
import { Keys, codeOf, converting } from '../core/keys.js';
import { emit, on } from '../core/events.js';
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { UI, rectOf } from '../core/scale.js';
import { glyph, keycap, repaint } from './padglyph.js';

const SEL = 'button, a[href], input:not([type="hidden"]), select, summary, [role="button"], [role="option"], [tabindex="0"], [data-pad], .ii, .lr';
const NOT = '.ig, .inv-slots, [data-nopad]';                              // whole grids: one stop each for the keyboard, not for the ring
const REP_FIRST = 340, REP_NEXT = 115, REP_FAST = 62, FAST_AFTER = 7;     // ms: a held direction goes on, and faster after a while
const PRESS_FIRST = 430, PRESS_NEXT = 95;                                 // … and so does a held × on [data-padrep] (one more, one less)
const STICK_ON = 0.55, STICK_OFF = 0.35;
const SCROLL = 1500;                                                      // px a second with the right stick pushed all the way
const EDGE = 14;                                                          // px that a thing brought into view keeps from the edge
const TWIN = 450;                                                         // ms in which what lay under a dialog is not pressed, unless the ring has been moved there (a finger: dialog.js noTwin)
const SETTLE = 280, SURPRISE = 700, QUIET = 500;                          // ms a dialog takes no press: one the player asked for; one that came by itself, and then until so long after the last press
const ROWS = '[role="tablist"], [role="radiogroup"], [role="group"], .st-seg';                                              // rows of tabs and choices …
const CHOSEN = '[aria-selected="true"], [aria-checked="true"], [aria-pressed="true"], .on';                             // … and what is open or chosen in them

const DIRS = ['up', 'down', 'left', 'right'];
const places = [];

let ring = null, bar = null;
let cur = null;                 // the element the ring is around …
let mark = null;                // … and what is known of it, to find it again when its screen has been drawn anew
let place = null, rootEl = null, placeKey = '', lastAct = null;
let shown = false, ringBox = '', shownBar = '', barT = 0;
let acted = false;              // the controller was in use in the frame before
let dir = '', dirT = 0, dirN = 0, stickDir = '', rep = false, okT = 0, guardT = 0, twinT = 0, wary = false, frameN = 0, pressN = -9;
let late = false;               // a direction was held when this place came up (the walk, the button that opened it): it counts only after it has been let go
let byKey = false;              // the keyboard carries the ring
const down = new Set();         // the keys it holds: arrows, and Enter or Space
let hunt = null;                // { d, n }: the list has been scrolled on, look again
let lane = null;                // the row and the column along which the ring has come through a grid of items: { x, y } px from the corner of cur
let seize = null;               // { fn, until, el, line, keys }: the settings want to know the next button, or the next key (capture)
const memory = new Map();       // place key -> mark

// ------------------------------------------------------------------ looking around
export function visible(el) {
  if (!el || !el.isConnected) return false;
  if (el.checkVisibility ? !el.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true }) : !el.getClientRects().length) return false;
  const r = rectOf(el);
  return r.width > 3 && r.height > 3;
}
const isThing = (el) => !el.matches(NOT) && !el.closest('[inert]') && (!el.matches('.ii, .lr') || !!el._it);
const usable = (el) => !el.disabled && isThing(el) && visible(el);
/** The × of a card, a pane or a sheet: the ring never goes there by itself. */
const shuts = (el) => el.matches('[data-close], .st-x, .icard-x') || /close$/.test(el.dataset.a || '');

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
export const boxOf = (el) => { const b = rectOf(el); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
/** The buttons that stand at the foot of a card while the rest of it scrolls away behind them (in the inspector of a large window they stand above it: no foot). */
const footOf = (sc) => { const f = sc && sc.lastElementChild; return f && f.matches('.icard-act, .icard-split') && getComputedStyle(f).position === 'sticky' ? f : null; };
/** Where the rest of such a box ends. */
const floorOf = (sc, f = footOf(sc)) => (f ? Math.min(rectOf(sc).bottom, rectOf(f).top) : rectOf(sc).bottom);
/** What the boxes around an element leave of its rectangle; null when nothing is left. */
function seen(el) {
  const r = boxOf(el);
  for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
    const o = getComputedStyle(e);
    if (o.display !== 'contents' && (o.overflowX !== 'visible' || o.overflowY !== 'visible')) {
      const q = rectOf(e), f = footOf(e);
      if (o.overflowX !== 'visible') { r.l = Math.max(r.l, q.left); r.r = Math.min(r.r, q.right); }
      if (o.overflowY !== 'visible') { r.t = Math.max(r.t, q.top); r.b = Math.min(r.b, f && !f.contains(el) ? floorOf(e, f) : q.bottom); }
    }
    if (o.position === 'fixed') break;
  }
  return r.r - r.l > 2 && r.b - r.t > 2 ? r : null;
}
/** The inspector beside the bags (invins.js) is a card like any other: ✕ on an item goes into it, no direction does. */
const beside = (el) => !!el.closest('.inv-ins') && !rootEl.closest('.inv-ins');
const things = () => [...rootEl.querySelectorAll(SEL)].filter((el) => usable(el) && !beside(el));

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
  const real = hor ? Math.min(6, 0.3 * Math.min(a.b - a.t, b.b - b.t)) : 0;        // beside it is what has a few px of height in common, not what only touches its line
  const over = hor ? Math.max(0, b.t - a.b + real, a.t - b.b + real) : Math.max(0, b.l - a.r, a.l - b.r);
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
const middle = (el) => { const r = rectOf(el); return { x: r.width / 2 - 1, y: r.height / 2 - 1 }; };
/** The lane after a step: the line it came along, just inside the thing. */
function laneIn(el, d, x, y) {
  const r = boxOf(el), w = r.r - r.l, h = r.b - r.t, clamp = (v, m) => Math.max(1, Math.min(m - 1, v));
  if (d === 'left' || d === 'right') return { x: d === 'right' ? Math.min(LANE, w / 2) : w - Math.min(LANE, w / 2), y: clamp(y - r.t, h) };
  return { x: clamp(x - r.l, w), y: d === 'down' ? Math.min(LANE, h / 2) : h - Math.min(LANE, h / 2) };
}

function next(from, d, at = cur, ln = lane) {
  const sc = at && scrollerOf(at), sx = at && scrollerOf(at, true), ver = d === 'up' || d === 'down', line = ver && at && lineOf(at);
  if (line) { const l = boxOf(line); from = { l: l.l, r: l.r, t: Math.min(from.t, l.t), b: Math.max(from.b, l.b) }; }
  const all = things(), lists = new Map(), grid = gridOf(at), a = grid && boxOf(at), l = grid && (ln || middle(at)), on = grid ? (ver ? a.l + l.x : a.t + l.y) : undefined;
  // up and down go on in this column: not into a list beside it, nor into the column of tabs
  const listOf = (el) => { const p = el.parentElement; if (!lists.has(p)) lists.set(p, scrollerOf(el)); return lists.get(p); };
  const aside = (el, b) => {
    const q = listOf(el);
    if (!sc && !q && !el.closest('.hub-tabs')) return false;
    const m = sc ? boxOf(sc) : from, o = q ? boxOf(q) : b;
    return o.r <= m.l + 2 || o.l >= m.r - 2;
  };
  // the foot of a card comes after all that is above it, also what is behind it now
  const foot = ver ? footOf(sc) : null, rest = foot ? sc.scrollHeight - sc.clientHeight - sc.scrollTop : 0, sunk = (el, b) => (foot && foot.contains(el) ? { ...b, t: b.t + rest, b: b.b + rest } : b), home = at ? sunk(at, from) : from;
  let best = null, low = Infinity;
  for (const el of all) {
    if (el === at || (at && (el.contains(at) || at.contains(el))) || (line && line.contains(el))) continue;
    const mine = !!((sc && sc.contains(el)) || (sx && sx.contains(el)));
    let b = mine ? sunk(el, boxOf(el)) : seen(el), far = 0;                                   // elsewhere what can be seen counts …
    if (!b) { b = atEdge(el); if (!b || !(b.r > b.l)) continue; far = (ver ? 40 : 9000) + Math.min(900, Math.max(0, b.far)) * 0.05; }   // … before what is scrolled away
    if (mine && ver) { const l = lineOf(el); if (l) b = boxOf(l); }
    if (mine && !ver && (b.t >= from.b || b.b <= from.t) && !seen(el)) continue;    // sideways never to something far up or down the list
    let c = cost(mine ? home : from, b, d, grid && grid === gridOf(el) ? on : undefined) + far;
    if (c === Infinity) continue;
    if ((sc || sx) && !mine) c += ver && sc ? 5000 : 60;                            // rather stay in the list: up and down to its very end
    if (c < low && !(ver && at && !mine && aside(el, b))) { low = c; best = el; }
  }
  // a row that has been broken: from the end of one line to the start of the next
  if (!ver && at && low >= ASIDE && !at._it) {
    const kin = [...at.parentElement.children].filter((e) => all.includes(e)), n = kin.includes(at) && kin[kin.indexOf(at) + (d === 'right' ? 1 : -1)];
    if (n && (d === 'right' ? boxOf(n).l < boxOf(at).l - 8 : boxOf(n).l > boxOf(at).l + 8)) return n;
  }
  return best && enter(best, at, all, sc);
}
/** Into a row of tabs or choices from outside: to the one that is open or chosen. */
function enter(el, at, all, sc = null) {
  const row = el.closest(ROWS);
  if (!row || (at && row.contains(at))) return el;
  const on = [...row.querySelectorAll(CHOSEN)].filter((e) => all.includes(e));
  return on.length === 1 && (seen(on[0]) || (sc && sc.contains(on[0]))) ? on[0] : el;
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
  if (place && !el.closest('.hub-tabs')) memory.set(placeKey, mark);         // back on this screen it is in it, not on the way out of it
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
    const a = rectOf(el), q = rectOf(sc), end = x ? q.right : floorOf(sc);
    const lo = x ? a.left - q.left : a.top - q.top, hi = (x ? a.right : a.bottom) - end, size = x ? q.width : end - q.top, own = x ? a.width : a.height;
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
    const near = all.filter((e) => seen(e)), body = near.filter((e) => !e.closest('.hub-tabs, .hub-head') && !shuts(e)), own = mark && mark.box && mark.box.isConnected ? body.filter((e) => mark.box.contains(e)) : [];
    el = nearest(own.length ? own : body.length ? body : near.length ? near : all, mark && mark.r);
    if (el) el = enter(el, null, all);
  }
  if (el) focus(el); else cur = null;
}

/** Where the ring starts in a place it comes to; `again`: a dialog that was opened from here has closed. */
function first(again) {
  const all = things(), act = document.activeElement, own = all.filter((e) => !e.closest('[role="tablist"], header') && !shuts(e)), open = all.filter((e) => e.getAttribute('aria-selected') === 'true'), was = memory.get(placeKey);
  const el = (again && recall(was, all)) || (place.first && place.first(all)) || (!again && all.find((e) => e.matches('[data-padfirst]'))) || recall(was, all) || (own.includes(act) && act) ||
    (again && was && nearest(own.filter(seen), was.r)) || (place.start && place.start(all)) ||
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
  let l = seize ? [['', seize.line]] : (place.legend && place.legend(cur)) || PadNav.usual();
  if (byKey) l = l.filter(([b]) => b !== 'rs');                   // the wheel scrolls, and the ring takes the list along
  const key = Pad.state.kind + byKey + UI.w + JSON.stringify(l);
  if (key === shownBar) return;
  shownBar = key;
  bar.innerHTML = l.map(([names, word, spare]) => '<span data-b="' + names + '"' + (spare ? ' data-spare' : '') + '>' + picsOf(String(names)) + '<b>' + word + '</b></span>').join('');
  fitBar();
}
/** The buttons of the line, or the keys that do the same here. */
function picsOf(names) {
  if (!byKey) return names.split(' ').map((n) => glyph(n)).join('');
  const held = !!(place && place.holds && place.holds()), KEY = { [Pad.ok]: 'Enter', [Pad.back]: 'Escape', square: held ? 'KeyR' : 'KeyM', triangle: 'Space', dpad: 'arrows', dpadx: 'arrowsx', l1: 'KeyQ', r1: 'KeyE', l2: 'KeyQ', r2: 'KeyE' };
  return (names === 'l2 r2' && !held && place && place.tabs ? keycap('ShiftLeft') : '') + names.split(' ').map((n) => keycap(KEY[n] || n)).join('');
}
const SPARE = ['[data-spare]', '[data-b="rs"]', '[data-b="dpad"]', '[data-b="l1 r1"]', '[data-b="l2 r2"]'];   // what a narrow line does without, the first first; a place marks its own with a third value in legend()
/** On a narrow phone closer together, and what then still does not fit goes. */
function fitBar() {
  const over = () => !!bar.lastElementChild && rectOf(bar.lastElementChild).right > rectOf(bar).right - parseFloat(getComputedStyle(bar).paddingRight) + 0.5;
  bar.classList.remove('slim');
  if (over()) {
    bar.classList.add('slim');
    for (const s of SPARE) { const e = over() && bar.querySelector(s); if (e) e.remove(); }
  }
  const q = bar.firstElementChild;
  document.body.classList.toggle('padfull', !!q && rectOf(q).left < rectOf(bar).left + parseFloat(getComputedStyle(bar).paddingLeft) + 52);   // no room beside it for the counter of frames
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
    if (q) { const above = from.b < q.t + 3, y = above ? q.t : floorOf(sc); d = above ? 'down' : 'up'; from = { l: from.l, r: from.r, t: above ? y - 2 : y + 1, b: above ? y - 1 : y + 2 }; }
  }
  const el = ahead(from, d);
  if (el) { go(el, d); return; }
  // The end of what is drawn, but not of the list: scroll on and look again. Only so far that the thing itself stays in sight, for there may be nothing but empty places behind it.
  const x = d === 'left' || d === 'right', back = d === 'left' || d === 'up', sc = scrollerOf(cur, x);
  const v = !x && cur._view?.scroller === sc ? cur._view : null, far = v && v.beyond(d);
  if (!sc || (v && !far)) return;       // (nothing lies behind the last thing of a tall 倉庫)
  const at = x ? sc.scrollLeft : sc.scrollTop, c = boxOf(cur), q = boxOf(sc), room = !here ? Infinity : x ? (back ? q.r - c.r : c.l - q.l) : back ? q.b - c.b : c.t - q.t;
  const by = Math.min((x ? sc.clientWidth : sc.clientHeight) * 0.5, Math.max(0, room)) * (back ? -1 : 1);
  if (x) sc.scrollLeft += by; else sc.scrollTop += by;
  if ((x ? sc.scrollLeft : sc.scrollTop) !== at) hunt = { d, n: 4 };
  else if (far) { sc.scrollTop += boxOf(v.gridEl).t + far.y * v.cell - (q.t + q.b) / 2; v.check(); const el1 = v.map.get(far.it); if (el1) go(el1, d); }      // over many empty rows
}

/** The next thing in a direction. Held up or down, the ring stops at the end of its list: only a new press leads out of it. */
function ahead(from, d) {
  const el = next(from, d), sc = el && (d === 'up' || d === 'down') ? scrollerOf(cur) : null;
  return sc && !sc.contains(el) && (dirN || (cur._view?.scroller === sc && cur._view.moreRows(d))) ? null : el;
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

/** The text field that is being written in: ○ leaves it (and puts the keyboard of a phone away) before it leaves anything else. */
const writing = () => { const a = document.activeElement; return a && a.tagName === 'INPUT' && typed(a) && !a.readOnly && rootEl && rootEl.contains(a) ? a : null; };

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
  if (byKey) { let d = ''; for (const c of down) if (ARROW[c]) d = ARROW[c]; return d; }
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
  if (!d) late = false;
  if (late) dir = d;
  else if (d !== dir) { dir = d; dirT = t + REP_FIRST; dirN = 0; if (d) { twinT = 0; step(d); } }
  else if (d && t >= dirT) { dirN++; dirT = t + (dirN > FAST_AFTER ? REP_FAST : REP_NEXT); step(d); }
  if (hunt) {                                                      // a list that is drawn as it scrolls
    const el = d && d !== hunt.d ? null : cur && cur.isConnected ? ahead(boxOf(cur), hunt.d) : null;
    if (el) { const d1 = hunt.d; hunt = null; go(el, d1); } else if (--hunt.n <= 0) hunt = null;
  }
  if (!(place.scroll && place.scroll(dt))) scrollBy(dt);
  if (Pad.anyHit()) barT = 0;
  for (const b of DIRS) Pad.take(b);                               // here they carry the ring, whatever the player has put on them for the raid
  const hit = !!Pad.anyHit();
  // what has just come up takes no press meant for what was there (main.js TAP_GUARD); who goes on pressing has not read it yet
  if (t < guardT || document.body.classList.contains('scr-fresh')) { if (hit && wary) guardT = Math.max(guardT, t + QUIET); Pad.takeAll(); return; }
  if (hit) pressN = frameN;
  const p = place, has = (b) => !!(p.press && p.press(cur, b));
  if (Pad.take(Pad.ok)) {
    if (t >= twinT) { rep = !!(cur && cur.closest('[data-padrep]')); okT = t + PRESS_FIRST; if (!has('ok')) press(cur); }
  } else if (rep && (Pad.held(Pad.ok) || (byKey && (down.has('Enter') || down.has('Space'))))) { if (t >= okT && cur && cur.isConnected && cur.closest('[data-padrep]')) { okT = t + PRESS_NEXT; press(cur); } } else rep = false;
  if (Pad.take(Pad.back) && !has('back')) { const f = writing(); if (f) f.blur(); else App.back(); }
  for (const b of OTHERS) if (Pad.hit(b) && has(b)) Pad.take(b);
  if (p === dialog && Pad.take('options')) App.back();             // the raid must not hear it: it would clear the dialog away unanswered
  const by = Pad.take('r1') ? 1 : Pad.take('l1') ? -1 : 0, sub = Pad.take('r2') ? 1 : Pad.take('l2') ? -1 : 0;
  if (by && !has(by > 0 ? 'r1' : 'l1')) turn(p.tabs ? p.tabs() : null, by);
  if (sub && !has(sub > 0 ? 'r2' : 'l2')) turn(subs(), sub);
}

// ------------------------------------------------------------------ the keyboard
const ARROW = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const TURNS = { KeyQ: -1, PageUp: -1, KeyE: 1, PageDown: 1 };
const MOD = /^(Control|Alt|Meta|Shift)/;

function setKeys(v) {
  if (byKey === v) return;
  byKey = v; barT = 0;
  if (!v) down.clear();
  document.body.classList.toggle('keynav', v);
  document.body.classList.toggle('nofocus', !v);                    // the mouse has taken over: where the ring was is not marked by the browser either, until Tab is pressed
  emit('keys_ring', { on: v });
}

/** The thing that has the focus, if the ring can lie around it: the keys go on from where the mouse or Tab has been. */
function focused(el) {
  const all = things();
  if (all.includes(el)) return el;
  const own = el && el.matches && el.matches(NOT) ? all.filter((e) => el.contains(e)) : [];
  return own.find((e) => e._it) || own[0] || null;
}

/** A key goes down: is it one for the menus? All others are left to those who listened before (input.js, screens.js, the dialogs). */
function key(e) {
  if (!ring || e.defaultPrevented || e.isTrusted === false) return false;
  const code = codeOf(e), t = performance.now();
  if (seize) {
    if ((e.ctrlKey || e.metaKey || e.altKey) && !MOD.test(code)) return false;
    if (e.repeat) return true;
    const { fn, keys } = seize;
    seize = null; guardT = t + SETTLE; barT = 0;
    down.add(code); dir = heldDir(); late = true;
    fn(keys && code !== 'Escape' ? code : '');
    return true;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const act = document.activeElement, field = typed(e.target) || typed(act) ? act : null, d = ARROW[code];
  if (field && (converting(e) || (d !== 'up' && d !== 'down'))) return false;                  // what is written stays with the field
  if (e.repeat) return byKey && !!place && (!!d || code === 'Enter' || code === 'Space');                          // held ones go on in update()
  const [p, el] = findPlace();
  if (!p || (p.busy && p.busy())) return false;
  const on = byKey, item = act && act._it && el.contains(act);
  if (p.shut && Keys.actionOf(code) === p.shut && !(p.holds && p.holds()) && !(on && (d || code === 'Enter' || code === 'Space'))) return false;   // what has opened it closes it (input.js), whatever key that is
  const start = () => { setKeys(true); return look(t); };
  if (d) {
    const from = on ? null : act;
    down.delete(code); down.add(code);
    if (!start()) return false;
    dir = d; dirT = t + REP_FIRST; dirN = 0; late = false; hunt = null; twinT = 0;
    if (!on) {                                                      // the first one shows the ring, and goes on from where the focus is
      const f = focused(from);
      if (!f || (!f._it && place.first && place.first(things()))) return true;             // where the screen itself has put the focus is no choice of the player's
      focus(f);
      if (f !== from) return true;
    }
    step(d); drawRing();
    return true;
  }
  const by = TURNS[code];
  if (by) {
    const held = p.holds && p.holds();
    if (p.tabs && !e.shiftKey && !held) { if (!on) { place = place || p; rootEl = rootEl || el; } turn(p.tabs(), by); return true; }
    if (!on && !p.press) return false;
    if (!start()) return false;
    if (!(place.press && place.press(cur, by > 0 ? 'r2' : 'l2'))) turn(subs(), by);
    return true;
  }
  if (!on && item && (code === 'Enter' || code === 'Space' || code === 'KeyM')) { if (!start()) return false; focus(act); }   // Tab has led to it
  if (!byKey) return !!(p.keys && p.keys(code, null, e));
  if (!look(t)) return false;
  if (place.keys && place.keys(code, cur, e)) { barT = 0; return true; }
  const has = (b) => !!(place.press && place.press(cur, b)), held = place.holds && place.holds();
  if (code === 'Escape') return !!held && has('back') ? true : place !== dialog && has('back');
  if (code !== 'Enter' && code !== 'Space') return false;
  if (!cur && !held) return false;
  down.add(code);
  if (t < guardT || document.body.classList.contains('scr-fresh')) { if (wary) guardT = Math.max(guardT, t + QUIET); return true; }
  if (t < twinT) return true;
  pressN = frameN; barT = 0;
  if (cur && cur._it && !held && (code === 'Space' || e.shiftKey)) { has(code === 'Space' ? 'triangle' : 'square'); return true; }
  rep = !!(cur && cur.closest('[data-padrep]')); okT = t + PRESS_FIRST;
  if (!has('ok')) press(cur);
  return true;
}

function listen() {
  window.addEventListener('keydown', (e) => { if (e.key === 'Tab') document.body.classList.remove('nofocus'); if (key(e) && e.cancelable) e.preventDefault(); }, true);
  window.addEventListener('keyup', (e) => {
    const code = codeOf(e);
    if (down.delete(code) && !ARROW[code] && e.cancelable) e.preventDefault();       // Space would press the button once more when it comes up
    if (e.key === 'Meta') down.clear();
  }, true);
  window.addEventListener('blur', () => down.clear());
  window.addEventListener('pointerdown', () => setKeys(false), { capture: true, passive: true });
  let way = 0, wayT = 0;                                                             // a mouse that is only touched, or a list that moves under it, is no hand
  window.addEventListener('pointermove', (e) => {
    if (!byKey || e.pointerType !== 'mouse') return;
    if (e.timeStamp - wayT > 250) way = 0;
    wayT = e.timeStamp; way += Math.abs(e.movementX) + Math.abs(e.movementY);
    if (way > 24) { way = 0; setKeys(false); }
  }, { capture: true, passive: true });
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

/** The place the player is in now, and the ring in it; false when there is none, or nobody who would need one. */
function look(t) {
  const act = Pad.state.used || byKey, back = act && !acted, [p, el] = act ? findPlace() : [null, null];
  acted = act;
  if (!p) {
    if (shown) { ringBox = ''; ring.classList.remove('on'); showBar(false); }
    place = null; rootEl = null; cur = null; hunt = null; rep = false; dir = act ? heldDir() : '';
    if (act && Pad.hit(Pad.buttonOf('pause'))) pressN = frameN;  // the dialog that comes now is the one asked for
    return false;
  }
  const k = p.key ? p.key() : '';
  if (p === place && k === placeKey && el !== rootEl && p !== dialog) { rootEl = el; refind(); }   // drawn anew: a card after its item has changed
  if (p !== place || el !== rootEl || k !== placeKey) {
    const again = place === dialog, asked = !wary;
    place = p; rootEl = el; placeKey = k; cur = null; mark = null; hunt = null; rep = false; barT = 0;
    dir = heldDir(); late = !!dir;
    wary = p === dialog && !back && frameN - pressN > 3;          // it came by itself: what the player asks for is there in the next frame
    if (p === dialog) { memory.delete(k); guardT = back ? 0 : t + (wary ? SURPRISE : SETTLE); }
    twinT = again && !back ? t + (asked ? TWIN : SURPRISE) : 0;   // under a dialog that came by itself lies something he has not chosen, and the ring goes there all the same
    if (!shown) showBar(true);
    first(again && p !== dialog);                                   // a dialog after another one is a new one: it says itself where the ring starts
    if (back && G.screen !== 'title') Pad.takeAll();             // taken up again after the finger or the mouse: the first press only shows the ring
  } else if (!(p.holds && p.holds())) {
    const a = document.activeElement;
    if (!cur || !cur.isConnected || (cur._it || null) !== (mark ? mark.it : null) || (!cur.disabled && !usable(cur))) refind();
    // busy for a moment, or for good; one more and one less keep the ring at their end: the next press must not do the opposite
    else if (cur.disabled && !cur.closest('[data-padrep]')) { if (!mark.off) mark.off = t; else if (t - mark.off > 600) refind(); }
    else if (a && a !== cur && a !== lastAct && a !== document.body && rootEl.contains(a) && a.matches(SEL) && usable(a)) focus(a);   // the screen has moved the focus itself
    if (cur && !cur.disabled && mark) mark.off = 0;
  }
  return true;
}

export const PadNav = {
  /**
   * A place that knows more about itself. `on()` gives its element while it is what the player sees, else null; the rest is
   * optional: key() a name under which the place of the ring is remembered; first(all) where to start, start(all) where when nothing is
   * remembered; press(el, button) for 'ok', 'back', 'square', 'l1' … → used?; move(dir, el) → used?; holds() something is in the hand: no
   * ring; scroll(dt) → used?; keys(code, el, event) → used?: a key that no button stands for (el: null while the mouse is in use); shut: the action whose key has opened the place and closes it; busy() no keys now; tabs() what L1 and R1 turn over; sub() a word for what L2 and R2 do; home() nowhere to go back to; frame()
   * once a frame; legend(el) [[buttons, word] …], or null for the usual one.
   */
  add(p) { places.push(p); return p; },

  init() {
    if (ring || typeof document === 'undefined') return;
    ring = document.createElement('div'); ring.id = 'padring'; ring.setAttribute('aria-hidden', 'true');
    bar = document.createElement('div'); bar.id = 'padbar'; bar.setAttribute('aria-hidden', 'true');
    document.body.append(ring, bar);
    listen();
    for (const ev of ['pad', 'pad_signs', 'pad_used', 'keys_used']) on(ev, () => { shownBar = ''; barT = 0; repaint(); });
  },

  /** Once a frame, after Pad.poll() and before the raid takes its presses. */
  update(dt, t = performance.now()) {
    if (!ring) return;
    frameN++;
    if (seize) {
      const { fn, el: from, until } = seize, b = Pad.anyHit(), gone = !!from && !visible(from);
      Pad.takeAll();
      if (!b && !gone && t < until) { if (shown) drawBar(t); return; }
      const keys = seize.keys;
      seize = null; guardT = t + SETTLE; barT = 0; dir = heldDir(); late = true;
      fn(gone || keys ? '' : b);
    }
    if (Pad.state.used) setKeys(false);
    if (!look(t)) return;
    const p = place;
    buttons(t, dt);
    if (place !== p || !rootEl.isConnected) return;
    if (p.frame) p.frame(dt);
    // when the press has hidden the thing, its place and the focus it has given away are what refind() goes by
    const here = !!cur && visible(cur);
    if (here && mark) mark.r = boxOf(cur);
    if (here || !cur) lastAct = document.activeElement;
    drawRing(); drawBar(t);
  },

  /** The usual line at the foot. */
  usual() {
    if (writing()) return [[Pad.back, '入力を終える']];
    const l = [], sub = place && place.sub ? place.sub() : '';
    if (cur) l.push(cur.type === 'range' ? ['dpadx', '調整'] : [Pad.ok, typed(cur) && !cur.readOnly ? '入力' : '決定']);
    if (!(place && place.home && place.home())) l.push([Pad.back, '戻る']);
    if (place && place.tabs) l.push(['l1 r1', 'タブ']);
    const row = !sub && rootEl ? subs() : [], stick = rootEl && (rootEl.dataset.padstick || (scrollBox() ? 'スクロール' : ''));
    if (sub || row.length) l.push(['l2 r2', sub || row[0].parentElement.dataset.padtabs || '切り替え']);   // data-padtabs="…", data-padstick="…": the words of a place of its own
    if (stick) l.push(['rs', stick]);
    return l;
  },

  /**
   * The next button pressed goes to fn(name) and does nothing else; '' when none was pressed within `ms`, when another question comes (the same one calls it off) or
   * when `el`, where it is asked, is gone from the screen. `line`: what the foot says until then. `keys`: a key is asked for (its code; Esc: '').
   */
  capture(fn, { ms = 6000, el = null, line = '', keys = false } = {}) {
    const old = seize;
    seize = null; barT = 0;
    if (old) old.fn('');
    if (old && el && old.el === el) return;                          // asked at the same button once more: called off
    seize = { fn, el, line, keys, until: performance.now() + ms };
  },

  /** Is there anything for the right stick? */
  scrollable: () => !!rootEl && !!scrollBox(),

  /** The keyboard carries the ring. */
  get byKey() { return byKey; },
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
