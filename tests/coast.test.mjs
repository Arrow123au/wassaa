// The ten new uses, including every possible unseal transaction.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeCopy, readCopy } from '../js/core/copy.js';
import WINTER from '../js/data/cat/coastwinter.js';
import { surveyMarks } from '../js/game/survey.js';
import { TILE } from '../js/config.js';
import { COAST } from '../js/data/coast.js';
import { ITEMS } from '../js/data/items.js';
import { PAGES } from '../js/data/dexpages.js';
import { MAPS } from '../js/data/maps.js';
import { ALL_TASKS, SIGNAL_TASKS } from '../js/data/tasks.js';
import { BROKER } from '../js/data/traders.js';
import { LOCK_BY_ID } from '../js/data/locks.js';
import { CONTAINERS, SUPPLY_CRATE } from '../js/data/loot.js';
import { newProfile, buy, handover, handoverList, handoverWarning, isHotItem, taskDef } from '../js/game/profile.js';
import { autoPlace, makeGrid, pouchRefuses } from '../js/game/inventory.js';
import { def, newItem, itemWeight } from '../js/game/itemutil.js';
import { dexAdd, dexCode, inDex } from '../js/game/dex.js';
import { gunDef, partFits } from '../js/game/gun.js';
import { CALIBERS } from '../js/data/gunsys.js';
import { contentsOf, unseal } from '../js/game/unseal.js';
import { fitsOwned, marketGroup, marketOffer, marketLevel } from '../js/game/coastshop.js';
import { factRows, usesOf } from '../js/ui/itemfacts.js';
import { facets } from '../js/ui/invlist.js';
import { kindName } from '../js/ui/itemui.js';
import { FX_STEP } from '../js/raid/body.js';
import { iconOpts } from '../js/render/iconkit.js';

const all = Object.values(ITEMS);
const boxes = COAST.filter(d => d.parcel);
const group = k => COAST.filter(d => marketGroup(d) === k);
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' / ' + y);
const tidy = list => Object.fromEntries(list.map(([k]) => [k, list.filter(([j]) => j === k).reduce((n, [, m]) => n + m, 0)]));

test('3,558 coastal pieces in ten uses, all named and described. Discovery bit assignments are frozen', async () => {
  assert.equal(COAST.length, 3279 + 279);
  assert.equal(WINTER.length, 279);
  assert.deepEqual(COAST.slice(3279), WINTER);
  assert.deepEqual(all.filter(d => d.coast), COAST);
  const ids = COAST.map(d => d.id);
  assert.deepEqual(PAGES['!020'], ids.slice(0, 3279).map(dexCode));
  assert.deepEqual(PAGES['!021'], WINTER.map(d => dexCode(d.id)));
  assert.equal(createHash('sha256').update(PAGES['!021'].join('')).digest('hex'), 'b4786e7b70a297cbd53b397bcbcff3f7c05060c6e7d9d82b274c413abdca4ffd');
  assert.equal(createHash('sha256').update(PAGES['!020'].join('')).digest('hex'), '75023dbf37ca826196ba81e604017ed0288229b9c26c9b9b936cdd24f28f7001');
  for (const k of ['id', 'name', 'desc']) {
    const seen = new Set(all.filter(d => !d.coast).map(d => d[k]));
    for (const d of COAST) {
      assert.ok(d[k] && !seen.has(d[k]), d.id + ' ' + k);
      seen.add(d[k]);
    }
  }
  const images = new Set();
  for (const d of COAST) {
    assert.ok(d.rarity >= 1 && d.rarity <= 5 && d.story && !d.issue);
    for (const text of [d.name, d.desc]) {
      assert.equal(text.split('「').length, text.split('」').length, text);
      assert.doesNotMatch(text, /undefined|NaN|null|・・/);
    }
    images.add([d.icon, d.iv, d.tint, d.tint2, d.mark].join('|'));
  }
  assert.equal(images.size, COAST.length);
  for (const [k, count] of Object.entries({ tac: 1062, throw: 42, blade: 90, band: 117, tool: 114, box: 162, rounds: 690, kits: 1197 })) {
    assert.equal(group(k).length, count, k);
  }
  for (const [k, count] of Object.entries({ scope: 57, chart: 27 })) assert.equal(group(k).filter(d => d.icon === 'cs_' + k).length, count);
  const p = newProfile();
  p.stats.raids = 1;
  assert.equal(dexAdd(p, ids).length, 3558);
  const read = readCopy(await writeCopy(p));
  assert.ok(read.ok, read.why);
  for (const id of ids) assert.ok(inDex(read.p, id), id);
});

