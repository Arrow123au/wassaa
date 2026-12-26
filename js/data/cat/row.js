// FOGLINE — the catalogue: how a line of text becomes an item. The format is described in docs/CATALOG.md, and
// tools/catlint.mjs checks every line. Pure functions, no imports besides the weapon system.
//
//   id | name | short | form[.variant] [#tint] [#tint2] [*mark] | value | rarity | description | extras
//   @ extras            defaults for the lines that follow, until the next @
//
// extras: 2x1 (size) and key=value; numbers become numbers, a,b,c a list where the key takes lists.
import { CALIBERS, WCLASS, mkWeapon } from '../gunsys.js';

const LISTS = new Set(['fits', 'no', 'cov', 'b', 'a', 'grid', 'fx']);
const num = (v) => (/^[+-]?\d*\.?\d+$/.test(v) ? +v : v);

/** 'k=v 2x1 k2=a,b' → { size: [2, 1], k: v, k2: [a, b] } */
export function extras(text) {
  const o = {};
  for (const t of text.split(/\s+/)) {
    if (!t) continue;
    const m = /^(\d)x(\d)$/.exec(t);
    if (m) { o.size = [+m[1], +m[2]]; continue; }
    const i = t.indexOf('=');
    const k = i < 0 ? t : t.slice(0, i), v = i < 0 ? '1' : t.slice(i + 1);
    o[k] = LISTS.has(k) ? (k === 'grid' ? v.split('x') : v.split(',')).map(num) : num(v);
  }
  return o;
}

/** The lines of a table: [{ base fields, x: extras }]. Throws on a malformed line, so that a typo never ships. */
export function lines(text) {
  const out = [];
  let dflt = {};
  for (const raw of text.split('\n')) {
    const s = raw.trim();
    if (!s || s.startsWith('//')) continue;
    if (s[0] === '@') { dflt = extras(s.slice(1)); continue; }
    const c = s.split('|').map((v) => v.trim());
    if (c.length < 7 || c.length > 8) throw new Error('catalogue: ' + c.length + ' columns in: ' + s);
    const [id, name, short, pic, value, rarity, desc, ex = ''] = c;
    const p = { id, name, short, desc, value: +value, rarity: +rarity };
    for (const t of pic.split(/\s+/)) {
      if (t[0] === '#') { if (p.tint) p.tint2 = t; else p.tint = t; } else if (t[0] === '*') p.mark = t.slice(1);
      else { const [k, v] = t.split('.'); p.icon = k; if (v) p.iv = +v; }
    }
    out.push({ ...p, x: { ...dflt, ...extras(ex) } });
  }
  return out;
}

/** fx=quiet:12,stam:-8 on worn gear → { quiet: 12, stam: -8 } (effects as in js/raid/body.js FX_NAMES, plus is good) */
const worn = (x) => (x.fx ? { fx: Object.fromEntries(x.fx.map((t) => { const [id, v] = String(t).split(':'); return [id, +v]; })) } : null);
const buffs = (list) => (list || []).map((t) => { const [id, v, s] = String(t).split(':'); return { id, v: +v, s: +s }; });
const pick = (x, keys) => { const o = {}; for (const k of keys) if (x[k] !== undefined) o[k] = x[k]; return o; };

/** The part of a definition that depends on its type, from the extras x. */
const BUILD = {
  weapon: (x) => mkWeapon({ ...x, wclass: x.cls, caliber: String(x.cal) }),
  ammo: (x) => {
    const c = CALIBERS[x.cal];
    return {
      caliber: String(x.cal), dmg: x.dmg, pen: x.pen, armorDmg: x.ad / 100, pellets: x.n || 1, stack: x.stack || c.stack, tracer: x.tr || '#ffe2a6',
      ...(x.full ? { falloff: { full: x.full, half: x.half, min: x.min } } : null), ...pick(x, ['acc', 'rec', 'noi', 'spd', 'frag', 'jam', 'lit', 'stop']),
    };
  },
  part: (x) => ({ slot: x.slot, fits: x.fits.map(String), mod: pick(x, ['acc', 'mov', 'rec', 'stl', 'han', 'rld', 'rng', 'dmg', 'rpm', 'noi', 'rel']), ...pick(x, ['mag', 'zoom', 'sup', 'flash', 'lamp', 'laser', 'heat', 'nv']) }),
  armor: (x) => ({ tier: x.tier, dur: x.dur, speedMul: 1 + (x.spd || 0) / 100, mat: x.mat || 'aramid', cov: x.cov || [], ...worn(x) }),
  helmet: (x) => ({ tier: x.tier, dur: x.dur, speedMul: 1 + (x.spd || 0) / 100, mat: x.mat || 'aramid', ...pick(x, ['hear', 'sight', 'nv', 'lamp', 'face', 'noaux']), ...worn(x) }),
  aux: (x) => ({ ...pick(x, ['hear', 'sight', 'nv', 'fog', 'heat', 'flash', 'aim']), ...worn(x) }),
  rig: (x) => ({ grid: x.grid, speedMul: 1 + (x.spd || 0) / 100, ...pick(x, ['rld']), ...worn(x), ...(x.tier ? { tier: x.tier, dur: x.dur, mat: x.mat || 'aramid', cov: x.cov || [] } : null) }),
  backpack: (x) => ({ grid: x.grid, speedMul: 1 + (x.spd || 0) / 100, ...pick(x, ['load']), ...worn(x) }),
  med: (x) => ({
    uses: x.n || 1,
    use: { time: x.t || 2, heal: x.hp || 0, stopBleed: !!x.bl, stamina: !!x.st, ...pick(x, ['bl', 'fr', 'sg', 'pk', 'w', 'e']), ...(x.b ? { b: buffs(x.b) } : null), ...(x.a ? { a: buffs(x.a) } : null) },
  }),
  food: (x) => ({
    uses: x.n || 1, drink: !!x.drink,
    use: { time: x.t || 3, heal: x.hp || 0, stopBleed: false, stamina: !!x.st, ...pick(x, ['w', 'e', 'pk']), ...(x.b ? { b: buffs(x.b) } : null), ...(x.a ? { a: buffs(x.a) } : null) },
  }),
  throw: (x) => ({ kind: x.kind, ...pick(x, ['fuse', 'rad', 'dmg', 'pen', 'dur', 'thr']) }),
  tool: (x) => ({ uses: x.n || 1, ...pick(x, ['fix', 'amt', 'loss', 'pick', 't', 'noi']) }),
  key: (x) => ({ lock: x.lock, uses: x.n || 1 }),
  valuable: (x) => { if (!x.teach) return {}; const [id, pt, to] = String(x.teach).split(':'); return { teach: { id, pt: +pt, to: +to } }; },   // a handbook: skill, points, up to this level
  junk: () => ({}),
};

/** Sizes and weights that need not be written. */
const SIZE = { weapon: (x) => [WCLASS[x.cls].w, WCLASS[x.cls].h] };

/** A table of one type → item definitions. */
export function table(type, text, extend) {
  return lines(text).map(({ x, ...p }) => {
    const [w, h] = x.size || (SIZE[type] ? SIZE[type](x) : [1, 1]);
    return { ...p, type, w, h, weight: x.kg, ...(x.cat ? { cat: x.cat } : null), ...(x.map ? { map: x.map } : null), ...BUILD[type](x), ...(extend ? extend(x) : null) };
  });
}
