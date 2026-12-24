// node --test tests/party.test.mjs — several people in one raid: what every page must find the same
import test from 'node:test';
import assert from 'node:assert/strict';
import { allItems } from '../js/game/inventory.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { updateSupply } from '../js/raid/supply.js';

const start = (map, seed, o = {}) => { const p = newProfile(); p.flags.tutorial = false; p.level = 10; return new Raid({ mapDef: map, inv: beginRaid(p), profile: p, seed, ...o }); };
/** Things without their uids, which differ on every page. */
const things = (list) => list.map((it) => [it.id, it.n, it.d, it.q, it.ld?.a, it.ld?.n, JSON.stringify(it.p || null)].join('|'));
const gear = (a) => things(allItems([{ items: ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].filter((k) => a.inv[k]).map((k) => ({ it: a.inv[k] })) }, a.inv.pockets, { items: a.inv.carry.map((it) => ({ it })) }]));
const late = (r, n) => { for (let i = 0; i < n; i++) r.spawnAI(i % 3 ? 'stray' : 'rival', r.map.pxW / 2, r.map.pxH / 2, { role: i % 3 ? 'patrol' : 'rival' }); return r.actors.slice(-n); };

test('who comes later is the same man on every page, whatever has been rolled there until then', () => {
  for (const map of ['port', 'refinery', 'shipyard', 'cape']) {
    const a = start(map, 7), b = start(map, 7);
    a.actors.filter((x) => x.kind === 'ai').forEach((x, i) => assert.equal(x.n, i + 1, 'numbered in the order they came'));
    for (let i = 0; i < 1000; i++) { b.rng(); b.supplyRng(); }       // the shots, hits and searches of another player
    const x = late(a, 6), y = late(b, 6);
    for (let i = 0; i < 6; i++) {
      assert.equal(x[i].n, y[i].n); assert.equal(x[i].face, y[i].face);
      assert.deepEqual(gear(x[i]), gear(y[i]), map + ', arrival ' + (i + 1));
      a.kill(x[i], null); b.kill(y[i], null);
      assert.deepEqual(things(x[i].loot.items.map((e) => e.it)), things(y[i].loot.items.map((e) => e.it)), 'and so is what lies on him');
    }
    assert.ok(new Set(x.map((q) => gear(q).join())).size > 3, 'but not everybody is the same');
    const crate = (r) => { r.t = r.supplyDropAt; r.timeLeft = r.timeLimit - r.t; updateSupply(r, 1 / 30); return things(r.supplyDrop.container.grid.items.map((e) => e.it)); };
    assert.deepEqual(crate(a), crate(b), map + ': the supply crate holds the same, wherever it lands');
  }
});
