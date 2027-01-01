// What actually reaches the map, after the normal rolls, packing and regional extras.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { clearAll } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { LEGEND, ROUTE, TOP_EVERY, topOdds } from '../js/data/finds.js';
import { DESTINATIONS, MAPS } from '../js/data/maps.js';
import { GameMap } from '../js/world/map.js';
import { applyRaidResult, beginRaid, newProfile, sellPrice } from '../js/game/profile.js';
import { autoPlace, canPlace, makeGrid, removeItem } from '../js/game/inventory.js';
import { def, itemValue, newItem } from '../js/game/itemutil.js';
import { kitOnly } from '../js/game/pouch.js';
import { looseFind, prizes, stockDistrict } from '../js/raid/fieldstock.js';
import { lockAt } from '../js/raid/lock.js';
import { Raid } from '../js/raid/raid.js';

const maps = ['port', 'refinery', 'shipyard', 'cape'];
const slip = it => !!def(it).slip || !!def(it).casket || def(it).type === 'charm';   // laid beside the rest, from a draw of its own
const regular = it => !def(it).story && !slip(it);
const legendary = it => def(it).rarity === 5 && regular(it);
const contents = c => c.grid.items.map(e => e.it);

for (const id of [...maps, 'atoll']) {
  test(id + ': one independent draw per box, as often as the departure screen says', t => {
    t.after(clearAll);
    const mapDef = DESTINATIONS[id], map = new GameMap(mapDef), lockOf = c => lockAt(id, c.tx, c.ty);
    const boxes = map.containers.filter(c => !c.vault).map(c => ({ ...c, tier: map.tierAt(c.tx, c.ty), lock: lockOf(c) }));
    const kind = c => (c.tier === 3 ? 'red' : 'plain') + (c.lock ? ' locked' : ''), share = {}, samples = new Map(), n = 12000;
    for (const c of boxes) (share[kind(c)] ||= { n: 0, 6: 0, 5: 0 }).n += n;
    let pairs = 0;
    for (let seed = 1; seed <= n; seed++) {
      const won = prizes(map, boxes, seed);
      for (const [c, rank] of won) {
        assert.ok(rank === 5 || rank === 6);
        share[kind(c)][rank]++;
        if (!samples.has(kind(c) + rank)) samples.set(kind(c) + rank, seed);
      }
      pairs += won.size > 1;
    }
    assert.ok(pairs > 0, 'one find does not rule out the next');
    assert.deepEqual([...prizes(map, boxes, 7)].map(([c, r]) => [c.tx, c.ty, r]), [...prizes(map, [...boxes].reverse(), 7)].reverse().map(([c, r]) => [c.tx, c.ty, r]), 'by its tile, whatever the order');
    // somebody who opens six boxes on red ground and eight others; somebody who keeps to ordinary ground
    const p = (k, r) => share[k][r] / share[k].n, way = (red, plain) => 1 / (1 - (1 - p('red', 6)) ** red * (1 - p('plain', 6)) ** plain);
    const odds = topOdds(id), all = ROUTE.red + ROUTE.plain;
    assert.deepEqual(odds, TOP_EVERY[id]);
    assert.ok(Math.abs(way(ROUTE.red, ROUTE.plain) / odds.red - 1) < 0.1, id + ' red ' + way(ROUTE.red, ROUTE.plain));
    assert.ok(Math.abs(way(0, all) / odds.plain - 1) < 0.25, id + ' ordinary ' + way(0, all));
    assert.ok(Math.abs(p('red', 5) / p('red', 6) / LEGEND - 1) < 0.15, 'twice as many of rank 5');
    for (const k of ['red', 'plain']) if (share[k + ' locked']) assert.ok(p(k + ' locked', 6) > p(k, 6) * 1.5, 'a lock is worth its tool');

    // Check the actual winners in live raids, including cases where the original box was full.
    for (const seed of new Set([1, ...samples.values()])) {
      const r = new Raid({ mapDef, seed });
      const fixed = r.containers.slice(0, boxes.length);
      const won = prizes(r.map, fixed, seed);
      for (const c of fixed) {
        const its = contents(c);
        assert.ok(its.length && !c.searched && c.total === its.length);
        assert.deepEqual(c.orig, new Set(its.map(it => it.u)));
        assert.equal(its.filter(legendary).length, Number(won.get(c) === 5));
        assert.equal(its.filter(it => def(it).rarity === 6 && !def(it).entry).length, Number(won.get(c) === 6));   // the card for the crossing is a ticket, drawn apart
        for (const { it, x, y } of c.grid.items) {
          assert.ok(canPlace(c.grid, it, x, y, it));
          assert.ok(!it.p || Object.values(it.p).every(k => def(k).rarity < 5));
        }
        if (c.kind === 'weapon') {
          const guns = its.filter(it => def(it).type === 'weapon');
          assert.ok(guns.length);
          for (const gun of guns) assert.ok(its.some(it => def(it).type === 'ammo' && def(it).caliber === def(gun).caliber));
        }
        if (!c.lock && c.tier < 3 && ['crate', 'tool', 'file'].includes(c.kind)
            && Math.hypot(c.x - r.start[0], c.y - r.start[1]) < 22 * TILE) {
          for (const it of its.filter(regular)) assert.ok(won.has(c) || ((def(it).rarity <= 2 || def(it).type === 'ammo') && itemValue(it) < 5000), it.id);
        }
      }
      assert.ok(!r.ground.flatMap(contents).some(legendary));
    }
  });
}

