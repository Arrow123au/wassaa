// FOGLINE — inventory UI (invui agent, SPEC §9 'js/ui/invui.js').
//
// Raid overlay (#inv-overlay, the raid keeps running behind it):
//   equipment slots | carried grids (pockets, rig, backpack, safe pouch) | loot pane (container / corpse / ground).
// Hub (mountHub): loadout editor beside the 10×40 stash, filter chips, sort, used-cells counter.
// Touch first: tap = item card, double-tap = quick move, long-press 300 ms (mouse: drag) = drag a lifted ghost;
// rotate with the floating button, R or right click; drop to place / merge stacks / put into a bag / equip.
// Each grid is diffed on render (item elements are reused); the per-frame path while open allocates nothing.
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { SEARCH, PLAYER } from '../config.js';
import { def, newItem, itemSize, itemValue, itemWeight, itemBadge } from '../game/itemutil.js';
import { canPlace, place, findSpace, stacksWith, mergeStack, splitStack, sortGrid, allowedIn, cellOwner, usedCells, pouchRefuses, addRounds, unloadRounds } from '../game/inventory.js';
import { SLOTS, SLOT_NAMES, slotAccepts, fixBagKind, sell, sellPrice, isHotItem, hasIssued, handoverWarning, packedLoot, stowLoot } from '../game/profile.js';
import { raidPerks } from '../game/hideout.js';
import { itemSoundOf } from '../core/samples.js';
import { TYPE_NAMES, CALIBER_NAMES, RARITY_NAMES } from '../data/items.js';
import { nm, tx } from './dialog.js';

// Icons come from the art module; loaded dynamically so a missing/broken icons.js only costs the pictures.
let iconURL = null;
import('../render/icons.js').then((m) => {
  if (!m || typeof m.iconURL !== 'function') return;
  iconURL = m.iconURL;
  for (const s of [raidS, hubS]) if (s && s.root) s.repaint();
}).catch(() => { /* text labels instead of pictures */ });

// ------------------------------------------------------------------ constants
const LONG_MS = 300;          // long-press to lift an item (touch / pen)
const DBL_MS = 260;           // double-tap window (single tap opens the card after it)
const TOUCH_SLOP = 10;        // px a finger may wander before a press becomes a scroll
const MOUSE_SLOP = 5;         // px of mouse movement that starts a drag
const VALUE_PER_CELL = 2500;  // CR per cell that makes an item 'valuable' for 貴重品
const CONFIRM_SELL = 5000;    // ask before selling items worth this much
const SIG_EVERY = 0.15;       // s between checks for changes made outside the UI (reload, heal, damage)
const EDGE_DWELL = 220;       // ms a dragged item rests near a column edge before the column auto-scrolls
const SCALE_X = [];
for (let i = 0; i <= 50; i++) SCALE_X.push('scaleX(' + (i / 50) + ')');
const SLOT_SIL = { primary: 'ar_kestrel', secondary: 'pistol_hound', helmet: 'helm_combat', armor: 'vest_plate', rig: 'rig_chest', backpack: 'bp_day' };
const GEAR_SLOTS = ['helmet', 'armor', 'rig', 'backpack'];
const SLOT_TINY = { primary: 'メイン', secondary: 'サブ', helmet: '頭部', armor: '防具' };
const SLOT_SHORT = { backpack: 'バッグ' };   // slot tiles are narrow on phones
const FILTERS = [['all', 'すべて'], ['weapon', '武器'], ['ammo', '弾薬'], ['med', '医薬品'], ['gear', '装備'], ['valuable', '貴重品'], ['other', 'その他']];
const SVG_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const SVG_ROT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.6 3.8v4.6H15"/></svg>';
const SVG_SORT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h11M4 17.5h6"/></svg>';
const SVG_STOW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5v6h16v-6"/><path d="M12 4v10M7.8 10 12 14.2 16.2 10"/></svg>';
const SVG_SHIELD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l7 2.8v5.3c0 4.4-2.9 7.7-7 9.5-4.1-1.8-7-5.1-7-9.5V6z"/></svg>';
const SVG_DROP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2c-2.9 4.1-5.6 7.3-5.6 10.6a5.6 5.6 0 0 0 11.2 0c0-3.3-2.7-6.5-5.6-10.6z"/></svg>';
const SVG_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/></svg>';
const CLOSE_GUARD = 400;      // ms after opening in which a click on × needs its own pointerdown (ghost clicks)
const HP_LOW = 0.35;          // HP fraction drawn red in the overlay's HP chip (same as the HUD)
const HIT_BANNER = 1.6;       // s the 被弾中 banner stays up
const DIR_8 = ['右', '右下', '下', '左下', '左', '左上', '上', '右上'];   // screen angle sectors (y down)
const POUCH_NO = 'メイン武器とアーマーはセーフポーチに入らない';   // inventory.js pouchRefuses
const ISSUED_NO = '支給品とはまとめられない';   // inventory.js stacksWith

const ids = new WeakMap();
let nextId = 1;
/** Small stable number per object (allocates only the first time an object is seen). */
function idOf(o) { let i = ids.get(o); if (!i) { i = nextId++; ids.set(o, i); } return i; }

// ------------------------------------------------------------------ small helpers
function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function button(cls, label, act) {
  const b = h('button', cls, label);
  b.type = 'button';
  if (act) b.dataset.a = act;
  return b;
}
const rarOf = (d) => Math.max(1, Math.min(5, (d && d.rarity) | 0 || 1));
const fmtN = (n) => Math.round(n || 0).toLocaleString('ja-JP');
const fmtKg = (kg) => (kg > 0 && kg < 0.1 ? kg.toFixed(2) : (kg || 0).toFixed(1));
const isGear = (d) => d.type === 'weapon' || d.type === 'armor' || d.type === 'helmet' || d.type === 'rig' || d.type === 'backpack';
const cellsOf = (it) => { const d = def(it); return Math.max(1, (d.w || 1) * (d.h || 1)); };
const gridOk = (g) => !!(g && typeof g === 'object' && (g.items || (g.items = [])) && Array.isArray(g.items));
function catOf(d) {
  switch (d.type) {
    case 'weapon': return 'weapon';
    case 'ammo': return 'ammo';
    case 'med': return 'med';
    case 'armor': case 'helmet': case 'rig': case 'backpack': return 'gear';
    case 'valuable': return 'valuable';
    default: return 'other';
  }
}
/** 貴重品: rare items, or a lot of CR per occupied cell. */
function isValuable(it) {
  const d = def(it);
  return rarOf(d) >= 3 || itemValue(it) / cellsOf(it) >= VALUE_PER_CELL;
}
function iconCellFor(cell) { return cell <= 42 ? 40 : cell <= 50 ? 48 : 56; }
function iconDpr() { try { return (window.devicePixelRatio || 1) > 1.25 ? 2 : 1; } catch (e) { return 1; } }
function iconSrc(d, rot, cellPx) {
  if (!iconURL) return '';
  try { return iconURL(d, cellPx, iconDpr(), !!rot) || ''; } catch (e) { return ''; }
}
/** Hash of a grid's contents (identity, position, count, ammo, uses, durability). Allocation free. */
function gridSig(g, vis) {
  const items = g.items;
  let s = items.length * 7919 + (vis === Infinity ? 0 : vis * 131) + g.w * 3 + g.h * 5;
  for (let i = 0; i < items.length; i++) {
    const e = items[i];
    const it = e && e.it;
    if (!it) continue;
    s = (s * 31 + idOf(it) * 13 + e.x * 17 + e.y * 257 + (it.n || 1) * 3 + (it.r ? 1 : 0)) | 0;
    if (it.ld) s = (s * 31 + (it.ld.n | 0)) | 0;
    if (it.q != null) s = (s * 31 + (it.q | 0)) | 0;
    if (it.d != null) s = (s * 31 + Math.ceil(it.d)) | 0;
  }
  return s;
}

// ------------------------------------------------------------------ item elements
function itemEl() {
  const el = h('div', 'ii');
  const img = h('img', 'ii-i');
  img.alt = '';
  img.draggable = false;
  const lab = h('span', 'ii-s');
  const b = h('span', 'ii-b');
  el.append(img, lab, b);
  el._img = img; el._lab = lab; el._b = b;
  el._ik = el._lt = el._bt = el._cls = el._al = null;
  el._x = el._y = el._w = el._h = -1;
  el._it = null; el._view = null; el._slot = null;
  return el;
}

/** The name in a grid cell. Ammo leaves out its caliber: the drawing shows it, and a small cell would cut 762AP to 762. Below 34 px not even FMJ fits. */
function cellLabel(d, hasIcon, wCells, cell) {
  if (hasIcon && wCells < 2 && (d.type !== 'ammo' || cell < 34)) return '';
  const name = (hasIcon && wCells < 2 && d.cell) || d.short || d.name || '?';
  return hasIcon && d.type === 'ammo' ? name.replace(/^\d+/, '') : name;
}

/** Write an item's look into a (reused) element; only touches what changed. */
function paintItem(el, it, s, wCells, extra) {
  const d = def(it);
  const rot = it.r ? 1 : 0;
  const ic = s.iconCell;
  const ik = (d.id || '?') + ':' + rot + ':' + ic + ':' + (iconURL ? 1 : 0);
  if (el._ik !== ik) {
    el._ik = ik;
    const src = iconSrc(d, rot, ic);
    if (src) { el._img.src = src; el._img.hidden = false; } else { el._img.removeAttribute('src'); el._img.hidden = true; }
    el._hasIcon = !!src;
  }
  const lab = cellLabel(d, el._hasIcon, wCells, s.cell);
  if (el._lt !== lab) { el._lt = lab; el._lab.textContent = lab; }
  const b = itemBadge(it);
  if (el._bt !== b) { el._bt = b; el._b.textContent = b; }
  const cls = 'ii r' + rarOf(d) + (el._hasIcon ? '' : ' noic') + (extra || '');
  if (el._cls !== cls) { el._cls = cls; el.className = cls; }
  if (el._al !== d.name) { el._al = d.name; el.setAttribute('aria-label', d.name || ''); }
}

function posItem(el, x, y, w, hh, c) {
  const px = x * c + 1, py = y * c + 1, pw = w * c - 2, ph = hh * c - 2;
  if (el._x !== px || el._y !== py) { el._x = px; el._y = py; el.style.transform = 'translate(' + px + 'px,' + py + 'px)'; }
  if (el._w !== pw || el._h !== ph) { el._w = pw; el._h = ph; el.style.width = pw + 'px'; el.style.height = ph + 'px'; }
}

// ------------------------------------------------------------------ grid view
class GridView {
  /**
   * @param {Session} s
   * @param {string} key 'pockets'|'rig'|'bp'|'pouch'|'loot'|'stash'
   * @param {string} label
   */
  constructor(s, key, label) {
    this.s = s; this.key = key; this.grid = null;
    this.el = h('div', 'igw igw-' + key);
    this.head = h('div', 'igw-h');
    this.lab = h('span', 'igw-l', label);
    this.fill = h('span', 'igw-n');
    this.head.append(this.lab, this.fill);
    this.gridEl = h('div', 'ig');
    this.hl = h('div', 'ig-hl');
    this.gridEl.appendChild(this.hl);
    this.el.append(this.head, this.gridEl);
    this.map = new Map();     // item instance -> element
    this.pool = [];           // '?' placeholders for unrevealed container items
    this.gen = 0; this.cell = 0; this.gw = 0; this.gh = 0;
    this.vis = Infinity; this.sig = NaN;
    this.searchEl = null; this.need = 1; this.sweepQ = -1;
    this.filter = null;       // (def) => bool, false dims the item (hub stash)
    this._ft = null;
  }

  setGrid(g) {
    if (g && !gridOk(g)) g = null;
    if (g !== this.grid) {
      this.grid = g;
      for (const el of this.map.values()) el.remove();
      this.map.clear();
      this.sig = NaN;
    }
    this.el.hidden = !g;
  }

  setLabel(t) { if (this.lab.textContent !== t) this.lab.textContent = t; }

  render() {
    const g = this.grid;
    if (!g || !gridOk(g)) { this.el.hidden = true; return; }
    this.el.hidden = false;
    const s = this.s, c = s.cell;
    if (c !== this.cell || g.w !== this.gw || g.h !== this.gh) {
      this.cell = c; this.gw = g.w; this.gh = g.h;
      const st = this.gridEl.style;
      st.width = (g.w * c) + 'px';
      st.height = (g.h * c) + 'px';
      st.backgroundSize = c + 'px ' + c + 'px';
    }
    const vis = s.visibleCount(g);
    this.vis = vis;
    const gen = ++this.gen;
    let hid = 0;
    this.searchEl = null;
    const items = g.items;
    for (let i = 0; i < items.length; i++) {
      const e = items[i];
      const it = e && e.it;
      if (!it) continue;
      const sz = itemSize(it);
      if (i >= vis) {
        let q = this.pool[hid];
        if (!q) { q = h('div', 'iq'); q.appendChild(h('span', 'iq-q', '?')); q._sw = h('i', 'iq-sw'); q.appendChild(q._sw); q._x = q._y = q._w = q._h = -1; this.pool.push(q); this.gridEl.appendChild(q); }
        q.hidden = false;
        posItem(q, e.x, e.y, sz[0], sz[1], c);
        const cur = i === vis;
        q.classList.toggle('cur', cur);
        if (cur) {
          this.searchEl = q;
          const cont = s.containerOf(g);
          const first = cont && cont.seen ? cont.seen.size === 0 : vis === 0;
          this.need = (first ? SEARCH.open : 0) + SEARCH.base + SEARCH.perCell * sz[0] * sz[1];
          this.sweepQ = -1;
        } else q._sw.style.transform = SCALE_X[0];
        hid++;
        continue;
      }
      let el = this.map.get(it);
      if (!el) {
        el = itemEl();
        el._it = it; el._view = this;
        this.map.set(it, el);
        this.gridEl.appendChild(el);
      }
      el._gen = gen;
      const dim = this.filter && !this.filter(def(it)) ? ' dim' : '';
      const src = drag && drag.it === it ? ' drag-src' : '';
      paintItem(el, it, s, sz[0], dim + src);
      posItem(el, e.x, e.y, sz[0], sz[1], c);
    }
    for (const [it, el] of this.map) if (el._gen !== gen) { el.remove(); this.map.delete(it); }
    for (let k = hid; k < this.pool.length; k++) if (!this.pool[k].hidden) this.pool[k].hidden = true;
    const ft = this.key === 'stash' ? '使用 ' + usedCells(g) + ' / ' + (g.w * g.h) : usedCells(g) + '/' + (g.w * g.h);
    if (this._ft !== ft) { this._ft = ft; this.fill.textContent = ft; }
    this.sig = gridSig(g, vis);
  }

