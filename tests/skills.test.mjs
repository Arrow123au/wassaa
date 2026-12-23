// 腕前, what the levels do (js/game/skills.js): the table and the curve, the save, every number of the table in its formula, the
// special effects of Lv 30 (there at 30, not at 29), and the money. How they grow is in tests/deeds.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BROKER, TRADERS } from '../js/data/traders.js';
import { CONTAINERS } from '../js/data/loot.js';
import { GUN_SKILL, GROUPS, MARKS, MAX, NO_SKILLS, SKILLS, SKILL_IDS, STRENGTH, gainOf, levelOf, markOf, mendSkills, pointsAt, sayValue, seedSkills, settle, skillOf, skillSet, skilledUse, standing, topOf, valueAt, withSkills } from '../js/game/skills.js';
import { ITEMS } from '../js/data/items.js';
import { NOISE, PLAYER, SIGNAL, TILE } from '../js/config.js';
import { Raid } from '../js/raid/raid.js';
import { RECIPES, craft, craftCheck, craftFee } from '../js/game/hideout.js';
import { SIGNAL_TASKS } from '../js/data/tasks.js';
import { WCLASS } from '../js/data/gunsys.js';
import { WOUND, applyUse, condition } from '../js/raid/body.js';
import { arm, shotTrait, steadyFeet } from '../js/raid/traits.js';
import { autoPlace, removeItem } from '../js/game/inventory.js';
import { beginRaid, buyPrice, giveItems, migrate, newProfile, offersFor, sellPrice, shopOffers } from '../js/game/profile.js';
import { clearAll, on } from '../js/core/events.js';
import { jamChance } from '../js/game/gun.js';
import { loadEffect } from '../js/raid/actor.js';
import { lockWay, startUnlock, updateUnlock, wearOut } from '../js/raid/lock.js';
import { mendWith, repairOffer, toolFits, useAtHome } from '../js/game/care.js';
import { newItem } from '../js/game/itemutil.js';
import { priceAt, traderStock } from '../js/game/shop.js';
import { startThrow, throwRange, updateThrown } from '../js/raid/throw.js';
import { updateBullets } from '../js/raid/combat.js';
import { updateSignal } from '../js/raid/signal.js';

const T = TILE, DT = 1 / 60, at = (n) => n * T + T / 2, W = 44, H = 21;
const hall = () => ({ id: 'hall', name: 'hall', rows: Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : x === 8 && y === 4 ? 'K' : '.')).join('')),
  zones: [{ id: 'hall', name: 'hall', rect: [1, 1, W - 2, H - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[4, 10]], aiSpawns: [] });
/** A profile with these levels: 30 for all, or { heal: 29 }. */
function runner(lv = {}) {
  const p = newProfile(), all = typeof lv === 'number' ? Object.fromEntries(SKILL_IDS.map((id) => [id, lv])) : lv;
  for (const id in all) if (all[id]) p.skills[id] = pointsAt(all[id]);
  return p;
}
/** A raid in an empty hall, with a gun of this definition in hand. */
function mk(lv = {}, base = 'ar_kestrel', o = {}) {
  clearAll();
  ITEMS.t_gun = { ...ITEMS[base], id: 't_gun', tr: undefined, ...o };
  const p = runner(lv), d = ITEMS.t_gun;
  beginRaid(p);
  const w = newItem('t_gun', { ld: { a: { '9mm': 'a9_fmj', 556: 'a556_fmj', 762: 'a762_fmj', '12g': 'a12_buck' }[d.caliber], n: d.mag } });
  p.loadout.primary = d.slot === 'primary' ? w : null; p.loadout.secondary = d.slot === 'primary' ? null : w;
  const raid = new Raid({ mapDef: hall(), inv: p.loadout, seed: 11, profile: p, fog: 'light', timeLimit: 1e5, supply: false }), a = raid.player;
  a.wi = d.slot === 'primary' ? 0 : 1; a.syncFromInv();
  a.x = at(4); a.y = at(10); a.aim = a.face = 0;
  raid.quiet = 0; raid.actors = [a]; raid.noises.length = 0;
  return { raid, a, w, d, p };
}
function foe(raid, x, y = raid.player.y) {
  const a = raid.spawnAI('stray', x, y, { role: 'sentry' });
  a.x = x; a.y = y; a.inv.armor = a.inv.helmet = null; a.syncFromInv();
  a.hp = a.maxHp = 1e6; a.brain = null;
  return a;
}
const near = (a, b, msg, e = 1e-9) => assert.ok(Math.abs(a - b) < e, msg + ': ' + a + ' / ' + b);
const each = (lv) => (id) => ({ [id]: lv });
/** What f gives with a skill at 0, 29 and 30. */
const at3 = (id, f) => [0, 29, 30].map((l) => f(each(l)(id)));
const per = (id, key) => SKILLS[id].fx.find((f) => f[0] === key)[2] / 100;

// ------------------------------------------------------------------ the table and the curve
test('eighteen skills in four groups, each with one to three effects, a special one and a way to learn it', () => {
  assert.equal(SKILL_IDS.length, 18);
  assert.equal(new Set(SKILL_IDS.map((id) => SKILLS[id].n)).size, 18);
  for (const id of SKILL_IDS) {
    const s = SKILLS[id];
    assert.ok(GROUPS.some(([g]) => g === s.g), id);
    assert.ok(s.n && s.by && s.top && s.fx.length >= 1 && s.fx.length <= 3, id);
    assert.equal(new Set(s.fx.map((f) => f[0])).size, s.fx.length, id);
    assert.equal(new Set(s.fx.map((f) => f[1])).size, s.fx.length, id);
    for (const f of s.fx) assert.ok(f[2] !== 0 && (f[3] === undefined || f[3] === 0 || f[3] === 15), id + ' ' + f[0]);
  }
  for (const c in WCLASS) assert.ok(SKILLS[GUN_SKILL[c]], 'a skill for every class of gun: ' + c);
  for (let i = 1; i < MARKS.length; i++) assert.ok(MARKS[i][0] > MARKS[i - 1][0]);
  assert.deepEqual([markOf(0), markOf(9), markOf(10), markOf(30)], ['手探り', '見習い', '一人前', '極み']);
});