test('a loose find, a second search or a fitted part cannot bypass the draw of the box', () => {
  const raid = { map: { id: 'cape' }, start: [0, 0] }, rng = makeRng(127);
  for (const tier of [1, 2, 3]) {
    const c = { kind: 'crate', x: 88 * TILE, y: 70 * TILE, tier };
    const bonus = looseFind(raid, c, newItem('v_goldbar'), rng);
    assert.ok(!legendary(bonus) && !def(bonus).missing);
    const gun = newItem('smg_wasp', { p: { mag: 'mag_t_wsp_grit' } });
    assert.equal(def(gun.p.mag).rarity, 5);
    assert.notEqual(looseFind(raid, c, gun, rng), gun);
  }
});

test('an inland box can pay for a return trip with ordinary cargo, never at the landing or by replacing a find', () => {
  const share = [], n = 400;
  for (const id of maps) {
    const map = { id, def: {}, w: 125, zoneAt: () => null };
    let inland = 0, locked = 0;
    const precious = {};
    for (let seed = 1; seed <= n; seed++) {
      const site = (tx, lock = null, kind = 'crate') => {
        const grid = makeGrid(5, 3);
        const old = newItem('j_bolts');
        assert.ok(autoPlace(grid, old));
        return { grid, lock, kind, tx, ty: 5, x: tx * TILE, y: 5 * TILE, tier: 1, old };
      };
      const sites = [site(12), site(37), site(38), site(25, { id: 'lock' }), site(51, null, 'med')];
      const won = prizes(map, sites, seed);
      stockDistrict({ seed, map, containers: sites, start: [0, 5 * TILE], ground: [] });
      for (const c of sites) {
        if (won.has(c)) continue;                                                       // a 幻 or 伝説級 of its own draw is another matter
        const items = contents(c);
        assert.ok(items.includes(c.old));
        assert.equal(new Set(items.map(it => it.id)).size, items.length);
        const additions = items.filter(it => it !== c.old && !slip(it));
        if (c.lock) locked += additions.length;
        else if (c.tx === 38) inland += additions.length;
        else assert.equal(additions.length, 0);
        const choice = additions.filter(it => def(it).rarity === 4);
        assert.ok(choice.length <= 1, id);                                             // one precious good of the shore at most
        precious[c.lock ? 'lock' : c.tx] = (precious[c.lock ? 'lock' : c.tx] || 0) + choice.length;
        for (const it of additions) {
          const d = def(it);
          assert.ok(!d.map && !d.story && !d.issue);
          assert.ok(d.w * d.h <= 2, it.id);
          if (d.rarity !== 4) assert.ok(d.rarity <= 3 && d.value / (d.w * d.h) >= 2600 && d.value / (d.w * d.h) <= 7400, it.id);
        }
      }
    }
    assert.ok(inland >= n * 0.15 && inland <= n * 5, id + ' ' + inland);
    assert.ok(locked >= n && locked <= n * 5, id);
    share.push(precious[38] / n);
    assert.ok(!precious[12] && !precious[51], id);                                         // none at the landing, none among the medicines
  }
  assert.ok(share[0] < share[1] && share[1] < share[2] && share[2] < share[3], share.join());     // the more, the harder the shore
});