  /** Force every item element to repaint (icons arrived, cell size changed). */
  invalidate() { for (const el of this.map.values()) { el._ik = null; el._x = -1; el._w = -1; } this.cell = 0; this.sig = NaN; }

  showHl(x, y, w, hh, ok) {
    const c = this.cell, st = this.hl.style;
    st.transform = 'translate(' + (x * c) + 'px,' + (y * c) + 'px)';
    st.width = (w * c) + 'px';
    st.height = (hh * c) + 'px';
    this.hl.className = 'ig-hl ' + (ok ? 'ok' : 'bad');
  }
  hideHl() { if (this.hl.className !== 'ig-hl') this.hl.className = 'ig-hl'; }
}

// ------------------------------------------------------------------ session (one per mode)
class Session {
  /** @param {'raid'|'hub'} mode */
  constructor(mode) {
    this.mode = mode;
    this.root = null; this.host = null; this.raid = null; this.opts = {};
    this.views = []; this.carried = null; this.lootView = null; this.stashView = null;
    this.slots = null;
    this.cell = 44; this.iconCell = 48; this.layout = '';
    this.loot = undefined;     // raid.looting currently shown
    this.scrollers = []; this.targets = []; this.rectsDirty = true;
    this.filter = 'all';
    this.open = false;
    this.cardEl = null; this.cardIt = null;
    this.sigT = 0; this.lastHurt = 99; this.msgT = 0; this.slotSigV = NaN;
    this.touched = new Set(); this.slotsTouched = false;
    this.totW = null; this.totV = null; this.lootHeadKey = null;
    this.ro = null; this.layoutRaf = 0;
    this.openT = 0; this.downBtn = null; this.downT = 0;
    this.hpV = -1; this.hpMaxV = -1; this.bleedV = -1; this.hitArmed = false; this.hitT = 0;
  }

  // ---------------------------------------------------------- data access
  get inv() {
    if (this.mode === 'raid') { const p = this.raid && this.raid.player; return p && p.inv ? p.inv : null; }
    return G.profile && G.profile.loadout ? G.profile.loadout : null;
  }
  get stash() { return this.mode === 'hub' && G.profile && gridOk(G.profile.stash) ? G.profile.stash : null; }
  get lootGrid() {
    if (this.mode !== 'raid' || !this.raid) return null;
    const l = this.raid.looting;
    return l && gridOk(l.grid) ? l.grid : null;
  }

  /** The container being searched when `grid` is its grid (else null). */
  containerOf(grid) {
    if (this.mode !== 'raid' || !this.raid || !grid) return null;
    const l = this.raid.looting;
    return l && l.type === 'container' && l.grid === grid && l.obj ? l.obj : null;
  }

  /** How many leading entries of grid.items the player may see (containers reveal one by one). */
  visibleCount(grid) {
    const c = this.containerOf(grid);
    if (!c) return Infinity;
    try { return this.raid.revealedCount(c); } catch (e) { return c.searched ? grid.items.length : (c.revealed | 0); }
  }

  /** Carried grids in quick-move priority order. */
  carriedGrids(withPouch) {
    const inv = this.inv;
    if (!inv) return [];
    const out = [];
    if (inv.rig && gridOk(inv.rig.g)) out.push(inv.rig.g);
    if (gridOk(inv.pockets)) out.push(inv.pockets);
    if (inv.backpack && gridOk(inv.backpack.g)) out.push(inv.backpack.g);
    if (withPouch && gridOk(inv.pouch)) out.push(inv.pouch);
    return out;
  }

  isCarried(grid) {
    const inv = this.inv;
    if (!inv || !grid) return false;
    return grid === inv.pockets || grid === inv.pouch || (inv.rig && grid === inv.rig.g) || (inv.backpack && grid === inv.backpack.g);
  }

  /** Current location of an item: { kind:'slot', slot } | { kind:'grid', grid, x, y, r, index, view }. */
  locate(it) {
    if (!it) return null;
    const inv = this.inv;
    if (inv) for (const k of SLOTS) if (inv[k] === it) return { kind: 'slot', slot: k };
    for (const g of this.allGrids()) {
      for (let i = 0; i < g.items.length; i++) {
        const e = g.items[i];
        if (e && e.it === it) return { kind: 'grid', grid: g, x: e.x, y: e.y, r: it.r ? 1 : 0, index: i };
      }
    }
    return null;
  }

  /** Every grid this session shows (carried, loot, stash). */
  allGrids() {
    const out = this.carriedGrids(true);
    const lg = this.lootGrid;
    if (lg) out.push(lg);
    const st = this.stash;
    if (st) out.push(st);
    return out;
  }

  /** 'self' (worn / carried / loadout), 'loot' or 'stash'. */
  ownerOf(loc) {
    if (!loc) return '';
    if (loc.kind === 'slot') return 'self';
    if (loc.grid === this.lootGrid) return 'loot';
    if (loc.grid === this.stash) return 'stash';
    return 'self';
  }

  // ---------------------------------------------------------- primitive operations (no DOM)
  detach(loc, it) {
    if (loc.kind === 'slot') {
      const inv = this.inv;
      if (inv && inv[loc.slot] === it) inv[loc.slot] = null;
      this.slotsTouched = true;
      return;
    }
    const g = loc.grid;
    const i = g.items.findIndex((e) => e && e.it === it);
    if (i < 0) return;
    g.items.splice(i, 1);
    this.touched.add(g);
    const c = this.containerOf(g);
    if (c && !c.seen && !c.searched) { // legacy containers without reveal sets: keep the visible prefix in step
      if (i < (c.revealed | 0)) c.revealed--;
      if ((c.revealed | 0) >= g.items.length) c.searched = true;
    }
    if (c) c.total = g.items.length;
  }

  attachGrid(g, it, x, y, r) {
    place(g, it, x, y, r);
    this.touched.add(g);
    const c = this.containerOf(g);
    if (c) {
      if (!c.seen && !c.searched) { const e = g.items.pop(); g.items.splice(c.revealed | 0, 0, e); c.revealed = (c.revealed | 0) + 1; }
      c.total = g.items.length;
      try { this.raid.revealedCount(c); } catch (e) { /* keeps order on next frame */ }
    }
  }

  attachSlot(slot, it) {
    const inv = this.inv;
    if (!inv) return;
    delete it.r;
    inv[slot] = it;
    try { fixBagKind(slot, it); } catch (e) { /* odd data */ }
    this.slotsTouched = true;
  }

  /** Put an item back where it was (undo a detach). */
  restore(loc, it) {
    if (loc.kind === 'slot') { this.attachSlot(loc.slot, it); return; }
    const g = loc.grid;
    if (loc.r) it.r = 1; else delete it.r;
    g.items.splice(Math.min(loc.index | 0, g.items.length), 0, { it, x: loc.x, y: loc.y });
    this.touched.add(g);
  }

  /** Top up existing stacks of the same goods inside grids (visible entries only). Returns units left in `it`. */
  mergeInto(it, grids) {
    const d = def(it);
    if (!d.stack) return it.n || 1;
    for (const g of grids) {
      if (!gridOk(g)) continue;
      const vis = this.visibleCount(g);
      for (let i = 0; i < g.items.length && i < vis; i++) {
        const t = g.items[i] && g.items[i].it;
        if (t && stacksWith(t, it) && (t.n || 1) < d.stack) {
          mergeStack(t, it);
          this.touched.add(g);
          if ((it.n || 0) <= 0) return 0;
        }
      }
    }
    return it.n || 1;
  }

  /**
   * Move `it` (now at loc) into the first of `grids` with room: tops up stacks first, then free space.
   * Returns 'all' (fully moved), 'part' (some units merged, the rest stayed) or '' (nothing moved).
   */
  storeIn(it, loc, grids) {
    const src = loc.kind === 'grid' ? loc.grid : null;
    const before = it.n || 1;
    const others = grids.filter((g) => g && g !== src);
    if (this.mergeInto(it, others) <= 0) { this.detach(loc, it); return 'all'; }
    for (const g of others) {
      const sp = findSpace(g, it);
      if (sp) { this.detach(loc, it); this.attachGrid(g, it, sp.x, sp.y, sp.r); return 'all'; }
    }
    if (src) this.touched.add(src);
    return (it.n || 1) < before ? 'part' : '';
  }

  /** Store a brand-new item instance (unloaded rounds, split part). Returns units that did not fit. */
  storeNew(it, grids) {
    if (this.mergeInto(it, grids) <= 0) return 0;
    for (const g of grids) {
      if (!gridOk(g)) continue;
      const sp = findSpace(g, it);
      if (sp) { this.attachGrid(g, it, sp.x, sp.y, sp.r); return 0; }
    }
    return it.n || 1;
  }

  /** Empty slot that takes `it` without a swap ('' if none). */
  emptySlotFor(it) {
    const inv = this.inv;
    if (!inv) return '';
    const d = def(it);
    if (d.type === 'weapon') {
      if (d.slot === 'primary' && !inv.primary) return 'primary';
      return !inv.secondary ? 'secondary' : '';
    }
    for (const k of GEAR_SLOTS) if (!inv[k] && slotAccepts(k, it)) return k;
    return '';
  }

  /** Slot for 装備 (may be occupied: then the items swap). */
  equipSlotFor(it) {
    const inv = this.inv;
    const d = def(it);
    if (!inv) return '';
    if (d.type === 'weapon') {
      if (d.slot === 'primary') return !inv.primary ? 'primary' : !inv.secondary ? 'secondary' : 'primary';
      return 'secondary';
    }
    for (const k of GEAR_SLOTS) if (slotAccepts(k, it)) return k;
    return '';
  }

  /** Where an item pushed out of a slot or grid may go when its own place is taken. */
  fallbackGrids() {
    if (this.mode === 'hub') return [this.stash].concat(this.carriedGrids(true));
    const out = this.carriedGrids(false);
    const lg = this.lootGrid;
    if (lg) out.push(lg);
    return out;
  }

  /** Put `old` (just taken out of a slot) at loc, or anywhere sensible. */
  putBack(old, loc) {
    if (loc.kind === 'slot') {
      if (slotAccepts(loc.slot, old)) { this.attachSlot(loc.slot, old); return true; }
    } else {
      const g = loc.grid;
      const rots = old.r ? [1, 0] : [0, 1];
      for (const r of rots) if (canPlace(g, old, loc.x, loc.y, null, r)) { this.attachGrid(g, old, loc.x, loc.y, r); return true; }
      const sp = findSpace(g, old);
      if (sp) { this.attachGrid(g, old, sp.x, sp.y, sp.r); return true; }
    }
    for (const g of this.fallbackGrids()) {
      if (!gridOk(g)) continue;
      const sp = findSpace(g, old);
      if (sp) { this.attachGrid(g, old, sp.x, sp.y, sp.r); return true; }
    }
    return false;
  }

  /** Equip `it` (at loc) into slot; the previous item swaps back to loc or other storage. */
  equipTo(it, loc, slot) {
    const inv = this.inv;
    if (!inv || !slotAccepts(slot, it)) return false;
    if (loc.kind === 'slot' && loc.slot === slot) return true;
    if (loc.kind === 'grid' && it.g && loc.grid === it.g) return false;
    const old = inv[slot] || null;
    this.detach(loc, it);
    if (!old) { this.attachSlot(slot, it); return true; }
    inv[slot] = null;
    this.slotsTouched = true;
    // bag for bag: the new one goes on first and takes over the old one's contents (as much as fits), so a
    // swap never leaves the player's things behind in a container
    const bags = gridOk(old.g) && gridOk(it.g);
    let moves = null;
    if (bags) { this.attachSlot(slot, it); moves = this.carryOver(old, it); }
    let ok = this.putBack(old, loc), dropped = false;
    if (!ok && this.mode === 'raid' && this.raid && this.raid.player) {   // nowhere to put it: at the player's feet
      try { this.raid.dropItem(old, this.raid.player.x, this.raid.player.y); ok = dropped = true; } catch (e) { ok = false; }
    }
    if (!ok) {
      if (moves) this.undoCarry(old, it, moves);
      inv[slot] = old;
      this.restore(loc, it);
      return false;
    }
    if (!bags) this.attachSlot(slot, it);
    const left = bags && old.g.items.length;
    if (dropped) this.msg(def(old).name + ' を足元に置いた' + (left ? '（中身入り）' : ''), 'info');
    else if (left) this.msg('入りきらない物は ' + def(old).name + ' に残した', 'warn');
    return true;
  }

