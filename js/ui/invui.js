// FOGLINE — the inventory (docs/SPEC.md §9).
//
// Raid overlay (#inv-overlay, the raid keeps running behind it):
//   equipment and weight | carried grids (rig, pockets, safe pouch, backpack) | loot pane (container / corpse / ground).
// Hub (mountHub): the loadout beside the stash of up to 10×80 cells, with filters, search, order, a list view and a bulk sale.
// Touch first: tap = item card, double tap = quick move, long press of 300 ms (mouse: drag) = drag a lifted ghost; rotate with
// the floating button, R or right click; drop to place, merge stacks, put into a bag, equip, or work on a gun (a part, rounds,
// a tool dropped on it).
// The pieces: invgrid.js (cells, grids, lists), invlist.js (filters, order, search, bulk sale), invcard.js (card of an item),
// modui.js (workbench), bodyui.js (the body and what helps it), invpane.js (filter, order, sale and weight panes). This file holds the session: what moves where, and
// the pointer. Every move is all or nothing. The path per frame while open allocates nothing.
import { G } from '../core/state.js';
import { DEED, skillOf, skillSet, train } from '../game/skills.js';
import { App } from '../core/app.js';
import { UI, lay, rectOf } from '../core/scale.js';
import { healSoundOf, itemSoundOf } from '../core/samples.js';
import { charmOf, def, gearEffects, newItem, itemSize, itemValue, itemWeight, magOf, wear } from '../game/itemutil.js';
import { fieldPouch, liningOf, liningUsed } from '../game/pouch.js';
import { canPlace, place, rotateItem, findSpace, stacksWith, mergeStack, splitStack, sortGrid, allowedIn, cellOwner, usedCells, pouchRefuses, addRounds, countItem, loadRounds, removeItem, unloadRounds } from '../game/inventory.js';
import { SLOTS, SLOT_NAMES, slotAccepts, fixBagKind, sell, sellEach, sellPrice, hasIssued, handoverWarning, packedLoot, stowLoot } from '../game/profile.js';
import { FIELD_SLOTS, fitPart, partFits, pouchFitIssue, stripPart } from '../game/gun.js';
import { mendWith, readBook, toolFits, useAtHome } from '../game/care.js';
import { contentsOf, unseal } from '../game/unseal.js';
import { openCasket } from '../game/casket.js';
import { layCard } from '../game/slips.js';
import { pageRead, readPage } from '../game/pages.js';
import { askCasket, showCasket } from './casketui.js';
import { openChart, openPage } from './slipui.js';
import { hasMarked, isMarked, setMarked, setPerk } from '../game/dex.js';
import { makeRoom } from '../game/repack.js';
import { bodyOf, cargo, carriedOff, current, friskFirst, leaves, progress } from '../raid/frisk.js';
import { loadEffect } from '../raid/actor.js';
import { applyUse } from '../raid/body.js';
import { reservePane } from './reserve.js';
import { throwPick } from '../raid/throw.js';
import { ITEMS, RARITY_NAMES } from '../data/items.js';
import { TRADERS } from '../data/traders.js';
import { gunsFor } from './itemfacts.js';
import { tx } from './dialog.js';
import { openLetter } from './jobsui.js';
import { signed } from './padglyph.js';
import {
  GridView, ListView, SCALE_X, button, cellBadge, cellLabel, fmtKg, fmtN, fmtShort, drawAhead, gridSig, h, iconCellFor, iconSrc, idOf, itemEl, itemSig, paintItem, ready, setIcon, svg, whenReady,
} from './invgrid.js';
import { SORTS, bestFind, bulkSale, facets, filterName, finder, groupKinds, isValuable, isWanted, keeps, kindRank, layOut, packAs, perCell, rarOf, search, sortItems, sortKinds } from './invlist.js';
import { buildCard, isGear, standing, useWord, wholeRows } from './invcard.js';
import { filterPane, loadPane, loadWords, orderPane, salePane } from './invpane.js';
import { tidyPane } from './tidyui.js';
import { bodyPane, stateWord } from './bodyui.js';
import { focusIn, leaveTo, trapTab } from './invkeys.js';
import { Hover } from './hover.js';
import { codeOf, converting } from '../core/keys.js';
import { ModPane } from './modui.js';
import { factLine, gradeBadge } from './itemfacts.js';
import { Inspector } from './invins.js';
import { dearOnes, fittingRounds, hasRoom } from './lootview.js';
import { FallenView } from './fallenview.js';

// ------------------------------------------------------------------ constants
const LONG_MS = 300;          // long-press to lift an item (touch / pen)
const DBL_MS = 260;           // double-tap window (single tap opens the card after it)
const TOUCH_SLOP = 10;        // px a finger may wander before a press becomes a scroll
const MOUSE_SLOP = 5;         // px of mouse movement that starts a drag
const CONFIRM_SELL = 5000;    // ask before selling items worth this much
const SIG_EVERY = 0.15;       // s between checks for changes made outside the UI (reload, heal, damage)
const EDGE_DWELL = 220;       // ms a dragged item rests near a column edge before the column auto-scrolls
const LOOT_COLS = 6;          // a wider grid (a corpse) is shown packed into this many columns
const INS_MIN = 270, INS_MAX = 380, INS_CELL = 42, INS_H = 500;   // the inspector: px of its width, the cells and the height it wants beside it
const LOW = 430;              // px of height below which everything is laid out tighter (phones held sideways)
const first = (type) => Object.values(ITEMS).find((d) => d.type === type && !d.issue && !d.missing);
const SLOT_SIL = { primary: 'ar_kestrel', secondary: 'pistol_hound', helmet: 'helm_combat', aux: first('aux')?.id, armor: 'vest_plate', rig: 'rig_chest', backpack: 'bp_day' };
const GEAR_SLOTS = ['helmet', 'aux', 'armor', 'rig', 'backpack'];
const SLOT_TINY = { primary: 'メイン', secondary: 'サブ', helmet: '頭部', aux: '補助', armor: '防具' };
const SLOT_SHORT = { helmet: '頭部', aux: '補助装備', backpack: 'バッグ' };   // slot tiles are narrow on phones
const CLOSE_GUARD = 400;      // ms after opening in which a click on × needs its own pointerdown (ghost clicks)
const HP_LOW = 0.35;          // HP fraction drawn red in the overlay's HP chip (same as the HUD)
const NEED_LOW = 25;          // water and energy (0..100) drawn red
const HIT_BANNER = 1.6;       // s the 被弾中 banner stays up
const DIR_8 = ['右', '右下', '下', '左下', '左', '左上', '上', '右上'];   // screen angle sectors (y down)
const pouchReason = it => def(it).parcel ? 'セーフポーチに入らない品が入っている' : def(it).rarity >= 7 ? RARITY_NAMES[def(it).rarity] + 'の品はセーフポーチに入らない' : 'メイン武器とアーマーはセーフポーチに入らない';
const ISSUED_NO = '支給品とはまとめられない';   // inventory.js stacksWith
const PILE_NO = '絞り込みを外すと、好きな場所に置ける';
const APART = '持ち込んだ物と戦利品は別々にしまう';   // inventory.js stacksWith, pouch.js
const FULL_BAG = '中身の入ったバッグは、ほかの入れ物に入らない。先に中身を出す';
/** Why `it` never goes into the grid g, whatever room there is ('' = only the room is missing). */
function refusal(g, it) {
  if (!g || allowedIn(g, it)) return '';
  if (g.k === 'pouch' && pouchRefuses(it)) return pouchReason(it);
  if (it.g) return it.g.items.length ? FULL_BAG : 'リグとバッグは、バックパックにだけ入る';
  if (fieldPouch(g)) return fieldPouch(it) === g ? '拾った弾や部品を外してからセーフポーチに入れる' : liningOf(g) ? (liningUsed(g, it) ? '二重底はもう使っている。入るのは1点だけ' : '二重底に入るのは2マスまでの品を1点だけ') : '戦利品はセーフポーチに入らない。脱出して持ち帰る';
  return '';
}
const gridOk = (g) => !!(g && typeof g === 'object' && (g.items || (g.items = [])) && Array.isArray(g.items));

