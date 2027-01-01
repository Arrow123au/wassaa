// The six traders (core): trust, the stock that changes after every raid, prices, barter. Pure data logic, no DOM.
//   p.trust  { <trader id>: turnover in CR }
//   p.shop   { round, sold: { '<trader>/<key>': n }, lv: { <trader id>: [trust, player level] } }  what was bought of the stock
//            of this round, and what the stock was made for: more trust brings new goods with the next one, nothing moves meanwhile
// A round lasts until the next raid of two minutes or more (the count behind the demand list, p.flags.demand).
import { ITEMS } from '../data/items.js';
import { BROKER, TRADERS, TRADER_IDS, TRUST, RARE_MARKUP } from '../data/traders.js';
import { BARTER } from '../data/barter.js';
import { SIGNAL_TASKS } from '../data/tasks.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { MAPS } from '../data/maps.js';
import { pickTag } from '../data/pools.js';
import { makeRng } from '../core/util.js';
import { DEED, skillOf, topOf, train } from './skills.js';
import { def, newItem } from './itemutil.js';
import { allItems, autoPlace, takeItems } from './inventory.js';
import { dexNote } from './dex.js';
import { storyPerk } from './campaign.js';

const LEFT = { ammo: 4, med: 3, food: 4, throw: 3, part: 1, weapon: 1, armor: 1, helmet: 1, aux: 1, rig: 1, backpack: 1, tool: 2, key: 1 };
const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0; };
export const shopRound = (p) => Math.max(0, (p && p.flags && p.flags.demand) | 0);

/** The purchases of this round; an older list is dropped. */
export function shopState(p) {
  if (!p.shop || typeof p.shop !== 'object' || p.shop.round !== shopRound(p)) p.shop = { round: shopRound(p), sold: {}, lv: {} };
  return p.shop;
}

// ------------------------------------------------------------------ trust
/** Trust level 1..4 of a trader. */
export function trustLevel(p, id) {
  const cr = (p.trust && p.trust[id]) || 0;
  let lv = 1;
  for (let i = 0; i < TRUST.length; i++) if (cr >= TRUST[i].cr && (p.level || 1) >= TRUST[i].lv) lv = i + 1; else break;
  return lv;
}
/** What the next step needs: { level, cr (still missing), lv (player level, 0 = has it) } or null at the top. */
export function nextTrust(p, id) {
  const next = TRUST[trustLevel(p, id)];
  if (!next) return null;
  return { level: trustLevel(p, id) + 1, cr: Math.max(0, next.cr - ((p.trust && p.trust[id]) || 0)), lv: (p.level || 1) >= next.lv ? 0 : next.lv, of: next.cr };
}
/** Turnover counts, whichever way the goods go. Returns the new level if it rose, else 0. */
export function addTrust(p, id, cr) {
  if (!TRADERS[id] || !(cr > 0)) return 0;
  const before = trustLevel(p, id);
  (p.trust || (p.trust = {}))[id] = Math.round((p.trust[id] || 0) + cr);
  const now = trustLevel(p, id);
  return now > before ? now : 0;
}

// ------------------------------------------------------------------ stock
/** Price of n units at a trader: value × his factor, dearer for rare goods. */
export function priceAt(p, id, itemId, n = 1, extra = 1) {
  const d = def(itemId), mul = id === 'minato' ? BROKER.buyMul : TRUST[trustLevel(p, id) - 1].mul;
  return Math.max(1, Math.round((d.value || 0) * mul * (RARE_MARKUP[(d.rarity || 1) - 1] || 1) * (1 + skillOf(p, 'deal', 'buy')) * (1 - storyPerk(p, 'buy') / 100) * extra * n));
}
/** A key to a map the player cannot go to yet is of no use to him. */
const usable = (d, level) => { const lock = d.lock && LOCK_BY_ID[d.lock]; return !lock || (MAPS[lock.map].minLevel || 1) <= level; };
const packOf = (d) => (d.stack ? Math.max(5, Math.round(d.stack / (d.rarity > 2 ? 4 : 2) / 5) * 5) : 1);