  /** Move the contents of bag `old` into bag `nu` where they fit. Returns the moves (for undoCarry). */
  carryOver(old, nu) {
    const from = old.g, to = nu.g, moves = [];
    if (!to.k) to.k = def(nu).type === 'rig' ? 'rig' : 'bp';
    for (const e of from.items.slice()) {
      const x = e.it;
      if (!x || !allowedIn(to, x)) continue;
      const sp = findSpace(to, x);
      if (!sp) continue;
      const i = from.items.indexOf(e);
      from.items.splice(i, 1);
      moves.push({ x, ex: e.x, ey: e.y, r0: x.r ? 1 : 0, i });
      place(to, x, sp.x, sp.y, sp.r);
    }
    if (moves.length) { this.touched.add(from); this.touched.add(to); }
    return moves;
  }

  undoCarry(old, nu, moves) {
    for (let k = moves.length - 1; k >= 0; k--) {
      const m = moves[k];
      const j = nu.g.items.findIndex((e) => e.it === m.x);
      if (j >= 0) nu.g.items.splice(j, 1);
      if (m.r0) m.x.r = 1; else delete m.x.r;
      old.g.items.splice(Math.min(m.i, old.g.items.length), 0, { it: m.x, x: m.ex, y: m.ey });
    }
  }

  /** Move to an exact cell (same or another grid). */
  moveToCell(it, loc, g, x, y, r) {
    if (loc.kind === 'grid' && loc.grid === g && loc.x === x && loc.y === y && (loc.r | 0) === (r | 0)) return true;
    if (!canPlace(g, it, x, y, it, r)) return false;
    this.detach(loc, it);
    this.attachGrid(g, it, x, y, r);
    return true;
  }

  /** Does this bag lie among the carried things? There a bag has to be empty (SPEC §3.3), so nothing goes into it. */
  bagStowed(bag) { const at = this.locate(bag); return at?.kind === 'grid' && this.isCarried(at.grid); }

  /** Put `it` inside a bag item lying in a grid (or worn). */
  intoBag(it, loc, bag) {
    if (!bag || bag === it || !gridOk(bag.g) || this.bagStowed(bag)) return false;
    if (!bag.g.k) bag.g.k = def(bag).type === 'rig' ? 'rig' : 'bp';
    if (!allowedIn(bag.g, it)) return false;
    const r = this.storeIn(it, loc, [bag.g]);
    if (r === 'part') this.msg('一部だけ移した', 'warn');
    return !!r;
  }

  bagAccepts(bag, it) {
    if (!bag || bag === it || !gridOk(bag.g) || this.bagStowed(bag)) return false;
    if (!bag.g.k) bag.g.k = def(bag).type === 'rig' ? 'rig' : 'bp';
    if (!allowedIn(bag.g, it)) return false;
    const d = def(it);
    if (d.stack) for (const e of bag.g.items) if (stacksWith(e.it, it) && (e.it.n || 1) < d.stack) return true;
    return !!findSpace(bag.g, it);
  }

  /** What a moved item sounds like: cloth, steel, paper …, put on, picked up or laid down. */
  moveSound(it) {
    const loc = this.locate(it), kind = itemSoundOf(def(it));
    if (loc && loc.kind === 'slot') App.sfx('ui.equip');
    else if (loc && this.ownerOf(loc) !== 'self') App.sfx('drop', { kind, vol: 0.6 });
    else App.sfx('pickup', { kind });
  }

  /** Double-tap: move to the most likely destination. Returns true when something moved. */
  quickMove(it) {
    const loc = this.locate(it);
    if (!loc) return false;
    const owner = this.ownerOf(loc);
    let res = '';
    let fail = '入りきらない';
    if (this.mode === 'raid') {
      if (owner === 'loot') {
        res = this.takeToPlayer(it, loc);
      } else if (loc.kind === 'slot') {
        res = this.storeIn(it, loc, this.carriedGrids(false));
        if (!res && this.lootGrid) res = this.storeIn(it, loc, [this.lootGrid]);
        if (!res && it.g && it.g.items.length) fail = '中身の入ったバッグはしまえない';
      } else if (this.lootGrid) {
        res = this.storeIn(it, loc, [this.lootGrid]);
      } else {
        const slot = isGear(def(it)) ? this.emptySlotFor(it) : '';
        if (slot && this.equipTo(it, loc, slot)) res = 'all';
        else fail = '移す先がない';
      }
    } else {
      if (owner === 'stash') {
        const slot = isGear(def(it)) ? this.emptySlotFor(it) : '';
        if (slot && this.equipTo(it, loc, slot)) res = 'all';
        else res = this.storeIn(it, loc, this.carriedGrids(true));
        if (!res) fail = '装備欄に空きがない';
      } else {
        res = this.storeIn(it, loc, [this.stash]);
        if (!res) fail = '倉庫に空きがない';
      }
    }
    if (res) {
      this.moveSound(it);
      if (res === 'part') this.msg('一部だけ移した', 'warn');
      this.changed();
      return true;
    }
    App.sfx('ui_error');
    this.msg(fail, 'warn');
    return false;
  }

  /** Loot → player: equip into an empty slot when it fits, else the carried grids (not the pouch). */
  takeToPlayer(it, loc) {
    const slot = isGear(def(it)) ? this.emptySlotFor(it) : '';
    if (slot && this.equipTo(it, loc, slot)) return 'all';
    return this.storeIn(it, loc, this.carriedGrids(false));
  }

  /** Loot pane buttons: take everything visible (optionally only valuables). */
  takeMany(onlyValuable) {
    const g = this.lootGrid;
    if (!g) return;
    const vis = this.visibleCount(g);
    const list = [];
    for (let i = 0; i < g.items.length && i < vis; i++) {
      const it = g.items[i] && g.items[i].it;
      if (it && (!onlyValuable || isValuable(it))) list.push(it);
    }
    if (!list.length) { this.msg(onlyValuable ? '貴重品は見当たらない' : '取れる物がない', 'info'); return; }
    let moved = 0, left = 0;
    for (const it of list) {
      const loc = this.locate(it);
      if (!loc || this.ownerOf(loc) !== 'loot') continue;
      const r = this.takeToPlayer(it, loc);
      if (r === 'all') moved++; else left++;
    }
    if (moved) { this.moveSound(list[0]); if (moved > 1) App.sfx('pickup', { kind: 'cloth', delay: 0.12 }); } else App.sfx('ui_error');
    if (left) this.msg(moved ? moved + '点回収。入りきらない品がある' : '入りきらない', 'warn');
    else this.msg(moved + '点回収した', 'good');
    this.changed();
  }

  /** sortGrid with a rollback (places, rotation, stack sizes) if anything would no longer fit; a second try packs by size. */
  sortSafe(g) {
    if (!gridOk(g)) return false;
    const snap = g.items.map((e) => ({ it: e.it, x: e.x, y: e.y, r: e.it.r, n: e.it.n }));
    for (const bySize of [false, true]) {
      let rest = [];
      try { rest = sortGrid(g, bySize) || []; } catch (e) { rest = [null]; }
      if (!rest.length) { this.touched.add(g); return true; }
      g.items.length = 0;
      for (const e of snap) {
        if (e.r) e.it.r = e.r; else delete e.it.r;
        if (e.n === undefined) delete e.it.n; else e.it.n = e.n;
        g.items.push({ it: e.it, x: e.x, y: e.y });
      }
    }
    return false;
  }

  sortLoot() {
    const g = this.lootGrid;
    if (!g) return;
    const c = this.containerOf(g);
    if (c && this.visibleCount(g) < g.items.length) { this.msg('調べ終わってから整理できる', 'info'); return; }
    if (this.sortSafe(g)) { App.sfx('pickup', { kind: 'cloth' }); this.changed(); } else this.msg('整理できなかった', 'warn');
  }

  sortStash() {
    const g = this.stash;
    if (!g) return;
    if (this.sortSafe(g)) { App.sfx('pickup', { kind: 'cloth' }); this.msg('倉庫を整理した', 'good'); this.changed(); } else this.msg('整理できなかった', 'warn');
  }

  /** 「戦利品を倉庫へ」: one tap for everything a raid brought home. */
  stow() {
    const r = stowLoot(G.profile);
    this.closeCard();
    App.sfx(r.ok ? 'pickup' : 'ui_error');
    if (r.msg) this.msg(r.msg, r.ok && !r.left ? 'good' : 'warn');
    for (const v of this.views) if (v.grid) this.touched.add(v.grid);
    this.changed();
  }

  /** The button for it names how much there is, and is there only then. */
  renderStow() {
    if (!this.stowEl) return;
    const n = G.profile ? packedLoot(G.profile).length : 0;
    this.stowEl.hidden = !n;
    this.stowEl.lastChild.textContent = '手持ちの戦利品 ' + n + '点を倉庫へ移す';
  }

  unload(it) {
    const ld = it && it.ld;
    if (!ld || !ld.a || !(ld.n > 0)) return;
    const loc = this.locate(it);
    let dest;
    if (this.mode === 'raid') dest = this.carriedGrids(true);
    else dest = (loc && loc.kind === 'grid' ? [loc.grid] : []).concat(this.carriedGrids(true), [this.stash]);
    dest = dest.filter((g, i) => gridOk(g) && dest.indexOf(g) === i);
    let took = ld.n;
    for (let am; (am = unloadRounds(it));) {   // free-issue rounds come out as free-issue stacks
      const rest = this.storeNew(am, dest);
      if (rest > 0) { addRounds(it, ld.a, rest, am.issued ? rest : 0); break; }
    }
    const left = ld.n;
    took -= left;
    if (this.mode === 'raid') {
      const p = this.raid.player;
      if (p.reload && p.activeWeapon && p.activeWeapon() === it) p.reload = null;
    }
    if (took > 0) {
      App.sfx('pickup', { kind: 'ammo' });
      this.msg(left > 0 ? took + '発抜いた。残りは入りきらない' : took + '発抜いた', left > 0 ? 'warn' : 'good');
      this.changed();
    } else { App.sfx('ui_error'); this.msg('弾をしまう場所がない', 'warn'); }
  }

  split(it, n) {
    const loc = this.locate(it);
    const have = (it && it.n) || 1;
    if (!loc || !(n >= 1 && n < have)) return false;
    const part = splitStack(it, n, newItem);
    if (!part) return false;
    let grids = loc.kind === 'grid' ? [loc.grid] : [];
    const owner = this.ownerOf(loc);
    if (owner === 'self') grids = grids.concat(this.carriedGrids(true));
    else if (owner === 'stash' && this.mode === 'hub') grids = grids.concat(this.carriedGrids(true));
    for (const g of grids) {
      if (!gridOk(g)) continue;
      const sp = findSpace(g, part);
      if (sp) { this.attachGrid(g, part, sp.x, sp.y, sp.r); this.touched.add(loc.kind === 'grid' ? loc.grid : g); App.sfx('pickup', { kind: itemSoundOf(def(it)), vol: 0.7 }); this.changed(); return true; }
    }
    it.n = have;
    App.sfx('ui_error');
    this.msg('分ける場所がない', 'warn');
    return false;
  }

  dropToGround(it) {
    const raid = this.raid;
    if (this.mode !== 'raid' || !raid) return false;
    const loc = this.locate(it);
    if (!loc || this.ownerOf(loc) === 'loot') return false;
    const p = raid.player;
    this.detach(loc, it);
    try { raid.dropItem(it, p.x, p.y); } catch (e) { this.restore(loc, it); return false; }
    this.msg(def(it).name + ' を置いた', 'info');
    this.changed();
    return true;
  }

  use(it) {
    const raid = this.raid;
    if (this.mode !== 'raid' || !raid) return;
    const p = raid.player;
    let loc = this.locate(it);
    if (!loc) return;
    if (p.heal) { this.msg('治療中だ', 'warn'); return; }
    if (this.ownerOf(loc) === 'loot') {
      if (this.storeIn(it, loc, this.carriedGrids(true)) !== 'all') { this.msg('手持ちに空きがない', 'warn'); return; }
      this.changed();
      loc = this.locate(it);
    }
    let ok = false;
    try { ok = p.startHeal(raid, it); } catch (e) { ok = false; }
    if (ok) { this.closeCard(); this.msg(def(it).name + ' を使っている…', 'good'); }
    else this.msg('今は使えない', 'warn');
  }

  async sellItem(it) {
    if (this.mode !== 'hub' || !G.profile) return;
    if (!this.locate(it)) return;
    const d = def(it);
    const price = sellPrice(it, G.profile);
    const full = !!(it.g && it.g.items && it.g.items.length);
    const task = handoverWarning(G.profile, it);
    const note = task ? '\n' + task : '';
    if (hasIssued(it)) { // the broker pays nothing for issued gear: never let it go by accident
      const ok = await App.confirm('ミナトは支給品を買い取りません。\n' + d.name + (full ? '（中身ごと）' : '') + ' を ' + fmtN(price) + ' CR で手放しますか？' + note, '手放す', 'やめる');
      if (!ok) return;
    } else if (itemValue(it) >= CONFIRM_SELL || full || task) {
      const ok = await App.confirm(d.name + (full ? '（中身ごと）' : '') + ' を ' + fmtN(price) + ' CR で売りますか？' + note, '売る', 'やめる');
      if (!ok) return;
    }
    const loc = this.locate(it);   // re-check: the profile may have changed while the dialog was open
    if (!loc) return;
    let res = null;
    try { res = sell(G.profile, it, loc.kind === 'slot' ? loc.slot : loc.grid); } catch (e) { res = null; }
    if (res && res.ok) {
      if (loc.kind === 'slot') this.slotsTouched = true; else this.touched.add(loc.grid);
      App.sfx('ui_sell');
      this.msg(res.msg, 'good');
      this.closeCard();
      this.changed();
    } else { App.sfx('ui_error'); this.msg('売却できなかった', 'warn'); }
  }

