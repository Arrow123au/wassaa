// 依頼 (hub): the jobs, what they pay and what they still need.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { esc, fmt } from '../core/util.js';
import { def } from '../game/itemutil.js';
import { handover, handoverHave, claimTask, taskDef } from '../game/profile.js';
import { ALL_TASKS as TASKS, goalPlace, goalText } from '../data/tasks.js';
import { MAPS } from '../data/maps.js';
import { ph, tx } from './dialog.js';
import { svg, itemImg, setHTML, safe, reveal } from './kitui.js';
import { levelNotice } from './mapui.js';
import { MINATO } from './faceui.js';

const TASK_STATE = { active: ['進行中', ''], done: ['達成', 'good'], claimed: ['完了', ''] };   // a locked card sits in an 未解放 group
const taskFolds = Object.create(null);   // folded groups the player opened (area id or 'claimed'), for this session
const taskArea = (t) => t.goal.map || MAPS.port.id;   // a goal without a map id belongs to the port

function lockText(p, t) {
  const parts = [];
  for (const r of t.requires || []) {
    const s = p.tasks[r];
    if (!s || s.state !== 'claimed') { const rt = safe(() => taskDef(r)); parts.push('「' + ((rt && rt.name) || r) + '」を完了'); }
  }
  if ((t.minLevel || 1) > (p.level || 1)) parts.push('Lv ' + t.minLevel + ' 以上');
  return parts.join('・') || 'まもなく解放';
}

function taskCard(p, t) {
  const s = (p.tasks && p.tasks[t.id]) || { state: 'locked', progress: 0 };
  const n = (t.goal && t.goal.n) || 1;
  const prog = Math.min(n, s.progress || 0);
  const frac = s.state === 'done' || s.state === 'claimed' ? 1 : prog / n;
  const [label, tcls] = TASK_STATE[s.state] || [];
  const rw = t.reward || {};
  const items = (rw.items || []).map(([id, k]) => { const d = def(id); return '<span class="tk-ri r' + (d.rarity || 1) + '" title="' + esc(d.name) + '">' + itemImg(d) + '<b class="num">×' + k + '</b></span>'; }).join('');
  let act = '';
  if (s.state === 'done') act = '<button class="btn primary" type="button" data-act="claim" data-id="' + esc(t.id) + '">受け取る</button>';
  else if (s.state === 'active' && t.goal && t.goal.type === 'handover') {
    const have = handoverHave(p, t);
    act = '<button class="btn" type="button" data-act="hand" data-id="' + esc(t.id) + '"' + (have ? '' : ' disabled') + '>納品<span class="tk-have">所持 ' + have + '点</span></button>';
  } else if (s.state === 'locked') act = '<div class="tk-lock">' + svg('lock') + ph(lockText(p, t)) + '</div>';
  return '<article class="panel tk st-' + esc(s.state) + '" data-task="' + esc(t.id) + '">' +
    '<header class="tk-h"><h4 class="tk-name">' + esc(t.name) + '</h4>' + (label ? '<span class="tag ' + tcls + '">' + label + '</span>' : '') + '</header>' +
    (s.state === 'locked' ? '' : '<p class="tk-desc">' + tx(t.desc) + '</p>') +
    '<div class="tk-goal"><span>' + (goalPlace(t.goal) ? '<small>' + esc(goalPlace(t.goal)) + '</small><wbr>' : '') + ph(goalText(t.goal).replace(/(出撃で|分の|を)(?=.)/g, '$1|')) + '</span>' + (s.state !== 'locked' && (n > 1 || t.goal.type === 'handover') ? '<b class="num">' + fmt(prog) + '/' + fmt(n) + '</b>' : '') + '</div>' +
    (s.state === 'locked' ? '' : '<div class="bar tk-bar"><i data-p="' + frac.toFixed(3) + '"></i></div>') +
    '<div class="tk-foot"><div class="tk-rw"><span class="tk-rw-l">報酬</span>' + (rw.cr ? '<b class="num">+' + fmt(rw.cr) + ' CR</b>' : '') + (rw.xp ? '<b class="num">+' + fmt(rw.xp) + ' XP</b>' : '') + items + '</div>' +
    (act ? '<div class="tk-act">' + act + '</div>' : '') +
    '</div></article>';
}

/** What to do when nothing is active: the level that opens the next job, or a word of thanks after the last one. */
function noTasksText(p, locked) {
  if (!locked.length) return '依頼はすべて片付いた。|大した腕だ。';
  const next = locked.filter((t) => (t.requires || []).every((id) => p.tasks[id]?.state === 'claimed')).map((t) => t.minLevel || 1);
  return 'いま受けられる依頼はない。' + (next.length ? '|Lv ' + Math.min(...next) + ' で次の依頼が開く。' : '');
}

