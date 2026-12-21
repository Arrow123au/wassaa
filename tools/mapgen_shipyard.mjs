#!/usr/bin/env node
// 黒崎造船所 (Kurosaki Shipyard, 110 × 84) — graving drydock, crane rails, hull assembly hall and fitting-out quay.
// node tools/mapgen_shipyard.mjs [--out=js/data/map_shipyard.js] [--print]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { makeRng } from '../js/core/util.js';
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

const rails = [];
const keelBlocks = [];
function rail(x, y, length, vertical = false) {
  const w = vertical ? 2 : length, h = vertical ? length : 2;
  rails.push({ x, y, w, h, vertical });
}
function keel(x, y, w, h) {
  fill(x, y, w, h, 'c');
  keelBlocks.push({ x, y, w, h });
}

// 1. Base terrain, service roads, borders & waterfront
fill(0, 0, W, H, ':');
fill(3, 3, 94, 72, '.');
// Main haul roads
fill(1, 22, 95, 3, ',');
fill(1, 50, 95, 3, ',');
fill(31, 1, 3, 74, ',');
fill(64, 1, 3, 73, ',');
fill(46, 1, 6, 22, ',');

// Outer perimeter sealing (BORDER_OK: #%HfT~)
fill(0, 0, W, 1, 'f');
fill(0, 1, 1, H - 1, '#');
fill(1, H - 1, W - 1, 1, 'f');
// East harbor sea & south bay
fill(98, 0, 12, H, '~');
fill(35, 76, 75, 8, '~');
// South breakwater mole leading to lighthouse (chance extract: beacon)
fill(50, 75, 9, 6, '.');
fill(51, 81, 7, 1, '#');
// Fitting-out quay jutting into east harbor (switch extract: crane_barge)
const quay = { x: 95, y: 54, w: 9, h: 16, gangways: [56, 65] };
fill(93, 53, 5, 19, '~');
for (const gy of quay.gangways) fill(93, gy, 3, 3, '.');
fill(quay.x, quay.y, quay.w, quay.h, '.');

// Seeded weeds & gravel wear on yards
fill(2, 62, 27, 20, ':');
fill(2, 72, 16, 10, '"');
for (let y = 1; y < H - 1; y++) for (let x = 1; x < 97; x++) {
  if (grid[y][x] === ':' && rng.chance(0.08)) grid[y][x] = '"';
  else if (grid[y][x] === '.' && rng.chance(0.035)) grid[y][x] = ':';
}

// 2. NW: Steel Plate Yard (鋼材置場, x:1..32, y:1..25, tier 1)
fill(5, 5, 5, 2, 'H'); fill(14, 5, 5, 2, 'H'); fill(23, 6, 4, 2, 'H');
fill(6, 12, 4, 2, 'H'); fill(15, 12, 5, 2, 'H');
building(22, 12, 8, 8, '%', '_');
gaps([[22, 15], [26, 19]], [[25, 12], [29, 16]]);
fill(4, 18, 3, 2, 'c'); fill(12, 18, 3, 1, 'c'); fill(18, 17, 2, 3, 'v');
for (const [tx, ty] of [[2, 3], [2, 10], [9, 2]]) mark(tx, ty, 'T');
scatter({
  K: [[5, 8], [15, 9], [11, 15]],
  X: [[23, 13], [19, 8], [7, 20]],
  L: [[28, 13]],
  F: [[28, 18]],
  B: [[11, 11]],
});

// 3. N-Center: Freight Gate & Weighbridge (資材搬入区, x:33..65, y:1..23, tier 1)
building(35, 5, 9, 10, '%', '_');
gaps([[43, 9], [39, 14]], [[38, 5], [35, 10]]);
building(54, 5, 9, 11, '#');
fill(54, 10, 9, 1, '#');
gaps([[54, 8], [58, 10], [58, 15]], [[57, 5], [62, 12]]);
fill(47, 10, 2, 4, 'v'); fill(44, 17, 3, 2, 'c'); fill(53, 18, 4, 2, 'H');
fill(36, 18, 3, 1, 'c'); fill(60, 19, 2, 2, 'c');
scatter({
  F: [[36, 6], [56, 6]],
  L: [[42, 6], [61, 6]],
  M: [[42, 13]],
  K: [[55, 14], [49, 18]],
  X: [[61, 14]],
  B: [[45, 7]],
});

