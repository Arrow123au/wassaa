// The runner's body (js/raid/body.js): seven parts, wounds and what they do, medicine, water and energy, and what the quick button picks.
import { deathText } from '../js/data/tasks.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { autoPlace, removeItem } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import {
  applyUse, bleeds, BODY, BODY_HP, condition, dead, destroyed, embody, fx, hurt, hurtAll, makeBody, mend, needs, PARTS, rollPart, saveBody, tickBody, WOUND, wound,
} from '../js/raid/body.js';
import { healPick, quickHeal } from '../js/raid/player.js';
import { Raid } from '../js/raid/raid.js';

const DT = 1 / 60;
const near = (a, b, e = 1e-6, why) => assert.ok(Math.abs(a - b) <= e, (why || '') + ' ' + a + ' ≠ ' + b);
/** Somebody with nothing but a body. */
function someone(saved, bonus) { const a = { stamina: 100, bleed: 0 }; embody(a, saved, bonus); return a; }
const wait = (a, s, dt = 0.05) => { let died = null; for (let t = 0; t < s && !died; t += dt) died = tickBody(a, dt); return died; };

function arena(w = 40, h = 20) {
  const rows = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')).join(''));
  return { id: 'arena', name: 'arena', rows, zones: [{ id: 'arena', name: 'arena', rect: [1, 1, w - 2, h - 2], tier: 2 }], extracts: [], switches: [], playerSpawns: [[5, 10]], aiSpawns: [] };
}
function mkRaid(bag = []) {
  clearAll();
  const p = newProfile();
  beginRaid(p);
  p.loadout.pockets.items = []; p.loadout.backpack.g.items = []; p.loadout.pouch.items = [];
  for (const id of bag) assert.ok(autoPlace(p.loadout.backpack.g, typeof id === 'string' ? newItem(id) : id));
  const r = new Raid({ mapDef: arena(), inv: p.loadout, seed: 7, profile: p, timeLimit: 1e5 });
  r.nextReinforce = Infinity;
  return r;
}

test('seven parts make the hit points; the total can be set and read like before', () => {
  assert.deepEqual(PARTS, ['head', 'chest', 'belly', 'armL', 'armR', 'legL', 'legR']);
  near(PARTS.reduce((s, k) => s + BODY[k].hit, 0), 1, 1e-9, 'shares of the shots');
  const a = someone();
  assert.deepEqual([a.hp, a.maxHp, BODY_HP], [300, 300, 300]);
  a.hp = 150;
  near(a.hp, 150); near(a.body.hp.chest, BODY.chest.hp / 2);
  a.hp = 225;
  near(a.hp, 225);
  a.hp = 9999;
  near(a.hp, 300);
  assert.equal(someone(null, 20).maxHp, PARTS.reduce((s, k) => s + Math.round(BODY[k].hp * 1.2), 0));
});

test('head and chest kill, everything else does not; what a destroyed part cannot take goes to the others, never to the head', () => {
  for (const k of PARTS) {
    const b = makeBody();
    hurt(b, k, BODY[k].hp);
    assert.ok(destroyed(b, k), k);
    assert.equal(dead(b), !!BODY[k].vital, k);
  }
  const b = makeBody();
  hurt(b, 'legL', 40);
  const before = { ...b.hp };
  hurt(b, 'legL', 50);
  near(PARTS.reduce((s, k) => s + before[k] - b.hp[k], 0), 50 * WOUND.overflow, 1e-6, 'overflow');
  assert.equal(b.hp.head, before.head, 'the head is spared');
  // shot after shot into one leg ends in death all the same, and not at once
  let shots = 0;
  while (!dead(b) && shots < 100) { hurt(b, 'legL', 30); shots++; }
  assert.ok(shots > 6 && shots < 40, shots + ' more shots');
});

