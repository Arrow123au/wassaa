// The card of an item: what it is worth, who wants it, how it compares with what is worn, and what can be done with it, the
// most likely first. actionsOf() is pure logic; buildCard() makes the element, invui.js places it and carries the actions out.
import { G } from '../core/state.js';
import { def, issuedName, itemSize, itemValue, itemWeight, wear } from '../game/itemutil.js';
import { FIELD_SLOTS, partsOf, sockets } from '../game/gun.js';
import { isMarked } from '../game/dex.js';
import { hasIssued, isHotItem, sellPrice } from '../game/profile.js';
import { repairOffer } from '../game/care.js';
import { lesson } from '../game/skills.js';
import { laidCard } from '../game/slips.js';
import { pageRead } from '../game/pages.js';
import { RARITY_NAMES } from '../data/items.js';
import { TRADERS } from '../data/traders.js';
import { traitOf } from '../data/traits.js';
import { factRows, fitsText, goodsName, gunBars, gunsFor, hands, usesOf } from './itemfacts.js';
import { rarOf } from './invlist.js';
import { button, fmtKg, fmtN, h, iconSrc, setIcon, svg } from './invgrid.js';
import { nm, tx } from './dialog.js';
import { charmSay, crewHTML } from './wornui.js';
import { sidesHTML } from './slipmarks.js';

export const GEAR_TYPES = ['weapon', 'armor', 'helmet', 'aux', 'rig', 'backpack'];
export const isGear = (d) => GEAR_TYPES.includes(d.type);
/** 「使う」 of a medicine, 「食べる」 or 「飲む」 of a meal. */
export const useWord = (d) => (d.type !== 'food' ? '使う' : (d.drink ?? ((d.use.w || 0) > (d.use.e || 0))) ? '飲む' : '食べる');

/** The piece this one would take the place of (null: none, or it is worn itself). */
export function wornLike(inv, it) {
  if (!inv) return null;
  const d = def(it), k = d.type === 'weapon' ? (d.slot === 'primary' ? 'primary' : 'secondary') : d.type;
  const w = isGear(d) ? inv[k] || null : null;
  return w === it || (d.type === 'weapon' && (inv.primary === it || inv.secondary === it)) ? null : w;
}

/**
 * What can be done with an item: [{ a (action), t (label), cr? (price), n? (small number) }], the most likely first.
 * s: the session (mode, raid, lootGrid, ownerOf, lockedWhy, helps, equipSlotFor, guns, loadsFor, toolFor, sameKind).
 */
