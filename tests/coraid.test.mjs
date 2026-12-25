// node --test tests/coraid.test.mjs — people on several pages in one raid (js/net/coraid.js): two to four real raids over the stand-in for the room
// (fakeroom.mjs) and a clock moved by hand. Every page has a clock, a profile and frames of its own. The world of the enemies and doors is
// coworld.js and has tests of its own; where that file exists it plays along here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYER } from '../js/config.js';
import { clearAll, emit, on } from '../js/core/events.js';
import { angleDiff, makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { gunDef, partFits } from '../js/game/gun.js';
import { newItem } from '../js/game/itemutil.js';
import { newProfile } from '../js/game/profile.js';
import { numberOf, throwNumber } from '../js/net/catalog.js';
import { TICKS } from '../js/net/codec.js';
import { CoRaid, canBegin, partyRaid } from '../js/net/coraid.js';
import { World } from '../js/net/coworld.js';
import { Link } from '../js/net/link.js';
import { worldHash } from '../js/raid/party.js';
import { handClock, makeRoom, memoryBus } from './fakeroom.mjs';

const NAMES = ['ミナト', 'シオ', '', 'トバリ'], JUMP = 12;
const hands = () => { const set = new Set(); return { set, state: { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 } }, pressed: (k) => set.delete(k) }; };
const profile = (more = {}) => { const p = newProfile(); p.flags.tutorial = false; p.level = 10; return Object.assign(p, more); };
const median = (l, q = 0.5) => (l.length ? Float64Array.from(l).sort()[Math.min(l.length - 1, Math.floor(l.length * q))] : 0);

/** Goes about as people do: stands, sneaks, walks, runs, turns off, and where a wall is in the way somewhere else. */
function wanderer(rng, dt) {
  let left = 0, dir = rng.range(0, 6.28), how = 'walk', stuck = 0;
  return ({ raid, input: { state } }) => {
    left -= dt; stuck = how !== 'stand' && raid.player.speed < PLAYER.speed[how] * 0.6 ? stuck + dt : 0;
    if (left <= 0 || stuck > 0.4) { how = stuck > 0.4 ? 'walk' : rng.weighted([['stand', 1], ['sneak', 1], ['walk', 4], ['sprint', 4]]); dir = stuck > 0.4 ? rng.range(0, 6.28) : dir + rng.range(-1.2, 1.2); left = rng.range(0.5, 3); stuck = 0; }
    const v = how === 'stand' ? 0 : 1;
    state.move.x = Math.cos(dir) * v; state.move.y = Math.sin(dir) * v; state.sprint = how === 'sprint'; state.sneak = how === 'sneak';
  };
}
const gaitOf = (a) => (a.sneaking ? 'sneak' : !a.moving ? 'stand' : a.sprinting ? 'sprint' : 'walk');

/**
 * n pages in one room. page: { me, raid, co, room, input, bot, on, way: where he was, frame by frame }; on = false: no frame of it runs any more.
 * kit(loadout, seat): what he takes along; late: s after which a seat begins. run(s, each): everybody's frames, one page after the other.
 */
function walk(n, { map = 'port', seed = 7, net = {}, fps = 60, kit = () => {}, late = [], bots = true, limit } = {}) {
  clearAll();
  const time = handClock(), bus = memoryBus(), rand = makeRng(seed + 99), rng = makeRng(seed), seats = NAMES.slice(0, n).map((_, i) => 'peer' + i), dt = 1 / fps;
  const now = () => time.now() / 1000, w = { pages: [], page: null, log: [], now, dt, bus };
  for (let me = 0; me < n; me++) {
    const p = profile(); kit(p.loadout, me);
    const skew = me ? rng.range(0, 3000) : 1500, room = makeRoom({ bus, clock: time, peer: seats[me], net, rand });
    const page = { me, room, skew, profile: p, input: hands(), on: true, way: [], bot: bots ? wanderer(makeRng(seed * 31 + me), dt) : null, raid: null, co: null };
    page.begin = () => {
      page.raid = partyRaid(p, { map, seed, party: n, seat: me, trial: true }, { quiet: 5, timeLimit: limit });
      page.co = new CoRaid({ raid: page.raid, go: { room, seats, me, names: NAMES.slice(0, n), raid: 3 }, clock: () => now() + skew, date: () => 1.7e12 + time.now() });
    };
    w.pages.push(page); if (!late[me]) page.begin();
  }
  for (const k of ['mate', 'shot', 'toss', 'step']) on(k, (e) => w.log.push({ me: w.page?.me, at: now(), k, e, seat: e.a?.seat, phase: e.phase }));
  w.run = (s, each) => {
    for (const end = now() + s; now() < end - 1e-9;) for (const p of w.pages) {
      time.run(1000 / fps / n);
      if (!p.on || now() < (late[p.me] || 0)) continue;
      w.page = p;
      if (!p.raid) p.begin();
      p.bot?.(p); p.co.frame(dt); p.raid.update(dt, p.input);
      p.way.push({ t: now(), x: p.raid.player.x, y: p.raid.player.y, gait: gaitOf(p.raid.player) });
      each?.(p); w.page = null;
    }
  };
  /** What page me has been told about the people: ['out 0', 'alone' …] */
  w.told = (me) => w.log.filter((l) => l.me === me && l.k === 'mate').map((l) => l.phase + (l.seat === undefined ? '' : ' ' + l.seat));
  w.mate = (me, seat) => w.pages[me].raid.party[seat];
  return w;
}
/** Where he was at t. */
function at(way, t) {
  let i = way.length - 1; while (i > 0 && way[i].t > t) i--;
  const a = way[i], b = way[i + 1], k = b ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0;
  return { x: a.x + ((b || a).x - a.x) * k, y: a.y + ((b || a).y - a.y) * k, gait: a.gait };
}
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** On the line a clock begins anew after 2 ** 18 ticks (codec.js): so many s ago is meant. */
const ago = (s) => ((s % LAP) + LAP) % LAP, LAP = 2 ** 18 / TICKS;

/** Walks on for so long and compares what every page shows with where they are: now: px from the place of this moment; then: px from the place of the
 *  moment that is shown. jumps: frames with a step over 12 px; walls: frames inside one; statue: share of the frames in which he stood and should not have. */
function look(w, s) {
  const r = { now: [], then: [], frames: 0, jumps: 0, worst: 0, walls: 0, moving: 0, statue: 0, gait: 0 }, was = new Map();
  w.run(s, (p) => {
    for (const { a, m } of p.co.others) {
      const { way, skew } = w.pages[a.seat], t = w.now() - ago(w.now() + skew - m.play.t), real = at(way, t), before = at(way, t - 0.25), key = p.me * 9 + a.seat, h = was.get(key) || [];
      was.set(key, h); r.frames++;
      if (gaitOf(a) === real.gait) r.gait++;
      if (h.length) { const step = far(a, h[h.length - 1]); if (step > JUMP) r.jumps++; r.worst = Math.max(r.worst, step); }
      h.push({ x: a.x, y: a.y }); if (h.length > 0.25 / w.dt) h.shift();
      if (far(real, before) > 12) { r.moving++; r.now.push(far(a, at(way, w.now()))); r.then.push(far(a, real)); if (h.length > 0.2 / w.dt && far(a, h[0]) < 2) r.statue++; }
      const q = p.raid.map.moveCircle(a.x, a.y, a.r - 1, 0, 0); if (far(a, q) > 0.5) r.walls++;
    }
  });
  return r;
}
const report = (t, name, r, w) => t.diagnostic(`${name}: from where he is now ${median(r.now).toFixed(0)} px, 95 of 100 within ${median(r.now, 0.95).toFixed(0)}; from where he was then ${median(r.then).toFixed(1)}, `
  + `${median(r.then, 0.95).toFixed(1)}, at most ${median(r.then, 1).toFixed(0)}; steps over ${JUMP} px ${r.jumps} of ${r.frames} frames, the longest ${r.worst.toFixed(1)}; in walls ${r.walls}; standing wrongly ${(100 * r.statue / r.moving).toFixed(2)} %; `
  + `gait ${(100 * r.gait / r.frames).toFixed(1)} %; clock ${w.pages.slice(1).map((p) => (p.raid.t - w.pages[0].raid.t).toFixed(2)).join(' ')} s; ${JSON.stringify(w.pages[1].co.report())}`);

