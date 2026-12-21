#!/usr/bin/env node
// FOGLINE map generator for 霧浜港湾地区 (Kirihama Port District) — map agent.
//
// Stamps roads, buildings (rooms, doorways, windows), container stacks, fences, trees, cover and loot
// containers into a 120x90 char grid, then writes js/data/map_port.js (rows as string literals, one per
// line) plus zones / extracts / switches / spawns. The committed rows are the source of truth; this
// script is kept so the map can be edited and regenerated. All randomness uses a fixed seed.
//
// Usage: node tools/mapgen.mjs [--out=js/data/map_port.js] [--print] [--no-check]
//   --print     also dump the grid to stdout
//   --no-check  skip the built-in validation (tools/mapcheck.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeRng } from '../js/core/util.js';
import { checkMap, formatReport } from './mapcheck.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = Object.fromEntries(process.argv.slice(2).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const OUT = path.resolve(ROOT, ARGS.out || 'js/data/map_port.js');

const W = 120, H = 90;
const SEED = 0x46304721;
const rng = makeRng(SEED);

// ------------------------------------------------------------------------------------------------
// grid helpers
const G = [];
for (let y = 0; y < H; y++) G.push(new Array(W).fill('.'));
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const get = (x, y) => (inb(x, y) ? G[y][x] : '');
const set = (x, y, c) => { if (inb(x, y)) G[y][x] = c; };
const is = (x, y, chars) => { const c = get(x, y); return c !== '' && chars.includes(c); };
function fill(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c); }
function frame(x, y, w, h, c) {
  for (let i = x; i < x + w; i++) { set(i, y, c); set(i, y + h - 1, c); }
  for (let j = y; j < y + h; j++) { set(x, j, c); set(x + w - 1, j, c); }
}
const hline = (x0, x1, y, c) => { for (let i = Math.min(x0, x1); i <= Math.max(x0, x1); i++) set(i, y, c); };
const vline = (x, y0, y1, c) => { for (let j = Math.min(y0, y1); j <= Math.max(y0, y1); j++) set(x, j, c); };
/** Building shell: walls + floor. */
function box(x, y, w, h, wall, floor) { fill(x, y, w, h, floor); frame(x, y, w, h, wall); }
/** Seeded speckle of `to` over tiles currently in `from`. */
function speckle(x, y, w, h, from, to, p) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (is(i, j, from) && rng() < p) set(i, j, to); }
/** Filled ellipse. */
function ellipse(cx, cy, rx, ry, c, from = null) {
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
    const dx = (i - cx) / rx, dy = (j - cy) / ry;
    if (dx * dx + dy * dy <= 1 && (!from || is(i, j, from))) set(i, j, c);
  }
}
/** Place a single char (container, cover) only onto a floor tile. */
const FLOORS = '",.:_=';
const genWarnings = [];
function put(x, y, c) {
  if (!is(x, y, FLOORS)) { genWarnings.push(`put ${c} at ${x},${y} onto '${get(x, y)}' skipped`); return false; }
  set(x, y, c);
  return true;
}
/** Windows on the outer walls of a building rect. pattern: string over the wall run, 'w' = window. */
function windows(x, y, w, h, pattern = '..w', sides = 'nsew') {
  const cand = [];
  const wall = (i, j) => is(i, j, '#%');
  const indoor = (i, j) => is(i, j, '_=');
  const side = (s, list) => {
    list.forEach(([i, j, ix, iy, tx, ty], k) => {
      if (pattern[k % pattern.length] !== 'w') return;
      if (!wall(i, j) || !wall(i + tx, j + ty) || !wall(i - tx, j - ty)) return;
      if (!indoor(i + ix, j + iy) || !indoor(i + ix + tx, j + iy + ty) || !indoor(i + ix - tx, j + iy - ty)) return;
      const o = get(i - ix, j - iy), ox = i - ix, oy = j - iy;
      if (o === '' || '#%Hw'.includes(o) || ox <= 0 || oy <= 0 || ox >= W - 1 || oy >= H - 1) return; // no windows onto the border
      cand.push([i, j]);
    });
  };
  const run = (n, f) => Array.from({ length: n }, (_, k) => f(k));
  if (sides.includes('n')) side('n', run(w - 2, (k) => [x + 1 + k, y, 0, 1, 1, 0]));
  if (sides.includes('s')) side('s', run(w - 2, (k) => [x + 1 + k, y + h - 1, 0, -1, 1, 0]));
  if (sides.includes('w')) side('w', run(h - 2, (k) => [x, y + 1 + k, 1, 0, 0, 1]));
  if (sides.includes('e')) side('e', run(h - 2, (k) => [x + w - 1, y + 1 + k, -1, 0, 0, 1]));
  for (const [i, j] of cand) set(i, j, 'w');
}
/** Steel container block (H), solid. */
const cbox = (x, y, w, h) => fill(x, y, w, h, 'H');
/** Open-ended shipping container: H shell with a floor channel and loot; `open` = side of the open end. */
function openContainer(x, y, w, h, open, loot) {
  box(x, y, w, h, 'H', '=');
  if (open === 's') fill(x + 1, y + h - 1, w - 2, 1, '=');
  if (open === 'n') fill(x + 1, y, w - 2, 1, '=');
  if (open === 'e') fill(x + w - 1, y + 1, 1, h - 2, '=');
  if (open === 'w') fill(x, y + 1, 1, h - 2, '=');
  for (const [i, j, c] of loot) put(i, j, c);
}

