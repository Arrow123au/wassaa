// A vehicle with water around it is a boat at its mooring (the ferry of the port); every other one stays a wreck on its wheels.
import test from 'node:test';
import assert from 'node:assert/strict';
import { paintTiles } from '../js/render/sprites.js';
import { GameMap } from '../js/world/map.js';
import { drawBoat, drawTrain } from '../js/render/port.js';
import { drawCarrier, drawRaft } from '../js/render/shipyard.js';
import port from '../js/data/map_port.js';
import refinery from '../js/data/map_refinery.js';
import shipyard from '../js/data/map_shipyard.js';
import cape from '../js/data/map_cape.js';

/** What a piece of a map is painted with: every colour that was filled or stroked. */
function colours(map, x, y, w, h) {
  const used = new Set(), state = { fillStyle: '', strokeStyle: '' };
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get: (_, k) => k in state ? state[k] : k === 'fill' || k === 'fillRect' ? () => used.add(state.fillStyle) : k === 'stroke' ? () => used.add(state.strokeStyle)
      : k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => grad : () => undefined,
    set: (_, k, v) => { state[k] = v; return true; },
  });
  paintTiles(ctx, map, x, y, w, h);
  return used;
}
const RING = '#e8e4d8', OAR = '#a8925f', WATER = '#0a2528';                  // lifebuoy of the long boats, oars of the short ones

test('the ferry and the rowing boats of the port lie on the water', () => {
  const map = new GameMap(port);
  const ferry = colours(map, 60, 84, 2, 4); assert.ok(ferry.has(RING) && ferry.has(WATER));
  for (const [x, y] of [[14, 80], [8, 81], [87, 82]]) { const c = colours(map, x, y, 2, 3); assert.ok(c.has(OAR) && c.has(WATER), x + ',' + y); }
});

test('and what stands on the ground has wheels, on every map', () => {
  for (const data of [port, refinery, shipyard, cape]) {
    const map = new GameMap(data); let seen = 0;
    for (let y = 1; y < map.h - 1; y++) for (let x = 1; x < map.w - 1; x++) {
      if (data.rows[y][x] !== 'v' || data.rows[y - 1][x] === 'v' || data.rows[y][x - 1] === 'v') continue;
      let h = 1, w = 1; while (data.rows[y + h]?.[x] === 'v') h++; while (data.rows[y][x + w] === 'v') w++;
      let wet = 0; for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (data.rows[j]?.[i] === '~') wet++;
      if (wet) continue;
      const c = colours(map, x, y, w, h); assert.ok(!c.has(RING) && !c.has(OAR) && !c.has(WATER), data.id + ' ' + x + ',' + y); seen++;
    }
    assert.ok(seen > 0, data.id);
  }
});

test('the barge of the port comes in from the sea when its panel is on, and the boat of the red lighthouse is there only when it runs', () => {
  const T = 32, exit = (id, more) => { const [x, y, w, h] = port.extracts.find((e) => e.id === id).rect; return { id, x: x * T, y: y * T, w: w * T, h: h * T, ...more }; };
  /** Where the vessel lies, or null: the first place it is moved to that is not a turn of its own parts. */
  const lies = (ex, t) => {
    const moves = [], grad = { addColorStop() {} };
    const ctx = new Proxy({}, { get: (_, k) => (k === 'translate' ? (x, y) => moves.push([x, y]) : String(k).startsWith('create') ? () => grad : () => undefined), set: () => true });
    drawBoat(ctx, ex, t, T, () => true); return moves[0] || null;
  };
  const water = ([x, y]) => port.rows[Math.floor(y / T)]?.[Math.floor(x / T)] === '~';
  assert.equal(lies(exit('power_barge', { openAt: null }), 30), null);
  const far = lies(exit('power_barge', { openAt: 90 }), 60), near = lies(exit('power_barge', { openAt: 90 }), 88), there = lies(exit('power_barge', { openAt: 90 }), 95);
  assert.ok(far[0] > near[0] && near[0] > there[0] && far[0] > port.rows[0].length * T, 'from the open sea');
  assert.ok(water(there) && Math.abs(there[0] - exit('power_barge').x - 80) < 4, 'moored beside its way out');
  assert.equal(lies(exit('redlight_boat', { open: false }), 5), null);
  assert.ok(water(lies(exit('redlight_boat', { open: true }), 5)));
  for (const id of ['pier', 'outer_ferry', 'train']) assert.equal(lies(exit(id, { open: true, openAt: 1 }), 5), null, id);
});

/** Every rectangle a painter fills, in world px: [x, y, w, h]. */
function boxes(draw) {
  const all = [], stack = []; let at = [0, 0];
  const ctx = new Proxy({}, {
    get: (_, k) => k === 'translate' ? (x, y) => { at = [at[0] + x, at[1] + y]; } : k === 'save' ? () => stack.push(at) : k === 'restore' ? () => { at = stack.pop(); }
      : k === 'fillRect' ? (x, y, w, h) => all.push([at[0] + x, at[1] + y, w, h]) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : () => undefined,
    set: () => true,
  });
  draw(ctx); return all;
}

