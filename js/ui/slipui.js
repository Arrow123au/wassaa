// The slips at the base: the 霧札 that is laid before a raid and the 宝の地図 of a district (出撃), a single chart, and 灯台守の日誌 (記録).
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { PAGES } from '../data/pages.js';
import { DESTINATIONS } from '../data/maps.js';
import { ATOLL } from '../game/atoll.js';
import { def } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { AT_ONCE, cardsGo, cardsOf, chartsOf, laidCard, layCard } from '../game/slips.js';
import { SWAP, missingPage, nextGift, pageRead, pagesRead, readPage, sparePages, swapPages, takeGift } from '../game/pages.js';
import { kanji } from '../data/cat/dawnpage.js';
import { nm, nms, ph, tx } from './dialog.js';
import { sidesHTML } from './slipmarks.js';
import { itemImg, post, sheet, svg } from './kitui.js';

/** Why no card can be laid as things are, or ''. room: he is in a room with others */
const cardsOff = (p, map, room) => (room ? '1人の|ときだけ' : map.id === ATOLL ? '遠凪環礁では|使えない' : !cardsGo(p, map.id) ? '最初の出撃では|使えない' : '');

// ------------------------------------------------------------------ 出撃
/** The panel on the departure screen. Nothing at all to somebody who has neither a card nor a chart of this district. */
export function slipPanel(p, map, room) {
  const cards = cardsOf(p), charts = chartsOf(p, map.id), laid = laidCard(p), off = cardsOff(p, map, room);
  if (!cards.length && !charts.length) return '';
  const n = cards.reduce((s, e) => s + e.n, 0), at = Math.min(AT_ONCE, charts.length);
  const row = (act, cls, pic, title, text) => '<button type="button" class="nw sl-row ' + cls + '" data-act="' + act + '"><span class="nw-ic">' + pic + '</span><span class="nw-tx"><b>' + title + '</b>' + text + '</span>' + svg('chevron') + '</button>';
  return '<section class="panel dp-slip" aria-label="霧札と宝の地図">' +
    (cards.length ? laid ? row('slips', off ? 'off' : 'on', itemImg(def(laid.it), false, '', 44), ph('霧札　') + nm(def(laid.it).name), off ? '<small>' + ph(off) + '</small>' : '<small class="sl-two">' + sidesHTML(def(laid.it)) + '</small>')
      : row('slips', off ? 'off' : '', itemImg(def(cards[0].it), false, '', 44), ph('霧札を|置く'), '<small>' + (off ? ph(off) : ph('手持ち ' + n + '枚。|1人の出撃に|1枚だけ')) + '</small>') : '') +
    (charts.length ? row('charts', room ? 'off' : '', itemImg(def(charts[0]), false, '', 44), ph('宝の地図 ' + charts.length + '枚'), '<small>' + ph(room ? '1人の|ときだけ' : '出撃すると、|地図に×が|' + at + 'つ付く') + '</small>') : '') + '</section>';
}
/** For the button that starts the raid: the card that goes with him */
export const laidLine = (p, map, room) => { const l = !cardsOff(p, map, room) && laidCard(p); return l ? '<span class="dp-go-pouch">' + ph('霧札　') + nm(def(l.it).name) + '</span>' : ''; };

/** All his cards, each with what it is good and bad for. One is laid at a time; it stays his until the raid begins. */
export function openSlips(ctx, map, room) {
  const p = G.profile, off = cardsOff(p, map, room);
  const html = () => {
    const laid = laidCard(p), none = !laid;
    return '<button type="button" class="sl-opt none" data-act="lay" data-u="" aria-pressed="' + none + '"><span class="sl-o-tx"><b>置かない</b></span>' + svg('check', 'sl-ok') + '</button>' + cardsOf(p).map(({ it, n }) => {
      const on = laid?.it.id === it.id;
      return '<button type="button" class="sl-opt r' + def(it).rarity + '" data-act="lay" data-u="' + esc(on ? laid.it.u : it.u) + '" aria-pressed="' + on + '"' + (off ? ' disabled' : '') + '><span class="sl-o-pic">' + itemImg(def(it), false, '', 48) +
        (n > 1 ? '<i class="num">×' + n + '</i>' : '') + '</span><span class="sl-o-tx"><b>' + nm(def(it).name) + '</b>' + sidesHTML(def(it)) + '</span>' + svg('check', 'sl-ok') + '</button>';
    }).join('');
  };
  sheet('<h3 class="dlg-title">霧札</h3><p class="sl-say">' + (off ? '<b>' + ph(off) + '</b>' : tx('1人で出るときに1枚だけ置ける。出撃すると使い切り、よい面と悪い面がどちらも効く。')) + '</p>' +
    '<div class="sl-list scroll">' + html() + '</div><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>', { cls: 'sl-sheet', label: '霧札', click: (b, s) => {
    if (b.dataset.act !== 'lay' || p !== G.profile) return;
    const e = cardsOf(p).find((q) => q.it.u === b.dataset.u);
    layCard(p, e ? e.it : null);
    App.sfx(e ? 'search' : 'ui_click', { kind: 'paper' }); App.save();
    const l = s.root.querySelector('.sl-list'), top = l.scrollTop;
    l.innerHTML = html(); post(l); l.scrollTop = top;
    l.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  } }).done.then(() => { if (p === G.profile) ctx?.rerender?.(); });
}