test('the curve: a level and its points agree, half a point more or less included', () => {
  for (let l = 0; l <= MAX; l++) {
    assert.equal(levelOf(pointsAt(l)), l);
    if (l) assert.equal(levelOf(pointsAt(l) - 0.1), l - 1);
    if (l < MAX) { const s = standing(pointsAt(l) + 4); assert.equal(s.lv, l); near(s.next, 4 + 2 * l, 'to the next', 1e-6); assert.ok(s.part > 0 && s.part < 1); }
  }
  assert.equal(levelOf(1e9), MAX); assert.deepEqual(standing(pointsAt(MAX)), { lv: MAX, next: 0, part: 1 });
  for (const bad of [undefined, null, NaN, -5]) assert.equal(levelOf(bad), 0);
});

test('a raid never teaches less for more, and never more than fifteen points; the settlement halves, never lowers and stops at the top', () => {
  for (let r = 0, last = -1; r <= 200; r += 0.5) { const g = gainOf(r); assert.ok(g >= last && g <= 15); last = g; }
  assert.deepEqual([8, 16, 24].map(gainOf), [8, 12, 14]);
  const p = runner({ heal: 10 }), from = p.skills.heal;
  assert.deepEqual(settle(p, { heal: 8 }), [{ id: 'heal', from, to: from + 8, lv0: 10, lv1: 10 }]);
  settle(p, { heal: 8 }, false); assert.equal(p.skills.heal, from + 12);
  assert.deepEqual(settle(p, { heal: 0, nonsense: 5 }), []); assert.deepEqual(settle(p, null), []);
  p.skills.heal = pointsAt(MAX) - 1; settle(p, { heal: 100 }); assert.equal(p.skills.heal, pointsAt(MAX));
  assert.deepEqual(settle(p, { heal: 100 }), []);
});

test('what the page says is what the formulas get: every number, at every level', () => {
  for (const l of [0, 1, 15, 16, 20, 30]) {
    const s = skillSet(runner(l));
    for (const id of SKILL_IDS) {
      assert.equal(s[id].lv, l); assert.equal(s[id].top, l === MAX);
      for (const f of SKILLS[id].fx) {
        const k = SKILLS[id].g === 'port' ? 1 : STRENGTH;
        near(s[id][f[0]], valueAt(f, l) / (f[4] ? 1 : 100) * k, id + ' ' + f[0]);
        near(skillOf(runner(l), id, f[0]), s[id][f[0]], id + ' ' + f[0]);
        if (f[3] && l <= 15) assert.equal(Math.abs(s[id][f[0]]), 0, id + ' ' + f[0] + ' begins above Lv 15');
      }
    }
  }
  assert.equal(sayValue(SKILLS.carry.fx[0], 30), '+3 kg'); assert.equal(sayValue(SKILLS.rifle.fx[0], 12), '−3.6%');
  assert.throws(() => { 'use strict'; NO_SKILLS.heal.med = 1; }); assert.throws(() => { 'use strict'; NO_SKILLS.x = 1; });
  assert.deepEqual(withSkills({ sell: 3 }, NO_SKILLS), { sell: 3 });
  assert.equal(topOf(runner({ deal: 29 }), 'deal'), false); assert.equal(topOf(runner({ deal: 30 }), 'deal'), true); assert.equal(topOf(null, 'deal'), false);
});

// ------------------------------------------------------------------ the save
test('a new profile has learned nothing; an old one starts with half of what it did, at most Lv 15, and only once', () => {
  assert.deepEqual(newProfile().skills, {}); assert.deepEqual(newProfile().skillRound, [0, 0, 0]);
  const old = (n) => { const p = newProfile(); delete p.skills; delete p.skillRound; p.stats.raids = n; p.stats.time = n * 420; p.stats.guns = { rifle: n * 2, pistol: n }; p.stats.unlocked = n; p.stats.totalEarned = n * 15000; p.hideout.bench = 2; return p; };
  assert.deepEqual(migrate(old(0)).skills, {}, 'nobody who has never been outside');
  const mean = (p) => SKILL_IDS.reduce((s, id) => s + levelOf(p.skills[id]), 0) / 18;
  let last = 0;
  for (const n of [5, 60, 400]) {
    const p = migrate(old(n));
    for (const id in p.skills) assert.ok(SKILLS[id] && levelOf(p.skills[id]) <= 15 && p.skills[id] >= 1, id);
    assert.ok(mean(p) > last, n + ' raids: ' + mean(p)); last = mean(p);
    const once = JSON.stringify([p.skills, p.skillRound]);
    p.stats.raids += 50;
    assert.equal(JSON.stringify((({ skills, skillRound }) => [skills, skillRound])(migrate(JSON.parse(JSON.stringify(p))))), once, 'the second time changes nothing');
  }
  const none = migrate({ ...old(60), skills: {} }); assert.deepEqual(none.skills, {}, 'somebody who has the field has been through it');
});

