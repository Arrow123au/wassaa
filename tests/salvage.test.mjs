// Drift net. Existing catches can be exchanged instead of collected. No extra catch or persisted order.
import assert from 'node:assert/strict';
import test from 'node:test';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { SETS } from '../js/data/sets.js';
import { TIDE } from '../js/data/tide.js';
import { inDex } from '../js/game/dex.js';
import { collect, craft, craftCheck, MODULES, netCatch, RECIPES, stashCount, upgradeCheck } from '../js/game/hideout.js';
import { autoPlace, makeGrid } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { giveItems, migrate, newProfile, sellPrice } from '../js/game/profile.js';
import { exchangeCatch, salvageChoices, salvageOffer, salvageOffers } from '../js/game/salvage.js';
import { sourcesOf } from '../js/ui/itemui.js';

const setup = (net = 3, bench = 3) => {
  const p = newProfile();
  p.flags.tutorial = false; p.credits = 50000;
  p.stash.items = [];
  p.hideout.net = net; p.hideout.bench = bench;
  p.dex = '';
  return p;
};
const target = 'g_t_tool_awl';
const hard = (d) => (d.rarity > 3 || !!d.map) && (d.type === 'valuable' || d.type === 'junk');       // what the net does not simply catch
const reload = (p) => migrate(JSON.parse(JSON.stringify(p)));
const refuses = (p, id, u, code) => {
  const before = JSON.stringify(p);
  assert.deepEqual(exchangeCatch(p, id, u), { ok: false, code });
  assert.equal(JSON.stringify(p), before);
};

test('all 44 ingredients have a route, region-bound and rare sets do not open one', () => {
  const p = setup();
  const fresh = new Set(TIDE.map((d) => d.id)), goods = new Set(RECIPES.filter((r) => r.id.startsWith('r_t_')).flatMap((r) => r.in.map(([id]) => id)));
  assert.equal(goods.size, 44);
  for (const id of goods) {
    const o = salvageOffer(p, id);
    assert.ok(o && o.kind === 'craft' && o.level <= 2, id);
    assert.ok(sourcesOf(id, p).some((r) => r.kind === 'salvage' && r.id === id), id);
    assert.ok(!sourcesOf(id).some((r) => r.kind === 'salvage'), 'no hidden name exposed without a profile');
  }
  const all = new Map();
  for (const s of SETS) for (const id of s.items.slice(0, 2)) {
    p.sets = { [s.id]: [id] };
    const offers = salvageOffers(p);
    assert.equal(new Set(offers.map((o) => o.id)).size, offers.length);
    for (const o of offers) all.set(o.id, o);
  }
  assert.equal(all.size, 277);
  assert.equal([...all.keys()].filter((id) => fresh.has(id)).length, 85);
  assert.deepEqual([1, 2, 3].map((n) => [...all.values()].filter((o) => o.level === n).length), [71, 114, 92]);
  // The fee alone covers value. Even the best trader, hot demand and all perks cannot buy it back for more.
  p.sets = Object.fromEntries(SETS.map((s) => [s.id, true]));
  for (const [id, o] of all) {
    const d = ITEMS[id];
    assert.ok(!d.issue && !d.map && !d.story && d.rarity <= 3 && (d.type === 'junk' || d.type === 'valuable'), id);
    assert.equal(o.level, d.rarity);
    assert.ok(o.fee >= d.value && o.fee % 50 === 0);
    assert.ok(sellPrice(newItem(id), p) < o.fee);
    assert.ok(Math.ceil(Math.ceil(d.value * 0.5) * 1.35) * 1.09 + 1 < o.fee, id);
  }
});

test('a stored piece or an earlier delivery opens a collection, with all level and region rules enforced', () => {
  const p = setup(1, 0), s = SETS.find((s) => s.id === 'tide_morning');
  const [cup, basket, tea] = s.items;
  assert.deepEqual(salvageOffers(p), []);
  const bag = newItem('bp_day');
  assert.ok(autoPlace(bag.g, newItem(cup)) && autoPlace(p.stash, bag));
  assert.ok(!salvageOffer(p, cup));
  assert.equal(salvageOffer(p, basket).kind, 'set');
  const [pay] = netCatch(p, makeRng(21));
  refuses(p, tea, pay.u, 'level');
  p.stash.items = [];
  refuses(p, basket, pay.u, 'need');
  p.sets = { [s.id]: [cup] };
  p.hideout.net = 2;
  assert.ok(exchangeCatch(p, tea, pay.u).ok);
  assert.equal(stashCount(p, tea), 1);
  assert.ok(!salvageOffer(p, tea));
  p.sets[s.id] = true;
  assert.ok(!salvageOffer(p, basket));
  p.sets = { tide_two17: ['x_t_comet'] };
  for (const id of ['x_t_heart', 'x_t_droplet', 'x_t_crimson', 'g_t_sport_flag', 'ar_kestrel', 'toString', '__proto__', null]) refuses(p, id, pay.u, 'need');
});

