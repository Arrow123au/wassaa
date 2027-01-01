// Loot generation: container tables, loose ground loot and AI loadouts.
// Pure module (no DOM). All randomness goes through the rng passed in (util.makeRng API);
// a missing/odd rng degrades to a fixed-seed generator instead of throwing.
// Where a table says '@tag' instead of an item id, js/data/pools.js picks from the whole catalogue.
import { ITEMS } from './items.js';
import { CALIBERS } from './gunsys.js';
import { partsFor, pickTag, rollRare } from './pools.js';
import { newItem, itemValue, magOf, wear, WEAR_MAX } from '../game/itemutil.js';
import { sockets } from '../game/gun.js';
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

const CAL_ALIAS = { '9': '9mm', '5.56': '556', '7.62': '762', '12': '12g', '12ga': '12g', '20': '20g' };
const AP_ID = { '12g': 'a12_slug', '20g': 'a20_slug' };

/**
 * Ammo def id for a caliber. kind 'fmj' (default) | 'ap'; for shotguns 'fmj'/'buck' → buckshot, 'ap'/'slug' → slug.
 * Unknown caliber → null (never throws).
 * @param {string} caliber key of CALIBERS
 * @param {string} [kind]
 * @returns {string|null}
 */
export function ammoFor(caliber, kind = 'fmj') {
  const key = String(caliber), cal = own(CAL_ALIAS, key) ? CAL_ALIAS[key] : key;
  if (!own(CALIBERS, cal)) return null;
  const std = CALIBERS[cal].fmj;
  if (kind !== 'ap' && kind !== 'slug') return std;
  const ap = AP_ID[cal] || std.replace('_fmj', '_ap');
  return own(ITEMS, ap) ? ap : std;
}

/** Rounds found per stack in containers / on the ground as shares of a full stack; good rounds come in smaller numbers. */
const AMMO_FIND = [0.2, 0.62], AMMO_FIND_GROUND = [0.1, 0.32];
const AMMO_RARE = [1, 1, 0.8, 0.6, 0.45, 0.35];
const TIER_AMMO_MUL = [0.8, 1, 1.25];

/** Rounds of a caliber for a loadout: from the rarities lo..hi, else the plain round. */
function roundsOf(R, caliber, [lo, hi], tier = 2) {
  return pickTag(R, '@ammo:' + caliber + ':' + lo + '-' + hi, { tier }) || ammoFor(caliber);
}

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
 * @param {object} [first] one of the items that has to get in: it is placed before all others
 * @returns {{ placed: {it: object, x: number, y: number}[], rest: object[] }}
 */