test('a broken field does no harm, and skills of a newer version stay', () => {
  assert.deepEqual(mendSkills({ rifle: 174.54, heal: NaN, load: 'x', run: -3, ear: null, quiet: [4], future: 12, wear: 1e9, food: Infinity }), { rifle: 174.5, future: 12, wear: 9999 });
  for (const bad of [null, undefined, 5, 'text', [1, 2], NaN]) assert.deepEqual(mendSkills(bad), {});
  for (const bad of [null, 'text', [1, 2, 3], 7]) {
    const p = newProfile(); p.stats.raids = 60; p.skills = bad; p.skillRound = bad;
    const q = migrate(p);
    assert.ok(q.skills && typeof q.skills === 'object' && !Array.isArray(q.skills)); assert.equal(q.skillRound.length, 3); assert.ok(q.skillRound.every((n) => Number.isFinite(n) && n >= 0));
    skillSet(q);
  }
  const p = newProfile(); p.skillRound = [3, NaN, -4]; assert.ok(migrate(p).skillRound.slice(1).every((n) => n === 0)); p.skillRound = [3, 4.5, 2]; assert.deepEqual(migrate(p).skillRound, [3, 4.5, 2]);
  const full = runner(30); full.skillRound = [123, 40.5, 40.5];
  assert.ok(JSON.stringify({ skills: full.skills, skillRound: full.skillRound }).length < 400);
  assert.deepEqual(seedSkills({}), {});
});

// ------------------------------------------------------------------ Lv 0 is the game without skills
test('nobody but the player has skills, and with none the numbers are those of the game before them', () => {
  const { raid, a } = mk(0), s = foe(raid, at(20));
  assert.equal(s.sk, NO_SKILLS); assert.deepEqual(s.perks, {});
  assert.deepEqual(a.perks, {}); assert.equal(raid.perks, undefined, 'they hang on the runner, not on the raid');
  for (const id of SKILL_IDS) for (const k in NO_SKILLS[id]) assert.ok(!NO_SKILLS[id][k], id + ' ' + k);
  const bare = new Raid({ mapDef: hall(), inv: newProfile().loadout, seed: 3, supply: false });
  assert.ok(!bare.player.sk.heal.top && bare.player.sk.heal.lv === 0, 'without a profile, too');
  for (const kg of [0, 12.3, 24, 33.7, 41, 60]) for (const more of [0, 2.5]) {
    const x = loadEffect(kg, more), P = PLAYER.weight;
    assert.equal(x.drain, 1 + P.drain * Math.min(1.5, kg / P.hard)); assert.equal(x.rattle, Math.max(0, x.drain - 1.6)); assert.equal(x.hard, P.hard + more);
  }
  assert.equal(skilledUse(ITEMS.medkit.use, a.sk), ITEMS.medkit.use);
});

test('levels are fixed for the raid: what the profile learns meanwhile counts from the next one on', () => {
  const { raid, a, p } = mk({ heal: 10 });
  p.skills.heal = pointsAt(30);
  assert.equal(a.sk.heal.lv, 10); assert.equal(raid.player.fit.med, 1.06);
  assert.equal(mk({ heal: 30 }).a.fit.med, 1.18);
});

// ------------------------------------------------------------------ the numbers of the table in their formulas
test('channel of the body: carry, breath, hunger, thirst, search, steps, hearing, throw, bleeding, treatment and forcing add up with collections', () => {
  const { raid, a } = mk(30), f = a.fit;
  near(f.carry, 3, 'carry'); near(f.stam, 1.18, 'stam'); near(f.search, 21, 'search'); near(f.quiet, 15, 'quiet'); near(f.hear, 24, 'hear'); near(f.toss, 15, 'toss'); near(f.clot, 15, 'clot'); near(f.med, 1.18, 'med');
  near(a.perks.pry, 24, 'pry'); near(a.perks.thirst, 24, 'thirst'); near(a.perks.hunger, 24, 'hunger');
  assert.deepEqual(withSkills({ pry: 8, stam: 5 }, a.sk).pry, 32); assert.deepEqual(withSkills({ pry: 8, stam: 5 }, a.sk).stam, 23);
  assert.equal(raid.player.feels('hear'), f.hear + a.sense.hear);
  const dry = (lv) => { const { raid: r, a: b } = mk(lv); for (let i = 0; i < 600; i++) b.tick(r, 0.1); return 100 - b.body.water; };
  near(dry({ food: 30 }) / dry({}), 0.76, 'water in a minute', 0.001);
  const eq = throwRange(a, ITEMS.th_frag_egg) / throwRange(mk({}).a, ITEMS.th_frag_egg); near(eq, 1.15, 'reach of a throw');
});

test('the guns: recoil, drawing and the spread on the move, each class by its own skill', () => {
  const guns = { pistol: 'pistol_hound', smg: 'smg_wasp', shot: 'sg_mule', rifle: 'ar_kestrel', far: 'dmr_heron' };
  for (const id in guns) {
    let kick = 0;
    const one = (lv, moving = false) => {
      const { raid, a, w, d } = mk(lv, guns[id]);
      on('shot', (e) => { kick = e.kick; });
      a.fireCd = 0; a.drawnT = -99; a.stillT = 0; a.bloom = 0;
      assert.equal(GUN_SKILL[d.wclass], id);
      assert.ok(a.tryFire(raid)); const bloom = a.bloom;
      const move = shotTrait(raid, a, w, d).move;
      a.weapons[1 - a.wi] = w; a.startSwap(raid);
      return [bloom, kick, a.swap.total, move, moving];
    };
    const a = one({}), b = one({ [id]: 29 }), other = one({ [id === 'rifle' ? 'smg' : 'rifle']: 29 });
    near(b[0] / a[0], 1 - 0.003 * 29, id + ' bloom'); near(b[1] / a[1], 1 - 0.003 * 29, id + ' kick');
    near(a[2] / b[2], 1 + 0.005 * 29, id + ' draw'); near(b[3], 1 - 0.006 * 14, id + ' move'); assert.equal(a[3], 1);
    assert.deepEqual(other, a, id + ': another skill changes nothing');
  }
});

