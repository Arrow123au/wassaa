// One pickup into a fragmented grid. Verify the live inventory session as well as plan purity.
import test from 'node:test';
import assert from 'node:assert/strict';
import { App } from '../js/core/app.js';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { canPlace, findSpace, makeGrid, place, usedCells } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { makeRoom } from '../js/game/repack.js';
import { __invTest } from '../js/ui/invui.js';
import { actionsOf } from '../js/ui/invcard.js';

const { Session } = __invTest;
App.sfx = App.toast = () => {};
function session(id, g = makeGrid(5, 4, 'bp')) {
  const it = newItem(id), source = makeGrid(8, 7, 'loot');
  place(source, it, 0, 0);
  const inv = { backpack: newItem('bp_t_round', { g }), pouch: makeGrid(2, 2, 'pouch'), armor: newItem('x_t_scale') };
  const s = new Session('raid'), obj = { grid: source, total: 1, searched: true };
  let notified = 0;
  s.raid = { player: { inv }, looting: { type: 'container', grid: source, obj }, onInventoryChanged() { notified++; } };
  return { it, inv, s, source, obj, g, notifications: () => notified };
}
function fitted(g) {
  for (const e of g.items) assert.ok(canPlace(g, e.it, e.x, e.y), e.it.id);
  assert.equal(new Set(g.items.map((e) => e.it.u)).size, g.items.length);
}

test('two small finds leave 16 free cells but no 3×3; one explicit action takes the armor', () => {
  const { it, s, g, inv, source, obj, notifications } = session('x_t_scale');
  const first = newItem('x_t_hush'), next = newItem('x_t_fork');
  place(g, first, 0, 0); place(g, next, 2, 0);
  assert.equal(usedCells(g), 4);
  assert.equal(findSpace(g, it), null);
  const before = structuredClone({ source, inv });
  assert.equal(s.quickMove(it), false); // no silent pickup
  const plan = s.roomForLoot(it, s.locate(it));
  assert.equal(plan.grid, g);
  assert.equal(plan.changes.length, 1);
  const action = actionsOf(s, it, s.locate(it))[0];
  assert.equal(action.a, 'repack'); assert.equal(action.n, 'バッグ'); assert.equal(action.grid, g);
  assert.deepEqual({ source, inv }, before);
  assert.equal(s.repackLoot(it, action.grid), true);
  assert.equal(notifications(), 1);
  assert.equal(obj.total, 0);
  assert.equal(source.items.length, 0);
  assert.equal(usedCells(g), 13);
  assert.equal(g.items[0].it, first); assert.equal(g.items[1].it, next); assert.equal(g.items[2].it, it);
  assert.deepEqual(inv.pouch, before.inv.pouch);
  fitted(g);
  assert.equal(s.repackLoot(it, g), false);
  assert.equal(notifications(), 1);
});

test('an empty slot, an ordinary space in another grid or a top-up takes precedence', () => {
  const { it, s, inv, g } = session('x_t_scale');
  place(g, newItem('bandage'), 2, 2);
  assert.ok(s.roomForLoot(it, s.locate(it)));
  inv.armor = null;
  assert.equal(actionsOf(s, it, s.locate(it))[0].a, 'quick');
  inv.armor = newItem('x_t_scale');
  inv.rig = { g: makeGrid(4, 3, 'rig') };
  assert.equal(s.roomForLoot(it, s.locate(it)), null);
  assert.equal(s.quickMove(it), true); assert.equal(s.locate(it).grid, inv.rig.g);
  assert.equal(g.items[0].x, 2);
  const a = session('a9_fmj');
  place(a.g, newItem('a9_fmj', { n: 8 }), 0, 0);
  assert.equal(a.s.roomForLoot(a.it, a.s.locate(a.it)), null);
  assert.equal(a.s.quickMove(a.it), true);
  assert.equal(a.g.items[0].it.n, 9);
});

test('an unrevealed or removed item, a changed destination, or a filled bag cannot use the old action', () => {
  const { it, s, inv, g, obj, source, notifications } = session('x_t_comet', makeGrid(3, 3, 'bp'));
  place(g, newItem('bandage'), 1, 1);
  obj.searched = false; obj.revealed = 0;
  assert.equal(s.roomForLoot(it, s.locate(it)), null);
  assert.equal(s.repackLoot(it, g), false);
  obj.revealed = 1;
  assert.equal(s.roomForLoot(it, s.locate(it)).grid, g);
  inv.backpack.g = structuredClone(g);
  assert.equal(s.repackLoot(it, g), false);
  inv.backpack.g = g;
  const snap = structuredClone(g);
  source.items.length = 0;
  assert.equal(s.repackLoot(it, g), false);
  assert.deepEqual(g, snap);
  place(source, it, 0, 0);
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
    if (x !== 1 || y !== 1) place(g, newItem('j_bolts'), x, y);
  }
  const full = structuredClone(g);
  assert.equal(s.repackLoot(it, g), false);
  assert.deepEqual(g, full); assert.equal(source.items[0].it, it);
  assert.equal(notifications(), 0);
});

