// 遠凪環礁. Authored geography, one-way crossing, live combat, private finds and the way home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { platePoint } from '../js/render/atollfx.js';
import { COOP, RAID, TILE as T, WEATHER } from '../js/config.js';
import { MAPS, DESTINATIONS, mapById } from '../js/data/maps.js';
import { PASS, RELICS } from '../js/data/cat/atoll.js';
import { SHARD } from '../js/data/cat/dawn.js';
import { CHIEF_SHARD } from '../js/data/finds.js';
import { ITEMS, RARITY_NAMES } from '../js/data/items.js';
import { RARES, TAGS, tagged } from '../js/data/pools.js';
import { ATOLL, passCount, passage, takePass, LOCKED_RATE, PASS_RATE, RELIC_RATE, ward, WARD } from '../js/game/atoll.js';
import { insurable } from '../js/game/care.js';
import { dexCode, inDex } from '../js/game/dex.js';
import { partFits } from '../js/game/gun.js';
import { depart, nextRaid, commsIntel, spendPass } from '../js/game/intel.js';
import { allItems, autoPlace, countItem, makeGrid } from '../js/game/inventory.js';
import { newItem, def, magOf } from '../js/game/itemutil.js';
import { applyRaidResult, emptyLoadout, migrate, newProfile, noteOwned, recoverInterruptedRaid } from '../js/game/profile.js';
import { on, clearAll } from '../js/core/events.js';
import { WATCH, leaveCards, inside, mark, warning, spoils, remaining, updateStations } from '../js/raid/atoll.js';
import { searchable } from '../js/raid/container.js';
import { CHEST } from '../js/raid/dawn.js';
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
  assert.equal(passCount(again.p), 2, 'it never stood: the card is his again');
  depart(again.p); assert.ok(spendPass(again.p)); recoverInterruptedRaid(again.p);
  assert.equal(passCount(readCopy(await writeCopy(again.p)).p), 1);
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

test('carried before stored, even in a bag. The copy of the kit from before the raid has no card in it, so no reload doubles one', () => {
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
    assert.ok(!JSON.stringify(p.inRaid.backup).includes(PASS));
    assert.ok(spendPass(p)); assert.ok(!spendPass(p), 'once');
    const reloaded = migrate(JSON.parse(JSON.stringify(p)));
    assert.equal(recoverInterruptedRaid(reloaded), 'restored');
    assert.equal(countItem([reloaded.stash, reloaded.loadout.pouch, reloaded.loadout.rig.g, reloaded.loadout.backpack.g, reloaded.loadout.pockets], PASS), 1);
    assert.ok(takePass(reloaded)); assert.ok(!passage(reloaded));
    assert.equal(depart(reloaded), null);
  }
});

test('once the crossing stands there is no refund on failure, death or return, including first-raid protection and the safe pouch', () => {
  for (const state of ['mia', 'dead', 'extracted', 'interrupted']) {
    const p = newProfile(); p.flags.map = ATOLL;
    assert.ok(autoPlace(p.loadout.pouch, newItem(PASS)));
    depart(p); assert.ok(!passage(p)); assert.ok(spendPass(p));
    if (state === 'interrupted') recoverInterruptedRaid(p, { danger: true });
    else applyRaidResult(p, { map: ATOLL, state, kills: {}, xp: 0, switches: [] });
    assert.ok(!passage(p)); assert.equal(depart(p), null);
  }
});

