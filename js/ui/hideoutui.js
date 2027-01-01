// 隠れ家 (hideout) hub pane: the six modules side by side and the chosen one with what it does now (recipes of the 作業台, tray of the
// 漂着網, report of the 通信室), what the next level brings and what is missing for it. Registered as Panes.hideout by js/ui/screens.js.
// Logic lives in js/game/hideout.js; every value from items/profile goes into HTML through esc().
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def } from '../game/itemutil.js';
import {
  MODULES, MODULE_IDS, RECIPES, HIDEOUT_MAX, moduleLevel, levelData, upgradeCheck, upgrade, craftCheck, craft,
  unlockedRecipes, collect, collectAll, trayCap, readyUpgrades, effectText,
} from '../game/hideout.js';
import { ATOLL } from '../game/atoll.js';
import { commsIntel } from '../game/intel.js';
import { itemSoundOf } from '../core/samples.js';
import { svg, itemImg, itemName, setHTML, safe, reveal, hintHTML, hintRead } from './kitui.js';
import { openSalvage } from './salvageui.js';
import { itemCard, ownedCount } from './itemui.js';
import { ph, tx } from './dialog.js';

/** Tab badge count: items waiting in the tray + modules that can be built or upgraded right now. */
export function hideoutBadge(p) {
  if (!p) return 0;
  const tray = (p.hideout && Array.isArray(p.hideout.tray)) ? p.hideout.tray.length : 0;
  return tray + (safe(() => readyUpgrades(p).length, 0) || 0);
}

const view = { mod: null, found: null, kind: 'all', stock: 'all' };      // the module shown (null: whatever wants attention) and the recipe a link leads to
export function resetHideout() { view.mod = view.found = null; view.kind = view.stock = 'all'; }

const pipsHTML = (lv) => '<span class="ho-pips" aria-hidden="true">' + Array.from({ length: HIDEOUT_MAX }, (_, i) => '<i' + (i < lv ? ' class="on"' : '') + '></i>').join('') + '</span>';
const trayOf = (p) => (p.hideout && p.hideout.tray) || [];
const check = (p, id) => safe(() => upgradeCheck(p, id), { ok: false, code: 'none', msg: '', rows: [] });

/** The module that opens first: something lies in the net, something can be built, else the bench. */
function firstModule(p) {
  if (trayOf(p).length) return 'net';
  return MODULE_IDS.find((id) => check(p, id).ok) || 'bench';
}

/** One material: tapping it opens its card, which says where to find it. */
function matHTML(x, cls = '') {
  if (x.id === 'cr') return '<span class="ho-ci ho-cr' + (x.ok ? '' : ' short') + cls + '"><span class="ho-ci-ic">' + svg('coin') + '</span><span class="ho-ci-n">費用' + (x.ok ? '' : '<em>あと ' + fmt(x.need - x.have) + '</em>') + '</span><b class="num">' + fmt(x.need) + '<small>CR</small></b></span>';
  const d = def(x.id);
  return '<button type="button" class="ho-ci r' + (d.rarity || 1) + (x.ok ? '' : ' short') + cls + '" data-act="item" data-id="' + esc(x.id) + '"><span class="ho-ci-ic">' + itemImg(d, false, '', 36) + '</span><span class="ho-ci-n">' + itemName(d) + '</span>' +
    '<b class="num">' + Math.min(x.have, 999) + '<small>/' + x.need + '</small></b></button>';
}

