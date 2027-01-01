// What is left in the boxes of every district. A roll in loot.js is a
// candidate, not a guaranteed valuable in every single box.
import { TILE } from '../config.js';
import { dist2, makeRng, rowOf } from '../core/util.js';
import { RECIPES } from '../data/hideout.js';
import { ITEMS } from '../data/items.js';
import { ammoFor, GUN_TAGS, slipIn, TAG_TABLES } from '../data/loot.js';
import { LEGEND, topChance } from '../data/finds.js';
import { pickTag, rollRare } from '../data/pools.js';
import { BROKER } from '../data/traders.js';
import { def, itemValue, magOf, newItem } from '../game/itemutil.js';
import { autoPlace } from '../game/inventory.js';

// keep: chances for a costly candidate (ordinary, guarded, red, lock base).
// fill: how often to replace a discarded item, step: share of mid-priced local replacements.
// cargo: attempts for a box inland, attempts behind a lock, base chance per open attempt.
// deep: least chance for a costly candidate (never a legendary one) 38 tiles and more from the landing; it grows from nothing at 22 tiles.
// fine: precious goods (rarity 4) to expect in a box as far inland: without a lock, behind one, and in a locked gun case or medicine
// cabinet, there in goods of its own kind (OWN).
// local: the trades of the shore, also: their neighbours. The goods laid out inland come from both (see `heap`).
// The harder the shore, the more a way inland has to pay: nothing found there goes into the pouch (js/game/pouch.js), and the
// outfit at stake costs two to three times as much.
// A separate stream on each coast keeps changes to goods out of the simulation.
const COAST = {
  port: { id: 1, fill: 0.5, step: 0.18, cargo: [2, 2, 0.05], local: ['house', 'house', 'coll', 'souv'], also: ['toy', 'cloth', 'sport'], keep: [0.003, 0.018, 0.08, 0.13], deep: 0.05, fine: [0.03, 0.2, 0.08] },
  refinery: { id: 2, fill: 0.52, step: 0.22, cargo: [2, 2, 0.09], local: ['chem', 'medsup', 'ind'], also: ['hard', 'build'], keep: [0.005, 0.026, 0.10, 0.15], deep: 0.1, fine: [0.08, 0.45, 0.22] },
  shipyard: { id: 3, fill: 0.48, step: 0.18, cargo: [2, 3, 0.08], local: ['sea', 'art', 'jewel'], also: ['coll', 'hard'], keep: [0.007, 0.036, 0.13, 0.24], deep: 0.16, fine: [0.13, 0.6, 0.3] },
  atoll: { id: 5, fill: 1, step: 0.75, cargo: [4, 4, 0.6], local: ['ind', 'elec', 'sea'], also: ['chem', 'medsup'], keep: [0.014, 0.07, 0.5, 0.65], deep: 0.6, fine: [1.0, 1.8, 0.8] },
  cape: { id: 4, fill: 0.7, step: 0.45, cargo: [3, 4, 0.18], local: ['elec', 'tool', 'office'], also: ['doc', 'medsup'], keep: [0.009, 0.048, 0.24, 0.38], deep: 0.22, fine: [0.24, 0.9, 0.45] },
};
const OWN = { med: ['med', 'medsup'], weapon: ['part'] };
const salt = (map, seed) => seed ^ Math.imul(COAST[map.id].id, 0x69f5d3ad);
const near = (raid, site) => dist2(site.x, site.y, ...raid.start) < (22 * TILE) ** 2;

// One draw for each box: 6, 5 or nothing (js/data/finds.js says how often). The
// tile, not a search or a page's own character, determines the roll.
export function prizes(map, boxes, seed) {
  const won = new Map();
  if (!COAST[map.id]) return won;
  for (const c of boxes) {
    const p = topChance(map.id, c.tier, !!c.lock), u = rowOf(salt(map, seed) ^ 0x685c1bfd, c.tx + c.ty * map.w)();
    if (u < p * (1 + LEGEND)) won.set(c, u < p ? 6 : 5);
  }
  return won;
}

