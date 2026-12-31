// node --test tests/reserve.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { G } from '../js/core/state.js';
import { newProfile, emptyLoadout } from '../js/game/profile.js';
import { newItem, def, magOf, issuedRounds } from '../js/game/itemutil.js';
import { autoPlace, allItems, countItem, makeGrid, unloadRounds } from '../js/game/inventory.js';
import { __invTest } from '../js/ui/invui.js';
import { Actor } from '../js/raid/actor.js';
import { healPick } from '../js/raid/player.js';
import { helpers } from '../js/ui/bodyui.js';
import { shopOffers } from '../js/game/profile.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { CALIBER_NAMES } from '../js/data/items.js';
import { reserves, packReserve, preferRound, roundShop } from '../js/ui/reserve.js';

const FM = 'a556_fmj', AP = 'a556_ap', OTHER = 'a9_fmj';
const ammo = (id, n, issued = false) => newItem(id, { n, issued });
const rifle = () => newItem('ar_kestrel', { ld: { a: FM, n: 0 } });
function setup(mode) {
  const s = new __invTest.Session(mode), profile = G.profile = newProfile();
  const inv = profile.loadout = emptyLoadout();
  profile.stash = makeGrid(10, 20, 'stash');
  inv.primary = rifle(); inv.secondary = rifle();
  const p = new Actor({ kind: 'player', faction: 'runner', x: 0, y: 0, inv });
  p.giveBody();
  if (mode === 'raid') s.raid = { player: p, t: 0, emitNoise() {}, onInventoryChanged() {}, dropItem() { assert.fail('unexpected ground drop'); } };
  return { s, p, g: inv.primary, inv, stash: profile.stash };
}
function put(g, it) { assert.ok(autoPlace(g, it)); return it; }

test('linked search groups spares, never other calibers, magazines or the opposite mode', () => {
  const { s, g, inv, stash } = setup('hub');
  put(stash, ammo(AP, 18)); put(stash, ammo(AP, 10, true)); put(stash, ammo(OTHER, 4));
  put(inv.pockets, ammo(FM, 12)); put(inv.pouch, ammo(AP, 4));
  inv.secondary.ld.n = 10;
  assert.deepEqual(reserves(s, g), [{ id: FM, bag: 12, stock: 0 }, { id: AP, bag: 4, stock: 28 }]);
  assert.equal(packReserve(s, g, OTHER), 0);
  assert.equal(packReserve(s, rifle(), AP), 0);
  assert.equal(preferRound(s, g, AP), false);
  const field = setup('raid');
  put(field.stash, ammo(AP, 9));
  assert.deepEqual(reserves(field.s, field.g), []);
  assert.equal(packReserve(field.s, field.g, AP), 0);
});

test('the route to the shop shows a real offer and never reserves, pays for or unlocks it', () => {
  for (const veteran of [false, true]) {
    const p = newProfile();
    if (veteran) {
      p.level = 17; p.credits = 100000;
      p.trust = Object.fromEntries(TRADER_IDS.map(k => [k, 50000000]));
    }
    const snapshot = JSON.stringify(p);
    for (const cal of Object.keys(CALIBER_NAMES)) {
      const o = roundShop(p, cal);
      assert.ok(o && o.n > 0 && o.price > 0, cal);
      assert.equal(o.def.caliber, cal);
      const list = shopOffers(JSON.parse(snapshot), o.trader);
      const match = list.find(x => x.key === o.key && x.id === o.id);
      assert.deepEqual([match.price, match.n, match.left, match.locked], [o.price, o.n, Infinity, o.locked]);
      if (veteran || cal === '556') assert.equal(o.locked, false);
      if (!veteran && cal === '127') assert.equal(o.locked, true);
    }
    assert.equal(JSON.stringify(p), snapshot);
    assert.equal(roundShop(p, 'unknown'), null);
  }
});

test('one magazine at a time from stash, issued first, no spending or free conversion', () => {
  const { s, g, inv, stash } = setup('hub');
  put(stash, ammo(AP, 47)); put(stash, ammo(AP, 11, true));
  const budget = G.profile.credits;
  assert.ok(Number.isFinite(budget));
  const cap = magOf(g);
  assert.equal(packReserve(s, g, AP), cap);
  assert.equal(countItem([stash], AP), 58 - cap);
  assert.equal(allItems([inv.pockets]).find(it => it.issued).n, 11);
  assert.equal(packReserve(s, g, AP), 58 - cap);
  assert.equal(packReserve(s, g, AP), 0);
  assert.equal(stash.items.length, 0);
  assert.equal(countItem([inv.pockets], AP), 58);
  assert.equal(g.ld.n, 0);
  assert.equal(G.profile.credits, budget);
});

test('partial stacks leave the remainder in the stash and never spill into a pouch', () => {
  const { s, g, inv, stash } = setup('hub');
  inv.pockets = makeGrid(1, 1, 'pockets');
  put(inv.pockets, ammo(AP, def(AP).stack - 2));
  put(stash, ammo(AP, 10)); put(stash, ammo(AP, 3, true));
  const pouch = JSON.stringify(inv.pouch);
  assert.equal(packReserve(s, g, AP), 2);
  assert.equal(packReserve(s, g, AP), 0);
  assert.equal(countItem([stash], AP), 11);
  assert.equal(stash.items.find(e => e.it.issued).it.n, 3);
  assert.equal(JSON.stringify(inv.pouch), pouch);
});

