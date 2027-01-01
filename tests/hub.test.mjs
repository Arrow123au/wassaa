// node --test tests/hub.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { nm, ph, tx } from '../js/ui/dialog.js';
import { signalJournal } from '../js/ui/signals.js';
import { DAYBREAK } from '../js/data/dawn.js';
import { RECORDINGS } from '../js/data/signals.js';
import { SERVICES, serviceHTML, serviceMark } from '../js/ui/careui.js';
import { dexHTML, dexRows, dexTally, setsBy, setsHTML, setsReady } from '../js/ui/dexui.js';
import { AREA } from '../js/ui/deployui.js';
import { exitsHTML, freeCorner, TILE_RGB, zonesHTML } from '../js/ui/mapui.js';
import { layNames, scaleSpot, paintGround } from '../js/ui/bigmap.js';
import { offerOf } from '../js/ui/jobsui.js';
import { roomOf } from '../js/ui/room.js';
import { spanText, statsHTML } from '../js/ui/recordsui.js';
import { applyRaidResult, beginRaid, handover, migrate, newProfile, taskDef } from '../js/game/profile.js';
import { autoPlace } from '../js/game/inventory.js';
import { dexAdd, dexCount, SETS } from '../js/game/dex.js';
import { CAT_NAMES, ITEMS, TYPE_NAMES } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { def, newItem } from '../js/game/itemutil.js';
import { clinicOffer, insuranceCost, repairOffer } from '../js/game/care.js';
import { shopRound } from '../js/game/shop.js';
import { TRADER_IDS } from '../js/data/traders.js';
import { HUB_TUNES, TUNES } from '../js/core/music.js';
import { commsIntel } from '../js/game/intel.js';
import { Raid } from '../js/raid/raid.js';
import { upToDate } from '../tools/preload.mjs';

const text = (html) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\u00a0/g, ' ');
const kept = (html) => [...html.matchAll(/<span class="nb">(.*?)<\/span>/g)].map((m) => text(m[1]));

test('index.html asks for every module at once (after adding or removing one: node tools/preload.mjs)', () => { assert.ok(upToDate()); });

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
  assert.deepEqual(kept(ph('12ga · 威力 18×8 · 貫通 4')), ['威力 18×8', '貫通 4']);
  assert.deepEqual(kept(ph('「霧の向こうへ」を完了・Lv 2 以上')), ['「霧の向こうへ」を', 'Lv 2 以上']);
  assert.deepEqual(kept(ph('水分 +22 · 栄養 +15 · 回復 +2/分')), ['+2/分']);   // 「分」 never stands alone on the last line
  assert.deepEqual(kept(ph('連射 650発/分 · 回復 0.5/分')), ['連射 650発/分', '回復 0.5/分']);
  assert.deepEqual(kept(ph('いま受けられる依頼はない。|Lv 5 で次の依頼が開く。')), ['Lv 5']);
  assert.deepEqual(kept(ph('品揃えが増えた：ワスプ SMG・ケストレル AR ほか17点')), ['ワスプ SMG', 'ケストレル AR']);
  assert.deepEqual(kept(ph('1回の出撃で|60,000 CR分の|戦利品を|持ち帰る')), ['60,000 CR']);
});

test('item names: a line never ends inside a word, and a long word in katakana has a seam', () => {
  const cut = (s) => nm(s).replace(/<wbr>/g, '|').replace(/<[^>]+>/g, '');
  for (const s of ['リュウキュウ|コノハズク 雲76', 'ハイイロ|ミズナギドリ 丘68', 'アシナガ|ウミツバメ 群9', 'かつぎ屋の|荷のせ帽', '鴎崎の|灯台のれん', '灯台下の|のぞき肩', '潮草の|しのび笠', '船長の|手のひら|望遠鏡', '石干しの|小ダイ',
    'のり塩いも揚げ', '6.8mm 軟頭弾「桃のほお」', '12ga 大粒弾「五つ浮き」']) assert.equal(cut(s.replace(/\|/g, '')), s);
  for (const d of Object.values(ITEMS)) assert.doesNotMatch(cut(d.name), /[ァ-ヶー]{9}/, 'nm() in js/ui/dialog.js needs a seam for this name');
});

