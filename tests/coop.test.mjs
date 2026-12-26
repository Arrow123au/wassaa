// node --test tests/coop.test.mjs — a real raid of several people (raid.co): what the raid itself knows of it. More enemies than alone in the same world, a fall that
// is not yet a death, who has had a part in a kill, and what that is worth. How the pages do it together: tests/cofight.test.mjs, tests/down.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { COOP, RAID, TILE, XP } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { TRAITS } from '../js/data/traits.js';
import { allItems } from '../js/game/inventory.js';
import { partFits } from '../js/game/gun.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { decode, encode, FOES } from '../js/net/codec.js';
import { worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';

const T = TILE, DT = 1 / 30, PLACES = ['port', 'refinery', 'shipyard', 'cape'];
const start = (map, seed, o = {}, p = newProfile()) => { clearAll(); p.flags.tutorial = false; p.level = 10; return new Raid({ mapDef: map, inv: beginRaid(p), profile: p, seed, ...o }); };
const foes = (r) => r.enemies.slice(), far = (a, [x, y]) => Math.hypot(a.x - x, a.y - y);
const gear = (a) => allItems([{ items: ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].filter((k) => a.inv[k]).map((k) => ({ it: a.inv[k] })) }, a.inv.pockets]).map((it) => [it.id, it.n, it.d].join('|'));
const who = (a) => [a.n, a.faction, a.info.role, Math.round(a.x), Math.round(a.y), ...gear(a)];
const count = (list, f) => list.filter((a) => a.faction === f).length;
const put = (a, x, y) => { a.x = x; a.y = y; a.vx = a.vy = 0; return a; };
/** Everybody but these stands far away and thinks of nothing. */
const alone = (r, ...list) => { r.actors = r.actors.filter((a) => a.kind === 'player' || list.includes(a)); };

test('more people meet more enemies in the world that is there for one', () => {
  for (const map of PLACES) for (const seed of [11, 12, 13]) {
    const one = start(map, seed), base = foes(one).map(who);
    for (const n of [2, 3, 4]) {
      const raids = Array.from({ length: n }, (_, seat) => start(map, seed, { party: n, seat })), [r] = raids, more = foes(r).slice(base.length);
      const tag = `${map} ${seed}, ${n} people: `;
      assert.equal(new Set(raids.map(worldHash)).size, 1, tag + 'the same on every page');
      assert.ok(r.co && !r.trial && !one.co);
      assert.deepEqual(foes(r).slice(0, base.length).map(who), base, tag + 'whoever is there alone is there, on his place and with his gear');
      assert.deepEqual([r.start, r.cond, r.signal?.radio.tx, r.supplyDropAt, r.containers.map((c) => c.grid.items.map((e) => e.it.id).join())], [one.start, one.cond, one.signal?.radio.tx, one.supplyDropAt, one.containers.map((c) => c.grid.items.map((e) => e.it.id).join())], tag + 'the world');
      assert.deepEqual([count(more, 'stray'), count(more, 'rival'), more.length], [COOP.strays[n], COOP.rivals[n], COOP.strays[n] + COOP.rivals[n]], tag + 'so many more');
      assert.equal(r.settled, r.spawned, tag + 'all of them are here from the start, nobody has to be told of them');
      assert.equal(r.strayCap, one.strayCap + COOP.strays[n]);
      for (const a of more) assert.ok(far(a, r.start) >= 700 && !(far(a, r.start) < 860 && r.map.raySight(...r.start, a.x, a.y)), tag + 'none near the entry, nor in sight of it: ' + Math.round(far(a, r.start)));
      for (const a of foes(r)) {
        const o = one.enemies[a.n - 1], k = a.faction === 'boss' ? COOP.boss[n] : a.info.role === 'guard' ? COOP.guard[n] : 1;
        assert.ok(a.hp === a.maxHp && (!o || a.maxHp === Math.round(o.maxHp * k)), tag + a.faction + ' ' + a.maxHp);
      }
    }
  }
});

test('a walk and a raid alone have nothing of it', () => {
  const one = start('port', 11), walk = start('port', 11, { party: 4, trial: true });
  for (const r of [one, walk]) assert.deepEqual([r.co, r.more, r.strayCap], [false, { strays: 0, rivals: 0, wave: 1, boss: 1, chief: 1, guard: 1, watch: 0, posts: 0 }, r.map.def.strayCap ?? RAID.strayCap]);
  assert.equal(worldHash(one), worldHash(walk));
  one.state = 'play'; one.end('extracted', one.extracts[0]);
  for (const k of ['party', 'assists', 'near', 'helps', 'downs', 'home']) assert.ok(!(k in one.result), k);
});

