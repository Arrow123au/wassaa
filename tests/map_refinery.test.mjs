// node --test tests/map_refinery.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkMap } from '../tools/mapcheck.mjs';
import { TILE, XP, RAID } from '../js/config.js';
import port from '../js/data/map_port.js';
import refinery from '../js/data/map_refinery.js';
import shipyard from '../js/data/map_shipyard.js';
import { MAPS, mapById } from '../js/data/maps.js';
import { ITEMS } from '../js/data/items.js';
import { CHAR_TO_KIND } from '../js/data/loot.js';
import { ALL_TASKS, REFINERY_TASKS, EXTRACT_NAMES_BY_MAP, SWITCH_NAMES_BY_MAP, goalText } from '../js/data/tasks.js';
import { newProfile, migrate, applyRaidResult, claimTask, taskDef } from '../js/game/profile.js';
import { autoPlace, countItem } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { GameMap } from '../js/world/map.js';
import { findPath } from '../js/world/path.js';
import { Raid } from '../js/raid/raid.js';
import { clearAll, on } from '../js/core/events.js';
import { drawRailcar } from '../js/render/refinery.js';

function profile(level = 3) {
  const p = newProfile();
  p.xp = XP.levels[level - 1];
  p.flags.map = 'refinery';
  return migrate(p);
}
function start(seed = 11, p = profile()) {
  return new Raid({ mapDef: p.flags.map, inv: p.loadout, profile: p, seed });
}
function enter(raid, ex) {
  raid.player.x = ex.x + ex.w / 2;
  raid.player.y = ex.y + ex.h / 2;
  raid.updateInteract();
}

test('refinery passes mapcheck and has its own seven routes, loot and boss', () => {
  const report = checkMap(refinery);
  assert.ok(report.ok, report.errors.join('\n'));
  assert.deepEqual(report.warnings, []);
  const map = new GameMap(refinery);
  assert.deepEqual([map.id, map.name, map.w, map.h], ['refinery', '潮見製油所', 184, 152]);
  assert.deepEqual(refinery.extracts.map(e => e.kind).sort(), ['always', 'always', 'chance', 'chance', 'paid', 'switch', 'switch']);
  assert.equal(new Set(refinery.extracts.map(e => e.id)).size, 7);
  assert.deepEqual(refinery.extracts.slice(4).map(e => e.id), ['lifeboat', 'hillpath', 'railcar']);
  assert.deepEqual(refinery.switches.map(s => s.id), ['sw_power', 'sw_turbine']);
  assert.deepEqual(new Set(map.containers.map(c => c.ch)), new Set(Object.keys(CHAR_TO_KIND)));
  const r = start();
  const boss = r.actors.find(a => a.faction === 'boss');
  assert.equal(boss.name, '残火');
  assert.equal(boss.bossMap, map.id);
  assert.equal(start(11, profile(1)).actors.find(a => a.faction === 'boss').name, '鉄面');
});

test('the railcar is dark until the generator runs, flickers while the line is charged and then shines without a break', () => {
  const [x, y, w, h] = refinery.extracts.find(e => e.id === 'railcar').rect, ex = { id: 'railcar', x: x * 32, y: y * 32, w: w * 32, h: h * 32 };
  /** How bright it is at t: null = nothing is drawn. */
  const bright = (openAt, t, seen = true) => {
    let a = null; const state = { globalAlpha: 1 }, glow = { addColorStop() {} };
    const g = new Proxy({}, { get: (_, k) => (k in state ? state[k] : k === 'fill' ? () => { a = state.globalAlpha; } : k === 'createRadialGradient' ? () => glow : () => {}), set: (_, k, v) => { state[k] = v; return true; } });
    drawRailcar(g, { ...ex, openAt }, t, 32, () => seen); return a;
  };
  const over = (openAt, from, to) => { const all = new Set(); for (let t = from; t < to; t += 0.05) all.add(bright(openAt, t)); return [...all].sort(); };
  assert.equal(bright(null, 100), null);
  assert.equal(bright(130, 140, false), null);
  assert.deepEqual(over(130, 80, 130), [0.12, 0.7]);
  assert.deepEqual(over(130, 130.05, 180), [1]);
  assert.ok([0, 1, 2].every(i => new GameMap(refinery).walkable(x + i, y - 1)), 'nothing lies between its door and its way out');
  assert.ok(refinery.props.some(p => p.kind === 'tram' && p.x === x && p.y + p.h === y - 1), 'the car ends one tile north of its way out');
});

