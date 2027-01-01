// 図鑑 and 収集 (inside 記録). 図鑑: all items as a windowed wall, dark shapes for what the player has never had in hand, a counter
// for every kind, class and rarity, a search. 収集: the 58 collections, what the stash could give, what they bring for good.
import { App } from '../core/app.js';
import { G } from '../core/state.js';
import { converting } from '../core/keys.js';
import { esc, fmt } from '../core/util.js';
import { def } from '../game/itemutil.js';
import { inDex, isMarked, handIn, perksOf, SETS, setState, setStates } from '../game/dex.js';
import { CAT_NAMES, ITEMS, RARITY_NAMES, TYPE_NAMES } from '../data/items.js';
import { CALIBERS, PART_SLOTS, WCLASS } from '../data/gunsys.js';
import { VAULT_BY_ID } from '../data/vaults.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { DESTINATIONS } from '../data/maps.js';
import { DIVE_BY_ID } from '../data/dives.js';
import { TIDE } from '../data/tide.js';
import { TREK } from '../data/trek.js';
import { COAST as MARKET } from '../data/coast.js';
import { MARKET_GROUPS, marketGroup } from '../game/coastshop.js';
import SOUNDINGS from '../data/cat/soundings.js';
import { DAYBREAK } from '../data/dawn.js';
import { perkText } from '../data/sets.js';
import { TRADERS } from '../data/traders.js';
import { gradeBadge } from './itemfacts.js';
import { confirmDialog, nm, ph, tx } from './dialog.js';
import { foldHTML, itemImg, longList, safe, sheet, svg, toggleFold } from './kitui.js';
import { follow, itemCard, markButton, pressMark, kindName, rarityTag, said, sourcesOf, wantsOf } from './itemui.js';
import { finder, kindRank, readAhead } from './invlist.js';
import { face } from './faceui.js';
import { trustNews } from './shopui.js';

const names = (t) => Object.entries(t).map(([k, v]) => [k, v.name || v]);
/** The classes inside a type: [key of an item, [[id, name]]] */
const SUBS = {
  weapon: [(d) => d.wclass, names(WCLASS)], part: [(d) => d.slot, names(PART_SLOTS)], ammo: [(d) => d.caliber, names(CALIBERS)],
  key: [(d) => d.entry || VAULT_BY_ID[d.vault]?.map || LOCK_BY_ID[d.lock]?.map || 'all', [...names(DESTINATIONS), ['all', '共通の鍵']]],
  valuable: [(d) => d.cat, names(CAT_NAMES)], junk: [(d) => d.cat, names(CAT_NAMES)],
};
let all = null;
/** Everything the wall can show, in its order: made when the book is opened for the first time, not while the game starts. */
const everything = () => all || (all = Object.values(ITEMS).filter((d) => !d.issue).map((d, i) => ({ d, i, r: kindRank(d), sub: SUBS[d.type] ? SUBS[d.type][0](d) : '' }))
  .sort((a, b) => a.r - b.r || a.d.rarity - b.d.rarity || a.i - b.i));
const RARITIES = [1, 2, 3, 4, 5, 6, 7, 8];