test('every sealed kit has a unique bill of goods. No nesting, gated weapons, map rewards or arbitrage', () => {
  const seen = new Set();
  let guns = 0;
  for (const d of boxes) {
    const tag = d.parcel.map(({ id, n }) => id + '/' + n).sort().join(' ');
    assert.ok(!seen.has(tag), d.id); seen.add(tag);
    assert.equal(contentsOf(d).length, d.parcel.length);
    let price = 0, weight = 0;
    const things = d.parcel.map(({ id, n }) => {
      const t = def(id);
      assert.ok(!t.missing && !t.issue && !t.map && !t.parcel && (!t.story || t.coast) && t.rarity <= 5, d.id + ' → ' + id);
      assert.ok(!SIGNAL_TASKS.some(j => j.unlock === id));
      assert.ok(Number.isInteger(n) && n >= 1 && (n === 1 || t.stack));
      assert.ok(d.rarity >= t.rarity);
      price += t.value * n; weight += t.weight * n;
      return t;
    });
    assert.ok(d.value > price && d.weight > weight, d.id);
    assert.equal(pouchRefuses(d), things.some(t => t.grid || pouchRefuses(t)), d.id);
    if (marketGroup(d) === 'rounds') {
      assert.ok(things.every(t => t.type === 'ammo' && t.caliber === things[0].caliber));
      assert.ok(things.length === 1 || things.length === 2);
    } else {
      assert.equal(things.length, 3);
      if (things[0].type === 'weapon') {
        guns++;
        assert.equal(things[1].type, 'ammo');
        assert.equal(things[1].caliber, things[0].caliber);
        assert.ok(partFits(things[0], things[2]));
        assert.equal(fitsOwned(d, [newItem(things[0].id)]), false);
      }
      if (things.every(t => t.type === 'part')) {
        assert.equal(new Set(things.map(t => t.slot)).size, 3);
        assert.ok(all.some(g => g.type === 'weapon' && things.every(t => partFits(g, t))));
      }
    }
  }
  assert.equal(guns, 361);
  assert.equal(seen.size, 1698 + 189);
});

test('a carton names its calibre as the guns and the rounds in it do', () => {
  for (const d of group('rounds')) {
    const cal = CALIBERS[def(d.parcel[0].id).caliber].name;
    assert.ok(d.name.startsWith(cal + '・'), d.name + ' / ' + cal);
  }
});

test('what is still sealed counts as no kind of goods: the card says so, and no job for parts, no demand and no filter takes it', () => {
  const p = newProfile(), lunch = boxes.find(d => marketGroup(d) === 'kits' && d.rarity < 5), rounds = group('rounds')[0];
  for (const d of boxes) {
    const word = marketGroup(d) === 'rounds' ? '弾薬箱' : '封入品';
    assert.equal(kindName(d), word, d.id);
    assert.deepEqual(factRows(newItem(d.id)).filter(r => r.k === '種類').map(r => r.v), [word], d.id);
  }
  const jobs = ALL_TASKS.filter(t => t.goal.cat);
  assert.ok(jobs.some(t => t.goal.cat === lunch.cat));
  for (const t of jobs) {
    const real = all.find(d => !d.coast && d.cat === t.goal.cat && d.rarity < 5);
    p.stash.items = [];
    for (const d of [lunch, rounds, real]) assert.ok(autoPlace(p.stash, newItem(d.id)));
    p.tasks[t.id] = { state: 'active', progress: 0 };
    assert.deepEqual(handoverList(p, t), [real.id], t.id);
    assert.ok(usesOf(p, real.id).some(u => u.id === t.id) && !usesOf(p, lunch.id).some(u => u.kind === 'task'), t.id);
  }
  for (p.flags.demand = 0; p.flags.demand < BROKER.hotCats.length * 3; p.flags.demand += 3) assert.ok(!isHotItem(p, lunch.id) && !isHotItem(p, rounds.id));
  assert.ok(facets([newItem(lunch.id), newItem(rounds.id)]).cats.every(r => r[2] === 0));
});

