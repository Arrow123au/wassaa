// node --test tests/pouch.test.mjs — the price of not making it out
import test from 'node:test';
import assert from 'node:assert/strict';
import { XP } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { RELICS, PASS } from '../js/data/cat/atoll.js';
import { fitPart, stripPart } from '../js/game/gun.js';
import { ensureHideout } from '../js/game/hideout.js';
import { depart, spendPass } from '../js/game/intel.js';
import { allowedIn, autoPlace, autoPlaceAny, canPlace, countItem, findSpace, loadRounds, makeGrid, mergeStack, moveUnits,
  removeItem, sortGrid, splitStack, stacksWith, unloadRounds } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { applyRaidResult, emptyLoadout, migrate, newProfile, recoverInterruptedRaid, sell, sellPrice } from '../js/game/profile.js';
import { partyRaid } from '../js/net/coraid.js';
import { Raid } from '../js/raid/raid.js';
import { __invTest } from '../js/ui/invui.js';
import { partOptions } from '../js/ui/modui.js';

const put = (g, it) => { assert.equal(autoPlace(g, it), true, it.id); return it; };
function runner(safe = 0) {
  const p = newProfile();
  Object.assign(p.flags, { tutorial: false, map: 'port', shop: 7 });
  p.xp = XP.levels[16]; p.level = 17; p.stats.raids = 30;
  p.loadout = emptyLoadout();
  p.hideout.safe = safe; ensureHideout(p);
  return p;
}
function start(p, map = 'cape', seat = null) {
  const pays = !seat;
  if (map === 'atoll' && pays) put(p.stash, newItem(PASS));
  const next = depart(p, { map, pays });
  const r = seat === null ? new Raid({ ...next, seed: 11, profile: p, inv: p.loadout })
    : partyRaid(p, { map, seed: 11, party: 4, seat }, {}, true);
  assert.equal(r.map.id, map);
  spendPass(p);
  return r;
}
function end(p, r, state) {
  r.onInventoryChanged(); r.end(state);
  assert.equal(r.result.state, state);
  applyRaidResult(p, r.result, { net: false });
  assert.equal(p.inRaid, null);
}
function refuses(g, it) {
  const before = JSON.stringify([g, it]);
  assert.equal(allowedIn(g, it), false);
  assert.equal(canPlace(g, it, 0, 0), false);
  assert.equal(findSpace(g, it), null);
  assert.equal(autoPlace(g, it), false);
  assert.equal(JSON.stringify([g, it]), before, it.id + ' neither moved nor merged');
}

test('all four harder maps require extraction even for a single find in an otherwise empty 4×3 safe', () => {
  for (const map of ['refinery', 'shipyard', 'cape', 'atoll']) {
    const p = runner(3), { pouch, pockets } = p.loadout;
    const key = put(pockets, newItem('key_vault'));
    const r = start(p, map);
    assert.equal(p.flags.map, 'port', 'actual destination wins over the saved tab');
    assert.deepEqual([pouch.w, pouch.h], [4, 3]);
    for (const id of ['v_drive', 'v_goldbar', 'x_t_comet', PASS, 'key_vault', 'bandage', 'pistol_hound']) refuses(pouch, newItem(id));
    assert.ok(removeItem(pockets, key)); put(pouch, key);
    const other = put(pockets, newItem(key.id));
    refuses(pouch, other);
    assert.equal(r.foundLoot().lostValue, r.foundLoot().value, 'moving the original key does not secure the second');
    const loot = newItem('v_fogvial');
    assert.equal(autoPlaceAny([pouch, pockets], loot), pockets);
    const startCR = p.credits;
    end(p, r, map === 'cape' || map === 'shipyard' ? 'dead' : 'mia');
    assert.deepEqual(p.loadout.pouch.items.map(e => e.it.u), [key.u]);
    assert.equal(sell(p, loot, p.loadout.pouch).ok, false);
    assert.equal(p.credits, startCR);
    put(p.loadout.pouch, newItem('v_watch'));    // in the hub again
  }
});

