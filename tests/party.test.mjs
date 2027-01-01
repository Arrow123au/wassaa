// node --test tests/party.test.mjs — several people in one raid (js/raid/party.js): what every page must find the same, who is fought, who is hurt
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAID, SIGNAL, SUPPLY, TILE } from '../js/config.js';
import { clearAll, emit, on } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { allItems } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { DEED, SKILL_IDS, pointsAt } from '../js/game/skills.js';
import { isLocked, startUnlock, updateUnlock } from '../js/raid/lock.js';
import { counts, entryPlaces, nearest, searched, stillIn, watched, worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { updateBullets } from '../js/raid/combat.js';
import { interactSignal, signalInteraction, signalTarget, updateSignal } from '../js/raid/signal.js';
import { land, updateSupply } from '../js/raid/supply.js';
import { updateThrown } from '../js/raid/throw.js';
import { handTrait } from '../js/raid/traits.js';
import { drawSignal } from '../js/render/signal.js';

const T = TILE, DT = 1 / 30, PLACES = ['port', 'refinery', 'shipyard', 'cape'];
const start = (map, seed, o = {}, p = newProfile()) => { clearAll(); p.flags.tutorial = false; p.level = 10; return new Raid({ mapDef: map, inv: beginRaid(p), profile: p, seed, ...o }); };
/** Four people who have nothing in common but the raid they go to. */
const PEOPLE = [() => newProfile(), () => { const p = newProfile(); for (const id of SKILL_IDS) p.skills[id] = pointsAt(30); return p; },
  () => { const p = newProfile(); p.hideout.comms = 3; p.hideout.med = 2; p.loadout.backpack = p.loadout.helmet = null; return p; },
  () => { const p = newProfile(); p.loadout.primary = gun('ar_kestrel'); p.loadout.armor = newItem('vest_plate'); return p; }];
const gun = (id) => { const d = def(id); return newItem(id, { ld: { a: { '9mm': 'a9_fmj', 556: 'a556_fmj', '12g': 'a12_buck' }[d.caliber], n: d.mag } }); };
/** Things without their uids, which differ on every page. */
const things = (list) => list.map((it) => [it.id, it.n, it.d, it.q, it.ld?.a, it.ld?.n, JSON.stringify(it.p || null)].join('|'));
const gear = (a) => things(allItems([{ items: ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].filter((k) => a.inv[k]).map((k) => ({ it: a.inv[k] })) }, a.inv.pockets, { items: a.inv.carry.map((it) => ({ it })) }]));
const late = (r, n) => { for (let i = 0; i < n; i++) r.spawnAI(i % 3 ? 'stray' : 'rival', r.map.pxW / 2, r.map.pxH / 2, { role: i % 3 ? 'patrol' : 'rival' }); return r.actors.slice(-n); };
const run = (r, s, each) => { for (let i = 0; i < s / DT && r.state === 'play'; i++) { r.update(DT, null); each?.(); } };
/** The same without anybody thinking or walking: only hands, bullets, grenades and fire. */
const fly = (r, s) => { for (let i = 0; i < s / DT; i++) { r.t += DT; for (const a of r.actors) a.tick(r, DT); updateBullets(r, DT); updateThrown(r, DT); } };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), foes = (r) => r.actors.filter((a) => a.kind === 'ai');
const put = (a, tx, ty, face = a.face) => { a.x = (tx + 0.5) * T; a.y = (ty + 0.5) * T; a.vx = a.vy = 0; a.face = a.aim = face; return a; };

/** An empty hall with me (seat 0) and one more, both with a rifle. walls: [[x, y0, y1]] */
function hall(o = {}, walls = []) {
  const rows = Array.from({ length: 24 }, (_, y) => Array.from({ length: 60 }, (_, x) => (!x || !y || x === 59 || y === 23 || walls.some((w) => w[0] === x && y >= w[1] && y <= w[2]) ? '#' : '.')).join(''));
  const r = start({ id: 'hall', name: 'hall', rows, zones: [{ id: 'hall', name: 'hall', rect: [1, 1, 58, 22], tier: 2 }], extracts: [], switches: [], playerSpawns: [[29, 12]], aiSpawns: [] }, 5, { party: 2, supply: false, fog: 'light', timeLimit: 1e5, ...o });
  for (const a of r.party) { a.inv.primary = gun('ar_kestrel'); a.inv.armor = a.inv.helmet = null; a.wi = 0; a.syncFromInv(); }
  return [r, ...r.party];
}
/** An enemy with a rifle who does not fall at once. */
function enemy(r, tx, ty, face, o = {}) {
  const a = put(r.spawnAI(o.f || 'warden', (tx + 0.5) * T, (ty + 0.5) * T, { role: o.role || 'sentry', face }), tx, ty, face);
  a.inv.primary = gun('ar_kestrel'); a.inv.armor = a.inv.helmet = null; a.wi = 0; a.syncFromInv(); a.hp = a.maxHp = o.hp || 1e6;
  return a;
}
const only = (r, ...list) => { r.actors = r.actors.filter((a) => a.kind === 'player' || list.includes(a)); };

