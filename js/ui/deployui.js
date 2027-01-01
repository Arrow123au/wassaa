// 出撃 (hub): the map, the state of the body, the loadout, news from the traders and the way out into the fog.
import { openRelay, relayBanner } from './relayui.js';
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { Pad } from '../core/pad.js';
import { lay, onScreen } from '../core/scale.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { RAID } from '../config.js';
import { def, gearEffects, itemValue, itemWeight, magOf, wear } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { kitOnly } from '../game/pouch.js';
import { storyPerk } from '../game/campaign.js';
import { SLOTS, SLOT_NAMES, taskState, freeKitState, claimFreeKit, deployWarning, deployNotes, quickResupply, hotDemand, hotCat, stowLoot } from '../game/profile.js';
import { LOW, backTitle, bodyReport, clinicOffer, treat, insurable, insuranceCost, returnsReady, collectReturns } from '../game/care.js';
import { shopRound } from '../game/shop.js';
import { commsIntel } from '../game/intel.js';
import { inDex, setPerk } from '../game/dex.js';
import { skillOf, skillSet } from '../game/skills.js';
import { loadEffect } from '../raid/actor.js';
import { goalPlace } from '../data/tasks.js';
import { followed, openWork } from '../game/board.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { CALIBER_NAMES, CAT_NAMES } from '../data/items.js';
import { MAPS, mapById } from '../data/maps.js';
import { ATOLL, passage } from '../game/atoll.js';
import { PASS } from '../data/cat/atoll.js';
import { atollBrief, crossing, topRow } from './atollui.js';
import { diveBanner } from './diveui.js';
import { activeDive } from '../game/dive.js';
import { signalBanner } from './signals.js';
import { gradeBadge } from './itemfacts.js';
import { modalOpen, nm, nms, ph, tx } from './dialog.js';
import { signed } from './padglyph.js';
import { Keys } from '../core/keys.js';
import { svg, itemImg, miniGrid, setHTML, safe, isTouch, sheet, post } from './kitui.js';
import { kitSigns } from './wornui.js';
import { bodyFigure, partsOfReport } from './bodyview.js';
import { itemCard } from './itemui.js';
import { countText, goalWords } from './jobsui.js';
import { trustNews } from './shopui.js';
import { hours, woundText } from './careui.js';
import { exitsHTML, freeCorner, minimapURL, zonesHTML } from './mapui.js';
import { coopRow, holdCoop, inRoom, showCoop } from './coopui.js';
import { copyRow, showCopy, showPaste } from './copyui.js';
import { homeRow, showHome } from './homeui.js';
import { laidLine, openCharts, openSlips, slipPanel } from './slipui.js';

const SLOT_GHOST = { primary: 'ar_kestrel', secondary: 'pistol_hound', helmet: 'helm_combat', armor: 'vest_plate', rig: 'rig_chest', backpack: 'bp_day' };

function carriedGrids(lo) { return [lo.pockets, lo.pouch, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g].filter(Boolean); }

function reserveAmmo(lo, cal) {
  let n = 0;
  for (const it of allItems(carriedGrids(lo))) { const d = def(it); if (d.type === 'ammo' && d.caliber === cal) n += it.n || 1; }
  return n;
}

function loadoutTotals(lo) {
  let v = 0, w = 0;
  for (const k of SLOTS) if (lo[k]) { v += itemValue(lo[k]); w += itemWeight(lo[k]); }
  for (const g of [lo.pockets, lo.pouch]) if (g) for (const e of g.items) { v += itemValue(e.it); w += itemWeight(e.it); }
  return { v, w };
}

function slotRow(lo, k) {
  const it = lo[k], d = def(it), label = esc(SLOT_NAMES[k] || k);
  const [now, , max] = wear(it), worn = max && now / max < 0.5 ? ' <em class="lo-worn">傷み</em>' : '';
  let meta = '';
  if (d.type === 'weapon') {
    const ld = it.ld || { n: 0 };
    meta = '<span class="num">' + (ld.n || 0) + '/' + magOf(it) + '</span> · ' + esc(CALIBER_NAMES[d.caliber] || d.caliber || '') +
      ' 予備 <span class="num">' + fmt(reserveAmmo(lo, d.caliber)) + '</span>' + worn;
  } else if (d.type === 'armor' || d.type === 'helmet') {
    meta = 'クラス' + (d.tier || 1) + ' · 耐久 <span class="num">' + Math.ceil(now) + '/' + max + '</span>' + worn;
  } else if (it.g) {
    meta = '<span class="num">' + it.g.w + '×' + it.g.h + '</span> · ' + (it.g.items.length ? it.g.items.length + '点入り' : '空');
  }
  return '<div class="lo-row r' + (d.rarity || 1) + '"><div class="lo-ic">' + itemImg(d) + gradeBadge(it) + '</div>' +
    '<div class="lo-tx"><span class="lo-slot">' + label + '</span><span class="lo-name">' + nm(d.name) + '</span>' +
    (meta ? '<span class="lo-meta">' + meta + '</span>' : '') + '</div></div>';
}
/** The slots with nothing in them: one quiet row together. */
function emptyRow(lo) {
  const none = SLOTS.filter((k) => !lo[k]);
  if (!none.length) return '';
  return '<button type="button" class="lo-row is-empty" data-act="gostash"><span class="lo-gs">' + none.map((k) => '<span class="lo-ghost">' + (SLOT_GHOST[k] ? itemImg(def(SLOT_GHOST[k]), false, '', 40) : '') + '</span>').join('') + '</span>' +
    '<span class="lo-tx"><span class="lo-slot">空き</span><span class="lo-name">' + ph(none.map((k) => SLOT_NAMES[k] || k).join('・')) + '</span></span></button>';
}

