// Searching a fallen enemy. What he has on is in plain sight. His pockets, his rig and his bag are opened one after the other, and what
// they hold comes to light piece by piece, in the cells where it really lies. The goods themselves stay in one flat grid (remains.js):
// the net, the enemies and the bags of the player deal with that one. This module only knows where each of them was, and what has been
// found so far. Everybody searches for himself: nothing of this goes over the net.
import { NOISE, SEARCH } from '../config.js';
import { emit } from '../core/events.js';
import { def, itemSize, itemValue } from '../game/itemutil.js';

const WORN = ['helmet', 'aux', 'armor', 'primary', 'secondary', 'rig', 'backpack'];
export const LOOSE = 'loose', LOOSE_W = 6;
/** Where a thing goes that was in none of his bags: rounds to the front, keys into a pocket, the rest to the back. */
const HOME = { ammo: ['rig', 'pockets', 'backpack'], key: ['pockets', 'rig', 'backpack'] }, REST = ['backpack', 'rig', 'pockets'];

const bodies = new WeakMap();
/** What is known of the dead man whose goods lie in this grid; null for a box, or for what nobody has died with. */
export const bodyOf = (grid) => (grid && bodies.get(grid)) || null;

// ------------------------------------------------------------------ where everything is
function rest(b, bag, it, x, y) {
  const [w, h] = itemSize(it);
  b.spots.set(it, { bag: bag.key, x, y, r: it.r ? 1 : 0 });
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) bag.used[j * bag.w + i] = 1;
  bag.h = Math.max(bag.h, y + h);
}
function gap(bag, w, h, H) {
  for (let y = 0; y + h <= H; y++) next: for (let x = 0; x + w <= bag.w; x++) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (bag.used[j * bag.w + i]) continue next;
    return [x, y];
  }
  return null;
}
/** Find a place for something that had none. Turns it if need be: the flat grid takes it as it lies here. */
function tuck(b, it) {
  const d = def(it), turns = d.w === d.h ? [0] : it.r ? [1, 0] : [0, 1];
  const ways = [...(it.g ? [] : HOME[d.type] || REST), LOOSE];      // no bag lies inside another one
  for (const key of ways) {
    const bag = b.bags.find((q) => q.key === key);
    if (!bag) continue;
    for (const r of turns) {
      const w = r ? d.h : d.w, h = r ? d.w : d.h, at = w <= bag.w && gap(bag, w, h, key === LOOSE ? bag.h + h : bag.h);
      if (!at) continue;
      if (r) it.r = 1; else delete it.r;
      rest(b, bag, it, ...at);
      return;
    }
  }
}

/** Before his bags are emptied: what is worn where, and which cell holds what. */
export function measure(inv) {
  const b = { kind: 'fallen', grid: null, worn: {}, bags: [], spots: new Map(), seen: new Set(), orig: new Set(), best: null, now: '', searchT: 0, searched: false, tick: 0 };
  for (const k of WORN) b.worn[k] = inv[k] || null;
  for (const [key, it, g] of [['pockets', null, inv.pockets], ['rig', inv.rig, inv.rig?.g], ['backpack', inv.backpack, inv.backpack?.g]]) {
    if (!g) continue;
    const bag = { key, it: it || null, w: g.w, h: g.h, used: [], open: false };
    b.bags.push(bag);
    for (const e of g.items) rest(b, bag, e.it, e.x, e.y);
  }
  b.bags.push({ key: LOOSE, it: null, w: LOOSE_W, h: 0, used: [], open: false });
  return b;
}
/** A place for everything he has beside what he wears. Before the goods are put into the flat grid: they keep the way they lie. */
export function settleAll(b, goods) { const on = new Set(Object.values(b.worn)); for (const it of goods) if (!on.has(it) && !b.spots.has(it)) tuck(b, it); }
/** The goods lie in the flat grid: from now on they can be searched. */
export function lay(b, grid) {
  b.grid = grid;
  bodies.set(grid, b);
  const on = new Set(Object.values(b.worn));
  for (const { it } of grid.items) if (!on.has(it)) { if (!b.spots.has(it)) tuck(b, it); b.orig.add(it.u); }
  arrange(b);
  return b;
}
/** Something more turns out to be his (a mark for the order, a kit that he did not use after all). */
export function hide(grid, it) {
  const b = bodyOf(grid);
  if (!b) return;
  if (!Object.values(b.worn).includes(it)) {      // (what he wears is in sight at once)
    if (!b.spots.has(it)) tuck(b, it);
    if (!b.searched) b.orig.add(it.u);
  }
  b.tick++;
  arrange(b);
}
/** The cell of a thing. Whatever the player has put there since gets one beside the bags. */
export function spotOf(b, it) {
  const was = b.spots.get(it);
  if (was && was.r !== (it.r ? 1 : 0)) { b.spots.delete(it); if (was.bag === LOOSE) pack(b); }      // turned since: it no longer fits where it lay
  if (!b.spots.has(it)) {
    const d = def(it), r = it.r, bag = b.bags.at(-1), [w, h] = itemSize(it);
    const at = (w <= bag.w && gap(bag, w, h, bag.h + h)) || [0, bag.h];
    rest(b, bag, it, ...at);
    if (d && r !== it.r) it.r = r;
  }
  return b.spots.get(it);
}
/** It left the body: the cell beside the bags is free again. */
export function leaves(b, it) {
  const s = b.spots.get(it);
  if (!s || s.bag !== LOOSE || b.orig.has(it.u)) return;
  b.spots.delete(it);
  pack(b);
}
/** The cells beside the bags, counted anew. */
function pack(b) {
  const bag = b.bags.at(-1);
  bag.used.fill(0); bag.h = 0;
  for (const [o, q] of [...b.spots]) if (q.bag === LOOSE) { const { r } = q; rest(b, bag, o, q.x, q.y); b.spots.get(o).r = r; }
}