test('alone nothing has changed: one person, me, on the entry; all the fields there were', () => {
  const r = start('port', 3);
  assert.deepEqual([r.party.length, r.party[0] === r.player, r.actors[0] === r.player, r.seat, r.player.seat, r.player.remote, r.world], [1, true, true, 0, 0, false, 'own']);
  assert.ok(r.isMe(r.player) && !r.isMe(foes(r)[0]));
  assert.deepEqual([r.player.x, r.player.y], r.start);
  for (const k of ('seed rng profile map t timeLimit timeLeft paused cond actors spawned bullets thrown clouds blind containers ground noises state result extracting looting unlocking interactTarget suppress cam deeds stats switches extracts ' +
    'strayPoints strayCap nextReinforce player luck startUids startGuns startUnits carried picked startPouchUnits startValue start rares quiet signal dive supplyRng supplyDrop supplyDropAt aiSkill').split(' ')) assert.ok(k in r, k);
  r.aiSkill = 0.8; assert.equal(r.player.aiSkill, 0.8, 'the number of the runner, not of the raid');
});

test('four pages, four seats, four different people: one world, and each stands on his own place in it', () => {
  for (const map of PLACES) {
    const raids = PEOPLE.map((p, seat) => start(map, 11, { party: 4, seat }, p())), [a] = raids;
    assert.equal(new Set(raids.map(worldHash)).size, 1, map);
    const alone = start(map, 11), base = (r) => { r.actors = r.actors.filter((x) => x.kind === 'player' || x.n <= alone.settled); return worldHash(r); };
    assert.equal(worldHash(start(map, 11, { party: 4, trial: true })), worldHash(alone), map + ': a walk is through the same world as alone');
    assert.equal(base(start(map, 11, { party: 4 })), worldHash(alone), map + ': and so is a raid for real, but for those who come on top (tests/coop.test.mjs)');
    raids.forEach((r, seat) => {
      assert.ok(r.player === r.party[seat] && r.party.every((p, i) => p.seat === i && p.remote === (i !== seat) && r.actors[i] === p));
      assert.deepEqual(r.party.map((p) => [p.x, p.y, p.face]), a.party.map((p) => [p.x, p.y, p.face]), map + ': the same places from every seat');
      assert.deepEqual([r.start, r.signal?.radio.tx, r.supplyDropAt], [a.start, a.signal?.radio.tx, a.supplyDropAt]);
    });
    assert.notEqual(worldHash(start(map, 12)), worldHash(a), 'another raid is another number');
    const told = newProfile(), lock = a.containers.find((c) => c.lock).lock.id, find = (r) => r.containers.find((c) => c.lock?.id === lock).grid.items.some((e) => e.it.id === 'x_key_master'); told.rumor = { map, id: 'x_key_master', lock };
    const b = start(map, 11, { party: 4 }, told); assert.deepEqual([find(b), find(a), worldHash(b) === worldHash(a)], [true, false, true], map + ': a rumour puts a 幻 item into the box of one page only');
  }
});

test('the number of a world changes with every thing in it', () => {
  const r = start('cape', 11), seen = new Set([worldHash(r)]), full = r.containers.find((c) => c.grid.items.length), one = foes(r)[4];
  const change = [() => { r.cond = { ...r.cond, fog: 'none' }; }, () => { r.start = [r.start[0] + T, r.start[1]]; }, () => { r.supplyDropAt += 1; }, () => { r.signal.radio.tx++; }, () => { r.signal.cache.ty++; },
    () => { r.extracts[0].open = !r.extracts[0].open; }, () => { full.grid.items.pop(); }, () => { r.containers.find((c) => c.lock).lock.id += 'x'; }, () => { r.ground[0].x += T; }, () => { r.ground[0].grid.items.length = 0; },
    () => { one.x += T; }, () => { one.inv.carry.push(newItem('bandage')); }, () => { one.inv.pockets.items.push({ it: newItem('bandage'), x: 0, y: 0 }); }, () => { (one.inv.primary || one.inv.secondary).ld.n--; }, () => { r.actors.pop(); }];
  change.forEach((f, i) => { f(); const h = worldHash(r); assert.ok(!seen.has(h), 'change ' + i + ' is not seen'); seen.add(h); });
});

test('every entry of every map has room for four: the first on the entry itself, the others on free tiles beside it', () => {
  for (const id of PLACES) {
    const m = start(id, 1).map;
    for (const [tx, ty] of m.spawnTiles) {
      const at = m.nearestFree((tx + 0.5) * T, (ty + 0.5) * T, 4), p = entryPlaces(m, at, 4), tiles = p.map(([x, y]) => [Math.floor(x / T), Math.floor(y / T)]);
      assert.deepEqual(p[0], at); assert.deepEqual(entryPlaces(m, at, 1), [at]); assert.deepEqual(entryPlaces(m, at, 2), p.slice(0, 2));
      assert.ok(new Set(tiles.map(String)).size === 4 && tiles.every(([x, y]) => m.reachable(x, y) && Math.abs(x - tiles[0][0]) + Math.abs(y - tiles[0][1]) <= 2), id + ' ' + tiles.join(' '));
    }
  }
  assert.equal(new Set(hall({ party: 4 }, [[28, 1, 22], [29, 13, 22], [30, 1, 22]])[0].party.map((p) => p.x + ',' + p.y)).size, 4, 'also at the end of a passage one tile wide');
});

