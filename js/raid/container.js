// Extra containers placed at run time (the radio case and the supply crate) and the search state every container shares.
import { TILE } from '../config.js';

const STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** Search progress belongs to the container, not to the open inventory screen. */
export function searchable(id, kind, name, tx, ty, grid, tier) {
  return {
    id, kind, name, tx, ty, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, grid, tier,
    searched: grid.items.length === 0, revealed: 0, total: grid.items.length, opened: false, searchT: 0,
    orig: new Set(grid.items.map((e) => e.it.u)), seen: new Set(),
  };
}

/**
 * Tiles an extra container must not stand on: everything within `margin` tiles of loot, switches, locked doors,
 * exits and the `extra` objects ({ x, y } in world px), so that no two prompts ever share a spot.
 */
export function reservedTiles(raid, margin = 1, extra = []) {
  const { map } = raid;
  const reserved = new Uint8Array(map.w * map.h);
  const block = (tx, ty, w = 1, h = 1) => {
    for (let y = ty - margin; y < ty + h + margin; y++) for (let x = tx - margin; x < tx + w + margin; x++) {
      if (map.inBounds(x, y)) reserved[y * map.w + x] = 1;
    }
  };
  for (const o of [...raid.containers, ...map.doors]) block(o.tx, o.ty);
  for (const o of [...raid.ground, ...raid.switches, ...extra]) block(Math.floor(o.x / TILE), Math.floor(o.y / TILE));
  for (const ex of raid.extracts) block(...ex.rect);
  return reserved;
}

/**
 * Spots in a band of walking distances (steps) from `origin`, not of straight-line distances across water or vault
 * walls, and only in the component of that point, even on maps with multiple islands. Every spot has at least three
 * free sides; `fits(tx, ty, x, y)` adds the rules of the encounter.
 */
export function walkingSites(raid, origin, min, max, reserved, fits) {
  const { map } = raid;
  const w = map.w, start = Math.floor(origin.y / TILE) * w + Math.floor(origin.x / TILE);
  const seen = new Uint8Array(w * map.h);
  const queue = [start], sites = [];
  seen[start] = 1;
  for (let d = 0, i = 0; d <= max && i < queue.length; d++) {
    const end = queue.length;
    for (; i < end; i++) {
      const id = queue[i], tx = id % w, ty = (id - tx) / w;
      let open = 0;
      for (const [dx, dy] of STEPS) {
        const nx = tx + dx, ny = ty + dy;
        if (!map.walkable(nx, ny)) continue;
        open++;
        const key = ny * w + nx;
        if (seen[key] || d === max) continue;
        seen[key] = 1;
        queue.push(key);
      }
      if (d < min || open < 3 || reserved[id]) continue;
      const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
      if (fits(tx, ty, x, y)) sites.push({ tx, ty, x, y });
    }
  }
  return sites;
}