// A second way into the same catalogue: what came together in one update. A regional piece counts once in its family and once in
// its district. Keep the ordinary kind totals disjoint. The regional filter is entitlement by map, not every potential drop.
const COAST = { port: '霧浜限定', refinery: '潮見限定', shipyard: '黒崎限定' };
const GROUP = {
  weapon: '新しい武器', gear: '新しい装備', part: '新しい部品', ammo: '新しい弾薬', throw: '新しい投げ物',
  tool: '新しい工具', med: '新しい薬', food: '食料・飲料', goods: '素材・貴重品', book: '手引き書',
};
/** { name, ids, subs: { family or district: name } }, the newest first */
const CHAPTERS = {
  market: { name: '沿岸市', ids: new Set(MARKET.map(d => d.id)), subs: MARKET_GROUPS },
  dawn: { name: '霧が晴れる日', ids: new Set(DAYBREAK.map(d => d.id)), subs: { ...GROUP, charm: 'お守り', slip: '札と地図' } },
  soundings: { name: '海図の余白', ids: new Set(SOUNDINGS.map(d => d.id)), subs: { weapon: '銃', gear: '防具・装備' } },
  trek: { name: '渡りの支度', ids: new Set(TREK.map((d) => d.id)), subs: GROUP },
  tide: { name: '潮の記憶', ids: new Set(TIDE.map((d) => d.id)), subs: { ...COAST, ...GROUP } },
};
const family = (d) => d.coast ? marketGroup(d) : d.cat === 'book' ? 'book' : d.type === 'valuable' || d.type === 'junk' ? 'goods' : Object.hasOwn(GROUP, d.type) || d.type === 'charm' || d.type === 'slip' ? d.type : 'gear';
const inGroup = (ch, d, sub) => ch.ids.has(d.id) && (!sub || d.map === sub || family(d) === sub);

const look = { type: 'all', sub: '', rar: 0, own: '', q: '' };   // what the wall shows, for this session
/** 秘宝級 and 暁級 are not in every chapter: the filter goes where there is nothing of it, and with it its button. */
const rarGone = () => { const ch = CHAPTERS[look.type]; if (ch && look.rar > 6 && !everything().some(({ d }) => d.rarity === look.rar && inGroup(ch, d, look.sub))) look.rar = 0; };
let reads = null;                                                // the reading matcher of the search (kana.js)
let set = null;                                                  // the collection another screen led to
const folds = Object.create(null);
export function resetDex() { Object.assign(look, { type: 'all', sub: '', rar: 0, own: '', q: '' }); set = null; for (const k in folds) delete folds[k]; }

/** All counters in one pass: { have, of, type: { id: [have, of] }, sub: { 'type:sub': … }, rar: { n: … } } */
export function dexTally(p, scope = look) {
  const l = everything(), t = { have: 0, of: l.length, marked: [0, 0], type: {}, sub: {}, rar: {}, localRar: {} };
  for (const k in CHAPTERS) t[k] = {};
  const add = (o, k, n) => { const c = o[k] || (o[k] = [0, 0]); c[0] += n; c[1]++; };
  for (const { d, sub } of l) {
    const n = inDex(p, d.id) ? 1 : 0;
    t.have += n;
    if (isMarked(p, d.id)) {
      t.marked[0] += n; t.marked[1]++;
      if (scope.type === 'marked') add(t.localRar, d.rarity, n);
    }
    add(t.type, d.type, n); add(t.rar, d.rarity, n);
    if (sub) add(t.sub, d.type + ':' + sub, n);
    for (const k in CHAPTERS) {
      if (!CHAPTERS[k].ids.has(d.id)) continue;
      add(t[k], 'all', n);
      add(t[k], family(d), n);
      if (d.map && CHAPTERS[k].subs[d.map]) add(t[k], d.map, n);
      if (scope.type === k && inGroup(CHAPTERS[k], d, scope.sub)) add(t.localRar, d.rarity, n);
    }
  }
  return t;
}
/** What the wall shows: [{ d, known }]. The search never gives away the name of a thing the player does not know. */
export function dexRows(p, o = look) {
  const f = o.q.trim() ? finder(o.q, reads) : null, out = [];
  for (const e of everything()) {
    if (o.rar && e.d.rarity !== o.rar) continue;
    if (o.type === 'marked') { if (!isMarked(p, e.d.id)) continue; }
    else if (CHAPTERS[o.type]) { if (!inGroup(CHAPTERS[o.type], e.d, o.sub)) continue; }
    else if ((o.type !== 'all' && e.d.type !== o.type) || (o.sub && e.sub !== o.sub)) continue;
    const known = inDex(p, e.d.id);
    if ((o.own === 'yes' && !known) || (o.own === 'no' && known)) continue;
    const rank = f ? f(e.d) : 1;
    if (!rank || (!known && f && rank !== 1)) continue;
    out.push({ d: e.d, known, rank, marked: isMarked(p, e.d.id) });
  }
  return f ? out.sort((a, b) => b.known - a.known || b.rank - a.rank) : out;
}

