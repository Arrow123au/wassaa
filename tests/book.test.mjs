// 手引き書 (js/data/cat/trekbook.js): 「読む」 in the port teaches one skill, uses the book up and never teaches past the level it names.
import test from 'node:test';
import assert from 'node:assert/strict';
import { G } from '../js/core/state.js';
import { itemSoundOf } from '../js/core/samples.js';
import { ITEMS } from '../js/data/items.js';
import { TREK } from '../js/data/trek.js';
import { readBook, useAtHome } from '../js/game/care.js';
import { autoPlace, countItem } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { migrate, newProfile } from '../js/game/profile.js';
import { lesson, levelOf, pointsAt, SKILLS, study } from '../js/game/skills.js';
import { dexRows, dexTally } from '../js/ui/dexui.js';
import { factLine, factRows, usesOf } from '../js/ui/itemfacts.js';
import { actionsOf } from '../js/ui/invcard.js';
import { bulkSale, isWanted, keepCount } from '../js/ui/invlist.js';

const BOOKS = TREK.filter((d) => d.teach), HEAL = 'hb_heal', FINE = 'hbx_heal';
const fresh = (skills = {}) => { const p = newProfile(); p.stash.items.length = 0; p.skills = skills; return p; };
const put = (p, id) => { const it = newItem(id); autoPlace(p.stash, it); return it; };
/** As little of a session as actionsOf() asks for. */
const session = (p, mode = 'hub') => ({ mode, inv: p.loadout, raid: { player: {} }, lootGrid: null, ownerOf: (loc) => loc.owner, lockedWhy: () => '', helps: () => false, equipSlotFor: () => null, guns: () => [], loadsFor: () => null, toolFor: () => null, sameKind: () => null, throwId: () => null });
const acts = (p, it, owner, mode) => { G.profile = p; try { return actionsOf(session(p, mode), it, { kind: 'grid', owner }).map((a) => a.a); } finally { G.profile = null; } };

test('every handbook teaches a skill that exists, and the dear ones teach more and further', () => {
  assert.equal(BOOKS.length, 24);
  for (const d of BOOKS) assert.ok(SKILLS[d.teach.id], d.id);
  for (const id in SKILLS) assert.ok(BOOKS.some((d) => d.teach.id === id && d.rarity === 3), id);
  const of = (dear) => BOOKS.filter((d) => (d.rarity > 3) === dear).map((d) => d.teach);
  assert.ok(Math.min(...of(true).map((t) => t.pt)) > Math.max(...of(false).map((t) => t.pt)) && Math.min(...of(true).map((t) => t.to)) > Math.max(...of(false).map((t) => t.to)));
});

test('reading: the points, the new level in the answer, and the book is gone', () => {
  const p = fresh(), it = put(p, HEAL), t = ITEMS[HEAL].teach;
  const r = readBook(p, it, p.stash);
  assert.equal(p.skills.heal, t.pt);
  assert.equal(levelOf(t.pt), 3);
  assert.deepEqual(r, { ok: true, msg: '読み終えた。手当てが Lv 3 になった' });
  assert.equal(countItem([p.stash], HEAL), 0);
});

test('less than a level: the answer names the points', () => {
  const p = fresh({ far: pointsAt(14) }), it = put(p, 'hb_far');        // 14 → 15 costs 36
  assert.deepEqual(readBook(p, it, p.stash), { ok: true, msg: '読み終えた。狙撃の伸び +30' });
  assert.equal(levelOf(p.skills.far), 14);
});

test('a book never teaches past the level it names, and one that has nothing left is refused and stays', () => {
  const t = ITEMS[HEAL].teach, top = pointsAt(t.to), p = fresh({ heal: top - 4.5 });
  assert.equal(lesson(p, t), 4.5);
  assert.deepEqual(study(p, t), { id: 'heal', gain: 4.5, lv0: t.to - 1, lv1: t.to });
  assert.equal(p.skills.heal, top);
  const it = put(p, HEAL);
  assert.equal(lesson(p, t), 0);
  assert.deepEqual(readBook(p, it, p.stash), { ok: false, msg: 'この本から教わることは、もうない' });
  assert.equal(countItem([p.stash], HEAL), 1);
  assert.equal(p.skills.heal, top);
  assert.ok(lesson(p, ITEMS[FINE].teach) === ITEMS[FINE].teach.pt, 'the dear one still teaches');
  const far = fresh({ heal: pointsAt(30) });
  assert.equal(study(far, ITEMS[FINE].teach), null);
  assert.equal(far.skills.heal, pointsAt(30));
});

