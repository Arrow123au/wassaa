// A single private draw per expedition. A map with more containers must not pay more often.
import { makeRng } from '../core/util.js';
import { SHORE } from '../data/cat/shore.js';
import { autoPlace } from '../game/inventory.js';
import { newItem } from '../game/itemutil.js';

export const SHORE_RATE = 1 / 1000;
const coast = ['port', 'refinery', 'shipyard', 'cape'];

export function shoreFind(seed) {
  const rng = makeRng(seed ^ 0x6de32bc9);
  if (!rng.chance(SHORE_RATE)) return null;
  return { item: rng.pick(SHORE), position: rng() };
}

export function leaveTreasure(raid, seed) {
  if (raid.trial || !coast.includes(raid.map.id)) return;
  const find = shoreFind(seed);
  if (!find) return;
  // Only the original map boxes. An event, a rumour or a supply delivery cannot change this draw.
  const n = raid.map.containers.length - (raid.map.doors || []).filter(dr => dr.vault).length;
  const boxes = raid.containers.slice(0, n).filter(c => c.kind !== 'body' && !c.door?.vault);
  if (!boxes.length) return;
  const box = boxes[Math.floor(find.position * boxes.length)];
  const it = newItem(find.item.id);
  if (!autoPlace(box.grid, it)) {
    const h = box.grid.h;
    box.grid.h += Math.min(find.item.w, find.item.h);
    if (!autoPlace(box.grid, it)) { box.grid.h = h; return; }
  }
  box.orig.add(it.u);
  box.total = box.grid.items.length;
  box.searched = false;
}
