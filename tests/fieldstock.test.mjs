// What actually reaches the map, after the normal rolls, packing and regional extras.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { clearAll } from '../js/core/events.js';
import { MAPS } from '../js/data/maps.js';
import { GameMap } from '../js/world/map.js';
import { applyRaidResult, beginRaid, newProfile, sellPrice } from '../js/game/profile.js';
import { autoPlace, canPlace, makeGrid, removeItem } from '../js/game/inventory.js';
import { def, itemValue, newItem } from '../js/game/itemutil.js';
import { LEGEND_CHANCE, looseFind, prizes, stockDistrict } from '../js/raid/fieldstock.js';
import { Raid } from '../js/raid/raid.js';

const maps = ['port', 'refinery', 'shipyard', 'cape'];
const zone = (map, c) => map.zoneAt(c.tx, c.ty);
const regular = it => !def(it).story || def(it).coast || def(it).vault;
const legendary = it => def(it).rarity === 5 && regular(it);
const contents = c => c.grid.items.map(e => e.it);

for (const id of maps) {
  test(id + ': one independent draw per red district, never per site or search', t => {
    t.after(clearAll);
    const map = new GameMap(MAPS[id]), boxes = map.containers.filter(c => !c.vault);
    const red = map.zones.filter(z => z.tier === 3);
    assert.ok(red.length);
    const counts = new Map(red.map(z => [z, 0])), samples = new Map();
    const n = 20000;
    for (let seed = 1; seed <= n; seed++) {
      const sites = prizes(map, boxes, seed);
      const districts = new Set();
      for (const c of sites) {
        const z = zone(map, c);
        assert.equal(z.tier, 3);
        assert.ok(!districts.has(z));
        districts.add(z);
        counts.set(z, counts.get(z) + 1);
        if (!samples.has(z)) samples.set(z, seed);
      }
    }
    assert.equal(LEGEND_CHANCE, 1 / 40);
    for (const [z, hits] of counts) assert.ok(hits / n >= 1 / 50 && hits / n <= 1 / 30, z.name + ' ' + hits);

    // Check the actual winners in live raids, including cases where the original box was full.
    for (const seed of [1, ...samples.values()]) {
      const r = new Raid({ mapDef: MAPS[id], seed });
      const fixed = r.containers.slice(0, boxes.length);
      const won = prizes(r.map, fixed, seed);
      for (const c of fixed) {
        const its = contents(c);
        assert.ok(its.length && !c.searched && c.total === its.length);
        assert.deepEqual(c.orig, new Set(its.map(it => it.u)));
        assert.equal(its.filter(legendary).length, Number(won.has(c)));
        for (const { it, x, y } of c.grid.items) {
          assert.ok(canPlace(c.grid, it, x, y, it));
          assert.ok(!it.p || Object.values(it.p).every(k => def(k).rarity < 5));
        }
        if (c.kind === 'weapon') {
          const guns = its.filter(it => def(it).type === 'weapon');
          assert.ok(guns.length);
          for (const gun of guns) assert.ok(its.some(it => def(it).type === 'ammo' && def(it).caliber === def(gun).caliber));
        }
        if (!c.lock && c.tier < 3 && ['crate', 'tool', 'file'].includes(c.kind)
            && Math.hypot(c.x - r.start[0], c.y - r.start[1]) < 22 * TILE) {
          for (const it of its.filter(regular)) assert.ok(def(it).rarity <= 2 && itemValue(it) < 5000, it.id);
        }
      }
      assert.ok(!r.ground.flatMap(contents).some(legendary));
    }
  });
}

test('a loose find, a second search or a fitted part cannot bypass the district draw', () => {
  const raid = { map: { id: 'cape' }, start: [0, 0] }, rng = makeRng(127);
  for (const tier of [1, 2, 3]) {
    const c = { kind: 'crate', x: 88 * TILE, y: 70 * TILE, tier };
    const bonus = looseFind(raid, c, newItem('v_goldbar'), rng);
    assert.ok(!legendary(bonus) && !def(bonus).missing);
    const gun = newItem('smg_wasp', { p: { mag: 'mag_t_wsp_grit' } });
    assert.equal(def(gun.p.mag).rarity, 5);
    assert.notEqual(looseFind(raid, c, gun, rng), gun);
  }
});

