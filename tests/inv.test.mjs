// node --test tests/*.test.mjs — the inventory: order among 3,279 kinds of things, fitting parts in a raid, the body panel.
import test from 'node:test';
import assert from 'node:assert';
import { CAT_NAMES, ITEMS, TYPE_NAMES } from '../js/data/items.js';
import { newItem, def, itemSize, itemValue, wear } from '../js/game/itemutil.js';
import { makeGrid, autoPlace, place } from '../js/game/inventory.js';
import { newProfile, sellPrice } from '../js/game/profile.js';
import { SETS } from '../js/data/sets.js';
import { usesOf } from '../js/ui/itemfacts.js';
import {
  SORTS, better, bestFind, bulkSale, facets, filterName, findScore, finder, fold, groupKinds, isValuable, isWanted, keepCount, keeps, kindRank, layOut, packAs, perCell, rarOf, search, sortItems, sortKinds, strength,
} from '../js/ui/invlist.js';
import { gunScore } from '../js/game/gunscore.js';
import { GridView, oneOf } from '../js/ui/invgrid.js';
import { standing } from '../js/ui/invcard.js';
import { reads, unread } from '../js/ui/kana.js';

test('a pad can follow a key and its relic through off-screen rows, but stops before empty shelves', () => {
  const key = newItem('key_atoll'), helm = newItem('relic_glass'), sack = newItem('relic_well');
  const view = Object.assign(Object.create(GridView.prototype), {
    grid: makeGrid(10, 64, 'stash'), vis: Infinity, band: [18, 30], map: new Map([[helm, {}]]),
  });
  place(view.grid, key, 0, 2);
  place(view.grid, helm, 0, 20);
  place(view.grid, sack, 0, 40);
  const more = () => [view.moreRows('up'), view.moreRows('down')];
  assert.deepEqual(more(), [true, true]);
  view.vis = 2;
  assert.deepEqual(more(), [true, false]);
  view.vis = Infinity;
  view.band = [34, 48]; view.map = new Map([[sack, {}]]);
  assert.deepEqual(more(), [true, false]);
  view.band = [0, 14]; view.map = new Map([[key, {}]]);
  assert.deepEqual(more(), [false, true]);
  view.band = null;
  assert.deepEqual(more(), [false, false]);
});

const KINDS = Object.keys(ITEMS);
const everything = () => KINDS.map((id) => newItem(id));
const names = (l) => l.map((it) => def(it).name);
const byType = (type, f = () => true) => Object.values(ITEMS).filter((d) => d.type === type && f(d));

test('filters: every type and every kind of goods has one, and together they show every item exactly once', () => {
  const all = everything(), f = facets(all);
  assert.equal(f.all, KINDS.length);
  assert.deepEqual(f.types.map((r) => r[1]), Object.values(TYPE_NAMES));
  assert.deepEqual(f.cats.map((r) => r[1]), Object.values(CAT_NAMES));
  assert.equal(f.types.reduce((s, r) => s + r[2], 0), KINDS.length);
  for (const [k, name, n] of [...f.types, ...f.cats]) {
    assert.equal(all.filter(keeps(k)).length, n, k);
    assert.equal(filterName(k), name);
  }
  assert.equal(all.filter(keeps('all')).length, KINDS.length);
  assert.equal(all.filter(keeps('t:nothing of the kind')).length, 0);
});

test('guns by what they are good at, and 強い順: the strongest gun first, then rounds and plates by what they can do', () => {
  const all = everything(), f = facets(all), guns = all.filter(keeps('t:weapon')), rows = f.guns();
  assert.deepEqual(rows.map((r) => r[0]), ['g:strong', 'g:near', 'g:mid', 'g:far', 'g:plate']);
  for (const [k, name, n] of rows) {
    const l = all.filter(keeps(k));
    assert.ok(n === l.length && n > 10 && n < guns.length / 2 && l.every((it) => def(it).type === 'weapon'), name + ': ' + n);
    assert.equal(filterName(k), name);
  }
  assert.ok(all.filter(keeps('g:strong')).every((it) => 'SA'.includes(gunScore(it).g)));
  assert.equal(all.filter(keeps('g:nothing of the kind')).length, 0);
  const l = sortItems(all, 'strong'), pick = (t) => l.filter((it) => def(it).type === t), down = (q, v) => q.every((it, i) => !i || v(q[i - 1]) >= v(it) - 1e-6);
  assert.equal(l[0].id, 'dawn_gun');
  for (const t of ['weapon', 'ammo', 'armor', 'helmet']) assert.ok(down(pick(t), (it) => strength(it)), t);
  assert.ok(down(pick('weapon'), (it) => gunScore(it).n) && pick('weapon').length === l.findIndex((it) => def(it).type !== 'weapon'), 'kind by kind');
  assert.ok(def(pick('ammo')[0]).pen > def(pick('ammo').at(-1)).pen && def(pick('armor')[0]).tier > def(pick('armor').at(-1)).tier);
});

