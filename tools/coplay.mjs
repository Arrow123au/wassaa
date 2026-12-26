// Co-play: real raids of up to four automatic players together, to the end (docs/SYSTEMS.md §18). Each of them is a page of its own with a profile, a kit, a clock and frames of
// its own, over the stand-in for the room (tests/fakeroom.mjs), and runs as js/main.js runs it: co.frame(dt), then raid.update(dt, input); after his own end the line goes on
// for a while. The player is that of tools/autoplay.mjs, who knows only what is on his screen. Two things come out of it:
//   - Does it all add up? Whatever is not on every page as it should be is printed as BAD, with the seed and the time. That is the only verdict here (exit code 1).
//   - How hard is a map for how many? The numbers for COOP in js/config.js. Whoever dies loses his kit, as alone.
//   node tools/coplay.mjs port 60 --party=2..4         60 raids of two, three and four by turns; --party=1: alone, to compare with; the map: or all of them by turns
//   --rtt=120 --jitter=30 --loss=1   the line: ms there and back, ms of unevenness, messages in a hundred that are lost       --rtt=mixed   another one in every raid, good and bad
//   --trouble=1   pages that go to the background, sleep, are closed, crash or leave, and lines that break or crawl; 0: nothing of it (as without the option), 2: twice as much
//   --host=1   the page of the second one begins first, and so it thinks for the enemies: is somebody as good on his own page as as a guest?
//   --fps=30   so many pictures a second on every page (60, 30 or 15; without it most have 60 and some fewer): with 30 a raid takes half the time
//   --coop='{"rivals":[0,0,1,2,3]}'   to try other numbers than those of js/config.js
//   --kit= --skills= --from= --leave=   as in tools/autoplay.mjs   --log  one JSON line per raid   --trace=<seed>  what everybody does in that raid, step by step
//   --read=a.txt,b.txt   plays nothing: the numbers of what --log has written, so that the parts can run side by side (with raids of one among them: the experience against his)
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { COOP, TILE as T, XP } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { DESTINATIONS, MAPS } from '../js/data/maps.js';
import { allItems, autoPlaceAny } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import * as prof from '../js/game/profile.js';
import { CoRaid, partyRaid } from '../js/net/coraid.js';
import { WATCH } from '../js/raid/atoll.js';
import { partOf, stillIn, worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { handClock, makeRoom, memoryBus } from '../tests/fakeroom.mjs';
import { crossing, expedition } from './atollplay.mjs';
import { KITS, outfit, steps, train } from './autoplay.mjs';

const TICK = 1 / 60, QUIET = 5, NAMES = ['ミナト', 'シオ', 'ナギ', 'トバリ'];      // (QUIET: as in js/main.js)
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), mean = (l) => (l.length ? sum(l) / l.length : 0);
/** Lines as people have them: at home, on a phone on the move, abroad, and one on which hardly anything works any more. */
const LINES = [{ rtt: 60, jitter: 10, loss: 0 }, { rtt: 120, jitter: 30, loss: 1 }, { rtt: 200, jitter: 60, loss: 2, stall: 2 }, { rtt: 320, jitter: 60, loss: 1, oneLine: true, stall: 3 }, { rtt: 500, jitter: 100, loss: 8, stall: 5 }];

/**
 * One raid of n people from the entry until it is over for all of them. o: n, line { rtt, jitter, loss, stall, oneLine }, trouble, kit, skills, fps, host (whose page begins first), leave, chores (when they go home at the latest, and what else they open: autoplay.mjs; chores by themselves where there is trouble), until (s: stop there),
 * step(world) after every tick: there world.befall(me, kind, s) lets something happen to a page (befalls), and if it gives true the raid is broken off. Gives { seed, map, n, line, bad: [what does not add up], pages: [one row for each of them], … }
 */
