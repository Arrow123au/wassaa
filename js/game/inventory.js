// Grid inventory logic (pure, core). Grid = { w, h, k?, items: [{ it, x, y }] }
// k (grid kind) is one of 'stash' | 'pockets' | 'pouch' | 'rig' | 'bp' | 'loot' | 'ground'.
import { def, itemSize } from './itemutil.js';

export function makeGrid(w, h, k = 'loot') { return { w, h, k, items: [] }; }

const NESTING_KINDS = { pockets: 1, pouch: 1, rig: 1, bp: 1 };

/** Footprint for an explicit rotation (0/1). */
export function sizeFor(it, rot) {
  const d = def(it);
  return rot ? [d.h, d.w] : [d.w, d.h];
}

/**
 * Gear the safe pouch never takes: main weapons (slot 'primary') and body armor. The pouch keeps a few valuables,
 * meds, ammo or a sidearm through a death; a bigger pouch (隠れ家 金庫) must not make a whole kit death-proof.
 */
export function pouchRefuses(it) {
  const d = def(it);
  return d.type === 'armor' || (d.type === 'weapon' && d.slot === 'primary');
}

/**
 * Can `it` legally go into grid kind `k` at all (ignoring space)? Gates new placements only: an item already in a
 * grid stays there (e.g. gear put into the pouch before pouchRefuses existed).
 */
export function allowedIn(grid, it) {
  if (!grid || !it) return false;
  if (it.g && it.g === grid) return false;                          // into itself
  if (it.g && it.g.items.length && NESTING_KINDS[grid.k]) return false; // filled bag into a carried grid
  if (it.g && (grid.k === 'rig' || grid.k === 'pockets' || grid.k === 'pouch')) return false; // bags only in bags/stash/loot
  if (it.g && containsGrid(it, grid)) return false;                  // into a grid nested inside it
  if (grid.k === 'pouch' && pouchRefuses(it)) return false;          // no main weapon / body armor in the safe pouch
  return true;
}

function containsGrid(it, grid) {
  if (!it.g) return false;
  if (it.g === grid) return true;
  for (const e of it.g.items) if (containsGrid(e.it, grid)) return true;
  return false;
}

/**
 * Check placement of `it` at x,y with rotation rot (defaults to the item's current rotation).
 * `ignore` = item to ignore when testing overlap (the item being moved within the same grid).
 */
export function canPlace(grid, it, x, y, ignore = null, rot = it && it.r ? 1 : 0) {
  if (!allowedIn(grid, it)) return false;
  const [w, h] = sizeFor(it, rot);
  if (x < 0 || y < 0 || x + w > grid.w || y + h > grid.h) return false;
  for (const e of grid.items) {
    if (e.it === ignore || e.it === it) continue;
    const [ew, eh] = itemSize(e.it);
    if (x < e.x + ew && x + w > e.x && y < e.y + eh && y + h > e.y) return false;
  }
  return true;
}

/** Place without checks (call canPlace first). Sets rotation. */
export function place(grid, it, x, y, rot = it.r ? 1 : 0) {
  if (rot) it.r = 1; else delete it.r;
  grid.items.push({ it, x, y });
  return true;
}

/** Remove an item instance from a grid. Returns the removed entry or null. */
export function removeItem(grid, it) {
  if (!grid) return null;
  const i = grid.items.findIndex((e) => e.it === it);
  if (i < 0) return null;
  return grid.items.splice(i, 1)[0];
}

export function entryOf(grid, it) { return grid ? grid.items.find((e) => e.it === it) || null : null; }

/** Item entry covering cell (x,y) or null. */
export function cellOwner(grid, x, y) {
  for (const e of grid.items) {
    const [w, h] = itemSize(e.it);
    if (x >= e.x && x < e.x + w && y >= e.y && y < e.y + h) return e;
  }
  return null;
}

/** Find free space for it; tries the current rotation first, then the other. Returns {x,y,r} or null. */
export function findSpace(grid, it) {
  if (!allowedIn(grid, it)) return null;
  const d = def(it);
  const rots = d.w === d.h ? [it.r ? 1 : 0] : (it.r ? [1, 0] : [0, 1]);
  for (const r of rots) {
    const [w, h] = sizeFor(it, r);
    for (let y = 0; y + h <= grid.h; y++) {
      for (let x = 0; x + w <= grid.w; x++) {
        if (canPlace(grid, it, x, y, null, r)) return { x, y, r };
      }
    }
  }
  return null;
}

