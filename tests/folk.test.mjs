// People and their gear on the raid canvas (js/render/folk.js): every gun, part, armour, pack and helmet can be drawn, and the
// look follows what somebody carries. Without a document the cached pictures are painted straight into the context.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../js/data/items.js';
import { partFits } from '../js/game/gun.js';
import { drawActor, drawCorpse, laserOf, muzzleOf } from '../js/render/folk.js';
import { drawContainer, drawGroundItem } from '../js/render/sprites.js';

const all = Object.values(ITEMS);
const grad = { addColorStop: (o, c) => { assert.ok(o >= 0 && o <= 1); assert.match(c, /^(#|rgba?\()/); } };
/** A context that notes every call and refuses numbers that are none. */
function paper() {
  const log = [];
  const g = new Proxy({}, {
    get: (o, k) => (k === 'log' ? log : k in o ? o[k] : (...a) => {
      for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), String(k) + ' got ' + v);
      log.push(String(k) + a.join());
      return /Gradient/.test(String(k)) ? grad : undefined;
    }),
    set: (o, k, v) => { assert.ok(!/undefined|NaN/.test(String(v)), String(k) + ' = ' + v); o[k] = v; log.push(String(k) + '=' + v); return true; },
  });
  return g;
}
const warned = [];
console.warn = (...a) => warned.push(a.join(' '));
const it = (id, p) => ({ id, u: id, n: 1, ...(p ? { p } : {}) });
const who = (o) => ({ id: 7, kind: 'player', faction: 'runner', x: 50, y: 60, r: 12, face: 0.4, aim: 0.5, vx: 0, vy: 0, moving: false, hurtT: 99, wi: 0, weapons: [], inv: {}, ...o });
const look = (o, t = 1.3) => { const g = paper(); drawActor(g, who(o), t); return g.log.join('|'); };

test('every gun has a picture; a silencer makes it longer, a longer magazine and a scope show', () => {
  const reach = {};
  for (const d of all.filter((x) => x.type === 'weapon')) {
    look({ weapons: [it(d.id)], wclass: d.wclass });
    const m = muzzleOf(who({ weapons: [it(d.id)], aim: 0 }));
    (reach[d.wclass] ||= []).push(m.x - 50);
    const plain = m.x;
    for (const slot of ['mz', 'st', 'mag', 'tac']) {
      const part = all.find((x) => x.slot === slot && partFits(d, x) && (slot !== 'mz' || x.sup));
      if (!part) continue;
      const w = it(d.id, { [slot]: part.id });
      if (slot === 'mz') assert.ok(muzzleOf(who({ weapons: [w], aim: 0 })).x > plain + 5, d.id + ' with a silencer is longer');
      else if (slot !== 'mag') assert.notEqual(look({ weapons: [w] }), look({ weapons: [it(d.id)] }), d.id + ' shows ' + part.id);
    }
  }
  const mean = (c) => reach[c].reduce((s, v) => s + v, 0) / reach[c].length;
  const order = ['pistol', 'smg', 'rifle', 'dmr', 'sniper'].map(mean);
  assert.deepEqual(order, order.slice().sort((a, b) => a - b), 'the classes differ in length: ' + order);
  assert.deepEqual(warned, []);
});

test('armour of every class, rigs, packs and head gear show; parts changed on the same gun are noticed', () => {
  const seen = new Set();
  for (let t = 0; t <= 6; t++) { seen.add(look({ armorTier: t, helmetTier: 0 })); seen.add(look({ armorTier: 0, helmetTier: t })); }
  assert.equal(seen.size, 13);
  for (const d of all) {
    if (d.type === 'aux') assert.notEqual(look({ aux: it(d.id) }), look({}), d.id);
    if (d.type === 'rig') look({ armor: d.tier ? it(d.id) : null, inv: { rig: it(d.id) } });
    if (d.type === 'backpack') assert.notEqual(look({ inv: { backpack: it(d.id) } }), look({}), d.id);
    if (d.type === 'armor' || d.type === 'helmet') look({ [d.type]: it(d.id) });
  }
  const laser = all.find((d) => d.laser && partFits(ITEMS.ar_kestrel, d)), a = who({ weapons: [it('ar_kestrel')] }), g = paper();
  drawActor(g, a, 1); assert.equal(laserOf(a), '');
  a.weapons[0].p = { tac: laser.id };
  const h = paper(); drawActor(h, a, 1);
  assert.match(laserOf(a), /^#/); assert.notEqual(g.log.join(), h.log.join());
  for (const [id, col] of [['tac_h_midori', '#63e07a'], ['tac_h_sunairo', '#63e07a'], ['tac_l_miotsukushi', '#ffc45a'], ['tac_h_shiji', '#ff4d3a'], ['tac_t_pin', '#ff4a3c']]) { a.weapons[0].p = { tac: id }; assert.equal(laserOf(a), col, id); }
  assert.deepEqual(warned, []);
});

test('what somebody does is seen: treatment, a throw, a limp, blindness; the dead can be drawn too', () => {
  const base = { weapons: [it('ar_kestrel')], moving: true, vx: 60 }, seen = new Set([look(base)]), frag = all.find((d) => d.kind === 'frag');
  const acts = [{ heal: { t: 1, total: 3, it: it('medkit') } }, { heal: { t: 1, total: 3, it: it('bandage') } }, { toss: { t: 0.3, total: 1, it: it(frag.id) } }, { blindT: 1 }, { bleed: 2 },
    { fit: { legs: 1 }, body: { frac: { legL: 1 } } }, { fit: { legs: 1 }, body: { frac: { legR: 1 } } }];
  for (const o of acts) seen.add(look({ ...base, ...o }));
  assert.equal(seen.size, acts.length + 1);
  for (const d of all) if (d.type === 'med' || d.type === 'food') look({ heal: { t: 1, total: 3, it: it(d.id) } });
  for (let t = 0; t <= 6; t++) drawCorpse(paper(), who({ dead: true, deathT: 5, armorTier: t, helmetTier: t, packSize: t % 3 }), 1);
  assert.deepEqual(warned, []);
});

test('locks and what lies on the ground', () => {
  const box = (lock, o) => { const g = paper(); drawContainer(g, { id: 'x', kind: 'crate', x: 0, y: 0, opened: false, searched: false, grid: { items: [1] }, lock, ...o }, 1.7, false); return g.log.join('|'); };
  const L = [null, { open: false, share: 0 }, { open: false, share: 0.3 }, { open: false, share: 0.8 }, { open: true, share: 1 }].map((l) => box(l));
  assert.equal(new Set(L).size, L.length);
  for (const d of all) drawGroundItem(paper(), { id: 'g', x: 5, y: 5, it: it(d.id) }, 2);
  assert.deepEqual(warned, []);
});
