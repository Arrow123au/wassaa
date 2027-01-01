// FOGLINE — picking an item by kind and rarity (data). With more than 3,200 items no table can list them all, so the loot tables,
// the traders and the loadouts of the enemies name a tag instead: '@elec', '@rifle:2-4', '@part:mz', '@ammo:556'.
// A tag is an item type (weapon, part, ammo, armor, med …; type tool is called 'kit'), a kind of goods (CAT_NAMES), a weapon
// class, 'part:<slot>', 'ammo:<caliber>' or 'throw:<kind>'. The rarity is rolled first, then every item of that rarity is equally likely, so
// that adding items to the catalogue never shifts how rich a find is. Rarity 6 (幻) is never picked by a tag: rollRare.
import { ITEMS } from './items.js';
import SOUNDINGS from './cat/soundings.js';
import { wantedWeight } from './wanted.js';

/** Weight of the rarities 1..5 by zone tier 1..3 and for locked containers. */
export const RARITY_BY_TIER = [
  [63, 28, 7.8, 1.1, 0.1],
  [47, 34, 14.6, 3.9, 0.5],
  [32, 34, 23.5, 8.8, 1.7],
];
export const RARITY_LOCKED = [
  [28, 38, 25, 7.8, 1.2],
  [20, 34, 29.5, 13, 3.5],
  [13, 28, 32, 20, 7],
];

/**
 * The farther a map, the better its goods: weight of the rarities 3 to 5 in what lies there (containers and ground). The cape has no
 * regional goods in the rarity 1–5 pool, so it needs a greater boost to ordinary finds than the shipyard.
 */
export const MAP_RICH = { port: 1, refinery: 1.05, shipyard: 1.3, cape: 2.5 };

const index = new Map();          // tag → [ids of rarity 1, …, ids of rarity 5]
const rares = [];                 // ids of rarity 6

const file = (tag, d) => {
  let e = index.get(tag);
  if (!e) index.set(tag, e = [[], [], [], [], []]);
  e[Math.min(5, d.rarity) - 1].push(d.id);
};
for (const id in ITEMS) {
  const d = ITEMS[id];
  if (d.issue || d.story) continue;                       // given out by the game, never found
  if (d.rarity === 6) { rares.push(id); continue; }
  if (d.rarity > 6) continue;                           // 秘宝級 and 暁級: separate draws (js/raid/atoll.js, shore.js, dawn.js)
  if (d.casket) { file('casket', d); continue; }          // only ever found: under the tag of its kind of goods a trader could draw it
  file(d.type === 'tool' ? 'kit' : d.type, d);            // 'tool' is a kind of goods too
  if (d.slip) file(d.slip, d);                            // '@card', '@chart', '@bounty', '@page'
  if (d.cat) file(d.cat, d);
  if (d.type === 'weapon') file(d.wclass, d);
  if (d.type === 'part') file('part:' + d.slot, d);
  if (d.type === 'ammo') file('ammo:' + d.caliber, d);
  if (d.type === 'throw') file('throw:' + d.kind, d);
}
export const RARES = Object.freeze(rares);
/** All tags there are something for (tests, tools). */
export const TAGS = Object.freeze([...index.keys()]);
/** Ids of a tag by rarity 1..5. */
export const tagged = (tag) => index.get(tag) || null;

/**
 * '@rifle:2-4' → { tag: 'rifle', lo: 2, hi: 4 } (a plain tag: 1..5); '@ammo:45' is the caliber, '@ammo:45:2' its good rounds, and
 * '@ammo:1-3' or '@part:4' rounds and parts of any kind: only a tag that exists is taken as a whole.
 */
export function parseTag(spec) {
  const body = spec.slice(1);
  if (index.has(body)) return { tag: body, lo: 1, hi: 5 };
  const m = /^(.+?)(?::([1-5])(?:-([1-5]))?)?$/.exec(body);
  return { tag: m[1], lo: +(m[2] || 1), hi: +(m[3] || m[2] || 5) };
}
const parsed = new Map();
const parse = (spec) => { let p = parsed.get(spec); if (!p) parsed.set(spec, p = parseTag(spec)); return p; };

