#!/usr/bin/env node
// 黒崎造船所 (Kurosaki Shipyard, 110 × 84): the unfinished hull No. 14 on its building berth under a gantry crane, the
// drained dry dock that hull No. 13 left with one engine, the assembly hall, the steel yard and the fitting-out quay.
// Every landmark is one entry here: it writes its collision tiles and the numbers js/render/shipyard.js draws it from,
// so the picture and the walls cannot drift apart.
// node tools/mapgen_shipyard.mjs [--out=js/data/map_shipyard.js] [--print]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { makeRng } from '../js/core/util.js';
import { SKIN } from '../js/render/shipyard.js';
import { checkMap, formatReport } from './mapcheck.mjs';

const W = 110, H = 84;
const rng = makeRng(0x4b55524f);
const grid = Array.from({ length: H }, () => Array(W).fill('.'));
const floor = '",.:_=';

function fill(x, y, w, h, c) {
  if (x < 0 || y < 0 || x + w > W || y + h > H) throw Error('Outside map: ' + [x, y, w, h]);
  for (let j = y; j < y + h; j++) grid[j].fill(c, x, x + w);
}
function mark(x, y, c, over = floor) {
  if (!over.includes(grid[y][x])) throw Error('Cannot put ' + c + ' on ' + grid[y][x] + ' at ' + [x, y]);
  grid[y][x] = c;
}
function block(x, y, w, h, c, over = floor) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) mark(i, j, c, over);
}
function scatter(groups) {
  for (const [ch, pts] of Object.entries(groups)) for (const [x, y] of pts) mark(x, y, ch);
}
function building(x, y, w, h, wall = '#', base = '=') {
  fill(x, y, w, h, wall);
  fill(x + 1, y + 1, w - 2, h - 2, base);
}
const decals = [];  // paint and fittings flush with the ground: never part of the collision grid
const decal = (kind, x, y, w, h, extra) => { decals.push({ kind, x, y, w, h, ...extra }); };
/** Wall lamp on tile (x, y) and the pool of light on the side it faces (n, e, s, w). */
function lamp(x, y, dir) {
  const flat = dir === 'e' || dir === 'w', R = 3.5;
  decal('lamp', dir === 'w' ? x - R : dir === 'e' ? x + 1 : x + 0.5 - R, dir === 'n' ? y - R : dir === 's' ? y + 1 : y + 0.5 - R, flat ? R : 2 * R, flat ? 2 * R : R, { dir });
}
/** Doorways [x, y, w = 1, h = 1] and windows in walls. */
function gaps(doors, windows = []) {
  for (const [x, y, w = 1, h = 1] of doors) {
    block(x, y, w, h, '+', '#%');
    if (w * h > 1) decal('sill', x, y, w, h);   // steel threshold with the track of the sliding door
  }
  for (const [x, y] of windows) mark(x, y, 'w', '#%');
}

// ── landmarks ────────────────────────────────────────────────────────────────────────────────────────────────────────
const props = [];   // yard props with a tile rect: tall ones block sight ('H'), low ones are cover ('c')
const TALL = new Set(['curved', 'engine', 'block', 'boxes', 'cabin', 'light', 'winch']);
function prop(kind, x, y, w, h, extra) {
  block(x, y, w, h, TALL.has(kind) ? 'H' : 'c');
  props.push({ kind, x, y, w, h, ...extra });
}
const ribs = [];    // frames of a hull: n tiles long, s = -1 outer end on the left, 1 on the right, cx = centre line
function rib(x, y, n, s, cx) {
  block(x, y, n, 1, 'H');
  ribs.push({ x, y, n, s, cx });
}
const rails = [];
function rail(x, y, length, vertical = false) {
  rails.push({ x, y, w: vertical ? 2 : length, h: vertical ? length : 2, vertical });
}

/**
 * Shell of a hull seen from above: half beam `hb` (tiles from the centre line cx) at every row edge from y0 on.
 * plates: [side, first row, rows] stretches with their plating on: solid. The rest is open frames.
 */
const shells = [];
function shell(cx, y0, hb, plates, extra) {
  for (const [s, row, rows] of plates) for (let y = row, prev = null; y < row + rows; y++) {
    const x = Math.floor(cx + s * Math.max(0.01, (hb[y - y0] + hb[y - y0 + 1] - SKIN / 32) / 2));
    if (prev !== null && Math.abs(x - prev) > 1) throw Error('Gap in the plating at row ' + y);   // tiles that meet at a corner are tight
    mark(x, y, 'H', floor + 'H');
    prev = x;
  }
  shells.push({ cx, y0, hb: hb.map((v) => +v.toFixed(2)), plates, ...extra });
}