// ------------------------------------------------------------------ the body: only when something is wrong with it
function bodyHTML(p) {
  const r = safe(() => bodyReport(p));
  if (!r || (r.worst === 'ok' && r.w >= LOW && r.e >= LOW)) return '';
  const o = safe(() => clinicOffer(p)), what = woundText(r), aid = storyPerk(p, 'aid');
  const bare = aid && (r.w < aid || r.e < aid || r.parts.some((q) => q.share < aid / 100));      // the first aid of the story has something to do
  const act = !o ? '' : p.credits >= o.cr ? '<button class="btn small" type="button" data-act="treat"><span>治す</span><span class="num">−' + fmt(o.cr) + '</span></button>'
    : o.free ? '<button class="btn small" type="button" data-act="treatfree">無料で治す</button>' : '';
  return '<section class="panel dp-body ' + r.worst + '" aria-label="体の状態"><button type="button" class="dp-fig" data-act="clinic" aria-label="ナギの診療所へ">' + bodyFigure(partsOfReport(r)) + '</button>' +
    '<div class="dp-body-tx"><p class="cl-w ' + r.worst + '"><b>' + (r.worst === 'ok' ? (r.w <= r.e ? '渇き' : '空腹') : r.label) + '</b><span class="num">HP ' + r.hp + '/' + r.max + '</span></p>' +
    '<p class="dp-body-s">' + (what ? ph(what) : '') + (what && r.minutes ? '。<wbr>' : '') + (r.minutes ? ph('休めば' + hours(r.minutes) + 'で治る') : '') + '</p>' +
    (bare ? '<p class="dp-body-s">' + ph('出撃の前に|ナギが' + aid / 10 + '割まで治す' + (r.parts.some((q) => q.frac) ? '。|骨折は残る' : '')) + '</p>' : '') +
    '<div class="dp-body-a">' + act + '<button class="btn small ghost" type="button" data-act="clinic">診療所</button></div></div></section>';
}

// ------------------------------------------------------------------ insurance: a switch with its price, from the second raid on
const insOdds = (p) => { const list = insurable(p); return Math.round(list.reduce((n, e) => n + e.chance, 0) / Math.max(1, list.length) * 100); };
function insHTML(p) {
  if (!p.stats.raids || p.flags.tutorial) return '';
  const cr = insuranceCost(p), on = !!p.flags.ins;
  if (!cr && !on) return '';
  const list = insurable(p);
  const poor = on && cr > p.credits;
  return '<button class="sv-sw dp-ins' + (on ? ' on' : '') + '" type="button" role="switch" aria-checked="' + on + '" data-act="ins"><span class="sw-tx"><b>保険 <span class="num">' + fmt(cr) + '</span><i>CR/回</i></b><small' + (poor ? ' class="bad"' : '') + '>' +
    ph(poor ? '払えないので|保険なしで出る' : !list.length ? '保険をかけられる|装備がない' : '倒れても装備が|戻る見込み ' + insOdds(p) + '%') + '</small></span><i class="sw" aria-hidden="true"></i></button>';
}

// ------------------------------------------------------------------ news from the traders: what came back, the rumour, what is wanted
function rumorNow(p) {
  const r = p.rumor, l = r && LOCK_BY_ID[r.lock], left = r ? r.until - shopRound(p) : 0;
  return l && left > 0 ? { d: def(r.id), l, left } : null;
}
const newsRow = (act, cls, pic, title, text, end = svg('chevron')) => '<button type="button" class="nw ' + cls + '" data-act="' + act + '"><span class="nw-ic">' + pic + '</span><span class="nw-tx"><b>' + title + '</b><small>' + text + '</small></span>' + end + '</button>';
/** Insured gear that has arrived stands above everything else: it waits to be taken. */
function backHTML(p) {
  const back = safe(() => returnsReady(p).items, []);
  return back.length ? '<section class="panel dp-news dp-back">' + newsRow('fetch', 'good', svg('shield'), ph(backTitle(back)), nms(back.slice(0, 2).map((it) => def(it).name)) + (back.length > 2 ? ph('|ほか' + (back.length - 2) + '点') : ''), '<span class="nw-go">受け取る</span>') + '</section>' : '';
}
/** 次の目標: the request he follows, and whether the place above is the right one for it. */
function nextHTML(p, map) {
  const t = p.stats.raids && safe(() => followed(p));
  if (!t) return '';
  const s = taskState(p, t.id), g = t.goal, n = g.n || 1, done = s.state === 'done', off = !done && g.map && g.map !== map.id;
  const place = done ? '' : goalPlace(g), sky = !done && !off && g.when && safe(() => commsIntel(p, map.id));
  const note = off ? '行き先がちがう' : sky ? (sky.weathers.some((w) => g.when.includes(w)) ? sky.confirmed ? '予報どおりなら進む' : '予報では、天気が合うかもしれない' : '今回の天気では進まない') : '';
  return '<section class="panel dp-news dp-next">' + newsRow('follow', done ? 'good' : '', svg(done ? 'check' : 'pin'), ph((done ? '報酬あり：' : '次の目標：') + '|' + t.name),
    (place ? ph(place) + '　' : '') + goalWords(g) + (!done && n > 1 ? '　<b class="num">' + countText(g, Math.min(n, s.progress || 0)) + '</b>' : '') + (note ? '<br>' + ph(note) : '')) + '</section>';
}

