// What a mouse gets to see of an item without pressing anything: a small panel beside the pointer with its name, its kind, what it is worth,
// the two or three figures that matter and how they compare with what is worn. Over the items of the bags and over the goods in 取引.
// Only for a mouse; it waits a moment, and goes at once when something is pressed, scrolled or dragged. Where the bags show the same beside
// the grids (the class `has-ins` on their root) it stays away. Styles: css/keys.css.
import { UI, lay } from '../core/scale.js';
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { BARTER } from '../data/barter.js';
import { RARITY_NAMES, TYPE_NAMES } from '../data/items.js';
import { def, itemValue } from '../game/itemutil.js';
import { usesOf, factRows, gunBars, hands } from './itemfacts.js';
import { barRow, isGear, wornLike } from './invcard.js';
import { kindName } from './itemui.js';
import { fmtN, h } from './invgrid.js';
import { nm, tx } from './dialog.js';
import { rarOf } from './invlist.js';

const WAIT = 120, NEXT = 40;                   // ms until it comes; from one item straight on to the next
const GAP = 14, EDGE = 8;
const GOODS = '.of[data-item], .bt[data-row]';

let box = null, over = null, timer = 0, x = 0, y = 0, goneT = -1e9, listening = false;

/** What lies under the pointer: { el, it, inv, s } of an item in the bags, { el, it, inv } of goods, or null. */
function under(t) {
  if (!t || !t.closest) return null;
  const el = t.closest('.ii, .lr');
  if (el) return el._it && !el.closest('.dragging') ? { el, it: el._it } : null;
  const row = t.closest(GOODS);
  if (!row || !row.closest('[data-pane="trade"]')) return null;
  const own = row.querySelector('[data-u]'), p = G.profile;
  const e = own && p ? p.stash.items.find((q) => String(q.it.u) === own.dataset.u) : null, b = row.dataset.row && BARTER.find((r) => r.id === row.dataset.row);
  const id = row.dataset.item || (b && (b.get[0])) || '';
  return e ? { el: row, it: e.it } : id && !def(id).missing ? { el: row, it: { id } } : null;
}

const num = (v) => { const m = /^[+−±]?[\d.,]+/.exec(String(v)); return m ? parseFloat(m[0].replace('−', '-').replace(/[+±,]/g, '')) : NaN; };
/** 「+3」 「−12」: how much more than the worn one, coloured as good or bad where more is plainly better or worse. */
function diffOf(r, was) {
  if (!was || was.v === r.v) return null;
  const a = num(r.v), b = num(was.v), d = Math.round((a - b) * 10) / 10;
  if (!(d === d) || !d) return null;
  const less = r.k === '重量' || r.k === '反動' || r.k === '銃声' || r.k === '弾詰まり' || r.k === '使用時間';
  return h('small', (d > 0) !== less ? 'good' : 'bad', (d > 0 ? '+' : '−') + Math.abs(d));
}
/** Of what a card would say, these come first. */
const FIRST = { armor: ['防護等級', '耐久', '守る所'], helmet: ['防護等級', '耐久', '聞こえ'], rig: ['容量', '防護等級'], backpack: ['容量'], ammo: ['威力', '貫通力', '対装甲'], throw: ['ダメージ', '毎秒のダメージ', '範囲', '聞こえる範囲', '続く時間'], med: ['回復', '止血', '骨折', '手術', '痛み止め'], food: ['水分', '栄養', '回復'], tool: ['直る量', '解錠', '残り'], key: ['開く場所', '残り'], weapon: ['口径', '装弾数', '連射'] };

