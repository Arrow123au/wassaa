// AI behaviour — TEMPORARY STUB written by the lead so the raid runs end-to-end.
// The AI agent (wave 2) owns this file and replaces the implementation, keeping the two exports.
import { angleDiff } from '../core/util.js';

/** Called once when an AI actor spawns. info: { role, zone, home:[x,y], spawn, leader?, reinforcement? } */
export function aiInit(raid, a, info) {
  a.brain = { state: 'idle', role: info.role || 'patrol', home: info.home, t: 0, target: null };
  if (a.faction === 'stray') { a.accMul = 1.8; a.speedMul = 0.9; }
  if (a.faction === 'warden' || a.faction === 'boss') a.accMul = 1.25;
}

/** Per-frame update for one living AI actor. Minimal: turn toward and shoot at a visible hostile in range. */
export function aiUpdate(raid, a, dt) {
  const b = a.brain;
  b.t += dt;
  let tgt = null, best = 420 * 420;
  for (const o of raid.actors) {
    if (o.dead || !raid.hostile(a, o)) continue;
    const dx = o.x - a.x, dy = o.y - a.y, d2 = dx * dx + dy * dy;
    if (d2 < best && raid.los(a.x, a.y, o.x, o.y)) { best = d2; tgt = o; }
  }
  a.moveInput(raid, 0, 0, dt, 'walk');
  if (tgt) {
    const ang = Math.atan2(tgt.y - a.y, tgt.x - a.x);
    a.faceTowards(ang, dt, 5);
    a.aim = a.face;
    if (Math.abs(angleDiff(a.face, ang)) < 0.15 && b.t > 0.6) {
      if (!a.tryFire(raid) && a.ammoInMag() === 0) a.startReload(raid);
    }
  } else {
    b.t = 0;
    a.faceTowards(a.face + 0.4, dt, 0.5);
    a.aim = a.face;
  }
}
