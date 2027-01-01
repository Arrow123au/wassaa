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
import { MOST } from '../js/net/lobby.js';
import { PROTOCOL } from '../js/net/codec.js';
import { MAPS } from '../js/data/maps.js';
import { DAYBREAK } from '../js/data/dawn.js';
import { topOdds } from '../js/data/finds.js';
import { CHAPTERS, PERKS, STORY_TASKS } from '../js/data/campaign.js';
import { SETS } from '../js/data/sets.js';
import { versionLine } from '../js/ui/titleui.js';
import { DESTINATIONS } from '../js/data/maps.js';
import { kitOnly } from '../js/game/pouch.js';
import { remains } from '../js/raid/remains.js';
import { Raid } from '../js/raid/raid.js';
import { clearAll } from '../js/core/events.js';
import { def } from '../js/game/itemutil.js';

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
  const n = (x) => x.toLocaleString('ja-JP'), guns = Object.values(ITEMS).filter((d) => d.type === 'weapon').length, top = Object.values(ITEMS).filter((d) => d.rarity === 8);
  const want = [CHAPTERS.length + '章' + STORY_TASKS.length + '件の物語', Object.keys(PERKS).length + 'の特典', n(DAYBREAK.length) + '点。', guns + '挺を1挺ずつ', '銃、お守り、大袋の' + top.length + '点しかない'];
  for (const w of want) assert.ok(text.includes(w), w);
  assert.deepEqual(top.map((d) => d.type).sort(), ['backpack', 'charm', 'weapon']);
  // once in 20 to 30 raids through the red districts: the odds the 出撃 screen shows
  const odds = Object.keys(DESTINATIONS).map((m) => topOdds(m).red);
  assert.ok(text.includes('赤い地区を回って、20回から30回に1回ほど') && Math.min(...odds) >= 19 && Math.max(...odds) <= 31, odds.join(' '));
  assert.ok(NEWS.web[1].includes('2人から' + MOST + '人で出撃できる'), MOST + ' people');
  // and no other number stands on it that nobody checks
  const known = ['1', '2', '20', '30', String(MOST), String(CHAPTERS.length), String(STORY_TASKS.length), String(Object.keys(PERKS).length), n(DAYBREAK.length), String(guns), String(top.length)];
  for (const m of (NEWS.lead + text + NEWS.web[1]).match(/\d[\d,]*/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('what the card says of the rules is so', () => {
  assert.deepEqual(Object.keys(DESTINATIONS).filter((m) => !kitOnly(m)), ['port'], '霧浜 is the only place where a find goes into the safe pouch');
  // whoever falls leaves rounds for his guns
  for (const mapDef of Object.values(MAPS)) for (const { faction, inv } of new Raid({ mapDef, seed: 7 }).enemies) {
    const guns = [inv.primary, inv.secondary].filter(Boolean).map((g) => def(g).caliber), left = remains(inv).items.map((e) => def(e.it)).filter((d) => d.type === 'ammo').map((d) => d.caliber);
    for (const c of guns) assert.ok(left.includes(c), mapDef.id + ' ' + faction + ' ' + c);
  }
  clearAll();
});

test('a web site without claude.ai has a row of its own, which does not send anybody to a button that is not there', () => {
  const old = NEWS.rows.filter((r) => r[0] === NEWS.web[0]);
  assert.equal(old.length, 1, 'it stands in the place of exactly one row');
  assert.ok(NEWS.web[1].includes('このサイトでは使えない') && !NEWS.web[1].includes('まとめ役') && !NEWS.web[1].includes('仲間と出撃'), NEWS.web[1]);
  // tests/hub.e2e.mjs measures the card as it stands on a web site: the other one must not be longer
  assert.ok(NEWS.web[1].length >= old[0][1].length, NEWS.web[1].length + ' letters for ' + old[0][1].length);
});

test('the card calls everything as the game does', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\|/g, '');
  const said = { 'セーフポーチ': 'js/ui/deployui.js', '「依頼」': 'js/ui/screens.js', '「張り紙」': 'js/ui/jobsui.js', '本筋': 'js/ui/jobsui.js', '特典': 'js/ui/jobsui.js', '「霧札」': 'js/ui/slipui.js', '「宝の地図」': 'js/ui/slipui.js',
    '「封じ箱」': 'js/ui/casketui.js', '「お守り」': 'js/ui/wornui.js', '暁級': 'js/data/items.js', '秘宝級': 'js/data/items.js', '幻級': 'js/ui/atollui.js', '総合の強さ': 'js/ui/gunface.js', '装備欄': 'js/ui/invui.js', 'ポケット': 'js/ui/fallenview.js' };
  for (const [w, f] of Object.entries(said)) { assert.ok(text.includes(w), w + ' on the card'); assert.ok(read(f).includes(w.replace(/[「」]/g, '')), w + ' in ' + f); }
  // whoever has another version stands before a closed door: the format of the messages is a new one
  assert.ok(PROTOCOL > 4); assert.ok(read('js/ui/coopui.js').includes('版が違う'));
});

test('what the page says of itself to those who search is true', () => {
  const says = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<meta name="claude:search" content="([^"]*)"/)[1], n = (x) => x.toLocaleString('ja-JP');
  const all = Object.values(ITEMS), want = [CHAPTERS.length + '章' + STORY_TASKS.length + '件の物語', all.filter((d) => d.rarity === 8).length + '点だけ', 'アイテムは' + n(all.length) + '点', '銃は' + all.filter((d) => d.type === 'weapon').length + '挺', '商人' + TRADER_IDS.length + '人', SETS.length + '組の収集', '2〜' + MOST + '人'];
  for (const s of want) assert.ok(says.includes(s), s + ' in: ' + says);
  assert.equal(says.match(/\d[\d,]*/g).length, want.length + 2, 'no other number that nobody checks');      // 2〜4 are two, 6章43件 as well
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
  assert.equal(VERSION, NEWS.id);
  assert.ok(NEWS.title.startsWith(versionLine()) && versionLine() === '製品版 ' + VERSION, NEWS.title);
  // it stands in js/config.js, and everybody else reads it there
  assert.ok(read('js/ui/settingsui.js').includes('versionLine()'));
  for (const f of ['js/main.js', 'js/ui/titleui.js', 'js/ui/coopui.js']) {
    const code = read(f).replace(/(^|\s)\/\/.*$/gm, '');
    assert.ok(!/BETA \d/.test(code), f);
    assert.match(code, /import \{[^}]*\bVERSION\b[^}]*\} from '(\.|\.\.)\/config\.js'/, f);
  }
});
