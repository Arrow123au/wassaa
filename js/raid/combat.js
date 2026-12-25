// Bullet simulation (core): swept segment vs tiles (DDA) and vs actor circles.
import { COMBAT, PX_PER_M } from '../config.js';
import { emit } from '../core/events.js';
import { counts } from './party.js';
import { bounce, graze, leave, meet, pass } from './traits.js';

/** Segment p0->p1 vs circle: smallest t in [0,1] where the segment enters the circle, or -1. */
export function segCircle(x0, y0, x1, y1, cx, cy, r) {
  const dx = x1 - x0, dy = y1 - y0;
  const fx = x0 - cx, fy = y0 - cy;
  const a = dx * dx + dy * dy;
  if (a < 1e-9) return fx * fx + fy * fy <= r * r ? 0 : -1;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  if (c <= 0) return 0; // starts inside
  const disc = b * b - 4 * a * c;
  if (disc < 0) return -1;
  const s = Math.sqrt(disc);
  const t = (-b - s) / (2 * a);
  return t >= 0 && t <= 1 ? t : -1;
}

/**
 * Damage multiplier of a round with ammo `falloff` ({ full, half, min } in metres, see items.js) at `distPx` from
 * the muzzle: 1 up to `full`, falling linearly to 0.5 at `half`, never below `min`. No falloff data → 1. reach: how much
 * further than usual the barrel holds the shot together.
 */
export function falloffMul(f, distPx, reach = 1) {
  if (!f) return 1;
  const m = distPx / PX_PER_M / reach;
  if (m <= f.full) return 1;
  const k = 1 - 0.5 * (m - f.full) / Math.max(0.1, f.half - f.full);
  return Math.max(f.min ?? 0, k);
}

/** What a single round is worth after distPx out of a gun with this range (px): everything near by, COMBAT.reach.left of it at the end. */
export function reachMul(range, distPx) {
  const r = COMBAT.reach, k = (distPx / (range || 900) - r.from) / (1 - r.from);
  return k <= 0 ? 1 : 1 - (1 - r.left) * Math.min(1, k);
}

/** Distance from point to segment (for near-miss detection). */
function segDist2(x0, y0, x1, y1, px, py) {
  const dx = x1 - x0, dy = y1 - y0;
  const l = dx * dx + dy * dy;
  let t = l > 0 ? ((px - x0) * dx + (py - y0) * dy) / l : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const ex = x0 + dx * t - px, ey = y0 + dy * t - py;
  return ex * ex + ey * ey;
}

const SURF = { '#': 'wall', '%': 'wall', H: 'metal', T: 'wood', D: 'metal', v: 'metal', c: 'wall',
  K: 'wood', W: 'metal', M: 'metal', F: 'metal', X: 'metal', S: 'metal', L: 'metal' };

/**
 * Each page flies every bullet. A player's body resolves incoming hits on that player's page (Actor.takeHit).
 * The host resolves hits on enemies, including a guest's verified contact report on a paid crossing (Squad.settle).
 * The people's rounds pass through people. In a trial nothing comes of a round that hits one of them or was fired by one.
 */
