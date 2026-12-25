// FOGLINE: 合図, what the people of a raid with others call out to each other (docs/SYSTEMS.md §18): eight words of ours and no others; what travels is a number.
//   words    which there are, which one fits what I look at, and what place each means: without the page, so that tests/calls.test.mjs can ask
//   hands    a field of two by four beside the button for a finger, a ring round the middle for key and controller: every word at the same place in both, always
//   marks    what a call leaves behind for a moment: its sign in the world, at the edge of the picture and on the chart
//   others   the line in the feed, the word at his name (js/ui/matesui.js), and in the menu a switch for each of them
// It is a radio and not a voice: no enemy hears it, and nothing is learned by it. hud.js begins this for a raid with others in it and asks nothing of it in any other: who plays alone
// has not one element of it, no key, no listener and no work.
// Whoever has called, it comes as the event 'call' (js/core/events.js): js/net/coraid.js carries mine away and brings those of the others, js/raid/present.js makes them heard and felt.
// Where there is no line at all (the scenes of the tests) everything here works by itself. Names are what other people typed: text, never markup.
import { emit, on } from '../core/events.js';
import { Input } from '../core/input.js';
import { lay } from '../core/scale.js';
import { clamp, esc } from '../core/util.js';
import { TILE } from '../config.js';
import { Mates, badge, callName, put, seatCol, seatNo } from './matesui.js';
import { nm as nameHTML } from './dialog.js';
import { sign } from './padglyph.js';

/* ------------------------------------------------------------------------------------------------ words */
/** Their places in this list are the numbers on the line (js/net/codec.js) and never change. at: it means a place and leaves a mark there; bad: danger, which sounds and feels like one. */
export const CALLS = Object.freeze([
  { word: 'ここへ', at: true }, { word: '敵だ', at: true, bad: true }, { word: '待て' }, { word: '行こう' },
  { word: '助けて', at: true, bad: true }, { word: '物資がある', at: true }, { word: '了解' }, { word: 'ありがとう' },
]);
const HERE = 0, FOE = 1, HELP = 4, LOOT = 5;
/** Round the ring, clockwise from the top: the right half is the right column of the field from above, the left half the left column from below. Hands learn places: it never changes either. */
export const ROUND = Object.freeze([FOE, HELP, HERE, LOOT, 7, 6, 3, 2]);

const REACH = 12 * TILE, NEAR = 2.5 * TILE;               // px of the world: how far a place can be away from me; an enemy who stands so near to the line of my gun is meant
const SHORT = 10;                                         // … by which a place keeps in front of a wall
const HOLDS = new Set(['container', 'corpse', 'ground', 'cache']);

/** What I stand at and could search, null: nothing. */
const lootAt = (raid) => { const t = raid.interactTarget; return t && HOLDS.has(t.type) ? t.obj : null; };
/** Is there anything left in it, as far as I know? */
const worth = (o) => { const g = o.loot || o.grid; return !g || g.items.length > 0 || (!o.loot && !o.searched); };

/** The enemy I see who stands nearest to the line of my gun, at any distance: what the eye has can be named. */
export function foeInLine(raid) {
  const p = raid.player, c = Math.cos(p.aim), s = Math.sin(p.aim);
  let best = null, least = Infinity;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer || !raid.hostile(p, a)) continue;
    const dx = a.x - p.x, dy = a.y - p.y, along = dx * c + dy * s, off = along > 0 ? Math.abs(dx * s - dy * c) : Math.hypot(dx, dy);
    if (off <= NEAR && off + along * 0.1 < least) { least = off + along * 0.1; best = a; }
  }
  return best;
}

/** Where the gun points: at the cursor of a mouse, else as far as a call reaches, and never behind the first wall in the way. */
function gunPoint(raid) {
  const p = raid.player, m = Input.state.mouse;
  let far = REACH;
  if (m.active) { const [x, y] = raid.screenToWorld(m.x, m.y); far = Math.min(far, Math.hypot(x - p.x, y - p.y)); }
  const c = Math.cos(p.aim), s = Math.sin(p.aim), wall = raid.map.rayBullet(p.x, p.y, p.x + c * far, p.y + s * far, p.x, p.y, true);
  if (wall.hit) far = Math.max(0, far * wall.t - SHORT);
  return { x: p.x + c * far, y: p.y + s * far };
}

