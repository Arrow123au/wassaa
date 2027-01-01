// Which gun is strong (js/game/gunscore.js): the grade agrees with real fights, spreads over the catalogue, moves with parts and rounds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../js/data/items.js';
import { CALIBERS } from '../js/data/gunsys.js';
import { def, newItem, WEAR_MAX } from '../js/game/itemutil.js';
import { partFits } from '../js/game/gun.js';
import { DISTANCES, GRADES, PLATES, gunScore, letter, piercing, usualRound, weigh } from '../js/game/gunscore.js';
import { duel, rankCorrelation } from '../tools/gunduel.mjs';
import { factLine, factRows, gradeBadge } from '../js/ui/itemfacts.js';
import { briefHTML, stepHTML, verdictHTML } from '../js/ui/gunface.js';

const GUNS = Object.values(ITEMS).filter((d) => d.type === 'weapon' && !d.id.startsWith('t_'));
const count = (f) => GUNS.filter(f).length;

test('the grades spread over the guns: every letter is there, none is everybody\'s, and the best of them is the gun of the lighthouse', () => {
  const by = {};
  for (const d of GUNS) { const s = gunScore(d); by[s.g] = (by[s.g] || 0) + 1; assert.ok(s.n >= 1 && s.n <= 100 && Number.isInteger(s.n) && s.g === letter(s.n), d.id); }
  for (const [g] of GRADES) assert.ok(by[g] >= GUNS.length * 0.04 && by[g] <= GUNS.length * 0.4, g + ': ' + by[g] + ' of ' + GUNS.length);
  assert.ok(by.S < by.A && by.S < by.B, 'S is rare');
  const best = GUNS.slice().sort((a, b) => gunScore(b).n - gunScore(a).n)[0];
  assert.equal(best.id, 'dawn_gun');
  for (const D of DISTANCES) for (const g of ['S', 'D']) assert.ok(count((d) => letter(gunScore(d).dist.find((q) => q.id === D.id).n) === g), g + ' at ' + D.name);
  for (const id of ['near', 'mid', 'far']) assert.ok(count((d) => gunScore(d).best === id) > 30, 'some are best at ' + id);
  for (const id of ['strong', 'fair', 'weak']) assert.ok(count((d) => gunScore(d).armour.id === id) > 15, 'some are ' + id + ' against plates');
});

test('the order agrees with guns that are really fired (all of them: node tools/gunduel.mjs)', () => {
  const some = GUNS.filter((d, i) => i % 13 === 0), said = [], fought = [];
  for (const d of some) {
    const it = newItem(d.id);
    fought.push(weigh(DISTANCES.map((D) => PLATES.map((P) => ({ t: duel(it, D, P, 2) })))).raw);
    said.push(gunScore(d).n);
  }
  const r = rankCorrelation(said, fought);
  assert.ok(some.length >= 28 && r > 0.93, some.length + ' guns, rank correlation ' + r.toFixed(3));
});

test('the round in the magazine counts: a better one raises the grade and the class it goes through, a practice round lowers it', () => {
  const gun = (a) => gunScore(newItem('ar_kestrel', { ld: { a, n: 30 } })), plain = gunScore('ar_kestrel'), ap = gun('a556_ap');
  assert.equal(usualRound('ar_kestrel'), CALIBERS[def('ar_kestrel').caliber].fmj);
  assert.equal(usualRound(newItem('ar_kestrel', { ld: { a: 'a556_ap', n: 3 } })), 'a556_ap');
  assert.equal(usualRound(newItem('ar_kestrel', { ld: { a: 'a556_ap', n: 0 } })), CALIBERS[556].fmj, 'an empty magazine says nothing');
  assert.ok(ap.n > plain.n && ap.armour.cls > plain.armour.cls, plain.n + ' → ' + ap.n);
  assert.equal(gunScore('ar_kestrel', 'a556_ap').n, ap.n, 'the same, asked for by name');
  assert.ok(piercing({ pen: 9 }) === 0 && piercing({ pen: 10 }) === 1 && piercing({ pen: 39 }) === 3 && piercing({ pen: 88 }) === 6 && piercing({}) === 0);
});

test('parts and wear count: a part changes the grade of a gun, dirt lowers it', () => {
  const bare = gunScore('ar_kestrel').n, steps = new Set();
  for (const d of Object.values(ITEMS)) if (d.type === 'part' && partFits(ITEMS.ar_kestrel, d)) steps.add(gunScore({ id: 'ar_kestrel', p: { [d.slot]: d.id } }).n - bare);
  assert.ok([...steps].some((v) => v >= 2) && [...steps].some((v) => v < 0), 'some help, some do not: ' + [...steps].sort((a, b) => a - b).join(' '));
  const worn = gunScore({ id: 'ar_kestrel', d: WEAR_MAX * 0.15 });
  assert.ok(worn.n < bare && worn.notes.some((q) => q.id === 'jam'));
  assert.ok(!gunScore({ id: 'dawn_gun', d: WEAR_MAX * 0.05 }).notes.some((q) => q.id === 'jam' || q.id === 'dirt'), '夜明け never jams');
});

