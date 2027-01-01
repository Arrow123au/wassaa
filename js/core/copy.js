// 引き継ぎコード: the whole progress as one text that the player carries by hand to another device or browser (core, no DOM).
//   await writeCopy(profile)   'FOGLINE1.<base64 of gzip(JSON)>.', or '' when there is nothing to carry or a raid runs
//   readCopy(text)             { ok: true, v, at, p } or { ok: false, why: 'none' | 'cut' | 'bad' | 'newer' }
// The JSON is { v: version of the game, at: when it was written, p: profile } without what belongs to one line of saves (js/core/save.js).
// Without CompressionStream (Safari before 16.4) the JSON goes out plain, behind its check sum: 'FOGLINE0.<8 hex digits><base64>.'. Read is either
// everywhere. The full stop at the end tells a code that was cut off from one that is broken.
//
// Such a text comes from anywhere, a stranger may have made it. Nothing of it is taken as it is: `clean` builds a new profile out of the fields that
// the game has, each in its kind and its range, and then it goes through migrate() like every save. So a new field of the profile belongs
// into the tables below, or it is lost on the way (tests/copy.test.mjs finds one that newProfile() has).
import { GRIDS, VERSION } from '../config.js';
import { ITEMS } from '../data/items.js';
import { PAGES } from '../data/pages.js';
import { PARCELS } from '../data/relay.js';
import { DIVE_BY_ID } from '../data/dives.js';
import { MODULES } from '../data/hideout.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { DESTINATIONS, MAPS } from '../data/maps.js';
import { SETS } from '../data/sets.js';
import { RECORDINGS } from '../data/signals.js';
import { TASK_BY_ID } from '../data/tasks.js';
import { BOARD, noticeDef } from '../game/board.js';
import { POUCHES, pouchSize } from '../game/hideout.js';
import { TRADERS, TRUST } from '../data/traders.js';
import { BARTER } from '../data/barter.js';
import { WEAR_MAX, durOf, itemSize, newItem } from '../game/itemutil.js';
import { makeGrid } from '../game/inventory.js';
import { partFits } from '../game/gun.js';
import { SLOTS, hasProgress, migrate, slotAccepts } from '../game/profile.js';
import { SKILLS } from '../game/skills.js';
import { PARTS } from '../raid/body.js';
import { cleanName } from '../net/codec.js';
import { uid } from './util.js';
import { cleanKeyMap } from './keys.js';
import { cleanMap } from './pad.js';
import { HUB_TUNES } from './music.js';
import { OWN_MAX, OWN_MIN } from './scale.js';

const TEXT = 600e3, JSON_MOST = 2e6;             // letters that are looked at, bytes that are unpacked. A real code has 2,000 to 10,000 letters
const ITEMS_MOST = 7200, DEEP = 12, ASTRAY = 1000;   // items in all (a stash full of packs that are full holds 6,900), bags in bags, things without a place of their own (a newer version may have made them larger)

// ------------------------------------------------------------------ the kinds of values: each takes what stands there and returns it, or undefined
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const num = (lo, hi) => (v) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined);
const int = (lo, hi) => (v) => (Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v))) : undefined);
const past = (v) => int(0, Date.now())(v);
const yes = (v) => (typeof v === 'boolean' ? v : undefined);
const one = (...list) => (v) => (list.includes(v) ? v : undefined);
const text = (re) => (v) => (typeof v === 'string' && re.test(v) ? v : undefined);
const orNull = (f) => (v) => (v === null ? null : f(v));
const some = (f, most) => (v) => (Array.isArray(v) ? v.slice(0, most).map((x) => f(x)).filter((x) => x !== undefined) : undefined);
const each = (list, most) => (v) => { const l = some(one(...list), most)(v); return l && [...new Set(l)]; };
/** An object of these fields, in the order in which they stand there. */
const rec = (fields) => (v) => {
  if (!isObj(v)) return undefined;
  const o = {};
  for (const k of Object.keys(v)) { const x = Object.hasOwn(fields, k) ? fields[k](v[k]) : undefined; if (x !== undefined) o[k] = x; }
  return o;
};
/** An object with keys that `ok` knows, `most` of them at most, all of one kind. */
const dict = (ok, f, most = 5000) => (v) => {
  if (!isObj(v)) return undefined;
  const o = {};
  let n = 0;
  for (const k of Object.keys(v)) { const x = n < most && ok(k) && !(k in {}) ? f(v[k], k) : undefined; if (x !== undefined) { o[k] = x; n++; } }
  return o;
};

