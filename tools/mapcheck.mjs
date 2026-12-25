#!/usr/bin/env node
// FOGLINE map validator (map agent). Checks an ASCII raid map module against docs/SPEC.md §3.7
// and the map-content rules (connectivity, vault, extracts, spawns, content counts).
//
// Usage:  node tools/mapcheck.mjs [js/data/map_port.js] [--quiet] [--json]
// Without a path, check all shipped maps.
// Exit code 0 = pass (warnings allowed), 1 = at least one error.
//
// Also importable: `import { checkMap, formatReport } from './mapcheck.mjs'` (used by tools/mapgen.mjs).
import path from 'node:path';
import { statSync } from 'node:fs';
import { GameMap } from '../js/world/map.js';
import { entryPlaces } from '../js/raid/party.js';
import { onFoot, firstLeg } from '../js/world/ways.js';
import { findPath } from '../js/world/path.js';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Every legal tile char (SPEC §3.7). */
export const LEGEND = '",.:_=+#%HwfT~vcDKWMFXSLBP';
/** Chars a walker can stand on (D excluded: it is closed until opened). */
export const WALKABLE = '",.:_=+BP';
/** Outdoor / indoor floor chars. */
export const OUTDOOR_FLOOR = '",.:';
export const INDOOR_FLOOR = '_=+';
/** Lootable container chars (B = dead body, walkable). */
export const CONTAINER = 'KWMFXSLB';
/** Chars that block sight while closed. */
export const SIGHT_BLOCK = '#%HTD';
/** Chars allowed on the outer border ring. */
export const BORDER_OK = '#%HfT~';

const EXTRACT_KINDS = ['always', 'chance', 'paid', 'switch'];
const FACTIONS = ['stray', 'warden', 'rival'];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// The original maps retain their limits until they receive a second shoreline (CODEX_MAPS §9).
// A warden follows a noise for 28 tiles from his post and sees 17 further. The more of them have an entry within that reach, the fewer who begin there come home
// (CODEX_MAPS §7: none 43 %, one 40 %, two 39 %, three 36 %, four 30 %, more 11 %).
const REACH = 45, WARDENS_NEAR = 4;
const original = (w, h) => ({
  size: [w, h], players: [8, 10], boxes: [80, 110], safes: [4, 6], bodies: [8, 12],
  zones: [8, 10], exits: [1, 1, 1, 1], stray: [9, 12], warden: [3, 4], rivals: 2,
});
const LIMITS = {
  port: {
    size: [224, 168], core: [120, 90], players: [17, 19], boxes: [315, 345], safes: [10, 12], bodies: [26, 34],
    zones: [22, 24], exits: [3, 2, 2, 2], stray: [29, 33], warden: [10, 12], rivals: 5, floor: [20500, 24500],
    water: [[0, 90, 83, 8], [87, 90, 59, 8], [120, 79, 26, 11], [152, 79, 56, 19], [216, 79, 8, 19]],
  },
  refinery: {
    size: [184, 152], core: [100, 80], players: [14, 16], boxes: [270, 300], safes: [8, 10], bodies: [25, 33],
    zones: [19, 21], exits: [2, 2, 1, 2], stray: [24, 28], warden: [11, 14], rivals: 5, floor: [16500, 20000],
    // Leave room for the tug, the mooring off the old shoal and the channel between the two bridges.
    water: [[96, 4, 5, 55], [35, 80, 65, 8], [100, 72, 20, 6], [126, 72, 46, 6], [178, 72, 6, 6]],
  },
  shipyard: {
    size: [200, 160], core: [110, 84], players: [16, 18], boxes: [295, 325], safes: [9, 11], bodies: [27, 35],
    zones: [19, 21], exits: [2, 2, 1, 2], stray: [26, 30], warden: [12, 15], rivals: 5, floor: [17500, 21000],
    // The crane barge and both channels. Only the bascule crosses the southern channel.
    water: [[104, 12, 5, 52], [110, 5, 4, 67], [114, 44, 8, 28], [23, 84, 27, 8],
      [57, 76, 65, 16], [113, 92, 9, 26], [113, 124, 9, 36]],
  },
  cape: {
    size: [208, 160], core: [114, 86], players: [11, 13], boxes: [280, 310], safes: [9, 11], bodies: [26, 34],
    zones: [18, 20], exits: [2, 2, 1, 2], stray: [29, 33], warden: [13, 16], rivals: 5, floor: [18500, 22000],
    // The eastern channel carries the cargo cage. Keep the tidal approach and floating bridge separate.
    water: [[103, 43, 23, 8], [114, 0, 12, 18], [114, 22, 12, 48], [114, 74, 12, 44],
      [0, 86, 40, 10], [46, 86, 68, 10], [110, 96, 4, 22], [110, 122, 16, 38]],
  },
  atoll: { size: [448, 294], players: [8, 8] },
};

const between = (n, [lo, hi]) => n >= lo && n <= hi;
const fix = (n) => +n.toFixed(2);
const median = (xs) => {
  const a = xs.slice().sort((x, y) => x - y), k = a.length >> 1;
  return a.length % 2 ? a[k] : fix((a[k - 1] + a[k]) / 2);
};

// A fixed fan of rays from tile centres. Precompute the crossed edges once for every origin.
// As in GameMap, the first solid face clips the ray; low obstacles and glass never do.
const RAYS = Array.from({ length: 24 }, (_, k) => {
  const a = k * Math.PI / 12, dx = Math.cos(a), dy = Math.sin(a);
  const ix = Math.abs(1 / dx), iy = Math.abs(1 / dy), steps = [];
  let x = 0, y = 0, u = ix / 2, v = iy / 2;
  while (Math.min(u, v) < 17.5) {
    const d = Math.min(u, v);
    if (u < v) { u += ix; x += Math.sign(dx); }
    else { v += iy; y += Math.sign(dy); }
    steps.push({ x, y, d });
  }
  return steps;
});

