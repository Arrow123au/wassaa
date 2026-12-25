// 遠凪環礁. Authored geography, one-way crossing, live combat, private finds and the way home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { platePoint } from '../js/render/atollfx.js';
import { RAID, TILE as T, WEATHER } from '../js/config.js';
import { MAPS, DESTINATIONS, mapById } from '../js/data/maps.js';
import { PASS, RELICS } from '../js/data/cat/atoll.js';
import { ITEMS, RARITY_NAMES } from '../js/data/items.js';
import { RARES, TAGS, tagged } from '../js/data/pools.js';
import { ATOLL, passCount, passage, takePass, LOCKED_RATE, PASS_RATE, RELIC_RATE, ward, WARD } from '../js/game/atoll.js';
import { insurable } from '../js/game/care.js';
import { dexCode, inDex } from '../js/game/dex.js';
import { partFits } from '../js/game/gun.js';
import { depart, nextRaid, commsIntel } from '../js/game/intel.js';
import { allItems, autoPlace, countItem, makeGrid } from '../js/game/inventory.js';
import { newItem, def, magOf } from '../js/game/itemutil.js';
import { applyRaidResult, emptyLoadout, migrate, newProfile, noteOwned, recoverInterruptedRaid } from '../js/game/profile.js';
import { WATCH, leaveCards, inside, warning, spoils, remaining, updateStations } from '../js/raid/atoll.js';
import { searchable } from '../js/raid/container.js';
import { opens } from '../js/raid/lock.js';
import { AI_DEBUG, aiUpdate } from '../js/raid/ai.js';
import { Raid } from '../js/raid/raid.js';
import { dangerHere, stationList } from '../js/ui/atollnav.js';
import { factRows, factLine } from '../js/ui/itemfacts.js';
import { sourcesOf } from '../js/ui/itemui.js';
import { bestFind, bulkSale } from '../js/ui/invlist.js';
import { source } from '../tools/mapgen_atoll.mjs';
import { expedition } from '../tools/atollplay.mjs';

const map = DESTINATIONS.atoll;
const id7 = RELICS.map(d => d.id);
const all = [PASS, ...id7];
const make = (seed = 123, o = {}) => {
  const p = expedition();
  return new Raid({ ...depart(p), seed, profile: p, inv: p.loadout, ...o });
};
const atBell = r => {
  const e = r.extracts[0];
  r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2;
  return e;
};

test('the chart can be reproduced byte for byte, has four sectors and exactly 3.5 port surfaces', () => {
  assert.equal(source(), readFileSync(new URL('../js/data/map_atoll.js', import.meta.url), 'utf8'));
  assert.equal(mapById(ATOLL), map);
  assert.equal(map.rows.length * map.rows[0].length, MAPS.port.rows.length * MAPS.port.rows[0].length * 3.5);
  assert.deepEqual(Object.keys(MAPS), ['port', 'refinery', 'shipyard', 'cape']);
  assert.deepEqual(map.sectors.map(s => s.id), Object.keys(WATCH));
  assert.equal(new Set(map.sectors.map(s => s.boss)).size, 4);
  assert.equal(map.playerSpawns.length, 8);
  assert.equal(map.timeLimit, 25 * 60);
  for (const s of map.sectors) {
    assert.equal(map.zones.find(z => z.id === s.id).name, s.name);
    assert.equal(map.rows[s.y][s.x], '=');
    assert.ok(map.props.some(a => a.k === s.id));
  }
  const tiles = new Set();
  for (const a of map.props) for (let i = 0; i < a.w; i++) for (let j = 0; j < a.h; j++) {
    assert.equal(map.rows[a.y + j][a.x + i], 'H');
    const key = [a.x + i, a.y + j].join();
    assert.ok(!tiles.has(key)); tiles.add(key);
  }
});

