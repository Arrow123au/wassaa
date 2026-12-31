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
import { PARTS } from '../js/raid/body.js';
import { DIVES } from '../js/data/dives.js';
import { MAPS } from '../js/data/maps.js';
import SOUNDINGS from '../js/data/cat/soundings.js';
import { DESTINATIONS } from '../js/data/maps.js';
import { kitOnly } from '../js/game/pouch.js';
import { LEGEND_CHANCE } from '../js/raid/fieldstock.js';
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
  const maps = Object.keys(MAPS), guns = SOUNDINGS.filter((d) => d.type === 'weapon').length, gear = SOUNDINGS.length - guns, odds = 1 / LEGEND_CHANCE;
  assert.ok(text.includes('「海図の余白」の' + SOUNDINGS.length + '点。銃が' + guns + '挺、防具とヘルメットとリグが' + gear + '点'), guns + ' guns, ' + gear + ' pieces of gear');
  assert.deepEqual([...new Set(SOUNDINGS.map((d) => d.type))].sort(), ['armor', 'helmet', 'rig', 'weapon']);
  assert.ok(text.includes(maps.length + 'つの地区の箱'));
  assert.ok(text.includes('伝説級は、赤い区域のどこか1つの箱に、' + odds + '回に1回ほど'), 'a legendary find in ' + odds);
  assert.ok(NEWS.web[1].includes('2人から' + MOST + '人で出撃できる'), MOST + ' people');
  // and no other number stands on it that nobody checks
  for (const m of (NEWS.lead + text + NEWS.web[1]).replace('1.7で', '').match(/\d[\d,]*/g)) assert.ok(['1', '2', '3', String(MOST), String(maps.length), String(guns), String(gear), String(odds), String(SOUNDINGS.length)].includes(m), m + ' is nobody\'s number');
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
  const said = { セーフポーチ: 'js/ui/deployui.js', '「海図の余白」': 'js/ui/dexui.js', '「マス」': 'js/ui/invui.js', '「支給品」': 'js/ui/shopui.js', '「対応弾を見る」': 'js/ui/invcard.js', '「手当てで優先」': 'js/ui/invcard.js',
    '「整頓」': 'js/ui/invui.js', 種類別: 'js/ui/tidyui.js', 伝説級: 'js/data/items.js', 沿岸市: 'js/ui/shopui.js', 中継便: 'js/ui/relayui.js', 水上保管庫: 'js/ui/hud.js' };
  for (const [w, f] of Object.entries(said)) { assert.ok(text.includes(w), w + ' on the card'); assert.ok(read(f).includes(w.replace(/[「」]/g, '')), w + ' in ' + f); }
  assert.ok(text.includes(MAPS.port.name.slice(0, 2)), 'the harbour by its name');
  // whoever has another version stands before a closed door: the format of the messages is a new one
  assert.ok(PROTOCOL > 4); assert.ok(read('js/ui/coopui.js').includes('版が違う'));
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
