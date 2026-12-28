// FOGLINE: the others of a raid with several people, as one of them has them before his eyes (docs/SYSTEMS.md §20).
//   list     how each of them is: number, name, hit points, how far and where; or in words what he does and what became of him
//   tag      number and name at the figure as long as the eye has it; beyond that the number alone, where the ear or a light gives him away
//   pin      at the edge of the picture, toward everybody who is not in it: number, metres, a tip that points at him
//   dots     on the chart, and a section in the list beside it
//   lines    what happens to them (event 'mate', js/core/events.js) and to the line; the state of the line stands beside the clock
//   calls    js/ui/callui.js has what they call out (合図): the word at the name, the sign at whoever wants help, and pins of its own among these
// Whoever lies on the ground goes before the others in all of it, with the seconds in which he can still be helped: his bar runs out with them, his tag stands
// where he is even if no eye reaches him, and his pin is larger, chooses its place first and is never left out (js/raid/down.js).
// hud.js begins this for a raid with others in it and asks nothing of it in any other: who plays alone has not one element of it and no work.
// Only fields of the actors are read (name, seat, x, y, hp, dead, down, rest, left, away, silent, doing), raid.line and the event; of js/net only what is a good line. Every
// one of them may be missing or come twice. Names are what other people typed: text, never markup, and no button signs.
import { on } from '../core/events.js';
import { Input } from '../core/input.js';
import { UI } from '../core/scale.js';
import { clamp, esc } from '../core/util.js';
import { TILE } from '../config.js';
import { vaultLabel } from '../data/vaults.js';
import { GOOD } from '../net/linetest.js';
import { canCome, downShare, LAST as LATE } from '../raid/down.js';
import { Render } from '../render/render.js';
import { SEATS } from '../render/folk.js';
import { tx as textHTML } from './dialog.js';

/* ------------------------------------------------------------------------------------------------ who, and how he is */
export const seatNo = (a) => (a.seat | 0) + 1;
export const seatCol = (a) => SEATS[a.seat & 3];
/** What he is called here: his call sign, or 同業者1 to 同業者4. */
export const callName = (a) => a.name || '同業者' + seatNo(a);
/** Why it was over although he had fallen for the first time, or still had time (raid.stats.left): under the word for his death, and on the page of the result. */
export const NOBODY = '助けに来られる仲間がいなかった';

/** What is looked up with a word from elsewhere: a table that knows its own words and no others ('constructor'). */
const table = (o) => Object.assign(Object.create(null), o);
const FINE = { k: '', w: '' };
const DEAD = { k: 'gone dead', w: '力尽きた' }, OUT = { k: 'gone', w: '脱出した' }, QUIT = { k: 'gone', w: '抜けた' };
const DOWN = { k: 'down', w: '倒れた' }, SILENT = { k: 'far', w: '通信待ち' }, AWAY = { k: 'far', w: '離席中' }, PARTED = { k: 'gone', w: '通信切れ' };
const ASIDE = { k: 'down', w: AWAY.w };                   // he lies there and has put his page away: his seconds stand still, and nobody can help him until he is back (down.js)
const busy = (w) => ({ k: 'busy', w });
const DOING = table({ heal: busy('手当て中'), search: busy('漁り中'), unlock: busy('解錠中'), help: busy('救助中'), radio: busy('受信中'), exit: busy('脱出中'), away: AWAY });
/** The most important thing there is to say about him. What cannot change any more comes first. */
function stateOf(m) {
  const a = m.a;
  if (a.dead) return DEAD;
  if (a.left) return a.gone === 'lost' ? PARTED : m.quit ? QUIT : OUT;
  if (aloneT) return PARTED;
  if (a.down) return a.away && !(a.silent > 0) ? ASIDE : DOWN;
  return a.silent > 0 ? SILENT : a.away ? AWAY : DOING[a.doing] || FINE;
}
/** Why somebody who lies there cannot be helped just now: in the place of the prompt (hud.js). */
export const whyNot = (a) => callName(a) + 'は' + (a.silent > 0 ? SILENT : AWAY).w;
/** Nothing more is to be known of him: he is dead or out, or this page goes on alone and what it knows of the others is old. */
const gone = (a) => aloneT > 0 || a.dead || a.left;
const pale = (a) => !!(a.away || a.silent > 0);
const LOW = 0.4;                                          // share of the hit points from which a bar is red, as his own is (hud.js)
const shareOf = (a) => (a.down ? downShare(a) : clamp(a.hp / (a.maxHp || 300), 0, 1)) || 0;   // on the ground it is his time that runs out
/** Whole seconds in which somebody who lies there can still be helped, as his page has said it last. */
const restOf = (a) => clamp(Math.ceil(a.rest || 0), 0, 99);

/* ------------------------------------------------------------------------------------------------ styles without garbage */
const PX = [-300, 4200], TX = [], TY = [], METRES = [], SECS = [], LIES = { [DOWN.w]: [], [ASIDE.w]: [] };
const tr = (list, axis, n) => { const i = clamp(Math.round(n), PX[0], PX[1]) - PX[0]; return list[i] || (list[i] = 'translate' + axis + '(' + (i + PX[0]) + 'px)'); };
export const metres = (n) => METRES[n] || (METRES[n] = n + 'm');
const secs = (n) => SECS[n] || (SECS[n] = n + '秒'), lies = (n, { w }) => LIES[w][n] || (LIES[w][n] = '<span>' + w + '</span> <span>' + n + '秒</span>');
const far = (p, a) => { const dx = a.x - p.x, dy = a.y - p.y; return Math.min(999, Math.round(Math.sqrt(dx * dx + dy * dy) / TILE)) || 0; };
/** Index into the table of turns of hud.js (2° each). */
const turn = (y, x) => (Math.round(Math.atan2(y, x) * 90 / Math.PI) + 180) % 180;
export const put = (el, x, y) => { el.style.transform = tr(TX, 'X', x); el.firstChild.style.transform = tr(TY, 'Y', y); };