export function together(map, seed, { n = 2, line = LINES[1], trouble = 0, kit = KITS[map] ? map : 'shipyard', skills, fps, host = -1, leave, chores = trouble > 0, until = Infinity, step } = {}) {
  clearAll();
  const r = makeRng(seed * 6151 + n), time = handClock(), bus = memoryBus(), now = () => time.now() / 1000, seats = Array.from({ length: n }, (_, i) => 'peer' + i);
  const w = { map, seed, n, line, now, pages: [], page: null, bad: [], notes: [], two: Infinity, bus, time };                 // (two: since when two pages think for the enemies, each for its own)
  const say = (what, p = w.page) => w.bad.push('t ' + now().toFixed(1) + (p ? ' P' + (p.me + 1) : '') + ' ' + what);
  const within = (p, f) => { const was = w.page; w.page = p; try { f(); } catch (e) { say('exception: ' + (e.stack || e).toString().split('\n').slice(0, 4).join(' | ')); } w.page = was; };
  const cry = console.error; console.error = (...x) => say('error: ' + x.map((e) => (e?.stack || String(e)).split('\n').slice(0, 4).join(' | ')).join(' '));
  try {
    for (let me = 0; me < n; me++) w.pages.push(page(w, me, { r, map, seed, n, seats, line, kit, skills, fps, host, leave, chores, within, say }));
    if (trouble && n > 1) for (const p of w.pages) mishaps(w, p, r, trouble, within);
    w.befall = (me, kind, s = 1) => befalls(w, w.pages[me], r, within, kind, s);
    const end = Math.min(until, (DESTINATIONS[map].timeLimit || 600) + 330), look = n > 1 ? checks(w, say) : () => {};
    let off = until < Infinity;
    for (let i = 0; now() < end && !w.pages.every((p) => p.closed || p.hung); i++) {
      for (const p of w.pages) {
        time.run(1000 * TICK / n);
        while (p.plan.length && now() >= p.plan[0].at) { const { act } = p.plan.shift(); if (!p.closed && !p.hung) act(); }
        if (!p.closed && !p.hung && !p.asleep && now() >= p.from) within(p, () => p.tick());
      }
      if (i % 15 === 0) { look(); clocks(w); }
      if (step?.(w)) { off = true; break; }
    }
    if (n > 1) reckon(w, say); else if (w.pages[0].booked.some((b, i, l) => l.findIndex((x) => x.n === b.n) !== i)) say('somebody was killed twice');
    if (!off) for (const p of w.pages) if (!p.closed && !p.result) say('his raid has never ended: ' + p.raid?.state + ', ' + p.raid?.line.state, p);
  } finally { console.error = cry; for (const p of w.pages) p.co?.stop?.(); clearAll(); }
  const raids = w.pages.map((p) => p.raid).filter(Boolean);
  return { seed, map, n, lives: (w.lives || []).map((l) => (l?.to ? +(l.to - l.from).toFixed(1) : l?.from ? -1 : 0)), line, bad: w.bad, notes: w.notes, t: +now().toFixed(0), foes: Math.max(...raids.map((x) => x.spawned)), late: Math.max(...raids.map((x) => x.spawned - x.settled)), bytes: Math.max(...w.pages.map((p) => p.room.stats.max)), falls: w.pages.reduce((s, p) => s + p.falls, 0), rises: w.pages.reduce((s, p) => s + p.rises, 0),
    pages: w.pages.map((p) => ({ ...p.row, state: p.closed ? 'gone' : p.result?.state ?? 'none', seat: p.me, xp: p.result?.xp ?? 0, downs: p.raid?.stats.downs ?? 0, helps: p.raid?.stats.helps ?? 0, home: p.result?.home ?? 0,
      marks: p.marks.length, struck: p.struck, assists: sum(p.raid?.stats.assists ?? {}), near: sum(p.raid?.stats.near ?? {}), worth: ['kills', 'assists', 'near'].map((k) => Object.entries(p.raid?.stats[k] ?? {}).reduce((s, [f, x]) => s + x * XP.kill[f], 0)), dealt: Math.round(p.raid?.stats.dmgDealt ?? 0), fired: p.raid?.stats.shots ?? 0, did: p.did.map((l) => l.map(Math.round)), led: +p.led.toFixed(0), how: p.how })) };
}

/** An enemy, as every page has him: his number and what he is. */
const key = (e) => e.n + e.man, TELL = 8;      // s: so long it takes at most until somebody who has just come back has heard from the others who is dead

// ------------------------------------------------------------------------------------------------ a page
/**
 * p.tick(): what the page does in 1/60 s. every: on a slow phone there is a picture only every second or fourth time, and no step of the raid is longer than 1/30 s (js/main.js).
 * did: [as a guest, as host], each [s, damage, rounds], as long as all of them are in the raid: later the last one leads, and has all the enemies for himself
 * hung: he has left the page of his result, and the raid is over for his page as well; closed: the page is gone, with all that was on it; goneAt: when that was; out: from when to when it has heard nothing; aloneAt:
 * since when it goes on alone, for good, in a world of its own
 */
