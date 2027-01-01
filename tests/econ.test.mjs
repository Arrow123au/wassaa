// node --test tests/*.test.mjs — economy / progression fixes (QA alpha 0.2: [5] [6] [7] [8] [9] [10] [13] [21], task chain).
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import MAP from '../js/data/map_port.js';
import { MAPS } from '../js/data/maps.js';
import { ITEMS } from '../js/data/items.js';
import { BROKER, payRate } from '../js/data/traders.js';
import { RECIPES } from '../js/data/hideout.js';
import { STATIONS } from '../js/data/signals.js';
import { ALL_TASKS, SIGNAL_TASKS } from '../js/data/tasks.js';
import { Raid } from '../js/raid/raid.js';
import { clearAll } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { levelOf, pointsAt } from '../js/game/skills.js';
import {
  newProfile, migrate, beginRaid, recoverInterruptedRaid, applyRaidResult, claimTask, claimFreeKit, canClaimFreeKit, freeKitState, cheapestKitPrice,
  sell, sellPrice, handover, deployWarning, deployNotes, packedLoot, stowLoot, levelUpNote, stockUnlocks, nextStockLevel, emptyLoadout,
  handoverList, hasIssued, hotCat, hotDemand, hotLeft, isHotItem, offersFor, giveItems, handoverWarning, fixBagKind, SLOTS,
} from '../js/game/profile.js';
import { autoPlace, place, findSpace, countItem, splitStack, allItems, makeGrid, mergeStack, sortGrid, loadRounds, unloadRounds } from '../js/game/inventory.js';
import { G } from '../js/core/state.js';
import { __invTest } from '../js/ui/invui.js';
import { newItem, cloneItem, def, itemValue, issuedRounds } from '../js/game/itemutil.js';
import { fitPart, partFits, stripPart } from '../js/game/gun.js';

/** An unarmed, broke runner after a lost raid. */
function brokeRunner() {
  const p = newProfile();
  p.flags.tutorial = false;
  p.loadout = emptyLoadout();
  p.stash.items = [];
  p.credits = 500;
  p.stats.raids = 2;
  return p;
}

test('[5] free kit: issued pistol sells for 0, one claim per raid, only for broke unarmed runners', () => {
  const p = brokeRunner();
  assert.equal(freeKitState(p), 'ok');
  const r = claimFreeKit(p);
  assert.ok(r.ok, r.msg);
  const gun = p.loadout.secondary;
  assert.equal(gun.id, 'pistol_hound');
  assert.equal(gun.issued, true);
  assert.equal(sellPrice(gun), 0);
  const s = sell(p, gun, 'secondary');
  assert.ok(s.ok && s.price === 0 && /支給品を買い取らない/.test(s.msg));
  assert.equal(p.credits, 500);
  // no second claim until another raid is done
  assert.equal(freeKitState(p), 'cooldown');
  assert.equal(claimFreeKit(p).ok, false);
  p.stats.raids++;
  assert.equal(canClaimFreeKit(p), true);
  // not for runners who can buy a gun and ammo
  p.credits = cheapestKitPrice(p);
  assert.equal(freeKitState(p), 'rich');
  assert.ok(Number.isFinite(cheapestKitPrice(p)) && cheapestKitPrice(p) > 0);
});

test('[5] issued flag survives save/migrate, clones, splits; bag contents are not paid either', () => {
  const p = brokeRunner();
  claimFreeKit(p);
  const q = migrate(JSON.parse(JSON.stringify(p)));
  assert.equal(q.loadout.secondary.issued, true);
  assert.equal(cloneItem(q.loadout.secondary).issued, true);
  const stack = newItem('a9_fmj', { n: 30, issued: true });
  const part = splitStack(stack, 10, newItem);
  assert.equal(part.issued, true);
  const bag = newItem('bp_day');
  autoPlace(bag.g, q.loadout.secondary);
  const empty = newItem('bp_day');
  assert.equal(sellPrice(bag), sellPrice(empty));
});

test('[5] old saves: a timestamp in flags.freeKitAt does not block the kit forever', () => {
  const p = brokeRunner();
  p.flags.freeKitAt = Date.now();
  const q = migrate(JSON.parse(JSON.stringify(p)));
  assert.equal(q.flags.freeKitAt, -1);
  assert.equal(canClaimFreeKit(q), true);
});

test('[13] free kit puts spare rounds and the bandage in the pockets; soft deploy notes', () => {
  const p = brokeRunner();
  claimFreeKit(p);
  assert.equal(countItem([p.loadout.pockets], 'a9_fmj'), 30);
  assert.equal(countItem([p.loadout.pockets], 'bandage'), 1);
  assert.equal(deployWarning(p), '');
  assert.deepEqual(deployNotes(p), ['大出血を止める物がない'], 'BETA 0.8: a bandage stops light bleeding only');
  p.loadout.pockets.items = [];
  assert.equal(deployWarning(p), '', 'soft cases never block deploy');
  assert.deepEqual(deployNotes(p), ['予備弾がない', '医薬品を持っていない']);
  p.loadout.secondary.ld.n = 0;
  assert.equal(deployWarning(p), '弾薬を持っていない');
  // every gun is looked at on its own: the pistol's rounds do not make up for an empty rifle
  p.loadout.pockets.items = [];
  for (const it of [newItem('a9_fmj', { n: 30 }), newItem('hemostat')]) autoPlace(p.loadout.pockets, it);
  p.loadout.primary = newItem('ar_kestrel');
  const name = def('ar_kestrel').short;
  assert.deepEqual([deployWarning(p), deployNotes(p)], ['', [name + 'の弾がない']]);
  p.loadout.primary.ld = { a: 'a556_fmj', n: 12 };
  assert.deepEqual(deployNotes(p), [name + 'の予備弾がない']);
  // BETA 0.8: wounds stay after a raid, and the deploy tab says so
  autoPlace(p.loadout.pockets, newItem('a556_fmj', { n: 30 }));
  const at = Date.now();
  p.body = { hp: { head: 1, chest: 0.4, belly: 1, armL: 1, armR: 1, legL: 0, legR: 1 }, frac: [], w: 20, e: 90, fr: 0, at };
  assert.deepEqual([deployWarning(p), deployNotes(p)], ['', ['重傷のまま', '喉が渇いている']]);
  p.body = { hp: { legL: 0.8 }, frac: ['legL'], w: 90, e: 30, fr: 0, at };
  assert.deepEqual(deployNotes(p), ['骨折したまま', '腹が減っている']);
  p.body = null;
  assert.deepEqual(deployNotes(p), []);
  // what lies at home does not help out there; a vest that is worn out is no loss
  p.loadout.armor = p.loadout.backpack = null; p.stash.items = [];
  assert.deepEqual(deployNotes(p), []);
  autoPlace(p.stash, newItem('vest_soft', { d: 5 }));
  assert.deepEqual(deployNotes(p), []);
  autoPlace(p.stash, newItem('vest_soft'));
  assert.deepEqual(deployNotes(p), ['アーマーが倉庫にある']);
  // the better of rig and vest takes the hits: a weaker vest at home is no loss either
  const rig = p.loadout.rig; p.loadout.rig = { ...rig, id: 'rig_blockade' };
  assert.ok(def('rig_blockade').tier > def('vest_soft').tier);
  assert.deepEqual(deployNotes(p), []);
  p.loadout.rig = rig;
  autoPlace(p.stash, newItem('bp_day'));
  assert.deepEqual(deployNotes(p), ['アーマーとバックパックが倉庫にある']);
  p.loadout.armor = newItem('vest_soft');
  assert.deepEqual(deployNotes(p), ['バックパックが倉庫にある']);
});

