// Loot generation (data agent): container tables, loose ground loot and AI loadouts.
// Pure module (no DOM). All randomness goes through the rng passed in (util.makeRng API);
// a missing/odd rng degrades to a fixed-seed generator instead of throwing.
import { ITEMS } from './items.js';
import { newItem } from '../game/itemutil.js';
import { makeRng } from '../core/util.js';

/**
 * Searchable container kinds placed by the map ASCII (SPEC §3.7). grid = [w, h] cells.
 * @type {Record<string, {name: string, grid: [number, number]}>}
 */
export const CONTAINERS = {
  crate:  { name: '木箱',       grid: [5, 3] },
  weapon: { name: '武器ケース', grid: [5, 3] },
  med:    { name: '医療棚',     grid: [4, 3] },
  file:   { name: '書類棚',     grid: [4, 3] },
  tool:   { name: '工具箱',     grid: [4, 2] },
  safe:   { name: '金庫',       grid: [3, 3] },
  locker: { name: 'ロッカー',   grid: [3, 4] },
  body:   { name: '遺体',       grid: [5, 4] },
};

/** Map legend char → container kind. */
export const CHAR_TO_KIND = { K: 'crate', W: 'weapon', M: 'med', F: 'file', X: 'tool', S: 'safe', L: 'locker', B: 'body' };

/** Factions rollLoadout understands. */
export const FACTIONS = ['stray', 'warden', 'rival', 'boss'];

/** Own-property check (keeps '__proto__' / 'constructor' style inputs from matching). */
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// ───────────────────────────── ammo helpers ─────────────────────────────

const AMMO_BY_CAL = {
  '9mm': { fmj: 'a9_fmj', ap: 'a9_ap' },
  '556': { fmj: 'a556_fmj', ap: 'a556_ap' },
  '762': { fmj: 'a762_fmj', ap: 'a762_ap' },
  '12g': { fmj: 'a12_buck', ap: 'a12_slug', buck: 'a12_buck', slug: 'a12_slug' },
};
const CAL_ALIAS = { '9': '9mm', '9mm': '9mm', '556': '556', '5.56': '556', '762': '762', '7.62': '762', '12': '12g', '12g': '12g', '12ga': '12g' };

/**
 * Ammo def id for a caliber. kind 'fmj' (default) | 'ap'; for 12g, 'fmj'/'buck' → buckshot, 'ap'/'slug' → slug.
 * Unknown caliber → null (never throws).
 * @param {string} caliber '9mm' | '556' | '762' | '12g'
 * @param {string} [kind]
 * @returns {string|null}
 */
export function ammoFor(caliber, kind = 'fmj') {
  const key = String(caliber);
  const cal = own(CAL_ALIAS, key) ? CAL_ALIAS[key] : key;
  const c = own(AMMO_BY_CAL, cal) ? AMMO_BY_CAL[cal] : null;
  if (!c) return null;
  return own(c, kind) ? c[kind] : c.fmj;
}

/** Rounds found per ammo stack in containers / on the ground, [min, max] before tier scaling. */
const AMMO_FIND = { '9mm': [12, 40], '556': [10, 32], '762': [8, 24], '12g': [5, 14] };
const AMMO_FIND_GROUND = { '9mm': [6, 20], '556': [5, 16], '762': [4, 12], '12g': [3, 8] };
const TIER_AMMO_MUL = [0.8, 1, 1.25];

// ───────────────────────────── rng / small utils ─────────────────────────────

/** Normalise any rng-ish input to the makeRng API (never Math.random). */
function asRng(rng) {
  if (typeof rng === 'function') {
    if (typeof rng.int === 'function' && typeof rng.range === 'function' && typeof rng.chance === 'function' && typeof rng.weighted === 'function') return rng;
    const base = rng;
    const r = () => { const v = Number(base()); return v >= 0 && v < 1 ? v : 0; };
    r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.range = (a, b) => a + r() * (b - a);
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.weighted = (entries) => {
      let total = 0;
      for (const e of entries) total += e[1];
      let x = r() * total;
      for (const e of entries) { x -= e[1]; if (x < 0) return e[0]; }
      return entries.length ? entries[entries.length - 1][0] : undefined;
    };
    return r;
  }
  if (typeof rng === 'number' && Number.isFinite(rng)) return makeRng(rng);
  return makeRng(0xf06);
}

/** Tier 1..3 from anything (NaN/undefined → 1). */
function normTier(t) {
  t = Math.round(Number(t));
  return t >= 3 ? 3 : t >= 2 ? 2 : 1;
}

const clampInt = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));

/** Can an item def fit a w×h grid in either orientation? */
function defFits(d, w, h) {
  return !!d && ((d.w <= w && d.h <= h) || (d.h <= w && d.w <= h));
}

// ───────────────────────────── packing ─────────────────────────────

