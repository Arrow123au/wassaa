// Things that are thrown (core): grenades in flight, and what they leave behind (smoke, fire, gas, light), for the player
// and for enemies. kinds: frag smoke flash fire decoy gas flare (def.type 'throw', docs/CATALOG.md). No DOM access.
//   raid.thrown  [{ id, d (definition), kind, x, y, sx, sy, tx, ty, t, fly, fuse, by, spin }]  in the air or on the ground
//   raid.clouds  [{ id, kind: 'smoke'|'fire'|'gas'|'flare', d, x, y, r, R, t, dur, by, dps }]  R: full radius, r: now
//   raid.blind   { t, dur } while the player sees nothing after a flash
import { TILE, NOISE } from '../config.js';
import { def } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { angleDiff, clamp, dist2 } from '../core/util.js';
import { emit } from '../core/events.js';
import { bleeds, condition, dead as bodyDead, hurt, hurtAll } from './body.js';
import { counts } from './party.js';

const T = TILE;
const SPEED = 540;              // px/s of the throw
export const flight = (d, dist) => d.cast ? Math.max(.16, dist / 820) : Math.max(.22, dist / SPEED);
export const arcHeight = (d, fly) => d.cast ? Math.min(22, 7 + fly * 24) : Math.min(46, 12 + fly * 40);
const WIND_UP = 0.38;           // s until it leaves the hand
const GROW = 1.6, FADE = 3;     // s: a cloud spreads and thins out
const TICK = 0.5;               // s between two doses of fire and gas
const ORDER = { frag: 0, fire: 1, flash: 2, smoke: 3, gas: 4, decoy: 5, flare: 6 };
let _id = 1;

/** Throwables an actor carries: [{ id, d, n, it }], one entry per kind of item, in a fixed order. */
export function carriedThrows(a) {
  const by = new Map();
  for (const it of allItems(a.carriedGrids())) {
    const d = def(it);
    if (d.type !== 'throw') continue;
    const e = by.get(it.id);
    if (e) e.n += it.n || 1; else by.set(it.id, { id: it.id, d, n: it.n || 1, it });
  }
  return [...by.values()].sort((x, y) => (ORDER[x.d.kind] ?? 9) - (ORDER[y.d.kind] ?? 9) || (y.d.value || 0) - (x.d.value || 0));
}

/** The throwable the player would throw next (p.throwId, else the first one), or null. */
export function throwPick(p) {
  const all = carriedThrows(p);
  return all.find((e) => e.id === p.throwId) || all[0] || null;
}

/** Take the next kind of throwable in hand. */
export function cycleThrow(p) {
  const all = carriedThrows(p);
  if (!all.length) return null;
  const e = all[(all.findIndex((x) => x.id === p.throwId) + 1) % all.length];
  p.throwId = e.id;
  return e;
}

/** How far this actor throws it, in px: a hurt arm and an empty stomach shorten the throw. */
export function throwRange(a, d) { return (d.thr || 10) * T * (a.fit ? (a.fit.arms ? 0.7 : 1) * (1 + a.fit.toss / 100) : 1); }

/** Where something thrown towards (x, y) comes down: not farther than the arm, not through a wall. */
export function landing(raid, a, d, x, y) {
  const dx = x - a.x, dy = y - a.y, l = Math.hypot(dx, dy) || 1;
  const reach = Math.min(l, throwRange(a, d)), ux = dx / l, uy = dy / l;
  let lo = 0, hi = reach;
  if (!raid.map.raySight(a.x, a.y, a.x + ux * reach, a.y + uy * reach)) {
    for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (raid.map.raySight(a.x, a.y, a.x + ux * m, a.y + uy * m)) lo = m; else hi = m; }
    lo = Math.max(0, lo - 7);     // it bounces off
  } else lo = reach;
  return { x: a.x + ux * lo, y: a.y + uy * lo };
}

/**
 * Where the player's throw goes: along the dragged stick (vec: |v| 0..1 of the range), at the cursor, or, for a mere tap, at the
 * nearest enemy in sight, else half the range ahead.
 */