// 4. NE: Outfitting Foundry (艤装工場, x:66..97, y:1..24, tier 2)
building(69, 4, 18, 14, '#');
fill(78, 5, 1, 12, '#');
gaps([[69, 10], [74, 17], [78, 9], [78, 14], [83, 17], [86, 11]], [[73, 4], [82, 4], [86, 7], [69, 14]]);
fill(89, 6, 4, 2, 'H'); fill(90, 13, 2, 4, 'v'); fill(71, 20, 4, 1, 'c'); fill(82, 20, 4, 1, 'c');
fill(94, 8, 2, 2, 'c'); fill(94, 20, 2, 2, 'c');
scatter({
  W: [[85, 5]],
  S: [[80, 5]],
  X: [[70, 5], [76, 16], [85, 16], [90, 10]],
  K: [[70, 16]],
  L: [[76, 5], [80, 16]],
  M: [[72, 5]],
  B: [[91, 4]],
});

// 5. West: Gantry Crane Tracks (クレーン軌道, x:1..32, y:26..52, tier 2)
rail(5, 27, 24, true);
rail(23, 27, 24, true);
building(9, 29, 12, 9, '#');
gaps([[9, 33], [15, 29], [20, 34], [14, 37]], [[12, 29], [18, 37]]);
fill(8, 41, 5, 2, 'H'); fill(16, 41, 4, 2, 'H');
fill(3, 33, 2, 3, 'c'); fill(3, 44, 2, 3, 'v');
fill(10, 46, 4, 2, 'c'); fill(19, 46, 3, 2, 'c'); fill(27, 34, 2, 3, 'H'); fill(27, 43, 2, 2, 'c');
scatter({
  X: [[10, 30], [19, 36], [15, 44], [26, 30]],
  K: [[10, 36], [7, 44]],
  W: [[19, 30]],
  L: [[14, 30]],
  B: [[6, 28], [26, 39]],
});

// 6. Center HQ (Tier 3): Hull Assembly Hall (船体組立棟, x:33..65, y:24..49, tier 3)
building(35, 25, 27, 23, '#');
fill(41, 26, 1, 21, '#');
fill(55, 26, 1, 21, '#');
fill(36, 33, 5, 1, '#');
fill(36, 40, 5, 1, '#');
fill(56, 33, 5, 1, '#');
fill(56, 40, 5, 1, '#');
fill(42, 41, 13, 1, '#');
fill(49, 42, 1, 5, '#');
fill(36, 26, 5, 7, '_');
fill(36, 41, 5, 6, '_');
fill(56, 41, 5, 6, '_');
// Vault (45..52, 25..31) with door D at (49, 31)
building(45, 25, 8, 7, '#', '_');
mark(49, 31, 'D', '#');
gaps(
  [
    [38, 25], [58, 25], [35, 36], [35, 37], [61, 36], [61, 43], [45, 47], [58, 47],
    [38, 33], [38, 40], [41, 29], [41, 36], [41, 44],
    [44, 41], [52, 41], [49, 44],
    [55, 30], [55, 36], [55, 44], [58, 33], [58, 40],
  ],
  [[35, 29], [35, 44], [39, 47], [53, 47], [61, 29], [61, 39]]
);
fill(44, 35, 2, 2, 'c'); fill(51, 35, 2, 2, 'c'); fill(46, 38, 4, 1, 'c');
scatter({
  S: [[46, 26], [51, 26]],
  W: [[46, 29], [53, 33]],
  M: [[36, 31], [60, 41]],
  F: [[40, 26], [36, 46], [53, 46]],
  L: [[36, 35], [60, 26], [47, 46]],
  K: [[40, 41], [56, 38]],
  X: [[56, 28], [60, 46]],
});

