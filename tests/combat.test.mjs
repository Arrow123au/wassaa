// Combat feel tests (QA alpha 0.2: [17], [19], touch aim assist, buckshot falloff, AI skill) — run with:
// node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Raid } from '../js/raid/raid.js';
import { falloffMul } from '../js/raid/combat.js';
import { touchAssist, updatePlayer } from '../js/raid/player.js';
import { on, clearAll } from '../js/core/events.js';
import { newProfile, beginRaid, sellPrice } from '../js/game/profile.js';
import { newItem, def, issuedRounds } from '../js/game/itemutil.js';
import { autoPlace } from '../js/game/inventory.js';
import { TILE, PX_PER_M, COMBAT } from '../js/config.js';

const T = TILE, DT = 1 / 60, DEG = Math.PI / 180;
const wx = (tx) => tx * T + T / 2;

function arena(w, h) {
  const rows = [];
  for (let y = 0; y < h; y++) {
    let r = '';
    for (let x = 0; x < w; x++) r += x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.';
    rows.push(r);
  }
  return { id: 'arena', name: 'arena', rows, zones: [{ id: 'arena', name: 'arena', rect: [1, 1, w - 2, h - 2], tier: 2 }],
    extracts: [], switches: [], playerSpawns: [[2, 10]], aiSpawns: [] };
}

function mkRaid(o = {}) {
  clearAll();
  const p = newProfile();
  beginRaid(p);
  if (o.primary) p.loadout.primary = newItem(o.primary, { ld: { a: o.ammo, n: def(o.primary).mag } });
  const raid = new Raid({ mapDef: arena(40, 20), inv: p.loadout, seed: o.seed || 7, profile: p, fog: 'light', timeLimit: 1e5, dev: { god: true } });
  const pl = raid.player;
  pl.x = wx(4); pl.y = wx(10); pl.vx = pl.vy = 0;
  if (o.primary) { pl.wi = 0; pl.syncFromInv(); }
  return raid;
}

function mkInput(touch = true) {
  const st = { move: { x: 0, y: 0 }, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false, sneak: false,
    mouse: { x: 0, y: 0, active: false }, touch };
  const q = new Set();
  return { state: st, pressed: (k) => (q.has(k) ? (q.delete(k), true) : false), press: (k) => q.add(k) };
}

/** A stationary unarmoured target AI dist px east of the player (brain removed so it never moves or shoots). */
function target(raid, distPx, faction = 'stray') {
  const p = raid.player;
  const a = raid.spawnAI(faction, p.x + distPx, p.y, { role: 'sentry', face: Math.PI });
  a.x = p.x + distPx; a.y = p.y;
  a.inv.armor = a.inv.helmet = null; a.syncFromInv();
  a.god = true; a.hp = a.maxHp = 1e6;
  a.brain = null;
  return a;
}

const toasts = () => { const out = []; on('toast', (e) => out.push(e.msg)); return out; };

test('buckshot falloff: full to 3 m, half at 10 m, floor 0.3; slug has none', () => {
  const f = def('a12_buck').falloff;
  assert.ok(f, 'buckshot has falloff data');
  assert.equal(falloffMul(f, 2 * PX_PER_M), 1);
  assert.equal(falloffMul(f, 3 * PX_PER_M), 1);
  assert.ok(Math.abs(falloffMul(f, 10 * PX_PER_M) - 0.5) < 1e-9);
  const m5 = falloffMul(f, 5 * PX_PER_M);
  assert.ok(m5 < 1 && m5 > 0.5, 'between at 5 m: ' + m5);
  assert.equal(falloffMul(f, 30 * PX_PER_M), 0.3);
  assert.equal(def('a12_slug').falloff, undefined);
  assert.equal(falloffMul(undefined, 1e4), 1);
  assert.equal(PX_PER_M, TILE);
});

