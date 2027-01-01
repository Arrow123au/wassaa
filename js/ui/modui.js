// The workbench: a gun with its sockets around it, the parts that fit from the stash and the bags, and what a part would change,
// before it is put on. One tap fits it, one takes it off. invui.js opens it from the card of a gun, from a part, or when a part
// is dropped on a gun. The first half is pure logic (tests/inv.test.mjs), the second the pane.
import { ITEMS } from '../data/items.js';
import { PART_SLOTS } from '../data/gunsys.js';
import { def, itemWeight, magOf, wear } from '../game/itemutil.js';
import { FIELD_SLOTS, gunDef, partFits, pouchFitIssue, sockets } from '../game/gun.js';
import { factLine, factRows, gunBars, metres } from './itemfacts.js';
import { rarOf } from './invlist.js';
import { gunScore } from '../game/gunscore.js';
import { stepHTML, verdictEl } from './gunface.js';
import { button, fmtKg, h, iconSrc, setIcon, svg } from './invgrid.js';
import { nm, tx } from './dialog.js';

export const FIELD_NO = 'レイド中は替えられない。拠点で付け外しする';

/** The gun as it would be with another part (id) in the socket, or without one (null). The gun itself stays as it is. */
export function withPart(gun, slot, id) {
  const p = { ...(gun.p || {}) };
  if (id) p[slot] = id; else delete p[slot];
  return { ...gun, p };
}
/** How much better `b` is than `a`, in strength, in its finer figures and with a larger magazine: the order of the list. */
export function gain(a, b) {
  const x = gunBars(a), y = gunBars(b);
  return y.reduce((s, r, i) => s + r.p - x[i].p, 0) + 0.06 * (gunScore(b).n - gunScore(a).n) + 0.3 * (magOf(b) / Math.max(1, magOf(a)) - 1) + (gunDef(b).zoom ? 0.05 : 0) - (gunDef(a).zoom ? 0.05 : 0);
}
/** Can this socket be worked on here? '' or the reason why not. */
export const socketWhy = (slot, raid) => (raid && !FIELD_SLOTS.includes(slot) ? FIELD_NO : '');
/**
 * Parts in the grids that fit one socket, a kind once: [{ id, d, it, grid, n, gain }], the best first.
 * it/grid: the piece to take. What sits on the gun is not in the list.
 */
export function partOptions(gun, slot, grids) {
  const by = new Map();
  for (const grid of grids) {
    if (!grid) continue;
    for (const { it } of grid.items) {
      const d = def(it);
      if (d.type !== 'part' || d.slot !== slot) continue;
      const e = by.get(it.id);
      if (e) {
        e.n++;
        if (pouchFitIssue(gun, e.it) && !pouchFitIssue(gun, it)) { e.it = it; e.grid = grid; }   // a gun in the pouch takes only what was brought along
        continue;
      }
      if (partFits(gun, d)) by.set(it.id, { id: it.id, d, it, grid, n: 1, gain: 0 });
    }
  }
  const bare = withPart(gun, slot, null), out = [...by.values()];
  for (const e of out) e.gain = gain(bare, withPart(gun, slot, e.id));
  return out.sort((a, b) => b.gain - a.gain || (b.d.value || 0) - (a.d.value || 0));
}
/** Kinds of parts in the whole game for a socket of this gun. */
export const kindsFor = (gun, slot) => Object.values(ITEMS).filter((d) => d.type === 'part' && d.slot === slot && partFits(gun, d)).length;

