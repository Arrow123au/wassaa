// node --test tests/effects.test.mjs — every お守り, every piece of clothing, every full set, all food and medicine, one by one: what the card says is measured
// on a runner in a raid, with the functions of the game itself. One number for each of the 31 effects; whatever is not named on the card must stay as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LAMP, PLAYER, TILE } from '../js/config.js';
import { clearAll } from '../js/core/events.js';
import { CARDS, numbers } from '../js/data/fogcards.js';
import { CREWS } from '../js/data/gearsets.js';
import { ITEMS } from '../js/data/items.js';
import { autoPlace, makeGrid } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { beginRaid } from '../js/game/profile.js';
import { FX_CAP, PARTS, applyUse, capped, condition, tickBody } from '../js/raid/body.js';
import { earshot } from '../js/raid/deeds.js';
import { lockWay } from '../js/raid/lock.js';
import { Raid } from '../js/raid/raid.js';
import { throwRange } from '../js/raid/throw.js';
import { empty, somebody } from './copages.mjs';

const T = TILE, ALL = Object.values(ITEMS), WORN = ['rig', 'armor', 'backpack', 'helmet', 'aux'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
ITEMS.t_scrap = { id: 't_scrap', name: 't', short: 't', type: 'junk', w: 1, h: 1, weight: 0, value: 1, rarity: 1, icon: '' };

/** A runner alone in a raid, with nothing on */
function bare(card = null) {
  clearAll();
  const p = somebody(); for (const k of WORN) p.loadout[k] = null;
  p.loadout.pockets.items.length = p.loadout.pouch.items.length = 0; p.flags.tutorial = false;
  const r = new Raid({ mapDef: 'port', inv: beginRaid(p), profile: p, seed: 11, card });
  return empty(r), r;
}
/** The dice of the raid lie as they are told to while f runs */
function dice(r, o, f) { const was = r.rng; r.rng = Object.assign(() => o.v ?? 0.5, { range: (a, b) => (o.top ? b : a), int: (a) => a, chance: () => false }); try { return f(); } finally { r.rng = was; } }

/** What he can do as he is now: { effect: a number in its own unit } */
function measure(r) {
  const p = r.player, b = p.body, o = {}, [x0, y0] = r.start;
  const well = () => {                                            // sound, fed and rested; what he wears and has taken stays
    for (const k of PARTS) b.hp[k] = b.max[k];
    b.light = {}; b.heavy = {}; b.frac = {}; b.water = b.energy = 100; b.pk = 0; p.fit = condition(b);
    Object.assign(p, { x: x0, y: y0, vx: 0, vy: 0, speed: 0, moving: false, sprinting: false, sneaking: false, stamina: 100, bloom: 0, stun: 0, aim: 0, fireCd: 0, run: null, swap: null, heal: null, reload: null, toss: null, eased: undefined, lastPart: null, hurtT: 99 });
    p.jams.clear(); r.noises.length = r.bullets.length = 0;
  };
  const live = (s, f) => { const was = b.fx.map((q) => ({ ...q })); for (let i = 0; i < s * 60; i++) tickBody(p, 1 / 60); f(); b.fx.splice(0, b.fx.length, ...was); well(); };
  well();
  p.stamina = 10; p.staminaT = 99; p.moveInput(r, 0, 0, 0.1, 'walk'); o.stam = (p.stamina - 10) / 0.1 / PLAYER.stamina.regen; well();
  const speed = () => { let top = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { p.x = x0; p.y = y0; p.vx = p.vy = 0; for (let i = 0; i < 12; i++) { p.moveInput(r, dx, dy, 1 / 30, 'sneak'); top = Math.max(top, p.speed); } } return top / p.loadMul; };
  o.run = speed(); well();
  for (const k of PARTS) b.hp[k] = b.max[k] * 0.2; o.grit = speed() / o.run; well();
  const w = p.activeWeapon(), shoot = (moving) => dice(r, { v: 1, top: 1 }, () => { w.ld = { a: 'a556_fmj', n: 30 }; w.d = 100; p.moving = moving; p.speed = moving ? PLAYER.speed.walk : 0; p.tryFire(r); const q = r.bullets[0]; well(); return Math.abs(Math.atan2(q.vy, q.vx)); });
  o.aim = shoot(true); o.still = shoot(false) / o.aim;
  let lo = 0, hi = 1;                                             // jam: the largest number of the dice with which a worn gun stops
  for (let i = 0; i < 18; i++) { const v = (lo + hi) / 2; w.ld = { a: 'a556_fmj', n: 30 }; w.d = 30; dice(r, { v }, () => p.tryFire(r)); if (p.jams.has(w)) lo = v; else hi = v; well(); }
  o.jam = lo; w.d = 100;
  lo = 0; hi = 200; p.totalWeight = () => lo + (hi - lo) / 2;     // carry: the weight from which he is slow
  for (let i = 0; i < 20; i++) { const kg = p.totalWeight(); p.refreshLoad(); if (p.heavy) hi = kg; else lo = kg; }
  o.carry = lo; delete p.totalWeight; p.refreshLoad();
  for (const k of PARTS) b.hp[k] = b.max[k] * 0.5; b.water = b.energy = 50; let hp = p.hp; live(3, () => { o.reg = (p.hp - hp) * 20; });
  live(3, () => { o.thirst = (100 - b.water) / 3; o.hunger = (100 - b.energy) / 3; });
  b.water = b.energy = 50; b.heavy.belly = 1; hp = p.hp; live(1, () => { o.clot = hp - p.hp + o.reg / 60; });
  p.coverOf = () => null; const hit = (shot) => p.takeHit(r, { dmg: 10, pen: 0, armorDmg: 1, from: { kind: 'ai' }, ang: 0, x: p.x, y: p.y, part: 'belly', shot }).dmg / 10;
  p.eased = -5; o.res = hit(1); well(); o.first = hit(7) / o.res; well();
  const plate = newItem('vest_plate'), full = plate.d; p.coverOf = () => plate; dice(r, {}, () => p.takeHit(r, { dmg: 30, pen: 20, armorDmg: 1, from: { kind: 'ai' }, ang: 0, x: p.x, y: p.y, part: 'chest', shot: 1 })); o.plate = full - plate.d; delete p.coverOf; well();
  o.hear = earshot(p, { kind: 'step', r: 150 });
  const c = r.cond, seen = (fog) => { r.cond = { ...c, fog, visRange: 500 }; r.updateView(); r.cond = c; return r.view.R / 500; };
  o.sight = seen('light'); o.nv = seen('night') - o.sight;
  { const t = r.t, was = r.stats.dmgTaken; r.tide = { t: 0, acc: 0 }; r.timeLeft = -1; r.t = r.timeLimit + 1; for (let i = 0; i < 10; i++) r.updateTide(0.5); o.fog = r.stats.dmgTaken - was; r.t = t; r.stats.dmgTaken = was; r.tide = null; well(); }
  const scrap = newItem('t_scrap'), box = { grid: makeGrid(3, 3), seen: new Set(), orig: new Set([scrap.u]), searchT: 0, revealed: 0, total: 1, kind: 'x', x: p.x, y: p.y, tx: Math.floor(p.x / T), ty: Math.floor(p.y / T) }; autoPlace(box.grid, scrap);
  r.looting = { type: 'container', obj: box, grid: box.grid }; let s = 0; while (!box.searched && s < 30) { r.updateLooting(0.002); s += 0.002; } o.search = 1 / s; r.looting = null; well();
  const step = (fog, metal) => p.footfall('', { fog }, metal) - p.rattle;
  o.quiet = step('light', false); o.rain = step('rain', false) - o.quiet; o.metal = step('light', true) - o.quiet;
  p.startHeal(r, newItem('bandage')); o.med = p.heal.total; well();
  p.weapons[1] = newItem('pistol_hound'); p.startSwap(r, 1); o.swap = p.swap.total; p.weapons[1] = null; well();
  o.toss = throwRange(p, { thr: 10 }); o.blast = 1 - p.fit.blast / 100; o.mist = p.mist; o.purse = p.worn.purse || 0; o.learn = 1 + ((p.perks.xp || 0) + (p.worn.learn || 0)) / 100;
  o.pry = lockWay(r, r.containers.find((q) => q.lock)).need;
  const ex = r.extracts.find((e) => e.kind === 'chance'); lo = 0; hi = 200;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; for (const e of r.extracts) e.known = true; ex.known = false; p.x = ex.x + ex.w / 2 + m * T; p.y = ex.y + ex.h / 2; r.updateExtract(0); r.extracting = null; if (ex.known) lo = m; else hi = m; }
  o.way = lo; well();
  return o;
}
/** f: the sum of what the cards say; s: what helmet and auxiliary gear add to the senses; a: the bare runner → what measure() has to find */
function promised(a, f, s = {}) {
  const v = (k) => capped(k, f[k] || 0), less = (k) => 1 - v(k) / 100, more = (k) => 1 + v(k) / 100, soft = (x) => clamp(x, -50, 60) / 100, q = v('quiet'), o = {};
  for (const k of ['aim', 'still', 'jam', 'plate', 'clot', 'res', 'first', 'blast']) o[k] = a[k] * less(k);
  for (const k of ['run', 'grit', 'search', 'toss', 'learn']) o[k] = a[k] * more(k);
  for (const k of ['med', 'swap']) o[k] = a[k] / more(k);
  for (const k of ['thirst', 'hunger']) o[k] = a[k] * (1 - clamp(v(k), -80, 80) / 100);
  return { ...o, stam: Math.max(0.2, more('stam')), aim: o.aim / (1 + (s.aim || 0) / 100), carry: a.carry + v('carry'), reg: v('reg'), pry: Math.max(0.6, a.pry * (1 - Math.min(75, v('pry')) / 100)),
    hear: a.hear * (1 + clamp(v('hear') + (s.hear || 0), -60, 60) / 100), sight: 1 + clamp(v('sight') + (s.sight || 0), -45, 45) / 100, nv: (Math.max(0, v('nv'), s.nv || 0, s.lamp || 0) + Math.min(0, v('nv'))) / 100, fog: a.fog * (1 - clamp(v('fog') + (s.fog || 0), -40, 75) / 100),
    quiet: 1 - soft(q), rain: soft(q) - soft(q + v('rain')), metal: soft(q) - soft(q + v('metal')), mist: v('mist'), purse: v('purse'), way: Math.max(a.way, v('way')) };
}
const EPS = { run: 0.03, search: 0.02, hear: 0.5, way: 0.1, toss: 0.1, fog: 0.02, plate: 0.02, reg: 0.02, clot: 0.005, jam: 1e-4, thirst: 1e-3, hunger: 1e-3 };
const wrong = (is, want) => Object.keys(want).filter((k) => !(Math.abs(is[k] - want[k]) <= (EPS[k] ?? 0.003))).map((k) => `${k} is ${is[k].toFixed(4)}, the card promises ${want[k].toFixed(4)}`);

