// The six traders (js/game/shop.js): trust, a stock that changes with the raids, prices without a loop, barter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { BARTER } from '../js/data/barter.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { LOCK_BY_ID } from '../js/data/locks.js';
import { SETS } from '../js/data/sets.js';
import { RARE_MARKUP, TRADERS, TRADER_IDS, TRUST } from '../js/data/traders.js';
import { countItem } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { applyRaidResult, beginRaid, buy, giveItems, isHotItem, migrate, newProfile, sell, sellPrice, shopOffers } from '../js/game/profile.js';
import { addTrust, barter, barterOf, barterUses, mendShop, nextTrust, priceAt, shopRound, traderStock, trustLevel } from '../js/game/shop.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
function someone(level = 1, trust = 0, round = 0) {
  const p = newProfile();
  p.stash.items = []; p.flags.tutorial = false; p.level = level; p.flags.demand = round;
  for (const id of TRADER_IDS) if (trust) p.trust[id] = trust;
  return p;
}
const raid = (p, time = 400, seed = 3) => { beginRaid(p); return applyRaidResult(p, { state: 'extracted', xp: 0, kills: {}, time, seed }, { net: false }); };

test('trust rises with the turnover and the level, whichever way the goods go', () => {
  const p = someone();
  for (const id of TRADER_IDS) assert.equal(trustLevel(p, id), 1);
  assert.equal(addTrust(p, 'yoichi', TRUST[1].cr), 0, 'the level is missing');
  assert.deepEqual(nextTrust(p, 'yoichi'), { level: 2, cr: 0, lv: TRUST[1].lv, of: TRUST[1].cr });
  p.level = TRUST[1].lv;
  assert.equal(trustLevel(p, 'yoichi'), 2);
  assert.equal(trustLevel(p, 'nagi'), 1, 'each for himself');
  p.level = 30;
  assert.equal(addTrust(p, 'yoichi', TRUST[2].cr), 3);
  assert.equal(addTrust(p, 'yoichi', TRUST[3].cr), 4);
  assert.equal(nextTrust(p, 'yoichi'), null);
  assert.equal(addTrust(p, 'nobody', 1e6), 0);
  // buying and selling both count, with the trader the goods go to
  const q = someone();
  q.credits = 1e5;
  const med = shopOffers(q, 'nagi').find((o) => !o.locked && o.left > 0);
  assert.ok(buy(q, med).ok);
  assert.equal(q.trust.nagi, med.price);
  giveItems(q.stash, 'v_watch', 1);
  const it = q.stash.items.find((e) => e.it.id === 'v_watch').it, r = sell(q, it, q.stash);
  assert.ok(r.ok && q.trust[r.trader] >= r.price);
});

test('the stock: something from everybody, right after the start too, and only what may be shown', () => {
  for (let seed = 1; seed <= 40; seed++) for (const id of TRADER_IDS) {
    const p = someone();
    p.flags.shop = seed;
    const list = shopOffers(p, id);
    assert.ok(list.filter((o) => !o.locked).length >= 6, id + ' has ' + list.length);
    assert.equal(new Set(list.map((o) => o.id)).size, list.length, id + ': nothing twice');
    for (const o of list) {
      assert.ok(o.def && !o.def.issue && o.price > 0 && o.n >= 1 && o.left >= 0, id + '/' + o.id);
      assert.ok(o.def.rarity < 6, 'a 幻 item is never for sale: ' + o.id);
      assert.equal(o.trader, id);
    }
  }
  for (const [lv, trust] of [[1, 0], [4, 5e4], [9, 3e5], [20, 1e6]]) for (let round = 0; round < 25; round++) {
    const q = someone(lv, trust, round);
    for (const id of TRADER_IDS) {
      const max = TRUST[trustLevel(q, id) - 1].rar[1];
      for (const o of traderStock(q, id)) {
        if (!o.find && o.max !== Infinity) assert.ok(o.def.rarity <= max, id + ' ' + o.id + ' rarity ' + o.def.rarity + ' at trust ' + trustLevel(q, id));
        const lock = o.def.lock && LOCK_BY_ID[o.def.lock];
        if (lock) assert.ok((MAPS[lock.map].minLevel || 1) <= lv, 'a key to a map he cannot go to: ' + o.id);
      }
    }
  }
});