function recipeHTML(p, { r, c }) {
  const out = def(r.out[0]);
  const fee = c.rows.find((x) => x.id === 'cr'), have = ownedCount(p, r.out[0]);
  const chips = c.rows.filter((x) => x.id !== 'cr').map((x) => {
    const d = def(x.id);
    return '<button type="button" class="ho-chip r' + (d.rarity || 1) + (x.ok ? '' : ' short') + '" data-act="item" data-id="' + esc(x.id) + '" aria-label="' + esc(d.name) + ' ' + Math.min(x.have, 99) + '/' + x.need + '">' + itemImg(d, false, '', 34) + '<b class="num">' + Math.min(x.have, 99) + '/' + x.need + '</b></button>';
  }).join('');
  return '<li class="ho-rc' + (c.ok ? '' : ' off') + (view.found === r.id ? ' found' : '') + '" data-rc="' + esc(r.id) + '">' +
    '<button type="button" class="ho-rc-out r' + (out.rarity || 1) + '" data-act="item" data-id="' + esc(out.id) + '"><span class="ho-rc-ic">' + itemImg(out, false, '', 44) + '</span><span class="ho-rc-n">' + itemName(out) + '<b class="num">×' + r.out[1] + '</b><small>手持ち ' + fmt(have) + '</small></span></button>' +
    '<div class="ho-rc-in">' + chips + '</div>' +
    '<button class="btn small' + (c.ok ? ' primary' : '') + ' ho-mk" type="button" data-act="craft" data-id="' + esc(r.id) + '"' + (c.ok ? '' : ' aria-disabled="true"') + '><span>作る</span>' + (fee ? '<span class="num' + (fee.ok ? '' : ' short') + '">−' + fmt(fee.need) + '</span>' : '') + '</button>' +
    '</li>';
}

const KINDS = { all: 'すべて', med: '薬', ammo: '弾薬', part: '部品', throw: '投げ物', tool: '工具' };
const STOCK = { all: '指定なし', ready: '材料あり', one: 'あと1点' };
function buttons(key, labels, counts) {
  return Object.entries(labels).map(([val, label]) =>
    '<button type="button" data-act="' + key + '" data-v="' + val + '" aria-pressed="' + (view[key] === val) + '">' +
      ph(label) + (counts ? '<b class="num">' + counts[val] + '</b>' : '') + '</button>').join('');
}

function benchHTML(p, lv) {
  const linked = view.found && RECIPES.find((r) => r.id === view.found && r.bench > lv);
  const preview = linked ? '<section class="ho-sub"><header class="ho-sub-h"><h4>' + ph('作業台 Lv ' + linked.bench + ' で解放') + '</h4></header>' +
      '<ul class="ho-rcs">' + recipeHTML(p, { r: linked, c: craftCheck(p, linked.id) }) + '</ul></section>' : '';
  if (lv <= 0) return preview;
  // Count readiness once per recipe. "あと1点" is a single unit of material, with enough CR for the fee.
  const list = unlockedRecipes(p).filter((r) => view.kind === 'all' || def(r.out[0]).type === view.kind).map((r) => {
    const c = craftCheck(p, r.id);
    const miss = c.rows.reduce((n, x) => n + (x.ok ? 0 : x.id === 'cr' ? Infinity : x.need - x.have), 0);
    return { r, c, miss };
  });
  const counts = { all: list.length, ready: list.filter((o) => o.c.ok).length, one: list.filter((o) => o.miss === 1).length };
  const show = list.filter((o) => view.stock === 'all' || (view.stock === 'ready' ? o.c.ok : o.miss === 1)).sort((a, b) => a.miss - b.miss);
  const jump = lv < HIDEOUT_MAX ? '<button type="button" class="ho-jump" data-act="next">' + ph('強化へ') + svg('chevron') + '</button>' : '';
  return preview + '<section class="ho-sub ho-work"><header class="ho-sub-h"><h4>' + ph('作れる物') + '</h4>' +
    '<span class="ho-sub-s">' + ph('倉庫の材料と|費用で絞り込み') + '</span>' + jump + '</header>' +
    '<div class="ho-filters"><div class="ho-kind" role="group" aria-label="作る物の種類">' + buttons('kind', KINDS) +
    '</div><div class="ho-stock" role="group" aria-label="倉庫の材料と費用">' + buttons('stock', STOCK, counts) + '</div></div>' +
    (show.length ? '<ul class="ho-rcs">' + show.map((o) => recipeHTML(p, o)).join('') + '</ul>'
      : '<p class="ho-none">' + ph('条件に合う品がない') + '<button type="button" data-act="clear">' + ph('すべて見る') + '</button></p>') + '</section>';
}