/** Out of what a trader's 掘り出し物 is drawn: only Minato has one, for a master of 駆け引き every trader finds something in his trade. */
export const findTags = (p, id) => TRADERS[id].find || (topOf(p, 'deal') ? [...new Set(TRADERS[id].rota.map(([tag]) => tag))] : []);

/** What Minato sells anyway (profile.js offersFor): no 掘り出し物. */
const ALWAYS = new Set([...BROKER.offers.map((o) => o.id), ...SIGNAL_TASKS.map((t) => t.unlock)]);
let last = { key: '' };
/** The rotating part of a trader's stock: the same for the whole round, whatever is bought meanwhile. */
function drawn(p, id) {
  const T = TRADERS[id], round = shopRound(p), st = shopState(p);
  const [lv, level] = (st.lv || (st.lv = {}))[id] || (st.lv[id] = [trustLevel(p, id), p.level || 1]);
  const key = [id, lv, level, round, p.flags.shop || 0, topOf(p, 'deal')].join('|');
  if (last.key === key) return last.list;
  const list = [], seen = new Set((T.base || []).map((o) => o.id));       // what he always has takes no place among the new goods
  // every row has a generator of its own, so that a new row does not change what the others bring
  T.rota.forEach(([tag, n, from], row) => {
    if (from > lv) return;
    const R = makeRng((hash(id + row) ^ Math.imul(round + 1, 0x9e3779b1) ^ (p.flags.shop || 0)) >>> 0);
    const [lo, hi] = TRUST[lv - 1].rar;
    for (let i = 0, tries = 0; i < n && tries < 48; tries++) {
      const it = pickTag(R, '@' + tag.slice(1) + ':' + lo + '-' + hi, { tier: lv > 2 ? 3 : 2, shop: true });
      if (!it || seen.has(it)) continue;
      const d = ITEMS[it];
      if (!usable(d, level)) continue;
      seen.add(it); i++;
      list.push({ key: it, id: it, n: packOf(d), lv: from, max: Math.max(1, Math.round((LEFT[d.type] || 2) * (d.rarity > 3 ? 0.5 : 1))) });
    }
  });
  const find = findTags(p, id);
  if (find.length) {
    const R = makeRng((hash(id + 'find') ^ Math.imul(round + 1, 0x85ebca6b) ^ (p.flags.shop || 0)) >>> 0);
    const draw = () => pickTag(R, R.pick(find) + ':4-5', { tier: 3, shop: true }), fits = (it) => it && !seen.has(it) && usable(ITEMS[it], level);
    let it = R.chance(0.6) ? draw() : null;
    if (topOf(p, 'deal')) for (let tries = 0; tries < 60 && !(fits(it) && !(id === 'minato' && ALWAYS.has(it))); tries++) it = draw();
    if (fits(it)) list.push({ key: it, id: it, n: 1, lv: 1, max: 1, find: true });
  }
  last = { key, list };
  return list;
}

/**
 * Everything a trader sells now: [{ trader, key, id, def, n (units per pack), price, lv (trust it needs), locked, left (packs, Infinity
 * for what he always has), max, find }]. Minato's own list (profile.offersFor) is added by the caller, see profile.shopOffers.
 */
export function traderStock(p, id) {
  const sold = shopState(p).sold, lv = trustLevel(p, id);
  return [...traderBase(p, id), ...drawn(p, id).map((o) => ({
    trader: id, ...o, def: def(o.id), price: priceAt(p, id, o.id, o.n, o.find ? 1.35 : 1), locked: (o.lv || 1) > lv, left: Math.max(0, o.max - (sold[id + '/' + o.key] || 0)),
  }))];
}
/** What a trader always has. Reads only: no stock is drawn up for it (quickResupply tries things out on every redraw). */
export function traderBase(p, id) {
  const lv = trustLevel(p, id);
  return TRADERS[id].base.map((o) => ({ trader: id, ...o, key: 'b:' + o.id, max: Infinity, def: def(o.id), price: priceAt(p, id, o.id, o.n), locked: (o.lv || 1) > lv, left: Infinity }));
}
/** A pack left the shelf. */
export function noteSold(p, offer, packs = 1) {
  if (!offer.trader || offer.left === Infinity) return;
  const s = shopState(p).sold, k = offer.trader + '/' + offer.key;
  s[k] = (s[k] || 0) + packs;
}