test('the way inland pays, the more the harder the shore; the landing and the draw of the legendary do not', t => {
  t.after(clearAll);
  const per = {};
  for (const id of maps) {
    const sum = { near: 0, mid: 0, deep: 0 }, n = { near: 0, mid: 0, deep: 0 }, count = new GameMap(MAPS[id]).containers.filter(c => !c.vault).length;   // the shelves of a vault are not part of it
    for (let seed = 1; seed <= 12; seed++) {
      const r = new Raid({ mapDef: MAPS[id], seed }), boxes = r.containers.slice(0, count), won = prizes(r.map, boxes, seed);
      for (const c of boxes) {
        const its = contents(c), away = Math.hypot(c.x - r.start[0], c.y - r.start[1]) / TILE;
        assert.equal(its.filter(legendary).length, Number(won.get(c) === 5), id + ' ' + seed);        // however far away, a legendary piece comes from the draw alone
        if (c.lock || c.tier === 3 || won.has(c) || ['weapon', 'med', 'body'].includes(c.kind)) continue;
        const at = away < 22 ? 'near' : away >= 38 ? 'deep' : 'mid';
        sum[at] += its.filter(regular).reduce((v, it) => v + itemValue(it), 0); n[at]++;
      }
    }
    per[id] = Object.fromEntries(Object.keys(sum).map(k => [k, sum[k] / n[k]]));
  }
  for (const id of maps) assert.ok(per[id].near < 3500 && per[id].deep > per[id].mid && per[id].mid > per[id].near, id + ' ' + JSON.stringify(per[id]));
  // the best bag is to be worth about 38,000, 46,000, 60,000 and 68,000 on the four shores (tools/finds.mjs)
  const told = JSON.stringify(per);
  assert.ok(per.refinery.deep > per.port.deep * 1.15, told);
  assert.ok(per.shipyard.deep > per.refinery.deep * 1.1 && per.shipyard.deep > per.port.deep * 1.35, told);
  assert.ok(per.cape.deep > per.shipyard.deep * 1.1 && per.cape.deep < per.port.deep * 3, told);
});

test('inland, neighbouring boxes differ: no single good fills a shore, and the goods come round only after all the others', t => {
  t.after(clearAll);
  for (const id of maps) {
    const seen = new Map();
    let boxes = 0, goods = 0, kinds = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const r = new Raid({ mapDef: MAPS[id], seed });
      const far = r.containers.filter(c => !c.door && !['weapon', 'med', 'body'].includes(c.kind) && Math.hypot(c.x - r.start[0], c.y - r.start[1]) >= 38 * TILE);
      boxes += far.length;
      for (const c of far) for (const k of new Set(contents(c).filter(regular).map(it => it.id))) if (def(k).rarity >= 3) seen.set(k, (seen.get(k) || 0) + 1);
      const at = far[seed * 7 % far.length], ten = [...far].sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).slice(0, 10);
      const ids = ten.flatMap(contents).filter(it => def(it).rarity >= 3).map(it => it.id);
      goods += ids.length; kinds += new Set(ids).size;
    }
    const [most, n] = [...seen].sort((a, b) => b[1] - a[1])[0];
    assert.ok(n / boxes < 0.2, id + ': ' + most + ' in ' + Math.round(100 * n / boxes) + '% of the boxes');
    assert.ok(kinds / goods > 0.8, id + ': ' + kinds + ' kinds among ' + goods);
  }
});

test('a lock inland is worth its tool: precious things, in a gun case and a medicine cabinet those of its kind, next to none at the landing', t => {
  t.after(clearAll);
  const trade = ['sea', 'art', 'jewel', 'coll', 'souv', 'house', 'elec', 'office', 'doc', 'ind', 'hard', 'build'], mean = ([a, b]) => a / b;
  for (const id of maps) {
    const n = { far: [0, 0], near: [0, 0], open: [0, 0], own: [0, 0] };
    for (let seed = 1; seed <= 10 || (!n.near[1] && seed <= 60); seed++) {   // more, should the draws of the first ten have put nobody near a lock
      const r = new Raid({ mapDef: MAPS[id], seed });
      for (const c of r.containers) {
        const away = Math.hypot(c.x - r.start[0], c.y - r.start[1]) / TILE, four = contents(c).filter(it => def(it).rarity === 4 && regular(it) && it.id !== 'v_logbook');   // the log books always stay on their shelves
        const k = c.door || c.tier === 3 ? null : away >= 38 ? (c.lock ? 'far' : 'open') : c.lock && away < 22 ? 'near' : null;
        if (!k) continue;
        n[k][0] += four.length; n[k][1]++;
        if (c.lock && ['med', 'weapon'].includes(c.kind)) for (const it of four) { n.own[0] += !trade.includes(def(it).cat); n.own[1]++; }
      }
    }
    assert.ok(mean(n.far) > mean(n.open) * 2 && mean(n.own) > 0.9, id + ' ' + JSON.stringify(n));
    assert.ok(n.near[1] > 0 && mean(n.near) < 0.12, id + ' ' + JSON.stringify(n));
  }
});