// 1. Ground, sea and basins
fill(3, 3, 94, 72, '.');
fill(0, 0, W, 1, 'f');
fill(0, 1, 1, H - 1, '#');
fill(98, 0, 12, H, '~');            // harbour
fill(1, 83, W - 1, 1, '~');
fill(35, 76, 75, 8, '~');           // south bay
fill(24, 80, 12, 4, '~');
const berth = { x: 7, y: 26, w: 18, h: 50 };
fill(8, 76, 16, 8, '~');            // the berth runs down into this basin
fill(1, 1, 2, 74, ':'); fill(1, 75, 7, 8, ':'); fill(24, 72, 11, 8, ':'); fill(95, 1, 3, 22, ':');
for (let y = 1; y < H - 1; y++) for (let x = 1; x < 97; x++) {
  if (grid[y][x] === ':' && rng.chance(0.22)) grid[y][x] = '"';
}

// 2. Roads: goods come in from the north, cross the square, pass between the two hull blocks and end at the quay
fill(46, 1, 6, 16, ',');
fill(34, 17, 31, 6, ',');
fill(1, 50, 66, 3, ',');
fill(62, 53, 5, 18, ',');
fill(62, 71, 31, 4, ',');

// 3. Steel yard (鋼材置場, x:1..32, y:1..25, tier 1)
prop('curved', 5, 3, 4, 3);
prop('plates', 12, 3, 5, 2);
prop('pipes', 19, 3, 6, 2);
prop('curved', 27, 5, 4, 3);
prop('plates', 4, 9, 5, 2);
prop('bars', 11, 8, 6, 2);
prop('curved', 19, 8, 4, 3);
prop('pipes', 4, 14, 6, 2);
prop('plates', 13, 13, 4, 3);
building(21, 14, 9, 7, '%', '_');
gaps([[21, 17], [25, 20]], [[24, 14], [29, 17]]);
prop('curved', 4, 19, 4, 3);
prop('plates', 11, 19, 5, 2);

// 4. Goods gate and weighbridge (資材搬入区, x:33..65, y:1..23, tier 1)
building(34, 4, 9, 9, '%', '_');
gaps([[42, 8], [38, 12]], [[34, 7], [38, 4]]);
building(55, 4, 9, 10, '#');
fill(55, 9, 9, 1, '#');
gaps([[55, 6], [59, 9], [59, 13]], [[59, 4], [63, 7], [63, 11]]);
fill(47, 9, 2, 4, 'v');
prop('block', 36, 18, 6, 3);         // a finished section waiting on its transporter
prop('pipes', 55, 18, 5, 2);
prop('timber', 47, 21, 4, 1);
fill(43, 14, 2, 3, 'v');
const weigh = { x: 49, y: 5, w: 3, h: 6 };

// 5. Fitting-out workshop (艤装工場, x:66..97, y:1..24, tier 2)
building(69, 4, 18, 13, '#');
fill(78, 5, 1, 11, '#');
gaps([[69, 9, 1, 2], [73, 16, 2, 1], [78, 8], [78, 13], [82, 16, 2, 1], [86, 10, 1, 2]], [[73, 4], [82, 4], [86, 6], [69, 13]]);
prop('shaft', 72, 10, 5, 1);
prop('shaft', 81, 8, 4, 1);
prop('anchor', 90, 5, 3, 3);
prop('chain', 90, 12, 3, 2);
prop('screw', 89, 17, 3, 3);
prop('boxes', 94, 9, 2, 4);
prop('shaft', 71, 20, 6, 1);
prop('pipes', 80, 20, 5, 2);

