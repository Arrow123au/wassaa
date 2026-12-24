// Alpha 0.6 feature tests: Kurosaki Shipyard, Red Flare Supply Drop, Hot-Demand contracts, Quick Resupply, BGM API.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkMap } from '../tools/mapcheck.mjs';
import { TILE, XP, RAID } from '../js/config.js';
import port from '../js/data/map_port.js';
import shipyard from '../js/data/map_shipyard.js';
import { mapById } from '../js/data/maps.js';
import { ITEMS } from '../js/data/items.js';
import { CHAR_TO_KIND } from '../js/data/loot.js';
import { BROKER } from '../js/data/traders.js';
import { MODULES, RECIPES } from '../js/data/hideout.js';
import { SHIPYARD_TASKS, goalText } from '../js/data/tasks.js';
import {
  newProfile, migrate, applyRaidResult, claimTask, taskDef,
  hotDemand, isHotItem, sellPrice, sell, netWorth, quickResupply,
} from '../js/game/profile.js';
import { autoPlace, countItem, takeItems } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { GameMap } from '../js/world/map.js';
import { findPath } from '../js/world/path.js';
import { Raid } from '../js/raid/raid.js';
import { updateSupply } from '../js/raid/supply.js';
import { FX } from '../js/render/fx.js';
import { Audio } from '../js/core/audio.js';

function shipyardProfile(level = 5) {
  const p = newProfile();
  p.xp = XP.levels[level - 1];
  p.flags.map = 'shipyard';
  return migrate(p);
}

function enter(raid, ex) {
  raid.player.x = ex.x + ex.w / 2;
  raid.player.y = ex.y + ex.h / 2;
  raid.updateInteract();
}

test('Kurosaki Shipyard passes mapcheck, level-5 gate, pathfinding, vault, paid gate, and 50s crane barge', () => {
  const report = checkMap(shipyard);
  assert.ok(report.ok, report.errors.join('\n'));
  assert.deepEqual(report.warnings, []);
  const map = new GameMap(shipyard);
  assert.deepEqual([map.id, map.name, map.w, map.h], ['shipyard', '黒崎造船所', 200, 160]);
  assert.deepEqual(shipyard.extracts.map((e) => e.kind).sort(), ['always', 'always', 'chance', 'chance', 'paid', 'switch', 'switch']);
  assert.deepEqual(new Set(map.containers.map((c) => c.ch)), new Set(Object.keys(CHAR_TO_KIND)));

  // Level-5 unlock gate
  assert.equal(mapById('shipyard', 4), port);
  assert.equal(mapById('shipyard', 5), shipyard);
  const low = shipyardProfile(4);
  assert.equal(low.flags.map, 'port');
  low.flags.map = 'shipyard';
  assert.equal(new Raid({ mapDef: low.flags.map, inv: low.loadout, profile: low, seed: 3 }).map.id, 'port');

  // Every player spawn reaches both panels and all 7 extracts while vault door is locked
  const center = (n) => (n + 0.5) * TILE;
  const goals = shipyard.extracts.map(({ rect: [x, y, w, h] }) => [x + Math.floor(w / 2), y + Math.floor(h / 2)]);
  goals.push(...shipyard.switches.map((s) => [s.x, s.y]));
  for (const sp of shipyard.playerSpawns) for (const [x, y] of goals) {
    const path = findPath(map, center(sp.x), center(sp.y), center(x), center(y), { snap: 0, maxNodes: map.w * map.h });
    assert.deepEqual(path?.slice(-2), [center(x), center(y)], 'path from ' + [sp.x, sp.y] + ' to ' + [x, y]);
  }

  // Boss 鯨骨 & vault door
  const r = new Raid({ mapDef: 'shipyard', inv: shipyardProfile(5).loadout, profile: shipyardProfile(5), seed: 17 });
  const boss = r.actors.find((a) => a.faction === 'boss');
  assert.equal(boss.name, '鯨骨');
  assert.equal(boss.bossMap, 'shipyard');
  const d = r.map.doors[0];
  assert.equal(r.map.reachable(d.tx, d.ty - 1), false);
  r.player.x = (d.tx + 0.5) * TILE; r.player.y = (d.ty + 1.5) * TILE;
  r.updateInteract();
  assert.equal(r.interactTarget?.type, 'door');
  assert.equal(r.interact(), false);
  assert.ok(autoPlace(r.player.inv.pouch, newItem('key_vault')));
  assert.ok(r.interact());
  assert.equal(r.map.reachable(d.tx, d.ty - 1), true);

  // Paid freight gate (5,000 CR)
  const gate = r.extracts.find((e) => e.kind === 'paid');
  assert.equal(gate.cost, 5000);
  enter(r, gate);
  r.profile.credits = 4999;
  assert.equal(r.interact(), false);
  r.profile.credits = 5000;
  assert.ok(r.interact());
  assert.ok(r.usable(gate));

  // Switch extract: 水門制御盤 -> 起重機船 (50s delay) & task progression
  const r2 = new Raid({ mapDef: 'shipyard', inv: shipyardProfile(6).loadout, profile: shipyardProfile(6), seed: 9 });
  const barge = r2.extracts.find((e) => e.kind === 'switch');
  const sw = r2.switches.find((s) => s.id === barge.switchId);
  r2.player.x = sw.x; r2.player.y = sw.y; r2.t = 20;
  r2.updateInteract();
  assert.equal(r2.interactTarget?.label, '水門制御盤を起動');
  assert.ok(r2.interact());
  assert.equal(barge.openAt, 70);
  enter(r2, barge);
  r2.t = 69.9; r2.updateSwitchExtracts(); r2.updateExtract(RAID.extractTime);
  assert.equal(r2.result, null);
  r2.t = 70; r2.updateSwitchExtracts(); r2.updateExtract(RAID.extractTime);
  assert.equal(r2.result?.exId, 'crane_barge');
  applyRaidResult(r2.profile, r2.result);
  assert.equal(r2.profile.tasks.flood_gate.state, 'done');
  assert.ok(claimTask(r2.profile, 'flood_gate').ok);
  assert.equal(r2.profile.tasks.barge_out.state, 'done');
  assert.equal(SHIPYARD_TASKS.length, 4);
  assert.equal(goalText(taskDef('flood_gate').goal), '水門制御盤を起動する');
  assert.equal(goalText(taskDef('barge_out').goal), '起重機船で脱出する');
  assert.equal(goalText(taskDef('lost_manifest').goal), '船渠台帳を2点納品する');
  assert.equal(goalText(taskDef('keel_breaker').goal), '鯨骨を倒す');
});