test('they come more often, and a second rival with them', () => {
  const waves = (n) => {
    const r = start('port', 21, { party: n, supply: false }), at = [];
    let last = r.nextReinforce;
    r.actors = r.actors.filter((a) => a.kind === 'player'); r.player.god = true;
    for (let i = 0; i < 480 / 0.1; i++) { r.t += 0.1; r.timeLeft = r.timeLimit - r.t; r.updateReinforcements(); for (const a of r.actors) if (a.kind === 'ai' && a.faction === 'stray') a.dead = true; if (r.nextReinforce !== last) { at.push(r.nextReinforce - last); last = r.nextReinforce; } }
    return { gap: at.reduce((a, b) => a + b, 0) / at.length, rivals: r.countAlive('rival'), most: Math.min(at.length, (r.map.def.rivals || 1) + (n > 1 ? COOP.rivals[n] : 0)), n: r.spawned - r.settled };
  };
  const [a, d] = [waves(1), waves(4)];
  assert.ok(d.gap > a.gap * COOP.wave[4] * 0.8 && d.gap < a.gap * COOP.wave[4] * 1.2, `${a.gap.toFixed(0)} s alone, ${d.gap.toFixed(0)} s with four`);
  assert.deepEqual([a.rivals, d.rivals], [a.most, d.most], 'one with every wave, until there are as many as the map keeps up'); assert.ok(d.rivals > a.rivals && d.n > a.n);
});

test('with every wave comes a patrol of wardens: together, from out of sight, to make its round where one of the people is', () => {
  for (const map in MAPS) { const [none, alone, two, three, four] = COOP.patrol[map] || []; assert.ok(none === 0 && alone === 0 && two > 0 && three >= two && four >= three, map + ' has patrols of its own size: measure them (tools/coplay.mjs)'); }
  for (const map of PLACES) for (const n of [1, 2, 3, 4]) {
    const r = start(map, 31, { party: n, supply: false }), most = COOP.patrol[map][n], WAVES = 12, cap = foes(r).filter((a) => a.faction === 'warden').length + Math.ceil(3 * most); let sent = 0;
    alone(r);
    for (let i = 0; i < WAVES; i++) {
      const had = r.spawned, at = r.strayPoints[i % r.strayPoints.length]; r.party.forEach((p, k) => put(p, (at.x + k) * T, at.y * T)); r.t = r.nextReinforce; r.updateReinforcements();
      const came = r.enemies.slice(had).filter((a) => a.faction === 'warden'), tag = `${map}, ${n} people, wave ${i}: ${came.length}`; sent += came.length;
      assert.ok(came.length >= Math.floor(most) && came.length <= Math.ceil(most), tag); if (!came.length) continue;
      const zones = r.party.map((p) => r.map.zoneAt(Math.floor(p.x / T), Math.floor(p.y / T))?.id), [{ info, brain }] = came;
      assert.ok(came.every((a) => a.brain.sq && a.brain.sq === brain.sq && a.info.role === 'patrol') && zones.includes(info.zone), tag + ', to ' + info.zone);
      for (const a of came) { for (const p of r.party) assert.ok(far(a, [p.x, p.y]) > 700, tag + ', ' + Math.round(far(a, [p.x, p.y])) + ' px from somebody'); a.dead = true; }
    }
    assert.ok(Math.abs(sent - most * WAVES) <= (most % 1 ? 4 : 0), `${map}, ${n} people: ${sent} in ${WAVES} waves`);
    for (let i = 0; i < 3 + cap; i++) { r.t = r.nextReinforce; r.updateReinforcements(); }
    const alive = r.countAlive('warden'); assert.ok(n === 1 ? alive === 0 : alive >= cap && alive < cap + most, `${map}, ${n} people: ${alive} wardens if nobody shoots them, ${cap} would do`);
  }
});

test('who is gone is not looked for any more: the patrols are as large as for those who are left, and nobody comes for the last one but those who come to one alone', () => {
  const r = start('shipyard', 31, { party: 4, supply: false }), sizes = []; alone(r);
  for (const gone of [null, 'dead', 'left', 'left']) {
    if (gone) r.party[4 - sizes.length][gone] = true;
    for (const a of r.enemies) if (a) a.dead = true;
    const had = r.spawned, at = r.strayPoints[0]; r.party.forEach((p, k) => put(p, (at.x + k) * T, at.y * T)); r.t = r.nextReinforce; r.updateReinforcements(); sizes.push(r.enemies.slice(had).filter((a) => a.faction === 'warden').length);
  }
  assert.deepEqual(sizes, [4, 3, 2, 1].map((n) => COOP.patrol.shipyard[n]));
});