// ------------------------------------------------------------------ 宝の地図
const SCRAP = 31, PX = 8;      // tiles to a side of the scrap, and px to a tile
const INK = { '#': '#5a4526', D: '#8a3b22', H: '#8d7546', '%': '#9a8352', w: '#8a9a88', f: '#a08d60', T: '#98955c', v: '#a98f5c', c: '#a98f5c', '~': '#a9bcae' };
const scraps = new Map();
/** What the chart shows: the ground around the place as somebody drew it with a brush. The cross is ink, never red. */
function scrap(d) {
  let url = scraps.get(d.id);
  if (!url) {
    const m = DESTINATIONS[d.chart.map], c = document.createElement('canvas'), g = c.getContext('2d'), half = SCRAP >> 1;
    c.width = c.height = SCRAP * PX;
    g.fillStyle = '#dccda6'; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < SCRAP; y++) for (let x = 0; x < SCRAP; x++) {
      const ch = m.rows[d.chart.y - half + y]?.[d.chart.x - half + x], ink = ch === undefined ? INK['~'] : INK[ch] || (/[A-Z0-9]/.test(ch) && !'PB'.includes(ch) ? '#b39a66' : '');
      if (ink) { g.fillStyle = ink; g.fillRect(x * PX, y * PX, PX + .5, PX + .5); } else if (ch === '_' || ch === '=' || ch === '+') { g.fillStyle = '#cfbd90'; g.fillRect(x * PX, y * PX, PX + .5, PX + .5); }
    }
    url = c.toDataURL('image/png');
    if (scraps.size > 60) scraps.clear();
    scraps.set(d.id, url);
  }
  return '<span class="sl-scrap"><img src="' + url + '" alt="" draggable="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5c4.6 3.6 9 8 15 14.4M19 4.4C14.6 9.6 9.8 13.8 4.7 19.2"/></svg></span>';
}
const chartHTML = (d, tag = '') => '<article class="sl-chart r' + d.rarity + '">' + scrap(d) + '<div><h4>' + nm(d.name) + '</h4><p class="sl-c-l"><span class="nb">' + esc(DESTINATIONS[d.chart.map].name) + '</span><span class="nb">宝の格 <b class="num">' + d.chart.rank + '</b>/6</span>' + tag + '</p>' +
  '<p class="sl-c-d">' + tx(d.desc) + '</p></div></article>';
const HOW = '手もとか倉庫に置いたまま1人で出撃すると、レイドの地図に×が付く。そこに立って掘る。音は遠くまで届く。';
export function openCharts(map, room) {
  const l = chartsOf(G.profile, map.id), all = allItems([G.profile.stash]).filter((it) => def(it).slip === 'chart' && def(it).chart.map !== map.id).length;
  sheet('<h3 class="dlg-title">宝の地図</h3><p class="sl-say">' + (room ? '<b>' + ph('1人の|ときだけ') + '</b>' : tx(HOW)) + '</p><div class="sl-list scroll">' +
    l.map((it, i) => chartHTML(def(it), i < AT_ONCE ? '' : '<span class="tag">' + AT_ONCE + '枚を掘ったあと</span>')).join('') + (all ? '<p class="card-none">' + ph('倉庫には、|ほかの地区の地図も|' + all + '枚ある') + '</p>' : '') +
    '</div><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>', { cls: 'sl-sheet', label: '宝の地図' });
}
export function openChart(d) {
  sheet('<h3 class="dlg-title">宝の地図</h3><div class="sl-list">' + chartHTML(d) + '</div><p class="sl-say">' + tx(HOW) + '</p><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>', { cls: 'sl-sheet one', label: d.name });
}

