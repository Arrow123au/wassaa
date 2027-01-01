// Old saves, repeated writes, partial pages, cache switches and future words in the 図鑑.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { ITEMS } from '../js/data/items.js';
import { PAGES } from '../js/data/dexpages.js';
import { dexAdd, dexCode, inDex } from '../js/game/dex.js';
import { readIndex, writeIndex } from '../js/game/dexpack.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { makeRng } from '../js/core/util.js';

const old = PAGES['!008'];
const present = new Map(Object.keys(ITEMS).map((id) => [dexCode(id), id]));
const sum = (list) => createHash('sha256').update(list.join('')).digest('hex');

test('published bit positions stay fixed if the catalogue is sorted or expanded', () => {
  assert.equal(old.length, 1740);
  assert.equal(sum(old), '13338d5cf213568a596d38d90efadb655de99243c5e35fad13fcb0c294601f5f');
  const all = Object.values(PAGES).flat();
  assert.equal(new Set(all).size, all.length);
  for (const code of all) assert.ok(present.has(code), code);
});

test('every item has its place: the original cape page stands beside the 1,740 and the 1,500, and the new finds keep a separate page', () => {
  const cape = PAGES['!010'], own = (id) => ['ar_gannet', 'v_lens', 'v_logbook'].includes(id) || /^key_cape_\d\d$/.test(id);
  assert.deepEqual(Object.entries(PAGES).slice(0, 3).map(([tag, list]) => [tag, list.length]), [['!008', 1740], ['!009', 1500], ['!010', 39]]);
  assert.equal(sum(cape), 'aa754c586028a911d4adb29d375ecc41a043e66fde79b3eadd9d6bf164b3e76f', 'its order is published too');
  assert.deepEqual(new Set(cape.map((code) => present.get(code))), new Set(Object.keys(ITEMS).filter(own)));
  const atoll = PAGES['!016'], finds = PAGES['!017'];
  assert.equal(atoll.length, 5);
  assert.equal(sum(atoll), '78ddeeec4eef36198e1c8bec4d1f26f302c7497680c7423632859a3a61a48ce5');
  assert.equal(finds.length, 16);
  assert.equal(sum(finds), '2758d7ec946b4ebfb4e06b3d8ab3b4aa805911e8965604a0c5d27459ebb4a601');
  assert.deepEqual(new Set(finds.map((code) => present.get(code))),
    new Set(Object.keys(ITEMS).filter((id) => ITEMS[id].map === 'cape' && ITEMS[id].rarity === 6)));
  // an item that comes later may stand in the index with its own four characters; put it on a new page, never on these
  const paged = new Set(Object.values(PAGES).flat()), late = [...present.keys()].filter((code) => !paged.has(code));
  assert.deepEqual(late.map((code) => present.get(code)), []);
  const full = writeIndex(new Set([...present.keys()].reverse()));
  assert.equal(full.length, 392 + 340 + 16 + Object.values(PAGES).slice(3).reduce((n, l) => n + 4 + 4 * Math.ceil(l.length / 18), 0));   // the pages of 渡りの支度: tests/trek.test.mjs
  assert.equal(readIndex(full).size, present.size);
  assert.equal(PAGES['!021'].length, 279);
  assert.equal(writeIndex(new Set(Object.values(PAGES).slice(0, 13).flat())).length, 1772);
  assert.equal(writeIndex(new Set(Object.values(PAGES).slice(0, 14).flat())).length, 1840);
  assert.equal(PAGES['!022'].length, 40);
  assert.equal(full.length, 1856);
  const beta16 = writeIndex(new Set(Object.values(PAGES).slice(0, 9).flat()));
  assert.equal(beta16.length, 1008);
  const p = newProfile();
  p.dex = beta16;
  const q = migrate(structuredClone(p));
  assert.equal(q.dex, beta16);
  for (const code of finds) assert.ok(!inDex(q, present.get(code)), code);
  dexAdd(q, finds.map((c) => present.get(c)));
  assert.equal(q.dex.length, 1016);
  assert.deepEqual(readIndex(q.dex), new Set(Object.values(PAGES).slice(0, 10).flat()));
  for (const [page, length] of [['!018', 1028], ['!019', 1036], ['!020', 1772], ['!021', 1840], ['!022', 1856]]) {
    const ids = PAGES[page].map((code) => present.get(code));
    for (const id of ids) assert.ok(!inDex(q, id), id);
    dexAdd(q, ids);
    assert.equal(q.dex.length, length);
    for (const id of ids) assert.ok(inDex(q, id), id);
  }
  assert.deepEqual(readIndex(q.dex), new Set(present.keys()));
  // someone who has everything but the cape keeps a short index, and one who finds its first things writes them out singly
  const before = [...PAGES['!008'], ...PAGES['!009']];
  assert.equal(writeIndex(new Set(before)).length, 732);
  assert.equal(writeIndex(new Set([...before, ...cape.slice(0, 4)])).length, 732 + 16);
  assert.equal(writeIndex(new Set([...before, ...cape.slice(0, 5)])).length, 748);
});