export function actionsOf(s, it, loc) {
  const d = def(it), raid = s.mode === 'raid', owner = s.ownerOf(loc), slot = loc.kind === 'slot', loot = owner === 'loot', p = raid ? s.raid.player : null;
  const out = [], add = (a, t, more) => out.push({ a, t, ...more });
  if (s.lockedWhy(it)) { if (p && p.heal && p.heal.it === it) add('cancel', '取りやめる'); return out; }
  const goods = !isGear(d) && !d.use && d.type !== 'part' && d.type !== 'throw' && d.type !== 'ammo' && d.type !== 'tool';
  if (loot) {
    const plan = s.roomForLoot?.(it, loc);
    if (plan) add('repack', '詰めて取る', { n: plan.label, grid: plan.grid });
    else add('quick', '取る');
  }
  if (!raid && owner === 'self' && goods) add('quick', '倉庫へ');
  if (d.use && (raid || s.helps(it))) add('use', useWord(d));
  if (d.parcel && !raid && !it.issued) add('unseal', '開封して倉庫へ');
  if (d.casket && !raid) add('casket', '開ける');
  if (d.slip === 'page' && !raid) add('page', pageRead(G.profile, d.page) ? '読み返す' : '読む');
  if (d.slip === 'chart' && !raid) add('chart', '地図を見る');
  if (d.slip === 'card' && !raid) { const on = laidCard(G.profile)?.it.id === d.id; add(on ? 'unlay' : 'lay', on ? '取りやめる' : '霧札を置く'); }
  if (!raid && ((d.teach && lesson(G.profile, d.teach)) || d.slip === 'bounty')) add('read', '読む');
  if (raid && !loot && d.type === 'med' && d.use) add('aidfirst', p.aidChoice === it ? '優先を解除' : '手当てで優先');
  if (d.type === 'weapon' && slot) add('mod', '改造');
  if (isGear(d)) { if (slot) add('equip', '外す'); else if (s.equipSlotFor(it)) add('equip', '装備'); }
  if (d.type === 'weapon' && !slot && !loot) add('mod', '改造');
  if (d.type === 'part' && gunsFor(it, s.guns()).length && (!raid || FIELD_SLOTS.includes(d.slot))) add('fit', '銃に付ける');
  if (raid && !loot && d.type === 'throw' && s.throwId() !== it.id) add('throw', '次に投げる');
  if (!raid && d.type === 'weapon' && s.loadsFor(it)) add('load', '弾を込める');
  const tool = !raid && wear(it)[2] ? s.toolFor(it) : null;
  if (tool) add('mend', '手入れ', { n: '残り' + (tool.q ?? def(tool).uses ?? 1) + '回' });
  if (!raid && d.fix && s.mendable(it)) add('mendwith', '装備を手入れ');
  if (raid && !loot && s.lootGrid) add('quick', '移す');
  if (!raid && owner === 'stash') add('bags', 'バッグへ');
  if (!raid && owner === 'self' && !slot && !goods) add('quick', '倉庫へ');
  if (d.type === 'weapon' && it.ld && it.ld.n > 0 && it.ld.a) add('unload', '弾を抜く');
  if (d.type === 'weapon' && (!raid || slot)) add('reserve', '対応弾');
  if (d.stack && (it.n || 1) > 1) add('split', '分割');
  if (!slot && d.w !== d.h) add('rotate', '回転');
  if (raid && !loot) add('drop', '捨てる');
  if (!raid) {
    if (!it.issued && !d.issue && !d.missing) {
      const marked = isMarked(G.profile, d.id);
      add(marked ? 'unpin' : 'pin', marked ? '印を外す' : '印を付ける');
    }
    add('sell', '売る', { cr: sellPrice(it, G.profile) });
    const more = owner === 'stash' ? s.sameKind(it) : null;
    if (more && more.sell.length > 1) add('sellkind', more.sell.length + '点とも売る', { cr: more.cr });
  }
  return out;
}
const DANGER = { drop: 1, sell: 1, sellkind: 1 };

const KIND_SIGN = { pin: 'star', task: 'arrow', set: 'star', upgrade: 'up', craft: 'stow', barter: 'wide', read: 'book' };
/** 「依頼「…」の品 あと2点」: at most `max` lines, the strong wishes first. */
function wantLines(id, max) {
  const all = G.profile ? usesOf(G.profile, id) : [];
  if (isMarked(G.profile, id)) all.unshift({ kind: 'pin', text: '印を付けた品' });
  if (!all.length) return null;
  const box = h('ul', 'icard-w');
  for (const u of all.slice(0, max)) {
    const strong = u.kind === 'pin' || u.kind === 'task' || u.kind === 'set' || u.kind === 'upgrade', li = h('li', strong ? 'on' : '');
    li.innerHTML = svg(KIND_SIGN[u.kind] || 'arrow') + '<span>' + tx(u.text + (u.kind === 'task' && u.n > 1 ? '　あと' + u.n + '点' : u.kind === 'barter' && u.n > 1 ? '　' + u.n + '点で' : '')) + '</span>';
    box.appendChild(li);
  }
  if (all.length > max) box.appendChild(h('li', 'more', 'ほか' + (all.length - max) + '件'));
  return box;
}

