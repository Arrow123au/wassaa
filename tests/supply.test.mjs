// node --test tests/supply.test.mjs — the mid-raid supply crate (封鎖物資箱) under its red hand flare
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAID, SUPPLY, TILE, XP } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { MAPS } from '../js/data/maps.js';
import { ITEMS } from '../js/data/items.js';
import { CONTAINERS, SUPPLY_CRATE, rollSupplyDrop } from '../js/data/loot.js';
import { allItems, autoPlace, countItem, makeGrid } from '../js/game/inventory.js';
import { itemValue } from '../js/game/itemutil.js';
import { newProfile, migrate, beginRaid } from '../js/game/profile.js';
import { aiFree } from '../js/raid/ai.js';
import { Raid } from '../js/raid/raid.js';
import { isLocked } from '../js/raid/lock.js';
import { supplyState, updateSupply } from '../js/raid/supply.js';
import { FX } from '../js/render/fx.js';
import { drawContainer } from '../js/render/sprites.js';

const DT = 1 / 30;
const STAGE = { port: 26000, refinery: 38000, shipyard: 54000, cape: 72000 };
const LEVEL = Object.fromEntries(Object.keys(STAGE).map((id) => [id, MAPS[id].minLevel ?? 1]));

function start(map, seed, o = {}) {
  const p = newProfile();
  p.xp = XP.levels[LEVEL[map] - 1];
  p.flags.map = map;
  p.flags.tutorial = false;
  migrate(p);
  return new Raid({ mapDef: map, inv: beginRaid(p), profile: p, seed, dev: { god: true }, ...o });
}
/** The AI neither sees nor hears the player: what it does is because of the crate. */
function ghost(r) {
  const hostile = r.hostile.bind(r);
  r.hostile = (a, b) => a !== r.player && b !== r.player && hostile(a, b);
  return r;
}
/** Put the runner on some reachable tile. */
function wander(r, seed) {
  const m = r.map, rng = makeRng(seed);
  for (;;) {
    const tx = rng.int(1, m.w - 2), ty = rng.int(1, m.h - 2);
    if (!m.reachable(tx, ty)) continue;
    r.player.x = (tx + 0.5) * TILE; r.player.y = (ty + 0.5) * TILE;
    return;
  }
}
/** Let the crate land now, whatever the AI has been doing so far. */
function land(r, alone = false) {
  if (alone) r.actors = [r.player];
  r.t = r.supplyDropAt;
  r.timeLeft = r.timeLimit - r.t;
  updateSupply(r, DT);
  return r.supplyDrop;
}
function run(r, seconds, each) {
  for (let i = 0; i < seconds / DT && r.state === 'play'; i++) { r.update(DT, null); each?.(); }
}
/** An AI on the reachable tile whose distance from the crate is closest to n tiles. */
function guest(r, d, kind, n, info = {}) {
  const m = r.map, dist = steps(r);
  let best = null, off = Infinity;
  dist.forEach((s, i) => {
    const x = (i % m.w + 0.5) * TILE, y = (Math.floor(i / m.w) + 0.5) * TILE, o = Math.abs(Math.hypot(x - d.x, y - d.y) / TILE - n);
    if (s >= 0 && o < off) { off = o; best = [x, y]; }
  });
  return r.spawnAI(kind, ...best, info);
}
const ids = (grid) => grid.items.map(({ it, x, y }) => [it.id, it.n, it.d, it.q, x, y]);
const world = (r) => ({
  actors: r.actors.map((a) => [a.faction, a.x, a.y, a.hp, a.face, a.inv.primary?.id, a.inv.carry?.map((i) => i.id)]),
  containers: r.containers.filter((c) => c.kind !== 'supply').map((c) => [c.kind, c.x, c.y, ids(c.grid)]),
  ground: r.ground.map((g) => [g.x, g.y, g.it.id, g.it.n]),
  extracts: r.extracts.map((e) => [e.id, e.open, e.x, e.y]),
  signal: r.signal && [r.signal.radio.x, r.signal.radio.y, r.signal.cache.x, r.signal.cache.y, ids(r.signal.cache.grid)],
  reinforce: r.nextReinforce,
  player: [r.player.x, r.player.y],
});
/** Steps on foot from the player to every tile, on a copy of the tiles if given (independent of the code under test). */
function steps(r, blocked = -1) {
  const m = r.map, dist = new Int32Array(m.w * m.h).fill(-1);
  const q = [Math.floor(r.player.y / TILE) * m.w + Math.floor(r.player.x / TILE)];
  dist[q[0]] = 0;
  for (const id of q) for (const d of [1, -1, m.w, -m.w]) {
    const n = id + d;
    if (n === blocked || dist[n] >= 0 || !m.walkable(n % m.w, Math.floor(n / m.w))) continue;
    dist[n] = dist[id] + 1;
    q.push(n);
  }
  return dist;
}

