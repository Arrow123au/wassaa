// 取引 (hub): buying, selling, and what is wanted now.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def } from '../game/itemutil.js';
import { offersFor, buy, sell, sellPrice, packedLoot, stowLoot, handoverWarning, hasIssued, hotDemand, hotLeft, isHotItem, ownedItems } from '../game/profile.js';
import { reserveForUpgrades } from '../game/hideout.js';
import { BROKER } from '../data/traders.js';
import { TYPE_NAMES } from '../data/items.js';
import { factLine } from './itemfacts.js';
import { ph, tx } from './dialog.js';
import { svg, itemImg, itemName, setHTML, safe, reveal, pick } from './kitui.js';
import { MINATO } from './faceui.js';

const BUY_CATS = [['all', 'すべて'], ['weapon', '武器'], ['ammo', '弾薬'], ['armor', '防具'], ['gear', 'バッグ<span class="opt">・リグ</span>'], ['med', '医薬品']];
const SELL_CATS = [['all', 'すべて'], ['valuable', '貴重品'], ['junk', 'ガラクタ'], ['gear', '装備'], ['supply', '消耗品']];
const HOT_BONUS = '+' + Math.round(((BROKER.hotMul || 1.35) - 1) * 100) + '%';
const buyCat = (d) => d.type === 'weapon' ? 'weapon' : d.type === 'ammo' ? 'ammo' : (d.type === 'armor' || d.type === 'helmet') ? 'armor'
  : (d.type === 'rig' || d.type === 'backpack') ? 'gear' : d.type === 'med' ? 'med' : 'other';
const sellCat = (d) => (d.type === 'valuable' || d.type === 'key') ? 'valuable' : d.type === 'junk' ? 'junk'
  : (d.type === 'ammo' || d.type === 'med') ? 'supply' : 'gear';
const isJunk = (d) => d.type === 'junk' && (d.rarity || 1) <= 1;

const trade = { mode: 'buy', cat: 'all', scat: 'all', qty: Object.create(null), line: '', lineKind: '' };

function say(kind) {
  const L = BROKER.lines || {};
  const s = kind === 'greet' ? pick(BROKER.greeting) : pick(L[kind]);
  if (s) { trade.line = s; trade.lineKind = kind; }
}
function offerRow(o, i, p) {
  const d = o.def || def(o.id);
  const q = Math.max(1, trade.qty[i] || 1);
  const maxQ = Math.max(1, Math.min(20, Math.floor(p.credits / Math.max(1, o.price))));
  const total = o.price * q;
  const poor = total > p.credits;
  let ctl;
  if (o.locked) ctl = '<span class="of-lock">' + svg('lock') + 'Lv ' + (o.minLevel || 1) + ' で解放</span>';
  else {
    ctl = '<div class="qty" role="group" aria-label="数量"><button class="qb" type="button" data-act="qm" data-i="' + i + '" aria-label="減らす"' + (q <= 1 ? ' disabled' : '') + '>' + svg('minus') + '</button>' +
      '<b class="num">' + q + '</b><button class="qb" type="button" data-act="qp" data-i="' + i + '" aria-label="増やす"' + (q >= maxQ ? ' disabled' : '') + '>' + svg('plus') + '</button></div>' +
      '<button class="btn small of-buy' + (poor ? '' : ' primary') + '" type="button" data-act="buy" data-i="' + i + '"' + (poor ? ' aria-disabled="true"' : '') + '>買う</button>';
  }
  return '<div class="of r' + (d.rarity || 1) + (o.locked ? ' locked' : '') + (poor && !o.locked ? ' poor' : '') + '">' +
    '<div class="of-ic">' + itemImg(d) + '</div>' +
    '<div class="of-tx"><span class="of-name">' + itemName(d) + (o.n > 1 ? ' <span class="of-n num">×' + o.n + '</span>' : '') + '</span><span class="of-meta">' + ph(factLine(d)) + '</span></div>' +
    '<div class="of-pr"><b class="num">' + fmt(q > 1 ? total : o.price) + '</b><small>CR</small>' + (q > 1 ? '<span class="of-each num">' + fmt(o.price) + ' ×' + q + '</span>' : '') + '</div>' +
    '<div class="of-ct">' + ctl + '</div></div>';
}

