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
const MAP_SIZES = { port: [120, 90], refinery: [100, 80], shipyard: [110, 84], cape: [114, 86] };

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
  const fourKindMap = map?.id === 'refinery' || map?.id === 'shipyard' || map?.id === 'cape';
  const defSize = MAP_SIZES[map?.id] || MAP_SIZES.port;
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
  if (ps.length < 8 || ps.length > 10) err(`playerSpawns count ${ps.length} (want 8-10)`);
  if (pTiles.length !== ps.length) err(`P chars in rows (${pTiles.length}) != playerSpawns entries (${ps.length})`);
  for (const p of ps) if (at(p.x, p.y) !== 'P') err(`playerSpawn ${p.x},${p.y} is not a P tile (${at(p.x, p.y)})`);
  if (!pTiles.length) { err('no P tiles; cannot flood fill'); return { ok: false, errors, warnings, stats }; }

  // ---- flood fills (D closed / D open)
  const flood = (sx, sy, doorOpen) => {
    const seen = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const ok = (x, y) => { const c = at(x, y); return c !== '' && (WALKABLE.includes(c) || (doorOpen && c === 'D')); };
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
  if (containerTotal < 80 || containerTotal > 110) err(`container total ${containerTotal} (want 80-110)`);
  if ((cont.S || 0) < 4 || (cont.S || 0) > 6) err(`safes S ${cont.S || 0} (want 4-6)`);
  if ((cont.B || 0) < 8 || (cont.B || 0) > 12) err(`dead bodies B ${cont.B || 0} (want 8-12)`);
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
  if (zones.length < 8 || zones.length > 10) err(`zones count ${zones.length} (want 8-10)`);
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
  const edgeDist = (x, y) => {
    for (let r = 1; r < 40; r++) {
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r) continue;
        if (i <= 0 || j <= 0 || i >= w - 1 || j >= h - 1 || at(i, j) === '~') return r - 1;
      }
    }
    return 99;
  };
  // ---- extracts
  const exs = Array.isArray(map.extracts) ? map.extracts : [];
  if (fourKindMap && (exs.length !== 4 || !EXTRACT_KINDS.every((kind) => exs.some((e) => e.kind === kind)))) {
    err(`${map.id} needs one always, chance, paid and switch extract each`);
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
    const edge = Math.min(x, y, w - (x + ew), h - (y + eh));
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
    for (const p of ps) {
      const dh = Math.hypot(p.x - hx, p.y - hy);
      if (dh < hqRadius) err(`player spawn ${p.x},${p.y} only ${dh.toFixed(1)} tiles from HQ center`);
      const edge = edgeDist(p.x, p.y);
      if (edge > 6) warn(`player spawn ${p.x},${p.y} is ${edge} tiles from the map edge / shoreline`);
      const d = bfsDist(p.x, p.y);
      let best = null, bd = Infinity;
      const all = [];
      for (const { e } of exReach) {
        let m = Infinity;
        const [x, y, ew, eh] = e.rect;
        for (let j = y; j < y + eh; j++) for (let i = x; i < x + ew; i++) { const v = d[idx(i, j)]; if (v >= 0 && v < m) m = v; }
        all.push(e.id + '=' + m);
        if (m < bd) { bd = m; best = e.id; }
      }
      near[best] = (near[best] || 0) + 1;
      stats.spawnTable.push(`P ${p.x},${p.y} hq=${dh.toFixed(0)} nearest=${best} (${all.join(' ')})`);
    }
    stats.spawnNearest = near;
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
  range(byF.stray, 9, 12, 1, 3, 'strays');
  range(byF.warden, 3, 4, 1, 2, 'wardens');
  range(byF.rival, 2, 2, 1, 1, 'rivals');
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
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!'",.:BP'.includes(rows[y][x]) || !closed[idx(x, y)]) continue;
      out++;
      const v = d[idx(x, y)];
      if (v > max) { max = v; mx = x; my = y; }
      if (v > 6) far++;
    }
    stats.coverMaxGap = max + ' @' + mx + ',' + my;
    stats.coverFarPct = +(100 * far / Math.max(1, out)).toFixed(2);
    if (max > 8) warn(`open ground at ${mx},${my} is ${max} tiles from any cover`);
  }
  stats.cover = (counts.c || 0) + (counts.v || 0);
  return { ok: errors.length === 0, errors, warnings, stats };
}

/** Human readable report. */
export function formatReport(res, map) {
  const s = res.stats, out = [];
  out.push(`FOGLINE map check: ${map && map.id} "${map && map.name}" ${s.size || ''}`);
  if (s.chars) {
    out.push(`  walkable ${s.walkableTiles} tiles (${s.walkablePct}%), indoor ${s.indoorPct}%, vault interior ${s.vaultInterior}, vault door ${s.vaultDoor}`);
    out.push(`  containers ${s.containers}: ${Object.entries(s.containerTypes || {}).map(([k, v]) => k + '=' + v).join(' ')}  vault: ${JSON.stringify(s.vaultContents)}`);
    out.push(`  doorways ${s.doorways} (${s.doorwayTiles} tiles), windows ${s.windows}, low cover tiles ${s.cover}, sight segments ${s.sightSegments} (max ${s.sightSegmentsMax36}/36x36), dead-end tiles ${s.deadEndTiles}`);
    out.push(`  cover: max gap ${s.coverMaxGap}, outdoor tiles > 6 from cover ${s.coverFarPct}%`);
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
  const files = file ? [path.resolve(file)] : ['port', 'refinery', 'shipyard', 'cape'].map((id) => path.join(root, 'js/data/map_' + id + '.js'));
  try {
    const reports = {};
    for (const f of files) {
      const { default: map } = await import(pathToFileURL(f).href);
      const res = checkMap(map);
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
