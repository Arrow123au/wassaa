// Short-lived presentation cache. Both the overhead guide and the chart use the same walkable route.
import { TILE } from '../config.js';
import { TAU } from '../core/util.js';
import { findPath, smoothPath } from '../world/path.js';
import { signalTarget } from '../raid/signal.js';

const routes = new WeakMap();

export function signalRoute(raid) {
  const { player: p, map, signal: s } = raid;
  const to = signalTarget(s);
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

export function drawSignalOnMap(c, raid, k, width, height) {
  const s = raid.signal;
  const to = signalTarget(s);
  if (!to) return;
  const gold = '#ffce76';
  c.save();
  if (s.tracking) {
    const { pts } = signalRoute(raid);
    c.beginPath();
    c.moveTo(raid.player.x * k, raid.player.y * k);
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i] * k, pts[i + 1] * k);
    c.lineWidth = 3.5; c.strokeStyle = '#0d1918'; c.stroke();
    c.setLineDash([4, 3]);
    c.lineWidth = 2; c.strokeStyle = gold; c.stroke();
    c.setLineDash([]);
  }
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
