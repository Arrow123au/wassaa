// A fallen enemy is searched: what he wears is in sight, his bags are opened one after the other, and everything lies where it lay.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SEARCH } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { autoPlace, makeGrid } from '../js/game/inventory.js';
import { itemSize, itemValue, newItem } from '../js/game/itemutil.js';
import { fixBagKind, newProfile } from '../js/game/profile.js';
import { bodyOf, cargo, carriedOff, current, frisk, friskFirst, hide, knownOf, progress, spotOf, stepTime } from '../js/raid/frisk.js';
import { remains, wasWorn, wornInstead } from '../js/raid/remains.js';
import { Raid } from '../js/raid/raid.js';
import { DESTINATIONS, MAPS } from '../js/data/maps.js';

function dead(extra = {}) {
  const rig = newItem('rig_chest'), backpack = newItem('bp_day'), pockets = makeGrid(4, 1, 'pockets');
  fixBagKind('rig', rig); fixBagKind('backpack', backpack);
  autoPlace(pockets, newItem('bandage')); autoPlace(rig.g, newItem('a556_tr', { n: 40 })); autoPlace(rig.g, newItem('v_watch'));
  autoPlace(backpack.g, newItem('medkit')); autoPlace(backpack.g, newItem('pistol_hound')); autoPlace(backpack.g, newItem('v_ring'));
  const inv = { primary: newItem('ar_kestrel'), secondary: null, armor: newItem('vest_plate'), helmet: newItem('helm_combat'), aux: null, rig, backpack, pockets, ...extra };
  const was = new Map([['pockets', inv.pockets], ['rig', inv.rig?.g], ['backpack', inv.backpack?.g]].flatMap(([k, g]) => (g ? g.items.map((e) => [e.it, { k, x: e.x, y: e.y, r: e.it.r ? 1 : 0 }]) : [])));
  const grid = remains(inv);
  return { inv, grid, was, b: bodyOf(grid) };
}
const raidOf = (top = false) => ({ player: { feels: () => 0, sneaking: false, sk: { quiet: { top: false }, search: { top, hush: 0 } } }, met: [], noise: 0, meet(id) { this.met.push(id); }, emitNoise() { this.noise++; } });
const known = ({ grid, b }) => grid.items.slice(0, knownOf(b)).map((e) => e.it);

test('what he wears is in sight, what is in his bags is not, and every thing lies in the cell where he had it', () => {
  const d = dead(), on = [d.inv.primary, d.inv.armor, d.inv.helmet, d.inv.rig, d.inv.backpack];
  assert.deepEqual(new Set(known(d)), new Set(on));
  assert.deepEqual(d.b.bags.map((q) => q.key), ['pockets', 'rig', 'backpack', 'loose']);
  for (const [it, at] of d.was) { const s = spotOf(d.b, it); assert.deepEqual([s.bag, s.x, s.y, it.r ? 1 : 0], [at.k, at.x, at.y, at.r], it.id); }
  // the rounds he was issued, and anything else, lie on nothing and stick out of nothing
  const cells = new Set();
  for (const { it } of d.grid.items) {
    if (on.includes(it)) continue;
    const s = spotOf(d.b, it), bag = d.b.bags.find((q) => q.key === s.bag), [w, h] = itemSize(it);
    assert.ok(s.x + w <= bag.w && s.y + h <= bag.h, it.id);
    for (let y = s.y; y < s.y + h; y++) for (let x = s.x; x < s.x + w; x++) { const k = [s.bag, x, y].join(); assert.ok(!cells.has(k), k); cells.add(k); }
  }
  assert.ok(d.grid.items.some((e) => e.it.issued), 'two reloads for his rifle');
});

