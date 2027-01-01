// Order among 3,279 kinds of things: what a filter shows, what a search finds, how a list is sorted, what a bulk sale leaves
// alone, which find is the best one, and whether a piece of gear beats the one that is worn. Pure logic, no DOM.
import { CALIBERS, PART_SLOTS, WCLASS } from '../data/gunsys.js';
import { traitOf } from '../data/traits.js';
import { CAT_NAMES, RARITY_NAMES, TYPE_NAMES } from '../data/items.js';
import { VAULT_BY_ID } from '../data/vaults.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { SHARD } from '../data/cat/dawn.js';
import { DESTINATIONS } from '../data/maps.js';
import { def, goodsOf, itemSize, itemValue, wear } from '../game/itemutil.js';
import { autoPlace } from '../game/inventory.js';
import { hasMarked, isMarked } from '../game/dex.js';
import { hasIssued, sellPrice } from '../game/profile.js';
import { FX_STEP } from '../raid/body.js';
import { gunScore, letter } from '../game/gunscore.js';
import { factLine, fitsText, usesOf } from './itemfacts.js';

export const rarOf = (d) => Math.max(1, Math.min(RARITY_NAMES.length - 1, (d && d.rarity) | 0 || 1));
export const cellsOf = (it) => { const d = def(it); return Math.max(1, (d.w || 1) * (d.h || 1)); };
/** CR per cell that makes an item 貴重品 for the button of the loot pane. */
export const VALUE_PER_CELL = 2500;
export const perCell = (it) => itemValue(it) / cellsOf(it);
export const isValuable = (it) => rarOf(def(it)) >= 3 || perCell(it) >= VALUE_PER_CELL;

// ------------------------------------------------------------------ filters
// A filter is a string: 'all' | 'want' (marked by the player or needed by a job, collection or upgrade) | 't:<type>' | 'c:<kind of goods>' | 'g:<what a gun is good at>'.
const STRONG = { task: 1, set: 1, upgrade: 1 };
/** Did the player mark it, or does a job, a collection or the next upgrade of the hideout ask for it? */
export const isWanted = (p, id) => !!p && (isMarked(p, id) || usesOf(p, id).some((u) => STRONG[u.kind]));

const top = (n) => letter(n) === 'S' || letter(n) === 'A';
/** What guns can be picked out by (gunscore.js): [name, test]. At a distance: among the best there, S or A. */
const GOOD_AT = {
  strong: ['強い銃', (s) => top(s.n)], near: ['近距離に強い', (s) => top(s.dist[0].n)], mid: ['中距離に強い', (s) => top(s.dist[1].n)], far: ['遠距離に強い', (s) => top(s.dist[2].n)],
  plate: ['防具に強い', (s) => s.armour.id === 'strong'],
};
/** Predicate over items. Unknown filters let everything through. */
export function keeps(filter, p = null) {
  const v = String(filter).slice(2);
  if (filter === 'want') { const known = new Map(); return (it) => { if (!known.has(it.id)) known.set(it.id, isWanted(p, it.id)); return known.get(it.id); }; }
  if (String(filter).startsWith('t:')) return (it) => def(it).type === v;
  if (String(filter).startsWith('g:')) return (it) => !!GOOD_AT[v] && def(it).type === 'weapon' && GOOD_AT[v][1](gunScore(it));
  if (String(filter).startsWith('c:')) return (it) => goodsOf(def(it)) === v;
  return () => true;
}
/** Name of a filter for its button. */
export const filterName = (f) => (f === 'all' ? 'すべて' : f === 'want' ? '必要な品' : f[0] === 'g' && GOOD_AT[f.slice(2)] ? GOOD_AT[f.slice(2)][0] : TYPE_NAMES[f.slice(2)] && f[0] === 't' ? TYPE_NAMES[f.slice(2)] : CAT_NAMES[f.slice(2)] || 'すべて');