test('running text: unchanged, its last word and katakana words stay in one piece', () => {
  for (const s of ['レイドパック を 12,650 CR で売りますか？', '品は確かだ。値段も……まあ、確かだ。', 'a<b & c', 'OK', '']) assert.equal(text(tx(s)), s);
  assert.deepEqual(kept(tx('レイドパック を 12,650 CR で売りますか？')), ['レイドパック', '12,650 CR', '売りますか？']);
  assert.deepEqual(kept(tx('次の出撃のあと、また受け取れる。')), ['取れる。']);
  assert.deepEqual(kept(tx('こいつは高く売れる。お互いにな。')), ['お互いにな。']);
  assert.deepEqual(kept(tx('修理はヨイチの店で')), ['ヨイチの店で']);
  assert.deepEqual(kept(tx('倒れるとセーフポーチの中身だけが残る。')), ['セーフポーチ', 'が残る。']);
  assert.deepEqual(kept(tx('ケストレル AR を 7,700 CR で売った')), ['ケストレル AR', '7,700 CR', 'で売った']);
  for (const s of ['\u{1f32b}', '霧\u{1f32b}だな', '霧\u{1f32b}だった', '霧\u{1f32b}だったな', '霧\u{1f32b}\u{1f6a2}\u{1f6a2}']) {
    assert.equal(text(tx(s)), s);
    assert.doesNotMatch(tx(s), /[\ud800-\udbff](?![\udc00-\udfff])/, 'an emoji stays whole');
  }
  assert.equal(text(tx(null)), '');
  assert.doesNotMatch(tx('<img src=x onerror=1>'), /<img/);
});

test('running text: a line ends between phrases, never inside a word', () => {
  const cut = (s) => tx(s).replace(/<wbr>/g, '|').replace(/<[^>]+>/g, '');
  assert.equal(cut('弾の一発が親指より太い。落とすと足の甲を痛める。'), '弾の|一発が|親指より|太い。|落とすと|足の|甲を|痛める。');
  assert.equal(cut('左上の細い線は水と食べ物の残り。尽きるとHPが減る。所持品から何か飲め'), '左上の|細い線は|水と|食べ物の|残り。|尽きると|HPが|減る。|所持品から|何か飲め');
  assert.equal(cut('棚の真ん中にある取っ手を、お守りのように引き抜いた者だけが、一か所の鍵を開けられる。'), '棚の|真ん中にある|取っ手を、|お守りのように|引き抜いた|者だけが、|一か所の|鍵を|開けられる。');
  assert.equal(cut('弾が詰まったら「直す」。傷んだ銃ほどよく詰まる。修理はヨイチの店で'), '弾が|詰まったら|「直す」。|傷んだ|銃ほどよく|詰まる。|修理は|ヨイチの店で');
  assert.equal(cut('次は60,000 CR分の戦利品を持ち帰れ'), '次は|60,000 CR分の|戦利品を|持ち帰れ');
  // a short name in quotes is one word; a longer one may still break
  assert.equal(cut('設定の拠点の曲に「岬の灯」を追加した。灯台の灯は消えたままだ。'), '設定の|拠点の|曲に|「岬の灯」を|追加した。|灯台の|灯は|消えたままだ。');
  assert.match(cut('彼は「沖に出た最後の船を待っている」と言った。'), /「沖に\|出た\|/);
  // no piece of any text of the game is so long that a narrow card has to cut it
  for (const d of Object.values(ITEMS)) for (const s of cut(d.desc).split('|')) assert.ok(s.length <= 17, d.id + ' ' + s);
});

test('an ellipsis that opens a sentence keeps its first word, one inside a sentence may still end the line', () => {
  assert.deepEqual(kept(ph('棟梁だ。……今は真鍮の面をかぶって、誰も通さない。')), ['……今は']);
  assert.match(ph('棟梁だ。……今は真鍮の面をかぶって、誰も通さない。'), /棟梁だ。<wbr><span class="nb">……今は/);
  assert.deepEqual(kept(tx('今のうちに抜けろ！　……棟梁は？　乗ってない。')), ['……棟梁は', '乗ってない。']);
  assert.deepEqual(kept(tx('水門が止まった。……行け。')), ['……行け。']);
  assert.deepEqual(kept(tx('品は確かだ。値段も……まあ、確かだ。')), ['確かだ。']);
  assert.deepEqual(kept(tx('三つ、間を置いて二つ。霧笛を止めろ。')), ['三つ', '二つ', '止めろ。']);
});

