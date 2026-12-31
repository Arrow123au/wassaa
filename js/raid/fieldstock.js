// What is left in the four public districts. A regional roll in loot.js is a
// candidate, not a guaranteed valuable in every single box.
import { TILE } from '../config.js';
import { dist2, makeRng, rowOf } from '../core/util.js';
import { RECIPES } from '../data/hideout.js';
import { ITEMS } from '../data/items.js';
import { ammoFor, GUN_TAGS, TAG_TABLES } from '../data/loot.js';
import { pickTag } from '../data/pools.js';
import { BROKER } from '../data/traders.js';
import { def, itemValue, magOf, newItem } from '../game/itemutil.js';
import { autoPlace } from '../game/inventory.js';

export const LEGEND_CHANCE = 1 / 40;
// keep: chances for a costly candidate (ordinary, guarded, red, lock base).
// fill: how often to replace a discarded item, step: share of mid-priced local replacements.
// cargo: attempts for a box inland, attempts behind a lock, base chance per open attempt.
// deep: least chance for a costly candidate (never a legendary one) 38 tiles and more from the landing; it grows from nothing at 22 tiles.
// fine: chance of one precious good of the shore (rarity 4) in a box as far inland, twice that behind a lock.
// The harder the shore, the more a way inland has to pay: nothing found there goes into the pouch (js/game/pouch.js), and the
// outfit at stake costs two to three times as much.
// A separate stream on each coast keeps changes to goods out of the simulation.
const COAST = {
  port:     { id: 1, fill: 0.43, step: 0.22, cargo: [2, 2, 0.42], local: ['house', 'house', 'coll', 'souv'], keep: [0.003, 0.018, 0.12, 0.15], deep: 0.10, fine: 0.08 },
  refinery: { id: 2, fill: 0.50, step: 0.32, cargo: [2, 2, 0.52], local: ['chem', 'medsup', 'ind'], keep: [0.005, 0.026, 0.17, 0.18], deep: 0.50, fine: 0.25 },
  shipyard: { id: 3, fill: 0.73, step: 0.57, cargo: [3, 3, 0.42], local: ['sea', 'art', 'jewel'], keep: [0.007, 0.036, 0.23, 0.32], deep: 0.85, fine: 0.55 },
  cape:     { id: 4, fill: 0.90, step: 0.75, cargo: [4, 4, 0.42], local: ['elec', 'tool', 'office'], keep: [0.009, 0.048, 0.30, 0.59], deep: 1.00, fine: 0.70 },
};
const salt = (map, seed) => seed ^ Math.imul(COAST[map.id].id, 0x69f5d3ad);
const near = (raid, site) => dist2(site.x, site.y, ...raid.start) < (22 * TILE) ** 2;

// One draw per named red zone, regardless of how many boxes it contains.
// The tile, not a search or a page's own character, determines the roll.
export function prizes(map, boxes, seed) {
  const winners = new Set(), red = new Map();
  if (!COAST[map.id]) return winners;
  for (const c of boxes) {
    const z = map.zoneAt(c.tx, c.ty);
    if (z?.tier !== 3) continue;
    if (!red.has(z)) red.set(z, []);
    red.get(z).push(c);
  }
  for (const [z, sites] of red) {
    const rng = rowOf(salt(map, seed) ^ 0x685c1bfd, z.rect[0] + z.rect[1] * map.w);
    if (rng.chance(LEGEND_CHANCE)) winners.add(rng.pick(sites));
  }
  return winners;
}

