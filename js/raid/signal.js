// Optional 霧中通信 encounter. Its own RNG leaves the raid's loot, spawns and AI stream untouched.
import { RAID, SIGNAL, TILE } from '../config.js';
import { emit } from '../core/events.js';
import { dist2, makeRng } from '../core/util.js';
import { STATIONS, nextRecording } from '../data/signals.js';
import { newItem } from '../game/itemutil.js';
import { makeGrid, autoPlace } from '../game/inventory.js';
import { searchable } from './container.js';

const STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Keep a free interaction radius around other loot, switches, locked doors and exits.
function reservedTiles(raid) {
  const { map } = raid;
  const reserved = new Uint8Array(map.w * map.h);
  const block = (tx, ty, w = 1, h = 1) => {
    for (let y = ty - 1; y <= ty + h; y++) for (let x = tx - 1; x <= tx + w; x++) {
      if (map.inBounds(x, y)) reserved[y * map.w + x] = 1;
    }
  };
  for (const o of [...raid.containers, ...map.doors]) block(o.tx, o.ty);
  for (const o of [...raid.ground, ...raid.switches]) block(Math.floor(o.x / TILE), Math.floor(o.y / TILE));
  for (const ex of raid.extracts) block(...ex.rect);
  return reserved;
}

// Sample a band of walking distances, not straight-line distances across water or vault walls.
// Restrict both points to the component of the actual spawn, even on maps with multiple islands.
function site(raid, origin, min, max, reserved, rng) {
  const { map, player } = raid;
  const w = map.w, start = Math.floor(origin.y / TILE) * w + Math.floor(origin.x / TILE);
  const seen = new Uint8Array(w * map.h);
  const queue = [start], options = [];
  seen[start] = 1;
  for (let d = 0, i = 0; d <= max && i < queue.length; d++) {
    const end = queue.length;
    for (; i < end; i++) {
      const id = queue[i], tx = id % w, ty = (id - tx) / w;
      let open = 0;
      for (const [dx, dy] of STEPS) {
        const nx = tx + dx, ny = ty + dy;
        if (!map.walkable(nx, ny)) continue;
        open++;
        const key = ny * w + nx;
        if (seen[key] || d === max) continue;
        seen[key] = 1;
        queue.push(key);
      }
      if (d < min || open < 3 || reserved[id] || !'".,:_='.includes(map.charAt(tx, ty))) continue;
      const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
      if (dist2(x, y, origin.x, origin.y) < (min * 0.65 * TILE) ** 2) continue;
      if (origin !== player && dist2(x, y, player.x, player.y) < (13 * TILE) ** 2) continue;
      options.push({ tx, ty, x, y });
    }
  }
  return options.length ? rng.pick(options) : null;
}

export function createSignal(raid) {
  const map = raid.map.id;
  if (!Object.hasOwn(STATIONS, map)) return null;
  const rng = makeRng(raid.seed ^ 0x463133), reserved = reservedTiles(raid);
  const radio = site(raid, raid.player, 11, 17, reserved, rng);
  const box = radio && site(raid, radio, 18, 27, reserved, rng);
  if (!box) return null; // e.g. a tiny test map
  const station = STATIONS[map];
  const grid = makeGrid(4, 2, 'loot');
  autoPlace(grid, newItem(station.cargo));
  autoPlace(grid, newItem(rng.pick(['medkit', 'bandage', 'adrenaline'])));
  autoPlace(grid, newItem(station.ammo, { n: rng.int(10, 18) }));
  if (rng.chance(0.4)) autoPlace(grid, newItem(station.find));
  return {
    phase: 'idle', elapsed: 0, tracking: raid.profile?.flags?.trackSignal === true,
    station, recording: nextRecording(raid.profile, map) || null, radio,
    // Keep the cache separate from normal loot so rivals cannot open it before the frequency is known.
    cache: searchable('signal', 'signal', '通信箱', box.tx, box.ty, grid, 2),
  };
}

export function signalTarget(signal) {
  if (!signal || signal.phase === 'secured') return null;
  return signal.phase === 'located' ? signal.cache : signal.radio;
}

export function inSignalRange(raid) {
  const { radio } = raid.signal, p = raid.player;
  return dist2(radio.x, radio.y, p.x, p.y) <= SIGNAL.radius ** 2;
}

function pulse(raid) {
  const { radio } = raid.signal;
  raid.emitNoise(radio.x, radio.y, SIGNAL.noise, 'signal', raid.player);
  emit('signal', { phase: 'pulse', at: radio });
}

export function updateSignal(raid, dt) {
  const s = raid.signal;
  if (s?.phase !== 'receiving' || raid.state !== 'play' || !inSignalRange(raid)) return;
  const before = s.elapsed;
  s.elapsed = Math.min(SIGNAL.duration, s.elapsed + dt);
  for (let t = SIGNAL.pulse; t < SIGNAL.duration; t += SIGNAL.pulse) {
    if (before < t && s.elapsed >= t) pulse(raid);
  }
  if (s.elapsed < SIGNAL.duration - 1e-7) return;
  s.elapsed = SIGNAL.duration;
  s.phase = 'located';
  emit('signal', { phase: 'located', at: s.radio });
  emit('toast', { msg: s.tracking ? '受信完了。通信箱へ向かえ' : '受信完了。地図で通信箱を確認', kind: 'good' });
}

export function signalInteraction(raid) {
  const s = raid.signal;
  if (!s || s.phase === 'receiving') return null;
  const start = s.phase === 'idle', obj = start ? s.radio : s.cache, p = raid.player;
  const d = Math.sqrt(dist2(p.x, p.y, obj.x, obj.y));
  if (d > RAID.interactRange || !raid.los(p.x, p.y, obj.x, obj.y)) return null;
  const label = start ? '無線を受信する' : obj.searched && !obj.grid.items.length ? '通信箱(空)' : '通信箱を開ける';
  return { type: start ? 'receive' : 'cache', obj, label, d: d - 12 };
}

export function interactSignal(raid, target) {
  // The player can move between the prompt and the press. Never accept a stale or distant target.
  const hit = signalInteraction(raid);
  if (!hit || hit.obj !== target.obj || hit.type !== target.type || raid.state !== 'play') return false;
  const s = raid.signal;
  if (hit.type === 'receive') {
    s.tracking = true;
    s.phase = 'receiving';
    pulse(raid);
    emit('toast', { msg: '円内で受信。音で敵が寄る', kind: 'warn' });
  } else {
    const c = s.cache;
    if (!c.opened) {
      s.phase = 'secured';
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
