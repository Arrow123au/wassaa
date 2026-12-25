// 潮の記憶. The pin chooses an existing box. No new obstacles, no second random stream.
// Draw the route to a walkable neighbour, never to the solid tile occupied by the box.
import { TILE } from '../config.js';
import { emit } from '../core/events.js';
import { activeDive } from '../game/dive.js';
import { autoPlace } from '../game/inventory.js';
import { def, newItem } from '../game/itemutil.js';

const lockedBox = (raid, lock) => raid.containers.find((c) => c.lock?.id === lock);

/** Keep a rumour and a recovered location true even if both point to the same small box.
 * If a regular rare roll already produced this item in the district, move that instance. */
export function placeFind(raid, r) {
  if (!r || r.map !== raid.map.id) return;
  const d = def(r.id);
  if (d.story || d.rarity !== 6 || (d.map && d.map !== r.map)) return;
  const c = lockedBox(raid, r.lock);
  if (!c || c.grid.items.some((e) => e.it.id === r.id)) return;
  let it;
  for (const other of raid.containers) {
    const i = other.grid.items.findIndex((e) => e.it.id === r.id);
    if (i < 0) continue;
    it = other.grid.items.splice(i, 1)[0].it;
    other.orig.delete(it.u);
    other.total = other.grid.items.length;
    other.searched = !other.total;
    break;
  }
  if (!it) it = newItem(r.id);
  const g = c.grid;
  // A bulky find can be wider than the entire grid in both orientations. Add space on
  // the bottom if necessary, keeping every other roll and its position intact.
  const turn = d.h < d.w && g.w < d.w;
  const width = turn ? d.h : d.w, height = turn ? d.w : d.h;
  g.w = Math.max(g.w, width);
  for (let i = 0; i <= height; i++) {
    if (autoPlace(g, it)) {
      c.orig.add(it.u); c.total = g.items.length; c.searched = false;
      return;
    }
    g.h++;
  }
}

export function createDive(raid) {
  const state = activeDive(raid.profile);
  if (!state || state.map !== raid.map.id) return null;
  const { site, id, map, final, n, f } = state, box = lockedBox(raid, site.id);
  if (!box) return null;
  const sides = [[1, 0], [0, 1], [-1, 0], [0, -1]]
    .filter(([x, y]) => raid.map.reachable(box.tx + x, box.ty + y))
    .map(([x, y]) => ({ x: box.x + x * TILE, y: box.y + y * TILE }));
  if (!sides.length) return null;
  const dist = (s) => Math.hypot(s.x - raid.player.x, s.y - raid.player.y);
  const to = sides.sort((a, b) => dist(a) - dist(b))[0];
  if (final) placeFind(raid, { map, id, lock: site.id });
  return { id, n, title: f.title, final, site, box, to, copied: false, held: false, tracking: !raid.signal?.tracking };
}

export const diveTarget = (d) => d && !d.copied && !d.held && !d.left ? d.to : null;

/** Call at a search step or inventory change. Finding a clue means searching to the end,
 * even if the player never takes an item. The final object always takes real bag space. */
export function checkDive(raid) {
  const d = raid.dive;
  if (!d || d.copied) return;
  if (d.held) {
    if (!raid.carried.has(d.id)) {
      d.held = false;
      // Only guide back to the original box if the item is actually there.
      d.left = !d.box.grid.items.some((e) => e.it.id === d.id);
      emit('toast', { msg: '調査の品を置いた。忘れずに拾おう', kind: 'warn' });
    }
    return;
  }
  if (raid.carried.has(d.id)) {
    d.held = true; d.left = false;
    d.tracking = false;
  } else if (!d.final && d.box.opened && d.box.lock.open && d.box.searched) {
    d.copied = true;
    d.tracking = false;
    emit('toast', { msg: '記録を写した。脱出して持ち帰ろう', kind: 'good' });
  }
}

export function diveReport(raid) {
  const d = raid.dive;
  return d ? { id: d.id, n: d.n, lock: d.site.id, copied: d.copied } : null;
}
