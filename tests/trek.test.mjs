// 渡りの支度 (js/data/trek.js, docs/CODEX_ITEMS.md): what is finished keeps its quotas, stands in the 図鑑 and reaches the player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { ITEMS } from '../js/data/items.js';
import { TREK } from '../js/data/trek.js';
import { TIDE } from '../js/data/tide.js';
import { PAGES } from '../js/data/dexpages.js';
import { BARTER } from '../js/data/barter.js';
import { TAG_TABLES } from '../js/data/loot.js';
import { TRADERS } from '../js/data/traders.js';
import { dexCode, dexAdd, dexCount } from '../js/game/dex.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { PLAN, check, size } from '../tools/stockcheck.mjs';

/** Finished modules and their page in the 図鑑: [module, page, number of items, sha-256 of the page]. Every pull request adds one line and never changes an older one. */
const DONE = [
  ['book', '!011', 24, '44aa21ebf2162d2e918518a217ced84d2bba352356001fbefdd4e0e608c414ff'],
  ['field', '!012', 216, 'f738aa86d29d8e25781f157e75680342657be7fdfe6fbf947bd1a2dbd053a4fe'],
  ['wear', '!013', 275, '4c3c7d555839735c56cd2811747bb5bcb71378f07dec7bfc79678dfacc9cf403'],
  ['guns', '!014', 230, '14e006493adc96f347c432a6c4cacdea84b181d1f91e78d044d74c0cc1657b34'],
  ['parts', '!015', 255, '109147032c2b4497703dff1ac4d5ca58352830f5c2afeda572c9e658e390e3c7'],
];

test('every finished module keeps its quotas, and nothing in it is a copy of another thing', () => {
  for (const [m, , n] of DONE) { assert.equal(size(m), n, m); assert.deepEqual(check(m), [], m); }
  assert.deepEqual(Object.keys(PLAN).filter((m) => size(m)), DONE.map(([m]) => m), 'a module that has items is finished');
});

test('every module has its own page in the 図鑑, whose order never changes', () => {
  for (const [m, tag, n, sum] of DONE) { assert.equal(PAGES[tag].length, n, tag); assert.equal(createHash('sha256').update(PAGES[tag].join('')).digest('hex'), sum, m); }
  assert.deepEqual(new Set(DONE.flatMap(([, tag]) => PAGES[tag])), new Set(TREK.map((d) => dexCode(d.id))));
  const p = newProfile(); dexAdd(p, Object.keys(ITEMS));
  const all = Object.keys(ITEMS).length; assert.deepEqual(dexCount(migrate(JSON.parse(JSON.stringify(p)))), { have: all, of: all });
});

test('the chapter: no 幻, nothing bound to one map, no older thing in it, names of its own', () => {
  const old = new Set(TIDE.map((d) => d.id));
  assert.equal(new Set(TREK.map((d) => d.id)).size, TREK.length);
  for (const d of TREK) { assert.equal(ITEMS[d.id], d); assert.ok(!old.has(d.id) && d.rarity < 6 && !d.map && !d.issue && !d.story, d.id); }
});

test('handbooks: 24, one or more for every skill; found, not bought: ユラ takes them, nobody hands one out', () => {
  const books = TREK.filter((d) => d.cat === 'book'); if (!books.length) return;
  assert.equal(books.length, 24);
  assert.deepEqual(new Set(books.map((d) => d.teach.id)).size, 18);
  for (const d of books) assert.ok(d.type === 'valuable' && d.teach.pt >= 10 && d.teach.pt <= 120 && d.teach.to >= 5 && d.teach.to < 30, d.id);
  for (const kind of ['file', 'safe', 'locker', 'med', 'tool', 'body']) assert.ok(TAG_TABLES[kind].some(([tag]) => tag === '@book'), kind);
  assert.ok(TRADERS.yura.buys.includes('book'));
  for (const t of Object.values(TRADERS)) assert.ok(![...(t.base || []), ...(t.rota || [])].flat().includes('@book'), t.id);
  const wanted = new Set(BARTER.flatMap((b) => b.give.map(([id]) => id)));
  for (const d of books) assert.ok(wanted.has(d.id) && !BARTER.some((b) => b.get[0] === d.id), d.id);
});
