// The raid that comes next is fixed before the player presses 出撃する. The forecast on the hub and the reports of the 通信室
// look into exactly that raid, and main.js starts exactly that one, so what they say is true.
import { WEATHER } from '../config.js';
import { fmt, fmtTime, makeRng } from '../core/util.js';
import { mapById } from '../data/maps.js';
import { beginRaid, emptyLoadout } from './profile.js';
import { moduleLevel } from './hideout.js';
import { ATOLL, passage, takePass } from './atoll.js';
import { cardsGo, laidCard, layCard, takeOut } from './slips.js';
import { Raid } from '../raid/raid.js';

const WEATHER_KEYS = ['light', 'heavy', 'rain', 'night'];
function strHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return h >>> 0;
}
const KEEP = 8, seen = new Map();     // looking from map to map and back builds each raid once: on a large map that takes a moment

/**
 * Deterministic uint32 seed for the next raid on `mapId`: another one per map and per departure (flags.outs, counted by
 * beginRaid and never taken back). The factor must differ from the one that mixes stats.raids into the seed of the drift net
 * (applyRaidResult): both counters go up together, and with the same factor the net would bring the same thing for ever.
 */
export function nextRaidSeed(p, mapId) {
  const m = mapById(mapId || p?.flags?.map || 'port', p?.level ?? 1).id;
  const shop = (p?.flags?.shop | 0) || 0x243f6a88;
  const nth = ((p?.flags?.outs | 0) + 1) >>> 0;
  const h = (shop ^ Math.imul(nth, 0xc2b2ae35) ^ Math.imul(strHash(m) || 1, 0x85ebca6b)) >>> 0;
  return h || 1;
}

/**
 * The raid that comes next on `mapId`, in the words of `new Raid`: { mapDef, seed, near, fog? }. near: the first two may begin
 * beside an exit; fog: the very first is in thin fog, the weather one sees most in (night on a phone is nothing to start with).
 * card: the 霧札 he has laid, { id, lv }. It counts for whoever goes alone (partyRaid in js/net/coraid.js knows of none).
 */
export function nextRaid(p, mapId) {
  const mapDef = mapById(mapId || p?.flags?.map || 'port', p?.level ?? 1).id;
  const card = cardsGo(p, mapDef) ? laidCard(p) : null;
  return { mapDef, seed: nextRaidSeed(p, mapDef), near: (p?.stats?.raids | 0) < 2, ...(p?.flags?.tutorial && { fog: 'light' }), ...(card && { card: { id: card.c.id, lv: card.lv } }) };
}

/**
 * Leave for that raid: to `map`, else where the deploy screen goes. It is looked up first: beginRaid() counts the departure, and after that the next
 * one is another. pays: it is his card that opens the atoll. alone: nobody comes along, and the 霧札 on the table goes with him. null: he has none, or is out there already
 */
export function depart(p, { map, pays = true, alone = true } = {}) {
  const next = nextRaid(p, map), crossing = next.mapDef === ATOLL;
  if (crossing && (p.inRaid || (pays && !passage(p)))) return null;
  const card = crossing && pays ? takePass(p) : null;   // out of his bags before the copy of the kit is made: no reload doubles it
  const slip = alone && next.card ? takeOut(p, p.slips.laid) : null;      // like the pass: out of his bags before the kit is copied
  if (!alone) delete next.card;
  beginRaid(p);
  if (slip) { p.inRaid.slip = slip; layCard(p, null); }
  if (crossing) p.inRaid.map = ATOLL;                   // it is live for longer on his other device (save.js)
  if (card) p.inRaid.card = card;                       // his until the crossing stands: whatever ends this raid before gives it back (profile.js)
  return next;
}
/** The crossing stands: the card is used up, and only an update of the game gives it back now. true: the save has to be written */
export function spendPass(p) {
  const r = p?.inRaid;
  if (!r?.card) return false;
  r.spent = r.card;
  delete r.card;
  return true;
}