test('a 幻 that a box has drawn has its room there, whatever else lies in it', t => {
  t.after(clearAll);
  const r = new Raid({ mapDef: MAPS.cape, seed: 3 }), boxes = r.containers.filter(c => !c.door), sizes = new Map(boxes.map(c => [c, [c.grid.w, c.grid.h]]));
  const tried = {}, found = new Set();
  for (let seed = 1; seed <= 6000; seed++) for (const [c, rank] of prizes(r.map, boxes, seed)) {
    const k = c.kind + (c.lock ? ' locked' : '');
    if (rank !== 6 || (tried[k] || 0) >= 12) continue;
    const g = makeGrid(...sizes.get(c), 'loot');
    for (const id of ['v_logbook', 'g_defib', 'g_vital', 'g_dish', 'j_bolts', 'bandage', 'v_lighter', 'j_tape', 'v_canned']) autoPlace(g, newItem(id));
    c.grid = g;
    stockDistrict(Object.assign(Object.create(r), { seed, containers: [c], ground: [] }));
    const got = contents(c).filter(it => def(it).rarity === 6);
    assert.equal(got.length, 1, k + ' ' + seed + ' ' + contents(c).map(x => x.id));
    assert.ok(c.grid.items.every(e => canPlace(c.grid, e.it, e.x, e.y, e.it)) && contents(c).filter(it => def(it).id === 'v_logbook').length <= 1);
    found.add(got[0].id);
    tried[k] = (tried[k] || 0) + 1;
  }
  for (const k of ['crate', 'tool', 'med', 'file', 'safe', 'locker', 'weapon']) assert.ok(tried[k] >= 3, k + ' ' + JSON.stringify(tried));
  assert.ok(found.size > 20, found.size + ' kinds of it');
});

test('a hidden find in a box inland is of the kind this box may hold, not scrap', () => {
  const raid = { map: { id: 'cape', def: {}, tierAt: () => 1 }, start: [0, 0] }, rng = makeRng(41);
  const mean = tx => { let v = 0; for (let i = 0; i < 400; i++) v += itemValue(looseFind(raid, { kind: 'crate', tier: 1, tx, ty: 5, x: tx * TILE, y: 5 * TILE }, newItem('g_jw_signet'), rng)); return v / 400; };
  assert.ok(mean(60) > mean(12) * 3, mean(60) + ' ' + mean(12));
});

test('the landing policy does not touch a map it does not know, nor consume the raid stream', () => {
  const it = newItem('v_goldbar'), rng = makeRng(561);
  const raid = { map: { id: 'yard' }, rng };
  stockDistrict(raid);
  assert.equal(looseFind(raid, {}, it, rng), it);
  assert.equal(rng(), makeRng(561)());
  assert.equal(prizes(raid.map, [], 561).size, 0);
});

test('a newly found valuable survives a death in the pouch at the port, at the same price; the other coasts never let it in', t => {
  t.after(clearAll);
  for (const id of maps) {
    const p = newProfile();
    p.level = 17; p.flags.tutorial = false; p.stats.raids = 30;
    beginRaid(p);
    const r = new Raid({ profile: p, mapDef: MAPS[id], inv: p.loadout, seed: 9 });
    const eligible = it => def(it).type === 'valuable' && def(it).w === 1 && def(it).h === 1 && regular(it);
    const box = r.containers.find(c => !c.lock && contents(c).some(eligible));
    const it = contents(box).find(eligible), price = sellPrice(it, p);
    removeItem(box.grid, it);
    assert.ok(price > 0);
    assert.equal(autoPlace(r.player.inv.pouch, it), !kitOnly(id), id);   // js/game/pouch.js
    if (kitOnly(id)) { r.end('dead'); continue; }
    r.onInventoryChanged();
    r.end('dead');
    applyRaidResult(p, r.result, { net: false });
    const kept = p.loadout.pouch.items.find(e => e.it.u === it.u);
    assert.ok(kept, id);
    assert.equal(sellPrice(kept.it, p), price);
  }
});