  /** Card 装備 / 外す. */
  equipAction(it) {
    const loc = this.locate(it);
    if (!loc) return;
    if (loc.kind === 'slot') {
      let res = this.mode === 'hub' ? this.storeIn(it, loc, [this.stash]) : this.storeIn(it, loc, this.carriedGrids(false));
      if (!res && this.mode === 'raid' && this.lootGrid) res = this.storeIn(it, loc, [this.lootGrid]);
      if (res) { this.moveSound(it); this.closeCard(); this.changed(); return; }
      App.sfx('ui_error');
      this.msg(it.g && it.g.items.length && this.mode === 'raid' ? '中身の入ったバッグはしまえない' : 'しまう場所がない', 'warn');
      return;
    }
    const slot = this.equipSlotFor(it);
    if (slot && this.equipTo(it, loc, slot)) { App.sfx('ui.equip'); this.closeCard(); this.changed(); return; }
    App.sfx('ui_error');
    this.msg('入れ替える場所がない', 'warn');
  }

  /** After any change: re-render what was touched, notify the game. */
  changed() {
    const raid = this.raid;
    if (this.mode === 'raid' && raid) {
      try { raid.onInventoryChanged(); } catch (e) { /* keep the UI alive */ }
      const p = raid.player;
      if (p && p.heal && p.heal.it) { // the med being used left the carried grids → cancel
        const f = this.locate(p.heal.it);
        if (!f || f.kind !== 'grid' || !this.isCarried(f.grid)) { try { p.cancelHeal(); } catch (e) { p.heal = null; } }
      }
    } else if (this.mode === 'hub') {
      try { if (this.opts && typeof this.opts.onChange === 'function') this.opts.onChange(); } catch (e) { console.error(e); }
      try { App.save(); } catch (e) { /* storage may throw */ }
    }
    if (!this.root) { this.touched.clear(); this.slotsTouched = false; return; }
    const slots = this.slotsTouched;
    this.slotsTouched = false;
    if (slots) { this.renderSlots(); this.syncCarried(); }
    for (const v of this.views) if (v.grid && (this.touched.has(v.grid) || slots)) v.render();
    this.touched.clear();
    this.renderTotals();
    if (this.mode === 'raid') this.renderLootHead();
    if (this.cardEl && this.cardIt && !this.locate(this.cardIt)) this.closeCard();
    else if (this.cardEl && this.cardIt) this.openCard(this.cardIt, null, true);
  }

  // ---------------------------------------------------------- DOM: build
  buildCommon(root) {
    this.root = root;
    this.slots = {};
    const slotBox = h('div', 'inv-slots');
    for (const k of SLOTS) {
      const el = h('div', 'is is-' + k);
      el._slot = k;
      const sil = h('img', 'is-sil');
      sil.alt = ''; sil.draggable = false;
      const lab = h('span', 'is-l', SLOT_SHORT[k] || SLOT_NAMES[k] || k);
      el.append(sil, lab);
      slotBox.appendChild(el);
      this.slots[k] = { el, sil, lab, it: null, itEl: null, silKey: null };
    }
    this.slotBox = slotBox;
    this.carried = {
      rig: new GridView(this, 'rig', SLOT_NAMES.rig),
      pockets: new GridView(this, 'pockets', SLOT_NAMES.pockets),
      pouch: new GridView(this, 'pouch', SLOT_NAMES.pouch),
      bp: new GridView(this, 'bp', SLOT_NAMES.backpack),
    };
    const shield = h('span', 'igw-ic');
    shield.innerHTML = SVG_SHIELD;
    this.carried.pouch.head.insertBefore(shield, this.carried.pouch.lab);
    this.carried.pouch.el.title = '倒れても中身は残る。メイン武器とアーマーは入らない';
    this.carriedBox = h('div', 'inv-grids');
    for (const k of ['rig', 'pockets', 'pouch', 'bp']) { this.carriedBox.appendChild(this.carried[k].el); this.views.push(this.carried[k]); }
    root.addEventListener('pointerdown', (e) => {
      this.downBtn = e.target && e.target.closest ? e.target.closest('button[data-a]') : null;
      this.downT = performance.now();
      onDown(this, e);
    });
    root.addEventListener('touchmove', (e) => { if (drag && drag.s === this && e.cancelable) e.preventDefault(); }, { passive: false });
    root.addEventListener('contextmenu', (e) => { if (e.target && e.target.closest && e.target.closest('.ii, .is')) e.preventDefault(); });
    root.addEventListener('scroll', () => { if (drag && drag.s === this) this.rectsDirty = true; }, true);
    root.addEventListener('click', (e) => this.onClick(e));
    if (typeof ResizeObserver !== 'undefined') {
      try { this.ro = new ResizeObserver(() => this.scheduleLayout()); this.ro.observe(root); } catch (e) { this.ro = null; }
    }
  }

  buildRaid(host) {
    const root = h('div', 'inv-root inv-raid land');
    this.buildCommon(root);
    const head = h('div', 'inv-head');
    head.appendChild(h('h2', 'inv-title', '所持品'));
    const stats = h('div', 'inv-stats');
    const sw = h('span', 'inv-stat');
    this.wEl = h('b', 'num', '0.0');
    sw.append(this.wEl, h('small', '', 'kg'));
    const sv = h('span', 'inv-stat');
    this.vEl = h('b', 'num', '0');
    sv.append(this.vEl, h('small', '', 'CR'));
    const hp = h('span', 'inv-stat inv-hp');
    this.hpEl = h('b', 'num', '0');
    this.hpMaxEl = h('small', '', '/100');
    hp.append(h('small', 'inv-hp-l', 'HP'), this.hpEl, this.hpMaxEl);
    this.hpChip = hp;
    this.bleedEl = h('span', 'inv-bleed');
    this.bleedEl.innerHTML = SVG_DROP;
    this.bleedN = h('b', 'num', '');
    this.bleedEl.append(h('small', '', '出血'), this.bleedN);
    this.bleedEl.hidden = true;
    stats.append(hp, this.bleedEl, sw, sv);
    const x = button('inv-x', '', 'close');
    x.innerHTML = SVG_X;
    x.setAttribute('aria-label', '閉じる');
    head.append(stats, x);
    const body = h('div', 'inv-body');
    const self = h('div', 'inv-self');
    this.slotCol = h('section', 'inv-col inv-slotcol');
    this.slotCol.appendChild(this.slotBox);
    this.carriedCol = h('section', 'inv-col inv-carried');
    this.carriedCol.appendChild(this.carriedBox);
    self.append(this.slotCol, this.carriedCol);
    this.selfEl = self;
    // loot pane
    const loot = h('section', 'inv-col inv-loot');
    const lh = h('div', 'il-head');
    const row = h('div', 'il-row');
    this.lootName = h('h3', 'il-name', '');
    this.lootSt = h('span', 'il-st', '');   // data-w: a word before the number, dropped where the head is narrow (inv.css)
    row.append(this.lootName, this.lootSt);
    this.lootProg = h('div', 'il-prog');
    this.lootBar = h('i', '');
    this.lootProg.appendChild(this.lootBar);
    const btns = h('div', 'il-btns');
    this.btnAll = button('btn il-b', '全回収', 'takeall');
    this.btnVal = button('btn il-b', '貴重品', 'takeval');
    this.btnSort = button('btn il-b ghost', '整理', 'sortloot');
    btns.append(this.btnAll, this.btnVal, this.btnSort);
    lh.append(row, this.lootProg, btns);
    this.lootScroll = h('div', 'il-scroll');
    this.lootView = new GridView(this, 'loot', '');
    this.lootView.head.hidden = true;
    this.lootScroll.appendChild(this.lootView.el);
    this.views.push(this.lootView);
    this.groundEl = h('div', 'il-empty');
    this.groundEl.appendChild(h('p', 'il-hint', '近くの箱や遺体を調べると、中身がここに出る。'));
    this.groundDrop = h('div', 'il-drop', 'ここで離すと足元に置く');
    this.groundEl.appendChild(this.groundDrop);
    loot.append(lh, this.lootScroll, this.groundEl);
    this.lootCol = loot;
    this.lootHead = lh;
    body.append(self, loot);
    this.msgEl = h('div', 'inv-msg');
    this.flashEl = h('div', 'inv-flash');
    this.hitEl = h('div', 'inv-hit');
    this.hitArrow = h('span', 'inv-hit-a');
    this.hitArrow.innerHTML = SVG_ARROW;
    this.hitTxt = h('span', 'inv-hit-t', '被弾中');
    this.hitEl.append(this.hitArrow, this.hitTxt);
    root.append(head, body, this.hitEl, this.msgEl, this.flashEl);
    host.appendChild(root);
    this.host = host;
  }

  buildHub(el) {
    const root = h('div', 'inv-root inv-hub land');
    this.buildCommon(root);
    const body = h('div', 'inv-body');
    const self = h('div', 'inv-self');
    this.slotCol = h('section', 'inv-col inv-slotcol');
    const sum = h('div', 'inv-sum');
    const sw = h('span', 'inv-stat');
    this.wEl = h('b', 'num', '0.0');
    sw.append(h('small', '', '重量'), this.wEl, h('small', '', 'kg'));
    const sv = h('span', 'inv-stat');
    this.vEl = h('b', 'num', '0');
    sv.append(h('small', '', '価値'), this.vEl, h('small', '', 'CR'));
    sum.append(sw, sv);
    this.slotCol.append(sum, this.slotBox);
    this.carriedCol = h('section', 'inv-col inv-carried');
    self.append(this.slotCol, this.carriedCol);
    this.selfEl = self;
    const st = h('section', 'inv-col inv-stash');
    const sh = h('div', 'ist-head');
    const chips = h('div', 'ist-chips');
    this.chipEls = [];
    for (const [k, label] of FILTERS) {
      const c = button('chip' + (k === this.filter ? ' on' : ''), label, 'filter');
      c.dataset.f = k;
      chips.appendChild(c);
      this.chipEls.push(c);
    }
    const sort = button('btn ist-sort', '', 'sortstash');
    sort.innerHTML = SVG_SORT + '<span>整理</span>';
    sh.append(chips, sort);
    this.stowEl = button('btn ist-stow', '', 'stow');
    this.stowEl.innerHTML = SVG_STOW + '<span></span>';
    this.stowEl.hidden = true;
    this.stashScroll = h('div', 'ist-scroll');
    st.append(sh, this.stowEl, this.stashScroll);
    this.stashCol = st;
    body.append(self, st);
    root.appendChild(body);
    this.carriedCol.appendChild(this.carriedBox);
    this.stashView = new GridView(this, 'stash', '倉庫');
    this.stashView.filter = null;
    this.stashScroll.appendChild(this.stashView.el);
    this.views.push(this.stashView);
    el.appendChild(root);
    this.host = el;
  }

  destroy() {
    if (drag && drag.s === this) { endDrag(false); if (ghost) ghost.classList.remove('on'); }
    if (press && press.s === this) cancelPress();
    this.closeCard();
    if (this.ro) { try { this.ro.disconnect(); } catch (e) { /* ignore */ } this.ro = null; }
    if (this.layoutRaf) { cancelAnimationFrame(this.layoutRaf); this.layoutRaf = 0; }
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
    this.root = null;
  }

  // ---------------------------------------------------------- DOM: layout
  scheduleLayout() {
    if (this.layoutRaf) return;
    this.layoutRaf = requestAnimationFrame(() => {
      this.layoutRaf = 0;
      if (!this.root || (this.mode === 'raid' && !this.open)) return;
      if (this.applyLayout()) this.renderAll(true);
      this.refitCard();
    });
  }