for (const map of Object.keys(STAGE)) {
  test(map + ' • the same seed gives the same raid with and without the crate', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const a = start(map, seed), b = start(map, seed, { supply: false });
      assert.deepEqual(world(a), world(b), 'seed ' + seed);
      assert.equal(a.rng(), b.rng(), 'scheduling the crate must not consume the raid\'s random stream');
      assert.equal(b.supplyDropAt, Infinity);
      assert.ok(a.supplyDropAt >= SUPPLY.at[0] && a.supplyDropAt <= SUPPLY.at[1]);
      assert.equal(a.supplyDropAt, start(map, seed).supplyDropAt);
    }
    // the whole raid with everybody in it, up to the moment of the landing
    const a = start(map, 5), b = start(map, 5, { supply: false });
    ghost(a); ghost(b);
    while (!a.supplyDrop && a.t < SUPPLY.at[1] + 5) { a.update(DT, null); b.update(DT, null); }
    assert.ok(a.supplyDrop);
    assert.deepEqual(world(a), world(b), 'the raids went different ways before it landed');
    assert.equal(a.rng(), b.rng(), 'the landing took numbers from the raid\'s stream');
    // and with nobody left to react to it, the landing itself takes nothing from the raid's stream either
    const c = start(map, 6), d = start(map, 6, { supply: false });
    assert.ok(land(c, true));
    d.actors = [d.player];
    d.t = c.t;
    for (const r of [c, d]) { r.nextReinforce = Infinity; run(r, 20); }
    assert.equal(c.rng(), d.rng());
    assert.equal(b.supplyDrop, null);
  });

  test(map + ' • it lands in the open, on its own, out of sight and within reach', () => {
    const places = new Set();
    for (let seed = 1; seed <= 60; seed++) {
      const r = start(map, seed), m = r.map, p = r.player;
      if (seed % 3) wander(r, seed);                        // the runner can be anywhere by then
      const tiles = m.tiles.slice(), before = steps(r), version = m.version;
      const d = land(r), tag = map + ' seed ' + seed;
      assert.ok(d, tag + ' no crate');
      const id = d.ty * m.w + d.tx;
      places.add(id);
      assert.ok('",.:'.includes(String.fromCharCode(tiles[id])), tag + ' not outdoors');
      assert.ok(before[id] >= SUPPLY.walk[0] && before[id] <= SUPPLY.walk[1], tag + ' walk ' + before[id]);
      const away = Math.hypot(d.x - p.x, d.y - p.y);
      assert.ok(away >= SUPPLY.apart * TILE, tag + ' just behind the wall');
      assert.ok(away > r.cond.visRange || !r.los(p.x, p.y, d.x, d.y), tag + ' in sight');
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y) assert.ok(m.walkable(d.tx + x, d.ty + y), tag + ' boxed in');
      // solid, but nobody is cut off by it
      assert.ok(m.blocksMove(d.tx, d.ty) && m.version > version);
      const after = steps(r, id);
      for (let i = 0; i < before.length; i++) assert.equal(after[i] >= 0, before[i] >= 0 && i !== id, tag + ' cut off a tile');
      // nothing else within two tiles, and exits and the boss's post further away than that
      const near = (o) => Math.max(Math.abs(Math.floor(o.x / TILE) - d.tx), Math.abs(Math.floor(o.y / TILE) - d.ty));
      const other = [...r.containers.filter((c) => c !== d.container), ...r.ground, ...r.switches, ...r.actors, r.signal?.radio, r.signal?.cache].filter(Boolean);
      for (const o of other) assert.ok(near(o) > 2, tag + ' beside ' + (o.kind || o.id || o.name));
      for (const o of m.doors) assert.ok(Math.max(Math.abs(o.tx - d.tx), Math.abs(o.ty - d.ty)) > 2, tag + ' beside a door');
      for (const e of r.extracts) {
        const dx = Math.max(e.x - d.x, 0, d.x - e.x - e.w), dy = Math.max(e.y - d.y, 0, d.y - e.y - e.h);
        assert.ok(Math.max(dx, dy) > SUPPLY.exitGap * TILE, tag + ' at ' + e.name);
      }
      const post = m.def.boss;
      if (post) assert.ok(Math.hypot(d.x - post.x * TILE, d.y - post.y * TILE) > SUPPLY.bossGap * TILE, tag + ' at the boss');
      // one prompt from every side
      r.actors = [p];
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
        if (!x && !y) continue;
        p.x = d.x + x * TILE; p.y = d.y + y * TILE;
        r.updateInteract();
        assert.equal(r.interactTarget?.obj, d.container, tag);
        assert.equal(r.interactTarget.label, '封鎖物資箱を調べる');
      }
    }
    assert.ok(places.size > 45, 'always the same places: ' + places.size);
    const a = land(start(map, 9)), b = land(start(map, 9));
    assert.deepEqual([a.x, a.y, ids(a.container.grid)], [b.x, b.y, ids(b.container.grid)]);
  });

  test(map + ' • the contents suit the stage', () => {
    const rng = makeRng(77), level = LEVEL[map], seen = new Set(), n = 1500, pieces = level === 1 ? 6 : 5;
    assert.ok(SUPPLY_CRATE.grid[0] <= Math.max(...Object.values(CONTAINERS).map((c) => c.grid[0])), 'too wide for the loot screen of a small phone');
    let sum = 0, low = Infinity, high = 0;
    for (let i = 0; i < n; i++) {
      const items = rollSupplyDrop(rng, level), grid = makeGrid(...SUPPLY_CRATE.grid, 'loot');
      for (const it of items) assert.ok(autoPlace(grid, it), 'does not fit');
      assert.equal(items.length, pieces, 'something was left out for want of room');
      assert.equal(countItem([grid], 'v_flarebox'), 1);
      const guns = items.filter((it) => ITEMS[it.id].type === 'weapon');
      assert.equal(guns.length, 1);
      const rounds = items.find((it) => ITEMS[it.id].type === 'ammo');
      assert.equal(ITEMS[rounds.id].caliber, ITEMS[guns[0].id].caliber, 'spare rounds for another gun');
      for (const it of items) {
        seen.add(it.id);
        if (it.ld) seen.add(it.ld.a);
        if (ITEMS[it.id].uses) assert.equal(it.q ?? ITEMS[it.id].uses, ITEMS[it.id].uses, 'a sealed crate holds nothing used');
      }
      const v = items.reduce((s, it) => s + itemValue(it), 0);
      sum += v; low = Math.min(low, v); high = Math.max(high, v);
    }
    const mean = sum / n;
    assert.ok(Math.abs(mean / STAGE[map] - 1) < 0.05, map + ' is worth ' + Math.round(mean));
    assert.ok(low > STAGE[map] * 0.55 && high < STAGE[map] * 1.55, map + ' ' + low + '..' + high);
    if (level === 1) for (const id of seen) assert.ok(!/_ap$|^(br_|dmr_|key_)/.test(id), id + ' is nothing for beginners');
    // the crate in the raid uses the stage of its map
    let total = 0;
    for (let seed = 1; seed <= 25; seed++) total += land(start(map, seed), true).container.grid.items.reduce((s, e) => s + itemValue(e.it), 0);
    assert.ok(Math.abs(total / 25 / STAGE[map] - 1) < 0.15, map + ' in the raid ' + Math.round(total / 25));
  });

  test(map + ' • a few enemies come to look, once each, and the boss stays home', () => {
    let raids = 0, visited = 0;
    for (let seed = 11; seed <= 18; seed++) {
      const r = ghost(start(map, seed));                    // a whole raid up to the landing
      run(r, r.supplyDropAt - 0.5);
      for (let i = 0; i < 4 && !r.supplyDrop; i++) {        // somewhere without an exit under the runner's feet
        wander(r, seed + i * 100);
        run(r, 3.5);
      }
      const d = r.supplyDrop;
      assert.ok(d);
      const log = new Map();
      run(r, 75, () => {
        for (const a of r.actors) {
          if (a === r.player || a.dead) continue;
          assert.ok(!a.brainError);
          const b = a.brain, here = Math.hypot(a.x - d.x, a.y - d.y) < 8 * TILE;
          const l = log.get(a) || log.set(a, { trips: 0, was: '', stay: 0, came: false }).get(a);
          const going = b.cont === d.container || (b.state === 'investigate' && b.stimKind === 'supply');
          if (going && !l.was) l.trips++;
          l.was = going;
          if (l.trips && here) { l.came = true; l.stay += DT; }
          // rivals look into every container on their way and may find this one by themselves
          if (going) assert.ok(d.called.has(a) || b.kind === 'rival', b.kind + ' came without being called');
        }
      });
      for (const a of d.called) assert.ok(['stray', 'warden', 'rival'].includes(a.brain.kind) && a.brain.role !== 'sentry', a.brain.kind + ' ' + a.brain.role);
      const came = [...log.values()].filter((l) => l.came);
      assert.ok(d.called.size <= SUPPLY.callers[1]);
      for (const [a, l] of log) assert.ok(l.trips <= 1 || a.brain.kind === 'rival', 'sent back to the crate again and again');
      for (const l of came) assert.ok(l.stay < 70, 'stuck at the crate for ' + l.stay.toFixed(0) + ' s');
      raids++;
      if (came.length) visited++;
    }
    assert.ok(visited >= raids * 0.7, 'nobody came in ' + (raids - visited) + ' of ' + raids + ' raids');
  });
}