function measure(rows, closed, stats) {
  const w = rows[0].length, n = closed.length;
  const solid = new Uint8Array(n), distance = new Int32Array(n).fill(-1);
  const q = new Int32Array(n);
  let head = 0, tail = 0;
  for (let i = 0; i < n; i++) {
    const c = rows[Math.floor(i / w)][i % w];
    solid[i] = +SIGHT_BLOCK.includes(c);
    if (CONTAINER.includes(c)) { distance[i] = 0; q[tail++] = i; }
  }
  // Multi-source walking distances to a box including the last step to its lid.
  while (head < tail) {
    const i = q[head++];
    for (const j of [i - w, i + 1, i + w, i - 1]) if (closed[j] && distance[j] < 0) {
      distance[j] = distance[i] + 1;
      q[tail++] = j;
    }
  }
  let floor = 0, walk = 0, far = 0, out = 0, sight = 0, open = 0;
  for (let i = 0; i < n; i++) {
    if (!closed[i]) continue;
    floor++; walk += distance[i]; if (distance[i] > 15) far++;
    const x = i % w, y = Math.floor(i / w);
    if (!'",.:BP'.includes(rows[y][x])) continue;
    let total = 0;
    for (const ray of RAYS) {
      let r = 17.5;
      for (const s of ray) {
        if (x + s.x < 0 || x + s.x >= w || solid[i + s.x + s.y * w] !== 0) { r = s.d; break; }
      }
      total += r;
    }
    const mean = total / RAYS.length;
    out++; sight += mean; if (mean > 13) open++;
  }
  stats.floor = floor;
  stats.boxesPer1000 = fix(1000 * stats.containers / floor);
  stats.boxWalk = fix(walk / floor);
  stats.boxFarPct = fix(100 * far / floor);
  stats.sightMean = fix(sight / out);
  stats.sightOpenPct = fix(100 * open / out);
}

/**
 * Validate a map definition object.
 * @param {object} map the default export of a js/data/map_*.js module
 * @param {object} [opt] { hqRadius: min tiles between player spawns and the HQ zone center (25),
 *   expectW: 120, expectH: 90 }
 * @returns {{ok:boolean, errors:string[], warnings:string[], stats:object}}
 */