test('a transfer keeps the selected destination, valid cards, contents, wear and the four discoveries', async () => {
  const p = expedition('relic');
  p.loadout.armor.d -= 17;
  p.loadout.helmet.d = 0;
  assert.ok(autoPlace(p.stash, newItem(PASS)));
  noteOwned(p);
  const copy = readCopy(await writeCopy(p));
  assert.ok(copy.ok);
  const q = copy.p;
  assert.equal(nextRaid(q).mapDef, ATOLL);
  assert.equal(passCount(q), 2);
  assert.equal(q.loadout.armor.d, p.loadout.armor.d);
  assert.equal(q.loadout.helmet.d, 0);
  assert.equal(ward(q.loadout), 3 * WARD);
  for (const d of RELICS) {
    assert.equal(q.loadout[d.type].id, d.id);
    assert.equal(inDex(q, d.id), true);
  }
  assert.equal(countItem([q.loadout.backpack.g], 'a68_ap2'), countItem([p.loadout.backpack.g], 'a68_ap2'));
  assert.equal(depart(q).mapDef, ATOLL);
  assert.equal(passCount(q), 1);
  assert.equal(depart(q), null);
  assert.equal(await writeCopy(q), '', 'the live crossing cannot be copied');
  assert.equal(recoverInterruptedRaid(q), 'restored');
  const again = readCopy(await writeCopy(q));
  assert.ok(again.ok);
  assert.equal(passCount(again.p), 1);
});

test('reading a transfer never reactivates an empty or issued card', async () => {
  const p = expedition();
  assert.ok(takePass(p));
  for (const state of [{ issued: true }, { q: 0 }]) assert.ok(autoPlace(p.stash, Object.assign(newItem(PASS), state)));
  assert.equal(passCount(p), 0);
  const copy = readCopy(await writeCopy(p));
  assert.ok(copy.ok);
  assert.equal(nextRaid(copy.p).mapDef, ATOLL);
  assert.equal(passCount(copy.p), 0);
  assert.equal(depart(copy.p), null);
});

test('no other key, forecast, old flag or second departure can substitute for a card', () => {
  const p = newProfile();
  p.flags.map = ATOLL;
  const k = Object.values(ITEMS).find(d => d.type === 'key' && d.lock === 'any');
  assert.ok(autoPlace(p.stash, newItem(k.id)));
  for (const v of [{ issued: true }, { q: 0 }]) assert.ok(autoPlace(p.stash, Object.assign(newItem(PASS), v)));
  assert.equal(passCount(p), 0);
  const keep = structuredClone(p);
  assert.equal(nextRaid(p).mapDef, ATOLL);
  assert.equal(commsIntel(p).mapId, ATOLL);
  assert.equal(depart(p), null);
  assert.deepEqual(p, keep);
  for (const lock of ['vault', 'any', 'atoll', null, '']) assert.equal(opens(newItem(PASS), lock), false);
  assert.match(factLine(newItem(PASS)), /遠凪環礁/);
  assert.match(JSON.stringify(factRows(newItem(PASS))), /1枚消費/);
  assert.match(sourcesOf(PASS)[0].text, /箱/);
});

test('carried before stored, even in a bag. The save before the raid contains no spent card', () => {
  for (const where of ['pouch', 'rig', 'pockets', 'backpack', 'stash']) {
    const p = expedition(), l = p.loadout;
    assert.ok(takePass(p));
    const bag = newItem(l.backpack.id);
    assert.ok(autoPlace(p.stash, bag)); assert.ok(autoPlace(bag.g, newItem(PASS)));
    const g = where === 'stash' ? p.stash : l[where].g || l[where];
    const card = newItem(PASS);
    assert.ok(autoPlace(g, card));
    assert.equal(passCount(p), 2);
    assert.equal(depart(p).mapDef, ATOLL);
    assert.equal(p.inRaid.map, ATOLL);
    assert.equal(depart(p), null, 'a duplicate tap cannot spend another key');
    assert.equal(passCount(p), 1);
    assert.equal(countItem([p.stash], PASS), 1);
    assert.equal(countItem([l.pouch, l.pockets, l.rig.g, l.backpack.g], PASS), 0);
    const reloaded = migrate(JSON.parse(JSON.stringify(p)));
    assert.equal(recoverInterruptedRaid(reloaded), 'restored');
    assert.equal(countItem([reloaded.stash, reloaded.loadout.pouch, reloaded.loadout.rig.g, reloaded.loadout.backpack.g, reloaded.loadout.pockets], PASS), 1);
    assert.ok(takePass(reloaded)); assert.ok(!passage(reloaded));
    assert.equal(depart(reloaded), null);
  }
});

