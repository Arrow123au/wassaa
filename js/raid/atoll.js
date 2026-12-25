// 遠凪環礁. Each installation still answers to one person. Order is up to the player.
import { TILE as T } from '../config.js';
import { emit } from '../core/events.js';
import { dist2, makeRng, rowOf } from '../core/util.js';
import { PASS } from '../data/cat/atoll.js';
import { LOCKED_RATE, PASS_RATE, RELIC_RATE } from '../game/atoll.js';
import { autoPlace } from '../game/inventory.js';
import { def, newItem } from '../game/itemutil.js';

/** Separate stream and a spare row if the box was full. Never displace or reroll the original contents. */
export function leaveCards(raid, seed) {
  if (raid.trial || !['port', 'refinery', 'shipyard', 'cape'].includes(raid.map.id)) return;
  const rng = makeRng(seed ^ 0x713fb5ac);
  for (const c of raid.containers) {
    if (c.kind === 'body' || !rng.chance(c.lock ? LOCKED_RATE : PASS_RATE)) continue;
    const it = newItem(PASS);
    if (!autoPlace(c.grid, it)) { c.grid.h++; autoPlace(c.grid, it); }
    c.orig.add(it.u); c.total = c.grid.items.length; c.searched = false;
  }
}

// Each weapon uses a real magazine and its own rounds. A single marksman, machine gun or rifle calls for different cover.
export const WATCH = {
  chain: { gun: 'lmg_triton', ammo: 'a762_ap', hp: 1650, guards: 2, skill: '巻き鎖', hint: '上下へ', delay: 2.2 },
  glass: { gun: 'dmr_kurotsu', ammo: 'a762_ap', hp: 1450, guards: 2, skill: '集光', hint: '円の外へ', delay: 2.4, holds: true },
  wire: { gun: 'ar_akashobin', ammo: 'a68_ap', hp: 1550, guards: 2, skill: '交差放電', hint: '斜めへ', delay: 2.3 },
  well: { gun: 'lmg_nauman', ammo: 'a762_ap', hp: 1750, guards: 2, skill: '逆流', hint: '輪の間へ', delay: 2.6, holds: true },
};

// Count the original party, even if an ally falls or disconnects. 8,050 is the largest health bar.
export const CHIEF_GROWTH = 1.2;
export const chiefHP = (site, team) => Math.round(WATCH[site].hp * (1 + CHIEF_GROWTH * (team - 1)));

export function armChief(lo, post) {
  const { gun, ammo } = WATCH[post.id];
  lo.primary = newItem(gun, { ld: { a: ammo, n: def(gun).mag } });
  lo.helmet = newItem('helm_t_silk');
  lo.armor = newItem('vest_t_arch');
  lo.rig = newItem('rig_assault');
  // No vault on the atoll. Return the actual ammunition of this weapon.
  lo.carry = lo.carry.filter(it => !['key', 'ammo'].includes(def(it).type));
  lo.carry.push(newItem(ammo, { n: def(ammo).stack }), newItem('med_ifak_guard'));
}

export function standWatch(raid, people) {
  const team = Math.max(1, Math.min(4, people));
  return raid.map.def.sectors.map((site, i) => {
    const w = WATCH[site.id], x = (site.x + .5) * T, y = (site.y + .5) * T;
    const hp = chiefHP(site.id, team);
    const chief = raid.spawnAI('boss', x, y, { role: 'boss', zone: site.id, post: site, hp });
    const n = w.guards + Math.floor(team / 2);
    for (let j = 0; j < n; j++) {
      const a = (i + j * 2) * Math.PI / 4 + raid.rng.range(-.45, .45);
      raid.spawnAI('warden', x + Math.cos(a) * T * 3, y + Math.sin(a) * T * 3, { role: 'guard', leader: chief });
    }
    return { ...site, chief, i, next: 0, rage: false, wasDead: false, pulse: null,
      // A stationary destination for wayfinding: actual movements only show when the player sees the boss.
      point: { id: site.id, kindLabel: site.name, x: site.x * T, y: site.y * T, w: T, h: T } };
  });
}