test('journal: ミナト answers after the port and the refinery, after the shipyard, and once more after the cape', () => {
  const lines = (ids) => signalJournal({ level: 9, flags: { recordings: ids } }, '').match(/<section class="sg-finale".*?<\/section>/)?.[0].match(/<p>.*?<\/p>/g)?.map(text) ?? [];
  const n = RECORDINGS.length;
  assert.equal(n, 12);
  for (let mask = 0; mask < 1 << n; mask++) {
    const have = RECORDINGS.filter((r, i) => mask >> i & 1);
    const base6 = have.filter((r) => r.map === 'port' || r.map === 'refinery').length === 6;
    const yard3 = have.filter((r) => r.map === 'shipyard').length === 3;
    const expected = !base6 ? 0 : 1 + (yard3 ? 1 : 0) + (have.length === n ? 1 : 0);
    assert.equal(lines(have.map((r) => r.id)).length, expected, have.map((r) => r.id).join());
  }
  const [first, second, third] = lines(RECORDINGS.map((r) => r.id));
  assert.match(first, /まだ名前の欄が空白だったよ。/);
  assert.equal(second, '「名簿に載らなかった男が、もう一人いる。水門を押さえて残った棟梁だ。……今は真鍮の面をかぶって、誰も通さない。」');
  assert.match(third, /あの灯台から降りてこない/);
});

