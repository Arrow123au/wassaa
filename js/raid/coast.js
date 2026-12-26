// A coastal delivery adds to the regular boxes, never replaces their contents. All seats
// start with the same shipment, independently of personal rewards and the world's RNG.
import { makeRng } from '../core/util.js';
import { COAST } from '../data/coast.js';
import { autoPlace } from '../game/inventory.js';
import { newItem } from '../game/itemutil.js';

const lists = new Map();
const shores = ['port', 'refinery', 'shipyard', 'cape'];
export const SHIPMENT_SIZE = 6;

function listsAt(map) {
  if (!lists.has(map)) {
    const kinds = new Map();
    for (const d of COAST) {
      if (d.map && d.map !== map) continue;
      if (!kinds.has(d.icon)) kinds.set(d.icon, []);
      const grades = kinds.get(d.icon);
      if (!grades[d.rarity]) grades[d.rarity] = [];
      grades[d.rarity].push(d);
    }
    lists.set(map, [...kinds.values()]);
  }
  return lists.get(map);
}

/** Roll a use first, then a grade. A large catalogue of fittings must not crowd out maps. */
export function shipment(map, rng) {
  const grades = rng.pick(listsAt(map)), roll = rng();
  let r = roll < .48 ? 1 : roll < .79 ? 2 : roll < .94 ? 3 : roll < .99 ? 4 : 5;
  while (r > 0 && !grades[r]) r--;
  return rng.pick(grades[r] || grades.find(Boolean));
}

export function leaveShipment(raid) {
  const { map, seed } = raid;
  if (!shores.includes(map.id)) return;   // trial runs show the same boxes but nothing can leave
  const n = map.containers.length - (map.doors || []).filter(dr => dr.vault).length;
  const boxes = raid.containers.slice(0, n).filter(c => !c.lock && c.kind !== 'body' && !c.vault && !c.door?.vault);
  const rng = makeRng(seed ^ 0x6be157a1);
  for (let i = 0; boxes.length && i < SHIPMENT_SIZE; i++) {
    const d = shipment(map.id, rng), it = newItem(d.id);
    const wide = boxes.filter(c => c.grid.w >= Math.min(d.w, d.h));
    if (!wide.length) continue;
    const c = rng.pick(wide);
    boxes.splice(boxes.indexOf(c), 1);
    const grid = c.grid;
    if (!autoPlace(grid, it)) {
      const h = grid.h;
      grid.h += grid.w >= Math.max(d.w, d.h) ? Math.min(d.w, d.h) : Math.max(d.w, d.h);
      if (!autoPlace(grid, it)) { grid.h = h; continue; }
    }
    c.orig.add(it.u); c.total = grid.items.length; c.searched = false;
  }
}