test('open all 1,887 boxes, including split stacks. Each item lands in the warehouse once and is discovered', () => {
  for (const d of boxes) {
    const p = { stash: makeGrid(12, 10, 'stash') }, it = newItem(d.id);
    assert.ok(autoPlace(p.stash, it)); assert.ok(unseal(p, it, p.stash).ok, d.id);
    for (const e of p.stash.items) {
      assert.notEqual(e.it, it);
      assert.ok(!e.it.n || e.it.n <= def(e.it).stack);
      assert.ok(inDex(p, e.it.id), e.it.id);
    }
    assert.deepEqual(tidy(p.stash.items.map(e => [e.it.id, e.it.n || 1])), tidy(d.parcel.map(a => [a.id, a.n])), d.id);
    assert.equal(unseal(p, it, p.stash).ok, false);
  }
});

test('partial stack merges roll back exactly. A bag, the stash and an unowned grid have different rules', () => {
  const d = boxes.find(b => b.parcel.length === 1 && b.parcel[0].n > def(b.parcel[0].id).stack);
  const [{ id, n }] = d.parcel, count = def(id).stack - 1;
  const p = newProfile(), item = newItem(d.id), grid = p.loadout.backpack.g;
  grid.items = []; autoPlace(grid, item);
  const rounds = newItem(id, { n: count });
  p.stash = makeGrid(2, 1, 'stash'); autoPlace(p.stash, rounds);
  const before = structuredClone(p);
  assert.equal(unseal(p, item, grid).ok, false);
  assert.deepEqual(p, before);
  p.stash.w++;
  assert.equal(unseal(p, item, { ...grid }).ok, false);
  // A confirmation from an earlier hub session must not cash in a carried box during a raid.
  p.inRaid = { at: 10 };
  const during = structuredClone(p);
  assert.equal(unseal(p, item, grid).ok, false);
  assert.deepEqual(p, during);
  p.inRaid = null;
  item.issued = true; assert.equal(unseal(p, item, grid).ok, false); delete item.issued;
  assert.ok(unseal(p, item, grid).ok);
  assert.equal(p.stash.items[0].it, rounds);
  assert.equal(rounds.n, def(id).stack);
  assert.equal(grid.items.length, 0);
  assert.equal(p.stash.items.reduce((x, e) => x + e.it.n, 0), n + count);
});

test('orders respect access, money and space. A failed purchase never spends credits or discovers goods', () => {
  const p = newProfile();
  assert.equal(marketOffer(p, 'bandage'), null);
  for (const d of COAST) {
    const offer = marketOffer(p, d.id);
    assert.equal(offer.def, d);
    assert.equal(offer.locked, p.level < marketLevel(d));
    if (d.map) assert.ok(offer.minLevel >= (MAPS[d.map].minLevel || 1));
    assert.ok(offer.price >= d.value);
  }
  const d = group('kits').find(b => b.rarity === 5), o = marketOffer(p, d.id);
  p.credits = o.price;
  assert.equal(buy(p, o).ok, false);
  p.level = o.minLevel;
  p.stash = makeGrid(1, 1, 'stash');
  const open = marketOffer(p, d.id);
  assert.equal(buy(p, open).ok, false);
  assert.ok(!inDex(p, d.id)); assert.equal(p.credits, o.price);
  p.stash = makeGrid(10, 5, 'stash'); p.credits--;
  assert.equal(buy(p, open).ok, false);
  p.credits++;
  assert.ok(buy(p, open).ok);
  assert.equal(p.credits, 0); assert.ok(inDex(p, d.id));
  assert.equal(p.stash.items[0].it.id, d.id);
  assert.ok(!d.parcel.every(a => inDex(p, a.id)));
});

test('braces work only beside a mounted sight. Every kit for a gun actually fits that gun', () => {
  const guns = all.filter(g => g.type === 'weapon');
  for (const d of group('tac')) {
    assert.ok(d.mount);
    const w = guns.find(g => partFits(g, d)), sight = all.find(s => s.slot === 'st' && partFits(w, s));
    assert.ok(sight && w, d.id);
    assert.ok(fitsOwned(d, [newItem(w.id)]));
    const mount = gunDef(newItem(w.id, { p: { tac: d.id } }));
    const both = gunDef(newItem(w.id, { p: { tac: d.id, st: sight.id } }));
    close(mount.bloomRecover, w.bloomRecover * (1 + (d.mod.stl || 0) / 100));
    close(both.bloomRecover, mount.bloomRecover + w.bloomRecover * ((sight.mod.stl || 0) + 3) / 100);
  }
  for (const b of group('rounds')) {
    const w = guns.find(g => g.caliber === def(b.parcel[0].id).caliber);
    assert.ok(w && fitsOwned(b, [newItem(w.id)]));
    assert.ok(!fitsOwned(b, [newItem(guns.find(g => g.caliber !== w.caliber).id)]));
  }
});