test('who is down, away, out or dead counts for nobody; new things keep away from whoever is still in the raid', () => {
  const [r, me, mate] = hall(), a = enemy(r, 20, 12, 0), box = { x: a.x, y: a.y }; put(me, 40, 12); put(mate, 21, 12); mate.doing = 'search';
  assert.ok(counts(mate) && r.hostile(a, mate) && nearest(r, a.x, a.y) === mate && watched(r, a) && searched(r, box));
  for (const k of ['down', 'away', 'left', 'dead']) {
    mate[k] = true;
    assert.deepEqual([counts(mate), nearest(r, a.x, a.y) === me, watched(r, a), searched(r, box), stillIn(r).length, r.hostile(a, mate) && k !== 'dead'], [false, true, false, false, k === 'down' || k === 'away' ? 2 : 1, false], k);
    mate[k] = false;
  }
  put(mate, 30, 12); assert.ok(!searched(r, box)); r.looting = { obj: box }; assert.ok(searched(r, box), 'mine counts as well');
  mate.away = a.seenByPlayer = true; assert.ok(watched(r, a), 'and so do my own eyes');
});

test('who comes later is the same man on every page, whatever has been rolled there until then', () => {
  for (const map of PLACES) {
    const a = start(map, 7, { party: 2 }), b = start(map, 7, { party: 2, seat: 1 }, PEOPLE[1]());
    foes(a).forEach((x, i) => assert.equal(x.n, i + 1, 'numbered in the order they came'));
    for (let i = 0; i < 1000; i++) { b.rng(); b.supplyRng(); }       // the shots, hits and searches of another player
    const x = late(a, 6), y = late(b, 6);
    for (let i = 0; i < 6; i++) {
      assert.equal(x[i].n, y[i].n); assert.equal(x[i].face, y[i].face);
      assert.deepEqual(gear(x[i]), gear(y[i]), map + ', arrival ' + (i + 1));
      a.kill(x[i], null); b.kill(y[i], null);
      assert.deepEqual(things(x[i].loot.items.map((e) => e.it)), things(y[i].loot.items.map((e) => e.it)), 'and so is what lies on him');
    }
    assert.ok(new Set(x.map((q) => gear(q).join())).size > 3, 'but not everybody is the same');
    const crate = (r) => { r.t = r.supplyDropAt; r.timeLeft = r.timeLimit - r.t; updateSupply(r, 1 / 30); return things(r.supplyDrop.container.grid.items.map((e) => e.it)); };
    assert.deepEqual(crate(a), crate(b), map + ': the supply crate holds the same, wherever it lands');
  }
});

test('an enemy fights whoever is there, forgets who is down, away or out, and hurts nobody but me on this page', () => {
  const [r, me, mate] = hall(), a = enemy(r, 20, 12, 0), b = a.brain;
  put(mate, 27, 12); put(me, 36, 17); only(r, a); mate.bleed = 2; me.god = true; let hits = 0;      // (me out of the line of fire: what misses him would hit me)
  run(r, 6, () => { if (mate.hurtT === 0) hits++; });
  assert.ok(b.state === 'combat' && b.tgt === mate && hits > 2, 'the nearer one, and he is hit: ' + hits);
  assert.deepEqual([mate.hp, mate.bleed, r.stats.dmgTaken, r.inDanger()], [mate.maxHp, 2, 0, false], 'nothing of it is decided here');
  for (const how of ['down', 'away']) {
    mate[how] = true; me.hurtT = 99; run(r, 4);
    assert.ok(b.tgt === me && me.hurtT < 4, 'now the one who still stands, over him who is ' + how);
    mate[how] = false; me.down = true; b.lkx = mate.x; run(r, 3);
    assert.equal(b.tgt, mate, 'back to him when it is over'); me.down = false;
  }
  run(r, 3); assert.equal(b.state, 'combat');
  me.down = mate.away = true; run(r, 2 * DT); assert.ok(b.state !== 'combat', 'nobody left to fight: ' + b.state);
  a.alert = 0.9; Object.assign(b, { seen: mate, seenRate: 99, percIn: 9 }); run(r, 2 * DT); assert.ok(b.state !== 'combat', 'nor does he find him now'); b.percIn = 0;
  me.down = mate.away = false; mate.left = true; a.face = a.aim = 0; run(r, 2);   // (looking my way: where he looks about by himself is chance)
  assert.ok(!r.actors.includes(mate) && r.party.includes(mate) && b.tgt === me, 'who is out is gone from the map');
  const film = (y) => { const [q, I, he] = hall({}, [[28, 1, 22], [30, 1, 22]]), f = enemy(q, 29, 3, Math.PI / 2), s = []; I.god = he.down = true; put(I, 29, 15); put(he, 29, y); only(q, f); run(q, 4, () => s.push([f.x, f.y, f.face, f.ammoInMag(), I.hurtT].join())); return s; };
  assert.deepEqual(film(9), film(21), 'one on the ground between us in a narrow passage: they do as if he was not there');
});

