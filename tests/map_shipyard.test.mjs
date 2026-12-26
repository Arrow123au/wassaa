// node --test tests/map_shipyard.test.mjs
// 黒崎造船所 as it is played: what the landmarks draw is what blocks, every space has two ways in, nobody starts in an
// enemy's sight. The rules of the paid gate, the crane barge, the vault card and the jobs are covered in alpha06.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkMap } from '../tools/mapcheck.mjs';
import { TILE as T, XP, RAID } from '../js/config.js';
import { makeRng } from '../js/core/util.js';
import shipyard from '../js/data/map_shipyard.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { GameMap } from '../js/world/map.js';
import { lineWalkable } from '../js/world/path.js';
import { Raid } from '../js/raid/raid.js';
import { updateSupply } from '../js/raid/supply.js';
import { SKIN, craneClearance, ownedTiles, paintShipyard, paintYardGround } from '../js/render/shipyard.js';

const map = new GameMap(shipyard);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const mid = (n) => (n + 0.5) * T;
const at = (x, y) => map.charAt(x, y);
const inRect = (x, y, [rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh;
/** Every tile [x, y] of a rect given as an array or as an object. */
function* tiles(r) {
  const [x, y, w, h] = Array.isArray(r) ? r : [r.x, r.y, r.w, r.h];
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) yield [i, j];
}
function start(seed, opt = {}) {
  const p = newProfile();
  p.xp = XP.levels[4];
  p.flags.map = 'shipyard';
  const q = migrate(p);
  return new Raid({ mapDef: q.flags.map, inv: q.loadout, profile: q, seed, ...opt });
}

// What each prop is meant to be: tall steel, or something to crouch behind. A new kind has to be sorted in here.
const TALL = ['block', 'boxes', 'cabin', 'curved', 'engine', 'light', 'winch'];
const LOW = ['anchor', 'bars', 'capstan', 'cart', 'chain', 'jig', 'keel', 'pipes', 'plates', 'screw', 'shaft', 'staging', 'tetra', 'timber'];

/** Rows of a plated stretch with the inner and outer edge of the plating as drawn (tiles, at the middle of the row). */
function* plating(sh) {
  for (const [s, row, rows] of sh.plates) for (let y = row; y < row + rows; y++) {
    const outer = (sh.hb[y - sh.y0] + sh.hb[y - sh.y0 + 1]) / 2;
    yield { s, y, outer, inner: Math.max(0, outer - SKIN / T) };
  }
}

test('the yard keeps the names and numbers that jobs, texts and the raid rules refer to', () => {
  const report = checkMap(shipyard);
  assert.ok(report.ok, report.errors.join('\n'));
  assert.deepEqual(report.warnings, []);
  assert.deepEqual([map.id, map.name, map.w, map.h, shipyard.minLevel], ['shipyard', '黒崎造船所', 200, 160, 5]);
  assert.deepEqual(shipyard.zones.map((z) => [z.id, z.name, z.tier]), [
    ['steel', '鋼材置場', 1], ['gate', '資材搬入区', 1], ['foundry', '艤装工場', 2], ['cranes', 'クレーン軌道', 2], ['assembly', '船体組立棟', 3],
    ['drydock', '第一乾ドック', 2], ['slipway', '南船台', 1], ['paintshop', '塗装・溶接棟', 2], ['mole', '艤装岸壁', 2],
    ['mould', '現図場', 2], ['propeller', '推進器棟', 2], ['chainworks', '製鎖工場', 2], ['rafts', '貯木場', 1],
    ['towtank', '試験水槽', 2], ['subshed', '潜水艇庫', 3], ['bascule', '跳ね橋', 1], ['breakers', '解体浜', 2],
    ['crewhuts', '工員宿舎', 1], ['scrap', '古鉄置場', 1], ['boilers', '汽缶置場', 1]]);
  assert.deepEqual(shipyard.extracts.map(({ rect, ...e }) => e), [
    { id: 'slip', name: '進水路', kind: 'always' }, { id: 'beacon', name: '防波堤灯台', kind: 'chance', p: 0.5 },
    { id: 'freight_gate', name: '資材搬出門', kind: 'paid', cost: 5000 },
    { id: 'crane_barge', name: '起重機船', kind: 'switch', switchId: 'sw_flood', delay: 50 },
    { id: 'mooring', name: '沖の係船杭', kind: 'always' }, { id: 'timber_raft', name: '丸太いかだ', kind: 'chance', p: 0.5 },
    { id: 'carrier', name: '資材運搬車', kind: 'switch', switchId: 'sw_bridge', delay: 55 }]);
  assert.deepEqual(shipyard.switches[1], { id: 'sw_bridge', name: '橋の信号盤', x: 128, y: 130 });

  // 「水門制御盤は組立棟の南東」
  const hall = shipyard.zones.find((z) => z.id === 'assembly').rect, [panel] = shipyard.switches;
  assert.equal(shipyard.hint, '水門制御盤は組立棟の南東');
  assert.deepEqual([panel.id, panel.name], ['sw_flood', '水門制御盤']);
  assert.ok(inRect(panel.x, panel.y, hall));
  assert.ok(panel.x > hall[0] + hall[2] * 0.6 && panel.y > hall[1] + hall[3] * 0.6, 'the panel is in the south-east of the hall');

  const force = {};
  for (const a of shipyard.aiSpawns) force[a.faction] = (force[a.faction] || 0) + a.n;
  assert.deepEqual(force, { stray: 51, warden: 23, rival: 5 });
  assert.deepEqual([shipyard.boss.name, shipyard.boss.guards], ['鯨骨', 3]);
  assert.equal(shipyard.playerSpawns.length, 17);

  // the value of a raid hangs on this mix and on how much of it lies in which tier
  const kinds = {}, tiers = {};
  // Check the 310 ordinary containers as before, then the three appended shelves and the full mix.
  const allKinds = {}, allTiers = {}, combinedKinds = {}, combinedTiers = {}, shelves = [];
  for (const [i, c] of map.containers.entries()) {
    const t = map.tierAt(c.tx, c.ty);
    combinedKinds[c.ch] = (combinedKinds[c.ch] || 0) + 1;
    combinedTiers[t] = (combinedTiers[t] || 0) + 1;
    if (c.vault) {
      assert.ok(!inRect(c.tx, c.ty, shipyard.core));
      shelves.push([i, c.ch, c.vault.id, t]);
      continue;
    }
    allKinds[c.ch] = (allKinds[c.ch] || 0) + 1;
    allTiers[t] = (allTiers[t] || 0) + 1;
    if (!inRect(c.tx, c.ty, shipyard.core)) continue;
    kinds[c.ch] = (kinds[c.ch] || 0) + 1;
    tiers[t] = (tiers[t] || 0) + 1;
  }
  assert.deepEqual(shelves, [[310, 'K', 'float_scrap', 1], [311, 'K', 'float_model', 1], [312, 'K', 'float_loft', 1]]);
  assert.deepEqual(combinedKinds, { K: 70, F: 29, L: 48, M: 17, S: 10, W: 17, B: 31, X: 91 });
  assert.deepEqual(combinedTiers, { 1: 95, 2: 168, 3: 50 });
  assert.deepEqual(allKinds, { K: 67, F: 29, L: 48, M: 17, S: 10, W: 17, B: 31, X: 91 });
  assert.deepEqual(allTiers, { 1: 92, 2: 168, 3: 50 });
  assert.deepEqual(kinds, { K: 21, F: 10, L: 15, M: 9, S: 5, W: 7, B: 12, X: 27 });
  assert.deepEqual(tiers, { 1: 28, 2: 62, 3: 16 });
});

test('the map file is exactly what the generator writes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'yard-'));
  try {
    const out = join(dir, 'map.js'), root = fileURLToPath(new URL('..', import.meta.url));
    execFileSync(process.execPath, ['tools/mapgen_shipyard.mjs', '--out=' + out], { cwd: root });
    assert.equal(readFileSync(new URL('../js/data/map_shipyard.js', import.meta.url), 'utf8'), readFileSync(out, 'utf8'));
  } finally { rmSync(dir, { recursive: true }); }
});

