// Hideout (隠れ家) logic: permanent upgrades, bench crafting, the drift net and raid perks. Pure data logic on a
// profile object (no DOM). Data lives in js/data/hideout.js.
// Every cost is paid from the STASH only (bags stored in the stash included), never from the loadout. Free-issue
// items (it.issued) and partly used meds never count. Every action is all-or-nothing: it runs on a copy of the
// stash and commits only when everything worked.
import { GRIDS } from '../config.js';
import { fmt } from '../core/util.js';
import { DEED, skillOf, train } from './skills.js';
import { def, newItem } from './itemutil.js';
import { makeGrid, autoPlace } from './inventory.js';
import { dexNote } from './dex.js';
import { storyPerk } from './campaign.js';
import { MODULES, MODULE_IDS, HIDEOUT_MAX, RECIPES, NET_TABLES, NET_MIN_RAID_TIME } from '../data/hideout.js';

export { MODULES, MODULE_IDS, HIDEOUT_MAX, RECIPES, NET_TABLES, NET_MIN_RAID_TIME };

const clone = (x) => JSON.parse(JSON.stringify(x));

/** A fresh hideout: nothing built, empty tray. */
export function defaultHideout() { return { bench: 0, store: 0, net: 0, med: 0, safe: 0, comms: 0, tray: [] }; }

/** Normalise p.hideout (adds it to old saves) and grow the safe pouch to the 金庫 size. Returns p.hideout. */
export function ensureHideout(p) {
  if (!p || typeof p !== 'object') return null;
  if (!p.hideout || typeof p.hideout !== 'object' || Array.isArray(p.hideout)) p.hideout = defaultHideout();
  const h = p.hideout;
  for (const id of MODULE_IDS) h[id] = Math.max(0, Math.min(MODULES[id].levels.length, Math.floor(Number(h[id]) || 0)));
  h.tray = Array.isArray(h.tray) ? h.tray.filter((it) => it && typeof it === 'object' && typeof it.id === 'string') : [];
  growPouch(p);
  growStash(p);
  return h;
}

/** Built level of a module (0 = not built). Read-only. */
export function moduleLevel(p, id) {
  const m = MODULES[id];
  const v = Math.floor(Number(p && p.hideout && p.hideout[id]) || 0);
  return m ? Math.max(0, Math.min(m.levels.length, v)) : 0;
}

/** Level data of a module (lv 1..max) or null. */
export function levelData(id, lv) {
  const m = MODULES[id];
  return m && lv >= 1 ? m.levels[lv - 1] || null : null;
}

// ------------------------------------------------------------------ paying from the stash
/** Can stash item `it` pay for one unit of cost `id`? Never issued items, partly used meds or filled bags. */
export function payable(it, id) {
  if (!it || it.id !== id || it.issued) return false;
  const d = def(it);
  if (d.type === 'med' && d.uses > 1 && (it.q ?? d.uses) < d.uses) return false;
  if (it.g && it.g.items && it.g.items.length) return false;
  return true;
}

/** Payable units of `id` in a grid (recursing into bags). */
function countIn(grid, id) {
  let c = 0;
  const walk = (g) => { for (const e of g.items) { if (payable(e.it, id)) c += e.it.n || 1; if (e.it.g) walk(e.it.g); } };
  if (grid && grid.items) walk(grid);
  return c;
}

/** Units of `id` the stash can pay with (what the UI shows as "have"). */
export function stashCount(p, id) { return countIn(p && p.stash, id); }

/** Remove n payable units of `id` from a grid (loose items first, smallest stacks first). Returns units removed. */
function takeFrom(grid, id, n) {
  const found = [];
  const walk = (g, depth) => {
    for (const e of g.items) {
      if (payable(e.it, id)) found.push({ g, e, depth });
      if (e.it.g) walk(e.it.g, depth + 1);
    }
  };
  walk(grid, 0);
  found.sort((a, b) => a.depth - b.depth || (a.e.it.n || 1) - (b.e.it.n || 1));
  let left = n;
  for (const { g, e } of found) {
    if (left <= 0) break;
    const have = e.it.n || 1;
    if (have <= left) { left -= have; g.items.splice(g.items.indexOf(e), 1); }
    else { e.it.n = have - left; left = 0; }
  }
  return n - left;
}

