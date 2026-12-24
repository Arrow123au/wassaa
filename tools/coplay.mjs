// Co-play: real raids of up to four automatic players together, to the end (docs/SYSTEMS.md §18). Each of them is a page of its own with a profile, a kit, a clock and frames of
// its own, over the stand-in for the room (tests/fakeroom.mjs), and runs as js/main.js runs it: co.frame(dt), then raid.update(dt, input); after his own end the line goes on
// for a while. The player is that of tools/autoplay.mjs, who knows only what is on his screen. Two things come out of it:
//   - Does it all add up? Whatever is not on every page as it should be is printed as BAD, with the seed and the time. That is the only verdict here (exit code 1).
//   - How hard is a map for how many? The numbers for COOP in js/config.js. Whoever dies loses his kit, as alone.
//   node tools/coplay.mjs port 60 --party=2..4         60 raids of two, three and four by turns; --party=1: alone, to compare with; the map: or all of them by turns
//   --rtt=120 --jitter=30 --loss=1   the line: ms there and back, ms of unevenness, messages in a hundred that are lost       --rtt=mixed   another one in every raid, good and bad
//   --trouble=1   pages that go to the background, sleep, are closed, crash or leave, and lines that break or crawl; 0: nothing of it (as without the option), 2: twice as much
//   --fps=30   so many pictures a second on every page (60, 30 or 15; without it most have 60 and some fewer): with 30 a raid takes half the time
//   --kit= --skills= --from= --leave=   as in tools/autoplay.mjs   --log  one JSON line per raid   --trace=<seed>  what everybody does in that raid, step by step
import { pathToFileURL } from 'node:url';
import { TILE as T } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { MAPS } from '../js/data/maps.js';
import { allItems } from '../js/game/inventory.js';
import * as prof from '../js/game/profile.js';
import { CoRaid, partyRaid } from '../js/net/coraid.js';
import { counts, worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { handClock, makeRoom, memoryBus } from '../tests/fakeroom.mjs';
import { KITS, outfit, steps, summary, train } from './autoplay.mjs';

const TICK = 1 / 60, QUIET = 5, NAMES = ['ミナト', 'シオ', 'ナギ', 'トバリ'];      // (QUIET: as in js/main.js)
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), mean = (l) => (l.length ? sum(l) / l.length : 0);
/** Lines as people have them: at home, on a phone on the move, abroad, and one on which hardly anything works any more. */
const LINES = [{ rtt: 60, jitter: 10, loss: 0 }, { rtt: 120, jitter: 30, loss: 1 }, { rtt: 200, jitter: 60, loss: 2, stall: 2 }, { rtt: 320, jitter: 60, loss: 1, oneLine: true, stall: 3 }, { rtt: 500, jitter: 100, loss: 8, stall: 5 }];

/**
 * One raid of n people from the entry until it is over for all of them. o: n, line { rtt, jitter, loss, stall, oneLine }, trouble, kit, skills, fps, until (s: stop there),
 * step(world) after every tick. Gives { seed, map, n, line, bad: [what does not add up], pages: [one row for each of them], … }
 */
