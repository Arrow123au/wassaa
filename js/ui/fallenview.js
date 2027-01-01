// A fallen enemy laid out as he was: what he has on in the slots of a figure, beside or below it his pockets, his rig and his bag with
// their real cells. What he wears is in plain sight, the bags are shut until the hands have been in them (js/raid/frisk.js). The goods
// stay in the flat grid of the raid; this is a picture of it, like the list (lootview.js), and its elements serve tap, drag and ring.
import { def, itemSize, magOf } from '../game/itemutil.js';
import { SLOT_NAMES } from '../game/profile.js';
import { LOOSE, current, spotOf, stepTime, unseenIn } from '../raid/frisk.js';
import { isGear } from './invcard.js';
import { SCALE_X, cellBar, gridSig, h, itemEl, paintItem, setIcon, svg } from './invgrid.js';
import { rarOf } from './invlist.js';
import { gradeBadge } from './itemfacts.js';
import { LootView, arrow, at4, esc, letters, setPic, strength, widthOf } from './lootview.js';

const GAP = 6, HEAD = 21, WIDE = 116, SIGN = 140;      // px; from WIDE on a slot has room for a name beside the picture, from SIGN on for the i as well
const SHORT = { helmet: '頭', aux: '補助', armor: '胴', primary: 'メイン', secondary: 'サブ' };
const LABEL = { helmet: SLOT_NAMES.helmet, aux: SLOT_NAMES.aux, armor: SLOT_NAMES.armor, primary: SLOT_NAMES.primary, secondary: SLOT_NAMES.secondary };
const BAG = { pockets: 'ポケット', rig: 'リグ', backpack: 'バッグ', [LOOSE]: 'そのほか' };

export class FallenView extends LootView {
  /** sil: slot -> id of the thing whose outline fills the empty slot. */
  constructor(s, sil) {
    super(s);
    this.sil = sil; this.body = null; this.back = null; this.backSig = ''; this.cells = []; this.tickSeen = -1;
  }

  /** Show the grid of a fallen enemy; b: bodyOf(g). */
  setBody(g, b) {
    this.turnTo('fallen');
    if (this.real !== g || !this.back) {
      for (const q of this.cells) q.remove();
      for (const [, el] of this.map) el.remove();
      this.map.clear(); this.spare = []; this.cells = []; this.backSig = '';
      if (!this.back) { this.back = h('div', 'fa-back'); this.gridEl.prepend(this.back); }
    }
    this.real = g; this.body = b; this.corpse = true;
    this.grid = { w: g.w, h: g.h, items: [], sections: [] };
    this.el.hidden = false;
  }
  turnTo(list) { if (this.listing !== list) { this.back = null; this.backSig = ''; this.cells = []; this.body = null; } super.turnTo(list); }

  /** Has the search gone on since the last picture? (a bag was opened, the hands went to another one) */
  stale(c) { return c.kind === 'fallen' && this.tickSeen !== c.tick; }

  render() {
    if (this.listing !== 'fallen' || !this.real) { const c = this.real && this.s.containerOf(this.real); if (c?.kind === 'fallen') this.tickSeen = c.tick; super.render(); return; }
    const g = this.real, b = this.body;
    this.vis = Math.min(this.s.visibleCount(g), g.items.length);
    this.tickSeen = b.tick;
    const plan = this.plan();
    this.grid.items = plan.items;
    this.paintBack(plan);
    this.paintThings(plan);
    this.gridEl.style.height = plan.h + 'px';
    this.sourceSig = this.sig = gridSig(g, Infinity);
  }

