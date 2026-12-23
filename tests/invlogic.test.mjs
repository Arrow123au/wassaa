// The decisions behind the inventory, without a browser: what the body panel proposes, the closed slot for 補助装備, what a thing does
// when it is dropped on a gun, the workbench in a raid, and the sale of many things at once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { G } from '../js/core/state.js';
import { App } from '../js/core/app.js';
import { ITEMS } from '../js/data/items.js';
import { def, magOf, newItem } from '../js/game/itemutil.js';
import { autoPlace, makeGrid } from '../js/game/inventory.js';
import { FIELD_SLOTS, partFits, sockets } from '../js/game/gun.js';
import { newProfile, sellPrice } from '../js/game/profile.js';
import { levelOf, pointsAt } from '../js/game/skills.js';
import { useAtHome } from '../js/game/care.js';
import { PARTS, embody, mendable, needs } from '../js/raid/body.js';
import { healPick } from '../js/raid/player.js';
import { doesFor, effectsOf, helpers, homeNeeds, selfOf } from '../js/ui/bodyui.js';
import { bulkSale } from '../js/ui/invlist.js';
import { partOptions, socketWhy } from '../js/ui/modui.js';
import { __invTest } from '../js/ui/invui.js';

App.sfx = () => {}; App.save = () => {};
const said = []; App.toast = (t) => said.push(t);
const { Session } = __invTest;
const by = (type, f = () => true) => Object.values(ITEMS).filter((d) => d.type === type && !d.issue && !d.missing && f(d));
let seed = 5; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, one = (l) => l[Math.floor(rnd() * l.length)];
const runner = (o = {}) => { const a = { stamina: 100, bleed: 0 }; Object.assign(embody(a, null, 0), o); return a; };
const box = (...ids) => { const g = makeGrid(10, 20, 'stash'); for (const x of ids) autoPlace(g, typeof x === 'string' ? newItem(x) : x); return g; };
const hub = () => { const p = G.profile = newProfile(); p.stash = makeGrid(10, 90, 'stash'); return { p, s: new Session('hub') }; };

test('in a raid the first proposal is always what the quick button would use', () => {
  const kits = by('med').concat(by('food'));
  let some = 0;
  for (let i = 0; i < 400; i++) {
    const a = runner(), b = a.body;
    for (const k of PARTS) { if (rnd() < 0.5) b.hp[k] = Math.max(k === 'head' || k === 'chest' ? 4 : 0, b.max[k] * rnd() * 1.2 - 5); if (b.hp[k] > b.max[k]) b.hp[k] = b.max[k]; if (rnd() < 0.15) b.light[k] = 50; if (rnd() < 0.08) b.heavy[k] = 1; }
    for (const k of ['armL', 'armR', 'legL', 'legR']) if (rnd() < 0.15) b.frac[k] = 1;
    b.water = rnd() * 100; b.energy = rnd() * 100; if (rnd() < 0.3) b.pk = 60;
    const grids = [box(), box()]; for (let j = 0; j < 6; j++) autoPlace(one(grids), newItem(one(kits).id));
    a.carriedGrids = () => grids;
    const pick = healPick(a), r = helpers(a, grids.map((grid) => ({ grid, where: '' })));
    assert.equal((r.use[0] || {}).it || null, (pick && pick.it) || null);
    assert.equal(r.want.length > 0, needs(a).length > 0);
    if (r.use.length) some++;
    assert.equal(r.use.length + r.rest.length, new Set(grids.flatMap((g) => g.items.map((e) => e.it.id))).size, 'every kind once');
  }
  assert.ok(some > 200);
});

test('a destroyed part is a matter for surgery: a bandage is not proposed for it, and is not wasted by the quick button', () => {
  const a = runner(); a.body.hp.armL = 0;
  const heals = by('med', (d) => d.use.heal && !d.use.sg && !d.use.bl && !d.use.pk)[0], g = box(heals.id);
  a.carriedGrids = () => [g];
  assert.equal(mendable(a.body), 0);
  assert.equal(healPick(a).it, null);
  const r = helpers(a, [{ grid: g, where: '' }]);
  assert.deepEqual([r.use.length, r.rest.length], [0, 1]);
  assert.ok(r.lack.includes('手術道具がない'));
  const kit = by('med', (d) => d.use.sg)[0];
  assert.equal(helpers(a, [{ grid: box(heals.id, kit.id), where: '' }]).use[0].d.id, kit.id);
});

