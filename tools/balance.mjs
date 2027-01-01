// tools/balance.mjs — is every gun, every piece of gear and every provision worth picking for a reason of its own?
//   node tools/balance.mjs                    the three questions for all kinds, in numbers
//   node tools/balance.mjs rifle helmet …     the same with names (kinds: see --kinds; a weapon class, a part slot like part:mz or a caliber like ammo:556 is one, too)
//   node tools/balance.mjs --id=ar_kestrel    one thing: its numbers beside the middle of its kind, its nearest relatives, its price
// twins  two things of a kind that a player could hardly tell apart by what they do
// beaten a dearer thing that is nowhere better than a cheaper one of its kind
// price  what things of this kind cost for what they do (a fit over the whole kind) and who is far off
// tests/variety.test.mjs asks the first two. Traits and effects count: they are what makes two similar numbers two things.
import { pathToFileURL } from 'node:url';
import { ITEMS } from '../js/data/items.js';
import { CALIBERS, socketsOf } from '../js/data/gunsys.js';
import { FX_STEP as STEP } from '../js/raid/body.js';

const WEAR = { aramid: 1, poly: 1.1, steel: 1.6, alu: 1.05, ceramic: 0.75, titan: 1.4, comp: 1.2 };   // how long a point of durability lasts (MAT_WEAR of js/raid/actor.js)
// how a number counts: L(value, weight) by ratio, P(points, step) by difference (one step = 0.25), F(flag, weight), C(word, weight) different or not, neither better
const L = (v, w) => ({ v: Math.log(Math.max(1e-6, v)), w }), P = (v, step) => ({ v: v || 0, w: 0.25 / step }), F = (v, w) => ({ v: v ? 1 : 0, w }), C = (v, w) => ({ c: String(v ?? ''), w });
const effects = (list, scale = () => 1) => { const o = {}; for (const { id, v, s } of list) o['fx ' + id] = P(v * scale(s) + (o['fx ' + id] ? o['fx ' + id].v : 0), STEP[id] || 10); return o; };
const worn = (d) => effects(Object.entries(d.fx || {}).map(([id, v]) => ({ id, v })));
const timed = (u) => effects([...(u.b || []), ...(u.a || []).map((x) => ({ ...x, v: x.v * 0.6 }))], (s) => Math.sqrt(s / 120));
const cells = (d) => d.w * d.h;
let usual;   // family → the usual size of the magazines its guns are made with: thirty rounds are many for a pistol and few for a machine gun
const magOver = (d) => {
  if (!d.mag) return 1;
  if (!usual) { const s = {}; for (const g of Object.values(ITEMS)) if (g.type === 'weapon' && !g.issue && socketsOf(g).mag) (s[g.fam] = s[g.fam] || []).push(Math.log(g.mag)); usual = Object.fromEntries(Object.entries(s).map(([f, a]) => [f, Math.exp(a.reduce((x, y) => x + y, 0) / a.length)])); }
  return d.mag / (usual[d.fits[0]] || d.mag);
};
const guards = (d) => { const o = {}; for (const c of ['belly', 'neck', 'arms', 'legs']) o[c] = F((d.cov || []).includes(c), 0.15); return o; };

