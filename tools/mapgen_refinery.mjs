#!/usr/bin/env node
// 潮見製油所 — fixed site plan, seeded surface wear and vegetation.
// node tools/mapgen_refinery.mjs [--out=js/data/map_refinery.js] [--print]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { makeRng } from '../js/core/util.js';
import { checkMap, formatReport } from './mapcheck.mjs';

const W = 100, H = 80;
const rng = makeRng(0x5348494f);
const grid = Array.from({ length: H }, () => Array(W).fill('.'));
const tanks = [], racks = [];
const flare = { x: 72, y: 13, r: 3 };
const floor = '",.:_=';
function fill(x, y, w, h, c) {
  if (x < 0 || y < 0 || x + w > W || y + h > H) throw Error('Outside map: ' + [x, y, w, h]);
  for (let j = y; j < y + h; j++) grid[j].fill(c, x, x + w);
}
function mark(x, y, c, over = floor) {
  if (!over.includes(grid[y][x])) throw Error('Cannot put ' + c + ' on ' + grid[y][x] + ' at ' + [x, y]);
  grid[y][x] = c;
}
function scatter(groups) {
  for (const [ch, pts] of Object.entries(groups)) for (const [x, y] of pts) mark(x, y, ch);
}
function building(x, y, w, h, wall = '#', base = '=') {
  fill(x, y, w, h, wall);
  fill(x + 1, y + 1, w - 2, h - 2, base);
}
function gaps(doors, windows = []) {
  for (const [x, y] of doors) mark(x, y, '+', '#%');
  for (const [x, y] of windows) mark(x, y, 'w', '#%');
}
// Collision and static art share the same footprints. Racks are low cover, not sight blockers.
function rack(x, y, length, vertical = false) {
  const w = vertical ? 1 : length, h = vertical ? length : 1;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) mark(i, j, 'c');
  racks.push({ x, y, w, h });
}
function cylinder({ x, y, r }) {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.hypot(i, j) < r + 0.4) mark(x + i, y + j, '#');
  }
}

// Two service roads cross a peninsula. A tidal causeway runs out past the south seawall.
fill(0, 0, W, H, ':');
fill(3, 4, 83, 65, '.');
fill(1, 36, 87, 5, ',');
fill(30, 1, 4, 70, ',');
fill(60, 1, 5, 69, ',');
fill(29, 20, 54, 4, ',');
fill(42, 1, 4, 20, ',');
fill(8, 48, 78, 4, ',');
fill(0, 0, W, 1, 'f');
fill(0, 1, 1, H - 1, '#');
fill(1, H - 1, W - 1, 1, 'f');
fill(88, 0, 12, H, '~');
fill(82, 25, 6, 9, '~');
fill(36, 72, 64, 8, '~');
fill(47, 72, 9, 3, ':');
fill(49, 75, 5, 3, ':');
fill(4, 5, 24, 23, ':');
fill(65, 4, 20, 15, ':');
fill(2, 67, 26, 12, '"');
for (let y = 1; y < H - 1; y++) for (let x = 1; x < 88; x++) {
  if (grid[y][x] === ':' && rng.chance(0.09)) grid[y][x] = '"';
  else if (grid[y][x] === '.' && rng.chance(0.034)) grid[y][x] = ':';
}

// North-west tank farm. Curved sight breaks, two crossovers and a straight exposed fire lane.
for (const [x, y, r] of [[10, 10, 4], [22, 10, 4], [8, 22, 3], [18, 22, 4], [26, 24, 2]]) {
  const tank = { x, y, r };
  cylinder(tank);
  tanks.push(tank);
}
rack(5, 16, 8); rack(17, 16, 10); rack(15, 6, 6, true);
rack(11, 28, 6); rack(24, 29, 5);
fill(2, 10, 1, 6, 'f'); fill(5, 30, 4, 1, '#');
scatter({ X: [[6, 15], [24, 17], [14, 24], [27, 10]], K: [[4, 20], [20, 5], [9, 27]], B: [[16, 14]] });

