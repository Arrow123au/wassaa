// node --test tests/hub.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ph, tx } from '../js/ui/dialog.js';
import { signalJournal } from '../js/ui/signals.js';
import { RECORDINGS } from '../js/data/signals.js';
import { SERVICES, serviceHTML, serviceMark } from '../js/ui/careui.js';
import { newProfile } from '../js/game/profile.js';
import { newItem } from '../js/game/itemutil.js';
import { clinicOffer, insuranceCost, repairOffer } from '../js/game/care.js';
import { shopRound } from '../js/game/shop.js';
import { TRADER_IDS } from '../js/data/traders.js';

const text = (html) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\u00a0/g, ' ');
const kept = (html) => [...html.matchAll(/<span class="nb">(.*?)<\/span>/g)].map((m) => text(m[1]));

test('labels: the text stays the same, | and punctuation become places to break', () => {
  assert.equal(text(ph('初回の保護で|装備が戻った')), '初回の保護で装備が戻った');
  assert.equal(ph('初回の保護で|装備が戻った').match(/<wbr>/g).length, 1);
  assert.match(ph('受信中は敵に注意。通信箱を開けて脱出。'), /注意。<wbr>通信箱を開けて脱出。<\/span>$/);
  // never before a closing mark, and never twice in a row
  assert.doesNotMatch(ph('「待て。」と言った。'), /。<wbr>」/);
  assert.doesNotMatch(ph('待て！？　もう遅い。'), /！<wbr>？|<wbr>　/);
  // a dot stays on the line it follows
  assert.match(ph('小銃 · 5.56mm'), />小銃\u00a0· 5/);
  assert.equal(text(ph('<b> & |x')), '<b> & x');
  assert.doesNotMatch(ph('<img src=x>'), /<img/);
});

test('labels: a number keeps its word, an item its type, a quoted name its particle', () => {
  assert.deepEqual(kept(ph('12ゲージ · 威力 18×8 · 貫通 4')), ['威力 18×8', '貫通 4']);
  assert.deepEqual(kept(ph('「霧の向こうへ」を完了・Lv 2 以上')), ['「霧の向こうへ」を', 'Lv 2 以上']);
  assert.deepEqual(kept(ph('いま受けられる依頼はない。|Lv 5 で次の依頼が開く。')), ['Lv 5']);
  assert.deepEqual(kept(ph('品揃えが増えた：ワスプ SMG・ケストレル AR ほか17点')), ['ワスプ SMG', 'ケストレル AR']);
  assert.deepEqual(kept(ph('1回の出撃で|60,000 CR分の|戦利品を|持ち帰る')), ['60,000 CR']);
});

test('running text: unchanged, its last word and katakana words stay in one piece', () => {
  for (const s of ['レイドパック を 12,650 CR で売りますか？', '品は確かだ。値段も……まあ、確かだ。', 'a<b & c', 'OK', '']) assert.equal(text(tx(s)), s);
  assert.deepEqual(kept(tx('レイドパック を 12,650 CR で売りますか？')), ['レイドパック', '12,650 CR', '売りますか？']);
  assert.deepEqual(kept(tx('次の出撃のあと、また受け取れる。')), ['取れる。']);
  assert.deepEqual(kept(tx('こいつは高く売れる。お互いにな。')), ['お互いにな。']);
  assert.deepEqual(kept(tx('倒れるとセーフポーチの中身だけが残る。')), ['セーフポーチ', 'が残る。']);
  assert.deepEqual(kept(tx('ケストレル AR を 7,700 CR で売った')), ['ケストレル AR', '7,700 CR', 'で売った']);
  for (const s of ['\u{1f32b}', '霧\u{1f32b}だな', '霧\u{1f32b}だった', '霧\u{1f32b}だったな', '霧\u{1f32b}\u{1f6a2}\u{1f6a2}']) {
    assert.equal(text(tx(s)), s);
    assert.doesNotMatch(tx(s), /[\ud800-\udbff](?![\udc00-\udfff])/, 'an emoji stays whole');
  }
  assert.equal(text(tx(null)), '');
  assert.doesNotMatch(tx('<img src=x onerror=1>'), /<img/);
});

