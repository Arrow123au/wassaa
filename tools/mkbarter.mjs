#!/usr/bin/env node
// FOGLINE — makes js/data/barter.js: what the traders give for goods instead of money. Run it again after changing the catalogue:
//   node tools/mkbarter.mjs            writes the file
//   node tools/mkbarter.mjs --check    only says whether the file is up to date
// Rules (tests/shop.test.mjs): the goods are worth 0.75–0.97 of the price the trader asks, every kind of goods is wanted by
// somebody, every single piece at least once, and nothing given or taken earns money (a trader pays half the value).
// A deal that still keeps these rules stays as it is, so a new item or a new price does not shuffle the others: only what no
// longer holds is made anew, and what is missing is added.   --fresh makes them all anew.
import { readFileSync, writeFileSync } from 'node:fs';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { TIDE } from '../js/data/tide.js';
import { TREK } from '../js/data/trek.js';
import { RARE_MARKUP, TRUST } from '../js/data/traders.js';
import { BARTER } from '../js/data/barter.js';
import { DAYBREAK } from '../js/data/dawn.js';

/** trader: [what he gives: type → how many rows], the kinds of goods he wants */
const PLAN = {
  yoichi: { out: { weapon: 34, part: 26, ammo: 22 }, cats: ['sport', 'coll', 'tool', 'hard', 'sea', 'house'] },
  nagi: { out: { med: 32, food: 10 }, cats: ['medsup', 'chem', 'house', 'office', 'souv'] },
  kanna: { out: { armor: 18, helmet: 14, aux: 10, rig: 10, backpack: 12 }, cats: ['cloth', 'jewel', 'art', 'toy', 'build', 'sport'] },
  toji: { out: { throw: 12, tool: 12, aux: 6, goods: 8 }, cats: ['ind', 'elec', 'hard', 'build', 'sea', 'tool', 'chem'] },
  yura: { out: { key: 40 }, cats: ['doc', 'art', 'jewel', 'coll', 'souv', 'toy', 'elec', 'office'] },
};
/** Goods トウジ finds for the 隠れ家. */
const GOODS = ['v_tools', 'v_board', 'v_battery', 'v_manifest', 'v_drive', 'j_fuel', 'v_ampoule', 'v_ring'];

// Generate a separate list for 潮の記憶. Expanding the catalogue must not shuffle the existing deals.
// The new antiques are traded by ユラ for goods from her usual suppliers.
const TIDE_OFFERS = {
  yoichi: { weapon: 35, part: 46, ammo: 17 },
  nagi: { med: 22, food: 15 },
  kanna: { armor: 13, helmet: 10, aux: 9, rig: 11, backpack: 11 },
  toji: { throw: 14, tool: 13, aux: 5 },
  yura: { valuable: 31 },
};
const tidePlan = Object.fromEntries(Object.entries(TIDE_OFFERS).map(([id, out]) => [id, { out, cats: PLAN[id].cats }]));

// 渡りの支度: a third list of its own. What it gives is new, what it takes may be any goods, and each new kind of goods is taken by somebody.
// A handbook (teach=) is taken but never given: it is found, not bought.
const TREK_OFFERS = {
  yoichi: { weapon: 20, part: 20, ammo: 4 },
  nagi: { med: 14, food: 8 },
  kanna: { armor: 9, helmet: 8, aux: 7, rig: 6, backpack: 6 },
  toji: { throw: 7, tool: 6 },
  yura: { valuable: 12 },
};
const trekPlan = Object.fromEntries(Object.entries(TREK_OFFERS).map(([id, out]) => [id, { out, cats: [...PLAN[id].cats, 'book'] }]));

