// The places where the controller does more than go from button to button (padnav.js): the hub with its 倉庫, the bags of a raid and
// the map. On an item × opens its card, □ moves it on as a double tap does, △ takes it into the hand. In the hand it goes from cell
// to cell and over the edge into the next grid; × puts it down, □ turns it, L2 and R2 take it to the next free place, ○ calls it off.
// The keyboard does the same through the same ring: Enter, M, Space; in the hand Space or Enter, R, Q and E, Esc; in a raid X drops an item.
import { Pad } from '../core/pad.js';
import { Keys } from '../core/keys.js';
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { App } from '../core/app.js';
import { rectOf } from '../core/scale.js';
import { findSpace } from '../game/inventory.js';
import { def } from '../game/itemutil.js';
import { PadNav, boxOf, cost, visible } from './padnav.js';
import { Bags, InvUI } from './invui.js';
import { Hover } from './hover.js';
import { isGear } from './invcard.js';
import { Screens } from './screens.js';
import { HUD } from './hud.js';
import { cinemaPlace } from './cinema.js';

const FAST_CELLS = 26;                       // cells a second with the right stick, an item in the hand

let hold = null;                             // where the item in the hand is: { t: one of the session's targets, x, y: its upper left cell, cell: px }
let restX = 0, restY = 0;

const itemOf = (el) => (el && el._it && el.matches('.ii, .lr') ? el._it : null);
const cells = (t) => t.type === 'grid' && !t.view.real;     // places of its own; the rest (a slot, a sorted picture, the floor) is one stop
const sizeOf = (d) => (d.rot ? [d.d.h || 1, d.d.w || 1] : [d.d.w || 1, d.d.h || 1]);
const fits = (t, d) => { const [w, h] = sizeOf(d), g = t.view.grid; return w <= g.w && h <= g.h; };

// ------------------------------------------------------------------ an item in the hand
function lift(s, el) {
  const it = el._it, loc = s.locate(it);
  if (!loc || !Bags.lift(el)) return;
  const t = s.targets.find((q) => (q.type === 'slot' ? loc.kind === 'slot' && q.slot === loc.slot : loc.kind === 'grid' && q.el.contains(el)));
  if (!t) { Bags.end(false); return; }
  hold = { t, x: loc.x || 0, y: loc.y || 0, cell: 0 };
  restX = restY = 0;
  App.sfx('ui.tab');
  put();
}

/** Clamp it to its grid, scroll that far, and bring the picture there; what lies under it is looked at anew. */
function put() {
  const d = Bags.drag, s = d.s, { t } = hold, c = hold.cell = s.cell, own = cells(t) && fits(t, d);
  if (own) {
    const [w, h] = sizeOf(d), g = t.view.grid;
    hold.x = Math.max(0, Math.min(g.w - w, hold.x)); hold.y = Math.max(0, Math.min(g.h - h, hold.y));
  }
  if (t.sc) {
    const q = rectOf(t.sc), r = rectOf(t.el);
    const top = own ? r.top + hold.y * c : r.top, low = own ? top + sizeOf(d)[1] * c : Math.min(r.bottom, r.top + q.height), m = Math.min(c, 30);
    const by = top - m < q.top ? top - m - q.top : low + m > q.bottom ? Math.min(low + m - q.bottom, top - m - q.top) : 0;
    if (by) t.sc.scrollTop += by;
  }
  s.measureTargets();
  if (own) Bags.to(t.gl + hold.x * c, t.gt + hold.y * c);
  else Bags.to((t.l + t.r - d.W) / 2, (t.t + t.b - d.H) / 2);
}

/** Into another target: at the free place `spot`, else straight on from where it was. */
function enter(t, from, dir, spot) {
  const d = Bags.drag, c = d.s.cell;
  hold.t = t;
  if (cells(t)) {
    const [w, h] = sizeOf(d), g = t.view.grid, r = rectOf(t.el);
    if (spot) { hold.x = spot.x; hold.y = spot.y; } else {
      hold.x = dir === 'right' ? 0 : dir === 'left' ? g.w - w : Math.round((from.l - r.left) / c);
      hold.y = dir === 'down' ? 0 : dir === 'up' ? g.h - h : Math.round((from.t - r.top) / c);
    }
  }
  App.sfx('ui.tab', { vol: 0.3 });
  put();
}