/**
 * First-fit-decreasing packing of item instances into an empty w×h grid (row-major scan,
 * unrotated first, then rotated — the same order as inventory.findSpace). Sets/clears `it.r`.
 * Input items are not reordered in place.
 * @param {object[]} items item instances
 * @param {number} w
 * @param {number} h
 * @returns {{ placed: {it: object, x: number, y: number}[], rest: object[] }}
 */
export function packItems(items, w, h) {
  const placed = [], rest = [];
  w = Math.floor(Number(w)); h = Math.floor(Number(h));
  if (!Array.isArray(items) || !(w > 0) || !(h > 0) || w * h > 4096) return { placed, rest: Array.isArray(items) ? items.filter(Boolean) : rest };
  const occ = new Uint8Array(w * h);
  const order = items.filter((it) => it && typeof it === 'object').map((it, i) => ({ it, i, d: own(ITEMS, it.id) ? ITEMS[it.id] : null }))
    .filter((e) => { if (!e.d) rest.push(e.it); return !!e.d; })
    .sort((a, b) => (b.d.w * b.d.h - a.d.w * a.d.h) || (Math.max(b.d.w, b.d.h) - Math.max(a.d.w, a.d.h)) || (a.i - b.i));
  for (const { it, d } of order) {
    let done = false;
    const rots = d.w === d.h ? [0] : [0, 1];
    for (let k = 0; k < rots.length && !done; k++) {
      const r = rots[k];
      const iw = r ? d.h : d.w, ih = r ? d.w : d.h;
      for (let y = 0; y + ih <= h && !done; y++) {
        for (let x = 0; x + iw <= w && !done; x++) {
          let free = true;
          for (let yy = y; yy < y + ih && free; yy++) for (let xx = x; xx < x + iw; xx++) if (occ[yy * w + xx]) { free = false; break; }
          if (!free) continue;
          for (let yy = y; yy < y + ih; yy++) for (let xx = x; xx < x + iw; xx++) occ[yy * w + xx] = 1;
          if (r) it.r = 1; else delete it.r;
          placed.push({ it, x, y });
          done = true;
        }
      }
    }
    if (!done) rest.push(it);
  }
  return { placed, rest };
}

/** Merge stackable instances with the same id (up to the def's stack size). Returns a new array. */
function mergeStacks(items) {
  const out = [];
  for (const it of items) {
    const d = ITEMS[it.id];
    if (d && d.stack) {
      for (const o of out) {
        if (o.id !== it.id || (o.n || 1) >= d.stack) continue;
        const mv = Math.min(d.stack - (o.n || 1), it.n || 1);
        o.n = (o.n || 1) + mv;
        it.n = (it.n || 1) - mv;
        if (it.n <= 0) break;
      }
      if ((it.n ?? 1) <= 0) continue; // fully merged away (a missing n means 1, never "empty")
    }
    out.push(it);
  }
  return out;
}

// ───────────────────────────── loot tables ─────────────────────────────
// pool rows: [itemId, weightTier1, weightTier2, weightTier3]; count: [min, max] per tier.

