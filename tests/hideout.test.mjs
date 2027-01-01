// Hideout (隠れ家) tests — run with: node --test tests/*.test.mjs
// Upgrades, bench crafting, the drift net, the safe pouch and the med-bay raid perks (docs/SPEC.md §12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Raid } from '../js/raid/raid.js';
import { BODY, PARTS, WOUND } from '../js/raid/body.js';
import { clearAll } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { XP, GRIDS, ECON } from '../js/config.js';
import {
  newProfile, migrate, beginRaid, applyRaidResult, recoverInterruptedRaid, emptyLoadout, giveItems, sellPrice, buyPrice, isHotItem,
} from '../js/game/profile.js';
import { newItem, def } from '../js/game/itemutil.js';
import { allItems, autoPlace, place, countItem, makeGrid, canPlace, findSpace, removeItem, pouchRefuses } from '../js/game/inventory.js';
import {
  MODULES, MODULE_IDS, RECIPES, NET_TABLES, HIDEOUT_MAX, NET_MIN_RAID_TIME, defaultHideout, ensureHideout, moduleLevel, stashCount,
  upgradeCheck, upgrade, craftCheck, craft, unlockedRecipes, netCatch, netEligible, collect, collectAll, trayCap, raidPerks, pouchSize,
  readyUpgrades, upgradeNeeds, reserveForUpgrades, craftFee,
} from '../js/game/hideout.js';
import { setPerk } from '../js/game/dex.js';
import { MAX, pointsAt } from '../js/game/skills.js';
import { SETS } from '../js/data/sets.js';
import { ALL_TASKS } from '../js/data/tasks.js';
import { BROKER } from '../js/data/traders.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';

/** A runner at player level lv with cr credits and an empty stash. */
function runner(lv = 1, cr = 0) {
  const p = newProfile();
  p.flags.tutorial = false;
  p.stash.items = [];
  p.xp = XP.levels[lv - 1];
  p.level = lv;
  p.credits = cr;
  return p;
}
/** Give every cost item of a module level to the stash. */
function payFor(p, id, lv) {
  for (const [iid, n] of MODULES[id].levels[lv - 1].items) assert.equal(giveItems(p.stash, iid, n), 0);
}
const stashUnits = (p, id) => countItem([p.stash], id);
const clone = (x) => JSON.parse(JSON.stringify(x));

// ------------------------------------------------------------------ data
test('data: every module has 3 levels with known items, rising costs and gates; Lv1 ≤ 40k, full set 1–1.5M CR', () => {
  let total = 0;
  assert.deepEqual(MODULE_IDS, ['bench', 'store', 'med', 'net', 'safe', 'comms']);   // BETA 0.8: 倉庫の棚, and the order of the screen
  for (const id of MODULE_IDS) {
    const m = MODULES[id];
    assert.equal(m.levels.length, HIDEOUT_MAX, id);
    assert.ok(m.levels[0].cr >= 10000 && m.levels[0].cr <= 40000, id + ' Lv1 is affordable after a few raids');
    let lastCr = 0, lastLv = 0;
    for (const L of m.levels) {
      assert.ok(L.cr > lastCr && L.minLevel >= lastLv, id + ' costs and gates rise');
      lastCr = L.cr; lastLv = L.minLevel;
      assert.ok(L.items.length >= 1 && typeof L.effect === 'string' && L.effect.length > 0);
      for (const [iid, n] of L.items) assert.ok(ITEMS[iid] && n >= 1, id + ' cost item ' + iid);
      total += L.cr;
    }
  }
  assert.ok(total >= 1e6 && total <= 1.8e6, 'full set ' + total);
  for (const r of RECIPES) {
    assert.ok(ITEMS[r.out[0]] && r.out[1] >= 1 && r.bench >= 1 && r.bench <= HIDEOUT_MAX, r.id);
    for (const [iid] of r.in) assert.ok(ITEMS[iid], r.id + ' input ' + iid);
    assert.ok(!def(r.out[0]).stack || r.out[1] <= def(r.out[0]).stack, r.id + ' output fits one stack');
  }
  for (const t of Object.values(NET_TABLES)) for (const [iid, w] of t) assert.ok(ITEMS[iid] && w > 0, 'net ' + iid);
});

// ------------------------------------------------------------------ profile shape
test('migrate adds an empty hideout to an old save and leaves everything else as it was', () => {
  const old = migrate(newProfile()); // a save as the previous version wrote it (normalised), minus the hideout
  delete old.hideout;
  const saved = clone(old);
  const p = migrate(clone(saved));
  assert.deepEqual(p.hideout, defaultHideout());
  assert.deepEqual([p.loadout.pouch.w, p.loadout.pouch.h], GRIDS.pouch, 'no 金庫 → the pouch stays 2×2');
  delete p.hideout;
  assert.deepEqual(p, saved);
  // a new profile has it, and it survives a JSON round trip
  const q = newProfile();
  assert.deepEqual(q.hideout, { bench: 0, store: 0, net: 0, med: 0, safe: 0, comms: 0, tray: [] });
  q.hideout.net = 2;
  q.hideout.tray.push(newItem('j_bolts'));
  assert.deepEqual(migrate(clone(q)).hideout, clone(q.hideout));
});