  /** Pick layout + cell size from the root's size. Returns true when anything changed. */
  applyLayout() {
    const root = this.root;
    if (!root) return false;
    // clientWidth counts the padding, and in a raid that padding is the notch
    const pad = getComputedStyle(root), px = (v) => parseFloat(v) || 0;
    const W = (root.clientWidth || window.innerWidth || 800) - px(pad.paddingLeft) - px(pad.paddingRight);
    const H = (root.clientHeight || window.innerHeight || 400) - px(pad.paddingTop) - px(pad.paddingBottom);
    const inv = this.inv;
    const bpW = inv && inv.backpack && gridOk(inv.backpack.g) ? inv.backpack.g.w : 0;
    const rigW = inv && inv.rig && gridOk(inv.rig.g) ? inv.rig.g.w : 0;
    const carriedCols = Math.max(6, bpW, rigW + 2);
    let layout, cell, maxCell = W >= 1000 && H >= 600 ? 56 : 48;
    if (this.mode === 'raid') {
      const lg = this.lootGrid;
      const lootCols = lg ? Math.max(4, lg.w) : 5;
      if (W >= 560 && W >= H * 1.05) {
        layout = 'land';
        // slots column ≈ 3 cells, carried, loot; fixed px: paddings, gaps, borders
        cell = Math.floor((W - 96) / (3.1 + carriedCols + lootCols));
      } else {
        layout = 'port';
        cell = Math.floor((W - 32) / Math.max(carriedCols, lootCols));
      }
      cell = Math.max(layout === 'land' ? 26 : 32, Math.min(maxCell, cell));
    } else {
      if (W >= 1020 && W >= H) {
        layout = 'wide';
        cell = Math.floor((W - 110) / (3.1 + carriedCols + 10));
      } else if (W >= 480 && W >= H * 1.05) {   // landscape phones (the SE's hub pane is ~590 px wide)
        layout = 'land';
        cell = Math.floor((W - 84) / (carriedCols + 10));
      } else {
        layout = 'port';
        cell = Math.floor((W - 30) / 10);
      }
      cell = Math.max(layout === 'land' ? 25 : 28, Math.min(maxCell, cell));
    }
    const changed = layout !== this.layout || cell !== this.cell;
    if (layout !== this.layout) {
      root.classList.remove('land', 'port', 'wide');
      root.classList.add(layout);
      this.layout = layout;
    }
    if (cell !== this.cell || changed) {
      this.cell = cell;
      this.iconCell = iconCellFor(cell);
      const tile = Math.max(this.mode === 'hub' ? 52 : 48, Math.round(cell * (layout === 'port' ? 1.75 : 1.5)));   // hub: tiles stay readable
      root.style.setProperty('--cell', cell + 'px');
      root.style.setProperty('--tile', tile + 'px');
      root.style.setProperty('--ccols', String(carriedCols));
      for (const v of this.views) v.invalidate();
      const small = this.mode === 'raid' && layout === 'land' && cell < 43;
      for (const k of SLOTS) this.slots[k].lab.textContent = (small && SLOT_TINY[k]) || SLOT_SHORT[k] || SLOT_NAMES[k] || k;
      this.carried.pouch.lab.textContent = small ? 'ポーチ' : SLOT_NAMES.pouch;
    }
    this.scrollers = this.computeScrollers();
    return changed;
  }

  computeScrollers() {
    const out = [];
    if (this.mode === 'raid') {
      if (this.layout === 'port') out.push(this.selfEl, this.lootScroll);
      else out.push(this.slotCol, this.carriedCol, this.lootScroll);
    } else {
      if (this.layout === 'wide') out.push(this.slotCol, this.carriedCol, this.stashScroll);
      else out.push(this.selfEl, this.stashScroll);
    }
    return out;
  }

  // ---------------------------------------------------------- DOM: render
  renderAll(force) {
    if (!this.root) return;
    if (force) { for (const v of this.views) v.invalidate(); for (const k of SLOTS) { const sl = this.slots[k]; sl.silKey = null; if (sl.itEl) sl.itEl._ik = null; } }
    this.renderSlots();
    this.syncCarried();
    if (this.mode === 'raid') this.syncLoot();
    if (this.stashView) { this.stashView.setGrid(this.stash); this.applyFilter(); }
    for (const v of this.views) if (v.grid) v.render();
    this.renderTotals();
    if (this.mode === 'raid') this.renderLootHead();
  }

  repaint() { this.renderAll(true); }

  renderSlots() {
    const inv = this.inv;
    if (!this.slots) return;
    for (const k of SLOTS) {
      const sl = this.slots[k];
      const it = inv ? inv[k] || null : null;
      const sk = (iconURL ? 'i' : 't') + this.iconCell;
      if (sl.silKey !== sk) {
        sl.silKey = sk;
        const src = iconSrc(def(SLOT_SIL[k]), 0, this.iconCell);
        if (src) { sl.sil.src = src; sl.sil.hidden = false; } else { sl.sil.removeAttribute('src'); sl.sil.hidden = true; }
      }
      if (it) {
        if (!sl.itEl) { sl.itEl = itemEl(); sl.itEl._slot = k; sl.el.appendChild(sl.itEl); }
        const el = sl.itEl;
        el._it = it;
        el._view = null;
        el._slot = k;
        const d = def(it);
        paintItem(el, it, this, Math.max(2, d.w || 1), (drag && drag.it === it ? ' drag-src' : ''));
        sl.el.classList.add('full');
      } else {
        if (sl.itEl) { sl.itEl.remove(); sl.itEl = null; }
        sl.el.classList.remove('full');
      }
      sl.it = it;
    }
    this.slotSigV = this.slotSig();
  }

  slotSig() {
    const inv = this.inv;
    if (!inv) return 0;
    let s = 17;
    for (let i = 0; i < SLOTS.length; i++) {
      const it = inv[SLOTS[i]];
      s = (s * 31 + (it ? idOf(it) * 7 + Math.ceil(it.d || 0) * 3 + (it.ld ? it.ld.n | 0 : 0) : 0)) | 0;
    }
    return s;
  }

  syncCarried() {
    const inv = this.inv;
    const c = this.carried;
    if (!c) return;
    c.pockets.setGrid(inv && gridOk(inv.pockets) ? inv.pockets : null);
    c.pouch.setGrid(inv && gridOk(inv.pouch) ? inv.pouch : null);
    c.rig.setGrid(inv && inv.rig && gridOk(inv.rig.g) ? inv.rig.g : null);
    c.bp.setGrid(inv && inv.backpack && gridOk(inv.backpack.g) ? inv.backpack.g : null);
    c.rig.setLabel(inv && inv.rig ? def(inv.rig).name : SLOT_NAMES.rig);
    c.bp.setLabel(inv && inv.backpack ? def(inv.backpack).name : SLOT_NAMES.backpack);
    for (const k of ['pockets', 'pouch', 'rig', 'bp']) if (c[k].grid && c[k].sig !== gridSig(c[k].grid, Infinity)) c[k].render();
    // carried column width follows the widest grid
    const bpW = c.bp.grid ? c.bp.grid.w : 0, rigW = c.rig.grid ? c.rig.grid.w : 0;
    const cols = String(Math.max(6, bpW, rigW + 2));
    if (this.root && this.root.style.getPropertyValue('--ccols') !== cols) { this.root.style.setProperty('--ccols', cols); this.scheduleLayout(); }
  }

  /** Bind the loot pane to raid.looting (or hide it). */
  syncLoot() {
    const l = this.raid ? this.raid.looting : null;
    this.loot = l;
    const g = l && gridOk(l.grid) ? l.grid : null;
    this.lootView.setGrid(g);
    this.lootCol.classList.toggle('has', !!g);
    if (this.root) this.root.classList.toggle('looting', !!g);
    this.lootHeadKey = null;
    if (g) this.lootView.render();
    this.renderLootHead();
  }

  setLoot(l) {
    const prevW = this.lootView.grid ? this.lootView.grid.w : -1;
    this.syncLoot();
    if (this.cardEl && this.cardIt && !this.locate(this.cardIt)) this.closeCard();
    const w = l && l.grid ? l.grid.w : -1;
    if (w !== prevW) this.scheduleLayout();
  }

  renderLootHead() {
    if (this.mode !== 'raid' || !this.lootHead) return;
    const l = this.raid ? this.raid.looting : null;
    const g = this.lootView.grid;
    if (!l || !g) return;
    const c = this.containerOf(g);
    const vis = this.visibleCount(g);
    const n = g.items.length;
    let st, word = '', prog = -1;
    if (c && vis < n) { st = vis + ' / ' + n; word = '調査中… '; prog = n ? vis / n : 1; }
    else if (!n) st = '空';
    else st = n + '点';
    const key = (l.name || '') + '|' + st;
    if (key !== this.lootHeadKey) {
      this.lootHeadKey = key;
      this.lootName.textContent = l.name || (l.type === 'ground' ? '地面' : '');
      this.lootSt.textContent = st;
      this.lootSt.dataset.w = word;
      this.lootProg.hidden = prog < 0;
      if (prog >= 0) this.lootBar.style.transform = 'scaleX(' + prog.toFixed(3) + ')';
      const any = vis > 0;
      this.btnAll.disabled = !any;
      this.btnVal.disabled = !any;
      this.btnSort.disabled = !n || (!!c && vis < n);
    }
  }

  renderTotals() {
    this.renderStow();
    if (!this.wEl) return;
    let kg = 0, cr = 0;
    try {
      if (this.mode === 'raid' && this.raid) {
        const p = this.raid.player;
        kg = p.totalWeight();
        cr = this.raid.carriedValue();
      } else {
        const inv = this.inv;
        if (inv) {
          for (const k of SLOTS) { const it = inv[k]; if (it) { kg += itemWeight(it); cr += itemValue(it); } }
          for (const g of [inv.pockets, inv.pouch]) if (gridOk(g)) for (const e of g.items) { kg += itemWeight(e.it); cr += itemValue(e.it); }
        }
      }
    } catch (e) { /* odd data */ }
    const w = fmtKg(kg), v = fmtN(cr);
    if (w !== this.totW) {
      this.totW = w;
      this.wEl.textContent = w;
      const soft = (PLAYER.weight && PLAYER.weight.soft) || 25, hard = (PLAYER.weight && PLAYER.weight.hard) || 40;
      const cls = kg > hard ? 'num over2' : kg > soft ? 'num over' : 'num';
      if (this.wEl.className !== cls) this.wEl.className = cls;
    }
    if (v !== this.totV) { this.totV = v; this.vEl.textContent = v; }
  }

  applyFilter() {
    if (!this.stashView) return;
    const f = this.filter;
    this.stashView.filter = f === 'all' ? null : (d) => catOf(d) === f;
    if (this.chipEls) for (const c of this.chipEls) c.classList.toggle('on', c.dataset.f === f);
  }

  // ---------------------------------------------------------- per frame (raid)
  update(raid, dt) {
    if (!this.open || !this.root) return;
    if (raid !== this.raid) { this.raid = raid; this.loot = undefined; this.renderAll(true); }
    const p = raid.player;
    if (!p || p.dead || raid.state !== 'play') { if (this === raidS) InvUI.close(); else this.open = false; return; }
    if (raid.looting !== this.loot) this.setLoot(raid.looting);
    const v = this.lootView;
    if (this.loot && this.loot.type === 'container' && v.grid) {
      const c = this.loot.obj;
      if (c && !c.searched) {
        if (this.visibleCount(v.grid) !== v.vis) { v.render(); this.renderLootHead(); }
        const el = v.searchEl;
        if (el) {
          let q = Math.round(((c.searchT || 0) / (v.need || 1)) * 50);
          q = q < 0 ? 0 : q > 50 ? 50 : q;
          if (q !== v.sweepQ) { v.sweepQ = q; el._sw.style.transform = SCALE_X[q]; }
        }
      } else if (v.searchEl || v.vis !== Infinity && v.vis < v.grid.items.length) { v.render(); this.renderLootHead(); }
    }
    const ht = p.hurtT;
    if (ht < this.lastHurt) { this.flash(); this.hitBanner(p); }
    this.lastHurt = ht;
    this.renderVitals(p);
    if (this.hitT > 0) { this.hitT -= dt; if (this.hitT <= 0) this.hitEl.classList.remove('on'); }
    if (this.msgT > 0) { this.msgT -= dt; if (this.msgT <= 0) this.msgEl.classList.remove('on'); }
    this.sigT += dt;
    if (this.sigT >= SIG_EVERY && !drag) { this.sigT = 0; this.checkSigs(); }
  }

  /** Re-render grids/slots changed outside the UI (reload took ammo, a heal used a med, armor got hit). */
  checkSigs() {
    let any = false;
    const ss = this.slotSig();
    if (ss !== this.slotSigV) { this.renderSlots(); this.syncCarried(); any = true; }
    for (let i = 0; i < this.views.length; i++) {
      const v = this.views[i];
      const g = v.grid;
      if (!g || v.el.hidden) continue;
      if (gridSig(g, this.visibleCount(g)) !== v.sig) { v.render(); any = true; }
    }
    if (any) {
      this.renderTotals();
      if (this.mode === 'raid') this.renderLootHead();
      if (this.cardEl && this.cardIt) { if (!this.locate(this.cardIt)) this.closeCard(); else this.openCard(this.cardIt, null, true); }
    }
  }

  /** HP chip (current / max, red when low) and bleed count in the raid header; DOM touched on change only. */
  renderVitals(p) {
    if (!this.hpEl || !p) return;
    const max = Math.max(1, Math.round(p.maxHp || 100)), hp = Math.max(0, Math.ceil(p.hp || 0));
    if (hp !== this.hpV || max !== this.hpMaxV) {   // numbers compared: no per-frame allocation
      this.hpV = hp; this.hpMaxV = max;
      this.hpEl.textContent = String(hp);
      this.hpMaxEl.textContent = '/' + max;
      this.hpChip.classList.toggle('low', hp < max * HP_LOW);
    }
    const bl = p.bleed | 0;
    if (bl !== this.bleedV) {
      this.bleedV = bl;
      this.bleedEl.hidden = bl <= 0;
      if (bl > 0) this.bleedN.textContent = '×' + bl;
    }
  }

  /** First hit while the overlay is open: short 被弾中 banner pointing toward the attacker. */
  hitBanner(p) {
    if (!this.hitEl || !this.hitArmed) return;
    this.hitArmed = false;
    const a = p.lastAttacker;
    let ang = NaN;
    if (a && Number.isFinite(a.x) && Number.isFinite(a.y) && (a.x !== p.x || a.y !== p.y)) ang = Math.atan2(a.y - p.y, a.x - p.x);
    if (Number.isFinite(ang)) {
      const sec = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
      this.hitTxt.textContent = '被弾中・' + DIR_8[sec] + 'から';
      this.hitArrow.style.transform = 'rotate(' + Math.round(ang * 180 / Math.PI) + 'deg)';
      this.hitArrow.hidden = false;
    } else {
      this.hitTxt.textContent = '被弾中';
      this.hitArrow.hidden = true;
    }
    this.hitEl.classList.add('on');
    this.hitT = HIT_BANNER;
  }

