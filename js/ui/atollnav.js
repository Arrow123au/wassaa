// The guide points to the fixed installation, never to somebody behind a wall.
import { TILE } from '../config.js';
import { onFoot, renewWay } from '../world/ways.js';
import { WATCH, inside, remaining } from '../raid/atoll.js';

export function stationList(raid) {
  const p = raid.player, n = remaining(raid);
  renewWay(raid.map, raid.stations.map(s => s.point));
  return raid.stations.map(s => {
    const ex = s.point, dx = ex.x + TILE / 2 - p.x, dy = ex.y + TILE / 2 - p.y;
    const d = onFoot(raid.map, ex, p.x, p.y);
    return { ex, id: s.id, name: s.boss, kind: 'post', status: s.chief.dead ? 'cleared' : 'post',
      label: s.chief.dead ? '撃破' : (4 - n) + '/4 撃破', dist: d >= 0 ? d : Math.hypot(dx, dy), ang: Math.atan2(dy, dx) };
  });
}

export function dangerHere(raid) {
  for (const s of raid.stations) {
    const q = s.pulse;
    if (!q || s.chief.dead || !inside(q, raid.player)) continue;
    const w = WATCH[s.id];
    return { skill: w.skill, hint: w.hint, left: q.left, clock: Math.max(0, q.left).toFixed(1) + '秒' };
  }
  return null;
}

const center = (s, scale) => [(s.x + .5) * scale, (s.y + .5) * scale, Math.max(5, Math.min(14, scale * 1.65))];

export function stationNames(raid, scale, px, add) {
  for (const s of raid.stations) {
    const [x, y, r] = center(s, scale);
    add('post', s.boss, px, s.chief.dead ? '#88cdb8' : '#ffab97', { plate: true, must: true, id: s.id,
      strike: s.chief.dead, mark: [x - r, y - r, x + r, y + r] });
  }
}

export function drawStations(raid, c, scale, focus, reserve) {
  c.save();
  for (const s of raid.stations) {
    const [x, y, r] = center(s, scale);
    reserve(x, y, r + 1, r + 1);
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath();
    c.fillStyle = s.chief.dead ? '#76b8a5' : '#ff7354'; c.fill();
    c.strokeStyle = focus === s.point ? '#fff6ca' : '#15171b'; c.lineWidth = 1.6; c.stroke();
    c.lineWidth = 1.7; c.strokeStyle = '#15171b';
    c.beginPath();
    if (s.chief.dead) { c.moveTo(x - r * .45, y); c.lineTo(x - r * .1, y + r * .28); c.lineTo(x + r * .44, y - r * .3); }
    else c.rect(x - r * .14, y - r * .14, r * .28, r * .28);
    c.stroke();
  }
  c.restore();
}
