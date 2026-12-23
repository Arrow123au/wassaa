// 潮の記憶 — the things that can be done after a successful raid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BARTER } from '../js/data/barter.js';
import { DIVE_BY_ID } from '../js/data/dives.js';
import { ITEMS } from '../js/data/items.js';
import { TIDE } from '../js/data/tide.js';
import { BROKER, TRADER_IDS } from '../js/data/traders.js';
import { dexAdd, dexCode, dexNote, handIn, inDex, perksOf, SETS, setState, setStates } from '../js/game/dex.js';
import { craft, craftCheck, RECIPES, unlockedRecipes } from '../js/game/hideout.js';
import { autoPlace, countItem } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { giveItems, migrate, newProfile, sellPrice } from '../js/game/profile.js';
import { barterUses } from '../js/game/shop.js';
import { dexRows, dexTally } from '../js/ui/dexui.js';
import { usesOf } from '../js/ui/itemfacts.js';
import { sourcesOf } from '../js/ui/itemui.js';
import { NEWS, newsDue } from '../js/ui/news.js';

const tide = new Set(TIDE.map((d) => d.id));
const sets = SETS.filter((s) => s.id.startsWith('tide_'));
const recipes = RECIPES.filter((r) => r.id.startsWith('r_t_'));
const counts = { weapon: 120, gear: 270, ammo: 56, part: 324, med: 68, food: 108, throw: 42, tool: 30, goods: 482 };
const query = (sub = '', rest = {}) => ({ type: 'tide', sub, own: '', rar: 0, q: '', ...rest });
const reload = (p) => migrate(JSON.parse(JSON.stringify(p)));
const empty = () => {
  const p = newProfile();
  p.stash.items.length = 0;
  p.dex = '';
  return p;
};

test('the chapter filters partition the 1,500 additions without counting the three regional views twice', () => {
  const p = empty(), seen = new Set();
  dexAdd(p, [...tide, 'v_watch', 'bandage']);
  const t = dexTally(p, query());
  assert.deepEqual([t.have, t.of, t.tide.all], [1502, 3240, [1500, 1500]]);
  assert.deepEqual(t.localRar[6], [48, 48]);
  for (const [sub, n] of Object.entries(counts)) {
    const rows = dexRows(p, query(sub));
    assert.deepEqual(t.tide[sub], [n, n]);
    assert.equal(rows.length, n, sub);
    for (const { d, known } of rows) {
      assert.ok(known && !seen.has(d.id), d.id);
      seen.add(d.id);
    }
  }
  assert.deepEqual(seen, tide);
  for (const [sub, n] of [['port', 33], ['refinery', 33], ['shipyard', 34]]) {
    const rows = dexRows(p, query(sub));
    assert.equal(rows.length, n);
    assert.ok(rows.every(({ d }) => d.map === sub && tide.has(d.id)));
    assert.deepEqual(t.tide[sub], [n, n]);
    assert.deepEqual(dexTally(p, query(sub)).localRar[6], [16, 16]);
  }
});

test('a regional name is hidden before recovery, then searchable after a save, including the ownership filter', () => {
  const p = empty(), id = 'x_t_comet', q = ITEMS[id].name;
  const ids = (a, criteria) => dexRows(a, query('port', criteria)).map((r) => r.d.id);
  assert.deepEqual(ids(p, { q }), []);
  assert.deepEqual(ids(p, { rar: 6, own: 'yes' }), []);
  assert.equal(ids(p, { rar: 6, own: 'no' }).length, 16);
  dexAdd(p, [id, 'x_t_heart', 'x_t_droplet', 'v_watch']);
  const back = reload(p);
  assert.deepEqual(ids(back, { q, rar: 6, own: 'yes' }), [id]);
  assert.equal(ids(back, { rar: 6, own: 'no' }).length, 15);
  assert.deepEqual(dexTally(back, query('port')).localRar[6], [1, 16]);
  assert.deepEqual(dexTally(back, query()).localRar[6], [3, 48]);
});

test('each trader added two collections, three of the twelve are for discoveries from investigations', () => {
  assert.equal(SETS.length, 38);
  assert.equal(sets.length, 12);
  for (const trader of TRADER_IDS) assert.equal(sets.filter((s) => s.by === trader).length, 2, trader);
  assert.equal(sets.filter((s) => s.items.every((id) => DIVE_BY_ID[id])).length, 3);
  for (const s of sets) {
    const rare = !!DIVE_BY_ID[s.items[0]];
    for (const id of s.items) {
      assert.ok(tide.has(id), id);
      assert.equal(ITEMS[id].rarity === 6, rare, s.id);
      assert.equal(!!DIVE_BY_ID[id], rare);
    }
    for (const [id] of s.reward.items) assert.ok(tide.has(id) && ITEMS[id].rarity !== 6, id);
  }
});

test('collection totals include bags, ignore issued stock and follow a partial hand-in immediately', () => {
  const p = empty(), s = sets.find((x) => x.id === 'tide_morning'), [i, j] = s.items;
  const bag = newItem('bp_day'), issued = newItem(i);
  issued.issued = true;
  assert.ok(autoPlace(p.stash, bag) && autoPlace(bag.g, newItem(j)) && autoPlace(p.stash, issued));
  const state = (o) => {
    const snapshot = setStates(o);
    assert.deepEqual(snapshot, SETS.map((a) => setState(o, a.id)));
    return snapshot.find((st) => st.set.id === s.id);
  };
  assert.deepEqual(state(p).items.filter((u) => u.have).map((u) => u.id), [j]);
  assert.equal(handIn(p, s.id).n, 1);
  assert.equal(state(p).ready, false);
  assert.equal(state(reload(p)).given, 1);
  assert.equal(countItem([p.stash], i), 1);
  assert.equal(countItem([p.stash], j), 0);
});

