// The card of an item in the hub: what it is and does, what it fits, who wants it, where it comes from – and, when it was
// opened from an offer, the button to take it. The words come from itemfacts.js; the sheet itself from kitui.js.
import { G } from '../core/state.js';
import { DIVE_BY_ID } from '../data/dives.js';
import { salvageOffer } from '../game/salvage.js';
import { openSalvage } from './salvageui.js';
import { App } from '../core/app.js';
import { esc, fmt } from '../core/util.js';
import { def, itemWeight } from '../game/itemutil.js';
import { handoverGrids, handoverList, ownedItems, taskState } from '../game/profile.js';
import { countItem } from '../game/inventory.js';
import { openWork } from '../game/board.js';
import { isMarked, setMarked, setStates } from '../game/dex.js';
import { findTags } from '../game/shop.js';
import { levelData, MODULE_IDS, moduleLevel } from '../game/hideout.js';
import { CALIBER_NAMES, RARITY_NAMES } from '../data/items.js';
import { WCLASS } from '../data/gunsys.js';
import { CONTAINERS, LOADOUTS, LOOT_TABLES, TAG_TABLES } from '../data/loot.js';
import { SHARD } from '../data/cat/dawn.js';
import { VAULT_BY_ID } from '../data/vaults.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { DESTINATIONS } from '../data/maps.js';
import { passHint } from '../game/atoll.js';
import { CHEST } from '../raid/dawn.js';
import { parseTag, tagged } from '../data/pools.js';
import { slipPlaces } from '../raid/slipfind.js';
import { GIFTS } from '../game/pages.js';
import { BROKER, TRADERS, TRADER_IDS, TRUST } from '../data/traders.js';
import { BARTER } from '../data/barter.js';
import { ALL_TASKS, zoneName } from '../data/tasks.js';
import { SETS } from '../data/sets.js';
import { NET_TABLES, RECIPES } from '../data/hideout.js';
import { factRows, fitsText, goodsName, gunsFor, hands, usesOf } from './itemfacts.js';
import { dress, verdictHTML } from './gunface.js';
import { nm, ph, tx } from './dialog.js';
import { itemImg, safe, sheet, svg } from './kitui.js';
import { charmSay, crewHTML } from './wornui.js';

/** 「突撃銃」 of a gun, 「貴金属・宝石」 of goods: the finest word there is for the kind of an item. */
export const kindName = (d) => (d.type === 'weapon' ? WCLASS[d.wclass].name : goodsName(d));
export const rarityTag = (d) => '<span class="rar r' + d.rarity + '">' + esc(RARITY_NAMES[d.rarity] || '') + '</span>';
/** How many the player has, wherever they lie (rounds count singly). */
export function ownedCount(p, id) {
  let n = 0;
  for (const it of ownedItems(p)) if (it.id === id) n += def(it).stack ? it.n || 1 : 1;
  return n;
}

/**
 * What the player's jobs, collections and modules ask for at the moment: { task, set, up }, each a Map of item id → name.
 * For lists: usesOf() of itemfacts.js answers for one item and goes through everything each time.
 */
export function wantsOf(p) {
  const task = new Map(), set = new Map(), up = new Map();
  for (const t of openWork(p)) if (t.goal.type === 'handover') {
    // a notice that takes any kind holds back no more than it still needs, the cheapest first: there are always three of them
    let left = t.kind && !t.goal.item ? (t.goal.n || 1) - (taskState(p, t.id)?.progress || 0) : Infinity;
    for (const id of t.goal.item ? [t.goal.item] : handoverList(p, t)) {
      if (left <= 0) break;
      if (!t.kind || !task.has(id)) task.set(id, t.name);
      left -= countItem(handoverGrids(p), id);
    }
  }
  for (const st of setStates(p)) if (!st.done) for (const i of st.items) if (!i.given && !set.has(i.id)) set.set(i.id, st.set.name);
  for (const m of MODULE_IDS) for (const [id] of levelData(m, moduleLevel(p, m) + 1)?.items || []) up.set(id, m);
  return { task, set, up, marked: (id) => isMarked(p, id) };
}
/** The tags of an item on a list: 「依頼の品」 「収集」 */
export const wantTags = (w, id) => (w.marked?.(id) ? '<span class="tag good">印</span>' : '') + (w.task.has(id) ? '<span class="tag good">依頼の品</span>' : '') + (w.set.has(id) ? '<span class="tag set">収集</span>' : '');

