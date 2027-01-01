// 封じ箱: the odds on the card are the odds, the same box always holds the same, and its content is worth about its price. 日誌: sheets, gaps and gifts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../js/data/items.js';
import { PAGES } from '../js/data/pages.js';
import { CARDS } from '../js/data/fogcards.js';
import { TAGS, tagged } from '../js/data/pools.js';
import { BANDS, ODDS, contentOf, oddsRows, openCasket } from '../js/game/casket.js';
import { THEME_KEYS, hoardWorth, poolOf } from '../js/game/hoard.js';
import { missingPage, sparePages, swapPages, GIFTS, nextGift, pageRead, pagesRead, readPage, takeGift } from '../js/game/pages.js';
import { autoPlace, makeGrid } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { inDex } from '../js/game/dex.js';
import { migrate, newProfile } from '../js/game/profile.js';
import { readCopy, writeCopy } from '../js/core/copy.js';

const all = Object.values(ITEMS), BOXES = all.filter((d) => d.casket), SHEETS = all.filter((d) => d.slip === 'page');
const box = (id, u) => ({ ...newItem(id), u });
const near = (a, b, e, say) => assert.ok(Math.abs(a - b) <= e, `${say}: ${a} is not ${b}`);

test('the three tables add up to 100 % and to the price of the box', () => {
  for (const [k, rows] of Object.entries(ODDS)) {
    assert.equal(rows.length, BANDS.length);
    assert.equal(rows.reduce((s, r) => s + r[0], 0), 100, k);
    near(rows.reduce((s, [p, lo, hi]) => s + p / 100 * (lo + hi) / 2, 0), 1, .03, k + ' on the average');
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i][1] >= rows[i - 1][2] && rows[i][0] < 100, k + ': one band above the other');
  }
  const spread = (k) => ODDS[k][3][2] - ODDS[k][0][1];
  assert.ok(spread('steady') < spread('plain') && spread('plain') < spread('wild'));
});

test('80 boxes, every theme, every table; what the card says is what the box does', () => {
  assert.equal(BOXES.length, 80);
  for (const d of BOXES) {
    assert.ok(THEME_KEYS.includes(d.casket.in) && ODDS[d.casket.odds] && d.type === 'valuable' && d.w * d.h <= 4, d.id);
    const rows = oddsRows(d);
    assert.deepEqual(rows.map((r) => [r.p, r.lo, r.hi]), ODDS[d.casket.odds]);
    for (const r of rows) assert.match(r.text, /^値段の[\d.]+〜[\d.]+倍$/);
  }
  for (const k of ['steady', 'plain', 'wild']) assert.ok(BOXES.some((d) => d.casket.odds === k));
  for (const k of ['supply', 'jewel', 'curio', 'money', 'med', 'work', 'arms', 'paper', 'sea', 'rich']) assert.ok(poolOf(k).length > 60, k + ' ' + poolOf(k).length);
});

test('the average worth is the price, within a tenth, and each band comes as often as it says', () => {
  const n = 260, seen = { steady: [0, 0, 0, 0], plain: [0, 0, 0, 0], wild: [0, 0, 0, 0] }, sum = {}, count = {};
  for (const d of BOXES) for (let i = 0; i < n; i++) {
    const c = contentOf(box(d.id, 'u' + d.id + i)), k = d.casket.odds;
    seen[k][c.band]++; sum[k] = (sum[k] || 0) + c.worth / d.value; count[k] = (count[k] || 0) + 1;
    assert.ok(c.list.length >= 1 && c.list.length <= 4);
    for (const { id } of c.list) { const o = ITEMS[id]; assert.ok(!o.casket && !o.issue && o.type !== 'key' && o.rarity < 7, d.id + ' holds ' + id); }
  }
  for (const k in seen) {
    near(sum[k] / count[k], 1, .1, k);
    seen[k].forEach((m, b) => near(m / count[k] * 100, ODDS[k][b][0], 2, k + ' ' + BANDS[b]));
  }
});

test('the same box holds the same however often the page is loaded, another one something else', () => {
  const d = BOXES[20], a = contentOf(box(d.id, 'abc')), b = contentOf(JSON.parse(JSON.stringify(box(d.id, 'abc'))));
  assert.deepEqual(a, b);
  assert.ok([...Array(8).keys()].some((i) => JSON.stringify(contentOf(box(d.id, 'q' + i)).list) !== JSON.stringify(a.list)));
});

test('opening: everything into the stash and the box gone, or nothing at all; once in the save there is nothing to roll again', () => {
  const p = newProfile(), it = newItem('ck_sea6');
  p.stash.items.length = 0; autoPlace(p.stash, it);
  const want = contentOf(it), r = openCasket(p, it, p.stash);
  assert.ok(r.ok, r.msg);
  assert.deepEqual(r.list, want.list);
  assert.equal(r.worth, hoardWorth(want.list));
  assert.ok(!p.stash.items.some((e) => e.it === it));
  for (const { id, n } of want.list) { assert.ok(p.stash.items.some((e) => e.it.id === id && (!ITEMS[id].stack || e.it.n === n))); assert.ok(inDex(p, id)); }
  assert.equal(p.slips.opened, 1);
  assert.equal(openCasket(p, it, p.stash).ok, false, 'a second time');
  // no room
  const q = newProfile(), full = newItem('ck_sea6');
  q.stash.items.length = 0; q.stash.w = 1; q.stash.h = 1;
  const pocket = q.loadout.pockets; pocket.items.length = 0;
  q.loadout.pockets = makeGrid(4, 4, 'pockets'); autoPlace(q.loadout.pockets, full);
  const before = JSON.stringify(q);
  if (contentOf(full).list.length > 1) { assert.equal(openCasket(q, full, q.loadout.pockets).ok, false); assert.equal(JSON.stringify(q), before); }
  // not out there
  const s = newProfile(), t = newItem('ck_sea6'); s.stash.items.length = 0; autoPlace(s.stash, t); s.inRaid = { at: 1 };
  assert.equal(openCasket(s, t, s.stash).ok, false);
});

