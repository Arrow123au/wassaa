// What a raid leaves behind (js/game/care.js): wounds heal with time, the clinic, repairs, insurance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import {
  bodyAfterRaid, bodyNow, bodyReport, claimInsurance, clinicOffer, collectReturns, insurable, insuranceCost, mender, mendWith, payInsurance, repair, repairOffer, REST,
  RETURN_CHANCE, returnsReady, settleBody, toolFits, treat, useAtHome,
} from '../js/game/care.js';
import { allItems, autoPlace, countItem, makeGrid } from '../js/game/inventory.js';
import { itemValue, newItem, wear } from '../js/game/itemutil.js';
import { partFits, stripPart } from '../js/game/gun.js';
import { Raid } from '../js/raid/raid.js';
import { applyRaidResult, beginRaid, deployNotes, giveItems, migrate, newProfile, recoverInterruptedRaid } from '../js/game/profile.js';
import { shopRound } from '../js/game/shop.js';
import { destroyed, makeBody, PARTS, saveBody } from '../js/raid/body.js';

const MIN = 60000, T0 = 1.8e12;
const clone = (x) => JSON.parse(JSON.stringify(x));
const all = (v) => Object.fromEntries(PARTS.map((k) => [k, v]));
const hurt = (over = {}) => ({ hp: { ...all(1), ...over.hp }, frac: over.frac || [], w: over.w ?? 80, e: over.e ?? 80, fr: 0, at: T0 });
const runner = () => { const p = newProfile(); p.flags.tutorial = false; p.stash.items = []; return p; };

test('wounds heal between raids, by the clock; the 医務室 makes it faster; nothing is written by looking', () => {
  const p = runner();
  p.body = hurt({ hp: { chest: 0.4, legL: 0 }, frac: ['armR'], w: 30, e: 20 });
  const text = JSON.stringify(p);
  assert.equal(bodyReport(p, T0).worst, 'bad');
  let b = bodyNow(p, T0 + 10 * MIN);
  assert.ok(Math.abs(b.hp.chest - (0.4 + 10 * REST.hp)) < 1e-9);
  assert.ok(b.hp.legL > 0 && b.hp.legL < 10 * REST.hp, 'a destroyed part starts slower');
  assert.deepEqual([b.frac, b.w, b.e], [['armR'], 60, 50]);
  b = bodyNow(p, T0 + 26 * MIN);
  assert.deepEqual([b.frac, b.w], [[], REST.meal], 'the bone holds; nobody drinks more than he needs');
  assert.equal(bodyNow(p, T0 + 600 * MIN), null, 'well again');
  assert.equal(bodyNow(p, T0 - 99 * MIN).hp.chest, 0.4, 'a clock set back does no harm');
  const r = bodyReport(p, T0);
  assert.ok(r.minutes >= 25 && r.minutes <= 35 && r.parts.find((q) => q.id === 'legL').gone, 'minutes ' + r.minutes);
  assert.equal(JSON.stringify(p), text, 'looking changes nothing');
  p.hideout.med = 3;
  assert.ok(Math.abs(bodyNow(p, T0 + 4 * MIN).hp.chest - (0.4 + 4 * 2.5 * REST.hp)) < 1e-9);
  assert.ok(bodyReport(p, T0).minutes < r.minutes / 2);
  // written down half way it goes on from there, bones included
  p.hideout.med = 0;
  settleBody(p, T0 + 15 * MIN);
  assert.ok(p.body.frac.length === 1 && p.body.fr === 15);
  assert.deepEqual(bodyNow(p, T0 + 26 * MIN).frac, []);
});