test('until it stands every end of the raid gives the card back, after that only an update of the game; never two, never none, also with a full stash', () => {
  const cards = p => (JSON.stringify(p).match(/"id":"key_atoll"/g) || []).length;
  const reload = p => migrate(JSON.parse(JSON.stringify(p)));
  let looks = 0;
  for (const where of ['stash', 'pockets', 'pouch']) for (const full of [false, true]) for (const hub of ['port', ATOLL]) for (const spent of [false, true]) {
    for (const end of ['build', 'reload', 'danger', 'dead', 'mia', 'extracted', 'update', 'update, in danger']) {
      let p = newProfile(); const tag = [where, full && 'full', hub, spent && 'spent', end].join(' ');
      p.flags.tutorial = false; p.flags.map = hub; p.level = 12; p.stats.raids = 9;
      const g = p[where] || p.loadout[where];
      if (g !== p.stash) g.items.length = 0;
      assert.ok(autoPlace(g, newItem(PASS)));
      if (full) for (const g of [p.stash, ...(where === 'pouch' ? [p.loadout.pockets] : [])]) while (autoPlace(g, newItem('bandage', { n: 1 })));       // (out of the pouch: only there is room for it again)
      assert.equal(depart(p, { map: ATOLL }).mapDef, ATOLL, tag);
      assert.deepEqual([passCount(p), p.inRaid.card.id, p.inRaid.map], [0, PASS, ATOLL], tag);
      assert.equal(cards(p), 1, tag + ': set aside, not doubled');
      if (spent) assert.ok(spendPass(p));
      const rows = p.stash.h;
      if (end === 'build') recoverInterruptedRaid(p);
      else if (end === 'reload') { p = reload(p); recoverInterruptedRaid(p, { danger: false }); }
      else if (end === 'danger') { p = reload(p); recoverInterruptedRaid(p, { danger: true }); }
      else if (end === 'update') { p = reload(p); recoverInterruptedRaid(p, { card: true }); }
      else if (end === 'update, in danger') { p = reload(p); recoverInterruptedRaid(p, { danger: true, card: true }); }
      else applyRaidResult(p, { map: ATOLL, state: end, kills: {}, xp: 0, switches: [], body: null });
      const want = !spent || end.startsWith('update') ? 1 : 0;
      for (const q of [p, reload(p)]) { assert.deepEqual([passCount(q), cards(q), q.inRaid], [want, want, null], tag); looks++; }
      assert.equal(p.stash.h, rows, tag + ': there is room where it came from');
    }
  }
  assert.equal(looks, 384);
  // out of a bag in a stash without a free cell, and he carries as much as he can: only then does the stash get a row for it
  const p = newProfile(), bag = newItem('bp_sling'); p.flags.tutorial = false; p.level = 12;
  assert.ok(autoPlace(p.stash, bag) && autoPlace(bag.g, newItem(PASS)));
  for (const g of [p.stash, p.loadout.pouch, p.loadout.pockets, p.loadout.rig?.g, p.loadout.backpack?.g]) while (g && autoPlace(g, newItem('bandage', { n: 1 })));
  assert.equal(depart(p, { map: ATOLL }).mapDef, ATOLL); const rows = p.stash.h; recoverInterruptedRaid(p);
  assert.deepEqual([passCount(p), p.stash.h - rows], [1, 1]);
});

test('a crossing that has never begun is handed out once more, or he could turn back at no cost until weather and landing suit him', () => {
  const p = expedition(), next = nextRaid(p, ATOLL).seed, go = (o) => { const { seed } = depart(p, { map: ATOLL }); recoverInterruptedRaid(p, o); return seed; };
  assert.deepEqual([go({ again: true }), go({ again: true }), go()], [next, next, next]); assert.notEqual(go(), next, 'one that was broken off otherwise is not');
  assert.equal(recoverInterruptedRaid(p, { again: true }), '', 'and where no raid was running nothing is taken back'); assert.equal(p.flags.outs, 2);
});

test('of several only the one who leads pays; where the room goes counts, not the hub', () => {
  const card = () => { const p = newProfile(); p.flags.tutorial = false; assert.ok(autoPlace(p.stash, newItem(PASS))); return p; };
  const guest = card(); assert.equal(depart(guest, { map: ATOLL, pays: false }).mapDef, ATOLL);
  assert.deepEqual([passCount(guest), guest.inRaid.card, guest.inRaid.map], [1, undefined, ATOLL]);
  assert.ok(!spendPass(guest)); applyRaidResult(guest, { map: ATOLL, state: 'dead', kills: {}, xp: 0, switches: [] }); assert.equal(passCount(guest), 1);
  const poor = newProfile(), was = structuredClone(poor);
  assert.equal(depart(poor, { map: ATOLL }), null); assert.deepEqual(poor, was);
  assert.equal(depart(poor, { map: ATOLL, pays: false }).mapDef, ATOLL, 'a guest needs none of his own');
  const away = card(); away.flags.map = ATOLL;
  assert.equal(depart(away, { map: 'port' }).mapDef, 'port'); assert.deepEqual([passCount(away), away.inRaid.card, away.inRaid.map], [1, undefined, undefined]);
  const twice = card(); depart(twice, { map: ATOLL }); assert.equal(depart(twice, { map: ATOLL, pays: false }), null, 'out there already');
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
      assert.equal(a.hp, Math.round(w.hp * COOP.chief[party]));
      assert.equal(gun.id, w.gun); assert.equal(gun.ld.a, w.ammo);
      assert.equal(def(gun).caliber, def(w.ammo).caliber); assert.equal(gun.ld.n, magOf(gun));
      assert.equal(a.brain.guards.length, w.guards + COOP.watch[party]);
      assert.equal(r.hostile(a, r.player), true);
      assert.ok(r.stations.every(t => !r.hostile(a, t.chief)));
    }
    assert.ok(!r.signal && !r.dive && !Number.isFinite(r.supplyDropAt));
    assert.deepEqual(r.locks.map(c => c.lock.id), [CHEST.lock]);      // the chest on the central pier and nothing else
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
  const got = [0, 0, 0, 0], n = 20000, sets = new Set();
  let seed = 0, shards = 0;
  for (let i = 1; i <= n; i++) {
    r.seed = i;
    let bits = 0, first = null;
    for (let seat = 0; seat < 4; seat++) {
      r.seat = seat;
      const g = makeGrid(6, 6);
      spoils(r, s.chief, g);
      const shard = countItem([g], SHARD), relic = g.items.filter(e => e.it.id !== SHARD);
      if (!seat) shards += shard;
      assert.equal(shard, countItem([first ||= g], SHARD), 'the splinter is the same on every page');
      if (!relic.length) continue;
      got[seat]++; bits |= 1 << seat;
      assert.equal(relic.length, 1); assert.equal(relic[0].it.id, 'relic_glass');
      if (!seat) seed = i;
    }
    sets.add(bits);
  }
  for (const g of got) assert.ok(Math.abs(g / n - RELIC_RATE) < .004, got.join());
  assert.ok(Math.abs(1 / (1 - (1 - RELIC_RATE) ** 4) - 13) < 0.5, 'all four chiefs: once in 13 crossings');
  assert.ok(Math.abs(shards / n - CHIEF_SHARD) < .02, shards + ' splinters');
  assert.ok(sets.size >= 11, 'nobody, one of the four, any two of them: ' + sets.size);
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
    const q = warning(s, 80, 30, rage);
    const place = ([x, y]) => ({ x: q.x + x * T, y: q.y + y * T });
    const [hit, miss] = xyz[s.id];
    assert.ok(q.left === WATCH[s.id].delay && q.total === q.left && q.left >= 2 && q.left <= 3 && inside(q, q));
    assert.equal(inside(q, place(hit)), true); assert.equal(inside(q, place(miss)), false);
    assert.equal(inside(q, place([10,10])), false);
    if (s.id === 'well') assert.ok(!inside(q, place([4,0])));
  }
});

