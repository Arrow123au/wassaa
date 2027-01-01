// node --test tests/soundings.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/util.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { ITEMS } from '../js/data/items.js';
import S from '../js/data/cat/soundings.js';
import { PAGES } from '../js/data/dexpages.js';
import { pickTag, tagged } from '../js/data/pools.js';
import { ammoFor, rollContainer } from '../js/data/loot.js';
import { autoPlace, loadRounds, makeGrid } from '../js/game/inventory.js';
import { newItem, magOf } from '../js/game/itemutil.js';
import { dexAdd, dexCode, inDex } from '../js/game/dex.js';
import { dexRows, dexTally } from '../js/ui/dexui.js';
import { migrate, newProfile } from '../js/game/profile.js';
import { sourcesOf } from '../js/ui/itemui.js';
import { traderStock } from '../js/game/shop.js';
import { check } from '../tools/stockcheck.mjs';

const ids = S.map(d => d.id), scope = (sub = '', q = '') => ({ type: 'soundings', sub, rar: 0, own: '', q });
test('eight series of five, with distinct use, prices and discovery codes', () => {
  assert.equal(ids.length, 40);
  assert.deepEqual(check('soundings'), []);
  assert.deepEqual(PAGES['!022'], ids.map(dexCode));
  for (const field of ['id', 'name', 'short', 'desc']) assert.equal(new Set(S.map(d => d[field])).size, 40, field);
  assert.equal(new Set(S.map(d => d.tr).filter(Boolean)).size, 15);
  const tags = new Map();
  for (const d of S) {
    assert.equal(ITEMS[d.id], d);
    tags.set(d.icon, (tags.get(d.icon) || 0) + 1);
    assert.ok(tagged(d.type)[d.rarity - 1].includes(d.id));
    assert.ok(sourcesOf(d.id).some(r => r.kind === 'find'), d.id);
    assert.ok(sourcesOf(d.id).some(r => r.kind === 'shop'), d.id);
    assert.ok(!d.story && !d.issue && d.rarity >= 1 && d.rarity <= 5);
    if (d.type === 'rig') assert.ok(d.tier > 0 && d.grid[0] * d.grid[1] > d.w * d.h);
  }
  assert.deepEqual([...tags.values()], Array(8).fill(5));
});

test('every new coastal ticket has equal weight, with no reshuffle of existing finds or extra random draw', () => {
  const seen = new Set(), kinds = new Map();
  for (const d of S) {
    for (const tag of [d.type, d.wclass].filter(Boolean)) kinds.set('@' + tag + ':' + d.rarity, [tag, d.rarity]);
  }
  for (const [spec, [tag, rarity]] of kinds) {
    const pool = tagged(tag)[rarity - 1].filter(id => !ITEMS[id].map);
    const old = pool.filter(id => !ids.includes(id)), extra = pool.filter(id => ids.includes(id));
    const k = old.length, n = pool.length, counts = new Map();
    assert.ok(k && n > k, spec);
    // Sample the middle of every interval. These equipment types have unit weight.
    let draws = 0;
    for (let i = 0; i < k; i++) {
      assert.equal(pickTag(() => (i + 0.5) / k, spec, { map: 'atoll' }), old[i]);
      for (let j = 0; j < n; j++) {
        const u = (i + (j + 0.5) / n) / k;
        const got = pickTag(() => { draws++; return u; }, spec);
        assert.equal(got, j < k ? old[i] : extra[j - k]);
        counts.set(got, (counts.get(got) || 0) + 1);
      }
    }
    assert.equal(draws, k * n);
    for (const id of pool) assert.equal(counts.get(id), k, id);
    for (const map of ['port', 'refinery', 'shipyard', 'cape']) {
      const local = tagged(tag)[rarity - 1].flatMap(id => !ITEMS[id].map ? [id] : ITEMS[id].map === map ? [id, id, id] : []);
      const before = local.length - extra.length;
      for (const [j, id] of extra.entries()) {
        const u = (before + j + 0.5) / local.length / before;
        assert.equal(pickTag(() => u, spec, { map }), id, map);
      }
    }
    for (const id of extra) seen.add(id);
  }
  assert.deepEqual(seen, new Set(ids));
});

