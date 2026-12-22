// 「補充」 (profile.quickResupply): a button that never buys premium rounds, never launders free-issue goods and never
// loses or duplicates anything. The property test runs it on random profiles and checks the books.
import test from 'node:test';
import assert from 'node:assert/strict';
import { XP } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { ammoFor } from '../js/data/loot.js';
import { newProfile, emptyLoadout, levelFor, offersFor, quickResupply, deployNotes, sellPrice, giveItems } from '../js/game/profile.js';
import { makeGrid, place, autoPlace, allItems, countItem, usedCells } from '../js/game/inventory.js';
import { newItem, def, itemSize, issuedRounds } from '../js/game/itemutil.js';
import { traderBase } from '../js/game/shop.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const BASICS = ['a9_fmj', 'a556_fmj', 'a762_fmj', 'a12_buck', 'bandage', 'medkit', 'hemostat'];   // BETA 0.8: hemostat, the only thing against heavy bleeding
const PACK = Object.fromEntries(offersFor(newProfile()).filter((o) => BASICS.includes(o.id)).map((o) => [o.id, { n: o.n, price: o.price }]));
// BETA 0.8: guns in twelve more calibers; the standard rounds for them are what Yoichi always has. His price follows his trust.
const yoichi = (p) => Object.fromEntries(traderBase(p, 'yoichi').filter((o) => !PACK[o.id] && o.def.type === 'ammo').map((o) => [o.id, { n: o.n, price: o.price }]));
const NO_SPACE = '手持ちに空きがない', NO_CREDITS = 'クレジットが足りない', STOCKED = '弾薬と医薬品はすでに十分だ', NOTHING = '補充できる物がない';

/** A runner with nothing but the given loadout, stash items and credits. */
function runner({ credits = 0, stash = [], pockets = [], pouch = [], bag = null, inBag = [], primary = null, secondary = null } = {}) {
  const p = newProfile();
  p.credits = credits;
  p.loadout = { ...emptyLoadout(), primary, secondary, backpack: bag && newItem(bag) };
  p.stash.items = [];
  for (const [grid, list] of [[p.stash, stash], [p.loadout.pockets, pockets], [p.loadout.pouch, pouch], [bag && p.loadout.backpack.g, inBag]]) {
    for (const it of list) assert.ok(autoPlace(grid, it), 'fixture fits');
  }
  return p;
}
const gun = (id, a, n, o = {}) => newItem(id, { ld: { a, n }, ...o });
const bagsOf = (p) => [p.loadout.rig?.g, p.loadout.pockets, p.loadout.backpack?.g].filter(Boolean);
const ready = () => [newItem('medkit'), newItem('hemostat')];   // meds that leave only ammunition open
/** The cells of a grid that are taken (checks bounds and overlaps on the way). */
function cellsOf(g, where = '') {
  const used = new Set();
  for (const { it, x, y } of g.items) {
    const [w, h] = itemSize(it);
    assert.ok(x >= 0 && y >= 0 && x + w <= g.w && y + h <= g.h, where + ': out of bounds');
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { assert.ok(!used.has(yy * g.w + xx), where + ': overlap'); used.add(yy * g.w + xx); }
  }
  return used;
}
/** Fill every free cell with cheap 1×1 goods. */
function stuff(g) {
  const used = cellsOf(g);
  for (let k = 0; k < g.w * g.h; k++) if (!used.has(k)) place(g, newItem('v_lighter'), k % g.w, Math.floor(k / g.w));
}

