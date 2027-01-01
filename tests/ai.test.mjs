// FOGLINE — enemy AI behaviour tests (ai agent). Run: node tests/ai.test.mjs
// Uses the real Raid (all four maps and small handcrafted arenas). Prints PASS/FAIL lines plus measured numbers;
// exits with code 1 when anything fails. Takes about a minute (5 seeds × 10 simulated minutes of every map).
// The port keeps its place in the order, the other maps follow at the end: actor ids count on through the whole file and
// set when an enemy looks up, so a change to one map would reshuffle every raid that is played after it.
// Optional: node tests/ai.test.mjs quick   → fewer seeds / shorter runs.
import { MAPS } from '../js/data/maps.js';
import { Raid } from '../js/raid/raid.js';
import { AI_DEBUG } from '../js/raid/ai.js';
import { on, clearAll } from '../js/core/events.js';
import { newProfile, beginRaid } from '../js/game/profile.js';
import { newItem, def } from '../js/game/itemutil.js';
import { findPath, smoothPath } from '../js/world/path.js';
import { makeRng, angleDiff } from '../js/core/util.js';
import { RAID, NOISE, SIGNAL, TILE } from '../js/config.js';

const T = TILE, DT = 1 / 60;
const QUICK = process.argv.includes('quick');
const STATES = new Set(['patrol', 'suspicious', 'investigate', 'combat', 'search', 'return']);
let fails = 0;
const check = (name, cond, info = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  [' + info + ']' : '')); if (!cond) fails++; };
const note = (s) => console.log('     ' + s);
const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const sorted = (xs) => xs.slice().sort((p, q) => p - q);
const median = (xs) => { const s = sorted(xs); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
const pct = (xs, p) => { const s = sorted(xs); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

// console.error is used by Raid when an aiUpdate throws (it catches): count those as failures
let consoleErrors = 0;
const origErr = console.error;
console.error = (...args) => { consoleErrors++; if (consoleErrors < 5) origErr(...args); };

// ───────────────────────────────────────────── helpers ─────────────────────────────────────────────

const AMMO = { '9mm': 'a9_fmj', '556': 'a556_fmj', '762': 'a762_fmj', '12g': 'a12_buck' };
function gun(id) { const d = def(id); return newItem(id, { ld: { a: AMMO[d.caliber] || 'a9_fmj', n: d.mag } }); }
/** Give an actor a specific primary weapon (full magazine). */
function arm(a, id) { a.inv.primary = gun(id); a.wi = 0; a.reload = null; a.syncFromInv(); }

function mkInput() {
  const st = { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false, sneak: false, mouse: { x: 0, y: 0, active: false }, touch: true, fireEdge: false };
  const q = new Set();
  return { state: st, pressed: (k) => (q.has(k) ? (q.delete(k), true) : false), press: (k) => q.add(k) };
}

/** A Raid with a scripted-test profile. o: { god (default true), primary, fog (default light) } */
function mkRaid(mapDef, seed, o = {}) {
  const p = newProfile();
  beginRaid(p);
  if (o.primary) p.loadout.primary = gun(o.primary);
  const raid = new Raid({ mapDef, inv: p.loadout, seed, profile: p, fog: o.fog || 'light', timeLimit: 1e5, quiet: o.quiet, near: true, dev: { god: o.god !== false } });   // near: from every entry, as in a player's first raids
  if (o.primary) raid.player.infiniteAmmo = true;
  return raid;
}

/** Rectangular arena: '#' border, '.' floor; paint(rect) draws more tiles. One tier-2 zone covers the floor. */
function arena(w, h, paint, extra = {}) {
  const g = [];
  for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push(x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.'); g.push(r); }
  const rect = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
  if (paint) paint(rect);
  return { id: 'arena', name: 'arena', rows: g.map((r) => r.join('')), zones: [{ id: 'arena', name: 'arena', rect: [1, 1, w - 2, h - 2], tier: 2 }],
    extracts: [], switches: [], playerSpawns: [[1, 1]], aiSpawns: [], ...extra };
}

const wx = (tx) => tx * T + T / 2;
function put(a, tx, ty, face) { a.x = wx(tx); a.y = wx(ty); a.vx = 0; a.vy = 0; if (face != null) { a.face = face; a.aim = face; } }
function spawn(raid, faction, tx, ty, info = {}) {
  const a = raid.spawnAI(faction, wx(tx), wx(ty), info);
  if (!a) throw new Error('spawnAI failed at ' + tx + ',' + ty);
  return a;
}
const tileOf = (a) => [Math.floor(a.x / T), Math.floor(a.y / T)];
const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y);

/** Does AI a see actor o right now by its own rules (range, cone or proximity, LOS)? */
function aiSees(raid, a, o) {
  const R = raid.cond.visRange * (a.faction === 'stray' ? 0.85 : 1);
  const half = (a.faction === 'warden' || a.faction === 'boss' ? 50 : 45) * Math.PI / 180;
  const dx = o.x - a.x, dy = o.y - a.y, d = Math.hypot(dx, dy);
  if (d > R) return false;
  if (d > 64 && Math.abs(angleDiff(a.face, Math.atan2(dy, dx))) > half) return false;
  return raid.los(a.x, a.y, o.x, o.y);
}

/** Smallest enclosed walkable region with ≥ 4 tiles (the sealed vault): a place to park the player. */
function hideSpot(map) {
  const w = map.w, h = map.h, comp = new Int32Array(w * h);
  let best = null, label = 0;
  for (let i = 0; i < w * h; i++) {
    if (comp[i] || !map.walkable(i % w, (i / w) | 0)) continue;
    label++;
    const st = [i], cells = [];
    comp[i] = label;
    while (st.length) {
      const c = st.pop(); cells.push(c);
      const x = c % w, y = (c - x) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (!comp[j] && map.walkable(nx, ny)) { comp[j] = label; st.push(j); }
      }
    }
    if (cells.length >= 4 && (!best || cells.length < best.length)) best = cells;
  }
  if (!best || best.length > 200) return null;
  const c = best[best.length >> 1];
  return [c % w, (c / w) | 0];
}

/** Scripted player: walks to random reachable points (never into extracts) and shoots the nearest visible actor. */
function makePilot(raid, seed) {
  return { rng: makeRng(seed * 7919 + 17), path: null, pi: 0, t: 0, grid: { w: raid.map.w, h: raid.map.h, walkable: (x, y) => raid.map.walkable(x, y) } };
}
function inExtract(raid, x, y, m) {
  for (const ex of raid.extracts) if (x >= ex.x - m && x <= ex.x + ex.w + m && y >= ex.y - m && y <= ex.y + ex.h + m) return true;
  return false;
}
function pilot(raid, pl, inp) {
  const p = raid.player, st = inp.state, map = raid.map;
  pl.t -= DT;
  if (!pl.path || pl.t <= 0 || pl.pi >= pl.path.length) {
    pl.path = null; pl.t = 12;
    for (let k = 0; k < 6 && !pl.path; k++) {
      const tx = Math.floor(p.x / T) + Math.floor((pl.rng() - 0.5) * 44), ty = Math.floor(p.y / T) + Math.floor((pl.rng() - 0.5) * 44);
      if (!map.reachable(tx, ty)) continue;
      if (inExtract(raid, wx(tx), wx(ty), 2 * T)) continue;
      const path = findPath(pl.grid, p.x, p.y, wx(tx), wx(ty), { maxNodes: 5000 });
      if (path) { pl.path = smoothPath(pl.grid, path, p.r + 1, T, p.x, p.y); pl.pi = 0; }
    }
  }
  let mx = 0, my = 0;
  if (pl.path && pl.pi < pl.path.length) {
    const dx = pl.path[pl.pi] - p.x, dy = pl.path[pl.pi + 1] - p.y, d = Math.hypot(dx, dy);
    if (d < 12) pl.pi += 2; else { mx = dx / d; my = dy / d; }
  }
  if (inExtract(raid, p.x, p.y, 0)) { pl.path = null; pl.t = 0; }
  let tgt = null, bd = 620;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer) continue;
    const d = Math.hypot(a.x - p.x, a.y - p.y);
    if (d < bd) { bd = d; tgt = a; }
  }
  st.touch = true; st.mouse.active = false; st.sprint = false; st.sneak = false;
  if (tgt) { st.aimActive = true; st.aimMag = 1; st.aim.x = tgt.x - p.x; st.aim.y = tgt.y - p.y; st.fire = (raid.t % 0.6) < 0.35; mx *= 0.3; my *= 0.3; }
  else { st.aimActive = false; st.fire = false; }
  st.move.x = mx; st.move.y = my;
  if (p.ammoInMag() === 0) inp.press('reload');
}

