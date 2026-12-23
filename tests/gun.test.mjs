// node --test tests/gun.test.mjs — guns and their parts: numbers, fitting, nothing is lost on the way
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../js/data/items.js';
import { FAMILIES, PART_SLOTS, socketsOf } from '../js/data/gunsys.js';
import { attach, detach, FIELD_SLOTS, fitPart, gunDef, jamChance, overfull, partFits, partsOf, shotWear, sockets, stripPart } from '../js/game/gun.js';
import { allItems, autoPlace, countItem, makeGrid } from '../js/game/inventory.js';
import { def, issuedRounds, itemValue, itemWeight, magOf, newItem } from '../js/game/itemutil.js';

const GUNS = Object.values(ITEMS).filter((d) => d.type === 'weapon'), PARTS = Object.values(ITEMS).filter((d) => d.type === 'part');
const forGun = (id, slot, f = () => true) => PARTS.filter((p) => p.slot === slot && partFits(newItem(id), p) && f(p));

test('every part fits at least one gun, and every gun that takes parts finds one for each of its sockets', () => {
  for (const p of PARTS) assert.ok(GUNS.some((g) => partFits(g, p)), p.id + ' fits nothing');
  for (const g of GUNS) for (const slot in sockets(g)) assert.ok(PARTS.some((p) => p.slot === slot && partFits(g, p)), g.id + ': nothing for ' + slot);
  assert.ok(Object.keys(FAMILIES).length > 10 && Object.keys(PART_SLOTS).length === 8);
  assert.deepEqual(socketsOf(ITEMS.ar_kestrel), sockets(newItem('ar_kestrel')));
});

test('gunDef: a plain gun is its definition; parts change what they say; the answer is shared and frozen', () => {
  const it = newItem('ar_kestrel'), d = def(it);
  assert.equal(gunDef(it), d);
  assert.equal(gunDef(newItem('medkit')), ITEMS.medkit);
  const mag = forGun('ar_kestrel', 'mag', (p) => p.mag > d.mag)[0], sup = forGun('ar_kestrel', 'mz', (p) => p.sup)[0], scope = forGun('ar_kestrel', 'st', (p) => p.zoom)[0];
  assert.ok(mag && sup && scope, 'parts for the first rifle');
  for (const p of [mag, sup, scope]) assert.equal(attach(it, newItem(p.id)), null);
  const g = gunDef(it);
  assert.equal(g, gunDef(newItem('ar_kestrel', { p: { ...it.p } })), 'the same parts, the same object');
  assert.ok(Object.isFrozen(g));
  assert.deepEqual([g.mag, magOf(it), !!g.sup, g.zoom], [mag.mag, mag.mag, true, scope.zoom]);
  assert.ok(g.noise < d.noise * 0.8, 'silenced');
  assert.deepEqual(partsOf(it).map(([s]) => s), Object.keys(PART_SLOTS).filter((s) => it.p[s]), 'in the order of the slots');
  assert.equal(itemValue(it), d.value + mag.value + sup.value + scope.value);
  assert.ok(Math.abs(itemWeight(it) - d.weight - mag.weight - sup.weight - scope.weight) < 1e-9);
});

test('no combination of parts breaks a gun: every number stays finite and positive', () => {
  for (const g of GUNS) {
    for (const pick of [0, -1]) {
      const it = newItem(g.id);
      for (const slot in sockets(g)) { const l = PARTS.filter((p) => p.slot === slot && partFits(g, p)); attach(it, newItem(l.at(pick).id)); }
      const w = gunDef(it);
      for (const k of ['spread', 'moveSpread', 'bloom', 'bloomRecover', 'reload', 'equip', 'range', 'speed', 'dmgMul', 'rpm', 'noise', 'rel', 'mag']) assert.ok(Number.isFinite(w[k]) && w[k] >= 0, g.id + ' ' + k + ' ' + w[k]);
      assert.ok(w.reload > 0.3 && w.rpm > 0 && w.mag >= 1 && w.range > 60, g.id);
    }
  }
});