test('a destroyed part stays useless at home until it has rested: the report, the clinic and the next raid agree, a medkit does not mend it', (t) => {
  let now = T0; t.mock.method(Date, 'now', () => now);
  const p = runner(), leg = () => bodyReport(p).parts.find((q) => q.id === 'legL'), surgery = () => (clinicOffer(p)?.rows || []).filter((x) => x.label === '手術（1か所）').length;
  const home = () => bodyAfterRaid(p, 'extracted', { hp: { ...all(1), legL: 0 }, frac: [], w: 100, e: 100 }, now);
  home();
  for (const min of [0, 0.001, 1, 3]) {
    now = T0 + min * MIN;
    assert.deepEqual([leg().gone, bodyReport(p).worst, surgery(), destroyed(makeBody(bodyNow(p)), 'legL')], [true, 'bad', 1, true], min + ' minutes');
  }
  assert.ok(deployNotes(p).includes('重傷のまま'));
  now = T0 + 4 * MIN;
  assert.deepEqual([leg().gone, surgery(), destroyed(makeBody(bodyNow(p)), 'legL')], [false, 0, false], 'it moves again');
  // the minutes on the screen are the minutes it takes, with and without 医務室
  for (const lv of [0, 2]) {
    p.hideout.med = lv; now = T0; home();
    const m = bodyReport(p).minutes;
    now = T0 + (m - 1.2) * MIN; assert.ok(bodyNow(p), 'level ' + lv + ', nearly');
    now = T0 + m * MIN; assert.equal(bodyNow(p), null, 'level ' + lv + ', ' + m + ' minutes');
  }
  // medicine: nothing for a medkit to do, a meal does not cost the rest it had, a surgery kit brings it back
  p.hideout.med = 0; now = T0; home(); p.body.w = 50;
  for (const id of ['medkit', 'drink_tap', 'surgkit']) giveItems(p.stash, id, 1);
  const take = (id) => useAtHome(p, p.stash.items.find((e) => e.it.id === id).it, p.stash).ok;
  now = T0 + 2 * MIN;
  assert.deepEqual([take('medkit'), take('drink_tap'), leg().gone], [false, true, true]);
  now = T0 + 3.5 * MIN; assert.equal(leg().gone, false, 'the two minutes before the drink count');
  now = T0; home(); assert.ok(take('surgkit') && !leg().gone && leg().share > 0.2 && surgery() === 0);
  // a part that still moved at the end of the raid, however little was left of it, never counts as destroyed
  const b = makeBody(); b.hp.armR = 0.4;
  bodyAfterRaid(p, 'extracted', saveBody(b), now);
  assert.equal(bodyReport(p).parts.find((q) => q.id === 'armR').gone, false);
  assert.equal(destroyed(makeBody(bodyNow(p)), 'armR'), false);
});

test('wounds of a save whose clock was ahead (set right since, or another device) heal from the moment it is opened', () => {
  const p = runner();
  p.body = { ...hurt({ hp: { chest: 0.4 } }), at: Date.now() + 3 * 24 * 60 * MIN };
  const q = migrate(JSON.parse(JSON.stringify(p)));
  assert.ok(bodyNow(q, Date.now() + 10 * MIN).hp.chest > 0.6);
});

test('coming home: extraction keeps the wounds, death and white tide leave the runner battered but alive', () => {
  const p = runner();
  assert.equal(bodyAfterRaid(p, 'extracted', { hp: all(1), frac: [], w: 90, e: 90 }, T0), null);
  const b = bodyAfterRaid(p, 'extracted', { hp: { ...all(1), armL: 0.2 }, frac: ['armL'], w: 50, e: 60 }, T0);
  assert.deepEqual([b.hp.armL, b.frac, b.at], [0.2, ['armL'], T0]);
  for (const st of ['dead', 'mia']) {
    bodyAfterRaid(p, st, null, T0);
    assert.ok(PARTS.every((k) => p.body.hp[k] >= 0.3 && p.body.hp[k] <= 0.5), st);
    assert.ok(bodyReport(p, T0).minutes <= 25, 'no more than half an hour');
  }
  // through the real end of a raid
  beginRaid(p);
  applyRaidResult(p, { state: 'dead', xp: 0, kills: {}, time: 300 }, { net: false });
  assert.ok(p.body.hp.chest > 0.3 && p.body.hp.chest < 0.45);
  // a broken entry in a save never stops anybody
  p.body = { hp: { chest: 'x', legL: -4 }, frac: 'no', w: null };
  const q = migrate(clone(p));
  assert.ok(q.body.hp.chest === 1 && q.body.hp.legL === 0 && Array.isArray(q.body.frac) && q.body.w === 100);
});

