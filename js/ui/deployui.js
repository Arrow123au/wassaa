// 出撃 (hub): the map, the loadout and the way out into the fog.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { RAID } from '../config.js';
import { def, itemValue, itemWeight } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { SLOTS, SLOT_NAMES, freeKitState, claimFreeKit, deployWarning, deployNotes, quickResupply } from '../game/profile.js';
import { CALIBER_NAMES } from '../data/items.js';
import { MAPS, mapById } from '../data/maps.js';
import { signalBanner } from './signals.js';
import { ph, tx } from './dialog.js';
import { svg, itemImg, miniGrid, setHTML, safe, isTouch } from './kitui.js';
import { minimapURL, exKindLabel } from './mapui.js';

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
  const it = lo[k];
  const label = esc(SLOT_NAMES[k] || k);
  if (!it) {
    return '<div class="lo-row is-empty"><div class="lo-ic ghost">' + itemImg(def(SLOT_GHOST[k])) + '</div>' +
      '<div class="lo-tx"><span class="lo-slot">' + label + '</span><span class="lo-name">なし</span></div></div>';
  }
  const d = def(it);
  let meta = '';
  if (d.type === 'weapon') {
    const ld = it.ld || { n: 0 };
    meta = '<span class="num">' + (ld.n || 0) + '/' + (d.mag || 0) + '</span> · ' + esc(CALIBER_NAMES[d.caliber] || d.caliber || '') +
      ' 予備 <span class="num">' + fmt(reserveAmmo(lo, d.caliber)) + '</span>';
  } else if (d.type === 'armor' || d.type === 'helmet') {
    meta = 'クラス' + (d.tier || 1) + ' · 耐久 <span class="num">' + Math.ceil(it.d ?? d.dur ?? 0) + '/' + (d.dur || 0) + '</span>';
  } else if (it.g) {
    meta = '<span class="num">' + it.g.w + '×' + it.g.h + '</span> · ' + (it.g.items.length ? it.g.items.length + '点入り' : '空');
  }
  return '<div class="lo-row r' + (d.rarity || 1) + '"><div class="lo-ic">' + itemImg(d) + '</div>' +
    '<div class="lo-tx"><span class="lo-slot">' + label + '</span><span class="lo-name">' + esc(d.name) + '</span>' +
    (meta ? '<span class="lo-meta">' + meta + '</span>' : '') + '</div></div>';
}
// 「はじめての出撃」 tips: offered during the first few raids; open by default only before the first raid.
// The player's own open/closed choice is remembered (localStorage, best effort).
const TIPS_KEY = 'fogline.dpTips';
const TIPS_RAIDS = 5;
let tipsPref = loadTipsPref();          // null = automatic
function loadTipsPref() { try { const v = localStorage.getItem(TIPS_KEY); return v === 'open' ? true : v === 'closed' ? false : null; } catch (e) { return null; } }
function saveTipsPref(open) { tipsPref = open; try { localStorage.setItem(TIPS_KEY, open ? 'open' : 'closed'); } catch (e) { /* storage blocked */ } }

function tipsHTML(open) {
  const ctl = isTouch()
    ? ['標準では左スティックで移動、右を深く倒すと射撃。', '移動スティックを軽く倒すと忍び足。']
    : ['WASDで移動、クリックで射撃。', 'Shiftで走り、Cで忍び足。'];
  const tips = [
    ['見えるのは霧の手前だけ。', '視界の外の敵は、足音と銃声で探れ。'],
    ['脱出地点に7秒とどまれば帰還。', '10分を過ぎると白潮が来る。'],
    ['初回は持ち込んだ装備を保護。', '次からは倒れるとセーフポーチの中身だけが残る。'],
    ctl,
  ];
  return '<details class="panel dp-tips"' + (open ? ' open' : '') + '>' +
    '<summary class="dp-tips-h" data-act="tips"><h3>はじめての出撃</h3><span class="tag red">新人向け</span>' +
    '<span class="dp-tips-tg"><span class="t-closed">コツを見る</span><span class="t-open">たたむ</span>' + svg('chevron') + '</span></summary><ol>' +
    tips.map(([a, b]) => '<li><span><b>' + esc(a) + '</b><wbr>' + tx(b) + '</span></li>').join('') + '</ol></details>';
}

