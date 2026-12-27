// Extra, sealed rooms. Draw with a private seed after ordinary loot and the atoll cards.
import { makeRng } from '../core/util.js';
import { pickTag, RARITY_BY_TIER } from '../data/pools.js';
import { VAULTS, vaultLabel } from '../data/vaults.js';
import { autoPlace, makeGrid } from '../game/inventory.js';
import { newItem } from '../game/itemutil.js';
import { searchable } from './container.js';

// Use an ordinary tier-two shelf as the reference. Move just 1, 2 or 3 points out of the first
// bucket into 貴重. The existing chances for 伝説級, 幻 and 秘宝級 never change.
export function vaultRarity(roll, v) {
  const w = RARITY_BY_TIER[1];
  let n = roll * 100;
  for (let i = 0; i < w.length; i++) {
    n -= w[i] + (i === 0 ? -v.points : i === 3 ? v.points : 0);
    if (n < 0) return i + 1;
  }
  return 5;
}

export function stockVault(dr, rng) {
  const v = dr.vault, grid = makeGrid(6, 4, 'loot');
  for (const tag of v.goods) for (let n = v.each; n > 0; n--) {
    const rarity = vaultRarity(rng(), v);
    const opts = { map: v.map, fit: [2, 2] };
    const id = pickTag(rng, '@' + tag + ':' + rarity + '-' + rarity, opts)
      || pickTag(rng, '@elec:' + rarity + '-' + rarity, opts);
    const it = newItem(id);
    if (!autoPlace(grid, it)) { grid.h += 2; autoPlace(grid, it); }
  }
  const c = searchable(v.id, 'crate', vaultLabel(v), v.cx - v.dx, v.cy - v.dy, grid, 2);
  c.door = dr;
  return c;
}

export function stockQuay(raid, seed) {
  const { map } = raid, rooms = VAULTS[map.id];
  if (!rooms || !map.doors.some(d => d.vault)) return;
  const rng = makeRng(seed ^ 0x571c3a21);
  const ordinary = map.containers.length - rooms.length;
  // Only unlocked boxes with an accessible side. No key can be trapped behind its own lock.
  for (let n = 0; n < ordinary; n++) {
    const c = raid.containers[n];
    if (c.lock || c.kind === 'body') continue;
    let roll = rng();
    const v = rooms.find(v => (roll -= v.rate) < 0);
    if (!v) continue;
    const x = c.tx, y = c.ty;
    if (!map.reachable(x - 1, y) && !map.reachable(x + 1, y) && !map.reachable(x, y - 1) && !map.reachable(x, y + 1)) continue;
    const it = newItem(v.key);
    if (!autoPlace(c.grid, it)) { c.grid.h++; autoPlace(c.grid, it); }
    c.orig.add(it.u); c.total = c.grid.items.length; c.searched = false;
  }
  for (const dr of map.doors) if (dr.vault) raid.containers.push(stockVault(dr, rng));
}