test('no trader and no table of goods can draw a box: it stands under its own tag alone', () => {
  const ids = new Set(BOXES.map((d) => d.id));
  for (const t of TAGS) if (t !== 'casket') assert.ok(!tagged(t).flat().some((id) => ids.has(id)), t);
  assert.equal(tagged('casket').flat().length, BOXES.filter((d) => d.rarity < 6).length);
});

test('60 sheets: each is read once, in any order; the gifts come at 15, 30, 45 and 60 and fit into the stash', () => {
  assert.equal(SHEETS.length, 60);
  assert.deepEqual(SHEETS.map((d) => d.page).sort((a, b) => a - b), PAGES.map((q) => q.n));
  const p = newProfile(); p.stash.h = 60; p.stash.items.length = 0;
  const order = SHEETS.map((d) => d.id).reverse(), got = [];
  for (const [i, id] of order.entries()) {
    const it = newItem(id); assert.ok(autoPlace(p.stash, it));
    const r = readPage(p, it, p.stash);
    assert.ok(r.ok, r.msg); assert.equal(pagesRead(p), i + 1); assert.ok(pageRead(p, r.n));
    assert.equal(!!r.gift, [15, 30, 45, 60].includes(i + 1));
    assert.ok(!p.stash.items.some((e) => e.it === it), 'bound into the records');
    if (r.gift) { const g = takeGift(p); assert.ok(g.ok, g.msg); got.push(...g.ids); }
    assert.equal(takeGift(p).ok, false);
  }
  assert.deepEqual(got, GIFTS.flatMap((g) => g.ids));
  for (const id of got) assert.ok(p.stash.items.some((e) => e.it.id === id), id);
  assert.equal(nextGift(p), null);
  assert.deepEqual(p.slips.read, PAGES.map((q) => q.n));
  const twin = newItem(SHEETS[3].id); autoPlace(p.stash, twin);
  assert.equal(readPage(p, twin, p.stash).ok, false, 'another copy stays a thing to sell');
  assert.ok(p.stash.items.some((e) => e.it === twin));
  // gifts that waited are not lost
  const q = newProfile(); q.slips.read = Array.from({ length: 31 }, (_, i) => i + 1); q.stash.h = 40;
  assert.ok(takeGift(q).ok && takeGift(q).ok && !takeGift(q).ok);
});

test('three copies of sheets he has read bring the next one that is missing, and only three', () => {
  const p = newProfile();
  for (const n of [1, 2, 4]) p.slips.read.push(n);
  const give = (id) => { const it = newItem(id); assert.ok(autoPlace(p.stash, it)); return it; };
  give('dp_01'); give('dp_02'); const fresh = give('dp_09');
  assert.equal(sparePages(p).length, 2); assert.equal(swapPages(p).ok, false); assert.equal(p.stash.items.filter((e) => e.it.id.startsWith('dp_')).length, 3, 'nothing is taken for nothing');
  give('dp_04'); give('dp_04');
  const r = swapPages(p);
  assert.deepEqual([r.ok, r.n, p.slips.read], [true, 3, [1, 2, 3, 4]]);
  assert.equal(sparePages(p).length, 1); assert.ok(p.stash.items.some((e) => e.it === fresh), 'a sheet he has not read stays');
  assert.equal(missingPage(p), 5);
  p.slips.read = PAGES.map((q) => q.n); assert.equal(missingPage(p), 0); assert.equal(swapPages(p).ok, false);
});

test('the sheets make a story: 60 to 160 letters each, all of them different, with the lighthouse, the lens and the fog', () => {
  assert.equal(new Set(PAGES.map((q) => q.text)).size, 60);
  for (const q of PAGES) assert.ok(q.text.length >= 60 && q.text.length <= 160, q.n + ': ' + q.text.length);
  const all = PAGES.map((q) => q.text).join('');
  for (const w of ['朔', '霧', '灯', '硝子', '霧浜', '潮見', '黒崎', '遠凪']) assert.ok(all.includes(w), w);
});

test('the record: a new one, an old save without it, a broken one, and a copy that is carried to another device', async () => {
  const fresh = { laid: '', read: [], gifts: 0, used: 0, dug: 0, opened: 0 };
  assert.deepEqual(newProfile().slips, fresh);
  const old = newProfile(); delete old.slips; assert.deepEqual(migrate(old).slips, fresh);
  const odd = newProfile(); odd.slips = { laid: 7, read: [3, 3, 99, 'x', 1], gifts: 44, used: -2, dug: NaN, opened: 2.7 };
  assert.deepEqual(migrate(odd).slips, { laid: '', read: [1, 3], gifts: 4, used: 0, dug: 0, opened: 2 });
  const p = newProfile(), card = newItem('fc_' + CARDS[0].id + '2'), shut = newItem('ck_sea6'); autoPlace(p.stash, card); autoPlace(p.stash, shut);
  p.stats.raids = 3;
  p.slips = { laid: card.u, read: [2, 5, 60], gifts: 1, used: 4, dug: 2, opened: 9 };
  const r = await readCopy(await writeCopy(p));
  assert.ok(r.ok, r.why);
  assert.deepEqual(r.p.slips, p.slips);
  const same = r.p.stash.items.find((e) => e.it.id === 'ck_sea6').it;
  assert.deepEqual(contentOf(same), contentOf(shut), 'nor does a copy roll it again');
});
