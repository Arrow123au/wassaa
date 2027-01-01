// What lies in a box, on the ground or on a fallen enemy, as a list of tiles that can be read at a glance: what was worn stands first
// on large cards, the rest below in a tight grid. Only the picture is arranged anew. The grid of the raid stays as it is, and the same
// elements serve a tap, a drag and the ring of the controller. The list is the second way to look; at first the real cells are shown
// (the GridView underneath), and of a fallen enemy what he wears and his bags (fallenview.js).
import { SEARCH } from '../config.js';
import { CALIBER_NAMES } from '../data/items.js';
import { inDex, isMarked } from '../game/dex.js';
import { G } from '../core/state.js';
import { allowedIn, findSpace, stacksWith } from '../game/inventory.js';
import { def, issuedName, itemSize, itemValue, magOf } from '../game/itemutil.js';
import { isGear, standing, wornLike } from './invcard.js';
import { GridView, SCALE_X, cellBar, fmtN, gridSig, gunMarks, h, setIcon, svg } from './invgrid.js';
import { cellsOf, isValuable, perCell, rarOf, sortItems } from './invlist.js';
import { gunScore, piercing } from '../game/gunscore.js';
import { wasWorn } from '../raid/remains.js';
import { stepTime } from '../raid/frisk.js';
import { factLine, gradeBadge, gunsFor, usesOf } from './itemfacts.js';

const GAP = 6, HEAD = 20;
const SETTLE = 900;      // ms a place stays empty after something was taken: the next tap hits what it was meant for
const WORN = ['weapon', 'armor', 'helmet', 'rig', 'backpack', 'aux'];
const weapon = (inv, d) => inv.primary && def(inv.primary).caliber === d.caliber ? 1
  : inv.secondary && def(inv.secondary).caliber === d.caliber ? 2 : 0;
export const match = (inv, d) => d.type === 'ammo' && weapon(inv, d);

/** Spare stacks only. Leave magazines in the guns, even with an empty bag. */
export function fittingRounds(inv, grid, seen = Infinity) {
  return grid.items.slice(0, seen).map(e => e.it).filter(it => match(inv, def(it)))
    .sort((a, b) => weapon(inv, def(a)) - weapon(inv, def(b)) || +!!a.issued - +!!b.issued || b.n - a.n);
}

/** What 「貴重品」 takes: nobody pays for the rounds an enemy was issued. */
export const dearOnes = (its, corpse) => its.filter(it => isValuable(it) && !(it.issued && corpse));

/** Would one tap take it, or at least a part of the stack? s: the session of the bags. */
export function hasRoom(s, it) {
  const d = def(it);
  if (isGear(d) && s.emptySlotFor(it)) return true;
  return s.carriedGrids(false).some(g => allowedIn(g, it) &&
    ((d.stack && g.items.some(e => stacksWith(e.it, it) && (e.it.n || 1) < d.stack)) || findSpace(g, it)));
}

/** Who asks for it, in two letters. */
const ASKS = { task: '依頼', set: '収集', upgrade: '設備' };
export function askOf(p, id) {
  const u = p && usesOf(p, id).find(x => ASKS[x.kind]);
  return u ? ASKS[u.kind] : p && isMarked(p, id) ? '目印' : '';
}

/** What is of use first: rounds for the guns in hand, what somebody asks for or pays well for, then medicine and throwables. */
function rank(s, it) {
  const d = def(it);
  if (match(s.inv, d)) return 0;
  if (d.type === 'key' || d.rarity >= 5 || s.wanted(it.id)) return 1;
  if (d.type === 'valuable' || isValuable(it)) return 2;
  if (['med', 'food', 'throw', 'tool'].includes(d.type)) return 3;
  return d.type === 'ammo' ? 4 : 5;
}
function byUse(s, its) {
  const r = new Map(its.map(it => [it, rank(s, it)])), fits = fittingRounds(s.inv, { items: its.map(it => ({ it })) });
  return fits.concat(sortItems(its.filter(it => r.get(it))).sort((a, b) => r.get(a) - r.get(b) || (r.get(a) < 3 ? itemValue(b) - itemValue(a) : 0)));
}
const byBody = its => sortItems(its).sort((a, b) => WORN.indexOf(def(a).type) - WORN.indexOf(def(b).type) ||
  (def(b).w * def(b).h) * (def(a).type === 'weapon') - (def(a).w * def(a).h) * (def(a).type === 'weapon'));

