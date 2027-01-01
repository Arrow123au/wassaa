// 取引 (hub). Two halves: 買う – six traders, each with his goods, swaps and a service of his own (careui.js) – and 売る –
// one list of what lies in the stash, every piece at the price of whoever pays most for it.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def, goodsOf, issuedName } from '../game/itemutil.js';
import { buy, buyerOf, handoverWarning, hasIssued, hotCat, hotDemand, hotLeft, isHotItem, ownedItems, packedLoot, sell, sellEach, sellPrice, shopOffers, stowLoot } from '../game/profile.js';
import { hasMarked, isMarked } from '../game/dex.js';
import { barter, barterOf, nextTrust, trustLevel } from '../game/shop.js';
import { reserveForUpgrades } from '../game/hideout.js';
import { BROKER, TRADERS, TRADER_IDS, TRUST } from '../data/traders.js';
import { BARTER } from '../data/barter.js';
import { CAT_NAMES, RARITY_NAMES, TYPE_NAMES } from '../data/items.js';
import { PART_SLOTS, WCLASS } from '../data/gunsys.js';
import { factLine, gradeBadge, THROW_NAMES } from './itemfacts.js';
import { strength } from './invlist.js';
import { fitNames, gunsOf, itemCard, wantsOf, wantTags } from './itemui.js';
import { SERVICES, careOpen, resetCare, serviceClick, serviceHTML, serviceMark } from './careui.js';
import { itemSoundOf } from '../core/samples.js';
import { ph, tx } from './dialog.js';
import { foldHTML, hintHTML, hintRead, itemImg, itemName, longList, memo, pick, reveal, safe, setHTML, svg, toggleFold } from './kitui.js';
import { marketOffer } from '../game/coastshop.js';
import { coastHTML, resetCoast } from './coastui.js';
import { face } from './faceui.js';

const HOT_BONUS = '+' + Math.round(((BROKER.hotMul || 1.35) - 1) * 100) + '%';
const ABOUT = { minato: '港の仲介人。何でも買い取り、倒れたときの保険も引き受ける。' };   // the others: TRADERS[id].about
const AGAIN = 300;      // ms after a sale or a swap in which a tap on the same place is the second half of a double tap
const DEAR = 15000;     // CR from which 買う opens the card first
let doneAt = -1e9;

/** Chips over a list: [key, label, item types]. Only the kinds that are there show up. */
const KINDS = [['weapon', '武器', ['weapon']], ['ammo', '弾薬', ['ammo']], ['part', '部品', ['part']], ['armor', '装備', ['armor', 'helmet', 'aux', 'rig', 'backpack']],
  ['med', '医薬品', ['med']], ['food', '食料', ['food']], ['throw', '投げ物', ['throw']], ['tool', '整備用品', ['tool']], ['key', '鍵', ['key']], ['charm', 'お守り', ['charm']], ['slip', '札と地図', ['slip']], ['goods', '品物', ['valuable', 'junk']]];
const kindOf = Object.fromEntries(KINDS.flatMap(([k, , types]) => types.map((t) => [t, k])));
const SELL_CATS = [['all', 'すべて'], ['valuable', '貴重品'], ['junk', 'ガラクタ'], ['gear', '装備'], ['supply', '消耗品']];
const SELL_CAT = { valuable: 'valuable', key: 'valuable', charm: 'valuable', slip: 'valuable', junk: 'junk', ammo: 'supply', med: 'supply', food: 'supply', throw: 'supply', tool: 'supply' };   // the rest: gear
const sellCat = (d) => SELL_CAT[d.type] || 'gear';
const TYPE_KEYS = Object.keys(TYPE_NAMES);
const isJunk = (d) => d.type === 'junk' && (d.rarity || 1) <= 1;

const trade = { mode: 'buy', who: TRADERS[memo.get('trader')] ? memo.get('trader') : 'minato', view: 'goods', kind: 'all', strong: false, scat: 'all', lines: Object.create(null), open: Object.create(null), picked: null, found: null };
const lastOf = {};      // what the windowed list shows, for the taps on it

function say(id, kind) {
  const T = TRADERS[id], s = pick(T.lines[kind]);
  if (s) trade.lines[id] = { text: s, sour: kind === 'poor' || kind === 'locked' };
}
/** The line in his bubble: who he is when they meet for the first time, a greeting afterwards. */
function lineOf(id) {
  if (!trade.lines[id]) {
    const met = memo.get('met.' + id);
    trade.lines[id] = { text: met ? pick(TRADERS[id].greeting) : TRADERS[id].about || ABOUT[id], sour: false };
    if (!met) memo.set('met.' + id, '1');
  }
  return trade.lines[id];
}