// ------------------------------------------------------------------ where it comes from
const inTag = (spec, d) => {
  const { tag, lo, hi } = parseTag(spec), l = d.rarity <= 5 && d.rarity >= lo && d.rarity <= hi && tagged(tag);
  return !!l && l[d.rarity - 1].includes(d.id);
};
const WORN = new Set(['weapon', 'armor', 'helmet', 'rig', 'backpack']);
/** What a leader may wear or carry. */
const LED = [...new Set(Object.keys(LOADOUTS).filter((k) => k.startsWith('boss')).flatMap((k) => [LOADOUTS[k].primary, LOADOUTS[k].armor, LOADOUTS[k].helmet].flat()).map((r) => r[0]))].filter((tag) => tag && tag[0] === '@');
const fitsIn = (d, kind) => { const g = CONTAINERS[kind] && CONTAINERS[kind].grid; return !g || (d.w <= g[0] && d.h <= g[1]) || (d.h <= g[0] && d.w <= g[1]); };
/** Names of the containers it lies in most, the likeliest first. */
function placesOf(d) {
  const out = [];
  for (const kind in TAG_TABLES) {
    if (!fitsIn(d, kind)) continue;
    const rows = TAG_TABLES[kind], all = rows.reduce((s, r) => s + r[2], 0);
    let w = rows.reduce((s, r) => s + (inTag(r[0], d) ? r[2] : 0), 0) / all;
    const tbl = LOOT_TABLES[kind];
    if (tbl && tbl.pool) { const own = tbl.pool.find((r) => r[0] === d.id); if (own) w += own[2] / tbl.pool.reduce((s, r) => s + r[2], 0); }
    if (kind === 'weapon' && d.type === 'weapon' && d.rarity < 6) w = 1;
    if (w > 0.02) out.push([kind === 'ground' ? '地面' : CONTAINERS[kind].name, w]);
  }
  return out.sort((a, b) => b[1] - a[1]).slice(0, 3).map((e) => e[0]);
}
/** Ways to get it: [{ kind: 'find'|'map'|'shop'|'barter'|'craft'|'net'|'salvage'|'task'|'set'|'dive', id, text }] */
export function sourcesOf(id, p = null) {
  const d = def(id), out = [], offer = p && salvageOffer(p, id);
  if (offer) out.push({ kind: 'salvage', id, text: p.hideout.tray.some((it) => it.id === id)
    ? '漂着網から回収' : '漂着物と交換（網 Lv ' + offer.level + '）' });
  const lock = d.type === 'key' && LOCK_BY_ID[d.lock], where = d.map || (lock && lock.map);
  if (d.coast) return [{ kind: 'find', text: (where ? DESTINATIONS[where].name : '通常の海岸') + 'の箱' }, { kind: 'shop', id: 'minato', view: 'coast', text: '取引の「沿岸市」で注文' }];
  if (DIVE_BY_ID[id]) out.push({ kind: 'dive', id, text: '調査「' + DIVE_BY_ID[id].title + '」' });
  if (d.entry) return [{ kind: 'find', text: passHint(p) }];
  if (d.vault) {
    const v = VAULT_BY_ID[d.vault];
    return [{ kind: 'find', text: DESTINATIONS[v.map].name + 'の鍵のかかっていない箱' },
      { kind: 'map', text: v.zone + 'の水際。' + v.name + 'だけを開けられる' }];
  }
  if (d.shore) out.push({ kind: 'find', text: '霧浜・潮見・黒崎・鴎崎の箱で、ごくまれに見つかる' });
  else if (d.rarity === 8) out.push({ kind: 'find', text: '赤い地区の箱か、遠凪環礁の' + CHEST.name + 'で、信じられないほどまれに見つかる' });
  else if (id === SHARD) out.push({ kind: 'find', text: '赤い地区の箱か、遠凪環礁の頭目から、まれに見つかる' });
  else if (d.rarity === 7) {
    const s = DESTINATIONS.atoll.sectors.find(s => 'relic_' + s.id === d.id);
    out.push({ kind: 'find', text: s.name + 'の頭目「' + s.boss + '」がまれに持っている' });
  } else if (d.rarity === 6) out.push({ kind: 'find', text: 'どの箱にもごくまれに。赤い地区と、錠のかかった箱ほど見つかりやすい' }, { kind: 'shop', id: 'yura', view: 'service', text: 'ありかの噂はユラが聞いてくる' });
  else if (!d.issue && !d.story) {
    const l = d.slip || d.casket ? slipPlaces(d) : placesOf(d);
    if (d.rarity === 5 ? LED.some((tag) => inTag(tag, d)) : WORN.has(d.type) || d.type === 'ammo') l.push(d.rarity === 5 ? 'ボス' : '倒した敵');
    if (l.length) out.push({ kind: 'find', text: l.join('・') });
    else if (d.slip || d.casket) out.push({ kind: 'find', text: '赤い地区の箱か、各地の頭目からまれに' });
  }
  if (where && DESTINATIONS[where]) out.push({ kind: 'map', text: DESTINATIONS[where].name + 'だけで見つかる' });
  for (const t of TRADER_IDS) {
    const T = TRADERS[t], name = T.name;
    const own = t === 'minato' ? BROKER.offers.find((o) => o.id === id) : null, base = T.base.find((o) => o.id === id);
    if (own) { out.push({ kind: 'shop', id: t, text: name + 'がいつも売っている' + (own.minLevel > 1 ? '（Lv ' + own.minLevel + ' から）' : '') }); continue; }
    if (base) { out.push({ kind: 'shop', id: t, text: name + 'がいつも売っている' + (base.lv > 1 ? '（信頼 ' + base.lv + ' から）' : '') }); continue; }
    if (d.map) continue;   // rotating stock and special finds are rolled without a map
    let from = 0;
    for (const [tag, , lv] of T.rota) for (let k = Math.max(1, lv); k <= TRUST.length; k++) {
      if (inTag('@' + tag.slice(1) + ':' + TRUST[k - 1].rar.join('-'), d)) { from = from ? Math.min(from, k) : k; break; }
    }
    if (from) out.push({ kind: 'shop', id: t, text: name + 'の店にときどき並ぶ' + (from > 1 ? '（信頼 ' + from + ' から）' : '') });
    else if (findTags(p, t).some((tag) => inTag(tag + ':4-5', d))) out.push({ kind: 'shop', id: t, text: name + 'の掘り出し物にまれに' });
  }
  for (const b of BARTER) if (b.get[0] === id) out.push({ kind: 'barter', id: b.id, by: b.by, text: TRADERS[b.by].name + 'と交換' + (b.lv > 1 ? '（信頼 ' + b.lv + ' から）' : '') });
  for (const r of RECIPES) if (r.out[0] === id) out.push({ kind: 'craft', id: r.id, text: '作業台で作る（Lv ' + r.bench + ' から）' });
  if (Object.values(NET_TABLES).some((l) => l.some((r) => r[0] === id))) out.push({ kind: 'net', text: '漂着網にかかる' });
  for (const t of ALL_TASKS) if ((t.reward.items || []).some((r) => r[0] === id)) out.push({ kind: 'task', id: t.id, text: '依頼「' + t.name + '」の報酬' });
  for (const g of GIFTS) if (g.ids.includes(id)) out.push({ kind: 'pages', text: '灯台守の日誌を' + g.at + '頁読むと手に入る' });
  if (p) for (const t of openWork(p)) if (t.goal.place && t.goal.item === id) out.push({ kind: 'task', id: t.id, text: '依頼「' + t.name + '」のあいだ、' + zoneName(t.goal.map, t.goal.place) + 'の箱にある' });
  for (const s of SETS) if ((s.reward.items || []).some((r) => r[0] === id)) out.push({ kind: 'set', id: s.id, text: '収集「' + s.name + '」の報酬' });
  return out;
}