test('they hear everybody, and each has a warning of his own when the shooting starts', () => {
  const [r, me, mate] = hall({}, [[30, 1, 21]]), a = enemy(r, 10, 6, 0, { role: 'patrol' });
  put(me, 50, 12); put(mate, 24, 18); only(r, a); a.inv.helmet = null;
  a.face = a.aim = Math.PI; r.emitNoise(mate.x, mate.y, 900, 'shot', mate); run(r, 0.5);
  assert.ok(a.brain.state !== 'patrol' && Math.hypot(a.brain.stimX - mate.x, a.brain.stimY - mate.y) < 4 * T, a.brain.state);
  // one of them has been in a fight for long: his is as hard as ever while the other's only begins
  const [q, I, he] = hall({}, [[30, 1, 21]]), old = enemy(q, 50, 12, Math.PI), young = enemy(q, 10, 12, 0);
  I.god = true; put(I, 42, 12); put(he, 18, 12); only(q, old); run(q, 9);
  assert.ok(I.hurtT < 8 && old.brain.settle > 0.8, 'I am under fire');
  q.actors.push(young); let first = 0, mine = 1, his = 0;
  for (let i = 0; i < 90 && !first; i++) { young.brain.settle = 1; q.update(DT, null); if (young.restT < 1.5 * DT) first = q.t; }
  assert.ok(first > 0 && young.brain.tgt === he && young.mark === -1, 'his first shot at him finds neither head nor chest');
  for (let i = 0; i < 12; i++) { q.update(DT, null); mine = Math.min(mine, old.brain.settle); his = Math.max(his, young.brain.settle); }
  assert.ok(his < 0.65 && mine > 0.8 && !(old.mark === -1), [his, mine, old.mark].join(' '));
});

test('who lies in wait gives himself away to whoever comes near', () => {
  const [r, me, mate] = hall({}, [[30, 1, 21]]), a = enemy(r, 28, 12, 0), log = []; put(me, 50, 3); put(mate, 32, 12); only(r, a); r.hostile = () => false;
  run(r, DT); Object.assign(a.brain, { state: 'investigate', stimKind: 'ambush', phase: 11, stT: r.t - 2, phaseEnd: 1e9, cued: false }); on('reload', (e) => log.push(e.a)); run(r, 0.2);
  assert.deepEqual(log, [a]);
});

test('how gentle they are depends on whom they fight', () => {
  const react = (k) => { const [r, me, mate] = hall(), a = enemy(r, 20, 12, 0); me.aiSkill = 1; mate.aiSkill = 0.5; put(k ? me : mate, 40, 3); put(k ? mate : me, 26, 12); only(r, a); let t = 0; run(r, 4, () => { if (!t && a.brain.state === 'combat') t = a.brain.reactT; }); return t; };
  assert.ok(react(0) < 0.8 && react(1) > 1, react(0) + ' ' + react(1));
});

test('bullets: mine pass through a mate, his do nothing here, and those of the enemies end at him', () => {
  const [r, me, mate] = hall(), a = enemy(r, 26, 12, Math.PI), log = []; r.quiet = 5;
  put(me, 14, 12, 0); put(mate, 20, 12, 0); only(r, a); for (const e of ['hit', 'whiz', 'toast', 'jam', 'dry']) on(e, () => log.push(e));
  const shoot = (x) => { x.fireCd = 0; const ok = x.tryFire(r); fly(r, 0.5); return ok; };
  const w = mate.activeWeapon(), cost = () => JSON.stringify([w, mate.stamina, mate.loadMul]);
  mate.inv.armor = newItem('vest_plate'); mate.syncFromInv(); w.d = 40; mate.stamina = 50; const before = cost();
  for (let i = 0; i < 20; i++) mate.moveInput(r, 1, 0, DT, 'sprint');
  mate.hint(r, 'x'); assert.ok(!mate.startSwap(r) && mate.speed > 100); put(mate, 14, 12, 0); put(me, 20, 12, 0); mate.sprinting = false; mate.speed = 0;
  assert.ok(shoot(mate) && !r.bullets.length && r.quiet === 0, 'he may shoot, and the peace of the start is over');
  for (let i = 0; i < 200; i++) shoot(mate);
  assert.deepEqual([a.hp, me.hp, r.stats.shots, r.suppress, log.join(), cost()], [a.maxHp, me.maxHp, 0, 0, '', before], 'no damage, nothing for me to duck from, and it costs nothing here');
  put(me, 14, 12, 0); put(mate, 20, 12, 0); const n = me.ammoInMag();
  assert.ok(shoot(me)); assert.deepEqual([a.dealt[0] > 20, a.dealt[1], mate.hp, r.stats.hits, me.ammoInMag()], [true, 0, mate.maxHp, 1, n - 1], 'mine finds the enemy behind him');
  shoot(a); assert.deepEqual([me.hp, mate.hp, log.filter((e) => e !== 'hit').length], [me.maxHp, mate.maxHp, 0], 'he stands in the way');
  mate.down = true; a.bloom = 0; shoot(a); assert.ok(me.hp < me.maxHp, 'it flies over who lies on the ground');
  put(me, 40, 3); assert.equal(mate.loadMul, 1); mate.down = false;
  ITEMS.t_rico = { ...ITEMS.ar_kestrel, id: 't_rico', tr: 'rico' }; for (const p of r.party) { p.inv.primary = newItem('t_rico', { ld: { a: 'a556_fmj', n: 9 } }); p.syncFromInv(); p.fireCd = 0; p.tryFire(r); }
  assert.deepEqual(r.bullets.map((x) => x.tr || ''), ['rico', ''], 'what is special about his gun it does on his own page');
  assert.deepEqual(r.party.map((p) => handTrait(p, p.weaponDef())), ['rico', '']);
  w.ld.n = 3; mate.inv.primary = w; mate.syncFromInv(); assert.ok(mate.startReload(r), 'he may load without a round in his bags');
});