// Truck dispatch, scale house, paid checkpoint.
building(35, 7, 6, 10, '%', '_');
building(49, 6, 10, 11);
fill(49, 11, 10, 1, '#');
gaps([[40, 12], [37, 16], [49, 9], [53, 11], [55, 16]], [[40, 9], [35, 14], [52, 6], [58, 13]]);
fill(42, 14, 2, 4, 'v'); fill(46, 5, 1, 4, '#'); fill(38, 3, 2, 2, 'c');
fill(59, 1, 3, 2, 'H'); fill(33, 18, 3, 1, 'c');
scatter({ F: [[36, 8], [51, 7]], L: [[39, 15], [57, 7]], M: [[39, 10]], K: [[50, 15], [46, 18]], X: [[56, 12]], B: [[47, 12]] });

// Flare enclosure with a broken fence and a small fire response station.
cylinder(flare);
fill(67, 7, 10, 1, 'f'); fill(67, 8, 1, 5, 'f'); fill(77, 11, 1, 6, 'f');
rack(65, 15, 4, true); rack(69, 18, 6);
building(79, 4, 7, 10, '%');
gaps([[79, 9], [82, 13]], [[81, 4], [85, 10]]);
fill(64, 4, 2, 3, 'v'); fill(78, 19, 5, 2, 'H');
scatter({ L: [[80, 5], [84, 12]], M: [[84, 6]], X: [[78, 14], [68, 9]], K: [[76, 5], [84, 21]], B: [[68, 17]] });

// West drainage channel. Two ways around the pump room lead back to the permanent exit.
fill(1, 33, 10, 2, '~'); fill(1, 43, 11, 2, '~');
fill(7, 36, 2, 2, 'c'); fill(14, 39, 4, 2, 'v'); fill(3, 25, 1, 4, 'v');
building(14, 31, 14, 7);
fill(21, 31, 1, 7, '#');
gaps([[14, 34], [21, 35], [25, 31], [24, 37]], [[19, 31], [16, 37], [27, 34]]);
rack(8, 41, 5); rack(21, 41, 5); rack(27, 43, 4, true);
fill(15, 46, 5, 2, 'H'); fill(2, 48, 4, 1, '#');
scatter({ X: [[15, 32], [26, 36], [22, 42], [5, 47]], K: [[18, 36], [16, 45], [10, 35]],
  L: [[23, 32]], W: [[22, 36]], B: [[11, 38], [24, 48]] });

// Central control block: the inner guard room and card vault are flanked by two
// service corridors. The emergency panel is in the south-east generator bay.
building(35, 25, 25, 22);
fill(41, 26, 1, 20, '#'); fill(54, 26, 1, 20, '#');
fill(36, 32, 5, 1, '#'); fill(36, 39, 5, 1, '#');
fill(55, 33, 4, 1, '#'); fill(55, 39, 4, 1, '#');
fill(42, 40, 12, 1, '#'); fill(49, 41, 1, 5, '#');
fill(36, 26, 5, 6, '_'); fill(36, 40, 5, 6, '_'); fill(50, 41, 4, 5, '_');
building(44, 25, 8, 7, '#', '_');
mark(48, 31, 'D', '#');
gaps([[38, 25], [56, 25], [35, 36], [35, 37], [59, 34], [59, 42], [46, 46], [57, 46],
  [38, 32], [39, 39], [41, 29], [41, 34], [41, 43], [43, 40], [51, 40],
  [49, 43], [54, 31], [54, 37], [54, 44], [56, 33], [57, 39]],
  [[35, 28], [35, 42], [39, 46], [52, 46], [59, 28], [59, 37]]);
fill(44, 35, 2, 2, 'c'); fill(50, 37, 3, 1, 'c'); fill(46, 42, 1, 2, '#');
scatter({ S: [[45, 26], [50, 26]], W: [[45, 29], [52, 33]], M: [[36, 30], [53, 41]],
  F: [[39, 26], [36, 45], [51, 45]], L: [[36, 34], [58, 26], [48, 45]],
  K: [[40, 40], [55, 38]], X: [[55, 30], [58, 45]] });

