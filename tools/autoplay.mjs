// Autoplay: mortal raids of a decent, careful player, to measure how hard a map is (docs/SYSTEMS.md §14). Not a test: it prints numbers.
// It knows only what a player knows: who is in sight (seenByPlayer), the ?/! marks, the sound ring of the HUD, the grenade
// warning. It loots, opens locks, binds its wounds, takes cover, throws, flees and walks to an exit. A person moves more slowly:
// count on 1.5 to 2 times as long.
//   node tools/autoplay.mjs port 120                      120 raids with the kit of the stage, and what they add up to
//   --kit=start|port|refinery|shipyard|cape|late|low|mid|high   another outfit   --fog=light|heavy|rain|night   always this weather
//   --skills=20  all 腕前 at that level   --skills=heal:30,load:15  only these (default: none)
//   --from=1  first seed   --log  one JSON line per raid   --trace=<seed>  what the player does in that raid, step by step
// 120 raids give the survival rate within about ±4.5 points; take the same seeds before and after a change. tools/career.mjs
// plays whole careers with the same player and the real economy, tools/coplay.mjs real raids of up to four of them together.
import { pathToFileURL } from 'node:url';
import { TILE as T, XP } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import * as care from '../js/game/care.js';
import { allItems, autoPlace, autoPlaceAny, removeItem } from '../js/game/inventory.js';
import { def, itemValue, magOf, newItem } from '../js/game/itemutil.js';
import * as prof from '../js/game/profile.js';
import { MAX, SKILL_IDS, pointsAt } from '../js/game/skills.js';
import * as body from '../js/raid/body.js';
import * as lock from '../js/raid/lock.js';
import { busy, counts } from '../js/raid/party.js';
import { bodyOf } from '../js/raid/frisk.js';
import { healPick } from '../js/raid/player.js';
import { Raid } from '../js/raid/raid.js';
import { inSignalRange, signalTarget } from '../js/raid/signal.js';
import * as thr from '../js/raid/throw.js';
import { findPath, smoothPath } from '../js/world/path.js';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opt = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
const DT = 1 / 60, HT = T / 2, D = Math.PI / 180;
const TRACE = opt('trace') ? Number(opt('trace')) : null;

// ------------------------------------------------------------------------------------------------ what a player of that level takes along
const pick = (r, rows) => { let s = 0; for (const x of rows) s += x[1]; let v = r() * s; for (const x of rows) { v -= x[1]; if (v <= 0) return x[0]; } return rows[0][0]; };
export const KITS = {
  port: { level: 3, gun: [[['smg_wasp', 'a9_fmj', 150], 5], [['ar_kestrel', 'a556_fmj', 120], 3], [['sg_mule', 'a12_buck', 36], 2]], armor: [['vest_soft', 7], [null, 1.5], ['vest_plate', 1.5]],
    helmet: [['helm_cap', 6], ['helm_combat', 2], [null, 2]], backpack: 'bp_day', rig: 'rig_chest', meds: ['medkit', 'hemostat', 'bandage', 'bandage'], th: [0.4, ['th_frag_tin', 'th_smoke_white']], tier3: 0.6, cap: 3.2 },
  refinery: { level: 6, gun: [[['ar_kestrel', 'a556_fmj', 150], 6], [['br_vulture', 'a762_fmj', 100], 1.5], [['smg_wasp', 'a9_ap', 150], 1.5], [['dmr_heron', 'a762_fmj', 60], 1]], armor: [['vest_plate', 8], ['vest_heavy', 1], ['vest_soft', 1]],
    helmet: [['helm_combat', 8], ['helm_cap', 1], ['helm_heavy', 1]], backpack: 'bp_hiker', rig: 'rig_chest', meds: ['medkit', 'medkit', 'hemostat', 'bandage', 'bandage'], th: [0.65, ['th_frag_egg', 'th_smoke_white']], tier3: 0.85, cap: 4 },
  shipyard: { level: 9, gun: [[['ar_kestrel', 'a556_ap', 150], 5], [['br_vulture', 'a762_ap', 100], 3], [['dmr_heron', 'a762_ap', 60], 1]], armor: [['vest_heavy', 6], ['vest_plate', 4]],
    helmet: [['helm_heavy', 5], ['helm_combat', 5]], backpack: 'bp_hiker', rig: 'rig_assault', meds: ['surgkit', 'medkit', 'medkit', 'hemostat', 'hemostat', 'adrenaline'], th: [0.8, ['th_frag_egg', 'th_smoke_green']], tier3: 1, cap: 5 },
};
KITS.cape = KITS.shipyard;
KITS.late = { ...KITS.shipyard, level: 14, gun: [[['ar_kestrel', 'a556_ap2', 150], 1], [['br_vulture', 'a762_ap2', 100], 1]], armor: [['vest_gate', 1], ['vest_heavy', 1]], helmet: [['helm_offshore', 1], ['helm_heavy', 1]] };
KITS.start = { ...KITS.port, level: 1, gun: [[['pistol_hound', 'a9_fmj', 60], 1]], armor: [[null, 1]], helmet: [['helm_cap', 1]], backpack: 'bp_sling', meds: ['medkit', 'hemostat', 'bandage', 'bandage'], th: [0, []], cap: 2 };
KITS.low = { ...KITS.port, armor: [['vest_soft', 1]], helmet: [['helm_cap', 1]], gun: [[['smg_wasp', 'a9_fmj', 150], 1]] };
KITS.mid = { ...KITS.refinery, armor: [['vest_plate', 1]], helmet: [['helm_combat', 1]], gun: [[['ar_kestrel', 'a556_fmj', 150], 1]] };
KITS.high = { ...KITS.shipyard, armor: [['vest_heavy', 1]], helmet: [['helm_heavy', 1]], gun: [[['ar_kestrel', 'a556_ap', 150], 1]] };

const BOLD = 0.5;                                          // so much more trouble he takes on for every friend within 15 m
const REACH = { pistol: 8, smg: 10, shotgun: 6.5, rifle: 15, dmr: 17, sniper: 17, lmg: 15 };   // tiles: from farther away he does not open a fight

function mkInput() {
  const st = { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false, sneak: false, throwAim: { on: false, x: 0, y: 0 }, mouse: { x: 0, y: 0, active: false }, touch: true, fireEdge: false }, q = new Set();
  return { state: st, pressed: (k) => (q.has(k) ? (q.delete(k), true) : false), press: (k) => q.add(k), clear: () => q.clear() };
}
/** Puts the levels of a text like --skills= into a profile: '20' for all skills, 'heal:30,load:15' for some. */
export function train(p, text) {
  for (const w of String(text ?? '').split(',').filter(Boolean)) {
    const [id, lv] = w.includes(':') ? w.split(':') : ['', w], l = Number(lv);
    if ((id && !SKILL_IDS.includes(id)) || !(l >= 0 && l <= MAX)) throw new Error('--skills: 0 to ' + MAX + ' for all, or some of ' + SKILL_IDS.join(', ') + ' with a level each (heal:30,load:15), not ' + w);
    for (const k of id ? [id] : SKILL_IDS) if (l) p.skills[k] = pointsAt(l); else delete p.skills[k];
  }
  return p;
}
function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
const buyCost = (it) => { const d = def(it); return Math.round((d.value || 0) * 1.25 * (it.n || 1)); };

/** A profile with the kit on, ready to go. r: random numbers (makeRng). */
export function outfit(kitId, r) {
  const K = KITS[kitId], p = prof.newProfile();
  p.xp = XP.levels[K.level - 1]; p.level = K.level; p.flags.tutorial = false; p.credits = 60000; p.stats.raids = 20; p.flags.shop = 7;
  const L = p.loadout = prof.emptyLoadout(p.loadout.pouch);
  L.pouch.items = [];
  const [gid, aid, rounds] = pick(r, K.gun);
  L.primary = newItem(gid, { ld: { a: aid, n: def(gid).mag } });
  L.secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 15 } });
  const ar = pick(r, K.armor), he = pick(r, K.helmet);
  if (ar) L.armor = newItem(ar); if (he) L.helmet = newItem(he);
  L.backpack = newItem(K.backpack); L.rig = newItem(K.rig);
  prof.fixBagKind('backpack', L.backpack); prof.fixBagKind('rig', L.rig);
  const bags = [L.rig.g, L.pockets, L.backpack.g], stack = def(aid).stack;
  for (let k = rounds; k > 0; k -= stack) autoPlaceAny(bags, newItem(aid, { n: Math.min(stack, k) }));
  for (const m of K.meds) autoPlaceAny(bags, newItem(m));
  for (const t of K.th[1]) if (r() < K.th[0]) autoPlaceAny(bags, newItem(t));
  return p;
}

