// A vehicle with water around it is a boat at its mooring (the ferry of the port); every other one stays a wreck on its wheels.
import test from 'node:test';
import assert from 'node:assert/strict';
import { paintTiles } from '../js/render/sprites.js';
import { GameMap } from '../js/world/map.js';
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
