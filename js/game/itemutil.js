// Item instance helpers (core). Item defs live in js/data/items.js (data agent).
import { ITEMS } from '../data/items.js';
import { CREW, FIVE, THREE } from '../data/gearsets.js';
import { uid } from '../core/util.js';

/** Condition of a new gun (it.d; missing = as new). Armour, helmets and armoured rigs have def.dur instead. */
export const WEAR_MAX = 100;
/** Durability of a new piece of armour (0: this does not wear; of a smoke grenade, dur is how long it smokes). */
export const durOf = (d) => (d.type === 'throw' ? 0 : d.dur || 0);
/** Current durability of an instance, the most it can be repaired to, and that of a new one; zeros for things that do not wear. */
export function wear(it) {
  const d = def(it), max = d.type === 'weapon' ? WEAR_MAX : durOf(d);
  return max ? [Math.max(0, it.d ?? max), it.m ?? max, max] : [0, 0, 0];
}

/**
 * Item definition for an instance or id. Unknown ids return a worthless placeholder marked `missing` (never throws).
 * A newer version may know the id, so the placeholder is not common: the one-tap junk sale leaves such goods alone.
 */
export function def(x) {
  const id = typeof x === 'string' ? x : x && x.id;
  return ITEMS[id] || { id, missing: true, name: '不明なアイテム', short: '?', type: 'junk', w: 1, h: 1, weight: 0.1, value: 0, rarity: 2, icon: 'bolts' };
}
/** The kind of goods (CAT_NAMES) a definition counts as: for jobs, demands and filters. A box still sealed counts as none; a meal in it is no 産業部品. */
export const goodsOf = (d) => (d.parcel || d.casket ? '' : d.cat);

/**
 * Create a new item instance.
 * @param {string} id item def id
 * @param {object} [o] overrides: n (count), d (durability; of a gun its condition), m (durability it can be repaired to), ld ({a,n,i?}),
 *   p (parts of a gun, slot → part id), q (uses), r (rotation), issued (free issue kit: the broker pays 0),
 *   lent (with issued: a card for the crossing that the story has left for him, game/atoll.js)
 */
export function newItem(id, o = {}) {
  const d = def(id);
  const it = { u: uid('i'), id };
  if (d.stack) it.n = Math.max(1, Math.min(d.stack, o.n ?? 1));
  if (durOf(d)) it.d = o.d ?? d.dur;
  if (o.m !== undefined && (durOf(d) || d.type === 'weapon')) it.m = o.m;
  if (d.type === 'weapon') {
    it.ld = o.ld ? { a: o.ld.a ?? null, n: o.ld.n ?? 0 } : { a: null, n: 0 };
    if (o.ld && o.ld.i !== undefined) it.ld.i = o.ld.i;
    if (o.d !== undefined && o.d < WEAR_MAX) it.d = o.d;
    if (o.p && Object.keys(o.p).length) it.p = { ...o.p };
  }
  if ((d.type === 'rig' || d.type === 'backpack') && d.grid) it.g = o.g || { w: d.grid[0], h: d.grid[1], items: [] };
  if (d.uses > 1) it.q = o.q ?? d.uses;
  if (o.r) it.r = 1;
  if (o.issued) it.issued = true;
  if (o.lent) it.lent = true;
  return it;
}

/** Rounds the magazine of a gun holds, with the magazine that is fitted. */
export function magOf(it) { const m = it && it.p && it.p.mag; return (m && def(m).mag) || def(it).mag || 0; }

/** [w, h] footprint in grid cells, rotation aware. */
export function itemSize(it) {
  const d = def(it);
  return it.r ? [d.h, d.w] : [d.w, d.h];
}

/** Market value in CR of the item itself: count, durability, remaining uses, parts and loaded ammo, but no bag contents. */
export function ownValue(it) {
  if (!it || it.lent) return 0;      // entrusted by a request (js/raid/errand.js)
  const d = def(it);
  let v = d.value || 0;
  if (d.stack) v *= it.n || 1;
  if (durOf(d)) v *= 0.35 + 0.65 * Math.max(0, it.d ?? d.dur) / d.dur;
  if (d.type === 'weapon' && it.d !== undefined) v *= 0.4 + 0.6 * Math.max(0, it.d) / WEAR_MAX;
  if (d.uses > 1) v *= d.type === 'key' ? 0.3 + 0.7 * Math.max(0, it.q ?? d.uses) / d.uses : Math.max(0, it.q ?? d.uses) / d.uses;
  if (it.p) for (const s in it.p) v += def(it.p[s]).value || 0;
  if (it.ld && it.ld.a && it.ld.n) v += (def(it.ld.a).value || 0) * it.ld.n;
  return Math.round(v);
}

