// 図鑑 and collections (js/game/dex.js): what has been in hand, sets and their rewards, rumours of 幻 items.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { STORY_TASKS } from '../js/data/campaign.js';
import { LOCKS } from '../js/data/locks.js';
import { MAPS } from '../js/data/maps.js';
import { RARES } from '../js/data/pools.js';
import { PERKS, perkText, SETS } from '../js/data/sets.js';
import { TRADERS } from '../js/data/traders.js';
import { dexAdd, dexCode, dexCount, dexNote, handIn, inDex, mendDex, perksOf, rollRumor, rumorChance, setPerk, setState, setsWanting } from '../js/game/dex.js';
import { countItem, makeGrid } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { applyRaidResult, beginRaid, buy, claimFreeKit, giveItems, migrate, newProfile, quickResupply, sellPrice, shopOffers, taskDef } from '../js/game/profile.js';
import { barter, barterOf } from '../js/game/shop.js';
import { storyPerk } from '../js/game/campaign.js';
import { collectReturns } from '../js/game/care.js';
import { collectAll, craft, ensureHideout, RECIPES } from '../js/game/hideout.js';
import { TRADER_IDS } from '../js/data/traders.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const someone = (level = 1) => { const p = newProfile(); p.stash.items = []; p.flags.tutorial = false; p.level = level; return p; };

test('the 図鑑: a short text in the save, every item once, nothing that does not exist', () => {
  const p = someone();
  p.dex = '';
  assert.deepEqual(dexAdd(p, ['v_watch', 'v_watch', 'nothing', 'bandage']), ['v_watch', 'bandage']);
  assert.deepEqual([p.dex.length, inDex(p, 'v_watch'), inDex(p, 'medkit')], [8, true, false]);
  assert.deepEqual(dexAdd(p, ['bandage']), []);
  assert.deepEqual(dexCount(p, (d) => d.type === 'med').have, 1);
  assert.equal(dexCount(p).of, Object.keys(ITEMS).length);
  dexAdd(p, Object.keys(ITEMS));
  assert.ok(p.dex.length <= Object.keys(ITEMS).length * 4 && p.dex.length < 7200, 'all of them: ' + p.dex.length + ' characters');
  assert.equal(new Set(Object.keys(ITEMS).map(dexCode)).size, Object.keys(ITEMS).length);
  // parts on a gun and the rounds in it count, things in bags as well
  const q = someone(), gun = newItem('ar_kestrel', { ld: { a: 'a545_ap', n: 5 } }), bag = newItem('bp_day'), part = Object.values(ITEMS).find((d) => d.type === 'part');
  q.dex = ''; gun.p = { [part.slot]: part.id }; bag.g.items.push({ it: newItem('v_watch'), x: 0, y: 0, r: 0 });
  dexNote(q, [{ items: [{ it: gun }, { it: bag }] }]);
  for (const id of ['ar_kestrel', 'a545_ap', part.id, 'bp_day', 'v_watch']) assert.ok(inDex(q, id), id);
});