/* ------------------------------------------------------------------------------------------------ state */
const PIN_W = 17, PIN_H = 23, PIN_BARE = 14;              // half the size of a pin with its metres, and of one without them (matches the CSS)
const DOWN_W = 22, DOWN_H = 36, DOWN_BARE = 20;           // … of somebody who lies on the ground: with a ring that runs out, and his seconds under the metres
const CLOCK = 2 * Math.PI * 17;                           // way round that ring
const PIN_NEAR = 92, PIN_GAP = 28;                        // px a pin keeps from the runner; px inside the picture from which it goes
const BESIDE = 4;                                         // m: whoever is in sight so near needs none, even if he stands under the clock
const HEARD = 1.3;                                        // s a number stands where something of him was heard
const SLOW = 0.1;                                         // s between two looks at the list
const FAREWELL = 8;                                       // s the list stays when nobody is left in it
const DOT = 18;                                           // px across a dot on the chart
const SPOKEN = 2.5;                                       // s that the word he has called stands at his name
let raid = null, env = null, mates = [], after = null;    // after: what else stands still in the picture with the camera that drew it (callui.js)
let turnOf = [];                                          // the same ones in the order in which they choose a place for their pins: whoever lies on the ground first. After them the pins of the calls
let aloneT = 0;                                           // s since he goes on alone (nobody is left, or the line is gone for good); 0: not yet
let el = null;                                            // elements that exist once
let slowT = 0, listOn = false, thru = false, cutT = 0, cutOn = false, bars = null, bound = false;
const place = { x: 0, y: 0, w: 0 };                       // of the list, in px of the page; w 0 = there is no room for it

const div = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
export const badge = (a, cls = '') => '<b class="mt-n' + cls + '" style="--seat:' + seatCol(a) + '">' + seatNo(a) + '</b>';
const ARROW = '<path d="M21.2 12 8.8 4.2v5.1H2.8v5.4h6v5.1z"/>', TIP = '<path d="M23.6 12 16.2 6.2v11.6z"/>';
const NET = [4, 8, 12].map((h, i) => '<i style="height:' + h + 'px" class="b' + (i + 1) + '"></i>').join('');

/** A pin and all that is known of its place. a: whom or what it points at; face: what stands in its ring; col: whose colour it has. */
function pinOf(a, face, col) {
  const pin = div('mt-pin', '<div><i>' + env.svg(TIP, 'f') + '</i><svg class="mt-clock" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="17"/></svg>' + face + '<span></span><em></em></div>');
  pin.style.setProperty('--seat', col);
  return { a, pin, pinA: pin.querySelector('i'), pinT: pin.querySelector('span'), pinS: pin.querySelector('em'), clock: pin.querySelector('circle:last-child'),
    pinOn: false, pinX: 0, pinY: 0, pinRot: -1, pinD: -1, pinUp: null, pinPale: null, pinDown: null, bare: false, bareT: 0, side: 0, back: -1, seekT: 0, anyX: 0, anyY: 0, atX: 0, atY: 0 };
}

/** Everything written into the page about one of them, so that nothing is written twice. */
function mateOf(a) {
  const m = { ...pinOf(a, badge(a), seatCol(a)), quit: false, warned: false, told: {}, done: new Set(), st: null, hp: -1, low: null, d: -1, rot: -1, nick: '',
    rest: -1, late: null, wide: 0, tagName: null, tagUp: true, tagDx: 0, tagOff: false, tagPale: null, tagDown: null, tagX: 0, tagY: 0, muteT: 0, shown: 0, earT: 0, earX: 0, earY: 0,
    sayT: 0, sayW: 0, sayOff: 0, sayUp: null, sayOn: false, dotOn: null, dotEdge: null, dotK: null, dx: 0, dy: 0 };
  m.row = div('mt-row', badge(a) + '<span class="mt-name"></span><span class="mt-say"></span><span class="mt-hp"><i></i></span>' +
    '<span class="mt-way"><i>' + env.svg(ARROW, 'f') + '</i><b></b></span>');
  m.name = m.row.children[1]; m.say = m.row.children[2]; m.bar = m.row.querySelector('.mt-hp > i'); m.arr = m.row.querySelector('.mt-way > i'); m.way = m.row.querySelector('.mt-way > b');
  m.tag = div('mt-tag', '<div>' + badge(a) + '<span></span><em></em><q></q></div>');
  m.tagT = m.tag.querySelector('span'); m.tagS = m.tag.querySelector('em'); m.tagQ = m.tag.querySelector('q');
  m.dot = div('mt-dot', '<div>' + badge(a) + '</div>');
  m.dot.style.display = 'none';
  for (const e of [m.dot, m.tag]) e.style.setProperty('--seat', seatCol(a));
  return m;
}

/* ------------------------------------------------------------------------------------------------ lines */
const STATUS = table({ down: 'life', up: 'life', dead: 'life', out: 'life', quit: 'life', away: 'here', back: 'here', lost: 'line', found: 'line' });
const LAST = new Set(['dead', 'out', 'quit']);            // after these nothing more is told of him
const SAY = table({
  down: ['が倒れた', 'bad'], up: ['が起き上がった', 'good'], dead: ['が力尽きた', 'bad'], quit: ['が途中で抜けた', 'info'],
  out: [(e) => 'が脱出した' + (raid.extracts?.some((x) => x.name === e.exit) ? '（' + e.exit + '）' : ''), 'good'],
  away: ['が離席した', 'info'], back: ['が戻った', 'info'], lost: ['との通信が切れた', 'warn'], found: ['との通信が戻った', 'info'],
  switch: [(e) => 'が' + (e.s?.name || '制御盤') + 'を起動した', 'info'], pay: ['が通過料を支払った', 'info'], vault: [(e) => 'が' + (e.d?.vault ? vaultLabel(e.d.vault) : '保管庫') + 'を開けた', 'info'], lock: ['が鍵を開けた', 'info'],
});
const HARD = new Set(['down', 'dead', 'lost']);           // these stand under the clock, the others in the quiet feed

/** What he opened, set going or paid for: the thing itself where there is one. */
const thingOf = (e) => { const t = e.phase === 'switch' ? e.s : e.phase === 'pay' ? e.ex : e.phase === 'lock' ? e.c : e.phase === 'vault' ? e.d : null; return t && typeof t === 'object' ? t : e.phase + ':' + t; };

