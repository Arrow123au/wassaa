// js/world/ways.js: how far it is on foot to a way out, and where to go first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE as T } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import { MAPS } from '../js/data/maps.js';
import { Raid } from '../js/raid/raid.js';
import { newProfile } from '../js/game/profile.js';
import { GameMap } from '../js/world/map.js';
import { findPath, smoothPath } from '../js/world/path.js';
import { firstLeg, onFoot, renewWay } from '../js/world/ways.js';

const R = 12, exits = (def) => def.extracts.map((e) => ({ id: e.id, name: e.name, x: e.rect[0] * T, y: e.rect[1] * T, w: e.rect[2] * T, h: e.rect[3] * T }));
const mid = (e) => [e.x + e.w / 2, e.y + e.h / 2];
/** The way the enemies would go, in px. */
function walked(map, x, y, e) {
  const raw = findPath(map, x, y, ...mid(e), { tile: T, snap: 2, maxNodes: map.w * map.h });
  if (!raw) return NaN;
  let l = 0;
  for (const p = smoothPath(map, raw, R, T, x, y); p.length; [x, y] = p.splice(0, 2)) l += Math.hypot(p[0] - x, p[1] - y);
  return l;
}
/** Somewhere on the ground the people get to. */
function somewhere(map, rng) {
  for (;;) {
    const tx = rng.int(0, map.w - 1), ty = rng.int(0, map.h - 1);
    if (map.reachable(tx, ty)) return [tx * T + rng.range(R, T - R), ty * T + rng.range(R, T - R)];
  }
}

test('from everywhere to every way out it is as far as one walks', () => {
  for (const def of Object.values(MAPS)) {
    const map = new GameMap(def), rng = makeRng(11);
    for (const e of exits(def)) {
      for (let i = 0; i < 25; i++) {
        const [x, y] = somewhere(map, rng), way = walked(map, x, y, e), foot = onFoot(map, e, x, y);
        // the pulled string goes round every corner at arm's length: it is the longer one, but not by much
        assert.ok(foot > 0.9 * way - T && foot < 1.05 * way + 2 * T, def.name + ', from ' + [x / T, y / T].map(Math.floor) + ' to ' + e.name + ': ' + Math.round(foot / T) + ' m, walked ' + Math.round(way / T));
        assert.ok(foot > Math.hypot(mid(e)[0] - x, mid(e)[1] - y) - T, 'and never less than as the crow flies');
      }
    }
  }
});

test('whoever follows the arrow gets there, and does not walk farther than it said', () => {
  for (const def of Object.values(MAPS)) {
    const map = new GameMap(def), rng = makeRng(5);
    for (const e of exits(def)) {
      let [x, y] = somewhere(map, rng), gone = 0;
      const from = [x / T, y / T].map(Math.floor), said = onFoot(map, e, x, y), inside = () => x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h;
      for (let i = 0; i < 9000 && !inside(); i++) {                    // 4 px a step, as in a frame; he looks at the arrow anew every time
        const [ax, ay] = firstLeg(map, e, x, y, R), d = Math.hypot(ax - x, ay - y) || 1, k = Math.min(4, d) / d, to = map.moveCircle(x, y, R, (ax - x) * k, (ay - y) * k);
        gone += Math.hypot(to.x - x, to.y - y);
        ({ x, y } = to);
      }
      assert.ok(inside(), def.name + ', from ' + from + ' to ' + e.name + ': he is stuck at ' + [x / T, y / T].map((v) => v.toFixed(1)));
      assert.ok(gone < 1.12 * said + 2 * T, def.name + ', from ' + from + ' to ' + e.name + ': it said ' + Math.round(said / T) + ' m, he walked ' + Math.round(gone / T));
    }
  }
});