// ------------------------------------------------------------------ 図鑑
const bar = (c) => '<span class="bar" data-p="' + (c[1] ? c[0] / c[1] : 0).toFixed(3) + '"><i></i></span>';
const count = (c) => '<span class="dx-ct"><b class="num">' + fmt(c[0]) + '</b><small class="num">/' + fmt(c[1]) + '</small></span>';
/** The kinds as a list; the classes of the chosen one stand below it. */
function kindList(t, open = look.type) {
  const row = (type, sub, name, c) => { const on = look.type === type && look.sub === sub; return '<button type="button" class="dx-k' + (sub ? ' sub' : '') + (on ? ' on' : '') + '" data-act="kind" data-k="' + type + '" data-v="' + sub + '" aria-pressed="' + on + '"><span>' + (CHAPTERS[type] ? ph(name) : esc(name)) + '</span>' + count(c) + bar(c) + '</button>'; };
  const chapters = Object.entries(CHAPTERS).map(([ch, c]) => row(ch, '', c.name, t[ch].all) + (open === ch ? Object.entries(c.subs).filter(([k]) => t[ch][k])
    .map(([k, label]) => row(ch, k, label, t[ch][k])).join('') : '')).join('');
  return row('all', '', 'すべて', [t.have, t.of]) + row('marked', '', '印を付けた品', t.marked) + chapters + Object.keys(TYPE_NAMES).filter((k) => t.type[k]).map((k) => row(k, '', TYPE_NAMES[k], t.type[k]) +
    (open === k && SUBS[k] ? SUBS[k][1].filter(([s]) => t.sub[k + ':' + s]).map(([s, n]) => row(k, s, n, t.sub[k + ':' + s])).join('') : '')).join('');
}
const subName = () => (SUBS[look.type] ? SUBS[look.type][1].find(([k]) => k === look.sub)?.[1] : '');
const kindLabel = () => CHAPTERS[look.type] ? CHAPTERS[look.type].subs[look.sub] || CHAPTERS[look.type].name
  : look.type === 'marked' ? '印を付けた品' : look.type === 'all' ? 'すべて' : look.sub ? subName() : TYPE_NAMES[look.type];

function cell(o) {
  const d = o.d;
  return '<button type="button" class="dx-c r' + d.rarity + (o.known ? '' : ' dark') + '" data-act="thing" data-id="' + esc(d.id) + '" aria-label="' + (o.known ? esc(d.name) : '未入手の' + esc(kindName(d))) + (o.marked ? ' 印あり' : '') + '"><span class="dx-p">' + itemImg(d, false, '', 60, !o.known) + (o.known ? gradeBadge(d) : '<i>？</i>') + (o.marked ? svg('star', 'dx-pin') : '') + '</span>' +
    (o.known ? '<span class="dx-n">' + esc(d.short || d.name) + '</span>' : '') + '</button>';
}

export function dexHTML(p) {
  const t = dexTally(p), rarity = look.type === 'marked' || CHAPTERS[look.type] ? t.localRar : t.rar;
  const own = '<div class="dx-own" role="group" aria-label="入手">' + [['yes', '入手済み'], ['no', '未入手']].map(([k, l]) => '<button type="button" class="dx-b' + (look.own === k ? ' on' : '') + '" data-act="own" data-v="' + k + '" aria-pressed="' + (look.own === k) + '">' + l + '</button>').join('') + '</div>';
  return '<div class="dx"><aside class="dx-side">' +
    '<div class="dx-sum"><b class="num">' + fmt(t.have) + '</b><small class="num">/ ' + fmt(t.of) + '</small><span>種</span>' + bar([t.have, t.of]) + '</div>' + own +
    '<div class="dx-find"><button type="button" class="dx-b dx-open" data-act="kinds"><span>' + esc(kindLabel()) + '</span>' + svg('chevron') + '</button>' +
      '<label class="dx-q">' + svg('search') + '<input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" placeholder="名前や種類" aria-label="図鑑を検索" value="' + esc(look.q) + '"></label></div>' +
    '<div class="dx-kinds scroll" data-sk="kinds">' + kindList(t) + '</div></aside>' +
    '<div class="dx-main"><div class="dx-rar" role="group" aria-label="希少度">' + RARITIES.filter(r => r < 7 || rarity[r] || look.rar === r).map((r) => { const c = rarity[r] || [0, 0]; return '<button type="button" class="dx-r r' + r + (look.rar === r ? ' on' : '') + '" data-act="rar" data-v="' + r + '" aria-pressed="' + (look.rar === r) + '" aria-label="' + RARITY_NAMES[r] + ' ' + c[0] + '/' + c[1] + '"><i></i><b class="num">' + c[0] + '</b><small class="num">/' + c[1] + '</small></button>'; }).join('') + '</div>' +
    '<p class="dx-say"></p><div class="dx-wall scroll" data-sk="wall"></div></div></div>';
}

