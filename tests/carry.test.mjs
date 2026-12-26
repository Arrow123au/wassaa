import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedIn, canPlace, makeGrid, place } from '../js/game/inventory.js';
import { carryGrids, carrySelection } from '../js/game/carry.js';
import { newItem, def } from '../js/game/itemutil.js';
import { makeRng } from '../js/core/util.js';

function base() {
  return { stash: makeGrid(10, 8, 'stash'), loadout: {
    primary: newItem('ar_kestrel'), rig: { g: makeGrid(2, 2, 'rig') }, pockets: makeGrid(2, 1, 'pockets'),
    backpack: { g: makeGrid(2, 4, 'bp') }, pouch: makeGrid(2, 2, 'pouch'),
  } };
}

function put(g, x, y, id, params) {
  const it = newItem(id, params);
  assert.ok(canPlace(g, it, x, y));
  place(g, it, x, y);
  return it;
}

function flow(p, out, list) {
  const json = JSON.stringify(p), before = carrySelection(p, out, list);
  assert.equal(before.saved, false); assert.equal(JSON.stringify(p), json);
  const after = carrySelection(p, out, list, before);
  assert.equal(after.saved, before.moves.size > 0);
  assert.deepEqual([...after.moves.keys()], [...before.moves.keys()]);
  assert.deepEqual([...after.left.keys()], [...before.left.keys()]);
  return after;
}

test('selected copies alone travel. A gun can turn, the worn gun and pouch do not move', () => {
  const p = base(), inv = p.loadout;
  const a = put(p.stash, 0, 0, 'ar_kestrel', { ld: { a: 'a9_fmj', n: 4 }, d: 80 });
  const b = put(p.stash, 0, 3, 'ar_kestrel');
  const med = put(p.stash, 5, 0, 'medkit'), loose = put(inv.pouch, 0, 0, 'bandage');
  const before = JSON.stringify([inv.primary, inv.pouch]);
  const one = flow(p, true, [a, med, med, b, loose, inv.primary]);
  assert.deepEqual([...one.moves.keys()], [a, med]);
  assert.equal(a.r, 1); assert.equal(inv.backpack.g.items[0].it, a);
  assert.equal(inv.rig.g.items[0].it, med);
  assert.equal(a.ld.n, 4); assert.equal(a.d, 80);
  assert.deepEqual(p.stash.items, [{ it: b, x: 0, y: 3 }]);
  const two = flow(p, false, [loose, med, inv.primary, a]);
  assert.equal(two.moves.size, 2);
  assert.equal(JSON.stringify([inv.primary, inv.pouch]), before);
  assert.equal(p.stash.items.length, 3);
  assert.equal(p.stash.items[2].it, a);
});

test('a failed entire stack stays intact. A different one can still top up across grids', () => {
  const p = base(), l = p.loadout;
  l.rig = null; l.backpack.g = makeGrid(1, 1, 'bp'); l.pockets = makeGrid(1, 1, 'pockets');
  const a = put(l.pockets, 0, 0, 'a9_fmj', { n: 44 }), b = put(l.backpack.g, 0, 0, 'a9_fmj', { n: 56 });
  const c = put(p.stash, 0, 0, 'a9_fmj', { n: 21 }), d = put(p.stash, 1, 0, 'a9_fmj', { n: 20 });
  const e = put(p.stash, 2, 0, 'a9_fmj', { n: 1, issued: true });
  assert.equal(flow(p, true, [e, c, d]).moves.size, 1);
  assert.deepEqual([a.n, b.n, c.n, e.n], [60, 60, 21, 1]);
  assert.deepEqual(p.stash.items.map(x => x.it), [c, e]);
  assert.equal(l.pouch.items.length, 0);
});

test('later piles can top up a pile that has only been planned. No shadow objects enter the save', () => {
  const p = base();
  const a = put(p.stash, 0, 0, 'a9_fmj', { n: 25 });
  const b = put(p.stash, 3, 0, 'a9_fmj', { n: 50 });
  const c = put(p.stash, 4, 0, 'a9_fmj', { n: 13 });
  const e = put(p.stash, 5, 0, 'a9_fmj', { n: 7, issued: true });
  assert.equal(flow(p, true, [a, b, c, e]).moves.size, 4);
  const items = p.loadout.rig.g.items.map(x => x.it);
  assert.deepEqual(items.map(i => i.n), [60, 28, 7]);
  assert.ok(items[0] === a && items[1] === b && items[2] === e);
  assert.equal(p.stash.items.length, 0);
});