export const Tasks = {
  render(el) {
    const p = G.profile;
    if (!p) return;
    const groups = { done: [], active: [], locked: [], claimed: [] };
    for (const t of TASKS) {
      const st = (p.tasks && p.tasks[t.id] && p.tasks[t.id].state) || 'locked';
      (groups[st] || groups.locked).push(t);
    }
    const cards = (list) => '<div class="tk-grid">' + list.map((t) => taskCard(p, t)).join('') + '</div>';
    const head = (title, n) => '<h3 class="tk-sec">' + title + '<span class="num">' + n + '</span></h3>';
    const sec = (key, title) => groups[key].length ? head(title, groups[key].length) + cards(groups[key]) : '';
    // locked and finished jobs stay folded until the player opens a group
    const fold = (key, title, list, note = '') => '<details class="panel tk-fold"' + (taskFolds[key] ? ' open' : '') + '><summary data-act="fold" data-k="' + key + '">' +
      '<b>' + title + '</b><span class="tk-fold-n"><b class="num">' + list.length + '</b>件</span>' + note + svg('chevron') + '</summary>' + cards(list) + '</details>';
    const areas = Object.values(MAPS).map((m) => {
      const list = groups.locked.filter((t) => taskArea(t) === m.id);
      const shut = (m.minLevel || 1) > p.level;
      return list.length ? fold(m.id, esc(m.name), list, '<span class="tk-fold-s">' + (shut ? svg('lock') + 'Lv ' + m.minLevel + ' で出撃先を解放' : '依頼を進めると解放') + '</span>') : '';
    }).join('');
    const html = '<div class="tks">' +
      '<div class="tks-head"><div class="tr-emb small">' + MINATO + '</div><p>' + ph('依頼はすべてミナトが仲介する。達成した仕事の報酬はここで受け取れ。') + '</p></div>' +
      sec('done', '報酬あり') + sec('active', '進行中') +
      (groups.done.length + groups.active.length ? '' : '<p class="tk-none">' + ph(noTasksText(p, groups.locked)) + '</p>') +
      (areas ? head('未解放', groups.locked.length) + '<div class="tk-folds">' + areas + '</div>' : '') +
      (groups.claimed.length ? '<div class="tk-folds">' + fold('claimed', '完了', groups.claimed) + '</div>' : '') +
      '</div>';
    setHTML(el, html);
  },
  click(act, btn, ctx, e) {
    const p = G.profile;
    if (!p) return;
    const id = btn.dataset.id;
    if (act === 'fold') {
      const d = btn.closest('details');
      if (e) e.preventDefault();          // toggle here so a re-render keeps the group open
      taskFolds[btn.dataset.k] = d.open = !d.open;
      App.sfx('ui_click');
      if (d.open) reveal(d.querySelector('.tk'));
      return;
    }
    if (act === 'hand') {
      const r = safe(() => handover(p, id), { ok: false, msg: '' });
      if (r.ok) { App.sfx(r.done ? 'ui_task' : 'ui_sell'); App.save(); App.toast(r.msg + (r.done ? '。依頼達成' : ''), 'good'); } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
      return;
    }
    if (act === 'claim') {
      const lvBefore = p.level;
      const r = safe(() => claimTask(p, id), { ok: false, msg: '' });
      if (r.ok) {
        App.sfx('ui_task');
        App.save();
        const t = safe(() => taskDef(id));
        App.toast('「' + ((t && t.name) || '') + '」の報酬を受け取った', 'good');
        if (r.levelUps > 0 || p.level > lvBefore) {
          setTimeout(() => App.sfx('levelup'), 380);
          const note = safe(() => levelNotice(lvBefore, p.level), '') || '';
          App.toast('レベル ' + p.level + ' に上がった' + (note ? '。' + note : ''), 'good');
        }
        const news = [];
        for (const u of r.unlocked || []) {
          const nt = safe(() => taskDef(u));
          if (!nt) continue;
          if (p.tasks[u] && p.tasks[u].state === 'done') App.toast('依頼「' + nt.name + '」はもう達成している。報酬を受け取れる', 'good');
          else news.push('「' + nt.name + '」');
        }
        if (news.length) App.toast('新しい依頼' + (news.length > 2 ? ' ' + news.length + '件：' + news.slice(0, 2).join('') + 'ほか' : news.join('')), 'info');
      } else { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); }
      ctx.header(); ctx.rerender();
    }
  },
};

/** Number of tasks whose rewards can be claimed (tab badge). */
export function claimableCount(p) {
  let n = 0;
  if (p && p.tasks) for (const t of TASKS) if (p.tasks[t.id] && p.tasks[t.id].state === 'done') n++;
  return n;
}

/** Forget what the tab remembers for this session only (new profile). */
export function resetTasks() { for (const k in taskFolds) delete taskFolds[k]; }
