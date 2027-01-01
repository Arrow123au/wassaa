// 記録 (hub): the radio journal, the numbers of a career, 腕前 (skillsui.js), and with them 図鑑 and 収集 (dexui.js).
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { XP } from '../config.js';
import { netWorth } from '../game/profile.js';
import { SETS } from '../game/dex.js';
import * as TaskData from '../data/tasks.js';
import { WCLASS } from '../data/gunsys.js';
import { TRADERS, TRADER_IDS, TRUST } from '../data/traders.js';
import { trustLevel } from '../game/shop.js';
import { diveHTML, diveClick, mountDive, openDive, resetDives } from './diveui.js';
import { signalJournal } from './signals.js';
import { ph } from './dialog.js';
import { lensPieces, storyTitle } from '../game/campaign.js';
import { lensSVG } from './storyui.js';
import { hintRead, setHTML, safe } from './kitui.js';
import { skillCard, skillsHTML } from './skillsui.js';
import { face, MINATO } from './faceui.js';
import { pagesClick, pagesHTML } from './slipui.js';
import { dexClick, dexHTML, dexMount, dexTally, openDex, resetDex, setsHTML, setsMount, setsReady, wallMoved } from './dexui.js';

const FACTION_NAMES = { ...TaskData.FACTION_NAMES, boss: '頭目' }; // lifetime totals combine all maps
const VIEWS = [['logs', '無線記録'], ['stats', '戦績'], ['skills', '腕前'], ['dex', '図鑑'], ['sets', '収集'], ['dive', '調査'], ['pages', '日誌']];
let view = 'logs';
export function resetRecords() { view = 'logs'; resetDex(); resetDives(); }

const tile = (label, value, sub = '', cls = '') => '<div class="rc-t' + (cls ? ' ' + cls : '') + '"><span class="rc-l">' + label + '</span><b class="num">' + value + '</b>' + (sub ? '<span class="rc-s">' + sub + '</span>' : '') + '</div>';
const U = (unit) => '<small>' + unit + '</small>';
const rows = (list) => { const max = Math.max(1, ...list.map((r) => r[1])); return list.map(([name, n, cls]) => '<div class="rc-k' + (cls ? ' ' + cls : '') + '"><span class="rc-kn">' + esc(name) + '</span><span class="bar"><i data-p="' + (n / max).toFixed(3) + '"></i></span><b class="num">' + fmt(n) + '</b></div>').join(''); };
/** 「12時間40分」 */
export const spanText = (s) => { const m = Math.floor((s || 0) / 60), h = Math.floor(m / 60); return h ? h + '時間' + (m % 60 ? m % 60 + '分' : '') : m + '分'; };

