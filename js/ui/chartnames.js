// Where the names on the chart of a raid stand (hud.js, 地図): none of them ever lies on another one or on a mark. Only sums, no canvas and no DOM.
// Everything is in px of the chart; a place is where the middle of a name can be. Places are generators: most names stand on their first one, and then the
// others are never worked out.
//   besideMark(box, w, h)            places of a plate w × h that touches the mark `box`, the best first: above it, below it, at its corners, beside it, and between those
//   inArea(rect, w, h)               places of the name of an area: the middle of it first, then further to its edges, at last over them (its middle stays inside)
//   layNames(cw, ch, marks, names)   the names that find room, each on one of its places
//     marks    [x0, y0, x1, y1, soft], what no name may cover; a soft one (it will move on) may be covered by a name that is `soft` too, before that is left out
//     names    the more important ones first: { w, h, at: () => its places, from: what it belongs to, must, soft, worth }
//   → { at, loss }: for each name [x, y, k], k the number of its place in `at`, or null: no room for it; and what that costs, the sum of their worth
//   barAt(cw, ch, w, marks)          the left end of the scale bar on the lower edge, w px wide with a margin of 6 at each end
// A name that finds all its places taken pushes others to the next best of theirs, but never off the chart. If somebody is still left without a place, it is
// tried again with him further to the front, and the cheapest try counts. One that `must` stand (an exit, an area that matters) is never left out: it goes as
// far off as it has to (k = -1: a line should lead to it).

const GAP = 1;                   // px between two names, and between a name and a mark
const PUSHED = 2, DEEP = 3;      // so many names at most make room for one; those may push others in their turn, and so on, so deep
const WORK = 100000, TRIES = 3;  // comparisons spent on one name at most, and tries: a chart is laid out anew with every step of a zoom
const STEP = 6, FAR = 26;        // px between the places tried further off, and how many of them to each side before the whole chart is searched

const clamp = (v, a, b) => (v > b ? b : v < a ? a : v);

/** Around a mark: shares of the way along its sides, from the middle to where only the corners touch, and px of distance to it. */
const AROUND = [];
for (const off of [0, 3, 6, 10]) [[0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0.5, -1], [-0.5, -1], [0.5, 1], [-0.5, 1], [0.25, -1], [-0.25, -1], [0.25, 1], [-0.25, 1], [0.75, -1], [-0.75, -1], [0.75, 1], [-0.75, 1],
  [1, -0.5], [1, 0.5], [-1, -0.5], [-1, 0.5]].forEach(([u, v], i) => AROUND.push([u, v, off, i / 2 + off]));
AROUND.sort((a, b) => a[3] - b[3]);
export function* besideMark([x0, y0, x1, y1], w, h) {
  const X = (x1 - x0 + w) / 2 + GAP + 0.01, Y = (y1 - y0 + h) / 2 + GAP + 0.01;
  for (const [u, v, off] of AROUND) yield [(x0 + x1) / 2 + u * (X + off), (y0 + y1) / 2 + v * (Y + off)];
}

/** The same for an area: shares of the way from its middle to its edges, up and down before sideways; the far ones let the name stand out over the edge. */
const INSIDE = [], OVER = [];
for (let i = -4; i <= 4; i++) for (let j = -8; j <= 8; j++) INSIDE.push([i / 4, j / 8]);
for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) OVER.push([i / 4, j / 4]);
for (const l of [INSIDE, OVER]) l.sort((a, b) => Math.hypot(a[0] * 2, a[1]) - Math.hypot(b[0] * 2, b[1]));
export function* inArea([x, y, rw, rh], w, h) {
  const mx = x + rw / 2, my = y + rh / 2, X = Math.max(0, (rw - w) / 2), Y = Math.max(0, (rh - h) / 2);
  for (const [u, v] of INSIDE) yield [mx + u * X, my + v * Y];
  for (const [u, v] of OVER) yield [mx + u * rw / 2, my + v * rh / 2];
}

