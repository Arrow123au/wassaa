// The destination really entered decides, including when a friend chose it.
// Previews and walks have no live kit to guard.
import { ITEMS } from '../data/items.js';

export const kitOnly = map => ['refinery', 'shipyard', 'cape', 'atoll'].includes(map);

// One marker per departure. A second copy of the same key is loot. No new fields
// on items, saves or the wire. A reload settles the saved kit and never resumes play.
const kits = new WeakMap(), sockets = new WeakMap(), magazines = new WeakMap();
export const fieldPouch = it => kits.get(it)?.pouch;
export const insidePouch = it => !!fieldPouch(it)?.items.some(e => e.it === it);

/** keep: cells of the one found thing that may go in all the same (二重底, js/data/campaign.js); 0: none. */
export function guardPouch(pouch, items, keep = 0) {
  if (!pouch) return;
  const kit = { pouch, keep };
  kits.set(pouch, kit);
  for (const it of items) {
    kits.set(it, kit);
    if (it.ld?.n) magazines.set(it, kit);
    if (it.p) sockets.set(it, Object.fromEntries(Object.entries(it.p).map(([slot, id]) => [slot, { id, kit }])));
  }
}

export function releasePouch(pouch) {
  const kit = kits.get(pouch);
  if (kit) {
    kit.pouch = undefined;   // includes items split off, left elsewhere or brought home
    kits.delete(pouch);
  }
}

// A protected pistol cannot act as a container for a found sight or ammunition.
function brought(kit, it) {
  if (kits.get(it) !== kit || (it.ld?.n && magazines.get(it) !== kit)) return false;
  for (const slot in it.p) if (!kitPart(it, slot, kit)) return false;
  return true;
}

/** What may lie in the pouch: the kit it came with and, with a 二重底, one small thing from out there. */
export function acceptsKit(pouch, it) {
  const kit = kits.get(pouch);
  return !kit || brought(kit, it) || (fitsLining(kit, it) && !liningUsed(pouch, it));
}
const fitsLining = (kit, it) => { const d = ITEMS[it.id]; return !it.g && !!d && d.w * d.h <= kit.keep && d.rarity <= 6; };
/** Does something found out there lie in the pouch already (other than `it`)? */
export const liningUsed = (pouch, it = null) => { const kit = kits.get(pouch); return !!kit && pouch.items.some((e) => e.it !== it && !brought(kit, e.it)); };
/** Cells of a find that go into this pouch during a raid: 0 none, Infinity: everything (霧浜). */
export const liningOf = (pouch) => { const kit = kits.get(pouch); return kit ? kit.keep : Infinity; };

function kitPart(w, slot, kit) {
  const part = sockets.get(w)?.[slot];
  return part?.kit === kit && part.id === w.p[slot];
}

// Insurance compares part ids. A replacement found here can have the same id
// as the original that made it into the pouch, but it was never insured.
export function insuredParts(w) {
  const kit = kits.get(w), parts = { ...w.p };
  if (kit?.pouch) for (const slot in parts) if (!kitPart(w, slot, kit)) delete parts[slot];
  return parts;
}

function inherit(piece, kit) {
  if (kit?.pouch) kits.set(piece, kit);
  return piece;
}
export const splitFrom = (it, piece) => inherit(piece, kits.get(it));

// While fitted, a part is only an id. Keep its origin by socket, even on a found
// gun. Commit only when the workbench succeeds (no room for a return rolls back).
export function fitted(w, slot, part) {
  const parts = sockets.get(w);
  if (fieldPouch(part)) {
    const next = parts || {};
    next[slot] = { id: part.id, kit: kits.get(part) };
    if (!parts) sockets.set(w, next);
  } else if (parts) delete parts[slot];
}
export function fromSocket(w, slot, part) {
  const was = sockets.get(w)?.[slot];
  return was?.id === part.id ? inherit(part, was.kit) : part;
}

// Topping up with found rounds leaves the entire load unprotected until empty.
export function loading(w, source) {
  const kit = kits.get(source);
  if (kit && (!w.ld?.n || magazines.get(w) === kit)) magazines.set(w, kit);
  else magazines.delete(w);
}
export const fromMag = (w, rounds) => inherit(rounds, magazines.get(w));