function happened(e) {
  if (!raid || !e) return;
  if (e.phase === 'cut') { cutT = Math.max(cutT, 4); setCut(!raid.lying); return; }
  if (e.phase === 'joined' || e.phase === 'solo' || e.phase === 'alone') { ofLine(e.phase); return; }
  const m = mates.find((q) => q.a === e.a), say = SAY[e.phase];
  if (!m || !say) return;
  if ((e.phase === 'back' || e.phase === 'found') && (aloneT || LAST.has(m.told.life))) { aloneT = 0; lineTold = m.told.life = ''; m.quit = false; }   // a page that was given up is there again
  // the same thing twice is told once: of how he is the last word counts, of what he did the thing it was done to
  const kind = STATUS[e.phase], thing = kind ? null : thingOf(e);
  if (LAST.has(m.told.life) || (kind ? m.told[kind] === e.phase : m.done.has(thing))) return;
  if (kind) m.told[kind] = e.phase; else m.done.add(thing);
  if (e.phase === 'quit') m.quit = true;
  if (e.phase === 'up') m.warned = false;
  const rest = typeof say[0] === 'function' ? say[0](e) : say[0], who = callName(m.a);
  env.line(HARD.has(e.phase), seatNo(m.a) + who + rest, 'mt-ln ' + say[1], badge(m.a), '<bdi class="nb">' + esc(who) + '</bdi>' + textHTML(rest));
  slowT = 0;
}

/** I am about to go home, and he lies there with nobody else who could come to him: with that his time is over (down.js). Whoever does not know the rule would find out too late. */
function warnLast() {
  if (!raid.extracting || raid.helping || raid.state !== 'play') return;
  for (const m of mates) {
    if (!m.a.down || gone(m.a) || m.warned || mates.some((o) => o !== m && canCome(o.a))) continue;
    m.warned = true;                                        // (once for each time he falls)
    env.line(true, seatNo(m.a) + 'last', 'mt-ln bad', badge(m.a), '<bdi class="nb">' + esc(callName(m.a)) + '</bdi>' + textHTML('を残して脱出すると、助からない'));
  }
}

let lineTold = '';
/** The line came back, or he goes on alone: each is told once, and after the second there is no coming back. */
function ofLine(phase) {
  cutT = 0; setCut(false);
  if (phase === lineTold || (phase === 'joined' && (lineTold === 'solo' || lineTold === 'alone'))) return;
  const over = lineTold === 'solo' || lineTold === 'alone';
  lineTold = phase;
  if (phase === 'joined') { env.toast('通信が戻った', 'good'); return; }
  if (!over && raid.state === 'play') env.toast(phase === 'solo' ? '通信が切れた。ここからは一人で続ける' : '仲間がいなくなった。ここからは一人だ', 'warn');      // (whoever dies because the last one has gone does not go on)
  aloneT = Math.max(aloneT, 0.01);
}

/** 「つなぎ直している…」 heads the column as long as this page has no line. */
function setCut(yes) {
  if (yes) lineTold = lineTold === 'joined' ? '' : lineTold;
  if (yes === cutOn) return;
  cutOn = yes;
  el.cut.hidden = !yes;
  env.fit();
}

/** Is he heard? Is he here, and nothing is heard of him? (Whoever has put his page away says nothing, and that says nothing about the line.) */
const heard = ({ a }) => !gone(a) && !a.away && !(a.silent > 0), mute = ({ a }) => !gone(a) && a.silent > 0;
function updateLine(dt) {
  const l = raid.line;
  if (cutT > 0) cutT -= dt;
  if (l || cutOn || cutT > 0) setCut(((l && l.state === 'cut') || cutT > 0) && !raid.lying);      // (on the ground the card says it: downui.js)
  if (l && l.state === 'alone' && !aloneT) aloneT = 0.01;
  // Of whom it speaks: of those who are heard. If nobody is any more, my line may be gone without a word from the platform; if nobody is there, there is none
  const some = mates.some(heard), b = !l || l.state === 'alone' || aloneT ? '' : l.state === 'cut' || (!some && mates.some(mute)) ? 'cut' : !some ? '' : l.rtt > GOOD.slow ? 'n1' : l.rtt > GOOD.rtt ? 'n2' : 'n3';        // the words after a walk say the same (coopui.js)
  if (b === bars) return;
  bars = b;
  el.net.className = 'mt-net ' + b;
  el.net.hidden = !b;
}

/* ------------------------------------------------------------------------------------------------ list */
/** About the width of a name in the type of the tags. */
const wordW = (s) => { let n = 0; for (const c of s) n += c >= '\u0100' ? 12.5 : 'MWm@%'.includes(c) ? 10.4 : c < 'a' ? 8.4 : 7; return n; };

function updateRow(m, p) {
  const a = m.a, st = stateOf(m), nick = callName(a);
  if (nick !== m.nick) { m.nick = nick; m.name.textContent = nick; m.tagT.textContent = nick; m.wide = Math.min(112, wordW(nick)); }
  if (st !== m.st) {
    m.st = st;
    m.row.className = 'mt-row' + (st.k ? ' ' + st.k : '');
    m.say.textContent = st.w; m.rest = -2; m.late = null;
  }
  if (gone(a)) return;
  const s = a.down ? restOf(a) : -1, late = a.down && s <= LATE && raid.helping?.to !== a;      // (while I help him his seconds stand still)
  if (s !== m.rest) {
    m.rest = s;
    if (a.down) { m.say.innerHTML = lies(s, st); m.tagS.textContent = m.pinS.textContent = secs(s); m.clock.style.strokeDashoffset = (CLOCK * (1 - downShare(a))).toFixed(1); }
  }
  if (late !== m.late) { m.late = late; for (const e of [m.row, m.tag, m.pin]) e.classList.toggle('late', late); }
  const f = shareOf(a), q = Math.round(f * 200), low = f < LOW;
  if (q !== m.hp) { m.hp = q; m.bar.style.transform = env.SX[q]; }
  if (low !== m.low) { m.low = low; m.bar.classList.toggle('low', low); }
  const d = far(p, a), rot = turn(a.y - p.y, a.x - p.x);
  if (d !== m.d) { m.d = d; m.way.textContent = metres(d); }
  if (rot !== m.rot) { m.rot = rot; m.arr.style.transform = env.ROT[rot]; }
}

/** Somebody who may shoot, or the runner himself, is drawn under the list: it lets him through. */
function coversSomebody(p) {
  const x1 = place.x + place.w, y1 = place.y + el.list.offsetHeight;
  if (env.standsAt(p, place.x, place.y, x1, y1, thru ? 7 : 4)) return true;
  for (const a of raid.actors) if (a.seenByPlayer && !a.dead && a.kind !== 'player' && env.standsAt(a, place.x, place.y, x1, y1, thru ? 10 : 6)) return true;
  return false;
}