/** kind → { is(d), group(d): compared only within, facts(d): { name: number of play, more is better }, near: twins below this distance, may(a, b)?: comparable at all } */
export const KINDS = {
  weapon: {
    near: 0.5, group: (d) => d.wclass, is: (d) => d.type === 'weapon',
    facts: (d) => {
      const a = ITEMS[CALIBERS[d.caliber].fmj];
      return { shot: L(a.dmg * (a.pellets || 1) * d.dmgMul, 1), pen: L(a.pen + 8, 0.5), rate: L(d.rpm, 0.8), auto: F(d.auto, 0.3), burst: C(d.burst || 0, 0.15), acc: L(1 / d.spread, 0.35), ctl: L(1 / d.bloom, 0.35), rng: L(d.range, 0.3), mag: L(d.mag, 0.45),
        rl: L(1 / d.reload, 0.3), eq: L(1 / d.equip, 0.3), mv: L(1 / d.moveSpread, 0.3), rel: L(d.rel, 0.25), quiet: L(1 / d.noise, 0.5), kg: L(1 / d.weight, 0.1), lamp: P(+d.lamp || 0, 1.25), nv: P(d.nv, 9), trait: C(d.tr, 0.25) };
    },
  },
  ammo: {
    near: 0.3, group: (d) => d.caliber, is: (d) => d.type === 'ammo',
    facts: (d) => ({ dmg: L(d.dmg * (d.pellets || 1), 1.2), pen: P(d.pen, 9), armour: P(d.armorDmg * 100, 25), pellets: C(d.pellets || 1, 0.2), bleed: P(d.frag, 15), acc: P(d.acc, 15), rec: P(-(d.rec || 0), 15), quiet: P(-(d.noi || 0), 18), speed: P(d.spd, 25), jam: P(-(d.jam || 0), 60), lit: F(d.lit, 0.3), stop: F(d.stop, 0.3), hold: L(d.falloff ? d.falloff.half : 20, 0.4) }),
  },
  armor: { near: 0.35, group: (d) => 'class ' + d.tier, is: (d) => d.type === 'armor', facts: (d) => ({ dur: L(d.dur * (WEAR[d.mat] || 1), 1), speed: P(d.speedMul * 100, 3), kg: L(1 / d.weight, 0.35), ...guards(d), ...worn(d) }) },
  helmet: { near: 0.35, group: (d) => 'class ' + d.tier, is: (d) => d.type === 'helmet', facts: (d) => ({ dur: L(d.dur * (WEAR[d.mat] || 1), 1), speed: P(d.speedMul * 100, 3), kg: L(1 / (d.weight + 0.3), 0.3), hear: P(d.hear, 10), sight: P(d.sight, 6), face: F(d.face, 0.25), aux: F(!d.noaux, 0.25), lamp: P(+d.lamp || 0, 1.25), nv: P(d.nv, 9), ...worn(d) }) },
  aux: { near: 0.35, group: () => 'all', is: (d) => d.type === 'aux', facts: (d) => ({ hear: P(d.hear, 8), sight: P(d.sight, 5), fog: P(d.fog, 18), flash: P(d.flash, 25), aim: P(d.aim, 4), heat: P(d.heat, 3), nv: P(d.nv, 9), kg: L(1 / (d.weight + 0.2), 0.15), ...worn(d) }) },
  rig: { near: 0.35, group: (d) => (d.tier ? 'armoured' : 'plain'), is: (d) => d.type === 'rig', facts: (d) => ({ room: L(d.grid[0] * d.grid[1], 1.1), shape: C(d.grid.join('x'), 0.05), rld: P(d.rld, 7), speed: P(d.speedMul * 100, 3), kg: L(1 / (d.weight + 0.3), 0.15), small: L(1 / cells(d), 0.25), ...(d.tier ? { class: P(d.tier, 0.6), dur: L(d.dur * (WEAR[d.mat] || 1), 0.7), ...guards(d) } : null), ...worn(d) }) },
  backpack: { near: 0.35, group: () => 'all', is: (d) => d.type === 'backpack', facts: (d) => ({ room: L(d.grid[0] * d.grid[1], 1.3), shape: C(d.grid.join('x'), 0.05), load: P(-(d.load || 0), 8), speed: P(d.speedMul * 100, 3), kg: L(1 / (d.weight + 0.3), 0.15), small: L(1 / cells(d), 0.3), ...worn(d) }) },
  charm: { near: 0.3, loose: true, group: () => 'all', is: (d) => d.type === 'charm', facts: (d) => ({ rise: F(d.once, 1), ...worn(d) }) },   // two or three small effects are all there is to one; loose: too few of each effect to fit a price (tests/worn.test.mjs asks instead)
  med: { near: 0.35, group: () => 'all', is: (d) => d.type === 'med', facts: (d) => { const u = d.use; return { uses: L(d.uses, 0.5), time: L(1 / u.time, 0.5), heal: P(u.heal, 14), blood: P(u.bl, 1), bone: F(u.fr, 0.4), surgery: P(u.sg, 20), pain: P(Math.sqrt((u.pk || 0) / 10), 1.6), breath: F(u.stamina, 0.25), water: P(u.w, 15), energy: P(u.e, 15), small: L(1 / cells(d), 0.25), kg: L(1 / (d.weight + 0.2), 0.05), ...timed(u) }; } },
  food: { near: 0.35, group: (d) => (d.drink ? 'drinks' : 'food'), is: (d) => d.type === 'food', facts: (d) => { const u = d.use; return { uses: L(d.uses, 0.5), time: L(1 / u.time, 0.3), water: P(u.w, 9), energy: P(u.e, 9), heal: P(u.heal, 8), breath: F(u.stamina, 0.25), pain: P(Math.sqrt((u.pk || 0) / 10), 1.6), small: L(1 / cells(d), 0.3), kg: L(1 / (d.weight + 0.2), 0.2), ...timed(u) }; } },
  throw: { near: 0.35, group: (d) => d.kind, is: (d) => d.type === 'throw', facts: (d) => ({ fuse: C((d.fuse || 0).toFixed(1), 0), quick: L(1 / (d.fuse || 1), 0.45), rad: L(d.rad || 1, 0.9), dmg: L(d.dmg || 1, 0.9), pen: P(d.pen, 14), dur: L(d.dur || 1, 0.6), arm: L(d.thr || 1, 0.7), kg: L(1 / d.weight, 0.1) }) },
  tool: { near: 0.35, group: (d) => (d.pick ? 'locks' : d.fix || 'other'), is: (d) => d.type === 'tool', facts: (d) => ({ uses: L(d.uses, 0.6), amt: L(d.amt || 1, 0.7), loss: P(-(d.loss || 0), 1.6), quick: L(1 / (d.t || 1), 0.6), quiet: P(-(d.noi || 0), 15), small: L(1 / cells(d), 0.25), kg: L(1 / (d.weight + 0.1), 0.1) }) },
  part: {
    near: 0.3, group: (d) => d.slot, is: (d) => d.type === 'part', may: (a, b) => a.fits.some((f) => b.fits.includes(f)),
    facts: (d) => { const m = d.mod || {}, o = {}; for (const k of ['acc', 'mov', 'stl', 'han', 'rld', 'rng', 'dmg', 'rpm', 'rel']) o[k] = P(m[k], 8); return { ...o, rec: P(-(m.rec || 0), 8), quiet: P(-(m.noi || 0), 12), mag: L(magOver(d), 1.2), zoom: L(d.zoom || 1, 1.5), heat: P(d.heat, 3), sup: F(d.sup, 0.25), flash: F(d.flash, 0.2), lamp: P(+d.lamp || 0, 1.25), laser: F(d.laser, 0.2), small: L(1 / cells(d), 0.12), kg: L(1 / (d.weight + 0.1), 0.05) }; },
  },
};