test('the clinic: the price follows the wounds, she treats the poor for nothing, but not the rich', (t) => {
  const _now = Date.now(); t.mock.method(Date, 'now', () => _now);   // wounds heal with the clock: two offers a moment apart would differ
  const p = runner();
  p.credits = 50000; p.body = null;
  assert.equal(clinicOffer(p), null);
  assert.equal(treat(p).ok, false);
  p.body = { ...hurt({ hp: { chest: 0.5 }, w: 100, e: 100 }), at: Date.now() };
  const light = clinicOffer(p);
  p.body = { ...hurt({ hp: { ...all(0.4), legL: 0, armR: 0 }, frac: ['legR'], w: 20, e: 20 }), at: Date.now() };
  const heavy = clinicOffer(p);
  assert.ok(light.cr > 300 && light.cr < 2000 && heavy.cr > light.cr * 5 && heavy.cr < 20000, [light.cr, heavy.cr].join(' '));
  assert.equal(heavy.rows.length, 4);
  assert.equal(heavy.rows.reduce((s, r) => s + r.cr, 0), heavy.cr);
  assert.equal(heavy.free, false);
  assert.equal(treat(p, true).ok, false, 'not for nothing');
  const r = treat(p);
  assert.ok(r.ok && p.body === null && p.credits === 50000 - heavy.cr && p.trust.nagi === heavy.cr);
  // without money
  p.credits = 900;
  p.body = { ...hurt({ hp: { ...all(0.2), legL: 0 }, frac: ['legL'], w: 10, e: 10 }), at: Date.now() };
  assert.equal(treat(p).ok, false);
  assert.ok(clinicOffer(p).free);
  assert.ok(treat(p, true).ok);
  assert.equal(p.credits, 900);
  assert.ok(PARTS.every((k) => p.body.hp[k] >= 0.55) && !p.body.frac.length && p.body.w >= 60);
  assert.ok(!(clinicOffer(p) || {}).free, 'once is enough');
});

test('medicine and food at home: one use for one need, nothing is wasted on a healthy runner', () => {
  const p = runner();
  giveItems(p.stash, 'medkit', 1);
  const e = p.stash.items[0];
  p.body = null;
  assert.deepEqual([useAtHome(p, e.it, p.stash).ok, e.it.q], [false, ITEMS.medkit.uses]);
  p.body = { ...hurt({ hp: { chest: 0.3 } }), at: Date.now() };
  assert.ok(useAtHome(p, e.it, p.stash).ok);
  assert.equal(e.it.q, ITEMS.medkit.uses - 1);
  assert.ok(p.body.hp.chest > 0.6, 'chest ' + p.body.hp.chest);
  giveItems(p.stash, 'med_surgcase', 1);
  const kit = p.stash.items.find((x) => x.it.id === 'med_surgcase').it;
  p.body = { ...hurt({ hp: { armL: 0 }, frac: ['legL'] }), at: Date.now() };
  assert.ok(useAtHome(p, kit, p.stash).ok);
  assert.ok(p.body.hp.armL > 0 && !p.body.frac.length);
  const food = Object.values(ITEMS).find((d) => d.type === 'food' && d.use.e > 20 && d.uses === 1);
  giveItems(p.stash, food.id, 1);
  p.body = { ...hurt({ e: 10 }), at: Date.now() };
  assert.ok(useAtHome(p, p.stash.items.find((x) => x.it.id === food.id).it, p.stash).ok);
  assert.ok(p.body.e > 25 && countItem([p.stash], food.id) === 0);
});

