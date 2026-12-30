import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGrid, place, canPlace, usedCells, countItem } from '../js/game/inventory.js';
import { itemSize, newItem, def } from '../js/game/itemutil.js';
import { planTidy } from '../js/game/tidy.js';
import { kindRank } from '../js/ui/invlist.js';

function add(g, id, x, y, args) {
  const it = newItem(id, args);
  assert.ok(canPlace(g, it, x, y));
  place(g, it, x, y);
  return it;
}
const snapshot = g => structuredClone(g);
const ammo = (g, issued) => g.items.reduce((s, e) =>
  s + (e.it.id === 'a9_fmj' && !!e.it.issued === issued ? e.it.n : 0), 0);
function check(g) {
  const seen = new Set();
  for (const { it, x, y } of g.items) {
    assert.ok(canPlace(g, it, x, y), it.id);
    assert.ok(!seen.has(it.u)); seen.add(it.u);
    if (def(it).stack) assert.ok(it.n >= 1 && it.n <= def(it).stack);
  }
}

test('preview is read-only, can turn a gun, and one undo restores each original instance and its order', () => {
  const g = makeGrid(10, 40, 'stash');
  const pistol = add(g, 'pistol_hound', 7, 32, { r: 1, d: 42, ld: { a: 'a9_fmj', n: 9, i: 2 } });
  add(g, 'a9_fmj', 1, 14, { n: 19 });
  add(g, 'a9_fmj', 2, 21, { n: 28 });
  const before = snapshot(g), refs = g.items.map(e => e.it);
  const q = planTidy(g);
  assert.deepEqual(g, before);
  assert.equal(q.before.rows, 6); assert.equal(q.after.rows, 39);
  assert.equal(q.before.free + 1, q.after.free);
  assert.ok(q.changed && q.joined === 1);
  const undo = q.apply(g);
  assert.equal(q.apply(g), null);
  assert.equal(g.items.length, 2);
  assert.equal(g.items[0].it, pistol);
  assert.ok(!pistol.r); assert.deepEqual(pistol.ld, { a: 'a9_fmj', n: 9, i: 2 });
  assert.equal(countItem([g], 'a9_fmj'), 47);
  check(g);
  assert.ok(undo.valid(g) && undo.restore(g));
  assert.deepEqual(g, before);
  for (let i = 0; i < refs.length; i++) assert.equal(g.items[i].it, refs[i]);
  assert.equal(undo.restore(g), false);
  assert.equal(q.apply(g), null);
});

test('reserved rows keep empty places, partly filled stacks and entire bags crossing the line', () => {
  const g = makeGrid(10, 40, 'stash');
  const bag = add(g, 'bp_day', 1, 0);
  const key = add(bag.g, 'key_atoll', 1, 0);
  add(bag.g, 'a9_fmj', 2, 1, { n: 3 });
  const held = add(g, 'a9_fmj', 5, 1, { n: 30 });
  add(g, 'ar_kestrel', 0, 9, { d: 37, ld: { a: 'a556_fmj', n: 22 } });
  add(g, 'a9_fmj', 1, 15, { n: 20 });
  add(g, 'a9_fmj', 4, 16, { n: 40 });
  const saved = snapshot(g);
  for (const mode of ['kind', 'stack', 'space']) {
    const q = planTidy(g, mode, 2, kindRank);
    const undo = q.apply(g);
    assert.ok(undo);
    assert.deepEqual(g.items.slice(0, 2), saved.items.slice(0, 2));
    assert.ok(g.items.slice(2).every(e => e.y >= 2));
    assert.equal(held.n, 30); assert.equal(bag.g.items[0].it, key);
    assert.equal(countItem([g], 'a9_fmj'), 93); check(g);
    assert.ok(undo.restore(g)); assert.deepEqual(g, saved);
  }
});

test('stacks never mix issued goods or extra data, and only like stacks move into each other', () => {
  const g = makeGrid(10, 40, 'stash');
  const a = add(g, 'a9_fmj', 0, 3, { n: 45 });
  const b = add(g, 'a9_fmj', 2, 3, { n: 38 });
  const c = add(g, 'a9_fmj', 5, 3, { n: 14, issued: true });
  add(g, 'a9_fmj', 0, 6, { n: 37, issued: true });
  const extra = add(g, 'a9_fmj', 5, 7, { n: 4 }); extra.future = true;
  add(g, 'a556_fmj', 3, 9, { n: 16 });
  const before = snapshot(g);
  const undo = planTidy(g, 'stack').apply(g);
  assert.deepEqual([a.n, b.n, c.n, extra.n], [60, 23, 51, 4]);
  assert.equal(ammo(g, true), 51); assert.equal(ammo(g, false), 87);
  for (const { it, x, y } of g.items) {
    const old = before.items.find(e => e.it.u === it.u);
    assert.deepEqual([x, y, it.r], [old.x, old.y, old.it.r]);
  }
  assert.equal(planTidy(g, 'stack').changed, false);
  assert.ok(undo.restore(g)); assert.deepEqual(g, before);
});

