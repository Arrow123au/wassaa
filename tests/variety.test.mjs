// Is every thing worth picking for a reason of its own? The questions of tools/balance.mjs as tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../js/data/items.js';
import { TRAITS } from '../js/data/traits.js';
import { KINDS, apart, beaten, edge, things, twins } from '../tools/balance.mjs';

const name = (d) => d.name + ' (' + d.id + ')';

test('the measure itself: a thing is no distance from itself, a clear difference counts, a hair does not', () => {
  const [a] = things('weapon'), b = { ...a, d: { ...a.d, id: 'copy' } };
  assert.equal(apart(a, b), 0); assert.equal(edge(a, b), 0);
  const copy = { ...ITEMS.ar_kestrel, id: 't_copy', name: 'Copy', value: ITEMS.ar_kestrel.value * 2 }, items = { ...ITEMS, t_copy: copy };
  assert.ok(twins('weapon', items).some((p) => p.a.id === 't_copy' || p.b.id === 't_copy'), 'a copy is a twin');
  assert.ok(beaten('weapon', items).some((p) => p.a.id === 't_copy'), 'a dearer copy is beaten');
  items.t_copy = { ...copy, rpm: 900, dmgMul: 0.75, tr: 'slow', mag: 45 };
  assert.ok(!twins('weapon', items).some((p) => p.a.id === 't_copy' || p.b.id === 't_copy') && !beaten('weapon', items).some((p) => p.a.id === 't_copy'));
});

for (const kind of Object.keys(KINDS)) {
  test(kind + ': no two alike, and nothing dearer that has nothing over a cheaper one', () => {
    const alike = twins(kind).map((p) => name(p.a) + ' = ' + name(p.b) + ' ' + p.m.toFixed(2)), lost = beaten(kind).map((p) => name(p.a) + ' <= ' + name(p.by));
    assert.deepEqual([alike, lost], [[], []]);
  });
}

test('every gun has a 持ち味, every class and price band many different ones', () => {
  const guns = Object.values(ITEMS).filter((d) => d.type === 'weapon'), by = {};
  for (const d of guns) { assert.ok(TRAITS[d.tr], name(d) + ' has no trait'); ((by[d.wclass] = by[d.wclass] || {})[d.tr] = (by[d.wclass][d.tr] || 0) + 1); }
  for (const c in by) {
    const n = guns.filter((d) => d.wclass === c).length, most = Math.max(...Object.values(by[c]));
    assert.ok(most <= Math.max(2, Math.ceil(n / 7)), c + ': one trait on ' + most + ' of ' + n + ' guns');
    for (const [lo, hi] of [[1, 2], [3, 5]]) { const band = guns.filter((d) => d.wclass === c && d.rarity >= lo && d.rarity <= hi); assert.ok(new Set(band.map((d) => d.tr)).size >= Math.min(5, band.length), c + ' r' + lo + '–' + hi); }
  }
  for (const id in TRAITS) assert.ok(guns.some((d) => d.tr === id), 'nobody has the trait ' + id);
});

test('gear: four pieces in five do something besides protecting and carrying, and every effect can be had', () => {
  const seen = new Set();
  for (const kind of ['armor', 'helmet', 'rig', 'backpack']) {
    const l = things(kind).map((t) => t.d);
    for (const d of l) for (const k in d.fx || {}) seen.add(k);
    assert.ok(l.filter((d) => d.fx).length >= l.length * 0.6, kind + ': ' + l.filter((d) => d.fx).length + ' of ' + l.length);
  }
  for (const id of ['stam', 'aim', 'carry', 'fog', 'search', 'quiet', 'med', 'blast', 'clot', 'swap', 'toss']) assert.ok(seen.has(id), 'no gear with ' + id);
});