const R = bare(), ME = R.player, INV = ME.inv, PLAIN = measure(R);
const strip = () => { for (const k of WORN) INV[k] = null; INV.pockets.items.length = 0; ME.body.fx.length = 0; };
const sum = (o, fx) => { for (const k in fx) o[k] = (o[k] || 0) + fx[k]; return o; };
function senses() {
  const s = {}, h = INV.helmet && def(INV.helmet);
  for (const d of [h, INV.aux && !h?.noaux && def(INV.aux)]) if (d) for (const k of ['hear', 'sight', 'nv', 'fog', 'aim']) s[k] = (s[k] || 0) + (d[k] || 0);
  return { ...s, lamp: LAMP.nv[h?.lamp || 0] || 0 };
}
const holds = (name, fx) => { R.onInventoryChanged(); const l = wrong(measure(R), promised(PLAIN, fx, senses())); assert.ok(!l.length, `${name} ${JSON.stringify(fx)}: ${l.join('; ')}`); };

test('the measure itself: a runner with nothing on', () => {
  for (const k in PLAIN) assert.ok(PLAIN[k] >= 0 && Number.isFinite(PLAIN[k]), k + ' ' + PLAIN[k]);
  for (const k of ['stam', 'run', 'aim', 'carry', 'res', 'hear', 'sight', 'fog', 'search', 'quiet', 'thirst', 'hunger', 'med', 'blast', 'clot', 'swap', 'toss', 'first', 'still', 'grit', 'jam', 'plate', 'pry', 'way', 'learn']) assert.ok(PLAIN[k] > 0.001, k + ' ' + PLAIN[k]);
  assert.ok(PLAIN.search > 0.5 && PLAIN.search < 2); assert.deepEqual([PLAIN.nv, PLAIN.mist, PLAIN.purse, PLAIN.rain, PLAIN.metal].map((v) => Math.round(v * 1e6)), [0, 0, 0, 0, 0]);
});