const N = int(0, 1e9), MONEY = int(0, 999999999), SHARE = num(0, 1), PERCENT = num(0, 100);
const setItems = Object.fromEntries(SETS.map((s) => [s.id, s.items])), barters = new Set(BARTER.map((b) => 'x/' + b.id));
const sellable = (k) => barters.has(k) || (has(TRADERS, k.split('/')[0]) && has(ITEMS, k.split('/')[1]));
const all = (f, ...keys) => Object.fromEntries(keys.map((k) => [k, f]));

const SETTINGS = {
  ...all(SHARE, 'vol', 'sfx', 'amb', 'music'), tune: one(...HUB_TUNES), quality: one('low', 'med', 'high'), padSigns: one('auto', 'ps', 'xbox', 'nin'),
  ...all(yes, 'haptics', 'aimAssist', 'leftHanded', 'showFps', 'voice', 'silentAudio', 'shake', 'fullscreen', 'padSwap', 'padRumble', 'padAwake', 'padSticks', 'keySigns', 'opening', 'lootList'),
  controlScale: num(0.85, 1.25), controlOpacity: num(0.3, 1), uiScale: num(OWN_MIN, OWN_MAX), padDead: num(0.05, 0.35),
  padMap: orNull((v) => (isObj(v) ? cleanMap(v) : undefined)), keyMap: orNull((v) => (isObj(v) ? cleanKeyMap(v) : undefined)),
};
/** A request of the traders or of the story, or a notice: nothing but its id, and that has to make sense. */
const noticeId = (v) => (typeof v === 'string' && v.length <= 48 && noticeDef(v) ? v : undefined), jobId = (v) => (has(TASK_BY_ID, v) ? v : noticeId(v));
const pinned = rec({ id: noticeId, at: N, state: one('active', 'done', 'claimed', 'torn'), progress: num(0, 1e9) });
const parcelIds = PARCELS.map((x) => x.id);
const FLAGS = {
  marks: text(/^[\w!~-]{0,40000}$/),
  relay: rec({ id: orNull(one(...parcelIds)), done: each(parcelIds, parcelIds.length) }),
  ...all(yes, 'tutorial', 'trackSignal', 'ins', 'insTold'), ...all(N, 'demand', 'outs'), freeKitAt: int(-1, 1e9), shop: int(0, 0x7fffffff), map: one(...Object.keys(DESTINATIONS)),
  recordings: each(RECORDINGS.map((r) => r.id), 100), track: jobId, callsign: (v) => (typeof v === 'string' ? cleanName(v) : undefined), news: text(/^[\w.-]{1,16}$/),
  tips: dict((k) => /^\w{1,16}$/.test(k), (v) => (v ? 1 : undefined), 200), dive: rec({ id: orNull(one(...Object.keys(DIVE_BY_ID))), pages: dict((k) => has(DIVE_BY_ID, k), int(0, 99)), last: int(0, 1e7) }),
};
const STATS = {
  ...all(N, 'raids', 'survived', 'kia', 'mia', 'streak', 'bestStreak', 'unlocked', 'heads'), ...all(num(0, 1e9), 'far', 'time'), ...all(int(0, 1e12), 'bestHaul', 'totalEarned'),
  kills: rec(all(N, 'stray', 'warden', 'rival', 'boss')), guns: rec(all(N, 'pistol', 'smg', 'shotgun', 'rifle', 'lmg', 'dmr', 'sniper', 'throw')), party: rec(all(N, 'raids', 'helped', 'out')),
};
/** Everything but the goods. */
const PLAIN = {
  v: N, savedAt: past, resetAt: past, credits: MONEY, xp: N, level: int(1, 99), fresh: yes,
  stats: rec(STATS), settings: rec(SETTINGS), flags: rec(FLAGS),
  tasks: dict((k) => has(TASK_BY_ID, k), rec({ state: one('locked', 'active', 'done', 'claimed'), progress: num(0, 1e9) })),
  board: rec({ stamp: text(/^\d{0,9}\.?\d{0,9}$/), n: N, done: N, slots: some(pinned, BOARD.slots + 1), special: some(pinned, BOARD.special) }),
  trust: dict((k) => has(TRADERS, k), int(0, 1e12)),
  shop: rec({ round: N, sold: dict(sellable, N, 2000), lv: dict((k) => has(TRADERS, k), (v) => (Array.isArray(v) && v.length === 2 ? [int(1, TRUST.length)(v[0]) ?? 1, int(1, 99)(v[1]) ?? 1] : undefined)) }),
  body: orNull(rec({ hp: rec(all(SHARE, ...PARTS)), frac: each(PARTS, 20), w: PERCENT, e: PERCENT, fr: num(0, 1e6), at: past })),
  dex: text(/^[\w!~-]{0,40000}$/),
  sets: dict((k) => has(setItems, k), (v, k) => (v === true ? true : each(setItems[k], 99)(v))),
  rumor: orNull(rec({ id: one(...Object.keys(ITEMS)), map: one(...Object.keys(MAPS)), lock: one(...Object.keys(LOCK_BY_ID)), until: N })),
  skills: dict((k) => has(SKILLS, k), num(0, 9999)), skillRound: some(num(0, 1e6), 3),
  slips: rec({ laid: text(/^[\w-]{0,40}$/), read: each(PAGES.map((q) => q.n), PAGES.length), gifts: int(0, 4), ...all(N, 'used', 'dug', 'opened') }),
};