test('where a shot lands: more chest than head, pellets of one shot stay together', () => {
  const rng = makeRng(5), n = {}, N = 20000;
  for (let i = 0; i < N; i++) { const k = rollPart(rng); n[k] = (n[k] || 0) + 1; }
  for (const k of PARTS) near(n[k] / N, BODY[k].hit, 0.012, k);
  let same = 0;
  for (let i = 0; i < 4000; i++) same += rollPart(rng, { part: 'legR', shot: 3 }, 3) === 'legR';
  assert.ok(same / 4000 > 0.55 && same / 4000 < 0.68, 'together ' + same / 4000);
});

test('a light bleeding clots after a while, a heavy one kills within minutes', () => {
  const a = someone();
  a.body.light.armL = WOUND.light.stop;
  assert.equal(wait(a, WOUND.light.stop + 1), null);
  assert.equal(bleeds(a.body), 0);
  assert.ok(300 - a.hp > 10 && 300 - a.hp < 60, 'lost ' + (300 - a.hp));
  const b = someone();
  b.body.heavy.belly = 1;
  let t = 0;
  while (!tickBody(b, 0.1) && t < 1000) t += 0.1;
  assert.ok(t > 90 && t < 420, 'dead after ' + Math.round(t) + ' s');
  assert.equal(b.bleed, 1);
});

test('wounds: the harder the hit, the likelier heavy bleeding and a fracture; only limbs break', () => {
  const count = (k, n) => { const rng = makeRng(9), c = { light: 0, heavy: 0, frac: 0 }; for (let i = 0; i < 3000; i++) { const w = wound(rng, makeBody(), k, n); for (const x in w) c[x]++; } return c; };
  const weak = count('legL', 15), hard = count('legL', 60), chest = count('chest', 60);
  assert.ok(hard.heavy > weak.heavy * 3 && hard.frac > weak.frac * 3, JSON.stringify([weak, hard]));
  assert.ok(hard.light > 500 && chest.frac === 0);
});

test('a broken leg: slow and no running, until a painkiller; a broken arm: a wide spread and slow hands', () => {
  const b = makeBody(), ok = condition(b);
  assert.deepEqual([ok.speed, ok.noSprint, ok.spread, ok.hands, ok.pain], [1, false, 1, 1, 0]);
  b.frac.legL = 1;
  let c = condition(b);
  assert.ok(c.noSprint && c.speed < 0.8 && c.pain > 0.3 && c.spread > 1);
  b.pk = 60;
  c = condition(b);
  assert.ok(!c.noSprint && c.speed > 0.85 && c.speed < 1 && c.pain === 0);
  const d = makeBody();
  d.frac.armR = 1;
  c = condition(d);
  assert.ok(c.spread > 1.3 && c.hands > 1.2 && c.speed === 1);
  // a destroyed part counts like a broken one
  const e = makeBody();
  e.hp.legR = 0;
  assert.ok(condition(e).noSprint);
});

test('water and energy: a raid of ten minutes leaves half, running costs more, at zero it hurts', () => {
  const a = someone();
  wait(a, 600);
  assert.ok(a.body.water > 40 && a.body.water < 60, 'water ' + a.body.water);
  assert.ok(a.body.energy > 50 && a.body.energy < 70, 'energy ' + a.body.energy);
  const b = someone();
  b.sprinting = true;
  wait(b, 600);
  assert.ok(b.body.water < 20);
  const c = someone();
  c.body.water = 0;
  wait(c, 60);
  near(300 - c.hp, WOUND.starve * 60, 0.5);
  assert.ok(condition(c.body).stam < 1, 'tires more easily');
  // well fed the body recovers by itself, slowly
  const d = someone();
  d.hp = 200;
  wait(d, 60);
  near(d.hp - 200, WOUND.rest * 60, 0.2);
  d.body.heavy.chest = 1;
  const h = d.hp;
  wait(d, 5);
  assert.ok(d.hp < h, 'not while it bleeds');
});

