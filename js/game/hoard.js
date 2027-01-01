// What lies in a sealed box (casket.js) and in a chest under the ground (js/raid/chart.js): things of one kind that together are worth so much.
import { ITEMS } from '../data/items.js';
import { newItem } from './itemutil.js';

/** kind of hoard → types and kinds of goods it draws from */
const THEMES = {
  supply: ['food', 'med', 'ammo', 'throw', 'house'],
  jewel: ['jewel', 'art', 'coll'],
  curio: ['toy', 'coll', 'souv', 'sport', 'charm'],
  money: ['jewel', 'office', 'elec'],
  med: ['med', 'medsup', 'chem'],
  work: ['tool', 'kit', 'hard', 'elec', 'ind'],
  arms: ['part', 'ammo', 'throw', 'weapon'],
  paper: ['doc', 'card', 'chart', 'page'],
  sea: ['sea', 'souv', 'coll', 'charm'],
  rich: ['jewel', 'art', 'elec', 'coll'],
  trove: ['coll', 'art', 'jewel', 'sea', 'souv', 'toy', 'doc'],
};
export const THEME_KEYS = Object.keys(THEMES);

const kinds = (d) => (d.type === 'tool' ? ['kit'] : d.type === 'valuable' || d.type === 'junk' ? [d.cat] : d.slip ? [d.slip] : [d.type]);
/** Never in a hoard: what the game hands out itself, keys, handbooks, 秘宝級 and above, a box in a box */
const barred = (d) => d.issue || d.story || d.rarity > 6 || d.casket || d.parcel || d.teach || d.type === 'key' || d.slip === 'bounty' || !(d.value > 0);

const pools = new Map();
/** [definition, …] of a theme, the cheapest first. map: also what is found on that map alone */
export function poolOf(theme, map = null) {
  const key = theme + '|' + (map || '');
  let l = pools.get(key);
  if (!l) {
    const want = new Set(THEMES[theme]);
    pools.set(key, l = Object.values(ITEMS).filter((d) => !barred(d) && (!d.map || d.map === map) && kinds(d).some((k) => want.has(k))).sort((a, b) => a.value - b.value || (a.id < b.id ? -1 : 1)));
  }
  return l;
}
/** Index of the first one worth at least v */
function from(l, v) { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].value < v) a = m + 1; else b = m; } return a; }

/** One thing worth about `share` out of a pool: { d, n } (n: how many of a stack) */
function one(R, l, share, seen) {
  for (const [lo, hi] of [[.7, 1.12], [.35, 1.3], [0, 1.6]]) {
    const a = from(l, share * lo), b = from(l, share * hi);
    for (let i = 0; i < 6 && b > a; i++) { const d = l[a + Math.floor(R() * (b - a))]; if (!seen.has(d.id)) return { d, n: d.stack ? Math.min(d.stack, Math.max(1, Math.round(share / d.value))) : 1 }; }
  }
  const d = l[Math.max(0, Math.min(l.length - 1, from(l, share)))];
  return { d, n: 1 };
}

/**
 * Up to `most` things that come to about `worth` CR: of a dozen ways to fill the box the nearest one.
 * @returns {{ id: string, n: number }[]} the dearest first
 */
export function hoard(R, theme, worth, { most = 4, map = null } = {}) {
  const l = poolOf(theme, map);
  let best = null, miss = Infinity;
  for (let t = 0; t < 12 && miss > .05; t++) {
    const seen = new Set(), got = [];
    let rest = worth;
    for (let i = R.int(1, most); i > 0 && rest > worth * .05; i--) {
      const g = one(R, l, i === 1 ? rest : rest * R.range(.4, .8), seen);
      if (seen.has(g.d.id)) break;
      seen.add(g.d.id); got.push(g); rest -= g.d.value * g.n;
    }
    const off = Math.abs(rest) / worth;
    if (off < miss) { miss = off; best = got; }
  }
  return best.sort((a, b) => b.d.value * b.n - a.d.value * a.n).map(({ d, n }) => ({ id: d.id, n }));
}
export const made = (list) => list.map(({ id, n }) => newItem(id, { n }));
export const hoardWorth = (list) => list.reduce((s, { id, n }) => s + ITEMS[id].value * (ITEMS[id].stack ? n : 1), 0);

/** A number out of the name an item has in the save (it.u): the same box holds the same things however often the page is loaded. */
export function seedOf(u, salt = 0) {
  let h = (0x811c9dc5 ^ salt) >>> 0;
  for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u.charCodeAt(i), 0x01000193) >>> 0;
  return (h ^ (h >>> 15)) >>> 0;
}
