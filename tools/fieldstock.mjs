// node tools/fieldstock.mjs 20000 — measure the draws of the boxes alone: how often a whole red district holds a 幻 or a 伝説級.
// These are chances for a full sweep, not per box and not a survival forecast. What one person meets on his way: tools/finds.mjs.
import { TOP_EVERY } from '../js/data/finds.js';
import { DESTINATIONS } from '../js/data/maps.js';
import { GameMap } from '../js/world/map.js';
import { prizes } from '../js/raid/fieldstock.js';
import { lockAt } from '../js/raid/lock.js';

const n = Number(process.argv[2] || 20000);
if (!Number.isSafeInteger(n) || n < 1) throw Error('試行回数には正の整数を指定');
console.log('赤い地区をすべて調べた場合の抽選　' + n + '回の出撃');
for (const id of Object.keys(TOP_EVERY)) {
  const map = new GameMap(DESTINATIONS[id]), zone = c => map.zoneAt(c.tx, c.ty);
  const boxes = map.containers.filter(c => !c.vault).map(c => ({ ...c, tier: map.tierAt(c.tx, c.ty), lock: lockAt(id, c.tx, c.ty) })).filter(c => c.tier === 3);
  const counts = new Map(boxes.map(c => [zone(c), { 6: 0, 5: 0 }]));
  for (let seed = 1; seed <= n; seed++) {
    const seen = new Set();
    for (const [c, rank] of prizes(map, boxes, seed)) { const z = zone(c), k = z.name + rank; if (!seen.has(k)) { seen.add(k); counts.get(z)[rank]++; } }
  }
  for (const [z, hits] of counts) console.log(id, z.name, boxes.filter(c => zone(c) === z).length + '箱', ...[6, 5].map(r => (r === 6 ? '幻 ' : '伝説級 ') + (100 * hits[r] / n).toFixed(2) + '%'));
}