function updateList(p) {
  chooseSides(p);
  let any = 0;
  for (const m of mates) { updateRow(m, p); if (!gone(m.a)) any++; }
  for (let i = 1; i < turnOf.length; i++) if (turnOf[i].a.down && !turnOf[i - 1].a.down) { const m = turnOf[i]; turnOf[i] = turnOf[i - 1]; turnOf[i - 1] = m; }
  if (!any && !aloneT) aloneT = 0.01;
  const show = place.w > 0 && !(aloneT > FAREWELL);
  if (show !== listOn) { listOn = show; el.list.classList.toggle('on', show); }
  const t = show && coversSomebody(p);
  if (t !== thru) { thru = t; el.list.classList.toggle('thru', t); }
}

/* ------------------------------------------------------------------------------------------------ who is in sight */
const SEEN = 24, seenX = new Float32Array(SEEN), seenY = new Float32Array(SEEN);   // on the page, in this frame: first those who may shoot (foeN), then the others
const FOE_MARK = 32;                                      // px over an enemy's head that belong to the mark of his alarm (render.js)
let foeN = 0, seenN = 0, head = 0;
function lookAround(p, cam) {
  const z = cam.zoom;
  seenN = 0; head = 12 * z + FOE_MARK;
  for (let k = 0; k < 2; k++) {
    for (const o of raid.actors) {
      if (seenN === SEEN || (o.kind === 'player') !== (k > 0) || o === p || o.dead || !o.seenByPlayer) continue;
      seenX[seenN] = (o.x - cam.x) * z + cam.vw / 2; seenY[seenN++] = (o.y - cam.y) * z + cam.vh / 2;
    }
    if (!k) foeN = seenN;
  }
}
/** Does a box of half size hw × hh at (x, y) touch one of the first n, or what stands over his head? */
function onSomebody(x, y, hw, hh, n) {
  for (let i = 0; i < n; i++) if (Math.abs(x - seenX[i]) < hw + 16 && y - seenY[i] < hh + 23 && seenY[i] - y < hh + (i < foeN ? head : 16)) return true;
  return false;
}

/* ------------------------------------------------------------------------------------------------ pins at the edge */
const halfW = (m, bare = m.bare) => (m.a.down ? (bare ? DOWN_BARE : DOWN_W) : bare ? PIN_BARE : PIN_W), halfH = (m, bare = m.bare) => (m.a.down ? (bare ? DOWN_BARE : DOWN_H) : bare ? PIN_BARE : PIN_H);
const touches = (o, ox, oy, x, y, hw, hh) => Math.abs(x - ox) < hw + 2 + halfW(o) && Math.abs(y - oy) < hh + 2 + halfH(o);
/** Does a box of half size hw × hh at (x, y) touch the list? */
const onList = (x, y, hw, hh) => listOn && x + hw > place.x - 4 && x - hw < place.x + place.w + 4 && y + hh > place.y - 4 && y - hh < place.y + el.h + 4;
/** Would a pin of half size hw × hh at (x, y) cover somebody in sight, the list or another pin? passing: he is on his way through there, and keeps off all the others as they are drawn. */
function pinTaken(m, x, y, hw, hh, passing = false) {
  if (onSomebody(x, y, hw, hh, seenN) || onList(x, y, hw, hh)) return true;
  for (const o of mates) if (o.a.down && o.shown && Math.abs(x - o.tagX) < hw + wideOf(o) + 4 && Math.abs(y - o.tagY) < hh + TAG_H + 3) return true;      // the words at whoever lies there
  for (const o of turnOf) {
    if (o === m) { if (passing) continue; return false; }   // whoever chose before him has his place already
    if (o.pinOn && (touches(o, o.atX, o.atY, x, y, hw, hh) || (!passing && touches(o, o.pinX, o.pinY, x, y, hw, hh)))) return true;
  }
  return false;
}

const TURN = 0.08, TURNS = 33;                            // rad between two places along the edge, and how many there are
const STEP = 6, DEAR = 1.6;                               // px between two places further in, and how much of a detour each of those px counts
const KEEP = 6;                                           // px of detour that each turn away from where it stands counts: it does not leap to and fro
const SEEK = 0.25;                                        // s between two looks for a better place
const GRID = 8;                                           // px between two places where there is none on the way to him
const SPARE = 3;                                          // px round a new place with metres that have to be free as well: a gap that only just fits is gone in the next frame
const AT = new Int32Array(2);                             // the place that is being tried
const WAY = new Float64Array(9);                          // angle of the way to him; the runner; the runner moved into the box; the box for the middle of the pin (numbers kept like this make no garbage)
/**
 * The place where the way to him leaves the box, `side` turns to the right or left (< 0) of that and `back` steps further in → AT. Returns how many px of a
 * detour that is; -1: it is more than half way to the runner, or too near to him.
 */
function spot(side, back) {
  const a = WAY[0] + side * TURN, c = Math.cos(a), s = Math.sin(a), px = WAY[3], py = WAY[4];
  const edge = Math.min(c > 1e-4 ? (WAY[7] - px) / c : c < -1e-4 ? (WAY[5] - px) / c : 1e9, s > 1e-4 ? (WAY[8] - py) / s : s < -1e-4 ? (WAY[6] - py) / s : 1e9), t = edge - back * STEP;
  AT[0] = Math.round(px + c * t); AT[1] = Math.round(py + s * t);
  const dx = AT[0] - WAY[1], dy = AT[1] - WAY[2];
  return t < edge * 0.45 || dx * dx + dy * dy < PIN_NEAR * PIN_NEAR ? -1 : Math.round(Math.abs(side) * TURN * Math.min(edge, 260) + back * STEP * DEAR);
}
const blocked = (m, hw, hh) => env.taken(AT[0], AT[1], hw, hh) || pinTaken(m, AT[0], AT[1], hw, hh);

/**
 * Place for a pin of half size hw × hh → AT: where the way to him leaves the free part of the picture, or beside it if something is there, wherever that is
 * the least detour; its tip still points the true way. It stays beside the way as it stands, and looks for something better now and then, or at once
 * when something comes under it. False: no room now (m.back < 0).
 */
