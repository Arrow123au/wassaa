import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { ITEMS } from '../js/data/items.js';
import { SHORE } from '../js/data/cat/shore.js';
import { RELICS } from '../js/data/cat/atoll.js';
import { PAGES } from '../js/data/dexpages.js';
import { MAPS, DESTINATIONS } from '../js/data/maps.js';
import { RARES, TAGS, tagged } from '../js/data/pools.js';
import { dexCode, inDex } from '../js/game/dex.js';
import { ward } from '../js/game/atoll.js';
import { autoPlace, canPlace, makeGrid } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { newProfile, noteOwned } from '../js/game/profile.js';
import { searchable } from '../js/raid/container.js';
import { Raid } from '../js/raid/raid.js';
import { worldHash } from '../js/raid/party.js';
import { leaveTreasure, shoreFind, SHORE_RATE } from '../js/raid/shore.js';
import { factRows } from '../js/ui/itemfacts.js';
import { sourcesOf } from '../js/ui/itemui.js';
import { bulkSale } from '../js/ui/invlist.js';

const ids = SHORE.map(d => d.id);
const winners = new Map();
test('one draw in a thousand raids, independent of how many boxes, all thirty reachable', () => {
  assert.equal(SHORE_RATE, .001);
  const rate = new Map(ids.map(id => [id, 0]));
  const n = 1000000;
  let hits = 0;
  for (let i = 0; i < n; i++) {
    const find = shoreFind(i);
    if (!find) continue;
    hits++;
    const { item, position } = find;
    assert.ok(position >= 0 && position < 1);
    assert.equal(ITEMS[item.id], item); assert.ok(rate.has(item.id));
    rate.set(item.id, rate.get(item.id) + 1);
    if (!winners.has(item.id)) winners.set(item.id, i);
    assert.deepEqual(shoreFind(i), find);
  }
  assert.ok(hits >= 850 && hits <= 1150, hits);
  assert.equal(winners.size, 30);
  for (const [id, r] of rate) assert.ok(r >= 10 && r <= 65, id + ' ' + r);
});

test('fresh coastal keepsakes have their own bit positions, no ward, no recipes, no automatic sale', async () => {
  const p = newProfile();
  p.stash.items = []; p.stats.raids = 8;
  const pool = JSON.stringify(TAGS.map(t => tagged(t)));
  assert.equal(SHORE.length, 30);
  for (const k of ['name', 'icon', 'desc', 'id']) assert.equal(new Set(SHORE.map(d => d[k])).size, 30);
  assert.deepEqual(Object.values(ITEMS).filter(d => d.rarity === 7), [...RELICS, ...SHORE]);
  assert.deepEqual(PAGES['!018'], ids.map(dexCode));
  assert.equal(createHash('sha256').update(PAGES['!018'].join('')).digest('hex'), 'a131517f7490edc2c7c964b55ea53c0a14a0da724ec051fba3545a5d60ffbb53');
  for (const d of SHORE) {
    const it = newItem(d.id);
    assert.ok(!RARES.includes(d.id) && !pool.includes('"' + d.id + '"'));
    assert.equal(d.rarity, 7);
    assert.ok(!d.map && d.shore && d.type === 'valuable' && d.desc.length > 20);
    assert.ok(d.value > 1200000 && d.value <= 2400000);
    assert.equal(ward({ armor: it }), 0);
    assert.equal(autoPlace(makeGrid(5, 5, 'pouch'), it), false);
    assert.equal(sourcesOf(d.id, p).length, 1);
    assert.match(sourcesOf(d.id, p)[0].text, /霧浜.*潮見.*黒崎.*鴎崎.*箱/);
    const rows = JSON.stringify(factRows(it));
    assert.match(rows, /セーフポーチ/); assert.doesNotMatch(rows, /環礁|ダメージ/);
    assert.ok(autoPlace(p.stash, it));
  }
  assert.equal(bulkSale(p, p.stash.items.map(e => e.it)).sell.length, 0);
  noteOwned(p);
  const loaded = readCopy(await writeCopy(p));
  assert.ok(loaded.ok, loaded.why);
  for (const id of ids) {
    assert.ok(inDex(loaded.p, id));
    assert.equal(loaded.p.stash.items.filter(e => e.it.id === id).length, 1);
  }
});