test('loot on the player: found by the deploy notes, moved to the stash in one go, nothing lost on the way', () => {
  const p = newProfile(), lo = p.loadout;
  lo.backpack = newItem('bp_day'); lo.rig = newItem('rig_chest');
  const kit = [newItem('a9_fmj', { n: 40 }), newItem('hemostat'), newItem('key_vault'), newItem('th_frag_tin'), newItem('food_saba'), newItem('cs_chart_001'), newItem('cs_scope_001')], loot = [newItem('a556_fmj', { n: 50 }), newItem('v_gauge'), newItem('helm_combat')];
  lo.pockets.items = []; p.stash.items = [];
  autoPlace(p.stash, newItem('a556_fmj', { n: 20 }));
  for (const it of [...kit, ...loot]) assert.ok(autoPlace(lo.backpack.g, it), it.id);
  assert.ok(autoPlace(lo.pouch, newItem('v_ring')));
  assert.deepEqual(packedLoot(p).map((e) => e.it.id).sort(), ['a556_fmj', 'helm_combat', 'v_gauge', 'v_ring']);
  assert.deepEqual(deployNotes(p), ['戦利品を持ったまま']);
  assert.deepEqual(stowLoot(p), { ok: true, n: 4, left: 0, msg: '戦利品 4点を倉庫へ' });
  assert.deepEqual([packedLoot(p), deployNotes(p), stowLoot(p).ok], [[], [], false]);
  assert.deepEqual(lo.backpack.g.items.map((e) => e.it), kit, 'the kit stays');
  assert.deepEqual([countItem([p.stash], 'a556_fmj'), countItem([p.stash], 'v_ring'), lo.pouch.items.length], [70, 1, 0]);
  // a full stash: stacks are topped up, the rest stays on the player, in its place
  while (autoPlace(p.stash, newItem('v_ring')));
  const w = newItem('v_watch'), am = newItem('a556_fmj', { n: 55 });
  assert.ok(autoPlace(lo.backpack.g, w) && autoPlace(lo.backpack.g, am));
  const at = lo.backpack.g.items.map((e) => [e.it.u, e.x, e.y]).sort(), all = countItem([p.stash, lo.backpack.g], 'a556_fmj');
  const r = stowLoot(p);
  assert.deepEqual([r.ok, r.left, r.msg], [false, 2, '倉庫に空きがない']);
  assert.deepEqual(lo.backpack.g.items.map((e) => [e.it.u, e.x, e.y]).sort(), at);
  assert.equal(countItem([p.stash, lo.backpack.g], 'a556_fmj'), all);
  // only the pouch holds loot: it survives a death, so nobody is warned
  p.stash.items = []; stowLoot(p); autoPlace(lo.pouch, newItem('v_ring'));
  assert.deepEqual([deployNotes(p), packedLoot(p).length], [[], 1]);
});

test('first-raid protection covers the pouch: brought goods come back however they were used, finds stay', () => {
  const brought = (it) => { const p = migrate(newProfile()); p.loadout.pouch.items = []; assert.ok(autoPlace(p.loadout.pouch, it)); beginRaid(p); return p; };
  const units = (p) => { const n = {}; for (const it of allItems([{ items: SLOTS.filter((k) => p.loadout[k]).map((k) => ({ it: p.loadout[k] })) }, p.loadout.pockets, p.loadout.pouch, p.stash])) n[it.id] = (n[it.id] || 0) + (it.n || 1); return n; };
  const lost = { state: 'dead', map: 'port', time: 200 };
  // moved out of the pouch, never used
  let p = brought(newItem('hemostat')), before = units(p);
  p.loadout.backpack.g.items.push(p.loadout.pouch.items.pop());
  assert.equal(applyRaidResult(p, lost, { net: false }).protected, true);
  assert.deepEqual(units(p), before);
  // loaded from the pouch, and a find beside it
  p = brought(newItem('a9_fmj', { n: 45 })); before = units(p);
  p.loadout.pouch.items[0].it.n = 12; autoPlace(p.loadout.pouch, newItem('v_ring'));
  applyRaidResult(p, lost, { net: false });
  assert.deepEqual(units(p), { ...before, v_ring: 1 });
  // found rounds had joined the stack; a bag from the kit was stuffed into the pouch
  p = brought(newItem('a9_fmj', { n: 45 })); before = units(p);
  p.loadout.pouch.items[0].it.n = 58;
  const sling = p.loadout.backpack; sling.g.items = []; p.loadout.backpack = null; autoPlace(p.loadout.pouch, sling);
  applyRaidResult(p, lost, { net: false });
  assert.deepEqual(units(p), { ...before, a9_fmj: before.a9_fmj + 13 });
  assert.equal(p.loadout.backpack.u, sling.u);
  assert.deepEqual(units(migrate(JSON.parse(JSON.stringify(p)))), units(p), 'and it is a save like any other');
});