test('premium rounds are never bought: a magazine started with AP waits for AP the player owns', () => {
  for (const [w, ap, std, mag] of [['pistol_hound', 'a9_ap', 'a9_fmj', 15], ['sg_mule', 'a12_slug', 'a12_buck', 6]]) {
    // nothing owned: left as it is, not needed, nothing spent although credits and AP offers are there
    const p = runner({ credits: 1e6, secondary: gun(w, ap, mag - 4), bag: 'bp_day', inBag: [...ready(), newItem(std, { n: mag * 2 })] });
    p.xp = XP.levels[5]; p.level = 6;
    const r = quickResupply(p);
    assert.deepEqual([r.ok, r.needed, r.cost, r.msg], [false, false, 0, NOTHING], w);
    assert.deepEqual(p.loadout.secondary.ld, { a: ap, n: mag - 4 });
    // three rounds in the stash and two in the pouch: those go in, the spares are bought as standard rounds
    const q = runner({ credits: 1e6, secondary: gun(w, ap, mag - 4), stash: [newItem(ap, { n: 3 })], pouch: [newItem(ap, { n: 2 })], bag: 'bp_day', inBag: ready() });
    q.level = 6;
    assert.ok(quickResupply(q).ok);
    assert.deepEqual(q.loadout.secondary.ld, { a: ap, n: mag });
    assert.equal(countItem([q.stash, ...bagsOf(q), q.loadout.pouch], ap), 1, 'the pouch is the last source');
    assert.equal(countItem(bagsOf(q), std) % PACK[std].n + countItem([q.stash], std) % PACK[std].n, countItem([q.stash], std) ? PACK[std].n : 0);
    assert.equal(quickResupply(q).needed, false);
  }
  // AP lying in the stash is used as spare rounds before anything is bought
  const p = runner({ credits: 1e6, secondary: gun('pistol_hound', 'a9_fmj', 15), stash: [newItem('a9_ap', { n: 40 })], bag: 'bp_day', inBag: ready() });
  assert.deepEqual([quickResupply(p).cost, countItem(bagsOf(p), 'a9_ap'), countItem([p.stash], 'a9_ap')], [0, 30, 10]);
});

test('an empty magazine takes what fills it: the type it held, then the other one; a pack before a handful', () => {
  const load = (held, stash, credits) => {
    const p = runner({ credits, secondary: gun('pistol_hound', held, 0), stash: stash.map(([id, n]) => newItem(id, { n })), bag: 'bp_day', inBag: ready() });
    quickResupply(p);
    return p.loadout.secondary.ld;
  };
  assert.deepEqual(load('a9_ap', [['a9_ap', 20], ['a9_fmj', 60]], 0), { a: 'a9_ap', n: 15 });
  assert.deepEqual(load('a9_ap', [['a9_ap', 5], ['a9_fmj', 60]], 0), { a: 'a9_fmj', n: 15 });
  assert.deepEqual(load(null, [['a9_ap', 20], ['a9_fmj', 5]], 1e5), { a: 'a9_ap', n: 15 }, 'the stash comes before the broker');
  assert.deepEqual(load(null, [['a9_ap', 5], ['a9_fmj', 3]], 1e5), { a: 'a9_fmj', n: 15 }, 'a pack completes it');
  assert.deepEqual(load('a9_ap', [['a9_ap', 5], ['a9_fmj', 3]], 0), { a: 'a9_fmj', n: 3 }, 'a pack can finish it after the next sale');
  assert.deepEqual(load(null, [['a9_ap', 5]], 0), { a: 'a9_ap', n: 5 }, 'better a few rounds than none');
  assert.deepEqual(load('a9_ap', [], 0), { a: 'a9_ap', n: 0 });
});

test('free-issue goods stay free issue on the way from the stash into bags and magazines', () => {
  const p = runner({
    secondary: gun('pistol_hound', 'a9_fmj', 5), bag: 'bp_day',
    stash: [newItem('a9_fmj', { n: 30, issued: true }), newItem('a9_fmj', { n: 25 }), newItem('medkit', { q: 1 }), newItem('medkit', { issued: true, q: 2 }), newItem('hemostat', { issued: true })],
  });
  const kit = p.stash.items.find((e) => e.it.id === 'medkit' && e.it.issued).it;
  const worth = () => [p.loadout.secondary, ...allItems([p.stash, ...bagsOf(p)])].reduce((s, it) => s + itemWorth(it), 0);
  const itemWorth = (it) => (it.issued ? 0 : def(it).value * (it.n || 1) * (it.q ? it.q / def(it).uses : 1)) + (it.ld ? (it.ld.n - issuedRounds(it)) * def(it.ld.a).value : 0);
  const before = worth();
  const r = quickResupply(p);
  assert.deepEqual([r.ok, r.cost, r.bought, r.msg], [true, 0, 0, '倉庫から弾薬・医薬品を補充した']);
  assert.deepEqual(p.loadout.secondary.ld, { a: 'a9_fmj', n: 15, i: 10 }, 'the magazine remembers its free-issue rounds');
  const carried = allItems(bagsOf(p));
  assert.ok(carried.includes(kit) && kit.q === 2, 'the fullest kit moves as it is, uses and all');
  assert.ok(carried.find((it) => it.id === 'hemostat').issued);
  assert.deepEqual(carried.filter((it) => it.id === 'a9_fmj').map((it) => [it.n, !!it.issued]), [[20, true], [10, false]], 'free-issue rounds first, never piled up with ordinary ones');
  assert.equal(worth(), before, 'nothing became sellable');
  // the gun is not free issue, its ten free rounds still earn nothing
  assert.equal(sellPrice(p.loadout.secondary), Math.round((2500 + 5 * 22) * 0.5));   // BETA 0.8: Yoichi pays 50 % for guns
});

