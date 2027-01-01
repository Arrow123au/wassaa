// node --test tests/trial.test.mjs — what the online raid stands on: a raid in which nothing is at stake (Raid o.trial), figures that another page
// moves (Actor.showAt, showHands), the clock that follows the host's (Raid.pace), items as numbers (js/net/catalog.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { clearAll, on } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { newItem } from '../js/game/itemutil.js';
import { newProfile } from '../js/game/profile.js';
import { idOf, listPrint, numberOf, throwNumber, throwOf } from '../js/net/catalog.js';
import { EVENT_TYPES, LOOK, decode, encode } from '../js/net/codec.js';
import { Raid } from '../js/raid/raid.js';
import { showThrow, startThrow } from '../js/raid/throw.js';

const DT = 1 / 30;
const start = (o = {}) => { clearAll(); const p = newProfile(); p.flags.tutorial = false; p.level = 10; return new Raid({ mapDef: 'port', inv: p.loadout, profile: p, seed: 11, ...o }); };
const foes = (r) => r.actors.filter((a) => a.kind === 'ai' && !a.dead);
const hands = (o = {}) => { const set = new Set(); return { set, state: { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, ...o }, pressed: (k) => set.delete(k) }; };

test('a trial: who is shot at does not shoot back, nobody of the people is hurt or hurts, and nothing is learned', () => {
  const r = start({ trial: true }), p = r.player, seen = [];
  on('skill', () => seen.push('skill')); on('hit', (e) => { if (e.target === p || e.from === p) seen.push('hit'); });
  p.inv.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } }); p.syncFromInv();
  const a = foes(r)[0], hp = a.hp, body = { ...p.body.hp };
  a.x = p.x + 90; a.y = p.y;
  assert.ok(!r.hostile(a, p) && r.hostile(p, a), 'they are left alone, however long the raid has gone');
  const it = hands({ aimActive: true, aim: { x: 1, y: 0 }, aimMag: 1, fire: true, touch: true });
  for (let i = 0; i < 6 / DT; i++) { a.x = p.x + 90; a.y = p.y; p.aim = 0; r.update(DT, it); }
  assert.ok(r.stats.shots > 10, 'he has fired: ' + r.stats.shots);
  assert.equal(r.stats.hits, 0); assert.ok(a.hp === hp && !a.dead);
  assert.ok(!foes(r).some((x) => x.brain.tgt === p), 'nobody turns on him');
  const g = newItem('th_frag_cast'); p.inv.pockets.items.length = 0; p.inv.pockets.items.push({ it: g, x: 0, y: 0, rot: 0 }); p.syncFromInv();
  assert.ok(startThrow(r, p, g, p.x + 60, p.y));
  for (let i = 0; i < 5 / DT; i++) { a.x = p.x + 60; a.y = p.y; r.update(DT, hands()); }
  assert.ok(a.hp === hp && p.stun <= 0, 'not even by a grenade between them');
  assert.deepEqual({ ...p.body.hp }, body); assert.deepEqual(seen, []); assert.deepEqual(r.deeds.result(), {});
});

test('a trial ends with its time, without the white tide', () => {
  const r = start({ trial: true, timeLimit: 3 }); let end = null, tide = 0;
  on('raid_end', (e) => { end = e; }); on('tide', () => tide++);
  for (let i = 0; i < 4 / DT && !end; i++) r.update(DT, hands());
  assert.deepEqual([end?.state, r.state, tide, r.tide], ['mia', 'mia', 0, undefined]);
});

test('enemies go on fighting each other in a trial', () => {
  const r = start({ trial: true }), [a, b] = [r.spawnAI('rival', 900, 900, { role: 'rival' }), r.spawnAI('stray', 900, 900, { role: 'patrol' })];
  assert.ok(r.hostile(a, b) && r.hostile(b, a));
});

test('the clock of the raid goes faster or slower, his feet do not', () => {
  const way = (pace) => { const r = start(); r.pace = pace; const x = r.player.x, y = r.player.y; for (let i = 0; i < 30; i++) r.update(DT, hands({ move: { x: 0, y: 0 }, sneak: false })); const t = r.t;
    for (let i = 0; i < 60; i++) r.player.moveInput(r, 1, 0, DT); return [t, Math.hypot(r.player.x - x, r.player.y - y)]; };
  const [t0, w0] = way(1), [t1, w1] = way(1.1);
  assert.ok(Math.abs(t0 - 1) < 1e-9 && Math.abs(t1 - 1.1) < 1e-9); assert.equal(w0, w1);
});