export function together(map, seed, { n = 2, line = LINES[1], trouble = 0, kit = KITS[map] ? map : 'shipyard', skills, fps, until = Infinity, step } = {}) {
  clearAll();
  const r = makeRng(seed * 6151 + n), time = handClock(), bus = memoryBus(), now = () => time.now() / 1000, seats = Array.from({ length: n }, (_, i) => 'peer' + i);
  const w = { map, seed, n, now, pages: [], page: null, bad: [], notes: [], bus, time };
  const say = (what, p = w.page) => w.bad.push('t ' + now().toFixed(1) + (p ? ' P' + (p.me + 1) : '') + ' ' + what);
  const within = (p, f) => { const was = w.page; w.page = p; try { f(); } catch (e) { say('exception: ' + (e.stack || e).toString().split('\n').slice(0, 4).join(' | ')); } w.page = was; };
  const cry = console.error; console.error = (...x) => say('error: ' + x.map((e) => (e?.stack || String(e)).split('\n').slice(0, 4).join(' | ')).join(' '));
  try {
    for (let me = 0; me < n; me++) w.pages.push(page(w, me, { r, map, seed, n, seats, line, kit, skills, fps, within, say }));
    if (trouble && n > 1) for (const p of w.pages) p.plan = mishaps(w, p, r, trouble, within);
    const end = Math.min(until, (MAPS[map].timeLimit || 600) + 330), look = n > 1 ? checks(w, say) : () => {};
    for (let i = 0; now() < end && !w.pages.every((p) => p.closed || p.hung); i++) {
      for (const p of w.pages) {
        time.run(1000 * TICK / n);
        while (p.plan.length && now() >= p.plan[0].at) { const { act } = p.plan.shift(); if (!p.closed && !p.hung) act(); }
        if (!p.closed && !p.hung && !p.asleep && now() >= p.from) within(p, () => p.tick());
      }
      if (i % 15 === 0) look();
      step?.(w);
    }
    if (n > 1) reckon(w, say); else if (w.pages[0].booked.some((b, i, l) => l.findIndex((x) => x.n === b.n) !== i)) say('somebody was killed twice');
    if (until === Infinity) for (const p of w.pages) if (!p.closed && !p.result) say('his raid has never ended: ' + p.raid?.state + ', ' + p.raid?.line.state, p);
  } finally { console.error = cry; for (const p of w.pages) p.co?.stop?.(); clearAll(); }
  const raids = w.pages.map((p) => p.raid).filter(Boolean);
  return { seed, map, n, line, bad: w.bad, notes: w.notes, t: +now().toFixed(0), late: Math.max(...raids.map((x) => x.spawned - x.settled)), falls: w.pages.reduce((s, p) => s + p.falls, 0), rises: w.pages.reduce((s, p) => s + p.rises, 0),
    pages: w.pages.map((p) => ({ ...p.row, state: p.closed ? 'gone' : p.result?.state ?? 'none', seat: p.me, xp: p.result?.xp ?? 0, downs: p.raid?.stats.downs ?? 0, helps: p.raid?.stats.helps ?? 0, home: p.result?.home ?? 0,
      assists: sum(p.raid?.stats.assists ?? {}), near: sum(p.raid?.stats.near ?? {}), dealt: Math.round(p.raid?.stats.dmgDealt ?? 0), fired: p.raid?.stats.shots ?? 0, led: +p.led.toFixed(0), how: p.how })) };
}

// ------------------------------------------------------------------------------------------------ a page
/**
 * p.tick(): what the page does in 1/60 s. every: on a slow phone there is a picture only every second or fourth time, and no step of the raid is longer than 1/30 s (js/main.js).
 * hung: he has left the page of his result, and the raid is over for his page as well; closed: the page is gone, with all that was on it
 */