const can = (t) => t.type !== 'slot' || t.el.classList.contains('can');
/** What can be seen of a target; one that is scrolled away: where it lies. */
const place = (t) => (t.r - t.l > 4 && t.b - t.t > 4 ? { l: t.l, t: t.t, r: t.r, b: t.b } : boxOf(t.el));

function moveHand(dir) {
  const d = Bags.drag, s = d.s, { t } = hold, dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
  if (cells(t) && fits(t, d)) {
    const [w, h] = sizeOf(d), g = t.view.grid, x = hold.x + dx, y = hold.y + dy;
    if (x >= 0 && y >= 0 && x + w <= g.w && y + h <= g.h) { hold.x = x; hold.y = y; put(); return; }
  }
  s.measureTargets();
  const from = cells(t) ? { l: d.left, t: d.top, r: d.left + d.W, b: d.top + d.H } : place(t);
  let best = null, low = Infinity;
  for (const q of s.targets) {
    if (q === t || !can(q)) continue;
    const k = cost(from, place(q), dir);
    if (k < low) { low = k; best = q; }
  }
  if (best) enter(best, from, dir, null);
}

/** L2 and R2: to the next free place, slot by slot and grid by grid. */
function hop(by) {
  const d = Bags.drag, s = d.s, all = s.targets, n = all.length, at = all.indexOf(hold.t);
  s.measureTargets();
  for (let k = 1; k < n; k++) {
    const t = all[(at + by * k + n * k) % n];
    if (!can(t) || (t.type === 'slot' && d.loc.kind === 'slot' && d.loc.slot === t.slot)) continue;
    if (t.type === 'slot' && s.slots[t.slot] && s.slots[t.slot].it) continue;             // there the two would change places
    if (!cells(t)) { if (t.type === 'slot' || t.type === 'ground' || t.view?.real !== d.loc.grid) { enter(t); return; } continue; }
    if (t.view.grid === d.loc.grid) continue;
    const spot = findSpace(t.view.grid, d.it);
    if (!spot) continue;
    if ((spot.r ? 1 : 0) !== d.rot) Bags.turn();
    enter(t, null, '', spot);
    return;
  }
  App.sfx('ui_error');
}

function pressHand(b) {
  const d = Bags.drag, it = d.it;
  if (b === 'ok') {
    if (!d.target || !d.target.ok) { Bags.refuse(); return true; }
    const r = { l: d.left, t: d.top, r: d.left + d.W, b: d.top + d.H };
    Bags.end(true); hold = null;
    PadNav.seek(it, r);
  } else if (b === 'back') {
    const r = boxOf(d.el);
    Bags.end(false); hold = null;
    PadNav.seek(it, r);
  } else if (b === 'square') { if ((d.d.w || 1) !== (d.d.h || 1)) { Bags.turn(); put(); } }
  else if (b === 'l2' || b === 'r2') hop(b === 'r2' ? 1 : -1);
  else return b !== 'options' && b !== 'touch';                              // those two close the bags, and it goes back by itself
  return true;
}

/** The right stick carries it faster. */
function rush(dt) {
  const s = Pad.state, d = Bags.drag;
  if (s.rm < 0.12) { restX = restY = 0; return true; }
  if (!cells(hold.t) || !fits(hold.t, d)) return true;
  restX += s.rx * Math.abs(s.rx) * FAST_CELLS * dt; restY += s.ry * Math.abs(s.ry) * FAST_CELLS * dt;
  const x = Math.trunc(restX), y = Math.trunc(restY);
  if (x || y) { restX -= x; restY -= y; hold.x += x; hold.y += y; put(); }
  return true;
}

// ------------------------------------------------------------------ the bags, over a raid and in the hub
const layerOf = (s) => (s ? s.cardEl || s.paneBox : null);
const bare = (s) => !!s && !layerOf(s);
/** The three parts L2 and R2 go through: what is worn, what is carried, and the box or the 倉庫. */
const parts = (s) => [s.slotBox, s.carriedBox, s.mode === 'raid' ? s.lootCol : s.stashCol].filter((e) => e && visible(e));
const lastIn = new WeakMap();                 // part -> the item the ring was at
let awaited = null;                          // the session whose box is still being searched: the ring goes to the first thing that turns up

