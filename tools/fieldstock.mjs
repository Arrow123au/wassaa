// node tools/fieldstock.mjs 100000 — measure the independent district draws.
// These are chances for a full sweep, not per box and not a survival forecast.
import { MAPS } from '../js/data/maps.js';
import { GameMap } from '../js/world/map.js';
import { LEGEND_CHANCE, prizes } from '../js/raid/fieldstock.js';

const n = Number(process.argv[2] || 100000);
if (!Number.isSafeInteger(n) || n < 1) throw Error('試行回数には正の整数を指定');
console.log('赤い地区をすべて調べた場合の伝説級の抽選　設定 ' + (LEGEND_CHANCE * 100) + '%');
for (const id of ['port', 'refinery', 'shipyard', 'cape']) {
  const map = new GameMap(MAPS[id]);
  const boxes = map.containers.filter(c => !c.vault);
  const zone = c => map.zoneAt(c.tx, c.ty);
  const counts = new Map(map.zones.filter(z => z.tier === 3).map(z => [z, 0]));
  for (let seed = 1; seed <= n; seed++) {
    for (const c of prizes(map, boxes, seed)) counts.set(zone(c), counts.get(zone(c)) + 1);
  }
  for (const [z, hits] of counts) {
    const sites = boxes.filter(c => zone(c) === z).length;
    console.log(map.id, z.name, sites + '箱', hits + '/' + n, (100 * hits / n).toFixed(3) + '%');
  }
}
