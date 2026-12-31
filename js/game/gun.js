// A gun with its parts (core). it.p = { slot: part id } on a weapon instance; the numbers of the weapon system are in
// js/data/gunsys.js, the parts in js/data/cat/parts_*.js. Combat, AI and the item card ask gunDef(it) instead of def(it).
import { def, newItem, magOf, WEAR_MAX } from './itemutil.js';
import { PART_SLOTS, socketsOf } from '../data/gunsys.js';
import { NOISE } from '../config.js';
import { autoPlaceAny, place, removeItem } from './inventory.js';
import { fieldPouch, fitted, fromMag, fromSocket, insidePouch } from './pouch.js';

const cache = new Map();
const MAX = 400;

/** slot → kind of part it takes, for a weapon instance or definition. */
export function sockets(w) { return socketsOf(w && w.type ? w : def(w)); }

/** Does the part (id, instance or definition) fit the weapon? */
export function partFits(w, part) {
  const p = part && part.slot && part.fits ? part : def(part), s = sockets(w);
  return p.type === 'part' && !!s[p.slot] && p.fits.includes(s[p.slot]);
}

/** Parts on a gun: [[slot, definition]] in the order of the modding screen. */
export function partsOf(it) {
  const out = [];
  if (it && it.p) for (const s in PART_SLOTS) if (it.p[s]) { const d = def(it.p[s]); if (!d.missing) out.push([s, d]); }
  return out;
}

/**
 * The definition of a weapon with its parts worked in. The answer is shared and must not be changed. Extra fields:
 * sup (silenced), flash (hidden muzzle flash), zoom, lamp (strength 1-3), laser, heat (tiles), nv (% more sight at night along
 * the barrel); magazine, spread, recoil … as the parts leave them.
 * Everything that is no weapon, and a weapon without parts, comes back as its plain definition.
 */
export function gunDef(it) {
  const d = def(it);
  if (d.type !== 'weapon' || !it.p) return d;
  let key = d.id;
  for (const s in it.p) key += '|' + it.p[s];
  let g = cache.get(key);
  if (g) return g;
  const m = { acc: 0, mov: 0, rec: 0, stl: 0, han: 0, rld: 0, rng: 0, dmg: 0, rpm: 0, noi: 1, rel: 0 };
  g = { ...d };
  for (const [slot, p] of partsOf(it)) {
    for (const k in p.mod) if (k === 'noi') m.noi *= 1 + p.mod.noi / 100; else m[k] += p.mod[k];
    if (p.mount && it.p.st && !def(it.p.st).missing) m.stl += 3;   // a brace for an attached sight
    if (slot === 'mag' && p.mag) g.mag = p.mag;
    for (const k of ['sup', 'flash', 'laser']) if (p[k]) g[k] = p[k];
    for (const k of ['lamp', 'nv']) if (p[k]) g[k] = Math.max(g[k] || 0, p[k]);   // beside a built-in one the stronger counts
    if (p.zoom) g.zoom = p.zoom;
    if (p.heat) g.heat = p.heat;
  }
  const up = (v) => Math.max(0.25, 1 + v / 100);
  g.spread = d.spread / up(m.acc);
  g.moveSpread = d.moveSpread / up(m.mov);
  g.bloom = d.bloom * up(m.rec); g.kick = d.kick * up(m.rec);
  g.bloomRecover = d.bloomRecover * up(m.stl);
  g.reload = d.reload / up(m.rld); g.equip = d.equip / up(m.han);
  g.range = d.range * up(m.rng); g.speed = d.speed * Math.sqrt(up(m.rng));
  g.dmgMul = d.dmgMul * up(m.dmg); g.rpm = Math.round(d.rpm * up(m.rpm));
  g.noise = d.noise * m.noi; g.rel = (d.rel ?? 1) * up(m.rel);
  if (cache.size >= MAX) cache.delete(cache.keys().next().value);
  cache.set(key, Object.freeze(g));
  return g;
}

/** From how far a shot is heard (px), the weather aside. d: the gun with its parts (gunDef), ammo: the definition of the round. */
export const shotReach = (d, ammo) => (d.noise || NOISE.shot[d.wclass] || 900) * (1 + (ammo?.noi || 0) / 100);

/** Put a part on a gun. Returns the part instance that sat there before (or null). The caller removes `part` from its grid. */
export function attach(it, part) {
  const p = def(part), old = detach(it, p.slot);
  (it.p || (it.p = {}))[p.slot] = p.id;
  return old;
}

/** Take the part of a slot off. Returns a new instance of it, or null. */
export function detach(it, slot) {
  const id = it.p && it.p[slot];
  if (!id) return null;
  delete it.p[slot];
  if (!Object.keys(it.p).length) delete it.p;
  return fromSocket(it, slot, newItem(id));
}