test('grenades and fire: my own and those of the enemies are for me, a mate and I do nothing to each other, the enemies take them all', () => {
  const bang = (who, id, world = 'own', down = false) => {
    const [r, me, mate] = hall(), a = enemy(r, 30, 9, Math.PI / 2), d = def(id), at = { tx: 31 * T, ty: 11.5 * T };
    put(me, 30, 12); put(mate, 32, 12); only(r, a); r.world = world; me.down = down;
    r.thrown.push({ id: 1, d, kind: d.kind, x: at.tx, y: at.ty, sx: at.tx, sy: at.ty, ...at, t: 0, fly: 0.2, fuse: 0.3, by: { me, mate, foe: a }[who], landed: false }); fly(r, d.kind === 'flash' || d.kind === 'gas' ? 2 : 4);
    if (['flash', 'gas'].includes(d.kind)) return [!!r.blind || me.stun > 0, mate.stun > 0 || mate.blindT > 0, a.blindT > 0];
    return { me: me.hp < me.maxHp, mate: mate.hp < mate.maxHp || mate.stun > 0, foe: a.hp < a.maxHp, dealt: a.dealt.map((n) => n > 0), mine: r.stats.dmgDealt > 0 || !!a.lastHit };
  };
  const any = (kind) => Object.values(ITEMS).find((d) => d.type === 'throw' && d.kind === kind).id;
  for (const kind of ['flash', 'gas']) {
    assert.deepEqual(['me', 'mate', 'foe'].map((who) => bang(who, any(kind))), [[true, false, true], [false, false, true], [true, false, true]], kind);
    const looks = kind === 'flash'; assert.deepEqual(['me', 'foe'].map((who) => bang(who, any(kind), 'shown')), [[true, false, looks], [true, false, looks]], kind + ': an enemy who is thought for elsewhere looks blinded by a flash here, and that is all');
  }
  for (const kind of ['frag', 'fire']) {
    const id = any(kind);
    assert.deepEqual(bang('me', id), { me: true, mate: false, foe: true, dealt: [true, false, false, false], mine: true }, kind);
    assert.deepEqual(bang('mate', id), { me: false, mate: false, foe: true, dealt: [false, true, false, false], mine: false }, kind);
    assert.deepEqual(bang('foe', id), { me: true, mate: false, foe: true, dealt: [false, false, false, false], mine: false }, kind);
    assert.deepEqual([bang('me', id, 'shown').foe, bang('foe', id, 'shown').me], [false, true], kind + ': what it does to enemies is known where they think');
    assert.equal(bang('foe', id, 'own', true).me, false, kind + ': nor does it do anything to me when I am down');
  }
});

test('whose kill it is: the seat that did the work, and only mine is counted here', () => {
  const [r, me, mate] = hall(), killers = [], guard = enemy(r, 5, 5, 0); on('death', (e) => killers.push(e.killer));
  const boss = (by, ...dealt) => { const a = enemy(r, 8, 8, 0, { f: 'boss', hp: 1000 }); a.dealt = dealt; r.kill(a, by); return killers.pop(); };
  assert.equal(boss(guard, 100, 500, 0, 0), mate); assert.equal(boss(mate, 900, 100, 0, 0), mate, 'the last bullet of a person decides'); assert.equal(r.stats.kills.boss, 0);
  assert.equal(boss(guard, 400, 300, 0, 0), me); assert.equal(boss(guard, 300, 100, 0, 0), guard, 'less than half of it was done by people');
  assert.deepEqual([r.stats.kills.boss, r.stats.log.length], [1, 1]);
  const a = enemy(r, 8, 8, 0, { hp: 10 }); a.takeHit(r, { dmg: 99, pen: 99, from: mate, ang: 0, x: a.x, y: a.y, cls: 'rifle' });
  assert.deepEqual([killers.pop() === mate, a.dealt[1] > 0, a.dealt[0], r.stats.kills.warden, r.stats.log.length], [true, true, 0, 0, 1]);
  const b = enemy(r, 8, 8, 0), hit = (from, cls) => b.takeHit(r, { dmg: 5, pen: 99, from, ang: 0, x: b.x, y: b.y, cls }); hit(me, 'smg'); hit(mate, 'dmr'); r.kill(b, me);
  assert.equal(r.stats.log.at(-1)[1], 'smg', 'he bleeds to death by my wound: written down is how I hit him, not how a mate has hit him since');
  r.kill(mate, guard); assert.deepEqual([mate.dead, r.state, r.stats.killer], [true, 'play', null], 'my raid goes on without him');
});