test('bag after bag is opened and laid open piece by piece, in the time the cells take, until nothing is left', () => {
  const d = dead(), r = raidOf(), heard = [], steps = [];
  clearAll();
  const off = on('frisk', (e) => heard.push([e.bag.key, e.it?.id || '', e.done]));
  let t = 0, last = 0;
  for (; t < 60 && !d.b.searched; t += 0.05) { const n = heard.length, want = stepTime(d.b); frisk(r, d.b, { x: 0, y: 0 }, 0.05); if (heard.length > n) { steps.push([t + 0.05 - last, want]); last = t + 0.05; } }
  off();
  assert.ok(d.b.searched && heard.at(-1)[2] && heard.filter((e) => e[2]).length === 1);
  assert.equal(known(d).length, d.grid.items.length);
  const order = [...new Set(heard.map((e) => e[0]))];
  assert.deepEqual(order, ['pockets', 'rig', 'backpack']);
  for (const k of order) assert.equal(heard.find((e) => e[0] === k)[1], '', 'first it is opened: ' + k);
  for (const [took, want] of steps) assert.ok(took >= want - 1e-6 && took < want + 0.11, took + ' for ' + want);
  assert.equal(r.met.length, d.b.orig.size);
  assert.equal(progress(d.b), 1);
  assert.ok(SEARCH.bag.pockets < SEARCH.bag.backpack && t > 4 && t < 12, t);
});

test('the player says which bag comes next; an empty one is opened and done; things keep coming in rows', () => {
  const d = dead(), r = raidOf();
  assert.equal(current(d.b).key, 'pockets');
  assert.ok(friskFirst(d.b, 'backpack') && !friskFirst(d.b, 'backpack') && !friskFirst(d.b, 'nothing'));
  while (!d.b.bags[2].open || current(d.b)?.key === 'backpack') frisk(r, d.b, { x: 0, y: 0 }, 0.1);
  const seen = known(d);
  assert.ok(d.inv.backpack.g.items.length === 0 && [...d.was].every(([it, at]) => seen.includes(it) === (at.k === 'backpack')));
  assert.equal(current(d.b).key, 'pockets', 'then he goes on where he was');
  const e = dead({ pockets: makeGrid(4, 1, 'pockets') }), q = raidOf();
  frisk(q, e.b, { x: 0, y: 0 }, SEARCH.bag.pockets + 0.01);
  assert.ok(e.b.bags[0].open && current(e.b).key === 'rig' && !q.met.length);
});

test('somebody else takes things meanwhile, the player puts some there: the search still comes to its end', () => {
  const d = dead(), r = raidOf();
  for (let i = 0; i < 12; i++) frisk(r, d.b, { x: 0, y: 0 }, 0.1);
  const gone = d.grid.items.findIndex((e) => d.b.spots.get(e.it)?.bag === 'backpack');
  d.grid.items.splice(gone, 1);
  const mine = newItem('v_docs');
  autoPlace(d.grid, mine);
  assert.ok(known(d).includes(mine), 'what I put there I know');
  assert.equal(spotOf(d.b, mine).bag, 'loose');
  let n = 0;
  while (!d.b.searched && n++ < 400) frisk(r, d.b, { x: 0, y: 0 }, 0.1);
  assert.ok(d.b.searched && n < 200);
});

test('a bag goes with all that is in it', () => {
  const d = dead(), r = raidOf(), load = cargo(d.grid, d.inv.backpack);
  assert.deepEqual(new Set(load.map((e) => e.it)), new Set([...d.b.spots].filter(([, s]) => s.bag === 'backpack').map(([it]) => it)));
  assert.equal(cargo(d.grid, d.inv.primary), null);
  assert.equal(cargo(makeGrid(4, 4), d.inv.backpack), null);
  d.grid.items = d.grid.items.filter((e) => !load.some((q) => q.it === e.it));
  carriedOff(r, d.grid, load.map((e) => e.it));
  assert.equal(r.met.length, load.length);
  while (!d.b.searched) frisk(r, d.b, { x: 0, y: 0 }, 0.1);
  assert.equal(known(d).length, d.grid.items.length);
});