  // ---------------------------------------------------------------- where everything stands
  plan() {
    const s = this.s, b = this.body, g = this.real, pane = this.el.parentElement;
    const W = Math.max(240, (pane && pane.clientWidth || 320) - 1), roomy = s.root.classList.contains('roomy') || s.root.classList.contains('tall');
    const two = W >= 420, doll = two ? Math.round(Math.min(roomy ? 320 : 230, Math.max(150, W * (roomy ? 0.4 : 0.34)))) : W;
    const out = { slots: [], bags: [], items: [], shut: [], h: 0, roomy };
    const known = new Set(g.items.slice(0, this.vis).map((e) => e.it)), here = new Set(g.items.map((e) => e.it));
    const slot = (k, x, y, w, hh) => {
      const it = here.has(b.worn[k]) ? b.worn[k] : null;
      out.slots.push({ k, x, y, w, h: hh, it });
      if (it) out.items.push({ it, x, y, w, h: hh, worn: k });
    };
    // the figure: on a phone held upright both guns in one row above head, mouth and chest; else a column with the guns below
    let y = 0;
    if (two) {
      const q = Math.floor((doll - 2 * GAP) / 3), qh = Math.min(roomy ? 84 : 66, Math.max(50, q)), gh = roomy ? 92 : s.low ? 62 : 70;
      ['helmet', 'aux', 'armor'].forEach((k, i) => slot(k, i * (q + GAP), y, q, qh));
      y += qh + GAP;
      slot('primary', 0, y, doll, gh); y += gh + GAP;
      slot('secondary', 0, y, doll, Math.round(gh * 0.88)); y += Math.round(gh * 0.88);
    } else if (s.low || W < 330) {      // the smallest phones: one row for everything, so that his bags are in sight
      const t = Math.max(40, Math.floor((W - 4 * 5) * 0.14)), guns = W - 3 * t - 4 * 5, a = Math.round(guns * 0.55);
      slot('primary', 0, y, a, 52); slot('secondary', a + 5, y, guns - a, 52);
      ['helmet', 'aux', 'armor'].forEach((k, i) => slot(k, guns + 10 + i * (t + 5), y, t, 52));
      y += 52;
    } else {
      const a = Math.round((W - GAP) * 0.58), t = Math.floor((W - 2 * GAP) / 3);
      slot('primary', 0, y, a, 62); slot('secondary', a + GAP, y, W - a - GAP, 62);
      y += 62 + GAP;
      ['helmet', 'aux', 'armor'].forEach((k, i) => slot(k, i * (t + GAP), y, i === 2 ? W - 2 * (t + GAP) : t, 48));
      y += 48;
    }
    out.h = y;
    // his bags, each with its own sign at the left and its cells at the right of it
    const x0 = two ? doll + 14 : 0, aw = W - x0;
    const bags = b.bags.filter((q) => q.key !== LOOSE || q.h > 0 && g.items.some((e) => b.spots.get(e.it)?.bag === LOOSE) || this.added(known));
    const spots = new Map(g.items.map((e) => [e.it, out.slots.some((q) => q.it === e.it) || e.it === b.worn.rig || e.it === b.worn.backpack ? null : spotOf(b, e.it)]));
    const side = two && !roomy ? 48 : roomy ? 68 : 54, cols = Math.max(4, ...bags.map((q) => q.w));
    const c = Math.max(24, Math.min(s.cell, roomy ? 56 : 48, Math.floor((aw - side - GAP - 2) / cols)));
    this.bagCell = c;
    const now = current(b);
    y = two ? 0 : y + (s.low ? 8 : 12);
    for (const bag of bags) {
      const gx = x0 + side + GAP, pockets = bag.key === 'pockets';
      const e = { bag, x: x0, y, gx, side, c, now: bag === now, w: bag.w * c, h: bag.h * c, worn: here.has(bag.it) ? bag.it : null, closed: !bag.open && bag.key !== LOOSE };
      e.left = unseenIn(b, bag).length;
      e.n = g.items.filter((q) => known.has(q.it) && spots.get(q.it)?.bag === bag.key).length;
      e.gy = pockets ? y : y + HEAD;
      if (e.worn) out.items.push({ it: e.worn, x: x0, y: e.gy, w: side, h: Math.min(Math.round(side * 1.15), Math.max(e.h, 44)), worn: bag.key });
      out.bags.push(e);
      if (!e.closed) for (const q of g.items) {
        const at = spots.get(q.it);
        if (!at || at.bag !== bag.key) continue;
        const [w, hh] = itemSize(q.it), box = { it: q.it, x: gx + 1 + at.x * c + 1, y: e.gy + 1 + at.y * c + 1, w: w * c - 2, h: hh * c - 2, cw: w };
        if (known.has(q.it)) out.items.push(box); else out.shut.push({ ...box, it: null, cur: false, of: q.it });
      }
      y = e.gy + Math.max(e.h + 2, e.worn ? Math.min(Math.round(side * 1.15), Math.max(e.h, 44)) : 0) + (two ? 9 : 10);
    }
    for (const k of ['rig', 'backpack']) if (!b.bags.some((q) => q.key === k)) { out.bags.push({ none: k, x: x0, y, w: aw }); y += 24; }
    const cur = now && now.open && g.items[this.vis];
    if (cur) for (const q of out.shut) if (q.of === cur.it) q.cur = true;
    out.h = Math.max(out.h, y - 4);
    return out;
  }
  added(known) { const b = this.body, on = new Set(Object.values(b.worn)); for (const it of known) if (!on.has(it) && !b.spots.has(it)) return true; return false; }