test('the kit includes worn equipment and bag contents, never later finds in the same bag or a copy with the same uid', () => {
  const p = runner(3), { pouch } = p.loadout;
  const cap = p.loadout.helmet = newItem('helm_cap');
  const bag = p.loadout.backpack = newItem('bp_sling');
  bag.g.k = 'bp';
  const medicine = put(bag.g, newItem('bandage'));
  const kit = JSON.stringify(p.loadout);
  const r = start(p);
  assert.equal(JSON.stringify(p.loadout), kit, 'no new fields in the serialised kit');
  const find = put(bag.g, newItem(medicine.id));
  assert.deepEqual(sortGrid(bag.g), []);
  refuses(pouch, find);
  refuses(pouch, structuredClone(medicine));
  p.loadout.helmet = null;
  put(pouch, cap);
  assert.ok(removeItem(bag.g, medicine));
  put(pouch, medicine);
  const later = put(bag.g, newItem('v_drive'));
  refuses(pouch, later);
  end(p, r, 'extracted');
  assert.ok(removeItem(bag.g, later));
  put(pouch, later);
  const next = start(p, 'shipyard');
  assert.ok(removeItem(pouch, later));
  put(pouch, later);          // what came home is now part of a new kit
  end(p, next, 'dead');
  assert.deepEqual(p.loadout.pouch.items.map(e => e.it.u), [cap.u, medicine.u, later.u]);
});

test('no catalogue entry can enter as a find at any safe level, including the two intermediate upgrades', () => {
  for (const safe of [0, 1, 2, 3]) {
    const p = runner(safe), r = start(p, 'refinery'), { pouch } = p.loadout;
    assert.deepEqual([pouch.w, pouch.h], [[2, 2], [3, 2], [3, 3], [4, 3]][safe]);
    for (const id in ITEMS) {
      const it = newItem(id);
      assert.equal(allowedIn(pouch, it), false, id);
      assert.equal(autoPlace(pouch, it), false, id);
    }
    assert.equal(pouch.items.length, 0);
    end(p, r, 'dead');
  }
});

test('a survivor gets the normal price, and the same safe takes finds on the next raid in the port', () => {
  const p = runner(), { pouch, pockets } = p.loadout;
  const r = start(p, 'refinery'), it = put(pockets, newItem('v_drive')), price = sellPrice(it, p);
  refuses(pouch, it);
  end(p, r, 'extracted');
  assert.equal(sell(p, it, pockets).price, price);
  assert.ok(price > 0);
  const port = start(p, 'port');
  const prize = put(pouch, newItem('x_t_comet'));
  end(p, port, 'dead');
  assert.equal(p.loadout.pouch.items[0].it.u, prize.u);
  assert.ok(sell(p, prize, p.loadout.pouch).price > 0);
  for (const id of ['ar_kestrel', 'vest_plate', ...RELICS.map(it => it.id)]) refuses(p.loadout.pouch, newItem(id));
});

test('no topping up a brought stack with finds, even via the bag, a split, sorting or a partial move', () => {
  const p = runner(3), { pouch, pockets } = p.loadout;
  const id = 'a9_fmj', own = put(pouch, newItem(id, { n: 21 }));
  const r = start(p), found = put(pockets, newItem(id, { n: 15 }));
  refuses(pouch, found);
  assert.equal(stacksWith(own, found), false);
  assert.equal(mergeStack(own, found), 15);
  assert.equal(moveUnits(pockets, found, 6, [pouch]), 0);
  assert.equal(found.n, 15);
  const half = splitStack(found, 3, newItem);
  refuses(pouch, half);
  assert.equal(mergeStack(found, half), 0);
  const part = put(pockets, splitStack(own, 7, newItem));
  assert.equal(pockets.items.length, 2, 'no laundering in the pocket');
  assert.equal(moveUnits(pockets, part, 5, [pouch]), 5);
  assert.equal(moveUnits(pockets, part, 2, [pouch]), 2);
  assert.deepEqual(sortGrid(pouch), []);
  assert.equal(countItem([pouch], id), 21);
  end(p, r, 'mia');
  assert.equal(countItem([p.loadout.pouch], id), 21);
  assert.equal(stacksWith(own, found), true, 'no persistent split in the hub');
  assert.equal(stacksWith(own, newItem(id, { issued: true })), false);
});

