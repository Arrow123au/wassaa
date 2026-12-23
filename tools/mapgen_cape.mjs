#!/usr/bin/env node
// 鴎崎検疫岬 (Kamomezaki Quarantine Cape, 114 × 86): the fogbound Fresnel lighthouse promontory (鴎崎灯台), the abandoned
// pre-war quarantine pavilions (旧検疫病棟), the sunken stone tide cistern (地下潮位渠), the meteorological radio station
// (測候・無線棟, 68.4 MHz) and the eastern cliffside cableway (断崖索道駅).
// Every landmark writes both its collision tiles and the geometry js/render/cape.js paints from.
// node tools/mapgen_cape.mjs [--out=js/data/map_cape.js] [--print]
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { makeRng } from '../js/core/util.js';
import { checkMap, formatReport } from './mapcheck.mjs';

const W = 114, H = 86;
const rng = makeRng(0x4f4d455a);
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
function building(x, y, w, h, wall = '#', base = '_') {
  fill(x, y, w, h, wall);
  fill(x + 1, y + 1, w - 2, h - 2, base);
}

const decals = [];
const decal = (kind, x, y, w, h, extra) => { decals.push({ kind, x, y, w, h, ...extra }); };
function lamp(x, y, dir) {
  const flat = dir === 'e' || dir === 'w', R = 3.5;
  decal('lamp', dir === 'w' ? x - R : dir === 'e' ? x + 1 : x + 0.5 - R, dir === 'n' ? y - R : dir === 's' ? y + 1 : y + 0.5 - R, flat ? R : 2 * R, flat ? 2 * R : R, { dir });
}
function gaps(doors, windows = []) {
  for (const [x, y, w = 1, h = 1] of doors) block(x, y, w, h, '+', '#%');
  for (const [x, y] of windows) mark(x, y, 'w', '#%');
}

const props = [];
const TALL = new Set(['mast', 'autoclave', 'tank', 'winch', 'pillar', 'foghorn', 'boxes']);
function prop(kind, x, y, w, h, extra) {
  block(x, y, w, h, TALL.has(kind) ? 'H' : 'c');
  props.push({ kind, x, y, w, h, ...extra });
}

// 1. Headland terrain, open sea along east & south cliffs, fence & rock walls on north/west neck
fill(0, 0, W, H, ':');
fill(4, 4, 96, 70, '.');
fill(0, 0, W, 1, 'f');
fill(0, 1, 1, H - 1, '#');
// Eastern & southern sea cliffs
fill(103, 0, 11, H, '~');
fill(99, 1, 4, 24, '~');
fill(1, 80, W - 1, 6, '~');
fill(1, 76, 30, 4, '~');
fill(68, 77, 35, 3, '~');
// Coastal grass tufts on gravel slopes
for (let y = 1; y < H - 1; y++) for (let x = 1; x < 103; x++) {
  if (grid[y][x] === ':' && rng.chance(0.26)) grid[y][x] = '"';
}
// Wind-bent coastal pines on outer bluffs
for (const [tx, ty] of [[3, 8], [15, 3], [32, 3], [3, 29], [3, 52], [35, 74], [64, 74]]) mark(tx, ty, 'T');

// 2. Paved headland roads connecting gatehouse -> quarantine courtyard -> lighthouse & cableway
fill(18, 1, 5, 22, ',');
fill(18, 20, 74, 4, ',');
fill(52, 24, 5, 48, ',');
fill(6, 46, 90, 4, ',');
fill(84, 24, 4, 46, ',');

// 3. Zone 1: 検疫検査場 (Gatehouse & Disinfection Arch, x:1..36, y:1..24, tier 1)
building(5, 4, 11, 10, '#', '_');
gaps([[15, 8, 1, 2], [10, 13]], [[5, 8], [10, 4]]);
building(25, 4, 10, 11, '%', '=');
gaps([[25, 9, 1, 2], [30, 14]], [[29, 4], [34, 9]]);
prop('autoclave', 27, 6, 4, 2);
prop('parapet', 7, 17, 5, 1);
prop('parapet', 26, 17, 5, 1);
fill(19, 11, 2, 3, 'v'); // abandoned ambulance at gate