/** Stamp an ASCII template; ' ' keeps the existing tile. */
function stamp(x0, y0, lines) {
  lines.forEach((line, j) => { for (let i = 0; i < line.length; i++) if (line[i] !== ' ') set(x0 + i, y0 + j, line[i]); });
}
/** 2x2 tree clump on grass (2x2 keeps merged sight edges low). */
function clump(x, y, from = '"') { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (is(x + i, y + j, from)) set(x + i, y + j, 'T'); }

const meta = { zones: [], extracts: [], switches: [], playerSpawns: [], aiSpawns: [], boss: null };
const zone = (id, name, rect, tier) => meta.zones.push({ id, name, rect, tier });

// ================================================================================================
// Layout overview (tile coords; x → east, y → south):
//
//   x 0..33            x 34..37   x 38..80                 x 81..84   x 85..119
//   霧浜団地 (y 0-21)   北検問所通り 旧検疫本部 HQ (y 0-31)       東通り     貨物ヤード rail yard (y 0-32)
//   霧浜診療所 (y 22-34) (N road)  ── 港湾大通り avenue y 34-37 ──────────────── 旧道トンネル (E edge)
//   臨海公園 (y 35-54)             港湾管理事務所 + plaza (y 38-62)      コンテナヤード (y 42-69)
//   旧魚市場 (y 55-69)             中央埠頭 sheds (y 63-69) | basin x 75-80
//   ── 岸壁通り quay lane y 70-72 (bridge over the basin), apron y 73-78 ──────────────────────
//   sea y 79-89: 第1桟橋 x 10-13, 第3桟橋 x 55-59 (boat extract), 第2桟橋 x 83-86, cargo ship x 90-116
//
// 1. base terrain: concrete land, sea in the south (y >= 79)
fill(0, 0, W, H, '.');
fill(0, 79, W, H - 79, '~');

// ================================================================================================
// 2. roads (asphalt). Districts are stamped on top.
fill(34, 1, 4, 71, ',');      // 北検問所通り  north gate → quay      x 34..37
fill(38, 34, 81, 4, ',');     // 港湾大通り    avenue → tunnel        y 34..37
fill(81, 1, 4, 72, ',');      // 東通り        rail yard → quay       x 81..84
fill(1, 22, 33, 3, ',');      // 団地前通り                           y 22..24
fill(1, 55, 33, 3, ',');      // 市場通り                             y 55..57
fill(1, 70, 118, 3, ',');     // 岸壁通り      quay lane              y 70..72
vline(38, 1, 33, '.'); vline(80, 32, 33, '"'); fill(38, 32, 1, 2, '"');
fill(39, 32, 42, 1, '"');

// ================================================================================================
// 3. NW: 霧浜団地 (apartment blocks, brick) x 0..33, y 0..21
function apartments() {
  fill(1, 1, 33, 21, '"');
  // 1号棟 (north block) — north wall is the map border; units 4x4, doors to the courtyard
  box(0, 0, 21, 6, '%', '_');
  for (const x of [5, 10, 15]) vline(x, 0, 5, '%');
  for (const x of [3, 7, 12, 17]) set(x, 5, '+');
  set(5, 2, '+'); set(15, 3, '+');
  // 2号棟 (south block) — through-units with doors on both sides
  box(0, 12, 21, 6, '%', '_');
  for (const x of [5, 10, 15]) vline(x, 12, 17, '%');
  for (const x of [2, 13]) set(x, 12, '+');
  for (const x of [8, 17]) { set(x, 12, '+'); set(x, 17, '+'); }
  set(3, 17, '+'); set(10, 14, '+');
  // 3号棟 (east block, N-S) units 5x3, doors west, back door east
  box(24, 0, 7, 17, '%', '_');
  for (const y of [4, 8, 12]) hline(24, 30, y, '%');
  for (const y of [2, 6, 10, 14]) set(24, y, '+');
  set(27, 8, '+'); fill(30, 13, 1, 2, '+');
  // walkways / sidewalks
  fill(21, 0, 3, 18, '.'); fill(1, 6, 20, 1, '.'); fill(1, 11, 20, 1, '.');
  fill(31, 1, 3, 21, '.');
  // courtyard: playground, trees, benches
  fill(2, 7, 5, 4, ':');
  put(3, 8, 'c'); put(5, 9, 'c');
  clump(11, 7); set(19, 10, 'T'); set(8, 10, 'T');
  put(15, 8, 'c'); put(16, 8, 'c');
  // back yard behind 2号棟: allotments, bike shelter
  fill(1, 18, 20, 1, '.');
  for (const x of [3, 8, 14]) fill(x, 19, 3, 2, ':');
  set(19, 20, 'T'); set(1, 21, 'T');
  hline(24, 29, 19, 'c');
  // loot
  put(1, 1, 'K'); put(9, 1, 'L'); put(11, 4, 'F'); put(19, 1, 'K');
  put(1, 16, 'L'); put(9, 13, 'K'); put(16, 16, 'X');
  put(29, 1, 'K'); put(25, 7, 'L'); put(29, 11, 'F'); put(25, 15, 'K');
  windows(0, 0, 21, 6, 'w.', 's'); windows(0, 12, 21, 6, '.w.', 's'); windows(24, 0, 7, 17, '.w', 'e');
}
apartments();

