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
import { MAPS } from '../js/data/maps.js';
import { MOST } from '../js/net/lobby.js';
import { PARTS } from '../js/raid/body.js';
import { DIVES } from '../js/data/dives.js';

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

const grown = ['refinery', 'shipyard', 'cape'].map((id) => MAPS[id]), row = (name) => NEWS.rows.find((r) => r[0] === name)[1];

test('the numbers on the card are those of the game', () => {
  const same = (list, f) => { const all = list.map(f); assert.equal(new Set(all).size, 1, 'the card says it of all of them: ' + all); return all[0]; }, maps = Object.values(MAPS);
  const says = [
    Math.floor(Math.min(...grown.map((m) => m.rows[0].length * m.rows.length / (m.core[2] * m.core[3])))) + '倍をこえる広さ',
    '脱出地点はどこも' + same(grown, (m) => m.extracts.length) + 'か所',
    maps.length + 'つの出撃先のすべてが' + same(maps, (m) => m.timeLimit / 60) + '分',
  ];
  for (const s of says) assert.ok(row('広がった岸').includes(s), s);
  for (const m of grown) assert.ok(row('広がった岸').includes(m.name), m.name);
  // and no other number stands on it that nobody checks (but that of an earlier version)
  const known = says.join().match(/\d[\d.,]*\d|\d/g);
  for (const m of (NEWS.lead + text).replace(/BETA 1\.4/g, '').match(/\d[\d.,]*\d|\d/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('the card calls everything as the screens do, and says where it is', () => {
  const read = (f) => fs.readFileSync(new URL('../js/ui/' + f, import.meta.url), 'utf8').replace(/\|/g, ''), settings = read('settingsui.js');
  for (const s of ['セーブデータ', '引き継ぎコード']) assert.ok(settings.includes(s), s + ' in the settings');
  assert.ok(read('inviteui.js').includes('友達を誘う')); assert.ok(read('screens.js').includes('同期エラー')); assert.ok(read('deployui.js').includes('脱出地点'));
});

test('what the page says of itself to those who search is true', () => {
  const says = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<meta name="claude:search" content="([^"]*)"/)[1], n = (x) => x.toLocaleString('ja-JP');
  const all = Object.values(ITEMS), want = [PARTS.length + 'つの部位', n(all.length) + '点のアイテム', all.filter((d) => d.type === 'weapon').length + '挺の銃', '商人' + TRADER_IDS.length + '人', DIVES.length + '件の調査', '2〜' + MOST + '人'];
  for (const s of want) assert.ok(says.includes(s), s + ' in: ' + says);
  assert.equal(says.match(/\d[\d,]*/g).length, want.length + 1, 'no other number that nobody checks');      // 2〜4 are two
});

test('the goods of BETA 1.1 are still listed as its chapter and offered by the traders', () => {
  // the chapter is one of the 図鑑, and the traders do offer its goods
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