test('no card promises more than counts, nor a price that nobody pays', () => {
  for (const d of ALL) for (const k in d.fx || {}) assert.equal(capped(k, d.fx[k]), d.fx[k], `${d.id}: ${k} ${d.fx[k]}, the limits are ${FX_CAP[k]}`);
});

test('every お守り does what its card says, and nothing else', () => {
  const l = ALL.filter((d) => d.type === 'charm'); assert.ok(l.length > 240);
  for (const d of l) { strip(); autoPlace(INV.pockets, newItem(d.id)); holds(d.id, { ...d.fx }); }
});

test('so does everything that is worn', () => {
  let n = 0;
  for (const d of ALL) if (WORN.includes(d.type) && d.fx) { strip(); INV[d.type] = newItem(d.id); holds(d.id, { ...d.fx }); n++; }
  assert.ok(n > 1100, n + ' pieces');
});

test('three and five of a crew, the cheapest and the dearest, alone and with the best お守り of the same kind: added up once, up to the limit', () => {
  for (const c of CREWS) for (const dear of [0, 1]) for (const n of [3, 5]) {
    strip(); const f = {};
    for (const t of WORN.slice(0, n)) { const l = ALL.filter((d) => d.crew === c.id && d.type === t && !d.noaux).sort((a, b) => a.value - b.value), d = l[dear ? l.length - 1 : 0]; INV[t] = newItem(d.id); sum(f, d.fx); }
    sum(f, c.three); if (n === 5) sum(f, c.five);
    holds(c.id + n, f);
    const k = Object.keys(c.three)[0], charm = ALL.filter((d) => d.type === 'charm' && d.fx?.[k] > 0).sort((a, b) => b.fx[k] - a.fx[k])[0];
    autoPlace(INV.pockets, newItem(charm.id)); holds(c.id + n + ' and ' + charm.id, sum(f, charm.fx));
  }
});