/** How many of the items every filter would show: { all, want, types: [[filter, name, n]], cats: [[filter, name, n]], guns() (the same, worked out when it is asked for) } in the order of the catalogue. */
export function facets(items, p = null) {
  const t = {}, c = {}, want = keeps('want', p);
  let w = 0;
  for (const it of items) { const d = def(it); t[d.type] = (t[d.type] || 0) + 1; if (goodsOf(d)) c[d.cat] = (c[d.cat] || 0) + 1; if (p && want(it)) w++; }
  const rows = (names, n, k) => Object.keys(names).map((id) => [k + id, names[id], n[id] || 0]);
  return { all: items.length, want: w, types: rows(TYPE_NAMES, t, 't:'), cats: rows(CAT_NAMES, c, 'c:'),
    guns: () => Object.keys(GOOD_AT).map((k) => ['g:' + k, GOOD_AT[k][0], items.filter(keeps('g:' + k)).length]) };
}

// ------------------------------------------------------------------ order
export const SORTS = { kind: '種類', strong: '強い順', value: '価値', rarity: '希少度', cell: '1マスの価値' };
const at = (o) => { const m = new Map(Object.keys(o).map((k, i) => [k, i])); return (k) => m.get(k) ?? 99; };
const TYPE_AT = at(TYPE_NAMES), CLASS_AT = at(WCLASS), SLOT_AT = at(PART_SLOTS), CAL_AT = at(CALIBERS), CAT_AT = at(CAT_NAMES), MAP_AT = at(DESTINATIONS);
const SUB = {
  weapon: (d) => CLASS_AT(d.wclass), part: (d) => SLOT_AT(d.slot), ammo: (d) => CAL_AT(d.caliber), key: (d) => { const l = VAULT_BY_ID[d.vault] || LOCK_BY_ID[d.lock]; return d.entry ? MAP_AT(d.entry) : l ? MAP_AT(l.map) : 9; },
  armor: (d) => 9 - d.tier, helmet: (d) => 9 - d.tier, rig: (d) => 9 - (d.tier || 0), throw: (d) => d.kind.charCodeAt(0) * 256 + d.kind.charCodeAt(1), tool: (d) => (d.fix === 'gun' ? 0 : d.fix ? 1 : 2),
};
const ranks = new Map();
/** Place of a kind in the catalogue: type, then class, slot, caliber, protection or kind of goods. */
export function kindRank(d) {
  let r = ranks.get(d.id);
  if (r === undefined) ranks.set(d.id, r = TYPE_AT(d.type) * 1e6 + (d.missing ? 0 : SUB[d.type] ? SUB[d.type](d) : CAT_AT(d.cat)));
  return r;
}
/** How strong a thing is among its own kind: guns by their points, rounds by what they go through and how hard they hit, gear as in better(). */
export const strength = (it, d = def(it)) => (d.missing ? 0 : d.type === 'ammo' ? (d.pen || 0) + (d.dmg || 0) * (d.pellets || 1) * 0.1 : WORTH[d.type] ? WORTH[d.type](it, d) : 0);
/** A new array in the order of `mode` (SORTS); equal ones by kind, size, value and name. */
export function sortItems(items, mode = 'kind') {
  const key = mode === 'value' ? (it) => -itemValue(it) : mode === 'rarity' ? (it) => -rarOf(def(it)) : mode === 'cell' ? (it) => -perCell(it) : mode === 'strong' ? (it) => TYPE_AT(def(it).type) * 1e4 - strength(it) : () => 0;
  return items.map((it) => { const d = def(it); return { it, d, k: key(it), r: kindRank(d), s: -d.w * d.h, v: -(d.value || 0), n: -(it.n || 1), c: -(wear(it)[0] || it.q || 0) }; })
    .sort((a, b) => a.k - b.k || a.r - b.r || a.s - b.s || a.v - b.v || (a.d.id < b.d.id ? -1 : a.d.id > b.d.id ? 1 : 0) || a.n - b.n || a.c - b.c).map((e) => e.it);
}
/** Pack a grid anew, its items in the order given; stacks are filled up. Returns what found no room: then the caller puts everything back. */
export function packAs(grid, items) {
  grid.items = [];
  return items.filter((it) => { delete it.r; return !autoPlace(grid, it); });
}
/** A picture of some items as a grid of its own, `w` cells wide: rows are filled in the order given, nothing is turned. */
export function layOut(items, w, minH = 1) {
  const g = { w, h: minH, items: [] }, rows = [];
  let from = 0;
  for (const it of items) {
    const [iw, ih] = itemSize(it), wide = Math.min(iw, w);
    for (let y = from; ; y++) {
      while (rows.length < y + ih) rows.push(0);
      if (y === from && rows[y] === 2 ** w - 1) { from++; continue; }
      let x = 0;
      const mask = 2 ** wide - 1;
      for (; x + wide <= w; x++) { let free = true; for (let j = 0; j < ih && free; j++) if (rows[y + j] & (mask << x)) free = false; if (free) break; }
      if (x + wide > w) continue;
      for (let j = 0; j < ih; j++) rows[y + j] |= mask << x;
      g.items.push({ it, x, y });
      g.h = Math.max(g.h, y + ih);
      break;
    }
  }
  return g;
}
/** The same kinds together: [{ id, d, its: [instances], n (units), value }] in the order of the first of each. Free-issue goods stand apart. */
export function groupKinds(items) {
  const by = new Map();
  for (const it of items) {
    const k = it.id + (it.issued ? '!' : '') + (it.g && it.g.items.length ? it.u : '');
    let g = by.get(k);
    if (!g) by.set(k, g = { id: it.id, d: def(it), its: [], n: 0, value: 0 });
    g.its.push(it); g.n += it.n || 1; g.value += itemValue(it);
  }
  return [...by.values()];
}
/** Groups in the order of `mode`: by the value of all of a kind together, or as sortItems. */
export function sortKinds(items, mode = 'kind') {
  const l = groupKinds(sortItems(items, mode));
  return mode === 'value' ? l.sort((a, b) => b.value - a.value) : l;
}

