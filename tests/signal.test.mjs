// node --test tests/signal.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { XP, TILE, SIGNAL } from '../js/config.js';
import { on } from '../js/core/events.js';
import { MAPS } from '../js/data/maps.js';
import { ITEMS } from '../js/data/items.js';
import { STATIONS, RECORDINGS, recordingsFor, archived } from '../js/data/signals.js';
import { SIGNAL_TASKS, goalText } from '../js/data/tasks.js';
import { newProfile, migrate, beginRaid, recoverInterruptedRaid, applyRaidResult, claimTask, handover,
  offersFor, buy, handoverGrids, handoverWarning } from '../js/game/profile.js';
import { countItem, autoPlace } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { Raid } from '../js/raid/raid.js';
import { aiUpdate } from '../js/raid/ai.js';
import { createSignal, updateSignal, signalTarget, inSignalRange } from '../js/raid/signal.js';
import { findPath } from '../js/world/path.js';
import { signalRoute } from '../js/ui/signalnav.js';

function profile(map = 'port') {
  const p = newProfile();
  p.xp = XP.levels[MAPS[map].minLevel - 1];
  p.flags.map = map;
  return migrate(p);
}
function start(p = profile(), seed = 42) {
  return new Raid({ profile: p, mapDef: p.flags.map, inv: beginRaid(p), seed });
}
function at(r, obj) {
  r.player.x = obj.x;
  r.player.y = obj.y;
  r.updateInteract();
}
function open(r) {
  at(r, r.signal.radio);
  assert.equal(r.interactTarget.type, 'receive');
  assert.equal(r.interact(), true);
  updateSignal(r, SIGNAL.duration);
  at(r, r.signal.cache);
  assert.equal(r.interactTarget.type, 'cache');
  assert.equal(r.interact(), true);
}
function finish(r, state = 'extracted') {
  r.end(state);
  return applyRaidResult(r.profile, r.result);
}