// ================================================================================================
// 4. 霧浜診療所 (clinic), corner shop and parking, y 25..34
function clinic() {
  fill(1, 25, 33, 10, '.');
  box(1, 26, 17, 9, '#', '_');                    // clinic x 1..17, y 26..34
  vline(9, 26, 34, '#'); vline(12, 26, 34, '#'); hline(12, 17, 30, '#');
  fill(4, 26, 2, 1, '+');                         // main entrance (2) from the street
  set(9, 28, '+'); set(9, 32, '+'); set(12, 28, '+'); set(12, 32, '+');
  fill(10, 34, 2, 1, '+');                        // back door to the park
  hline(4, 6, 30, 'c'); put(2, 27, 'K'); put(2, 33, 'F'); // reception desk, files
  put(13, 27, 'M'); put(16, 29, 'M');             // exam room
  put(13, 33, 'M'); put(14, 33, 'M'); put(16, 31, 'S');    // pharmacy: cabinets + drug safe
  windows(1, 26, 17, 9, '.w', 'nw'); windows(1, 26, 17, 9, 'w.', 'e');
  // corner shop x 20..27, y 26..31
  box(20, 26, 8, 6, '#', '_');
  fill(22, 31, 2, 1, '+'); set(27, 28, '+');
  hline(22, 25, 28, 'c'); set(24, 28, '_');
  put(21, 27, 'K'); put(26, 30, 'K');
  windows(20, 26, 8, 6, 'w', 'n');
  // parking lot
  fill(29, 25, 5, 10, ','); fill(19, 32, 15, 3, ',');
  fill(30, 27, 2, 3, 'v');
}
clinic();

// ================================================================================================
// 5. W: 臨海公園 (seaside park) x 1..33, y 35..54 — water tower extract
function park() {
  fill(1, 35, 33, 20, '"');
  fill(10, 35, 2, 20, '.');                       // promenade from the clinic back door
  fill(1, 45, 33, 2, '.');                        // path from the north road to the tower
  ellipse(17, 40, 3.5, 2.2, ':', '"');            // playground
  put(16, 40, 'c'); put(18, 39, 'c');
  ellipse(22, 50, 6, 2.6, '~');                   // pond
  for (const [x, y] of [[13, 36], [21, 36], [6, 36], [30, 42], [14, 48], [3, 48], [7, 52], [30, 48], [30, 52], [15, 52], [26, 43]]) clump(x, y);
  for (const [x, y] of [[22, 42], [5, 50], [27, 46], [17, 44], [32, 36]]) if (is(x, y, '"')) set(x, y, 'T');
  box(26, 37, 6, 5, '#', '_'); fill(28, 41, 2, 1, '+'); vline(28, 37, 39, '#'); set(28, 39, '_'); put(30, 38, 'K'); // public toilet
  // 給水塔 (water tower): fenced pad, four legs, pump box
  fill(1, 38, 9, 7, '.');
  frame(1, 38, 9, 7, 'f');
  fill(9, 40, 1, 3, '.'); fill(4, 44, 3, 1, '.');
  for (const [x, y] of [[2, 39], [8, 39], [2, 43], [8, 43]]) set(x, y, '#');
  put(3, 39, 'X');
  meta.extracts.push({ id: 'tower', name: '給水塔', rect: [4, 40, 3, 3], kind: 'chance', p: 0.55 });
  put(20, 44, 'c'); put(28, 47, 'c'); put(6, 47, 'c');
}
park();

// ================================================================================================
// 6. SW: 旧魚市場 (old fish market) x 1..33, y 58..69
function fishMarket() {
  fill(1, 58, 33, 12, '.');
  box(2, 58, 21, 12, '#', '=');                   // auction hall x 2..22
  fill(6, 58, 3, 1, '+'); fill(15, 58, 3, 1, '+');
  fill(5, 69, 4, 1, '+'); fill(14, 69, 4, 1, '+');
  fill(22, 62, 1, 2, '+');
  for (const [x, y] of [[7, 62], [12, 62], [17, 62], [7, 65], [12, 65], [17, 65]]) set(x, y, '#');
  hline(4, 5, 61, 'c'); hline(9, 10, 61, 'c'); hline(14, 15, 61, 'c'); hline(19, 20, 61, 'c');
  hline(4, 5, 66, 'c'); hline(9, 10, 66, 'c'); hline(14, 15, 66, 'c');
  put(3, 59, 'K'); put(11, 59, 'K'); put(20, 67, 'K'); put(3, 68, 'X'); put(10, 68, 'L');
  windows(2, 58, 21, 12, '..w', 'nw');
  // ice house x 24..33, y 58..63
  box(24, 58, 10, 6, '#', '=');
  fill(24, 60, 1, 2, '+'); fill(26, 63, 2, 1, '+');
  vline(29, 58, 63, '#'); set(29, 61, '+');
  put(25, 59, 'K'); put(32, 59, 'K'); put(32, 62, 'X');
  windows(24, 58, 10, 6, '.w', 'e');
  // market office x 24..33, y 65..69
  box(24, 65, 10, 5, '#', '_');
  set(24, 67, '+'); fill(30, 69, 2, 1, '+');
  vline(28, 65, 69, '#'); set(28, 67, '+');
  put(25, 66, 'F'); put(27, 68, 'L'); put(32, 66, 'S');
  windows(24, 65, 10, 5, 'w.', 'n');
  fill(23, 58, 1, 12, '.');
}
fishMarket();