// Eastern cooling loop: pipes can be fired over at close range. The two small
// settling tanks break the sight line all the way down the coastal road.
for (const y of [30, 41]) {
  const tank = { x: 73, y, r: 3, cooling: true };
  cylinder(tank);
  tanks.push(tank);
}
rack(67, 25, 8, true); rack(65, 36, 6); rack(76, 35, 6); rack(78, 39, 6, true);
rack(65, 45, 6); rack(76, 25, 5);
fill(80, 37, 2, 4, 'H'); fill(83, 38, 2, 4, 'v'); fill(80, 46, 4, 1, '#');
scatter({ X: [[68, 29], [75, 35], [79, 43]], K: [[66, 40], [77, 31], [74, 46]],
  W: [[80, 27]], B: [[73, 36]], M: [[83, 43]] });

// Repair shop and infirmary. Tree groups conceal the outside path along the bank.
building(8, 54, 19, 12, '%');
fill(19, 55, 1, 10, '%'); fill(20, 55, 6, 10, '_'); fill(20, 60, 6, 1, '%');
gaps([[8, 60], [12, 54], [13, 54], [19, 57], [19, 63], [22, 60], [26, 62], [15, 65]],
  [[8, 56], [11, 65], [23, 54], [26, 58], [22, 65]]);
fill(13, 58, 2, 4, 'v'); fill(16, 56, 2, 1, 'c');
fill(2, 53, 3, 2, 'H'); fill(28, 58, 2, 4, 'H'); fill(30, 71, 3, 2, 'v');
scatter({ S: [[25, 55]], M: [[20, 55], [25, 61]], X: [[9, 55], [16, 61], [17, 64]],
  F: [[23, 64]], K: [[10, 58], [7, 66], [26, 68]], L: [[9, 64], [18, 55]], B: [[29, 55]] });
for (const [x, y] of [[4, 63], [4, 73], [10, 70], [14, 75], [20, 69], [26, 74], [34, 76]]) {
  mark(x, y, 'T');
  mark(x + 1, y + rng.int(-1, 1), 'T');
}

// Staggered process lines — several turning points instead of a single firing lane.
for (const [x, y, len] of [[34, 54, 9], [47, 54, 8], [37, 59, 10], [51, 59, 8],
  [33, 64, 7], [44, 64, 10], [39, 69, 6], [51, 69, 8]]) rack(x, y, len);
fill(34, 57, 2, 4, 'H');
fill(47, 61, 3, 2, '#'); fill(56, 53, 2, 3, 'v');
fill(35, 68, 2, 3, 'H'); fill(58, 65, 2, 3, 'H');
fill(47, 71, 2, 1, 'c'); fill(54, 72, 2, 1, 'c');
scatter({ X: [[36, 58], [44, 60], [45, 69], [55, 63]], K: [[41, 63], [57, 57], [50, 70]],
  W: [[37, 70]], B: [[42, 57], [53, 66]] });

// Tanker pier. Two gangways reach the loading platform. Leave the last four columns
// as a clear north/south channel so the tug can actually come alongside.
const pier = { x: 87, y: 47, w: 9, h: 17, gangways: [49, 58] };
fill(82, 47, 6, 21, '~');
for (const y of pier.gangways) fill(82, y, pier.x - 82, 4, '.');
fill(pier.x, pier.y, pier.w, pier.h, '.');
rack(81, 49, 6); rack(83, 61, 5); rack(90, 56, 5);
fill(88, 53, 2, 4, 'H'); fill(92, 48, 2, 2, 'c'); fill(91, 60, 3, 2, 'H');
building(67, 54, 12, 10);
fill(72, 55, 1, 8, '#');
gaps([[67, 60], [70, 54], [72, 57], [75, 63], [78, 59]], [[67, 56], [69, 63], [75, 54], [78, 56]]);
fill(68, 67, 6, 2, 'H'); fill(80, 55, 1, 3, 'c'); fill(83, 69, 3, 1, 'c');
scatter({ S: [[77, 55]], L: [[68, 55], [71, 62]], F: [[76, 62]], K: [[64, 55], [74, 67], [88, 58], [93, 62]],
  X: [[73, 61], [89, 48]], W: [[90, 50]], B: [[79, 62]] });