/** A separate, once-only roll per person and station, made on the body, never on opening it. */
export function spoils(raid, a, grid) {
  if (raid.trial || !a.info?.post || a.faction !== 'boss') return;
  const site = raid.stations.find(s => s.chief === a);
  if (!site || !rowOf(raid.seed, 10001 + site.i * 4 + raid.seat).chance(RELIC_RATE)) return;
  const it = newItem('relic_' + site.id);
  if (!autoPlace(grid, it)) { grid.h += def(it).h; autoPlace(grid, it); }
}

export const remaining = raid => raid.stations.reduce((sum, s) => sum + !s.chief.dead, 0);

/** These are the very shapes painted on the ground, in metres about the warned position.
 * A stroke is either a rectangle or an annulus. Several strokes of one warning only hit once. */
export function warning(site, x, y, now, rage) {
  const w = WATCH[site.id], q = rage ? 1.2 : 1;
  const band = (a, b) => ({ w: a * T, h: b * T });
  const ring = (a, b) => ({ inner: a * T, r: b * T });
  const marks = {
    chain: [band(8, 1.65 * q)],
    glass: [ring(0, 2.75 * q)],
    wire: [band(6.5, 1.05 * q), band(1.05 * q, 6.5)],
    well: [ring(0, 1.9 * q), ring(4.6, 6.6 * q)],
  };
  return { x, y, start: now, at: now + w.delay, rage, marks: marks[site.id] };
}

export function inside(pulse, p) {
  const dx = Math.abs(p.x - pulse.x), dy = Math.abs(p.y - pulse.y), d2 = dx * dx + dy * dy;
  return pulse.marks.some(m => m.r ? d2 >= m.inner ** 2 && d2 <= m.r ** 2 : dx <= m.w && dy <= m.h);
}

function strike(raid, s, hit) {
  const a = s.chief, p = raid.player;
  if (p.dead || p.away || !inside(hit, p)) return;
  const h = p.takeHit(raid, { dmg: hit.rage ? 62 : 48, pen: 64, armorDmg: .35, from: a,
    x: p.x, y: p.y, ang: Math.atan2(p.y - a.y, p.x - a.x), part: 'belly', cls: 'throw' });
  if (h) raid.stats.dmgTaken += h.dmg;
}

/** The beacon goes out with its operator. The shot is committed when the warning appears and never follows its target. */
export function updateStations(raid) {
  const left = remaining(raid), ex = raid.extracts[0];
  ex.open = left === 0;
  let first, count = 0;
  for (const s of raid.stations) {
    const a = s.chief, b = a.brain;
    if (a.dead) {
      s.pulse = null;
      if (!s.wasDead) {
        s.wasDead = true;
        first ||= s.boss;
        count++;
      }
      continue;
    }
    s.wasDead = false;
    if (raid.trial) continue;
    if (!s.rage && a.hp <= a.maxHp * .5) {
      s.rage = true;
      s.next = Math.min(s.next, raid.t + 1);
      if (a.seenByPlayer) emit('toast', { msg: s.boss + '・設備の出力が上がった', kind: 'warn' });
    }
    if (s.pulse && raid.t >= s.pulse.at) {
      const hit = s.pulse;
      s.spent = hit;
      s.pulse = null;
      strike(raid, s, hit);
      emit('impact', { x: hit.x, y: hit.y, ang: 0, nx: 0, ny: -1, surface: 'metal', block: 2 });
    }
    if (raid.world !== 'own' || s.pulse || raid.t < s.next || b.state !== 'combat' || !b.tVis || b.tgt?.kind !== 'player') continue;
    const p = b.tgt;
    if (!raid.hostile(a, p) || dist2(a.x, a.y, p.x, p.y) > (23 * T) ** 2 || !raid.los(a.x, a.y, p.x, p.y)) continue;
    s.pulse = warning(s, Math.round(p.x), Math.round(p.y), raid.t, s.rage);
    s.next = raid.t + (s.rage ? 5 : 8);
    emit('atoll_warning', { raid, site: s });
  }
  if (count) {
    const who = count === 1 ? first : '頭目' + count + '人';
    emit('toast', { msg: who + 'を撃破・' + (left ? '残り' + left + '人' : '中央潜水艇で脱出可能'), kind: 'good' });
    if (!left) emit('siren', { ex });
  }
}