function page(w, me, { r, map, seed, n, seats, line: { rtt = 120, jitter = 30, loss = 1, stall = 0, oneLine = false }, kit, skills, fps, host, leave, chores, within, say }) {
  const far = !!DESTINATIONS[map].sectors, profile = far ? expedition(kit === 'relic' ? 'relic' : 'best', Number(skills ?? 30)) : train(outfit(kit, makeRng(seed * 31 + 7 + me * 7717)), skills), skew = me ? r.range(0, 3000) : 1500;
  const p = { me, profile, plan: [], from: host < 0 ? me && r() * 1.2 : me === host ? 0 : 4 + r(), k: 0, every: fps ? 60 / fps : r.weighted([[1, 6], [2, 3], [4, 1]]), asleep: false, closed: false, hung: false, goneAt: Infinity, lost: 0, raid: null, co: null, row: null, result: null, led: 0, did: [[0, 0, 0], [0, 0, 0]], falls: 0, rises: 0, booked: [], last: 0, helped: new Set(), counted: new Set(), felled: new Map(), marks: [], struck: 0, thrown: [], deaths: [], tolls: [], pain: null, how: '', shaky: -1e9, out: [], aloneAt: Infinity,
    stays: r.pick([2, 15, 1e9]), clock: () => w.now() + skew - p.lost, room: makeRoom({ bus: w.bus, clock: w.time, peer: seats[me], rand: makeRng(seed + 99 + me), net: { latency: rtt / 2, jitter: jitter / 2, loss: loss / 100, stall: stall / 100, stallMs: 700, oneLine } }) };
  p.mine = (type, fn) => on(type, (e) => { if (w.page === p) fn(e); });
  let hand = null, inp = null; const dt = Math.min(2, p.every) * TICK;
  const begin = () => {
    if (chores && !far) autoPlaceAny([profile.loadout.pouch, profile.loadout.pockets, profile.loadout.backpack?.g].filter(Boolean), newItem('key_vault'));
    prof.beginRaid(profile);
    const raid = p.raid = n > 1 ? partyRaid(profile, { map, seed, party: n, seat: me }, { quiet: QUIET }, true) : new Raid({ quiet: QUIET, mapDef: DESTINATIONS[map], seed, inv: profile.loadout, profile });
    p.hash = n > 1 ? worldHash(raid) : 0; p.credits = raid.profile.credits; p.own = new Set(allItems(raid.playerGrids(true)).map((it) => it.u));
    // Whose kill is it, and who has done his part? Asked where it is booked: each kill once, on one page, and what the page that thinks for the enemies says of the others on theirs.
    raid.kill = (a, ...more) => {
      const had = sum(raid.stats.kills), part = sum(raid.stats.assists), any = had + part + sum(raid.stats.near), up = !a.dead || a.fallen, own = raid.world === 'own', { lying } = raid;
      Raid.prototype.kill.call(raid, a, ...more);
      if (a === raid.player && up && a.dead) p.death = { at: w.now(), left: lying ? lying.left : null };
      if (a.kind !== 'ai') return;
      const e = { n: a.n, man: a.faction + (a.info?.reinforcement ? '+' : ''), at: w.now(), me };
      if (sum(raid.stats.kills) > had) p.booked.push(e);
      if (sum(raid.stats.assists) > part) p.helped.add(key(e));
      const times = sum(raid.stats.kills) + sum(raid.stats.assists) + sum(raid.stats.near) - any;
      if (times > 1 || (times && p.counted.has(e.n))) say('enemy ' + key(e) + ' is counted ' + (times > 1 ? times + ' times at once' : 'once more'), p); else if (times) p.counted.add(e.n);
      if (up && !p.felled.has(e.n)) p.felled.set(e.n, e.at);
      if (own && up && a.dead) p.deaths.push({ ...e, apart: out(p, e.at) || out(p, e.at, -1) || w.now() - w.two > 1.5, by: a.slayer?.kind === 'player' ? a.slayer.seat : null, helpers: raid.party.map((x) => x.seat).filter((s) => partOf(a, s)) });
    };
    raid.end = (...how) => { const had = sum(raid.stats.kills); Raid.prototype.end.call(raid, ...how); p.last += sum(raid.stats.kills) - had; };      // (shot down in the last moment, and nobody has said yet that they are dead)
    p.co = n > 1 ? new CoRaid({ raid, go: { room: p.room, seats, me, names: NAMES.slice(0, n), raid: 3 }, clock: p.clock, date: () => 1.7e12 + w.time.now() }) : null;
    // The marks that the chiefs of the atoll put on the ground: nobody may be hit by one that he has not seen for the whole time
    p.mine('atoll_warning', ({ site: s }) => p.marks.push({ foe: s.n, x: s.pulse.x, y: s.pulse.y, rage: s.pulse.rage, total: s.pulse.total, at: w.now(), t: raid.t, own: raid.world === 'own' }));
    const { player } = raid, take = player.takeHit;
    player.takeHit = function (r, h) {
      if (raid.stations && h.part === 'belly' && h.pen === 64 && h.cls === 'throw') {
        const m = p.marks.findLast((x) => x.foe === h.from.n), shown = m ? w.now() - m.at : 0; p.struck++;
        if (!m || shown < m.total - 0.1) say('hit by the mark of ' + h.from.n + ', seen for ' + shown.toFixed(1) + ' s');
      }
      return take.call(this, r, h);
    };
    p.mine('raid_end', (e) => { p.result = e.result; p.ended = w.now(); });
    p.mine('toss', (e) => { const g = raid.thrown.at(-1); if (e.phase === 'out') p.thrown.push({ who: e.a.kind === 'player' ? 'P' + (e.a.seat + 1) : 'enemy ' + e.a.n, foe: e.a.n, own: raid.isMe(e.a) || (e.a.kind === 'ai' && raid.world === 'own'), x: g.tx, y: g.ty, at: w.now() }); });
    p.mine('fall', (e) => { p.falls++; p.felled.set(e.a.n, w.now()); }); p.mine('rise', (e) => { p.rises++; w.notes.push('t ' + w.now().toFixed(1) + ' P' + (me + 1) + ' ' + e.a.faction + ' ' + e.a.n + ' stands up again'); });
    p.mine('ui_buy', (e) => p.tolls.push({ id: e.ex.id, cost: e.ex.cost || 0, at: w.now(), me }));
    for (const [type, what] of [['switch', (e) => e.s?.name], ['door', () => 'the vault'], ['signal', (e) => (e.phase === 'secured' ? 'the case of the receiver' : 'the receiver')]]) p.mine(type, (e) => { if (e.a ? raid.isMe(e.a) : e.phase === 'secured') w.notes.push('t ' + w.now().toFixed(1) + ' P' + (me + 1) + ' opens ' + what(e)); });
    p.mine('down', (e) => w.notes.push('t ' + w.now().toFixed(1) + ' P' + (me + 1) + ' down, by ' + (e.killer?.faction ? e.killer.faction + ' ' + e.killer.n : e.killer?.kind || 'nobody')));
    p.mine('up', (e) => { p.pain = null; p.upAt = w.now(); w.notes.push('t ' + w.now().toFixed(1) + ' P' + (me + 1) + ' up, ' + (e.by ? 'by P' + (e.by.seat + 1) : 'alone')); });      // (a round that is meant for his helper may fell him again within the same frame)
    hand = far ? crossing(raid, { dt, on: p.mine }) : steps(raid.profile, map, seed, { K: KITS[kit], raid, dt, leave, chores, on: p.mine });
  };
  p.tick = () => {
    if (!p.raid) begin();
    const { raid, co } = p;
    if (p.result && !p.row) p.row = hand.next().value;           // (he looks at what it was worth, once)
    if (p.result) { if (++p.k % 6 === 0 && co) after(); else if (!co) p.hung = true; return; }
    if (++p.k % p.every) return;
    co?.frame(TICK * p.every);
    const { stats } = raid, leads = !!co?.link.seat.leads, { dmgDealt, shots } = stats;
    if (leads) p.led += TICK * p.every;
    if (co?.alone) p.aloneAt = Math.min(p.aloneAt, w.now());
    for (let s = p.every * TICK; s > 1e-9 && !p.result; s -= dt) { const { done, value } = hand.next(); if (done) p.row = value; else inp = value.inp; raid.update(dt, inp); }
    if (w.pages.every((q) => q.raid?.state === 'play')) [TICK * p.every, stats.dmgDealt - dmgDealt, stats.shots - shots].forEach((x, i) => { p.did[+leads][i] += x; });
  };
  /** As js/main.js does it: the line goes on until everybody has heard of my end, and as long as he looks at the page of the result and somebody is still out there. */
  const after = () => {
    const { co } = p, t = w.now() - p.ended;
    co.frame(0.1);
    if (co.link.seat.leads) p.led += 0.1;
    if (t < 1.2 || (t < 3 && !co.settled) || (t < p.stays && w.pages.some((q) => q !== p && !q.result && !q.closed))) return;
    co.stop(); p.hung = true;
    const d = {}; for (const k in p.room.peers().find((x) => x.isMe).presence) d[k] = null;
    p.room.presence({ ...d, v: 'x', j: '' });                    // (js/net/lobby.js speaks again)
  };
  return p;
}