test('filter 必要な品: what a job, a collection or an upgrade asks for, not what can only be swapped or built with', () => {
  const p = newProfile(), all = everything();
  const want = all.filter(keeps('want', p));
  assert.ok(want.length > 50 && want.length < KINDS.length / 3, String(want.length));
  for (const it of want) assert.ok(usesOf(p, it.id).some((u) => ['task', 'set', 'upgrade'].includes(u.kind)), it.id);
  assert.equal(facets(all, p).want, want.length);
  const set = SETS[0];
  assert.ok(isWanted(p, set.items[0]));
  p.sets = { ...(p.sets || {}) };
  assert.equal(filterName('want'), '必要な品');
});

test('order: every mode keeps every item, 種類 goes by the catalogue, the others by their number', () => {
  const all = everything();
  for (const m of Object.keys(SORTS)) assert.equal(new Set(sortItems(all, m)).size, all.length, m);
  const kinds = sortItems(all, 'kind');
  for (let i = 1; i < kinds.length; i++) assert.ok(kindRank(def(kinds[i - 1])) <= kindRank(def(kinds[i])));
  const types = [...new Set(kinds.map((it) => def(it).type))];
  assert.deepEqual(types, Object.keys(TYPE_NAMES), 'types in the order of the filter buttons');
  const down = (l, f) => l.every((it, i) => !i || f(l[i - 1]) >= f(it));
  assert.ok(down(sortItems(all, 'value'), itemValue));
  assert.ok(down(sortItems(all, 'cell'), perCell));
  assert.ok(down(sortItems(all, 'rarity'), (it) => rarOf(def(it))));
  const sorted = sortItems(all, 'rarity').map(it => rarOf(def(it)));
  assert.deepEqual(sorted.slice(0, 38), [8, 8, 8, ...Array(34).fill(7), 6], 'the three of 暁級, then four atoll relics and thirty shore treasures, followed by 幻');
  assert.equal(sorted.filter(r => r < 7)[0], 6);
});

test('a flat thing in a small cell shows its name or its number, never both over each other', () => {
  const gun = { type: 'weapon' }, med = { type: 'med' };
  assert.deepEqual(oneOf(gun, 'アマA22', '6/7', 1, 52), ['アマA22', '']);
  assert.deepEqual(oneOf(med, '止血パッド', '3', 1, 52), ['', '3']);
  assert.deepEqual(oneOf(med, '包帯', '3', 1, 52), ['包帯', '3'], 'both fit');
  assert.deepEqual(oneOf(gun, 'アマA22', '6/7', 2, 52), ['アマA22', '6/7'], 'one above the other');
  assert.deepEqual(oneOf(gun, 'アマA22', '', 1, 52), ['アマA22', '']);
});

test('packing a grid in a given order keeps every item, fills stacks and turns nothing on its side for good', () => {
  const g = makeGrid(10, 40, 'stash'), ammo = byType('ammo')[0];
  for (const id of ['g_dc_unsent', 'ar_kestrel', 'bandage', 'v_watch', 'vest_plate']) if (ITEMS[id]) autoPlace(g, newItem(id));
  autoPlace(g, newItem(ammo.id, { n: 3 })); place(g, newItem(ammo.id, { n: 4 }), 9, 39);
  const before = g.items.length, items = sortItems(g.items.map((e) => e.it), 'value');
  assert.deepEqual(packAs(g, items), []);
  assert.equal(g.items.length, before - 1, 'the two stacks of the same round are one');
  assert.equal(g.items.find((e) => e.it.id === ammo.id).it.n, 7);
});

test('a filtered stash is laid out without overlaps, without turning anything and without touching the items', () => {
  const all = sortItems(everything(), 'kind'), r = all.map((it) => it.r), g = layOut(all, 10);
  assert.equal(g.items.length, all.length);
  const seen = new Set();
  for (const { it, x, y } of g.items) {
    const [w, h] = itemSize(it);
    assert.ok(x >= 0 && x + w <= 10 && y >= 0 && y + h <= g.h, it.id);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (y + j) * 10 + x + i; assert.ok(!seen.has(k), it.id); seen.add(k); }
  }
  assert.deepEqual(all.map((it) => it.r), r);
  assert.ok(seen.size > g.h * 10 * 0.85, 'hardly any holes: ' + seen.size + ' of ' + g.h * 10);
});