/** The numbers a player asks for: [{ k, v (text), n (number), good (1: more is better, -1: less) }] */
export function gunNumbers(it) {
  const g = gunDef(it), kg = itemWeight(it);
  return [
    { k: '装弾', v: magOf(it) + '発', n: magOf(it), good: 1 }, { k: '重さ', v: fmtKg(kg) + ' kg', n: Math.round(kg * 100), good: -1 },
    { k: '銃声', v: metres(g.noise) + ' m', n: metres(g.noise), good: -1 }, { k: '照準', v: g.heat ? '熱' : g.zoom > 1 ? g.zoom + '倍' : '等倍', n: (g.zoom || 1) + (g.heat ? 1 : 0), good: 1 },
  ];
}
/** Before and after: { bars: [{ k, now, then }], nums: [{ k, now, then, tone }] }. `then` is the same as `now` where nothing changes. */
export function compare(now, then) {
  const a = gunBars(now), b = gunBars(then), x = gunNumbers(now), y = gunNumbers(then);
  return {
    bars: a.map((r, i) => ({ k: r.k, now: r.p, then: b[i].p })),
    nums: x.map((r, i) => ({ k: r.k, now: r.v, then: y[i].v, tone: Math.sign(y[i].n - r.n) * r.good })),
  };
}

// ------------------------------------------------------------------ the pane
const TOP = ['inr', 'st', 'brl', 'mz'], LOW = ['stk', 'grp', 'mag', 'tac'];   // around the gun, in the order of the places they point to
// where a socket sits on the picture of a gun (share of its width and height; the muzzle points to the right)
const AT = { mz: [0.965, 0.37], brl: [0.8, 0.38], st: [0.53, 0.2], inr: [0.5, 0.42], tac: [0.73, 0.5], grp: [0.385, 0.7], mag: [0.55, 0.74], stk: [0.1, 0.46] };
const AT_HAND = { mz: [0.94, 0.27], brl: [0.76, 0.27], st: [0.3, 0.14], inr: [0.44, 0.32], tac: [0.78, 0.5], grp: [0.24, 0.62], mag: [0.2, 0.9], stk: [0.07, 0.5] };

export class ModPane {
  /**
   * @param {object} api { raid, leftHanded, grids() (where parts come from), guns() [{ it, where }], fit(gun, part, grid) → {ok, msg},
   *   strip(gun, slot) → {ok, msg}, card(it) }
   * @param {object} gun
   * @param {{ slot?: string, part?: object }} [o] the socket to begin with, or a part to look at
   */
  constructor(api, gun, o = {}) {
    this.api = api; this.gun = gun; this.kind = 'mod'; this.title = '改造';
    this.want = o.part || null;          // kept in mind when the gun is changed: it is what the player came for
    this.slot = o.part ? def(o.part).slot : o.slot || this.firstSlot();
    this.pick = o.part ? o.part.id : null;    // part (id) that is looked at
    this.build();
    this.refresh();
  }
  /** The first socket with something to do: a free one with parts at hand, else one with a better part, else the first. */
  firstSlot() {
    const all = this.slots(), can = all.filter((k) => !socketWhy(k, this.api.raid));
    const has = (k) => partOptions(this.gun, k, this.api.grids()).length;
    return can.find((k) => !(this.gun.p && this.gun.p[k]) && has(k)) || can.find(has) || can[0] || all[0] || 'mz';
  }
  slots() { const s = sockets(this.gun); return Object.keys(PART_SLOTS).filter((k) => s[k]); }