/** The cells of a grid: (it, x, y) → can it have its place there? Then it has it. */
const ground = (w, h) => {
  const taken = new Set();
  return (it, x, y) => {
    const [a, b] = itemSize(it), cells = [];
    if (x < 0 || y < 0 || x + a > w || y + b > h) return false;
    for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) cells.push(j * w + i);
    if (cells.some((c) => taken.has(c))) return false;
    for (const c of cells) taken.add(c);
    return true;
  };
};

/** A profile out of what the text holds. Goods keep their places; what no slot and no gun takes goes into the stash. Throws when it is too much. */
export function clean(raw) {
  let count = 0, lost = 0;
  const names = new Set(), spare = [];
  const astray = () => { if (++lost > ASTRAY) throw new Error('astray'); };
  const item = (v, deep = 0) => {
    const d = isObj(v) && has(ITEMS, v.id) && ITEMS[v.id];
    if (!d) return undefined;
    if (++count > ITEMS_MOST || deep > DEEP) throw new Error('too much');
    const gun = d.type === 'weapon', most = gun ? WEAR_MAX : durOf(d);
    const o = rec({
      u: (u) => { if (text(/^[a-z0-9]{1,24}$/i)(u) && !names.has(u)) { names.add(u); return u; } }, id: () => d.id, r: (r) => (r ? 1 : undefined), issued: (x) => (x === true ? true : undefined), lent: (x) => (x === true ? true : undefined),
      ...(d.stack && { n: int(1, 999) }), ...((d.uses > 1 || d.entry) && { q: int(0, d.uses) }), ...(most && all(num(0, most), 'd', 'm')),
      ...(gun && {
        ld: (l) => { const a = l && has(ITEMS, l.a) && ITEMS[l.a], fits = a && a.type === 'ammo' && a.caliber === d.caliber; return rec({ a: () => (fits ? a.id : null), n: int(0, fits ? 250 : 0), i: int(0, 250) })(l); },
        p: (parts) => {
          const on = dict((s) => has(ITEMS, parts[s]) && ITEMS[parts[s]].type === 'part', (id, s) => { if (ITEMS[id].slot === s && partFits(d, id)) return id; spare.push(newItem(id)); })(parts);
          return on && Object.keys(on).length ? on : undefined;
        },
      }),
      ...(d.grid && (d.type === 'rig' || d.type === 'backpack') && { g: (g) => grid(g, d.grid[0], d.grid[1], deep + 1) }),
    })(v);
    o.u ??= uid('i');
    return o;
  };
  const grid = (v, W, H, deep = 0) => {
    if (!isObj(v)) return undefined;
    const w = int(1, W)(v.w), h = int(1, H)(v.h), free = ground(w, h);
    if (!w || !h) return undefined;
    const entry = (e) => {
      const it = isObj(e) ? item(e.it, deep) : undefined;
      if (!it) return undefined;
      const o = rec({ it: () => it, x: int(0, w - 1), y: int(0, h - 1) })(e);
      if (!free(it, o.x ??= 0, o.y ??= 0)) astray();
      return o;
    };
    return rec({ w: () => w, h: () => h, k: one('stash', 'pockets', 'pouch', 'rig', 'bp', 'loot'), items: some(entry, 1e5) })(v);
  };
  const slot = (k) => (v) => {
    const it = item(v);
    if (it && slotAccepts(k, it)) return it;
    if (it) spare.push(it);
    return null;
  };
  const pouch = POUCHES.at(-1), goods = some(item, 1000);
  const p = rec({
    ...PLAIN,
    stash: (v) => grid(isObj(v) ? { ...v, w: GRIDS.stash[0] } : v, GRIDS.stash[0], 400),      // it grows downwards only
    loadout: rec({ ...Object.fromEntries(SLOTS.map((k) => [k, slot(k)])), pockets: (v) => grid(v, ...GRIDS.pockets), pouch: (v) => grid(v, ...pouch) }),
    hideout: rec({ ...Object.fromEntries(Object.entries(MODULES).map(([k, m]) => [k, int(0, m.levels.length)])), tray: goods }),
    returns: some(rec({ round: N, items: goods }), 1000),
  })(raw);
  if (spare.length) { p.stash ??= makeGrid(...GRIDS.stash, 'stash'); p.stash.items ??= []; for (const it of spare) { astray(); p.stash.items.push({ it, x: -1, y: -1 }); } }
  return p;
}