// ------------------------------------------------------------------ the trader himself
const pips = (lv) => '<span class="tr-pips" role="img" aria-label="信頼 ' + lv + '">' + TRUST.map((t, i) => '<i' + (i < lv ? ' class="on"' : '') + '></i>').join('') + '</span>';
function nextHTML(p, id) {
  const n = nextTrust(p, id);
  if (!n) return '<p class="tr-next">これ以上ない信頼。棚の奥まで見せてくれる</p>';
  const need = [n.cr ? 'あと <b class="num">' + fmt(n.cr) + '</b> CR の取引' : '', n.lv ? '<b class="num">Lv ' + n.lv + '</b>' : ''].filter(Boolean).join('、');
  return '<div class="tr-next"><span class="nb">信頼 ' + n.level + ' まで</span> <span class="nb">' + need + '</span><span class="bar" data-p="' + (1 - n.cr / Math.max(1, n.of)).toFixed(3) + '"><i></i></span></div>';
}
function whoHTML(p, id, young, hint) {
  const T = TRADERS[id], line = lineOf(id);
  return '<header class="tr-who' + (line.sour ? ' sour' : '') + (hint ? ' told' : '') + '" data-v="' + trade.view + '" data-tint="' + T.color + '"><span class="tr-emb">' + face(id) + '</span><div class="tr-id"><h3 class="tr-name">' + esc(T.name) + '</h3><span class="tr-role">' + esc(T.title) + '</span>' +
    (young ? '' : '<span class="tr-trust">信頼 ' + pips(trustLevel(p, id)) + '</span>') + '</div><p class="tr-line' + (line.sour ? ' sour' : '') + '">' + tx(line.text) + '</p>' + (hint || (young || trade.view !== 'goods' ? '' : nextHTML(p, id))) + '</header>';
}
const chipRow = (list, on, act) => '<div class="tr-cats" role="group" aria-label="分類">' + list.map(([k, l]) => '<button class="chip-btn' + (on === k ? ' on' : '') + '" type="button" data-act="' + act + '" data-v="' + k + '" aria-pressed="' + (on === k) + '">' + l + '</button>').join('') + '</div>';
/** Chips for the kinds in a list of definitions: '' when there is little to sort out. */
function kindChips(defs) {
  const there = KINDS.filter(([k]) => defs.some((d) => kindOf[d.type] === k));
  const use = there.length > 1 && defs.length > 12;
  if (!use || !there.some(([k]) => k === trade.kind)) trade.kind = 'all';
  const rank = use && defs.some((d) => d.type === 'weapon' || d.type === 'armor' || d.type === 'helmet' || d.type === 'ammo');
  if (!rank) trade.strong = false;
  return use ? chipRow([['all', 'すべて'], ...there], trade.kind, 'kind').replace(/<\/div>$/, rank ? '<button class="chip-btn tr-rank' + (trade.strong ? ' on' : '') + '" type="button" data-act="rank" aria-pressed="' + trade.strong + '">強い順</button></div>' : '</div>') : '';
}
/** Offers as they stand on the shelf, or the strongest first, kind by kind. */
const ranked = (l) => (trade.strong ? l.map((o) => [TYPE_KEYS.indexOf(o.def.type) * 1e4 - strength({ id: o.def.id }, o.def), o]).sort((a, b) => a[0] - b[0]).map((e) => e[1]) : l);
const inKind = (d) => trade.kind === 'all' || kindOf[d.type] === trade.kind;

// ------------------------------------------------------------------ 品物
const lockWord = (o) => (o.trader === 'minato' && o.minLevel ? 'Lv ' + o.minLevel : '信頼 ' + o.lv);
function offerRow(o, p, W, guns) {
  const d = o.def, gone = !o.left, poor = !o.locked && !gone && o.price > p.credits, k = esc(o.key);
  const right = o.locked ? '<span class="of-lock">' + svg('lock') + lockWord(o) + '</span>' : gone ? '<span class="of-lock">売り切れ</span>'
    : '<button class="btn of-buy" type="button" data-act="buy" data-k="' + k + '"' + (poor ? ' aria-disabled="true"' : '') + ' aria-label="' + esc(d.name) + 'を ' + fmt(o.price) + ' CR で買う"><small>買う</small><b class="num">' + fmt(o.price) + '</b></button>';
  return '<div class="of r' + d.rarity + (o.locked || gone ? ' locked' : '') + (poor ? ' poor' : '') + (o.find ? ' find' : '') + '" data-item="' + esc(d.id) + '">' +
    '<button class="of-open" type="button" data-act="offer" data-k="' + k + '"><span class="of-ic">' + itemImg(d) + gradeBadge(d) + '</span><span class="of-tx"><span class="of-name">' + itemName(d) + (o.n > 1 ? ' <span class="of-n num">×' + o.n + '</span>' : '') + '</span>' +
    '<span class="of-meta">' + ph(factLine(d)) + (o.left !== Infinity && !gone && o.max > 1 ? '<span class="of-left">残り' + o.left + '</span>' : '') + (fitNames(d, guns).length ? '<span class="tag good">手持ちの銃用</span>' : '') + wantTags(W, d.id) + '</span></span></button>' + right + '</div>';
}
const secHTML = (title, note, rows) => (rows.length ? '<h4 class="tr-sec">' + title + (note ? '<small>' + note + '</small>' : '') + '</h4>' + rows.join('') : '');

