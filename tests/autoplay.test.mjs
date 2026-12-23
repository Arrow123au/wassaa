// The automatic player that measures how hard the maps are (tools/autoplay.mjs, docs/SYSTEMS.md §14) keeps working: it is not judged here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../js/core/util.js';
import { MAPS } from '../js/data/maps.js';
import { MAX, SKILL_IDS, levelOf } from '../js/game/skills.js';
import { outfit, play, report, summary, train } from '../tools/autoplay.mjs';

const run = (map, seed, end) => play(outfit('port', makeRng(seed)), map, seed, { done: (raid) => raid.t > end });

test('the automatic player walks, searches and gives a row of numbers on every map', () => {
  const ids = Object.keys(MAPS), rows = ids.map((id) => run(id, 5, 75));
  assert.ok(ids.length >= 4 && ids.includes('cape'));
  for (const r of rows) {
    assert.ok(['extracted', 'dead', 'mia', 'timeout'].includes(r.state) && r.t > 5, r.map + ' ' + r.state + ' ' + r.t);
    for (const k of ['net', 'sale', 'gearLoss', 'clinic', 'hits', 'opened', 'picked', 'met']) assert.ok(Number.isFinite(r[k]), r.map + ' ' + k + ' ' + r[k]);
  }
  assert.ok(rows.reduce((n, r) => n + r.opened, 0) >= 3, 'containers searched: ' + rows.map((r) => r.opened));
  assert.match(summary(rows), /^n=\d+ survival \d+% ±/);
  assert.ok(!/NaN|undefined/.test(report(rows)), report(rows));
});

test('the same number gives the same raid: two measurements can be compared', () => {
  const a = run('port', 21, 60), b = run('port', 21, 60);
  assert.deepEqual(a, b);
});

test('--skills: a level for all or for some, and nothing else', () => {
  const lv = (text) => { const p = train(outfit('port', makeRng(1)), text); return Object.fromEntries(Object.keys(p.skills).map((id) => [id, levelOf(p.skills[id])])); };
  assert.deepEqual(lv(undefined), {}); assert.deepEqual(lv('0'), {});
  assert.deepEqual(lv('20'), Object.fromEntries(SKILL_IDS.map((id) => [id, 20]))); assert.deepEqual(lv('heal:30,load:15'), { heal: 30, load: 15 });
  for (const bad of ['31', '-1', 'x', 'heal', 'nothing:3', 'heal:99']) assert.throws(() => lv(bad), /--skills/, bad);
});

test('with every skill at the top a raid runs through on every map, and the same number still gives the same raid', () => {
  const go = (id, end = Infinity) => play(train(outfit('shipyard', makeRng(9)), String(MAX)), id, 9, { done: (raid) => raid.t > end });
  for (const id of Object.keys(MAPS)) {
    const r = go(id);
    assert.ok(['extracted', 'dead', 'mia'].includes(r.state), id + ' ' + r.state);
    for (const k of ['net', 'sale', 'gearLoss', 'clinic', 'hits', 'opened', 'picked', 'met']) assert.ok(Number.isFinite(r[k]), id + ' ' + k + ' ' + r[k]);
  }
  assert.deepEqual(go('port', 60), go('port', 60));
});
