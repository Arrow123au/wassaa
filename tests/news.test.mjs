// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { ITEMS } from '../js/data/items.js';
import { MAX, SKILLS, SKILL_IDS } from '../js/game/skills.js';

const text = NEWS.rows.map((r) => r.join('：')).join('\n');

test('a newcomer never sees the news, a returning player once', () => {
  const p = newProfile();
  assert.equal(newsDue(p), false);
  p.stats.raids = 3;
  assert.equal(newsDue(p), false, 'whoever began with this version knows it');
  const old = newProfile();
  old.stats.raids = 12;
  const q = migrate(JSON.parse(JSON.stringify(old)));
  assert.equal(newsDue(q), true);
  q.flags.news = NEWS.id;
  assert.equal(newsDue(migrate(JSON.parse(JSON.stringify(q)))), false, 'the mark survives a save');
  assert.equal(newsDue(null), false);
});

test('the numbers on the card are those of the game', () => {
  const all = Object.values(ITEMS), n = (x) => x.toLocaleString('ja-JP'), books = all.filter((d) => d.teach).length;
  assert.ok(text.includes('合わせて' + n(all.length) + '点'), n(all.length));
  assert.ok(text.includes('忍び足など' + SKILL_IDS.length + 'の技'), 'skills');
  assert.equal(text.split('Lv ' + MAX).length, 3, 'the highest level');
  assert.ok(text.includes('腕前が伸びる本。' + books + '点'), 'handbooks');
  // and no other number stands on it that nobody checks
  const known = [all.length, SKILL_IDS.length, MAX, books].map(n);
  for (const m of (NEWS.lead + text).match(/\d[\d,]*/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('the card tells of all parts of the version: the skills with the books, the large screens, keys and mouse', () => {
  for (const s of ['「腕前」', '「記録」', '「読む」', 'iPad', 'パソコン', 'キーボード', 'マウス', '「設定」']) assert.ok(text.includes(s), s);
  // what it says the hands do, some skill does
  const by = Object.values(SKILLS).flatMap((s) => s.fx.map((f) => f[1])).join('|');
  for (const s of ['反動', '治療の速さ', '漁る速さ', '忍び足の速さ']) assert.ok(by.includes(s), s);
});

test('the version is the same in all places that name it', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  for (const f of ['js/main.js', 'js/ui/screens.js', 'js/ui/settingsui.js', 'js/ui/news.js']) {
    const found = [...read(f).replace(/(^|\s)\/\/.*$/gm, '').matchAll(/BETA (\d\.\d)/g)].map((m) => m[1]);
    assert.ok(found.length > 0, f);
    assert.deepEqual([...new Set(found)], [NEWS.id], f);
  }
});
