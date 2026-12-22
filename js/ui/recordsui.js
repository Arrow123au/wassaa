// 記録 (hub): the radio journal and the numbers of a career.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt, fmtTime } from '../core/util.js';
import { XP } from '../config.js';
import { netWorth } from '../game/profile.js';
import * as TaskData from '../data/tasks.js';
import { signalJournal } from './signals.js';
import { ph } from './dialog.js';
import { setHTML, safe } from './kitui.js';
import { MINATO } from './faceui.js';

const FACTION_NAMES = { ...TaskData.FACTION_NAMES, boss: 'ボス' }; // lifetime totals combine all maps

export const Records = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const s = p.stats || {};
    const k = s.kills || {};
    const raids = s.raids || 0;
    const rate = raids ? Math.round((s.survived || 0) / raids * 100) : 0;
    const worth = safe(() => netWorth(p), p.credits);
    const tile = (label, value, sub = '', cls = '') => '<div class="rc-t' + (cls ? ' ' + cls : '') + '"><span class="rc-l">' + label + '</span><b class="num">' + value + '</b>' + (sub ? '<span class="rc-s">' + sub + '</span>' : '') + '</div>';
    const kmax = Math.max(1, k.stray || 0, k.warden || 0, k.rival || 0, k.boss || 0);
    const krow = (f) => '<div class="rc-k"><span class="rc-kn">' + esc(FACTION_NAMES[f] || f) + '</span><span class="bar"><i data-p="' + ((k[f] || 0) / kmax).toFixed(3) + '"></i></span><b class="num">' + fmt(k[f] || 0) + '</b></div>';
    const ktotal = (k.stray || 0) + (k.warden || 0) + (k.rival || 0) + (k.boss || 0);
    const lr = G.lastResult && G.lastResult.result;
    let last = '';
    if (lr) {
      const st = lr.state === 'extracted' ? ['脱出成功', 'good'] : lr.state === 'dead' ? ['死亡', 'red'] : ['行方不明', ''];
      last = '<section class="panel rc-last"><header class="card-h"><h3>前回の出撃</h3><span class="tag ' + st[1] + '">' + st[0] + '</span></header>' +
        '<p>' + esc([lr.mapName, lr.exName, fmtTime(lr.time || 0), lr.cond].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="num">' + (lr.state === 'extracted' ? '戦利品の価値 ' + fmt(lr.lootValue || 0) + ' CR' : '損失 ' + fmt(lr.lostValue || 0) + ' CR') + ' · ' + fmt(lr.xp || 0) + ' XP</p></section>';
    }
    const lv = p.level || 1;
    const html = '<div class="sg-tabs" role="group" aria-label="記録の種類">' +
      '<button type="button" data-act="logs" aria-pressed="true">無線記録</button>' +
      '<button type="button" data-act="stats" aria-pressed="false">戦績</button></div>' +
      signalJournal(p, MINATO) +
      '<div class="rc" hidden>' +
      '<div class="rc-grid">' +
        tile('出撃', fmt(raids), '回') +
        tile('生還率', raids ? rate + '%' : '—', fmt(s.survived || 0) + ' 回生還', rate >= 50 && raids ? 'good' : '') +
        tile('死亡 KIA', fmt(s.kia || 0), '', s.kia ? 'red' : '') +
        tile('行方不明 MIA', fmt(s.mia || 0)) +
        tile('連続生還', fmt(s.streak || 0), '最高 ' + fmt(s.bestStreak || 0)) +
        tile('戦利品の最高額', fmt(s.bestHaul || 0), 'CR（1回の出撃）') +
        tile('総売上', fmt(s.totalEarned || 0), 'CR') +
        tile('レベル', 'Lv ' + lv, fmt(p.xp || 0) + ' XP' + (XP.levels[lv] ? ' / 次 ' + fmt(XP.levels[lv]) : ' · 最大')) +
        tile('純資産', fmt(worth), ph('CR（倉庫と|装備を含む）'), 'wide') +
      '</div>' +
      '<section class="panel rc-kills"><header class="card-h"><h3>撃破数</h3><b class="num">' + fmt(ktotal) + '</b></header>' +
        ['stray', 'warden', 'rival', 'boss'].map(krow).join('') + '</section>' +
      last +
    '</div>';
    setHTML(el, html);
    el.scrollTop = 0;
  },
  click(act, btn) {
    if (act !== 'logs' && act !== 'stats') return;
    const pane = btn.closest('.hub-pane');
    for (const b of pane.querySelectorAll('.sg-tabs button')) b.setAttribute('aria-pressed', String(b === btn));
    pane.querySelector('.sg-journal').hidden = act !== 'logs';
    pane.querySelector('.rc').hidden = act !== 'stats';
    App.sfx('ui_click');
  },
};