function resetDebug() {
  for (const k of ['ms', 'updates', 'paths', 'pathFails', 'queued', 'covers', 'unsticks', 'rescues', 'errors', 'left']) AI_DEBUG[k] = 0;
  AI_DEBUG.lastError = '';
}

const t00 = Date.now();

// ───────────────────── 1. robustness: 5 seeds × 10 simulated minutes, scripted shooting god player ─────────────────────
function robustness(MAP) {
  const seeds = QUICK ? 3 : 5, secs = QUICK ? 180 : 600;
  let errs = 0, nan = 0, inWall = 0, badState = 0, dupCombat = 0, frozen = 0, rescues = 0, aiShots = 0, deaths = 0, left = 0, alerts = 0;
  let firstProblem = '';
  consoleErrors = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    clearAll(); resetDebug();
    const raid = mkRaid(MAP, seed * 101 + 3, { primary: 'ar_kestrel', fog: seed % 3 === 0 ? 'heavy' : 'light' });
    const inp = mkInput(), pl = makePilot(raid, seed);
    const wasCombat = new Map();
    on('shot', (e) => { if (e.a.kind === 'ai') aiShots++; });
    on('death', (e) => { if (e.a.kind === 'ai') deaths++; });
    on('alert', (e) => {
      alerts++;
      if (e.level === 'combat' && wasCombat.get(e.a)) { dupCombat++; if (!firstProblem) firstProblem = 'duplicate combat alert #' + e.a.id; }
    });
    const n = Math.round(secs / DT);
    for (let i = 0; i < n; i++) {
      pilot(raid, pl, inp);
      try { raid.update(DT, inp); } catch (e) { errs++; if (!firstProblem) firstProblem = String(e.stack || e); }
      if (raid.state !== 'play') { if (!firstProblem) firstProblem = 'raid ended: ' + raid.state; break; }
      for (const a of raid.actors) {
        if (a.kind !== 'ai') continue;
        wasCombat.set(a, !a.dead && a.brain && a.brain.state === 'combat');
        if (a.dead || i % 6) continue;
        if (!Number.isFinite(a.x) || !Number.isFinite(a.y) || !Number.isFinite(a.face) || !Number.isFinite(a.alert)) { nan++; if (!firstProblem) firstProblem = 'NaN #' + a.id; }
        const [tx, ty] = tileOf(a);
        if (raid.map.blocksMove(tx, ty)) { inWall++; if (!firstProblem) firstProblem = 'in wall #' + a.id + ' ' + tx + ',' + ty; }
        if (!a.brain || !STATES.has(a.brain.state) || a.alert < 0 || a.alert > 1) { badState++; if (!firstProblem) firstProblem = 'bad state #' + a.id; }
        if (a.brain.state === 'combat' && a.brain.hiding && a.brain.cph !== 1) frozen++;   // the clock that ends a fight stands still for him
      }
    }
    errs += AI_DEBUG.errors;
    if (AI_DEBUG.errors && !firstProblem) firstProblem = AI_DEBUG.lastError;
    rescues += AI_DEBUG.rescues;
    left += raid.actors.filter((a) => a.left).length;
  }
  errs += consoleErrors;
  check('1 robustness (' + MAP.id + '): no exceptions over ' + seeds + ' seeds x ' + secs + ' s', errs === 0, 'errors ' + errs + (firstProblem ? ' first: ' + firstProblem.split('\n')[0] : ''));
  check('1 robustness (' + MAP.id + '): no NaN, never inside walls, valid states', nan === 0 && inWall === 0 && badState === 0, 'nan ' + nan + ' inWall ' + inWall + ' badState ' + badState + ' (emergency un-sticks ' + rescues + ')');
  check('1 robustness (' + MAP.id + '): nobody counts as hiding who has left his full cover', frozen === 0, frozen + ' samples');
  check('1 robustness (' + MAP.id + '): alerts once per transition', dupCombat === 0, 'alerts ' + alerts + ' duplicate combat ' + dupCombat);
  note('AI shots ' + aiShots + ', AI deaths ' + deaths + ', rivals extracted ' + left + ' (' + ((Date.now() - t00) / 1000).toFixed(1) + ' s wall)');
}
robustness(MAPS.port);

// ───────────────────── 2. wall honesty ─────────────────────
{
  // sealed room (x 14..26, y 4..20); the player walks, sprints and fires inside it; three AI outside face it
  const md = arena(40, 24, (rect) => { rect(14, 4, 26, 20, '#'); rect(15, 5, 25, 19, '.'); }, { playerSpawns: [[20, 12], [3, 3]] });
  let combat = 0, shots = 0, maxAlert = 0, closest = 1e9;
  const visited = new Set();
  for (let seed = 1; seed <= 3; seed++) {
    clearAll();
    const raid = mkRaid(md, 500 + seed, { primary: 'ar_kestrel' });
    put(raid.player, 16, 12, Math.PI);
    const ais = [spawn(raid, 'warden', 8, 12, { role: 'sentry', face: 0 }), spawn(raid, 'stray', 9, 7, { role: 'sentry', face: 0.4 }),
      spawn(raid, 'rival', 9, 17, { role: 'sentry', face: -0.4 })];
    on('alert', (e) => { if (e.level === 'combat') combat++; });
    on('shot', (e) => { if (e.a.kind === 'ai') shots++; });
    const inp = mkInput(), st = inp.state;
    const n = Math.round(45 / DT);
    for (let i = 0; i < n; i++) {
      const t = i * DT;
      st.move.x = 0; st.move.y = 0; st.sprint = false; st.fire = false; st.aimActive = false;
      if (t > 6 && t < 30) { st.move.y = Math.sin(t * 0.9) > 0 ? 1 : -1; st.move.x = Math.sin(t * 0.37) * 0.4; st.sprint = t > 18; }
      if (t >= 30) { st.aimActive = true; st.aimMag = 1; st.aim.x = -1; st.aim.y = Math.sin(t) * 0.3; st.fire = (t % 1) < 0.4; }
      raid.update(DT, inp);
      for (const a of ais) {
        if (a.dead) continue;
        visited.add(a.brain.state);
        maxAlert = Math.max(maxAlert, a.alert);
        closest = Math.min(closest, dist(a, raid.player.x, raid.player.y));
        if (a.brain.state === 'combat') combat++;
      }
    }
  }
  check('2 wall honesty: AI facing a walled-in player never enter combat or fire', combat === 0 && shots === 0,
    'combat ' + combat + ' shots ' + shots + ' max alert ' + f2(maxAlert) + ' closest ' + (closest / T).toFixed(1) + ' tiles, states ' + [...visited].join('/'));
}