test('every row of a rotating stock brings what it says, at every trust; the new rounds are none that are always there', () => {
  const rounds = new Set();
  for (const [lv, t] of TRUST.entries()) for (let round = 0; round < 60; round++) {
    const p = someone(20, 0, round);
    for (const id of TRADER_IDS) if (t.cr) p.trust[id] = t.cr;
    for (const id of TRADER_IDS) {
      const { rota, base } = TRADERS[id], list = traderStock(p, id).filter((o) => o.max !== Infinity && !o.find);
      const want = rota.filter((r) => r[2] <= lv + 1).reduce((n, r) => n + r[1], 0);
      assert.equal(list.length, want, id + ' at trust ' + (lv + 1) + ', round ' + round);
      const always = new Set(base.map((o) => o.id));
      for (const o of list) assert.ok(!always.has(o.id), id + ': ' + o.id + ' is always there');
      if (id === 'yoichi') for (const o of list) if (o.def.type === 'ammo') rounds.add(o.id);
    }
  }
  // sooner or later every kind of rounds is on his counter
  const all = Object.values(ITEMS).filter((d) => d.type === 'ammo' && d.rarity < 6 && !d.issue && !TRADERS.yoichi.base.some((o) => o.id === d.id));
  assert.ok(rounds.size > all.length * 0.9, rounds.size + ' of ' + all.length + ' kinds of rounds');
});

test('within a round nothing moves, and what is sold out stays sold out; a raid of two minutes brings new goods', () => {
  const p = someone(5, 6e4);
  p.credits = 1e7;
  const show = () => TRADER_IDS.map((id) => traderStock(p, id).map((o) => o.key + ':' + o.left).join(' ')).join('|');
  const before = show();
  p.level = 9;
  addTrust(p, 'yoichi', 1e6);
  assert.equal(show(), before, 'more trust brings new goods with the next round, it does not reroll these');
  assert.equal(JSON.stringify(clone(p)) && show(), before);
  const o = traderStock(p, 'yoichi').find((x) => x.max === 1 && !x.locked);
  assert.ok(buy(p, o).ok);
  const again = traderStock(p, 'yoichi').find((x) => x.key === o.key);
  assert.equal(again.left, 0);
  assert.equal(buy(p, again).ok, false);
  // saved and loaded it is still sold
  const q = migrate(clone(p));
  assert.equal(traderStock(q, 'yoichi').find((x) => x.key === o.key).left, 0);
  // a minute at the gate changes nothing, a real raid does
  const held = show();
  raid(p, 60);
  assert.equal(show(), held);
  raid(p, 300);
  assert.notEqual(show(), held);
  assert.equal(shopRound(p), 1);
  assert.ok(Object.keys(p.shop.sold).length === 0);
});

test('nobody gets rich by carrying goods from one counter to the next', () => {
  // the best case for the player: highest trust, a wanted item, every lasting bonus on the selling price
  const sets = Object.fromEntries(SETS.filter((s) => s.reward.perk && s.reward.perk.sell).map((s) => [s.id, true]));
  assert.ok(Object.keys(sets).length > 0);
  let closest = 0;
  for (const [lv, trust] of [[1, 0], [30, 5e6]]) for (let round = 0; round < 40; round++) {
    const p = someone(lv, trust, round);
    p.sets = sets;
    for (const id of TRADER_IDS) for (const o of shopOffers(p, id)) {
      const it = newItem(o.id, { n: o.n }), back = sellPrice(it, p);
      closest = Math.max(closest, back / o.price);
      assert.ok(back < o.price, o.id + ' costs ' + o.price + ' and brings ' + back + (isHotItem(p, o.id) ? ' (wanted)' : ''));
    }
  }
  assert.ok(closest > 0.3 && closest < 0.95, 'closest ' + closest);
  assert.ok(priceAt(someone(30, 5e6), 'yoichi', 'smg_wasp') < priceAt(someone(), 'yoichi', 'smg_wasp'), 'trust pays');
});

test('barter: nobody asks for more than one legendary thing, and only for something legendary', () => {
  for (const b of BARTER) {
    const top = b.give.reduce((n, [id, k]) => n + (ITEMS[id].rarity === 5 ? k : 0), 0);
    assert.ok(top <= (ITEMS[b.get[0]].rarity === 5 ? 1 : 0), b.id);
  }
});

test('barter: cheaper than buying, but nothing to earn a living with', () => {
  assert.ok(BARTER.length > 60);
  assert.equal(new Set(BARTER.map((b) => b.id)).size, BARTER.length);
  for (const b of BARTER) {
    assert.ok(TRADERS[b.by] && ITEMS[b.get[0]] && b.lv >= 1 && b.lv <= 4 && b.give.length >= 1 && b.give.length <= 4, b.id);
    const d = ITEMS[b.get[0]], n = b.get[1] || 1;
    assert.ok(d.rarity < 6 && !d.issue, b.id);
    const give = b.give.reduce((s, [id, k]) => { assert.ok(ITEMS[id] && ['valuable', 'junk'].includes(ITEMS[id].type) && id !== d.id, b.id + ' ' + id); return s + ITEMS[id].value * k; }, 0);
    const price = d.value * n * TRUST[b.lv - 1].mul * RARE_MARKUP[d.rarity - 1];
    assert.ok(give / price > 0.74 && give / price < 0.98, b.id + ' ' + (give / price).toFixed(2) + ' of what he asks');
    // buying the goods as cheaply as possible and selling what one gets for them as well as possible still costs money
    const back = sellPrice(newItem(d.id, { n }), null) * 1.35 * 1.1, cost = give * TRUST.at(-1).mul;
    assert.ok(back < cost, b.id + ': ' + back + ' for ' + cost);
  }
  for (const id of TRADER_IDS) if (id !== 'minato') assert.ok(BARTER.some((b) => b.by === id && b.lv === 1), id + ' has something for a stranger');
  const friend = someone(30, 5e6);
  for (const id of TRADER_IDS) assert.ok(barterOf(friend, id).every((o) => !o.locked), id);
  const some = BARTER[0].give[0][0];
  assert.ok(barterUses(some).includes(BARTER[0]));
  assert.deepEqual(barterUses('nothing'), []);
});