test('medicine: every kind does what its card says, and only that', () => {
  const a = someone(), b = a.body;
  b.light.armL = 50; b.heavy.legL = 1;
  assert.deepEqual(applyUse(a, ITEMS.bandage.use), ['light']);
  assert.ok(b.heavy.legL && !b.light.armL, 'a bandage does not stop a heavy bleeding');
  assert.deepEqual(applyUse(a, ITEMS.bandage.use), []);
  assert.deepEqual(applyUse(a, ITEMS.hemostat.use), ['heavy']);
  assert.equal(bleeds(b), 0);
  b.hp.armR = 0; b.frac.armR = 1;
  mend(b, 50);
  assert.equal(b.hp.armR, 0, 'healing does not bring a destroyed part back');
  assert.deepEqual(applyUse(someone(), ITEMS.surgkit.use), [], 'nothing to sew');
  const did = applyUse(a, ITEMS.med_surgcase.use);
  assert.ok(did.includes('surgery') && did.includes('frac') && !b.frac.armR);
  near(b.max.armR, Math.round(BODY.armR.hp * WOUND.scar), 0.01, 'a scar stays for the raid');
  assert.ok(b.hp.armR > 0);
  // effects: the stronger one counts, they do not add up, and they end; the after-effect comes later
  const s = someone(), e = { b: [{ id: 'stam', v: 40, s: 60 }], a: [{ id: 'stam', v: -20, s: 30 }] };
  applyUse(s, e); applyUse(s, e);
  assert.equal(fx(s.body, 'stam'), 40);
  wait(s, 61);
  assert.equal(fx(s.body, 'stam'), -20);
  wait(s, 31);
  assert.equal(fx(s.body, 'stam'), 0);
  assert.equal(s.body.fx.length, 0);
  // eating and drinking stay within 0..100
  s.body.water = 90; applyUse(s, { w: 40, e: -500 });
  assert.deepEqual([s.body.water, s.body.energy], [100, 0]);
});

test('healing goes where it is needed most, and not a point is lost', () => {
  const b = makeBody();
  b.hp.head = 6; b.hp.legL = 5;
  const sum = () => PARTS.reduce((s, k) => s + b.hp[k], 0), before = sum();
  near(mend(b, 20), 20);
  near(sum() - before, 20);
  near(b.hp.head / BODY.head.hp * 0.75, b.hp.legL / BODY.legL.hp, 0.09, 'the worst part first, the head counts as worse than it is');
  near(mend(b, 500), 300 - before - 20, 1e-3);
});

test('a fast screen heals as well as a slow one: rest and clothes, at 30 to 144 pictures a second', () => {
  for (const [water, reg, gain] of [[100, 0, WOUND.rest * 60], [50, 1, 1], [50, 2, 2]]) for (const fps of [30, 60, 90, 120, 144]) {
    const a = someone(); a.body.gear = { reg }; for (const k of PARTS) a.body.hp[k] *= 0.6;
    const sum = () => PARTS.reduce((s, k) => s + a.body.hp[k], 0), before = sum();
    for (let i = 0; i < 60 * fps; i++) { a.body.water = a.body.energy = water; tickBody(a, 1 / fps); }
    near(sum() - before, gain, 0.05);
  }
});