test('whatever comes into the stash between two raids is in the 図鑑 at once, not only after the next start of the game', () => {
  const whole = (p, what) => assert.equal(migrate(clone(p)).dex, p.dex, what);
  const p = someone(); p.xp = 1e6; p.level = 20; p.credits = 1e8;
  for (const t of TRADER_IDS) p.trust[t] = 1e7;
  let guns = 0, swaps = 0;
  for (const t of TRADER_IDS) for (const o of shopOffers(p, t)) if (!o.locked && ITEMS[o.id].type === 'weapon' && guns < 4 && buy(p, o, 1, t).ok) { guns++; whole(p, 'bought ' + o.id); p.stash.items = []; }
  for (const t of TRADER_IDS) for (const o of barterOf(p, t)) if (swaps < 12 && !o.locked) { p.stash.items = []; for (const [id, n] of o.row.give) giveItems(p.stash, id, n); dexNote(p, [p.stash]); if (barter(p, o.row.id).ok) { swaps++; whole(p, 'swapped for ' + o.row.get[0]); } }
  assert.ok(guns > 0 && swaps > 5, guns + ' guns, ' + swaps + ' swaps');
  p.stash.items = []; ensureHideout(p).tray = [newItem('g_compass')]; assert.ok(collectAll(p).ok); whole(p, 'found in the net');
  for (const r of RECIPES) {
    const m = someone(); m.level = 20; m.credits = 1e8; m.stash.items = []; ensureHideout(m).bench = 3;
    for (const [id, n] of r.in) giveItems(m.stash, id, n);
    m.dex = ''; assert.ok(craft(m, r.id).ok, r.id); assert.ok(inDex(m, r.out[0]), 'made: ' + r.out[0]);
  }
  const g = someone(); g.credits = 1e6; g.loadout.primary = newItem('ar_kestrel'); g.dex = '';
  assert.ok(quickResupply(g, true).bought > 0 && g.dex === '', 'a look at the price is no purchase');
  assert.ok(quickResupply(g).bought > 0); assert.ok(inDex(g, 'a556_fmj')); whole(g, '補充');
  p.returns = [{ round: 0, items: [newItem('vest_soft', { d: 3 })] }]; assert.ok(collectReturns(p).ok); whole(p, 'came back');
  const q = someone(); q.credits = 0; q.dex = ''; q.stash.items = []; q.loadout.pockets.items = []; for (const k of ['primary', 'secondary', 'backpack']) q.loadout[k] = null;
  assert.ok(claimFreeKit(q).ok); whole(q, 'issued');
});

test('what comes home from a raid is new in the 図鑑, what is lost is not', () => {
  const p = someone();
  beginRaid(p);
  let r = applyRaidResult(p, { state: 'dead', xp: 0, kills: {}, time: 300, picked: ['g_compass'] }, { net: false });
  assert.ok(!inDex(p, 'g_compass') && !r.fresh.includes('g_compass'));
  beginRaid(p);
  r = applyRaidResult(p, { state: 'extracted', xp: 0, kills: {}, time: 300, picked: ['g_compass'] }, { net: false });
  assert.ok(inDex(p, 'g_compass') && r.fresh.includes('g_compass'));
});

test('collections: items, traders and rewards exist, 幻 items have collections of their own, the reward is worth more than the goods', () => {
  assert.ok(SETS.length >= 20);
  const times = {};
  for (const id of SETS.flatMap((s) => [...new Set(s.items)])) times[id] = (times[id] || 0) + 1;
  assert.deepEqual(Object.keys(times).filter((id) => times[id] > 2), [], 'at most two collections want the same thing');
  for (const s of SETS) {
    assert.ok(TRADERS[s.by] && s.name && s.desc && s.items.length >= 4 && new Set(s.items).size === s.items.length, s.id);
    const rare = s.items.filter((id) => ITEMS[id].rarity === 6).length;
    assert.ok(rare === 0 || rare === s.items.length, s.id + ': nobody needs one 幻 item for a plain collection');
    for (const [id, n] of s.reward.items || []) assert.ok(ITEMS[id] && n >= 1, s.id + ' ' + id);
    for (const k in s.reward.perk || {}) assert.ok(PERKS[k] && s.reward.perk[k] > 0, s.id + ' ' + k);
    if (s.reward.perk) assert.ok(perkText(s.reward.perk) && !/undefined|\bn\b/.test(perkText(s.reward.perk)), s.id);
    const worth = s.items.reduce((v, id) => v + sellPrice(newItem(id)), 0), got = (s.reward.cr || 0) + (s.reward.items || []).reduce((v, [id, n]) => v + ITEMS[id].value * n, 0);
    assert.ok(got > worth, s.id + ': ' + got + ' for goods that sell for ' + worth);
  }
});