// 霧が晴れる日: a fourth list, made like the third. ユラ deals in お守り.
const DAWN_OFFERS = {
  yoichi: { weapon: 16, part: 24, ammo: 5 },
  nagi: { med: 10, food: 12 },
  kanna: { armor: 9, helmet: 9, aux: 8, rig: 8, backpack: 8 },
  toji: { throw: 7, tool: 7 },
  yura: { charm: 26, valuable: 8 },
};
const dawnPlan = Object.fromEntries(Object.entries(DAWN_OFFERS).map(([id, out]) => [id, { out, cats: PLAN[id].cats }]));

const pack = (d) => (d.type === 'ammo' ? Math.max(5, Math.round(d.stack / (d.rarity > 2 ? 3 : 1.5) / 5) * 5) : 1);
const trustOf = (d) => Math.max(1, d.rarity - 1);
const price = (d, n, lv) => d.value * n * TRUST[lv - 1].mul * RARE_MARKUP[d.rarity - 1];
const most = (d) => (d.value < 400 ? 6 : d.value < 1500 ? 4 : d.value < 4500 ? 3 : d.value < 12000 ? 2 : 1);

const order = Object.keys(PLAN);
const WORTH = [0.75, 0.97];
/** A legendary thing lies in a district once in many raids (js/raid/fieldstock.js): a deal asks for one of them at most, and only for something legendary. */
const tops = (give) => give.reduce((n, [id, k]) => n + (ITEMS[id].rarity === 5 ? k : 0), 0);
/** Does a deal of the last run still keep the rules? */
function holds(r) {
  const d = ITEMS[r.get[0]];
  if (!d || d.issue || d.story || d.teach || d.rarity > 5 || r.lv !== trustOf(d) || r.get[1] !== pack(d) || r.max !== (d.rarity > 3 ? 1 : 2)) return false;
  let sum = 0;
  for (const [id, n] of r.give) { if (!ITEMS[id] || ITEMS[id].rarity > 5) return false; sum += ITEMS[id].value * n; }
  if (tops(r.give) > (d.rarity === 5 ? 1 : 0)) return false;
  const part = sum / price(d, r.get[1], r.lv);
  return part >= WORTH[0] && part <= WORTH[1];
}
const old = process.argv.includes('--fresh') ? [] : BARTER.filter(holds);
const taken = new Set(old.map((r) => r.id));      // the name of a deal that stays is never given twice