test('fitPart: the old part and the rounds that no longer fit come back; without room nothing changes', () => {
  const small = forGun('ar_kestrel', 'mag', (p) => p.mag < 30)[0], big = forGun('ar_kestrel', 'mag', (p) => p.mag > 30)[0];
  const gun = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 0 } }), stash = makeGrid(6, 6, 'stash');
  const b = newItem(big.id), s = newItem(small.id);
  assert.ok(autoPlace(stash, b) && autoPlace(stash, s));
  assert.equal(fitPart(gun, b, stash, []).ok, true);
  assert.deepEqual([gun.p.mag, countItem([stash], big.id)], [big.id, 0]);
  gun.ld.n = big.mag;
  assert.equal(overfull(gun), 0);
  assert.equal(fitPart(gun, s, stash, []).ok, true);
  assert.deepEqual([gun.p.mag, gun.ld.n, countItem([stash], big.id), countItem([stash], 'a556_fmj')], [small.id, small.mag, 1, big.mag - small.mag]);
  // no room: a grid that only holds the part itself
  const tight = makeGrid(def(small).w, def(small).h, 'pockets'), other = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: big.mag }, p: { mag: big.id } }), s2 = newItem(small.id);
  assert.ok(autoPlace(tight, s2));
  const before = JSON.stringify([other, tight]);
  const r = fitPart(other, s2, tight, []);
  assert.equal(r.ok, false); assert.ok(r.msg);
  assert.equal(JSON.stringify([other, tight]), before);
  assert.equal(stripPart(other, 'mag', [tight]).ok, false);
  assert.equal(JSON.stringify([other, tight]), before);
  assert.equal(fitPart(other, newItem('medkit'), tight, []).ok, false);
});

test('fitPart keeps free-issue rounds apart from the ones that were paid for', () => {
  const big = forGun('pistol_hound', 'mag', (p) => p.mag > 17)[0];
  if (!big) return;
  const gun = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: big.mag, i: 10 }, p: { mag: big.id } }), g = makeGrid(6, 6, 'stash'), over = big.mag - 15;
  assert.equal(stripPart(gun, 'mag', [g]).ok, true);
  const list = allItems([g]).filter((it) => it.id === 'a9_fmj');
  assert.equal(list.reduce((n, it) => n + it.n, 0), over);
  assert.equal(list.filter((it) => it.issued).reduce((n, it) => n + it.n, 0) + issuedRounds(gun), 10);
});

test('in a raid only what is changed by hand', () => {
  const g = makeGrid(6, 6, 'pockets'), gun = newItem('ar_kestrel');
  for (const slot of Object.keys(sockets(gun))) {
    const p = newItem(forGun('ar_kestrel', slot)[0].id);
    autoPlace(g, p);
    assert.equal(fitPart(gun, p, g, [], { raid: true }).ok, FIELD_SLOTS.includes(slot), slot);
    assert.equal(fitPart(newItem('ar_kestrel'), newItem(p.id), g, []).ok, false, 'a part that is not in the grid');
  }
  gun.p = { ...gun.p, stk: forGun('ar_kestrel', 'stk')[0].id };
  assert.equal(stripPart(gun, 'stk', [g], { raid: true }).ok, false);
  assert.equal(stripPart(gun, 'stk', [g]).ok, true);
});

test('wear: a new gun hardly ever stops, a worn one does; dirty rounds make it worse, a reliable gun wears less', () => {
  const at = (d, id = 'ar_kestrel', a = null) => jamChance(newItem(id, { d }), a);
  assert.ok(at(100) < 0.0016 && at(75) < 0.0016);
  assert.ok(at(50) > at(75) && at(20) > at(50) * 2 && at(0) <= 0.09);
  assert.ok(at(30, 'ar_kestrel', { jam: 50 }) > at(30));
  for (const d of GUNS) assert.ok(shotWear(newItem(d.id)) > 0 && shotWear(newItem(d.id)) < 0.2, d.id);
  assert.equal(detach(newItem('ar_kestrel'), 'mag'), null);
});