test('the safe pouch counts as carried and nothing is put into it', () => {
  const p = runner({ credits: 1e6, secondary: gun('pistol_hound', 'a9_fmj', 15), pouch: [newItem('a9_ap', { n: 30 }), newItem('surgkit')] });
  assert.deepEqual(quickResupply(p), { ok: false, needed: false, cost: 0, moved: 0, bought: 0, msg: STOCKED });
  assert.deepEqual(deployNotes(p), [], 'agrees with the notes next to the button');
  // full pockets, free cells in the pouch, everything in the stash: still no room
  const q = runner({ credits: 1e6, secondary: gun('pistol_hound', 'a9_fmj', 15), stash: [newItem('a9_fmj', { n: 60 }), newItem('medkit')] });
  stuff(q.loadout.pockets);
  const before = clone(q);
  assert.deepEqual(quickResupply(q), { ok: false, needed: true, cost: 0, moved: 0, bought: 0, msg: NO_SPACE });
  assert.deepEqual(clone(q), before);
});

test('the message names the obstacle, also when only a part was supplied', () => {
  const empty = { secondary: gun('pistol_hound', 'a9_fmj', 15) };
  assert.equal(quickResupply(runner(empty)).msg, NO_CREDITS);
  assert.equal(quickResupply(runner({ pockets: ready() })).msg, NOTHING, 'no gun, meds packed');
  // 825 CR: one pack of rounds, no meds
  const p = runner({ credits: 900, secondary: gun('pistol_hound', 'a9_fmj', 15) });
  const r = quickResupply(p);
  assert.deepEqual(r, { ok: true, needed: true, cost: 825, moved: 0, bought: 30, msg: '一部を補充した（−825 CR）。クレジットが足りない' });
  assert.equal(p.credits, 75);
  // one cell left for three things
  const q = runner({ credits: 1e5, secondary: gun('pistol_hound', 'a9_fmj', 15), stash: [newItem('medkit')] });
  stuff(q.loadout.pockets); q.loadout.pockets.items.pop();
  assert.equal(quickResupply(q).msg, '倉庫から一部を補充した。手持ちに空きがない');
  // only the magazine, from the rounds in the pockets
  const m = runner({ secondary: gun('pistol_hound', 'a9_fmj', 5), pockets: [newItem('a9_fmj', { n: 60 }), ...ready()] });
  assert.deepEqual(quickResupply(m), { ok: true, needed: true, cost: 0, moved: 10, bought: 0, msg: '手持ちの弾を込めた' });
  assert.equal(quickResupply(m).msg, STOCKED);
});

test('a pack is bought only when all of its rounds have a place', () => {
  const full = (credits = 1e5) => {
    const p = runner({ credits, secondary: gun('pistol_hound', 'a9_fmj', 5), pockets: ready() });
    p.stash = makeGrid(2, 2, 'stash');
    stuff(p.loadout.pockets); stuff(p.stash);
    return p;
  };
  let p = full();
  assert.deepEqual(quickResupply(p), { ok: false, needed: true, cost: 0, moved: 0, bought: 0, msg: NO_SPACE });
  assert.deepEqual([p.credits, p.loadout.secondary.ld.n], [1e5, 5]);
  // one free cell in the stash is enough for the 20 rounds that do not go into the magazine
  p = full(); p.stash.items.pop();
  assert.deepEqual([quickResupply(p).cost, p.loadout.secondary.ld.n, countItem([p.stash], 'a9_fmj')], [825, 15, 20]);
  // a magazine that swallows whole packs needs no room at all (30 + 0)
  p = full(); p.loadout.primary = gun('ar_kestrel', 'a556_fmj', 0);
  quickResupply(p);
  assert.deepEqual(p.loadout.primary.ld, { a: 'a556_fmj', n: 30 });
});