// ------------------------------------------------------------------ the raid
test('the raid of a room: the same world on every page, whoever plays there, and his save stays as it is', () => {
  const kit = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } }), hurt = { hp: { ...newProfile().body?.hp, head: 1 }, frac: ['legL'], w: 40, e: 40, at: 1 };
  const one = profile({ inRaid: { at: 5 }, rumor: { id: 'x', map: 'port', lock: 'y', until: 9 }, body: hurt }), two = profile({ level: 40, xp: 9e5 });
  one.flags.dive = { id: 'd', pages: {} }; one.loadout.primary = kit;
  const text = JSON.stringify(one);
  for (const map in MAPS) {
    const go = { map, seed: 4711, party: 3, trial: true }, a = partyRaid(one, go), b = partyRaid(two, { ...go, seat: 2 }), [h, novice, other] = [a, partyRaid(newProfile(), { ...go, seat: 1 }), partyRaid(two, { ...go, seed: 4712 })].map(worldHash);
    assert.ok(a.trial && a.party.length === 3 && b.player.seat === 2 && a.player.inv.primary.id === 'ar_kestrel', map);
    assert.ok(h === worldHash(b) && h === novice && h !== other, map + ': one world for all, another seed another one');
    assert.ok(a.profile !== one && !a.profile.inRaid && !a.profile.rumor && !a.profile.flags.dive && a.player.hp === a.player.maxHp && a.profile.settings === one.settings, map + ': a copy, without what the next real raid has');
    a.player.inv.primary.ld.n = 0; a.profile.xp = 1; for (let i = 0; i < 30; i++) a.update(1 / 30, hands());
  }
  assert.equal(JSON.stringify(one), text);
});

test('what cannot be begun is not begun', () => {
  const go = { room: {}, seats: ['a', 'b'], me: 1, raid: 0, map: 'port', seed: 1 };
  assert.ok(canBegin(go) && canBegin({ ...go, seats: ['a', 'b', 'c', 'd'], raid: 63, seed: 2 ** 32 - 1 }));
  for (const bad of [{ room: null }, { seats: ['a'] }, { seats: 'ab' }, { seats: ['a', 'a'] }, { seats: ['a', ''] }, { seats: ['a', 7] }, { seats: ['a', 'b', 'c', 'd', 'e'] }, { me: 2 }, { me: -1 }, { me: '1' }, { me: 0.5 }, { raid: 64 }, { raid: -1 }, { raid: null },
    { map: 'nowhere' }, { map: '__proto__' }, { map: null }, { seed: 0 }, { seed: 1.5 }, { seed: NaN }, { seed: '7' }, { seed: 2 ** 32 }]) assert.ok(!canBegin({ ...go, ...bad }), JSON.stringify(bad));
  assert.ok(!canBegin() && !partyRaid(profile(), { map: 'nowhere', seed: 1, party: 2 }) && !partyRaid(profile(), { map: 'port', seed: 1, party: 1 }) && !partyRaid(profile(), { map: 'port', seed: 1, party: 5 }));
});

// ------------------------------------------------------------------ where they are shown
test('two on a good line: close behind where they are, without a jump, on their feet, by one clock', (t) => {
  const w = walk(2, { net: { latency: 90, jitter: 15, loss: 0.02, stall: 0.01 } });
  w.run(1.5);
  const r = look(w, 45); report(t, '90 ms', r, w);
  assert.ok(median(r.then, 0.99) < 40 && median(r.now, 0.95) < 60, 'where he was a moment ago');
  assert.ok(r.jumps === 0 && r.walls === 0 && r.statue / r.moving < 0.02 && r.gait / r.frames > 0.9);
  const [a, b] = w.pages.map((p) => p.raid), { link } = w.pages[1].co;
  assert.ok(Math.abs(a.t - b.t) < 0.3 && Math.abs(b.t - link.raidTime) < 0.1, 'the clocks agree: ' + (a.t - b.t));
  assert.deepEqual([w.told(0), w.told(1)], [[], []]);
  assert.deepEqual([w.mate(0, 1).name, w.mate(1, 0).name, a.line.state, b.line.trial], ['シオ', 'ミナト', 'ok', true]);
  const q = w.pages[1].co.report(); assert.ok(q.rtt > 170 && q.rtt < 280 && q.rate > 10.5 && q.rate < 13 && q.gaps === 0, JSON.stringify(q));
});

test('four on a bad line, and on a phone that draws 30 pictures a second', (t) => {
  for (const [n, map, fps] of [[4, 'refinery', 60], [2, 'shipyard', 30]]) {
    const w = walk(n, { map, fps, net: { latency: 250, jitter: 40, loss: 0.02, stall: 0.01 } });
    w.run(3);
    const r = look(w, 30); report(t, '250 ms, ' + n + ' people, ' + fps + ' fps', r, w);
    assert.ok(median(r.then, 0.99) < 40 && median(r.now, 0.95) < 120);
    assert.ok(r.jumps === 0 && r.walls === 0 && r.statue / r.moving < 0.02 && r.gait / r.frames > 0.9);
    for (const p of w.pages.slice(1)) assert.ok(Math.abs(p.raid.t - p.co.link.raidTime) < 0.15, 'by the clock of the host, as it is shown here');
  }
});

test('whoever begins a moment later stands at the entry until then, and is in time soon', () => {
  const w = walk(3, { net: { latency: 90, jitter: 15 }, late: [0, 0.4, 0.9] });
  w.run(0.8); assert.ok(far(w.mate(0, 2), partyRaid(profile(), { map: 'port', seed: 7, party: 3, trial: true }).party[2]) < 1);
  w.run(20);
  const [a, b, c] = w.pages.map((p) => p.raid.t);
  assert.ok(Math.abs(a - b) < 0.3 && Math.abs(a - c) < 0.3, [a, b, c].join());
  assert.deepEqual([0, 1, 2].map(w.told), [[], [], []]);
  assert.ok(w.pages.every((p) => p.co.others.every((o) => o.m.state)));
});