/**
 * One raid from the entry to the end. o: K (a kit: the caution of its owner), fog, skill (aiSkill), career (no reckoning at the
 * end: the raw result), mapDef, setup(raid), done(raid) to stop early. Returns one row of numbers.
 */
export function play(p, map, seed, o = {}) {
  const hand = steps(p, map, seed, o);
  for (;;) { const { done, value } = hand.next(); if (done) return value; value.raid.update(DT, value.inp); }
}

/**
 * The same player step by step: it gives { raid, inp } and wants to be asked again when somebody has moved the raid on by o.dt (1/60 s, or 1/30 on a slower phone) with
 * that input. So several of them can play side by side. Then o.raid is the raid, begun outside (p.inRaid too), and o.on what listens to the events of this page only.
 * o.leave: from when to when he thinks of going home at the latest, '380,500' s of a raid of ten minutes.
 * o.chores: he also goes to whatever else there is to open: the panel that calls an exit, the receiver, where he stays until it has heard everything, its case, and the vault if he has the card.
 *   In a real raid of several people (raid.co) he does what a friend does, by what the HUD and the map show him of the others: he stays within 25 m of the first
 * of them while he searches, closes up with whoever is fighting, goes to who has fallen when nobody shoots any more and helps him up, lies still when he is down
 * himself, and at the exit he waits for the others as long as there is time. When to go home they have agreed on before.
 */