test('a carried sidearm cannot hide a found part or loaded rounds, or have them fitted in the safe', () => {
  const p = runner(3), { pouch, pockets } = p.loadout, grids = [pockets, pouch];
  const w = put(pouch, newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 5 }, p: { mz: 'mz_s_oilcan' } }));
  const r = start(p), spare = put(pockets, newItem('mz_s_oilcan'));
  const loose = makeGrid(3, 1), ammo = put(loose, newItem('a9_fmj', { n: 3 }));
  assert.equal(fitPart(w, spare, pockets, grids, { raid: true }).ok, false);
  assert.equal(loadRounds(w, [loose], ammo.id, 2), 0);
  assert.equal(w.ld.n, 5);
  assert.equal(ammo.n, 3);
  assert.ok(removeItem(pouch, w)); put(pockets, w);
  assert.ok(fitPart(w, spare, pockets, grids, { raid: true }).ok);
  refuses(pouch, w);                          // even another of the same model
  const original = pockets.items.find(e => e.it.id === spare.id).it;
  assert.ok(allowedIn(pouch, original));
  assert.ok(fitPart(w, original, pockets, grids, { raid: true }).ok);
  assert.ok(allowedIn(pouch, w));
  assert.ok(stripPart(w, 'mz', grids, { raid: true }).ok);
  assert.equal(loadRounds(w, [loose], ammo.id, 2), 2);
  refuses(pouch, w);
  const mixed = unloadRounds(w);
  assert.equal(mixed.n, 7); refuses(pouch, mixed);
  assert.ok(removeItem(pockets, w)); put(pouch, w);
  end(p, r, 'dead');
  assert.equal(w.ld.n, 0); assert.equal(w.p, undefined);
});

test('a found weapon keeps its identity even when loaded and stripped of the player’s own supplies', () => {
  const p = runner(3), { pouch, pockets } = p.loadout;
  const part = put(pockets, newItem('mz_s_burlap'));
  const stack = put(pockets, newItem('a9_fmj', { n: 6 }));
  const r = start(p), w = newItem('pistol_hound');
  assert.equal(loadRounds(w, [pockets], stack.id, 4), 4);
  assert.equal(fitPart(w, part, pockets, [pouch], { raid: true }).ok, true);
  refuses(pouch, w);
  assert.equal(stripPart(w, 'mz', [pouch], { raid: true }).ok, true);
  put(pouch, unloadRounds(w));
  refuses(pouch, w);
  end(p, r, 'mia');
  assert.equal(countItem([pouch], stack.id), 4);
  assert.equal(countItem([pouch], part.id), 1);
});

test('an aborted change does not relabel a found attachment or discard a brought one', () => {
  const p = runner(3), { pouch, pockets } = p.loadout;
  const own = put(pockets, newItem('mz_s_oilcan'));
  const w = put(pouch, newItem('pistol_hound'));
  const r = start(p);
  assert.ok(removeItem(pouch, w));
  const found = put(pockets, newItem('mz_s_burlap'));
  assert.ok(fitPart(w, found, pockets, [pouch], { raid: true }).ok);
  assert.equal(fitPart(w, own, pockets, [pouch], { raid: true }).ok, true);
  assert.equal(allowedIn(pouch, w), true);
  assert.equal(stripPart(w, 'mz', [], { raid: true }).ok, false);
  assert.equal(w.p.mz, own.id);
  assert.equal(allowedIn(pouch, w), true);
  const loose = pockets.items.find(e => e.it.id === found.id).it;
  refuses(pouch, loose);
  assert.ok(fitPart(w, loose, pockets, [pouch], { raid: true }).ok);
  assert.equal(stripPart(w, 'mz', [pouch], { raid: true }).ok, false);
  assert.equal(w.p.mz, found.id); refuses(pouch, w);
  assert.ok(stripPart(w, 'mz', [pockets], { raid: true }).ok);
  put(pouch, w);
  end(p, r, 'dead');
  assert.equal(pouch.items.length, 1);
});

test('only carried gear survives an interruption in danger; quiet recovery restores the original kit', () => {
  const p = runner(), { pockets, pouch } = p.loadout;
  const k = put(pouch, newItem('key_vault')), r = start(p, 'shipyard');
  const value = put(pockets, newItem('v_drive'));
  refuses(pouch, value);
  r.onInventoryChanged();
  const json = JSON.stringify(p);
  for (const danger of [false, true]) {
    const saved = migrate(JSON.parse(json));
    assert.equal(recoverInterruptedRaid(saved, { danger }), danger ? 'mia' : 'restored');
    assert.deepEqual(saved.loadout.pouch.items.map(e => e.it.u), [k.u]);
    assert.equal(saved.loadout.pockets.items.length, 0);
    put(saved.loadout.pouch, newItem('v_watch'));
  }
  assert.equal(recoverInterruptedRaid(p), 'restored');
  put(p.loadout.pouch, newItem('v_watch'));
});

