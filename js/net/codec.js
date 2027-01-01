// What the pages of one raid tell each other (docs/SYSTEMS.md §18): one presence object per page, and here how it is written and read.
// Every record stands here once, as a table of its fields; the kind of a field says how many bits it takes and what they mean.
// Writing, reading and the check of what comes in all go by that table, so the three can never disagree.
//   Reading never throws and never gives a value outside its range. A broken field is null and the rest stays usable; a text that cannot
// be the record at all (wrong length, a strange letter, bits left over) is null as a whole.
//   Nothing of the game is known here: plain objects go in and come out. Who may say what, and how often, is for link.js to judge.
//   Six bits a letter, and only letters that JSON never escapes: a message is as long as it looks.
import { TAU } from '../core/util.js';

/** Goes up with every change of a table below. It stands in the name of the raid's room: pages that write differently never meet. */
export const PROTOCOL = 6;
export const roomName = (code) => 'fl' + PROTOCOL + '-' + code.toLowerCase();      // the platform allows ^[a-z0-9][a-z0-9_.-]{0,47}$
/** A short sum over a list of texts. Items travel as their place in the catalogue, so both pages must have the same one in the same order. */
export function fingerprint(list) {
  let h = 0x811c9dc5;
  for (const s of list) for (let i = 0; i <= s.length; i++) h = Math.imul(h ^ (i < s.length ? s.charCodeAt(i) : 10), 0x01000193);
  return (h >>> 0).toString(36);
}

export const TICKS = 100;                                        // clocks run in whole steps of 10 ms: the same shot has the same number in every message
export const LIMIT = 4000;                                       // bytes of a message; the room refuses more than 4,096, and then the whole of it

// ------------------------------------------------------------------ kinds of fields
const NUM = 0, UP = 1, TURN = 2, SIGNED = 3, CLOCK = 4, FLAG = 5, WORD = 6, NTH = 7;
const kind = (how, bits, o) => ({ how, bits, step: 1, count: 2 ** bits, words: null, times: 0, free: how === NTH, ...o });
/** 0, step, 2 step, …: as many as the bits can say */
const num = (bits, step = 1) => kind(NUM, bits, { step });
/** a share from 0 to 1, rounded up: who has a little left must not look as if he had nothing */
const share = (bits) => kind(UP, bits, { step: 1 / (2 ** bits - 1) });
/** a direction, read as -π … π */
const turn = (bits) => kind(TURN, bits, { step: TAU / 2 ** bits });
/** something around 0 */
const around = (bits, step) => kind(SIGNED, bits, { step });
/** ticks that go round; near() and before() find the full number again */
const clock = (bits) => kind(CLOCK, bits);
const flag = kind(FLAG, 1);
/** one of these words; what is not among them is written as the first */
const word = (bits, ...words) => kind(WORD, bits, { words, count: words.length });
/** which one of `count` things, or none of them: null, the same as a broken one */
const nth = (bits, count) => kind(NTH, bits, { count });
/** the same, but in this record it has to be one */
const must = (k) => ({ ...k, free: false });
/** a row of the same kind */
const row = (times, k) => ({ ...k, times });

/** The whole number that stands for v. Never throws: what is too large becomes the largest, nonsense the smallest (or none). */
function toBits(k, v) {
  let n;
  switch (k.how) {
    case FLAG: return v ? 1 : 0;
    case TURN: return Math.round(v / k.step) & (k.count - 1);
    case WORD: n = k.words.indexOf(v); return n > 0 ? n : 0;
    case NTH: return Number.isInteger(v) && v >= 0 && v < k.count ? v : 2 ** k.bits - 1;
    case CLOCK: n = v % k.count; return n < 0 ? n + k.count : n || 0;
    case SIGNED: n = (Math.round(v / k.step) || 0) + k.count / 2; break;
    case UP: n = Math.ceil(v / k.step - 1e-6); break;
    default: n = Math.round(v / k.step);
  }
  return n > 0 ? (n < k.count ? n : k.count - 1) : 0;
}
/** And back: a value of this kind, or null. */
function fromBits(k, n) {
  switch (k.how) {
    case FLAG: return n === 1;
    case TURN: return (n > k.count / 2 ? n - k.count : n) * k.step;
    case WORD: return n < k.count ? k.words[n] : null;
    case NTH: return n < k.count ? n : null;
    case SIGNED: return (n - k.count / 2) * k.step;
    case UP: return n / (k.count - 1);
    default: return n * k.step;
  }
}