/** Did p hear nothing at that time, and for s seconds after it? */
const out = (p, at, s = 0) => at > p.aloneAt || p.out.some(([from, to]) => from < at + Math.min(s, 1) && to > at + s);

// ------------------------------------------------------------------------------------------------ what can happen to a page and to a line
const ENDS = ['close', 'crash', 'quit'];
/**
 * This happens to page p from `at` on, for s seconds: 'sleep', 'tab', 'cut', 'slow'; or for good: 'close', 'crash', 'quit'. It goes into p.plan: [{ at, act }], done one after the other.
 * p.shaky: until when nobody can expect that this page knows how everything is.
 */
function befalls(w, p, r, within, kind, s, at = w.now()) {
  const { room, plan: l } = p, peer = 'peer' + p.me, note = (what) => { p.how += (p.how ? ', ' : '') + what + ' at ' + w.now().toFixed(0); w.notes.push('t ' + w.now().toFixed(1) + ' P' + (p.me + 1) + ' ' + what); };
  const bye = () => w.bus.post({ room: '', peer, guest: false, kind: 'viewer', k: 'bye' });             // the room has noticed that he is gone
  const shake = (more) => { p.shaky = Math.max(p.shaky, w.now() + s + more); }, hide = (away) => { if (p.co) within(p, () => p.co.hide(away)); };
  const deaf = () => p.out.push([w.now(), Infinity]), hears = () => { p.out.at(-1)[1] = w.now(); };
  ({
    /** The app is changed, or the phone locked: nothing runs any more, and after a while the room lets go of him. Sometimes nobody has told the page. */
    sleep() {
      const told = r() < 0.85, stands = r() < 0.5, gone = at + r.range(3, 25), back = s > 4 ? r.range(0.2, 2) : 0; let from = 0;
      l.push({ at, act: () => { note('sleeps ' + s.toFixed(0) + ' s'); shake(15); deaf(); if (told) hide(true); p.asleep = true; from = w.now(); w.time.after(60, () => { if (p.asleep) room.cut(true, true); }); } });
      if (gone < at + s) l.push({ at: gone, act: bye });
      l.push({ at: at + s, act: () => { if (stands) p.lost += w.now() - from; p.asleep = false; room.cut(false); if (back) room.cut(true); else hears(); if (told) hide(false); } });
      if (back) l.push({ at: at + s + back, act: () => { room.cut(false); hears(); } });
    },
    /** Another tab on a computer: no pictures, but everything is heard. */
    tab() { l.push({ at, act: () => { note('in the background ' + s.toFixed(0) + ' s'); shake(12); deaf(); hide(true); p.asleep = true; } }, { at: at + s, act: () => { p.asleep = false; hears(); hide(false); } }); },
    cut() { const seen = r() < 0.6; l.push({ at, act: () => { note('no line for ' + s.toFixed(0) + ' s' + (seen ? '' : ', and nobody notices')); shake(15); deaf(); room.cut(true, !seen); } }, { at: at + s, act: () => { room.cut(false); hears(); } }); },
    slow() { const { net } = room, was = { ...net }; l.push({ at, act: () => { note('a bad line for ' + s.toFixed(0) + ' s'); shake(12); Object.assign(net, { latency: r.range(200, 600), jitter: r.range(30, 200), loss: r.range(0.02, 0.25) }); } }, { at: at + s, act: () => Object.assign(net, was) }); },
    close() { l.push({ at, act: () => { note('closes the page'); hide(true); room.leave(); p.closed = true; } }); },
    crash() { l.push({ at, act: () => { note('the page dies'); p.closed = true; room.cut(true, true); w.time.after(r.range(1, 40) * 1000, bye); } }); },
    quit() { l.push({ at, act: () => { if (p.raid?.state === 'play') { note('leaves'); within(p, () => p.raid.end('mia')); } } }); },
  })[kind]();
  l.sort((a, b) => a.at - b.at);
}
/** One after the other in the first eight minutes, now and then none. */
function mishaps(w, p, r, trouble, within) {
  for (let at = r.range(8, 160); at < 0.53 * (DESTINATIONS[w.map].timeLimit || 900); at += r.range(20, 220)) {
    const kind = r.weighted([['sleep', 3], ['tab', 2], ['cut', 3], ['slow', 2], ['close', 0.6], ['crash', 0.6], ['quit', 0.8]]), s = r.weighted([[r.range(0.5, 4), 4], [r.range(4, 20), 4], [r.range(20, 150), 2]]);
    if (r() < 0.5 * trouble) { befalls(w, p, r, within, kind, s, at); at += s; if (ENDS.includes(kind)) break; }
  }
}

