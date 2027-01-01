// FOGLINE — enemy AI (ai agent, wave 2). SPEC §9 'js/raid/ai.js'.
// Public API: aiInit(raid, a, info), aiUpdate(raid, a, dt). For enemies who are thought for on another page (js/net/coworld.js): aiTake when
// that changes, bearing, radioCall, boltCue, stepCue, rummage, pocketBest and medFor for what there is to see and to hear of them. AI_DEBUG is for tools/tests.
//
// Every AI keeps a.brain (state object; a.brain.state ∈ patrol|suspicious|investigate|combat|search|return) and
// a.alert (0..1 detection meter). The renderer draws '?' for suspicious/investigate/search and '!' for combat.
//
//   patrol ─ meter ≥ .35 / noise ─▶ suspicious ─ 1.5–3 s ─▶ investigate ─ look ~4 s ─▶ search ~12 s ─▶ return ─▶ patrol
//     │                               │ meter = 1 / hit                                   ▲
//     └──────────── meter = 1 / hit ──┴────────────────▶ combat ─── target lost > 2 s ────┘
//
// Fairness: sight = range (never beyond the player's own sight range) ∧ view cone ∧ raid.los, so walls and fog
// never leak; proximity (< 2 tiles) ignores facing but still needs LOS. Hearing reacts to the NOISE POSITION, never
// to the live position. ≥ 0.5 s reaction before the first shot; then the fire 'walks in': unsettled shots are aimed
// beside the target (clean misses at first, tracers the player can read) and close in as the aim settles over
// ~2–3.5 s of continuous sight (slower against moving targets and for one-/two-hit weapons, drained while the target
// is out of sight); spread (a.accMul) tightens with it; extra spread at long range and against moving or sneaking
// targets; short bursts with pauses. An immobile, unarmoured player at 10 tiles survives ≈ 2.5–3 s after the '!'.
// Several people can be in a raid (party.js): each is seen, heard and fought by the same rules, with a warning of his own (fightOf).
// aiSkill < 1 (a player's first raids) divides reaction, spread and settle against him (see skillVs).
// One thing reaches farther than sight: at night the lamp of the runner (glow). It shows a light, not a man, so they come to look.
// Budgets: perception at 8–12 Hz per AI (staggered by id, cached in between), ≤ 2 A* searches and ≤ 2 cover
// searches per raid update across all AI (module-level queue keyed on raid.t), no per-frame allocations in the hot
// path. Movement only through a.moveInput / a.faceTowards (positions are only written to un-stick in an emergency).
import { WATCH } from './atoll.js';
import { findPath, smoothPath, lineWalkable } from '../world/path.js';
import { emit } from '../core/events.js';
import { LAMP, TILE, NOISE, PLAYER, RAID, SUPPLY } from '../config.js';
import { angleDiff } from '../core/util.js';
import { def, itemValue } from '../game/itemutil.js';
import { counts, nearest, searched, watched } from './party.js';
import { carriedThrows, danger, landing, startThrow, throwRange } from './throw.js';

const T = TILE;
const HT = T / 2;
const DEG = Math.PI / 180;
const PROX = 2 * T;                    // closer than this a target is noticed regardless of facing (LOS still needed)
const PROX2 = PROX * PROX;
const PATHS_PER_UPDATE = 2;            // global A* budget per raid update
const COVERS_PER_UPDATE = 2;           // global cover-search budget per raid update
const NEAR = 2 * T, STALE = 22;        // px; raid.px/py: bodies that may touch (42 px at most) and what a place may be out of date by
const REPATH2 = (2 * T) * (2 * T);     // goal moved more than 2 tiles → new path
const DIRECT_MAX2 = (14 * T) * (14 * T);
const CLOSE = 1.4 * T;                 // px: near enough to a spot that one of our own already stands on
const ALERT_SUS = 0.35;                // meter level for '?'
const WALK_CAP = 1.3;                  // walk-in offset cap (× the clean-miss band): early tracers pass close by
// AI-vs-AI fights are slower to start and sloppier than fights with the player, so factions skirmish audibly
// across the map instead of wiping each other out in the first minute (and the player stays the preferred target).
const AVA_DETECT = 0.5, AVA_ERR = 1.7, AVA_REACT = 0.35, AVA_SETTLE = 0.6;
const LAG_MOST = 0.35, REACT_LEAST = 0.2;                      // s: so much at most a bad line takes off an enemy's reaction, and so much is always left of it (early)
const AVA_RANGE2 = (7 * T) * (7 * T);  // other AI are only engaged when this close, when they attack, or on our turf
const AVA_LEASH = 16;                  // tiles from home: how far the gunfire of other AI draws anybody
const RIVAL_CORE = 150;                // s: until then rivals mostly keep out of the tier-3 zone
const AVA_GRACE = 45;                  // s: no AI-vs-AI fights are started before this (spawn groups spread out first)
const ENTRY_T = 40, ENTRY_R = 18, ENTRY_T_RIVAL = 80, ENTRY_R_RIVAL = 30;      // s, tiles: for so long nobody strolls to the place where the runner came in

const LOOT_TIME = [3, 6];             // s a rival spends at a container

const NAV_IDLE = 0, NAV_WAIT = 1, NAV_GO = 2, NAV_DONE = 3, NAV_FAIL = 4;
// combat sub-states
const CS_NONE = 0, CS_HOLD = 1, CS_STRAFE = 2, CS_COVER = 3, CS_FLANK = 4, CS_ADVANCE = 5, CS_FLEE = 6, CS_SPREAD = 7, CS_BACK = 8, CS_REPOS = 9;
const CS_NAMES = ['-', 'hold', 'strafe', 'cover', 'flank', 'advance', 'flee', 'spread', 'back', 'repos'];
// cover kinds
const COV_NONE = 0, COV_LOW = 1, COV_FULL = 2;

/**
 * Behaviour parameters per AI kind. Angles in degrees, times in seconds, distances in tiles.
 * cone: view cone; range: × raid.cond.visRange; react: delay before the first shot after entering combat;
 * acc: settled a.accMul (spread multiplier); settleT: seconds of continuous sight of a still target until the aim is
 * fully settled (× the weapon's lethality, see lethality()); walk: walk-in strength — unsettled fire is aimed
 * beside the target and closes in as the aim settles (walk·(1−settle) ≥ 1 is a clean miss of a still target, so
 * the first 1−1/walk of the settle time can never hit); err: small aim wander (deg); lead: fraction of target
 * motion led; aimTurn/lookTurn: rad/s; speed: a.speedMul in action, patrol: extra multiplier while
 * patrolling/returning; burst/burstGap: rounds per burst and pause after it (automatic weapons, see burstLen); semiGap: pause
 * between aimed semi-automatic shots; leash: max distance from home when chasing/repositioning in combat;
 * invLeash: max distance from home for investigating/searching noises and sightings; sup: seconds of fire at the place where the
 * runner went out of sight; mark: how well a settled aim finds chest and head (0: as the body is large, below: arms and legs);
 * daze: how late he may notice a grenade at his feet (throw.js danger).
 */
const KIND = {
  stray: {
    cone: 90, range: 0.85, react: [0.65, 1.0], acc: 1.35, settleT: 2.1, walk: 2.5, err: 1.4, lead: 0.4, aimTurn: 3.5, lookTurn: 2.6,
    speed: 0.92, patrol: 0.74, burst: [2, 4], burstGap: [0.5, 1.0], semiGap: [0.45, 0.8], leash: 34, invLeash: 40, fast: 'sprint',
    flee: 0.3, coverP: 0.3, flank: false, lostMax: 2.0, farShot: 0.55, sup: 1.1, mark: -0.35, daze: 1.4,
  },
  warden: {
    cone: 100, range: 1, react: [0.54, 0.78], acc: 1.1, settleT: 1.6, walk: 2.1, err: 0.7, lead: 0.8, aimTurn: 5.0, lookTurn: 2.4,
    speed: 0.98, patrol: 0.7, burst: [2, 4], burstGap: [0.4, 0.75], semiGap: [0.35, 0.6], leash: 18, invLeash: 28, fast: 'walk',
    flee: 0, coverP: 1, flank: true, lostMax: 2.4, farShot: 1, sup: 3.5, mark: 0.5, daze: 1.15,
  },
  guard: {
    cone: 100, range: 1, react: [0.54, 0.78], acc: 1.1, settleT: 1.6, walk: 2.1, err: 0.7, lead: 0.8, aimTurn: 4.8, lookTurn: 2.4,
    speed: 0.98, patrol: 0.8, burst: [2, 4], burstGap: [0.4, 0.75], semiGap: [0.35, 0.6], leash: 10, invLeash: 11, fast: 'walk',
    flee: 0, coverP: 1, flank: false, lostMax: 2.6, farShot: 1, sup: 4.5, mark: 0.5, daze: 1,
  },
  rival: {
    cone: 90, range: 1, react: [0.54, 0.76], acc: 1.05, settleT: 1.5, walk: 2.0, err: 0.6, lead: 0.85, aimTurn: 5.5, lookTurn: 2.8,
    speed: 1, patrol: 0.86, burst: [2, 5], burstGap: [0.35, 0.7], semiGap: [0.35, 0.55], leash: 1e4, invLeash: 1e4, fast: 'sprint',
    flee: 0, coverP: 1, flank: true, lostMax: 2.0, farShot: 0.6, sup: 2, mark: 0.7, daze: 1,
  },
  boss: {
    cone: 100, range: 1, react: [0.54, 0.74], acc: 1.0, settleT: 1.7, walk: 2.2, err: 0.7, lead: 0.7, aimTurn: 4.0, lookTurn: 2.0,
    speed: 0.82, patrol: 0.7, burst: [3, 6], burstGap: [0.5, 0.85], semiGap: [0.4, 0.7], leash: 12, invLeash: 14, fast: 'walk',
    flee: 0, coverP: 0, flank: false, lostMax: 3, farShot: 1, sup: 5, mark: 0.5, daze: 0.9,
  },
};
for (const k in KIND) { const P = KIND[k]; P.half = (P.cone / 2) * DEG; P.cosHalf = Math.cos(P.half); P.kind = k; }

/** Engagement distances per weapon class (tiles): ideal, too close, max (also capped by the weapon's range). */
const WC = {
  pistol: { ideal: 6, min: 2.5, max: 15 },
  smg: { ideal: 6, min: 2.5, max: 16 },
  shotgun: { ideal: 3.5, min: 0, max: 9 },
  rifle: { ideal: 10, min: 3.5, max: 26 },
  dmr: { ideal: 14, min: 9, max: 34 },
  sniper: { ideal: 16, min: 9, max: 42 },
  lmg: { ideal: 11, min: 4, max: 30 },
};

// Guard formation around the boss (angle relative to the boss heading, distance in tiles).
const SLOT_A = [140 * DEG, -140 * DEG, 180 * DEG, 100 * DEG, -100 * DEG];
const SLOT_D = [2.2, 2.2, 3.0, 2.6, 2.6];

/** Debug/profiling counters for tools and tests (set profile = true to time aiUpdate). */
export const AI_DEBUG = {
  profile: false, ms: 0, updates: 0, paths: 0, pathFails: 0, queued: 0, covers: 0, unsticks: 0, rescues: 0,
  errors: 0, lastError: '', left: 0, csNames: CS_NAMES,
};

// ───────────────────────────────────────────── shared per-raid state ─────────────────────────────────────────────

const SHARED = new WeakMap();

/** How a way is searched: 3,500 tiles looked at are enough for every way on a map of up to 12,000 tiles, a wide one needs more. */
const pathOpts = (tiles) => ({ maxNodes: tiles > 12000 ? Math.round(tiles * 0.35) : 3500, tile: T, snap: 3 });

function shared(raid) {
  let S = SHARED.get(raid);
  if (S) return S;
  const map = raid.map;
  S = {
    frameT: -1, paths: 0, covers: 0, queue: [],
    grid: { w: map.w, h: map.h, walkable: (tx, ty) => map.walkable(tx, ty) },
    path: pathOpts(map.w * map.h),
    w: map.w, h: map.h, comp: new Int32Array(map.w * map.h), stack: new Int32Array(map.w * map.h), compVer: -1,
    noiseSeq: 0, shotX: 0, shotY: 0, shotT: -1e9,
    looted: new Set(),
    gaps: [], squads: [], callT: 0,          // doorways (buildGaps), who goes together (joinSquad), no radio call before
    fights: new Map(),                       // of each of the people: fightOf
  };
  SHARED.set(raid, S);
  buildComps(raid, S);
  return S;
}

/**
 * Doorways and other narrow places, one or two tiles wide between walls: S.gaps = [{ x, y, ux, uy }], the centre in px and the
 * axis people walk through it. Inside a long corridor only its ends count.
 */
function buildGaps(raid, S) {
  const map = raid.map, F = (x, y) => map.walkable(x, y), W = (x, y) => map.blocksSight(x, y);
  S.gaps.length = 0;
  for (let y = 2; y < S.h - 2; y++) for (let x = 2; x < S.w - 2; x++) {
    if (!F(x, y)) continue;
    for (let v = 0; v < 2; v++) {
      const ux = v, uy = 1 - v, sx = 1 - v, sy = v;      // along the way, across it
      if (!W(x - sx, y - sy) || !F(x - ux, y - uy) || !F(x + ux, y + uy)) continue;
      const two = F(x + sx, y + sy) && W(x + 2 * sx, y + 2 * sy), n = two ? 2 : 1;
      if (!two && !W(x + sx, y + sy)) continue;
      const opens = (k) => F(x + k * ux - sx, y + k * uy - sy) || F(x + k * ux + n * sx, y + k * uy + n * sy);
      if (!opens(1) && !opens(-1)) continue;
      S.gaps.push({ x: (x + sx * (n - 1) / 2) * T + HT, y: (y + sy * (n - 1) / 2) * T + HT, ux, uy });
      break;
    }
  }
}

/** Label 4-connected walkable regions (A* never cuts corners, so this is exactly path reachability). */
function buildComps(raid, S) {
  const map = raid.map, w = S.w, h = S.h, comp = S.comp, st = S.stack;
  comp.fill(0);
  let label = 0;
  for (let i = 0; i < w * h; i++) {
    if (comp[i]) continue;
    const x0 = i % w;
    if (!map.walkable(x0, (i - x0) / w)) continue;
    label++;
    let sp = 0;
    st[sp++] = i; comp[i] = label;
    while (sp > 0) {
      const c = st[--sp];
      const x = c % w, y = (c - x) / w;
      if (x > 0 && !comp[c - 1] && map.walkable(x - 1, y)) { comp[c - 1] = label; st[sp++] = c - 1; }
      if (x < w - 1 && !comp[c + 1] && map.walkable(x + 1, y)) { comp[c + 1] = label; st[sp++] = c + 1; }
      if (y > 0 && !comp[c - w] && map.walkable(x, y - 1)) { comp[c - w] = label; st[sp++] = c - w; }
      if (y < h - 1 && !comp[c + w] && map.walkable(x, y + 1)) { comp[c + w] = label; st[sp++] = c + w; }
    }
  }
  S.compVer = map.version;
  buildGaps(raid, S);
}

function compAt(S, x, y) {
  const tx = Math.floor(x / T), ty = Math.floor(y / T);
  if (tx < 0 || ty < 0 || tx >= S.w || ty >= S.h) return 0;
  return S.comp[ty * S.w + tx];
}

/** Once per raid update (first AI to run): budgets, component refresh, queued path requests, gunshot memory. */
function frameStart(raid, S) {
  S.frameT = raid.t;
  S.paths = PATHS_PER_UPDATE;
  S.covers = COVERS_PER_UPDATE;
  raid.readPlaces();
  if (S.compVer !== raid.map.version) buildComps(raid, S);
  const q = S.queue;
  while (S.paths > 0 && q.length > 0) {
    const a = q.shift();
    const b = a.brain;
    if (!b || a.dead || !b.queued) continue;
    if (b.navState !== NAV_WAIT) { b.queued = false; continue; }
    runPath(raid, S, a);
  }
  const ns = raid.noises;
  for (let i = 0; i < ns.length; i++) {
    const n = ns[i];
    if (n.kind === 'shot' && raid.t - n.t > S.shotT) { S.shotT = raid.t - n.t; S.shotX = n.x; S.shotY = n.y; }
  }
}

// ───────────────────────────────────────────────────── API ─────────────────────────────────────────────────────

/**
 * Called once when an AI actor spawns.
 * @param {object} raid Raid
 * @param {object} a Actor
 * @param {{role?:string, zone?:string, spawn?:object, leader?:object, reinforcement?:boolean, home?:number[], face?:number}} info
 *   role: 'patrol'|'guard'|'boss'|'rival'|'reinforce' (+ 'sentry': hold a post facing info.face; tests/tools)
 */
export function aiInit(raid, a, info) {
  info = info || {};
  const S = shared(raid);
  const role = info.role || 'patrol';
  const kind = a.faction === 'boss' ? 'boss' : role === 'guard' ? 'guard' : a.faction === 'warden' ? 'warden'
    : a.faction === 'rival' ? 'rival' : 'stray';
  const P = KIND[kind];
  const b = new Brain(raid, a, info, kind, role);
  a.brain = b;
  a.alert = 0;
  a.accMul = P.acc;
  a.speedMul = P.speed;
  a.infiniteAmmo = true;
  const map = raid.map;
  // zone rect (patrol area)
  let zone = null;
  if (info.zone) for (const z of map.zones) if (z.id === info.zone) { zone = z; break; }
  if (!zone) zone = map.zoneAt(Math.floor(a.x / T), Math.floor(a.y / T));
  b.elite = kind === 'boss' || kind === 'guard';   // never softened by raid.aiSkill (stays so after becomeWarden)
  b.zone = zone;
  b.rect = zone ? zone.rect : [Math.floor(a.x / T) - 8, Math.floor(a.y / T) - 8, 17, 17];
  if (kind === 'boss') { b.guards = []; b.heading = a.face; }
  if (kind === 'guard') {
    let lead = info.leader && info.leader.faction === 'boss' ? info.leader : null;
    if (!lead) for (const o of raid.actors) if (o.faction === 'boss' && !o.dead) { lead = o; break; }
    b.leader = lead;
    if (lead && lead.brain && lead.brain.guards) { b.slot = lead.brain.guards.length; lead.brain.guards.push(a); }
    if (lead && lead.brain) b.home = lead.brain.home;
  }
  if (kind === 'warden' && role !== 'sentry') b.pts = makeLoop(raid, S, a, b);
  if (kind === 'rival') { b.leaveAt = raid.t + raid.rng.range(225, 330); b.rphase = 'roam'; }
  if (role === 'sentry') b.postA = info.face != null ? info.face : a.face;
  if (info.face != null) a.face = a.aim = info.face;
  const th = carriedThrows(a);
  b.throws = th.some((e) => e.d.kind === 'frag' || e.d.kind === 'flash' || e.d.kind === 'fire' || e.d.kind === 'gas');
  b.smoke = th.some((e) => e.d.kind === 'smoke');
  b.meds = !!medFor(a);
  if ((kind === 'stray' || kind === 'warden') && role !== 'sentry' && info.spawn) joinSquad(raid, S, a, b, info.spawn);
}

/**
 * Who starts together goes together: the actors of one spawn point, and two loners of one zone. The first one alive leads
 * (leadOf), the others follow (followLead).
 */
function joinSquad(raid, S, a, b, sp) {
  const lone = (sp.n || 1) < 2 && !b.reinf;
  let q = null;
  for (const k of S.squads) {
    if (k.kind !== b.kind || raid.t - k.t > 1 || k.reinf !== b.reinf) continue;
    if (k.sp === sp || (lone && k.lone && k.list.length < 2 && k.sp.zone === sp.zone)) { q = k; break; }
  }
  if (!q) S.squads.push(q = { kind: b.kind, sp, lone, reinf: b.reinf, t: raid.t, list: [] });
  q.list.push(a);
  b.sq = q;
}

/** The one in front of this actor's squad (maybe himself), or null. */
function leadOf(b) {
  if (!b.sq) return null;
  const l = b.sq.list;
  for (let i = 0; i < l.length; i++) if (!l[i].dead) return l[i];
  return null;
}

/**
 * Per-frame update for one living AI actor. Never throws: on an internal error the actor idles and its brain
 * falls back to patrol.
 */
export function aiUpdate(raid, a, dt) {
  const prof = AI_DEBUG.profile;
  const t0 = prof ? performance.now() : 0;
  try {
    if (!a.brain || !a.brain.P) aiInit(raid, a, { role: a.faction === 'rival' ? 'rival' : 'patrol' });
    think(raid, a, a.brain, dt);
  } catch (e) {
    AI_DEBUG.errors++;
    AI_DEBUG.lastError = String((e && e.stack) || e);
    try { fallback(raid, a, dt); } catch (e2) { /* never throw */ }
  }
  if (prof) { AI_DEBUG.ms += performance.now() - t0; AI_DEBUG.updates++; }
}

/**
 * Would this AI leave its patrol for a light at (x, y)? Never the boss group or a sentry, nobody who is fighting or
 * already on somebody's trail, nobody beyond its leash and no rival on its way out.
 */