function newsHTML(p) {
  if (!p.stats.raids) return '';
  const back = safe(() => returnsReady(p), { items: [], waiting: 0 }), ru = safe(() => rumorNow(p));
  let h = '';
  if (back.waiting) h += newsRow('insure', '', svg('shield'), ph('保険の装備 ' + back.waiting + '点'), ph('見つかった。次の出撃のあとに届く'));
  if (ru) h += newsRow('rumor', 'r6', itemImg(ru.d, false, '', 44, !inDex(p, ru.d.id)), ph('噂：' + ru.d.name), ph(MAPS[ru.l.map].name + '・' + ru.l.zone + '、|鍵のかかった|' + ru.l.box + '。|あと' + ru.left + '回の出撃まで'));
  const hot = safe(() => hotDemand(p), []), cat = safe(() => hotCat(p));
  if (hot.length) h += newsRow('hot', '', svg('coin'), ph('いま高く売れる品'), (cat ? ph(CAT_NAMES[cat] + 'すべて') + '、' : '') + nms(hot.map((id) => def(id).name), '、'));
  return h && '<section class="panel dp-news"><header class="card-h"><h3>知らせ</h3></header>' + h + '</section>';
}

// 「はじめての出撃」 tips: offered during the first few raids; open by default only before the first raid.
// The player's own open/closed choice is remembered (localStorage, best effort).
const TIPS_KEY = 'fogline.dpTips';
const TIPS_RAIDS = 5;
let tipsPref = loadTipsPref();          // null = automatic
function loadTipsPref() { try { const v = localStorage.getItem(TIPS_KEY); return v === 'open' ? true : v === 'closed' ? false : null; } catch (e) { return null; } }
function saveTipsPref(open) { tipsPref = open; try { localStorage.setItem(TIPS_KEY, open ? 'open' : 'closed'); } catch (e) { /* storage blocked */ } }

const raidTime = (m) => (m && m.timeLimit) || RAID.timeLimit;   // a wide map gives more time

function tipsHTML(open, m) {
  const ctl = Pad.state.used || Keys.state.used ? ['{ls}で移動、{rs}で狙い、{do:fire}で射撃。', '{do:sprint}で走り、{do:sneak}で忍び足。'] : isTouch()
    ? ['標準では左スティックで移動、右を深く倒すと射撃。', '移動スティックを軽く倒すと忍び足。']
    : ['WASDで移動、クリックで射撃。', 'Shiftで走り、Cで忍び足。'];
  const tips = [
    ['見えるのは霧の手前だけ。', '視界の外の敵は、足音と銃声で探れ。'],
    ['脱出地点に7秒とどまれば帰還。', raidTime(m) / 60 + '分を過ぎると白潮が来る。'],
    ['初回は持ち込んだ装備を保護。', '次からは倒れるとセーフポーチの中身だけが残る。'],
    ctl,
  ];
  return '<details class="panel dp-tips"' + (open ? ' open' : '') + '>' +
    '<summary class="dp-tips-h" data-act="tips"><h3>はじめての出撃</h3><span class="tag red">新人向け</span>' +
    '<span class="dp-tips-tg"><span class="t-closed">コツを見る</span><span class="t-open">たたむ</span>' + svg('chevron') + '</span></summary><ol>' +
    tips.map(([a, b]) => '<li><span><b>' + signed(a, tx) + '</b><wbr>' + signed(b, tx) + '</span></li>').join('') + '</ol></details>';
}

// What sets the areas apart. danger: 1 to 4, a step for each map that is harder to get out of alive than the one before (measured in
// docs/SYSTEMS.md §14); loot: the kinds of goods that lie there clearly more often than elsewhere (tests/hub.test.mjs counts them).
export const AREA = {
  port: { danger: 1, word: 'ふつう', loot: '収集品・土産・日用品' },
  refinery: { danger: 2, word: '高い', loot: '産業部品・薬品・医療器材' },
  shipyard: { danger: 3, word: 'とても高い', loot: '宝飾・骨董・船具' },
  cape: { danger: 4, word: '極めて高い', loot: '電子部品・工具・事務用品' },
};
const WIDER = '<svg class="ic" viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4H20v5.5M9.5 20H4v-5.5M20 4l-6.6 6.6M4 20l6.6-6.6"/></svg>';
const danger = (id) => { const n = (AREA[id] || AREA.port).danger; return '<i class="dg d' + n + '" aria-hidden="true"><b></b><b></b><b></b><b></b></i>'; };