test('in a raid: an enemy falls, the player opens his bags, and with the last level of 探し物 the dearest thing comes first', () => {
  for (const top of [false, true]) {
    clearAll();
    const p = newProfile('t'), raid = new Raid({ mapDef: MAPS.port, seed: 5, profile: p, inv: p.loadout });
    const a = raid.enemies.find((e) => e && !e.dead && e.inv.backpack) || raid.enemies.find(Boolean);
    raid.kill(a, raid.player);
    const b = bodyOf(a.loot);
    assert.ok(b && !b.searched);
    raid.player.x = a.x; raid.player.y = a.y;
    if (top) raid.player.sk = { ...raid.player.sk, search: { ...raid.player.sk.search, top: true } };
    raid.openLoot({ type: 'corpse', obj: a, grid: a.loot, name: 'x' });
    const all = a.loot.items.filter((e) => b.orig.has(e.it.u)).map((e) => e.it), first = [];
    const off = on('frisk', (e) => { if (e.it) first.push(e.it); });
    for (let i = 0; i < 900 && !b.searched; i++) raid.updateLooting(1 / 30);
    off();
    assert.ok(b.searched && first.length === all.length, first.length + ' of ' + all.length);
    if (top) assert.equal(itemValue(first[0]), Math.max(...all.map(itemValue)));
  }
});

test('a piece in the place of one that he wore is worn, in sight, and covers nothing', () => {
  const d = dead(), old = d.inv.primary, it = newItem('ar_kestrel'), had = new Map(d.b.spots);
  d.grid.items.splice(d.grid.items.findIndex((e) => e.it === old), 1);
  wornInstead(d.grid, old, it);
  assert.ok(autoPlace(d.grid, it) || d.grid.h++ && autoPlace(d.grid, it));
  hide(d.grid, it);
  assert.ok(wasWorn(d.grid, it) && d.b.worn.primary === it && known(d).includes(it) && !d.b.spots.has(it) && !d.b.orig.has(it.u));
  for (const [k, v] of had) assert.deepEqual(d.b.spots.get(k), v);
});

test('a thing that was turned since does not go back to where it lay, for it would cover its neighbours', () => {
  const d = dead(), r = raidOf();
  while (!d.b.searched) frisk(r, d.b, { x: 0, y: 0 }, 9);
  const e = d.grid.items.find((q) => q.it.id === 'pistol_hound'), was = spotOf(d.b, e.it).bag;
  if (e.it.r) delete e.it.r; else e.it.r = 1;
  const r0 = e.it.r, s = spotOf(d.b, e.it);
  assert.deepEqual([was, s.bag, e.it.r], ['backpack', 'loose', r0]);
  if (e.it.r) delete e.it.r; else e.it.r = 1;
  assert.deepEqual([spotOf(d.b, e.it).bag, d.b.bags.at(-1).used.filter(Boolean).length], ['loose', 2], 'and its first place beside the bags is free again');
});

test('a bag that is gone is not opened any more, and a lid under the hands is not begun anew', () => {
  const d = dead(), r = raidOf(), bag = d.inv.backpack, load = cargo(d.grid, bag);
  frisk(r, d.b, { x: 0, y: 0 }, SEARCH.bag.pockets * 0.8);
  const t = d.b.searchT;
  assert.ok(t > 0 && !friskFirst(d.b, 'pockets') && d.b.searchT === t);
  d.grid.items = d.grid.items.filter((e) => e.it !== bag && !load.some((q) => q.it === e.it));
  carriedOff(r, d.grid, load.map((q) => q.it), bag);
  const opened = []; clearAll(); const off = on('frisk', (e) => { if (!e.it) opened.push(e.bag.key); });
  for (let i = 0; i < 60 && !d.b.searched; i++) frisk(r, d.b, { x: 0, y: 0 }, 9);
  off();
  assert.deepEqual([d.b.searched, opened], [true, ['pockets', 'rig']]);
});
