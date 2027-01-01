// Personal marks use the same page addresses as the field guide, never its discovery state.
import assert from 'node:assert/strict';
import test from 'node:test';
import { App } from '../js/core/app.js';
import { G } from '../js/core/state.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { ITEMS } from '../js/data/items.js';
import { dexAdd, dexCode, dexCount, hasMarked, inDex, isMarked, setMarked } from '../js/game/dex.js';
import { writeIndex } from '../js/game/dexpack.js';
import { newItem } from '../js/game/itemutil.js';
import { autoPlace } from '../js/game/inventory.js';
import { migrate, newProfile } from '../js/game/profile.js';
import { dexRows, dexTally } from '../js/ui/dexui.js';
import { actionsOf } from '../js/ui/invcard.js';
import { bulkSale, isWanted, keepCount, keeps } from '../js/ui/invlist.js';
import { __invTest } from '../js/ui/invui.js';
import { markButton } from '../js/ui/itemui.js';

const scope = { type: 'marked', sub: '', own: '', q: '', rar: 0 };
const ids = Object.values(ITEMS).filter(d => !d.issue).map(d => d.id);
const first = (p) => ids.find(id => !inDex(p, id) && !isWanted(p, id) && ITEMS[id].type === 'weapon');

test('an unknown silhouette may be marked but not discovered, named or looked up by name', () => {
  const p = newProfile(), id = first(p), d = ITEMS[id], before = dexCount(p);
  assert.ok(id); assert.equal(p.flags.marks, '');
  assert.deepEqual(dexRows(p, scope), []);
  assert.equal(setMarked(p, id, true), true);
  assert.equal(setMarked(p, id, true), false);
  assert.equal(isMarked(p, id), true);
  assert.equal(isWanted(p, id), true);
  assert.ok(keeps('want', p)(newItem(id)));
  const one = dexRows(p, scope);
  assert.equal(one.length, 1); assert.equal(one[0].known, false); assert.equal(one[0].marked, true);
  assert.equal(one[0].d.id, id);
  assert.deepEqual(dexTally(p).marked, [0, 1]);
  assert.deepEqual(dexTally(p, scope).localRar, { [d.rarity]: [0, 1] });
  assert.deepEqual(dexRows(p, { ...scope, q: d.name }), []);
  assert.deepEqual(dexRows(p, { ...scope, own: 'yes' }), []);
  assert.deepEqual(dexCount(p), before);
  const label = markButton(p, id);
  assert.ok(!label.includes(d.name) && !label.includes(id) && !label.includes(d.short));
  assert.match(label, /印を外す/);
  dexAdd(p, [id]);
  assert.equal(dexRows(p, { ...scope, q: d.name })[0].known, true);
  assert.deepEqual(dexTally(p).marked, [1, 1]);
  assert.deepEqual(dexTally(p, scope).localRar, { [d.rarity]: [1, 1] });
  assert.equal(dexRows(p, { ...scope, own: 'no' }).length, 0);
  assert.equal(dexRows(p, { ...scope, rar: d.rarity }).length, 1);
  assert.equal(setMarked(p, id, false), true);
  assert.ok(!isMarked(p, id) && inDex(p, id) && !isWanted(p, id));
});

test('old saves, two profiles, a whole book of marks and a transfer code stay independent', async () => {
  const a = newProfile(), b = newProfile(), id = first(a);
  delete a.flags.marks;
  assert.equal(migrate(a).flags.marks, '');
  a.stats.raids = 7;
  a.flags.marks = writeIndex(new Set(ids.map(dexCode)));
  assert.ok(a.flags.marks.length < 2600);   // 11,000 kinds of things, all of them marked
  const state = a.dex;
  const decoded = readCopy(await writeCopy(a));
  assert.ok(decoded.ok, decoded.why);
  assert.equal(a.flags.marks, decoded.p.flags.marks);
  assert.deepEqual(dexTally(decoded.p).marked, [dexCount(a).have, ids.length]);
  for (const k of ids) assert.ok(isMarked(decoded.p, k));
  assert.ok(setMarked(decoded.p, id, false));
  assert.ok(!isMarked(decoded.p, id) && isMarked(a, id) && !isMarked(b, id));
  assert.ok(setMarked(b, id, true));
  assert.equal(dexRows(b, scope).length, 1);
  assert.equal(a.dex, state);
  assert.equal(decoded.p.dex, state);
  assert.equal(setMarked(a, 'unknown', true), false);
  assert.equal(setMarked(a, '__proto__', true), false);
  a.inRaid = { at: 12 };
  assert.equal(setMarked(a, id, false), false);
  assert.ok(isMarked(a, id));
  for (const bad of [59, {}, ['abcd'], 'abc', '<img', '1'.repeat(40004)]) {
    const c = newProfile(); c.flags.marks = bad;
    assert.equal(migrate(c).flags.marks, '');
  }
});

