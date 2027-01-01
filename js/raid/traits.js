// The rules behind the 持ち味 of a gun (js/data/traits.js) and behind marked and stopping rounds (core). They hold for the runner
// only: enemies use the same guns without them, so that a raid does not get harder with every new gun. No DOM access.
// actor.js asks before and at the shot, combat.js when the round meets somebody or something, ai.js and raid.js read what
// it left behind: a.slowT (s, slow on his feet), a.markT / a.pinT (raid time until which he glows / keeps his head down).
import { TRAITS } from '../data/traits.js';
import { TILE } from '../config.js';
import { GUN_SKILL, gunSkill } from '../game/skills.js';
import { gunDef } from '../game/gun.js';
import { issuedRounds } from '../game/itemutil.js';

const R = TRAITS;
const AMMO_MARK = 3;                    // s: a hit with a tracer (lit=1)
const BOSS = 0.5;                       // he is only half as impressed
const ASLEEP = 5;                       // s without a hit until somebody can be surprised again
const DRAWN = 1, FRESH = 0.4;           // s after drawing, and what is left of the spread of that first shot (Lv 30 of 拳銃)
const POISE = 1, POISED = 0.5;          // s on the spot and without a shot, and the same (Lv 30 of 狙撃)
const GLIDE = 0.5;                      // of what moving adds to the spread (Lv 30 of 短機関銃)
/** Rounds fired per gun, for the free fourth one. It is not saved: no reason to reload the page. */
const COUNT = new WeakMap();
/** gun with 分捕り → { ammo id: [rounds fired and not yet back, how many of them of free issue] }: what comes back is what has left, or a single precious round would bring a magazine of its kind */
const SPENT = new WeakMap();

/** The trait of the gun in the runner's hand: an id of TRAITS, or ''. Those of the others do their work on their own pages. */
export const handTrait = (a, d) => (a.kind === 'player' && !a.remote && d && d.tr) || '';

/** What the runner's skill with this gun leaves of the spread that moving adds (also for the crosshair, render.js). */
export const steadyFeet = (a, d) => (1 + gunSkill(a, d).move) * (d.wclass === 'smg' && gunSkill(a, d).top ? GLIDE : 1);

/**
 * What the trait, and the skill with this kind of gun, change about the shot that is about to leave: { spread, move, bloom, dmg, rate,
 * free, calm } – factors of the standing spread, of what moving adds, of the recoil, of the damage and of the rate of fire; free: it
 * costs no round; calm: wounds and breath do not count. The object is shared: read it at once.
 */
const SHOT = { spread: 1, move: 1, bloom: 1, dmg: 1, rate: 1, free: false, calm: false };
export function shotTrait(raid, a, w, d) {
  const o = SHOT, id = handTrait(a, d), t = raid.t || 0;
  o.spread = o.move = o.bloom = o.dmg = o.rate = 1; o.free = o.calm = false;
  // an unbroken burst: the same gun, and no pause worth the name
  const run = a.run || (a.run = { w: null, n: 0, t: -99 });
  const gap = run.w === w ? t - run.t : 99;
  run.n = gap < 60 / (d.rpm || 300) + 0.2 ? run.n + 1 : 0;
  run.w = w; run.t = t;
  const drawn = t - a.drawnT, q = R[id];
  if (id) switch (id) {
    case 'first': if (gap >= q.wait) o.spread = o.move = q.k; break;
    case 'rest': if (a.stillT >= q.wait) o.bloom = q.k; break;
    case 'stride': o.move = q.k; break;
    case 'spin': o.rate = 1 + Math.min(q.max, q.step * run.n); break;
    case 'groove': if (run.n >= q.from) { o.spread = q.k; o.bloom = q.bloom; } break;
    case 'last': if (w.ld.n <= Math.max(1, Math.round(d.mag * q.part))) o.dmg = q.k; break;
    case 'thrift': { const n = (COUNT.get(w) || 0) + 1; COUNT.set(w, n); o.free = n % q.every === 0; break; }
    case 'snap': if (t - a.drawnT < q.s) { o.spread = o.move = q.spread; a.drawnT = -99; } break;
    case 'steady': o.calm = true; break;
    default: fresh(raid, a, w, id, q, o); break;
  }
  o.move *= steadyFeet(a, d);
  if (gunSkill(a, d).top) {              // the special effects of the guns; the others: arm() below and Raid.kill
    if (d.wclass === 'pistol' && drawn < DRAWN) { o.spread *= FRESH; o.move *= FRESH; a.drawnT = -99; }
    if (GUN_SKILL[d.wclass] === 'far' && a.stillT >= POISE && gap >= POISE) o.spread *= POISED;
  }
  return o;
}

