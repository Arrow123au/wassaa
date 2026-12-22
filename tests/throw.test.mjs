// Things that are thrown (js/raid/throw.js): where they land, what they do, and the throw button of the player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOISE, TILE } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { autoPlace, countItem } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { carriedThrows, cycleThrow, danger, landing, smoked, startThrow, throwPick, throwRange } from '../js/raid/throw.js';

const DT = 1 / 60, T = TILE;
const KINDS = ['frag', 'smoke', 'flash', 'fire', 'decoy', 'gas', 'flare'];
const of = (kind) => Object.values(ITEMS).filter((d) => d.type === 'throw' && d.kind === kind).sort((a, b) => a.rarity - b.rarity || a.value - b.value)[0];
const wx = (n) => (n + 0.5) * T;

/** A hall of 40×20 with a wall at x = 20 (rows 1..14); the player stands at (5, 10). */
function mkRaid(bag = [], wall = true) {
  clearAll();
  const w = 40, h = 20;
  const rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 || (wall && x === 20 && y < 15) ? '#' : '.')).join(''));
  const p = newProfile();
  beginRaid(p);
  p.loadout.pockets.items = []; p.loadout.backpack.g.items = [];
  for (const it of bag) assert.ok(autoPlace(p.loadout.backpack.g, it));
  const def = { id: 'arena', name: 'arena', rows, zones: [{ id: 'arena', name: 'arena', rect: [1, 1, w - 2, h - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[5, 10]], aiSpawns: [] };
  const r = new Raid({ mapDef: def, inv: p.loadout, seed: 7, profile: p, fog: 'light', timeLimit: 1e5 });
  r.nextReinforce = Infinity; r.supplyDropAt = Infinity;
  r.player.x = wx(5); r.player.y = wx(10);
  return r;
}
/** Somebody without a will of his own. */
function dummy(r, tx, ty, faction = 'stray') {
  const a = r.spawnAI(faction, wx(tx), wx(ty), { role: 'sentry', face: Math.PI });
  a.x = wx(tx); a.y = wx(ty); a.inv.armor = a.inv.helmet = null; a.syncFromInv();
  a.kind = 'dummy';                     // ai.js gives everybody who is an 'ai' a will
  return a;
}
const run = (r, s, input = null) => { for (let i = 0; i < Math.round(s / DT); i++) r.update(DT, input); };
const throwAt = (r, kind, x, y) => { const it = newItem(of(kind).id); assert.ok(autoPlace(r.player.inv.backpack.g, it)); assert.ok(startThrow(r, r.player, it, x, y)); return ITEMS[it.id]; };
function mkInput() {
  const q = new Set();
  return { state: { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false, sneak: false, mouse: { x: 0, y: 0, active: false }, touch: true, throwAim: { on: false, x: 0, y: 0 } }, pressed: (k) => (q.has(k) ? (q.delete(k), true) : false), press: (k) => q.add(k) };
}

test('there is something of every kind, and every one has the numbers it needs', () => {
  for (const k of KINDS) assert.ok(of(k), k);
  for (const d of Object.values(ITEMS)) if (d.type === 'throw') {
    assert.ok(KINDS.includes(d.kind) && (d.fuse > 0 || d.kind === 'fire') && (d.thr || 10) >= 5, d.id);
    if (['smoke', 'fire', 'gas', 'flare', 'decoy', 'flash'].includes(d.kind)) assert.ok(d.dur > 0, d.id + ' lasts');
    if (['frag', 'fire', 'gas'].includes(d.kind)) assert.ok(d.dmg > 0, d.id + ' hurts');
  }
});

test('where it lands: not farther than the arm, never behind a wall, shorter with a hurt arm', () => {
  const r = mkRaid(), p = r.player, d = of('frag'), R = throwRange(p, d);
  let at = landing(r, p, d, p.x + 3 * T, p.y);
  assert.deepEqual([at.x, at.y], [p.x + 3 * T, p.y]);
  at = landing(r, p, d, p.x, p.y + 1e4);
  assert.ok(at.y < wx(19) && at.y > p.y + T, 'the wall of the hall stops it');
  p.x = wx(15);
  at = landing(r, p, d, wx(30), p.y);
  assert.ok(at.x < 20 * T && at.x > wx(18), 'in front of the wall: ' + at.x / T);
  p.y = wx(17);
  at = landing(r, p, d, wx(39), p.y);
  assert.ok(Math.abs(at.x - p.x - R) < 1, 'as far as it goes');
  p.body.frac.armR = 1;
  run(r, DT * 2);
  assert.ok(throwRange(p, d) < R * 0.75);
});

test('a splinter grenade: leaves the hand after a moment, goes off with its fuse, hurts near more than far and nobody behind the wall', () => {
  const r = mkRaid(), log = [];
  on('toss', (e) => log.push('toss ' + e.phase)); on('bounce', () => log.push('bounce')); on('boom', (e) => log.push('boom ' + e.kind));
  const a = dummy(r, 12, 10), b = dummy(r, 14, 10), c = dummy(r, 22, 10), far = dummy(r, 12, 18);
  for (const x of [a, b, c, far]) { x.hp = x.maxHp = 1000; x.bleedMul = 0; }
  r.player.x = wx(6);
  const d = throwAt(r, 'frag', wx(12), wx(10));
  assert.equal(countItem([r.player.inv.backpack.g], d.id), 1, 'still in the bag while the arm goes back');
  run(r, 0.6);
  assert.equal(countItem([r.player.inv.backpack.g], d.id), 0);
  assert.equal(r.thrown.length, 1);
  assert.equal(a.hp, 1000);
  assert.ok(danger(r, a, 0) === null || r.thrown[0].landed);
  run(r, d.fuse);
  assert.equal(r.thrown.length, 0);
  assert.deepEqual(log, ['toss start', 'toss out', 'bounce', 'boom frag']);
  assert.ok(a.hp < 960 && b.hp > a.hp, [a.hp, b.hp].join(' '));
  assert.deepEqual([c.hp, far.hp], [1000, 1000]);
  assert.ok(r.noises.some((n) => n.r > 1500 && Math.abs(n.x - wx(12)) < T), 'everybody hears it');
  assert.ok(r.stats.dmgDealt > 0);
});

test('one grenade kills or cripples whoever stands on it, also the thrower', () => {
  const r = mkRaid(), p = r.player;
  let died = 0, sum = 0;
  for (let seed = 0; seed < 12; seed++) {
    const q = mkRaid(), me = q.player;
    throwAt(q, 'frag', me.x + 8, me.y);
    run(q, 6);
    died += me.dead; sum += 300 - Math.max(0, me.hp);
    if (me.dead) assert.equal(q.state !== 'play', true);
  }
  assert.ok(sum / 12 > 110, 'average damage ' + sum / 12);
  assert.ok(died < 12 && p.hp === 300);
});

test('smoke hides who is behind it, for the player and for enemies, and thins out again', () => {
  const r = mkRaid([], false), d = throwAt(r, 'smoke', wx(12), wx(10));
  run(r, d.fuse + 3);
  const c = r.clouds[0];
  assert.equal(c.kind, 'smoke');
  assert.ok(c.r > c.R * 0.95);
  assert.ok(smoked(r, wx(5), wx(10), wx(19), wx(10)), 'through the middle');
  assert.ok(!smoked(r, wx(5), wx(2), wx(19), wx(2)), 'past it');
  assert.ok(!smoked(r, wx(12), wx(10), wx(12) + 40, wx(10)), 'two inside see each other from close by');
  run(r, d.dur);
  assert.equal(r.clouds.length, 0);
  assert.ok(!smoked(r, wx(5), wx(10), wx(19), wx(10)));
});

test('a grenade at his feet: some see it in time, some do not', () => {
  for (const [faction, lo, hi] of [['stray', 0.3, 0.8], ['warden', 0.2, 0.7], ['rival', 0.12, 0.6]]) {
    let hurt = 0; const N = 40;
    for (let i = 0; i < N; i++) {
      const r = mkRaid([], false); r.player.god = true; r.rng = makeRng(i * 31 + 5);
      const a = r.spawnAI(faction, wx(14), wx(10), { role: 'sentry', face: 0 }), hp = a.hp;
      a.x = wx(14); a.y = wx(10); a.inv.armor = a.inv.helmet = null; a.syncFromInv();
      const it = newItem('th_frag_egg'); autoPlace(r.player.inv.backpack.g, it); startThrow(r, r.player, it, a.x, a.y);
      run(r, 4.2);
      if (a.hp < hp) hurt++;
    }
    assert.ok(hurt / N >= lo && hurt / N <= hi, faction + ': ' + hurt + ' of ' + N + ' hurt');
  }
});

test('fire and gas: hurt whoever stays, warn of themselves, and end', () => {
  for (const kind of ['fire', 'gas']) {
    const r = mkRaid(), a = dummy(r, 12, 10);
    a.hp = a.maxHp = 1000;
    const d = throwAt(r, kind, wx(12), wx(10));
    run(r, (d.fuse || 0.1) + 1.2);
    assert.equal(r.clouds[0].kind, kind);
    const from = a.hp, near = danger(r, a);
    assert.ok(near && near.kind === kind && Math.hypot(near.x - a.x, near.y - a.y) < near.r);
    run(r, 2);
    assert.ok(Math.abs(from - a.hp - d.dmg * 2) < d.dmg * 0.8, kind + ' ' + (from - a.hp) + ' in 2 s of ' + d.dmg);
    assert.equal(danger(r, dummy(r, 30, 5)), null);
    run(r, d.dur + 1);
    assert.equal(r.clouds.length, 0);
  }
  // the player burns at the legs, and it says so
  const r = mkRaid(), p = r.player;
  throwAt(r, 'fire', p.x + 6, p.y);
  let burns = 0;
  on('burn', (e) => { burns += e.a === p; });
  run(r, 3.5);
  assert.ok(burns >= 3 && p.body.hp.legL + p.body.hp.legR < 65, burns + ' burns');
  assert.ok(p.body.hp.head === 30);
});

test('a flash blinds who looks at it, hardly who looks away, and nobody behind the wall', () => {
  const r = mkRaid([], true), p = r.player, a = dummy(r, 14, 10), b = dummy(r, 14, 12), c = dummy(r, 22, 10);
  a.face = Math.PI; b.face = 0;
  p.face = p.aim = 0;
  const d = throwAt(r, 'flash', wx(11), wx(10));
  p.x = wx(9);
  run(r, d.fuse + 0.8);
  assert.ok(a.blindT > 0.8, 'looks at it: ' + a.blindT);
  assert.ok((b.blindT || 0) < a.blindT * 0.6, 'looks away: ' + b.blindT);
  assert.ok(!c.blindT);
  assert.ok(r.blind && r.blind.dur > 0.4, 'the thrower as well when he watches it');
  run(r, 8);
  assert.equal(r.blind, null);
});

test('a decoy sounds like a gun for a while', () => {
  const r = mkRaid(), d = throwAt(r, 'decoy', wx(12), wx(10));
  let n = 0;
  on('decoy', () => n++);
  run(r, d.dur + 2);
  assert.ok(n >= d.dur * 0.9, n + ' cracks in ' + d.dur + ' s');
  assert.equal(r.thrown.length, 0);
  assert.ok(NOISE.shot.rifle > 10 * T);
});

test('the button: hold and drag shows the spot, letting go throws there, a tap throws at the nearest enemy in sight', () => {
  const r = mkRaid([newItem(of('frag').id), newItem(of('smoke').id)], false), p = r.player, input = mkInput(), d = of('frag');
  assert.deepEqual(carriedThrows(p).map((e) => e.d.kind), ['frag', 'smoke']);
  assert.equal(throwPick(p).id, d.id);
  input.state.throwAim = { on: true, x: 0, y: 0.5 };
  run(r, DT * 2, input);
  assert.ok(Math.abs(p.throwAt.y - p.y - throwRange(p, d) * 0.5) < 2, 'half the range');
  assert.deepEqual([p.throwAt.kind, p.throwAt.r, p.toss], ['frag', d.rad * T, null]);
  input.state.throwAim.on = false; input.press('throw');
  run(r, DT, input);
  assert.ok(p.toss && Math.abs(p.toss.y - p.y - throwRange(p, d) * 0.5) < 2);
  assert.equal(p.throwAt, null);
  run(r, 1, input);
  assert.equal(countItem([p.inv.backpack.g], d.id), 0);
  // the next kind; a tap goes to the enemy the runner sees
  assert.equal(throwPick(p).d.kind, 'smoke');
  const a = dummy(r, 9, 12);
  a.seenByPlayer = true;
  input.state.throwAim = { on: false, x: 0, y: 0 }; input.press('throw');
  for (let i = 0; i < 2 && !p.toss; i++) r.update(DT, input);
  assert.ok(p.toss && Math.hypot(p.toss.x - a.x, p.toss.y - a.y) < 3 * T, 'at the enemy');
  run(r, 1, input);
  // nothing left: says so
  const said = [];
  on('toast', (e) => said.push(e.msg));
  input.press('throw'); run(r, DT * 2, input);
  assert.deepEqual(said, ['投げる物を持っていない']);
});

test('changing what is in hand goes round all kinds', () => {
  const r = mkRaid(KINDS.map((k) => newItem(of(k).id)).slice(0, 4)), p = r.player, seen = [];
  for (let i = 0; i < 5; i++) seen.push(cycleThrow(p).d.kind);
  assert.equal(new Set(seen.slice(0, 4)).size, 4);
  assert.equal(seen[4], seen[0]);
});