/** Px a text needs in letters of `px`: kana and kanji are square, the rest about half as wide. */
export const widthOf = (t, px) => [...String(t)].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 1 : 0.56), 0) * px;
/** The largest letters in which a name keeps to one line of `wide` px; 0: none of them. */
export const letters = (name, wide, sizes) => sizes.find(px => widthOf(name, px) <= wide) || 0;
const script = c => (/[ァ-ヺー]/.test(c) ? 'k' : /[\u3041-\u3096]/.test(c) ? 'h' : /[\u3400-\u9fff々]/.test(c) ? 'j' : 'a');
/** A name in two lines of about the same length, cut where a word ends (`any`: if need be also inside one); '' when that does not fit into `wide` px. */
function halves(name, wide, px, any = false) {
  const c = [...name];
  let best = '', low = Infinity;
  for (let i = 2; i < c.length - 1; i++) {
    const a = script(c[i - 1]), b = script(c[i]);
    if (/[」』）ーァィゥェォッャュョぁぃぅぇぉっゃゅょ・\s]/.test(c[i]) || /[「『（]/.test(c[i - 1])) continue;
    const one = c.slice(0, i).join('').trim(), two = c.slice(i).join(''), u = widthOf(one, px), v = widthOf(two, px);
    if (u > wide || v > wide + 14) continue;                             // the second line may run on below the sign of the card
    const seam = /[・\s]/.test(c[i - 1]) ? -1 : (a === 'h' && b !== 'h') || (a !== b && (a === 'k' || b === 'k' || a === 'a' || b === 'a')) ? 0 : a === 'j' && b === 'j' ? 2.5 : 9;
    if (seam > 8 && !any) continue;
    const cost = Math.abs(u - v) / px + seam;
    if (cost < low) { low = cost; best = esc(one) + '<br>' + esc(two); }
  }
  return best;
}

const room = d => (d.grid ? d.grid[0] * d.grid[1] : 0);
/** One line that says how good it is, one that compares it: { main, sub, mark: 1 better than what is worn, -1 worse, fit: a gun that takes the same rounds }. */
export function strength(s, it, d) {
  const inv = s.inv, worn = isGear(d) ? wornLike(inv, it) : null, w = worn && def(worn);
  const mine = (now, none = 'いまは無し') => (worn ? 'いま ' + now(w) : none);
  const free = isGear(d) && !worn && !!s.emptySlotFor(it), rated = { mark: standing(inv, it, free), free };
  switch (d.type) {
    case 'weapon': return { main: CALIBER_NAMES[d.caliber], fit: [inv.primary, inv.secondary].some(g => g && g !== it && def(g).caliber === d.caliber), sub: (it.ld?.n || 0) + '/' + magOf(it) + '発', ...rated };
    case 'armor': case 'helmet': return { main: 'クラス' + d.tier, sub: mine(x => 'クラス' + x.tier), ...rated };
    case 'rig': case 'backpack': return { main: room(d) + 'マス', sub: mine(x => room(x) + 'マス'), more: d.tier ? 'クラス' + d.tier : '', ...rated };
    case 'aux': return { main: facts(d)[0], sub: worn ? 'いま ' + w.short : 'いまは無し', ...rated };
  }
  if (d.type === 'ammo') return { main: '貫通 ' + d.pen, long: piercing(d) ? '防具' + piercing(d) + 'まで抜く' : '防具に弱い', sub: it.issued ? '支給品' : '威力 ' + (d.pellets > 1 ? d.dmg + '×' + d.pellets : d.dmg), mark: 0 };
  const f = facts(d), left = d.uses > 1 ? '残り' + (it.q ?? d.uses) + '回' : '';
  return { main: f[0] || '', sub: left || f[1] || '', mark: 0 };
}
/** The figures of factLine without the kind of thing and the number of uses. */
function facts(d) {
  const l = factLine(d).split(' · ').filter(t => !/^\d+回$/.test(t));
  return ['med', 'food', 'valuable', 'junk', 'throw', 'tool'].includes(d.type) || l.length < 2 || d.chart ? l : l.slice(1);   // of a chart the map comes first
}