test('no refund on failure, death or return, including first-raid protection and the safe pouch', () => {
  for (const state of ['mia', 'dead', 'extracted', 'interrupted']) {
    const p = newProfile(); p.flags.map = ATOLL;
    assert.ok(autoPlace(p.loadout.pouch, newItem(PASS)));
    depart(p); assert.ok(!passage(p));
    if (state === 'interrupted') recoverInterruptedRaid(p, { danger: true });
    else applyRaidResult(p, { map: ATOLL, state, kills: {}, xp: 0, switches: [] });
    assert.ok(!passage(p)); assert.equal(depart(p), null);
  }
});

const full = (lock, kind = 'crate') => {
  const g = makeGrid(1, 1);
  assert.ok(autoPlace(g, newItem('a68_ap2', { n: 29 })));
  return { ...searchable('c', kind, '箱', 0, 0, g, 2), lock };
};

test('one independent, very rare draw per eligible box, never displacing the last item', () => {
  assert.equal(PASS_RATE, .001); assert.equal(LOCKED_RATE, .004);
  const ordinary = full(false), locked = full(true), body = full(false, 'body');
  const r = { map: MAPS.port, containers: [ordinary, locked, body] };
  const n = 80000, got = [0, 0];
  let first = 0;
  for (let seed = 1; seed <= n; seed++) {
    leaveCards(r, seed);
    for (let i = 0; i < 2; i++) {
      const c = r.containers[i];
      if (c.total === 1) continue;
      if (!i) first = seed;
      assert.equal(c.grid.h, 2); assert.equal(c.grid.items[0].it.n, 29);
      const { it } = c.grid.items[1];
      assert.equal(it.id, PASS); assert.equal(c.searched, false); assert.ok(c.orig.has(it.u));
      got[i]++; r.containers[i] = full(i === 1);
    }
  }
  assert.ok(got[0] > 55 && got[0] < 106, got.join());
  assert.ok(got[1] > 260 && got[1] < 385, got.join());
  assert.equal(body.total, 1);
  for (const md of Object.values(DESTINATIONS)) for (const trial of [true, false]) {
    const c = full(false); leaveCards({ containers: [c], map: md, trial }, first);
    assert.equal(countItem([c.grid], PASS), Number(!trial && md !== map));
  }
});

test('all four shores receive real cards without changing the original loot or simulation stream', () => {
  for (const md of Object.values(MAPS)) {
    const go = cardSeed => new Raid({ seed: 913, cardSeed, mapDef: md, inv: emptyLoadout() });
    const a = go(3);
    let cardSeed = 1, seen = false;
    for (; cardSeed < 700; cardSeed++) {
      const list = a.containers.map(c => ({ kind: c.kind, lock: c.lock, grid: makeGrid(1, 1), orig: new Set() }));
      leaveCards({ map: md, containers: list }, cardSeed);
      if (list.some(c => c.grid.items.length)) { seen = true; break; }
    }
    assert.ok(seen);
    const b = go(cardSeed);
    assert.ok(b.containers.some(c => countItem([c.grid], PASS)));
    const goods = r => r.containers.map(c => allItems([c.grid]).filter(it => it.id !== PASS).map(it => [it.id, it.n, it.d]));
    assert.deepEqual(goods(a), goods(b));
    assert.equal(a.rng(), b.rng());
    assert.deepEqual(a.enemies.map(q => [q.x, q.y, q.name, q.hp]), b.enemies.map(q => [q.x, q.y, q.name, q.hp]));
    assert.equal(b.stations, null);
    assert.ok(!b.containers.some(c => allItems([c.grid]).some(it => id7.includes(it.id))));
  }
});