test('the same question gets the same answer, at once, and asking changes nothing', () => {
  const it = newItem('smg_wasp', { ld: { a: 'a9_ap', n: 12 }, d: 71 }), was = JSON.stringify(it), a = gunScore(it);
  assert.equal(gunScore(it), a);
  assert.ok(Object.isFrozen(a));
  assert.equal(JSON.stringify(it), was);
  const t = performance.now();
  for (let i = 0; i < 20; i++) for (const d of GUNS) gunScore(d);
  assert.ok((performance.now() - t) / 20 < 40, 'a whole list of them in one frame or two');
});

test('the words: one or two short sentences, warnings that fit a line, and nothing but guns has a grade', () => {
  const says = new Set(), ids = new Set();
  for (const d of GUNS) {
    const s = gunScore(d); says.add(s.say);
    assert.ok(/^[^。]+。([^。]+。)?$/.test(s.say) && s.say.length <= 34, d.id + ': ' + s.say);
    for (const q of s.notes) { ids.add(q.id); assert.ok(q.t.length <= 22 && !q.t.endsWith('。'), q.t); }
    assert.ok(s.armour.word && s.peer && s.dist.every((q) => q.s > 0 && q.n >= 1 && q.n <= 100));
  }
  assert.ok(says.size >= 12 && ids.size >= 8, says.size + ' sentences, ' + ids.size + ' kinds of notes');
});

test('the badge for lists: letter, points if asked for, words for who cannot see it, nothing for other goods', () => {
  const s = gunScore('ar_kestrel');
  assert.ok(gradeBadge('ar_kestrel').includes('gr-' + s.g) && gradeBadge('ar_kestrel').includes('aria-label="強さ ' + s.g));
  assert.ok(gradeBadge('ar_kestrel', { n: 1 }).includes('>' + s.n + '<') && !gradeBadge(newItem('ar_kestrel')).includes('>' + s.n + '<'));
  assert.ok(gradeBadge('ar_kestrel', { n: 1, ammo: 'a556_ap' }).includes('>' + gunScore('ar_kestrel', 'a556_ap').n + '<'));
  for (const id of ['bandage', 'a556_ap', 'vest_heavy', 'no_such_thing']) assert.equal(gradeBadge(id), '', id);
});

test('the block on the card: grade, three distances, plates, steps with a sign; folded away: what the six bars said', () => {
  const html = verdictHTML(newItem('smg_wasp'), { than: newItem('ar_kestrel'), word: '手持ち' }), text = html.replace(/<[^>]+>/g, '');
  // a body's gun with the rounds of a range in it: the card says so, and what it would be worth with ordinary ones
  const said = (a) => verdictHTML(newItem('ar_kestrel', { ld: { a, n: 12 } })).replace(/<[^>]+>/g, '');
  assert.ok(gunScore('ar_kestrel').g !== gunScore('ar_kestrel', 'a556_tr').g);
  assert.match(said('a556_tr'), new RegExp('訓練弾が入っている。ふつうの弾なら ' + gunScore('ar_kestrel').g + gunScore('ar_kestrel').n));
  assert.ok(!/ふつうの弾なら/.test(said('a556_fmj')));
  for (const w of ['近距離', '中距離', '遠距離', '防具に', '強さの見方']) assert.ok(text.includes(w), w);
  assert.ok(/▼/.test(text), 'the weaker gun says so without colours');
  assert.doesNotMatch(html, /undefined|NaN|style=/);
  assert.ok(briefHTML(newItem('smg_wasp'), null).includes('gr-'));
  assert.ok(stepHTML(4).includes('▲') && stepHTML(-4).includes('▼') && stepHTML(4).includes('4'));
});

test('plates and rounds say it in the same words: which rounds a vest stops, which class a round goes through', () => {
  const vest = factRows(newItem('vest_heavy')), row = (l, k) => l.find((r) => r.k === k);
  assert.ok(row(vest, '止める弾') && row(vest, '抜かれる弾'), 'a vest names both');
  assert.ok(/クラス\d/.test(row(factRows(newItem('a556_ap')), '抜ける防具').v));
  assert.ok(/防具\d?(まで抜く|に弱い)/.test(factLine(def('a556_ap'))));
});