function sellRow(e, p, kept) {
  const it = e.it, d = def(it);
  const hot = !it.issued && isHotItem(p, d.id);
  const price = sellPrice(it, p);
  const n = d.stack ? (it.n || 1) : 1;
  const task = handoverWarning(p, it);
  const tags = [];
  if (hot) tags.push('<span class="tag red">特需 ' + HOT_BONUS + '</span>');
  if (it.issued) tags.push('<span class="tag">支給品</span><span class="of-note">ミナトは支給品を買い取らない</span>');
  else if (hasIssued(it)) tags.push('<span class="tag">支給品入り</span>');
  if (it.g && it.g.items.length) tags.push('<span class="tag">中身あり</span>');
  if (task) tags.push('<span class="tag good">依頼の品</span>');
  if (kept) tags.push('<span class="tag">隠れ家用</span>');
  return '<div class="of sell r' + (d.rarity || 1) + (hot ? ' is-hot' : '') + '" data-item="' + esc(it.id) + '">' +
    '<div class="of-ic">' + itemImg(d, false) + '</div>' +
    '<div class="of-tx"><span class="of-name">' + itemName(d) + (n > 1 ? ' <span class="of-n num">×' + n + '</span>' : '') + '</span><span class="of-meta">' + esc(TYPE_NAMES[d.type] || '') + tags.join('') + '</span></div>' +
    '<div class="of-pr"><b class="num">' + fmt(price) + '</b><small>CR</small></div>' +
    '<div class="of-ct"><button class="btn small of-sell" type="button" data-act="sell" data-u="' + esc(it.u) + '">売る</button></div></div>';
}

/** Where a hot item is: 'stash' = on the 売る list, 'packed' = inside a bag or carried, '' = not owned. */
function hotPlace(p, id) {
  if (p.stash.items.some((e) => e.it.id === id && !e.it.issued)) return 'stash';
  return ownedItems(p).some((it) => it.id === id && !it.issued) ? 'packed' : '';
}

/** 今回の特需: three items with the raised price. An owned one is a button that leads to it. */
function hotHTML(p) {
  const ids = safe(() => hotDemand(p), []) || [];
  if (!ids.length) return '';
  return '<section class="tr-hot" aria-label="今回の特需"><h3 class="tr-hot-h">' + svg('flare') + '<span><span class="opt">今回の</span>特需</span><span class="tr-hot-left" title="2分以上のレイドのたびに1つ減り、0で入れ替わる">あと' + hotLeft(p) + '回</span><b class="num">' + HOT_BONUS + '</b></h3><div class="tr-hot-list">' +
    ids.map((id) => {
      const d = def(id), inner = '<span class="tr-hot-n">' + itemName(d) + '</span><span class="tr-hot-p"><b class="num">' + fmt(sellPrice({ id }, p)) + '</b><span class="opt"> CR</span></span>';
      return hotPlace(p, id) ? '<button type="button" class="tr-hot-it have" data-act="hot" data-id="' + esc(id) + '" aria-label="' + esc(d.name) + '、所持。売る画面で見る">' + inner + '<i>所持</i></button>'
        : '<div class="tr-hot-it">' + inner + '</div>';
    }).join('') + '</div></section>';
}

const AGAIN = 300;   // ms after a sale in which a tap on 売る is the second half of a double tap
let soldAt = -1e9;

function junkEntries(p) { return p.stash.items.filter((e) => isJunk(def(e.it))); }

/**
 * What one tap on ガラクタ一括売却 sells: the common junk minus what the next 隠れ家 module levels need (keep, from
 * reserveForUpgrades). When only that reserve is left, the tap offers it and asks first (ask).
 * @returns {{ list: object[], keep: object[], kept: [string, number][], ask: boolean }}
 */
function junkPlan(p) {
  const junk = junkEntries(p);
  const r = safe(() => reserveForUpgrades(p, junk), null) || { sell: junk, keep: [], kept: [] };
  const ask = !r.sell.length && r.keep.length > 0;
  return { list: ask ? r.keep : r.sell, keep: r.keep, kept: r.kept, ask };
}
const keptText = (kept) => kept.map(([id, n]) => def(id).name + ' ×' + n).join('・');

