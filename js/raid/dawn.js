// The daybreak: splinters of the broken lamp on red ground and on the chiefs of the atoll, and once in hundreds of raids one of the three
// things of rank 8. Private rows by the seed of the raid, as in shore.js, but without a seat: every page of a party finds the same.
import { CHIEF_SHARD, DAWN_EVERY, shardChance } from '../data/finds.js';
import { DAWN, SHARD } from '../data/cat/dawn.js';
import { rollContainerGrid } from '../data/loot.js';
import { makeRng, rowOf } from '../core/util.js';
import { autoPlace } from '../game/inventory.js';
import { def, newItem } from '../game/itemutil.js';
import { searchable } from './container.js';

/** One draw for a whole raid: { item, position } or null. */
export function dawnFind(seed, map) {
  const rng = makeRng(seed ^ 0x2f9a61d3);
  if (!Object.hasOwn(DAWN_EVERY, map) || !rng.chance(1 / DAWN_EVERY[map])) return null;
  return { item: rng.pick(DAWN), position: rng() };
}
/** Is there a splinter in this box of red ground? */
export const shardIn = (seed, map, c) => rowOf(seed ^ 0x3b71c58f, c.tx + c.ty * map.w).chance(shardChance);

/** Lay it beside what is there. The box grows for it if it must, no wider than a phone shows. */
function lay(box, id) {
  const g = box.grid, it = newItem(id), { w, h } = def(it), turn = w > 5 || (h < w && g.w < w);
  g.w = Math.max(g.w, turn ? h : w);
  while (!autoPlace(g, it)) g.h++;
  box.orig.add(it.u); box.total = g.items.length; box.searched = false;
}

// On the central pier of the atoll, beside the way to the boat. No key was cut for it: a master key, a tool, or noise.
export const CHEST = { lock: 'atoll_pier', kind: 'safe', name: '灯台の錠箱', x: 224, y: 153 };
const SOLID = 'S';
/** The chest stands there in every raid, so that it says nothing by itself. To be set before the boxes are stocked: it holds what a locked safe of red ground holds. */
export function setChest(raid) {
  const { map } = raid, { x, y, kind, name, lock } = CHEST;
  if (map.id !== 'atoll' || !map.walkable(x, y)) return;
  const c = searchable('pier', kind, name, x, y, rollContainerGrid(kind, 3, makeRng(raid.seed ^ 0x19d4e6b7), { map: map.id, locked: true }), 3);
  c.lock = { id: lock, open: false, share: 0 };
  raid.containers.push(c); raid.locks.push(c);
  map.tiles[y * map.w + x] = SOLID.charCodeAt(0); map.version++;
}

export function leaveDawn(raid, seed) {
  const { map, trial, containers } = raid;
  if (trial || !Object.hasOwn(DAWN_EVERY, map.id)) return;
  const find = dawnFind(seed, map.id);
  if (map.id === 'atoll') {
    const chest = containers.find(c => c.lock?.id === CHEST.lock);
    if (find && chest) lay(chest, find.item.id);
    return;
  }
  // Only the original boxes of the map: nothing that an event brings can move the draw.
  const n = map.containers.length - (map.doors || []).filter(d => d.vault).length;
  const red = containers.slice(0, n).filter(c => c.tier === 3 && c.kind !== 'body');
  for (const c of red) if (shardIn(seed, map, c)) lay(c, SHARD);
  if (find && red.length) lay(red[Math.floor(find.position * red.length)], find.item.id);
}

/** What a chief of the atoll had on him. */
export function leaveSplinter(raid, site, grid) {
  if (raid.trial || !rowOf(raid.seed, 30001 + site.i).chance(CHIEF_SHARD)) return;
  const it = newItem(SHARD);
  if (!autoPlace(grid, it)) { grid.h++; autoPlace(grid, it); }
}