test('repairs: cost with the damage, the maximum sinks each time, free-issue gear is not worth it', () => {
  const p = runner();
  p.credits = 1e6;
  const vest = newItem('vest_plate'), gun = newItem('ar_kestrel');
  assert.equal(repairOffer(vest), null);
  const max = wear(vest)[2];
  vest.d = max * 0.5;
  const half = repairOffer(vest);
  vest.d = max * 0.1;
  const most = repairOffer(vest);
  assert.ok(half.by === 'kanna' && most.cr > half.cr * 1.6 && most.m < half.m && half.m < max, JSON.stringify([half, most]));
  assert.ok(most.cr < ITEMS.vest_plate.value * 0.6, 'cheaper than a new one');
  const cr = p.credits, r = repair(p, vest);
  assert.ok(r.ok && p.credits === cr - most.cr && vest.d === most.d && vest.m === most.m && p.trust.kanna === most.cr);
  assert.ok(wear(vest)[1] < max, 'it will never be new again');
  // again and again: worse each time, but it never breaks down to nothing in one go
  let last = vest.m;
  for (let i = 0; i < 6; i++) { vest.d = 1; const o = repairOffer(vest); assert.ok(o.m < last && o.m > last * 0.6); assert.ok(repair(p, vest).ok); last = vest.m; }
  gun.d = 40;
  assert.equal(mender(gun), 'yoichi');
  assert.ok(repair(p, gun).ok && wear(gun)[0] > 90);
  assert.equal(repairOffer(newItem('pistol_hound', { issued: true, d: 30 })), null);
  assert.equal(mender(newItem('medkit')), null);
  p.credits = 3; gun.d = 20;
  assert.equal(repair(p, gun).ok, false);
  assert.equal(gun.d, 20);
});

test('tools mend a little at a time, each on its own kind of thing', () => {
  const p = runner(), tools = Object.values(ITEMS).filter((d) => d.fix), gun = newItem('smg_wasp', { d: 50 });
  let vest = newItem('vest_soft'), wornOut = 0;
  vest.d = 10;
  assert.ok(tools.some((d) => d.fix === 'gun') && tools.some((d) => d.fix === 'armor'));
  for (const d of tools) {
    const tool = newItem(d.id);
    assert.ok(autoPlace(p.stash, tool));
    // The original tools share their targets as before. The extra plates eventually wear
    // a vest down to less than a point of headroom. Prove that one is spent before replacing it.
    if (d.plate && wear(vest)[1] - wear(vest)[0] < 1) {
      const before = clone([vest, tool, p.stash]);
      assert.equal(toolFits(tool, vest), false, d.id);
      assert.equal(mendWith(tool, vest, p.stash).ok, false, d.id);
      assert.deepEqual(clone([vest, tool, p.stash]), before, d.id + ' leaves the vest and tool alone');
      vest = newItem('vest_soft');
      vest.d = 10;
      wornOut++;
    }
    const it = d.fix === 'gun' ? gun : vest, other = d.fix === 'gun' ? vest : gun;
    assert.ok(toolFits(tool, it) && !toolFits(tool, other), d.id);
    const [now, top] = wear(it), r = mendWith(tool, it, p.stash);
    assert.ok(r.ok && wear(it)[0] > now && wear(it)[1] <= top, d.id);
    assert.equal(countItem([p.stash], d.id) ? tool.q : 0, d.uses - 1, d.id + ' used once');
    it.d = 10;
  }
  assert.ok(wornOut > 0, 'also exercise the limit of repeated repairs');
  assert.equal(toolFits(newItem(tools[0].id), newItem('medkit')), false);
});