// ───────────────────── 3. reaction & detection ─────────────────────
{
  // the player walks out from behind a wall stub into view ~8 tiles in front of a sentry, then stands still
  const md = arena(40, 24, (rect) => { rect(14, 4, 14, 10, '#'); });
  const det = [], react = [], rows = [];
  const kinds = [['stray', 6], ['warden', 6], ['rival', 6], ['boss', 4]];
  for (const [faction, nSeeds] of kinds) {
    for (let seed = 1; seed <= nSeeds; seed++) {
      clearAll();
      const raid = mkRaid(md, 900 + seed * 13 + faction.length);
      put(raid.player, 16, 7, Math.PI / 2);
      const a = spawn(raid, faction, 8, 12, { role: 'sentry', face: 0 });
      let tVis = -1, tCombat = -1, tShot = -1;
      on('alert', (e) => { if (e.a === a && e.level === 'combat' && tCombat < 0) tCombat = raid.t; });
      on('shot', (e) => { if (e.a === a && tShot < 0) tShot = raid.t; });
      const inp = mkInput();
      for (let i = 0; i < 20 / DT && tShot < 0; i++) {
        inp.state.move.y = raid.player.y < wx(12) - 2 ? 1 : 0;
        raid.update(DT, inp);
        if (tVis < 0 && aiSees(raid, a, raid.player)) tVis = raid.t;
      }
      const d = tCombat - tVis, r = tShot - tCombat;
      det.push(d); react.push(r);
      rows.push(faction + ' ' + (a.weaponDef() ? a.weaponDef().wclass : '-') + ' det ' + f2(d) + ' react ' + f2(r));
    }
  }
  check('3 detection takes >= 0.4 s after the player becomes visible', det.every((x) => x >= 0.4),
    'min ' + f2(Math.min(...det)) + ' median ' + f2(median(det)) + ' max ' + f2(Math.max(...det)) + ' s (n=' + det.length + ')');
  check('3 first shot >= 0.5 s after the combat transition', react.every((x) => x >= 0.5),
    'min ' + f2(Math.min(...react)) + ' median ' + f2(median(react)) + ' max ' + f2(Math.max(...react)) + ' s');
  note(rows.join(' | '));

  // a sneaking player moving around behind the AI at 5 tiles stays undetected
  let detected = 0, maxAlert = 0;
  for (const faction of ['warden', 'stray', 'rival']) {
    for (let seed = 1; seed <= 3; seed++) {
      clearAll();
      const raid = mkRaid(md, 1300 + seed);
      put(raid.player, 3, 12, 0);
      const a = spawn(raid, faction, 8, 12, { role: 'sentry', face: 0 });
      on('alert', (e) => { if (e.a === a) detected++; });
      const inp = mkInput();
      inp.state.sneak = true;
      for (let i = 0; i < 15 / DT; i++) {
        const t = i * DT;
        inp.state.move.x = 0; inp.state.move.y = Math.sin(t * 0.8) > 0 ? 1 : -1;
        raid.update(DT, inp);
        maxAlert = Math.max(maxAlert, a.alert);
        if (dist(a, raid.player.x, raid.player.y) < 4.5 * T) { detected += 100; break; }   // geometry sanity
      }
    }
  }
  check('3 sneaking player 5 tiles behind the AI is not detected', detected === 0, 'alerts ' + detected + ' max meter ' + f2(maxAlert));
}

// ───────────────────── 4. hearing ─────────────────────
{
  // wall at x=20 with a gap at y 14..15; the player fires 20 tiles away behind the wall
  const md = arena(60, 30, (rect) => { rect(20, 1, 20, 28, '#'); rect(20, 14, 20, 15, '.'); });
  const rows = [];
  let okN = 0, total = 0;
  for (const faction of ['stray', 'warden', 'rival']) {
    for (let seed = 1; seed <= 3; seed++) {
      clearAll();
      total++;
      const raid = mkRaid(md, 1700 + seed * 7, { primary: 'ar_kestrel' });
      put(raid.player, 30, 8, 0);
      const a = spawn(raid, faction, 10, 8, { role: 'sentry', face: -Math.PI / 2 });
      const inp = mkInput(), st = inp.state;
      let shotX = -1, shotY = -1, d0 = 0, best = 1e9, sawInv = false, sawPlayerFirst = false;
      on('shot', (e) => { if (e.a === raid.player && shotX < 0) { shotX = raid.player.x; shotY = raid.player.y; } });
      for (let i = 0; i < 25 / DT; i++) {
        const t = i * DT;
        st.aimActive = true; st.aimMag = 1; st.aim.x = 1; st.aim.y = 0;
        st.fire = t > 1 && t < 1.25;
        raid.update(DT, inp);
        if (shotX >= 0) {
          if (!d0) d0 = dist(a, shotX, shotY);
          best = Math.min(best, dist(a, shotX, shotY));
          if (a.brain.state === 'investigate') sawInv = true;
          if (a.brain.state === 'combat' && !sawInv) sawPlayerFirst = true;
        }
      }
      const okRun = shotX >= 0 && sawInv && d0 - best >= 6 * T && !sawPlayerFirst;
      if (okRun) okN++;
      rows.push(faction + ' ' + (d0 / T).toFixed(1) + '→' + (best / T).toFixed(1) + (sawInv ? ' inv' : '') + (okRun ? '' : ' X'));
    }
  }
  check('4 hearing: a gunshot 20 tiles away out of sight draws the AI toward the shot position', okN === total, okN + '/' + total + ' — ' + rows.join(', '));
}