/** What the draw of a box has won, of the kind that lies in such a box and fits into it. */
export function prize(rank, { kind, grid, lock }, map, rng) {
  if (rank === 6) {
    const o = { map, locked: !!lock, fit: [grid.w, grid.h] }, id = rollRare(rng, kind, o) || rollRare(rng, null, o);
    return newItem(id);
  }
  const table = kind === 'weapon' ? GUN_TAGS : TAG_TABLES[kind];
  const tags = rng.shuffle(table.map(([spec]) => spec.split(':')[0]));
  for (const tag of tags) {
    const id = pickTag(rng, tag + ':5-5', { tier: 3, map, fit: [grid.w, grid.h] });
    if (id) return newItem(id, def(id).type === 'ammo' ? { n: Math.ceil(def(id).stack / 2) } : {});
  }
  return newItem('v_goldbar');
}

// The demand list lasts three raids. If a named good was rolled, spare one
// example away from the landing, favouring a locked box. Never depend on a
// particular player's active jobs or trader offers in a shared world.
const contracts = new Set(BROKER.hotPool.map(o => o.id));
function samples(raid) {
  const reserved = new Map();
  for (const c of raid.containers) {
    if (near(raid, c)) continue;
    for (const { it } of c.grid.items) {
      if (!contracts.has(it.id) || def(it).rarity >= 5) continue;
      if (!reserved.has(it.id) || c.lock) reserved.set(it.id, it);
    }
  }
  return reserved;
}

// The log books of the cape belong on its shelves (tests/econ.test.mjs): they stay there and are never laid out elsewhere.
const SHELF = 'v_logbook';
// Working materials should remain worth searching for beyond the entry.
const materials = new Set(RECIPES.flatMap(r => r.in.map(([id]) => id)));
function keep(it, odds, rng, inland = false) {
  const d = def(it);
  if (d.story) return true;
  if (legendary(it) || d.rarity === 6) return false;      // those come from the draw of the box alone (prizes)
  const worth = itemValue(it);
  if (!odds) return d.rarity <= 2 && worth <= 1400;
  if (it.id === SHELF) return true;
  if (d.rarity <= 3 && materials.has(it.id)) return d.rarity < 3 || rng.chance(Math.max(0.62, odds));
  if (d.rarity >= 4 || worth >= 8000) return rng.chance(odds);
  if (d.rarity === 3 || worth >= 2400) {
    const chance = Math.sqrt(odds);
    return rng.chance(inland ? Math.min(1, 0.43 + 1.6 * chance) : chance);
  }
  return true;
}

// Everyday replacements favour the same kind of supply or part. A small
// stack of common rounds uses the original caliber and fits a single cell.
const BASICS = {
  crate: ['j_bolts', 'j_wires', 'v_canned', 'bandage'], tool: ['j_bolts', 'j_tape', 'j_valve'],
  med: ['bandage', 'hemostat'], file: ['j_tape', 'v_lighter'], safe: ['v_lighter', 'j_tape'],
  locker: ['bandage', 'j_tape', 'v_canned'], body: ['bandage', 'v_canned', 'v_lighter'],
  weapon: ['j_bolts', 'j_tape'], ground: ['j_bolts', 'bandage', 'j_wires', 'v_canned'],
};
// Even the small finds should tell people where they landed.
const cells = d => d.w * d.h, legendary = it => def(it).rarity === 5 || (it.p && Object.values(it.p).some(id => def(id).rarity >= 5));
const regional = new Map(), goodsOf = {};
for (const d of Object.values(ITEMS)) {
  if (!d.cat || d.casket || d.map || d.story || d.issue || cells(d) !== 1 || d.rarity > 2 || d.value > 1400) continue;
  if (!regional.has(d.cat)) regional.set(d.cat, []);
  regional.get(d.cat).push(d.id);
}
// What a way inland can bring: mid-priced goods (rarity 2-3) and the precious ones (rarity 4), small enough for a pocket or two.
for (const [id, { local, also }] of Object.entries(COAST)) {
  const own = Object.values(ITEMS).filter(d => (local.includes(d.cat) || also.includes(d.cat)) && !d.casket && !d.map && !d.story && !d.issue && !d.coast && d.id !== SHELF
    && cells(d) <= 2 && (d.type === 'valuable' || d.type === 'junk'));
  const each = d => d.value / cells(d);
  goodsOf[id] = { mid: own.filter(d => d.rarity <= 3 && each(d) >= 2600 && each(d) <= 7400).map(d => d.id), fine: own.filter(d => d.rarity === 4).map(d => d.id) };
}
const ownOf = Object.fromEntries(Object.entries(OWN).map(([kind, cats]) => [kind, Object.values(ITEMS).filter(d => d.rarity === 4
  && cats.some(c => c === d.cat || c === d.type) && !d.map && !d.story && !d.issue && !d.coast && !d.casket && cells(d) <= 2).map(d => d.id)]));