// 4. Zone 2: 測候・無線棟 (Weather & 68.4 MHz Radio Ridge, x:37..69, y:1..23, tier 2)
building(40, 4, 16, 11, '#', '_');
fill(48, 5, 1, 9, '#');
gaps([[40, 9, 1, 2], [44, 14, 2, 1], [48, 8, 1, 2], [52, 14], [55, 9]], [[44, 4], [52, 4], [55, 6]]);
prop('mast', 59, 5, 3, 3);
prop('screen', 59, 11, 2, 2);
prop('screen', 64, 7, 2, 2);
prop('screen', 64, 12, 2, 2);
prop('parapet', 42, 17, 6, 1);
prop('parapet', 58, 17, 6, 1);

// 5. Zone 3: 鴎崎灯台 (Kamomezaki Lighthouse HQ, x:70..102, y:1..25, tier 3)
// Keeper's compound & vault ('D') beside the 4x4 Fresnel tower
building(72, 4, 18, 14, '#', '_');
// Vault (保管庫, 7x6 outer -> 5x4 = 20 interior tiles, sealed except for D at 76,9)
building(73, 4, 7, 6, '#', '_');
mark(76, 9, 'D', '#');
fill(82, 5, 1, 12, '#');
gaps([
  [72, 13, 1, 2], [77, 17, 2, 1], [82, 8, 1, 2], [82, 14], [85, 17, 2, 1], [89, 10, 1, 2],
], [[85, 4], [89, 6], [89, 14]]);
const tower = { x: 92, y: 6, w: 4, h: 4 };
block(tower.x, tower.y, tower.w, tower.h, 'H');
prop('foghorn', 94, 13, 3, 2);
prop('tank', 92, 17, 2, 2);
prop('parapet', 74, 19, 5, 1);
prop('parapet', 91, 21, 5, 1);

// 6. Zone 4: 消毒倉庫区 (Disinfection & Boiler Depot, x:1..33, y:25..50, tier 1)
building(5, 28, 14, 13, '%', '=');
fill(12, 29, 1, 11, '%');
gaps([[5, 34, 1, 2], [9, 40, 2, 1], [12, 33, 1, 2], [15, 40], [18, 34, 1, 2]], [[9, 28], [15, 28], [5, 31]]);
prop('tank', 22, 28, 3, 3);
prop('tank', 27, 28, 3, 3);
prop('autoclave', 22, 35, 5, 2);
prop('boxes', 23, 40, 3, 3);
prop('parapet', 7, 43, 5, 1);
fill(28, 46, 3, 2, 'v');

// 7. Zone 5: 旧検疫病棟 (Quarantine Pavilion Wards, x:34..69, y:24..49, tier 2)
building(36, 26, 14, 17, '#', '_');
fill(37, 34, 12, 1, '#');
gaps([[36, 30, 1, 2], [36, 38, 1, 2], [42, 34, 2, 1], [43, 26, 2, 1], [43, 42, 2, 1], [49, 30, 1, 2], [49, 38, 1, 2]],
  [[39, 26], [47, 26], [39, 42], [47, 42]]);
building(59, 26, 10, 17, '#', '_');
fill(60, 34, 8, 1, '#');
gaps([[59, 30, 1, 2], [59, 38, 1, 2], [63, 34, 2, 1], [63, 26, 2, 1], [63, 42, 2, 1], [68, 30, 1, 2], [68, 38, 1, 2]],
  [[61, 26], [66, 26], [61, 42], [66, 42]]);
decal('cross', 51.5, 31.5, 6, 6);
prop('parapet', 52, 27, 3, 1);
prop('parapet', 52, 41, 3, 1);

// 8. Zone 6: 断崖索道駅 (Cliffside Cableway Station, x:70..102, y:26..52, tier 2)
building(73, 28, 10, 14, '#', '=');
gaps([[73, 34, 1, 2], [78, 28, 2, 1], [78, 41, 2, 1], [82, 34, 1, 2]], [[73, 30], [82, 30], [82, 38]]);
building(90, 29, 8, 12, '%', '='); // winch house holding sw_winch
gaps([[90, 34, 1, 2], [94, 29, 2, 1], [94, 40, 2, 1]], [[97, 32], [97, 37]]);
prop('winch', 92, 31, 3, 2);
const cable = { x: 98, y: 43, w: 5, h: 7 };
fill(cable.x, cable.y, cable.w, cable.h, '=');
prop('boxes', 74, 44, 3, 2);
prop('parapet', 89, 44, 4, 1);
decal('helipad', 72, 45, 7, 7);

