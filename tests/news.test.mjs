// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { ITEMS } from '../js/data/items.js';
import { LOCKS } from '../js/data/locks.js';
import { TRADER_IDS } from '../js/data/traders.js';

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