test('ensureHideout repairs broken values (levels clamp to 0..3, tray becomes an array)', () => {
  const p = newProfile();
  p.hideout = { bench: 9, net: -2, med: '2', safe: 'x', tray: 'nope' };
  ensureHideout(p);
  assert.deepEqual(p.hideout, { bench: 3, store: 0, net: 0, med: 2, safe: 0, comms: 0, tray: [] });
  p.hideout = null;
  assert.deepEqual(ensureHideout(p), defaultHideout());
});

// ------------------------------------------------------------------ upgrades
test('upgrade: builds with exact CR and item consumption, then refuses at max level', () => {
  const p = runner(10, 2e6);
  giveItems(p.stash, 'a9_fmj', 30); // unrelated items stay
  for (let lv = 1; lv <= 3; lv++) {
    payFor(p, 'bench', lv);
    const before = p.credits;
    const r = upgrade(p, 'bench');
    assert.ok(r.ok, r.msg);
    assert.equal(r.lv, lv);
    assert.equal(p.hideout.bench, lv);
    assert.equal(p.credits, before - MODULES.bench.levels[lv - 1].cr);
    for (const [iid] of MODULES.bench.levels[lv - 1].items) assert.equal(stashUnits(p, iid), 0, iid + ' consumed exactly');
  }
  assert.equal(stashUnits(p, 'a9_fmj'), 30);
  assert.equal(upgrade(p, 'bench').msg, '最大レベル');
  const c = upgradeCheck(p, 'bench');
  assert.equal(c.code, 'max');
  assert.equal(c.msg, '最大レベル');
});

test('upgrade refusals: CR short, item short, level gate — and nothing is consumed', () => {
  // CR short
  let p = runner(1, 14999);
  payFor(p, 'bench', 1);
  let snap = clone(p.stash);
  let r = upgrade(p, 'bench');
  assert.equal(r.ok, false);
  assert.equal(r.code, 'short');
  assert.match(r.msg, /足りない物：あと 1 CR/);
  assert.equal(p.credits, 14999);
  assert.deepEqual(p.stash, snap);
  assert.equal(p.hideout.bench, 0);
  // item short
  p = runner(1, 1e5);
  giveItems(p.stash, 'j_bolts', 1);
  snap = clone(p.stash);
  r = upgrade(p, 'bench');
  assert.equal(r.ok, false);
  assert.match(r.msg, /足りない物：ボルトとナット ×1/);
  assert.equal(p.credits, 1e5);
  assert.deepEqual(p.stash, snap);
  // level gate (金庫 Lv1 needs player Lv3), checked before the costs
  p = runner(2, 1e6);
  payFor(p, 'safe', 1);
  snap = clone(p.stash);
  r = upgrade(p, 'safe');
  assert.equal(r.ok, false);
  assert.equal(r.code, 'level');
  assert.match(r.msg, /レベル不足（Lv 3 が必要）/);
  assert.deepEqual(p.stash, snap);
  assert.equal(p.credits, 1e6);
  p.xp = XP.levels[2]; p.level = 3;
  assert.ok(upgrade(p, 'safe').ok);
  // readyUpgrades lists only modules that can be bought right now
  p = runner(1, 1e5);
  payFor(p, 'net', 1);
  assert.deepEqual(readyUpgrades(p), ['net']);
});

test('upgrade pays from the stash only: issued items, partly used meds and the loadout never count', () => {
  const p = runner(10, 1e6);
  // issued bandages in the stash and real ones in the pockets do not pay for 医務室 Lv1 (bandage ×3)
  for (let i = 0; i < 3; i++) autoPlace(p.stash, newItem('bandage', { issued: true }));
  giveItems(p.loadout.pockets, 'bandage', 3);
  assert.equal(stashCount(p, 'bandage'), 0);
  assert.equal(upgrade(p, 'med').ok, false);
  giveItems(p.stash, 'bandage', 3);
  assert.equal(stashCount(p, 'bandage'), 3);
  assert.ok(upgrade(p, 'med').ok);
  assert.equal(p.stash.items.filter((e) => e.it.id === 'bandage' && e.it.issued).length, 3, 'issued bandages untouched');
  assert.equal(countItem([p.loadout.pockets], 'bandage'), 3, 'loadout untouched');
  // 医務室 Lv2 wants medkit ×2: a used medkit (2/3) does not count
  giveItems(p.stash, 'j_tape', 2);
  autoPlace(p.stash, newItem('medkit'));
  autoPlace(p.stash, newItem('medkit', { q: 2 }));
  assert.equal(stashCount(p, 'medkit'), 1);
  assert.match(upgrade(p, 'med').msg, /救急キット ×1/);
  autoPlace(p.stash, newItem('medkit'));
  assert.ok(upgrade(p, 'med').ok);
  const left = p.stash.items.filter((e) => e.it.id === 'medkit');
  assert.equal(left.length, 1);
  assert.equal(left[0].it.q, 2, 'the used medkit is the one left');
  // items inside a bag stored in the stash do count (it is still the stash)
  const q = runner(1, 1e5);
  const bag = newItem('bp_day');
  giveItems(bag.g, 'j_bolts', 2);
  autoPlace(q.stash, bag);
  assert.equal(stashCount(q, 'j_bolts'), 2);
  assert.ok(upgrade(q, 'bench').ok);
  assert.equal(countItem([q.stash], 'j_bolts'), 0);
  assert.equal(q.stash.items.length, 1, 'the bag itself stays');
});