const zones = [
  { id: 'tanks', name: '貯蔵タンク群', rect: [1, 1, 29, 29], tier: 1 },
  { id: 'dispatch', name: '出荷場', rect: [30, 1, 30, 23], tier: 1 },
  { id: 'flare', name: 'フレア塔', rect: [60, 1, 28, 23], tier: 2 },
  { id: 'pumps', name: '送油ポンプ室', rect: [1, 30, 30, 22], tier: 1 },
  { id: 'control', name: '中央制御棟', rect: [33, 24, 28, 24], tier: 3 },
  { id: 'cooling', name: '冷却槽', rect: [61, 24, 27, 23], tier: 2 },
  { id: 'repair', name: '整備工場', rect: [1, 52, 30, 27], tier: 2 },
  { id: 'pipes', name: '配管回廊', rect: [31, 48, 31, 24], tier: 1 },
  { id: 'jetty', name: 'タンカー桟橋', rect: [62, 47, 34, 25], tier: 2 },
];
const extracts = [
  { id: 'outfall', name: '西放水路', rect: [1, 37, 4, 4], kind: 'always' },
  { id: 'shoal', name: '干潮の浅瀬', rect: [49, 75, 5, 3], kind: 'chance', p: 0.55 },
  { id: 'dispatch_gate', name: '北搬出門', rect: [42, 1, 4, 3], kind: 'paid', cost: 4000 },
  { id: 'tug', name: '連絡曳船', rect: [91, 52, 4, 4], kind: 'switch', switchId: 'sw_power', delay: 45 },
];
const switches = [{ id: 'sw_power', name: '非常電源', x: 55, y: 41 }];
// Keep initial AI distances comparable: Raid picks the safest of five shuffled candidates.
const playerSpawns = [[6, 5], [21, 4], [70, 6], [85, 19], [86, 41], [81, 66], [21, 72], [2, 55]]
  .map(([x, y]) => { mark(x, y, 'P'); return { x, y }; });
const aiSpawns = [
  [12, 15, 'stray', 1, 'tanks'], [23, 24, 'stray', 1, 'tanks'],
  [46, 12, 'stray', 1, 'dispatch'], [71, 20, 'stray', 2, 'flare'],
  [17, 34, 'stray', 1, 'pumps'], [18, 50, 'stray', 1, 'pumps'],
  [74, 34, 'stray', 2, 'cooling'], [14, 62, 'stray', 1, 'repair'],
  [44, 57, 'stray', 2, 'pipes'], [73, 56, 'stray', 1, 'jetty'],
  [37, 28, 'warden', 1, 'control'], [56, 32, 'warden', 1, 'control'],
  [40, 42, 'warden', 2, 'control'], [52, 45, 'warden', 1, 'control'],
  [31, 17, 'rival', 1, 'dispatch'], [61, 64, 'rival', 1, 'pipes'],
].map(([x, y, faction, n, zone]) => ({ x, y, faction, n, zone }));
const boss = { x: 48, y: 35, guards: 3, name: '残火' };

const map = {
  id: 'refinery', name: '潮見製油所', nameEn: 'Shiomi Refinery', hint: '非常電源は制御棟の南東', minLevel: 3,
  strayCap: 11,   // 28 % less floor than the port
  rows: grid.map((row) => row.join('')),
  zones, extracts, switches, playerSpawns, aiSpawns, boss, tanks, racks, flare, pier,
};
const report = checkMap(map);
if (process.argv.includes('--print')) console.log(map.rows.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
console.log(formatReport(report, map));
if (!report.ok) process.exitCode = 1;
else {
  const dest = process.argv.find((a) => a.startsWith('--out='))?.slice(6);
  const file = dest ? resolve(dest) : fileURLToPath(new URL('../js/data/map_refinery.js', import.meta.url));
  const lines = ['// 潮見製油所 (100 × 80). Generated by tools/mapgen_refinery.mjs. See docs/SPEC.md §3.7.', 'export default {'];
  for (const [key, value] of Object.entries(map)) {
    if (Array.isArray(value)) {
      lines.push('  ' + key + ': [', ...value.map((v) => '    ' + JSON.stringify(v) + ','), '  ],');
    } else lines.push('  ' + key + ': ' + JSON.stringify(value) + ',');
  }
  writeFileSync(file, lines.join('\n') + '\n};\n');
}
