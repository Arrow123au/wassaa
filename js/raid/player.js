// Player controller (core): maps Input.state to the player actor.
import { PLAYER } from '../config.js';
import { def } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { angleDiff, DEG } from '../core/util.js';
import { emit } from '../core/events.js';

const ASSIST_DEG = 9;            // gamepad stick: gentle magnetism
const TOUCH_ASSIST_DEG = 10;     // touch aim stick: cone (±deg) in which the aim bends toward a visible hostile
const TOUCH_ASSIST_PULL = 0.6;   // ... by this fraction of the angle (tapering to 0 over the outer 40% of the cone)
const NO_TARGET_GAP = 5;         // s between '見えている敵がいない' toasts
const SEMI_HOLD_INTERVAL = 0.22; // s between held-trigger shots of semi-auto weapons on touch
const TAP_CONE = 70 * Math.PI / 180;  // tap-shot prefers targets within this angle of the facing

/**
 * @param {import('./raid.js').Raid} raid
 * @param {import('./actor.js').Actor} p
 * @param {number} dt
 * @param {{state: object, pressed: (a: string) => boolean}} input
 */
export function updatePlayer(raid, p, dt, input) {
  if (p.dead || !input) return;
  const st = input.state;
  const settings = (raid.profile && raid.profile.settings) || {};

  // ---- movement
  const mx = st.move.x || 0, my = st.move.y || 0;
  const mag = Math.min(1, Math.hypot(mx, my));
  let mode = 'walk';
  if (st.sneak || (st.touch && mag > 0.05 && mag < 0.45)) mode = 'sneak';
  const wantsFire = !!st.fire;
  if (st.sprint && mag > 0.3 && !wantsFire && !p.heal && p.stamina > (p.sprinting ? 0 : PLAYER.stamina.minToSprint)) mode = 'sprint';
  if (mode === 'sprint' && p.reload) mode = 'walk';
  p.moveInput(raid, mx, my, dt, mode);
  if (p.stamina <= 0 && st.sprint && input.cancelSprint) input.cancelSprint();

  // ---- aim / facing
  let aiming = false;
  if (st.mouse && st.mouse.active && !st.touch) {
    const [wx, wy] = raid.screenToWorld(st.mouse.x, st.mouse.y);
    p.aim = Math.atan2(wy - p.y, wx - p.x);
    aiming = true;
  } else if (st.aimActive && (st.aimMag || 0) > 0.12) {
    let ang = Math.atan2(st.aim.y, st.aim.x);
    if (settings.aimAssist !== false) ang = st.touch ? touchAssist(raid, p, ang) : assist(raid, p, ang);
    p.aim = ang;
    aiming = true;
  }
  if (aiming) {
    p.face = p.aim;
  } else if (p.moving && mag > 0.05) {
    const ma = Math.atan2(my, mx);
    p.faceTowards(ma, dt, PLAYER.turnRate);
    p.aim = p.face;
  }

  // ---- fire
  // Semi-automatic weapons: one shot per trigger pull with a mouse/gamepad; on touch, holding the aim
  // stick past the fire ring repeats at a capped cadence (re-crossing the ring for every shot is tiring).
  const edge = wantsFire && !p.trigWas;
  p.trigWas = wantsFire;
  p.sinceShot = (p.sinceShot || 0) + dt;
  const wd = p.weaponDef();
  if (wantsFire && aiming && wd) {
    let allow = true;
    if (!wd.auto) allow = edge || (st.touch && p.sinceShot >= Math.max(60 / (wd.rpm || 300), SEMI_HOLD_INTERVAL));
    if (allow) fireOnce(raid, p);
  }

  // ---- tap-shot (touch): snap to the best visible target and fire once
  if (input.pressed('tapshot')) {
    const tgt = tapTarget(raid, p);
    if (tgt) {
      p.aim = p.face = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      fireOnce(raid, p);
    } else p.hint(raid, '見えている敵がいない', 'info', NO_TARGET_GAP);
  }

  // ---- actions
  if (input.pressed('reload')) p.startReload(raid);
  if (input.pressed('swap')) p.startSwap(raid);
  if (input.pressed('heal')) quickHeal(raid, p);
  if (input.pressed('interact')) raid.interact();
}