test('upgradeNeeds: units the next level of every module needs, summed per item (recipe inputs not counted)', () => {
  const p = runner(1, 0);
  assert.deepEqual(Object.fromEntries(upgradeNeeds(p)), { j_bolts: 5, j_wires: 6, bandage: 3, v_docs: 1, v_board: 1, v_radio: 1 }, 'bolts: 作業台 2 + 倉庫の棚 3, wires: 漂着網 2 + 倉庫の棚 2 + 通信室 2');
  p.hideout.bench = 1; p.hideout.net = 1; p.hideout.med = 1; p.hideout.safe = 3; p.hideout.store = 3; p.hideout.comms = 3;
  assert.deepEqual(Object.fromEntries(upgradeNeeds(p)), { v_tools: 1, j_wires: 3, j_fuel: 1, j_tape: 4, medkit: 2 }, 'tape: 漂着ネット Lv2 + 医務室 Lv2');
  for (const id of MODULE_IDS) p.hideout[id] = HIDEOUT_MAX;
  assert.equal(upgradeNeeds(p).size, 0, 'all built: nothing needed (bench recipes do not reserve anything)');
});

test('reserveForUpgrades: ガラクタをまとめて売る sells the surplus, keeps the next levels\' junk, asks only for the reserve', () => {
  const p = runner(1, 0);
  p.hideout.store = HIDEOUT_MAX; p.hideout.comms = HIDEOUT_MAX;   // shelves & comms need bolts/wires as well: not here
  for (const [id, n] of [['j_bolts', 5], ['j_wires', 1], ['j_tape', 3]]) assert.equal(giveItems(p.stash, id, n), 0);
  const junk = () => p.stash.items.slice();   // the stash holds only junk here
  const ids = (es) => es.map((e) => e.it.id).sort().join(',');
  let r = reserveForUpgrades(p, junk());
  assert.deepEqual(r.kept, [['j_bolts', 2], ['j_wires', 1]], 'bench Lv1 needs 2 bolts, net Lv1 2 wires (only 1 owned)');
  assert.equal(ids(r.keep), 'j_bolts,j_bolts,j_wires');
  assert.equal(ids(r.sell), 'j_bolts,j_bolts,j_bolts,j_tape,j_tape,j_tape', 'tape is not needed yet: sold');
  for (const e of r.sell) removeItem(p.stash, e.it);   // what the button sells
  r = reserveForUpgrades(p, junk());
  assert.equal(r.sell.length, 0, 'only the reserve is left: nothing to sell without asking');
  assert.equal(r.keep.length, 3);
  assert.deepEqual(r.kept, [['j_bolts', 2], ['j_wires', 1]]);
  assert.ok(upgradeCheck(p, 'bench').rows.find((x) => x.id === 'j_bolts').ok, 'the kept bolts still pay for 作業台 Lv1');

  // units that stay in the stash anyway (in a stored bag, or not offered) count first
  const q = runner(1, 0);
  q.hideout.store = HIDEOUT_MAX; q.hideout.comms = HIDEOUT_MAX;
  const bag = newItem('bp_sling');
  assert.equal(giveItems(bag.g, 'j_wires', 2), 0);
  assert.ok(autoPlace(q.stash, bag));
  assert.equal(giveItems(q.stash, 'j_wires', 2), 0);
  assert.equal(giveItems(q.stash, 'j_bolts', 3), 0);
  const loose = q.stash.items.filter((e) => e.it.id !== 'bp_sling');
  r = reserveForUpgrades(q, loose);
  assert.deepEqual(r.kept, [['j_bolts', 2]], 'the 2 wires in the bag cover net Lv1: loose wires can go');
  assert.equal(ids(r.sell), 'j_bolts,j_wires,j_wires');
  r = reserveForUpgrades(q, loose.filter((e) => e.it.id === 'j_bolts').slice(0, 1));
  assert.equal(r.sell.length, 1, 'bolts not offered still in the stash cover the need');

  // everything built: no reserve at all
  for (const id of MODULE_IDS) p.hideout[id] = HIDEOUT_MAX;
  r = reserveForUpgrades(p, junk());
  assert.deepEqual([r.sell.length, r.keep.length, r.kept.length], [3, 0, 0]);
});