test('the peace at the start is for all of them, and ends when one of them shoots or walks off', () => {
  const peace = (seat, f) => { const r = start('port', 3, { quiet: 5, party: 4, seat }), foe = foes(r)[0]; f(r, r.party[3 - seat]); run(r, DT); assert.ok(r.party.every((p) => r.hostile(foe, p) === !(r.quiet > 0))); return r.quiet > 0; };
  for (const seat of [0, 3]) {
    const walk = (d) => peace(seat, (r, m) => { const [x, y] = r.start, p = r.party[3]; m.x = x + Math.sign(x - p.x) * d * T; m.y = y + Math.sign(y - p.y) * d * T; });
    assert.ok(peace(seat, (r) => assert.ok(!r.movedFromStart(9))), 'whoever begins beside the entry has not left it');
    assert.ok(walk(5.8) && !walk(6.2), 'measured from the entry');
    assert.ok(!peace(seat, (r, m) => { m.inv.primary = gun('ar_kestrel'); m.syncFromInv(); assert.ok(m.tryFire(r)); }));
  }
});

test('nobody pushes a mate, and he pushes nobody but the enemies', () => {
  const [r, me, mate] = hall(), a = enemy(r, 20, 5, 0); only(r, a); r.hostile = () => false;
  put(me, 20.2, 12); put(mate, 20, 12); run(r, 0.2); assert.deepEqual([me.x, mate.x], [20.7 * T, 20.5 * T]);
  put(a, 20.3, 12); put(me, 40, 12); r.separate(); assert.ok(far(a, mate) > 0.3 * T && mate.x === 20.5 * T);
});

test('rivals: they leave the box alone that anybody searches, and do not vanish while anybody looks', () => {
  const taken = (doing, near) => {
    const [r, me, mate] = hall(), a = enemy(r, 20, 12, 0, { f: 'rival', role: 'rival' }), dead = enemy(r, 24, 12, 0); only(r, a, dead); r.hostile = () => false;
    r.start = [1e5, 1e5]; r.kill(dead, null); put(me, 50, 3); put(mate, near ? 25 : 40, 12); mate.doing = doing; const n = dead.loot.items.length; run(r, 40); return n - dead.loot.items.length;
  };
  assert.deepEqual([taken('search', true), taken('', true) > 0, taken('search', false) > 0], [0, true, true]);
  const gone = (x, wall = false, o = {}) => {
    const [r, me, mate] = hall({}, wall ? [[36, 1, 21]] : []), a = enemy(r, 45, 12, 0, { f: 'rival', role: 'rival' }); only(r, a); r.hostile = () => false;
    put(me, 10, 12); Object.assign(put(mate, x, 12), o); Object.assign(a.brain, { rphase: 'leaving', leaveAt: 0, exitT: 0 }); let t = 0; run(r, 12, () => { t ||= a.left ? r.t : 0; }); return t;
  };
  assert.ok(gone(32) > 9 && gone(26) < 1 && gone(32, true) < 1 && gone(32, false, { away: true }) < 1, [gone(32), gone(26), gone(32, true), gone(32, false, { away: true })].join());
});

/** Two people at the two entries that lie farthest from each other. */
function apart(map, seed, o = {}) {
  const r = start(map, seed, { party: 2, ...o }), e = r.map.spawnTiles; let best = [0, 0, 0];
  for (const a of e) for (const b of e) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > best[2]) best = [a, b, d]; }
  put(r.player, ...best[seed % 2]); put(r.party[1], ...best[1 - seed % 2]); r.hostile = () => false;
  return [r, ...r.party];
}

test('whoever comes in keeps away from all of them; on a wide map he comes from near one of them', () => {
  let byMate = 0;
  for (const map of [...PLACES, { ...MAPS.cape, core: 1 }]) for (let seed = 1; seed <= 4; seed++) {
    const [r, me, mate] = apart(map, seed);
    for (let i = 0; i < 12; i++) {
      for (const a of foes(r)) a.dead = true;
      const n = r.actors.length; r.t = r.nextReinforce; r.timeLeft = 500; r.updateReinforcements();
      for (const a of r.actors.slice(n)) {
        assert.ok(Math.min(far(a, me), far(a, mate)) > 800, [r.map.id, seed, far(a, me) | 0, far(a, mate) | 0].join(' '));
        if (map.core && a.faction === 'stray') { assert.ok(Math.min(far(a, me), far(a, mate)) < 2300); if (far(a, mate) < 2100 && far(a, me) > 2300) byMate++; }
      }
    }
  }
  assert.ok(byMate > 3, 'also in the parts of the map where I am not: ' + byMate);
});

