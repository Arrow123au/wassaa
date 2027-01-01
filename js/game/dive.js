// 潮の記憶. Progress is the number of lids copied and brought back, not elapsed raids.
// Only the active file and partial counts need saving. The catalogue is authoritative on completion.
import { DIVE_BY_ID, DIVES } from '../data/dives.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { MAPS } from '../data/maps.js';
import { inDex } from './dex.js';
import { shopRound } from './shop.js';

/**
 * The last box of a file holds a 幻 for certain. So its place becomes known once in so many raids, counted from the last certain one that came home,
 * by a file or by a rumour (from the first raid at the beginning): as seldom as the boxes of red ground give one (js/data/finds.js). Notes can be
 * copied all the time. Counted are the raids of two minutes or more, as for the shops (shop.js shopRound): giving up at the gate brings it no nearer.
 */
export const DIVE_EVERY = 30;
const raids = shopRound;
const lastOf = (p) => { const n = p.flags?.dive?.last; return Number.isInteger(n) && n > 0 && n <= raids(p) ? n : 0; };

const file = (id) => typeof id === 'string' && Object.hasOwn(DIVE_BY_ID, id) ? DIVE_BY_ID[id] : null;
const ready = (p, f) => (p.level || 1) >= (MAPS[f.map].minLevel || 1);
const count = (p, f) => {
  const n = p.flags?.dive?.pages?.[f.id];
  return Number.isInteger(n) && n > 0 && n <= f.notes.length ? n : 0;
};

/** Count physical discoveries, including those made before the corresponding file was opened. */
export const recoveredAt = (p, map) => DIVES.reduce((n, f) => n + (f.map === map && inDex(p, f.id) ? 1 : 0), 0);

/** A newly opened file. Only a live rumour about this very object can skip the notes. */
export function diveState(p, id) {
  const f = file(id);
  if (!p || !f) return null;
  const done = inDex(p, id), n = done ? f.notes.length : count(p, f);
  const available = !done && ready(p, f), r = p.rumor;
  const shortcut = !!(available && r?.id === id && r.map === f.map && r.until > shopRound(p) && LOCK_BY_ID[r.lock]?.map === f.map);
  const need = done || shortcut || !f.need ? 0 : Math.max(0, f.need - recoveredAt(p, f.map));
  const wait = available && !need && !shortcut && n === f.notes.length ? Math.max(0, lastOf(p) + DIVE_EVERY - raids(p)) : 0;
  const can = available && !need && !wait;
  const site = can ? LOCK_BY_ID[shortcut ? r.lock : f.locks[n]] : null;
  return { f, id, map: f.map, n, done, can, shortcut, need, wait, site, final: !done && (shortcut || n === f.notes.length), pinned: can && id === p.flags?.dive?.id };
}

export function activeDive(p) {
  const s = diveState(p, p?.flags?.dive?.id);
  return s?.pinned ? s : null;
}

/** Old saves stay sparse. Only known ids, bounded progress, and a usable pin can survive a load. */
export function mendDive(p) {
  if (!p?.flags || !Object.hasOwn(p.flags, 'dive')) return;
  const active = activeDive(p), last = lastOf(p);
  const pages = {};
  for (const f of DIVES) {
    const n = count(p, f);
    if (n && !inDex(p, f.id)) pages[f.id] = n;
  }
  const late = last + DIVE_EVERY > raids(p) && last > 0;
  if (active || Object.keys(pages).length || late) p.flags.dive = { id: active?.id || null, pages, ...(late ? { last } : {}) };
  else delete p.flags.dive;
}

/** No item or payment is involved. Switching clues preserves each unfinished file. */
export function pinDive(p, id) {
  if (!p?.flags || p.inRaid || (id !== null && !diveState(p, id)?.can)) return false;
  mendDive(p);
  if (id || p.flags.dive) {
    if (!p.flags.dive) p.flags.dive = { pages: {} };
    p.flags.dive.id = id;
    if (!id) mendDive(p);
  }
  return true;
}

/**
 * Called once by applyRaidResult, after recording discoveries. 'before' was taken before the
 * market could advance. A copied note by itself never creates an item, money or experience. told: a 幻 came home that a rumour had led to.
 */
export function settleDive(p, result, before, told = false) {
  const { dive: report, state } = result;
  let outcome = null;
  if (before && before.map === result.map) {
    const { id, n, final, site, shortcut } = before;
    if (inDex(p, id)) {
      outcome = { id, phase: 'found' };
      if (final && !shortcut) told = true;
    }
    else if (report?.id === id && report.lock === site.id && report.n === n && !final && report.copied === true) {
      if (state === 'extracted') {
        p.flags.dive.pages[id] = n + 1;
        outcome = { id, phase: 'note', n: n + 1 };
      } else outcome = { id, phase: 'lost' };
    }
  }
  if (told) p.flags.dive = { id: null, pages: {}, ...p.flags.dive, last: raids(p) };
  mendDive(p);
  return outcome;
}