test('insurance: paid at the start, part of what is lost comes back a round later, worn, without what was in it', () => {
  const p = runner();
  p.credits = 1e5;
  const lo = p.loadout;
  Object.assign(lo, { primary: newItem('sg_mule'), armor: newItem('vest_soft'), helmet: newItem('helm_cap'), rig: newItem('rig_chest'), backpack: newItem('bp_day') });
  giveItems(lo.rig.g, 'a12_buck', 24);
  assert.ok(insurable(p).every((e) => !e.it.issued && e.cr >= 40 && e.chance > 0 && e.chance <= 0.95));
  const cost = insuranceCost(p), worth = insurable(p).reduce((s, e) => s + itemValue(e.it), 0);
  assert.ok(cost > worth * 0.04 && cost < worth * 0.12, cost + ' of ' + worth);
  assert.deepEqual(payInsurance(p), { cr: 0, ins: [] }, 'only when he wants it');
  p.flags.ins = true;
  let back = 0, sent = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const q = clone(p), uids = insurable(q).map((e) => e.it.u);
    beginRaid(q);
    assert.equal(q.credits, 1e5 - cost);
    assert.deepEqual(q.inRaid.ins, uids);
    const res = applyRaidResult(q, { state: 'dead', xp: 0, kills: {}, time: 400, seed }, { net: false });
    assert.equal(res.fee, cost, 'the result names the fee');
    sent += uids.length; back += res.insured.length;
    if (!res.insured.length) continue;
    assert.deepEqual([returnsReady(q).items.length, returnsReady(q).waiting], [0, res.insured.length], 'not at once');
    assert.equal(collectReturns(q).n, 0);
    beginRaid(q);
    // the next raid brings it, be it one of half a minute that changes nothing in the shops
    const round = shopRound(q);
    applyRaidResult(q, { state: 'extracted', xp: 0, kills: {}, time: seed % 2 ? 400 : 25, seed }, { net: false });
    assert.equal(shopRound(q), round + seed % 2);
    const ready = returnsReady(q).items;
    assert.equal(ready.length, res.insured.length);
    for (const it of ready) { assert.ok(!it.g || !it.g.items.length, 'empty'); assert.ok(!it.ld || !it.ld.n, 'unloaded'); if (wear(it)[2]) assert.ok(wear(it)[0] <= wear(it)[2]); }
    const n = allItems([q.stash]).length;
    assert.equal(collectReturns(q).n, ready.length);
    assert.equal(allItems([q.stash]).length, n + ready.length);
    assert.equal(q.returns.length, 0);
  }
  const share = back / sent;
  assert.ok(share > 0.6 && share < 0.85, 'comes back: ' + share);
  p.flags.ins = false; beginRaid(p);
  assert.equal(applyRaidResult(p, { state: 'extracted', xp: 0, kills: {}, time: 400, seed: 1 }, { net: false }).fee, 0, 'no insurance, no fee');
  assert.equal(RETURN_CHANCE.at(-1), 0, 'a 幻 item never');
});

