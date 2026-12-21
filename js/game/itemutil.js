// Item instance helpers (core). Item defs live in js/data/items.js (data agent).
import { ITEMS } from '../data/items.js';
import { uid } from '../core/util.js';

/** Item definition for an instance or id. Unknown ids return a placeholder def (never throws). */
export function def(x) {
  const id = typeof x === 'string' ? x : x && x.id;
  return ITEMS[id] || { id, name: '不明なアイテム', short: '?', type: 'junk', w: 1, h: 1, weight: 0.1, value: 1, rarity: 1, icon: 'bolts' };
}

/**
 * Create a new item instance.
 * @param {string} id item def id
 * @param {object} [o] overrides: n (count), d (durability), ld ({a,n}), q (uses), r (rotation), issued (free issue kit: the broker pays 0)
 */
export function newItem(id, o = {}) {
  const d = def(id);
  const it = { u: uid('i'), id };
  if (d.stack) it.n = Math.max(1, Math.min(d.stack, o.n ?? 1));
  if (d.type === 'armor' || d.type === 'helmet') it.d = o.d ?? d.dur;
  if (d.type === 'weapon') it.ld = o.ld ? { a: o.ld.a ?? null, n: o.ld.n ?? 0 } : { a: null, n: 0 };
  if ((d.type === 'rig' || d.type === 'backpack') && d.grid) it.g = o.g || { w: d.grid[0], h: d.grid[1], items: [] };
  if (d.type === 'med' && d.uses > 1) it.q = o.q ?? d.uses;
  if (o.r) it.r = 1;
  if (o.issued) it.issued = true;
  return it;
}

/** [w, h] footprint in grid cells, rotation aware. */
export function itemSize(it) {
  const d = def(it);
  return it.r ? [d.h, d.w] : [d.w, d.h];
}

/** Market value in CR (count, durability, remaining uses, loaded ammo and contents aware). */
export function itemValue(it) {
  if (!it) return 0;
  const d = def(it);
  let v = d.value || 0;
  if (d.stack) v *= it.n || 1;
  if ((d.type === 'armor' || d.type === 'helmet') && d.dur) v *= 0.35 + 0.65 * Math.max(0, it.d ?? d.dur) / d.dur;
  if (d.type === 'med' && d.uses > 1) v *= Math.max(0, it.q ?? d.uses) / d.uses;
  if (it.ld && it.ld.a && it.ld.n) v += (def(it.ld.a).value || 0) * it.ld.n;
  if (it.g) for (const e of it.g.items) v += itemValue(e.it);
  return Math.round(v);
}

/** Weight in kg including contents. */
export function itemWeight(it) {
  if (!it) return 0;
  const d = def(it);
  let w = (d.weight || 0) * (d.stack ? (it.n || 1) : 1);
  if (it.g) for (const e of it.g.items) w += itemWeight(e.it);
  return w;
}

/** Short label shown on grid cells: count for stacks, uses for meds, durability for armor, ammo for guns. */
export function itemBadge(it) {
  const d = def(it);
  if (d.stack && (it.n || 1) > 1) return String(it.n);
  if (d.type === 'med' && d.uses > 1) return (it.q ?? d.uses) + '/' + d.uses;
  if ((d.type === 'armor' || d.type === 'helmet') && d.dur) return Math.ceil(it.d ?? d.dur) + '/' + d.dur;
  if (d.type === 'weapon' && it.ld) return (it.ld.n || 0) + '/' + d.mag;
  return '';
}

export function itemLabel(it) { return def(it).name; }

/** Deep clone (JSON-safe) with fresh uids for the item and nested contents. */
export function cloneItem(it, freshIds = true) {
  const c = JSON.parse(JSON.stringify(it));
  if (freshIds) {
    const walk = (x) => { x.u = uid('i'); if (x.g) for (const e of x.g.items) walk(e.it); };
    walk(c);
  }
  return c;
}

export const isStackable = (it) => !!def(it).stack;
