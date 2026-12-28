import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TILE as T } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { clearAll, on } from '../js/core/events.js';
import { MAPS, DESTINATIONS } from '../js/data/maps.js';
import QUAY from '../js/data/cat/quay.js';
import { VAULTS, VAULT_BY_ID, vaultCells } from '../js/data/vaults.js';
import { PAGES } from '../js/data/dexpages.js';
import { ITEMS } from '../js/data/items.js';
import { RARITY_BY_TIER, RARES, TAGS, tagged } from '../js/data/pools.js';
import { dexCode } from '../js/game/dex.js';
import { newItem } from '../js/game/itemutil.js';
import { allItems, autoPlace, canPlace, makeGrid } from '../js/game/inventory.js';
import { newProfile } from '../js/game/profile.js';
import { keyFor, opens } from '../js/raid/lock.js';
import { Raid } from '../js/raid/raid.js';
import { stockVault, stockQuay, vaultRarity } from '../js/raid/vault.js';
import { searchable } from '../js/raid/container.js';
import { factRows } from '../js/ui/itemfacts.js';
import { sourcesOf } from '../js/ui/itemui.js';
import { GameMap } from '../js/world/map.js';
import { pages } from './copages.mjs';

const start = (id, seed = 13) => {
  const p = newProfile(); p.level = 10; p.flags.tutorial = false;
  const r = new Raid({ mapDef: MAPS[id], profile: p, inv: p.loadout, seed });
  r.actors = [r.player]; r.nextReinforce = r.supplyDropAt = Infinity;
  return r;
};
function stand(r, v, n = 3) {
  const p = r.player;
  p.x = (v.cx + v.dx * n + .5) * T; p.y = (v.cy + v.dy * n + .5) * T;
  p.vx = p.vy = 0;
  r.updateInteract();
}

test('12 independent, illustrated keys. No crossing card, old key, master key, other credential or worn key fits', () => {
  assert.deepEqual(PAGES['!019'], QUAY.map(d => dexCode(d.id)));
  assert.equal(createHash('sha256').update(PAGES['!019'].join('')).digest('hex'), 'b915dd1362c2983180e428a6d23161d224dbfbacc362b56f7b34cd645d531ccc');
  assert.equal(QUAY.length, 12);
  assert.equal(QUAY.filter(d => VAULT_BY_ID[d.vault].card).length, 4);
  const pool = JSON.stringify(TAGS.map(t => tagged(t)));
  for (const d of QUAY) {
    const v = VAULT_BY_ID[d.vault];
    assert.equal(v.key, d.id); assert.equal(d.uses, v.uses);
    assert.ok(!RARES.includes(d.id) && !pool.includes('"' + d.id + '"'));
    assert.equal(d.rarity, v.grade + 2); assert.equal(d.type, 'key');
    for (const other of Object.values(ITEMS).filter(d => d.type === 'key')) {
      assert.equal(opens(newItem(other.id), v.id), other === d, other.id + ' for ' + v.id);
    }
    assert.equal(opens(newItem(d.id, { q: 0 }), v.id), false);
    for (const lock of ['vault', 'port_01', 'any', '', null]) assert.equal(opens(newItem(d.id), lock), false);
    const facts = JSON.stringify(factRows(newItem(d.id)));
    for (const word of [v.zone, v.name, v.mark, '+' + v.points, v.uses + '回']) assert.ok(facts.includes(word), word);
    assert.ok(sourcesOf(d.id).map(x => x.text).join(' ').includes(MAPS[v.map].name));
  }
  assert.equal(new GameMap(DESTINATIONS.atoll).doors.length, 0);
});