  build() {
    const el = this.el = h('div', 'mod' + (this.api.leftHanded ? ' lefty' : ''));
    const l = h('section', 'mod-l');
    this.head = h('div', 'mod-g');
    this.prev = button('mod-nav', '', 'm-gun'); this.prev.dataset.d = '-1'; this.prev.innerHTML = svg('back'); this.prev.setAttribute('aria-label', '前の銃');
    this.next = button('mod-nav', '', 'm-gun'); this.next.dataset.d = '1'; this.next.innerHTML = svg('next'); this.next.setAttribute('aria-label', '次の銃');
    this.name = h('div', 'mod-n');
    this.head.append(this.prev, this.name, this.next);
    const st = this.stage = h('div', 'mod-st');
    this.lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.lines.setAttribute('class', 'mod-ln'); this.lines.setAttribute('aria-hidden', 'true');
    this.img = h('img', 'mod-img'); this.img.alt = ''; this.img.draggable = false;
    st.append(this.lines, this.img);
    st.dataset.padtabs = '';   // L2 and R2 go from place to place (padnav.js)
    this.tiles = {};
    for (const [row, keys] of [['t', TOP], ['b', LOW]]) keys.forEach((k, i) => {
      const b = button('ms ms-' + row, '', 'm-slot'), im = h('img', 'ms-i');
      b.dataset.k = k; b.style.gridColumn = String(i + 1); im.alt = ''; im.draggable = false;
      const lab = h('span', 'ms-l', PART_SLOTS[k].name), n = h('b', 'ms-n');
      b.append(lab, im, n);
      b._img = im; b._n = n; st.appendChild(b); this.tiles[k] = b;
    });
    this.face = h('div', 'mod-b'); this.nums = h('div', 'mod-v');
    l.append(this.head, st, this.face, this.nums);
    const r = h('section', 'mod-r');
    const rh = h('div', 'mod-h');
    const sp = button('mod-nav', '', 'm-step'); sp.dataset.d = '-1'; sp.innerHTML = svg('back'); sp.setAttribute('aria-label', '前の取付位置');
    const sn = button('mod-nav', '', 'm-step'); sn.dataset.d = '1'; sn.innerHTML = svg('next'); sn.setAttribute('aria-label', '次の取付位置');
    this.sname = h('div', 'mod-sn');
    rh.append(sp, this.sname, sn);
    this.list = h('div', 'mod-list');
    r.append(rh, this.list);
    el.append(l, r);
    el.addEventListener('click', (e) => this.onClick(e));
  }

  onClick(e) {
    const b = e.target.closest('button[data-a]'), row = e.target.closest('.mr');
    if (b) {
      e.stopPropagation();
      const a = b.dataset.a;
      if (a === 'm-slot') this.choose(b.dataset.k);
      else if (a === 'm-step') { const all = this.slots(); this.choose(all[(all.indexOf(this.slot) + Number(b.dataset.d) + all.length) % all.length]); }
      else if (a === 'm-gun') this.turn(Number(b.dataset.d));
      else if (a === 'm-fit') this.fit(b.closest('.mr')._opt);
      else if (a === 'm-strip') this.strip();
      else if (a === 'm-shop') this.api.shop();
      return;
    }
    if (row && row._opt) { this.api.sfx('ui_click'); this.pick = this.pick === row._opt.id ? null : row._opt.id; this.refresh(); }
  }
  /** What the gun would be with this part (null: as it is), without a tap: the ring of the controller has come to it (padplaces.js). */
  look(o) { const id = o ? o.id : null; if (id !== this.pick) { this.pick = id; this.refresh(); } }
  choose(k) { if (!k || k === this.slot) return; this.api.sfx('ui_click'); this.slot = k; this.pick = null; this.refresh(); this.list.scrollTop = 0; }
  /** The next of the guns at hand; a part the player came with stays in view if it fits. */
  turn(d) {
    const all = this.guns(), i = all.findIndex((g) => g.it === this.gun);
    if (all.length < 2) return;
    this.gun = all[(i + d + all.length) % all.length].it;
    const want = this.want && this.still(this.want) && partFits(this.gun, this.want) ? this.want : null;
    if (want) { this.slot = def(want).slot; this.pick = want.id; } else { this.pick = null; if (!this.slots().includes(this.slot)) this.slot = this.firstSlot(); }
    this.api.sfx('ui_click');
    this.refresh(); this.layout();
  }
  still(part) { return this.api.grids().some((g) => g.items.some((e) => e.it === part)); }
  guns() { const all = this.api.guns(); return this.want && this.still(this.want) ? all.filter((g) => partFits(g.it, this.want)) : all; }