test('a field choice belongs to one gun, loads only when empty and falls back without creating rounds', () => {
  const { s, p, g, inv } = setup('raid'), other = inv.secondary;
  put(inv.pockets, ammo(AP, 4, true)); put(inv.pockets, ammo(FM, 49)); put(inv.pockets, ammo(OTHER, 1));
  assert.ok(!preferRound(s, g, OTHER));
  assert.ok(!preferRound(s, rifle(), AP));
  assert.ok(preferRound(s, g, AP));
  assert.equal(p.feed(s.raid, other, 1), 1); assert.equal(other.ld.a, FM);
  g.ld.n = 7;
  assert.equal(p.feed(s.raid, g, 1), 1);
  assert.equal(g.ld.a, FM); assert.equal(g.ld.n, 8);
  assert.equal(unloadRounds(g).n, 8);
  assert.equal(p.feed(s.raid, g, Infinity), 4);
  assert.equal(g.ld.a, AP); assert.equal(issuedRounds(g), 4);
  assert.ok(unloadRounds(g).issued);
  assert.equal(p.feed(s.raid, g, Infinity), magOf(g));
  assert.equal(g.ld.a, FM);
  assert.equal(countItem([inv.pockets], FM) + g.ld.n + other.ld.n, 48);
  assert.ok(preferRound(s, g, ''));
  assert.ok(!p.roundChoice.has(g));
  assert.equal(preferRound(s, g, AP), false);
  p.dead = true; assert.ok(!preferRound(s, g, FM));
  assert.ok(!('roundChoice' in g));
});

test('a reload that has to empty the magazine itself takes the chosen load, not the most plentiful', () => {
  const TR = 'a556_tr';
  for (const chosen of [true, false]) {
    const { s, p, g, inv } = setup('raid');
    put(inv.pockets, ammo(AP, 30)); put(inv.pockets, ammo(TR, 50));
    g.ld = { a: FM, n: 5 };
    if (chosen) assert.ok(preferRound(s, g, AP));
    p.feed(s.raid, g, Infinity);
    assert.deepEqual([g.ld.a, g.ld.n], [chosen ? AP : TR, magOf(g)]);
    assert.equal(countItem([inv.pockets], FM), 5);
    assert.equal(countItem([inv.pockets], AP) + countItem([inv.pockets], TR), 80 - magOf(g));
  }
  const { s, p, g, inv } = setup('raid');                 // while its own rounds last, the magazine is only topped up
  put(inv.pockets, ammo(AP, 30)); put(inv.pockets, ammo(FM, 3));
  assert.ok(preferRound(s, g, AP));
  g.ld = { a: FM, n: 5 };
  p.feed(s.raid, g, Infinity);
  assert.deepEqual([g.ld.a, g.ld.n], [FM, 8]);
});

test('what is in the gun gives way only to more rounds, and a gun loaded round by round is filled up with the new kind', () => {
  const TR = 'a556_tr';
  {
    const { s, p, g, inv } = setup('raid');                 // 3 chosen rounds are no reason to put 29 others away: the full stack is
    put(inv.pockets, ammo(AP, 3)); put(inv.pockets, ammo(TR, 50));
    g.ld = { a: FM, n: magOf(g) - 1 };
    assert.ok(preferRound(s, g, AP));
    assert.equal(p.nextRound(g), TR);
    assert.equal(p.feed(s.raid, g, Infinity), magOf(g));
    assert.deepEqual([g.ld.a, g.ld.n, countItem([inv.pockets], FM)], [TR, magOf(g), magOf(g) - 1]);
  }
  {
    const { s, p, g, inv } = setup('raid');                 // nothing to gain: nothing happens, and he is told at once
    put(inv.pockets, ammo(AP, 3));
    g.ld = { a: FM, n: magOf(g) - 1 };
    p.weapons[p.wi] = g;
    const said = [];
    p.hint = (raid, msg) => said.push(msg);
    assert.equal(p.startReload(s.raid), false);
    assert.equal(p.feed(s.raid, g, Infinity), -1);
    assert.deepEqual([g.ld.a, g.ld.n, countItem([inv.pockets], AP)], [FM, magOf(g) - 1, 3]);
    assert.match(said.join(), /増えない/);
  }
  const { s, p, inv } = setup('raid'), gun = newItem('sg_mule');
  p.weapons[p.wi] = gun; gun.ld = { a: 'a12_buck', n: 4 };
  put(inv.pockets, newItem('a12_slug', { n: 10 }));
  assert.ok(p.startReload(s.raid));
  assert.ok(p.reload.one > 0);
  const { total, next, one } = p.reload;
  assert.ok(Math.abs(total - (next - one) - one * magOf(gun)) < 1e-9);          // time for the whole tube, not for the two missing ones
  for (let i = 0; i < 20 && p.reload; i++) { p.reload.t = p.reload.next; p.feedOne(s.raid); }
  assert.deepEqual([gun.ld.a, gun.ld.n], ['a12_slug', magOf(gun)]);
  assert.deepEqual([countItem([inv.pockets], 'a12_slug'), countItem([inv.pockets], 'a12_buck')], [10 - magOf(gun), 4]);
});

test('aid shortcut respects urgency, selects the same dose in the body view and ignores empty hands', () => {
  const { p, inv, s } = setup('raid');
  const ordinary = put(inv.pockets, newItem('bandage'));
  const chosen = put(inv.pouch, newItem('bandage'));
  const stop = put(inv.pockets, newItem('hemostat'));
  p.aidChoice = chosen;
  assert.equal(healPick(p), null);
  p.body.light.armL = 30;
  const both = it => {
    assert.equal(healPick(p).it, it);
    const rows = helpers(p, p.carriedGrids().map(grid => ({ grid, where: grid.k }))).use;
    assert.equal(rows[0].it, it);
    assert.equal(rows[0].grid, s.locate(it).grid);
  };
  both(chosen);
  p.body.heavy.armR = 1;
  both(stop);
  p.body.heavy.armR = 0;
  inv.pouch.items = []; s.changed();
  assert.equal(p.aidChoice, null);
  both(ordinary);
});