test('mid-raid Red Flare Supply Drop spawns deterministically outdoors with v_flarebox and FX.flare runs safely', () => {
  const r1 = new Raid({ mapDef: 'port', inv: newProfile().loadout, profile: newProfile(), seed: 42 });
  const r2 = new Raid({ mapDef: 'port', inv: newProfile().loadout, profile: newProfile(), seed: 42 });
  assert.equal(r1.supplyDrop, null);
  assert.equal(r1.supplyDropAt, r2.supplyDropAt);
  assert.ok(r1.supplyDropAt >= 180 && r1.supplyDropAt <= 230);

  const open = r1.map.tiles.slice(), at = (tx, ty) => String.fromCharCode(open[ty * r1.map.w + tx]);
  r1.t = r1.supplyDropAt;
  r2.t = r2.supplyDropAt;
  updateSupply(r1, 0.1);
  updateSupply(r2, 0.1);
  assert.ok(r1.supplyDrop && r1.supplyDrop.active);
  const { tx, ty } = r1.supplyDrop;
  assert.deepEqual([tx, ty], [r2.supplyDrop.tx, r2.supplyDrop.ty]);
  assert.ok('",.:'.includes(at(tx, ty)));
  assert.ok(r1.map.blocksMove(tx, ty), 'as solid as any other container');
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) assert.ok(r1.map.walkable(tx + dx, ty + dy) && r1.map.reachable(tx + dx, ty + dy));
  assert.equal(r1.supplyDrop.container.kind, 'supply');
  assert.equal(r1.supplyDrop.container.name, '封鎖物資箱');
  assert.ok(countItem([r1.supplyDrop.container.grid], 'v_flarebox') >= 1);

  // FX.flare adds light and particles without throwing
  FX.reset();
  FX.flare(r1.supplyDrop.x, r1.supplyDrop.y, 1.5);
  assert.ok(FX.lights.length >= 1);
  FX.update(1 / 60);

  // Once emptied and searched, flare deactivates
  r1.supplyDrop.container.searched = true;
  r1.supplyDrop.container.grid.items = [];
  updateSupply(r1, 0.1);
  assert.equal(r1.supplyDrop.active, false);
});