/** The place that a call means. Of those without one it is where I stand. On the ground nobody points with a gun: ここへ is where he lies. */
export function placeOf(raid, kind) {
  const p = raid.player, o = kind === FOE ? foeInLine(raid) : kind === LOOT ? lootAt(raid) : null;
  if (o) return { x: o.x, y: o.y };
  return kind === FOE || kind === LOOT || (kind === HERE && !p.down) ? gunPoint(raid) : { x: p.x, y: p.y };
}

/** What a short press says: the call that fits what I look at. */
export function fitting(raid) {
  if (raid.player.down) return HELP;
  if (foeInLine(raid)) return FOE;
  const o = lootAt(raid);
  return o && worth(o) ? LOOT : HERE;
}

/** Can anybody hear me? Not when I am dead or out, nor while my line is cut, nor when all the others are gone. */
export const canCall = (raid) => raid.state === 'play' && !raid.player.dead && (!raid.line || raid.line.state === 'ok') && raid.party.some((a) => a.remote && !a.dead && !a.left);

/* ------------------------------------------------------------------------------------------------ signs, our own drawings */
const SIGNS = [
  '<path d="M12 21.6c-4.5-5.2-6.8-8.7-6.8-11.7a6.8 6.8 0 0 1 13.6 0c0 3-2.3 6.5-6.8 11.7z"/><circle cx="12" cy="9.8" r="2.3"/>',
  '<path d="M12 3v11.4" stroke-width="3.4"/><path d="M12 20.4v.1" stroke-width="3.8"/>',
  '<path d="M8 12.6V6.1a1.4 1.4 0 0 1 2.8 0V4.6a1.4 1.4 0 0 1 2.8 0v1.5a1.4 1.4 0 0 1 2.8 0v2.4a1.4 1.4 0 0 1 2.8 0v6.3c0 4-2.5 6.6-6 6.6-2.7 0-4.4-1.2-5.6-3.6l-2.4-4.7a1.4 1.4 0 0 1 2.4-1.4z"/>' +
    '<path d="M10.8 6.1v5M13.6 6.1v5M16.4 8.5v2.8" stroke-width="1.5"/>',
  '<path d="M4.6 5 11.4 12l-6.8 7"/><path d="M12.4 5l6.8 7-6.8 7"/>',
  '<path d="M12 4v16M4 12h16" stroke-width="4"/>',
  '<path d="M4 8.4 12 4l8 4.4v7.8L12 20.6l-8-4.4z"/><path d="M4 8.4l8 4.4 8-4.4M12 12.8v7.8"/>',
  '<path d="M4.4 12.9l5 5L19.8 7"/>',
  '<path d="M12 20.4C6.6 16.2 3.8 13.2 3.8 9.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8.2 2.3c0 3.6-2.8 6.6-8.2 10.8z"/>',
];
const signOf = (kind) => '<svg class="ca-s" viewBox="0 0 24 24" aria-hidden="true">' + SIGNS[kind] + '</svg>';

/* ------------------------------------------------------------------------------------------------ state */
const AGAIN = 1.5;                                        // s between two calls of mine
const HOLD = 220;                                         // ms: a key held longer opens the ring, a shorter press says what fits
const OPEN = 4;                                           // s the field stays when nobody chooses
const LEAN = 0.42, LEAN_OFF = 0.3;                        // how far mouse or stick have to go to choose a word, and how far back to let go of it
const REST = 220;                                         // ms a word stays chosen when the stick springs back: thumb and finger let go together, never quite
const LASTS = 8, MINE = 2, ALL = 6;                       // s a mark stays; how many one of us can have, and all of us
let raid = null, env = null, el = null, offs = [];
let wait = 0;                                             // s until I may call again
let held = 0;                                             // ms at which the key went down, 0: it is up, or this press has done what it had to
let choice = -1, letT = 0;                                // which word round the ring is chosen, and since when (ms) nothing points at it any more
let openT = 0, over = false, again = false;               // s until the field closes, 0: a finger is on it; has that finger left the button yet; was the field open when it came down
let turn = 0;                                             // rad from the upright at which the outer words of the ring give way to the inner ones
let lineT = 0, glass = false;                             // s until the last line of a call is gone; do these lines let through who stands under them
let menu = null;                                          // the dialog that was open last: has it been looked at
const cells = ROUND.map(() => ({ x: 0, y: 0, w: 0, h: 0, thru: false }));   // the words as they lie now, in px of the page; thru: something that matters is under it
const area = { x: 0, y: 0, w: 0, h: 0 };                  // … and all of the field
let picW = 0, picH = 0;                                   // the size of the picture they were laid out for
let marks = [];                                           // the oldest first
const hands = { field: false, ring: false };              // what Input gets (lendCalls)

