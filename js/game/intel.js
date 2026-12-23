// Pre-raid deterministic seed, weather forecast and 通信室 (comms room) intelligence.
// Keeps the upcoming raid seed deterministic per (profile, mapId, raid count) so what the 通信室 and weather forecast
// show on the deploy / hideout screens before pressing 出撃する matches the actual Raid 100%.
import { WEATHER, TILE } from '../config.js';
import { fmt, fmtTime, makeRng } from '../core/util.js';
import { mapById } from '../data/maps.js';
import { emptyLoadout } from './profile.js';
import { moduleLevel } from './hideout.js';
import { Raid } from '../raid/raid.js';

const WEATHER_KEYS = ['light', 'heavy', 'rain', 'night'];
function strHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return h >>> 0;
}
let _cache = { key: '', data: null };

/** Deterministic uint32 seed for the next raid on `mapId`. Changes after every completed/abandoned raid and per map. */
export function nextRaidSeed(p, mapId) {
  const m = mapById(mapId || p?.flags?.map || 'port', p?.level ?? 1).id;
  const shop = (p?.flags?.shop | 0) || 0x243f6a88;
  const nth = ((p?.stats?.raids | 0) + 1) >>> 0;
  const h = (shop ^ Math.imul(nth, 0x9e3779b1) ^ Math.imul(strHash(m) || 1, 0x85ebca6b)) >>> 0;
  return h || 1;
}

/**
 * Compute and cache exact pre-raid intelligence for `(p, mapId)` using the exact Raid constructor roll.
 * @returns {{ seed: number, mapId: string, mapName: string, cond: object, forecast: string, confirmed: boolean,
 *   commsLv: number, radioZone: string, dropAt: number, dropLeftText: string, dropElapsedText: string,
 *   chanceExtracts: { id: string, name: string, open: boolean }[], paidExtracts: { id: string, name: string, cost: number }[] }}
 */
export function commsIntel(p, mapId) {
  const m = mapById(mapId || p?.flags?.map || 'port', p?.level ?? 1);
  const seed = nextRaidSeed(p, m.id);
  const near = ((p?.stats?.raids | 0) <= 2);
  const commsLv = moduleLevel(p, 'comms');
  const key = [seed, m.id, p?.level ?? 1, near ? 1 : 0].join(':');
  let raw = _cache.key === key ? _cache.data : null;
  if (!raw) {
    const simProf = { level: p?.level ?? 1, flags: { tutorial: !!p?.flags?.tutorial, recordings: [] }, hideout: { bench: 0, store: 0, net: 0, med: 0, safe: 0, comms: 0, tray: [] } };
    const r = new Raid({ mapDef: m.id, inv: emptyLoadout(), profile: simProf, seed, near });
    const rz = r.signal?.radio ? (r.map.zoneAt(r.signal.radio.x, r.signal.radio.y)?.name || '外周区画') : '信号なし';
    const dropAt = Number.isFinite(r.supplyDropAt) ? Math.round(r.supplyDropAt) : null;
    const chanceExtracts = r.extracts.filter((e) => e.kind === 'chance').map((e) => ({ id: e.id, name: e.name, open: !!e.open }));
    const paidExtracts = r.extracts.filter((e) => e.kind === 'paid').map((e) => ({ id: e.id, name: e.name, cost: e.cost || 0 }));
    // Deterministic 2-way forecast when comms < 2: true condition + one plausible neighbour
    const fRng = makeRng((seed ^ 0x77656174) >>> 0);
    const others = WEATHER_KEYS.filter((k) => k !== r.cond.fog);
    const alt = WEATHER[fRng.pick(others)] || WEATHER.heavy;
    const pair = fRng.chance(0.5) ? [r.cond.label, alt.label] : [alt.label, r.cond.label];
    raw = {
      seed, mapId: m.id, mapName: m.name, cond: r.cond,
      pairText: pair[0] + '〜' + pair[1],
      radioZone: rz,
      dropAt,
      dropLeftText: dropAt != null ? fmtTime(Math.max(0, r.timeLimit - dropAt)) : 'なし',
      dropElapsedText: dropAt != null ? fmtTime(dropAt) : 'なし',
      chanceExtracts,
      paidExtracts,
    };
    _cache = { key, data: raw };
  }
  const confirmed = commsLv >= 2;
  const w = WEATHER[raw.cond.fog] || WEATHER.light;
  return {
    ...raw,
    commsLv,
    confirmed,
    forecast: confirmed ? w.label + '（確定）' : raw.pairText + 'の予報',
    note: w.note,
    paidSummary: raw.paidExtracts.map((e) => e.name + '（' + fmt(e.cost) + ' CR）').join('・'),
  };
}