/** The full number behind a clock of so many bits: the one nearest to what was expected. */
export const near = (n, bits, expected) => { const m = 2 ** bits; return expected + ((n - expected) % m + m * 1.5) % m - m / 2; };
/** The same for something that cannot lie in the future: the last such number up to `now`. */
export const before = (n, bits, now) => { const m = 2 ** bits; return now - ((now - n) % m + m) % m; };

// ------------------------------------------------------------------ the records
const record = (fields) => {
  const rows = Object.entries(fields).map(([name, k]) => ({ name, ...k })), bits = rows.reduce((n, k) => n + k.bits * (k.times || 1), 0);
  return { rows, bits, chars: Math.ceil(bits / 6) };
};
export const PLACE = 14, FOES = 255, EXITS = 9, SEATS = 4;       // bits for a pixel of 512 tiles; enemies in a whole raid; exits; people
const foe = nth(8, FOES), exit = nth(4, EXITS);

/** `p`: where I am and what I do, on every message, with my own clock (18 bits: 43 minutes) to which everything else in it refers. */
export const ME = record({
  at: clock(18), x: num(PLACE + 1, 0.5), y: num(PLACE + 1, 0.5), face: turn(8), aim: turn(9), gait: word(2, 'stand', 'sneak', 'walk', 'sprint'), hp: share(6),
  life: word(2, 'up', 'down', 'dead', 'out'), act: word(4, '', 'reload', 'heal', 'throw', 'search', 'unlock', 'help', 'radio', 'exit', 'away', 'strike'),
  gun: num(2), lamp: num(2), laser: flag, bleed: flag, exit, rest: num(6),       // lamp: 0 off, else its strength; rest: s that he can still lie there (life 'down')
  paid: flag,                                                                    // the card for this crossing is spent, as far as he knows (CoRaid.crossing)
});
/** `l`: what I look like, and how well others hear me. Items are numbers up to 16,383; 0 is none, so the caller counts from 1.
 *  reach: px from which a shot of this gun is heard, with its parts and the round that is in it (the loudest there is: 2,822). */
export const LOOK = record({
  gun0: num(14), gun1: num(14), quiet0: flag, quiet1: flag, reach0: num(7, 24), reach1: num(7, 24), armor: num(3), helmet: num(3), pack: num(2), skill: num(2), loud: num(5, 0.05),
  mist: num(4, 3), metal: num(4, 4),                                             // 霧隠れ and 鉄板の忍び足 (js/raid/body.js), in %: both are asked where the enemies are thought for
});
/** `f`: whose world I follow, and its term (seat.js). A host who leaves names the next one here. raid: which one of this room's, so that nothing
 *  of the last raid gets into the next. */
export const FOLLOW = record({ host: num(2), term: num(10), raid: num(6) });
/** `a`: of every seat the number of the next event I need (16 bits: they never go round in one raid); and for one seat in turn the clock of
 *  its last message and how many ticks I have had it: from that he knows the time there and back. */
export const ACK = record({ need: row(SEATS, num(16)), to: num(2), heard: clock(18), held: num(8) });

/** `s`: shots of the last half second. age: ticks before the clock of this message. target: a seat, 4 another enemy, null nobody;
 *  error: how far off the target he aims, mark: which part of the body it would hit. */
const SHOTS = record({ own: num(5), foes: num(6) });
const SHOT = record({ age: num(6), aim: turn(10) });
const FOE_SHOT = record({ age: num(6), aim: turn(10), foe: must(foe), target: nth(3, SEATS + 1), error: around(9, 0.0035), mark: num(4) });