/** Container loot tables (exported for the dev panel / balance tests). */
export const LOOT_TABLES = {
  crate: {
    count: [[2, 3], [2, 4], [3, 5]],
    pool: [
      ['j_bolts', 10, 6, 3], ['j_wires', 9, 6, 3], ['j_tape', 9, 5, 3], ['j_valve', 5, 4, 2.5], ['j_filter', 2, 2.5, 2], ['j_fuel', 4, 4, 3],
      ['v_canned', 8, 4, 2], ['v_lighter', 5, 5, 3], ['v_phone', 3, 4, 4], ['v_radio', 2, 3, 3.5], ['v_gauge', 1.5, 2.5, 3],
      ['v_watch', 1, 2.5, 3.5], ['v_board', 1, 2.5, 3.5], ['v_battery', 1, 2.5, 3.5], ['v_tools', 1, 2, 3],
      ['v_binoc', 0.4, 1.5, 2.5], ['v_whisky', 0.4, 1.5, 2.5], ['v_flarebox', 0, 0.4, 1.2], ['v_camera', 0, 1, 2.5], ['v_ring', 0, 0.6, 2],
      ['v_drive', 0, 0.5, 1.5], ['v_catalyst', 0, 0.25, 0.9], ['v_ampoule', 0, 0.2, 0.8], ['v_cat', 0, 0.15, 0.6], ['v_goldbar', 0, 0.05, 0.35],
      ['a9_fmj', 6, 4, 2], ['a12_buck', 4, 3, 2], ['a556_fmj', 1, 3, 3], ['a762_fmj', 0.4, 1.5, 2.5],
      ['a12_slug', 1, 1.5, 1.5], ['a9_ap', 0.4, 1, 1.5], ['a556_ap', 0, 0.5, 1.5], ['a762_ap', 0, 0.3, 1],
      ['bandage', 3, 3, 2.5], ['hemostat', 0.8, 1.5, 2], ['medkit', 1, 1.5, 2], ['helm_cap', 1, 1, 0.5], ['rig_chest', 0.5, 1, 1],
      ['bp_sling', 0.5, 0.5, 0.3],
    ],
  },
  weapon: {
    // one gun (+ its ammo) is always rolled first; `count` = extra rolls from `pool`
    count: [[1, 1], [1, 2], [1, 2]],
    guns: [
      ['pistol_hound', 10, 4, 0], ['sg_mule', 26, 14, 6], ['smg_wasp', 34, 30, 16], ['ar_kestrel', 30, 38, 36],
      ['br_vulture', 0, 8, 22], ['dmr_heron', 0, 6, 20],
    ],
    pool: [
      ['pistol_hound', 3, 3, 2], ['a9_fmj', 3, 3, 2], ['a9_ap', 0.5, 1.5, 2], ['a556_fmj', 2, 3, 3],
      ['a556_ap', 0.2, 1, 2], ['a762_fmj', 1, 2, 3], ['a762_ap', 0, 0.6, 1.5], ['a12_buck', 2, 2, 1.5],
      ['a12_slug', 1, 1.5, 1.5], ['rig_chest', 1.5, 1.5, 1], ['rig_assault', 0.3, 1, 1.5], ['helm_combat', 0.2, 0.6, 1],
      ['v_binoc', 1, 1, 1], ['v_flarebox', 0, 0.4, 0.8], ['j_tape', 1.5, 1, 0.5],
    ],
  },
  med: {
    count: [[2, 3], [2, 4], [3, 4]],
    pool: [
      ['bandage', 9, 7, 4], ['hemostat', 3, 4, 4], ['medkit', 5, 6, 6], ['surgkit', 1, 2.5, 4], ['adrenaline', 0.6, 1.5, 3],
      ['antidote', 0.2, 0.8, 1.8], ['j_filter', 1.5, 1.5, 1],
      ['v_ampoule', 0.3, 0.9, 1.6], ['v_fogvial', 0.1, 0.35, 0.8], ['v_canned', 2, 1, 0.5], ['j_tape', 2, 1, 0.5],
      ['v_whisky', 0.5, 0.6, 0.6], ['v_phone', 0.5, 0.5, 0.5],
    ],
  },
  file: {
    count: [[1, 3], [2, 3], [2, 3]],
    pool: [
      ['v_docs', 0.4, 1, 2], ['v_manifest', 0.8, 2, 3], ['v_drive', 1, 2.5, 3.5], ['v_phone', 4, 4, 3.5], ['v_lighter', 3, 2.5, 2],
      ['v_watch', 2, 2.5, 3], ['v_ring', 0.5, 1, 2], ['v_camera', 0.3, 1, 1.5], ['v_radio', 1, 1.5, 1.5],
      ['j_tape', 3, 2, 1], ['v_canned', 2, 1, 0.5], ['key_vault', 0, 0, 0.12],
    ],
  },
  tool: {
    count: [[2, 3], [2, 3], [2, 4]],
    pool: [
      ['j_bolts', 7, 5, 3.5], ['j_wires', 7, 5, 3.5], ['j_tape', 6, 4.5, 3.5], ['j_valve', 5, 4.5, 3.5], ['j_filter', 2, 2.5, 2], ['j_fuel', 3, 3, 3],
      ['v_tools', 2, 3, 4], ['v_gauge', 1.8, 2.8, 3.2], ['v_battery', 1.5, 2.5, 3], ['v_board', 1.5, 2.5, 3], ['v_radio', 1, 1.5, 2],
      ['v_catalyst', 0, 0.4, 0.8], ['v_flarebox', 0, 0.3, 0.7], ['v_lighter', 1, 1, 1], ['v_binoc', 0.2, 0.5, 1],
    ],
  },
  safe: {
    count: [[1, 2], [2, 3], [2, 3]],
    pool: [
      ['v_goldbar', 0.6, 1.2, 2.2], ['v_ring', 4, 4, 3], ['v_watch', 6, 4, 3], ['v_drive', 3, 3.5, 3.5],
      ['v_docs', 0.8, 1.5, 2.5], ['v_manifest', 1, 1.6, 2], ['v_catalyst', 0.3, 0.9, 1.6],
      ['v_cat', 0.3, 0.8, 1.4], ['v_ampoule', 1, 1.5, 2], ['v_fogvial', 0.3, 0.8, 1.4],
      ['v_camera', 1, 1.5, 1.5], ['v_lighter', 3, 1.5, 0.5], ['key_vault', 0.04, 0.08, 0.25],
    ],
  },
  locker: {
    count: [[1, 3], [2, 3], [2, 4]],
    pool: [
      ['helm_cap', 4, 3, 2], ['helm_combat', 0.5, 1.5, 2.5], ['vest_soft', 1.5, 2, 2], ['vest_plate', 0.2, 0.8, 1.5],
      ['rig_chest', 2, 2, 1.5], ['rig_assault', 0.2, 0.8, 1.5], ['bp_sling', 2, 1.5, 1], ['bp_day', 1, 1.5, 1.5],
      ['bp_hiker', 0.2, 0.6, 1], ['pistol_hound', 1.5, 1.5, 1], ['smg_wasp', 0.3, 0.8, 1.2], ['sg_mule', 0.8, 1, 1],
      ['a9_fmj', 3, 2, 1.5], ['a12_buck', 2, 2, 1.5], ['a556_fmj', 0.5, 1.5, 2], ['bandage', 2.5, 2, 1.5], ['hemostat', 0.6, 1.2, 1.5],
      ['medkit', 1, 1.5, 1.5], ['j_filter', 1.2, 1.5, 1.5], ['v_flarebox', 0, 0.2, 0.5], ['v_lighter', 2, 1.5, 1], ['v_whisky', 1, 1, 1], ['v_canned', 3, 2, 1],
      ['v_watch', 0.5, 1, 1.5], ['v_phone', 1.5, 1.5, 1.5],
    ],
  },
  body: {
    count: [[2, 3], [2, 4], [3, 5]],
    pool: [
      ['pistol_hound', 2, 1.5, 1], ['smg_wasp', 0.5, 1, 1.5], ['sg_mule', 1, 1, 1], ['ar_kestrel', 0.2, 0.6, 1],
      ['a9_fmj', 4, 3, 2], ['a12_buck', 2, 2, 1.5], ['a556_fmj', 1, 2, 2.5], ['a762_fmj', 0.3, 1, 1.5],
      ['a9_ap', 0.3, 0.8, 1.2], ['bandage', 3.5, 2.5, 2], ['hemostat', 0.8, 1.2, 1.5], ['medkit', 1.5, 2, 2], ['surgkit', 0.2, 0.5, 1],
      ['v_phone', 2, 2, 2], ['v_lighter', 2, 1.5, 1], ['v_watch', 1, 1.5, 2], ['v_gauge', 0.6, 1, 1.2], ['v_ring', 0.3, 0.7, 1.2],
      ['v_drive', 0.3, 1, 1.5], ['v_manifest', 0.2, 0.7, 1.2], ['v_canned', 3, 2, 1], ['helm_cap', 1, 1, 0.5], ['vest_soft', 0.5, 1, 1],
      ['rig_chest', 1, 1, 1], ['bp_sling', 1, 1, 0.8], ['bp_day', 0.3, 0.7, 1], ['j_tape', 2, 1.5, 1],
      ['j_bolts', 1, 1, 0.5], ['j_filter', 0.8, 1, 1],
    ],
  },
};