test('odd loadouts: two guns of a caliber, guns without a magazine record, unknown ids, no bags, no stash space', () => {
  // the larger magazine sets the shared spare target: 2 × 30
  let p = runner({ credits: 1e6, primary: gun('smg_wasp', 'a9_fmj', 3), secondary: gun('pistol_hound', 'a9_ap', 0), bag: 'bp_day' });
  assert.ok(quickResupply(p).ok);
  assert.deepEqual([p.loadout.primary.ld.n, p.loadout.secondary.ld], [30, { a: 'a9_fmj', n: 15 }]);
  assert.equal(countItem(bagsOf(p), 'a9_fmj'), 60);
  assert.equal(quickResupply(p).needed, false);
  // no ld at all, and a caliber nobody knows
  p = runner({ credits: 1e6, primary: gun('ar_kestrel', null, 0), bag: 'bp_day' });
  delete p.loadout.primary.ld;
  p.loadout.secondary = { u: 'x1', id: 'gun_from_the_future', ld: { a: 'a99', n: 2 } };
  const dry = quickResupply(p, true);
  assert.equal('ld' in p.loadout.primary, false, 'a dry run does not even add a magazine');
  assert.deepEqual(quickResupply(p), dry);
  assert.deepEqual([p.loadout.primary.ld, p.loadout.secondary.ld], [{ a: 'a556_fmj', n: 30 }, { a: 'a99', n: 2 }]);
  // unknown or foreign rounds in the magazine are left alone
  for (const a of ['a99', 'a12_buck']) {
    p = runner({ credits: 1e6, secondary: gun('pistol_hound', a, 4), pockets: [newItem('a9_fmj', { n: 30 }), ...ready()], stash: [newItem('a12_buck', { n: 20 })] });
    assert.equal(quickResupply(p).needed, false, a);
    assert.deepEqual(p.loadout.secondary.ld, { a, n: 4 });
  }
  // pockets only (the free-kit look), broke
  p = runner({ secondary: gun('pistol_hound', 'a9_fmj', 2), stash: [newItem('a9_fmj', { n: 50 }), newItem('bandage')] });
  assert.deepEqual([quickResupply(p).msg, p.loadout.secondary.ld.n, countItem(bagsOf(p), 'a9_fmj'), countItem(bagsOf(p), 'bandage')],
    ['倉庫から一部を補充した。クレジットが足りない', 15, 30, 1]);
  assert.equal(quickResupply(null).ok, false);
});

test('loose goods go first, a bag packed in the stash is opened last', () => {
  const packed = newItem('bp_sling');
  autoPlace(packed.g, newItem('a9_fmj', { n: 60 })); autoPlace(packed.g, newItem('medkit'));
  const p = runner({ secondary: gun('pistol_hound', 'a9_fmj', 0), pockets: [newItem('bandage')], stash: [packed, newItem('a9_fmj', { n: 45 }), newItem('medkit')] });
  assert.ok(quickResupply(p).ok);
  assert.deepEqual([countItem([packed.g], 'a9_fmj'), countItem([packed.g], 'medkit')], [60, 1]);
  p.loadout.secondary.ld.n = 0; p.loadout.pockets.items = [];
  assert.ok(quickResupply(p).ok);
  assert.deepEqual([countItem([packed.g], 'a9_fmj'), countItem([packed.g], 'medkit')], [15, 0]);
});

// ------------------------------------------------------------------ random profiles
const GUNS = Object.values(ITEMS).filter((d) => d.type === 'weapon'), AMMO = Object.values(ITEMS).filter((d) => d.type === 'ammo');
const MEDS = Object.values(ITEMS).filter((d) => d.type === 'med'), OTHER = ['v_watch', 'v_radio', 'j_tape', 'v_tools', 'key_vault', 'helm_cap'];

