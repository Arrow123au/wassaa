// The bundled fonts are subsets of the game's characters (AGENTS.md「フォント」). New UI text must not fall back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FONTS, checkFonts, usedCodepoints, stripComments } from '../tools/fontcheck.mjs';

test('the bundled fonts cover every Japanese character the game shows', () => {
  for (const r of checkFonts()) {
    assert.equal(String.fromCodePoint(...r.missing), '', r.file + ' lacks these characters: rebuild the subsets (AGENTS.md「フォント」)');
  }
});

test('the scan reads the game text and skips comments', () => {
  const used = new Set(usedCodepoints());
  for (const ch of '霧浜港湾地区潮見製油所出撃する') assert.ok(used.has(ch.codePointAt(0)), ch);
  assert.equal(stripComments("a(); // 鑑\n/* 鑒 */ b('https://x/y'); <!-- 鑓 -->").trim(), "a(); \n  b('https://x/y');");
});

test('the check of the figure font includes the signs that stand between figures', () => {
  // BETA 0.9 came with a figure font without them: × and − were drawn thin and wide from another font, and the check said PASS
  const { ranges } = FONTS.find((f) => f.file === 'BigShouldersDisplay.woff2'), used = new Set(usedCodepoints());
  for (const ch of '·×–—…→−') {
    const cp = ch.codePointAt(0);
    assert.ok(ranges.some(([a, b]) => cp >= a && cp <= b), ch + ' is not checked');
    assert.ok(used.has(cp), ch + ' is no longer used: take it out of the check');
  }
});