test('insurance gives nothing twice: what the runner still has, brought home or in the stash does not come back', () => {
  const p = runner();
  p.credits = 1e5; p.flags.ins = true;
  p.loadout.primary = newItem('sg_mule'); p.loadout.armor = newItem('vest_soft');
  const gun = p.loadout.primary.u, vest = p.loadout.armor.u, before = clone(p.loadout);
  const rng = { chance: (c) => c > 0, range: (a) => a };
  // the gun came home in the bag, the vest was swapped for another one and left behind
  const after = clone(p.loadout);
  after.primary = null; after.armor = newItem('vest_plate');
  after.backpack = newItem('bp_raid');
  assert.ok(autoPlace(after.backpack.g, clone(before.primary)));
  const items = claimInsurance(p, [gun, vest], before, after, rng);
  assert.deepEqual(items.map((it) => it.id), ['vest_soft']);
  // a scope that was taken off the gun lies in the pouch: the gun comes back without it, with what sat on it in the end
  const g = newItem('sg_mule', { p: { st: 'st_iron_kae', brl: 'brl_hnd_long' } }), had = { ...clone(before), primary: g };
  const comes = (guns) => claimInsurance(runner(), [g.u], had, null, rng, guns)[0].p;
  assert.deepEqual(comes({ [g.u]: { st: 'st_iron_kae', brl: 'brl_hnd_long' } }), { st: 'st_iron_kae', brl: 'brl_hnd_long' });
  assert.deepEqual(comes({ [g.u]: { brl: 'brl_hnd_long' } }), { brl: 'brl_hnd_long' });
  assert.deepEqual(comes({ [g.u]: { st: 'st_iron_tama', brl: 'brl_hnd_long' } }), { brl: 'brl_hnd_long' }, 'a found scope is not insured');
  assert.deepEqual(comes({}), { brl: 'brl_hnd_long' }, 'nothing known: only what cannot be taken off in a raid');
  // stowed in the stash: same answer
  const q = runner();
  autoPlace(q.stash, clone(before.primary));
  assert.deepEqual(claimInsurance(q, [gun], before, null, rng), []);
  // an interrupted raid gives everything back, so nothing is claimed and the fee is not lost
  const r = runner();
  r.credits = 1e5; r.flags.ins = true; r.loadout.primary = newItem('sg_mule');
  beginRaid(r);
  const paid = 1e5 - r.credits;
  assert.ok(paid > 0);
  assert.ok(recoverInterruptedRaid(r));
  assert.equal(r.returns.length, 0);
  assert.equal(r.loadout.primary.id, 'sg_mule');
  assert.equal(r.credits, 1e5);
  assert.equal(r.trust.minato || 0, 0, 'starting and reloading does not make a friend of Minato');
});

test('a part of an insured gun cannot be doubled by way of the pouch, whether the raid ends or the app is closed', () => {
  const st = Object.values(ITEMS).find((d) => d.type === 'part' && d.slot === 'st' && d.w * d.h <= 2 && d.zoom > 1 && partFits(newItem('ar_kestrel'), d)).id;
  for (const closed of [false, true]) for (const strip of [false, true]) {
    let back = 0;
    for (let i = 0; i < 12; i++) {
      let p = runner();
      p.credits = 1e6; p.flags.ins = true; p.loadout.primary = newItem('ar_kestrel', { p: { st } }); p.loadout.pouch.items = [];
      beginRaid(p);
      const r = new Raid({ mapDef: 'port', inv: p.loadout, profile: p, seed: 100 + i });
      if (strip) { assert.ok(stripPart(p.loadout.primary, 'st', [p.loadout.pouch], { raid: true }).ok); r.onInventoryChanged(); }
      if (closed) { p = migrate(clone(p)); recoverInterruptedRaid(p, { danger: true }); } else { r.t = 200; r.end('dead'); applyRaidResult(p, r.result, { net: false }); }
      const guns = p.returns.flatMap((x) => x.items).filter((it) => it.id === 'ar_kestrel'), kept = countItem([p.loadout.pouch], st);
      back += guns.length;
      assert.equal(kept, strip ? 1 : 0);
      for (const g of guns) assert.equal(g.p && g.p.st === st, strip ? undefined : true, 'the scope comes back with the gun only if it stayed on it');
    }
    assert.ok(back > 2, 'some guns came back: ' + back);
  }
});

test('what finds no room stays with Minato', () => {
  const p = runner();
  p.returns = [{ round: 0, items: [newItem('vest_heavy'), newItem('helm_cap')] }];
  p.stash = makeGrid(10, 40, 'stash');
  for (let i = 0; i < 399; i++) p.stash.items.push({ it: newItem('v_watch'), x: i % 10, y: Math.floor(i / 10), r: 0 });
  const r = collectReturns(p);
  assert.deepEqual([r.ok, r.n, r.left, r.msg], [false, 0, 2, '倉庫に空きがない']);
  p.stash.items.length = 380;                                        // two rows free: the helmet fits, the vest does not
  assert.deepEqual([collectReturns(p).n, p.returns[0].items.map((it) => it.id)], [1, ['vest_heavy']]);
  p.stash.items = [];
  assert.equal(collectReturns(p).n, 1);
  assert.equal(p.returns.length, 0);
});