// ------------------------------------------------------------------ search
const HIRA = (s) => { let out = ''; for (let i = 0; i < s.length; i++) out += String.fromCharCode(s.charCodeAt(i) - 0x60); return out; };
/** Full and half width, capitals, katakana and hiragana count alike; spaces and marks between words do not count. */
export const fold = (s) => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]+/g, HIRA).replace(/[\s・「」『』()（）,、。_]+/g, '').replace(/[-‐−–—]/g, 'ー');
const hay = new Map(), SAID = Object.values(CALIBERS).filter((c) => c.say).map((c) => [fold(c.name), fold(c.say)]);   // 12ga is 12ゲージ, too
/** What a query is compared with: the names of a thing, and later (about) what kind of thing it is. */
function words(d) {
  let w = hay.get(d.id);
  if (!w) hay.set(d.id, w = { name: fold(d.name), short: fold(d.short), say: d.name + '|' + (d.short || ''), more: null, sayKind: '' });
  return w;
}
/** The rest is only written out for things whose name has not matched: the first letter of a search asks for all 7,940 of them at once. */
function about(w, d) {
  if (w.more !== null) return w;
  const kind = [TYPE_NAMES[d.type], CAT_NAMES[goodsOf(d)], WCLASS[d.wclass] && WCLASS[d.wclass].name, PART_SLOTS[d.slot] && PART_SLOTS[d.slot].name, traitOf(d) && traitOf(d).name, rarOf(d) >= 6 ? RARITY_NAMES[rarOf(d)] : ''].filter(Boolean);
  if (d.coast) kind.push('沿岸市');
  if (d.parcel) {
    const rounds = d.parcel.map((a) => def(a.id)).filter((a) => a.type === 'ammo');
    kind.push('開封', rounds.length === d.parcel.length ? '弾薬箱' : '封入品 セット');
    for (const a of rounds) kind.push(CALIBERS[a.caliber]?.name);
  }
  if (d.casket) kind.push('封じ箱');
  if (d.slip) kind.push({ card: '霧札', chart: '宝の地図', page: '灯台守の日誌', bounty: '懸賞状' }[d.slip]);
  if (d.mount) kind.push('取付金具', '照準器');
  if (d.cast) kind.push('発射装置');
  if (d.plate) kind.push('防護板');
  if (d.blade) kind.push('近接');
  if (d.points) kind.push(...d.points.map((id) => LOCK_BY_ID[id].zone));
  if (d.survey || d.points) kind.push(d.radius ? '測量器具' : '地図');
  if (d.cradle) kind.push('収納', TYPE_NAMES[d.cradle]);
  const more = fold(kind.concat(d.type === 'ammo' ? d.name : '', d.parcel ? '' : factLine(d), fitsText(d)).join(' '));
  w.more = more + SAID.filter(([n]) => more.includes(n)).map((c) => c[1]).join(' ');
  w.sayKind = kind.join('|');
  return w;
}
let ahead = 0;
/**
 * Write all of that out before the first letter comes, in bites of a few milliseconds: a search field calls this when it is opened.
 * A letter that comes sooner takes what is missing at once.
 */