test('first-raid protection: own rounds put into the pouch in parts are not finds, what was picked up stays', () => {
  const held = (p) => allItems([{ items: SLOTS.filter((k) => p.loadout[k]).map((k) => ({ it: p.loadout[k] })) }, p.loadout.pockets, p.loadout.pouch, p.stash])
    .reduce((n, it) => n + (it.id === 'a9_fmj' ? it.n : it.ld?.a === 'a9_fmj' ? it.ld.n : 0), 0);
  // the 9 mm rounds the first raid leaves over; it ends by death, or the app is closed in the middle of a fight
  const raid = (inside) => [false, true].map((closed) => {
    let p = migrate(newProfile());
    const was = held(p), r = raidFor(p), me = r.player, lo = p.loadout, grid = [lo.pockets, lo.backpack.g].find((g) => countItem([g], 'a9_fmj'));
    const e = grid.items.find((x) => x.it.id === 'a9_fmj');
    inside({ lo, own: e.it, drop: () => { grid.items.splice(grid.items.indexOf(e), 1); r.onInventoryChanged(); }, stow: (it) => { assert.ok(autoPlace(lo.pouch, it)); r.onInventoryChanged(); return it; },
      fire: (wi, n) => { me.syncFromInv(); me.wi = wi; for (let i = 0; i < n; i++) { me.fireCd = 0; assert.ok(me.tryFire(r)); } } });
    if (closed) { p = migrate(JSON.parse(JSON.stringify(p))); assert.equal(recoverInterruptedRaid(p, { danger: true }), 'protected'); }
    else { r.end('dead'); assert.equal(applyRaidResult(p, r.result, { net: false }).protected, true); }
    return held(p) - was;
  });
  const found = (n) => newItem('a9_fmj', { n });
  assert.deepEqual(raid(({ stow, own }) => { stow(splitStack(own, 22, newItem)); }), [0, 0], 'half of the own stack');
  assert.deepEqual(raid(({ stow, lo }) => { stow(unloadRounds(lo.secondary)); }), [0, 0], 'the rounds of the magazine');
  assert.deepEqual(raid(({ stow, own, lo, fire }) => { stow(splitStack(own, 22, newItem)); lo.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } }); fire(0, 30); }), [0, 0], 'shots from a found rifle');
  assert.deepEqual(raid(({ stow, own }) => { mergeStack(stow(found(10)), own); }), [10, 10], 'own rounds joined to found ones');
  assert.deepEqual(raid(({ stow, fire }) => { fire(1, 9); stow(found(30)); fire(1, 6); }), [30, 30], 'found rounds beside shots of the own ones');
  assert.deepEqual(raid(({ stow, drop }) => { drop(); stow(found(40)); }), [40, 40], 'found rounds when the own ones were left behind');
  assert.deepEqual(raid(({ stow, own }) => { const gun = stow(newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 4 } })); own.n -= 11; gun.ld.n = 15; }), [4, 4], 'own rounds in the magazine of a found pistol');
});

test('first-raid protection: a part taken off the own gun is not there twice, a found one stays, also on a found gun', () => {
  const st = Object.values(ITEMS).find((d) => d.type === 'part' && d.slot === 'st' && d.w * d.h === 1 && partFits(newItem('ar_kestrel'), d) && partFits(newItem('pistol_hound'), d)).id;
  const parts = (p) => { let n = 0; for (const it of allItems([{ items: SLOTS.filter((k) => p.loadout[k]).map((k) => ({ it: p.loadout[k] })) }, p.loadout.pockets, p.loadout.pouch, p.stash])) n += (it.id === st) + Object.values(it.p || {}).filter((id) => id === st).length; return n; };
  const raid = (inside) => [false, true].map((closed) => {
    let p = migrate(newProfile());
    p.loadout.primary = newItem('ar_kestrel', { p: { st } }); p.loadout.pouch.items = [];
    const was = parts(p), r = raidFor(p), lo = p.loadout;
    inside({ gun: lo.primary, pouch: lo.pouch, stow: (it) => { assert.ok(autoPlace(lo.pouch, it)); r.onInventoryChanged(); return it; }, changed: () => r.onInventoryChanged() });
    if (closed) { p = migrate(JSON.parse(JSON.stringify(p))); assert.equal(recoverInterruptedRaid(p, { danger: true }), 'protected'); }
    else { r.end('dead'); assert.equal(applyRaidResult(p, r.result, { net: false }).protected, true); }
    return parts(p) - was;
  });
  assert.deepEqual(raid(({ gun, pouch, changed }) => { assert.ok(stripPart(gun, 'st', [pouch], { raid: true }).ok); changed(); }), [0, 0], 'the own scope in the pouch');
  assert.deepEqual(raid(({ stow }) => { stow(newItem(st)); }), [1, 1], 'a found scope');
  assert.deepEqual(raid(({ gun, pouch, stow, changed }) => { stow(newItem(st)); assert.ok(stripPart(gun, 'st', [pouch], { raid: true }).ok); changed(); }), [1, 1], 'one found, one own');
  assert.deepEqual(raid(({ gun, pouch, stow, changed }) => { assert.ok(stripPart(gun, 'st', [pouch], { raid: true }).ok); changed(); const g = stow(newItem('pistol_hound')); assert.ok(fitPart(g, pouch.items.find((e) => e.it.id === st).it, pouch, [pouch], { raid: true }).ok); changed(); }), [0, 0], 'the own scope on a found gun');
});

test('the sale warning also knows the job that the XP of a waiting reward will open', () => {
  const p = newProfile(), t = ALL_TASKS.find((x) => x.id === 'lost_data');
  p.xp = 800; p.level = 1; p.tasks.first_run = { state: 'done', progress: 1 };
  assert.deepEqual([t.minLevel, t.requires, p.tasks.lost_data.state], [2, ['first_run'], 'locked']);
  assert.match(handoverWarning(p, newItem('v_drive')), /次の依頼「/);
  p.tasks.first_run.state = 'active';
  assert.equal(handoverWarning(p, newItem('v_drive')), '');
});

