// 図鑑 and collections (core). Pure data logic, no DOM.
//   p.dex    discoveries stored as individual codes and compact pages (dexpack.js)
//   p.sets   { <set id>: true (handed in) | [ids handed in so far] }
//   p.rumor  { id, map, lock, until } a 幻 item lies in that locked container until the round `until` (shop.js shopRound)
import { ITEMS } from '../data/items.js';
import { RARES } from '../data/pools.js';
import { LOCKS } from '../data/locks.js';
import { PERKS, SETS } from '../data/sets.js';
import { MAPS } from '../data/maps.js';
import { def, newItem } from './itemutil.js';
import { allItems, autoPlace, takeItems } from './inventory.js';
import { addTrust, shopRound } from './shop.js';
import { storyPerk } from './campaign.js';
import { DIGITS, readIndex, writeIndex } from './dexpack.js';

const codes = new Map();
/** Four characters for an item id (24 bits of FNV-1a). tests/data.test.mjs makes sure that no two items share one. */
export function dexCode(id) {
  let c = codes.get(id);
  if (c) return c;
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  h = (h ^ (h >>> 24)) >>> 0;
  c = '';
  for (let i = 0; i < 4; i++) c += DIGITS[(h >>> (i * 6)) & 63];
  codes.set(id, c);
  return c;
}

let cache = { s: null, set: null };
function known(p) {
  const s = typeof p.dex === 'string' ? p.dex : '';
  if (cache.s !== s) cache = { s, set: readIndex(s) };
  return cache.set;
}
export const inDex = (p, id) => known(p).has(dexCode(id));
// A player's own marks are independent of discoveries. The same compact pages let every
// kind be marked without filling the save with names. Keeping a separate cache also means
// a mark on an unknown silhouette never changes which names a search may reveal.
let marked = { text: '', set: new Set() };
function marks(p) {
  const text = p?.flags?.marks || '';
  if (marked.text !== text) marked = { text, set: readIndex(text) };
  return marked.set;
}
export const isMarked = (p, id) => !!p?.flags?.marks && Object.hasOwn(ITEMS, id) && marks(p).has(dexCode(id));

/** A sale also takes whatever is fitted, loaded or packed inside. */
export function hasMarked(p, it) {
  if (!p?.flags?.marks || !it) return false;
  if (isMarked(p, it.id) || (it.ld?.n > 0 && isMarked(p, it.ld.a))) return true;
  if (it.p && Object.values(it.p).some(id => isMarked(p, id))) return true;
  // A sealed box is still one object. Its contents are in the catalogue until it is opened.
  if (ITEMS[it.id]?.parcel?.some(({ id }) => isMarked(p, id))) return true;
  return !!it.g?.items.some(e => hasMarked(p, e.it));
}

/** Set or remove a mark on a kind, not on the individual object. Idempotent on repeated input. */
export function setMarked(p, id, on) {
  if (!p?.flags || p.inRaid || !Object.hasOwn(ITEMS, id) || ITEMS[id].issue) return false;
  const code = dexCode(id), before = marks(p);
  if (before.has(code) === !!on) return false;
  const set = new Set(before);
  if (on) set.add(code); else set.delete(code);
  p.flags.marks = writeIndex(set);
  marked = { text: p.flags.marks, set };
  return true;
}

/** Write ids into the 図鑑. Returns the new ones. */
export function dexAdd(p, ids) {
  const k = known(p), fresh = [];
  for (const id of ids) {
    if (!Object.hasOwn(ITEMS, id) || ITEMS[id].issue) continue;
    const c = dexCode(id);
    if (k.has(c)) continue;
    k.add(c); fresh.push(id);
  }
  if (fresh.length) { p.dex = writeIndex(k); cache = { s: p.dex, set: k }; }
  return fresh;
}
/** Everything in the stash and on the player counts as known. */
export function dexNote(p, grids) {
  const ids = new Set();
  for (const it of allItems(grids)) { ids.add(it.id); if (it.p) for (const s in it.p) ids.add(it.p[s]); if (it.ld && it.ld.a) ids.add(it.ld.a); }
  return dexAdd(p, ids);
}
const ALL = Object.keys(ITEMS);
/** { have, of } over all items, or over those `pred` takes. */
export function dexCount(p, pred = null) {
  let have = 0, of = 0;
  for (const id of ALL) if (!pred || pred(ITEMS[id])) { of++; if (inDex(p, id)) have++; }
  return { have, of };
}