function trayHTML(p, lv) {
  const tray = trayOf(p);
  if (lv <= 0 && !tray.length) return '';
  const cap = trayCap(p);
  const items = tray.map((it) => {
    const d = def(it);
    return '<li class="ho-ti r' + (d.rarity || 1) + '"><span class="ho-ti-ic">' + itemImg(d, false, '', 44) + '</span><span class="ho-ti-n">' + itemName(d) +
      ((it.n || 1) > 1 ? '<b class="num">×' + it.n + '</b>' : '') + '</span>' +
      '<button class="btn small" type="button" data-act="take" data-u="' + esc(it.u) + '">回収</button></li>';
  }).join('');
  const full = cap && tray.length >= cap;
  return '<section class="ho-sub ho-trayw"><header class="ho-sub-h"><h4>トレイ</h4><span class="ho-sub-s num">' + tray.length + ' / ' + cap + '</span>' +
    (tray.length ? '<button class="btn small primary ho-all" type="button" data-act="takeall">すべて回収</button>' : '') + '</header>' +
    (full ? '<p class="ho-note warn">' + svg('warn') + ph('満杯。|回収するまで何もかからない') + '</p>' : '') +
    (tray.length ? '<ul class="ho-tray">' + items + '</ul>' : '<p class="ho-note">' + ph('網は空。|2分以上出撃して戻ると、|何かがかかっている') + '</p>') +
    (lv ? '<button class="sv-open" type="button" data-act="salvage">' + svg('swap') + '<span><b>' + ph('漂着物の交換') +
      '</b><small>' + ph('回収前の1点とCRで、|足りない品を手に入れる') + '</small></span>' + svg('chevron') + '</button>' : '') +
    '</section>';
}

/** What the 通信室 has heard about the next raid on the chosen map: more with every level. */
function commsHTML(p, lv) {
  if (lv <= 0) return '';
  const info = safe(() => commsIntel(p, p.flags?.map), null);
  if (!info) return '';
  const crossing = info.mapId === ATOLL;
  const rows = [['対象地域', ph(info.mapName)], ['霧中通信', crossing ? '信号なし' : tx(info.radioZone + '付近で電波')]];
  if (lv >= 2) {
    rows.push(['現地天候', tx(info.cond.label + 'で確定。' + info.note)]);
    rows.push(['封鎖物資箱', info.dropAt != null ? ph('残り' + info.dropLeftText + '頃に|投下予定') : '投下なし']);
  }
  if (lv >= 3) {
    if (crossing) rows.push(['中央潜水艇', ph('頭目を4人倒すと|脱出できる')]);
    for (const ex of info.chanceExtracts) rows.push([esc(ex.name), ph(ex.open ? '開放を確認。|脱出に使える' : '閉鎖中。|使えない')]);
    if (info.paidSummary) rows.push(['有料通過', ph(info.paidSummary)]);
  }
  return '<section class="ho-sub"><header class="ho-sub-h"><h4>次回の傍受報告</h4><span class="ho-sub-s">' + ph('「出撃」の画面にも|表示される') + '</span></header>' +
    '<dl class="dp-facts">' + rows.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') + '</dl></section>';
}

/** What the next level brings and costs. The bench also shows what it will be able to make. */
function nextHTML(p, id, lv, chk) {
  const next = levelData(id, lv + 1);
  if (!next) return '<p class="ho-note ho-max">' + svg('check') + 'これ以上は強化できない</p>';
  const lvOk = (p.level || 1) >= next.minLevel, more = id === 'bench' ? RECIPES.filter((r) => r.bench === lv + 1) : [];
  return '<section class="ho-sub ho-next"><header class="ho-sub-h"><h4>' + (lv ? 'Lv ' + (lv + 1) + ' に強化' : '設置する') + '</h4>' +
      (lvOk ? '' : '<span class="ho-req short">' + svg('lock') + 'Lv ' + next.minLevel + ' から</span>') + '</header>' +
    '<p class="ho-gain">' + svg('chevron') + '<span>' + tx(effectText(p, id, lv + 1)) + '</span></p>' +
    (more.length ? '<div class="ho-soon">' + more.map((r) => '<button type="button" class="ho-soon-i r' + (def(r.out[0]).rarity || 1) + '" data-act="item" data-id="' + esc(r.out[0]) + '" aria-label="' + esc(def(r.out[0]).name) + '">' + itemImg(def(r.out[0]), false, '', 40) + '</button>').join('') + '</div>' : '') +
    '<div class="ho-cost">' + (chk.rows || []).map((x) => matHTML(x)).join('') + '</div>' +
    '<button class="btn' + (chk.ok ? ' primary' : '') + ' ho-up" type="button" data-act="up" data-id="' + id + '"' + (chk.ok ? '' : ' aria-disabled="true"') + '>' + (chk.ok ? '' : svg(chk.code === 'level' ? 'lock' : 'warn')) +
      (chk.ok ? (lv ? '強化する' : '設置する') : chk.code === 'level' ? 'Lv ' + next.minLevel + (lv ? ' で強化できる' : ' で設置できる') : '材料か費用が足りない') + '</button></section>';
}