export function aiFree(a, x, y) {
  const b = a.brain;
  return !a.dead && !!b && (b.kind === 'stray' || b.kind === 'warden' || b.kind === 'rival') && b.role !== 'sentry' &&
    (calm(b.state) || (b.state === 'suspicious' && b.stimKind === 'supply')) &&
    b.rphase !== 'extract' && b.rphase !== 'leaving' && canInv(b, x, y);
}

/** Call a free AI to the supply crate whose flare it can see (supply.js adds it to `drop.called`). False: it cannot go. */
export function aiLure(raid, a, drop) {
  const b = a.brain;
  if (!aiFree(a, drop.x, drop.y) || !snapReach(raid, shared(raid), a, drop.x, drop.y, 2)) return false;
  if (b.kind === 'rival') {                   // comes for the contents: its next container (rivalPickContainer)
    setState(raid, a, b, 'patrol');
    b.rphase = 'roam';
    b.leaveAt = Math.max(b.leaveAt, raid.t + 60);
  } else {                                    // looks up first, then walks over and searches the place once
    enterSuspicious(raid, a, b, drop.x, drop.y, 'supply', false);
    b.stimStrong = true;
  }
  return true;
}

/** Who he is, where he belongs and what he carries. Everything else in his head is of the moment. */
const LASTING = ['home', 'base', 'zone', 'rect', 'elite', 'guards', 'slot', 'slotJ', 'slotD', 'pts', 'sq', 'reinf', 'reinfDone', 'postA', 'leaveAt', 'watched', 'throws', 'smoke', 'meds'];

/** The farthest place in this direction, up to so many tiles from him, that will do; without one where he stands. */
function ahead(a, dir, tiles, ok) {
  for (let d = tiles; d > 0; d--) { const x = a.x + Math.cos(dir) * d * T, y = a.y + Math.sin(dir) * d * T; if (ok(x, y)) return [x, y]; }
  return [a.x, a.y];
}

/**
 * Another page has thought for him, and from now on this one does. Nothing is known of his thoughts but what there was to see. level: 0 he is calm,
 * 1 has noticed something, 2 looks for it, 3 fights; act: what his hands do ('radio', 'search', 'exit': FOE.act of codec.js, reload and heal
 * are in a.reload and a.heal); target: whom he fights, if that is known. He goes on with it from where he stands and the way he looks, and
 * nobody hears or sees a difference: no second '!', no shout, no bandage put away.
 */
export function aiTake(raid, a, level, act, target) {
  const S = shared(raid), was = a.brain, b = a.brain = new Brain(raid, a, a.info, was.kind, was.role, a.n), walks = a.speed > 12, dir = walks ? Math.atan2(a.vy, a.vx) : a.face;
  const way = (x, y) => lineWalkable(S.grid, a.x, a.y, x, y, a.r, T), sight = (x, y) => raid.map.raySight(a.x, a.y, x, y);
  for (const k of LASTING) b[k] = was[k];
  if (was.leader) b.leader = raid.enemies[was.leader.n - 1];
  b.heading = dir; b.anchorT += raid.rng.range(2, 8);
  a.toss = a.swap = null;                                      // (what he was about to throw, and where to, has never been said)
  if (a.heal && !(a.heal.it ||= medFor(a))) a.heal = null;
  setState(raid, a, b, 'patrol');
  a.accMul = b.P.acc;
  if (level > 2 && target && raid.hostile(a, target) && counts(target)) {
    const seen = raid.los(a.x, a.y, target.x, target.y), heal = a.heal;
    b.state = 'combat'; b.shoutT = raid.t; a.heal = null;
    enterCombat(raid, a, b, target, !seen);
    a.heal = heal;
    b.reactT = Math.min(b.reactT, 0.3); b.settle = OPEN;
    if (!seen) [b.lkx, b.lky] = ahead(a, a.face, Math.ceil(b.tD / T), sight);   // he does not know more than he did
    if (act === 'radio') { b.called = true; b.radioT = CALL_TIME / 2; }
  } else if (level > 1) enterSearch(raid, a, b, ...ahead(a, dir, 4, way));
  else if (level) { b.alertEmitT = raid.t; enterSuspicious(raid, a, b, ...ahead(a, a.face, 6, sight), 'sight', false); }
  else if (act === 'exit') { b.rphase = 'leaving'; b.exitT = raid.t + raid.rng.range(1, 4); }
  else if (act === 'search') { b.rphase = 'loot'; b.lootEnd = raid.t + raid.rng.range(1, 4); }
  else if (!walks) b.waitT = raid.rng.range(0.5, 2.5);
  else if (b.pts) {                                              // the nearest place of his round, best one in front of him
    const far = ([x, y]) => dist2(a.x, a.y, x, y) * ((x - a.x) * a.vx + (y - a.y) * a.vy < 0 ? 9 : 1);
    b.ptI = b.pts.indexOf(b.pts.reduce((p, q) => (far(q) < far(p) ? q : p)));
  } else if (!b.reinf || b.reinfDone) {
    b.hasGoal = snapReach(raid, S, a, ...ahead(a, dir, b.kind === 'boss' ? 3 : 6, way), 1);
    if (b.hasGoal) { b.goalX = SX; b.goalY = SY; }
  }
}

function fallback(raid, a, dt) {
  const b = a.brain;
  if (b) {
    b.err++;
    b.state = 'patrol'; b.navState = NAV_IDLE; b.path = null; b.hasGoal = false; b.waitT = 1; b.tgt = null; b.seen = null;
    b.queued = false;
  }
  if (!b || !b.moved) a.moveInput(raid, 0, 0, dt, 'walk');
}

/**
 * What one enemy has in his head. A class, not a literal: V8 keeps a literal of 128 fields and more as a hash table, and the enemies'
 * part of an ordinary frame then took a sixth longer.
 */
class Brain {
  constructor(raid, a, info, kind, role, n = raid.actors.length) {   // n staggers the perception; not a.id, which counts on from raid to raid: a seed repeats its raid
    const home = info.home && info.home.length >= 2 ? info.home : [a.x, a.y];
    this.kind = kind; this.no = n; this.P = KIND[kind]; this.role = role; this.state = 'patrol'; this.stT = raid.t; this.home = home; this.zone = null; this.rect = null;
    this.leader = null; this.slot = 0; this.guards = null; this.heading = 0; this.slotJ = 0; this.slotD = 0; this.anchorX = a.x; this.anchorY = a.y; this.anchorT = raid.t;
    // perception (cached between evaluations)
    this.percDt = 1 / (8 + (n % 5)); this.percIn = ((n * 7) % 10) / 10 * 0.1 + 0.01;
    this.seen = null; this.seenRate = 0; this.seenD = 0; this.tgt = null; this.tVis = false; this.tD = 0; this.lkx = 0; this.lky = 0; this.lkT = -99; this.lvx = 0; this.lvy = 0;
    this.noiseSeen = 0; this.prevHurtT = a.hurtT;
    this.stimX = a.x; this.stimY = a.y; this.stimKind = ''; this.stimFast = false; this.stimStrong = false; this.glowT = -1; this.susEnd = 0; this.alertEmitT = -99; this.shoutT = -99;
    // navigation
    this.navState = NAV_IDLE; this.navGX = 0; this.navGY = 0; this.endX = 0; this.endY = 0; this.navCool = 0; this.path = null; this.pathN = 0; this.pi = 0; this.dbuf = [0, 0];
    this.queued = false; this.chkT = 0; this.chkX = a.x; this.chkY = a.y; this.stuckT = 0; this.stuckN = 0; this.unstickT = 0; this.usx = 0; this.usy = 0; this.moved = false;
    this.nwX = a.x; this.nwY = a.y; this.nwT = 0; this.nwSeen = -1;
    this.tired = false;
    // patrol
    this.hasGoal = false; this.goalX = a.x; this.goalY = a.y; this.waitT = 0; this.lookA = a.face; this.lookT = 0; this.baseA = a.face; this.pts = null; this.ptI = 0;
    this.holdPost = false; this.postA = a.face; this.reinf = !!info.reinforcement || role === 'reinforce'; this.reinfDone = false;
    // combat
    this.cs = CS_NONE; this.decT = 0; this.reactT = 0; this.settle = 0; this.lostT = 0; this.aimErr = 0; this.aimErrTo = 0; this.aimErrT = 0; this.burstLeft = 0; this.pauseT = 0;
    this.ffT = 0; this.ffClear = true; this.covType = COV_NONE; this.covX = 0; this.covY = 0; this.peekX = 0; this.peekY = 0; this.covT = -99; this.cph = 0; this.cphT = 0;
    this.hiding = false; this.hideT = 0; this.lowX = 0; this.lowY = 0; this.flankX = 0; this.flankY = 0; this.flankEnd = 0;
    this.strafeDir = 1; this.strafeT = 0; this.fleeX = 0; this.fleeY = 0; this.fledT = -99; this.advX = 0; this.advY = 0; this.engageT = 0;
    this.blocked = false; this.blockT = 0; this.reposT = -99; this.aimOff = 0; this.unreach = false; this.wiSide = 1; this.leth = 1; this.pel = 1; this.missBand = 0; this.brg = 0; this.unseenT = 0; this.heldT = -99; this.shotT = 0; this.lastGo = -1; this.long = false;
    // investigate / search
    this.phase = 0; this.phaseEnd = 0; this.sweepN = 0; this.endT = 0; this.sx = 0; this.sy = 0;
    // rival
    this.rphase = 'roam'; this.leaveAt = 1e9; this.rzone = null; this.cont = null; this.lootN = 0; this.lootEnd = 0; this.lootNoiseT = 0; this.ex = null; this.exitT = 0;
    this.rivalFail = 0; this.hemmed = 0; this.curT = -1; this.curious = false;
    // throwables: carries some, no throw before, the way out of danger, the push that follows a throw
    this.throws = false; this.smoke = false; this.throwT = raid.t + 8; this.runX = 0; this.runY = 0; this.runT = 0; this.pushFrom = 0; this.pushT = 0;
    // squad: who goes together, where the one in front went; mates in the same fight, how many of them have gone round since we did
    this.sq = null; this.folT = 0; this.joinT = 0; this.folA = a.face; this.fallen = 0; this.mates = 0; this.rank = 0; this.going = false; this.flankT = -1; this.foes = 0;
    // medicine, radio (seconds left of a call, no call before, done), glances while walking, halts at doorways
    this.meds = false; this.medT = 0; this.radioT = 0; this.callAt = 0; this.called = false; this.base = null; this.scanT = 0; this.scanO = 0; this.pieT = 0; this.pieN = 0; this.pieL = 0; this.pieA = 0; this.pieS = 1;
    // fire at the last known place (allowed until, line checked at, line free), smoke between us, an ambush not before, given away
    this.supT = 0; this.supChk = 0; this.supOk = false; this.fogged = false; this.ambT = 0; this.cued = false; this.watched = false;
    this.err = 0;
  }
}

// ─────────────────────────────────────────────────── main loop ───────────────────────────────────────────────────

function think(raid, a, b, dt) {
  const S = shared(raid);
  if (S.frameT !== raid.t) frameStart(raid, S);
  b.moved = false;
  if (!(dt > 0)) return;
  rescue(raid, S, a, b);
  // perception at 8–12 Hz, staggered; results cached in b.seen / b.tVis / lk*
  b.percIn -= dt;
  if (b.percIn <= 0) {
    b.percIn += b.percDt;
    if (b.percIn <= 0) b.percIn = b.percDt;
    perceive(raid, S, a, b);
  }
  reactToHit(raid, S, a, b);
  updateMeter(raid, S, a, b, dt);
  if (a.dead) return;
  if ((raid.thrown.length || raid.clouds.length) && dodge(raid, a, b, dt)) { a.aim = a.face; return; }
  if (b.meds && raid.t >= b.medT) patchUp(raid, a, b);
  if (a.blindT > 0) {                         // sees nothing: stumbles about, turned away from the light
    b.moved = true;
    a.moveInput(raid, Math.cos(a.face + raid.t * 2.1) * 0.5, Math.sin(a.face + raid.t * 2.1) * 0.5, dt, 'walk');
    a.aim = a.face; return;
  }
  if (a.heal && b.state !== 'combat') {       // sees to a wound: stays put and keeps an eye on the surroundings
    hold(raid, a, b, dt);
    lookAround(raid, a, b, dt, b.baseA, 100 * DEG);
    a.aim = a.face; return;
  }
  switch (b.state) {
    case 'patrol': stPatrol(raid, S, a, b, dt); break;
    case 'suspicious': stSuspicious(raid, S, a, b, dt); break;
    case 'investigate': stInvestigate(raid, S, a, b, dt); break;
    case 'combat': stCombat(raid, S, a, b, dt); break;
    case 'search': stSearch(raid, S, a, b, dt); break;
    case 'return': stReturn(raid, S, a, b, dt); break;
    default: setState(raid, a, b, 'patrol'); break;
  }
  if (a.dead) return;
  if (!b.moved) { b.moved = true; a.moveInput(raid, 0, 0, dt, 'walk'); }
  a.aim = a.face;
  // housekeeping: top up the magazine when nothing is going on (AI have infinite reserve ammo)
  if (b.state !== 'combat' && !a.reload && !a.busy()) {
    const wd = a.weaponDef();
    if (wd && a.ammoInMag() < wd.mag && (a.ammoInMag() === 0 || b.state === 'patrol' || b.state === 'return')) a.startReload(raid);
  }
}

/** The best thing this actor carries against his wounds, or null. */
export function medFor(a, bleeds = a.bleed > 0) {
  let best = null, top = 0;
  for (const g of a.carriedGrids()) for (const e of g.items) {
    const u = def(e.it).type === 'med' ? def(e.it).use : null;
    const v = u ? (u.heal || 0) + (bleeds && u.stopBleed ? 25 : 0) : 0;
    if (v > top) { top = v; best = e.it; }
  }
  return best;
}

const hurtBadly = (a, b) => b.meds && (a.hp < a.maxHp * 0.62 || a.bleed > 0);

/** Out of sight for a moment: whoever is hurt and carries medicine uses it. The runner has those seconds to act. */
function patchUp(raid, a, b) {
  b.medT = raid.t + 0.5;
  if (!hurtBadly(a, b) || a.busy() || a.hurtT < 1.5 || b.seen || (b.state === 'combat' && (b.tVis || b.unseenT < 1.3)) || b.cs === CS_FLEE || b.radioT > 0) return;
  const it = medFor(a);
  if (it) { if (a.startHeal(raid, it)) b.baseA = a.face; } else if (a.bleed > 0) b.meds = false;   // nothing left against it
}

/**
 * A live grenade, fire or gas close by: get out of its reach, whatever else goes on. Strays take a moment longer to notice.
 * Returns true while running.
 */
function dodge(raid, a, b, dt) {
  if (raid.t < b.runT) {
    b.moved = true;
    a.moveInput(raid, b.runX, b.runY, dt, 'sprint');
    faceMove(a, b, dt);
    return true;
  }
  const g = danger(raid, a, b.kind === 'stray' ? 0.8 : 0.45, b.P.daze);
  if (!g) return false;
  const away = Math.atan2(a.y - g.y, a.x - g.x);
  for (const off of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) {
    const ux = Math.cos(away + off), uy = Math.sin(away + off);
    if (!freeDir(raid, a, ux, uy, 44)) continue;
    b.runX = ux; b.runY = uy; b.runT = raid.t + 0.28;
    if (a.heal) a.cancelHeal();
    a.reload = null;
    navReset(b);
    if (b.cs === CS_COVER) { b.cs = CS_NONE; b.covType = COV_NONE; }
    b.moved = true;
    a.moveInput(raid, ux, uy, dt, 'sprint');
    faceMove(a, b, dt);
    return true;
  }
  return false;
}

/**
 * A throw at a target that stays behind its cover: out of sight for a while, or in sight with every shot in the wall between
 * us. Only at the runner, only when none of our own is near the spot, and with long pauses.
 */
function considerThrow(raid, a, b) {
  const tgt = b.tgt;
  if (tgt.kind !== 'player' || a.busy() || b.cs === CS_FLEE) return false;
  const stuck = b.tVis ? b.blockT > 0.9 : b.unseenT > 1.3 && b.unseenT < 9 && raid.t - b.lkT < 9;
  if (!stuck || b.radioT > 0) return false;
  b.throwT = raid.t + 1.2;
  if (raid.rng() > (b.elite ? 0.8 : b.kind === 'warden' ? 0.65 : 0.5) * skillVs(raid, b, tgt)) return false;
  const list = carriedThrows(a);
  const e = list.find((x) => x.d.kind === 'frag') || list.find((x) => x.d.kind === 'fire' || x.d.kind === 'gas') || list.find((x) => x.d.kind === 'flash');
  if (!e) { b.throws = false; return false; }
  const d = Math.sqrt(dist2(a.x, a.y, b.lkx, b.lky)), rad = (e.d.rad || 4) * T;
  if (d < Math.min(rad * 1.1, 5 * T) || d > throwRange(a, e.d) * 0.98) return false;
  const err = d * 0.09;
  const at = landing(raid, a, e.d, b.lkx + raid.rng.range(-err, err), b.lky + raid.rng.range(-err, err));
  const gx = at.x, gy = at.y;
  if (dist2(gx, gy, b.lkx, b.lky) > (rad * 0.6) * (rad * 0.6)) return false;
  for (const o of raid.actors) if (!o.dead && o !== a && o.kind === 'ai' && !raid.hostile(a, o) && dist2(o.x, o.y, gx, gy) < rad * rad) return false;
  if (!startThrow(raid, a, e.it, gx, gy)) return false;
  b.throwT = raid.t + raid.rng.range(12, 20);
  // when he has to leave his corner, or sees nothing, is the moment to come
  if (b.kind !== 'stray') { b.pushFrom = raid.t + (e.d.fuse || 1.5) - 0.3; b.pushT = b.pushFrom + 4; }
  a.face = Math.atan2(gy - a.y, gx - a.x);
  shout(raid, a, b);
  return true;
}

/** NaN guard and emergency un-stick (the only place that writes a.x / a.y). */
function rescue(raid, S, a, b) {
  const map = raid.map;
  if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) {
    a.x = b.home[0]; a.y = b.home[1]; a.vx = a.vy = 0; AI_DEBUG.rescues++;
    navReset(b);
  }
  if (map.blocksMove(Math.floor(a.x / T), Math.floor(a.y / T))) {
    const p = map.nearestFree(a.x, a.y, 4);
    if (p) { a.x = p[0]; a.y = p[1]; a.vx = a.vy = 0; AI_DEBUG.rescues++; navReset(b); }
  }
}

function setState(raid, a, b, s) {
  b.state = s;
  b.stT = raid.t;
  b.phase = 0;
  b.waitT = 0;
  b.hasGoal = false;
  b.hiding = false;
  if (s !== 'patrol' && b.kind === 'rival' && b.rphase !== 'roam' && b.rphase !== 'loot') { b.ex = null; b.rphase = 'extract'; }   // called off on his way out: the goal is another one from here on, so he looks for the exit anew
  a.speedMul = b.P.speed * (s === 'patrol' || s === 'return' ? b.P.patrol : 1);
  navReset(b);
}

// ─────────────────────────────────────────────────── perception ──────────────────────────────────────────────────

/** True when actor o fired within the last half second (from the shot noises it left). */
function firing(raid, o) {
  const ns = raid.noises;
  for (let i = 0; i < ns.length; i++) { const n = ns[i]; if (n.src === o && n.kind === 'shot' && n.t < 0.5) return true; }
  return false;
}

/** Sight range of this AI: the fog range (strays ×0.85), never beyond the player's own sight range. */
function sightRange(raid, b) {
  const vr = (raid.cond && raid.cond.visRange) || 480;
  return Math.min(vr, vr * b.P.range);
}

/**
 * A lamp or a laser of the runner that points at this actor: 2 the dot is on him, 1 he stands in the light, 0 neither.
 */
function beam(a, o, d2) {
  if (!o.laser && !o.lamp) return 0;
  const off = Math.abs(angleDiff(o.aim, Math.atan2(a.y - o.y, a.x - o.x)));
  if (o.laser && off < 3.5 * DEG && d2 < 225 * T * T) return 2;
  return o.lamp && off < 20 * DEG && d2 < 144 * T * T ? 1 : 0;
}

/**
 * In the dark a lamp is seen from farther off than the man who carries it (LAMP.shows, by its strength), when it points roughly
 * at this one or moves about in front of his eyes. What he sees is a light and nobody: he stops, looks, and goes there, if that is
 * not too far from his post. It never fills the alarm meter, so no shot falls before he has the runner himself in sight.
 */
const GLARE = 35 * DEG;
function glow(raid, a, b, o, d2) {
  const far = LAMP.shows[o.lamp] || 0, s = b.state;
  if (d2 > far * far || o.swap || s === 'combat' || raid.t < b.glowT) return;
  const to = Math.atan2(o.y - a.y, o.x - a.x);
  if (Math.abs(angleDiff(o.aim, to + Math.PI)) > GLARE && Math.abs(angleDiff(a.face, to)) > b.P.half) return;
  if (!raid.los(a.x, a.y, o.x, o.y)) return;
  if (calm(s)) {
    enterSuspicious(raid, a, b, o.x, o.y, 'light', false);
    b.stimStrong = true;
    if (!canInv(b, o.x, o.y)) b.glowT = raid.t + 9;            // he may not leave his post: one look, and he lets it be for a while
  } else if (s === 'suspicious' || (s === 'investigate' && b.phase >= AMB_GO)) { b.stimX = o.x; b.stimY = o.y; if (s === 'suspicious') b.stimStrong = true; }
  else if ((s === 'investigate' || s === 'search') && canInv(b, o.x, o.y)) { b.glowT = raid.t + 2; enterInvestigate(raid, a, b, o.x, o.y, 'light', false, true); }
}

