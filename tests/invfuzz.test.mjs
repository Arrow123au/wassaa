// Nothing is lost and nothing is copied: 20,000 random moves, turns, swaps, splits, merges, loads, unloads, fits, strips, sorts and drops
// with the session of the inventory itself (js/ui/invui.js, no DOM), at home and in a raid. After every step the multiset of things,
// rounds (also in magazines) and parts (also on guns) is what it was, free-issue goods counted apart, and every grid is sound.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { G } from '../js/core/state.js';
import { App } from '../js/core/app.js';
import { ITEMS } from '../js/data/items.js';
import { def, issuedRounds, itemSize, magOf, newItem } from '../js/game/itemutil.js';
import { autoPlace, makeGrid, stacksWith } from '../js/game/inventory.js';
import { fitPart, partFits, sockets, stripPart } from '../js/game/gun.js';
import { SLOTS, newProfile, stowLoot } from '../js/game/profile.js';
import { carryGrids, carrySelection } from '../js/game/carry.js';
import { __invTest } from '../js/ui/invui.js';

App.sfx = () => {}; App.toast = () => {}; App.save = () => {};
const { Session } = __invTest;
let seed = 1;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, int = (n) => Math.floor(rnd() * n), one = (l) => l[int(l.length)];
const by = (type, f = () => true) => Object.values(ITEMS).filter((d) => d.type === type && !d.issue && !d.missing && f(d));

/** A gun with parts and a filled magazine, some of it free issue. */
function gun(d, issued) {
  const it = newItem(d.id, issued ? { issued: true } : {}), am = one(by('ammo', (a) => a.caliber === d.caliber));
  for (const s of Object.keys(sockets(it))) { const f = by('part', (q) => q.slot === s && partFits(it, q)); if (f.length && rnd() < 0.6) (it.p || (it.p = {}))[s] = one(f).id; }
  it.ld = { a: am.id, n: 1 + int(magOf(it)) };
  if (!issued && rnd() < 0.3) it.ld.i = int(it.ld.n + 1);
  return it;
}
function goods() {
  const guns = [...by('weapon', (d) => d.slot === 'primary').slice(0, 40), ...by('weapon', (d) => d.wclass === 'pistol').slice(0, 10)], out = [];
  for (let i = 0; i < 5; i++) out.push(gun(one(guns), i === 0));
  const own = [...out];
  for (const g of own) {
    const am = by('ammo', (a) => a.caliber === def(g).caliber), parts = by('part', (q) => partFits(g, q));
    for (let i = 0; i < 3; i++) { const a = one(am); out.push(newItem(a.id, { n: 1 + int(a.stack), issued: rnd() < 0.3 })); }
    for (let i = 0; i < 4; i++) if (parts.length) out.push(newItem(one(parts).id));
    const mags = parts.filter((q) => q.slot === 'mag'); if (mags.length) out.push(newItem(one(mags).id));
  }
  for (const t of ['rig', 'rig', 'backpack', 'backpack', 'helmet', 'helmet', 'aux', 'aux', 'armor', 'armor', 'med', 'med', 'food', 'food', 'throw', 'throw', 'junk', 'junk', 'valuable', 'key']) { const d = one(by(t)); out.push(newItem(d.id, d.stack ? { n: 1 + int(d.stack), issued: rnd() < 0.2 } : {})); }
  const stack = one(by('junk', (d) => d.stack > 3).concat(by('valuable', (d) => d.stack > 3), by('throw', (d) => d.stack > 1), by('ammo')));
  for (let i = 0; i < 3; i++) out.push(newItem(stack.id, { n: 1 + int(stack.stack), issued: i === 2 }));
  return out;
}