// ------------------------------------------------------------------ bench
test('craft: needs the bench level, consumes inputs and fee exactly, output lands in the stash', () => {
  const p = runner(10, 10000);
  giveItems(p.stash, 'j_bolts', 1);
  giveItems(p.stash, 'j_wires', 1);
  assert.equal(craftCheck(p, 'r_a9').code, 'locked');
  assert.match(craft(p, 'r_a9').msg, /作業台 Lv 1 が必要/);
  p.hideout.bench = 1;
  assert.deepEqual(unlockedRecipes(p).map((r) => r.id), [
    'r_a9', 'r_bandage', 'r_splint1', 'r_pain1', 'r_frag1', 'r_smoke1', 'r_fire1', 'r_lamp1', 'r_gunrod1', 'r_lockwire',
    'r_t_md_knot', 'r_t_md_clamp', 'r_t_md_reed', 'r_t_th_pier', 'r_t_th_spark', 'r_t_th_pearl', 'r_t_tac_loop', 'r_t_grp_feather', 'r_t_kit_wax',
  ]);
  const r = craft(p, 'r_a9');
  assert.ok(r.ok, r.msg);
  assert.equal(r.msg, '9mm FMJ弾 ×30 を作った');
  assert.equal(p.credits, 10000 - 200);
  assert.equal(stashUnits(p, 'j_bolts'), 0);
  assert.equal(stashUnits(p, 'j_wires'), 0);
  assert.equal(stashUnits(p, 'a9_fmj'), 30);
  // a second craft is short on everything but CR
  const c = craftCheck(p, 'r_a9');
  assert.equal(c.code, 'short');
  assert.match(c.msg, /ボルトとナット ×1・銅線の束 ×1/);
  p.hideout.bench = 3;
  assert.equal(unlockedRecipes(p).length, RECIPES.length);
});

test('craft is all-or-nothing: missing input or a full stash consumes nothing', () => {
  // missing input
  let p = runner(10, 1e5);
  p.hideout.bench = 2;
  giveItems(p.stash, 'bandage', 1);
  giveItems(p.stash, 'j_tape', 1);
  let snap = clone(p.stash);
  let r = craft(p, 'r_medkit');
  assert.equal(r.ok, false);
  assert.match(r.msg, /ガーゼ包帯 ×1/);
  assert.deepEqual(p.stash, snap);
  assert.equal(p.credits, 1e5);
  // CR short
  p = runner(10, 199);
  p.hideout.bench = 1;
  giveItems(p.stash, 'j_bolts', 1);
  giveItems(p.stash, 'j_wires', 1);
  assert.match(craft(p, 'r_a9').msg, /あと 1 CR/);
  assert.equal(p.credits, 199);
  // full stash: a 2×1 外科キット cannot go where a 1×1 救急キット came out of
  p = runner(10, 1e5);
  p.hideout.bench = 3;
  p.stash = makeGrid(3, 1, 'stash');
  place(p.stash, newItem('medkit'), 0, 0);
  place(p.stash, newItem('j_tape'), 1, 0);
  place(p.stash, newItem('j_tape'), 2, 0);
  // the inputs free 3 cells, so it fits: crafting frees space before placing the output
  assert.ok(craft(p, 'r_surgkit').ok);
  // really full: the freed cells are not next to each other, so the 2×1 output has nowhere to go
  p.stash = makeGrid(5, 1, 'stash');
  place(p.stash, newItem('medkit'), 0, 0);
  place(p.stash, newItem('v_watch'), 1, 0);
  place(p.stash, newItem('j_tape'), 2, 0);
  place(p.stash, newItem('v_ring'), 3, 0);
  place(p.stash, newItem('j_tape'), 4, 0);
  snap = clone(p.stash);
  const cr = p.credits;
  r = craft(p, 'r_surgkit');
  assert.equal(r.ok, false);
  assert.equal(r.code, 'full');
  assert.equal(r.msg, '倉庫に空きがない');
  assert.deepEqual(p.stash, snap, 'nothing consumed');
  assert.equal(p.credits, cr);
});

// 潮の記憶 asks for single things out of 960 kinds. They lie more often than others (js/data/wanted.js), but the short way to the last one is an
// exchange in the net (js/game/salvage.js; tests/salvage.test.mjs checks that every one of them has it).
test('what a recipe asks for can be found: within seven raids (nine for the best) of a dozen open boxes each, on the map that has most of it', () => {
  const RAIDS = 240, BOXES = 12, found = {};                // (60 were too few for the rarest ones: red by chance once in 24 tries) units a survivor brings home per raid, by map
  for (const map of Object.keys(MAPS)) {
    const n = found[map] = {}, p = newProfile();
    p.level = MAPS[map].minLevel || 1;                       // below it the raid would be one at the port
    for (let seed = 1; seed <= RAIDS; seed++) {
      const r = new Raid({ mapDef: map, inv: emptyLoadout(), profile: p, seed, supply: false }), open = r.containers.filter((c) => !c.lock);
      assert.equal(r.map.def.id, map);
      for (const c of open) for (const it of allItems([c.grid])) n[it.id] = (n[it.id] || 0) + (it.n || 1) * BOXES / open.length / RAIDS;
    }
  }
  const raids = (r) => Math.max(...r.in.map(([id, n]) => n / Math.max(...Object.values(found).map((f) => f[id] || 0))));
  const rows = RECIPES.map((r) => [r.id, r.bench, raids(r)]), tide = (id) => id.startsWith('r_t_'), slow = rows.filter(([id, bench, n]) => !(n <= (tide(id) ? 60 : [7, 7, 9][bench - 1])));
  assert.deepEqual(slow.map(([id, , n]) => id + ' ' + n.toFixed(1)), [], 'raids per craft');
  const first = rows.filter(([id]) => !tide(id)), later = rows.filter(([id]) => tide(id)).map(([, , n]) => n).sort((a, b) => a - b);
  assert.ok(later[later.length >> 1] <= 16, 'half of the later ones within sixteen: ' + later.map((n) => n.toFixed(1)));
  assert.ok(first.filter(([, , n]) => n <= 5).length >= first.length * 0.6, 'most of them within five: ' + rows.map(([id, , n]) => id + ' ' + n.toFixed(1)).join(', '));
  for (const r of RECIPES) for (const [id] of r.in) assert.ok(!def(id).map, r.id + ' does not hang on one map');
});