// ------------------------------------------------------------------------------------------------ what has to be the same on all pages, while they play
/** Every quarter of a second. What crosses the line is late, so only what lasts is wrong; and where a page has slept or had no line, nobody asks it. */
/** How long the chiefs live once they have been hit. */
function clocks(w) {
  for (const p of w.pages) if (p.raid?.stations && p.raid.world === 'own' && p.raid.state === 'play') p.raid.stations.forEach((s, i) => { const l = (w.lives ??= [])[i] ??= {}; if (l.from === undefined && s.chief.hp < s.chief.maxHp) l.from = w.now(); if (l.from !== undefined && l.to === undefined && s.chief.dead) l.to = w.now(); });
}
function checks(w, say) {
  const since = new Map(), stands = (a) => (!a ? 'unknown' : a.left ? 'out' : a.fallen ? 'fallen' : a.dead ? 'dead' : 'up');
  const lasts = (key, wrong, s, what, p) => { if (!wrong) { since.delete(key); return; } if (!since.has(key)) since.set(key, w.now()); else if (w.now() - since.get(key) > s) { since.set(key, Infinity); say(what(), p); } };
  const there = (p) => p.co && !p.closed && !p.hung && !p.asleep && w.now() > p.shaky && w.now() > p.from + 5 && !p.co.alone && p.co.link.up && p.raid.line.state === 'ok', plays = (p) => there(p) && p.raid.state === 'play';
  const who = (p) => 'P' + (p.me + 1), lifeOf = ({ raid, closed }) => (raid.player.dead ? 'dead' : raid.result || closed ? 'left' : raid.player.down ? 'down' : 'up');
  return () => {
    w.two = w.pages.filter((p) => p.raid && !p.closed && !p.hung && !p.asleep && p.co.link.seat.leads).length > 1 ? Math.min(w.two, w.now()) : Infinity;
    for (const p of w.pages) if (p.closed || p.hung) p.goneAt = Math.min(p.goneAt, w.now());
    const all = w.pages.filter(there), calm = w.pages.every((p) => p.closed || p.hung || (there(p) && w.now() > p.shaky));
    for (const p of w.pages) if (p.raid && !p.closed) for (const a of p.raid.enemies) if (a?.brainError && !a.told) { a.told = true; say('an enemy could not think: ' + a.faction + ' ' + a.n, p); }
    lasts('hosts', calm && all.some(plays) && all.filter((p) => p.co.link.seat.leads).length !== 1, 6, () => all.filter((p) => p.co.link.seat.leads).length + ' hosts: ' + all.map((p) => who(p) + ' ' + p.co.link.seat.state).join(', '));
    for (const g of w.pages) {
      const h = plays(g) && w.pages[g.co.link.seat.host], tie = h && h !== g && there(h) && h.co.link.seat.leads;
      const same = (key, wrong, s, what) => lasts(g.me + key, tie && wrong(), s, what, g);
      if (tie !== !!g.tie || (tie && g.tie !== h)) for (const k of [...since.keys()]) if (k.startsWith(g.me + ' ') && / (foe|thing|exit|crate|signal)/.test(k)) since.delete(k);
      g.tie = tie ? h : null;
      // (less than 2 s, as he hears it, are made good a tenth of a second in every second: APART and DRIFT in js/net/coraid.js)
      const off = h ? g.raid.t - h.raid.t : 0; for (const [most, s] of [[2.6, 4], [1, 25]]) same(' clock' + s, () => Math.abs(off) > most, s, () => 'his clock is off by ' + off.toFixed(1) + ' s');
      if (tie) for (let i = 0; i < Math.max(h.raid.enemies.length, g.raid.enemies.length); i++) {
        const x = h.raid.enemies[i], y = g.raid.enemies[i], tell = () => 'enemy ' + (i + 1) + ' (' + (x || y)?.faction + ') is ' + stands(y) + ', and where the host is, ' + stands(x);
        same(' foe' + i, () => stands(x) !== stands(y) && h.raid.state === 'play', 5, tell);
        same(' foeman' + i, () => stands(x) === 'up' && stands(y) === 'up' && (x.faction !== y.faction || x.weapons[0]?.id !== y.weapons[0]?.id), 3, () => tell() + ' and another man: ' + [y, x].map((a) => a.faction + ' with ' + a.weapons[0]?.id).join(' instead of '));
        same(' foeat' + i, () => stands(x) === 'up' && stands(y) === 'up' && Math.hypot(x.x - y.x, x.y - y.y) > 6 * T, 4, () => tell() + ', ' + Math.round(Math.hypot(x.x - y.x, x.y - y.y) / T) + ' m from there');
        same(' foehp' + i, () => stands(x) === 'up' && stands(y) === 'up' && Math.abs(x.hp / x.maxHp - y.hp / y.maxHp) > 0.2 && h.raid.state === 'play', 3, () => tell() + ', and has ' + y.hp.toFixed(0) + ' HP instead of ' + x.hp.toFixed(0));
        same(' foebody' + i, () => stands(x) === 'dead' && stands(y) === 'dead' && !!x.loot && !!y.loot && Math.hypot(x.x - y.x, x.y - y.y) > 3 * T, 6, () => tell() + ', his body ' + Math.round(Math.hypot(x.x - y.x, x.y - y.y) / T) + ' m from there');
      }
      if (tie && h.raid.state === 'play') {
        g.raid.extracts.forEach((e, k) => same(' exit' + k, () => g.raid.usable(e) !== h.raid.usable(h.raid.extracts[k]), 6, () => 'the exit ' + e.id + ' is ' + (g.raid.usable(e) ? 'open' : 'closed') + ' here only'));
        const [a, b] = [g, h].map(({ raid: { supplyDrop: d } }) => (d ? d.tx + '/' + d.ty : 'nowhere')); same(' crate', () => a !== b, 6, () => 'the supply crate is ' + a + ', and where the host is, ' + b);
        const [c, d] = [g, h].map(({ raid: { signal: s } }) => ({ is: s?.stage ?? 'nowhere', has: s ? s.elapsed / s.need : 0 })); same(' signal', () => c.is !== d.is || Math.abs(c.has - d.has) > 0.2, 6, () => 'the receiver is ' + [c, d].map((x) => x.is + ' ' + (100 * x.has).toFixed(0) + ' %').join(', and where the host is, '));
      }
      if (tie) g.co.world.things.forEach((t, k) => { const o = h.co.world.things[k]; same(' thing' + k, () => t.is() !== o.is() && h.raid.state === 'play', 8, () => t.type + ' ' + t.n + ' is ' + (t.is() ? 'open' : 'closed') + ' here only'); });
      // (whoever has slept, or had no line, looks at the others anew: how long somebody had been gone before that he cannot know, js/net/coraid.js listen)
      if (!plays(g)) for (const k of [...since.keys()]) if (new RegExp('^' + g.me + ' (life|hp|mate)').test(k)) since.delete(k);
      if (plays(g)) for (const q of w.pages) if (q !== g && q.raid) {
        const a = g.raid.party[q.me], life = lifeOf(q), here = a.dead ? 'dead' : a.left ? 'left' : a.down ? 'down' : 'up', fine = q.closed || q.hung ? w.now() > q.shaky && a.left | a.dead : there(q);
        lasts(g.me + ' life' + q.me, (q.closed ? !q.co.alone : there(q)) && life !== here, q.closed || q.hung ? 60 : 8, () => who(q) + ' is ' + here + ', but ' + life, g);
        lasts(g.me + ' hp' + q.me, fine && plays(q) && life === 'up' && here === 'up' && Math.abs(a.hp / a.maxHp - q.raid.player.hp / q.raid.player.maxHp) > 0.2, 4, () => who(q) + ' has ' + a.hp.toFixed(0) + ' HP here instead of ' + q.raid.player.hp.toFixed(0), g);
        lasts(g.me + ' mate' + q.me, fine && plays(q) && life === 'up' && here === 'up' && Math.hypot(a.x - q.raid.player.x, a.y - q.raid.player.y) > 6 * T, 4, () => who(q) + ' stands ' + Math.round(Math.hypot(a.x - q.raid.player.x, a.y - q.raid.player.y) / T) + ' m from where he is', g);
      }
    }
    for (const p of w.pages) if (p.raid?.stations && !p.closed && !p.asleep && p.raid.state === 'play' && w.now() > p.from + 5) {
      const want = COOP.chief[Math.max(1, stillIn(p.raid).filter((a) => !a.away).length)];
      lasts(p.me + ' weight', p.raid.stations.some((s) => s.chief.brain && !s.chief.dead && Math.abs(s.chief.maxHp - WATCH[s.id].hp * want) > 3), 1, () => 'the chiefs have ' + p.raid.stations.map((s) => s.chief.maxHp).join('/') + ' HP, and it should be ×' + want, p);
      const relics = p.raid.enemies.filter((a) => a?.loot).map((a) => allItems([a.loot]).filter((it) => it.id.startsWith('relic_')).length);
      lasts(p.me + ' relic', relics.some((n) => n > 1), 1, () => 'two relics on one body', p);
    }
    for (const p of w.pages) if (p.raid) {
      const { player } = p.raid;
      if (p.death && !p.died) {                                  // nobody may lie there and die because of the line
        p.died = p.death.at;
        const { left } = p.death;
        const could = w.pages.filter((q) => q !== p && q.raid && !q.closed && !q.asleep && !q.result && !q.raid.player.dead && !q.raid.player.down && w.now() > q.shaky && w.now() > p.shaky && w.now() - (q.upAt ?? -99) > 4 && !q.co.alone && !p.co.alone);
        if (left > 0.3 && could.length) say('died on the ground with ' + left.toFixed(0) + ' s left, though ' + could.map(who).join(' and ') + ' could have come', p);
        if (left === null && p.raid.stats.downs < 2 && could.length && p.raid.timeLeft > 0) say('died without falling down first, though ' + could.map(who).join(' and ') + ' was up', p);
      }
      const { dmgTaken } = p.raid.stats; if (!player.down) p.pain = null; else if (p.pain === null) p.pain = dmgTaken; else if (dmgTaken > p.pain + 0.5) { say('is hurt while he lies there: ' + (dmgTaken - p.pain).toFixed(0), p); p.pain = dmgTaken; }
      lasts(p.me + ' lies', player.down && !p.result && !p.asleep && !p.closed, 150, () => 'lies there for ever', p);
    }
  };
}