/** Everything there is, and a look at every grid on the way: no overlap, nothing outside, no empty or overfull stack. */
function count(roots) {
  const m = new Map(), seen = new Set(), add = (id, free, n) => { if (n) { const k = id + (free ? '*' : ''); m.set(k, (m.get(k) || 0) + n); } };
  const item = (it) => {
    assert.ok(!seen.has(it), 'the same thing in two places: ' + it.id); seen.add(it);
    const d = def(it), n = it.n || 1;
    assert.ok(n >= 1 && Number.isInteger(n) && (n <= (d.stack || 1)), 'stack ' + it.id + ' ' + it.n);
    add(it.id, it.issued, n);
    if (it.ld && it.ld.n > 0) { const free = issuedRounds(it); assert.ok(it.ld.n <= magOf(it) && free >= 0 && free <= it.ld.n, 'magazine ' + JSON.stringify(it.ld)); add(it.ld.a, false, it.ld.n - free); add(it.ld.a, true, free); }
    if (it.p) for (const s in it.p) add(it.p[s], false, 1);
    if (it.g) grid(it.g);
  };
  const grid = (g) => {
    const cells = new Uint8Array(g.w * g.h);
    for (const { it, x, y } of g.items) {
      const [w, h] = itemSize(it);
      assert.ok(x >= 0 && y >= 0 && x + w <= g.w && y + h <= g.h, it.id + ' outside of ' + g.k);
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { assert.ok(!cells[j * g.w + i], it.id + ' on top of something in ' + g.k); cells[j * g.w + i] = 1; }
      item(it);
    }
  };
  for (const r of roots) if (r) (r.items ? grid : item)(r);
  return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((e) => e.join('=')).join(' ');
}

/** Where everything is, to see whether a step did anything. */
const shape = (roots) => JSON.stringify(roots, (k, v) => (k === 'u' ? undefined : v));

function world(mode) {
  const p = newProfile(), s = new Session(mode), floor = [];
  G.profile = p;
  const inv = p.loadout;
  for (const k of SLOTS) inv[k] = null;
  inv.pockets.items = []; inv.pouch.items = [];
  p.stash = makeGrid(10, 16, 'stash');
  const loot = makeGrid(8, 9, 'loot');
  if (mode === 'raid') {
    const player = { inv, heal: null, toss: null, x: 0, y: 0, activeWeapon: () => inv.primary, totalWeight: () => 0 };
    s.raid = { player, looting: { type: 'corpse', grid: loot, obj: {} }, onInventoryChanged() {}, carriedValue: () => 0, dropItem: (it) => floor.push(it) };
  }
  const roots = () => [...SLOTS.map((k) => inv[k]), inv.pockets, inv.pouch, ...(mode === 'hub' ? [p.stash] : [loot]), ...floor];
  for (const it of goods()) if (!autoPlace(mode === 'hub' ? p.stash : loot, it)) floor.push(it);
  return { p, s, inv, floor, loot, roots };
}