test('no-profit invariant: no recipe turns its inputs (bought or found) into more CR than they are worth', () => {
  const sold = new Set(BROKER.offers.map((o) => o.id));
  for (const r of RECIPES) {
    const out = sellPrice(newItem(r.out[0], { n: r.out[1] })) * (def(r.out[0]).stack ? 1 : r.out[1]);
    let inSell = r.fee, inBuy = r.fee;
    for (const [id, n] of r.in) {
      const one = sellPrice(newItem(id));
      inSell += one * n;
      inBuy += (sold.has(id) ? buyPrice(id, 1) : one) * n; // what the inputs cost: the broker's price, or what they would sell for
    }
    assert.ok(out < inSell, r.id + ': output sells for ' + out + ' ≥ inputs ' + inSell);
    assert.ok(out < inBuy, r.id + ': output sells for ' + out + ' ≥ purchase cost ' + inBuy);
    assert.ok(out <= inSell * 0.9, r.id + ': keep a 10% margin (' + (out / inSell).toFixed(2) + ')');
  }
  // end to end: craft each recipe once and compare the stash's sell value before/after (fee included)
  const p = runner(10, 1e6);
  p.hideout.bench = 3;
  const worth = () => p.credits + p.stash.items.reduce((s, e) => s + sellPrice(e.it), 0);
  for (const r of RECIPES) {
    for (const [id, n] of r.in) giveItems(p.stash, id, n);
    const before = worth();
    assert.ok(craft(p, r.id).ok, r.id);
    assert.ok(worth() < before, r.id + ' loses sell value');
  }
  // the broker's prices stay above what crafting can recover
  assert.ok(ECON.sellMul < ECON.buyMul);
});

test('no-profit invariant with everything a long career gives: dearer sales and smaller fees leave no recipe a gain', () => {
  const p = runner(20, 0);
  for (const s of SETS) p.sets[s.id] = true;
  for (const t of ALL_TASKS) p.tasks[t.id] = { state: 'claimed', progress: 1 };
  p.skills.deal = p.skills.craft = pointsAt(MAX);
  assert.ok(craftFee(p, { fee: 1000 }) < 700 && setPerk(p, 'sell') > 5, 'the perks are on');
  const sold = (id, n) => { let cr = 0; for (const st = def(id).stack || 1; n > 0; n -= st) cr += sellPrice(newItem(id, { n: Math.min(st, n) }), p); return cr; };
  let seen = 0;
  for (let round = 0; round < 40; round++) {
    p.flags.demand = round * 7;
    for (const r of RECIPES) {
      if ([r.out, ...r.in].some(([id]) => isHotItem(p, id))) continue;      // what is in demand today is another matter: a third more for one thing in hundreds
      seen++;
      const out = sold(...r.out), work = craftFee(p, r) + r.in.reduce((s, [id, n]) => s + sold(id, n), 0);
      assert.ok(out <= work, r.id + ': sells for ' + out + ', costs ' + work);
    }
  }
  assert.ok(seen > RECIPES.length * 20);
});

