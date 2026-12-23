// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { ITEMS } from '../js/data/items.js';
import { LOCKS } from '../js/data/locks.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { MAPS } from '../js/data/maps.js';
import { RECIPES, MODULES } from '../js/data/hideout.js';
import { STATIONS } from '../js/data/signals.js';
import { HUB_TUNES, TUNES } from '../js/core/music.js';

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
  const all = Object.values(ITEMS), n = (x) => x.toLocaleString('ja-JP');
  assert.ok(text.includes(n(all.length) + '点'), n(all.length));
  assert.ok(text.includes('「幻」が' + all.filter((d) => d.rarity === 6).length + '点'));
  assert.ok(text.includes(TRADER_IDS.length + '人'));
  assert.ok(text.includes('など' + new Set(all.filter((d) => d.type === 'throw').map((d) => d.kind)).size + '種'));
  for (const [m, list] of Object.entries(LOCKS)) assert.ok(text.includes(list.length + 'か所'), m + ' ' + list.length);
});

test('the card tells of both halves of the version: the cape with its weather, and the goods of 潮の記憶', () => {
  const newest = Object.values(MAPS).sort((a, b) => (b.minLevel || 1) - (a.minLevel || 1))[0], stations = Object.keys(STATIONS).length;
  for (const s of [newest.name, 'Lv ' + newest.minLevel + 'で解放', '「雨」', '「夜」', '「' + MODULES.comms.name + '」', RECIPES.length + '種', '1,500点', '第' + stations + '局', '「' + TUNES[HUB_TUNES.at(-1)].name + '」']) assert.ok(text.includes(s), s);
  assert.match(NEWS.lead, /岬/);
  assert.match(NEWS.lead, /1,500点/);
});

test('the version is the same in all places that name it', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  for (const f of ['js/main.js', 'js/ui/screens.js', 'js/ui/settingsui.js', 'js/ui/news.js']) {
    const found = [...read(f).replace(/(^|\s)\/\/.*$/gm, '').matchAll(/BETA (\d\.\d)/g)].map((m) => m[1]);
    assert.ok(found.length > 0, f);
    assert.deepEqual([...new Set(found)], [NEWS.id], f);
  }
});