function pinPlace(m, x0, y0, x1, y1, hw, hh) {
  WAY[5] = x0 + hw + 3; WAY[6] = y0 + hh + 3; WAY[7] = x1 - hw - 3; WAY[8] = y1 - hh - 3;
  WAY[3] = clamp(WAY[1], WAY[5], WAY[7]); WAY[4] = clamp(WAY[2], WAY[6], WAY[8]);
  if (m.back < 0) { if (m.seekT > 0) return false; }      // there was none a moment ago
  else if ((m.seekT > 0 || !(m.side || m.back)) && spot(m.side, m.back) >= 0 && !blocked(m, hw, hh)) return true;
  let least = 1e9, side = 0, back = -1;
  for (let k = 0; k < TURNS; k++) {
    const to = k & 1 ? (k + 1) >> 1 : -(k >> 1), leap = m.pinOn ? Math.abs(to - m.side) * KEEP : 0;
    for (let n = 0; ; n++) {
      const way = spot(to, n);
      if (way < 0 || way + leap >= least) break;
      const more = hw === halfW(m, true) || (to === m.side && n === m.back) ? 0 : SPARE;
      if (!blocked(m, hw + more, hh + more)) { least = way + leap; side = to; back = n; break; }
    }
  }
  m.side = side; m.back = back; m.seekT = SEEK;
  return back >= 0 && spot(side, back) >= 0;
}

/** Is (x, y) → AT free for the small pin of whoever lies there, and not on the runner? (nearer to him than any other: it is this or nothing) */
function fits(m, x, y) {
  AT[0] = x; AT[1] = y;
  const dx = AT[0] - WAY[1], dy = AT[1] - WAY[2];
  return dx * dx + dy * dy >= 60 * 60 && !blocked(m, DOWN_BARE, DOWN_BARE);
}
/**
 * For whoever lies there, when there is no room anywhere on the way to him: the free place nearest to where that way leaves the picture, wherever it is,
 * upright also between the two sticks → AT.
 * It looks as often as pinPlace does, and stays unless another is clearly nearer. If there is none at all (m.anyX < 0), the pin lies at the edge over whatever is there.
 */
function anyPlace(m) {
  const stay = m.anyX > 0 && fits(m, m.anyX, m.anyY);
  if (m.seekT === SEEK || !(stay || m.anyX < 0)) {
    spot(0, 0);
    const ex = AT[0], ey = AT[1];
    let least = 1e9;
    if (stay) least = Math.max(0, Math.hypot(m.anyX - ex, m.anyY - ey) - 3 * GRID); else m.anyX = -1;
    for (let y = WAY[6], end = env.free.bE - DOWN_BARE - 3; y <= end; y += GRID) for (let x = WAY[5]; x <= WAY[7]; x += GRID) {
      const q = Math.hypot(x - ex, y - ey);
      if (q < least && fits(m, x, y)) { least = q; m.anyX = AT[0]; m.anyY = AT[1]; }
    }
  }
  if (m.anyX > 0) { AT[0] = m.anyX; AT[1] = m.anyY; } else spot(0, 0);
  return true;
}

function updatePin(m, p, cam, live, dt) {
  const a = m.a, z = cam.zoom, vw = cam.vw, vh = cam.vh, free = env.free, down = !!a.down;
  if (down !== m.pinDown) { m.pinDown = down; m.pin.classList.toggle('down', down); m.seekT = m.bareT = m.anyX = 0; }      // it has another size now, and needs another place
  let on = live && !gone(a) && !(a.seenByPlayer && far(p, a) <= BESIDE + (m.pinOn ? 0 : 1));
  const x = (a.x - cam.x) * z + vw / 2, y = (a.y - cam.y) * z + vh / 2;
  if (on) {
    const x0 = Math.max(0, free.sL), x1 = Math.min(vw, free.sR), y0 = free.bT, y1 = Math.min(vh, free.bB), g = m.pinOn ? PIN_GAP : 0;   // a swaying camera must not make it blink
    on = x < x0 + g || x > x1 - g || y < y0 + g || y > y1 - g || (down && !a.seenByPlayer && env.control(x, y, 12 + g / 2, 9 + g / 2));      // (or he lies in the dark under a button, where no number could be read)
    if (on) {
      WAY[1] = (p.x - cam.x) * z + vw / 2; WAY[2] = (p.y - cam.y) * z + vh / 2;
      WAY[0] = Math.atan2(y - WAY[2], x - WAY[1]);
      // where everything is full the metres go (the list has them), and do not come back for a moment
      let bare = m.bareT > 0;
      if (!bare && !pinPlace(m, x0, y0, x1, y1, halfW(m, false), halfH(m, false))) { bare = true; m.bareT = 0.8; m.seekT = 0; }
      if (bare !== m.bare) { m.bare = bare; m.pin.classList.toggle('bare', bare); }
      on = !bare || pinPlace(m, x0, y0, x1, y1, halfW(m, true), halfH(m, true)) || (down && anyPlace(m));      // whoever needs help is not left out for want of room
    }
  }
  const anew = on !== m.pinOn;
  if (anew) { m.pinOn = on; m.pin.classList.toggle('on', on); }
  if (!on) return;
  m.pinX = AT[0]; m.pinY = AT[1];
  // its place moves in hops: a short one is drawn as a glide as long as the way there is free; across an obstacle, or across the picture, it leaps
  const ex = m.pinX - m.atX, ey = m.pinY - m.atY;
  if (ex || ey) {
    const k = Math.min(1, dt * 16), hw = halfW(m), hh = halfH(m);
    const gx = Math.abs(ex) < 1 ? m.pinX : m.atX + ex * k, gy = Math.abs(ey) < 1 ? m.pinY : m.atY + ey * k;
    const glide = !anew && Math.abs(ex) + Math.abs(ey) <= 140 && !env.taken(gx, gy, hw, hh) && !pinTaken(m, gx, gy, hw, hh, true);
    m.atX = glide ? gx : m.pinX; m.atY = glide ? gy : m.pinY;
    put(m.pin, m.atX, m.atY);
  }
  const rot = turn(y - m.atY, x - m.atX), up = rot > 22 && rot < 68, d = far(p, a), light = pale(a);
  if (rot !== m.pinRot) { m.pinRot = rot; m.pinA.style.transform = env.ROT[rot]; }
  if (up !== m.pinUp) { m.pinUp = up; m.pin.classList.toggle('up', up); }     // the tip points down: the metres stand above
  if (d !== m.pinD) { m.pinD = d; m.pinT.textContent = metres(d); }
  if (light !== m.pinPale) { m.pinPale = light; m.pin.classList.toggle('pale', light); }
}