test('弾込め: a quicker reload, a stoppage cleared sooner and more rarely', () => {
  const total = (lv, o) => { const { raid, a, w } = mk(lv, 'ar_kestrel', o); giveItems(a.inv.pockets, 'a556_fmj', 60); w.ld.n = 3; a.startReload(raid); return a.reload.total; };
  for (const o of [{}, { tr: 'topup' }, { tr: 'shell' }]) near(total({}, o) / total({ load: 30 }, o), 1.12, 'reload ' + (o.tr || ''));
  const clear = (lv) => { const { raid, a, w } = mk(lv); a.jams.add(w); a.startReload(raid); return a.reload.total; };
  near(clear({ load: 30 }) / clear({}), 0.7, 'unjam');
  const jams = (lv) => { const { raid, a, w, d } = mk(lv); w.d = 5; const p = jamChance(w, ITEMS.a556_fmj); let n = 0; const roll = p * 0.75; raid.rng = Object.assign(() => roll, raid.rng); a.fireCd = 0; a.tryFire(raid); n += a.jams.size; assert.ok(d.mag > 1 && p > 0); return n; };
  assert.equal(jams({}), 1); assert.equal(jams({ load: 30 }), 0, 'three quarters of the chance is above seven tenths of it');
});

test('荷運び and 走り: the limits, the breath a load costs, the breath and the speed of a sprint', () => {
  const sprint = (lv, kg) => { const { raid, a } = mk(lv); a.totalWeight = () => kg; a.refreshLoad(); a.stamina = 100; a.fit = { ...a.fit }; for (let i = 0; i < 60; i++) a.moveInput(raid, 1, 0, DT, 'sprint'); return { used: 100 - a.stamina, v: a.speed, mul: a.drainMul, rattle: a.rattle }; };
  const zero = sprint({}, 20), kg = 20;
  near(sprint({ run: 30 }, kg).used / zero.used, 0.88, 'breath of a sprint', 1e-6);
  near(sprint({ run: 30 }, kg).v / zero.v, 1.03, 'speed of a sprint', 1e-6); near(sprint({ run: 15 }, kg).v / zero.v, 1, 'not yet', 1e-9);
  const c = sprint({ carry: 30 }, 38), z = sprint({}, 38);
  near((c.mul - 1) / (z.mul - 1), 0.85, 'breath the load costs'); assert.equal(c.rattle, z.rattle, 'it rattles as before');
  const lim = loadEffect(0, 3, skillSet(runner({ carry: 29 })).carry); assert.equal(lim.soft, PLAYER.weight.soft + 3);
  const walk = (lv) => { const { raid, a } = mk(lv); for (let i = 0; i < 60; i++) a.moveInput(raid, 1, 0, DT, 'sneak'); return a.speed; };
  near(walk({ quiet: 30 }) / walk({}), 1.21, 'speed of sneaking', 1e-6);
});

test('防具慣れ: less wear, less of a blow, less slowness from armour but not from the bag', () => {
  const hit = (lv, h) => { const { raid, a } = mk(lv); a.inv.armor = newItem('vest_heavy'); a.syncFromInv(); a.guarded = true; raid.rng = Object.assign(() => 0.99, raid.rng); const d0 = a.armor.d, r = a.takeHit(raid, { dmg: 40, pen: 5, armorDmg: 0.6, part: 'chest', ang: 0, x: a.x, y: a.y, ...h }); return [d0 - a.armor.d, r.dmg, r.blocked, a.loadMul]; };
  const z = hit({}), t = hit({ wear: 30 });
  assert.ok(z[2] && t[2]);
  near(t[0] / z[0], 0.76, 'wear'); near(t[1] / z[1], 0.85, 'blow'); near(t[1] / 40, WOUND.blunt * 0.85, 'blow');
  const m = ITEMS.vest_heavy.speedMul, slow = (lv, b) => { const { a } = mk(lv); a.inv.backpack = b ? newItem(b) : null; a.inv.armor = newItem('vest_heavy'); a.syncFromInv(); return a.loadMul; };
  near(slow({}, null), m, 'armour as it is'); near(1 - slow({ wear: 30 }, null), (1 - m) * 0.7, 'seven tenths of it');
  const bag = Object.values(ITEMS).find((d) => d.type === 'backpack' && d.speedMul < 1); near(slow({ wear: 30 }, bag.id) / slow({ wear: 30 }, null), bag.speedMul, 'the bag as before');
});

