// The normal interaction button doubles as a close strike when facing an enemy.
// It stays on the target during recovery so a second tap cannot open a nearby crate.
// Nor does loading hide it: that is when he comes close. The strike breaks it off, as changing guns does.
import { TILE } from '../config.js';
import { emit } from '../core/events.js';
import { def } from '../game/itemutil.js';
import { allItems } from '../game/inventory.js';

export const REACH = 1.55, POWER = 44, DENT = .2, SWING = .28;

export function strikeTarget(raid) {
  const p = raid.player;
  if (!p.hasBlade || raid.trial || raid.quiet > 0 || raid.state !== 'play' || raid.helping || raid.unlocking || raid.digging || raid.looting ||
      p.dead || p.down || p.away || p.left || p.heal || p.swap || p.toss || p.stun > 0) return null;
  let blades, best = null;
  for (const a of raid.enemies) {
    if (!a || a.dead || a.left || a.remote || a.fallen || !raid.hostile(p, a)) continue;
    const x = a.x - p.x, y = a.y - p.y, ds = x * x + y * y;
    if (ds > (REACH * TILE) ** 2) continue;
    const d = Math.sqrt(ds);
    if ((best && d >= best.d) || Math.cos(p.aim) * x + Math.sin(p.aim) * y < .45 * d) continue;
    if (!blades) {
      blades = allItems(p.carriedGrids()).filter(it => def(it).blade && (it.q ?? 1) > 0);
      if (!blades.length) return null;
      blades.sort((a, b) => def(b).blade.power - def(a).blade.power);
    }
    const it = blades.find(it => d <= def(it).blade.reach * TILE);
    if (!it || !raid.los(p.x, p.y, a.x, a.y) || raid.map.rayBullet(p.x, p.y, a.x, a.y, p.x, p.y).hit) continue;
    best = { type: 'strike', obj: a, it, d, label: def(it).short + 'で近接攻撃' };
  }
  return best;
}

/** Re-check the target and the tool at the moment of contact. No free strike after a transfer. */
export function strike(raid, prompt) {
  const p = raid.player;
  if (p.fireCd > 0 || p.swing > 0) return false;
  const hit = strikeTarget(raid);
  if (!hit || hit.obj !== prompt.obj || hit.it !== prompt.it) return false;
  const { it, obj: a, d } = hit, { power, rest } = def(it).blade;
  p.fireCd = rest; p.swing = SWING; p.sprinting = false; p.reload = null;
  raid.blow = { t: raid.t, rest }; emit('swing', { a: p });
  useCharge(raid, it);
  const ang = Math.atan2(a.y - p.y, a.x - p.x);
  const res = a.takeHit(raid, { dmg: power, pen: 9, armorDmg: DENT, cls: 'blade', m: d / TILE,
    from: p, ang, x: a.x, y: a.y, own: true });
  if (res) raid.stats.dmgDealt += res.dmg;
  raid.emitNoise(p.x, p.y, 4 * TILE, 'force', p);
  return true;
}

function useCharge(raid, it) {
  const left = (it.q ?? def(it).uses) - 1;
  if (left) it.q = left;
  else { raid.player.removeCarried(it); emit('toast', { msg: def(it).name + 'を使い切った', kind: 'info' }); raid.onInventoryChanged(); }
}

/** The first fitted insert in a worn rig takes one fifth of a body armour impact. The pellets of one shell (`shot`) are one impact:
 * they cost one charge, or a single shell would empty an insert.
 * Penetration, damage to the wearer and the ordinary repair action are unchanged. */
export function plateWear(raid, wearer, armor, shot = null) {
  if (wearer !== raid.player || armor !== wearer.armor) return 1;
  if (shot != null && wearer.fended === shot) return .8;
  const entry = wearer.inv.rig?.g?.items.find(({ it }) => def(it).plate && (it.q ?? 1) > 0);
  if (!entry) return 1;
  wearer.fended = shot;
  useCharge(raid, entry.it);
  return .8;
}