// 7. East: Graving Drydock No. 1 (第一乾ドック, x:66..97, y:25..50, tier 2)
const drydock = { x: 70, y: 28, w: 23, h: 19 };
fill(70, 28, 23, 19, '#');
fill(71, 29, 21, 17, '=');
fill(93, 31, 5, 13, '~');
fill(92, 31, 1, 13, '#');
fill(70, 35, 1, 5, '+');
fill(77, 28, 3, 1, '+');
fill(86, 28, 3, 1, '+');
fill(77, 46, 3, 1, '+');
fill(86, 46, 3, 1, '+');
keel(75, 36, 3, 2);
keel(81, 36, 3, 2);
keel(87, 36, 3, 2);
fill(74, 31, 3, 2, 'H');
fill(85, 42, 4, 2, 'H');
fill(68, 31, 1, 3, 'c');
fill(68, 42, 1, 3, 'c');
fill(94, 26, 2, 2, 'c');
fill(94, 47, 2, 2, 'c');
rail(68, 26, 26, false);
rail(68, 48, 26, false);
scatter({
  X: [[72, 30], [83, 30], [90, 44]],
  K: [[72, 44], [80, 43], [90, 30]],
  W: [[91, 37]],
  M: [[75, 44]],
  B: [[68, 38], [82, 26]],
});

// 8. SW: South Slipway (南船台, x:1..32, y:53..82, tier 1)
building(10, 56, 15, 10, '%');
fill(17, 57, 1, 8, '%');
fill(18, 57, 6, 8, '_');
gaps([[10, 60], [14, 56], [17, 61], [21, 56], [24, 61], [14, 65]], [[10, 58], [21, 65]]);
fill(3, 55, 3, 2, 'H'); fill(27, 57, 3, 2, 'H');
fill(5, 68, 3, 2, 'v'); fill(14, 70, 4, 2, 'c'); fill(23, 69, 3, 2, 'H');
fill(12, 77, 3, 2, 'c'); fill(24, 76, 3, 2, 'c');
for (const [tx, ty] of [[3, 65], [3, 74], [16, 74], [28, 66], [29, 75]]) {
  mark(tx, ty, 'T');
  if (grid[ty][tx + 1] === ':' || grid[ty][tx + 1] === '"') mark(tx + 1, ty, 'T');
}
scatter({
  M: [[19, 58]],
  F: [[23, 63]],
  L: [[11, 57], [23, 57]],
  X: [[11, 64], [16, 64], [26, 63]],
  K: [[6, 62], [19, 70]],
  B: [[20, 67]],
});

// 9. S-Center: Paint & Welding Shop (塗装・溶接棟, x:33..65, y:50..75, tier 2)
building(36, 55, 22, 12, '%');
fill(47, 56, 1, 10, '%');
gaps([[36, 60], [41, 55], [47, 59], [47, 63], [53, 55], [57, 61], [42, 66], [52, 66]],
  [[36, 57], [44, 55], [50, 55], [57, 57], [39, 66], [55, 66]]);
fill(34, 69, 4, 2, 'H'); fill(43, 70, 3, 2, 'c'); fill(51, 70, 3, 2, 'v');
fill(60, 57, 3, 3, 'H'); fill(60, 66, 2, 3, 'c');
fill(51, 76, 1, 2, 'c'); fill(57, 76, 1, 2, 'c');
scatter({
  S: [[56, 56]],
  M: [[48, 56], [37, 65]],
  X: [[37, 56], [45, 65], [56, 65], [60, 62]],
  K: [[42, 60], [51, 60], [47, 69]],
  L: [[45, 56], [49, 65]],
  F: [[51, 56]],
  B: [[39, 72], [62, 54]],
});

