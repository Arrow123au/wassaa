// A drift-net catch and a fee for one missing piece. This is an alternative to collecting it.
// No timer, reservation, new currency, extra roll, or persistent choice. Only actual catches can be traded.
import { ITEMS } from '../data/items.js';
import { newItem } from './itemutil.js';
import { allItems, autoPlace } from './inventory.js';
import { levelData, moduleLevel, MODULE_IDS, MODULES, NET_TABLES, payable, unlockedRecipes } from './hideout.js';
import { dexAdd, setStates } from './dex.js';

const catches = new Set(Object.values(NET_TABLES).flatMap((list) => list.map(([id]) => id)));
const material = (d) => d && !d.story && !d.issue && !d.map && (d.type === 'valuable' || d.type === 'junk') &&
  d.rarity >= 1 && d.rarity <= 3 && d.value > 0 && !d.stack;
/** What is left at the very end may be dearer or belong to one shore: legendary goods lie in a district only now and then
 * (js/raid/fieldstock.js), so without this fifteen collections and the largest safe pouch would wait for luck alone. That is the one piece a
 * collection or the next level of a module still lacks, or the last two of a collection when both are of this kind. The net has to be
 * complete, and the fee is the full value. */
const lastPiece = (d) => d && !d.story && !d.issue && (d.type === 'valuable' || d.type === 'junk') && d.rarity <= 5 && d.value > 0 && !d.stack;
export const NET_FULL = 3;

/** The displayed fee alone covers the catalogue value, even if the catch is cheap. Never give change. */
export const salvageFee = (d) => Math.ceil(d.value / 50) * 50;

/** Only shortage in the stash counts. A collection opens this route after its first piece is stored or given.
 * Keep the request closest to completion if two recipes or collections use the same thing. */
export function salvageOffers(p) {
  if (!p?.stash || !moduleLevel(p, 'net')) return [];
  const stock = new Map(), offers = new Map();
  for (const it of allItems([p.stash])) {
    if (payable(it, it.id)) stock.set(it.id, (stock.get(it.id) || 0) + (it.n || 1));
  }
  const add = (id, kind, source, title, left, last = false) => {
    const d = ITEMS[id], prev = offers.get(id);
    if (!(material(d) || (last && lastPiece(d))) || (prev && prev.left <= left)) return;
    offers.set(id, { id, kind, source, title, left, level: material(d) ? d.rarity : NET_FULL, fee: salvageFee(d) });
  };
  for (const r of unlockedRecipes(p)) {
    const need = r.in.map(([id, n]) => [id, Math.max(0, n - (stock.get(id) || 0))]);
    const left = need.reduce((v, [, n]) => v + n, 0);
    for (const [id, n] of need) if (n) add(id, 'craft', r.id, ITEMS[r.out[0]].name, left);
  }
  for (const st of setStates(p)) {
    if (st.done || (!st.given && !st.ready)) continue;
    const need = st.items.filter((i) => !i.have && !i.given);
    const last = need.length === 1 || (need.length === 2 && need.every((i) => !material(ITEMS[i.id])));
    for (const i of need) add(i.id, 'set', st.set.id, st.set.name, need.length, last);
  }
  for (const m of MODULE_IDS) {
    const next = levelData(m, moduleLevel(p, m) + 1);
    if (!next || (p.level || 1) < next.minLevel) continue;
    const need = next.items.map(([id, n]) => [id, Math.max(0, n - (stock.get(id) || 0))]).filter(([, n]) => n);
    if (need.length === 1 && need[0][1] === 1 && !material(ITEMS[need[0][0]])) add(need[0][0], 'build', m, MODULES[m].name, 1, true);
  }
  const lv = moduleLevel(p, 'net');
  return [...offers.values()].sort((a, b) =>
    (a.level > lv) - (b.level > lv) || a.left - b.left || a.level - b.level || a.fee - b.fee);
}

export function salvageOffer(p, id) {
  return lastPiece(ITEMS[id]) ? salvageOffers(p).find((o) => o.id === id) || null : null;
}

/** A real, single, unmodified catch. Exchanging the item itself would only waste a fee. */
export function salvageChoices(p, id) {
  const tray = p?.hideout?.tray;
  if (!Array.isArray(tray) || tray.some((it) => it?.id === id)) return [];
  return tray.filter((it) => it && catches.has(it.id) && it.u &&
    !it.issued && !it.g && !it.p && !it.ld && (it.n ?? 1) === 1 &&
    tray.filter((e) => e?.u === it.u).length === 1).sort((a, b) => ITEMS[a.id].value - ITEMS[b.id].value);
}

/** Resolve the request and the exact tray item again after confirmation. Nothing changes on refusal. */
export function exchangeCatch(p, id, u) {
  if (!p || p.inRaid) return { ok: false, code: 'away' };
  const offer = salvageOffer(p, id);
  if (!offer) return { ok: false, code: 'need' };
  if (moduleLevel(p, 'net') < offer.level) return { ok: false, code: 'level' };
  const pay = salvageChoices(p, id).find((it) => it.u === u);
  if (!pay) return { ok: false, code: 'gone' };
  if (!Number.isFinite(p.credits) || p.credits < offer.fee) return { ok: false, code: 'short' };
  const stash = JSON.parse(JSON.stringify(p.stash));
  if (!autoPlace(stash, newItem(id))) return { ok: false, code: 'full' };
  p.hideout.tray.splice(p.hideout.tray.indexOf(pay), 1);
  p.credits -= offer.fee;
  p.stash.items = stash.items;
  dexAdd(p, [id]);
  return { ok: true, code: 'ok', id, used: pay.id, fee: offer.fee };
}