// Maximum distance in metres to pick up gunfire through each kind of fog [station head, guards].
const BEACON = { light: [18.25, 14], heavy: [20, 15], rain: [15.5, 13], night: [24, 17] };

function perceive(raid, S, a, b) {
  if (a.blindT > 0) { b.seen = null; b.seenRate = 0; b.tVis = false; hear(raid, S, a, b); return; }
  const P = b.P;
  const R = sightRange(raid, b), R2 = R * R;
  const half = P.half, cosHalf = P.cosHalf, fx = Math.cos(a.face), fy = Math.sin(a.face);
  const cur = b.tgt && !b.tgt.dead ? b.tgt : null;
  let best = null, bestScore = -1e9, bestRate = 0, bestD = 0;
  let curVis = false, curD = 0, foes = 0;
  // From a station, a muzzle flash cuts through the fog, particularly at night. Breaking line of sight still works.
  const dark = !!raid.cond && raid.cond.fog === 'night';
  const flash = raid.stations && b.elite ? BEACON[raid.cond.fog][b.kind === 'boss' ? 0 : 1] * T : 0;
  const flare = Math.max(0, flash - R);
  const acts = raid.actors, X = raid.px, Y = raid.py, far = (R + flare + STALE) ** 2;
  for (let i = 0; i < acts.length; i++) {
    const nx = X[i] - a.x, ny = Y[i] - a.y;
    if (nx * nx + ny * ny > far && !(dark && acts[i].kind === 'player')) continue;
    const o = acts[i];
    if (o === a || o.dead) continue;
    const dx = o.x - a.x, dy = o.y - a.y, d2 = dx * dx + dy * dy;
    if (d2 > R2 && !(flare && o.kind === 'player' && d2 <= (R + flare) ** 2 && firing(raid, o))) { if (dark && o.lamp && o.kind === 'player' && raid.hostile(a, o)) glow(raid, a, b, o, d2); continue; }
    if (!raid.hostile(a, o)) continue;
    const prox = d2 < PROX2, runner = o.kind === 'player', d = Math.sqrt(d2);
    const lit = runner ? beam(a, o, d2) : 0;
    if (!prox && !lit && dx * fx + dy * fy < cosHalf * d) continue;
    if (!runner && !engageable(raid, a, b, o, d2)) continue;
    if (!raid.los(a.x, a.y, o.x, o.y)) continue;
    const off = Math.abs(angleDiff(a.face, Math.atan2(dy, dx)));
    if (lit && !prox && off > half) {              // light from the side or from behind: he turns round to see where it comes from
      if (calm(b.state)) enterSuspicious(raid, a, b, o.x, o.y, 'light', false);
      else if (b.state === 'suspicious') { b.stimX = o.x; b.stimY = o.y; }
      continue;
    }
    const df = (d - PROX) / (R - PROX);
    let rate = 1 / (0.4 + 1.6 * (df < 0 ? 0 : df > 1 ? 1 : df));
    if (off > half * 0.5) rate *= 1 / 3;          // peripheral half of the cone (and behind, when very close)
    if (o.sneaking) rate *= 0.5;
    if (runner && o.mist) rate *= 1 - o.mist / (raid.cond.fog === 'heavy' ? 100 : 200);   // 霧隠れ: whole in thick fog, half in other weather
    if (o.sprinting || firing(raid, o)) rate *= 1.5;
    if (lit || (runner && o.lamp && off < half)) rate *= lit ? 1.6 : 1.25;   // a light in the fog
    if (!runner) rate *= AVA_DETECT;
    if (d2 < 144 * T * T) foes++;
    let score = -d;
    if (o.kind === 'player') score += 4 * T;     // prefer the player when equally threatening
    if (o === cur) score += 5 * T;
    if (o === a.lastAttacker && a.hurtT < 4) score += 6 * T;
    if (score > bestScore) { bestScore = score; best = o; bestRate = rate; bestD = d; }
    if (o === cur) { curVis = true; curD = d; }
  }
  b.seen = best; b.seenRate = bestRate; b.seenD = bestD; b.foes = foes;
  if (b.state === 'combat') {
    b.tVis = curVis;
    if (curVis) {
      b.tD = curD;
      if (b.unseenT > 0.3) {
        if (dist2(cur.x, cur.y, b.lkx, b.lky) > HELD * HELD) b.settle = Math.min(b.settle, 0.35);
        else if (b.settle > 0.7) b.heldT = raid.t;   // (the hint 'corner' of coach.js)
      }
      b.lkx = cur.x; b.lky = cur.y; b.lkT = raid.t; b.lvx = cur.vx; b.lvy = cur.vy;
    }
    // target switching: lost the current one, or something far more pressing is in view
    if (best && best !== cur && (!curVis || (best === a.lastAttacker && a.hurtT < 1) || bestD < curD * 0.45)) {
      retarget(raid, a, b, best);
    }
  }
  hear(raid, S, a, b);
}

/**
 * Other AI are fought when they meet: close by, shooting at us (or fighting us), or inside a guarded zone.
 * Factions do not snipe each other across the map (that would empty it before the player gets anywhere).
 */
function engageable(raid, a, b, o, d2) {
  if (o === a.lastAttacker && a.hurtT < 12) return true;
  if (raid.t < AVA_GRACE) return false;
  if (b.kind === 'rival' && raid.t >= b.leaveAt) return o === b.tgt || d2 < 9 * T * T;   // leaving: no new fights
  if (d2 < AVA_RANGE2) return true;
  if (o === b.tgt) return true;
  const ob = o.brain;
  if (ob && ob.state === 'combat' && ob.tgt === a) return true;
  if ((b.kind === 'warden' || b.kind === 'guard' || b.kind === 'boss') && b.rect) {
    const r = b.rect, tx = o.x / T, ty = o.y / T;
    if (tx >= r[0] - 2 && ty >= r[1] - 2 && tx < r[0] + r[2] + 2 && ty < r[1] + r[3] + 2) return true;
  }
  return false;
}

/** Process noises that appeared since this AI's last perception tick (lazy global sequence numbers). */
function hear(raid, S, a, b) {
  const ns = raid.noises;
  let best = null, bestScore = -1e9, bestD = 0;
  let maxSeq = b.noiseSeen;
  for (let i = 0; i < ns.length; i++) {
    const n = ns[i];
    let id = n._aiSeq;
    if (id === undefined) { id = ++S.noiseSeq; n._aiSeq = id; }
    if (id <= b.noiseSeen) continue;
    if (id > maxSeq) maxSeq = id;
    const src = n.src;
    if (src === a) continue;
    const dx = n.x - a.x, dy = n.y - a.y, d2 = dx * dx + dy * dy;
    if (d2 > n.r * n.r) continue;
    const k = n.kind;
    if (k === 'impact') continue;
    const d = Math.sqrt(d2);
    const friendly = !!src && src.kind === 'ai' && !raid.hostile(a, src);
    if (friendly) {
      // an ally in a fight (gunfire or a shout) pulls us toward the threat it last saw
      if ((k === 'voice' || k === 'shot') && src.brain && src.brain.state === 'combat' && raid.t - src.brain.lkT < 6) {
        const sc = (k === 'voice' ? 2600 : 2400) - d;
        if (sc > bestScore) { bestScore = sc; best = n; bestD = d; }
      }
      continue;
    }
    if (b.state === 'combat') {
      // gunfire gives the hidden target away (fair: it is a sound we heard)
      if (src && src === b.tgt && k === 'shot' && !b.tVis) { b.lkx = n.x; b.lky = n.y; b.lkT = raid.t; b.lvx = 0; b.lvy = 0; }
      continue;
    }
    if (raid.t < AVA_GRACE && src && src.kind === 'ai' && d > n.r * 0.25) continue;
    const pr = k === 'shot' ? 3000 : k === 'force' ? 2200 : k === 'voice' ? 2000 : k === 'switch' || k === 'door' || k === 'signal' ? 1800 : 1000;
    const sc = pr - d;
    if (sc > bestScore) { bestScore = sc; best = n; bestD = d; }
  }
  b.noiseSeen = maxSeq;
  if (best) onNoise(raid, S, a, b, best, bestD);
}

function onNoise(raid, S, a, b, n, d) {
  const src = n.src;
  const k = n.kind;
  const friendly = !!src && src.kind === 'ai' && !raid.hostile(a, src);
  if (b.state === 'combat') return;
  if (friendly) {
    const sb = src.brain;
    const x = sb.lkx, y = sb.lky;
    // against the runner everybody helps; a skirmish with another faction only concerns those who live there
    const near = sb.tgt && sb.tgt.kind === 'player' ? canInv(b, x, y) : leashed(b, x, y, Math.min(AVA_LEASH, b.P.invLeash));
    if (!near) { if (b.state === 'patrol' || b.state === 'return') enterSuspicious(raid, a, b, x, y, 'ally', false); return; }
    a.alert = Math.max(a.alert, 0.5);
    if (b.state === 'investigate' && b.stimKind === 'ally' && dist2(x, y, b.stimX, b.stimY) < 9 * T * T) return;
    enterInvestigate(raid, a, b, x, y, 'ally', true, true);
    return;
  }
  if (k === 'supply') {                       // the crate lands: everybody looks up, only the called ones go (aiLure)
    if (calm(b.state)) enterSuspicious(raid, a, b, n.x, n.y, k, false);
    return;
  }
  const P = b.P;
  if (k === 'shot') {
    a.alert = Math.max(a.alert, 0.5);
    const byPlayer = !src || src.kind === 'player';          // (nobody: a decoy, and they fall for it)
    const near = byPlayer ? d < n.r * 0.5 : d < n.r * 0.25;
    // nearby gunfire is investigated at once (at a run); distant gunfire: a moment of listening first. Shots from
    // other AI only draw some of the curious (factions skirmish without the whole map converging on every fight).
    // One decision per fight, not one per shot: a burst would talk everybody into it.
    if (!byPlayer && !near) {
      if (raid.t > b.curT) b.curious = raid.rng() < P.farShot && leashed(b, n.x, n.y, AVA_LEASH);
      b.curT = raid.t + 10;
    }
    const go = byPlayer || near || b.curious;
    if (b.state === 'investigate' && b.phase >= AMB_GO) { b.stimX = n.x; b.stimY = n.y; return; }   // lies in wait: lets it come
    if (near && canInv(b, n.x, n.y)) { enterInvestigate(raid, a, b, n.x, n.y, 'shot', true, true); return; }
    if (b.state === 'investigate' || b.state === 'search') {
      if (go && canInv(b, n.x, n.y)) enterInvestigate(raid, a, b, n.x, n.y, 'shot', false, true);
      return;
    }
    enterSuspicious(raid, a, b, n.x, n.y, 'shot', true);
    b.stimStrong = go;
    return;
  }
  // steps, loot rummaging, reloads, voices, doors...: suspicious first, then investigate
  a.alert = Math.max(a.alert, k === 'step' && n.r < 100 ? 0.36 : 0.42);
  if (b.state === 'investigate' && b.phase >= AMB_GO) {
    b.stimX = n.x; b.stimY = n.y;                                       // he is still about: wait a little longer
    if (b.phase === AMB_WAIT) b.phaseEnd = Math.min(b.stT + 40, Math.max(b.phaseEnd, raid.t + 6));
    return;
  }
  // strays do not walk up to somebody they only hear: some of them wait for him beside the next doorway
  if (b.kind === 'stray' && k !== 'signal' && k !== 'switch' && raid.t > b.ambT) {
    b.ambT = raid.t + 30;
    if (raid.rng() < AMBUSH && d > 3 * T && enterAmbush(raid, S, a, b, n.x, n.y)) return;
  }
  if (b.state === 'investigate' || b.state === 'search') {
    if (canInv(b, n.x, n.y)) enterInvestigate(raid, a, b, n.x, n.y, k, false, b.stimStrong);
    return;
  }
  // The radio, a lock or a door that is forced and a control panel or siren close by are no footsteps: whoever lives here goes to look.
  const loud = k === 'signal' || k === 'door' || k === 'force' || (k === 'switch' && d < n.r * 0.25);
  if (b.state === 'suspicious') { b.stimX = n.x; b.stimY = n.y; if (loud) b.stimStrong = true; return; }
  enterSuspicious(raid, a, b, n.x, n.y, k, false);
  if (loud) b.stimStrong = true;
}

/** Bullet hits: immediate combat toward the shooter. */
function reactToHit(raid, S, a, b) {
  const h = a.hurtT;
  const fresh = h < b.prevHurtT;
  b.prevHurtT = h;
  if (!fresh) return;
  if (a.heal) a.cancelHeal();
  const src = a.lastAttacker;
  if (!src || src.dead || src === a || !raid.hostile(a, src)) return;
  if (b.state === 'combat') {
    if (src !== b.tgt && (!b.tVis || dist2(a.x, a.y, src.x, src.y) < b.tD * b.tD)) retarget(raid, a, b, src);
    if (src === b.tgt && !b.tVis) { b.lkx = src.x; b.lky = src.y; b.lkT = raid.t; }
    return;
  }
  enterCombat(raid, a, b, src, true);
}

function updateMeter(raid, S, a, b, dt) {
  if (b.seen && !counts(b.seen)) b.seen = null;
  if (b.state === 'combat') {
    a.alert = b.tVis ? 1 : Math.max(0.6, a.alert - dt * 0.1);
    return;
  }
  if (b.seen) {
    a.alert = Math.min(1, a.alert + b.seenRate * dt);
    if (a.alert >= 1) { enterCombat(raid, a, b, b.seen, false); return; }
    if (a.alert >= ALERT_SUS) {
      if (b.state !== 'suspicious') enterSuspicious(raid, a, b, b.seen.x, b.seen.y, 'sight', false);
      else { b.stimX = b.seen.x; b.stimY = b.seen.y; b.stimKind = 'sight'; }
    }
    return;
  }
  const s = b.state;
  const floor = s === 'investigate' || s === 'search' ? 0.2 : s === 'suspicious' ? 0.12 : 0;
  const rate = s === 'patrol' || s === 'return' ? 0.3 : 0.15;
  a.alert = Math.max(floor, a.alert - rate * dt);
}

// ─────────────────────────────────────────────────── transitions ─────────────────────────────────────────────────

const calm = (s) => s === 'patrol' || s === 'return';

function enterSuspicious(raid, a, b, x, y, kind, fast) {
  const was = b.state;
  setState(raid, a, b, 'suspicious');
  b.stimX = x; b.stimY = y; b.stimKind = kind; b.stimFast = fast; b.stimStrong = kind === 'shot';
  b.susEnd = raid.t + (kind === 'shot' ? raid.rng.range(0.6, 1.3) : raid.rng.range(1.5, 3));
  a.alert = Math.max(a.alert, ALERT_SUS);
  if (calm(was) && raid.t - b.alertEmitT > 1.5) { b.alertEmitT = raid.t; emit('alert', { a, level: 'suspicious' }); }
}

function enterInvestigate(raid, a, b, x, y, kind, fast, strong) {
  const was = b.state;
  if (!snapReach(raid, shared(raid), a, x, y, 4)) {
    // unreachable: stare at it for a moment, then give up
    if (was !== 'suspicious') enterSuspicious(raid, a, b, x, y, kind, false);
    b.susEnd = raid.t + 2;
    b.stimStrong = false;
    b.unreach = true;
    return;
  }
  setState(raid, a, b, 'investigate');
  b.sx = SX; b.sy = SY;
  b.stimX = x; b.stimY = y; b.stimKind = kind; b.stimFast = fast; b.stimStrong = strong;
  a.alert = Math.max(a.alert, ALERT_SUS);
  if (calm(was) && raid.t - b.alertEmitT > 1.5) { b.alertEmitT = raid.t; emit('alert', { a, level: 'suspicious' }); }
}

const AMBUSH = 0.45, AMB_GO = 10, AMB_WAIT = 11;   // share of strays who lie in wait for what they hear; phases of 'investigate'
const AMB_SIDE = [-1.1, 1.1, -2.1, 2.1];             // tiles to the side of the middle of a doorway

/**
 * Somebody is about and has not been seen: into the corner beside the doorway he will come through (or behind any other corner),
 * quietly, and wait. Nobody gives him away but the bolt of his gun (stAmbush), so there is always a warning.
 */
function enterAmbush(raid, S, a, b, x, y) {
  if (S.covers <= 0) return false;
  S.covers--;
  const map = raid.map, myC = compAt(S, a.x, a.y);
  let best = 1e18, px = 0, py = 0, ang = 0;
  for (const g of S.gaps) {
    const da = dist2(a.x, a.y, g.x, g.y);
    if (da > 64 * T * T || dist2(x, y, g.x, g.y) > 196 * T * T) continue;
    const s = (x - g.x) * g.ux + (y - g.y) * g.uy > 0 ? -1 : 1;              // the side away from the noise, and it has to be ours
    if (((a.x - g.x) * g.ux + (a.y - g.y) * g.uy) * s <= 0) continue;
    for (const k of AMB_SIDE) {
      const cx = Math.floor((g.x + g.ux * s * T + g.uy * k * T) / T), cy = Math.floor((g.y + g.uy * s * T + g.ux * k * T) / T);
      if (cx < 1 || cy < 1 || cx >= S.w || cy >= S.h || S.comp[cy * S.w + cx] !== myC) continue;
      const wx = cx * T + HT, wy = cy * T + HT, q = dist2(a.x, a.y, wx, wy) + da * 0.3;
      if (q >= best || map.raySight(x, y, wx, wy) || !map.raySight(wx, wy, g.x + g.ux * s * HT, g.y + g.uy * s * HT)) continue;
      best = q; px = wx; py = wy; ang = Math.atan2(g.y - wy, g.x - wx);
    }
  }
  if (best > 1e17) {
    b.tVis = false; b.lkx = x; b.lky = y;
    findCover(raid, S, a, b);
    const full = b.covType === COV_FULL;
    b.covType = COV_NONE;
    if (!full) return false;
    px = b.covX; py = b.covY; ang = Math.atan2(b.peekY - py, b.peekX - px);
  }
  const was = b.state;
  setState(raid, a, b, 'investigate');
  b.phase = AMB_GO; b.sx = px; b.sy = py; b.baseA = ang; b.cued = false;
  b.stimX = x; b.stimY = y; b.stimKind = 'ambush'; b.stimFast = false; b.stimStrong = false;
  a.alert = Math.max(a.alert, ALERT_SUS);
  if (calm(was) && raid.t - b.alertEmitT > 1.5) { b.alertEmitT = raid.t; emit('alert', { a, level: 'suspicious' }); }
  return true;
}

function stAmbush(raid, S, a, b, dt) {
  if (b.phase === AMB_GO) {
    const st = navTo(raid, S, a, b, b.sx, b.sy, 'sneak', dt, 9);
    faceMove(a, b, dt);
    if (st === NAV_FAIL || raid.t - b.stT > 10) { b.phase = 0; b.sx = a.x; b.sy = a.y; navReset(b); }
    else if (st === NAV_DONE) { b.phase = AMB_WAIT; b.phaseEnd = raid.t + raid.rng.range(11, 19); }
    return;
  }
  b.moved = true;
  a.moveInput(raid, 0, 0, dt, 'sneak');            // does not make room for anybody and does not breathe
  a.faceTowards(b.baseA, dt, b.P.lookTurn * 1.5);
  // fair warning: when the runner is near and cannot see him yet, the bolt goes home. (Where the runner is does not guide him.)
  const p = nearest(raid, a.x, a.y);
  if (!b.cued && raid.t - b.stT > 1 && dist2(a.x, a.y, p.x, p.y) < 49 * T * T && !raid.map.raySight(a.x, a.y, p.x, p.y)) {
    b.cued = true;
    boltCue(raid, a);
  }
  if (raid.t >= b.phaseEnd) enterInvestigate(raid, a, b, b.stimX, b.stimY, 'step', false, false);
}

export function boltCue(raid, a) {
  raid.emitNoise(a.x, a.y, NOISE.reload, 'reload', a);
  emit('reload', { a, phase: 'start', clear: true });
}

function enterSearch(raid, a, b, x, y) {
  if (!canInv(b, x, y) || !snapReach(raid, shared(raid), a, x, y, 4)) { enterReturn(raid, a, b); return; }
  setState(raid, a, b, 'search');
  b.sx = SX; b.sy = SY; b.sweepN = 0; b.endT = raid.t + 30;
  a.alert = Math.max(a.alert, 0.5);
}

function enterReturn(raid, a, b) {
  setState(raid, a, b, 'return');
  b.tgt = null;
}

/**
 * Skill scalar against target tgt: his aiSkill (default 1; the game sets it below 1 for a player's first raids)
 * softens fights with the player only — reaction, spread and pauses / skill, settle time and grace / skill². Clamped to
 * [0.4, 1]; never applies to the boss and its guards (b.elite).
 */
function skillVs(raid, b, tgt) {
  if (b.elite || !tgt || tgt.kind !== 'player' || !(tgt.aiSkill < 1)) return 1;
  return tgt.aiSkill > 0.4 ? tgt.aiSkill : 0.4;
}