test('a ferry across the water is not near', () => {
  const map = new GameMap(MAPS.port), at = (id) => exits(MAPS.port).find((e) => e.id === id), m = (id, x, y) => Math.round(onFoot(map, at(id), (x + 0.5) * T, (y + 0.5) * T) / T);
  // on the quay in the south the old ferry lies 12 m away, on the other side; on foot it is the farther one
  const [x, y] = [56, 98], [cx, cy] = mid(at('pier'));
  assert.ok(Math.hypot(cx / T - x - 0.5, cy / T - y - 0.5) < 15);
  assert.ok(m('pier', x, y) > 70, 'pier ' + m('pier', x, y));
  assert.ok(m('outer_ferry', 41, 142) < m('pier', 41, 142), 'from the houses of the sailors the ferry of the open sea is the nearer one');
});

test('a door that opens shortens the way behind it, one field with every call', () => {
  const rows = ['##########', "#'''#''''#", "#'''D''''#", "#'''#''''#", '##########'], map = new GameMap({ id: 't', name: 't', rows, zones: [], doors: [{ x: 4, y: 2 }] });
  const places = [{ x: 7 * T, y: 2 * T, w: T, h: T }, { x: 1 * T, y: 2 * T, w: T, h: T }], from = (n) => onFoot(map, places[n], ...(n ? [8.5 * T, 2.5 * T] : [1.5 * T, 2.5 * T]));
  assert.ok(Number.isNaN(from(0)) && Number.isNaN(from(1)), 'nobody gets through');
  assert.equal(firstLeg(map, places[0], 1.5 * T, 2.5 * T, R), null);
  assert.ok(map.setDoorOpen(4, 2));
  renewWay(map, places);
  assert.deepEqual([from(0) / T, from(1)], [6, NaN]);
  renewWay(map, places);
  assert.deepEqual([from(0) / T, from(1) / T], [6, 7]);
  assert.deepEqual(firstLeg(map, places[0], 1.5 * T, 2.5 * T, R), [7.5 * T, 2.5 * T], 'straight on');
});

test('past the crate that has come down the arrow leads on', () => {
  const wall = '#'.repeat(14), row = '#' + "'".repeat(12) + '#', map = new GameMap({ id: 't', name: 't', rows: [wall, row, row, row, wall], zones: [], doors: [] });
  const place = { x: 12 * T, y: 2 * T, w: T, h: T }, was = onFoot(map, place, 1.5 * T, 2.5 * T);
  map.tiles[2 * map.w + 6] = 'v'.charCodeAt(0); map.version++;                       // what js/raid/supply.js does
  renewWay(map, [place]);
  assert.equal(onFoot(map, place, 1.5 * T, 2.5 * T), was, 'nothing is worked out anew');
  let [x, y] = [1.5 * T, 2.5 * T];
  for (let i = 0; i < 400 && x < 12 * T; i++) {
    const [ax, ay] = firstLeg(map, place, x, y, R), d = Math.hypot(ax - x, ay - y) || 1, to = map.moveCircle(x, y, R, 4 * (ax - x) / d, 4 * (ay - y) / d);
    ({ x, y } = to);
  }
  assert.ok(x >= 12 * T, 'he stands at ' + [x / T, y / T]);
});

test('the list of the ways out tells how far each is on foot, and in which direction it lies', () => {
  const p = newProfile();
  p.flags.map = 'port';
  const raid = new Raid({ mapDef: 'port', inv: p.loadout, profile: p, seed: 9 }), { map, player } = raid, list = () => raid.extractInfo();
  Object.assign(player, { x: 41.5 * T, y: 142.5 * T });
  const by = Object.fromEntries(list().map((e) => [e.id, e]));
  assert.ok(by.outer_ferry.dist < by.pier.dist, JSON.stringify([by.outer_ferry.dist / T, by.pier.dist / T]));
  for (const e of list()) {
    assert.equal(e.dist, onFoot(map, e.ex, player.x, player.y));
    assert.equal(e.ang, Math.atan2(e.ex.y + e.ex.h / 2 - player.y, e.ex.x + e.ex.w / 2 - player.x));
  }
  // where no way leads there it is as far as the crow flies
  Object.assign(player, { x: -50, y: -50 });
  for (const e of list()) assert.equal(e.dist, Math.hypot(e.ex.x + e.ex.w / 2 + 50, e.ex.y + e.ex.h / 2 + 50));
});
