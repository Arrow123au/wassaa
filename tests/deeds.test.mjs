// 腕前, how it grows (js/raid/deeds.js, js/game/skills.js, profile.js): what counts in a raid and only once, what never counts, what
// each ending is worth, the lessons of the port, and old saves. What the levels do is the matter of skills.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE as T } from '../js/config.js';
import { clearAll, emit, on } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { autoPlace } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { applyRaidResult, beginRaid, buy, migrate, newProfile, recoverInterruptedRaid, sell } from '../js/game/profile.js';
import { CAP, DEED, SKILLS, SKILL_IDS, gainOf, levelOf, mendSkills, pointsAt, seedSkills, settle, standing, train } from '../js/game/skills.js';
import { shopState, traderStock } from '../js/game/shop.js';
import { Deeds, earshot } from '../js/raid/deeds.js';
import { Raid } from '../js/raid/raid.js';
import { startThrow } from '../js/raid/throw.js';

const DT = 1 / 60, wx = (n) => (n + 0.5) * T;
const near = (a, b, msg) => assert.ok(Math.abs((a || 0) - b) < 1e-6, (msg || '') + ' ' + a + ' instead of ' + b);

/** An empty hall of 60×20, the player at (5, 10), nobody else, nothing that happens by itself. */
function hall(points = {}, bag = []) {
  clearAll();
  const w = 60, h = 20, rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')).join(''));
  const p = newProfile();
  p.skills = points; p.flags.tutorial = false; beginRaid(p);
  p.loadout.pockets.items = []; p.loadout.backpack.g.items = [];
  for (const it of bag) assert.ok(autoPlace(p.loadout.backpack.g, it));
  const r = new Raid({ mapDef: { id: 'arena', name: 'arena', rows, zones: [{ id: 'arena', name: 'arena', rect: [1, 1, w - 2, h - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[5, 10]], aiSpawns: [] }, inv: p.loadout, seed: 7, profile: p, fog: 'light', timeLimit: 1e5, supply: false });
  r.nextReinforce = Infinity; r.ground.length = 0;
  r.player.x = wx(5); r.player.y = wx(10);
  r.deeds.step(r, 0);                    // from here on it listens
  return r;
}
/** An enemy who only stands there: the raid is not updated while he is about, so nobody asks his brain. */
function foe(r, tx, ty, state = 'patrol') {
  const a = r.spawnAI('stray', wx(tx), wx(ty), { role: 'patrol' });
  a.x = wx(tx); a.y = wx(ty); a.inv.armor = a.inv.helmet = null; a.syncFromInv(); a.hp = a.maxHp = 1000; a.bleedMul = 0; a.brain.state = state; a.seenByPlayer = false;
  return a;
}
const hit = (r, a, cls = 'rifle', dmg = 10) => a.takeHit(r, { dmg, pen: 30, from: r.player, ang: 0, x: a.x, y: a.y, cls });
const hurt = (r, from, o = {}) => r.player.takeHit(r, { dmg: 12, pen: 0, from, ang: 0, x: r.player.x, y: r.player.y, part: 'chest', cls: 'rifle', ...o });
const wait = (r, s) => { for (let i = 0; i < Math.round(s / DT); i++) r.deeds.step(r, DT); };
/** Walk through the middle of the squares from x0 to x1 of a row. */
function walk(r, x0, x1, row, how = {}) {
  const p = r.player; Object.assign(p, { moving: true, sprinting: false, sneaking: false }, how);
  for (let x = x0; x !== x1 + Math.sign(x1 - x0); x += Math.sign(x1 - x0)) { p.x = wx(x); p.y = wx(row); r.deeds.step(r, DT); }
  Object.assign(p, { moving: false, sprinting: false, sneaking: false });
}

test('a gun: three hits on the same enemy and his death, in the skill of its class', () => {
  const r = hall(), a = foe(r, 12, 10, 'combat'), b = foe(r, 14, 10, 'combat');
  for (let i = 0; i < 10; i++) hit(r, a);
  near(r.deeds.raw.rifle, 3 * DEED.hit, 'ten hits');
  hit(r, b, 'sniper');
  near(r.deeds.raw.far, DEED.hit, 'another class');
  hit(r, b, 'smg', 5000);
  assert.ok(b.dead);
  near(r.deeds.raw.smg, DEED.hit + DEED.kill, 'the kill');
  assert.equal(r.deeds.raw.quiet, undefined, 'nobody was surprised');
  emit('shot', { a: r.player }); wait(r, 5);
  near(r.deeds.raw.rifle, 3 * DEED.hit, 'shooting at walls');
  a.takeHit(r, { dmg: 5000, pen: 30, from: b, ang: 0, x: a.x, y: a.y, cls: 'rifle' });
  near(r.deeds.raw.rifle, 3 * DEED.hit, 'the work of others');
});

test('loading: only a gun that has fired a third of its magazine and hit somebody, and only once for these rounds', () => {
  const r = hall(), p = r.player, w = p.activeWeapon(), mag = p.weaponDef().mag, load = () => { emit('reload', { a: p, phase: 'start' }); w.ld.n = mag; emit('reload', { a: p, phase: 'done' }); };
  const fire = (n) => { for (let i = 0; i < n; i++) emit('shot', { a: p }); w.ld.n = Math.max(0, w.ld.n - n); };
  fire(mag); load();
  assert.equal(r.deeds.raw.load, undefined, 'a magazine for the wall');
  const a = foe(r, 12, 10, 'combat');
  w.ld.n = mag; fire(1); hit(r, a); load();
  assert.equal(r.deeds.raw.load, undefined, 'one round');
  fire(Math.ceil(mag / 3)); hit(r, a); load();
  near(r.deeds.raw.load, DEED.reload, 'a magazine for an enemy');
  load(); load();
  near(r.deeds.raw.load, DEED.reload, 'a full magazine again and again');
});

test('a stoppage teaches where it matters, not on the range', () => {
  const r = hall(), clear = () => { emit('reload', { a: r.player, phase: 'start', clear: true }); emit('reload', { a: r.player, phase: 'done', clear: true }); };
  emit('shot', { a: r.player }); clear();
  assert.equal(r.deeds.raw.load, undefined);
  const a = foe(r, 12, 10, 'combat'); emit('shot', { a: r.player }); hit(r, a); clear();
  near(r.deeds.raw.load, DEED.unjam);
});

test('ways: a square counts once, loaded, running; standing and walking in circles do not', () => {
  const r = hall(), p = r.player;
  p.weight = 1; walk(r, 6, 15, 10);
  assert.deepEqual([r.deeds.raw.carry, r.deeds.raw.run], [undefined, undefined], 'a light walk');
  p.weight = 19; walk(r, 15, 6, 10); walk(r, 6, 15, 10);
  near(r.deeds.raw.carry, 10 * DEED.haul, 'the same squares with a load, there and back');
  walk(r, 6, 15, 12, { sprinting: true }); walk(r, 15, 6, 12, { sprinting: true });
  near(r.deeds.raw.run, 10 * DEED.sprint);
  const was = r.deeds.result(); p.moving = p.sprinting = true;
  for (let i = 0; i < 600; i++) r.deeds.step(r, DT);
  assert.deepEqual([r.deeds.raw.run, r.deeds.raw.carry].map((n) => Math.round(n * 100) / 100), [was.run, was.carry], 'running against a wall');
});

test('sneaking: past somebody who knows nothing, a limited number of squares for each of them', () => {
  const r = hall(), a = foe(r, 14, 14);
  walk(r, 6, 30, 10, { sneaking: true });
  const n = DEED.stalkMax;
  near(r.deeds.raw.quiet, n * DEED.stalk, 'the first enemy is used up');
  walk(r, 6, 25, 11, { sneaking: true });
  near(r.deeds.raw.quiet, n * DEED.stalk);
  const b = foe(r, 14, 15, 'combat');
  walk(r, 6, 25, 12, { sneaking: true });
  near(r.deeds.raw.quiet, n * DEED.stalk, 'he is on his guard');
  b.brain.state = 'patrol'; walk(r, 6, 12, 13);
  near(r.deeds.raw.quiet, n * DEED.stalk, 'upright');
  a.dead = b.dead = true;
  walk(r, 6, 25, 9, { sneaking: true });
  near(r.deeds.raw.quiet, n * DEED.stalk, 'past the dead');
});

test('a surprised enemy counts when he falls at once', () => {
  const r = hall(), a = foe(r, 12, 10), b = foe(r, 14, 10), c = foe(r, 16, 10, 'combat');
  hit(r, a, 'pistol', 5000); hit(r, c, 'pistol', 5000);
  near(r.deeds.raw.quiet, DEED.ambush);
  hit(r, b, 'pistol'); wait(r, 6); hit(r, b, 'pistol', 5000);
  near(r.deeds.raw.quiet, DEED.ambush, 'a long fight');
});

test('armour: what an enemy fires at it, up to a limit; not what one does to oneself', () => {
  const r = hall(), p = r.player, a = foe(r, 12, 10, 'combat'), plate = Object.values(ITEMS).find((d) => d.type === 'armor' && d.tier >= 3 && !d.rig);
  p.inv.armor = newItem(plate.id); p.syncFromInv();
  hurt(r, null);
  assert.equal(r.deeds.raw.wear, undefined, 'his own grenade');
  for (let i = 0; i < 12; i++) { p.body.hp.chest = 60; hurt(r, a, { dmg: 2 }); }
  near(r.deeds.raw.wear, DEED.plateMax * DEED.plate);
  const q = hall(), b = foe(q, 12, 10, 'combat'); q.player.inv.armor = null; q.player.syncFromInv(); hurt(q, b);
  assert.equal(q.deeds.raw.wear, undefined, 'without armour');
});

test('treatment: only the wounds that enemies made, and never more health than they took', () => {
  const r = hall(), p = r.player, a = foe(r, 12, 10, 'combat'), done = (did) => emit('heal', { a: p, phase: 'done', did });
  done(['light', 'heavy', 'frac', 'surgery']);
  assert.equal(r.deeds.raw.heal, undefined, 'wounds of unknown origin');
  emit('bleed', { a: p, part: 'chest', heavy: false }); emit('hit', { target: p, from: null, part: 'chest', broke: true });
  done(['light']); done(['frac']);
  assert.equal(r.deeds.raw.heal, undefined, 'his own splinters');
  emit('bleed', { a: p, part: 'chest', heavy: true }); emit('hit', { target: p, from: a, part: 'armL', broke: true });
  done(['heavy']); done(['heavy']); done(['frac']); done(['frac']);
  near(r.deeds.raw.heal, DEED.heavy + DEED.frac, 'each wound once');
  const before = p.hp; p.body.hp.chest -= 20; emit('hit', { target: p, from: a, part: 'chest' });
  const lost = before - p.hp; assert.ok(lost > 0);
  wait(r, 1); p.body.hp.legL -= 10; r.deeds.step(r, DT);        // the tide, a fall into fire
  p.body.hp.chest += 20; p.body.hp.legL += 10; done(['heal']);
  near(r.deeds.raw.heal, DEED.heavy + DEED.frac + lost * DEED.hp, 'health');
});

test('hunger: a meal when it is needed, two a raid; minutes only on new ground', () => {
  const r = hall(), p = r.player, b = p.body, eat = (n) => { b.energy = Math.min(100, b.energy + n); emit('heal', { a: p, phase: 'done', did: [] }); };
  wait(r, DT); eat(40);
  assert.ok(!(r.deeds.raw.food > 0.2), 'full already');
  for (let i = 0; i < 4; i++) { b.water = b.energy = 40; r.deeds.step(r, DT); eat(30); }
  const meals = DEED.mealMax * DEED.meal; assert.ok(Math.abs(r.deeds.raw.food - meals) < 0.2, r.deeds.raw.food);
  b.water = b.energy = 90; const from = r.deeds.raw.food;
  wait(r, 600);
  assert.ok(r.deeds.raw.food - from <= DEED.fed * 0.6, 'ten minutes of waiting: ' + (r.deeds.raw.food - from));
  const at = r.deeds.raw.food; for (let i = 0; i < 12; i++) { walk(r, 6 + i * 2, 7 + i * 2, 5); wait(r, 5); }
  near(Math.round((r.deeds.raw.food - at) * 10) / 10, Math.round(DEED.fed * 10) / 10, 'a minute on the way');
});

test('boxes, bodies and locks: every one once', () => {
  const r = hall(), c = { tier: 3 }, d = { tier: 1 }, body = {}, lock = {};
  for (let i = 0; i < 3; i++) { emit('search', { c, done: true }); emit('search', { c: d, done: i === 2 }); emit('loot_open', { target: { type: 'corpse', obj: body } }); emit('loot_open', { target: { type: 'container', obj: c } }); }
  near(r.deeds.raw.search, DEED.box[3] + DEED.box[1] + DEED.corpse);
  for (const way of ['key', 'force']) { emit('unlock', { a: r.player, phase: 'start', way, c: { lock } }); emit('unlock', { a: r.player, phase: 'done', way, c: { lock } }); }
  near(r.deeds.raw.lock, DEED.key, 'the same lock again');
  emit('unlock', { a: r.player, phase: 'done', way: 'pick', c: { lock: {} } }); emit('unlock', { a: r.player, phase: 'done', way: 'force', c: { lock: {} } });
  near(r.deeds.raw.lock, DEED.key + DEED.tool + DEED.force);
});

test('ears: heard first, seen later; radio and supply crate', () => {
  const r = hall(), a = foe(r, 14, 10), b = foe(r, 16, 10), step = (x) => { r.emitNoise(x.x, x.y, 300, 'step', x); r.deeds.step(r, DT); };
  assert.ok(earshot(r.player, { kind: 'step', r: 300 }) > 11 * T);
  step(a); step(a); wait(r, 1); a.seenByPlayer = true; r.deeds.step(r, DT);
  near(r.deeds.raw.ear, DEED.heard);
  a.seenByPlayer = false; step(a); wait(r, 1); a.seenByPlayer = true; r.deeds.step(r, DT);
  near(r.deeds.raw.ear, DEED.heard, 'the same one again');
  b.seenByPlayer = true; step(b); wait(r, 1);
  near(r.deeds.raw.ear, DEED.heard, 'seen first');
  for (let i = 0; i < 2; i++) for (const phase of ['pulse', 'located', 'secured']) emit('signal', { phase });
  near(r.deeds.raw.ear, DEED.heard + 2 * DEED.radio);
  r.supplyDrop = { reached: true, active: false }; wait(r, 1);
  near(r.deeds.raw.ear, DEED.heard + 2 * DEED.radio + DEED.crate);
});

test('things that are thrown: enemies hurt or blinded, three a throw; smoke only under fire', () => {
  const r = hall(), p = r.player, crowd = [12, 13, 14, 15].map((x) => foe(r, x, 10, 'combat'));
  emit('boom', { x: wx(13), y: wx(10), kind: 'frag', r: 200, by: p });
  for (const a of crowd) for (let i = 0; i < 4; i++) hit(r, a, 'throw');
  near(r.deeds.raw.throw, DEED.throwMax * DEED.throw);
  assert.equal(r.deeds.raw.rifle, undefined);
  r.deeds.step(r, DT); emit('boom', { x: wx(13), y: wx(10), kind: 'flash', r: 200, by: p }); crowd[0].blindT = 3; r.deeds.step(r, DT); r.deeds.step(r, DT);
  near(r.deeds.raw.throw, (DEED.throwMax + 1) * DEED.throw, 'blinded');
  const c = { by: p }; for (let i = 0; i < 9; i++) emit('burn', { a: crowd[1], kind: 'fire', dmg: 5, c }); emit('burn', { a: crowd[1], kind: 'fire', dmg: 5, c: { by: crowd[0] } });
  near(r.deeds.raw.throw, (DEED.throwMax + 2) * DEED.throw, 'burnt once by his own fire');
  for (const a of crowd) a.brain.state = 'patrol';
  emit('toss', { a: p, phase: 'out', kind: 'smoke' });
  near(r.deeds.raw.throw, (DEED.throwMax + 2) * DEED.throw, 'fireworks');
  crowd[2].brain.state = 'combat'; crowd[2].brain.tgt = p; emit('toss', { a: p, phase: 'out', kind: 'decoy' });
  near(r.deeds.raw.throw, (DEED.throwMax + 2) * DEED.throw + DEED.smoke);
});

test('in the running game: a grenade at his own feet, a fire and an hour in a corner bring nothing', () => {
  const frag = Object.values(ITEMS).find((d) => d.type === 'throw' && d.kind === 'frag'), r = hall({}, [newItem(frag.id)]), p = r.player;
  p.god = true;
  assert.ok(startThrow(r, p, r.player.inv.backpack.g.items[0].it, p.x + 8, p.y));
  for (let i = 0; i < 60 * 40; i++) r.update(DT, null);
  const got = r.deeds.result();
  assert.deepEqual(Object.keys(got).filter((k) => k !== 'food'), []);
  assert.ok((got.food || 0) <= DEED.fed * 0.51, 'half a minute of food at the most');
});

test('one raid listens at a time, and nothing is counted after the end', () => {
  const r = hall(), d = r.deeds, a = foe(r, 12, 10, 'combat');
  hit(r, a); r.end('extracted');
  assert.deepEqual(r.result.skills, { rifle: DEED.hit });
  hit(r, a); emit('search', { c: { tier: 3 }, done: true });
  assert.deepEqual(d.result(), { rifle: DEED.hit });
  const x = { ...r, state: 'play' }, one = new Deeds(), two = new Deeds(); one.step(Object.assign(Object.create(r), x), DT); two.step(Object.assign(Object.create(r), x), DT);
  emit('search', { c: { tier: 1 }, done: true });
  assert.deepEqual([one.raw.search, two.raw.search], [undefined, DEED.box[1]]);
  two.stop();
});

test('a quiet word when a safe return would bring a level: not in danger, not too often, each skill once', () => {
  const r = hall({ search: pointsAt(3) - 1 }), d = r.deeds, said = []; on('skill', (e) => said.push([e.id, e.lv, Math.round(d.t)]));
  d.count('search', 2); r.player.hurtT = 0; wait(r, 5);
  assert.deepEqual(said, [], 'just hit');
  r.player.hurtT = 99; wait(r, 20);
  assert.equal(said.length, 1); assert.deepEqual(said[0].slice(0, 2), ['search', 3]);
  d.count('search', 9); d.count('lock', 8); d.count('ear', 9); d.count('run', 9); wait(r, 90);
  assert.deepEqual(said.map((s) => s[0]).sort().length, 3, 'three a raid');
  assert.equal(new Set(said.map((s) => s[0])).size, 3);
  assert.ok(said[1][2] - said[0][2] >= 20 && said[2][2] - said[1][2] >= 20, JSON.stringify(said));
});

test('what a raid is worth: home full, dead or overtaken by the tide half, given up nothing', () => {
  const raw = { rifle: 8, search: 24, heal: 0, bogus: 9 }, end = (state, killer = null) => { const p = newProfile(); beginRaid(p); const ap = applyRaidResult(p, { state, killer, map: 'port', time: 300, kills: {}, skills: raw }); return [p.skills.rifle || 0, p.skills.search || 0, ap.skills.length, p.skills.bogus]; };
  assert.deepEqual(end('extracted'), [8, 14, 2, undefined]);
  assert.deepEqual(end('dead', 'stray'), [4, 7, 2, undefined]);
  assert.deepEqual(end('mia', 'tide'), [4, 7, 2, undefined]);
  assert.deepEqual(end('mia'), [0, 0, 0, undefined]);
  const p = newProfile(); beginRaid(p);
  assert.deepEqual(applyRaidResult(p, { state: 'extracted', map: 'port', time: 300, kills: {} }).skills, [], 'a result without skills');
  const q = newProfile(), l = settle(q, raw);
  assert.deepEqual(l.map((x) => [x.id, x.lv0, x.lv1]), [['search', 0, 1], ['rifle', 0, 1]]);
  q.skills.rifle = pointsAt(30) - 2; settle(q, { rifle: 30 }); assert.equal(q.skills.rifle, pointsAt(30), 'the top'); assert.deepEqual(settle(q, { rifle: 30 }), []);
  assert.deepEqual(settle(q, { rifle: NaN, lock: -4, run: 'x' }), []);
  assert.ok(gainOf(1e6) === CAP && gainOf(0) === 0);
});

test('the page closed in a raid: nothing learned, nothing lost', () => {
  for (const lastSeen of [Date.now(), Date.now() - 9e8]) {
    const p = newProfile(); p.skills = { rifle: 50 }; p.flags.tutorial = false; beginRaid(p); if (p.inRaid) p.inRaid.at = lastSeen;
    recoverInterruptedRaid(p);
    assert.deepEqual(p.skills, { rifle: 50 });
  }
});

test('the port: trade and work by the round, a new level said once', () => {
  clearAll();
  const p = newProfile(), said = []; on('skill', (e) => said.push(e)); p.credits = 1e7; p.level = 20;
  train(p, 'craft', DEED.build);
  assert.equal(p.skills.craft, 8); assert.deepEqual(said, [{ id: 'craft', lv: 1, port: true }]);
  train(p, 'craft', DEED.build); assert.equal(p.skills.craft, 12, 'half from here on');
  for (let i = 0; i < 40; i++) train(p, 'craft', DEED.craft);
  assert.equal(p.skills.craft, CAP, 'the limit of a round');
  shopState(p).round = 0; p.flags.demand = (p.flags.demand | 0) + 1; train(p, 'craft', DEED.mend);
  assert.equal(p.skills.craft, CAP + 2, 'after the next raid');
  const q = newProfile(); q.credits = 1e7; q.level = 20;
  for (let i = 0; i < 100; i++) train(q, 'deal', 100 * DEED.trade);
  near(Math.round(q.skills.deal * 10) / 10, 2, 'a hundred small sales are worth one big one');
  const s = newProfile(); s.credits = 1e7; const stack = s.stash.items.find((e) => ITEMS[e.it.id].value > 0), r = sell(s, stack.it, s.stash);
  assert.ok(r.ok, r.msg); near(s.skillRound[1], Math.round(r.price * DEED.trade * 1e4) / 1e4, 'a sale');
  const at = s.skillRound[1], o = traderStock(s, 'minato').find((x) => !x.locked && x.left !== 0), b = buy(s, o);
  assert.ok(b.ok, b.msg); near(s.skillRound[1], Math.round((at + o.price * DEED.trade) * 1e4) / 1e4, 'a purchase');
  train(p, 'rifle', 9); train(null, 'deal', 9); train(p, 'deal', NaN); assert.equal(p.skills.rifle, undefined);
});

test('old saves: the career so far counts, twice changes nothing, unknown skills stay, garbage goes', () => {
  assert.deepEqual([newProfile().skills, newProfile().skillRound], [{}, [0, 0, 0]]);
  const old = () => { const p = newProfile(); delete p.skills; delete p.skillRound; Object.assign(p.stats, { raids: 60, survived: 25, time: 60 * 215, unlocked: 41, totalEarned: 1500000, guns: { rifle: 118, pistol: 20, dmr: 28, throw: 8 } }); p.hideout = { bench: 2, store: 1, net: 0, med: 2, safe: 0, comms: 0 }; return p; };
  const p = migrate(old()), lv = (id) => levelOf(p.skills[id]);
  // the table of the design, section 5
  assert.deepEqual(['rifle', 'carry', 'search', 'load', 'wear', 'heal', 'deal', 'run', 'lock', 'ear', 'quiet', 'far', 'pistol', 'craft', 'throw', 'food', 'shot'].map(lv), [10, 5, 12, 10, 10, 9, 9, 8, 7, 6, 5, 4, 3, 3, 2, 3, 0]);
  assert.ok(Object.values(p.skills).every((n) => n <= pointsAt(15)));
  const once = JSON.stringify([p.skills, p.skillRound]); migrate(p); assert.equal(JSON.stringify([p.skills, p.skillRound]), once);
  const fresh = newProfile(); delete fresh.skills; assert.deepEqual(migrate(fresh).skills, {}, 'who never went out knows nothing');
  const q = newProfile(); q.skills = { rifle: 44.44, flying: 12, heal: -3, lock: 'x', run: NaN, search: 1e9 }; q.skillRound = 'x'; migrate(q);
  assert.deepEqual([q.skills, q.skillRound], [{ rifle: 44.4, flying: 12, search: 9999 }, [0, 0, 0]]);
  for (const bad of [[], 'x', 7, null]) { const s = newProfile(); s.skills = bad; migrate(s); assert.deepEqual(s.skills, {}); }
  assert.equal(levelOf(9999), 30); assert.deepEqual(mendSkills(null), {}); assert.deepEqual(seedSkills({}), {});
  assert.deepEqual(standing(undefined), { lv: 0, next: 8, part: 0 }); assert.equal(standing(pointsAt(30)).next, 0);
  assert.ok(JSON.stringify(Object.fromEntries(SKILL_IDS.map((id) => [id, 1109.9]))).length < 320);
});

test('every deed belongs to a skill that exists, and Lv 0 tells what to do', () => {
  const r = hall(); for (const id of SKILL_IDS) { assert.ok(SKILLS[id].by && SKILLS[id].top); r.deeds.count(id, 1); }
  assert.deepEqual(Object.keys(r.deeds.result()).sort(), SKILL_IDS.slice().sort());
});