function mapCardHTML(p, m) {
  const url = minimapURL(m);
  const choices = Object.values(MAPS).map((dest) => {
    const locked = p.level < (dest.minLevel ?? 1);
    const selected = dest === m;
    // every map name starts with a two-character place name: a narrow button breaks there and nowhere else
    return '<button type="button" class="dp-choice" data-act="map" data-map="' + esc(dest.id) +
      '" aria-pressed="' + selected + '"' + (locked ? ' disabled' : '') + '>' + (selected ? svg('check') : '') +
      '<span>' + ph(dest.name.slice(0, 2) + '|' + dest.name.slice(2)) +
      (locked ? '<small>' + svg('lock') + 'Lv ' + dest.minLevel + '<span class="opt"> で解放</span></small>' : '') + '</span></button>';
  }).join('');
  const exs = (m.extracts || []).map((e, i) => '<li class="ex k-' + esc(e.kind) + '"><b class="ex-n num">' + (i + 1) + '</b>' +
    '<span class="ex-name">' + esc(e.name) + '</span><span class="ex-k">' + esc(exKindLabel(e)) + '</span></li>').join('');
  const zones = (m.zones || []).map((z) => '<span class="zn t' + (z.tier || 1) + '"><i class="zn-p" aria-hidden="true"><b></b><b></b><b></b></i>' + esc(z.name) +
    ((z.tier || 1) >= 3 ? '<em>危険</em>' : '') + '</span>').join('');
  const route = m.extracts.find((e) => e.kind === 'switch');
  const sw = m.switches.find((s) => s.id === route?.switchId);
  return '<section class="panel dp-map" aria-label="出撃先">' +
    '<div class="dp-choices" role="group" aria-label="マップ選択">' + choices + '</div>' +
    '<div class="dp-map-body">' + (url ? '<div class="dp-mapimg"><img src="' + url + '" alt="' + esc(m.name || '') + 'の地図" draggable="false"></div>' : '') +
    '<div class="dp-ex-wrap"><div class="dp-sub">脱出地点</div><ol class="dp-ex">' + exs + '</ol></div></div>' +
    (sw ? '<div class="dp-route">' + svg('clock') + '<span class="ph"><b>' + esc(route.name) + '</b> ' + esc(sw.name) + 'を<wbr>起動後' + route.delay + '秒<span class="opt">で到着</span></span></div>' : '') +
    '<div class="dp-zwrap"><div class="dp-sub">区域と危険度</div><div class="dp-zones">' + zones + '</div></div>' +
    '<div class="dp-chips"><span class="dp-chip">' + svg('clock') + '<b class="num">' + fmtTime(RAID.timeLimit) + '</b></span><span class="dp-chip">' + svg('fog') + '霧の濃さは出撃時に決定</span></div>' +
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

let deploying = false;

export const Deploy = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const lo = p.loadout;
    const warn = safe(() => deployWarning(p), '') || '';
    const notes = warn ? [] : safe(() => deployNotes(p), []) || [];
    const tot = loadoutTotals(lo);
    const kitSt = safe(() => freeKitState(p), 'armed');
    const kit = kitSt === 'ok';
    const map = mapById(p.flags.map, p.level);
    const raids = (p.stats && p.stats.raids) || 0;
    const tips = raids < TIPS_RAIDS ? tipsHTML(tipsPref ?? raids === 0) : '';
    const card = mapCardHTML(p, map);
    const html = '<div class="dp">' +
      '<div class="dp-scroll scroll" data-sk="dp">' +
        '<div class="dp-left scroll" data-sk="dp-l">' +
          signalBanner(p, map) +
          '<section class="panel dp-lo"><header class="card-h"><h3><span class="opt">持ち込む</span>装備</h3><div class="dp-lo-acts">' + resupplyHTML(p) +
            '<button class="btn small ghost dp-edit" type="button" data-act="gostash" aria-label="装備を変更"><span><span class="opt">装備を</span>変更</span>' + svg('chevron') + '</button></div></header>' +
          '<div class="lo-list">' + SLOTS.map((k) => slotRow(lo, k)).join('') + '</div>' +
          '<div class="lo-grids"><div class="lo-g"><span class="lo-slot">ポケット</span>' + miniGrid(lo.pockets) + '</div>' +
          '<div class="lo-g"><span class="lo-slot">セーフポーチ<em>倒れても残る</em></span>' + miniGrid(lo.pouch, 'pouch') + '</div></div>' +
          '<footer class="lo-sum"><span>持ち込み総額 <b class="num">' + fmt(tot.v) + '</b> CR</span><span>重量 <b class="num">' + tot.w.toFixed(1) + '</b> kg</span></footer>' +
          '</section></div>' +
        '<div class="dp-right scroll" data-sk="dp-r">' + (raids === 0 && p.level === 1 ? tips + card : card + tips) + '</div>' +
      '</div>' +
      '<div class="dp-cta">' +
        (kit ? '<div class="dp-kit">' + svg('box') + '<div class="dp-kit-tx"><b>' + ph('支給品を|受け取れる') + '</b><span>' + ph('拳銃・9mm弾・包帯。') + '<wbr><span class="opt">' + ph('武器がなく、銃と弾を買えないときだけ。') + '</span></span></div>' +
          '<button class="btn" type="button" data-act="freekit">受け取る</button></div>'
          : kitSt === 'cooldown' ? '<div class="dp-kit off">' + svg('box') + '<div class="dp-kit-tx"><b>' + ph('支給品は|受け取り済み') + '</b>' + ph('次の出撃のあと、また受け取れる。') + '</div></div>' : '') +
        '<div class="dp-go-row"><div class="dp-state ' + (warn || notes.length ? 'warn' : 'ok') + (notes.length ? ' soft' : '') + '">' + svg(warn || notes.length ? 'warn' : 'check') +
          ph(warn || notes.join('・') || '準備完了') + '</div>' +
        '<button class="btn primary dp-go" type="button" data-act="deploy"' + (deploying ? ' disabled' : '') + '><span class="dp-go-jp">出撃する</span><span class="dp-map-name">' + esc(map.name) + '</span>' + svg('chevron') + '</button></div>' +
      '</div>' +
    '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx, e) {
    const p = G.profile;
    if (act === 'gostash') { ctx.goTab('stash'); return; }
    if (act === 'journal') { ctx.goTab('records', { view: 'logs' }); return; }
    if (act === 'track' && !deploying) {
      p.flags.trackSignal = !p.flags.trackSignal;
      App.sfx(p.flags.trackSignal ? 'signal' : 'ui_click');
      App.save();
      ctx.rerender();
      App.toast(p.flags.trackSignal ? '出撃時に受信機を案内。地図でも切り替え可能' : '出撃時に脱出地点を案内', 'info');
      return;
    }
    if (act === 'resupply') {
      const r = safe(() => quickResupply(p, false), { ok: false, msg: '' });
      if (r.ok) { App.sfx(r.cost > 0 ? 'ui_buy' : 'pickup'); App.save(); App.toast(r.msg, 'good'); }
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
      deploying = true;
      btn.disabled = true;
      App.sfx('ui_click');
      Promise.resolve().then(() => App.startRaid()).catch(() => false).then((ok) => {
        deploying = false;
        const go = ok ? null : document.querySelector('.dp-go');   // the pane may have been redrawn meanwhile
        if (go) go.disabled = false;
      });
    }
  },
};
