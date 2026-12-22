// 隠れ家 (hideout) hub pane: one card per module (build / upgrade with have/need costs), the 作業台 recipes and the
// 漂着網 tray. Registered as Panes.hideout by js/ui/screens.js. Logic lives in js/game/hideout.js; every value from
// items/profile goes into HTML through esc().
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def } from '../game/itemutil.js';
import {
  MODULES, MODULE_IDS, RECIPES, HIDEOUT_MAX, moduleLevel, levelData, upgradeCheck, upgrade, craftCheck, craft,
  unlockedRecipes, collect, collectAll, trayCap, readyUpgrades, shortText,
} from '../game/hideout.js';
import { svg, itemImg, itemName, setHTML, safe } from './hubparts.js';
import { tx } from './dialog.js';

/** Tab badge count: items waiting in the tray + modules that can be built or upgraded right now. */
export function hideoutBadge(p) {
  if (!p) return 0;
  const tray = (p.hideout && Array.isArray(p.hideout.tray)) ? p.hideout.tray.length : 0;
  return tray + (safe(() => readyUpgrades(p).length, 0) || 0);
}

function pipsHTML(lv) {
  let h = '<span class="ho-pips" aria-hidden="true">';
  for (let i = 1; i <= HIDEOUT_MAX; i++) h += '<i' + (i <= lv ? ' class="on"' : '') + '></i>';
  return h + '</span>';
}

/** Cost list: required player level, CR, then each item with have/need from the stash (red when short). */
function costHTML(p, need, rows) {
  const lvOk = (p.level || 1) >= need;
  let h = '<ul class="ho-cost">' +
    '<li class="ho-ci ho-req' + (lvOk ? '' : ' short') + '"><span class="ho-ci-ic">' + svg('star') + '</span><span class="ho-ci-n">必要レベル</span><b class="num">Lv ' + need + '</b></li>';
  for (const r of rows) {
    if (r.id === 'cr') {
      h += '<li class="ho-ci ho-cr' + (r.ok ? '' : ' short') + '"><span class="ho-ci-ic">' + svg('coin') + '</span><span class="ho-ci-n">費用' +
        (r.ok ? '' : '<em>あと ' + fmt(r.need - r.have) + '</em>') + '</span><b class="num">' + fmt(r.need) + '<small>CR</small></b></li>';
      continue;
    }
    const d = def(r.id);
    h += '<li class="ho-ci r' + (d.rarity || 1) + (r.ok ? '' : ' short') + '"><span class="ho-ci-ic">' + itemImg(d) + '</span><span class="ho-ci-n">' + itemName(d) + '</span>' +
      '<b class="num">' + Math.min(r.have, 999) + '<small>/' + r.need + '</small></b></li>';
  }
  return h + '</ul>';
}

function recipeHTML(p, r) {
  const c = safe(() => craftCheck(p, r.id), { ok: false, rows: [], msg: '' });
  const out = def(r.out[0]);
  const rows = c.rows.filter((x) => x.id !== 'cr').concat(c.rows.filter((x) => x.id === 'cr')); // materials first, fee last
  const chips = rows.map((x) => {
    if (x.id === 'cr') return '<span class="ho-chip ho-fee' + (x.ok ? '' : ' short') + '"><b class="num">' + fmt(x.need) + '</b><small>CR</small></span>';
    const d = def(x.id);
    return '<span class="ho-chip r' + (d.rarity || 1) + (x.ok ? '' : ' short') + '" title="' + esc(d.name) + '">' + itemImg(d) + '<b class="num">' + Math.min(x.have, 99) + '/' + x.need + '</b></span>';
  }).join('');
  const why = c.ok ? '' : c.code === 'short' ? shortText(c.rows) : c.msg;
  return '<li class="ho-rc' + (c.ok ? '' : ' off') + '" data-rc="' + esc(r.id) + '">' +
    '<div class="ho-rc-out r' + (out.rarity || 1) + '"><span class="ho-rc-ic">' + itemImg(out) + '</span><span class="ho-rc-n">' + esc(out.name) + '<b class="num">×' + r.out[1] + '</b></span></div>' +
    '<div class="ho-rc-in"><span class="ho-rc-l">材料</span>' + chips + '</div>' +
    '<button class="btn small' + (c.ok ? ' primary' : '') + '" type="button" data-act="craft" data-id="' + esc(r.id) + '"' + (c.ok ? '' : ' aria-disabled="true"') + '>作る</button>' +
    (why ? '<p class="ho-rc-why">' + esc(why) + '</p>' : '') +
    '</li>';
}