// ───────────────────── 5. no stuck AI while patrolling (5 minutes, player parked out of reach) ─────────────────────
function noStuck(MAP, limit) {
  const seeds = QUICK ? 1 : 3, secs = QUICK ? 120 : 300;
  let worst = 0, worstWho = '', wait = 0, minMove = 1e9, minWho = '', nAI = 0, first = 0, still = 0, bosses = 0, flips = 0, flipWho = '';
  for (let seed = 1; seed <= seeds; seed++) {
    clearAll();
    const raid = mkRaid(MAP, 2100 + seed * 31);
    const hs = hideSpot(raid.map);
    if (hs) put(raid.player, hs[0], hs[1]);
    const trk = new Map(), folk = raid.actors.filter((a) => a.faction === 'stray' || a.faction === 'warden');
    const n = Math.round(secs / DT);
    for (let i = 0; i < n; i++) {
      raid.update(DT, null);
      for (const a of raid.actors) {
        if (a.kind !== 'ai' || a.dead) continue;
        let k = trk.get(a);
        if (!k) { k = { ax: a.x, ay: a.y, t0: raid.t, px: a.x, py: a.y, moved: 0, born: raid.t }; trk.set(a, k); }
        k.moved += Math.hypot(a.x - k.px, a.y - k.py); k.px = a.x; k.py = a.y;
        const s = a.brain.state;
        if (s !== k.s) { k.s = s; (k.turns ||= []).push(raid.t); while (raid.t - k.turns[0] > 2) k.turns.shift(); if (k.turns.length > flips) { flips = k.turns.length; flipWho = '#' + a.id + ' ' + a.brain.kind + ' ' + s + ' @' + tileOf(a).join(','); } }
        const calmState = s === 'patrol' || s === 'investigate' || s === 'return', lead = a.brain.sq?.list.find((q) => !q.dead);
        if (s === 'patrol' && lead && lead !== a && (lead.brain.waitT > 0 || lead.brain.state === 'suspicious')) k.t0 += DT;   // the first of his squad holds a post or listens: whoever stays beside him has nowhere to go
        if (!calmState || Math.hypot(a.x - k.ax, a.y - k.ay) > T) { k.ax = a.x; k.ay = a.y; k.t0 = raid.t; k.w = undefined; }
        else if (a.brain.stimKind === 'ambush' && s === 'investigate' || a.brain.rphase === 'watch') { k.w ??= raid.t; wait = Math.max(wait, raid.t - k.w); k.t0 = raid.t; }   // lies in wait, on purpose
        else if (raid.t < 40) k.t0 = raid.t;   // (ENTRY_T of ai.js: until then nobody walks past the place where the runner came in, and a warden whose only way leads past it waits; who hangs is still there afterwards)
        else { k.w = undefined; if (raid.t - k.t0 > worst) { worst = raid.t - k.t0; worstWho = '#' + a.id + ' ' + a.brain.kind + ' ' + s + ' @' + tileOf(a).join(','); } }
      }
    }
    first += folk.length; still += folk.filter((a) => !a.dead).length;
    if (raid.actors.some((a) => a.faction === 'boss' && !a.dead)) bosses++;
    for (const [a, k] of trk) {
      if (a.dead || raid.t - k.born < 60) continue;
      nAI++;
      if (k.moved < minMove) { minMove = k.moved; minWho = '#' + a.id + ' ' + a.brain.kind; }
    }
  }
  check('5 ' + MAP.id + ': no AI stays within 1 tile for > ' + limit + ' s in patrol/investigate/return', worst <= limit, 'longest ' + worst.toFixed(1) + ' s ' + worstWho);
  check('5 ' + MAP.id + ': nobody goes back and forth between two states', flips <= 14, 'at most ' + flips + ' changes in 2 s ' + flipWho);
  check('5 ' + MAP.id + ': whoever lies in wait gives it up within 110 s', wait <= 110, 'longest ' + wait.toFixed(1) + ' s');
  // a runner who takes his time must not find the map empty and the boss dead
  check('5 ' + MAP.id + ': after ' + (secs / 60) + ' minutes a third of the strays and wardens and the boss are still there', still >= first / 3 && bosses >= seeds - 1,
    still + ' of ' + first + ' strays and wardens, bosses ' + bosses + '/' + seeds);
  check('5 ' + MAP.id + ': every surviving AI covers distance', minMove > 20 * T, 'least travelled ' + (minMove / T).toFixed(0) + ' tiles (' + minWho + ') of ' + nAI);
}
noStuck(MAPS.port, 20);

// ───────────────────── 6. faction fights ─────────────────────
{
  const md = arena(40, 24, (rect) => { rect(18, 3, 19, 5, '#'); rect(18, 18, 19, 20, '#'); });
  const rows = [];
  let good = 0, total = 0;
  const pairs = [['warden', 'stray', 12], ['stray', 'rival', 6], ['warden', 'rival', 12]];
  for (const [fa, fb, gap] of pairs) {
    for (let seed = 1; seed <= 3; seed++) {
      clearAll();
      total++;
      const raid = mkRaid(md, 2500 + seed * 11 + gap);
      const hs = [1, 22];
      put(raid.player, hs[0], hs[1]);
      raid.t = 60;    // past the start-of-raid grace period for AI-vs-AI fights
      const A = spawn(raid, fa, 12, 12, { role: 'sentry', face: 0 }), B = spawn(raid, fb, 12 + gap, 12, { role: 'sentry', face: Math.PI });
      for (const x of [A, B]) { x.god = true; }
      const shotsBy = new Map(), dmgTo = new Map();
      on('shot', (e) => shotsBy.set(e.a, (shotsBy.get(e.a) || 0) + 1));
      on('hit', (e) => { if (e.from && e.from !== e.target) dmgTo.set(e.target, (dmgTo.get(e.target) || 0) + e.dmg); });
      // (god: whole again after every hit, or both would do nothing but run at one point of health)
      for (let i = 0; i < 40 / DT; i++) { raid.update(DT, null); A.hp = A.maxHp; B.hp = B.maxHp; }
      const sa = shotsBy.get(A) || 0, sb = shotsBy.get(B) || 0, da = dmgTo.get(A) || 0, db = dmgTo.get(B) || 0;
      const fought = sa > 0 && sb > 0 && da + db > 0;
      if (fought) good++;
      rows.push(fa + '/' + fb + ' shots ' + sa + '/' + sb + ' dmg ' + Math.round(db) + '/' + Math.round(da));
    }
  }
  check('6 different factions in view of each other fight (shots and damage)', good === total, good + '/' + total);
  note(rows.join(' | '));
}