/**
 * How dangerous the people of this map are to the player once their aim has settled (RAID.threat): tighter spread, shorter pauses, surer of
 * chest and head. It grows with the settling, so the first second and a half of a fight is the same everywhere: time to get to cover.
 */
function edge(raid, b, tgt) {
  if (!tgt || tgt.kind !== 'player' || tgt.aiSkill < 1) return 1;
  const k = (b.settle - 0.6) * 2.5;
  if (b.elite) return raid.stations && b.kind === 'boss' && k > 0 ? 1 + .16 * k : 1;
  return k > 0 ? 1 + ((RAID.threat[raid.map.id] || 1) - 1) * k : 1;
}

/**
 * The first bullet of a fight is a warning, whoever fires it and however long he has had the runner in his sights: until somebody has shot at
 * him nobody's aim settles beyond OPEN (a clean miss, see aim), then it takes OPEN_T. And for GRACE seconds from the first hit on, nobody finds
 * his head and hardly anybody his chest (body.js rollPart). A fight is over when nothing has happened for FIGHT_GAP.
 */
const HOLD_T = 3, HELD = 2 * T;
const OPEN = 0.45, OPEN_T = 1.5, GRACE = 0.9, FIGHT_GAP = 8;
/** The fight around one of the people: the first and the last shot at him, the first hit. Everybody gets his own warning. */
function fightOf(S, tgt) {
  let f = S.fights.get(tgt);
  if (!f) S.fights.set(tgt, f = { fire0: 0, fireT: -1e9, hit0: 0 });
  return f;
}
/** What comes off the s after which he shoots at o: one of the people on another page is seen here late, and sees late what is done here. */
const early = (s, o) => (o.lag ? Math.max(0, Math.min(s - REACT_LEAST, LAG_MOST, 2 * o.lag)) : 0);
/** So much steadier his aim gets in dt s of sight: slower on whoever runs (mv), and with a gun that kills in one or two hits. */
const steadier = (b, tgt, mv, sk, dt) => dt * (1 - 0.6 * mv) / (b.P.settleT * b.leth * (tgt.kind === 'player' ? 1 : AVA_SETTLE) / (sk * sk));
const haste = (o) => Math.min(1.2, Math.sqrt(o.vx * o.vx + o.vy * o.vy) / PLAYER.speed.sprint);
const underFire = (raid, f) => (raid.t - f.fireT > FIGHT_GAP ? 0 : raid.t - f.fire0);

/** He shoots at o the earlier for what the line takes (s: the time he would have had), and with a hand as steady as after the whole of it. */
function hurry(b, o, sk, s) {
  const t = early(s, o);
  if (t > 0) { b.reactT = Math.max(0, b.reactT - t); b.settle = Math.min(OPEN, b.settle + steadier(b, o, haste(o), sk, t)); }
}

function enterCombat(raid, a, b, tgt, hit) {
  const was = b.state;
  if (a.heal) a.cancelHeal();
  setState(raid, a, b, 'combat');
  b.callAt = raid.t + raid.rng.range(1.2, 2.5); b.called = b.fogged = false; b.radioT = b.pushT = 0; b.flankT = -1;
  b.tgt = tgt;
  b.tVis = !hit;
  b.tD = Math.sqrt(dist2(a.x, a.y, tgt.x, tgt.y));
  let ex = 0, ey = 0;
  if (hit) { ex = raid.rng.range(-0.8, 0.8) * T; ey = raid.rng.range(-0.8, 0.8) * T; }
  b.lkx = tgt.x + ex; b.lky = tgt.y + ey; b.lkT = raid.t; b.lvx = hit ? 0 : tgt.vx; b.lvy = hit ? 0 : tgt.vy;
  const sk = skillVs(raid, b, tgt);
  b.reactT = raid.rng.range(b.P.react[0], b.P.react[1]) / sk + (tgt.kind === 'player' ? 0 : AVA_REACT);
  b.settle = 0; b.lostT = 0; b.unseenT = 0; b.burstLeft = 0; b.pauseT = 0; b.aimErrT = 0; b.engageT = raid.t; b.shotT = raid.t;
  b.wiSide = raid.rng() < 0.5 ? -1 : 1; lethality(a, b); hurry(b, tgt, sk, b.reactT);
  b.cs = CS_NONE; b.decT = 0; b.covType = COV_NONE;
  a.accMul = b.P.acc * 1.8 / sk;
  a.alert = 1;
  if (was !== 'combat') emit('alert', { a, level: 'combat' });
  shout(raid, a, b);
}

function retarget(raid, a, b, o) {
  b.tgt = o;
  b.tVis = true;
  b.tD = Math.sqrt(dist2(a.x, a.y, o.x, o.y));
  b.lkx = o.x; b.lky = o.y; b.lkT = raid.t; b.lvx = o.vx; b.lvy = o.vy;
  const sk = skillVs(raid, b, o), s = raid.rng.range(0.35, 0.5) / sk;
  b.reactT = Math.max(b.reactT, s);
  b.settle = Math.min(b.settle, 0.35); b.wiSide = raid.rng() < 0.5 ? -1 : 1;   // new target: the fire walks in again
  hurry(b, o, sk, s);
  b.lostT = 0; b.unseenT = 0; b.decT = 0; b.burstLeft = 0; b.covType = COV_NONE; b.shotT = Math.max(b.shotT, raid.t - 6);
  if (b.cs === CS_FLANK) b.cs = CS_NONE;
}

/**
 * Wardens call for help over the radio. It takes a moment in which the caller does not shoot, everybody around hears it (the runner
 * is told), and nobody comes when he falls before he is through. Then the nearest free patrols go to where he saw the runner last.
 */
const CALL_TIME = 1.7, CALL_REACH = 50 * T, CALL_GAP = 45, CALL_LOUD = 420;

function freePatrol(a, o, b) {
  const ob = o.brain;
  return o !== a && !o.dead && ob && ob.kind === 'warden' && ob.role !== 'sentry' && !ob.base && (calm(ob.state) || ob.state === 'suspicious') &&
    (!ob.sq || leadOf(ob) === o) && (!b.sq || b.sq !== ob.sq) && dist2(o.x, o.y, b.lkx, b.lky) < CALL_REACH * CALL_REACH;
}

function callHelp(raid, S, a, b) {
  if (b.tgt.kind !== 'player' || (b.kind !== 'warden' && b.kind !== 'guard') || raid.t < S.callT) { b.called = true; return; }
  if (a.busy() || (b.tVis && raid.t < b.callAt + 4)) return;      // rather out of his sight, but not for ever
  b.called = true;
  if (!raid.actors.some((o) => freePatrol(a, o, b))) return;
  b.radioT = CALL_TIME; b.burstLeft = 0;
  radioCall(raid, a);
}

/** What there is to hear of a call, wherever it was decided. For a while nobody makes another one. */
export function radioCall(raid, a) {
  shared(raid).callT = raid.t + CALL_GAP;
  raid.emitNoise(a.x, a.y, CALL_LOUD, 'voice', a);
  emit('radio', { a, phase: 'start' });
  if (dist2(a.x, a.y, raid.player.x, raid.player.y) < 700 * 700) raid.player.hint(raid, '敵が無線で応援を呼んでいる', 'warn', 20);
}

function helpComes(raid, S, a, b) {
  for (let k = 0; k < 2; k++) {
    let best = null, bd = 1e18;
    for (const o of raid.actors) if (freePatrol(a, o, b)) { const q = dist2(o.x, o.y, b.lkx, b.lky); if (q < bd) { bd = q; best = o; } }
    if (!best) break;
    for (const o of best.brain.sq ? best.brain.sq.list : [best]) { o.brain.base = o.brain.home; o.brain.home = [b.lkx, b.lky]; }
    enterInvestigate(raid, best, best.brain, b.lkx + raid.rng.range(-1.5, 1.5) * T, b.lky + raid.rng.range(-1.5, 1.5) * T, 'radio', true, true);
  }
  emit('radio', { a, phase: 'done' });
}

/** Smoke between him and the one he runs from. */
function popSmoke(raid, a, b) {
  if (!b.smoke || a.toss || a.swap) return;
  const list = carriedThrows(a).filter((e) => e.d.kind === 'smoke');
  if (list.length < 2) b.smoke = false;
  const e = list[0], dx = b.lkx - a.x, dy = b.lky - a.y, d = Math.hypot(dx, dy) || 1, r = Math.max(2.2 * T, Math.min(d * 0.45, 5 * T));
  if (e) startThrow(raid, a, e.it, a.x + dx / d * r, a.y + dy / d * r);
}

/** Call-out: alerts friendly AI within NOISE.voice (≈10 tiles); throttled. */
function shout(raid, a, b) {
  if (raid.t - b.shoutT < 4) return;
  b.shoutT = raid.t;
  raid.emitNoise(a.x, a.y, NOISE.voice || 320, 'voice', a);
}

/** Combat leash: may this AI move to (x, y) while fighting? */
function canGo(b, x, y) { return leashed(b, x, y, b.P.leash); }

/** Investigation leash: may this AI walk over to (x, y) to check a noise / sighting? */
function canInv(b, x, y) { return leashed(b, x, y, b.P.invLeash); }

/**
 * The runner gets a moment to look around: at first no stroll and no rummaging leads to the entry point or past it. (x, y) is
 * the goal; without one the way already found counts. Whoever stands close by may still walk away.
 */
function pastEntry(raid, a, b, x, y) {
  const way = x === undefined, riv = b.kind === 'rival', wide = riv && b.hemmed < 3;   // a rival who was refused three ways (in all, not in a row) may pass as near as the others
  if (raid.t >= (riv ? ENTRY_T_RIVAL : ENTRY_T) || (way && b.navState !== NAV_GO)) return false;
  const [ex, ey] = raid.start, lim = Math.min((wide ? ENTRY_R_RIVAL : ENTRY_R) * T, Math.sqrt(dist2(a.x, a.y, ex, ey)) - 1) ** 2;
  let px = a.x, py = a.y;
  for (let i = way ? b.pi : -1; i < (way ? b.pathN : 0); i++) {
    const nx = way ? b.path[i * 2] : x, ny = way ? b.path[i * 2 + 1] : y, dx = nx - px, dy = ny - py;
    const k = Math.max(0, Math.min(1, ((ex - px) * dx + (ey - py) * dy) / (dx * dx + dy * dy || 1)));   // the nearest point of this leg
    if (dist2(px + dx * k, py + dy * k, ex, ey) < lim) return true;
    px = nx; py = ny;
  }
  return false;
}

function leashed(b, x, y, tiles) {
  const L = tiles * T;
  let hx = b.home[0], hy = b.home[1];
  if (b.kind === 'guard' && b.leader && !b.leader.dead) { hx = b.leader.x; hy = b.leader.y; }
  return dist2(x, y, hx, hy) <= L * L;
}

// ───────────────────────────────────────────────────── states ────────────────────────────────────────────────────

function stSuspicious(raid, S, a, b, dt) {
  hold(raid, a, b, dt);
  const ang = Math.atan2(b.stimY - a.y, b.stimX - a.x);
  a.faceTowards(ang, dt, b.P.lookTurn * 1.5);
  if (raid.t < b.susEnd) return;
  // still watching something that keeps filling the meter: keep staring a little longer
  if (b.seen && raid.t < b.susEnd + 2.5) return;
  if (b.unreach) { b.unreach = false; enterReturn(raid, a, b); return; }
  // (gunfire raises the alert of everybody who hears it, so there the decision made in onNoise counts; to a supply crate only the called ones go)
  if ((b.stimKind === 'sight' || b.stimStrong || (a.alert >= 0.3 && b.stimKind !== 'shot' && b.stimKind !== 'supply')) && canInv(b, b.stimX, b.stimY)) {
    enterInvestigate(raid, a, b, b.stimX, b.stimY, b.stimKind, b.stimFast, b.stimStrong || b.stimKind === 'sight');
    return;
  }
  enterReturn(raid, a, b);
}

function stInvestigate(raid, S, a, b, dt) {
  if (b.phase >= AMB_GO) { stAmbush(raid, S, a, b, dt); return; }
  if (b.phase === 0) {
    if (b.kind !== 'stray' && pieGap(raid, S, a, b, dt)) return;
    const st = navTo(raid, S, a, b, b.sx, b.sy, b.stimFast ? b.P.fast : 'walk', dt, 20);
    if (st === NAV_WAIT) a.faceTowards(Math.atan2(b.sy - a.y, b.sx - a.x), dt, b.P.lookTurn);
    else faceMove(a, b, dt);
    if (st === NAV_DONE || st === NAV_FAIL) {
      b.phase = 1; b.phaseEnd = raid.t + raid.rng.range(3.5, 4.5); b.lookT = 0; b.baseA = a.face;
    }
    return;
  }
  hold(raid, a, b, dt);
  lookAround(raid, a, b, dt, b.baseA, 120 * DEG);
  if (raid.t >= b.phaseEnd) {
    if (b.stimStrong) enterSearch(raid, a, b, b.sx, b.sy);
    else enterReturn(raid, a, b);
  }
}

/** Before a doorway: a short halt and a look to both sides of it. Returns true while it lasts. */
function pieGap(raid, S, a, b, dt) {
  if (raid.t < b.pieT) {
    hold(raid, a, b, dt);
    a.faceTowards(b.pieA + (raid.t < b.pieT - b.pieL / 2 ? 0.6 : -0.6) * b.pieS, dt, b.P.lookTurn * 2);
    return true;
  }
  if (raid.t < b.pieN || b.navState !== NAV_GO || a.speed < 20) return false;
  b.pieN = raid.t + 0.2;
  const v = Math.sqrt(a.vx * a.vx + a.vy * a.vy) || 1, dx = a.vx / v, dy = a.vy / v;
  for (const g of S.gaps) {
    const ox = g.x - a.x, oy = g.y - a.y, d2 = ox * ox + oy * oy;
    if (d2 > 3.6 * T * T || d2 < 0.6 * T * T || (ox * dx + oy * dy) < 0.8 * Math.sqrt(d2) || Math.abs(dx * g.ux + dy * g.uy) < 0.5) continue;
    b.pieL = raid.rng.range(0.6, 1); b.pieT = raid.t + b.pieL; b.pieN = raid.t + 4;
    b.pieA = Math.atan2(dy, dx); b.pieS = raid.rng() < 0.5 ? -1 : 1;
    hold(raid, a, b, dt);
    return true;
  }
  return false;
}

/** The next place to look at: near the last known one, best a corner that cannot be seen from here and nobody else goes to. */
function searchPoint(raid, S, a, b) {
  const R = 4 + Math.min(3, b.sweepN) + (b.kind === 'stray' ? 0 : 1), cx = Math.floor(b.sx / T), cy = Math.floor(b.sy / T), myC = compAt(S, a.x, a.y);
  let best = -1e9;
  for (let i = 0; i < 12; i++) {
    const tx = cx - R + Math.floor(raid.rng() * (2 * R + 1)), ty = cy - R + Math.floor(raid.rng() * (2 * R + 1));
    if (tx < 0 || ty < 0 || tx >= S.w || ty >= S.h) continue;
    const c = S.comp[ty * S.w + tx];
    if (!c || (myC && c !== myC)) continue;
    const x = tx * T + HT, y = ty * T + HT, d = Math.sqrt(dist2(a.x, a.y, x, y)) / T;
    if (d < 1.5 || !canInv(b, x, y)) continue;
    let sc = raid.rng() * 1.5 - d * 0.35 - Math.sqrt(dist2(b.sx, b.sy, x, y)) / T * 0.2 + (raid.map.raySight(a.x, a.y, x, y) ? 0 : 3.5);
    if (b.sq) for (const o of b.sq.list) if (o !== a && !o.dead && o.brain.state === 'search' && dist2(o.brain.goalX, o.brain.goalY, x, y) < 12 * T * T) sc -= 3;
    if (sc > best) { best = sc; b.goalX = x; b.goalY = y; }
  }
  return best > -1e9;
}

function stSearch(raid, S, a, b, dt) {
  const pro = b.kind !== 'stray';
  if (b.phase === 0) {          // go to the last known position
    if (pro && pieGap(raid, S, a, b, dt)) return;
    const st = navTo(raid, S, a, b, b.sx, b.sy, 'walk', dt, 20);
    faceMove(a, b, dt);
    if (st === NAV_DONE || st === NAV_FAIL || raid.t - b.stT > 20) {
      b.phase = 1; b.phaseEnd = raid.t + raid.rng.range(1, 1.8); b.endT = raid.t + (b.kind === 'warden' ? 20 : 12); b.lookT = 0; b.baseA = a.face;
    }
    return;
  }
  if (b.phase === 1) {          // look around
    hold(raid, a, b, dt);
    lookAround(raid, a, b, dt, b.baseA, 150 * DEG);
    if (raid.t < b.phaseEnd) return;
    if (raid.t >= b.endT || b.sweepN >= (b.kind === 'warden' ? 5 : 3)) { enterReturn(raid, a, b); return; }
    if (searchPoint(raid, S, a, b)) { b.phase = 2; navReset(b); }
    else { b.phaseEnd = raid.t + 1; b.sweepN++; }
    return;
  }
  if (pro && pieGap(raid, S, a, b, dt)) return;
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 14);   // check a nearby point
  faceMove(a, b, dt);
  if (st === NAV_DONE || st === NAV_FAIL || raid.t >= b.endT) {
    b.sweepN++; b.phase = 1; b.phaseEnd = raid.t + raid.rng.range(0.9, 1.8); b.lookT = 0; b.baseA = a.face;
  }
}

function stReturn(raid, S, a, b, dt) {
  if (!b.hasGoal) {
    returnGoal(raid, S, a, b);
    b.hasGoal = true;
    navReset(b);
  }
  if (b.goalX < 0) { setState(raid, a, b, 'patrol'); return; }
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 24);
  scanMove(raid, S, a, b, dt);
  if (st === NAV_DONE || st === NAV_FAIL || raid.t - b.stT > 60 || pastEntry(raid, a, b)) {
    if (b.base) { b.home = b.base; b.base = null; }       // called away by radio, home again
    setState(raid, a, b, 'patrol');
  }
}

/** Where 'return' heads: back into the patrol area / route (goalX < 0 → resume patrol right here, as when the way back would lead past the entry point at first). */
function returnGoal(raid, S, a, b) {
  b.goalX = -1;
  if (b.kind === 'rival' || b.kind === 'guard') return;
  if (b.role === 'sentry' || b.kind === 'boss') { b.goalX = b.home[0]; b.goalY = b.home[1]; return; }
  if (b.pts && b.pts.length) {
    let bi = 0, bd = 1e18;
    for (let i = 0; i < b.pts.length; i++) { const d = dist2(a.x, a.y, b.pts[i][0], b.pts[i][1]); if (d < bd) { bd = d; bi = i; } }
    b.ptI = bi; b.goalX = b.pts[bi][0]; b.goalY = b.pts[bi][1];
    if (pastEntry(raid, a, b, b.goalX, b.goalY)) b.goalX = -1;
    return;
  }
  const r = b.rect;
  const tx = Math.floor(a.x / T), ty = Math.floor(a.y / T);
  if (r && tx >= r[0] && ty >= r[1] && tx < r[0] + r[2] && ty < r[1] + r[3]) return;   // already inside the zone
  if (!pickPoint(raid, S, a, b, r[0], r[1], r[2], r[3], 0)) { b.goalX = b.home[0]; b.goalY = b.home[1]; }
  if (pastEntry(raid, a, b, b.goalX, b.goalY)) b.goalX = -1;
}

// ───────────────────────────────────────────────────── patrol ────────────────────────────────────────────────────

function stPatrol(raid, S, a, b, dt) {
  if (b.role === 'sentry') { patrolSentry(raid, a, b, dt); return; }
  switch (b.kind) {
    case 'guard': patrolGuard(raid, S, a, b, dt); return;
    case 'boss': patrolBoss(raid, S, a, b, dt); return;
    case 'rival': patrolRival(raid, S, a, b, dt); return;
    case 'warden': if (b.pts && b.pts.length) { patrolLoop(raid, S, a, b, dt); return; } break;
    default: break;
  }
  patrolWander(raid, S, a, b, dt);
}

function patrolSentry(raid, a, b, dt) {
  hold(raid, a, b, dt);
  lookAround(raid, a, b, dt, b.postA, 25 * DEG);
}

/** On patrol: eyes on the way, now and then a glance to a side or into a doorway that is passed; the last of a warden squad looks back. */
function scanMove(raid, S, a, b, dt) {
  if (a.speed <= 20) return;
  const dir = Math.atan2(a.vy, a.vx);
  if (raid.t >= b.scanT) {
    if (b.scanO) { b.scanO = 0; b.scanT = raid.t + raid.rng.range(1.4, 3.4); } else {
      b.scanT = raid.t + raid.rng.range(0.5, 0.8);
      b.scanO = (raid.rng() < 0.5 ? -1 : 1) * raid.rng.range(35, 75) * DEG;
      if (b.kind !== 'stray') for (const g of S.gaps) {
        if (dist2(a.x, a.y, g.x, g.y) > 9 * T * T) continue;
        const off = angleDiff(dir, Math.atan2(g.y - a.y, g.x - a.x));
        if (Math.abs(off) > 0.6 && Math.abs(off) < 2.2) { b.scanO = off; break; }
      }
      const L = b.kind === 'warden' ? leadOf(b) : null;
      if (L && L !== a && raid.rng() < 0.4) b.scanO = Math.PI * 0.9;
    }
  }
  a.faceTowards(dir + b.scanO, dt, b.P.lookTurn * 1.6);
}