test('old and partial profiles retain gear, normalise IDs and reject arbitrary archive data', () => {
  const p = newProfile();
  const loadout = structuredClone(p.loadout);
  loadout.backpack.g.k = 'bp'; // existing v1 migration tags the equipped pack's grid
  delete p.flags.trackSignal;
  delete p.flags.recordings;
  for (const t of SIGNAL_TASKS) delete p.tasks[t.id];
  const q = migrate(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(q.loadout, loadout);
  assert.deepEqual(q.flags.recordings, []);
  assert.equal(q.flags.trackSignal, false);
  assert.equal(q.tasks.port_call.state, 'active');
  assert.equal(q.tasks.tide_call.state, 'locked');
  q.flags.trackSignal = 'yes';
  q.flags.recordings = ['roll', 'roll', 'constructor', 'bad', null];
  migrate(q);
  assert.deepEqual(q.flags.recordings, ['roll']);
  assert.equal(q.flags.trackSignal, false);
  assert.equal(q.tasks.port_call.state, 'done');
  q.flags.recordings = { roll: true };
  assert.deepEqual(migrate(q).flags.recordings, []);
  assert.equal(q.tasks.port_call.state, 'active');
});

for (const map of Object.keys(STATIONS)) {
  test(map + ' • reproducible accessible sites away from other loot, doors and exits', () => {
    const positions = new Set();
    for (let seed = 0; seed < 48; seed++) {
      const r = start(profile(map), seed), s = r.signal;
      assert.ok(s, 'missing signal at seed ' + seed);
      const { radio, cache } = s;
      positions.add(radio.tx + ',' + radio.ty);
      assert.ok(!r.containers.includes(cache));
      const route = (from, to) => findPath(r.map, from.x, from.y, to.x, to.y, { snap: 0, maxNodes: r.map.w * r.map.h });
      assert.ok(route(r.player, radio));
      assert.ok(route(radio, cache));
      for (const obj of [radio, cache]) {
        assert.ok(r.map.reachable(obj.tx, obj.ty));
        assert.ok(r.extracts.every((e) => obj.x < e.x || obj.x > e.x + e.w || obj.y < e.y || obj.y > e.y + e.h));
        for (const o of [...r.containers, ...r.switches, ...r.ground]) assert.ok(Math.hypot(o.x - obj.x, o.y - obj.y) > 46);
        at(r, obj);
        if (obj === radio) assert.equal(r.interactTarget?.type, 'receive');
        else assert.notEqual(r.interactTarget?.type, 'cache', 'no cache prompt until tuned');
      }
      assert.equal(cache.grid.items[0].it.id, STATIONS[map].cargo);
      assert.ok(cache.grid.items.every(({ it }) => ITEMS[it.id]));
    }
    assert.ok(positions.size > 25);
    const a = start(profile(map), 32), b = start(profile(map), 32);
    assert.deepEqual(a.signal.radio, b.signal.radio);
    const ids = (s) => [s.cache.x, s.cache.y, ...s.cache.grid.items.map(({ it }) => [it.id, it.n])];
    assert.deepEqual(ids(a.signal), ids(b.signal));
    assert.deepEqual(ids(createSignal(a)), ids(b.signal));
    assert.equal(a.rng(), b.rng(), 'placing the radio must not consume the AI random stream');
  });

  test(map + ' • a player following the guide can walk both legs and open the case', () => {
    for (const seed of [0, 3, 7, 13, 26, 42]) {
      const r = start(profile(map), seed);
      const { player, signal } = r;
      r.actors = [player]; // only movement and interaction, no combat or teleportation
      const input = { state: { move: { x: 0, y: 0 }, touch: true }, pressed: () => false };
      for (let i = 0; i < 45 * 30; i++) {
        if (['receive', 'cache'].includes(r.interactTarget?.type)) {
          assert.ok(r.interact());
          input.state.move = { x: 0, y: 0 };
        }
        if (signal.phase === 'secured') break;
        if (signal.phase !== 'receiving') {
          const { pts, to } = signalRoute(r);
          const dx = (pts[0] ?? to.x) - player.x, dy = (pts[1] ?? to.y) - player.y;
          const length = Math.hypot(dx, dy) || 1;
          input.state.move = { x: dx / length, y: dy / length };
        }
        r.update(1 / 30, input);
      }
      assert.equal(signal.phase, 'secured', 'guide failed at seed ' + seed);
      assert.ok(signal.cache.opened);
    }
  });

  test(map + ' • collecting three unique records, handing in cargo and claiming the weapon unlocks repeat purchases', () => {
    const p = profile(map);
    const tasks = SIGNAL_TASKS.filter((t) => t.goal.map === map);
    const [first, delivery, last] = tasks.map((t) => t.id);
    const st = STATIONS[map];
    const count = (id) => countItem(handoverGrids(p), id);
    const offer = () => offersFor(p).find((o) => o.id === st.weapon);
    assert.equal(tasks.length, 3);
    assert.ok(tasks.every((t) => goalText(t.goal).length > 3));
    assert.equal(offer(), undefined);
    assert.equal(buy(p, { id: st.weapon, n: 1, price: 1 }).ok, false);
    for (const entry of recordingsFor(map)) {
      const r = start(p);
      assert.equal(r.signal.recording.id, entry.id);
      open(r);
      if (!count(st.cargo)) {
        // Cargo uses the same reveal/loot rules as a normal crate. No free stash deposit.
        const c = r.signal.cache;
        r.updateLooting(2);
        assert.equal(r.revealedCount(c), 1);
        assert.equal(autoPlace(r.player.inv.pockets, c.grid.items.shift().it), true);
        r.closeLoot();
        assert.equal(r.interact(), true);
        assert.ok(!r.looting.grid.items.some((e) => e.it.id === st.cargo));
      }
      const result = finish(r);
      assert.equal(result.recording, entry);
      assert.ok(result.tasksDone.includes(first) === (entry === recordingsFor(map)[0]));
    }
    assert.equal(archived(p, map).length, 3);
    assert.equal(p.tasks[first].state, 'done');
    assert.equal(p.tasks[last].state, 'locked');
    assert.equal(p.tasks[last].progress, 3);
    const item = newItem(st.cargo);
    const warning = handoverWarning(p, item);
    assert.match(warning, /^次の依頼/);
    assert.equal(warning, '次の依頼「' + tasks[1].name + '」に必要な品です。');
    const bagWarning = handoverWarning(p, { g: { items: [{ it: item }] } });
    assert.equal(bagWarning, '次の依頼「' + tasks[1].name + '」に' + ITEMS[st.cargo].name + 'が必要です。');
    p.board.slots = [];      // (a notice of the day may ask for that very thing)
    assert.equal(handoverWarning(p, newItem(st.find)), '', 'ordinary valuables need no warning');
    assert.equal(claimTask(p, first).ok, true);
    assert.match(handoverWarning(p, item), /^依頼/);
    assert.equal(handover(p, delivery).ok, true);
    assert.equal(handoverWarning(p, item), '', 'stop warning once the cargo has been handed over');
    assert.equal(count(st.cargo), 0);
    assert.equal(claimTask(p, delivery).ok, true);
    assert.equal(p.tasks[last].state, 'done', 'no extra raids needed after the handover');
    assert.equal(offer(), undefined);
    assert.equal(claimTask(p, last).ok, true);
    assert.equal(claimTask(p, last).ok, false);
    assert.equal(count(st.weapon), 1);
    p.credits += 30000;
    assert.equal(buy(p, offer()).ok, true);
    assert.equal(count(st.weapon), 2);
    const repeat = start(migrate(JSON.parse(JSON.stringify(p))));
    assert.equal(repeat.signal.recording, null);
    open(repeat);
    assert.equal(finish(repeat).recording, null);
    assert.equal(archived(repeat.profile).length, 3);
    assert.equal(repeat.profile.tasks[last].state, 'claimed');
  });
}

test('the receiver pauses outside its radius, emits exactly three pulses and cannot be used remotely', () => {
  const r = start(), s = r.signal;
  assert.equal(s.tracking, false);
  at(r, s.radio);
  r.player.x += 4 * TILE;
  assert.equal(r.interact(), false, 'stale button');
  at(r, s.radio);
  assert.ok(r.interact());
  assert.equal(r.interact(), false, 'no second start');
  assert.equal(s.tracking, true);
  const ticks = (n) => { for (let i = 0; i < n; i++) updateSignal(r, 1 / 60); };
  ticks(180);
  const elapsed = s.elapsed;
  r.player.x += SIGNAL.radius + 1;
  assert.equal(inSignalRange(r), false);
  ticks(720);
  assert.equal(s.elapsed, elapsed);
  assert.equal(signalTarget(s), s.radio);
  assert.equal(r.noises.length, 1);
  r.player.x -= 1;
  assert.equal(inSignalRange(r), true);
  ticks(539);
  assert.equal(s.phase, 'receiving');
  ticks(1);
  assert.equal(s.phase, 'located');
  assert.equal(signalTarget(s), s.cache);
  assert.equal(r.noises.length, 3);
  for (const n of r.noises) {
    assert.equal(n.kind, 'signal');
    assert.equal(n.r, SIGNAL.noise);
    assert.equal(n.src, r.player);
    assert.equal(n.x, s.radio.x);
    assert.equal(n.y, s.radio.y);
  }
  at(r, s.cache);
  r.player.x += 2 * TILE;
  assert.equal(r.interact(), false);
  assert.equal(s.cache.opened, false);
  assert.equal(finish(r).recording, null, 'a located but unopened cache does not count');
});

test('AI responds to the broadcast even with no line of sight', () => {
  const r = start();
  at(r, r.signal.radio);
  const enemy = r.actors.find((a) => a.faction === 'stray');
  r.actors = [r.player, enemy];
  enemy.x = r.player.x + TILE * 6;
  enemy.y = r.player.y;
  r.map.raySight = () => false;
  assert.equal(r.interact(), false, 'no starting through walls');
  assert.equal(r.signal.elapsed, 0);
  delete r.map.raySight;
  assert.equal(r.interact(), true);
  r.map.raySight = () => false;
  for (let i = 0; i < 20 && enemy.brain.state === 'patrol'; i++) {
    r.t += 1 / 60;
    aiUpdate(r, enemy, 1 / 60);
  }
  assert.equal(enemy.brain.stimKind, 'signal');
  assert.ok(enemy.alert > 0);
  assert.equal(enemy.brain.stimX, r.signal.radio.x);
});

test('cache is persistent, searchable and only sends the secured event once', () => {
  const r = start();
  let secured = 0;
  const off = on('signal', (e) => { if (e.phase === 'secured') secured++; });
  try {
    open(r);
    const c = r.signal.cache;
    assert.equal(signalTarget(r.signal), null);
    assert.equal(r.signal.tracking, false);
    assert.equal(r.revealedCount(c), 0);
    for (let i = 0; i < c.total; i++) r.updateLooting(2);
    assert.ok(c.searched);
    c.grid.items.length = 0;
    r.closeLoot();
    r.updateInteract();
    assert.equal(r.interact(), true);
    assert.equal(r.looting.grid.items.length, 0);
    assert.equal(secured, 1);
    assert.equal(archived(r.profile).length, 0, 'nothing persisted before extraction');
  } finally { off(); }
});

test('death, white tide, first-raid protection and interrupted raids cannot add an entry', () => {
  for (const first of [false, true]) for (const state of ['dead', 'mia', 'restore', 'interrupt']) {
    const p = profile();
    p.flags.tutorial = first;
    const r = start(p);
    open(r);
    if (state === 'restore' || state === 'interrupt') recoverInterruptedRaid(p, { danger: state === 'interrupt' });
    else assert.equal(finish(r, state).recording, null);
    assert.equal(archived(p).length, 0, state);
    assert.equal(p.tasks.port_call.progress, 0);
    assert.equal(start(p).signal.recording.id, 'roll');
  }
});

test('map validation, duplicate protection and cross-map persistence', () => {
  const p = profile('refinery');
  const extract = (map, recordingId) => applyRaidResult(p, { map, recordingId, state: 'extracted' });
  for (const id of ['roll', 'bad', 'constructor', undefined]) assert.equal(extract('refinery', id).recording, null);
  assert.equal(extract('port', 'roll').recording.id, 'roll');
  assert.equal(extract('port', 'roll').recording, null);
  assert.equal(p.tasks.port_watch.progress, 1);
  assert.equal(p.tasks.tide_call.progress, 0);
  for (const r of RECORDINGS) extract(r.map, r.id);
  assert.deepEqual(archived(migrate(JSON.parse(JSON.stringify(p)))), RECORDINGS);
});

test('tracking guide reuses the path within a half-tile and reroutes after a door or target change', () => {
  const p = profile();
  p.flags.trackSignal = true;
  const r = start(p);
  assert.equal(r.signal.tracking, true);
  const a = signalRoute(r);
  assert.equal(a.to, r.signal.radio);
  assert.equal(a, signalRoute(r));
  r.map.version++;
  assert.notEqual(a, signalRoute(r));
  at(r, a.to);
  assert.ok(r.interact());
  updateSignal(r, 12);
  const b = signalRoute(r);
  assert.equal(b.to, r.signal.cache);
  assert.deepEqual(b.pts.slice(-2), [b.to.x, b.to.y]);
  at(r, b.to);
  assert.ok(r.interact());
  assert.equal(signalRoute(r), null);
});

test('the reward weapons fire their intended ammo and have different report ranges', () => {
  for (const [map, st] of Object.entries(STATIONS)) {
    const p = profile(map);
    p.loadout.primary = newItem(st.weapon, { ld: { a: st.ammo, n: 2 } });
    const r = start(p);
    assert.equal(r.player.tryFire(r), true);
    assert.equal(r.player.ammoInMag(), 1);
    assert.equal(r.bullets.length, 1);
    assert.equal(r.noises[0].r, ITEMS[st.weapon].noise);
  }
  assert.ok(ITEMS.smg_tern.noise < ITEMS.smg_wasp.noise);
  assert.ok(ITEMS.dmr_shear.spread < ITEMS.ar_kestrel.spread);
  assert.deepEqual(Object.keys(STATIONS), Object.keys(MAPS));
});