// 10. SE: Fitting-out Quay & Harbour Master (艤装岸壁, x:66..104, y:51..81, tier 2)
building(69, 55, 16, 12, '#');
fill(77, 56, 1, 10, '#');
fill(78, 56, 6, 10, '_');
gaps([[69, 60], [73, 55], [77, 59], [77, 63], [81, 55], [84, 61], [73, 66], [81, 66]],
  [[69, 57], [75, 55], [84, 57], [71, 66], [83, 66]]);
fill(87, 56, 3, 3, 'H'); fill(87, 64, 2, 3, 'v');
fill(71, 70, 4, 2, 'H'); fill(79, 70, 3, 2, 'c'); fill(86, 70, 4, 2, 'H');
fill(96, 55, 2, 3, 'H'); fill(96, 65, 2, 3, 'H'); fill(100, 55, 2, 2, 'c'); fill(100, 65, 2, 2, 'c');
scatter({
  S: [[83, 57]],
  W: [[75, 56], [98, 55]],
  F: [[83, 65], [79, 57]],
  L: [[70, 56], [70, 65]],
  M: [[80, 65]],
  X: [[75, 65], [88, 61], [97, 62]],
  K: [[72, 61], [77, 71], [96, 68]],
  B: [[84, 70], [91, 54]],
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

const extracts = [
  { id: 'slip', name: '南船台', rect: [6, 78, 4, 4], kind: 'always' },
  { id: 'beacon', name: '防波堤灯台', rect: [52, 77, 5, 3], kind: 'chance', p: 0.5 },
  { id: 'freight_gate', name: '資材搬出門', rect: [47, 1, 4, 3], kind: 'paid', cost: 5000 },
  { id: 'crane_barge', name: '起重機船', rect: [99, 58, 4, 4], kind: 'switch', switchId: 'sw_flood', delay: 50 },
];

const switches = [{ id: 'sw_flood', name: '水門制御盤', x: 58, y: 44 }];

const playerSpawns = [
  [19, 4], [73, 3], [94, 17], [95, 45], [91, 73], [65, 72], [36, 72], [18, 79], [3, 59],
].map(([x, y]) => { mark(x, y, 'P'); return { x, y }; });

const aiSpawns = [
  [13, 16, 'stray', 1, 'steel'],
  [27, 17, 'stray', 1, 'steel'],
  [49, 15, 'stray', 1, 'gate'],
  [82, 12, 'stray', 2, 'foundry'],
  [15, 34, 'stray', 1, 'cranes'],
  [22, 48, 'stray', 1, 'cranes'],
  [82, 39, 'stray', 2, 'drydock'],
  [15, 62, 'stray', 1, 'slipway'],
  [44, 62, 'stray', 2, 'paintshop'],
  [75, 61, 'stray', 2, 'mole'],
  [38, 29, 'warden', 1, 'assembly'],
  [58, 30, 'warden', 1, 'assembly'],
  [39, 43, 'warden', 2, 'assembly'],
  [53, 45, 'warden', 1, 'assembly'],
  [64, 17, 'rival', 1, 'gate'],
  [76, 68, 'rival', 1, 'mole'],
].map(([x, y, faction, n, zone]) => ({ x, y, faction, n, zone }));

const boss = { x: 49, y: 36, guards: 3, name: '鯨骨' };

const map = {
  id: 'shipyard', name: '黒崎造船所', nameEn: 'Kurosaki Shipyard', hint: '水門制御盤は組立棟の南東', minLevel: 5,
  rows: grid.map((row) => row.join('')),
  zones, extracts, switches, playerSpawns, aiSpawns, boss, drydock, quay, rails, keelBlocks,
};

const report = checkMap(map);
if (process.argv.includes('--print')) console.log(map.rows.map((r, i) => String(i).padStart(2) + ' ' + r).join('\n'));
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