export function* steps(p, map, seed, o = {}) {
  const K = o.K || KITS[map] || KITS.shipyard, L = p.loadout;
  const all = () => { const eq = ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].filter((k) => L[k]).map((k) => ({ it: L[k] })); return allItems([{ items: eq }, L.pockets, L.pouch]); };
  const kit = all().map((it) => ({ u: it.u, id: it.id, n: it.n || 1, q: it.q ?? 1, cost: buyCost(it), d: it.d }));
  const kitCost = kit.reduce((s, e) => s + e.cost, 0), kitU = new Set(kit.map((e) => e.u));
  const hear = o.on || on, dt = o.dt || DT, tick = Math.round(dt / DT);
  if (!o.raid) {
    clearAll();               // before the raid begins: it may listen itself
    prof.beginRaid(p);
  }
  const raid = o.raid || new Raid({ mapDef: o.mapDef || map, inv: L, seed, profile: p, fog: o.fog, near: o.near });
  if (o.setup) o.setup(raid);
  if (o.skill) raid.aiSkill = o.skill;
  const a = raid.player, gm = raid.map, inp = mkInput(), step = { raid, inp }, st = inp.state, rng = makeRng(seed * 7919 + 5 + a.seat * 104729);
  const W = gm.w, H = gm.h, grid = { w: W, h: H, walkable: (x, y) => gm.walkable(x, y) };
  const cx = (t) => t * T + HT, ti = (v) => Math.floor(v / T);
  const trace = TRACE === seed ? (...s) => console.log(raid.t.toFixed(1).padStart(6), ...(raid.co ? ['P' + (a.seat + 1)] : []), ...s) : null;
  const S = { firstSeen: -1, met: 0, fc: null, hits: 0, hitSeen: 0, hitHeard: 0, meds: 0, forced: 0, picked: 0, corpses: 0, opened: 0, tiers: [0, 0, 0, 0], jams: 0, thrown: 0, smokes: 0, nades: 0, fled: 0, last: [], fights: 0, bossSeen: false, wmax: 0, dmgBy: {} };
  let result = null, path = null, pi = 0, goal = null, mode = 'loot', stuck = 0, lx = a.x, ly = a.y, i = 0;
  const visited = new Set(), known = new Map(), pings = []; let lastNoise = null;
  hear('raid_end', (e) => { result = e.result; });
  hear('jam', () => S.jams++);
  hear('heal', (e) => { if (e.a === a && e.phase === 'done') S.meds++; });
  hear('toss', (e) => { if (e.phase === 'out' && e.a.kind === 'ai') S.nades++; });
  let hitDir = null, hitT = -9, dmgRecent = 0;
  hear('hit', (e) => {
    if (e.target !== a) return;
    S.hits++; dmgRecent += e.dmg;
    if (!e.from) return;
    const k = known.get(e.from), seen = e.from.seenByPlayer || (k && raid.t - k.t < 4), heard = pings.some((q) => q.src === e.from && raid.t - q.t < 6);
    if (seen) S.hitSeen++; else if (heard) S.hitHeard++;
    const f = e.from.brain ? e.from.brain.kind : e.from.faction; S.dmgBy[f] = (S.dmgBy[f] || 0) + e.dmg;
    const d = Math.hypot(e.from.x - a.x, e.from.y - a.y) / T;
    S.last.push([+raid.t.toFixed(2), f, e.from.wclass, +d.toFixed(1), e.part, Math.round(e.dmg), seen ? 1 : heard ? 2 : 0]); if (S.last.length > 12) S.last.shift();
    if (!alarm || alarm.w) alarm = { t: raid.t + 0.3 + 0.25 * rng(), dir: Math.atan2(e.from.y - a.y, e.from.x - a.x) + (rng() - 0.5) * 0.3 };
  });
  // a bullet past the ear is noticed like a hit: turn to where the crack came from (a human needs a third to three quarters of a second)
  let alarm = null;
  hear('whiz', (e) => { if (e.from && e.from !== a && !alarm && raid.t - hitT > 0.8) alarm = { t: raid.t + 0.4 + 0.35 * rng(), w: 1, dir: Math.atan2(e.from.y - a.y, e.from.x - a.x) + (rng() - 0.5) * 0.5 }; });
  const go = (x, y) => { const q = findPath(grid, a.x, a.y, x, y, { maxNodes: 14000 }); path = q && q.length ? smoothPath(grid, q, a.r + 1, T, a.x, a.y) : null; pi = 0; return !!path; };
  const bags = () => [L.rig && L.rig.g, L.pockets, L.backpack && L.backpack.g].filter(Boolean);
  const meds = () => allItems(a.carriedGrids()).filter((x) => def(x).type === 'med').length;
  const wd0 = () => a.weaponDef();
  const danger = (o) => { const k = o.brain ? o.brain.kind : o.faction; return k === 'boss' ? 4 : k === 'guard' ? 2.4 : k === 'warden' ? 2 : k === 'rival' ? 2 : 1; };
  const vital = () => Math.min(a.body.hp.head / a.body.max.head, a.body.hp.chest / a.body.max.chest), share = () => a.hp / a.maxHp;

  // ---------------------------------------------------------------- hiding places: breadth-first over walkable tiles, out of sight of all threats
  const seenAt = new Int32Array(W * H), steps_ = new Int16Array(W * H), que = new Int32Array(W * H); let stamp = 0;
  const hidden = (x, y, th) => { for (const q of th) if (gm.raySight(q.x, q.y, x, y)) return false; return true; };
  /** Nearest tile (≤ max steps) nobody in `th` sees; far: as far from them as possible. With a neighbour to peek from when asked. */
  function hideSpot(th, max, far, peek) {
    stamp++; let h = 0, t = 0, best = null, bs = -1e9;
    const s0 = ti(a.y) * W + ti(a.x); que[t++] = s0; seenAt[s0] = stamp; steps_[s0] = 0;
    while (h < t) {
      const c = que[h++], x = c % W, y = (c - x) / W, k = steps_[c];
      const wx = cx(x), wy = cx(y);
      if (hidden(wx, wy, th)) {
        let near = 1e9; for (const q of th) near = Math.min(near, Math.hypot(q.x - wx, q.y - wy) / T);
        let px = 0, py = 0, ok = !peek;
        if (peek) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (gm.walkable(nx, ny) && gm.raySight(cx(nx), cx(ny), th[0].x, th[0].y)) { px = cx(nx); py = cx(ny); ok = true; break; } }
        const s = far ? near * 1.2 - k * 0.6 : -k - (near < 4 ? 4 : 0);
        if (ok && s > bs) { bs = s; best = { x: wx, y: wy, px, py, k }; if (!far && bs > -k - 1) { if (k < max) max = Math.min(max, k + 1); } }
      }
      if (k >= max) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, q = ny * W + nx; if (nx < 0 || ny < 0 || nx >= W || ny >= H || seenAt[q] === stamp || !gm.walkable(nx, ny)) continue; seenAt[q] = stamp; steps_[q] = k + 1; que[t++] = q; }
    }
    return best;
  }

  // ---------------------------------------------------------------- loot
  const cells = (it) => { const d = def(it); return Math.max(1, (d.w || 1) * (d.h || 1)); };
  const worth = (it) => itemValue(it) / cells(it);
  const cal = () => [L.primary, L.secondary].filter(Boolean).map((w) => def(w).caliber);
  const FLOOR = { port: 170, refinery: 260, shipyard: 380 }[map] || 200;
  function takeFrom(gridOf, isCorpse) {
    let taken = 0;
    const items = gridOf.items.map((e) => e.it).sort((x, y) => worth(y) - worth(x));
    for (const it of items) {
      const d = def(it), mine = d.type === 'ammo' && cal().includes(d.caliber);
      if (d.type === 'armor' && d.tier > (a.armor ? def(a.armor).tier : 0) && it.d > d.dur * 0.35) { wearIt('armor', it, gridOf); taken++; continue; }
      if (d.type === 'helmet' && d.tier > (a.helmet ? def(a.helmet).tier : 0) && it.d > d.dur * 0.35) { wearIt('helmet', it, gridOf); taken++; continue; }
      if (!mine && d.type !== 'med' && worth(it) < FLOOR) continue;
      if (mine && a.ammoCount(d.caliber) > 240) continue;
      const kg = (d.weight || 0) * (it.n || 1);
      if (a.weight + kg > 27 + (worth(it) > FLOOR * 6 ? 8 : 0)) continue;
      removeItem(gridOf, it);
      // the best small things go into the safe pouch
      if (d.type !== 'ammo' && worth(it) > FLOOR * 5 && autoPlace(L.pouch, it)) { taken++; raid.onInventoryChanged(); continue; }
      if (autoPlaceAny(bags(), it)) { taken++; raid.onInventoryChanged(); continue; }
      // full: throw out what is worth least
      const loot = allItems(bags()).filter((x) => !kitU.has(x.u) && x !== it).sort((x, y) => worth(x) - worth(y));
      let done = false;
      for (const x of loot.slice(0, 3)) {
        if (worth(x) * 1.5 > worth(it) || cells(x) < cells(it)) continue;
        const g = bags().find((q) => q.items.some((e) => e.it === x)); if (!g) continue;
        removeItem(g, x);
        if (autoPlaceAny(bags(), it)) { if (!autoPlace(gridOf, x)) raid.dropItem(x, a.x, a.y, true); done = true; break; }
        autoPlace(g, x);
      }
      if (done) { taken++; raid.onInventoryChanged(); } else { if (!autoPlace(gridOf, it)) raid.dropItem(it, a.x, a.y, true); full = Math.max(full, 1); }
    }
    raid.onInventoryChanged(); S.wmax = Math.max(S.wmax, a.weight);
    return taken;
  }
  function wearIt(slot, it, from) { const old = L[slot]; removeItem(from, it); L[slot] = it; if (old && !autoPlaceAny(bags(), old) && !autoPlace(from, old)) raid.dropItem(old, a.x, a.y, true); raid.onInventoryChanged(); }
  let full = 0, uiT = 0, idle = 0;
  const freeCells = () => bags().reduce((s, g) => s + g.w * g.h - g.items.reduce((q, e) => q + cells(e.it), 0), 0);

  // ---------------------------------------------------------------- where to go
  const threatNear = (x, y, r) => { let w = 0; for (const [o, k] of known) { if (o.dead) continue; const lord = danger(o) > 2.1, q = Math.hypot(k.x - x, k.y - y) / T; if (raid.t - k.t < (lord ? 600 : 60) && q < (lord ? 15 : r)) w = Math.max(w, lord ? 2 : 1); } return w; };
  function chores() {
    const s = raid.signal, l = raid.switches.filter((x) => !x.on); if (s && s.phase !== 'receiving' && s.phase !== 'secured') l.push(signalTarget(s));
    if (lock.keyFor(raid, 'vault')) for (const d of raid.map.doors) if (!d.open) {                            // (from the side from which one can get there)
      if (d.x === undefined) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (gm.walkable(d.tx + i, d.ty + j) && findPath(grid, a.x, a.y, cx(d.tx + i), cx(d.ty + j), { maxNodes: 14000, snap: 0 })) { d.x = cx(d.tx + i); d.y = cx(d.ty + j); }
      if (d.x !== undefined) l.push(d);
    }
    return l;
  }
  function nextLoot(first) {
    let best = null, bd = 1e9;
    if (o.chores) for (const x of chores()) if (!visited.has(x) && !(first && off(x, first) > TOGETHER)) { const d = Math.hypot(x.x - a.x, x.y - a.y) * (0.1 + 0.3 * rng()); if (d < bd) { bd = d; best = x; } }
    for (const o of raid.actors) if (o.dead && o.loot && o.loot.items.length && !visited.has(o) && known.has(o)) { const d = Math.hypot(o.x - a.x, o.y - a.y) * 0.45; if (d < bd && d < 9 * T) { bd = d; best = o; } }
    for (const c of raid.containers) {
      if (visited.has(c) || !c.tx || (first && off(c, first) > TOGETHER)) continue;
      let w = c.tier === 3 ? 1.35 * K.tier3 : c.tier === 2 ? 1.2 : 1;
      if (lock.isLocked(c)) { const way = lock.lockWay(raid, c).way; if (way === 'force' && (c._no ??= rng() > 0.3)) continue; w *= way === 'force' ? 1.1 : 1.8; }
      const th = threatNear(c.x, c.y, 9); if (th) w *= th > 1 ? 0.08 : 0.3;
      const d = Math.hypot(c.x - a.x, c.y - a.y) * (0.75 + 0.5 * rng()) / w;
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }
  const exits = () => { const m = middle(), way = (x) => Math.hypot(x.x - m.x, x.y - m.y) + threatNear(x.x, x.y, 8) * 900; return raid.extracts.filter((e) => e.kind === 'always' || (e.kind === 'chance' && e.known && e.open) || (e.kind === 'paid' && (e.cost || 0) <= 3000 && p.credits > 8000) || (e.kind === 'switch' && e.open)).sort((x, y) => way(x) - way(y)); };
  const LV = (o.leave || opt('leave') || '380,500').split(',').map(Number), leaveAt = (LV[0] + (LV[1] - LV[0]) * (raid.co ? makeRng(seed * 7919 + 3) : rng)()) * (raid.timeLimit / 600);
  // Count only fixed boxes outside the old shore, not the signal case or the air drop.
  const core = gm.def.core;
  if (core) S.openedNew = 0;

  // ---------------------------------------------------------------- with others: of them he knows what the HUD and the map show (alone there is nobody, and nothing of this runs)
  const mates = raid.co ? raid.party.filter((q) => q !== a) : [], off = (q, o = a) => Math.hypot(q.x - o.x, q.y - o.y), TOGETHER = 25 * T, BESIDE = 5 * T;
  const fired = new Map(), posts = new Map(), noWay = new Map();     // by mate: when he last shot; at which exit he stands, and since when; there is no way to him just now
  if (mates.length) hear('shot', (e) => { if (e.a.remote) fired.set(e.a, raid.t); });
  /** Who is on his feet and on the line, in the order of the seats: the first of all, me included, sets the way. */
  const pals = () => mates.filter((q) => counts(q) && !q.silent);
  const middle = () => { const l = mates.length ? [a, ...pals()] : [a]; return { x: mean(l.map((q) => q.x)), y: mean(l.map((q) => q.y)) }; };
  /** Is q in this exit, or at most m px away from it? */
  const at = (ex, q, m = 0) => q.x >= ex.x - m && q.x <= ex.x + ex.w + m && q.y >= ex.y - m && q.y <= ex.y + ex.h + m;
  /** The nearest one who lies there, can still be reached in time (the seconds are on the screen) and has nobody at work beside him. */
  const fallen = () => mates.filter((q) => q.down && !q.dead && !q.left && !q.away && !q.silent && !(q.raised > 0) && !(noWay.get(q) > raid.t) && off(q) / 100 + 6 < Math.min(q.rest, raid.timeLeft) && !mates.some((o) => busy(o, 'help') && off(o, q) < 3 * T))
    .reduce((m, q) => (m && off(m) <= off(q) ? m : q), null);
  /** The exit at which one of them has been standing for a while: he wants to go home. */
  function waited(ps) {
    for (const q of mates) {
      const ex = ps.includes(q) && !q.moving && (!q.doing || q.doing === 'exit') ? raid.extracts.find((e) => at(e, q, 3 * T) && (raid.usable(e) || e.kind === 'paid')) : null, old = posts.get(q);
      if (!ex) posts.delete(q); else if (!old || old.ex !== ex) posts.set(q, { ex, t: raid.t });
      if (ex && raid.t - posts.get(q).t > 6) return ex;
    }
    return null;
  }

  // ---------------------------------------------------------------- the player
  let join = null, wait = 0;                     // with others: to whom he is on his way; s for which he has been waiting for whoever lags
  let tgt = null, react = 0, err = 0, errT = 0, calm = 9, strafe = 1, strafeT = 0, cov = null, covT = -9, phase = '', phT = 0, peeks = 0, flee = null, fleeT = -9, look = null, lookT = 2, holdT = 0, holdA = 0, fireOn = 0, busyT = 0, avoidT = -9, dodgeT = -9, dodge = null, nadeT = 0, hide = null, blindShots = 0, sneakT = -9, scanAt = 5, scanA = 0;
  const end = 60 * (raid.timeLimit + 60);
  for (; i < end && !result; i += tick) {
    if (o.done && o.done(raid)) break;
    st.sprint = st.sneak = st.fire = st.aimActive = false; st.throwAim.on = false;
    let mx = 0, my = 0;
    if (raid.state !== 'play') { st.move.x = st.move.y = 0; yield step; continue; }
    if (a.down) { path = goal = join = flee = cov = hide = tgt = alarm = null; holdT = wait = 0; inp.clear(); st.move.x = st.move.y = 0; yield step; continue; }      // he lies still, so that whoever comes finds him
    if (dmgRecent > 0) dmgRecent = Math.max(0, dmgRecent - 25 * dt);
    if (alarm && raid.t >= alarm.t) { hitDir = alarm.dir; hitT = raid.t; alarm = null; }
    // -------- eyes and ears
    const ps = mates.length ? pals() : mates;
    let seen = 0, cap = K.cap * (0.45 + 0.55 * share()) * (1 + BOLD * ps.reduce((n, q) => n + (off(q) < 15 * T), 0)), sumD = 0, aware = 0; const vis = [];
    for (const o of raid.actors) {
      if (o === a || o.dead || !o.seenByPlayer || !raid.hostile(a, o)) continue;
      let k = known.get(o);
      if (!k) { known.set(o, k = { x: 0, y: 0, t: -99, react: 0, first: raid.t }); if (S.firstSeen < 0) { S.firstSeen = raid.t; S.fc = [o.brain ? o.brain.kind : o.faction, Math.round(Math.hypot(o.x - a.x, o.y - a.y) / T)]; } S.met++; }
      if (raid.t - k.t > 1.2) k.react = raid.t + 0.38 + 0.37 * rng() + (raid.looting ? 0.35 : 0) + (Math.abs(o.y - a.y) > 330 ? 0.15 : 0);   // notices it, puts the thumb on the stick
      k.x = o.x; k.y = o.y; k.t = raid.t; k.aware = o.brain && o.brain.state === 'combat' && o.brain.tgt === a;
      if (o.faction === 'boss') S.bossSeen = true;
      if (raid.t >= k.react) { vis.push(o); seen++; }
    }
    for (let q = raid.noises.length - 1; q >= 0; q--) {
      const z = raid.noises[q]; if (z === lastNoise || z._b === seed) break; z._b = seed;
      if (z.src === a || z.kind === 'impact' || (z.src && z.src.seenByPlayer)) continue;
      const cat = z.kind === 'shot' ? 1 : z.kind === 'step' || z.kind === 'voice' ? 0 : 2, R = cat === 1 ? Math.min(1500, Math.max(500, z.r * 1.25)) : cat === 0 ? Math.min(700, Math.max(110, z.r * 2.6)) : Math.min(1500, Math.max(200, z.r * 2.2));
      const d = Math.hypot(z.x - a.x, z.y - a.y); if (d > R * (1 + (a.perks.hear || 0) / 100)) continue;
      const g = d * (0.8 + 0.45 * rng()), an = Math.atan2(z.y - a.y, z.x - a.x);
      pings.push({ t: raid.t, x: a.x + Math.cos(an) * g, y: a.y + Math.sin(an) * g, an, d: g, kind: z.kind, src: z.src });
      if (pings.length > 40) pings.shift();
    }
    // threats: seen now, or seen lately and still about
    const recent = [];
    for (const [o, k] of known) { if (o.dead) continue; if (raid.t - k.t < 7) recent.push(k); if (raid.t - k.t < 7) sumD += danger(o); if (k.aware && raid.t - k.t < 5) aware++; }
    if (raid.t - hitT < 4 && !recent.length && hitDir != null) recent.push({ x: a.x + Math.cos(hitDir) * 9 * T, y: a.y + Math.sin(hitDir) * 9 * T, t: hitT, aware: true, ghost: true });
    const w = a.activeWeapon(), wd = wd0(), reach = (wd ? REACH[wd.wclass] || 10 : 0) * T;
    // the target: whoever fights us and is near, before the others
    let best = null, bs = 1e9;
    for (const o of vis) { const k = known.get(o), d = Math.hypot(o.x - a.x, o.y - a.y); const s = d - (k.aware ? 6 * T : 0) - (o === tgt ? 2 * T : 0) - (o.hp < 45 ? 1.5 * T : 0); if (s < bs) { bs = s; best = o; } }
    if (best !== tgt) { tgt = best; if (tgt) { err = gauss(rng) * 0.09; errT = 0.35; fireOn = 0; } }
    if (tgt || raid.t - hitT < 0.6) { if (calm > 4) S.fights++; calm = 0; } else calm += dt;
    const hot = aware > 0 || raid.t - hitT < 3;

    // -------- a grenade, fire or gas: away from it
    if (raid.thrown.length || raid.clouds.length) {
      for (const g of raid.thrown) { if (!g.landed || g.by?.remote || g.by === a && g.kind !== 'frag' || !['frag', 'fire', 'gas', 'flash'].includes(g.kind)) continue; if ((g._n ??= raid.t + 0.3 + 0.35 * rng()) > raid.t) continue; const R = ((g.d.rad || 4) * 1.15) * T; if (Math.hypot(g.x - a.x, g.y - a.y) < R && gm.raySight(g.x, g.y, a.x, a.y)) { dodge = g; dodgeT = raid.t + 0.4; } }
      for (const c of raid.clouds) if (c.dps > 0 && !c.by?.remote && Math.hypot(c.x - a.x, c.y - a.y) < c.r + 16) { dodge = c; dodgeT = raid.t + 0.3; }
    }
    if (raid.t < dodgeT && dodge) {
      if (raid.looting) raid.closeLoot(); if (a.heal) inp.press('heal');
      const away = Math.atan2(a.y - dodge.y, a.x - dodge.x); let bx = Math.cos(away), by = Math.sin(away), bq = -1;
      for (const of of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2]) { const ux = Math.cos(away + of), uy = Math.sin(away + of); let f = 0; for (let q = 1; q <= 5; q++) { if (!gm.walkable(ti(a.x + ux * q * 24), ti(a.y + uy * q * 24))) break; f = q; } const s = f - Math.abs(of) * 1.2; if (s > bq) { bq = s; bx = ux; by = uy; } }
      st.move.x = bx; st.move.y = by; st.sprint = a.stamina > 12; path = null; yield step; continue;
    }

    // -------- badly hurt with somebody after us: smoke, run, bind up
    const bad = vital() < 0.42 || share() < 0.42 || body.heavyBleeds(a.body) > 0 && share() < 0.75 || (dmgRecent > 60 && sumD > cap);
    if (bad && hot && recent.length && raid.t - fleeT > 6) {
      const h = hideSpot(recent.map((k) => k), 26, true, false);
      fleeT = raid.t; S.fled++;
      if (h && go(h.x, h.y)) { flee = h; cov = null; trace?.('FLEE', share().toFixed(2), vital().toFixed(2), 'from', recent.length); }
      const sm = thr.carriedThrows(a).find((e) => e.d.kind === 'smoke');
      if (sm && !a.busy() && recent[0]) { const k = recent[0], d = Math.hypot(k.x - a.x, k.y - a.y), R = thr.throwRange(a, sm.d), f = Math.min(d * 0.4, 3.5 * T) / R; a.throwId = sm.id; st.throwAim.x = (k.x - a.x) / (d || 1) * Math.max(0.14, f); st.throwAim.y = (k.y - a.y) / (d || 1) * Math.max(0.14, f); inp.press('throw'); S.smokes++; }
    }
    if (flee) {
      if (raid.looting) raid.closeLoot();
      const near = tgt && Math.hypot(tgt.x - a.x, tgt.y - a.y) < 3.5 * T;
      if (!path || pi >= path.length || raid.t - fleeT > 9 || near) { flee = null; path = null; } else {
        while (pi < path.length && Math.hypot(path[pi] - a.x, path[pi + 1] - a.y) < 10) pi += 2;
        if (pi < path.length) { const dx = path[pi] - a.x, dy = path[pi + 1] - a.y, d = Math.hypot(dx, dy) || 1; mx = dx / d; my = dy / d; st.sprint = a.stamina > 14; }
        st.move.x = mx; st.move.y = my; yield step; continue;
      }
    }

    // -------- somebody lies there. Who is at work on him finishes it unless he is shot at, or has only just begun when an enemy comes
    const lies = ps.length < mates.length ? fallen() : null;
    if (raid.helping && raid.t - hitT > 0.4 && (raid.helping.t > 2.5 || !tgt)) { if (tgt) { st.aimActive = true; st.aimMag = 0.5; st.aim.x = tgt.x - a.x; st.aim.y = tgt.y - a.y; } st.move.x = st.move.y = 0; path = null; yield step; continue; }
    if (lies && calm > 1) cov = null;

    // -------- the fight
    const fight = tgt || (hot && calm < 3.5) || (cov && calm < 6);
    if (fight) {
      if (raid.looting) { if ((busyT += dt) > 0.35) { raid.closeLoot(); busyT = 0; } } else busyT = 0;
      if (raid.unlocking && (hot || sumD > 1.5)) inp.press('interact');
      const d = tgt ? Math.hypot(tgt.x - a.x, tgt.y - a.y) : 1e9, main = tgt ? { x: tgt.x, y: tgt.y } : recent.length ? recent.reduce((q, k) => (k.t > q.t ? k : q)) : null;
      // not noticed yet and not worth it (too many, too far for this gun, the boss): slip away
      if (!hot && tgt && (sumD > cap * 1.15 || d > reach || (!a.ammoInMag() && !a.ammoCount(wd?.caliber)))) {
        st.sneak = d < 11 * T; if (raid.t - avoidT > 4) { avoidT = raid.t; const h = hideSpot(vis.map((o) => o), 16, true, false); goal = null; if (h) { go(h.x, h.y); hide = h; } trace?.('AVOID', tgt.faction, (d / T).toFixed(0), sumD, cap.toFixed(1)); }
        if (path) { while (pi < path.length && Math.hypot(path[pi] - a.x, path[pi + 1] - a.y) < 10) pi += 2; if (pi < path.length) { const dx = path[pi] - a.x, dy = path[pi + 1] - a.y, l = Math.hypot(dx, dy) || 1; mx = dx / l; my = dy / l; } else path = null; }
        st.aimActive = true; st.aimMag = 0.5; st.aim.x = (tgt.x - a.x) / d; st.aim.y = (tgt.y - a.y) / d;
        if (st.sneak) { mx *= 0.4; my *= 0.4; } st.move.x = mx; st.move.y = my; yield step; continue;
      }
      // aim
      if (main) {
        if (tgt) {
          errT -= dt; if (errT <= 0) { errT = 0.4 + 0.15 * rng(); err = gauss(rng) * (0.05 + 0.0006 * (tgt.speed || 0)); }
          const an = Math.atan2(tgt.y - a.y, tgt.x - a.x) + err;
          st.aimActive = true; st.aimMag = 1; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an);
          fireOn += dt;
          const settled = hot || d < 5 * T ? 0.12 : 0.55;        // an enemy that knows nothing: takes aim first
          const cyc = wd && wd.auto ? (fireOn - settled) % (d > 9 * T ? 0.62 : 0.8) < (d > 9 * T ? 0.26 : 0.46) : true;
          st.fire = fireOn > settled && cyc && !a.busy() && d < Math.min(reach * 1.25, (wd?.range || 600));
        } else { const an = Math.atan2(main.y - a.y, main.x - a.x); st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); }
      }
      // magazine, stoppage
      if (a.jammed() && !a.reload && i % 12 === 0) inp.press('reload');
      if (a.ammoInMag() === 0 && !a.reload && !a.swap && i % 15 === 0) {
        const o2 = a.weapons[1 - a.wi];
        if (tgt && d < 7 * T && o2 && o2.ld && o2.ld.n > 3 && a.wi === 0) inp.press('swap'); else if (wd && a.ammoCount(wd.caliber) > 0) inp.press('reload'); else if (o2 && (o2.ld?.n || a.ammoCount(def(o2).caliber))) inp.press('swap');
      }
      // a grenade for somebody who stays behind his cover
      if (!tgt && main && !main.ghost && raid.t > nadeT && raid.t - main.t > 1 && raid.t - main.t < 5 && !a.busy()) {
        const fr = thr.carriedThrows(a).find((e) => e.d.kind === 'frag'), dd = Math.hypot(main.x - a.x, main.y - a.y);
        if (fr && dd > (fr.d.rad + 1) * T && dd < thr.throwRange(a, fr.d) * 0.95) { a.throwId = fr.id; const R = thr.throwRange(a, fr.d); st.throwAim.x = (main.x - a.x + gauss(rng) * 14) / R; st.throwAim.y = (main.y - a.y + gauss(rng) * 14) / R; inp.press('throw'); nadeT = raid.t + 5; S.thrown++; }
      }
      // cover
      if (hot && main && !main.ghost && (!cov || raid.t - covT > 7) && raid.t - covT > 1.2) { covT = raid.t; const h = hideSpot([main], 7, false, true); if (h) { cov = h; phase = 'to'; peeks = 0; go(h.x, h.y); trace?.('COVER', h.k); } else cov = null; }
      if (cov && tgt && d < 3.5 * T) cov = null;
      const along = () => { if (!path) return false; while (pi < path.length && Math.hypot(path[pi] - a.x, path[pi + 1] - a.y) < 8) pi += 2; if (pi >= path.length) { path = null; return false; } const dx = path[pi] - a.x, dy = path[pi + 1] - a.y, l = Math.hypot(dx, dy) || 1; mx = dx / l; my = dy / l; return true; };
      if (cov) {
        if (phase === 'to') { if (!along()) { phase = 'hide'; phT = raid.t + 0.5 + 0.8 * rng(); } else if (!tgt && calm > 0.4) st.sprint = a.stamina > 30; }
        else if (phase === 'hide') {
          if (tgt) { phase = 'peek'; phT = raid.t + 1.2; }
          if (Math.hypot(a.x - cov.x, a.y - cov.y) > 8) { const dx = cov.x - a.x, dy = cov.y - a.y, l = Math.hypot(dx, dy); mx = dx / l; my = dy / l; }
          if (!a.reload && a.ammoInMag() < magOf(w) * 0.6 && !tgt && i % 12 === 0 && a.ammoCount(wd?.caliber) > 0) inp.press('reload');
          const need = calm > 0.8 && !a.busy() && healPick(a);
          if (need && need.it && need.need.w > 40 && i % 10 === 0) inp.press('heal');
          if (raid.t >= phT && !a.busy()) { if (peeks >= 3 && calm > 3) { cov = null; } else { phase = 'peek'; phT = raid.t + 1 + 0.8 * rng(); peeks++; } }
        } else {
          const dx = cov.px - a.x, dy = cov.py - a.y, l = Math.hypot(dx, dy); if (l > 7) { mx = dx / l; my = dy / l; }
          if (raid.t >= phT || raid.t - hitT < 0.15 || a.ammoInMag() === 0 || a.jammed()) { phase = 'hide'; phT = raid.t + 0.7 + 0.9 * rng(); }
        }
      } else if (tgt) {
        strafeT -= dt; if (strafeT <= 0) { strafeT = 0.7 + 0.7 * rng(); strafe = -strafe; }
        const an = Math.atan2(tgt.y - a.y, tgt.x - a.x), id = (REACH[wd?.wclass] || 9) * T * 0.6, f = d > id * 1.35 ? 0.35 : d < 4 * T ? -0.6 : 0, c = Math.cos(an), s = Math.sin(an);
        if (hot) { mx = -s * strafe * 0.8 + c * f; my = c * strafe * 0.8 + s * f; if (!gm.walkable(ti(a.x + mx * 34), ti(a.y + my * 34))) { strafe = -strafe; mx = -mx; my = -my; } }
      } else if (hot && raid.t - hitT < 2 && calm < 2) { const h = !path && hideSpot(recent, 10, false, false); if (h) go(h.x, h.y); along(); st.sprint = a.stamina > 20; }
      st.move.x = mx; st.move.y = my; yield step; continue;
    }

    // -------- quiet again: bind up, reload, listen
    if (cov && calm > 6) cov = null;
    if (hide && calm > 3) { hide = null; path = null; }
    if (lies && calm > 1) {                                       // to him first: his time runs, everything else can wait
      if (raid.looting) raid.closeLoot(); if (raid.unlocking || (a.heal && lies.rest < 25)) inp.press(raid.unlocking ? 'interact' : 'heal');
      hide = join = null; mx = my = 0;
      if (!raid.unlocking && !a.heal) {
        if (raid.interactTarget?.type === 'help') { inp.press('interact'); path = null; } else {
          if ((goal !== lies || i % 30 === 0) && !go(lies.x, lies.y)) noWay.set(lies, raid.t + 5);
          goal = lies;
          if (path) { while (pi < path.length && Math.hypot(path[pi] - a.x, path[pi + 1] - a.y) < 10) pi += 2; if (pi < path.length) { const dx = path[pi] - a.x, dy = path[pi + 1] - a.y, l = Math.hypot(dx, dy) || 1; mx = dx / l; my = dy / l; st.sprint = a.stamina > 25; } else path = null; }
        }
      }
      st.move.x = mx; st.move.y = my; yield step; continue;
    }
    if (goal && goal.kind === 'player' && goal !== join) goal = path = null;
    if (a.heal) { st.move.x = st.move.y = 0; if (hitDir != null && raid.t - hitT < 20) { st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(hitDir); st.aim.y = Math.sin(hitDir); } yield step; continue; }
    if (a.jammed() && !a.reload && !raid.unlocking && i % 20 === 0) inp.press('reload');
    else if (calm > 1.2 && !a.busy() && !raid.unlocking && i % 20 === 0 && wd && a.ammoInMag() < magOf(w) * (calm > 4 ? 0.85 : 0.5) && a.ammoCount(wd.caliber) > 0) inp.press('reload');
    if (calm > 1.5 && a.wi === 1 && L.primary && !a.busy() && !raid.unlocking && i % 30 === 0 && (L.primary.ld?.n || a.ammoCount(def(L.primary).caliber))) inp.press('swap');
    if (calm > 1.2 && !a.busy() && i % 30 === 0) {
      const h = healPick(a);
      if (h && h.it && !(h.need.id === 'heal' && a.maxHp - a.hp < 26 && vital() > 0.75) && h.need.id !== 'stamina') { if (raid.looting) raid.closeLoot(); if (raid.unlocking) inp.press('interact'); inp.press('heal'); st.move.x = st.move.y = 0; yield step; continue; }
    }
    // steps or a voice close by and nobody to be seen: stand still, gun up, listen
    let near = null;
    for (const q of pings) if (raid.t - q.t < 0.5 && q.src && q.src.kind === 'ai' && !q.src.dead && (q.kind === 'step' || q.kind === 'voice' || q.kind === 'reload') && q.d < 8 * T && !(near && near.d < q.d)) near = q;
    if (near && raid.t > holdT + 9 && !raid.extracting && !(raid.unlocking)) { holdT = raid.t + 2.2 + 1.5 * rng(); holdA = near.an; if (raid.looting) raid.closeLoot(); trace?.('HOLD', near.kind, (near.d / T).toFixed(1)); }
    if (near && raid.t < holdT) holdA = near.an;
    if (raid.t < holdT) { st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(holdA); st.aim.y = Math.sin(holdA); st.sneak = true; st.move.x = st.move.y = 0; yield step; continue; }
    if (near) sneakT = raid.t + 4;
    if (raid.t > scanAt && !raid.extracting && !raid.unlocking && !raid.looting) { if (raid.t < scanAt + 1.8) { const an = scanA + Math.floor((raid.t - scanAt) / 0.6) * 1.9; st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); st.move.x = st.move.y = 0; yield step; continue; } scanAt = raid.t + 16 + 16 * rng(); scanA = rng() * 6.28; }

    // -------- loot
    if (raid.unlocking) { st.move.x = st.move.y = 0; yield step; continue; }
    if (raid.looting) {
      const l = raid.looting, c = l.obj; st.move.x = st.move.y = 0;
      if (l.type === 'corpse' ? bodyOf(l.grid)?.searched !== false : l.type !== 'container' || c.searched) {
        uiT += dt;
        if (uiT > (l.type === 'ground' ? 2 : 1.2) + 0.65 * Math.min(8, l.grid.items.length)) {      // reading and dragging takes a while
          const k = takeFrom(l.grid, l.type === 'corpse'); S.picked += k; idle = k ? 0 : idle + 1; raid.closeLoot(); visited.add(c);
          if (l.type === 'corpse') S.corpses++;
          else if (l.type === 'container') {
            S.opened++; S.tiers[c.tier || 0]++;
            if (core && (c.tx >= core[2] || c.ty >= core[3]) && 'KWMFXSLB'.includes(gm.charAt(c.tx, c.ty))) S.openedNew++;
          }
          goal = null; path = null; uiT = 0;
          trace?.('LOOT', l.type, c.kind || '', 'took', k, 'free', freeCells(), 'kg', a.weight.toFixed(1));
        }
      }
      yield step; continue;
    }
    uiT = 0;
    const out = a.ammoCount(wd ? wd.caliber : '') + a.ammoInMag() < 12;
    if (mode === 'loot' && (raid.t > leaveAt || (raid.t > 150 && idle > 2 && (freeCells() < 3 || a.weight > 25)) || (freeCells() < 3 && raid.t > 300) || (raid.t > 60 && (meds() === 0 && share() < 0.6 || vital() < 0.3 || out)))) { mode = 'exit'; goal = null; path = null; trace?.('EXIT MODE'); }
    // -------- with others
    if (mates.length) {
      const first = ps.length && ps[0].seat < a.seat ? ps[0] : null, ex = waited(mode === 'loot' ? ps : first ? [first] : []), busyAt = ps.find((q) => raid.t - (fired.get(q) ?? -9) < 1.5 && off(q) > 9 * T && off(q) < TOGETHER * 1.4);
      if (ex && ex !== goal) { mode = 'exit'; goal = ex; path = join = null; go(ex.x + ex.w / 2, ex.y + ex.h / 2); trace?.('EXIT, for one of us waits at', ex.id); }
      if (join && (mode === 'exit' || !ps.includes(join) || off(join) < BESIDE)) { join = goal = path = null; }
      if (mode === 'loot' && !join && !hide) {
        const lag = first || ps.reduce((m, q) => (m && off(m) >= off(q) ? m : q), null);
        if (busyAt) join = busyAt; else if (lag && off(lag) > TOGETHER) { if (first || (wait += dt) > 12) join = lag; } else wait = 0;
        if (join) { wait = 0; goal = path = null; } else if (wait > 0 || (first && !goal && (i % 30 || !(goal = nextLoot(first))))) {      // he waits for them, or beside the first, who still has something to do
          if (!wait && off(first) > BESIDE * 1.6) join = first;
          const an = raid.t * 1.3 % 6.28; st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); st.move.x = st.move.y = 0; path = null; yield step; continue;
        } else if (first && goal && !path && !go(goal.x, goal.y)) { visited.add(goal); goal = null; }
      }
      if (join) { goal = join; if (i % 30 === 0 || !path) go(join.x, join.y); }
      // At the exit he waits beside it until all are there, as long as there is time.
      if (mode === 'exit' && goal && goal.kind !== 'player' && raid.timeLeft > 75 && at(goal, a, 3 * T) && ps.some((q) => !at(goal, q, 9 * T))) {
        mx = my = 0;
        if (at(goal, a, 6)) { mx = Math.sign(a.x - goal.x - goal.w / 2); my = Math.sign(a.y - goal.y - goal.h / 2); if (!gm.walkable(ti(a.x + mx * 24), ti(a.y))) mx = 0; if (!gm.walkable(ti(a.x), ti(a.y + my * 24))) my = 0; }
        const an = raid.t * 1.3 % 6.28; st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); st.move.x = mx; st.move.y = my; path = null; yield step; continue;
      }
    }
    if (o.chores && raid.signal?.phase === 'receiving' && raid.signal.tracking && inSignalRange(raid)) { const an = raid.t * 1.3 % 6.28; st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); st.move.x = st.move.y = 0; goal = path = null; yield step; continue; }
    if (!goal && !hide) {
      if (mode === 'loot') { goal = nextLoot(); if (!goal) mode = 'exit'; else if (!go(goal.x, goal.y)) { visited.add(goal); goal = null; } } else { goal = exits()[0]; if (goal && !go(goal.x + goal.w / 2, goal.y + goal.h / 2)) goal = null; }
    }
    if (goal && !path && i % 30 === 0) { if (mode === 'loot') go(goal.x, goal.y); else go(goal.x + goal.w / 2, goal.y + goal.h / 2); }
    const itg = raid.interactTarget;
    if (goal && mode === 'loot' && itg && itg.obj === goal) { if (lock.isLocked(goal) && a.busy()) { st.move.x = st.move.y = 0; yield step; continue; } inp.press('interact'); path = null; st.move.x = st.move.y = 0; yield step; if (raid.unlocking) S.forced++; else if (lock.isLocked(goal)) { visited.add(goal); goal = null; } continue; }
    if (itg && itg.type === 'ground' && !visited.has(itg.obj) && itg.obj.grid.items.length === 1 && calm > 2) { const it = itg.obj.grid.items[0].it, dd = def(it); visited.add(itg.obj); if ((worth(it) > FLOOR || dd.type === 'med' || (dd.type === 'ammo' && cal().includes(dd.caliber))) && a.weight < 27) inp.press('interact'); }
    if (goal && mode === 'exit' && itg && itg.type === 'pay' && !goal.paid) inp.press('interact');
    if (path) {
      while (pi < path.length && Math.hypot(path[pi] - a.x, path[pi + 1] - a.y) < 10) pi += 2;
      if (pi < path.length) { const dx = path[pi] - a.x, dy = path[pi + 1] - a.y, d = Math.hypot(dx, dy) || 1; mx = dx / d; my = dy / d; if (mode === 'exit' && raid.t > sneakT && a.stamina > 45 && raid.timeLeft < 150) st.sprint = true; }
      else { if (mode === 'loot' && goal && !(itg && itg.obj === goal)) { visited.add(goal); goal = null; } path = null; }
    }
    if (i % 90 === 0) { if (Math.hypot(a.x - lx, a.y - ly) < 6 && !raid.extracting) { if (++stuck > 1) { if (goal && mode === 'loot') visited.add(goal); goal = null; path = null; hide = null; stuck = 0; } } else stuck = 0; lx = a.x; ly = a.y; }
    if (raid.t < sneakT) { st.sneak = true; }
    // looks left and right on the way, and towards shots
    lookT -= dt; if (lookT <= 0) { look = look == null ? (rng() < 0.5 ? 1 : -1) * (60 + 60 * rng()) * D : null; lookT = look == null ? 1.2 + 1.6 * rng() : 0.4 + 0.25 * rng(); }
    const face = raid.t - hitT < 4 && hitDir != null ? hitDir : null, mv = Math.hypot(mx, my) > 0.1;
    if (raid.extracting && !mv) { const an = raid.t * 1.3 % 6.28; st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); }
    else if (face != null) { st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(face); st.aim.y = Math.sin(face); }
    else if (look != null && mv) { const an = Math.atan2(my, mx) + look; st.aimActive = true; st.aimMag = 0.5; st.aim.x = Math.cos(an); st.aim.y = Math.sin(an); }
    st.move.x = mx; st.move.y = my;
    yield step;
  }

  if (o.career) return { result: result || { state: 'mia', kills: {}, xp: 0, map, seed, t: raid.t, log: [] }, t: raid.t, S, a, raid };
  // ------------------------------------------------------------------------------------------------ what it was worth
  const state = result ? result.state : 'timeout', alive = state === 'extracted', now = alive ? all() : allItems([L.pouch]);
  let sale = 0, rounds = 0, medCost = 0, repair = 0, clinic = 0, gearLoss = 0;
  const left = new Map(); for (const e of kit) if (def(e.id).stack) left.set(e.id, (left.get(e.id) || 0) + e.n);
  for (const it of now) {
    if (def(it).stack) { const own = Math.min(it.n, left.get(it.id) || 0); left.set(it.id, (left.get(it.id) || 0) - own); if (it.n > own) sale += prof.sellPrice({ ...it, n: it.n - own }, p); }
    else if (!kitU.has(it.u)) sale += prof.sellPrice({ ...it, g: undefined }, p);
  }
  const have = new Map(now.map((it) => [it.u, it]));
  for (const [id, k] of left) { const c = def(id).value * 1.25 * k; if (def(id).type === 'ammo') { if (alive) rounds += c; else gearLoss += c; } else gearLoss += c; }
  for (const e of kit) {
    if (def(e.id).stack) continue;
    const it = have.get(e.u), t = def(e.id).type;
    if (!it) { if (alive && (t === 'med' || t === 'throw' || t === 'food')) medCost += e.cost; else gearLoss += e.cost; } else if (e.q > (it.q ?? 1)) medCost += e.cost * (e.q - (it.q ?? 1)) / e.q;
  }
  if (alive) for (const k of ['primary', 'secondary', 'armor', 'helmet']) { const o = L[k] && kitU.has(L[k].u) && care.repairOffer(L[k], p); if (o) repair += o.cr; }
  p.inRaid = null; const cr = p.credits; p.credits = 1e6; care.bodyAfterRaid(p, alive ? 'extracted' : 'dead', result && result.body); const cl = care.clinicOffer(p); if (cl) clinic = cl.cr; p.credits = cr;
  const net = Math.round(sale - rounds - medCost - repair - clinic - gearLoss);
  return { seed, map, state, t: +raid.t.toFixed(1), kills: result ? result.kills : raid.stats.kills, loot: result ? result.lootValue : 0, killer: raid.stats.killer, diedOf: a.diedOf, fog: raid.cond.fog, gun: kit[0].id, armor: kit.some((e) => def(e.id).type === 'armor') ? def(kit.find((e) => def(e.id).type === 'armor').id).tier : 0,
    ...S, shots: raid.stats.shots, landed: raid.stats.hits, dmg: Math.round(raid.stats.dmgTaken), at: [ti(a.x), ti(a.y)], mode, kitCost: Math.round(kitCost), sale: Math.round(sale), rounds: Math.round(rounds), medCost: Math.round(medCost), repair: Math.round(repair), clinic: Math.round(clinic), gearLoss: Math.round(gearLoss), net, water: Math.round(a.body.water), skills: result ? result.skills : {} };
}