// 9. Zone 7: 海食洞の浜 (Sea-Cave Shingle Cove, x:1..33, y:51..79, tier 1)
building(6, 54, 10, 9, '%', '_'); // boatman's Quarantine boathouse
gaps([[15, 58, 1, 2], [10, 62, 2, 1]], [[6, 58], [11, 54]]);
prop('parapet', 20, 54, 5, 1);
prop('boxes', 22, 60, 3, 2);
prop('parapet', 8, 67, 5, 1);
prop('tetra', 2, 70, 1, 5);
prop('tetra', 28, 71, 1, 4);
fill(12, 72, 14, 4, ':'); // shingle boat landing for chance extract

// 10. Zone 8: 地下潮位渠 (Sunken Tide Cistern, x:34..69, y:50..76, tier 2)
const cistern = {
  x: 37, y: 53, w: 28, h: 18, step: 2,
  stairs: [[37, 60, 2, 4, 'w'], [49, 53, 4, 2, 'n'], [63, 60, 2, 4, 'e'], [49, 69, 4, 2, 's']],
};
fill(cistern.x, cistern.y, cistern.w, cistern.h, 'f');
fill(cistern.x + 2, cistern.y + 2, cistern.w - 4, cistern.h - 4, '.');
for (const [sx, sy, sw, sh] of cistern.stairs) fill(sx, sy, sw, sh, '.');
prop('pillar', 43, 58, 2, 2);
prop('pillar', 57, 58, 2, 2);
prop('pillar', 43, 64, 2, 2);
prop('pillar', 57, 64, 2, 2);
prop('parapet', 49, 61, 4, 2);

// 11. Zone 9: 南防潮堤 (South Seawall; 南防潮階段 is the way out at its foot, x:70..102, y:53..79, tier 1)
building(73, 56, 10, 11, '%', '_'); // harbour watch shelter
gaps([[73, 61, 1, 2], [78, 56, 2, 1], [78, 66, 2, 1], [82, 61, 1, 2]], [[75, 56], [82, 58]]);
prop('boxes', 90, 56, 3, 3);
prop('parapet', 89, 63, 5, 1);
prop('tetra', 100, 56, 2, 6);
prop('parapet', 74, 71, 5, 1);
const seawall = { x: 88, y: 71, w: 11, h: 6 };
fill(seawall.x, seawall.y, seawall.w, seawall.h, '.');

// Extra low cover along the long roads and open terraces: outdoors no floor tile lies more than 6 tiles from the next piece
for (const [cx, cy, cw, ch] of [
  [18, 6, 1, 2], [22, 16, 2, 1], [36, 11, 2, 1], [67, 19, 2, 1], [86, 25, 1, 2],
  [31, 35, 2, 1], [17, 47, 2, 1], [34, 47, 2, 1], [69, 47, 2, 1], [86, 51, 2, 1],
  [27, 56, 2, 1], [19, 65, 2, 1], [33, 62, 1, 2], [67, 62, 1, 2], [50, 74, 3, 1],
  [85, 68, 2, 1], [96, 67, 2, 1], [99, 72, 2, 1], [78, 76, 2, 1], [13, 23, 2, 1], [97, 26, 2, 1],
  [42, 50, 2, 1], [52, 50, 2, 1], [62, 50, 2, 1], [97, 51, 2, 1], [20, 21, 2, 1], [40, 74, 2, 1], [60, 72, 2, 1], [22, 73, 2, 1], [8, 74, 2, 1],
]) prop('parapet', cx, cy, cw, ch);