export function throwTarget(raid, p, d, vec) {
  const R = throwRange(p, d);
  if (vec && Math.hypot(vec.x, vec.y) > 0.12) return landing(raid, p, d, p.x + vec.x * R, p.y + vec.y * R);
  let best = null, bd = R * R * 1.1;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer || !raid.hostile(p, a)) continue;
    const q = dist2(p.x, p.y, a.x, a.y);
    if (q < bd) { bd = q; best = a; }
  }
  if (best) return landing(raid, p, d, best.x, best.y);
  return landing(raid, p, d, p.x + Math.cos(p.aim) * R * 0.55, p.y + Math.sin(p.aim) * R * 0.55);
}

/** Begin a throw: the wind-up. The item leaves the bags when it leaves the hand. */
export function startThrow(raid, a, it, x, y) {
  if (a.dead || a.toss || a.swap || !it) return false;
  if (a.heal) a.cancelHeal();
  a.reload = null; a.burst = 0;
  a.toss = { t: 0, total: WIND_UP * (a.fit ? a.fit.hands : 1) / (1 + a.sk.throw.wind), it, x, y };
  if (a.kind === 'player') a.face = a.aim = Math.atan2(y - a.y, x - a.x);
  emit('toss', { a, phase: 'start', it });
  return true;
}

/** The wind-up is over (called by Actor.tick). */
export function finishThrow(raid, a) {
  const { it, x, y } = a.toss;
  a.toss = null;
  const d = def(it);
  if (a.kind === 'player') {
    if (!allItems(a.carriedGrids()).includes(it)) return;
    raid.carried?.set(it.id, (raid.carried.get(it.id) || 0) - 1);
  }
  if (it.n > 1) it.n--; else a.removeCarried(it);
  a.refreshLoad();
  const to = landing(raid, a, d, x, y), dist = Math.hypot(to.x - a.x, to.y - a.y);
  raid.thrown.push({ id: _id++, d, kind: d.kind, x: a.x, y: a.y, sx: a.x, sy: a.y, tx: to.x, ty: to.y, t: 0, fly: flight(d, dist), fuse: d.fuse || 0.1, by: a, landed: false });
  raid.emitNoise(a.x, a.y, 130, 'throw', a);
  emit('toss', { a, phase: 'out', it, kind: d.kind });
}

/**
 * Something that `by` has thrown on another page, `ago` s since then: o = { id: the item, x, y, tx, ty, fuse }. It flies and goes off here as well, and `ahead` s
 * sooner than that. For so much less time it lies on the ground, because one wants to see it come; and what goes off as it lands is half on its way at most.
 */
export function showThrow(raid, by, o, ago = 0, ahead = 0) {
  const d = def(o.id);
  if (d.type !== 'throw') return false;
  const fly = flight(d, Math.hypot(o.tx - o.x, o.ty - o.y)), less = clamp(o.fuse - fly, 0, ahead);
  by.toss = null;
  raid.thrown.push({ id: _id++, d, kind: d.kind, x: o.x, y: o.y, sx: o.x, sy: o.y, tx: o.tx, ty: o.ty, t: Math.max(0, ago) + Math.min(ahead - less, fly / 2), fly, fuse: o.fuse - less, by, landed: false });
  raid.emitNoise(by.x, by.y, 130, 'throw', by);
  emit('toss', { a: by, phase: 'out', it: null, kind: d.kind });
  return true;
}

/** Everything thrown and everything it left behind, one step on. */
export function updateThrown(raid, dt) {
  for (let i = raid.thrown.length - 1; i >= 0; i--) {
    const g = raid.thrown[i];
    g.t += dt;
    const k = Math.min(1, g.t / g.fly);
    g.x = g.sx + (g.tx - g.sx) * k; g.y = g.sy + (g.ty - g.sy) * k;
    g.z = Math.sin(k * Math.PI) * arcHeight(g.d, g.fly);       // height above the ground, for the picture
    if (k >= 1 && !g.landed) {
      g.landed = true; g.z = 0;
      raid.emitNoise(g.x, g.y, 190, 'throw', g.by);
      emit('bounce', { x: g.x, y: g.y, kind: g.kind, surface: raid.map.surfaceAt(g.x, g.y) });
    }
    if (g.t >= Math.max(g.fuse, g.fly) && (g.kind !== 'decoy' || decoy(raid, g, dt))) { raid.thrown.splice(i, 1); if (g.kind !== 'decoy') goOff(raid, g); }
  }
  for (let i = raid.clouds.length - 1; i >= 0; i--) {
    const c = raid.clouds[i];
    c.t += dt;
    if (c.t >= c.dur) { raid.clouds.splice(i, 1); continue; }
    c.r = c.R * Math.min(1, 0.25 + 0.75 * c.t / GROW) * (c.kind === 'smoke' || c.kind === 'gas' ? Math.min(1, 0.35 + (c.dur - c.t) / FADE) : 1);
    if (c.dps > 0 && (c.next -= dt) <= 0) { c.next = TICK; dose(raid, c); }
  }
  if (raid.blind && (raid.blind.t += dt) >= raid.blind.dur) raid.blind = null;
}