export class LootView extends GridView {
  constructor(s) {
    super(s, 'loot', '');
    this.listing = false;
    this.seq = null;          // the places in order: [{ it, gone }], it: null for what is not searched yet
    this.gaps = []; this.heads = []; this.timer = 0; this.asks = new Map(); this.isNew = new Map();
  }

  /** The pane was opened anew: sort everything again. */
  fresh() { clearTimeout(this.timer); this.timer = 0; this.seq = null; this.asks.clear(); this.isNew.clear(); }

  /** Every view has elements of its own, so a change starts from nothing. list: true, false (the real cells) or 'fallen' (fallenview.js). */
  turnTo(list) {
    if (this.listing === list) return;
    this.listing = list;
    this.fresh();
    this.map.clear(); this.spare = []; this.pool = []; this.gaps = []; this.heads = [];
    this.gridEl.replaceChildren(this.hl);
    this.gridEl.removeAttribute('style');
    this.gridEl.classList.toggle('il-list', list === true);
    this.gridEl.classList.toggle('fa', list === 'fallen');
    this.grid = null; this.cell = 0; this.sig = NaN;
  }

  /** Show the things of a grid as tiles. corpse: what was worn stands apart. */
  setList(g, corpse) {
    this.turnTo(true);
    if (this.real !== g) { this.fresh(); for (const el of this.map.values()) this.drop(el); this.map.clear(); }
    this.real = g; this.corpse = corpse;
    this.grid = { w: g.w, h: g.h, items: [], sections: [] };
    this.el.hidden = false;
  }

  setGrid(g, real = null) {
    if (g) this.turnTo(false); else this.fresh();
    super.setGrid(g, real);
    this.sourceSig = real ? gridSig(real, Infinity) : NaN;
  }

  invalidate() { super.invalidate(); for (const el of [...this.map.values(), ...this.spare]) el._sig = ''; }

  render() {
    if (!this.listing || !this.real) { super.render(); return; }
    const g = this.real, s = this.s, n = g.items.length, vis = Math.min(s.visibleCount(g), n);
    this.vis = vis;
    this.follow(g.items.slice(0, vis).map(e => e.it), n - vis);
    this.place();
    this.paintAll();
    this.sourceSig = gridSig(g, Infinity);
    this.sig = this.sourceSig;
  }

  /** Worn by the dead man himself. What was only in his bags, or what somebody has put there since, does not count. */
  worn(it) { return this.corpse && (wasWorn(this.real, it) ?? isGear(def(it))); }

  // ---------------------------------------------------------------- which place is whose
  /**
   * While a box is searched, a thing takes the next closed tile. What is taken leaves its place empty for a moment. Only when something
   * comes that had no place yet is the whole put in order again.
   */
  follow(known, closed) {
    const have = new Set(known), old = this.seq;
    if (old) {
      const was = new Set(old.map(e => e.it)), fresh = known.filter(it => !was.has(it));
      if (!fresh.length || closed || old.some(e => !e.it)) {
        for (const e of old) if (e.it) e.gone = !have.has(e.it);
        for (const it of fresh) { const q = old.find(e => !e.it); if (q) { q.it = it; q.came = true; } else old.push({ it }); }
        let n = old.filter(e => !e.it).length;
        for (; n < closed; n++) old.push({ it: null });
        for (let i = old.length - 1; n > closed; i--) if (!old[i].it) { old.splice(i, 1); n--; }
        if (old.some(e => e.gone)) this.tidyLater();
        return;
      }
    }
    const worn = byBody(known.filter(it => this.worn(it)));
    // a box goes on in the order in which it is searched: nothing may move away under the finger
    const rest = this.corpse ? byUse(this.s, known.filter(it => !this.worn(it))) : closed ? known : byUse(this.s, known);
    this.seq = [...worn, ...rest].map(it => ({ it }));
    for (let i = 0; i < closed; i++) this.seq.push({ it: null });
  }