function seedFor(id) {
  if (winners.has(id)) return winners.get(id);
  for (let i = 0; i < 1000000; i++) if (shoreFind(i)?.item.id === id) return i;
  throw new Error('no seed for ' + id);
}

test('full and empty containers keep all their entries. No boss bodies, radio caches, trial walks or offshore prizes', () => {
  for (const d of SHORE) {
    const seed = seedFor(d.id);
    const create = (kind, full) => {
      const grid = makeGrid(2, 2, 'loot');
      if (full) for (let i = 0; i < 4; i++) assert.ok(autoPlace(grid, newItem('bandage')));
      return searchable('c', kind, '箱', 3, 3, grid, 3);
    };
    for (const full of [true, false]) {
      const c = create('crate', full), body = create('body', false), event = create('crate', false);
      const r = { map: { id: 'port', containers: [{}, {}] }, containers: [body, c, event] };
      const before = c.grid.items.map(e => ({ ...e }));
      const quay = create('crate', false); quay.door = { vault: true };
      r.map.containers.push({ vault: true }); r.map.doors = [{ vault: true }]; r.containers.push(quay);
      for (const opts of [{ trial: true }, { map: { id: 'atoll' } }]) leaveTreasure({ ...r, ...opts }, seed);
      assert.deepEqual(c.grid.items, before);
      leaveTreasure(r, seed);
      assert.equal(c.total, before.length + 1); assert.equal(c.searched, false);
      assert.deepEqual(c.grid.items.slice(0, -1), before);
      const last = c.grid.items.at(-1).it;
      assert.equal(last.id, d.id); assert.ok(c.orig.has(last.u) && !c.seen.has(last.u));
      assert.ok(c.grid.items.every(e => canPlace(c.grid, e.it, e.x, e.y)));
      assert.equal(body.total + event.total, 0);
      assert.equal(quay.total, 0);
    }
  }
});

test('four actual maps use the private reward seed, with identical world and card draws; the atoll never rolls', () => {
  function start(mapDef, cardSeed, trial = false) {
    const p = newProfile(); p.stats.raids = 12; p.level = 20;
    return new Raid({ mapDef, profile: p, inv: p.loadout, seed: 177, cardSeed, trial });
  }
  const drops = r => r.containers.flatMap(c => c.grid.items.map(e => e.it.id).filter(id => ids.includes(id)));
  const winner = seedFor('shore_orbit');
  assert.equal(shoreFind(177), null);
  for (const def of Object.values(MAPS)) {
    const a = start(def, winner), b = start(def, 177);
    assert.deepEqual(drops(a), ['shore_orbit']); assert.deepEqual(drops(b), []);
    assert.deepEqual(drops(start(def, winner, true)), []);
    assert.deepEqual(a.start, b.start); assert.equal(a.rng(), b.rng());
    const world = r => r.containers.map(c => [c.id, c.tx, c.ty, ...c.grid.items.map(e => e.it.id).filter(id => !ids.includes(id) && id !== 'key_atoll')]);
    assert.deepEqual(world(a), world(b));
    assert.equal(worldHash(a), worldHash(b), 'a private draw never breaks the shared world');
    a.containers[0].grid.items.push({ it: newItem('bandage') });
    assert.notEqual(worldHash(a), worldHash(b), 'ordinary loot still matters');
    assert.deepEqual(a.enemies.map(e => [e.x, e.y]), b.enemies.map(e => [e.x, e.y]));
  }
  assert.deepEqual(drops(start(DESTINATIONS.atoll, winner)), []);
});
