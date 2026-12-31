// One sheet, reachable from a shortage or from the drift-net tray. A player must choose
// a specific catch and then approve both costs. Opening it never changes the profile.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def } from '../game/itemutil.js';
import { collect, moduleLevel, stashCount, upgradeNeeds } from '../game/hideout.js';
import { exchangeCatch, salvageChoices, salvageOffers } from '../game/salvage.js';
import { nm, ph, tx } from './dialog.js';
import { itemImg, post, sheet, svg } from './kitui.js';

const pic = (d) => '<span class="sv-pic r' + d.rarity + '">' + itemImg(d, false, '', 52) + '</span>';
const cost = (n) => '<b class="num">' + fmt(n) + ' CR</b>';
const note = (s) => '<p class="sv-note">' + tx(s) + '</p>';
const filters = { all: 'すべて', craft: '作業台', set: '収集' };
const reason = (o) => ph({ set: '収集', craft: '作業台', build: '設備' }[o.kind]) + '　' + nm(o.title);
const change = (k, on) => '<button type="button" data-act="filter" data-k="' + k + '" aria-pressed="' + (on === k) + '">' + ph(filters[k]) + '</button>';

function list(offers, lv, filter, tray) {
  const rows = offers.filter((o) => filter === 'all' || o.kind === filter);
  const item = (o) => {
    const d = def(o.id), locked = lv < o.level, held = tray.some((it) => it.id === o.id);
    return '<button class="sv-row" type="button" data-act="pick" data-id="' + esc(o.id) + '">' +
      pic(d) + '<span class="sv-text"><b>' + nm(d.name) + '</b><small>' + reason(o) + '</small></span>' +
      '<span class="sv-end">' + (held ? '<small>' + ph('網にある') + '</small>' : locked ? '<small>' + svg('lock') + 'Lv ' + o.level + '</small>'
        : cost(o.fee) + (o.left === 1 ? '<small>' + ph('あと1点') + '</small>' : '')) + '</span></button>';
  };
  return '<div class="sv-filters" role="group" aria-label="交換する品の使い道">' +
    Object.keys(filters).map((k) => change(k, filter)).join('') + '</div><div class="scroll sv-body">' +
    (tray.length ? note('漂着物1点とCRを使う。倉庫に足りない品を選ぼう。')
      : note('トレイは空。2分以上の出撃で網にかかった品を、回収前に交換できる。')) +
    (rows.length ? '<div class="sv-list">' + rows.map(item).join('') + '</div>' : '<p class="sv-empty">' + ph('いま交換できる品はない') + '</p>') +
    note('作業台で使う材料と、1点以上集めた収集が対象。網のレベルが上がると、交換できる品が増える。Lv 3 では、収集や設備の強化にあと1点だけ足りない、貴重・伝説級や地区限定の品も交換できる。幻の品は出ない。') + '</div>';
}

function detail(p, offer, lv, chosen) {
  const d = def(offer.id), tray = p.hideout.tray, choices = salvageChoices(p, d.id);
  const needs = upgradeNeeds(p), use = (it) => (needs.get(it.id) || 0) > stashCount(p, it.id);
  const option = (it) => {
    const a = def(it.id);
    return '<button class="sv-row" type="button" data-act="pay" data-u="' + esc(it.u) + '" aria-pressed="' + (chosen === it) + '">' +
      pic(a) + '<span class="sv-text"><b>' + nm(a.name) + '</b>' +
      '<small class="sv-value">' + ph('価値') + ' ' + cost(a.value) + '</small>' +
      (use(it) ? '<small class="sv-warn">' + ph('設備の強化に必要') + '</small>' : '') +
      '</span>' + (chosen === it ? svg('check') : '<span class="sv-circle"></span>') + '</button>';
  };
  if (tray.some((it) => it.id === d.id)) {
    return '<div class="sv-body scroll"><div class="sv-want">' + pic(d) +
      '<span class="sv-text"><small>' + ph('網にある品') + '</small><b>' + nm(d.name) + '</b><small>' + reason(offer) +
      '</small></span></div>' + note('すでに網にある。費用をかけずに回収できる。') +
      '</div><footer class="sv-foot"><button type="button" class="btn primary" data-act="recover">回収する</button></footer>';
  }
  const lock = lv < offer.level, short = p.credits < offer.fee;
  const missing = lock ? '漂着網を Lv ' + offer.level + ' に強化すると交換できる。'
    : !tray.length ? 'トレイは空。2分以上の出撃で網にかかった品を、回収前に交換できる。'
      : !choices.length ? '交換できる漂着物がない。'
        : short ? 'あと ' + fmt(offer.fee - p.credits) + ' CR 必要。' : '';
  const ready = !missing && chosen && choices.includes(chosen);
  const warning = ready && def(chosen).value > d.value ? '<b class="sv-warn">' + ph('渡す品のほうが高価です。') + '</b>' : '';
  const asking = ready ? '「' + def(chosen).name + '」1点と ' + fmt(offer.fee) + ' CR を渡し、「' + d.name + '」1点を受け取りますか？' : '';
  return '<div class="sv-body scroll"><div class="sv-want">' + pic(d) +
    '<span class="sv-text"><small>' + ph('倉庫に届く品') + '</small><b>' + nm(d.name) + '</b><small>' + reason(offer) + '</small></span>' +
    '<span class="sv-end">' + cost(offer.fee) + '</span></div>' +
    (missing ? note(missing) : '<div class="sv-balance"><h4>' + ph('渡す漂着物を1点選ぶ') + '</h4><small>' + ph('所持金') + ' ' + cost(p.credits) + '</small></div><div class="sv-list">' + choices.map(option).join('') + '</div>') +
    '</div>' + (ready ? '<footer class="sv-foot"><p>' + warning + tx(asking) + '</p><button class="btn primary" type="button" data-act="swap">交換する</button></footer>' : '');
}