test('手当て and 腹ごしらえ: more from the same medicine and the same meal, in the fog, at home and on the card', async () => {
  const use = { heal: 35, time: 3 }, meal = { w: 20, e: -5, time: 2 };
  const got = (lv) => { const { a } = mk(lv); a.hp = 100; const h0 = a.hp; a.body.water = 30; a.body.energy = 50; applyUse(a, use); applyUse(a, meal); return [a.hp - h0, a.body.water - 30, a.body.energy - 50]; };
  const z = got({}), t = got({ heal: 30, food: 30 });
  near(z[0], 35, 'as written'); near(t[0], 35 * 1.12, 'HP'); near(t[1], 26, 'water'); near(t[2], -5, 'what a meal takes stays');
  const time = (lv) => { const { raid, a } = mk(lv), it = newItem('medkit'); autoPlace(a.inv.pockets, it); a.startHeal(raid, it); return a.heal.total; };
  near(time({}) / time({ heal: 30 }), 1.18, 'time of a treatment');
  const { factRows } = await import('../js/ui/itemfacts.js'), { doesFor } = await import('../js/ui/bodyui.js');
  const row = (sk) => factRows('medkit', { sk }).find((r) => r.k === '回復').v;
  assert.equal(row(undefined), '+35 HP'); assert.equal(row(skillSet(runner({ heal: 30 }))), '+39 HP');
  const { a } = mk({ heal: 30 }); a.hp = 100; assert.ok(doesFor(a, ITEMS.medkit).includes('HP +39'));
  const home = (lv) => { const p = runner(lv); p.body = { hp: Object.fromEntries(['head', 'chest', 'belly', 'armL', 'armR', 'legL', 'legR'].map((k) => [k, k === 'chest' ? 0.2 : 1])), frac: [], w: 100, e: 100, fr: 0, at: Date.now() }; const it = newItem('medkit'); autoPlace(p.stash, it); assert.ok(useAtHome(p, it, p.stash).ok); return p.body.hp.chest - 0.2; };
  near(home({ heal: 30 }) / home({}), 1.12, 'at home', 0.02);
});

test('探し物: faster and quieter, and from Lv 16 on one more thing now and then', () => {
  const search = (lv, sneak = false) => {
    const { raid, a } = mk(lv), c = raid.containers[0];
    c.grid.items.length = 0; c.orig.clear(); c.seen.clear(); c.searched = false; c.revealed = 0;
    for (const id of ['bandage', 'medkit']) { const it = newItem(id); autoPlace(c.grid, it); c.orig.add(it.u); }
    a.x = c.x + T; a.y = c.y; a.sneaking = sneak;
    let s = 0, more = 0; const toasts = []; on('toast', (e) => toasts.push(e.msg)); on('search', (e) => { if (e.done) more++; });
    raid.openContainer(c); raid.noises.length = 0;
    while (!c.searched && s < 60) { raid.updateLooting(DT); s += DT; }
    return { s, n: c.grid.items.length, vis: raid.revealedCount(c), noise: raid.noises.map((q) => q.r), toasts, more, raid, c };
  };
  const z = search({}), t = search({ search: 30 });
  near(z.s / t.s, 1.21, 'time', 0.03); near(z.noise[0], NOISE.search, 'noise'); near(t.noise[0] / z.noise[0], 0.7, 'noise');
  assert.equal(search({ search: 15 }).raid.luck(), mk({}).raid.luck(), 'before Lv 16 nobody asks for luck');
  let found = 0;
  for (let i = 0; i < 40 && !found; i++) {
    const { raid, c } = search({ search: 30 }); raid.luck.chance = () => true; c.again = false; const n = c.grid.items.length, toasts = []; on('toast', (e) => toasts.push(e.msg));
    raid.findMore(c); if (c.grid.items.length > n) { found++; assert.equal(raid.revealedCount(c), n + 1); assert.ok(toasts.some((m) => m.startsWith('隠れた品を見つけた：'))); const m = c.grid.items.length; raid.findMore(c); assert.equal(c.grid.items.length, m, 'only once'); }
  }
  assert.ok(found, 'something was hidden there'); assert.equal(t.more, 1, 'the box is done once');
  assert.ok(CONTAINERS[t.c.kind]);
});

test('錠前: less time and less noise, and tools that last', () => {
  const box = (lv) => { const { raid, a } = mk(lv), c = raid.containers[0]; c.lock = { id: 'x', open: false, share: 0 }; a.x = c.x + T; a.y = c.y; return { raid, a, c, w: lockWay(raid, c) }; };
  const z = box({}).w, t = box({ lock: 29 }).w;
  assert.equal(z.way, 'force'); near(t.need / z.need, 1 - 0.008 * 29, 'time'); near(z.noise, NOISE.force, 'noise'); near(t.noise / z.noise, 1 - 0.008 * 29, 'noise');
  const wear = (lv, luck) => { const { raid, a } = mk(lv), it = newItem('tool_lock_picks'); it.q = 2; autoPlace(a.inv.pockets, it); raid.luck = Object.assign(() => luck, { chance: (p) => luck < p }); wearOut(raid, it); return it.q; };
  assert.equal(wear({ lock: 30 }, 0.29), 2); assert.equal(wear({ lock: 30 }, 0.31), 1); assert.equal(wear({ lock: 15 }, 0), 1);
  const key = box({ lock: 30 }); startUnlock(key.raid, key.c); key.raid.noises.length = 0; for (let i = 0; i < 60; i++) updateUnlock(key.raid, DT);
  assert.ok(key.raid.noises.length && key.raid.noises.every((n) => n.r < NOISE.force * 0.4));
});

test('忍び, 聞き耳 and 投げ物: the sound of the hands, the time at the radio, the wind-up', () => {
  const loud = (lv, sneak) => { const { raid, a, w } = mk(lv), out = []; giveItems(a.inv.pockets, 'a556_fmj', 60); w.ld.n = 1; a.sneaking = sneak; const it = newItem('bandage'); autoPlace(a.inv.pockets, it); a.startReload(raid); a.reload = null; a.startHeal(raid, it); for (const n of raid.noises) out.push(n.r); return out; };
  assert.deepEqual(loud({}), [NOISE.reload, NOISE.heal]);
  const q = loud({ quiet: 30 }, false); near(q[0] / NOISE.reload, 0.7, 'reload'); near(q[1] / NOISE.heal, 0.7, 'treatment');
  const radio = (lv) => {
    const p = runner(lv); clearAll(); beginRaid(p); const r = new Raid({ mapDef: 'port', inv: p.loadout, seed: 1, profile: p }), s = r.signal;
    s.phase = 'receiving'; r.player.x = s.radio.x; r.player.y = s.radio.y; let t = 0; while (s.phase === 'receiving' && t < 60) { updateSignal(r, DT); t += DT; } return [s.need, t];
  };
  near(radio({})[0], SIGNAL.duration, 'as before'); near(radio({ ear: 30 })[0], SIGNAL.duration * 0.7, 'the radio'); near(radio({ ear: 30 })[1], SIGNAL.duration * 0.7, 'the radio', 0.05);
  const wind = (lv) => { const { raid, a } = mk(lv), it = newItem('th_frag_egg'); autoPlace(a.inv.pockets, it); startThrow(raid, a, it, a.x + 100, a.y); return a.toss.total; };
  near(wind({}) / wind({ throw: 30 }), 1.3, 'wind-up');
});