test('buckshot pellets lose damage with distance when they hit; slugs do not', () => {
  const perPellet = (ammo, m) => {
    const raid = mkRaid({ primary: 'sg_mule', ammo, seed: 11 });
    const a = target(raid, m * PX_PER_M);
    const dmg = [];
    on('hit', (e) => { if (e.target === a) dmg.push(e.dmg / COMBAT.mul[e.zone]); });
    const p = raid.player;
    p.aim = p.face = 0;
    assert.ok(p.tryFire(raid), 'fired');
    for (let i = 0; i < 60 && raid.bullets.length; i++) raid.update(DT, null);
    return dmg;
  };
  const near = perPellet('a12_buck', 2), far = perPellet('a12_buck', 10), slug = perPellet('a12_slug', 10);
  assert.ok(near.length > 0 && far.length > 0 && slug.length === 1, 'pellets hit: ' + near.length + '/' + far.length + '/' + slug.length);
  for (const d of near) assert.ok(Math.abs(d - 18) < 1e-6, 'full damage at 2 m: ' + d);
  for (const d of far) assert.ok(d < 18 * 0.55 && d > 18 * 0.45, 'about half at 10 m: ' + d);
  assert.ok(Math.abs(slug[0] - 85) < 1e-6, 'slug unaffected: ' + slug[0]);
});

test('the boss is still there when the runner comes: others hardly hurt him, a few hits do not bleed him out', () => {
  const raid = mkRaid(), hits = (faction, from) => {
    const a = target(raid, 200, faction);
    let sum = 0, bled = 0;
    for (let i = 0; i < 1500; i++) { sum += a.takeHit(raid, { dmg: 20, pen: 10, from, ang: 0, x: a.x, y: a.y }).dmg; bled += a.bleed; a.bleed = 0; }
    a.dead = true;
    return [sum, bled];
  };
  const stray = target(raid, 100), mine = hits('boss', raid.player), theirs = hits('boss', stray), warden = hits('warden', stray);
  assert.ok(Math.abs(theirs[0] / mine[0] - 0.35) < 0.04, 'damage ' + theirs[0] / mine[0]);
  assert.ok(mine[1] > 300 && warden[1] > 300 && theirs[1] === 0, 'bleeding ' + [mine[1], warden[1], theirs[1]]);
  // seconds until the bleeding stops when nobody follows up
  const wound = (from) => {
    const a = target(raid, 200, 'boss');
    a.god = false; a.hp = a.maxHp = 240; a.bleed = 1; a.hurtT = 0; a.lastAttacker = from;
    let t = 0;
    while (a.bleed && t < 300) { a.tick(raid, DT); t += DT; }
    return [t, 240 - a.hp];
  };
  const [long, lost] = wound(raid.player), [short] = wound(stray);
  assert.ok(Math.abs(long - 30) < 0.1 && Math.abs(lost - 30 * COMBAT.bleedDps) < 0.2 && Math.abs(short - 10) < 0.1, [long, lost, short].join());
});

test('a boss worn down by the runner is the runner\'s, whoever fires the last bullet', () => {
  const hit = (a, raid, dmg, from) => a.takeHit(raid, { dmg, pen: 60, from, ang: 0, x: a.x, y: a.y });
  const fight = (mine, theirs, bleedOut) => {
    const raid = mkRaid(), guard = target(raid, 100, 'warden'), a = target(raid, 200, 'boss'), deaths = [];
    on('death', (e) => { if (e.a === a) deaths.push(e.killer?.kind); });
    a.god = false; a.hp = a.maxHp = 240;
    while (a.hp > 240 - mine) hit(a, raid, 5, raid.player);
    a.bleed = 0; a.bledBy = null;
    if (bleedOut) { while (!a.bleed) { a.hp = Math.max(a.hp, 6); hit(a, raid, 1, raid.player); } hit(a, raid, 1, guard); }
    for (let t = 0; bleedOut && t < 25 && !a.dead; t += DT) a.tick(raid, DT);
    while (theirs && !a.dead) hit(a, raid, 40, guard);
    return [a.dead, raid.stats.kills.boss, deaths.join()];
  };
  assert.deepEqual(fight(130, true), [true, 1, 'player'], 'a guard fires the last bullet at a boss the runner has half killed');
  assert.deepEqual(fight(80, true), [true, 0, 'ai'], 'a boss others have beaten stays theirs');
  assert.deepEqual(fight(232, false, true), [true, 1, 'player'], 'the wound of the runner finishes him after another one\'s scratch');
});