export function checkMap(map, opt = {}) {
  const errors = [], warnings = [], stats = {};
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const hqRadius = opt.hqRadius ?? 25;
  const limits = LIMITS[map?.id] || original(120, 90);
  const wide = !!limits.core, defSize = limits.size;
  const check = (name, n, range) => {
    if (!between(n, range)) err(name + ' ' + n + ' (want ' + range.join('-') + ')');
  };
  const expectW = opt.expectW ?? defSize[0], expectH = opt.expectH ?? defSize[1];

  if (!map || !Array.isArray(map.rows) || !map.rows.length) {
    err('map.rows missing');
    return { ok: false, errors, warnings, stats };
  }
  for (const k of ['id', 'name', 'nameEn']) if (typeof map[k] !== 'string' || !map[k]) err('map.' + k + ' missing');
  const rows = map.rows;
  const h = rows.length, w = rows[0].length;
  stats.size = w + 'x' + h;
  if (w !== expectW || h !== expectH) err(`size ${w}x${h}, expected ${expectW}x${expectH}`);
  rows.forEach((r, y) => { if (typeof r !== 'string' || r.length !== w) err(`row ${y} length ${r && r.length} != ${w}`); });
  if (errors.length) return { ok: false, errors, warnings, stats };

  const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? rows[y][x] : '');
  const idx = (x, y) => y * w + x;
  const inRect = (x, y, r) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];

  if (wide && (!Array.isArray(map.core) || map.core.join() !== [0, 0, ...limits.core].join())) err('wrong core size');
  const old = (x, y) => !wide || inRect(x, y, [0, 0, ...limits.core]);
  let gm;
  const visible = (x, y, u, v) => {
    gm ??= new GameMap(map);
    return gm.raySight((x + .5) * gm.tile, (y + .5) * gm.tile, (u + .5) * gm.tile, (v + .5) * gm.tile);
  };

  // ---- legend + census
  const counts = {};
  let bad = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    counts[c] = (counts[c] || 0) + 1;
    if (!LEGEND.includes(c)) { if (bad++ < 8) err(`illegal char ${JSON.stringify(c)} at ${x},${y}`); }
  }
  stats.chars = counts;

  // ---- enclosure (outer ring impassable)
  let leaks = 0;
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) if (!BORDER_OK.includes(at(x, y)) && leaks++ < 8) err(`border not sealed at ${x},${y} (${at(x, y)})`);
  for (let y = 1; y < h - 1; y++) for (const x of [0, w - 1]) if (!BORDER_OK.includes(at(x, y)) && leaks++ < 8) err(`border not sealed at ${x},${y} (${at(x, y)})`);

  // ---- player spawns
  const pTiles = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === 'P') pTiles.push([x, y]);
  const ps = Array.isArray(map.playerSpawns) ? map.playerSpawns : [];
  if (!Array.isArray(map.playerSpawns)) err('playerSpawns missing');
  stats.playerSpawns = ps.length;
  check('playerSpawns count', ps.length, limits.players);
  if (pTiles.length !== ps.length) err(`P chars in rows (${pTiles.length}) != playerSpawns entries (${ps.length})`);
  for (const p of ps) if (at(p.x, p.y) !== 'P') err(`playerSpawn ${p.x},${p.y} is not a P tile (${at(p.x, p.y)})`);
  if (!pTiles.length) { err('no P tiles; cannot flood fill'); return { ok: false, errors, warnings, stats }; }

  // ---- flood fills (D closed / D open)
  const flood = (sx, sy, doorOpen, allow) => {
    const seen = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const ok = (x, y) => { const c = at(x, y); return c !== '' && (!allow || allow(idx(x, y))) && (WALKABLE.includes(c) || (doorOpen && c === 'D')); };
    if (!ok(sx, sy)) return seen;
    seen[idx(sx, sy)] = 1; q[qt++] = idx(sx, sy);
    while (qh < qt) {
      const i = q[qh++], x = i % w, y = (i / w) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (ok(nx, ny) && !seen[idx(nx, ny)]) { seen[idx(nx, ny)] = 1; q[qt++] = idx(nx, ny); }
      }
    }
    return seen;
  };
  const [p0x, p0y] = pTiles[0];
  const closed = flood(p0x, p0y, false);
  const open = flood(p0x, p0y, true);
  for (const [x, y] of pTiles) if (!closed[idx(x, y)]) err(`P at ${x},${y} not connected to P at ${p0x},${p0y}`);

  let walkable = 0, unreached = 0, vault = 0;
  const vaultSet = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    if (!WALKABLE.includes(c)) continue;
    walkable++;
    const i = idx(x, y);
    if (closed[i]) continue;
    if (open[i]) { vault++; vaultSet[i] = 1; continue; }
    if (unreached++ < 12) err(`walkable tile ${x},${y} (${c}) unreachable even with the vault door open`);
  }
  if (unreached > 12) err(`... ${unreached} unreachable walkable tiles in total`);
  stats.walkableTiles = walkable;
  stats.walkablePct = +(100 * walkable / (w * h)).toFixed(1);
  stats.vaultInterior = vault;

  // A gated expedition has four heads guarding its one exit, no vault, switches, or level gates.
  if (map.id === 'atoll') {
    checkAtoll(map, stats, closed, err);
    return { ok: errors.length === 0, errors, warnings, stats };
  }

  // ---- vault door
  const dTiles = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === 'D') dTiles.push([x, y]);
  if (dTiles.length !== 1) err(`expected exactly one D, found ${dTiles.length}`);
  if (vault < 9) err(`vault interior has ${vault} tiles (want >= 9, i.e. 3x3)`);
  if (dTiles.length === 1) {
    const [dx, dy] = dTiles[0];
    let sides = 0, vaultSide = 0;
    for (const [ex, ey] of DIRS) { const i = idx(dx + ex, dy + ey); if (closed[i]) sides++; if (vaultSet[i]) vaultSide++; }
    if (!sides || !vaultSide) err(`D at ${dx},${dy} must join the reachable map (${sides}) to the vault (${vaultSide})`);
    stats.vaultDoor = dx + ',' + dy;
  }

  // ---- containers / switches need an adjacent reachable floor
  const cont = {}, vaultCont = {};
  let containerTotal = 0, bodiesIndoor = 0;
  const floorUnder = (x, y) => {
    const tally = {};
    for (const [ex, ey] of DIRS) { const c = at(x + ex, y + ey); if (c && '",.:_=+'.includes(c)) tally[c] = (tally[c] || 0) + 1; }
    let best = '', n = 0;
    for (const k in tally) if (tally[k] > n) { n = tally[k]; best = k; }
    return best;
  };
  const adjReach = (x, y, set) => DIRS.some(([ex, ey]) => { const nx = x + ex, ny = y + ey; return at(nx, ny) !== '' && set[idx(nx, ny)]; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    if (!CONTAINER.includes(c)) continue;
    containerTotal++;
    cont[c] = (cont[c] || 0) + 1;
    const inVault = !adjReach(x, y, closed) && adjReach(x, y, open);
    if (inVault) vaultCont[c] = (vaultCont[c] || 0) + 1;
    else if (!adjReach(x, y, closed) && !(c === 'B' && closed[idx(x, y)])) err(`container ${c} at ${x},${y} has no reachable neighbour`);
    if (c === 'B' && floorUnder(x, y) && INDOOR_FLOOR.includes(floorUnder(x, y))) bodiesIndoor++;
    if (!floorUnder(x, y)) warn(`container ${c} at ${x},${y} has no floor neighbour (floor under it is undefined)`);
  }
  stats.containers = containerTotal;
  stats.containerTypes = cont;
  stats.vaultContents = vaultCont;
  check('container total', containerTotal, limits.boxes);
  check('safes S', cont.S || 0, limits.safes);
  check('dead bodies B', cont.B || 0, limits.bodies);
  if (bodiesIndoor) err(`${bodiesIndoor} dead bodies are indoors (want outdoors)`);
  for (const k of 'KWMFXL') if (!cont[k]) err(`no ${k} containers`);
  if ((vaultCont.S || 0) !== 2 || (vaultCont.W || 0) !== 1 || Object.keys(vaultCont).length !== 2) {
    err(`vault must hold exactly 2 S + 1 W, has ${JSON.stringify(vaultCont)}`);
  }

  const switches = Array.isArray(map.switches) ? map.switches : [];
  if (!Array.isArray(map.switches)) err('switches missing');
  for (const s of switches) {
    if (!s.id || !s.name) err('switch without id/name');
    const self = WALKABLE.includes(at(s.x, s.y)) && closed[idx(s.x, s.y)];
    if (!self && !adjReach(s.x, s.y, closed)) err(`switch ${s.id} at ${s.x},${s.y} not reachable`);
  }

  // ---- zones
  const zones = Array.isArray(map.zones) ? map.zones : [];
  check('zones count', zones.length, limits.zones);
  const zoneById = {};
  for (const z of zones) {
    if (!z.id || !z.name || !Array.isArray(z.rect) || z.rect.length !== 4) { err('bad zone ' + JSON.stringify(z)); continue; }
    zoneById[z.id] = z;
    const [x, y, zw, zh] = z.rect;
    if (x < 0 || y < 0 || zw < 1 || zh < 1 || x + zw > w || y + zh > h) err(`zone ${z.id} rect out of bounds`);
    if (!(z.tier >= 1 && z.tier <= 3)) err(`zone ${z.id} tier ${z.tier}`);
  }
  for (let i = 0; i < zones.length; i++) for (let j = i + 1; j < zones.length; j++) {
    const a = zones[i].rect, b = zones[j].rect;
    if (a && b && a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) warn(`zones ${zones[i].id} and ${zones[j].id} overlap`);
  }
  const hq = zoneById.hq || zones.find((z) => z.tier === 3);
  if (!hq) err('no HQ (tier 3) zone');
  const zoneOf = (x, y) => zones.find((z) => z.rect && inRect(x, y, z.rect));

  // distance (Chebyshev rings) to the outer ring or open water — the coastline counts as an edge
  const bounds = (x, y) => wide && old(x, y) ? limits.core : [w, h];
  const edgeDist = (x, y) => {
    const [ew, eh] = bounds(x, y);
    for (let r = 1; r < 40; r++) {
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r) continue;
        if (i <= 0 || j <= 0 || i >= ew - 1 || j >= eh - 1 || at(i, j) === '~') return r - 1;
      }
    }
    return 99;
  };
  // ---- extracts
  const exs = Array.isArray(map.extracts) ? map.extracts : [];
  for (const [k, kind] of EXTRACT_KINDS.entries()) {
    if (LIMITS[map.id] && exs.filter((e) => e.kind === kind).length !== limits.exits[k]) err(map.id + ' needs ' + limits.exits[k] + ' ' + kind + ' extracts');
  }
  stats.extracts = exs.length;
  const exReach = [];
  for (const e of exs) {
    const r = e.rect;
    if (!e.id || !e.name || !Array.isArray(r) || r.length !== 4) { err('bad extract ' + JSON.stringify(e)); continue; }
    if (!EXTRACT_KINDS.includes(e.kind)) err(`extract ${e.id} kind ${e.kind}`);
    if (e.kind === 'chance' && !(e.p > 0 && e.p < 1)) err(`extract ${e.id} needs p in (0,1)`);
    if (e.kind === 'paid' && !(e.cost > 0)) err(`extract ${e.id} needs cost`);
    if (e.kind === 'switch' && !switches.some((s) => s.id === e.switchId)) err(`extract ${e.id} switchId ${e.switchId} unknown`);
    const [x, y, ew, eh] = r;
    const lo = Math.min(ew, eh), hi = Math.max(ew, eh);
    if (lo < 3 || hi > 5 || ew * eh > 20) err(`extract ${e.id} rect ${ew}x${eh} (want 3x3..5x4)`);
    if (x < 0 || y < 0 || x + ew > w || y + eh > h) { err(`extract ${e.id} out of bounds`); continue; }
    let n = 0, wk = 0;
    for (let j = y; j < y + eh; j++) for (let i = x; i < x + ew; i++) { if (WALKABLE.includes(at(i, j))) wk++; if (closed[idx(i, j)]) n++; }
    if (n < 4) err(`extract ${e.id} has ${n} reachable tiles (want >= 4)`);
    if (wk < ew * eh) warn(`extract ${e.id} rect has ${ew * eh - wk} non-walkable tiles`);
    if (!old(x, y)) {
      if (n < 12 || wk !== ew * eh) err('extract floor ' + e.id + ' needs at least 12 clear tiles');
      let shields = 0;
      for (let j = y - 5; j < y + eh + 5; j++) for (let i = x - 5; i < x + ew + 5; i++) {
        if (at(i, j) && '#%HTvcKWMFXSL'.includes(at(i, j))) shields++;
      }
      if (shields < 2) warn('little cover at extract ' + e.id);
    }
    const [bw, bh] = bounds(x, y);
    const edge = old(x, y) ? Math.min(x, y, bw - (x + ew), bh - (y + eh)) : edgeDist(x, y);
    if (edge > 12) warn(`extract ${e.id} is ${edge} tiles from the map edge`);
    if (e.rect && Math.min(...[[x, y], [x + ew - 1, y], [x, y + eh - 1], [x + ew - 1, y + eh - 1]].map(([i, j]) => edgeDist(i, j))) > 10) warn(`extract ${e.id} is far from the edge/shore`);
    exReach.push({ e, cx: x + ew / 2, cy: y + eh / 2, n });
  }
  stats.extractKinds = exs.map((e) => e.id + ':' + e.kind).join(' ');

  // ---- spawn distances / nearest extract by walking distance
  const bfsDist = (sx, sy) => {
    const d = new Int32Array(w * h).fill(-1);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    d[idx(sx, sy)] = 0; q[qt++] = idx(sx, sy);
    while (qh < qt) {
      const i = q[qh++], x = i % w, y = (i / w) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = idx(nx, ny);
        if (d[j] < 0 && WALKABLE.includes(rows[ny][nx])) { d[j] = d[i] + 1; q[qt++] = j; }
      }
    }
    return d;
  };
  if (hq) {
    const hx = hq.rect[0] + hq.rect[2] / 2, hy = hq.rect[1] + hq.rect[3] / 2;
    const near = {};
    stats.spawnTable = [];
    // Walking distance to an exit follows the same eight-way route as the chart.
    // The original four-way flood to the nearest edge is still in spawnTable.
    const nearest = [], newOnly = [], always = [];
    gm ??= new GameMap(map);
    const routeLength = (x, y, cx, cy) => {
      let u = (x + .5) * gm.tile, v = (y + .5) * gm.tile, distance = 0;
      const path = findPath(gm, u, v, cx * gm.tile, cy * gm.tile, { maxNodes: w * h });
      if (!path) return Infinity;
      for (let i = 0; i < path.length; i += 2) {
        distance += Math.hypot(path[i] - u, path[i + 1] - v) / gm.tile;
        u = path[i]; v = path[i + 1];
      }
      return distance;
    };
    for (const p of ps) {
      const dh = Math.hypot(p.x - hx, p.y - hy);
      if (dh < hqRadius) err(`player spawn ${p.x},${p.y} only ${dh.toFixed(1)} tiles from HQ center`);
      const edge = edgeDist(p.x, p.y);
      if (edge > 6) warn(`player spawn ${p.x},${p.y} is ${edge} tiles from the map edge / shoreline`);
      const d = bfsDist(p.x, p.y);
      let best = null, bd = Infinity, ad = Infinity, distance = Infinity;
      const all = [];
      for (const { e, cx, cy } of exReach) {
        let m = Infinity;
        const [x, y, ew, eh] = e.rect;
        for (let j = y; j < y + eh; j++) for (let i = x; i < x + ew; i++) { const v = d[idx(i, j)]; if (v >= 0 && v < m) m = v; }
        const length = routeLength(p.x, p.y, cx, cy);
        distance = Math.min(distance, length);
        if (e.kind === 'always') ad = Math.min(ad, length);
        all.push(e.id + '=' + m);
        if (m < bd) { bd = m; best = e.id; }
      }
      nearest.push(fix(distance)); always.push(fix(ad));
      if (!old(p.x, p.y)) newOnly.push(fix(distance));
      near[best] = (near[best] || 0) + 1;
      stats.spawnTable.push(`P ${p.x},${p.y} hq=${dh.toFixed(0)} nearest=${best} (${all.join(' ')})`);
    }
    stats.spawnNearest = near;
    stats.exitSteps = [Math.min(...nearest), median(nearest), Math.max(...nearest)];
    stats.alwaysMedian = median(always);
    if (wide) {
      stats.newExitMin = Math.min(...newOnly);
      stats.newExitMedian = median(newOnly);
      stats.newExitMax = Math.max(...newOnly);
      stats.newAlwaysMedian = median(always.filter((_, k) => !old(ps[k].x, ps[k].y)));
    }
    if (Object.keys(near).length < 4) warn(`player spawns are near only ${Object.keys(near).length} distinct extracts`);
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      if (Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y) < 12) warn(`player spawns ${ps[i].x},${ps[i].y} and ${ps[j].x},${ps[j].y} are close`);
    }
  }

  // ---- AI spawns + boss
  const ai = Array.isArray(map.aiSpawns) ? map.aiSpawns : [];
  const byF = { stray: [], warden: [], rival: [] };
  for (const s of ai) {
    if (!FACTIONS.includes(s.faction)) { err('bad aiSpawn faction ' + JSON.stringify(s)); continue; }
    byF[s.faction].push(s);
    if (!WALKABLE.includes(at(s.x, s.y)) || !closed[idx(s.x, s.y)]) err(`aiSpawn ${s.faction} at ${s.x},${s.y} not on reachable floor (${at(s.x, s.y)})`);
    const z = zoneById[s.zone];
    if (!z) err(`aiSpawn ${s.faction} at ${s.x},${s.y} zone ${s.zone} unknown`);
    else if (!inRect(s.x, s.y, z.rect)) warn(`aiSpawn ${s.faction} at ${s.x},${s.y} outside its zone ${s.zone}`);
    if (!(s.n >= 1)) err(`aiSpawn at ${s.x},${s.y} n=${s.n}`);
    // rivals count too: raid.js picks the candidate spawn farthest from any AI, so a spawn near one is (almost) never used
    for (const p of ps) if (Math.hypot(p.x - s.x, p.y - s.y) < 10) warn(`aiSpawn ${s.faction} at ${s.x},${s.y} within 10 tiles of player spawn ${p.x},${p.y}`);
  }
  const range = (arr, lo, hi, nlo, nhi, name) => {
    if (arr.length < lo || arr.length > hi) err(`${name} entries ${arr.length} (want ${lo}-${hi})`);
    for (const s of arr) if (s.n < nlo || s.n > nhi) err(`${name} at ${s.x},${s.y} n=${s.n} (want ${nlo}-${nhi})`);
  };
  range(byF.stray, ...limits.stray, 1, 3, 'strays');
  range(byF.warden, ...limits.warden, 1, 2, 'wardens');
  range(byF.rival, limits.rivals, limits.rivals, 1, 1, 'rivals');
  for (const s of byF.stray) { const z = zoneById[s.zone]; if (z && z.tier > 2) err(`stray spawn at ${s.x},${s.y} in tier ${z.tier} zone`); }
  if (hq) for (const s of byF.warden) {
    const [x, y, zw, zh] = hq.rect;
    const dx = Math.max(x - s.x, 0, s.x - (x + zw - 1)), dy = Math.max(y - s.y, 0, s.y - (y + zh - 1));
    if (Math.max(dx, dy) > 6 && !s.post) err(`warden spawn at ${s.x},${s.y} not in/around HQ`);   // post: a guard post elsewhere, meant so
  }
  stats.ai = { stray: byF.stray.reduce((a, s) => a + s.n, 0), warden: byF.warden.reduce((a, s) => a + s.n, 0), rival: byF.rival.length };
  // Spawn jitter safety: raid.js places AI at spawn ± jitter px (strays/wardens/rivals ±40, boss guards ±70) and
  // resolves blocked points with map.nearestFree (Chebyshev rings, north row first, no connectivity check).
  // Every jittered point must resolve to a tile reachable with the vault closed (never into the vault).
  const T = 32;
  const nearestFree = (tx, ty, maxR) => {
    for (let r = 0; r <= maxR; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const c = at(tx + dx, ty + dy);   // '' (outside the map) is blocked, as in GameMap.walkable
      if (c && WALKABLE.includes(c)) return [tx + dx, ty + dy];
    }
    return null;
  };
  const jitterSafe = (sx, sy, jit, label) => {
    const cx = sx * T + T / 2, cy = sy * T + T / 2;
    for (let oy = -jit; oy <= jit; oy += 2) for (let ox = -jit; ox <= jit; ox += 2) {
      const tx = Math.floor((cx + ox) / T), ty = Math.floor((cy + oy) / T);
      const r = nearestFree(tx, ty, 5);
      if (!r || !closed[idx(r[0], r[1])]) { err(`${label} at ${sx},${sy}: jitter point tile ${tx},${ty} resolves to ${r ? r.join(',') + (vaultSet[idx(r[0], r[1])] ? ' (inside the vault)' : ' (unreachable)') : 'nothing'}`); return; }
    }
  };
  for (const s of ai) jitterSafe(s.x, s.y, 40, 'aiSpawn ' + s.faction);
  const b = map.boss;
  if (b && typeof b.x === 'number') jitterSafe(b.x, b.y, 70, 'boss guard spawn around boss');
  if (!b || typeof b.x !== 'number') err('boss missing');
  else {
    if (!WALKABLE.includes(at(b.x, b.y)) || !closed[idx(b.x, b.y)]) err(`boss at ${b.x},${b.y} not on reachable floor`);
    if (b.guards !== 3) warn(`boss guards ${b.guards} (brief says 3)`);
    if (dTiles.length === 1) {
      const d = bfsDist(b.x, b.y);
      let m = Infinity;
      for (const [ex, ey] of DIRS) { const v = d[idx(dTiles[0][0] + ex, dTiles[0][1] + ey)]; if (v >= 0) m = Math.min(m, v); }
      stats.bossToVaultDoor = m;
      if (m > 8) warn(`boss is ${m} steps from the vault door`);
    }
    const z = zoneOf(b.x, b.y);
    if (!z || z.tier !== 3) warn('boss not inside a tier 3 zone');
  }

  // ---- geometry stats
  const blocks = (x, y) => { const c = at(x, y); return c === '' || SIGHT_BLOCK.includes(c); };
  let segs = 0;
  const mids = [];
  // horizontal edges between rows y-1 and y (merged runs with the same facing). Lines 0 and h are included:
  // outside the map blocks sight, so open border tiles (fence gate, sea) make edges there too (as GameMap.buildSegments).
  for (let y = 0; y <= h; y++) {
    let run = 0, x0 = 0;
    for (let x = 0; x <= w; x++) {
      const a = x < w && blocks(x, y - 1), c = x < w && blocks(x, y);
      const t = x < w && a !== c ? (a ? 1 : 2) : 0;
      if (t !== run) { if (run) { segs++; mids.push((x0 + x) / 2, y); } run = t; x0 = x; }
    }
  }
  for (let x = 0; x <= w; x++) {
    let run = 0, y0 = 0;
    for (let y = 0; y <= h; y++) {
      const a = y < h && blocks(x - 1, y), c = y < h && blocks(x, y);
      const t = y < h && a !== c ? (a ? 1 : 2) : 0;
      if (t !== run) { if (run) { segs++; mids.push(x, (y0 + y) / 2); } run = t; y0 = y; }
    }
  }
  stats.sightSegments = segs;
  // densest 36x36-tile window (≈ what a visibility query around the player touches)
  let dense = 0;
  for (let wy = 0; wy + 36 <= h + 6; wy += 6) for (let wx = 0; wx + 36 <= w + 6; wx += 6) {
    let n = 0;
    for (let k = 0; k < mids.length; k += 2) if (mids[k] >= wx && mids[k] < wx + 36 && mids[k + 1] >= wy && mids[k + 1] < wy + 36) n++;
    if (n > dense) dense = n;
  }
  stats.sightSegmentsMax36 = dense;
  let doorTiles = 0, dead = 0, indoor = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    if (c === '+') doorTiles++;
    if (c === '_' || c === '=' || c === '+') indoor++;
    if (WALKABLE.includes(c)) {
      let n = 0;
      for (const [dx, dy] of DIRS) if (WALKABLE.includes(at(x + dx, y + dy))) n++;
      if (n === 1) dead++;
    }
  }
  // doorway groups (connected + runs)
  const dseen = new Uint8Array(w * h);
  let doorGroups = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (rows[y][x] !== '+' || dseen[idx(x, y)]) continue;
    doorGroups++;
    const st = [[x, y]]; dseen[idx(x, y)] = 1;
    while (st.length) { const [cx, cy] = st.pop(); for (const [dx, dy] of DIRS) { const nx = cx + dx, ny = cy + dy; if (at(nx, ny) === '+' && !dseen[idx(nx, ny)]) { dseen[idx(nx, ny)] = 1; st.push([nx, ny]); } } }
  }
  // doorways must join walkable tiles on opposite sides; windows must separate two non-wall tiles
  const WALL = '#%HD';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = rows[y][x];
    if (c === '+') {
      const ns = WALKABLE.includes(at(x, y - 1)) && WALKABLE.includes(at(x, y + 1));
      const ew = WALKABLE.includes(at(x - 1, y)) && WALKABLE.includes(at(x + 1, y));
      if (!ns && !ew) warn(`doorway at ${x},${y} does not join two walkable tiles`);
    } else if (c === 'w') {
      const ns = at(x, y - 1) && at(x, y + 1) && !WALL.includes(at(x, y - 1)) && !WALL.includes(at(x, y + 1)) && at(x, y - 1) !== 'w';
      const ew = at(x - 1, y) && at(x + 1, y) && !WALL.includes(at(x - 1, y)) && !WALL.includes(at(x + 1, y)) && at(x - 1, y) !== 'w';
      if (!ns && !ew) warn(`window at ${x},${y} is not between two open tiles`);
    }
  }
  stats.doorwayTiles = doorTiles;
  stats.doorways = doorGroups;
  stats.indoorPct = +(100 * indoor / (w * h)).toFixed(1);
  stats.deadEndTiles = dead;
  stats.windows = counts.w || 0;
  // cover spacing: Chebyshev distance from outdoor walkable ground to the nearest bullet-stopping tile
  {
    const COVER = '#%HTDvcKWMFXSL';
    const d = new Int16Array(w * h).fill(-1);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (COVER.includes(rows[y][x])) { d[idx(x, y)] = 0; q[qt++] = idx(x, y); }
    while (qh < qt) {
      const i = q[qh++], x = i % w, y = (i / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || d[idx(nx, ny)] >= 0) continue;
        d[idx(nx, ny)] = d[i] + 1; q[qt++] = idx(nx, ny);
      }
    }
    let max = 0, far = 0, out = 0, mx = 0, my = 0;
    if (wide) stats.newCoverGap = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!'",.:BP'.includes(rows[y][x]) || !closed[idx(x, y)]) continue;
      out++;
      const v = d[idx(x, y)];
      if (!old(x, y)) stats.newCoverGap = Math.max(stats.newCoverGap, v);
      if (v > max) { max = v; mx = x; my = y; }
      if (v > 6) far++;
    }
    stats.coverMaxGap = max + ' @' + mx + ',' + my;
    stats.coverFarPct = +(100 * far / Math.max(1, out)).toFixed(2);
    if (max > 8) warn(`open ground at ${mx},${my} is ${max} tiles from any cover`);
  }
  stats.cover = (counts.c || 0) + (counts.v || 0);
  measure(rows, closed, stats);
  stats.mapBytes = opt.bytes ?? Buffer.byteLength(JSON.stringify(map));
  stats.props = map.props?.length || 0;
  if (wide) {
    if (stats.ai.stray < map.strayCap + 9) err('stray capacity needs at least nine extra candidates');
    if (!Number.isInteger(map.strayCap) || map.strayCap < 1) err('missing strayCap');
    if (map.rivals !== limits.rivals) err('wrong rival capacity');
    if (stats.props > 300 || containerTotal > 400) err('too many props or boxes');
    for (const a of ai) {
      if (old(a.x, a.y)) continue;
      if (a.faction === 'warden' && a.post !== 1) err('new warden without post at ' + [a.x, a.y]);
      for (const p of ps) {
        const d = Math.hypot(a.x - p.x, a.y - p.y);
        if (d < (a.faction === 'warden' ? 22 : 15)) err('new patrol too close to entry ' + [p.x, p.y]);
        if (d <= 17.5 && visible(p.x, p.y, a.x, a.y)) err('new patrol visible from entry ' + [p.x, p.y]);
      }
    }
    stats.entryWardens = [];
    for (const { x, y } of ps) {
      if (old(x, y)) continue;
      const n = ai.reduce((sum, a) => sum + (a.faction === 'warden' && Math.hypot(a.x - x, a.y - y) <= REACH ? a.n : 0), 0);
      stats.entryWardens.push(n);
      if (n > WARDENS_NEAR) err('entry ' + [x, y] + ' has ' + n + ' wardens within ' + REACH + ' tiles');
    }
    // Check all seats in the connected, visible patch around every entry, not just a 3x3 count.
    stats.entrySpace = [];
    for (const { x, y } of ps) {
      const cells = [[x, y]], visited = new Set([idx(x, y)]);
      for (const [i, j] of cells) for (const [dx, dy] of DIRS) {
        const u = i + dx, v = j + dy, t = idx(u, v);
        if (visited.has(t) || !closed[t] || Math.hypot(u - x, v - y) > 2.3 || !visible(x, y, u, v)) continue;
        visited.add(t); cells.push([u, v]);
      }
      stats.entrySpace.push(cells.length);
      if (cells.length < 8) err('entry space ' + [x, y] + ' has only ' + cells.length + ' tiles');
      if (!old(x, y) && zoneOf(x, y)?.tier === 3) err('entry inside tier 3 zone ' + [x, y]);
    }

    // Close all but one opening at a time, then walk from the OLD bank to every new floor.
    const mouths = map.opened, gate = new Uint8Array(w * h);
    if (!Array.isArray(mouths) || !mouths.length) err('missing opened passages');
    else {
      for (const [k, r] of mouths.entries()) {
        if (!Array.isArray(r) || r.length !== 4 || !r.every(Number.isInteger) || r[2] < 1 || r[3] < 1 ||
            !old(r[0], r[1]) || !old(r[0] + r[2] - 1, r[1] + r[3] - 1)) {
          err('invalid opening ' + k); continue;
        }
        for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) {
          if (gate[idx(x, y)]) err('overlapping opening ' + k);
          gate[idx(x, y)] = k + 1;
        }
      }
      const first = ps.find(({ x, y }) => old(x, y));
      if (!first) err('no entry in core');
      else for (let k = 1; k <= mouths.length; k++) {
        const reach = flood(first.x, first.y, false, (i) => !gate[i] || gate[i] === k);
        if (rows.some((row, y) => [...row].some((c, x) => !old(x, y) && WALKABLE.includes(c) && !reach[idx(x, y)]))) {
          err('opening ' + k + ' alone cannot reach the entire extension');
        }
      }
    }
    for (const [x, y, rw, rh] of limits.water || []) {
      for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) {
        if (!old(i, j) && at(i, j) !== '~') err('water route blocked at ' + [i, j]);
      }
    }
    if (map.id === 'cape') {
      for (let j = 43; j < 51; j++) for (let i = 126; i < 145; i++) {
        if (blocks(i, j)) err('cable route blocked at ' + [i, j]);
      }
    }
    const goal = (key, lo, hi) => {
      if (!between(stats[key], [lo, hi])) warn(key + ' ' + stats[key] + ' outside ' + lo + '..' + hi);
    };
    goal('floor', ...limits.floor);
    goal('boxesPer1000', 13.5, 18);
    goal('boxWalk', 0, 9);
    goal('boxFarPct', 0, 15);
    goal('sightMean', 9, 12);
    goal('sightOpenPct', 0, map.id === 'cape' ? 45 : 30);
    goal('newCoverGap', 0, map.id === 'cape' ? 6 : 7);
    goal('newExitMin', 10, 110);
    goal('newExitMedian', 25, map.id === 'port' ? 50 : 45);   // the port's entry on the quay of the car yard lies in the middle, far from every exit
    goal('newExitMax', 10, 110);
    goal('alwaysMedian', 65, 110);
    goal('mapBytes', 1, 70000);
    goal('sightSegments', 1, 5000);
  }
  return { ok: errors.length === 0, errors, warnings, stats };
}