// ================================================================================================
// 7. N edge: 旧料金所 (old toll booth, paid extract) — barriers + warden booth straddling the HQ fence
function checkpoint() {
  hline(34, 37, 0, 'f');                          // closed gate in the cordon wall
  hline(34, 35, 6, 'c'); hline(36, 37, 9, 'c');   // chicane barriers
  meta.extracts.push({ id: 'gate', name: '旧料金所', rect: [34, 1, 4, 3], kind: 'paid', cost: 3000 });
}
checkpoint();

// ================================================================================================
// 8. center-north: 旧検疫本部 (Warden HQ) compound x 39..80, y 0..31
function hq() {
  fill(39, 1, 42, 31, ':');
  speckle(40, 1, 40, 30, ':', '"', 0.10);
  fill(45, 26, 30, 5, '.'); fill(57, 26, 6, 8, '.');                       // parade ground + gate apron
  for (const x of [42, 49, 70, 77]) set(x, 32, 'T');                       // street trees on the verge
  vline(39, 1, 31, 'f'); vline(80, 1, 31, 'f'); hline(39, 80, 31, 'f');
  fill(57, 31, 6, 1, '.');                        // main gate (south, 6 wide)
  fill(39, 17, 1, 3, '.');                        // west gate
  fill(80, 8, 1, 3, '.');                         // east gate
  // checkpoint booth (warden post) straddling the west fence
  box(39, 3, 5, 5, '#', '_'); set(39, 5, '+'); set(43, 5, '+');
  set(41, 3, 'w'); set(41, 7, 'w');
  put(42, 4, 'W');
  // ---- main building x 46..73, y 4..25
  box(46, 4, 28, 22, '#', '_');
  hline(47, 72, 13, '#'); hline(47, 72, 16, '#');
  fill(47, 14, 26, 2, '=');                        // corridor y 14..15
  fill(46, 14, 1, 2, '+'); fill(73, 14, 1, 2, '+');
  vline(53, 5, 12, '#'); vline(59, 5, 12, '#'); vline(66, 5, 12, '#');
  vline(55, 17, 24, '#'); vline(64, 17, 24, '#');
  fill(58, 25, 4, 1, '+');                         // main entrance (4)
  fill(58, 16, 4, 1, '+');                         // lobby → corridor
  // barracks A x 47..52
  fill(49, 13, 2, 1, '+'); fill(49, 4, 2, 1, '+');
  put(47, 6, 'L'); put(47, 8, 'L'); put(47, 10, 'L');
  hline(49, 51, 7, 'c'); hline(49, 51, 10, 'c'); put(52, 5, 'K');
  // armory x 54..58
  fill(54, 5, 5, 8, '=');
  set(56, 13, '+'); set(59, 11, '+');
  put(54, 5, 'W'); put(56, 5, 'W'); put(58, 5, 'W'); put(54, 11, 'X');
  put(56, 8, 'c'); put(56, 9, 'c');
  // vault x 60..65, y 5..8 — sealed by the only locked door; antechamber y 10..12
  fill(60, 5, 6, 4, '=');
  hline(60, 65, 9, '#'); set(62, 9, 'D');
  put(60, 5, 'S'); put(65, 5, 'S'); put(62, 5, 'W');
  fill(60, 10, 6, 3, '=');
  fill(62, 13, 2, 1, '+');
  put(60, 12, 'c'); put(65, 10, 'c');
  // barracks B x 67..72
  fill(69, 13, 2, 1, '+');
  put(72, 6, 'L'); put(72, 8, 'L'); put(72, 10, 'L');
  hline(68, 70, 7, 'c'); hline(68, 70, 10, 'c'); put(67, 5, 'K');
  // command room x 47..54
  fill(50, 16, 2, 1, '+');
  put(47, 17, 'F'); put(47, 18, 'F'); put(54, 24, 'S'); put(47, 24, 'X');
  fill(49, 20, 3, 2, 'c');
  // lobby x 56..63
  hline(57, 58, 20, 'c'); hline(61, 62, 20, 'c');
  // decon lab x 65..68 / isolation x 70..72
  vline(69, 17, 24, '#'); set(69, 22, '+');
  set(67, 16, '+'); set(71, 16, '+');
  put(65, 17, 'M'); put(65, 18, 'M'); put(72, 24, 'M'); put(68, 24, 'F');
  windows(46, 4, 28, 22, '.w', 'nsew');
  for (let x = 59; x <= 66; x++) if (get(x, 4) === 'w') set(x, 4, '#');   // keep the vault sealed
  // ---- yards
  fill(52, 1, 3, 2, 'c'); fill(69, 1, 2, 2, 'c');                          // generator, fuel drums
  box(75, 0, 5, 7, '#', '=');                                              // supply depot (NE corner)
  fill(76, 6, 2, 1, '+'); put(78, 1, 'L'); put(76, 1, 'K'); put(78, 4, 'X');
  windows(75, 0, 5, 7, 'w', 'w');
  hline(41, 42, 16, 'c'); hline(41, 42, 20, 'c');                          // west gate sandbags
  fill(41, 23, 2, 3, 'v'); put(40, 28, 'X'); hline(43, 44, 9, 'c');
  hline(76, 78, 12, 'c'); fill(76, 19, 2, 3, 'v'); put(79, 25, 'K');
  // front yard: parade ground, trucks, flagpole, sandbag chicane, gate post
  fill(48, 27, 2, 3, 'v'); set(60, 27, '#');
  hline(55, 56, 29, 'c'); hline(63, 64, 29, 'c');
  box(66, 27, 5, 5, '#', '_'); set(66, 29, '+'); set(68, 27, 'w');        // gate post
  put(69, 28, 'W');
}
hq();