export function updateBullets(raid, dt) {
  const map = raid.map;
  const list = raid.bullets;
  const player = raid.player;
  const whiz2 = COMBAT.whizRadius * COMBAT.whizRadius;
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i];
    b.px = b.x; b.py = b.y;
    const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
    b.life -= dt;
    // walls / cover
    const hit = map.rayBullet(b.x, b.y, nx, ny, b.ox, b.oy, b.tr === 'bore');
    const wallHit = hit.hit;
    const tWall = wallHit ? hit.t : 1;
    const hx = hit.x, hy = hit.y, htx = hit.tx, hty = hit.ty, hnx = hit.nx, hny = hit.ny, hblock = hit.block;
    // actors
    let best = null, bestT = tWall;
    const acts = raid.actors, ours = b.owner.kind === 'player';
    for (let k = 0; k < acts.length; k++) {
      const a = acts[k];
      if (!counts(a) || a === b.owner || a === b.thru || (ours && a.kind === 'player')) continue;
      // cheap reject
      const mx = (b.x + nx) * 0.5 - a.x, my = (b.y + ny) * 0.5 - a.y;
      const reach = a.r + Math.abs(nx - b.x) + Math.abs(ny - b.y);
      if (mx * mx + my * my > reach * reach) continue;
      const t = segCircle(b.x, b.y, nx, ny, a.x, a.y, a.r);
      if (t >= 0 && t < bestT) { bestT = t; best = a; }
    }
    if (best && (b.owner.remote || (raid.world === 'shown' && !ours && best.kind === 'ai') || (raid.trial && (ours || best.kind === 'player')))) { list.splice(i, 1); continue; }
    if (best) {
      const ix = b.x + (nx - b.x) * bestT, iy = b.y + (ny - b.y) * bestT;
      const ang = Math.atan2(b.vy, b.vx);
      const remoteHit = b.owner === player && raid.world === 'shown' && raid.squad;
      if (b.owner === player && !remoteHit) raid.stats.hits++;
      const far = Math.hypot(ix - b.ox, iy - b.oy), dmg = b.dmg * (b.falloff ? falloffMul(b.falloff, far, b.range / COMBAT.reach.shot) : b.slug ? 1 : reachMul(b.range, far));
      const h = { dmg, pen: b.pen, armorDmg: b.armorDmg, frag: b.frag, shot: b.shot, cls: b.wclass, m: far / PX_PER_M, from: b.owner, ang, x: ix, y: iy, own: b.strong ? 1 : 0 };
      // A guest can see contact here. Only the page that owns this enemy rolls damage and confirms hits.
      if (remoteHit) remoteHit.contact(b, best, h);
      else if (b.tr) meet(b, best, h);
      const res = remoteHit ? null : best.takeHit(raid, h);
      if ((b.tr || b.lit || b.stop) && !best.dead) leave(raid, b, best);
      if (res && b.owner === player) raid.stats.dmgDealt += res.dmg;
      if (res && best === player) raid.stats.dmgTaken += res.dmg;
      if (b.tr === 'pin') graze(raid, b, b.px, b.py, ix, iy);
      if (!pass(b, best, ix, iy)) list.splice(i, 1);
      continue;
    }
    if (b.tr === 'pin') graze(raid, b, b.x, b.y, wallHit ? hx : nx, wallHit ? hy : ny);
    // near miss on the player: only what is meant for people makes him duck
    if (!b.whizzed && player && !player.dead && !ours) {
      if (segDist2(b.x, b.y, nx, ny, player.x, player.y) < whiz2) {
        b.whizzed = true;
        raid.suppress = Math.min(1, (raid.suppress || 0) + 0.25);
        emit('whiz', { x: (b.x + nx) * 0.5, y: (b.y + ny) * 0.5, from: b.owner });
      }
    }
    if (wallHit) {
      const ch = map.charAt(htx, hty);
      const surface = SURF[ch] || 'wall';
      emit('impact', { x: hx, y: hy, ang: Math.atan2(b.vy, b.vx), nx: hnx, ny: hny, surface, block: hblock, b });
      // audible impact near where it lands (helps AI locate incoming fire a bit)
      raid.emitNoise(hx, hy, 160, 'impact', b.owner);
      if (!bounce(b, hx, hy, hnx, hny)) list.splice(i, 1);
      continue;
    }
    b.x = nx; b.y = ny;
    b.travel += Math.hypot(nx - b.px, ny - b.py);
    if (b.life <= 0 || b.travel >= b.range) {
      // spent bullet: water splash if it lands in water
      const tx = Math.floor(b.x / 32), ty = Math.floor(b.y / 32);
      if (map.isWater(tx, ty)) emit('impact', { x: b.x, y: b.y, ang: Math.atan2(b.vy, b.vx), nx: 0, ny: 0, surface: 'water', block: 0, b });
      list.splice(i, 1);
    }
  }
}