function checkAtoll(m, s, closed, err) {
  const g = new GameMap(m), T = g.tile, { w, h } = g;
  const free = (x, y) => g.inBounds(x, y) && !!closed[x + y * w];
  const centre = (x, y) => [(x + .5) * T, (y + .5) * T];
  const at = ([x, y, w, h]) => ({ x: x * T, y: y * T, w: w * T, h: h * T });
  const box = ([x, y, a, b]) => [x, y, a, b].every(Number.isInteger) && a > 0 && b > 0 && x > 0 && y > 0 && x + a < w && y + b < h;
  const each = ([x, y, a, b], check) => {
    for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (!check(i, j)) return false;
    return true;
  };
  if (g.doors.length || s.vaultInterior || m.boss || m.switches.length || m.strayCap !== 0 || m.timeLimit !== 1500) err('invalid atoll rules');
  if (s.walkableTiles < 78000 || s.walkableTiles > 87000) err('atoll floor area');
  if (m.sectors.length !== 4 || m.sectors.map(p => p.id).join() !== 'chain,glass,wire,well' ||
      new Set(m.sectors.map(p => p.boss)).size !== 4) err('four station heads');
  if (m.zones.length < 37 || new Set(m.zones.map(z => z.id)).size !== m.zones.length) err('invalid zone list');
  for (const z of m.zones) if (!z.name || !box(z.rect) || ![2, 3].includes(z.tier)) err('invalid zone ' + z.id);
  for (const r of m.decks) if (!box(r)) err('deck out of bounds ' + r);
  for (const s of m.sectors) {
    if (!s.name || !s.boss || g.zoneAt(s.x, s.y)?.id !== s.id || !free(s.x, s.y)) err('invalid station ' + s.id);
    let high = 0, low = 0;
    for (let x = s.x - 16; x <= s.x + 16; x++) for (let y = s.y - 16; y <= s.y + 16; y++) {
      if (g.charAt(x, y) === 'H') high++;
      if (g.charAt(x, y) === 'c') low++;
    }
    if (high < 32 || low < 6) err('not enough cover at ' + s.id);
  }
  if (new Set(m.playerSpawns.map(p => p.x + ',' + p.y)).size !== 8) err('need eight different landings');
  if (m.aiSpawns.length !== 16) err('sixteen watch pairs');
  for (const p of m.aiSpawns) {
    if (p.faction !== 'warden' || p.n !== 2 || g.zoneAt(p.x, p.y)?.id !== p.zone || !free(p.x, p.y)) err('invalid post ' + p.zone);
  }
  for (const p of m.playerSpawns) {
    if (entryPlaces(g, centre(p.x, p.y), 4).some(([x, y], i, all) => all.findIndex(([u, v]) => u === x && v === y) !== i)) err('no space for four at ' + [p.x, p.y]);
    if ([...m.aiSpawns, ...m.sectors].some(a => Math.hypot(p.x - a.x, p.y - a.y) < 30)) err('enemy too close to landing ' + [p.x, p.y]);
  }
  const part = new Set();
  for (const { k, x, y, w, h } of m.props) {
    if (k !== 'baffle' && !m.sectors.some(q => q.id === k)) err('unknown installation ' + k);
    if (!box([x, y, w, h]) || !each([x, y, w, h], (i, j) => {
      const cell = i + j * g.w;
      if (part.has(cell) || g.charAt(i, j) !== 'H') return false;
      part.add(cell);
      return true;
    })) err('equipment collision or wrong footprint ' + [k, x, y]);
  }
  for (const { tx: x, ty: y } of g.containers) if (!DIRS.some(([i, j]) => free(x + i, y + j))) err('unreachable box ' + [x, y]);
  Object.assign(s, { containers: g.containers.length, sightSegments: g.segCount, props: m.props.length, zones: m.zones.length, legs: [] });
  if (s.containers < 395 || s.containers > 440 || s.props < 100 || s.sightSegments > 5000) err('atoll content / drawing budget');
  const ex = m.extracts[0];
  if (m.extracts.length !== 1 || ex?.kind !== 'seals' || !box(ex.rect) || !each(ex.rect, free)) return err('need one walkable sealed exit');
  const goals = [...m.sectors.map(q => at([q.x, q.y, 1, 1])), at(ex.rect)];
  // Exercise the very same distance and guidance as the HUD, from all eight starts and every sector.
  for (const goal of goals) {
    const ds = [...m.playerSpawns, ...m.sectors].map(({ x, y }) => {
      if (!firstLeg(g, goal, ...centre(x, y), 12)) err('missing route from ' + [x, y]);
      return Math.round(onFoot(g, goal, ...centre(x, y)) / T);
    });
    if (ds.some(d => !Number.isFinite(d) || d > 500)) err('bad distances ' + ds);
    s.legs.push(Math.max(...ds));
  }
}