/** How far a decoy is heard: rad=8 is as loud as a rifle. */
export const decoyReach = (d) => NOISE.shot.rifle * (d.rad || 8) / 8;
/** A decoy cracks like a gun until its battery is empty. Returns true when it is. */
function decoy(raid, g, dt) {
  g.live = (g.live || 0) + dt;
  g.next = (g.next ?? 0) - dt;
  if (g.next <= 0) {
    g.next = raid.rng.range(0.16, 0.9);
    raid.emitNoise(g.x, g.y, decoyReach(g.d), 'shot', null);
    emit('decoy', { x: g.x, y: g.y });
  }
  return g.live >= (g.d.dur || 10);
}

const cloud = (raid, g, kind, more) => {
  const c = { id: _id++, kind, d: g.d, x: g.x, y: g.y, r: 0, R: (g.d.rad || 3) * T, t: 0, dur: g.d.dur || 12, by: g.by, dps: 0, next: 0, ...more };
  raid.clouds.push(c);
  return c;
};

function goOff(raid, g) {
  const { d, x, y, by } = g, R = (d.rad || 4) * T;
  emit('boom', { x, y, kind: g.kind, r: R, dur: d.dur || 0, by });
  switch (g.kind) {
    case 'frag': raid.emitNoise(x, y, 1700, 'shot', by); blast(raid, g, R); break;
    case 'flash': raid.emitNoise(x, y, 1100, 'shot', by); flash(raid, g, R); break;
    case 'smoke': raid.emitNoise(x, y, 260, 'throw', by); cloud(raid, g, 'smoke'); break;
    case 'gas': raid.emitNoise(x, y, 260, 'throw', by); cloud(raid, g, 'gas', { dps: d.dmg || 8 }); break;
    case 'fire': raid.emitNoise(x, y, 520, 'throw', by); cloud(raid, g, 'fire', { dps: d.dmg || 22 }); break;
    case 'flare': raid.emitNoise(x, y, 15 * T, 'signal', null); cloud(raid, g, 'flare'); break;
  }
}

/** Is there something solid (1) or low cover (0.35) between the blast and an actor? 0 = open. */
function shelter(raid, x, y, a) {
  if (!raid.map.raySight(x, y, a.x, a.y)) return 1;
  return raid.map.rayBullet(x, y, a.x, a.y, -1e6, -1e6).hit ? 0.65 : 0;
}

/**
 * Does this page decide what a grenade, fire or gas of `by` does to a? It bursts on every page: my own hurts me and the enemies me on mine,
 * what the enemies suffer is known where they think, and nobody is hurt by another one of the people. In a trial they neither hurt nor suffer.
 */
const touches = (raid, a, by) => counts(a) && !(raid.trial && (a.kind === 'player' || by?.kind === 'player')) && (a.kind !== 'player' ? raid.world !== 'shown' : a === raid.player && (!by || by === a || by.kind !== 'player'));
/**
 * Where another page thinks for the enemies, what my throw does to one of them is worked out there. Here I only see that it has met him, and it is remembered: if he
 * dies of it, it was I (Raid.kill), and with a throw. n: about how much it takes off.
 * But over a slow line he may be a few steps from where I see him: whoever is near it may have been in it, and then the word of that page counts (thrownAt: js/net/coworld.js).
 */