const now = () => performance.now();
const div = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const button = () => Input.getLayout().buttons.call;

/** Out with it, if I may: the line, the sound and my own mark hang on the event. */
function say(kind) {
  if (wait > 0 || !canCall(raid)) { Input.haptic('error'); return false; }
  wait = AGAIN;
  emit('call', { a: raid.player, kind, ...placeOf(raid, kind) });
  return true;
}

/* ------------------------------------------------------------------------------------------------ hands: where the words lie */
const SIZES = [[104, 54], [96, 50], [88, 48]];            // px of a word in the field: the largest that is not much farther from the button …
const SMALL = [[88, 46], [80, 46], [72, 48], [72, 44], [88, 42], [88, 40], [62, 44], [62, 38]];      // … and where none of them has room between clock, runner and sticks (a phone 360 px across or 320 high), the first of these that has
const GAP = 4, EDGE = 4;                                  // px between two words; from the edge of the picture
const MID = 28, ROUNDME = 60, BESIDE = 100;               // half the middle of the picture, where I stand; round that, where it is better not to lie; how far from the button is still beside it
/**
 * Where the field lies, → { x, y, w, h } of its first word: as near to the button as it goes. bad(x, y, hw, hh): what a box there would cover that must stay free (0: nothing);
 * cost(x, y, hw, hh): px of a longer way that it is worth to cover nothing else.
 */
export function fieldAt(w, h, safe, btn, bad, cost) {
  const step = Math.min(w, h) < 400 ? 2 : 4;              // px between two places that are tried: where it is narrow every one counts
  let best = null, least = Infinity;
  const look = ([cw, ch], more, reach, weigh = false) => {
    const hw = cw + GAP / 2, hh = 2 * ch + GAP * 1.5, y1 = Math.min(h - safe.b - EDGE - hh, btn.y + reach + hh), x1 = Math.max(safe.l + EDGE + hw, btn.x - reach - hw);
    for (let y = safe.t + EDGE + hh; y <= y1; y += step) for (let x = w - safe.r - EDGE - hw; x >= x1; x -= step) {
      const way = Math.hypot(x - btn.x, y - btn.y);
      if (way + more >= least) continue;
      const b = bad(x, y, hw, hh);
      if (b && !weigh) continue;
      const sum = way + more + b * 1000 + cost(x, y, hw, hh);
      if (sum < least) { least = sum; best = { x: x - hw, y: y - hh, w: cw, h: ch }; }
    }
  };
  SIZES.forEach((s, i) => look(s, i * 22, BESIDE));
  for (const s of SMALL) if (!best) look(s, 0, BESIDE);
  if (!best) [...SIZES, ...SMALL].forEach((s, i) => look(s, i * 8, Infinity));      // farther away then: a longer way for the thumb is better than words over the clock
  if (!best) for (const s of SMALL) look(s, 0, BESIDE, true);                       // nowhere at all: where it covers the least of what matters
  return best;
}