test('handing in: piece by piece, the last one brings the reward and the lasting bonus, once', () => {
  const s = SETS.find((x) => x.reward.perk && x.reward.items), p = someone(), cr = p.credits;
  assert.equal(handIn(p, s.id).ok, false);
  giveItems(p.stash, s.items[0], 2);
  assert.ok(setState(p, s.id).ready && setsWanting(p, s.items[0]).includes(s));
  let r = handIn(p, s.id);
  assert.deepEqual([r.ok, r.n, r.done, countItem([p.stash], s.items[0])], [true, 1, false, 1], 'the second one stays');
  assert.ok(!setsWanting(p, s.items[0]).includes(s));
  assert.equal(handIn(p, s.id).ok, false);
  assert.equal(setState(p, s.id).given, 1);
  // free-issue goods do not count
  const own = clone(p);
  own.stash.items = []; giveItems(own.stash, s.items[1], 1); own.stash.items[0].it.issued = true;
  assert.equal(handIn(own, s.id).ok, false);
  p.stash.items = [];
  for (const id of s.items.slice(1)) giveItems(p.stash, id, 1);
  assert.deepEqual(perksOf(p), {});
  // no room for the reward: nothing is taken
  const full = clone(p);
  full.stash = makeGrid(10, 40, 'stash');
  for (const id of s.items.slice(1)) giveItems(full.stash, id, 1);
  const taken = new Set();
  for (const e of full.stash.items) { const d = ITEMS[e.it.id]; for (let y = 0; y < (e.r ? d.w : d.h); y++) for (let x = 0; x < (e.r ? d.h : d.w); x++) taken.add((e.x + x) + ',' + (e.y + y)); }
  const small = s.reward.items.every(([id]) => ITEMS[id].w * ITEMS[id].h <= Math.max(...s.items.slice(1).map((id2) => ITEMS[id2].w * ITEMS[id2].h)));
  for (let y = 0; y < 40; y++) for (let x = 0; x < 10; x++) if (!taken.has(x + ',' + y)) full.stash.items.push({ it: newItem('v_watch'), x, y, r: 0 });
  const was = JSON.stringify(full);
  r = handIn(full, s.id);
  if (!r.ok) assert.equal(JSON.stringify(full), was); else assert.ok(small, 'the pieces made room');
  r = handIn(p, s.id);
  assert.ok(r.ok && r.done && p.sets[s.id] === true);
  assert.equal(p.credits, cr + (s.reward.cr || 0));
  for (const [id, n] of s.reward.items) assert.equal(countItem([p.stash], id), n);
  for (const k in s.reward.perk) assert.equal(setPerk(p, k), s.reward.perk[k]);
  assert.equal(handIn(p, s.id).ok, false, 'once');
  assert.ok(setState(p, s.id).items.every((i) => i.given));
  assert.deepEqual(migrate(clone(p)).sets, p.sets);
});

test('all collections together: the bonuses stay within reason', () => {
  const p = someone();
  p.sets = Object.fromEntries(SETS.map((s) => [s.id, true]));
  const perks = perksOf(p);
  for (const k in perks) assert.ok(PERKS[k], k);
  assert.ok((perks.sell || 0) <= 12 && (perks.stam || 0) <= 25 && (perks.search || 0) <= 40 && (perks.fix || 0) <= 40 && (perks.care || 0) <= 40 && (perks.quiet || 0) <= 25, JSON.stringify(perks));
});