// 6. Building berth, fore block (クレーン軌道, x:1..32, y:26..52, tier 2): bow north, frames like a rib cage
const CX = 16;
const bow = (y) => { const t = Math.min(1, (y - 28) / 12); return 7 * (1 - (1 - t) ** 2.2); };
const stern = (y) => (y < 65 ? 7 : 7 - ((y - 65) / 6) ** 2 * 1.4);
const rows = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => f(a + i));
const frames = (ys, f, n = 3) => {
  for (const y of ys) { const o = Math.floor(CX - f(y + 0.5)); rib(o, y, n, -1, CX); rib(2 * CX - o - n, y, n, 1, CX); }
};
shell(CX, 28, rows(28, 49, bow), [[-1, 28, 5], [1, 28, 5], [-1, 37, 2], [1, 43, 2], [-1, 46, 2]], { no: 14 });
frames([33], bow, 2);
frames([36, 39, 42, 45, 48], bow);
const keel = [];
const keelBar = (y, h) => { block(CX - 1, y, 2, h, 'c'); keel.push({ x: CX - 1, y, w: 2, h }); };
keelBar(34, 3); keelBar(39, 3); keelBar(44, 4);
const crane = { x: 4, y: 41, w: 24, h: 8, legs: [[5, 41], [5, 47], [25, 41], [25, 47]], trolley: 0.62 };
for (const [x, y] of crane.legs) block(x, y, 2, 2, 'H');
rail(5, 27, 49, true);
rail(25, 27, 45, true);
rail(27, 36, 41);                    // transfer track: hull sections roll from the hall to the berth or to the dock
prop('timber', 2, 34, 2, 3);
prop('bars', 2, 43, 1, 4);
prop('plates', 29, 28, 3, 2);
prop('curved', 29, 31, 3, 3);
prop('cart', 30, 36, 3, 2);
prop('timber', 29, 45, 3, 2);
prop('staging', 8, 34, 1, 2);
prop('staging', 23, 40, 1, 2);

// 7. Aft block and launching ways (南船台, x:1..32, y:53..82, tier 1)
shell(CX, 54, rows(54, 72, stern), [[1, 55, 2], [-1, 58, 2], [1, 64, 2], [-1, 70, 2], [1, 70, 2]], { transom: 2 });
for (const x of [10, 11, 12, 13, 18, 19, 20, 21]) if (grid[71][x] !== 'H') mark(x, 71, 'H');
frames([54, 57, 60, 63, 66, 69], stern);
keelBar(56, 3); keelBar(61, 3); keelBar(66, 3);
const ways = [[12, 34, 2, 15], [18, 34, 2, 15], [12, 54, 2, 27], [18, 54, 2, 27]];   // greased timber ways under the hull
prop('timber', 2, 56, 2, 3);
prop('staging', 8, 61, 1, 2);
prop('staging', 23, 55, 1, 2);
prop('winch', 2, 65, 2, 2);
prop('timber', 8, 73, 2, 1);
prop('timber', 21, 74, 2, 1);
building(27, 57, 7, 7, '%', '_');       // winch house
gaps([[27, 60], [30, 63]], [[33, 59]]);
prop('plates', 28, 67, 4, 2);
prop('chain', 26, 74, 3, 2);
for (const [tx, ty] of [[2, 72], [1, 76], [33, 72]]) mark(tx, ty, 'T');

// 8. Hull assembly hall (船体組立棟, x:33..65, y:24..49, tier 3)
building(35, 25, 27, 23, '#');
building(35, 25, 8, 8, '#', '_');    // mould loft
building(55, 25, 7, 8, '#', '_');    // tool store
building(35, 40, 7, 8, '#', '_');    // lockers
building(54, 40, 8, 8, '#', '_');    // floodgate control room
building(45, 25, 8, 7, '#', '_');    // vault
mark(49, 31, 'D', '#');
gaps([
  [35, 36, 1, 4], [61, 34, 1, 4], [47, 47, 4, 1],            // hall doors, wide enough for a hull section
  [39, 25], [58, 25], [36, 32, 2, 1], [42, 28, 1, 2], [55, 28, 1, 2], [56, 32, 2, 1],
  [38, 40, 2, 1], [41, 43, 1, 2], [38, 47], [55, 40, 2, 1], [54, 43, 1, 2], [58, 47],
], [[35, 28], [61, 28], [35, 44], [61, 43]]);
// the bow section of hull No. 14 stands on its jig like a jaw around the boss, stem towards the south door
const jaw = (y) => { const t = Math.min(1, (43 - y) / 9); return 5.5 * (1 - (1 - t) ** 2); };
shell(49.5, 34, rows(34, 43, jaw), [[-1, 34, 2], [1, 34, 2], [-1, 38, 5], [1, 38, 5]], { no: 14, down: true });
rib(38, 33, 3, -1); prop('jig', 38, 34, 3, 1); rib(38, 35, 3, -1);
rib(58, 38, 3, 1); prop('jig', 58, 39, 3, 1);