function randomProfile(seed) {
  const R = makeRng(seed * 7919), p = newProfile(), issued = (c) => ({ issued: R.chance(c) });
  p.xp = XP.levels[R.int(0, 5)]; p.level = levelFor(p.xp);
  p.credits = R.pick([0, 0, 450, 600, 900, 1700, 3100, 4200, 9000, 60000, 500000]);
  const cals = [];
  const weapon = (slot) => {
    if (R.chance(0.2)) return null;
    if (R.chance(0.05)) return { u: 'odd' + slot, id: 'gun_from_the_future', ld: { a: 'a99', n: 2 } };
    const d = R.pick(cals.length && R.chance(0.4) ? GUNS.filter((g) => g.caliber === cals[0]) : GUNS);
    cals.push(d.caliber);
    const it = newItem(d.id, issued(0.15));
    if (R.chance(0.1)) { delete it.ld; return it; }
    const a = R.pick([ammoFor(d.caliber), ammoFor(d.caliber), ammoFor(d.caliber, 'ap'), null, R.chance(0.2) ? 'a99' : ammoFor(d.caliber)]);
    it.ld = { a, n: a ? R.pick([0, 0, d.mag, R.int(0, d.mag), R.int(0, d.mag)]) : 0 };
    if (R.chance(0.2)) it.ld.i = R.int(0, d.mag);
    return it;
  };
  const lo = p.loadout = { ...emptyLoadout(), primary: weapon('p'), secondary: weapon('s') };
  if (R.chance(0.5)) lo.rig = newItem(R.pick(['rig_chest', 'rig_assault']));
  if (R.chance(0.6)) lo.backpack = newItem(R.pick(['bp_sling', 'bp_day', 'bp_raid']));
  const any = () => {
    const x = R();
    if (x < 0.45) { const d = R.pick(cals.length && R.chance(0.8) ? AMMO.filter((a) => cals.includes(a.caliber)) : AMMO); return newItem(d.id, { n: R.int(1, d.stack), ...issued(0.3) }); }
    if (x < 0.7) { const d = R.pick(MEDS); return newItem(d.id, { q: R.int(1, d.uses), ...issued(0.3) }); }
    return newItem(R.pick(OTHER));
  };
  const fill = (grid, k) => { for (let i = 0; i < k; i++) autoPlace(grid, any()); if (R.chance(0.3)) stuff(grid); };
  for (const g of [lo.rig?.g, lo.pockets, lo.backpack?.g, lo.pouch]) if (g) fill(g, R.int(0, 4));
  p.stash = makeGrid(...R.pick([[2, 2], [4, 3], [10, 6], [10, 40]]), 'stash');
  if (R.chance(0.3)) { const bag = newItem('bp_day'); fill(bag.g, R.int(0, 3)); autoPlace(p.stash, bag); }
  fill(p.stash, R.int(0, 14));
  if (R.chance(0.2)) {                                             // well prepared: BETA 0.8 knows more targets, few reach them by chance
    lo.backpack = newItem('bp_raid');
    for (const w of [lo.primary, lo.secondary]) {
      const d = w && ITEMS[w.id];
      if (d) { w.ld = { a: ammoFor(d.caliber), n: d.mag }; giveItems(lo.backpack.g, ammoFor(d.caliber), 2 * d.mag); }
    }
    for (const id of ['hemostat', 'medkit']) giveItems(lo.backpack.g, id, 1);
  }
  return p;
}

/** Units per item id, free-issue flag (*) and remaining uses (/n); rounds in magazines count as loose ones. */
function census(p) {
  const m = {}, lo = p.loadout;
  const add = (k, n) => { if (n) m[k] = (m[k] || 0) + n; };
  for (const it of [lo.primary, lo.secondary, lo.rig, lo.backpack, ...allItems([p.stash, lo.pouch, ...bagsOf(p)])]) {
    if (!it) continue;
    add(it.id + (it.issued ? '*' : '') + (def(it).uses > 1 && it.q !== def(it).uses ? '/' + it.q : ''), it.n || 1);
    if (it.ld && it.ld.n) { const i = issuedRounds(it); add(it.ld.a, it.ld.n - i); add(it.ld.a + '*', i); }
  }
  return m;
}

function checkGrid(g, where) {
  cellsOf(g, where);
  for (const { it } of g.items) {
    if (def(it).stack) assert.ok(it.n >= 1 && it.n <= def(it).stack, where + ': stack of ' + it.n);
    if (it.g) checkGrid(it.g, where + ' › ' + it.id);
  }
}