// ------------------------------------------------------------------ what has been found
const shut = (b, it) => b.orig.has(it.u) && !b.seen.has(it.u);
/** Things in a bag that nobody has seen yet. */
export const unseenIn = (b, bag) => b.grid.items.filter((e) => shut(b, e.it) && b.spots.get(e.it)?.bag === bag.key);
const todo = (b, bag) => (!bag.open && bag.key !== LOOSE) || unseenIn(b, bag).length > 0;
/** The bag that the hands are in now, or go to next. */
export function current(b) {
  if (b.searched) return null;
  const q = b.now && b.bags.find((bag) => bag.key === b.now);
  return q && todo(b, q) ? q : b.bags.find((bag) => todo(b, bag)) || null;
}
/** The known things first, then the others in the order in which they will come to light: first where the hands are, row by row. */
function arrange(b) {
  const known = [], rest = [], now = current(b)?.key, at = (k) => (k === now ? -1 : b.bags.findIndex((q) => q.key === k));
  for (const e of b.grid.items) (shut(b, e.it) ? rest : known).push(e);
  const S = (e) => b.spots.get(e.it) || { bag: LOOSE, x: 0, y: 0 };
  rest.sort((p, q) => at(S(p).bag) - at(S(q).bag) || (q.it === b.best) - (p.it === b.best) || S(p).y - S(q).y || S(p).x - S(q).x);
  b.grid.items.splice(0, b.grid.items.length, ...known, ...rest);
  return known.length;
}
/** How many things at the head of the flat grid are known. */
export function knownOf(b) {
  const l = b.grid.items;
  let n = 0;
  while (n < l.length && !shut(b, l[n].it)) n++;
  for (let i = n; i < l.length; i++) if (!shut(b, l[i].it)) return arrange(b);     // something was put there since
  return n;
}
/** Seconds the next step takes an unpractised hand: to open a bag, or to lay one thing open. */
export function stepTime(b) {
  const bag = current(b);
  if (!bag) return 0;
  if (!bag.open && bag.key !== LOOSE) return SEARCH.bag[bag.key];
  const e = b.grid.items[knownOf(b)], [w, h] = e ? itemSize(e.it) : [1, 1];
  return SEARCH.base + SEARCH.perCell * w * h;
}
/** 0..1: how much of him has been looked through, bags and things alike. */
export function progress(b) {
  const bags = b.bags.filter((q) => q.key !== LOOSE), things = b.grid.items.filter((e) => b.orig.has(e.it.u)), all = bags.length + things.length;
  return all ? (bags.filter((q) => q.open).length + things.filter((e) => b.seen.has(e.it.u)).length) / all : 1;
}

/** Look into this bag first. */
export function friskFirst(b, key) {
  if (b.searched || b.now === key) return false;
  const bag = b.bags.find((q) => q.key === key);
  if (!bag || !todo(b, bag) || current(b) === bag) return false;      // (the hands are there already: what they have begun goes on)
  b.now = key; b.searchT = 0; b.tick++;
  arrange(b);
  return true;
}
/** Lv 30 of 探し物: the hands go to the most valuable thing first. */
export function bestFirst(b) {
  if (b.searched || b.seen.size || b.bags.some((q) => q.open)) return;
  for (const e of b.grid.items) if (shut(b, e.it) && (!b.best || itemValue(e.it) > itemValue(b.best))) b.best = e.it;
  if (b.best) { b.now = b.spots.get(b.best).bag; arrange(b); }
}

/** One moment of searching; the body of `a` lies open before the player. */
export function frisk(raid, b, a, dt) {
  if (b.searched) return;
  const p = raid.player, bag = current(b);
  b.searchT += dt;
  if (bag && b.searchT < stepTime(b) / (1 + Math.max(-60, p.feels('search')) / 100)) return;
  b.searchT = 0; b.tick++;
  let it = null;
  if (bag && !bag.open && bag.key !== LOOSE) bag.open = true;
  else if (bag) {
    bag.open = true;
    it = b.grid.items[knownOf(b)].it;
    b.seen.add(it.u);
    raid.meet(it.id);
  }
  arrange(b);
  b.searched = !current(b);
  if (!(p.sk.quiet.top && p.sneaking)) raid.emitNoise(a.x, a.y, NOISE.search * SEARCH.cloth * (1 + p.sk.search.hush), 'loot', p);
  emit('frisk', { b, bag, it, done: b.searched });
}

// ------------------------------------------------------------------ a bag with all that is in it
/** What lies in this bag of his: entries of the flat grid. null: it is none of his bags. */
export function cargo(grid, it) {
  const b = bodyOf(grid), bag = b && b.bags.find((q) => q.it && q.it === it);
  return bag ? grid.items.filter((e) => e.it !== it && b.spots.get(e.it)?.bag === bag.key).map((e) => ({ it: e.it, ...b.spots.get(e.it) })) : null;
}
/** This bag went, and these with it. */
export function carriedOff(raid, grid, its, off = null) {
  const b = bodyOf(grid);
  if (!b) return;
  for (const q of b.bags) if (off && q.it === off) q.open = true;      // nobody opens it here any more
  for (const it of its) { if (shut(b, it)) raid.meet(it.id); b.seen.add(it.u); }
  b.tick++;
  arrange(b);
}