test('no lock moves while a medicine or throwable is in use; no safe or nested storage', () => {
  for (const [kind, id] of [['heal', 'bandage'], ['toss', 'th_frag_tin']]) {
    const { it, s, g } = session('x_t_comet', makeGrid(3, 3, 'bp'));
    const held = newItem(id);
    place(g, held, 1, 1);
    assert.ok(s.roomForLoot(it, s.locate(it)));
    s.raid.player[kind] = { it: held };
    assert.equal(s.roomForLoot(it, s.locate(it)), null);
    assert.equal(s.repackLoot(it, g), false);
    assert.equal(g.items[0].it, held);
    for (const k of ['pouch', 'stash', 'ground', 'loot']) assert.equal(makeRoom({ ...g, k }, it), null);
  }
  const bag = newItem('bp_t_round'), grid = makeGrid(5, 4, 'bp');
  place(grid, newItem('bandage'), 2, 1);
  assert.ok(makeRoom(grid, bag));
  assert.equal(makeRoom({ ...grid, k: 'rig' }, bag), null);
  place(bag.g, newItem('bandage'), 0, 0);
  assert.equal(makeRoom(grid, bag), null);
});

test('a rotated pickup in pockets preserves separate free and paid rounds, quantity and order', () => {
  const { it, inv, s } = session('x_t_fork');
  inv.backpack = null;
  const g = inv.pockets = makeGrid(4, 1, 'pockets');
  const free = newItem('a9_fmj', { n: 12, issued: true }), paid = newItem('a9_fmj', { n: 5 });
  place(g, free, 0, 0); place(g, paid, 2, 0);
  const p = s.roomForLoot(it, s.locate(it));
  assert.equal(p.label, 'ポケット');
  assert.ok(s.repackLoot(it, p.grid)); assert.equal(it.r, 1);
  assert.deepEqual(g.items.map((e) => e.it), [free, paid, it]);
  assert.equal(free.n, 12); assert.equal(paid.n, 5); assert.ok(free.issued); assert.ok(!paid.issued);
  fitted(g);
});

test('3,000 seeded layouts preserve every instance, attachment, round and stack, including failure paths', () => {
  const rng = makeRng(47106), values = Object.values(ITEMS);
  const dims = values.filter((d) => d.type === 'backpack').map((d) => d.grid);
  const kit = values.filter((d) => d.w * d.h <= 6 && !d.grid);
  const targets = values.filter((d) => d.w * d.h > 1 && ['valuable', 'part', 'med', 'armor'].includes(d.type));
  const flat = (it) => { const copy = { ...it }; delete copy.r; return copy; };
  let offered = 0, refused = 0;
  for (let i = 0; i < 3000; i++) {
    const [w, h] = rng.pick(dims);
    const { s, it, g, inv, source } = session(rng.pick(targets).id, makeGrid(w, h, 'bp'));
    if (i % 2) it.r = 1;
    const count = rng.int(2, Math.max(3, w * h - 2));
    for (let j = 0; j < count; j++) {
      const d = rng.pick(kit);
      const a = newItem(d.id, { n: rng.int(1, d.stack || 1), issued: j % 3 === 0 });
      if (d.type === 'weapon') {
        a.ld = { a: values.find((v) => v.type === 'ammo' && v.caliber === d.caliber).id, n: 2, i: 1 };
        a.p = { mz: 'x_t_hush' };
      }
      const x = rng.int(0, w - 1), y = rng.int(0, h - 1), r = rng.int(0, 1);
      if (canPlace(g, a, x, y, null, r)) place(g, a, x, y, r);
    }
    const items = [...g.items.map((e) => e.it), it], before = JSON.stringify({ inv, source });
    const snap = structuredClone(items.map(flat));
    const plan = s.roomForLoot(it, s.locate(it));
    assert.equal(JSON.stringify({ inv, source }), before);
    if (!plan) {
      refused++;
      assert.equal(s.repackLoot(it, g), false);
      assert.equal(JSON.stringify({ inv, source }), before);
      continue;
    }
    offered++;
    assert.equal(findSpace(g, it), null);
    assert.ok(s.repackLoot(it, g));
    assert.equal(source.items.length, 0);
    assert.equal(g.items.length, items.length);
    g.items.forEach((e, k) => assert.equal(e.it, items[k]));
    assert.deepEqual(g.items.map((e) => flat(e.it)), snap);
    fitted(g);
  }
  assert.ok(offered > 200 && refused > 200, offered + '/' + refused);
});
