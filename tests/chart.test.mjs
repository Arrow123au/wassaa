// 宝の地図: all 200 lead to a place one can walk to and can find by reading, the dig and its chest, and where the slips lie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { DESTINATIONS, mapById } from '../js/data/maps.js';
import { on } from '../js/core/events.js';
import { allItems, autoPlace } from '../js/game/inventory.js';
import { def, itemValue, newItem } from '../js/game/itemutil.js';
import { hoardWorth } from '../js/game/hoard.js';
import { applyRaidResult, newProfile, recoverInterruptedRaid } from '../js/game/profile.js';
import { depart } from '../js/game/intel.js';
import { CHEST, CHEST_GRID, chestOf, digTarget, digTime } from '../js/raid/chart.js';
import { SLIP_RATE, leaveSlips } from '../js/raid/slipfind.js';
import { worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { LOCKS } from '../js/data/locks.js';
import { GameMap } from '../js/world/map.js';

const CHARTS = Object.values(ITEMS).filter((d) => d.slip === 'chart');
const input = { state: { move: { x: 0, y: 0 }, touch: true }, pressed: () => false };
const player = (ids = []) => { const p = newProfile(); p.flags.tutorial = false; p.stats.raids = 5; p.level = 40; p.stash.h = 40; for (const id of ids) assert.ok(autoPlace(p.stash, newItem(id))); return p; };
const raid = (p, map, o = {}) => new Raid({ mapDef: mapById(map), seed: 77, inv: p.loadout, profile: p, ...o });
const maps = new Map();
const mapOf = (id) => { if (!maps.has(id)) maps.set(id, new GameMap(mapById(id))); return maps.get(id); };

test('200 charts on five maps, six ranks; every place can be walked to from a landing', () => {
  assert.equal(CHARTS.length, 200);
  for (const { id } of Object.values(DESTINATIONS)) {
    const map = mapOf(id), own = CHARTS.filter((d) => d.chart.map === id), { w, h } = map;
    assert.ok(own.length >= 30, id);
    assert.equal(new Set(own.map((d) => d.chart.x + ',' + d.chart.y)).size, own.length, 'no two at one place');
    const lands = (map.def.playerSpawns || []).map((q) => (Array.isArray(q) ? q : [q.x, q.y])).concat(map.def.playerSpawns?.length ? [] : map.spawnTiles);
    // on foot from every landing, past closed doors
    const seen = new Uint8Array(w * h);
    for (const [x, y] of lands) {
      const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => (Math.floor(y) + dy) * w + Math.floor(x) + dx).filter((i) => map.walkable(i % w, Math.floor(i / w)));
      const q = near.filter((i) => !seen[i]); for (const i of q) seen[i] = 1;
      for (let k = 0; k < q.length; k++) for (const d of [1, -1, w, -w]) { const i = q[k] + d; if (!seen[i] && map.walkable(i % w, Math.floor(i / w))) { seen[i] = 1; q.push(i); } }
    }
    for (const d of own) assert.ok(seen[d.chart.y * w + d.chart.x] && map.reachable(d.chart.x, d.chart.y), d.id + ' ' + id);
  }
});

test('the place can be found by reading: from the landmark so many steps, in words', () => {
  const AT = { 北西: [0, 0], 北東: [1, 0], 南西: [0, 1], 南東: [1, 1] }, TO = { 北: [0, -1], 南: [0, 1], 西: [-1, 0], 東: [1, 0] };
  for (const d of CHARTS) {
    const map = mapOf(d.chart.map), m = /^(.+?)(?:から((?:[北南東西]へ\d+歩、?)+)|、)/.exec(d.desc);   // no step at all: 「…の角、廃車の陰」, never 「…の角から、」
    assert.ok(m, d.id + ' ' + d.desc);
    const corner = /^(.+)の(北西|北東|南西|南東)の角$/.exec(m[1]), spots = [];
    if (corner) for (const z of map.zones.filter((q) => q.name === corner[1])) { const [x, y, w, h] = z.rect, [a, b] = AT[corner[2]]; spots.push([x + a * (w - 1), y + b * (h - 1)]); }
    for (const e of [...(map.def.extracts || []), ...(map.def.switches || [])]) if (e.name === m[1]) { const [x, y, w = 1, h = 1] = e.rect || [e.x, e.y]; spots.push([Math.floor(x + w / 2), Math.floor(y + h / 2)]); }
    assert.ok(spots.length, d.id + ': no landmark ' + m[1]);
    let dx = 0, dy = 0;
    for (const [, k, n] of (m[2] || '').matchAll(/([北南東西])へ(\d+)歩/g)) { dx += TO[k][0] * n; dy += TO[k][1] * n; }
    assert.ok(spots.some(([x, y]) => x + dx === d.chart.x && y + dy === d.chart.y), d.id + ' ' + m[0]);
  }
});

