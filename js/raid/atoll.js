// 遠凪環礁. Each installation still answers to one person. Order is up to the player.
import { COOP, TILE as T } from '../config.js';
import { emit } from '../core/events.js';
import { dist2, makeRng, rowOf } from '../core/util.js';
import { leaveSplinter } from './dawn.js';
import { counts, stillIn } from './party.js';
import { wornInstead } from './remains.js';
import { PASS } from '../data/cat/atoll.js';
import { LOCKED_RATE, PASS_RATE, RELIC_RATE } from '../game/atoll.js';
import { autoPlace } from '../game/inventory.js';
import { def, newItem, WEAR_MAX } from '../game/itemutil.js';
import { pickTag } from '../data/pools.js';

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
  chain: { gun: 'lmg_triton', ammo: 'a762_ap', hp: 1570, guards: 2, skill: '巻き鎖', hint: '上下へ', delay: 2.2 },
  glass: { gun: 'dmr_kurotsu', ammo: 'a762_ap', hp: 1380, guards: 2, skill: '集光', hint: '円の外へ', delay: 2.8, holds: true },
  wire: { gun: 'ar_akashobin', ammo: 'a68_ap', hp: 1470, guards: 2, skill: '交差放電', hint: '斜めへ', delay: 2.3 },
  well: { gun: 'lmg_nauman', ammo: 'a762_ap', hp: 1660, guards: 2, skill: '逆流', hint: '輪の間へ', delay: 2.6, holds: true },
};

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

const guard = (raid, s, j, rng) => {
  const a = (s.i + j * 2) * Math.PI / 4 + rng.range(-.45, .45);
  raid.spawnAI('warden', (s.x + .5) * T + Math.cos(a) * T * 3, (s.y + .5) * T + Math.sin(a) * T * 3, { role: 'guard', leader: s.chief });
};
/** The garrison of one. A chief is his number: on another page he may be another Actor, and a new one once more when he has stood up again (js/net/coworld.js). */
export function standWatch(raid) {
  return raid.map.def.sectors.map((site, i) => {
    const w = WATCH[site.id], { n } = raid.spawnAI('boss', (site.x + .5) * T, (site.y + .5) * T, { role: 'boss', zone: site.id, post: site, hp: w.hp });
    const s = { ...site, i, n, get chief() { return raid.enemies[n - 1]; }, who: null, wait: 0, rage: false, wasDead: false, pulse: null, spent: null,
      // A stationary destination for wayfinding: actual movements only show when the player sees the boss.
      point: { id: site.id, kindLabel: site.name, x: site.x * T, y: site.y * T, w: T, h: T } };
    for (let j = 0; j < w.guards; j++) guard(raid, s, j, raid.rng);
    return s;
  });
}
/** More people meet more guards: after everything that is there for one, and from numbers of their own (Raid.addMore). */
export const moreWatch = (raid, rng) => {
  for (const s of raid.stations) for (let j = 0; j < raid.more.watch; j++) guard(raid, s, WATCH[s.id].guards + j, rng);
  for (const p of raid.map.def.aiSpawns) for (let j = 0; j < raid.more.posts; j++) raid.spawnAI(p.faction, (p.x + .5) * T + rng.range(-40, 40), (p.y + .5) * T + rng.range(-40, 40), { role: 'patrol', zone: p.zone, spawn: p });
};

/**
 * The only way out leads through the chiefs. So they and their guards are as strong as the people who are still here make them (COOP.chief, COOP.guard), whatever has become of the others: whoever is left,
 * or has been left alone by the line, does not have to fight for those who are gone (as Raid.updateReinforcements), nor for somebody who has put his page away, which on a computer may last as long as the raid.
 * What has been done to them stays done, by its share: going away and coming back heals nobody. Asked in every step, so no page can miss it.
 */
function weigh(raid) {
  const n = Math.max(1, stillIn(raid).filter((a) => !a.away).length), { more } = raid, chief = COOP.chief[n] / more.chief, guard = COOP.guard[n] / more.guard;
  if (chief === 1 && guard === 1) return;
  more.chief = COOP.chief[n]; more.guard = COOP.guard[n];
  for (const a of raid.enemies) {
    const k = !a?.brain || (a.dead && !a.fallen) ? 0 : a.faction === 'boss' ? chief : a.info.role === 'guard' ? guard : 0;
    if (k) { a.hp *= k; a.maxHp = Math.round(a.maxHp * k); a.dealt = a.dealt.map((d) => d * k); }
  }
}

/**
 * The gun, the plates and the helmet of a station belong to it and come to pieces with the man who wore them. Once in so many chiefs one of the
 * three is still whole; in place of the others lie worn everyday ones. The same on every page: no seat in the draw.
 */
export const WHOLE = 1 / 8;
const SPARE = { weapon: d => d.wclass === 'lmg' ? '@lmg:1-2' : '@' + d.wclass + ':2-3', armor: () => '@armor:3', helmet: () => '@helmet:3' };
function strip(raid, site, grid) {
  const rng = rowOf(raid.seed, 20001 + site.i), fine = grid.items.filter(({ it }) => def(it).rarity === 5 && SPARE[def(it).type]);
  const kept = rng.chance(WHOLE) ? rng.pick(fine) : null;
  for (const e of fine) {
    if (e === kept) continue;
    const id = pickTag(rng, SPARE[def(e.it).type](def(e.it)), { tier: 2, map: raid.map.id }), it = newItem(id), full = it.d ?? WEAR_MAX;
    it.d = Math.ceil(full * rng.range(.3, .6)); it.m = Math.ceil(full * rng.range(.7, .9));
    grid.items.splice(grid.items.indexOf(e), 1);
    wornInstead(grid, e.it, it);
    if (!autoPlace(grid, it)) { grid.h += Math.max(def(it).w, def(it).h); autoPlace(grid, it); }
  }
}

