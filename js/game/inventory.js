// Grid inventory logic (pure, core). Grid = { w, h, k?, items: [{ it, x, y }] }
// k (grid kind) is one of 'stash' | 'pockets' | 'pouch' | 'rig' | 'bp' | 'loot' | 'ground'.
import { def, itemSize, newItem, issuedRounds } from './itemutil.js';
import { acceptsKit, fieldPouch, fromMag, insidePouch, loading, splitFrom } from './pouch.js';

export function makeGrid(w, h, k = 'loot') { return { w, h, k, items: [] }; }

const NESTING_KINDS = { pockets: 1, pouch: 1, rig: 1, bp: 1 };

/** Footprint for an explicit rotation (0/1). */
export function sizeFor(it, rot) {
  const d = def(it);
  return rot ? [d.h, d.w] : [d.w, d.h];
}

/**
 * Gear the safe pouch never takes: atoll relics, main weapons (slot 'primary') and body armor. The pouch keeps a few valuables,
 * meds, ammo or a sidearm through a death; a bigger pouch (隠れ家 金庫) must not make a whole kit death-proof.
 */
export function pouchRefuses(it) {
  const d = def(it);
  if (d.parcel) return d.parcel.some(({ id }) => def(id).grid || pouchRefuses(id));
  return d.rarity >= 7 || d.type === 'armor' || (d.type === 'rig' && d.tier > 0) || (d.type === 'weapon' && d.slot === 'primary');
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
  if (grid.k === 'pouch' && (pouchRefuses(it) || !acceptsKit(grid, it))) return false;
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

/** A quarter turn in one grid. Try the old corner, then the nearest legal one
 * (ties go to the upper, then leftmost cell). Keep search order and every other item intact. */
export function rotateItem(grid, it) {
  const entry = grid?.items.find((e) => e.it === it);
  if (!entry) return false;
  const r = it.r ? 0 : 1, [w, h] = sizeFor(it, r);
  if (w === h || w > grid.w || h > grid.h) return false;
  // A turn near the bottom of a tall stash should also cost just one try when it fits.
  for (let dist = 0; dist < grid.w + grid.h; dist++) {
    for (let y = Math.max(0, entry.y - dist); y <= Math.min(grid.h - h, entry.y + dist); y++) {
      const dx = dist - Math.abs(y - entry.y);
      let x = entry.x - dx;
      if (!canPlace(grid, it, x, y, it, r)) {
        x = entry.x + dx;
        if (!dx || !canPlace(grid, it, x, y, it, r)) continue;
      }
      entry.x = x; entry.y = y;
      if (r) it.r = 1; else delete it.r;
      return true;
    }
  }
  return false;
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


/** Item entry covering cell (x,y) or null. */
export function cellOwner(grid, x, y) {
  for (const e of grid.items) {
    const [w, h] = itemSize(e.it);
    if (x >= e.x && x < e.x + w && y >= e.y && y < e.y + h) return e;
  }
  return null;
}

let taken = new Uint8Array(0);   // findSpace: 1 per occupied cell, row by row; used again and again
/** Find free space for it; tries the current rotation first, then the other. Returns {x,y,r} or null. */
export function findSpace(grid, it) {
  if (!allowedIn(grid, it)) return null;
  const d = def(it), W = grid.w, H = grid.h;
  if (taken.length < W * H) taken = new Uint8Array(W * H); else taken.fill(0, 0, W * H);
  for (const e of grid.items) {
    if (e.it === it) continue;
    const [ew, eh] = itemSize(e.it);
    for (let y = Math.max(0, e.y); y < e.y + eh && y < H; y++) for (let x = Math.max(0, e.x); x < e.x + ew && x < W; x++) taken[y * W + x] = 1;
  }
  const rots = d.w === d.h ? [it.r ? 1 : 0] : (it.r ? [1, 0] : [0, 1]);
  for (const r of rots) {
    const [w, h] = sizeFor(it, r);
    for (let y = 0; y + h <= H; y++) {
      next: for (let x = 0; x + w <= W; x++) {
        for (let j = 0; j < h; j++) for (let i = w - 1; i >= 0; i--) if (taken[(y + j) * W + x + i]) { x += i; continue next; }   // on behind the thing in the way
        return { x, y, r };
      }
    }
  }
  return null;
}

/** Keep issued goods (0 CR) separate. Where only the kit is protected, never mix it with loot, even outside the pouch. */
export function stacksWith(a, b) {
  return a !== b && a.id === b.id && !a.issued === !b.issued && !!def(a).stack && fieldPouch(a) === fieldPouch(b);
}

/** Merge src stack into target stack (see stacksWith). Returns leftover count in src (src.n updated). */
export function mergeStack(target, src) {
  if (!stacksWith(target, src)) return src.n || 1;
  const room = def(target).stack - (target.n || 1);
  const mv = Math.max(0, Math.min(room, src.n || 1));
  target.n = (target.n || 1) + mv;
  src.n = (src.n || 1) - mv;
  return src.n;
}

/**
 * Put it into grid: first top up existing stacks of the same goods, then find free space.
 * Returns true when the item is fully stored (it may have been merged away entirely).
 */
export function autoPlace(grid, it) {
  if (!grid || !it || (grid.k === 'pouch' && !allowedIn(grid, it))) return false;
  const d = def(it);
  if (d.stack) {
    for (const e of grid.items) {
      if (stacksWith(e.it, it) && (e.it.n || 1) < d.stack) {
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
  return splitFrom(it, makeItem(it.id, { n, issued: !!it.issued }));
}

/** Count units of item id across grids (recursing into bags). */
export function countItem(grids, id) {
  let c = 0;
  const walk = (g) => { for (const e of g.items) { if (e.it.id === id) c += e.it.n || 1; if (e.it.g) walk(e.it.g); } };
  for (const g of grids) if (g) walk(g);
  return c;
}

/**
 * Remove n units of id across grids (only instances that pass `pred`); a bag stored in a grid is opened only when the
 * loose units run out. Returns how many were removed.
 */
export function takeItems(grids, id, n, pred = null) {
  let left = n;
  const walk = (g) => {
    for (let i = g.items.length - 1; i >= 0 && left > 0; i--) {
      const it = g.items[i].it;
      if (it.id !== id || (pred && !pred(it))) continue;
      const have = it.n || 1;
      if (have <= left) { left -= have; g.items.splice(i, 1); }
      else { it.n = have - left; left = 0; }
    }
    for (const e of g.items) if (e.it.g && left > 0) walk(e.it.g);
  };
  for (const g of grids) if (g && left > 0) walk(g);
  return n - left;
}

/**
 * Move up to n units of the instance `it` out of `grid` into the first of the grids `to` with room. The instance itself
 * moves (a part is split off): flags, remaining uses and uids stay what they are. What finds no room stays where it was.
 * Returns the units moved.
 */
export function moveUnits(grid, it, n, to) {
  const have = it.n || 1, want = Math.min(have, n);
  const at = grid.items.findIndex((e) => e.it === it);
  if (at < 0 || !(want > 0)) return 0;
  const part = splitStack(it, want, newItem) || it;
  const entry = part === it ? grid.items.splice(at, 1)[0] : null;
  if (autoPlaceAny(to, part)) return want;
  const rest = part.n || 1;
  if (entry) grid.items.splice(at, 0, entry); else it.n += rest;
  return want - rest;
}

/** Fresh units of a 1×1 item that the grids still take: room in open ordinary stacks plus free cells. */
export function roomFor(grids, id) {
  const per = def(id).stack || 1;
  let n = 0;
  for (const g of grids) {
    n += Math.max(0, g.w * g.h - usedCells(g)) * per;
    if (per > 1) for (const { it } of g.items) if (it.id === id && !it.issued) n += Math.max(0, per - (it.n || 1));
  }
  return n;
}

/** Put n rounds of ammo `id` into gun w's magazine (empty, or holding the same type); `free` of them are free issue. */
export function addRounds(w, id, n, free = 0) {
  const i = issuedRounds(w) + free, ld = w.ld || (w.ld = { a: null, n: 0 });
  ld.n = (ld.a && ld.n > 0 ? ld.n : 0) + n;
  ld.a = id;
  if (i > 0 || w.issued) ld.i = i; else delete ld.i;
}

/** Load up to n rounds of ammo `id` from the grids into w's magazine, free-issue ones first. Returns the rounds loaded. */
export function loadRounds(w, grids, id, n) {
  if (insidePouch(w)) return 0;
  let source;    // the pouch of a single kit, or null for new or mixed rounds
  const use = it => {
    const from = fieldPouch(it) || null;
    source = source === undefined || source === from ? from : null;
    return true;
  };
  const free = takeItems(grids, id, n, (it) => it.issued && use(it));
  const got = free + takeItems(grids, id, n - free, use);
  if (got > 0) {
    loading(w, source);
    addRounds(w, id, got, free);
  }
  return got;
}

/** Take one stack out of w's magazine: ordinary rounds first, then the free-issue ones. Null when it is empty. */
export function unloadRounds(w) {
  const ld = w && w.ld;
  if (!ld || !ld.a || !(ld.n > 0)) return null;
  const free = issuedRounds(w), issued = free === ld.n;
  const n = Math.min(def(ld.a).stack || ld.n, issued ? free : ld.n - free);
  const i = issued ? free - n : free;   // free-issue rounds that stay in
  ld.n -= n;
  if (i > 0 || w.issued) ld.i = i; else delete ld.i;
  return fromMag(w, newItem(ld.a, { n, issued }));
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

/** Units per item id across grids (recursing into bags): stack counts, 1 per other item, loaded rounds and fitted parts under their own ids. */
export function unitCounts(grids) {
  const m = new Map();
  const add = (id, n) => m.set(id, (m.get(id) || 0) + n);
  for (const it of allItems(grids.filter(Boolean))) {
    add(it.id, def(it).stack ? (it.n || 1) : 1);
    if (it.ld && it.ld.a && it.ld.n > 0) add(it.ld.a, it.ld.n);
    if (it.p) for (const s in it.p) add(it.p[s], 1);
  }
  return m;
}

/** Of those units, the ones that belong to nobody: issued pieces and stacks, and issued rounds in a magazine. */
export function issuedUnits(grids) {
  const m = new Map();
  const add = (id, n) => { if (n > 0) m.set(id, (m.get(id) || 0) + n); };
  for (const it of allItems(grids.filter(Boolean))) {
    if (it.issued) add(it.id, def(it).stack ? (it.n || 1) : 1);
    if (it.ld) add(it.ld.a, issuedRounds(it));
  }
  return m;
}

const SORT_ORDER = { weapon: 0, part: 1, armor: 2, helmet: 3, aux: 4, backpack: 5, rig: 6, throw: 7, med: 8, food: 9, ammo: 10, tool: 11, key: 12, charm: 13, slip: 14, valuable: 15, junk: 16 };

/**
 * Re-pack a grid: by kind, the largest of each kind first; stacks are filled up. bySize packs the largest items first
 * whatever they are, which fits more into a nearly full grid. Returns the items that no longer fit: the caller has to
 * put everything back then, stack sizes included (invui.js sortSafe).
 */
export function sortGrid(grid, bySize = false) {
  const items = grid.items.map((e) => e.it);
  grid.items = [];
  items.sort((a, b) => {
    const da = def(a), db = def(b);
    const kind = (SORT_ORDER[da.type] ?? 9) - (SORT_ORDER[db.type] ?? 9), size = db.w * db.h - da.w * da.h;
    return (bySize ? size || Math.max(db.w, db.h) - Math.max(da.w, da.h) || kind : kind || size) || (da.id < db.id ? -1 : da.id > db.id ? 1 : 0);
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