test('every new collection pays out once, and its reward, perks and discoveries survive a reload', () => {
  for (const s of sets) {
    const p = empty(), before = p.credits;
    for (const id of s.items) assert.equal(giveItems(p.stash, id), 0, id);
    dexNote(p, [p.stash]);
    const r = handIn(p, s.id);
    assert.deepEqual([r.ok, r.done, r.n], [true, true, s.items.length], s.id);
    const back = reload(p);
    assert.equal(setState(back, s.id).done, true);
    assert.deepEqual(perksOf(back), s.reward.perk);
    assert.equal(handIn(back, s.id).ok, false);
    assert.equal(back.credits, before + s.reward.cr);
    for (const id of s.items) {
      assert.equal(countItem([back.stash], id), 0);
      assert.ok(inDex(back, id), id);
    }
    for (const [id, n] of s.reward.items) {
      assert.equal(countItem([back.stash], id), n);
      assert.ok(inDex(back, id), id);
    }
  }
});

test('workbench levels, inputs and outputs agree with the item cards and barter table', () => {
  const p = empty(), of = (t) => recipes.map((r) => ITEMS[r.out[0]]).filter((d) => d.type === t);
  assert.deepEqual([0, 1, 2, 3].map((lv) => { p.hideout.bench = lv; return unlockedRecipes(p).length; }), [0, 11, 25, 37]);
  assert.equal(recipes.length, 26);
  assert.equal(new Set(recipes.map((r) => r.out[0])).size, 26);
  assert.deepEqual(['med', 'throw', 'part', 'tool'].map((k) => of(k).length), [8, 7, 8, 3]);
  assert.equal(new Set(of('throw').map((d) => d.kind)).size, 7);
  assert.equal(new Set(of('part').map((d) => d.slot)).size, 8);
  for (const r of recipes) {
    const id = r.out[0];
    assert.ok(tide.has(id));
    assert.ok(sourcesOf(id).some((l) => l.kind === 'craft' && l.id === r.id), id);
    for (const [i, n] of r.in) {
      assert.ok(tide.has(i) && barterUses(i).length, i);
      assert.ok(sourcesOf(i).some((l) => l.kind === 'find'), i);
      assert.ok(usesOf(p, i).some((l) => l.kind === 'craft' && l.id === r.id && l.n === n), i);
    }
  }
});

test('26 crafts work at the required level and cannot be cashed in for profit even with every sell perk', () => {
  for (const r of recipes) {
    const p = empty(), [id, n] = r.out;
    p.hideout.bench = r.bench - 1;
    p.credits = r.fee;
    for (const [i, count] of r.in) assert.equal(giveItems(p.stash, i, count), 0);
    const before = JSON.stringify(p);
    assert.equal(craft(p, r.id).code, 'locked');
    assert.equal(JSON.stringify(p), before);
    p.hideout.bench++;
    p.credits--;
    assert.equal(craft(p, r.id).code, 'short');
    p.credits++;
    const cost = r.in.reduce((a, [i, count]) => a + sellPrice(newItem(i)) * count, r.fee);
    assert.equal(craftCheck(p, r.id).ok, true);
    assert.equal(craft(p, r.id).ok, true, id);
    assert.equal(p.credits, 0);
    assert.equal(countItem([p.stash], id), n);
    assert.ok(inDex(p, id));
    for (const [i] of r.in) assert.equal(countItem([p.stash], i), 0, i);
    p.sets = Object.fromEntries(SETS.map((s) => [s.id, true]));
    assert.ok(!BROKER.hotCats.includes(ITEMS[id].cat) && !BROKER.hotPool.some((o) => o.id === id), id);
    assert.ok(sellPrice(newItem(id), p) * n < cost, id);
  }
});

test('a 0.8 player keeps old progress, receives accurate chapter news once and can discover a new item', () => {
  const p = empty(), old = SETS[0];
  p.stats.raids = 51;
  p.sets = { [old.id]: [old.items[0]] };
  p.flags.news = '0.8';
  p.dex = dexCode('v_watch') + dexCode(old.items[0]);
  const back = reload(p);
  assert.equal(newsDue(back), true);
  assert.equal(setState(back, old.id).given, 1);
  assert.equal(NEWS.id, '0.9');
  const text = NEWS.rows.map(([, v]) => v).join('');
  for (const word of [tide.size.toLocaleString('ja-JP') + '点', '銃' + counts.weapon + '点', '装備' + counts.gear + '点',
    Object.keys(DIVE_BY_ID).length + '点', sets.length + '組', BARTER.length + '通り']) assert.ok(text.includes(word), word);
  back.flags.news = NEWS.id;
  dexAdd(back, ['x_t_comet']);
  const again = reload(back);
  assert.equal(newsDue(again), false);
  for (const id of [old.items[0], 'v_watch', 'x_t_comet']) assert.ok(inDex(again, id));
});