const tagName = (tag) => { const [a, b] = tag.slice(1).split(':'); return a === 'part' ? PART_SLOTS[b].name : a === 'throw' && b ? THROW_NAMES[b] : WCLASS[a] ? WCLASS[a].name : a === 'kit' ? TYPE_NAMES.tool : TYPE_NAMES[a] || CAT_NAMES[a] || ''; };
/** What each further step of trust opens at this trader: [level, text] */
function trustGains(p, id) {
  const T = TRADERS[id], out = [];
  for (let lv = trustLevel(p, id) + 1; lv <= TRUST.length; lv++) {
    const l = [], now = TRUST[lv - 1], was = TRUST[lv - 2];
    if (now.rar[1] > was.rar[1]) l.push(RARITY_NAMES[now.rar[1]] + 'の品まで');
    const kinds = T.rota.filter((r) => r[2] === lv && !T.rota.some((o) => o[0] === r[0] && o[2] < lv)).map((r) => tagName(r[0]));
    if (kinds.length) l.push([...new Set(kinds)].join('・'));
    const rounds = T.base.filter((o) => o.lv === lv).length, swaps = BARTER.filter((b) => b.by === id && b.lv === lv).length;
    if (rounds) l.push('弾 ' + rounds + '種');
    if (swaps) l.push('交換 ' + swaps + '件');
    if (id !== 'minato' && now.mul < was.mul) l.push('値引き ' + Math.round((1 - now.mul / TRUST[0].mul) * 100) + '%');
    out.push([lv, l]);
  }
  return out;
}
function goodsHTML(p, id, young) {
  const all = shopOffers(p, id), W = safe(() => wantsOf(p)) || { task: new Map(), set: new Map(), up: new Map() };
  if (young) trade.kind = 'all';
  const chips = young ? '' : kindChips(all.map((o) => o.def)), on = ranked(all.filter((o) => inKind(o.def))), guns = gunsOf(p), row = (o) => offerRow(o, p, W, guns);
  const always = on.filter((o) => o.left === Infinity && !o.locked).map(row), find = on.filter((o) => o.find).map(row);
  const now = on.filter((o) => !o.find && o.left !== Infinity && !o.locked).sort((a, b) => !a.left - !b.left).map(row), shut = on.filter((o) => o.locked).map(row);
  const base = secHTML('いつもの品', '', always), rota = secHTML('今回の入荷', '2分以上の出撃のあとに入れ替わる', now), gains = young ? [] : trustGains(p, id);
  return chips + (young ? '' : secHTML('掘り出し物', '一点かぎり', find)) + (id === 'minato' ? base + rota : rota + base) +
    (shut.length ? foldHTML(trade.open, 'shut', '<b>' + (id === 'minato' ? 'レベルが上がると買える品' : '信頼が上がると買える品') + '</b><span class="fold-n num">' + shut.length + '</span>', '', '<div class="fold-b">' + shut.join('') + '</div>') : '') +
    (gains.length && trade.kind === 'all' ? '<section class="tr-gain"><h4>信頼が上がると</h4>' + gains.map(([lv, l]) => '<p><b>' + lv + '</b><span>' + l.map((t) => ph(t)).join('、<wbr>') + '</span></p>').join('') + '</section>' : '');
}

// ------------------------------------------------------------------ 交換
/** Rows in the order they matter: what can be swapped now, then what lacks least, what is done for this round, what needs more trust. */
function barterRows(p, id) {
  const rows = safe(() => barterOf(p, id), []) || [];
  for (const o of rows) {
    let all = 0, miss = 0;
    for (const g of o.give) { const v = (def(g.id).value || 1) * g.n; all += v; miss += v * Math.max(0, 1 - g.have / g.n); }
    o.lack = miss / Math.max(1, all);
    o.at = o.locked ? 3 + o.row.lv : o.left <= 0 ? 2 : o.ok ? 0 : 1;
  }
  return rows.sort((a, b) => a.at - b.at || a.lack - b.lack || a.def.rarity - b.def.rarity);
}
function barterRow(o) {
  const d = o.def, id = esc(o.row.id), miss = o.give.filter((g) => g.have < g.n).length;
  const state = o.locked ? '<span class="of-lock">' + svg('lock') + '信頼 ' + o.row.lv + '</span>' : o.left <= 0 ? '<span class="of-lock">また今度</span>'
    : o.ok ? '<button class="btn bt-go" type="button" data-act="swap" data-id="' + id + '">交換する</button>' : '<span class="bt-miss">あと' + miss + '品</span>';
  return '<div class="bt r' + d.rarity + (o.ok ? ' ok' : '') + (o.locked || o.left <= 0 ? ' locked' : '') + '" data-row="' + id + '">' +
    '<button class="of-open" type="button" data-act="deal" data-id="' + id + '"><span class="of-ic">' + itemImg(d) + gradeBadge(d) + '</span><span class="of-tx"><span class="of-name">' + itemName(d) + (o.n > 1 ? ' <span class="of-n num">×' + o.n + '</span>' : '') + '</span><span class="of-meta">' + ph(factLine(d).split(' · ').slice(0, 2).join(' · ')) + '</span></span></button>' +
    '<span class="bt-give">' + o.give.map((g) => '<span class="bt-p' + (g.have >= g.n ? ' has' : '') + '" title="' + esc(def(g.id).name) + '">' + itemImg(def(g.id), false, '', 34) + '<b class="num">' + Math.min(g.have, 99) + '/' + g.n + '</b></span>').join('') + '</span>' +
    '<span class="bt-do">' + state + '</span></div>';
}
const give = (o) => o.give.map((g) => '<li class="' + (g.have >= g.n ? 'has' : '') + '">' + esc(def(g.id).name) + ' <b class="num">' + Math.min(g.have, 999) + '/' + g.n + '</b></li>').join('');

// ------------------------------------------------------------------ 売る
/** Where a hot item is: 'stash' = on the 売る list, 'packed' = inside a bag or carried, '' = not owned. */
function hotPlace(p, id) {
  if (p.stash.items.some((e) => e.it.id === id && !e.it.issued)) return 'stash';
  return ownedItems(p).some((it) => it.id === id && !it.issued) ? 'packed' : '';
}
/** 今回の特需: three items and a kind of goods with the raised price. An owned item is a button that leads to it. */
function hotHTML(p) {
  const ids = safe(() => hotDemand(p), []) || [], cat = safe(() => hotCat(p), '');
  if (!ids.length) return '';
  return '<section class="tr-hot" aria-label="今回の特需"><h3 class="tr-hot-h">' + svg('flare') + '<span><span class="opt">今回の</span>特需</span><span class="tr-hot-left" title="2分以上の出撃のたびに1つ減り、0で入れ替わる">あと' + hotLeft(p) + '回</span><b class="num">' + HOT_BONUS + '</b></h3><div class="tr-hot-list">' +
    ids.map((id) => {
      const d = def(id), inner = '<span class="tr-hot-n">' + itemName(d) + '</span><span class="tr-hot-p"><b class="num">' + fmt(sellPrice({ id }, p)) + '</b><span class="opt"> CR</span></span>';
      return hotPlace(p, id) ? '<button type="button" class="tr-hot-it have" data-act="hot" data-id="' + esc(id) + '" aria-label="' + esc(d.name) + '、所持。売る画面で見る">' + inner + '<i>所持</i></button>'
        : '<div class="tr-hot-it">' + inner + '</div>';
    }).join('') + '</div>' + (cat ? '<p class="tr-hot-cat ph"><span class="nb">ほかに<b>' + esc(CAT_NAMES[cat]) + '</b>も</span><wbr>高く売れる</p>' : '') + '</section>';
}