/** … and as the game opens a save. That finds a place for what lies on something else, in its bag; what has no room there goes into the stash, which grows for it. */
function open(raw) {
  const p = migrate(clean(raw)), lo = p.loadout, over = [];
  [lo.pouch.w, lo.pouch.h] = pouchSize(p);      // earned with the 金庫 and the story, whatever the code says: the game itself never makes a larger one
  const look = (g) => {
    const free = ground(g.w, g.h);
    g.items = g.items.filter(({ it, x, y }) => { if (it.g) look(it.g); return free(it, x, y) || !over.push(it); });
  };
  for (const g of [p.stash, lo.pockets, lo.pouch, lo.rig?.g, lo.backpack?.g]) if (g) look(g);
  for (const it of over) p.stash.items.push({ it, x: -1, y: -1 });
  return migrate(p);
}

// ------------------------------------------------------------------ bytes and letters
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replaceAll('+', '-').replace(/=+$/, ''); };
const unb64 = (s) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

let table = null;
/** CRC-32, as gzip has it. */
export function crc32(bytes) {
  table ??= Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  let c = -1;
  for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

/** Bases of the lengths (from 3) and the distances (from 1) of deflate, out of their extra bits. */
const bases = (n, from, extra) => { const out = []; for (let i = 0; i < n; i++) { out.push(from); from += 1 << extra(i); } return out; };
const lenBits = (i) => (i < 8 || i === 28 ? 0 : (i >> 2) - 1), farBits = (i) => (i < 4 ? 0 : (i >> 1) - 1);
const LENS = bases(28, 3, lenBits).concat(258), FARS = bases(30, 1, farBits);
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

/**
 * gzip → bytes, `most` of them at most; throws when anything is wrong. Of our own and not DecompressionStream: that one is missing where a code
 * from a newer phone has to open as well, and it unpacks a whole piece before anybody can say that it is enough.
 */
export function gunzip(src, most) {
  let at = 10, bits = 0, have = 0, n = 0, out = new Uint8Array(Math.min(most, 65536));
  const bad = () => { throw new Error('gzip'); };
  const get = (k) => {
    while (have < k) { if (at >= src.length) bad(); bits |= src[at++] << have; have += 8; }
    const v = bits & ((1 << k) - 1);
    bits >>>= k; have -= k;
    return v;
  };
  const room = (k) => { if (n + k > most) bad(); if (n + k > out.length) { const o = new Uint8Array(Math.min(most, Math.max(n + k, out.length * 2))); o.set(out); out = o; } };
  const tree = (lens) => {
    const count = new Uint16Array(16), from = new Uint16Array(17), sym = new Uint16Array(lens.length);
    for (const l of lens) count[l]++;
    count[0] = 0;
    for (let l = 1, left = 1; l < 16; l++) { left = left * 2 - count[l]; if (left < 0) bad(); from[l + 1] = from[l] + count[l]; }
    lens.forEach((l, s) => { if (l) sym[from[l]++] = s; });
    return { count, sym };
  };
  const next = ({ count, sym }) => {
    for (let l = 1, code = 0, first = 0, i = 0; l < 16; l++) {
      code |= get(1);
      if (code - first < count[l]) return sym[i + code - first];
      i += count[l]; first = (first + count[l]) << 1; code <<= 1;
    }
    return bad();
  };
  if (src.length < 18 || src[0] !== 0x1f || src[1] !== 0x8b || src[2] !== 8 || src[3]) bad();
  for (let last = 0; !last;) {
    last = get(1);
    const type = get(2);
    if (type === 0) {
      bits = have = 0;
      const k = src[at] | src[at + 1] << 8;
      if (at + 4 + k > src.length || (k ^ 0xffff) !== (src[at + 2] | src[at + 3] << 8)) bad();
      room(k); out.set(src.subarray(at += 4, at += k), n); n += k;
      continue;
    }
    if (type === 3) bad();
    let words = Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)), fars = new Array(30).fill(5);
    if (type === 2) {
      const w = get(5) + 257, f = get(5) + 1, c = get(4) + 4, small = new Array(19).fill(0), lens = [];
      for (let i = 0; i < c; i++) small[ORDER[i]] = get(3);
      for (const t = tree(small); lens.length < w + f;) {
        const s = next(t);
        if (s < 16) { lens.push(s); continue; }
        if (s === 16 && !lens.length) bad();
        const again = s === 16 ? 3 + get(2) : s === 17 ? 3 + get(3) : 11 + get(7), l = s === 16 ? lens.at(-1) : 0;
        for (let i = 0; i < again; i++) lens.push(l);
      }
      if (lens.length > w + f) bad();
      words = lens.slice(0, w); fars = lens.slice(w);
    }
    const W = tree(words), F = tree(fars);
    for (let s; (s = next(W)) !== 256;) {
      if (s < 256) { room(1); out[n++] = s; continue; }
      if (s > 285) bad();
      const len = LENS[s - 257] + get(lenBits(s - 257)), f = next(F);
      if (f > 29) bad();
      const far = FARS[f] + get(farBits(f));
      if (far > n) bad();
      room(len);
      for (let i = 0; i < len; i++, n++) out[n] = out[n - far];
    }
  }
  const got = out.subarray(0, n), end = new DataView(src.buffer, src.byteOffset + at, src.length - at);
  if (end.byteLength !== 8 || end.getUint32(0, true) !== crc32(got) || end.getUint32(4, true) !== n) bad();
  return got;
}
async function gzip(bytes) {
  if (typeof CompressionStream !== 'function') return null;
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
}

