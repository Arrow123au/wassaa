// How seldom the finest things are: the one place the rates stand in, the draws of the daybreak, what people wear, what lies beside the loot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/util.js';
import { clearAll } from '../js/core/events.js';
import { DAWN, SHARD } from '../js/data/cat/dawn.js';
import { CHIEF_SHARD, DAWN_EVERY, ROUTE, SHARD_EVERY, TOP_EVERY, topChance, topOdds } from '../js/data/finds.js';
import { CONTAINERS, rollLoadout, SLIP_CARRIED, SLIP_CHANCE, SLIP_TAGS, slipIn } from '../js/data/loot.js';
import { DESTINATIONS, MAPS } from '../js/data/maps.js';
import { parseTag, pickTag, tagged } from '../js/data/pools.js';
import { RELIC_RATE } from '../js/game/atoll.js';
import { dexCode } from '../js/game/dex.js';
import { allItems, allowedIn, autoPlace, canPlace, makeGrid, pouchRefuses } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { newProfile } from '../js/game/profile.js';
import { WHOLE } from '../js/raid/atoll.js';
import { CHEST, dawnFind, leaveDawn, shardIn } from '../js/raid/dawn.js';
import { isLocked, lockWay } from '../js/raid/lock.js';
import { worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { bulkSale } from '../js/ui/invlist.js';
import { topRow } from '../js/ui/atollui.js';
import { sourcesOf } from '../js/ui/itemui.js';

const ids = DAWN.map(d => d.id).filter(id => id !== SHARD), contents = c => c.grid.items.map(e => e.it);
const near = (got, want, by, what) => assert.ok(Math.abs(got / want - 1) < by, what + ': ' + got + ' for ' + want);
const start = (id, seed, o = {}) => { const p = newProfile(); p.stats.raids = 12; p.level = 20; return new Raid({ mapDef: DESTINATIONS[id], profile: p, inv: p.loadout, seed, ...o }); };

test('the harder the ground the better the odds, and the departure screen says what the boxes draw by', () => {
  const red = Object.keys(MAPS).map(id => topOdds(id).red);
  assert.deepEqual(red, [...red].sort((a, b) => b - a), 'port, refinery, shipyard, cape');
  assert.ok(TOP_EVERY.atoll.red <= Math.min(...red));
  for (const id in DESTINATIONS) {
    const o = topOdds(id), six = 1 - (1 - topChance(id, 3)) ** ROUTE.red;
    assert.deepEqual(o, TOP_EVERY[id]);
    assert.ok(o.red >= 20 && o.red <= 60 && o.plain >= 150, id);
    assert.ok(six < 1 / o.red && six > 0.6 / o.red, id + ': most of it lies on the red ground');
    assert.ok(topChance(id, 1) < topChance(id, 2) && topChance(id, 2) < topChance(id, 3) && topChance(id, 3) < topChance(id, 3, true));
    const line = topRow(id).replace(/<[^>]+>|\u200b/g, '');
    assert.ok(line.includes('幻級以上') && line.includes('約' + o.red + '回に1回'), line);
  }
  assert.equal(topOdds('yard'), null); assert.equal(topRow('yard'), ''); assert.equal(topChance('constructor', 3), 0);
});

test('暁級: one draw a raid, each of the three alike; a splinter on every fifth way through red ground', () => {
  for (const [map, every] of Object.entries(DAWN_EVERY)) {
    const n = every * 800, seen = Object.fromEntries(ids.map(id => [id, 0]));
    let hits = 0;
    for (let seed = 1; seed <= n; seed++) { const f = dawnFind(seed, map); if (f) { hits++; seen[f.item.id]++; } }
    near(hits, n / every, 0.12, map);
    for (const id in seen) near(seen[id], n / every / 3, 0.2, map + ' ' + id);
  }
  assert.equal(ids.length, 3);
  for (const map of ['yard', 'constructor']) assert.equal(dawnFind(3, map), null);
  const w = { w: 400 }, way = Array.from({ length: ROUTE.red }, (_, i) => ({ tx: 30 + i * 7, ty: 90 + i }));
  let met = 0;
  for (let seed = 1; seed <= 20000; seed++) met += way.some(c => shardIn(seed, w, c));
  near(met / 20000, 1 / SHARD_EVERY, 0.06, 'splinters');
});

test('on the four shores it lies in a box of the red district, beside what was there, the same for all; never on a trial walk', t => {
  t.after(clearAll);
  let splinters = 0;
  for (const id in MAPS) {
    let seed = 1;
    while (!dawnFind(seed, id)) seed++;
    const r = start(id, seed), mate = start(id, seed, { cardSeed: 99, seat: 1, party: 2 }), drops = q => q.containers.flatMap(c => contents(c).filter(it => ids.includes(it.id) || it.id === SHARD).map(it => c.id + it.id));
    assert.deepEqual(drops(r).filter(k => !k.endsWith(SHARD)).length, 1, id);
    splinters += drops(r).length - 1;
    assert.deepEqual(drops(start(id, seed, { cardSeed: 99 })), drops(r));
    assert.deepEqual(drops(mate), drops(r), 'every page of a party finds the same');
    assert.equal(worldHash(start(id, seed, { cardSeed: 99 })), worldHash(r));
    assert.deepEqual(drops(start(id, seed, { trial: true })), []);
    for (const c of r.containers) for (const e of c.grid.items) {
      if (!def(e.it).dawn && e.it.id !== SHARD) continue;
      assert.equal(c.tier, 3); assert.ok(!c.door && c.orig.has(e.it.u) && !c.searched && c.total === c.grid.items.length);
      assert.ok(contents(c).length > 1 && c.grid.w <= 5, 'beside the rest, no wider than a phone shows');
      assert.ok(canPlace(c.grid, e.it, e.x, e.y, e.it));
    }
    // and nothing of the simulation is drawn for it
    const own = { map: r.map, containers: r.containers, seed };
    for (const k of ['rng', 'luck', 'lootRng']) Object.defineProperty(own, k, { get() { throw new Error('the stream of the raid'); } });
    leaveDawn(own, seed);
  }
  assert.ok(splinters > 1, splinters + ' splinters as well');
});

test('the atoll: a locked chest on the central pier in every raid, and the daybreak in it once in sixty', t => {
  t.after(clearAll);
  let seed = 1;
  while (!dawnFind(seed, 'atoll')) seed++;
  for (const s of [seed, seed + 1]) {
    const r = start('atoll', s), c = r.containers.find(b => b.lock?.id === CHEST.lock), find = dawnFind(s, 'atoll');
    assert.ok(c && isLocked(c) && c.tier === 3 && r.locks.includes(c));
    assert.ok(!r.map.walkable(c.tx, c.ty) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([x, y]) => r.map.walkable(c.tx + x, c.ty + y)));
    const e = r.extracts.find(x => x.kind === 'seals') || r.extracts[0];
    assert.ok(Math.hypot(e.x + e.w / 2 - c.x, e.y + e.h / 2 - c.y) < 32 * 12, 'within sight of the boat');
    r.player.x = c.x; r.player.y = c.y + 32;
    assert.equal(lockWay(r, c).way, 'force');
    assert.deepEqual(contents(c).filter(it => ids.includes(it.id)).map(it => it.id), find ? [find.item.id] : []);
    assert.ok(contents(c).some(it => !ids.includes(it.id)));
    assert.equal(r.containers.filter(b => b !== c && contents(b).some(it => ids.includes(it.id) || it.id === SHARD)).length, 0);
    assert.equal(worldHash(r), worldHash(start('atoll', s, { cardSeed: 5 })));
  }
  for (const id in MAPS) assert.ok(!start(id, 3).containers.some(c => c.lock?.id === CHEST.lock));
});