/** Leads from a row of the card to the place it names. */
export function follow(ctx, kind, id, more = {}) {
  if (kind === 'salvage') openSalvage(ctx, id);
  else if (kind === 'task') ctx.goTab('tasks', { task: id });
  else if (kind === 'pages') ctx.goTab('records', { view: 'pages' });
  else if (kind === 'dive') ctx.goTab('records', { view: 'dive', file: id });
  else if (kind === 'set') ctx.goTab('records', { view: 'sets', set: id });
  else if (kind === 'read') ctx.goTab('records', { view: 'skills' });
  else if (kind === 'upgrade' || kind === 'craft' || kind === 'net') ctx.goTab('hideout', { id });
  else if (kind === 'barter') { const b = BARTER.find((x) => x.id === id); if (b) ctx.goTab('trade', { trader: b.by, view: 'barter', row: id }); }
  else if (kind === 'shop' && more.view === 'coast') ctx.goTab('trade', { mode: 'coast', item: more.item });
  else if (kind === 'shop') ctx.goTab('trade', { trader: id, view: more.view || 'goods', item: more.item });
}

// ------------------------------------------------------------------ the card
const USE_ICON = { salvage: 'net', dive: 'book', pages: 'book', task: 'tasks', set: 'shelf', upgrade: 'hideout', craft: 'bench', barter: 'swap', read: 'book', find: 'box', map: 'pin', shop: 'trade', net: 'net' };
const linked = (u) => (u.kind === 'find' || u.kind === 'map' ? '' : ' data-act="to" data-id="' + esc(u.id || '') + '" data-k="' + u.kind + '"' + (u.view ? ' data-v="' + u.view + '"' : ''));
export const said = (s) => (s.endsWith('。') ? tx(s) : ph(s));      // a whole sentence, or a label
function useRow(u) {
  const inner = svg(USE_ICON[u.kind]) + '<span>' + said(u.text) + '</span>', to = linked(u);
  return to ? '<button type="button" class="card-l"' + to + '>' + inner + svg('chevron', 'go') + '</button>' : '<p class="card-l">' + inner + '</p>';
}
const factHTML = (r) => '<div class="card-r' + (r.wide ? ' wide' : '') + (r.hint ? ' told' : '') + (r.tone ? ' ' + r.tone : '') + '"><dt>' + esc(r.k) + '</dt><dd>' + esc(r.v) + (r.say ? '<small>' + tx(r.say) + '</small>' : '') + (r.p !== undefined ? '<span class="bar" data-p="' + r.p + '"><i></i></span>' : '') + '</dd>' + (r.hint ? '<small class="card-hint">' + tx(r.hint) + '</small>' : '') + '</div>';