  tidyLater(ms = SETTLE) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = 0;
      if (!this.listing || !this.seq || !this.s.root) return;
      if (this.s.held || this.s.root.classList.contains('dragging')) { this.tidyLater(250); return; }
      this.seq = this.seq.filter(e => !e.gone);
      this.gridEl.classList.add('glide');
      this.render();
      setTimeout(() => this.gridEl.classList.remove('glide'), 220);
    }, ms);
  }

  /** Px of every place. As many columns as fit; a box with few things in it shows them all on large cards. */
  place() {
    const s = this.s, pane = this.el.parentElement, wide = s.root.classList.contains('roomy') || s.root.classList.contains('tall');
    const W = Math.max(200, (pane && pane.clientWidth || 320) - 1), least = wide ? 190 : 140;
    const cols = Math.max(1, Math.floor((W + GAP) / (least + GAP))), w = Math.floor((W + GAP) / cols) - GAP;
    const ch = wide ? 92 : s.low ? 71 : 76, th = wide ? 62 : s.low ? 54 : 56;
    const seq = this.seq, left = s.lootRoom();
    let big = this.corpse ? seq.findIndex(e => !e.it || !this.worn(e.it)) : 0;
    if (big < 0) big = seq.length;
    const lone = big > cols && big % cols === 1 ? seq[big - 1] : null;    // one that would stand alone below rows of cards: a low tile over the whole row
    const parts = this.corpse ? [['身につけていた物', seq.slice(0, big), ch], ['持っていた物', seq.slice(big), th]]
      : [['', seq, Math.ceil(seq.length / cols) * (ch + GAP) - GAP <= left ? ch : th]];
    let y = 0;
    this.grid.sections = [];
    for (const [title, list, hh] of parts) {
      if (!list.length) continue;
      if (y) y += 4;
      if (title) { this.grid.sections.push({ title, y, n: list.filter(e => !e.gone).length }); y += HEAD; }
      list.forEach((e, i) => {
        e.x = (i % cols) * (w + GAP); e.y = y + Math.floor(i / cols) * (hh + GAP);
        e.w = e === lone ? cols * (w + GAP) - GAP : w; e.h = e === lone ? th : hh; e.big = e.h === ch;
        if (e.it) e.pic = this.pictureOf(def(e.it), e, wide);
      });
      y += Math.ceil(list.length / cols) * (hh + GAP) - (list.includes(lone) ? hh - th : 0);
    }
    this.grid.items = seq.filter(e => e.it && !e.gone);
    this.wide = wide;
    this.tall = Math.max(0, y - GAP);
  }

  /** Px of width for the picture: a long gun gets nearly half of its card. */
  pictureOf(d, e, wide) { return !e.big ? 44 : d.w > d.h && d.w > 2 ? Math.min(wide ? 106 : 84, Math.round(e.w * (e.w < 170 ? 0.37 : 0.45))) : wide ? 68 : 54; }

  // ---------------------------------------------------------------- elements
  paintAll() {
    const g = this.grid, gen = ++this.gen, box = this.gridEl;
    box.style.height = Math.max(this.tall, 48) + 'px';
    for (const e of g.items) {
      let el = this.map.get(e.it);
      if (!el) {
        el = this.spare.pop() || this.make();
        el.hidden = false; el._it = e.it; el._view = this; el._sig = '';
        this.map.set(e.it, el);
      }
      el._gen = gen;
      this.paintTile(el, e);
      el.classList.toggle('came', !!e.came);
    }
    for (const [it, el] of this.map) if (el._gen !== gen) { this.map.delete(it); this.drop(el); }
    // the ring and a screen reader go through them in the order they are read
    let at = this.hl;
    for (const e of g.items) { const el = this.map.get(e.it); if (at.nextSibling !== el) at.after(el); at = el; }
    this.paintClosed();
    const gaps = this.seq.filter(e => e.gone);
    while (this.gaps.length < gaps.length) { const q = h('div', 'il-gap'); q.innerHTML = svg('check'); this.gaps.push(q); box.appendChild(q); }
    this.gaps.forEach((q, i) => { q.hidden = !gaps[i]; if (gaps[i]) at4(q, gaps[i]); });
    const heads = this.seq.some(e => !e.gone) ? g.sections : [{ title: 'もう何も残っていない', y: 0, n: 0, none: true }];
    while (this.heads.length < heads.length) { const q = h('div', 'il-section'); q.append(h('b'), h('span')); this.heads.push(q); box.appendChild(q); }
    this.heads.forEach((q, i) => {
      const t = heads[i];
      q.hidden = !t;
      if (!t) return;
      q.className = 'il-section' + (t.none ? ' none' : '');
      q.style.transform = 'translateY(' + t.y + 'px)';
      q.firstChild.textContent = t.title; q.lastChild.textContent = t.none ? '' : t.n + '点';
    });
  }

  /** The tiles that are not searched yet; the first one shows how far the search is. */
  paintClosed() {
    const s = this.s, shut = this.seq.filter(e => !e.it);
    this.searchEl = null;
    while (this.pool.length < shut.length) {
      const q = h('div', 'iq'); q.appendChild(h('span', 'iq-q', '?')); q._sw = h('i', 'iq-sw'); q.appendChild(q._sw);
      this.pool.push(q); this.gridEl.appendChild(q);
    }
    this.pool.forEach((q, i) => {
      q.hidden = !shut[i];
      if (!shut[i]) return;
      at4(q, shut[i]);
      q.classList.toggle('cur', !i);
      if (i) { q._sw.style.transform = SCALE_X[0]; return; }
      const g = this.real, c = s.containerOf(g), sz = itemSize(g.items[this.vis].it), first = c && c.seen ? c.seen.size === 0 : this.vis === 0;
      this.searchEl = q; this.sweepQ = -1;
      this.need = (c && c.kind === 'fallen' ? stepTime(c) : (first ? SEARCH.open : 0) + SEARCH.base + SEARCH.perCell * sz[0] * sz[1]) / s.searchSpeed();
    });
  }

  make() {
    const el = h('div', 'ii'), img = h('img', 'ii-i');
    el.tabIndex = -1; el.setAttribute('role', 'button');
    img.alt = ''; img.draggable = false;
    el._img = img; el._tx = h('span', 'il-tx'); el._w0 = h('i', 'ii-w');
    const info = h('span', 'il-i'); info.innerHTML = INFO;       // a press there opens the card (invui.js onDown)
    info.setAttribute('aria-hidden', 'true');                    // the keys have a button of their own for it
    el.append(img, info, el._tx, el._w0);
    this.gridEl.appendChild(el);
    return el;
  }

  ask(id) { let a = this.asks.get(id); if (a === undefined) this.asks.set(id, a = askOf(G.profile, id)); return a; }
  unseen(id) { let a = this.isNew.get(id); if (a === undefined) this.isNew.set(id, a = !!G.profile && !inDex(G.profile, id)); return a; }

  /** What is worth knowing at a glance: [class, letters, what it says in full]. */
  tags(it, d, full) {
    const inv = this.s.inv, out = [];
    if (full) out.push(['full', '空きなし', '入る空きがない']);
    if (match(inv, d)) out.push(['fit', '合う', '装備中の銃に合う弾']);
    else if (d.type === 'part' && gunsFor(d, [inv.primary, inv.secondary].filter(Boolean)).length) out.push(['fit', '付く', '装備中の銃に付く']);
    const a = (!it.issued || it.lent) && this.ask(it.id);
    if (a) out.push(['ask', a, a === '目印' ? '目印を付けた品' : a + 'で求められている']);
    if (this.unseen(it.id)) out.push(['new', '初', '図鑑にない品']);
    return out;
  }

  paintTile(el, e) {
    const s = this.s, { it } = e, d = def(it), big = e.big;
    at4(el, e);
    if (el._pic !== e.pic) { el._pic = e.pic; el.style.setProperty('--pic', e.pic + 'px'); }
    setPic(el, d, s.iconCell);
    const o = s.lookOf(it, this), f = strength(s, it, d), full = !hasRoom(s, it), tags = this.tags(it, d, full);
    const cls = 'ii r' + rarOf(d) + (big ? ' il-c' : ' il-t') + (full ? ' full' : '') + (match(s.inv, d) ? ' fits' : '') + o.cls;
    if (el._cls !== cls) { el._cls = cls; el.className = cls; }
    const bar = cellBar(it, d);
    el._w0.hidden = !bar;
    if (bar) {
      el._w0.className = 'ii-w' + (bar[0] < 0.15 ? ' bad' : bar[0] < 0.4 ? ' low' : '');
      el._w0.style.setProperty('--p', bar[0].toFixed(3)); el._w0.style.setProperty('--m', bar[1].toFixed(3));
    }
    const html = big ? this.card(e, it, d, f, tags) : this.tile(e, it, d, f, tags);
    if (el._sig === html) return;
    el._sig = html; el._tx.innerHTML = html;
    el.setAttribute('aria-label', d.name);
    el.setAttribute('aria-description', [amount(it, d), d.type === 'weapon' ? '強さ ' + gunScore(it).g : '', [f.main, f.fit ? '装備中の銃と同じ弾を使う' : '', f.sub, f.more].filter(Boolean).join('、'), f.free ? '空いている所に着けられる' : f.mark > 0 ? '装備中の物より良い' : f.mark < 0 ? '装備中の物に劣る' : '', ...tags.map(t => t[2]), it.issued ? '' : fmtN(itemValue(it)) + ' CR'].filter(Boolean).join('、'));
  }

  /** A large card: the name over the whole width, the picture, and what it can do beside it. */
  card(e, it, d, f, tags) {
    const px = letters(d.name, e.w - 38, this.wide ? [15, 14, 13, 12] : [13.5, 13, 12, 11.5]), n = amount(it, d);
    const [shown, room] = this.choose(tags, e.w - e.pic - 25, this.worthWide(it));
    return '<b class="il-n" style="font-size:' + (px || 12) + 'px">' + esc(px ? d.name : d.short || d.name) + '</b>' + verdict(it, d, f) + '<span class="il-d"><span class="il-l">' +
      (n ? '<b class="il-q">' + n + '</b>' : head(f) + (d.type === 'weapon' ? '' : arrow(f))) + '</span><span class="il-l il-s">' + esc(n ? f.main : [f.sub, f.more].filter(Boolean).join('・')) + marksOf(it, d) +
      '</span><span class="il-l">' + shown.map(tag).join('') + price(it, room) + '</span></span>';
  }

  /** A small tile: the name in up to two lines, below it how many, what for and what it is worth. */
  tile(e, it, d, f, tags) {
    const n = amount(it, d), gear = isGear(d), worth = this.worthWide(it), sizes = this.wide ? [14, 13] : [12.5, 12];
    let px = letters(d.name, e.w - 84, sizes), name = esc(d.name);
    if (!px) { const rows = [...sizes, 11.5]; px = rows.find(q => (name = halves(d.name, e.w - 84, q))) || rows.find(q => (name = halves(d.name, e.w - 84, q, true))) || sizes[1]; name = name || esc(d.short || d.name); }
    let left = e.w - 64 - (n ? widthOf(n, 13) + 5 : 0) - (f.mark && d.type !== 'weapon' ? 15 : 0);
    // what it can do goes before what is only nice to know; of the rest, what there is room for
    let first = gear && f.main ? (f.fit ? head(f) : '<span class="il-s">' + esc(f.main) + '</span>') : '';
    const need = widthOf(f.main, 11.5) + (f.fit ? 22 : 4);
    if (first && need + worth > left) first = f.fit ? tag(['fit', '']) : '';
    if (first) left -= first.includes(esc(f.main)) ? need : 20;
    const [shown, px2] = this.choose(tags, left, worth);
    let say = gear ? f.sub : d.uses > 1 && f.sub ? f.sub : f.main;
    if (f.long && widthOf(f.long, 11.5) + worth + 6 <= px2) say = f.long;      // what a round does to plates says more than its figure
    return '<b class="il-n" style="font-size:' + px + 'px">' + name + '</b>' + verdict(it, d, f) + '<span class="il-l">' + (n ? '<b class="il-q">' + n + '</b>' : '') + first + (d.type === 'weapon' ? '' : arrow(f)) + shown.map(tag).join('') +
      (say && widthOf(say, 11.5) + worth + 6 <= px2 ? '<span class="il-s">' + esc(say) + '</span>' : '') + price(it, px2, true) + '</span>';
  }
  worthWide(it) { return it.issued ? 13 * issuedName(it).length : widthOf(fmtN(itemValue(it)), this.wide ? 15 : 13) + 4; }
  /** The signs that fit into `px`, the most important first, and what that leaves for the worth: that there is no room goes before it. */
  choose(tags, px, worth) {
    const out = [];
    const fits = (w, t) => w + (t[0] === 'full' ? 0 : worth) <= px && (px -= w, out.push(t));
    for (const t of tags) if (!fits(widthOf(t[1], 12) + 12, t) && t[0] === 'fit') fits(20, ['fit', '', t[2]]);   // the word goes, the sign stays
    return [out, px];
  }

  // ---------------------------------------------------------------- under a dragged item
  /** The tile at a point of the list: a merge or a drop into a bag uses it, not the cell of the real grid. */
  tileAt(x, y) { return this.grid.items.find(e => y >= e.y && y < e.y + e.h && x >= e.x && x < e.x + e.w); }
  markTile(e, ok) {
    const st = this.hl.style;
    st.transform = 'translate(' + e.x + 'px,' + e.y + 'px)'; st.width = e.w + 'px'; st.height = e.h + 'px';
    this.hl.className = 'ig-hl ' + (ok ? 'ok' : 'bad');
  }
}