test('journal: the steps leave only with the last recording, and the cover then speaks of four stations', () => {
  const page = (ids) => signalJournal({ level: 9, flags: { recordings: ids } }, '');
  const all = RECORDINGS.map((r) => r.id);
  for (const id of all) assert.match(page(all.filter((x) => x !== id)), /class="sg-how"/, 'without ' + id);
  assert.doesNotMatch(page(all), /class="sg-how"/);
  assert.match(text(page(all)), /四つの局/);
  assert.doesNotMatch(text(page(all)), /三つの局|二つの局/);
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

test('図鑑: the counters add up, and the search never names what the player has not seen', () => {
  const p = newProfile();
  p.dex = '';
  dexAdd(p, ['ar_kestrel', 'v_drive', 'x_bell']);
  const t = dexTally(p), sum = (o) => Object.values(o).reduce((s, c) => [s[0] + c[0], s[1] + c[1]], [0, 0]);
  assert.deepEqual([t.have, t.of], [3, dexCount(p).of]);
  assert.deepEqual(sum(t.type), [t.have, t.of]);
  assert.deepEqual(sum(t.rar), [t.have, t.of]);
  const all = { type: 'all', sub: '', rar: 0, own: '', q: '' }, rows = (o) => dexRows(p, { ...all, ...o });
  assert.equal(rows({}).length, t.of);
  assert.deepEqual(rows({ own: 'yes' }).map((o) => o.d.id).sort(), ['ar_kestrel', 'v_drive', 'x_bell']);
  assert.equal(rows({ own: 'no' }).length, t.of - 3);
  assert.equal(rows({ rar: 6 }).length, 101 + DAYBREAK.filter((d) => d.rarity === 6).length); // 36 common, 16 per shore and a crossing card; and those of 霧が晴れる日
  assert.equal(rows({ rar: 7 }).filter(o => !o.d.shore).length, 4);   // one piece of gear from each sector of the atoll
  assert.equal(rows({ rar: 7 }).length, 34);
  assert.ok(rows({ type: 'weapon', sub: 'smg' }).every((o) => o.d.wclass === 'smg'));
  assert.equal(rows({ q: 'ケストレル' })[0].d.id, 'ar_kestrel');
  assert.deepEqual(rows({ q: 'ワスプ SMG' }), []);
});

test('図鑑: every type is on the wall and the picture of an unknown thing is dark', () => {
  const p = newProfile(), html = dexHTML(p);
  for (const n of Object.values(TYPE_NAMES)) assert.ok(text(html).includes(n), n);
  assert.doesNotMatch(html, /undefined|NaN/);
});

test('収集: groups, the mark on the tab and the texts of all 58', () => {
  const p = newProfile();
  assert.equal(setsReady(p), 0);
  assert.equal(setsBy(p).open.length, SETS.length);
  autoPlace(p.stash, newItem('g_dc_unsent'));
  p.sets = { games: true };
  const by = setsBy(p);
  assert.deepEqual([by.give.map((s) => s.set.id), by.done.map((s) => s.set.id), setsReady(p)], [['letters'], ['games'], 1]);
  const html = setsHTML(p);
  for (const s of SETS) assert.ok(text(html).includes(s.name), s.id);
  assert.match(text(html), /倉庫から1点納める/);
  assert.doesNotMatch(html, /undefined|NaN/);
});

test('依頼: goods that somebody else wants are offered last and not chosen', () => {
  const p = newProfile();
  p.tasks.na_shelf = { state: 'active', progress: 2 };
  const free = Object.values(ITEMS).filter((d) => d.cat === 'medsup' && !SETS.some((s) => s.items.includes(d.id))).slice(0, 2).map((d) => d.id);
  for (const id of ['g_steth', ...free]) autoPlace(p.stash, newItem(id));
  const { rows, need } = offerOf(p, taskDef('na_shelf'));
  assert.equal(need, 3);
  assert.deepEqual(rows.map((o) => [o.on, !!o.wish]), [[true, false], [true, false], [false, true]]);
  // only what was chosen goes, and never more than chosen
  assert.equal(handover(p, 'na_shelf', { [free[0]]: 1 }).ok, true);
  assert.equal(p.tasks.na_shelf.progress, 3);
  assert.equal(handover(p, 'na_shelf', {}).ok, false);
  assert.equal(p.tasks.na_shelf.progress, 3);
});

test('記録: a raid adds locks, time outside, heads, the farthest kill and the guns; old saves get the fields', () => {
  const p = newProfile();
  beginRaid(p);
  applyRaidResult(p, { state: 'extracted', map: 'port', kills: { stray: 3 }, xp: 0, switches: [], time: 754.4, unlocked: 3, lootValue: 0, log: [['stray', 'smg', 1, 12], ['stray', 'throw', 0, 21], ['stray', 'blade', 0, 1]] }, { net: false });
  const s = p.stats;
  assert.deepEqual([s.unlocked, s.time, s.heads, s.far, s.guns], [3, 754, 1, 21, { smg: 1, throw: 1, blade: 1 }]);
  const html = text(statsHTML(p));
  for (const w of ['3か所', '霧の中に12分', '短機関銃', '投げ物', '近接用具', '最も遠い一発 21m']) assert.ok(html.includes(w), w);
  const old = newProfile();
  for (const k of ['unlocked', 'time', 'heads', 'far', 'guns']) delete old.stats[k];
  assert.deepEqual(migrate(old).stats.guns, {});
  assert.equal(old.stats.unlocked, 0);
  assert.equal(spanText(3600 * 5), '5時間');
  assert.equal(spanText(59), '0分');
});

test('出撃: every map has a danger of its own, in the order in which the maps open', () => {
  const list = Object.keys(MAPS).sort((a, b) => (MAPS[a].minLevel || 1) - (MAPS[b].minLevel || 1)).map((id) => AREA[id]);
  assert.deepEqual(list.map((a) => a.danger), [1, 2, 3, 4]);
  assert.equal(new Set(list.map((a) => a.word)).size, list.length);
});

test('出撃: the forecast names two weathers as a choice, not as a course of time, and the 通信室 makes it certain', () => {
  for (const map of Object.keys(MAPS)) for (let raids = 0; raids < 12; raids++) {
    const p = newProfile();
    p.level = 12; p.stats.raids = raids;
    const guess = commsIntel(p, map);
    assert.match(guess.forecast, /^[^か〜]+か[^か〜]+の見込み$/, map + ' ' + raids);
    assert.ok(guess.forecast.replace('の見込み', '').split('か').includes(guess.cond.label), guess.forecast);
    p.hideout.comms = 2;
    assert.equal(commsIntel(p, map).forecast, guess.cond.label + '（確定）');
  }
});

/** The most a map may hold: 9 exits, 25 districts and 2 panels, with long names, one of them with markup in it. */
const FULL = {
  id: 'full', rows: Array.from({ length: 168 }, (_, y) => (y % 40 === 5 ? 'KWMFXSLBP' : '.........') + '"'.repeat(215)),
  extracts: [['always', 2, 2], ['paid', 108, 1, { cost: 12000 }], ['switch', 219, 3, { switchId: 's1', delay: 60 }], ['chance', 1, 84, { p: 0.45 }], ['always', 110, 80], ['chance', 219, 84, { p: 0.6 }], ['switch', 4, 162, { switchId: 's2', delay: 75 }], ['paid', 112, 163, { cost: 800 }], ['always', 218, 162]]
    .map(([kind, x, y, more], i) => ({ id: 'e' + i, name: i === 4 ? '<b>中央' : '臨港連絡トンネル' + '東西南北中'[i % 5], kind, rect: [x, y, 4, 4], ...more })),
  switches: [{ id: 's1', name: '第二変電所の給電盤', x: 150, y: 20 }, { id: 's2', name: '旧水門制御盤', x: 60, y: 130 }],
  zones: Array.from({ length: 25 }, (_, i) => ({ id: 'z' + i, name: '旧臨港貨物線' + 'あいうえお'[i % 5] + '群', rect: [1 + (i % 5) * 44, 1 + Math.floor(i / 5) * 33, 43, 32], tier: 1 + (i * 7) % 3 })),
};
const CHARTS = [...Object.values(MAPS), FULL];
/** [[class, word, [text of each entry]]] of a list in groups. */
const groups = (html) => [...html.matchAll(/<div class="([^"]+)"><dt>([^<]+)<\/dt><dd><ul>(.*?)<\/ul><\/dd><\/div>/g)].map(([, cls, word, own]) => [cls, word, [...own.matchAll(/<li>(.*?)<\/li>/g)].map((m) => text(m[1]))]);

test('出撃: the exits stand under their kinds, the surest first, each once, with its number on the picture and what sets it apart', () => {
  for (const m of CHARTS) {
    const got = groups(exitsHTML(m)), all = [['always', '常時'], ['chance', '不定期'], ['paid', '有料'], ['switch', '要起動']];
    assert.deepEqual(got.map(([cls, word]) => [cls, word]), all.filter(([k]) => m.extracts.some((e) => e.kind === k)).map(([k, w]) => ['k-' + k, w]), m.id + ': the kinds it has, in this order');
    assert.equal(got.flatMap(([, , l]) => l).length, m.extracts.length);
    m.extracts.forEach((e, i) => {
      const s = m.switches.find((q) => q.id === e.switchId), note = { always: '', chance: Math.round(e.p * 100) + '%', paid: (e.cost || 0).toLocaleString('en-US') + ' CR', switch: s && s.name + 'を起動後' + e.delay + '秒' + 'で' + e.delay + '秒後' }[e.kind];   // (the ride in both forms: one of them is hidden, deploy.css)
      assert.ok(got.find(([k]) => k === 'k-' + e.kind)[2].includes(i + 1 + e.name + note), m.id + ': ' + e.name);
    });
    assert.doesNotMatch(exitsHTML(m), /<b>中央/);
  }
});

test('出撃: the districts stand by danger, the dangerous ones first, each once', () => {
  for (const m of CHARTS) {
    const got = groups(zonesHTML(m)), tiers = [[3, '危険'], [2, '警戒'], [1, '注意']].filter(([t]) => m.zones.some((z) => (z.tier || 1) === t));
    assert.deepEqual(got, tiers.map(([t, w]) => ['t' + t, w, m.zones.filter((z) => (z.tier || 1) === t).map((z) => z.name)]), m.id);
  }
});

test('出撃: the sign on the picture keeps to a corner without an exit', () => {
  const far = (m, c) => Math.min(...m.extracts.map(({ rect: [x, y, w, h] }) => Math.hypot((x + w / 2) / m.rows[0].length - (c[1] === 'r'), (y + h / 2) / m.rows.length - (c[0] === 'b'))));
  for (const m of Object.values(MAPS)) assert.ok(far(m, freeCorner(m)) > 0.12, m.id + ' ' + freeCorner(m));
  for (const [gone, c] of [[8, 'br'], [6, 'bl'], [2, 'tr'], [0, 'tl']]) assert.equal(freeCorner({ ...FULL, extracts: FULL.extracts.filter((_, i) => i !== gone) }), c);
});

test('出撃: on the large map the scale covers no exit and no plate while a corner of the window is free, stays where it is until one comes under it, and has its place at the foot of the whole chart', () => {
  const width = (t, px) => [...t].reduce((n, c) => n + (c < '\u0100' ? 0.6 : 1), 0) * px, hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0;
  let moved = 0;
  for (const m of Object.values(MAPS)) for (const [bw, bh] of [[504, 304], [780, 324], [374, 732], [1050, 700]]) {
    const W = m.rows[0].length, H = m.rows.length, least = Math.min(bw / W, bh / H);
    for (const near of [1, 1.7, 2.89, 4.9]) {
      const s = least * near, px = Math.min(19, Math.max(12, Math.round(s * 3))), wide = (s * 30 > bw * 0.45 ? 10 : 30) * s + 48, { names } = layNames(m, s, width, { px, small: px - 0.5, taken: [] });
      const boxes = [...m.extracts.map(({ rect: [x, y, w, h] }) => [(x + w / 2) * s - 16, (y + h / 2) * s - 16, (x + w / 2) * s + 16, (y + h / 2) * s + 16]), ...names.filter((n) => n.of !== 'zone').map((n) => [n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2])];
      const mx = Math.max(0, W * s - bw), my = Math.max(0, H * s - bh), at = (right, top, ox, oy) => { const x = (right ? bw - wide : 0) - ox, y = (top ? 0 : bh - 30) - oy; return [x, y, x + wide, y + 30]; };
      let last = 0;
      // along the four edges and across, as one pushes it
      const path = [[0, 1], [1, 1], [1, 0], [0, 0], [1, 1]].flatMap((p, i, l) => (i ? Array.from({ length: 40 }, (_, k) => [l[i - 1][0] + (p[0] - l[i - 1][0]) * k / 40, l[i - 1][1] + (p[1] - l[i - 1][1]) * k / 40]) : []));
      for (const [u, v] of path) {
        const ox = mx ? -mx * u : (bw - W * s) / 2, oy = my ? -my * v : (bh - H * s) / 2, whole = near === 1, { corner, box } = scaleSpot({ ox, oy, whole }, bw, bh, wide, whole ? boxes.slice(0, m.extracts.length) : boxes, last);
        if (whole) { assert.ok(corner < 2); continue; }
        const under = (b) => boxes.some((q) => hit(b, q)), name = m.id + ' ' + bw + 'x' + bh + ' at ' + s.toFixed(1) + ' ' + [u, v];
        if ([[0, 0], [1, 0], [0, 1], [1, 1]].some(([r, t]) => !under(at(r, t, ox, oy)))) assert.ok(!under(box), name + ': the scale lies on an exit though a corner is free');
        if (corner !== last) { moved++; assert.ok(under(at(last & 1, last >> 1, ox, oy)), name + ': it moves though nothing is under it'); }
        last = corner;
      }
    }
  }
  assert.ok(moved > 10, 'the test must see it move: ' + moved);
});

test('出撃: on the large map the plate of a panel never stands on a red district that has no name of its own and is not the one it stands in: it would be taken for its name', () => {
  const width = (t, px) => [...t].reduce((n, c) => n + (c < '\u0100' ? 0.6 : 1), 0) * px;
  for (const m of Object.values(MAPS)) {
    const W = m.rows[0].length, H = m.rows.length, least = Math.min(304 / W, 304 / H), most = Math.max(12, least * 1.8);
    for (let i = 0; i <= 60; i++) {
      const s = least * (most / least) ** (i / 60), px = Math.min(19, Math.max(12, Math.round(s * 3))), { names } = layNames(m, s, width, { px, small: px - 0.5, taken: [] }), told = names.filter((n) => n.of === 'zone').map((n) => n.text);
      const within = (p, [x, y, w, h]) => p.x >= x && p.x < x + w && p.y >= y && p.y < y + h, panel = (n) => m.switches.find((p) => p.name === n.text);
      for (const n of names.filter((n) => n.of === 'panel')) for (const z of m.zones.filter((z) => z.tier === 3 && !told.includes(z.name) && !within(panel(n), z.rect))) {
        const [x, y, w, h] = z.rect.map((v) => v * s), over = Math.max(0, Math.min(n.x + n.w / 2, x + w) - Math.max(n.x - n.w / 2, x)) * Math.max(0, Math.min(n.y + n.h / 2, y + h) - Math.max(n.y - n.h / 2, y));
        assert.ok(over < n.w * n.h / 2, m.id + ' at ' + s.toFixed(2) + ': ' + n.text + ' on ' + z.name);
      }
    }
  }
});

test('出撃: on the large map no name lies on another, on a mark or on the scale at any size, and at the largest none is missing', () => {
  const width = (t, px) => [...t].reduce((n, c) => n + (c < '\u0100' ? 0.6 : 1), 0) * px, hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], round = (q, r) => [q.x - r, q.y - r, q.x + r, q.y + r];
  for (const m of CHARTS) {
    const W = m.rows[0].length, H = m.rows.length, least = Math.min(304 / W, 304 / H), most = Math.max(12, least * 1.8);          // the smallest phone … js/ui/mapview.js
    for (let i = 0; i <= 30; i++) {
      const s = least * (most / least) ** (i / 30), px = Math.min(19, Math.max(12, Math.round(s * 3))), taken = i < 6 ? [[0, H * s - 30, 90, H * s]] : [], L = layNames(m, s, width, { px, small: px - 0.5, taken }), at = m.id + ' at ' + s.toFixed(2);
      const boxes = L.names.map((n) => [n.text, [n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2]]), marks = [...L.exits.map((e) => round(e, L.r)), ...L.panels.map((q) => round(q, L.d)), ...taken];
      boxes.forEach(([t, b], k) => {
        assert.ok(b[0] >= 0 && b[1] >= 0 && b[2] <= W * s && b[3] <= H * s, at + ': ' + t + ' leaves the chart');
        for (const [u, c] of boxes.slice(k + 1)) assert.ok(!hit(b, c), at + ': ' + t + ' on ' + u);
        for (const c of marks) assert.ok(!hit(b, c), at + ': ' + t + ' on a mark');
      });
      assert.deepEqual(L.exits.map((e) => [e.n, e.kind]), m.extracts.map((e, k) => [k + 1, e.kind]), at + ': every exit has its mark');
      for (const e of L.exits) assert.ok(e.x >= L.r && e.y >= L.r && e.x <= W * s - L.r && e.y <= H * s - L.r, at + ': exit ' + e.n + ' is whole');
      if (i < 30) continue;
      const of = (k) => L.names.filter((n) => n.of === k).map((n) => n.text).sort();
      assert.deepEqual([of('exit'), of('panel'), of('zone')], [m.extracts, m.switches, m.zones].map((l) => l.map((q) => q.name).sort()), at);
      assert.ok(L.names.every((n) => n.of !== 'exit' || n.word), at + ': each exit with its kind');
      assert.deepEqual(L.names.filter((n) => n.of === 'panel').map((n) => m.extracts[n.n - 1].switchId).sort(), m.switches.map((q) => q.id).sort(), at + ': each panel with the exit it starts');
    }
  }
});

test('出撃: the large map tells of no box, no buried find and no way in: they are painted as the floor around them', () => {
  const was = globalThis.document, floors = '",.:_=+'.split('').map((c) => 'rgb(' + TILE_RGB[c].join() + ')');
  try {
    for (const m of CHARTS) {
      const cells = m.rows.map(() => []), g = { fillStyle: '', fillRect(x, y, w, h) { if (h === 8 && w >= 8) for (let i = x / 8; i < (x + w) / 8; i++) cells[y / 8][i] = this.fillStyle; } };
      globalThis.document = { createElement: () => ({ getContext: () => g }) };
      paintGround(m);
      let boxes = 0;
      m.rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (!'KWMFXSLBP'.includes(ch)) { assert.equal(cells[y][x], 'rgb(' + TILE_RGB[ch].join() + ')', m.id + ' ' + x + ',' + y); return; }
        boxes++;
        const near = [row[x + 1], row[x - 1], m.rows[y + 1]?.[x], m.rows[y - 1]?.[x]].filter((c) => c && '",.:_=+'.includes(c)).map((c) => 'rgb(' + TILE_RGB[c].join() + ')');
        assert.ok(floors.includes(cells[y][x]) && (!near.length || near.includes(cells[y][x])), m.id + ' ' + x + ',' + y + ' ' + ch);
      }));
      assert.ok(boxes > 20, m.id);
    }
  } finally { globalThis.document = was; }
});