// 9. Dry dock No. 1 (第一乾ドック, x:66..97, y:25..50, tier 2): drained basin, stepped sides, floodgate to the sea
const dock = { x: 70, y: 29, w: 23, h: 18, step: 2, no: 13, gate: [93, 29, 3, 18], stairs: [[70, 36, 2, 4, 'w'], [76, 29, 2, 2, 'n'], [88, 29, 2, 2, 'n'], [82, 45, 2, 2, 's']] };
fill(96, 28, 2, 20, '~');
fill(dock.x, dock.y, dock.w, dock.h, 'f');
fill(dock.x + 2, dock.y + 2, dock.w - 3, dock.h - 4, '.');
fill(...dock.gate, '.');
for (const [x, y, w, h] of dock.stairs) fill(x, y, w, h, '.');
prop('keel', 74, 37, 2, 2); prop('keel', 78, 37, 2, 2); prop('keel', 82, 37, 2, 2); prop('keel', 86, 37, 2, 2);
prop('engine', 78, 32, 7, 3);
prop('screw', 87, 33, 3, 3);
prop('timber', 74, 42, 3, 1);
prop('timber', 86, 42, 3, 1);
prop('capstan', 95, 38, 1, 1);
rail(68, 26, 28);
prop('boxes', 66, 41, 2, 4);
prop('pipes', 64, 29, 2, 4);
prop('pipes', 74, 48, 5, 1);
prop('timber', 86, 48, 4, 1);

// 10. Paint and welding shop (塗装・溶接棟, x:33..65, y:50..75, tier 2)
building(36, 55, 23, 12, '%');
fill(48, 56, 1, 10, '%');
gaps([[36, 60, 1, 2], [41, 55, 2, 1], [48, 58], [48, 63], [53, 55, 2, 1], [58, 60, 1, 2], [42, 66, 2, 1], [53, 66, 2, 1]],
  [[36, 57], [45, 55], [50, 55], [58, 57], [39, 66], [56, 66]]);
prop('block', 41, 59, 4, 3);
prop('block', 52, 60, 3, 2);
prop('plates', 38, 70, 5, 2);
prop('bars', 47, 70, 5, 2);
prop('curved', 55, 69, 4, 3);

// 11. Fitting-out quay (艤装岸壁, x:66..104, y:51..81, tier 2) with a work pontoon
building(70, 55, 15, 12, '#');
fill(78, 56, 1, 10, '#');
fill(79, 56, 5, 10, '_');
gaps([[70, 60, 1, 2], [74, 55, 2, 1], [78, 58], [78, 63], [81, 55], [84, 61, 1, 2], [73, 66, 2, 1], [81, 66]],
  [[70, 57], [76, 55], [84, 57], [71, 66], [83, 66]]);
const quay = { x: 95, y: 54, w: 9, h: 16 };
fill(98, 54, 6, 16, '.');
prop('boxes', 88, 55, 2, 4);
prop('anchor', 92, 63, 3, 3);
prop('chain', 87, 65, 3, 2);
prop('shaft', 98, 56, 1, 5);
prop('pipes', 97, 66, 5, 2);
fill(44, 51, 4, 2, 'v');
prop('timber', 56, 50, 3, 1);
prop('timber', 64, 64, 1, 3);
prop('bars', 71, 69, 5, 1);
prop('timber', 79, 73, 3, 1);
const pontoon = { x: 72, y: 77, w: 15, h: 4, bridges: [[75, 76, 2, 1], [83, 76, 2, 1]] };
fill(pontoon.x, pontoon.y, pontoon.w, pontoon.h, '.');
for (const b of pontoon.bridges) fill(...b, '.');
prop('cabin', 78, 78, 3, 2);
prop('chain', 85, 79, 1, 1);

// 12. Lighthouse mole, wave breakers along both sides
fill(50, 76, 9, 7, '.');
prop('light', 53, 80, 3, 3);
prop('tetra', 50, 78, 1, 5);
prop('tetra', 58, 77, 1, 6);