export function readAhead(list, reads) {
  const mine = ++ahead;
  let i = 0;
  const bite = () => {
    for (const end = performance.now() + 8; mine === ahead && i < list.length;) {
      const d = list[i++], w = about(words(d), d);
      reads(w.say, ''); reads(w.sayKind, '');
      if (i % 16 === 0 && performance.now() > end) { setTimeout(bite, 4); return; }
    }
  };
  setTimeout(bite, 4);
}
/**
 * A search: function(definition) → rank, 0 = no match (4 the name begins with it, 3 it is in the name, 2 the name is read like
 * that, 1 the kind, caliber or effect). Several words have to match all. reads(text, query): the reading matcher of kana.js.
 */
export function finder(query, reads = null) {
  const parts = String(query ?? '').normalize('NFKC').split(/\s+/).map(fold).filter(Boolean);
  if (!parts.length) return () => 1;
  const kana = parts.map((q) => /^[ぁ-\u3096ー]+$/.test(q));
  return (d) => {
    const w = words(d);
    let rank = 4;
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      const r = w.name.startsWith(q) || w.short.startsWith(q) ? 4 : w.name.includes(q) || w.short.includes(q) ? 3 : kana[i] && reads && reads(w.say, q) ? 2
        : about(w, d).more.includes(q) || (kana[i] && reads && q.length > 1 && reads(w.sayKind, q)) ? 1 : 0;
      if (!r) return 0;
      rank = Math.min(rank, r);
    }
    return rank;
  };
}
/** Items a search finds, the best matches first and those in the order they came. */
export function search(items, query, reads = null) {
  const f = finder(query, reads), rank = new Map();
  // Four ranks. Preserve input order within each without sorting repeated items.
  const hits = [[], [], [], []];
  for (const it of items) {
    let r = rank.get(it.id);
    if (r === undefined) { r = f(def(it)); rank.set(it.id, r); }
    if (r) hits[4 - r].push(it);
  }
  return hits[0].concat(hits[1], hits[2], hits[3]);
}

// ------------------------------------------------------------------ selling many at once
/** Units to keep because somebody wants them: what jobs, collections and upgrades still need together, plus enough for the largest swap or recipe. A use without a number (how a blade or a sealed box works) keeps nothing. */
export function keepCount(p, id) {
  let sum = 0, most = 0;
  for (const u of usesOf(p, id)) if (STRONG[u.kind]) sum += u.n || 1; else most = Math.max(most, u.n || 0);
  return sum + most;
}
const toUse = (d) => !!d.casket || (d.slip && d.slip !== 'page');
/**
 * Split items into what a bulk sale takes and what stays: free-issue goods, filled bags, what is laid, dug for or opened (霧札, 宝の地図, 封じ箱), 幻 and 秘宝級 things, splinters of the lamp and goods of a newer version always stay, and of every
 * kind as many units as somebody wants (whole stacks, the best ones). Returns { sell: [items], keep: [items], cr, n (units), top (the dearest item sold) }.
 */