test('音楽: three tunes for the hub, each recording with a volume and a join of its own', () => {
  assert.deepEqual(HUB_TUNES.map((id) => TUNES[id].name), ['十三番船の灯', '引き潮', '岬の灯']);
  // measured: with 0.56 and a join of 3.6 s 「岬の灯」 played 3.4 LU below the others and fell into a hole of 2.5 s at every join
  assert.ok(Math.abs(TUNES.capehorn.gain - 0.83) < 0.04, 'gain ' + TUNES.capehorn.gain);
  assert.ok(TUNES.capehorn.join >= 6, 'join ' + TUNES.capehorn.join);
});

test('出撃: 「よく出る品」 names goods that do lie there clearly more often than on the other maps', () => {
  const N = 60, share = {};                                // ten raids a map gave a ratio that was off by a tenth: now and then red by chance
  for (const id of Object.keys(MAPS)) {
    const by = {};
    let all = 0;
    for (let seed = 1; seed <= N; seed++) {
      const p = newProfile();
      p.level = 12; p.flags.map = id;
      for (const c of new Raid({ mapDef: id, inv: p.loadout, profile: p, seed }).containers) for (const e of c.grid.items) { const k = CAT_NAMES[def(e.it).cat]; all++; if (k) by[k] = (by[k] || 0) + 1; }
    }
    share[id] = (k) => (by[k] || 0) / all;
  }
  assert.deepEqual(Object.keys(AREA).sort(), Object.keys(MAPS).sort());
  for (const id in AREA) for (const word of AREA[id].loot.split('・')) {
    const cat = Object.values(CAT_NAMES).find((n) => n.split('・').includes(word)), rest = Object.keys(MAPS).filter((m) => m !== id);
    assert.ok(cat, word + ' is a kind of goods');
    const here = share[id](cat), there = rest.reduce((s, m) => s + share[m](cat), 0) / rest.length;
    assert.ok(here > 0.015 && here > there * 1.3, MAPS[id].name + ': ' + word + ' ' + (here * 100).toFixed(1) + '% here, ' + (there * 100).toFixed(1) + '% elsewhere');
  }
});