const meets = (raid, a, by) => raid.co && raid.world === 'shown' && by === raid.player && a.kind === 'ai' && counts(a);
const ASTRAY = 8 * T;             // px
/** Will something of mine go off near him that is still in the air here, or lies there? Where the enemies are thought for it may have gone off already. */
export const nearing = (raid, a) => raid.thrown.some((g) => g.by === raid.player && dist2(g.tx, g.ty, a.x, a.y) < ((g.d.rad || 4) * T + ASTRAY) ** 2);
const SOON = 0.4, LATER = 0.8;    // s: on the page of whoever has thrown it, and on the others, which have seen him throw it later still
/** Somebody has died at (x, y) by the hand of `by`. If a throw of his is about to go off there, it has done so already where the enemies are thought for: now it does here, and he falls after it. */
export function overdue(raid, by, x, y) {
  const soon = by === raid.player ? SOON : LATER;
  for (const g of raid.thrown.slice()) if (g.by === by && DREAD[g.kind] && Math.max(g.fuse, g.fly) - g.t < soon && dist2(g.tx, g.ty, x, y) < (((g.d.rad || 4) + 1) * T) ** 2) {
    raid.thrown.splice(raid.thrown.indexOf(g), 1); g.x = g.tx; g.y = g.ty;
    goOff(raid, g);
  }
}
function met(raid, a, n) { a.lastHit = { zone: 'torso', cls: 'throw', m: 0 }; raid.stats.dmgDealt += Math.min(n, a.hp); }

/** Splinters: the nearer, the more of them, and the harder they hit. */
function blast(raid, g, R) {
  const { x, y, d, by } = g;
  for (const a of raid.actors.slice()) {
    const mine = meets(raid, a, by);
    if (!mine && !touches(raid, a, by)) continue;
    const l = Math.hypot(a.x - x, a.y - y);
    if (mine && l < R + ASTRAY) a.thrownAt = true;
    if (l > R + a.r) continue;
    const s = shelter(raid, x, y, a);
    if (s >= 1) continue;
    const k = clamp(1 - l / R, 0, 1), n = Math.max(1, Math.round((2 + 4 * k) * (1 - s)));
    if (mine) {
      const dmg = n * (d.dmg || 110) * (0.12 + 0.4 * k) * 0.7;   // (some of it always stays in the plates)
      met(raid, a, dmg);
      emit('hit', { target: a, from: by, zone: 'torso', dmg, blocked: false, armored: false, own: false, x: a.x, y: a.y, ang: Math.atan2(a.y - y, a.x - x), seen: true });
      continue;
    }
    const ang = Math.atan2(a.y - y, a.x - x), before = a.hp, soft = (a.fit ? 1 - a.fit.blast / 100 : 1) * (by === a && a.sk.throw.top ? 0.5 : 1);
    for (let i = 0; i < n && !a.dead; i++) {
      a.takeHit(raid, { dmg: (d.dmg || 110) * (0.12 + 0.4 * k) * soft, pen: d.pen || 20, armorDmg: 0.5, from: by === a ? null : by, ang, x: a.x - Math.cos(ang) * a.r, y: a.y - Math.sin(ang) * a.r, frag: 10, cls: 'throw' });
    }
    if (!a.dead) a.stun = Math.max(a.stun || 0, (0.5 + 1.1 * k) * soft);
    if (by === raid.player && a !== by) raid.stats.dmgDealt += Math.max(0, before - Math.max(0, a.hp));
    if (a === raid.player) { raid.stats.dmgTaken += Math.max(0, before - Math.max(0, a.hp)); raid.suppress = 1; }
  }
}

/** Light and bang: whoever looks at it is blind for a while, everybody near is dazed. (An enemy whom another page thinks for only looks like it here: he is blind where he thinks.) */
function flash(raid, g, R) {
  for (const a of raid.actors) {
    if (!touches(raid, a, g.by) && !(raid.co && a.kind === 'ai' && counts(a))) continue;
    const l = Math.hypot(a.x - g.x, a.y - g.y);
    if (l > R || !raid.los(g.x, g.y, a.x, a.y)) continue;
    const off = Math.abs(angleDiff(a.face, Math.atan2(g.y - a.y, g.x - a.x)));
    const k = (1 - 0.55 * l / R) * (off < 1.15 ? 1 : off < 1.9 ? 0.55 : 0.25) * (1 - clamp(a.kind === 'player' ? a.feels('flash') : 0, 0, 95) / 100);
    const s = (g.d.dur || 5) * k;
    if (s < 0.4) continue;
    a.stun = Math.max(a.stun || 0, s * 0.8);
    if (a === raid.player) { raid.blind = { t: 0, dur: s }; emit('flashed', { dur: s }); } else a.blindT = Math.max(a.blindT || 0, s);
  }
}