test('rumours: name a 幻 item and a locked container on a map the runner can go to, and end by themselves', () => {
  const none = someone(1);
  for (let i = 0; i < 200; i++) assert.equal(rollRumor(none, makeRng(i)), null, 'not for beginners');
  let heard = 0;
  for (let seed = 0; seed < 600; seed++) {
    const p = someone(5), r = rollRumor(p, makeRng(seed));
    if (!r) continue;
    heard++;
    assert.ok(RARES.includes(r.id) && ITEMS[r.id].type !== 'key' && (MAPS[r.map].minLevel || 1) <= 5);
    assert.ok(LOCKS[r.map].some((l) => l[0] === r.lock && l[3] >= 2));
    assert.ok(!ITEMS[r.id].map || ITEMS[r.id].map === r.map);
  }
  assert.ok(heard > 8 && heard < 45, heard + ' of 600: once in 25 raids, as a 幻 on red ground');
  const p = someone(5);
  rollRumor(p, makeRng(1), { force: true });
  const was = clone(p.rumor);
  assert.deepEqual(rollRumor(p, makeRng(2), { force: true }), was, 'one at a time');
  p.flags.demand = (p.flags.demand || 0) + 3;
  assert.notDeepEqual(rollRumor(p, { chance: () => false, pick: (a) => a[0] }), was, 'its time is up');
  rollRumor(p, makeRng(3), { force: true });
  dexAdd(p, [p.rumor.id]);
  assert.equal(rollRumor(p, { chance: () => false }), null, 'found');
});

test('rumours: with every collection and the whole story they stay as seldom as the boxes of the red ground', () => {
  const p = someone(20), q = someone(20);
  for (const s of SETS) q.sets[s.id] = true;
  for (const t of STORY_TASKS) q.tasks[t.id] = { state: 'claimed', progress: 1 };
  assert.ok(setPerk(q, 'rumor') >= 20 && storyPerk(q, 'rumor') > 0);
  assert.ok(rumorChance(q) > rumorChance(p) * 1.4, 'worth having: ' + rumorChance(q));
  assert.ok(rumorChance(q) < 1 / 15, 'a certain 幻 in one raid of ' + 1 / rumorChance(q));
});

test('幻 items: enough of them, worth a lot, one name each, and nobody sells them', () => {
  assert.ok(RARES.length >= 30);
  assert.equal(new Set(RARES.map((id) => ITEMS[id].name)).size, RARES.length);
  const dearest = Math.max(...Object.values(ITEMS).filter((d) => d.rarity <= 2).map((d) => d.value));
  for (const id of RARES) assert.ok(ITEMS[id].rarity === 6 && ITEMS[id].value * (ITEMS[id].stack || 1) > dearest * 0.5 && ITEMS[id].desc.length > 20, id);
});

test('a broken entry in a save never stops anybody', () => {
  const p = someone();
  Object.assign(p, { dex: 'abc', sets: [], rumor: { id: 3 } });
  mendDex(p);
  assert.deepEqual([p.dex, p.sets, p.rumor], ['', {}, null]);
  Object.assign(p, { dex: null, sets: { x: 5, [SETS[0].id]: [SETS[0].items[0]] }, rumor: { id: RARES[0], map: 'port', lock: 'nowhere', until: 4 } });
  mendDex(p);
  assert.deepEqual([p.dex, Object.keys(p.sets), p.rumor], ['', [SETS[0].id], null]);
});

test('a job that asks how the player stands (a streak, the finds of the 図鑑) is on the result of the raid that finishes it', () => {
  for (const id of ['na_return', 'yu_names']) {
    const p = migrate(newProfile()), g = taskDef(id).goal, unknown = () => Object.keys(ITEMS).filter((i) => !inDex(p, i));
    p.tasks[id] = { state: 'active', progress: 0 };
    if (g.type === 'streak') p.stats.streak = g.n - 1; else dexAdd(p, unknown().slice(0, g.n - 1 - dexCount(p).have));
    beginRaid(p);
    const r = applyRaidResult(p, { state: 'extracted', map: 'port', kills: {}, xp: 0, switches: [], time: 300, seed: 1, picked: unknown().slice(0, 1) });
    assert.deepEqual([r.tasksDone.includes(id), p.tasks[id].state, p.tasks[id].progress], [true, 'done', g.n]);
  }
});