test('first-raid protection in an unlocked district never pays out a second copy of a split stack', () => {
  for (const closed of [false, true]) {
    let p = runner();
    p.flags.tutorial = true;   // a profile with the shield still active
    const { pockets, pouch } = p.loadout, id = 'a9_fmj';
    const own = put(pockets, newItem(id, { n: 10 }));
    const total = () => countItem([p.stash, p.loadout.pockets, p.loadout.pouch], id);
    const before = total(), r = start(p, 'cape', 1);
    put(pouch, splitStack(own, 3, newItem));
    r.onInventoryChanged();
    put(pockets, newItem(id, { n: 8 }));
    r.onInventoryChanged();
    assert.equal(r.picked[id], 8, 'the raid still records the pickup');
    if (closed) {
      p = migrate(JSON.parse(JSON.stringify(p)));
      assert.equal(recoverInterruptedRaid(p, { danger: true }), 'protected');
    } else end(p, r, 'dead');
    assert.equal(total(), before);
    assert.equal(countItem([p.loadout.pouch], id), 0, 'the whole original stack was restored in the pockets');
  }
});

test('each person has a separate safe, including a guest without the atoll pass; no preview changes the hub', () => {
  const p = runner(), q = runner();
  assert.ok(partyRaid(p, { map: 'cape', seed: 11, party: 2, seat: 1, trial: true }));
  const myKey = put(p.loadout.pouch, newItem('key_vault'));
  const a = start(p, 'atoll', 0), b = start(q, 'atoll', 3);
  for (const x of [p, q]) refuses(x.loadout.pouch, newItem('v_drive'));
  refuses(q.loadout.pouch, myKey);
  end(p, a, 'mia');
  put(p.loadout.pouch, newItem('v_drive'));
  refuses(q.loadout.pouch, newItem('v_watch'));
  end(q, b, 'dead');
  assert.equal(q.loadout.pouch.items.length, 0);
});

// Both the loose original and a same-model replacement count as one part each.
// With insurance the original must not come back a second time on the returned gun.
const silencer = 'mz_s_oilcan';
function insuredKit({ spare, holder, map = 'cape' } = {}) {
  const p = runner(3), { pockets, pouch } = p.loadout;
  p.flags.ins = true; p.credits = 1e6;
  const w = p.loadout.secondary = newItem('pistol_hound', { p: { mz: silencer } });
  if (spare) put(pouch, newItem(silencer));
  const second = holder && put(pouch, newItem('pistol_hound'));
  const r = start(p, map, 1);
  assert.ok(p.inRaid.ins.includes(w.u));
  return { p, w, r, pockets, pouch, second };
}
function swapAndKeep({ w, r, pockets, pouch }) {
  const replacement = put(pockets, newItem(silencer));
  assert.ok(fitPart(w, replacement, pockets, [pouch], { raid: true }).ok);
  assert.equal(moveUnits(pockets, pockets.items[0].it, 1, [pouch]), 1);
  r.onInventoryChanged();
}
function insurance({ p, r, second }, state) {
  if (state === 'interrupted') {
    p = migrate(JSON.parse(JSON.stringify(p)));
    assert.equal(recoverInterruptedRaid(p, { danger: true }), 'mia');
  } else {
    r.end(state);
    applyRaidResult(p, r.result, { net: false, rng: { chance: () => true, range: a => a } });
  }
  const gun = p.returns[0].items.find(it => it.id === 'pistol_hound');
  assert.ok(gun, 'the gun itself still comes back');
  if (second) assert.equal(p.loadout.pouch.items.find(e => e.it.u === second.u).it.p.mz, silencer);
  else assert.equal(countItem([p.loadout.pouch], silencer), 1);
  return gun.p?.mz;
}