// ------------------------------------------------------------------ the special effects: there at 30, not at 29
test('Lv 30 of the guns', () => {
  const shot = (lv, gun, set) => { const { raid, a, w, d } = mk(lv, gun); raid.t = 50; a.drawnT = -99; a.stillT = 0; set(a, raid); const o = { ...shotTrait(raid, a, w, d) }; return { o, a, raid, w, d }; };
  // 拳銃: the first shot after drawing, once
  const drawn = (lv) => shot(lv, 'pistol_hound', (a, r) => { a.drawnT = r.t - 0.5; });
  assert.deepEqual(at3('pistol', (l) => drawn(l).o.spread), [1, 1, 0.4]);
  const x = drawn({ pistol: 30 }); assert.equal(shotTrait(x.raid, x.a, x.w, x.d).spread, 1, 'the second shot is one like any other');
  assert.equal(shot({ pistol: 30 }, 'pistol_hound', (a, r) => { a.drawnT = r.t - 1.5; }).o.spread, 1, 'too late');
  // 短機関銃: on the move
  near(shot({ smg: 30 }, 'smg_wasp', () => {}).o.move, 0.91 * 0.5, 'smg'); near(shot({ smg: 29 }, 'smg_wasp', () => {}).o.move, 1 - 0.006 * 14, 'smg');
  near(steadyFeet(mk({ smg: 30 }, 'smg_wasp').a, ITEMS.smg_wasp), 0.455, 'the crosshair says the same');
  // 散弾銃: whoever is hit staggers
  const stun = (lv) => { const { raid, a } = mk(lv, 'sg_mule'), e = foe(raid, at(7)); a.fireCd = 0; a.tryFire(raid); for (let i = 0; i < 30; i++) updateBullets(raid, DT); return e.stun > 0; };
  assert.deepEqual(at3('shot', stun), [false, false, true]);
  assert.deepEqual([false, true].map((s) => { const b = {}; arm(b, '', {}, s); return b.stop; }), [false, true]);
  // 小銃: a kill ends the recoil
  const calm = (lv) => { const { raid, a } = mk(lv), e = foe(raid, at(20)); a.bloom = 4; e.lastHit = { cls: 'lmg' }; raid.kill(e, a); return a.bloom; };
  assert.deepEqual(at3('rifle', calm), [4, 4, 0]);
  // 狙撃: a second on the spot
  const poise = (lv, s) => shot(lv, 'dmr_heron', (a) => { a.stillT = s; }).o.spread;
  assert.deepEqual(at3('far', (l) => poise(l, 1.1)), [1, 1, 0.5]); assert.equal(poise({ far: 30 }, 0.8), 1);
});

test('Lv 30 of 弾込め, 荷運び, 走り, 防具慣れ and 腹ごしらえ', () => {
  const resumed = (lv, wait = 1) => {
    const { raid, a, w } = mk(lv); giveItems(a.inv.pockets, 'a556_fmj', 60); w.ld.n = 1; a.startReload(raid);
    while (a.reload.t < a.reload.total * 0.6) { raid.t += DT; a.tick(raid, DT); }
    a.reload = null; for (let i = 0; i < wait * 60; i++) { raid.t += DT; a.tick(raid, DT); } a.startReload(raid);
    return a.reload.t / a.reload.total;
  };
  const r = at3('load', resumed); assert.deepEqual(r.slice(0, 2), [0, 0]); near(r[2], 0.6, 'goes on', 0.02); assert.equal(resumed({ load: 30 }, 11), 0, 'forgotten');
  const heavy = (over) => (lv) => { const { a } = mk(lv); a.totalWeight = () => PLAYER.weight.hard + ((a.fit && a.fit.carry) || 0) + over; a.refreshLoad(); return a.heavy; };
  assert.deepEqual(at3('carry', heavy(4.9)), [true, true, false]); assert.deepEqual(at3('carry', heavy(5.1)), [true, true, true]);
  const s = skillSet(runner({ carry: 30 })).carry; assert.equal(loadEffect(0, 3, s).hard, PLAYER.weight.hard + 8, 'the display names the same limit');
  const width = (lv) => { const { raid, a, w } = mk(lv); a.stamina = 5; a.stillT = 0; raid.rng = Object.assign(() => 1, raid.rng); a.fireCd = 0; a.tryFire(raid); const b = raid.bullets[0]; assert.ok(w); return Math.atan2(b.vy, b.vx); };
  const [w0, w29, w30] = at3('run', width); near(w29, w0, 'breathless'); near(w0 / w30, 1.2, 'steady', 0.001);
  const first = (lv, h = {}) => { const { raid, a } = mk(lv), e = foe(raid, at(20)); a.inv.armor = newItem('vest_soft'); a.syncFromInv(); let n = 0; raid.rng = Object.assign(() => { n++; return 0; }, raid.rng); const hit = () => a.pierce(raid.rng, a.armor, { dmg: 5, pen: 90, from: e, cls: 'rifle', ...h }); const out = [hit(), hit()]; assert.equal(n, 2, 'the dice roll all the same'); return out; };
  assert.deepEqual(first({ wear: 29 }), [true, true]); assert.deepEqual(first({ wear: 30 }), [false, true]);
  assert.deepEqual(first({ wear: 30 }, { cls: 'throw' }), [true, true], 'splinters are no rounds'); assert.deepEqual(first({ wear: 30 }, { from: null }), [true, true]);
  const dry = (lv) => { const { a } = mk(lv); a.body.water = 5; const c = condition(a.body); return c.speed; };
  const v = at3('food', dry); assert.ok(v[0] < 1 && v[1] < 1); assert.equal(v[2], 1);
});

