// Player controller (core): maps Input.state to the player actor.
import { PLAYER, TILE } from '../config.js';
import { def } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';
import { angleDiff, DEG } from '../core/util.js';
import { emit } from '../core/events.js';
import { firstAid, needs, useScore } from './body.js';
import { crawl } from './down.js';
import { cycleThrow, landing, startThrow, throwPick, throwRange, throwTarget } from './throw.js';

const TOUCH_ASSIST_DEG = 10;     // aim stick, on the glass or on the controller: cone (±deg) in which the aim bends toward a visible hostile
const TOUCH_ASSIST_PULL = 0.6;   // ... by this fraction of the angle (tapering to 0 over the outer 40% of the cone)
const NO_TARGET_GAP = 5;         // s between '見えている敵がいない' toasts
const SEMI_HOLD_INTERVAL = 0.22; // s between held-trigger shots of an ordinary semi-auto weapon (270 a minute) on touch: half of it is the finger, the rest the gun
const BURST_HOLD_INTERVAL = 0.26;// ... and between bursts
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
  if (p.down) { p.trigWas = !!st.fire; crawl(raid, dt, st.move); return; }      // on the ground nothing else is left to him
  const settings = (raid.profile && raid.profile.settings) || {};

  // ---- movement
  const mx = st.move.x || 0, my = st.move.y || 0;
  const mag = Math.min(1, Math.hypot(mx, my));
  let mode = 'walk';
  if (st.sneak || ((st.touch || st.pad) && mag > 0.05 && mag < 0.45)) mode = 'sneak';   // a stick that is only tilted
  const wantsFire = !!st.fire;
  if (st.sprint && mag > 0.3 && !wantsFire && !p.heal && p.stamina > (p.sprinting ? 0 : PLAYER.stamina.minToSprint)) mode = 'sprint';
  if (mode === 'sprint' && (p.reload || p.heavy || (p.fit && p.fit.noSprint))) {
    if (!p.reload) p.hint(raid, p.heavy ? '荷物が重くて走れない' : '脚が痛んで走れない', 'warn', 12);
    mode = 'walk';
  }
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
    if (settings.aimAssist !== false) ang = touchAssist(raid, p, ang);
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

  p.aiming = aiming;

  // ---- fire
  // Semi-automatic weapons: one shot per trigger pull with a mouse/gamepad; on touch, holding the aim
  // stick past the fire ring repeats at a capped cadence (re-crossing the ring for every shot is tiring).
  const edge = wantsFire && !p.trigWas;
  p.trigWas = wantsFire;
  p.sinceShot = (p.sinceShot || 0) + dt;
  const wd = p.weaponDef();
  if (edge && aiming) cutReload(p);
  if (p.burst > 0) {                       // the rest of a burst runs by itself
    if (!wd || p.busy() || p.ammoInMag() <= 0 || p.jammed()) p.burst = 0;
    else if (p.tryFire(raid)) { p.burst--; p.sinceShot = 0; }
  } else if (wantsFire && aiming && wd) {
    let allow = true;
    if (!wd.auto) allow = edge || (st.touch && p.sinceShot >= Math.max(60 / (wd.rpm || 300), wd.burst ? BURST_HOLD_INTERVAL : (30 / (wd.rpm || 300) + SEMI_HOLD_INTERVAL / 2)));
    if (allow && fireOnce(raid, p) && wd.burst > 1) p.burst = wd.burst - 1;
  }

  // ---- tap-shot (touch): snap to the best visible target and fire once
  if (input.pressed('tapshot')) {
    const tgt = tapTarget(raid, p);
    if (tgt) {
      p.aim = p.face = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      const w = p.weaponDef();
      cutReload(p);
      if (fireOnce(raid, p) && w.burst > 1) p.burst = w.burst - 1;
    } else p.hint(raid, '見えている敵がいない', 'info', NO_TARGET_GAP);
  }

  // ---- actions
  if (input.pressed('reload')) p.startReload(raid);
  if (input.pressed('swap')) p.startSwap(raid);
  if (input.pressed('weapon1')) p.startSwap(raid, 0);
  if (input.pressed('weapon2')) p.startSwap(raid, 1);
  if (input.pressed('heal')) quickHeal(raid, p);
  if (input.pressed('eat')) quickEat(raid, p);
  updateThrow(raid, p, input);
  if (input.pressed('interact')) raid.interact();
}

/**
 * The throw button. While it is held, input.state.throwAim { on, x, y } is the drag as a fraction of the range and p.throwAt
 * shows where the thing will land; letting go presses 'throw' (throwAim keeps the last drag; a tap is a drag of zero).
 */
function updateThrow(raid, p, input) {
  const st = input.state, ta = st.throwAim || null;
  if (input.pressed('throwNext')) {
    const e = cycleThrow(p);
    if (e) emit('toast', { msg: e.d.name + '（残り' + e.n + '）', kind: 'info' });
  }
  const held = !!(ta && ta.on), go = !held && input.pressed('throw');
  p.throwAt = null;
  if (!held && !go) return;
  const e = throwPick(p);
  if (!e) { if (go) p.hint(raid, '投げる物を持っていない', 'warn', 2); return; }
  const mouse = st.mouse && st.mouse.active && !st.touch;
  const at = mouse ? landing(raid, p, e.d, ...raid.screenToWorld(st.mouse.x, st.mouse.y)) : throwTarget(raid, p, e.d, ta);
  if (go) { startThrow(raid, p, e.it, at.x, at.y); return; }
  p.throwAt = { x: at.x, y: at.y, cast: !!e.d.cast, r: (e.d.rad || 1) * TILE, kind: e.d.kind, range: throwRange(p, e.d) };
  if (mouse || Math.hypot(ta.x, ta.y) > 0.12) p.face = p.aim = Math.atan2(at.y - p.y, at.x - p.x);
}

