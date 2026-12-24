// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { VERSION } from '../js/config.js';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { ITEMS } from '../js/data/items.js';
import { TREK } from '../js/data/trek.js';
import { BARTER } from '../js/data/barter.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { traderStock } from '../js/game/shop.js';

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
  const fresh = TREK.filter((d) => !d.teach), of = (...types) => fresh.filter((d) => types.includes(d.type)).length;   // the handbooks came with BETA 1.0
  const guns = of('weapon'), gear = of('armor', 'helmet', 'aux', 'rig', 'backpack'), parts = of('part'), food = of('med', 'food');
  assert.ok(text.includes('合わせて' + n(all.length) + '点'), n(all.length));
  assert.ok(NEWS.lead.includes('新しく' + n(fresh.length) + '点'), n(fresh.length));
  for (const s of ['銃' + guns + '挺', '防具とバッグなど' + gear + '点', '銃の部品' + parts + '点', '薬と食べ物' + food + '点']) assert.ok(text.includes(s), s);
  // and no other number stands on it that nobody checks (two fingers, L2 and R2 are no counts)
  const known = [all.length, fresh.length, guns, gear, parts, food].map(n);
  for (const m of (NEWS.lead + text).replace(/2本の指|L2|R2/g, '').match(/\d[\d,]*/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('the card tells of all parts of the version: the goods, where they are found and listed, the map of the raid', () => {
  for (const s of ['「持ち味」', '商人', '物々交換', '「記録」', '「図鑑」', '「渡りの支度」', 'レイド中の地図', '2本の指', 'ホイール', 'L2とR2']) assert.ok(text.includes(s), s);
  // the chapter it names is one of the 図鑑, and the traders do offer the new goods
  assert.ok(fs.readFileSync(new URL('../js/ui/dexui.js', import.meta.url), 'utf8').includes("name: '渡りの支度'"));
  const ids = new Set(TREK.map((d) => d.id));
  assert.ok(BARTER.some((r) => ids.has(r.get[0])), 'barter');
  const p = newProfile(), seen = new Set();
  p.level = 12;
  for (p.flags.demand = 1; p.flags.demand <= 6; p.flags.demand++) for (const t of TRADER_IDS) for (const o of traderStock(p, t)) if (ids.has(o.id)) seen.add(t);
  assert.deepEqual(TRADER_IDS.filter((t) => !seen.has(t)), ['yura'], 'five of the six traders show some of them within six rounds (Yura deals in keys, papers and old things)');
});

test('the version is the same in all places that name it', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  assert.equal(VERSION, 'BETA ' + NEWS.id);
  assert.ok(NEWS.title.startsWith(VERSION), NEWS.title);
  // it stands in js/config.js, and everybody else reads it there
  for (const f of ['js/main.js', 'js/ui/screens.js', 'js/ui/settingsui.js', 'js/ui/coopui.js']) {
    const code = read(f).replace(/(^|\s)\/\/.*$/gm, '');
    assert.ok(!/BETA \d/.test(code), f);
    assert.match(code, /import \{[^}]*\bVERSION\b[^}]*\} from '(\.|\.\.)\/config\.js'/, f);
  }
});