// One heap of goods for a whole raid: nothing comes again before everything else has been laid out, so neighbouring boxes differ.
// ok(d): whether this good will do; it leaves the heap only then.
function heap(ids, rng) {
  let left = [];
  return ok => {
    for (let again = false; ; again = true) {
      for (let i = left.length - 1; i >= 0; i--) if (ok(ITEMS[left[i]])) return left.splice(i, 1)[0];
      if (again) return null;
      left = rng.shuffle([...ids]);
    }
  };
}
function rounds(caliber, n) {
  const id = ammoFor(caliber);
  return newItem(id, { n: Math.min(n, Math.floor(1400 / def(id).value)) });
}
// Behind a lock well inland a legendary roll leaves something precious of its own kind, so that the lock stays worth the tool.
function precious(it, { grid }, map, rng) {
  const d = def(it), tag = d.type === 'weapon' ? d.wclass : d.cat || (d.type === 'tool' ? 'kit' : d.type);
  const id = pickTag(rng, '@' + tag + ':4-4', { map, fit: [grid.w, grid.h] });
  if (!id) return null;
  if (def(id).type === 'weapon') return newItem(id, { d: rng.int(50, 85), m: 90 });
  const got = newItem(id, def(id).type === 'ammo' ? { n: Math.ceil(def(id).stack / 2) } : {});
  if (got.d) { got.m = Math.ceil(got.d * 0.9); got.d = Math.ceil(got.d * rng.range(0.5, 0.85)); }
  return got;
}
// Everyday goods are what somebody with an empty purse lives on: of two that would do, the dearer one.
const better = (rng, ids) => { const a = rng.pick(ids), b = rng.pick(ids); return def(a).value >= def(b).value ? a : b; };
function plain(it, kind, rng, coast, step = 0, next = null) {
  const d = def(it);
  if (d.type === 'ammo') return rounds(d.caliber, it.n);
  if (coast && !['weapon', 'med', 'body'].includes(kind) && rng.chance(step ? 0.76 : 0.64)) {
    const cat = rng.pick(coast.local), local = step && rng.chance(step) && next(cells(d));
    return newItem(local || better(rng, regional.get(cat)));
  }
  const tag = d.cat || (d.type === 'tool' ? 'kit' : d.type);
  const id = pickTag(rng, '@' + tag + ':1-2', { fit: [1, 1] });
  return newItem(id && def(id).value <= 1400 ? id : rng.pick(BASICS[kind]));
}

const ordinary = new Map();
for (const d of Object.values(ITEMS)) {
  if (d.type !== 'weapon' || d.rarity > 3 || d.value > 15000 || d.map || d.story || d.issue || d.w > 5) continue;
  if (d.slot === 'secondary' && d.value > 3500) continue;
  if (!ordinary.has(d.caliber)) ordinary.set(d.caliber, []);
  ordinary.get(d.caliber).push(d.id);
}