test('what is late while the raid still loads is soon made up for: the words of the others, and my own clock', () => {
  for (const net of [{ latency: 90, jitter: 10 }, { latency: 250, jitter: 40, loss: 0.02 }]) {
    const w = walk(2, { net }), [, b] = w.pages, { link } = b.co, { play } = link.mates[0], { post } = w.bus, wait = [];
    w.bus.post = (m) => { wait.push(m); if (w.now() > 0.6) for (const x of wait.splice(0)) post(x); };       // both pages are busy with their first pictures, and what they say and hear waits
    w.run(0.05); b.on = false; w.run(1); b.on = true;
    w.run(2); assert.ok(play.lag - play.best < 0.3 && Math.abs(b.raid.t - link.raidTime) < 0.15, `later than the line needs by ${play.lag - play.best}, his clock by ${b.raid.t - link.raidTime}`);
    const r = look(w, 4); assert.ok(r.jumps === 0 && median(r.now, 0.95) < (net.latency > 200 ? 120 : 60), 'from where he is now ' + median(r.now, 0.95));
  }
});

test('where a door is still closed here he does not stand in it for ever', () => {
  const w = walk(2, { bots: false, net: { latency: 60 } }), [a] = w.pages;
  w.run(1);
  const { map } = a.raid, p = a.raid.player, m = w.mate(1, 0), was = map.moveCircle;
  w.pages[1].raid.map.moveCircle = function (x, y, r, dx, dy) { const q = was.call(this, x, y, r, dx, dy); if (x < p.x + 20 && q.x > p.x - 20 && dx > 0) q.x = Math.min(q.x, m.x); return q; };
  const x0 = p.x; p.x += 60; w.run(1.2);
  assert.ok(Math.abs(m.x - p.x) < 1, 'he went through on his page: ' + (m.x - x0));
});

// ------------------------------------------------------------------ what they wear and do
const SILENCER = Object.values(ITEMS).find((d) => d.type === 'part' && d.sup && partFits('ar_kestrel', d));
const first = (type, tier) => newItem(Object.values(ITEMS).find((d) => d.type === type && d.tier === tier).id);
test('he is seen with his guns, his plates and his bag, and with what he takes in hand', () => {
  const kit = (l, me) => { if (me) return; l.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 }, p: { [SILENCER.slot]: SILENCER.id } }); l.armor = first('armor', 4); l.helmet = first('helmet', 3); };
  const w = walk(2, { bots: false, kit, net: { latency: 90, jitter: 15, loss: 0.02 } }), [a] = w.pages;
  w.run(2.5);
  const p = a.raid.player, m = w.mate(1, 0);
  const same = (why) => assert.deepEqual([m.inv.primary?.id, m.inv.secondary?.id, !!gunDef(m.activeWeapon()).sup, m.wi, m.armorTier, m.helmetTier, m.packSize, m.lamp, m.laser, m.aiSkill],
    [p.inv.primary?.id, p.inv.secondary?.id, !!gunDef(p.activeWeapon()).sup, p.wi, p.armorTier, p.helmetTier, p.packSize, p.lamp, p.laser, p.aiSkill], why);
  same('at the start'); assert.ok(m.armorTier === 4 && m.helmetTier === 3 && gunDef(m.inv.primary).sup && Math.abs(m.loud - p.loud) < 0.6);
  a.input.set.add('swap'); w.run(2); assert.equal(p.wi, 1); same('the other gun');
  p.inv.primary = null; p.inv.armor = null; p.syncFromInv(); w.run(2.5); same('without them');
  p.lamp = 2; p.laser = !p.laser; w.run(0.6); same('light');
});

test('what his hands do: the word beside his name, and the sounds that belong to it', () => {
  const w = walk(2, { bots: false, net: { latency: 90 } }), [a, b] = w.pages, r = a.raid, p = r.player, m = w.mate(1, 0), heard = [], make = b.raid.emitNoise;
  b.raid.emitNoise = function (x, y, rad, kind, src) { if (src === m) heard.push([kind, Math.round(rad), Math.round(far({ x, y }, p))]); return make.call(this, x, y, rad, kind, src); };
  w.run(1);
  p.activeWeapon().ld.n = 1; a.input.set.add('reload'); w.run(0.5); assert.equal(m.doing, 'reload');
  w.run(4); assert.equal(m.doing, '');
  assert.deepEqual(heard, [['reload', 90, 0]], 'once, and not louder than it is');
  heard.length = 0;
  for (const [kind, rad] of [['loot', 110], ['force', 700], ['heal', 60], ['door', 300], ['step', 200], ['switch', 500], ['impact', 200]]) r.emitNoise(p.x, p.y, rad, kind, p);
  r.emitNoise(p.x, p.y, 500, 'loot', w.mate(0, 1));
  w.run(1);
  assert.deepEqual(heard.map((x) => x[0]), ['loot', 'force', 'heal'], 'only what the other page cannot make itself, and only mine');
  r.signal.phase = 'receiving'; p.x = r.signal.radio.x; p.y = r.signal.radio.y; w.run(0.6); assert.equal(m.doing, 'radio');
  r.looting = { type: 'container', obj: {}, grid: { items: [] } }; r.updateLooting = () => {}; w.run(0.5); assert.equal(m.doing, 'search');
});

test('every shot and every throw is there once, where he stands and where he aims', () => {
  const kit = (l) => { l.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } }); l.pockets.items.length = 0; l.pockets.items.push({ it: newItem('th_frag_cast', { n: 2 }), x: 0, y: 0, rot: 0 }); };
  for (const net of [{ latency: 90 }, { latency: 250, jitter: 40, loss: 0.05, stall: 0.02 }]) {
    const w = walk(2, { bots: false, kit, net }), [a, b] = w.pages, p = a.raid.player, m = w.mate(1, 0), { state } = a.input;
    w.run(6);
    Object.assign(state, { aimActive: true, aim: { x: 0.6, y: 0.8 }, aimMag: 1, fire: true, touch: true, move: { x: -0.5, y: 0 } }); w.run(1.5);
    Object.assign(state, { aimActive: false, aimMag: 0, fire: false, move: { x: 0, y: 0 } }); w.run(1.5);
    const shots = (me, a) => w.log.filter((l) => l.me === me && l.k === 'shot' && l.e.a === a), mine = shots(0, p), his = shots(1, m);
    assert.ok(mine.length > 8, 'he has fired: ' + mine.length); assert.equal(his.length, mine.length);
    his.forEach((l, i) => assert.ok(Math.abs(angleDiff(l.e.ang, mine[i].e.ang)) < 0.02 && far(l.e, mine[i].e) < 40 && l.at - mine[i].at < 1, 'shot ' + i + ': ' + far(l.e, mine[i].e).toFixed(0) + ' px, ' + (l.at - mine[i].at).toFixed(2) + ' s'));
    assert.ok(m.inv.primary.ld.n >= 0 && b.raid.player.inv.primary.ld.n === 30 && b.raid.stats.shots === 0, 'and it costs nobody else anything');
    let gone = null; for (const g of [a, b]) g.raid.thrown.push = function (x) { if (g === a) gone = x; else if (gone) gone.there = x; return Array.prototype.push.call(this, x); };
    state.throwAim = { on: true, x: 0.5, y: 0.3 }; w.run(0.3); state.throwAim = { on: false, x: 0.5, y: 0.3 }; a.input.set.add('throw'); w.run(3);
    assert.ok(gone?.there, 'it flies on both pages'); assert.ok(far({ x: gone.tx, y: gone.ty }, { x: gone.there.tx, y: gone.there.ty }) < 6 && gone.there.d.id === 'th_frag_cast' && gone.there.by === m);
    assert.equal(w.log.filter((l) => l.me === 1 && l.k === 'toss' && l.e.a === m && l.phase === 'out').length, 1);
  }
});