/** The guns the player has, and the names of those among them that a part goes on or a round is for. */
export const gunsOf = (p) => ownedItems(p).filter((it) => def(it).type === 'weapon');
export const fitNames = (d, guns) => [...new Set((d.type === 'part' ? gunsFor(d, guns) : d.type === 'ammo' ? guns.filter((g) => def(g).caliber === d.caliber) : []).map((g) => def(g).name))];
/** 「手持ちのケストレル ARに付く」: how the thing goes with the guns the player has. */
function fitHTML(p, d) {
  if (d.type !== 'part' && d.type !== 'ammo') return '';
  const mine = fitNames(d, gunsOf(p)), to = fitsText(d);
  return '<p class="card-fit' + (mine.length ? ' good' : '') + '">' + svg(mine.length ? 'check' : 'x') + '<span>' + ph(mine.length ? '手持ちの ' + mine.slice(0, 2).join('、') + (mine.length > 2 ? 'など' : '') + (d.type === 'part' ? ' に付く' : ' で使える') : '合う銃を持っていない') +
    (to ? '<small>' + ph('対応：' + to) + '</small>' : '') + '</span></p>';
}

/** The gun the player carries in the place this one would take, unless it is that gun. */
function carried(p, it, d) {
  const w = p?.loadout?.[d.slot === 'primary' ? 'primary' : 'secondary'];
  return w && w !== it && w.u !== it.u && def(w).type === 'weapon' ? w : null;
}

const markText = (on) => svg('star') + '<span>' + (on ? '印を外す' : '印を付ける') + '</span>';
/** The control on a known item and on a silhouette is identical. No name in the label. */
export function markButton(p, id) {
  const on = isMarked(p, id);
  return '<button type="button" class="card-l card-mark" data-act="pin-kind" aria-pressed="' + on + '">' + markText(on) + '</button>';
}
export function pressMark(b, p, id) {
  const on = b.getAttribute('aria-pressed') !== 'true';
  if (p !== G.profile || !setMarked(p, id, on)) return;
  b.setAttribute('aria-pressed', String(on));
  b.innerHTML = markText(on);
  App.sfx('ui_click'); App.save();
  App.toast(on ? '印を付けた。同じ品はまとめ売りに含まれない' : '印を外した', 'good');
}

/**
 * Open the card of an item. Resolves with { act, n } of the button pressed, or null.
 * @param {string|object} x id, definition or instance
 * @param {object} ctx the hub (to follow the links)
 * @param {object} [o] { head (html under the name), note (html above the buttons), max (packs that can be taken: a stepper),
 *   total(n) → html, acts: [{ act, label, primary, off }], plain: no links (it would lead away from an open question) }
 */