/** Everything of a kind that can be bought, found or worn: [{ d, f: facts, g: group }] */
export function things(kind, items = ITEMS) {
  const K = KINDS[kind];
  return Object.values(items).filter((d) => K.is(d) && !d.issue).map((d) => ({ d, f: K.facts(d), g: K.group(d) }));
}
/** How far apart two things of a kind are (a clear difference in one number is about 0.25). */
export function apart(a, b) {
  let s = 0;
  for (const k of new Set([...Object.keys(a.f), ...Object.keys(b.f)])) {
    const x = a.f[k], y = b.f[k], w = (x || y).w;
    s += (x || y).c !== undefined ? ((x ? x.c : '') === (y ? y.c : '') ? 0 : w) : w * Math.abs((x ? x.v : 0) - (y ? y.v : 0));
  }
  return s;
}
/** Pairs that are too much alike: [{ a, b, m }], the closest first. */
export function twins(kind, items = ITEMS) {
  const K = KINDS[kind], T = things(kind, items), out = [];
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const a = T[i], b = T[j];
    if (a.g !== b.g || (K.may && !K.may(a.d, b.d))) continue;
    const m = apart(a, b);
    if (m < K.near) out.push({ a: a.d, b: b.d, m });
  }
  return out.sort((p, q) => p.m - q.m);
}
/** What a has over b, all its better points together (0.25 = one clear step). */
export function edge(a, b) {
  let s = 0;
  for (const k of new Set([...Object.keys(a.f), ...Object.keys(b.f)])) {
    const x = a.f[k], y = b.f[k];
    if ((x || y).c === undefined) s += Math.max(0, ((x ? x.v : 0) - (y ? y.v : 0)) * (x || y).w);
  }
  return s;
}
const HAIR = 0.06;
/** Things that have nothing worth a word over a cheaper one of the same group: [{ a, by }] */
export function beaten(kind, items = ITEMS) {
  const K = KINDS[kind], T = things(kind, items), out = [];
  for (const a of T) {
    if (a.d.rarity >= 6) continue;                                     // 幻: also worth having for what they are
    const by = T.filter((b) => b !== a && b.g === a.g && b.d.value < a.d.value * 0.97 && (!K.may || a.d.fits.every((f) => b.d.fits.includes(f))) && edge(a, b) < HAIR).sort((x, y) => x.d.value - y.d.value)[0];
    if (by) out.push({ a: a.d, by: by.d });
  }
  return out;
}
/** What a thing of the kind costs for what it does: a ridge fit of ln(price) over all numbers. → Map id → price */
export function fair(kind, items = ITEMS) {
  const T = things(kind, items).filter((t) => t.d.rarity < 6), cols = new Set();
  for (const t of T) for (const k in t.f) if (t.f[k].c === undefined) cols.add(k);
  const names = [...cols], groups = [...new Set(T.map((t) => t.g))], n = names.length + groups.length;
  const row = (t) => [...names.map((k) => (t.f[k] ? t.f[k].v * t.f[k].w * 4 : 0)), ...groups.map((g) => (g === t.g ? 1 : 0))];
  const mean = Array(n).fill(0), X = T.map(row), y = T.map((t) => Math.log(t.d.value));
  X.forEach((r) => r.forEach((v, i) => { mean[i] += v / X.length; }));
  const my = y.reduce((s, v) => s + v, 0) / y.length, A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === j ? 0.6 : 0)));
  X.forEach((r, m) => { for (let i = 0; i < n; i++) { const a = r[i] - mean[i]; for (let j = 0; j < n; j++) A[i][j] += a * (r[j] - mean[j]); A[i][n] += a * (y[m] - my); } });
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const q = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= q * A[i][j]; } }
  const beta = A.map((r, i) => r[n] / r[i]), out = new Map();
  T.forEach((t, m) => out.set(t.d.id, Math.exp(my + X[m].reduce((s, v, i) => s + (v - mean[i]) * beta[i], 0))));
  return out;
}