test('rollSupplyDrop works without a map and between the stages', () => {
  const worth = (level) => { const rng = makeRng(3); let v = 0; for (let i = 0; i < 400; i++) v += rollSupplyDrop(rng, level).reduce((s, it) => s + itemValue(it), 0); return v / 400; };
  assert.equal(worth(undefined), worth(7));
  assert.equal(worth(6), worth(5));
  assert.equal(worth(4), worth(3));
  assert.equal(worth(2), worth(1));
  assert.equal(worth(9), worth(7));
  assert.equal(worth(0), worth(1));
});

test('noises without a source are harmless for every kind of AI', () => {
  const r = ghost(start('port', 4));
  const p = r.player;
  for (const [k, info] of [['stray', {}], ['warden', {}], ['warden', { role: 'sentry' }], ['rival', {}]]) r.spawnAI(k, p.x, p.y, info);
  for (const kind of ['supply', 'loot', 'switch', 'shot', 'step', 'signal', 'impact']) {
    for (const a of [...r.actors]) if (a !== p && !a.dead) r.emitNoise(a.x + 90, a.y, SUPPLY.noise, kind, null);
    run(r, 0.7);
  }
  assert.ok(r.actors.every((a) => !a.brainError));
});

test('the boss, its guards and sentries never leave their posts for it', () => {
  const r = start('port', 8), d = land(r, true);
  r.hostile = () => false;                               // nobody has anything else on their mind
  r.nextReinforce = Infinity;
  const boss = guest(r, d, 'boss', 6), stay = [boss, guest(r, d, 'warden', 6, { role: 'guard', leader: boss }), guest(r, d, 'warden', 6, { role: 'sentry' })];
  const come = ['stray', 'warden', 'rival'].map((k) => guest(r, d, k, 6));
  run(r, DT);
  for (const a of stay) assert.ok(!aiFree(a, d.x, d.y), a.brain.kind + ' ' + a.brain.role);
  for (const a of come) assert.ok(aiFree(a, d.x, d.y), a.brain.kind + ' ' + a.brain.state);
  d.calls = 6;
  for (let i = 0; i < 6; i++) { d.callAt = 0; updateSupply(r, DT); }
  assert.ok(d.called.size === come.length && come.every((a) => d.called.has(a)), [...d.called].map((a) => a.brain.kind).join());
});