test('… and so are the waves: as far apart, as many strays at most and as many rivals as for those who are left, for the last one as for one who has set out alone', () => {
  for (const map of PLACES) {
    const alike = (r, gone) => {
      for (const p of r.party.slice(r.party.length - gone)) p.left = true;
      for (const a of r.enemies) if (a) a.dead = true;
      r.rng.range = (a, b) => (a + b) / 2; const at = r.strayPoints[0], gaps = new Set(); r.party.forEach((p, k) => put(p, (at.x + k) * T, at.y * T));
      for (let i = 0; i < 60; i++) { r.t = r.nextReinforce; r.timeLeft = 500; r.updateReinforcements(); gaps.add(Math.round((r.nextReinforce - r.t) * 100) / 100); }
      return [...gaps, r.countAlive('stray'), r.countAlive('rival')];
    };
    const one = alike(start(map, 31, { supply: false }), 0), [gap, strays, rivals] = one;
    assert.deepEqual([strays, rivals], [MAPS[map].strayCap, MAPS[map].rivals || 1], map);
    assert.deepEqual([3, 2, 1, 0].map((gone) => alike(start(map, 31, { party: 4, supply: false }), gone)), [1, 2, 3, 4].map((n) => [Math.round(gap * COOP.wave[n] * 100) / 100, strays + COOP.strays[n], rivals + COOP.rivals[n]]), map);
  }
});

test('the longest raid of four does not bring more enemies than the line has numbers for', () => {
  for (const map of PLACES) {
    const r = start(map, 11, { party: 4 }), waves = 1 + Math.floor((r.timeLimit - 90 - RAID.reinforceFirst[0]) / (RAID.reinforceEvery[0] * COOP.wave[4])), most = r.settled + waves * (1 + (r.map.def.wave || [1, 2])[1] + Math.ceil(COOP.patrol[map][4]));
    assert.ok(most <= FOES, `${map}: ${r.settled} at first, up to ${most} after ${waves} waves`);
  }
});

test('who falls is not yet dead: nothing is counted and nothing is to be had from him, until it is said; or he stands up again', () => {
  const r = start('port', 11, { party: 2 }), p = r.player, a = r.enemies.find((o) => o.faction === 'stray'), heard = [];
  for (const k of ['fall', 'rise', 'death']) on(k, (e) => heard.push([k, e.a === a, e.killer === p, !!e.fell]));
  alone(r, a); put(a, p.x + 20, p.y); a.lastHit = { zone: 'head', cls: 'rifle', m: 12 };
  r.fell(a, p); r.fell(a, p);
  assert.ok(a.dead && a.fallen && a.hp === 0 && !a.loot); assert.deepEqual([r.stats.kills.stray, r.stats.log.length], [0, 0]);
  r.updateInteract(); assert.notEqual(r.interactTarget?.obj, a, 'nobody can search him');
  r.rise(a, 30); r.rise(a, 60);
  assert.ok(!a.dead && !a.fallen && a.hp === 30);
  r.fell(a, p); r.kill(a, p); r.kill(a, p);
  assert.ok(a.dead && !a.fallen && a.loot); assert.deepEqual([r.stats.kills.stray, r.stats.log], [1, [['stray', 'rifle', 1, 12]]]);
  r.rise(a, 50); assert.ok(a.dead, 'the dead stay dead');
  assert.deepEqual(heard, [['fall', true, true, false], ['rise', true, false, false], ['fall', true, true, false], ['death', true, true, true]]);
  r.updateInteract(); assert.equal(r.interactTarget?.obj, a);
});