test('what the quick button takes: the worst first, the cheapest thing that helps, nothing when all is well', () => {
  const r = mkRaid(['bandage', 'medkit', 'hemostat', 'surgkit']), p = r.player, b = p.body;
  assert.equal(healPick(p), null);
  b.light.armL = 60;
  assert.deepEqual([healPick(p).it.id, healPick(p).need.id], ['bandage', 'light']);
  b.heavy.legL = 1;
  assert.deepEqual([healPick(p).it.id, healPick(p).need.id], ['hemostat', 'heavy']);
  assert.ok(quickHeal(r, p));
  assert.equal(p.heal.it.id, 'hemostat');
  for (let i = 0; i < 60 * 8 && p.heal; i++) r.update(DT, null);
  assert.ok(!b.heavy.legL && b.light.armL, 'one wound at a time');
  assert.equal(p.inv.backpack.g.items.find((e) => e.it.id === 'hemostat').it.q, 1, 'one of two uses');
  // nothing in the bags helps
  const s = mkRaid(['bandage']), q = s.player, said = [];
  on('toast', (e) => said.push(e.msg));
  q.body.heavy.chest = 1;
  assert.deepEqual([healPick(q).it, healPick(q).need.id], [null, 'heavy']);
  assert.equal(quickHeal(s, q), false);
  assert.deepEqual(said, ['大出血を止める物がない']);
  // thirst and hunger go to food and drink
  const drink = Object.values(ITEMS).find((d) => d.type === 'food' && d.use.w > 30), t = mkRaid([drink.id]);
  t.player.body.water = 12;
  assert.deepEqual([healPick(t.player).it.id, healPick(t.player).need.id], [drink.id, 'water']);
});

test('a treatment: a scratch does not stop it, a real hit does, and then nothing is used up', () => {
  const r = mkRaid(['medkit', 'medkit', 'medkit']), p = r.player;
  p.hp = 120;
  assert.ok(quickHeal(r, p));
  const it = p.heal.it, uses = it.q;
  p.takeHit(r, { dmg: 4, pen: 1, from: null, ang: 0, x: p.x, y: p.y });
  assert.ok(p.heal, 'a scratch');
  p.takeHit(r, { dmg: 30, pen: 1, from: null, ang: 0, x: p.x, y: p.y });
  assert.equal(p.heal, null, 'a real hit');
  assert.equal(it.q, uses);
  p.body.light = {}; p.body.heavy = {}; p.body.frac = {};
  const before = p.hp;
  assert.ok(quickHeal(r, p));
  for (let i = 0; i < 60 * 9 && p.heal; i++) r.update(DT, null);
  assert.equal(p.heal, null);
  assert.ok(p.hp > before + 30, before + ' → ' + p.hp);
  assert.equal(it.q, uses - 1);
});

test('medicine that is put away during the treatment does nothing: no cure for free', () => {
  const r = mkRaid(['medkit']), p = r.player, bag = p.inv.backpack.g, it = bag.items[0].it, uses = it.q;
  p.hp = 120;
  const before = p.hp;
  assert.ok(p.startHeal(r, it));
  removeItem(bag, it); r.dropItem(it, p.x, p.y); r.onInventoryChanged();
  for (let i = 0; i < 60 * 9 && p.heal; i++) r.update(DT, null);
  assert.equal(p.heal, null);
  assert.ok(p.hp < before + 5, 'no more than what heals by itself: ' + p.hp);
  assert.ok(it.q === uses && r.ground.some((g) => g.grid.items.some((e) => e.it === it)), 'and it lies there as it was');
});

test('what is kept between raids: shares of the parts, fractures, water and energy; a broken save is repaired', () => {
  const a = someone(null, 20);
  a.body.hp.chest *= 0.5; a.body.frac.legR = 1; a.body.water = 33.4;
  const s = JSON.parse(JSON.stringify(saveBody(a.body)));
  assert.ok(s.hp.chest > 0.55 && s.hp.chest < 0.65 && s.hp.head === 1, 'shares of the plain maximum: ' + s.hp.chest);
  assert.deepEqual([s.frac, s.w, s.e], [['legR'], 33, 100]);
  const b = someone(s).body;
  assert.ok(b.frac.legR && b.water === 33);
  const odd = someone({ hp: { head: -3, chest: 'x', legL: 0, belly: 7 }, frac: ['tail', 'chest', 'armL'], w: NaN, e: -4 }).body;
  assert.ok(odd.hp.head >= 5 && !dead(odd), 'nobody starts a raid dead');
  assert.equal(odd.hp.legL, 0);
  assert.equal(odd.hp.belly, BODY.belly.hp);
  assert.deepEqual([Object.keys(odd.frac), odd.water, odd.energy], [['armL'], 100, 0]);
});