// ------------------------------------------------------------------------------------------------ and what has to add up at the end
function reckon(w, say) {
  const { pages } = w, on_ = pages.filter((p) => p.raid), calm = pages.every((p) => p.shaky < 0 && !p.closed);
  if (new Set(on_.map((p) => p.hash)).size > 1) say('the pages have built different worlds', null);
  // Every enemy whom one of the people has killed is booked once, by the one who did it, and whoever has done his part finds that with him, as long as he is still in the raid and
  // hears of it. Only while there are two worlds, because a page has heard nothing for too long (or has its line back this very moment), the same man may be killed in both of them; or if whoever has killed him had gone
  // before the other page was there again (never): nobody could tell it any more. The same if he had put his own page away before that, and then had no 3 s to tell it. But only if nobody else
  // was there meanwhile who knew it as well (knew), and had time enough for it.
  const by = (l) => { const m = new Map(); for (const e of l) m.set(key(e), [...(m.get(key(e)) || []), e]); return m; }, text = (e) => 'P' + (e.me + 1) + ' t ' + e.at.toFixed(1);
  const booked = by(pages.flatMap((p) => p.booked)), told = by(pages.flatMap((p) => p.deaths)), said = (k) => (told.get(k) || []).map((d) => text(d) + ' by ' + (d.by === null ? 'nobody' : 'P' + (d.by + 1))).join(', ') || 'nowhere';
  const odd = (fine, what) => (fine ? w.notes : w.bad).push(what), hears = (me, at) => { const p = pages[me]; return !p.closed && !out(p, at, 10) && Math.min(p.died ?? Infinity, p.ended ?? Infinity) > at + 1 && w.now() > at + 3; };
  const knew = (d, e, to) => e.at > to + TELL && pages.some((q) => q.me !== d.me && q.me !== e.me && q.felled.get(e.n) < to && Math.min(q.goneAt, q.ended ?? Infinity, q.died ?? Infinity) > to + TELL && !q.out.some(([from, back]) => from < to + TELL && back > to));
  const never = (d, e) => { const { out: l, goneAt, ended = Infinity } = pages[d.me]; return pages[e.me].out.some(([from, to]) => from <= d.at && (to > e.at || (!knew(d, e, to) && (to > goneAt || (to > d.at && l.some(([away, back]) => away > d.at && away < to && Math.min(ended, goneAt, e.at) < back + 3)))))); };
  for (const [k, l] of booked) if (l.length > 1 || !told.has(k)) odd((told.get(k) || []).some((d) => d.apart) || l.some((d) => l.some((e) => d.at < e.at && never(d, e))), 'enemy ' + k + ' is the kill of ' + l.map(text).join(' and ') + '; he has died: ' + said(k));
  for (const [k, l] of told) for (const d of l) {
    if (d.by !== null && !booked.has(k) && hears(d.by, d.at)) odd(d.apart, 'enemy ' + k + ' is booked by nobody; he has died: ' + said(k));
    for (const h of d.helpers) if (d.by !== null && h !== d.by && hears(h, d.at) && !pages[h].helped.has(k) && !(booked.get(k) || []).some((e) => e.me === h)) odd(d.apart, 'P' + (h + 1) + ' has helped with enemy ' + k + ', but does not know it; he has died: ' + said(k));
  }
  // Whatever is thrown flies on every page, on a line that takes less than 2 s for it (js/net/coraid.js BYGONE); only not where he who throws it has fallen in that very moment.
  if (calm && w.line.rtt <= 200) for (const p of on_) for (const x of p.thrown) if (x.own) for (const q of on_) {
    if (q !== p && hears(q.me, x.at) && !(q.felled.get(x.foe) < x.at + 1) && !q.thrown.some((y) => y.who === x.who && Math.abs(y.at - x.at) < 3 && Math.hypot(y.x - x.x, y.y - x.y) < 2 * T)) say('has never seen what ' + x.who + ' threw at t ' + x.at.toFixed(1), q);
  }
  // Every mark is on every page that hears, at the same place
  if (calm && w.line.rtt <= 200) for (const p of on_) for (const x of p.marks) if (x.own) for (const q of on_) {
    if (q !== p && hears(q.me, x.at) && !(q.felled.get(x.foe) < x.at + 1) && !q.marks.some((y) => !y.own && y.foe === x.foe && y.x === x.x && y.y === x.y && y.rage === x.rage && y.at - x.at < 2)) say('has never seen the mark of ' + x.foe + ' at t ' + x.at.toFixed(1), q);
  }
  // what everybody has is his own, and each thing is there once
  const whose = new Map(), tolls = on_.flatMap((p) => p.tolls);
  for (const p of on_) {
    const { raid, me } = p, there = [...raid.playerGrids(true), ...raid.containers.map((c) => c.grid), ...raid.ground.map((g) => g.grid), ...raid.enemies.filter((a) => a?.loot).map((a) => a.loot)], seen = new Set();
    for (const it of allItems(there)) { if (seen.has(it.u)) say('there are two of the same ' + it.id, p); seen.add(it.u); if (whose.has(it.u)) say('has a thing of P' + (whose.get(it.u) + 1) + ': ' + it.id, p); whose.set(it.u, p.me); }
    // Whoever pays the toll of an exit has less; only if one who sits lower has paid for the same does he have it back, as soon as he hears of that (js/net/coworld.js): at once, or when the line is there again.
    const cost = (l) => sum(l.map((x) => x.cost)), twice = (s, on = () => true) => p.tolls.filter((x) => tolls.some((y) => y.id === x.id && y.me < me && Math.abs(y.at - x.at) < s && on(y))), paid = cost(p.tolls), spent = p.credits - raid.profile.credits;
    if (spent < paid - cost(twice(Infinity)) || spent > paid - cost(twice(2, (y) => hears(y.me, y.at)).filter((x) => hears(me, x.at)))) say('has ' + -spent + ' CR more than before, and has paid ' + paid, p);
    const { refused, broken, missed, dropped } = p.co.link.stats, { max } = p.room.stats;
    if (refused || broken || max > 4096 || (calm && (missed || dropped))) say('the line: ' + JSON.stringify({ refused, broken, missed, dropped, max }), p);
    if (raid.stats.downs > 2) say('was down ' + raid.stats.downs + ' times', p);
    if (p.result) { const q = raid.profile, had = sum(q.stats.kills); prof.applyRaidResult(q, p.result, { rng: makeRng(1) }); if (sum(q.stats.kills) - had !== p.booked.length + p.last) say('his save has ' + (sum(q.stats.kills) - had) + ' kills more, and he has killed ' + (p.booked.length + p.last), p); }
  }
  // who was helped up has a helper
  const ups = w.notes.filter((s) => / up, by P/.test(s)).length, helps = on_.reduce((s, p) => s + p.raid.stats.helps, 0);
  if (calm && helps !== ups) w.notes.push(ups + ' were helped up, and ' + helps + ' have helped');
}