/** One random step. Returns its name. */
function step(w, mode) {
  const { s, inv, floor, loot, p } = w;
  const grids = s.allGrids(), all = [...SLOTS.map((k) => inv[k]).filter(Boolean), ...grids.flatMap((g) => g.items.map((e) => e.it))];
  if (floor.length && rnd() < 0.2) { const it = floor.pop(); if (!autoPlace(mode === 'hub' ? p.stash : loot, it)) floor.unshift(it); return 'pick up'; }
  if (!all.length) return 'nothing';
  const it = one(all), loc = s.locate(it), g = one(grids), guns = all.filter((x) => def(x).type === 'weapon'), from = mode === 'raid' ? s.handGrids() : [s.stash, ...s.handGrids()];
  const drop = (target) => s.applyDrop({ it, loc, target });
  const o = { raid: mode === 'raid' };
  switch (int(19)) {
    case 0: case 1: drop({ kind: 'cell', grid: g, x: int(g.w), y: int(g.h), r: int(2) }); return 'cell';
    case 2: s.quickMove(it); return 'quick';
    case 3: drop({ kind: 'slot', slot: one(SLOTS) }); return 'slot';
    case 4: { const slot = s.equipSlotFor(it); if (slot) drop({ kind: 'slot', slot }); return 'equip'; }
    case 5: {   // a stack onto another of its kind, also one that takes all of it
      const heaps = grids.flatMap((q) => q.items.map((e) => [e.it, q])).filter(([x]) => def(x).stack > 1), pairs = heaps.flatMap(([x]) => heaps.filter(([y]) => stacksWith(x, y)).map(([y, q]) => [x, y, q]));
      if (pairs.length) { const [x, y, q] = one(pairs); s.applyDrop({ it: x, loc: s.locate(x), target: { kind: 'merge', grid: q, item: y } }); }
      return 'merge';
    }
    case 6: { const bags = grids.flatMap((q) => q.items.filter((e) => e.it.g).map((e) => [e.it, q])); if (bags.length) { const [item, grid] = one(bags); drop({ kind: 'bag', item, grid }); } return 'bag'; }
    case 7: drop({ kind: 'store', grid: g }); return 'store';
    case 8: { const l = all.filter((x) => x.n > 1); if (l.length) { const x = one(l); s.split(x, 1 + int(x.n)); } return 'split'; }
    case 9: if (guns.length) s.unload(one(guns)); return 'unload';
    case 10: if (guns.length) { const x = one(guns), am = all.filter((a) => def(a).caliber === def(x).caliber && def(a).type === 'ammo'); s.load(x, am.length && rnd() < 0.7 ? one(am).id : null); } return 'load';
    case 11: case 12: {
      const own = s.handGrids(), l = own.flatMap((e) => e.items.filter((q) => def(q.it).type === 'part').map((q) => [q.it, e])), x = one(l.length ? l : [null]), y = guns.length && one(guns);
      if (x && y) fitPart(y, x[0], x[1], from, o); return 'fit';
    }
    case 13: if (guns.length) { const x = one(guns); if (x.p) stripPart(x, one(Object.keys(x.p).concat('mag')), from, o); } return 'strip';
    case 14: if (mode === 'raid') { if (rnd() < 0.3) s.takeMany(rnd() < 0.5); else s.sortLoot(); } else if (rnd() < 0.3) stowLoot(p); else s.sortSafe(s.stash, one(['', 'kind', 'value', 'rarity', 'cell'])); return 'many';
    case 15: if (mode === 'raid') s.dropToGround(it); else s.sortSafe(g); return 'ground';
    case 16: s.turnItem(it); return 'turn';
    case 17: if (mode === 'hub') { const out = rnd() < 0.5, l = (out ? [p.stash] : carryGrids(p)).flatMap((q) => q.items.map((e) => e.it)).filter(() => rnd() < 0.4); carrySelection(p, out, l, carrySelection(p, out, l)); } return 'carry';
    default: s.sortSafe(g); return 'sort';
  }
}

for (const mode of ['hub', 'raid']) {
  test(mode + ': 10,000 random steps lose nothing and copy nothing', () => {
    let n = 0;
    const did = new Map();
    for (let round = 0; round < 20; round++) {
      seed = 1000 + round * 7;
      const w = world(mode), was = count(w.roots());
      for (let i = 0; i < 500; i++, n++) {
        const before = shape(w.roots()), name = step(w, mode);
        if (shape(w.roots()) !== before) did.set(name, (did.get(name) || 0) + 1);
        let now; try { now = count(w.roots()); } catch (e) { e.message = 'round ' + round + ', step ' + i + ' (' + name + '): ' + e.message; throw e; }
        if (now !== was) { const a = was.split(' '), b = now.split(' '); assert.fail('round ' + round + ', step ' + i + ' (' + name + '): was ' + a.filter((x) => !b.includes(x)) + ', now ' + b.filter((x) => !a.includes(x))); }
      }
    }
    assert.equal(n, 10000);
    // and the steps were real ones: every kind changed something, many times
    for (const k of ['cell', 'quick', 'slot', 'equip', 'merge', 'bag', 'store', 'split', 'unload', 'load', 'fit', 'strip', 'many', 'turn', ...(mode === 'hub' ? ['carry'] : []), 'sort']) assert.ok(did.get(k) > 4, k + ' did something only ' + (did.get(k) || 0) + ' times');
  });
}
