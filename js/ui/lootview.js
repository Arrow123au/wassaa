// A readable view of the same inventory used for clicks, drags and gamepad
// actions. Only presentation order changes. The physical grid stays intact.
import { CALIBER_NAMES, TYPE_NAMES } from '../data/items.js';
import { def, issuedName, itemValue, magOf } from '../game/itemutil.js';
import { GridView, fmtN, gridSig, h, paintItem, posItem } from './invgrid.js';
import { sortItems } from './invlist.js';

const ROW = 50, HEAD = 24;
const GROUPS = ['装備中の銃に合う弾', '鍵・貴重品', '手当て・投げ物', 'ほかの弾薬', '武器・装備', 'その他'];
const weapon = (inv, d) => inv.primary && def(inv.primary).caliber === d.caliber ? 1
  : inv.secondary && def(inv.secondary).caliber === d.caliber ? 2 : 0;
const match = (inv, d) => d.type === 'ammo' && weapon(inv, d);

/** Spare stacks only. Leave magazines in the guns, even with an empty bag. */
export function fittingRounds(inv, grid) {
  return grid.items.map(e => e.it).filter(it => match(inv, def(it)))
    .sort((a, b) => weapon(inv, def(a)) - weapon(inv, def(b)) || +!!a.issued - +!!b.issued || b.n - a.n);
}

function group(inv, it) {
  const d = def(it);
  if (match(inv, d)) return 0;
  if (d.type === 'key' || d.rarity >= 6 || d.type === 'valuable') return 1;
  if (['med', 'food', 'throw'].includes(d.type)) return 2;
  if (d.type === 'ammo') return 3;
  if (['weapon', 'armor', 'helmet', 'aux', 'rig', 'backpack', 'part'].includes(d.type)) return 4;
  return 5;
}

/** One line per item, grouped by use. Coordinates in this picture are in
 * pixels so an ammunition stack is as easy to press as a long gun. */
function lines(inv, grid, cols) {
  const groups = GROUPS.map(() => []);
  for (const it of sortItems(grid.items.map(e => e.it))) groups[group(inv, it)].push(it);
  groups[0] = fittingRounds(inv, grid);
  const sections = [], items = [];
  let y = 0;
  for (const [i, list] of groups.entries()) {
    if (!list.length) continue;
    sections.push({ title: GROUPS[i], y, n: list.length, match: !i });
    y += HEAD;
    for (const it of list) { items.push({ it, x: 0, y }); y += ROW; }
  }
  return { w: cols, h: 1, items, sections, height: y };
}

function detail(inv, it, d, compact) {
  if (d.type === 'ammo') {
    const slot = ['', 'メイン', 'サブ'][weapon(inv, d)];
    const text = it.issued ? '支給品' : '貫通' + d.pen;
    return slot ? slot + (compact ? '・' : '用  ・  ') + text : text;
  }
  if (d.type === 'weapon') {
    const n = it.ld?.n || 0;
    return CALIBER_NAMES[d.caliber] + (compact ? ' ' + n : ' ・ ' + n + '/' + magOf(it)) + '発';
  }
  if (it.g) return (compact ? '' : TYPE_NAMES[d.type] + ' ・ ') + it.g.w + '×' + it.g.h + 'マス';
  if (compact && d.tier) return '等級 ' + d.tier;
  if (compact && d.uses > 1) return '残り' + it.q + '回';
  return [TYPE_NAMES[d.type], d.tier ? '等級 ' + d.tier : '', d.uses > 1 ? '残り' + it.q + '回' : ''].filter(Boolean).join(' ・ ');
}

export class LootView extends GridView {
  constructor(s) {
    super(s, 'loot', '');
    this.labels = h('div', 'il-labels');
    this.gridEl.appendChild(this.labels);
  }

  setList(g, cols) { this.setGrid(lines(this.s.inv, g, cols), g); }

  setGrid(g, real = null) {
    super.setGrid(g, real);
    this.sourceSig = real ? gridSig(real, Infinity) : NaN;
    this.gridEl.classList.toggle('il-list', !!g?.sections);
    this.labels.replaceChildren();
    if (!g?.sections) return;
    for (const { title, y, n, match } of g.sections) {
      const label = h('div', 'il-section' + (match ? ' fits' : ''), title);
      label.style.top = y + 'px';
      label.style.height = HEAD + 'px';
      label.appendChild(h('span', '', n + '点'));
      this.labels.appendChild(label);
    }
    if (!g.items.length) this.labels.appendChild(h('div', 'il-section', '残った品はない'));
  }

  render() {
    const g = this.grid;
    if (g?.sections) g.h = Math.max(1, g.height / this.s.cell);
    super.render();
  }

  paint(el, e, size, c) {
    if (!this.grid.sections) { super.paint(el, e, size, c); return; }
    const s = this.s, { it } = e, d = def(it), fits = match(s.inv, d);
    const o = s.lookOf(it, this);
    const width = this.grid.w * c, compact = width < 266;
    const length = [...d.name].reduce((n, ch) => n + (ch.charCodeAt(0) < 128 ? 8 : 14), 0);
    o.lab = length <= width - 70 ? d.name : (d.type === 'ammo' ? CALIBER_NAMES[d.caliber] + ' ' : '') + (d.short || d.name);
    if (compact) o.cls += ' tight';
    if (fits) o.cls += ' fits';
    paintItem(el, it, s, this.grid.w, o);
    posItem(el, 0, e.y, this.grid.w * c, ROW - 2, 1);
    if (!el._line) {
      el._line = h('span', 'il-detail');
      el._qty = h('span', 'il-qty');
      const meta = h('span', 'il-meta');
      meta.append(el._line, el._qty);
      el.appendChild(meta);
    }
    el._line.textContent = detail(s.inv, it, d, compact);
    el._qty.textContent = d.type === 'ammo' ? it.n + '発' : issuedName(it) || fmtN(itemValue(it)) + ' CR';
    el.setAttribute('aria-description', el._line.textContent + '、' + el._qty.textContent);
    el._al = null; // restore the cell description if this row becomes a grid item
  }

  // A merge or a drop into a bag uses the row under the pointer, not the
  // square at the same screen position in the old grid.
  rowAt(y) { return this.grid.items.find(e => y >= e.y && y < e.y + ROW - 2); }
  markRow(e, ok) { super.showHl(0, e.y / this.cell, this.grid.w, (ROW - 2) / this.cell, ok); }
}