// ================================================================================================
// 9. center: 港湾管理事務所 (harbour office) and plaza x 39..80, y 38..62
function office() {
  fill(39, 38, 42, 25, '.');
  ellipse(59.5, 42.5, 4.2, 2.2, '~');                                      // fountain
  fill(59, 42, 2, 2, '#');                                                 // monument
  for (const [x, y] of [[42, 40], [76, 40], [42, 44], [76, 44]]) { fill(x, y, 2, 2, '"'); set(x, y, 'T'); set(x + 1, y + 1, 'T'); }
  hline(50, 51, 41, 'c'); hline(68, 69, 41, 'c'); put(51, 45, 'c'); put(68, 45, 'c');
  hline(46, 49, 38, 'c'); hline(70, 73, 38, 'c');                          // bus shelters
  // main building x 46..73, y 47..61
  box(46, 47, 28, 15, '#', '_');
  hline(47, 72, 53, '#'); hline(47, 72, 56, '#');
  fill(46, 54, 1, 2, '+'); fill(73, 54, 1, 2, '+');
  fill(58, 47, 4, 1, '+');
  vline(55, 48, 52, '#'); vline(64, 48, 52, '#');
  fill(58, 53, 4, 1, '+');
  set(50, 53, '+'); put(47, 48, 'F'); put(47, 49, 'F'); put(54, 52, 'K'); hline(50, 52, 50, 'c');
  hline(57, 59, 50, 'c');
  set(69, 53, '+'); put(72, 48, 'F'); hline(67, 69, 50, 'c');
  vline(53, 57, 60, '#'); vline(59, 57, 60, '#'); vline(66, 57, 60, '#');
  set(50, 56, '+'); set(56, 56, '+'); fill(62, 56, 2, 1, '+'); set(69, 56, '+');
  put(47, 57, 'F'); put(47, 59, 'F'); put(52, 60, 'F');                    // records
  put(58, 57, 'S'); put(54, 57, 'F');                                      // manager
  hline(61, 63, 59, 'c'); put(65, 57, 'K');                                // break room
  put(72, 57, 'X'); put(72, 60, 'L');                                      // radio room
  fill(62, 61, 2, 1, '+');
  windows(46, 47, 28, 15, '.ww', 'nsew');
  fill(39, 48, 5, 13, '"'); fill(76, 48, 5, 13, '"');
  for (const [x, y] of [[40, 50], [41, 54], [40, 58], [78, 49], [77, 53], [78, 58]]) set(x, y, 'T');
}
office();

// ================================================================================================
// 10. south: 中央埠頭 (central quay), dock basin + bridge, apron, piers, moored cargo ship
function quay() {
  fill(39, 63, 36, 7, '.');
  box(40, 63, 16, 7, '#', '=');                                            // transit shed
  fill(45, 69, 3, 1, '+'); fill(40, 65, 1, 2, '+'); fill(55, 65, 1, 2, '+');
  put(42, 64, 'K'); put(53, 68, 'X'); put(48, 64, 'L');
  fill(45, 65, 3, 2, 'c'); fill(50, 66, 2, 1, 'c');
  windows(40, 63, 16, 7, '..w', 'n');
  cbox(58, 64, 6, 2); cbox(66, 64, 6, 2); cbox(58, 67, 4, 2); put(65, 67, 'K');
  // dock basin x 75..80 from y 63 to the sea, bridged by the quay lane
  fill(75, 63, 6, 26, '~');
  fill(75, 70, 6, 3, ','); hline(75, 80, 69, 'f'); hline(75, 80, 73, 'f');
  // apron
  fill(1, 73, 74, 6, '.'); fill(81, 73, 38, 6, '.');
  for (const cx of [62, 88, 106]) for (const [dx, dy] of [[0, 0], [5, 0], [0, 4], [5, 4]]) set(cx + dx, 74 + dy, '#'); // cranes
  for (let x = 4; x < 117; x += 9) if (is(x, 78, '.') && is(x, 79, '~')) set(x, 78, 'c');                          // bollards
  cbox(44, 74, 2, 4); cbox(47, 74, 2, 4); cbox(96, 74, 6, 2); put(99, 77, 'K');
  fill(19, 74, 3, 2, 'c'); put(22, 74, 'K'); fill(30, 75, 2, 2, 'c');      // fish crates on the market quay
  cbox(69, 74, 4, 2); fill(69, 77, 3, 1, 'c');                              // cargo by crane 1
  cbox(113, 74, 2, 4); fill(110, 76, 2, 2, 'c');
  // piers
  fill(10, 79, 4, 7, '.');                                                 // 第1桟橋
  fill(55, 79, 5, 9, '.');                                                 // 第3桟橋 (boat extract)
  fill(83, 79, 4, 7, '.');                                                 // 第2桟橋
  fill(60, 84, 2, 4, 'v');                                                 // the boat at pier 3
  fill(8, 81, 2, 3, 'v'); fill(14, 80, 2, 3, 'v'); fill(87, 82, 2, 3, 'v');
  meta.extracts.push({ id: 'pier', name: '渡し舟', rect: [55, 85, 5, 3], kind: 'always' });
  // moored cargo ship (deck '=', hull 'H'), two gangways
  stamp(90, 79, [
    '            ==     ==     ',
    '~HHHHHHHHHHH==HHHHH==HH~~~~',
    'HH#####===========c===HHHH~',
    'H#___F#==HHHH==HHHH====HHH~',
    'H#____+==HHHH==HHHH==K===HH',
    'H#L___#==HHHH==HHHH====HHH~',
    'HH#####===X===========HHHH~',
    '~HHHHHHHHHHHHHHHHHHHHHHH~~~',
  ]);
}
quay();