test('a swap takes the goods from the stash, once or as often as the row says, and all or nothing', () => {
  const b = BARTER.find((x) => x.lv === 1 && x.give.length > 1 && x.max === 2), p = someone();
  assert.equal(barter(p, b.id).ok, false);
  for (const [id, n] of b.give) giveItems(p.stash, id, n);
  // free-issue goods and bags with something in them are not taken
  const q = clone(p);
  q.stash.items[0].it.issued = true;
  assert.equal(barter(q, b.id).ok, false);
  const r = barter(p, b.id);
  assert.ok(r.ok, r.msg);
  assert.equal(countItem([p.stash], b.get[0]), b.get[1] || 1);
  for (const [id] of b.give) if (id !== b.get[0]) assert.equal(countItem([p.stash], id), 0);
  assert.ok(p.trust[b.by] > 0);
  for (let k = 0; k < 3; k++) for (const [id, n] of b.give) giveItems(p.stash, id, n);
  assert.ok(barter(p, b.id).ok);
  assert.equal(barter(p, b.id).ok, false, 'twice in this round');
  p.flags.demand = (p.flags.demand || 0) + 1;
  assert.ok(barter(p, b.id).ok);
  // locked, unknown, no room
  const high = BARTER.find((x) => x.lv === 3), s = someone();
  for (const [id, n] of high.give) giveItems(s.stash, id, n);
  const text = JSON.stringify(s.stash);
  assert.match(barter(s, high.id).msg, /信頼/);
  assert.equal(barter(s, 'nothing').ok, false);
  assert.equal(JSON.stringify(s.stash), text);
});

test('buying: no money, no level, no room — and then nothing at all happens', () => {
  const p = someone();
  const o = shopOffers(p, 'nagi').find((x) => !x.locked && x.left > 0);
  p.credits = o.price - 1;
  assert.equal(buy(p, o).ok, false);
  assert.deepEqual([p.credits, p.stash.items.length], [o.price - 1, 0]);
  p.credits = 1e6;
  for (let y = 0; y < p.stash.h; y++) for (let x = 0; x < p.stash.w; x++) p.stash.items.push({ it: newItem('v_watch'), x, y, r: 0 });
  assert.equal(buy(p, o).msg, '倉庫に空きがない');
  assert.equal(p.credits, 1e6);
  assert.equal(traderStock(p, 'nagi').find((x) => x.key === o.key)?.left ?? 1, o.left === Infinity ? 1 : o.left);
  // a price or a number that is not one
  for (const bad of [{ ...o, price: NaN }, { ...o, price: -5 }, { ...o, n: 0 }]) assert.equal(buy(p, bad).ok, false);
  assert.equal(buy(p, o, 0).ok, false);
});

test('a broken entry in a save never stops anybody', () => {
  const p = someone();
  p.trust = { yoichi: 'x', nagi: -4, kanna: 1234.6, stranger: 9 }; p.shop = { round: 0, sold: null, lv: { yoichi: [9, 1], nagi: 3, nobody: [1, 1], toji: [2, 5] } };
  mendShop(p);
  assert.deepEqual(p.trust, { kanna: 1235 });
  assert.deepEqual(Object.keys(p.shop.sold), []);
  p.shop.lv = { yoichi: [9, 1], nagi: 3, nobody: [1, 1], toji: [2, 5] };
  mendShop(p);
  assert.deepEqual(p.shop.lv, { toji: [2, 5] });
  const q = migrate(clone({ ...p, trust: 7, shop: [] }));
  for (const id of TRADER_IDS) assert.ok(shopOffers(q, id).length > 5);
});

test('js/data/barter.js is what tools/mkbarter.mjs writes', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../tools/mkbarter.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('every single piece of goods is wanted by somebody', () => {
  const wanted = new Set();
  for (const b of BARTER) for (const [id] of b.give) wanted.add(id);
  for (const s of SETS) for (const id of s.items) wanted.add(id);
  const goods = Object.values(ITEMS).filter((d) => (d.type === 'valuable' || d.type === 'junk') && d.cat && d.rarity < 6 && !d.issue && !d.story && !d.casket);
  assert.ok(goods.length > 400);
  assert.deepEqual(goods.filter((d) => !wanted.has(d.id)).map((d) => d.id), []);
});