test('at home every proposal does something, and using the first ones makes the runner well', () => {
  const { p, s } = hub();
  for (const d of by('med').concat(by('food'))) for (let i = 0; i < 2; i++) autoPlace(p.stash, newItem(d.id));
  p.body = { hp: { head: 0.7, chest: 0.4, belly: 1, armL: 0, armR: 1, legL: 0.5, legR: 1 }, frac: ['legL'], w: 20, e: 35, fr: 0, at: Date.now() };
  const now = () => { const a = selfOf(s); return [a, helpers(a, [{ grid: p.stash, where: '倉庫' }], true)]; };
  let [a, r] = now();
  assert.deepEqual(r.want.slice(0, 2).map((n) => n.id), ['surgery', 'frac']);
  assert.ok(r.use.every((x) => x.does.length > 0) && !r.rest.length);
  assert.ok(r.use.every((x) => x.d.rarity < 6), 'nothing irreplaceable');
  const dry = runner(); dry.body.water = 50;
  const drinks = helpers(dry, [{ grid: p.stash, where: '' }], true);
  assert.ok(drinks.use[0].d.value / (drinks.use[0].d.uses || 1) < 700, 'thirst is a matter for something cheap');
  const first = r.use[0].d.id;
  assert.notEqual(helpers(a, [{ grid: p.stash, where: '' }], true, (id) => id === first).use[0].d.id, first, 'what a job asks for comes last');
  for (const x of r.use) assert.ok(!x.does.some((t) => /痛み|出血|息/.test(t)), x.d.id + ' ' + x.does);
  let n = 0;
  while (r.use.length && n < 60) { const x = r.use[0], u = useAtHome(p, x.it, x.grid); assert.ok(u.ok, x.d.name + ' was proposed but does nothing'); n++; [a, r] = now(); }
  assert.deepEqual(homeNeeds(a), []);
  assert.ok(n >= 3 && n < 40, n + ' uses');
});

test('the words say what happens here and now, and what the wounds do', () => {
  const a = runner({ water: 95 }), drink = by('food', (d) => d.use.w >= 20 && !(d.use.e > 0))[0];
  assert.deepEqual(doesFor(a, drink, true)[0], '水分 +5');
  a.body.heavy.legL = 1; a.body.frac.legL = 1;
  const t = doesFor(a, by('med', (d) => d.use.bl === 2)[0], false);
  assert.equal(t[0], '大出血を止める');
  assert.ok(effectsOf(a.body).some((e) => e.t === '走れない'));
  a.body.pk = 100;
  assert.ok(!effectsOf(a.body).some((e) => e.t === '走れない'));
  assert.deepEqual(effectsOf(runner().body), []);
});

test('a helmet that leaves no room closes the slot for 補助装備; the slot opens again without it', () => {
  const { p, s } = hub(), aux = newItem(by('aux')[0].id), hat = newItem(by('helmet', (d) => d.noaux)[0].id);
  p.loadout.helmet = hat; p.loadout.aux = null; autoPlace(p.stash, aux);
  assert.ok(s.slotShut('aux').includes(def(hat).name));
  assert.equal(s.emptySlotFor(aux), '');
  assert.equal(s.equipTo(aux, s.locate(aux), 'aux'), false);
  assert.equal(s.locate(aux).kind, 'grid');
  p.loadout.helmet = null;
  assert.equal(s.slotShut('aux'), '');
  assert.equal(s.equipTo(aux, s.locate(aux), 'aux'), true);
  said.length = 0; autoPlace(p.stash, hat);
  assert.equal(s.equipTo(hat, s.locate(hat), 'helmet'), true);
  assert.ok(said.some((t) => t.includes('補助装備を使えない')), 'putting it on says what it switches off');
});

