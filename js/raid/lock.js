// Locked containers (core): 36 sites per map (js/data/locks.js) hold better goods. A key opens one of them quietly, a tool
// takes a few seconds, brute force nine, and that is heard far away.
//   container.lock  { id, open, share } share: how much of the work is done (it stays when somebody walks away)
//   raid.unlocking  { c, way: 'key'|'pick'|'force', it, t, need } while the player works at one
// Events: unlock { phase: 'start'|'tick'|'done'|'cancel', way, c }
import { VAULT_BY_ID } from '../data/vaults.js';
import { LOCKS } from '../data/locks.js';
import { NOISE, TILE } from '../config.js';
import { def } from '../game/itemutil.js';
import { allItems, autoPlaceAny } from '../game/inventory.js';
import { emit } from '../core/events.js';

export const KEY_TIME = 1.1, FORCE_TIME = 9;
const STEP = 0.9;            // s between two blows

const sites = new Map();
/** Id of the lock at a tile of a map, or null. */
export function lockAt(mapId, tx, ty) {
  let m = sites.get(mapId);
  if (!m) sites.set(mapId, m = new Map((LOCKS[mapId] || []).map(([id, x, y]) => [x + ',' + y, id])));
  return m.get(tx + ',' + ty) || null;
}
export const isLocked = (c) => !!(c && c.lock && !c.lock.open);

/** Does this key open that lock ('vault' for the vault doors)? Floating vaults require their own key. */
export function opens(it, lock) {
  const d = def(it);
  if (d.vault || VAULT_BY_ID[lock]) return !!d.vault && d.vault === lock && (it.q ?? d.uses) > 0;
  return d.type === 'key' && !d.entry && (d.lock === 'any' || (lock === 'vault' ? !d.lock : d.lock === lock));
}
/** The key in the player's bags for a lock: his own before a master key. */
export function keyFor(raid, lock) {
  const all = allItems(raid.playerGrids()).filter((it) => opens(it, lock));
  return all.find((it) => def(it).lock !== 'any') || all[0] || null;
}

/** How the player would open it now: { way, it, need (s), noise (px) }. */
export function lockWay(raid, c) {
  const p = raid.player, hand = p.sk.lock, left = (1 - (c.lock.share || 0)) * (1 - Math.min(75, (p.perks.pry || 0) + (p.worn.pry || 0)) / 100);
  const loud = NOISE.force * (1 + hand.pound) * (hand.top ? 0.5 : 1);
  const key = keyFor(raid, c.lock.id);
  if (key) return { way: 'key', it: key, need: KEY_TIME, noise: 0 };
  let best = null;
  for (const it of allItems(raid.playerGrids())) {
    const d = def(it);
    if (d.pick && d.t < FORCE_TIME && (!best || d.t < def(best).t || (d.t === def(best).t && (it.q || 1) < (best.q || 1)))) best = it;
  }
  if (best) { const d = def(best); return { way: 'pick', it: best, need: Math.max(0.6, d.t * left), noise: loud * (d.noi ?? 50) / 100 }; }
  return { way: 'force', it: null, need: Math.max(0.6, FORCE_TIME * left), noise: loud };
}
/** Line for the prompt. */
export function lockLabel(raid, c) {
  const w = lockWay(raid, c);
  if (w.way === 'key') return c.name + 'を鍵で開ける';
  if (w.way === 'pick') return c.name + 'の錠を外す（' + Math.ceil(w.need) + '秒）';
  return c.name + 'をこじ開ける（' + Math.ceil(w.need) + '秒・大きな音）';
}

export function startUnlock(raid, c) {
  const p = raid.player;
  if (raid.unlocking && raid.unlocking.c === c) { stopUnlock(raid); return false; }
  const w = lockWay(raid, c);
  if (p.heal) p.cancelHeal();
  p.reload = null;
  raid.digging = null;
  raid.unlocking = { c, ...w, t: 0, x: p.x, y: p.y, beat: 0.35, from: c.lock.share || 0 };
  emit('unlock', { a: p, phase: 'start', way: w.way, c });
  return true;
}

export function stopUnlock(raid) {
  const u = raid.unlocking;
  if (!u) return;
  raid.unlocking = null;
  if (u.way !== 'key') u.c.lock.share = Math.min(0.95, u.from + (1 - u.from) * Math.min(1, u.t / u.need));
  emit('unlock', { a: raid.player, phase: 'cancel', way: u.way, c: u.c });
}

/** One use of the key or the tool is gone (true), unless a practised hand (from Lv 16 of 錠前) has spared it. */
export function wearOut(raid, it) {
  const spare = raid.player.sk.lock.keep;
  if (spare > 0 && raid.luck.chance(spare)) return false;
  if (it.q > 1) { it.q--; return true; }
  it.q = 0;
  raid.player.removeCarried(it);
  raid.carried?.set(it.id, Math.max(0, (raid.carried.get(it.id) || 0) - 1));
  emit('toast', { msg: def(it).name + (def(it).type === 'key' && !VAULT_BY_ID[def(it).vault]?.card ? 'が折れた' : 'を使い切った'), kind: 'info' });
  raid.onInventoryChanged();
  return true;
}

/** Somebody else had opened it in the same moment, and one key is enough: that use is mine again. If it was the last one, the key is back in the bag, or at my feet. */
export function wornInVain(raid, it) {
  if (!it.q++ && raid.state === 'play') {
    if (autoPlaceAny(raid.playerGrids(), it)) raid.carried.set(it.id, (raid.carried.get(it.id) || 0) + 1);
    else raid.dropItem(it, raid.player.x, raid.player.y, true);
    raid.onInventoryChanged();
  }
  emit('toast', { msg: '仲間も開けていた。' + def(it).name + 'の1回分が戻った', kind: 'info' });
}

/** One of the others (or somebody, nobody knows any more who: null) has opened it, and so it is open for all. What I have done at it myself was in vain. */
export function unlockedBy(raid, c, by) {
  if (raid.unlocking?.c === c) stopUnlock(raid);
  c.lock.open = true;
  if (by) emit('unlock', { a: by, phase: 'done', way: 'pick', c });
}

export function updateUnlock(raid, dt) {
  const u = raid.unlocking;
  if (!u) return;
  const p = raid.player;
  if (p.dead || p.reload || p.heal || p.toss || p.swap || p.sprinting || p.fireCd > 0 || Math.hypot(p.x - u.x, p.y - u.y) > 12 ||
    (u.it && !allItems(raid.playerGrids()).includes(u.it))) { stopUnlock(raid); return; }
  u.t += dt; u.beat -= dt;
  if (u.beat <= 0 && u.way !== 'key') {
    u.beat = STEP;
    raid.emitNoise(u.c.x, u.c.y, u.noise, 'force', p);
    emit('unlock', { a: p, phase: 'tick', way: u.way, c: u.c });
  }
  if (u.t < u.need) return;
  raid.unlocking = null;
  u.c.lock.open = true;
  raid.stats.unlocked = (raid.stats.unlocked || 0) + 1;
  if (u.way === 'key') { raid.stats.keyed = (raid.stats.keyed || 0) + 1; raid.emitNoise(u.c.x, u.c.y, 3 * TILE, 'door', p); }
  if (u.it) wearOut(raid, u.it);
  emit('unlock', { a: p, phase: 'done', way: u.way, c: u.c });
  raid.openContainer(u.c);
}