// ------------------------------------------------------------------ who is out, away, silent
test('one goes out through an exit: the others hear where, the next one moves the enemies, and the raid goes on', () => {
  const w = walk(3, { net: { latency: 90, jitter: 15 } }), [a, b, c] = w.pages;
  w.run(5);
  const ex = a.raid.extracts.find((e) => e.open);
  a.raid.end('extracted', ex); assert.ok(!a.co.settled, 'his page goes on speaking');
  w.run(1.2); assert.ok(a.co.settled, 'until somebody else has the enemies'); a.co.stop(); a.on = false;
  w.run(1);
  for (const p of [b, c]) {
    assert.deepEqual(w.told(p.me), ['out 0']); assert.equal(w.log.find((l) => l.me === p.me && l.k === 'mate').e.exit, ex.name);
    const m = p.raid.party[0]; assert.ok(m.left && m.gone === 'out' && !p.raid.actors.includes(m) && p.raid.state === 'play' && p.raid.line.state === 'ok');
  }
  assert.ok(b.co.link.seat.leads && b.raid.world === 'own' && !c.co.link.seat.leads && c.raid.world === 'shown');
  w.run(20); assert.ok(Math.abs(b.raid.t - c.raid.t) < 0.3);
  b.raid.end('mia'); w.run(1.2); b.co.stop(); b.on = false; w.run(0.5);
  assert.deepEqual(w.told(2), ['out 0', 'quit 1', 'alone']); assert.ok(c.raid.party[1].gone === 'quit' && c.co.solitary && !c.co.alone);
  const { t } = c.raid; w.run(20); assert.ok(c.raid.t > t + 19 && c.raid.world === 'own' && c.raid.state === 'play', 'alone it goes on as well');
  assert.deepEqual(w.told(2).slice(3), []);
});

test('the time is up for all: nobody has left the others', () => {
  const w = walk(2, { net: { latency: 200, jitter: 20 }, limit: 6 });
  w.run(8); assert.deepEqual(w.pages.map((p) => p.raid.state), ['mia', 'mia']); assert.deepEqual([w.told(0), w.told(1)], [[], []]); assert.ok(w.pages.every((p) => p.co.settled));
});

test('whoever is on the ground, up again, dead: once each, and the dead stay dead', () => {
  const w = walk(2, { net: { latency: 90, loss: 0.02 } }), [a, b] = w.pages, p = a.raid.player, m = w.mate(1, 0);
  w.run(2); p.down = true; w.run(1); assert.ok(m.down && b.raid.state === 'play'); p.down = false; w.run(1); assert.ok(!m.down);
  p.dead = true; w.run(1); assert.ok(m.dead && b.raid.actors.includes(m), 'he lies there');
  p.dead = false; w.run(1); assert.ok(m.dead);
  assert.deepEqual(w.told(1), ['down 0', 'up 0', 'dead 0', 'alone']);
});

test('the host puts his page away: at once another one leads, and he stands there until he is back', () => {
  const w = walk(3, { net: { latency: 90, jitter: 15, loss: 0.02 } }), [a, b, c] = w.pages;
  w.run(4); a.co.hide(true); a.on = false;
  w.run(0.8); assert.ok(b.co.link.seat.leads && b.raid.world === 'own' && c.co.link.seat.host === 1);
  w.run(60);
  for (const p of [b, c]) { const m = p.raid.party[0]; assert.deepEqual(w.told(p.me), ['away 0']); assert.ok(m.away && !m.left && m.silent === 0 && p.raid.actors.includes(m) && m.doing === 'away' && m.speed < 1); }
  a.on = true; a.co.hide(false); w.run(3);
  for (const p of [b, c]) { assert.deepEqual(w.told(p.me), ['away 0', 'back 0']); assert.ok(!p.raid.party[0].away); }
  assert.deepEqual(w.told(0), [], 'of the others he has nothing to hear: they have been there all the time');
  assert.ok(a.raid.world === 'shown' && Math.abs(a.raid.t - b.raid.t) < 0.4, 'he follows, by the clock of the new one: ' + (a.raid.t - b.raid.t));
});

test('a phone in the background loses its line as well: he stands there for two minutes, and may still come back after that', () => {
  const w = walk(2, { net: { latency: 90, jitter: 15 } }), [a, b] = w.pages, m = w.mate(1, 0);
  w.run(4); a.co.hide(true); a.on = false; w.run(1); w.bus.post({ k: 'bye', room: '', peer: 'peer0' });
  w.run(100); assert.equal(b.room.peers().length, 1); assert.ok(m.away && !m.left && !b.co.solitary); assert.deepEqual(w.told(1), ['away 0']);
  w.run(30); assert.deepEqual(w.told(1), ['away 0', 'quit 0', 'alone']); assert.ok(m.left && m.gone === 'quit' && !b.raid.actors.includes(m) && b.co.solitary && b.raid.state === 'play');
  a.on = true; a.co.hide(false); w.run(3);
  assert.deepEqual(w.told(1).slice(3), ['back 0']); assert.ok(!m.left && !m.away && m.gone === '' && b.raid.actors.includes(m) && !b.co.solitary && far(m, a.raid.player) < 90);
  assert.ok(a.raid.world === 'shown' && Math.abs(a.raid.t - b.raid.t) < 0.4 && a.raid.party[1].left === false, 'and he goes on where the other one is: ' + (a.raid.t - b.raid.t));
});

test('the host vanishes without a word: he is silent, then lost, then gone, and may come back', () => {
  const w = walk(3, { net: { latency: 90, jitter: 15 } }), [a, b, c] = w.pages;
  w.run(4); a.on = false; a.room.cut(true, true);
  w.run(2.3); assert.equal(w.mate(1, 0).silent, 0); w.run(0.9);
  assert.ok(w.mate(1, 0).silent > 2.5 && b.co.link.seat.leads && c.co.link.seat.host === 1, 'after three seconds somebody else leads');
  assert.deepEqual(w.told(1), []);
  w.run(4); assert.deepEqual([w.told(1), w.told(2)], [['lost 0'], ['lost 0']]); assert.ok(b.raid.actors.includes(w.mate(1, 0)), 'he still stands there');
  w.run(40); assert.ok(w.mate(1, 0).left && w.mate(1, 0).gone === 'lost' && !b.raid.actors.includes(w.mate(1, 0)));
  a.on = true; a.room.cut(false, true); w.run(3);
  assert.ok(!w.mate(1, 0).left && b.raid.actors.includes(w.mate(1, 0)) && w.mate(1, 0).silent === 0); assert.deepEqual([w.told(1), w.told(2)], [['lost 0', 'found 0'], ['lost 0', 'found 0']]);
  assert.ok(far(w.mate(1, 0), a.raid.player) < 90);
  // a room that does not know the page any more: no need to wait so long
  a.on = false; a.room.leave(); w.run(12); assert.ok(w.mate(1, 0).left); assert.deepEqual(w.told(1).slice(2), ['lost 0']);
});

