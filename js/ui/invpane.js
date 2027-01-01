// The small panes of the inventory: what the filter shows, the order of the stash, the sale of many things at once with the
// question what to keep, and what the weight on the back does. Each is { kind, title, el, foot?, act?(name, button), shown?() };
// invui.js puts it on the screen (Session.showPane) and carries out what is decided.
import { SLOTS, sellPrice } from '../game/profile.js';
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { def, itemWeight } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { gunsFor } from './itemfacts.js';
import { SORTS, bulkSale, facets, rarOf, sortKinds } from './invlist.js';
import { isGear } from './invcard.js';
import { ListView, button, fmtKg, fmtN, h, setIcon, svg } from './invgrid.js';
import { loadEffect } from '../raid/actor.js';
import { carryPane } from './carryui.js';
import { ph, tx } from './dialog.js';

// ------------------------------------------------------------------ weight
const pc = (v) => Math.round(v * 100);
/** Weight in words: { level 0 light | 1 slower | 2 cannot run, short (tile), tiny (small tile), word (sentence) }. eff: loadEffect(kg, …) */
export function loadWords(kg, eff) {
  const slow = pc(1 - eff.speed);
  if (eff.heavy) return { level: 2, short: '走れない', tiny: '走れない', word: '重すぎて走れない。歩く速さも' + slow + '%落ちる' };
  if (slow > 0) return { level: 1, short: '速さ −' + slow + '%', tiny: '遅い', word: '歩く速さが' + slow + '%落ち、走ると息が早く切れる' };
  return { level: 0, short: '身軽', tiny: '身軽', word: '重さはまだ足に響かない' };
}
/** What the weight does now, where its limits are, and what weighs the most. */
export function loadPane(s) {
  const { kg } = s.totals(), eff = loadEffect(kg, s.moreLoad(), s.skills().carry), say = loadWords(kg, eff), top = eff.hard * 1.25, el = h('div', 'ld');
  const head = h('div', 'ld-top lv' + say.level), bar = h('div', 'ld-m');
  head.append(h('b', 'num', fmtKg(kg)), h('small', '', 'kg'));
  const p = h('p', ''); p.innerHTML = tx(say.word); head.appendChild(p);
  for (const [k, v] of [['--p', Math.min(1, kg / top)], ['--s', eff.soft / top], ['--h', eff.hard / top]]) bar.style.setProperty(k, v.toFixed(3));
  bar.className += ' lv' + say.level;
  const l1 = h('span', 'm-s', fmtKg(eff.soft).replace('.0', '') + ' kg から遅くなる'), l2 = h('span', 'm-h', fmtKg(eff.hard).replace('.0', '') + ' kg から走れない');
  bar.append(h('i', ''), l1, l2);
  const dl = h('dl', 'icard-st');
  for (const [k, v, cls] of [['歩く速さ', eff.speed < 1 ? '−' + pc(1 - eff.speed) + '%' : '変わらない', eff.speed < 1 ? 'bad' : ''], ['走ると減る息', '+' + pc(eff.drain - 1) + '%', eff.drain > 1.35 ? 'bad' : ''], ['走る', eff.heavy ? 'できない' : 'できる', eff.heavy ? 'bad' : '']]) {
    const e = h('div', cls); e.append(h('dt', '', k), h('dd', '', v)); dl.appendChild(e);
  }
  el.append(head, bar, dl);
  // the heaviest things, contents of bags apart: what to leave behind
  const inv = s.inv, by = new Map();
  if (inv) for (const it of [...SLOTS.map((k) => inv[k]).filter(Boolean), ...allItems(s.carriedGrids(true))]) {
    const w = itemWeight(it) - (it.g ? it.g.items.reduce((n, e) => n + itemWeight(e.it), 0) : 0), k = it.id, r = by.get(k) || { d: def(it), n: 0, w: 0 };
    r.n += it.n || 1; r.w += w; by.set(k, r);
  }
  const rows = [...by.values()].sort((a, b) => b.w - a.w).slice(0, 5);
  if (rows.length) {
    el.appendChild(h('h4', '', '重い物から'));
    const ul = h('ul', 'ld-l');
    for (const r of rows) { const li = h('li', ''), im = h('img', ''); im.alt = ''; setIcon(im, r.d, 0, 40); li.append(im, h('span', '', r.d.name + (r.n > 1 ? ' ×' + r.n : '')), h('b', 'num', fmtKg(r.w) + ' kg')); ul.appendChild(li); }
    el.appendChild(ul);
  }
  return { kind: 'load', title: '重さ', el };
}

