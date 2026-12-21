// Search progress belongs to the container, not to the open inventory screen.
import { TILE } from '../config.js';

export function searchable(id, kind, name, tx, ty, grid, tier) {
  return {
    id, kind, name, tx, ty, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, grid, tier,
    searched: grid.items.length === 0, revealed: 0, total: grid.items.length, opened: false, searchT: 0,
    orig: new Set(grid.items.map((e) => e.it.u)), seen: new Set(),
  };
}