test('a figure moved by another page: stands where it is said, walks as fast as it has gone, and is heard', () => {
  const r = start({ party: 2 }), m = r.party[1], steps = [], x0 = m.x;
  on('step', (e) => { if (e.a === m) steps.push(e.mode); });
  const go = (v, gait, s) => { for (let i = 0; i < s / DT; i++) m.showAt(r, { x: m.x + v * DT, y: m.y, aim: 1, face: 0.5, gait }, DT); };
  r.map.surfaceAt = () => 'concrete';
  go(115, 'walk', 2);
  assert.ok(Math.abs(m.x - x0 - 230) < 1 && m.moving && !m.sprinting && !m.sneaking && Math.abs(m.speed - 115) < 2, [m.x - x0, m.speed].join());
  assert.ok(steps.length >= 3 && steps.every((s) => s === 'walk'), steps.join()); assert.deepEqual([m.aim, m.face], [1, 0.5]);
  steps.length = 0; go(50, 'sneak', 2); assert.ok(m.sneaking && steps.length >= 1 && steps.every((s) => s === 'sneak'));
  steps.length = 0; go(200, 'sprint', 1); assert.ok(m.sprinting && steps.length >= 2 && steps.every((s) => s === 'sprint'));
  go(0, 'stand', 0.5); assert.ok(!m.moving && !m.sprinting && m.speed < 8);
  steps.length = 0; const n = r.noises.length; m.showAt(r, { x: m.x + 900, y: m.y, aim: 0, gait: 'walk' }, DT);
  assert.ok(m.speed < 8 && !steps.length && r.noises.length === n, 'set somewhere else he has not walked there');
  m.loud = 0.5; m.stepAcc = 1e3; m.showAt(r, { x: m.x + 3, y: m.y, aim: 0, gait: 'sprint' }, DT); m.stepAcc = 1e3; m.showAt(r, { x: m.x + 3, y: m.y, aim: 0, gait: 'sprint' }, DT);
  const loud = r.noises.at(-1); assert.ok(loud.src === m && Math.abs(loud.r - 340 * 0.5 * (r.cond.noiseMul ?? 1)) < 1e-6, 'as loud as his own page says: ' + loud.r);
});

test('every noise I make can be passed on, and only mine', () => {
  const r = start({ party: 2 }), heard = [], p = r.player, m = r.party[1]; r.overheard = (kind, k) => heard.push(kind + ' ' + k);
  r.emitNoise(p.x, p.y, 200, 'loot', p); r.emitNoise(m.x, m.y, 300, 'loot', m); r.emitNoise(0, 0, 400, 'shot', null);
  assert.deepEqual(heard, ['loot 200']); assert.equal(r.noises.length, 3);
});

test('what his hands do is shown and nothing comes of it', () => {
  const r = start({ party: 2 }), m = r.party[1], said = [];
  for (const k of ['reload', 'heal', 'toss']) on(k, (e) => { if (e.a === m) said.push(k + ' ' + e.phase); });
  m.inv.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 3 } }); m.syncFromInv();
  for (const act of ['reload', 'reload', 'heal', 'throw', 'search', '']) for (let i = 0; i < 200; i++) { m.showHands(act, DT); r.update(DT, null); if (act === 'reload') assert.ok(m.reload && m.reload.t < m.reload.total); }
  assert.ok(!m.reload && !m.heal && !m.toss); assert.equal(m.inv.primary.ld.n, 3);
  assert.deepEqual(said, ['reload start', 'heal start']);
});