// Keep a seeded draw in its original interval unless a new item actually wins it.
// With K original tickets and N in total, split each original interval into
// N equal shares. K stay with the original and each new ticket gets one.
// Each ticket thus has probability 1/N, without consuming another draw.
const added = new Set(SOUNDINGS.map((d) => d.id));
const lists = new Map();
/** Items of a tag and rarity that may be found on a map and fit w×h cells; those of this map and those somebody asks for lie more often. */
function listOf(tag, r, map, fit) {
  const key = tag + '|' + r + '|' + (map || '') + '|' + (fit ? fit[0] + 'x' + fit[1] : '');
  let l = lists.get(key);
  if (l) return l;
  const all = index.get(tag);
  const original = [], extra = [];
  for (const id of all ? all[r - 1] : []) {
    const d = ITEMS[id];
    // A coastal shipment. The card-only station keeps its previous supply pool.
    const coastal = added.has(id);
    if (map === 'atoll' && coastal) continue;
    if (d.map && map && d.map !== map) continue;
    if (d.map && !map) continue;
    if (d.lock && map && d.lock !== 'any' && !String(d.lock).startsWith(map)) continue;     // keys lie where their lock is
    if (fit && !((d.w <= fit[0] && d.h <= fit[1]) || (d.h <= fit[0] && d.w <= fit[1]))) continue;
    const tickets = coastal ? extra : original;
    for (let n = d.map ? 3 : wantedWeight(id); n > 0; n--) tickets.push(id);
  }
  l = { tickets: original.concat(extra), prior: original.length };
  lists.set(key, l);
  return l;
}

/**
 * One item id for a tag, or null when there is none.
 * @param {Function} R rng (util.makeRng)
 * @param {string} spec '@tag' or '@tag:lo-hi' (rarities)
 * @param {{ tier?: number, locked?: boolean, map?: string, shop?: boolean, batch?: {original?: boolean, changed?: boolean}, lies?: boolean, fit?: [number, number] }} [o] lies: in a container or on the
 *   ground (MAP_RICH counts), not on somebody
 */
export function pickTag(R, spec, o = {}) {
  const { tag, lo, hi } = parse(spec);
  if (!index.has(tag)) return null;
  const w = (o.locked ? RARITY_LOCKED : RARITY_BY_TIER)[Math.max(1, Math.min(3, o.tier || 1)) - 1];
  const entries = [], rich = o.lies ? MAP_RICH[o.map] || 1 : 1;
  for (let r = lo; r <= hi; r++) { const l = listOf(tag, r, o.map, o.fit); if (l.tickets.length) entries.push([l, w[r - 1] * (r > 2 ? rich : 1)]); }
  if (!entries.length) return null;
  const l = entries.length > 1 ? R.weighted(entries) : entries[0][0];
  const { tickets, prior } = l, length = tickets.length, u = R();
  // Shop shelves rotate on independent streams. Keep their usual shuffle.
  if (o.shop || !prior || prior === length) return tickets[Math.floor(u * length)];
  const p = u * prior, old = Math.floor(p), share = Math.floor((p - old) * length);
  if (share < prior || o.batch?.original) return tickets[old];
  if (o.batch) o.batch.changed = true;
  return tickets[share];
}

/** What a kind of container can hold of the 幻 items: a gun case holds guns, a safe jewels. crate and body: anything. */
const RARE_IN = {
  weapon: ['weapon', 'part', 'throw', 'ammo'], med: ['med', 'medsup', 'chem', 'food'], file: ['doc', 'coll', 'key', 'souv', 'office', 'art'],
  safe: ['jewel', 'art', 'coll', 'doc', 'key', 'elec'], locker: ['armor', 'helmet', 'aux', 'rig', 'backpack', 'weapon', 'cloth', 'sport', 'toy'],
  tool: ['tool', 'elec', 'ind', 'hard', 'part', 'sea', 'build'],
};
/** A 幻 item that suits the container and the map, or null. */
export function rollRare(R, kind, o = {}) {
  const want = RARE_IN[kind];
  const l = rares.filter((id) => {
    const d = ITEMS[id];
    if (want && !want.includes(d.type) && !want.includes(d.cat)) return false;
    if (d.map && d.map !== o.map) return false;
    // The cape's own 幻 are kept at its 36 locks. Open crates and enemy pockets still draw the common pool.
    if (d.map === 'cape' && !o.locked) return false;
    if (d.lock && o.map && d.lock !== 'any' && !String(d.lock).startsWith(o.map)) return false;
    return !o.fit || (d.w <= o.fit[0] && d.h <= o.fit[1]) || (d.h <= o.fit[0] && d.w <= o.fit[1]);
  });
  return l.length ? l[Math.floor(R() * l.length)] : null;
}

const sockets = new Map();
/** Parts that go into a socket (slot + kind of socket), by rarity. */
export function partsFor(slot, socket) {
  const key = slot + '|' + socket;
  let l = sockets.get(key);
  if (!l) sockets.set(key, l = (index.get('part:' + slot) || [[], [], [], [], []]).map((ids) => ids.filter((id) => ITEMS[id].fits.includes(socket))));
  return l;
}