test('my own line is cut: the others have not gone, and when it is back everything goes on', () => {
  const w = walk(3, { net: { latency: 90, jitter: 15 } }), [, b] = w.pages;
  w.run(5); b.room.cut(true); w.run(2.6);
  assert.deepEqual(w.told(1), ['cut']); assert.ok(b.raid.line.state === 'cut' && b.raid.world === 'shown' && b.raid.state === 'play');
  w.run(3); assert.deepEqual(w.told(1), ['cut']); assert.ok(b.raid.party.every((x) => !x.left), 'nobody is called lost for it');
  b.room.cut(false); w.run(4);
  assert.deepEqual(w.told(1), ['cut', 'joined']); assert.ok(b.raid.line.state === 'ok' && b.raid.party.every((x) => !x.silent && !x.left) && Math.abs(b.raid.t - w.pages[0].raid.t) < 0.4);
  assert.deepEqual(w.told(0).filter((x) => x !== 'lost 1' && x !== 'found 1'), []);
  assert.ok(b.co.report().gaps >= 1 && !b.co.alone);
});

test('and when it stays away he goes on alone, for good', () => {
  const w = walk(2, { net: { latency: 90 } }), [a, b] = w.pages;
  w.run(5); b.room.cut(true); w.run(12);
  assert.deepEqual(w.told(1), ['cut', 'solo']); assert.ok(b.raid.line.state === 'alone' && b.co.alone && b.co.solitary && b.raid.world === 'own' && b.raid.party[0].left && b.raid.pace === 1);
  assert.deepEqual(w.told(0), ['lost 1']); w.run(40); assert.deepEqual(w.told(0), ['lost 1', 'alone']);
  b.room.cut(false); w.run(3); assert.deepEqual(w.told(1), ['cut', 'solo'], 'nobody comes back into it'); assert.ok(b.raid.party[0].left && b.co.settled);
  const { x, y } = b.raid.player; w.run(3);      // both, not x alone: he may just be walking along a wall
  assert.ok(b.raid.state === 'play' && a.raid.state === 'play' && Math.hypot(b.raid.player.x - x, b.raid.player.y - y) > 30, 'he walks on: ' + Math.hypot(b.raid.player.x - x, b.raid.player.y - y));
});

test('whoever has gone on alone is not found again by the others when his line is back: he is in another raid by now', () => {
  for (const s of [10.5, 14, 25]) {
    const w = walk(3, { net: { latency: 90 }, bots: false }), [a, b] = w.pages; w.run(5); b.room.cut(true); w.run(s); assert.ok(b.co.alone); b.room.cut(false); w.run(6);
    assert.deepEqual([w.told(0), w.told(2)], [['lost 1'], ['lost 1']], s + ' s'); assert.ok(a.raid.party[1].silent > 0, 'and he is not shown as if he were here');
    w.run(46 - s); assert.ok(a.raid.party[1].left); assert.deepEqual(w.told(0), ['lost 1']);
  }
});

test('a panel has been pressed while somebody slept: when he is back his countdown is the right one, and nothing has opened too early for anybody', () => {
  for (const sleeper of [0, 2]) for (const how of ['no line', 'the room keeps it for him', 'all at once']) for (const after of [2, 12]) {
    const w = walk(3, { bots: false, net: { latency: 80, jitter: 15 } }), h = w.pages[sleeper], x = w.pages[1], sw = (p) => p.raid.switches[0], ex = (p) => p.raid.extracts.find((e) => e.switchId === sw(p).id), left = (p) => ex(p).openAt - p.raid.t, say = `${sleeper}, ${how}, ${after} s`;
    const all = (f) => w.pages.forEach(f), { hear } = h.co.link, held = [];
    w.run(3); all((p) => { p.raid.actors = p.raid.actors.filter((a) => a.kind === 'player'); p.raid.player.god = true; }); Object.assign(x.raid.player, { x: sw(x).x, y: sw(x).y + 20 }); w.run(1);
    h.co.hide(true); h.on = false; if (how === 'no line') h.room.cut(true, true); if (how === 'all at once') h.co.link.hear = (p) => held.push(p);
    w.run(after); x.input.set.add('interact'); w.run(0.2); assert.ok(sw(x).on, say); const from = w.now(), total = left(x); w.run(18 - after);
    h.on = true; if (how === 'no line') h.room.cut(false); if (how === 'all at once') { h.co.link.hear = hear; for (const p of held) hear.call(h.co.link, p); } h.co.hide(false); w.run(3);
    assert.ok(w.pages.every((p) => sw(p).on && Math.abs(left(p) - left(x)) < 1), `${say}: ${w.pages.map((p) => left(p).toFixed(2))} s are left`); let open = null;
    w.run(total + 3 - (w.now() - from), () => { if (open === null && w.pages.some((p) => ex(p).open)) open = w.now(); }); assert.ok(Math.abs(open - from - total) < 1, `${say}: open after ${open - from} of ${total} s`); assert.ok(w.pages.every((p) => ex(p).open), say);
  }
});

test('whoever presses a panel in the very moment in which his page wakes up, before his clock is set, waits as long as everybody else', () => {
  for (const sleeper of [0, 1]) for (const [s, d] of [[30, 0.1], [90, 0.1], [90, 0.5]]) {
    const w = walk(2, { bots: false, net: { latency: 80, jitter: 15 } }), h = w.pages[sleeper], sw = (p) => p.raid.switches[0], ex = (p) => p.raid.extracts.find((e) => e.switchId === sw(p).id), opened = [], say = `${sleeper}, ${s} s, ${d} s`;
    for (const p of w.pages) { p.raid.actors = p.raid.actors.filter((a) => a.kind === 'player'); p.raid.player.god = true; }
    w.run(3); Object.assign(h.raid.player, { x: sw(h).x, y: sw(h).y + 20 }); w.run(1); h.co.hide(true); h.on = false; h.room.cut(true, true); w.run(s); h.on = true; h.room.cut(false); h.co.hide(false);
    w.run(d); const from = w.now(), wait = ex(h).delay; h.input.set.add('interact'); w.run(wait + 8, (p) => { if (ex(p).open) opened[p.me] ??= w.now() - from; });
    assert.ok(Math.abs(opened[sleeper] - wait) < 1.5, `${say}: for him after ${opened[sleeper]} of ${wait} s`); assert.ok(opened[1 - sleeper] > wait - 1 && opened[1 - sleeper] < wait + 6, `${say}: for the other after ${opened[1 - sleeper]} s`);
  }
});

test('he presses a panel, and his line hangs for longer than what he says is kept: he says it once more, and nobody counts from the beginning', () => {
  for (const presser of [0, 1]) for (const s of [6, 14, 30]) {
    const w = walk(3, { map: 'refinery', bots: false, net: { latency: 80, jitter: 15 } }), h = w.pages[presser], sw = (p) => p.raid.switches[0], ex = (p) => p.raid.extracts.find((e) => e.switchId === sw(p).id), left = (p) => ex(p).openAt - p.raid.t, opened = [], say = `${presser}, ${s} s`;
    for (const p of w.pages) { p.raid.actors = p.raid.actors.filter((a) => a.kind === 'player'); p.raid.player.god = true; }
    w.run(3); Object.assign(h.raid.player, { x: sw(h).x, y: sw(h).y + 20 }); w.run(1); const look = (p) => { if (ex(p).open) opened[p.me] ??= w.now() - from; };
    h.room.cut(true, true); h.input.set.add('interact'); const from = w.now(), wait = ex(h).delay; w.run(s, look); assert.ok(sw(h).on && w.pages.every((p) => p === h || !sw(p).on), say); h.room.cut(false); w.run(5, look);
    assert.ok(w.pages.every((p) => sw(p).on && Math.abs(left(p) - left(h)) < 1), `${say}: ${w.pages.map((p) => (ex(p).openAt === null ? 'none' : left(p).toFixed(1)))} s are left`);
    w.run(wait + 3 - s - 5, look); assert.ok(w.pages.every((p) => Math.abs(opened[p.me] - wait) < 1), `${say}: open after ${opened.map((x) => x.toFixed(1))} of ${wait} s`);
  }
});