test('a shot fired on another page is heard and flies here, as often as it is told, and hurts nobody', () => {
  const r = start({ party: 2 }), m = r.party[1], shots = []; on('shot', (e) => { if (e.a === m) shots.push(e.ang); });
  assert.equal(m.showShot(r, 0), false, 'without a gun in his hand nothing happens');
  m.inv.primary = newItem('ar_kestrel'); m.inv.secondary = newItem('pistol_hound'); m.syncFromInv();
  const a = foes(r)[0], hp = a.hp; a.x = m.x + 100; a.y = m.y;
  for (let i = 0; i < 40; i++) { assert.ok(m.showShot(r, 0.01 * i, 0)); if (i % 3 === 0) r.update(DT, hands()); a.x = m.x + 100; a.y = m.y; }
  assert.equal(shots.length, 40); assert.ok(Math.abs(shots[39] - 0.39) < 1e-9 && a.hp === hp);
  assert.ok(m.wclass === 'rifle' && m.showShot(r, 0, 1) && m.wi === 1 && m.wclass === 'pistol' && m.showShot(r, 0, 0) && m.wi === 0, 'with the gun he has in his hand');
  m.sprinting = true; m.showHands('reload', DT); assert.ok(m.showShot(r, 1) && m.sprinting && !m.reload && m.aim === 1);
  assert.ok(r.noises.some((n) => n.src === m && n.kind === 'shot')); assert.equal(r.stats.shots, 0);
  m.dead = true; assert.equal(m.showShot(r, 0), false);
});

test('something thrown on another page flies on from where it is by now, and goes off here', () => {
  const r = start({ party: 2 }), m = r.party[1], booms = []; on('boom', (e) => booms.push([e.kind, e.by === m, Math.round(r.t * 10)]));
  assert.equal(showThrow(r, m, { id: 'bandage', x: m.x, y: m.y, tx: m.x, ty: m.y, fuse: 1 }), false); assert.equal(showThrow(r, m, { id: 'nothing', x: 0, y: 0, tx: 0, ty: 0, fuse: 1 }), false);
  assert.ok(showThrow(r, m, { id: throwOf(throwNumber('th_frag_cast')), x: m.x, y: m.y, tx: m.x + 200, ty: m.y, fuse: 2 }, 0.5));
  for (let i = 0; i < 3 / DT; i++) r.update(DT, hands());
  assert.deepEqual(booms, [['frag', true, 15]]); assert.equal(r.thrown.length, 0);
});

test('items on the line: every one has a number that fits, and the number gives it back', () => {
  const ids = Object.keys(ITEMS), bits = LOOK.rows.find((k) => k.name === 'gun0').bits;
  assert.ok(ids.length < 2 ** bits, ids.length + ' items');
  for (const id of ids) assert.equal(idOf(numberOf(id)), id);
  assert.equal(new Set(ids.map(numberOf)).size, ids.length);
  assert.deepEqual([numberOf(null), numberOf('nothing'), numberOf(undefined), idOf(0), idOf(ids.length + 1), idOf(-3), idOf(null)], [0, 0, 0, '', '', '', '']);
  assert.equal(numberOf(newItem('bandage')), numberOf('bandage'));
  const kinds = ids.filter((id) => ITEMS[id].type === 'throw');
  const original = kinds.slice(0, kinds.findIndex((id) => ITEMS[id].coast));      // what there was before 沿岸市; 霧が晴れる日 stands behind
  assert.ok(original.length > 90 && kinds.length <= 255 && EVENT_TYPES.includes('toss'));
  assert.deepEqual([original.length, kinds.length], [102, 204]);
  kinds.forEach((id, i) => { assert.equal(throwNumber(id), i); assert.equal(throwOf(i), id); });
  assert.deepEqual([throwNumber('bandage'), throwNumber(null), throwOf(-1), throwOf(kinds.length)], [-1, -1, '', '']);
  const last = decode(encode({ me: { at: 5, x: 1, y: 1, life: 'up' }, follow: { host: 0, term: 1, raid: 0 }, events: { first: 0, list: [{ type: 'toss', at: 1, kind: kinds.length - 1, foe: null, x: 1, y: 1, tx: 9, ty: 9, fuse: Math.max(...kinds.map((id) => ITEMS[id].fuse || 0)) }] } })).events.list[0];
  assert.equal(throwOf(last.kind), kinds.at(-1)); assert.ok(Math.abs(last.fuse - Math.max(...kinds.map((id) => ITEMS[id].fuse || 0))) < 0.03);
  assert.match(listPrint(), /^[0-9a-z]{4,8}$/); assert.equal(listPrint(), listPrint());
});
