// No unlock flag. A pass is one physical item in the save. Take a carried one before a stored one.
import { PASS, RELICS } from '../data/cat/atoll.js';
import { allItems, autoPlaceAny, findItem, removeItem } from './inventory.js';
import { newItem } from './itemutil.js';

export const ATOLL = 'atoll';
export const PASS_HINT = '遠凪のカードキーは、ほかの4地区の箱にごくまれに入っている。鍵のかかった箱なら少し見つけやすい。';
export const PASS_RATE = 1 / 1000, LOCKED_RATE = 1 / 250;
export const RELIC_RATE = 1 / 8;
export const WARD = 5;   // % per active piece against the weapons of the atoll's defenders

const usable = it => it.id === PASS && !it.issued && (it.q ?? 1) > 0;
function bags(p) {
  const l = p?.loadout;
  return [l?.pockets, l?.rig?.g, l?.backpack?.g, l?.pouch, p?.stash];
}

export const passage = p => findItem(bags(p), usable);
export const passCount = p => allItems(bags(p)).filter(usable).length;

export function takePass(p) {
  const place = passage(p);
  return !!place && !!removeItem(place.grid, place.entry.it);
}
/** The crossing never began: he has the card again. There is room for it, for the place where it lay is free. */
export const returnPass = p => !!autoPlaceAny(bags(p), newItem(PASS));

/** Only worn, working pieces count. The effect belongs to the station, never a permanent profile perk. */
export function ward(inv) {
  let n = 0;
  for (const d of RELICS) {
    const it = inv[d.type];
    if (it?.id === d.id && (!d.dur || it.d > 0)) n++;
  }
  return n * WARD;
}