// ------------------------------------------------------------------ barter
const byId = new Map(BARTER.map((b) => [b.id, b]));
let uses = null;
/** Barter rows an item is asked for in. */
export function barterUses(itemId) {
  if (!uses) { uses = new Map(); for (const b of BARTER) for (const [id] of b.give) { if (!uses.has(id)) uses.set(id, []); uses.get(id).push(b); } }
  return uses.get(itemId) || [];
}
const given = (it) => !it.issued && !(it.g && it.g.items.length) && !it.p;
// Count once per visit, including the contents of stored bags. Do not retain the result across moves or sales.
function tradeCounts(p) {
  const held = new Map();
  for (const it of allItems([p.stash])) {
    if (!given(it)) continue;
    held.set(it.id, (held.get(it.id) || 0) + (def(it).stack ? it.n || 1 : 1));
  }
  return held;
}

/**
 * Barter rows of a trader: [{ row, def, n, give: [{ id, n, have }], ok, locked, left }]. Goods come from the stash. Each can be
 * done `max` times per round.
 */
export function barterOf(p, id) {
  const lv = trustLevel(p, id), sold = shopState(p).sold, held = tradeCounts(p);
  return BARTER.filter((b) => b.by === id && ITEMS[b.get[0]]).map((b) => {
    const give = b.give.map(([gid, n]) => ({ id: gid, n, have: held.get(gid) || 0 }));
    const left = Math.max(0, (b.max || 1) - (sold['x/' + b.id] || 0)), locked = b.lv > lv;
    return { row: b, def: def(b.get[0]), n: b.get[1] || 1, give, locked, left, ok: !locked && left > 0 && give.every((g) => g.have >= g.n) };
  });
}
/** Swap: all or nothing. Returns { ok, msg, trust }. */
export function barter(p, rowId) {
  const b = byId.get(rowId);
  const o = b && barterOf(p, b.by).find((x) => x.row === b);
  if (!o) return { ok: false, msg: '' };
  if (o.locked) return { ok: false, msg: TRADERS[b.by].name + 'の信頼 ' + b.lv + ' で解放' };
  if (!o.left) return { ok: false, msg: '2分以上の出撃のあとにまた頼もう' };
  if (!o.ok) return { ok: false, msg: '交換の品が足りない' };
  const sim = JSON.parse(JSON.stringify(p.stash));
  let worth = 0;
  for (const [id, n] of b.give) { if (takeItems([sim], id, n, given) < n) return { ok: false, msg: '交換の品が足りない' }; worth += (def(id).value || 0) * n; }
  let left = o.n;
  while (left > 0) {
    const take = o.def.stack ? Math.min(o.def.stack, left) : 1;
    if (!autoPlace(sim, newItem(b.get[0], { n: take }))) return { ok: false, msg: '倉庫に空きがない' };
    left -= take;
  }
  p.stash.items = sim.items;
  dexNote(p, [p.stash]);
  const s = shopState(p).sold;
  s['x/' + b.id] = (s['x/' + b.id] || 0) + 1;
  train(p, 'deal', DEED.barter);
  const trust = addTrust(p, b.by, worth);
  return { ok: true, trust, msg: o.def.name + (o.n > 1 ? ' ×' + o.n : '') + ' と交換した' };
}

/** Repair saves and drop what is not known. */
export function mendShop(p) {
  const t = p.trust && typeof p.trust === 'object' ? p.trust : {};
  p.trust = {};
  for (const id of TRADER_IDS) if (Number.isFinite(t[id]) && t[id] > 0) p.trust[id] = Math.round(t[id]);
  if (!p.shop || typeof p.shop !== 'object' || !p.shop.sold || typeof p.shop.sold !== 'object') p.shop = { round: shopRound(p), sold: {}, lv: {} };
  if (!p.shop.lv || typeof p.shop.lv !== 'object') p.shop.lv = {};
  for (const k in p.shop.lv) { const v = p.shop.lv[k]; if (!TRADERS[k] || !Array.isArray(v) || !(v[0] >= 1 && v[0] <= TRUST.length) || !(v[1] >= 1)) delete p.shop.lv[k]; }
}