test('all twelve pack specialties reduce only the intended load, with no discount to the pack itself', () => {
  const targets = new Set();
  for (const d of group('box')) {
    targets.add(d.cradle);
    const bag = newItem(d.id);
    const own = all.find(v => v.type === d.cradle && v.w <= bag.g.w && v.h <= bag.g.h);
    const other = all.find(v => v.type !== d.cradle && v.w === 1 && v.h === 1 && !v.grid);
    const a = newItem(own.id), b = newItem(other.id);
    assert.ok(autoPlace(bag.g, a) && autoPlace(bag.g, b), d.id);
    close(itemWeight(bag), d.weight + (1 + (d.load || 0) / 100) * (itemWeight(a) * (1 - d.relief / 100) + itemWeight(b)));
  }
  assert.equal(targets.size, 12);
});

test('coastal marks point to real boxes on the right coast. Equipment has distinct effects', () => {
  for (const d of [...group('chart'), ...group('scope')]) {
    if (d.points) {
      assert.equal(d.points.length, new Set(d.points).size);
      for (const id of d.points) assert.equal(LOCK_BY_ID[id].map, d.map);
    } else assert.ok(d.survey === 'near' || (d.survey && [38, 68, 105].includes(d.radius)));
    // a gauge calls what it looks for by the name that stands on the thing itself
    const thing = d.survey === 'supply' ? SUPPLY_CRATE.name : CONTAINERS[d.survey]?.name;
    if (thing) assert.ok(d.desc.includes(thing), d.name + ' / ' + thing);
  }
  for (const d of group('blade')) assert.ok(d.blade && d.pick && d.uses > 1);
  for (const d of group('throw')) assert.ok(d.cast && d.thr >= 13);
  for (const d of group('tool')) assert.ok(d.plate && d.fix === 'armor');
  for (const d of group('band')) assert.ok(d.band && Object.values(d.fx).some(v => v > 0));
});

test('a dearer close-combat tool fights better, and every kind of tool has a way of its own', () => {
  const list = group('blade'), might = d => d.blade.power / d.blade.rest * Math.sqrt(d.blade.reach / 1.3), n = list.length;
  const rank = f => new Map([...list].sort((a, b) => f(a) - f(b)).map((d, i) => [d, i])), a = rank(d => d.value), b = rank(might);
  const rho = 1 - 6 * list.reduce((s, d) => s + (a.get(d) - b.get(d)) ** 2, 0) / (n * (n * n - 1));
  assert.ok(rho > .85, 'price and strength go together only by ' + rho.toFixed(2));
  const outdone = (d, e) => e.value < d.value / 4 && e.blade.power >= d.blade.power && e.blade.reach >= d.blade.reach && e.blade.rest <= d.blade.rest;
  assert.deepEqual(list.filter(d => list.some(e => outdone(d, e))).map(d => d.name), []);
  const mean = (end, f) => { const l = list.filter(d => end.test(d.name)); assert.ok(l.length >= 9, String(end)); return l.reduce((s, d) => s + f(d.blade), 0) / l.length; };
  assert.ok(mean(/小刀$/, x => x.rest) < mean(/斧$/, x => x.rest) - .15);        // a knife is quick, an axe heavy
  assert.ok(mean(/くさび$/, x => x.power) > mean(/小刀$/, x => x.power) + 8);    // a wedge hits hard at arm's length
  assert.ok(mean(/鉤$/, x => x.reach) > mean(/くさび$/, x => x.reach) + .2);     // a hook reaches far
});

test('an armband gives for its money about what the older auxiliary gear gives', () => {
  const net = d => [...['hear', 'sight', 'fog', 'aim'].map(k => [k, d[k] || 0]), ...Object.entries(d.fx || {})].reduce((s, [k, v]) => s + v / (FX_STEP[k] || 10), 0);
  const older = all.filter(d => d.type === 'aux' && !d.coast && !d.nv && !d.heat && !d.flash), mean = l => l.reduce((s, d) => s + net(d), 0) / l.length;
  for (const r of [1, 2]) {
    const was = mean(older.filter(d => d.rarity === r)), is = mean(group('band').filter(d => d.rarity === r));
    assert.ok(is < was * 1.15 && is > was * .6, 'rarity ' + r + ': ' + is.toFixed(2) + ' against ' + was.toFixed(2));
  }
});

