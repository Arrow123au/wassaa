// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { COOP, VERSION } from '../js/config.js';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { ITEMS } from '../js/data/items.js';
import { TREK } from '../js/data/trek.js';
import { BARTER } from '../js/data/barter.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { traderStock } from '../js/game/shop.js';
import { MOST, isCode } from '../js/net/lobby.js';
import { PARTS } from '../js/raid/body.js';
import { DIVES } from '../js/data/dives.js';
import { CALLS } from '../js/ui/callui.js';
import { KEY_MAP } from '../js/core/keys.js';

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
  assert.ok(text.includes('最大' + MOST + '人') && NEWS.lead.startsWith('2人から' + MOST + '人で'), MOST + ' people');
  assert.ok(text.includes('4文字のコード') && isCode('K7RM') && !isCode('K7R') && !isCode('K7RMA'), 'a code has four characters');
  assert.ok(text.includes(COOP.down.s + '秒のうちなら、仲間が助け起こせる。レイド中に' + COOP.down.times + '回まで'), 'down: ' + JSON.stringify(COOP.down));
  assert.ok(text.includes('（キーボードはV）で、' + CALLS.length + 'つの言葉を仲間に送れる') && KEY_MAP.call === 'KeyV', 'the calls');
  assert.ok(COOP.strays.every((n, i, l) => i < 2 || n > l[i - 1]), 'more people, more enemies');
  // and no other number stands on it that nobody checks
  for (const m of (NEWS.lead + text).match(/\d[\d,]*/g)) assert.ok(['2', String(MOST), String(COOP.down.s), String(CALLS.length)].includes(m), m + ' is nobody\'s number');
});

test('a web site without claude.ai has a row of its own, which does not send anybody to a button that is not there', () => {
  const old = NEWS.rows.filter((r) => r[0] === NEWS.web[0]);
  assert.equal(old.length, 1, 'it stands in the place of exactly one row');
  assert.ok(NEWS.web[1].includes('最大' + MOST + '人') && NEWS.web[1].includes('このサイトでは使えない') && !NEWS.web[1].includes('友達を誘う'), NEWS.web[1]);
  // tests/hub.e2e.mjs measures the card as it stands on a web site: the other one must not be longer
  assert.ok(NEWS.web[1].length >= old[0][1].length, NEWS.web[1].length + ' letters for ' + old[0][1].length);
});

test('the card tells how to set out together, and calls everything as the screens do', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\|/g, ''), coop = read('js/ui/coopui.js');
  for (const s of ['仲間と出撃', '部屋を作る', 'まとめ役', '最初のレイドを終えると', '拠点に戻る']) assert.ok(coop.includes(s), s);
  for (const s of ['「出撃」', '「仲間と出撃」', '部屋を作り', 'まとめ役', '最初のレイドを終えると使える', '「拠点に戻る」', 'ログイン', '招待']) assert.ok(text.includes(s), s);
  for (const s of ['本番', '試し歩き', '装備は減らず、何も持ち帰れない', '間に合わなければ、持ち込んだ装備を失う']) assert.ok(coop.includes(s) && text.includes(s), s);      // what is at stake, in the same words
  assert.ok(read('js/ui/screens.js').includes('出撃'));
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