test('a page that has slept without saying so throws nobody back into its old world', () => {
  const w = walk(2, { net: { latency: 90 } }), [a, b] = w.pages, clock = a.co.clock;
  w.run(5);
  // the host sleeps for a minute and his clock stands still meanwhile, only the date runs on
  const at = clock(); a.co.clock = a.co.link.clock = () => at; a.on = false; w.run(60); const off = clock() - at; a.co.clock = a.co.link.clock = () => clock() - off; a.on = true;
  const { t } = b.raid; let back = 0;
  w.run(6, (p) => { if (p === b && b.raid.t < t - 0.5) back++; });
  assert.ok(back === 0 && b.co.link.seat.leads && !a.co.link.seat.leads && Math.abs(a.raid.t - b.raid.t) < 0.6, 'he follows now: ' + (a.raid.t - b.raid.t));
  w.run(8); assert.ok(Math.abs(a.raid.t - b.raid.t) < 0.3);
});

test('a host cannot end the raid of the others, nor keep them in it, by a clock that cannot be', () => {
  const w = walk(2, { net: { latency: 90 } }), [a, b] = w.pages, say = a.co.link.say; let wrong = 0;
  a.co.link.say = (lead) => { const s = say(lead); if (s.world) s.world.t += wrong; return s; };
  w.run(10); assert.ok(Math.abs(a.raid.t - b.raid.t) < 0.3, 'honest: they go together');
  wrong = 500; w.run(10); assert.ok(b.raid.t < 24 && b.raid.state === 'play', 'ahead by eight minutes: ' + b.raid.t);
  wrong = 0; w.run(8); assert.ok(Math.abs(a.raid.t - b.raid.t) < 0.3, 'and with an honest host again they go together again: ' + (a.raid.t - b.raid.t));
  // always a little more behind: he gives way for a while, and no more; and no raid is before its beginning
  w.run(40);
  const at = b.raid.t, began = w.now(); let low = 1e9;
  w.run(60, (p) => { wrong = -4 * Math.floor((w.now() - began) / 1.5); low = Math.min(low, b.raid.t); });
  const lost = 60 - (b.raid.t - at);
  assert.ok(lost > 20 && lost < 70 && low >= 0, 'set back by ' + lost + ' s in 60 s, down to ' + low);
});

test('whoever comes back from another app was away, and the line was not cut, however late his first word is', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const net of [{ latency: 90 }, { latency: 160, jitter: 90 }]) {
    const w = walk(3, { seed, net: { ...net }, bots: false }), [a, b, c] = w.pages;
    w.run(6);
    b.co.hide(true); w.run(0.05); b.on = false; w.run(1.2 + seed); b.on = true; b.co.hide(false); w.run(5);
    assert.deepEqual([a, c].map((p) => [p.co.report().gaps, p.co.others.find((o) => o.a.seat === 1).a.away]), [[0, false], [0, false]], 'seed ' + seed);
  }
  // but one who does not say so has been cut off
  const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages;
  w.run(6); b.room.cut(true, true); w.run(1.6); b.room.cut(false, true); w.run(3);
  assert.equal(a.co.report().gaps, 1);
});

/** The page goes to another app, where a phone lets go of the line as well; and it is back, but the line is there only after so many s. */
const sleep = (w, p) => { p.co.hide(true); w.run(0.05); p.on = false; p.room.cut(true); };
const wake = (w, p, after = 0) => { p.on = true; p.co.hide(false); if (after) w.run(after); p.room.cut(false); };

test('two who are both away: the clock goes on all the same, and whoever is back first does not lead the others back', () => {
  for (const [before, both, limit] of [[100, 16, 600], [30, 200, 600], [5, 5, 120]]) {
    const w = walk(2, { net: { latency: 90 }, bots: false, limit }), [a, b] = w.pages, ends = [], name = `${before} s, ${both} s`;
    w.run(20); sleep(w, b); w.run(before); sleep(w, a); w.run(both - 4); wake(w, b); w.run(4); wake(w, a); w.run(10);
    const t = w.now();
    assert.ok(Math.abs(a.raid.t - b.raid.t) < 0.5 && Math.abs(b.raid.t - t) < 2.5, `${name}: ${a.raid.t.toFixed(1)} and ${b.raid.t.toFixed(1)} s after ${t.toFixed(1)}`);
    w.run(limit + 8 - t, (p) => { if (p.raid.state !== 'play') ends[p.me] ??= w.now(); });
    assert.ok(Math.abs(ends[0] - ends[1]) < 1 && Math.abs(ends[0] - limit) < 3, `${name}: over after ${ends} s`);
    assert.ok(!w.log.some((l) => l.phase === 'quit' || l.phase === 'alone'), name + ': and nobody is said to have left');
  }
});

test('he has led while the host was away, and goes just before the host is back: the two are together again when he comes', () => {
  // the host then goes on by a word that is older than what the other one knows, for as long as he is away
  for (const [early, away] of [[0.6, 128], [-0.5, 50], [5, 5]]) {
    const w = walk(2, { net: { latency: 90, jitter: 20 }, bots: false }), [a, b] = w.pages, ends = [], name = `${early} s before, ${away} s`;
    w.run(40); sleep(w, a);
    if (early > 0) { w.run(20 - early); sleep(w, b); w.run(early); wake(w, a); } else { w.run(20); wake(w, a); w.run(-early); sleep(w, b); }
    w.run(away); wake(w, b); w.run(12);
    assert.ok(Math.abs(a.raid.t - b.raid.t) < 0.6 && Math.abs(b.raid.t - w.now()) < 2.5, `${name}: ${a.raid.t.toFixed(1)} and ${b.raid.t.toFixed(1)} s after ${w.now().toFixed(1)}`);
    assert.deepEqual(w.pages.map((p) => p.co.link.seat.host).map((h, _, l) => h === l[0]), [true, true], name + ': one of them leads');
    if (away < 100) continue;
    const limit = a.raid.timeLimit; w.run(limit + 8 - w.now(), (p) => { if (p.raid.state !== 'play') ends[p.me] ??= w.now(); });      // a wide map gives more time
    assert.ok(Math.abs(ends[0] - ends[1]) < 1 && Math.abs(ends[0] - limit) < 3, `${name}: over after ${ends} s`);
  }
});