const INFO = '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4M12 7.4v.6"/></svg>';
export const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const tag = ([c, t]) => '<i class="il-g ' + c + '">' + (t || svg('check')) + '</i>';
/** How many of them: nothing for a single thing. */
const amount = (it, d) => (d.type === 'ammo' ? it.n + '発' : (it.n || 1) > 1 ? '×' + it.n : '');
const marksOf = (it, d) => { const m = gunMarks(it, d, false); return m ? '<i class="il-p">' + m + '</i>' : ''; };
export const arrow = f => (f.mark ? '<i class="il-m ' + (f.mark > 0 ? 'up' : 'dn') + '">' + svg(f.mark > 0 ? 'up' : 'down') + '</i>' : '');
/** A gun: its letter, where the slots of the own guns have theirs, and right beside it whether that beats the one in hand. */
const verdict = (it, d, f) => (d.type === 'weapon' ? '<span class="il-gr">' + gradeBadge(it) + arrow(f) + '</span>' : '');
const head = f => (f.fit ? '<i class="il-g fit">' + esc(f.main) + svg('check') + '</i>' : '<b>' + esc(f.main) + '</b>');
/** What it is worth, if `px` are enough for it; on a card, where there is room, also for each cell it takes. */
function price(it, px, tile = false) {
  if (it.issued) return '<span class="il-v free">' + issuedName(it) + '</span>';
  const all = fmtN(itemValue(it)), one = !tile && cellsOf(it) > 1 ? '1マス ' + fmtN(perCell(it)) : '', w = widthOf(all, 13);
  return w > px ? '' : '<span class="il-v">' + (one && w + widthOf(one, 12) + 10 <= px ? '<small>' + one + '</small>' : '') + all + '</span>';
}
export function at4(el, e) {
  const k = e.x + ',' + e.y + ',' + e.w + ',' + e.h;
  if (el._at4 === k) return;
  el._at4 = k;
  el.style.transform = 'translate(' + e.x + 'px,' + e.y + 'px)'; el.style.width = e.w + 'px'; el.style.height = e.h + 'px';
}
export function setPic(el, d, px) {
  const k = d.id + ':' + px;
  if (el._ik === k) return;
  el._ik = k; setIcon(el._img, d, 0, px);
}