function generate(plan, stock, seed, kept, takes = stock, before = [], spare = []) {
  const R = makeRng(seed);
  const all = stock.filter((d) => !d.issue && !d.story && !d.casket && d.rarity < 6);      // a 封じ箱 is found, never dealt with
  const goods = takes.filter((d) => !d.issue && !d.story && !d.casket && d.rarity < 6 && (d.type === 'valuable' || d.type === 'junk') && d.cat), own = new Set(stock);
  const older = spare.filter((d) => !d.issue && !d.story && !d.casket && !d.map && d.rarity < 6);
  const used = new Map(goods.map((d) => [d.id, 0]));

  /** Two to four goods worth `want` together: many tries, those that nobody asks for yet count more. */
  function basket(cats, want, not, must = null, top = false) {
    let best = null, score = Infinity;
    const pool = goods.filter((d) => cats.includes(d.cat) && (top || d.rarity < 5) && d.id !== not && d.value < want * 0.93 && d.value * most(d) > want * 0.06);
    if (pool.length < 2) return null;
    for (let t = 0; t < 900; t++) {
      const k = want < 2500 ? 2 : R.int(2, 4), pick = new Map();
      let left = want;
      if (must) { pick.set(must.id, 1); left -= must.value; }
      for (let i = must ? 1 : 0; i < k && left > 0; i++) {
        const last = i === k - 1, had = tops([...pick]) > 0, fit = pool.filter((d) => !pick.has(d.id) && (d.rarity < 5 || !had) && d.value <= left * 1.06 && (!last || d.value * most(d) > left * 0.8));
        if (!fit.length) break;
        const d = R.weighted(fit.map((g) => [g, (used.get(g.id) ? 1 : 9) * (g.cat === cats[0] ? 1.4 : 1)]));
        const n = Math.max(1, Math.min(most(d), last ? Math.round(left / d.value) : R.int(1, Math.max(1, Math.min(most(d), Math.floor(left / d.value))))));
        pick.set(d.id, n); left -= n * d.value;
      }
      if (pick.size < 2) continue;
      let s = Math.abs(left) / want;
      if (s > 0.07) continue;
      for (const id of pick.keys()) s += used.get(id) ? 0.05 * used.get(id) : 0;
      if (s < score) { score = s; best = [...pick]; }
    }
    return best;
  }

  const rows = [], ids = new Map(), left = new Map();
  for (const r of before) ids.set(r.get[0], Math.max(ids.get(r.get[0]) || 0, Number(r.id.slice(r.get[0].length + 1)) || 1));
  for (const r of kept) {
    const [id] = r.get, k = Number(r.id.slice(id.length + 1)) || 1, sort = r.by + '/' + ITEMS[id].type;
    rows.push(r); ids.set(id, Math.max(ids.get(id) || 0, k)); if (own.has(ITEMS[id])) left.set(sort, (left.get(sort) || 0) + 1);
    for (const [g] of r.give) if (used.has(g)) used.set(g, used.get(g) + 1);
  }
  function add(by, d, cats = plan[by].cats, must = null) {
    const lv = trustOf(d), n = pack(d), want = price(d, n, lv) * R.range(0.8, 0.92);
    if (must?.rarity === 5 && d.rarity < 5) return false;
    const give = basket(cats, want, d.id, must, d.rarity === 5);
    if (!give) return false;
    let k = (ids.get(d.id) || 0) + 1;
    while (taken.has(d.id + (k > 1 ? '_' + k : ''))) k++;
    ids.set(d.id, k); taken.add(d.id + (k > 1 ? '_' + k : ''));
    for (const [id] of give) used.set(id, used.get(id) + 1);
    rows.push({ id: d.id + (k > 1 ? '_' + k : ''), by, lv, max: d.rarity > 3 ? 1 : 2, get: [d.id, n], give });
    return true;
  }
  function plentiful(d) {
    if (d.type === 'valuable') return !d.map && !d.teach && plan.yura.cats.includes(d.cat) && d.rarity >= 2;
    if (['med', 'throw', 'tool'].includes(d.type)) return d.value >= 900;
    return d.type === 'ammo' ? d.pen >= 22 : d.rarity >= 2;
  }
  for (const by in plan) {
    for (const [type, n] of Object.entries(plan[by].out)) {
      const list = type === 'goods' ? GOODS.map((id) => ITEMS[id]) : R.shuffle(all.filter((d) => d.type === type && plentiful(d)));
      list.sort((a, b) => (a.rarity === 5) - (b.rarity === 5));        // the best things are few
      let k = 0, top = 0;
      if (type === 'goods') k = kept.filter((r) => r.by === by && GOODS.includes(r.get[0])).length; else k = left.get(by + '/' + type) || 0;
      for (const d of list) { if (k >= n) break; if (ids.has(d.id)) continue; if (d.rarity === 5 && ++top > Math.ceil(n / 5)) break; if (add(by, d)) k++; }
      if (type !== 'goods' && !kept.length) for (const d of list.filter((x) => x.rarity === 5 && !ids.has(x.id)).slice(0, Math.ceil(n / 7))) add(by, d);
    }
  }
  // what nobody asks for yet
  for (let round = 0; round < 6; round++) {
    for (const g of goods.filter((d) => own.has(d) && !used.get(d.id)).sort((a, b) => b.value - a.value)) {
      if (used.get(g.id)) continue;
      const by = Object.keys(plan).find((t) => plan[t].cats.includes(g.cat) && R() < 0.6) || Object.keys(plan).find((t) => plan[t].cats.includes(g.cat));
      // an earlier chapter: one trader, eight tries, as before. The newest: every trader who takes this kind, every new thing he could give, then every older one, the piece itself always in the basket.
      const wide = takes !== stock, takers = wide ? R.shuffle(Object.keys(plan).filter((t) => plan[t].cats.includes(g.cat))) : [by];
      const lo = g.value * 1.05, hi = Math.max(g.value * 7, 2600);
      found: for (const from of wide ? [all, older] : [all]) for (const t of takers) {
        const types = Object.keys(plan[t].out).filter((x) => x !== 'goods');
        const list = R.shuffle(from.filter((d) => d !== g && (g.rarity < 5 || d.rarity === 5) && types.includes(d.type) && plentiful(d) && (ids.get(d.id) || 0) < (wide || g.value > 10000 ? 2 : 1) && price(d, pack(d), trustOf(d)) * 0.86 > lo && price(d, pack(d), trustOf(d)) * 0.86 < hi));
        for (const d of wide ? list : list.slice(0, 8)) if (add(t, d, [g.cat, ...plan[t].cats], wide || g.rarity === 5 ? g : null)) break found;
      }
    }
  }
  rows.sort((a, b) => order.indexOf(a.by) - order.indexOf(b.by) || a.lv - b.lv || ITEMS[a.get[0]].value * a.get[1] - ITEMS[b.get[0]].value * b.get[1]);
  return { rows, none: goods.filter((d) => own.has(d) && !used.get(d.id)) };
}