whenReady(() => { for (const s of [raidS, hubS]) if (s && s.root) s.repaint(); });
let reads = null;             // the reading matcher of the search (kana.js), loaded with the first search
/** How the stash is shown; kept while the game runs, also when the tab is left. */
const look = { filter: 'all', query: '', sort: 'kind', list: false };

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
    this.pile = null;          // the loot grid packed into fewer columns (a corpse on a phone)
    this.want = new Map();     // item id -> does a job, a collection or an upgrade ask for it (per opening)
    this.pane = null;          // { kind, el, act?, layout?, destroy? }: workbench, filters, order, sale, weight
    this.open = false;
    this.cardEl = null; this.cardIt = null;
    this.ins = { on: false, card: null, chosen: () => false };   // the inspector (invins.js), once the page is built
    this.said = []; this.saidAt = 0;   // hub: the messages on the screen, and when the last one came
    this.sigT = 0; this.lastHurt = 99; this.msgT = 0; this.slotSigV = NaN;
    this.touched = new Set(); this.slotsTouched = false;
    this.totW = null; this.totV = null; this.lootHeadKey = null;
    this.ro = null; this.layoutRaf = 0;
    this.openT = 0; this.downBtn = null; this.downT = 0;
    this.hpV = -1; this.hpMaxV = -1; this.bleedV = -1; this.waterV = -1; this.energyV = -1; this.hitArmed = false; this.hitT = 0;
  }

  // ---------------------------------------------------------- data access
  get inv() {
    if (this.mode === 'raid') { const p = this.raid && this.raid.player; return p && p.inv ? p.inv : null; }
    return G.profile && G.profile.loadout ? G.profile.loadout : null;
  }
  get stash() { return this.mode === 'hub' && G.profile && gridOk(G.profile.stash) ? G.profile.stash : null; }
  /** The list instead of the cells: kept with the settings of the player. */
  get listLoot() { return !!(G.profile && G.profile.settings && G.profile.settings.lootList); }
  set listLoot(v) { if (G.profile && G.profile.settings) { G.profile.settings.lootList = !!v; try { App.save(); } catch (e) { /* the next save takes it along */ } } }
  get lootGrid() {
    if (this.mode !== 'raid' || !this.raid) return null;
    const l = this.raid.looting;
    return l && gridOk(l.grid) ? l.grid : null;
  }

  /** What is being searched when `grid` is its grid: a box, or a fallen enemy (frisk.js); else null. */
  containerOf(grid) {
    if (this.mode !== 'raid' || !this.raid || !grid) return null;
    const l = this.raid.looting;
    return !l || l.grid !== grid ? null : l.type === 'container' ? l.obj || null : l.type === 'corpse' ? bodyOf(grid) : null;
  }

  /** How many leading entries of grid.items the player may see (containers reveal one by one). */
  visibleCount(grid) {
    const c = this.containerOf(grid);
    if (!c) return Infinity;
    try { return this.raid.revealedCount(c); } catch (e) { return c.searched ? grid.items.length : (c.revealed | 0); }
  }

  /** How fast the player searches (× the time of a cell), as raid.js counts it. */
  searchSpeed() { const p = this.raid && this.raid.player; return 1 + Math.max(-60, (p && p.feels ? p.feels('search') : 0) || 0) / 100; }

  /** The element under the finger: it stays, also when its row is scrolled out of sight. */
  get held() { return drag && drag.s === this ? drag.el : press && press.s === this ? press.el : null; }

  /** Does a job, a collection or the next upgrade ask for this kind? (worked out once per opening) */
  wanted(id) {
    let w = this.want.get(id);
    if (w === undefined) this.want.set(id, w = isWanted(G.profile, id));
    return w;
  }

  /** What an item's cell shows besides the item: { cls, flags } for paintItem. */
  lookOf(it, view) {
    const d = def(it), loot = view && view.key === 'loot', p = this.raid && this.raid.player;
    let cls = drag && drag.it === it ? ' drag-src' : '', flags = '';
    if (view && (!it.issued || it.lent) && this.wanted(it.id)) flags += svg('star');
    if (loot) {
      const b = standing(this.inv, it, isGear(d) && !!this.emptySlotFor(it));
      if (b) flags += svg(b > 0 ? 'up' : 'down');
      else if (d.type === 'ammo' && this.uses(d.caliber)) flags += svg('arrow');
      if (it === this.best) cls += ' best';
    }
    if (p && p.jams && p.jams.has(it)) flags += '<b>詰</b>';
    if (d.type === 'charm' && !loot && it === charmOf(this.inv)) flags += '<b class="luck">効</b>';   // the one お守り that works
    if (!view && this.idleWhy(it, null)) cls += ' idle';
    if (this.ins && this.ins.chosen(it)) cls += ' sel';
    return { cls, flags, slot: !view };
  }
  /** Is one of the guns the player wears chambered for it? */
  uses(caliber) { const inv = this.inv; return !!inv && [inv.primary, inv.secondary].some((g) => g && def(g).caliber === caliber); }

  /** Text beside the name of the stash. */
  stashLine(g) { return usedCells(g) + '/' + g.w * g.h; }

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

  // ---------------------------------------------------------- what the card and the workbench ask
  /** Why nothing can be done with it right now ('' = go ahead). */
  lockedWhy(it) {
    const p = this.mode === 'raid' && this.raid ? this.raid.player : null;
    if (!p) return '';
    if (p.heal && p.heal.it === it) return '使っているところ';
    return p.toss && p.toss.it === it ? '投げるところ' : '';
  }

  /** Why a slot is closed ('' = open): some helmets leave no room for 補助装備. */
  slotShut(slot) {
    const hat = slot === 'aux' && this.inv ? this.inv.helmet : null;
    return hat && def(hat).noaux ? def(hat).name + 'を着けている間は、補助装備を使えない' : '';
  }

  /** Why something that is worn does nothing ('' = it works). */
  idleWhy(it) {
    const inv = this.inv, d = def(it);
    if (!inv) return '';
    if (inv.aux === it) return this.slotShut('aux');
    const plates = inv.rig && inv.armor ? def(inv.rig).tier || 0 : 0;   // with both on, the better one takes the hits (actor.js)
    if (!plates || (it !== inv.rig && it !== inv.armor)) return '';
    const rig = plates > def(inv.armor).tier;
    if (it === inv.armor && rig) return '弾を受けるのは、等級の高いリグ「' + def(inv.rig).name + '」の方';
    return it === inv.rig && !rig && d.tier ? '弾を受けるのは「' + def(inv.armor).name + '」の方。両方着けても足し算にはならない' : '';
  }

  /** Would it do the player any good now? Tried on a copy of the body. */
  helps(it) {
    if (!G.profile || !def(it).use) return false;
    if (this.mode === 'raid') {
      const { body, stamina, bleed } = this.raid.player, was = JSON.stringify(body), a = { body: JSON.parse(was), stamina, bleed };
      applyUse(a, def(it).use);
      return JSON.stringify(a.body) !== was || a.stamina > stamina + 1;
    }
    const p = { ...G.profile, body: G.profile.body ? JSON.parse(JSON.stringify(G.profile.body)) : null };
    try { return useAtHome(p, { ...it }, { items: [] }).ok; } catch (e) { return false; }
  }

  /** Grids in which things at hand lie: the bags, in the hub the stash too. */
  handGrids() { return this.mode === 'hub' ? this.carriedGrids(true).concat(this.stash || []) : this.carriedGrids(true); }

  /** Guns at hand, the worn ones first. */
  gunList() {
    const inv = this.inv, out = [];
    if (!inv) return out;
    for (const k of ['primary', 'secondary']) if (inv[k]) out.push({ it: inv[k], where: SLOT_NAMES[k] });
    for (const g of this.handGrids()) for (const e of g.items) if (def(e.it).type === 'weapon') out.push({ it: e.it, where: g === this.stash ? '倉庫' : '手持ち' });
    return out;
  }
  guns() { return this.gunList().map((g) => g.it); }

  /** The rounds 「弾を込める」 would take: the kind in the magazine, else what is carried, else the kind there is most of. */
  loadsFor(gun, want = null) {
    const d = def(gun), room = magOf(gun) - ((gun.ld && gun.ld.n) || 0), grids = this.handGrids();
    if (room <= 0) return null;
    const held = gun.ld && gun.ld.n > 0 ? gun.ld.a : want;
    let best = null;
    grids.forEach((g, i) => {
      for (const { it } of g.items) {
        const a = def(it);
        if (a.type !== 'ammo' || a.caliber !== d.caliber || (held && it.id !== held) || (best && best.id === it.id)) continue;
        const n = countItem(grids, it.id), bag = g !== this.stash ? 1e6 : 0;
        if (!best || bag + n > best.w) best = { id: it.id, n: Math.min(n, room), grids, w: bag + n, i };
      }
    });
    return best;
  }

  /** The tool to mend it with: the cheapest that fits. */
  toolFor(it) {
    let best = null;
    for (const g of this.handGrids()) for (const e of g.items) if (def(e.it).fix && toolFits(e.it, it) && (!best || def(e.it).value < def(best).value)) best = e.it;
    return best;
  }

  /** What a tool would mend: the worn piece in the worst condition, else the worst one that lies about. */
  mendable(tool) {
    const inv = this.inv;
    if (!inv) return null;
    const worst = (l) => l.filter((x) => x && toolFits(tool, x)).sort((a, b) => wear(a)[0] / wear(a)[2] - wear(b)[0] / wear(b)[2])[0] || null;
    return worst(SLOTS.map((k) => inv[k])) || worst(this.handGrids().flatMap((g) => g.items.map((e) => e.it)));
  }

  /** What a sale of the whole kind would take from the stash (bulkSale). */
  sameKind(it) { const st = this.stash; return st ? bulkSale(G.profile, st.items.map((e) => e.it).filter((x) => x.id === it.id)) : null; }

  /** The throwable that flies next. */
  throwId() { const e = this.raid && throwPick(this.raid.player); return e ? e.id : null; }

  /** What the runner has learned (skills.js skillSet): fixed for the raid, in the hub as it is now. */
  skills() { return this.mode === 'raid' && this.raid ? this.raid.player.sk : skillSet(G.profile); }

  /** What a moved item sounds like: cloth, steel, paper …, put on, picked up or laid down. */
  moveSound(it) {
    const loc = this.locate(it), kind = itemSoundOf(def(it));
    if (loc && loc.kind === 'slot') App.sfx('ui.equip');
    else if (loc && this.ownerOf(loc) !== 'self') App.sfx('drop', { kind, vol: 0.6 });
    else App.sfx('pickup', { kind });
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
    if (c && c.kind === 'fallen') leaves(c, it);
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
      if (!gridOk(g) || !allowedIn(g, it)) continue;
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

  /** From the stash into what is worn. The safe pouch takes only what found no room elsewhere, and the player is told. Returns as storeIn(). */
  pack(it, loc) {
    const r = this.storeIn(it, loc, this.carriedGrids(false)), pouch = this.inv && this.inv.pouch;
    const p = r !== 'all' && gridOk(pouch) ? this.storeIn(it, loc, [pouch]) : '';
    if (p === 'all') this.msg((r ? '残りは' : '空きがなく、') + 'セーフポーチに入れた', 'info');
    else if (r === 'all') {   // pockets and rig may be out of sight
      const at = this.locate(it), g = at && at.grid, inv = this.inv;
      if (g && g === inv.pockets) this.msg('ポケットに入れた', 'info'); else if (g && inv.rig && g === inv.rig.g) this.msg('リグに入れた', 'info');
    }
    return p || r;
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
    for (const k of GEAR_SLOTS) if (!inv[k] && slotAccepts(k, it) && !this.slotShut(k)) return k;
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
    if (this.slotShut(slot)) return false;
    if (loc.kind === 'grid' && it.g && loc.grid === it.g) return false;
    const old = inv[slot] || null, load = !old && loc.grid && loc.grid === this.lootGrid ? cargo(loc.grid, it) : null;
    this.detach(loc, it);
    if (!old) { this.attachSlot(slot, it); if (load) this.bringAlong(it, loc.grid, load); this.putOn(it); return true; }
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
    else if (this.lootGrid && loc.grid !== this.lootGrid && this.lootGrid.items.some((e) => e.it === old)) {   // no room among his own things
      const at = this.loot?.obj?.kind === 'body' ? 'corpse' : this.loot?.type;
      this.msg(def(old).name + ' を' + ({ corpse: '遺体の所', ground: '足元' }[at] || '箱') + 'に置いた' + (left ? '（中身入り）' : ''), 'warn', 4);
    }
    else if (left) this.msg('入りきらない物は ' + def(old).name + ' に残した', 'warn');
    this.putOn(it);
    return true;
  }

  /** A bag taken off a fallen enemy onto the free back comes with all that is in it, also with what nobody has looked at yet. */
  bringAlong(bag, from, load) {
    if (!gridOk(bag.g)) return;
    const went = [];
    for (const { it, x, y } of load) {
      const i = from.items.findIndex((e) => e.it === it), at = canPlace(bag.g, it, x, y) ? { x, y, r: it.r ? 1 : 0 } : findSpace(bag.g, it);
      if (i < 0 || !at) continue;
      from.items.splice(i, 1);
      place(bag.g, it, at.x, at.y, at.r);
      went.push(it);
    }
    carriedOff(this.raid, from, went, bag);
    this.touched.add(from); this.touched.add(bag.g);
    if (went.length) this.msg(def(bag).name + 'を中身ごと身につけた（' + went.length + '点）', 'good', 3);
  }

  /** A piece that was just put on says when it switches another one off. */
  putOn(it) { const why = this.inv.aux && def(it).noaux ? this.slotShut('aux') : this.idleWhy(it); if (why) this.msg(why, 'warn', 4); }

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

  /** A tap on the card also works with only one finger. Never reinsert an item in a box being searched. */
  turnItem(it) {
    const loc = this.locate(it);
    if (loc?.kind !== 'grid' || this.lockedWhy(it) || loc.grid === this.lootGrid && bodyOf(loc.grid)) return false;
    const g = loc.grid;
    if (loc.index >= this.visibleCount(g) || g.items[loc.index]?.it !== it) return false;
    if (!rotateItem(g, it)) {
      App.sfx('ui_error');
      this.msg('回転する空きがない', 'warn');
      return false;
    }
    this.touched.add(g);
    this.moveSound(it);
    this.changed();
    if (this.root) this.elOf(it)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return true;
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
    if (this.lootGrid && cargo(this.lootGrid, bag)) return false;      // his bag lies open beside it: dropped there, it lands among his things
    if (!bag.g.k) bag.g.k = def(bag).type === 'rig' ? 'rig' : 'bp';
    if (!allowedIn(bag.g, it)) return false;
    const d = def(it);
    if (d.stack) for (const e of bag.g.items) if (stacksWith(e.it, it) && (e.it.n || 1) < d.stack) return true;
    return !!findSpace(bag.g, it);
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
        if (!res) fail = this.apartWhy(it) || fail;
      } else if (loc.kind === 'slot') {
        res = this.storeIn(it, loc, this.carriedGrids(false));
        if (!res && this.lootGrid) res = this.storeIn(it, loc, [this.lootGrid]);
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
        else res = this.pack(it, loc);
        if (!res) fail = isGear(def(it)) ? '装備欄に空きがない' : '手持ちに空きがない';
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
    // A double tap never rearranges a player's bag silently. Offer the action on the card instead.
    if (this.root && this.roomForLoot(it, loc)) { this.openCard(it, this.elOf(it)); return false; }
    App.sfx('ui_error');
    this.msg(it.g && it.g.items.length && (this.mode === 'raid' || owner === 'stash') ? FULL_BAG : fail, 'warn', 3.2);
    return false;
  }

  /** Does it lie in the open box? */
  isLoot(it) { const g = this.lootGrid; return !!g && g.items.some((e) => e.it === it); }
  /** Its card, or the column at the right where there is one. */
  details(it, el) { App.sfx('ui_click'); if (this.ins.on) this.ins.choose(it); else this.openCard(it, el && el.isConnected ? el : null); }
  /** One tap in the box takes the thing. Gear that finds no place opens its card: there it can change places with what is worn. */
  takeOne(it, el) {
    const full = !hasRoom(this, it);
    if (this.quickMove(it)) { try { App.haptic(8); } catch (e) { /* ignore */ } } else if (full && isGear(def(it)) && !this.cardEl) this.details(it, el);
  }
  /** Px of height a box may fill without scrolling. */
  lootRoom() { return this.layout === 'port' ? (this.viewH || 600) * 0.5 - 84 : this.lootScroll.clientHeight || 260; }

  /** The bags are full and yet a stack of the same goods has room in it: what was brought along and what was found stay apart. */
  apartWhy(it) {
    const d = def(it), open = (o) => o.id === it.id && !o.issued === !it.issued && (o.n || 1) < d.stack && fieldPouch(o) !== fieldPouch(it);
    return this.mode === 'raid' && d.stack && this.carriedGrids(false).some((g) => g.items.some((e) => open(e.it))) ? APART : '';
  }

  /** Loot → player: equip into an empty slot when it fits, else the carried grids (not the pouch). */
  takeToPlayer(it, loc) {
    const slot = isGear(def(it)) ? this.emptySlotFor(it) : '';
    if (slot && this.equipTo(it, loc, slot)) return 'all';
    return this.storeIn(it, loc, this.carriedGrids(false));
  }

  /** Offer a rearrangement only if a normal pickup has nowhere to go. No bulk or pouch moves. */
  roomForLoot(it, loc) {
    if (this.mode !== 'raid' || !loc || this.ownerOf(loc) !== 'loot' || this.lockedWhy(it)) return null;
    const d = def(it);
    if (d.w * d.h < 2 || (isGear(d) && this.emptySlotFor(it))) return null;
    const source = loc.grid;
    if (loc.index >= this.visibleCount(source) || source.items[loc.index]?.it !== it) return null;
    const grids = this.carriedGrids(false);
    if (grids.some((g) => findSpace(g, it))) return null;
    let best = null;
    for (const g of grids) {
      const plan = makeRoom(g, it, (item) => this.lockedWhy(item));
      if (plan && (!best || plan.changes.length < best.changes.length)) best = plan;
    }
    if (best) best.label = best.grid === this.inv.pockets ? 'ポケット' : best.grid === this.inv.rig?.g ? 'リグ' : 'バッグ';
    return best;
  }

  /** Never apply a stale preview: a search, a heal or a change of gear can finish while a card is open. */
  repackLoot(it, dest) {
    const loc = this.locate(it), plan = this.roomForLoot(it, loc);
    if (!plan || plan.grid !== dest) {
      this.closeCard();
      this.msg('持ち物が変わった。もう一度選ぼう', 'info');
      return false;
    }
    this.detach(loc, it);
    for (const { entry, x, y, r } of plan.changes) {
      entry.x = x; entry.y = y;
      if (r) entry.it.r = 1; else delete entry.it.r;
    }
    const { x, y, r } = plan.spot;
    this.attachGrid(dest, it, x, y, r);
    this.closeCard();
    this.moveSound(it);
    this.changed();
    this.msg(plan.label + 'を詰め直して入れた', 'good');
    return true;
  }

  /** The reason that holds for everything left behind so far (`why`, null at first) and for `it` as well; '' when it is only the room. */
  sameWhy(why, it) { const own = this.apartWhy(it) || ''; return why === null || why === own ? own : ''; }

  /** Take only compatible loose ammunition. Count rounds, including partial
   * stacks. The pouch, loaded weapons and the original item flags stay alone. */
  takeRounds() {
    const l = this.raid?.looting;
    if (!l || l !== this.loot || !this.lootGrid) return;
    const dest = this.carriedGrids(false);
    let took = 0, left = 0, why = null;
    for (const it of fittingRounds(this.inv, l.grid, this.visibleCount(l.grid))) {
      const loc = this.locate(it);
      if (loc?.grid !== l.grid) continue;
      const before = it.n;
      const rest = this.storeIn(it, loc, dest) === 'all' ? 0 : it.n;
      took += before - rest;
      left += rest;
      if (rest) why = this.sameWhy(why, it);
    }
    if (!took) {
      App.sfx('ui_error');
      this.msg(left ? why || '弾をしまう場所がない' : '手持ちの銃に合う弾がない', 'warn');
      return;
    }
    App.sfx('pickup', { kind: 'ammo' });
    this.changed();
    this.msg(took + '発回収' + (left ? '。残り' + left + '発は入りきらない' : 'した'), left ? 'warn' : 'good');
  }

  /** Loot pane buttons: take everything visible (optionally only valuables). */
  takeMany(onlyValuable) {
    const g = this.lootGrid;
    if (!g) return;
    const vis = this.visibleCount(g);
    let list = g.items.slice(0, vis).map((e) => e.it);
    if (onlyValuable) list = dearOnes(list, this.loot?.type === 'corpse');
    if (!list.length) { this.msg(onlyValuable ? '貴重品は見当たらない' : '取れる物がない', 'info'); return; }
    let why = null;
    const bag = (it) => /^(rig|backpack)$/.test(def(it).type) && !this.inv[def(it).type] ? 0 : 1;
    for (const it of sortItems(list, 'cell').sort((a, b) => bag(a) - bag(b))) {   // what makes room first, then the dearest per cell: when the bags are full, the least is left behind
      const loc = this.locate(it);
      if (!loc || this.ownerOf(loc) !== 'loot') continue;
      const r = this.takeToPlayer(it, loc);
      if (r !== 'all') why = this.sameWhy(why, it);
    }
    const left = list.filter((it) => this.isLoot(it)).length, moved = list.length - left;      // counted at the end: a bag may have brought along what had found no room
    if (moved) { this.moveSound(list[0]); if (moved > 1) App.sfx('pickup', { kind: 'cloth', delay: 0.12 }); } else App.sfx('ui_error');
    if (left) this.msg(moved ? moved + '点回収。入りきらない品がある' : why || '入りきらない', 'warn');
    else this.msg(moved + '点回収した', 'good');
    this.changed();
  }

  /** Pack a grid anew, in the order `mode` (SORTS) or by kind; everything stays as it was (places, rotation, stack sizes) if anything would no longer fit. */
  sortSafe(g, mode = '') {
    if (!gridOk(g)) return false;
    const snap = g.items.map((e) => ({ it: e.it, x: e.x, y: e.y, r: e.it.r, n: e.it.n }));
    const ways = [() => sortGrid(g, false), () => sortGrid(g, true)];
    if (mode) ways.unshift(() => packAs(g, sortItems(g.items.map((e) => e.it), mode)));
    for (const pack of ways) {
      let rest = [];
      try { rest = pack() || []; } catch (e) { rest = [null]; }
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
    if (this.sortSafe(g)) { this.pile = null; App.sfx('pickup', { kind: 'cloth' }); this.changed(); } else this.msg('整理できなかった', 'warn');
  }

  /** 「並べ替え」: the whole stash is packed in that order; filtered or as a list, only the view changes. */
  sortStash(mode) {
    const g = this.stash;
    if (!g) return;
    look.sort = mode;
    this.closePane();
    if (this.plain()) {
      if (!this.sortSafe(g, mode)) { App.sfx('ui_error'); this.msg('整理できなかった', 'warn'); return; }
      App.sfx('pickup', { kind: 'cloth' });
      this.msg(mode === 'strong' ? '倉庫を強い順に並べた' : '倉庫を「' + SORTS[mode] + '」の順に並べた', 'good');
      this.changed();
    } else { App.sfx('ui.tab'); this.syncStash(); }
    if (this.stashScroll) this.stashScroll.scrollTop = 0;
  }

  /** 「戦利品を倉庫へ」: one tap for everything a raid brought home. */
  stow() {
    const r = stowLoot(G.profile);
    this.closeCard();
    App.sfx(r.ok ? 'pickup' : 'ui_error');
    if (r.msg) this.msg(r.msg, r.ok && !r.left ? 'good' : 'warn');
    for (const g of [...this.carriedGrids(true), this.stash]) this.touched.add(g);   // not the views: a filtered or listed stash shows a picture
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
      this.reworked(it);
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

  /** 「使う」: in a raid it takes its time (Actor.startHeal), at home it works at once. */
  use(it) {
    if (this.mode === 'hub') { this.useHome(it); return; }
    const raid = this.raid;
    if (!raid) return;
    const p = raid.player;
    let loc = this.locate(it);
    if (!loc) return;
    if (p.heal) { this.msg('ほかの物を使っているところ', 'warn'); return; }
    if (p.body && !this.helps(it)) { App.sfx('ui_error'); this.msg('いまは必要ない', 'info'); return; }
    if (this.ownerOf(loc) === 'loot') {
      if (this.storeIn(it, loc, this.carriedGrids(true)) !== 'all') { this.msg('手持ちに空きがない', 'warn'); return; }
      this.changed();
      loc = this.locate(it);
    }
    let ok = false;
    try { ok = !!loc && p.startHeal(raid, it); } catch (e) { ok = false; }
    if (ok) { this.closeCard(); if (!this.onBody()) this.msg(def(it).name + (def(it).type === 'food' ? 'を口にしている…' : 'を使っている…'), 'good'); }
    else this.msg('今は使えない', 'warn');
  }

  useHome(it) {
    const loc = this.locate(it), d = def(it);
    if (!loc || loc.kind !== 'grid') return;
    const r = useAtHome(G.profile, it, loc.grid);
    if (!r.ok) { App.sfx('ui_error'); this.msg(r.msg || 'いまは必要ない', 'info'); return; }
    this.touched.add(loc.grid);
    const kind = healSoundOf(d.use, d);
    App.sfx(kind === 'eat' || kind === 'drink' ? kind : 'heal', { kind, time: 1.2 });
    this.msg(r.msg, 'good');
    this.changed();
  }

  async openParcel(it) {
    if (this.mode !== 'hub' || !def(it).parcel || !this.locate(it)) return;
    const p = G.profile, d = def(it);
    if (!await App.confirm(d.name + 'を開けますか？\n' + contentsOf(d).join('\n') + '\n中身は倉庫に入り、箱はなくなります。', '開封する', 'やめる')) return;
    const loc = this.locate(it);
    if (G.profile !== p || this.mode !== 'hub' || loc?.kind !== 'grid') return;
    const r = unseal(p, it, loc.grid);
    if (!r.ok) { App.sfx('ui_error'); this.msg(r.msg, 'info'); return; }
    this.touched.add(loc.grid); this.touched.add(p.stash);
    App.sfx('pickup', { kind: 'cloth' });
    this.msg(r.msg, 'good'); this.closeCard(); this.changed();
  }

  /** 「開ける」: a sealed casket. Everything is in the stash and saved before the first picture of the reveal. */
  async openCasket(it) {
    const p = G.profile, d = def(it);
    if (this.mode !== 'hub' || !d.casket || !this.locate(it)) return;
    App.sfx('ui_click');
    if (!await askCasket(d)) return;
    const loc = this.locate(it);
    if (G.profile !== p || this.mode !== 'hub' || loc?.kind !== 'grid') return;
    const r = openCasket(p, it, loc.grid);
    if (!r.ok) { App.sfx('ui_error'); this.msg(r.msg, 'info'); return; }
    this.touched.add(loc.grid); this.touched.add(p.stash);
    this.closeCard(); this.changed(); App.save();
    await showCasket(r);
  }

  /** A sheet of the 日誌: bound and shown, or only shown when it is in the book already. */
  page(it) {
    const p = G.profile, n = def(it).page, loc = this.locate(it);
    if (this.mode !== 'hub' || !n || !loc || loc.kind !== 'grid') return;
    let gift = false;
    if (!pageRead(p, n)) {
      const r = readPage(p, it, loc.grid);
      if (!r.ok) { App.sfx('ui_error'); this.msg(r.msg, 'info'); return; }
      gift = r.gift;
      this.touched.add(loc.grid); this.closeCard(); this.changed(); App.save();
    }
    App.sfx('search', { kind: 'paper' });
    openPage(n, gift);
  }

  /** 「次の出撃に置く」 (slips.js) */
  lay(it, on) {
    layCard(G.profile, on ? it : null);
    App.sfx('search', { kind: 'paper' }); App.save();
    this.msg(on ? def(it).name + 'を次の出撃に置いた。1人で出るときだけ効く' : '霧札を戻した', 'good');
    this.closeCard();
  }

  /** 「読む」 in the hub: a handbook teaches its skill and is gone. A dear one, and one that a job asks for, only after a question. */
  async read(it) {
    const d = def(it), p = G.profile, note = handoverWarning(p, it);
    if (this.mode === 'hub' && d.slip === 'bounty') { this.letter(it); return; }
    if (this.mode !== 'hub' || !d.teach || !this.locate(it)) return;
    if ((itemValue(it) >= CONFIRM_SELL || note) && !await App.confirm(d.name + ' を読みますか？\n読んだ本は残りません（売値 ' + fmtN(sellPrice(it, p)) + ' CR）。' + (note ? '\n' + note : ''), '読む', 'やめる')) return;
    const loc = this.locate(it);   // the profile may have changed while the dialog was open
    if (G.profile !== p || !loc || loc.kind !== 'grid') return;
    const r = readBook(p, it, loc.grid);
    if (!r.ok) { App.sfx('ui_error'); this.msg(r.msg, 'info'); return; }
    this.touched.add(loc.grid);
    App.sfx('search', { kind: 'paper' });
    this.msg(r.msg, 'good', 3.2);
    this.closeCard();
    this.changed();
  }

  /** A letter with a price on something: its words and what it pays, then it hangs on the board (jobsui.js, board.js). */
  async letter(it) {
    const loc = this.locate(it);
    if (loc?.kind !== 'grid') return;
    this.closeCard();
    if (!await openLetter(null, it, loc.grid)) return;
    this.touched.add(loc.grid);
    this.changed();
  }

  /** 「弾を込める」 in the hub. */
  load(gun, id = null) {
    const l = this.loadsFor(gun, id);
    if (!l || (id && l.id !== id)) { App.sfx('ui_error'); this.msg(magOf(gun) <= ((gun.ld && gun.ld.n) || 0) ? 'もう入らない' : '同じ弾だけを足せる。先に弾を抜く', 'warn'); return false; }
    const n = loadRounds(gun, l.grids, l.id, l.n);
    if (!n) return false;
    for (const g of l.grids) this.touched.add(g);
    this.reworked(gun);
    App.sfx('pickup', { kind: 'ammo' });
    this.msg(def(l.id).name + 'を' + n + '発込めた', 'good');
    this.changed();
    return true;
  }

  /** One use of a tool on a gun or a piece of armour. */
  mend(tool, it) {
    const loc = tool && it ? this.locate(tool) : null;
    if (!loc || loc.kind !== 'grid') return false;
    const r = mendWith(tool, it, loc.grid, this.skills(), this.mode === 'raid' ? this.raid.luck : Math.random);
    if (!r.ok) { App.sfx('ui_error'); this.msg(r.msg, 'warn'); return false; }
    if (this.mode !== 'raid') train(G.profile, 'craft', DEED.mend);
    this.touched.add(loc.grid);
    this.reworked(it);
    App.sfx('ui.repair');
    const [now, , max] = wear(it);
    this.msg(r.msg + '（' + Math.round(now / max * 100) + '%）', 'good');
    this.changed();
    return true;
  }

  /** An item changed where it lies: its slot or its grid is drawn again. */
  reworked(it) { const at = this.locate(it); if (at && at.kind === 'slot') this.slotsTouched = true; else if (at) this.touched.add(at.grid); }

  // ---------------------------------------------------------- the workbench
  /** Open the workbench for a gun (null: the first one that takes the part). o: { part, slot } */
  openBench(gun, o = {}) {
    if (!this.root) return;
    if (!gun) gun = gunsFor(o.part, this.guns())[0];
    if (!gun) { this.msg('この部品の合う銃が手元にない', 'warn'); return; }
    this.closeCard(); this.closePane();
    const raid = this.mode === 'raid';
    const all = () => { const from = this.handGrids(); return raid ? from : [this.stash, ...from].filter((g, i, l) => g && l.indexOf(g) === i); };
    const done = (it, r) => {
      if (r.ok) { for (const g of all()) this.touched.add(g); this.reworked(it); App.sfx('ui.equip'); this.msg(r.msg, 'good'); this.changed(); } else { App.sfx('ui_error'); if (r.msg) this.msg(r.msg, 'warn', 3.2); }
      return r;
    };
    const p = raid ? this.raid.player : null, busy = (it) => {
      if (p && p.heal) return { ok: false, msg: '手がふさがっている' };
      if (p && p.reload && p.activeWeapon() === it) p.reload = null;   // the magazine it was about to go into may be gone
      return null;
    };
    const pane = new ModPane({
      raid, leftHanded: !!(G.profile && G.profile.settings && G.profile.settings.leftHanded), grids: () => this.handGrids(), guns: () => this.gunList(),
      fit: (it, part, grid) => done(it, busy(it) || fitPart(it, part, grid, all(), { raid })),
      strip: (it, slot) => done(it, busy(it) || stripPart(it, slot, all(), { raid })),
      card: (it) => this.openCard(it, null), sfx: (n) => App.sfx(n),
      shop: raid ? null : () => { App.sfx('ui.tab'); App.show('hub', { tab: 'trade', trader: 'yoichi', view: 'goods', kind: 'part' }); },
    }, gun, o);
    this.showPane(pane);
    pane.layout();
    App.sfx('ui.tab');
  }

  markKind(it, on) {
    const p = G.profile;
    if (!this.stash || !it || it.issued || !this.locate(it)) return;
    if (!setMarked(p, it.id, on)) return;
    this.want.delete(it.id);
    this.closeCard();
    this.slotsTouched = true;
    this.touched.add(this.stash);
    this.changed();
    App.sfx('ui_click');
    this.msg(on ? '印を付けた。同じ品はまとめ売りに含まれない' : '印を外した', 'good');
  }

  async sellItem(it) {
    if (this.mode !== 'hub' || !G.profile) return;
    if (!this.locate(it)) return;
    const d = def(it);
    if (d.missing) { App.sfx('ui_error'); this.msg('この版では扱えない品。ページを開き直すと分かる', 'warn'); return; }    // a page that is still open while his other device has gone on
    const price = sellPrice(it, G.profile);
    const full = !!(it.g && it.g.items && it.g.items.length);
    const task = handoverWarning(G.profile, it);
    const note = (task ? '\n' + task : '') + (isMarked(G.profile, it.id) ? '\n印を付けた品です。' : hasMarked(G.profile, it) ? '\n印を付けた品も含まれます。' : '');
    if (hasIssued(it)) { // the broker pays nothing for issued gear: never let it go by accident
      const ok = await App.confirm('ミナトは支給品を買い取りません。\n' + d.name + (full ? '（中身ごと）' : '') + ' を ' + fmtN(price) + ' CR で手放しますか？' + note, '手放す', 'やめる');
      if (!ok) return;
    } else if (itemValue(it) >= CONFIRM_SELL || full || note) {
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
      this.trusts([res]);
      this.closeCard();
      this.changed();
    } else { App.sfx('ui_error'); this.msg('売却できなかった', 'warn'); }
  }

  /** 「信頼が上がった」 for every trader whose trust rose with a sale. */
  trusts(results) {
    const up = new Map();
    for (const r of results) if (r.trust) up.set(r.trader, r.trust);
    for (const [id, lv] of up) this.msg(TRADERS[id].name + 'の信頼が' + lv + 'になった', 'good');
  }

  /** Sell many at once (all of them lie in the stash); called after the player said yes. */
  sellMany(items) {
    const st = this.stash, res = sellEach(G.profile, items, st), cr = res.reduce((n, r) => n + r.price, 0);
    if (!res.length) { App.sfx('ui_error'); this.msg('売れる物がない', 'warn'); return; }
    this.touched.add(st);
    App.sfx('ui_sell');
    this.msg(res.length + '点を ' + fmtN(cr) + ' CR で売却', 'good');
    this.trusts(res);
    this.closeCard(); this.closePane();
    this.changed();
  }

  /** 「n点とも売る」 of the card. */
  async sellKind(it) {
    const s = this.sameKind(it);
    if (!s || !s.sell.length) return;
    const ok = await App.confirm(def(it).name + ' ' + s.n + '点を ' + fmtN(s.cr) + ' CR で売りますか？' + (s.keep.length ? '\n依頼などで使う' + s.keep.reduce((n, x) => n + (x.n || 1), 0) + '点は残します。' : ''), '売る', 'やめる');
    if (ok) this.sellMany(s.sell);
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
      this.msg(it.g && it.g.items.length && this.mode === 'raid' ? FULL_BAG : 'しまう場所がない', 'warn', 3.2);
      return;
    }
    const slot = this.equipSlotFor(it);
    if (slot && this.equipTo(it, loc, slot)) { App.sfx('ui.equip'); this.closeCard(); this.changed(); return; }
    App.sfx('ui_error');
    this.msg((slot && this.slotShut(slot)) || '入れ替える場所がない', 'warn', 3.2);
  }

  /** After any change: re-render what was touched, notify the game. */
  changed() {
    this.tidyUndo = null;   // only a successful tidy sets a new handle, after this change has been saved
    const raid = this.raid;
    if (this.mode === 'raid' && raid) {
      try { raid.onInventoryChanged(); } catch (e) { /* keep the UI alive */ }
      const p = raid.player;
      if (p?.aidChoice && !this.isCarried(this.locate(p.aidChoice)?.grid)) p.aidChoice = null;
      if (p && p.heal && p.heal.it) { // the med being used left the carried grids → cancel
        const f = this.locate(p.heal.it);
        if (!f || f.kind !== 'grid' || !this.isCarried(f.grid)) { try { p.cancelHeal(); } catch (e) { p.heal = null; } }
      }
    } else if (this.mode === 'hub') {
      try { if (this.opts && typeof this.opts.onChange === 'function') this.opts.onChange(); } catch (e) { console.error(e); }
      try { App.save(); } catch (e) { /* storage may throw */ }
    }
    if (!this.root) { this.touched.clear(); this.slotsTouched = false; return; }
    const slots = this.slotsTouched, st = this.stash && this.touched.has(this.stash), loot = !!this.lootGrid;
    this.slotsTouched = false;
    if (slots) { this.renderSlots(); this.syncCarried(); }
    for (const v of this.views) if (v.grid && v !== this.lootView && v !== this.stashView && (this.touched.has(v.grid) || slots)) v.render();
    if (st) this.syncStash();
    if (loot) this.renderLoot();
    this.touched.clear();
    this.renderTotals();
    if (this.pane && this.pane.kind === 'mod' && !this.locate(this.pane.gun)) this.closePane();
    if (this.onBody()) this.pane.refresh();
    this.freshCard();
  }

  // ---------------------------------------------------------- DOM: build
  buildCommon(root) {
    this.root = root;
    this.ins = new Inspector(this);
    this.slots = {};
    const slotBox = h('div', 'inv-slots');
    slotBox.tabIndex = 0; slotBox.setAttribute('role', 'group'); slotBox.setAttribute('aria-label', '装備');
    for (const k of SLOTS) {
      const el = h('div', 'is is-' + k);
      el._slot = k;
      const sil = h('img', 'is-sil');
      sil.alt = ''; sil.draggable = false;
      const lab = h('span', 'is-l', SLOT_SHORT[k] || SLOT_NAMES[k] || k);
      const no = h('span', 'is-no');
      no.innerHTML = svg('lock');
      no.hidden = true;
      el.append(sil, lab, no);
      slotBox.appendChild(el);
      this.slots[k] = { el, sil, lab, no, it: null, itEl: null, silKey: null };
    }
    // the last tile: what all of it weighs, and what that does
    const ld = this.loadEl = button('is is-load', '', 'load');
    this.wEl = h('b', 'num', '0.0');
    this.wBar = h('i', 'ld-b');
    this.wWord = h('span', 'ld-w', '');
    const wn = h('span', 'ld-n');
    wn.append(this.wEl, h('small', '', 'kg'));
    ld.append(h('span', 'is-l', '重さ'), wn, this.wBar, this.wWord);
    slotBox.appendChild(ld);
    this.slotBox = slotBox;
    this.carried = {
      rig: new GridView(this, 'rig', SLOT_NAMES.rig),
      pockets: new GridView(this, 'pockets', SLOT_NAMES.pockets),
      pouch: new GridView(this, 'pouch', SLOT_NAMES.pouch),
      bp: new GridView(this, 'bp', SLOT_NAMES.backpack),
    };
    const shield = h('span', 'igw-ic');
    shield.innerHTML = svg('shield');
    this.carried.pouch.head.insertBefore(shield, this.carried.pouch.lab);
    this.pouchNote = h('span', 'igw-rule', '持込専用');
    this.pouchNote.hidden = true;
    this.carried.pouch.head.appendChild(this.pouchNote);
    this.carriedBox = h('div', 'inv-grids');
    for (const k of ['rig', 'pockets', 'pouch', 'bp']) { this.carriedBox.appendChild(this.carried[k].el); this.views.push(this.carried[k]); }
    root.addEventListener('pointerdown', (e) => {
      this.downBtn = e.target && e.target.closest ? e.target.closest('button[data-a]') : null;
      this.downT = performance.now();
      onDown(this, e);
    });
    root.addEventListener('scroll', (e) => { for (const v of this.tall || []) if (v.scroller === e.target) v.scrolled(); }, { capture: true, passive: true });
    root.addEventListener('touchmove', (e) => { if (drag && drag.s === this && e.cancelable) e.preventDefault(); }, { passive: false });
    root.addEventListener('contextmenu', (e) => { if (e.target && e.target.closest && e.target.closest('.ii, .is')) e.preventDefault(); });
    root.addEventListener('scroll', () => { if (drag && drag.s === this) this.rectsDirty = true; }, true);
    root.addEventListener('click', (e) => this.onClick(e));
    // the lids of the fallen are painted anew when the hands come to the next bag: a mouse that was down on one of them gets no click then
    root.addEventListener('pointerup', (e) => {
      const was = this.downBtn, lid = was && !was.isConnected && was.dataset.a === 'frisk' && e.target?.closest?.('.fa-lid');
      if (lid && lid.dataset.k === was.dataset.k) this.onClick({ target: lid });
    });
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
    const sv = h('span', 'inv-stat inv-worth');
    this.vEl = h('b', 'num', '0');
    sv.append(h('small', '', '価値'), this.vEl, h('small', '', 'CR'));
    const need = (word) => { const s = h('span', 'inv-stat inv-need'), b = h('b', 'num', ''); s.append(h('small', '', word), b); s._b = b; return s; };
    this.waterEl = need('水分'); this.energyEl = need('栄養');
    const hp = h('span', 'inv-stat inv-hp');
    this.hpEl = h('b', 'num', '0');
    this.hpMaxEl = h('small', '', '/100');
    hp.append(h('small', 'inv-hp-l', 'HP'), this.hpEl, this.hpMaxEl);
    this.hpChip = hp;
    this.bleedEl = h('span', 'inv-bleed');
    this.bleedEl.innerHTML = svg('drop');
    this.bleedN = h('b', 'num', '');
    this.bleedL = h('small', '', '出血');
    this.bleedEl.append(this.bleedL, this.bleedN);
    this.bleedEl.hidden = true;
    const vit = this.vitEl = button('inv-vit', '', 'body');   // the way to the body panel
    vit.setAttribute('aria-label', '体の状態を開く');
    vit.append(h('i', 'inv-vit-u'), hp, this.bleedEl, this.waterEl, this.energyEl);
    vit.insertAdjacentHTML('beforeend', svg('next'));
    stats.append(vit, sv);
    const x = button('inv-x', '', 'close');
    x.innerHTML = svg('x');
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
    this.lootSum = h('span', 'il-sum');
    row.append(this.lootName, this.lootSt, this.lootSum);
    this.lootProg = h('div', 'il-prog');
    this.lootBar = h('i', '');
    this.lootProg.appendChild(this.lootBar);
    // one slim bar that never scrolls away: rounds for the guns in hand, what is worth most, everything
    const btns = h('div', 'il-btns'), act = (cls, word, a) => { const b = button('btn il-b ' + cls, '', a); b._n = h('span', 'num'); b.append(h('b', '', word), b._n); return b; };
    this.btnAmmo = act('il-ammo', '弾', 'takeammo');
    this.btnVal = act('il-dear', '貴重品', 'takeval');
    this.btnAll = act('il-all', 'すべて取る', 'takeall');
    this.btnSort = button('btn il-b ghost', '整理', 'sortloot');
    this.btnView = button('btn il-view ghost', '', 'lootview');
    btns.append(this.btnAmmo, this.btnVal, this.btnAll, this.btnSort, this.btnView);
    lh.append(row, btns, this.lootProg);
    this.lootScroll = h('div', 'il-scroll');
    this.lootView = new FallenView(this, SLOT_SIL);
    this.lootView.head.hidden = true;
    this.lootView.gridEl.setAttribute('aria-label', '箱や遺体の中身');
    this.lootScroll.appendChild(this.lootView.el);
    this.views.push(this.lootView);
    this.groundEl = h('div', 'il-empty');
    this.groundEl.appendChild(h('p', 'il-hint', '近くの箱や遺体を調べると、中身がここに出る。'));
    this.groundDrop = h('div', 'il-drop', 'ここで離すと足元に置く');
    this.groundEl.appendChild(this.groundDrop);
    loot.append(lh, this.lootScroll, this.groundEl);
    this.lootCol = loot;
    this.lootHead = lh;
    body.append(self, loot, this.ins.el);
    this.msgEl = h('div', 'inv-msg');
    this.flashEl = h('div', 'inv-flash');
    this.hitEl = h('div', 'inv-hit');
    this.hitArrow = h('span', 'inv-hit-a');
    this.hitArrow.innerHTML = svg('arrow');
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
    const sum = h('div', 'inv-sum'), sv = h('span', 'inv-stat');
    this.vEl = h('b', 'num', '0');
    sv.append(h('small', '', '価値'), this.vEl, h('small', '', 'CR'));
    const bench = button('btn inv-bench', '銃の改造', 'bench');
    const me = this.bodyBtn = button('btn inv-me', '', 'body');
    me.innerHTML = svg('body') + '<span>体</span><b></b>';
    sum.append(sv, me, bench);
    this.slotCol.append(sum, this.slotBox);
    this.carriedCol = h('section', 'inv-col inv-carried');
    self.append(this.slotCol, this.carriedCol);
    this.selfEl = self;
    const st = h('section', 'inv-col inv-stash');
    const sh = this.stashHead = h('div', 'ist-head');
    const tool = (name, act, label) => { const b = button('ist-t', '', act); b.innerHTML = svg(name); b.setAttribute('aria-label', label); return b; };
    this.chipBox = h('div', 'ist-chips');
    // a finger pushes the row along; a mouse has its wheel
    this.chipBox.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault();
      this.chipBox.scrollLeft += e.deltaY * (e.deltaMode ? 30 : 1);
    }, { passive: false });
    const find = this.findEl = h('div', 'ist-find'), inp = this.findIn = h('input', '');
    inp.type = 'search'; inp.placeholder = '名前・口径・効果'; inp.setAttribute('aria-label', '倉庫の中を探す'); inp.autocomplete = 'off'; inp.enterKeyHint = 'search'; inp.maxLength = 30;
    inp.addEventListener('input', () => this.setQuery(inp.value));
    inp.addEventListener('keydown', (e) => { if (converting(e)) { e.stopPropagation(); return; } if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape' || e.key === 'Esc') { this.showFind(false); e.preventDefault(); } e.stopPropagation(); });
    find.append(inp, tool('x', 'findoff', '検索をやめる'));
    this.viewBtn = tool('list', 'view', '');
    this.filterBtn = tool('filter', 'filters', '絞り込み');
    this.filterEl = h('span', 'fl');
    this.filterBtn.appendChild(this.filterEl);
    this.tidyBtn = button('ist-t ist-tidy', '整頓', 'tidy');
    this.tidyBtn.setAttribute('aria-label', '倉庫を整頓');
    // Keep search and tidy together on the fixed side of the scrollable categories.
    sh.append(this.filterBtn, find, tool('search', 'find', '探す'), this.tidyBtn, this.chipBox, this.orderBtn = tool('sort', 'order', '並べ替えと移動'), this.viewBtn, this.bulkBtn = tool('coin', 'bulk', 'まとめて売る'));
    this.stowEl = button('btn ist-stow', '', 'stow');
    this.stowEl.dataset.padfirst = '';                              // home from a raid: the ring starts here (padnav.js)
    this.stowEl.innerHTML = svg('stow') + '<span></span>';
    this.stowEl.hidden = true;
    this.stashScroll = h('div', 'ist-scroll');
    this.stashLn = h('div', 'ist-line');
    this.noneEl = h('p', 'ist-none');
    this.noneEl.hidden = true;
    st.append(sh, this.stowEl, this.stashScroll);
    this.stashCol = st;
    body.append(self, st, this.ins.el);
    root.appendChild(body);
    this.carriedCol.appendChild(this.carriedBox);
    this.stashView = new GridView(this, 'stash', '倉庫');
    this.stashView.head.hidden = true;
    this.stashView.scroller = this.stashScroll;
    this.listView = new ListView('inv-list', () => this.makeRow(), (el, r) => this.paintRow(el, r));
    this.listView.scroller = this.stashScroll;
    this.listView.el.hidden = true;
    this.listView.el.setAttribute('aria-label', '倉庫の一覧');
    this.tall = [this.stashView, this.listView];
    this.stashScroll.append(this.stashLn, this.noneEl, this.stashView.el, this.listView.el);
    this.views.push(this.stashView);
    if (look.query) { this.findIn.value = look.query; this.showFind(true); }
    el.appendChild(root);
    this.host = el;
  }

  destroy() {
    if (drag && drag.s === this) { endDrag(false); if (ghost) ghost.classList.remove('on'); }
    if (press && press.s === this) cancelPress();
    this.closeCard(); this.closePane();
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
      if (drag && drag.s === this) { this.rectsDirty = true; moveDrag(); }
      this.refitCard();
      if (this.pane && this.pane.layout) this.pane.layout();
    });
  }

  /** Pick layout + cell size from the root's size. Returns true when anything changed. */
  applyLayout() {
    const root = this.root;
    if (!root) return false;
    // clientWidth counts the padding, and in a raid that padding is the notch
    const pad = getComputedStyle(root), px = (v) => parseFloat(v) || 0;
    const W = (root.clientWidth || UI.w || 800) - px(pad.paddingLeft) - px(pad.paddingRight);
    const H = (root.clientHeight || UI.h || 400) - px(pad.paddingTop) - px(pad.paddingBottom);
    this.viewH = H;
    const inv = this.inv;
    const bpW = inv && inv.backpack && gridOk(inv.backpack.g) ? inv.backpack.g.w : 0;
    const rigW = inv && inv.rig && gridOk(inv.rig.g) ? inv.rig.g.w : 0;
    const carriedCols = Math.max(6, bpW, rigW);
    let layout, cell, beside = false, mini = false, maxCell = W >= 1500 && H >= 740 ? 64 : W >= 960 && H >= 520 ? 56 : 48, insW = 0;
    // px left for the inspector (invins.js) beside `n` columns of cells; a bigger bag makes the cells smaller, but does not drive it away
    const tall = W >= 600 && H >= 700 && W < H * 1.05 && !(this.mode === 'hub' && W >= 1020 && W >= H);   // a tablet upright
    const least = Math.max(38, INS_CELL / (UI.z || 1));   // on a large window the page is drawn z times as large, and its cells with it
    const withIns = (fixed, n) => {
      if (W < 1020 || H < INS_H || (W - fixed - INS_MIN) / (n + 6) < least) return 0;
      const want = Math.min(INS_MAX, Math.max(INS_MIN, Math.round(INS_MIN + (W - 1250) * 0.16)));
      const c = Math.max(INS_CELL - 6, Math.min(maxCell, Math.floor((W - fixed - want) / (n + carriedCols))));
      const tiles = this.mode === 'hub' ? Math.max(0, 130 - 3.1 * c) : 0;   // what is worn keeps its tiles of 72 px beside narrow cells
      insW = Math.min(INS_MAX, Math.floor(W - fixed - c * (n + carriedCols) - tiles));
      return insW >= INS_MIN - 24 ? c : (insW = 0);
    };
    if (this.mode === 'raid') {
      const lg = this.lootGrid || (drag && drag.s === this && drag.lostLoot);   // nothing moves while a finger still holds something
      const lootCols = 5;
      cell = withIns(116, 3 + LOOT_COLS);
      if (lg && W >= 560 && W >= H * 1.05) {
        // a box is open: what is worn lies above the bags, and the box gets three fifths of the width
        layout = 'land'; beside = mini = true;
        maxCell = W >= 1500 && H >= 740 ? 60 : W >= 960 && H >= 520 ? 50 : 46;
        cell = Math.floor(((W - insW - 20) * 0.39 - 18) / carriedCols);
      } else if (cell) layout = 'land';
      else if (W >= 560 && W >= H * 1.05) {
        layout = 'land';
        // slots column ≈ 3 cells, carried, loot; fixed px: paddings, gaps, borders
        cell = Math.floor((W - (H <= LOW ? 84 : 90)) / (3 + carriedCols + lootCols));   // the paddings of .low are smaller
      } else {
        layout = 'port';
        mini = !!lg && !tall;
        cell = Math.floor((W - 32) / Math.max(carriedCols, lootCols));
        if (tall) { maxCell = 64; cell = Math.min(cell, Math.floor((W - 232) / 8)); }   // beside the box its name and buttons, beside the bags what is worn
      }
      cell = Math.max(layout === 'land' ? 26 : 32, Math.min(maxCell, cell));
    } else {
      if (W >= 1020 && W >= H) {
        layout = 'wide';
        cell = withIns(138, 3.1 + 10) || Math.floor((W - 110) / (3.1 + carriedCols + 10));
      } else if (W >= 480 && W >= H * 1.05) {   // landscape phones (the SE's hub pane is ~590 px wide)
        layout = 'land';
        cell = Math.floor((W - (H <= LOW ? 62 : 84)) / (carriedCols + 10));   // the paddings of .low are smaller
      } else {
        layout = 'port';
        cell = Math.floor((W - 30) / 10);
        if (tall) maxCell = 72;
      }
      cell = Math.max(layout === 'land' ? 25 : 28, Math.min(maxCell, cell));
    }
    const low = H <= LOW && layout !== 'port';
    if (low !== this.low) { this.low = low; root.classList.toggle('low', low); }
    const short = this.mode === 'hub' && layout === 'port' && H < 560;   // small phones upright: the bags still show below the worn things
    root.classList.toggle('short', short);
    let tile = short ? 46 : Math.max(this.mode === 'hub' ? 52 : 48, Math.round(cell * (layout === 'port' ? 1.75 : 1.5)));   // hub: tiles stay readable
    if (this.mode === 'raid' && layout === 'land') tile = Math.max(48, Math.min(tile, Math.floor((H - 96) / 4.6)));   // two guns and three rows are in sight at once
    if (tall && layout === 'port') tile = Math.max(52, Math.min(112, Math.floor((H * (this.mode === 'hub' ? 0.48 : 0.5) - (this.mode === 'hub' ? 134 : 60)) / 4.6)));   // the same beside the bags, in the upper half
    if (insW && this.mode === 'hub') tile = Math.max(72, tile);
    root.classList.toggle('tall', tall && layout === 'port');
    root.classList.toggle('beside', beside);
    root.classList.toggle('mini', mini);
    root.classList.toggle('thin', beside && cell * carriedCols < 236);
    if (mini) tile = Math.max(H < 500 ? 36 : 44, Math.min(50, Math.floor(((beside ? cell * carriedCols : W - 20) - 25) / 6)));
    root.classList.toggle('roomy', layout !== 'port' && W >= 960 && H >= 520);
    if (this.ins.on && !insW && this.cardEl) this.closeCard();
    this.ins.set(insW);
    if (insW) root.style.setProperty('--ins', insW + 'px');
    const changed = layout !== this.layout || cell !== this.cell || tile !== this.tile || beside !== !!this.beside || insW !== this.insW;
    this.beside = beside; this.insW = insW;
    if (layout !== this.layout) {
      root.classList.remove('land', 'port', 'wide');
      root.classList.add(layout);
      this.layout = layout;
    }
    if (changed) {
      this.cell = cell; this.tile = tile;
      this.iconCell = iconCellFor(cell);
      root.style.setProperty('--cell', cell + 'px');
      root.style.setProperty('--tile', tile + 'px');
      root.style.setProperty('--ccols', String(carriedCols));
      for (const v of this.views) v.invalidate();
      const small = this.mode === 'raid' && layout === 'land' && cell < 43, tiny = small || (this.mode === 'raid' && layout === 'land' && tile < 56);
      for (const k of SLOTS) this.slots[k].lab.textContent = (tiny && SLOT_TINY[k]) || SLOT_SHORT[k] || SLOT_NAMES[k] || k;
      this.carried.pouch.lab.textContent = small ? 'ポーチ' : SLOT_NAMES.pouch;
      this.nameBags();
    }
    this.scrollers = this.computeScrollers();
    if (changed && drag && drag.s === this) { this.rectsDirty = true; paintGhost(); drag.bagCache.clear(); }   // turned in the middle of a drag: the ghost keeps the size of its cells
    return changed;
  }

  computeScrollers() {
    const out = [];
    if (this.mode === 'raid') {
      if (this.layout === 'port' || this.beside) out.push(this.selfEl, this.lootScroll);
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
    this.want.clear();
    if (this.stashView) this.syncStash();
    for (const v of this.views) if (v.grid && v !== this.stashView && v !== this.lootView) v.render();
    this.renderTotals();
    if (force && this.pane && this.pane.kind === 'mod') { this.pane.refresh(); this.pane.layout(); }
  }

  repaint() { this.renderAll(true); }

  renderSlots() {
    const inv = this.inv;
    if (!this.slots) return;
    for (const k of SLOTS) {
      const sl = this.slots[k];
      const it = inv ? inv[k] || null : null;
      const sk = (ready() ? 'i' : 't') + this.iconCell;
      if (!it && sl.silKey !== sk) { sl.silKey = sk; setIcon(sl.sil, def(SLOT_SIL[k]), 0, this.iconCell); }
      if (it) {
        if (!sl.itEl) { sl.itEl = itemEl(); sl.itEl._slot = k; sl.el.appendChild(sl.itEl); }
        const el = sl.itEl;
        el._it = it;
        el._view = null;
        el._slot = k;
        const d = def(it);
        paintItem(el, it, this, Math.max(2, d.w || 1), this.lookOf(it, null));
        sl.el.classList.add('full');
      } else {
        if (sl.itEl) { sl.itEl.remove(); sl.itEl = null; }
        sl.el.classList.remove('full');
      }
      sl.it = it;
      const shut = !!this.slotShut(k);
      if (sl.no.hidden === shut) { sl.no.hidden = !shut; sl.el.classList.toggle('shut', shut); }
    }
    this.slotSigV = this.slotSig();
  }

  slotSig() {
    const inv = this.inv;
    if (!inv) return 0;
    let s = 17;
    for (let i = 0; i < SLOTS.length; i++) {
      const it = inv[SLOTS[i]];
      s = (s * 31 + (it ? itemSig(it) : 0)) | 0;
    }
    return s;
  }

  /** Names above the cells of the rig and the bag: the short one where the full one has no room beside the count. */
  nameBags() {
    const inv = this.inv, c = this.carried;
    for (const [v, it, none] of [[c.rig, inv && inv.rig, SLOT_NAMES.rig], [c.bp, inv && inv.backpack, SLOT_NAMES.backpack]]) {
      const d = it && def(it), g = v.grid;
      v.setLabel(d ? (g && d.short && [...d.name].length * 12 > g.w * this.cell - 12 - 11 * String(g.w * g.h).length ? d.short : d.name) : none, d ? d.name : none);
    }
  }

  syncCarried() {
    const inv = this.inv;
    const c = this.carried;
    if (!c) return;
    c.pockets.setGrid(inv && gridOk(inv.pockets) ? inv.pockets : null);
    c.pouch.setGrid(inv && gridOk(inv.pouch) ? inv.pouch : null);
    const limited = !!fieldPouch(c.pouch.grid);
    const lined = limited && !!liningOf(c.pouch.grid);                // 二重底: one find may go in
    this.pouchNote.hidden = !limited;
    this.pouchNote.textContent = lined ? '拾い物は1点' : '持込専用';
    c.pouch.el.title = (!limited ? '' : lined ? '持ち込んだ物と、拾った2マスまでの品を1点。ほかは脱出して持ち帰る。' : '持ち込んだ物だけ。戦利品は脱出して持ち帰る。') + '倒れても残る。秘宝級・メイン武器・アーマーは入らない';
    c.pouch.gridEl.setAttribute('aria-label', limited ? 'セーフポーチ、' + (lined ? '拾った品は1点だけ' : '持ち込み専用') : SLOT_NAMES.pouch);
    c.rig.setGrid(inv && inv.rig && gridOk(inv.rig.g) ? inv.rig.g : null);
    c.bp.setGrid(inv && inv.backpack && gridOk(inv.backpack.g) ? inv.backpack.g : null);
    this.nameBags();
    for (const k of ['pockets', 'pouch', 'rig', 'bp']) if (c[k].grid && c[k].sig !== gridSig(c[k].grid, Infinity)) c[k].render();
    // carried column width follows the widest grid
    const bpW = c.bp.grid ? c.bp.grid.w : 0, rigW = c.rig.grid ? c.rig.grid.w : 0;
    const cols = String(Math.max(6, bpW, rigW));
    if (this.root && this.root.style.getPropertyValue('--ccols') !== cols) { this.root.style.setProperty('--ccols', cols); this.scheduleLayout(); }
  }

  /** Bind the loot pane to raid.looting (or hide it). */
  syncLoot() {
    const l = this.raid ? this.raid.looting : null;
    // A push can put the open box out of reach mid-drag. Retire its targets immediately,
    // but keep the player's own pockets where they were until the finger lifts.
    const held = drag?.s === this && drag;
    if (held && l !== this.loot) {
      if (l || !this.loot || held.loc.grid === this.loot.grid) endDrag(false);
      else {
        held.lostLoot = true;
        if (this.layout === 'port') this.selfEl.style.marginTop = (rectOf(this.selfEl).top - rectOf(this.lootCol).top) + 'px';
        this.targets = this.targets.filter(t => t.view !== this.lootView);
      }
    }
    if (l !== this.loot) {
      this.pile = null;
      this.lootView.fresh();
      this.lootScroll.scrollTop = 0;
    }
    this.loot = l;
    const g = l && gridOk(l.grid) ? l.grid : null;
    if (!g) this.lootView.setGrid(null);
    this.lootCol.classList.toggle('has', !!g);
    if (this.root) this.root.classList.toggle('looting', !!g);
    this.lootHeadKey = null;
    this.renderLoot();
    if (held && held === drag && held.lostLoot) { this.rectsDirty = true; hitTest(held); }
  }

  /** The loot grid, its best find and its head. A wide grid is shown packed: what is taken leaves a gap, nothing jumps. */
  renderLoot() {
    const g = this.lootGrid, v = this.lootView;
    this.best = null;
    if (g) {
      const fallen = this.loot?.type === 'corpse' && bodyOf(g);
      if (this.listLoot) v.setList(g, this.loot?.type === 'corpse');
      else if (fallen) v.setBody(g, fallen);
      else if (g.w > LOOT_COLS) {
        const its = g.items.map((e) => e.it), seen = new Set(this.pile ? this.pile.items.map((e) => e.it) : []);
        if (!this.pile || its.some((it) => !seen.has(it))) this.pile = layOut(sortItems(its, 'cell'), LOOT_COLS, 4);
        else this.pile.items = this.pile.items.filter((e) => its.includes(e.it));
        v.setGrid(this.pile, g);
      } else v.setGrid(g);
      const vis = this.visibleCount(g);
      const known = g.items.slice(0, vis === Infinity ? undefined : vis).map(e => e.it);
      this.best = bestFind(this.loot?.type === 'corpse' ? known.filter(it => !it.issued) : known, G.profile);
      v.render();
    }
    this.renderLootHead();
  }

  setLoot(l) {
    const prevW = this.lootView.grid ? this.lootView.grid.w : -1;
    this.syncLoot();
    if (this.ins.on) this.freshCard();
    else if (this.cardEl && this.cardIt && !this.locate(this.cardIt)) this.closeCard();
    const w = l && l.grid ? l.grid.w : -1;
    if (w !== prevW && !(drag?.s === this && drag.lostLoot)) this.scheduleLayout();
  }

  renderLootHead() {
    if (this.mode !== 'raid' || !this.lootHead) return;
    const l = this.raid ? this.raid.looting : null;
    const v0 = this.lootView, g = v0.grid;
    if (!l || !g) return;
    const c = this.containerOf(l.grid), vis = this.visibleCount(l.grid), n = l.grid.items.length;
    let st, word = '', prog = -1;
    if (c && c.kind === 'fallen' && !c.searched && current(c)) { st = '調査中'; prog = progress(c); }      // (which bag: the signs beside them say so)
    else if (c && vis < n) { st = vis + ' / ' + n; word = '調査中… '; prog = n ? vis / n : 1; }
    else if (!n) st = '空';
    else st = n + '点';
    const corpse = l.type === 'corpse', known = l.grid.items.slice(0, vis).map((e) => e.it);
    const ammo = fittingRounds(this.inv, l.grid, vis).reduce((n, it) => n + it.n, 0), dear = dearOnes(known, corpse).length;
    const sum = known.reduce((n, it) => n + (it.issued ? 0 : itemValue(it)), 0);
    const key = [l.name, l.type, st, prog, ammo, dear, sum, this.listLoot].join('|');
    if (key === this.lootHeadKey) return;
    this.lootHeadKey = key;
    this.lootName.textContent = l.name || (l.type === 'ground' ? '地面' : '');
    this.lootSt.textContent = st;
    this.lootSt.dataset.w = word;
    this.lootSum.innerHTML = sum ? '<small>合計</small>' + fmtN(sum) + '<small>CR</small>' : '';
    this.lootProg.hidden = prog < 0;
    if (prog >= 0) this.lootBar.style.transform = 'scaleX(' + prog.toFixed(3) + ')';
    this.lootCol.classList.toggle('fallen', corpse);
    this.btnView.innerHTML = svg(this.listLoot ? 'grid' : 'list');
    this.btnView.setAttribute('aria-label', !this.listLoot ? '一覧で見る' : corpse ? '装備欄で見る' : 'マスで見る');
    this.btnAmmo.disabled = !ammo;
    this.btnAmmo._n.textContent = ammo ? ammo + '発' : 'なし';
    this.btnAmmo.setAttribute('aria-label', ammo ? '装備中の銃に合う予備弾を' + ammo + '発取る' : '装備中の銃に合う予備弾はない');
    this.btnVal.disabled = !dear;
    this.btnVal._n.textContent = dear ? dear + '点' : 'なし';
    this.btnVal.setAttribute('aria-label', dear ? '貴重品を' + dear + '点取る' : '貴重品はない');
    this.btnAll.disabled = !known.length;
    this.btnSort.hidden = corpse || this.listLoot || !!v0.real;
    this.btnSort.disabled = !n || (!!c && vis < n);
  }

  /** Weight and value of what is carried. */
  renderTotals() {
    this.renderStow();
    const luck = charmOf(this.inv);
    if (luck !== this.luck && this.carried) { this.luck = luck; for (const k of ['pockets', 'pouch']) if (this.carried[k].grid) this.carried[k].render(); }   // another お守り took over: its sign moves

    if (!this.wEl) return;
    const { kg, cr } = this.totals(), eff = loadEffect(kg, this.moreLoad(), this.skills().carry);
    const w = fmtKg(kg), v = fmtN(cr);
    if (w + '/' + eff.soft !== this.totW) {
      this.totW = w + '/' + eff.soft;
      const say = loadWords(kg, eff), top = eff.hard * 1.25;
      this.wEl.textContent = w;
      this.wWord.textContent = this.mode === 'raid' && this.layout === 'land' ? say.tiny : say.short;
      this.loadEl.classList.toggle('over', say.level === 1);
      this.loadEl.classList.toggle('over2', say.level === 2);
      this.wBar.style.setProperty('--p', Math.min(1, kg / top).toFixed(3));
      this.wBar.style.setProperty('--s', (eff.soft / top).toFixed(3));
      this.wBar.style.setProperty('--h', (eff.hard / top).toFixed(3));
      this.loadEl.setAttribute('aria-label', '重さ ' + w + ' kg。' + say.word);
    }
    if (v !== this.totV) { this.totV = v; this.vEl.textContent = v; }
    if (this.bodyBtn && G.profile) {
      const w = stateWord(this);
      this.bodyBtn.lastElementChild.textContent = w.t;
      this.bodyBtn.className = 'btn inv-me ' + w.tone;
      this.bodyBtn.setAttribute('aria-label', '体の状態：' + w.t);
    }
  }

  totals() {
    let kg = 0, cr = 0;
    try {
      if (this.mode === 'raid' && this.raid) return { kg: this.raid.player.totalWeight(), cr: this.raid.carriedValue() };
      const inv = this.inv;
      if (inv) {
        for (const k of SLOTS) { const it = inv[k]; if (it) { kg += itemWeight(it); cr += itemValue(it); } }
        for (const g of [inv.pockets, inv.pouch]) if (gridOk(g)) for (const e of g.items) { kg += itemWeight(e.it); cr += itemValue(e.it); }
      }
    } catch (e) { /* odd data */ }
    return { kg, cr };
  }
  /** Extra strength in kg: medicine, collections, skills and gear in a raid, all but the medicine at home. */
  moreLoad() {
    if (this.mode === 'raid') return (this.raid && this.raid.player.fit && this.raid.player.fit.carry) || 0;
    return G.profile ? (setPerk(G.profile, 'carry') || 0) + (gearEffects(G.profile.loadout).carry || 0) + skillOf(G.profile, 'carry', 'carry') : 0;
  }

  // ---------------------------------------------------------- the stash: filter, search, order, list
  /** Is the stash shown as it is (not filtered, not searched, not as a list)? */
  plain() { return look.filter === 'all' && !look.query.trim() && !look.list; }

  /** Bind the stash pane to the stash: as it is, as a packed picture of what the filter shows, or as a list of kinds. */
  syncStash() {
    const g = this.stash, v = this.stashView;
    if (!v) return;
    if (!g) { v.setGrid(null); this.listView.el.hidden = true; return; }
    const p = G.profile, all = g.items.map((e) => e.it), f = facets(all), q = look.query.trim();
    for (const it of all) if (this.wanted(it.id)) f.want++;   // the answers are kept for the marks on the items
    if (look.filter !== 'all' && !all.some(keeps(look.filter, p)) && !q) look.filter = 'all';   // the last one of them is gone
    this.renderChips(f);
    let its = all;
    if (!this.plain()) {
      its = sortItems(all.filter(keeps(look.filter, p)), look.sort);
      if (q) its = search(its, q, reads);
    }
    this.shown = its;
    this.tidyBtn.disabled = !all.length;
    this.listView.el.hidden = !look.list || !its.length;
    if (look.list) { v.setGrid(null); this.listView.setRows(q ? groupKinds(its) : sortKinds(its, look.sort)); } else {
      if (this.plain()) v.setGrid(g); else v.setGrid(its.length ? layOut(its, g.w, 3) : null, g);
      if (v.grid) v.render();
    }
    this.noneEl.hidden = its.length > 0;
    this.bulkBtn.disabled = !all.length;
    if (!this.noneEl.hidden) this.noneEl.innerHTML = tx(q ? '「' + q.replace(/[<>&]/g, '') + '」に合う物は倉庫にない' : all.length ? 'ここに入る物は倉庫にない' : '倉庫は空。レイドから持ち帰った物と、取引で買った物がここに入る');
    const used = usedCells(g), size = g.w * g.h, line = [this.plain() ? '倉庫' : (q ? '「' + q + '」' : filterName(look.filter)) + ' ' + its.length + '点', '使用 ' + used + ' / ' + size];
    this.stashLn.replaceChildren(h('span', '', line[0]), h('span', 'num' + (used > size * 0.92 ? ' full' : ''), line[1]));
    this.viewBtn.innerHTML = svg(look.list ? 'grid' : 'list');
    this.viewBtn.setAttribute('aria-label', look.list ? 'マス目で見る' : '一覧で見る');
  }

  /** The row of filters: everything, what is needed, and the types there are. */
  renderChips(f) {
    const rows = [['all', 'すべて', f.all], ...(f.want ? [['want', '必要な品', f.want]] : []), ...f.types.filter((r) => r[2])];
    if (look.filter[0] === 'c' || look.filter[0] === 'g') rows.splice(1, 0, (look.filter[0] === 'g' ? f.guns() : f.cats).find((r) => r[0] === look.filter) || [look.filter, filterName(look.filter), 0]);
    const key = rows.join('|') + look.filter;
    if (key === this.chipKey) return;
    this.chipKey = key;
    this.filterEl.replaceChildren(filterName(look.filter), h('b', '', String((rows.find((r) => r[0] === look.filter) || [0, 0, 0])[2])));
    this.filterBtn.classList.toggle('on', look.filter !== 'all');
    const at = this.chipBox.childElementCount ? this.chipBox.scrollLeft : 0;   // asking for it costs a layout
    this.chipBox.replaceChildren(...rows.map(([k, name, n]) => {
      const c = button('chip' + (k === look.filter ? ' on' : ''), name, 'filter');
      c.dataset.f = k; c.appendChild(h('small', 'num', String(n)));
      c.setAttribute('aria-pressed', String(k === look.filter));
      return c;
    }));
    if (at) this.chipBox.scrollLeft = at;
  }
  setFilter(f) {
    look.filter = f;
    this.closePane();
    App.sfx('ui.tab');
    this.syncStash();
    this.stashScroll.scrollTop = 0;
    const on = this.chipBox.querySelector('.on');
    if (on) this.chipBox.scrollLeft = Math.max(0, on.offsetLeft - 40);
  }
  showFind(on) {
    this.stashHead.classList.toggle('finding', on);
    if (!on && look.query) { this.findIn.value = ''; this.setQuery(''); }
    if (on) this.findIn.focus({ preventScroll: true }); else this.findIn.blur();
  }
  setQuery(q) {
    look.query = q;
    if (q && !reads) import('./kana.js').then((m) => { reads = m.reads; if (this.root && look.query) this.syncStash(); }).catch(() => { /* names only */ });
    if (this.findRaf) return;
    this.findRaf = requestAnimationFrame(() => { this.findRaf = 0; if (this.root) { this.syncStash(); this.stashScroll.scrollTop = 0; } });
  }

  /** One line of the list: a kind with its number, what it is and what all of it is worth. */
  makeRow() {
    const el = h('div', 'lr'); el.tabIndex = -1; el.setAttribute('role', 'button');
    const ic = h('span', 'lr-i'), img = h('img', ''), t = h('span', 'lr-t'), n = h('b', 'lr-n'), f = h('small', 'lr-f'), v = h('span', 'lr-v'), c = h('b', 'num'), k = h('small', 'num');
    const g = h('span', 'gr-at');   // how strong a gun is
    img.alt = ''; img.draggable = false;
    ic.append(img, g); t.append(n, f); v.append(c, k); el.append(ic, t, v);
    Object.assign(el, { _img: img, _g: g, _n: n, _f: f, _c: c, _k: k });
    return el;
  }
  paintRow(el, r) {
    el._it = r.its[0];
    el.className = 'lr r' + rarOf(r.d) + (drag && r.its.includes(drag.it) ? ' drag-src' : '') + (this.ins.chosen(r.its[0]) ? ' sel' : '');
    setIcon(el._img, r.d, 0, 40);
    el._g.innerHTML = gradeBadge(r.its[0]);
    el._n.innerHTML = '';
    el._n.append(r.d.name, ...(r.n > 1 ? [h('span', 'num', '×' + r.n)] : []));
    if (this.wanted(r.id)) el._n.insertAdjacentHTML('beforeend', svg('star'));
    el._f.textContent = factLine(r.d);
    el._c.textContent = fmtN(r.value);
    el._k.textContent = r.n > 1 ? '1点 ' + fmtShort(r.value / r.n) : 'CR';
    el.setAttribute('aria-label', r.d.name);
  }

  // ---------------------------------------------------------- panes over the inventory
  showPane(p) {
    this.closePane(); this.hush();
    this.pane = p;
    const back = h('div', 'iback ib-' + p.kind), box = h('section', 'ipane ip-' + p.kind);
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', p.title);
    const x = button('icard-x', '', 'p-close');
    x.innerHTML = svg('x'); x.setAttribute('aria-label', '閉じる');
    if (p.kind !== 'mod') { const t = h('h3', 'ipane-t', p.title); if (p.extra) t.appendChild(p.extra); box.appendChild(t); }
    box.append(x, p.el, ...(p.foot ? [p.foot] : []));
    back.appendChild(box);
    back.addEventListener('pointerdown', (e) => { if (e.target === back) { e.stopPropagation(); this.closeCard(); this.leavePane(); } });
    back.addEventListener('scroll', (e) => { if (p.scrolled) p.scrolled(e.target); }, { capture: true, passive: true });
    this.paneBox = back;
    this.paneFrom = document.activeElement;
    this.root.appendChild(back);
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
    watchBack();
    if (p.shown) p.shown();
  }
  closePane() {
    if (!this.pane) return;
    const p = this.pane;
    this.pane = null;
    if (p.destroy) p.destroy();
    if (this.paneBox) {
      const held = this.paneBox.contains(document.activeElement);
      this.paneBox.remove(); this.paneBox = null;
      if (held) leaveTo(this.paneFrom, this.root);
      this.paneFrom = null;
    }
    watchBack();
  }

  /** The pane is left by its ×, by Esc or by a tap beside it. Opened from the HUD (direct) it leads back into the raid. */
  leavePane() {
    const back = this.pane && this.pane.direct;
    this.closePane();
    if (back) InvUI.close();
  }
  onBody() { return !!this.pane && this.pane.kind === 'body'; }
  showBody(direct = false) { this.closeCard(); this.showPane(Object.assign(bodyPane(this), { direct })); App.sfx('ui.tab'); }

  // ---------------------------------------------------------- per frame (raid)
  update(raid, dt) {
    if (!this.open || !this.root) return;
    if (raid !== this.raid) { this.raid = raid; this.loot = undefined; this.renderAll(true); }
    const p = raid.player;
    if (!p || p.dead || p.down || raid.state !== 'play') { if (this === raidS) InvUI.close(); else this.open = false; return; }
    if (raid.looting !== this.loot) this.setLoot(raid.looting);
    const v = this.lootView;
    if (this.loot && v.grid && this.containerOf(this.loot.grid)) {
      const g = v.real || v.grid, c = this.containerOf(this.loot.grid);
      if (!c.searched) {
        if (this.visibleCount(g) !== v.vis || v.stale(c)) this.renderLoot();
        const el = v.searchEl;
        if (el) {
          let q = Math.round(((c.searchT || 0) / (v.need || 1)) * 50);
          q = q < 0 ? 0 : q > 50 ? 50 : q;
          if (q !== v.sweepQ) { v.sweepQ = q; el._sw.style.transform = SCALE_X[q]; }
        }
      } else if (v.searchEl || v.stale(c) || v.vis !== Infinity && v.vis < g.items.length) this.renderLoot();
    }
    const ht = p.hurtT;
    if (ht < this.lastHurt) { this.flash(); this.hitBanner(p); }
    this.lastHurt = ht;
    this.renderVitals(p);
    if (this.pane && this.pane.update) this.pane.update(dt);
    if (this.hitT > 0) { this.hitT -= dt; if (this.hitT <= 0) this.hitEl.classList.remove('on'); }
    if (this.msgT > 0) { this.msgT -= dt; if (this.msgT <= 0) this.msgEl.classList.remove('on'); }
    this.sigT += dt;
    if (this.sigT >= SIG_EVERY && !drag) { this.sigT = 0; this.checkSigs(); }
  }

  /** Re-render grids/slots changed outside the UI (reload took ammo, a heal used a med, armor got hit). */
  checkSigs() {
    let any = false;
    const slotsChanged = this.slotSig() !== this.slotSigV;
    if (slotsChanged) { this.renderSlots(); this.syncCarried(); any = true; }
    for (let i = 0; i < this.views.length; i++) {
      const v = this.views[i];
      const g = v.grid;
      if (v === this.lootView) {
        const dirty = v.real ? gridSig(v.real, Infinity) !== v.sourceSig : g && gridSig(g, this.visibleCount(g)) !== v.sig;
        if (dirty || any) { this.renderLoot(); any = true; }   // the bags come first: what fits in them is marked
        continue;
      }
      if (!g || v.el.hidden) continue;
      if (gridSig(g, this.visibleCount(g)) !== v.sig) { v.render(); any = true; }
    }
    if (any) {
      this.renderTotals();
      const m = this.pane && this.pane.kind === 'mod' ? this.pane : null;
      if (m) { if (this.locate(m.gun)) m.refresh(); else this.closePane(); }
      this.freshCard();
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
      this.bleedEl.hidden = bl <= 0; this.vitEl.classList.toggle('bled', bl > 0);
      if (bl > 0) { this.bleedN.textContent = '×' + bl; this.bleedL.textContent = p.body && Object.keys(p.body.heavy).length ? '大出血' : '出血'; }
    }
    const u = p.heal ? Math.round(Math.min(1, p.heal.t / p.heal.total) * 50) : -1;   // a line under them while something is used
    if (u !== this.usingV) { this.usingV = u; this.vitEl.classList.toggle('using', u >= 0); if (u >= 0) this.vitEl.firstElementChild.style.transform = SCALE_X[u]; }
    const b = p.body, wa = b ? Math.ceil(b.water) : -1, en = b ? Math.ceil(b.energy) : -1;
    if (wa !== this.waterV) { this.waterV = wa; this.waterEl.hidden = wa < 0; this.waterEl._b.textContent = String(wa); this.waterEl.classList.toggle('low', wa < NEED_LOW); }
    if (en !== this.energyV) { this.energyV = en; this.energyEl.hidden = en < 0; this.energyEl._b.textContent = String(en); this.energyEl.classList.toggle('low', en < NEED_LOW); }
  }

  /** First hit while the overlay is open: short 被弾中 banner pointing toward the attacker. */
  hitBanner(p) {
    if (!this.hitEl || !this.hitArmed || (this.hitT > 0 && this.hitArrow.hidden)) return;       // a warning stands there (alarm): that first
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
    if (this.mode === 'hub') {   // as in a raid, the answer to the last tap takes the place of the one before: a pile would lie on the very list being tapped
      const now = performance.now();
      if (now - this.saidAt > 60) { for (const e of this.said) e.remove(); this.said = []; }
      this.saidAt = now;
      try { App.toast(text, kind); const e = document.getElementById('toasts').lastElementChild; if (e) this.said.push(e); } catch (e) { /* ignore */ }
      return;
    }
    if (!this.msgEl) return;
    this.msgEl.innerHTML = signed(text, tx);
    this.msgEl.className = 'inv-msg on ' + kind;
    this.msgT = secs;
  }
  /** The message line gives way to a card or a pane: it would lie on their buttons. */
  hush() { this.msgT = 0; if (this.msgEl) this.msgEl.classList.remove('on'); }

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
    if (a === 'lootview' && this.loot) {
      this.listLoot = !this.listLoot;
      this.pile = null;
      this.lootScroll.scrollTop = 0;
      this.renderLoot();
      return;
    }
    if (a === 'frisk') {      // look into this bag of the fallen first
      const c = this.lootGrid && this.containerOf(this.lootGrid);
      if (c && c.kind === 'fallen' && friskFirst(c, b.dataset.k)) { App.sfx('ui_click'); this.renderLoot(); }
      return;
    }
    if (a === 'takeammo') { this.takeRounds(); return; }
    if (a === 'takeall') { this.takeMany(false); return; }
    if (a === 'takeval') { this.takeMany(true); return; }
    if (a === 'sortloot') { this.sortLoot(); return; }
    if (a === 'load') { this.closeCard(); this.showPane(loadPane(this)); App.sfx('ui.tab'); return; }
    if (a === 'body') { this.showBody(); return; }
    if (a === 'bench') { const g = this.guns()[0]; if (g) this.openBench(g); else { App.sfx('ui_error'); this.msg('改造できる銃が手元にない', 'warn'); } return; }
    if (a === 'filters') { this.closeCard(); this.showPane(filterPane(this, look)); App.sfx('ui.tab'); return; }
    if (a === 'tidy' && this.stash?.items.length) { this.closeCard(); this.showPane(tidyPane(this, look)); App.sfx('ui.tab'); return; }
    if (a === 'order') { this.closeCard(); this.showPane(orderPane(this, look)); App.sfx('ui.tab'); return; }
    if (a === 'bulk') { this.closeCard(); this.showPane(salePane(this, this.shown || [], this.shownName())); App.sfx('ui.tab'); return; }
    if (a === 'find') { this.showFind(true); App.sfx('ui.tab'); return; }
    if (a === 'findoff') { this.showFind(false); App.sfx('ui.tab'); return; }
    if (a === 'view') { look.list = !look.list; App.sfx('ui.tab'); this.syncStash(); this.stashScroll.scrollTop = 0; return; }
    if (a === 'p-close') { this.leavePane(); App.sfx('ui_click'); return; }
    if (a.startsWith('p-')) { if (this.pane && this.pane.act) this.pane.act(a.slice(2), b, e); return; }
    if (a === 'stow') { this.stow(); return; }
    if (a === 'filter') {
      this.setFilter(b.dataset.f || 'all');
      return;
    }
    if (a.startsWith('c-')) this.cardAction(a.slice(2), b);
  }

  /** What the stash pane shows now, in words. */
  shownName() { return look.query.trim() ? '「' + look.query.trim() + '」で見つけた物' : look.filter === 'all' ? '倉庫のすべて' : filterName(look.filter); }

  // ---------------------------------------------------------- item card
  /** Something has changed: the card is written anew, or closes when its item is gone. */
  freshCard() {
    const it = this.cardEl ? this.cardIt : null, there = !!it && !!this.locate(it);
    if (this.ins.on) {
      this.ins.sync();
      if (there) this.cardEl = this.ins.card;
    }
    if (it && !there) this.closeCard();
    else if (it && !this.ins.on) this.openCard(it, null, true);
  }

  closeCard() {
    const it = this.cardIt, held = !!this.cardEl && this.cardEl.contains(document.activeElement);
    if (this.cardEl && this.cardEl !== this.ins.card) this.cardEl.remove();
    this.cardEl = this.cardIt = null;
    if (held) leaveTo(this.elOf(it), this.root);   // the keyboard goes back to the item
    watchBack();
  }

  /** After a resize / rotation: two halves on a low screen, sheet mode below 560 px, otherwise re-place and clamp inside the overlay. */
  refitCard() {
    const card = this.cardEl, root = this.root;
    if (!card || !root || card === this.ins.card) return;
    const W = root.clientWidth;
    card.classList.toggle('wide2', !!this.low);
    if (W < 560) {
      if (!card.classList.contains('sheet') || card.style.left || card.style.top) {
        card.classList.add('sheet');
        card.style.left = ''; card.style.top = '';
      }
      wholeRows(card);
      this.cardMore();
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
   * Where the inspector is, the card stands there already, and this only leads the keyboard and the controller into it.
   * @param {object} it @param {HTMLElement|null} anchor @param {boolean} [keep] refresh in place
   */
  openCard(it, anchor, keep) {
    if (!this.root) return;
    const loc = this.locate(it);
    if (!loc) { this.closeCard(); return; }
    if (!keep) this.hush();
    if (this.ins.on) {
      this.ins.choose(it);
      this.cardEl = this.ins.card; this.cardIt = it;
      watchBack();
      return;
    }
    const prev = this.cardEl;
    const prevPos = keep && prev ? { l: prev.style.left, t: prev.style.top, sheet: prev.classList.contains('sheet') } : null;
    // a refresh in place keeps the split row (and its value) and the card's scroll position
    const prevSplit = keep && prev && prev._it === it && prev._range && prev._range.offsetParent !== null ? Number(prev._range.value) || 0 : 0;
    const prevScroll = keep && prev ? prev.scrollTop : 0, act = keep && prev && prev.contains(document.activeElement) ? document.activeElement.dataset.a || '' : null;
    const card = buildCard(this, it, loc);
    if (this.low) card.classList.add('wide2');
    if (prevSplit && card._range) {
      card._range.value = String(Math.min(prevSplit, (it.n || 1) - 1));
      card._num.textContent = card._range.value;
      card.querySelector('.icard-split').hidden = false;
      card.querySelector('.icard-act').hidden = true;
    }
    if (prev) prev.remove();
    this.cardEl = card;
    this.cardIt = it;
    this.root.appendChild(card);
    this.placeCard(card, anchor || (prevPos ? null : this.elOf(it)), prevPos);
    if (prevScroll) card.scrollTop = prevScroll;
    if (act !== null) focusIn(card, act);
    watchBack();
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
    if (!card || !root || card === this.ins.card) return;
    if (!card.classList.contains('sheet')) {
      const H = root.clientHeight, ch = card.offsetHeight;
      const t = parseFloat(card.style.top) || 0;
      const nt = Math.max(8, Math.min(H - ch - 8, t));
      if (nt !== t) card.style.top = Math.round(nt) + 'px';
    }
    if (toEnd) card.scrollTop = card.scrollHeight;
    this.cardMore();
  }

  elOf(it) {
    for (const v of this.views) { const el = v.map.get(it); if (el) return el; }
    for (const k of SLOTS) { const sl = this.slots[k]; if (sl.it === it && sl.itEl) return sl.itEl; }
    if (this.listView && !this.listView.el.hidden) for (const el of this.listView.els) if (!el.hidden && el._row && el._row.its.includes(it)) return el;
    return null;
  }

  placeCard(card, anchor, prevPos) {
    const root = this.root;
    const W = root.clientWidth, H = root.clientHeight;
    if (W < 560) { card.classList.add('sheet'); wholeRows(card); return; }
    wholeRows(card);
    const rr = rectOf(root);
    const cw = card.offsetWidth || 300, ch = card.offsetHeight || 300;
    let l, t;
    if (prevPos && !prevPos.sheet) { l = parseFloat(prevPos.l) || 8; t = parseFloat(prevPos.t) || 8; }
    else if (anchor) {
      const ar = rectOf(anchor);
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
    const card = b.closest('.icard'), it = card ? card._it : this.cardIt;
    if (a === 'close') { this.closeCard(); return; }
    if (!it) return;
    switch (a) {
      case 'quick': if (this.quickMove(it)) this.closeCard(); break;
      case 'repack': this.repackLoot(it, b._dest); break;
      case 'rotate': this.closeCard(); this.turnItem(it); break;
      case 'use': this.use(it); break;
      case 'unseal': this.openParcel(it); break;
      case 'read': this.read(it); break;
      case 'casket': this.openCasket(it); break;
      case 'page': this.page(it); break;
      case 'chart': App.sfx('ui_click'); openChart(def(it)); break;
      case 'lay': case 'unlay': this.lay(it, a === 'lay'); break;
      case 'pin': case 'unpin': this.markKind(it, a === 'pin'); break;
      case 'equip': this.equipAction(it); break;
      case 'bags': {
        const loc = this.locate(it), r = loc && this.pack(it, loc);
        if (r) { this.moveSound(it); if (r === 'part') this.msg('一部だけ移した', 'warn'); this.closeCard(); this.changed(); } else { App.sfx('ui_error'); this.msg(it.g && it.g.items.length ? FULL_BAG : '手持ちに空きがない', 'warn'); }
        break;
      }
      case 'mod': this.openBench(it); break;
      case 'fit': this.openBench(null, { part: it }); break;
      case 'load': this.load(it); break;
      case 'reserve': {
        const loc = this.locate(it);
        if (!loc || (this.mode === 'raid' && loc.kind !== 'slot')) return;
        this.closeCard(); this.showPane(reservePane(this, it)); App.sfx('ui.tab'); break;
      }
      case 'aidfirst': {
        const p = this.raid?.player;
        if (!p || p.dead || def(it).type !== 'med' || !this.isCarried(this.locate(it)?.grid)) return;
        p.aidChoice = p.aidChoice === it ? null : it;
        this.closeCard();
        if (this.ins.on) this.ins.sync();
        App.sfx('ui.equip');
        this.msg(p.aidChoice ? 'いちばん急ぐ手当てに使える時は' + def(it).name + 'を優先' : '手当ての優先を解除した', 'good');
        break;
      }
      case 'mend': this.mend(this.toolFor(it), it); break;
      case 'mendwith': { const to = this.mendable(it); if (to) this.mend(it, to); break; }
      case 'throw': this.raid.player.throwId = it.id; App.sfx('ui.equip'); this.msg('次は ' + def(it).name + ' を投げる', 'good'); this.closeCard(); break;
      case 'cancel': try { this.raid.player.cancelHeal(); } catch (e) { /* over already */ } this.closeCard(); break;
      case 'sellkind': this.sellKind(it); break;
      case 'unload': this.unload(it); break;
      case 'split': {
        const sp = card && card.querySelector('.icard-split');
        const acts = card && card.querySelector('.icard-act');
        if (sp && acts) { sp.hidden = false; acts.hidden = true; this.fitCard(true); card._range.focus({ preventScroll: true }); }
        break;
      }
      case 'splitback': {
        const sp = card && card.querySelector('.icard-split');
        const acts = card && card.querySelector('.icard-act');
        if (sp && acts) { sp.hidden = true; acts.hidden = false; this.fitCard(false); focusIn(card, 'c-split'); }
        break;
      }
      case 'splitgo': {
        const n = card && card._range ? Number(card._range.value) : 0;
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
      const on = this.onto(it, sl.it);
      sl.el.classList.toggle('can', on ? on.ok : slotAccepts(k, it) && !this.slotShut(k));
    }
    if (this.listView && !this.listView.el.hidden) t.push({ type: 'pile', el: this.listView.el, sc: this.stashScroll });
    if (this.mode === 'raid' && !this.lootGrid && this.groundDrop && this.groundDrop.offsetParent !== null) {
      t.push({ type: 'ground', el: this.groundDrop, sc: null });
    }
    this.targets = t;
    this.rectsDirty = true;
  }

  scrollerOf(el) { for (const sc of this.scrollers) if (sc && sc.contains(el)) return sc; return null; }

  /**
   * What happens when `it` is dropped on the thing `to`: a part goes on the workbench with the gun, rounds into its magazine,
   * a tool mends. { act, ok, msg } or null (nothing of the kind).
   */
  onto(it, to) {
    if (!to || to === it) return null;
    const d = def(it), t = def(to), raid = this.mode === 'raid', at = this.locate(to);
    if (!at || this.ownerOf(at) === 'loot') return null;
    if (d.type === 'part' && t.type === 'weapon') {
      if (!partFits(to, d)) return { act: 'fit', ok: false, msg: 'この銃には付かない' };
      const issue = pouchFitIssue(to, it);
      if (issue) return { act: 'fit', ok: false, msg: issue };
      return raid && !FIELD_SLOTS.includes(d.slot) ? { act: 'fit', ok: false, msg: 'この部品は拠点でしか替えられない' } : { act: 'fit', ok: true };
    }
    if (d.type === 'ammo' && t.type === 'weapon') return d.caliber !== t.caliber ? { act: 'load', ok: false, msg: 'この銃とは口径が違う' } : raid ? { act: 'load', ok: false, msg: 'レイド中は、装填ボタンで込める' } : { act: 'load', ok: true };
    if (raid) return d.fix && wear(to)[2] ? { act: 'mend', ok: false, msg: '手入れは拠点でする' } : null;
    if (d.fix && wear(to)[2]) return toolFits(it, to) ? { act: 'mend', ok: true } : { act: 'mend', ok: false, msg: wear(to)[1] - wear(to)[0] < 1 ? 'これ以上は直らない' : 'この道具では直せない' };
    return null;
  }

  measureTargets() {
    for (const sc of this.scrollers) if (sc) sc._r = rectOf(sc);
    for (const t of this.targets) {
      const r = rectOf(t.el);
      t.gl = r.left; t.gt = r.top;
      let l = r.left, tp = r.top, rt = r.right, b = r.bottom;
      const q = t.sc && t.sc._r;
      if (q && t.view && t.view === this.lootView && t.view.real) { l = q.left; tp = q.top; rt = q.right; b = q.bottom; }      // what is given to the fallen finds its place by itself: all of the pane takes it
      else if (q) { l = Math.max(l, q.left); tp = Math.max(tp, q.top); rt = Math.min(rt, q.right); b = Math.min(b, q.bottom); }
      t.l = l; t.t = tp; t.r = rt; t.b = b;
    }
    this.rectsDirty = false;
  }

  clearDropHints() {
    for (const v of this.views) v.hideHl();
    if (this.slots) for (const k of SLOTS) this.slots[k].el.classList.remove('can', 'drop-ok', 'drop-bad');
    if (this.groundDrop) this.groundDrop.classList.remove('drop-ok');
    if (this.stashScroll) this.stashScroll.classList.remove('drop-ok');
    if (this.lootScroll) this.lootScroll.classList.remove('drop-ok');
  }

  /** Execute a drop. Returns true on success. */
  applyDrop(d) {
    const it = d.it;
    const loc = this.locate(it);
    if (!loc || loc.kind !== d.loc.kind || (loc.kind === 'slot' ? loc.slot !== d.loc.slot : loc.grid !== d.loc.grid)) return false;
    const t = d.target;
    // the raid goes on under the finger: a reload may have used up the stack we were aiming at
    if (t.item && (t.kind === 'onto' ? !this.locate(t.item) : !(t.grid && t.grid.items.some((e) => e.it === t.item)))) return false;
    let ok = false;
    switch (t.kind) {
      case 'cell': ok = this.moveToCell(it, loc, t.grid, t.x, t.y, t.r); break;
      case 'merge': {
        if (t.item && allowedIn(t.grid, it) && stacksWith(t.item, it)) {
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
      case 'ground': ok = this.dropToGround(it); if (ok) App.sfx('drop', { kind: itemSoundOf(def(it)) }); return ok;
      case 'store': {
        const r = this.storeIn(it, loc, [t.grid]);
        if (r === 'part') this.msg('一部だけ移した', 'warn');
        ok = !!r;
        break;
      }
      case 'onto':
        if (t.act === 'load') return this.load(t.item, it.id);
        if (t.act === 'mend') return this.mend(it, t.item);
        if (this.ownerOf(loc) === 'loot') {   // it has to be in the bags first
          if (this.storeIn(it, loc, this.carriedGrids(true)) !== 'all') { this.msg('手持ちに空きがない', 'warn'); return false; }
          this.moveSound(it);
          this.changed();
        }
        this.openBench(t.item, { part: it });
        return true;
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
let mouseLast = false, noMenu = false, turnT = 0;   // the last press was one of a mouse; its right button has just turned an item
const PAD = 'pad';    // the pid of a drag with the controller

function onDown(s, e) {
  if (s.mode === 'raid') e.stopPropagation();
  mouseLast = e.pointerType === 'mouse';
  if (drag) return;                                  // a second finger never steals a drag
  if (press) { if (e.pointerId !== press.pid) cancelPress(); else return; }
  noMenu = false;
  if (e.pointerType === 'mouse' && (e.button !== 0 || (e.ctrlKey && !e.shiftKey && !e.altKey))) return;   // the right button brings the card (onMenu); on a Mac also with Ctrl
  const t = e.target;
  if (s.cardEl && !s.cardEl.contains(t)) s.closeCard();
  if (!t || !t.closest) return;
  if (t.closest('.icard, .iback, button, input')) return;
  const q = t.closest('.iq');
  if (q) { s.msg('まだ調査中だ', 'info'); return; }
  const el = t.closest('.ii, .lr');
  if (!el || !el._it || !s.root.contains(el)) {
    const shut = t.closest('.is.shut');
    if (shut) s.msg(s.slotShut(shut._slot), 'info', 3.2);
    return;
  }
  press = { s, info: !!t.closest('.il-i'), pid: e.pointerId, type: e.pointerType || 'mouse', x0: lay(e.clientX), y0: lay(e.clientY), x: lay(e.clientX), y: lay(e.clientY), it: el._it, el, timer: 0, quick: e.shiftKey, wear: e.altKey };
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
    // the left button came up while the right one was down (no pointerup then), or somewhere nobody has told us of
    if (drag.type === 'mouse' && e.isTrusted && !(e.buttons & 1)) { endDrag(e.buttons !== 0); return; }
    drag.x = lay(e.clientX); drag.y = lay(e.clientY);
    if (drag.type === 'mouse' && e.button === 2 && (e.buttons & 2)) { noMenu = true; rotateDrag(); return; }   // a second button is told of as a move
    moveDrag();
    return;
  }
  if (!press || e.pointerId !== press.pid) return;
  press.x = lay(e.clientX); press.y = lay(e.clientY);
  const dx = press.x - press.x0, dy = press.y - press.y0;
  const dd = dx * dx + dy * dy;
  if (press.type === 'mouse') { if (dd > MOUSE_SLOP * MOUSE_SLOP) startDrag(); }
  else if (dd > TOUCH_SLOP * TOUCH_SLOP) cancelPress();   // it is a scroll
}

function onUp(e) {
  if (drag) { if (e.pointerId === drag.pid) endDrag(drag.type !== 'mouse' || inWindow(e)); return; }   // let go outside the window: nothing is done
  if (!press || e.pointerId !== press.pid) return;
  const p = press;
  cancelPress();
  onTap(p);
}

function onCancel(e) {
  if (drag) { if (e.pointerId === drag.pid) endDrag(false); return; }
  if (press && e.pointerId === press.pid) cancelPress();
}

const inWindow = (e) => e.clientX >= 0 && e.clientY >= 0 && e.clientX < innerWidth && e.clientY < innerHeight;

/** Shift + click moves it on as a double click does, Alt + click puts it on or takes it off: both at once. */
function shortcut(p) {
  if (lastTap) { clearTimeout(lastTap.timer); lastTap = null; }
  const { s, it } = p, why = p.wear ? s.lockedWhy(it) : '';
  s.closeCard();
  if (p.quick) s.quickMove(it);
  else if (why) s.msg(why, 'warn');
  else if (isGear(def(it))) s.equipAction(it);
  else { App.sfx('ui_error'); s.msg('身につける物ではない', 'info'); }
}

/** The right mouse button: the card of the item at the pointer, at once. The browser's own menu stays away from the bags, but not from what can be written in. */
function onMenu(e) {
  const t = e.target, s = [raidS, hubS].find((q) => q && q.root && t && t.closest && q.root.contains(t));
  if (drag || noMenu) { e.preventDefault(); return; }
  if (!s || t.closest('input') || (e.pointerType ? e.pointerType !== 'mouse' : !mouseLast)) return;
  e.preventDefault();
  if (t.closest('.icard, .iback')) return;
  cancelPress();
  const el = t.closest('.ii, .lr'), it = el && el._it, at = { getBoundingClientRect: () => ({ left: e.clientX, top: e.clientY - 24, width: 4, height: 0 }) };
  s.closeCard();
  if (!it) return;
  if (lastTap) { clearTimeout(lastTap.timer); lastTap = null; }
  App.sfx('ui_click');
  s.openCard(it, at);
}

/** A card that a tap opens may lie under the finger at once: the click that still belongs to this tap must not press its ×. */
function ownClick() {
  const off = () => window.removeEventListener('click', eat, true), eat = (e) => { off(); if (e.target.closest && e.target.closest('.icard')) { e.stopPropagation(); e.preventDefault(); } };
  window.addEventListener('click', eat, true); setTimeout(off, 350);
}

function onTap(p) {
  const now = performance.now();
  if (p.quick || p.wear) { shortcut(p); return; }
  if (p.s.isLoot(p.it)) { if (lastTap) { clearTimeout(lastTap.timer); lastTap = null; } ownClick(); if (p.info) p.s.details(p.it, p.el); else p.s.takeOne(p.it, p.el); return; }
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
    if (lt.s.ins.on) lt.s.ins.choose(lt.it); else lt.s.openCard(lt.it, lt.el.isConnected ? lt.el : null);
  }, DBL_MS);
  lastTap = lt;
}

function ensureGlobals() {
  if (listening) return;
  listening = true;
  Hover.init();
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onCancel, { passive: true });
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('wheel', (e) => {                // with an item in the hand the wheel turns it, a notch once
    if (!drag || drag.type !== 'mouse' || e.ctrlKey) return;
    e.preventDefault(); e.stopPropagation();
    if (e.deltaY && performance.now() - turnT > 160) { turnT = performance.now(); rotateDrag(); }
  }, { capture: true, passive: false });
  window.addEventListener('contextmenu', onMenu, true);
  window.addEventListener('blur', () => { if (drag) endDrag(false); cancelPress(); });
  ghost = h('div', 'inv-ghost ii');
  const gi = h('img', 'ii-i');
  gi.alt = ''; gi.draggable = false;
  const gl = h('span', 'ii-s');
  const gb = h('span', 'ii-b');
  ghost.append(gi, gl, gb);
  ghost._img = gi; ghost._lab = gl; ghost._b = gb;
  rotBtn = button('inv-rot', '');
  rotBtn.innerHTML = svg('rot') + '<span>回転</span>';
  rotBtn.setAttribute('aria-label', '回転');
  rotBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); rotateDrag(); });
  document.body.append(ghost, rotBtn);
}

function onKey(e) {
  if (e.defaultPrevented) return;                          // the ring has used it (padnav.js)
  const k = e.key;
  if (drag) {
    if (codeOf(e) === 'KeyR') { rotateDrag(); e.preventDefault(); e.stopPropagation(); }
    else if (k === 'Escape' || k === 'Esc') { endDrag(false); e.preventDefault(); e.stopPropagation(); }
    return;
  }
  const s = raidS && raidS.open ? raidS : hubS && hubS.root && hubS.root.isConnected ? hubS : null;
  if (!s || document.getElementById('modal')?.classList.contains('on')) return;   // a dialog lies on top: it takes the keys
  if (k !== 'Escape' && k !== 'Esc') {
    const box = s.cardEl || s.paneBox;
    if (k === 'Tab' && (!box || s === raidS)) return;   // in a raid Tab opens and closes the bags
    const stay = () => { e.preventDefault(); e.stopPropagation(); };
    if (k === 'Tab') { trapTab(box, e.shiftKey); stay(); return; }
    return;
  }
  const cut = s.root.querySelector('.icard-split:not([hidden]) [data-a="c-splitback"]');   // about to split a stack, in a card or beside the grids: one step back
  if (cut) { cut.click(); e.preventDefault(); e.stopPropagation(); return; }
  if (s.cardEl) { s.closeCard(); e.preventDefault(); e.stopPropagation(); return; }
  if (s.pane) { s.leavePane(); e.preventDefault(); e.stopPropagation(); return; }
  // what a click has chosen is let go first; the ring only passes by, and with it the way back stays short
  if (s === hubS && !document.body.matches('.keynav, .padmenu') && s.ins.drop && s.ins.drop()) { e.preventDefault(); e.stopPropagation(); return; }
  if (s === raidS && !G.raid) { InvUI.close(); e.preventDefault(); e.stopPropagation(); }
  // in a raid, Esc reaches main.js as the 'pause' action, which closes the overlay
}

// ------------------------------------------------------------------ the back button of the phone
// Where the browser offers a CloseWatcher (Chrome on Android), back does what Escape does: it closes the dialog, the card, the
// pane, then the bags or the map; in a raid it leads to the pause menu. Without it a swipe from the edge would leave the game.
let watcher = null;
const backKey = (type) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(type, { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
function watchBack() {
  if (typeof CloseWatcher === 'undefined') return;
  const on = !!((raidS && raidS.open) || (G.raid && G.raid.state === 'play') || (hubS && hubS.root && (hubS.cardEl || hubS.pane)));
  if (on === !!watcher) return;
  if (!on) { const w = watcher; watcher = null; w.destroy(); return; }
  try {
    const w = watcher = new CloseWatcher();
    w.onclose = () => { if (watcher !== w) return; watcher = null; backKey('keydown'); backKey('keyup'); watchBack(); };
  } catch (e) { watcher = null; }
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
  const r = rectOf(p.el);
  drag = {
    s, pid: p.pid, type: p.type, it, loc, el: p.el, rot: it.r ? 1 : 0,
    x: p.x, y: p.y, left: 0, top: 0, W: 0, H: 0,
    offX: p.x0 - r.left, offY: p.y0 - r.top, still: p.type !== 'mouse', x0: p.x0, y0: p.y0, fromSlot: loc.kind === 'slot',
    target: null, hlView: null, hlSlot: null, raf: 0, bagCache: new Map(), d, edge: null, topY: -1e9,
  };
  try {
    // the lifted ghost stays below the overlay header (or the top of the hub pane)
    const head = s.root.querySelector('.inv-head');
    drag.topY = (head ? rectOf(head).bottom : rectOf(s.root).top) + 2;
  } catch (e) { /* keep the full lift */ }
  p.el.classList.add('drag-src');
  s.root.classList.add('dragging');
  paintGhost();
  if (p.type === 'mouse' && p.el._tx && r.width && r.height) {      // lifted from a slot, where the picture has another size: held at the same spot of it
    drag.offX = Math.max(6, Math.min(drag.W - 6, (p.x0 - r.left) / r.width * drag.W));
    drag.offY = Math.max(6, Math.min(drag.H - 6, (p.y0 - r.top) / r.height * drag.H));
  }
  s.collectTargets(it);
  const left = !!(G.profile && G.profile.settings && G.profile.settings.leftHanded);
  rotBtn.classList.toggle('right', left);
  rotBtn.classList.toggle('on', p.pid !== PAD && (d.w || 1) !== (d.h || 1));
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
  ghost._b.textContent = cellBadge(d.it);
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
  if (d.still && Math.hypot(d.x - d.x0, d.y - d.y0) > TOUCH_SLOP) d.still = false;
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
  if (!tg) { s.stashScroll?.classList.remove('drop-ok'); s.lootScroll?.classList.remove('drop-ok'); return; }
  const it = d.it;
  const into = tg.type === 'pile' ? s.stash : tg.type === 'grid' && tg.view.real;   // a packed picture: no places, only 「in there」
  s.stashScroll?.classList.toggle('drop-ok', !!into && into === s.stash && d.loc.grid !== into);
  s.lootScroll?.classList.toggle('drop-ok', !!into && into === s.lootGrid && d.loc.grid !== into);
  if (tg.type === 'pile') { d.target = { kind: 'store', grid: into, ok: d.loc.grid !== into, msg: PILE_NO }; return; }
  if (tg.type === 'slot') {
    const on = s.onto(it, s.slots[tg.slot].it);
    if (on) {
      const el = s.slots[tg.slot].el;
      el.classList.toggle('drop-ok', on.ok); el.classList.toggle('drop-bad', !on.ok);
      d.hlSlot = tg.slot;
      d.target = { kind: 'onto', act: on.act, item: s.slots[tg.slot].it, ok: on.ok, msg: on.msg };
      return;
    }
    const ok = slotAccepts(tg.slot, it) && !s.slotShut(tg.slot) && !(d.loc.kind === 'grid' && it.g && d.loc.grid === it.g);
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
  const own = g.sections ? v.tileAt(cx - tg.gl, cy - tg.gt) : ccx >= 0 && ccy >= 0 && ccx < g.w && ccy < g.h ? cellOwner(g, ccx, ccy) : null;
  let mixed = '';   // same goods, different origin
  if (own && own.it !== it) {
    const idx = g.items.indexOf(own);
    const hidden = idx >= v.vis;
    if (!hidden) {
      const mark = (ok = true) => {
        if (g.sections) v.markTile(own, ok);
        else v.showHl(own.x, own.y, ...itemSize(own.it), ok);
      };
      if (stacksWith(own.it, it) && allowedIn(v.real || g, it) && (own.it.n || 1) < dd.stack) {
        mark();
        d.target = { kind: 'merge', grid: v.real || g, item: own.it, ok: true };
        return;
      }
      if (dd.stack && own.it.id === it.id) {
        if (!own.it.issued !== !it.issued) mixed = ISSUED_NO;
        else if (fieldPouch(own.it) !== fieldPouch(it)) mixed = APART;
      }
      if (own.it.g) {
        let okb = d.bagCache.get(own.it);
        if (okb === undefined) { okb = s.bagAccepts(own.it, it); d.bagCache.set(own.it, okb); }
        if (okb) {
          mark();
          d.target = { kind: 'bag', grid: v.real || g, item: own.it, ok: true };
          return;
        }
      }
      const on = s.onto(it, own.it);
      if (on) {
        mark(on.ok);
        d.target = { kind: 'onto', act: on.act, item: own.it, ok: on.ok, msg: on.msg };
        return;
      }
    }
  }
  if (v.real) { v.hideHl(); d.target = { kind: 'store', grid: v.real, ok: d.loc.grid !== v.real, msg: v === s.lootView ? '' : PILE_NO }; return; }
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

// A long gap between frames does not tell us how long the finger was still.
// Count up to 50 ms per frame for touch and pen. Mouse scrolling keeps its original timer.
function edgeReady(d, sc, dir, now) {
  const e = d.edge;
  if (!e || e.sc !== sc || e.dir !== dir ||
      (d.type !== 'mouse' && Math.hypot(d.x - e.x, d.y - e.y) > TOUCH_SLOP)) {
    d.edge = { sc, dir, x: d.x, y: d.y, t: now, held: 0 };
    return false;
  }
  if (d.type === 'mouse') return now - e.t >= EDGE_DWELL;
  e.held += Math.min(now - e.t, 50);
  e.t = now;
  return e.held >= EDGE_DWELL;
}

/** Auto-scroll the column under the drag near its top/bottom edge. */
function dragLoop() {
  const d = drag;
  if (!d) return;
  const s = d.s;
  if (!s.root || !s.root.clientWidth) { endDrag(false); ghost.classList.remove('on'); return; }   // another tab lies on top now
  if (d.pid === PAD) { d.raf = requestAnimationFrame(dragLoop); return; }   // it goes from cell to cell and scrolls for itself (padplaces.js)
  if (s.rectsDirty) s.measureTargets();
  const px = d.x, py = d.y;
  const hy = d.top + d.H / 2;   // the point that picks the drop target
  let over = null;
  for (const sc of s.scrollers) {
    const r = sc && sc._r;
    if (!r || px < r.left || px >= r.right) continue;
    if (d.type === 'mouse') {
      if (py < r.top - 60 || py > r.bottom + 80) continue;
    } else if (py < r.top || py >= r.bottom) continue;   // the lifted item can reach a neighbouring pane before the finger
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
    if (!edgeReady(d, sc, v > 0, performance.now())) break;
    const before = sc.scrollTop;
    sc.scrollTop = before + v;
    if (sc.scrollTop !== before) { s.rectsDirty = true; hitTest(d); }
    break;
  }
  if (!over) d.edge = null;
  d.raf = requestAnimationFrame(dragLoop);
}

/** Say why it cannot be put down where it is. */
function refuse({ s, it, target: t }) {
  App.sfx('ui_error');
  if (!t) s.msg('ここには置けない', 'warn');
  else if (t.msg) s.msg(t.msg, t.kind === 'store' ? 'info' : 'warn');
  else if (t.kind === 'slot') s.msg(s.slotShut(t.slot) || (slotAccepts(t.slot, it) ? '入れ替えられない' : t.slot === 'primary' && def(it).type === 'weapon' ? 'この銃はサブ武器にだけ装備できる' : 'そこには装備できない'), 'warn');
  else if (t.kind === 'cell') s.msg(refusal(t.grid, it) || t.mixed || 'そこには置けない', 'warn', 3.2);
  else if (t.kind === 'store' && t.ok) s.msg(refusal(t.grid, it) || '入りきらない', 'warn', 3.2);
}

/** Finish (commit = drop at the current target) or cancel a drag. */
function endDrag(commit) {
  const d = drag;
  if (!d) return;
  drag = null;
  if (d.raf) cancelAnimationFrame(d.raf);
  const s = d.s;
  if (s.mode === 'raid' && s.loot !== s.raid.looting) commit = false;   // closed between the last frame and pointerup
  rotBtn.classList.remove('on');
  const look = commit && d.still && s.isLoot(d.it);      // held, and let go where it lay: not a drag, a closer look
  if (look) commit = false;
  let ok = false;
  if (commit && d.target) {
    if (d.target.ok) {
      try { ok = s.applyDrop(d); } catch (e) { console.error(e); ok = false; }
    }
    if (!ok) refuse(d);
  } else if (commit) refuse(d);
  s.clearDropHints();
  if (d.lostLoot) { s.selfEl.style.marginTop = ''; s.scheduleLayout(); }
  if (s.root) s.root.classList.remove('dragging');
  if (d.el) d.el.classList.remove('drag-src');
  if (!ok) snapBack(d);
  else ghost.classList.remove('on');
  if (s.root) {
    for (const v of s.views) if (v.grid && v.map.has(d.it)) { const el = v.map.get(d.it); el._cls = null; }
    if (!ok) s.renderSlots();
    if (look) s.details(d.it, d.el);
  }
}

function snapBack(d) {
  const el = d.el && d.el.isConnected ? d.el : null;
  if (!el || !ghost.animate) { ghost.classList.remove('on'); return; }
  const r = rectOf(el);
  const from = ghost.style.transform;
  const to = 'translate3d(' + Math.round(r.left) + 'px,' + Math.round(r.top) + 'px,0)';
  try {
    const a = ghost.animate([{ transform: from, opacity: 0.9 }, { transform: to, opacity: 0.35 }], { duration: 150, easing: 'ease-out' });
    a.onfinish = () => { if (!drag) ghost.classList.remove('on'); };
  } catch (e) { ghost.classList.remove('on'); }
}

let aheadT = 0;
/**
 * The bags are closed: pictures of what lies in them, of what is before the player and of the dead near by are drawn ahead,
 * one at a time. So the first look into the bags or at a corpse does not start with empty cells.
 */
function lookAhead(raid, dt) {
  const s = raidS, p = raid.player, inv = p && p.inv;
  if ((aheadT -= dt) > 0 || !inv || !ready()) return;
  aheadT = 0.12;
  if (!s.layout) s.applyLayout();   // for the size of a cell
  const px = s.iconCell, at = raid.interactTarget, all = (g) => !!g && g.items.some((e) => drawAhead(def(e.it), e.it.r ? 1 : 0, px));
  if (all(at && at.obj && (at.obj.loot || at.obj.grid))) return;
  for (const a of raid.actors) if (a.dead && a.loot && Math.abs(a.x - p.x) < 420 && Math.abs(a.y - p.y) < 420 && all(a.loot)) return;
  for (const k of SLOTS) if (drawAhead(def(inv[k] || SLOT_SIL[k]), 0, px)) return;
  if (!s.carriedGrids.call({ inv }, true).some(all)) aheadT = 0.5;
}

/** Whoever lies on the ground (a raid of several people) does not get at his things; the chart still opens. */
function noHands(raid) {
  if (!raid.player?.down) return false;
  App.toast('倒れている間は、所持品を開けない', 'info');
  return true;
}

/** Forget the raid a closed overlay was showing (grids, slots and drag targets hold its objects). */
function dropRaid(s) {
  if (s.open) return;
  s.raid = null;
  s.loot = undefined;
  s.targets = [];
  s.pile = s.best = null;
  s.closePane();
  for (const v of s.views) v.setGrid(null);
  if (s.slots) s.renderSlots();   // inv is null now: empties the slot tiles
  if (s.root) s.root.classList.remove('looting');
  if (s.lootCol) s.lootCol.classList.remove('has');
}

// ------------------------------------------------------------------ for the controller (padplaces.js)
/** The open bags, and an item in the hand that goes from place to place (`to`) instead of following a finger. */
export const Bags = {
  /** The session that can be seen: over a raid, or in the open 倉庫 tab. */
  get s() { return raidS && raidS.open ? raidS : hubS && hubS.root && hubS.root.clientWidth ? hubS : null; },
  get drag() { return drag && drag.pid === PAD ? drag : null; },
  /** The mouse or a finger carries an item. */
  get carried() { return !!drag && drag.pid !== PAD; },
  /** Drop an item in a raid, without opening its card. */
  toss(it) {
    const s = this.s, loc = s && s.mode === 'raid' ? s.locate(it) : null;
    if (!loc) return false;
    const why = s.lockedWhy(it);
    if (why) { s.msg(why, 'warn'); return true; }
    if (s.ownerOf(loc) === 'loot') return false;
    Hover.hide();
    if (s.dropToGround(it)) App.sfx('drop', { kind: itemSoundOf(def(it)) });
    return true;
  },
  /** Take up the item of an element. */
  lift(el) {
    const s = this.s;
    if (!s || drag || !el || !el._it || !s.root.contains(el)) return false;
    const r = rectOf(el), h = s.cell / 2, x = r.left + h, y = r.top + h;   // held by the middle of its first cell
    cancelPress();
    press = { s, pid: PAD, type: 'mouse', x0: x, y0: y, x, y, it: el._it, el, timer: 0 };
    startDrag();
    return !!drag;
  },
  /** Bring its upper left corner to a point of the screen. */
  to(x, y) { drag.x = x + drag.offX; drag.y = y + drag.offY; moveDrag(); },
  turn: rotateDrag,
  /** Put it down, or back to where it came from. */
  end: endDrag,
  refuse() { refuse(drag); },
};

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
    if (!raid || noHands(raid)) return;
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
      s.closeCard(); s.closePane(); s.want.clear(); s.msgT = 0; if (s.msgEl) s.msgEl.classList.remove('on');
      s.openT = performance.now(); s.downBtn = null;
      s.hitArmed = true; s.hitT = 0; if (s.hitEl) s.hitEl.classList.remove('on');
      s.hpV = -1; s.bleedV = -1; s.waterV = -2; s.energyV = -2; s.usingV = -2;
      if (raid.player) s.renderVitals(raid.player);
    }
    s.applyLayout();
    s.renderAll(!was);
    s.applyLayout();
    if (!was && !raid.looting) App.sfx('zip');
    watchBack();
  },

  /** Hide the overlay (also stops looting: raid.closeLoot()). */
  close() {
    const s = raidS;
    if (!s) return;
    if (drag && drag.s === s) { endDrag(false); if (ghost) ghost.classList.remove('on'); }   // no snap-back over the game
    if (press && press.s === s) cancelPress();
    if (lastTap && lastTap.s === s) { clearTimeout(lastTap.timer); lastTap = null; }
    s.closeCard(); s.closePane();
    const was = s.open;
    s.open = false;
    if (s.host) s.host.classList.remove('on');
    const raid = s.raid;
    if (raid && raid.looting) { try { raid.closeLoot(); } catch (e) { /* ignore */ } }
    s.loot = undefined;
    watchBack();
    if (was && raid && raid.state === 'play') { try { raid.onInventoryChanged(); } catch (e) { /* ignore */ } }
    if (s.hitEl) { s.hitT = 0; s.hitEl.classList.remove('on'); }
    if (raid && raid.state !== 'play') dropRaid(s);   // the raid is over: do not keep it alive from here
  },

  /** Open the inventory at the body panel: in a raid from the HUD (its × leads back into the raid), else in the mounted 倉庫 tab. */
  showBody(raid = G.raid) {
    if (raid && raid.state === 'play') {
      const was = this.isOpen();
      if (!was) { this.openRaid(raid); if (!this.isOpen()) return; }
      if (raidS && raidS.open && !raidS.onBody()) raidS.showBody(!was);
    } else if (hubS && hubS.root) hubS.showBody();
  },

  /** Open the workbench of the hub for a gun (the 倉庫 tab has to be mounted). */
  openBench(it) { if (hubS && hubS.root && it) hubS.openBench(it); },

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
    if (!s || !s.open || !s.msgEl || !text || s.cardEl || s.pane) return false;   // the coach asks again
    s.msg(String(text), 'info', Math.min(7, 2.5 + String(text).length * 0.09));
    return true;
  },

  /**
   * What one of the others does or calls, in the same line: those of the HUD lie hidden behind the overlay. A card or a pane goes before it, as before every message here.
   * @param {string} html safe markup, made by hud.js @returns {boolean} whether it was shown
   */
  tell(html, kind = 'info', secs = 4) {
    const s = raidS;
    if (!s || !s.open || !s.msgEl || s.cardEl || s.pane) return false;
    s.msgEl.innerHTML = html; s.msgEl.className = 'inv-msg on ' + kind; s.msgT = secs;
    return true;
  },

  /** What will hit him in a moment, where 被弾中 stands: a card or a pane does not hide it. */
  alarm(text, secs) {
    const s = raidS;
    if (!s || !s.open || !s.hitEl) return;
    s.hitArrow.hidden = true; s.hitTxt.textContent = text; s.hitEl.classList.add('on'); s.hitT = secs;
  },

  isOpen() { return !!(raidS && raidS.open); },

  /** Per frame. Open: loot pane binding, search progress, damage flash, outside changes. Closed: pictures are drawn ahead. */
  update(raid, dt) {
    if (!raidS || !raidS.root || !raid) return;
    if (raidS.open) raidS.update(raid, dt || 0); else if (raid.state === 'play') { lookAhead(raid, dt || 0); if (!watcher) watchBack(); }
  },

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
    // measuring now would lay the page out twice: the rows in sight are guessed, and checked in the first frame
    const s = hubS, guess = (s.viewH || 600) * (s.layout === 'port' ? 0.55 : 0.9);
    for (const v of s.tall) v.guess = guess;
    s.renderAll(true);
    for (const v of s.tall) v.guess = 0;
    requestAnimationFrame(() => { if (s.root && !s.layoutRaf) for (const v of s.tall) v.check(); });
  },

  unmountHub() {
    if (!hubS) return;
    if (lastTap && lastTap.s === hubS) { clearTimeout(lastTap.timer); lastTap = null; }
    hubS.destroy();
    hubS = null;
    watchBack();
  },
};

/** Internals for headless tests (not part of the game API). */
export const __invTest = { Session, gridSig, isValuable, look, edgeReady };
