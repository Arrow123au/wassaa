// Where 霧札, 宝の地図, 封じ箱 and the sheets of the 日誌 lie: once the boxes of the map are packed, each has a small chance of one thing more. One
// generator of its own (rows by tile), so that nothing else of the raid moves; with others everybody packs the same. Who is alone finds sheets he has not
// read yet three times out of four. The fifth rank never lies there: such a thing comes out of the draw of a red district (fieldstock.js) or from a
// chief, who seldom has one of them about him.
import { TILE } from '../config.js';
import { makeRng, rowOf } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { CONTAINERS } from '../data/loot.js';
import { autoPlace } from '../game/inventory.js';
import { newItem } from '../game/itemutil.js';

const SALT = 0x19d6b0a5;
/** Chance that a box of yellow ground that suits it holds one */
export const SLIP_RATE = { page: .038, card: .018, chart: .0135, casket: .0105 };
/** How well a kind of box suits it. None: never */
const SUITS = {
  page: { file: 1.6, safe: 1.2, locker: 1, body: .8, crate: .5, tool: .3, med: .3 },
  card: { body: 1.4, locker: 1.3, safe: 1.3, file: .8, crate: .6 },
  chart: { file: 1.4, safe: 1.4, body: 1.3, locker: 1, crate: .5 },
  casket: { safe: 1.8, crate: 1, locker: 1, tool: .8, med: .8, weapon: .7 },
};
const KINDS = Object.keys(SUITS);
/** Weight of the ranks 1–4: green, yellow, red ground, behind a lock. A sheet does not care where it lies. */
const RANKS = [[46, 32, 16, 6], [34, 34, 21, 11], [20, 31, 29, 20], [10, 26, 33, 31]];
const SHEETS = [37, 30, 18, 15];
/** What a chief may have about him, and how likely: one alone on his coast, one of the four of the atoll */
const CHIEF = [['page', 30], ['card', 30], ['chart', 30], ['casket', 10]];
export const CHIEF_RATE = [.3, .12];
const GROUND = [0, .6, 1, 1.5];        // by tier
const LOCKED = 1.8;
/** Tiles around the landing where only the two lowest ranks lie, and nothing worth 5,000 (like the rest of the goods: fieldstock.js) */
const LANDING = 22;
/** Kinds of caskets that lie in such a box, when not any kind does */
const OWN = { med: ['med', 'supply'], weapon: ['arms'], tool: ['work', 'curio'] };

/** Names of the boxes such a thing lies in most (the card of the item says so) */
export const slipPlaces = (d) => { const s = d.rarity < 5 && SUITS[d.casket ? 'casket' : d.slip]; return s ? Object.keys(s).filter((k) => !(d.casket && OWN[k] && !OWN[k].includes(d.casket.in))).sort((a, b) => s[b] - s[a]).slice(0, 3).map((k) => CONTAINERS[k].name) : []; };

const lists = {};
/** Definitions of a kind by rank 1–5 */
function ranked(kind) {
  if (!lists[kind]) { const l = lists[kind] = [[], [], [], [], []]; for (const d of Object.values(ITEMS)) if ((kind === 'casket' ? d.casket : d.slip === kind) && d.rarity < 6) l[d.rarity - 1].push(d); }
  return lists[kind];
}

function draw(raid, kind, c, R) {
  const w = kind === 'page' ? SHEETS : RANKS[c.lock ? 3 : Math.min(3, Math.max(1, c.tier)) - 1];
  const poor = c.kind && !c.lock && Math.hypot(c.x - raid.start[0], c.y - raid.start[1]) < LANDING * TILE;
  let l = ranked(kind)[c.kind ? R.weighted((poor ? w.slice(0, 2) : w).map((v, i) => [i, v])) : 4];
  if (poor) l = l.filter((d) => d.value < 5000);
  if (kind === 'casket' && OWN[c.kind]) { const own = l.filter((d) => OWN[c.kind].includes(d.casket.in)); if (own.length) l = own; }
  if (kind === 'chart') {      // mostly of this coast, else of another; the atoll keeps its own to itself
    const here = R.chance(.6), id = raid.map.id, some = l.filter((d) => (here || id === 'atoll' ? d.chart.map === id : d.chart.map !== id && d.chart.map !== 'atoll'));
    if (some.length) l = some;
  }
  // the draw is made with others, too: who has read nothing yet finds alone what he would find with them
  if (kind === 'page' && R.chance(.75) && !raid.shared && raid.profile?.slips) {
    const fresh = l.filter((d) => !raid.profile.slips.read.includes(d.page));
    if (fresh.length) l = fresh;
  }
  return l.length ? R.pick(l).id : null;
}

/** What one page alone has put there (a rumour of his, his own draw): nobody else may notice, see worldHash in party.js */
const mine = (it) => { const d = ITEMS[it.id]; return !d || d.rarity === 6 || d.shore; };
/** Into the box, if the box is wide enough for it: a full one grows by a row, so that it lies there on every page whatever else is in it */
function slipIn(c, it) {
  const d = ITEMS[it.id], g = c.grid, h = g.h, most = Math.max(d.w, d.h);
  if (Math.min(d.w, d.h) > CONTAINERS[c.kind].grid[0]) return false;
  while (!autoPlace(g, it)) if (++g.h > h + most) { g.h = h; return false; }
  return true;
}

export function leaveSlips(raid, seed) {
  const R = makeRng(seed ^ SALT), boxes = raid.containers.filter((c) => CONTAINERS[c.kind]);
  const odds = (kind, c) => SLIP_RATE[kind] * (SUITS[kind][c.kind] || 0) * (GROUND[c.tier] || 1) * (c.lock ? LOCKED : 1);
  // what the tables of the boxes have packed already counts: there are never twice as many because both do it
  const was = Object.fromEntries(KINDS.map((k) => [k, 0]));
  for (const c of boxes) for (const { it } of c.grid.items) { const d = ITEMS[it.id], k = d?.casket ? 'casket' : d?.slip; if (k in was && !mine(it)) was[k]++; }
  const left = Object.fromEntries(KINDS.map((k) => [k, Math.max(0, 1 - was[k] / boxes.reduce((s, c) => s + odds(k, c), 1e-9))]));
  for (const c of boxes) for (const kind of KINDS) {
    if (R() >= odds(kind, c) * left[kind]) continue;
    const own = rowOf(seed ^ SALT ^ KINDS.indexOf(kind), c.tx + c.ty * raid.map.w), id = draw(raid, kind, c, own), it = id && newItem(id);
    if (!it || !slipIn(c, it)) continue;
    // the order of the list is the order in which things come to light: somewhere among those that are the same for all
    const l = c.grid.items, e = l.pop(), all = l.filter((q) => !mine(q.it)), at = own.int(0, all.length);
    l.splice(at < all.length ? l.indexOf(all[at]) : l.length, 0, e);
    c.orig.add(it.u); c.total = l.length; c.searched = false;
  }
  for (const a of raid.actors) if (a.faction === 'boss') {
    const own = rowOf(seed ^ SALT, a.n), kind = own.weighted(CHIEF), id = draw(raid, kind, {}, own);
    if (!own.chance(CHIEF_RATE[a.info?.post ? 1 : 0]) || !id) continue;
    const it = newItem(id);
    if (!autoPlace(a.inv.pockets, it)) a.inv.carry.push(it);
  }
}
