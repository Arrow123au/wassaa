// Only when an enemy first falls. Neither a second look nor a handover of
// the shared world can refill the grid (Raid.kill reuses info.remains).
import { GRIDS } from '../config.js';
import { ammoFor } from '../data/loot.js';
import { def, itemSize, magOf, newItem } from '../game/itemutil.js';
import { allItems, canPlace, makeGrid, place, removeItem } from '../game/inventory.js';
import { bodyOf, hide, lay, measure, settleAll } from './frisk.js';

// Two reloads for the main weapon (including a lone sidearm), one for the
// backup. Limit the floor to one common stack per caliber, and to eight
// rounds for the heavy rifles. Keep all of the original, tradeable rounds.
function reserve(inv, goods) {
  const needs = new Map();
  for (const gun of [inv.primary, inv.secondary]) {
    if (!gun) continue;
    const cal = def(gun).caliber, id = ammoFor(cal);
    if (!id) continue;
    const n = magOf(gun) * (gun === inv.primary || !inv.primary ? 2 : 1);
    const cap = cal === '86' || cal === '127' ? 8 : def(id).stack;
    needs.set(cal, Math.min(cap, (needs.get(cal) || 0) + n));
  }
  for (const it of goods) {
    const d = def(it);
    if (d.type === 'ammo' && needs.has(d.caliber)) needs.set(d.caliber, needs.get(d.caliber) - it.n);
  }
  for (const [cal, n] of needs) if (n > 0) goods.push(newItem(ammoFor(cal), { n, issued: true }));
}

/** Into the flat grid, lying as it does in his bag (frisk.js shows it there), and never on top of another stack. */
function put(grid, it) {
  const [w, h] = itemSize(it), r = it.r ? 1 : 0;
  grid.w = Math.max(grid.w, w);
  for (let y = 0; y + h <= grid.h; y++) for (let x = 0; x + w <= grid.w; x++) if (canPlace(grid, it, x, y, null, r)) { place(grid, it, x, y, r); return; }
  grid.h += h;
  place(grid, it, 0, grid.h - h, r);
}

// A toss may have been missed and a treatment interrupted during a change
// of host. All pages started with the same kit. Count only those original
// consumables, never the rival's finds, the player's takings or a new id.
const stocks = new WeakMap();
export function noteSupplies(inv) {
  const slots = [];
  let range = 1;
  for (const it of allItems([inv.rig?.g, inv.pockets, inv.backpack?.g])) {
    const d = def(it);
    if (d.type !== 'throw' && d.type !== 'med') continue;
    // One digit per piece, 0 to the number of charges it began with.
    const base = (it.q ?? 1) + 1;
    slots.push({ it, base, place: range, left: 0, taken: false });
    range *= base;
  }
  if (slots.length && range < 2 ** 24) stocks.set(inv, { slots, range, word: 0 });
}

// At death, before the first pickup. A repeated report uses this snapshot,
// even if the new host has since emptied the grid.
export function deathStock(grid) { return stocks.get(grid)?.word || 0; }

function settle(grid, record, word) {
  if (word === record.word) return;
  record.word = word;
  for (const slot of record.slots) {
    const { it, place, base, left } = slot;
    const next = Math.floor((word - 1) / place) % base;
    if (left === next || slot.taken) continue;
    // A piece missing from the original grid after death may now be in
    // somebody else's hands. It can never come back or change there.
    if (left && !grid.items.some(e => e.it === it)) { slot.taken = true; continue; }
    slot.left = next;
    if (!next) { removeItem(grid, it); continue; }
    if (it.q != null) it.q = next;
    if (!left) { put(grid, it); hide(grid, it); }
  }
}

// The event can arrive before the body, after it, or more than once.
export function matchStock(a, word) {
  const grid = a.loot || a.info?.remains, record = stocks.get(grid || a.inv);
  if (!record || !Number.isInteger(word) || word <= 0 || word > record.range) return;
  if (grid) settle(grid, record, word);
  else record.pending = word;
}

// What he had on, apart from gear that was only in his bags: grid -> Set of instances.
const wore = new WeakMap();
/** Did the dead man wear this? null: nobody knows whose grid it is. */
export const wasWorn = (grid, it) => wore.get(grid)?.has(it) ?? null;
/** Another piece takes the place of one that he wore (a station's own gear comes to pieces, atoll.js). */
export function wornInstead(grid, old, it) {
  const b = bodyOf(grid);
  wore.get(grid)?.add(it);
  if (b) for (const k of Object.keys(b.worn)) if (b.worn[k] === old) b.worn[k] = it;
}

export function remains(inv) {
  const grid = makeGrid(...GRIDS.corpse, 'loot');
  const body = measure(inv);
  const goods = [inv.primary, inv.secondary, inv.armor, inv.helmet, inv.aux, inv.backpack, inv.rig].filter(Boolean);
  wore.set(grid, new Set(goods));
  // Move the pockets and both worn bags out into the open. Keep the actual
  // instances, including wear, uses, attached parts and a rival's finds.
  for (const bag of [inv.pockets, inv.rig?.g, inv.backpack?.g]) {
    if (bag) for (const { it } of bag.items.splice(0)) goods.push(it);
  }
  if (inv.carry) goods.push(...inv.carry.splice(0));
  reserve(inv, goods);
  settleAll(body, goods);
  for (const it of goods) put(grid, it);
  lay(body, grid);
  const record = stocks.get(inv);
  if (record) {
    stocks.delete(inv);
    stocks.set(grid, record);
    record.word = 1;  // zero on the wire means no report
    for (const slot of record.slots) {
      if (goods.includes(slot.it)) slot.left = slot.it.q ?? 1;
      record.word += slot.left * slot.place;
    }
    if (record.pending) settle(grid, record, record.pending);
  }
  return grid;
}