export const Trade = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    if (!trade.line) say('greet');
    const buyMode = trade.mode === 'buy';
    let bar = '', list = '';
    if (buyMode) {
      const offers = safe(() => offersFor(p), []);
      bar = '<div class="tr-cats" role="group" aria-label="分類">' + BUY_CATS.map(([k, l]) => '<button class="chip-btn' + (trade.cat === k ? ' on' : '') + '" type="button" data-act="cat" data-v="' + k + '">' + l + '</button>').join('') + '</div>';
      const rows = [];
      offers.forEach((o, i) => { if (trade.cat === 'all' || buyCat(o.def || def(o.id)) === trade.cat) rows.push(offerRow(o, i, p)); });
      list = rows.join('') || '<p class="empty">この分類の品はない。</p>';
    } else {
      const items = p.stash.items.slice().filter((e) => trade.scat === 'all' || sellCat(def(e.it)) === trade.scat);
      items.sort((a, b) => (isHotItem(p, b.it.id) - isHotItem(p, a.it.id)) || (sellPrice(b.it, p) - sellPrice(a.it, p)));
      const { list: junk, keep } = junkPlan(p);   // what one tap sells; it keeps the 隠れ家's next-level materials while there is more
      let jv = 0;
      for (const e of junk) jv += sellPrice(e.it, p);
      bar = '<div class="tr-cats" role="group" aria-label="分類">' + SELL_CATS.map(([k, l]) => '<button class="chip-btn' + (trade.scat === k ? ' on' : '') + '" type="button" data-act="scat" data-v="' + k + '">' + l + '</button>').join('') + '</div>' +
        '<button class="btn small tr-junk" type="button" data-act="selljunk"' + (junk.length ? '' : ' disabled') + '><span>ガラクタ一括売却</span>' + (junk.length ? '<span class="num">+' + fmt(jv) + ' CR</span>' : '<small>対象なし</small>') + '</button>';
      const packed = safe(() => packedLoot(p), []) || [];
      list = (packed.length ? '<div class="tr-packed"><span>' + ph('手持ちに戦利品 ' + packed.length + '点。|売るには倉庫へ移す') + '</span><button class="btn small" type="button" data-act="stow">倉庫へ移す</button></div>' : '') +
        (items.map((e) => sellRow(e, p, keep.includes(e))).join('') || (packed.length && !p.stash.items.length ? '' : '<p class="empty">' + (p.stash.items.length ? 'この分類の品は倉庫にない。' : '倉庫は空だ。霧の中で何か拾ってこい。') + '</p>'));
    }
    // the credits stand in the hub header; Minato's line comes last, so it can never push a hot item out of view
    const html = '<div class="tr">' +
      '<aside class="tr-broker panel"><div class="tr-who"><div class="tr-emb">' + MINATO + '</div><div><span class="tr-role">' + esc(BROKER.title || 'ブローカー') + '</span>' +
      '<span class="tr-name">' + esc(BROKER.name || 'ミナト') + '</span></div></div>' + hotHTML(p) +
      '<p class="tr-line' + (trade.lineKind === 'poor' || trade.lineKind === 'locked' ? ' sour' : '') + '">' + tx(trade.line) + '</p></aside>' +
      '<div class="tr-main scroll" data-sk="tr"><div class="tr-top ' + trade.mode + '"><div class="seg" role="tablist" aria-label="取引">' +
      '<button class="seg-b' + (buyMode ? ' on' : '') + '" type="button" role="tab" aria-selected="' + buyMode + '" data-act="mode" data-v="buy">買う</button>' +
      '<button class="seg-b' + (!buyMode ? ' on' : '') + '" type="button" role="tab" aria-selected="' + !buyMode + '" data-act="mode" data-v="sell">売る</button></div>' + bar + '</div>' +
      '<div class="tr-list scroll" data-sk="tr-' + trade.mode + '-' + (buyMode ? trade.cat : trade.scat) + '">' + list + '</div></div>' +
      '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx) {
    const p = G.profile;
    if (!p) return;
    const i = Number(btn.dataset.i);
    switch (act) {
      case 'mode':
        if (trade.mode !== btn.dataset.v) { trade.mode = btn.dataset.v === 'sell' ? 'sell' : 'buy'; App.sfx('ui_click'); ctx.rerender(); }
        return;
      case 'cat': trade.cat = btn.dataset.v; App.sfx('ui_click'); ctx.rerender(); return;
      case 'scat': trade.scat = btn.dataset.v; App.sfx('ui_click'); ctx.rerender(); return;
      case 'qm': trade.qty[i] = Math.max(1, (trade.qty[i] || 1) - 1); App.sfx('ui_click'); ctx.rerender(); return;
      case 'qp': trade.qty[i] = Math.min(20, (trade.qty[i] || 1) + 1); App.sfx('ui_click'); ctx.rerender(); return;
      case 'buy': {
        const offers = safe(() => offersFor(p), []);
        const o = offers[i];
        if (!o) return;
        const packs = Math.max(1, trade.qty[i] || 1);
        const before = p.credits;
        const r = safe(() => buy(p, o, packs), { ok: false, msg: '' });
        if (r.ok) {
          App.sfx('ui_buy');
          App.save();
          App.toast((r.msg || '購入した') + '（' + (packs > 1 ? '×' + packs + '・' : '') + '−' + fmt(before - p.credits) + ' CR）', 'good');
          trade.qty[i] = 1;
          say('buy');
        } else {
          App.sfx('ui_error');
          if (r.msg) App.toast(r.msg, 'warn');
          say(o.locked ? 'locked' : p.credits < o.price * packs ? 'poor' : '');
        }
        ctx.header(); ctx.rerender();
        return;
      }
      case 'hot': showHot(p, btn.dataset.id, ctx); return;
      case 'sell':
        if (performance.now() - soldAt > AGAIN) sellOne(p, btn.dataset.u, ctx);   // the next row has just moved up under the finger
        return;
      case 'stow': {
        const r = safe(() => stowLoot(p), { ok: false, msg: '' });
        App.sfx(r.ok ? 'pickup' : 'ui_error');
        App.save();
        if (r.msg) App.toast(r.msg, r.ok && !r.left ? 'good' : 'warn');
        ctx.header(); ctx.rerender();
        return;
      }
      case 'selljunk': sellJunk(p, ctx);
    }
  },
};