function mapCardHTML(p, m) {
  const ru = safe(() => rumorNow(p));
  const work = openWork(p), jobs = (id) => work.filter((t) => t.goal.map === id).length;
  const choices = Object.values(MAPS).map((dest) => {
    const locked = p.level < (dest.minLevel ?? 1), n = locked ? 0 : jobs(dest.id), rumor = !locked && ru && ru.l.map === dest.id;
    const selected = dest === m;
    // every map name starts with a two-character place name: narrow buttons break there and nowhere else, all of them alike
    return '<button type="button" class="dp-choice" data-act="map" data-map="' + esc(dest.id) +
      '" aria-pressed="' + selected + '"' + (locked ? ' disabled' : ' aria-label="' + esc(dest.name) + '、危険度' + (AREA[dest.id] || AREA.port).word + (n ? '、依頼' + n + '件' : '') + (rumor ? '、噂あり' : '') + '"') + '>' +
      '<span><span class="ph"><span class="pl">' + esc(dest.name.slice(0, 2)) + '</span>' + esc(dest.name.slice(2)) + '</span>' +
      '<small>' + (locked ? svg('lock') + 'Lv ' + dest.minLevel + '<span class="opt"> で解放</span>' : danger(dest.id) +
        (n ? '<span class="dp-mk">' + svg('tasks') + '<b class="num">' + n + '</b></span>' : '') + (rumor ? '<span class="dp-mk ru">' + svg('ear') + '</span>' : '')) + '</small></span></button>';
  }).join('');
  const tabs = '<div class="dp-choices" role="group" aria-label="マップ選択">' + choices + crossing(p, m) + '</div>' +
    (kitOnly(m.id) ? '<p class="dp-pouch">' + svg('shield') + '<span>' + tx(storyPerk(G.profile, 'keep') ? 'セーフポーチに入る戦利品は、2マスまでの1点だけ。ほかは脱出して持ち帰る' : 'セーフポーチは持ち込み専用。戦利品は脱出して持ち帰る') + '</span></p>' : '');
  if (m.id === ATOLL) return atollBrief(p, m, tabs, WIDER);
  const url = minimapURL(m);
  return '<section class="panel dp-map" aria-label="出撃先">' + tabs +
    '<div class="dp-map-body"><div class="dp-ex-wrap" role="group" aria-label="脱出地点"><div class="dp-sub" aria-hidden="true">脱出地点</div>' + exitsHTML(m) + '</div>' +
    '<div class="dp-look">' + (url ? '<button type="button" class="dp-mapimg" data-act="bigmap" aria-label="地図を広げる"><img src="' + url + '" alt="" draggable="false"><i class="dp-wider at-' + freeCorner(m) + '" aria-hidden="true">' + WIDER + '</i></button>' : '') +
    (() => {
      const ci = safe(() => commsIntel(p, m.id), null);
      const wText = ci ? ph(ci.forecast.replace(/か(?=.+の見込み$)|の(?=見込み$)/g, '$&|')) : '出るたびに変わる';
      const intel = ci && ci.commsLv >= 1 ? '<div><dt>通信室</dt><dd>' + ph('受信機は|' + ci.radioZone +
        (ci.commsLv >= 2 && ci.dropAt != null ? '、|物資箱は残り' + ci.dropLeftText + '頃' : '') +
        (ci.commsLv >= 3 && ci.chanceExtracts.length ? '、|' + ci.chanceExtracts.map((e) => e.name + (e.open ? 'は開放' : 'は閉鎖')).join('、|') : '')) + '</dd></div>' : '';
      return '<dl class="dp-facts"><div><dt>危険</dt><dd class="nb">' + danger(m.id) + AREA[m.id].word + '</dd></div><div><dt>よく出る品</dt><dd>' + ph(AREA[m.id].loot) + '</dd></div>' +
        '<div><dt>制限</dt><dd><b class="num">' + fmtTime(raidTime(m)) + '</b></dd></div><div><dt>天候</dt><dd>' + wText + '</dd></div>' + intel + topRow(m.id) + '</dl>';
    })() + '</div>' +
    '<div class="dp-zwrap" role="group" aria-label="区域と危険度"><div class="dp-sub" aria-hidden="true">区域と危険度</div>' + zonesHTML(m) + '</div></div>' +
    '</section>';
}

/**
 * 補充: the price while something is missing, a quiet 補充済み when nothing is. When neither the stash nor the credits can
 * help, the button stays tappable and the toast says why.
 */
function resupplyHTML(p) {
  const r = safe(() => quickResupply(p, true), null);
  if (!r) return '';
  const btn = (cls, attr, inner) => '<button class="btn small ' + cls + 'dp-resup" type="button" data-act="resupply"' + attr + '>' + inner + '</button>';
  if (!r.needed) return btn('ghost is-full ', ' disabled', svg('check') + '補充済み');
  if (!r.ok) return btn('ghost ', ' aria-disabled="true"', svg('warn') + '補充');
  return btn('', ' title="倉庫から優先して弾薬と医薬品を補充し、足りない分は購入する" aria-label="弾薬と医薬品を補充 ' + fmt(r.cost) + ' CR"',
    '<span>補充</span><span class="num">' + (r.cost > 0 ? '−' + fmt(r.cost) : '0 CR') + '</span>');
}

// ------------------------------------------------------------------ what is not in order: every point with the way to put it right
/** [label, act, data] for a line of deployWarning / deployNotes. */
function fixOf(p, note, kitSt, res) {
  if (note === NO_INS) return ['<span>かける <span class="num">' + fmt(insuranceCost(p)) + '</span>/回</span>', 'ins'];
  if (/武器を装備/.test(note)) return kitSt === 'ok' ? ['支給品を受け取る', 'freekit'] : kitSt === 'rich' ? ['銃を買う', 'shop', 'yoichi:weapon'] : ['倉庫で装備する', 'gostash'];
  if (/弾|医薬品|大出血/.test(note)) {
    if (res && res.needed && res.ok) return ['補充 ' + (res.cost > 0 ? '−' + fmt(res.cost) : '0 CR'), 'resupply'];
    return /弾/.test(note) ? ['弾を買う', 'shop', 'yoichi:ammo'] : ['薬を買う', 'shop', 'nagi:med'];
  }
  if (/骨折|重傷/.test(note)) return ['診療所へ', 'clinic'];
  if (/倉庫にある/.test(note)) return ['倉庫で装備する', 'gostash'];
  if (/喉|腹/.test(note)) return allItems([p.stash, ...carriedGrids(p.loadout)]).some((it) => def(it).type === 'food') ? ['倉庫で食べる', 'gostash'] : ['診療所へ', 'clinic'];
  if (/戦利品/.test(note)) return ['倉庫へ入れる', 'stow'];
  return null;
}
/** A note may break before what is missing. */
const noteLine = (n) => ph(n.replace(/の(?=(?:予備)?弾が)|を(?=止める|持|かけ)|と(?=バックパック)|が(?=倉庫)/g, '$&|'));
/** From the second raid on, until he has used the switch or closed the sheet that says it: the insurance stands with what is not in order. */
const NO_INS = '保険をかけていない';
const insNew = (p) => !!p.stats.raids && !p.flags.tutorial && !p.flags.ins && !p.flags.insTold && !!(p.loadout.primary || p.loadout.secondary) &&
  safe(() => { const cr = insuranceCost(p); return cr > 0 && cr <= p.credits; }, false);   // not to somebody without a gun or without the money
