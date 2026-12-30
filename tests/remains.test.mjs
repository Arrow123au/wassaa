// node --test tests/remains.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { clearAll } from '../js/core/events.js';
import { ammoFor } from '../js/data/loot.js';
import { DESTINATIONS } from '../js/data/maps.js';
import { allItems, autoPlace, canPlace, loadRounds, makeGrid, unloadRounds } from '../js/game/inventory.js';
import { def, issuedRounds, magOf, newItem } from '../js/game/itemutil.js';
import { newProfile, sellPrice } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { remains } from '../js/raid/remains.js';
import { fittingRounds } from '../js/ui/lootview.js';

const top = (g) => g.items.map(e => e.it);
const count = (g, cal) => top(g).reduce((n, it) => n + (def(it).type === 'ammo' && def(it).caliber === cal ? it.n : 0), 0);
const ammo = (id, n, issued = false) => newItem(id, { n, issued });

test('one layer of real possessions including finds, wear and gear, without emptying guns or selling free rounds', () => {
  const primary = newItem('ar_kestrel', { d: 72, ld: { a: 'a556_fmj', n: 9 } });
  const secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 7 } });
  const pockets = makeGrid(4, 1, 'pockets'), rig = newItem('rig_chest'), backpack = newItem('bp_day');
  const med = newItem('bandage'), spare = ammo('a556_fmj', 16), other = ammo('a9_fmj', 3);
  assert.ok(autoPlace(rig.g, spare) && autoPlace(backpack.g, med) && autoPlace(pockets, other));
  const found = ammo('a556_tr', 13), carry = [found];
  const p = newProfile();
  const original = [primary, secondary, rig, backpack, spare, med, other, found];
  const value = items => items.reduce((n, it) => n + sellPrice(it, p), 0);
  const before = value([primary, secondary, rig, backpack, other, found]);
  const g = remains({ primary, secondary, rig, backpack, pockets, carry });
  for (const it of original) assert.ok(top(g).includes(it));
  assert.equal(pockets.items.length + rig.g.items.length + backpack.g.items.length + carry.length, 0);
  assert.deepEqual(primary.ld, { a: 'a556_fmj', n: 9 });
  assert.equal(primary.d, 72);
  assert.equal(secondary.ld.n, 7);
  assert.equal(count(g, '556'), 60);
  assert.equal(count(g, '9mm'), 15);
  assert.deepEqual(top(g).filter(it => it.issued).map(it => [it.id, it.n]), [['a556_fmj', 31], ['a9_fmj', 12]]);
  assert.equal(value(top(g)), before);
  assert.equal(allItems([g]).length, top(g).length);
});

test('a lone pistol gets two reloads, matching calibers share the limit, heavy weapons get at most eight extra', () => {
  const pistol = () => newItem('pistol_hound');
  assert.equal(count(remains({ secondary: pistol() }), '9mm'), 30);
  assert.equal(count(remains({ primary: newItem('smg_tern'), secondary: pistol() }), '9mm'), 55);
  assert.equal(count(remains({ primary: newItem('smg_wasp'), secondary: pistol() }), '9mm'), 60);
  for (const id of ['dmr_kounotori', 'sr_makko']) {
    const cal = def(id).caliber, primary = newItem(id);
    assert.equal(count(remains({ primary }), cal), 8);
    const old = ammo(ammoFor(cal), 10);
    const g = remains({ primary, carry: [old] });
    assert.equal(count(g, cal), 10);
    assert.ok(top(g).includes(old) && !old.issued);
  }
  assert.deepEqual(top(remains({})), []);
});

test('spare rounds still have no sale value after loading and unloading, including a mixed magazine', () => {
  const p = newProfile(), gun = newItem('ar_kestrel'), id = 'a556_fmj';
  const g = remains({ primary: newItem('ar_kestrel'), carry: [ammo(id, 39)] });
  const base = sellPrice(gun, p);
  assert.equal(loadRounds(gun, [g], id, 30), 30);
  assert.equal(issuedRounds(gun), 21);
  assert.equal(sellPrice(gun, p), sellPrice(newItem(gun.id, { ld: { a: id, n: 9 } }), p));
  const paid = unloadRounds(gun);
  assert.ok(!paid.issued && paid.n === 9);
  assert.equal(sellPrice(gun, p), base);
  const extra = unloadRounds(gun);
  assert.ok(extra.issued && extra.n === 21);
  assert.equal(sellPrice(extra, p), 0);
  assert.equal(count(g, '556'), 30);
});

test('the matching list follows the two equipped calibers, puts ordinary stacks first and never empties other guns', () => {
  const primary = newItem('ar_kestrel'), secondary = newItem('pistol_hound');
  const a = ammo('a9_fmj', 15), b = ammo('a556_tr', 1), c = ammo('a556_fmj', 12, true);
  const other = newItem('ar_kestrel', { ld: { a: 'a556_tr', n: 25 } });
  const g = makeGrid(8, 8);
  for (const it of [a, c, other, ammo('a762_fmj', 10), b]) assert.ok(autoPlace(g, it));
  const snapshot = JSON.stringify(g);
  assert.deepEqual(fittingRounds({ primary, secondary }, g), [b, c, a]);
  assert.deepEqual(fittingRounds({ secondary }, g), [a]);
  assert.deepEqual(fittingRounds({}, g), []);
  assert.equal(JSON.stringify(g), snapshot);
});

test('a crowded inventory grows without overlapping, losing or duplicating any item', () => {
  const carry = Array.from({ length: 28 }, () => newItem('ar_kestrel'));
  const expected = new Set(carry);
  const grid = remains({ carry });
  assert.ok(grid.h > 8);
  assert.equal(grid.items.length, expected.size);
  for (const { it, x, y } of grid.items) {
    assert.ok(expected.delete(it));
    assert.ok(canPlace(grid, it, x, y, it));
  }
  assert.equal(expected.size, 0);
});

test('actual enemies on all five maps have visible compatible reserves and an already looted body never refills', () => {
  for (const id of ['port', 'refinery', 'shipyard', 'cape', 'atoll']) {
    clearAll();
    const p = newProfile();
    p.flags.tutorial = false;
    p.level = 17;
    const raid = new Raid({ mapDef: DESTINATIONS[id], inv: p.loadout, profile: p, seed: 28 });
    const enemies = raid.enemies.filter(e => !e.dead);
    assert.ok(enemies.length > 1);
    for (const e of enemies) {
      const gun = e.inv.primary || e.inv.secondary, cal = def(gun).caliber;
      const cap = ['86', '127'].includes(cal) ? 8 : def(ammoFor(cal)).stack;
      const need = Math.min(cap, magOf(gun) * 2);
      raid.kill(e, null, true);
      assert.ok(need > 0 && count(e.loot, cal) >= need, id + ' ' + gun.id);
    }
    const [first] = enemies, g = first.loot;
    g.items.length = 0;
    raid.kill(first, null, true);
    assert.equal(first.loot, g);
    const again = raid.spawnAI(first.faction, first.x, first.y, { ...first.info, remains: g });
    raid.kill(again, null, true);
    assert.equal(again.loot, g);
    assert.equal(g.items.length, 0);
  }
  clearAll();
});