test('everything that blocks is part of a landmark, and blocks as much as it looks like', () => {
  // tile -> what a landmark puts there: H = steel above eye level, c = waist-high cover, f = steps that only stop feet
  const want = new Map(), put = (cells, c) => { for (const [x, y] of cells) want.set(x + ',' + y, c); };
  const { dock, crane } = shipyard;
  put(tiles(dock), 'f');
  put(tiles([dock.x + dock.step, dock.y + dock.step, dock.w - dock.step - 1, dock.h - 2 * dock.step]), null);
  for (const s of dock.stairs) put(tiles(s), null);
  for (const r of shipyard.ribs) put(tiles([r.x, r.y, r.n, 1]), 'H');
  for (const [x, y] of crane.legs) put(tiles([x, y, 2, 2]), 'H');
  for (const k of shipyard.keel) put(tiles(k), 'c');
  for (const p of shipyard.props) {
    assert.ok(TALL.includes(p.kind) !== LOW.includes(p.kind), 'unsorted prop ' + p.kind);
    put(tiles(p), TALL.includes(p.kind) ? 'H' : 'c');
  }
  for (const [k, c] of want) if (c) assert.equal(at(...k.split(',').map(Number)), c, 'landmark tile ' + k);

  // the plating is thinner than a tile: its middle line decides, and no tile is solid that it does not touch
  const steel = new Set();
  for (const sh of shipyard.shells) for (const { s, y, outer, inner } of plating(sh)) {
    const x = Math.floor(sh.cx + s * (outer + inner) / 2);
    assert.equal(at(x, y), 'H', 'plating at ' + [x, y]);
    const lo = Math.min(sh.hb[y - sh.y0], sh.hb[y - sh.y0 + 1]) - SKIN / T, hi = Math.max(sh.hb[y - sh.y0], sh.hb[y - sh.y0 + 1]);
    const a = sh.cx + s * lo, b = sh.cx + s * hi;
    for (let i = Math.floor(Math.min(a, b)); i <= Math.floor(Math.max(a, b)); i++) steel.add(i + ',' + y);
  }
  const transom = shipyard.shells.find((sh) => sh.transom), last = transom.y0 + transom.hb.length - 2, half = transom.hb.at(-1);
  for (let x = Math.floor(transom.cx - half) - 1; x <= transom.cx + half; x++) if (Math.abs(x + 0.5 - transom.cx) > transom.transom) steel.add(x + ',' + last);

  const own = ownedTiles(map);
  for (let y = 1; y < map.h - 1; y++) for (let x = 1; x < map.w - 1; x++) {
    const c = at(x, y), w = want.get(x + ',' + y);
    if (c === 'H') assert.ok(w === 'H' || steel.has(x + ',' + y), 'nothing tall is drawn at ' + [x, y]);
    else if (c === 'c' || c === 'f') assert.equal(w, c, 'nothing is drawn at ' + [x, y]);
    // the default art of a tile (container stack, crate, fence) must not show through under a landmark
    if ('Hcf'.includes(c) && !shipyard.props.some((p) => p.kind === 'boxes' && inRect(x, y, [p.x, p.y, p.w, p.h]))) assert.equal(own[y * map.w + x], 1, 'default art at ' + [x, y]);
  }
  // rails and launching ways lie flush with the ground: nothing but landmarks and crates stands on them
  for (const r of [...shipyard.rails, ...shipyard.ways]) for (const [x, y] of tiles(r)) {
    assert.ok(map.walkable(x, y) || map.isWater(x, y) || want.get(x + ',' + y) || steel.has(x + ',' + y) || 'KWMFXSL'.includes(at(x, y)), at(x, y) + ' on the rails at ' + [x, y]);
  }
  // and what those letters do: sight and fire stop at steel, fire stops at low cover, neither at the steps of the dock
  const does = (x, y) => [map.blocksMove(x, y), map.blocksSight(x, y), map.bulletBlock(x, y)];
  assert.deepEqual(does(shipyard.ribs[0].x, shipyard.ribs[0].y), [true, true, 2]);
  assert.deepEqual(does(shipyard.keel[0].x, shipyard.keel[0].y), [true, false, 1]);
  assert.deepEqual(does(dock.x, dock.y), [true, false, 0]);
  for (const s of dock.stairs) for (const [x, y] of tiles(s)) assert.ok(map.walkable(x, y), 'stair ' + [x, y]);
});