test('what is learned from a book is saved like every other point', () => {
  const p = fresh({ lock: 3.3 }), it = put(p, 'hb_lock');
  readBook(p, it, p.stash);
  assert.equal(migrate(JSON.parse(JSON.stringify(p))).skills.lock, 33.3);
});

test('other goods are not books: nothing is read, nothing is used up', () => {
  const p = fresh(), it = put(p, 'v_docs');
  assert.equal(readBook(p, it, p.stash).ok, false);
  assert.equal(countItem([p.stash], 'v_docs'), 1);
  assert.equal(useAtHome(p, put(p, HEAL), p.stash).ok, false);
});

test('the card: 「読む」 comes first in the port as long as the book teaches something, and never in the fog', () => {
  const p = fresh(), it = newItem(HEAL);
  assert.equal(acts(p, it, 'stash')[0], 'read');
  assert.ok(acts(p, it, 'self').includes('read'));
  assert.ok(!acts(p, it, 'self', 'raid').includes('read'));
  assert.ok(!acts(fresh({ heal: pointsAt(15) }), it, 'stash').includes('read'));
  assert.ok(!acts(p, newItem('v_docs'), 'stash').includes('read'));
});

test('what the card says: the level it leads to, the limit, and that the book is gone afterwards', () => {
  const row = (p, id, k) => { G.profile = p; try { return factRows(id).find((r) => r.k === k); } finally { G.profile = null; } };
  assert.equal(row(fresh(), HEAL, '読むと').v, '手当て Lv 0 → 3');
  assert.equal(row(fresh({ heal: pointsAt(14) }), HEAL, '読むと').v, '手当て +30');
  assert.equal(row(fresh(), HEAL, '教わる上限').v, 'Lv 15');
  const none = row(fresh({ heal: pointsAt(20) }), HEAL, '読むと');
  assert.deepEqual([none.v, none.tone], ['教わることは、もうない', 'bad']);
  assert.equal(row(null, HEAL, '読むと').v, '手当て Lv 0 → 3', 'also without a profile');
  assert.equal(factLine(HEAL), '手引き書 · 手当て');
  for (const d of BOOKS) for (const r of factRows(d.id)) assert.doesNotMatch(r.k + r.v, /undefined|NaN/, d.id);
});

test('a bulk sale keeps one of a book that still teaches, and no star calls it needed', () => {
  const p = fresh();
  assert.equal(usesOf(p, HEAL)[0].kind, 'read');
  const a = put(p, HEAL), b = put(p, HEAL), sale = bulkSale(p, [a, b]);
  assert.deepEqual([sale.sell.length, sale.keep.length], [1, 1]);
  assert.equal(isWanted(p, HEAL), false);
  p.skills.heal = pointsAt(15);
  assert.ok(!usesOf(p, HEAL).some((u) => u.kind === 'read'));
  assert.ok(keepCount(fresh(), HEAL) >= keepCount(p, HEAL));
});

test('a book sounds like paper', () => { for (const d of BOOKS) assert.equal(itemSoundOf(d), 'paper', d.id); });

test('図鑑: the chapter 渡りの支度 is a filter of its own, the books a group in it', () => {
  const p = fresh(); p.dex = '';
  const q = (type, sub = '') => dexRows(p, { type, sub, rar: 0, own: '', q: '' }), t = dexTally(p, { type: 'trek', sub: 'book', rar: 0, own: '', q: '' });
  assert.equal(q('trek').length, TREK.length);
  assert.deepEqual(new Set(q('trek', 'book').map((r) => r.d.id)), new Set(BOOKS.map((d) => d.id)));
  assert.deepEqual([t.trek.all[1], t.trek.book[1]], [TREK.length, 24]);
  assert.deepEqual(Object.entries(t.trek).filter(([k]) => k !== 'all').reduce((n, [, c]) => n + c[1], 0), TREK.length, 'every thing in one group');
  assert.equal(Object.values(t.localRar).reduce((n, c) => n + c[1], 0), 24);
  assert.equal(q('tide').length, 1500);
});