function junkEntries(p) { return p.stash.items.filter((e) => isJunk(def(e.it))); }
/**
 * What one tap on ガラクタ一括売却 sells: the common junk minus what the next 隠れ家 module levels need (keep, from
 * reserveForUpgrades) and minus what a job or a collection asks for. When only that reserve is left, the tap offers it and asks
 * first (ask).
 * @returns {{ list: object[], keep: object[], kept: [string, number][], ask: boolean }}
 */
function junkPlan(p, W) {
  const junk = junkEntries(p).filter((e) => !isMarked(p, e.it.id) && !W.task.has(e.it.id) && !W.set.has(e.it.id));
  const r = safe(() => reserveForUpgrades(p, junk), null) || { sell: junk, keep: [], kept: [] };
  const ask = !r.sell.length && r.keep.length > 0;
  return { list: ask ? r.keep : r.sell, keep: r.keep, kept: r.kept, ask };
}
const keptText = (kept) => kept.map(([id, n]) => def(id).name + ' ×' + n).join('・');

/** The rows of 売る: the wanted goods first, then by price. Everything a row shows is worked out once. */
function sellRows(p, W, keep) {
  const wanted = new Set(hotDemand(p)), cat = hotCat(p), kept = new Set(keep);
  return p.stash.items.map((e) => { const it = e.it, d = def(it); return { e, it, d, price: sellPrice(it, p), hot: !it.issued && (wanted.has(d.id) || goodsOf(d) === cat), kept: kept.has(e) }; })
    .filter((r) => trade.scat === 'all' || sellCat(r.d) === trade.scat).sort((a, b) => b.hot - a.hot || b.price - a.price);
}
/** slim: hardly 130 px beside the picture and the price: two marks, and the face alone says who pays. */
function sellRow(r, p, W, slim) {
  const { it, d } = r, n = d.stack ? it.n || 1 : 1, on = trade.picked && trade.picked.has(it.u), u = esc(it.u), who = it.issued ? '' : buyerOf(it, p), tags = [];
  if (hasMarked(p, it)) tags.push('<span class="tag good">' + (isMarked(p, d.id) ? '印' : '印あり') + '</span>');
  if (r.hot) tags.push('<span class="tag red">特需</span>');
  if (W.task.has(d.id)) tags.push('<span class="tag good">依頼の品</span>');
  if (W.set.has(d.id)) tags.push('<span class="tag set">収集</span>');
  if (it.issued) tags.push('<span class="tag">' + issuedName(it) + '</span>'); else if (hasIssued(it)) tags.push('<span class="tag">支給品入り</span>');
  if (it.g && it.g.items.length) tags.push('<span class="tag">中身あり</span>');
  if (r.kept) tags.push('<span class="tag">隠れ家用</span>');
  const open = '<span class="of-ic">' + itemImg(d) + gradeBadge(it) + '</span><span class="of-tx"><span class="of-name">' + itemName(d) + (n > 1 ? ' <span class="of-n num">×' + n + '</span>' : '') + '</span><span class="of-meta">' +
    (who ? '<span class="of-who">' + face(who) + (tags.length < (slim ? 2 : 3) ? esc(TRADERS[who].name) : '') + '</span>' : '') + tags.slice(0, slim ? 2 : 3).join('') + '</span></span>';
  return '<div class="of sell r' + d.rarity + (r.hot ? ' is-hot' : '') + (on ? ' on' : '') + (trade.found === d.id ? ' found' : '') + '" data-item="' + esc(d.id) + '">' + (trade.picked
    ? '<button class="of-open" type="button" role="checkbox" aria-checked="' + !!on + '" data-act="mark" data-u="' + u + '">' + open + '<span class="of-pr"><b class="num">' + fmt(r.price) + '</b></span><span class="of-ck">' + (on ? svg('check') : '') + '</span></button>'
    : '<button class="of-open" type="button" data-act="look" data-u="' + u + '">' + open + '</button><button class="btn of-sell" type="button" data-act="sell" data-u="' + u + '" aria-label="' + esc(d.name) + 'を ' + fmt(r.price) + ' CR で' + (it.issued ? '手放す' : '売る') + '"><small>' + (it.issued ? '手放す' : '売る') + '</small><b class="num">' + fmt(r.price) + '</b></button>') + '</div>';
}
function pickBar(p) {
  let v = 0, n = 0;
  for (const e of p.stash.items) if (trade.picked.has(e.it.u)) { v += sellPrice(e.it, p); n++; }
  return '<span>' + n + '点 <b class="num">' + fmt(v) + '</b> CR</span><button class="btn small" type="button" data-act="pickoff">やめる</button><button class="btn small primary" type="button" data-act="sellpick"' + (n ? '' : ' disabled') + '>まとめて売る</button>';
}

