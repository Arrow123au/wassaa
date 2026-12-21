import MAP from './proj/js/data/map_port.js';
import { Raid } from './proj/js/raid/raid.js';
import { AI_DEBUG } from './proj/js/raid/ai.js';
import { on, clearAll } from './proj/js/core/events.js';
import { newProfile, beginRaid } from './proj/js/game/profile.js';
const seed = Number(process.argv[2] || 3), mins = Number(process.argv[3] || 5);
const p = newProfile(); beginRaid(p);
clearAll();
const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed, profile: p, dev: { god: true }, timeLimit: 3600 });
let shots = 0, deaths = 0, alerts = { suspicious: 0, combat: 0 };
const deathsBy = {};
on('shot', () => shots++); on('death', (e) => { deaths++; deathsBy[e.a.faction] = (deathsBy[e.a.faction] || 0) + 1; });
on('alert', (e) => alerts[e.level]++);
AI_DEBUG.profile = true;
const t0 = performance.now();
const stateTime = {};
const dt = 1 / 60;
for (let i = 0; i < 60 * 60 * mins; i++) {
  raid.update(dt, null);
  if (i % 60 === 0) for (const a of raid.actors) if (a.kind === 'ai' && !a.dead) stateTime[a.brain.state] = (stateTime[a.brain.state] || 0) + 1;
  if (i % (60 * 60) === 0) {
    const alive = raid.actors.filter(a => a.kind === 'ai' && !a.dead);
    const st = {}; for (const a of alive) st[a.faction + ':' + a.brain.state] = (st[a.faction + ':' + a.brain.state] || 0) + 1;
    console.log('t', Math.round(raid.t), 'alive', alive.length, JSON.stringify(st));
  }
}
const ms = performance.now() - t0;
console.log('total ms', ms.toFixed(0), 'per sim s', (ms / (60 * mins)).toFixed(2), 'ai ms per sim s', (AI_DEBUG.ms / (60 * mins)).toFixed(2));
console.log('shots', shots, 'deaths', deaths, deathsBy, 'alerts', alerts, 'left', raid.actors.filter(a => a.left).length);
console.log('debug', JSON.stringify({ ...AI_DEBUG, lastError: AI_DEBUG.lastError.slice(0, 400), csNames: undefined }));
console.log('stateTime', stateTime);
for (const a of raid.actors) if (a.kind === 'ai' && !a.dead && raid.map.blocksMove(Math.floor(a.x / 32), Math.floor(a.y / 32))) console.log('IN WALL', a.id);