// ------------------------------------------------------------------ filters and order
/** All filters with how much they show. */
export function filterPane(s, look) {
  const f = facets(s.stash.items.map((e) => e.it), G.profile), el = h('div', 'fp');
  const block = (title, rows) => {
    if (title) el.appendChild(h('h4', '', title));
    const box = h('div', 'fp-g');
    for (const [k, name, n] of rows) {
      const b = button('fp-b' + (k === look.filter ? ' on' : ''), '', 'p-set');
      b.dataset.f = k; b.disabled = !n;
      b.append(h('span', '', name), h('b', 'num', String(n)));
      box.appendChild(b);
    }
    el.appendChild(box);
  };
  block('', [['all', 'すべて', f.all], ['want', '必要な品', f.want]]);
  block('種類', f.types);
  if (f.types.some((r) => r[0] === 't:weapon' && r[2])) block('銃の強さ', f.guns());
  block('品物の分野', f.cats);
  const p = h('p', 'fp-n'); p.innerHTML = tx('「必要な品」には印を付けた品と、依頼・収集・隠れ家の強化に使う物が並ぶ'); el.appendChild(p);
  return { kind: 'filter', title: '絞り込み', el, act: (a, b) => { if (a === 'set') s.setFilter(b.dataset.f); } };
}
const SORT_SAY = { kind: '銃、弾、部品の順。同じ口径や部位を隣に', strong: '銃は総合の点、弾と防具は性能の高い物から', value: '高い物から', rarity: '珍しい物から', cell: '場所のわりに高い物から' };
export function orderPane(s, look) {
  const el = h('div', 'op');
  const move = button('op-b op-move', '', 'p-carry');
  move.innerHTML = '<b>' + ph('まとめて移す') + '</b><span>' + tx('倉庫と手持ちの間で、選んだ品を移す') + '</span>';
  el.appendChild(move);
  for (const k of Object.keys(SORTS)) {
    const b = button('op-b' + (k === look.sort && !s.plain() ? ' on' : ''), '', 'p-sort'), t = h('span', '');
    b.dataset.k = k; b.disabled = !s.stash?.items.length;
    t.innerHTML = tx(SORT_SAY[k]);
    b.append(h('b', '', SORTS[k]), t);
    el.appendChild(b);
  }
  const p = h('p', 'fp-n'); p.innerHTML = tx(s.plain() ? '倉庫の中身を詰め直す。入りきらないときは元のまま' : '見え方だけが変わり、倉庫の置き場所はそのまま'); el.appendChild(p);
  return { kind: 'order', title: '並べ替えと移動', el, act: (a, b) => {
    if (a === 'sort') s.sortStash(b.dataset.k);
    if (a === 'carry' && s.mode === 'hub') { s.showPane(carryPane(s)); App.sfx('ui.tab'); }
  } };
}

