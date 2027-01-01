// The 持ち味 of the guns (js/data/traits.js, js/raid/traits.js), the effects of worn gear, and marked and stopping rounds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Raid } from '../js/raid/raid.js';
import { topMul } from '../js/raid/traits.js';
import { updatePlayer } from '../js/raid/player.js';
import { updateBullets } from '../js/raid/combat.js';
import { clearAll, on } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { TRAITS } from '../js/data/traits.js';
import { FX_NAMES, capped } from '../js/raid/body.js';
import { throwRange } from '../js/raid/throw.js';
import { UNIT, factLine, factRows } from '../js/ui/itemfacts.js';
import { lostRows } from '../js/ui/invcard.js';
import { newProfile, beginRaid } from '../js/game/profile.js';
import { newItem, def, gearEffects } from '../js/game/itemutil.js';
import { autoPlace } from '../js/game/inventory.js';
import { TILE } from '../js/config.js';

const T = TILE, DT = 1 / 60, at = (n) => n * T + T / 2;
const W = 44, H = 21;
/** An empty hall; `put` changes single tiles: [[x, y, char]]. */
function hall(put = []) {
  const rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : '.')));
  for (const [x, y, c] of put) rows[y][x] = c;
  return { id: 'hall', name: 'hall', rows: rows.map((r) => r.join('')), zones: [{ id: 'hall', name: 'hall', rect: [1, 1, W - 2, H - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[4, 10]], aiSpawns: [] };
}
/** A raid with a gun in hand: the definition `base` with the changes `o` (o.tr: its trait). */
function mk(base, o = {}, put = [], ammo = null) {
  clearAll();
  ITEMS.t_gun = { ...ITEMS[base], id: 't_gun', tr: undefined, ...o };
  const p = newProfile();
  beginRaid(p);
  const d = ITEMS.t_gun, w = newItem('t_gun', { ld: { a: ammo || { '9mm': 'a9_fmj', 556: 'a556_fmj', 762: 'a762_fmj', '12g': 'a12_buck' }[d.caliber], n: d.mag } });
  p.loadout.primary = d.slot === 'primary' ? w : null; p.loadout.secondary = d.slot === 'primary' ? null : w;
  const raid = new Raid({ mapDef: hall(put), inv: p.loadout, seed: 11, profile: p, fog: 'light', timeLimit: 1e5, supply: false });
  const a = raid.player;
  a.wi = d.slot === 'primary' ? 0 : 1; a.syncFromInv();
  a.x = at(4); a.y = at(10); a.aim = a.face = 0;
  raid.quiet = 0;
  return { raid, a, w, d };
}
/** Somebody m metres to the east who does not think (o.brain keeps his mind). */
function foe(raid, m, o = {}) {
  const p = raid.player, a = raid.spawnAI(o.faction || 'stray', p.x + m * T, p.y, { role: 'sentry', face: o.face ?? 0 });
  a.x = p.x + m * T; a.y = p.y + (o.dy || 0);
  a.inv.armor = a.inv.helmet = null; a.syncFromInv();
  a.hp = a.maxHp = 1e6;
  if (!o.brain) a.brain = null;
  return a;
}
const step = (raid, s) => { for (let i = 0; i < Math.round(s / DT); i++) { raid.t += DT; for (const x of raid.actors) x.tick(raid, DT); updateBullets(raid, DT); } };
/** One shot after `wait` seconds; returns the new bullets. */
function shoot(raid, a, wait = 0.5) { step(raid, wait); const n = raid.bullets.length; assert.ok(a.tryFire(raid), 'fires'); return raid.bullets.slice(n); }
/** The half angle (degrees) that the shots of the gun stay inside: many first shots, one by one. */
function spreadOf(raid, a, wait, before = () => {}) {
  let most = 0;
  for (let i = 0; i < 60; i++) { a.bloom = 0; a.fireCd = 0; step(raid, wait); before(); a.weapons[a.wi].ld.n = 20; a.weapons[a.wi].d = 100; a.jams.clear(); const n = raid.bullets.length; if (!a.tryFire(raid)) continue; const b = raid.bullets[n]; if (b) most = Math.max(most, Math.abs(Math.atan2(b.vy, b.vx) - a.aim)); raid.bullets.length = 0; }
  return most * 180 / Math.PI;
}

test('every trait has a name and a line that fit the card, and the line says the number the rule uses', () => {
  const names = new Set();
  for (const [id, q] of Object.entries(TRAITS)) {
    assert.ok(/^[a-z]{3,8}$/.test(id) && q.name.length >= 2 && q.name.length <= 6, id);
    assert.ok(q.say.length >= 8 && q.say.length <= 26 && !/[。！]$/.test(q.say), id + ': ' + q.say.length);
    assert.ok(!names.has(q.name), 'two traits called ' + q.name); names.add(q.name);
  }
  const say = (id, v) => assert.ok(TRAITS[id].say.includes(String(v)), id + ' says ' + v);
  say('first', TRAITS.first.wait); say('ambush', TRAITS.ambush.k); say('groove', TRAITS.groove.from + 1); say('last', TRAITS.last.k); say('last', TRAITS.last.part * 10 + '割');
  say('thrift', TRAITS.thrift.every); say('slow', TRAITS.slow.s); say('shred', TRAITS.shred.k); say('trace', TRAITS.trace.s); say('dawn', TRAITS.dawn.s); say('near', TRAITS.near.m); say('near', TRAITS.near.k);
  say('whole', TRAITS.whole.k); say('finish', TRAITS.finish.k); say('beat', TRAITS.beat.k); say('beat', TRAITS.beat.every); say('grudge', TRAITS.grudge.k); say('grudge', TRAITS.grudge.s); say('gloom', TRAITS.gloom.k * 10 + '割'); say('spoil', TRAITS.spoil.part * 10 + '割'); assert.equal(TRAITS.crouch.k, 0.5); assert.equal(TRAITS.finish.part, 0.3);
  say('far', TRAITS.far.m); say('far', TRAITS.far.k); assert.equal(TRAITS.rest.k, 0.5); assert.ok(Math.abs(TRAITS.snap.k - 0.5) < 0.1);
  for (const id in FX_NAMES) assert.ok(UNIT[id], 'unit of ' + id);
});

test('the card and the line of an offer name the trait, and a search finds it', async () => {
  mk('ar_kestrel', { tr: 'bore' });
  const r = factRows('t_gun').find((x) => x.k === '持ち味');
  assert.ok(r && r.wide && r.v === '撃ち抜き' && r.say === TRAITS.bore.say);
  assert.ok(factLine('t_gun').endsWith('撃ち抜き'));
  const { search } = await import('../js/ui/invlist.js');
  assert.equal(search([newItem('t_gun'), newItem('smg_wasp')], '撃ち抜き').length >= 1, true);
});

test('rate of fire is what the card says, not a number of whole frames', () => {
  for (const rpm of [480, 550, 640, 700, 780, 950]) {
    const { raid, a, w } = mk('ar_kestrel', { rpm });
    let n = 0;
    for (let i = 0; i < 60 * 6; i++) { step(raid, DT); w.ld.n = 30; w.d = 100; a.jams.clear(); if (a.tryFire(raid)) n++; raid.bullets.length = 0; }
    assert.ok(Math.abs(n * 10 - rpm) <= rpm * 0.02 + 10, rpm + ' fires ' + n * 10);
  }
});

test('holding the stick with a semi-automatic: a fast gun shoots faster than a slow one', () => {
  const rate = (rpm) => {
    const { raid, a, w } = mk('dmr_shear', { rpm });
    const st = { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, aimActive: true, aimMag: 1, fire: true, sprint: false, sneak: false, mouse: { x: 0, y: 0, active: false }, touch: true };
    let n = 0; on('shot', () => n++);
    for (let i = 0; i < 60 * 8; i++) { step(raid, DT); w.ld.n = 10; w.d = 100; a.jams.clear(); updatePlayer(raid, a, DT, { state: st, pressed: () => false }); raid.bullets.length = 0; }
    return n / 8 * 60;
  };
  const slow = rate(150), mid = rate(300), fast = rate(480);
  assert.ok(slow <= 152 && mid > slow * 1.4 && fast > mid * 1.15, [slow, mid, fast].join(' '));
});

test('初弾必中, 早抜き: the first shot is true; 走り撃ち: walking costs next to nothing; 尻上がり and 据え撃ち: the recoil', () => {
  let g = mk('ar_kestrel'); const plain = spreadOf(g.raid, g.a, 1.1);
  g = mk('ar_kestrel', { tr: 'first' }); const first = spreadOf(g.raid, g.a, 1.1), hasty = spreadOf(g.raid, g.a, 0.3);
  assert.ok(first < plain * 0.2 && hasty > plain * 0.6, [plain, first, hasty].join(' '));
  const walk = (o) => { const q = mk('ar_kestrel', o); return spreadOf(q.raid, q.a, 0.3, () => { q.a.speed = 115; }); };
  assert.ok(walk({ tr: 'stride' }) < walk({}) * 0.6);
  g = mk('ar_kestrel', { tr: 'snap' }); g.a.inv.secondary = newItem('pistol_hound'); g.a.syncFromInv(); g.a.wi = 1;
  g.a.startSwap(g.raid); const t = g.a.swap.total; assert.ok(Math.abs(t - def('ar_kestrel').equip * TRAITS.snap.k) < 1e-9);
  step(g.raid, t + 0.02); assert.equal(g.a.wi, 0); assert.ok(g.raid.t - g.a.drawnT < 0.1);
  const bloom = (tr, before) => { const q = mk('ar_kestrel', { tr }); before && before(q); for (let i = 0; i < 9; i++) { step(q.raid, 60 / 700); q.a.tryFire(q.raid); } return q.a.bloom; };
  assert.ok(bloom('groove') < bloom(undefined) * 0.85);
  assert.ok(bloom('rest', (q) => step(q.raid, 0.6)) < bloom(undefined) * 0.75);
});

test('加速 climbs and falls back; 弾惜しみ saves every fourth round; 残り火 is the end of the magazine', () => {
  let g = mk('smg_wasp', { tr: 'spin', mag: 60, rpm: 600 }); g.w.ld.n = 60;
  const times = []; for (let i = 0; i < 60 * 3; i++) { step(g.raid, DT); g.a.jams.clear(); if (g.a.tryFire(g.raid)) times.push(g.raid.t); }
  const early = times[3] - times[0], late = times[times.length - 1] - times[times.length - 4];
  assert.ok(late < early * 0.82, early + ' → ' + late);
  g = mk('smg_wasp', { tr: 'thrift' }); g.w.ld.n = 30;
  for (let i = 0; i < 12; i++) { g.a.jams.clear(); shoot(g.raid, g.a, 0.2); }
  assert.equal(g.w.ld.n, 30 - 9);
  g = mk('pistol_hound', { tr: 'last', mag: 10 }); g.w.ld.n = 10;
  const dmg = []; for (let i = 0; i < 10; i++) { g.a.jams.clear(); dmg.push(shoot(g.raid, g.a, 0.4)[0].dmg); }
  assert.deepEqual(dmg.map((v) => +(v / dmg[0]).toFixed(2)), [1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1.5]);
});

/** Damage of one round to an unarmoured torso at m metres. */
function hitFor(o, m, ammo = null, more = {}) {
  const { raid, a } = mk('dmr_shear', o, [], ammo), e = foe(raid, m, more);
  let got = null; on('hit', (h) => { got = h; });
  raid.rng = Object.assign(() => 0.5, { range: (x, y) => (x + y) / 2, int: (x) => x, chance: () => false });   // no spread, always the torso, no bleeding
  if (more.set) more.set(e, raid);
  shoot(raid, a, 1.2); step(raid, 0.6);
  return { got, e, raid };
}

test('懐の一撃, 遠当て and 不意打ち: where and when a round is worth more', () => {
  const base = hitFor({}, 4).got.dmg;
  assert.ok(hitFor({ tr: 'near' }, 4).got.own && !hitFor({ tr: 'near' }, 9).got.own && !hitFor({}, 4).got.own, 'the hit marker knows');
  assert.ok(Math.abs(hitFor({ tr: 'near' }, 4).got.dmg / base - TRAITS.near.k) < 0.01); assert.ok(Math.abs(hitFor({ tr: 'near' }, 9).got.dmg / base - 1) < 0.01);
  assert.ok(Math.abs(hitFor({ tr: 'far' }, 18).got.dmg / hitFor({}, 18).got.dmg - TRAITS.far.k) < 0.01); assert.ok(Math.abs(hitFor({ tr: 'far' }, 9).got.dmg / base - 1) < 0.01);
  const calm = { brain: true, set: (e) => { e.brain.state = 'patrol'; e.hurtT = 99; } }, awake = { brain: true, set: (e) => { e.brain.state = 'combat'; } };
  assert.ok(Math.abs(hitFor({ tr: 'ambush' }, 9, null, calm).got.dmg / base - TRAITS.ambush.k) < 0.01);
  assert.ok(Math.abs(hitFor({ tr: 'ambush' }, 9, null, awake).got.dmg / base - 1) < 0.01);
});

test('押し返し, 足止め, 曳き火, 頭押さえ and the rounds that do the same: what a hit leaves behind; a boss takes it better', () => {
  const s = hitFor({ tr: 'shove' }, 6, null, { brain: true, set: (e) => { e.brain.settle = 1; } }); assert.ok(s.e.brain.settle < 0.6);
  const slow = hitFor({ tr: 'slow' }, 6).e, bossy = hitFor({ tr: 'slow' }, 6, null, { faction: 'boss' }).e;
  assert.ok(slow.slowT > 1.5 && bossy.slowT < slow.slowT * 0.6);
  const m = hitFor({ tr: 'trace' }, 6); assert.ok(m.e.markT > m.raid.t + 2);
  // seen through the thickest smoke, but not through a wall
  m.raid.cond.visRange = 10; m.raid.updateVisibility(); assert.ok(m.e.seenByPlayer && m.e.warm);
  m.e.markT = -1; m.raid.updateVisibility(); assert.ok(!m.e.seenByPlayer);
  ITEMS.t_lit = { ...ITEMS.a556_fmj, id: 't_lit', lit: 1 }; ITEMS.t_stop = { ...ITEMS.a556_fmj, id: 't_stop', stop: 1 };
  const lit = hitFor({}, 6, 't_lit'); assert.ok(lit.e.markT > lit.raid.t + 1);
  assert.ok(hitFor({}, 6, 't_stop').e.shoveT > 0);
  // a round that passes by is enough to pin
  const { raid, a } = mk('ar_kestrel', { tr: 'pin' }), e = foe(raid, 10, { brain: true, dy: 40 });
  shoot(raid, a, 0.5); step(raid, 0.4); assert.ok(e.pinT > 0);
});

test('撃ち抜き goes over a crate and through the first body; 跳ね弾 comes back off the wall, once, and never harms the one who fired it', () => {
  const tile = 'K', low = [[8, 10, 'v']];
  const reach = (tr, put) => { const { raid, a } = mk('dmr_shear', { tr }, put), e = foe(raid, 10); raid.rng = Object.assign(() => 0.5, { range: (x) => x, int: (x) => x, chance: () => false }); let n = 0; on('hit', () => n++); shoot(raid, a, 1.2); step(raid, 0.5); return n + (e ? 0 : 0); };
  void tile;
  assert.equal(reach(undefined, low), 0); assert.equal(reach('bore', low), 1);
  const { raid, a } = mk('dmr_shear', { tr: 'bore' }); foe(raid, 5); foe(raid, 8); const hits = []; on('hit', (h) => hits.push(h));
  raid.rng = Object.assign(() => 0.5, { range: (x) => x, int: (x) => x, chance: () => false });
  shoot(raid, a, 1.2); step(raid, 0.5); assert.equal(hits.length, 2); assert.ok(Math.abs(hits[1].dmg / hits[0].dmg - TRAITS.bore.k) < 0.01);
  const g = mk('dmr_shear', { tr: 'rico' }); g.raid.rng = Object.assign(() => 0.5, { range: (x) => x, int: (x) => x, chance: () => false });
  g.a.aim = g.a.face = 0; g.a.x = at(W - 6); const hp = g.a.hp, e = foe(g.raid, -8); let n = 0; on('hit', (h) => { n++; assert.notEqual(h.target, g.a); });
  shoot(g.raid, g.a, 1.2); step(g.raid, 0.9); assert.equal(n, 1, 'the one behind is hit by the round from the wall'); assert.ok(e.hurtT < 1); assert.equal(g.a.hp, hp);
});

test('一発込め: round by round, a pull of the trigger ends it; 継ぎ足し: quick while something is left; 忍び足: nobody hears it', () => {
  const g = mk('sg_mule', { tr: 'shell' }); const { raid, a, w, d } = g;
  autoPlace(a.inv.pockets, newItem('a12_buck', { n: 20 })); w.ld.n = 0;
  assert.ok(a.startReload(raid) && a.reload.one > 0);
  step(raid, TRAITS.shell.open + a.reload.one * 2.5); assert.equal(w.ld.n, 2); assert.ok(a.reload, 'still at it');
  const st = { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, aimActive: true, aimMag: 1, fire: true, sprint: false, sneak: false, mouse: { x: 0, y: 0, active: false }, touch: true };
  a.trigWas = false; updatePlayer(raid, a, DT, { state: st, pressed: () => false }); assert.equal(w.ld.n, 1, 'fired one'); assert.equal(a.reload, null);
  st.fire = false; assert.ok(a.startReload(raid)); step(raid, 12); assert.equal(w.ld.n, d.mag); assert.equal(a.reload, null);
  let t = mk('ar_kestrel', { tr: 'topup' }); autoPlace(t.a.inv.pockets, newItem('a556_fmj', { n: 40 })); t.w.ld.n = 5; t.a.startReload(t.raid); const some = t.a.reload.total;
  t.a.reload = null; t.w.ld.n = 0; t.a.startReload(t.raid); assert.ok(Math.abs(some / t.a.reload.total - TRAITS.topup.k) < 1e-6);
  const noises = (tr) => { const q = mk('ar_kestrel', { tr }); autoPlace(q.a.inv.pockets, newItem('a556_fmj', { n: 40 })); q.w.ld.n = 0; const l = []; q.raid.emitNoise = (x, y, r, kind) => l.push([kind, r]); q.a.startReload(q.raid); for (let i = 0; i < 90; i++) q.a.moveInput(q.raid, 1, 0, DT, 'walk'); return l; };
  const loud = noises(undefined), soft = noises('hush'); assert.ok(loud.some((x) => x[0] === 'reload') && !soft.some((x) => x[0] === 'reload'));
  const st1 = loud.find((x) => x[0] === 'step')[1], st2 = soft.find((x) => x[0] === 'step')[1]; assert.ok(Math.abs(st2 / st1 - TRAITS.hush.k) < 0.02);
});

test('身軽 and 傷に強い, 不発知らず: legs, wounds and dirt', () => {
  const run = (tr) => { const q = mk('smg_wasp', { tr }); for (let i = 0; i < 90; i++) q.a.moveInput(q.raid, 1, 0, DT, 'sprint'); return [q.a.speed, q.a.stamina]; };
  const [v0, s0] = run(undefined), [v1, s1] = run('light'); assert.ok(Math.abs(v1 / v0 - TRAITS.light.k) < 0.02 && s1 > s0);
  const hurt = (tr) => { const q = mk('ar_kestrel', { tr }); q.a.body.frac.armL = q.a.body.frac.armR = 1; q.a.syncFromInv(); q.a.fit.spread; return spreadOf(q.raid, q.a, 0.4); };
  assert.ok(hurt('steady') < hurt(undefined) * 0.85);
  const q = mk('ar_kestrel', { tr: 'sure' }); q.w.d = 1; q.raid.rng = Object.assign(() => 0, { range: (x) => x, int: (x) => x, chance: () => true });
  for (let i = 0; i < 20; i++) { q.w.ld.n = 9; q.w.d = 1; shoot(q.raid, q.a, 0.2); } assert.equal(q.a.jams.size, 0);
});

test('夜明け, the gun of the lighthouse: seen through fog and dark for four seconds, no stoppage at all, a shot that glows; in other hands nothing', () => {
  const m = hitFor({ tr: 'dawn' }, 6), left = m.e.markT - m.raid.t;
  assert.ok(left > TRAITS.dawn.s - 0.6 && left <= TRAITS.dawn.s, left.toFixed(2));
  m.raid.cond.visRange = 10; m.raid.updateVisibility(); assert.ok(m.e.seenByPlayer && m.e.warm);
  m.raid.t += TRAITS.dawn.s + 0.1; m.raid.updateVisibility(); assert.ok(!m.e.seenByPlayer, 'and then the fog has him again');
  const worst = { range: (x) => x, int: (x) => x, chance: () => true }, jams = (tr) => { const q = mk('ar_kestrel', { tr }); q.raid.rng = Object.assign(() => 0, worst); q.w.ld.n = 9; q.w.d = 1; shoot(q.raid, q.a, 0.2); return q.a.jams.size; };
  assert.equal(jams(undefined), 1); assert.equal(jams('dawn'), 0);
  const q = mk('ar_kestrel', { tr: 'dawn' }), seen = []; on('shot', (e) => seen.push([e.a === q.a, e.dawn]));
  shoot(q.raid, q.a, 0.5);
  const e = foe(q.raid, 8, { face: Math.PI }); e.inv.primary = newItem('t_gun', { ld: { a: 'a556_fmj', n: 2 } }); e.wi = 0; e.syncFromInv();
  const n = q.raid.bullets.length; assert.ok(e.tryFire(q.raid)); assert.ok(!q.raid.bullets[n].tr, 'an enemy marks nobody');
  assert.deepEqual(seen, [[true, true], [false, true]], 'the light is part of the gun, whoever holds it');
  // low cover does not hold its rounds, a wall does, and the first body ends their way
  const low = (tr, ch = 'c') => { const { raid, a } = mk('ar_kestrel', { tr }, [[12, 10, ch]]), e = foe(raid, 14), hp = e.hp; step(raid, 0.5); raid.rng = Object.assign(() => 0.5, worst); assert.ok(a.tryFire(raid)); step(raid, 0.5); return hp - e.hp; };
  assert.equal(low('trace'), 0); assert.ok(low('dawn') > 0); assert.equal(low('dawn', '#'), 0);
  const two = mk('dmr_shear', { tr: 'dawn' }); foe(two.raid, 5); foe(two.raid, 8); let n2 = 0; on('hit', () => n2++); shoot(two.raid, two.a, 1); step(two.raid, 0.5); assert.equal(n2, 1);
  // only one gun has it, and it is the one the card promises it for
  assert.deepEqual(Object.values(ITEMS).filter((d) => d.tr === 'dawn' && d.id !== 't_gun').map((d) => d.id), ['dawn_gun']);
});

test('防具崩し and 深い傷', () => {
  const wear = (tr) => { const { raid, a } = mk('dmr_shear', { tr }), e = foe(raid, 6); e.inv.armor = newItem('vest_heavy'); e.syncFromInv(); raid.rng = Object.assign(() => 0.5, { range: (x) => x, int: (x) => x, chance: () => false }); shoot(raid, a, 1.2); step(raid, 0.4); return def('vest_heavy').dur - e.inv.armor.d; };
  assert.ok(Math.abs(wear('shred') / wear(undefined) - TRAITS.shred.k) < 0.02);
  const bleeds = (tr) => { let n = 0; for (let i = 0; i < 60; i++) { const { raid, a } = mk('dmr_shear', { tr }), e = foe(raid, 6); raid.rng = Object.assign(((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(1000 + i * 77), { range: (x) => x, int: (x) => x, chance: () => false }); shoot(raid, a, 1.2); step(raid, 0.3); n += e.bleed > 0 ? 1 : 0; } return n; };
  assert.ok(bleeds('gash') > bleeds(undefined) + 8);
});

test('出ばな, とどめ and 重ね当て: what the one who is hit has gone through already; the pellets of one shell are one shot', () => {
  const base = hitFor({}, 6).got.dmg, hurt = (share, o = {}) => ({ ...o, set: (e) => { e.hp = e.maxHp * share; } });
  assert.ok(Math.abs(hitFor({ tr: 'whole' }, 6).got.dmg / base - TRAITS.whole.k) < 0.01 && hitFor({ tr: 'whole' }, 6).got.own);
  assert.ok(Math.abs(hitFor({ tr: 'whole' }, 6, null, hurt(0.9)).got.dmg / base - 1) < 0.01);
  assert.ok(Math.abs(hitFor({ tr: 'finish' }, 6, null, hurt(0.2)).got.dmg / base - TRAITS.finish.k) < 0.01);
  assert.ok(Math.abs(hitFor({ tr: 'finish' }, 6, null, hurt(0.5)).got.dmg / base - 1) < 0.01);
  const boss = hitFor({ tr: 'finish' }, 6, null, hurt(0.2, { faction: 'boss' })).got.dmg; assert.ok(boss > base * 1.2 && boss < base * 1.4, 'a boss is only half as easy to finish off: ' + boss / base);
  const still = (raid) => { raid.rng = Object.assign(() => 0.5, { range: (x, y) => (x + y) / 2, int: (x) => x, chance: () => false }); };
  const { raid, a } = mk('dmr_shear', { tr: 'chain' }), e = foe(raid, 6), got = []; on('hit', (h) => got.push(h.dmg)); still(raid);
  for (let i = 0; i < 9; i++) { a.jams.clear(); a.weapons[a.wi].ld.n = 10; shoot(raid, a, 1.2); step(raid, 0.3); }
  const q = TRAITS.chain; assert.deepEqual(got.map((v) => +(v / got[0]).toFixed(2)), got.map((_, i) => +(1 + Math.min(q.max, q.step * i)).toFixed(2)));
  e.x = at(40); const f = foe(raid, 6); got.length = 0; still(raid); shoot(raid, a, 1.2); step(raid, 0.3); assert.ok(f.hurtT < 9 && Math.abs(got[0] / base - 1) < 0.01, 'somebody else: from the beginning');
  const shells = (tr, set) => { const g = mk('sg_mule', { tr }), t = foe(g.raid, 3); let n = 0, sum = 0; on('hit', (h) => { n++; sum += h.dmg; }); still(g.raid); if (set) set(t); shoot(g.raid, g.a, 1); step(g.raid, 0.4); return [n, sum / n]; };
  const [n0, plain] = shells(), [n1, whole] = shells('whole'), [, chain] = shells('chain');
  assert.ok(n0 > 3 && n1 === n0 && Math.abs(whole / plain - TRAITS.whole.k) < 0.02, 'every pellet of the first shell'); assert.ok(Math.abs(chain / plain - 1) < 0.01);
});

test('拍子打ち, 仕返し, 霧慣れ, 低い構え: the shot itself; 分捕り: rounds come back with every enemy, never more than fit or have been fired', () => {
  let g = mk('dmr_shear', { tr: 'beat' }); const dmg = []; for (let i = 0; i < 8; i++) { g.a.jams.clear(); g.w.ld.n = 9; dmg.push(shoot(g.raid, g.a, 1)[0].dmg); }
  assert.deepEqual(dmg.map((v) => +(v / dmg[0]).toFixed(2)), [1, 1, 1, TRAITS.beat.k, 1, 1, 1, TRAITS.beat.k]);
  g = mk('dmr_shear', { tr: 'grudge' }); const calm = shoot(g.raid, g.a, 1)[0].dmg; g.a.hurtT = 0; const sore = shoot(g.raid, g.a, 1)[0].dmg; g.a.jams.clear(); const later = shoot(g.raid, g.a, TRAITS.grudge.s)[0].dmg;
  assert.ok(Math.abs(sore / calm - TRAITS.grudge.k) < 0.01 && Math.abs(later / calm - 1) < 0.01);
  const under = (tr, fog) => { const q = mk('ar_kestrel', { tr }); q.raid.cond.fog = fog; return spreadOf(q.raid, q.a, 0.4); };
  assert.ok(under('gloom', 'heavy') < under(undefined, 'heavy') * 0.75 && under('gloom', 'night') < under(undefined, 'night') * 0.75 && under('gloom', 'light') > under('gloom', 'heavy') * 1.3);
  const low = (tr, sneaking) => { const q = mk('ar_kestrel', { tr }); return spreadOf(q.raid, q.a, 0.3, () => { q.a.sneaking = sneaking; q.a.moving = true; q.a.speed = 50; }); };
  assert.ok(low('crouch', true) < low(undefined, true) * 0.65 && low('crouch', false) > low(undefined, false) * 0.9);
  const felled = (tr, left, before = 0, ld = {}) => { const q = mk('ar_kestrel', { tr, mag: 30 }), e = foe(q.raid, 6); e.hp = 1; e.maxHp = 100; e.x += 900; Object.assign(q.w.ld, ld); for (let i = 0; i < before; i++) { q.w.ld.n = left; q.w.ld.i &&= left; q.a.jams.clear(); shoot(q.raid, q.a, 1); } step(q.raid, 2); e.x -= 900; q.a.jams.clear(); q.w.ld.n = left; q.w.ld.i &&= left; q.raid.rng = Object.assign(() => 0.5, { range: (x, y) => (x + y) / 2, int: (x) => x, chance: () => false, pick: (l) => l[0], weighted: (l) => l[0][0] }); shoot(q.raid, q.a, 1); step(q.raid, 0.4); assert.ok(e.dead); return ld.i ? [q.w.ld.n, q.w.ld.i] : q.w.ld.n; };
  assert.deepEqual([felled(undefined, 10, 20), felled('spoil', 10, 20), felled('spoil', 28, 20)], [9, 9 + 9, 30]);
  assert.deepEqual([felled('spoil', 10), felled('spoil', 10, 4)], [10, 9 + 5], 'only what has left the gun: one precious round does not bring nine of its kind');
  assert.deepEqual(felled('spoil', 10, 4, { i: 10 }), [14, 14], 'and what was free issue stays free issue');
  assert.ok(topMul('beat') === TRAITS.beat.k && topMul('chain') === 1 + TRAITS.chain.max && topMul('spoil') === 1 && topMul('') === 1 && topMul('far') === TRAITS.far.k, 'what a mate believes');
});

test('an enemy with the same gun has none of it', () => {
  const { raid } = mk('ar_kestrel', { tr: 'last' }), e = foe(raid, 8, { face: Math.PI }); e.inv.primary = newItem('t_gun', { ld: { a: 'a556_fmj', n: 2 } }); e.wi = 0; e.syncFromInv(); e.aim = Math.PI;
  const n = raid.bullets.length; assert.ok(e.tryFire(raid)); const b = raid.bullets[n]; assert.ok(!b.tr && Math.abs(b.dmg - def('a556_fmj').dmg * def('t_gun').dmgMul) < 1e-6);
});

test('worn gear works like medicine: fx= of vest, helmet, auxiliary gear, rig and pack add up, for the runner only', () => {
  const { raid, a } = mk('ar_kestrel'), was = { ...a.fit };
  ITEMS.t_vest = { ...ITEMS.vest_soft, id: 't_vest', fx: { quiet: 12, stam: -8, med: 25 } }; ITEMS.t_pack = { ...ITEMS[a.inv.backpack ? a.inv.backpack.id : 'bp_small'] || ITEMS.vest_soft, id: 't_pack', fx: { quiet: 8, swap: 30, toss: 20, blast: 40, clot: 50 } };
  a.inv.armor = newItem('t_vest'); a.inv.backpack = Object.assign(newItem('t_pack'), a.inv.backpack ? { g: a.inv.backpack.g } : null); a.syncFromInv();
  assert.equal(a.fit.quiet, was.quiet + 20); assert.ok(Math.abs(a.fit.med - 1.25) < 1e-9 && Math.abs(a.fit.swap - 1.3) < 1e-9 && a.fit.clot === 50 && a.fit.blast === 40);
  assert.ok(a.fit.stam < was.stam); assert.ok(Math.abs(throwRange(a, ITEMS.th_frag || { thr: 10 }) / throwRange(foe(raid, 9), ITEMS.th_frag || { thr: 10 }) - 1.2) < 1e-9);
  const rows = factRows('t_vest'); assert.ok(rows.some((r) => r.k === '忍び足' && r.v === '+12%' && r.tone === 'good') && rows.some((r) => r.k === '息の戻り' && r.tone === 'bad'));
  a.inv.armor = null; a.syncFromInv(); assert.equal(a.fit.quiet, was.quiet + 8);
});

test('a helmet that leaves no room for auxiliary gear shuts off its effects as well: the hub promises what the raid gives', () => {
  const inv = (helmet) => ({ helmet: newItem(helmet), aux: newItem('aux_neckband') }), carry = def('aux_neckband').fx.carry;
  assert.ok(carry > 0 && def('helm_earcup').noaux && !def('helm_combat').noaux);
  assert.equal(gearEffects(inv('helm_combat')).carry, carry);
  assert.equal(gearEffects(inv('helm_earcup')).carry || 0, 0);
  assert.deepEqual([capped('med', 90), capped('med', 20), capped('stam', 300)], [60, 20, 300], 'and no sum counts for more than its cap');
});

test('the card of a piece of gear names what only the worn one does: nothing is given up unseen', () => {
  const lost = (id, worn) => lostRows(factRows(id), factRows(worn)).map((r) => r.k + ' ' + r.v + ' ' + r.tone);
  assert.deepEqual(lost('helm_combat', 'helm_brigade'), ['爆風への備え なし bad', '手当ての早さ なし bad']);
  assert.ok(lost('helm_combat', 'helm_earcup').includes('補助装備 付けられる good'));
  for (const type of ['armor', 'helmet', 'aux', 'rig', 'backpack']) {
    const L = Object.values(ITEMS).filter((d) => d.type === type), a = L[7].id;
    for (const w of L) {
      const has = new Set(factRows(a).map((r) => r.k)), rows = lostRows(factRows(a), factRows(w.id)), out = factRows(w.id).filter((r) => r.tone && !has.has(r.k) && r.k !== '耐久');
      assert.ok(out.every((r) => rows.some((q) => q.k === r.k && q.tone !== r.tone)), a + ' against ' + w.id);
    }
  }
});