// A weapon case still has a working gun and a matching stack, even if we
// passed over a high-end weapon or a gun fitted with a legendary part.
function arm(grid, goods) {
  const guns = goods.filter(it => def(it).type === 'weapon');
  if (!guns.length) guns.push(newItem('smg_wasp', { d: 55, m: 75 }));
  for (const gun of guns) {
    if (!autoPlace(grid, gun)) continue;
    const cal = def(gun).caliber;
    const fits = it => def(it).type === 'ammo' && def(it).caliber === cal;
    if (grid.items.some(e => fits(e.it))) continue;
    const j = goods.findIndex(fits);
    autoPlace(grid, j < 0 ? rounds(cal, magOf(gun)) : goods.splice(j, 1)[0]);
  }
}

// How much of what was rolled for a box stays in it, and how good its replacements are.
function yields(raid, c, coast) {
  const { tier, lock } = c, { keep: rates } = coast;
  const regular = lock ? rates[3] * [0.35, 0.75, 1.5][tier - 1] : rates[tier - 1];
  const away = Math.sqrt(dist2(c.x, c.y, ...raid.start)) / TILE, inland = !!lock || tier === 3 || away >= 38;
  const far = Math.max(0, Math.min(1, (away - 22) / 16)), deep = coast.deep * far * (lock ? 1.6 : [1, 1.2, 1.5][tier - 1]);
  return { inland, far, odds: tier < 3 && near(raid, c) ? (lock ? 0.025 : 0) : Math.min(1, Math.max(regular, deep)),
    step: !inland ? 0 : lock ? 1 : Math.min(1, coast.step + 0.36 * (tier - 1)) };
}

