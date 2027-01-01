// What an お守り does in a raid besides adding up with the clothes (game/itemutil.js gearEffects). No DOM access.
//   rise(raid)          暁の羅針 (once=rise): my own player would fall now, and does not: once in a raid. Asked by Raid.kill, before he goes down (down.js).
//   dazzle(raid, x, y)  its light: the enemies near by see nothing for a moment. Only where they are thought for; of a mate's light the page hears by 'glare' (js/net/coraid.js)
//   findPurse(raid, c)  小銭運: a purse in a box that has been searched to the end
// Each page decides about its own player, as in everything that is done to him, and the others see it as it comes: nothing of it is drawn from the numbers of the shared world.
import { TILE } from '../config.js';
import { emit } from '../core/events.js';
import { dist2, rowOf } from '../core/util.js';
import { CONTAINERS } from '../data/loot.js';
import { autoPlace } from '../game/inventory.js';
import { charmOf, def, newItem } from '../game/itemutil.js';
import { PARTS, bleeds, condition } from './body.js';
import { counts } from './party.js';

/** s in which nothing hurts him afterwards; the light reaches so far (px), and blinds for so long right beside him (s) */
export const RISE = { safe: 2.5, far: 8 * TILE, blind: 3.2 };

/** Nothing of him gives out: whatever he dies of is left at one hit point, and his wounds close for the moment. */
function hold(p) {
  const b = p.body;
  for (const k of ['head', 'chest']) b.hp[k] = Math.max(1, b.hp[k]);
  for (const k of PARTS) { delete b.light[k]; delete b.heavy[k]; }
  p.bleed = bleeds(b); p.bledBy = null; p.diedOf = undefined;
  p.fit = condition(b); p.refreshLoad();
}

/** True: he stands, where he would have fallen. */
export function rise(raid) {
  const p = raid.player;
  if (!p.body || p.down || raid.state !== 'play') return false;
  if (p.safeT > 0) { raid.tideKilled = false; hold(p); return true; }                     // (the rest of the burst, the white tide, hunger)
  const it = raid.risen || raid.trial ? null : charmOf(p.inv);
  if (!it || def(it).once !== 'rise') return false;
  raid.risen = true; raid.tideKilled = false;
  raid.stats.risen = it.id;
  p.safeT = RISE.safe;
  hold(p);
  const e = { phase: 'rise', a: p, x: p.x, y: p.y, r: RISE.far };
  if (raid.world === 'own') dazzle(raid, p.x, p.y);
  emit('charm', e);
  emit('toast', { msg: def(it).name + 'が光った。まだ倒れない', kind: 'good' });
  return true;
}

export function dazzle(raid, x, y) {
  for (const a of raid.actors) {
    if (a.kind !== 'ai' || !counts(a)) continue;
    const l = Math.sqrt(dist2(a.x, a.y, x, y));
    if (l > RISE.far || !raid.map.raySight(x, y, a.x, a.y)) continue;
    const s = RISE.blind * (1 - 0.5 * l / RISE.far);
    a.blindT = Math.max(a.blindT || 0, s); a.stun = Math.max(a.stun || 0, s * 0.6);
  }
}

/** What somebody has put by for the way home: a ferryman's change, or now and then old coins on a string. Small money: about 50 CR for each box and 4 %. */
export const PURSES = ['g_t_doc_ferry', 'g_t_doc_ferry', 'g_co_holed'];
export function findPurse(raid, c) {
  const p = raid.player.worn.purse;
  if (!(p > 0) || c.purse || !CONTAINERS[c.kind]) return;
  c.purse = true;
  const rng = rowOf(raid.seed ^ 0x2f6e2b1, c.tx + c.ty * raid.map.w);
  if (!rng.chance(p / 100)) return;
  const it = newItem(rng.pick(PURSES));
  if (!autoPlace(c.grid, it)) return;
  c.seen?.add(it.u); c.orig?.add(it.u);
  c.total = c.revealed = c.grid.items.length;
  raid.meet(it.id);
  emit('toast', { msg: 'お守りが引き寄せた：' + def(it).name, kind: 'good' });
}