test('an ellipsis that opens a sentence keeps its first word, one inside a sentence may still end the line', () => {
  assert.deepEqual(kept(ph('棟梁だ。……今は真鍮の面をかぶって、誰も通さない。')), ['……今は']);
  assert.match(ph('棟梁だ。……今は真鍮の面をかぶって、誰も通さない。'), /棟梁だ。<wbr><span class="nb">……今は/);
  assert.deepEqual(kept(tx('今のうちに抜けろ！　……棟梁は？　乗ってない。')), ['……棟梁は', '乗ってない。']);
  assert.deepEqual(kept(tx('水門が止まった。……行け。')), ['……行け。']);
  assert.deepEqual(kept(tx('品は確かだ。値段も……まあ、確かだ。')), ['確かだ。']);
  assert.deepEqual(kept(tx('三つ、間を置いて二つ。霧笛を止めろ。')), ['三つ', '二つ', '止めろ。']);
});

test('journal: ミナト answers after the port and the refinery, and once more after the shipyard', () => {
  const lines = (ids) => signalJournal({ level: 9, flags: { recordings: ids } }, '').match(/<section class="sg-finale".*?<\/section>/)?.[0].match(/<p>.*?<\/p>/g)?.map(text) ?? [];
  const n = RECORDINGS.length;
  assert.equal(n, 9);
  for (let mask = 0; mask < 1 << n; mask++) {
    const have = RECORDINGS.filter((r, i) => mask >> i & 1);
    const six = have.filter((r) => r.map !== 'shipyard').length === 6;
    assert.equal(lines(have.map((r) => r.id)).length, !six ? 0 : have.length === n ? 2 : 1, have.map((r) => r.id).join());
  }
  const [first, second] = lines(RECORDINGS.map((r) => r.id));
  assert.match(first, /まだ名前の欄が空白だったよ。/);
  assert.equal(second, '「名簿に載らなかった男が、もう一人いる。水門を押さえて残った棟梁だ。……今は真鍮の面をかぶって、誰も通さない。」');
});

test('journal: the steps leave only with the last recording, and the cover then speaks of three stations', () => {
  const page = (ids) => signalJournal({ level: 9, flags: { recordings: ids } }, '');
  const all = RECORDINGS.map((r) => r.id);
  for (const id of all) assert.match(page(all.filter((x) => x !== id)), /class="sg-how"/, 'without ' + id);
  assert.doesNotMatch(page(all), /class="sg-how"/);
  assert.match(text(page(all)), /三つの局/);
  assert.doesNotMatch(text(page(all)), /二つの局/);
});

test('取引: every trader has a service that can be drawn, for a new player and for one in trouble', () => {
  const p = newProfile();
  for (const id of TRADER_IDS) { assert.ok(SERVICES[id], id); assert.ok(text(serviceHTML(p, id)).length > 10, id); assert.equal(serviceMark(p, id), '', id + ' wants nothing of a new player'); }
  assert.match(text(serviceHTML(p, 'nagi')), /どこも悪くない/);
  const now = shopRound(p);
  p.loadout.primary = newItem('ar_kestrel', { d: 40 });
  p.loadout.armor = newItem('vest_plate', { d: 5 });
  p.body = { hp: { head: 1, chest: 0.7, belly: 1, armL: 1, armR: 1, legL: 0, legR: 1 }, frac: ['legL'], w: 40, e: 30, fr: 0, at: Date.now() };
  p.returns = [{ round: now, items: [newItem('helm_combat')] }];
  p.rumor = { id: 'x_bell', map: 'port', lock: 'port_09', until: now + 2 };
  assert.deepEqual(TRADER_IDS.map((id) => serviceMark(p, id)), ['good', 'red', 'red', 'red', '', 'good']);
  // what is written is what will be paid
  for (const id of TRADER_IDS) assert.doesNotMatch(serviceHTML(p, id), /undefined|NaN|\[object/, id);
  const cr = (n) => n.toLocaleString('en-US');
  assert.ok(text(serviceHTML(p, 'yoichi')).includes(cr(repairOffer(p.loadout.primary, p).cr)));
  assert.ok(text(serviceHTML(p, 'nagi')).includes(cr(clinicOffer(p).cr)));
  assert.ok(text(serviceHTML(p, 'minato')).includes(cr(insuranceCost(p))));
  assert.match(text(serviceHTML(p, 'yura')), /旧検疫本部/);
});

test('取引: a name with markup in it stays text', () => {
  const p = newProfile();
  p.loadout.primary = newItem('ar_kestrel', { d: 40 });
  p.loadout.primary.u = '"><img src=x>';
  assert.doesNotMatch(serviceHTML(p, 'yoichi'), /<img src=x/);
});