function stockBox(raid, c, rank, reserved, seed, heaps) {
  const { kind, grid, tier, lock } = c;
  const rng = rowOf(seed, c.tx + c.ty * raid.map.w);
  const coast = COAST[raid.map.id], { odds, inland, far, step } = yields(raid, c, coast);
  // Outlying districts have no locks. Replace more of the lost rolls with supplies there.
  // Inland, mid-priced local goods give surviving a raid a purpose even on a losing draw.
  const { core } = raid.map.def;
  const outer = core && (c.tx >= core[2] || c.ty >= core[3]);
  const refill = !inland ? 0.6 : lock ? 1 : Math.min(1, coast.fill + (outer ? (raid.map.def.goods ? 0.25 : 0.10) : 0));
  const goods = rank ? [prize(rank, c, raid.map.id, rng)] : [], armed = rank && def(goods[0]).type === 'weapon';
  for (const { it } of grid.items) {
    if (kind === 'weapon' && def(it).type === 'weapon' && armed) continue;
    const next = lock && legendary(it) && rng.chance(far) && precious(it, c, raid.map.id, rng);
    if (next) goods.push(next);
    else if (reserved.get(it.id) === it || keep(it, odds, rng, inland)) goods.push(it);
    else if (kind === 'weapon' && def(it).type === 'weapon') {
      const guns = ordinary.get(def(it).caliber);
      if (guns) goods.push(newItem(rng.pick(guns), { d: rng.int(38, 65), m: 75 }));
    } else if (rng.chance(refill)) goods.push(plain(it, kind, rng, coast, step, room => heaps.mid(g => cells(g) <= room && !goods.some(x => x.id === g.id))));
  }
  grid.items = [];
  // A 幻 comes before all else: it may be large, and nothing else may take its room.
  goods.sort((a, b) => (def(b).rarity === 6) - (def(a).rarity === 6));
  if (goods.length && def(goods[0]).rarity === 6 && def(goods[0]).type !== 'weapon') autoPlace(grid, goods.shift());
  if (kind === 'weapon') arm(grid, goods);
  // Behind a lock what is precious goes in first; the everyday part of the roll takes the room that is left.
  const rest = goods.filter(it => kind !== 'weapon' || def(it).type !== 'weapon'), pocket = !['weapon', 'med', 'body'].includes(kind);
  const first = it => !lock || def(it).rarity >= 4 || it.id === SHELF || reserved.get(it.id) === it;
  const full = () => grid.items.reduce((n, e) => n - cells(def(e.it)), grid.w * grid.h) <= 0;
  const lay = take => !full() && take(d => !grid.items.some(e => e.it.id === d.id) && autoPlace(grid, newItem(d.id)));
  for (const it of rest) if (first(it)) autoPlace(grid, it);
  const own = pocket ? heaps.fine : lock && heaps[kind];
  if (inland && own) for (let n = coast.fine[!lock ? 0 : pocket ? 1 : 2] * far; n > 0; n--) if (rng.chance(Math.min(1, n))) lay(own);
  for (const it of rest) if (!first(it)) autoPlace(grid, it);
  // Keep the local finds affordable and leave every existing item in place.
  // A full bag from inland can pay for a later trip without a rare drop.
  if (inland && pocket) {
    const [open, locked, base] = coast.cargo;
    for (let i = 0; i < (lock ? locked : open); i++) {
      if ((lock || rng.chance(base + tier * 0.11)) && !lay(heaps.mid)) break;
    }
  }
  // Charms, cards, charts: beside the rest, never instead of it, from a row of their own.
  const extra = slipIn(kind, tier, rowOf(seed ^ 0x2b9d5f31, c.tx + c.ty * raid.map.w), { map: raid.map.id, locked: !!lock, near: near(raid, c), fit: [grid.w, grid.h + 1] });
  if (extra && !autoPlace(grid, extra)) { grid.h += Math.min(def(extra).w, def(extra).h); autoPlace(grid, extra); }
  if (!grid.items.length) autoPlace(grid, newItem(rng.pick(BASICS[kind])));
  rng.shuffle(grid.items);
  c.orig = new Set(grid.items.map(e => e.it.u));
  c.total = grid.items.length;
  c.searched = false;
}

// Loose and extra finds never give a second chance at the district prize.
export function looseFind(raid, site, it, rng) {
  const coast = COAST[raid.map.id];
  if (!coast) return it;
  const tier = site.tier || raid.map.tierAt(Math.floor(site.x / TILE), Math.floor(site.y / TILE));
  if (site.kind) {                              // a hidden find in a box: what this very box would have kept, or put in its place
    const { odds, inland, step } = yields(raid, { ...site, tier }, coast), { mid } = goodsOf[raid.map.id];
    return keep(it, odds, rng, inland) ? it : plain(it, site.kind, rng, coast, step, room => rng.pick(mid.filter(id => cells(ITEMS[id]) <= room)));
  }
  return keep(it, tier < 3 && near(raid, site) ? 0 : coast.keep[tier - 1], rng) ? it : plain(it, 'ground', rng);
}

// Run once after the shared entry is known, before rumours, special deliveries
// or cards are placed. Do not touch simulation RNG.
export function stockDistrict(raid) {
  if (!COAST[raid.map.id]) return;
  const won = prizes(raid.map, raid.containers, raid.seed), reserved = samples(raid);
  const seed = salt(raid.map, raid.seed), rng = makeRng(seed ^ 0x344efc83);
  const turn = makeRng(seed ^ 0x51a7c3d9), heaps = {};
  for (const [k, ids] of Object.entries({ ...goodsOf[raid.map.id], ...ownOf })) heaps[k] = heap(ids, turn);
  for (const c of raid.containers) stockBox(raid, c, won.get(c), reserved, seed, heaps);
  for (const pile of raid.ground) {
    for (const e of pile.grid.items) e.it = looseFind(raid, pile, e.it, rng);
    pile.it = pile.grid.items[0].it;
  }
}