test('a ride that comes is waited for, one that stands there already has to get its power', t => {
  t.after(clearAll);
  const profile = newProfile(), raid = new Raid({ mapDef: refinery, inv: profile.loadout, profile, seed: 31 }), said = [];
  on('toast', e => said.push(e.msg));
  const label = id => raid.extractInfo().find(e => e.id === id).label;
  assert.deepEqual([label('tug'), label('railcar')], ['要起動', '要起動']);
  raid.t = 10; for (const s of raid.switches) raid.flip(s, raid.player);
  assert.deepEqual([label('tug'), label('railcar')], ['到着まで 45秒', '動くまで 50秒']);
  raid.t = 61; raid.updateSwitchExtracts();
  assert.deepEqual(said, ['非常電源を起動。連絡曳船の到着まで 45 秒', '発電機の起動盤を起動。構内軌道車が動くまで 50 秒', '連絡曳船が到着した', '構内軌道車に電気が来た']);
  assert.deepEqual([label('tug'), label('railcar')], ['脱出可能', '脱出可能']);
});

test('the smaller map holds fewer strays, at the start and later', () => {
  assert.equal(refinery.strayCap, 31);
  assert.ok(refinery.strayCap < port.strayCap);
  for (let seed = 1; seed <= 40; seed++) {
    const r = start(seed), n = () => r.countAlive('stray');
    assert.equal(n(), refinery.strayCap - 3, n() + ' strays at the start');
    for (let i = 0; i < 6; i++) { r.t = r.nextReinforce; r.timeLeft = 300; r.updateReinforcements(); }
    assert.equal(n(), refinery.strayCap);
  }
});

test('a level-3 map choice survives loading, older or invalid choices safely resolve to port', () => {
  assert.deepEqual(Object.keys(MAPS), ['port', 'refinery', 'shipyard', 'cape']);
  assert.equal(MAPS.port, port);
  assert.equal(MAPS.refinery, refinery);
  assert.equal(MAPS.shipyard, shipyard);
  assert.equal(mapById('refinery'), refinery);
  assert.equal(mapById('refinery', 2), port);
  assert.equal(mapById('refinery', 3), refinery);
  for (const id of [undefined, null, 'deleted', 'constructor', '__proto__', ['refinery']]) {
    assert.equal(mapById(id), port);
  }
  assert.equal(newProfile().flags.map, 'port');
  const old = profile();
  delete old.flags.map;
  old.hideout.bench = 1;
  old.tasks.first_run.state = 'claimed';
  for (const t of REFINERY_TASKS) delete old.tasks[t.id];
  const p = migrate(JSON.parse(JSON.stringify(old)));
  assert.equal(p.flags.map, 'port');
  assert.deepEqual(p.hideout, old.hideout);
  assert.deepEqual(p.loadout.pouch, old.loadout.pouch);
  assert.equal(p.tasks.first_run.state, 'claimed');
  assert.equal(p.tasks.power_on.state, 'active');
  p.flags.map = 'refinery';
  assert.equal(start(1, migrate(JSON.parse(JSON.stringify(p)))).map.id, 'refinery');
  p.xp = XP.levels[2] - 1;
  assert.equal(migrate(p).flags.map, 'port');
  p.flags.map = 'refinery'; // even direct deployment cannot bypass the level gate
  assert.equal(start(1, p).map.id, 'port');
  assert.ok(REFINERY_TASKS.every(t => profile(2).tasks[t.id].state === 'locked'));
});