test('a phone gets no class for large windows, whichever way it is held', () => {
  // the box of a hub tab: the window without the tabs and the header, and the whole window (the result)
  for (const [w, h] of [[320, 568], [390, 844], [430, 932], [568, 320], [667, 375], [844, 390], [932, 430], [956, 440]]) {
    assert.deepEqual(roomOf(w, h), [], w + 'x' + h);
    assert.deepEqual(roomOf(w > h ? w - 76 : w, h - (w > h ? 44 : 110)), [], w + 'x' + h + ' beside the tabs');
  }
});
test('tablets and computers: upright, lying, wide', () => {
  for (const [w, h] of [[709, 1079], [713, 1026], [639, 1180], [819, 1093]]) assert.deepEqual(roomOf(w, h - 110), ['rm-up'], w + 'x' + h);
  for (const [w, h] of [[1133, 744], [1124, 781], [1138, 853]]) assert.deepEqual(roomOf(w - 92, h - 62), ['rm-lg'], w + 'x' + h);
  for (const [w, h] of [[1280, 720], [1366, 650], [1366, 600], [1371, 771], [1536, 760]]) assert.deepEqual(roomOf(w - 92, h - 62), ['rm-lg', 'rm-xl'], w + 'x' + h);
  for (const [w, h] of [[1600, 812], [2085, 806]]) assert.deepEqual(roomOf(w - 92, h - 62), ['rm-lg', 'rm-xl', 'rm-xx'], w + 'x' + h);
});
