// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { VERSION } from '../js/config.js';
import { NEWS, newsDue } from '../js/ui/news.js';
import { newProfile, migrate } from '../js/game/profile.js';
import SOUNDINGS from '../js/data/cat/soundings.js';
import { LEGEND_CHANCE } from '../js/raid/fieldstock.js';
import { ITEMS } from '../js/data/items.js';
import { TREK } from '../js/data/trek.js';
import { BARTER } from '../js/data/barter.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { traderStock } from '../js/game/shop.js';
import { MOST } from '../js/net/lobby.js';
import { PROTOCOL } from '../js/net/codec.js';
import { PARTS } from '../js/raid/body.js';
import { DIVES } from '../js/data/dives.js';
import { MAPS } from '../js/data/maps.js';
import { COAST } from '../js/data/coast.js';
import { RELAYS } from '../js/data/relay.js';
import { VAULTS } from '../js/data/vaults.js';
import { TRADER_TASKS } from '../js/data/jobs.js';
import { SHORE_RATE } from '../js/raid/shore.js';
import { marketGroup } from '../js/game/coastshop.js';

const cardText = NEWS.rows.map((r) => r.join('：')).join('\n');
// The notes of 1.7 now live in the player's guide. Keep checking the promises of that release against the game.
const guide = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const previous = guide.split('**BETA 1.7 で加わったもの**')[1].split('**BETA 1.6 で加わったもの**')[0];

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
  const n = (x) => x.toLocaleString('ja-JP');
  const guns = SOUNDINGS.filter((d) => d.type === 'weapon'), gear = SOUNDINGS.filter((d) => ['armor', 'helmet', 'rig'].includes(d.type));
  assert.ok(SOUNDINGS.every((d) => ITEMS[d.id] === d));
  assert.equal(guns.length + gear.length, SOUNDINGS.length);
  assert.ok(NEWS.lead.includes(n(SOUNDINGS.length) + '点'));
  assert.ok(cardText.includes('銃' + guns.length + '挺') && cardText.includes(gear.length + '点'));
  assert.ok(NEWS.web[1].includes('2人から' + MOST + '人で出撃できる'), MOST + ' people');
  const known = ['2', String(MOST), n(SOUNDINGS.length), n(guns.length), n(gear.length)];
  for (const m of (NEWS.lead + cardText + NEWS.web[1]).match(/\d[\d,]*/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('the preceding chapter still describes the coast, jobs and investigations', () => {
  const maps = Object.keys(MAPS), n = (x) => x.toLocaleString('ja-JP'), per = (list) => maps.map((m) => list.filter((x) => x.map === m).length), text = previous;
  assert.ok(text.includes(n(COAST.length) + '点'), COAST.length + ' goods');
  // one parcel at a time, three of them make a letter
  assert.ok(text.includes('荷を1点選び') && RELAYS.every((r) => r.parcels.length === 3 && r.letter) && text.includes('3点そろうと、手紙が1通'), 'letters');
  assert.ok(text.includes(maps.length + 'つの地区の水際に3室ずつ') && per(Object.values(VAULTS).flat()).every((x) => x === 3), 'vaults ' + per(Object.values(VAULTS).flat()));
  assert.ok(text.includes('鴎崎に、調査が' + DIVES.filter((d) => d.map === 'cape').length + '件'), 'investigations');
  // the sixteen jobs of the districts that were added to the maps: the last in the list, four for each
  assert.ok(text.includes(maps.length + 'つの地区に、依頼が4件ずつ'));
  assert.deepEqual(per(TRADER_TASKS.slice(-4 * maps.length).map((t) => t.goal)), maps.map(() => 4), 'jobs');
  assert.equal(RELAYS.length, 22);
  assert.ok(text.includes(RELAYS.length + '便、' + RELAYS.flatMap((r) => r.parcels).length + '点'));
  assert.ok(text.includes('千分の1') && SHORE_RATE === 1 / 1000);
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
  const labels = {
    '「整頓」': 'js/ui/invui.js', '「空き優先」': 'js/ui/tidyui.js', '「種類別」': 'js/ui/tidyui.js', '「束だけ」': 'js/ui/tidyui.js',
    '「対応弾」': 'js/ui/invui.js', '「対応弾を見る」': 'js/ui/invcard.js', '「海図の余白」': 'js/ui/dexui.js', 伝説級: 'js/data/items.js',
  };
  for (const [w, f] of Object.entries(labels)) { assert.ok(cardText.includes(w), w + ' on the card'); assert.ok(read(f).includes(w.replace(/[「」]/g, '')), w + ' in ' + f); }
  assert.equal(LEGEND_CHANCE, 1 / 40);
  assert.ok(cardText.includes('セーフポーチの中身は倒れても残る'));
  assert.ok(PROTOCOL >= 5);
  const text = previous + guide.split('## 集める')[1].split('## 潮の記憶')[0];
  const said = { '「取引」': 'js/ui/screens.js', '「依頼」': 'js/ui/screens.js', 沿岸市: 'js/ui/shopui.js', '「近接」': 'js/ui/hud.js', 中継便: 'js/ui/relayui.js', 水上保管庫: 'js/ui/hud.js',
    '「回転」': 'js/ui/invcard.js', '「印を付ける」': 'js/ui/invcard.js', '「まとめて移す」': 'js/ui/invpane.js' };
  for (const [w, f] of Object.entries(said)) { assert.ok(text.includes(w), w + ' in the guide'); assert.ok(read(f).includes(w.replace(/[「」]/g, '')), w + ' in ' + f); }
  for (const [w, k] of [['弾薬箱', 'rounds'], ['防護板', 'tool'], ['腕章', 'band'], ['発射装置', 'throw'], ['近接用具', 'blade']])
    assert.ok(text.includes(w) && COAST.some((d) => marketGroup(d) === k), w);
  // a tool of close combat is swung with the button for everything, which says so then
  assert.match(read('js/ui/hud.js'), /strike: '近接'/); assert.ok(COAST.some((d) => d.blade));
  // whoever has another version stands before a closed door: the format of the messages is a new one
  assert.ok(PROTOCOL > 3); assert.ok(read('js/ui/coopui.js').includes('版が違う'));
  assert.equal(SHORE_RATE, 1 / 1000);      // ごくまれに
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