/** Not the first of the squad: keeps two or three tiles behind him; while he stands, wardens watch the way they came. */
function followLead(raid, S, a, b, L, dt) {
  const lb = L.brain, d2 = dist2(a.x, a.y, L.x, L.y);
  if (lb.state === 'search' && d2 < 144 * T * T && raid.t >= b.joinT) {   // (asked at most every few seconds: whoever is tired of that place stays with him)
    b.joinT = raid.t + 4;
    enterSearch(raid, a, b, lb.sx, lb.sy);
    return;
  }
  if (raid.t >= b.folT) {
    b.folT = raid.t + 0.5 + 0.3 * raid.rng();
    if (L.speed > 12) b.folA = Math.atan2(L.vy, L.vx);
    const i = b.sq.list.indexOf(a), back = (1.6 + 0.8 * i) * T, side = (i & 1 ? 0.9 : -0.9) * T, c = Math.cos(b.folA), n = Math.sin(b.folA);
    if (!snapReach(raid, S, a, L.x - c * back - n * side, L.y - n * back + c * side, 1) || !raid.map.raySight(L.x, L.y, SX, SY)) { SX = L.x; SY = L.y; }
    if ((!b.hasGoal || dist2(SX, SY, b.goalX, b.goalY) > 1.5 * T * T) && !pastEntry(raid, a, b, SX, SY)) { b.goalX = SX; b.goalY = SY; b.hasGoal = true; if (b.navState === NAV_DONE || b.navState === NAV_FAIL) navReset(b); }
  }
  if (b.hasGoal && d2 > (L.speed > 12 ? 5 : 11) * T * T) {
    a.speedMul = b.P.speed * (d2 > 16 * T * T ? 1 : b.P.patrol);
    const st = navTo(raid, S, a, b, b.goalX, b.goalY, d2 > 100 * T * T && !b.tired ? b.P.fast : 'walk', dt, 14);
    scanMove(raid, S, a, b, dt);
    if (st === NAV_FAIL && raid.t >= b.navCool) navReset(b);
    if (pastEntry(raid, a, b)) { b.hasGoal = false; b.folT = raid.t + 2; }      // the straight line to him was free, the way found is not: he waits here
    else if (st !== NAV_DONE) return;
  }
  hold(raid, a, b, dt);
  lookAround(raid, a, b, dt, b.kind === 'warden' ? b.folA + Math.PI : b.baseA, 75 * DEG);
}

/** Strays (and reinforcements): wander between random points of the zone, pause 1–4 s and look around. */
function patrolWander(raid, S, a, b, dt) {
  const L = leadOf(b);
  if (L && L !== a && L.brain.state !== 'combat') { followLead(raid, S, a, b, L, dt); return; }
  if (b.reinf && !b.reinfDone) { reinforce(raid, S, a, b, dt); return; }
  if (b.waitT > 0) {
    b.waitT -= dt;
    hold(raid, a, b, dt);
    lookAround(raid, a, b, dt, b.baseA, 100 * DEG);
    return;
  }
  if (!b.hasGoal) {
    const r = b.rect;
    if (!pickPoint(raid, S, a, b, r[0], r[1], r[2], r[3], 3) || pastEntry(raid, a, b, b.goalX, b.goalY)) { b.waitT = raid.rng.range(0.5, 1.5); hold(raid, a, b, dt); return; }
    b.hasGoal = true;
    navReset(b);
  }
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 12);
  scanMove(raid, S, a, b, dt);
  if (st === NAV_DONE) { b.hasGoal = false; b.waitT = raid.rng.range(1, 4); b.lookT = 0; b.baseA = a.face; }
  else if (st === NAV_FAIL || pastEntry(raid, a, b)) { b.hasGoal = false; b.waitT = raid.rng.range(0.3, 0.8); }
}

/** Reinforcements: head for recent gunfire, else the nearest high-tier zone; then patrol there. */
function reinforce(raid, S, a, b, dt) {
  if (!b.hasGoal) {
    let ok = false;
    if (raid.t - S.shotT < 45) ok = snapReach(raid, S, a, S.shotX, S.shotY, 4);
    if (!ok) {
      let bz = null, bd = 1e18;
      for (const z of raid.map.zones) {
        if ((z.tier || 1) < 2) continue;
        const cx = (z.rect[0] + z.rect[2] / 2) * T, cy = (z.rect[1] + z.rect[3] / 2) * T;
        const d = dist2(a.x, a.y, cx, cy);
        if (d < bd) { bd = d; bz = z; }
      }
      if (bz) { const r = bz.rect; ok = pickPoint(raid, S, a, b, r[0], r[1], r[2], r[3], 0); if (ok) { SX = b.goalX; SY = b.goalY; } }
    }
    if (!ok) { b.reinfDone = true; return; }
    b.goalX = SX; b.goalY = SY; b.hasGoal = true; navReset(b);
  }
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 24);
  faceMove(a, b, dt);
  if (st === NAV_DONE || st === NAV_FAIL || raid.t - b.stT > 90) {
    b.reinfDone = true; b.hasGoal = false;
    const z = raid.map.zoneAt(Math.floor(a.x / T), Math.floor(a.y / T));
    if (z) { b.zone = z; b.rect = z.rect; }
    b.home = [a.x, a.y];
  }
}

/** Wardens: a loop of 3–5 points at walk speed; some points are posts held for a while facing an approach. */
function patrolLoop(raid, S, a, b, dt) {
  const L = leadOf(b);
  if (L && L !== a && L.brain.state !== 'combat') { followLead(raid, S, a, b, L, dt); return; }
  const pts = b.pts;
  if (b.waitT > 0) {
    b.waitT -= dt;
    hold(raid, a, b, dt);
    if (b.holdPost) lookAround(raid, a, b, dt, b.postA, 35 * DEG);
    else lookAround(raid, a, b, dt, b.baseA, 90 * DEG);
    return;
  }
  if (!b.hasGoal) {
    const p = pts[b.ptI % pts.length];
    if (pastEntry(raid, a, b, p[0], p[1])) { b.ptI = (b.ptI + 1) % pts.length; b.waitT = 0.5; b.baseA = a.face; hold(raid, a, b, dt); return; }   // first the other places of the round
    b.goalX = p[0]; b.goalY = p[1]; b.hasGoal = true; navReset(b);
  }
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 12);
  scanMove(raid, S, a, b, dt);
  if (st === NAV_DONE) {
    const p = pts[b.ptI % pts.length];
    b.hasGoal = false;
    b.holdPost = p[2] > 0;
    if (b.holdPost) {
      if (p[3] === null) p[3] = watchDir(raid, S, b, p[0], p[1]);
      b.postA = p[3]; b.waitT = raid.rng.range(6, 11);
    } else { b.waitT = raid.rng.range(1, 3); b.baseA = a.face; }
    b.lookT = 0;
    b.ptI = (b.ptI + 1) % pts.length;
  } else if (st === NAV_FAIL || pastEntry(raid, a, b)) {
    b.hasGoal = false; b.ptI = (b.ptI + 1) % pts.length; b.waitT = 0.5;
  }
}

/** Build a warden patrol loop: 3–5 reachable points spread over the zone, ordered as a nearest-neighbour tour. */
function makeLoop(raid, S, a, b) {
  const r = b.rect;
  const n = raid.rng.int(3, 5);
  const myC = compAt(S, a.x, a.y);
  const pts = [];
  for (let tries = 0; tries < 60 && pts.length < n; tries++) {
    const p = raid.map.randomFloor(r, raid.rng);
    if (!p || compAt(S, p[0], p[1]) !== myC) continue;
    let ok = dist2(p[0], p[1], a.x, a.y) > 9 * T * T || pts.length > 0;
    for (const q of pts) if (dist2(p[0], p[1], q[0], q[1]) < 25 * T * T) { ok = false; break; }
    if (ok) pts.push([p[0], p[1], raid.rng() < 0.4 ? 1 : 0, null]);
  }
  if (pts.length < 2) return null;
  // nearest-neighbour tour from the spawn
  const out = [];
  let cx = a.x, cy = a.y;
  while (pts.length) {
    let bi = 0, bd = 1e18;
    for (let i = 0; i < pts.length; i++) { const d = dist2(cx, cy, pts[i][0], pts[i][1]); if (d < bd) { bd = d; bi = i; } }
    const p = pts.splice(bi, 1)[0];
    out.push(p); cx = p[0]; cy = p[1];
  }
  return out;
}

/** Facing for a post: a doorway in sight some tiles off, else the open. */
function watchDir(raid, S, b, x, y) {
  let best = 0, ang = 0;
  for (const g of S.gaps) {
    const d = Math.sqrt(dist2(x, y, g.x, g.y)) / T;
    if (d < 2 || d > 9) continue;
    const sc = (Math.abs(((g.x - x) * g.ux + (g.y - y) * g.uy)) / (d * T)) * (d > 4 ? 1.2 : 1) + raid.rng() * 0.2;   // looks through it, not along the wall
    if (sc > best && raid.map.raySight(x, y, g.x, g.y)) { best = sc; ang = Math.atan2(g.y - y, g.x - x); }
  }
  return best > 0.6 ? ang : openDir(raid, b, x, y);
}

/** Facing for a post: the direction with the longest free sightline (ties: away from the zone centre). */
function openDir(raid, b, x, y) {
  const map = raid.map;
  const r = b.rect;
  const zx = (r[0] + r[2] / 2) * T, zy = (r[1] + r[3] / 2) * T;
  let best = 0, bestS = -1;
  for (let k = 0; k < 8; k++) {
    const ang = k * Math.PI / 4;
    const c = Math.cos(ang), s = Math.sin(ang);
    let free = 0;
    for (let d = 16; d <= 14 * T; d += 16) {
      if (map.blocksSight(Math.floor((x + c * d) / T), Math.floor((y + s * d) / T))) break;
      free = d;
    }
    const out = (c * (x - zx) + s * (y - zy)) / (Math.hypot(x - zx, y - zy) || 1);
    const sc = free + out * 24 + raid.rng() * 8;
    if (sc > bestS) { bestS = sc; best = ang; }
  }
  return best;
}

/** Boss: holds near its spawn, strolling between nearby points with long pauses. */
function patrolBoss(raid, S, a, b, dt) {
  a.speedMul = b.P.speed * 0.6;
  if (b.waitT > 0) {
    b.waitT -= dt;
    hold(raid, a, b, dt);
    lookAround(raid, a, b, dt, b.baseA, 70 * DEG);
    return;
  }
  if (!b.hasGoal) {
    const hx = Math.floor(b.home[0] / T), hy = Math.floor(b.home[1] / T);
    if (!pickPoint(raid, S, a, b, hx - 4, hy - 4, 9, 9, 2)) {
      // cramped spot: try again shortly before falling back to the spawn point
      if (++b.rivalFail < 4) { b.waitT = 0.5; return; }
      b.goalX = b.home[0]; b.goalY = b.home[1];
    }
    b.rivalFail = 0;
    b.hasGoal = true; navReset(b);
  }
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 12);
  faceMove(a, b, dt);
  if (a.speed > 20) b.heading = Math.atan2(a.vy, a.vx);
  if (st === NAV_DONE || st === NAV_FAIL) { b.hasGoal = false; b.waitT = st === NAV_FAIL ? raid.rng.range(0.5, 1.5) : raid.rng.range(5, 10); b.lookT = 0; b.baseA = a.face; }
}

/** Guards: keep formation slots around the boss (≈2–3 tiles), facing outward. */
function patrolGuard(raid, S, a, b, dt) {
  const L = b.leader;
  if (!L || L.dead) { becomeWarden(raid, S, a, b); return; }
  if (!guardSlot(raid, S, a, b, L)) { hold(raid, a, b, dt); return; }
  const d2g = dist2(a.x, a.y, b.goalX, b.goalY);
  if (d2g > (b.navState === NAV_DONE ? CLOSE * CLOSE : 14 * 14)) {
    if (b.navState === NAV_DONE) navReset(b);
    const st = navTo(raid, S, a, b, b.goalX, b.goalY, d2g > 36 * T * T && !b.tired ? 'sprint' : 'walk', dt, 10);
    faceMove(a, b, dt);
    if (st === NAV_FAIL) { b.slotJ = raid.rng.range(-0.8, 0.8); }
    return;
  }
  hold(raid, a, b, dt);
  const out = Math.atan2(a.y - L.y, a.x - L.x);
  lookAround(raid, a, b, dt, out, 40 * DEG);
  // don't freeze in one spot for long: every 6–9 s shift to another spot of the slot (≥ 1.3 tiles away)
  if (raid.t >= b.anchorT) {
    b.anchorT = raid.t + raid.rng.range(6, 9);
    const head = L.brain ? L.brain.heading : L.face, k = b.slot % SLOT_A.length;
    for (let i = 0; i < 12; i++) {
      const j = raid.rng.range(-0.8, 0.8) * (i < 4 ? 1 : i < 8 ? 2 : 4), dd = raid.rng.range(-0.5, 1.0);
      const x = L.x + Math.cos(head + SLOT_A[k] + j) * (SLOT_D[k] + dd) * T, y = L.y + Math.sin(head + SLOT_A[k] + j) * (SLOT_D[k] + dd) * T;
      // the spot guardSlot() will actually use (snapped, in the leader's sight) must be ≥ 1.3 tiles away
      if (!snapReach(raid, S, a, x, y, 2) || dist2(SX, SY, a.x, a.y) < 1.3 * 1.3 * T * T || !raid.los(L.x, L.y, SX, SY)) continue;
      b.slotJ = j; b.slotD = dd; b.goalX = SX; b.goalY = SY; navReset(b);
      break;
    }
  }
}

/** Compute the guard's formation slot into goalX/goalY (returns false when nothing walkable is near). */
function guardSlot(raid, S, a, b, L) {
  const lb = L.brain;
  const head = lb ? lb.heading : L.face;
  const k = b.slot % SLOT_A.length;
  const ang = head + SLOT_A[k] + b.slotJ;
  const d = (SLOT_D[k] + b.slotD) * T;
  const x = L.x + Math.cos(ang) * d, y = L.y + Math.sin(ang) * d;
  if (snapReach(raid, S, a, x, y, 2) && raid.los(L.x, L.y, SX, SY)) {
    if (dist2(SX, SY, b.goalX, b.goalY) > 1.2 * 1.2 * T * T) { b.goalX = SX; b.goalY = SY; navReset(b); }
    return true;
  }
  if (dist2(L.x, L.y, b.goalX, b.goalY) > 4 * 4 * T * T) { b.goalX = L.x; b.goalY = L.y; navReset(b); }
  return true;
}

function becomeWarden(raid, S, a, b) {
  b.kind = 'warden'; b.P = KIND.warden; b.leader = null; b.role = 'patrol';
  a.accMul = b.P.acc;
  b.home = [a.x, a.y];
  b.pts = makeLoop(raid, S, a, b);
  setState(raid, a, b, 'patrol');
}

/** Rivals: roam between (preferably high-tier) zones, rummage through containers, extract after ~4–5.5 min. */
function patrolRival(raid, S, a, b, dt) {
  if (b.rphase !== 'extract' && b.rphase !== 'leaving' && b.rphase !== 'watch' && raid.t >= b.leaveAt) {
    b.rphase = 'extract'; b.ex = null; b.hasGoal = false; navReset(b);
    if (!b.watched) { b.watched = true; if (raid.rng() < EXIT_WATCH && a.hp > a.maxHp * 0.6 && watchSpot(raid, S, a, b)) b.rphase = 'watch'; }
  }
  switch (b.rphase) {
    case 'watch': rivalWatch(raid, S, a, b, dt); return;
    case 'extract': rivalExtract(raid, S, a, b, dt); return;
    case 'leaving': rivalLeaving(raid, S, a, b, dt); return;
    case 'loot': {
      hold(raid, a, b, dt);
      const c = b.cont;
      if (c) a.faceTowards(Math.atan2(c.y - a.y, c.x - a.x), dt, b.P.lookTurn);
      rummage(raid, a);
      if (raid.t >= b.lootEnd) {
        if (c && (c.kind === 'supply' || c.loot)) pocketBest(raid, a, c);
        b.rphase = 'roam'; b.cont = null; b.hasGoal = false; navReset(b);
      }
      return;
    }
    default: break;
  }
  // roam: next container in the current zone, else pick a new zone
  if (b.waitT > 0) { b.waitT -= dt; hold(raid, a, b, dt); lookAround(raid, a, b, dt, b.baseA, 100 * DEG); return; }
  if (!b.hasGoal) {
    if (!b.rzone || b.lootN >= 3 || !rivalPickContainer(raid, S, a, b)) {
      rivalPickZone(raid, S, a, b);
      if (!rivalPickContainer(raid, S, a, b)) {
        const r = b.rzone ? b.rzone.rect : b.rect;
        if (!pickPoint(raid, S, a, b, r[0], r[1], r[2], r[3], 4) || pastEntry(raid, a, b, b.goalX, b.goalY)) { hold(raid, a, b, dt); return; }
        b.cont = null;
      }
    }
    b.hasGoal = true; navReset(b);
  }
  const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 12);
  scanMove(raid, S, a, b, dt);
  if (pastEntry(raid, a, b)) { b.hasGoal = false; b.cont = b.rzone = null; b.waitT = raid.rng.range(0.5, 1); b.baseA = a.face; b.hemmed++; return; }
  if (st === NAV_DONE) {
    b.hasGoal = false;
    if (b.cont) {
      S.looted.add(b.cont);
      const supply = b.cont.kind === 'supply';
      if (supply && !b.cont.opened) { b.cont.opened = true; emit('open', { c: b.cont }); }
      b.rphase = 'loot'; b.lootEnd = raid.t + raid.rng.range(...(supply ? SUPPLY.rummage : LOOT_TIME)); b.lootNoiseT = raid.t + 0.4; b.lootN++;
    }
  } else if (st === NAV_FAIL) {
    if (b.cont) S.looted.add(b.cont);
    b.hasGoal = false; b.cont = null; b.rivalFail++;
    if (b.rivalFail > 3) { b.rzone = null; b.rivalFail = 0; }
  }
}

/** What there is to hear of him while he goes through a box. */
export function rummage(raid, a) {
  const b = a.brain;
  if (raid.t >= b.lootNoiseT) { b.lootNoiseT = raid.t + raid.rng.range(1, 1.6); raid.emitNoise(a.x, a.y, NOISE.search || 110, 'loot', a); }
}

/** Rivals only pretend to empty ordinary containers. From the supply crate and from the dead they really carry off the best piece. */
export function pocketBest(raid, a, c) {
  const items = (c.grid || c.loot).items;
  if (!items.length || searched(raid, c)) return;
  let k = 0;
  for (let i = 1; i < items.length; i++) if (itemValue(items[i].it) > itemValue(items[k].it)) k = i;
  a.inv.carry.push(items.splice(k, 1)[0].it);   // it is on the corpse if somebody stops them
  if (c.grid) c.total = items.length;
  emit('pocket', { a, c });
}

function rivalPickZone(raid, S, a, b) {
  const zs = raid.map.zones;
  // the guarded core draws them too, but later: whoever goes there first meets everybody who lives there
  const wide = !!raid.map.def.core;   // there the next districts come first, or he would cross the whole map every time
  const far = (z) => (wide ? (1 + Math.hypot((z.rect[0] + z.rect[2] / 2) * T - a.x, (z.rect[1] + z.rect[3] / 2) * T - a.y) / (40 * T)) ** 2 : 1);
  const w = (z) => (z === b.rzone ? 0 : (z.tier || 1) >= 3 && raid.t < RIVAL_CORE ? 1 : (z.tier || 1) * (z.tier || 1)) / far(z);
  let total = 0;
  for (const z of zs) total += w(z);
  let r = raid.rng() * total;
  for (const z of zs) {
    if (z === b.rzone) continue;
    r -= w(z);
    if (r <= 0) { b.rzone = z; b.lootN = 0; return; }
  }
  b.rzone = zs.length ? zs[0] : null; b.lootN = 0;
}

