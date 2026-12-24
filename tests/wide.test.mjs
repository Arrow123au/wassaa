// node --test tests/wide.test.mjs — what a wide map says about itself (timeLimit, groundLoot, wave, rivals, core) and what the engine makes of it
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAID, TILE } from '../js/config.js';
import { newProfile, beginRaid } from '../js/game/profile.js';
import { AI_DEBUG } from '../js/raid/ai.js';
import { tickBody } from '../js/raid/body.js';
import { LOW } from '../js/game/care.js';
import { MAPS } from '../js/data/maps.js';
import { Raid } from '../js/raid/raid.js';

const W = 200, H = 100, entry = Array.from({ length: 18 }, (_, i) => [i * 11 + 4, i % 2 ? 3 : H - 4]);
/** Open ground with a wall every 20 tiles, open at the north and at the south end in turn: the longest ways lead through all of them. */
const rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (!x || !y || x === W - 1 || y === H - 1 ? '#' : x % 20 === 0 && (x % 40 ? y > 4 : y < H - 5) ? '#' : entry.some((e) => e[0] === x && e[1] === y) ? 'P' : '.')).join(''));
const zones = Array.from({ length: 10 }, (_, i) => ({ id: 'z' + i, name: '区域' + i, tier: 1 + i % 3, rect: [i * 20 + 1, 1, 18, H - 2] }));
const points = zones.flatMap((z) => [10, 30, 50, 70, 90].map((y) => ({ faction: 'stray', x: z.rect[0] + 9, y, n: 1, zone: z.id })));
const wide = (o = {}) => ({ id: 'wide', name: '広場', rows, zones, switches: [], props: [], decals: [], playerSpawns: entry,
  extracts: [{ id: 'far', name: '出口', kind: 'always', rect: [193, 48, 4, 4] }], aiSpawns: points.concat([1, 5, 9].map((i) => ({ faction: 'rival', x: i * 20 + 5, y: 50, n: 1, zone: 'z' + i }))),
  core: [0, 0, 60, 60], timeLimit: 900, strayCap: 30, groundLoot: [70, 80], wave: [3, 5], rivals: 3, ...o });
const start = (seed, o) => { const p = newProfile(); p.flags.tutorial = false; return new Raid({ mapDef: wide(o), inv: beginRaid(p), profile: p, seed, dev: { god: true } }); };
const wave = (r) => { r.t = r.nextReinforce; r.timeLeft = r.timeLimit - r.t; const old = new Set(r.actors); r.updateReinforcements(); return r.actors.filter((a) => !old.has(a)); };

test('the map says how long the raid is, how much lies about and how many rivals there are', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const r = start(seed);
    assert.equal(r.timeLeft, 900);
    assert.ok(r.ground.length > 60 && r.ground.length <= 80, r.ground.length + ' loose items');
    assert.equal(r.countAlive('rival'), 3);
  }
  const plain = start(1, { timeLimit: undefined, groundLoot: undefined });
  assert.equal(plain.timeLeft, RAID.timeLimit);
  assert.ok(plain.ground.length <= RAID.groundLoot[1]);
});

test('water and food for a raid: rested people last for the longest one, and who would not last for ten minutes is told so in the hub', () => {
  const left = (w, e, limit) => { const p = start(1, { timeLimit: limit }).player; p.body.water = w; p.body.energy = e; for (let t = 0; t < limit; t += 0.5) tickBody(p, 0.5); return [p.body.water, p.body.energy]; };
  for (const m of Object.values(MAPS)) assert.ok(left(100, 100, m.timeLimit || RAID.timeLimit).every((n) => n > 20), m.name);
  assert.ok(left(LOW, LOW, RAID.timeLimit)[0] < 1 && left(LOW + 5, LOW + 5, RAID.timeLimit).every((n) => n > 1));
});

test('waves: as many as the map says, from the next districts; rivals are made up one by one', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const r = start(seed), p = r.player;
    for (const a of r.actors) if (a.faction === 'stray') a.dead = true;
    let more = wave(r);
    assert.ok(more.length >= 3 && more.length <= 5 && more.every((a) => a.faction === 'stray'), more.length + ' came');
    for (const a of more) { const d = Math.hypot(a.x - p.x, a.y - p.y); assert.ok(d > 850 && d < 2280, 'one of them came from ' + Math.round(d / TILE) + ' tiles'); }
    const rivals = r.actors.filter((a) => a.faction === 'rival');
    for (const a of rivals.slice(1)) r.kill(a, null);
    for (let n = 2; n <= 3; n++) { more = wave(r).filter((a) => a.faction === 'rival'); assert.equal(more.length, 1); assert.equal(r.countAlive('rival'), n); }
    assert.equal(wave(r).filter((a) => a.faction === 'rival').length, 0);
  }
});

test('a way that takes more than 3,500 tiles of looking is found on a wide map', () => {
  const r = start(3, { aiSpawns: [], playerSpawns: [[4, 96]] });
  r.hostile = () => false;
  const a = r.spawnAI('stray', 48 * TILE, 50 * TILE, { role: 'patrol', zone: 'z2', reinforcement: true });
  r.emitNoise(5 * TILE, 95 * TILE, 900, 'shot', r.player);   // he goes where the last shot was: two walls away, 5,739 tiles looked at
  AI_DEBUG.pathFails = 0;
  for (let i = 0; i < 90 && !a.brain.path; i++) r.update(1 / 30, null);
  assert.equal(AI_DEBUG.pathFails, 0);
  assert.ok(a.brain.path, 'no way');
  assert.ok(a.brain.pathN >= 3, a.brain.pathN + ' points');
});

test('every entry of a map with 18 of them is used', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 150; seed++) { const r = start(seed); seen.add(Math.floor(r.player.x / TILE) + ',' + Math.floor(r.player.y / TILE)); }
  assert.equal(seen.size, 18);
});