/** Loose ground loot (≤ 2×2 items only). `none` = chance of rolling nothing, per tier. */
export const GROUND_TABLE = {
  none: [0.1, 0.07, 0.05],
  pool: [
    ['j_bolts', 5, 4, 3.5], ['j_wires', 4.5, 4.5, 3.5], ['j_tape', 4.5, 3.5, 2.5], ['j_valve', 3, 3, 2.5], ['j_filter', 1.5, 2, 2],
    ['v_canned', 6, 4, 3], ['v_lighter', 3, 3, 2.5], ['v_gauge', 0.6, 1, 1.4],
    ['v_phone', 1.5, 2, 2.5], ['v_watch', 0.3, 0.6, 1], ['v_drive', 0.05, 0.15, 0.3], ['v_radio', 0.6, 0.8, 1],
    ['v_whisky', 0.3, 0.5, 0.7], ['v_battery', 0.2, 0.5, 0.8], ['v_board', 0.2, 0.5, 0.8], ['v_ring', 0.03, 0.1, 0.2],
    ['v_ampoule', 0, 0.05, 0.15], ['a9_fmj', 4, 3, 2.5], ['a12_buck', 3, 2.5, 2], ['a556_fmj', 0.5, 1.5, 2],
    ['a762_fmj', 0.2, 0.8, 1.2], ['bandage', 2.5, 2, 1.5], ['hemostat', 0.5, 0.8, 1], ['medkit', 0.3, 0.5, 0.8],
  ],
};

/** Per-tier weighted entries [[id, w], ...] for a pool, keeping only items that fit `fit` (w×h). */
function tierEntries(pool, fit) {
  const out = [[], [], []];
  for (const row of pool) {
    const d = ITEMS[row[0]];
    if (!d || (fit && !defFits(d, fit[0], fit[1]))) continue;
    for (let t = 0; t < 3; t++) if (row[t + 1] > 0) out[t].push([row[0], row[t + 1]]);
  }
  return out;
}