const ids = (l) => new Set(l.map((d) => d.id)), tideIds = ids(TIDE), trekIds = ids(TREK), dawnIds = ids(DAYBREAK);
const touches = (set) => (r) => set.has(r.get[0]) || r.give.some(([g]) => set.has(g));
const dawnRow = touches(dawnIds), trek = touches(trekIds), trekRow = (r) => !dawnRow(r) && trek(r), early = (r) => !dawnRow(r) && !trek(r);
const first = Object.values(ITEMS).filter((d) => !tideIds.has(d.id) && !trekIds.has(d.id) && !dawnIds.has(d.id)), known = [...first, ...TIDE, ...TREK];
const earlier = generate(PLAN, first, 20261222, old.filter((r) => !tideIds.has(r.get[0]) && early(r)));
const later = generate(tidePlan, TIDE, 20261223, old.filter((r) => tideIds.has(r.get[0]) && early(r)));
const newest = generate(trekPlan, TREK, 20261224, old.filter(trekRow), known, [...earlier.rows, ...later.rows], first);
const last = generate(dawnPlan, DAYBREAK, 20270101, old.filter(dawnRow), [...known, ...DAYBREAK], [...earlier.rows, ...later.rows, ...newest.rows], known);
const rows = [...earlier.rows, ...later.rows, ...newest.rows, ...last.rows];
const none = [...earlier.none, ...later.none, ...newest.none, ...last.none];
const text = `// FOGLINE — barter rows. Made by tools/mkbarter.mjs from the catalogue; do not edit by hand.
// { id, by: trader, lv: trust, max: times per round, get: [item, n], give: [[item, n], …] }
const row = ([id, by, lv, max, get, give]) => ({ id, by, lv, max, get, give });
export const BARTER = [
${rows.map((r) => '  ' + JSON.stringify([r.id, r.by, r.lv, r.max, r.get, r.give]).replaceAll('"', "'") + ',').join('\n')}
].map(row);
`;
const file = new URL('../js/data/barter.js', import.meta.url);
if (process.argv.includes('--check')) {
  const same = readFileSync(file, 'utf8') === text;
  console.log(same ? 'barter.js is up to date' : 'barter.js differs: run node tools/mkbarter.mjs');
  process.exit(same ? 0 : 1);
}
writeFileSync(file, text);
console.log(rows.length + ' rows (' + old.length + ' of ' + BARTER.length + ' kept); ' + order.map((t) => t + ' ' + rows.filter((r) => r.by === t).length).join(', ') + '; goods nobody asks for: ' + none.length + (none.length ? ' (' + none.slice(0, 20).map((d) => d.id).join(' ') + ')' : ''));