test('food and medicine: what they give, and what it costs afterwards', () => {
  let n = 0;
  for (const d of ALL) if (d.use && (d.use.b?.length || d.use.a?.length)) {
    strip(); R.onInventoryChanged(); applyUse(ME, d.use); n++;
    const fx = (l) => (l || []).reduce((o, q) => sum(o, { [q.id]: q.v }), {});
    holds(d.id, fx(d.use.b?.length ? d.use.b : d.use.a));
    if (d.use.b?.length && d.use.a?.length) { ME.body.fx = ME.body.fx.filter((q) => q.wait > 0); for (const q of ME.body.fx) q.wait = 0; holds(d.id + ' afterwards', fx(d.use.a)); }
  }
  assert.ok(n > 500, n + ' of them'); strip();
});

test('a 霧札 on top of a full set, an お守り and medicine of the same kind: one sum with one limit', () => {
  const ON_ME = { hear: 'hear', fast: 'search', carry: 'carry', stam: 'stam', run: 'run', res: 'res', med: 'med', aim: 'aim', clot: 'clot', thirst: 'thirst', hunger: 'hunger' };
  for (const c of CARDS) for (const lv of [1, 4]) {
    const n = numbers(c, lv), f = {}; for (const k in ON_ME) if (n[k]) f[ON_ME[k]] = n[k];
    if (!Object.keys(f).length) continue;
    const r = bare({ id: c.id, lv }), p = r.player, all = (what, o) => { const l = wrong(measure(r), promised(PLAIN, o)); assert.ok(!l.length, `${c.id} ${lv}, ${what}: ${l.join('; ')}`); };
    all('alone', { ...f });
    const k = Object.keys(f)[0], of = (t) => ALL.filter((d) => d.type === t && d.fx?.[k] > 0 && !d.fx.pry).sort((a, b) => b.fx[k] - a.fx[k])[0];
    for (const t of ['rig', 'armor', 'backpack', 'charm']) { const d = of(t); if (!d) continue; if (t === 'charm') autoPlace(p.inv.pockets, newItem(d.id)); else p.inv[t] = newItem(d.id); sum(f, d.fx); }
    r.onInventoryChanged(); all('with clothes and an お守り', { ...f });
    const drug = ALL.find((d) => d.use?.b?.some((q) => q.id === k && q.v > 0)); if (!drug) continue;
    applyUse(p, drug.use); for (const q of drug.use.b) sum(f, { [q.id]: q.v }); all('and with ' + drug.id, f);
  }
});