const CT = {};
for (const kind in LOOT_TABLES) {
  const tbl = LOOT_TABLES[kind];
  const grid = CONTAINERS[kind].grid;
  CT[kind] = { pool: tierEntries(tbl.pool, grid), guns: tbl.guns ? tierEntries(tbl.guns, grid) : null };
}
const GROUND = tierEntries(GROUND_TABLE.pool, [2, 2]);

// ───────────────────────────── instance makers ─────────────────────────────

/** Item instance for loot found in the world (random count/durability/uses/mag). */
function lootInstance(id, tier, R, ground = false) {
  const d = ITEMS[id];
  if (!d) return null;
  if (d.type === 'ammo') {
    const rng = (ground ? AMMO_FIND_GROUND : AMMO_FIND)[d.caliber] || [5, 20];
    const m = TIER_AMMO_MUL[tier - 1];
    return newItem(id, { n: clampInt(R.int(rng[0], rng[1]) * m, 1, d.stack || 1) });
  }
  if (d.type === 'armor' || d.type === 'helmet') return newItem(id, { d: clampInt(d.dur * R.range(0.35, 1), 1, d.dur) });
  if (d.type === 'med' && d.uses > 1) return newItem(id, { q: R.chance(0.55) ? d.uses : R.int(1, d.uses) });
  if (d.type === 'weapon') {
    if (R.chance(0.35)) return newItem(id, { ld: { a: ammoFor(d.caliber, 'fmj'), n: R.int(1, d.mag) } });
    return newItem(id);
  }
  return newItem(id);
}

/** A stack of `caliber` ammo sized around `mag` (spare ammo for loadouts / weapon cases). */
function ammoStack(caliber, kind, mag, R, mulLo = 0.5, mulHi = 2) {
  const id = ammoFor(caliber, kind);
  const d = id && ITEMS[id];
  if (!d) return null;
  const n = R.int(Math.max(1, Math.ceil(mag * mulLo)), Math.max(1, Math.round(mag * mulHi)));
  return newItem(id, { n: Math.min(d.stack || 1, n) });
}

// ───────────────────────────── containers ─────────────────────────────

function rollContainerRaw(kind, tier, R) {
  const tbl = LOOT_TABLES[kind];
  const ct = CT[kind];
  const out = [];
  if (kind === 'weapon') {
    const gid = R.weighted(ct.guns[tier - 1]);
    const gd = ITEMS[gid];
    if (gd) {
      out.push(lootInstance(gid, tier, R));
      const apP = [0.1, 0.22, 0.38][tier - 1];
      const stacks = R.int(1, 2);
      for (let i = 0; i < stacks; i++) out.push(ammoStack(gd.caliber, R.chance(apP) ? 'ap' : 'fmj', gd.mag, R, 0.6, 1.6));
    }
  }
  const [lo, hi] = tbl.count[tier - 1];
  const n = R.int(lo, hi);
  const entries = ct.pool[tier - 1];
  for (let i = 0; i < n && entries.length; i++) out.push(lootInstance(R.weighted(entries), tier, R));
  return mergeStacks(out.filter(Boolean));
}

/**
 * Roll the contents of a container. Unknown kind → treated as 'crate'; tier clamped to 1..3.
 * The returned instances are already packed (first-fit-decreasing, `r` set when rotated) and are
 * guaranteed to fit CONTAINERS[kind].grid when placed in order with inventory.autoPlace
 * (or use rollContainerGrid to get the placements directly).
 * @param {string} kind container kind (see CONTAINERS)
 * @param {number} tier 1..3 (zone tier)
 * @param {Function} rng util.makeRng instance
 * @returns {object[]} item instances
 */
export function rollContainer(kind, tier, rng) {
  return rollContainerGrid(kind, tier, rng).items.map((e) => e.it);
}

/**
 * Like rollContainer but returns a ready Grid `{ w, h, k:'loot', items:[{it,x,y}] }` (SPEC §3.3).
 * @param {string} kind
 * @param {number} tier
 * @param {Function} rng
 * @returns {{w: number, h: number, k: string, items: {it: object, x: number, y: number}[]}}
 */
export function rollContainerGrid(kind, tier, rng) {
  const k = own(LOOT_TABLES, kind) ? kind : 'crate';
  const t = normTier(tier);
  const R = asRng(rng);
  const [w, h] = CONTAINERS[k].grid;
  const { placed } = packItems(rollContainerRaw(k, t, R), w, h);
  return { w, h, k: 'loot', items: placed };
}

/**
 * What a map is known for: the chance of one more find in a container, on top of its own roll. The two later maps have it, so
 * that going there pays although fewer players come back.
 */