/** Merge src stack into target stack (same id). Returns leftover count in src (src.n updated). */
export function mergeStack(target, src) {
  const d = def(target);
  if (!d.stack || target.id !== src.id || target === src) return src.n || 1;
  const room = d.stack - (target.n || 1);
  const mv = Math.max(0, Math.min(room, src.n || 1));
  target.n = (target.n || 1) + mv;
  src.n = (src.n || 1) - mv;
  return src.n;
}

/**
 * Put it into grid: first top up existing stacks of the same id, then find free space.
 * Returns true when the item is fully stored (it may have been merged away entirely).
 */
export function autoPlace(grid, it) {
  if (!grid || !it) return false;
  const d = def(it);
  if (d.stack) {
    for (const e of grid.items) {
      if (e.it.id === it.id && (e.it.n || 1) < d.stack) {
        if (mergeStack(e.it, it) <= 0) return true;
      }
    }
  }
  const s = findSpace(grid, it);
  if (!s) return false;
  place(grid, it, s.x, s.y, s.r);
  return true;
}

/** Try grids in order. Returns the grid it went into, or null. */
export function autoPlaceAny(grids, it) {
  for (const g of grids) if (g && autoPlace(g, it)) return g;
  return null;
}

/** Split n units off a stack into a new instance (caller places it). */
export function splitStack(it, n, makeItem) {
  const have = it.n || 1;
  if (n <= 0 || n >= have) return null;
  it.n = have - n;
  return makeItem(it.id, { n, issued: !!it.issued });
}

/** Count units of item id across grids (recursing into bags). */
export function countItem(grids, id) {
  let c = 0;
  const walk = (g) => { for (const e of g.items) { if (e.it.id === id) c += e.it.n || 1; if (e.it.g) walk(e.it.g); } };
  for (const g of grids) if (g) walk(g);
  return c;
}

/** Remove n units of id across grids (recursing). Returns how many were removed. */
export function takeItems(grids, id, n) {
  let left = n;
  const walk = (g) => {
    for (let i = g.items.length - 1; i >= 0 && left > 0; i--) {
      const e = g.items[i];
      if (e.it.g) walk(e.it.g);
      if (left <= 0) break;
      if (e.it.id !== id) continue;
      const have = e.it.n || 1;
      if (have <= left) { left -= have; g.items.splice(i, 1); }
      else { e.it.n = have - left; left = 0; }
    }
  };
  for (const g of grids) if (g && left > 0) walk(g);
  return n - left;
}

/** Find the first item matching pred across grids (recursing). Returns { grid, entry } or null. */
export function findItem(grids, pred) {
  for (const g of grids) {
    if (!g) continue;
    for (const e of g.items) {
      if (pred(e.it)) return { grid: g, entry: e };
      if (e.it.g) { const r = findItem([e.it.g], pred); if (r) return r; }
    }
  }
  return null;
}

/** All item instances in grids (flat, recursing into bags). */
export function allItems(grids, out = []) {
  for (const g of grids) {
    if (!g) continue;
    for (const e of g.items) { out.push(e.it); if (e.it.g) allItems([e.it.g], out); }
  }
  return out;
}

/** Re-pack a grid: largest items first, keeps stacks. Returns items that no longer fit (should be none). */
export function sortGrid(grid) {
  const items = grid.items.map((e) => e.it);
  grid.items = [];
  items.sort((a, b) => {
    const da = def(a), db = def(b);
    const order = { weapon: 0, armor: 1, helmet: 2, backpack: 3, rig: 4, med: 5, ammo: 6, valuable: 7, key: 8, junk: 9 };
    return (order[da.type] ?? 9) - (order[db.type] ?? 9) || db.w * db.h - da.w * da.h || (da.id < db.id ? -1 : 1);
  });
  const rest = [];
  for (const it of items) { delete it.r; if (!autoPlace(grid, it)) rest.push(it); }
  return rest;
}

/** Total used cells (for fill meters). */
export function usedCells(grid) {
  let c = 0;
  for (const e of grid.items) { const [w, h] = itemSize(e.it); c += w * h; }
  return c;
}