test('plating is tight at every angle, the frames between the plates are open', () => {
  const rng = makeRng(14);
  let shots = 0;
  for (const sh of shipyard.shells) for (const [s, row, rows] of sh.plates) for (let k = 0; k < 160; k++) {
    // a point on the plating and a line through it, up to 50° off the square, between two places where somebody can stand
    const y = row + 0.1 + (rows - 0.2) * rng(), i = Math.min(sh.hb.length - 2, Math.floor(y - sh.y0)), f = y - sh.y0 - i;
    const b = sh.hb[i] + (sh.hb[i + 1] - sh.hb[i]) * f - SKIN / T / 2;
    if (b < 0.4) continue;                                  // the cast stem closes the tip
    const slope = sh.hb[i + 1] - sh.hb[i], q = Math.atan2(-slope, 1) + (rng() - 0.5) * 1.7;
    const px = (sh.cx + s * b) * T, py = y * T, ux = s * Math.cos(q) * 1.3 * T, uy = Math.sin(q) * 1.3 * T;
    if (py - Math.abs(uy) < row * T || py + Math.abs(uy) > (row + rows) * T) continue;   // it may pass the end of the stretch
    const [x0, y0, x1, y1] = [px - ux, py - uy, px + ux, py + uy], where = [x0 / T, y0 / T, x1 / T, y1 / T].map((v) => v.toFixed(2)).join(' ');
    if (map.blocksMove(Math.floor(x0 / T), Math.floor(y0 / T)) || map.blocksMove(Math.floor(x1 / T), Math.floor(y1 / T))) continue;
    shots++;
    assert.equal(map.raySight(x0, y0, x1, y1), false, 'sight through the plating ' + where);
    assert.ok(map.rayBullet(x0, y0, x1, y1, x0, y0).hit && map.rayBullet(x1, y1, x0, y0, x1, y1).hit, 'bullet through the plating ' + where);
    assert.equal(lineWalkable(map, x0, y0, x1, y1, 0), false, 'walked through the plating ' + where);
  }
  assert.ok(shots > 200, 'only ' + shots + ' usable lines');

  // from the lane inside the hull the yard is seen in slices: closed at every frame, open at most of the bays between
  const { berth } = shipyard, rows = [...Array(17).keys()].map((i) => i + 33).concat([...Array(17).keys()].map((i) => i + 54));
  for (const [lane, out] of [[13, berth.x - 1], [18, berth.x + berth.w]]) {
    const open = rows.filter((y) => map.raySight(mid(lane), mid(y), mid(out), mid(y))).length / rows.length;
    assert.ok(open > 0.35 && open < 0.7, 'share of open rows from x=' + lane + ': ' + open.toFixed(2));
    for (const r of shipyard.ribs) if (r.cx === 16 && (r.s < 0) === (lane < 16)) assert.equal(map.raySight(mid(lane), mid(r.y), mid(out), mid(r.y)), false, 'frame at row ' + r.y);
  }
});