export const MAP_GOODS = {
  refinery: { chance: 0.55, pool: [['v_catalyst', 3], ['v_gauge', 3], ['v_board', 3], ['v_battery', 2], ['v_tools', 2], ['v_ampoule', 1]] },
  shipyard: { chance: 0.6, pool: [['v_manifest', 3], ['v_flarebox', 3], ['v_binoc', 3], ['v_tools', 2], ['v_radio', 2], ['v_goldbar', 0.5]] },
};
const GOODS_IN = ['crate', 'tool', 'locker', 'file', 'safe'];   // not in a medicine shelf, a gun case or on a body

/** The extra find for one container of a map, or null. A map without goods does not touch the rng. */
export function rollGoods(mapId, kind, rng) {
  const g = own(MAP_GOODS, mapId) && GOODS_IN.includes(kind) ? MAP_GOODS[mapId] : null;
  if (!g) return null;
  const R = asRng(rng);
  return R.chance(g.chance) ? newItem(R.weighted(g.pool)) : null;
}

/**
 * Roll one loose ground item for a zone tier (small items only, ≤ 2×2). May return null.
 * @param {number} tier 1..3
 * @param {Function} rng
 * @returns {object|null} item instance
 */
export function rollGround(tier, rng) {
  const t = normTier(tier);
  const R = asRng(rng);
  if (R.chance(GROUND_TABLE.none[t - 1])) return null;
  const id = R.weighted(GROUND[t - 1]);
  return id ? lootInstance(id, t, R, true) : null;
}

/**
 * The mid-raid supply crate (js/raid/supply.js). Not in CONTAINERS: no map places it and it has no tiers.
 * Room for everything rollSupplyDrop can give, and no wider than a body: five columns fit the loot screen of the smallest phone.
 */
export const SUPPLY_CRATE = { name: '封鎖物資箱', grid: [5, 4] };

/**
 * What the blockade sends, by the level a map asks for (port 1, refinery 3, shipyard 5). The crate is marked on everybody's
 * map, so its worth follows the stage: about 26,000 / 38,000 / 54,000 CR including the flare case (a tier-3 container holds
 * about 15,500). No AP rounds, no battle rifle and no vault key for beginners.
 * load / spare: ammo kind in the gun and beside it (spare: min..max magazines); meds / vals: number of picks and pool.
 */
const SUPPLY_STAGES = [
  {
    level: 5, load: 'ap', spare: ['ap', 1, 1.5],
    guns: [['ar_kestrel', 36], ['br_vulture', 34], ['dmr_heron', 22], ['smg_wasp', 8]],
    meds: [1, [['surgkit', 4], ['antidote', 4], ['adrenaline', 3], ['hemostat', 2]]],
    vals: [1, [['v_catalyst', 3], ['v_fogvial', 2.5], ['v_docs', 2.5], ['v_ampoule', 2.5], ['v_manifest', 2.5], ['v_goldbar', 1], ['key_vault', 0.5]]],
  },
  {
    level: 3, load: 'fmj', spare: ['ap', 0.5, 1],
    guns: [['ar_kestrel', 6], ['smg_wasp', 3], ['sg_mule', 1]],
    meds: [1, [['surgkit', 3], ['adrenaline', 3], ['antidote', 2], ['medkit', 3]]],
    vals: [1, [['v_manifest', 3], ['v_drive', 3], ['v_binoc', 2], ['v_docs', 1]]],
  },
  {
    level: 1, load: 'fmj', spare: ['fmj', 1, 2],
    guns: [['smg_wasp', 5], ['sg_mule', 5], ['ar_kestrel', 1]],
    meds: [2, [['medkit', 3], ['hemostat', 4], ['bandage', 4]]],
    vals: [1, [['v_radio', 4], ['v_gauge', 4], ['v_binoc', 1]]],
  },
];

/**
 * Roll the contents of the supply crate: the flare case, a loaded gun with spare rounds, medicine and valuables. A sealed
 * crate, so nothing in it is used.
 * @param {Function} rng
 * @param {number} [level] level requirement of the map (without a map: the highest stage)
 * @returns {object[]} item instances that fit SUPPLY_CRATE.grid when placed in order
 */
export function rollSupplyDrop(rng, level = 5) {
  const R = asRng(rng);
  const S = SUPPLY_STAGES.find((s) => level >= s.level) || SUPPLY_STAGES[SUPPLY_STAGES.length - 1];
  const picks = ([n, pool]) => Array.from({ length: n }, () => newItem(R.weighted(pool)));
  const gun = loadedGun(R.weighted(S.guns), S.load), gd = ITEMS[gun.id];
  const raw = [newItem('v_flarebox'), gun, ammoStack(gd.caliber, S.spare[0], gd.mag, R, S.spare[1], S.spare[2]), ...picks(S.meds), ...picks(S.vals)];
  const [w, h] = SUPPLY_CRATE.grid;
  return packItems(mergeStacks(raw), w, h).placed.map((e) => e.it);
}