// ------------------------------------------------------------------------------------------------ what many raids add up to
/** One line for raids of the same size. Who sets out together comes home together, so a raid is one throw of the dice, not two or four: ± is reckoned by raids. alone: the experience an hour of one alone, to compare with. */
export function table(rs, alone = 0) {
  const ps = rs.flatMap((x) => x.pages), out = ps.filter((p) => p.state === 'extracted'), time = sum(ps.map((p) => p.t || 0)), per = (f, d = 1) => mean(ps.map(f)).toFixed(d), pc = (x) => (100 * x).toFixed(0), xp = 3600 * sum(ps.map((p) => p.xp)) / time;
  const part = rs.map((x) => mean(x.pages.map((p) => +(p.state === 'extracted')))), home = mean(part), off = Math.sqrt(mean(part.map((x) => (x - home) ** 2)) / Math.max(1, rs.length - 1)), died = {};
  for (const p of ps) if (p.state === 'dead') died[p.killer || '?'] = (died[p.killer || '?'] || 0) + 1;
  const minute = (leads) => { const l = ps.filter((p) => p.did).map((p) => p.did[leads]); return (60 * sum(l.map((d) => d[1])) / sum(l.map((d) => d[0]))).toFixed(0); };
  return `${rs.length} raids of ${rs[0].n}: home ${pc(home)} ±${pc(off)} % (all ${pc(mean(part.map((x) => +(x === 1))))}, nobody ${pc(mean(part.map((x) => +(x === 0))))}) | ${(time / ps.length).toFixed(0)} s | kills ${per((p) => sum(p.kills || {}))} (${Object.keys(XP.kill).map((k) => k + ' ' + per((p) => p.kills?.[k] || 0)).join(', ')})` +
    ` | loot of a survivor ${mean(out.map((p) => p.loot)).toFixed(0)} | XP an hour ${xp.toFixed(0)}${alone ? ', ×' + (xp / alone).toFixed(2) : ''} | came later ${mean(rs.map((x) => x.late)).toFixed(1)} | died of ${Object.entries(died).sort((a, b) => b[1] - a[1]).map(([k, x]) => k + ' ' + x).join(', ') || 'nothing'}` +
    (rs[0].n > 1 ? ` | down ${per((p) => p.downs, 2)}, helped up ${per((p) => p.helps, 2)} | assists ${per((p) => p.assists)}, near ${per((p) => p.near)} | damage a minute as host ${minute(1)}, as guest ${minute(0)} | rises ${sum(rs.map((x) => x.rises))} of ${sum(rs.map((x) => x.falls))}` : '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), opt = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
  const [map = 'port', count = '12'] = args, maps = map === 'all' ? Object.keys(MAPS) : [map], [lo, hi = lo] = opt('party', '2..4').split('..').map(Number), rs = [], t0 = Date.now(), only = opt('trace');
  if (!maps.every((m) => DESTINATIONS[m]) || !(lo >= 1 && hi <= 4 && lo <= hi)) throw new Error('coplay.mjs <map or all> <raids> --party=1 to 4, or 2..4');
  for (const f of opt('read', '').split(',').filter(Boolean)) rs.push(...readFileSync(f, 'utf8').split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)));
  Object.assign(COOP, JSON.parse(opt('coop', '{}')));
  for (let i = 0, plays = opt('read') ? 0 : Number(count); i < plays; i++) {
    const seed = Number(opt('from', 1)) + i * 13, n = lo + (i % (hi - lo + 1)), m = maps[Math.floor(i / (hi - lo + 1)) % maps.length], line = opt('rtt') === 'mixed' ? LINES[(seed * 7) % LINES.length] : { rtt: Number(opt('rtt', 120)), jitter: Number(opt('jitter', 30)), loss: Number(opt('loss', 1)) };
    if (only && Number(only) !== seed) continue;
    const x = together(m, seed, { n, line, trouble: Number(opt('trouble', 0)), kit: opt('kit', undefined), skills: opt('skills'), fps: Number(opt('fps', 0)) || undefined, host: Number(opt('host', -1)) });
    rs.push(x);
    if (process.argv.includes('--log')) console.log(JSON.stringify(x));
    for (const b of x.bad) console.log(`BAD ${m} seed ${seed}, ${n} people, line ${JSON.stringify(line)}: ${b}`);
    if (x.bad.length || only) for (const s of x.notes) console.log('    ' + s);
  }
  for (const n of [1, 2, 3, 4]) for (const m of [...Object.keys(DESTINATIONS), '']) {
    const l = rs.filter((x) => x.n === n && (!m || x.map === m)), one = rs.filter((x) => x.n === 1 && (!m || x.map === m)).flatMap((x) => x.pages);
    if (l.length && (m || l.some((x) => x.map !== l[0].map))) console.log((m || 'all maps') + ': ' + table(l, one.length && 3600 * sum(one.map((p) => p.xp)) / sum(one.map((p) => p.t || 0))));
  }
  const bad = rs.reduce((s, x) => s + x.bad.length, 0);
  console.log(`${rs.length} raids, ${bad} things that do not add up (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (bad) process.exitCode = 1;
}