// ================================================================================================
// 11. NE: 貨物ヤード (rail yard) x 85..118, y 1..32 — signal box switch + train extract
function railYard() {
  fill(85, 1, 34, 32, '"');
  speckle(86, 1, 32, 31, '"', ':', 0.22);
  vline(85, 1, 32, 'f'); hline(85, 105, 32, 'f');
  fill(85, 12, 1, 3, ':'); fill(85, 26, 1, 3, ':'); fill(92, 32, 4, 1, ':');
  const tracks = [88, 94, 100, 110];
  for (const tx of tracks) fill(tx, 1, 2, 30, ':');
  // freight cars: H = box cars, v = flat cars
  cbox(88, 3, 2, 6); fill(88, 11, 2, 4, 'v'); cbox(88, 16, 2, 5);
  cbox(94, 1, 2, 5); cbox(94, 8, 2, 6); fill(94, 17, 2, 4, 'v');
  fill(100, 5, 2, 4, 'v'); cbox(100, 12, 2, 6);
  cbox(110, 1, 2, 6); cbox(110, 8, 2, 6); fill(110, 15, 2, 4, 'v'); cbox(110, 20, 2, 5);
  hline(88, 89, 22, 'c'); hline(94, 95, 22, 'c'); hline(100, 101, 29, 'c'); hline(110, 111, 27, 'c');
  // loading platform beside the waiting freight train (switch extract)
  fill(113, 1, 5, 6, '.');
  meta.extracts.push({ id: 'train', name: '最終貨物便', rect: [113, 2, 5, 3], kind: 'switch', switchId: 'sw_signal', delay: 60 });
  // signal box between tracks 3 and 4
  box(103, 16, 5, 6, '#', '_'); set(105, 21, '+');
  windows(103, 16, 5, 6, 'w', 'nsew');
  meta.switches.push({ id: 'sw_signal', name: '信号所の制御盤', x: 105, y: 17 });
  // freight shed x 86..97, y 24..30
  box(86, 24, 12, 7, '#', '=');
  fill(89, 24, 2, 1, '+'); fill(95, 24, 2, 1, '+'); fill(86, 27, 1, 2, '+');
  put(87, 25, 'X'); put(92, 25, 'K'); put(87, 29, 'L'); put(96, 29, 'K');
  fill(91, 27, 3, 2, 'c');
  windows(86, 24, 12, 7, '.w', 's');
  // rail workers' hut x 113..118, y 22..27
  box(113, 21, 6, 6, '#', '_'); fill(113, 23, 1, 2, '+');
  put(117, 22, 'L'); put(117, 25, 'F');
  windows(113, 21, 6, 6, '.w', 'n');
  put(106, 3, 'X'); put(97, 10, 'K');
}
railYard();

// ================================================================================================
// 12. E edge: 山手隧道 (old hillside tunnel) cut into a wooded hill
function tunnel() {
  // wooded hill (x ~102..118, y 28..41) that the old road tunnels into
  for (let y = 28; y <= 41; y++) for (let x = 99; x <= 118; x++) {
    const dx = (x - 120) / 18, dy = (y - 35.5) / 8;
    const d = dx * dx + dy * dy;
    if (d > 1 || is(x, y, ',')) continue;
    set(x, y, d > 0.8 ? (rng() < 0.5 ? 'T' : '"') : rng() < 0.06 ? '#' : 'T');
  }
  hline(109, 118, 33, '#'); hline(109, 118, 38, '#');                      // tunnel walls
  fill(108, 31, 2, 3, '#'); fill(108, 38, 2, 3, '#');                      // portal face / wing walls
  fill(108, 34, 11, 4, ',');
  meta.extracts.push({ id: 'tunnel', name: '山手隧道', rect: [114, 34, 4, 4], kind: 'always' });
  fill(104, 35, 2, 1, 'v');
}
tunnel();