test('the drawing of a box of ammunition says what gun it is for', () => {
  for (const d of group('rounds')) {
    assert.equal(d.rounds, def(d.parcel[0].id).caliber, d.name);
    assert.equal(iconOpts(d).caliber, d.rounds);
  }
});

test('nothing from the market takes more off every hit than the best older gear of its rarities', () => {
  const res = d => d.fx?.res || 0, top = Math.max(...all.filter(d => !d.coast && !d.issue && d.rarity <= 5).map(res));
  assert.equal(top, 4);
  const strong = COAST.filter(d => res(d) > top).map(d => d.id + ' ' + res(d));
  assert.deepEqual(strong, [], 'an armband for 2,000 CR must not outdo a 幻 vest');
  assert.ok(COAST.filter(d => res(d) > 0).length >= 27);
});

test('the ten market categories are available as one discovery chapter, without giving away unknown names', async () => {
  const { dexRows, dexTally } = await import('../js/ui/dexui.js');
  const { MARKET_GROUPS } = await import('../js/game/coastshop.js');
  const p = newProfile(), q = { type: 'market', sub: '', rar: 0, own: '', q: '' };
  const t = dexTally(p, q);
  assert.deepEqual(t.market.all, [0, 3558]);
  assert.equal(Object.keys(t.market).length, 11);
  for (const k of Object.keys(MARKET_GROUPS)) {
    const ids = dexRows(p, { ...q, sub: k }).map(r => r.d.id);
    assert.deepEqual(t.market[k], [0, ids.length]);
    assert.deepEqual(ids.sort(), group(k).map(d => d.id).sort());
  }
  const d = COAST[5];
  assert.equal(dexRows(p, { ...q, q: d.name }).filter(r => r.d.id === d.id).length, 0);
  dexAdd(p, [d.id]);
  assert.equal(dexRows(p, { ...q, q: d.name })[0].d.id, d.id);
});

test('short names are whole words: they label the strike button in a raid and the list of marks on the map', () => {
  for (const [name, word] of [['船大工の斧', '斧'], ['鉄のくさび', 'くさび'], ['危険区図', '危険図'], ['西中区図', '西中図'], ['東中区図', '東中図']]) {
    const list = COAST.filter(d => d.name.endsWith(name));
    assert.ok(list.length >= 4, name);
    for (const d of list) assert.ok(d.short.endsWith(word), d.name + ' → ' + d.short);
  }
  const guides = [...group('chart'), ...group('scope')];
  assert.equal(new Set(guides.map(d => d.short)).size, guides.length);
});

test('the drawing of a close-combat tool shows the shape its name speaks of', () => {
  // js/render/ico_coastkit.js draws by iv >> 3: 0, 1 and 3 a slim blade, 2 a broad one, 4 an axe head, 5 a scraper, 6 a wedge, 7 a bar with a claw, 8 an anchor hook
  const shapes = [[/斧|おの/, [4]], [/なた$/, [2]], [/切り$|小刀$|包丁$/, [0, 1, 3]], [/かき$/, [5]], [/くさび$/, [6]], [/棒$|くぎ抜き$/, [7]], [/かぎ$|鉤$/, [8]]];
  let seen = 0;
  for (const d of group('blade')) for (const [word, forms] of shapes) if (word.test(d.name)) { seen++; assert.ok(forms.includes(d.iv >> 3), d.name + ' .' + d.iv); }
  assert.equal(seen, 90);
});

test('a mount is drawn with a lamp exactly when it brings an aiming light', () => {
  for (const d of group('tac')) {
    assert.equal(d.iv >= 32, !!d.laser, d.name);
    assert.equal(/光点/.test(d.desc), !!d.laser, d.name);
  }
});