  fit(o) {
    const r = this.api.fit(this.gun, o.it, o.grid);
    if (r.ok) { this.pick = null; if (this.want && !this.still(this.want)) this.want = null; this.pulse = this.slot; }
    this.refresh();
  }
  strip() { if (this.api.strip(this.gun, this.slot).ok) this.pick = null; this.refresh(); }

  /** Everything from the current data. */
  refresh() {
    const { gun, api } = this, d = def(gun), grids = api.grids(), all = this.guns(), at = all.findIndex((g) => g.it === gun);
    if (!this.slots().includes(this.slot)) this.slot = this.firstSlot();
    const [now, , max] = wear(gun);
    this.name.innerHTML = '<b class="r' + rarOf(d) + '">' + nm(d.name) + '</b><small>' + [at >= 0 ? all[at].where : '', '状態 ' + Math.round(now / max * 100) + '%', all.length > 1 ? (at + 1) + '/' + all.length : ''].filter(Boolean).join(' · ') + '</small>';
    this.prev.disabled = this.next.disabled = all.length < 2;
    const has = gun.p || {}, opts = partOptions(gun, this.slot, grids), why = socketWhy(this.slot, api.raid);
    const pick = this.pick && opts.find((o) => o.id === this.pick);
    if (!pick) this.pick = null;
    // sockets
    const own = sockets(gun);
    for (const k of Object.keys(this.tiles)) {
      const b = this.tiles[k], id = k === this.slot && pick ? pick.id : has[k], no = !own[k], lock = !no && !!socketWhy(k, api.raid);
      const n = no || lock ? 0 : k === this.slot ? opts.length : partOptions(gun, k, grids).length;
      b.className = 'ms ' + (TOP.includes(k) ? 'ms-t' : 'ms-b') + (k === this.slot ? ' on' : '') + (no ? ' no' : '') + (lock ? ' lock' : '') + (id ? ' has r' + rarOf(def(id)) : '') + (k === this.slot && pick ? ' try' : '');
      b.disabled = no;
      if (id) setIcon(b._img, def(id), 0, 40); else { b._img._want = null; b._img.hidden = true; b._img.removeAttribute('src'); }
      b._n.innerHTML = lock ? svg('lock') : n ? String(n) : '';
      b.setAttribute('aria-label', PART_SLOTS[k].name + '：' + (no ? 'なし' : has[k] ? def(has[k]).name : '空き') + (n ? '、付けられる部品 ' + n + '種' : ''));
    }
    if (this.pulse) { const b = this.tiles[this.pulse]; this.pulse = null; if (b.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ boxShadow: '0 0 0 0 rgba(140,196,154,.9)' }, { boxShadow: '0 0 0 12px rgba(140,196,154,0)' }], { duration: 480, easing: 'ease-out' }); }
    // before and after
    const then = pick ? withPart(gun, this.slot, pick.id) : gun, c = compare(gun, then);
    this.face.replaceChildren(verdictEl(then, { than: pick ? gun : bareGun(gun), plain: true }));
    this.nums.replaceChildren(...c.nums.map((r) => {
      const e = h('span', '', r.k + ' ');
      e.append(h('b', 'num', r.now));
      if (r.then !== r.now) e.append(h('i', '', '›'), h('b', 'num ' + (r.tone > 0 ? 'good' : r.tone < 0 ? 'bad' : ''), r.then));
      return e;
    }));
    // the list
    this.sname.innerHTML = '<b>' + PART_SLOTS[this.slot].name + '</b><small>' + tx(PART_SLOTS[this.slot].hint) + '</small>';
    const rows = [];
    if (has[this.slot]) rows.push(this.row(def(has[this.slot]), null, !why));
    if (why) rows.push(this.note(why, 'lock'));
    else {
      for (const o of opts) rows.push(this.row(o.d, o, true));
      if (!opts.length) rows.push(this.note((has[this.slot] ? 'ほかに合う部品は手元にない。' : '合う部品が手元にない。') + 'この位置に付く部品は' + kindsFor(gun, this.slot) + '種'));
      if (!opts.length && this.api.shop) rows.push(button('btn small mod-shop', 'ヨイチの部品を見る', 'm-shop'));   // at home the bench is no dead end
    }
    this.list.replaceChildren(...rows);
  }
  note(text, sign) { const e = h('p', 'mod-no'); e.innerHTML = (sign ? svg(sign) : '') + '<span>' + tx(text) + '</span>'; return e; }
  /** One part: the fitted one (o = null) or one from the bags. */
  row(d, o, can) {
    const e = h('div', 'mr r' + rarOf(d) + (o ? '' : ' fit') + (o && this.pick === o.id ? ' sel' : '')), ic = h('div', 'mr-i'), im = h('img', '');
    im.alt = ''; im.draggable = false; ic.appendChild(im); setIcon(im, d, 0, 40);
    const t = h('div', 'mr-t'), n = h('div', 'mr-n');
    const without = withPart(this.gun, this.slot, null), step = gunScore(o ? withPart(this.gun, this.slot, o.id) : this.gun).n - gunScore(without).n;
    n.innerHTML = nm(d.name) + (o && o.n > 1 ? '<b class="num"> ×' + o.n + '</b>' : '') + (step ? ' ' + stepHTML(step) : '');
    const fx = h('div', 'mr-f');
    const all = factRows(d).slice(1), few = o && this.pick !== o.id && all.length > 3;
    for (const r of few ? all.slice(0, 3) : all) fx.appendChild(h('span', r.tone || '', r.k + (r.v === 'あり' ? '' : ' ' + r.v)));
    if (few) fx.appendChild(h('span', '', 'ほか' + (all.length - 3)));
    if (!fx.firstChild) fx.appendChild(h('span', '', factLine(d)));
    t.append(n, fx);
    e.append(ic, t);
    if (can) e.appendChild(o ? button('btn mr-go' + (this.pick === o.id ? ' primary' : ''), '付ける', 'm-fit') : button('btn ghost mr-go', '外す', 'm-strip'));
    e._opt = o;
    return e;
  }

  /** Sizes of the picture and the lines to the sockets; after opening, turning the phone and changing the gun. */
  layout() {
    const st = this.stage, W = st.clientWidth, H = st.clientHeight, d = def(this.gun);
    if (!W || !H) return;
    const tile = this.tiles.st.offsetHeight, room = H - tile * 2 - 8, k = Math.min((W - 8) / d.w, room / d.h, 170), w = Math.round(d.w * k), hh = Math.round(d.h * k);
    const x = Math.round((W - w) / 2), y = Math.round((H - hh) / 2), src = iconSrc(d, 0, Math.max(40, Math.ceil(k / 8) * 8));
    if (src) { this.img.src = src; this.img.hidden = false; } else this.img.hidden = true;
    Object.assign(this.img.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' });
    this.lines.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const at = d.slot === 'secondary' ? AT_HAND : AT, own = sockets(this.gun);
    let s = '';
    for (const key of [...TOP, ...LOW]) {
      if (!own[key]) continue;
      const b = this.tiles[key], up = TOP.includes(key), bx = b.offsetLeft + b.offsetWidth / 2, by = up ? b.offsetTop + b.offsetHeight : b.offsetTop, ax = x + at[key][0] * w, ay = y + at[key][1] * hh;
      s += '<path d="M' + bx.toFixed(1) + ' ' + by + 'V' + ((by + (up ? y : y + hh)) / 2).toFixed(1) + 'L' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '"/><circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="2.4"/>';
    }
    this.lines.innerHTML = s;
  }
  destroy() { this.el.remove(); }
}
/** The gun without any part: what the marks on the bars stand for while nothing is looked at. */
const bareGun = (gun) => ({ ...gun, p: undefined });