/** Builds the wall. After a letter in the search field only this is made anew: the field keeps its focus. */
function wall(pane) {
  const box = pane.querySelector('.dx-wall'), rows = dexRows(G.profile), say = pane.querySelector('.dx-say');
  for (const l of pane._lists || []) l.end();
  pane._lists = [];
  box.innerHTML = rows.length ? '<div class="dx-w"></div>' : '<p class="dx-none">' + ph(look.q ? '「' + look.q.trim() + '」に当たる品はない。|未入手の品は名前では探せない。' : look.type === 'marked' && !look.own && !look.rar ? '集めたい品の詳細で|「印を付ける」を押すと、|ここに並ぶ。' : look.own === 'yes' ? 'まだ1点も手にしていない。|持ち帰るか買えば、ここに載る。' : 'この条件に合う品はない。|絞り込みを変えてみよう。') + '</p>';
  const has = rows.filter((o) => o.known).length;
  say.innerHTML = '<span>' + (look.rar ? '<span class="rar r' + look.rar + '">' + RARITY_NAMES[look.rar] + '</span>' : '') + esc(kindLabel()) + '</span><span class="num">' + fmt(has) + ' / ' + fmt(rows.length) + '</span>';
  if (!rows.length) return;
  const w = box.clientWidth, low = box.clientHeight < 240;
  longList(pane, box.firstChild, box, { n: rows.length, h: low ? 82 : 96, min: w < 420 ? 82 : 94, gap: 6, html: (i) => cell(rows[i]) });
}
export function dexMount(pane) {
  wall(pane);
  const q = pane.querySelector('.dx-q input');
  let t = 0;
  q.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      look.q = q.value;
      const go = () => { if (q.isConnected) { pane.querySelector('.dx-wall').scrollTop = 0; wall(pane); } };
      if (look.q && !reads) import('./kana.js').then((m) => { reads = m.reads; }).catch(() => { /* names only */ }).then(go); else go();
    }, 120);
  });
  q.addEventListener('focus', () => import('./kana.js').then((m) => { reads = m.reads; readAhead(everything().map((e) => e.d), reads); }).catch(() => { /* names only */ }), { once: true });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !converting(e)) q.blur(); });
}