  flash() {
    const el = this.flashEl;
    if (!el) return;
    try {
      if (el.animate) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' }); return; }
    } catch (e) { /* fall through */ }
    el.classList.add('on');
    setTimeout(() => el.classList.remove('on'), 300);
  }

  msg(text, kind = 'info', secs = 2.4) {
    if (this.mode === 'hub') { try { App.toast(text, kind); } catch (e) { /* ignore */ } return; }
    if (!this.msgEl) return;
    this.msgEl.innerHTML = tx(text);
    this.msgEl.className = 'inv-msg on ' + kind;
    this.msgT = secs;
  }

  // ---------------------------------------------------------- clicks (buttons)
  onClick(e) {
    const b = e.target && e.target.closest ? e.target.closest('button[data-a]') : null;
    if (!b || !this.root || !this.root.contains(b) || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'close') {
      // a click right after opening that did not start on × is a ghost of the tap that opened the overlay
      if (performance.now() - this.openT < CLOSE_GUARD && !(this.downBtn === b && this.downT >= this.openT)) return;
      InvUI.close();
      return;
    }
    if (a === 'takeall') { this.takeMany(false); return; }
    if (a === 'takeval') { this.takeMany(true); return; }
    if (a === 'sortloot') { this.sortLoot(); return; }
    if (a === 'sortstash') { this.sortStash(); return; }
    if (a === 'stow') { this.stow(); return; }
    if (a === 'filter') {
      this.filter = b.dataset.f || 'all';
      this.applyFilter();
      if (this.stashView) { this.stashView.sig = NaN; this.stashView.render(); }
      App.sfx('ui_click');
      return;
    }
    if (a.startsWith('c-')) this.cardAction(a.slice(2), b);
  }

  // ---------------------------------------------------------- item card
  closeCard() {
    if (this.cardEl) { this.cardEl.remove(); this.cardEl = null; }
    this.cardIt = null;
  }

  /** After a resize / rotation: sheet mode below 560 px, otherwise re-place and clamp inside the overlay. */
  refitCard() {
    const card = this.cardEl, root = this.root;
    if (!card || !root) return;
    const W = root.clientWidth;
    if (W < 560) {
      if (!card.classList.contains('sheet') || card.style.left || card.style.top) {
        card.classList.add('sheet');
        card.style.left = ''; card.style.top = '';
      }
      return;
    }
    if (card.classList.contains('sheet')) {
      card.classList.remove('sheet');
      this.placeCard(card, this.cardIt ? this.elOf(this.cardIt) : null, null);
    } else this.placeCard(card, null, { l: card.style.left, t: card.style.top, sheet: false });
    this.cardMore();
  }

  /**
   * Show details + actions for an item. anchor = element to sit next to (null keeps the current spot).
   * @param {object} it @param {HTMLElement|null} anchor @param {boolean} [keep] refresh in place
   */
  openCard(it, anchor, keep) {
    if (!this.root) return;
    const loc = this.locate(it);
    if (!loc) { this.closeCard(); return; }
    const prev = this.cardEl;
    const prevPos = keep && prev ? { l: prev.style.left, t: prev.style.top, sheet: prev.classList.contains('sheet') } : null;
    // a refresh in place keeps the split row (and its value) and the card's scroll position
    const prevSplit = keep && prev && prev._it === it && prev._range && prev._range.offsetParent !== null ? Number(prev._range.value) || 0 : 0;
    const prevScroll = keep && prev ? prev.scrollTop : 0;
    const d = def(it);
    const owner = this.ownerOf(loc);
    const card = h('div', 'icard r' + rarOf(d));
    card.setAttribute('role', 'dialog');
    const x = button('icard-x', '', 'c-close');
    x.innerHTML = SVG_X;
    x.setAttribute('aria-label', '閉じる');
    const top = h('div', 'icard-top');
    const ic = h('div', 'icard-ic');
    const src = iconSrc(d, 0, 48);
    if (src) { const im = h('img', ''); im.alt = ''; im.src = src; im.draggable = false; ic.appendChild(im); }
    else ic.appendChild(h('span', 'icard-ict', d.short || '?'));
    const tt = h('div', 'icard-tt');
    const title = h('h3', 'icard-n');
    title.innerHTML = nm(d.name || '不明なアイテム');
    tt.appendChild(title);
    const sub = h('div', 'icard-t');
    sub.appendChild(h('span', 'icard-rar', RARITY_NAMES[rarOf(d)] || ''));
    sub.appendChild(document.createTextNode(TYPE_NAMES[d.type] || d.type || ''));
    if (hasIssued(it)) sub.appendChild(h('span', 'icard-tag', it.issued ? '支給品' : '支給品入り'));
    if (!it.issued && isHotItem(G.profile, it.id)) sub.appendChild(h('span', 'icard-tag', '特需'));
    tt.appendChild(sub);
    const [w, hh] = itemSize(it), val = itemValue(it);
    const worth = h('div', 'icard-val');
    for (const [k, v] of w * hh > 1 ? [['価値', val], ['1マス', val / (w * hh)]] : [['価値', val]]) {
      const s = h('span', '', k + ' ');
      s.append(h('b', 'num', fmtN(v)), ' CR');
      worth.appendChild(s);
    }
    tt.appendChild(worth);
    top.append(ic, tt);
    card.append(x, top);
    if (d.desc) { const p = h('p', 'icard-d'); p.innerHTML = tx(d.desc); card.appendChild(p); }
    const dl = h('dl', 'icard-st');
    const row = (k, v, cls) => { const r = h('div', cls || ''); r.append(h('dt', '', k), h('dd', '', v)); dl.appendChild(r); return r; };
    this.statRows(it, d, row);
    row('重量', fmtKg(itemWeight(it)) + ' kg');
    row('サイズ', (d.w || 1) + '×' + (d.h || 1));
    card.appendChild(dl);
    // actions
    const acts = h('div', 'icard-act');
    const add = (label, a, cls) => { const b = button('btn ' + (cls || ''), label, 'c-' + a); acts.appendChild(b); return b; };
    const raid = this.mode === 'raid';
    if (raid && owner === 'loot') add('取る', 'quick', 'primary');
    if (raid && d.type === 'med') add('使う', 'use', owner === 'loot' ? '' : 'primary');
    if (isGear(d)) add(loc.kind === 'slot' ? '外す' : '装備', 'equip', !raid || owner !== 'loot' ? 'primary' : '');
    if (raid && owner !== 'loot' && this.lootGrid) add('移す', 'quick');
    if (!raid) add(owner === 'stash' ? '装備欄へ' : '倉庫へ', 'quick');
    if (d.type === 'weapon' && it.ld && it.ld.n > 0 && it.ld.a) add('弾を抜く', 'unload');
    if (d.stack && (it.n || 1) > 1) add('分割', 'split');
    if (raid && owner !== 'loot') add('捨てる', 'drop', 'danger');
    if (!raid) add('売る', 'sell', 'danger').appendChild(h('span', 'num', fmtN(sellPrice(it, G.profile)) + ' CR'));
    card.appendChild(acts);
    if (d.stack && (it.n || 1) > 1) {
      const sp = h('div', 'icard-split');
      sp.hidden = true;
      const rng = h('input', 'icard-range');
      rng.type = 'range';
      rng.min = '1';
      rng.max = String((it.n || 1) - 1);
      rng.value = String(Math.max(1, Math.floor((it.n || 1) / 2)));
      const out = h('b', 'num icard-sn', rng.value);
      rng.addEventListener('input', () => { out.textContent = rng.value; });
      const go = button('btn primary', '分ける', 'c-splitgo');
      const back = button('btn ghost', '戻る', 'c-splitback');
      sp.append(rng, out, go, back);
      card.appendChild(sp);
      card._range = rng;
      if (prevSplit) {
        rng.value = String(Math.min(prevSplit, (it.n || 1) - 1));
        out.textContent = rng.value;
        sp.hidden = false;
        acts.hidden = true;
      }
    }
    card._it = it;
    if (prev) prev.remove();
    this.cardEl = card;
    this.cardIt = it;
    this.root.appendChild(card);
    this.placeCard(card, anchor || (prevPos ? null : this.elOf(it)), prevPos);
    if (prevScroll) card.scrollTop = prevScroll;
    card.addEventListener('scroll', () => this.cardMore(), { passive: true });
    this.cardMore();
  }

  /** The last line above the buttons fades while there is more to scroll to. */
  cardMore() {
    const c = this.cardEl;
    if (c) c.classList.toggle('more', c.scrollHeight - c.clientHeight - c.scrollTop > 6);
  }

  /** Keep the card inside the overlay after its content changed (split row shown / hidden). */
  fitCard(toEnd) {
    const card = this.cardEl, root = this.root;
    if (!card || !root) return;
    if (!card.classList.contains('sheet')) {
      const H = root.clientHeight, ch = card.offsetHeight;
      const t = parseFloat(card.style.top) || 0;
      const nt = Math.max(8, Math.min(H - ch - 8, t));
      if (nt !== t) card.style.top = Math.round(nt) + 'px';
    }
    if (toEnd) card.scrollTop = card.scrollHeight;
    this.cardMore();
  }

  /** Med use time ×: the raid player's (set at spawn from the 隠れ家 医務室), in the hub what the next raid gets. */
  healMul() {
    let m = 1;
    try { m = this.mode === 'raid' ? (this.raid && this.raid.player ? this.raid.player.healMul : 1) : raidPerks(G.profile).healMul; } catch (e) { m = 1; }
    return Number.isFinite(m) && m > 0 ? m : 1;
  }

  /** Type-specific stat rows. */
  statRows(it, d, row) {
    const pct = (v) => Math.round(v * 100) + '%';
    switch (d.type) {
      case 'weapon': {
        row('口径', CALIBER_NAMES[d.caliber] || d.caliber || '-');
        row('装弾数', (d.mag || 0) + '発');
        row('連射速度', (d.rpm || 0) + ' RPM');
        row('射撃', d.auto ? '連射' : '単発');
        const ld = it.ld;
        row('装填中', ld && ld.n > 0 && ld.a ? ld.n + '発 · ' + (def(ld.a).short || def(ld.a).name) : '空');
        break;
      }
      case 'ammo':
        row('口径', CALIBER_NAMES[d.caliber] || d.caliber || '-');
        row('威力', String(d.dmg || 0) + ((d.pellets || 1) > 1 ? ' ×' + d.pellets : ''));
        row('貫通力', String(d.pen || 0));
        row('対装甲', pct(d.armorDmg || 0));
        row('数量', (it.n || 1) + ' / ' + (d.stack || 1));
        break;
      case 'armor':
      case 'helmet': {
        row('防護等級', 'クラス' + (d.tier || 1));
        const dur = d.dur || 1, cur = Math.max(0, it.d ?? dur);
        const r = row('耐久', Math.ceil(cur) + ' / ' + dur);
        const bar = h('i', 'icard-bar');
        bar.style.setProperty('--p', String(Math.max(0, Math.min(1, cur / dur))));
        r.appendChild(bar);
        if (d.speedMul && d.speedMul < 1) row('移動速度', '-' + pct(1 - d.speedMul));
        break;
      }
      case 'rig':
      case 'backpack': {
        const g = it.g;
        const gw = (g && g.w) || (d.grid && d.grid[0]) || 0, gh = (g && g.h) || (d.grid && d.grid[1]) || 0;
        row('容量', gw + '×' + gh + '（' + gw * gh + 'マス）');
        row('中身', (g && g.items ? g.items.length : 0) + '点');
        if (d.speedMul && d.speedMul < 1) row('移動速度', '-' + pct(1 - d.speedMul));
        break;
      }
      case 'med': {
        const u = d.use || {};
        const mul = this.healMul();
        const t = Math.round((u.time || 2) * mul * 100) / 100;   // as Actor.startHeal computes it
        // with the 医務室 perk the row spans the card (no ellipsis) and comes first, so the 2-column grid keeps no gap
        if (mul < 1) row('使用時間', t + '秒（医務室 -' + Math.round((1 - mul) * 100) + '%）', 'wide hi');
        if (u.heal) row('回復', '+' + u.heal + ' HP');
        row('止血', u.stopBleed ? '可' : '不可');
        if (u.stamina) row('スタミナ', '全回復');
        if (mul >= 1) row('使用時間', t + '秒');
        if ((d.uses || 1) > 1) row('残り', (it.q ?? d.uses) + ' / ' + d.uses + '回');
        break;
      }
      case 'key':
        row('用途', d.opens === 'vault' ? '保管庫の扉を開ける' : '扉を開ける', 'wide');
        break;
      default:
        if (d.stack) row('数量', (it.n || 1) + ' / ' + d.stack);
    }
  }

  elOf(it) {
    for (const v of this.views) { const el = v.map.get(it); if (el) return el; }
    for (const k of SLOTS) { const sl = this.slots[k]; if (sl.it === it && sl.itEl) return sl.itEl; }
    return null;
  }