const apart = (x, y, hw, hh, px, py) => Math.hypot(Math.max(0, Math.abs(x - px) - hw), Math.max(0, Math.abs(y - py) - hh));      // px between a box and a point
const inRing = (b, x, y, hw, hh, m) => apart(x, y, hw, hh, b.x, b.y) < b.r + m;
/** The field: never over the middle of the picture, a stick, the clock, the ring of an exit or the card of whoever lies there; rather not close round me, nor over the button itself, the list of the others and the other buttons. */
function layField() {
  const L = Input.getLayout(), { w, h, buttons: B, hints } = L, cam = env.camera(raid), p = raid.player, px = (p.x - cam.x) * cam.zoom + cam.vw / 2, py = (p.y - cam.y) * cam.zoom + cam.vh / 2;
  const bad = (x, y, hw, hh) => (Math.abs(x - w / 2) < hw + MID && Math.abs(y - h / 2) < hh + MID ? 4 : 0) + (inRing(hints.move, x, y, hw, hh, 2) ? 3 : 0) + (inRing(hints.aim, x, y, hw, hh, 2) ? 3 : 0) + env.solid(x, y, hw, hh) * 2;
  const cost = (x, y, hw, hh) => {
    const me = apart(x, y, hw, hh, px, py);
    let n = env.aside(x, y, hw, hh) * 24 + Math.max(0, ROUNDME - me) + (me < MID ? 90 : 0);
    for (const k in B) if (B[k].visible && inRing(B[k], x, y, hw, hh, 2)) n += k === 'call' ? 400 : 12;
    return n;
  };
  const f = fieldAt(w, h, L.safe, B.call, bad, cost);
  cells.forEach((c, i) => { const row = i < 4 ? i : 7 - i; c.w = f.w; c.h = f.h; c.x = Math.round(f.x) + (i < 4 ? f.w + GAP : 0); c.y = Math.round(f.y) + row * (f.h + GAP); });
  Object.assign(area, { x: cells[7].x, y: cells[7].y, w: 2 * f.w + GAP, h: 4 * f.h + 3 * GAP });
}

/** Does a word lie over something that must stay free? */
const blocks = (c) => env.solid(c.x + c.w / 2, c.y + c.h / 2, c.w / 2, c.h / 2) > 0;
/** The ring: a circle where there is room between the clock and what stands at the foot of the picture, a flat one where there is not. */
function layRing() {
  const { w, h, safe } = Input.getLayout(), cx = w / 2, cy = h / 2, side = cx - Math.max(safe.l, safe.r) - 6;
  const room = Math.max(66, Math.min(cy - env.free.tcB, env.free.wpT - cy, 170) - 6), ch = room < 90 ? 30 : 38, cw = Math.min(132, side - MID - 4);
  const y1 = room - ch / 2, r = y1 / 0.92, x1 = Math.max(0.38 * r, cw / 2 + 3), y2 = clamp(0.38 * r, ch / 2 + 2, y1 - ch - 4), x2 = clamp(Math.sqrt(Math.max(0, r * r - y2 * y2)), cw / 2 + MID + 4, side - cw / 2);
  turn = (Math.atan2(x1, y1) + Math.atan2(x2, y2)) / 2;
  cells.forEach((c, i) => {
    const outer = i % 4 === 0 || i % 4 === 3, x = (outer ? x1 : x2) * (i < 4 ? 1 : -1), y = (outer ? y1 : y2) * (i < 2 || i > 5 ? -1 : 1);
    Object.assign(c, { x: Math.round(cx + x - cw / 2), y: Math.round(cy + y - ch / 2), w: Math.round(cw), h: ch });
    for (const d = i < 4 ? 2 : -2; blocks(c) && Math.abs(c.x + c.w / 2 - cx) + c.w / 2 < side; c.x += d);      // the ring of an exit stands in there as well: they make way for it
  });
  el.hub.style.left = cx + 'px'; el.hub.style.top = cy + 'px';
}