/** The bars of a gun: against the gun `than`, or against itself without its parts. */
export function barsEl(it, than, note) {
  const box = h('div', 'gbs'), a = gunBars(it), b = than ? gunBars(than) : null;
  if (note) { const t = h('div', 'gbs-t'); t.innerHTML = tx(note); box.appendChild(t); }
  a.forEach((r, i) => box.appendChild(barRow(r.k, r.p, b ? b[i].p : r.base)));
  return box;
}
/** One bar: how good (0..1), a line where it was before, and the difference in points of a hundred. */
export function barRow(k, p, was) {
  const el = h('div', 'gb'), diff = Math.round((p - was) * 100), bar = h('i', 'gb-b');
  bar.style.setProperty('--p', p.toFixed(3));
  bar.style.setProperty('--c', was.toFixed(3));
  if (diff) bar.classList.add(diff > 0 ? 'up' : 'dn');
  el.append(h('span', 'gb-k', k), bar, h('b', 'gb-d' + (diff > 0 ? ' good' : diff < 0 ? ' bad' : ''), diff ? (diff > 0 ? '+' : '−') + Math.abs(diff) : ''));
  return el;
}

/** Parts on a gun as small pictures, an empty frame for every free socket. */
function socketsEl(it) {
  const have = Object.fromEntries(partsOf(it)), all = Object.keys(sockets(it)), box = h('div', 'icard-so');
  if (!all.length) return null;
  box.appendChild(h('span', '', '改造 ' + Object.keys(have).length + '/' + all.length));
  for (const k of all) {
    const c = h('i', have[k] ? 'on r' + rarOf(have[k]) : ''), src = have[k] ? iconSrc(have[k], 0, 40) : '';
    if (src) { const im = h('img', ''); im.alt = have[k].name; im.src = src; im.draggable = false; c.appendChild(im); }
    box.appendChild(c);
  }
  return box;
}

/** What only the worn piece does, so that nobody gives it up without knowing: 「手当ての早さ なし（今 +15%）」 */
export function lostRows(facts, worn) {
  const has = new Set(facts.map((r) => r.k));
  return worn.filter((r) => !has.has(r.k) && r.k !== '耐久' && (r.tone || r.k === '防護等級'))
    .map((r) => ({ k: r.k, v: r.k === '補助装備' ? '付けられる' : 'なし', tone: r.tone === 'bad' ? 'good' : 'bad' }));
}

/** Names of guns something is good for: 「ケストレル AR、ハウンド E9」 */
const gunNames = (l) => { const n = [...new Set(l.map((g) => def(g).name))]; return n.slice(0, 2).join('、') + (n.length > 2 ? ' ほか' + (n.length - 2) + '丁' : ''); };

/** Two facts stand side by side; one that is cut there gets a line of its own (568×320: 取付位置 補助装置). For the card once it is on the screen, and again when the screen is turned. */
export function wholeRows(card) {
  for (const e of card.querySelectorAll('.icard-st > .solo')) e.classList.remove('wide', 'solo');   // from the last time
  const cut = [...card.querySelectorAll('.icard-st > :not(.wide) > dd')].filter((e) => e.scrollWidth > e.clientWidth);
  for (const e of cut) e.parentNode.classList.add('wide', 'solo');
}

/**
 * @param {object} s session
 * @param {object} it item instance
 * @param {object} loc where it lies (Session.locate)
 * @param {number} [big] px per cell of a bigger picture, for the inspector (invins.js): drawn before the pictures in the grids
 */