/** Rounds above what the magazine holds now (after a smaller one was fitted): the caller unloads them. */
export function overfull(it) { return Math.max(0, ((it.ld && it.ld.n) || 0) - magOf(it)); }

/** Parts that are changed by hand, also in the middle of a raid; barrel, grip, stock and insides need the quiet of the hub. */
export const FIELD_SLOTS = ['mz', 'st', 'tac', 'mag'];
const inRaid = (o) => !!(o && o.raid);
const HOME_ONLY = 'この部品は拠点でしか替えられない', NO_ROOM = '外した物を入れる空きがない';

/** Rounds the magazine no longer holds, taken out of the gun as stacks (free-issue ones apart). */
function spill(it) {
  const out = [], ld = it.ld, over = overfull(it);
  if (!over) return out;
  const size = def(ld.a).stack || 1, ownRounds = ld.i === undefined ? (it.issued ? 0 : ld.n) : Math.max(0, ld.n - ld.i);
  const put = (n, issued) => { for (; n > 0; n -= size) out.push(fromMag(it, newItem(ld.a, { n: Math.min(size, n), issued }))); };
  const paid = Math.min(over, ownRounds);
  put(paid, false); put(over - paid, true);
  ld.n -= over;
  if (ld.i !== undefined) ld.i = Math.min(ld.i, ld.n);
  return out;
}

/** All or nothing: `change` works on the gun and returns what comes off; that goes into the grids, or everything is as before. */
function rework(it, grids, change) {
  const p = it.p ? { ...it.p } : null, ld = it.ld ? { ...it.ld } : null;
  const was = grids.map((g) => [g, g.items.slice(), g.items.map((e) => e.it.n)]);
  for (const x of [change(), ...spill(it)]) {
    if (!x || autoPlaceAny(grids, x)) continue;
    for (const [g, items, n] of was) { g.items = items; items.forEach((e, i) => { if (n[i] !== undefined) e.it.n = n[i]; }); }
    if (p) it.p = p; else delete it.p;
    if (ld) it.ld = ld;
    return false;
  }
  return true;
}

/** Also used to show a rejected drop before the part leaves the loot grid. */
export const pouchFitIssue = (it, part) => insidePouch(it) && fieldPouch(it) !== fieldPouch(part) ? '拾った部品を付けるには、先に銃をセーフポーチから出す' : '';

/**
 * Put a part that lies in the grid `from` on a gun. What sat there, and rounds a smaller magazine does not hold, go into `from`
 * and then the other `grids`; without room nothing happens at all. o.raid: only FIELD_SLOTS. Returns { ok, msg }.
 */
export function fitPart(it, part, from, grids, o) {
  const d = def(part);
  if (!partFits(it, part)) return { ok: false, msg: 'この銃には付かない' };
  if (inRaid(o) && !FIELD_SLOTS.includes(d.slot)) return { ok: false, msg: HOME_ONLY };
  const issue = pouchFitIssue(it, part);
  if (issue) return { ok: false, msg: issue };
  const e = removeItem(from, part);
  if (!e) return { ok: false, msg: '' };
  if (rework(it, [from, ...grids.filter((g) => g && g !== from)], () => attach(it, part))) {
    fitted(it, d.slot, part);
    return { ok: true, msg: d.name + 'を取り付けた' };
  }
  place(from, part, e.x, e.y);
  return { ok: false, msg: NO_ROOM };
}
/** Take the part of a slot off into the first of the grids with room. Returns { ok, msg }. */
export function stripPart(it, slot, grids, o) {
  const id = it.p && it.p[slot];
  if (!id) return { ok: false, msg: '' };
  if (inRaid(o) && !FIELD_SLOTS.includes(slot)) return { ok: false, msg: HOME_ONLY };
  return rework(it, grids.filter(Boolean), () => detach(it, slot)) ? { ok: true, msg: def(id).name + 'を外した' } : { ok: false, msg: NO_ROOM };
}

/** Chance of a stoppage per shot: one in eight hundred with an ordinary new gun, one in twenty-five with a worn-out one; a reliable one stops far less often. */
export function jamChance(it, ammo) {
  const g = gunDef(it), worn = 1 - Math.max(0, it.d ?? WEAR_MAX) / WEAR_MAX;
  const c = (0.0012 + Math.max(0, worn - 0.25) ** 2 * 0.075) / Math.max(0.4, g.rel ?? 1) ** 3;
  return Math.min(0.09, c * (1 + ((ammo && ammo.jam) || 0) / 100));
}
/** Condition a shot costs. */
export const shotWear = (it) => 0.055 / Math.max(0.5, gunDef(it).rel ?? 1);