/** A thing the player has never had in hand: its shape, its kind, and where to look. `named`: somebody asks for it by its name. */
async function darkCard(id, ctx, named) {
  const p = G.profile, marked = isMarked(p, id);
  const d = def(id), from = (safe(() => sourcesOf(id, named ? G.profile : null), []) || []).slice(0, 5);
  const ICON = { salvage: 'net', dive: 'book', find: 'box', map: 'pin', shop: 'trade', barter: 'swap', craft: 'bench', net: 'net', task: 'tasks', set: 'shelf' };
  const s = sheet('<header class="card-top r' + d.rarity + '"><span class="card-pic">' + itemImg(d, false, '', 96, true) + '</span><div class="card-id"><h3>' + (named ? nm(d.name) : '未入手の品') + '</h3><p>' + rarityTag(d) + '<span>' + esc(kindName(d)) + '</span></p></div>' +
    '<button type="button" class="st-x" data-close aria-label="閉じる">' + svg('x') + '</button></header><div class="card-body one scroll"><section class="card-s"><h4>手がかり</h4>' +
    (from.map((u) => (u.kind === 'find' || u.kind === 'map' ? '<p class="card-l">' + svg(ICON[u.kind]) + '<span>' + said(u.text) + '</span></p>' : '<button type="button" class="card-l" data-act="to" data-k="' + u.kind + '" data-id="' + esc(u.id || '') + '"' + (u.view ? ' data-v="' + u.view + '"' : '') + '>' + svg(ICON[u.kind]) + '<span>' + ph(u.text) + '</span>' + svg('chevron', 'go') + '</button>')).join('') || '<p class="card-none">だれも行方を知らない</p>') +
    '</section>' + markButton(p, id) + '<p class="card-none">' + ph(from.some((u) => u.kind === 'dive') ? '持ち帰ると、|名前と説明が図鑑に載る' : '一度でも手にすると、|名前と説明が図鑑に載る') + '</p></div>', { cls: 'card dim', label: named ? d.name : '未入手の品', click(b, sh) { if (b.dataset.act === 'pin-kind') { pressMark(b, p, id); return; } sh.close({ k: b.dataset.k, id: b.dataset.id, v: b.dataset.v }); } });
  const r = await s.done;
  if (p === G.profile && marked !== isMarked(p, id)) ctx.rerender();
  if (r) follow(ctx, r.k, r.id, { view: r.v, item: named ? id : undefined });
}

/** The kinds in a sheet: where there is no room for the list beside the wall. */
async function kindSheet(p, ctx) {
  const t = dexTally(p);
  let open = look.type;
  const s = sheet('<header class="hd-top"><div class="card-id"><h3>図鑑の分類</h3></div><button type="button" class="st-x" data-close aria-label="閉じる">' + svg('x') + '</button></header><div class="dx-kinds scroll">' + kindList(t) + '</div>',
    { cls: 'card dx-dlg', label: '図鑑の分類', click(b, sh) {
      const k = b.dataset.k, sub = b.dataset.v;
      App.sfx('ui.tab');
      look.type = k; look.sub = sub;
      rarGone();
      if (!sub && (SUBS[k] || CHAPTERS[k]) && open !== k) {          // its classes come up first; a second tap takes all of it
        open = k;
        const box = sh.root.querySelector('.dx-kinds');
        box.innerHTML = kindList(t);
        for (const e of box.querySelectorAll('[data-p]')) e.style.setProperty('--p', e.dataset.p);
        box.querySelector('.on').scrollIntoView({ block: 'start', behavior: 'instant' });
        return;
      }
      sh.close(true);
    } });
  await s.done;
  if (G.profile === p) { fromTop = true; ctx.rerender(); }
}
let fromTop = false;    // the wall has other things on it: it starts at its top
export const wallMoved = () => { const v = fromTop; fromTop = false; return v; };

// ------------------------------------------------------------------ 収集
/** Collections by what can be done: { give, open, done } of setState(). */
export function setsBy(p) {
  const out = { give: [], open: [], done: [] };
  for (const st of setStates(p)) (st.done ? out.done : st.ready ? out.give : out.open).push(st);
  const near = (st) => st.given / st.items.length;
  out.open.sort((a, b) => near(b) - near(a));
  return out;
}
/** How many collections the stash could give something to (the mark on the sub tab). */
export const setsReady = (p) => setStates(p).filter((s) => s.ready).length;