test('... and the jobs that take any of a kind of goods: what they would take, alone or inside a bag', () => {
  const kinds = ALL_TASKS.filter((t) => t.goal.type === 'handover' && t.goal.cat);
  assert.ok(kinds.length >= 4, String(kinds.length));
  for (const t of kinds) {
    const p = newProfile(), all = Object.values(ITEMS).filter((d) => d.cat === t.goal.cat), it = newItem(all.find((d) => d.rarity < 5).id), dear = all.find((d) => d.rarity >= 5), other = Object.values(ITEMS).find((d) => d.cat && d.cat !== t.goal.cat);
    for (const x of ALL_TASKS) if (p.tasks[x.id] && x.id !== t.id) p.tasks[x.id] = { state: 'claimed', progress: 0 };
    p.tasks[t.id] = { state: 'claimed', progress: 0 }; assert.equal(handoverWarning(p, it), '', t.id);
    p.tasks[t.id] = { state: 'active', progress: 0 };
    assert.equal(handoverWarning(p, it), '依頼「' + t.name + '」に必要な品です。');
    const bag = newItem('bp_day'); assert.ok(autoPlace(bag.g, it));
    assert.equal(handoverWarning(p, bag), '依頼「' + t.name + '」に' + def(it).name + 'が必要です。');
    if (dear) assert.equal(handoverWarning(p, newItem(dear.id)), '', 'it does not take the finest');
    assert.equal(handoverWarning(p, newItem(other.id)), '');
  }
});

test('[6] claimTask is all-or-nothing when the stash is nearly full', () => {
  const p = newProfile();
  p.tasks.stray_cull = { state: 'done', progress: 5 };
  p.stash.items = [];
  while (autoPlace(p.stash, newItem('v_ring')));
  p.stash.items.pop(); // one free cell: the medkit fits, the buckshot does not
  const cr = p.credits, xp = p.xp, n = p.stash.items.length;
  for (let i = 0; i < 3; i++) {
    const r = claimTask(p, 'stray_cull');
    assert.equal(r.ok, false);
  }
  assert.equal(countItem([p.stash], 'medkit'), 0);
  assert.equal(p.stash.items.length, n);
  assert.equal(p.credits, cr);
  assert.equal(p.xp, xp);
  assert.equal(p.tasks.stray_cull.state, 'done');
  p.stash.items.splice(0, 2);
  assert.equal(claimTask(p, 'stray_cull').ok, true);
  assert.equal(countItem([p.stash], 'medkit'), 1);
});

test('a handover of some kind of goods takes the cheapest first and never the finest', () => {
  const p = newProfile(), t = ALL_TASKS.find((x) => x.goal.type === 'handover' && x.goal.cat);
  const goods = Object.values(ITEMS).filter((d) => d.cat === t.goal.cat && !d.stack).sort((a, b) => a.value - b.value), fine = Object.values(ITEMS).filter((d) => d.cat === t.goal.cat && d.rarity >= 5);
  p.stash.items = []; p.tasks[t.id] = { state: 'active', progress: 0 };
  for (const d of [...fine.slice(0, 1), goods[2], goods[0]]) assert.ok(autoPlace(p.stash, newItem(d.id)));
  assert.ok(goods[2].rarity < 5);
  assert.deepEqual(handoverList(p, t), [goods[0].id, goods[2].id]);
  handover(p, t.id);
  assert.deepEqual(p.stash.items.map((e) => e.it.id), fine.slice(0, 1).map((d) => d.id));
});

test('[9] handover takes from the loadout grids too, never from equipped slots', () => {
  const p = newProfile();
  p.tasks.lost_data = { state: 'active', progress: 0 };
  autoPlace(p.loadout.backpack.g, newItem('v_drive'));
  autoPlace(p.loadout.pouch, newItem('v_drive'));
  const r = handover(p, 'lost_data');
  assert.ok(r.ok, r.msg);
  assert.equal(p.tasks.lost_data.state, 'done');
  assert.equal(countItem([p.loadout.pouch, p.loadout.backpack.g], 'v_drive'), 0);
  assert.ok(p.loadout.backpack && p.loadout.secondary, 'equipped items stay');
});

test('[8] level-up note names unlocks only when an offer unlocks', () => {
  assert.equal(stockUnlocks(1, 2).length, 0);
  assert.equal(levelUpNote(1, 2), '次の品揃えは Lv 3');
  assert.match(levelUpNote(2, 3), /^ミナトの品揃えが増えた：/);
  assert.match(levelUpNote(2, 3), /ほか\d+点$/);
  assert.equal(levelUpNote(3, 4), '次の品揃えは Lv 5');
  assert.equal(nextStockLevel(5), null);
  assert.equal(levelUpNote(5, 6), '');
});

function raidFor(p, seed = 3) {
  clearAll();
  beginRaid(p);
  return new Raid({ mapDef: MAP, inv: p.loadout, seed, profile: p, dev: { god: true } });
}

test('[10] splitting or unloading starting ammo is not found loot; real pickups are', () => {
  const p = newProfile();
  const R = raidFor(p);
  const e = p.loadout.pockets.items.find((x) => x.it.id === 'a9_fmj');
  autoPlace(p.loadout.backpack.g, splitStack(e.it, 20, newItem));
  const gun = p.loadout.secondary;
  autoPlace(p.loadout.pockets, newItem('a9_fmj', { n: gun.ld.n }));
  gun.ld.n = 0;
  autoPlace(p.loadout.backpack.g, newItem('v_watch'));
  R.end('extracted', R.extracts[0]);
  assert.deepEqual(R.result.found, [{ id: 'v_watch', n: 1 }]);
  assert.equal(R.result.lootValue, 4500);
});

test('[7] lostValue leaves out the kept safe pouch; [21] found loot lost is reported', () => {
  const p = newProfile();
  p.flags.tutorial = false;
  autoPlace(p.loadout.pouch, newItem('v_goldbar'));
  const R = raidFor(p, 11);
  const withPouch = R.carriedValue();
  const noPouch = R.carriedValue({ pouch: false });
  assert.ok(withPouch > noPouch);
  autoPlace(p.loadout.backpack.g, newItem('v_watch'));
  R.end('dead');
  assert.equal(R.result.lostValue, R.carriedValue({ pouch: false }));
  assert.equal(R.result.foundLost, 4500);
  assert.equal(R.startValue, noPouch);
  const gun = R.player.inv.secondary; gun.issued = true;   // the free kit is no loss
  assert.equal(R.carriedValue({ pouch: false }) - R.carriedValue({ pouch: false, own: true }), itemValue(gun));
});