// ───────────────────── 7. rivals loot, then extract and leave ─────────────────────
{
  const md = arena(50, 30, (rect) => {
    rect(1, 24, 6, 28, '#'); rect(2, 25, 5, 27, '.');                 // sealed box for the player
    rect(30, 6, 30, 6, 'K'); rect(36, 20, 36, 20, 'W'); rect(12, 5, 12, 5, 'K'); rect(40, 9, 41, 9, 'M');
    rect(24, 2, 24, 14, '#');
  }, {
    zones: [{ id: 'west', name: 'west', rect: [1, 1, 23, 22], tier: 1 }, { id: 'east', name: 'east', rect: [25, 1, 24, 28], tier: 3 }],
    extracts: [{ id: 'exit', name: 'exit', rect: [44, 24, 4, 4], kind: 'always' }],
    playerSpawns: [[3, 26], [10, 15]],
  });
  const rows = [];
  let leftN = 0, total = 0, deathEvents = 0, looted = 0;
  for (let seed = 1; seed <= 3; seed++) {
    clearAll();
    total++;
    const raid = mkRaid(md, 3100 + seed);
    put(raid.player, 3, 26);
    const r = spawn(raid, 'rival', 8, 12, { role: 'rival', zone: 'west' });
    on('death', (e) => { if (e.a === r) deathEvents++; });
    let lootNoise = 0, tLeft = -1;
    // count each noise object once: noises made during aiUpdate have already aged by one step (n.t = DT, not 0)
    // when raid.update returns, so a `t === 0` test never matched them
    const heard = new Set();
    for (let i = 0; i < 480 / DT && tLeft < 0; i++) {
      raid.update(DT, null);
      for (const nz of raid.noises) if (nz.src === r && nz.kind === 'loot' && !heard.has(nz)) { heard.add(nz); lootNoise++; }
      if (r.left) tLeft = raid.t;
    }
    if (lootNoise > 0) looted++;
    if (r.left && r.dead && r.loot === null) leftN++;
    rows.push('seed ' + seed + ': ' + (tLeft > 0 ? 'left at ' + tLeft.toFixed(0) + ' s' : 'still here (' + r.brain.state + '/' + r.brain.rphase + ')') + ', loot noises ' + lootNoise);
  }
  check('7 rivals rummage containers, then extract and leave (a.left, no corpse)', leftN === total && looted === total && deathEvents === 0, rows.join('; '));

  // one who is called off on his way out (a panel hums behind him) goes on to the exit afterwards, and nowhere else is he taken off the map
  const lane = arena(70, 14, (rect) => { rect(1, 1, 6, 3, '#'); rect(2, 2, 4, 2, '.'); }, { playerSpawns: [[2, 2], [12, 7]], extracts: [{ id: 'gate', name: 'gate', kind: 'always', rect: [64, 5, 4, 4] }] });
  const went = [];
  for (let seed = 1; seed <= 12; seed++) {
    clearAll();
    const raid = mkRaid(lane, 6900 + seed * 5);
    raid.hostile = () => false;
    raid.start = [1e5, 1e5];
    put(raid.player, 2, 2);
    const r = spawn(raid, 'rival', 26, 7), b = r.brain;
    b.leaveAt = 0; b.watched = seed % 3 > 0;                    // every third one may lie in wait first
    let called = 0, off = 0, out = '';
    for (let i = 0; i < 260 / DT && !out; i++) {
      raid.update(DT, null);
      if (!called && r.x > wx(38)) { called = 1; raid.emitNoise(wx(28), wx(7), NOISE.switch, 'switch', null); }
      if (b.state === 'investigate') off = 1;
      if (r.left) out = tileOf(r).join();
    }
    went.push({ off, out, at: !!out && +out.split(',')[0] >= 63 });
  }
  check('7 a rival who is called off on his way out leaves by the exit all the same', went.every((q) => q.off && q.at), went.map((q) => (q.off ? '' : 'not called off ') + (q.out || 'still here')).join(' | '));

  if (!QUICK) rivalsLeave(MAPS.port, 7);
}
/** On a real map with the player parked out of reach the rivals of the start have left after some minutes (then a wave brings a new one). */
function rivalsLeave(MAP, minutes) {
  let surv = 0, gone = 0, traces = 0;
  for (let seed = 1; seed <= 2; seed++) {
    clearAll();
    const raid = mkRaid(MAP, 3300 + seed);
    const hs = hideSpot(raid.map);
    if (hs) put(raid.player, hs[0], hs[1]);
    const rivals = raid.actors.filter((a) => a.faction === 'rival');
    for (const a of rivals) a.god = true;                       // keep them alive through faction fights
    for (let i = 0; i < minutes * 60 / DT; i++) raid.update(DT, null);
    for (const a of rivals) { surv++; if (a.left) gone++; if (a.left && raid.actors.includes(a)) traces++; }
  }
  check('7 ' + MAP.id + ': rivals extract within ' + minutes + ' minutes', gone >= surv - 1, gone + '/' + surv + ' left');   // one of 28 takes longer
  check('7 ' + MAP.id + ': no body stays where a rival went home', traces === 0, traces + ' still there');
}

// ───────────────────── 7b. the opening of a first raid: nobody turns on the player while the tips are up ─────────────────────
{
  const duel = (then) => {
    clearAll();
    const raid = mkRaid(arena(40, 24), 77, { quiet: 35, god: false });
    put(raid.player, 18, 12, Math.PI);
    raid.start = [raid.player.x, raid.player.y];
    const a = spawn(raid, 'warden', 12, 12, { role: 'sentry', face: 0 }), log = [];
    on('alert', (e) => { if (e.a === a && e.level === 'combat') log.push(raid.t); });
    for (let i = 0; i < 45 / DT && !log.length; i++) { raid.update(DT, null); if (then && raid.t >= 5) { then(raid); then = null; } }
    return log[0];
  };
  const wait = duel(), shot = duel((raid) => { raid.stats.shots = 1; }), walk = duel((raid) => { raid.player.x += 7 * T; });
  check('7b first raid: a warden 6 tiles away lets the player read for 35 s, then attacks', wait >= 35 && wait < 38, f2(wait));
  check('7b first raid: a shot ends the peace, walking away too', shot >= 5 && shot < 8 && walk >= 5 && walk < 10, f2(shot) + ' / ' + f2(walk));
}

