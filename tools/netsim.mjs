// How good is the line of a raid (js/net/link.js)? Four pages in node, each on a clock of its own, over a made-up line (tests/fakeroom.mjs), with
// four people and 30 enemies who walk, stop, turn and strafe at the speeds of the game. It prints how late and how far off everything is shown,
// how fast what must arrive arrives, and how much is sent. It is NOT the real service: what that is like shows only 設定 → 回線を確かめる.
//   node tools/netsim.mjs [--one] [--secs=120] [--seed=1] [--foes=30] [--always] [--trace=a.json,b.json,…]
// Without --one there is a line between every two pages, and what hangs holds up only one sender. --one: a page hears everybody over one line, and
// one message that hangs holds up all of them. That is much worse, and which of the two is right is not known: promise nobody the better numbers.
// --always: speak 12 times a second even where nobody is near. --trace: walk as recorded instead: every file is a list of moments, 30 a second,
// each [x, y, aim of the person, then of every enemy x, y, aim, dead]; the first file gives the enemies too.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Link } from '../js/net/link.js';
import { encode, decode } from '../js/net/codec.js';
import { TAU, angleDiff, clamp, makeRng, turnToward } from '../js/core/util.js';
import { PLAYER } from '../js/config.js';
import { makeRoom, memoryBus, handClock } from '../tests/fakeroom.mjs';

const FPS = 60, SIZE = 2400, WARM = 8;                           // px: a district in which somebody is always near; s until it is measured
/** One way in ms, jitter in ms, loss. In all of them one message of a hundred hangs for 150 to 450 ms. */
export const LINES = [[40, 10, 0], [80, 15, 0], [150, 25, 0], [150, 40, 0.03], [250, 40, 0], [250, 80, 0.05]];
export function pct(list, p) { const s = Float64Array.from(list).sort(); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; }

// ------------------------------------------------------------------ who walks where
/** Where somebody is at t (s), from n moments, fps a second, of which row(i) gives x, y, aim. */
const along = (n, fps, row) => (t) => {
  const f = clamp(t * fps, 0, n - 1.001), i = Math.floor(f), k = f - i, a = row(i), b = row(i + 1);
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, aim: a[2] + angleDiff(a[2], b[2]) * k };
};
const LONG = { stand: [0.6, 3], walk: [1, 5], run: [0.8, 3], fight: [2, 6] };                         // s
/** A way made up at random. He speeds up, slows down and turns as fast as the game lets him, and in a fight he strafes and turns back every second or so. */
function walk(rng, secs, person) {
  const out = new Float32Array(3 * (secs * FPS + 2)), k = person ? 1 : 0.9, fast = { stand: 0, walk: PLAYER.speed.walk * k, run: PLAYER.speed.sprint * k, fight: PLAYER.speed.walk * k };
  const outside = (d) => x < d || y < d || x > SIZE - d || y > SIZE - d, home = () => Math.atan2(SIZE / 2 - y, SIZE / 2 - x);
  let x = rng.range(200, SIZE - 200), y = rng.range(200, SIZE - 200), vx = 0, vy = 0, aim = rng.range(0, TAU), way = aim, look = aim, does = 'stand', left = 0, side = 1, flip = 0;
  for (let i = 0; i < out.length; i += 3) {
    if (left <= 0) {
      does = rng.weighted([['stand', person ? 1 : 2], ['walk', 4], ['run', person ? 3 : 1], ['fight', 3]]); left = rng.range(...LONG[does]);
      way = outside(150) ? home() : way + rng.range(-1.6, 1.6); look = does === 'fight' ? rng.range(0, TAU) : way; flip = 0;
    }
    if (does === 'fight' && flip <= 0) { side = -side; flip = rng.range(0.7, 1.4); look += rng.range(-0.5, 0.5); way = look + side * Math.PI / 2; }
    if (outside(60)) { way = home(); if (does === 'fight') does = 'walk'; }
    left -= 1 / FPS; flip -= 1 / FPS;
    const dx = Math.cos(way) * fast[does] - vx, dy = Math.sin(way) * fast[does] - vy, d = Math.hypot(dx, dy), part = d ? Math.min(1, PLAYER.accel / FPS / d) : 0;
    vx += dx * part; vy += dy * part; x += vx / FPS; y += vy / FPS; aim = turnToward(aim, look, (person ? 14 : 5) / FPS);
    out[i] = x; out[i + 1] = y; out[i + 2] = aim;
  }
  return along(out.length / 3, FPS, (i) => out.subarray(i * 3, i * 3 + 3));
}
function recorded(file) {
  const rows = JSON.parse(readFileSync(file)).slice(20 * 30), way = (from) => along(rows.length, 30, (i) => rows[i].slice(from, from + 3));
  return { person: way(0), foes: Array.from({ length: (rows[0].length - 3) / 4 }, (_, i) => way(3 + i * 4)) };
}