for (const [id, rooms] of Object.entries(VAULTS)) {
  test(id + ': all three hulls cover water alone, accessible land side, one keyed entrance, closed walls and independent doors', () => {
    clearAll();
    const r = start(id), m = r.map;
    const changed = new Set();
    vaultCells(MAPS[id], (x, y, ch) => {
      const [, , w, h] = MAPS[id].core;
      assert.ok(x >= w || y >= h); assert.equal(MAPS[id].rows[y][x], '~');
      assert.equal(m.charAt(x, y), ch);
      changed.add(x + ',' + y);
    });
    assert.equal(changed.size, 75);
    assert.equal(r.locks.length, 36);
    assert.equal(m.doors.length, 4);
    const old = m.doors[0], bag = r.player.inv.backpack.g;
    bag.items = [];
    for (const key of ['key_vault', 'key_atoll', 'x_key_master']) assert.ok(autoPlace(bag, newItem(key)));
    assert.ok(autoPlace(bag, newItem(Object.values(ITEMS).find(d => d.pick).id)));
    for (const v of rooms) {
      const dr = m.doors[v.grade], c = r.containers.find(c => c.door === dr);
      assert.equal(dr.vault, v);
      assert.ok(c && !c.lock && !c.opened);
      assert.ok(!m.reachable(v.cx, v.cy) && !m.walkable(v.x, v.y));
      assert.ok(m.reachable(v.x + v.dx, v.y + v.dy));
      stand(r, v);
      assert.equal(r.interactTarget?.obj, dr, v.id);
      assert.ok(r.interactTarget.label.includes(v.mark));
      assert.equal(keyFor(r, v.id), null); assert.equal(r.interact(), false);
      assert.ok(!dr.open && !r.unlocking && !r.looting);
      // Even a stale action or a direct attempt at a hidden chest cannot bypass a door.
      r.interactTarget = { type: 'container', obj: c };
      assert.equal(r.interact(), false);
      r.openContainer(c); r.openLoot({ type: 'container', obj: c, grid: c.grid });
      assert.ok(!r.looting && !c.opened);
      const key = newItem(v.key, { q: v.card ? 1 : 2 });
      assert.ok(autoPlace(bag, key));
      stand(r, v); assert.ok(r.interact());
      assert.ok(dr.open && m.reachable(v.cx, v.cy) && !old.open);
      assert.equal(r.interact(), false, 'opening twice does not spend twice');
      if (v.card) assert.ok(!allItems([bag]).includes(key));
      else assert.equal(key.q, 1);
      stand(r, v, 0); assert.equal(r.interactTarget.obj, c); assert.ok(r.interact());
      assert.equal(r.looting.obj, c);
      r.closeLoot();
    }
    assert.ok(!old.open); assert.equal(keyFor(r, 'vault').id, 'key_vault');
  });

  test(id + ': only the local keys lie outside, same on a walk, never inside the room, corpse or sealed box', () => {
    const m = new GameMap(MAPS[id]);
    const dr = m.doors[1];
    const make = (kind, lock, inside) => {
      const grid = makeGrid(1, 1, 'loot');
      const v = dr.vault;
      assert.ok(autoPlace(grid, newItem('bandage')));
      return { ...searchable('outside', kind, '箱', inside ? v.cx : v.x + v.dx, inside ? v.cy : v.y + v.dy, grid, 1), lock };
    };
    const n = 100, a = Array.from({ length: n }, () => make('crate'));
    const blocked = [make('body'), make('crate', {}), make('crate', null, true)];
    const map = { id, doors: m.doors, containers: Array(n + blocked.length + rooms.length), reachable: m.reachable.bind(m) };
    const r = { map, trial: true, containers: [...a, ...blocked] };
    const round = seed => { r.containers.length = n + blocked.length; stockQuay(r, seed); };
    const snapshot = () => r.containers.map(c => c.grid.items.map(e => e.it.id));
    const preview = [], reset = () => { r.containers = [...a, ...blocked]; };
    r.containers = [...Array.from({ length: n }, () => make('crate')), ...blocked];
    for (let seed = 1; seed <= 20; seed++) { round(seed); preview.push(snapshot()); }
    for (const c of a) assert.equal(c.total, 1);
    assert.ok(preview[19].slice(0, n).some(goods => goods.length > 1));
    reset(); r.trial = false;
    for (let seed = 1; seed <= 1000; seed++) {
      round(seed);
      if (seed <= 20) assert.deepEqual(snapshot(), preview[seed - 1]);
    }
    for (const c of blocked) assert.equal(c.total, 1);
    const got = [0, 0, 0];
    for (const c of a) {
      assert.equal(c.total, c.grid.items.length);
      assert.equal(c.grid.items[0].it.id, 'bandage');
      for (const { it } of c.grid.items.slice(1)) {
        const v = VAULT_BY_ID[ITEMS[it.id].vault];
        assert.equal(v.map, id); assert.ok(c.orig.has(it.u)); got[v.grade - 1]++;
      }
    }
    for (const v of rooms) assert.ok(Math.abs(got[v.grade - 1] - n * 1000 * v.rate) < 85, got.join());
  });
}