/* ------------------------------------------------------------------------------------------------ tags at the figures */
const TAG_H = 9, SAID = 19, SAID_H = 22;                  // half the height of a tag; px from its middle to that of the word he has called, on the side away from him; the height of such a word
const body = (a) => (a.down ? 34 : 21);                   // px of the world a figure takes up to every side of him; on the ground it is the ring of his time (render.js)
const tagged = (m) => (m.a.seenByPlayer || m.a.down) && !gone(m.a);
/** px of the world from him to the middle of his tag: beside the figure, or, where no eye reaches it, on the very spot. */
const lift = (a, z) => (a.seenByPlayer ? body(a) + (raid.helping?.to === a ? 22 : 13) / z : 0);
/** Half the width of a tag with its name, in px of the page; bare: without it, only the number, and the seconds of whoever lies there. */
const wideOf = (m, bare = false) => (bare ? 0 : m.wide / 2) + (m.a.down ? 30 : 12);
/** How much a tag above (up) or below the figure of the i-th, dx px beside him, would cover: people, buttons, words, and the tags chosen before it. From 3 on it is hard to read. */
function costOf(i, up, dx, bare, cam, p) {
  const m = mates[i], a = m.a, z = cam.zoom, off = lift(a, z), x = a.x + dx / z, y = up ? a.y - off : a.y + off, half = wideOf(m, bare) + (a.down ? 3 : 0), hw = half / z, hh = TAG_H / z;
  const over = (o, r) => Math.abs(o.x - x) < hw + r && Math.abs(o.y - y) < hh + r, px = (x - cam.x) * z + cam.vw / 2, py = (y - cam.y) * z + cam.vh / 2;
  let n = (up ? a.y - p.y > 14 : p.y - a.y > 14) ? 1 : 0;   // rather not between him and the runner
  if (over(p, 13)) n += 4;
  if (env.control(px, py, half, TAG_H) || env.words(px, py, half, TAG_H) || onList(px, py, half, TAG_H)) n += 5;
  for (const o of raid.actors) {
    if (o === a || o === p || !o.seenByPlayer || o.dead) continue;
    if (o.kind === 'player') { if (over(o, 13)) n += 3; } else if (Math.abs(o.x - x) < hw + 13 && y - o.y < hh + 13 && o.y - y < hh + 12 + FOE_MARK / z) n += 6;
  }
  for (let j = 0; j < i; j++) {
    const o = mates[j], at = lift(o.a, z), oy = o.tagUp ? o.a.y - at : o.a.y + at;
    if (tagged(o) && Math.abs(o.a.x + o.tagDx / z - x) < hw + wideOf(o) / z && Math.abs(oy - y) < 2 * hh) n += 4;
  }
  return n;
}
const SLIDE = [0, 22, -22, 44, -44, 66, -66, 88, -88];           // px that the words at whoever lies there may stand beside him
/** His seconds are what counts: they stand beside him where there is something above and below, and rather without his name than under it. If they had to be under a button they go: the list has them. */
function slide(i, cam, p) {
  const m = mates[i], up0 = m.tagUp, dx0 = m.tagDx;
  m.tagOff = false;
  for (let bare = 0; bare < 2; bare++) {
    let least = costOf(i, up0, dx0, bare > 0, cam, p) + Math.abs(dx0) / 50 - 0.5;      // it stays unless another place is clearly better
    m.tagUp = up0; m.tagDx = dx0;
    for (let k = 0; least > 0 && k < 2 * SLIDE.length; k++) {
      const dx = SLIDE[k >> 1], up = !(k & 1), n = costOf(i, up, dx, bare > 0, cam, p) + Math.abs(dx) / 50;
      if (n < least) { least = n; m.tagUp = up; m.tagDx = dx; }
    }
    if (bare) { m.muteT = 0.8; m.tagOff = least >= 4.5; }
    if (least < 3) return;
  }
}
/** Two tags that lie on each other: the number of the one must not stand on the name of the other. Whoever comes later in the list gives way with his name; it stands there. */
function makeRoom(i, z) {
  const m = mates[i];
  if (!tagged(m)) return;
  const side = (o) => o.a.y + (o.tagUp ? -1 : 1) * lift(o.a, z);
  for (let j = 0; j < i; j++) {
    const o = mates[j], dx = Math.abs((o.a.x - m.a.x) * z + o.tagDx - m.tagDx);
    if (!tagged(o) || Math.abs(side(o) - side(m)) * z > 2 * TAG_H) continue;
    if (dx < wideOf(o) + wideOf(m, true) + 2) o.muteT = 0.8;
    if (dx < wideOf(m) + 2 + (o.muteT > 0 ? wideOf(o, true) : wideOf(o) + 2)) m.muteT = 0.8;
  }
}
function chooseSides(p) {
  const cam = env.camera(raid);
  if (!cam || !(cam.zoom > 0)) return;
  for (let i = 0; i < mates.length; i++) {
    const m = mates[i], aside = m.a.down && m.a.seenByPlayer;
    if (!aside) { m.tagDx = 0; m.tagOff = false; }
    if (!tagged(m)) continue;
    if (aside) slide(i, cam, p); else if (costOf(i, !m.tagUp, 0, false, cam, p) < costOf(i, m.tagUp, 0, false, cam, p)) m.tagUp = !m.tagUp;
    makeRoom(i, cam.zoom);
  }
}

/** Is somebody who may shoot, the cross of the mouse or a button so near to the name (half its width: hw) at (x, y) that it would stand in the way? */
function inTheWay(x, y, hw) {
  const mouse = Input.state.mouse;
  if (mouse && mouse.active && Math.abs(mouse.x / UI.z - x) < hw + 18 && Math.abs(mouse.y / UI.z - y) < 34) return true;
  return env.control(x, y, hw, TAG_H) || env.words(x, y, hw, TAG_H) || onSomebody(x, y, hw, TAG_H, foeN);
}

const wordY = (m, off = m.sayOff) => m.tagY + (m.tagUp ? -1 : 1) * (SAID + off);
/** px by which his word stands farther off than right at his tag, so that it lies on no number, name or word of the others: a raid begins with all of them side by side, and then the words lie one beyond the other. */
function sayOffOf(m) {
  let off = 0, more = 1;
  for (let n = 0; n < 8 && more > 0; n++, off += more) {
    const y = wordY(m, off), beyond = (at, h) => (Math.abs(at - y) < h ? (m.tagUp ? y - at : at - y) + h : 0);
    more = 0;
    for (const o of mates) {
      if (o === m || !o.shown) continue;
      const dx = Math.abs(o.tagX - m.tagX) - m.sayW;
      if (dx < wideOf(o, !o.tagName)) more = Math.max(more, beyond(o.tagY, SAID + 1));
      if (o.sayOn && dx < o.sayW) more = Math.max(more, beyond(wordY(o), SAID_H));
    }
  }
  return off;
}