// 12. Containers (total ~98: vault has 2 S + 1 W; 5 S total; 11 B outdoors; all 8 kinds K W M F X S L B)
scatter({
  // Vault (inside x:74..78, y:5..8): MUST be exactly 2 S + 1 W and nothing else!
  S: [/* vault */ [74, 5], [78, 5], /* lighthouse keeper office */ [88, 5], /* weather HQ */ [54, 5], /* pavilion ward */ [48, 27]],
  W: [/* vault */ [76, 5], /* lighthouse */ [88, 16], /* gatehouse */ [33, 5], /* cableway */ [81, 29], /* depot */ [17, 29], /* seawall */ [95, 57], /* cove */ [7, 55]],
  M: [
    [6, 5], [14, 12], [41, 5], [84, 5],
    [37, 27], [48, 33], [37, 41], [60, 27], [67, 41],
    [74, 29], [74, 57], [41, 56],
  ],
  F: [
    [6, 12], [14, 5], [47, 5], [54, 13], [73, 16], [84, 16],
    [41, 27], [67, 27], [60, 35], [74, 40], [81, 57],
  ],
  L: [
    [10, 5], [26, 5], [41, 13], [73, 11], [88, 12],
    [6, 29], [17, 39], [37, 33], [48, 41], [60, 41], [67, 33],
    [81, 40], [7, 61], [74, 65], [81, 65],
  ],
  X: [
    [26, 13], [33, 13], [61, 9], [95, 11],
    [6, 39], [11, 29], [13, 39], [25, 33],
    [76, 34], [91, 30], [96, 39], [99, 44],
    [14, 55], [40, 67], [61, 56], [61, 67], [92, 61],
  ],
  K: [
    [9, 19], [29, 19], [46, 19], [63, 15], [93, 19],
    [8, 44], [20, 42], [28, 33], [52, 30], [52, 39],
    [77, 45], [92, 46], [13, 68], [24, 64], [25, 55],
    [45, 56], [55, 67], [49, 64], [77, 72], [90, 72], [96, 61],
  ],
  B: [
    [21, 9], [38, 18], [67, 11], [96, 23],
    [20, 31], [54, 35], [87, 36], [17, 59],
    [46, 62], [56, 60], [93, 74],
  ],
});

const zones = [
  { id: 'gatehouse', name: '検疫検査場', rect: [1, 1, 35, 23], tier: 1 },
  { id: 'weather', name: '測候・無線棟', rect: [36, 1, 34, 23], tier: 2 },
  { id: 'lighthouse', name: '鴎崎灯台', rect: [70, 1, 33, 25], tier: 3 },
  { id: 'depot', name: '消毒倉庫区', rect: [1, 24, 33, 27], tier: 1 },
  { id: 'pavilion', name: '旧検疫病棟', rect: [34, 24, 36, 26], tier: 2 },
  { id: 'cableway', name: '断崖索道駅', rect: [70, 26, 33, 27], tier: 2 },
  { id: 'cove', name: '海食洞の浜', rect: [1, 51, 33, 29], tier: 1 },
  { id: 'cistern', name: '地下潮位渠', rect: [34, 50, 36, 27], tier: 2 },
  { id: 'seawall', name: '南防潮堤', rect: [70, 53, 33, 27], tier: 1 },
];

// 13. Ground markings & exterior wall lamps
decal('bay', 25.5, 17.5, 7, 3.5);
decal('bay', 21, 27.5, 10, 4.5);
decal('trench', 35, 24, 0.5, 25);
decal('trench', 36, 51.5, 30, 0.5);
decal('trench', 70.5, 27, 0.5, 24);
for (const l of [
  [15, 7, 'e'], [25, 8, 'w'], [40, 8, 'w'], [46, 14, 's'], [55, 10, 'e'],
  [72, 12, 'w'], [79, 17, 's'], [89, 9, 'e'], [78, 9, 's'],
  [18, 33, 'e'], [10, 40, 's'], [36, 29, 'w'], [49, 29, 'e'], [59, 29, 'w'], [68, 39, 'e'],
  [73, 33, 'w'], [82, 33, 'e'], [90, 33, 'w'], [15, 57, 'e'], [73, 60, 'w'], [82, 60, 'e'],
]) lamp(...l);