// ================================================================================================
// 13. SE: コンテナヤード (container yard) x 85..118, y 42..69 — 6x6 container blocks, 2-wide alleys
function containerYard() {
  fill(86, 43, 33, 26, '.');
  hline(85, 118, 42, 'f'); vline(85, 42, 69, 'f'); hline(85, 118, 69, 'f');
  fill(97, 42, 4, 1, '.'); fill(85, 50, 1, 3, '.'); fill(85, 59, 1, 3, '.');
  fill(87, 39, 6, 2, 'v'); fill(102, 40, 5, 2, 'v');                       // trailers waiting at the gate
  fill(89, 69, 4, 1, '.'); fill(105, 69, 4, 1, '.');
  const blk = {
    office(x, y) { box(x, y, 6, 5, '#', '_'); fill(x + 2, y + 4, 2, 1, '+'); put(x + 1, y + 1, 'F'); put(x + 4, y + 1, 'L'); windows(x, y, 6, 5, 'w', 'n'); },
    ns(x, y) { cbox(x, y, 2, 6); cbox(x + 3, y, 2, 6); },
    ns3(x, y) { cbox(x, y, 2, 6); cbox(x + 2, y, 2, 5); cbox(x + 4, y + 1, 2, 5); },
    ew(x, y) { cbox(x, y, 6, 2); cbox(x, y + 3, 5, 2); },
    crane(x, y) { for (const [dx, dy] of [[0, 0], [5, 0], [0, 5], [5, 5]]) set(x + dx, y + dy, '#'); cbox(x + 2, y + 1, 2, 4); },
    openK(x, y) { openContainer(x, y, 4, 6, 's', [[x + 1, y + 1, 'K']]); cbox(x + 4, y, 2, 6); },
    openX(x, y) { openContainer(x + 2, y, 4, 6, 'n', [[x + 4, y + 4, 'X']]); cbox(x, y, 2, 6); },
    mixed(x, y) { cbox(x, y, 2, 4); fill(x + 3, y + 1, 2, 3, 'v'); put(x + 1, y + 5, 'c'); },
  };
  const grid = [
    ['office', 'ns3', 'ew', 'ns'],
    ['openK', 'crane', 'ns', 'ew'],
    ['ew', 'openX', 'ns3', 'mixed'],
  ];
  const bx = [88, 96, 104, 112], by = [45, 53, 61];
  grid.forEach((row, j) => row.forEach((k, i) => blk[k](bx[i], by[j])));
}
containerYard();

// ================================================================================================
// 14. border ring (impassable): brick NW, trees along the park, concrete cordon, sea south
for (let x = 0; x < W; x++) { if (!is(x, 0, 'f')) set(x, 0, x < 34 ? '%' : '#'); set(x, H - 1, '~'); }
for (let y = 0; y < H; y++) {
  if (get(0, y) !== '~') set(0, y, y >= 35 && y <= 54 ? 'T' : y >= 22 ? '#' : '%');
  if (get(W - 1, y) !== '~') set(W - 1, y, '#');
}

// ================================================================================================
// 15. dead bodies (outdoors) and wrecked cars on the roads
for (const [x, y] of [[36, 11], [58, 33], [21, 47], [23, 64], [57, 76], [93, 33], [98, 16], [101, 51], [82, 20], [70, 66]]) put(x, y, 'B');
for (const [x, y, w, h] of [[35, 15, 2, 3], [36, 46, 2, 3], [44, 35, 3, 2], [70, 36, 3, 2], [92, 35, 3, 2], [82, 44, 2, 3],
  [83, 58, 2, 3], [12, 23, 3, 2], [25, 56, 3, 2], [36, 62, 2, 3], [20, 71, 3, 2], [60, 71, 3, 2], [100, 70, 3, 2]]) fill(x, y, w, h, 'v');

// ================================================================================================
// 16. player spawns (P) along the edges
const PS = [[1, 8], [22, 1], [92, 1], [118, 18], [118, 56], [116, 75], [40, 76], [24, 77], [1, 56], [1, 23]];
for (const [x, y] of PS) if (put(x, y, 'P')) meta.playerSpawns.push({ x, y });

// ================================================================================================
// 17. cover pass: scatter crates/sandbags so open outdoor ground has cover every ~8-12 tiles
function coverPass(maxGap) {
  const OUT = '",.:';
  const COVER = '#%HTvcKWMFXSLD';
  const noCover = new Set();
  for (const e of meta.extracts) { const [x, y, w, h] = e.rect; for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) noCover.add(i + ',' + j); }
  for (const [x, y] of PS) for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) noCover.add(i + ',' + j);
  let placed = 0;
  for (let iter = 0; iter < 400; iter++) {
    // BFS distance (Chebyshev) from cover over outdoor walkable tiles
    const d = new Int16Array(W * H).fill(-1);
    const q = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (COVER.includes(G[y][x])) { d[y * W + x] = 0; q.push(y * W + x); }
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % W, y = (i / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (!inb(nx, ny) || d[ny * W + nx] >= 0) continue;
        d[ny * W + nx] = d[i] + 1; q.push(ny * W + nx);
      }
    }
    let best = -1, bx = 0, by = 0;
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      if (!OUT.includes(G[y][x]) || noCover.has(x + ',' + y)) continue;
      const v = d[y * W + x] + rng() * 0.5;
      if (v > best) { best = v; bx = x; by = y; }
    }
    if (best <= maxGap) break;
    // cluster shape: road → wreck, else crates / sandbag line
    const road = G[by][bx] === ',';
    const shapes = road ? [[3, 2], [2, 3]] : [[2, 1], [1, 2], [3, 1], [1, 1], [2, 2]];
    const [sw, sh] = shapes[Math.floor(rng() * shapes.length)];
    let ok = true;
    for (let j = by - 1; j <= by + sh; j++) for (let i = bx - 1; i <= bx + sw; i++) if (!is(i, j, OUT) || noCover.has(i + ',' + j)) ok = false;
    if (!ok) { noCover.add(bx + ',' + by); continue; }
    fill(bx, by, sw, sh, road ? 'v' : 'c');
    placed++;
  }
  return placed;
}
const coverPlaced = coverPass(5);

