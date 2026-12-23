// Make one rectangular space in a worn grid. Work on copies until 「詰めて取る」 is pressed.
// Nothing is discarded, stacked, moved between grids or put in the safe pouch.
import { allowedIn, findSpace, place, sizeFor, usedCells } from './inventory.js';
import { def, itemSize } from './itemutil.js';

const area = (it) => def(it).w * def(it).h;
const larger = (a, b) => area(b.it) - area(a.it);

/** Try a single empty area, then the displaced items, largest first. With no target, repack the
 * movable items together. No backtracking: if the bounded attempts fail the player can still drag. */
function tryPack(grid, it, moving, target) {
  const displaced = new Set(moving);
  const test = { ...grid, items: grid.items.filter((e) => !displaced.has(e)) };
  const changes = [];
  let spot = target;
  if (target) place(test, { ...it }, target.x, target.y, target.r);
  else moving = [...moving, { it }];
  for (const entry of moving.sort(larger)) {
    const item = entry.it, pos = findSpace(test, item);
    if (!pos) return null;
    place(test, { ...item }, pos.x, pos.y, pos.r);
    if (item === it) spot = pos;
    else if (pos.x !== entry.x || pos.y !== entry.y || pos.r !== +!!item.r) changes.push({ entry, ...pos });
  }
  return { grid, changes, spot };
}

/** A pure plan for one more item, if it needs a rearrangement. Keep the other items in their
 * original order. The caller re-plans against the live inventory before committing any change. */
export function makeRoom(grid, it, locked = () => false) {
  if (!grid || !it || !['bp', 'rig', 'pockets'].includes(grid.k) || !allowedIn(grid, it)) return null;
  if (area(it) < 2 || area(it) + usedCells(grid) > grid.w * grid.h || grid.items.some((e) => e.it === it) || findSpace(grid, it)) return null;
  const cells = grid.items.map((e) => {
    const [w, h] = itemSize(e.it);
    return { e, right: e.x + w, bottom: e.y + h, fixed: !!locked(e.it) };
  });
  const choices = [], r = it.r ? 1 : 0, d = def(it);
  for (const rot of d.w === d.h ? [r] : [r, 1 - r]) {
    const [w, h] = sizeFor(it, rot);
    for (let y = 0; y + h <= grid.h; y++) {
      next: for (let x = 0; x + w <= grid.w; x++) {
        const moving = [];
        for (const c of cells) {
          if (x >= c.right || y >= c.bottom || x + w <= c.e.x || y + h <= c.e.y) continue;
          if (c.fixed) continue next;
          moving.push(c.e);
        }
        choices.push({ moving, spot: { x, y, r: rot } });
      }
    }
  }
  if (!choices.length) return null;
  choices.sort((a, b) => a.moving.length - b.moving.length);
  for (const { moving, spot } of choices) {
    const plan = tryPack(grid, it, moving, spot);
    if (plan) return plan;
  }
  return tryPack(grid, it, cells.filter((c) => !c.fixed).map((c) => c.e));
}