test('an inland box can pay for a return trip with ordinary cargo, never at the landing or by replacing a find', () => {
  for (const id of maps) {
    const map = { id, def: {}, w: 125, zoneAt: () => null };
    let inland = 0, locked = 0;
    for (let seed = 1; seed <= 128; seed++) {
      const site = (tx, lock = null, kind = 'crate') => {
        const grid = makeGrid(5, 3);
        const old = newItem('j_bolts');
        assert.ok(autoPlace(grid, old));
        return { grid, lock, kind, tx, ty: 5, x: tx * TILE, y: 5 * TILE, tier: 1, old };
      };
      const sites = [site(12), site(37), site(38), site(25, { id: 'lock' }), site(51, null, 'med')];
      stockDistrict({ seed, map, containers: sites, start: [0, 5 * TILE], ground: [] });
      for (const c of sites) {
        const items = contents(c);
        assert.ok(items.includes(c.old));
        assert.equal(new Set(items.map(it => it.id)).size, items.length);
        const additions = items.filter(it => it !== c.old);
        if (c.lock) locked += additions.length;
        else if (c.tx === 38) inland += additions.length;
        else assert.equal(additions.length, 0);
        for (const it of additions) {
          const d = def(it);
          assert.ok(!d.map && !d.story && !d.issue && d.w * d.h === 1);
          assert.ok(d.rarity <= 3 && d.value >= 2800 && d.value <= 7400, it.id);
        }
      }
    }
    assert.ok(inland >= 64 && inland <= 128 * 4, id);
    assert.ok(locked >= 128 && locked <= 128 * 4, id);
  }
});

test('the landing policy does not touch the atoll or consume the raid stream', () => {
  const it = newItem('v_goldbar'), rng = makeRng(561);
  const raid = { map: { id: 'atoll' }, rng };
  stockDistrict(raid);
  assert.equal(looseFind(raid, {}, it, rng), it);
  assert.equal(rng(), makeRng(561)());
  assert.equal(prizes(raid.map, [], 561).size, 0);
});

test('newly found valuables still survive a death in the pouch at the same price', t => {
  t.after(clearAll);
  for (const id of maps) {
    const p = newProfile();
    p.level = 17; p.flags.tutorial = false; p.stats.raids = 30;
    beginRaid(p);
    const r = new Raid({ profile: p, mapDef: MAPS[id], inv: p.loadout, seed: 9 });
    const eligible = it => def(it).type === 'valuable' && def(it).w === 1 && def(it).h === 1 && regular(it);
    const box = r.containers.find(c => !c.lock && contents(c).some(eligible));
    const it = contents(box).find(eligible), price = sellPrice(it, p);
    removeItem(box.grid, it);
    assert.ok(price > 0 && autoPlace(r.player.inv.pouch, it));
    r.onInventoryChanged();
    r.end('dead');
    applyRaidResult(p, r.result, { net: false });
    const kept = p.loadout.pouch.items.find(e => e.it.u === it.u);
    assert.ok(kept, id);
    assert.equal(sellPrice(kept.it, p), price);
  }
});

test('quay cards share the red district prize, including searches from other seats', t => {
  t.after(clearAll);
  for (const [id, seed] of Object.entries({ port: 71, refinery: 70, shipyard: 71, cape: 3 })) {
    let first;
    for (const seat of [0, 3]) {
      const r = new Raid({ mapDef: MAPS[id], seed, party: 4, seat });
      const boxes = r.containers.slice(0, r.map.containers.filter(c => !c.vault).length);
      const winners = prizes(r.map, boxes, seed);
      const cards = [];
      for (const c of boxes) {
        const gold = contents(c).filter(it => def(it).rarity === 5);
        assert.equal(gold.length, Number(winners.has(c)), id);
        for (const it of gold) if (def(it).vault) {
          assert.equal(zone(r.map, c).tier, 3);
          assert.ok(!c.lock && !c.door && c.kind !== 'body' && c.kind !== 'weapon');
          assert.ok(c.orig.has(it.u));
          assert.deepEqual(c.orig, new Set(contents(c).map(item => item.u)));
          assert.equal(contents(c).length, c.total);
          cards.push([c.tx, c.ty, it.id]);
        }
      }
      assert.equal(cards.length, 1, id);
      if (first) assert.deepEqual(cards, first);
      first = cards;
      clearAll();
    }
  }
  // A gold pass once bypassed the district draw in the second wooden
  // crate here. It is a story item, but still a legendary in a field box.
  const r = new Raid({ mapDef: MAPS.cape, seed: 51 });
  const entry = r.containers.find(c => c.tx === 29 && c.ty === 19);
  assert.ok(entry && entry.tier === 1 && entry.kind === 'crate');
  assert.ok(contents(entry).every(it => def(it).rarity !== 5));
});