const noteList = (p, ins = insNew(p)) => {
  const w = safe(() => deployWarning(p), ''), notes = safe(() => deployNotes(p), []) || [];
  return (w ? [w] : []).concat(/弾薬/.test(w) ? notes.filter((n) => !/弾がない$/.test(n)) : notes, ins ? [NO_INS] : []);   // no round at all: not once more for each gun
};
function checkRows(p, tell) {
  const kitSt = safe(() => freeKitState(p)), res = safe(() => quickResupply(p, true));
  const groups = new Map();            // one 補充 pays for all it puts right: those lines share the button
  for (const n of noteList(p, tell && !p.flags.ins)) { const f = fixOf(p, n, kitSt, res), k = f ? f.join() : n; if (groups.has(k)) groups.get(k).lines.push(n); else groups.set(k, { f, lines: [n] }); }
  const rows = [...groups.values()].map(({ f, lines }) => '<li>' + svg('warn') + '<span>' + lines.map(noteLine).join('<br>') + (lines[0] === NO_INS ? '<small>' + ph('倒れても装備が|戻る見込み ' + insOdds(p) + '%') + '</small>' : '') + '</span>' + (f ? '<button class="btn small" type="button" data-act="' + f[1] + '" data-v="' + (f[2] || '') + '">' + f[0] + '</button>' : '') + '</li>');
  return rows.length ? '<ul class="dp-check">' + rows.join('') + '</ul>' : '<p class="dp-allset">' + svg('check') + '準備完了</p>';
}
function openCheck(ctx) {
  const tell = insNew(G.profile);
  const html = () => '<h3 class="dlg-title">出撃の前に</h3><div class="dp-check-b">' + checkRows(G.profile, tell) + '</div><div class="dlg-row"><button class="btn" type="button" data-close>閉じる</button></div>';
  sheet(html(), { cls: 'dp-sheet', label: '出撃の前に', click: (b, s) => {
    const stay = ['resupply', 'stow', 'freekit', 'ins'].includes(b.dataset.act);
    if (!stay) s.close();
    Deploy.click(b.dataset.act, b, ctx);
    if (!stay) return;
    const box = s.root.querySelector('.dp-check-b');
    if (box) { box.innerHTML = checkRows(G.profile, tell); post(box); s.root.focus({ preventScroll: true }); }
  } }).done.then(() => { if (tell) { G.profile.flags.insTold = true; App.save(); ctx.rerender(); } });
}

/** The box the map card scrolls in: a column of its own, or (upright) all of the pane. */
const column = (dp) => [dp.querySelector('.dp-right'), dp.querySelector('.dp-scroll')].find((b) => getComputedStyle(b).display !== 'contents');
/**
 * The picture is the only way to the large map. Where it would lie below the edge (phones lying down, the smallest upright ones) it stands, smaller, in the room that the
 * lines of the exits leave at their right end (.tuck): as large as fits there, never on a word, never smaller than a finger. On a phone lying down there is always room:
 * where the lines leave none, those that open by chance or cost something stand one below the other (.fold-c, .fold-p), or the whole list is slimmer (.slim). First in a
 * way that pushes no exit out of sight, and if there is none, in any: a list shows that it goes on, a picture out of sight shows nothing. It is decided by how the list
 * lies before anybody scrolls, so that nothing jumps under a finger.
 */
const SMALL = [...[100, 88, 75, 62, 52, 44].map((h) => [h, h * 4 / 3]), [44, 50]];      // height and width; the last one is a little narrower than a picture is
const FORMS = [[], ['fold-c'], ['fold-p'], ['fold-c', 'fold-p'], ['slim']], EVERY = ['fold-c', 'fold-p', 'slim'];
function tuck(dp) {
  const pic = dp.querySelector('.dp-mapimg'), list = dp.querySelector('.dp-ex'), box = column(dp), r = (e) => e.getBoundingClientRect();
  dp.classList.remove('tuck', ...EVERY);
  if (!pic || !pic.offsetParent || pic.closest('.at-brief')) return;
  const by = onScreen(box.scrollTop), end = r(box).bottom, body = r(list.closest('.dp-map-body')), cut = () => r(list).bottom + by > end + 1, whole = !cut();
  if (end - r(pic).top - by >= onScreen(44)) return;
  const place = () => {
    const words = [...list.querySelectorAll('dt, .ex-name, .ex-k')].flatMap((e) => [...e.getClientRects()]);
    const first = r(list).top, from = first - onScreen(4), to = Math.min(r(list).bottom, end - by - (cut() ? onScreen(10) : 0));      // from the gap below the map buttons on; the end of a list that goes on is soft
    for (const [small, wide] of SMALL) {
      const h = onScreen(small), left = body.right - onScreen(wide + (small > 44 ? 8 : 4)), free = (y) => words.every((q) => q.right <= left || q.bottom + 1 <= y || q.top - 1 >= y + h);
      let y = from, last;
      while (y + h <= to && !free(y)) y++;
      if (y + h > to) continue;
      for (last = y; last + 1 + h <= to && free(last + 1);) last++;
      if (y <= first) y = Math.min(first, last); else y += Math.min(last - y, 16) / 2;      // level with the first line; between two long lines in the middle
      pic.style.setProperty('--small', small + 'px'); pic.style.setProperty('--wide', wide + 'px'); pic.style.setProperty('--at', lay(y - body.top) + 'px');
      dp.classList.add('tuck');
      return true;
    }
    return false;
  };
  for (const any of whole ? [false, true] : [true]) for (const form of box.matches('.dp-right') ? FORMS : [[]]) {
    dp.classList.remove(...EVERY); dp.classList.add(...form);
    if ((any || !cut()) && place()) return;
  }
  dp.classList.remove(...EVERY);
}