function layWords() {
  ({ vw: picW, vh: picH } = env.camera(raid));
  if (hands.field) layField(); else layRing();
  cells.forEach((c, i) => Object.assign(el.words[i].style, { left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px' }));
  el.box.className = 'ca-box on ' + (hands.field ? 'field' : 'ring') + (cells[0].w < 88 || cells[0].h < 48 ? ' small' : '') + (cells[0].w < 70 ? ' tiny' : '') + (Input.state.pad ? ' pad' : '');
}
function open(as) {
  hands.field = as === 'field'; hands.ring = as === 'ring';
  layWords();
  env.root.classList.add('calling');
  choose(-1); lean(0, 0);
}
function shut() {
  if (!hands.field && !hands.ring) return;
  hands.field = hands.ring = false;
  choose(-1);
  el.box.classList.remove('on');
  env.root.classList.remove('calling');
}
function choose(i) {
  letT = 0;
  if (i === choice) return;
  if (choice >= 0) el.words[choice].classList.remove('at');
  if (i >= 0) el.words[i].classList.add('at');
  choice = i;
}
/** The word at (x, y), and a little around the field: a thumb is thicker than what it aims at. */
function wordAt(x, y) {
  if (x < area.x - 6 || x > area.x + area.w + 6 || y < area.y - 6 || y > area.y + area.h + 6) return -1;
  const row = clamp(Math.floor((y - area.y) / (area.h + GAP) * 4), 0, 3);
  return x > area.x + area.w / 2 ? row : 7 - row;
}
/** What stands in the middle of the ring leans as mouse or stick do. */
function lean(x, y) { el.dot.style.transform = 'translate(' + (x * 21).toFixed(1) + 'px,' + (y * 21).toFixed(1) + 'px)'; }

Object.assign(hands, {
  press() {
    if (!canCall(raid)) return false;
    again = hands.field; over = false; openT = 0;
    if (!again) open('field');
    return true;
  },
  at: (x, y) => wordAt(x, y) >= 0,
  slide(x, y) {
    if (!hands.field) return;                    // closed under this finger: another one has said it, or the line is cut
    const b = button();
    openT = 0;
    if (!over && Math.hypot(x - b.x, y - b.y) <= b.r + 4) return;       // still on the button, even where a word lies over it
    over = true;
    const i = wordAt(x, y);
    if (i !== choice && i >= 0) Input.haptic('tick');
    choose(i);
  },
  drop(x, y) {
    let said = false;
    if (!hands.field) return said;
    if (over) { hands.slide(x, y); said = choice >= 0 && say(ROUND[choice]); if (said || choice < 0) shut(); } else if (again) shut();
    openT = OPEN; over = true; choose(-1);       // (whoever comes now comes down on a word; one that came too early may be tried again)
    return said;
  },
  hold() { if (canCall(raid)) { held = now(); shut(); } else Input.haptic('error'); },
  release() {
    if (hands.ring) { if (choice >= 0) say(ROUND[choice]); shut(); } else if (held) say(fitting(raid));
    held = 0;
  },
  lean(x, y) {
    const m = Math.hypot(x, y);
    lean(x / Math.max(1, m), y / Math.max(1, m));
    if (m < LEAN) { if (choice >= 0 && m < LEAN_OFF) letT = letT || now(); return; }
    const outer = Math.atan2(Math.abs(x), Math.abs(y)) < turn, i = y < 0 ? (outer ? 0 : 1) : outer ? 3 : 2;
    choose(x > 0 ? i : 7 - i);
  },
  pick(i) { if (held) { say(ROUND[i]); hands.off(); } },
  off() { held = 0; shut(); },
});

/** A word lets through what has come under it: somebody who may shoot, me, the crosshair, a countdown that has begun since. */
function seeThrough() {
  const m = Input.state.mouse, mx = lay(m.x), my = lay(m.y), who = raid.actors.filter((a) => a === raid.player || (a.seenByPlayer && !a.dead && a.kind !== 'player'));
  cells.forEach((c, i) => {
    const x1 = c.x + c.w, y1 = c.y + c.h, more = c.thru ? 14 : 8;
    const t = who.some((a) => env.standsAt(a, c.x, c.y, x1, y1, more)) || (m.active && !Input.state.pad && mx > c.x - more && mx < x1 + more && my > c.y - more && my < y1 + more) || blocks(c);
    if (t !== c.thru) { c.thru = t; el.words[i].classList.toggle('thru', t); }
  });
}

/* ------------------------------------------------------------------------------------------------ marks */
const R = 17, TIP = 8;                                    // half the size of a sign in its ring; px of the tip between it and the place
const LIFT = [3, 14, 0, 0, 20, 15];                       // px of the world that the tip keeps from the place, by kind: an enemy and a box are not covered
const SIDES = [0, 90, -90, 180, 45, -45, 135].map((d) => ({ x: Math.sin(d * Math.PI / 180), y: -Math.cos(d * Math.PI / 180), tip: 'rotate(' + d + 'deg)' }));      // over it, beside it, under it, across a corner (not that of the number)
const AWAY = 26;                                          // px farther off, where it finds no side close to the place
const LOOK = 0.2;                                         // s between two looks for a better side
const EMPTY = 0.6;                                        // s in which a mark goes
const PIN = 13, STEM = 18, LOW = 32;                      // on the chart: px from the middle of a sign to its rim, to the place under it, and how near to the upper edge that has to be for the sign to stand below

/** a means (x, y): the mark of it. The same word of the same person moves; whoever has two already loses the one that has the least time left, and so do all of us with the seventh. */
function leave(a, kind, x, y) {
  const least = (list) => list.reduce((m, o) => (o.t < m.t ? o : m)), his = marks.filter((m) => m.a === a), same = his.find((m) => m.kind === kind);
  if (same) drop(same); else if (his.length >= MINE) drop(least(his));
  if (marks.length >= ALL) drop(least(marks));
  const me = a === raid.player, col = seatCol(a), bad = CALLS[kind].bad ? ' bad' : '', sign = '<b class="ca-r' + bad + '">' + signOf(kind) + '</b>';
  const m = { a, kind, spot: kind === HELP ? a : { x, y }, t: LASTS, lay: false, side: 0, tip: -1, lookT: 0, dim: null, on: null, out: false, sx: 0, sy: 0, pin: null, dot: null };
  m.el = div('ca-mark', '<div><u></u>' + sign + badge(a) + '</div>');
  m.el.style.setProperty('--seat', col);
  env.under.append(m.el);
  if (kind !== HELP) {      // whoever asks for help has a pin and a dot of his own already: they get the sign
    m.pin = Mates.addPin(m.spot, sign, col);
    m.dot = div('ca-dot', '<div>' + sign + '</div>'); m.dot.style.setProperty('--seat', col);
    (marks.findLast((o) => o.dot)?.dot || env.view.firstChild).after(m.dot);      // on the chart itself, over the older ones and below everybody who is on it
  } else if (!me) Mates.sos(a, true);
  marks.push(m);
}
function drop(m) {
  marks = marks.filter((o) => o !== m);
  m.el.remove();
  if (m.pin) Mates.dropPin(m.pin);
  if (m.dot) m.dot.remove();
  if (m.kind === HELP && m.a !== raid.player) Mates.sos(m.a, false);
}

function age(dt) {
  for (const m of marks) {
    const a = m.a;
    if (m.lookT > 0) m.lookT -= dt;
    if (m.kind === HELP && a.down && !a.dead && !a.left) { m.lay = true; m.t = LASTS; continue; }       // as long as he lies there
    m.t = m.kind === HELP && (m.lay || a.dead || a.left) ? 0 : m.t - dt;
    if (m.t <= 0) drop(m); else if (m.t < EMPTY && !m.out) { m.out = true; m.el.classList.add('out'); }
  }
}

/** How much a sign at (x, y) would cover of what matters more, 0: nothing. */
function costAt(m, x, y, cam) {
  const p = raid.player, mouse = Input.state.mouse, z = cam.zoom, { sL, sR } = env.free;
  if (x < Math.max(0, sL) + R || y < R || x > Math.min(cam.vw, sR) - R || y > cam.vh - R) return 9;      // (nor under the camera of a phone on its side)
  if (env.control(x, y, R, R) || env.words(x, y, R, R) || env.hidden(x, y, R, R)) return 6;
  if (Mates.covers(x, y, R, R)) return 5;
  if (mouse.active && Math.abs(lay(mouse.x) - x) < R + 18 && Math.abs(lay(mouse.y) - y) < R + 18) return 4;
  if (Math.hypot((p.x - cam.x) * z + cam.vw / 2 - x, (p.y - cam.y) * z + cam.vh / 2 - y) < R + 15 * z) return 3;
  for (const o of marks) { if (o === m) break; if (o.on && Math.abs(o.sx - x) < 2 * R + 2 && Math.abs(o.sy - y) < 2 * R + 2) return 3; }
  return 0;
}
/** After each drawn frame, with the camera that drew it: a sign stands still at its place, on the side of it where it covers nothing. */
function drawn(cam, live) {
  const z = cam.zoom;
  for (const m of marks) {
    const x = (m.spot.x - cam.x) * z + cam.vw / 2, y = (m.spot.y - cam.y) * z + cam.vh / 2, off = R + TIP + (m.kind === HELP && m.a.down ? 34 : LIFT[m.kind]) * z;
    const yes = live && !(m.pin ? m.pin.pinOn : Mates.pinned(m.a)) && x > 0 && y > 0 && x < cam.vw && y < cam.vh;
    if (yes) {
      const n = SIDES.length, sideOf = (k) => SIDES[k % n], offOf = (k) => off + (k < n ? 0 : AWAY), at = (k) => costAt(m, x + sideOf(k).x * offOf(k), y + sideOf(k).y * offOf(k), cam);
      let cost = at(m.side);
      if (cost > 0 && m.lookT <= 0) {
        m.lookT = LOOK;
        for (let k = 0; k < 2 * n && cost > 0; k++) { const c = at(k); if (c < cost) { cost = c; m.side = k; } }
      }
      const side = sideOf(m.side), dim = cost > 0;
      put(m.el, m.sx = Math.round(x + side.x * offOf(m.side)), m.sy = Math.round(y + side.y * offOf(m.side)));
      if (m.side !== m.tip) { m.tip = m.side; m.el.querySelector('u').style.transform = side.tip; }
      if (dim !== m.dim) { m.dim = dim; m.el.classList.toggle('dim', dim); }
    }
    if (yes !== m.on) { m.on = yes; m.el.classList.toggle('on', yes); }
  }
}

/* ------------------------------------------------------------------------------------------------ the others */
const LINE = 5;                                           // s that a line of the feed stands, until it has faded (hud.js)
/** On a low or an upright picture the lines of the feed run down its middle, above me: as long as somebody is drawn under them, those of the calls let him through. */
function clearLines(dt) {
  if (lineT <= 0) return;
  lineT -= dt;
  const t = lineT > 0 && raid.actors.some((a) => a !== raid.player && a.seenByPlayer && !a.dead && env.underFeed(a));
  if (t !== glass) { glass = t; env.feed.classList.toggle('thru', t); }
}
/** Somebody has called, I or one of the others: the line, the word at his name, the mark. (The bus has the events of every raid of this process: only ours count.) */
function heard({ a, kind, x, y }) {
  const c = CALLS[kind], me = a === raid.player;
  if (!c || !raid.party.includes(a)) return;
  env.said(seatNo(a), 'mt-ln ca-ln', badge(a), '<span style="--seat:' + seatCol(a) + '"><bdi class="nb">' + (me ? '自分' : esc(callName(a))) + '</bdi>：' + nameHTML(c.word) + '</span>');
  lineT = LINE;
  if (!me) Mates.say(a, c.word);
  if (c.at) leave(a, kind, x, y);
}

/** A row for each of them in the menu (メニュー, js/main.js), which is built anew whenever it opens: his calls, on or off. */
function rows() {
  const dlg = env.modal.firstElementChild;
  if (dlg === menu) return;
  menu = dlg;
  const line = raid.line;                        // (its own: the raid may end while the menu is still there)
  if (!dlg || !line?.hears || dlg.querySelector('.dlg-title')?.textContent !== 'メニュー') return;
  const list = div('ca-hush');
  for (const a of raid.party) {
    if (!a.remote) continue;
    const id = 'ca-hush' + seatNo(a), row = div('st-row', '<span class="st-lab" id="' + id + '"><span>' + badge(a) + '<bdi>' + esc(callName(a)) + '</bdi><span>の合図</span></span></span>' +
      '<button class="st-tog" type="button" role="switch" aria-labelledby="' + id + '"><i></i></button>');
    const sw = row.lastChild, show = () => sw.setAttribute('aria-checked', String(line.hears(a)));
    sw.addEventListener('click', () => { if (!line.hears(a, !line.hears(a))) for (const m of marks) if (m.a === a) drop(m); show(); });      // what stands there of him goes with it
    show();
    list.append(row);
  }
  dlg.classList.add('ca-menu');
  dlg.querySelector('.dlg-body').append(list);
}

/* ------------------------------------------------------------------------------------------------ what hud.js calls */
export const Calls = {
  /**
   * A raid with others in it begins, after Mates. e: what the HUD lends, as there, and { modal (the element of the dialogs), solid(x, y, hw, hh): how much is there that the field must not cover,
   * aside(x, y, hw, hh): … and what it rather should not: how many of these, hidden(x, y, hw, hh): is there a card that a sign would lie under, said(seat, cls, picture, html): the line of what he said last, feed: the element these lines stand in,
   * underFeed(actor): is he drawn under them }.
   */
  begin(r, e) {
    this.end();
    raid = r; env = e;
    const box = div('ca-box', '<i class="ca-hub"><i></i></i>' + ROUND.map((k, i) => '<span class="ca-w' + (CALLS[k].bad ? ' bad' : '') + '"><b class="num">' + (i + 1) + '</b>' + signOf(k) + '<em>' + CALLS[k].word + '</em></span>').join(''));
    box.setAttribute('aria-hidden', 'true');
    el = { box, hub: box.firstChild, dot: box.firstChild.firstChild, words: [...box.querySelectorAll('.ca-w')], key: document.createElement('span') };
    env.root.append(box);
    el.key.className = 'ca-key'; el.key.innerHTML = sign('do:call') + '<b>合図</b><b>' + CALLS[HELP].word + '</b>';      // with a keyboard, beside the other keys; whoever lies there reads what a short press says
    env.root.querySelector('.hud-keys').append(el.key);
    wait = held = openT = letT = lineT = 0; choice = -1; over = true; glass = false; menu = null; marks = [];
    for (const c of cells) c.thru = false;
    offs = [on('call', heard)];
    Mates.onDrawn(drawn);
    Input.lendCalls(hands);
  },

  end() {
    if (!raid) return;
    Input.lendCalls(null);
    for (const m of [...marks]) drop(m);
    for (const f of offs) f();
    env.root.classList.remove('calling'); env.feed.classList.remove('thru');
    el.box.remove(); el.key.remove();
    raid = env = el = null; offs = [];
  },

  /** Per frame, dt s. */
  update(dt) {
    const can = canCall(raid), t = now();
    if (wait > 0) wait -= dt;
    if (!can && (held || hands.field || hands.ring)) hands.off();
    if (held && !hands.ring && t - held >= HOLD) open('ring');
    if (letT && t - letT > REST) choose(-1);
    if (hands.field && openT > 0 && (openT -= dt) <= 0) shut();
    if (hands.field || hands.ring) {
      const { vw, vh } = env.camera(raid);
      // the phone has been turned, and the new picture has been drawn once: there they go where they belong, not over a stick nor out of it; and under a finger that was on them may lie another word now
      if (vw !== picW || vh !== picH) { if (hands.field && over && !openT) shut(); else layWords(); }
      el.box.classList.toggle('wait', wait > 0); seeThrough();
    }
    Input.setButton('call', { enabled: can && wait <= 0, active: hands.field });
    age(dt);
    clearLines(dt);
    rows();
  },

  /** Does a box of half size hw × hh at (x, y) lie on a word that is open? Pins and names make way for them. */
  covers: (x, y, hw, hh) => (hands.field || hands.ring) && cells.some((c) => x + hw > c.x - 2 && x - hw < c.x + c.w + 2 && y + hh > c.y - 2 && y - hh < c.y + c.h + 2),

  /** The middles of the signs on a chart of k px for a px of the world, cw px across, for its names to keep clear of them; and what tells that there are others now. */
  spots(k, cw) { return marks.filter((m) => m.dot).map((m) => { const y = m.spot.y * k; return { x: clamp(m.spot.x * k, PIN, cw - PIN), y: y + (y < LOW ? STEM : -STEM) }; }); },
  get sig() { let s = ''; for (const m of marks) if (m.dot) s += '|' + Math.round(m.spot.x) + ',' + Math.round(m.spot.y); return s; },
  /** The marks on the chart: k px for a px of the world, the chart at (ox, oy) in a window of bw × bh px. The sign stands over its place, near the upper edge under it; what is beyond the window has it at the edge. */
  chart(k, ox, oy, bw, bh) {
    for (const m of marks) {
      if (!m.dot) continue;
      const x = ox + m.spot.x * k, y = oy + m.spot.y * k, how = x < 0 || y < 0 || x > bw || y > bh ? ' edge' : y < LOW ? ' low' : '';
      put(m.dot, clamp(x, PIN, bw - PIN), how === ' edge' ? clamp(y, PIN, bh - PIN) : y + (how ? STEM : -STEM));
      if (m.dot.className !== 'ca-dot' + how) m.dot.className = 'ca-dot' + how;
    }
  },

  /** dev / tests */
  dbg() {
    return raid && { open: hands.field ? 'field' : hands.ring ? 'ring' : '', choice: choice < 0 ? '' : CALLS[ROUND[choice]].word, wait, words: cells.map((c, i) => ({ word: CALLS[ROUND[i]].word, ...c })),
      marks: marks.map((m) => ({ no: seatNo(m.a), kind: m.kind, x: m.spot.x, y: m.spot.y, left: m.t, on: m.on === true, at: [m.sx, m.sy], side: m.side, dim: m.dim === true, pin: m.pin && m.pin.pinOn ? [m.pin.pinX, m.pin.pinY, m.pin.pinD] : null })) };
  },
};