function setCard(p, st) {
  const s = st.set, r = s.reward, now = st.items.filter((i) => i.have).length, T = TRADERS[s.by], perk = perkText(r.perk);
  const piece = (i) => {
    const d = def(i.id), known = inDex(p, i.id), state = i.given ? 'given' : i.have ? 'have' : 'miss';
    const title = !known && DIVE_BY_ID[i.id] ? '調査「' + DIVE_BY_ID[i.id].title + '」' : d.name;
    return '<button type="button" class="cs-p r' + d.rarity + ' ' + state + '" data-act="piece" data-id="' + esc(i.id) + '" aria-label="' + esc(title) + '（' + { given: '納めた', have: '倉庫にある', miss: 'まだない' }[state] + '）">' + itemImg(d, false, '', 44, !known && !i.given) + (i.given || i.have ? '<i>' + svg(i.given ? 'check' : 'stash') + '</i>' : '') + '</button>';
  };
  return '<article class="panel cs' + (st.done ? ' done' : now ? ' give' : '') + (s.id === set ? ' found' : '') + '" data-set="' + s.id + '"><header class="tk-h"><span class="tk-face">' + face(s.by) + '</span><div class="tk-id"><h4 class="tk-name">' + ph(s.name) + '</h4><span class="tk-by">' + esc(T.name) + 'の頼み</span></div><b class="cs-n num">' + st.given + '/' + st.items.length + '</b></header>' +
    '<p class="tk-desc">' + tx(s.desc) + '</p><div class="cs-ps">' + st.items.map(piece).join('') + '</div>' +
    (perk ? '<p class="cs-perk">' + svg('star') + '<span>' + (st.done ? '' : '<small>そろうと、ずっと</small>') + ph(perk) + '</span></p>' : '') +
    (st.done ? '' : '<div class="tk-rw"><span class="tk-rw-l">報酬</span><b class="num">' + fmt(r.cr) + ' CR</b><span class="tk-tr">' + esc(T.name) + 'の信頼 <b class="num">+' + fmt(r.trust) + '</b></span>' +
      (r.items || []).map(([id, k]) => { const d = def(id); return '<button type="button" class="tk-ri r' + d.rarity + '" data-act="gift" data-id="' + esc(id) + '" aria-label="' + esc(d.name) + ' ' + k + '点">' + itemImg(d) + '<b class="num">×' + k + '</b></button>'; }).join('') + '</div>') +
    (now ? '<div class="tk-foot"><button type="button" class="btn primary" data-act="give" data-id="' + s.id + '">倉庫から' + now + '点納める</button></div>' : '') + '</article>';
}

