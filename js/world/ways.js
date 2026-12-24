// How far is it on foot, and which way first? One field of distances for every place somebody wants to go to, flooded once over the ground that can
// be walked on; after that a question costs no more than a look at the tiles around him. Pure module: no DOM, safe in node.
import { TILE as T } from '../config.js';
import { lineWalkable } from './path.js';

// A tile ahead counts 12, one across 17, two ahead and one aside 27: that is within 3 % of a straight line, and whole numbers need no sorting.
const AHEAD = 12, ACROSS = 17, ASIDE = 27, NEVER = 65535, RING = 64;
const EDGE = 2;                                   // tiles around the map that nobody walks on: no step has to ask where the map ends

const fields = new WeakMap();                     // place → { map, doors, W, free, steps, d }
const grounds = new WeakMap();                    // map → what all its fields have in common

/** Only a door changes the ways. The crate that comes down stands on one tile with free ground all round: whoever comes to it walks past it. */
const opened = (map) => map.doors.reduce((n, d) => n + (d.open ? 1 : 0), 0);

/** Where one can walk, and the steps from a tile, four numbers each: how far on in the row of all tiles, what it costs, two tiles that have to be free besides. */
function ground(map) {
  const old = grounds.get(map), doors = opened(map);
  if (old && old.doors === doors) return old;
  const W = map.w + 2 * EDGE, free = new Uint8Array(W * (map.h + 2 * EDGE)), steps = [];
  for (let y = 0; y < map.h; y++) for (let x = 0, i = (y + EDGE) * W + EDGE; x < map.w; x++, i++) if (map.walkable(x, y)) free[i] = 1;
  for (let y = -2; y <= 2; y++) {
    for (let x = -2; x <= 2; x++) {
      const a = Math.abs(x), b = Math.abs(y), sx = Math.sign(x), sy = Math.sign(y) * W, to = x + y * W;
      if (a + b === 1) steps.push(to, AHEAD, 0, 0);
      else if (a === 1 && b === 1) steps.push(to, ACROSS, sx, sy);
      else if (a + b === 3) steps.push(to, ASIDE, a === 2 ? sx : sy, sx + sy);
    }
  }
  const g = { map, doors, W, free, steps: Int32Array.from(steps) };
  grounds.set(map, g);
  return g;
}

/** The distances of all tiles to the middle of a place { x, y, w, h } (px): tiles are taken up in the order of their distance, out of a ring of heaps. */
function flood(map, place) {
  const g = ground(map), { W, free, steps } = g, d = new Uint16Array(free.length).fill(NEVER), ring = Array.from({ length: RING }, () => []);
  const cx = (place.x + place.w / 2) / T, cy = (place.y + place.h / 2) / T;
  let left = 0;
  const reach = (i, c) => { if (c < d[i]) { d[i] = c; ring[c % RING].push(i); left++; } };
  for (let y = Math.floor(place.y / T); y < (place.y + place.h) / T; y++) {
    for (let x = Math.floor(place.x / T); x < (place.x + place.w) / T; x++) {
      if (map.walkable(x, y)) reach((y + EDGE) * W + x + EDGE, Math.min(RING - ASIDE - 1, Math.round(Math.hypot(x + 0.5 - cx, y + 0.5 - cy) * AHEAD)));
    }
  }
  for (let c = 0; left > 0; c++) {
    const now = ring[c % RING];
    while (now.length) {
      const i = now.pop();
      left--;
      if (d[i] !== c) continue;                   // a shorter way there has been found meanwhile
      for (let n = 0; n < steps.length; n += 4) {
        const q = i + steps[n], far = c + steps[n + 1];
        if (far < d[q] && free[q] && free[i + steps[n + 2]] && free[i + steps[n + 3]]) { d[q] = far; ring[far % RING].push(q); left++; }
      }
    }
  }
  const f = { ...g, d };
  fields.set(place, f);
  return f;
}

function field(map, place) {
  const f = fields.get(place);
  return f && f.map === map ? f : flood(map, place);
}

/** After a door has opened: one of the fields is made anew. Each costs a moment, therefore only one with every call. */
export function renewWay(map, places) {
  const doors = opened(map), old = places.find((p) => field(map, p).doors !== doors);
  if (old) flood(map, old);
}

/** px on foot from (x, y) to the middle of the place; NaN where no way leads there. */
export function onFoot(map, place, x, y) {
  const { W, free, d } = field(map, place), tx = Math.floor(x / T), ty = Math.floor(y / T), i = (ty + EDGE) * W + tx + EDGE;
  if (!map.inBounds(tx, ty) || !free[i] || d[i] === NEVER) return NaN;
  let least = Infinity;
  for (let b = -1; b <= 1; b++) {
    for (let a = -1; a <= 1; a++) {
      const q = i + a + b * W;
      if (!free[q] || (a && b && !(free[i + a] && free[i + b * W]))) continue;
      least = Math.min(least, d[q] * T / AHEAD + Math.hypot((tx + a + 0.5) * T - x, (ty + b + 0.5) * T - y));
    }
  }
  return least;
}

/** Where to go first from (x, y): the farthest point of the way that somebody of radius r reaches in a straight line. null: no way leads there. */
export function firstLeg(map, place, x, y, r) {
  const cx = place.x + place.w / 2, cy = place.y + place.h / 2;
  if (lineWalkable(map, x, y, cx, cy, r, T)) return [cx, cy];
  const { W, free, steps, d } = field(map, place), tx = Math.floor(x / T), ty = Math.floor(y / T);
  let i = (ty + EDGE) * W + tx + EDGE, to = null;
  if (!map.inBounds(tx, ty) || !free[i] || d[i] === NEVER) return null;
  for (;;) {
    let on = 0, best = Infinity;
    for (let n = 0; n < steps.length && best > d[i]; n += 4) {       // the step on the shortest way; past the crate the best of the others
      const q = i + steps[n], far = d[q] + steps[n + 1];
      if (far < best && d[q] < d[i] && free[q] && free[i + steps[n + 2]] && free[i + steps[n + 3]] && map.walkable(q % W - EDGE, Math.floor(q / W) - EDGE)) { on = steps[n]; best = far; }
    }
    if (!on) return to || [cx, cy];               // he stands in the place already, or this was the last step
    i += on;
    const nx = (i % W - EDGE + 0.5) * T, ny = (Math.floor(i / W) - EDGE + 0.5) * T;
    if (to && !lineWalkable(map, x, y, nx, ny, r, T)) return to;
    to = [nx, ny];
  }
}