// ------------------------------------------------------------------ 日誌
const sheetHTML = (q, h = 'h4') => '<article class="dia-p" data-n="' + q.n + '"><header><span class="dia-n">' + kanji(q.n) + '</span><' + h + '>' + nm(q.title) + '</' + h + '><time>' + ph(q.day.replace('　', '　|')) + '</time></header><p>' + tx(q.text) + '</p></article>';
/** A sheet he has just read, by itself */
export function openPage(n, gift = false) {
  const q = PAGES[n - 1];
  App.sfx('page.turn');
  return sheet(sheetHTML(q, 'h3') + '<p class="sl-say">' + ph('日誌 ' + pagesRead(G.profile) + '/' + PAGES.length + '頁。|記録で|いつでも読める') + (gift ? '<br><b>' + ph('頁のあいだに、|何かがはさまっていた。|記録の日誌で|受け取れる') + '</b>' : '') +
    '</p><div class="dlg-row"><button class="btn primary" type="button" data-close>閉じる</button></div>', { cls: 'dia-sheet', label: q.title }).done;
}
/** Sheets in his bags that are not bound yet, each number once: [[grid, item], …] */
function unread(p) {
  const l = p.loadout, seen = new Set(), out = [];
  const walk = (g) => { for (const { it } of g?.items || []) { const d = def(it); if (d.slip === 'page' && !pageRead(p, d.page) && !seen.has(d.page)) { seen.add(d.page); out.push([g, it]); } if (it.g) walk(it.g); } };
  for (const g of [p.stash, l.pockets, l.rig?.g, l.backpack?.g, l.pouch]) walk(g);
  return out;
}
export const unreadPages = (p) => unread(p).length;

/** 記録・日誌: what has been read in its order, and a mark where sheets are missing */
export function pagesHTML(p) {
  const n = pagesRead(p), more = unread(p).length, twice = sparePages(p).length, g = nextGift(p);
  let h = '', gap = 0;
  const close = (to) => { if (gap) h += '<p class="dia-gap"><span>' + ph(gap === to ? kanji(gap) + '頁目が|抜けている' : kanji(gap) + '頁から|' + kanji(to) + '頁まで|抜けている') + '</span></p>'; gap = 0; };
  for (const q of PAGES) if (pageRead(p, q.n)) { close(q.n - 1); h += sheetHTML(q); } else gap ||= q.n;
  close(PAGES.length);
  return '<div class="dia"><section class="panel dia-top"><div class="dia-h"><h3>灯台守の日誌</h3><b class="num">' + n + '<small>/' + PAGES.length + '頁</small></b></div><span class="bar" data-p="' + (n / PAGES.length).toFixed(3) + '"><i></i></span>' +
    (more ? '<div class="dia-do"><span>' + ph('まだ綴じていない頁が|' + more + '枚ある') + '</span><button type="button" class="btn small primary" data-act="bind">綴じて読む</button></div>' : '') +
    (twice && missingPage(p) ? '<div class="dia-do"><span>' + ph('重なった頁が|' + twice + '枚ある。') + '<small>' + ph(SWAP + '枚で、|ミナトが次の|抜けた頁と替えてくる') + '</small></span><button type="button" class="btn small" data-act="swap"' + (twice < SWAP ? ' disabled' : '') + '>替える</button></div>' : '') +
    (g?.ready ? '<div class="dia-do gift"><span>' + tx(g.say) + '<small>' + nms(g.ids.map((id) => ITEMS[id].name), '、') + '</small></span><button type="button" class="btn small' + (more ? '' : ' primary') + '" data-act="gift">受け取る</button></div>'
      : g ? '<p class="dia-next">' + ph(g.at + '頁で、|はさまっていた物が|見つかる。|あと' + (g.at - n) + '頁') + '</p>' : '<p class="dia-next">' + tx('すべての頁がそろった。') + '</p>') +
    (n ? '' : '<p class="dia-next">' + tx('鴎崎の灯台守がつけていた日誌。風に散った頁が、どの地区の箱にも紛れている。') + '</p>') + '</section>' + (n ? '<div class="dia-l">' + h + '</div>' : '') + '</div>';
}
const show = (n) => document.querySelector('.dia-p[data-n="' + n + '"]')?.scrollIntoView({ block: 'center' });
export function pagesClick(act, ctx) {
  const p = G.profile;
  if (act === 'bind') {
    const got = unread(p).map(([grid, it]) => readPage(p, it, grid)).filter((r) => r.ok);
    if (!got.length) return;
    App.sfx('search', { kind: 'paper' }); App.save(); ctx.header?.(); ctx.rerender();
    App.toast(got.length + '枚を日誌に綴じた', 'good');
    show(Math.min(...got.map((r) => r.n)));
  } else if (act === 'swap') {
    const r = swapPages(p);
    App.toast(r.msg, r.ok ? 'good' : 'warn');
    if (!r.ok) { App.sfx('ui_error'); return; }
    App.sfx('search', { kind: 'paper' }); App.save(); ctx.header?.(); ctx.rerender(); show(r.n);
  } else if (act === 'gift') {
    const r = takeGift(p);
    if (r.ok) { App.sfx('pickup', { kind: 'cloth' }); App.save(); } else App.sfx('ui_error');
    App.toast(r.msg, r.ok ? 'good' : 'warn'); ctx.header?.(); ctx.rerender();
  }
}
