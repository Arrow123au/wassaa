// The collector's goods of 「霧が晴れる日」: the numbers that were asked for, their drawings and their twenty collections.
import test from 'node:test';
import assert from 'node:assert/strict';
import GOODS from '../js/data/cat/dawngoods.js';
import { forms } from '../js/render/plates.js';
import { DAYBREAK } from '../js/data/dawn.js';
import { ITEMS } from '../js/data/items.js';
import { SETS } from '../js/data/sets.js';
import { unread } from '../js/ui/kana.js';

const mine = new Set(GOODS.map((d) => d.id)), sets = SETS.filter((s) => s.items.some((id) => mine.has(id)));

test('520 pieces, spread over the ranks like the rest of the catalogue, junk included', () => {
  assert.equal(GOODS.length, 520);
  const share = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const d of GOODS) { assert.equal(ITEMS[d.id]?.name, d.name, d.id); assert.ok(d.type === 'valuable' || d.type === 'junk', d.id); share[d.rarity]++; }
  for (const [r, pct] of [[1, 20], [2, 25], [3, 25], [4, 20], [5, 9], [6, 1]]) assert.ok(Math.abs(share[r] / 5.2 - pct) <= 1.5, r + ': ' + share[r]);
  assert.equal(share[7] + share[8], 0);
  const junk = GOODS.filter((d) => d.type === 'junk');
  assert.ok(junk.length >= 70 && junk.every((d) => d.rarity < 3 && d.cat), 'junk is material: it has a kind, which recipes and barter ask for');
  assert.ok(new Set(junk.map((d) => d.cat)).size >= 10);
});

test('names, stories and readings', () => {
  assert.equal(new Set(GOODS.map((d) => d.desc)).size, GOODS.length);
  for (const d of GOODS) { assert.deepEqual(unread(d.name), [], d.name); assert.match(d.desc, /。$/, d.id); }
});

test('at least sixty new drawings, and none of them is left unused', () => {
  const mineToo = new Set(GOODS.map((d) => d.id)), elsewhere = new Set(DAYBREAK.filter((d) => !mineToo.has(d.id)).map((d) => d.icon));      // other parts of the chapter call theirs dg_ as well
  const used = new Set(GOODS.map((d) => d.icon)), own = forms().filter((k) => k.startsWith('dg_') && !elsewhere.has(k));
  assert.ok(own.length >= 60, own.length);
  assert.deepEqual(own.filter((k) => !used.has(k)), []);
});

test('twenty collections of five or more, every trader has some, the five 幻 have one of their own', () => {
  assert.equal(sets.length, 20);
  const by = {};
  for (const s of sets) {
    assert.ok(s.items.length >= 5 && s.items.every((id) => mine.has(id)), s.id);
    by[s.by] = (by[s.by] || 0) + 1;
  }
  assert.ok(Object.keys(by).length === 6 && Object.values(by).every((n) => n >= 3), JSON.stringify(by));
  const all = sets.flatMap((s) => s.items);
  assert.equal(new Set(all).size, all.length, 'a piece belongs to one of them only');
  assert.deepEqual([...sets.find((s) => s.id === 'dawn_dawn').items].sort(), GOODS.filter((d) => d.rarity === 6).map((d) => d.id).sort());
});

test('words of the whole chapter: no short name that breaks off inside a word, no other date for the night of the fog', () => {
  for (const d of DAYBREAK) {
    const at = d.name.indexOf(d.short ?? ''), next = at < 0 ? '' : d.name[at + d.short.length] || '';
    assert.ok(!/[ッャュョ]$/.test(d.short || '') || (at >= 0 && !/[ァ-ヺー]/.test(next)), d.id + ' ' + d.short);
    assert.ok(!/二月(六|七|八)日/.test(d.name + d.desc), d.id + ': the light went out on the 十月十七日 (js/data/pages.js)');
  }
});