function rivalPickContainer(raid, S, a, b) {
  const sd = raid.supplyDrop;
  if (sd?.active && sd.called.has(a) && !S.looted.has(sd.container) && snapReach(raid, S, a, sd.x, sd.y, 2)) {
    b.cont = sd.container; b.goalX = SX; b.goalY = SY;   // called to the supply crate: also after being held up on the way
    return true;
  }
  for (const o of raid.actors) {                          // somebody lies about near by, and nobody has been through his pockets
    if (!o.dead || o === a || !o.loot || !o.loot.items.length || o.deathT < 5 || S.looted.has(o) || dist2(a.x, a.y, o.x, o.y) > 196 * T * T) continue;
    if (pastEntry(raid, a, b, o.x, o.y) || !snapReach(raid, S, a, o.x, o.y, 1)) continue;
    b.cont = o; b.goalX = SX; b.goalY = SY;
    return true;
  }
  const z = b.rzone;
  if (!z) return false;
  const [rx, ry, rw, rh] = z.rect;
  const myC = compAt(S, a.x, a.y);
  let best = null, bd = 1e18, bx = 0, by = 0;
  for (const c of raid.containers) {
    if (S.looted.has(c) || (c.door && !c.door.open) || (c.lock && !c.lock.open) || c.tx < rx || c.ty < ry || c.tx >= rx + rw || c.ty >= ry + rh || pastEntry(raid, a, b, c.x, c.y)) continue;
    const d = dist2(a.x, a.y, c.x, c.y);
    if (d >= bd || d < 2 * T * T) continue;
    // a walkable tile next to the container
    let fx = -1, fy = -1;
    for (let k = 0; k < 4 && fx < 0; k++) {
      const nx = c.tx + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = c.ty + (k === 2 ? 1 : k === 3 ? -1 : 0);
      if (raid.map.walkable(nx, ny) && S.comp[ny * S.w + nx] === myC) { fx = nx; fy = ny; }
    }
    if (fx < 0) continue;
    best = c; bd = d; bx = fx * T + HT; by = fy * T + HT;
  }
  if (!best) return false;
  b.cont = best; b.goalX = bx; b.goalY = by;
  return true;
}

const EXIT_WATCH = 0.4;               // share of rivals who wait for somebody with a full bag before they leave themselves

/** A place with something to lean on, 6 to 10 tiles from the nearest open exit and in sight of it → b.goalX/goalY, b.postA. */
function watchSpot(raid, S, a, b) {
  const map = raid.map, myC = compAt(S, a.x, a.y);
  let ex = null, bd = 1e18, best = -1e9;
  for (const e of raid.extracts) {
    if (!e.open || (e.kind !== 'always' && e.kind !== 'chance')) continue;
    const d = dist2(a.x, a.y, e.x + e.w / 2, e.y + e.h / 2);
    if (d < bd) { bd = d; ex = e; }
  }
  if (!ex) return false;
  const x = ex.x + ex.w / 2, y = ex.y + ex.h / 2;
  for (let i = 0; i < 40; i++) {
    const ang = raid.rng() * Math.PI * 2, r = raid.rng.range(6, 10) * T, tx = Math.floor((x + Math.cos(ang) * r) / T), ty = Math.floor((y + Math.sin(ang) * r) / T);
    if (tx < 1 || ty < 1 || tx >= S.w - 1 || ty >= S.h - 1 || S.comp[ty * S.w + tx] !== myC) continue;
    const wx = tx * T + HT, wy = ty * T + HT;
    if (!map.raySight(wx, wy, x, y)) continue;
    let walls = 0;
    for (let k = 0; k < 8; k++) if (map.blocksMove(tx + NB8X[k], ty + NB8Y[k])) walls++;
    const sc = Math.min(walls, 4) + raid.rng();
    if (sc > best) { best = sc; b.goalX = wx; b.goalY = wy; b.postA = Math.atan2(y - wy, x - wx); }
  }
  return best > 1;
}

/** Lies in wait at an exit for a minute or so. He is not made of stone: every now and then a step can be heard. */
function rivalWatch(raid, S, a, b, dt) {
  if (!b.hasGoal) {
    const st = navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 10);
    scanMove(raid, S, a, b, dt);
    if (st === NAV_FAIL) b.rphase = 'extract';
    if (st === NAV_DONE) { b.hasGoal = true; b.exitT = raid.t + raid.rng.range(50, 90); b.lookT = 0; b.anchorT = raid.t + raid.rng.range(7, 12); }
    return;
  }
  hold(raid, a, b, dt);
  lookAround(raid, a, b, dt, b.postA, 40 * DEG);
  if (raid.t >= b.anchorT) { b.anchorT = raid.t + raid.rng.range(7, 13); stepCue(raid, a); }
  if (raid.t >= b.exitT || raid.timeLeft < 60) { b.rphase = 'extract'; b.ex = null; b.hasGoal = false; navReset(b); }
}

/** He shifts his weight. */
export function stepCue(raid, a) {
  raid.emitNoise(a.x, a.y, NOISE.step.walk, 'step', a);
  emit('step', { a, x: a.x, y: a.y, surface: raid.map.surfaceAt(a.x, a.y), mode: 'sneak' });
}

function rivalExtract(raid, S, a, b, dt) {
  if (!b.ex) {
    let best = null, bd = 1e18;
    const myC = compAt(S, a.x, a.y);
    for (const ex of raid.extracts) {
      if (!ex.open || (ex.kind !== 'always' && ex.kind !== 'chance')) continue;
      if (!snapReach(raid, S, a, ex.x + ex.w / 2, ex.y + ex.h / 2, 3) || compAt(S, SX, SY) !== myC) continue;
      const d = dist2(a.x, a.y, SX, SY);
      if (d < bd) { bd = d; best = ex; b.goalX = SX; b.goalY = SY; }
    }
    if (!best) { b.leaveAt = raid.t + 30; b.rphase = 'roam'; b.hasGoal = false; return; }
    b.ex = best; navReset(b);
  }
  const ex = b.ex;
  const inside = a.x >= ex.x && a.x <= ex.x + ex.w && a.y >= ex.y && a.y <= ex.y + ex.h;
  const st = inside ? NAV_DONE : navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 10);
  if (st === NAV_DONE) { b.rphase = 'leaving'; b.exitT = raid.t + raid.rng.range(4, 6); b.lookT = 0; b.baseA = a.face; hold(raid, a, b, dt); return; }
  faceMove(a, b, dt);
  if (st === NAV_FAIL) { b.ex = null; b.leaveAt = raid.t + 20; b.rphase = 'roam'; b.hasGoal = false; }
}

function rivalLeaving(raid, S, a, b, dt) {
  hold(raid, a, b, dt);
  lookAround(raid, a, b, dt, b.baseA, 120 * DEG);
  // quietly leave, preferably while nobody is looking
  if (raid.t < b.exitT || (raid.t < b.exitT + 10 && watched(raid, a))) return;
  a.dead = true; a.left = true; a.loot = null;
  a.vx = 0; a.vy = 0; a.alert = 0; a.reload = null;
  b.state = 'patrol';
  AI_DEBUG.left++;
}

// ───────────────────────────────────────────────────── combat ────────────────────────────────────────────────────

function stCombat(raid, S, a, b, dt) {
  const P = b.P;
  let tgt = b.tgt;
  if (!tgt || !counts(tgt)) {
    if (b.seen && !b.seen.dead) { retarget(raid, a, b, b.seen); tgt = b.tgt; }
    else { a.alert = 0.6; enterSearch(raid, a, b, b.lkx, b.lky); return; }
  }
  // sight bookkeeping (b.tVis comes from the perception cache) and aim settle: it grows with continuous sight of
  // the target (slower against a moving target and for one-/two-hit weapons) and drains while the target is hidden
  // (the aim stays on the spot where the target vanished for HOLD_T: whoever looks out of the same corner again soon looks
  // into a settled gun, whoever comes out more than HELD px farther on is walked in on again)
  let mv = 0;
  const sk = skillVs(raid, b, tgt);
  lethality(a, b);
  if (b.cs !== CS_COVER) b.hiding = false;     // left cover while hiding: lostT must run again
  if (b.tVis) {
    b.lostT = 0; b.unseenT = 0;
    mv = Math.sqrt(tgt.vx * tgt.vx + tgt.vy * tgt.vy) / PLAYER.speed.sprint;
    if (mv > 1.2) mv = 1.2;
    // (the walk-in is a courtesy to the player: other AI are walked in on faster)
    b.settle = Math.min(tgt.kind === 'player' ? OPEN + (1 - OPEN) * Math.min(1, underFire(raid, fightOf(S, tgt)) * sk * sk / OPEN_T) : 1, b.settle + steadier(b, tgt, mv, sk, dt));
  } else {
    if (!b.hiding) b.lostT += dt;
    b.unseenT += dt;
    if (b.unseenT > HOLD_T) b.settle = Math.max(0, b.settle - dt * 0.45);
  }
  const u = 1 - b.settle;
  let am = P.acc * (1 + 0.8 * u * u) * (1 + 0.35 * mv) / (sk * edge(raid, b, tgt));    // unsettled / moving target: wider spread
  if (b.tVis) {
    if (tgt.sneaking) am *= 1.15;                                 // crouched: a smaller target
    const far = (b.tD - 9 * T) / (14 * T);
    if (far > 0) am *= 1 + 0.6 * (far < 1 ? far : 1);             // long range
  }
  a.accMul = am;
  if (b.reactT > 0) b.reactT -= dt;
  // fights between AI that go nowhere (nobody can shoot: low cover, angles) are broken off, and a rival whose time
  // is up breaks contact with other AI soon to head for the exit
  if (tgt.kind !== 'player' && b.cs !== CS_FLEE && (raid.t - b.shotT > 12
      || (b.kind === 'rival' && raid.t >= b.leaveAt && (b.unseenT > 1.2 || raid.t - b.engageT > 15)))) {
    a.alert = 0.5; enterReturn(raid, a, b); return;
  }
  if (a.heal && b.tVis) a.cancelHeal();
  if (b.radioT > 0) { b.radioT -= dt; if (b.radioT <= 0) helpComes(raid, S, a, b); } else if (!b.called && raid.t > b.callAt) callHelp(raid, S, a, b);
  // (smoke hides him: they do not walk into it but wait for it to thin out; a marksman keeps watching the place)
  if (b.lostT > P.lostMax + (b.fogged ? 3.5 : 0) + (b.going ? 2 : 0) + (b.long ? 2.5 : 0) && b.cs !== CS_FLEE && b.cs !== CS_FLANK && !a.heal) {
    // lost: sweep the last known position (extrapolated a little along its last motion)
    const ex = b.lkx + clampAbs(b.lvx * 0.7, 2.5 * T), ey = b.lky + clampAbs(b.lvy * 0.7, 2.5 * T);
    enterSearch(raid, a, b, ex, ey);
    return;
  }
  // tactics (movement), then aim, then fire
  if (b.throws && raid.t > b.throwT) considerThrow(raid, a, b);
  b.decT -= dt;
  if (b.decT <= 0 || b.cs === CS_NONE) { b.decT = raid.rng.range(0.3, 0.55); decide(raid, S, a, b); }
  tactic(raid, S, a, b, dt);
  if (a.dead || b.state !== 'combat') return;
  aim(raid, a, b, dt);
  shoot(raid, S, a, b, dt);
}

function clampAbs(v, m) { return v > m ? m : v < -m ? -m : v; }

/**
 * Ours who fight the same target near by: b.mates; b.rank: how many of them stand before us in the row (whoever has just gone round
 * goes to its front, the last in the row goes next); b.going: one of them is on his way.
 */
function countMates(raid, a, b) {
  b.mates = b.rank = 0; b.going = false; b.lastGo = b.flankT;
  const acts = raid.actors;
  for (let i = 0; i < acts.length; i++) {
    const o = acts[i], ob = o.brain;
    if (o === a || o.dead || !ob || ob.state !== 'combat' || ob.tgt !== b.tgt || raid.hostile(a, o) || dist2(a.x, a.y, o.x, o.y) > 196 * T * T) continue;
    b.mates++;
    if (ob.cs === CS_FLANK) b.going = true;
    if (ob.flankT > b.lastGo) b.lastGo = ob.flankT;
    if (ob.flankT > b.flankT || (ob.flankT === b.flankT && (ob.engageT < b.engageT || (ob.engageT === b.engageT && o.id < a.id)))) b.rank++;
  }
}

/** One more of the squad lies on the ground: some lose their nerve. */
function shaken(raid, b) {
  if (!b.sq) return false;
  let n = 0;
  for (const o of b.sq.list) if (o.dead) n++;
  if (n <= b.fallen) return false;
  b.fallen = n;
  return raid.rng() < 0.35;
}

/** Choose the combat sub-state (runs every ~0.3–0.55 s). */
function decide(raid, S, a, b) {
  const P = b.P;
  const tgt = b.tgt;
  const wd = a.weaponDef(), cls = wd ? wd.wclass : '';
  const wc = WC[cls] || WC.pistol;
  const maxR = maxRange(a, wd);
  const d = Math.sqrt(dist2(a.x, a.y, b.lkx, b.lky));
  b.tD = b.tVis ? Math.sqrt(dist2(a.x, a.y, tgt.x, tgt.y)) : d;
  b.long = cls === 'dmr' || cls === 'sniper';
  b.fogged = !b.tVis && raid.clouds.length > 0 && raid.map.raySight(a.x, a.y, b.lkx, b.lky) && !raid.los(a.x, a.y, b.lkx, b.lky);
  if (!wd) { startFlee(raid, S, a, b); return; }
  // strays bolt when badly hurt or when one of theirs falls (once in a while); rivals break off in time, behind smoke if they have it
  if (raid.t - b.fledT > 25 && b.cs !== CS_FLEE) {
    if (P.flee > 0 && (a.hp < a.maxHp * P.flee || shaken(raid, b))) { startFlee(raid, S, a, b); return; }
    if (b.kind === 'rival' && (a.hp < a.maxHp * 0.45 || (b.foes > 1 && a.hp < a.maxHp * 0.8))) {
      popSmoke(raid, a, b);
      startFlee(raid, S, a, b);
      if (a.hp < a.maxHp * 0.45) b.leaveAt = Math.min(b.leaveAt, raid.t + 45);
      return;
    }
  }
  if (b.cs === CS_FLEE) return;
  if (a.heal) { if (b.cs !== CS_COVER) b.cs = CS_HOLD; return; }
  countMates(raid, a, b);
  if (b.cs === CS_FLANK) return;
  // boss: slow, relentless advance; with a machine gun he first pins the runner down. One who holds his ground (map.boss.holds) lets the runner come
  if (b.kind === 'boss') {
    const holds = a.info?.post ? WATCH[a.info.post.id].holds : raid.map.def.boss?.holds, near = (holds ? 14 : cls === 'lmg' ? 10 : cls === 'shotgun' ? 4 : 7) * T;
    if (b.tVis ? d > near || d > maxR * 0.9 : (cls !== 'lmg' && !holds) || b.unseenT > (holds ? 8 : 3.5)) setAdvance(raid, S, a, b);
    else b.cs = CS_HOLD;
    return;
  }
  // his throw has gone off: now is the time to come
  if (raid.t > b.pushFrom && raid.t < b.pushT && !b.tVis && !a.reload) { setAdvance(raid, S, a, b); return; }
  // guards fan out to the boss's sides; one of them goes round when the runner stays behind something
  if (b.kind === 'guard' && b.leader && !b.leader.dead) {
    if (b.tVis && d > maxR) { setAdvance(raid, S, a, b); return; }
    if (b.slot % 3 === 1 && !b.tVis && b.unseenT > 1.2 && !b.going && raid.t - b.flankT > 9 && !b.long && startFlank(raid, S, a, b)) return;
    b.cs = CS_SPREAD;
    return;
  }
  // out of reach (shotguns, far targets) or lost for a moment: close in
  const gone = !b.tVis && b.lostT > 0.7 && b.kind !== 'warden' && !b.fogged && !b.long && !b.going;
  if (b.tVis ? d > maxR * 0.95 : gone) { setAdvance(raid, S, a, b); return; }
  if (b.tVis && ((cls === 'shotgun' && d > 6 * T) || (cls === 'smg' && d > 11 * T && b.mates > 0))) { setAdvance(raid, S, a, b); return; }
  // our shots only hit cover: find a spot with a clear line of fire (an angle around the cover)
  if (b.cs === CS_REPOS) return;
  if (b.tVis && b.blockT > 1.0 && raid.t - b.reposT > 2.5 && S.covers > 0) {
    S.covers--;
    b.reposT = raid.t;
    if (findFireSpot(raid, S, a, b)) { b.cs = CS_REPOS; b.covType = COV_NONE; navReset(b); return; }
    if (b.kind === 'stray' || b.kind === 'rival') { setAdvance(raid, S, a, b); return; }
  }
  // two or more: one keeps the runner busy, another goes round; then they change roles
  if (P.flank && b.rank > 0 && !b.going && raid.t - b.lastGo > 2.5 && (b.tVis || raid.t - b.lkT < 7) && !a.reload && cls !== 'lmg' && !b.long
    && startFlank(raid, S, a, b)) return;
  // too close for comfort with a long gun: back off
  if (b.tVis && d < wc.min * T && cls !== 'shotgun' && b.kind !== 'stray') {
    if (setBack(raid, a, b)) return;
  }
  // cover: wardens and rivals always look for it (an empty magazine makes it urgent), strays sometimes
  if (P.coverP >= 1 || b.cs === CS_COVER || raid.rng() < P.coverP * 0.25) {
    if (b.covType !== COV_NONE && !coverValid(raid, a, b)) b.covType = COV_NONE;
    if (b.covType === COV_NONE && raid.t - b.covT > (a.reload ? 0.6 : 1.5) && S.covers > 0) {
      S.covers--;
      b.covT = raid.t;
      findCover(raid, S, a, b);
    }
    if (b.covType !== COV_NONE) { if (b.cs !== CS_COVER) { b.cs = CS_COVER; b.cph = 0; navReset(b); } return; }
  }
  if (b.kind === 'warden' && !b.tVis) { b.cs = CS_HOLD; return; }
  if (b.cs !== CS_STRAFE) { b.cs = CS_STRAFE; b.strafeT = 0; }
}

function maxRange(a, wd) {
  if (!wd) return 0;
  const wc = WC[wd.wclass] || WC.pistol;
  return Math.min(wc.max * T, (wd.range || 600) * 0.92);
}

function setAdvance(raid, S, a, b) {
  let gx = b.tVis ? b.tgt.x : b.lkx, gy = b.tVis ? b.tgt.y : b.lky;
  if (!canGo(b, gx, gy)) {
    // leashed: only as far as the leash allows (toward the target)
    const hx = b.home[0], hy = b.home[1];
    const L = b.P.leash * T * 0.9;
    const dx = gx - hx, dy = gy - hy, dd = Math.hypot(dx, dy) || 1;
    gx = hx + dx / dd * L; gy = hy + dy / dd * L;
    if (dist2(a.x, a.y, gx, gy) < T * T) { b.cs = CS_HOLD; return; }
  }
  if (b.cs !== CS_ADVANCE || dist2(gx, gy, b.advX, b.advY) > REPATH2) { b.advX = gx; b.advY = gy; }
  b.cs = CS_ADVANCE;
}

function setBack(raid, a, b) {
  const dx = a.x - b.tgt.x, dy = a.y - b.tgt.y, d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  if (!freeDir(raid, a, ux, uy, 40)) return false;
  b.cs = CS_BACK; b.strafeT = raid.rng.range(0.5, 0.9);
  return true;
}

/** A place at the runner's side, from where he can be seen (from the last place he was seen in) → CS_FLANK. */
function startFlank(raid, S, a, b) {
  const tx = b.tVis ? b.tgt.x : b.lkx, ty = b.tVis ? b.tgt.y : b.lky;
  const vx = a.x - tx, vy = a.y - ty, d = Math.hypot(vx, vy) || 1;
  const wd = a.weaponDef(), rad = wd && wd.wclass === 'shotgun' ? 4 * T : Math.max(5 * T, Math.min(9 * T, d));
  const base = Math.atan2(vy, vx);
  const side = raid.rng() < 0.5 ? 1 : -1;
  for (let k = 0; k < 6; k++) {
    const ang = base + (k & 1 ? -side : side) * (75 + (k >> 1) * 20 - (k > 3 ? 60 : 0)) * DEG;
    const x = tx + Math.cos(ang) * rad, y = ty + Math.sin(ang) * rad;
    if (!canGo(b, x, y) || !snapReach(raid, S, a, x, y, 3)) continue;
    if (!raid.map.raySight(SX, SY, tx, ty)) continue;
    b.flankX = SX; b.flankY = SY; b.cs = CS_FLANK; b.flankEnd = raid.t + 10;
    navReset(b);
    return true;
  }
  b.flankT = raid.t;
  return false;
}

/** Away from the runner, best to where he cannot look. */
function startFlee(raid, S, a, b) {
  const tx = b.tVis && b.tgt ? b.tgt.x : b.lkx, ty = b.tVis && b.tgt ? b.tgt.y : b.lky;
  const base = Math.atan2(a.y - ty, a.x - tx);
  let best = -1e9;
  for (let k = 0; k < 9; k++) {
    const off = k === 0 ? 0 : (k & 1 ? 1 : -1) * ((k + 1) >> 1) * 32 * DEG, r = (k % 3 === 2 ? 8 : 12) * T;
    if (!snapReach(raid, S, a, a.x + Math.cos(base + off) * r, a.y + Math.sin(base + off) * r, 3)) continue;
    const sc = Math.sqrt(dist2(tx, ty, SX, SY)) / T - Math.abs(off) * 2 + (raid.map.raySight(tx, ty, SX, SY) ? 0 : 6);
    if (sc > best) { best = sc; b.fleeX = SX; b.fleeY = SY; }
  }
  b.fledT = raid.t;
  if (best > -1e9) { b.cs = CS_FLEE; navReset(b); } else b.cs = CS_STRAFE;   // cornered: fights on
}