test('the better the chest, the deeper it lies', () => {
  const mean = (l) => l.reduce((s, v) => s + v, 0) / l.length, tier = [], far = [];
  for (let r = 1; r <= 5; r++) {
    const own = CHARTS.filter((d) => d.chart.rank === r && d.chart.map !== 'atoll');
    tier.push(mean(own.map((d) => mapOf(d.chart.map).tierAt(d.chart.x, d.chart.y))));
    far.push(mean(own.map((d) => { const m = mapOf(d.chart.map), s = m.def.playerSpawns?.length ? m.def.playerSpawns : m.spawnTiles; return Math.min(...s.map((q) => Math.hypot((q.x ?? q[0]) - d.chart.x, (q.y ?? q[1]) - d.chart.y))); })));
  }
  assert.ok(tier[4] > tier[2] && tier[2] > tier[0], tier.map((v) => v.toFixed(2)).join(' '));
  assert.ok(tier[4] > 2.5 && tier[0] < 1.6);
  for (const d of CHARTS) assert.ok(d.chart.rank <= d.rarity + 2 && d.chart.rank >= d.rarity - 1, d.id);
});

test('on the map: what he carries first, three at once, of this map alone; the place is that of the chart, give or take a step', () => {
  let moved = 0;
  for (const { id } of Object.values(DESTINATIONS)) {
    const own = CHARTS.filter((d) => d.chart.map === id);
    for (let i = 0; i < own.length; i += 3) {
      const three = own.slice(i, i + 3), p = player(three.map((d) => d.id)), r = raid(p, id, { seed: 300 + i });
      assert.deepEqual(r.digs.map((g) => g.it.id).sort(), three.map((d) => d.id).sort());
      for (const g of r.digs) { const c = def(g.it).chart, off = Math.max(Math.abs(g.tx - c.x), Math.abs(g.ty - c.y)); if (off) moved++; assert.ok(off <= 3, g.it.id + ' ' + off); }
    }
  }
  assert.ok(moved < 20, moved + ' places had to give way');
  const p = player(CHARTS.slice(0, 5).map((d) => d.id)), worn = newItem(CHARTS[6].id);
  autoPlace(p.loadout.pockets, worn);
  const r = raid(p, CHARTS[0].chart.map);
  assert.equal(r.digs.length, 3); assert.equal(r.digs[0].it, worn);
  for (const o of [{ trial: true }, { party: 2, seat: 0 }]) assert.equal(raid(p, CHARTS[0].chart.map, o).digs.length, 0);
  // and the world of somebody with charts is the world of somebody without
  assert.equal(worldHash(raid(player(), 'port')), worldHash(raid(player([CHARTS[0].id]), 'port')));
});

test('digging: the prompt, the noise, a step breaks it off, the work stays; the chest opens, the chart is used up', () => {
  const d = CHARTS.find((c) => c.chart.rank === 3 && c.chart.map === 'port'), p = player([d.id, d.id]), it = p.stash.items.find((e) => e.it.id === d.id).it;
  const next = depart(p, { map: 'port' }), r = new Raid({ ...next, inv: p.loadout, profile: p }), me = r.player, heard = [];
  me.god = true; for (const a of r.actors) if (a !== me) a.dead = true;
  const g = r.digs.find((q) => q.it === it), off = on('dig', (e) => heard.push(e.phase));
  assert.equal(digTarget(r), null);
  me.x = g.x + 10; me.y = g.y; r.update(1 / 30, input);
  assert.equal(r.interactTarget?.type, 'dig'); assert.match(r.interactTarget.label, /^ここを掘る/);
  assert.ok(r.interact()); assert.ok(r.digging);
  let loud = 0; const make = r.emitNoise; r.emitNoise = function (x, y, n, k, s) { if (s === me && k === 'force') loud = Math.max(loud, n); return make.call(r, x, y, n, k, s); };
  for (let i = 0; i < 60; i++) r.update(1 / 30, input);
  assert.ok(loud > 400 && heard.includes('tick'));
  me.x += 20; r.update(1 / 30, input);
  assert.equal(r.digging, null); assert.equal(heard.at(-1), 'cancel'); assert.ok(g.share > .15 && g.share < .5, g.share);
  me.x -= 20; r.update(1 / 30, input); r.interact();
  let s = 0; while (!g.box && s < 20) { r.update(1 / 30, input); s += 1 / 30; }
  off();
  assert.ok(Math.abs(s + 2 - digTime(3)) < .4, s + 2 + ' s');
  assert.equal(heard.at(-1), 'done'); assert.ok(r.containers.includes(g.box)); assert.equal(g.box.kind, 'chest');
  assert.equal(r.looting?.obj, g.box, 'it is open before him');
  assert.deepEqual(g.box.grid.items.map((e) => e.it.id).sort(), chestOf(g.seed, 3, 'port', g.least).map((e) => e.id).sort());
  assert.ok(!p.stash.items.some((e) => e.it === it)); assert.equal(p.stash.items.filter((e) => e.it.id === d.id).length, 1, 'the other one is still there');
  assert.deepEqual(p.inRaid.dug.map((q) => q.u), [it.u]);
  // the raid does not count: the chart is his again. It counts: it is gone
  const q = JSON.parse(JSON.stringify(p)); assert.equal(recoverInterruptedRaid(q), 'restored'); assert.ok(q.stash.items.some((e) => e.it.u === it.u));
  r.end('extracted'); applyRaidResult(p, r.result);
  assert.equal(p.slips.dug, 1); assert.ok(!allItems([p.stash, p.loadout.pockets]).some((e) => e.u === it.u));
  assert.deepEqual(raid(p, 'port').digs.length, 1);
});