/**
 * After each drawn frame, with the camera that drew it: a tag sits still on its figure. Beyond the sight the number stands alone, and only where
 * something gives him away: his own lamp or a light that falls on him, or for a moment the place where he was heard. Where somebody lies on the ground is always known.
 */
function drawn() {
  if (!raid) return;
  const cam = env.camera(raid), p = raid.player;
  if (!cam || !(cam.zoom > 0)) return;
  const live = raid.state === 'play' && !p.dead, z = cam.zoom;
  for (const m of mates) {
    const a = m.a;
    let k = 0, x = a.x, y = a.y;
    if (live && !m.pinOn && !gone(a)) {
      if (a.seenByPlayer || a.down) k = m.tagOff ? 0 : 1;
      else if (Render.givenAway(a) > 0.12) k = 0.62;
      else if (m.earT > 0) { k = 0.62 * Math.min(1, m.earT * 2.5); x = m.earX; y = m.earY; }
    }
    const plain = k === 1, on = k > 0;
    if (on) {
      const off = lift(a, z) * z, more = a.down ? 18 : 0, half = (m.tagName ? m.wide / 2 + 16 : 12) + more;
      const sx = Math.round(clamp((x - cam.x) * z + cam.vw / 2 + m.tagDx, half, Math.max(half, cam.vw - half))), sy = Math.round((y - cam.y) * z + cam.vh / 2 + (m.tagUp ? -off : off));
      put(m.tag, m.tagX = sx, m.tagY = sy);
      if (plain && inTheWay(sx, sy, m.wide / 2 + 14 + more)) m.muteT = 0.8;
      const word = plain && m.muteT <= 0, light = plain && pale(a), down = !!a.down;
      if (word !== m.tagName) { m.tagName = word; m.tag.classList.toggle('word', word); }
      if (light !== m.tagPale) { m.tagPale = light; m.tag.classList.toggle('pale', light); }
      if (down !== m.tagDown) { m.tagDown = down; m.tag.classList.toggle('down', down); }
      const called = plain && m.sayT > 0, by = called ? sayOffOf(m) : 0;
      if (by !== m.sayOff) { m.sayOff = by; m.tagQ.style.margin = by + 'px 0'; }
      const says = called && !inTheWay(sx, wordY(m), m.sayW);
      if (says !== m.sayOn) { m.sayOn = says; m.tag.classList.toggle('says', says); }
      if (says && m.sayUp !== m.tagUp) { m.sayUp = m.tagUp; m.tag.classList.toggle('low', !m.tagUp); }
    }
    const o = on ? Math.round(k * 50) : 0;
    if (o !== m.shown) { m.shown = o; m.tag.style.opacity = env.OPA[o]; }
  }
  if (after) after(cam, live);
}