test('whoever takes over knows how late it is, though he has slept for a moment just before, or the last word of the other one is an old one', () => {
  // [who, for how long until the next one]. His own clock only comes closer to that of the host by and by, and an old word comes when the line is back: neither may say how late it is for him who leads.
  for (const steps of [[['a', 2.5], ['a', 2.4], ['b', 0.6]], [['b', 2.5], ['a', 6.1], ['a', 0.1], ['b', 1.2]], [['b', 6.1], ['a', 2.5], ['b', 1.6], ['a', 1.2]]]) {
    const w = walk(2, { net: { latency: 400 }, bots: false }), [a, b] = w.pages, name = steps.map(([k, s]) => (k === 'a' ? 'P1 ' : 'P2 ') + s + ' s').join(', ');
    w.run(2);
    for (const [k, s] of steps) { const p = k === 'a' ? a : b; if (p.on) sleep(w, p); else wake(w, p); w.run(s); }
    const lead = w.pages.filter((p) => p.on && p.co.link.seat.leads);
    assert.ok(lead.length > 0, name + ': somebody leads');
    for (const p of lead) assert.ok(Math.abs(p.raid.t - w.now()) < 1.5, `${name}: ${p.raid.t.toFixed(1)} s by the clock of P${p.me + 1}, who leads, after ${w.now().toFixed(1)}`);
    for (const p of w.pages) if (!p.on) wake(w, p);
    w.run(6);
    for (const p of w.pages) assert.ok(Math.abs(p.raid.t - w.now()) < 1.5, `${name}: in the end ${p.raid.t.toFixed(1)} s by the clock of P${p.me + 1} after ${w.now().toFixed(1)}`);
  }
});

test('the page of the host is too slow for the raid: the others need not wait for it', () => {
  const w = walk(2, { net: { latency: 90 }, bots: false, limit: 60 }), [a, b] = w.pages, ends = [], { update } = a.raid;
  a.raid.update = function (dt, input) { update.call(this, dt * 0.7, input); };                // as main.js does below 10 pictures a second
  w.run(66, (p) => { if (p.raid.state !== 'play') ends[p.me] ??= w.now(); });
  assert.ok(Math.abs(ends[0] - 60) < 3 && Math.abs(ends[1] - ends[0]) < 1, 'over after ' + ends);
});

test('a clock of the day that is set meanwhile does not end the raid', () => {
  const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages; let more = 0;
  for (const p of w.pages) { const { date } = p.co; p.co.date = () => date() + more; }
  w.run(8); more = 3600e3; w.run(8); more = -3600e3; w.run(8);
  for (const p of w.pages) assert.ok(p.raid.state === 'play' && Math.abs(p.raid.t - w.now()) < 1, 'after ' + p.raid.t);
  assert.ok(Math.abs(a.raid.t - b.raid.t) < 0.3);
});

/** What becomes of him who has left the walk: his page stops playing, and in the room it says again that it is there (lobby.js), or it is off with somebody else. */
function back(w, p, next) {
  p.raid.end('mia'); w.run(3); p.on = false; p.co.stop();
  if (next) p.next = new Link({ room: p.room, clock: () => w.now() + p.skew, seats: [p.room.peers()[0].peer, 'peer9'], me: 0, raid: 4, size: [3840, 2880], say: () => ({ me: { x: 50, y: 50, aim: 0, face: 0, gait: 'stand', act: '', hp: 1, life: 'up', gun: 0 }, look: null, name: '' }) });
  const say = () => { if (next) p.next.frame(); else p.room.presence({ p: null, v: 'BETA 1.2/1', c: 'A2BC', j: w.now() }); };
  return () => { for (let i = 0; i < 20; i++) { say(); w.run(0.1); } };
}

test('he has gone back to the room, or on to the next walk, while my page was asleep: then he has left, and is not lost', () => {
  for (const [away, next] of [[false, false], [true, false], [false, true]]) {
    const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages, m = () => w.mate(0, 1), name = JSON.stringify([away, next]);
    w.run(8);
    if (away) { sleep(w, b); w.run(3); assert.ok(m().away, name); }
    sleep(w, a); w.run(3); if (away) { wake(w, b); w.run(3); }
    const says = back(w, b, next); says(); wake(w, a); says(); says();
    assert.ok(m().left && m().gone === 'quit' && !a.raid.actors.includes(m()) && a.co.solitary, `${name}: gone ${m().gone}, away ${m().away}, silent ${m().silent}`);
    assert.deepEqual(w.told(0).slice(-2), ['quit 1', 'alone'], name);
    says(); assert.ok(!a.co.report().gone && a.co.report().gaps === 0, name + ' ' + JSON.stringify(a.co.report()));
  }
});

test('whoever comes back on the line may be there for a moment without a word: he has not gone home', () => {
  for (const mute of [0.5, 1.5, 4]) {
    const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages, m = () => w.mate(0, 1);
    w.run(9); sleep(w, b); w.run(9);
    w.bus.post({ k: 'p', room: '', peer: 'peer1', guest: false, kind: 'viewer', j: '{}' }); w.run(mute);          // the room knows him again, and nothing of what he says
    wake(w, b); w.run(5);
    assert.ok(!m().left && !m().away && !m().silent && a.raid.actors.includes(m()), `${mute} s: gone ${m().gone}, away ${m().away}`);
    assert.deepEqual(w.told(0).filter((k) => /quit|lost|alone/.test(k)), [], mute + ' s'); assert.ok(b.co.link.up);
  }
});

test('he closes his page while mine is away: nobody can say that the line has broken', () => {
  const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages;
  w.run(30); sleep(w, a); w.run(6); sleep(w, b); w.run(6); wake(w, a); w.bus.post({ k: 'bye', room: '', peer: 'peer1' }); w.run(40);      // (the room that I find again does not know him any more)
  assert.ok(w.mate(0, 1).left && a.co.solitary, 'he is gone');
  const r = a.co.report(); assert.ok(!r.gone && r.gaps === 0 && r.secs > 25, JSON.stringify(r));
});

test('the line of one is gone for good: both hear of it at the end, however long the walk goes on', () => {
  for (const [good, on] of [[70, 20], [40, 150]]) {
    const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages;
    w.run(good); assert.ok(!a.co.report().gone && !b.co.report().gone);
    b.room.cut(true); w.run(on);
    for (const p of w.pages) { const r = p.co.report(); assert.ok(r.gone === (p === b ? 'mine' : 'his') && r.gaps === (p === b ? 1 : 0) && Math.abs(r.secs - good) < 4, `page ${p.me}, ${good} s and then alone for ${on}: ` + JSON.stringify(r)); }
  }
  // it comes back: nothing is lost, and one break is counted. Or he leaves as one should
  const w = walk(3, { net: { latency: 90 }, bots: false }), [a, b, c] = w.pages;
  w.run(20); b.room.cut(true); w.run(3.5); b.room.cut(false); w.run(20);
  for (const p of w.pages) assert.deepEqual([p.co.report().gone, p.co.report().gaps], ['', 1], 'page ' + p.me);
  back(w, c); w.run(60); assert.ok(!a.co.report().gone && w.mate(0, 2).gone === 'quit');
});

test('how long there and back takes is told as it was most of the time, not in the last seconds', () => {
  for (const [first, then] of [[90, 1500], [900, 90]]) {
    const net = { latency: first }, w = walk(2, { net, bots: false }), [a, b] = w.pages;
    w.run(40); const was = a.co.report().rtt;
    for (const p of w.pages) p.room.net.latency = then;
    w.run(6);
    for (const p of [a, b]) assert.ok(Math.abs(p.co.report().rtt - was) < 0.15 * was, `${first} and then ${then} ms: ${was}, ${p.co.report().rtt}`);
    assert.ok(Math.abs(a.raid.line.rtt - was) > 0.4 * was, 'the sign on the screen shows it as it is now: ' + a.raid.line.rtt);
  }
});

