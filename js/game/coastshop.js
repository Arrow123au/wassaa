// The dock market is a separate catalogue of orders, handled by the harbour broker.
// No dilution of rotating stock, barter recipes, mission materials or limited daily offers.
import { MAPS } from '../data/maps.js';
import { ITEMS } from '../data/items.js';
import { def } from './itemutil.js';
import { priceAt } from './shop.js';
import { partFits } from './gun.js';

export const MARKET_GROUPS = Object.freeze({
  rounds: '弾薬箱', kits: '封入品', tac: '取付金具', throw: '発射装置', blade: '近接用具',
  tool: '防護板', band: '腕章', box: '専用収納', chart: '地図', scope: '測量器具',
});
export const MARKET_LEVEL = [0, 1, 3, 6, 10, 14];
export const marketLevel = (d) => Math.max(MARKET_LEVEL[d.rarity], MAPS[d.map]?.minLevel || 1);

export function marketOffer(p, id) {
  const d = ITEMS[id];
  if (!d?.coast) return null;
  const minLevel = marketLevel(d), n = d.stack ? Math.min(20, d.stack) : 1;
  return { id, def: d, key: id, minLevel, locked: minLevel > p.level, left: Infinity, max: Infinity, trader: 'minato',
    price: priceAt(p, 'minato', id, n, 1.12), n };
}

export function fitsOwned(d, guns) {
  if (d.type === 'ammo') return guns.some((g) => def(g).caliber === d.caliber);
  if (d.type === 'part') return guns.some((g) => partFits(g, d));
  if (!d.parcel || d.parcel.some((a) => def(a.id).type === 'weapon')) return false;
  return guns.some((g) => d.parcel.every((a) => fitsOwned(def(a.id), [g])));
}

export function marketGroup(d) {
  if (d.slot && d.type === 'part') return d.slot;
  if (d.parcel) return d.parcel.every((a) => def(a.id).type === 'ammo') ? 'rounds' : 'kits';
  if (d.points || d.survey) return d.survey && d.radius ? 'scope' : 'chart';
  if (d.blade) return 'blade';
  if (d.cradle) return 'box';
  if (d.band) return 'band';
  return d.type;
}