test('a filled bag stays out of a second bag and cannot consume a position in the plan', () => {
  const p = base();
  p.loadout.backpack.g = makeGrid(3, 3, 'bp');
  const filled = put(p.stash, 0, 0, 'bp_ambulance'), empty = put(p.stash, 3, 0, 'bp_ambulance');
  put(filled.g, 0, 0, 'bandage');
  const r = flow(p, true, [filled, empty]);
  assert.equal(r.left.get(filled), '中身あり');
  assert.equal(p.loadout.backpack.g.items[0].it, empty);
  assert.equal(p.stash.items[0].it, filled);
});

test('a changed destination, changed quantity, a stale selection or starting a raid voids the old confirmation', () => {
  for (const change of ['rig', 'amount', 'stash', 'raid', 'seat']) {
    let p = base();
    const a = put(p.stash, 0, 0, 'a9_fmj', { n: 30 });
    const b = put(p.stash, 1, 0, 'bandage'), old = carrySelection(p, true, [a, b]);
    if (change === 'rig') p.loadout.rig = null;
    if (change === 'amount') a.n--;
    if (change === 'stash') p.stash.items.splice(0, 1);
    if (change === 'raid') p.inRaid = {};
    if (change === 'seat') p = { ...p };
    const before = JSON.stringify(p);
    assert.equal(carrySelection(p, true, [a, b], old).saved, false, change);
    assert.equal(JSON.stringify(p), before, change);
  }
});

test('a new pile or a new cell in the very same bag invalidates the preview', () => {
  for (const change of ['pile', 'capacity', 'position', 'duplicate', 'id']) {
    const p = base(), bag = p.loadout.rig.g;
    const pile = put(bag, 0, 0, 'a9_fmj', { n: 24 });
    const a = put(p.stash, 0, 0, 'a9_fmj', { n: 12 }), b = put(p.stash, 1, 0, 'bandage');
    const old = carrySelection(p, true, [a, b]);
    assert.equal(old.moves.size, 2);
    if (change === 'pile') bag.items[0].it = newItem('a9_fmj', { n: 24 });
    if (change === 'capacity') pile.n++;
    if (change === 'position') put(bag, 1, 0, 'bandage');
    if (change === 'duplicate') bag.items.push({ it: b, x: 1, y: 1 });
    if (change === 'id') b.id = 'key_vault';
    const before = JSON.stringify(p);
    assert.equal(carrySelection(p, true, [a, b], old).saved, false, change);
    assert.equal(JSON.stringify(p), before, change);
  }
});

test('400 repeat trips with different pockets, gear and free issue goods conserve every unit', () => {
  const rng = makeRng(28511);
  for (let j = 0; j < 20; j++) {
    const p = base();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) {
      const id = rng.pick(['bandage', 'key_vault', 'medkit', 'a9_fmj', 'a9_fmj']);
      put(p.stash, x, y, id, { n: 1 + Math.floor(rng() * 60), issued: rng() < .35 });
    }
    put(p.stash, 1, 4, 'helm_cap'); put(p.stash, 4, 5, 'ar_kestrel');
    if (j % 3 === 1) p.loadout.rig = null;
    if (j % 4 === 2) p.loadout.backpack = null;
    const bags = carryGrids(p), grids = bags.concat(p.stash);
    const units = () => {
      const t = {}, seen = new Set();
      for (const g of grids) for (const { it, x, y } of g.items) {
        assert.ok(!seen.has(it.u) && allowedIn(g, it) && canPlace(g, it, x, y, it));
        seen.add(it.u);
        const id = it.id + (it.issued ? ' free' : '');
        const n = it.n || 1;
        assert.ok(n > 0 && n <= (def(it).stack || 1));
        t[id] = (t[id] || 0) + n;
      }
      return t;
    };
    const expected = units();
    for (let k = 0; k < 20; k++) {
      const out = k % 2 === 0, from = out ? [p.stash] : bags;
      flow(p, out, from.flatMap(g => g.items.map(e => e.it)).filter(() => rng() < .55));
      assert.deepEqual(units(), expected);
    }
  }
});