/** A tap on an owned hot item: its row on the 売る list, or the stash screen (which sells packed items) when it has none. */
function showHot(p, id, ctx) {
  if (hotPlace(p, id) !== 'stash') {
    ctx.goTab('stash');
    App.toast(def(id).name + 'はバッグか装備の中。倉庫の画面から売れる', 'info');
    return;
  }
  trade.mode = 'sell';
  trade.scat = 'all';
  App.sfx('ui_click');
  ctx.rerender();
  const row = document.querySelector('.tr-list [data-item="' + CSS.escape(id) + '"]');
  if (!row) return;
  row.classList.add('found');
  row.querySelector('.of-sell').focus({ preventScroll: true });
  reveal(row);
}

/**
 * ガラクタ一括売却: sells the common junk in one tap but keeps what the next 隠れ家 module levels need (the toast
 * says what stayed). Only when nothing but that reserve is left does a tap offer it, and then it asks first.
 */
async function sellJunk(p, ctx) {
  let plan = junkPlan(p);
  if (!plan.list.length) return;
  if (plan.ask) {
    let v = 0;
    for (const e of plan.list) v += sellPrice(e.it, p);
    App.sfx('ui_click');
    const ok = await App.confirm('ガラクタ ' + plan.list.length + '点を ' + fmt(v) + ' CR で売りますか？\n' + keptText(plan.kept) + ' は隠れ家の強化に必要です。', '売る', 'やめる');
    if (!ok || G.profile !== p) return;
    plan = { list: junkEntries(p), kept: [], ask: true };   // the stash may have changed while the dialog was open
  }
  let total = 0, count = 0;
  for (const e of plan.list) { const r = safe(() => sell(p, e.it, p.stash), { ok: false }); if (r.ok) { total += r.price || 0; count++; } }
  if (count) {
    App.sfx('ui_sell');
    App.save();
    App.toast('ガラクタ ' + count + '点を ' + fmt(total) + ' CR で売却' + (plan.kept.length ? '。' + keptText(plan.kept) + ' は隠れ家用に残した' : ''), 'good');
    say('sell');
  }
  ctx.header(); ctx.rerender();
}

async function sellOne(p, u, ctx) {
  const e = p.stash.items.find((x) => x.it.u === u);
  if (!e) return;
  const it = e.it, d = def(it);
  const price = sellPrice(it, p);
  const n = d.stack ? (it.n || 1) : 1;
  const task = handoverWarning(p, it);
  const full = it.g && it.g.items.length > 0;
  if (price >= 5000 || (d.rarity || 1) >= 4 || full || task || hasIssued(it)) {
    App.sfx('ui_click');
    let msg = it.issued ? 'ミナトは支給品を買い取りません。\n' + d.name + ' を ' + fmt(price) + ' CR で手放しますか？'
      : d.name + (n > 1 ? ' ×' + n : '') + ' を ' + fmt(price) + ' CR で売りますか？';
    if (!it.issued && hasIssued(it)) msg += '\n中の支給品は買い取られません。';
    if (full) msg += '\n中に入っている物もまとめて売却されます。';
    if (task) msg += '\n' + task;
    const ok = await App.confirm(msg, it.issued ? '手放す' : '売る', 'やめる');
    if (!ok) return;
  }
  if (G.profile !== p || !p.stash.items.includes(e)) return; // the save changed while the dialog was open
  const r = safe(() => sell(p, it, p.stash), { ok: false });
  if (r.ok) { soldAt = performance.now(); App.sfx('ui_sell'); App.save(); App.toast(r.msg, 'good'); say(r.hot ? 'hot' : 'sell'); } else App.sfx('ui_error');
  ctx.header(); ctx.rerender();
}

/** Forget what the tab remembers for this session only (new profile). */
export function resetTrade() { trade.qty = Object.create(null); trade.line = ''; trade.lineKind = ''; }