/** Put n units of `id` into a grid, splitting stacks. Returns units that did not fit. */
function giveInto(grid, id, n) {
  const d = def(id);
  let left = n;
  let guard = 0;
  while (left > 0 && guard++ < 200) {
    const take = d.stack ? Math.min(d.stack, left) : 1;
    if (!autoPlace(grid, newItem(id, { n: take }))) break;
    left -= take;
  }
  return left;
}

/**
 * Cost rows with have/need counts: the CR row first ({ id: 'cr' }), then one row per item.
 * @returns {{ id: string, need: number, have: number, ok: boolean }[]}
 */
export function costRows(p, cost) {
  const rows = [];
  const cr = (cost && (cost.cr ?? cost.fee)) || 0;
  if (cr > 0) rows.push({ id: 'cr', need: cr, have: Math.max(0, (p && p.credits) || 0), ok: ((p && p.credits) || 0) >= cr });
  for (const [id, n] of (cost && (cost.items || cost.in)) || []) {
    const have = stashCount(p, id);
    rows.push({ id, need: n, have, ok: have >= n });
  }
  return rows;
}

/** "足りない物：あと 5,000 CR・銅線の束 ×2" for the rows that fall short, or ''. */
export function shortText(rows) {
  const short = rows.filter((r) => !r.ok);
  if (!short.length) return '';
  return '足りない物：' + short.map((r) => r.id === 'cr' ? 'あと ' + fmt(r.need - r.have) + ' CR' : def(r.id).name + ' ×' + (r.need - r.have)).join('・');
}

// ------------------------------------------------------------------ upgrades
/**
 * Can module `id` be built / upgraded now? Order of refusals: 最大レベル, レベル不足, 足りない物.
 * @returns {{ ok: boolean, code: 'ok'|'max'|'level'|'short'|'none', msg: string, lv: number, next: object|null, rows: object[] }}
 */
export function upgradeCheck(p, id) {
  const m = MODULES[id];
  if (!m || !p) return { ok: false, code: 'none', msg: '', lv: 0, next: null, rows: [] };
  const lv = moduleLevel(p, id);
  const next = levelData(id, lv + 1);
  if (!next) return { ok: false, code: 'max', msg: '最大レベル', lv, next: null, rows: [] };
  const rows = costRows(p, next);
  if ((p.level || 1) < next.minLevel) return { ok: false, code: 'level', msg: 'レベル不足（Lv ' + next.minLevel + ' が必要）', lv, next, rows };
  const short = shortText(rows);
  if (short) return { ok: false, code: 'short', msg: short, lv, next, rows };
  return { ok: true, code: 'ok', msg: '', lv, next, rows };
}

/** Build / upgrade module `id` (all-or-nothing). Returns { ok, msg, code, lv }. */
export function upgrade(p, id) {
  const c = upgradeCheck(p, id);
  if (!c.ok) return { ok: false, msg: c.msg, code: c.code, lv: c.lv };
  const h = ensureHideout(p);
  const sim = clone(p.stash);
  for (const [iid, n] of c.next.items || []) {
    if (takeFrom(sim, iid, n) < n) return { ok: false, msg: shortText(costRows(p, c.next)) || '足りない物がある', code: 'short', lv: c.lv };
  }
  p.stash.items = sim.items;
  p.credits -= c.next.cr || 0;
  h[id] = c.lv + 1;
  train(p, 'craft', DEED.build);
  if (id === 'safe') growPouch(p);
  if (id === 'store') growStash(p);
  const name = MODULES[id].name;
  return { ok: true, code: 'ok', lv: h[id], msg: c.lv === 0 ? name + 'を設置した' : name + 'を Lv ' + h[id] + ' に強化した' };
}

/** Modules that could be built / upgraded right now (for the tab badge). */
export function readyUpgrades(p) { return MODULE_IDS.filter((id) => upgradeCheck(p, id).ok); }

/**
 * Units of each item the next level of every module still needs (level-gated ones included), summed per item id.
 * Recipe inputs are not counted: crafting is optional, and the bench's inputs would make every junk item "needed".
 * @returns {Map<string, number>}
 */
export function upgradeNeeds(p) {
  const need = new Map();
  for (const m of MODULE_IDS) {
    const L = levelData(m, moduleLevel(p, m) + 1);
    if (L) for (const [id, n] of L.items) need.set(id, (need.get(id) || 0) + n);
  }
  return need;
}

