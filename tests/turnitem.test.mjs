// A card can turn something without holding it in the air. No detach, no pickup, no reordering.
import assert from 'node:assert/strict';
import test from 'node:test';
import { App } from '../js/core/app.js';
import { G } from '../js/core/state.js';
import { itemSize, newItem } from '../js/game/itemutil.js';
import { canPlace, makeGrid, place, rotateItem, usedCells } from '../js/game/inventory.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { newProfile } from '../js/game/profile.js';
import { actionsOf } from '../js/ui/invcard.js';
import { __invTest } from '../js/ui/invui.js';

const { Session } = __invTest;
App.toast = App.sfx = () => {};

test('rotation tries the current cell and the closest fit in either orientation, for every packing of a small grid', () => {
  for (const r of [0, 1]) for (let y = 0; y < 3 - r; y++) for (let x = 0; x < 2 + r; x++) {
    const cells = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]);
    const free = cells.filter(([u, v]) => !(x <= u && u < x + 2 - r && y <= v && v < y + 1 + r));
    for (let mask = 0; mask < 1 << free.length; mask++) {
      const g = makeGrid(3, 3, 'stash'), doc = newItem('v_docs');
      place(g, doc, x, y, r);
      const blocked = free.filter((_, i) => mask & 1 << i);
      for (const [u, v] of blocked) place(g, newItem('bandage'), u, v);
      const before = JSON.stringify(g), order = g.items.slice(), used = usedCells(g);
      const options = cells.filter(([a, b]) => a + r < 3 && b + 1 - r < 3 &&
        !blocked.some(([u, v]) => a <= u && u <= a + r && b <= v && v <= b + 1 - r));
      const distance = ([u, v]) => Math.abs(x - u) + Math.abs(y - v);
      options.sort((a, b) => distance(a) - distance(b));
      assert.equal(rotateItem(g, doc), !!options.length);
      if (!options.length) { assert.equal(JSON.stringify(g), before); continue; }
      assert.deepEqual([g.items[0].x, g.items[0].y], options[0]);
      assert.deepEqual(itemSize(doc), [1 + r, 2 - r]);
      assert.equal(usedCells(g), used);
      assert.ok(g.items.every((e, i) => e === order[i] && canPlace(g, e.it, e.x, e.y)));
    }
  }
});

test('an edge, a square, a stale card and a bag that is too short never lose items', () => {
  const g = makeGrid(5, 3), gun = newItem('ar_kestrel'), b = newItem('bandage');
  place(g, gun, 1, 1); place(g, b, 0, 0);
  const before = JSON.stringify(g);
  for (const it of [gun, b, { ...b }, newItem('v_docs')]) assert.equal(rotateItem(g, it), false);
  assert.equal(JSON.stringify(g), before);
  g.h = 4;
  assert.ok(rotateItem(g, gun));
  assert.deepEqual([g.items[0].x, g.items[0].y, ...itemSize(gun)], [1, 0, 2, 4]);
});

test('stash and backpack turns are saved once with the attachments, ammunition and rotated footprint intact', async (t) => {
  const p = G.profile = newProfile(), s = new Session('hub');
  const save = App.save; let saves = 0;
  App.save = () => saves++;
  t.after(() => { App.save = save; G.profile = null; });
  p.stats.raids = 7;
  const g = p.stash; g.items = [];
  const gun = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 7 } });
  gun.p = { mz: 'mz_m_hydrant' };
  place(g, gun, 0, 0);
  const parts = { ...gun.p }, rounds = { ...gun.ld };
  const choices = (it) => actionsOf(s, it, s.locate(it)).map((a) => a.a);
  assert.ok(!choices(p.loadout.secondary).includes('rotate'));
  assert.ok(choices(gun).includes('rotate'));
  assert.ok(s.turnItem(gun));
  assert.deepEqual([saves, ...itemSize(gun)], [1, 2, 4]);
  const doc = newItem('v_docs'), bag = p.loadout.backpack.g;
  bag.items = []; place(bag, doc, 0, 0);
  assert.ok(s.turnItem(doc));
  assert.equal(saves, 2);
  const result = readCopy(await writeCopy(p));
  assert.ok(result.ok, result.why);
  const loaded = result.p.stash.items.find((e) => e.it.id === gun.id).it;
  assert.deepEqual([loaded.r, { ...loaded.p }, loaded.ld], [1, parts, rounds]);
  assert.equal(result.p.loadout.backpack.g.items[0].it.r, 1);
  assert.ok(s.turnItem(gun));
  assert.deepEqual(itemSize(gun), [4, 2]);
  assert.equal(saves, 3);
});

test('turn a revealed item in a loot box while searching, preserving the order and the hidden entries', () => {
  const g = makeGrid(4, 4), a = newItem('v_docs'), b = newItem('surgkit');
  place(g, a, 0, 0); place(g, b, 1, 2);
  const s = new Session('raid'), obj = { grid: g, total: 2, revealed: 1 }, inv = newProfile().loadout;
  let changed = 0;
  s.raid = { player: { inv }, looting: { type: 'container', obj, grid: g }, revealedCount: () => 1, onInventoryChanged() { changed++; } };
  assert.ok(!s.turnItem(b));
  assert.ok(s.turnItem(a));
  assert.deepEqual(g.items.map((e) => e.it), [a, b]);
  assert.deepEqual([a.r, b.r || 0, obj.total, obj.revealed, changed], [1, 0, 2, 1, 1]);
  s.raid.player.heal = { it: a };
  assert.ok(!s.turnItem(a));
  s.raid.player.heal = null; s.raid.looting = null;
  assert.ok(!s.turnItem(a));
  assert.equal(changed, 1);
});

test('touch and pen stay on the same edge for several frames before scrolling', () => {
  const { edgeReady } = __invTest, bags = {}, loot = {};
  for (const type of ['touch', 'pen']) {
    const d = { type, x: 50, y: 40 };
    const step = (t, sc = bags, down = true) => edgeReady(d, sc, down, t);
    assert.equal(step(0), false);
    assert.equal(step(700), false); // no frames in between
    for (let ms = 730; ms <= 850; ms += 30) assert.equal(step(ms), false);
    d.x += 3; d.y -= 4; // small drift
    assert.equal(step(869), false);
    assert.equal(step(870), true);
    assert.equal(step(886), true);
    d.y += 18;
    assert.equal(step(900), false);
    for (let ms = 920; ms <= 1100; ms += 20) assert.equal(step(ms), false);
    assert.equal(step(1120), true);
    assert.equal(step(1140, loot), false);
    for (let ms = 1180; ms <= 1340; ms += 40) assert.equal(step(ms, loot), false);
    assert.equal(step(1360, loot, false), false); // other edge
    for (let ms = 1380; ms <= 1560; ms += 20) assert.equal(step(ms, loot, false), false);
    assert.equal(step(1580, loot, false), true);
  }
  const mouse = { type: 'mouse', x: 90, y: 12 };
  assert.equal(edgeReady(mouse, bags, false, 0), false);
  mouse.x += 30;
  assert.equal(edgeReady(mouse, bags, false, 219), false);
  assert.equal(edgeReady(mouse, bags, false, 220), true);
});
