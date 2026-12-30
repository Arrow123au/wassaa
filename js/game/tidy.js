// A plan for the top level of the stash. No writes until apply(), no saved history.
// Rows are bit sets (the stash is 10 across). Even a full 80-row store takes a bounded
// number of passes. A row kept at the top also reserves its empty cells.
import { def } from './itemutil.js';
import { sizeFor, stacksWith } from './inventory.js';

const reading = (a, b) => a.y - b.y || a.x - b.x;
const span = (w, x) => ((1 << w) - 1) << x;
const byId = (a, b) => a.it.id < b.it.id ? -1 : a.it.id > b.it.id ? 1 : 0;
const area = (e) => e.w * e.h;
const long = (e) => Math.max(e.w, e.h);
const byKind = (a, b) => a.rank - b.rank || area(b) - area(a) || byId(a, b) ||
  +!!a.it.issued - +!!b.it.issued || (b.n || 1) - (a.n || 1) || reading(a, b);
const byArea = (a, b) => area(b) - area(a) || long(b) - long(a) || byKind(a, b);
const byLength = (a, b) => long(b) - long(a) || byArea(a, b);

function occupy(rows, e) {
  const mask = span(e.w, e.x);
  for (let y = e.y; y < e.y + e.h; y++) {
    if (rows[y] & mask) return false;
    rows[y] |= mask;
  }
  return true;
}

// Only ordinary quantities. Keep a newer save's extra item data intact, even on a stack.
const plain = new Set(['id', 'u', 'n', 'r', 'issued']);
function combine(entries, keep) {
  const open = new Map(), out = [];
  for (const e of entries.slice().sort(reading)) {
    const max = def(e.it).stack;
    if (e.y >= keep && max && (e.n || 1) < max && Object.keys(e.it).every((k) => plain.has(k))) {
      const key = (e.it.issued ? 'i:' : 'v:') + e.it.id, to = open.get(key);
      if (to && stacksWith(to.it, e.it)) {
        const take = Math.min(max - (to.n || 1), e.n || 1);
        to.n = (to.n || 1) + take;
        e.n = (e.n || 1) - take;
        if (to.n === max) open.delete(key);
        if (!e.n) continue;
      }
      open.set(key, e);
    }
    out.push(e);
  }
  return out;
}

function first(rows, width, keep, w, h, r) {
  for (let y = keep; y + h <= rows.length; y++) {
    let used = rows[y];
    for (let j = y + 1; j < y + h; j++) used |= rows[j];
    for (let x = 0; x + w <= width; x++) {
      if (!(used & span(w, x))) return { x, y, w, h, r };
    }
  }
  return null;
}

function pack(entries, grid, keep, order, flat) {
  const rows = new Uint32Array(grid.h), out = entries.filter((e) => e.y < keep);
  for (const e of out) occupy(rows, e); // including the part of an item below the protected rows
  for (const e of entries.filter((e) => e.y >= keep).sort(order)) {
    let a = first(rows, grid.w, keep, e.w, e.h, e.r);
    if (e.w !== e.h) {
      const b = first(rows, grid.w, keep, e.h, e.w, e.r ? undefined : 1);
      if (b && (!a || (flat && a.y + a.h !== b.y + b.h ? b.y + b.h < a.y + a.h : reading(b, a) < 0))) a = b;
    }
    if (!a) return null;
    const item = { ...e, ...a };
    occupy(rows, item);
    out.push(item);
  }
  return out;
}

// Largest contiguous empty rectangle and complete empty rows below the last item.
// Prefer these to a slight change in scan order. The original layout remains a candidate.
function measure(grid, entries) {
  const rows = new Uint32Array(grid.h);
  let end = 0, free = grid.w * grid.h, moment = 0;
  for (const e of entries) {
    if (!occupy(rows, e)) return null;
    end = Math.max(end, e.y + e.h);
    moment += area(e) * ((2 * e.y + e.h - 1) * grid.w + 2 * e.x + e.w - 1);
    free -= area(e);
  }
  let largest = 0;
  const heights = new Uint32Array(grid.w);
  for (const row of rows) {
    for (let x = 0; x < grid.w; x++) {
      heights[x] = row & (1 << x) ? 0 : heights[x] + 1;
      let min = heights[x];
      for (let j = x; j >= 0 && min; j--) {
        min = Math.min(min, heights[j]);
        largest = Math.max(largest, (x - j + 1) * min);
      }
    }
  }
  return { rows: grid.h - end, free, largest, moment };
}