/** Independent look at a finished profile: which targets are open, and is each of them really out of reach? */
function openTargets(p, where) {
  const lo = p.loadout, bags = bagsOf(p), carried = allItems([...bags, lo.pouch]), out = [];
  const units = (list, pred) => list.filter(pred).reduce((n, it) => n + (it.n || 1), 0);
  const cells = (g) => g.w * g.h - usedCells(g);
  const free = bags.reduce((n, g) => n + cells(g), 0);
  const joins = (grids, id, issued) => grids.some((g) => g.items.some((e) => e.it.id === id && !!e.it.issued === issued && e.it.n < def(id).stack));
  /** Why nobody can help with `id`, of which `load` units would go into a magazine: '' when somebody could, null when nobody sells it. */
  const packs = { ...yoichi(p), ...PACK };
  const why = (id, load) => {
    if (!packs[id] || (!PACK[id] && traderBase(p, 'yoichi').some((o) => o.id === id && o.locked))) return null;     // heavy calibers need Yoichi's trust
    if (p.credits < packs[id].price) return NO_CREDITS;
    const st = def(id).stack || 1, open = (gs) => gs.reduce((n, g) => n + cells(g) * st + g.items.reduce((k, e) => k + (def(id).stack && e.it.id === id && !e.it.issued ? st - e.it.n : 0), 0), 0);
    return (!load && !open(bags)) || open([...bags, p.stash]) < packs[id].n - load ? NO_SPACE : '';
  };
  for (const w of [lo.primary, lo.secondary]) {
    const d = w && def(w);
    if (!d || d.type !== 'weapon') continue;
    const n = (w.ld && w.ld.a && w.ld.n) || 0, std = ammoFor(d.caliber);
    if (n >= d.mag || (n && def(w.ld.a).caliber !== d.caliber)) continue;
    const own = (id) => countItem([...bags, lo.pouch, p.stash], id), type = n ? w.ld.a : std;
    assert.equal(own(type), 0, where + ': owned rounds left out of a magazine');
    if (type !== std) continue;                                  // premium rounds nobody has: not needed
    out.push(why(std, d.mag - n));
    // an empty gun next to premium rounds: only while the pack that fills it lacks room
    if (!n && AMMO.some((a) => a.caliber === d.caliber && own(a.id))) assert.equal(out.at(-1), NO_SPACE, where + ': the gun could have been loaded');
  }
  for (const cal of new Set([lo.primary, lo.secondary].filter((w) => w && def(w).type === 'weapon').map((w) => def(w).caliber))) {
    const want = 2 * Math.max(...[lo.primary, lo.secondary].map((w) => (w && def(w).caliber === cal ? def(w).mag : 0)));
    if (units(carried, (it) => def(it).type === 'ammo' && def(it).caliber === cal) >= want) continue;
    const left = allItems([p.stash]).filter((it) => def(it).type === 'ammo' && def(it).caliber === cal);
    for (const it of left) assert.ok(!free && !joins(bags, it.id, !!it.issued), where + ': spare rounds left in the stash');
    out.push(left.length ? NO_SPACE : why(ammoFor(cal), 0));
  }
  // BETA 0.8: heavy bleeding is a target of its own, and every medicine of the catalogue that helps counts
  for (const [does, buy] of [[(u) => u.bl === 2, 'hemostat'], [(u) => u.stopBleed, 'bandage'], [(u) => u.heal >= 30, 'medkit']]) {
    const helps = (it) => def(it).type === 'med' && does(def(it).use);
    if (carried.some(helps)) continue;
    const left = allItems([p.stash]).filter(helps);
    if (left.length) assert.ok(!free || left.every((it) => def(it).w * def(it).h > 1), where + ': meds left in the stash');   // some need 2 cells and more
    out.push(left.length ? NO_SPACE : why(buy, 0));
  }
  assert.ok(!out.includes(''), where + ': a target is open for no reason ' + out);
  return out.filter((x) => x !== null);
}