// ------------------------------------------------------------------ a raid
/**
 * `pages` people for `secs` seconds. net: see makeRoom. kill: so many seconds in, the host closes his page. always, trace: see above.
 * Gives everything that was measured: lists of s or px, not sorted, and counts.
 */
export function simulate({ net = {}, secs = 120, pages = 4, foes = 30, seed = 1, kill = Infinity, always = false, trace = null }) {
  const rng = makeRng(seed), rand = makeRng(seed + 99), time = handClock(), bus = memoryBus(), seats = Array.from({ length: pages }, (_, i) => 'page' + i);
  const files = trace && trace.map(recorded), person = seats.map((p, i) => (files ? files[i % files.length].person : walk(rng, secs, true)));
  const foe = files ? files[0].foes.slice(0, foes) : Array.from({ length: foes }, () => walk(rng, secs, false));
  const now = () => time.now() / 1000;
  // Every page has a clock of its own, and the 18 bits of the first one's go round in the middle of it.
  const skew = seats.map((p, i) => (i ? rng.range(0, 2500) : 2621.44 - (secs + WARM) / 2)), rooms = seats.map((peer) => makeRoom({ bus, clock: time, peer, net, rand }));
  const all = Array(64).fill(false), head = { doors: all, switches: all, exits: [], locks: all, supply: 1, sx: 40, sy: 51, signal: 1, signalT: 9, later: [] };
  const look = { gun0: 3278, gun1: 17, reach0: 1104, reach1: 640, armor: 4, helmet: 3, pack: 2, skill: 1, loud: 0.8 }, foeNow = (way) => ({ ...way(now()), gait: 'walk', alert: 1, act: '', hp: 1, target: 0, gun: 0 });
  const links = rooms.map((room, i) => new Link({
    room, seats, me: i, size: files ? [16384, 16384] : [SIZE, SIZE], clock: () => now() + skew[i],
    say(lead) {
      const at = person[i](now());
      return { me: { ...at, face: at.aim, gait: 'walk', hp: 1, life: 'up', act: '' }, look, name: '同業者同業者同業', world: lead ? { ...head, t: now(), foes: foe.map(foeNow) } : null };
    },
  }));
  if (always) for (const l of links) l.busy = () => true;

  const M = {
    late: [], path: [], behind: [], matePath: [], mateBehind: [], // s; px off the way and behind now, of enemies and of people
    frames: 0, held: 0, jumps: 0,                                // enemies shown once each; beyond the last place known; more than 9 px in one frame
    told: 0, came: 0, doubled: 0, arrive: [],                    // events, and s until they were there
    shots: 0, heard: 0, inTime: 0, twice: 0, still: 0, took: [], ms: 0, n: 0,     // enemies' shots; s without news of them; who led when; frame()
  };
  const told = seats.map(() => []), got = seats.map(() => seats.map(() => new Set())), fired = [], shot = seats.map(() => new Map()), was = new Map(), end = now() + secs;
  const latest = seats.map(() => [null, 0]);                     // the last world that every page has made use of, and when it came
  /** Is he where he was by the clock by which he is shown, and how far is that from where he is now? Only while he moves. */
  const measure = (way, shown, o, path, behind) => {
    const a = way(shown), b = way(now()), c = way(now() - 0.2);
    if (Math.hypot(b.x - c.x, b.y - c.y) > 4) { path.push(Math.hypot(o.x - a.x, o.y - a.y)); behind.push(Math.hypot(o.x - b.x, o.y - b.y)); }
  };
  function act(l, i) {
    if (rng() < 2 / FPS) l.shoot(rng() * TAU);
    if (l.seat.leads && rng() < 4 / FPS) { const n = rng.int(0, foe.length - 1), no = l.foeShoot({ foe: n, aim: rng() * TAU, target: n % 4, error: 0.1, mark: 7 }); fired.push([now(), n + ':' + no]); }
    if (rng() < 1.5 / FPS) { const n = told[i].push(now()) - 1; l.tell('hit', { foe: 3, dmg: n & 255, part: n >> 8 & 7, flags: n >> 11 & 7 }); }
  }
  function listen(news, i) {
    for (const x of news) {
      if (x.type === 'hit') { const n = x.dmg | x.part << 8 | x.flags << 11; if (got[i][x.seat].has(n)) M.doubled++; else { got[i][x.seat].add(n); M.arrive.push(now() - told[x.seat][n]); } }
      if (x.type === 'foeShot') { if (shot[i].has(x.foe + ':' + x.no)) M.twice++; shot[i].set(x.foe + ':' + x.no, x.ago); }
      if (x.type === 'role' && now() > 1) M.took.push([now(), i, x.state, x.seat]);
    }
  }
  function watch(l, i) {
    const h = l.mates[l.seat.host];
    if (l.world !== latest[i][0] || l.seat.leads) latest[i] = [l.world, now()];
    M.still = Math.max(M.still, now() - latest[i][1]);
    if (l.seat.host !== i && h.play.t !== null) {
      const shown = h.play.t - skew[l.seat.host]; M.late.push(now() - shown);
      l.foes.forEach((o, k) => {
        if (!o.state) return;
        measure(foe[k], shown, o, M.path, M.behind);
        M.frames++; if (o.list.length && h.play.t > o.list[o.list.length - 1].t) M.held++;
        const p = was.get(i * 1000 + k); if (p && Math.hypot(p[0] - o.x, p[1] - o.y) > 9) M.jumps++; was.set(i * 1000 + k, [o.x, o.y]);
      });
    }
    for (const m of l.others) if (m.state && !(m.seat === 0 && now() > kill)) measure(person[m.seat], m.play.t - skew[m.seat], m, M.matePath, M.mateBehind);
  }
  for (let closed = false; now() < end;) for (let i = 0; i < pages; i++) {
    time.run(1000 / FPS / pages);                                // the pages draw their frames one after the other, not all at once
    if (now() > kill && !closed) { closed = true; rooms[0].leave(); }
    if (closed && i === 0) continue;
    act(links[i], i);
    const t = performance.now(), news = links[i].frame(); M.ms += performance.now() - t; M.n++;
    listen(news, i); if (now() > WARM) watch(links[i], i);
  }
  // Has everything arrived? What was said in the last seconds may still be on its way.
  if (kill === Infinity) {
    for (let i = 0; i < pages; i++) for (let s = 0; s < pages; s++) if (s !== i) told[s].forEach((t, n) => { if (t < end - 4) { M.told++; M.came += got[i][s].has(n); } });
    for (let i = 1; i < pages; i++) for (const [t, key] of fired) if (t > WARM && t < end - 3) { M.shots++; M.heard += shot[i].has(key); M.inTime += shot[i].get(key) <= 1 / FPS; }
  }
  return { ...M, secs, rooms: rooms.map((r) => r.stats) };
}