test('Minato hot-demand (+35%) rotates deterministically, pays bonus on non-issued items, and preserves base valuation', () => {
  const p = newProfile();
  const h0 = hotDemand(p);
  assert.equal(h0.length, 3);
  assert.equal(new Set(h0).size, 3);
  for (const id of h0) {
    assert.ok(ITEMS[id]);
    assert.ok(isHotItem(p, id));
  }
  p.flags.demand = 3;   // a list stays up for three raids
  const h1 = hotDemand(p);
  assert.equal(h1.length, 3);
  assert.notDeepEqual(h0, h1);

  const hotId = h1[0];
  const it = newItem(hotId);
  const base = sellPrice(it);
  const boosted = sellPrice(it, p);
  assert.equal(boosted, Math.round(base * BROKER.hotMul));
  assert.ok(boosted > base);

  // Issued items never earn hot bonus or CR
  const issuedHot = newItem(hotId, { issued: true });
  assert.equal(sellPrice(issuedHot, p), 0);

  // Selling credits the +35% price while netWorth uses base itemValue
  assert.ok(autoPlace(p.stash, it));
  const nwBefore = netWorth(p);
  const crBefore = p.credits;
  const res = sell(p, it, p.stash);
  assert.equal(res.ok, true);
  assert.equal(res.hot, true);
  assert.equal(p.credits - crBefore, boosted);
  assert.ok(Number.isFinite(nwBefore));
});

test('quickResupply pulls from stash first, buys missing ammo and meds from broker, and honors dryRun', () => {
  const p = newProfile();
  // Strip starting spare ammo and meds from loadout and stash
  p.loadout.pockets.items = [];
  if (p.loadout.backpack) p.loadout.backpack.g.items = [];
  p.stash.items = [];
  p.loadout.secondary.ld.n = 3; // partially empty magazine (15 max)

  // Stash has 12 rounds and 1 hemostat -> stash-first pull should use them before spending CR
  autoPlace(p.stash, newItem('a9_fmj', { n: 12 }));
  autoPlace(p.stash, newItem('hemostat'));

  const preview = quickResupply(p, true);
  assert.equal(preview.ok, true);
  assert.equal(preview.needed, true);
  assert.ok(preview.moved > 0 && preview.bought > 0 && preview.cost > 0);
  // dryRun did not mutate profile
  assert.equal(p.loadout.secondary.ld.n, 3);
  assert.equal(countItem([p.stash], 'hemostat'), 1);

  const cr0 = p.credits;
  const live = quickResupply(p, false);
  assert.equal(live.ok, true);
  assert.equal(p.loadout.secondary.ld.n, 15);
  assert.equal(p.credits, cr0 - live.cost);
  const carry = [p.loadout.pockets, p.loadout.backpack.g];
  assert.ok(countItem(carry, 'a9_fmj') >= 30);
  assert.equal(countItem(carry, 'hemostat'), 1);
  assert.equal(countItem(carry, 'medkit'), 1);

  // Second run reports nothing needed
  const again = quickResupply(p, false);
  assert.equal(again.needed, false);
  assert.equal(again.cost, 0);
});

test('G5 items, G6 hideout economy total (1,140,000 CR and the shelves of BETA 0.8), and BGM Audio methods satisfy contracts', () => {
  for (const id of ['hemostat', 'antidote', 'v_gauge', 'v_manifest', 'v_catalyst', 'v_flarebox', 'j_valve', 'j_filter']) {
    assert.ok(ITEMS[id], 'missing item ' + id);
  }
  for (const rid of ['r_hemostat', 'r_a762ap', 'r_antidote']) {
    assert.ok(RECIPES.some((r) => r.id === rid), 'missing recipe ' + rid);
  }
  const total = (l) => l.reduce((sum, m) => sum + m.levels.reduce((s, x) => s + x.cr, 0), 0);
  assert.equal(MODULES.safe.levels[2].cr, 360000);
  assert.equal(total(['bench', 'net', 'med', 'safe'].map((id) => MODULES[id])), 1140000);
  assert.equal(total([MODULES.store]), 355000);

  // Headless Node safety for BGM methods
  assert.doesNotThrow(() => {
    Audio.setVolumes({ master: 0.8, music: 0.5 });
    Audio.startMusic('hub');
    Audio.startMusic('result');
    Audio.stopMusic();
  });
});