/** Per-frame movement for the current combat sub-state. */
function tactic(raid, S, a, b, dt) {
  const P = b.P;
  const tgt = b.tgt;
  if (a.heal && b.cs !== CS_COVER) { hold(raid, a, b, dt); return; }
  switch (b.cs) {
    case CS_FLEE: {
      a.speedMul = P.speed;
      const st = navTo(raid, S, a, b, b.fleeX, b.fleeY, b.tired ? 'walk' : 'sprint', dt, 24);
      faceMove(a, b, dt);
      const far = dist2(a.x, a.y, tgt.x, tgt.y) > 16 * 16 * T * T;
      if (st === NAV_DONE || st === NAV_FAIL || (far && !b.tVis)) {
        b.cs = CS_NONE;
        a.alert = 0.6;
        enterReturn(raid, a, b);
      }
      return;
    }
    case CS_FLANK: {
      // at a run while he cannot be seen, or as long as another one keeps the runner's head down (the steps are loud)
      const run = !b.tired && !a.reload && (!b.tVis || (b.mates > 0 && dist2(a.x, a.y, b.flankX, b.flankY) > 16 * T * T));
      const st = navTo(raid, S, a, b, b.flankX, b.flankY, run ? 'sprint' : 'walk', dt, 16);
      if (!b.tVis || run) faceMove(a, b, dt);
      if (st === NAV_DONE || st === NAV_FAIL || raid.t > b.flankEnd) { b.flankT = raid.t; b.cs = CS_NONE; b.decT = 0; }
      return;
    }
    case CS_ADVANCE: {
      a.speedMul = P.speed * (b.kind === 'boss' ? 0.75 : 1);
      const mode = !b.tVis && !b.tired && ((b.kind === 'stray' && b.tD > 6 * T) || (raid.t < b.pushT && b.tD > 4 * T && b.kind !== 'boss')) ? 'sprint' : 'walk';
      const st = navTo(raid, S, a, b, b.advX, b.advY, mode, dt, 20);
      if (!b.tVis && st !== NAV_WAIT) faceMove(a, b, dt);
      if (st === NAV_DONE || st === NAV_FAIL) { b.cs = CS_HOLD; b.decT = 0; }
      else if (b.tVis) {
        const wd = a.weaponDef();
        const stopAt = b.kind === 'boss' ? 7 * T : Math.min(maxRange(a, wd) * 0.85, ((wd && WC[wd.wclass]) || WC.pistol).ideal * T);
        if (b.tD < stopAt) { b.cs = CS_HOLD; b.decT = 0; }
      }
      return;
    }
    case CS_COVER: coverMove(raid, S, a, b, dt); return;
    case CS_REPOS: {
      const st = navTo(raid, S, a, b, b.advX, b.advY, 'walk', dt, 10);
      if (!b.tVis && st !== NAV_WAIT) faceMove(a, b, dt);
      if (st === NAV_DONE || st === NAV_FAIL || (b.tVis && !b.blocked && b.blockT <= 0 && raid.t - b.reposT > 0.6)) {
        b.cs = CS_HOLD; b.decT = raid.rng.range(0.8, 1.4); b.blockT = 0;
      }
      return;
    }
    case CS_SPREAD: {
      const L = b.leader;
      if (!L || L.dead) { b.cs = CS_NONE; return; }
      const tx = b.tVis ? tgt.x : b.lkx, ty = b.tVis ? tgt.y : b.lky;
      const dx = tx - L.x, dy = ty - L.y, dd = Math.hypot(dx, dy) || 1;
      const side = (b.slot % 2 === 0 ? 1 : -1) * (b.slot >= 2 ? 1.6 : 1);
      const gx = L.x - dy / dd * side * 3 * T + dx / dd * 0.5 * T, gy = L.y + dx / dd * side * 3 * T + dy / dd * 0.5 * T;
      if (raid.t - b.covT > 1.2 || b.navState === NAV_IDLE) {
        b.covT = raid.t;
        if (snapReach(raid, S, a, gx, gy, 2)) { if (dist2(SX, SY, b.goalX, b.goalY) > T * T) { b.goalX = SX; b.goalY = SY; navReset(b); } }
        else { b.goalX = a.x; b.goalY = a.y; }
      }
      if (dist2(a.x, a.y, b.goalX, b.goalY) > 12 * 12) navTo(raid, S, a, b, b.goalX, b.goalY, 'walk', dt, 10);
      else hold(raid, a, b, dt);
      return;
    }
    case CS_STRAFE: strafe(raid, a, b, dt); return;
    case CS_BACK: {
      b.strafeT -= dt;
      const dx = a.x - tgt.x, dy = a.y - tgt.y, d = Math.hypot(dx, dy) || 1;
      if (b.strafeT <= 0 || !freeDir(raid, a, dx / d, dy / d, 30)) { b.cs = CS_NONE; hold(raid, a, b, dt); return; }
      move(raid, a, b, dx / d, dy / d, dt, 'walk');
      return;
    }
    default: hold(raid, a, b, dt); return;
  }
}

/** Erratic strafing (strays, rivals without cover): sideways hops with random direction changes. */
function strafe(raid, a, b, dt) {
  const tgt = b.tgt;
  b.strafeT -= dt;
  if (b.strafeT <= 0) {
    const r = raid.rng();
    const go = b.kind === 'warden' ? 0.3 : 0.4;                  // trained men stand still to shoot more often
    b.strafeDir = r < go ? -1 : r < 2 * go || a.reload ? 1 : 0;
    b.strafeT = b.kind === 'stray' ? raid.rng.range(0.4, 1.1) : raid.rng.range(0.7, 1.5);
  }
  if (b.strafeDir === 0) { hold(raid, a, b, dt); return; }
  const tx = b.tVis ? tgt.x : b.lkx, ty = b.tVis ? tgt.y : b.lky;
  const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy) || 1;
  let mx = -dy / d * b.strafeDir, my = dx / d * b.strafeDir;
  // drift toward the preferred distance
  const wd = a.weaponDef();
  const ideal = (((wd && WC[wd.wclass]) || WC.pistol).ideal) * T;
  const radial = d > ideal * 1.3 ? 0.45 : d < ideal * 0.6 ? -0.45 : 0;
  mx += dx / d * radial; my += dy / d * radial;
  const ml = Math.hypot(mx, my) || 1;
  mx /= ml; my /= ml;
  if (!freeDir(raid, a, mx, my, 28)) { b.strafeDir = -b.strafeDir; hold(raid, a, b, dt); return; }
  move(raid, a, b, mx, my, dt, 'walk');
}

/** Is the tile a little ahead in direction (ux, uy) walkable? */
function freeDir(raid, a, ux, uy, dist) {
  const m = raid.map;
  const x = a.x + ux * (dist + a.r), y = a.y + uy * (dist + a.r);
  return m.walkable(Math.floor(x / T), Math.floor(y / T)) && m.walkable(Math.floor((a.x + ux * dist * 0.5) / T), Math.floor((a.y + uy * dist * 0.5) / T));
}

// ── cover

/**
 * Search tiles within 4 tiles for cover against the target's last known position: a walkable tile next to a blocking
 * tile where either low cover ('c', 'v', containers) lies between us and the target (shoot over it), or a wall hides
 * the tile from the target and a neighbouring tile has a line of sight to peek from.
 */
function findCover(raid, S, a, b) {
  AI_DEBUG.covers++;
  const map = raid.map;
  const tx = b.tVis ? b.tgt.x : b.lkx, ty = b.tVis ? b.tgt.y : b.lky;
  const atx = Math.floor(a.x / T), aty = Math.floor(a.y / T);
  const myC = compAt(S, a.x, a.y);
  const wd = a.weaponDef();
  const ideal = (((wd && WC[wd.wclass]) || WC.pistol).ideal) * T;
  const maxR = maxRange(a, wd);
  let best = -1e9, losChecks = 0;
  b.covType = COV_NONE;
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const dd = dx * dx + dy * dy;
      if (dd > 20) continue;
      const cx = atx + dx, cy = aty + dy;
      if (cx < 1 || cy < 1 || cx >= S.w - 1 || cy >= S.h - 1) continue;
      if (S.comp[cy * S.w + cx] !== myC || !map.walkable(cx, cy)) continue;
      const wx = cx * T + HT, wy = cy * T + HT;
      const vx = tx - wx, vy = ty - wy, vd = Math.hypot(vx, vy) || 1;
      if (vd < 3 * T || vd > maxR) continue;
      // blocking neighbours: low cover toward the target? any full blocker?
      let low = false, lowX = 0, lowY = 0, wall = false;
      for (let k = 0; k < 8; k++) {
        const nx = cx + NB8X[k], ny = cy + NB8Y[k];
        if (!map.blocksMove(nx, ny)) continue;
        const bb = map.bulletBlock(nx, ny);
        if (bb === 1) {
          const dot = (NB8X[k] * vx + NB8Y[k] * vy) / (vd * NB8L[k]);
          if (dot > 0.7) { low = true; lowX = nx; lowY = ny; }
        } else if (bb === 2) wall = true;
      }
      if (!low && !wall) continue;
      if (losChecks > 60) break;
      let type = COV_NONE, px = 0, py = 0;
      if (low) { losChecks++; if (raid.los(wx, wy, tx, ty) && !map.rayBullet(wx, wy, tx, ty, wx, wy).hit) type = COV_LOW; }
      if (type === COV_NONE && wall) {
        losChecks++;
        if (!raid.los(tx, ty, wx, wy)) {
          for (let k = 0; k < 8; k++) {
            const nx = cx + NB8X[k], ny = cy + NB8Y[k];
            if (!map.walkable(nx, ny)) continue;
            if (k >= 4 && (!map.walkable(cx + NB8X[k], cy) || !map.walkable(cx, cy + NB8Y[k]))) continue;
            losChecks++;
            const px0 = nx * T + HT, py0 = ny * T + HT;
            if (raid.los(px0, py0, tx, ty) && !map.rayBullet(px0, py0, tx, ty, px0, py0).hit) { type = COV_FULL; px = px0; py = py0; break; }
          }
        }
      }
      if (type === COV_NONE) continue;
      let score = 3 - 0.45 * Math.sqrt(dd) - 0.12 * Math.abs(vd - ideal) / T;
      if (type === COV_LOW) score += 0.3;
      if (coverTaken(raid, a, wx, wy)) score -= 4;
      if (score > best) {
        best = score; b.covType = type; b.covX = wx; b.covY = wy; b.peekX = px; b.peekY = py; b.lowX = lowX; b.lowY = lowY;
      }
    }
  }
  if (b.covType !== COV_NONE) { b.cph = 0; b.cphT = 0; b.hiding = false; }
}

const NB8X = [1, -1, 0, 0, 1, 1, -1, -1];
const NB8Y = [0, 0, 1, -1, 1, -1, 1, -1];
const NB8L = [1, 1, 1, 1, Math.SQRT2, Math.SQRT2, Math.SQRT2, Math.SQRT2];

function coverTaken(raid, a, x, y) {
  const acts = raid.actors;
  for (let i = 0; i < acts.length; i++) {
    const o = acts[i];
    if (o === a || o.dead || o.kind !== 'ai' || !o.brain) continue;
    const ob = o.brain;
    if (ob.state === 'combat' && ob.covType !== COV_NONE && dist2(ob.covX, ob.covY, x, y) < 1.5 * T * T) return true;
    if (dist2(o.x, o.y, x, y) < T * T) return true;
  }
  return false;
}

/** A nearby tile (≤ 5 tiles) with a clear line of sight AND of fire to the target → b.advX/advY. */
function findFireSpot(raid, S, a, b) {
  AI_DEBUG.covers++;
  const map = raid.map;
  const tgt = b.tgt;
  const tx = tgt.x, ty = tgt.y;
  const atx = Math.floor(a.x / T), aty = Math.floor(a.y / T);
  const myC = compAt(S, a.x, a.y);
  const wd = a.weaponDef();
  const ideal = (((wd && WC[wd.wclass]) || WC.pistol).ideal) * T;
  const maxR = maxRange(a, wd);
  let best = -1e9, checks = 0, found = false;
  for (let r = 1; r <= 5 && checks < 48; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const cx = atx + dx, cy = aty + dy;
        if (cx < 0 || cy < 0 || cx >= S.w || cy >= S.h || S.comp[cy * S.w + cx] !== myC) continue;
        const wx = cx * T + HT, wy = cy * T + HT;
        const vd = Math.sqrt(dist2(wx, wy, tx, ty));
        if (vd < 2.5 * T || vd > maxR || !canGo(b, wx, wy)) continue;
        if (checks >= 48) break;
        checks++;
        if (!raid.los(wx, wy, tx, ty) || map.rayBullet(wx, wy, tx, ty, wx, wy).hit) continue;
        const score = -0.6 * r - 0.12 * Math.abs(vd - ideal) / T - (coverTaken(raid, a, wx, wy) ? 3 : 0);
        if (score > best) { best = score; b.advX = wx; b.advY = wy; found = true; }
      }
    }
    if (found && r >= 2) break;
  }
  return found;
}

/** Is the chosen cover still good against the target's current (or last known) position? */
function coverValid(raid, a, b) {
  const tx = b.tVis ? b.tgt.x : b.lkx, ty = b.tVis ? b.tgt.y : b.lky;
  const vx = tx - b.covX, vy = ty - b.covY, vd = Math.hypot(vx, vy) || 1;
  if (vd < 2.5 * T) return false;
  if (b.covType === COV_LOW) {
    const lx = b.lowX * T + HT - b.covX, ly = b.lowY * T + HT - b.covY, ll = Math.hypot(lx, ly) || 1;
    return (lx * vx + ly * vy) / (ll * vd) > 0.6;
  }
  if (raid.los(tx, ty, b.covX, b.covY)) return false;          // the target sees our hiding spot now
  return raid.los(b.peekX, b.peekY, tx, ty);
}

/** Move to cover; low cover: fight from it; full cover: hide, then peek out to shoot, then hide again. */
function coverMove(raid, S, a, b, dt) {
  const tgt = b.tgt;
  if (b.cph === 0) {           // moving to cover
    const far = dist2(a.x, a.y, b.covX, b.covY) > 3 * 3 * T * T;
    const st = navTo(raid, S, a, b, b.covX, b.covY, far && !b.tired && !b.tVis ? b.P.fast : 'walk', dt, 8);
    if (st === NAV_DONE) {
      b.hideT = raid.t;
      b.cph = b.covType === COV_FULL ? 1 : 3;
      b.cphT = raid.t + (b.covType === COV_FULL ? raid.rng.range(0.4, 1.1) : raid.rng.range(2, 4));
      navReset(b);
    } else if (st === NAV_FAIL) { b.covType = COV_NONE; b.cs = CS_NONE; b.decT = 0; }
    return;
  }
  if (b.cph === 3) {           // low cover: stay and fight; re-evaluate now and then
    if (dist2(a.x, a.y, b.covX, b.covY) > 10 * 10) navTo(raid, S, a, b, b.covX, b.covY, 'walk', dt, 6);
    else hold(raid, a, b, dt);
    return;
  }
  if (b.cph === 1) {           // hiding behind full cover
    b.hiding = true;
    if (dist2(a.x, a.y, b.covX, b.covY) > 10 * 10) navTo(raid, S, a, b, b.covX, b.covY, 'walk', dt, 6);
    else hold(raid, a, b, dt);
    const wd = a.weaponDef();
    if (wd && !a.reload && a.ammoInMag() < wd.mag * 0.6) a.startReload(raid);
    if (raid.t >= b.cphT && !a.reload && !a.heal && !(hurtBadly(a, b) && raid.t - b.hideT < 3)) { b.cph = 2; b.cphT = raid.t + raid.rng.range(1.3, 2.4); b.hiding = false; navReset(b); }
    // the hide must not run forever (the target may have moved on)
    if (raid.t - b.lkT > 6 && !a.heal) { b.hiding = false; b.lostT = b.P.lostMax + 9; }
    return;
  }
  // peeking
  b.hiding = false;
  const st = navTo(raid, S, a, b, b.peekX, b.peekY, 'walk', dt, 6);
  if (st === NAV_FAIL) { b.covType = COV_NONE; b.cs = CS_NONE; b.decT = 0; return; }
  const ammoLow = a.ammoInMag() === 0 || a.reload;
  if (raid.t >= b.cphT && (b.burstLeft <= 0 || !b.tVis) || ammoLow) {
    b.cph = 1; b.hideT = raid.t; b.cphT = raid.t + raid.rng.range(0.7, 1.8); navReset(b);
  }
  if (tgt && !b.tVis && raid.t - b.lkT > Math.max(1.2, b.P.sup) && st === NAV_DONE) { b.covType = COV_NONE; b.cs = CS_NONE; b.decT = 0; }
}

// ── aim & fire

/** So many seconds of its way he aims in front of the target. */
const lead = (a, b, wd, tgt) => Math.sqrt(dist2(a.x, a.y, tgt.x, tgt.y)) / ((wd && wd.speed) || 1400) * b.P.lead;

/** Which way a steady hand of his would point at tgt. The shots of an enemy travel as what they are off it: everybody has the target somewhere else. */
export function bearing(a, tgt) {
  const fl = lead(a, a.brain, a.weaponDef(), tgt);
  return Math.atan2(tgt.y + tgt.vy * fl - a.y, tgt.x + tgt.vx * fl - a.x);
}

function aim(raid, a, b, dt) {
  const P = b.P;
  const tgt = b.tgt;
  let ax, ay;
  const wd = a.weaponDef();
  if (b.tVis) {
    const fl = lead(a, b, wd, tgt);
    ax = tgt.x + tgt.vx * fl; ay = tgt.y + tgt.vy * fl;
  } else { ax = b.lkx; ay = b.lky; }
  // small wandering aim error
  b.aimErrT -= dt;
  if (b.aimErrT <= 0) {
    const amp = P.err * DEG * (tgt.kind === 'player' ? 1 : AVA_ERR) + (b.tVis ? 0 : 0.7 * T / Math.max(3 * T, b.tD));   // (over the edge of his cover)
    b.aimErrTo = (raid.rng() * 2 - 1) * amp;
    b.aimErrT = raid.rng.range(0.25, 0.5);
  }
  b.aimErr += (b.aimErrTo - b.aimErr) * Math.min(1, dt * 6);
  const dx = ax - a.x, dy = ay - a.y;
  const brg = Math.atan2(dy, dx);
  let want = brg + b.aimErr;
  // walk-in: unsettled fire passes beside the target by wi × band (band = the target's angular radius + dispersion +
  // wander), so wi ≥ 1 is a clean miss of a still target, and shoot() holds fire while the muzzle is still swinging
  // across it. The offset is capped just outside the band (tracers whiz past); its side trails a moving target and
  // only changes between bursts.
  let wi = P.walk * (1 - b.settle);
  b.missBand = 0;
  if (wi > 0.01 && wd) {
    if (wi > WALK_CAP) wi = WALK_CAP;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    if (b.burstLeft <= 0 && b.tVis) {
      const lat = (tgt.vy * dx - tgt.vx * dy) / d;     // target speed across the line of fire (+ = clockwise)
      if (lat > 40) b.wiSide = -1; else if (lat < -40) b.wiSide = 1;
    }
    const hit = Math.atan2((tgt.r || 12) + 2, d) + dispersion(a, b, wd);
    want += b.wiSide * wi * (hit + P.err * DEG);
    if (wi >= 1) { b.missBand = hit; b.brg = brg; }
  }
  // aiming while moving is not allowed to drag the body around too fast
  a.faceTowards(want, dt, P.aimTurn);
  a.aim = a.face;
  b.aimOff = Math.abs(angleDiff(a.face, want));
}

/** Half-width (rad) of this AI's current shot dispersion, as Actor.tryFire spreads bullets / shotgun pellets. */
function dispersion(a, b, wd) {
  let mf = a.speed / PLAYER.speed.walk;
  if (mf > 1.4) mf = 1.4;
  const s = ((wd.spread || 3) + (wd.moveSpread || 4) * mf + a.bloom) * a.accMul;
  return (b.pel > 1 ? 0.7 * (wd.spread || 6) + 0.25 * s : 0.5 * s) * DEG;
}

/**
 * Aim-time multiplier of the loaded weapon → b.leth (and pellet count → b.pel): rounds that kill in two hits (or one
 * to the head: 7.62, slugs) walk in more slowly; light semi-automatics (aimed shots spaced out anyway) a bit faster.
 */
function lethality(a, b) {
  const wd = a.weaponDef(), w = a.activeWeapon();
  const am = w && w.ld && w.ld.a ? def(w.ld.a) : null;
  b.pel = am && am.pellets > 1 ? am.pellets : 1;
  if (!wd) { b.leth = 1; return; }
  const dmg = (am && am.dmg ? am.dmg : 40) * (wd.dmgMul || 1);
  let l = b.pel > 1 ? 1.05 : dmg > 44 ? Math.pow(dmg / 44, 0.9) : 1;
  if (!wd.auto && dmg < 50) l *= 0.85;        // (not for rounds that kill with one head hit)
  b.leth = l < 0.8 ? 0.8 : l > 1.6 ? 1.6 : l;
}

const LK = { x: 0, y: 0, dead: false };   // scratch: the last known place as a target of lineClear

/**
 * Fire at the place where the runner was seen last: strays out of nerves, soldiers to keep him there while another goes round. Only
 * where the bullets get at least as far as his cover. It is aimed at the place, so whoever has left it is safe.
 */