/** `e`: things that must arrive, sent again until everybody has them. Each with the low 12 bits of the sender's clock (41 s). */
const EVENTS = record({ first: num(16), count: num(8) });
const EVENT = record({ type: num(5), at: clock(12) });
const place = { x: num(PLACE), y: num(PLACE) };
const TYPES = Object.entries({
  // All pellets of one shot on one enemy are one hit. dmg: what it has taken off his hit points; part: 0 head, 1 body, 2 limbs, + 3 if armour was in the way;
  // flags: 1 a bleeding wound, 2 the armour has stopped it, 4 it leaves behind what the 持ち味 of the gun or the round does (raid/traits.js leave)
  // 8 a close strike, for which neither range nor wear comes from the gun in hand
  hit: { foe: must(foe), dmg: num(12, 0.5), part: num(3), flags: num(4) },
  door: { n: num(3), open: flag, own: flag },                                       // own: it has cost him a use of his key (as with pay)
  switch: { n: num(2), left: num(7, 0.5) },                                      // left: s until what it calls is there, as in the world (until)
  pay: { exit: must(exit), own: flag },                                          // own: he has paid for it himself, and does not only say once more that it is open
  lock: { n: num(6) },                                                           // counted like the locks of the world, not like the boxes
  box: { n: must(nth(9, 511)) },                                                 // a rival takes something. In pairs: 255 + his number, then 0 for the crate or the number of the body (coworld.js)
  // when: how late it was in the raid, in s, for a host who slept then (coworld.js died). With the place, so that he lies at the same spot on every page
  // stock: charges of the original medicines and throwables at death (raid/remains.js)
  died: { foe: must(foe), by: nth(3, SEATS), head: flag, helpers: row(SEATS, flag), when: num(11), stock: num(24), ...place },
  toss: { kind: num(8), foe, ...place, tx: num(PLACE), ty: num(PLACE), fuse: num(8, 0.05) },      // foe: null = he himself has thrown it
  noise: { kind: num(4), r: num(6, 32) },
  voice: { foe: must(foe), line: num(4) },
  help: { who: num(2) },                                                         // the seat he helps up
  call: { kind: num(4), ...place },
  out: { how: word(2, 'left', 'dead', 'exit'), exit },
  pulse: { foe: must(foe), rage: flag, ...place },                               // the mark that a chief of the atoll puts on the ground
  glare: { ...place },                                                           // the light of his 暁の羅針 (raid/charm.js): once in a raid
}).map(([type, fields]) => ({ type, ...record(fields) }));
const TYPE = new Map(TYPES.map((r, i) => [r.type, i]));
export const EVENT_TYPES = TYPES.map((r) => r.type);

/** `w`: the world, from its host only, and everything in it as it is, not as it changes: whoever missed something is right again. t is the clock of
 *  the raid. foes and later: see packWorld. The limits are those of the widest maps: 8 doors, 4 switches, 9 exits, 64 locks. */
const WORLD = record({
  t: clock(18), count: num(8), later: num(8), doors: row(8, flag), switches: row(4, flag), exits: row(EXITS, num(2)), locks: row(64, flag),
  until: row(4, num(7, 0.5)),                                    // s until that is there which each of the panels has called, 0: nothing is on its way
  supply: num(4), sx: num(PLACE - 5), sy: num(PLACE - 5), tide: num(2), signal: num(3), signalT: num(7), wave: num(8),        // wave: s until the next ones come in
});
const FOE = record({
  x: num(PLACE), y: num(PLACE), aim: turn(7), gait: word(2, 'stand', 'sneak', 'walk', 'sprint'), alert: num(2),
  act: word(3, '', 'reload', 'heal', 'throw', 'search', 'radio', 'exit'), hp: share(5), target: nth(3, SEATS + 1), gun: num(1), lamp: flag, laser: flag,
});
const KIND = 3;                                                  // bits for what sort of enemy somebody is who came later

/** The longest these can be. With everybody alive whom a raid can hold (255), the most shots and the longest call sign a message comes to 3,000 bytes:
 *  there is always room for a thousand bytes of events, and enemies need not take turns. */
const OWN = 31, OTHER = 63;                                      // so many shots at most, of my own and of enemies
const WORLD_MOST = Math.ceil((WORLD.bits + FOES * (KIND + 1 + FOE.bits)) / 6), SHOTS_MOST = Math.ceil((SHOTS.bits + OWN * SHOT.bits + OTHER * FOE_SHOT.bits) / 6);