/** Loading round by round (trait 'shell') ends with the next pull of the trigger, if there is something to fire. */
function cutReload(p) { if (p.reload && p.reload.one && p.ammoInMag() > 0) p.endReload(); }

function fireOnce(raid, p) {
  if (p.tryFire(raid)) { p.sinceShot = 0; return true; }
  if (p.wantReload && p.ammoInMag() === 0 && !p.busy()) {
    const wd = p.weaponDef();
    if (wd && p.ammoCount(wd.caliber) > 0) p.startReload(raid);
    else if (wd) p.hint(raid, '予備弾がない', 'warn', 3);
  }
  return false;
}

/** As far as the player can see at all: in the fog, through a scope, with a thermal device. */
const sightOf = (raid) => { const v = raid.view; return v && v.R ? Math.max(v.R, v.R2, v.heat) : (raid.cond && raid.cond.visRange) || 500; };

/** Visible hostile for a tap-shot: closest to the facing direction, then nearest. */
function tapTarget(raid, p) {
  let best = null, bestScore = Infinity;
  const range = sightOf(raid);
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

/**
 * Aim assist of a stick, the finger's or the controller's: bend the aim toward the nearest visible hostile within ±TOUCH_ASSIST_DEG of the stick
 * direction and within sight/weapon range, by TOUCH_ASSIST_PULL of the angle (less near the cone edge, so the
 * aim never jumps). Exported for tests.
 */
export function touchAssist(raid, p, ang) {
  const cone = TOUCH_ASSIST_DEG * DEG;
  const wd = p.weaponDef();
  const range = Math.min(sightOf(raid), (wd && wd.range) || 1e9);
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

/**
 * What the quick button would use now: { it, need } (need: the most urgent want of the body that it helps with, see
 * body.js needs), { it: null, need } when nothing in the bags helps, or null when nothing is wrong.
 */
export function healPick(p) {
  const want = needs(p);
  if (!want.length) return null;
  let best = null, top = 0;
  for (const it of allItems(p.carriedGrids())) {
    const d = def(it);
    if ((d.type !== 'med' && d.type !== 'food') || !d.use) continue;
    // A field shortcut never overrides a more urgent need. Re-check the
    // instance and its usefulness every time, including for the HUD preview.
    if (firstAid(p, it, d, want)) return { it, need: want[0] };
    const s = useScore(p, d.use, want, d.uses > 1 ? d.value / d.uses : d.value);
    if (s > top) { top = s; best = it; }
  }
  if (!best) return want[0].id === 'stamina' ? null : { it: null, need: want[0] };
  const u = def(best).use;
  return { it: best, need: want.find((n) => useScore(p, u, [n]) > 0) || want[0] };
}

export const LACK = { heavy: '大出血を止める物がない', light: '止血できる物がない', surgery: '手術道具がない', frac: '骨折を固定する物がない', leg: '痛み止めも副木もない',
  heal: '傷を治す物がない', pain: '痛み止めがない', water: '飲み物がない', energy: '食べ物がない' };

/** Use what the body needs most: medicine, food or a drink from the bags. */
export function quickHeal(raid, p) {
  if (p.heal) { p.cancelHeal(); return false; }
  const pick = healPick(p);
  if (!pick) { emit('toast', { msg: '治療の必要はない', kind: 'info' }); return false; }
  if (!pick.it) { emit('toast', { msg: LACK[pick.need.id] || '医薬品を持っていない', kind: 'warn' }); return false; }
  return p.startHeal(raid, pick.it);
}

const SATED = 95;                // water and energy above this: nothing is eaten for nothing
/** What the key for eating and drinking takes now: the best thing in the bags for what is lower, else for the other. { it, need }, null when neither is needed. */
export function eatPick(p) {
  const b = p.body, want = [['water', b.water], ['energy', b.energy]].filter((e) => e[1] < SATED).sort((x, y) => x[1] - y[1]);
  if (!want.length) return null;
  for (const [id, have] of want) {
    let best = null, top = 0;
    for (const it of allItems(p.carriedGrids())) {
      const d = def(it);
      if (d.type !== 'food' || !d.use) continue;
      const s = useScore(p, d.use, [{ id, w: 26 + (100 - have) * 0.6 }], d.uses > 1 ? d.value / d.uses : d.value);
      if (s > top) { top = s; best = it; }
    }
    if (best) return { it: best, need: { id } };
  }
  return { it: null, need: { id: want[0][0] } };
}
export function quickEat(raid, p) {
  if (p.heal) { p.cancelHeal(); return false; }
  const pick = eatPick(p);
  if (!pick) { emit('toast', { msg: '水も食べ物も足りている', kind: 'info' }); return false; }
  if (!pick.it) { emit('toast', { msg: LACK[pick.need.id], kind: 'warn' }); return false; }
  return p.startHeal(raid, pick.it);
}