test('the first hit after a quiet time never finds the head, whoever fired it and whatever he aims at by then', () => {
  const r = mkRaid(), p = r.player, from = { mark: 1, x: 0, y: 0, faction: 'rival', kind: 'ai' }, n = { first: 0, later: 0 };
  let when = ''; const off = on('hit', (e) => { if (e.target === p && e.part === 'head') n[when]++; });
  const hit = (shot) => p.takeHit(r, { dmg: 0.01, pen: 1, from, shot, ang: 0, x: p.x, y: p.y });
  // a fight: a shell of eight pellets, the next round of the burst, and a hit a second later
  for (let i = 0; i < 1500; i++) { p.hurtT = 9; when = 'first'; for (let k = 0; k < 8; k++) hit(3 * i); r.t += 0.5; hit(3 * i + 1); r.t += 0.6; when = 'later'; hit(3 * i + 2); }
  if (typeof off === 'function') off();
  assert.equal(n.first, 0); assert.ok(n.later > 100, 'later hits do: ' + n.later);
});

test('in a raid: armour covers what it says, a hit reaches one part, death comes with its cause', () => {
  const r = mkRaid(), p = r.player, seen = {};
  on('hit', (e) => { if (e.target === p) seen[e.part] = (seen[e.part] || 0) + 1; });
  p.hurtT = 1;   // in the middle of a fight: the first hits of one never find the head
  for (let i = 0; i < 400; i++) { p.takeHit(r, { dmg: 0.2, pen: 1, from: null, ang: 0, x: p.x, y: p.y }); }
  assert.deepEqual(Object.keys(seen).sort(), [...PARTS].sort(), 'every part is hit some time');
  assert.ok(seen.chest > seen.head * 2);
  // a vest of steel that covers the arms and the neck stops there what a bare arm takes
  const armour = Object.values(ITEMS).find((d) => d.id === 'vest_heavy');
  assert.deepEqual(armour.cov, ['belly', 'neck', 'arms']);
  const lost = (vest) => {
    const q = mkRaid().player, raid = mkRaid();
    q.inv.armor = vest ? newItem(vest) : null; q.syncFromInv(); q.hurtT = 1;
    let n = 0;
    for (let i = 0; i < 300; i++) { const h = q.hp; q.takeHit(raid, { dmg: 20, pen: 8, from: null, ang: 0, x: q.x, y: q.y }); n += h - q.hp; q.hp = q.maxHp; q.body.hp = { ...q.body.max }; q.body.light = {}; q.body.heavy = {}; if (q.inv.armor) q.inv.armor.d = def(q.inv.armor).dur; q.dead = false; }
    return n;
  };
  const bare = lost(null), soft = lost('vest_soft'), heavy = lost('vest_heavy');
  assert.ok(soft < bare * 0.85 && heavy < soft * 0.9, [bare, soft, heavy].map(Math.round).join(' > '));
  // bleeding to death names the cause
  const s = mkRaid(), q = s.player;
  hurtAll(q.body, 280); q.body.heavy.chest = 1;
  for (let i = 0; i < 60 * 200 && !q.dead; i++) s.update(DT, null);
  assert.ok(q.dead);
  assert.equal(q.diedOf, 'bleed');
  // and the end of the raid says what gave out: a full bar does not help when the head or the chest is at 0
  for (const [part, how] of [['head', 'head'], ['chest', 'chest']]) {
    const r = mkRaid(), p = r.player; p.body.hp[part] = 0; p.diedOf = 'armL'; r.kill(p, { faction: 'rival' });
    assert.equal(r.stats.how, how); assert.equal(deathText('rival', 'port', r.stats.how), 'ライバルに' + (part === 'head' ? '頭' : '胸') + 'をやられた');
  }
  const t = mkRaid(); t.player.body.water = 0; t.player.diedOf = 'starve'; t.kill(t.player, null);
  assert.equal(deathText(t.stats.killer, 'port', t.stats.how), '渇きで倒れた');
});