function fireOnce(raid, p) {
  if (p.tryFire(raid)) { p.sinceShot = 0; return true; }
  if (p.wantReload && p.ammoInMag() === 0 && !p.busy()) {
    const wd = p.weaponDef();
    if (wd && p.ammoCount(wd.caliber) > 0) p.startReload(raid);
    else if (wd) p.hint(raid, '予備弾がない', 'warn', 3);
  }
  return false;
}

/** Visible hostile for a tap-shot: closest to the facing direction, then nearest. */
function tapTarget(raid, p) {
  let best = null, bestScore = Infinity;
  const range = (raid.cond && raid.cond.visRange) || 500;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer || !raid.hostile(p, a)) continue;
    const dx = a.x - p.x, dy = a.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > range) continue;
    const off = Math.abs(angleDiff(p.face, Math.atan2(dy, dx)));
    const score = d / range + (off > TAP_CONE ? 1.5 : off / TAP_CONE * 0.6);
    if (score < bestScore) { bestScore = score; best = a; }
  }
  return best;
}

/** Gentle aim magnetism toward visible hostiles near the aim direction. */
function assist(raid, p, ang) {
  let best = null, bestDiff = ASSIST_DEG * DEG;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer || !raid.hostile(p, a)) continue;
    const ta = Math.atan2(a.y - p.y, a.x - p.x);
    const d = Math.abs(angleDiff(ang, ta));
    if (d < bestDiff) { bestDiff = d; best = ta; }
  }
  if (best == null) return ang;
  const k = 0.55 * (1 - bestDiff / (ASSIST_DEG * DEG));
  return ang + angleDiff(ang, best) * k;
}

/**
 * Touch aim stick assist: bend the aim toward the nearest visible hostile within ±TOUCH_ASSIST_DEG of the stick
 * direction and within sight/weapon range, by TOUCH_ASSIST_PULL of the angle (less near the cone edge, so the
 * aim never jumps). Exported for tests.
 */
export function touchAssist(raid, p, ang) {
  const cone = TOUCH_ASSIST_DEG * DEG;
  const wd = p.weaponDef();
  const range = Math.min((raid.cond && raid.cond.visRange) || 500, (wd && wd.range) || 1e9);
  let best = null, bestD = Infinity, bestDiff = 0;
  for (const a of raid.actors) {
    if (a === p || a.dead || !a.seenByPlayer || !raid.hostile(p, a)) continue;
    const dx = a.x - p.x, dy = a.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d > range || d >= bestD) continue;
    const diff = angleDiff(ang, Math.atan2(dy, dx));
    if (Math.abs(diff) > cone) continue;
    bestD = d; best = a; bestDiff = diff;
  }
  if (!best) return ang;
  const edge = Math.abs(bestDiff) / cone;            // 0 on target .. 1 at the cone edge
  const k = TOUCH_ASSIST_PULL * (edge <= 0.6 ? 1 : (1 - edge) / 0.4);
  return ang + bestDiff * k;
}

/** Pick the most sensible med from carried grids and start using it. */
export function quickHeal(raid, p) {
  if (p.heal) { p.cancelHeal(); return false; }
  const meds = allItems(p.carriedGrids()).filter((it) => def(it).type === 'med');
  if (!meds.length) { emit('toast', { msg: '医薬品を持っていない', kind: 'warn' }); return false; }
  const missing = p.maxHp - p.hp;
  const score = (it) => {
    const u = def(it).use || {};
    let s = 0;
    if (p.bleed > 0 && u.stopBleed) s += 60 + p.bleed * 10;
    if (missing > 5 && u.heal) s += Math.min(u.heal, missing) * 1.2 - Math.max(0, u.heal - missing) * 0.25;
    if (p.stamina < 30 && u.stamina) s += 10;
    s -= (u.time || 2) * 2;
    return s;
  };
  meds.sort((a, b) => score(b) - score(a));
  const pick = meds[0];
  if (score(pick) <= 0) { emit('toast', { msg: '治療の必要はない', kind: 'info' }); return false; }
  return p.startHeal(raid, pick);
}