// ───────────────────────────── AI loadouts ─────────────────────────────

/**
 * Faction loadout tables (exported for tuning / dev panel).
 * primary: weighted gun ids (null = pistol-only); pistol: chance of a sidearm when a primary exists;
 * ap: chance the loaded + spare ammo is the AP variant (slug for shotguns); gear tables are weighted ids;
 * dur: armor/helmet durability fraction range; spare: [min,max] spare stacks for the main gun;
 * meds: [id, chance] each; extra: { n: [min,max], pool } valuables/junk carried.
 */
export const LOADOUTS = {
  stray: {
    primary: [[null, 52], ['sg_mule', 35], ['smg_wasp', 10], ['ar_kestrel', 3]],
    pistol: 0.15, ap: 0.05,
    armor: [[null, 90], ['vest_soft', 10]],
    helmet: [[null, 68], ['helm_cap', 31], ['helm_combat', 1]],
    rig: [[null, 82], ['rig_chest', 18]],
    backpack: [[null, 78], ['bp_sling', 19], ['bp_day', 3]],
    dur: [0.3, 0.85], spare: [1, 2],
    meds: [['bandage', 0.36], ['hemostat', 0.08], ['medkit', 0.06]],
    extra: { n: [0, 1], pool: [['j_bolts', 3], ['j_wires', 3], ['j_tape', 3], ['j_valve', 2], ['v_canned', 4], ['v_lighter', 3], ['v_phone', 2], ['v_watch', 1], ['v_radio', 1]] },
  },
  warden: {
    primary: [['ar_kestrel', 32], ['smg_wasp', 34], ['sg_mule', 24], ['br_vulture', 7], ['dmr_heron', 3]],
    pistol: 0.3, ap: 0.2,
    armor: [[null, 16], ['vest_soft', 52], ['vest_plate', 32]],
    helmet: [[null, 24], ['helm_cap', 40], ['helm_combat', 36]],
    rig: [[null, 20], ['rig_chest', 62], ['rig_assault', 18]],
    backpack: [[null, 78], ['bp_sling', 9], ['bp_day', 11], ['bp_hiker', 2]],
    dur: [0.35, 0.85], spare: [1, 2],
    meds: [['bandage', 0.4], ['hemostat', 0.2], ['medkit', 0.28]],
    extra: { n: [0, 1], pool: [['v_radio', 3], ['v_battery', 2], ['v_gauge', 1.8], ['j_filter', 1.5], ['v_lighter', 2], ['v_watch', 2], ['v_canned', 2], ['v_binoc', 1.5], ['v_flarebox', 0.8], ['v_drive', 1], ['v_docs', 0.4]] },
  },
  rival: {
    primary: [['ar_kestrel', 38], ['smg_wasp', 24], ['sg_mule', 16], ['br_vulture', 12], ['dmr_heron', 10]],
    pistol: 0.4, ap: 0.3,
    armor: [[null, 8], ['vest_soft', 40], ['vest_plate', 48], ['vest_heavy', 4]],
    helmet: [[null, 16], ['helm_cap', 28], ['helm_combat', 52], ['helm_heavy', 4]],
    rig: [[null, 12], ['rig_chest', 50], ['rig_assault', 38]],
    backpack: [[null, 12], ['bp_sling', 18], ['bp_day', 44], ['bp_hiker', 23], ['bp_raid', 3]],
    dur: [0.4, 0.9], spare: [1, 2],
    meds: [['bandage', 0.45], ['hemostat', 0.25], ['medkit', 0.45], ['surgkit', 0.1], ['adrenaline', 0.1], ['antidote', 0.08]],
    extra: {
      n: [1, 2],
      pool: [['v_watch', 3], ['v_ring', 2], ['v_drive', 2], ['v_phone', 3], ['v_board', 2], ['v_battery', 2], ['v_tools', 2],
        ['v_gauge', 2], ['v_manifest', 1.4], ['v_flarebox', 1], ['v_catalyst', 0.6],
        ['v_camera', 1], ['v_binoc', 1.5], ['v_whisky', 1.5], ['v_ampoule', 0.6], ['v_fogvial', 0.3], ['v_docs', 0.5],
        ['v_goldbar', 0.15], ['j_fuel', 1], ['j_wires', 1.5], ['j_filter', 1]],
    },
  },
  boss: {
    primary: [['br_vulture', 75], ['dmr_heron', 25]],
    pistol: 1, ap: 1,
    armor: [['vest_heavy', 1]],
    helmet: [['helm_heavy', 1]],
    rig: [['rig_assault', 1]],
    backpack: [['bp_raid', 1]],
    dur: [0.7, 1], spare: [1, 2],
    meds: [['surgkit', 1], ['medkit', 0.45], ['antidote', 0.35], ['adrenaline', 0.25]],
    extra: {
      n: [1, 2],
      pool: [['v_goldbar', 2], ['v_cat', 1.5], ['v_fogvial', 2], ['v_catalyst', 2], ['v_docs', 2.5], ['v_ampoule', 2.5], ['v_manifest', 1.5], ['v_ring', 2.5], ['v_camera', 2], ['v_drive', 2.5]],
    },
    always: ['key_vault'],
  },
};

