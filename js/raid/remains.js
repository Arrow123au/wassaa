// Only when an enemy first falls. Neither a second look nor a handover of
// the shared world can refill the grid (Raid.kill reuses info.remains).
import { GRIDS } from '../config.js';
import { ammoFor } from '../data/loot.js';
import { def, magOf, newItem } from '../game/itemutil.js';
import { autoPlace, makeGrid } from '../game/inventory.js';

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

export function remains(inv) {
  const grid = makeGrid(...GRIDS.corpse, 'loot');
  const goods = [inv.primary, inv.secondary, inv.armor, inv.helmet, inv.aux, inv.backpack, inv.rig].filter(Boolean);
  // Move the pockets and both worn bags out into the open. Keep the actual
  // instances, including wear, uses, attached parts and a rival's finds.
  for (const bag of [inv.pockets, inv.rig?.g, inv.backpack?.g]) {
    if (bag) for (const { it } of bag.items.splice(0)) goods.push(it);
  }
  if (inv.carry) goods.push(...inv.carry.splice(0));
  reserve(inv, goods);
  for (const it of goods) {
    if (!autoPlace(grid, it)) {
      const d = def(it);
      grid.w = Math.max(grid.w, Math.min(d.w, d.h));
      grid.h += grid.w >= d.w ? d.h : d.w;
      autoPlace(grid, it);
    }
  }
  return grid;
}