const extracts = [
  { id: 'seawall_stairs', name: '南防潮階段', rect: [90, 73, 5, 3], kind: 'always' },
  { id: 'cove_boat', name: '海食洞の舟', rect: [15, 72, 5, 3], kind: 'chance', p: 0.45 },
  { id: 'quarantine_gate', name: '検疫通用門', rect: [18, 1, 5, 3], kind: 'paid', cost: 6000 },
  { id: 'gondola', name: '荷揚げ籠', rect: [99, 45, 4, 4], kind: 'switch', switchId: 'sw_winch', delay: 55 },
];

const switches = [{ id: 'sw_winch', name: '巻揚機制御盤', x: 95, y: 35 }];

// Everybody comes in from the landward side, so that every way home leads across the headland to the stairs in the
// south-east. The last two entries lie within 30 tiles of those stairs, which are always open: raid.js never lets the
// player begin there, only the rivals of the later minutes come in by them.
const playerSpawns = [
  [2, 3], [2, 22], [2, 34], [2, 46], [3, 66], [27, 74], [70, 75], [98, 53],
].map(([x, y]) => { mark(x, y, 'P'); return { x, y }; });

// Strays hold the outskirts, one by one in the west where the raids begin and in packs farther east. Each group of good
// houses has a warden patrol of its own: post = 1 marks those that stand away from the lighthouse (tools/mapcheck.mjs).
const aiSpawns = [
  [16, 9, 'stray', 1, 'gatehouse'],
  [33, 17, 'stray', 1, 'gatehouse'],
  [47, 11, 'stray', 2, 'weather'],
  [62, 8, 'stray', 2, 'weather'],
  [17, 36, 'stray', 1, 'depot'],
  [24, 38, 'stray', 1, 'depot'],
  [40, 46, 'stray', 2, 'pavilion'],
  [17, 60, 'stray', 1, 'cove'],
  [51, 58, 'stray', 3, 'cistern'],
  [78, 61, 'stray', 2, 'seawall'],
  [87, 66, 'stray', 3, 'seawall'],
  [75, 13, 'warden', 2, 'lighthouse'],
  [50, 8, 'warden', 2, 'weather', 1],
  [54, 36, 'warden', 2, 'pavilion', 1],
  [86, 44, 'warden', 2, 'cableway', 1],
  [61, 16, 'rival', 1, 'weather'],
  [66, 52, 'rival', 1, 'cistern'],
].map(([x, y, faction, n, zone, post]) => ({ x, y, faction, n, zone, ...(post && { post }) }));

const boss = { x: 78, y: 12, guards: 3, name: '霧角', holds: 1 };   // holds: he keeps his ground and fires long bursts (js/raid/ai.js)

const map = {
  id: 'cape', name: '鴎崎検疫岬', nameEn: 'Kamomezaki Quarantine Cape', hint: '巻揚機制御盤は断崖索道駅', minLevel: 7,
  strayCap: 17,   // the hardest of the four: elsewhere 14 at the most (RAID.strayCap)
  rows: grid.map((row) => row.join('')),
  zones, extracts, switches, playerSpawns, aiSpawns, boss,
  tower, cistern, cable, seawall, props, decals,
};

const report = checkMap(map, { expectW: W, expectH: H });
if (process.argv.includes('--print')) console.log('    ' + Array.from({ length: 12 }, (_, i) => String(i * 10).padEnd(10)).join('') + '\n' + map.rows.map((r, i) => String(i).padStart(3) + ' ' + r).join('\n'));
console.log(formatReport(report, map));
if (!report.ok) process.exitCode = 1;
else {
  const dest = process.argv.find((a) => a.startsWith('--out='))?.slice(6);
  const file = dest ? resolve(dest) : fileURLToPath(new URL('../js/data/map_cape.js', import.meta.url));
  const lines = ['// 鴎崎検疫岬 (114 × 86). Generated by tools/mapgen_cape.mjs. See docs/SPEC.md §3.7.', 'export default {'];
  for (const [key, value] of Object.entries(map)) {
    if (Array.isArray(value)) {
      lines.push('  ' + key + ': [', ...value.map((v) => '    ' + JSON.stringify(v) + ','), '  ],');
    } else lines.push('  ' + key + ': ' + JSON.stringify(value) + ',');
  }
  writeFileSync(file, lines.join('\n') + '\n};\n');
}