export function bulkSale(p, items) {
  const out = { sell: [], keep: [], cr: 0, n: 0, top: null }, left = new Map();
  let dear = -1;
  for (const it of sortItems(items, 'value')) {
    if (hasMarked(p, it) || hasIssued(it) || (it.g && it.g.items.length) || rarOf(def(it)) >= 6 || it.id === SHARD || def(it).missing || toUse(def(it))) { out.keep.push(it); continue; }
    if (!left.has(it.id)) left.set(it.id, keepCount(p, it.id));
    const want = left.get(it.id);
    if (want > 0) { left.set(it.id, want - (it.n || 1)); out.keep.push(it); continue; }
    const cr = sellPrice(it, p);
    out.sell.push(it); out.cr += cr; out.n += it.n || 1;
    if (cr > dear) { dear = cr; out.top = it; }
  }
  return out;
}

// ------------------------------------------------------------------ what is worth taking
/** How good a find is: CR per cell, more for rare things and for what somebody wants; 秘宝級 above 幻, then everything else. */
export function findScore(it, p = null) {
  const r = rarOf(def(it));
  return r >= 6 ? (r - 5) * 1e9 : perCell(it) * (1 + 0.12 * (r - 1)) * (p && isWanted(p, it.id) ? 1.4 : 1);
}
/** The best thing of a container or a corpse, or null when nothing in it is worth a word. */
export function bestFind(items, p = null) {
  let best = null, top = VALUE_PER_CELL * 0.5;
  for (const it of items) { const s = findScore(it, p); if (s > top) { top = s; best = it; } }
  return best;
}
const senses = (d) => ['hear', 'sight', 'nv', 'fog', 'flash', 'aim'].reduce((s, k) => s + (d[k] || 0), 0) + (d.heat || 0) * 3;   // heat counts in metres: one is worth about 3 %
/** What a piece does while it is worn, in steps a player notices. */
const gain = (d) => Object.entries(d.fx || {}).reduce((s, [k, v]) => s + v / (FX_STEP[k] || 10), 0);
const WORTH = {
  weapon: (it) => gunScore(it).n,
  armor: (it, d) => (d.tier || 0) * 10 + share(it) * 9 + (d.cov || []).length + gain(d) * 0.6, helmet: (it, d) => d.tier * 10 + share(it) * 9 + (d.face ? 2 : 0) + senses(d) * 0.05 + gain(d) * 0.6,
  aux: (it, d) => senses(d) + gain(d) * 6, backpack: (it, d) => (d.grid ? d.grid[0] * d.grid[1] : 0) + gain(d) * 0.6, rig: (it, d) => (d.grid ? d.grid[0] * d.grid[1] : 0) * 0.6 + (d.tier || 0) * 6 * share(it) + gain(d) * 0.4,
};
const share = (it) => { const [now, , max] = wear(it); return max ? now / max : 1; };
/** Is `it` better than the piece that is worn (1), worse (-1), about the same or nothing to compare (0)? */
export function better(it, worn) {
  const d = def(it), f = WORTH[d.type];
  if (!f || !worn || worn === it || def(worn).type !== d.type) return 0;
  const a = f(it, d), b = f(worn, def(worn));
  if (d.type === 'weapon' && letter(a) !== letter(b)) return a > b ? 1 : -1;      // the letters are on the same screen: they and the arrow say one thing
  return Math.abs(a - b) < Math.max(0.6, 0.05 * Math.max(a, b)) ? 0 : a > b ? 1 : -1;
}