test('a chart he wears: gone with the dig, back with the kit when the raid does not count', () => {
  const d = CHARTS.find((c) => c.chart.rank === 1 && c.chart.map === 'refinery'), p = player(), it = newItem(d.id);
  assert.ok(autoPlace(p.loadout.pockets, it));
  const r = new Raid({ ...depart(p, { map: 'refinery' }), inv: p.loadout, profile: p }), g = r.digs[0];
  r.player.god = true; for (const a of r.actors) if (a !== r.player) a.dead = true;
  r.player.x = g.x; r.player.y = g.y; r.update(1 / 30, input); r.interact();
  for (let i = 0; i < 30 * 8 && !g.box; i++) r.update(1 / 30, input);
  assert.ok(g.box && !allItems([p.loadout.pockets]).includes(it)); assert.equal(p.inRaid.dug, undefined);
  assert.equal(recoverInterruptedRaid(p), 'restored');
  assert.equal(allItems([p.loadout.pockets, p.stash]).filter((e) => e.u === it.u).length, 1);
});

test('the chest: worth what its rank promises, mostly curios, seldom something great; it always fits', () => {
  for (let rank = 1; rank <= 6; rank++) {
    const n = 500; let sum = 0, up = 0, cards = 0, things = 0;
    for (let i = 0; i < n; i++) {
      const l = chestOf(rank * 10007 + i * 7919, rank, 'port'), grid = { w: CHEST_GRID[0], h: CHEST_GRID[1], k: 'loot', items: [] };
      sum += hoardWorth(l); things += l.length;
      for (const e of l) { const o = ITEMS[e.id]; assert.ok(autoPlace(grid, newItem(e.id, { n: e.n })), e.id); if (o.rarity > rank) up++; if (o.slip === 'card') cards++; assert.ok(!o.issue && o.rarity < 7 && (!o.map || o.map === 'port')); }
    }
    const [worth, chance] = CHEST[rank];
    assert.ok(sum / n > worth * .8 && sum / n < worth * 1.7, 'rank ' + rank + ': ' + Math.round(sum / n) + ' for ' + worth);
    let dear = 0; for (let i = 0; i < 100; i++) dear += hoardWorth(chestOf(i * 7919, rank, 'port', worth * 3)) / 100;
    assert.ok(dear > worth * 2.2, 'a dear chart leads to more than it would sell for');
    assert.ok(things / n > 1.5 && cards / n > .05 && cards / n < .3, rank + ' ' + things / n + ' ' + cards / n);
  }
});