function benchHTML(p, lv) {
  if (lv <= 0) return '';
  const list = safe(() => unlockedRecipes(p), []) || [];
  const more = RECIPES.filter((r) => r.bench > lv);
  const nextLv = more.length ? Math.min(...more.map((r) => r.bench)) : 0;
  const soon = nextLv ? more.filter((r) => r.bench === nextLv).length : 0;
  return '<section class="ho-sub"><header class="ho-sub-h"><h4>作れる物</h4><span class="ho-sub-s">材料は倉庫から</span></header>' +
    '<ul class="ho-rcs">' + list.map((r) => recipeHTML(p, r)).join('') + '</ul>' +
    (soon ? '<p class="ho-note">' + svg('lock') + '作業台 Lv ' + nextLv + ' で ' + soon + ' 種類増える</p>' : '') +
    '</section>';
}

function trayHTML(p, lv) {
  const tray = (p.hideout && p.hideout.tray) || [];
  if (lv <= 0 && !tray.length) return '';
  const cap = trayCap(p);
  const items = tray.map((it) => {
    const d = def(it);
    return '<li class="ho-ti r' + (d.rarity || 1) + '"><span class="ho-ti-ic">' + itemImg(d) + '</span><span class="ho-ti-n">' + esc(d.name) +
      ((it.n || 1) > 1 ? '<b class="num">×' + it.n + '</b>' : '') + '</span>' +
      '<button class="btn small" type="button" data-act="take" data-u="' + esc(it.u) + '">回収</button></li>';
  }).join('');
  return '<section class="ho-sub ho-trayw"><header class="ho-sub-h"><h4>トレイ</h4><span class="ho-sub-s num">' + tray.length + ' / ' + cap + '</span>' +
    '<button class="btn small ho-all" type="button" data-act="takeall"' + (tray.length ? '' : ' disabled') + '>すべて回収</button></header>' +
    (tray.length ? '<ul class="ho-tray">' + items + '</ul>'
      : '<p class="ho-note">2分以上出撃して戻ると、何かが網にかかっている。</p>') +
    (cap && tray.length >= cap ? '<p class="ho-note warn">' + svg('warn') + 'トレイが満杯。回収するまで何もかからない</p>' : '') +
    '</section>';
}

