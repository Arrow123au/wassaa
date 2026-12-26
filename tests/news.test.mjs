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
import { MOST } from '../js/net/lobby.js';
import { PARTS } from '../js/raid/body.js';
import { DIVES } from '../js/data/dives.js';
import { DESTINATIONS, MAPS } from '../js/data/maps.js';
import { RARITY_NAMES } from '../js/data/items.js';
import { PASS, RELICS } from '../js/data/cat/atoll.js';
import { ATOLL, passCount, ward } from '../js/game/atoll.js';
import { insurable } from '../js/game/care.js';
import { depart, spendPass } from '../js/game/intel.js';
import { autoPlace, pouchRefuses } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';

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
  const { sectors, timeLimit } = DESTINATIONS[ATOLL], places = Object.keys(DESTINATIONS).length, old = Object.keys(MAPS).length;
  assert.ok(NEWS.lead.includes(places + 'つ目の出撃先') && NEWS.lead.includes(old + 'つの地区') && text.includes(old + 'つの地区の箱'), places + ' places');
  assert.ok(text.includes(sectors.length + '人の頭目をすべて倒すと使える') && text.includes('制限時間は' + timeLimit / 60 + '分'), sectors.length + ' chiefs, ' + timeLimit + ' s');
  assert.ok([text, NEWS.web[1]].every((s) => s.includes('2人から' + MOST + '人でも渡れる')), MOST + ' people'); assert.ok(COOP.chief.every((n, i, l) => i < 2 || n > l[i - 1]), 'more people, stronger chiefs');
  // one card for one crossing: it is used up once he is over there, and not before
  const p = newProfile(); p.flags.map = ATOLL; for (let i = 0; i < 2; i++) assert.ok(autoPlace(p.stash, newItem(PASS)));
  assert.ok(text.includes('1枚で1回渡れる') && depart(p, { map: ATOLL }) && p.inRaid.card && passCount(p) === 1); spendPass(p); assert.ok(!p.inRaid.card && p.inRaid.spent);
  // and no other number stands on it that nobody checks
  for (const m of (NEWS.lead + text + NEWS.web[1]).match(/\d[\d,]*/g)) assert.ok(['1', '2', String(MOST), String(old), String(places), String(sectors.length), String(timeLimit / 60)].includes(m), m + ' is nobody\'s number');
});

test('a web site without claude.ai has a row of its own, which does not send anybody to a button that is not there', () => {
  const old = NEWS.rows.filter((r) => r[0] === NEWS.web[0]);
  assert.equal(old.length, 1, 'it stands in the place of exactly one row');
  assert.ok(NEWS.web[1].includes('このサイトでは使えない') && !NEWS.web[1].includes('まとめ役') && !NEWS.web[1].includes('仲間と出撃'), NEWS.web[1]);
  // tests/hub.e2e.mjs measures the card as it stands on a web site: the other one must not be longer
  assert.ok(NEWS.web[1].length >= old[0][1].length, NEWS.web[1].length + ' letters for ' + old[0][1].length);
});

test('the card calls everything as the game does, and what it says of the pieces of the chiefs is so', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\|/g, ''), { name, extracts } = DESTINATIONS[ATOLL];
  for (const s of ['「' + def(PASS).name + '」', '「' + name + '」', extracts[0].name, '「出撃」']) assert.ok(text.includes(s), s);
  assert.ok(NEWS.rows.some((r) => r[0] === RARITY_NAMES[7]) && NEWS.title.includes(name)); assert.ok(read('js/ui/coopui.js').includes('まとめ役') && read('js/main.js').includes('人の頭目を倒すまで脱出できません') && read('js/ui/screens.js').includes('出撃'));
  const p = newProfile();
  for (const d of RELICS) { p.loadout[d.type] = newItem(d.id); assert.ok(d.rarity === 7 && pouchRefuses(d), d.id); }
  assert.ok(ward(p.loadout) > 0, 'less harm'); assert.ok(!insurable(p).some((e) => def(e.it).rarity === 7), 'no insurance');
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