// ------------------------------------------------------------------ on the command line
const say = (d) => `${d.name} (${d.id}, r${d.rarity}, ${d.value.toLocaleString('en')} CR)`;
function pickKinds(words) {
  if (!words.length) return Object.keys(KINDS).map((k) => [k, null, k]);
  return words.map((w) => { const [k, g] = w.split(':'); if (KINDS[k]) return [k, g ? (d) => String(KINDS[k].group(d)) === g || (d.fits || []).includes(g) : null, w]; return ['weapon', (d) => d.wclass === w, w]; });
}
function main(argv) {
  const words = argv.filter((a) => !a.startsWith('--')), id = (argv.find((a) => a.startsWith('--id=')) || '').slice(5), names = words.length > 0;
  if (id) {
    const d = ITEMS[id], kind = d && Object.keys(KINDS).find((k) => KINDS[k].is(d));
    if (!kind) { console.log('no such thing (or of a kind that is not compared): ' + id); return 1; }
    const T = things(kind), me = T.find((t) => t.d === d) || { d, f: KINDS[kind].facts(d), g: KINDS[kind].group(d) }, same = T.filter((t) => t.g === me.g);
    console.log(say(d) + (d.tr ? '  持ち味 ' + d.tr : ''));
    for (const k in me.f) { const x = me.f[k]; if (x.c !== undefined) { console.log('  ' + k.padEnd(9) + (x.c || '–')); continue; } const v = same.map((t) => (t.f[k] ? t.f[k].v : 0)).sort((a, b) => a - b), mid = v[v.length >> 1], over = v.filter((q) => q < x.v - 1e-9).length; console.log('  ' + k.padEnd(9) + (x.w * (x.v - mid) >= 0 ? '+' : '') + (x.w * (x.v - mid)).toFixed(2).padStart(5) + '  better than ' + over + ' of ' + (same.length - 1)); }
    console.log('nearest:'); for (const [t, m] of same.filter((t) => t.d !== d && (!KINDS[kind].may || KINDS[kind].may(d, t.d))).map((t) => [t, apart(me, t)]).sort((p, q) => p[1] - q[1]).slice(0, 5)) console.log('  ' + m.toFixed(2) + '  ' + say(t.d));
    const f = fair(kind).get(id); if (f) console.log('price for what it does: about ' + Math.round(f).toLocaleString('en') + ' CR');
    return 0;
  }
  for (const [k, only, label] of pickKinds(words)) {
    const all = things(k).filter((t) => !only || only(t.d)), ids = new Set(all.map((t) => t.d.id));
    const tw = twins(k).filter((p) => ids.has(p.a.id) && ids.has(p.b.id)), bt = beaten(k).filter((p) => ids.has(p.a.id)), inTw = new Set(tw.flatMap((p) => [p.a.id, p.b.id])), f = fair(k);
    const off = KINDS[k].loose ? [] : all.filter((t) => f.has(t.d.id)).map((t) => [t.d, t.d.value / f.get(t.d.id)]).filter(([, q]) => q > 1.6 || q < 0.625).sort((p, q) => q[1] - p[1]);
    console.log(`${label.padEnd(9)} ${String(all.length).padStart(4)} things · ${String(inTw.size).padStart(4)} have a twin (${tw.length} pairs) · ${String(bt.length).padStart(3)} beaten by a cheaper one · ${String(off.length).padStart(3)} far off in price`);
    if (!names) continue;
    for (const p of tw) console.log(`  twin   ${p.m.toFixed(2)}  ${say(p.a)}  =  ${say(p.b)}`);
    for (const p of bt) console.log(`  beaten       ${say(p.a)}  <=  ${say(p.by)}`);
    for (const [d, q] of off) console.log(`  price  x${q.toFixed(2)}  ${say(d)}`);
  }
  return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