test('[21] found loot moved into the pouch is not reported as lost', () => {
  const p = newProfile();
  const R = raidFor(p, 12);
  autoPlace(p.loadout.pouch, newItem('v_watch'));
  R.end('dead');
  assert.equal(R.result.foundLost, 0);
});

test('signal_on → last_train: a train extraction in the same raid counts once signal_on is claimed', () => {
  const p = newProfile();
  for (const id of ['first_run', 'lost_data']) p.tasks[id] = { state: 'claimed', progress: 1 };
  p.xp = 2000; p.level = 2;
  p.tasks.signal_on = { state: 'active', progress: 0 };
  p.tasks.last_train = { state: 'locked', progress: 0 };
  beginRaid(p);
  const res = applyRaidResult(p, { state: 'extracted', exId: 'train', kills: {}, switches: ['sw_signal'], xp: 0, lootValue: 0 });
  assert.deepEqual(res.tasksDone, ['signal_on']);
  assert.equal(p.tasks.last_train.state, 'locked');
  const c = claimTask(p, 'signal_on');
  assert.ok(c.ok);
  assert.ok(c.unlocked.includes('last_train'));
  assert.equal(p.tasks.last_train.state, 'done');
  // a non-train extraction gives no head start
  const q = newProfile();
  for (const id of ['first_run', 'lost_data']) q.tasks[id] = { state: 'claimed', progress: 1 };
  q.xp = 2000; q.level = 2;
  q.tasks.signal_on = { state: 'active', progress: 0 };
  beginRaid(q);
  applyRaidResult(q, { state: 'extracted', exId: 'pier', kills: {}, switches: ['sw_signal'], xp: 0, lootValue: 0 });
  claimTask(q, 'signal_on');
  assert.equal(q.tasks.last_train.state, 'active');
  assert.ok(allItems([q.stash]).length > 0);
});

// ------------------------------------------------------------------ free-issue goods never turn into sellable ones
test('free-issue stacks never pile up with ordinary ones, whatever moves them', () => {
  const g = makeGrid(4, 1);
  autoPlace(g, newItem('a9_fmj', { n: 20 }));
  autoPlace(g, newItem('a9_fmj', { n: 25, issued: true }));
  autoPlace(g, newItem('a9_fmj', { n: 5, issued: true }));
  const stacks = () => g.items.map((e) => [e.it.n, !!e.it.issued]).sort();
  assert.deepEqual(stacks(), [[20, false], [30, true]]);
  assert.equal(mergeStack(g.items[0].it, g.items[1].it), 30, 'nothing moves across');
  assert.deepEqual(sortGrid(g), []);
  assert.deepEqual(stacks(), [[20, false], [30, true]]);
  assert.equal(giveItems(g, 'a9_fmj', 200), 40, '40 top up the open stack, 120 fill the two free cells');
  assert.equal(countItem([g], 'a9_fmj'), 210, 'what giveItems reports as left over is really not in the grid');
});

test('整理: a grid that cannot be packed any tighter stays exactly as it was, stack sizes included', () => {
  // the goods of the alpha: among 1,700 things there is always one that packs tighter, and the second case never comes up
  const ids = Object.keys(ITEMS).slice(0, 70), s = new __invTest.Session('hub');
  let failed = 0, sorted = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const R = makeRng(seed * 31), g = makeGrid(R.int(4, 9), R.int(3, 8));
    // a hoarder: random goods in random directions until nothing more goes in
    for (let miss = 0; miss < 60;) {
      const id = R.pick(ids), d = ITEMS[id], it = newItem(id, { n: d.stack ? R.int(1, d.stack) : 1 });
      if (d.w !== d.h && R.chance(0.5)) it.r = 1;
      const sp = findSpace(g, it);
      if (sp) place(g, it, sp.x, sp.y, sp.r); else miss++;
    }
    const units = () => { const n = {}; for (const it of allItems([g])) n[it.id] = (n[it.id] || 0) + (it.n ?? 1); return n; };
    const before = units(), was = JSON.stringify(g.items), ok = s.sortSafe(g);
    assert.deepEqual(units(), before, 'seed ' + seed + ': nothing appears or disappears');
    assert.ok(g.items.every((e) => (e.it.n ?? 1) > 0), 'no empty stacks');
    if (ok) sorted++; else { failed++; assert.equal(JSON.stringify(g.items), was, 'everything is back in its place'); }
  }
  assert.ok(failed > 0 && sorted > failed, 'both cases came up: ' + sorted + ' sorted, ' + failed + ' put back');
});

test('a bag among the carried things has to stay empty, from the first session on', () => {
  const p = newProfile(), lo = p.loadout;
  G.profile = p;
  const s = new __invTest.Session('hub'); s.msg = () => {};
  const watch = newItem('v_watch'), sling = newItem('bp_sling'), rig = newItem('rig_chest');
  autoPlace(p.stash, watch); autoPlace(p.stash, sling); autoPlace(p.stash, rig);
  assert.equal(s.bagAccepts(sling, watch), true, 'in the stash it can be packed');
  lo.backpack = newItem('bp_day'); fixBagKind('backpack', lo.backpack);
  assert.ok(s.moveToCell(sling, s.locate(sling), lo.backpack.g, 0, 0, 0), 'empty it goes into the worn bag');
  assert.deepEqual([s.bagAccepts(sling, watch), s.intoBag(watch, s.locate(watch), sling), sling.g.items.length], [false, false, 0], '… and there nothing goes into it');
  assert.equal(s.intoBag(watch, s.locate(watch), rig), true);
  // room for a part of the rounds only: that part is in the bag and the player is told, the rest stays where it was
  const small = newItem('bp_sling'), many = newItem('a9_fmj', { n: 40 }), said = [];
  small.g.items = []; autoPlace(small.g, newItem('a9_fmj', { n: 50 })); while (autoPlace(small.g, newItem('v_ring')));
  autoPlace(p.stash, small); const at = findSpace(p.stash, many); place(p.stash, many, at.x, at.y, at.r); s.msg = (m) => said.push(m);
  assert.equal(s.applyDrop({ it: many, loc: s.locate(many), target: { kind: 'bag', grid: p.stash, item: small, ok: true } }), true);
  assert.deepEqual([many.n, countItem([small.g], 'a9_fmj'), said], [30, 60, ['一部だけ移した']]);
  const fresh = newProfile();
  G.profile = fresh;
  fresh.loadout.backpack.g.items = [];
  const full = newItem('rig_chest'); autoPlace(full.g, newItem('v_watch')); autoPlace(fresh.stash, full);
  assert.equal(findSpace(fresh.loadout.backpack.g, full), null, 'the starter sling knows what it is');
});