test('requires line of sight to commit, targets the warned spot once, cancels on defeat and escalates at half health', () => {
  const r = make(), p = r.player, s = r.stations[2], a = s.chief, b = a.brain;
  const said = [], go = dt => updateStations(r, dt);
  clearAll(); on('atoll_warning', ({ site }) => said.push('mark ' + site.id)); on('atoll_strike', ({ site, hit }) => said.push('strike ' + site.id + (hit.rage ? ' harder' : '')));
  r.t = 9; r.quiet = 0;
  Object.assign(b, { state: 'combat', tgt: p, tVis: true });
  p.x = a.x; p.y = a.y - 2 * T;
  const old = r.los; r.los = () => false;
  go(.02); assert.equal(s.pulse, null);
  r.los = old;
  go(.02);
  const shot = s.pulse, hp = p.hp, { delay } = WATCH.wire;
  assert.ok(shot); assert.equal(dangerHere(r).skill, '交差放電'); assert.equal(dangerHere(r).left, delay);
  p.x += 2 * T; p.y += 2 * T;
  assert.equal(dangerHere(r), null);
  go(delay + .01);
  assert.equal(p.hp, hp); assert.equal(s.spent, shot); assert.equal(s.pulse, null);
  assert.ok(s.wait > 0, 'he takes his time for the next one');
  a.hp = a.maxHp / 2;
  go(.02); assert.ok(s.rage); assert.ok(s.wait <= 1);
  go(1); assert.ok(s.pulse.rage);
  r.t += 60; go(delay - .01); assert.equal(p.hp, hp, 'a clock that jumps does not take anybody his time');
  go(.02);
  assert.ok(p.hp < hp); const now = p.hp;
  go(.01); assert.equal(p.hp, now);
  go(s.wait + .01); assert.ok(s.pulse);
  r.kill(a, p); go(delay + .01);
  assert.equal(p.hp, now); assert.equal(s.pulse, null);
  assert.deepEqual(said, ['mark wire', 'strike wire', 'mark wire', 'strike wire harder', 'mark wire'], 'a mark on the ground goes off once, and not at all when its chief has died');
  clearAll();
});

test('a mark that comes over the line late leaves the whole time from then on, or never was; and none is taken from afar', () => {
  const r = make(), p = r.player, s = r.stations[1], { delay } = WATCH.glass;
  r.t = 9; r.quiet = 0; updateStations(r, .02); p.x = s.chief.x + 3 * T; p.y = s.chief.y; const { hp } = p, spot = { x: Math.round(p.x), y: Math.round(p.y), rage: false };
  assert.equal(mark(r, s, spot, delay + .1), false); assert.equal(s.pulse, null, 'gone off already where it was made');
  assert.equal(mark(r, s, spot, delay - .1), true); assert.equal(s.pulse.left, delay);
  updateStations(r, delay - .05); assert.equal(p.hp, hp); updateStations(r, .1); assert.ok(p.hp < hp);
});

test('all eight landings are equally likely, whatever lies near them', () => {
  const got = Array(8).fill(0), n = 400;
  for (let seed = 1; seed <= n; seed++) { const { start } = make(seed * 7919); got[map.playerSpawns.findIndex(({ x, y }) => Math.hypot((x + .5) * T - start[0], (y + .5) * T - start[1]) < 2 * T)]++; }
  assert.equal(got.reduce((a, b) => a + b, 0), n, got.join());
  for (const g of got) assert.ok(g > n / 8 * .55 && g < n / 8 * 1.5, got.join());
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
    r.kill(s.chief, r.player); updateStations(r, 0);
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
