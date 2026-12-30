// Stash-only: preview and one undo while this inventory session is open.
import { App } from '../core/app.js';
import { planTidy } from '../game/tidy.js';
import { h, button } from './invgrid.js';
import { kindRank } from './invlist.js';
import { ph, tx } from './dialog.js';

const modes = {
  space: ['空き優先', '回転して上に詰め、下を空ける'],
  kind: ['種類別', '銃や弾を種類ごとにまとめる'],
  stack: ['束だけ', '位置と向きを保ち、同じ品を重ねる'],
};

function diagram(parent, title) {
  const box = h('div', 'td-figure'), caption = h('span', ''), canvas = h('canvas', '');
  caption.innerHTML = ph(title);
  canvas.setAttribute('aria-hidden', 'true');
  box.append(caption, canvas);
  parent.appendChild(box);
  return canvas;
}

// Same scale on both sides. Trim only the completely empty tail on a nearly empty shelf.
function draw(canvas, cells, w, h, keep, tint) {
  const sx = 24, sy = Math.min(22, Math.floor(400 / h) || 1);
  canvas.width = sx * w;
  canvas.height = sy * h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const gap = Math.min(2, sy * 0.24);
  for (let j = 0; j < h; j++) {
    ctx.fillStyle = j < keep ? '#463a26' : '#22332f';
    for (let i = 0; i < w; i++) ctx.fillRect(i * sx + 1, j * sy + gap / 2, sx - 2, sy - gap);
  }
  for (const e of cells) {
    ctx.fillStyle = e.y < keep ? '#e7b868' : tint;
    ctx.fillRect(e.x * sx + 2, e.y * sy + gap, e.w * sx - 4, e.h * sy - 2 * gap);
  }
}

export function tidyPane(s, look) {
  let mode = s.tidyMode || 'space', keep = s.tidyKeep || 0, plan;
  const el = h('div', 'td'), left = h('div', 'td-left'), right = h('div', 'td-right');
  const pictures = h('div', 'td-pictures'), from = diagram(pictures, '現在');
  pictures.appendChild(h('span', 'td-arrow', '→'));
  const to = diagram(pictures, '整頓後');
  const stats = h('div', 'td-stats'), choice = h('div', 'td-modes'), tip = h('p', 'td-tip');
  stats.setAttribute('aria-live', 'polite');
  left.append(pictures, stats);
  const buttons = Object.entries(modes).map(([key, [title]]) => {
    const b = button('td-mode', '', 'p-mode');
    b.innerHTML = ph(title); b.dataset.mode = key;
    choice.appendChild(b);
    return b;
  });
  buttons[0].dataset.padfirst = '';
  const fixed = h('div', 'td-fixed'), label = h('span', ''), value = h('b', 'td-number');
  label.innerHTML = ph('上から残す');
  value.setAttribute('aria-live', 'polite');
  const minus = button('td-step', '−', 'p-less'), plus = button('td-step', '+', 'p-more');
  minus.setAttribute('aria-label', '残す段を減らす');
  plus.setAttribute('aria-label', '残す段を増やす');
  fixed.append(label, minus, value, plus);
  const note = h('p', 'td-note'), status = h('p', 'td-result');
  status.setAttribute('role', 'status');
  right.append(choice, tip, fixed, note, status);
  el.append(left, right);
  const foot = h('div', 'td-foot'), undo = button('btn', '', 'p-undo'), go = button('btn primary', '', 'p-apply');
  go.innerHTML = ph('整頓する'); undo.innerHTML = ph('元に戻す');
  foot.append(undo, go);
  const previous = s.tidyUndo;
  undo.hidden = !previous?.valid(s.stash);
  const filtered = !s.plain();
  function line(name, a, b, unit) {
    const row = h('div', ''), title = h('span', '');
    title.innerHTML = ph(name);
    row.append(title, h('b', 'num', a), h('span', '', '→'), h('b', 'num', b), h('small', '', unit));
    stats.appendChild(row);
  }
  function update() {
    const g = s.stash;
    if (!g) return;
    keep = Math.max(0, Math.min(keep, g.h - 1));
    minus.disabled = !keep;
    plus.disabled = keep >= g.h - 1;
    value.textContent = keep + '段';
    for (const b of buttons) b.setAttribute('aria-pressed', String(mode === b.dataset.mode));
    tip.innerHTML = tx(modes[mode][1]);
    note.innerHTML = tx(filtered ? (keep ? '金色を残し、倉庫全体を表示' : '倉庫全体を整頓し、全品を表示') :
      keep ? '金色の段は空きも残す' : '手持ちとバッグの中はそのまま');
    plan = planTidy(g, mode, keep, kindRank);
    go.disabled = !plan?.changed;
    stats.replaceChildren();
    if (!plan) { status.innerHTML = tx('置き場所を確かめられない'); return; }
    const { before, after } = plan;
    const height = Math.min(g.h, Math.max(10, keep + 2, g.h - Math.min(before.rows, after.rows) + 1));
    draw(from, plan.from, g.w, height, keep, '#9baea8');
    draw(to, plan.to, g.w, height, keep, '#9dd2b2');
    line('空き', before.free, after.free, 'マス');
    line('下の空き', before.rows, after.rows, '段');
    let msg;
    if (plan.blocked) msg = 'この順では入らない。空き優先を試そう';
    else if (!plan.changed) msg = mode === 'stack' ? '重ねられる品はない' : 'この条件で動かす品はない';
    else if (plan.joined) msg = '重ねて空きが' + (after.free - before.free) + 'マス増える';
    else if (mode === 'stack') msg = '同じ品を重ねて束を満たす';
    else msg = plan.moved + '点の置き場所や向きが変わる';
    status.innerHTML = tx(msg);
  }
  function commit(back) {
    const scroll = s.stashScroll.scrollTop, old = { ...look };
    const done = back ? previous?.restore(s.stash) : plan?.apply(s.stash);
    s.closePane();
    if (!done) {
      s.tidyUndo = null; s.syncStash(); App.sfx('ui_error');
      s.msg('倉庫の中身が変わった。もう一度試そう', 'warn');
      return;
    }
    if (back) Object.assign(look, previous.view);
    else {
      s.tidyMode = mode; s.tidyKeep = keep;
      Object.assign(look, { filter: 'all', list: false, query: '' });
    }
    s.findIn.value = look.query;
    s.touched.add(s.stash);
    s.changed();
    if (!back) s.tidyUndo = { ...done, view: old, scroll };
    s.stashScroll.scrollTop = back ? previous.scroll : 0;
    App.sfx('pickup', { kind: 'cloth' });
    s.msg(back ? '整頓前の配置に戻した' : '整頓した。「整頓」で元に戻せる', 'good', 3.5);
  }
  update();
  return {
    kind: 'tidy', title: '倉庫を整頓', el, foot,
    act(a, b) {
      if (a === 'undo' && !undo.hidden) { commit(true); return; }
      if (a === 'apply' && !go.disabled) { commit(false); return; }
      if (a === 'mode') mode = b.dataset.mode;
      else if (a === 'more') keep++;
      else if (a === 'less') keep--;
      else return;
      update(); App.sfx('ui.tab');
    },
  };
}
