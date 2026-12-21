import MAP from '/home/user/fogline/js/data/map_port.js';
import { Raid } from '/home/user/fogline/js/raid/raid.js';
import { newProfile, beginRaid } from '/home/user/fogline/js/game/profile.js';
import { findPath, pathStats } from '/home/user/fogline/js/world/path.js';
const p = newProfile(); beginRaid(p);
const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 5, profile: p });
const cnt = {};
for (const a of raid.actors) cnt[a.faction] = (cnt[a.faction] || 0) + 1;
console.log('actors', raid.actors.length, cnt, 'vis', raid.cond);
for (const a of raid.actors.slice(0, 40)) if (a.kind === 'ai') console.log(a.id, a.faction, a.brain.role, Math.round(a.x/32), Math.round(a.y/32), a.weapons.map(w => w && w.id).join(','), a.armor && a.armor.id, a.helmet && a.helmet.id);
const map = raid.map;
const grid = { w: map.w, h: map.h, walkable: (x, y) => map.walkable(x, y) };
let t0 = performance.now(); let n = 0, exp = 0, fails = 0;
for (let i = 0; i < 200; i++) {
  const s = map.randomFloor(null, raid.rng), g = map.randomFloor(null, raid.rng);
  const r = findPath(grid, s[0], s[1], g[0], g[1], { maxNodes: 4000 });
  n++; exp += pathStats.expanded; if (!r) fails++;
}
console.log('200 random paths ms', (performance.now() - t0).toFixed(1), 'avg expanded', (exp / n).toFixed(0), 'fails', fails);
// components
const w = map.w, h = map.h, comp = new Int32Array(w * h); let label = 0; const sizes = [];
for (let i = 0; i < w * h; i++) { if (comp[i] || !map.walkable(i % w, (i / w) | 0)) continue; label++; let st = [i]; comp[i] = label; let sz = 0;
  while (st.length) { const c = st.pop(); sz++; const x = c % w, y = (c - x) / w; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const j = ny * w + nx; if (!comp[j] && map.walkable(nx, ny)) { comp[j] = label; st.push(j); } } }
  sizes.push(sz); }
console.log('components', label, sizes.sort((a, b) => b - a).slice(0, 10));