test('a drop on a stack that a reload has just used up does not swallow the dragged rounds', () => {
  const p = newProfile(), lo = p.loadout;
  G.profile = p;
  const s = new __invTest.Session('hub'); s.msg = () => {};
  const mine = newItem('a9_fmj', { n: 38 }), gone = newItem('a9_fmj', { n: 20 });
  lo.pockets.items = []; lo.backpack.g.items = [];
  place(lo.backpack.g, mine, 0, 0, 0);
  const d = { it: mine, loc: s.locate(mine), target: { kind: 'merge', grid: lo.pockets, item: gone, ok: true } };
  assert.equal(s.applyDrop(d), false);
  assert.deepEqual([mine.n, gone.n, lo.backpack.g.items.length], [38, 20, 1]);
  place(lo.pockets, gone, 0, 0, 0);                       // while it is still there the two are put together as before
  assert.equal(s.applyDrop(d), true);
  assert.equal(countItem([lo.pockets, lo.backpack.g], 'a9_fmj'), 58);
});

test('rounds loaded from or unloaded into the bags keep their origin', () => {
  // the free kit's pistol: its rounds come out worthless, in old saves (no count in the magazine) as well
  const kit = brokeRunner();
  claimFreeKit(kit);
  const gun = kit.loadout.secondary;
  assert.equal('i' in gun.ld, false);
  const out = unloadRounds(gun);
  assert.deepEqual([out.id, out.n, out.issued, sellPrice(out), gun.ld], ['a9_fmj', 15, true, 0, { a: 'a9_fmj', n: 0, i: 0 }]);
  // now with the player's own rounds: those stay theirs, also after shots and a second load
  const g = makeGrid(5, 1);
  autoPlace(g, newItem('a9_fmj', { n: 12 }));
  assert.equal(loadRounds(gun, [g], 'a9_fmj', 15), 12);
  assert.deepEqual([gun.ld.n, issuedRounds(gun), unloadRounds(gun).issued, gun.ld.n], [12, 0, undefined, 0]);
  // an ordinary gun remembers how many of its rounds are free issue and sells without them
  const own = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 4 } });
  g.items = [];
  autoPlace(g, out); autoPlace(g, newItem('a9_fmj', { n: 10 }));
  assert.equal(loadRounds(own, [g], 'a9_fmj', 11), 11);
  assert.deepEqual([own.ld, hasIssued(own), hasIssued(newItem('pistol_hound'))], [{ a: 'a9_fmj', n: 15, i: 11 }, true, false]);
  assert.equal(sellPrice(own), sellPrice(newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 4 } })));
  assert.equal(cloneItem(own).ld.i, 11);
  own.ld.n = 9;                                    // six shots: the ordinary rounds went first, nine free ones are left
  assert.equal(issuedRounds(own), 9);
  assert.deepEqual([unloadRounds(own).issued, own.ld.n, unloadRounds(own)], [true, 0, null]);
});

// ------------------------------------------------------------------ one price everywhere
test('the quoted price is what sell() pays: hot, free-issue and ordinary goods, stacks, bags and worn gear', () => {
  const R = makeRng(20260612), ids = Object.keys(ITEMS), p = newProfile();
  p.level = 6;
  const random = (depth) => {
    const id = R.chance(0.35) ? R.pick(hotDemand(p)) : !depth && R.chance(0.3) ? R.pick(['rig_assault', 'bp_day', 'bp_raid']) : R.pick(ids), d = def(id);
    const it = newItem(id, { n: R.int(1, d.stack || 1), d: d.dur && R.int(1, d.dur), q: R.int(1, d.uses || 1), issued: R.chance(0.2) });
    if (d.type === 'weapon' && R.chance(0.7)) { it.ld = { a: R.pick(['a9_fmj', 'a556_ap']), n: R.int(0, d.mag) }; if (R.chance(0.4)) it.ld.i = R.int(0, d.mag); }
    if (it.g && depth < 2) for (let k = R.int(0, 6); k > 0; k--) autoPlace(it.g, random(depth + 1));
    return it;
  };
  /** The rules, worked out by hand: nothing for free-issue goods and rounds, +35% for hot ones and the hot kind (a sealed box and a 封じ箱 are of no kind), 0.1% per level of 駆け引き, contents one by one. */
  const fair = (it) => {
    const rounds = it.ld && it.ld.n ? { ...it.ld, n: it.ld.n - issuedRounds(it) } : it.ld;
    let v = it.issued ? 0 : Math.round(itemValue({ ...it, g: undefined, ld: rounds }) * payRate(def(it))[1]);   // BETA 0.8: by trade, 0.5 or 0.4
    if (hotDemand(p).includes(it.id) || (def(it).cat === hotCat(p) && !def(it).parcel && !def(it).casket)) v = Math.round(v * 1.35);
    v = Math.round(v * (1 + levelOf(p.skills.deal) / 1000));
    return v + (it.g ? it.g.items.reduce((s, e) => s + fair(e.it), 0) : 0);
  };
  const seen = { hot: 0, worn: 0, mixed: 0, stack: 0, zero: 0 };
  // The market nearly doubles the catalogue. Keep the first 1,500 draws and
  // sample another 1,500 so stacks remain covered by the same minimum too.
  for (let i = 0; i < 3000; i++) {
    p.stats.raids = i % 40; p.skills.deal = pointsAt(i % 31);
    const it = random(0), slot = { weapon: 'secondary', armor: 'armor', helmet: 'helmet', rig: 'rig', backpack: 'backpack' }[def(it).type];
    const worn = slot && R.chance(0.5);
    p.stash.items = [];
    if (worn) p.loadout[slot] = it; else assert.ok(autoPlace(p.stash, it));
    const quote = sellPrice(it, p), byHand = fair(it), before = p.credits, earned = p.stats.totalEarned;
    const r = sell(p, it, worn ? slot : p.stash);
    assert.ok(r.ok);
    assert.deepEqual([r.price, p.credits - before, p.stats.totalEarned - earned], [quote, quote, quote], it.id);
    assert.equal(quote, byHand, it.id + ' ' + JSON.stringify(it));
    assert.equal(!!r.hot, !it.issued && isHotItem(p, it.id));
    assert.ok(worn ? p.loadout[slot] === null : !p.stash.items.length);
    const inside = it.g ? it.g.items.map((e) => e.it) : [];
    seen.hot += !!r.hot; seen.worn += !!worn; seen.stack += (it.n || 1) > 1; seen.zero += quote === 0;
    seen.mixed += inside.some((x) => x.issued) && inside.some((x) => !x.issued && isHotItem(p, x.id)) && inside.some((x) => !x.issued && !isHotItem(p, x.id));
  }
  for (const k in seen) assert.ok(seen[k] >= 20, 'the random items cover too little: ' + JSON.stringify(seen));
  // no screen may quote without the profile: it would miss the +35%
  for (const f of fs.readdirSync(new URL('../js/ui/', import.meta.url))) {
    const src = fs.readFileSync(new URL('../js/ui/' + f, import.meta.url), 'utf8');
    for (const [call, args] of src.matchAll(/\bsellPrice\(([^()]*)\)/g)) assert.match(args, /, *(G\.profile|p)$/, f + ': ' + call);
  }
});

