// What a letter with a price on something brings to the board (js/game/board.js): the goal from js/data/cat/dawnbounty.js, the pay from the rank.
import BOUNTY from './cat/dawnbounty.js';
import { ITEMS } from './items.js';
import { MAPS } from './maps.js';

/** All letters by id. */
export const LETTERS = Object.fromEntries(BOUNTY.map((d) => [d.id, d]));

/** By rank: credits, XP, and what lies with them (one of these, always the same for a letter). */
const PAY = [
  null,
  { cr: 4800, xp: 400, items: [[['medkit', 1]], [['a9_ap', 30]], [['hemostat', 2]]] },
  { cr: 6400, xp: 600, items: [[['a12_slug', 20]], [['a556_ap', 20]], [['medkit', 2]]] },
  { cr: 8400, xp: 900, items: [[['a556_ap', 40]], [['surgkit', 1]], [['v_tools', 1]]] },
  { cr: 11500, xp: 1300, items: [[['a762_ap', 30]], [['surgkit', 1], ['hemostat', 2]], [['antidote', 1]]] },
  { cr: 15500, xp: 1900, items: [[['a762_ap', 60]], [['antidote', 1], ['surgkit', 1]], [['v_tools', 2]]] },
  { cr: 110000, xp: 6000, items: [[['a762_ap', 60], ['surgkit', 2]]] },
];
const KIND = { wanted: 1.1, handover: 0.9 };

/** The notice of a letter (see noticeDef in js/game/board.js), or null. */
export function letterNotice(id) {
  const d = Object.hasOwn(LETTERS, id) && LETTERS[id];
  if (!d) return null;
  const { goal, by, text } = d.bounty, pay = PAY[d.rarity], no = BOUNTY.indexOf(d);
  const extra = goal.item ? ITEMS[goal.item].value * 0.5 : 0;        // the thing itself goes along
  return {
    id: 'bw.' + id, kind: 'bounty', letter: id, giver: 'minato', by, name: d.name, desc: text, goal, minLevel: MAPS[goal.map].minLevel || 1, requires: [],
    reward: { cr: Math.round((pay.cr * (KIND[goal.type] || 1) + extra) / 100) * 100, xp: pay.xp, items: pay.items[no % pay.items.length] },
  };
}