test('a rival who sees the light goes first, however near the others are', () => {
  const r = ghost(start('port', 8));
  r.actors = [r.player];
  r.nextReinforce = Infinity;
  const d = land(r);
  run(r, 1);
  const stray = guest(r, d, 'stray', 5), rival = guest(r, d, 'rival', 30);
  run(r, DT);
  d.calls = 2;
  for (const n of [1, 2]) { d.callAt = 0; updateSupply(r, DT); assert.equal(d.called.size, n); }
  assert.deepEqual([...d.called], [rival, stray]);
});

test('each wave of reinforcements brings a new rival if none is left, far from the player and in time for the crate', () => {
  assert.ok(RAID.reinforceFirst[1] <= SUPPLY.at[0]);
  for (const map of Object.keys(STAGE)) for (let seed = 1; seed <= 12; seed++) {
    const r = start(map, seed), rivals = () => r.actors.filter((a) => a.faction === 'rival' && !a.dead);
    const wave = () => { r.t = r.nextReinforce; r.timeLeft = r.timeLimit - r.t; r.updateReinforcements(); };
    assert.ok(r.nextReinforce >= RAID.reinforceFirst[0] && r.nextReinforce <= RAID.reinforceFirst[1]);
    const before = rivals();
    assert.equal(before.length, MAPS[map].rivals ?? 2);
    wave();
    assert.deepEqual(rivals(), before, 'one more although every rival is alive');
    for (const a of before) r.kill(a, null);
    wave();
    const [a, more] = rivals(), p = r.player;
    assert.ok(a && !more, map + ' seed ' + seed);
    assert.ok(Math.hypot(a.x - p.x, a.y - p.y) > 860, 'he came in beside the player');
    assert.ok(r.map.spawnTiles.some(([x, y]) => Math.hypot(a.x - (x + 0.5) * TILE, a.y - (y + 0.5) * TILE) < 2 * TILE), 'not at an entry');
    assert.ok(a.brain.leaveAt > r.t + 200);
    assert.ok(r.countAlive('stray') <= (MAPS[map].strayCap ?? RAID.strayCap));
  }
});