test('no money loop: nothing the broker sells, resold or crafted into something else, earns a profit even at +35%', () => {
  const p = newProfile();
  p.level = 99;
  for (const t of SIGNAL_TASKS) p.tasks[t.id] = { state: 'claimed', progress: 1 };
  /** The cheapest way to one unit out of the broker's stock: a pack, or crafted from such units (chains included). */
  const cost = new Map();
  for (const o of offersFor(p)) { assert.equal(o.locked, false); cost.set(o.id, Math.min(cost.get(o.id) ?? Infinity, o.price / o.n)); }
  for (let changed = true; changed;) {
    changed = false;
    for (const r of RECIPES) {
      const c = (r.fee + r.in.reduce((s, [id, n]) => s + n * (cost.get(id) ?? Infinity), 0)) / r.out[1];
      if (c < (cost.get(r.out[0]) ?? Infinity)) { cost.set(r.out[0], c); changed = true; }
    }
  }
  const best = (id) => { let v = 0; for (let n = 1; n <= (def(id).stack || 1); n++) v = Math.max(v, Math.round(sellPrice(newItem(id, { n })) * BROKER.hotMul) / n); return v; };
  assert.ok(cost.size >= BROKER.offers.length + SIGNAL_TASKS.filter((t) => t.unlock).length);
  for (const [id, c] of cost) assert.ok(best(id) < c * 0.75, id + ': costs ' + c.toFixed(1) + ' and sells for ' + best(id) + ' when hot');
  // found materials: crafting must not turn them into hot goods, and hot goods are found, never bought
  const pool = BROKER.hotPool.map((o) => o.id);
  for (const id of [...RECIPES.map((r) => r.out[0]), ...offersFor(p).map((o) => o.id)]) assert.ok(!pool.includes(id), id + ' must stay out of the hot pool');
});

// ------------------------------------------------------------------ hot demand
test('hot demand: the last answer is kept but never stale, and nobody can change it', () => {
  const at = (raids, level) => ({ level, flags: { demand: raids } });   // the count of raids; a list stays up for three of them
  const all = new Map();
  for (let raids = 0; raids < 60; raids++) for (let lv = 1; lv <= 6; lv++) all.set(raids + '/' + lv, [...hotDemand(at(raids, lv))]);
  const R = makeRng(5), p = at(0, 1);
  for (let i = 0; i < 2000; i++) {
    if (R.chance(0.5)) p.flags.demand = R.int(0, 59);          // the same profile moves on …
    if (R.chance(0.5)) p.level = R.int(1, 6);
    const q = R.chance(0.3) ? at(R.int(0, 59), R.int(1, 6)) : p;   // … and others ask in between
    assert.deepEqual([...hotDemand(q)], all.get(q.flags.demand + '/' + q.level));
  }
  assert.equal(hotDemand(p), hotDemand(p), 'the same question costs nothing');
  assert.throws(() => hotDemand(p).push('v_goldbar'), TypeError);
  assert.equal(hotDemand(null).length, 3);
  assert.equal(isHotItem(null, 'v_watch'), false);
});

test('hot demand: what the player went out to look for is still wanted on the way back; a quick look outside changes nothing', () => {
  const p = newProfile(), list = () => hotDemand(p).join(), raid = (time) => { beginRaid(p); applyRaidResult(p, { state: 'extracted', map: 'port', time }, { net: false }); };
  const first = list(), seen = [];
  for (let i = 0; i < 20; i++) raid(40);
  assert.deepEqual([list(), hotLeft(p)], [first, 3], 'twenty raids of 40 seconds do not reroll it');
  for (let i = 0; i < 7; i++) { seen.push([list() === first, hotLeft(p)]); raid(150); }
  assert.deepEqual(seen, [[true, 3], [true, 2], [true, 1], [false, 3], [false, 2], [false, 1], [false, 3]]);
});