export function statsHTML(p) {
  const s = p.stats || {}, k = s.kills || {}, raids = s.raids || 0, rate = raids ? Math.round((s.survived || 0) / raids * 100) : 0;
  const lv = p.level || 1, t = dexTally(p), sets = SETS.filter((x) => p.sets?.[x.id] === true).length, jobs = TaskData.ALL_TASKS.filter((x) => p.tasks?.[x.id]?.state === 'claimed').length;
  const total = Object.values(k).reduce((a, b) => a + b, 0), guns = Object.entries(s.guns || {}).map(([id, n]) => [id === 'throw' ? '投げ物' : id === 'blade' ? '近接用具' : WCLASS[id]?.name || '素手など', n]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const lr = G.lastResult && G.lastResult.result;
  let last = '';
  if (lr) {
    const st = lr.state === 'extracted' ? ['脱出成功', 'good'] : lr.state === 'dead' ? ['死亡', 'red'] : ['行方不明', ''];
    last = '<section class="panel rc-last"><header class="card-h"><h3>前回の出撃</h3><span class="tag ' + st[1] + '">' + st[0] + '</span></header>' +
      '<p>' + ph([lr.mapName, lr.exName, fmtTime(lr.time || 0), lr.cond].filter(Boolean).join(' · ')) + '</p>' +
      '<p class="num">' + ph((lr.state === 'extracted' ? '戦利品の価値 ' + fmt(lr.lootValue || 0) + ' CR' : '損失 ' + fmt(lr.lostValue || 0) + ' CR') + ' · ' + fmt(lr.xp || 0) + ' XP') + '</p></section>';
  }
  const got = (v, label, c, sub) => '<button type="button" class="rc-g' + (v === 'rare' ? ' r6' : '') + '" data-act="to" data-v="' + v + '"><span class="rc-l">' + label + '</span><span class="dx-ct"><b class="num">' + fmt(c[0]) + '</b><small class="num">/' + fmt(c[1]) + '</small></span><span class="bar"><i data-p="' + (c[0] / c[1]).toFixed(3) + '"></i></span>' + (sub ? '<span class="rc-s">' + sub + '</span>' : '') + '</button>';
  const sec = (title, inner, cls = '', line = '') => '<section class="rc-sec"><h3 class="tk-sec">' + title + '</h3><div class="rc-grid' + cls + '">' + inner + '</div>' + line + '</section>';
  const withOthers = (o) => (o && o.raids ? '<p class="rc-best"><span>仲間と出撃 <b class="num">' + fmt(o.raids) + '</b>回</span><span>一緒に脱出 <b class="num">' + fmt(o.out) + '</b>回</span><span>助け起こした <b class="num">' + fmt(o.helped) + '</b>回</span></p>' : '');
  const name = storyTitle(p);
  return '<div class="rc">' +
    '<div class="rc-a">' +
      (name ? '<section class="panel rc-name">' + lensSVG(lensPieces(p), true) + '<div><small>称号</small><h3>' + ph(name) + '</h3><p>' + ph('鴎崎の灯台を、|もう一度ともした') + '</p></div></section>' : '') +
      sec('出撃', tile('出撃', fmt(raids) + U('回'), s.time >= 60 ? '霧の中に' + spanText(s.time) : '') + tile('生還率', raids ? rate + '%' : '—', fmt(s.survived || 0) + '回生還') +
        tile('死亡 KIA', fmt(s.kia || 0) + U('回')) + tile('行方不明 MIA', fmt(s.mia || 0) + U('回')) +
        tile('連続生還', fmt(s.streak || 0) + U('回'), '最長 ' + fmt(s.bestStreak || 0) + '回') + tile('開けた錠', fmt(s.unlocked || 0) + U('か所')), '', withOthers(s.party)) +
      sec('稼ぎ', tile('最高の戦利品', fmt(s.bestHaul || 0) + U('CR'), '1回の出撃で') + tile('総売上', fmt(s.totalEarned || 0) + U('CR')) + tile('純資産', fmt(safe(() => netWorth(p), p.credits)) + U('CR'), '倉庫と装備込み') +
        tile('レベル', fmt(lv), fmt(p.xp || 0) + ' XP' + (XP.levels[lv] ? '' : '・最大')), ' four') +
      sec('集めたもの', got('dex', '図鑑', [t.have, t.of]) + got('sets', '収集', [sets, SETS.length]) + got('rare', '幻の品', t.rar[6], t.rar[7][0] ? '秘宝級 <b class="num">' + t.rar[7].join('/') + '</b>' : '') + got('tasks', '依頼', [jobs, TaskData.ALL_TASKS.length]), ' four') +
    '</div><div class="rc-b">' +
      '<section class="panel rc-kills"><header class="card-h"><h3>撃破数</h3><b class="num">' + fmt(total) + '</b></header>' + rows(['stray', 'warden', 'rival', 'boss'].map((f) => [FACTION_NAMES[f] || f, k[f] || 0, f === 'boss' ? 'boss' : ''])) +
        (s.heads || s.far ? '<p class="rc-best"><span>頭を撃って <b class="num">' + fmt(s.heads || 0) + '</b>人</span><span>最も遠い一発 <b class="num">' + fmt(s.far || 0) + '</b>m</span></p>' : '') + '</section>' +
      (guns.length ? '<section class="panel rc-kills"><header class="card-h"><h3>武器別の撃破</h3></header>' + rows(guns) + '</section>' : '') +
      '<section class="panel rc-trust"><header class="card-h"><h3>信頼</h3></header><ul>' + TRADER_IDS.map((id) => { const n = trustLevel(p, id); return '<li>' + face(id) + '<span>' + esc(TRADERS[id].name) + '</span><span class="tr-pips" role="img" aria-label="信頼 ' + n + '">' + TRUST.map((x, i) => '<i' + (i < n ? ' class="on"' : '') + '></i>').join('') + '</span></li>'; }).join('') + '</ul></section>' +
      last + '</div></div>';
}

export const Records = {
  /** Come here from another screen: { view: 'logs'|'stats'|'skills'|'dex'|'sets'|'dive'|'pages', set, recording, file, area } */
  open(o) {
    view = o.recording ? 'logs' : o.set ? 'sets' : VIEWS.some(([k]) => k === o.view) ? o.view : 'logs';
    if (view === 'dex' || view === 'sets') openDex(o);
    if (view === 'dive') openDive(o);
  },
  render(el) {
    const p = G.profile;
    if (!p) return;
    const ready = safe(() => setsReady(p), 0), stay = el.dataset.view === view;
    el.dataset.view = view;
    const tabs = '<div class="sub rc-tabs" role="tablist" aria-label="記録">' + VIEWS.map(([k, l]) => '<button type="button" role="tab" data-act="' + k + '" aria-selected="' + (view === k) + '">' + l.replace('無線', '無線<wbr>') + (k === 'sets' && ready ? '<span class="n">' + ready + '</span>' : '') + '</button>').join('') + '</div>';
    const body = view === 'pages' ? pagesHTML(p) : view === 'dive' ? diveHTML(p) : view === 'dex' ? dexHTML(p) : view === 'sets' ? setsHTML(p) : view === 'stats' ? statsHTML(p) : view === 'skills' ? skillsHTML(p) : signalJournal(p, MINATO);
    const top = wallMoved();
    if (!stay) el.innerHTML = '';     // another view starts at its top
    setHTML(el, tabs + body, (pane) => { if (view === 'dex') dexMount(pane); });
    if (top) { const w = el.querySelector('.dx-wall'); if (w) { w.scrollTop = 0; el._lists[0]?.update(); } }
    if (!stay) el.scrollTop = 0;
    if (view === 'sets') setsMount(el);
    if (view === 'dive') mountDive(el);
  },
  click(act, btn, ctx, e) {
    if (VIEWS.some(([k]) => k === act)) { if (view !== act) { view = act; App.sfx('ui.tab'); ctx.rerender(); } return; }
    if (act === 'to') {
      const v = btn.dataset.v;
      if (v === 'tasks') { ctx.goTab('tasks'); return; }
      view = v === 'sets' ? 'sets' : 'dex';
      openDex(v === 'rare' ? { rar: 6 } : { type: 'all' });
      App.sfx('ui.tab'); ctx.rerender();
      return;
    }
    if (view === 'skills') { if (act === 'hint') { hintRead(btn); App.sfx('ui_click'); } else if (act === 'skill') { skillCard(G.profile, btn.dataset.id); App.sfx('ui.tab'); } return; }
    if (view === 'pages') pagesClick(act, ctx);
    else if (view === 'dive') diveClick(act, btn, ctx);
    else dexClick(act, btn, ctx, e);
  },
};