test('exclusive finds use distinct catalogue codes outside every ordinary loot, rumour or shop pool', () => {
  assert.equal(RARITY_NAMES[7], '秘宝級');
  assert.equal(new Set(all.map(dexCode)).size, 5);
  const p = newProfile();
  for (const id of all) {
    assert.ok(!RARES.includes(id));
    for (const tag of TAGS) assert.ok(!JSON.stringify(tagged(tag)).includes('"' + id + '"'));
    const d = def(id); assert.ok(!d.missing);
    if (id !== PASS) {
      assert.equal(d.rarity, 7); assert.equal(d.map, ATOLL);
      assert.match(sourcesOf(id).map(s => s.text).join(' '), /頭目.*遠凪環礁/);
      assert.equal(autoPlace(makeGrid(12, 12, 'pouch'), newItem(id)), false);
    }
    assert.ok(autoPlace(p.stash, newItem(id)));
  }
  noteOwned(p);
  const loaded = migrate(JSON.parse(JSON.stringify(p)));
  for (const id of all) { assert.equal(inDex(loaded, id), true); assert.equal(countItem([loaded.stash], id), 1); }
  assert.ok(!insurable(expedition('relic')).some(e => id7.includes(e.it.id)));
  const card = newItem(PASS), prizes = id7.map(id => newItem(id));
  for (const it of prizes) assert.equal(bestFind([card, it], p), it);
  const basket = bulkSale(loaded, [card, ...prizes]);
  assert.equal(basket.sell.length, 0);
  assert.equal(basket.keep.length, 5);
});

test('the two survey kits differ in precisely the four worn pieces and have legal ammunition and sockets', () => {
  const a = expedition(), b = expedition('relic');
  for (const p of [a, b]) {
    const l = p.loadout, gun = l.primary;
    assert.equal(gun.ld.n, magOf(gun)); assert.equal(def(gun.ld.a).caliber, def(gun).caliber);
    for (const id of Object.values(gun.p)) assert.ok(partFits(gun, id));
    assert.equal(countItem([l.backpack.g, l.rig.g], gun.ld.a), 500);
    assert.ok(passage(p));
  }
  const items = p => allItems([p.loadout.backpack.g, p.loadout.rig.g]).map(it => [it.id, it.n]);
  assert.deepEqual(items(a), items(b));
  for (const k of ['primary', 'aux']) assert.equal(a.loadout[k].id, b.loadout[k].id);
  for (const d of RELICS) assert.equal(b.loadout[d.type].id, d.id);
  assert.equal(ward(a.loadout), 0);
  assert.equal(ward(b.loadout), WARD * 4);
  b.loadout.armor.d = 0; assert.equal(ward(b.loadout), WARD * 3);
  const off = b.loadout.helmet; b.loadout.helmet = null;
  assert.ok(autoPlace(b.loadout.backpack.g, off)); assert.equal(ward(b.loadout), WARD * 2);
});

test('only the guns and installations of the atoll get the protection penalty', () => {
  function hit(md, enemy) {
    const p = expedition('relic'), l = p.loadout;
    l.armor = l.helmet = null;
    const r = new Raid({ mapDef: md, inv: l, profile: p, seed: 89 });
    return r.player.takeHit(r, { dmg: 40, pen: 70, armorDmg: .1, part: 'belly', ang: 0, x: 7, y: 7,
      from: enemy ? r.enemies[0] : null }).dmg;
  }
  const base = hit(ATOLL, false);
  assert.ok(Math.abs(hit(ATOLL, true) - base * (1 - 2 * WARD / 100)) < .01);
  for (const original of Object.keys(MAPS)) assert.equal(hit(original, true), base);
});

test('each guard has his own chief. All four guns take their actual rounds, with a larger defence for four', () => {
  let hp = 0;
  for (const party of [1,2,3,4]) {
    const r = make(446, { party });
    assert.equal(r.party.length, party); assert.equal(r.stations.length, 4);
    assert.equal(r.enemies.filter(a => a.faction === 'boss').length, 4);
    const total = r.stations.reduce((sum, s) => sum + s.chief.maxHp, 0);
    assert.ok(total > hp); hp = total;
    for (const s of r.stations) {
      const w = WATCH[s.id], a = s.chief, gun = a.inv.primary;
      assert.equal(a.name, s.boss); assert.equal(a.brain.zone.id, s.id);
      assert.equal(a.hp, Math.round(w.hp * (1 + 1.2 * (party - 1))));
      assert.equal(gun.id, w.gun); assert.equal(gun.ld.a, w.ammo);
      assert.equal(def(gun).caliber, def(w.ammo).caliber); assert.equal(gun.ld.n, magOf(gun));
      assert.equal(a.brain.guards.length, w.guards + Math.floor(party / 2));
      assert.equal(r.hostile(a, r.player), true);
      assert.ok(r.stations.every(t => !r.hostile(a, t.chief)));
    }
    assert.ok(!r.signal && !r.dive && !Number.isFinite(r.supplyDropAt));
    assert.equal(r.locks.length, 0);
    assert.ok(!r.containers.some(c => allItems([c.grid]).some(it => all.includes(it.id))));
  }
});