/** The longest message a page can send: a raid full to the brim, everybody alive (255), and more shots and events than fit. */
export function fullest() {
  const fill = (n, f) => Array.from({ length: n }, (_, i) => f(i)), yes = fill(64, () => true);
  return {
    me: { at: 2 ** 18 - 1, x: 16383.5, y: 16383.5, face: 3, aim: 3, gait: 'sprint', hp: 1, life: 'out', act: 'away', gun: 3, lamp: 3, laser: true, bleed: true, exit: 8, paid: true },
    look: { gun0: 16383, gun1: 16383, quiet0: true, quiet1: true, reach0: 3048, reach1: 3048, armor: 7, helmet: 7, pack: 3, skill: 3, loud: 1.55 }, follow: { host: 3, term: 1023, raid: 63 }, name: '\u{20BB7}'.repeat(8),
    ack: { need: [65535, 65535, 65535, 65535], to: 3, heard: 2 ** 18 - 1, held: 255 },
    shots: { own: fill(31, (i) => ({ age: i, aim: i })), foes: fill(63, (i) => ({ age: i, aim: i, foe: i, target: i % 5, error: 0.1, mark: 15 })) },
    events: { first: 65535, list: fill(255, (i) => ({ type: 'toss', at: i, kind: 127, foe: i % 255, x: i, y: i, tx: 16383, ty: 16383, fuse: 12 })) },
    world: {
      t: 2 ** 18 - 1, doors: yes, switches: yes, exits: fill(9, () => 3), locks: yes, supply: 15, sx: 511, sy: 511, tide: 3, signal: 7, signalT: 127, later: fill(255, (i) => i & 7),
      foes: fill(255, (i) => ({ x: 16383 - i, y: i * 32, aim: i, gait: 'sprint', alert: 3, act: 'radio', hp: 1 - i / 300, target: i % 5, gun: 1, lamp: true, laser: true })),
    },
  };
}
/** Bytes of a presence object, as the room counts them. */
export const bytes = (d) => new TextEncoder().encode(JSON.stringify(Object.fromEntries(Object.entries(d).filter((x) => x[1] !== null)))).length;
/** ms that f takes, as a rule. */
export function cost(f) { const l = []; for (let k = 0; k < 60; k++) { const t = performance.now(); for (let i = 0; i < 20; i++) f(); l.push((performance.now() - t) / 20); } return pct(l, 0.5); }