export async function itemCard(x, ctx, o = {}) {
  const p = G.profile, it = typeof x === 'string' ? { id: x } : x.type ? { id: x.id } : x, d = def(it);
  const marked = isMarked(p, d.id), luck = charmSay(it);
  const uses = safe(() => usesOf(p, d.id), []) || [], from = safe(() => sourcesOf(d.id, p), []) || [], have = safe(() => ownedCount(p, d.id), 0);
  let n = 1;
  const amount = () => (o.max > 1 ? '<div class="qty" role="group" aria-label="数量" data-padrep><button class="qb" type="button" data-act="less" aria-label="減らす"' + (n <= 1 ? ' disabled' : '') + '>' + svg('minus') + '</button><b class="num" aria-live="polite">' + n +
    '</b><button class="qb" type="button" data-act="more" aria-label="増やす"' + (n >= o.max ? ' disabled' : '') + '>' + svg('plus') + '</button></div>' : '') + (o.total ? '<span class="card-sum">' + o.total(n) + '</span>' : '');
  const gun = d.type === 'weapon' && !d.missing, hand = gun ? carried(p, it, d) : null;
  const bars = gun ? verdictHTML(it, { than: hand, word: '装備中の' }) : '';
  const kind = kindName(d), rows = factRows(it, hands()).filter((r) => r.k !== '種類' && (it.u || r.k !== '数量')), goods = d.type === 'valuable' || d.type === 'junk';
  const list = (title, l, none, max = 5) => '<section class="card-s"><h4>' + title + '</h4>' + (l.slice(0, max).map(useRow).join('') || '<p class="card-none">' + none + '</p>') + (l.length > max ? '<p class="card-none">ほか ' + (l.length - max) + ' 件</p>' : '') + '</section>';
  const s = sheet('<header class="card-top r' + d.rarity + '"><span class="card-pic">' + itemImg(d, false, '', 96) + '</span><div class="card-id"><h3>' + nm(d.name) + '</h3><p>' + rarityTag(d) + '<span>' + esc(kind) + '</span>' + (luck && luck.t ? '<b class="luck-tag' + (luck.on ? '' : ' rest') + '">' + luck.t + '</b>' : '') + '<span class="num">' + itemWeight(it.n ? it : { id: d.id }).toFixed(2).replace(/0$/, '') + ' kg</span></p>' + (o.head || '') + '</div>' +
      '<button type="button" class="st-x" data-close aria-label="閉じる">' + svg('x') + '</button></header>' +
    '<div class="card-body scroll"><div class="card-a">' + bars + '<p class="card-desc">' + tx(d.desc) + '</p><dl class="card-rows">' + rows.map(factHTML).join('') + '</dl>' + crewHTML(d) + (luck && luck.why ? '<p class="card-luck">' + tx(luck.why) + '</p>' : '') + fitHTML(p, d) + '</div>' +
      '<div class="card-b">' + '<p class="card-own">' + svg('stash') + (have ? '所持 <b class="num">' + fmt(have) + '</b>' + (d.stack ? '発' : '点') : '持っていない') + '</p>' + (ctx && !o.plain && !d.issue && !d.missing && !it.issued ? markButton(p, d.id) : '') + (uses.length || goods ? list('使い道', uses, '売る以外の使い道は、いまはない') : '') + list('手に入れる', from, '店にも棚にも並ばない', 6) + '</div></div>' +
    (o.acts || o.note ? '<footer class="card-foot">' + (o.note || '') + '<div class="card-do"><div class="card-n">' + amount() + '</div>' + (o.acts || []).map((a) => '<button type="button" class="btn' + (a.primary ? ' primary' : '') + '" data-act="do" data-v="' + a.act + '"' + (a.off ? ' aria-disabled="true"' : '') + '>' + a.label + '</button>').join('') + '</div></footer>' : ''),
  { cls: 'card' + (o.cls ? ' ' + o.cls : ''), label: d.name, click(b, sh) {
    const act = b.dataset.act;
    if (act === 'pin-kind') { pressMark(b, p, d.id); return; }
    if (act === 'less' || act === 'more') {
      n = Math.max(1, Math.min(o.max, n + (act === 'more' ? 1 : -1)));
      App.sfx('ui_click');
      const box = sh.root.querySelector('.card-n');
      box.innerHTML = amount();
      (box.querySelector('[data-act="' + act + '"]:not(:disabled)') || box.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
    } else if (act === 'do') { if (b.getAttribute('aria-disabled') === 'true') App.sfx('ui_error'); else sh.close({ act: b.dataset.v, n }); }
    else if (act === 'to' && ctx) sh.close({ act: 'to', kind: b.dataset.k, id: b.dataset.id, view: b.dataset.v });
  } });
  if (s.root) dress(s.root);
  const r = await s.done;
  if (p === G.profile && marked !== isMarked(p, d.id)) ctx?.rerender?.();
  if (r && r.act === 'to') { follow(ctx, r.kind, r.id, { view: r.view, item: d.id }); return null; }
  return r;
}