// ------------------------------------------------------------------ writing
const ABC = Uint8Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', (c) => c.charCodeAt(0));
const page = new Uint8Array(LIMIT);                              // nothing here waits for anything, so one sheet of paper is enough
let at = 0, acc = 0, have = 0;
const start = () => { at = acc = have = 0; };
/** The low `bits` (24 at most) of n. */
function put(n, bits) {
  acc = acc << bits | n; have += bits;
  while (have >= 6) { have -= 6; page[at++] = ABC[acc >>> have & 63]; }
}
function putRecord(rec, o) {
  for (const k of rec.rows) {
    const v = o[k.name];
    if (!k.times) put(toBits(k, v), k.bits);
    else for (let i = 0; i < k.times; i++) put(toBits(k, v ? v[i] : undefined), k.bits);
  }
}
const end = () => { if (have) put(0, 6 - have); return String.fromCharCode.apply(null, page.subarray(0, at)); };
const pack = (rec, o) => { start(); putRecord(rec, o || {}); return end(); };

/** The newest of them, if there are more than fit. */
function packShots(o) {
  const own = ((o && o.own) || []).slice(-OWN), foes = ((o && o.foes) || []).slice(-OTHER);
  start(); putRecord(SHOTS, { own: own.length, foes: foes.length });
  for (const x of own) putRecord(SHOT, x);
  for (const x of foes) putRecord(FOE_SHOT, x);
  return end();
}

/** As many of the list as fit into `room` letters; the others follow when these have arrived everywhere. */
function packEvents(o, room) {
  const list = (o && o.list) || []; let bits = EVENTS.bits, count = 0;
  while (count < list.length && count < 255 && (bits += EVENT.bits + TYPES[TYPE.get(list[count].type)].bits) <= room * 6) count++;
  start(); putRecord(EVENTS, { first: o && o.first, count });
  for (let i = 0; i < count; i++) { const e = list[i], type = TYPE.get(e.type); putRecord(EVENT, { type, at: e.at }); putRecord(TYPES[type], e); }
  return end();
}

const lives = (f) => f !== null && typeof f === 'object';
/** foes: by number, everybody who ever was in this raid: the state of who lives, 'dead' for a body, null for who has left the map.
 *  later: of the last of them, who were not there at the start, what sort they are (0 … 7). */
function packWorld(w) {
  const foes = (w.foes || []).slice(0, FOES), later = (w.later || []).slice(0, foes.length);
  start(); putRecord(WORLD, { ...w, count: foes.length, later: later.length });
  for (const k of later) put(k & 7, KIND);
  for (const f of foes) if (lives(f)) put(1, 1); else put(f === 'dead' ? 1 : 0, 2);
  for (const f of foes) if (lives(f)) putRecord(FOE, f);
  return end();
}

// ------------------------------------------------------------------ reading
const SIX = new Int8Array(128).fill(-1);
ABC.forEach((c, i) => { SIX[c] = i; });
class Reader {
  constructor(text) { this.text = text; this.i = 0; this.acc = 0; this.have = 0; this.bad = false; }
  get(bits) {
    while (this.have < bits) {
      const c = this.i < this.text.length ? this.text.charCodeAt(this.i++) : 128, n = c < 128 ? SIX[c] : -1;
      if (n < 0) { this.bad = true; return 0; }
      this.acc = this.acc << 6 | n; this.have += 6;
    }
    this.have -= bits;
    return this.acc >>> this.have & ((1 << bits) - 1);
  }
  /** Nothing strange, nothing missing, nothing left over. */
  get done() { return !this.bad && this.i === this.text.length && this.have < 6 && !(this.acc & ((1 << this.have) - 1)); }
}
const open = (text, most) => (typeof text === 'string' && text.length > 0 && text.length <= most ? new Reader(text) : null);
function getRecord(r, rec) {
  const o = {};
  for (const k of rec.rows) {
    if (!k.times) o[k.name] = fromBits(k, r.get(k.bits));
    else { const l = o[k.name] = []; for (let i = 0; i < k.times; i++) l.push(fromBits(k, r.get(k.bits))); }
  }
  return o;
}
/** Is there everything without which the record says nothing? */
const whole = (rec, o) => rec.rows.every((k) => k.free || o[k.name] !== null);
function unpack(rec, text) {
  const r = open(text, rec.chars), o = r && getRecord(r, rec);
  return r && r.done ? o : null;
}