function suppress(raid, a, b, wd) {
  if (b.tgt.kind !== 'player' || b.pel > 1 || b.hiding || b.radioT > 0 || b.unseenT < 0.1) return false;
  if (b.unseenT > b.P.sup * (wd.wclass === 'lmg' ? 1.8 : 1) * (b.going || b.fogged ? 1.6 : 1) || a.ammoInMag() < wd.mag * 0.25) return false;
  if (raid.t >= b.supChk) {
    b.supChk = raid.t + 0.35;
    const d = Math.sqrt(dist2(a.x, a.y, b.lkx, b.lky));
    b.supOk = false;
    if (d > 2.5 * T && d < maxRange(a, wd)) {
      const h = raid.map.rayBullet(a.x, a.y, b.lkx, b.lky, a.x, a.y);
      LK.x = b.lkx; LK.y = b.lky;
      b.supOk = (!h.hit || dist2(h.x, h.y, b.lkx, b.lky) < 2.6 * T * T) && lineClear(raid, a, LK);
    }
  }
  return b.supOk;
}

/** Rounds of the next burst: short ones far away, long ones face to face (strays lose control), belts are for long ones. */
function burstLen(raid, a, b, wd) {
  if (!wd.auto) return wd.burst;
  let lo = b.P.burst[0], hi = b.P.burst[1];
  if (wd.wclass === 'lmg' || (b.kind === 'boss' && (a.info?.post ? WATCH[a.info.post.id].holds : raid.map.def.boss?.holds))) { lo = 7; hi = 14; } else if (b.tD < 5 * T) { lo += 2; hi += b.kind === 'stray' ? 7 : 4; } else if (b.tD > 13 * T) hi = Math.max(lo, hi - 1);
  return raid.rng.int(lo, hi);
}

function shoot(raid, S, a, b, dt) {
  const tgt = b.tgt;
  if (b.pauseT > 0) b.pauseT -= dt;
  const wd = a.weaponDef();
  if (!wd) return;
  if (a.ammoInMag() === 0) { if (!a.reload && !a.busy()) a.startReload(raid); return; }
  const blind = !b.tVis;
  if (blind && !suppress(raid, a, b, wd)) {
    b.burstLeft = 0;
    // reload during lulls
    if (!a.reload && !a.busy() && a.ammoInMag() < wd.mag * 0.5) a.startReload(raid);
    return;
  }
  if (b.reactT > 0 || b.radioT > 0 || a.busy() || a.sprinting || b.pauseT > 0 || a.pinT > raid.t) return;
  if (b.aimOff > 0.12) return;
  if (!blind) {
    if (b.missBand > 0 && Math.abs(angleDiff(a.face, b.brg)) < b.missBand) return;   // early fire must not cross the target
    const d = Math.sqrt(dist2(a.x, a.y, tgt.x, tgt.y));
    if (d > maxRange(a, wd)) return;
    if (b.cs === CS_COVER && b.cph === 1) return;     // hiding
    // line checks (fresh LOS at the start of a burst / shot, friendly fire every ~0.15 s)
    if (b.burstLeft <= 0) {
      if (!raid.los(a.x, a.y, tgt.x, tgt.y)) return;
      // low cover between us and the target eats every bullet: don't waste the burst, reposition instead
      const hit = raid.map.rayBullet(a.x, a.y, tgt.x, tgt.y, a.x, a.y);
      b.blocked = hit.hit;
      if (b.blocked) { b.blockT += dt + 0.05; return; }
      b.blockT = 0;
    }
    b.ffT -= dt;
    if (b.ffT <= 0) { b.ffT = 0.15; b.ffClear = lineClear(raid, a, tgt); }
    if (!b.ffClear) { if (b.cs === CS_HOLD || b.cs === CS_COVER) { b.cs = CS_STRAFE; b.strafeT = 0; } return; }
    // where the aim goes (body.js rollPart): a steady hand near by finds chest and head, a nervous one anything
    const M = b.P.mark, near = 1.4 - d / (16 * T);
    // (the first hits of a fight mostly find arms and legs: they are the warning, not the end)
    a.mark = M > 0 ? M * b.settle * (near > 1 ? 1 : near < 0.3 ? 0.3 : near) - (tgt.kind === 'player' && b.settle < 0.7 ? 0.8 * (1 - b.settle / 0.7) : 0) : M;
  } else a.mark = -0.3;
  const P = b.P, E = blind ? 1 : edge(raid, b, tgt), sk = skillVs(raid, b, tgt), slow = (blind ? 1.35 : b.long ? 1.4 : b.tD > 13 * T ? 1.25 : 1) / (E * sk);
  if (E > 1) a.mark = a.mark > 0 ? Math.min(1, a.mark * E) : Math.min(0.25, a.mark + 0.35 * (E - 1));
  const f = tgt.kind === 'player' ? fightOf(S, tgt) : null;
  if (f) {
    if (tgt.hurtT > FIGHT_GAP) f.hit0 = raid.t;
    if ((raid.t - f.hit0) * sk * sk < GRACE) a.mark = -1;
  }
  if (wd.auto || wd.burst > 1) {
    if (b.burstLeft <= 0) b.burstLeft = burstLen(raid, a, b, wd);
    if (a.tryFire(raid)) {
      b.burstLeft--; b.shotT = raid.t;
      if (b.burstLeft <= 0) b.pauseT = raid.rng.range(P.burstGap[0], P.burstGap[1]) * slow;
    }
  } else if (a.tryFire(raid)) {
    b.burstLeft = 0; b.shotT = raid.t;
    b.pauseT = raid.rng.range(P.semiGap[0], P.semiGap[1]) * slow;
  }
  if (f && b.shotT === raid.t) { if (raid.t - f.fireT > FIGHT_GAP) f.fire0 = raid.t; f.fireT = raid.t; }
  if (a.ammoInMag() === 0 && !a.busy()) a.startReload(raid);
}

/** No friendly (non-hostile) actor close to the line of fire a → tgt. */
function lineClear(raid, a, tgt) {
  const ax = a.x, ay = a.y, dx = tgt.x - ax, dy = tgt.y - ay;
  const L2 = dx * dx + dy * dy;
  if (L2 < 1) return true;
  const L = Math.sqrt(L2);
  const acts = raid.actors;
  for (let i = 0; i < acts.length; i++) {
    const o = acts[i];
    if (o === a || o === tgt || !counts(o) || raid.hostile(a, o)) continue;
    const ox = o.x - ax, oy = o.y - ay;
    const u = (ox * dx + oy * dy) / L2;
    if (u <= 0 || u >= 1.05) continue;
    const px = ox - dx * u, py = oy - dy * u;
    const rr = o.r + 10 + u * L * 0.07;
    if (px * px + py * py < rr * rr) return false;
  }
  return true;
}

// ─────────────────────────────────────────────────── navigation ──────────────────────────────────────────────────

function navReset(b) {
  b.navState = NAV_IDLE; b.path = null; b.pathN = 0; b.pi = 0; b.unstickT = 0; b.stuckT = 0; b.stuckN = 0;
}

let SX = 0, SY = 0;   // scratch result of snapReach

/** Snap (x, y) to the nearest walkable tile centre (≤ r tiles) in this actor's connected region → SX, SY. */
function snapReach(raid, S, a, x, y, r) {
  const map = raid.map;
  const myC = compAt(S, a.x, a.y);
  const tx = Math.floor(x / T), ty = Math.floor(y / T);
  let bd = 1e18, bx = -1, by = -1;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const nx = tx + dx, ny = ty + dy;
      if (nx < 0 || ny < 0 || nx >= S.w || ny >= S.h) continue;
      const c = S.comp[ny * S.w + nx];
      if (!c || (myC && c !== myC)) continue;
      const cx = nx * T + HT, cy = ny * T + HT;
      const d = (cx - x) * (cx - x) + (cy - y) * (cy - y);
      if (d < bd) { bd = d; bx = cx; by = cy; }
    }
    if (bx >= 0 && dy >= 1 && bd <= (dy * T) * (dy * T)) break;
  }
  if (bx < 0 || !map.walkable(Math.floor(bx / T), Math.floor(by / T))) return false;
  SX = bx; SY = by;
  return true;
}

/** Random reachable point of a tile rect at least minD tiles away → b.goalX/goalY. */
function pickPoint(raid, S, a, b, rx, ry, rw, rh, minD) {
  const myC = compAt(S, a.x, a.y);
  const md2 = minD * minD * T * T;
  for (let i = 0; i < 10; i++) {
    const tx = rx + Math.floor(raid.rng() * rw), ty = ry + Math.floor(raid.rng() * rh);
    if (tx < 0 || ty < 0 || tx >= S.w || ty >= S.h) continue;
    const c = S.comp[ty * S.w + tx];
    if (!c || (myC && c !== myC)) continue;
    const ch = raid.map.charAt(tx, ty);
    if (ch === 'B' || ch === 'P') continue;
    const x = tx * T + HT, y = ty * T + HT;
    if (dist2(x, y, a.x, a.y) < md2) continue;
    b.goalX = x; b.goalY = y;
    return true;
  }
  return false;
}

function requestPath(raid, S, a, b) {
  if (S.paths > 0 && S.queue.length === 0) { runPath(raid, S, a); return; }
  if (!b.queued) { b.queued = true; S.queue.push(a); AI_DEBUG.queued++; }
}

function runPath(raid, S, a) {
  const b = a.brain;
  b.queued = false;
  S.paths--;
  AI_DEBUG.paths++;
  let p = findPath(S.grid, a.x, a.y, b.endX, b.endY, S.path);
  if (p && p.length >= 2) p = smoothPath(S.grid, p, a.r + 1, T, a.x, a.y);
  if (!p || p.length < 2) {
    AI_DEBUG.pathFails++;
    b.navState = NAV_FAIL; b.navCool = raid.t + 0.75; b.path = null; b.pathN = 0;
    return;
  }
  b.path = p; b.pathN = p.length >> 1; b.pi = 0; b.navState = NAV_GO;
  b.chkT = 0; b.chkX = a.x; b.chkY = a.y; b.stuckT = 0;
}

/** Set a new navigation goal: straight line when clear, else a (budgeted) A* request. */
function setGoal(raid, S, a, b, gx, gy) {
  b.navGX = gx; b.navGY = gy;
  b.stuckT = 0; b.chkT = 0; b.chkX = a.x; b.chkY = a.y; b.unstickT = 0;
  const map = raid.map;
  let tx = Math.floor(gx / T), ty = Math.floor(gy / T);
  const myC = compAt(S, a.x, a.y);
  const inMap = tx >= 0 && ty >= 0 && tx < S.w && ty < S.h;
  if (!inMap || !map.walkable(tx, ty) || (myC && S.comp[ty * S.w + tx] !== myC)) {
    if (!snapReach(raid, S, a, gx, gy, 3)) { b.navState = NAV_FAIL; b.navCool = raid.t + 0.5; return; }
    gx = SX; gy = SY;
  }
  b.endX = gx; b.endY = gy;
  if (dist2(a.x, a.y, gx, gy) < DIRECT_MAX2 && lineWalkable(S.grid, a.x, a.y, gx, gy, a.r + 1, T)) {
    b.dbuf[0] = gx; b.dbuf[1] = gy;
    b.path = b.dbuf; b.pathN = 1; b.pi = 0; b.navState = NAV_GO;
    return;
  }
  b.path = null; b.pathN = 0;
  b.navState = NAV_WAIT;
  requestPath(raid, S, a, b);
}

/**
 * Follow a path to (gx, gy). Re-plans when the goal moved > 2 tiles; detects being stuck (no progress for 1.5 s):
 * side-step, re-plan, and after repeated failures report NAV_FAIL so the caller picks something else.
 * @returns NAV_WAIT | NAV_GO | NAV_DONE | NAV_FAIL
 */
function navTo(raid, S, a, b, gx, gy, mode, dt, arrive) {
  if (b.navState === NAV_IDLE) setGoal(raid, S, a, b, gx, gy);
  else if (dist2(gx, gy, b.navGX, b.navGY) > REPATH2 && raid.t >= b.navCool) setGoal(raid, S, a, b, gx, gy);
  const ns = b.navState;
  if (ns === NAV_FAIL || ns === NAV_DONE || ns === NAV_WAIT || ns === NAV_IDLE) { hold(raid, a, b, dt); return ns === NAV_IDLE ? NAV_WAIT : ns; }
  // side-step while un-sticking
  if (b.unstickT > 0) {
    b.unstickT -= dt;
    move(raid, a, b, b.usx, b.usy, dt, 'walk');
    if (b.unstickT <= 0) { const n = b.stuckN; setGoal(raid, S, a, b, b.navGX, b.navGY); b.stuckN = n; }
    return NAV_GO;
  }
  const path = b.path;
  let i = b.pi;
  let wx = path[i * 2], wy = path[i * 2 + 1];
  let dx = wx - a.x, dy = wy - a.y;
  let d = Math.sqrt(dx * dx + dy * dy);
  while (i < b.pathN - 1 && d < 14) {
    i++;
    wx = path[i * 2]; wy = path[i * 2 + 1];
    dx = wx - a.x; dy = wy - a.y; d = Math.sqrt(dx * dx + dy * dy);
  }
  b.pi = i;
  if (i >= b.pathN - 1 && d <= arrive) { b.navState = NAV_DONE; hold(raid, a, b, dt); return NAV_DONE; }
  if (mode === 'sprint') {
    if (a.stamina < 8) b.tired = true;
    if (b.tired) mode = 'walk';
  }
  if (b.tired && a.stamina > 45) b.tired = false;
  move(raid, a, b, dx / d, dy / d, dt, mode);
  // progress watchdog
  b.chkT += dt;
  let stuck = false;
  if (b.chkT >= 0.5) {
    const m2 = dist2(a.x, a.y, b.chkX, b.chkY);
    if (m2 < 6 * 6) b.stuckT += b.chkT; else b.stuckT = 0;
    b.chkT = 0; b.chkX = a.x; b.chkY = a.y;
    if (b.stuckT >= 1.5) stuck = true;
    else if (b.stuckT > 0) {
      const o = mateAhead(raid, a, dx / d, dy / d);
      // one of ours already stands where we are going: this is close enough (cover has to be reached exactly)
      if (o && i >= b.pathN - 1 && d < CLOSE && b.state !== 'combat') { b.navState = NAV_DONE; hold(raid, a, b, dt); return NAV_DONE; }
      // head-on in a doorway: only one of the two gives way, otherwise both dodge to the same side
      if (o && o.brain && o.id < a.id && o.brain.navState === NAV_GO) { stepAside(raid, a, b, o); return NAV_GO; }
    }
  }
  // long-window watchdog: two actors pushing head-on through a one-tile gap jostle by more than 6 px per check but
  // never get anywhere; 3 s of following a path without leaving a one-tile circle counts double
  if (raid.t - b.nwSeen > 0.25 || dist2(a.x, a.y, b.nwX, b.nwY) > T * T) { b.nwX = a.x; b.nwY = a.y; b.nwT = raid.t; }
  b.nwSeen = raid.t;
  if (raid.t - b.nwT > 3) { b.nwT = raid.t; b.stuckN++; stuck = true; }
  if (stuck) {
    b.stuckT = 0;
    b.stuckN++;
    AI_DEBUG.unsticks++;
    if (b.stuckN >= 4) { b.navState = NAV_FAIL; b.navCool = raid.t + 0.6; return NAV_FAIL; }
    let sx = -dy / d, sy = dx / d;
    if (raid.rng() < 0.5) { sx = -sx; sy = -sy; }
    if (!freeDir(raid, a, sx, sy, 20)) { sx = -sx; sy = -sy; }
    if (!freeDir(raid, a, sx, sy, 20)) { sx = -dx / d; sy = -dy / d; }
    b.usx = sx; b.usy = sy; b.unstickT = raid.rng.range(0.35, 0.6);
  }
  return NAV_GO;
}

/** The nearest actor of our side that we are leaning on in the direction (ux, uy). */
function mateAhead(raid, a, ux, uy) {
  const acts = raid.actors;
  let best = null, bd = 1e18;
  for (let i = 0; i < acts.length; i++) {
    const o = acts[i];
    if (o === a || o.dead || o.kind !== 'ai' || raid.hostile(a, o)) continue;
    const ox = o.x - a.x, oy = o.y - a.y, rr = a.r + o.r + 5, d2 = ox * ox + oy * oy;
    if (d2 > rr * rr || d2 >= bd || ox * ux + oy * uy <= 0) continue;
    bd = d2; best = o;
  }
  return best;
}

/** Let o pass: half a second to the free side away from it, or straight back where there is no side. */
function stepAside(raid, a, b, o) {
  const ox = a.x - o.x, oy = a.y - o.y, l = Math.sqrt(ox * ox + oy * oy) || 1;
  const ux = ox / l, uy = oy / l;                                // away from o
  let sx = ux, sy = uy;
  for (let k = 0; k < 2; k++) {
    const s = (a.brain.no & 1) === k ? 1 : -1, cx = -uy * s, cy = ux * s;
    if (!freeDir(raid, a, cx, cy, 24)) continue;
    sx = cx * 0.9 + ux * 0.44; sy = cy * 0.9 + uy * 0.44; break;
  }
  b.usx = sx; b.usy = sy; b.unstickT = 0.55;
}

function move(raid, a, b, dx, dy, dt, mode) {
  if (b.moved) return;
  b.moved = true;
  if (mode === 'sprint' && (a.reload || a.stamina < 4)) mode = 'walk';
  if (dx !== 0 || dy !== 0) { steer(raid, a, dx, dy); dx = AVX; dy = AVY; }
  a.moveInput(raid, dx, dy, dt, mode);
}

let AVX = 0, AVY = 0;   // scratch result of steer()

/** Local avoidance: bend the desired direction around actors just ahead (keeps corridors flowing). */
function steer(raid, a, dx, dy) {
  let sx = dx, sy = dy;
  const acts = raid.actors, X = raid.px, Y = raid.py, ax = a.x, ay = a.y;
  for (let i = 0; i < acts.length; i++) {
    if (Math.abs(X[i] - ax) > NEAR || Math.abs(Y[i] - ay) > NEAR) continue;
    const o = acts[i];
    if (o === a || o.dead) continue;
    const ox = o.x - a.x, oy = o.y - a.y;
    const rr = a.r + o.r + 14;
    const d2 = ox * ox + oy * oy;
    if (d2 > rr * rr || d2 < 1e-6) continue;
    if (ox * dx + oy * dy <= 0) continue;           // behind us
    const d = Math.sqrt(d2);
    const px = -dy, py = dx;                         // perpendicular to the heading
    const side = px * ox + py * oy > 0 ? -1 : 1;     // steer to the side away from the obstacle
    const w = 1.3 * (rr - d) / rr + 0.25;
    sx += px * side * w; sy += py * side * w;
  }
  const l = Math.sqrt(sx * sx + sy * sy);
  if (l < 1e-6 || (sx === dx && sy === dy)) { AVX = dx; AVY = dy; return; }
  sx /= l; sy /= l;
  if (!freeDir(raid, a, sx, sy, 10)) { AVX = dx; AVY = dy; return; }
  AVX = sx; AVY = sy;
}

/** Stand still, but shuffle aside when a moving friendly actor squeezes past. */
function hold(raid, a, b, dt) {
  const acts = raid.actors, X = raid.px, Y = raid.py, ax = a.x, ay = a.y;
  for (let i = 0; i < acts.length; i++) {
    if (Math.abs(X[i] - ax) > NEAR || Math.abs(Y[i] - ay) > NEAR) continue;
    const o = acts[i];
    if (o === a || o.dead || o.kind !== 'ai' || o.speed < 30 || raid.hostile(a, o)) continue;
    const ox = a.x - o.x, oy = a.y - o.y, rr = a.r + o.r + 6;
    const d2 = ox * ox + oy * oy;
    if (d2 > rr * rr) continue;
    // step out of its way: sideways relative to its motion, away from it
    const vl = Math.sqrt(o.vx * o.vx + o.vy * o.vy) || 1;
    const px = -o.vy / vl, py = o.vx / vl;
    const side = px * ox + py * oy >= 0 ? 1 : -1;
    if (freeDir(raid, a, px * side, py * side, 12)) { move(raid, a, b, px * side, py * side, dt, 'walk'); return; }
    if (freeDir(raid, a, -px * side, -py * side, 12)) { move(raid, a, b, -px * side, -py * side, dt, 'walk'); return; }   // a wall there: the other side
    if (freeDir(raid, a, o.vx / vl, o.vy / vl, 12)) { move(raid, a, b, o.vx / vl, o.vy / vl, dt, 'walk'); return; }        // walls on both sides: on, ahead of him
  }
  move(raid, a, b, 0, 0, dt, 'walk');
}

/** Face the movement direction while walking. */
function faceMove(a, b, dt) {
  if (a.speed > 20) a.faceTowards(Math.atan2(a.vy, a.vx), dt, b.P.lookTurn * 1.6);
}

/** Idle look-around: turn toward a new random angle within ±spread of base every 0.9–2 s. */
function lookAround(raid, a, b, dt, base, spread) {
  b.lookT -= dt;
  if (b.lookT <= 0) { b.lookA = base + (raid.rng() * 2 - 1) * spread; b.lookT = raid.rng.range(0.9, 2); }
  a.faceTowards(b.lookA, dt, b.P.lookTurn);
}

function dist2(ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; return dx * dx + dy * dy; }