export function buildCard(s, it, loc, big = 0) {
  const d = def(it), raid = s.mode === 'raid', rar = rarOf(d);
  const card = h('div', 'icard r' + rar);
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', d.name || '');
  const x = button('icard-x', '', 'c-close');
  x.innerHTML = svg('x');
  x.setAttribute('aria-label', '閉じる');
  // ---- head
  const rot = loc.kind === 'grid' && it.r ? 1 : 0;
  const top = h('div', 'icard-top'), ic = h('div', 'icard-ic'), src = big ? '' : iconSrc(d, rot, Math.max(48, 96 / Math.max(d.w, d.h)));   // a small thing is shown larger than in its cell
  if (big) { const im = h('img', ''); im.alt = ''; im.draggable = false; setIcon(im, d, rot, big, true); ic.appendChild(im); } else if (src) { const im = h('img', ''); im.alt = ''; im.src = src; im.draggable = false; ic.appendChild(im); } else ic.appendChild(h('span', 'icard-ict', d.short || '?'));
  const tt = h('div', 'icard-tt'), title = h('h3', 'icard-n');
  title.innerHTML = nm(d.name || '不明なアイテム');
  const sub = h('div', 'icard-t');
  sub.append(h('span', 'icard-rar', RARITY_NAMES[rar] || ''), document.createTextNode(goodsName(d)));
  if (hasIssued(it)) sub.appendChild(h('span', 'icard-tag', issuedName(it) || '支給品入り'));
  if (!it.issued && isHotItem(G.profile, it.id)) sub.appendChild(h('span', 'icard-tag', '特需'));
  if (raid && s.raid.player.jams && s.raid.player.jams.has(it)) sub.appendChild(h('span', 'icard-tag bad', '弾詰まり'));
  if (raid && s.raid.player.aidChoice === it) sub.appendChild(h('span', 'icard-tag', '手当てで優先'));
  const luck = charmSay(it, s.inv);
  if (luck && luck.t) sub.appendChild(h('span', 'icard-tag' + (luck.on ? ' luck' : ' rest'), luck.t));
  const [w, hh] = itemSize(it), val = itemValue(it), worth = h('div', 'icard-val');
  for (const [k, v] of w * hh > 1 ? [['価値', val], ['1マス', val / (w * hh)]] : [['価値', val]]) {
    const e = h('span', '', k + ' ');
    e.append(h('b', 'num', fmtN(v)), ' CR');
    worth.appendChild(e);
  }
  tt.append(title, sub, worth);
  top.append(ic, tt);
  // ---- what there is to know
  const body = h('div', 'icard-bd'), left = h('div', 'icard-l'), right = h('div', 'icard-r');
  const why = s.lockedWhy(it) || s.idleWhy(it, loc);
  if (why) { const q = h('p', 'icard-why'); q.innerHTML = svg('lock') + '<span>' + tx(why) + '</span>'; left.appendChild(q); }
  if (d.slip === 'card') left.appendChild(h('p', 'icard-sl')).innerHTML = sidesHTML(d);      // what it does stands first
  const want = wantLines(it.id, 3);
  if (want) left.appendChild(want);
  const inv = s.inv, worn = wornLike(inv, it);
  const facts = factRows(it, hands()).filter((r) => !r.side), own = facts.find((r) => r.say);
  if (d.type === 'weapon') {
    if (own) {   // what makes it another gun than the rest stands first: on a phone the card is cut below the bars
      const e = h('p', 'icard-own'), q = h('span'); q.innerHTML = tx(own.say);
      e.append(h('i', '', own.k), h('b', '', own.v), q); left.appendChild(e);
    }
    const his = worn && traitOf(def(worn));
    left.appendChild(barsEl(it, worn, worn ? '装備中の' + def(worn).name + (his ? '（' + his.name + '）' : '') + 'と比べて' : it.p ? '部品を付ける前と比べて' : ''));
    const so = socketsEl(it);
    if (so) left.appendChild(so);
  }
  const dl = h('dl', 'icard-st'), wornFacts = worn && d.type !== 'weapon' ? factRows(worn) : [], wornRows = new Map(wornFacts.map((r) => [r.k, r.v]));
  const row = (r) => {
    const e = h('div', (r.wide ? 'wide ' : '') + (r.tone || '')), dd = h('dd', '', r.v), old = r.k !== '中身' ? wornRows.get(r.k) : undefined;
    if (old !== undefined && old !== r.v) { dd.appendChild(h('small', '', '（今 ' + old + '）')); e.classList.add('wide'); }
    e.append(h('dt', '', r.k), dd);
    if (r.p !== undefined) { const b = h('i', 'icard-bar'); b.style.setProperty('--p', Math.max(0, Math.min(1, r.p)).toFixed(3)); b.style.setProperty('--m', (r.m ?? 1).toFixed(3)); e.appendChild(b); }
    if (r.hint) { const q = h('small', 'icard-hint'); q.innerHTML = tx(r.hint); e.appendChild(q); }
    dl.appendChild(e);
  };
  for (const r of facts.filter((q) => q.wide && q !== own)) row(r);   // first the wide ones, so that the two columns keep no gap
  for (const r of facts.filter((q) => !q.wide)) row(r);
  for (const r of lostRows(facts, wornFacts)) row(r);
  row({ k: '重量', v: fmtKg(itemWeight(it)) + ' kg' });
  row({ k: 'サイズ', v: (d.w || 1) + '×' + (d.h || 1) });
  if (d.type === 'part') { const g = gunsFor(it, s.guns()), t = fitsText(d); if (t) row({ k: '合う銃', v: t, wide: true }); row({ k: '持っている銃', v: g.length ? gunNames(g) : '合う物がない', wide: true, tone: g.length ? 'good' : 'bad' }); }
  if (d.type === 'ammo') { const g = s.guns().filter((q) => def(q).caliber === d.caliber); row({ k: '持っている銃', v: g.length ? gunNames(g) : '合う物がない', wide: true, tone: g.length ? 'good' : 'bad' }); }
  if (!raid) { const r = repairOffer(it, G.profile); if (r) row({ k: '修理代', v: TRADERS[r.by].name + ' ' + fmtN(r.cr) + ' CR', wide: true }); }
  right.appendChild(dl);
  if (it.g && it.g.items.length) {
    const names = it.g.items.map((e) => (def(e.it).short || def(e.it).name) + ((e.it.n || 1) > 1 ? ' ×' + e.it.n : ''));
    const q = h('p', 'icard-in'); q.innerHTML = tx('中身　' + names.slice(0, 8).join('、') + (names.length > 8 ? ' ほか' + (names.length - 8) + '点' : ''));
    right.appendChild(q);
  }
  if (luck && luck.why) { const q = h('p', 'icard-luck'); q.innerHTML = tx(luck.why); left.appendChild(q); }
  if (d.desc) { const q = h('p', 'icard-d'); q.innerHTML = tx(d.desc); left.appendChild(q); }
  if (d.crew) { const q = h('div', 'icard-crew'); q.innerHTML = crewHTML(d, s.inv); (s.low ? left : right).appendChild(q); }
  body.append(left, right);
  card.append(x, top, body);
  // ---- actions
  const acts = h('div', 'icard-act');
  const list = actionsOf(s, it, loc), both = list.filter((q) => q.cr !== undefined).length > 1;   // two prices side by side: each under its word
  if (list.length >= 7) card.classList.add('many-actions');
  list.forEach((q, i) => {
    const b = button('btn ' + (DANGER[q.a] ? 'danger' : i ? '' : 'primary'), q.t, 'c-' + q.a);
    if (q.a === 'rotate') {
      b.insertAdjacentHTML('afterbegin', svg('rot'));
      b.setAttribute('aria-label', '回転して横' + hh + 'マス、縦' + w + 'マスにする');
    }
    if (q.cr !== undefined) { b.classList.add(both ? 'two' : 'pay'); b.appendChild(h('span', 'num', fmtN(q.cr) + ' CR')); }
    if (q.grid) { b._dest = q.grid; b.classList.add('repack'); }
    if (q.n) b.appendChild(h('small', '', q.n));
    acts.appendChild(b);
  });
  card.appendChild(acts);
  if (d.stack && (it.n || 1) > 1) {
    const sp = h('div', 'icard-split'), rng = h('input', 'icard-range'), most = (it.n || 1) - 1;
    sp.hidden = true;
    rng.type = 'range'; rng.min = '1'; rng.max = String(most); rng.value = String(Math.max(1, Math.floor((it.n || 1) / 2)));
    rng.setAttribute('aria-label', '分ける数');
    const n = h('b', 'num icard-sn', rng.value);
    rng.addEventListener('input', () => { n.textContent = rng.value; });
    sp.append(rng, n, button('btn primary', '分ける', 'c-splitgo'), button('btn ghost', '戻る', 'c-splitback'));
    card.appendChild(sp);
    card._range = rng; card._num = n;
  }
  card._it = it;
  return card;
}