/** Where a tile lies, as the map of the raid names it. Between two zones (about 3 receivers in 100) the nearest one gives the name. */
function placeName(map, tx, ty) {
  const zone = map.zoneAt(tx, ty);
  if (zone) return zone.name;
  const off = ({ rect: [x, y, w, h] }) => Math.hypot(Math.max(x - tx, 0, tx - (x + w - 1)), Math.max(y - ty, 0, ty - (y + h - 1)));
  const near = map.zones.reduce((a, b) => (a && off(a) <= off(b) ? a : b), null);
  return near ? near.name + 'の外れ' : '外周区画';
}

/**
 * Compute and cache exact pre-raid intelligence for `(p, mapId)` using the exact Raid constructor roll.
 * @returns {{ seed: number, mapId: string, mapName: string, cond: object, forecast: string, confirmed: boolean,
 *   commsLv: number, radioZone: string, dropAt: number, dropLeftText: string, dropElapsedText: string,
 *   chanceExtracts: { id: string, name: string, open: boolean }[], paidExtracts: { id: string, name: string, cost: number }[] }}
 *   dropLeftText: what the clock of the raid shows when the crate comes down
 */
export function commsIntel(p, mapId) {
  const next = nextRaid(p, mapId), m = mapById(next.mapDef, p?.level ?? 1), { seed } = next;
  const commsLv = moduleLevel(p, 'comms');
  const key = [seed, m.id, p?.level ?? 1, next.near ? 1 : 0, next.fog || '', next.card ? next.card.id + next.card.lv : ''].join(':');
  let raw = seen.get(key);
  if (!raw) {
    const simProf = { level: p?.level ?? 1, flags: { tutorial: !!p?.flags?.tutorial, recordings: [] }, hideout: { bench: 0, store: 0, net: 0, med: 0, safe: 0, comms: 0, tray: [] } };
    const r = new Raid({ ...next, inv: emptyLoadout(), profile: simProf });
    const radio = r.signal?.radio;
    const comes = Number.isFinite(r.supplyDropAt);
    const chanceExtracts = r.extracts.filter((e) => e.kind === 'chance').map((e) => ({ id: e.id, name: e.name, open: !!e.open }));
    const paidExtracts = r.extracts.filter((e) => e.kind === 'paid').map((e) => ({ id: e.id, name: e.name, cost: e.cost || 0 }));
    // Deterministic 2-way forecast when comms < 2: true condition + one plausible neighbour
    const fRng = makeRng((seed ^ 0x77656174) >>> 0);
    const others = WEATHER_KEYS.filter((k) => k !== r.cond.fog);
    const alt = fRng.pick(others);
    const pair = fRng.chance(0.5) ? [r.cond.fog, alt] : [alt, r.cond.fog];
    raw = {
      seed, mapId: m.id, mapName: m.name, cond: r.cond,
      pair, pairText: pair.map((k) => WEATHER[k].label).join('か'),
      radioZone: radio ? placeName(r.map, radio.tx, radio.ty) : '信号なし',
      dropAt: comes ? Math.round(r.supplyDropAt) : null,
      dropLeftText: comes ? fmtTime(r.timeLimit - r.supplyDropAt) : 'なし',
      dropElapsedText: comes ? fmtTime(r.supplyDropAt) : 'なし',
      chanceExtracts,
      paidExtracts,
    };
    if (seen.size >= KEEP) seen.delete(seen.keys().next().value);
    seen.set(key, raw);
  }
  const confirmed = commsLv >= 2;
  const w = WEATHER[raw.cond.fog] || WEATHER.light;
  return {
    ...raw,
    commsLv,
    confirmed,
    forecast: confirmed ? w.label + '（確定）' : raw.pairText + 'の見込み',
    weathers: confirmed ? [raw.cond.fog] : raw.pair,                       // the same as keys of WEATHER
    note: w.note,
    paidSummary: raw.paidExtracts.map((e) => e.name + '（' + fmt(e.cost) + ' CR）').join('・'),
  };
}
