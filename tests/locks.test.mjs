// Locked containers (js/data/locks.js, js/raid/lock.js): the table fits the maps, keys, tools and brute force, and what lies inside.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOISE, TILE } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { LOCKS, LOCK_BY_ID } from '../js/data/locks.js';
import { MAPS } from '../js/data/maps.js';
import { autoPlace, countItem, makeGrid, removeItem } from '../js/game/inventory.js';
import { itemValue, newItem } from '../js/game/itemutil.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { FORCE_TIME, isLocked, KEY_TIME, lockLabel, lockWay } from '../js/raid/lock.js';
import { Raid } from '../js/raid/raid.js';

const DT = 1 / 60;
function start(map = 'port', { seed = 4, bag = [], profile } = {}) {
  clearAll();
  const p = profile || newProfile();
  beginRaid(p);
  p.loadout.backpack.g = makeGrid(6, 8, 'bp');
  for (const it of bag) assert.ok(autoPlace(p.loadout.backpack.g, it));
  const r = new Raid({ mapDef: MAPS[map], inv: p.loadout, seed, profile: p, dev: { god: true } });
  r.actors = [r.player]; r.nextReinforce = Infinity; r.supplyDropAt = Infinity;     // nobody disturbs
  return r;
}
const run = (r, s) => { for (let i = 0; i < Math.round(s / DT); i++) r.update(DT, null); };
const box = (r, id) => r.containers.find((c) => c.lock && c.lock.id === id);
/** Stand in front of a container so that it is what the button would touch. */
function reach(r, c) {
  for (const [x, y] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    if (!r.map.walkable(c.tx + x, c.ty + y)) continue;
    r.player.x = c.x + x * TILE; r.player.y = c.y + y * TILE; r.player.vx = r.player.vy = 0;
    r.updateInteract();
    if (r.interactTarget && r.interactTarget.obj === c) return true;
  }
  return false;
}
/** The first locked container the runner can stand at, without vault doors in the way. */
const any = (r, pred = () => true) => { const c = r.containers.find((o) => isLocked(o) && pred(o) && reach(r, o)); assert.ok(c); reach(r, c); return c; };
const keyOf = (id) => Object.values(ITEMS).filter((d) => d.type === 'key' && d.lock === id);

test('the table: 36 sites on every map, each the container the row names, each with exactly one key', () => {
  for (const map in MAPS) {
    const rows = LOCKS[map], r = start(map);
    assert.equal(rows.length, 36, map);
    assert.equal(new Set(rows.map((l) => l[0])).size, 36);
    for (const [id, x, y, tier, , name] of rows) {
      const c = r.containers.find((o) => o.tx === x && o.ty === y);
      assert.ok(c, id + ': nothing stands there');
      assert.deepEqual([c.name, c.lock.id, c.tier, isLocked(c)], [name, id, tier, true], id);
      const keys = keyOf(id);
      assert.equal(keys.length, 1, id + ': keys ' + keys.map((d) => d.id));
      assert.ok(keys[0].uses >= 1 && keys[0].desc, id);
      assert.equal(LOCK_BY_ID[id].map, map);
    }
    assert.equal(r.containers.filter(isLocked).length, 36, map + ': only what the table lists');
  }
  for (const d of Object.values(ITEMS)) if (d.type === 'key' && d.lock && d.lock !== 'any') assert.ok(LOCK_BY_ID[d.lock], d.id + ' opens nothing');
});