test('the result knows that the crate was opened, also if everything seen was taken', () => {
  const r = ghost(start('port', 3)), d = land(r, true), c = d.container, p = r.player;
  r.nextReinforce = Infinity;
  p.x = d.x + TILE; p.y = d.y;
  r.updateInteract();
  assert.ok(r.interact());
  for (let i = 0; i < 200 && !c.revealed; i++) run(r, DT);
  assert.equal(c.revealed, 1);
  const seen = c.grid.items.find((e) => c.seen.has(e.it.u));
  c.grid.items.splice(c.grid.items.indexOf(seen), 1);
  r.closeLoot();
  r.end('extracted');
  assert.equal(r.result.supplyOpened, true);
  const other = ghost(start('port', 3));
  land(other, true).container.opened = true;               // a rival was there, not the player
  other.end('extracted');
  assert.equal(other.result.supplyOpened, false);
});

test('nobody who is after somebody else is called away', () => {
  const r = ghost(start('port', 8));
  r.actors = [r.player];
  r.nextReinforce = Infinity;                            // nobody new who would hear it too
  const d = land(r);
  run(r, 1);                                             // everybody has heard it land
  const busy = guest(r, d, 'stray', 5), free = guest(r, d, 'stray', 9);
  run(r, DT);                                            // the enemies' map of the ground knows of the crate now
  busy.brain.state = 'investigate'; busy.brain.stimKind = 'step';
  d.calls = 1; d.callAt = 0;
  updateSupply(r, DT);
  assert.deepEqual([...d.called], [free]);
  assert.equal(busy.brain.stimKind, 'step');
});