// ------------------------------------------------------------------ the tab
export const Trade = {
  /** Come here from another screen: { trader, view, item | row } or { mode: 'sell' }. */
  open(o) {
    trade.mode = o.mode === 'coast' ? 'coast' : o.mode === 'sell' ? 'sell' : 'buy';
    if (trade.mode === 'coast') resetCoast(o.item);
    trade.picked = null; trade.kind = o.kind || 'all'; trade.scat = 'all';
    if (TRADERS[o.trader]) trade.who = o.trader;
    trade.view = o.view || 'goods';
    trade.found = o.item || o.row || null;
  },
  render(el) {
    const p = G.profile;
    if (!p) return;
    const young = !p.stats.raids, buying = trade.mode === 'buy', id = trade.who, T = TRADERS[id];
    if (young) trade.view = 'goods';
    const seg = '<div class="seg tr-mode" role="tablist" aria-label="取引">' + [['buy', '買う'], ['sell', '売る'], ['coast', '沿岸市']].map(([k, l]) => '<button class="seg-b' + (trade.mode === k ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (trade.mode === k) + '" data-act="mode" data-v="' + k + '">' + l + '</button>').join('') + '</div>';
    let side, main, mount = null;
    if (trade.mode === 'coast') {
      ({ main, side, mount } = coastHTML(p, gunsOf(p)));
    } else if (buying) {
      side = '<div class="tr-faces" role="group" aria-label="商人">' + TRADER_IDS.map((t) => {
        const mark = young ? '' : safe(() => serviceMark(p, t), '');
        return '<button class="tr-f' + (t === id ? ' on' : '') + '" type="button" data-act="who" data-id="' + t + '" aria-pressed="' + (t === id) + '"><span class="tr-fp">' + face(t) + (mark ? '<i class="tr-dot ' + mark + '"></i>' : '') + '</span><span class="tr-fn">' + esc(TRADERS[t].name) + '</span></button>';
      }).join('') + '</div>';
      let body = '', swaps = [], can = 0;
      if (!young) { swaps = barterRows(p, id); can = swaps.filter((o) => o.ok).length; }
      const views = young ? [] : [['goods', '品物'], ...(swaps.length ? [['barter', '交換']] : []), ['service', SERVICES[id]]];
      if (!views.some(([k]) => k === trade.view)) trade.view = 'goods';
      const mark = young ? '' : safe(() => serviceMark(p, id), '');
      const sub = views.length ? '<div class="sub" role="tablist" aria-label="' + esc(T.name) + '">' + views.map(([k, l]) => '<button type="button" role="tab" aria-selected="' + (trade.view === k) + '" data-act="view" data-v="' + k + '">' + l + (k === 'barter' && can ? '<span class="n">' + can + '</span>' : k === 'service' && mark ? '<i class="tr-dot ' + mark + '"></i>' : '') + '</button>').join('') + '</div>' : '';
      const hint = young ? hintHTML('goods', ph('品を選ぶと説明が開く。|弾は銃と同じ口径を選ぶ')) : trade.view === 'barter' ? hintHTML('barter', ph('倉庫にある品と引き換える。|売るより得な組み合わせが多い')) : trade.view === 'goods' ? hintHTML('trust', ph('買っても売っても交換しても|信頼が上がり、|良い品が並ぶ')) : '';
      // on a low screen the hint stands in for the way to the next step of trust: the first good stays in sight
      const low = hint && !young && matchMedia('(max-height: 440px), (max-width: 400px) and (max-height: 700px)').matches;
      if (trade.view === 'goods') body = goodsHTML(p, id, young);
      else if (trade.view === 'service') body = safe(() => serviceHTML(p, id), '') || '';
      else {
        const chips = kindChips(swaps.map((o) => o.def)), rows = ranked(swaps.filter((o) => inKind(o.def)));
        body = chips + '<div class="tr-win"></div>';
        lastOf.swaps = rows;
        mount = (pane) => {
          const box = pane.querySelector('.tr-win'), two = box.clientWidth >= 860, wide = !two && box.clientWidth >= 680;
          box.classList.toggle('wide', wide);
          const l = longList(pane, box, pane.querySelector('.tr-list'), { n: rows.length, h: wide ? 66 : 118, min: two ? 380 : 0, gap: 6, html: (i) => barterRow(rows[i]) });
          const at = rows.findIndex((o) => o.row.id === trade.found);
          if (at >= 0) { l.show(at)?.firstChild.classList.add('found'); trade.found = null; }
        };
      }
      main = sub + '<div class="tr-list scroll" data-sk="tr-' + [id, trade.view, trade.kind, +trade.strong].join('-') + '">' + whoHTML(p, id, young, low && hint) + (low ? '' : hint) + body + '</div>';
    } else {
      const W = safe(() => wantsOf(p)) || { task: new Map(), set: new Map(), up: new Map() }, { list: junk, keep } = junkPlan(p, W), rows = sellRows(p, W, keep);
      let jv = 0;
      for (const e of junk) jv += sellPrice(e.it, p);
      const packed = safe(() => packedLoot(p), []) || [], any = p.stash.items.length;
      side = hotHTML(p);
      main = '<div class="tr-top">' + chipRow(SELL_CATS, trade.scat, 'scat') + '</div>' +
        '<div class="tr-list scroll" data-sk="tr-sell-' + trade.scat + '">' + (packed.length ? '<div class="tr-packed"><span>' + ph('手持ちに戦利品 ' + packed.length + '点。|売るには倉庫へ移す') + '</span><button class="btn small" type="button" data-act="stow">倉庫へ移す</button></div>' : '') +
          (any && !packed.length ? hintHTML('sell', ph('いちばん高く払う人が|自動で選ばれる。|売った分だけ、その人の信頼も上がる')) : '') +
          (any > 1 || junk.length ? '<div class="tr-tools"><button class="btn small tr-junk" type="button" data-act="selljunk"' + (junk.length ? '' : ' disabled') + '><span>ガラクタ一括売却</span>' + (junk.length ? '<span class="num">+' + fmt(jv) + ' CR</span>' : '<small>対象なし</small>') + '</button>' +
            (trade.picked ? '' : '<button class="btn small" type="button" data-act="pickon">選んで売る</button>') + '</div>' : '') +
          (rows.length ? '<div class="tr-win"></div>' : packed.length && !any ? '' : '<p class="empty">' + (any ? 'この分類の品は倉庫にない。' : '倉庫は空だ。霧の中で何か拾ってこい。') + '</p>') + '</div>' + (trade.picked ? '<div class="tr-pick">' + pickBar(p) + '</div>' : '');
      lastOf.sell = rows;
      if (rows.length) mount = (pane) => {
        const box = pane.querySelector('.tr-win'), w = box.clientWidth, min = w >= 640 ? 316 : 380, cols = Math.max(1, Math.floor((w + 6) / (min + 6)));
        const row = (w - 6 * (cols - 1)) / cols, slim = row < 342;   // a name of two lines and the marks below it need the higher row there, and the smallest phone has the marks on two lines as well
        const l = longList(pane, box, pane.querySelector('.tr-list'), { n: rows.length, h: row < 300 ? 87 : slim ? 72 : 64, min, gap: 6, html: (i) => sellRow(rows[i], p, W, slim) });
        const at = trade.found ? rows.findIndex((r) => r.d.id === trade.found) : -1;
        if (at >= 0) l.show(at);
      };
    }
    setHTML(el, '<div class="tr ' + trade.mode + '"><aside class="tr-broker panel">' + seg + side + '</aside><div class="tr-main">' + main + '</div></div>', mount);
    if (buying && trade.view === 'goods' && trade.found) {
      const row = el.querySelector('.tr-list .of[data-item="' + CSS.escape(trade.found) + '"]');
      trade.found = null;
      if (row) { const f = row.closest('details'); if (f) f.open = trade.open.shut = true; row.classList.add('found'); reveal(row, 'center'); }
    }
  },
  click(act, btn, ctx, e) {
    const p = G.profile;
    if (!p) return;
    const D = btn.dataset, again = (sound = 'ui.tab') => { App.sfx(sound); ctx.rerender(); };
    switch (act) {
      case 'mode': if (trade.mode !== D.v) { trade.mode = D.v === 'coast' ? 'coast' : D.v === 'sell' ? 'sell' : 'buy'; trade.picked = null; trade.found = null; again(); } return;
      case 'who': if (trade.who !== D.id) { trade.who = D.id; trade.found = null; memo.set('trader', D.id); trade.kind = 'all'; if (trade.view === 'service') trade.view = 'goods'; const pane = btn.closest('.hub-pane'); again(); pane.querySelector('.tr-list').scrollTop = 0; } return;
      case 'view': if (trade.view !== D.v) { trade.view = D.v; trade.kind = 'all'; again(); } return;
      case 'kind': trade.kind = D.v; again(); return;
      case 'rank': trade.strong = !trade.strong; again(); return;
      case 'scat': trade.scat = D.v; again(); return;
      case 'fold': App.sfx('ui_click'); toggleFold(trade.view === 'service' && trade.mode === 'buy' ? careOpen : trade.open, btn, e, '.of'); return;
      case 'hint': { const said = btn.closest('.tr-who'); App.sfx('ui_click'); hintRead(btn); if (said) ctx.rerender(); return; }
      case 'coastoffer': {
        const o = trade.mode === 'coast' && marketOffer(p, D.k);
        if (o) offerCard(p, o, ctx);
        return;
      }
      case 'buy': case 'offer': {
        const o = safe(() => shopOffers(p, trade.who), []).find((x) => x.key === D.k);
        if (!o) return;
        if (act === 'buy' && (o.price > p.credits || o.price < DEAR)) buyNow(p, o, 1, ctx); else offerCard(p, o, ctx);
        return;
      }
      case 'swap': case 'deal': {
        const o = (lastOf.swaps || []).find((x) => x.row.id === D.id);
        if (!o || performance.now() - doneAt < AGAIN) return;
        if (act === 'swap') swapNow(p, o, ctx); else dealCard(p, o, ctx);
        return;
      }
      case 'hot': showHot(p, D.id, ctx); return;
      case 'look': { const x = p.stash.items.find((q) => q.it.u === D.u); if (x) lookAt(p, x.it, ctx); return; }
      case 'sell': if (performance.now() - doneAt > AGAIN) sellOne(p, D.u, ctx); return;   // the next row has just moved up under the finger
      case 'mark': {
        if (trade.picked.has(D.u)) trade.picked.delete(D.u); else trade.picked.add(D.u);
        App.sfx('ui_click');
        const on = trade.picked.has(D.u);
        btn.setAttribute('aria-checked', String(on));
        btn.querySelector('.of-ck').innerHTML = on ? svg('check') : '';
        btn.closest('.of').classList.toggle('on', on);
        btn.closest('.tr').querySelector('.tr-pick').innerHTML = pickBar(p);
        return;
      }
      case 'pickon': trade.picked = new Set(); again('ui_click'); return;
      case 'pickoff': trade.picked = null; again('ui_click'); return;
      case 'sellpick': sellPicked(p, ctx); return;
      case 'stow': {
        const r = safe(() => stowLoot(p), { ok: false, msg: '' });
        App.sfx(r.ok ? 'pickup' : 'ui_error', { kind: 'cloth' });
        App.save();
        if (r.msg) App.toast(r.msg, r.ok && !r.left ? 'good' : 'warn');
        ctx.header(); ctx.rerender();
        return;
      }
      case 'selljunk': sellJunk(p, ctx); return;
      default: serviceClick(act, btn, ctx, p, trustNews).catch((e) => console.error('[trade]', e));
    }
  },
};

let rung = -1e9;
/** The sound of a level, his own or that of the trust: two at once (a sale to two traders, a request) are heard as one. */
export function ringLevel(wait) {
  const now = performance.now();
  if (now - rung < 1000) return;
  rung = now;
  setTimeout(() => App.sfx('levelup'), wait);
}
/** More trust: he says so, and the shelf changes. */
export function trustNews(id, lv) {
  if (!lv) return;
  ringLevel(260);
  say(id, 'levelup');
  App.toast(TRADERS[id].name + 'の信頼が ' + lv + ' に上がった。次の入荷から良い品が並ぶ', 'good');
}

// ------------------------------------------------------------------ buying and swapping
function buyNow(p, o, packs, ctx) {
  const before = p.credits, r = safe(() => buy(p, o, packs), { ok: false, msg: '' });
  if (r.ok) {
    App.sfx('ui_buy');
    App.sfx('pickup', { kind: itemSoundOf(o.def), delay: 0.16, vol: 0.7 });
    App.save();
    App.toast((r.msg || '購入した') + '（' + (packs > 1 ? '×' + packs + '・' : '') + '−' + fmt(before - p.credits) + ' CR）', 'good');
    say(o.trader, 'buy');
    trustNews(o.trader, r.trust);
  } else {
    App.sfx('ui_error');
    if (r.msg) App.toast(r.msg, 'warn');
    say(o.trader, o.locked ? 'locked' : p.credits < o.price * packs ? 'poor' : '');
  }
  ctx.header(); ctx.rerender();
}
async function offerCard(p, o, ctx) {
  App.sfx('ui_click');
  const max = o.locked || !o.left ? 1 : Math.max(1, Math.min(20, o.left, Math.floor(p.credits / Math.max(1, o.price))));
  const T = TRADERS[o.trader], poor = o.price > p.credits, off = o.locked || !o.left || poor;
  const note = o.locked ? (o.minLevel ? 'Lv ' + o.minLevel + ' になると買える' : T.name + 'の信頼 ' + o.lv + ' で買える') : !o.left ? '売り切れ。2分以上の出撃のあとに|品ぞろえが替わる' : poor ? 'あと ' + fmt(o.price - p.credits) + ' CR 足りない' : '';
  const r = await itemCard(o.def, ctx, {
    max, note: note ? '<p class="warn">' + ph(note) + '</p>' : '', acts: [{ act: 'buy', label: '買う', primary: true, off }],
    total: (n) => '<b class="num">' + fmt(o.price * n) + '</b> CR' + (o.n > 1 ? '<br>' + o.n * n + (o.def.type === 'ammo' ? '発' : '点') : ''),
  });
  if (r && r.act === 'buy' && G.profile === p) buyNow(p, o, r.n, ctx);
}
const pieceNote = (o) => '<div class="bt-need"><span>' + (o.locked ? '信頼 ' + o.row.lv + ' で交換できる' : o.left <= 0 ? '2分以上の出撃のあとにまた頼める' : '渡す品') + '</span><ul>' + give(o) + '</ul></div>';
async function dealCard(p, o, ctx) {
  App.sfx('ui_click');
  const r = await itemCard(o.def, ctx, { note: pieceNote(o), acts: [{ act: 'swap', label: '交換する', primary: true, off: !o.ok }], total: () => (o.n > 1 ? '<b class="num">×' + o.n + '</b>' : '') });
  if (r && r.act === 'swap' && G.profile === p) swapNow(p, o, ctx);
}
async function swapNow(p, o, ctx) {
  // pieces that somebody else is waiting for do not go without a question
  const W = wantsOf(p), dear = o.give.filter((g) => W.task.has(g.id) || W.set.has(g.id));
  if (dear.length) {
    App.sfx('ui_click');
    const why = dear.map((g) => def(g.id).name + 'は' + (W.task.has(g.id) ? '依頼「' + W.task.get(g.id) : '収集「' + W.set.get(g.id)) + '」の品です。').join('\n');
    if (!await App.confirm(o.def.name + ' と交換しますか？\n' + why, '交換する', 'やめる') || G.profile !== p) return;
  }
  const r = safe(() => barter(p, o.row.id), { ok: false, msg: '' });
  if (r.ok) { doneAt = performance.now(); App.sfx('ui_buy'); App.sfx('pickup', { kind: itemSoundOf(o.def), delay: 0.16, vol: 0.7 }); App.save(); App.toast(r.msg, 'good'); say(o.row.by, 'buy'); trustNews(o.row.by, r.trust); } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
  ctx.header(); ctx.rerender();
}

// ------------------------------------------------------------------ selling
/** A tap on an owned hot item: its row on the 売る list, or the stash screen (which sells packed items) when it has none. */
function showHot(p, id, ctx) {
  if (hotPlace(p, id) !== 'stash') {
    ctx.goTab('stash');
    App.toast(def(id).name + 'はバッグか装備の中。倉庫の画面から売れる', 'info');
    return;
  }
  Object.assign(trade, { mode: 'sell', scat: 'all', picked: null, found: id });
  App.sfx('ui_click');
  ctx.rerender();
  document.querySelector('.tr-list .of.found .of-sell')?.focus({ preventScroll: true });
}
async function lookAt(p, it, ctx) {
  App.sfx('ui_click');
  const price = sellPrice(it, p), who = buyerOf(it, p);
  const r = await itemCard(it, ctx, { note: it.issued ? '<p>' + ph(issuedName(it) + 'には値がつかない') + '</p>' : '<p>' + ph(TRADERS[who].name + 'がいちばん高く買う' + (isHotItem(p, it.id) ? '（特需 ' + HOT_BONUS + '）' : '')) + '</p>', acts: [{ act: 'sell', label: it.issued ? '手放す' : '売る' }], total: () => '<b class="num">' + fmt(price) + '</b> CR' });
  if (r && r.act === 'sell' && G.profile === p) sellOne(p, it.u, ctx);
}

/**
 * ガラクタ一括売却: sells the common junk in one tap but keeps what the next 隠れ家 module levels need (the toast
 * says what stayed). Only when nothing but that reserve is left does a tap offer it, and then it asks first.
 */
async function sellJunk(p, ctx) {
  const W = wantsOf(p);
  let plan = junkPlan(p, W);
  if (!plan.list.length) return;
  if (plan.ask) {
    let v = 0;
    for (const e of plan.list) v += sellPrice(e.it, p);
    App.sfx('ui_click');
    const ok = await App.confirm('ガラクタ ' + plan.list.length + '点を ' + fmt(v) + ' CR で売りますか？\n' + keptText(plan.kept) + ' は隠れ家の強化に必要です。', '売る', 'やめる');
    if (!ok || G.profile !== p) return;
    plan = { list: junkPlan(p, wantsOf(p)).keep, kept: [], ask: true };   // the stash may have changed while the dialog was open
  }
  const { count, total, trust } = sellAll(p, plan.list);
  if (count) App.toast('ガラクタ ' + count + '点を ' + fmt(total) + ' CR で売却' + (plan.kept.length ? '。' + keptText(plan.kept) + ' は隠れ家用に残した' : ''), 'good');
  for (const [id, lv] of trust) trustNews(id, lv);
  ctx.header(); ctx.rerender();
}
/** Sell entries of the stash without further questions: { count, total, trust: Map(trader → new level) } */
function sellAll(p, list) {
  const res = safe(() => sellEach(p, list.map((e) => e.it), p.stash), []), count = res.length, total = res.reduce((n, r) => n + r.price, 0);
  const trust = new Map(res.filter((r) => r.trust).map((r) => [r.trader, r.trust]));
  if (count) { doneAt = performance.now(); App.sfx('ui_sell'); App.save(); }
  return { count, total, trust };
}
async function sellPicked(p, ctx) {
  const list = p.stash.items.filter((e) => trade.picked.has(e.it.u)), W = wantsOf(p);
  if (!list.length) return;
  let v = 0;
  for (const e of list) v += sellPrice(e.it, p);
  const marked = list.some((e) => hasMarked(p, e.it));
  const dear = list.filter((e) => W.task.has(e.it.id) || W.set.has(e.it.id)), full = list.some((e) => e.it.g && e.it.g.items.length);
  App.sfx('ui_click');
  const ok = await App.confirm(list.length + '点を ' + fmt(v) + ' CR で売りますか？' + (full ? '\n中に入っている物もまとめて売却されます。' : '') + (marked ? '\n印を付けた品があります。' : '') + (dear.length ? '\n依頼や収集で求められている品が' + dear.length + '点あります。' : ''), '売る', 'やめる');
  if (!ok || G.profile !== p) return;
  const r = sellAll(p, list.filter((e) => p.stash.items.includes(e)));
  trade.picked = null;
  if (r.count) App.toast(r.count + '点を ' + fmt(r.total) + ' CR で売却', 'good');
  for (const [id, lv] of r.trust) trustNews(id, lv);
  ctx.header(); ctx.rerender();
}
async function sellOne(p, u, ctx) {
  const e = p.stash.items.find((x) => x.it.u === u);
  if (!e) return;
  const it = e.it, d = def(it), price = sellPrice(it, p), n = d.stack ? it.n || 1 : 1;
  const set = p.stash.items.filter((x) => x.it.id === d.id).length < 2 ? wantsOf(p).set.get(d.id) : '';
  const task = handoverWarning(p, it) || (wantsOf(p).task.has(d.id) ? '依頼「' + wantsOf(p).task.get(d.id) + '」に必要な品です。' : ''), full = it.g && it.g.items.length > 0;
  const marked = hasMarked(p, it);
  if (marked || price >= 5000 || (d.rarity || 1) >= 4 || full || task || set || hasIssued(it)) {
    App.sfx('ui_click');
    let msg = it.issued ? 'ミナトは' + issuedName(it) + 'を買い取りません。\n' + d.name + ' を ' + fmt(price) + ' CR で手放しますか？'
      : d.name + (n > 1 ? ' ×' + n : '') + ' を ' + fmt(price) + ' CR で売りますか？';
    if (!it.issued && hasIssued(it)) msg += '\n中の支給品は買い取られません。';
    if (full) msg += '\n中に入っている物もまとめて売却されます。';
    if (marked) msg += isMarked(p, d.id) ? '\n印を付けた品です。' : '\n印を付けた品も含まれます。';
    if (task) msg += '\n' + task;
    if (set) msg += '\n収集「' + set + '」にまだ必要な品です。';
    const ok = await App.confirm(msg, it.issued ? '手放す' : '売る', 'やめる');
    if (!ok) return;
  }
  if (G.profile !== p || !p.stash.items.includes(e)) return; // the save changed while the dialog was open
  const r = safe(() => sell(p, it, p.stash), { ok: false });
  trade.found = null;
  if (r.ok) { doneAt = performance.now(); App.sfx('ui_sell'); App.save(); App.toast(r.msg, 'good'); if (r.trader) { say(r.trader, 'sell'); trustNews(r.trader, r.trust); } } else App.sfx('ui_error');
  ctx.header(); ctx.rerender();
}

/** Forget what the tab remembers for this session only (new profile). */
export function resetTrade() { resetCare(); resetCoast(); Object.assign(trade, { mode: 'buy', view: 'goods', kind: 'all', scat: 'all', picked: null, found: null, lines: Object.create(null), open: Object.create(null) }); }