test('all entry points have a walkable path to the panel and all exits with the vault sealed', () => {
  const map = new GameMap(refinery);
  const center = n => (n + 0.5) * TILE;
  const goals = refinery.extracts.map(({ rect: [x, y, w, h] }) => [x + Math.floor(w / 2), y + Math.floor(h / 2)]);
  goals.push(...refinery.switches.map(s => [s.x, s.y]));
  for (const p of refinery.playerSpawns) for (const [x, y] of goals) {
    const path = findPath(map, center(p.x), center(p.y), center(x), center(y), { snap: 0, maxNodes: map.w * map.h });
    assert.deepEqual(path?.slice(-2), [center(x), center(y)], 'path from ' + [p.x, p.y] + ' to ' + [x, y]);
  }
});

test('the painted tanks and flare stop vision and fire, rack tiles are low cover', () => {
  const m = new GameMap(refinery);
  for (const { x, y, r } of [...refinery.tanks, refinery.flare]) {
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
      if (Math.hypot(a, b) >= r + 0.4) continue;
      assert.ok(m.blocksMove(x + a, y + b) && m.blocksSight(x + a, y + b));
      assert.equal(m.bulletBlock(x + a, y + b), 2);
    }
  }
  for (const { x, y, w, h } of refinery.racks) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      assert.ok(m.blocksMove(i, j) && !m.blocksSight(i, j));
      assert.equal(m.bulletBlock(i, j), 1);
    }
  }
});

test('the control vault needs a card and cannot be reached from its exterior wall', () => {
  const r = start();
  const m = r.map, d = m.doors[0];
  assert.equal(m.doors.length, 4);
  assert.equal(m.doors.filter(dr => !dr.vault).length, 1);
  assert.ok(!d.vault, 'the control vault is still door 0');
  assert.equal(m.reachable(d.tx, d.ty - 1), false);
  assert.equal(m.reachable(d.tx, d.ty + 1), true);
  r.player.x = (d.tx + 0.5) * TILE; r.player.y = (d.ty + 1.5) * TILE;
  r.updateInteract();
  assert.equal(r.interactTarget.type, 'door');
  assert.equal(r.interact(), false);
  assert.equal(m.reachable(d.tx, d.ty - 1), false);
  assert.ok(autoPlace(r.player.inv.pouch, newItem('key_vault')));
  assert.ok(r.interact());
  assert.ok(m.reachable(d.tx, d.ty - 1));
});

test('the northern gate charges only after successful payment and stays open', () => {
  const r = start();
  const gate = r.extracts.find(e => e.kind === 'paid');
  enter(r, gate);
  assert.equal(gate.cost, 4000);
  r.profile.credits = gate.cost - 1;
  assert.equal(r.interactTarget.type, 'pay');
  assert.equal(r.interact(), false);
  assert.equal(r.profile.credits, gate.cost - 1);
  assert.equal(r.usable(gate), false);
  r.profile.credits++;
  assert.ok(r.interact());
  r.updateInteract();
  assert.ok(r.usable(gate));
  assert.notEqual(r.interactTarget?.type, 'pay');
  assert.equal(r.profile.credits, 0);
  r.updateExtract(RAID.extractTime);
  assert.equal(r.result.exId, gate.id);
});

test('tidal flats reveal their seeded availability on approach', () => {
  const states = new Set();
  for (let seed = 1; seed <= 20 && states.size < 2; seed++) {
    const r = start(seed), ex = r.extracts.find(e => e.kind === 'chance');
    const status = () => r.extractInfo().find(e => e.id === ex.id).status;
    assert.equal(status(), 'unknown');
    enter(r, ex);
    r.updateExtract(RAID.extractTime);
    states.add(status());
    assert.equal(status(), ex.open ? 'open' : 'closed');
    assert.equal(r.result?.exId, ex.open ? ex.id : undefined);
    assert.equal(start(seed).extracts.find(e => e.id === ex.id).open, ex.open);
  }
  assert.deepEqual(states, new Set(['closed', 'open']));
});

