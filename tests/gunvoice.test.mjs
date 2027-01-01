// What a gun sounds like follows from its data: js/core/gunvoice.js, the sounds of the hands, and everything tools/guncheck.mjs measures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../js/data/items.js';
import { CALIBERS, FAMILIES, WCLASS } from '../js/data/gunsys.js';
import { gunDef } from '../js/game/gun.js';
import { CAL_VOICE, UNVOICED, render } from '../js/core/gunvoice.js';
import { MIX_NAMES, SHOT_SETS, cueFor, cueOf, familyOf, gunSound, loadCue, soundSetOf, standIn, voiceFor } from '../js/core/samples.js';
import { Audio, CUE_NAMES } from '../js/core/audio.js';
import { resetSoundscape, soundscape } from '../js/raid/soundscape.js';
import { audit } from '../tools/guncheck.mjs';

const guns = Object.values(ITEMS).filter((d) => d.type === 'weapon' && d.wclass !== 'melee');
const voice = (d) => voiceFor(gunSound(d));
/** A gun that nobody has written yet. */
const future = (o) => Object.freeze({ type: 'weapon', rarity: 3, rpm: 600, auto: true, dmgMul: 1, ...o });

test('every caliber and every platform has a voice', () => {
  assert.deepEqual(Object.keys(CALIBERS).filter((c) => !CAL_VOICE[c]), []);
  assert.deepEqual(UNVOICED, []);
});

test('a gun that does not exist yet gets a voice from its data alone', () => {
  const seen = new Map();
  for (const wclass of Object.keys(WCLASS)) for (const caliber of Object.keys(CALIBERS)) for (const fam of [...Object.keys(FAMILIES).filter((f) => FAMILIES[f].cls === wclass), 'zzz', undefined]) for (const sup of [false, true]) {
    const d = future({ id: ['new', wclass, caliber, fam, sup].join('_'), wclass, caliber, fam, sup }), v = voice(d);
    assert.ok(cueOf('shot.' + v.a + '.near') && cueOf('shot.' + v.a + '.sup') && (!v.b || cueOf('shot.' + v.b + '.near')), d.id + ' ' + v.a + ' ' + v.b);
    for (const k of ['pa', 'pb', 'f', 'g', 'hi', 'low', 'dry', 'snap', 'lvl', 'range', 'fade', 'hand']) assert.ok(Number.isFinite(v[k]), d.id + ' ' + k);
    assert.ok(!seen.has(v.key), d.id + ' = ' + seen.get(v.key));
    seen.set(v.key, d.id);
  }
  // not even class and caliber are known
  const odd = voice(future({ id: 'odd', wclass: 'rocket', caliber: '999' }));
  assert.ok(cueOf('shot.' + odd.a + '.near') && Number.isFinite(odd.lvl));
});

test('heavier is louder, a silencer is quiet, the best guns ring', () => {
  const of = (caliber, o) => voice(future({ id: 'same', wclass: 'rifle', fam: 'kes', caliber, ...o }));
  const order = ['556', '762s', '68', '762'].map((c) => of(c));
  for (let i = 1; i < order.length; i++) { assert.ok(order[i].lvl > order[i - 1].lvl); assert.ok(order[i].lvl + order[i].low > order[i - 1].lvl + order[i - 1].low);   /* low is told against the level */ assert.ok(order[i].hand <= order[i - 1].hand); }
  for (const c of Object.keys(CALIBERS)) { const a = of(c), b = of(c, { sup: true }); assert.ok(a.lvl - b.lvl >= 9, c); assert.ok(b.range < a.range * 0.6, c); }
  assert.equal(of('556').ring, null);
  assert.ok(of('556', { rarity: 6 }).ring && of('556', { rarity: 8 }).ring);
  const own = of('556', { rarity: 8, voice: { rec: ['sniper', 1.1], lvl: 1, ring: [500, 0.1, 0.2] } });
  assert.equal(own.a, 'sniper'); assert.deepEqual(own.ring, [500, 0.1, 0.2]);
});

test('parts are heard: a silencer, a long barrel', () => {
  let n = 0;
  for (const p of Object.values(ITEMS).filter((d) => d.type === 'part' && d.sup)) {
    const g = guns.find((d) => !d.sup && gunDef({ id: d.id, p: { mz: p.id } }).sup);
    if (!g) continue;
    n++;
    const a = voice(g), b = voice(gunDef({ id: g.id, p: { mz: p.id } }));
    assert.ok(b.sup && a.lvl - b.lvl > 7.5, g.id + ' ' + p.id);
  }
  assert.ok(n > 3, n + ' silencers');
  const g = ITEMS.ar_kestrel || guns.find((d) => d.wclass === 'rifle');
  assert.notEqual(voice({ ...g, speed: g.speed * 1.15 }).key, voice({ ...g }).key);
});