test('a rival needs time and leaves with one piece, which stays on the body', () => {
  const r = ghost(start('shipyard', 21));
  const d = land(r, true), c = d.container, n = c.grid.items.length;
  const best = c.grid.items.map((e) => e.it).reduce((a, b) => (itemValue(b) > itemValue(a) ? b : a));
  const thief = guest(r, d, 'rival', 5);
  const had = thief.inv.carry.length;
  r.nextReinforce = Infinity;
  run(r, 1);
  d.calls = 1; d.callAt = 0;
  run(r, 1);
  assert.equal(thief.brain.cont, c);
  r.emitNoise(thief.x, thief.y + 60, 400, 'loot', null);   // something holds it up on the way
  run(r, 0.5);
  assert.notEqual(thief.brain.state, 'patrol');
  let arrived = null;
  run(r, 60, () => {
    if (arrived === null && thief.brain.rphase === 'loot') arrived = r.t;
    if (arrived !== null && r.t < arrived + SUPPLY.rummage[0] - 0.1) assert.equal(c.grid.items.length, n, 'gone the moment it arrived');
  });
  assert.ok(arrived !== null, 'the rival never looked into the crate');
  assert.ok(c.opened);
  assert.equal(c.grid.items.length, n - 1);
  assert.equal(thief.inv.carry.length, had + 1);
  assert.ok(thief.inv.carry.includes(best));
  assert.equal(supplyState(d), 'burning');
  r.kill(thief, r.player);
  assert.ok(allItems([thief.loot]).includes(best), 'the piece is lost with the thief');
  // nothing disappears under the player's hands
  const q = ghost(start('shipyard', 21)), e = land(q, true), other = guest(q, e, 'rival', 5);
  q.nextReinforce = Infinity;
  q.player.x = e.x + TILE; q.player.y = e.y;
  q.updateInteract();
  assert.ok(q.interact());
  e.calls = 1; e.callAt = 0;
  let tried = 0;
  run(q, 40, () => { if (other.brain.rphase === 'loot' && other.brain.cont === e.container) tried++; });
  assert.ok(tried > SUPPLY.rummage[0] / DT - 5, 'the second rival never got to it');
  assert.equal(q.looting?.obj, e.container);
  assert.equal(e.container.grid.items.length, n);
  assert.ok(!other.brainError);
});

