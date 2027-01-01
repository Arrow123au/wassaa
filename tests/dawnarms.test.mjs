// 霧が晴れる日 — guns, rounds and parts (js/data/cat/dawnguns.js, dawnparts.js): how many there are, that every family has a choice in
// every slot it owns, and that no gun is another one with a new name.
import test from 'node:test';
import assert from 'node:assert/strict';
import GUNS from '../js/data/cat/dawnguns.js';
import PARTS from '../js/data/cat/dawnparts.js';
import { ITEMS } from '../js/data/items.js';
import { FAMILIES, PART_SLOTS, socketsOf } from '../js/data/gunsys.js';
import { beaten, things, twins } from '../tools/balance.mjs';

const guns = GUNS.filter((d) => d.type === 'weapon'), rounds = GUNS.filter((d) => d.type === 'ammo');
const count = (list, key) => list.reduce((o, d) => { o[key(d)] = (o[key(d)] || 0) + 1; return o; }, {});
const mine = new Set([...GUNS, ...PARTS].map((d) => d.id));

test('160 guns over all classes, 30 rounds, 560 parts; none above 幻', () => {
  assert.deepEqual(count(guns, (d) => d.wclass), { pistol: 30, smg: 30, shotgun: 22, rifle: 34, dmr: 18, sniper: 16, lmg: 10 });
  assert.equal(rounds.length, 30); assert.equal(PARTS.length, 560);
  const r = count(guns, (d) => d.rarity); assert.equal(r[5], 14); assert.equal(r[6], 4);
  assert.ok(![...GUNS, ...PARTS].some((d) => d.rarity > 6));
  const pics = (list) => new Set(list.map((d) => d.icon + '.' + d.iv)).size;
  assert.ok(pics(guns) >= 45, pics(guns) + ' guns drawn'); assert.ok(pics(PARTS) >= 50, pics(PARTS) + ' parts drawn');
});

test('every family has at least four new things to choose from in every slot it owns, and they pull in different directions', () => {
  for (const fam in FAMILIES) {
    const s = socketsOf(guns.find((d) => d.fam === fam && !d.no) || Object.values(ITEMS).find((d) => d.type === 'weapon' && d.fam === fam && !d.no));
    for (const slot in PART_SLOTS) {
      if (!s[slot]) continue;
      const l = PARTS.filter((d) => d.slot === slot && d.fits.includes(s[slot]));
      assert.ok(l.length >= 4, fam + ' ' + slot + ': ' + l.length);
      // what a part is bought for: its largest gain
      const best = new Set(l.map((d) => Object.entries(d.mod).map(([k, v]) => [k, k === 'rec' || k === 'noi' ? -v : v]).sort((a, b) => b[1] - a[1])[0][0]));
      assert.ok(best.size >= 3, fam + ' ' + slot + ' is only good for ' + [...best]);
    }
  }
});

test('a new part is never a plain step up: it takes something, or it gives a single thing', () => {
  const cost = (d) => Object.entries(d.mod).some(([k, v]) => (k === 'rec' || k === 'noi' ? v > 0 : v < 0));
  assert.deepEqual(PARTS.filter((d) => !cost(d)).map((d) => d.id), []);
});

test('a new gun differs from every gun of its class and price in two numbers a player can feel, not in its 持ち味 alone', () => {
  const all = things('weapon'), bad = [];
  for (const a of all) if (mine.has(a.d.id)) for (const b of all) {
    const x = b.d.value / a.d.value; if (a === b || a.g !== b.g || x < 0.75 || x > 1.334) continue;
    const gap = Object.keys(a.f).map((k) => (a.f[k].c === undefined ? a.f[k].w * Math.abs(a.f[k].v - b.f[k].v) : a.f[k].c === b.f[k].c ? 0 : a.f[k].w)).sort((p, q) => q - p);
    if (!(gap[0] >= 0.2 && gap[1] >= 0.15)) bad.push(a.d.id + ' ~ ' + b.d.id);
  }
  assert.deepEqual(bad, []);
  for (const kind of ['weapon', 'ammo', 'part']) {
    assert.deepEqual(twins(kind).filter((p) => mine.has(p.a.id) || mine.has(p.b.id)).map((p) => p.a.id + ' = ' + p.b.id), [], kind);
    assert.deepEqual(beaten(kind).filter((p) => mine.has(p.a.id) || mine.has(p.by.id)).map((p) => p.a.id + ' < ' + p.by.id), [], kind);
  }
});