test('insurance cannot turn a same-model replacement into a second copy of a part kept safe', () => {
  for (const state of ['mia', 'dead', 'interrupted']) {
    const swapped = insuredKit();
    swapAndKeep(swapped);
    assert.equal(insurance(swapped, state), undefined, state);
    const spare = insuredKit({ spare: true });
    assert.equal(insurance(spare, state), silencer, 'a second copy brought from home is legitimate');
  }
});

test('an interrupted raid counts a carried part kept on another pistol, and leaves port finds alone', () => {
  const kit = insuredKit({ holder: true });
  swapAndKeep(kit);
  const loose = kit.pouch.items.find(e => e.it.id === silencer).it;
  assert.ok(fitPart(kit.second, loose, kit.pouch, [], { raid: true }).ok);
  kit.r.onInventoryChanged();
  assert.equal(insurance(kit, 'interrupted'), undefined);

  // In port a loose find is still protected, independently of the original on the gun.
  const port = insuredKit({ map: 'port' });
  put(port.pouch, newItem(silencer));
  port.r.onInventoryChanged();
  assert.equal(insurance(port, 'interrupted'), silencer);
});

test('the bench offers the brought part for a gun in the safe, wherever a found one of the same kind lies', () => {
  const p = runner(3), { pouch, pockets } = p.loadout;
  const w = put(pouch, newItem('pistol_hound')), own = put(pockets, newItem(silencer)), r = start(p, 'refinery');
  const bag = makeGrid(3, 3, 'bp'), found = put(bag, newItem(silencer));
  const [one, ...more] = partOptions(w, 'mz', [bag, pockets, pouch]);
  assert.ok(!more.length && one.it === own && one.grid === pockets && one.n === 2);
  assert.ok(fitPart(w, one.it, one.grid, [bag, pockets, pouch], { raid: true }).ok);
  assert.ok(removeItem(pouch, w));
  assert.equal(partOptions(w, 'mz', [bag, pockets])[0].it, found, 'in the hand it takes any');
  r.end('dead');
});

/** An open box beside a player whose pockets are full. */
function session(r, type = 'container') {
  const s = new __invTest.Session('raid'), g = makeGrid(6, 6, 'loot'), said = [];
  r.looting = { type, grid: g, obj: { grid: g, total: 0 } };
  Object.assign(s, { raid: r, loot: r.looting, msg: t => said.push(t) });
  while (autoPlace(r.player.inv.pockets, newItem('bandage')));
  return { s, g, said };
}

test('a sidearm that no longer goes back into the safe says where it went', () => {
  for (const [map, finds] of [['port', true], ['cape', false], ['cape', true]]) {
    const p = runner(3), inv = p.loadout;
    const worn = inv.secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 3 } }), spare = put(inv.pouch, newItem('pistol_hound'));
    const r = start(p, map), { s, g, said } = session(r), loose = makeGrid(1, 1);
    if (finds) { put(loose, newItem('a9_fmj', { n: 4 })); assert.equal(loadRounds(worn, [loose], 'a9_fmj', 4), 4); }
    assert.ok(s.equipTo(spare, s.locate(spare), 'secondary'));
    const boxed = map === 'cape' && finds;
    assert.equal(g.items.some(e => e.it === worn), boxed);
    assert.equal(inv.pouch.items.some(e => e.it === worn), !boxed);
    assert.deepEqual(said, boxed ? ['ハウンド E9 を箱に置いた'] : []);
  }
});

test('found rounds that stay out of a brought stack with room in it: the reason, not 「no room」', () => {
  const take = { quick: (s, it) => s.quickMove(it), all: s => s.takeMany(false), rounds: s => s.takeRounds() };
  for (const [name, go] of Object.entries(take)) for (const map of ['port', 'cape']) {
    const p = runner(), inv = p.loadout;
    inv.secondary = newItem('pistol_hound');
    const own = put(inv.pockets, newItem('a9_fmj', { n: 5 })), r = start(p, map), { s, g, said } = session(r, 'corpse');
    go(s, put(g, newItem('a9_fmj', { n: 9 })));
    assert.equal(own.n, map === 'port' ? 14 : 5, name);
    if (map === 'cape') assert.deepEqual(said, ['持ち込んだ物と戦利品は別々にしまう'], name);
    own.n = def(own).stack; said.length = 0;
    if (map === 'cape') { go(s, g.items[0].it); assert.ok(said.length === 1 && !said[0].includes('別々'), name + ': the stack is full'); }
  }
});