test('a kill of one of us is mine too, if I have done a good part of it; or a little, if I was near', () => {
  const kinds = [];
  const one = (o, by = 'mate') => {
    const r = start('port', 11, { party: 3 }), [p, mate] = r.party, a = r.enemies.find((e) => e.faction === (o.f || 'stray'));
    alone(r, a); put(a, p.x + (o.m ?? 10) * T, p.y); a.dealt[0] = a.maxHp * (o.part || 0); if (o.part) a.lastHit = { zone: 'torso', cls: 'smg', m: 5 };
    Object.assign(p, o.me); if (o.state) r.state = o.state;
    r.kill(a, by === 'mate' ? mate : by === 'me' ? p : null, !!o.quiet, o.said ?? null); kinds.push(a.faction);
    const { kills, assists, near } = r.stats, f = a.faction; return [kills[f] || 0, assists[f] || 0, near[f] || 0].join('');
  };
  assert.equal(one({ part: 0.25 }), '010'); assert.equal(one({ part: 0.25, m: 200 }), '010', 'from however far'); assert.equal(one({ part: 0.24 }), '001'); assert.equal(one({ part: 0.24, m: 41 }), '000');
  assert.equal(one({}), '001'); assert.equal(one({ m: 41 }), '000'); assert.equal(one({ f: 'boss', part: 0.1 }), '010', 'of a boss less will do'); assert.equal(one({ f: 'boss', part: 0.09 }), '001');
  assert.equal(one({ part: 0.1, said: true }), '010', 'the page that thinks for him knows better'); assert.equal(one({ part: 0.9, said: false }), '001'); assert.equal(one({ said: true }), '001', 'but not without a hit of mine');
  assert.equal(one({ part: 0.25 }, 'me'), '100', 'mine is mine, and nothing on top'); assert.equal(one({ part: 0.9 }, 'nobody'), '000', 'a rival has had the last word, as alone');
  assert.equal(one({ quiet: true }), '000', 'he has been lying there for a while'); assert.equal(one({ quiet: true, part: 0.5 }), '010');
  for (const me of [{ down: true }, { dead: true }]) assert.equal(one({ me }), '000', Object.keys(me)[0]);
  assert.equal(one({ state: 'dying', part: 0.5 }), '000', 'after my own end nothing comes on top');
});

test('what it is worth: helping, being there, and coming home together', () => {
  const run = (n, set = () => {}, state = 'extracted') => {
    const r = start('port', 11, { party: n }); r.t = 240; r.player.perks = {}; r.stats.kills.stray = 2; set(r); r.end(state, r.extracts[0]); return r.result;
  };
  const plain = run(1).xp, home = 1 + COOP.home;
  assert.equal(plain, 2 * XP.kill.stray + XP.extract); assert.equal(run(3).xp, plain, 'nobody is out yet');
  assert.equal(run(3, (r) => { r.stats.assists = { stray: 2, boss: 1 }; }).xp, plain + Math.round((2 * XP.kill.stray + XP.kill.boss) * COOP.help));
  assert.equal(run(3, (r) => { r.stats.near = { warden: 3 }; }).xp, plain + Math.round(3 * XP.kill.warden * COOP.near));
  assert.equal(run(3, (r) => { r.party[1].left = true; r.party[1].gone = 'out'; }).xp, Math.round(plain * home));
  assert.equal(run(3, (r) => { r.party[1].left = true; r.party[1].gone = 'out'; r.party[2].doing = 'exit'; }).xp, Math.round(plain * (1 + 2 * COOP.home)), 'one is out, one is on his way');
  assert.equal(run(3, (r) => { r.party[1].left = true; r.party[1].gone = 'quit'; r.party[2].dead = true; r.party[2].doing = 'exit'; }).xp, plain);
  assert.equal(run(3, (r) => { r.party[1].left = true; r.party[1].gone = 'out'; }, 'mia').xp, 2 * XP.kill.stray, 'only for whoever comes home himself');
  const res = run(3, (r) => { r.stats.helps = 1; r.stats.downs = 2; r.party[1].gone = 'out'; });
  assert.deepEqual([res.party, res.assists, res.near, res.helps, res.downs, res.home], [3, {}, {}, 1, 2, 1]);
});

test('the hardest hit there is fits into the message', () => {
  const items = Object.values(ITEMS), lift = (g, k) => { const m = {}; for (const p of items) if (p.type === 'part' && p.mod?.[k] > 0 && partFits(g, p)) m[p.slot] = Math.max(m[p.slot] || 0, p.mod[k]); return 1 + Object.values(m).reduce((a, b) => a + b, 0) / 100; };
  let most = 0, by = '';
  for (const g of items.filter((d) => d.type === 'weapon' && d.caliber)) {
    const round = Math.max(...items.filter((d) => d.type === 'ammo' && d.caliber === g.caliber).map((d) => d.dmg * (d.pellets || 1))), hit = round * (g.dmgMul || 1) * lift(g, 'dmg') * 2 * (TRAITS[g.tr]?.k > 1 ? TRAITS[g.tr].k : 1);
    if (hit > most) { most = hit; by = g.id; }
  }
  const back = (dmg) => decode(encode({ me: {}, events: { first: 1, list: [{ type: 'hit', at: 5, foe: 3, dmg, part: 1, flags: 0 }] } })).events.list[0].dmg;
  assert.ok(most > 500 && back(most) >= most - 0.25, `${by}: ${most.toFixed(0)}`); assert.equal(back(31.5), 31.5);
});