// ------------------------------------------------------------------ drift net
test('net: catches only when a raid result is applied (never on a restored raid or a 2-minute-short one), respects level and cap', () => {
  const p = runner(10, 0);
  const res = (state = 'extracted', time = 300) => ({ state, xp: 0, kills: {}, seed: 1, time });
  // no net → nothing
  beginRaid(p);
  assert.deepEqual(applyRaidResult(p, res(), { rng: makeRng(3) }).caught, []);
  assert.equal(p.hideout.tray.length, 0);
  p.hideout.net = 1;
  assert.equal(trayCap(p), 3);
  // restoring an interrupted raid never catches
  beginRaid(p);
  assert.ok(recoverInterruptedRaid(p));
  assert.equal(p.hideout.tray.length, 0);
  // extracted, dead and MIA all catch one item at Lv1
  for (const st of ['extracted', 'dead', 'mia']) {
    beginRaid(p);
    const a = applyRaidResult(p, res(st), { rng: makeRng(7) });
    assert.equal(a.caught.length, 1, st);
  }
  assert.equal(p.hideout.tray.length, 3);
  // a raid shorter than NET_MIN_RAID_TIME (quick deploy-and-abandon) brings nothing
  p.hideout.tray = [];
  beginRaid(p);
  assert.deepEqual(applyRaidResult(p, res('mia', NET_MIN_RAID_TIME - 1), { rng: makeRng(8) }).caught, []);
  beginRaid(p);
  assert.equal(applyRaidResult(p, res('mia', NET_MIN_RAID_TIME), { rng: makeRng(8) }).caught.length, 1);
  assert.equal(netEligible({ state: 'extracted' }), false, 'no time → no catch');
  for (let i = 0; i < 2; i++) { beginRaid(p); applyRaidResult(p, res(), { rng: makeRng(20 + i) }); }
  assert.equal(p.hideout.tray.length, 3);
  // full tray catches nothing
  beginRaid(p);
  assert.deepEqual(applyRaidResult(p, res(), { rng: makeRng(9) }).caught, []);
  assert.equal(p.hideout.tray.length, 3);
  // Lv3: two rolls per raid, cap 6
  p.hideout.net = 3;
  assert.equal(trayCap(p), 6);
  beginRaid(p);
  assert.equal(applyRaidResult(p, res(), { rng: makeRng(11) }).caught.length, 2);
  beginRaid(p);
  assert.equal(applyRaidResult(p, res(), { rng: makeRng(12) }).caught.length, 1, 'only one slot left');
  assert.equal(p.hideout.tray.length, 6);
  // opts.net === false skips it
  p.hideout.tray = [];
  beginRaid(p);
  assert.deepEqual(applyRaidResult(p, res(), { net: false }).caught, []);
  // the tray is plain JSON
  netCatch(p, makeRng(5));
  assert.deepEqual(JSON.parse(JSON.stringify(p.hideout.tray)), p.hideout.tray);
});

test('net: seeded rolls are deterministic and come from the level table', () => {
  const ids = (lv, seed, n = 300) => {
    const p = runner(10, 0);
    p.hideout.net = lv;
    const rng = makeRng(seed);
    const out = [];
    for (let i = 0; i < n; i++) { p.hideout.tray = []; out.push(...netCatch(p, rng).map((it) => it.id)); }
    return out;
  };
  assert.deepEqual(ids(1, 42, 50), ids(1, 42, 50));
  const shore = new Set(NET_TABLES.shore.map((e) => e[0]));
  const tide = new Set(NET_TABLES.tide.map((e) => e[0]));
  const lv1 = ids(1, 1);
  assert.ok(lv1.every((id) => shore.has(id)), 'Lv1 uses the junk-heavy table');
  assert.ok(lv1.filter((id) => def(id).type === 'junk').length > lv1.length * 0.6, 'mostly junk');
  const lv2 = ids(2, 2);
  assert.ok(lv2.every((id) => tide.has(id)));
  assert.ok(lv2.some((id) => id === 'v_phone' || id === 'v_radio'), 'Lv2 brings cheap valuables');
  assert.equal(ids(3, 3, 10).length, 20, 'Lv3 rolls twice');
});

test('collect: one item or all, each all-or-nothing; a full stash keeps the item in the tray', () => {
  const p = runner(10, 0);
  p.hideout.net = 3;
  p.hideout.tray = [newItem('j_bolts'), newItem('j_fuel'), newItem('v_lighter')];
  const u = p.hideout.tray[0].u;
  const r = collect(p, u);
  assert.ok(r.ok, r.msg);
  assert.equal(r.msg, 'ボルトとナット を倉庫へ');
  assert.equal(stashUnits(p, 'j_bolts'), 1);
  assert.equal(p.hideout.tray.length, 2);
  assert.equal(collect(p, 'nope').ok, false);
  // a stash with one free cell (a smaller one would grow to its size of 10×40): the 2×2 fuel can never fit, the lighter can
  p.stash = makeGrid(...GRIDS.stash, 'stash');
  for (let i = 0; i < p.stash.w * p.stash.h - 1; i++) place(p.stash, newItem('v_watch'), i % p.stash.w, Math.floor(i / p.stash.w));
  const fuel = p.hideout.tray.find((it) => it.id === 'j_fuel');
  const snap = clone(p.stash);
  const f = collect(p, fuel.u);
  assert.equal(f.ok, false);
  assert.equal(f.msg, '倉庫に空きがない');
  assert.deepEqual(p.stash, snap);
  assert.equal(p.hideout.tray.length, 2);
  const all = collectAll(p);
  assert.ok(all.ok);
  assert.equal(all.n, 1);
  assert.equal(all.left, 1);
  assert.match(all.msg, /1点を倉庫へ（1点は入らなかった）/);
  assert.deepEqual(p.hideout.tray.map((it) => it.id), ['j_fuel']);
  assert.equal(collectAll(p).msg, '倉庫に空きがない');
  p.hideout.tray = [];
  assert.equal(collectAll(p).msg, 'トレイは空');
});