/** Marks the round b, fresh out of the barrel: only these ids do something on the way or at the end of it. shove: it staggers whom it hits, whatever it is. */
const ON_WAY = new Set(['ambush', 'shove', 'slow', 'shred', 'gash', 'trace', 'bore', 'rico', 'near', 'far', 'pin', 'dawn', 'chain', 'whole', 'finish']);
export function arm(b, id, ammo, shove = false) {
  b.tr = ON_WAY.has(id) ? id : '';
  b.lit = !!ammo.lit; b.stop = !!ammo.stop || shove;
}

/** Has he no idea that somebody is about to shoot him? All pellets of one shell find him equally surprised. */
function unaware(b, a) {
  const br = a.brain;
  if (!br) return false;
  if (b.shot != null && a.fooled === b.shot) return true;
  if (br.state === 'combat' || br.state === 'search' || a.hurtT < ASLEEP) return false;
  a.fooled = b.shot;
  return true;
}

/** Just before the round b meets a at m metres: what it is worth. h (the hit for takeHit) is changed in place; own: the 持ち味 made it stronger (the hit marker shows it). */
export function meet(b, a, h) {
  const q = R[b.tr];
  switch (b.tr) {
    case 'ambush': if (unaware(b, a)) { h.dmg *= q.k; h.own = 1; } break;
    case 'near': if (h.m <= q.m) { h.dmg *= q.k; h.own = 1; } break;
    case 'far': if (h.m >= q.m) { h.dmg *= q.k; h.own = 1; } break;
    case 'shred': h.armorDmg *= q.k; break;
    case 'gash': h.frag += q.frag; break;
    default: if (q) worth(b, a, h, q); break;
  }
}

function stagger(raid, a) {
  if (raid.t < (a.shoveT || 0)) return;
  const q = R.shove, k = a.faction === 'boss' ? BOSS : 1;
  a.shoveT = raid.t + q.every;
  a.stun = Math.max(a.stun, q.s * k);
  if (a.brain) { a.brain.settle *= 1 - 0.5 * k; a.brain.burstLeft = 0; }
}

/** The round b has hit a, who is still alive. */
export function leave(raid, b, a) {
  const k = a.faction === 'boss' ? BOSS : 1;
  if (b.tr === 'shove' || b.stop) stagger(raid, a);
  if (b.tr === 'slow') a.slowT = Math.max(a.slowT, R.slow.s * k);
  const glow = b.tr === 'trace' || b.tr === 'dawn' ? R[b.tr].s : b.lit ? AMMO_MARK : 0;      // seen by the one who shot: nothing that the others would have to be told
  if (glow) a.markT = Math.max(a.markT, raid.t + glow);
  if (b.tr === 'pin') hold(raid, a);
}

/** Keep your head down: no shot for a moment, and the aim starts anew. */
function hold(raid, a) {
  if (raid.t < (a.pinNext || 0) || !a.brain) return;
  const q = R.pin, k = a.faction === 'boss' ? BOSS : 1;
  a.pinNext = raid.t + q.every;
  a.pinT = raid.t + q.s * k;
  a.brain.settle *= 1 - 0.5 * k; a.brain.burstLeft = 0;
}
const PIN2 = (R.pin.m * TILE) ** 2;
/** A round of a pinning gun flies from (x0, y0) to (x1, y1): everybody close to its way ducks. */
export function graze(raid, b, x0, y0, x1, y1) {
  if (raid.world === 'shown') return;                            // he keeps his head down where he thinks
  const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
  for (const a of raid.actors) {
    if (a.dead || a === b.owner || !raid.hostile(b.owner, a)) continue;
    let t = ((a.x - x0) * dx + (a.y - y0) * dy) / l;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = x0 + dx * t - a.x, ey = y0 + dy * t - a.y;
    if (ex * ex + ey * ey < PIN2) hold(raid, a);
  }
}

