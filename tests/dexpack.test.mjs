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