/**
 * On the smallest phones the list of exits goes on below the edge of its column. It ends softly there (.cut), so that one sees that there is more; so does a line of
 * the facts or the districts that the edge cuts through. Where the exits just fit and of the facts that follow them not even the first line shows whole, a small arrow under
 * the column says so (.more); it is a button that scrolls on.
 */
let watch = [];
function softEnd(dp) {
  const all = (s) => [...(dp?.querySelectorAll(s) || [])], last = all('.dp-ex li').at(-1), facts = all('.dp-facts dt')[0], rest = all('.dp-facts > div > *, .dp-zones li');
  for (const w of watch) w.disconnect();
  watch = [];
  if (!last || typeof IntersectionObserver !== 'function' || typeof ResizeObserver !== 'function') return;
  const look = () => {
    const end = column(dp).getBoundingClientRect().bottom, on = (r) => r.top < end - 3 && r.bottom > end + 2;          // what shows is more than the air above the letters
    const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; };
    const cut = last.getBoundingClientRect().bottom > end + 1, more = !cut && facts.getBoundingClientRect().bottom > end + 1;
    dp.classList.toggle('more', more);
    dp.classList.toggle('cut', cut || (!more && rest.some((e) => lines(e).some(on))));
  };
  const lie = () => { tuck(dp); look(); };
  watch = [new ResizeObserver(lie), new IntersectionObserver(look, { threshold: [0, 0.25, 0.5, 0.75, 1] })];
  for (const s of ['.dp-right', '.dp-scroll']) watch[0].observe(dp.querySelector(s));             // before anybody sees it, and whenever the window changes; not the list, which `tuck` changes itself
  if (document.fonts?.status === 'loading') document.fonts.ready.then(() => { if (dp.isConnected) lie(); });      // a line wraps anew in the right letters
  for (const e of [last, ...rest]) watch[1].observe(e);                                            // while it scrolls
  // A longer forecast can wrap without resizing the column. Update the fade before paint, even when
  // the next intersection callback comes later. Only the column observer may move the map picture.
  const reflow = new ResizeObserver(look);
  for (const e of all('.dp-facts, .dp-zones')) reflow.observe(e);
  watch.push(reflow);
  // a finger that begins to swipe on the arrow moves the list as well
  let from = null;
  const down = dp.querySelector('.dp-down');
  down.onpointerdown = (e) => { from = e.pointerType === 'mouse' ? null : { y: e.clientY, box: column(dp), top: column(dp).scrollTop }; };
  down.onpointermove = (e) => { if (from) from.box.scrollTop = from.top + lay(from.y - e.clientY); };
  down.onpointerup = down.onpointercancel = () => { from = null; };
}

/**
 * The large map (bigmap.js), loaded when it is asked for. It takes + and −, and the arrow keys while there is something to move, before the ring does: padnav.js, which
 * listens from the start of the game on, leaves alone what somebody has used already.
 */
let chart = null;
if (typeof window !== 'undefined') window.addEventListener('keydown', (e) => { if (chart?.key(e)) e.preventDefault(); }, true);
function openMap(m) {
  App.sfx('ui_click');
  import('./bigmap.js').then(({ openChart }) => {
    if (deploying || modalOpen() || !document.querySelector('#scr-hub .dp-mapimg')?.offsetParent) return;      // he has gone on while it was loading
    const c = chart = openChart(m);
    c.done.then(() => {
      if (chart === c) chart = null;
      // the pane behind it has been drawn anew when the window was turned: the picture it came from is another one now
      if (document.activeElement === document.body) document.querySelector('#scr-hub .dp-mapimg')?.focus({ preventScroll: true });
    });
  }).catch((e) => { console.error('[deploy] map', e); App.toast('地図を開けなかった', 'warn'); });
}

let deploying = false, focusTop = false;