function better(a, b) {
  if (a.rows !== b.rows) return a.rows > b.rows;
  return a.largest !== b.largest ? a.largest > b.largest : a.moment < b.moment;
}

// Also check identity. A newly loaded profile or the same contents with new item
// instances must never receive an old arrangement. This includes changes inside bags.
function guard(grid) {
  const data = JSON.stringify(grid), refs = grid.items.map((e) => e.it);
  return (g) => g === grid && g.items.length === refs.length &&
    refs.every((it, i) => g.items[i].it === it) && JSON.stringify(g) === data;
}
function put(grid, layout) {
  grid.items = layout.map(({ x, y, it, n, r }) => {
    if (r === undefined) delete it.r; else it.r = r;
    if (n === undefined) delete it.n; else it.n = n;
    return { it, x, y };
  });
}
const picture = (entries) => entries.map(({ x, y, w, h }) => ({ x, y, w, h }));

/** Preview a layout. Rank is supplied by the catalogue so kind order matches the existing list.
 * apply(currentStash) succeeds once and returns one undo handle, or null for a stale/unchanged plan. */
export function planTidy(g, mode = 'space', keep = 0, rank = () => 0) {
  if (!g || g.k !== 'stash' || !Array.isArray(g.items) || !['space', 'kind', 'stack'].includes(mode) ||
    !Number.isInteger(keep) || keep < 0 || keep > g.h || !Number.isInteger(g.w) || g.w < 1 || g.w > 30 ||
    !Number.isInteger(g.h) || g.h < 1) return null;
  const seen = new Set(), original = [];
  for (const { it, x, y } of g.items) {
    if (!it || seen.has(it) || !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) return null;
    seen.add(it);
    const [w, h] = sizeFor(it, it.r);
    if (x + w > g.w || y + h > g.h) return null;
    original.push({ it, x, y, w, h, r: it.r, n: it.n, rank: rank(def(it)) });
  }
  const before = measure(g, original);
  if (!before) return null;
  const same = guard(g), mixed = combine(original.map((e) => ({ ...e })), keep);
  let chosen = mixed, after = measure(g, mixed), blocked = false;
  if (mode !== 'stack') {
    const tries = mode === 'kind' ? [[byKind, false], [byKind, true]] :
      [[byArea, true], [byLength, false], [byArea, false], [byKind, true]];
    for (const [order, flat] of tries) {
      const layout = pack(mixed, g, keep, order, flat);
      if (!layout) continue;
      const stats = measure(g, layout);
      if (stats && (mode === 'kind' || better(stats, after))) {
        chosen = layout;
        after = stats;
        if (mode === 'kind') break;
      }
    }
    if (mode === 'kind' && chosen === mixed) {
      blocked = true;
      chosen = original;
      after = before;
    }
  }
  const byItem = new Map(chosen.map((e) => [e.it, e]));
  // Retain the traversal order of the stash: item use and supply should not change
  // just because another position was chosen on screen.
  const result = original.map((e) => byItem.get(e.it)).filter(Boolean);
  const moved = original.filter((e) => {
    const a = byItem.get(e.it);
    return a && (a.x !== e.x || a.y !== e.y || !!a.r !== !!e.r);
  }).length;
  const filled = result.filter((e) => e.n !== e.it.n).length;
  const changed = moved > 0 || filled > 0 || result.length !== original.length;
  let applied = false;
  return {
    before, after, moved, filled, changed, blocked, joined: original.length - result.length,
    from: picture(original), to: picture(result),
    apply(stash) {
      if (applied || !changed || !same(stash)) return null;
      applied = true;
      put(stash, result);
      const matches = guard(stash);
      let restored = false;
      return {
        valid: (current) => !restored && matches(current),
        restore(current) {
          if (restored || !matches(current)) return false;
          restored = true;
          put(current, original);
          return true;
        },
      };
    },
  };
}