test('the same kinds stand together with their number and value; free-issue goods and filled bags apart', () => {
  const a = newItem('bandage'), b = newItem('bandage'), c = newItem('bandage', { issued: true }), bag = newItem('bp_day'), full = newItem('bp_day');
  autoPlace(full.g, newItem('v_watch'));
  const l = groupKinds([a, b, c, bag, full]);
  assert.deepEqual(l.map((g) => g.its.length), [2, 1, 1, 1]);
  assert.equal(l[0].value, itemValue(a) * 2);
  const many = Array.from({ length: 9 }, () => newItem('bandage')).concat(newItem('v_watch'));
  assert.equal(sortKinds(many, 'value')[0].id, itemValue(a) * 9 > itemValue(many[9]) ? 'bandage' : 'v_watch');
});

test('search: by name, kind, caliber and effect; width, capitals and katakana do not matter; several words narrow it down', () => {
  const all = everything(), find = (q) => names(search(all, q));
  const gun = ITEMS.ar_kestrel.name;
  assert.equal(find('ケストレル')[0], gun);
  assert.deepEqual(find('けすとれる'), find('ケストレル'));
  assert.deepEqual(find('５．５６'), find('5.56'));
  assert.ok(find('5.56').length > 20);
  for (const g of ['12', '20']) assert.ok(find(g + 'ga').length > 10 && find(g + 'ga').every((n) => find(g + 'ゲージ').includes(n)), 'a gauge is found the way it is spoken');
  const mags = search(all, 'ケストレル 弾倉').map((it) => def(it));
  assert.ok(mags.length > 3 && mags.every((d) => d.name.includes('ケストレル') && d.slot === 'mag'), 'also the drum, which is a magazine without the word in its name');
  assert.equal(search(all, '幻').filter((it) => rarOf(def(it)) === 6).length, byKind(6));
  assert.equal(search(all, '秘宝級').length, 34);
  assert.equal(search(all, 'ひほうきゅう', reads).length, 34);
  assert.equal(find('').length, all.length);
  assert.equal(find('ない品物の名前').length, 0);
  // the name counts more than what the thing is good for
  const f = finder('止血');
  assert.ok(f(Object.values(ITEMS).find((d) => d.name.includes('止血'))) > f(Object.values(ITEMS).find((d) => d.type === 'med' && !d.name.includes('止血') && d.use.bl)));
  assert.equal(fold('ＡＰ弾「凪」 '), 'ap弾凪');
});
const byKind = (r) => Object.values(ITEMS).filter((d) => d.rarity === r).length;

test('search by reading: kana find the kanji, however far they are typed', () => {
  const all = everything(), find = (q) => names(search(all, q, reads));
  for (const [q, re] of [['だんやく', /弾|弾薬/], ['しょうおんき', /消音器/], ['ほうたい', /包帯/], ['しけつ', /止血/], ['きゅうきゅうばこ', /救急箱/], ['かいちゅうでんとう', /懐中電灯/], ['だんそう', /弾倉/], ['とけい', /時計/], ['めがね', /眼鏡/], ['ともる', /灯る/]]) {
    const l = find(q);
    assert.ok(l.length && l.some((n) => re.test(n)), q + ' → ' + l.slice(0, 4));
  }
  assert.ok(find('ほう').length >= find('ほうたい').length, 'a word can be typed half');
  assert.ok(reads('止血帯', 'しけつたい') && reads('薬莢の箱'.replace('莢', '量'), 'やく'));
  assert.ok(!reads('止血帯', 'ほうたい'));
  assert.ok(reads('日々の糧', 'ひびの') && reads('ヴァルチャーの銃床', 'ばるちゃ') && !reads('日々の糧', 'ひびび'));
  // the readings people type first, also where one of them already holds the kana behind the kanji (包み)
  for (const [q, re] of [['ふなやど', /舟宿/], ['とあみ', /投網/], ['たび', /足袋/], ['じゃり', /砂利/], ['まくあけ', /幕開け/], ['にあげ', /荷上げ/], ['きっぷ', /切符/], ['とんや', /問屋/], ['つらら', /氷柱/], ['いさりび', /漁火/],
    ['しけ', /時化/], ['ざぶとん', /座布団/], ['さしもの', /指物/], ['あんどん', /行灯/], ['つつみ', /包み/],
    // words of the shore that are not read kanji by kanji
    ['ゆうばえ', /夕映/], ['なごり', /名残/], ['しぐれ', /時雨/], ['ひばり', /雲雀/], ['ひとで', /海星/], ['ほら', /法螺/], ['ひうお', /氷魚/], ['こがね', /黄金/], ['びゃくや', /白夜/],
    ['みかん', /蜜柑/], ['ふぶき', /吹雪/], ['はれま', /晴間/], ['あじろ', /網代/]]) {
    if (Object.values(ITEMS).some((d) => re.test(d.name))) assert.ok(find(q).some((n) => re.test(n)), q + ' → ' + find(q).slice(0, 4));
    else assert.ok(reads(re.source, q), q);
  }
  assert.equal(find('ぬるぽっぺ').length, 0);
});