test('a small index stays byte-identical, a page replaces individual entries only if shorter', () => {
  for (const [tag, list] of Object.entries(PAGES)) {
    const max = Math.ceil(list.length / 18) + 1;
    for (const n of [0, 1, 2, 6, 17, 18, 19, max - 1, max, max + 1, list.length - 1, list.length]) {
      const sample = list.slice(0, n).reverse(), text = writeIndex(new Set(sample));
      if (n <= max) assert.equal(text, sample.join(''));
      else assert.equal(text.slice(0, 4), tag);
      assert.equal(text.length, 4 * Math.min(n, max));
      assert.deepEqual(readIndex(text), new Set(sample));
      assert.equal(writeIndex(readIndex(text)), text);
    }
  }
  assert.equal(writeIndex(new Set(old)).length, 392);
});

test('all positions survive old and compact saves, including sparse and dense mixes', () => {
  const R = makeRng(9301), all = Object.values(PAGES).flat();
  for (let i = 0; i < 65; i++) {
    const words = all.filter(() => R() < i / 64);
    words.push('!zz1~AAA~AAA~AAA', '0000');
    const set = new Set(words), saved = writeIndex(set);
    assert.deepEqual(readIndex(words.join('')), set);
    assert.deepEqual(readIndex(saved), set);
    assert.equal(saved.length % 4, 0);
    assert.ok(saved.length <= words.join('').length);
    assert.equal(writeIndex(readIndex(saved)), saved);
  }
});

test('a truncated page cannot swallow the next code or synthesize a find from an invalid character', () => {
  assert.deepEqual(readIndex('!008~BAB' + old[62]), new Set([old[0], old[12], old[62]]));
  assert.deepEqual(readIndex('!008~A?A' + old[23]), new Set([old[23]]));
  assert.deepEqual(readIndex('!008'), new Set());
});

test('a 0.8 save loads unchanged, packs on the next acquisition, and keeps every discovery across profiles', () => {
  const p = newProfile();
  const id = present.get(old.at(-1)), seen = old.slice(0, -1);
  p.dex = seen.join('');
  const a = migrate(structuredClone(p)), b = migrate(structuredClone(p));
  assert.equal(a.dex, p.dex);
  assert.deepEqual(dexAdd(a, [id, id]), [id]);
  assert.equal(a.dex.length, 392);
  assert.equal(inDex(b, id), false);
  const c = migrate(JSON.parse(JSON.stringify(a)));
  assert.deepEqual(dexAdd(c, [id]), []);
  assert.equal(c.dex, a.dex);
  for (const word of old) assert.equal(inDex(c, present.get(word)), true);
  assert.equal(inDex(b, id), false);
  assert.equal(inDex(a, id), true);
});