/* ------------------------------------------------------------------------------------------------ what hud.js calls */
export const Mates = {
  /**
   * A raid begins. Its others get their elements here; without any nothing is made.
   * @param {object} r raid
   * @param {object} e what the HUD lends: { root, under, column, clock, view (window of the chart), free (LZ), svg, SX, ROT, OPA, camera(raid), taken(x, y, hw, hh), control(x, y, hw, hh), words(x, y, hw, hh),
   *   standsAt(actor, x0, y0, x1, y1, m), toast(text, kind), line(hard, key, cls, picture, html), fit() }
   * @returns {number} how many others there are
   */
  begin(r, e) {
    this.end();
    const others = r.party ? r.party.filter((a) => a.remote) : [];
    if (!others.length) return 0;
    raid = r; env = e;
    if (!bound) { bound = true; on('mate', happened); }
    mates = others.map(mateOf); turnOf = [...mates];
    el = { list: div('mt-list'), net: document.createElement('span'), cut: div('mt-cut', '<i></i><span>つなぎ直している…</span>'), h: 0 };
    el.net.className = 'mt-net'; el.net.innerHTML = NET; el.net.hidden = true;
    el.cut.hidden = true;
    for (const m of mates) { el.list.append(m.row); env.under.append(m.tag); env.root.append(m.pin); env.view.append(m.dot); }
    env.root.append(el.list); env.clock.append(el.net); env.column.prepend(el.cut);
    slowT = aloneT = cutT = foeN = seenN = 0; listOn = thru = cutOn = false; bars = null; lineTold = '';
    Render.onDrawn(drawn);
    for (const m of mates) updateRow(m, r.player);
    return mates.length;
  },

  end() {
    if (!raid) return;
    Render.onDrawn(null);
    for (const m of mates) for (const e of [m.row, m.tag, m.pin, m.dot]) e.remove();
    for (const e of [el.list, el.net, el.cut]) e.remove();
    raid = env = el = after = null; mates = []; turnOf = [];
  },

  /** Where the list stands (px of the page); w 0: nowhere. mini: one low line for each. */
  layout(x, y, w, mini = false) {
    Object.assign(place, { x, y, w });
    const s = el.list.style;
    s.left = x + 'px'; s.top = y + 'px'; s.width = Math.max(0, w) + 'px';
    const c = el.list.classList;
    c.toggle('mini', mini); c.toggle('slim', w < (mini ? 104 : 118)); c.toggle('tiny', !mini && w < 96); c.toggle('least', mini && w < 90);
    el.h = el.list.offsetHeight;
    updateList(raid.player);
  },

  /** Per frame, after the marks of the danger have their places. */
  update(dt) {
    const p = raid.player, cam = env.camera(raid);
    if (aloneT) aloneT += dt;
    updateLine(dt);
    slowT -= dt;
    if (slowT <= 0) { slowT = SLOW; updateList(p); warnLast(); }
    const live = raid.state === 'play' && !p.dead && !!cam && cam.zoom > 0;
    if (live) lookAround(p, cam); else foeN = seenN = 0;
    for (const m of turnOf) {
      if (m.earT > 0) m.earT -= dt;
      if (m.sayT > 0) m.sayT -= dt;
      if (m.muteT > 0) m.muteT -= dt;
      if (m.bareT > 0) m.bareT -= dt;
      if (m.seekT > 0) m.seekT -= dt;
      if (cam) updatePin(m, p, cam, live, dt);
    }
  },

  /** Something of him was heard at (x, y): that much is known of somebody who is not in sight. */
  heard(a, x, y) {
    for (const m of mates) if (m.a === a) { m.earT = HEARD; m.earX = x; m.earY = y; }
  },

  // ---- for the calls (js/ui/callui.js)
  /** He has called something out: as long as he is in sight, the word stands at his name for a moment. */
  say(a, word) { for (const m of mates) if (m.a === a) { m.sayT = SPOKEN; m.sayW = wordW(word) / 2 + 9; m.tagQ.textContent = word; } },
  /** He asks for help, or does no longer: the sign of it is on his pin and on his dot. */
  sos(a, yes) { for (const m of mates) if (m.a === a) for (const e of [m.pin, m.dot]) e.classList.toggle('sos', yes); },
  /** A pin of a call, which points at a.x, a.y as those of the mates do at them. They choose their places first. */
  addPin(a, face, col) { const q = pinOf(a, face, col); env.root.append(q.pin); turnOf.push(q); return q; },
  dropPin(q) { const i = turnOf.indexOf(q); if (i >= 0) turnOf.splice(i, 1); q.pin.remove(); },
  /** Is his own pin there? */
  pinned(a) { return mates.some((m) => m.a === a && m.pinOn); },
  lists: onList,
  /** Would a box of half size hw × hh at (x, y) cover somebody in sight, what is written at one of them, a pin or the list? */
  covers(x, y, hw, hh) {
    if (onSomebody(x, y, hw, hh, seenN) || onList(x, y, hw, hh)) return true;
    for (const m of mates) {
      if (!m.shown) continue;
      const dx = Math.abs(x - m.tagX) - hw - 3;
      if ((dx < wideOf(m, !m.tagName) && Math.abs(y - m.tagY) < hh + TAG_H + 2) || (m.sayOn && dx < m.sayW && Math.abs(y - wordY(m)) < hh + TAG_H + 2)) return true;
    }
    for (const o of turnOf) if (o.pinOn && touches(o, o.atX, o.atY, x, y, hw, hh)) return true;
    return false;
  },
  /** fn(camera, live) after each drawn frame, once the tags stand in their places. */
  onDrawn(fn) { after = fn; },

  /** 「つなぎ直している…」 as a block of the column, for whoever measures it. */
  get block() { return el ? el.cut : null; },

  /**
   * The dots on the chart: k px for a px of the world, the chart at (ox, oy) in a window of bw × bh px, the runner's own mark at (mx, my). Whoever is beyond
   * the window stands at its edge; those who walk together are drawn side by side, or nobody could read their numbers.
   */
  chart(k, ox, oy, bw, bh, mx, my) {
    const r = DOT / 2 + 1, x1 = Math.max(r, bw - r), y1 = Math.max(r, bh - r);
    for (const m of mates) {
      const a = m.a, show = !gone(a) || a.dead, x = ox + a.x * k, y = oy + a.y * k;
      if (show !== m.dotOn) { m.dotOn = show; m.dot.style.display = show ? '' : 'none'; }
      m.dx = clamp(x, r, x1); m.dy = clamp(y, r, y1);
      const edge = Math.abs(x - m.dx) + Math.abs(y - m.dy) > r;
      if (edge !== m.dotEdge) { m.dotEdge = edge; m.dot.classList.toggle('edge', edge); }
    }
    for (let n = 0; n < 6; n++) {
      for (let i = 0; i < mates.length; i++) {
        const m = mates[i];
        if (!m.dotOn) continue;
        part(m, mx, my, r + 9, i, 1);
        for (let j = 0; j < i; j++) if (mates[j].dotOn) { const o = mates[j], x = o.dx, y = o.dy; part(o, m.dx, m.dy, 2 * r, j + 4, 0.5); part(m, x, y, 2 * r, i, 0.5); }
        m.dx = clamp(m.dx, r, x1); m.dy = clamp(m.dy, r, y1);
      }
    }
    for (const m of mates) {
      if (!m.dotOn) continue;
      put(m.dot, m.dx, m.dy);
      const a = m.a, kind = a.dead ? 3 : a.down ? 2 : pale(a) ? 1 : 0;
      if (kind !== m.dotK) { m.dotK = kind; m.dot.classList.toggle('pale', kind === 1); m.dot.classList.toggle('down', kind === 2); m.dot.classList.toggle('dead', kind === 3); }
    }
  },

  /** Their section in the list beside the chart, and which of them I am; or how long I still lie there: the chart covers everything else that says so. */
  rows() {
    const l = raid.lying;
    let h = '<h4 class="hm-h mt-h"><span>仲間</span><span' + (l ? ' class="' + (l.by ? 'help' : 'down') + '"' : '') + '>' + (!l ? '自分は' + seatNo(raid.player) + '番' : l.by ? '自分は助けられている…' : '自分は倒れた　残り' + Math.ceil(l.left) + '秒') + '</span></h4>';
    for (const m of mates) {
      const st = stateOf(m);
      h += '<div class="hm-row mt-r ' + st.k + '">' + badge(m.a) + '<span class="ml-n">' + esc(callName(m.a)) + '</span><span class="ml-l">' + (st.k === 'down' ? lies(restOf(m.a), st) : st.w) + '</span>' +
        '<span class="ml-d num">' + (gone(m.a) ? '' : far(raid.player, m.a) + 'm') + '</span></div>';
    }
    return h;
  },

  /** dev / tests */
  dbg() {
    return raid && { list: listOn ? [place.x, place.y, place.w, el.h] : null, thru, bars, cut: cutOn, told: lineTold,
      mates: mates.map((m) => ({ no: seatNo(m.a), state: m.st.w, rest: m.rest, tag: m.shown ? (m.tagName ? 'name' : 'number') : '', pin: m.pinOn ? [m.pinX, m.pinY, m.pinD] : null, dot: m.dotOn ? [Math.round(m.dx), Math.round(m.dy)] : null })) };
  },
};

/** Moves the dot of m away from (x, y) until they are `least` px apart (share: how much of the way is his); from the very same place each goes his own way. */
function part(m, x, y, least, i, share) {
  let dx = m.dx - x, dy = m.dy - y, d = Math.hypot(dx, dy);
  if (d >= least) return;
  if (d < 0.5) { dx = Math.cos(i * 2.1 - 0.6); dy = Math.sin(i * 2.1 - 0.6); d = 0; } else { dx /= d; dy /= d; }
  m.dx += dx * (least - d) * share; m.dy += dy * (least - d) * share;
}