// ------------------------------------------------------------------ collections
const setById = new Map(SETS.map((s) => [s.id, s]));
export { SETS };
const plain = (it) => !it.issued;
const offerings = (p) => new Set(allItems([p.stash]).filter(plain).map((it) => it.id));
/** One fresh inventory pass for a whole screen, also covering goods inside a bag. Never cache across a trade. */
export function setStates(p) {
  const stock = offerings(p);
  return SETS.map((s) => setState(p, s.id, stock));
}
/** State of a collection: { set, items: [{ id, given, have }], done, ready } */
export function setState(p, id, stock = offerings(p)) {
  const s = setById.get(id), st = (p.sets && p.sets[id]) || [];
  const done = st === true;
  const items = s.items.map((i) => ({ id: i, given: done || st.includes(i), have: !done && !st.includes(i) && stock.has(i) }));
  return { set: s, items, done, given: items.filter((i) => i.given).length, ready: !done && items.some((i) => i.have) };
}
/** Collections an item belongs to and that still want it. */
export function setsWanting(p, itemId) {
  return SETS.filter((s) => s.items.includes(itemId) && !(p.sets && (p.sets[s.id] === true || (p.sets[s.id] || []).includes(itemId))));
}
/** Hand in every piece the stash has. The last one brings the reward. Returns { ok, msg, n, done, reward }. */
export function handIn(p, id) {
  const s = setById.get(id);
  if (!s || (p.sets && p.sets[id] === true)) return { ok: false, msg: '' };
  const before = (p.sets && p.sets[id]) || [], got = before.slice();
  const sim = JSON.parse(JSON.stringify(p.stash));
  for (const i of s.items) if (!got.includes(i) && takeItems([sim], i, 1, plain) === 1) got.push(i);
  if (got.length === before.length) return { ok: false, msg: 'まだ持っていない品ばかりだ' };
  const done = got.length === s.items.length;
  if (done) for (const [rid, n] of s.reward.items || []) for (let k = 0; k < n; k++) if (!autoPlace(sim, newItem(rid))) return { ok: false, msg: '倉庫に空きがないため受け取れない' };
  p.stash.items = sim.items;
  (p.sets || (p.sets = {}))[id] = done ? true : got;
  let trust = 0;
  if (done) { p.credits += s.reward.cr || 0; trust = addTrust(p, s.by, s.reward.trust || 0); dexAdd(p, (s.reward.items || []).map(([i]) => i)); }
  return { ok: true, done, trust, n: got.length - before.length, reward: done ? s.reward : null, msg: done ? '「' + s.name + '」がそろった' : s.name + 'に' + (got.length - before.length) + '点を納めた' };
}
/** Sum of a lasting bonus of the finished collections (reward.perk: { id: value }). */
export function setPerk(p, perk) {
  let v = 0;
  for (const s of SETS) if (p.sets && p.sets[s.id] === true && s.reward.perk) v += s.reward.perk[perk] || 0;
  return v;
}

/** All lasting bonuses of the profile: { id: value }. */
export const perksOf = (p) => Object.fromEntries(Object.keys(PERKS).map((k) => [k, setPerk(p, k)]).filter(([, v]) => v));

// ------------------------------------------------------------------ rumours of 幻 items
const RUMOR = { chance: 0.04, rounds: 3 };   // whoever follows one has a 幻 for certain: no oftener than the boxes of red ground give one (js/data/finds.js)
/** The chance that one goes round after a raid. What collections and the story add is a share of it, not points on top: +25 points would mean a 幻 in every third raid. */
export const rumorChance = (p) => RUMOR.chance * (1 + (setPerk(p, 'rumor') + storyPerk(p, 'rumor')) / 100);
/**
 * After a raid: an old rumour ends (the item was brought home, or its time is up), a new one may go round. It names a map the
 * player can go to and one of its locked containers, of tier 2 or 3, and is true (raid.js places the item there).
 */
export function rollRumor(p, rng, opts = {}) {
  const now = shopRound(p);
  if (p.rumor && (now >= p.rumor.until || inDex(p, p.rumor.id) || def(p.rumor.id).missing)) p.rumor = null;
  if (p.rumor || !RARES.length || (p.level || 1) < 3 || !(opts.force || rng.chance(rumorChance(p)))) return p.rumor || null;
  const maps = Object.values(MAPS).filter((m) => (m.minLevel || 1) <= p.level && LOCKS[m.id]);
  // First choose a destination with something still to discover. A collector who has finished the
  // harbour should still hear about the other shores. No key ever points back into a locked box.
  const pool = RARES.filter((id) => ITEMS[id].type !== 'key');
  const fresh = pool.filter((id) => !inDex(p, id));
  const suits = (id, map) => !ITEMS[id].map || ITEMS[id].map === map;
  const next = maps.filter((m) => fresh.some((id) => suits(id, m.id)));
  const map = rng.pick(next.length ? next : maps).id;
  const from = (next.length ? fresh : pool).filter((id) => suits(id, map));
  if (!from.length) return null;
  const spots = LOCKS[map].filter((l) => l[3] >= 2);
  p.rumor = { id: rng.pick(from), map, lock: rng.pick(spots)[0], until: now + RUMOR.rounds };
  return p.rumor;
}

export function mendDex(p) {
  if (p.flags && (typeof p.flags.marks !== 'string' || p.flags.marks.length % 4 || !/^[\w!~-]{0,40000}$/.test(p.flags.marks))) p.flags.marks = '';
  if (typeof p.dex !== 'string' || p.dex.length % 4) p.dex = '';
  if (!p.sets || typeof p.sets !== 'object' || Array.isArray(p.sets)) p.sets = {};
  for (const k of Object.keys(p.sets)) if (p.sets[k] !== true && !Array.isArray(p.sets[k])) delete p.sets[k];
  const r = p.rumor;
  if (!r || typeof r !== 'object' || !RARES.includes(r.id) || (ITEMS[r.id].map && ITEMS[r.id].map !== r.map)
      || !Object.hasOwn(LOCKS, r.map) || !LOCKS[r.map].some((l) => l[0] === r.lock) || !Number.isFinite(r.until)) p.rumor = null;
}