test('stale previews and stale undos cannot overwrite a move, a replaced save, a consumed item or a change inside a bag', () => {
  const mutations = [
    g => { g.items[0].x++; },
    g => { g.items[1].it.n--; },
    g => { g.items[0].it.g.items[0].it.n--; },
    g => { g.items[0].it = snapshot(g.items[0].it); },
    g => { g.items.pop(); },
    g => { g.h += 10; },
  ];
  for (const mutate of mutations) for (const stage of ['apply', 'restore']) {
    const g = makeGrid(10, 40, 'stash');
    const bag = add(g, 'bp_day', 0, 5);
    add(bag.g, 'a9_fmj', 1, 0, { n: 8 });
    add(g, 'a9_fmj', 2, 8, { n: 16 });
    add(g, 'a9_fmj', 5, 7, { n: 17 });
    const q = planTidy(g);
    assert.equal(q.apply(snapshot(g)), null);
    const undo = stage === 'restore' ? q.apply(g) : null;
    mutate(g);
    const changed = snapshot(g);
    if (undo) { assert.ok(!undo.valid(g)); assert.equal(undo.restore(g), false); }
    else assert.equal(q.apply(g), null);
    assert.deepEqual(g, changed);
  }
});

test('category order follows the catalogue and a full store cannot lose an item', () => {
  const g = makeGrid(10, 80, 'stash');
  for (let x = 0; x < 10; x++) add(g, x % 2 ? 'a9_fmj' : 'bandage', x, 0, { n: 60 });
  const q = planTidy(g, 'kind', 0, kindRank);
  assert.ok(q.apply(g));
  const ranks = g.items.slice().sort((a, b) => a.x - b.x).map(e => kindRank(def(e.it)));
  assert.deepEqual(ranks, ranks.slice().sort((a, b) => a - b));
  for (let y = 1; y < 80; y++) for (let x = 0; x < 10; x++) add(g, 'j_bolts', x, y);
  const before = snapshot(g);
  assert.equal(planTidy(g).changed, false);
  assert.equal(planTidy(g, 'stack').apply(g), null);
  assert.deepEqual(g, before);
  assert.equal(usedCells(g), 800);
});

test('invalid grids, a raid bag, empty and entirely protected shelves cannot be applied', () => {
  for (const k of ['pouch', 'bp', 'loot', 'pockets', 'rig']) assert.equal(planTidy(makeGrid(10, 40, k)), null);
  const g = makeGrid(10, 40, 'stash');
  assert.equal(planTidy(g).changed, false);
  assert.equal(planTidy(g, 'space', -1), null);
  assert.equal(planTidy(g, 'bad'), null);
  add(g, 'j_bolts', 1, 3);
  assert.equal(planTidy(g, 'space', 40).apply(g), null);
  g.items.push({ ...g.items[0] });
  assert.equal(planTidy(g), null);
  g.items.pop(); g.items[0].x = 10;
  assert.equal(planTidy(g), null);
});

test('a varied stash keeps counts, unique copies and reference identity through all three strategies', () => {
  let seed = 761;
  const pick = n => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) % n);
  const ids = ['a9_fmj', 'ar_kestrel', 'a556_fmj', 'bandage', 'pistol_hound', 'vest_plate', 'rig_chest', 'bp_day'];
  for (let t = 0; t < 40; t++) {
    const g = makeGrid(10, 8 + pick(13), 'stash');
    for (let i = 0; i < 180; i++) {
      const id = ids[pick(803) % ids.length], it = newItem(id, { n: 1 + pick(60), r: pick(7) < 2, issued: !pick(4) });
      const x = pick(10), y = pick(g.h);
      if (canPlace(g, it, x, y)) place(g, it, x, y);
    }
    const before = snapshot(g), refs = g.items.map(e => e.it), keep = pick(4);
    for (const mode of ['space', 'kind', 'stack']) {
      const q = planTidy(g, mode, keep, kindRank);
      if (mode === 'space') assert.ok(q.after.rows >= q.before.rows);
      const undo = q.apply(g);
      if (undo) {
        check(g);
        for (const id of ids) assert.equal(countItem([g], id), countItem([before], id));
        for (const free of [true, false]) assert.equal(ammo(g, free), ammo(before, free));
        assert.equal(q.after.free, g.w * g.h - usedCells(g));
        for (const e of g.items) {
          const old = before.items[refs.indexOf(e.it)];
          assert.ok(old);
          if (old.y < keep || mode === 'stack') assert.deepEqual([e.x, e.y, ...itemSize(e.it)], [old.x, old.y, ...itemSize(old.it)]);
          else assert.ok(e.y >= keep);
        }
        assert.ok(undo.restore(g));
      }
      assert.deepEqual(g, before);
    }
  }
});
