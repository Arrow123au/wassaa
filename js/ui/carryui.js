// Choose individual pieces, including two copies of the same kind. The list follows the
// current stash filter. On the return trip let the player see where each item is carried.
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { carrySelection, carryGrids } from '../game/carry.js';
import { def, issuedName } from '../game/itemutil.js';
import { ListView, button, h, setIcon, svg } from './invgrid.js';
import { nm, tx } from './dialog.js';

const names = { stash: '倉庫', pockets: 'ポケット', rig: 'リグ', bp: 'バッグ' };
const route = m => {
  const targets = new Set(m.add.map(d => d.g));
  if (m.next) targets.add(m.next.g);
  return targets.size > 1 ? '複数' : names[[...targets][0].k] || '手持ち';
};

export function carryPane(s) {
  const p = G.profile, chosen = new Set(), el = h('div', 'sp carry'), bar = h('div', 'cy-bar');
  const out = button('fp-b', '倉庫から', 'p-out'), back = button('fp-b', '手持ちから', 'p-back'), all = button('fp-b', '', 'p-all');
  const box = h('div', 'sp-s'), empty = h('p', 'sp-none');
  const foot = h('div', 'cy-foot'), note = h('p', 'fp-n'), go = button('btn primary', '', 'p-send');
  note.setAttribute('aria-live', 'polite');
  bar.append(out, back, all); el.append(bar, box); foot.append(note, go);

  let outward = !!s.shown?.length, rows, preview, anchor = -1;
  const list = new ListView('cy-list', () => {
    const b = button('sr', '', 'p-piece'), check = h('i', 'sr-c'), im = h('img', ''), label = h('span', 'cy-title');
    const where = h('small', ''), title = h('span', 'sr-t'), tag = h('span', 'cy-tag');
    check.innerHTML = svg('check'); im.alt = ''; im.draggable = false;
    label.append(title, where); b.append(check, im, label, tag);
    b.setAttribute('role', 'checkbox');
    return Object.assign(b, { _im: im, _title: title, _where: where, _tag: tag });
  }, (b, r) => {
    const { it, d, where } = r, qty = it.n > 1 ? ' ×' + it.n : '';
    setIcon(b._im, d, it.r || 0, 40);
    b._title.innerHTML = nm(d.name);
    b._where.textContent = where + qty + (it.issued ? ' ・' + issuedName(it) : '');
    mark(b);
  });
  list.scroller = box;
  list.rowH = 64;
  box.append(list.el, empty);
  function mark(b) {
    const { it } = b._row, on = chosen.has(it), m = preview.moves.get(it);
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', String(on));
    b.classList.toggle('stays', on && !m);
    b._tag.textContent = !on ? '' : m ? '→ ' + route(m) : preview.left.get(it) || '確認';
  }
  function total() {
    preview = carrySelection(p, outward, chosen);
    const n = preview.moves.size;
    all.textContent = chosen.size ? '選択解除' : 'すべて';
    all.disabled = !rows.length;
    go.disabled = !n;
    go.textContent = (chosen.size ? n + '点を' : '') + (outward ? '手持ちへ' : '倉庫へ');
    const idle = outward && !s.plain() ? '倉庫で表示中の品から選ぶ' : '装備とセーフポーチはそのまま';
    note.innerHTML = tx(!chosen.size ? idle : chosen.size + '点を選択' + (chosen.size > n ? ' ・ ' + (chosen.size - n) + '点は元の場所に残る' : ' ・ すべて移せる'));
    for (const b of list.els) if (b._row) mark(b);
  }
  function show() {
    anchor = -1; chosen.clear(); box.scrollTop = 0;
    for (const [b, on] of [[out, outward], [back, !outward]]) {
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    }
    const locations = new Map();
    for (const g of outward ? [p.stash] : carryGrids(p)) {
      for (const { it, x, y } of g.items) locations.set(it, (names[g.k] || '手持ち') + '　' + (y + 1) + '行 ' + (x + 1) + '列');
    }
    const items = outward ? (s.shown || []).filter(it => locations.has(it)) : [...locations.keys()];
    rows = items.map(it => ({ it, d: def(it), where: locations.get(it) }));
    empty.hidden = !!rows.length;
    empty.innerHTML = tx(outward ? 'いまの表示に移せる品がない' : 'リグ、ポケット、バッグに品がない');
    total(); list.setRows(rows);
  }
  return {
    kind: 'carry', title: 'まとめて移す', el, foot, shown: show, layout: () => list.render(), scrolled: () => list.scrolled(),
    act(a, b, e) {
      if (p !== G.profile || p.inRaid || s.mode !== 'hub') { s.closePane(); return; }
      if (a === 'out' || a === 'back') {
        if (outward !== (a === 'out')) { outward = !outward; show(); }
      } else if (a === 'piece' && b._row) {
        const pos = b._at, start = e?.shiftKey && anchor >= 0 ? anchor : pos;
        const select = !chosen.has(b._row.it);
        for (let i = Math.min(pos, start); i <= Math.max(pos, start); i++) {
          if (select) chosen.add(rows[i].it); else chosen.delete(rows[i].it);
        }
        anchor = pos; total();
      } else if (a === 'all') {
        if (chosen.size) chosen.clear(); else for (const r of rows) chosen.add(r.it);
        anchor = -1; total();
      } else if (a === 'send' && !go.disabled) {
        const saved = carrySelection(p, outward, chosen, preview);
        if (!saved.saved) {
          s.closePane(); s.syncStash(); s.msg('持ち物が変わった。もう一度選ぶ', 'warn'); return;
        }
        s.closePane();
        for (const g of saved.touched) s.touched.add(g);
        s.changed(); App.sfx('pickup', { kind: 'cloth' });
        const left = saved.left.size;
        s.msg(saved.moves.size + '点を移した' + (left ? '。' + left + '点は元の場所に残った' : ''), left ? 'warn' : 'good', 3.5);
        return;
      }
      App.sfx('ui_click');
    },
  };
}