test('the voice of a gun is worked out once and cannot be changed', () => {
  const d = guns[0];
  assert.equal(voice(d), voice(d));
  assert.throws(() => { 'use strict'; voice(d).lvl = 0; }, TypeError);
});

test('dry fire, draw, stoppage, clearing and loading of every gun: one sound per class', () => {
  const by = {};
  for (const d of guns) {
    const o = gunSound(d), cls = SHOT_SETS[soundSetOf(d)].cls;
    for (const n of ['dry', 'swap', 'jam', 'unjam']) { const c = cueFor(n, o); assert.equal(c, n + '.' + cls, d.id); assert.ok(MIX_NAMES.includes(c)); }
    for (const n of ['reload', 'reload_done']) assert.ok(cueFor(n, o).startsWith('reload.' + cls + '.'), d.id);
    assert.ok(cueOf(loadCue(o)), d.id);
    assert.ok(voice(d).hand >= 0.8 && voice(d).hand <= 1.25, d.id + ' ' + voice(d).hand);
    (by[cls] ??= 0); by[cls]++;
  }
  assert.equal(Object.keys(by).length, 8);
  assert.equal(MIX_NAMES.length, 32);
  for (const n of ['dry', 'swap', 'jam', 'unjam']) assert.equal(cueFor(n, {}), n, 'without a gun as before');
  for (const n of MIX_NAMES) for (const [cue, rate] of cueOf(n).mix) assert.ok(CUE_NAMES.includes(cue) && rate > 0.5 && rate < 2, n);
});

test('the signals of the dawn have their length and something to stand in', () => {
  const span = { 'dawn.find': [2, 3], dig: [0.9, 1.2], 'chest.open': [1, 2.5], 'casket.open': [1.8, 2.6], 'page.turn': [0.3, 0.9], 'title.start': [2, 3.5], logo: [3, 5], 'quest.done': [2.5, 4], charm: [1, 2] };
  for (const [n, [a, b]] of Object.entries(span)) { const c = cueOf(n); assert.ok(c, n); for (let i = 0; i < c.n; i++) assert.ok(c.at[i * 2 + 1] >= a && c.at[i * 2 + 1] <= b, n + ' ' + c.at[i * 2 + 1]); assert.ok(familyOf(n).mix > 0); }
  for (const n of ['dawn.find', 'quest.done', 'casket.open', 'charm', 'chest.open', 'dig', 'page.turn']) assert.ok(standIn(n), n);
});

test('the guns of those who are near are made ready one after the other', () => {
  const old = Audio.expect, got = [], who = (x, d, o) => ({ x, y: 0, kind: 'ai', weaponDef: () => d, ...o });
  const player = who(0, guns[0], { kind: 'player' }), raid = { clouds: [], player, actors: [player, who(300, guns[40]), who(5000, guns[80]), who(200, guns[120], { dead: true }), who(400, null)] };
  Audio.expect = (o, d) => got.push([o.gun.id, d]);
  try { resetSoundscape(); for (let i = 0; i < 200; i++) soundscape(raid, 1 / 60); } finally { Audio.expect = old; resetSoundscape(); }
  assert.deepEqual([...new Set(got.map((g) => g.join()))].length, 2);
  assert.ok(got.some((g) => g[0] === guns[0].id) && got.some((g) => g[0] === guns[40].id && g[1] === 300));
  assert.ok(got.length < 15, 'not in every frame: ' + got.length);
});

test('a voice is rendered in bounds from whatever it is made of', () => {
  const x = new Int16Array(9000).map((_, i) => 30000 * Math.exp(-i / 1500) * Math.sin(i * 0.3)), A = { x, i0: 0, n: 9000, k: 1 / 32767, sr: 32000 };
  for (const layer of ['near', 'mid', 'far', 'sup']) for (const d of [guns[0], ITEMS.dawn_gun, ITEMS.x_t_keel].filter(Boolean)) {
    for (const B of [A, null]) { const y = render(A, B, 32000, voice(d), layer); assert.ok(y.length > 4000 && y.every((v) => Math.abs(v) <= 1.05), d.id + ' ' + layer); }
  }
});

test('measured: every gun next to the ear, down the range, silenced and in a burst (tools/guncheck.mjs)', async (t) => {
  const r = await audit();
  if (!r.measured) t.diagnostic('no ffmpeg: only the tables were checked');
  assert.ok(r.guns.length >= 395);
  assert.deepEqual(r.checks.filter((c) => !c.ok).map((c) => c.label + ': ' + c.detail), []);
});
