// A real page per seat, over the same in-memory room used by the co-op tests. All inputs use the solo pilot.
// node tools/squadplay.mjs 12 --kit=best --people=4 --from=1 [--log] [--trace]
import { pathToFileURL } from 'node:url';
import { clearAll } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { takePass } from '../js/game/atoll.js';
import { CoRaid, crossingRaid } from '../js/net/coraid.js';
import { handClock, makeRoom, memoryBus } from '../tests/fakeroom.mjs';
import { expedition, pilot } from './atollplay.mjs';

export function squad(seed, { kit = 'best', people = 4, net = { latency: 55, jitter: 14, loss: .01 }, quiet = 5 } = {}) {
  clearAll();
  const time = handClock(), bus = memoryBus(), rand = makeRng(seed ^ 393901);
  const seats = Array.from({ length: people }, (_, i) => 'seat' + i), pages = [];
  for (let me = 0; me < people; me++) {
    const p = expedition(kit);
    if (me) takePass(p);
    const room = makeRoom({ bus, clock: time, peer: seats[me], net, rand });
    const go = { room, seats, me, raid: 1, map: 'atoll', seed, trial: false };
    const raid = crossingRaid(p, go, quiet);
    if (!raid) throw Error('出撃できない');
    const co = new CoRaid({ raid, go, clock: () => time.now() / 1000 + me * 913.1, date: () => 1800000000000 + time.now() });
    pages.push({ room, raid, co, bot: pilot(raid, me), profile: raid.profile, input: { state: { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 } }, pressed: () => false } });
  }
  let frame = 0;
  function step(each) {
    for (const page of pages) {
      time.run(1000 / 60 / people);
      if (page.off) continue;
      const { raid, co } = page;
      co.frame(1 / 60);
      if (!raid.result) {
        each?.(page, frame);
        raid.update(1 / 60, page.input);
      } else {
        page.ended ??= frame;
        if (frame - page.ended > 180 || (frame - page.ended > 72 && co.settled)) {
          page.off = true;
          co.stop();
        }
      }
    }
    frame++;
  }
  function close() {
    for (const page of pages) {
      if (!page.off) page.co.stop();
      page.raid.deeds.stop();
    }
    clearAll();
  }
  return { pages, time, step, close, advance(seconds, each) { for (let i = 0; i < Math.round(seconds * 60); i++) step(each); } };
}

export function run(seed, options) {
  const q = squad(seed, options), { pages } = q, everybody = pages.map(p => p.raid);
  const play = (page, f) => { if (f % 6 === 0) page.bot.think(); page.input = page.bot.input; };
  try {
    const n = (everybody[0].timeLimit + 120) * 60;
    for (let frame = 0; frame < n && everybody.some(r => !r.result); frame++) {
      q.step(play);
      if (options.trace && frame % 600 === 0) console.log(frame / 60, ...everybody.map(r =>
        (r.world === 'own' ? '*' : '') + (r.result?.state || [r.player.x / 32 | 0, r.player.y / 32 | 0, r.player.hp | 0, r.stats.hits + '/' + r.stats.shots, r.stations.filter(s => s.chief.dead).length].join(','))));
    }
    if (everybody.some(r => !r.result || r.enemies.some(a => a.brainError))) throw Error('incomplete ' + seed);
    const members = everybody.map(r => {
      const { state, time, shots, hits, chiefs, dmgDealt, dmgTaken, killer } = r.result;
      return { state, time: Math.round(time), shots, hits, damage: Math.round(dmgDealt), taken: dmgTaken, posts: chiefs.length, killer };
    });
    return { seed, fog: everybody[0].cond.fog, back: members.filter(m => m.state === 'extracted').length,
      posts: Math.max(...members.map(m => m.posts)), members, bytes: Math.max(...pages.map(p => p.room.stats.max)) };
  } finally { q.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1] || d;
  const n = Number(process.argv[2] || 1), people = +arg('people', 4), kit = arg('kit', 'best'), start = +arg('from', 1);
  const tally = Array(people + 1).fill(0), posts = Array(5).fill(0);
  for (let i = 0; i < n; i++) {
    const s = run(start + i * 13, { people, kit, trace: process.argv.includes('--trace') });
    tally[s.back]++; posts[s.posts]++;
    if (process.argv.includes('--log')) console.log(JSON.stringify(s));
  }
  console.log({ n, people, kit, posts, survivors: tally, clear: n - tally[0], back: tally.reduce((t, c, i) => t + c * i, 0) });
}