test('hot demand: a level only slips its own goods into the list, and every pool item gets its turn', () => {
  const lvOf = new Map(BROKER.hotPool.map((o) => [o.id, o.minLevel || 1]));
  assert.equal(lvOf.size, BROKER.hotPool.length, 'no item twice');
  const came = { 1: new Set(), 6: new Set() };
  for (let raids = 0; raids < 400; raids++) {
    let prev = null;
    for (let lv = 1; lv <= 6; lv++) {
      const list = hotDemand({ level: lv, flags: { demand: raids * 3 } });
      assert.equal(new Set(list).size, 3);
      for (const id of list) {
        assert.ok(lvOf.get(id) <= lv, id + ' at level ' + lv);
        if (prev && !prev.includes(id)) assert.equal(lvOf.get(id), lv, 'raid ' + raids + ': the level-up to ' + lv + ' reshuffled ' + id + ' in');
        came[lv]?.add(id);
      }
      prev = list;
    }
  }
  assert.deepEqual([...came[1]].sort(), [...lvOf.keys()].filter((id) => lvOf.get(id) === 1).sort());
  assert.equal(came[6].size, lvOf.size);
});

test('the harder map pays better: an average container, open or locked, is worth more on every map than on the one before', () => {
  const p = newProfile(), worth = Object.values(MAPS).map((m) => {
    const sum = { all: 0, open: 0, locked: 0 }, n = { all: 0, open: 0, locked: 0 };
    p.level = m.minLevel || 1;
    for (let seed = 1; seed <= 25; seed++) for (const c of new Raid({ mapDef: m.id, inv: emptyLoadout(), profile: p, seed, supply: false }).containers) {
      const items = allItems([c.grid]), v = items.reduce((v, it) => v + itemValue(it), 0), plain = items.reduce((v, it) => v + (def(it).rarity < 6 ? itemValue(it) : 0), 0), k = c.lock ? 'locked' : 'open';
      sum.all += v; n.all++; sum[k] += plain; n[k]++;          // one 幻 more or less would hide the difference
    }
    return { all: sum.all / n.all, open: sum.open / n.open, locked: sum.locked / n.locked };
  });
  const say = JSON.stringify(worth), up = (k, i) => worth[i][k] / worth[i - 1][k];
  assert.ok(up('all', 1) > 1.08 && up('all', 2) > 1.03, say);
  for (const k of ['open', 'locked']) {
    for (const i of [1, 2]) assert.ok(up(k, i) > 1.08, k + ': ' + say);
    assert.ok(up(k, 3) > 1.08 && up(k, 3) < 1.35, k + ', the cape against the shipyard ' + up(k, 3).toFixed(2) + ': ' + say);   // 1.15 to 1.25 is meant
  }
});

test('the log books of the cape stand on its shelves, where the job sends for two of them, and more than one a raid without a lock', () => {
  const p = newProfile(), RAIDS = 60, n = { all: 0, shelf: 0, open: 0 }, shelves = [...MAPS.cape.rows.join('')].filter((c) => c === 'F').length;
  p.level = MAPS.cape.minLevel || 1;
  for (let seed = 1; seed <= RAIDS; seed++) for (const c of new Raid({ mapDef: 'cape', inv: emptyLoadout(), profile: p, seed, supply: false }).containers) {
    const k = allItems([c.grid]).filter((it) => it.id === 'v_logbook').length;
    n.all += k; if (c.kind === 'file') n.shelf += k; if (!c.lock) n.open += k;
  }
  const say = JSON.stringify(n) + ' in ' + RAIDS + ' raids on ' + shelves + ' shelves', a = n.all / RAIDS / shelves;
  assert.ok(n.all > 3 * RAIDS && a > 0.27 && a < 0.64, say);   // one in two or three shelves: whoever looks through half a dozen has the two
  assert.ok(n.shelf > n.all * 0.9 && n.open > RAIDS, say);
});

test('the kind of goods in demand changes with the list, all come up, and the port has some of each in every raid', () => {
  const p = newProfile(), seen = [];
  for (let round = 0; round < BROKER.hotCats.length; round++) {
    p.flags.demand = round * 3; seen.push(hotCat(p));
    p.flags.demand++; assert.equal(hotCat(p), seen.at(-1), 'a list stays up for three raids');
  }
  assert.deepEqual([...seen].sort(), [...BROKER.hotCats].sort());
  const n = {};
  for (let seed = 1; seed <= 20; seed++) for (const c of new Raid({ mapDef: 'port', inv: emptyLoadout(), profile: newProfile(), seed, supply: false }).containers) for (const it of allItems([c.grid])) { const k = def(it).cat; n[k] = (n[k] || 0) + 1; }
  for (const k of BROKER.hotCats) { assert.ok(n[k] / 20 >= 3, k + ' in the port: ' + n[k] / 20 + ' pieces per raid'); assert.ok(Object.values(ITEMS).some((d) => d.cat === k)); }
});

test('hot demand asks only for goods a player of that level can go and find', () => {
  const RAIDS = 40, found = {};
  for (const id of Object.keys(MAPS)) {
    const n = found[id] = { outer: {}, any: {} };
    for (let seed = 1; seed <= RAIDS; seed++) {
      const p = newProfile();
      p.level = 6; p.xp = 1e5;
      const r = new Raid({ mapDef: id, inv: p.loadout, profile: p, seed });
      const open = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => r.map.reachable(c.tx + x, c.ty + y));   // not behind the vault door
      const ids = (list) => new Set(allItems(list.map((c) => c.grid)).map((it) => it.id));
      for (const k of ids(r.containers.filter((c) => open(c) && c.tier < 3))) n.outer[k] = (n.outer[k] || 0) + 1;
      for (const k of ids(r.containers.filter(open))) n.any[k] = (n.any[k] || 0) + 1;
    }
  }
  const level = (map) => MAPS[map].minLevel || 1;
  for (const { id, minLevel: lv = 1 } of BROKER.hotPool) {
    const radio = Object.keys(STATIONS).find((m) => STATIONS[m].find === id);
    if (radio) { assert.ok(level(radio) <= lv, id + ' lies on a map that opens at level ' + level(radio)); continue; }
    // BETA 0.8: with 1,700 goods the three single ones are a stroke of luck in one raid and likely within the three a list lasts;
    // what a player can count on is the kind of goods that is wanted beside them (next test)
    if (lv === 1) assert.ok((found.port.outer[id] || 0) >= RAIDS * 0.45, id + ' is too rare in the outer zones of the port: ' + found.port.outer[id]);
    else assert.ok(Object.keys(MAPS).some((m) => level(m) <= lv && (found[m].any[id] || 0) >= RAIDS * 0.4), id + ' is nowhere to be found at level ' + lv);
  }
});