test('where the slips lie: some in every raid, the same for everybody who plays together, and never twice as many', () => {
  const kinds = (r) => { const o = { page: 0, card: 0, chart: 0, casket: 0 }; for (const c of r.containers) for (const { it } of c.grid.items) { const d = ITEMS[it.id], k = d.casket ? 'casket' : d.slip; if (k in o) o[k]++; } return o; };
  const sum = { page: 0, card: 0, chart: 0, casket: 0 }, n = 24;
  for (let i = 0; i < n; i++) { const o = kinds(raid(player(), ['port', 'refinery', 'shipyard', 'cape'][i % 4], { seed: 50 + i })); for (const k in sum) sum[k] += o[k] / n; }
  if (process.env.SHOW) console.log(sum);
  for (const k in sum) assert.ok(sum[k] > 2 && sum[k] < 22, k + ' ' + sum[k].toFixed(1));
  // two people of one raid: one has read half the diary, the other nothing
  const a = player(), b = player(); a.slips.read = Array.from({ length: 30 }, (_, i) => i + 1);
  const list = (r) => r.containers.map((c) => c.grid.items.map((e) => e.it.id + ':' + (e.it.n || 1)).join());
  const A = raid(a, 'port', { party: 2, seat: 0 }), B = raid(b, 'port', { party: 2, seat: 1 });
  assert.equal(worldHash(A), worldHash(B)); assert.deepEqual(list(A), list(B));
  // alone he finds what he has not read
  let fresh = 0, all = 0;
  for (let i = 0; i < 24; i++) for (const c of raid(a, 'port', { seed: 700 + i }).containers) for (const { it } of c.grid.items) if (def(it).slip === 'page') { all++; if (!a.slips.read.includes(def(it).page)) fresh++; }
  assert.ok(fresh / all > .75, fresh + ' of ' + all);
  // a second round puts hardly anything on top
  const r = raid(b, 'port', { seed: 9 }), one = kinds(r); leaveSlips(r, 9); const two = kinds(r);
  for (const k in one) if (one[k] > 7) assert.ok(two[k] <= one[k] * 1.6, k + ' ' + one[k] + ' → ' + two[k]);
  assert.ok(Object.values(SLIP_RATE).every((v) => v > 0 && v < .1));
});

test('with others the slips lie in the same places on every page, whatever rumour somebody follows and whatever he has read', () => {
  const rare = Object.values(ITEMS).filter((d) => d.rarity === 6 && !d.map && !d.story && !d.slip && d.w * d.h > 5).map((d) => d.id);
  for (const [map, seed] of [['cape', 526], ['port', 11], ['shipyard', 91], ['refinery', 7]]) {
    const pages = [0, 1, 2].map((seat) => {
      const p = player(['tc_p01', 'fc_wall1']);
      if (seat) p.rumor = { id: rare[seat * 3], map, lock: LOCKS[map].filter((l) => l[3] >= 2)[seat - 1][0], until: 99 };
      p.slips.read = Array.from({ length: seat * 25 }, (_, i) => i + 1);
      return raid(p, map, { seed, party: 3, seat, cardSeed: seed + seat });
    });
    assert.equal(new Set(pages.map(worldHash)).size, 1, map);
    assert.ok(pages[0].containers.some((c) => c.grid.items.some((e) => def(e.it).slip)), map + ': there are some');
    assert.ok(pages.every((r) => !r.card && !r.digs.length));
  }
});

test('the fifth rank lies in the red districts and behind locks only, and seldom; a chief seldom has one of them about him, one and no more', () => {
  const fifth = (it) => { const d = ITEMS[it.id]; return (d.slip || d.casket) && d.rarity === 5; };
  let chiefs = 0, had = 0, lie = 0;
  for (const map of ['port', 'refinery', 'shipyard', 'cape']) for (let seed = 1; seed <= 25; seed++) {
    const r = raid(player(), map, { seed });
    for (const c of r.containers) for (const { it } of c.grid.items) if (fifth(it)) { lie++; assert.ok(c.tier === 3 || c.lock, map + ' ' + seed + ' ' + it.id); }
    for (const a of r.actors) if (a.faction === 'boss') {
      const l = [...a.inv.pockets.items.map((e) => e.it), ...a.inv.carry].filter(fifth);
      assert.ok(l.length < 2); chiefs++; had += l.length;
    }
  }
  assert.ok(had / chiefs > .15 && had / chiefs < .45, had + ' of ' + chiefs);
  assert.ok(lie > 0 && lie < 100, lie + ' in the boxes of 100 raids');
});

test('a full box takes its slip all the same', () => {
  const r = raid(player(), 'port', { seed: 5 });
  for (const c of r.containers) { c.grid.items = []; while (autoPlace(c.grid, newItem('g_silver'))) { /* to the brim */ } }
  const before = r.containers.map((c) => c.grid.items.length);
  leaveSlips(r, 5);
  const got = r.containers.filter((c, i) => c.grid.items.length > before[i]);
  assert.ok(got.length > 5, String(got.length));
  for (const c of got) for (const e of c.grid.items) assert.ok(e.x + (e.it.r ? def(e.it).h : def(e.it).w) <= c.grid.w && e.y + (e.it.r ? def(e.it).w : def(e.it).h) <= c.grid.h);
});