  // ---------------------------------------------------------------- slots, bags and their lids
  paintBack(plan) {
    const px = (e, w = e.w, hh = e.h) => 'style="left:' + e.x + 'px;top:' + e.y + 'px;width:' + w + 'px;height:' + hh + 'px"';
    let t = '';
    for (const q of plan.slots) t += '<div class="fa-slot' + (q.it ? ' full' : '') + '" ' + px(q) + '>' + (q.it ? '' : '<img alt="" draggable="false" data-k="' + q.k + '"><span>' + (q.w < 96 ? SHORT : LABEL)[q.k] + '</span>') + '</div>';
    for (const e of plan.bags) {
      if (e.none) { t += '<div class="fa-h none" style="left:' + e.x + 'px;top:' + e.y + 'px;width:' + e.w + 'px"><b>' + BAG[e.none] + '</b><span>なし</span></div>'; continue; }
      const { bag } = e, state = e.closed ? (!e.now ? '未調査' : bag.key === 'pockets' ? '調査中' : '開けている') : e.now ? '調査中' : e.left ? '途中' : e.n ? e.n + '点' : '空';
      if (bag.key === 'pockets') t += '<div class="fa-p" style="left:' + e.x + 'px;top:' + e.gy + 'px;width:' + e.side + 'px;height:' + Math.max(e.h, 30) + 'px"><b>ポケット</b><span>' + (e.closed && !e.now ? '' : state) + '</span></div>';
      else {
        const d = bag.it && def(bag.it), wide = Math.max(e.side + GAP + e.w + 2, 150), room = wide - widthOf(state, 12) - 16;
        const name = !d ? BAG[bag.key] : letters(d.name, room, [12.5]) ? d.name : d.short || BAG[bag.key];
        t += '<div class="fa-h" style="left:' + e.x + 'px;top:' + e.y + 'px;width:' + wide + 'px"><b>' + esc(name) + '</b><span>' + state + '</span></div>';
        if (bag.it && !e.worn) t += '<div class="fa-slot" style="left:' + e.x + 'px;top:' + e.gy + 'px;width:' + e.side + 'px;height:' + Math.min(Math.round(e.side * 1.15), Math.max(e.h, 44)) + 'px"><img alt="" draggable="false" data-k="' + bag.key + '"></div>';
      }
      if (e.closed) {
        const word = e.now ? '開けている…' : e.w < 190 ? '先に調べる' : 'ここを先に調べる';
        t += '<button type="button" class="fa-lid' + (e.now ? ' cur' : '') + '" data-a="frisk" data-k="' + bag.key + '" aria-label="' + BAG[bag.key] + 'を先に調べる" style="left:' + e.gx + 'px;top:' + e.gy + 'px;width:' + (e.w + 2) + 'px;height:' + (e.h + 2) + 'px"><i class="iq-sw"></i><span>' + (e.w < 120 ? '' : svg('search')) + word + '</span></button>';
      } else t += '<div class="fa-g" style="left:' + e.gx + 'px;top:' + e.gy + 'px;width:' + e.w + 'px;height:' + e.h + 'px;background-size:' + e.c + 'px ' + e.c + 'px"></div>';
    }
    if (t !== this.backSig) {
      const had = document.activeElement, k = this.back.contains(had) ? had.dataset.k : '';
      this.backSig = t; this.back.innerHTML = t;
      for (const img of this.back.querySelectorAll('img[data-k]')) setIcon(img, def(this.sil[img.dataset.k]), 0, this.s.iconCell);
      if (k) { const q = this.back.querySelector('[data-k="' + k + '"].fa-lid'); if (q) q.focus({ preventScroll: true }); }
    }
    const lid = this.back.querySelector('.fa-lid.cur');
    this.searchEl = lid; this.sweepQ = -1;
    if (lid) lid._sw = lid.firstElementChild;
    this.need = stepTime(this.body) / this.s.searchSpeed();
  }