function jump(s, by) {
  const list = parts(s), all = PadNav.things(), at = list.findIndex((p) => PadNav.cur && p.contains(PadNav.cur)), n = list.length;
  for (let k = 1; k <= n; k++) {
    const p = list[((at < 0 ? (by > 0 ? -1 : 0) : at) + by * k + n * k) % n], own = all.filter((e) => p.contains(e));
    if (!own.length || (k === n && at >= 0)) continue;
    const items = own.filter(itemOf), was = lastIn.get(p);
    PadNav.focus(items.find((e) => e._it === was) || items.find((e) => PadNav.seen(e)) || items[0] || own[0], { sound: true });
    return;
  }
}

/** What □ does with it (Session.quickMove), '' for nothing. */
function quickWord(s, it) {
  const loc = s.locate(it);
  if (!loc || s.lockedWhy(it)) return '';
  const owner = s.ownerOf(loc), wear = isGear(def(it)) && !!s.emptySlotFor(it);
  if (s.mode !== 'raid') return owner === 'stash' ? (wear ? '装備' : 'バッグへ') : '倉庫へ';
  return owner === 'loot' ? '取る' : loc.kind === 'slot' ? 'バッグへ' : s.lootGrid ? '移す' : wear ? '装備' : '';
}

/** The row in a card that splits a stack, while it is open. */
const splitOf = (s) => (s && s.cardEl ? s.cardEl.querySelector('.icard-split:not([hidden])') : null);
/** × on its slider splits, ○ goes one step back, as 戻る beside it does. */
function pressSplit(row, el, b) {
  const back = b === 'back';
  if (!back && !(b === 'ok' && el && el.type === 'range')) return false;
  row.querySelector(back ? '[data-a="c-splitback"]' : '[data-a="c-splitgo"]').click();
  return true;
}

function pressBags(s, el, b) {
  if (Bags.drag) return pressHand(b);
  const row = splitOf(s);
  if (row && pressSplit(row, el, b)) return true;
  awaited = null;
  const it = bare(s) ? itemOf(el) : null;
  if (it) {
    if (b === 'ok') { App.sfx('ui_click'); s.openCard(it, el); return true; }
    if (b === 'square') { if (quickWord(s, it) || s.lockedWhy(it)) s.quickMove(it); return true; }
    if (b === 'triangle') { lift(s, el); return true; }
  }
  if (bare(s) && (b === 'l2' || b === 'r2')) { jump(s, b === 'r2' ? 1 : -1); return true; }
  return false;
}

function legendBags(s, el) {
  const d = Bags.drag;
  if (d) {
    const l = [['dpad', '動かす'], [Pad.ok, '置く']];
    if ((d.d.w || 1) !== (d.d.h || 1)) l.push(['square', '回転']);
    l.push(['l2 r2', '次の空き'], [Pad.back, 'やめる']);
    return l;
  }
  if (splitOf(s) && el && el.type === 'range') return [['dpadx', '調整'], [Pad.ok, '分ける'], [Pad.back, '戻る']];
  const it = bare(s) ? itemOf(el) : null;
  if (!it) return bare(s) && el && el.matches('.iq') ? [['l2 r2', '欄']] : null;
  const l = [[Pad.ok, '詳細']], w = quickWord(s, it);
  if (w) l.push(['square', w]);
  l.push(['triangle', '持つ']);
  if (PadNav.byKey && canToss(s, it)) l.push(['KeyX', '捨てる']);
  l.push(['l2 r2', '欄']);
  return l;
}

const canToss = (s, it) => { const loc = s.mode === 'raid' && s.locate(it); return !!loc && s.ownerOf(loc) !== 'loot' && !s.lockedWhy(it); };
/** Keys that no button of the controller stands for. el: what the ring is around, null while the mouse is in use: then it is about what lies under it. */
function keysIn(s, code, el) {
  if (!s) return false;
  if (Bags.drag && hold) { if (code === 'KeyR') pressHand('square'); return code === 'KeyR' || code === 'KeyM'; }
  const it = bare(s) ? itemOf(el || Hover.el) : null;
  if (!it) return false;
  if (code === 'KeyM' && el) return pressBags(s, el, 'square');
  if (code === 'KeyX' || code === 'Delete') return Bags.toss(it);
  return false;
}