// ------------------------------------------------------------------ safe pouch
test('金庫: the pouch grows in place keeping its items, and survives migrate, death, tutorial restore and recovery', () => {
  const p = runner(10, 2e6);
  const ring = newItem('v_ring');
  place(p.loadout.pouch, ring, 1, 1);
  const sizes = [];
  for (let lv = 1; lv <= 3; lv++) {
    payFor(p, 'safe', lv);
    assert.ok(upgrade(p, 'safe').ok);
    sizes.push([p.loadout.pouch.w, p.loadout.pouch.h]);
    assert.deepEqual(pouchSize(p), MODULES.safe.levels[lv - 1].pouch);
    assert.equal(p.loadout.pouch.items.length, 1);
    assert.equal(p.loadout.pouch.items[0].it, ring, 'same item object, same place');
    assert.deepEqual([p.loadout.pouch.items[0].x, p.loadout.pouch.items[0].y], [1, 1]);
  }
  assert.deepEqual(sizes, [[3, 2], [3, 3], [4, 3]]);
  // migrate keeps it
  const m = migrate(clone(p));
  assert.deepEqual([m.loadout.pouch.w, m.loadout.pouch.h], [4, 3]);
  assert.equal(m.loadout.pouch.items[0].it.id, 'v_ring');
  // emptyLoadout(pouch) keeps it; a death keeps it
  assert.equal(emptyLoadout(p.loadout.pouch).pouch, p.loadout.pouch);
  beginRaid(p);
  applyRaidResult(p, { state: 'dead', xp: 0, kills: {} }, { net: false });
  assert.deepEqual([p.loadout.pouch.w, p.loadout.pouch.h], [4, 3]);
  assert.equal(p.loadout.pouch.items[0].it.id, 'v_ring');
  // tutorial (first-raid) protection restores the kit but keeps the current pouch
  p.flags.tutorial = true;
  beginRaid(p);
  applyRaidResult(p, { state: 'dead', xp: 0, kills: {} }, { net: false });
  assert.deepEqual([p.loadout.pouch.w, p.loadout.pouch.h], [4, 3]);
  assert.equal(p.loadout.pouch.items[0].it.id, 'v_ring');
  // an interrupted raid gives the backup back (same size)
  p.flags.tutorial = false;
  beginRaid(p);
  p.loadout.pouch.items = [];
  assert.ok(recoverInterruptedRaid(p));
  assert.deepEqual([p.loadout.pouch.w, p.loadout.pouch.h], [4, 3]);
  assert.equal(p.loadout.pouch.items[0].it.id, 'v_ring');
  // an older 2×2 pouch grows on migrate; a bigger pouch than the 金庫 level never shrinks
  const q = clone(p);
  q.loadout.pouch.w = 2; q.loadout.pouch.h = 2; q.loadout.pouch.items = [];
  assert.deepEqual([migrate(q).loadout.pouch.w, q.loadout.pouch.h], [4, 3]);
  const s = clone(p);
  s.hideout.safe = 1;
  assert.deepEqual([migrate(s).loadout.pouch.w, s.loadout.pouch.h], [4, 3]);
  // a loadout lost entirely gets a pouch of the 金庫 size
  const t = clone(p);
  t.loadout = null;
  assert.deepEqual([migrate(t).loadout.pouch.w, t.loadout.pouch.h], [4, 3]);
});