export function setsHTML(p) {
  const by = setsBy(p), perks = Object.entries(perksOf(p));
  const sec = (title, list, note = '') => (list.length ? '<h3 class="tk-sec">' + title + '<span class="num">' + list.length + '</span>' + (note ? '<small>' + note + '</small>' : '') + '</h3><div class="tk-grid">' + list.map((s) => setCard(p, s)).join('') + '</div>' : '');
  return '<div class="css"><section class="panel cs-sum"><div class="cs-of"><b class="num">' + by.done.length + '</b><small class="num">/ ' + SETS.length + '</small><span>組そろえた</span></div>' +
    (perks.length ? '<div class="cs-on"><h3>いま効いている効果</h3><ul>' + perks.map(([k, v]) => '<li>' + ph(perkText({ [k]: v })) + '</li>').join('') + '</ul></div>'
      : '<p>' + ph('頼まれた品を倉庫から納める。|1組そろうと報酬が出て、|多くは出撃や取引にずっと効く。') + '</p>') + '</section>' +
    sec('納められる', by.give, '納めた品は戻らない') + sec('集めている', by.open) +
    (by.done.length ? foldHTML(folds, 'done', '<b>そろった</b><span class="tk-fold-n"><b class="num">' + by.done.length + '</b>組</span>', '', '<div class="tk-grid">' + by.done.map((s) => setCard(p, s)).join('') + '</div>', 'tk-fold') : '') + '</div>';
}
export function setsMount(pane) {
  if (!set) return;
  const card = pane.querySelector('[data-set="' + CSS.escape(set) + '"]');
  set = null;
  if (card) requestAnimationFrame(() => card.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

async function give(p, id, ctx) {
  const st = setState(p, id), mine = st.items.filter((i) => i.have).map((i) => i.id), W = wantsOf(p), last = st.given + mine.length === st.items.length;
  if (!mine.length) return;
  const also = mine.filter((i) => W.task.has(i) || W.up.has(i)).map((i) => def(i).name + '（' + (W.task.has(i) ? '依頼「' + W.task.get(i) + '」' : '隠れ家の強化') + '）');
  App.sfx('ui_click');
  if (!(await confirmDialog('「' + st.set.name + '」に' + mine.length + '点を納めます。' + (last ? 'これですべてそろいます。' : '') + '\n' + mine.map((i) => def(i).name).join('、') + '\n納めた品は戻りません。' + (also.length ? '\nほかでも必要な品：' + also.join('、') : ''), '納める'))) return;
  if (G.profile !== p) return;
  const r = safe(() => handIn(p, id), { ok: false, msg: '' });
  if (!r.ok) { App.sfx('ui_error'); if (r.msg) App.toast(r.msg, 'warn'); return; }
  App.save();
  App.sfx(r.done ? 'levelup' : 'ui_task');
  if (r.done) folds.done = false; else App.toast(r.msg, 'good');
  ctx.header(); ctx.rerender();
  if (r.done) await complete(st.set, ctx);
  trustNews(st.set.by, r.trust);
}
/** The moment a collection is complete: all its pieces in a row, and what it brings. */
async function complete(s) {
  const perk = perkText(s.reward.perk);
  await sheet('<div class="cs-done"><span class="cs-ring">' + face(s.by) + '</span><p class="cs-k">収集がそろった</p><h3>' + ph(s.name) + '</h3><div class="cs-ps">' + s.items.map((i) => '<span class="cs-p given r' + def(i).rarity + '">' + itemImg(def(i), false, '', 44) + '</span>').join('') + '</div>' +
    (perk ? '<p class="cs-perk">' + svg('star') + '<span><small>これからずっと</small>' + ph(perk) + '</span></p>' : '') +
    '<p class="cs-got"><b class="num">+' + fmt(s.reward.cr) + ' CR</b>' + (s.reward.items || []).map(([id, n]) => '<span>' + nm(def(id).name) + (n > 1 ? ' ×' + n : '') + '</span>').join('') + '</p><button type="button" class="btn primary" data-close>閉じる</button></div>', { cls: 'card cs-dlg', label: s.name + 'がそろった' }).done;
}

// ------------------------------------------------------------------ taps
/** Come here from another screen: { set } or { type, rar, own } */
export function openDex(o) {
  if (o.set && SETS.some((s) => s.id === o.set)) { set = o.set; if (setState(G.profile, o.set).done) folds.done = true; }
  if (o.type || o.rar || o.own) Object.assign(look, { type: 'all', sub: '', rar: 0, own: '', q: '' }, { type: o.type || 'all', rar: o.rar || 0, own: o.own || '' });
}
export function dexClick(act, btn, ctx, e) {
  const p = G.profile, id = btn.dataset.id, v = btn.dataset.v;
  const again = () => { App.sfx('ui.tab'); fromTop = true; ctx.rerender(); };
  switch (act) {
    case 'kind':
      look.type = btn.dataset.k; look.sub = v;
      rarGone();
      again(); return true;
    case 'kinds': App.sfx('ui_click'); kindSheet(p, ctx); return true;
    case 'rar': look.rar = look.rar === Number(v) ? 0 : Number(v); again(); return true;
    case 'own': look.own = look.own === v ? '' : v; again(); return true;
    case 'thing': App.sfx('ui_click'); if (inDex(p, id)) itemCard(id, ctx); else darkCard(id, ctx, false); return true;
    case 'piece':
      App.sfx('ui_click');
      if (inDex(p, id)) itemCard(id, ctx);
      else if (DIVE_BY_ID[id]) ctx.goTab('records', { view: 'dive', file: id });
      else darkCard(id, ctx, true);
      return true;
    case 'gift': App.sfx('ui_click'); itemCard(id, ctx); return true;
    case 'give': give(p, id, ctx); return true;
    case 'fold': toggleFold(folds, btn, e, '.cs'); App.sfx('ui_click'); return true;
    default: return false;
  }
}