/** Market value in CR including contents. */
export function itemValue(it) {
  let v = ownValue(it);
  if (it && it.g) for (const e of it.g.items) v += itemValue(e.it);
  return v;
}

/** What stands on a thing that is not his to sell: 預かり品 was entrusted to him by a request (js/raid/errand.js), 支給品 by Minato; '' for his own. */
export const issuedName = (it) => (it.issued ? (it.lent || def(it).story ? '預かり品' : '支給品') : '');

/**
 * Free-issue rounds in a gun's magazine. ld.i counts them; a magazine without the count goes with its gun: all of them
 * in an issued gun, none in any other. Shots only lower ld.n (the ordinary rounds are fired first), so it is capped here.
 */
export function issuedRounds(it) {
  const ld = it && it.ld;
  if (!ld || !ld.a || !(ld.n > 0)) return 0;
  return Math.max(0, Math.min(ld.n, ld.i ?? (it.issued ? ld.n : 0)));
}

/** Weight in kg including contents. */
export function itemWeight(it) {
  if (!it) return 0;
  const d = def(it);
  let w = (d.weight || 0) * (d.stack ? (it.n || 1) : 1);
  if (it.p) for (const s in it.p) w += def(it.p[s]).weight || 0;
  if (it.g) {
    const k = 1 + (d.load || 0) / 100;
    for (const e of it.g.items) {
      const relief = d.cradle && def(e.it).type === d.cradle ? d.relief / 100 : 0;
      w += itemWeight(e.it) * k * (1 - relief);
    }
  }
  return w;
}

// ------------------------------------------------------------------ what is worn and what is carried for luck
const WORN = ['armor', 'helmet', 'aux', 'rig', 'backpack'];
/** The slots that do something: under some helmets there is no room for auxiliary gear (js/raid/actor.js). */
const onBody = (inv) => WORN.filter((k) => inv && inv[k] && !(k === 'aux' && inv.helmet && def(inv.helmet).noaux));
/**
 * The お守り that works: one in a pocket or in the safe pouch, never in a bag or a rig. Of several only the highest rank, and of those the first
 * as they lie (pockets before the pouch, row by row). Returns the instance or null.
 */
export function charmOf(inv) {
  let best = null, top = 0;
  for (const g of [inv && inv.pockets, inv && inv.pouch]) {
    const [e] = ((g && g.items) || []).filter((x) => def(x.it).type === 'charm').sort((a, b) => def(b.it).rarity - def(a.it).rarity || a.y - b.y || a.x - b.x);
    if (e && def(e.it).rarity > top) { best = e.it; top = def(e.it).rarity; }
  }
  return best;
}
/** How many pieces of every crew are worn (js/data/gearsets.js): { id: n } */
export function crewsOn(inv) {
  const out = {};
  for (const k of onBody(inv)) { const c = def(inv[k]).crew; if (c) out[c] = (out[c] || 0) + 1; }
  return out;
}
/**
 * All that clothes and luck do for whoever wears them: { effect: sum }, effects as in js/raid/body.js. Vest, helmet, auxiliary gear, rig and pack
 * (fx= in their rows), three and five pieces of one crew, and the one お守り that works. Asked when the kit changes, not in every frame.
 */
export function gearEffects(inv) {
  const out = {}, add = (f) => { for (const id in f) out[id] = (out[id] || 0) + f[id]; };
  for (const k of onBody(inv)) add(def(inv[k]).fx);
  const crews = crewsOn(inv);
  for (const id in crews) if (crews[id] >= THREE && CREW[id]) { add(CREW[id].three); if (crews[id] >= FIVE) add(CREW[id].five); }
  const luck = charmOf(inv);
  if (luck) add(def(luck).fx);
  return out;
}

/** Short label shown on grid cells: count for stacks, remaining uses, durability for armor, ammo for guns. */
export function itemBadge(it) {
  const d = def(it);
  if (d.stack && (it.n || 1) > 1) return String(it.n);
  if (d.uses > 1) return (it.q ?? d.uses) + '/' + d.uses;
  if (durOf(d)) return Math.ceil(it.d ?? d.dur) + '/' + Math.ceil(it.m ?? d.dur);
  if (d.type === 'weapon' && it.ld) return (it.ld.n || 0) + '/' + magOf(it);
  return '';
}


/** Deep clone (JSON-safe) with fresh uids for the item and nested contents. */
export function cloneItem(it, freshIds = true) {
  const c = JSON.parse(JSON.stringify(it));
  if (freshIds) {
    const walk = (x) => { x.u = uid('i'); if (x.g) for (const e of x.g.items) walk(e.it); };
    walk(c);
  }
  return c;
}