/** Walkable tiles reached from the first spawn over tiles accepted by ok. */
function flood(ok, from = shipyard.playerSpawns[0]) {
  const seen = new Uint8Array(map.w * map.h), st = [[from.x, from.y]];
  seen[from.y * map.w + from.x] = 1;
  while (st.length) {
    const [x, y] = st.pop();
    for (const [a, b] of D4) {
      const i = x + a, j = y + b;
      if (!map.inBounds(i, j) || seen[j * map.w + i] || !ok(i, j)) continue;
      seen[j * map.w + i] = 1; st.push([i, j]);
    }
  }
  return seen;
}

test('every space but the vault can be left two ways, and the main routes are two tiles wide', () => {
  const walk = (x, y) => map.walkable(x, y), all = flood(walk), count = (s) => s.reduce((n, v) => n + v, 0), total = count(all);
  // openings: every group of joined doorway tiles, every stair of the dock
  const groups = shipyard.dock.stairs.map((s) => [...tiles(s)]), known = new Set();
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    if (at(x, y) !== '+' || known.has(x + ',' + y)) continue;
    const cells = [], st = [[x, y]]; known.add(x + ',' + y);
    while (st.length) { const c = st.pop(); cells.push(c); for (const [a, b] of D4) { const k = (c[0] + a) + ',' + (c[1] + b); if (at(c[0] + a, c[1] + b) === '+' && !known.has(k)) { known.add(k); st.push([c[0] + a, c[1] + b]); } } }
    groups.push(cells);
  }
  assert.ok(groups.length > 30);
  for (const g of groups) {
    const shut = new Set(g.map(String));
    assert.equal(count(flood((x, y) => walk(x, y) && !shut.has(x + ',' + y))) + g.length, total, 'closing ' + g[0] + ' cuts a space off');
  }
  // no pocket behind a mouth of one tile that an enemy could run into and get jammed in
  const s0 = shipyard.playerSpawns[0];
  for (let y = 1; y < map.h - 1; y++) for (let x = 1; x < map.w - 1; x++) {
    if (!all[y * map.w + x] || (x === s0.x && y === s0.y)) continue;
    if (D4.filter(([a, b]) => walk(x + a, y + b)).length > 3) continue;
    const lost = total - 1 - count(flood((i, j) => walk(i, j) && !(i === x && j === y)));
    assert.ok(lost <= 1, lost + ' tiles hang behind ' + [x, y]);
  }
  // a mover two tiles wide gets from every entry point to every exit, to the panel and to the boss
  const wide = (x, y) => walk(x, y) && walk(x + 1, y) && walk(x, y + 1) && walk(x + 1, y + 1);
  const stand = (x, y) => [[0, 0], [-1, 0], [0, -1], [-1, -1]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => wide(a, b));
  const [fx, fy] = stand(s0.x, s0.y), net = flood(wide, { x: fx, y: fy });
  const spots = [...shipyard.playerSpawns, ...shipyard.switches, shipyard.boss, ...shipyard.extracts.map(({ rect: [x, y] }) => ({ x, y }))];
  for (const { x, y } of spots) { const p = stand(x, y); assert.ok(p && net[p[1] * map.w + p[0]], 'no wide way to ' + [x, y]); }
});

