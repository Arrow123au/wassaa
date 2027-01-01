// No unlock flag. A pass is one physical item in the save. Take a carried one before a stored one.
import { PASS, RELICS } from '../data/cat/atoll.js';
import { allItems, countItem, findItem, removeItem } from './inventory.js';
import { storySteps } from './campaign.js';

export const ATOLL = 'atoll';
export const PASS_HINT = '遠凪のカードキーは、ほかの4地区の箱にごくまれに入っている。鍵のかかった箱なら少し見つけやすい。';
export const SPARE_HINT = 'カードキーがない。鴎崎の水先人の集落で、箱のどれかに予備が一枚入っている。';
export const PASS_RATE = 1 / 1000, LOCKED_RATE = 1 / 250;
export const RELIC_RATE = 1 / 50;   // for each person and chief. The only way home opens when all four are down: whoever comes back has met one in about every 13th crossing
export const WARD = 5;   // % per active piece against the weapons of the atoll's defenders

// lent: the spare one that waits on the cape while the story leads across (raid/errand.js). Nobody pays for it, but it opens the way.
const usable = it => it.id === PASS && (!it.issued || it.lent === true) && (it.q ?? 1) > 0;
function bags(p) {
  const l = p?.loadout;
  return [l?.pockets, l?.rig?.g, l?.backpack?.g, l?.pouch, p?.stash];
}

export const passage = p => findItem(bags(p), usable);
export const passCount = p => allItems(bags(p)).filter(usable).length;

/** The step of the story that leads to the atoll while he has no card for the crossing, or null: then a spare one lies on the cape. */
export const spareCard = p => (passage(p) ? null : storySteps(p).find(({ id, goal }) => goal.map === ATOLL && p.tasks[id].state === 'active' &&
  !(goal.item && countItem(bags(p).filter(Boolean), goal.item))) || null);
/** Where a card comes from, for him. */
export const passHint = p => (p && spareCard(p) ? SPARE_HINT : PASS_HINT);

export function takePass(p) {
  const place = passage(p);
  return place && removeItem(place.grid, place.entry.it) ? place.entry.it : null;
}

/** Only worn, working pieces count. The effect belongs to the station, never a permanent profile perk. */
export function ward(inv) {
  let n = 0;
  for (const d of RELICS) {
    const it = inv[d.type];
    if (it?.id === d.id && (!d.dur || it.d > 0)) n++;
  }
  return n * WARD;
}