test('the one piece a collection still lacks may be legendary or belong to one shore: full net, whole value, never a 幻', () => {
  let legends = 0, bound = 0;
  for (const s of SETS) for (const id of s.items) {
    const d = ITEMS[id], rest = s.items.filter((x) => x !== id);
    if (d.rarity <= 3 && !d.map) continue;
    const p = setup(3, 0), [pay] = netCatch(p, makeRng(31));
    p.credits = d.value + 1000;
    p.sets = { [s.id]: rest.slice(1) };
    const both = [d, ITEMS[rest[0]]].every((x) => hard(x) && x.rarity <= 5);
    assert.equal(!!salvageOffer(p, id), both, 'two are missing: ' + id);
    p.sets = { [s.id]: rest };
    const o = salvageOffer(p, id);
    if (d.rarity > 5 || (d.type !== 'valuable' && d.type !== 'junk')) { assert.equal(o, null, id); continue; }
    if (d.rarity === 5) legends++;
    if (d.map) bound++;
    assert.ok(o.kind === 'set' && o.left === 1 && o.level === 3 && o.fee >= d.value, id);
    assert.ok(Math.ceil(Math.ceil(d.value * 0.5) * 1.35) * 1.09 + 1 < o.fee, id);
    p.hideout.net = 2; refuses(p, id, pay.u, 'level'); p.hideout.net = 3;
    assert.ok(exchangeCatch(p, id, pay.u).ok, id);
    assert.equal(stashCount(p, id), 1);
    assert.equal(salvageOffer(p, id), null);
  }
  assert.deepEqual([legends, bound > 0], [15, true]);
});

test('two pieces of that kind can be had one after the other, a third or an ordinary one closes the way', () => {
  const rarest = (s) => s.items.filter((id) => hard(ITEMS[id]) && ITEMS[id].rarity <= 5).sort((a, b) => !!ITEMS[b].map - !!ITEMS[a].map || ITEMS[b].rarity - ITEMS[a].rarity);
  const pairs = SETS.filter((s) => rarest(s).length >= 2 && s.items.length > 3);
  for (const [id, two] of [['bridge', 'g_sextant,g_siglamp'], ['tide_relay', 'g_t_sport_flag,g_t_sport_medal']]) assert.ok(pairs.some((s) => s.id === id && two.split(',').every((x) => s.items.includes(x))), id);
  for (const s of pairs) {
    const [a, b] = rarest(s), rest = s.items.filter((id) => id !== a && id !== b);
    const p = setup(3, 0), tray = [...netCatch(p, makeRng(31)), ...netCatch(p, makeRng(32))];
    p.credits = 400000;
    p.sets = { [s.id]: rest.slice(1) };
    assert.equal(salvageOffer(p, a), null, s.id + ': three are missing');
    p.sets = { [s.id]: rest };
    assert.equal(salvageOffer(p, a).left, 2);
    assert.ok(exchangeCatch(p, a, salvageChoices(p, a)[0].u).ok, a);
    assert.equal(salvageOffer(p, b).left, 1);
    assert.ok(exchangeCatch(p, b, salvageChoices(p, b)[0].u).ok, b);
    assert.ok(tray.length > 1);
  }
});

test('the bar of gold for the largest safe pouch: only as the last thing missing, at the level that may build it', () => {
  const costs = Object.values(MODULES).flatMap((m) => m.levels.flatMap((l) => l.items.map(([id, n]) => [id, n])));
  for (const [id, n] of costs) assert.ok(ITEMS[id].rarity <= 4 || (n === 1 && ITEMS[id].type === 'valuable'), id + ': nobody could supply more than one');
  const p = setup(3, 0), next = MODULES.safe.levels[2], gold = 'v_goldbar', [pay] = netCatch(p, makeRng(31));
  p.hideout.safe = 2; p.level = next.minLevel; p.credits = 500000;
  assert.equal(salvageOffer(p, gold), null, 'the other thing is missing too');
  autoPlace(p.stash, newItem('v_fogvial'));
  const o = salvageOffer(p, gold);
  assert.deepEqual([o.kind, o.source, o.left, o.level, o.fee >= ITEMS[gold].value], ['build', 'safe', 1, 3, true]);
  p.level = next.minLevel - 1; assert.equal(salvageOffer(p, gold), null); p.level = next.minLevel;
  p.hideout.net = 2; refuses(p, gold, pay.u, 'level'); p.hideout.net = 3;
  assert.ok(exchangeCatch(p, gold, pay.u).ok);
  assert.equal(salvageOffer(p, gold), null);
  assert.ok(upgradeCheck(p, 'safe').ok);
});