test('it burns for a while, stays lootable, and says when it is empty', () => {
  clearAll();
  const events = [], toasts = [];
  on('supply_drop', (e) => events.push(e.drop));
  on('toast', (e) => toasts.push(e.msg));
  const r = ghost(start('port', 3));
  const d = land(r, true), c = d.container, p = r.player;
  r.nextReinforce = Infinity;
  assert.deepEqual(events, [d]);
  assert.deepEqual(toasts, ['赤い発炎筒が灯った。封鎖物資箱を地図に記録']);
  assert.ok(d.active && c.burning && !d.reached);
  assert.equal(supplyState(d), 'burning');
  assert.ok(r.noises.some((s) => s.kind === 'supply' && s.src === null));
  run(r, SUPPLY.burn - 1);
  assert.ok(d.active && !d.reached);
  assert.equal(r.noises.length, 0, 'it is loud once, not all the time');
  run(r, 2);
  assert.ok(!d.active && !c.burning);
  assert.equal(supplyState(d), 'out');
  const called = d.called.size;
  p.x = d.x + TILE; p.y = d.y;
  run(r, 0.1);
  assert.equal(r.interactTarget?.obj, c);
  assert.ok(r.interact());
  assert.equal(r.looting?.obj, c);
  for (let i = 0; i < 90 && !c.searched; i++) run(r, 1);
  assert.ok(c.searched);
  assert.equal(supplyState(d), 'out');
  c.grid.items = [];
  run(r, 0.1);
  assert.equal(supplyState(d), 'empty');
  r.closeLoot();
  r.updateInteract();
  assert.equal(r.interactTarget?.label, '封鎖物資箱（空）');
  assert.equal(events.length, 1);
  assert.equal(toasts.filter((t) => t.includes('封鎖物資箱')).length, 1);
  assert.equal(d.called.size, called);
  // emptied while the flare still burns: it goes out at once
  const e = land(start('port', 3), true);
  e.container.searched = true;
  e.container.grid.items = [];
  const q = start('port', 3);
  q.actors = [q.player]; q.supplyDrop = e;
  updateSupply(q, DT);
  assert.ok(!e.active && !e.container.burning);
  assert.equal(supplyState(e), 'empty');
  clearAll();
});

test('it counts as reached once the player stands before it', () => {
  // a tile at that distance, with or without a clear view of the crate
  const near = (r, d, min, max, seen) => {
    for (let ty = d.ty - max; ty <= d.ty + max; ty++) for (let tx = d.tx - max; tx <= d.tx + max; tx++) {
      const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE, q = Math.hypot(tx - d.tx, ty - d.ty);
      if (q >= min && q < max && r.map.walkable(tx, ty) && r.los(x, y, d.x, d.y) === seen) return { x, y };
    }
    return null;
  };
  let walls = 0;
  for (let seed = 1; seed <= 40; seed++) {                  // about one crate in five lands near a wall
    const r = start('refinery', seed), d = land(r, true), at = (o) => { Object.assign(r.player, o); updateSupply(r, DT); return d.reached; };
    updateSupply(r, DT);
    assert.equal(d.reached, false);
    assert.equal(at(near(r, d, 6, 12, true)), false, 'seen from afar is not reached');
    const behind = near(r, d, 2, 4, false);
    if (behind) { walls++; assert.equal(at(behind), false, 'behind a wall is not reached'); }
    assert.equal(at(near(r, d, 2, 4, true)), true);
    assert.equal(at(near(r, d, 6, 12, true)), true, 'the marker must not come back');
  }
  assert.ok(walls > 0, 'no wall near any of the crates');
});

test('it never lands too late, during an extraction or a reception, or after the end', () => {
  // The tile five steps east of the receiver must be reachable for the reception check.
  const due = (seed = 3) => { const r = start('port', seed); r.actors = [r.player]; r.t = r.supplyDropAt; r.timeLeft = r.timeLimit - r.t; return r; };
  const late = due();
  late.timeLeft = SUPPLY.minLeft - 1;
  updateSupply(late, DT);
  late.timeLeft = 400;
  updateSupply(late, DT);
  assert.equal(late.supplyDrop, null);
  assert.equal(late.supplyDropAt, Infinity);
  const enough = due();
  enough.timeLeft = SUPPLY.minLeft;
  updateSupply(enough, DT);
  assert.ok(enough.supplyDrop);

  const leaving = due();
  leaving.extracting = { ex: leaving.extracts[0], t: 1 };
  updateSupply(leaving, DT);
  assert.equal(leaving.supplyDrop, null);
  leaving.extracting = null;
  updateSupply(leaving, DT);
  assert.ok(leaving.supplyDrop);

  const listening = due();
  listening.signal.phase = 'receiving';
  listening.player.x = listening.signal.radio.x; listening.player.y = listening.signal.radio.y;
  updateSupply(listening, DT);
  assert.equal(listening.supplyDrop, null);
  const { tx, ty } = listening.signal.radio, away = [[5, 0], [-5, 0], [0, 5], [0, -5]].find(([ax, ay]) => listening.map.reachable(tx + ax, ty + ay));      // wherever the receiver stands on this map
  assert.ok(away, 'somewhere to go');
  listening.player.x += away[0] * TILE; listening.player.y += away[1] * TILE;
  updateSupply(listening, DT);
  assert.ok(listening.supplyDrop, 'a broken-off reception must not hold it up for good');

  for (const state of ['dying', 'dead', 'mia', 'extracted']) {
    const over = due();
    over.state = state;
    updateSupply(over, DT);
    assert.equal(over.supplyDrop, null);
  }
});