function page(w, me, { r, map, seed, n, seats, line: { rtt = 120, jitter = 30, loss = 1, stall = 0, oneLine = false }, kit, skills, fps, within, say }) {
  const profile = train(outfit(kit, makeRng(seed * 31 + 7 + me * 7717)), skills), skew = me ? r.range(0, 3000) : 1500;
  const p = { me, profile, plan: [], from: me ? r() * 1.2 : 0, k: 0, every: fps ? 60 / fps : r.weighted([[1, 6], [2, 3], [4, 1]]), asleep: false, closed: false, hung: false, lost: 0, raid: null, co: null, row: null, result: null, led: 0, falls: 0, rises: 0, booked: [], deaths: [], paid: 0, how: '', shaky: -1e9,
    stays: r.pick([2, 15, 1e9]), clock: () => w.now() + skew - p.lost, room: makeRoom({ bus: w.bus, clock: w.time, peer: seats[me], rand: makeRng(seed + 99 + me), net: { latency: rtt / 2, jitter: jitter / 2, loss: loss / 100, stall: stall / 100, stallMs: 700, oneLine } }) };
  p.mine = (type, fn) => on(type, (e) => { if (w.page === p) fn(e); });
  let hand = null, inp = null; const dt = Math.min(2, p.every) * TICK;
  const begin = () => {
    prof.beginRaid(profile);
    const raid = p.raid = n > 1 ? partyRaid(profile, { map, seed, party: n, seat: me }, { quiet: QUIET }, true) : new Raid({ quiet: QUIET, mapDef: MAPS[map], seed, inv: profile.loadout, profile });
    p.hash = n > 1 ? worldHash(raid) : 0; p.credits = raid.profile.credits; p.own = new Set(allItems(raid.playerGrids(true)).map((it) => it.u));
    // Whose kill is it? Asked where it is booked: once for every enemy, on one page.
    raid.kill = (a, ...more) => {
      const had = sum(raid.stats.kills), up = !a.dead || a.fallen, own = raid.world === 'own', { lying } = raid;
      Raid.prototype.kill.call(raid, a, ...more);
      if (a === raid.player && up && a.dead) p.death = { at: w.now(), left: lying ? lying.left : null };
      if (a.kind !== 'ai') return;
      const e = { n: a.n, man: a.faction + (a.info?.reinforcement ? '+' : ''), at: w.now(), me };
      if (sum(raid.stats.kills) > had) p.booked.push(e);
      if (own && up && a.dead) p.deaths.push({ ...e, by: more[0]?.kind === 'player' ? more[0].seat : null, alone: !!p.co?.alone });
    };
    p.co = n > 1 ? new CoRaid({ raid, go: { room: p.room, seats, me, names: NAMES.slice(0, n), raid: 3 }, clock: p.clock, date: () => 1.7e12 + w.time.now() }) : null;
    p.mine('raid_end', (e) => { p.result = e.result; p.ended = w.now(); });
    p.mine('fall', () => p.falls++); p.mine('rise', (e) => { p.rises++; w.notes.push('t ' + w.now().toFixed(1) + ' P' + (me + 1) + ' ' + e.a.faction + ' ' + e.a.n + ' stands up again'); });
    p.mine('ui_buy', (e) => { p.paid += e.ex.cost || 0; p.tolls = [...(p.tolls || []), e.ex.id]; });
    p.mine('down', () => { p.fell = w.now(); }); p.mine('up', (e) => { p.fell = null; w.notes.push('t ' + w.now().toFixed(1) + ' P' + (me + 1) + ' up, ' + (e.by ? 'by P' + (e.by.seat + 1) : 'alone')); });
    hand = steps(raid.profile, map, seed, { K: KITS[kit], raid, dt, on: p.mine });
  };
  p.tick = () => {
    if (!p.raid) begin();
    const { raid, co } = p;
    if (p.result && !p.row) p.row = hand.next().value;           // (he looks at what it was worth, once)
    if (p.result) { if (++p.k % 6 === 0 && co) after(); else if (!co) p.hung = true; return; }
    if (++p.k % p.every) return;
    co?.frame(TICK * p.every);
    if (co?.link.seat.leads) p.led += TICK * p.every;
    for (let s = p.every * TICK; s > 1e-9 && !p.result; s -= dt) { const { done, value } = hand.next(); if (done) p.row = value; else inp = value.inp; raid.update(dt, inp); }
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

// ------------------------------------------------------------------------------------------------ what can happen to a page and to a line
/** One after the other for each page, in the first eight minutes: [{ at, act }]. shaky: until when nobody can expect that this page knows how everything is. */
function mishaps(w, p, r, trouble, within) {
  const l = [], peer = 'peer' + p.me, { room } = p, note = (s) => { p.how += (p.how ? ', ' : '') + s + ' at ' + w.now().toFixed(0); w.notes.push('t ' + w.now().toFixed(1) + ' P' + (p.me + 1) + ' ' + s); };
  const bye = () => w.bus.post({ room: '', peer, guest: false, kind: 'viewer', k: 'bye' });             // the room has noticed that he is gone
  const shake = (s) => { p.shaky = Math.max(p.shaky, w.now() + s); }, long = () => r.weighted([[r.range(0.5, 4), 4], [r.range(4, 20), 4], [r.range(20, 150), 2]]);
  const kinds = {
    /** The app is changed, or the phone locked: nothing runs any more, and after a while the room lets go of him. Sometimes nobody has told the page. */
    sleep: (s, at) => {
      const told = r() < 0.85, stands = r() < 0.5, gone = at + r.range(3, 25); let from = 0;
      l.push({ at, act: () => { note('sleeps ' + s.toFixed(0) + ' s'); shake(s + 15); if (told && p.co) within(p, () => p.co.hide(true)); p.asleep = true; from = w.now(); w.time.after(60, () => { if (p.asleep) room.cut(true, true); }); } });
      if (gone < at + s) l.push({ at: gone, act: bye });
      l.push({ at: at + s, act: () => { if (stands) p.lost += w.now() - from; p.asleep = false; room.cut(false); if (s > 4) room.cut(true); if (told && p.co) within(p, () => p.co.hide(false)); } });
      if (s > 4) l.push({ at: at + s + r.range(0.2, 2), act: () => room.cut(false) });
    },
    /** Another tab on a computer: no pictures, but everything is heard. */
    tab: (s, at) => { l.push({ at, act: () => { note('in the background ' + s.toFixed(0) + ' s'); shake(s + 12); if (p.co) within(p, () => p.co.hide(true)); p.asleep = true; } }, { at: at + s, act: () => { p.asleep = false; if (p.co) within(p, () => p.co.hide(false)); } }); },
    cut: (s, at) => { const seen = r() < 0.6; l.push({ at, act: () => { note('no line for ' + s.toFixed(0) + ' s' + (seen ? '' : ', and nobody notices')); shake(s + 15); room.cut(true, !seen); } }, { at: at + s, act: () => room.cut(false) }); },
    slow: (s, at) => { const { net } = room, was = { ...net }; l.push({ at, act: () => { note('a bad line for ' + s.toFixed(0) + ' s'); shake(s + 12); Object.assign(net, { latency: r.range(200, 600), jitter: r.range(30, 200), loss: r.range(0.02, 0.25) }); } }, { at: at + s, act: () => Object.assign(net, was) }); },
    close: (_, at) => l.push({ at, act: () => { note('closes the page'); if (p.co) within(p, () => p.co.hide(true)); room.leave(); p.closed = true; } }),
    crash: (_, at) => { l.push({ at, act: () => { note('the page dies'); p.closed = true; room.cut(true, true); w.time.after(r.range(1, 40) * 1000, bye); } }); },
    quit: (_, at) => l.push({ at, act: () => { if (p.raid?.state === 'play') { note('leaves'); within(p, () => p.raid.end('mia')); } } }),
  };
  for (let at = r.range(8, 160); at < 480;) {
    const kind = r.weighted([['sleep', 3], ['tab', 2], ['cut', 3], ['slow', 2], ['close', 0.6], ['crash', 0.6], ['quit', 0.8]]), s = long();
    if (r() < 0.5 * trouble) { kinds[kind](s, at); at += s; if (['close', 'crash', 'quit'].includes(kind)) break; }
    at += r.range(20, 220);
  }
  return l.sort((a, b) => a.at - b.at);
}

// ------------------------------------------------------------------------------------------------ what has to be the same on all pages, while they play
/** Every quarter of a second. What crosses the line is late, so only what lasts is wrong; and where a page has slept or had no line, nobody asks it. */
function checks(w, say) {
  const since = new Map(), stands = (a) => (!a ? 'unknown' : a.left ? 'out' : a.fallen ? 'fallen' : a.dead ? 'dead' : 'up');
  const lasts = (key, wrong, s, what, p) => { if (!wrong) { since.delete(key); return; } if (!since.has(key)) since.set(key, w.now()); else if (w.now() - since.get(key) > s) { since.set(key, Infinity); say(what(), p); } };
  const there = (p) => p.co && !p.closed && !p.hung && !p.asleep && w.now() > p.shaky && w.now() > p.from + 5 && !p.co.alone && p.co.link.up && p.raid.line.state === 'ok', plays = (p) => there(p) && p.raid.state === 'play';
  const who = (p) => 'P' + (p.me + 1), lifeOf = ({ raid, closed }) => (raid.player.dead ? 'dead' : raid.result || closed ? 'left' : raid.player.down ? 'down' : 'up');
  return () => {
    const all = w.pages.filter(there), calm = w.pages.every((p) => p.closed || p.hung || (there(p) && w.now() > p.shaky));
    for (const p of w.pages) if (p.raid && !p.closed) for (const a of p.raid.enemies) if (a?.brainError && !a.told) { a.told = true; say('an enemy could not think: ' + a.faction + ' ' + a.n, p); }
    lasts('hosts', calm && all.some(plays) && all.filter((p) => p.co.link.seat.leads).length !== 1, 6, () => all.filter((p) => p.co.link.seat.leads).length + ' hosts: ' + all.map((p) => who(p) + ' ' + p.co.link.seat.state).join(', '));
    for (const g of w.pages) {
      const h = plays(g) && w.pages[g.co.link.seat.host], tie = h && h !== g && there(h) && h.co.link.seat.leads;
      const same = (key, wrong, s, what) => lasts(g.me + key, tie && wrong(), s, what, g);
      if (tie !== !!g.tie || (tie && g.tie !== h)) for (const k of [...since.keys()]) if (k.startsWith(g.me + ' foe') || k.startsWith(g.me + ' thing')) since.delete(k);
      g.tie = tie ? h : null;
      same(' clock', () => Math.abs(g.raid.t - h.raid.t) > 1.5, 4, () => 'his clock is off by ' + (g.raid.t - h.raid.t).toFixed(1) + ' s');
      if (tie) for (let i = 0; i < Math.max(h.raid.enemies.length, g.raid.enemies.length); i++) {
        const x = h.raid.enemies[i], y = g.raid.enemies[i], tell = () => 'enemy ' + (i + 1) + ' (' + (x || y)?.faction + ') is ' + stands(y) + ', and where the host is, ' + stands(x);
        same(' foe' + i, () => stands(x) !== stands(y) && h.raid.state === 'play', 5, tell);
        same(' foeat' + i, () => stands(x) === 'up' && stands(y) === 'up' && Math.hypot(x.x - y.x, x.y - y.y) > 6 * T, 4, () => tell() + ', ' + Math.round(Math.hypot(x.x - y.x, x.y - y.y) / T) + ' m from there');
        same(' foebody' + i, () => stands(x) === 'dead' && stands(y) === 'dead' && !!x.loot && !!y.loot && Math.hypot(x.x - y.x, x.y - y.y) > 3 * T, 6, () => tell() + ', his body ' + Math.round(Math.hypot(x.x - y.x, x.y - y.y) / T) + ' m from there');
      }
      if (tie) g.co.world.things.forEach((t, k) => { const o = h.co.world.things[k]; same(' thing' + k, () => t.is() !== o.is() && h.raid.state === 'play', 8, () => t.type + ' ' + t.n + ' is ' + (t.is() ? 'open' : 'closed') + ' here only'); });
      if (plays(g)) for (const q of w.pages) if (q !== g && q.raid) {
        const a = g.raid.party[q.me], life = lifeOf(q), here = a.dead ? 'dead' : a.left ? 'left' : a.down ? 'down' : 'up', fine = q.closed || q.hung ? w.now() > q.shaky && a.left | a.dead : there(q);
        lasts(g.me + ' life' + q.me, (q.closed ? !q.co.alone : there(q)) && life !== here, q.closed || q.hung ? 60 : 8, () => who(q) + ' is ' + here + ', but ' + life, g);
        lasts(g.me + ' mate' + q.me, fine && plays(q) && life === 'up' && here === 'up' && Math.hypot(a.x - q.raid.player.x, a.y - q.raid.player.y) > 6 * T, 4, () => who(q) + ' stands ' + Math.round(Math.hypot(a.x - q.raid.player.x, a.y - q.raid.player.y) / T) + ' m from where he is', g);
      }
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
      if (player.down !== !!p.wasDown) { p.wasDown = player.down; if (!player.down) p.upAt = w.now(); }
      lasts(p.me + ' lies', player.down && !p.asleep && !p.closed, 150, () => 'lies there for ever', p);
    }
  };
}

// ------------------------------------------------------------------------------------------------ and what has to add up at the end
function reckon(w, say) {
  const { pages } = w, on_ = pages.filter((p) => p.raid), calm = pages.every((p) => p.shaky < 0 && !p.closed);
  if (new Set(on_.map((p) => p.hash)).size > 1) say('the pages have built different worlds', null);
  // every enemy whom one of the people has killed is booked once, by the one who did it (whose raid was still going on)
  const booked = pages.flatMap((p) => p.booked), deaths = pages.flatMap((p) => p.deaths), key = (e) => e.n + e.man, by = (l, f) => { const m = new Map(); for (const e of l) m.set(f(e), [...(m.get(f(e)) || []), e]); return m; };
  const told = by(deaths, key), text = (e) => 'P' + (e.me + 1) + ' t ' + e.at.toFixed(1), apart = (l) => l.some((e) => pages[e.me].co.alone || pages[e.me].shaky > 0);
  for (const [k, l] of by(booked, key)) {
    if (l.length > 1) (apart(l) ? w.notes : w.bad).push('enemy ' + k + ' is the kill of ' + l.map(text).join(' and ') + ' (died: ' + (told.get(k) || []).map((d) => text(d) + ' by ' + (d.by === null ? 'nobody' : 'P' + (d.by + 1))).join(', ') + ')');
    if (!told.has(k)) (apart(l) ? w.notes : w.bad).push('enemy ' + k + ' is the kill of ' + l.map(text).join(' and ') + ', but he has died nowhere');
  }
  const has = by(booked, key);
  for (const [k, l] of told) for (const d of l) {
    if (d.by === null || has.has(k)) continue;
    const p = pages[d.by], over = p.closed || (p.died ?? Infinity) < d.at + 1 || (p.ended ?? Infinity) < d.at + 1;
    if (!over) (p.shaky > 0 || pages[d.me].shaky > 0 ? w.notes : w.bad).push('enemy ' + k + ' killed by P' + (d.by + 1) + ' is booked by nobody (' + text(d) + ')');
  }
  // what everybody has is his own, and each thing is there once
  const whose = new Map();
  for (const p of on_) {
    const { raid } = p, there = [...raid.playerGrids(true), ...raid.containers.map((c) => c.grid), ...raid.ground.map((g) => g.grid), ...raid.enemies.filter((a) => a?.loot).map((a) => a.loot)], seen = new Set();
    for (const it of allItems(there)) { if (seen.has(it.u)) say('there are two of the same ' + it.id, p); seen.add(it.u); if (whose.has(it.u)) say('has a thing of P' + (whose.get(it.u) + 1) + ': ' + it.id, p); whose.set(it.u, p.me); }
    if (raid.profile.credits !== p.credits - p.paid) say('has ' + (raid.profile.credits - p.credits) + ' CR more than before, and has paid ' + p.paid, p);
    const { refused, broken, missed, dropped } = p.co.link.stats, { max } = p.room.stats;
    if (refused || broken || max > 4096 || (calm && (missed || dropped))) say('the line: ' + JSON.stringify({ refused, broken, missed, dropped, max }), p);
    if (raid.stats.downs > 2) say('was down ' + raid.stats.downs + ' times', p);
    if (p.result) { const q = raid.profile, had = sum(q.stats.kills); prof.applyRaidResult(q, p.result, { rng: makeRng(1) }); if (sum(q.stats.kills) - had !== p.booked.length) say('his save has ' + (sum(q.stats.kills) - had) + ' kills more, and he has killed ' + p.booked.length, p); }
  }
  const tolls = on_.flatMap((p) => (p.tolls || []).map((id) => [id, p.me]));
  for (const [id, me] of tolls) if (tolls.some((t) => t[0] === id && t[1] < me)) w.notes.push('the toll of ' + id + ' is paid twice');
  // who was helped up has a helper
  const ups = w.notes.filter((s) => / up, by P/.test(s)).length, helps = on_.reduce((s, p) => s + p.raid.stats.helps, 0);
  if (calm && helps !== ups) w.notes.push(ups + ' were helped up, and ' + helps + ' have helped');
}

// ------------------------------------------------------------------------------------------------ what many raids add up to
const pc = (x) => (100 * x).toFixed(0) + '%';
/** One line for raids of the same size: how many of the people came home, and what they brought. */
export function table(rs) {
  const ps = rs.flatMap((x) => x.pages), N = ps.length, home = ps.filter((p) => p.state === 'extracted'), hours = ps.reduce((s, p) => s + (p.t || 0), 0) / 3600, per = (f, d = 1) => mean(ps.map(f)).toFixed(d);
  return summary(ps.filter((p) => p.kills)).replace(/^n=\d+/, `${rs.length} raids of ${rs[0].n}`) + ` | loot of a survivor ${mean(home.map((p) => p.loot)).toFixed(0)} | all home ${pc(mean(rs.map((x) => +x.pages.every((p) => p.state === 'extracted'))))}` +
    ` | down ${per((p) => p.downs, 2)} helped ${per((p) => p.helps, 2)} | assists ${per((p) => p.assists)} near ${per((p) => p.near)} | came later ${mean(rs.map((x) => x.late)).toFixed(1)} | XP ${per((p) => p.xp, 0)}, an hour ${(ps.reduce((s, p) => s + p.xp, 0) / hours).toFixed(0)}` +
    ` | rises ${rs.reduce((s, x) => s + x.rises, 0)} of ${rs.reduce((s, x) => s + x.falls, 0)}` + (N ? '' : '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), opt = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
  const [map = 'port', count = '12'] = args, maps = map === 'all' ? Object.keys(MAPS) : [map], [lo, hi = lo] = opt('party', '2..4').split('..').map(Number), rs = [], t0 = Date.now(), only = opt('trace');
  if (!maps.every((m) => MAPS[m]) || !(lo >= 1 && hi <= 4 && lo <= hi)) throw new Error('coplay.mjs <map or all> <raids> --party=1 to 4, or 2..4');
  for (let i = 0; i < Number(count); i++) {
    const seed = Number(opt('from', 1)) + i * 13, n = lo + (i % (hi - lo + 1)), m = maps[Math.floor(i / (hi - lo + 1)) % maps.length], line = opt('rtt') === 'mixed' ? LINES[(seed * 7) % LINES.length] : { rtt: Number(opt('rtt', 120)), jitter: Number(opt('jitter', 30)), loss: Number(opt('loss', 1)) };
    if (only && Number(only) !== seed) continue;
    const x = together(m, seed, { n, line, trouble: Number(opt('trouble', 0)), kit: opt('kit', undefined), skills: opt('skills'), fps: Number(opt('fps', 0)) || undefined });
    rs.push(x);
    if (process.argv.includes('--log')) console.log(JSON.stringify(x));
    for (const b of x.bad) console.log(`BAD ${m} seed ${seed}, ${n} people, line ${JSON.stringify(line)}: ${b}`);
    if (x.bad.length || only) for (const s of x.notes) console.log('    ' + s);
  }
  for (const m of maps) for (let n = lo; n <= hi; n++) { const l = rs.filter((x) => x.map === m && x.n === n); if (l.length) console.log(m + ': ' + table(l)); }
  const bad = rs.reduce((s, x) => s + x.bad.length, 0);
  console.log(`${rs.length} raids, ${bad} things that do not add up (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (bad) process.exitCode = 1;
}