function moduleCard(p, id) {
  const m = MODULES[id], lv = moduleLevel(p, id), cur = levelData(id, lv), chk = check(p, id);
  const use = id === 'bench' ? benchHTML(p, lv) : id === 'net' ? trayHTML(p, lv) : id === 'comms' ? commsHTML(p, lv) : '';
  // .ho-side and .ho-use are boxes only where the two stand side by side (hideout.css); elsewhere what is used now comes before the next level
  return '<article class="panel ho-card' + (lv ? '' : ' unbuilt') + (chk.ok ? ' ready' : '') + (use ? '' : ' solo') + '" data-mod="' + id + '"><div class="ho-side">' +
    '<header class="ho-h"><span class="ho-ic">' + svg(m.icon) + '</span><div class="ho-t"><h3 class="ho-name">' + esc(m.name) + '</h3>' +
    '<span class="ho-lv num">Lv ' + lv + '<small>/' + HIDEOUT_MAX + '</small></span><p class="ho-desc">' + tx(m.desc) + '</p></div></header>' +
    (cur ? '<p class="ho-now">' + svg('check') + '<span>' + tx(effectText(p, id, lv)) + '</span></p>' : '') + nextHTML(p, id, lv, chk) + '</div>' + (use ? '<div class="ho-use">' + use + '</div>' : '') + '</article>';
}

/** The six modules: one button each, with the level and what waits there. */
function modTile(p, id, on) {
  const m = MODULES[id], lv = moduleLevel(p, id), chk = check(p, id), n = id === 'net' ? trayOf(p).length : 0;
  const mark = n ? '<b class="ho-mark num">' + n + '</b>' : chk.ok ? '<b class="ho-mark up">' + svg('plus') + '</b>' : '';
  const say = n ? n + '点が届いた' : chk.ok ? (lv ? '強化できる' : '設置できる') : lv ? '' : '未設置';
  return '<button type="button" class="ho-mod' + (on ? ' on' : '') + (lv ? '' : ' unbuilt') + '" role="tab" aria-selected="' + on + '" data-act="mod" data-id="' + id + '">' +
    '<span class="ho-mod-ic">' + svg(m.icon) + '</span><span class="ho-mod-tx' + (say ? ' say' : '') + '"><b>' + ph(m.name) + '</b>' + pipsHTML(lv) + '<small' + (n || chk.ok ? ' class="good"' : '') + '>' + say + '</small></span>' + mark + '</button>';
}

async function upgradeFlow(p, id, ctx) {
  const chk = safe(() => upgradeCheck(p, id), null);
  if (!chk) return;
  if (!chk.ok) { App.sfx('ui_error'); if (chk.msg) App.toast(chk.msg, 'warn'); return; }
  const m = MODULES[id];
  const costs = [fmt(chk.next.cr) + ' CR'].concat((chk.next.items || []).map(([iid, n]) => def(iid).name + ' ×' + n)).join('・');
  App.sfx('ui_click');
  const ok = await App.confirm((chk.lv ? m.name + 'を Lv ' + (chk.lv + 1) + ' に強化しますか？' : m.name + 'を設置しますか？') +
    '\n' + costs + ' を使います。\n効果：' + effectText(p, id, chk.lv + 1), chk.lv ? '強化する' : '設置する', 'やめる');
  if (!ok || G.profile !== p) return;           // cancelled, or the save was replaced while the dialog was open
  const r = safe(() => upgrade(p, id), { ok: false, msg: '' });
  if (r.ok) { App.sfx('ui.craft'); App.sfx('ui_task', { delay: 0.6 }); App.haptic('pickup'); App.save(); App.toast(r.msg, 'good'); }
  else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
  ctx.header(); ctx.rerender();
}