export function packItems(items, w, h, first = null) {
  const placed = [], rest = [];
  w = Math.floor(Number(w)); h = Math.floor(Number(h));
  if (!Array.isArray(items) || !(w > 0) || !(h > 0) || w * h > 4096) return { placed, rest: Array.isArray(items) ? items.filter(Boolean) : rest };
  const occ = new Uint8Array(w * h);
  const order = items.filter((it) => it && typeof it === 'object').map((it, i) => ({ it, i, d: own(ITEMS, it.id) ? ITEMS[it.id] : null }))
    .filter((e) => { if (!e.d) rest.push(e.it); return !!e.d; })
    .sort((a, b) => (b.it === first) - (a.it === first) || (b.d.w * b.d.h - a.d.w * a.d.h) || (Math.max(b.d.w, b.d.h) - Math.max(a.d.w, a.d.h)) || (a.i - b.i));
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

/** Container loot tables (exported for the balance tests). */
export const LOOT_TABLES = {
  crate: {
    count: [[2, 3], [2, 4], [3, 5]],
    pool: [
      ['j_bolts', 12, 7, 4], ['j_wires', 12, 8, 4.5], ['j_tape', 11, 6, 4], ['j_valve', 7, 5.5, 3.5], ['j_filter', 2.5, 3, 2.4], ['j_fuel', 5, 5, 4],
      ['g_thinner', 3.5, 3, 2.5], ['g_mcu', 2, 3, 3], ['g_cl_tenugui', 2.5, 2, 1.5], ['g_ivset', 3.5, 3.5, 3],
      ['v_canned', 8, 4, 2], ['v_lighter', 5, 5, 3], ['v_phone', 3, 4, 4], ['v_radio', 2, 3, 3.5], ['v_gauge', 1.5, 2.5, 3],
      ['v_watch', 1, 2.5, 3.5], ['v_board', 1, 2.5, 3.5], ['v_battery', 1, 2.5, 3.5], ['v_tools', 1, 2, 3],
      ['v_binoc', 0.4, 1.5, 2.5], ['v_whisky', 0.4, 1.5, 2.5], ['v_flarebox', 0, 0.4, 1.2], ['v_camera', 0.2, 1.3, 2.7], ['v_ring', 0, 0.6, 2],
      ['v_drive', 0, 0.5, 1.5], ['v_catalyst', 0, 0.25, 0.9], ['v_ampoule', 0, 0.2, 0.8], ['v_cat', 0, 0.15, 0.6], ['v_goldbar', 0, 0.05, 0.35],
      ['a9_fmj', 6, 4, 2], ['a12_buck', 4, 3, 2], ['a556_fmj', 1, 3, 3], ['a762_fmj', 0.4, 1.5, 2.5],
      ['a12_slug', 1, 1.5, 1.5], ['a9_ap', 0.4, 1, 1.5], ['a556_ap', 0, 0.5, 1.5], ['a762_ap', 0, 0.3, 1],
      ['bandage', 3.5, 3.5, 3], ['hemostat', 1, 1.7, 2.3], ['medkit', 1.3, 1.9, 2.4], ['helm_cap', 1, 1, 0.5], ['rig_chest', 0.5, 1, 1],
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
      ['bandage', 11.5, 9, 5.5], ['hemostat', 3.8, 5.4, 5], ['medkit', 7.5, 9, 8.5], ['surgkit', 1.2, 3, 4.5], ['adrenaline', 0.7, 1.8, 3.4],
      ['antidote', 0.25, 1, 2], ['j_filter', 1.8, 1.8, 1.2], ['g_ivset', 6, 6, 4.5], ['g_cl_tenugui', 3, 2, 1],
      ['v_ampoule', 0.3, 0.9, 1.6], ['v_fogvial', 0.1, 0.35, 0.8], ['v_canned', 2, 1, 0.5], ['j_tape', 2, 1, 0.5],
      ['v_whisky', 0.5, 0.6, 0.6], ['v_phone', 0.5, 0.5, 0.5],
    ],
  },
  file: {
    count: [[1, 3], [2, 3], [2, 3]],
    pool: [
      ['v_docs', 0.4, 1, 2], ['v_manifest', 0.8, 2, 3], ['v_drive', 1, 2.5, 3.5], ['v_phone', 4, 4, 3.5], ['v_lighter', 3, 2.5, 2],
      ['v_watch', 2, 2.5, 3], ['v_ring', 0.5, 1, 2], ['v_camera', 0.7, 1.4, 1.9], ['v_radio', 1, 1.5, 1.5],
      ['j_tape', 3, 2, 1], ['v_canned', 2, 1, 0.5], ['key_vault', 0, 0, 0.12], ['g_dc_notebook', 0.3, 0.9, 1.5],
    ],
  },
  tool: {
    count: [[2, 3], [2, 3], [2, 4]],
    pool: [
      ['j_bolts', 8, 6, 4.5], ['j_wires', 8.5, 6.5, 5], ['j_tape', 7, 5.5, 4.5], ['j_valve', 7, 6, 5], ['j_filter', 2.4, 3, 2.4], ['j_fuel', 4, 4, 4],
      ['g_thinner', 4, 3.5, 3], ['g_mcu', 3, 3, 3],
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
      ['v_watch', 0.5, 1, 1.5], ['v_phone', 1.5, 1.5, 1.5], ['g_cl_tenugui', 4, 3, 2],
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

/**
 * What the same containers hold from the whole catalogue: [tag, weight in tier 1, 2, 3]. TAG_SHARE of all rolls come from
 * here, the rest from the tables above, which keep the goods of the hideout and the jobs coming.
 */
export const TAG_SHARE = 0.68;
export const TAG_TABLES = {
  crate: [
    ['@hard', 10, 7, 4], ['@ind', 6, 7, 6], ['@elec', 5, 7, 8], ['@chem', 5, 5, 4], ['@build', 6, 4, 2], ['@house', 8, 5, 3], ['@cloth', 5, 4, 3],
    ['@food', 10, 8, 6], ['@sea', 6, 5, 4], ['@tool', 6, 6, 6], ['@toy', 2, 2, 2], ['@sport', 2, 2, 2], ['@medsup', 4, 4, 4], ['@med', 2, 2.5, 3],
    ['@throw', 1.5, 2.5, 3.5], ['@part', 2, 3, 4.5], ['@ammo', 6, 6, 6], ['@kit', 1.5, 2, 2.5], ['@backpack', 1, 1, 1], ['@rig', 0.8, 1, 1],
  ],
  weapon: [
    ['@part', 20, 24, 28], ['@ammo', 26, 22, 18], ['@throw', 8, 11, 13], ['@kit', 5, 5, 5], ['@rig', 6, 6, 6], ['@helmet', 4, 5, 6], ['@armor', 2, 4, 5], ['@aux', 2, 4, 6],
  ],
  med: [['@med', 48, 50, 52], ['@medsup', 24, 20, 16], ['@chem', 8, 8, 7], ['@food', 12, 8, 5], ['@doc', 2, 2, 3], ['@elec', 2, 3, 4], ['@cloth', 3, 2, 1], ['@book', 1, 1, 1]],
  file: [
    ['@doc', 24, 28, 32], ['@office', 26, 18, 10], ['@elec', 10, 12, 14], ['@souv', 8, 6, 4], ['@coll', 5, 8, 10], ['@key', 5, 7, 9], ['@art', 2, 4, 6],
    ['@toy', 3, 2, 1], ['@food', 6, 4, 3], ['@jewel', 1, 2, 4], ['@book', 5, 5, 5],
  ],
  tool: [
    ['@hard', 20, 16, 12], ['@tool', 20, 20, 20], ['@ind', 12, 16, 20], ['@elec', 8, 12, 15], ['@build', 10, 7, 5], ['@chem', 8, 7, 6], ['@kit', 7, 9, 10],
    ['@sea', 6, 5, 4], ['@part', 2, 4, 6], ['@cloth', 3, 2, 1], ['@book', 1, 1, 1],
  ],
  safe: [
    ['@jewel', 30, 32, 30], ['@art', 12, 14, 16], ['@coll', 14, 14, 14], ['@doc', 16, 16, 16], ['@key', 8, 8, 10], ['@elec:2-5', 8, 8, 8], ['@souv', 6, 3, 1], ['@pistol:3-5', 2, 3, 4], ['@book', 2, 2, 3],
  ],
  locker: [
    ['@cloth', 18, 12, 8], ['@food', 12, 9, 6], ['@helmet', 7, 9, 10], ['@armor', 5, 7, 9], ['@rig', 8, 9, 9], ['@backpack', 7, 8, 8], ['@aux', 3, 5, 7], ['@ammo', 9, 9, 8],
    ['@throw', 3, 5, 6], ['@weapon', 4, 5, 6], ['@part', 3, 5, 6], ['@med', 6, 6, 6], ['@sport', 6, 4, 3], ['@toy', 3, 2, 2], ['@key', 2, 3, 4], ['@house', 6, 4, 2], ['@book', 1, 1, 1.5],
  ],
  body: [
    ['@weapon', 5, 6, 6], ['@ammo', 16, 14, 12], ['@med', 14, 13, 12], ['@food', 10, 8, 6], ['@key', 4, 5, 6], ['@cloth', 8, 5, 3], ['@jewel', 3, 4, 6], ['@souv', 5, 4, 3],
    ['@armor', 4, 5, 6], ['@helmet', 4, 5, 6], ['@rig', 5, 6, 6], ['@backpack', 4, 5, 5], ['@throw', 4, 6, 7], ['@part', 3, 5, 6], ['@doc', 3, 4, 5], ['@kit', 2, 3, 3], ['@aux', 1, 2, 3], ['@book', 0.5, 0.5, 0.5],
  ],
  ground: [
    ['@hard:1-3', 8, 6, 5], ['@house:1-3', 8, 6, 4], ['@food:1-3', 10, 8, 6], ['@cloth:1-3', 5, 4, 3], ['@ammo:1-3', 8, 8, 8], ['@elec:1-4', 3, 4, 6], ['@tool:1-3', 3, 3, 4],
    ['@sea:1-3', 4, 3, 2], ['@toy:1-4', 3, 2, 2], ['@souv:1-4', 3, 2, 2], ['@med:1-3', 3, 3, 4], ['@medsup:1-3', 4, 4, 4], ['@throw:1-3', 1, 2, 3], ['@doc:1-4', 2, 3, 3],
    ['@key:1-3', 1, 1.5, 2], ['@office:1-3', 3, 2, 1], ['@part:1-3', 1, 1.5, 2.5],
  ],
};
/** Guns of a weapon case, beside the table above. */
export const GUN_TAGS = [['@pistol', 12, 8, 4], ['@smg', 24, 22, 16], ['@shotgun', 24, 14, 8], ['@rifle', 24, 34, 38], ['@dmr', 4, 9, 13], ['@sniper', 3, 7, 11], ['@lmg', 1, 4, 8]];

/**
 * What changes the next raid instead of filling the purse: charms, cards for the weather, charts, warrants, sealed caskets, torn pages.
 * They lie beside everything else, drawn from a row of their own (slipIn), so that no world of an older seed moves by them. chance: in
 * a box of danger 1, 2, 3; rows: what it is then. On half of the whole routes (js/data/finds.js) somebody meets one of them.
 */
export const SLIP_CHANCE = [0.03, 0.045, 0.07];
export const SLIP_TAGS = {
  crate: [['@casket', 4], ['@charm', 2], ['@card', 2], ['@chart', 1], ['@page', 1]],
  weapon: [['@charm', 3], ['@bounty', 3], ['@casket', 1]],
  med: [['@card', 3], ['@charm', 2], ['@page', 2]],
  file: [['@page', 4], ['@chart', 3], ['@bounty', 3], ['@card', 2]],
  tool: [['@casket', 3], ['@charm', 2], ['@card', 2], ['@chart', 1]],
  safe: [['@casket', 4], ['@charm', 3], ['@chart', 3], ['@page', 2], ['@bounty', 1]],
  locker: [['@charm', 4], ['@card', 3], ['@bounty', 2], ['@casket', 1], ['@page', 1]],
  body: [['@charm', 3], ['@bounty', 3], ['@card', 2], ['@chart', 1], ['@page', 1]],
};
/** What people carry of it: [chance, rows]. Whoever leads knows where something lies and who is looked for. */
export const SLIP_CARRIED = {
  stray: [0.02, [['@card:1-2', 2], ['@charm:1-2', 1], ['@page:1-2', 1]]],
  warden: [0.03, [['@card:1-3', 2], ['@bounty:1-3', 2], ['@charm:1-2', 1]]],
  guard: [0.05, [['@charm:1-3', 2], ['@card:1-3', 1], ['@bounty:1-3', 1]]],
  rival: [0.12, [['@charm:1-4', 3], ['@chart:1-4', 2], ['@bounty:1-4', 2], ['@card:1-4', 2], ['@page:1-4', 1]]],
  boss: [0.35, [['@chart:3-5', 3], ['@charm:3-5', 3], ['@bounty:3-5', 2], ['@casket:3-4', 2], ['@page:3-5', 1]]],
};
/**
 * One of them for a box, or null: also when the catalogue has nothing of the kind that was drawn. The fine ones (rank 4 and 5) belong to
 * dangerous ground and behind locks, and at the landing (near) there are only the plain ones.
 * @param {string} kind container kind @param {number} tier 1..3 @param {Function} R a generator of its own
 * @param {{ map?: string, locked?: boolean, near?: boolean, fit?: [number, number] }} [o]
 */
export function slipIn(kind, tier, R, o = {}) {
  const rows = own(SLIP_TAGS, kind) ? SLIP_TAGS[kind] : null;
  if (!rows || !R.chance(SLIP_CHANCE[tier - 1] * (o.locked ? 2 : 1))) return null;
  const id = pickTag(R, R.weighted(rows) + (o.locked || tier === 3 ? ':1-5' : o.near ? ':1-2' : ':1-3'), { tier, map: o.map, locked: o.locked, lies: true, fit: o.fit });
  return id && newItem(id);
}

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

/** Wear of a gun or a piece of armour found: [now, what it can be repaired to], both below new. */
function wornDown(it, share, R) {
  const [, , max] = wear(it);
  if (!max) return it;
  const top = Math.min(1, share + (1 - share) * R.range(0.3, 1));   // the longer it lay about, the less can be mended
  it.d = clampInt(max * share, 1, max);
  if (top < 0.985) it.m = Math.max(it.d, clampInt(max * top, 1, max)); else delete it.m;
  if (it.d === max && ITEMS[it.id].type === 'weapon') delete it.d;
  return it;
}

/** Give a gun some parts: every free socket gets one with the chance p, of the rarities up to `hi`. Changes the magazine first. */
function fitParts(it, p, hi, tier, R) {
  const s = sockets(it);
  for (const slot in s) {
    if (!R.chance(slot === 'mag' ? p * 0.7 : p)) continue;
    const lists = partsFor(slot, s[slot]), from = [];
    for (let r = 0; r < hi; r++) if (lists[r].length) from.push([lists[r], [60, 30, 12, 3, 0.6][r] * (tier > 1 && r > 1 ? tier : 1)]);
    if (from.length) (it.p || (it.p = {}))[slot] = R.pick(R.weighted(from));
  }
  return it;
}

/** Item instance for loot found in the world (random count/durability/uses/mag). */
function lootInstance(id, tier, R, ground = false) {
  const d = ITEMS[id];
  if (!d) return null;
  if (d.type === 'ammo') {
    const [lo, hi] = ground ? AMMO_FIND_GROUND : AMMO_FIND;
    return newItem(id, { n: clampInt(R.range(lo, hi) * d.stack * TIER_AMMO_MUL[tier - 1] * AMMO_RARE[d.rarity - 1], 1, d.stack || 1) });
  }
  if (d.type === 'weapon') {
    const it = wornDown(newItem(id), R.range(0.35, 1), R);
    if (R.chance(0.35)) fitParts(it, 0.22, Math.min(5, d.rarity + 1), tier, R);
    if (R.chance(0.35)) it.ld = { a: ammoFor(d.caliber, 'fmj'), n: R.int(1, Math.max(1, magOf(it))) };
    return it;
  }
  const it = newItem(id);
  if (wear(it)[2]) return wornDown(it, R.range(0.35, 1), R);
  if (d.uses > 1) it.q = d.type === 'key' ? R.int(Math.ceil(d.uses * 0.35), d.uses) : R.chance(0.55) ? d.uses : R.int(1, d.uses);
  return it;
}

/** A stack of one kind of rounds sized around `mag` (spare ammo for loadouts / weapon cases). */
function ammoStack(id, mag, R, mulLo = 0.5, mulHi = 2) {
  const d = id && ITEMS[id];
  if (!d) return null;
  const n = R.int(Math.max(1, Math.ceil(mag * mulLo)), Math.max(1, Math.round(mag * mulHi)));
  return newItem(id, { n: Math.min(d.stack || 1, n) });
}

// ───────────────────────────── containers ─────────────────────────────

/** One id from a tag table, or null (nothing of that kind in the catalogue). */
function fromTags(rows, tier, R, o) {
  return pickTag(R, R.weighted(rows.map((r) => [r[0], r[tier]])), o);
}

function rollContainerRaw(kind, tier, R, o) {
  const tbl = LOOT_TABLES[kind], ct = CT[kind], grid = CONTAINERS[kind].grid;
  const pick = { tier, locked: o.locked, map: o.map, lies: true, fit: grid, batch: o.batch };
  const out = [];
  R();   // once the draw for a 幻, which now belongs to the box and not to its contents (prizes in js/raid/fieldstock.js): the worlds of older seeds stay as they were
  if (kind === 'weapon') {
    const gid = (R.chance(TAG_SHARE) && fromTags(GUN_TAGS, tier, R, pick)) || R.weighted(ct.guns[tier - 1]);
    const gd = ITEMS[gid];
    if (gd) {
      const gun = lootInstance(gid, tier, R);
      out.push(gun);
      const stacks = R.int(1, 2), hi = [2, 3, 4][tier - 1];
      for (let i = 0; i < stacks; i++) out.push(ammoStack(roundsOf(R, gd.caliber, [1, hi], tier), magOf(gun), R, 0.6, 1.6));
    }
  }
  const [lo, hi] = tbl.count[tier - 1];
  const n = R.int(lo, hi) + (o.locked ? 1 : 0);
  const entries = ct.pool[tier - 1];
  for (let i = 0; i < n && entries.length; i++) {
    const id = (R.chance(o.locked ? 0.85 : TAG_SHARE) && fromTags(TAG_TABLES[kind], tier, R, pick)) || R.weighted(entries);
    out.push(lootInstance(id, tier, R));
  }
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
 * @param {{ map?: string, locked?: boolean }} [o] map: its own goods can turn up too; locked: one more and better things
 * @returns {object[]} item instances
 */
export function rollContainer(kind, tier, rng, o) {
  return rollContainerGrid(kind, tier, rng, o).items.map((e) => e.it);
}

/**
 * Like rollContainer but returns a ready Grid `{ w, h, k:'loot', items:[{it,x,y}] }` (SPEC §3.3).
 * @param {string} kind
 * @param {number} tier
 * @param {Function} rng
 * @param {{ map?: string, locked?: boolean }} [o]
 * @returns {{w: number, h: number, k: string, items: {it: object, x: number, y: number}[]}}
 */
export function rollContainerGrid(kind, tier, rng, o = {}) {
  const k = own(LOOT_TABLES, kind) ? kind : 'crate';
  const t = normTier(tier);
  const R = asRng(rng);
  const [w, h] = CONTAINERS[k].grid;
  const raw = rollContainerRaw(k, t, R, o || {});
  // the thing the container is for goes in first: a 幻 item, the gun of a weapon case
  const { placed } = packItems(raw, w, h, raw.find((it) => ITEMS[it.id].rarity === 6) || (k === 'weapon' ? raw.find((it) => ITEMS[it.id].type === 'weapon') : null));
  return { w, h, k: 'loot', items: placed };
}

/**
 * What a map is known for: the chance of one more find in a container, on top of its own roll (ids or '@tag:rarity'). This is what the
 * danger pays: of ten raids to the port four come home, to the refinery three, to the shipyard two and to the cape fewer still, and
 * each has to pay for the lost ones. The amounts are measured with whole careers (docs/SYSTEMS.md §14).
 */
export const MAP_GOODS = {
  port: { chance: 0.3, pool: [['v_whisky', 0.12], ['@sea:3', 3], ['@elec:3', 3], ['@coll:3', 3], ['@souv:3-4', 1.5], ['@jewel:3', 1], ['@toy:2-4', 1]] },
  refinery: { chance: 0.95, pool: [['v_catalyst', 3], ['v_ampoule', 2], ['v_gauge', 0.8], ['v_board', 0.8], ['v_battery', 0.6], ['v_tools', 0.6], ['@ind:3', 2], ['@ind:4', 2.5], ['@elec:4', 2], ['@chem:4', 2], ['@part:4', 1.2], ['@ind:5', 0.25], ['@elec:5', 0.25]],
    weapon: '@part:3-4', med: '@med:3-4', body: '@jewel:3-4' },
  shipyard: { chance: 1, pool: [['v_goldbar', 3], ['v_flarebox', 1.5], ['v_manifest', 1.2], ['v_binoc', 0.5], ['@sea:4', 3], ['@jewel:4', 4], ['@coll:4', 1.5], ['@part:4-5', 2], ['@art:4', 2],
    ['@sea:5', 1.2], ['@jewel:5', 1.2], ['@part:5', 1.5], ['@art:5', 0.4]],
    weapon: '@part:4', med: '@med:4', body: '@jewel:4' },
  // the hardest map pays best: an open and a locked box are each worth about a fifth more than at the shipyard. Its log books stand on
  // the shelves, where the job sends for them.
  cape: { chance: 1, pool: [['v_fogvial', 2.4], ['v_goldbar', 1.6], ['@elec:4', 4.2], ['@tool:4', 2.6], ['@office:4-5', 1.8], ['@aux:4-5', 4], ['@medsup:4-5', 2.2],
    ['@elec:5', 5], ['@tool:5', 4.4], ['@part:5', 4], ['@chem:5', 1]],
    file: [['v_logbook', 2.6], ['@office:4-5', 3.6], ['@elec:5', 3.8]],
    weapon: '@part:4-5', med: '@med:4-5', body: '@elec:4-5' },
};
/** Boxes that take from the pool of a map. A medicine shelf, a gun case and a body hold only their own kind of goods (or none), and
 *  so does any box with rows of its own. */
export const GOODS_IN = ['crate', 'tool', 'locker', 'file', 'safe'];

/** What one kind of box can hold of the goods a map is known for: rows [id or tag, weight], none: []. */
export function goodsOf(mapId, kind) {
  const g = own(MAP_GOODS, mapId) ? MAP_GOODS[mapId] : null, rows = g && (g[kind] || (GOODS_IN.includes(kind) && g.pool));
  return typeof rows === 'string' ? [[rows, 1]] : rows || [];
}
/** The extra find for one container of a map, or null. chance: other than the map's own (see `goods` in js/raid/raid.js) */
export function rollGoods(mapId, kind, rng, chance = MAP_GOODS[mapId]?.chance) {
  const rows = goodsOf(mapId, kind);
  if (!rows.length) return null;
  const R = asRng(rng);
  if (!R.chance(chance)) return null;
  const id = rows.length > 1 ? R.weighted(rows) : rows[0][0];
  return id[0] === '@' ? lootInstance(pickTag(R, id, { tier: 3, map: mapId, lies: true, fit: CONTAINERS[kind].grid }), 3, R) : newItem(id);
}

/**
 * Roll one loose ground item for a zone tier (small items only, ≤ 2×2). May return null.
 * @param {number} tier 1..3
 * @param {Function} rng
 * @param {string} [map]
 * @returns {object|null} item instance
 */
export function rollGround(tier, rng, map) {
  const t = normTier(tier);
  const R = asRng(rng);
  if (R.chance(GROUND_TABLE.none[t - 1])) return null;
  const id = (R.chance(TAG_SHARE) && fromTags(TAG_TABLES.ground, t, R, { tier: t, map, lies: true, fit: [2, 2] })) || R.weighted(GROUND[t - 1]);
  return id ? lootInstance(id, t, R, true) : null;
}

/**
 * The mid-raid supply crate (js/raid/supply.js). Not in CONTAINERS: no map places it and it has no tiers.
 * Room for everything rollSupplyDrop can give, and no wider than a body: five columns fit the loot screen of the smallest phone.
 */
export const SUPPLY_CRATE = { name: '封鎖物資箱', grid: [5, 4] };

/**
 * What the blockade sends, by the level a map asks for (port 1, refinery 3, shipyard 5, cape 7). The crate is marked on everybody's
 * map, so its worth follows the stage: about 26,000 / 38,000 / 50,000 / 62,000 CR including the flare case (a tier-3 container holds
 * about 15,500). No AP rounds, no battle rifle and no vault key for beginners.
 * load / spare: ammo kind in the gun and beside it (spare: min..max magazines); meds / vals: number of picks and pool.
 */
export const SUPPLY_STAGES = [
  {
    level: 7, worth: 62000, load: 'ap', spare: ['ap', 0.8, 1.2],
    guns: [['dmr_heron', 32], ['br_vulture', 34], ['@rifle:3', 20], ['@dmr:3', 8], ['sr_mimizuku', 3], ['sr_waki', 3]],   // named: a tag picks guns of up to 4×2, no sniper rifle is so short
    meds: [1, [['surgkit', 6], ['antidote', 3], ['adrenaline', 5], ['@med:3', 6]]],
    vals: [1, [['v_goldbar', 0.3], ['v_fogvial', 3], ['v_catalyst', 3], ['v_docs', 3], ['v_ampoule', 1.5], ['key_vault', 0.3]]],
  },
  {
    level: 5, worth: 50000, load: 'ap', spare: ['ap', 0.7, 1.1],
    guns: [['ar_kestrel', 34], ['br_vulture', 17], ['dmr_heron', 10], ['smg_wasp', 14], ['@rifle:2-3', 20], ['@dmr:2-3', 5]],
    meds: [1, [['surgkit', 4], ['antidote', 1.5], ['adrenaline', 4], ['medkit', 4], ['@med:2-3', 6]]],
    vals: [1, [['v_catalyst', 2], ['v_fogvial', 1.5], ['v_docs', 2.5], ['v_ampoule', 3], ['v_manifest', 3.5], ['v_goldbar', 0.2], ['key_vault', 0.2]]],
  },
  {
    level: 3, worth: 38000, load: 'fmj', spare: ['ap', 0.5, 1],
    guns: [['ar_kestrel', 5], ['smg_wasp', 2], ['sg_mule', 1], ['@rifle:1-2', 4]],
    meds: [1, [['surgkit', 3], ['adrenaline', 3], ['antidote', 2], ['medkit', 3], ['@med:2-3', 4]]],
    vals: [1, [['v_manifest', 3], ['v_drive', 3], ['v_binoc', 2], ['v_docs', 1]]],
  },
  {
    level: 1, worth: 26000, load: 'fmj', spare: ['fmj', 1, 2],
    guns: [['smg_wasp', 4], ['sg_mule', 3], ['ar_kestrel', 1], ['@smg:1-2', 3], ['@shotgun:1-2', 2]],
    meds: [2, [['medkit', 3], ['hemostat', 4], ['bandage', 4], ['@med:1-2', 4]]],
    vals: [1, [['v_radio', 4], ['v_gauge', 4], ['v_binoc', 1]]],
  },
];

/** A row's id, a tag resolved to an item; null when the catalogue has nothing of the kind. */
function pickRow(rows, R, o) {
  const id = rows.length ? R.weighted(rows) : null;
  if (id === null || id[0] !== '@') return id;
  return pickTag(R, id, o) || pickRow(rows.filter((r) => r[0] === null || r[0][0] !== '@'), R, o);
}

/**
 * Roll the contents of the supply crate: the flare case, a loaded gun with spare rounds, medicine and valuables. A sealed
 * crate, so nothing in it is used.
 * @param {Function} rng
 * @param {number} [level] level requirement of the map (without a map: the highest stage)
 * @returns {object[]} item instances that fit SUPPLY_CRATE.grid when placed in order
 */
export function rollSupplyDrop(rng, level = SUPPLY_STAGES[0].level) {
  const R = asRng(rng);
  const S = SUPPLY_STAGES.find((s) => level >= s.level) || SUPPLY_STAGES[SUPPLY_STAGES.length - 1];
  for (let n = 0; ; n++) {   // packed again when it comes out far from the worth of its stage: the dearest gun beside the dearest medicine is 1.6 times that
    const items = packSupply(R, S), v = items.reduce((s, it) => s + itemValue(it), 0) / S.worth;
    if (n > 5 || (v > 0.6 && v < 1.5)) return items;
  }
}
function packSupply(R, S) {
  const o = { tier: 2, fit: [4, 2] }, small = { tier: 2, fit: [2, 1] };
  const picks = ([n, pool]) => Array.from({ length: n }, () => newItem(pickRow(pool, R, small)));
  const id = pickRow(S.guns, R, o), gd = ITEMS[id];
  const vals = gd.value > 26000 ? [S.vals[0], S.vals[1].filter((r) => r[0] !== 'v_goldbar')] : S.vals;     // never gold beside one of the dearest guns
  const gun = newItem(id, { ld: { a: ammoFor(gd.caliber, S.load), n: gd.mag } });
  const raw = [newItem('v_flarebox'), gun, ammoStack(ammoFor(gd.caliber, S.spare[0]), gd.mag, R, S.spare[1], S.spare[2]), ...picks(S.meds), ...picks(vals)];
  const [w, h] = SUPPLY_CRATE.grid;
  return packItems(mergeStacks(raw), w, h).placed.map((e) => e.it);
}

// ───────────────────────────── AI loadouts ─────────────────────────────

/**
 * Loadout tables by faction (exported for the balance tests); 'guard' (the men around a boss) is a role within one, '<faction>_<map>'
 * the people of one map. primary: weighted gun ids or tags (null = pistol-only); pistol: [chance of a sidearm beside a primary, rows];
 * ammo: rarities of the rounds; gear tables are weighted ids or tags; cond / dur: condition of guns / armour (shares of new);
 * parts: [chance per slot, highest rarity]; throws: [chance, most of them, rows]; spare: [min,max] stacks for the main gun;
 * meds: [id or tag, chance] each; extra: { n: [min,max], pool } valuables/junk carried.
 */
const SMALL_ARMS = [['pistol_hound', 5], ['@pistol:1-2', 5]];
const JUNK = [['j_bolts', 3], ['j_wires', 3], ['j_tape', 3], ['j_valve', 2], ['v_canned', 4], ['v_lighter', 3], ['v_phone', 2], ['v_watch', 1], ['v_radio', 1], ['@food:1-2', 8], ['@house:1-2', 4], ['@souv:1-3', 3], ['@key:1-2', 2]];
// A leader is the only one who may wear or carry something 伝説級, and seldom: about one of them in five has a piece of it (the key apart).
const BOSS = {
  primary: [['br_vulture', 45], ['dmr_heron', 16], ['@rifle:4', 25], ['@rifle:5', 2], ['@dmr:4', 12]],
  pistol: [1, [['@pistol:2-3', 7], ['@pistol:4', 3]]], ammo: [4, 4],
  armor: [['vest_heavy', 6], ['@armor:4', 3.7], ['@armor:5', 0.3]],
  helmet: [['helm_heavy', 6], ['@helmet:4', 3.7], ['@helmet:5', 0.3]],
  aux: [[null, 1], ['@aux:3-4', 1]],
  rig: [['rig_assault', 5], ['@rig:3', 4], ['@rig:4', 1]],
  backpack: [['bp_raid', 4], ['@backpack:3', 5], ['@backpack:4', 1]],
  cond: [0.75, 0.96], dur: [0.7, 1], parts: [0.3, 3], spare: [1, 2],
  throws: [1, 3, [['@throw:frag:2-4', 6], ['@throw:flash:2-4', 2], ['@throw:smoke:2-4', 2]]],
  meds: [['surgkit', 1], ['medkit', 0.45], ['antidote', 0.35], ['adrenaline', 0.25], ['@med:3-4', 0.35]],
  extra: {
    n: [1, 2],
    pool: [['v_goldbar', 0.5], ['v_cat', 1], ['v_fogvial', 1.5], ['v_catalyst', 1.5], ['v_docs', 2], ['v_ampoule', 2.5], ['v_manifest', 2], ['v_ring', 2.5], ['v_camera', 2], ['v_drive', 2.5], ['@jewel:3-4', 5], ['@coll:3-4', 5], ['@doc:3-4', 4]],
  },
  always: ['key_vault'], rare: 0.02,
};
export const LOADOUTS = {
  stray: {
    primary: [[null, 46], ['sg_mule', 16], ['@shotgun:1-2', 16], ['smg_wasp', 5], ['@smg:1-2', 9], ['@rifle:1', 6], ['@sniper:1', 2]],
    pistol: [0.12, SMALL_ARMS], ammo: [1, 1],
    armor: [[null, 86], ['vest_soft', 5], ['@armor:1', 9]],
    helmet: [[null, 66], ['helm_cap', 14], ['@helmet:1', 19], ['helm_combat', 1]],
    aux: [[null, 97], ['@aux:1', 3]],
    rig: [[null, 78], ['rig_chest', 8], ['@rig:1', 14]],
    backpack: [[null, 76], ['bp_sling', 9], ['@backpack:1', 13], ['bp_day', 2]],
    cond: [0.28, 0.72], dur: [0.3, 0.85], parts: [0.05, 1], spare: [1, 2],
    throws: [0.07, 1, [['@throw:frag:1', 3], ['@throw:fire:1-2', 3], ['@throw:decoy:1-2', 1]]],
    meds: [['bandage', 0.34], ['hemostat', 0.06], ['@med:1', 0.08]],
    extra: { n: [0, 1], pool: JUNK },
  },
  warden: {
    primary: [['ar_kestrel', 16], ['@rifle:1-3', 26], ['smg_wasp', 12], ['@smg:1-3', 17], ['sg_mule', 7], ['@shotgun:1-3', 10], ['br_vulture', 3], ['dmr_heron', 1.5], ['@dmr:1-3', 4], ['@lmg:1-2', 2.5], ['@sniper:1-2', 1]],
    pistol: [0.3, SMALL_ARMS], ammo: [1, 3],
    armor: [[null, 12], ['vest_soft', 22], ['@armor:1-2', 28], ['vest_plate', 14], ['@armor:2-3', 24]],
    helmet: [[null, 18], ['helm_cap', 14], ['@helmet:1-2', 26], ['helm_combat', 18], ['@helmet:2-3', 24]],
    aux: [[null, 90], ['@aux:1-3', 10]],
    rig: [[null, 16], ['rig_chest', 28], ['@rig:1-2', 36], ['rig_assault', 8], ['@rig:2-3', 12]],
    backpack: [[null, 76], ['bp_sling', 5], ['bp_day', 6], ['@backpack:1-2', 11], ['bp_hiker', 2]],
    cond: [0.45, 0.88], dur: [0.35, 0.85], parts: [0.15, 2], spare: [1, 2],
    throws: [0.35, 1, [['@throw:frag:1-3', 6], ['@throw:flash:1-3', 2], ['@throw:smoke:1-3', 2], ['@throw:gas:1-3', 1]]],
    meds: [['bandage', 0.4], ['hemostat', 0.2], ['medkit', 0.2], ['@med:1-3', 0.15]],
    extra: { n: [0, 1], pool: [['v_radio', 3], ['v_battery', 2], ['v_gauge', 1.8], ['j_filter', 1.5], ['v_lighter', 2], ['v_watch', 2], ['v_canned', 2], ['v_binoc', 1.5], ['v_flarebox', 0.8], ['v_drive', 1], ['v_docs', 0.4], ['@elec:1-3', 4], ['@doc:1-3', 3], ['@key:1-3', 4], ['@food:1-3', 3]] },
  },
  guard: {
    primary: [['ar_kestrel', 10], ['br_vulture', 8], ['@rifle:2-4', 38], ['@smg:2-4', 13], ['@shotgun:3-4', 9], ['@dmr:2-3', 10], ['@lmg:2-3', 12]],
    pistol: [0.4, SMALL_ARMS], ammo: [2, 4],
    armor: [['vest_plate', 24], ['@armor:3', 46], ['@armor:4', 24], ['vest_heavy', 6]],
    helmet: [['helm_combat', 30], ['@helmet:3', 46], ['@helmet:4', 20], ['helm_heavy', 4]],
    aux: [[null, 78], ['@aux:2-4', 22]],
    rig: [['rig_chest', 14], ['rig_assault', 26], ['@rig:2-3', 60]],
    backpack: [[null, 70], ['bp_day', 10], ['@backpack:2-3', 20]],
    cond: [0.62, 0.95], dur: [0.5, 0.92], parts: [0.26, 3], spare: [1, 2],
    throws: [0.55, 2, [['@throw:frag:2-3', 6], ['@throw:flash:2-3', 2], ['@throw:smoke:1-3', 2], ['@throw:gas:2-3', 1]]],
    meds: [['bandage', 0.4], ['hemostat', 0.35], ['medkit', 0.3], ['@med:2-3', 0.2]],
    extra: { n: [0, 1], pool: [['v_radio', 3], ['v_battery', 2], ['v_binoc', 2], ['v_flarebox', 1], ['v_docs', 1], ['@doc:2-4', 4], ['@key:2-3', 5], ['@elec:2-4', 4]] },
  },
  rival: {
    primary: [['ar_kestrel', 14], ['@rifle:2-4', 30], ['smg_wasp', 6], ['@smg:2-4', 17], ['sg_mule', 3], ['@shotgun:2-4', 9], ['br_vulture', 5], ['dmr_heron', 3], ['@dmr:2-4', 7], ['@sniper:2-3', 3], ['@lmg:2-3', 3]],
    pistol: [0.4, [['pistol_hound', 3], ['@pistol:1-4', 7]]], ammo: [1, 4],
    armor: [[null, 5], ['vest_soft', 14], ['@armor:1-3', 34], ['vest_plate', 20], ['@armor:3-4', 24], ['vest_heavy', 3]],
    helmet: [[null, 11], ['helm_cap', 9], ['@helmet:1-3', 34], ['helm_combat', 22], ['@helmet:3-4', 21], ['helm_heavy', 3]],
    aux: [[null, 80], ['@aux:1-4', 20]],
    rig: [[null, 8], ['rig_chest', 20], ['@rig:1-3', 42], ['rig_assault', 14], ['@rig:3-4', 16]],
    backpack: [[null, 10], ['bp_sling', 7], ['bp_day', 18], ['@backpack:1-3', 40], ['bp_hiker', 11], ['@backpack:3-4', 11], ['bp_raid', 3]],
    cond: [0.5, 0.95], dur: [0.4, 0.9], parts: [0.24, 3], spare: [1, 2],
    throws: [0.42, 2, [['@throw:frag:1-4', 6], ['@throw:flash:1-3', 2], ['@throw:smoke:1-3', 3], ['@throw:fire:1-3', 2], ['@throw:gas:1-3', 1]]],
    meds: [['bandage', 0.45], ['hemostat', 0.25], ['medkit', 0.35], ['surgkit', 0.08], ['adrenaline', 0.08], ['antidote', 0.06], ['@med:2-4', 0.25]],
    extra: {
      n: [1, 2],
      pool: [['v_watch', 3], ['v_ring', 2], ['v_drive', 2], ['v_phone', 3], ['v_board', 2], ['v_battery', 2], ['v_tools', 2],
        ['v_gauge', 2], ['v_manifest', 1.4], ['v_flarebox', 1], ['v_catalyst', 0.6],
        ['v_camera', 1], ['v_binoc', 1.5], ['v_whisky', 1.5], ['v_ampoule', 0.6], ['v_fogvial', 0.3], ['v_docs', 0.5], ['j_fuel', 1], ['j_wires', 1.5], ['j_filter', 1],
        ['@jewel:1-4', 6], ['@coll:1-4', 5], ['@elec:1-4', 6], ['@doc:1-4', 5], ['@key:1-4', 6], ['@tool:2-4', 4], ['@souv:1-4', 4], ['@sea:2-4', 3]],
    },
  },
  boss: BOSS,
  // the fire of the refinery, the heavy gun of the shipyard, and the long bursts out of the fog at the cape
  boss_refinery: { ...BOSS, primary: [['br_vulture', 28], ['@rifle:4', 40], ['@lmg:3', 16], ['@shotgun:4', 14], ['@shotgun:5', 2]], throws: [1, 4, [['@throw:fire:2-4', 7], ['@throw:gas:2-4', 2], ['@throw:frag:3-4', 2]]] },
  boss_shipyard: { ...BOSS, primary: [['@lmg:3-4', 60], ['br_vulture', 24], ['@rifle:4', 14], ['@lmg:5', 2]], throws: [1, 3, [['@throw:frag:3-4', 7], ['@throw:flash:3-4', 3]]] },
  boss_cape: { ...BOSS, primary: [['ar_condor', 28], ['ar_hibarihi', 14], ['lmg_nauman', 18], ['lmg_kesai', 18], ['@dmr:4', 20], ['@dmr:5', 2]], throws: [1, 4, [['@throw:smoke:2-4', 6], ['@throw:frag:3-4', 3], ['@throw:flash:3-4', 2]]] },
};

// the last station is still held: the wardens of the cape have better guns, plates and rounds than those of the other maps
LOADOUTS.warden_cape = {
  ...LOADOUTS.warden,
  primary: [['ar_kestrel', 8], ['@rifle:2-4', 36], ['@smg:2-4', 16], ['@shotgun:2-4', 10], ['br_vulture', 8], ['@dmr:2-3', 10], ['@lmg:2-3', 9], ['@sniper:2-3', 3]], ammo: [2, 4],
  armor: [['vest_soft', 14], ['vest_plate', 24], ['@armor:2-3', 48], ['@armor:4', 14]],
  helmet: [['helm_cap', 10], ['helm_combat', 28], ['@helmet:2-3', 46], ['@helmet:4', 16]],
  cond: [0.6, 0.94], dur: [0.5, 0.95],
};

// A closed perimeter. Every patrol at the atoll answers to the same watch. What is precious on a chief is the business of js/raid/atoll.js.
LOADOUTS.boss_atoll = { ...BOSS, rare: 0 };
LOADOUTS.warden_atoll = { ...LOADOUTS.warden_cape, armor: [['@armor:3-4', 1]], ammo: [3, 4] };
LOADOUTS.guard_atoll = { ...LOADOUTS.guard, armor: [['@armor:4', 1]], ammo: [3, 4] };

const BODY_GRID = CONTAINERS.body.grid;

/** A gun of an enemy: worn, with some parts, the magazine full of `ammo`. */
function carriedGun(id, L, tier, ammo, R) {
  const it = wornDown(newItem(id), R.range(L.cond[0], L.cond[1]), R);
  fitParts(it, L.parts[0], L.parts[1], tier, R);
  it.ld = { a: ammo, n: magOf(it) };
  return it;
}

/**
 * Roll an AI loadout. Weapons come LOADED (ld = { a: ammo id of the gun's caliber, n: mag }).
 * primary may be null (pistol-only strays); at least one of primary/secondary is always set.
 * carry = spare ammo stacks for the guns (+ throwables / meds / valuables); the boss always carries key_vault.
 * carry always packs into CONTAINERS.body.grid (5×4) and therefore into the 8×8 corpse grid.
 * Unknown faction → 'stray'.
 * @param {'stray'|'warden'|'rival'|'boss'|'guard'} faction
 * @param {Function} rng
 * @param {{ map?: string }} [o]
 * @returns {{primary: object|null, secondary: object|null, armor: object|null, helmet: object|null, aux: object|null,
 *   rig: object|null, backpack: object|null, carry: object[]}}
 */
export function rollLoadout(faction, rng, o = {}) {
  const map = o && o.map;
  const L = own(LOADOUTS, faction + '_' + map) ? LOADOUTS[faction + '_' + map] : own(LOADOUTS, faction) ? LOADOUTS[faction] : LOADOUTS.stray;
  const R = asRng(rng), tier = faction === 'boss' ? 3 : faction === 'stray' ? 1 : 2, pick = { tier, map };
  const pid = pickRow(L.primary, R, pick), pd = pid ? ITEMS[pid] : null;
  const main = pd && pd.type === 'weapon' ? carriedGun(pid, L, tier, roundsOf(R, pd.caliber, L.ammo, tier), R) : null;
  const hasPistol = !main || R.chance(L.pistol[0]);
  let secondary = null;
  if (hasPistol) {
    const sid = pickRow(L.pistol[1], R, pick) || 'pistol_hound';
    secondary = carriedGun(sid, L, tier, roundsOf(R, ITEMS[sid].caliber, L.ammo, tier), R);
  }

  const gear = (tbl) => {
    const id = tbl && pickRow(tbl, R, pick);
    if (!id) return null;
    const it = newItem(id);
    return wear(it)[2] ? wornDown(it, R.range(L.dur[0], L.dur[1]), R) : it;
  };
  let armor = gear(L.armor);
  const helmet = gear(L.helmet);
  let rig = gear(L.rig);
  const backpack = gear(L.backpack);
  if (rig && armor && ITEMS[rig.id].tier) {                               // plates once: the better of vest and rig
    if (ITEMS[rig.id].tier >= ITEMS[armor.id].tier) armor = null; else rig = newItem(ITEMS[rig.id].rarity > 2 ? 'rig_assault' : 'rig_chest');
  }
  const aux = helmet && ITEMS[helmet.id].noaux ? null : gear(L.aux);

  const carry = [];
  if (L.always) for (const id of L.always) carry.push(newItem(id));
  if (L.rare && R.chance(L.rare)) { const id = rollRare(R, null, { map, fit: [2, 2] }); if (id) carry.push(newItem(id)); }
  const keepAll = carry.map((it) => it.id);
  if (R.chance(L.throws[0])) for (let i = R.int(1, L.throws[1]); i > 0; i--) { const id = pickRow(L.throws[2], R, pick); if (id) carry.push(newItem(id)); }
  const first = main || secondary, spare = R.int(L.spare[0], L.spare[1]);
  for (let i = 0; i < spare; i++) carry.push(ammoStack(first.ld.a, magOf(first), R, 0.5, 1.5));
  if (main && secondary && R.chance(0.6)) carry.push(ammoStack(secondary.ld.a, magOf(secondary), R, 0.5, 1.2));
  for (const [id, p] of L.meds) if (R.chance(p)) { const m = id[0] === '@' ? pickTag(R, id, pick) : id; if (m) carry.push(lootInstance(m, 2, R)); }
  const ne = R.int(L.extra.n[0], L.extra.n[1]);
  for (let i = 0; i < ne; i++) { const id = pickRow(L.extra.pool, R, { ...pick, fit: [2, 2] }); if (id) carry.push(newItem(id)); }

  // from a place of its own in the row: what comes after it (the way he faces) stays as it was
  const slips = SLIP_CARRIED[faction], back = slips && R.checkpoint?.();
  if (back) { const id = R.chance(slips[0]) ? pickTag(R, R.weighted(slips[1]), { ...pick, fit: [2, 2] }) : null; if (id) carry.push(newItem(id)); back(); }

  // keep the corpse tidy: merge stacks, drop whatever cannot fit a body grid (never the always-items)
  const merged = mergeStacks(carry.filter(Boolean));
  const { placed, rest } = packItems(merged, BODY_GRID[0], BODY_GRID[1]);
  const keep = placed.map((e) => e.it);
  for (const it of rest) if (keepAll.includes(it.id)) keep.unshift(it);
  for (const it of keep) delete it.r;
  return { primary: main, secondary, armor, helmet, aux, rig, backpack, carry: keep };
}

/**
 * Flat list of every item instance in a rollLoadout result (equipment + carry), e.g. for value totals.
 * @param {object} lo rollLoadout result
 * @returns {object[]}
 */
export function loadoutItems(lo) {
  if (!lo) return [];
  const out = [];
  for (const k of ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack']) if (lo[k]) out.push(lo[k]);
  if (Array.isArray(lo.carry)) out.push(...lo.carry);
  return out;
}