test('what goes from the stash into the bags lands in the safe pouch only for want of room, and the player is told', () => {
  const { p, s } = hub(), lo = p.loadout, small = by('ammo')[0].id;
  for (const k of ['rig', 'backpack']) lo[k] = null;
  lo.pockets.items = []; lo.pouch.items = []; p.stash.items = [];
  const put = (n) => { const it = newItem(small, { n }); autoPlace(p.stash, it); return it; }, where = (it) => (lo.pouch.items.some((e) => e.it === it) ? 'pouch' : lo.pockets.items.some((e) => e.it === it) ? 'pockets' : 'stash');
  const go = (it) => { said.length = 0; return s.pack(it, s.locate(it)); };
  autoPlace(lo.pouch, newItem(small, { n: 1 }));
  const a = put(1);
  assert.deepEqual([go(a), where(a), said.length, said[0]], ['all', 'pockets', 1, 'ポケットに入れた'], 'not onto the stack in the pouch while there is room elsewhere');
  while (autoPlace(lo.pockets, newItem('v_watch'))) { /* until they are full */ }
  a.n = def(a).stack - 1;
  const b = put(def(a).stack - 1);
  assert.deepEqual([go(b), a.n, said.length, said[0]], ['all', def(a).stack, 1, '残りはセーフポーチに入れた']);
  lo.pouch.items = [];
  const c = put(2);
  assert.deepEqual([go(c), where(c), said.length, said[0]], ['all', 'pouch', 1, '空きがなく、セーフポーチに入れた']);
  const gun = newItem(by('weapon', (d) => d.slot === 'primary')[0].id); autoPlace(p.stash, gun);
  assert.deepEqual([go(gun), where(gun), said.length], ['', 'stash', 0], 'what the pouch refuses stays where it is');
});

test('dropped on a gun: fitting rounds load it, fitting parts go to the workbench, the rest does nothing', () => {
  const { p, s } = hub(), g = newItem('ar_kestrel'); g.ld = { a: null, n: 0 };
  p.loadout.primary = g; p.loadout.secondary = null;
  const put = (id, o) => { const it = newItem(id, o); autoPlace(p.stash, it); return it; };
  const am = put(by('ammo', (d) => d.caliber === def(g).caliber)[0].id, { n: 10 }), bad = put(by('ammo', (d) => d.caliber !== def(g).caliber)[0].id, { n: 10 });
  const part = put(by('part', (d) => partFits(g, d))[0].id), tool = put(by('tool', (d) => d.fix === 'gun')[0].id);
  const act = (it) => { const r = s.onto(it, g); return r ? r.act || r : r; };
  assert.equal(JSON.stringify(act(am)).includes('load'), true);
  assert.equal(JSON.stringify(act(part)).includes('fit'), true);
  assert.equal(act(put(by('junk')[0].id)) || null, null);
  g.d = 40; assert.equal(JSON.stringify(act(tool)).includes('mend'), true);
  assert.equal(s.load(g, bad.id), false);
  assert.equal(s.load(g, am.id), true);
  assert.deepEqual([g.ld.a, g.ld.n, s.locate(am)], [am.id, 10, null]);
  const l = s.loadsFor(g); assert.equal(l, null, 'another kind does not go on top');
});

test('in a raid only the slots of FIELD_SLOTS are open, and the workbench says why', () => {
  const slots = new Set(by('weapon').flatMap((d) => Object.keys(sockets(d))));
  for (const k of slots) assert.equal(!!socketWhy(k, true), !FIELD_SLOTS.includes(k), k);
  for (const k of slots) assert.equal(socketWhy(k, false), '');
  const g = newItem('ar_kestrel'), sup = by('part', (d) => d.slot === 'mz' && partFits(g, d))[0], bag = box(sup.id);
  assert.ok(JSON.stringify(partOptions(g, 'mz', [bag])).includes(sup.id));
  assert.ok(magOf(g) > 0);
});

test('the bulk sale brings the sum it names and leaves what is wanted, free issue and full bags alone', () => {
  const { p, s } = hub(), bag = newItem('bp_day'); autoPlace(bag.g, newItem('v_watch')); autoPlace(p.stash, bag);
  for (const d of by('junk').slice(0, 25)) for (let i = 0; i < 12; i++) autoPlace(p.stash, newItem(d.id));
  autoPlace(p.stash, newItem('bandage', { issued: true }));
  const items = p.stash.items.map((e) => e.it), sale = bulkSale(p, items), cr = p.credits;
  assert.ok(sale.sell.length > 10, sale.sell.length + ' of ' + items.length);
  assert.ok( !sale.sell.includes(bag) && !sale.sell.some((it) => it.issued));
  assert.equal(sale.sell.length + sale.keep.length, items.length);
  // 駆け引き stands right before the levels that make the things dearer: the sum on the button holds all the same
  p.skills.deal = pointsAt(12) - 0.1;
  const sum = sale.sell.reduce((n, it) => n + sellPrice(it, p), 0);
  s.sellMany(sale.sell);
  assert.ok(levelOf(p.skills.deal) >= 12, 'it rises on the way');
  assert.equal(p.credits - cr, sum);
  assert.deepEqual(new Set(p.stash.items.map((e) => e.it)), new Set(sale.keep));
});