// ------------------------------------------------------------------------------------------------ what many raids add up to
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const med = (xs, q = 0.5) => { const s = xs.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN; };
const se = (xs) => { const m = mean(xs); return xs.length > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1) / xs.length) : 0; };
const pc = (x) => (100 * x).toFixed(0) + '%';
const count = (xs) => { const o = {}; for (const x of xs) o[x] = (o[x] || 0) + 1; return Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1])); };
const kinds = ['stray', 'warden', 'rival', 'boss'];
/** One line; – where nobody survived or nobody died. */
export function summary(rs) {
  const N = rs.length, al = rs.filter((r) => r.state === 'extracted'), s = al.length / N, e = Math.sqrt(s * (1 - s) / N);
  return `n=${N} survival ${pc(s)} ±${(100 * e).toFixed(1)} | t ${med(rs.map((r) => r.t)).toFixed(0)}s (alive ${med(al.map((r) => r.t)).toFixed(0)}, dead ${med(rs.filter((r) => r.state !== 'extracted').map((r) => r.t)).toFixed(0)}) | kills ${kinds.map((k) => k[0] + (mean(rs.map((r) => r.kills[k] || 0))).toFixed(1)).join(' ')} | hits ${mean(rs.map((r) => r.hits)).toFixed(1)} | net ${mean(rs.map((r) => r.net)).toFixed(0)} ±${se(rs.map((r) => r.net)).toFixed(0)}`.replaceAll('NaN', '–');
}
/** The whole table: how it ended, who killed, how long, how much, what it cost. */
export function report(rs) {
  const N = rs.length, al = rs.filter((r) => r.state === 'extracted'), de = rs.filter((r) => r.state !== 'extracted'), out = [summary(rs)];
  const kills = rs.reduce((a, r) => a + kinds.reduce((b, k) => b + (r.kills[k] || 0), 0), 0);
  out.push('  killed by ' + JSON.stringify(count(de.map((r) => (r.state === 'dead' ? (r.last.length ? r.last.at(-1)[1] : r.killer || '?') : r.state)))) + ' of ' + JSON.stringify(count(de.map((r) => r.diedOf || '?'))));
  out.push('  by gun ' + JSON.stringify(count(de.filter((r) => r.last.length).map((r) => r.last.at(-1)[2]))) + ', distance median ' + med(de.filter((r) => r.last.length).map((r) => r.last.at(-1)[3])) + ' m');
  const tt = de.map((r) => r.t); out.push('  time of death ' + [0.1, 0.25, 0.5, 0.75, 0.9].map((q) => med(tt, q).toFixed(0)).join('/') + ' s; raid length median ' + med(rs.map((r) => r.t)).toFixed(0) + ' s, survivors ' + [0.1, 0.5, 0.9].map((q) => med(al.map((r) => r.t), q).toFixed(0)).join('/') + ' s; on the way out when killed ' + pc(mean(de.map((r) => +(r.mode === 'exit')))));
  out.push(`  first enemy seen ${med(rs.filter((r) => r.firstSeen >= 0).map((r) => r.firstSeen)).toFixed(0)} s; nobody met ${pc(mean(rs.map((r) => +(r.met === 0))))}; no fight ${pc(mean(rs.map((r) => +(r.shots === 0 && r.hits === 0))))}; enemies met ${mean(rs.map((r) => r.met)).toFixed(1)}; boss seen ${pc(mean(rs.map((r) => +r.bossSeen)))}; fights ${mean(rs.map((r) => r.fights)).toFixed(1)}`);
  out.push(`  hits taken ${mean(rs.map((r) => r.hits)).toFixed(1)} (dmg ${mean(rs.map((r) => r.dmg)).toFixed(0)}); from somebody seen ${pc(rs.reduce((a, r) => a + r.hitSeen, 0) / Math.max(1, rs.reduce((a, r) => a + r.hits, 0)))}, only heard ${pc(rs.reduce((a, r) => a + r.hitHeard, 0) / Math.max(1, rs.reduce((a, r) => a + r.hits, 0)))}; death by somebody never seen or heard ${de.filter((r) => r.last.length && r.last.at(-1)[6] === 0).length}`);
  out.push(`  meds used ${mean(rs.map((r) => r.meds)).toFixed(1)}; kills ${(kills / N).toFixed(2)} (${kinds.map((k) => k + ' ' + mean(rs.map((r) => r.kills[k] || 0)).toFixed(2)).join(', ')}); shots per kill ${(rs.reduce((a, r) => a + r.shots, 0) / Math.max(1, kills)).toFixed(1)}; shots that hit ${pc(rs.reduce((a, r) => a + r.landed, 0) / Math.max(1, rs.reduce((a, r) => a + r.shots, 0)))}; jams ${mean(rs.map((r) => r.jams)).toFixed(2)}; enemy throws ${mean(rs.map((r) => r.nades)).toFixed(2)}; own ${mean(rs.map((r) => r.thrown)).toFixed(2)}+${mean(rs.map((r) => r.smokes)).toFixed(2)}`);
  out.push(`  containers ${mean(rs.map((r) => r.opened)).toFixed(1)} (survivors ${mean(al.map((r) => r.opened)).toFixed(1)}, tiers ${[1, 2, 3].map((k) => mean(rs.map((r) => r.tiers[k])).toFixed(1)).join('/')}); corpses ${mean(rs.map((r) => r.corpses)).toFixed(1)}; locks ${mean(rs.map((r) => r.forced)).toFixed(2)}; fled ${mean(rs.map((r) => r.fled)).toFixed(1)}`);
  out.push(`  CR: kit ${mean(rs.map((r) => r.kitCost)).toFixed(0)}; loot of a survivor ${mean(al.map((r) => r.loot)).toFixed(0)} (sells for ${mean(al.map((r) => r.sale)).toFixed(0)}); per raid: sale +${mean(rs.map((r) => r.sale)).toFixed(0)}, gear −${mean(rs.map((r) => r.gearLoss)).toFixed(0)}, rounds −${mean(rs.map((r) => r.rounds)).toFixed(0)}, meds −${mean(rs.map((r) => r.medCost)).toFixed(0)}, repair −${mean(rs.map((r) => r.repair)).toFixed(0)}, clinic −${mean(rs.map((r) => r.clinic)).toFixed(0)} → net ${mean(rs.map((r) => r.net)).toFixed(0)} ±${se(rs.map((r) => r.net)).toFixed(0)}`);
  return out.join('\n').replaceAll('NaN', '–');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (args[0] === 'atoll') {
    const { run, report } = await import('./atollplay.mjs');
    const kit = opt('kit', 'best'), skills = Number(opt('skills', '30')), rs = [];
    for (let i = 0; i < Number(args[1] || 150); i++) {
      const seed = Number(opt('from', 1)) + i * 13;
      if (TRACE !== null && TRACE !== seed) continue;
      rs.push(run(seed, { kit, skills, fog: opt('fog'), trace: TRACE === seed }));
      if (process.argv.includes('--log')) console.log(JSON.stringify(rs.at(-1)));
    }
    if (rs.length) console.log('atoll ' + kit + ' Lv' + skills, JSON.stringify(report(rs)));
  } else runStandard();
}

function runStandard() {
  const [mapId = 'port', n = '60'] = args, kitId = opt('kit', KITS[mapId] ? mapId : 'shipyard'), rs = [], t0 = Date.now();
  if (!KITS[kitId]) throw new Error('--kit: one of ' + Object.keys(KITS).join(', '));
  for (let s = 0; s < Number(n); s++) {
    const seed = Number(opt('from', 1)) + s * 13;
    if (TRACE != null && seed !== TRACE) continue;
    rs.push(play(train(outfit(kitId, makeRng(seed * 31 + 7)), opt('skills')), mapId, seed, { K: KITS[kitId], fog: opt('fog', undefined) }));
    if (process.argv.includes('--log')) console.log(JSON.stringify(rs.at(-1)));
  }
  if (rs.length) console.log(mapId + ', kit ' + kitId + (opt('fog') ? ', ' + opt('fog') : '') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)\n' + report(rs));
}
