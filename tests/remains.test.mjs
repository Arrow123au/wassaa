// node --test tests/remains.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { clearAll } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { ammoFor } from '../js/data/loot.js';
import { DESTINATIONS, MAPS } from '../js/data/maps.js';
import { allItems, autoPlace, canPlace, loadRounds, makeGrid, removeItem, unloadRounds } from '../js/game/inventory.js';
import { def, issuedRounds, magOf, newItem } from '../js/game/itemutil.js';
import { newProfile, sellPrice } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { deathStock, matchStock, noteSupplies, remains, wasWorn } from '../js/raid/remains.js';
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

test('the body knows what was worn: not the spare vest in the bag, nor what somebody put there later', () => {
  const armor = newItem('vest_plate'), backpack = newItem('bp_day'), spare = newItem('vest_soft'), mine = newItem('helm_cap');
  const g = remains({ armor, backpack, carry: [spare] });
  autoPlace(g, mine);
  assert.deepEqual([armor, backpack, spare, mine].map(it => wasWorn(g, it)), [true, true, false, false]);
  assert.equal(wasWorn(makeGrid(4, 4), armor), null);       // no body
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

test('issued rounds are no loot: nothing in the value, the list still names them, paid finds count in full', () => {
  const p = newProfile(), id = 'a556_fmj', FMJ = def({ id }).value;
  Object.assign(p.flags, { tutorial: false, map: 'port' });
  p.loadout.primary = newItem('ar_kestrel', { ld: { a: id, n: 20 } });
  p.loadout.pockets.items = [];
  const raid = new Raid({ mapDef: MAPS.port, seed: 5, profile: p, inv: p.loadout }), { inv } = raid.player, w = inv.primary;
  assert.equal(raid.foundLoot().value, 0);
  assert.ok(autoPlace(inv.pockets, ammo(id, 40, true)));
  assert.deepEqual(raid.foundLoot(), { list: [{ id, n: 40 }], value: 0, lostValue: 0 });
  assert.ok(autoPlace(inv.pockets, ammo(id, 6)));
  assert.equal(raid.foundLoot().value, 6 * FMJ);
  assert.equal(loadRounds(w, [inv.pockets], id, 10), 10);       // whichever go into the magazine
  assert.equal(raid.foundLoot().value, 6 * FMJ);
  w.ld.n -= 30;                                                // thirty fired: twenty brought, ten found
  assert.ok(raid.foundLoot().value <= 6 * FMJ);
  raid.end('extracted');
  assert.equal(raid.result.lootValue, raid.foundLoot().value);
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

function sharedKit() {
  const inv = { pockets: makeGrid(8, 3), carry: [newItem('bandage')] };
  const [one, two, med, wrap] = ['th_smoke_orange', 'th_smoke_orange', 'medkit', 'bandage'].map(id => newItem(id));
  for (const it of [one, two, med, wrap]) assert.ok(autoPlace(inv.pockets, it));
  noteSupplies(inv);
  return { inv, one, two, med, wrap };
}

test('a missed throw and a partly used kit are corrected before or after the body arrives', () => {
  const h = sharedKit();
  h.med.q = 2;
  removeItem(h.inv.pockets, h.two);
  removeItem(h.inv.pockets, h.wrap);
  const word = deathStock(remains(h.inv));
  assert.ok(Number.isSafeInteger(word) && word > 0 && word < 2 ** 24);
  for (const early of [true, false]) {
    const a = sharedKit();
    removeItem(a.inv.pockets, a.one);
    removeItem(a.inv.pockets, a.med);
    a.med.q = 0;
    const find = a.inv.carry[0];
    if (early) matchStock(a, word);
    a.loot = remains(a.inv);
    if (!early) matchStock(a, word);
    assert.equal(deathStock(a.loot), word);
    for (const it of [a.one, a.med, find]) assert.ok(top(a.loot).includes(it));
    assert.equal(a.med.q, 2);
    assert.equal(top(a.loot).length, 3);
    const before = JSON.stringify(a.loot);
    for (const bad of [word, null, undefined, -1, 0, NaN, 1.1, 2 ** 24 - 1]) matchStock(a, bad);
    assert.equal(JSON.stringify(a.loot), before);
    assert.equal(deathStock(a.loot), word);
  }
});

test('a late report cannot return a taken item, recharge it in another bag or send a player pickup to others', () => {
  const a = sharedKit(), b = sharedKit(), c = sharedKit();
  a.loot = remains(a.inv);
  b.loot = remains(b.inv);
  for (const it of [c.one, c.med]) removeItem(c.inv.pockets, it);
  c.loot = remains(c.inv);
  const full = deathStock(b.loot), used = deathStock(c.loot);
  assert.notEqual(used, full);
  for (const it of [a.one, a.med]) assert.ok(removeItem(a.loot, it));
  a.med.q = 1;
  assert.equal(deathStock(a.loot), full);
  const before = JSON.stringify(a.loot);
  for (const word of [used, full, full, used, full]) {
    matchStock({ info: { remains: a.loot } }, word);
    assert.equal(deathStock(a.loot), word);
    assert.equal(a.med.q, 1);
    assert.equal(JSON.stringify(a.loot), before);
  }
  // The next guest sees the kit at death and has independently taken nothing.
  matchStock(c, deathStock(a.loot));
  assert.equal(top(c.loot).length, top(b.loot).length);
  assert.ok(top(c.loot).includes(c.one) && top(c.loot).includes(c.med));
});

test('the largest boss load of throwables and medicines fits in the death message', () => {
  const inv = { pockets: makeGrid(15, 12) };
  const meds = ['surgkit', 'medkit', 'antidote', 'adrenaline', 'med_ifak_guard'];
  const strongest = Object.values(ITEMS).filter(d => d.type === 'med').sort((a, b) => (b.uses || 1) - (a.uses || 1))[0];
  const ids = [...Array(4).fill('th_smoke_orange'), ...meds, strongest.id, strongest.id];
  let limit = 1;
  for (const id of ids) {
    const it = newItem(id);
    assert.ok(autoPlace(inv.pockets, it));
    limit *= (it.q ?? 1) + 1;
  }
  assert.ok(limit < 2 ** 24);
  noteSupplies(inv);
  assert.equal(deathStock(remains(inv)), limit);
});