/** What the two places with bags have in common; s(): the session, or null. */
const withBags = (s, more) => ({
  move: (dir) => { awaited = null; if (!Bags.drag || !hold) return false; moveHand(dir); return true; },
  holds: () => !!(Bags.drag && hold),
  busy: () => Bags.carried,
  keys: (code, el) => keysIn(s(), code, el),
  sub: () => (bare(s()) ? '欄' : ''),
  scroll: (dt) => (Bags.drag && hold ? rush(dt) : false),
  frame() {
    const d = Bags.drag, b = s();
    if (hold && !d) hold = null;                                               // called off from outside: the bags closed, the raid ended
    else if (d && hold && (d.s.rectsDirty || d.s.cell !== hold.cell)) put();
    if (awaited) { const e = awaited === b && bare(b) && [...b.lootCol.querySelectorAll('.ii')].find((q) => itemOf(q) && visible(q)); if (e) PadNav.focus(e); if (e || awaited !== b) awaited = null; }
    if (b && b.pane && b.pane.kind === 'mod' && PadNav.cur) { const row = PadNav.cur.closest('.mr'); b.pane.look(row ? row._opt : null); }
    if (bare(b) && !d && itemOf(PadNav.cur)) { const p = parts(b).find((q) => q.contains(PadNav.cur)); if (p) lastIn.set(p, PadNav.cur._it); }
  },
  ...more,
});
/** The first thing of a card that is not its ×; of the bags what there is to take. */
function firstIn(s, all) {
  if (!s) return null;
  if (s.cardEl) return all.find((e) => !/close$/.test(e.dataset.a || '')) || null;
  if (s.paneBox) {                                                            // the treatment that is needed most, the place for a part that is shown, what the pane is for, what is chosen in it
    for (const q of ['.best, .ms.on', '.primary', '[aria-pressed="true"], [aria-checked="true"], .on']) { const e = all.find((x) => x.matches(q)); if (e) return e; }
    return all.find((e) => !/close$/.test(e.dataset.a || '')) || null;
  }
  if (s.mode !== 'raid') return null;
  const at = document.activeElement;                                          // back from a card: the thing that was looked at
  if (at && itemOf(at) && all.includes(at)) return at;
  const loot = all.filter((e) => s.lootCol.contains(e)), got = loot.find(itemOf), dark = !got && s.lootGrid && [...s.lootCol.querySelectorAll('.iq')].find(visible);
  if (dark) awaited = s;
  return got || dark || (s.lootGrid && loot.find((e) => !e.disabled)) || all.find((e) => itemOf(e) && s.carriedBox.contains(e)) || all.find(itemOf) || null;
}
const layerKey = (s) => (!s ? '' : s.cardEl ? ':card' : s.pane ? ':' + s.pane.kind : '');

const hubBags = () => (G.screen === 'hub' ? Bags.s : null);
const hub = withBags(hubBags, {
  on: () => (G.screen === 'hub' ? layerOf(hubBags()) || document.getElementById('scr-hub') : null),
  key: () => 'hub:' + Screens.tab + layerKey(hubBags()),
  first: (all) => (layerOf(hubBags()) ? firstIn(hubBags(), all) : null),
  start(all) {                                                                 // among the items, where the work is
    const s = hubBags();
    return s ? [s.stashCol, s.carriedBox, s.slotBox].map((c) => all.find((e) => itemOf(e) && c && c.contains(e) && PadNav.seen(e))).find(Boolean) : Screens.tab === 'deploy' ? all.find((e) => e.matches('.hub-room')) : null;      // whoever has a room goes back to it, not out alone (coopui.js)
  },
  tabs: () => [...document.querySelectorAll('#scr-hub .hub-tab')],
  home: () => Screens.atHome && !layerOf(hubBags()),
  press(el, b) {
    const s = hubBags();
    if (s && pressBags(s, el, b)) return true;
    if (b === 'options' && !Bags.drag) { const t = document.querySelector('#scr-hub .hub-tab[data-tab="settings"]'); if (t) t.click(); return true; }
    return false;
  },
  legend(el) {
    const l = hubBags() ? legendBags(hubBags(), el) : null;
    if (l && bare(hubBags()) && !Bags.drag) l.push(['l1 r1', 'タブ']);
    return l;
  },
});