test('search by reading knows every kanji an item name is written with', () => {
  const miss = new Set();
  for (const d of Object.values(ITEMS)) for (const c of unread(d.name + (d.short || ''))) miss.add(c);
  assert.deepEqual([...miss], []);
});

test('a search over the whole catalogue takes no time a player would notice', () => {
  const all = everything();
  search(all, 'あ', reads);
  const t = process.cpuUsage();   // the work itself: a clock on the wall would also count the other test files that share the processor
  for (const q of ['だ', 'だん', 'だんや', 'だんやく', '弾薬', '5.56']) search(all, q, reads);
  const u = process.cpuUsage(t), ms = (u.user + u.system) / 6000;
  assert.ok(ms < 60, 'ms per letter: ' + ms.toFixed(1));
});

test('a slip, a casket and an お守り are found by what they are, written or read, and a list says it too', async () => {
  const { factLine } = await import('../js/ui/itemfacts.js');
  const all = Object.values(ITEMS), is = { card: ['霧札', 'きりふだ'], chart: ['宝の地図', 'たからのちず'], page: ['日誌', 'にっし'], bounty: ['懸賞状', 'けんしょうじょう'] };
  const rows = [...Object.entries(is).map(([k, q]) => [all.filter((d) => d.slip === k), q]), [all.filter((d) => d.casket), ['封じ箱', 'ふうじばこ']], [all.filter((d) => d.type === 'charm'), ['お守り', 'おまもり']]];
  for (const [l, q] of rows) for (const w of q) { const f = finder(w, reads); assert.ok(l.length > 50 && l.every((d) => f(d)), w + ' ' + l.find((d) => !f(d))?.name); }
  assert.ok(all.filter((d) => d.slip).every((d) => factLine(d) !== '札と地図'), 'not only 「札と地図」');
});

test('an opened search field reads ahead in bites, and finds the same as without', async () => {
  const L = await import('../js/ui/invlist.js?ahead'), K = await import('../js/ui/kana.js?ahead'), all = Object.values(ITEMS);
  let n = 0, old = 0, turns = 0;
  L.readAhead(all, () => { old++; });
  L.readAhead(all, (t, q) => { n++; return K.reads(t, q); });
  assert.equal(n, 0, 'the tap on the field comes first');
  while (n < all.length * 2) { await new Promise((r) => setTimeout(r, 1)); turns++; }
  assert.ok(turns > 2, 'everything else gets its turn in between');
  assert.equal(old, 0, 'only for the field that was opened last');
  for (const q of ['し', 'しょうおん', '弾倉', '9mm', 'ケストレル 弾倉']) { const f = L.finder(q, K.reads), g = finder(q, reads); assert.ok(all.every((d) => f(d) === g(d)), q); }
});

test('a bulk sale leaves what somebody wants, free-issue goods, filled bags and 幻 things', () => {
  const p = newProfile(), wanted = SETS[0].items[0], loose = Object.values(ITEMS).find((d) => d.type === 'med' && d.rarity < 4 && !usesOf(p, d.id).length).id;
  assert.ok(isWanted(p, wanted) && loose);
  const rare = Object.values(ITEMS).find((d) => d.rarity === 6 && d.type === 'valuable').id;
  const bag = newItem('bp_day'); autoPlace(bag.g, newItem('v_watch'));
  const l = [newItem(wanted), newItem(wanted), newItem(loose), newItem(loose), newItem(rare), newItem('bandage', { issued: true }), bag];
  const keep = keepCount(p, wanted);
  assert.ok(keep >= 1);
  const s = bulkSale(p, l);
  assert.equal(s.keep.filter((it) => it.id === wanted).length, Math.min(2, keep));
  assert.deepEqual(s.sell.filter((it) => it.id === loose).length, 2);
  for (const it of [l[4], l[5], bag]) assert.ok(s.keep.includes(it), it.id);
  assert.equal(s.cr, s.sell.reduce((n, it) => n + sellPrice(it, p), 0));
  assert.equal(s.sell.length + s.keep.length, l.length);
  assert.equal(s.n, s.sell.reduce((n, it) => n + (it.n || 1), 0));
});