function readShots(text) {
  const r = open(text, SHOTS_MOST);
  if (!r) return null;
  const n = getRecord(r, SHOTS), own = [], foes = [];
  for (let i = 0; i < n.own && !r.bad; i++) own.push(getRecord(r, SHOT));
  for (let i = 0; i < n.foes && !r.bad; i++) foes.push(getRecord(r, FOE_SHOT));
  return r.done ? { own, foes: foes.filter((x) => whole(FOE_SHOT, x)) } : null;
}
/** An event that says nothing keeps its place as null: the ones after it have their numbers. */
function readEvents(text) {
  const r = open(text, LIMIT);
  if (!r) return null;
  const { first, count } = getRecord(r, EVENTS), list = [];
  for (let i = 0; i < count; i++) {
    const head = getRecord(r, EVENT), rec = TYPES[head.type];
    if (r.bad || !rec) return null;                              // where the next one begins, nobody can tell
    const e = getRecord(r, rec);
    list.push(whole(rec, e) ? { type: rec.type, at: head.at, ...e } : null);
  }
  return r.done ? { first, list } : null;
}
function readWorld(text) {
  const r = open(text, WORLD_MOST);
  if (!r) return null;
  const { count, later: n, ...w } = getRecord(r, WORLD), later = [], foes = [];
  if (r.bad || n > count) return null;
  for (let i = 0; i < n; i++) later.push(r.get(KIND));
  for (let i = 0; i < count; i++) foes.push(r.get(1) ? undefined : r.get(1) ? 'dead' : null);
  for (let i = 0; i < count && !r.bad; i++) if (foes[i] === undefined) foes[i] = getRecord(r, FOE);
  return r.done ? { ...w, later, foes } : null;
}

// ------------------------------------------------------------------ the whole of it
/** A call sign as it may be shown: up to 8 letters, without anything that steers, turns the direction of writing or cannot be seen. */
export function cleanName(s) {
  if (typeof s !== 'string') return '';
  const plain = s.slice(0, 200).replace(/[\p{C}\p{DI}\p{Zl}\p{Zp}\u2800]/gu, '').replace(/\s+/gu, ' ').trim();
  return [...plain].slice(0, 8).join('').trim();
}

const utf8 = new TextEncoder();

/**
 * The presence object of a page from { me, look, follow, name, ack, shots: { own, foes }, events: { first, list }, world }.
 * world only from the host; without one the key is taken away (null). The events get whatever is left of the message.
 */
export function encode(o) {
  const d = {
    p: pack(ME, o.me), l: pack(LOOK, o.look), f: pack(FOLLOW, o.follow), n: cleanName(o.name), a: pack(ACK, o.ack), s: packShots(o.shots),
    w: o.world ? packWorld(o.world) : null, e: '',
  };
  let left = LIMIT - 1 - utf8.encode(JSON.stringify(d.n)).length + d.n.length + 2;       // {"p":"…","l":"…", …}: 7 around every part and one more
  for (const k in d) if (d[k] !== null) left -= 7 + d[k].length;
  d.e = packEvents(o.events, left);
  return d;
}
/** Nothing of all that any more: the last word of a page that nobody shall hear from again. */
export const SILENCE = { p: null, l: null, f: null, n: null, a: null, s: null, e: null, w: null };
/** And back. Whatever is missing or broken is null. */
export function decode(d) {
  const { p, l, f, n, a, s, e, w } = d && typeof d === 'object' ? d : {};
  return {
    me: unpack(ME, p), look: unpack(LOOK, l), follow: unpack(FOLLOW, f), name: typeof n === 'string' ? cleanName(n) : null, ack: unpack(ACK, a),
    shots: readShots(s), events: readEvents(e), world: readWorld(w),
  };
}
