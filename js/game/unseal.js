// A sealed kit is a single item until every piece can be stored. The preview and the
// transaction both read the definition. A partly filled stack must survive a failed attempt.
import { ITEMS } from '../data/items.js';
import { def, newItem } from './itemutil.js';
import { autoPlace } from './inventory.js';
import { dexAdd } from './dex.js';

export function contentsOf(d) {
  return (d.parcel || []).map(({ id, n }) => ITEMS[id].name + (n > 1 ? ' ×' + n : ''));
}

/**
 * Put `list` into the stash in the place of the box `it`, which lies in `source`. Either everything goes in and the box is gone, or nothing has changed.
 * @returns {{ ok: boolean, msg: string }}
 */
export function stow(p, it, source, list) {
  const d = def(it), bag = p?.loadout, stash = p?.stash;
  const index = source?.items?.findIndex((e) => e.it === it) ?? -1;
  if (p?.inRaid || index < 0 || !list.length || it.issued || !stash ||
      ![stash, bag?.backpack?.g, bag?.rig?.g, bag?.pockets, bag?.pouch].includes(source)) {
    return { ok: false, msg: 'この箱は開けられない' };
  }
  const keep = stash.items.filter((e) => e.it !== it);
  const plan = { ...stash, items: keep.map((e) => def(e.it).stack ? { ...e, it: { ...e.it } } : e) };
  const area = (i) => def(i).w * def(i).h;
  for (const item of [...list].sort((a, b) => area(b) - area(a))) {
    if (!autoPlace(plan, item)) return { ok: false, msg: '倉庫に空きが足りない。箱は未開封のまま' };
  }
  for (let i = 0; i < keep.length; i++) {
    if (keep[i] !== plan.items[i]) keep[i].it.n = plan.items[i].it.n;
  }
  if (source !== stash) source.items.splice(index, 1);
  stash.items = keep.concat(plan.items.slice(keep.length));
  dexAdd(p, list.map((i) => i.id));
  return { ok: true, msg: d.name + 'の中身を倉庫に入れた' };
}

export function unseal(p, it, source) {
  const list = [];
  for (const { id, n } of def(it).parcel || []) {
    const unit = ITEMS[id].stack || 1;
    for (let left = n; left > 0; left -= unit) list.push(newItem(id, { n: Math.min(unit, left) }));
  }
  return stow(p, it, source, list);
}