/** Human readable report. */
export function formatReport(res, map) {
  const s = res.stats, out = [];
  out.push(`FOGLINE map check: ${map && map.id} "${map && map.name}" ${s.size || ''}`);
  if (map?.id === 'atoll' && s.legs) {
    out.push('  connected floor ' + s.walkableTiles + ' (' + s.walkablePct + '%), boxes ' + s.containers + ', zones ' + s.zones);
    out.push('  landings ' + s.playerSpawns + ', heads 4, max metres on foot to posts and bell ' + s.legs.join('/'));
    out.push('  sight segments ' + s.sightSegments + ', props ' + s.props);
  } else if (s.chars) {
    out.push(`  walkable ${s.walkableTiles} tiles (${s.walkablePct}%), indoor ${s.indoorPct}%, vault interior ${s.vaultInterior}, vault door ${s.vaultDoor}`);
    out.push(`  containers ${s.containers}: ${Object.entries(s.containerTypes || {}).map(([k, v]) => k + '=' + v).join(' ')}  vault: ${JSON.stringify(s.vaultContents)}`);
    out.push(`  doorways ${s.doorways} (${s.doorwayTiles} tiles), windows ${s.windows}, low cover tiles ${s.cover}, sight segments ${s.sightSegments} (max ${s.sightSegmentsMax36}/36x36), dead-end tiles ${s.deadEndTiles}`);
    out.push(`  cover: max gap ${s.coverMaxGap}, outdoor tiles > 6 from cover ${s.coverFarPct}%`);
    out.push('  floor ' + s.floor + ', boxes/1000 ' + s.boxesPer1000 + ', steps to box ' + s.boxWalk + ' (>15: ' + s.boxFarPct + '%), sight ' + s.sightMean + ' (>13: ' + s.sightOpenPct + '%)');
    out.push('  nearest exit ' + s.exitSteps?.join('/') + ', always median ' + s.alwaysMedian + ', ' + s.mapBytes + ' bytes, ' + s.props + ' props');
    if (s.entrySpace) out.push('  new entries ' + [s.newExitMin, s.newExitMedian, s.newExitMax].join('/') + ', always median ' + s.newAlwaysMedian + ', new cover gap ' + s.newCoverGap + ', min entry space ' + Math.min(...s.entrySpace) + ', wardens within reach ' + s.entryWardens.join(' '));
    out.push(`  extracts ${s.extractKinds}`);
    out.push(`  ai ${JSON.stringify(s.ai)}  boss->vault door ${s.bossToVaultDoor} steps  player spawns ${s.playerSpawns} nearest ${JSON.stringify(s.spawnNearest)}`);
    if (s.spawnTable) for (const l of s.spawnTable) out.push('    ' + l);
    out.push('  chars ' + Object.entries(s.chars).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + v).join(' '));
  }
  for (const w of res.warnings) out.push('  WARN  ' + w);
  for (const e of res.errors) out.push('  ERROR ' + e);
  out.push(res.ok ? 'PASS' : `FAIL (${res.errors.length} errors)`);
  return out.join('\n');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const args = process.argv.slice(2);
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const file = args.find((a) => !a.startsWith('--'));
  const files = file ? [path.resolve(file)] : ['port', 'refinery', 'shipyard', 'cape', 'atoll'].map((id) => path.join(root, 'js/data/map_' + id + '.js'));
  try {
    const reports = {};
    for (const f of files) {
      const { default: map } = await import(pathToFileURL(f).href);
      const res = checkMap(map, { bytes: statSync(f).size });
      reports[map.id] = res;
      if (!res.ok) process.exitCode = 1;
      if (args.includes('--json')) continue;
      if (args.includes('--quiet')) console.log(res.ok ? 'PASS' : 'FAIL\n' + res.errors.join('\n'));
      else console.log(formatReport(res, map));
    }
    if (args.includes('--json')) console.log(JSON.stringify(file ? Object.values(reports)[0] : reports, null, 2));
  } catch (e) {
    console.error('mapcheck: cannot load ' + file + ': ' + (e.stack || e.message));
    process.exit(1);
  }
}