// ───────────────────── 8. difficulty: time to kill an immobile unarmored player at 10 tiles ─────────────────────
{
  const md = arena(40, 24);
  const weapons = ['ar_kestrel', 'smg_wasp', 'sg_mule', 'br_vulture', 'dmr_heron', null];
  /** TTK ('!' → death) of an unarmoured player 10 tiles from a sentry. o: { skill, strafe, faction, hold: s he looks on before he may shoot } */
  const measure = (o = {}) => {
    const per = {}, all = [], fromShot = [], toHit = [], first = [];
    let died = 0, total = 0;
    for (const w of weapons) {
      for (let seed = 1; seed <= (QUICK ? 2 : 5); seed++) {
        clearAll();
        total++;
        const raid = mkRaid(md, 4100 + seed * 17 + (w ? w.length : 0), { god: false });
        if (o.skill != null) raid.aiSkill = o.skill;
        put(raid.player, 18, 12, Math.PI);
        const a = spawn(raid, o.faction || 'warden', 8, 12, { role: 'sentry', face: 0 });
        if (w) arm(a, w);
        let tAlert = -1, tDeath = -1, hits = 0, shots = 0, tShot = 0;
        on('alert', (e) => { if (e.a === a && e.level === 'combat' && tAlert < 0) { tAlert = raid.t; if (o.hold) a.brain.reactT = o.hold; } });
        on('death', (e) => { if (e.a === raid.player && tDeath < 0) tDeath = raid.t; });
        on('hit', (e) => { if (e.target === raid.player && !hits++) { first.push(e.part); toHit.push(raid.t - tShot); } });
        on('shot', (e) => { if (e.a === a && !shots++) tShot = raid.t; });
        const inp = o.strafe ? mkInput() : null;
        for (let i = 0; i < 60 / DT && tDeath < 0; i++) {
          // strafing: walk across the line of fire, turning every 1.2 s (±4 tiles)
          if (inp) inp.state.move.y = Math.floor(raid.t / 1.2 + 0.5) % 2 ? 1 : -1;
          raid.update(DT, inp);
        }
        const key = a.weaponDef() ? a.weaponDef().id : '-';
        if (tDeath > 0) {
          died++;
          const ttk = tDeath - tAlert;
          all.push(ttk); fromShot.push(tDeath - tShot);
          (per[key] = per[key] || []).push(ttk.toFixed(1) + 's/' + hits + 'h/' + shots + 's');
        } else (per[key] = per[key] || []).push('survived');
      }
    }
    return { per, all, died, total, fromShot, toHit, first };
  };
  const ttkInfo = (all) => 'TTK min ' + f2(Math.min(...all)) + ' median ' + f2(median(all)) + ' max ' + f2(Math.max(...all)) + ' s';
  const base = measure();
  const { per, all, died, total } = base;
  // (since the body has seven parts and 300 HP the sum says little: a shot to a bare head ends it. The first rounds rather find arms
  // and legs; what matters is that there is time to run for cover)
  check('8 difficulty: immobile unarmoured player at 10 tiles survives ~2.5 s after "!" (median), hardly ever less than 1.5 s, never < 1.2 s',
    median(all) >= 2.3 && all.filter((x) => x < 1.5).length <= 2 && Math.min(...all) >= 1.2, ttkInfo(all));
  // the harder maps are harder once the aim has settled, not at the first sign (RAID.threat)
  RAID.threat.arena = Math.max(...Object.values(RAID.threat));
  const sharp = measure();
  // Whoever has watched him for three seconds and is sure of his aim still announces himself: the first shots pass by, the first hit is not the last
  for (const faction of ['stray', 'warden', 'rival', 'boss']) {
    const m = measure({ faction, hold: 3 });
    check('8 fairness: ' + faction + ' with a settled aim: 0.3 s from the first shot to the first hit, never the head first, 1.2 s to death',
      Math.min(...m.toHit) >= 0.3 && !m.first.includes('head') && Math.min(...m.fromShot) >= 1.2,
      'first hit after min ' + f2(Math.min(...m.toHit)) + ' median ' + f2(median(m.toHit)) + ' s (' + m.first.join(' ') + '), death after min ' + f2(Math.min(...m.fromShot)) + ' median ' + f2(median(m.fromShot)) + ' s');
  }
  // He keeps his gun on the corner where the runner vanished: the same corner again is a mistake, another one is a new start
  {
    const same = [], other = [];
    for (let seed = 1; seed <= 5; seed++) for (const back of [10, 5]) {
      const r = mkRaid(arena(40, 24, (rect) => rect(17, 14, 17, 20, '#')), seed), p = r.player; p.god = true;
      const o = spawn(r, 'warden', 9, 10, { role: 'sentry', face: 0 }); arm(o, 'ar_kestrel'); put(p, 20, 10, Math.PI);   // a shotgun would not fire that far, and nobody settles who does not fire
      const stay = (tx, ty, t) => { for (let i = 0; i < t / DT; i++) { put(p, tx, ty); put(o, 9, 10); r.update(DT, null); } };
      stay(20, 10, 8); const held = o.brain.settle; stay(19, 17, 2); const hid = !o.brain.tVis;
      put(p, 20, back); for (let i = 0; i < 30 && !o.brain.tVis; i++) { put(p, 20, back); put(o, 9, 10); r.update(DT, null); }
      if (held > 0.95 && hid && o.brain.tVis) (back === 10 ? same : other).push(o.brain.settle);
    }
    check('8 difficulty: two seconds behind a wall: out of the same corner he looks into a settled gun, five tiles beside it he is walked in on again',
      same.length === 5 && other.length === 5 && Math.min(...same) > 0.9 && Math.max(...other) < 0.45, same.map(f2).join(' ') + ' / ' + other.map(f2).join(' '));
  }
  delete RAID.threat.arena;
  check('8 difficulty: the sharpest map leaves the same time at the first sign', sharp.all.filter((x) => x < 1.5).length <= 3 && Math.min(...sharp.all) >= 1.2, ttkInfo(sharp.all) + ' at threat ' + Math.max(...Object.values(RAID.threat)));
  check('8 difficulty: ... and eventually dies', died === total, died + '/' + total + ' died within 60 s');
  for (const k in per) note(k.padEnd(11) + per[k].join(' '));
  // first raids: raid.aiSkill 0.75 (slower reaction, wider spread, longer settle) buys noticeably more time
  const soft = measure({ skill: 0.75 });
  check('8 difficulty: raid.aiSkill 0.75 raises the immobile-player TTK median by >= 25%', median(soft.all) >= 1.25 * median(all) && soft.died === soft.total,
    ttkInfo(soft.all) + ' (x' + f2(median(soft.all) / median(all)) + ' vs aiSkill 1), ' + soft.died + '/' + soft.total + ' died');
  // ... but never for the boss and its guards: their reaction delay and opening spread at the '!' stay as at aiSkill 1
  {
    const rows = [];
    let ok = true, n = 0;
    for (let seed = 1; seed <= 3; seed++) {
      clearAll();
      const raid = mkRaid(md, 4700 + seed, { god: true });
      raid.aiSkill = 0.75;
      put(raid.player, 18, 12, Math.PI);
      const boss = spawn(raid, 'boss', 8, 12, { role: 'sentry', face: 0 });
      const guard = spawn(raid, 'warden', 8, 14, { role: 'guard', leader: boss });
      const ward = spawn(raid, 'warden', 8, 10, { role: 'sentry', face: 0 });
      const want = new Map([[boss, [0.74, 1.0]], [guard, [0.78, 1.1]], [ward, null]]);
      on('alert', (e) => {
        if (e.level !== 'combat' || !want.has(e.a) || e.a.brain.tgt !== raid.player) return;
        const w = want.get(e.a), b = e.a.brain;
        want.delete(e.a);
        n++;
        rows.push(b.kind + ' react ' + f2(b.reactT) + ' acc ' + f2(e.a.accMul));
        if (w) { if (b.reactT > w[0] + 1e-9 || Math.abs(e.a.accMul - w[1] * 1.8) > 1e-9) ok = false; }
        else if (b.reactT < 0.54 / 0.75 - 1e-9) ok = false;              // a plain warden is softened
      });
      for (let i = 0; i < 15 / DT && want.size; i++) raid.update(DT, null);
    }
    check('8 difficulty: raid.aiSkill does not soften the boss and its guards (wardens are)', ok && n === 9, n + '/9 at the "!": ' + rows.join(', '));
  }
  const str = measure({ strafe: true }), strSoft = measure({ strafe: true, skill: 0.75 });
  note('strafing player: aiSkill 1 ' + ttkInfo(str.all) + ' (' + str.died + '/' + str.total + ' died); aiSkill 0.75 ' + ttkInfo(strSoft.all) + ' (' + strSoft.died + '/' + strSoft.total + ' died)');
}