/**
 * Split stash entries offered in a bulk sale (取引 → ガラクタ一括売却) into what can go and what to keep so the
 * next module levels stay payable (upgradeNeeds). Units of an id that stay in the stash anyway (in a stored bag, or not
 * offered) count first; entries are kept or sold whole.
 * @param {object} p profile
 * @param {{ it: object }[]} entries top-level stash entries
 * @returns {{ sell: object[], keep: object[], kept: [string, number][] }} kept = [itemId, units kept] per id
 */
export function reserveForUpgrades(p, entries) {
  const left = new Map();
  for (const [id, n] of upgradeNeeds(p)) {
    let offered = 0;
    for (const e of entries) if (payable(e.it, id)) offered += e.it.n || 1;
    const elsewhere = Math.max(0, stashCount(p, id) - offered);
    if (n > elsewhere) left.set(id, n - elsewhere);
  }
  const sell = [], keep = [], kept = new Map();
  for (const e of entries) {
    const id = e.it && e.it.id;
    const want = left.get(id) || 0;
    if (want > 0 && payable(e.it, id)) {
      const u = e.it.n || 1;
      keep.push(e);
      left.set(id, want - u);
      kept.set(id, (kept.get(id) || 0) + u);
    } else sell.push(e);
  }
  return { sell, keep, kept: Array.from(kept) };
}

// ------------------------------------------------------------------ bench
export function recipe(id) { return RECIPES.find((r) => r.id === id) || null; }

/** Recipes the current bench level unlocks. */
export function unlockedRecipes(p) {
  const lv = moduleLevel(p, 'bench');
  return RECIPES.filter((r) => r.bench <= lv);
}

/** What the bench asks this player for a recipe, in CR. */
export const craftFee = (p, r) => Math.round((r.fee || 0) * (1 + skillOf(p, 'craft', 'fee')) * (1 - storyPerk(p, 'fee') / 100));

/** Can recipe `rid` be crafted now? Returns { ok, code: 'ok'|'locked'|'short'|'none', msg, rows }. */
export function craftCheck(p, rid) {
  const r = recipe(rid);
  if (!r || !p) return { ok: false, code: 'none', msg: '', rows: [] };
  const rows = costRows(p, { cr: craftFee(p, r), items: r.in });
  if (moduleLevel(p, 'bench') < r.bench) return { ok: false, code: 'locked', msg: '作業台 Lv ' + r.bench + ' が必要', rows };
  const short = shortText(rows);
  if (short) return { ok: false, code: 'short', msg: short, rows };
  return { ok: true, code: 'ok', msg: '', rows };
}

/** Craft recipe `rid` into the stash (all-or-nothing; a full stash consumes nothing). Returns { ok, msg, code }. */
export function craft(p, rid) {
  const c = craftCheck(p, rid);
  if (!c.ok) return { ok: false, msg: c.msg, code: c.code };
  const r = recipe(rid);
  const sim = clone(p.stash);
  for (const [id, n] of r.in) if (takeFrom(sim, id, n) < n) return { ok: false, msg: shortText(c.rows) || '足りない物がある', code: 'short' };
  if (giveInto(sim, r.out[0], r.out[1]) > 0) return { ok: false, msg: '倉庫に空きがない', code: 'full' };
  p.stash.items = sim.items;
  p.credits -= craftFee(p, r);
  train(p, 'craft', DEED.craft);
  dexNote(p, [p.stash]);
  return { ok: true, code: 'ok', msg: def(r.out[0]).name + ' ×' + r.out[1] + ' を作った' };
}

// ------------------------------------------------------------------ drift net
/** Tray size of the current net level (0 = no net). */
export function trayCap(p) {
  const L = levelData('net', moduleLevel(p, 'net'));
  return L ? L.cap : 0;
}

function pick(table, rng) {
  let total = 0;
  for (const e of table) total += e[1];
  let r = rng() * total;
  for (const e of table) { r -= e[1]; if (r < 0) return e; }
  return table[table.length - 1];
}

/** Does a finished raid's result feed the net? Any outcome counts, but only after NET_MIN_RAID_TIME seconds in the raid. */
export function netEligible(result) {
  return !!result && (Number(result.time) || 0) >= NET_MIN_RAID_TIME;
}

/**
 * Passive finds for one applied raid result: `rolls` catches into p.hideout.tray, never past the tray cap.
 * rng = makeRng-style function (injectable for tests). Returns the new tray items.
 */