test('600 random profiles: the books balance, a dry run tells the truth, one press is enough', () => {
  const seen = { ok: 0, bought: 0, stash: 0, space: 0, credits: 0, stocked: 0, issued: 0 };
  for (let seed = 1; seed <= 600; seed++) {
    const p = randomProfile(seed), where = 'seed ' + seed, before = clone(p), books = census(p), text = JSON.stringify(p);
    const dry = quickResupply(p, true);
    assert.equal(JSON.stringify(p), text, where + ': a dry run changes nothing');
    const r = quickResupply(p);
    assert.deepEqual(r, dry, where + ': the dry run promised something else');
    assert.equal(r.ok, r.moved + r.bought > 0, where);
    assert.ok(r.needed || !r.ok, where);

    // units: everything is still there; what is new are whole packs of standard goods, paid at the offer price
    const after = census(p);
    let cost = 0, units = 0;
    const packs = { ...yoichi(p), ...PACK };
    for (const k of new Set([...Object.keys(books), ...Object.keys(after)])) {
      const n = (after[k] || 0) - (books[k] || 0);
      if (!n) continue;
      assert.ok(packs[k] && n > 0 && n % packs[k].n === 0, where + ': ' + k + ' ' + n);
      cost += n / packs[k].n * packs[k].price; units += n;
    }
    assert.deepEqual([r.cost, r.bought, before.credits - p.credits], [cost, units, cost], where + ': credits');
    assert.ok(p.credits >= 0, where);

    // places
    const lo = p.loadout;
    for (const [g, n] of [[p.stash, 'stash'], [lo.pockets, 'pockets'], [lo.pouch, 'pouch'], [lo.rig?.g, 'rig'], [lo.backpack?.g, 'backpack']]) if (g) checkGrid(g, where + ' ' + n);
    const uids = allItems([p.stash, lo.pouch, ...bagsOf(p)]).map((it) => it.u);
    assert.equal(new Set(uids).size, uids.length, where + ': an instance lies in two places');
    for (const e of lo.pouch.items) {
      const b = before.loadout.pouch.items.find((x) => x.it.u === e.it.u);
      assert.ok(b && b.x === e.x && b.y === e.y && (e.it.n || 1) <= (b.it.n || 1), where + ': something was put into the pouch');
    }
    const rest = (q) => JSON.stringify(q.stash.items.filter((e) => !['ammo', 'med', 'backpack'].includes(def(e.it).type)));
    assert.equal(rest(p), rest(before), where + ': other goods stay where they are');

    // the second press: nothing left to do, and `needed` says exactly whether a target is still out of reach
    const done = JSON.stringify(p), again = quickResupply(p), open = openTargets(p, where);
    assert.equal(JSON.stringify(p), done, where + ': a second press still changed something');
    assert.deepEqual([again.ok, again.cost, again.moved, again.bought], [false, 0, 0, 0], where);
    assert.equal(again.needed, open.length > 0, where + ' ' + open);
    assert.ok(open.length ? open.includes(again.msg) : [STOCKED, NOTHING].includes(again.msg), where + ': ' + again.msg + ' / ' + open);
    if (r.ok) assert.equal(/。(手持ちに空きがない|クレジットが足りない)$/.test(r.msg), open.length > 0, where + ': ' + r.msg);

    seen.ok += r.ok; seen.bought += r.bought > 0; seen.stash += r.msg.startsWith('倉庫'); seen.space += again.msg === NO_SPACE;
    seen.credits += again.msg === NO_CREDITS; seen.stocked += !dry.needed; seen.issued += Object.keys(books).some((k) => k.includes('*'));
  }
  for (const k in seen) assert.ok(seen[k] >= 25, 'the random profiles cover too little: ' + JSON.stringify(seen));
});

test('a starter profile and a stocked one: what the button shows on the deploy tab', () => {
  const p = newProfile();
  assert.deepEqual(quickResupply(p, true), { ok: false, needed: false, cost: 0, moved: 0, bought: 0, msg: STOCKED });
  p.loadout.pockets.items = []; p.loadout.backpack.g.items = [];
  // 30 rounds and a bandage are in the stash; the kit costs 3,000 CR, something against heavy bleeding (BETA 0.8) 1,375
  assert.deepEqual(quickResupply(p, true), { ok: true, needed: true, cost: 4375, moved: 31, bought: 2, msg: '弾薬・医薬品を補充した（−4,375 CR）' });
  assert.equal(giveItems(p.stash, 'hemostat', 1), 0);
  assert.equal(giveItems(p.stash, 'medkit', 1), 0);
  assert.equal(quickResupply(p, true).cost, 0);
});
