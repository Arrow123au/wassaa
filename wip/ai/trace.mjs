import MAP from './proj/js/data/map_port.js';
import { Raid } from './proj/js/raid/raid.js';
import { AI_DEBUG } from './proj/js/raid/ai.js';
import { on, clearAll } from './proj/js/core/events.js';
import { newProfile, beginRaid } from './proj/js/game/profile.js';
const seed = Number(process.argv[2] || 11), until = Number(process.argv[3] || 90), every = Number(process.argv[4] || 2);
const p = newProfile(); beginRaid(p);
clearAll();
const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed, profile: p, dev: { god: true }, timeLimit: 3600 });
let hits = 0, shotsBy = {};
on('hit', (e) => hits++);
on('shot', (e) => { shotsBy[e.a.id] = (shotsBy[e.a.id] || 0) + 1; });
on('impact', (e) => {});
for (let i = 0; i < 60 * until; i++) {
  raid.update(1 / 60, null);
  if (i % (60 * every) === 0 && raid.t > 40) {
    for (const a of raid.actors) {
      if (a.kind !== 'ai' || a.dead || a.brain.state !== 'combat') continue;
      const b = a.brain;
      console.log(raid.t.toFixed(1), a.id, a.faction, 'pos', (a.x / 32).toFixed(1), (a.y / 32).toFixed(1), 'tgt', b.tgt && b.tgt.id, b.tgt && (b.tgt.x / 32).toFixed(1), b.tgt && (b.tgt.y / 32).toFixed(1), 'vis', b.tVis, 'cs', AI_DEBUG.csNames[b.cs], 'cov', b.covType, b.cph, 'blk', b.blocked, b.blockT.toFixed(2), 'react', b.reactT.toFixed(2), 'off', b.aimOff.toFixed(2), 'hp', a.hp.toFixed(0), 'mag', a.ammoInMag(), 'shots', shotsBy[a.id] || 0, 'hits', hits, 'acc', a.accMul.toFixed(2), 'wpn', a.weaponDef() && a.weaponDef().id, 'nav', b.navState, 'ff', b.ffClear, 'pause', b.pauseT.toFixed(2));
    }
  }
}
