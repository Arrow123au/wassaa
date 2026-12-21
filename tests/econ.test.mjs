// node --test tests/*.test.mjs — economy / progression fixes (QA alpha 0.2: [5] [6] [7] [8] [9] [10] [13] [21], task chain).
import test from 'node:test';
import assert from 'node:assert';
import MAP from '../js/data/map_port.js';
import { Raid } from '../js/raid/raid.js';
import { clearAll } from '../js/core/events.js';
import {
  newProfile, migrate, beginRaid, applyRaidResult, claimTask, claimFreeKit, canClaimFreeKit, freeKitState, cheapestKitPrice,
  sell, sellPrice, handover, deployWarning, deployNotes, levelUpNote, stockUnlocks, nextStockLevel, emptyLoadout,
} from '../js/game/profile.js';
import { autoPlace, countItem, splitStack, allItems } from '../js/game/inventory.js';
import { newItem, cloneItem } from '../js/game/itemutil.js';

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
  assert.deepEqual(deployNotes(p), []);
  p.loadout.pockets.items = [];
  assert.equal(deployWarning(p), '', 'soft cases never block deploy');
  assert.deepEqual(deployNotes(p), ['予備弾がない', '医療品を持っていない']);
  p.loadout.secondary.ld.n = 0;
  assert.equal(deployWarning(p), '弾薬を持っていない');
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