/** A separate, once-only roll per person and station, made on the body, never on opening it. */
export function spoils(raid, a, grid) {
  if (!a.info?.post || a.faction !== 'boss') return;
  const site = raid.stations.find(s => s.n === a.n);
  if (!site) return;
  strip(raid, site, grid);
  leaveSplinter(raid, site, grid);
  if (raid.trial) return;
  if (!rowOf(raid.seed, 10001 + site.i * 4 + raid.seat).chance(RELIC_RATE)) return;
  const it = newItem('relic_' + site.id);
  if (!autoPlace(grid, it)) { grid.h += def(it).h; autoPlace(grid, it); }
}

/** Who has fallen by a hit of mine is alive until the page that thinks for him says so. */
const up = a => !a.dead || !!a.fallen;
export const remaining = raid => raid.stations.reduce((sum, s) => sum + up(s.chief), 0);

/** These are the very shapes painted on the ground, in metres about the warned position.
 * A stroke is either a rectangle or an annulus. Several strokes of one warning only hit once. */
export function warning(site, x, y, rage) {
  const w = WATCH[site.id], q = rage ? 1.2 : 1;
  const band = (a, b) => ({ w: a * T, h: b * T });
  const ring = (a, b) => ({ inner: a * T, r: b * T });
  const marks = {
    chain: [band(8, 1.65 * q)],
    glass: [ring(0, 2.75 * q)],
    wire: [band(6.5, 1.05 * q), band(1.05 * q, 6.5)],
    well: [ring(0, 1.9 * q), ring(4.6, 6.6 * q)],
  };
  return { x, y, total: w.delay, left: w.delay, rage, marks: marks[site.id] };        // left: s, by the steps of this page: the clock of a raid may jump
}

export function inside(pulse, p) {
  const dx = Math.abs(p.x - pulse.x), dy = Math.abs(p.y - pulse.y), d2 = dx * dx + dy * dy;
  return pulse.marks.some(m => m.r ? d2 >= m.inner ** 2 && d2 <= m.r ** 2 : dx <= m.w && dy <= m.h);
}

function strike(raid, s, hit) {
  const a = s.chief, p = raid.player;
  if (raid.state !== 'play' || !counts(p) || p.mercy > 0 || !inside(hit, p)) return;
  const h = p.takeHit(raid, { dmg: hit.rage ? 62 : 48, pen: 64, armorDmg: .35, from: a,
    x: p.x, y: p.y, ang: Math.atan2(p.y - a.y, p.x - a.x), part: 'belly', cls: 'throw' });
  if (h) raid.stats.dmgTaken += h.dmg;
}

const REACH = 23 * T, EVERY = [8, 5];
/**
 * A chief marks the ground: here, for this page thinks for him, or because the one that does has said so (js/net/coworld.js), `late` s ago. Whoever sees it has the whole time from then on. If it has gone off over there
 * before it is heard of here, nobody here has been warned, and so nobody is hit.
 */
export function mark(raid, s, { x, y, rage }, late = 0) {
  s.wait = EVERY[+!!rage] - late;
  if (late > WATCH[s.id].delay) return false;
  s.pulse = warning(s, x, y, !!rage);
  emit('atoll_warning', { raid, site: s });
  return true;
}
/** May that be one of his? */
export const canMark = (s, x, y) => dist2(s.chief.x, s.chief.y, x, y) < (REACH + 6 * T) ** 2;

/** The beacon goes out with its operator. The shot is committed when the warning appears and never follows its target. */
export function updateStations(raid, dt) {
  if (raid.co) weigh(raid);
  const left = remaining(raid), ex = raid.extracts[0];
  ex.open = left === 0;
  let first, count = 0;
  for (const s of raid.stations) {
    const a = s.chief, b = a.brain;
    if (s.who !== a) Object.assign(s, { who: a, rage: false, pulse: null });
    if (s.spent) s.spent.left -= dt;
    s.wait -= dt;
    if (a.dead) s.pulse = null;
    if (!up(a)) {
      if (!s.wasDead) {
        s.wasDead = true;
        first ||= s.boss;
        count++;
      }
      continue;
    }
    if (s.wasDead) { s.wasDead = false; emit('toast', { msg: s.boss + 'はまだ生きている・残り' + left + '人', kind: 'warn' }); }
    if (raid.trial || a.dead) continue;
    if (!s.rage && a.hp <= a.maxHp * .5) {
      s.rage = true;
      s.wait = Math.min(s.wait, 1);
      if (a.seenByPlayer) emit('toast', { msg: s.boss + '・設備の出力が上がった', kind: 'warn' });
    }
    if (s.pulse && (s.pulse.left -= dt) <= 0) {
      const hit = s.pulse;
      s.spent = hit;
      s.pulse = null;
      strike(raid, s, hit);
      emit('atoll_strike', { raid, site: s, hit });
    }
    if (raid.world !== 'own' || s.pulse || s.wait > 0 || b.state !== 'combat' || !b.tVis || b.tgt?.kind !== 'player') continue;
    const p = b.tgt;
    if (!raid.hostile(a, p) || dist2(a.x, a.y, p.x, p.y) > REACH ** 2 || !raid.los(a.x, a.y, p.x, p.y)) continue;
    mark(raid, s, { x: Math.round(p.x), y: Math.round(p.y), rage: s.rage });
  }
  if (count) {
    const who = count === 1 ? first : '頭目' + count + '人';
    emit('toast', { msg: who + 'を撃破・' + (left ? '残り' + left + '人' : '中央潜水艇で脱出可能'), kind: 'good' });
    if (!left) emit('siren', { ex });
  }
}