const raidBags = () => (G.raid && InvUI.isOpen() ? Bags.s : null);
const bags = withBags(raidBags, {
  shut: 'inventory',
  on: () => { const s = raidBags(); return s && s.root ? layerOf(s) || s.root : null; },
  key: () => 'bags' + layerKey(raidBags()),
  first: (all) => firstIn(raidBags(), all),
  press(el, b) {
    if (pressBags(raidBags(), el, b)) return true;
    if (b === 'touch' || (b === Pad.buttonOf('inventory') && b !== 'square' && b !== 'triangle')) { InvUI.close(); return true; }   // what has opened them, as far as it has nothing else to do here
    return false;
  },
  legend(el) {
    const s = raidBags(), l = s ? legendBags(s, el) : null;
    if (l && bare(s) && !Bags.drag) l.push([Pad.back, '閉じる']);
    return l;
  },
});

// ------------------------------------------------------------------ the map
const shutMap = () => HUD.toggleMap(G.raid), PAN = 620;      // px a second with the right stick
const NEARER = new Set(['+', '=', ';']), FURTHER = new Set(['-', '_']);     // as they are printed: + shares its key with ; on Japanese boards, with = on others
const map = {
  shut: 'map',
  on: () => (G.raid && HUD.mapOpen() ? document.querySelector('#hud .hud-map') : null),
  key: () => 'map',
  // the button that has opened it closes it, also when it is one of the d-pad; × only when there is nothing in the ring to decide on
  press(el, b) {
    if (b === Pad.buttonOf('map') || b === 'back' || b === 'create' || (b === 'ok' && !el && Pad.buttonOf('map') === Pad.ok)) { shutMap(); return true; }
    if (b !== 'l2' && b !== 'r2') return false;
    HUD.mapZoom(b === 'r2' ? 1 : -1);
    return true;
  },
  // near by, the right stick moves the chart; the whole of it leaves the stick to the list
  scroll(dt) {
    const s = Pad.state;
    if (!HUD.mapNear()) return false;
    if (s.rm >= 0.12) HUD.mapPan(-s.rx * s.rm * PAN * dt, -s.ry * s.rm * PAN * dt);
    return true;
  },
  keys(code, el, e) {
    if (Keys.actionOf(code) === 'map' || !(NEARER.has(e.key) || FURTHER.has(e.key))) return false;
    HUD.mapZoom(NEARER.has(e.key) ? 1 : -1);
    return true;
  },
  move(dir) { if (Pad.buttonOf('map') !== dir || !Pad.held(dir)) return false; shutMap(); return true; },
  legend(el) {
    const near = HUD.mapNear();
    if (PadNav.byKey) return [...(el ? [[Pad.ok, '決定']] : []), ['l2 r2', '縮小・拡大'], [Keys.keyOf('map') + ' ' + Pad.back, '閉じる']];
    const l = [], b = Pad.buttonOf('map');
    if (el) l.push([Pad.ok, '決定', near]);                          // near by, what the stick does is worth more where the line is narrow
    l.push(['l2 r2', '縮小・拡大']);
    if (near || PadNav.scrollable()) l.push(['rs', near ? '動かす' : 'スクロール']);
    l.push([(b === Pad.back || (b === Pad.ok && el) ? '' : b + ' ') + Pad.back, '閉じる']);
    return l;
  },
};

/** Make them known; the first that is on wins (main.js). */
export function addPlaces() {
  for (const p of [cinemaPlace, bags, map, hub]) PadNav.add(p);
  // the finger or the mouse takes over, or the controller is gone: nobody could put down what it holds, and nothing else could be taken up
  for (const ev of ['pad_used', 'keys_ring']) on(ev, (e) => { if (!e.on && hold) { hold = null; if (Bags.drag) Bags.end(false); } });
}