test('Lv 30 of 手当て, 探し物, 錠前 and 忍び', () => {
  const scar = (lv) => { const { a } = mk(lv); const m = a.body.max.legL; a.body.hp.legL = 0; applyUse(a, { sg: 40 }); return a.body.max.legL / m; };
  const v = at3('heal', scar); near(v[0], 0.75, 'scar'); near(v[1], 0.75, 'scar'); near(v[2], 0.9, 'scar');
  const best = (lv) => { const { raid, a } = mk(lv), c = raid.containers[0]; c.grid.items.length = 0; c.orig.clear(); c.seen.clear(); c.searched = false; for (const id of ['bandage', 'a9_fmj', 'surgkit', 'medkit']) { const it = newItem(id); autoPlace(c.grid, it); c.orig.add(it.u); } a.x = c.x + T; a.y = c.y; let first = null; on('search', (e) => { first = first || e.it.id; }); raid.openContainer(c); for (let i = 0; i < 600 && !first; i++) raid.updateLooting(DT); return first; };
  assert.deepEqual(at3('search', best), ['bandage', 'bandage', 'surgkit']);
  const bang = (lv) => { const { raid } = mk(lv), c = raid.containers[0]; c.lock = { id: 'x', open: false, share: 0 }; return lockWay(raid, c).noise / NOISE.force; };
  const b = at3('lock', bang); near(b[1], 1 - 0.008 * 29, 'bang'); near(b[2], 0.76 / 2, 'bang');
  const hush = (lv) => { const { raid, a, w } = mk(lv); a.sneaking = true; giveItems(a.inv.pockets, 'a556_fmj', 60); w.ld.n = 1; a.startReload(raid); a.reload = null; const it = newItem('bandage'); autoPlace(a.inv.pockets, it); a.startHeal(raid, it); a.heal = null; const c = raid.containers[0]; a.x = c.x + T; a.y = c.y; if (!c.grid.items.length) { const x = newItem('bandage'); autoPlace(c.grid, x); c.orig.add(x.u); } c.searched = false; raid.openContainer(c); while (!c.searched) raid.updateLooting(DT); return raid.noises.length; };
  const h = at3('quiet', hush); assert.ok(h[0] >= 3 && h[1] === h[0]); assert.equal(h[2], 0);
});

test('Lv 30 of 聞き耳 and 投げ物', async () => {
  const { SIGNS, drawSign, signNo } = await import('../js/ui/pingmarks.js'), sides = ['stray', 'warden', 'rival', 'boss'];
  assert.deepEqual(sides.map(signNo), [1, 2, 3, 4]); assert.equal(signNo('runner'), 0); assert.equal(signNo(undefined), 0);
  assert.equal(new Set(sides.map((k) => SIGNS[k].color)).size, 4); assert.equal(new Set(sides.map((k) => SIGNS[k].pts.length + '/' + !!SIGNS[k].hole)).size, 4, 'a shape of its own, not only a colour');
  const calls = [], ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => calls.push([k, ...a])), set: (o, k, v) => { o[k] = v; return true; } });
  drawSign(ctx, 0, 5, 5, 1); assert.equal(calls.length, 0); drawSign(ctx, 4, 5, 5, 1); assert.ok(calls.some((c) => c[0] === 'fill') && calls.every((c) => c[0] !== 'fillText'));
  const own = (lv, mine = true) => {
    const { raid, a } = mk(lv), e = mine ? a : foe(raid, at(30)); raid.rng = Object.assign(() => 0.5, raid.rng); a.stun = 0;
    raid.thrown.push({ id: 1, d: ITEMS.th_frag_egg, kind: 'frag', x: a.x + 40, y: a.y, sx: a.x + 40, sy: a.y, tx: a.x + 40, ty: a.y, t: 9, fly: 0.2, fuse: 0.1, by: e, landed: true });
    updateThrown(raid, DT); return a.stun;
  };
  const s = at3('throw', (l) => own(l)); assert.ok(s[0] > 0); near(s[1], s[0], 'as before'); near(s[2] / s[0], 0.5, 'half of it'); near(own({ throw: 30 }, false), s[0], 'only his own');
});

