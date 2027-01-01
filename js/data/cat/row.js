// FOGLINE — the catalogue: how a line of text becomes an item. The format is described in docs/CATALOG.md, and
// tools/catlint.mjs checks every line. Pure functions, no imports besides the weapon system.
//
//   id | name | short | form[.variant] [#tint] [#tint2] [*mark] | value | rarity | description | extras
//   @ extras            defaults for the lines that follow, until the next @
//
// extras: 2x1 (size) and key=value; numbers become numbers, a,b,c a list where the key takes lists.
import { CALIBERS, WCLASS, mkWeapon } from '../gunsys.js';

const LISTS = new Set(['fits', 'no', 'cov', 'b', 'a', 'grid', 'fx']);
const num = (v) => (v.charCodeAt(0) < 58 && /^[+-]?\d*\.?\d+$/.test(v) ? +v : v);   // 58: behind the digits

// All 7,940 lines are read before the title comes up, by code that has never run before. There a counted loop and an index cost
// a fraction of for…of and [a, b] = …, which make an object for every step.

/** 'k=v 2x1 k2=a,b' → { size: [2, 1], k: v, k2: [a, b] }, on top of what o holds */
function extras(text, o) {
  const l = text.split(/\s+/);
  for (let i = 0; i < l.length; i++) {
    const t = l[i];
    if (!t) continue;
    if (t.length === 3 && /^\dx\d$/.test(t)) { o.size = [+t[0], +t[2]]; continue; }
    const e = t.indexOf('=');
    const k = e < 0 ? t : t.slice(0, e), v = e < 0 ? '1' : t.slice(e + 1);
    o[k] = LISTS.has(k) ? (k === 'grid' ? v.split('x') : v.split(',')).map(num) : num(v);
  }
  return o;
}

/** f(base fields, extras) for each line of a table. Throws on a malformed line, so that a typo never ships. */
function each(text, f) {
  const all = text.split('\n');
  let dflt = {};
  for (let i = 0; i < all.length; i++) {
    const s = all[i].trim();
    if (!s || s.startsWith('//')) continue;
    if (s[0] === '@') { dflt = extras(s.slice(1), {}); continue; }
    const c = s.split('|');
    if (c.length < 7 || c.length > 8) throw new Error('catalogue: ' + c.length + ' columns in: ' + s);
    const p = { id: c[0].trim(), name: c[1].trim(), short: c[2].trim(), desc: c[6].trim(), value: +c[4], rarity: +c[5] };
    const pic = c[3].trim().split(/\s+/);
    for (let j = 0; j < pic.length; j++) {
      const t = pic[j];
      if (t[0] === '#') { if (p.tint) p.tint2 = t; else p.tint = t; } else if (t[0] === '*') p.mark = t.slice(1);
      else { const v = t.split('.'); p.icon = v[0]; if (v[1]) p.iv = +v[1]; }
    }
    f(p, extras(c[7] || '', { ...dflt }));
  }
}

/** fx=quiet:12,stam:-8 on worn gear → { quiet: 12, stam: -8 } (effects as in js/raid/body.js FX_NAMES, plus is good) */
const worn = (x) => (x.fx ? { fx: Object.fromEntries(x.fx.map((t) => { const [id, v] = String(t).split(':'); return [id, +v]; })) } : null);
const buffs = (list) => (list || []).map((t) => { const [id, v, s] = String(t).split(':'); return { id, v: +v, s: +s }; });
const pick = (x, keys) => { const o = {}; for (let i = 0; i < keys.length; i++) { const v = x[keys[i]]; if (v !== undefined) o[keys[i]] = v; } return o; };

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
  charm: (x) => ({ ...worn(x), ...pick(x, ['once']) }),   // お守り: works in a pocket or the safe pouch, one at a time
  slip: () => ({}),                                       // 札と地図: each module adds its own keys (extend)
};

/** Sizes and weights that need not be written. */
const SIZE = { weapon: (x) => [WCLASS[x.cls].w, WCLASS[x.cls].h] };

/** A table of one type → item definitions. */
export function table(type, text, extend) {
  const out = [], build = BUILD[type], size = SIZE[type];
  each(text, (d, x) => {
    const s = x.size || (size && size(x));
    d.type = type; d.w = s ? s[0] : 1; d.h = s ? s[1] : 1; d.weight = x.kg;
    if (x.cat) d.cat = x.cat;
    if (x.map) d.map = x.map;
    out.push({ ...d, ...build(x), ...(extend ? extend(x) : null) });   // not Object.assign: V8 would keep one definition in seven as a slow hash table
  });
  return out;
}