// ───────────────────── 9. performance (ms of aiUpdate per simulated second, all spawns kept alive) ─────────────────────
function cost(MAP) {
  const secs = QUICK ? 60 : 300;
  const cases = [['scripted player in the thick of it', false], ['player parked out of reach', true]];
  for (const [label, hidden] of cases) {
    clearAll(); resetDebug();
    const raid = mkRaid(MAP, 77, { primary: 'ar_kestrel' });
    if (hidden) { const hs = hideSpot(raid.map); if (hs) put(raid.player, hs[0], hs[1]); }
    const inp = mkInput(), pl = makePilot(raid, 77);
    AI_DEBUG.profile = true;
    const n = Math.round(secs / DT);
    const frame = new Float64Array(n);
    let maxPaths = 0, upd = 0, aiN = 0, combatFrames = 0, aliveFrames = 0;
    const cpu0 = process.cpuUsage(), wall0 = performance.now();
    for (let i = 0; i < n; i++) {
      for (const a of raid.actors) if (a.kind === 'ai') a.god = true;    // nobody dies: all spawns stay active
      if (!hidden) pilot(raid, pl, inp);
      const m0 = AI_DEBUG.ms, p0 = AI_DEBUG.paths, w0 = performance.now();
      raid.update(DT, hidden ? null : inp);
      upd += performance.now() - w0;
      frame[i] = AI_DEBUG.ms - m0;
      maxPaths = Math.max(maxPaths, AI_DEBUG.paths - p0);
      let c = 0;
      for (const a of raid.actors) if (a.kind === 'ai' && !a.dead) { c++; if (a.brain.state === 'combat') combatFrames++; }
      aiN = c; aliveFrames += c;
    }
    AI_DEBUG.profile = false;
    const fr = Array.from(frame);
    // on a busy machine other programs interrupt this one: only the share of the time it really had counts
    const cpu = process.cpuUsage(cpu0), share = Math.min(1, (cpu.user + cpu.system) / 1000 / (performance.now() - wall0));
    const perSec = AI_DEBUG.ms * share / secs;
    note('9 [' + MAP.id + ', ' + label + '] ' + aiN + ' AI alive, ' + secs + ' s: aiUpdate ' + perSec.toFixed(2) + ' ms per simulated second (' + (perSec / 60).toFixed(3)
      + ' ms/frame avg, p99 ' + pct(fr, 0.99).toFixed(3) + ', max ' + Math.max(...fr).toFixed(2) + ' ms); raid.update total ' + (upd / secs).toFixed(1)
      + ' ms/s; A* ' + AI_DEBUG.paths + ' (' + (AI_DEBUG.paths / secs).toFixed(1) + '/s, max ' + maxPaths + '/frame, ' + AI_DEBUG.pathFails + ' failed, '
      + AI_DEBUG.queued + ' queued), cover/fire-spot searches ' + AI_DEBUG.covers + ', AI-in-combat share ' + (combatFrames / n / Math.max(1, aiN) * 100).toFixed(0) + '%');
    const unit = MAP.core ? ' ms/s per living enemy' : ' ms/s';
    const cost = MAP.core ? perSec / (aliveFrames / n) : perSec, budget = MAP.core ? 0.6 : 30;
    check('9 performance [' + MAP.id + ', ' + label + ']: aiUpdate < ' + budget + unit + ', A* budget <= 2 per frame',
      cost < budget && maxPaths <= 2, cost.toFixed(3) + unit + ', max ' + maxPaths + ' A*/frame');
  }
}
cost(MAPS.port);

// ───────────────────── 10. the other maps ─────────────────────
// The limits are wider than on the port because these raids change with every edit to the two maps, and both checks look
// for enemies that hang for good: now and then a rest of up to 10 s is followed by a walk that gives up after 9 s, and
// one rival in forty is held up by fights until after the seventh minute.
for (const MAP of [MAPS.refinery, MAPS.shipyard]) {
  robustness(MAP);
  noStuck(MAP, 30);
  if (!QUICK) rivalsLeave(MAP, 10);
  cost(MAP);
}

// ───────────────────── 11. two of one side meet in a doorway: one gives way ─────────────────────
{
  const md = arena(26, 15, (rect) => { rect(13, 1, 13, 13, '#'); rect(13, 5, 13, 5, '+'); rect(1, 9, 5, 13, '#'); rect(2, 10, 4, 12, '.'); },
    { playerSpawns: [[3, 11], [8, 2]] });                                // the player sits in a sealed box
  const took = [], spot = [];
  for (let seed = 1; seed <= 30; seed++) {
    clearAll();
    const raid = mkRaid(md, 5200 + seed * 7);
    put(raid.player, 3, 11);
    raid.start = [1e5, 1e5];                                             // he came in elsewhere: at first nobody strolls past an entry (13)
    const two = [[7 + seed % 3, 3 + seed % 5, 20, 3 + seed % 4], [19 - seed % 2, 3 + (seed * 3) % 6, 7, 3 + (seed * 5) % 5]].map(([x, y, gx, gy], k) => {
      const a = spawn(raid, 'stray', x, y), w = { a, side: k ? -1 : 1, want: 0, run: 0, worst: 0, x: a.x, y: a.y, t: 99 }, f = a.moveInput;
      a.brain.hasGoal = true; a.brain.goalX = wx(gx); a.brain.goalY = wx(gy); a.brain.waitT = 0;
      a.moveInput = function (r, dx, dy, dt, m) { if (Math.hypot(dx, dy) > 0.3) w.want += dt; return f.call(this, r, dx, dy, dt, m); };
      return w;
    });
    for (let i = 1; i <= 30 / DT; i++) {
      raid.update(DT, null);
      for (const w of two) {
        if (w.t === 99 && (w.a.x - wx(13)) * w.side > T) w.t = i * DT;
        if (i % 30) continue;                                            // half a second of walking that led nowhere?
        w.run = w.want > 0.35 && dist(w.a, w.x, w.y) < 6 ? w.run + 0.5 : 0;
        w.worst = Math.max(w.worst, w.run); w.want = 0; w.x = w.a.x; w.y = w.a.y;
      }
      if (two.every((w) => w.t < 99)) break;
    }
    took.push(Math.max(two[0].t, two[1].t)); spot.push(Math.max(two[0].worst, two[1].worst));
  }
  check('11 two of one side meet in a doorway: both are through within 10 s and nobody walks on the spot for more than 1 s', Math.max(...took) <= 10 && Math.max(...spot) <= 1,
    'through after median ' + f2(median(took)) + ' max ' + f2(Math.max(...took)) + ' s, on the spot max ' + f2(Math.max(...spot)) + ' s');
}

// ───────────────────── 12. noises that nobody ignores ─────────────────────
// One pulse of the radio, a forced door, a panel or siren close by: whoever lives there goes to look. The same panel far
// away, a step or a rummage only turns heads.
{
  const md = arena(70, 12), seen = {};
  const ask = [['signal', SIGNAL.noise, 12], ['door', NOISE.door, 5], ['switch', NOISE.switch, 9], ['switch far', NOISE.switch, 30], ['loot', NOISE.search, 3]];
  for (const [name, radius, tiles] of ask) for (let seed = 1; seed <= 12; seed++) {
    clearAll();
    const raid = mkRaid(md, 6100 + seed * 3);
    raid.hostile = () => false;
    put(raid.player, 2, 1);
    const a = spawn(raid, seed % 2 ? 'stray' : 'warden', 34, 6, { role: 'patrol' });
    raid.emitNoise(wx(34 + tiles), wx(6), radius, name.split(' ')[0], null);
    let went = 0;
    for (let i = 0; i < 6 / DT && !went; i++) { raid.update(DT, null); if (a.brain.state === 'investigate') went = 1; }
    seen[name] = (seen[name] || 0) + went;
  }
  check('12 the radio, a forced door and a panel close by bring somebody; a far panel and a rummage only turn heads',
    seen.signal === 12 && seen.door === 12 && seen.switch === 12 && !seen['switch far'] && !seen.loot, JSON.stringify(seen));
}