test('looting something else or dying at that moment is no problem', () => {
  const r = start('refinery', 17);
  r.actors = [r.player];
  r.nextReinforce = Infinity;
  const c = r.containers.find((o) => o.total > 1 && !isLocked(o) && [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([x, y]) => {
    if (!r.map.walkable(o.tx + x, o.ty + y)) return false;
    r.player.x = o.x + x * TILE; r.player.y = o.y + y * TILE;
    r.updateInteract();
    return r.interactTarget?.obj === o;
  }));
  assert.ok(c && r.interact());
  r.t = r.supplyDropAt; r.timeLeft = r.timeLimit - r.t;
  run(r, 5);
  assert.ok(r.supplyDrop);
  assert.equal(r.looting?.obj, c, 'the open container was closed');
  assert.ok(c.searched || c.revealed > 0);
  // the player dies beside the burning crate
  const m = start('port', 19, { dev: {} }), d = land(m, true);
  m.player.x = d.x + TILE; m.player.y = d.y;
  run(m, 1);
  m.kill(m.player, null);
  for (let i = 0; i < 300; i++) m.update(DT, null);
  assert.equal(m.result?.state, 'dead');
});

test('one light burns as long as the flare does, and the crate looks like nothing else', () => {
  FX.reset();
  for (let i = 0; i < 240; i++) { FX.update(1 / 60); FX.flare(100, 100, 1 / 60, 1, i > 120); assert.equal(FX.lights.length, 1); }
  // a muzzle flash gets the record of the light while nobody is near it: the flare then needs another one, in its own colour
  for (let i = 0; i < 30; i++) FX.update(1 / 60);
  FX.muzzle(300, 300, 0, 'rifle');
  FX.flare(100, 100, 1 / 60, 1, true);
  assert.deepEqual(FX.lights.map((l) => [l.x === 100, l.color === '#ff4d3a']).sort(), [[false, false], [true, true]]);
  for (let i = 0; i < 60; i++) FX.update(1 / 60);
  assert.equal(FX.lights.length, 0, 'still glowing after it has gone out');
  FX.reset();
  const paint = (c) => {
    const log = [];
    const g = new Proxy({}, {
      get: (o, k) => (k in o ? o[k] : (...a) => { log.push([k, ...a]); }),
      set: (o, k, v) => { o[k] = v; log.push([k, v]); return true; },
    });
    drawContainer(g, { id: 'x', x: 0, y: 0, tx: 1, ty: 1, opened: false, searched: false, grid: { items: [1] }, ...c }, 1.7, false);
    return JSON.stringify(log);
  };
  const looks = [
    { kind: 'crate' }, { kind: 'weapon' }, { kind: 'supply', burning: true }, { kind: 'supply' }, { kind: 'supply', opened: true },
    { kind: 'supply', opened: true, searched: true, grid: { items: [] } },
  ].map(paint);
  assert.equal(new Set(looks).size, looks.length);
});