test('a bulk sale takes the sealed boxes, blades, plates, launchers and charts nobody asks for: how a thing works is no reason to keep it', () => {
  const p = newProfile(), said = (d) => { const u = usesOf(p, d.id); return u.length > 0 && u.every((x) => x.kind === 'find' || x.kind === 'map'); };
  const goods = ['parcel', 'blade', 'plate', 'cast', 'points', 'survey'].map((k) => Object.values(ITEMS).find((d) => d[k] && d.rarity < 6 && said(d)));
  assert.ok(goods.every(Boolean));
  for (const d of goods) {
    assert.equal(keepCount(p, d.id), 0, d.id);
    assert.equal(bulkSale(p, [newItem(d.id), newItem(d.id)]).sell.length, 2, d.id);
  }
  // what is still needed for a swap, a recipe or a lesson stays as before
  for (const d of Object.values(ITEMS)) for (const u of usesOf(p, d.id)) assert.ok(u.n > 0 || u.kind === 'find' || u.kind === 'map', d.id + ' ' + u.kind);
});

test('a bulk sale leaves cards, charts and caskets alone, and one of each sheet that is not read yet', () => {
  const p = newProfile(), l = ['fc_wall1', 'fc_wall1', 'tc_p03', 'ck_med1', 'dp_03', 'dp_03', 'dp_04'].map((id) => newItem(id));
  p.slips.read = [4];
  const s = bulkSale(p, l);
  assert.deepEqual(s.sell.map((it) => it.id).sort(), ['dp_03', 'dp_04']);
});

test('the best find: value per cell, rarity and what somebody wants; scrap is not worth a word', () => {
  const p = newProfile(), scrap = sortItems(everything().filter((it) => def(it).type === 'junk'), 'value').slice(-6);
  assert.equal(bestFind(scrap, p), null);
  assert.equal(bestFind([], p), null);
  const dear = sortItems(everything().filter((it) => def(it).type === 'valuable' && rarOf(def(it)) === 5), 'cell')[0];
  assert.equal(bestFind([...scrap, dear], p), dear);
  const x = newItem(Object.values(ITEMS).find((d) => d.rarity === 6).id);
  assert.equal(bestFind([dear, x], p), x);
  const w = newItem(SETS[0].items[0]);
  assert.ok(findScore(w, p) > findScore(w, null));
  assert.ok(isValuable(dear) && !isValuable(scrap[5]));
});

test('better or worse than what is worn: protection, condition, room; other kinds of gear are not compared', () => {
  const vest = (tier) => newItem(byType('armor', (d) => d.tier === tier)[0].id);
  assert.equal(better(vest(5), vest(2)), 1);
  assert.equal(better(vest(2), vest(5)), -1);
  const worn = vest(4), fresh = newItem(worn.id); worn.d = wear(worn)[2] * 0.2;
  assert.equal(better(fresh, worn), 1);
  assert.equal(better(fresh, newItem(fresh.id)), 0);
  assert.equal(better(vest(4), newItem(byType('helmet')[0].id)), 0);
  assert.equal(better(vest(4), null), 0);
  const bags = byType('backpack').sort((a, b) => a.grid[0] * a.grid[1] - b.grid[0] * b.grid[1]);
  assert.equal(better(newItem(bags.at(-1).id), newItem(bags[0].id)), 1);
  assert.equal(better(newItem('bandage'), newItem('bandage')), 0);
  // a gun: the arrow and the letters beside it never say two things, whatever is compared
  const guns = byType('weapon').map(d => newItem(d.id)), face = new Map(guns.map(it => [it, gunScore(it)]));
  for (const a of guns) for (const b of guns) {
    const m = better(a, b), x = face.get(a), y = face.get(b);
    assert.ok(m ? m === Math.sign(x.n - y.n) : x.g === y.g, a.id + ' ' + x.n + x.g + ', ' + b.id + ' ' + y.n + y.g + ': ' + m);
  }
  // an empty slot: any vest is welcome, but the C of a pistol gets no arrow up while he holds an A
  const rifle = newItem('ar_kestrel'), pistol = newItem('pistol_hound');
  assert.equal(standing({}, vest(1), true), 1);
  assert.deepEqual([standing({ primary: rifle }, pistol, true), standing({ secondary: pistol }, rifle, true), standing({}, pistol, true), standing({ primary: rifle }, pistol)], [0, 1, 1, 0]);
});
