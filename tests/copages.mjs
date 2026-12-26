// Real raids of several people in one node process: n pages over the stand-in for the room (fakeroom.mjs), each with a clock, a profile, hands and frames of its
// own, as js/main.js runs them: co.frame(dt), then raid.update(dt, input). For tests/down.test.mjs, tests/cofight.test.mjs, tools/coplay.mjs.
//   What to keep in mind: js/core/events.js is ONE bus for all pages of the process, so whoever listens has to ask whose event it is (w.page says which page is
// running), and raid.deeds of only one raid listens at a time: 腕前 is tested with one page. raid.t may jump on a guest's page.
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { DESTINATIONS as MAPS } from '../js/data/maps.js';
import { newItem } from '../js/game/itemutil.js';
import { newProfile } from '../js/game/profile.js';
import { CoRaid, partyRaid } from '../js/net/coraid.js';
import { Raid } from '../js/raid/raid.js';
import { handClock, makeRoom, memoryBus } from './fakeroom.mjs';

const NAMES = ['ミナト', 'シオ', 'ナギ', 'トバリ'];
/** Hands that do nothing yet: hands.state as in js/core/input.js, press(action) for what is pressed once. */
export function hands() {
  const set = new Set();
  return { state: { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false, sneak: false }, pressed: (k) => set.delete(k), press: (k) => set.add(k) };
}
/** Somebody who has been about for a while, with a rifle and rounds. */
export function somebody(more = {}) {
  const p = Object.assign(newProfile(), { level: 10, ...more });
  p.flags.tutorial = false;
  p.loadout.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } });
  return p;
}

/**
 * n pages in one raid (1: somebody alone, without a line, to compare with). A page: { me, raid, co, room, input, profile, on, bot }; on = false: no frame of it runs any more; bot(page): called before each of its frames.
 * o: map, seed, trial, net (fakeroom.mjs), fps, kit(profile, seat), quiet, limit, late: [s after which a seat begins], calm: nobody else is there who thinks, and nobody comes
 */
export function pages(n, { map = 'port', seed = 7, trial = false, net = {}, fps = 30, kit = () => {}, quiet = 0, limit, late = [], calm = false } = {}) {
  clearAll();
  const time = handClock(), bus = memoryBus(), rand = makeRng(seed + 99), rng = makeRng(seed), seats = Array.from({ length: n }, (_, i) => 'peer' + i), dt = 1 / fps;
  const now = () => time.now() / 1000, w = { pages: [], page: null, log: [], now, dt, bus, time };
  for (let me = 0; me < n; me++) {
    const profile = somebody(); kit(profile, me);
    const skew = me ? rng.range(0, 3000) : 1500, room = makeRoom({ bus, clock: time, peer: seats[me], net: { latency: 80, jitter: 15, ...net }, rand });
    const page = { me, room, profile, input: hands(), on: true, bot: null, raid: null, co: null };
    page.begin = () => {
      page.raid = n > 1 ? partyRaid(profile, { map, seed, party: n, seat: me, trial }, { quiet, timeLimit: limit }) : new Raid({ quiet, timeLimit: limit, mapDef: MAPS[map], seed, inv: profile.loadout, profile });
      if (calm) empty(page.raid);
      page.co = n < 2 ? { frame() {} } : new CoRaid({ raid: page.raid, go: { room, seats, me, names: NAMES.slice(0, n), raid: 3 }, clock: () => now() + skew, date: () => 1.7e12 + time.now() });
    };
    w.pages.push(page); if (!late[me]) page.begin();
  }
  for (const k of ['mate', 'down', 'up', 'help', 'fall', 'rise', 'death', 'hit', 'toast', 'raid_end']) on(k, (e) => w.log.push({ me: w.page?.me, at: now(), k, ...e }));
  /** Everybody's frames for s seconds, one page after the other. each(page) after each of them. */
  w.run = (s, each) => {
    for (const end = now() + s; now() < end - 1e-9;) for (const p of w.pages) {
      time.run(1000 / fps / n);
      if (!p.on || now() < (late[p.me] || 0)) continue;
      w.page = p;
      if (!p.raid) p.begin();
      p.bot?.(p); p.co.frame(dt); p.raid.update(dt, p.input);
      each?.(p); w.page = null;
    }
  };
  /** Until it is so, at most s seconds. Gives how long it took, or null. */
  w.until = (is, s = 5) => { const from = now(); while (!is()) { if (now() - from > s) return null; w.run(0.1); } return now() - from; };
  /** What page me has been told about the people: ['down 0', 'up 0', 'alone' …], from the entry `since` of the log on */
  w.told = (me, since = 0) => w.log.slice(since).filter((l) => l.me === me && l.k === 'mate').map((l) => l.phase + (l.a ? ' ' + l.a.seat : ''));
  /** The figure of somebody on the page of somebody else. */
  w.mate = (me, seat) => w.pages[me].raid.party[seat];
  /** Puts somebody somewhere on his own page; the others see him there a moment later. */
  w.put = (me, x, y) => { const { raid } = w.pages[me], a = raid.player; ({ x: a.x, y: a.y } = raid.map.moveCircle(x, y, a.r, 0, 0)); a.vx = a.vy = 0; return a; };
  return w;
}

/** Nobody thinks, nobody comes: for what the people do among themselves. The enemies stay where they are, and the messages carry them. */
export function empty(raid) {
  raid.actors = raid.actors.filter((a) => a.kind === 'player');
  raid.nextReinforce = 1e9; raid.supplyDropAt = 1e9;
}