test('the truck of the shipyard waits outside a shut gate, backs in once the bridge has signalled, and stops with its ramp in the way out', () => {
  const T = 32, [x, y, w, h] = shipyard.extracts.find((e) => e.id === 'carrier').rect, ex = { id: 'carrier', x: x * T, y: y * T, w: w * T, h: h * T };
  const drawn = (openAt, t) => boxes((g) => drawCarrier(g, { ...ex, openAt }, t, T, () => true)), east = (r) => Math.max(...r.map((b) => b[0] + b[2])), west = (r) => Math.min(...r.map((b) => b[0]));
  assert.equal(x, 1); assert.ok(shipyard.rows.slice(y, y + h).every((r) => r[0] === '#'), 'the gate is in the wall on the west side');
  const shut = drawn(null, 100);
  assert.ok(west(shut) >= -4 && east(shut) <= T + 8, 'nothing but the gate');
  assert.deepEqual(drawn(155, 100), shut, 'the same picture until the truck is near');
  const tail = [5, 4, 3, 2, 1, 0].map((left) => east(drawn(155, 155 - left).filter((b) => b[3] === 98)));        // the end of its deck
  assert.ok(tail[0] < 0 && tail.every((v, i) => !i || v > tail[i - 1]), 'from outside, nearer every second: ' + tail);
  const there = drawn(155, 155.5);
  assert.ok(east(there) > ex.x + 2 * T && east(there) < ex.x + ex.w - 8, 'its ramp ends on the way out');
  assert.ok(west(there) < -4 * T, 'its cab stands outside the wall');
  assert.deepEqual(there, drawn(155, 170), 'and it stays there');
  /** The leaf of the gate: the only thing 13 px wide and as long as the gateway. */
  const leaf = (r) => r.find((b) => b[2] === 13 && b[3] === 118), gap = ex.y + ex.h / 2;
  assert.ok(leaf(shut)[1] < gap - 55 && leaf(shut)[1] + 118 > gap + 55, 'shut');
  assert.ok(leaf(there)[1] + 118 <= gap - 48, 'out of its way');
  assert.equal(boxes((g) => drawCarrier(g, { ...ex, openAt: 5 }, 9, T, () => false)).length, 0, 'out of sight');
});

test('the raft of the shipyard lies on the water beside its landing, and only on the days it runs', () => {
  const T = 32, [x, y, w, h] = shipyard.extracts.find((e) => e.id === 'timber_raft').rect, ex = { id: 'timber_raft', x: x * T, y: y * T, w: w * T, h: h * T };
  const drawn = (open, t) => boxes((g) => drawRaft(g, { ...ex, open }, t, T, () => true));
  assert.equal(drawn(false, 5).length, 0);
  const raft = drawn(true, 5); assert.ok(raft.length > 10);
  for (const [i, j, a, b] of raft) for (const [u, v] of [[i + 2, j + 2], [i + a - 2, j + b - 2]]) assert.equal(shipyard.rows[Math.floor(v / T)][Math.floor(u / T)], '~', (u / T).toFixed(1) + ',' + (v / T).toFixed(1));
  assert.ok(Math.min(...raft.map((b) => b[0])) - (ex.x + ex.w) < 8, 'one step from the landing');
});

test('the freight train of the port: nothing before its panel is on; then the door of the waiting box car slides open, and the plank reaches the platform', () => {
  const T = 32, [x, y, w, h] = port.extracts.find((e) => e.id === 'train').rect, ex = { id: 'train', x: x * T, y: y * T, w: w * T, h: h * T }, side = (x - 1) * T, mid = ex.y + ex.h / 2;
  const drawn = (openAt, t) => boxes((g) => drawTrain(g, { ...ex, openAt }, t, T, () => true));
  assert.equal(drawn(null, 50).length, 0);
  for (let j = y; j < y + h; j++) { assert.equal(port.rows[j][x - 2], 'H', 'a box car stands beside the platform, row ' + j); assert.notEqual(port.rows[j][x - 1], 'H'); }
  /** The door: the only thing 7 px wide on the side of the car. */
  const door = (r) => r.find((b) => b[2] === 7 && Math.abs(b[0] - side) < 8), plank = (r) => r.filter((b) => b[2] > T && b[3] > 40);
  const shut = drawn(100, 60), half = drawn(100, 98), there = drawn(100, 100.5);
  assert.ok(Math.abs(door(shut)[1] + door(shut)[3] / 2 - mid) < 1, 'shut');
  assert.ok(door(half)[1] > door(shut)[1] + 20 && door(there)[1] > door(half)[1] + 20, 'it slides aside in the last seconds');
  assert.ok(door(there)[1] >= mid + 24, 'and leaves the way free');
  assert.equal(plank(shut).length + plank(half).length, 0);
  assert.ok(plank(there).some((b) => b[0] < side && b[0] + b[2] > ex.x && b[1] > ex.y && b[1] + b[3] < ex.y + ex.h), 'from the car to the way out');
  assert.equal(boxes((g) => drawTrain(g, { ...ex, openAt: 5 }, 9, T, () => false)).length, 0, 'out of sight');
});