test('an enemy who bleeds to death is the runner\'s kill when he opened a wound or hit last', () => {
  const hit = (a, raid, from) => a.takeHit(raid, { dmg: 1, pen: 60, from, ang: 0, x: a.x, y: a.y });
  const fight = (first, last, hp) => {
    const raid = mkRaid(), who = { runner: raid.player, guard: target(raid, 100, 'warden') }, a = target(raid, 200), deaths = [];
    on('death', (e) => { if (e.a === a) deaths.push(e.killer?.kind); });
    a.god = false;
    while (a.bleed < COMBAT.bleedMax) hit(a, raid, who[first]);   // no room for another wound: the last hit opens none
    hit(a, raid, who[last]);
    if (hp) a.hp = hp;
    let t = 0;
    for (; a.bleed && t < 60; t += DT) a.tick(raid, DT);
    return [a.dead, raid.stats.kills.stray, deaths.join(), Math.round(t)];
  };
  assert.deepEqual(fight('runner', 'guard', 5).slice(0, 3), [true, 1, 'player'], 'his wound, another one\'s scratch');
  assert.deepEqual(fight('guard', 'runner', 5).slice(0, 3), [true, 1, 'player'], 'another one\'s wound, his hit');
  assert.deepEqual(fight('guard', 'guard', 5).slice(0, 3), [true, 0, 'ai'], 'none of it his');
  // who lives on binds the wounds: 30 s after a fight with the runner, 10 s after one with others
  assert.deepEqual([['runner', 'guard'], ['guard', 'runner'], ['guard', 'guard']].map(([a, b]) => fight(a, b)[3]), [30, 30, 10]);
});

test('[19] reload with a full magazine / without spare ammo gives a throttled toast', () => {
  const raid = mkRaid({ primary: 'sg_mule', ammo: 'a12_buck' });
  const msgs = toasts();
  const p = raid.player, inp = mkInput();
  inp.press('reload'); updatePlayer(raid, p, DT, inp);
  inp.press('reload'); updatePlayer(raid, p, DT, inp);
  assert.deepEqual(msgs, ['弾倉は満タン']);
  assert.equal(p.reload, null);
  raid.t += 3;
  inp.press('reload'); updatePlayer(raid, p, DT, inp);
  assert.equal(msgs.length, 2, 'repeats after the throttle gap');
  // empty the magazine with no spare shells anywhere
  p.activeWeapon().ld.n = 2;
  p.ammoCount = () => 0;
  inp.press('reload'); updatePlayer(raid, p, DT, inp);
  assert.equal(msgs[2], '予備弾がない');
  assert.equal(p.reload, null);
});