test('the finds of the daybreak keep the rules of the treasures: in the catalogue, never in the pouch or in a bulk sale, with a word on where they lie', () => {
  const p = newProfile();
  for (const id of ids) {
    const it = newItem(id);
    assert.ok(dexCode(id) != null, id); assert.ok(pouchRefuses(it) && !allowedIn(p.loadout.pouch, it), id);
    assert.equal(bulkSale(p, [it]).sell.length, 0);
    assert.match(sourcesOf(id)[0].text, new RegExp('赤い地区.*' + CHEST.name));
  }
  assert.equal(bulkSale(p, [newItem(SHARD)]).sell.length, 0);
  assert.match(sourcesOf(SHARD)[0].text, /赤い地区.*頭目/);
  for (const kind in CONTAINERS) for (let i = 0; i < 300; i++) { const id = pickTag(makeRng(i), '@charm', { tier: 3, locked: true }); assert.ok(!id || !ids.includes(id)); }
});

test('gear of rank 5 is worn by leaders alone, and seldom', () => {
  for (const map in DESTINATIONS) for (const who of ['stray', 'warden', 'guard', 'rival', 'boss']) {
    const rng = makeRng(4711), n = 500;
    let fine = 0;
    for (let i = 0; i < n; i++) {
      const o = rollLoadout(who, rng, { map }), its = [o.primary, o.secondary, o.armor, o.helmet, o.aux, o.rig, o.backpack].filter(Boolean);
      const all = [...its, ...allItems(its.map(it => it.g).filter(Boolean)), ...o.carry].filter(it => !def(it).vault && it.id !== 'key_vault' && def(it).rarity >= 5);
      if (who !== 'boss') assert.deepEqual(all.map(it => it.id), [], who + ' ' + map);
      fine += all.some(it => ['weapon', 'armor', 'helmet'].includes(def(it).type));
    }
    if (who === 'boss') assert.ok(fine > 0 && fine / n < 0.2, map + ' ' + fine + ' of ' + n);
  }
});