/** Off the wall at (x, y) with the normal (nx, ny): the round flies on, once. */
export function bounce(b, x, y, nx, ny) {
  if (b.tr !== 'rico' || b.jumped || (!nx && !ny)) return false;
  const v = 2 * (b.vx * nx + b.vy * ny);
  b.vx -= v * nx; b.vy -= v * ny;
  b.jumped = true; b.dmg *= R.rico.k;
  b.x = x + nx * 0.6; b.y = y + ny * 0.6;
  b.ox = b.x; b.oy = b.y;               // from here on it counts as fired from the wall
  return true;
}

/** These rounds do not stop at low cover. */
export const over = (b) => b.tr === 'bore' || b.tr === 'dawn';
/** Through the first body and on: true if the round lives on. */
export function pass(b, a, x, y) {
  if (b.tr !== 'bore' || b.thru) return false;
  b.thru = a; b.dmg *= R.bore.k;
  b.x = x; b.y = y;
  return true;
}

// ------------------------------------------------------------------ the eight of 霧が晴れる日
/** What they change about the shot that is about to leave (shotTrait). */
function fresh(raid, a, w, id, q, o) {
  switch (id) {
    case 'beat': { const n = (COUNT.get(w) || 0) + 1; COUNT.set(w, n); if (n % q.every === 0) o.dmg = q.k; break; }
    case 'spoil': { const l = SPENT.get(w) || {}, s = l[w.ld.a] ||= [0, 0]; SPENT.set(w, l); s[0]++; if (issuedRounds(w) >= w.ld.n) s[1]++; break; }
    case 'grudge': if (a.hurtT < q.s) o.dmg = q.k; break;
    case 'gloom': if (raid.cond && raid.cond.fog !== 'light') o.spread = o.move = o.bloom = q.k; break;
    case 'crouch': if (a.sneaking) o.spread = o.move = o.bloom = q.k; break;
    default: break;
  }
}

/** What the round b is worth to a (meet). The pellets of one shell count as one shot, whatever the first of them has done to him. */
function worth(b, a, h, q) {
  let k = 1;
  if (b.tr === 'chain') {                                         // who it was, how many shots in a row, and the last of them
    const run = b.owner.chain || (b.owner.chain = { on: null, n: 0, shot: null });
    if (run.on !== a) { run.on = a; run.n = 0; } else if (b.shot == null || run.shot !== b.shot) run.n++;
    run.shot = b.shot;
    k = 1 + Math.min(q.max, q.step * run.n);
  } else if (b.tr === 'whole') {
    if (a.hp >= a.maxHp) a.wholeT = b.shot;
    if (a.hp >= a.maxHp || (b.shot != null && a.wholeT === b.shot)) k = q.k;
  } else if (b.tr === 'finish' && a.hp < a.maxHp * q.part) k = a.faction === 'boss' ? 1 + (q.k - 1) * BOSS : q.k;
  if (k > 1) { h.dmg *= k; h.own = 1; }
}

/** The runner has brought down a: a gun with 分捕り gets back some of the rounds it has fired. They are as much his own as before. */
export function regain(raid, me, a) {
  const w = me.activeWeapon(), d = w && gunDef(w);
  if (!d || handTrait(me, d) !== 'spoil' || !w.ld?.a || a.lastHit?.cls !== d.wclass) return;
  const s = SPENT.get(w)?.[w.ld.a], n = s ? Math.min(d.mag - w.ld.n, Math.ceil(d.mag * R.spoil.part), s[0]) : 0, free = Math.min(n, s?.[1] || 0);
  if (!(n > 0)) return;
  s[0] -= n; s[1] -= free;
  if (free) w.ld.i = issuedRounds(w) + free;
  w.ld.n += n; me.wantReload = false;
  raid.carried?.set(w.ld.a, (raid.carried.get(w.ld.a) || 0) + n);
}

const HITS = ['ambush', 'near', 'far', 'last', 'whole', 'finish', 'beat', 'grudge'];
/** The most a 持ち味 makes of one round: what the page of a mate believes of a hit at most (js/net/coworld.js). */
export const topMul = (id) => (HITS.includes(id) ? R[id].k : id === 'chain' ? 1 + R.chain.max : 1);