function prize(kind, grid, map, rng) {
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

// Working materials should remain worth searching for beyond the entry.
const materials = new Set(RECIPES.flatMap(r => r.in.map(([id]) => id)));
function keep(it, odds, rng, inland = false) {
  const d = def(it);
  if (d.story) return true;
  if (d.rarity === 5) return false;
  if (it.p && Object.values(it.p).some(id => def(id).rarity >= 5)) return false;
  if (d.rarity === 6) return rng.chance(odds);      // RARE_CHANCE (loot.js) has made it rare already: what is left lies behind locks and in the red
  const worth = itemValue(it);
  if (!odds) return d.rarity <= 2 && worth <= 1400;
  if (it.id === 'v_logbook') return true;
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
const regional = new Map(), mid = new Map(), fine = new Map();
for (const d of Object.values(ITEMS)) {
  if (!d.cat || d.map || d.story || d.issue) continue;
  if (d.rarity === 4 && d.w * d.h <= 2 && (d.type === 'valuable' || d.type === 'junk')) fine.set(d.cat, [...(fine.get(d.cat) || []), d.id]);
  if (d.w * d.h !== 1) continue;
  const list = d.rarity <= 2 && d.value <= 1400 ? regional : d.rarity <= 3 && d.value >= 2800 && d.value <= 7400 ? mid : null;
  if (!list) continue;
  if (!list.has(d.cat)) list.set(d.cat, []);
  list.get(d.cat).push(d.id);
}
function rounds(caliber, n) {
  const id = ammoFor(caliber);
  return newItem(id, { n: Math.min(n, Math.floor(1400 / def(id).value)) });
}
function plain(it, kind, rng, coast, step = 0) {
  const d = def(it);
  if (d.type === 'ammo') return rounds(d.caliber, it.n);
  if (coast && !['weapon', 'med', 'body'].includes(kind) && rng.chance(step ? 0.76 : 0.64)) {
    const cat = rng.pick(coast.local);
    const local = step && rng.chance(step) && mid.get(cat);
    return newItem(rng.pick(local || regional.get(cat)));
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

function stockBox(raid, c, winner, reserved, seed) {
  const { kind, grid, tier, lock } = c;
  const rng = rowOf(seed, c.tx + c.ty * raid.map.w);
  const coast = COAST[raid.map.id], rates = coast.keep;
  const regular = lock ? rates[3] * [0.35, 0.75, 1.5][tier - 1] : rates[tier - 1];
  // Outlying districts have no locks. Replace more of the lost rolls with supplies there.
  // Inland, mid-priced local goods give surviving a raid a purpose even on a losing draw.
  const { core } = raid.map.def;
  const outer = core && (c.tx >= core[2] || c.ty >= core[3]);
  const away = Math.sqrt(dist2(c.x, c.y, ...raid.start)) / TILE, inland = lock || tier === 3 || away >= 38;
  const far = Math.max(0, Math.min(1, (away - 22) / 16)), deep = coast.deep * far * (lock ? 1.6 : [1, 1.2, 1.5][tier - 1]);
  const odds = tier < 3 && near(raid, c) ? (lock ? 0.025 : 0) : Math.min(1, Math.max(regular, deep));
  const refill = !inland ? 0.33 : lock ? 1 : Math.min(1, coast.fill + (outer ? (raid.map.def.goods ? 0.25 : 0.10) : 0));
  const step = !inland ? 0 : lock ? 1 : Math.min(1, coast.step + 0.36 * (tier - 1));
  const goods = winner ? [prize(kind, grid, raid.map.id, rng)] : [];
  for (const { it } of grid.items) {
    if (kind === 'weapon' && def(it).type === 'weapon' && winner) continue;
    if (reserved.get(it.id) === it || keep(it, odds, rng, inland)) goods.push(it);
    else if (kind === 'weapon' && def(it).type === 'weapon') {
      const guns = ordinary.get(def(it).caliber);
      if (guns) goods.push(newItem(rng.pick(guns), { d: rng.int(38, 65), m: 75 }));
    } else if (rng.chance(refill)) goods.push(plain(it, kind, rng, coast, step));
  }
  grid.items = [];
  if (kind === 'weapon') arm(grid, goods);
  for (const it of goods) if (kind !== 'weapon' || def(it).type !== 'weapon') autoPlace(grid, it);
  // Keep the local finds affordable and leave every existing item in place.
  // A full bag from inland can pay for a later trip without a rare drop.
  if (inland && !['weapon', 'med', 'body'].includes(kind)) {
    const [open, locked, base] = coast.cargo;
    for (let i = 0; i < (lock ? locked : open); i++) {
      if (!lock && !rng.chance(base + tier * 0.11)) continue;
      const pool = mid.get(rng.pick(coast.local));
      const choices = pool?.filter(id => !grid.items.some(e => e.it.id === id));
      if (choices?.length && !autoPlace(grid, newItem(rng.pick(choices)))) break;
    }
    if (rng.chance(coast.fine * far * (lock ? 2 : 1))) autoPlace(grid, newItem(rng.pick(fine.get(rng.pick(coast.local)))));
  }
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
  const odds = tier < 3 && near(raid, site) ? 0 : coast.keep[tier - 1];
  return keep(it, odds, rng) ? it : plain(it, site.kind || 'ground', rng);
}

// Run once after the shared entry is known, before rumours, special deliveries
// or cards are placed. Do not touch simulation RNG or the atoll.
export function stockDistrict(raid) {
  if (!COAST[raid.map.id]) return;
  const winners = prizes(raid.map, raid.containers, raid.seed), reserved = samples(raid);
  const seed = salt(raid.map, raid.seed), rng = makeRng(seed ^ 0x344efc83);
  for (const c of raid.containers) stockBox(raid, c, winners.has(c), reserved, seed);
  for (const pile of raid.ground) {
    for (const e of pile.grid.items) e.it = looseFind(raid, pile, e.it, rng);
    pile.it = pile.grid.items[0].it;
  }
}