scatter({
  // steel yard
  K: [[17, 4], [10, 15], [8, 20], /* gate */ [56, 12], [44, 18], /* workshop */ [75, 9], /* berth */ [13, 47], [3, 31],
    /* hall */ [43, 39], [55, 34], /* dock */ [72, 44], [80, 40], [69, 48], /* ways */ [7, 68], [24, 71],
    /* paint shop */ [46, 63], [50, 58], [52, 71], /* quay */ [72, 61], [97, 68], [74, 79]],
  X: [[22, 15], [23, 9], [16, 20], [62, 12], [70, 15], [85, 15], [77, 15], [93, 9], [14, 32], [10, 37], [22, 41], [13, 41],
    [60, 31], [60, 46], [72, 31], [91, 31], [85, 35], [9, 61], [19, 58], [32, 62],
    [37, 56], [45, 65], [57, 65], [60, 62], [77, 65], [102, 65], [82, 78]],
  L: [[28, 15], [41, 5], [62, 5], [77, 5], [79, 15], [28, 34], [36, 41], [36, 46], [56, 26], [28, 58], [3, 69], [47, 56], [49, 65], [71, 56], [71, 65]],
  F: [[28, 19], [35, 5], [56, 5], [36, 30], [41, 31], [55, 46], [28, 62], [51, 56], [83, 65], [79, 56]],
  M: [[41, 11], [70, 5], [40, 46], [36, 26], [77, 35], [32, 58], [49, 56], [37, 65], [80, 65]],
  W: [[85, 5], [16, 29], [46, 29], [60, 26], [91, 44], [76, 56], [99, 55]],
  S: [[79, 5], [46, 26], [51, 26], [57, 56], [83, 57]],
  B: [[13, 11], [45, 7], [88, 22], [7, 38], [24, 49], [90, 41], [81, 27], [19, 67], [39, 73], [60, 54], [86, 69], [93, 58]],
});

const zones = [
  { id: 'steel', name: '鋼材置場', rect: [1, 1, 32, 25], tier: 1 },
  { id: 'gate', name: '資材搬入区', rect: [33, 1, 33, 23], tier: 1 },
  { id: 'foundry', name: '艤装工場', rect: [66, 1, 32, 24], tier: 2 },
  { id: 'cranes', name: 'クレーン軌道', rect: [1, 26, 32, 27], tier: 2 },
  { id: 'assembly', name: '船体組立棟', rect: [33, 24, 33, 26], tier: 3 },
  { id: 'drydock', name: '第一乾ドック', rect: [66, 25, 32, 26], tier: 2 },
  { id: 'slipway', name: '南船台', rect: [1, 53, 32, 30], tier: 1 },
  { id: 'paintshop', name: '塗装・溶接棟', rect: [33, 50, 33, 26], tier: 2 },
  { id: 'mole', name: '艤装岸壁', rect: [66, 51, 39, 31], tier: 2 },
];

// 13. Paint on the ground
for (const p of props) if (p.y < 22 && p.x < 33) decal('bay', p.x - 0.5, p.y - 0.5, p.w + 1, p.h + 1);
decal('bay', 35.4, 17.4, 7.2, 4.2);
for (const [no, x, y, h] of [[14, 8.2, 27.3, 2.6], [14, 43, 44.2, 1.8], [1, 10.1, 5.4, 1.3], [2, 24.2, 11.6, 1.3], [3, 10.8, 16.4, 1.3], [4, 17.4, 21.6, 1.3]]) decal('number', x, y, h * 1.5, h, { no });
decal('loft', 36, 26, 6, 6);                                          // full-size frame lines on the mould loft floor
decal('lane', 36, 35.6, 25, 2.8);
decal('spray', 40.3, 58.3, 5.4, 4.4); decal('spray', 51.3, 59.3, 4.4, 3.4); decal('spray', 38, 61, 2, 3); decal('spray', 53.5, 63, 3, 1.6);
decal('hatch', 46.5, 48.1, 5, 1.6); decal('hatch', 62.2, 34, 1.6, 4); decal('hatch', 33.2, 36, 1.6, 4); decal('hatch', 4.6, 50, 2.8, 3); decal('hatch', 24.6, 50, 2.8, 3);
decal('trench', 33.4, 24, 0.5, 25); decal('trench', 34, 53.6, 28, 0.5); decal('trench', 24.2, 53, 0.5, 20); decal('trench', 67, 18.6, 27, 0.5);
decal('gate', 46, 0, 6, 1);
decal('wreck', 99, 5, 9, 15, { len: 14, a: 1.32 }); decal('wreck', 36, 77, 13, 6, { len: 11, a: -0.2 });
decal('tally', 48.9, 39.2, 1.2, 0.7); decal('tally', 90.3, 39.6, 1.2, 0.7); decal('tally', 13.6, 53.2, 1.2, 0.7);   // the foreman's "no leaks": three knocks, a pause, two
for (const l of [[21, 18, 'w'], [26, 20, 's'], [42, 9, 'e'], [55, 7, 'w'], [58, 13, 's'], [75, 16, 's'], [84, 16, 's'], [86, 9, 'e'],
  [35, 35, 'w'], [35, 40, 'w'], [61, 33, 'e'], [61, 38, 'e'], [46, 47, 's'], [51, 47, 's'], [47, 31, 's'], [51, 31, 's'],
  [27, 61, 'w'], [36, 59, 'w'], [58, 62, 'e'], [43, 55, 'n'], [55, 55, 'n'], [70, 62, 'w'], [76, 55, 'n'], [84, 60, 'e']]) lamp(...l);