test('the winter crossing keeps the first 3,279 entries and adds exactly three choices per new use reference', () => {
  const old = COAST.slice(0, 3279);
  const totals = (list) => Object.fromEntries([...new Set(list.map(marketGroup))].map(k => [k, list.filter(d => marketGroup(d) === k).length]));
  assert.equal(old.length, 3279);
  assert.deepEqual(totals(old), { tac: 1011, throw: 42, blade: 81, band: 117, tool: 114, box: 144, rounds: 687, kits: 1011, chart: 21, scope: 51 });
  assert.deepEqual(totals(WINTER), { tac: 17 * 3, blade: 3 * 3, box: 6 * 3, rounds: 3, kits: 62 * 3, chart: 2 * 3, scope: 2 * 3 });
  assert.equal(old.filter(d => d.parcel).length, 1698);
  assert.equal(dexAdd(newProfile(), old.map(d => d.id)).length, 3279);
});

test('the two winter gauges combine their readings before choosing three markers. Vault shelves stay hidden', () => {
  const at = (n) => ({ x: TILE * n, y: 0 });
  for (const radius of [38, 68, 105]) {
    const probe = (survey) => newItem(WINTER.find(d => d.survey === survey && d.radius === radius).id);
    const r = {
      player: at(0), map: { id: 'port' },
      extracts: [1, 3, radius, radius + 1].map(n => ({ x: n * TILE - 4, y: -6, w: 8, h: 12, name: '船' + n })),
      switches: [{ ...at(2), on: false }, { ...at(.5), on: true }],
      containers: [
        { ...at(.5), name: '奥', kind: 'safe', vault: true },
        { ...at(.6), name: '扉', kind: 'safe', door: { vault: true } },
        { ...at(.7), name: '済', kind: 'safe', searched: true },
        { ...at(.8), name: '開', kind: 'crate', lock: { open: true } },
        { ...at(1), name: '一', kind: 'safe', lock: { open: false } },
        { ...at(2), name: '二', kind: 'crate', lock: { open: false } },
        { ...at(radius), name: '三', kind: 'safe' },
        { ...at(radius + .1), name: '外', kind: 'safe' },
      ],
    };
    r.locks = r.containers.filter(c => c.lock);
    const marks = (k) => surveyMarks(r, [probe(k), probe(k)]).map(q => q.name);
    assert.deepEqual(marks('return'), ['船1', '制御盤', '船3']);
    r.switches[0].on = true;
    assert.deepEqual(marks('return'), ['船1', '船3', '船' + radius]);
    r.extracts.shift();
    assert.deepEqual(marks('return'), ['船3', '船' + radius]);
    assert.deepEqual(marks('sealed'), ['一', '二', '三']);
    r.containers[4].searched = true;
    assert.deepEqual(marks('sealed'), ['二', '三']);
    r.stations = [];
    assert.deepEqual(marks('return'), []);
    assert.deepEqual(marks('sealed'), []);
  }
});

test('a sealed box is called what it is, and no delivery takes it for its kind of goods', () => {
  const p = newProfile(), t = taskDef('to_parts');
  p.level = t.minLevel; p.credits = 1e6; p.stash.items = [];
  p.tasks[t.id] = { state: 'active', progress: 0 };
  // six boxes of meals used to be the six machine parts: 10,248 CR at the counter for 15,000 CR and a welding set
  const like = boxes.filter(d => d.cat === t.goal.cat && d.rarity < 5);
  const cheap = like.reduce((a, b) => (marketOffer(p, a.id).price < marketOffer(p, b.id).price ? a : b));
  assert.ok(marketLevel(cheap) <= p.level);
  for (let i = 0; i < t.goal.n; i++) assert.ok(buy(p, marketOffer(p, cheap.id)).ok);
  assert.deepEqual(handoverList(p, t), []);
  assert.equal(handover(p, t.id).ok, false);
  assert.equal(p.stash.items.length, t.goal.n);
  assert.equal(handoverWarning(p, newItem(cheap.id)), '');
  assert.ok(!usesOf(p, cheap.id).some(u => u.kind === 'task'));
  const part = all.find(d => d.cat === t.goal.cat && !d.coast && d.rarity < 5);
  assert.ok(autoPlace(p.stash, newItem(part.id)));
  assert.deepEqual(handoverList(p, t), [part.id]);
  assert.ok(usesOf(p, part.id).some(u => u.kind === 'task' && u.id === t.id));
  for (const d of boxes) {
    const name = marketGroup(d) === 'rounds' ? '弾薬箱' : '封入品';
    assert.equal(kindName(d), name, d.id);
    assert.equal(factRows(newItem(d.id)).find(r => r.k === '種類').v, name, d.id);
  }
});