/** Half a second in a fire or in gas. */
function dose(raid, c) {
  for (const a of raid.actors) {
    const mine = meets(raid, a, c.by);
    if (mine && dist2(a.x, a.y, c.x, c.y) < (c.r + ASTRAY) ** 2) a.thrownAt = true;
    if ((!mine && !touches(raid, a, c.by)) || dist2(a.x, a.y, c.x, c.y) > c.r * c.r || !raid.map.raySight(c.x, c.y, a.x, a.y)) continue;
    let n = c.dps * TICK;
    if (mine) { met(raid, a, n); emit('burn', { a, kind: c.kind, dmg: n, c }); continue; }
    if (c.kind === 'gas') { n *= 1 - clamp(a.kind === 'player' ? a.feels('fog') : a.helmetTier >= 4 ? 40 : 0, -40, 95) / 100; a.stun = Math.max(a.stun || 0, 0.4); if (a !== raid.player) a.blindT = Math.max(a.blindT || 0, 0.6); }
    if (n <= 0.05) continue;
    a.hurtT = 0;
    if (c.by && c.by !== a) a.lastAttacker = c.by;
    if (a.body) {
      if (a.god || a.safeT > 0) continue;
      if (c.kind === 'gas') hurtAll(a.body, n); else { hurt(a.body, raid.rng() < 0.5 ? 'legL' : 'legR', n * 0.7); hurt(a.body, 'belly', n * 0.3); }
      a.bleed = bleeds(a.body); a.fit = condition(a.body);
      raid.stats.dmgTaken += n;
      if (a.heal) a.cancelHeal();
      emit('burn', { a, kind: c.kind, dmg: n, c });
      if (bodyDead(a.body)) { a.diedOf = c.kind; raid.kill(a, c.by === a ? null : c.by); }
    } else {
      a.hp -= n;
      if (c.by?.kind === 'player') a.dealt[c.by.seat] += n;
      if (c.by === raid.player) { a.lastHit = { zone: 'torso', cls: 'throw', m: 0 }; raid.stats.dmgDealt += n; }
      emit('burn', { a, kind: c.kind, dmg: n, c });
      if (a.hp <= 0) raid.kill(a, c.by);
    }
  }
}

/** Does smoke hide (x1, y1) from (x0, y0)? Two people inside the same cloud still see each other from close by. */
export function smoked(raid, x0, y0, x1, y1) {
  const cs = raid.clouds;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (c.kind !== 'smoke') continue;
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy, r2 = c.r * c.r * 0.8;
    if (l2 < 52 * 52) continue;
    const t = clamp(((c.x - x0) * dx + (c.y - y0) * dy) / (l2 || 1), 0, 1);
    const ex = x0 + dx * t - c.x, ey = y0 + dy * t - c.y;
    if (ex * ex + ey * ey < r2) return true;
  }
  return false;
}

const DREAD = { frag: 1.25, flash: 0, fire: 1, gas: 1, smoke: 0, decoy: 0, flare: 0 };
/**
 * The nearest thing an actor should get away from: { x, y, r } (px), or null. Enemies need a moment to notice a grenade, at best `notice`
 * seconds, and now and then nearly the whole fuse: up to its `daze`-fold, drawn once for every grenade and everybody near it. (If they
 * always ran in time, no throw would ever hurt anybody.)
 */
export function danger(raid, a, notice = 0.45, daze = 0) {
  let best = null, bd = Infinity;
  for (const g of raid.thrown) {
    if (!g.landed || !DREAD[g.kind] || g.t - g.fly < notice) continue;
    const r = (g.d.rad || 4) * T * DREAD[g.kind], q = dist2(a.x, a.y, g.x, g.y);
    if (q >= r * r || q >= bd || !raid.map.raySight(g.x, g.y, a.x, a.y)) continue;
    if (daze) {
      const seen = g.seen || (g.seen = new Map());
      if (!seen.has(a)) seen.set(a, daze * raid.rng() * (g.fuse - g.fly));
      if (g.t - g.fly < seen.get(a)) continue;
    }
    bd = q; best = { x: g.x, y: g.y, r, kind: g.kind };
  }
  for (const c of raid.clouds) {
    if (!(c.dps > 0)) continue;
    const r = c.r + 14, q = dist2(a.x, a.y, c.x, c.y);
    if (q < r * r && q < bd) { bd = q; best = { x: c.x, y: c.y, r, kind: c.kind }; }
  }
  return best;
}
