// 中継便. Only the selection and the returned receipts survive leaving a raid.
import { PARCELS, RELAYS, parcelById } from '../data/relay.js';
import { MAPS } from '../data/maps.js';

export const newLedger = () => ({ id: null, done: [] });

export function receipts(p) {
  const list = p?.flags?.relay?.done;
  return new Set(Array.isArray(list) ? list.filter((id) => parcelById(id)) : []);
}

export function available(p, item) {
  return !!item && (p?.level || 1) >= (MAPS[item.map].minLevel || 1);
}

export function activeRelay(p) {
  const item = parcelById(p?.flags?.relay?.id);
  return available(p, item) && !receipts(p).has(item.id) ? item : null;
}

export function mendRelay(p) {
  const item = activeRelay(p), done = receipts(p);
  p.flags.relay = { id: item?.id || null, done: PARCELS.filter((x) => done.has(x.id)).map((x) => x.id) };
}

/** A different selection only changes the next destination. No item in the stash is sent. */
export function bookRelay(p, id) {
  if (!p?.flags || p.inRaid) return false;
  const item = parcelById(id);
  if (id !== null && (!available(p, item) || receipts(p).has(id))) return false;
  mendRelay(p);
  p.flags.relay.id = id;
  if (item) p.flags.map = item.map;
  return true;
}

/** A receipt comes back only on extraction. The letter is the reward, not trade stock. */
export function settleRelay(p, result) {
  const q = result.relay;
  if (!q || result.interrupted || result.trial) return null;
  const item = activeRelay(p);
  if (!item || item.id !== q.id || item.map !== result.map || ![0, 1, 2].includes(q.step)) return null;
  if (q.step !== 2 || result.state !== 'extracted') return { item, step: q.step, stamped: false };
  mendRelay(p);
  p.flags.relay.id = null;
  p.flags.relay.done.push(item.id);
  const row = RELAYS.find((r) => r.number === item.number), done = receipts(p);
  const letter = row.parcels.every((x) => done.has(x.id)) ? row.letter : null;
  return { item, step: 2, stamped: true, letter };
}