// ================================================================================================
// 17b. seal tiny unreachable pockets of natural ground (e.g. grass enclosed by the tunnel hill's trees)
function sealPockets(maxSize) {
  const WALK = '",.:_=+BPD';
  const seen = new Uint8Array(W * H);
  const st = [PS[0]];
  seen[PS[0][1] * W + PS[0][0]] = 1;
  while (st.length) {
    const [x, y] = st.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (is(nx, ny, WALK) && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; st.push([nx, ny]); }
    }
  }
  let sealed = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (seen[y * W + x] || !is(x, y, '":')) continue;
    const comp = [[x, y]]; seen[y * W + x] = 1;
    for (let k = 0; k < comp.length; k++) {
      const [cx, cy] = comp[k];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (is(nx, ny, WALK) && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; comp.push([nx, ny]); }
      }
    }
    if (comp.length > maxSize || comp.some(([cx, cy]) => !is(cx, cy, '":'))) continue;
    for (const [cx, cy] of comp) set(cx, cy, 'T');
    sealed += comp.length;
  }
  return sealed;
}
const sealedTiles = sealPockets(8);

// ================================================================================================
// ================================================================================================
// 18. zones, AI spawns, boss
zone('apartments', '霧浜団地', [1, 0, 33, 22], 1);
zone('clinic', '霧浜診療所', [1, 22, 33, 13], 2);
zone('park', '臨海公園', [1, 35, 33, 20], 1);
zone('fishmarket', '旧魚市場', [1, 55, 33, 34], 1);
zone('hq', '旧検疫本部', [39, 0, 42, 32], 3);
zone('office', '港湾管理事務所', [38, 38, 43, 25], 2);
zone('quay', '中央埠頭', [38, 63, 37, 27], 1);
zone('railyard', '貨物ヤード', [85, 0, 35, 33], 2);
zone('containers', 'コンテナヤード', [85, 38, 35, 32], 2);
zone('eastquay', '東岸壁', [75, 70, 45, 20], 2);

const ai = (x, y, faction, n, zoneId) => meta.aiSpawns.push({ x, y, faction, n, zone: zoneId });
ai(13, 9, 'stray', 2, 'apartments');
ai(27, 10, 'stray', 1, 'apartments');
ai(7, 32, 'stray', 2, 'clinic');
ai(20, 45, 'stray', 2, 'park');
ai(12, 64, 'stray', 3, 'fishmarket');
ai(31, 67, 'stray', 1, 'fishmarket');
ai(51, 54, 'stray', 2, 'office');
ai(66, 69, 'stray', 2, 'quay');
ai(98, 12, 'stray', 2, 'railyard');
ai(100, 59, 'stray', 2, 'containers');
ai(104, 83, 'stray', 1, 'eastquay');
ai(60, 28, 'warden', 2, 'hq');
ai(42, 18, 'warden', 1, 'hq');
ai(77, 9, 'warden', 1, 'hq');
ai(52, 14, 'warden', 2, 'hq');
ai(104, 29, 'rival', 1, 'railyard');   // ≥14 tiles from every P: raid.js picks the spawn farthest from AI, so a rival
                                       // 9 tiles from P 118,18 (old spot 117,9) meant that spawn was never chosen
ai(2, 75, 'rival', 1, 'fishmarket');
meta.boss = { x: 63, y: 12, guards: 3 };   // antechamber south row: ±70px guard jitter can never resolve into the vault

// ================================================================================================
// output
const rows = G.map((r) => r.join(''));
const map = { id: 'port', name: '霧浜港湾地区', nameEn: 'Kirihama Port', rows, ...meta };

const q = (s) => "'" + s + "'";
const obj = (o) => '{ ' + Object.entries(o).map(([k, v]) => k + ': ' + (typeof v === 'string' ? q(v) : Array.isArray(v) ? '[' + v.join(', ') + ']' : v)).join(', ') + ' }';
const src = [
  '// 霧浜港湾地区 (Kirihama Port District) — FOGLINE raid map. Format: docs/SPEC.md §3.7 (tile coordinates).',
  '// Generated by tools/mapgen.mjs (fixed seed); validate with `node tools/mapcheck.mjs`, preview with tools/mapshot.mjs.',
  '// The rows below are the source of truth: hand edits are fine, but keep the generator in sync for big changes.',
  'export default {',
  "  id: 'port',",
  "  name: '霧浜港湾地区',",
  "  nameEn: 'Kirihama Port',",
  '  // 120 x 90 tiles',
  '  rows: [',
  ...rows.map((r) => '    ' + q(r) + ','),
  '  ],',
  '  zones: [',
  ...meta.zones.map((z) => '    ' + obj(z) + ','),
  '  ],',
  '  extracts: [',
  ...meta.extracts.map((e) => '    ' + obj(e) + ','),
  '  ],',
  '  switches: [',
  ...meta.switches.map((s) => '    ' + obj(s) + ','),
  '  ],',
  '  playerSpawns: [',
  ...meta.playerSpawns.map((p) => '    ' + obj(p) + ','),
  '  ],',
  '  aiSpawns: [',
  ...meta.aiSpawns.map((a) => '    ' + obj(a) + ','),
  '  ],',
  '  boss: ' + obj(meta.boss) + ',',
  '};',
  '',
].join('\n');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, src);
console.log(`wrote ${path.relative(ROOT, OUT)} (${W}x${H}, cover clusters added: ${coverPlaced}, sealed pocket tiles: ${sealedTiles})`);
if (ARGS.print) console.log(rows.map((r, y) => String(y).padStart(2) + ' ' + r).join('\n'));
for (const w of genWarnings) console.log('  GEN-WARN ' + w);
if (!ARGS['no-check']) {
  const res = checkMap(map);
  console.log(formatReport(res, map));
  process.exitCode = res.ok ? 0 : 1;
}