  placeCard(card, anchor, prevPos) {
    const root = this.root;
    const W = root.clientWidth, H = root.clientHeight;
    if (W < 560) { card.classList.add('sheet'); return; }
    const rr = root.getBoundingClientRect();
    const cw = card.offsetWidth || 300, ch = card.offsetHeight || 300;
    let l, t;
    if (prevPos && !prevPos.sheet) { l = parseFloat(prevPos.l) || 8; t = parseFloat(prevPos.t) || 8; }
    else if (anchor) {
      const ar = anchor.getBoundingClientRect();
      const ax = ar.left - rr.left, ay = ar.top - rr.top;
      l = ax + ar.width + 10;
      if (l + cw > W - 8) l = ax - cw - 10;
      if (l < 8) l = Math.max(8, Math.min(W - cw - 8, ax + ar.width / 2 - cw / 2));
      t = ay;
    } else { l = (W - cw) / 2; t = (H - ch) / 2; }
    t = Math.max(8, Math.min(H - ch - 8, t));
    l = Math.max(8, Math.min(W - cw - 8, l));
    card.style.left = Math.round(l) + 'px';
    card.style.top = Math.round(t) + 'px';
  }

  cardAction(a, b) {
    const it = this.cardIt;
    if (a === 'close') { this.closeCard(); return; }
    if (!it) return;
    switch (a) {
      case 'quick': if (this.quickMove(it)) this.closeCard(); break;
      case 'use': this.use(it); break;
      case 'equip': this.equipAction(it); break;
      case 'unload': this.unload(it); break;
      case 'split': {
        const sp = this.cardEl && this.cardEl.querySelector('.icard-split');
        const acts = this.cardEl && this.cardEl.querySelector('.icard-act');
        if (sp && acts) { sp.hidden = false; acts.hidden = true; this.fitCard(true); }
        break;
      }
      case 'splitback': {
        const sp = this.cardEl && this.cardEl.querySelector('.icard-split');
        const acts = this.cardEl && this.cardEl.querySelector('.icard-act');
        if (sp && acts) { sp.hidden = true; acts.hidden = false; this.fitCard(false); }
        break;
      }
      case 'splitgo': {
        const n = this.cardEl && this.cardEl._range ? Number(this.cardEl._range.value) : 0;
        if (this.split(it, n)) this.closeCard();
        break;
      }
      case 'drop':
        if (this.dropToGround(it)) this.closeCard();
        break;
      case 'sell': this.sellItem(it); break;
    }
  }

  // ---------------------------------------------------------- drag targets
  collectTargets(it) {
    const t = [];
    for (const v of this.views) {
      if (!v.grid || v.el.hidden || !v.gridEl.isConnected || v.gridEl.offsetParent === null) continue;
      t.push({ type: 'grid', view: v, el: v.gridEl, sc: this.scrollerOf(v.gridEl) });
    }
    for (const k of SLOTS) {
      const sl = this.slots[k];
      if (!sl.el.isConnected || sl.el.offsetParent === null) continue;
      t.push({ type: 'slot', slot: k, el: sl.el, sc: this.scrollerOf(sl.el) });
      sl.el.classList.toggle('can', slotAccepts(k, it));
    }
    if (this.mode === 'raid' && !this.lootGrid && this.groundDrop && this.groundDrop.offsetParent !== null) {
      t.push({ type: 'ground', el: this.groundDrop, sc: null });
    }
    this.targets = t;
    this.rectsDirty = true;
  }

  scrollerOf(el) { for (const sc of this.scrollers) if (sc && sc.contains(el)) return sc; return null; }

  measureTargets() {
    for (const sc of this.scrollers) if (sc) sc._r = sc.getBoundingClientRect();
    for (const t of this.targets) {
      const r = t.el.getBoundingClientRect();
      t.gl = r.left; t.gt = r.top;
      let l = r.left, tp = r.top, rt = r.right, b = r.bottom;
      const q = t.sc && t.sc._r;
      if (q) { l = Math.max(l, q.left); tp = Math.max(tp, q.top); rt = Math.min(rt, q.right); b = Math.min(b, q.bottom); }
      t.l = l; t.t = tp; t.r = rt; t.b = b;
    }
    this.rectsDirty = false;
  }

  clearDropHints() {
    for (const v of this.views) v.hideHl();
    if (this.slots) for (const k of SLOTS) this.slots[k].el.classList.remove('can', 'drop-ok', 'drop-bad');
    if (this.groundDrop) this.groundDrop.classList.remove('drop-ok');
  }

  /** Execute a drop. Returns true on success. */
  applyDrop(d) {
    const it = d.it;
    const loc = this.locate(it);
    if (!loc || loc.kind !== d.loc.kind || (loc.kind === 'slot' ? loc.slot !== d.loc.slot : loc.grid !== d.loc.grid)) return false;
    const t = d.target;
    // the raid goes on under the finger: a reload may have used up the stack we were aiming at
    if (t.item && !(t.grid && t.grid.items.some((e) => e.it === t.item))) return false;
    let ok = false;
    switch (t.kind) {
      case 'cell': ok = this.moveToCell(it, loc, t.grid, t.x, t.y, t.r); break;
      case 'merge': {
        if (t.item && stacksWith(t.item, it)) {
          const left = mergeStack(t.item, it);
          if (left <= 0) this.detach(loc, it);
          this.touched.add(t.grid);
          if (loc.kind === 'grid') this.touched.add(loc.grid);
          ok = true;
        }
        break;
      }
      case 'bag': ok = this.intoBag(it, loc, t.item); if (ok && t.grid) this.touched.add(t.grid); break;
      case 'slot': ok = this.equipTo(it, loc, t.slot); break;
      case 'ground': ok = this.dropToGround(it); return ok;
    }
    if (ok) {
      this.moveSound(it);
      this.changed();
    }
    return ok;
  }
}

// ------------------------------------------------------------------ pointer handling (one press/drag at a time)
let raidS = null, hubS = null;
let press = null;     // pending press { s, pid, type, x0, y0, x, y, it, el, timer }
let drag = null;      // active drag
let lastTap = null;   // { s, it, el, t, timer }
let ghost = null, rotBtn = null, listening = false;

function onDown(s, e) {
  if (s.mode === 'raid') e.stopPropagation();
  if (drag) return;                                  // a second finger never steals a drag
  if (press) { if (e.pointerId !== press.pid) cancelPress(); else return; }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const t = e.target;
  if (s.cardEl && !s.cardEl.contains(t)) s.closeCard();
  if (!t || !t.closest) return;
  if (t.closest('.icard, button, input')) return;
  const q = t.closest('.iq');
  if (q) { s.msg('まだ調査中だ', 'info'); return; }
  const el = t.closest('.ii');
  if (!el || !el._it || !s.root.contains(el)) return;
  press = { s, pid: e.pointerId, type: e.pointerType || 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, it: el._it, el, timer: 0 };
  if (press.type !== 'mouse') press.timer = setTimeout(onLongPress, LONG_MS);
  else e.preventDefault();
}

function cancelPress() {
  if (!press) return;
  if (press.timer) clearTimeout(press.timer);
  press = null;
}

function onLongPress() {
  if (!press) return;
  press.timer = 0;
  startDrag();
}

function onMove(e) {
  if (drag) {
    if (e.pointerId !== drag.pid) return;
    drag.x = e.clientX; drag.y = e.clientY;
    moveDrag();
    return;
  }
  if (!press || e.pointerId !== press.pid) return;
  press.x = e.clientX; press.y = e.clientY;
  const dx = press.x - press.x0, dy = press.y - press.y0;
  const dd = dx * dx + dy * dy;
  if (press.type === 'mouse') { if (dd > MOUSE_SLOP * MOUSE_SLOP) startDrag(); }
  else if (dd > TOUCH_SLOP * TOUCH_SLOP) cancelPress();   // it is a scroll
}

function onUp(e) {
  if (drag) { if (e.pointerId === drag.pid) endDrag(true); return; }
  if (!press || e.pointerId !== press.pid) return;
  const p = press;
  cancelPress();
  onTap(p);
}

function onCancel(e) {
  if (drag) { if (e.pointerId === drag.pid) endDrag(false); return; }
  if (press && e.pointerId === press.pid) cancelPress();
}

function onTap(p) {
  const now = performance.now();
  if (lastTap && lastTap.it === p.it && lastTap.s === p.s && now - lastTap.t < DBL_MS + 60) {
    clearTimeout(lastTap.timer);
    lastTap = null;
    p.s.closeCard();
    p.s.quickMove(p.it);
    return;
  }
  if (lastTap) clearTimeout(lastTap.timer);
  const lt = { s: p.s, it: p.it, el: p.el, t: now, timer: 0 };
  lt.timer = setTimeout(() => {
    if (lastTap === lt) lastTap = null;
    if (!lt.s.root || drag) return;
    App.sfx('ui_click');
    lt.s.openCard(lt.it, lt.el.isConnected ? lt.el : null);
  }, DBL_MS);
  lastTap = lt;
}

function ensureGlobals() {
  if (listening) return;
  listening = true;
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onCancel, { passive: true });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('mousedown', (e) => { if (drag && e.button === 2) { e.preventDefault(); rotateDrag(); } }, true);
  window.addEventListener('contextmenu', (e) => { if (drag) e.preventDefault(); }, true);
  window.addEventListener('blur', () => { if (drag) endDrag(false); cancelPress(); });
  ghost = h('div', 'inv-ghost ii');
  const gi = h('img', 'ii-i');
  gi.alt = ''; gi.draggable = false;
  const gl = h('span', 'ii-s');
  const gb = h('span', 'ii-b');
  ghost.append(gi, gl, gb);
  ghost._img = gi; ghost._lab = gl; ghost._b = gb;
  rotBtn = button('inv-rot', '');
  rotBtn.innerHTML = SVG_ROT + '<span>回転</span>';
  rotBtn.setAttribute('aria-label', '回転');
  rotBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); rotateDrag(); });
  document.body.append(ghost, rotBtn);
}

function onKey(e) {
  const k = e.key;
  if (drag) {
    if (k === 'r' || k === 'R') { rotateDrag(); e.preventDefault(); e.stopPropagation(); }
    else if (k === 'Escape' || k === 'Esc') { endDrag(false); e.preventDefault(); e.stopPropagation(); }
    return;
  }
  if (k !== 'Escape' && k !== 'Esc') return;
  const s = raidS && raidS.open ? raidS : hubS && hubS.root && hubS.root.isConnected ? hubS : null;
  if (!s) return;
  if (s.cardEl) { s.closeCard(); e.preventDefault(); e.stopPropagation(); return; }
  if (s === raidS && !G.raid) { InvUI.close(); e.preventDefault(); e.stopPropagation(); }
  // in a raid, Esc reaches main.js as the 'pause' action, which closes the overlay
}

// ------------------------------------------------------------------ drag
function startDrag() {
  const p = press;
  cancelPress();
  if (!p) return;
  const s = p.s;
  const it = p.it;
  const loc = s.locate(it);
  if (!loc || !s.root) return;
  if (lastTap) { clearTimeout(lastTap.timer); lastTap = null; }
  s.closeCard();
  const d = def(it);
  const r = p.el.getBoundingClientRect();
  drag = {
    s, pid: p.pid, type: p.type, it, loc, el: p.el, rot: it.r ? 1 : 0,
    x: p.x, y: p.y, left: 0, top: 0, W: 0, H: 0,
    offX: p.x0 - r.left, offY: p.y0 - r.top, fromSlot: loc.kind === 'slot',
    target: null, hlView: null, hlSlot: null, raf: 0, bagCache: new Map(), d, edge: null, topY: -1e9,
  };
  try {
    // the lifted ghost stays below the overlay header (or the top of the hub pane)
    const head = s.root.querySelector('.inv-head');
    drag.topY = (head ? head.getBoundingClientRect().bottom : s.root.getBoundingClientRect().top) + 2;
  } catch (e) { /* keep the full lift */ }
  p.el.classList.add('drag-src');
  s.root.classList.add('dragging');
  paintGhost();
  s.collectTargets(it);
  const left = !!(G.profile && G.profile.settings && G.profile.settings.leftHanded);
  rotBtn.classList.toggle('right', left);
  rotBtn.classList.toggle('on', (d.w || 1) !== (d.h || 1));
  ghost.classList.add('on');
  try { App.haptic(12); } catch (e) { /* ignore */ }
  moveDrag();
  drag.raf = requestAnimationFrame(dragLoop);
}

function paintGhost() {
  const d = drag;
  const s = d.s, c = s.cell, dd = d.d;
  const w = d.rot ? (dd.h || 1) : (dd.w || 1), hh = d.rot ? (dd.w || 1) : (dd.h || 1);
  d.W = w * c - 2; d.H = hh * c - 2;
  ghost.style.width = d.W + 'px';
  ghost.style.height = d.H + 'px';
  const src = iconSrc(dd, d.rot, s.iconCell);
  if (src) { ghost._img.src = src; ghost._img.hidden = false; } else { ghost._img.removeAttribute('src'); ghost._img.hidden = true; }
  ghost._lab.textContent = cellLabel(dd, !!src, w, s.cell);
  ghost._b.textContent = itemBadge(d.it);
  ghost.className = 'inv-ghost ii r' + rarOf(dd) + (src ? '' : ' noic') + ' on';
  if (d.type === 'mouse') {
    d.offX = Math.max(6, Math.min(d.W - 6, d.offX));
    d.offY = Math.max(6, Math.min(d.H - 6, d.offY));
  }
}

function rotateDrag() {
  const d = drag;
  if (!d) return;
  const dd = d.d;
  if ((dd.w || 1) === (dd.h || 1)) return;
  d.rot = d.rot ? 0 : 1;
  if (d.type === 'mouse') { const t = d.offX; d.offX = d.offY; d.offY = t; }
  paintGhost();
  d.bagCache.clear();
  moveDrag();
  App.sfx('ui_click');
}