/** Tapping 戻る restores the list position and category. Errors never spend a catch. */
export async function openSalvage(ctx, id = '') {
  const p = G.profile, lv = moduleLevel(p, 'net');
  if (!lv || p.inRaid) return;
  const offers = salvageOffers(p);
  let pick = offers.find((o) => o.id === id), filter = 'all', chosen = null, top = 0;
  const body = () => '<header class="sv-h">' +
    (pick ? '<button type="button" class="st-x" data-act="list" aria-label="一覧に戻る">' + svg('back') + '</button>' : svg('net')) +
    '<h3>' + ph('漂着物の交換') + '</h3><span class="num">Lv ' + lv + '</span><button type="button" data-close class="st-x" aria-label="閉じる">' + svg('x') +
    '</button></header>' + (pick ? detail(p, pick, lv, chosen) : list(offers, lv, filter, p.hideout.tray));
  const r = await sheet(body(), { cls: 'sv', label: '漂着物の交換', click(b, s) {
    if (G.profile !== p || p.inRaid) { s.close(); return; }
    const act = b.dataset.act, pane = s.root.querySelector('.sv-body');
    let scroll = 0;
    if (act === 'pick') { top = pane.scrollTop; pick = offers.find((o) => o.id === b.dataset.id); chosen = null; }
    else if (act === 'list') { pick = chosen = null; scroll = top; }
    else if (act === 'filter' && Object.hasOwn(filters, b.dataset.k)) filter = b.dataset.k;
    else if (act === 'pay' && pick) {
      const it = salvageChoices(p, pick.id).find((it) => it.u === b.dataset.u);
      chosen = chosen === it ? null : it;
      scroll = pane.scrollTop;
    } else if (act === 'recover' && pick) {
      const it = p.hideout.tray.find((it) => it.id === pick.id);
      if (it) s.close({ id: pick.id, it, offer: pick, recover: true });
      return;
    } else if (act === 'swap' && pick && chosen) {
      s.close({ id: pick.id, it: chosen, offer: pick });
      return;
    } else return;
    App.sfx('ui.tab');
    s.root.innerHTML = body();
    post(s.root);
    s.root.querySelector('.sv-body').scrollTop = scroll;
    const focus = s.root.querySelector('.sv-row[aria-pressed="true"], .sv-filters [aria-pressed="true"]') || s.root;
    focus.focus({ preventScroll: true });
    if (chosen) focus.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } }).done;
  if (!r || G.profile !== p || p.inRaid || !p.hideout.tray.includes(r.it)) return;
  const result = r.recover ? collect(p, r.it.u) : exchangeCatch(p, r.id, r.it.u);
  if (!result.ok) {
    App.sfx('ui_error');
    App.toast(result.code === 'full' ? '倉庫に空きがない' : '状況が変わったため交換できない', 'warn');
    return;
  }
  App.save(); App.sfx(r.recover ? 'pickup' : 'ui_buy'); App.haptic('pickup');
  App.toast(def(r.id).name + 'を倉庫へ', 'good');
  // A material reached through あと1点 normally disappears from that filter. Return to
  // the row the offer named, even when it moved. When browsing the net, stay by the tray.
  ctx.header();
  if (id && id === r.id) {
    if (r.offer.kind !== 'set') ctx.goTab('hideout', { id: r.offer.source });
    else ctx.goTab('records', { view: 'sets', set: r.offer.source });
  } else ctx.rerender();
}
