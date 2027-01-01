// Paired *loot* sample. No fighting, travel, deaths, insurance or equipment costs. The player takes the
// target first, then sells the contents of one 5×4 bag at regular prices. This is not the profit of a raid.
// node tools/divecheck.mjs 40   (64 files × 4 steps × 40 seeds × with and without the pin = 20,480 starts)
import assert from 'node:assert/strict';
import { clearAll } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { DIVES } from '../js/data/dives.js';
import { MAPS } from '../js/data/maps.js';
import { dexAdd } from '../js/game/dex.js';
import { pinDive } from '../js/game/dive.js';
import { autoPlace, place } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { fixBagKind, newProfile, sellPrice } from '../js/game/profile.js';
import { makeRoom } from '../js/game/repack.js';
import { Raid } from '../js/raid/raid.js';

const samples = Number(process.argv[2] || 4);
assert(Number.isInteger(samples) && samples > 0);
const perCell = (it) => sellPrice(it) / (def(it).w * def(it).h);
const mean = (rows, key) => Math.round(rows.reduce((v, r) => v + r[key], 0) / rows.length);

function sellBag(items, first, rearrange) {
  const bag = newItem('bp_t_round');
  fixBagKind('backpack', bag);
  const g = bag.g;
  for (const it of structuredClone(items)) {
    if (autoPlace(g, it) || !rearrange) continue;
    const plan = makeRoom(g, it);
    if (!plan) continue;
    for (const { entry, x, y, r } of plan.changes) {
      entry.x = x; entry.y = y;
      if (r) entry.it.r = 1; else delete entry.it.r;
    }
    const { x, y, r } = plan.spot;
    place(g, it, x, y, r);
  }
  if (first) assert(g.items.some((e) => e.it.id === first), first);
  return g.items.reduce((v, e) => v + sellPrice(e.it), 0);
}

function compare(p, map, file, n, seed) {
  p.flags.dive.pages[file.id] = n;
  const off = structuredClone(p);
  delete off.flags.dive;
  const start = (profile) => {
    clearAll();
    return new Raid({ seed, profile, mapDef: map, inv: structuredClone(profile.loadout) });
  };
  const a = start(off), b = start(p);
  assert.equal(b.dive.site.id, file.locks[n]);
  assert.equal(a.containers.length, b.containers.length);
  const free = a.containers.flatMap((c, k) => c.lock ? [] : [k]);
  const picked = makeRng(seed + 9000000).shuffle(free).slice(0, 7);
  const lock = a.containers.findIndex((c) => c.lock?.id === file.locks[n]);
  assert.equal(b.containers[lock], b.dive.box);
  picked.push(lock);
  const list = (r) => picked.flatMap((k) => r.containers[k].grid.items.map((e) => e.it));
  const plain = list(a), guided = list(b), first = n === 3 ? file.id : '';
  if (!first) assert.deepEqual(plain.map((it) => it.id), guided.map((it) => it.id));
  plain.sort((x, y) => perCell(y) - perCell(x));
  guided.sort((x, y) => (y.id === first) - (x.id === first) || perCell(y) - perCell(x));
  const base = sellBag(plain, '', false), dive = sellBag(guided, first, false);
  const baseFit = sellBag(plain, '', true), diveFit = sellBag(guided, first, true);
  if (!first) {
    assert.equal(base, dive);
    assert.equal(baseFit, diveFit);
  }
  return { n, seed, file: file.id, base, dive, baseFit, diveFit };
}

for (const map of Object.values(MAPS)) {
  const files = DIVES.filter((f) => f.map === map.id), rows = [];
  if (!files.length) { console.log(map.name + '　調査はまだない'); continue; }
  for (const [j, file] of files.entries()) {
    const p = newProfile();
    p.level = map.minLevel || 1; p.stats.raids = 29; p.flags.demand = 40; p.flags.tutorial = false;
    p.flags.map = map.id; p.loadout.backpack = newItem('bp_t_round');
    dexAdd(p, files.filter((g) => !g.need).slice(0, file.need).map((g) => g.id));
    assert(pinDive(p, file.id));
    for (let i = 0; i < samples; i++) for (let n = 0; n <= 3; n++) {
      rows.push(compare(p, map, file, n, 990000 + (j * samples + i) * 4 + n));
    }
  }
  const end = rows.filter((r) => r.n === 3);
  console.log(map.name + '　' + rows.length + '組　通常 / 調査 / 通常で詰め直し / 調査で詰め直し（平均売値、CR）');
  for (const [title, subset] of [['全体', rows], ['回収時', end]]) {
    console.log(title, ...['base', 'dive', 'baseFit', 'diveFit'].map((k) => mean(subset, k)));
  }
  console.log('調査で詰め直して売値が増えた回数', rows.filter((r) => r.diveFit > r.dive).length,
    '減った回数', rows.filter((r) => r.diveFit < r.dive).length);
  for (const r of end.filter((r) => r.base > r.dive).slice(0, 4)) console.log('回収品のために空きが足りなかった例', r);
}
