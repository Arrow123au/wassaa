// 札と地図 in the save: p.slips { laid: the card on the table (its u) or '', read: numbers of the diary pages, gifts: how many of their gifts
// have been taken, used, dug, opened: how many cards, chests and boxes so far }.
import { allItems, autoPlace, findItem, removeItem } from './inventory.js';
import { def } from './itemutil.js';
import { cardOf } from '../data/fogcards.js';
import { PAGES } from '../data/pages.js';

export const newSlips = () => ({ laid: '', read: [], gifts: 0, used: 0, dug: 0, opened: 0 });
const count = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
/** What a save holds of it, whatever it holds */
export function mendSlips(p) {
  const s = p.slips && typeof p.slips === 'object' && !Array.isArray(p.slips) ? p.slips : {};
  p.slips = {
    laid: typeof s.laid === 'string' && s.laid.length < 60 ? s.laid : '',
    read: [...new Set(Array.isArray(s.read) ? s.read : [])].filter((n) => Number.isInteger(n) && n > 0 && n <= PAGES.length).sort((a, b) => a - b),
    gifts: Math.min(4, count(s.gifts)), used: count(s.used), dug: count(s.dug), opened: count(s.opened),
  };
}
export function noteSlip(p, k) { if (p.slips) p.slips[k] = count(p.slips[k]) + 1; }

/** Where he keeps things: what he wears first, then the stash */
const bags = (p) => { const l = p?.loadout; return [l?.pockets, l?.rig?.g, l?.backpack?.g, l?.pouch, p?.stash].filter(Boolean); };
const ofKind = (p, kind) => allItems(bags(p)).filter((it) => !it.issued && def(it).slip === kind);

// ---------------------------------------------------------------- 霧札
/** His cards, each kind and level once with their number: [{ it, n, c, lv }], in the order of the table, the highest level first */
export function cardsOf(p) {
  const by = new Map();
  for (const it of ofKind(p, 'card')) { const e = by.get(it.id); if (e) e.n++; else by.set(it.id, { it, n: 1, ...cardOf(def(it)) }); }
  return [...by.values()].sort((a, b) => def(b.it).rarity - def(a.it).rarity || b.lv - a.lv || (a.it.id < b.it.id ? -1 : 1));
}
/** The card on the table, if he still has it: { it, grid, c, lv }, or null */
export function laidCard(p) {
  const u = p?.slips?.laid;
  if (!u) return null;
  const f = findItem(bags(p), (it) => it.u === u && !it.issued && def(it).slip === 'card');
  return f ? { it: f.entry.it, grid: f.grid, ...cardOf(def(f.entry.it)) } : null;
}
/** it: a card of his, or null to take it back */
export function layCard(p, it) { p.slips.laid = it ? it.u : ''; }
/** Where a card can be laid: alone on the four shores, but not in the first raid, which teaches the game */
export const cardsGo = (p, mapId) => mapId !== 'atoll' && !p?.flags?.tutorial;

// ---------------------------------------------------------------- 宝の地図
export const AT_ONCE = 3;
/** His charts of that map: what he carries first, then the dearest. The first three are followed */
export const chartsOf = (p, mapId) => ofKind(p, 'chart').filter((it) => def(it).chart.map === mapId);

/** Take one thing out of his bags, wherever it is. → the item, or null */
export function takeOut(p, u) {
  const f = findItem(bags(p), (it) => it.u === u);
  return f && removeItem(f.grid, f.entry.it) ? f.entry.it : null;
}
/** His again, and not lost for want of room: then the stash gets rows for it */
export function giveBack(p, it) {
  if (bags(p).reverse().some((g) => autoPlace(g, it))) return;
  p.stash.h += def(it).h;
  autoPlace(p.stash, it);
}