test('the supply crate lands near one of them, out of sight of all, and waits while anybody goes out or listens', () => {
  let halls = 0; const near = [0, 0], drop = (r) => { r.t = Math.max(r.t, r.supplyDropAt); r.timeLeft = r.timeLimit - r.t; updateSupply(r, DT); return r.supplyDrop; };
  const seen = (r, d) => r.party.filter((p) => far(d, p) < SUPPLY.apart * T || (far(d, p) <= r.cond.visRange && r.los(p.x, p.y, d.x, d.y))).length;
  for (let seed = 1; seed <= 12; seed++) {
    const [r] = apart(PLACES[seed % 4], seed), d = drop(r); if (d) { assert.equal(seen(r, d), 0); near[far(d, r.party[0]) < far(d, r.party[1]) ? 0 : 1]++; }
    const [q, me, mate] = hall({ seed }, [[30, 1, 21]]); put(me, 3, 3); put(mate, 45, 12); q.extracts.push({ id: 'x', rect: [1, 1, 1, 1], x: T, y: T, w: T, h: T }); q.supplyDropAt = 0; const e = drop(q); if (e) { halls++; assert.equal(seen(q, e), 0, 'hall ' + seed); }
  }
  assert.ok(near[0] > 2 && near[1] > 2 && halls > 2, near.join(' ') + ' ' + halls);
  const [r, , mate] = apart('port', 1), s = r.signal;
  mate.doing = 'exit'; assert.equal(drop(r), null); mate.doing = '';
  for (const k of ['down', 'away', 'left', 'dead']) { const [q, , he] = apart('port', 1); he.doing = 'exit'; he[k] = true; assert.ok(drop(q), 'nobody waits for him who is ' + k); }
  s.phase = 'receiving'; mate.x = s.radio.x; mate.y = s.radio.y; assert.equal(drop(r), null);
  s.phase = 'idle'; r.world = 'shown'; assert.equal(drop(r), null, 'where it lands is decided where the enemies think'); r.world = 'own';
  const d = drop(r), calls = (world) => { const n = d.called.size; d.t = d.callAt; r.world = world; run(r, DT); return d.called.size - n; }; run(r, DT);
  assert.deepEqual([calls('shown'), calls('own')], [0, 1], 'and who is called to it');
});

test('the receiver runs as long as anybody is with it, and looks like it; whoever is not learns nothing from it', () => {
  const [r, me, mate] = apart('port', 1), s = r.signal, more = () => { const t = s.elapsed; updateSignal(r, 0.5); return s.elapsed > t; };
  s.phase = 'receiving'; assert.ok(!more());
  mate.x = s.radio.x + SIGNAL.radius - 1; mate.y = s.radio.y; assert.ok(more());
  mate.down = true; assert.ok(!more()); me.x = s.radio.x; me.y = s.radio.y; assert.ok(more());
  const paint = () => { const used = [], g = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}), set: (o, k, v) => { if (k === 'fillStyle') used.push(v); o[k] = v; return true; } }); drawSignal(g, r, 0, null, () => true, () => false); return used[0]; };
  const end = (near) => {   // from the first pulse to the last word: what comes of it for me, and the colour of the circle
    let said = ''; const off = on('signal', (e) => { said += e.phase + e.far + ' '; }); mate.down = false; for (const a of [me, mate]) a.x = s.radio.x + (a === near ? 0 : 9 * T);
    s.phase = 'receiving'; const c = paint(); for (const t of [SIGNAL.pulse, s.need]) { s.elapsed = t - 0.1; updateSignal(r, 0.5); } off(); return [said + (r.deeds.raw.ear > 0), c];
  };
  r.deeds.step(r, DT); s.phase = 'receiving'; mate.x = me.x = s.radio.x + 9 * T; const stopped = paint();
  const his = end(mate), mine = end(me); assert.deepEqual([his[0], mine[0]], ['pulsetrue locatedtrue false', 'pulsefalse locatedfalse true']);
  assert.ok(his[1] === mine[1] && mine[1] !== stopped);
});

test('a page that only shows the world: enemies stay as they are put, nobody comes; my own bullets hit all the same', () => {
  const state = (r) => foes(r).map((a) => [a.x, a.y, a.face, a.hp, a.bleed, a.brain.state, a.ammoInMag()].join());
  const go = (world) => {
    const r = start('port', 5, { party: 2, seat: 1, quiet: 0 }), s = r.signal, me = r.player; r.world = world; me.god = true;
    foes(r).slice(0, 5).forEach((a, i) => { a.bleed = 3; a.reload = { t: 0, total: 1 }; put(a, me.x / T + 3 + i, me.y / T); });
    r.nextReinforce = 0; s.phase = 'receiving'; me.x = s.radio.x; me.y = s.radio.y;
    const was = state(r); run(r, 5); return { moved: state(r).filter((x, i) => x !== was[i]).length, n: r.actors.length > was.length + 2, clock: s.elapsed > 0, t: r.t > 4.9 };
  };
  assert.deepEqual(go('shown'), { moved: 0, n: false, clock: false, t: true });
  const own = go('own'); assert.ok(own.moved > 5 && own.n && own.clock, JSON.stringify(own));
  const [r, me, mate] = hall(), a = enemy(r, 20, 12, 0), b = enemy(r, 26, 12, 0); only(r, a, b); r.world = 'shown'; put(mate, 40, 3);
  put(me, 14, 12, 0); me.tryFire(r); fly(r, 0.5); assert.ok(a.hp < a.maxHp && r.stats.hits === 1);
  put(me, 40, 20); a.tryFire(r); fly(r, 0.5); assert.deepEqual([b.hp, r.bullets.length], [b.maxHp, 0], 'what they do to each other is known where they think');
  put(me, 32, 12); put(b, 26, 3); a.fireCd = a.bloom = 0; a.tryFire(r); fly(r, 0.5); assert.ok(me.hp < me.maxHp, 'what they do to me is decided here');
  const x = a.x; put(me, 20.3, 12); run(r, 0.1); assert.ok(a.x === x && me.x > 20.8 * T, 'I give way to them, they do not to me');
});