// ------------------------------------------------------------------ the table
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
  const how = { secs: +(arg.secs || 120), seed: +(arg.seed || 1), foes: +(arg.foes || 30), always: 'always' in arg, trace: arg.trace ? arg.trace.split(',') : null }, hang = { stall: 0.01, stallMs: 300, oneLine: 'one' in arg };
  const px = (l, ...p) => p.map((q) => pct(l, q).toFixed(1).padStart(5)).join(' '), ms = (l, ...p) => p.map((q) => (pct(l, q) * 1000).toFixed(0).padStart(4)).join(' ');
  const share = (a, b) => (100 * a / b).toFixed(1).padStart(5) + ' %', kb = (n) => (n / how.secs / 1000).toFixed(1);
  console.log(`${how.secs} s, 4 pages, ${how.foes} enemies${how.trace ? ', as recorded' : ''}. ms: 50 95 (100) of 100. px of moving figures: 50 95 (99 100) of 100`);
  console.log(hang.oneLine ? 'Made up: a page hears everybody over one line' : 'Made up: a line between every two pages. With --one it looks worse');
  console.log('one way  jitter  loss | shown late | off the way they went    | behind now  | people: off, behind | without news | sure events ms        | enemies\' shots, in time');
  const more = [];
  for (const [latency, jitter, loss] of LINES) {
    const r = simulate({ ...how, net: { latency, jitter, loss, ...hang } }), [h, g] = r.rooms;
    console.log(
      `${latency} ms`.padStart(7), `${jitter} ms`.padStart(7), `${loss * 100} %`.padStart(5), '|', ms(r.late, 0.5, 0.95), ' |', px(r.path, 0.5, 0.95, 0.99, 1), ' |', px(r.behind, 0.5, 0.95), '|',
      px(r.matePath, 0.95), ' ', px(r.mateBehind, 0.5, 0.95), ' |', share(r.held, r.frames), '     |', ms(r.arrive, 0.5, 0.95, 1), ` ${r.told - r.came} lost |`, share(r.heard, r.shots), share(r.inTime, r.shots),
    );
    more.push(`${latency}/${jitter}/${loss * 100}: ${r.doubled} events and ${r.twice} shots twice; ${r.jumps} of ${r.frames} steps over 9 px; `
      + `host ${(h.bytes / h.sent).toFixed(0)} B (${h.max} at most), guest ${(g.bytes / g.sent).toFixed(0)} B, ${(h.sent / how.secs).toFixed(1)} and ${(g.sent / how.secs).toFixed(1)} a second; `
      + `up ${kb(h.bytes)} and ${kb(g.bytes)}, down ${kb(g.heardBytes)} KB/s; ${(r.ms / r.n).toFixed(3)} ms a frame`);
  }
  console.log(more.join('\n'));
  for (const latency of [80, 250]) {
    const r = simulate({ ...how, secs: 40, kill: 20, net: { latency, jitter: 40, loss: 0.02, ...hang } }), after = r.took.filter((x) => x[0] > 20);
    const says = ([t, i, state, s]) => `page ${i + 1} ${state === 'lead' ? 'leads' : 'follows page ' + (s + 1)} after ${(t - 20).toFixed(2)} s`;
    console.log(`the host closes his page, ${latency} ms: no news of the enemies for ${r.still.toFixed(2)} s at most; ${after.map(says).join(', ')}`);
  }
  const o = fullest(), world = { ...o, shots: null, events: null }, bare = { ...world, world: null }, d = encode(world), e = encode(bare);
  const write = cost(() => encode(world)) - cost(() => encode(bare)), read = cost(() => decode(d)) - cost(() => decode(e));
  console.log(`the largest world (255 enemies, all alive): ${d.w.length} B, ${write.toFixed(3)} ms to write, ${read.toFixed(3)} ms to read; `
    + `the fullest message ${bytes(encode(o))} B, without events ${bytes(encode({ ...o, events: null }))} B`);
}
