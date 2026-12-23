// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { ITEMS } from '../js/data/items.js';
import { SETS } from '../js/data/sets.js';
import { MAPS } from '../js/data/maps.js';
import { RECIPES, MODULES } from '../js/data/hideout.js';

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
  const all = Object.values(ITEMS), n = (x) => x.toLocaleString('ja-JP'), added = SETS.filter((s) => s.id.startsWith('tide_')).length;
  const newest = Object.values(MAPS).sort((a, b) => (b.minLevel || 1) - (a.minLevel || 1))[0];
  assert.ok(text.includes('合わせて' + n(all.length) + '点'), n(all.length));
  assert.ok(text.includes('「幻」は' + all.filter((d) => d.rarity === 6).length + '点'));
  assert.ok(text.includes('Lv ' + newest.minLevel + 'で行ける' + Object.keys(MAPS).length + 'つ目の出撃先'));
  assert.ok(text.includes('収集は' + added + '組増えて' + SETS.length + '組'), 'collections');
  assert.ok(text.includes('レシピは' + RECIPES.length + '種'), 'recipes');
  // and no other number stands on it that nobody checks
  const known = [all.length, all.filter((d) => d.rarity === 6).length, newest.minLevel, Object.keys(MAPS).length, added, SETS.length, RECIPES.length, 1500].map(n);
  for (const m of (NEWS.lead + text).replace('PS5', '').match(/\d[\d,]*/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('the card tells of both halves of the version: the cape with its weather, and the goods of 潮の記憶', () => {
  const newest = Object.values(MAPS).sort((a, b) => (b.minLevel || 1) - (a.minLevel || 1))[0];
  for (const s of [newest.name, '「' + newest.boss.name + '」', '雨', '夜', '「持ち味」', '「調査」', '「' + MODULES.comms.name + '」', 'コントローラー']) assert.ok(text.includes(s), s);
  assert.match(NEWS.lead, /岬/);
  assert.match(NEWS.lead, /1,500点/);
  assert.match(NEWS.lead, /どの端末も先に更新/, 'an older version cannot read the packed 図鑑');
});

test('the version is the same in all places that name it', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  for (const f of ['js/main.js', 'js/ui/screens.js', 'js/ui/settingsui.js', 'js/ui/news.js']) {
    const found = [...read(f).replace(/(^|\s)\/\/.*$/gm, '').matchAll(/BETA (\d\.\d)/g)].map((m) => m[1]);
    assert.ok(found.length > 0, f);
    assert.deepEqual([...new Set(found)], [NEWS.id], f);
  }
});