test('a chief fights with all he has; of his gun, plates and helmet one in so many bodies still holds a whole one, for everybody the same', t => {
  t.after(clearAll);
  const gear = it => ['weapon', 'armor', 'helmet'].includes(def(it).type), fine = it => gear(it) && def(it).rarity === 5;
  let whole = 0, bodies = 0, shards = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const r = start('atoll', seed, { party: 2 }), mate = start('atoll', seed, { party: 2, seat: 1, cardSeed: 4 });
    for (const [i, s] of r.stations.entries()) {
      const a = s.chief, worn = [a.inv.primary, a.inv.armor, a.inv.helmet], hard = worn.filter(fine).length;
      assert.ok(hard >= 1, s.id + ' stays as hard as he was');
      const mine = contents({ grid: r.buildCorpseLoot(a) }), his = contents({ grid: mate.buildCorpseLoot(mate.stations[i].chief) });
      const kept = mine.filter(fine);
      assert.ok(kept.length <= 1);
      assert.ok(mine.filter(gear).length >= worn.filter(Boolean).length, 'something lies in its place');
      assert.ok(mine.some(it => def(it).type === 'weapon') && mine.some(it => def(it).type === 'armor'));
      const same = l => l.filter(it => !it.id.startsWith('relic_')).map(it => [it.id, it.d, it.m, it.n]);
      assert.deepEqual(same(his), same(mine));
      whole += kept.length; bodies++; shards += mine.filter(it => it.id === SHARD).length;
    }
  }
  assert.ok(Math.abs(whole / bodies - WHOLE) < 0.065, whole + ' of ' + bodies);
  assert.ok(Math.abs(shards / bodies - CHIEF_SHARD) < 0.07, shards + ' splinters');
  assert.ok(RELIC_RATE < WHOLE);
});

test('charms, cards, charts, warrants, caskets and pages: every row names a list, an empty one leaves nothing, the fine ones belong to dangerous ground', () => {
  const kinds = new Set(['charm', 'card', 'chart', 'bounty', 'casket', 'page']), named = new Set();
  for (const rows of [...Object.values(SLIP_TAGS), ...Object.values(SLIP_CARRIED).map(r => r[1])]) for (const [spec, w] of rows) { const { tag } = parseTag(spec); assert.ok(kinds.has(tag) && w > 0, spec); named.add(tag); }
  assert.deepEqual(named, kinds, 'all of them can be found');
  assert.ok(Object.keys(SLIP_TAGS).every(k => CONTAINERS[k]));
  const met = {};
  for (const kind in SLIP_TAGS) for (const [tier, locked, at] of [[1, false, true], [1, false, false], [2, false, false], [2, true, false], [3, false, false]]) {
    const rng = makeRng(31);
    for (let i = 0; i < 3000; i++) {
      const it = slipIn(kind, tier, rng, { map: 'cape', locked, near: at, fit: [5, 3] });
      if (!it) continue;
      const d = def(it);
      assert.ok(d.type === 'charm' || d.slip || d.casket, it.id);
      assert.ok(d.rarity <= (locked || tier === 3 ? 5 : at ? 2 : 3), it.id + ' of rank ' + d.rarity + ' on ground ' + tier);
      met[tier] = (met[tier] || 0) + 1;
    }
  }
  const filled = [...kinds].filter(k => tagged(k));
  if (filled.length < kinds.size) return;                // their lists are written elsewhere (js/data/cat)
  for (const tier of [1, 2, 3]) assert.ok(met[tier] > 0);
  const way = 1 - (1 - SLIP_CHANCE[2]) ** ROUTE.red * (1 - SLIP_CHANCE[0]) ** ROUTE.plain;
  assert.ok(way > 0.4 && way < 0.9, 'about one on a whole way: ' + way);
});

test('what fits nowhere is laid beside the rest in a row of its own', () => {
  const g = makeGrid(2, 2, 'loot');
  for (let i = 0; i < 4; i++) autoPlace(g, newItem('bandage'));
  const c = { tx: 4, ty: 4, tier: 3, kind: 'crate', grid: g, orig: new Set(), total: 4, searched: true };
  const map = { id: 'cape', w: 50, containers: [c] };
  let seed = 1;
  while (dawnFind(seed, 'cape')?.item.id !== 'dawn_gun') seed++;
  leaveDawn({ map, containers: [c] }, seed);
  const gun = g.items.find(e => e.it.id === 'dawn_gun');
  assert.ok(gun && g.w <= 5 && canPlace(g, gun.it, gun.x, gun.y, gun.it) && g.items.filter(e => e.it.id === 'bandage').length === 4);
  assert.ok(!c.searched && c.total === g.items.length);
});