test('the tug arrives 45s after the panel is operated, with no early extraction', () => {
  const r = start();
  const ex = r.extracts.find(e => e.kind === 'switch');
  const s = r.switches.find(s => s.id === ex.switchId);
  const status = () => r.extractInfo().find(e => e.id === ex.id).status;
  assert.equal(status(), 'locked');
  enter(r, ex);
  r.updateExtract(RAID.extractTime);
  assert.equal(r.result, null);
  r.player.x = s.x; r.player.y = s.y; r.t = 10;
  r.updateInteract();
  assert.equal(r.interactTarget.label, '非常電源を起動');
  assert.ok(r.interact());
  assert.equal(ex.openAt, 55);
  enter(r, ex);
  r.t = 54.99;
  r.updateSwitchExtracts(); r.updateExtract(RAID.extractTime);
  assert.equal(status(), 'pending');
  assert.equal(r.extracting, null);
  r.t = 55;
  r.updateSwitchExtracts();
  assert.equal(status(), 'open');
  assert.ok(ex.open);
  r.updateExtract(RAID.extractTime - 1);
  assert.equal(r.result, null);
  r.updateExtract(1);
  assert.deepEqual(r.result.switches, ['sw_power']);
  assert.equal(r.result.exName, '連絡曳船');
  assert.equal(r.result.map, 'refinery');

  // The second job stays locked until the first reward is claimed, but credit is retained.
  const p = r.profile;
  applyRaidResult(p, r.result);
  assert.equal(p.tasks.power_on.state, 'done');
  assert.equal(p.tasks.tug_home.state, 'locked');
  assert.equal(p.tasks.first_run.progress, 0);
  const q = migrate(JSON.parse(JSON.stringify(p)));
  assert.ok(claimTask(q, 'power_on').ok);
  assert.equal(q.tasks.tug_home.state, 'done');
  const before = countItem([q.stash], 'v_tools');
  assert.ok(claimTask(q, 'tug_home').ok);
  assert.equal(countItem([q.stash], 'v_tools'), before + 1);
  assert.equal(claimTask(q, 'tug_home').ok, false);
});

test('job ids, rewards and Japanese goal names resolve across all maps', () => {
  assert.equal(new Set(ALL_TASKS.map(t => t.id)).size, ALL_TASKS.length);
  for (const map of Object.values(MAPS)) {
    for (const e of map.extracts) assert.equal(EXTRACT_NAMES_BY_MAP[map.id][e.id], e.name);
    for (const s of map.switches) assert.equal(SWITCH_NAMES_BY_MAP[map.id][s.id], s.name);
  }
  assert.equal(REFINERY_TASKS.length, 7);
  for (const t of REFINERY_TASKS) {
    assert.equal(t.goal.map, refinery.id);
    assert.ok(t.minLevel >= refinery.minLevel && t.minLevel <= 4);
    assert.equal(taskDef(t.id), t);
    for (const id of t.requires) assert.ok(ALL_TASKS.indexOf(taskDef(id)) >= 0 && ALL_TASKS.indexOf(taskDef(id)) < ALL_TASKS.indexOf(t));
    for (const [id, n] of t.reward.items) assert.ok(ITEMS[id] && Number.isInteger(n) && n > 0);
  }
  assert.equal(goalText(taskDef('power_on').goal), '非常電源を起動する');
  assert.equal(goalText(taskDef('tug_home').goal), '連絡曳船で脱出する');
  assert.equal(goalText(taskDef('last_ember').goal), '残火を倒す');
  assert.equal(goalText(taskDef('iron_mask').goal), '鉄面を倒す');
  assert.equal(goalText(taskDef('last_train').goal), '最終貨物便で脱出する');
});

test('jobs credit the actual raid, never the hub selection or the other boss', () => {
  const p = profile(5);
  p.tasks.iron_mask.state = 'active';
  p.tasks.signal_on.state = 'active';
  p.flags.map = 'port';
  applyRaidResult(p, { map: 'refinery', state: 'extracted', kills: { boss: 1 }, switches: ['sw_signal'] });
  assert.equal(p.tasks.last_ember.state, 'done');
  for (const id of ['iron_mask', 'first_run', 'signal_on']) assert.equal(p.tasks[id].progress, 0);
  p.flags.map = 'refinery';
  applyRaidResult(p, { state: 'extracted', kills: { boss: 1 }, switches: ['sw_power'] }); // old results default to port
  assert.equal(p.tasks.power_on.progress, 0);
  assert.equal(p.tasks.first_run.state, 'done');
  assert.equal(p.tasks.iron_mask.state, 'done');
  assert.equal(p.stats.kills.boss, 2);
});