function moduleCard(p, id) {
  const m = MODULES[id];
  const lv = moduleLevel(p, id);
  const cur = levelData(id, lv);
  const next = levelData(id, lv + 1);
  const chk = safe(() => upgradeCheck(p, id), { ok: false, code: 'none', msg: '', rows: [] });
  let h = '<article class="panel ho-card' + (lv ? '' : ' unbuilt') + (chk.ok ? ' ready' : '') + '" data-mod="' + id + '">' +
    '<header class="ho-h"><span class="ho-ic">' + svg(m.icon) + '</span><div class="ho-t"><h3 class="ho-name">' + esc(m.name) + '</h3>' +
    '<span class="ho-lv num">Lv ' + lv + '<small>/' + HIDEOUT_MAX + '</small></span></div>' + pipsHTML(lv) + '</header>' +
    '<p class="ho-desc">' + tx(m.desc) + '</p>' +
    '<dl class="ho-eff"><div class="ho-er"><dt>現在</dt><dd>' + tx(cur ? cur.effect : '未建設') + '</dd></div>' +
    (next ? '<div class="ho-er nx"><dt>Lv ' + (lv + 1) + '</dt><dd>' + tx(next.effect) + '</dd></div>' : '') + '</dl>';
  if (next) {
    const why = chk.ok ? '' : chk.code === 'level' ? chk.msg : '材料か費用が不足';
    h += costHTML(p, next.minLevel, chk.rows || []) +
      '<div class="ho-act">' + (why ? '<span class="ho-why">' + svg(chk.code === 'level' ? 'lock' : 'warn') + esc(why) + '</span>' : '<span class="ho-why ok">' + svg('check') + '準備完了</span>') +
      '<button class="btn' + (chk.ok ? ' primary' : '') + ' ho-up" type="button" data-act="up" data-id="' + id + '"' + (chk.ok ? '' : ' aria-disabled="true"') + '>' + (lv ? '強化する' : '建てる') + '</button></div>';
  } else {
    h += '<div class="ho-act"><span class="tag good ho-max">' + svg('check') + '最大レベル</span></div>';
  }
  if (id === 'bench') h += benchHTML(p, lv);
  if (id === 'net') h += trayHTML(p, lv);
  return h + '</article>';
}

async function upgradeFlow(p, id, ctx) {
  const chk = safe(() => upgradeCheck(p, id), null);
  if (!chk) return;
  if (!chk.ok) { App.sfx('ui_error'); if (chk.msg) App.toast(chk.msg, 'warn'); return; }
  const m = MODULES[id];
  const costs = [fmt(chk.next.cr) + ' CR'].concat((chk.next.items || []).map(([iid, n]) => def(iid).name + ' ×' + n)).join('・');
  App.sfx('ui_click');
  const ok = await App.confirm((chk.lv ? m.name + 'を Lv ' + (chk.lv + 1) + ' に強化しますか？' : m.name + 'を建てますか？') +
    '\n' + costs + ' を使います。\n効果：' + chk.next.effect, chk.lv ? '強化する' : '建てる', 'やめる');
  if (!ok || G.profile !== p) return;           // cancelled, or the save was replaced while the dialog was open
  const r = safe(() => upgrade(p, id), { ok: false, msg: '' });
  if (r.ok) { App.sfx('ui.craft'); App.sfx('ui_task', { delay: 0.6 }); App.haptic('pickup'); App.save(); App.toast(r.msg, 'good'); }
  else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
  ctx.header(); ctx.rerender();
}

export const HideoutPane = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const html = '<div class="ho">' +
      '<div class="ho-head">' + svg('hideout', 'ho-head-ic') + '<p>一度建てた設備はずっと使える。材料は倉庫の品に限り、装備中の品は消費しない。</p></div>' +
      '<div class="ho-grid">' + MODULE_IDS.map((id) => safe(() => moduleCard(p, id), '')).join('') + '</div>' +
      '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx) {
    const p = G.profile;
    if (!p) return;
    switch (act) {
      case 'up': upgradeFlow(p, btn.dataset.id, ctx); return;
      case 'craft': {
        const r = safe(() => craft(p, btn.dataset.id), { ok: false, msg: '' });
        if (r.ok) { App.sfx('ui.craft'); App.save(); App.toast(r.msg, 'good'); }
        else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
        ctx.header(); ctx.rerender();
        return;
      }
      case 'take': {
        const r = safe(() => collect(p, btn.dataset.u), { ok: false, msg: '' });
        if (r.ok) { App.sfx('pickup'); App.haptic('pickup'); App.save(); App.toast(r.msg, 'good'); }
        else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
        ctx.header(); ctx.rerender();
        return;
      }
      case 'takeall': {
        const r = safe(() => collectAll(p), { ok: false, msg: '' });
        if (r.ok) { App.sfx('pickup'); App.haptic('pickup'); App.save(); App.toast(r.msg, r.left ? 'warn' : 'good'); }
        else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
        ctx.header(); ctx.rerender();
      }
    }
  },
};