test('only a fresh muzzle flash reveals a player beyond normal sight in all four weathers, and smoke still hides it', () => {
  const r = make(), a = r.stations[0].chief, p = r.player, b = a.brain;
  const { x, y } = a; // the clear stretch of road east of the chain drum
  const errors = AI_DEBUG.errors;
  const sees = (distance, age, smoke = false) => {
    a.x = x; a.y = y; a.face = 0;
    p.x = x + distance * T; p.y = y;
    r.noises.length = 0; r.clouds.length = 0;
    assert.ok(r.los(x, y, p.x, p.y));
    if (smoke) r.clouds.push({ kind: 'smoke', x: (x + p.x) / 2, y, r: 2 * T });
    if (age != null) {
      r.emitNoise(p.x, y, 30 * T, 'shot', p);
      r.noises.at(-1).t = age;
    }
    r.t += .1; r.readPlaces(); b.percIn = 0;
    aiUpdate(r, a, 1 / 60);
    assert.equal(AI_DEBUG.errors, errors, AI_DEBUG.lastError);
    return b.seen === p;
  };
  for (const [fog, limit] of Object.entries({ light: 18.25, heavy: 20, rain: 15.5, night: 24 })) {
    r.cond = { ...WEATHER[fog], fog };
    assert.equal(sees(limit), false, fog);
    assert.equal(sees(limit, .5), false, fog);
    assert.equal(sees(limit, 0, true), false, fog);
    assert.equal(sees(limit, .1), true, fog);
    assert.equal(sees(limit + .1, 0), false, fog);
  }
});

test('each boss has an independent personal draw, once only on the body and never in a trial or on a guard', () => {
  const r = make(90, { party: 4 }), s = r.stations[1];
  const got = [0, 0, 0, 0], n = 5000, sets = new Set();
  let seed = 0;
  for (let i = 1; i <= n; i++) {
    r.seed = i;
    let bits = 0;
    for (let seat = 0; seat < 4; seat++) {
      r.seat = seat;
      const g = makeGrid(6, 6);
      spoils(r, s.chief, g);
      if (!g.items.length) continue;
      got[seat]++; bits |= 1 << seat;
      assert.equal(g.items.length, 1); assert.equal(g.items[0].it.id, 'relic_glass');
      if (!seat) seed = i;
    }
    sets.add(bits);
  }
  for (const g of got) assert.ok(Math.abs(g / n - RELIC_RATE) < .025);
  assert.ok(sets.size >= 12);
  r.seat = 0; r.seed = seed;
  const grid = makeGrid(6, 6);
  r.trial = true; spoils(r, s.chief, grid);
  r.trial = false; spoils(r, r.enemies.find(a => a.faction === 'warden'), grid);
  assert.equal(grid.items.length, 0);
  r.kill(s.chief, r.player);
  assert.equal(countItem([s.chief.loot], 'relic_glass'), 1);
  const it = s.chief.loot.items.find(e => e.it.id === 'relic_glass').it;
  s.chief.loot.items = s.chief.loot.items.filter(e => e.it !== it);
  r.kill(s.chief, r.player);
  assert.equal(countItem([s.chief.loot], 'relic_glass'), 0);
});

test('the four warnings occupy exactly the strokes on the ground with a safe way through each', () => {
  const xyz = {
    chain: [[7,1],[0,2.5]], glass: [[1.5,1.5],[2.5,2.5]],
    wire: [[0,5],[2,2]], well: [[5,0],[3,0]],
  };
  for (const s of map.sectors) for (const rage of [true, false]) {
    const q = warning(s, 80, 30, 100, rage);
    const place = ([x, y]) => ({ x: q.x + x * T, y: q.y + y * T });
    const [hit, miss] = xyz[s.id];
    assert.ok(q.at >= 102 && q.at <= 103 && inside(q, q));
    assert.equal(inside(q, place(hit)), true); assert.equal(inside(q, place(miss)), false);
    assert.equal(inside(q, place([10,10])), false);
    if (s.id === 'well') assert.ok(!inside(q, place([4,0])));
  }
});