test('a reload in the raid keeps free-issue rounds apart from the player\'s own', () => {
  const raid = mkRaid({ primary: 'smg_wasp', ammo: 'a9_ap' }), p = raid.player, w = p.activeWeapon(), lo = raid.profile.loadout;
  lo.backpack = lo.rig = null; lo.pouch.items = []; lo.pockets.items = [];
  const put = (id, n, issued) => assert.ok(autoPlace(lo.pockets, newItem(id, { n, issued })));
  const loose = () => lo.pockets.items.map((e) => [e.it.id, e.it.n, !!e.it.issued]).sort();
  p.syncFromInv();
  // half a magazine of AP left, only FMJ in the pockets: the AP comes out, free-issue rounds go in first
  w.ld.n = 12; put('a9_fmj', 20, true); put('a9_fmj', 25);
  p.finishReload(raid);
  assert.deepEqual([w.ld, issuedRounds(w), sellPrice(w)], [{ a: 'a9_fmj', n: 30, i: 20 }, 20, sellPrice(newItem('smg_wasp', { ld: { a: 'a9_fmj', n: 10 } }))]);
  assert.deepEqual(loose(), [['a9_ap', 12, false], ['a9_fmj', 15, false]]);
  // the shots use up the player's own rounds first; unloading gives back what is what
  w.ld.n = 22; lo.pockets.items = []; put('a9_ap', 30);
  p.finishReload(raid);
  assert.deepEqual([w.ld, loose()], [{ a: 'a9_ap', n: 30 }, [['a9_fmj', 2, false], ['a9_fmj', 20, true]]]);
});

test('[17] tap-shot with no visible enemy: toast once per 5 s, nothing fired', () => {
  const raid = mkRaid({ primary: 'sg_mule', ammo: 'a12_buck' });
  const msgs = toasts();
  const p = raid.player, inp = mkInput();
  const n = p.activeWeapon().ld.n;
  for (let i = 0; i < 3; i++) { inp.press('tapshot'); updatePlayer(raid, p, DT, inp); raid.t += 1; }
  assert.deepEqual(msgs, ['見えている敵がいない']);
  assert.equal(p.activeWeapon().ld.n, n, 'no shot');
  raid.t += 5;
  inp.press('tapshot'); updatePlayer(raid, p, DT, inp);
  assert.equal(msgs.length, 2);
  // with a visible enemy the tap-shot still snaps and fires (unchanged)
  const a = target(raid, 6 * T);
  a.seenByPlayer = true;
  p.fireCd = 0;
  inp.press('tapshot'); updatePlayer(raid, p, DT, inp);
  assert.equal(p.activeWeapon().ld.n, n - 1, 'fired at the visible enemy');
  assert.equal(msgs.length, 2);
});

test('touch aim assist: bends toward a visible hostile inside ±10°, only for touch', () => {
  const raid = mkRaid({ primary: 'sg_mule', ammo: 'a12_buck' });
  const p = raid.player;
  const a = target(raid, 8 * T);
  a.seenByPlayer = true;
  // 4° off: 60% pull
  let got = touchAssist(raid, p, 4 * DEG);
  assert.ok(Math.abs(got - 4 * DEG * 0.4) < 1e-9, 'pulled 60%: ' + got / DEG);
  // 9° off: tapered, still toward the target
  got = touchAssist(raid, p, -9 * DEG);
  assert.ok(got > -9 * DEG && got < 0, 'tapered pull: ' + got / DEG);
  // outside the cone: unchanged
  assert.equal(touchAssist(raid, p, 15 * DEG), 15 * DEG);
  // not visible: unchanged
  a.seenByPlayer = false;
  assert.equal(touchAssist(raid, p, 4 * DEG), 4 * DEG);
  a.seenByPlayer = true;
  // through updatePlayer: touch stick gets the assist, a mouse does not
  const inp = mkInput(true);
  inp.state.aimActive = true; inp.state.aimMag = 1;
  inp.state.aim.x = Math.cos(4 * DEG); inp.state.aim.y = Math.sin(4 * DEG);
  updatePlayer(raid, p, DT, inp);
  assert.ok(Math.abs(p.aim - 1.6 * DEG) < 1e-6, 'touch aim assisted: ' + p.aim / DEG);
  const m = mkInput(false);
  m.state.mouse.active = true;
  raid.screenToWorld = () => [p.x + Math.cos(4 * DEG) * 100, p.y + Math.sin(4 * DEG) * 100];
  updatePlayer(raid, p, DT, m);
  assert.ok(Math.abs(p.aim - 4 * DEG) < 1e-6, 'mouse aim untouched: ' + p.aim / DEG);
});