// ───────────────────── 13. nobody strolls to the entry point, or past it, at first ─────────────────────
// An idle runner, who reads the chart or sorts the bag, is left alone for half a minute wherever he comes in: one bad entry
// among ten would hide in an average. So every entry is tried by itself; one that the draw almost never picks counts as well.
for (const MAP of Object.values(MAPS)) {
  const N = QUICK ? 1 : 4, by = new Map(), want = MAP.playerSpawns.length;
  let goals = 0, near = 0;
  for (let seed = 1; seed <= N * want; seed++) {
    clearAll();
    const raid = mkRaid({ ...MAP, playerSpawns: [MAP.playerSpawns[seed % want]] }, 700 + seed * 13, { quiet: 5 }), [x, y] = raid.start, at = Math.floor(x / T) + ',' + Math.floor(y / T);
    const q = by.get(at) || by.set(at, { n: 0, met: 0 }).get(at);
    q.n++;
    let first = 0;
    on('alert', ({ a, level }) => { if (level === 'combat' && a.brain.tgt === raid.player) first ||= raid.t; });
    const had = new Map();
    while (raid.t < 29.5) {
      raid.update(DT, null);
      for (const a of raid.actors) {
        const b = a.brain;
        if (!b || a.dead || (b.state !== 'patrol' && b.state !== 'return') || !b.hasGoal || b.goalX < 0 || (b.kind !== 'stray' && b.kind !== 'rival')) continue;   // 'return': whoever has looked for a noise goes back to his district
        const key = b.goalX + ',' + b.goalY;
        if (had.get(a) === key) continue;
        had.set(a, key); goals++;
        const far = Math.min(Math.hypot(a.x - x, a.y - y), 14 * T) - 2;   // whoever stands closer may walk away
        if (Math.hypot(b.goalX - x, b.goalY - y) < far) near++;
      }
    }
    if (first) q.met++;
  }
  const raids = [...by.values()].reduce((n, q) => n + q.n, 0), bad = [...by].filter(([, q]) => q.met);
  check('13 [' + MAP.id + '] an idle runner is left alone for half a minute at every entry, no patrol heads for it', !near && !bad.length && by.size === want,
    bad.map(([k, q]) => k + ': ' + q.met + ' of ' + q.n).join(', ') + ' (' + raids + ' raids, ' + by.size + ' of ' + want + ' entries, ' + near + ' of ' + goals + ' goals near)');
}

// ───────────────────── 14. BETA 0.9: 鴎崎検疫岬 full AI robustness, unstuck, rival extract & frame budget ─────────────────────
{
  const MAP = MAPS.cape;
  robustness(MAP);
  noStuck(MAP, 30);
  if (!QUICK) rivalsLeave(MAP, 10);
  cost(MAP);
}

// ───────────────────── 15. one who waits for his leader in a corner one tile wide does not close it ─────────────────────
{
  // from the upper room into the lower one there is a single corner: in from the left, out below (as beside the towers of 穀物サイロ); the player sits in a sealed box
  const md = arena(26, 15, (rect) => { rect(12, 1, 24, 5, '#'); rect(13, 6, 24, 7, '#'); rect(1, 7, 11, 7, 'c'); rect(1, 10, 5, 13, '#'); rect(2, 11, 4, 12, '.'); }, { playerSpawns: [[3, 11], [8, 2]] });
  const took = [];
  for (let seed = 1; seed <= 40; seed++) {
    clearAll();
    const raid = mkRaid(md, 6100 + seed * 7), sp = { x: 11, y: 6, n: 2, zone: 'arena' };
    put(raid.player, 3, 11);
    raid.start = [1e5, 1e5];
    const lead = spawn(raid, 'stray', 11, 6, { spawn: sp }), mate = spawn(raid, 'stray', 12, 6, { spawn: sp }), b = lead.brain;
    lead.x += (seed % 7 - 3) * 2; lead.y += (seed % 5 - 2) * 2; mate.x += (seed % 3) * 2; mate.y -= (seed >> 1) % 4 * 2;
    b.hasGoal = true; b.goalX = wx(9 + seed % 8); b.goalY = wx(10 + seed % 3); b.waitT = 0;
    let t = 99;
    for (let i = 1; i <= 40 / DT && t === 99; i++) { raid.update(DT, null); if (lead.y > wx(8)) t = i * DT; }
    if (mate.brain.sq !== b.sq) throw new Error('not one squad');
    took.push(t);
  }
  check('15 one who waits for his leader in a corner one tile wide does not close it: the leader is through within 6 s', Math.max(...took) <= 6, 'after median ' + f2(median(took)) + ' max ' + f2(Math.max(...took)) + ' s, ' + took.filter((t) => t > 6).length + ' of ' + took.length + ' held up');
}

// ───────────────────── 16. nor does whoever follows his leader take a way past the entry point at first ─────────────────────
{
  // a long wall between the two of one squad: the straight line keeps 24 tiles from where the runner came in, the only way round leads past him at 5
  const md = arena(60, 40, (rect) => { rect(30, 1, 30, 26, '#'); }, { playerSpawns: [[30, 32]] }), rows = [];
  for (const [i, kind] of ['warden', 'stray', 'warden', 'stray'].entries()) {
    clearAll();
    const raid = mkRaid(md, 6500 + i * 7), sp = { x: 50, y: 8, n: 2, zone: 'arena' }, [x, y] = raid.start;
    raid.hostile = () => false;
    const lead = spawn(raid, kind, 50, 8, { spawn: sp }), mate = spawn(raid, kind, 8, 8 + i, { spawn: sp }), b = lead.brain;
    if (mate.brain.sq !== b.sq) throw new Error('not one squad');
    let near = 1e9, back = 0;
    while (raid.t < 90 && !back) {
      b.waitT = 9; raid.update(DT, null);                                 // the leader holds his place
      if (raid.t < 39) near = Math.min(near, dist(mate, x, y) / T);
      if (dist(mate, lead.x, lead.y) < 5 * T) back = raid.t;
    }
    rows.push([near, back]);
  }
  check('16 whoever follows his leader keeps 18 tiles from the entry point at first, and comes after that', rows.every(([near, back]) => near >= 17.5 && back > 39),
    rows.map(([near, back]) => 'nearest ' + f2(near) + ' tiles, beside him after ' + f2(back) + ' s').join(' | '));
}

console.log((fails ? 'FAILED ' + fails : 'ALL PASSED') + ' (' + ((Date.now() - t00) / 1000).toFixed(1) + ' s)');
process.exit(fails ? 1 : 0);