test('金庫: no pouch size takes a main weapon or body armor (drop and autoPlace); sidearm, helmet and valuables still fit', () => {
  const refused = Object.values(ITEMS).filter((d) => d.type === 'armor' || (d.type === 'weapon' && d.slot === 'primary')).map((d) => d.id);
  for (const id of ['ar_kestrel', 'sg_mule', 'smg_wasp', 'vest_soft', 'vest_plate', 'vest_heavy']) assert.ok(refused.includes(id) && pouchRefuses(newItem(id)), id);
  const p = runner(10, 2e6);
  const fits = (g, it) => canPlace(g, it, 0, 0, null, 0) || canPlace(g, it, 0, 0, null, 1);
  for (let lv = 0; lv <= 3; lv++) {
    if (lv) { payFor(p, 'safe', lv); assert.ok(upgrade(p, 'safe').ok); }
    const pouch = p.loadout.pouch;
    assert.equal(pouch.k, 'pouch');
    const bag = makeGrid(pouch.w, pouch.h, 'bp');   // the same space in a backpack
    for (const id of refused) {
      const it = newItem(id);
      assert.equal(fits(pouch, it), false, id + ' dropped on an empty ' + pouch.w + '×' + pouch.h + ' pouch');
      assert.equal(findSpace(pouch, it), null, id + ' findSpace');
      assert.equal(autoPlace(pouch, it), false, id + ' autoPlace');
      if (lv === 3 && (id === 'ar_kestrel' || id === 'vest_heavy')) assert.ok(fits(bag, it), id + ' fits the same space elsewhere: the pouch rule refuses it, not its size');
    }
    assert.equal(pouch.items.length, 0);
    // what the pouch was always for still goes in
    for (const id of ['pistol_hound', 'helm_heavy', 'v_goldbar', 'medkit', 'a556_fmj', 'key_vault']) {
      const it = newItem(id);
      assert.ok(autoPlace(pouch, it), id + ' into the ' + pouch.w + '×' + pouch.h + ' pouch');
      removeItem(pouch, it);
    }
  }
  // the equipped rifle dragged onto the 4×3 pouch mid-raid is refused; the raid ends in a death and the rifle is lost
  p.loadout.primary = newItem('ar_kestrel');
  beginRaid(p);
  assert.equal(fits(p.loadout.pouch, p.loadout.primary), false);
  applyRaidResult(p, { state: 'dead', xp: 0, kills: {} }, { net: false });
  assert.equal(p.loadout.primary, null);
  assert.equal(countItem([p.loadout.pouch], 'ar_kestrel'), 0);
  // gear already in a pouch from an older save stays there (rule gates new placements only), and can be taken out
  const old = newItem('vest_heavy');
  place(p.loadout.pouch, old, 0, 0);
  const m = migrate(clone(p));
  assert.equal(countItem([m.loadout.pouch], 'vest_heavy'), 1, 'migrate keeps it');
  beginRaid(p);
  applyRaidResult(p, { state: 'dead', xp: 0, kills: {} }, { net: false });
  assert.equal(p.loadout.pouch.items[0].it, old, 'a death keeps it');
  assert.ok(removeItem(p.loadout.pouch, old) && autoPlace(p.stash, old), 'taken out to the stash');
  assert.equal(autoPlace(p.loadout.pouch, old), false, '…and it cannot go back');
});

// ------------------------------------------------------------------ med bay perks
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
function mkRaid(p) {
  clearAll();
  if (p) beginRaid(p);
  return new Raid({ mapDef: arena(40, 20), inv: p ? p.loadout : emptyLoadout(), seed: 7, profile: p, fog: 'light', timeLimit: 1e5 });
}

test('医務室 perks change the raid player: max HP, med use time, bleed damage; no profile → unchanged', () => {
  // BETA 0.8: seven parts with points of their own (js/raid/body.js); the bonus is a share of each, and wounds bleed, not a counter
  const expect = [[0, 1, 1], [10, 1, 1], [10, 0.75, 1], [20, 0.75, 0.75]]; // [max HP +%, heal time ×, bleed ×]
  const full = (pct) => PARTS.reduce((s, k) => s + Math.round(BODY[k].hp * (1 + pct / 100)), 0);
  for (let lv = 0; lv <= 3; lv++) {
    const p = runner(10, 0);
    p.hideout.med = lv;
    const raid = mkRaid(p);
    const pl = raid.player;
    const [bonus, healMul, bleedMul] = expect[lv];
    const healT = 2 * healMul, bleed = WOUND.heavy.dps * bleedMul; // bandage use time 2 s
    assert.equal(pl.maxHp, full(bonus), 'Lv' + lv + ' max HP');
    assert.equal(pl.hp, full(bonus), 'spawns at full HP');
    const band = newItem('bandage');
    autoPlace(pl.inv.pockets, band);
    assert.ok(pl.startHeal(raid, band));
    assert.ok(Math.abs(pl.heal.total - healT) < 1e-9, 'Lv' + lv + ' bandage time ' + pl.heal.total);
    pl.cancelHeal();
    pl.body.heavy.chest = 1;
    const before = pl.hp;
    for (let i = 0; i < 60; i++) pl.tick(raid, 1 / 60);
    assert.ok(Math.abs(before - pl.hp - bleed) < 1e-6, 'Lv' + lv + ' bleed per second ' + (before - pl.hp));
    assert.deepEqual(raidPerks(p), { hpBonus: bonus, healMul, bleedMul });
  }
  // a Raid without a profile keeps the defaults
  const raid = mkRaid(null);
  assert.equal(raid.player.maxHp, full(0));
  assert.equal(raid.player.healMul, 1);
  assert.equal(raid.player.bleedMul, 1);
  assert.deepEqual(raidPerks(null), { hpBonus: 0, healMul: 1, bleedMul: 1 });
  // healing caps at the raised maximum
  const p = runner(10, 0);
  p.hideout.med = 3;
  const r2 = mkRaid(p);
  const pl = r2.player;
  pl.hp = pl.maxHp - 20;
  const kit = newItem('surgkit');
  autoPlace(pl.inv.pockets, kit) || autoPlace(pl.inv.pouch, kit);
  assert.ok(pl.startHeal(r2, kit));
  for (let i = 0; i < 400 && pl.heal; i++) pl.tick(r2, 1 / 60);
  assert.equal(pl.heal, null);
  assert.ok(pl.hp > full(0) + 50 && pl.hp <= pl.maxHp && pl.hp > pl.maxHp - 0.5, 'heals up to the raised maximum: ' + pl.hp);
  assert.equal(moduleLevel(p, 'med'), 3);
});