export const HideoutPane = {
  /** The hub was entered: what came in or can be built stands first again. */
  visit() { resetHideout(); },
  /** A link from the card of an item: { id } of a module, a recipe, or the net. */
  open(o) {
    const r = RECIPES.find((x) => x.id === o.id);
    view.kind = view.stock = 'all';
    view.found = r ? r.id : null;
    view.mod = r ? 'bench' : MODULES[o.id] ? o.id : 'net';
  },
  render(el) {
    const p = G.profile;
    if (!p) return;
    if (!view.mod) view.mod = firstModule(p);
    setHTML(el, '<div class="ho">' +
      '<div class="ho-mods" role="tablist" aria-label="設備" data-sk="ho-mods">' + MODULE_IDS.map((id) => safe(() => modTile(p, id, id === view.mod), '')).join('') + '</div>' +
      '<div class="ho-main scroll" data-sk="ho-' + view.mod + '">' + (MODULE_IDS.some((id) => moduleLevel(p, id)) ? '' : hintHTML('hideout', ph('持ち帰った|ガラクタで|設備を整える。|一度設置すれば|ずっと使える'))) + safe(() => moduleCard(p, view.mod), '') + '</div>' +
      '</div>');
    const on = el.querySelector('.ho-mod.on');
    if (on) reveal(on, 'nearest');             // a short screen cannot show all six: the chosen one stays in view
    const f = view.found && el.querySelector('.ho-rc.found');
    if (f) { reveal(f, 'center'); view.found = null; }
  },
  click(act, btn, ctx) {
    const p = G.profile;
    if (!p) return;
    switch (act) {
      case 'hint': App.sfx('ui_click'); hintRead(btn); return;
      case 'mod': if (view.mod !== btn.dataset.id) { view.mod = btn.dataset.id; App.sfx('ui.tab'); ctx.rerender(); } return;
      case 'item': App.sfx('ui_click'); itemCard(btn.dataset.id, ctx); return;
      case 'up': upgradeFlow(p, btn.dataset.id, ctx); return;
      case 'next': reveal(btn.closest('.ho-card').querySelector('.ho-next'), 'start'); return;
      case 'kind': case 'stock': case 'clear': {
        if (act === 'clear') view.kind = view.stock = 'all';
        else if (Object.hasOwn(act === 'kind' ? KINDS : STOCK, btn.dataset.v)) view[act] = btn.dataset.v;
        else return;
        const pane = btn.closest('.hub-pane');
        App.sfx('ui.tab'); ctx.rerender();
        const menu = pane?.querySelector('.ho-work');
        if (menu) {
          menu.scrollIntoView({ block: 'start', behavior: 'instant' });
          menu.querySelector('[data-act="' + (act === 'clear' ? 'kind' : act) + '"][aria-pressed="true"]')?.focus({ preventScroll: true });
        }
        return;
      }
      case 'craft': {
        const r = safe(() => craft(p, btn.dataset.id), { ok: false, msg: '' });
        if (r.ok) { App.sfx('ui.craft'); App.save(); App.toast(r.msg, 'good'); }
        else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
        ctx.header(); ctx.rerender();
        return;
      }
      case 'salvage': App.sfx('ui_click'); openSalvage(ctx); return;
      case 'take': {
        const it = trayOf(p).find((x) => x.u === btn.dataset.u), r = safe(() => collect(p, btn.dataset.u), { ok: false, msg: '' });
        if (r.ok) { App.sfx('pickup', { kind: itemSoundOf(def(it)) }); App.haptic('pickup'); App.save(); App.toast(r.msg, 'good'); }
        else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
        ctx.header(); ctx.rerender();
        return;
      }
      case 'takeall': {
        const r = safe(() => collectAll(p), { ok: false, msg: '' });
        if (r.ok) { App.sfx('pickup', { kind: 'cloth' }); App.haptic('pickup'); App.save(); App.toast(r.msg, r.left ? 'warn' : 'good'); }
        else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
        ctx.header(); ctx.rerender();
      }
    }
  },
};