export function layNames(cw, ch, marks, names, tries = TRIES) {
  const n = names.length, at = new Array(n).fill(null), free = [names.map(() => []), names.map(() => [])], held = new Uint8Array(n);
  const all = names.map((nm) => ({ next: nm.at()[Symbol.iterator](), list: [], seen: new Set() }));   // its places so far, each spot once: where there is no room to move many are the same
  const hw = Float64Array.from(names, (nm) => (nm.w + GAP) / 2), hh = Float64Array.from(names, (nm) => (nm.h + GAP) / 2), X = new Float64Array(n), Y = new Float64Array(n);
  const on = new Int32Array(n), way = new Int32Array(PUSHED + 1);   // the names that stand somewhere, so many of them; what inWay() has found
  let work = 0, stand = 0;
  const put = (i, p) => { at[i] = p; X[i] = p[0]; Y[i] = p[1]; on[stand++] = i; };
  const lift = (i) => { at[i] = null; on[on.indexOf(i)] = on[--stand]; };
  const onMark = (nm, x, y, soft) => {
    const x0 = x - nm.w / 2 - GAP, x1 = x + nm.w / 2 + GAP, y0 = y - nm.h / 2 - GAP, y1 = y + nm.h / 2 + GAP;
    for (const b of marks) if (b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0 && !(soft && b[4])) return true;
    return false;
  };
  /** How many names lie where i would (they are in `way`); -1: more than may be pushed, or one that has just been put there. */
  const inWay = (i, x, y, most) => {
    let found = 0;
    work += stand;
    for (let q = 0; q < stand; q++) {
      const j = on[q];
      if (Math.abs(x - X[j]) >= hw[i] + hw[j] || Math.abs(y - Y[j]) >= hh[i] + hh[j] || j === i) continue;
      if (found === most || held[j]) return -1;
      way[found++] = j;
    }
    return found;
  };
  /** Its k-th place, moved onto the chart where it would stand out. */
  const spot = (i, k) => {
    const q = all[i], { w, h } = names[i];
    while (q.list.length <= k && q.next) {
      const { value, done } = q.next.next();
      if (done) { q.next = null; break; }
      const x = clamp(value[0], w / 2, cw - w / 2), y = clamp(value[1], h / 2, ch - h / 2), key = Math.round(x) * 1e5 + Math.round(y);
      if (!q.seen.has(key)) { q.seen.add(key); q.list.push([x, y, q.list.length]); }
    }
    return q.list[k];
  };
  /** The k-th of those that lie on no mark. */
  const place = (i, soft, k) => {
    const l = free[soft][i];
    for (let p; l.length <= k && (p = spot(i, l.upTo || 0)); l.upTo = p[2] + 1) if (!onMark(names[i], p[0], p[1], soft)) l.push(p);
    return l[k];
  };

  function settle(i, deep, soft = 0) {
    for (let k = 0, p; (p = place(i, soft, k)); k++) if (!inWay(i, p[0], p[1], 0)) { put(i, p); return true; }
    if (!deep) return false;
    for (let most = 1; most <= PUSHED; most++) {
      for (let k = 0, p; (p = place(i, soft, k)); k++) {
        if (work > WORK) return false;
        if (inWay(i, p[0], p[1], most) !== most) continue;
        const was = at.slice(), others = way.slice(0, most);
        for (const j of others) lift(j);
        put(i, p); held[i] = 1;
        const done = others.every((j) => settle(j, deep - 1));
        held[i] = 0;
        if (done) return true;
        stand = 0; at.fill(null);
        for (let j = 0; j < n; j++) if (was[j]) put(j, was[j]);
      }
    }
    return false;
  }

  /** Further off than all its places: the nearest spot that is free. */
  function further(i) {
    const nm = names[i], [cx, cy] = nm.from;
    for (const step of [STEP, STEP * 2]) {
      const nx = step === STEP ? FAR : Math.ceil(cw / step), ny = step === STEP ? FAR : Math.ceil(ch / step), list = [];
      for (let a = -nx; a <= nx; a++) for (let b = -ny; b <= ny; b++) list.push([clamp(cx + a * step, nm.w / 2, cw - nm.w / 2), clamp(cy + b * step, nm.h / 2, ch - nm.h / 2)]);
      // sideways the name is long: its near end counts, not its middle
      const off = ([x, y]) => Math.hypot(Math.max(0, Math.abs(x - cx) - nm.w / 2), Math.max(0, Math.abs(y - cy) - nm.h / 2));
      list.sort((p, q) => off(p) - off(q));
      for (const [x, y] of list) if (!onMark(nm, x, y) && !inWay(i, x, y, 0)) { put(i, [x, y, -1]); return; }
    }
  }

  let best = null, order = names.map((_, i) => i);
  for (let t = 0; t < tries; t++) {
    at.fill(null); stand = 0;
    for (const i of order) {
      work = 0;
      for (const soft of names[i].soft ? [0, 1] : [0]) for (let deep = 0; deep <= DEEP && !at[i]; deep++) settle(i, deep, soft);
      if (!at[i] && names[i].must) further(i);
    }
    // whoever was pushed may find a better place free again by now
    for (const i of order) if (at[i] && at[i][2]) for (let k = 0, p; (p = place(i, 0, k)) && (at[i][2] < 0 || p[2] < at[i][2]); k++) if (!inWay(i, p[0], p[1], 0)) { lift(i); put(i, p); break; }
    const badly = (i) => !at[i] || at[i][2] < 0, loss = order.reduce((sum, i) => sum + (at[i] ? (at[i][2] < 0 ? 0.5 : 0) : names[i].worth || 1), 0);
    if (!best || loss < best.loss) best = { at: at.slice(), loss };
    if (!loss) break;
    order = [...order.filter((i) => badly(i) && names[i].must), ...order.filter((i) => !badly(i) && names[i].must), ...order.filter((i) => badly(i) && !names[i].must), ...order.filter((i) => !badly(i) && !names[i].must)];
  }
  return best;
}

/** The scale bar stands in the left corner, or in the right one, or in between: where no mark is, and if there is no such place, where they reach into it least. */
export function barAt(cw, ch, w, marks) {
  const lap = (b, x0, x1, y) => Math.max(0, Math.min(b[2], x1) - Math.max(b[0], x0)) * Math.max(0, b[3] - y), at = [0, cw - w];
  for (let x = 3; x < cw - w; x += 3) at.push(x);
  let best = 0, least = Infinity;
  for (const x of at) {
    let over = 0;
    for (const b of marks) over += lap(b, x, x + w, ch - 20) + 99 * lap(b, x + 6, x + w - 6, ch - 15);     // its margin may be touched rather than the bar itself
    if (over < least) { least = over; best = x; }
  }
  return best;
}