test('a mark protects every copy in bulk and warns about a cheap manual sale, never replacing a task', async (t) => {
  const p = G.profile = newProfile(), s = new __invTest.Session('hub');
  const old = { confirm: App.confirm, save: App.save, sfx: App.sfx };
  t.after(() => { Object.assign(App, old); G.profile = null; });
  let saves = 0, question = '';
  App.confirm = async (msg) => { question = msg; return false; };
  App.save = () => saves++; App.sfx = () => {};
  const good = 'j_tape';
  assert.ok(ITEMS[good].value < 1200 && !isWanted(p, good));
  p.stash.items.length = 0;
  const a = newItem(good), b = newItem(good);
  const all = [a, b, ...Array.from({ length: keepCount(p, good) }, () => newItem(good))];
  for (const it of all) assert.ok(autoPlace(p.stash, it));
  assert.equal(bulkSale(p, all).sell.length, 2);
  const actions = () => actionsOf(s, a, s.locate(a)).map(x => x.a);
  assert.ok(actions().includes('pin') && !s.wanted(good));
  const inventory = JSON.stringify(p.stash);
  s.markKind(a, true); s.markKind(a, true); s.markKind({ ...a }, false);
  assert.equal(saves, 1); assert.ok(s.wanted(good) && actions().includes('unpin'));
  assert.ok(!actions().includes('sellkind'));
  assert.equal(bulkSale(p, all).keep.length, all.length);
  assert.equal(bulkSale(p, all).sell.length, 0);
  await s.sellItem(a);
  assert.match(question, /印を付けた品です/);
  assert.equal(JSON.stringify(p.stash), inventory);
  s.markKind(b, false); assert.equal(saves, 2);
  assert.equal(bulkSale(p, all).sell.length, 2);
  assert.ok(!s.wanted(good) && actions().includes('pin'));
  const needed = ids.find(id => isWanted(p, id));
  assert.ok(needed); setMarked(p, needed, true); setMarked(p, needed, false);
  assert.ok(isWanted(p, needed));
});

test('the same sale guard covers loaded rounds, mounted parts and the contents of a bag', () => {
  const p = newProfile(), gun = newItem('ar_kestrel', { p: { mz: 'mz_m_hydrant' } });
  const bag = newItem('bp_day'), pistol = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 11 } });
  assert.ok(autoPlace(bag.g, pistol));
  assert.equal(hasMarked(p, bag), false);
  assert.equal(hasMarked(p, gun), false);
  assert.equal(bulkSale(p, [gun]).n, 1);
  assert.ok(setMarked(p, 'mz_m_hydrant', true));
  assert.ok(hasMarked(p, gun) && !isMarked(p, gun.id));
  assert.equal(bulkSale(p, [gun]).n, 0);
  assert.ok(setMarked(p, 'a9_fmj', true));
  assert.ok(hasMarked(p, bag) && hasMarked(p, pistol) && !isMarked(p, pistol.id));
  pistol.ld.n = 0;
  assert.ok(!hasMarked(p, bag) && !hasMarked(p, pistol));
  delete gun.p.mz;
  assert.equal(bulkSale(p, [gun]).n, 1);
});

test('marking one of the sealed contents keeps every unopened box, even inside a bag', t => {
  const p = newProfile(), id = 'a9_fmj';
  // The market and the personal marks can ship separately. Use a small sealed kit here
  // when the market catalogue is not installed yet.
  let box = Object.values(ITEMS).find(d => d.parcel?.some(a => a.id === id));
  if (!box) {
    box = { ...ITEMS.j_tape, id: 'test_box', type: 'valuable', parcel: [{ id: 'bandage', n: 1 }, { id, n: 3 }] };
    ITEMS[box.id] = box;
    t.after(() => { delete ITEMS[box.id]; });
  }
  const boxes = Array.from({ length: keepCount(p, box.id) + 2 }, () => newItem(box.id));
  const bag = newItem('bp_day');
  assert.ok(autoPlace(bag.g, boxes[0]));
  assert.equal(bulkSale(p, boxes).sell.length, 2);
  const prior = JSON.stringify(boxes);
  assert.ok(setMarked(p, id, true));
  assert.ok(!isMarked(p, box.id) && hasMarked(p, bag));
  assert.equal(bulkSale(p, boxes).keep.length, boxes.length);
  assert.equal(bulkSale(p, boxes).sell.length, 0);
  assert.equal(JSON.stringify(boxes), prior);
  assert.ok(setMarked(p, id, false));
  assert.ok(!hasMarked(p, bag));
  assert.equal(bulkSale(p, boxes).sell.length, 2);
});
