// Optional 霧中通信 encounter. Its own RNG leaves the raid's loot, spawns and AI stream untouched.
import { RAID, SIGNAL, TILE } from '../config.js';
import { emit } from '../core/events.js';
import { dist2, makeRng } from '../core/util.js';
import { STATIONS, nextRecording } from '../data/signals.js';
import { newItem } from '../game/itemutil.js';
import { makeGrid, autoPlace } from '../game/inventory.js';
import { searchable, reservedTiles, walkingSites } from './container.js';
import { counts } from './party.js';

// Both sites are sampled in a band of walking distances and lie well apart from each other and from the entry.
function site(raid, entry, origin, min, max, reserved, rng) {
  const { map } = raid;
  const sites = walkingSites(raid, origin, min, max, reserved, (tx, ty, x, y) => '".,:_='.includes(map.charAt(tx, ty)) &&
    dist2(x, y, origin.x, origin.y) >= (min * 0.65 * TILE) ** 2 &&
    (origin === entry || dist2(x, y, entry.x, entry.y) >= (13 * TILE) ** 2));
  return sites.length ? rng.pick(sites) : null;
}

export function createSignal(raid) {
  const map = raid.map.id;
  if (!Object.hasOwn(STATIONS, map)) return null;
  const rng = makeRng(raid.seed ^ 0x463133), reserved = reservedTiles(raid);
  const entry = { x: raid.start[0], y: raid.start[1] };   // not the runner: every page has to find the same places
  const radio = site(raid, entry, entry, 11, 17, reserved, rng);
  const box = radio && site(raid, entry, radio, 18, 27, reserved, rng);
  if (!box) return null; // e.g. a tiny test map
  const station = STATIONS[map];
  const grid = makeGrid(4, 2, 'loot');
  autoPlace(grid, newItem(station.cargo));
  autoPlace(grid, newItem(rng.pick(['medkit', 'bandage', 'adrenaline'])));
  autoPlace(grid, newItem(station.ammo, { n: rng.int(10, 18) }));
  if (rng.chance(0.4)) autoPlace(grid, newItem(station.find));
  return {
    // How far the receiver is (stage) is one thing for all, and set from outside where another page keeps the time. The case is one for each:
    // 'secured' is only who has opened his own, whatever the others have done.
    stage: 'idle', get phase() { return this.cache.opened ? 'secured' : this.stage; }, set phase(v) { this.stage = v === 'secured' ? 'located' : v; },
    elapsed: 0, need: SIGNAL.duration * (1 + raid.player.sk.ear.tune), tracking: raid.profile?.flags?.trackSignal === true,
    station, recording: nextRecording(raid.profile, map) || null, radio,
    // Keep the cache separate from normal loot so rivals cannot open it before the frequency is known.
    cache: searchable('signal', 'signal', '通信箱', box.tx, box.ty, grid, 2),
  };
}

export function signalTarget(signal) {
  if (!signal || signal.phase === 'secured') return null;
  return signal.phase === 'located' ? signal.cache : signal.radio;
}

export function inSignalRange(raid, p = raid.player) {
  const { radio } = raid.signal;
  return dist2(radio.x, radio.y, p.x, p.y) <= SIGNAL.radius ** 2;
}

/** Is it receiving, with somebody within range? Which of the people it is does not matter. */
export const listening = (raid) => raid.signal?.phase === 'receiving' && raid.party.some((p) => counts(p) && inSignalRange(raid, p));

/** by: only with the first one, whoever has just switched it on. */
function pulse(raid, by) {
  const { radio } = raid.signal;
  raid.emitNoise(radio.x, radio.y, SIGNAL.noise, 'signal', raid.player);
  emit('signal', { phase: 'pulse', at: radio, far: !inSignalRange(raid), a: by });
}

export function updateSignal(raid, dt) {
  if (raid.state === 'play' && listening(raid)) receive(raid, raid.signal.elapsed + dt);
}

/**
 * Another page keeps the time. stage: how far it says the receiver is; share: how much of the time has passed, 0 to 1. Everybody needs a time of his own
 * (腕前), hence no seconds. It only goes on, never back, and what has been missed for more than a moment is not made up for call by call.
 */
export function showSignal(raid, stage, share) {
  const s = raid.signal;
  if (!s || stage === 'idle') return;
  if (s.stage === 'idle') tuneIn(raid, null);
  if (s.stage !== 'receiving') return;
  const to = stage === 'located' ? s.need : Math.min(share, 0.99) * s.need;
  if (to - s.elapsed > 1) s.elapsed = to - 0.01;
  if (to > s.elapsed) receive(raid, to);
}

/** It has listened until second `to`: the calls on the way, and at the end it knows where the case is. */
function receive(raid, to) {
  const s = raid.signal, before = s.elapsed;
  s.elapsed = Math.min(s.need, to);
  for (let t = SIGNAL.pulse; t < s.need; t += SIGNAL.pulse) {
    if (before < t && s.elapsed >= t) pulse(raid);
  }
  if (s.elapsed < s.need - 1e-7) return;
  s.elapsed = s.need;
  s.phase = 'located';
  emit('signal', { phase: 'located', at: s.radio, far: !inSignalRange(raid) });
  emit('toast', { msg: s.tracking ? '受信完了。通信箱へ向かえ' : '受信完了。地図で通信箱を確認', kind: 'good' });
}

export function signalInteraction(raid) {
  const s = raid.signal;
  if (!s || s.phase === 'receiving') return null;
  const start = s.phase === 'idle', obj = start ? s.radio : s.cache, p = raid.player;
  const d = Math.sqrt(dist2(p.x, p.y, obj.x, obj.y));
  if (d > RAID.interactRange || !raid.los(p.x, p.y, obj.x, obj.y)) return null;
  const label = start ? '無線を受信する' : obj.searched && !obj.grid.items.length ? '通信箱（空）' : '通信箱を開ける';
  return { type: start ? 'receive' : 'cache', obj, label, d: d - 12 };
}

/** The receiver is on for everybody, and calls. by: me, one of the others, or null where nobody knows any more who has done it. Only I am on its track then. */
export function tuneIn(raid, by) {
  const s = raid.signal;
  if (s.stage !== 'idle') return false;
  if (raid.isMe(by)) {
    s.tracking = true;
    if (raid.dive) raid.dive.tracking = false;
  }
  s.phase = 'receiving';
  pulse(raid, by);
  if (raid.isMe(by)) emit('toast', { msg: '円内で受信。音で敵が寄る', kind: 'warn' });
  return true;
}

export function interactSignal(raid, target) {
  // The player can move between the prompt and the press. Never accept a stale or distant target.
  const hit = signalInteraction(raid);
  if (!hit || hit.obj !== target.obj || hit.type !== target.type || raid.state !== 'play') return false;
  const s = raid.signal;
  if (hit.type === 'receive') tuneIn(raid, raid.player);
  else {
    const c = s.cache;
    if (!c.opened) {
      s.tracking = false;
      c.opened = true;
      emit('open', { c });
      emit('signal', { phase: 'secured', at: c });
      emit('toast', { msg: s.recording ? '無線記録を確保。脱出で保存' : '通信箱を開けた。物資を回収', kind: 'good' });
    }
    raid.openLoot({ type: 'container', obj: c, grid: c.grid, name: c.name });
  }
  return true;
}