test('my own page was away, or slow to begin: that is no break of the line', () => {
  for (const after of [0, 0.5, 1.2, 2, 3, 5]) {
    const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages;
    w.run(9); sleep(w, b); w.run(9); wake(w, b, after); w.run(12);
    for (const p of [a, b]) assert.deepEqual([p.co.report().gaps, p.co.report().gone], [0, ''], `page ${p.me}, the line is back after ${after} s`);
  }
  for (const stall of [1.2, 2.2]) {
    const w = walk(2, { net: { latency: 90 }, bots: false }), [a, b] = w.pages;
    w.run(0.4); b.on = false; w.run(stall); b.on = true; w.run(15);                             // the first picture takes long to draw
    for (const p of [a, b]) assert.equal(p.co.report().gaps, 0, `page ${p.me}, ${stall} s`);
  }
});

test('in a trial the first shot says once that no shot counts', () => {
  const w = walk(2, { bots: false }), said = [];
  on('toast', (e) => said.push(e));
  w.run(2); assert.equal(said.length, 0);
  for (const p of w.pages) for (let i = 0; i < 3; i++) { w.page = p; emit('shot', { a: p.raid.player, x: 0, y: 0, ang: 1, wclass: 'ar' }); }
  assert.deepEqual(said, Array(2).fill({ msg: '試し歩きでは、撃っても効かない', kind: 'tip' }));
});

test('a raid that cannot be built leaves nothing behind that listens', () => {
  clearAll();
  const time = handClock(), bus = memoryBus(), room = makeRoom({ bus, clock: time, peer: 'peer1' }), { onPeers } = room, { follow } = World.prototype, { shoot } = Link.prototype;
  let subs = 0, shots = 0;
  room.onPeers = (f, e) => { const off = onPeers(f, e); subs++; return () => { subs--; off(); }; };
  Link.prototype.shoot = () => { shots++; };
  World.prototype.follow = () => { throw new Error('a test: no such world'); };
  const raid = partyRaid(profile(), { map: 'port', seed: 7, party: 2, seat: 1, trial: true }, { quiet: 5 }), go = { room, seats: ['peer0', 'peer1'], me: 1, names: ['A', 'B'], raid: 3 };
  try {
    assert.throws(() => new CoRaid({ raid, go }), /no such world/);
    emit('shot', { a: raid.player, x: 0, y: 0, ang: 1 });
    assert.deepEqual([subs, shots, raid.overheard], [0, 0, null]);
  } finally { World.prototype.follow = follow; Link.prototype.shoot = shoot; }
});

// ------------------------------------------------------------------ what one of them could send
const LOUD = { loot: 110, force: 720, reload: 90, heal: 60 };
test('garbage: nothing falls over, nobody gets anything, no figure goes where it cannot', () => {
  const w = walk(3, { bots: false, net: { latency: 60 } }), [a, b, c] = w.pages, m = w.mate(1, 0);
  w.run(2);
  const kit = JSON.stringify([b.raid.player.inv, b.profile]), say = a.co.link.say, rng = makeRng(5), pick = (l) => l[Math.floor(rng() * l.length)];
  const med = numberOf('medkit'), gun = numberOf('ar_kestrel'), pistol = b.raid.player.inv.secondary.id, { pxW, pxH } = b.raid.map, noise = []; let wild = false;
  const make = b.raid.emitNoise; b.raid.emitNoise = function (x, y, r, kind, src) { if (src === m && kind in LOUD) noise.push([kind, r]); return make.call(this, x, y, r, kind, src); };
  a.co.link.say = (lead) => { const s = say(lead); if (!wild) return s;
    Object.assign(s.me, { x: rng() * pxW, y: rng() * pxH, hp: rng(), gait: pick(['stand', 'sprint']), act: pick(['', 'heal', 'throw', 'exit']), gun: Math.floor(rng() * 4), lamp: 3, laser: true, bleed: true, exit: 8 });
    Object.assign(s.look, { gun0: pick([med, numberOf(pistol), 2047, 0]), gun1: pick([gun, med, 2046]), armor: 7, helmet: 7, pack: 3, skill: 3, loud: 1.55 }); s.name = '<img src=x>あ'; return s; };
  wild = true;
  w.run(20, (p) => {
    if (p === a) {
      a.co.link.tell('noise', { kind: Math.floor(rng() * 16), r: 4000 });
      a.co.link.tell('toss', { kind: pick([throwNumber('th_frag_cast'), 120]), foe: null, x: rng() * pxW, y: rng() * pxH, tx: rng() * pxW, ty: rng() * pxH, fuse: 12 });
      a.co.link.tell(pick(['door', 'switch', 'pay', 'help', 'call']), { n: 7, s: 7, ex: 7, who: 1, x: 1, y: 1, kind: 7 }); a.co.link.shoot(rng() * 6);
    }
    for (const x of p.raid.party) { assert.ok(Number.isFinite(x.x + x.y + x.aim + x.face + x.hp) && x.hp > 0 && x.x > 0 && x.y > 0 && x.x < pxW && x.y < pxH); const q = p.raid.map.moveCircle(x.x, x.y, x.r - 1, 0, 0); assert.ok(far(x, q) < 1, 'nobody is shown inside a wall'); }
  });
  assert.ok(m.inv.primary === null || m.inv.primary.id === 'ar_kestrel', 'no first aid kit in his hands: ' + m.inv.primary?.id);
  assert.ok(noise.length > 5 && noise.every(([k, r]) => r <= LOUD[k]), 'no noise louder than its kind');
  assert.ok(b.raid.thrown.concat(c.raid.thrown).every((g) => g.fuse <= 8));
  assert.equal(JSON.stringify([b.raid.player.inv, b.profile]), kit, 'and nobody has more or less for it');
  assert.ok(b.raid.state === 'play' && c.raid.state === 'play' && a.raid.state === 'play' && !/[<>]/.test(m.name));
  wild = false; w.run(3); assert.ok(far(m, a.raid.player) < 5, 'as soon as he makes sense again he is right again');
  // and what a page can put into the room without our code
  for (const bad of [{ p: 'x' }, { p: '\u0000\uffff'.repeat(40) }, { p: 7 }, { p: 'A'.repeat(3000) }, { e: 'zzz', s: {}, w: [1] }, { l: '~', a: null }]) { a.room.presence(bad).catch(() => {}); w.run(0.2); }
  w.run(2); assert.ok(far(m, a.raid.player) < 5 && w.pages.every((p) => p.raid.state === 'play'));
});

test('after the end nothing listens any more, and the last words stay in the room', () => {
  const w = walk(2, { net: { latency: 60 } }), [a, b] = w.pages;
  w.run(3); a.raid.end('mia'); w.run(1.3); a.co.stop(); a.on = false;
  const mine = a.room.peers().find((p) => p.isMe).presence; assert.ok(typeof mine.p === 'string', 'whoever looks into the room now sees that he is out');
  const { sent } = a.room.stats; a.raid.player.tryFire(a.raid); a.raid.emitNoise(1, 1, 100, 'loot', a.raid.player); w.run(1);
  assert.ok(a.room.stats.sent === sent && a.raid.overheard === null && a.co.link.shots.length === 0); assert.deepEqual(w.told(1), ['quit 0', 'alone']); assert.ok(b.raid.state === 'play');
});