function moveDrag() {
  const d = drag;
  if (!d) return;
  let gx, gy;
  if (d.type === 'mouse') { gx = d.x - d.offX; gy = d.y - d.offY; }
  else {
    gx = d.x - d.W / 2;
    gy = d.y - Math.min(d.H, d.s.cell * 1.5) - 22;
    // near the top edge the lift shrinks (never below centring the ghost on the finger)
    if (gy < d.topY) gy = Math.max(gy, Math.min(d.topY, d.y - d.H / 2));
  }
  d.left = gx; d.top = gy;
  ghost.style.transform = 'translate3d(' + Math.round(gx) + 'px,' + Math.round(gy) + 'px,0)';
  hitTest(d);
}

/** Find the drop target under the ghost and highlight it. */
function hitTest(d) {
  const s = d.s;
  if (s.rectsDirty) s.measureTargets();
  let cx = d.left + d.W / 2, cy = d.top + d.H / 2, left = d.left, top = d.top;
  let tg = findTarget(s, cx, cy);
  if (!tg && d.type !== 'mouse') {
    // the ghost floats above the finger: when it is over nothing (e.g. the header while the finger is on the
    // top row of pockets), use the point under the finger, item centred on it
    tg = findTarget(s, d.x, d.y);
    if (tg) { cx = d.x; cy = d.y; left = d.x - d.W / 2; top = d.y - d.H / 2; }
  }
  // clear previous highlight
  if (d.hlView && (!tg || tg.view !== d.hlView)) { d.hlView.hideHl(); d.hlView = null; }
  if (d.hlSlot && (!tg || tg.slot !== d.hlSlot)) { s.slots[d.hlSlot].el.classList.remove('drop-ok', 'drop-bad'); d.hlSlot = null; }
  if (s.groundDrop) s.groundDrop.classList.toggle('drop-ok', !!tg && tg.type === 'ground');
  d.target = null;
  if (!tg) return;
  const it = d.it;
  if (tg.type === 'slot') {
    const ok = slotAccepts(tg.slot, it) && !(d.loc.kind === 'grid' && it.g && d.loc.grid === it.g);
    const el = s.slots[tg.slot].el;
    el.classList.toggle('drop-ok', ok);
    el.classList.toggle('drop-bad', !ok);
    d.hlSlot = tg.slot;
    d.target = { kind: 'slot', slot: tg.slot, ok };
    return;
  }
  if (tg.type === 'ground') { d.target = { kind: 'ground', ok: d.s.ownerOf(d.loc) !== 'loot' }; return; }
  const v = tg.view, g = v.grid, c = s.cell;
  const dd = d.d;
  const w = d.rot ? (dd.h || 1) : (dd.w || 1), hh = d.rot ? (dd.w || 1) : (dd.h || 1);
  d.hlView = v;
  // cell under the ghost centre: stack merge or a bag to drop into
  const ccx = Math.floor((cx - tg.gl) / c), ccy = Math.floor((cy - tg.gt) / c);
  const own = ccx >= 0 && ccy >= 0 && ccx < g.w && ccy < g.h ? cellOwner(g, ccx, ccy) : null;
  let mixed = false;   // the same goods, but one of them is free issue
  if (own && own.it !== it) {
    const idx = g.items.indexOf(own);
    const hidden = idx >= v.vis;
    if (!hidden) {
      const ow = itemSize(own.it);
      if (stacksWith(own.it, it) && (own.it.n || 1) < dd.stack) {
        v.showHl(own.x, own.y, ow[0], ow[1], true);
        d.target = { kind: 'merge', grid: g, item: own.it, ok: true };
        return;
      }
      mixed = !!dd.stack && own.it.id === it.id && !own.it.issued !== !it.issued;
      if (own.it.g) {
        let okb = d.bagCache.get(own.it);
        if (okb === undefined) { okb = s.bagAccepts(own.it, it); d.bagCache.set(own.it, okb); }
        if (okb) {
          v.showHl(own.x, own.y, ow[0], ow[1], true);
          d.target = { kind: 'bag', grid: g, item: own.it, ok: true };
          return;
        }
      }
    }
  }
  let x = Math.round((left - tg.gl) / c), y = Math.round((top - tg.gt) / c);
  if (w <= g.w) x = Math.max(0, Math.min(g.w - w, x));
  if (hh <= g.h) y = Math.max(0, Math.min(g.h - hh, y));
  const ok = w <= g.w && hh <= g.h && canPlace(g, it, x, y, it, d.rot);
  v.showHl(x, y, Math.min(w, g.w), Math.min(hh, g.h), ok);
  d.target = { kind: 'cell', grid: g, x, y, r: d.rot, ok, mixed };
}

function findTarget(s, x, y) {
  for (const t of s.targets) if (x >= t.l && x < t.r && y >= t.t && y < t.b) return t;
  return null;
}

/** Auto-scroll the column under the drag near its top/bottom edge. */
function dragLoop() {
  const d = drag;
  if (!d) return;
  const s = d.s;
  if (s.rectsDirty) s.measureTargets();
  const px = d.x, py = d.y;
  const hy = d.top + d.H / 2;   // the point that picks the drop target
  let over = null;
  for (const sc of s.scrollers) {
    const r = sc && sc._r;
    if (!r || px < r.left || px >= r.right) continue;
    if (py < r.top - 60 || py > r.bottom + 80) continue;
    over = sc;
    let v = 0;
    if (d.type === 'mouse') {
      // the ghost sits under the pointer: scroll when the pointer nears an edge
      if (py < r.top + 28) v = -Math.min(14, Math.ceil((r.top + 28 - py) / 4));
      else if (py > r.bottom - 28) v = Math.min(14, Math.ceil((py - (r.bottom - 28)) / 4));
    } else if (hy < r.top + 10 && py < r.top + r.height * 0.6) {
      // touch: the ghost floats above the finger; push it over the top edge to scroll up (dropping on the
      // top row of a scrolled column must not scroll it away)
      v = -Math.min(14, Math.ceil((r.top + 10 - hy) / 4));
    } else if (py > r.bottom - 46) v = Math.min(14, Math.ceil((py - (r.bottom - 46)) / 5));   // finger near the bottom
    // scroll only after the pointer rests in the edge zone: a drag that merely passes an edge (loot pane →
    // my grids) must not scroll the target away under the finger
    if (!v) { d.edge = null; break; }
    const now = performance.now();
    const dir = v > 0;
    if (!d.edge || d.edge.sc !== sc || d.edge.dir !== dir) { d.edge = { sc, dir, t: now }; break; }
    if (now - d.edge.t < EDGE_DWELL) break;
    const before = sc.scrollTop;
    sc.scrollTop = before + v;
    if (sc.scrollTop !== before) { s.rectsDirty = true; hitTest(d); }
    break;
  }
  if (!over) d.edge = null;
  d.raf = requestAnimationFrame(dragLoop);
}

/** Finish (commit = drop at the current target) or cancel a drag. */
function endDrag(commit) {
  const d = drag;
  if (!d) return;
  drag = null;
  if (d.raf) cancelAnimationFrame(d.raf);
  const s = d.s;
  rotBtn.classList.remove('on');
  let ok = false;
  if (commit && d.target) {
    if (d.target.ok) {
      try { ok = s.applyDrop(d); } catch (e) { console.error(e); ok = false; }
    }
    if (!ok) {
      App.sfx('ui_error');
      if (d.target.kind === 'slot') s.msg(slotAccepts(d.target.slot, d.it) ? '入れ替えられない' : 'そこには装備できない', 'warn');
      else if (d.target.kind === 'cell') s.msg(d.target.mixed ? ISSUED_NO : d.target.grid && d.target.grid.k === 'pouch' && pouchRefuses(d.it) ? POUCH_NO : 'そこには置けない', 'warn');
    }
  } else if (commit) {
    App.sfx('ui_error');
    s.msg('ここには置けない', 'warn');
  }
  s.clearDropHints();
  if (s.root) s.root.classList.remove('dragging');
  if (d.el) d.el.classList.remove('drag-src');
  if (!ok) snapBack(d);
  else ghost.classList.remove('on');
  if (s.root) {
    for (const v of s.views) if (v.grid && v.map.has(d.it)) { const el = v.map.get(d.it); el._cls = null; }
    if (!ok) s.renderSlots();
  }
}

function snapBack(d) {
  const el = d.el && d.el.isConnected ? d.el : null;
  if (!el || !ghost.animate) { ghost.classList.remove('on'); return; }
  const r = el.getBoundingClientRect();
  const from = ghost.style.transform;
  const to = 'translate3d(' + Math.round(r.left) + 'px,' + Math.round(r.top) + 'px,0)';
  try {
    const a = ghost.animate([{ transform: from, opacity: 0.9 }, { transform: to, opacity: 0.35 }], { duration: 150, easing: 'ease-out' });
    a.onfinish = () => { if (!drag) ghost.classList.remove('on'); };
  } catch (e) { ghost.classList.remove('on'); }
}

/** Forget the raid a closed overlay was showing (grids, slots and drag targets hold its objects). */
function dropRaid(s) {
  if (s.open) return;
  s.raid = null;
  s.loot = undefined;
  s.targets = [];
  for (const v of s.views) v.setGrid(null);
  if (s.slots) s.renderSlots();   // inv is null now: empties the slot tiles
  if (s.root) s.root.classList.remove('looting');
  if (s.lootCol) s.lootCol.classList.remove('has');
}

// ------------------------------------------------------------------ public API
export const InvUI = {
  /** Build the raid overlay inside #inv-overlay (idempotent). */
  init() {
    if (typeof document === 'undefined') return;
    ensureGlobals();
    if (raidS && raidS.root) return;
    const host = document.getElementById('inv-overlay');
    if (!host) return;
    raidS = new Session('raid');
    raidS.buildRaid(host);
  },

  /** Show the overlay for a raid (also called again on 'loot_open' while open: binds the new loot). */
  openRaid(raid) {
    if (!raid) return;
    if (!raidS || !raidS.root) this.init();
    const s = raidS;
    if (!s) return;
    const was = s.open;
    s.raid = raid;
    s.open = true;
    if (s.host) s.host.classList.add('on');
    s.lastHurt = raid.player ? raid.player.hurtT : 99;
    s.loot = undefined;
    if (!was) {
      s.closeCard(); s.msgT = 0; if (s.msgEl) s.msgEl.classList.remove('on');
      s.openT = performance.now(); s.downBtn = null;
      s.hitArmed = true; s.hitT = 0; if (s.hitEl) s.hitEl.classList.remove('on');
      s.hpV = -1; s.bleedV = -1;
      if (raid.player) s.renderVitals(raid.player);
    }
    s.applyLayout();
    s.renderAll(!was);
    s.applyLayout();
    if (!was && !raid.looting) App.sfx('zip');
  },

  /** Hide the overlay (also stops looting: raid.closeLoot()). */
  close() {
    const s = raidS;
    if (!s) return;
    if (drag && drag.s === s) { endDrag(false); if (ghost) ghost.classList.remove('on'); }   // no snap-back over the game
    if (press && press.s === s) cancelPress();
    if (lastTap && lastTap.s === s) { clearTimeout(lastTap.timer); lastTap = null; }
    s.closeCard();
    const was = s.open;
    s.open = false;
    if (s.host) s.host.classList.remove('on');
    const raid = s.raid;
    if (raid && raid.looting) { try { raid.closeLoot(); } catch (e) { /* ignore */ } }
    s.loot = undefined;
    if (was && raid && raid.state === 'play') { try { raid.onInventoryChanged(); } catch (e) { /* ignore */ } }
    if (s.hitEl) { s.hitT = 0; s.hitEl.classList.remove('on'); }
    if (raid && raid.state !== 'play') dropRaid(s);   // the raid is over: do not keep it alive from here
  },

  /** Raid over (main.js onRaidEnd): close and drop every reference to the Raid, its loot and its items. */
  end() {
    if (!raidS) return;
    this.close();
    dropRaid(raidS);
  },

  /**
   * Show a hint in the overlay's own message line (the HUD is hidden while the overlay is open).
   * @param {string} text @returns {boolean} whether it was shown
   */
  hint(text) {
    const s = raidS;
    if (!s || !s.open || !s.msgEl || !text) return false;
    s.msg(String(text), 'info', Math.min(7, 2.5 + String(text).length * 0.09));
    return true;
  },

  isOpen() { return !!(raidS && raidS.open); },

  /** Per frame while open: loot pane binding, search progress, damage flash, outside changes. */
  update(raid, dt) { if (raidS && raidS.open && raid) raidS.update(raid, dt || 0); },

  /** Re-render whatever is visible from the current data. */
  refresh() {
    if (raidS && raidS.open) { raidS.applyLayout(); raidS.renderAll(false); }
    if (hubS && hubS.root) { hubS.applyLayout(); hubS.renderAll(false); }
  },

  /**
   * Stash + loadout editor inside a hub tab element (InvUI fills it: height 100%, scrolls inside).
   * @param {HTMLElement} el @param {{ onChange?: Function }} [opts]
   */
  mountHub(el, opts) {
    if (!el || typeof document === 'undefined') return;
    ensureGlobals();
    if (hubS) hubS.destroy();
    hubS = new Session('hub');
    hubS.opts = opts || {};
    hubS.buildHub(el);
    hubS.applyLayout();
    hubS.renderAll(true);
    hubS.applyLayout();
  },

  unmountHub() {
    if (!hubS) return;
    if (lastTap && lastTap.s === hubS) { clearTimeout(lastTap.timer); lastTap = null; }
    hubS.destroy();
    hubS = null;
  },
};

/** Internals for headless tests (not part of the game API). */
export const __invTest = { Session, gridSig, isValuable, catOf };