const BODY_GRID = CONTAINERS.body.grid;

function loadedGun(id, kind, R) {
  const d = ITEMS[id];
  if (!d || d.type !== 'weapon') return null;
  return newItem(id, { ld: { a: ammoFor(d.caliber, kind), n: d.mag } });
}

function wornGear(id, dur, R) {
  const d = ITEMS[id];
  if (!d) return null;
  if (d.dur) return newItem(id, { d: clampInt(d.dur * R.range(dur[0], dur[1]), 1, d.dur) });
  return newItem(id);
}

/**
 * Roll an AI loadout. Weapons come LOADED (ld = { a: ammo id of the gun's caliber, n: mag }).
 * primary may be null (pistol-only strays); at least one of primary/secondary is always set.
 * carry = spare ammo stacks for the guns (+ meds / valuables); the boss always carries key_vault.
 * carry always packs into CONTAINERS.body.grid (5×4) and therefore into the 8×6 corpse grid.
 * Unknown faction → 'stray'.
 * @param {'stray'|'warden'|'rival'|'boss'} faction
 * @param {Function} rng
 * @returns {{primary: object|null, secondary: object|null, armor: object|null, helmet: object|null,
 *   rig: object|null, backpack: object|null, carry: object[]}}
 */
export function rollLoadout(faction, rng) {
  const L = own(LOADOUTS, faction) ? LOADOUTS[faction] : LOADOUTS.stray;
  const R = asRng(rng);
  const pid = R.weighted(L.primary);
  const kindFor = () => (R.chance(L.ap) ? 'ap' : 'fmj');
  const pd = pid && own(ITEMS, pid) ? ITEMS[pid] : null;
  const pKind = pd ? kindFor() : 'fmj';
  const primary = pd ? loadedGun(pid, pKind, R) : null;
  const hasPistol = !primary || R.chance(L.pistol);
  const sKind = hasPistol ? kindFor() : 'fmj';
  const secondary = hasPistol ? loadedGun('pistol_hound', sKind, R) : null;

  const gear = (tbl) => { const id = R.weighted(tbl); return id ? wornGear(id, L.dur, R) : null; };
  const armor = gear(L.armor);
  const helmet = gear(L.helmet);
  const rig = gear(L.rig);
  const backpack = gear(L.backpack);

  const carry = [];
  if (L.always) for (const id of L.always) carry.push(newItem(id));
  const main = primary || secondary;
  const md = main ? ITEMS[main.id] : null;
  if (md) {
    const spare = R.int(L.spare[0], L.spare[1]);
    for (let i = 0; i < spare; i++) carry.push(ammoStack(md.caliber, main === primary ? pKind : sKind, md.mag, R, 0.5, 1.5));
  }
  if (primary && secondary && R.chance(0.6)) carry.push(ammoStack('9mm', sKind, ITEMS.pistol_hound.mag, R, 0.5, 1.2));
  for (const [id, p] of L.meds) if (R.chance(p)) carry.push(lootInstance(id, 2, R));
  const ne = R.int(L.extra.n[0], L.extra.n[1]);
  for (let i = 0; i < ne; i++) { const id = R.weighted(L.extra.pool); if (own(ITEMS, id)) carry.push(newItem(id)); }

  // keep the corpse tidy: merge stacks, drop whatever cannot fit a body grid (never the always-items)
  const merged = mergeStacks(carry.filter(Boolean));
  const { placed, rest } = packItems(merged, BODY_GRID[0], BODY_GRID[1]);
  const keep = placed.map((e) => e.it);
  if (L.always) for (const it of rest) if (L.always.includes(it.id)) keep.unshift(it);
  for (const it of keep) delete it.r;
  return { primary, secondary, armor, helmet, rig, backpack, carry: keep };
}

/**
 * Flat list of every item instance in a rollLoadout result (equipment + carry), e.g. for value totals.
 * @param {object} lo rollLoadout result
 * @returns {object[]}
 */
export function loadoutItems(lo) {
  if (!lo) return [];
  const out = [];
  for (const k of ['primary', 'secondary', 'armor', 'helmet', 'rig', 'backpack']) if (lo[k]) out.push(lo[k]);
  if (Array.isArray(lo.carry)) out.push(...lo.carry);
  return out;
}