test('how far the receiver is, is one thing for all; that the case is open is known only of my own', () => {
  const home = (opened, told) => {   // I open my case or not, then the other page says how far it is, and I go home
    const r = start('port', 1, { party: 2 }), s = r.signal; s.phase = 'located';
    if (opened) { r.player.x = s.cache.x; r.player.y = s.cache.y; assert.ok(interactSignal(r, signalInteraction(r))); }
    s.phase = told; const goal = signalTarget(s); r.end('extracted'); return [s.phase, goal === s.cache, r.result.recordingId];
  };
  assert.deepEqual([home(false, 'secured'), home(true, 'located'), home(false, 'located')], [['located', true, null], ['secured', false, 'roll'], ['located', true, null]]);
});

test('whoever takes the world over goes on in time: in his first second nobody comes, no second crate, no crowd is called to it', () => {
  for (const map of PLACES) {
    const [host, r] = [0, 1].map((seat) => { const q = start(map, 5, { party: 2, seat }); q.t = q.supplyDropAt; q.timeLeft = q.timeLimit - q.t; return q; });
    const crate = ({ map: m, supplyDrop: d }) => [d.x, d.y, m.walkable(d.tx, d.ty), things(d.container.grid.items.map((e) => e.it))];
    updateSupply(host, DT); r.world = 'shown'; run(r, 1); assert.equal(r.supplyDrop, null);
    land(r, host.supplyDrop.tx, host.supplyDrop.ty); assert.deepEqual(crate(r), crate(host), map + ': it lands where the other page says, with the same things');
    const n = r.actors.length, now = () => [r.actors.length - n, r.supplyDrop.called.size, r.containers.filter((c) => c.kind === 'supply').length]; r.supplyDrop.calls = 3;
    run(r, 40); assert.deepEqual(now(), [0, 0, 1], map); r.world = 'own'; run(r, 1); assert.deepEqual(now(), [0, 0, 1], map);
  }
});

test('what a mate opens teaches me nothing, what I open does', () => {
  const r = start('port', 4, { party: 2 }), [me, mate] = r.party, door = r.map.doors[0], [his, mine] = r.containers.filter(isLocked), learnt = () => r.deeds.raw.lock || 0; r.deeds.step(r, DT);
  emit('unlock', { a: mate, phase: 'done', way: 'force', c: his }); emit('door', { a: mate, tx: door.tx, ty: door.ty }); assert.equal(learnt(), 0);
  startUnlock(r, mine); while (r.unlocking) updateUnlock(r, 0.5); assert.equal(learnt(), DEED.force);
  me.inv.pockets.items = [{ it: newItem('key_vault'), x: 0, y: 0 }]; r.interactTarget = { type: 'door', obj: door }; assert.ok(r.interact() && door.open); assert.equal(learnt(), DEED.force + DEED.key);
});

test('a mate is heard where he is; nothing of his shakes my screen or my hands', async () => {
  const [r, me, mate] = hall(), { G } = await import('../js/core/state.js'), { Audio } = await import('../js/core/audio.js'), { Input } = await import('../js/core/input.js'), { Pad } = await import('../js/core/pad.js'), { FX } = await import('../js/render/fx.js'), { initPresent } = await import('../js/raid/present.js');
  const keep = [G.raid, Audio.play, Input.haptic, Pad.rumble]; let heard = [], felt = 0;
  Audio.play = (n, o = {}) => { heard.push([n, o.x]); return true; }; Input.haptic = Pad.rumble = () => { felt++; };
  try {
    const off = FX.bindEvents(on), dust = (a) => { FX.reset(); emit('step', { a, x: a.x, y: a.y, surface: 'dirt', mode: 'sprint' }); return FX.stats().particles > 0; };
    assert.deepEqual([dust(me), dust(mate)], [true, false], 'who is not in sight leaves no dust');
    G.raid = r; initPresent();
    const say = (a) => { heard = []; felt = 0; FX.reset(); a.fireCd = 0; a.tryFire(r); emit('hit', { target: a, from: null, zone: 'torso', dmg: 30, x: a.x, y: a.y, ang: 0 }); emit('reload', { a, phase: 'start' }); emit('swap', { a, phase: 'start' }); emit('step', { a, x: a.x, y: a.y, surface: 'wood', mode: 'walk' }); FX.camera?.(); return [felt > 0, FX.stats().trauma > 0]; };
    put(me, 20, 12, 0); put(mate, 24, 12, 0);
    assert.deepEqual(say(mate), [false, false]); assert.ok(heard.length > 2 && heard.every(([, x]) => x > 23 * T), heard.join(' '));
    assert.deepEqual(say(me), [true, true]); assert.ok(heard.some(([n, x]) => n === 'shot' && x === undefined)); off();
    const radio = (far) => { heard = []; felt = 0; for (const phase of ['pulse', 'located']) emit('signal', { phase, at: mate, far }); return [heard.length, felt]; };
    assert.deepEqual([radio(true), radio(false)], [[0, 0], [2, 1]], 'what he receives sounds in his ears');
  } finally { [G.raid, Audio.play, Input.haptic, Pad.rumble] = keep; clearAll(); }
});