test('Lv 30 of 駆け引き and 手仕事: something special in every shop, and tools that sometimes last', () => {
  const finds = (lv, seed) => { const p = runner(lv); p.level = 20; p.flags.shop = seed; return Object.keys(TRADERS).map((id) => shopOffers(p, id).filter((o) => o.find).length); };
  for (let seed = 1; seed < 40; seed++) {
    assert.deepEqual(finds({ deal: 30 }, seed), [1, 1, 1, 1, 1, 1]);
    assert.deepEqual(finds({ deal: 29 }, seed), finds({}, seed)); assert.equal(finds({ deal: 29 }, seed).slice(1).some((n) => n), false);
  }
  const p = runner({ deal: 30 }), q = runner({}); p.flags.shop = q.flags.shop = 5; p.level = q.level = 20;
  for (const id in TRADERS) assert.deepEqual(traderStock(p, id).filter((o) => !o.find).map((o) => o.key), traderStock(q, id).filter((o) => !o.find).map((o) => o.key), 'the rest of the shelf is the same');
  for (const o of traderStock(p, 'yura').filter((x) => x.find)) assert.ok(o.def.rarity >= 4 && o.price > o.def.value, 'and not for nothing');
  const kit = Object.values(ITEMS).find((d) => d.type === 'tool' && d.fix === 'gun' && d.uses > 1);
  const mend = (lv, luck) => { const tool = newItem(kit.id), gun = newItem('ar_kestrel'); gun.d = 40; const g = { w: 2, h: 2, items: [{ it: tool, x: 0, y: 0 }] }; assert.ok(toolFits(tool, gun)); const r = mendWith(tool, gun, g, skillSet(runner(lv)), () => luck); assert.ok(r.ok); return [(tool.q ?? kit.uses) === kit.uses, !!r.kept, r.msg]; };
  assert.deepEqual(mend({ craft: 30 }, 0.29), [true, true, ITEMS.ar_kestrel.name + 'の手入れをした。道具は減らなかった']);
  assert.deepEqual(mend({ craft: 30 }, 0.31).slice(0, 2), [false, false]); assert.deepEqual(mend({ craft: 29 }, 0).slice(0, 2), [false, false]); assert.deepEqual(mend({}, 0).slice(0, 2), [false, false]);
});

// ------------------------------------------------------------------ money
test('prices and fees: 3% either way and 15% off the bench, and what is shown is what is paid', () => {
  const z = runner({}), t = runner(30);
  for (const id of ['ar_kestrel', 'surgkit', 'vest_heavy', 'v_goldbar']) {
    const a = sellPrice(newItem(id), z), b = sellPrice(newItem(id), t); assert.ok(Math.abs(b - a * 1.03) <= 1, id + ' ' + a + ' ' + b);
    assert.equal(buyPrice(id, 1), buyPrice(id, 1, z)); assert.ok(Math.abs(buyPrice(id, 1, t) - buyPrice(id, 1) * 0.97) <= 1, id);
    for (const s of ['minato', 'yoichi']) assert.ok(Math.abs(priceAt(t, s, id) - priceAt(z, s, id) * 0.97) <= 1, id);
  }
  for (const o of offersFor(t)) assert.equal(o.price, buyPrice(o.id, o.n, t));
  for (const r of RECIPES) {
    const p = runner({ craft: 30 }); p.hideout.bench = 3; p.level = 20; p.credits = 1e6;
    p.stash.items = []; for (const [id, n] of r.in) giveItems(p.stash, id, n);
    const row = craftCheck(p, r.id).rows.find((x) => x.id === 'cr'), before = p.credits;
    assert.equal(craftFee(p, r), Math.round(r.fee * 0.85)); if (r.fee) assert.equal(row.need, craftFee(p, r));
    assert.ok(craft(p, r.id).ok, r.id); assert.equal(before - p.credits, craftFee(p, r), r.id);
  }
  const vest = newItem('vest_plate'); vest.d = 20;
  const a = repairOffer(vest, z), b = repairOffer(vest, t); assert.equal(a.cr, b.cr); near(b.loss / a.loss, 0.7, 'what is lost for good', 0.03);
});

test('no loop earns money, whatever the levels: 58 recipes, every offer, every trader', () => {
  assert.equal(RECIPES.length, 58);
  const p = runner(30); p.level = 99;
  for (const t of SIGNAL_TASKS) p.tasks[t.id] = { state: 'claimed', progress: 1 };
  const plain = { skills: p.skills, sets: {}, level: 1, flags: { demand: 0 } };
  const cold = (id, n = 1) => { const r = sellPrice(newItem(id, { n }), plain); return r; };
  let least = Infinity;
  for (const r of RECIPES) {                    // the material sold as it is, or made into something: the first must be worth more
    const stack = !!ITEMS[r.out[0]].stack, out = cold(r.out[0], stack ? r.out[1] : 1) * (stack ? 1 : r.out[1]);
    const inp = craftFee(p, r) + r.in.reduce((s, [id, n]) => s + cold(id) * n, 0);
    least = Math.min(least, inp - out); assert.ok(out < inp, r.id + ': ' + out + ' for ' + inp);
  }
  assert.ok(least > 0);
  // bought, and bought and made, against the best sale there is (wanted goods, +35%)
  const cost = new Map(), put = (id, c) => { if (c < (cost.get(id) ?? Infinity)) { cost.set(id, c); return true; } return false; };
  for (const id in TRADERS) for (const o of shopOffers(p, id)) put(o.id, o.price / o.n);
  for (const id in ITEMS) if (ITEMS[id].value) for (const t in TRADERS) { const trust = { ...p, trust: { [t]: 1e9 } }; put(id, priceAt(trust, t, id)); }   // any of them could stand on any shelf
  for (let more = true; more;) { more = false; for (const r of RECIPES) if (put(r.out[0], (craftFee(p, r) + r.in.reduce((s, [id, n]) => s + n * (cost.get(id) ?? Infinity), 0)) / r.out[1])) more = true; }
  const pool = new Set(BROKER.hotPool.map((o) => o.id));
  for (const [id, c] of cost) {
    let v = 0; for (let n = 1; n <= (ITEMS[id].stack || 1); n++) v = Math.max(v, cold(id, n) * (pool.has(id) || BROKER.hotCats.includes(ITEMS[id].cat) ? BROKER.hotMul : 1) / n);
    assert.ok(v < c, id + ': costs ' + c.toFixed(1) + ' and sells for ' + v.toFixed(1));
  }
});