// ------------------------------------------------------------------ the code
/** [0 ALPHA, 1 BETA, 2 neither; the numbers] */
const rank = (v) => [/alpha/i.test(v) ? 0 : /beta/i.test(v) ? 1 : 2, ...(/\d+(\.\d+)*/.exec(v)?.[0] ?? '0').split('.').map(Number)];
/** Is version a of the game newer than b? */
export function newer(a, b) {
  const x = rank(a), y = rank(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

/** Is there anything to carry? (A reset save has none, although the cloud keeps it.) */
export const worthCopy = (p) => !!p && !p.inRaid && hasProgress({ ...p, resetAt: 0 });

export async function writeCopy(profile, now = Date.now()) {
  if (!worthCopy(profile)) return '';
  const { sync, rev, wid, inRaid, cut, ...p } = profile;
  const raw = new TextEncoder().encode(JSON.stringify({ v: VERSION, at: now, p }));
  const zip = await gzip(raw).catch(() => null);
  return (zip ? 'FOGLINE1.' + b64(zip) : 'FOGLINE0.' + crc32(raw).toString(16).padStart(8, '0') + b64(raw)) + '.';
}

// What a mail, a chat or a memo puts into a long word or around it: spaces and line breaks, signs that cannot be seen, quotation marks, marks of a quoted line
const NOISE = /[\s\p{C}\p{DI}"'`´“”„‟‘’‚‛«»‹›<>|*\\=~^]/gu;

export function readCopy(pasted) {
  const no = (why) => ({ ok: false, why });
  if (typeof pasted !== 'string') return no('none');
  const from = Math.max(0, pasted.indexOf('FOGLINE'));
  const plain = pasted.slice(from, from + TEXT).normalize('NFKC').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/。/g, '.').replace(NOISE, '');
  // a code that is cut ends where the next one begins
  const found = plain.split(/(?=FOGLINE\d{1,4}\.[\w+/-]{40})/).flatMap((s) => [...s.matchAll(/FOGLINE(\d{1,4})\.([\w+/-]*)(\.?)/g)]), code = found.findLast((m) => m[2].length > 40) || found.at(-1);
  if (!code) return no('none');
  const [, kind, body, end] = code;
  if (+kind > 1) return no('newer');
  if (!end) return no('cut');
  try {
    let bytes = unb64(+kind ? body : body.slice(8));
    if (+kind) bytes = gunzip(bytes, JSON_MOST);
    else if (bytes.length > JSON_MOST || crc32(bytes) !== parseInt(body.slice(0, 8), 16)) return no('bad');
    const c = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!isObj(c) || !text(/^[\w .-]{1,24}$/)(c.v) || !isObj(c.p)) return no('bad');
    if (newer(c.v, VERSION)) return no('newer');
    const p = open(c.p);
    return worthCopy(p) ? { ok: true, v: c.v, at: past(c.at) || p.savedAt, p } : no('bad');
  } catch (e) { return no('bad'); }
}