// ------------------------------------------------------------------ sale of many things
const KEEPS = [
  ['rare', '希少な物', (it) => rarOf(def(it)) >= 3],
  ['gear', '銃と装備', (it) => isGear(def(it))],
  ['fits', '手持ちの銃に|合う弾と部品', null],
  ['care', '薬・食料・道具・鍵・お守り', (it) => ['med', 'food', 'tool', 'throw', 'key', 'charm', 'slip'].includes(def(it).type)],
];
/** items: what the stash shows now; name: what that is. What jobs, collections and upgrades ask for never appears (bulkSale). */
export function salePane(s, items, name) {
  const wide = name === '倉庫のすべて', keep = new Set(wide ? ['rare', 'gear', 'fits', 'care'] : ['rare']), off = new Set();
  const guns = s.guns(), cals = new Set(guns.map((g) => def(g).caliber));
  const fits = (it) => { const d = def(it); return d.type === 'ammo' ? cals.has(d.caliber) : d.type === 'part' && gunsFor(it, guns).length > 0; };
  const rule = (k, f) => f || fits;
  const all = bulkSale(G.profile, items), el = h('div', 'sp'), intro = h('p', 'sp-i');
  intro.innerHTML = tx(name + 'から売る。何を残す？');
  const opts = h('div', 'sp-o');
  const list = new ListView('sp-l', () => {
    const b = button('sr', '', 'p-row'), box = h('i', 'sr-c'), im = h('img', ''), t = h('span', 'sr-t'), v = h('b', 'num');
    box.innerHTML = svg('check'); im.alt = ''; im.draggable = false; b.append(box, im, t, v);
    return Object.assign(b, { _im: im, _t: t, _v: v });
  }, (b, r) => {
    const on = !off.has(r.id);
    b.className = 'sr r' + rarOf(r.d) + (on ? ' on' : ''); b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', String(on));
    setIcon(b._im, r.d, 0, 40); b._t.textContent = r.d.name + (r.n > 1 ? ' ×' + r.n : ''); b._v.textContent = fmtN(r.cr) + ' CR';
  });
  const box = h('div', 'sp-s'), none = h('p', 'sp-none', '売る物は残っていない');
  box.append(list.el, none);
  const stay = h('p', 'fp-n'), kept = all.keep.reduce((n, it) => n + (it.n || 1), 0);
  stay.innerHTML = tx('印を付けた品、依頼・収集・強化に使う物、支給品、中身入りのバッグ、霧札と地図、封じ箱、幻級以上、暁のかけらは残る' + (kept ? '（いま' + kept + '点）' : ''));
  el.append(intro, opts, box);
  const foot = h('div', 'sp-f'), go = button('btn primary', '', 'p-go');
  foot.append(stay, go);
  let rows = [], sum = 0, sell = [];
  const pick = () => all.sell.filter((it) => !KEEPS.some(([k, , f]) => keep.has(k) && rule(k, f)(it)));
  const total = () => {
    sell = rows.filter((r) => !off.has(r.id)).flatMap((r) => r.its);
    sum = rows.reduce((n, r) => n + (off.has(r.id) ? 0 : r.cr), 0);
    go.disabled = !sell.length;
    go.replaceChildren(sell.length + '点を売る', h('span', 'num', fmtN(sum) + ' CR'));
  };
  const refresh = () => {
    opts.replaceChildren(...KEEPS.map(([k, label, f]) => {
      const n = all.sell.filter(rule(k, f)).length, b = button('sp-b' + (keep.has(k) ? ' on' : ''), '', 'p-keep');
      b.dataset.k = k; b.disabled = !n; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', String(keep.has(k)));
      b.innerHTML = '<i class="sr-c">' + svg('check') + '</i><span>' + ph(label) + '</span><b class="num">' + n + '</b>';
      return b;
    }));
    const cr = bulkPrices(all);
    rows = sortKinds(pick(), 'value').map((r) => ({ ...r, cr: r.its.reduce((n, it) => n + cr.get(it), 0) })).sort((a, b) => b.cr - a.cr);
    none.hidden = rows.length > 0;
    list.scroller = box;
    list.setRows(rows);
    total();
  };
  return {
    kind: 'sale', title: 'まとめて売る', el, foot,
    shown: refresh,
    scrolled: () => list.scrolled(),
    act: (a, b) => {
      if (a === 'keep') { const k = b.dataset.k; if (keep.has(k)) keep.delete(k); else keep.add(k); App.sfx('ui_click'); refresh(); }
      if (a === 'row') { const r = b._row; if (off.has(r.id)) off.delete(r.id); else off.add(r.id); App.sfx('ui_click'); list.paint(b, r); total(); }
      if (a === 'go' && sell.length) s.sellMany(sell);
    },
  };
}
/** Price of every item of a sale, worked out once. */
function bulkPrices(sale) { return sale.prices || (sale.prices = new Map(sale.sell.map((it) => [it, sellPrice(it, G.profile)]))); }