test('its own key opens it quickly and without a sound far off; the last use breaks the key', () => {
  const probe = start('port'), id = any(probe).lock.id, key = keyOf(id)[0];
  const r = start('port', { bag: [newItem(key.id, { q: 2 })] }), c = box(r, id), log = [];
  on('unlock', (e) => log.push(e.phase + ':' + e.way));
  assert.ok(reach(r, c));
  assert.equal(r.interactTarget.label, c.name + 'を鍵で開ける');
  assert.ok(r.interact());
  assert.equal(r.unlocking.way, 'key');
  run(r, KEY_TIME - 0.1);
  assert.ok(isLocked(c) && !r.looting);
  r.noises.length = 0;
  run(r, 0.2);
  assert.ok(!isLocked(c) && c.lock.open);
  assert.equal(r.looting.obj, c, 'opens at once');
  assert.ok(r.noises.every((n) => n.r <= 3 * TILE), 'a key makes no noise');
  assert.deepEqual(log, ['start:key', 'done:key']);
  assert.deepEqual([r.stats.unlocked, r.stats.keyed], [1, 1]);
  const left = r.player.inv.backpack.g.items.find((e) => e.it.id === key.id);
  assert.equal(left.it.q, 1);
  // the last use
  c.lock.open = false; r.closeLoot(); r.updateInteract();
  assert.ok(r.interact());
  run(r, KEY_TIME + 0.1);
  assert.equal(countItem([r.player.inv.backpack.g], key.id), 0, 'worn out');
});

test('a foreign key and the vault card are of no use; a master key opens everything, his own key goes first', () => {
  const probe = start('port'), id = any(probe).lock.id, other = LOCKS.port.find((l) => l[0] !== id)[0];
  let r = start('port', { bag: [newItem(keyOf(other)[0].id), newItem('key_vault')] });
  assert.equal(lockWay(r, box(r, id)).way, 'force');
  const master = Object.values(ITEMS).find((d) => d.type === 'key' && d.lock === 'any');
  r = start('port', { bag: [newItem(master.id), newItem(keyOf(id)[0].id)] });
  assert.equal(lockWay(r, box(r, id)).it.id, keyOf(id)[0].id);
  assert.equal(lockWay(r, box(r, other)).it.id, master.id);
});

test('brute force takes nine seconds and is heard far away; walking off keeps what is done', () => {
  const r = start('refinery'), c = any(r), log = [];
  on('unlock', (e) => log.push(e.phase));
  assert.match(lockLabel(r, c), /こじ開ける（9秒・大きな音）/);
  assert.ok(r.interact());
  let loud = 0;
  for (let i = 0; i < 4 / DT; i++) { r.update(DT, null); loud = Math.max(loud, ...r.noises.filter((n) => n.kind === 'force').map((n) => n.r), 0); }
  assert.equal(loud, NOISE.force);
  assert.ok(NOISE.force >= 20 * TILE, 'heard across the yard: ' + NOISE.force);
  r.player.x += 14;                                          // a step away
  run(r, 0.1);
  assert.equal(r.unlocking, null);
  assert.ok(isLocked(c) && Math.abs(c.lock.share - 4 / FORCE_TIME) < 0.02, 'share ' + c.lock.share);
  assert.ok(reach(r, c));
  assert.ok(Math.abs(lockWay(r, c).need - (FORCE_TIME - 4)) < 0.2);
  assert.ok(r.interact());
  run(r, 2);
  r.interact();                                              // the button again: stop
  assert.equal(r.unlocking, null);
  r.updateInteract();
  assert.ok(r.interact());
  run(r, FORCE_TIME - 6 + 0.2);
  assert.ok(!isLocked(c) && r.looting.obj === c);
  assert.deepEqual([log[0], log.at(-1)], ['start', 'done']);
  assert.ok(log.filter((x) => x === 'tick').length >= 8 && log.filter((x) => x === 'cancel').length === 2, log.join(' '));
});