test('nobody enters in sight of an enemy or beside a way out', () => {
  const far = 560, posts = [...shipyard.aiSpawns, shipyard.boss];
  for (const p of shipyard.playerSpawns) {
    for (const e of shipyard.extracts) {
      const [x, y, w, h] = e.rect, d = Math.hypot(Math.max(x - p.x, 0, p.x - x - w + 1), Math.max(y - p.y, 0, p.y - y - h + 1));
      assert.ok(d >= 10, 'entry ' + [p.x, p.y] + ' is ' + d.toFixed(1) + ' tiles from ' + e.name);
    }
    for (const a of posts) for (const ox of [-40, 0, 40]) for (const oy of [-40, 0, 40]) {   // the raid spreads them this far
      const x = mid(a.x) + ox, y = mid(a.y) + oy;
      if (map.blocksMove(Math.floor(x / T), Math.floor(y / T)) || Math.hypot(x - mid(p.x), y - mid(p.y)) > far) continue;
      assert.equal(map.raySight(mid(p.x), mid(p.y), x, y), false, 'entry ' + [p.x, p.y] + ' is seen from ' + [a.x, a.y]);
    }
  }
});

test('raids start fair and use all entry points; the supply crate lands where everybody can get to it', () => {
  const used = {}, N = 240;
  for (let seed = 1; seed <= N; seed++) {
    const r = start(seed * 31, { near: true }), p = r.player, n = {};   // near: also the entries beside an open exit (a player's first raids)
    const k = Math.floor(p.x / T) + ',' + Math.floor(p.y / T);
    used[k] = (used[k] || 0) + 1;
    for (const a of r.actors) {
      if (a === p) continue;
      n[a.faction] = (n[a.faction] || 0) + 1;
      assert.ok(Math.hypot(a.x - p.x, a.y - p.y) > r.cond.visRange || !map.raySight(p.x, p.y, a.x, a.y), 'seed ' + seed * 31 + ': ' + a.faction + ' in sight at the start');
      assert.ok(!map.blocksMove(Math.floor(a.x / T), Math.floor(a.y / T)));
    }
    assert.equal(n.boss, 1);
    assert.equal(n.rival, 5);
    assert.equal(n.warden, 23 + shipyard.boss.guards);
    assert.ok(n.stray >= shipyard.strayCap - 3 && n.stray <= shipyard.strayCap - 2, n.stray + ' strays at the start');
    if (seed > 60) continue;
    r.t = r.supplyDropAt;
    updateSupply(r, 0.1);
    const { tx, ty, x, y } = r.supplyDrop;
    assert.ok('",.:'.includes(at(tx, ty)) && D4.every(([dx, dy]) => r.map.reachable(tx + dx, ty + dy)) && Math.hypot(x - p.x, y - p.y) >= 480, 'crate at ' + [tx, ty]);
  }
  assert.deepEqual(new Set(Object.keys(used)), new Set(shipyard.playerSpawns.map((p) => p.x + ',' + p.y)));
  for (const [k, n] of Object.entries(used)) assert.ok(n / N < 0.25, 'entry ' + k + ' in ' + (100 * n / N).toFixed(0) + ' % of raids');
});