test('one exact catch and the quoted fee buy one shortage, the saved result can be crafted', () => {
  const p = setup();
  assert.equal(giveItems(p.stash, 'g_t_hard_spring'), 0);
  const [keep, pay] = netCatch(p, makeRng(29)), cr = p.credits;
  const o = salvageOffer(p, target);
  assert.equal(o.left, 1);
  assert.equal(craftCheck(p, 'r_t_kit_reedkey').code, 'short');
  assert.deepEqual(exchangeCatch(p, target, pay.u), { ok: true, code: 'ok', id: target, used: pay.id, fee: o.fee });
  assert.deepEqual(p.hideout.tray, [keep]);
  assert.ok(!collect(p, pay.u).ok);
  refuses(p, target, keep.u, 'need');
  const q = reload(p);
  assert.ok(inDex(q, target));
  assert.equal(q.credits, cr - o.fee);
  assert.equal(stashCount(q, target), 1);
  assert.ok(craft(q, 'r_t_kit_reedkey').ok);
  assert.equal(stashCount(q, target), 0);
  assert.equal(stashCount(q, 'kit_t_reedkey'), 1);
  refuses(q, target, pay.u, 'gone');
  assert.ok(collect(q, keep.u).ok);
});

test('refusals including a full stash, reused uid, stale recipe, issued item and interrupted raid spend nothing', () => {
  const p = setup(), it = newItem('j_tape'), fee = salvageOffer(p, target).fee;
  p.hideout.tray = [it];
  assert.deepEqual(salvageChoices(p, 'j_tape'), []);
  p.credits = fee - 1;
  refuses(p, target, it.u, 'short');
  p.credits = fee;
  p.inRaid = true; refuses(p, target, it.u, 'away'); p.inRaid = false;
  p.hideout.bench = 0; refuses(p, target, it.u, 'need'); p.hideout.bench = 3;
  p.hideout.net = 0; refuses(p, target, it.u, 'need'); p.hideout.net = 3;
  it.issued = true; refuses(p, target, it.u, 'gone'); delete it.issued;
  p.hideout.tray.push({ ...it }); refuses(p, target, it.u, 'gone'); p.hideout.tray.pop();
  p.stash = makeGrid(1, 1, 'stash');
  assert.ok(autoPlace(p.stash, newItem('j_tape')));
  refuses(p, target, it.u, 'full');
  p.stash = makeGrid(6, 8, 'stash');
  assert.ok(exchangeCatch(p, target, it.u).ok);
  assert.equal(p.credits, 0);
});

test('two missing units can be taken in two exchanges, then the shortage disappears', () => {
  const p = setup(), id = 'j_bolts';
  p.hideout.tray = [newItem('j_tape'), newItem('j_wires'), newItem('v_lighter')];
  for (const n of [1, 2]) {
    assert.ok(exchangeCatch(p, id, p.hideout.tray[0].u).ok);
    assert.equal(stashCount(p, id), n);
  }
  assert.ok(!salvageOffer(p, id));
  assert.equal(p.hideout.tray.length, 1);
  assert.ok(collect(p, p.hideout.tray[0].u).ok);
  assert.equal(stashCount(p, id), 2);
  assert.equal(stashCount(p, 'v_lighter'), 1);
});

test('a material already waiting in the tray can be collected, with no need for a second catch and a fee', () => {
  const p = setup(), it = newItem('j_wires'), pay = newItem('v_radio');
  p.hideout.tray = [pay, it];
  assert.deepEqual(salvageChoices(p, it.id), []);
  refuses(p, it.id, pay.u, 'gone');
  const cr = p.credits;
  assert.ok(collect(p, it.u).ok);
  assert.equal(p.credits, cr);
  assert.deepEqual(p.hideout.tray, [pay]);
});
