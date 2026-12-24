// The card that tells returning players what the update changed: who sees it, and that its numbers are true.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RAID, VERSION } from '../js/config.js';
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

test('the numbers on the card are those of the game', () => {
  const { port } = MAPS, [, , cw, ch] = port.core, out = ([x, y]) => x >= cw || y >= ch, all = Object.values(MAPS), old = all.filter((m) => !m.timeLimit);
  const says = {
    ['約' + Math.round(10 * port.rows[0].length * port.rows.length / (cw * ch)) / 10 + '倍']: NEWS.lead,
    [port.zones.filter((z) => out(z.rect)).length + 'の地区']: NEWS.lead,
    [port.extracts.filter((e) => !out(e.rect)).length + 'か所から' + port.extracts.length + 'か所に']: text,
    [port.name + 'は' + port.timeLimit / 60 + '分']: text,
    ['ほかの' + old.length + 'つのマップは、これまでどおり' + RAID.timeLimit / 60 + '分']: text,
    ['2人から' + MOST + '人の']: text,
  };
  assert.equal(old.length, all.length - 1);
  for (const [s, where] of Object.entries(says)) assert.ok(where.includes(s), s);
  // and no other number stands on it that nobody checks
  const known = Object.keys(says).join().match(/\d[\d.,]*\d|\d/g);
  for (const m of (NEWS.lead + text).match(/\d[\d.,]*\d|\d/g)) assert.ok(known.includes(m), m + ' is nobody\'s number');
});

test('the card names every new district, the panel and the exit it starts, and calls everything as the screens do', () => {
  const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\|/g, ''), { port } = MAPS, [, , cw, ch] = port.core, out = ([x, y]) => x >= cw || y >= ch;
  const [east, south] = ['東の地区', '南の地区'].map((k) => NEWS.rows.find((r) => r[0] === k)[1]);
  for (const z of port.zones.filter((q) => out(q.rect))) assert.ok((z.rect[1] < ch ? east : south).includes(z.name), z.name);
  for (const z of port.zones.filter((q) => q.tier >= 3)) assert.ok(south.includes(z.name.replace('新客船', '')), z.name + ' is dangerous');
  const barge = port.extracts.find((e) => e.kind === 'switch' && out(e.rect)), panel = port.switches.find((s) => s.id === barge.switchId), at = port.zones.find(({ rect: [x, y, w, h] }) => panel.x >= x && panel.x < x + w && panel.y >= y && panel.y < y + h);
  assert.ok(text.includes(at.name + 'の' + panel.name + 'を起動すると、' + barge.name + 'が'), at.name + ', ' + panel.name + ', ' + barge.name);
  const coop = read('js/ui/coopui.js');
  for (const s of ['仲間と歩く', '試し歩き']) assert.ok(coop.includes(s) && text.includes('「' + s + '」'), s);
  assert.ok(read('js/ui/screens.js').includes('出撃') && text.includes('「出撃」') && read('js/ui/deployui.js').includes('脱出地点'));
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