test('a changed crate can replay its original draw without changing the actual finds', () => {
  for (const seed of [0, 1, 0x100000000 - 0x6d2b79f5]) {
    const R = makeRng(seed);
    R();
    const back = R.checkpoint(), draws = [R(), R(), R()];
    back();
    assert.deepEqual([R(), R(), R()], draws);
  }
  const R = makeRng(4373);
  let wins = 0;
  for (let i = 0; i < 400; i++) {
    const back = R.checkpoint(), batch = {}, draw = (b) => rollContainer(i % 2 ? 'weapon' : 'locker', 1 + i % 3, R, { map: 'cape', batch: b });
    const actual = draw(batch), found = actual.map(it => it.id), next = R();
    back();
    const original = draw({ original: true }), prior = R();
    assert.ok(!original.some(it => ids.includes(it.id)));
    if (found.some(id => ids.includes(id))) { assert.ok(batch.changed); wins++; }
    if (!batch.changed) {
      assert.deepEqual(found, original.map(it => it.id));
      assert.equal(next, prior);
    }
    // Rewinding only applies to the generator. The first grid is independent.
    assert.deepEqual(actual.map(it => it.id), found);
  }
  assert.ok(wins > 0);
});

test('the 40 new items actually reach the rotating counters', () => {
  // A profile starts with a random shop seed. Exercise the two boundaries
  // and the first positive value independently. A sale in one profile must
  // never fill a gap in another profile.
  for (const seed of [0, 1, 0x7ffffffe]) {
    const p = newProfile(), want = new Set(ids);
    p.level = 30;
    p.flags.shop = seed;
    // Two careers through the same restocks. Trust 2 carries rarities 1–3,
    // trust 4 carries 2–5. Every item has to be sold at its actual tier.
    for (const turnover of [45000, 650000]) {
      p.trust = { yoichi: turnover, kanna: turnover };
      p.shop = null;
      for (let i = 0; i < 900 && want.size; i++) {
        p.flags.demand = i;
        for (const who of ['yoichi', 'kanna']) for (const o of traderStock(p, who)) {
          if (!want.has(o.id) || o.locked || !(o.left > 0 && o.price > 0)) continue;
          const d = ITEMS[o.id];
          assert.equal(who, d.type === 'weapon' ? 'yoichi' : 'kanna', o.id);
          assert.ok(turnover === 45000 ? d.rarity <= 3 : d.rarity >= 2, o.id);
          want.delete(o.id);
        }
      }
    }
    assert.deepEqual([...want], [], 'missing from shop seed ' + seed);
  }
});

test('all fifteen guns accept existing ammunition and keep their actual capacities', () => {
  for (const d of S.filter(d => d.type === 'weapon')) {
    const it = newItem(d.id), g = makeGrid(4, 2), am = ammoFor(d.caliber);
    const full = magOf(it), stack = ITEMS[am].stack;
    for (let n = 0; n < full; n += stack) assert.ok(autoPlace(g, newItem(am, { n: Math.min(stack, full - n) })));
    assert.equal(loadRounds(it, [g], am, full), d.mag, d.id);
    assert.equal(it.ld.a, am); assert.equal(it.ld.n, d.mag);
    assert.equal(g.items.length, 0);
  }
});

test('older entries remain known and a transfer keeps page 022 and its equipment', async () => {
  const p = newProfile();
  p.stats.raids = 1;
  dexAdd(p, ['bandage', 'key_atoll']);
  const next = migrate(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(dexTally(next, scope()).soundings.all, [0, 40]);
  assert.equal(dexRows(next, scope('weapon', S[0].name)).length, 0);
  assert.equal(dexAdd(next, ids).length, 40);
  assert.equal(dexAdd(next, ids).length, 0);
  next.loadout.primary = newItem(ids[0], { ld: { a: ammoFor(S[0].caliber), n: 4 } });
  next.loadout.helmet = newItem(ids[25]);
  const res = readCopy(await writeCopy(next));
  assert.ok(res.ok, res.why);
  const r = res.p, stats = dexTally(r, scope());
  assert.deepEqual(stats.soundings, { all: [40, 40], weapon: [15, 15], gear: [25, 25] });
  assert.equal(dexRows(r, scope('gear')).length, 25);
  assert.equal(dexRows(r, scope('weapon', S[0].name))[0].d.id, ids[0]);
  assert.ok(inDex(r, 'bandage') && inDex(r, 'key_atoll'));
  assert.equal(r.loadout.primary.id, ids[0]); assert.equal(r.loadout.primary.ld.n, 4);
  assert.equal(r.loadout.helmet.id, ids[25]);
});
