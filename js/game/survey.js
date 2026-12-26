// A chart marks public places. The little gauges read bearing and distance to the nearest
// matching landmarks. Neither can look inside a box, grant access, or reveal a future drop.
import { TILE } from '../config.js';
import { LOCK_BY_ID } from '../data/locks.js';
import { def } from './itemutil.js';

const kinds = {
  food: ['crate', 'locker'], aid: ['med', 'tool'], gear: ['weapon', 'locker'], case: ['safe', 'file'],
};
const LETTERS = 'アイウエオカキクケコ';
const position = (q) => q.x + ',' + q.y;

export function surveyMarks(r, carried, keys = []) {
  const map = r.map.id, p = r.player, found = new Map();
  if (r.stations) return [];
  const occupied = new Set(keys.map(position));
  const distance = (q) => Math.hypot(q.x - p.x, q.y - p.y);
  const record = (q, name, d) => {
    const k = position(q);
    if (found.has(k) || occupied.has(k)) return;
    found.set(k, { x: q.x, y: q.y, name, source: d.short, dist: distance(q) });
  };
  const checks = new Set();
  for (const it of carried) {
    const d = def(it), probe = d.survey;
    if ((!probe && !d.points) || (d.map && d.map !== map) || checks.has(d.id)) continue;
    checks.add(d.id);
    if (d.points) {
      for (const id of d.points) {
        const c = r.locks.find((q) => q.lock.id === id);
        if (c && !c.searched) record(c, LOCK_BY_ID[id].zone + '・' + c.name, d);
      }
      continue;
    }
    let points;
    if (probe === 'return' || probe === 'out' || probe === 'panel') {
      points = [];
      if (probe !== 'panel') for (const e of r.extracts) points.push({ name: e.name, x: e.x + e.w / 2, y: e.y + e.h / 2 });
      if (probe !== 'out') for (const sw of r.switches) if (!sw.on) points.push({ ...sw, name: '制御盤' });
    } else if (probe === 'sealed') {
      // Locks are a subset of containers. Count a locked safe only once, and never mark a vault.
      points = r.containers.filter((c) => !c.vault && !c.door?.vault && (c.kind === 'safe' || (c.lock && !c.lock.open)));
    } else if (probe === 'body') points = [...r.containers.filter((c) => c.kind === 'body'), ...r.enemies.filter((e) => e.dead && e.loot?.items.length).map((e) => ({ x: e.x, y: e.y, name: '遺体' }))];
    else if (probe === 'supply') points = r.supplyDrop?.container ? [r.supplyDrop.container] : [];
    else if (probe === 'near' || probe === 'lock') points = r.locks.filter((c) => !c.lock.open);
    else points = r.containers.filter((c) => !c.vault && !c.door?.vault && c.kind !== 'signal' &&
      (probe === 'any' ? c.kind !== 'ground' && c.kind !== 'body' : kinds[probe] ? kinds[probe].includes(c.kind) : probe === c.kind));
    const nearest = points.filter((c) => !c.searched && (!d.radius || distance(c) <= d.radius * TILE))
      .sort((a, b) => distance(a) - distance(b)).slice(0, 3);
    for (const c of nearest) record(c, c.name, d);
  }
  return [...found.values()].sort((a, b) => a.dist - b.dist).slice(0, LETTERS.length)
    .map((q, i) => ({ ...q, n: LETTERS[i] }));
}