test('tier-two shelf + exactly 1, 2 or 3 percentage points for rarity 4+, never guarantees a prize or adds 6 or 7', () => {
  assert.deepEqual(RARITY_BY_TIER[1], [47, 34, 14.6, 3.9, .5]);
  for (const v of VAULTS.port) {
    const counts = [0, 0, 0, 0, 0];
    for (let i = 0; i < 10000; i++) counts[vaultRarity((i + .5) / 10000, v) - 1]++;
    assert.deepEqual(counts, [4700 - 100 * v.grade, 3400, 1460, 390 + 100 * v.grade, 50]);
  }
  const rng = makeRng(9835);
  for (const vault of Object.values(VAULT_BY_ID)) for (let i = 0; i < 300; i++) {
    const { grid, total } = stockVault({ vault }, rng);
    assert.equal(total, 3 * vault.each); assert.ok(grid.h <= 8, 'no taller than other boxes');
    for (const { x, y, it } of grid.items) {
      const d = ITEMS[it.id];
      assert.ok(d && d.rarity <= 5 && d.rarity >= 1 && !d.story && !d.issue);
      assert.ok(canPlace(grid, it, x, y));
    }
  }
});

for (const n of [2, 3, 4]) test(n + ' pages: guest opens a floating vault, everybody sees it and nobody else pays', () => {
  const grade = n - 1, map = ['port', 'refinery', 'cape'][n - 2], v = VAULTS[map][grade - 1];
  const w = pages(n, { map, seed: 419, calm: true, kit(p, me) {
    if (me === n - 1) assert.ok(autoPlace(p.loadout.backpack.g, newItem(v.key)));
  } });
  try {
    for (const p of w.pages) stand(p.raid, v, p.me === n - 1 ? 3 : 4);
    w.run(1.2);
    const guest = w.pages[n - 1];
    w.page = guest; stand(guest.raid, v);
    assert.ok(guest.raid.interact()); w.page = null;
    assert.notEqual(w.until(() => w.pages.every(p => p.raid.map.doors[grade].open)), null);
    for (const p of w.pages) {
      const r = p.raid;
      assert.ok(r.map.reachable(v.cx, v.cy));
      assert.equal(r.map.doors.filter(d => d.open).length, 1);
      assert.equal(keyFor(r, v.id)?.q, p === guest ? v.uses - 1 : undefined);
      assert.deepEqual(w.log.filter(l => l.me === p.me && l.phase === 'vault').map(l => [l.a.seat, l.d]), p === guest ? [] : [[n - 1, r.map.doors[grade]]], 'and is told which one');
    }
  } finally { clearAll(); }
});

test('everybody has the same key, and all press in the same moment: the door takes one use in all, also of a key that was used up with it', () => {
  // press: who does so; spare: whose practised hand spares the use; left: what is in every bag once all have heard of each other
  for (const [map, grade, q, press, spare, left] of [
    ['port', 1, 6, [0, 1], [], [5, 6]], ['refinery', 2, 4, [0, 1, 2], [], [3, 4, 4]], ['cape', 3, 1, [0, 1, 2, 3], [], [0, 1, 1, 1]], ['shipyard', 3, 2, [1, 2], [], [2, 1, 2]],
    ['port', 3, 2, [2], [], [2, 2, 1]], ['port', 1, 6, [0, 1], [0], [6, 5]], ['refinery', 1, 1, [0, 1, 2], [0, 2], [1, 0, 1]],
  ]) {
    const v = VAULTS[map][grade - 1], says = [];
    const w = pages(left.length, { map, seed: 419, calm: true, kit(p) { const it = newItem(v.key); it.q = q; assert.ok(autoPlace(p.loadout.backpack.g, it)); } });
    const uses = () => w.pages.map((p) => keyFor(p.raid, v.id)?.q ?? 0), stay = () => { for (const p of w.pages) stand(p.raid, v, 3 + p.me * .15); };
    try {
      stay(); w.run(1.2); stay(); on('toast', ({ msg }) => { if (msg.includes('戻った')) says.push(msg); });
      for (const p of w.pages) {
        p.raid.player.sk.lock.keep = spare.includes(p.me) ? 1 : 0;
        if (press.includes(p.me)) { w.page = p; assert.ok(p.raid.interact()); w.page = null; }
      }
      const spent = left.map((n, me) => (press.includes(me) && !spare.includes(me) ? q - 1 : q));
      assert.deepEqual(uses(), spent); w.run(5);
      assert.deepEqual(uses(), left, map + ' ' + grade);
      assert.equal(says.length, left.filter((n, me) => n > spent[me]).length);
      for (const p of w.pages) assert.ok(p.raid.map.doors[grade].open && !p.raid.picked[v.key] && p.raid.ground.length === w.pages[0].raid.ground.length, 'and it is no find');
    } finally { clearAll(); }
  }
});