export function netCatch(p, rng) {
  const lv = moduleLevel(p, 'net');
  if (!lv || typeof rng !== 'function') return [];
  const h = ensureHideout(p);
  const L = levelData('net', lv);
  const table = NET_TABLES[L.table] || [];
  const out = [];
  for (let i = 0; i < (L.rolls || 1) && table.length; i++) {
    if (h.tray.length >= L.cap) break;
    const e = pick(table, rng);
    const it = newItem(e[0], { n: e[2] || 1 });
    h.tray.push(it);
    out.push(it);
  }
  return out;
}

/** Move one tray item (by uid) into the stash (all-or-nothing). Returns { ok, msg, code }. */
export function collect(p, u) {
  const h = ensureHideout(p);
  const i = h ? h.tray.findIndex((it) => it.u === u) : -1;
  if (i < 0) return { ok: false, msg: '', code: 'none' };
  const it = h.tray[i];
  const sim = clone(p.stash);
  if (!autoPlace(sim, clone(it))) return { ok: false, msg: '倉庫に空きがない', code: 'full' };
  p.stash.items = sim.items;
  h.tray.splice(i, 1);
  dexNote(p, [p.stash]);
  return { ok: true, code: 'ok', msg: def(it).name + ' を倉庫へ' };
}

/** Move every tray item that fits into the stash (each item all-or-nothing). Returns { ok, msg, n, left }. */
export function collectAll(p) {
  const h = ensureHideout(p);
  if (!h || !h.tray.length) return { ok: false, msg: 'トレイは空', code: 'empty', n: 0, left: 0 };
  let n = 0;
  for (const it of h.tray.slice()) if (collect(p, it.u).ok) n++;
  const left = h.tray.length;
  if (!n) return { ok: false, msg: '倉庫に空きがない', code: 'full', n, left };
  return { ok: true, code: 'ok', n, left, msg: n + '点を倉庫へ' + (left ? '（' + left + '点は入らなかった）' : '') };
}

// ------------------------------------------------------------------ med bay and safe
/** Raid perks from the 医務室, read at player spawn: { hpBonus, healMul, bleedMul } (no profile → no change). */
export function raidPerks(p) {
  const L = levelData('med', moduleLevel(p, 'med'));
  return { hpBonus: (L && L.hpBonus) || 0, healMul: (L && L.healMul) || 1, bleedMul: (L && L.bleedMul) || 1 };
}

/** How the safe pouch grows: a step for every level of the 金庫 and for each of the two the main story gives (js/data/campaign.js). */
export const POUCHES = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4]];
/** Safe pouch size [w, h] of a profile; lv: as if the 金庫 had that level. */
export function pouchSize(p, lv = moduleLevel(p, 'safe')) {
  return POUCHES[Math.min(POUCHES.length - 1, lv + storyPerk(p, 'pouch'))].slice();
}
/** What a level of a module does, in words. The story moves the sizes along, so the two that hold things are counted, not written down. */
export function effectText(p, id, lv) {
  if (id === 'safe') return 'セーフポーチ ' + pouchSize(p, lv).join('×');
  if (id === 'store') return '倉庫 ' + stashRows(p, lv) + '段（+' + (stashRows(p, lv) - stashRows(p, 0)) + '段）';
  return levelData(id, lv)?.effect || '';
}

/** Grow p.loadout.pouch in place to the 金庫 size (keeps items where they are; never shrinks). Returns true if it grew. */
export function growPouch(p) {
  const lo = p && p.loadout;
  if (!lo || typeof lo !== 'object') return false;
  const [w, h] = pouchSize(p);
  if (!lo.pouch || !Array.isArray(lo.pouch.items)) { lo.pouch = makeGrid(w, h, 'pouch'); return true; }
  let grew = false;
  if (!(lo.pouch.w >= w)) { lo.pouch.w = w; grew = true; }
  if (!(lo.pouch.h >= h)) { lo.pouch.h = h; grew = true; }
  return grew;
}

/** Rows of the stash with the shelves of the 倉庫 and those Kanna has built in (story). */
export function stashRows(p, lv = moduleLevel(p, 'store')) { return (levelData('store', lv)?.rows ?? GRIDS.stash[1]) + storyPerk(p, 'rows'); }

/** Grow p.stash in place to that height (never shrinks). Returns true if it grew. */
export function growStash(p) {
  const h = stashRows(p);
  if (!p.stash || !(p.stash.h < h)) return false;
  p.stash.h = h;
  return true;
}
