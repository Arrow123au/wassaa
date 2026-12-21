import MAP from './proj/js/data/map_port.js';
import { Raid } from './proj/js/raid/raid.js';
import { AI_DEBUG } from './proj/js/raid/ai.js';
import { on, clearAll } from './proj/js/core/events.js';
import { newProfile, beginRaid } from './proj/js/game/profile.js';
const seed = Number(process.argv[2] || 11), id = Number(process.argv[3] || 17), from = Number(process.argv[4] || 58), until = Number(process.argv[5] || 70);
const p = newProfile(); beginRaid(p);
clearAll();
const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed, profile: p, dev: { god: true }, timeLimit: 3600 });
const a = raid.actors.find((x) => x.id === id);
for (let i = 0; i < 60 * until; i++) {
  raid.update(1 / 60, null);
  if (raid.t > from && i % 15 === 0) {
    const b = a.brain;
    console.log(raid.t.toFixed(2), b.state, AI_DEBUG.csNames[b.cs], 'pos', a.x.toFixed(0), a.y.toFixed(0), 'v', a.vx.toFixed(0), a.vy.toFixed(0), 'nav', b.navState, 'goal', b.navGX.toFixed(0), b.navGY.toFixed(0), 'adv', b.advX.toFixed(0), b.advY.toFixed(0), 'path', b.path && Array.from(b.path).map((v) => Math.round(v)).join(','), 'pi', b.pi, 'unst', b.unstickT.toFixed(2), b.stuckN, 'moved', b.moved, 'busy', !!a.reload, a.speed.toFixed(0), 'tired', b.tired, a.stamina.toFixed(0));
  }
}