const extracts = [
  { id: 'slip', name: '南船台', rect: [3, 78, 4, 4], kind: 'always' },
  { id: 'beacon', name: '防波堤灯台', rect: [52, 77, 5, 3], kind: 'chance', p: 0.5 },
  { id: 'freight_gate', name: '資材搬出門', rect: [47, 1, 4, 3], kind: 'paid', cost: 5000 },
  { id: 'crane_barge', name: '起重機船', rect: [99, 58, 4, 4], kind: 'switch', switchId: 'sw_flood', delay: 50 },
];

const switches = [{ id: 'sw_flood', name: '水門制御盤', x: 58, y: 44 }];

const playerSpawns = [
  [2, 3], [30, 2], [73, 2], [96, 23], [94, 73], [69, 74], [39, 74], [26, 78], [2, 59],
].map(([x, y]) => { mark(x, y, 'P'); return { x, y }; });

const aiSpawns = [
  [16, 17, 'stray', 1, 'steel'],
  [25, 23, 'stray', 1, 'steel'],
  [50, 19, 'stray', 1, 'gate'],
  [82, 12, 'stray', 2, 'foundry'],
  [13, 38, 'stray', 1, 'cranes'],
  [67, 37, 'stray', 1, 'drydock'],   // between the hall gate and the stairs of the dock
  [80, 41, 'stray', 1, 'drydock'],
  [18, 60, 'stray', 2, 'slipway'],
  [52, 59, 'stray', 2, 'paintshop'],
  [81, 57, 'stray', 2, 'mole'],
  [38, 29, 'warden', 1, 'assembly'],
  [58, 30, 'warden', 1, 'assembly'],
  [39, 43, 'warden', 2, 'assembly'],
  [56, 44, 'warden', 1, 'assembly'],
  [66, 27, 'rival', 1, 'drydock'],
  [30, 53, 'rival', 1, 'slipway'],
].map(([x, y, faction, n, zone]) => ({ x, y, faction, n, zone }));

const boss = { x: 49, y: 36, guards: 3, name: '鯨骨' };

const map = {
  id: 'shipyard', name: '黒崎造船所', nameEn: 'Kurosaki Shipyard', hint: '水門制御盤は組立棟の南東', minLevel: 5,
  rows: grid.map((row) => row.join('')),
  zones, extracts, switches, playerSpawns, aiSpawns, boss,
  quay, dock, crane, berth, pontoon, weigh, ways, rails, keel, shells, ribs, props, decals,
};

const report = checkMap(map);
if (process.argv.includes('--print')) console.log('    ' + Array.from({ length: 11 }, (_, i) => String(i * 10).padEnd(10)).join('') + '\n' + map.rows.map((r, i) => String(i).padStart(3) + ' ' + r).join('\n'));
console.log(formatReport(report, map));
if (!report.ok) process.exitCode = 1;
else {
  const dest = process.argv.find((a) => a.startsWith('--out='))?.slice(6);
  const file = dest ? resolve(dest) : fileURLToPath(new URL('../js/data/map_shipyard.js', import.meta.url));
  const lines = ['// 黒崎造船所 (110 × 84). Generated by tools/mapgen_shipyard.mjs. See docs/SPEC.md §3.7.', 'export default {'];
  for (const [key, value] of Object.entries(map)) {
    if (Array.isArray(value)) {
      lines.push('  ' + key + ': [', ...value.map((v) => '    ' + JSON.stringify(v) + ','), '  ],');
    } else lines.push('  ' + key + ': ' + JSON.stringify(value) + ',');
  }
  writeFileSync(file, lines.join('\n') + '\n};\n');
}