test('a lock tool: faster and quieter than force, one use per lock, the quickest first', () => {
  const picks = Object.values(ITEMS).filter((d) => d.pick);
  assert.ok(picks.length >= 5, 'tools for locks: ' + picks.length);
  for (const d of picks) assert.ok(d.t < FORCE_TIME && (d.noi ?? 50) < 100, d.id);
  const [slow, fast] = [picks.reduce((a, b) => (a.t > b.t ? a : b)), picks.reduce((a, b) => (a.t < b.t ? a : b))];
  const r = start('shipyard', { bag: [newItem(slow.id), newItem(fast.id)] }), c = any(r), w = lockWay(r, c);
  assert.deepEqual([w.way, w.it.id, w.need, w.noise], ['pick', fast.id, fast.t, NOISE.force * (fast.noi ?? 50) / 100]);
  assert.ok(r.interact());
  run(r, fast.t + 0.1);
  assert.ok(!isLocked(c));
  const left = r.player.inv.backpack.g.items.find((e) => e.it.id === fast.id);
  assert.equal(left ? left.it.q : 0, (fast.uses || 1) - 1);
});

test('shooting, reloading, healing, running or putting the tool away stops the work', () => {
  const lay = (r) => { const it = r.unlocking.it; removeItem(r.player.inv.backpack.g, it); r.dropItem(it, r.player.x, r.player.y); r.onInventoryChanged(); };
  for (const f of [lay, (r) => { r.player.fireCd = 0.1; }, (r) => { r.player.reload = { t: 0, total: 9 }; }, (r) => { r.player.heal = { t: 0, total: 9, it: newItem('bandage') }; }]) {
    const r = start('port', { bag: f === lay ? [newItem(Object.values(ITEMS).find((d) => d.pick && d.t > 1).id)] : [] }), c = any(r);
    assert.ok(r.interact());
    run(r, 0.5);
    assert.equal(r.unlocking.c, c);
    f(r);
    r.update(DT, null);
    assert.equal(r.unlocking, null);
    assert.ok(isLocked(c));
  }
});

test('a lock is worth the trouble: locked containers hold at least twice as much as open ones of their map', () => {
  for (const map in MAPS) {
    let locked = [0, 0], open = [0, 0];
    for (let seed = 1; seed <= 14; seed++) {
      for (const c of start(map, { seed }).containers) {
        const v = c.grid.items.reduce((s, e) => s + itemValue(e.it), 0), t = isLocked(c) ? locked : open;
        t[0] += v; t[1]++;
      }
    }
    const [l, o] = [locked[0] / locked[1], open[0] / open[1]];
    assert.ok(l > o * 2, map + ': locked ' + Math.round(l) + ', open ' + Math.round(o));
  }
});

test('a rumour is true: the 幻 item lies in the container it names, and only on that map', () => {
  const id = Object.values(ITEMS).find((d) => d.rarity === 6 && d.w * d.h === 1 && !d.map && d.type !== 'key').id;
  for (const [map, lock] of [['port', 'port_19'], ['refinery', 'refinery_05']]) {
    const p = newProfile();
    p.rumor = { id, map, lock, until: 3 };
    const r = start(map, { profile: p });
    assert.ok(box(r, lock).grid.items.some((e) => e.it.id === id), map);
    const away = start(map === 'port' ? 'shipyard' : 'port', { profile: p, seed: 9 });
    assert.ok(!away.containers.some((c) => c.grid.items.some((e) => e.it.id === id)), 'somewhere else as well');
  }
});

test('a bulky rumour kept from 0.8 is searchable even at a lock smaller than the item', () => {
  for (const [id, lock] of [['x_bp_sail', 'port_19'], ['x_ikkaku', 'port_12'], ['x_fresnel', 'port_12']]) {
    const p = newProfile();
    p.rumor = { id, map: 'port', lock, until: 3 };
    const raid = start('port', { profile: p }), c = box(raid, lock);
    const e = c.grid.items.find((e) => e.it.id === id);
    assert.ok(e && c.orig.has(e.it.u), id);
    assert.equal(c.total, c.grid.items.length);
    assert.deepEqual(c.orig, new Set(c.grid.items.map((e) => e.it.u)));
    assert.equal(raid.revealedCount(c), 0);
    assert.ok(isLocked(c) && !c.searched);
  }
});