test('the lighthouse shows only on approach whether its boat is there', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 20 && seen.size < 2; seed++) {
    const r = start(seed), ex = r.extracts.find((e) => e.id === 'beacon'), status = () => r.extractInfo().find((e) => e.id === ex.id).status;
    assert.equal(status(), 'unknown');
    r.player.x = ex.x + ex.w / 2; r.player.y = ex.y + ex.h / 2;
    r.updateExtract(RAID.extractTime);
    seen.add(status());
    assert.equal(status(), ex.open ? 'open' : 'closed');
    assert.equal(r.result?.exId, ex.open ? 'beacon' : undefined);
  }
  assert.deepEqual(seen, new Set(['closed', 'open']));
});

test('the crane is see-through for whoever stands under its steel and solid from a distance', () => {
  const c = shipyard.crane, cx = mid(c.x + c.w / 2), cy = (c.y + c.h / 2) * T;
  assert.equal(craneClearance(c, cx, cy), 0);
  for (const [x, y] of c.legs) assert.equal(craneClearance(c, (x + 1) * T, (y + 1) * T), 0, 'leg ' + [x, y]);
  assert.ok(craneClearance(c, cx, cy + 12 * T) > 5 * T);
  let last = 0;
  for (let d = 0; d < 12 * T; d += 8) { const v = craneClearance(c, cx, cy + d); assert.ok(v >= last && v - last <= 8.001); last = v; }
});

/** A canvas context that writes down what it is asked to do. */
function recorder() {
  const log = [], state = {};
  const ctx = new Proxy(state, {
    get: (o, k) => (k in o ? o[k] : (...a) => {
      if (a.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new Error(String(k) + ' got ' + a);
      log.push(k + '(' + a.map((v) => (typeof v === 'number' ? +v.toFixed(3) : typeof v)).join() + ')');
      return { addColorStop() {} };
    }),
    set: (o, k, v) => { o[k] = v; if (typeof v !== 'object') log.push(k + '=' + v); return true; },
  });
  return { ctx, log };
}

test('every landmark has its painter, and a chunk looks the same whenever it is painted', () => {
  const paint = (x, y, def = shipyard) => {
    const { ctx, log } = recorder();
    paintYardGround(ctx, def, T, x, y, x + 16, y + 16);
    paintShipyard(ctx, def, T, x - 1, y - 1, x + 17, y + 17);
    return log.join('\n');
  };
  const spots = [];
  for (let y = 0; y < map.h; y += 16) for (let x = 0; x < map.w; x += 16) spots.push([x, y]);
  const first = spots.map((s) => paint(...s));
  const again = spots.slice().reverse().map((s) => paint(...s)).reverse();
  assert.deepEqual(again.map((s, i) => s === first[i]), spots.map(() => true));
  assert.ok(first.reduce((n, s) => n + s.length, 0) > 1e5, 'nothing was painted');
  // a landmark that is taken out of the definition disappears from the picture
  for (const key of ['ribs', 'keel', 'props', 'shells', 'rails', 'ways', 'decals']) {
    const bare = { ...shipyard, [key]: [] };
    assert.ok(spots.some((s, i) => paint(...s, bare) !== first[i]), key + ' are not drawn');
  }
});