  // ---------------------------------------------------------------- the things
  paintThings(plan) {
    const gen = ++this.gen, box = this.gridEl, at = { cell: this.bagCell, iconCell: this.s.iconCell };
    for (const e of plan.items) {
      let el = this.map.get(e.it);
      if (el && !!el._tx !== !!e.worn) { el.remove(); this.map.delete(e.it); el = null; }      // from his shoulder into … (another kind of element)
      if (!el) {
        el = e.worn ? this.make() : box.appendChild(itemEl());
        el._it = e.it; el._view = this; el._sig = '';
        this.map.set(e.it, el);
        if (!e.worn && this.came) el.classList.add('came');
      }
      el._gen = gen;
      at4(el, e);
      const look = this.s.lookOf(e.it, this);
      if (e.worn) this.paintWorn(el, e, look, plan.roomy); else paintItem(el, e.it, at, e.cw, look);
    }
    for (const [it, el] of this.map) if (el._gen !== gen) { this.map.delete(it); el.remove(); }
    while (this.cells.length < plan.shut.length) {
      const q = h('div', 'iq'); q.appendChild(h('span', 'iq-q', '?')); q._sw = h('i', 'iq-sw'); q.appendChild(q._sw);
      this.cells.push(box.appendChild(q));
    }
    this.cells.forEach((q, i) => {
      const e = plan.shut[i];
      q.hidden = !e;
      if (!e) return;
      at4(q, e);
      q.classList.toggle('cur', e.cur);
      if (e.cur) { this.searchEl = q; this.sweepQ = -1; } else q._sw.style.transform = SCALE_X[0];
    });
    // the ring and a screen reader go through them in the order they are read
    let last = this.hl;
    for (const e of plan.items) { const el = this.map.get(e.it); if (last.nextSibling !== el) last.after(el); last = el; }
  }

  /** What he wears, in its slot: the picture, how good it is, and whether that beats the player's own. */
  paintWorn(el, e, o, roomy) {
    const s = this.s, { it } = e, d = def(it), f = strength(s, it, d), gun = d.type === 'weapon', bag = d.type === 'rig' || d.type === 'backpack';
    setPic(el, d, s.iconCell);
    const cls = 'ii r' + rarOf(d) + ' fa-w' + (gun ? ' gun' : e.w >= WIDE && !bag ? ' wide' + (e.w < SIGN ? ' slim' : '') : '') + o.cls;
    if (el._cls !== cls) { el._cls = cls; el.className = cls; }
    const bar = cellBar(it, d);
    el._w0.hidden = !bar;
    if (bar) {
      el._w0.className = 'ii-w' + (bar[0] < 0.15 ? ' bad' : bar[0] < 0.4 ? ' low' : '');
      el._w0.style.setProperty('--p', bar[0].toFixed(3)); el._w0.style.setProperty('--m', bar[1].toFixed(3));
    }
    const wide = e.w >= (gun ? 70 : WIDE), sizes = roomy ? [14, 13, 12] : [12.5, 12, 11.5], left = e.w - (gun ? 32 : e.w < SIGN ? 54 : 76);
    const px = wide ? letters(d.name, left, sizes) : 0, name = px ? d.name : d.short || d.name, fits = wide && letters(name, left, [sizes[2]]);
    const good = d.tier ? 'クラス' + d.tier : f.main || '', say = widthOf(good, 11.5) <= e.w - (wide ? 68 : 26) ? good : d.tier ? 'C' + d.tier : '';
    const html = (fits || px ? '<b class="fa-n" style="font-size:' + (px || sizes[2]) + 'px">' + esc(name) + '</b>' : '') +
      (gun ? '<span class="fa-d">' + gradeBadge(it) + arrow(f) + (f.fit ? '<i class="il-g fit">' + (e.w > 110 ? esc(f.main) : '') + svg('check') + '</i>' : e.w > 150 ? '<i class="fa-c">' + esc(f.main) + '</i>' : '') + '</span>' + (e.w > 84 ? '<span class="fa-r num">' + (it.ld?.n || 0) + '/' + magOf(it) + '</span>' : '')
        : '<span class="fa-d">' + (bag ? '' : '<i class="fa-c">' + esc(say) + '</i>') + arrow(f) + '</span>');
    if (el._sig === html) return;
    el._sig = html; el._tx.innerHTML = html;
    el.setAttribute('aria-label', d.name);
    el.setAttribute('aria-description', [LABEL[e.worn] || BAG[e.worn], f.main, f.sub, isGear(d) && f.mark ? (f.mark > 0 ? 'いまの物より良い' : 'いまの物より劣る') : ''].filter(Boolean).join('、'));
  }
}
