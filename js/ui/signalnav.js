// Short-lived presentation cache. Both the overhead guide and the chart use the same walkable route; to a way out the arrow leads along js/world/ways.js.
import { TILE } from '../config.js';
import { TAU } from '../core/util.js';
import { findPath, smoothPath } from '../world/path.js';
import { firstLeg } from '../world/ways.js';
import { signalTarget } from '../raid/signal.js';
import { guidePin } from '../raid/relay.js';
import { diveTarget } from '../raid/dive.js';

const routes = new WeakMap();

export const signalRoute = (raid) => routeTo(raid, raid.signal, signalTarget(raid.signal));
export const diveRoute = (raid, pin = guidePin(raid)) => routeTo(raid, pin, diveTarget(pin));

function routeTo(raid, s, to) {
  const { player: p, map } = raid;
  if (!to) return null;
  const x = Math.floor(p.x * 2 / TILE), y = Math.floor(p.y * 2 / TILE);
  const old = routes.get(s);
  if (old && old.to === to && old.x === x && old.y === y && old.version === map.version) return old;
  const raw = findPath(map, p.x, p.y, to.x, to.y, { tile: TILE, snap: 0, maxNodes: map.w * map.h });
  const pts = smoothPath(map, raw, p.r, TILE, p.x, p.y);
  let tail = 0;
  for (let i = 2; i < pts.length; i += 2) tail += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
  const route = { x, y, to, version: map.version, pts, tail };
  routes.set(s, route);
  return route;
}

let leg = null;
/** [x, y]: where the player goes first to get to this exit. The middle of the exit when it can be reached in a straight line, or not at all. */
export function exitLeg(raid, ex) {
  const { player: p, map } = raid, x = Math.floor(p.x * 2 / TILE), y = Math.floor(p.y * 2 / TILE);
  if (!leg || leg.ex !== ex || leg.x !== x || leg.y !== y || leg.version !== map.version) {
    leg = { ex, x, y, version: map.version, to: firstLeg(map, ex, p.x, p.y, p.r) || [ex.x + ex.w / 2, ex.y + ex.h / 2] };
  }
  return leg.to;
}

function trail(c, raid, pts, k, color) {
  c.beginPath();
  c.moveTo(raid.player.x * k, raid.player.y * k);
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i] * k, pts[i + 1] * k);
  c.lineWidth = 3.5; c.strokeStyle = '#0d1918'; c.stroke();
  c.setLineDash([4, 3]);
  c.lineWidth = 2; c.strokeStyle = color; c.stroke();
  c.setLineDash([]);
}

/** A hollow diamond leaves a coincident key number readable. */
export function drawDiveOnMap(c, raid, k, width, height, keyed) {
  const d = guidePin(raid);
  if (!diveTarget(d)) return;
  const color = d.item ? '#80eed3' : '#cbb3fa', r = d.tracking || keyed ? 12 : 10;
  const x = Math.max(r, Math.min(width - r, d.box.x * k));
  const y = Math.max(r, Math.min(height - r, d.box.y * k));
  c.save();
  if (d.tracking) trail(c, raid, diveRoute(raid).pts, k, color);
  c.translate(x, y); c.rotate(Math.PI / 4);
  const a = r * Math.SQRT1_2;
  c.beginPath(); c.rect(-a, -a, a * 2, a * 2);
  if (!keyed) { c.fillStyle = '#221d33'; c.fill(); }
  c.strokeStyle = '#100d1b'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = color; c.lineWidth = 2; c.stroke();
  if (!keyed) {
    c.fillStyle = color;
    if (d.item) {
      c.rotate(-Math.PI / 4);
      c.fillRect(-5, -4, 10, 8);
      c.fillStyle = '#173b3d'; c.fillRect(-1, -4, 2, 4);
    } else c.fillRect(-3, -3, 6, 6);
  }
  c.restore();
}

export function drawSignalOnMap(c, raid, k, width, height) {
  const s = raid.signal;
  const to = signalTarget(s);
  if (!to) return;
  const gold = '#ffce76';
  c.save();
  if (s.tracking) trail(c, raid, signalRoute(raid).pts, k, gold);
  const r = s.tracking ? 11 : 9;
  const x = Math.max(r, Math.min(width - r, to.x * k));
  const y = Math.max(r, Math.min(height - r, to.y * k));
  c.translate(x, y);
  c.beginPath(); c.arc(0, 0, r - 1, 0, TAU);
  c.fillStyle = '#182421'; c.fill();
  c.lineWidth = 1.8; c.strokeStyle = gold; c.stroke();
  c.fillStyle = gold;
  if (s.phase === 'located') {
    c.strokeRect(-4.5, -3.5, 9, 7);
    c.fillRect(-1, -3, 2, 6);
  } else {
    for (let i = -2; i <= 2; i++) {
      const h = 5 - 1.8 * Math.abs(i);
      c.fillRect(i * 2.4 - 0.75, -h, 1.5, h * 2);
    }
  }
  c.restore();
}