test('requires line of sight to commit, targets the warned spot once, cancels on defeat and escalates at half health', () => {
  const r = make(), p = r.player, s = r.stations[2], a = s.chief, b = a.brain;
  r.t = 9; r.quiet = 0;
  Object.assign(b, { state: 'combat', tgt: p, tVis: true });
  p.x = a.x; p.y = a.y - 2 * T;
  const old = r.los; r.los = () => false;
  updateStations(r); assert.equal(s.pulse, null);
  r.los = old;
  updateStations(r);
  const shot = s.pulse, hp = p.hp;
  assert.ok(shot); assert.equal(dangerHere(r).skill, '交差放電');
  p.x += 2 * T; p.y += 2 * T;
  assert.equal(dangerHere(r), null);
  r.t = shot.at; updateStations(r);
  assert.equal(p.hp, hp);
  a.hp = a.maxHp / 2;
  updateStations(r); assert.ok(s.rage);
  r.t = s.next; updateStations(r); assert.ok(s.pulse.rage);
  r.t = s.pulse.at - .01; updateStations(r); assert.equal(p.hp, hp);
  r.t += .02; updateStations(r);
  assert.ok(p.hp < hp); const now = p.hp;
  updateStations(r); assert.equal(p.hp, now);
  r.t = s.next; updateStations(r); assert.ok(s.pulse);
  r.t = s.pulse.at; r.kill(a, p); updateStations(r);
  assert.equal(p.hp, now); assert.equal(s.pulse, null);
});

test('no waiting through the lock. Any order, all four, then one uninterrupted seven-second extraction', () => {
  const r = make(), ex = atBell(r);
  assert.equal(r.extracts.length, 1);
  assert.equal(remaining(r), 4); assert.equal(r.usable(ex), false);
  for (const i of [3,1,0,2]) {
    r.updateExtract(12);
    assert.ok(!r.extracting && !r.result);
    r.end('extracted', ex); assert.equal(r.state, 'play');
    const s = r.stations[i];
    r.kill(s.chief, r.player); updateStations(r);
    const n = remaining(r);
    assert.equal(ex.open, !n);
    assert.equal(r.extractInfo()[0].status, n ? 'locked' : 'open');
    const list = stationList(r);
    assert.equal(list.filter(e => e.status === 'post').length, n);
    assert.ok(list.every(e => e.dist > 0 && Number.isFinite(e.dist)));
  }
  assert.equal(RAID.extractTime, 7);
  r.updateExtract(6.9); assert.ok(!r.result);
  r.player.x = ex.x - 1; r.updateExtract(.1); atBell(r);
  r.updateExtract(6.9); assert.ok(!r.result);
  r.updateExtract(.11); assert.equal(r.result.state, 'extracted'); assert.equal(r.result.exId, 'bell');
  assert.equal(r.result.map, ATOLL); assert.equal(r.result.chiefs.length, 4); assert.equal(r.result.kills.boss, 4);
});

test('a visible chief keeps his remaining HP in the HUD band, clear of the clock, even under the edge of a wide screen', () => {
  for (const [width, side, top, bottom] of [[320, 0, 195, 460], [844, 0, 130, 300], [1280, 0, 155, 702], [2840, 530, 184, 793]]) {
    for (const x of [side - 18, side + 1, width / 2, width - side - 5, width - side + 20]) {
      for (const y of [-20, top - 10, top + 99, bottom + 30]) {
        const [px, py] = platePoint(x, y, side, width - side, top, bottom);
        assert.ok(px - 36 >= side && px + 36 <= width - side && py - 16 >= top && py + 9 <= bottom);
        if (y < top) assert.ok(Math.abs(px - x) >= 65);
        if (y === top + 99 && x === width / 2) assert.deepEqual([px, py], [x, y]);
      }
    }
  }
});