function fill({ it }) {
  const d = def(it), rar = rarOf(d), inv = G.raid && G.raid.player ? G.raid.player.inv : G.profile && G.profile.loadout, worn = isGear(d) ? wornLike(inv, it) : null;
  box.className = 'r' + rar;
  const name = h('b', 'hv-n'), sub = h('div', 'hv-k'), kind = d.type === 'weapon' || !TYPE_NAMES[d.type] ? kindName(d) : TYPE_NAMES[d.type];
  name.innerHTML = nm(d.name);
  sub.append(h('span', 'hv-r', RARITY_NAMES[rar] || ''), h('span', '', kind));
  const worth = h('span', 'hv-v'); worth.append(h('b', 'num', fmtN(itemValue(it))), ' CR'); sub.append(worth);
  const kids = [name, sub];
  if (d.type === 'weapon') {
    const bars = h('div', 'gbs'), a = gunBars(it), b = worn ? gunBars(worn) : null;
    for (const i of [0, 1, 3]) bars.append(barRow(a[i].k, a[i].p, b ? b[i].p : a[i].base));
    kids.push(bars);
  }
  const all = factRows(it, hands()).filter((r) => !r.say), was = new Map((worn ? factRows(worn) : []).map((r) => [r.k, r])), first = (FIRST[d.type] || []).map((k) => all.find((r) => r.k === k)).filter(Boolean);
  const rows = [...first, ...all.filter((r) => !first.includes(r) && r.tone && !r.wide)].slice(0, 3), dl = h('dl', 'hv-f');
  for (const r of rows) {
    const e = h('div', r.tone || ''), dd = h('dd', '', r.v.replace(/（[^）]*マス）/, '')), q = d.type === 'weapon' ? null : diffOf(r, was.get(r.k));
    if (q) dd.append(q);
    e.append(h('dt', '', r.k), dd); dl.append(e);
  }
  if (rows.length) kids.push(dl);
  if (worn && (worn.id !== it.id || dl.querySelector('small'))) { const e = h('p', 'hv-w'); e.innerHTML = tx('装備中の' + def(worn).name + 'と比べて'); kids.push(e); }
  const use = G.profile ? usesOf(G.profile, d.id)[0] : null;
  if (use) { const e = h('p', 'hv-u'); e.innerHTML = tx(use.text); kids.push(e); }
  box.replaceChildren(...kids);
}

function place() {
  const w = box.offsetWidth, k = box.offsetHeight, W = UI.w || innerWidth, H = UI.h || innerHeight, px = lay(x), py = lay(y);
  const l = px + GAP + w > W - EDGE ? px - GAP - w : px + GAP, t = Math.min(H - k - EDGE, py + GAP);
  box.style.transform = 'translate(' + Math.round(Math.max(EDGE, l)) + 'px,' + Math.round(Math.max(EDGE, t)) + 'px)';
}

function hide() {
  if (timer) { clearTimeout(timer); timer = 0; }
  over = null;
  if (box && box.classList.contains('on')) { box.classList.remove('on'); goneT = performance.now(); }
}

function show() {
  timer = 0;
  if (!over || !over.el.isConnected || (over.el.classList.contains('ii') && over.el._it !== over.it)) { over = null; return; }
  if (over.el.closest('.has-ins')) return;                                    // the column beside the grids says it; a key still means this item
  if (!box) { box = document.createElement('div'); box.id = 'hover'; box.setAttribute('aria-hidden', 'true'); document.body.append(box); }
  fill(over); box.classList.add('on'); place();
}

function moved(e) {
  if (e.pointerType !== 'mouse' || e.buttons) { if (over) hide(); return; }
  x = e.clientX; y = e.clientY;
  if (over && over.el.contains(e.target) && (!over.el._it || over.el._it === over.it)) { if (box && box.classList.contains('on')) place(); return; }
  const u = document.querySelector('.icard:not(.in)') ? null : under(e.target);     // an open card says all of it
  const warm = (box && box.classList.contains('on')) || performance.now() - goneT < 200;
  hide();
  if (u) { over = u; timer = setTimeout(show, warm ? NEXT : WAIT); }
}

let mouse = false;                              // Safari and Firefox do not say what has asked for the menu
/** The right mouse button over goods opens what a click on them opens, and never buys or marks anything. */
function menu(e) {
  const row = e.target.closest && e.target.closest(GOODS);
  if (e.defaultPrevented || !row || !row.closest('[data-pane="trade"]') || !(e.pointerType ? e.pointerType === 'mouse' : mouse)) return;
  e.preventDefault(); hide();
  const b = row.querySelector('.of-open');
  if (b && b.getAttribute('role') !== 'checkbox') b.click();
}

export const Hover = {
  init() {
    if (listening || typeof window === 'undefined') return;
    listening = true;
    const o = { capture: true, passive: true };
    window.addEventListener('pointermove', moved, o);
    window.addEventListener('pointerdown', (e) => { mouse = e.pointerType === 'mouse'; }, o);
    for (const ev of ['pointerdown', 'wheel', 'scroll', 'blur']) window.addEventListener(ev, hide, o);
    document.addEventListener('pointerleave', hide);
    for (const ev of ['pad_used', 'keys_ring']) on(ev, hide);
    window.addEventListener('contextmenu', menu, true);
  },
  hide,
  /** The item under the mouse, null for none (a key can be meant for it). */
  get el() { return over && over.el.isConnected && over.el._it === over.it ? over.el : null; },
};