export const Deploy = {
  open(o) { focusTop = !!(o?.dive || o?.relay); },
  render(el) {
    const p = G.profile;
    if (!p) return;
    const lo = p.loadout;
    const warn = safe(() => deployWarning(p), '') || '';
    const kitSt = safe(() => freeKitState(p), 'armed');
    const kit = kitSt === 'ok';
    const notes = noteList(p).slice(kit && warn ? 1 : 0);      // the box of the 支給品 already says it
    const tot = loadoutTotals(lo);
    const map = mapById(p.flags.map, p.level);
    const raids = (p.stats && p.stats.raids) || 0, locked = map.id === ATOLL && !passage(p);
    const tips = map.id !== ATOLL && raids < TIPS_RAIDS ? tipsHTML(tipsPref ?? raids === 0, map) : '';
    const file = activeDive(p), banner = diveBanner(p, map);
    const card = mapCardHTML(p, map), hurt = bodyHTML(p), radio = raids ? signalBanner(p, map) : '';
    // a newcomer sees his gear, the map and the tips; the radio, the traders' news and the insurance come with the first raids
    const { soft, hard } = loadEffect(0, setPerk(p, 'carry') + (gearEffects(lo).carry || 0) + skillOf(p, 'carry', 'carry'), skillSet(p).carry);   // what he can carry with ease, and at all
    const home = homeRow(p, deploying), coop = home || coopRow(p, deploying);
    const html = '<div class="dp' + (coop && ' crew') + '">' +
      '<div class="dp-scroll scroll" data-sk="dp">' +
        '<div class="dp-left scroll" data-sk="dp-l">' +
          (home ? '' : copyRow(p)) + backHTML(p) + hurt + relayBanner(p, map) + (file ? banner : '') + (hurt ? '' : radio) +
          '<section class="panel dp-lo"><header class="card-h"><h3><span class="opt">持ち込む</span>装備</h3><div class="dp-lo-acts">' + resupplyHTML(p) +
            '<button class="btn small ghost dp-edit" type="button" data-act="gostash" aria-label="装備を変更"><span><span class="opt">装備を</span>変更</span>' + svg('chevron') + '</button></div></header>' +
          '<div class="lo-list">' + SLOTS.filter((k) => lo[k]).map((k) => slotRow(lo, k)).join('') + emptyRow(lo) + '</div>' + insHTML(p) +
          '<div class="lo-grids"><div class="lo-g"><span class="lo-slot">ポケット</span>' + miniGrid(lo.pockets) + '</div>' +
          '<div class="lo-g"><span class="lo-slot">セーフポーチ<em>' + ph(!kitOnly(map.id) ? '倒れても残る' : storyPerk(p, 'keep') ? '拾った品は|1点だけ' : '持ち込み専用') + '</em></span>' + miniGrid(lo.pouch, 'pouch') + '</div></div>' + kitSigns(lo, (d) => itemImg(d, false, '', 34)) +
          '<footer class="lo-sum"><span>持ち込み総額 <b class="num">' + fmt(tot.v) + '</b> CR</span><span class="' + (tot.w > hard ? 'over' : tot.w > soft ? 'much' : '') + '">重量 <b class="num">' + tot.w.toFixed(1) + '</b> kg' +
            (tot.w > hard ? '・走れない' : tot.w > soft ? '・足が重い' : '') + '</span></footer>' +
          '</section>' + slipPanel(p, map, inRoom()) + (hurt ? radio : '') + (file ? '' : banner) + '</div>' +
        '<div class="dp-right scroll" data-sk="dp-r">' + (raids === 0 && p.level === 1 ? tips + card : card + nextHTML(p, map) + newsHTML(p) + tips) + '</div>' +
        '<div class="dp-side scroll" data-sk="dp-s"></div>' +
      '</div>' +
      '<button type="button" class="dp-down" data-act="down" aria-label="続きを見る"></button>' + coop +
      '<div class="dp-cta">' +
        (kit ? '<div class="dp-kit">' + svg('box') + '<div class="dp-kit-tx"><b>' + ph('支給品を|受け取れる') + '</b><span>' + ph('拳銃・9mm弾・包帯。') + '<wbr><span class="opt">' + ph('武器がなく、銃と弾を買えないときだけ。') + '</span></span></div>' +
          '<button class="btn" type="button" data-act="freekit">受け取る</button></div>'
          : kitSt === 'cooldown' ? '<div class="dp-kit off">' + svg('box') + '<div class="dp-kit-tx"><b>' + ph('支給品は|受け取り済み') + '</b>' + ph('次の出撃のあと、また受け取れる。') + '</div></div>' : '') +
        '<div class="dp-go-row">' + (notes.length ? '<button type="button" class="dp-state warn' + (warn && !kit ? '' : ' soft') + '" data-act="check">' + svg('warn') + '<span>' + noteLine(notes[0]) + '</span>' +
            (notes.length > 1 ? '<span class="dp-more">ほか' + (notes.length - 1) + '件</span>' : '') + '<span class="dp-see">整える' + svg('chevron') + '</span></button>'
            : kit && warn ? '' : '<div class="dp-state ok">' + (locked ? svg('lock') + ph('渡航には鍵が必要') : svg('check') + ph('準備完了')) + '</div>') +
        '<button class="btn primary dp-go' + (locked ? ' sealed' : '') + '" type="button" data-act="deploy"' + (deploying ? ' disabled' : '') +
          (locked ? ' aria-label="遠凪環礁のカードキーの入手方法"' : '') + '><span class="dp-go-jp">' + (locked ? '鍵の入手先' : '出撃する') +
          (map.id !== ATOLL && kitOnly(map.id) && !storyPerk(p, 'keep') ? '<span class="dp-go-pouch">ポーチは持込専用</span>' : '') +
          laidLine(p, map, inRoom()) +
          '</span><span class="dp-dest"><span class="dp-map-name">' + esc(map.name) + '</span><small>' + esc(safe(() => commsIntel(p, map.id).forecast, '')) + '</small></span>' + svg('chevron') + '</button></div>' +
      '</div>' +
    '</div>';
    setHTML(el, html);
    this.room(el);
    softEnd(el.querySelector('.dp'));
    // The entry for an active file or a parcel stands above the kit. Don't leave it offscreen at the old scroll position.
    if (focusTop) {
      focusTop = false;
      for (const box of el.querySelectorAll('.dp-scroll, .dp-left, .dp-right')) box.scrollTop = 0;
    }
  },
  /** Where there is room (room.js), what is not needed to go stands in a column of its own: the radio, the news and the tips. */
  room(el) {
    const dp = el.querySelector('.dp'), main = dp && el.closest('.hub-main');
    if (!main || !(main.classList.contains('rm-xl') || main.classList.contains('rm-up'))) return;
    dp.classList.add('apart');
    dp.querySelector('.dp-side').append(...[...dp.querySelectorAll('.dp-left > *, .dp-right > *')].filter((e) => !e.matches('.dp-lo, .dp-map, .dp-back, .dp-body')));
  },
  click(act, btn, ctx, e) {
    if (act === 'relay') { if (!deploying) openRelay(ctx); return; }
    const p = G.profile;
    if (act === 'gostash') { ctx.goTab('stash'); return; }
    if (act === 'check') { App.sfx('ui_click'); openCheck(ctx); return; }
    if (act === 'coop') { if (deploying) return; App.sfx('ui_click'); showCoop(); return; }        // the raid that is about to begin would begin under the sheet
    if (act === 'copy' || act === 'paste') { if (deploying) return; App.sfx('ui_click'); (act === 'copy' ? showCopy : showPaste)().then(() => { if (G.screen === 'hub') ctx.rerender(); }); return; }
    if (act === 'home') { if (deploying) return; App.sfx('ui_click'); showHome().then((no) => { if (no) ctx.rerender(); }); return; }
    if (act === 'down') { const box = column(btn.closest('.dp')); box.scrollBy({ top: box.clientHeight * 0.8, behavior: 'smooth' }); return; }
    if (act === 'bigmap') { if (!deploying) openMap(mapById(p.flags.map, p.level)); return; }
    if (act === 'slips' || act === 'charts') { if (deploying) return; App.sfx('ui_click'); const m = mapById(p.flags.map, p.level); if (act === 'slips') openSlips(ctx, m, inRoom()); else openCharts(m, inRoom()); return; }
    if (act === 'clinic') { ctx.goTab('trade', { trader: 'nagi', view: 'service' }); return; }
    if (act === 'insure') { ctx.goTab('trade', { trader: 'minato', view: 'service' }); return; }
    if (act === 'follow') { const t = followed(p); ctx.goTab('tasks', { task: t?.id }); return; }
    if (act === 'hot') { ctx.goTab('trade', { mode: 'sell' }); return; }
    if (act === 'shop') { const [trader, kind] = btn.dataset.v.split(':'); ctx.goTab('trade', { trader, view: 'goods', kind }); return; }
    if (act === 'atollitem') { App.sfx('ui_click'); itemCard(btn.dataset.id, ctx); return; }
    if (act === 'rumor') { if (p.rumor) { App.sfx('ui_click'); itemCard(p.rumor.id, ctx); } return; }
    if (act === 'treat' || act === 'treatfree' || act === 'fetch' || act === 'stow') {
      const r = safe(() => (act === 'treat' ? treat(p) : act === 'treatfree' ? treat(p, true) : act === 'fetch' ? collectReturns(p) : stowLoot(p)), { ok: false, msg: '' });
      if (r.ok) { act === 'treat' ? App.sfx('heal', { kind: 'kit' }) : act === 'treatfree' ? App.sfx('heal', { kind: 'bandage' }) : App.sfx('pickup', { kind: 'cloth' }); App.save(); } else App.sfx('ui_error');
      if (r.msg) App.toast(r.msg, r.ok && !r.left ? 'good' : 'warn');
      if (r.trust) trustNews('nagi', r.trust);
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'ins') {
      p.flags.ins = !p.flags.ins; p.flags.insTold = true;
      App.sfx('ui_click'); App.save(); ctx.rerender();
      App.toast(p.flags.ins ? '出撃のたびに保険をかける' : '保険をやめた', 'info');
      return;
    }
    if (act === 'dives') { ctx.goTab('records', { view: 'dive', file: activeDive(p)?.id, area: p.flags.map }); return; }
    if (act === 'journal') { ctx.goTab('records', { view: 'logs' }); return; }
    if (act === 'track' && !deploying) {
      p.flags.trackSignal = !p.flags.trackSignal;
      App.sfx(p.flags.trackSignal ? 'signal' : 'ui_click');
      App.save();
      ctx.rerender();
      App.toast(p.flags.trackSignal ? '出撃時に受信機を案内。地図でも切り替え可能' : activeDive(p)?.map === p.flags.map ? '出撃時に調査箱を案内' : '出撃時に脱出地点を案内', 'info');
      return;
    }
    if (act === 'resupply') {
      const r = safe(() => quickResupply(p, false), { ok: false, msg: '' });
      if (r.ok) { r.cost > 0 ? App.sfx('ui_buy') : App.sfx('pickup', { kind: 'ammo' }); App.save(); App.toast(r.msg, 'good'); }
      else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'map') {
      const id = btn.dataset.map;
      if (deploying || id === p.flags.map || mapById(id, p.level).id !== id) return;
      p.flags.map = id;
      App.sfx('ui_click');
      App.save();
      ctx.rerender();
      return;
    }
    if (act === 'tips') {
      const d = btn.closest('details');
      if (!d) return;
      if (e) e.preventDefault();          // toggle here so the choice can be remembered
      d.open = !d.open;
      saveTipsPref(d.open);
      App.sfx('ui_click');
      return;
    }
    if (act === 'freekit') {
      const r = safe(() => claimFreeKit(p), { ok: false, msg: '' });
      if (r.ok) { App.sfx('ui_buy'); App.save(); App.toast(r.msg, 'good'); } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'deploy') {
      if (deploying) return;
      App.sfx('ui_click');
      if (p.flags.map === ATOLL && !passage(p)) { itemCard(PASS, ctx); return; }
      // He is out of the room when his raid has begun, and not before: he may still think better of it
      if (inRoom()) App.confirm('部屋を出て、一人で出撃しますか？', '出撃する', 'やめる', true).then((yes) => { if (yes) setOut(); }); else setOut();
    }
  },
};
function setOut() {
  if (deploying) return;
  deploying = true;
  const hold = (yes) => { holdCoop(yes); for (const b of document.querySelectorAll('.dp-go, .dp-coop:not(.early)')) b.disabled = yes; };   // the pane may have been redrawn meanwhile
  hold(true);
  Promise.resolve().then(() => App.startRaid()).catch(() => false).then((ok) => { deploying = false; if (ok) holdCoop(false, true); else hold(false); });
}
