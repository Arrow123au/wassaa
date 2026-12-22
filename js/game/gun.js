// A gun with its parts (core). it.p = { slot: part id } on a weapon instance; the numbers of the weapon system are in
// js/data/gunsys.js, the parts in js/data/cat/parts_*.js. Combat, AI and the item card ask gunDef(it) instead of def(it).
import { def, newItem, magOf, WEAR_MAX } from './itemutil.js';
import { PART_SLOTS, socketsOf } from '../data/gunsys.js';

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
 * sup (silenced), flash (hidden muzzle flash), zoom, lamp, laser, heat; magazine, spread, recoil … as the parts leave them.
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
    if (slot === 'mag' && p.mag) g.mag = p.mag;
    for (const k of ['sup', 'flash', 'lamp', 'laser']) if (p[k]) g[k] = p[k];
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
  return newItem(id);
}

/** Rounds above what the magazine holds now (after a smaller one was fitted): the caller unloads them. */
export function overfull(it) { return Math.max(0, ((it.ld && it.ld.n) || 0) - magOf(it)); }

/** Chance of a stoppage per shot: hardly any with a good gun, one in thirty with a worn-out one. */
export function jamChance(it, ammo) {
  const g = gunDef(it), worn = 1 - Math.max(0, it.d ?? WEAR_MAX) / WEAR_MAX;
  const c = (0.0004 + Math.max(0, worn - 0.25) ** 2 * 0.075) / Math.max(0.4, g.rel ?? 1) ** 2;
  return Math.min(0.09, c * (1 + ((ammo && ammo.jam) || 0) / 100));
}
/** Condition a shot costs. */
export const shotWear = (it) => 0.055 / Math.max(0.5, gunDef(it).rel ?? 1);
