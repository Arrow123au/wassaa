// Meeting before a walk together (js/net/lobby.js), on the stand-in for the room and a clock of its own: every page only sees what the others have
// written about themselves, late, unevenly and not all of it.   node --test tests/lobby.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lobby, isCode, MOST } from '../js/net/lobby.js';
import { Link } from '../js/net/link.js';
import { joinNamed } from '../js/net/room.js';
import { roomName, PROTOCOL } from '../js/net/codec.js';
import { makeRng } from '../js/core/util.js';
import { makeRoom, memoryBus, handClock } from './fakeroom.mjs';

const MAPS = ['port', 'refinery', 'shipyard', 'cape'], STEP = 100;
/** A world in short: the same question gives the same number on every page. */
const sum = (g) => (Math.imul(g.seed, 31) + Math.imul(MAPS.indexOf(g.map) + 1, 7919) + g.party) >>> 0;

/** Pages that can meet. named: does the platform allow rooms of their own? line.loss: of every single word on its way to every single page. */
function town({ seed = 1, named = true, net = {}, line = { loss: 0 } } = {}) {
  const rand = makeRng(seed), clock = handClock(), wire = memoryBus(), pages = [];
  const page = (id, o = {}) => {
    // deaf(m): what this page does not get to hear
    const p = { id, raids: [], rooms: [], deaf: () => false, asleep: false, every: STEP, next: 0, link: null, refuse: false, asked: 0, ...o.page };
    const known = (room) => { p.rooms.push(room); return room; }, bus = { post: wire.post, on: (f) => wire.on((m) => { if (!p.deaf(m) && rand() >= line.loss) f(m); }) };
    p.room = known(makeRoom({ bus, clock, peer: id, rand, net: { latency: 80, jitter: 20, named, ...net, ...o.net } }));
    p.lobby = new Lobby({
      lobby: p.room, now: clock.now, rand, v: 'BETA 1', h: 'abc', name: 'N' + id, maps: MAPS, open: MAPS, d: false,
      join: async (name) => { const got = await joinNamed(p.room, name); if (got.named) known(got.room); return got; },
      hash: (g) => { p.asked++; return sum(g); }, start: (go, over) => (p.refuse ? false : walk(p, go, over)), ...o.lobby,
    });
    p.view = () => p.lobby.view();
    pages.push(p);
    return p;
  };
  /** The raid in its place: the real line (js/net/link.js), and somebody who stands still. */
  const walk = (p, go, over) => {
    const me = { x: 100 + go.me * 60, y: 100, face: 0, aim: 0, gait: 'stand', hp: 1, life: 'up', act: '', gun: 0, lamp: 0, laser: false, bleed: false, exit: null };
    const at = clock.now(), link = new Link({ room: go.room, clock: () => clock.now() / 1000, seats: go.seats, me: go.me, raid: go.raid, size: [8000, 8000], say: (lead) => ({ me, look: {}, name: go.names[go.me], world: lead ? { t: (clock.now() - at) / 1000, foes: [], later: [] } : null }) });
    p.raids.push({ ...go, at, code: p.lobby.code }); p.link = link;
    p.home = (o = {}) => { if (!p.link) return; link.stop(); p.link = null; over({ how: 'out', exit: '渡し舟', t: (clock.now() - at) / 1000, alone: false, line: { rtt: 160, rate: 11, gaps: 0 }, ...o }); };
    return true;
  };
  /** Lets time go by; each(t) is called before every step. */
  const run = async (ms, each = () => {}) => {
    for (const end = clock.now() + ms; clock.now() < end;) {
      each(clock.now());
      clock.run(STEP);
      for (const p of pages) if (!p.asleep && clock.now() >= p.next) { p.next = clock.now() + p.every; p.lobby.tick(); if (p.link) p.link.frame(); }
      await new Promise(setImmediate);                           // promises (join) are answered between two steps
    }
  };
  return { clock, wire, rand, pages, page, run };
}
/** So many pages in one room, the first of them has made it. */
async function together(n, o = {}) {
  const t = town(o), pages = Array.from({ length: n }, (_, i) => t.page('p' + i, o.page?.[i]));
  await t.run(500);
  pages[0].lobby.create(o.map || 'port');
  await t.run(1800);
  for (const p of pages.slice(1)) { p.lobby.enter(pages[0].lobby.code); await t.run(1200); }
  await t.run(1000);
  return { ...t, pages, code: pages[0].lobby.code };
}
const states = (pages) => pages.map((p) => p.lobby.state), steps = (pages) => pages.map((p) => p.view().step.what);
const lead = (pages) => pages.map((p) => p.view().maker);
/** Both kinds of platform: with rooms of their own, and with the lobby for everything. */
const both = (name, fn) => { for (const named of [true, false]) test(name + (named ? '' : ' (without rooms of their own)'), () => fn({ named })); };

// ------------------------------------------------------------------ rooms
both('somebody makes a room, the others see it in the list and go in by its code', async (o) => {
  const t = town(o), [a, b, c] = ['a', 'b', 'c'].map((id) => t.page(id));
  await t.run(500);
  assert.deepEqual([a.view().state, a.view().rooms, a.view().note], ['list', [], null]);
  a.lobby.create('cape');
  assert.equal(a.view().state, 'make');
  await t.run(2000);
  const { code } = a.lobby;
  assert.ok(isCode(code) && !/[ILO01]/.test(code), code);
  assert.deepEqual(b.view().rooms, [{ code, name: 'Na', map: 'cape', people: 1, state: 'open' }]);
  assert.deepEqual([a.view().step.what, a.view().lead, a.view().map], ['alone', true, 'cape']);
  b.lobby.enter(code); c.lobby.enter(code);
  assert.equal(b.view().state, 'enter');
  await t.run(3000);
  for (const p of [a, b, c]) {
    const v = p.view();
    assert.deepEqual(v.places.map((x) => [x.name, x.me, x.lead, x.state]), [['Na', p === a, true, 'lead'], ['Nb', p === b, false, 'busy'], ['Nc', p === c, false, 'busy']]);
    assert.deepEqual([v.maker, v.map, v.code], ['Na', 'cape', code]);
  }
  const d = t.page('d');
  await t.run(1000);
  assert.deepEqual(d.view().rooms, [{ code, name: 'Na', map: 'cape', people: 3, state: 'open' }], 'a room has one entry, however many are in it');
  assert.ok(o.named === (a.lobby.room !== a.room), 'the room is one of its own, or the lobby');
});

both('a code that nobody has', async (o) => {
  const t = town(o), a = t.page('a');
  a.lobby.enter('k7qm'); assert.deepEqual([a.view().state, a.view().note], ['list', { what: 'code' }]);
  for (const bad of ['', 'K7Q', 'K7QMX', 'K0QM', 'KIQM', null, 7, {}]) { a.lobby.enter(bad); assert.equal(a.view().note.what, 'code'); }
  a.lobby.enter('K7QM');
  await t.run(3500); assert.equal(a.view().state, 'enter', 'he waits for the room to answer');
  await t.run(1200); assert.deepEqual([a.view().state, a.view().note], ['list', { what: 'none' }]);
});

test('a new code is taken only if nobody is behind it', async () => {
  const t = town(), old = makeRoom({ bus: t.wire, clock: t.clock, peer: 'old', name: roomName('A2AA') }), a = t.page('a');
  const codes = ['A2AA', 'B3BB'];
  a.lobby.newCode = () => codes.shift();
  await t.run(200);
  a.lobby.create('port');
  await t.run(3000);
  assert.deepEqual([a.view().state, a.lobby.code, codes.length], ['room', 'B3BB', 0]);
  await old.leave();
});

both('two who hit on the same new code at once both take another one', async (o) => {
  const t = town(o), [a, b] = ['a', 'b'].map((id) => t.page(id)), codes = { a: ['A2AA', 'B3BB'], b: ['A2AA', 'C4CC'] };
  for (const p of [a, b]) p.lobby.newCode = () => codes[p.id].shift();
  await t.run(300);
  a.lobby.create('port'); b.lobby.create('port');
  await t.run(6000);
  assert.deepEqual(states([a, b]), ['room', 'room']);
  // Without rooms of their own neither says a code before it has taken it: then both have it, and that is one room with two people in it
  if (o.named) assert.deepEqual([a.lobby.code, b.lobby.code], ['B3BB', 'C4CC']); else assert.deepEqual([a.lobby.code, lead([a, b])], ['A2AA', ['Na', 'Na']]);
});

test('changing one’s mind at the door, and a line that never answers', async () => {
  const t = town(), a = t.page('a'), b = t.page('b', { lobby: { join: () => new Promise(() => {}) } }), c = t.page('c', { lobby: { join: async () => { throw new Error('no'); } } });
  await t.run(300);
  a.lobby.create('port'); a.lobby.leave(); assert.equal(a.view().state, 'list');
  await t.run(3000);
  assert.deepEqual([a.view().state, a.view().note, a.rooms[1].peers().length], ['list', null, 1]);
  b.lobby.create('port'); c.lobby.enter('K7QM');
  await t.run(1000); assert.deepEqual([b.view().state, c.view().note], ['make', { what: 'line' }]);
  await t.run(12000); assert.deepEqual([b.view().state, b.view().note], ['list', { what: 'line' }]);
});

both('four are full: the fifth is told so at the door', async (o) => {
  const t = await together(4, o), e = t.page('e');
  await t.run(800);
  assert.deepEqual(e.view().rooms.map((r) => [r.people, r.state]), [[4, 'full']]);
  e.lobby.enter(t.code);
  await t.run(3000);
  assert.deepEqual([e.view().state, e.view().note], ['list', { what: 'full' }]);
  for (const p of t.pages.slice(0, 4)) assert.equal(p.view().places.length, 4);
});

both('two come through the door at once and only one place is free: the same one stays on every page', async (o) => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const t = await together(3, { ...o, seed }), [y, z] = ['y', 'z'].map((id) => t.page(id));
    await t.run(500);
    y.lobby.enter(t.code); await t.run(100 * (seed % 3)); z.lobby.enter(t.code);
    await t.run(12000);
    const inside = [...t.pages, y, z].filter((p) => p.lobby.state === 'room');
    assert.equal(inside.length, 4, 'seed ' + seed);
    assert.equal([y, z].filter((p) => p.view().note?.what === 'full').length, 1);
    const all = inside.map((p) => p.lobby.crew(t.clock.now()).map((x) => x.id).join());
    assert.equal(new Set(all).size, 1, all.join(' | '));
  }
});

both('another version is shown, but closed', async (o) => {
  const t = town(o), a = t.page('a'), b = t.page('b', { lobby: { v: 'BETA 2' } }), c = t.page('c', { lobby: { h: 'other' } });
  await t.run(300);
  a.lobby.create('port');
  await t.run(2000);
  for (const p of [b, c]) {
    assert.deepEqual(p.view().rooms.map((r) => r.state), ['version']);
    p.lobby.enter(a.lobby.code);
    assert.deepEqual([p.view().state, p.view().note], ['list', { what: 'version' }]);
  }
  await t.run(2000); assert.equal(a.view().places.length, 1);
  assert.ok(a.room.peers()[0].presence.v.endsWith('/' + PROTOCOL), 'whoever writes differently has another version, too');
});

both('leaving, and closing the sheet: nothing of it stays behind', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  c.lobby.leave();
  await t.run(500);
  assert.deepEqual([c.view().state, c.view().note, a.view().places.length, b.view().places.length], ['list', null, 2, 2]);
  b.lobby.end();
  await t.run(500);
  assert.equal(a.view().places.length, 1);
  assert.deepEqual(b.room.peers().find((p) => p.sameTab).presence, {});
  const { sent } = b.room.stats;
  b.lobby.tick(); b.lobby.ready(true); b.lobby.enter(t.code); await t.run(3000);
  assert.deepEqual([b.lobby.state, b.room.stats.sent], ['end', sent], 'and he says no more');
  c.lobby.enter(t.code); await t.run(2500);
  assert.deepEqual(a.view().places.map((p) => p.name), ['Np0', 'Np2'], 'whoever has left may come again, behind the others');
});

// ------------------------------------------------------------------ the maker
both('when the maker goes the one longest here takes over, everybody names the same one, and the destination stays', async (o) => {
  const t = await together(4, { ...o, map: 'shipyard' }), [a, b, c, d] = t.pages;
  assert.deepEqual(lead(t.pages), Array(4).fill('Np0'));
  a.lobby.end();
  await t.run(500); assert.deepEqual(steps([b, c, d]), ['maker', 'maker', 'maker'], 'for a moment there is none');
  await t.run(2500);
  assert.deepEqual(lead([b, c, d]), Array(3).fill('Np1'));
  assert.deepEqual([b, c, d].map((p) => p.view().map), Array(3).fill('shipyard'));
  const e = t.page('e');
  await t.run(500);
  assert.deepEqual(e.view().rooms.map((r) => [r.code, r.name, r.people]), [[t.code, 'Np1', 3]], 'the list knows it as well');
  b.lobby.pick('cape'); c.lobby.pick('refinery');
  await t.run(500); assert.deepEqual([b, c, d].map((p) => p.view().map), Array(3).fill('cape'), 'only the maker chooses');
});

both('if the next in line is asleep the one behind him takes over', async (o) => {
  const t = await together(4, o), [a, b, c, d] = t.pages;
  b.asleep = true; for (const r of b.rooms) r.cut(true, true);
  await t.run(200);
  a.lobby.end();
  await t.run(4500);
  assert.deepEqual(lead([c, d]), ['Np2', 'Np2']);
  b.asleep = false; for (const r of b.rooms) r.cut(false, true);
  await t.run(3000);
  assert.deepEqual(lead([b, c, d]), Array(3).fill('Np2'), 'he wakes up and sees that he is late');
});

both('a maker whose line was cut comes back to another one, and gives his claim back', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  for (const r of a.rooms) r.cut(true);
  for (const r of a.rooms) t.wire.post({ room: r.name, peer: 'p0', k: 'bye' });            // the platform has noticed
  await t.run(4000);
  assert.deepEqual([a.view().line, a.view().step.what, ...lead([b, c])], ['cut', 'line', 'Np1', 'Np1']);
  for (const r of a.rooms) r.cut(false);
  await t.run(3000);
  assert.deepEqual([...lead(t.pages), a.view().line, a.lobby.self.mk], ['Np1', 'Np1', 'Np1', 'ok', 0]);
  assert.equal(t.pages.map((p) => p.view().places.length).join(), '3,3,3');
});

both('silence: he is waited for, and after 45 seconds he does not count any more', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  b.lobby.ready(true); c.lobby.ready(true); await t.run(500);
  assert.equal(a.view().step.what, 'go');
  c.asleep = true; for (const r of c.rooms) r.cut(true, true);
  await t.run(9000); assert.equal(a.view().step.what, 'go', 'for a while nobody notices');
  await t.run(4000);
  assert.deepEqual([a.view().step, a.view().places.map((p) => p.state), a.lobby.go()], [{ what: 'quiet', who: ['Np2'] }, ['lead', 'ready', 'quiet'], false]);
  await t.run(34000);
  assert.deepEqual([a.view().step.what, a.view().places.length], ['go', 2]);
  a.lobby.go(); await t.run(1000);
  assert.deepEqual(states([a, b]), ['raid', 'raid']);
  assert.deepEqual(a.raids[0].seats, ['p0', 'p1']);
});

test('who has slept himself does not take the others for silent', async () => {
  const t = await together(2), [a, b] = t.pages;
  a.asleep = true; for (const r of a.rooms) r.cut(true, true);
  await t.run(60000);
  a.asleep = false; for (const r of a.rooms) r.cut(false, true);
  await t.run(100);
  assert.deepEqual(a.view().places.map((p) => p.name).sort(), ['Np0', 'Np1']);
  await t.run(3000);
  assert.deepEqual(lead([a, b]), ['Np1', 'Np1'], 'b had taken over meanwhile');
});

// ------------------------------------------------------------------ the start
/** Everybody has started the same raid, each in a seat of his own. */
function sameRaid(pages, n = 0) {
  const all = pages.map((p) => p.raids[n]), [first] = all;
  for (const [i, r] of all.entries()) {
    assert.ok(r, pages[i].id + ' has not started');
    for (const k of ['map', 'seed', 'raid', 'seats', 'names', 'trial']) assert.deepEqual(r[k], first[k], k);
    assert.equal(r.seats[r.me], pages[i].id);
    assert.ok(r.room === pages[i].lobby.room && Number.isInteger(r.seed) && r.seed > 0 && r.seed < 2 ** 31 && r.raid >= 0 && r.raid < 64 && r.trial === true);
  }
  assert.equal(new Set(all.map((r) => r.me)).size, all.length);
  return first;
}
const allReady = (t, pages = t.pages) => { for (const p of pages.slice(1)) p.lobby.ready(true); return t.run(500); };

both('everybody is ready, the maker gives the signal, and all start the same raid', async (o) => {
  const t = await together(3, { ...o, map: 'cape', page: [{ lobby: { d: true } }, {}, { lobby: { name: '' } }] }), [a, b, c] = t.pages;
  assert.deepEqual([steps(t.pages), a.lobby.go()], [['busy', 'ready', 'ready'], false]);
  b.lobby.ready(true); await t.run(500);
  assert.deepEqual([a.view().step, b.view().step], [{ what: 'busy', who: ['同業者3'] }, { what: 'busy', who: ['同業者3'] }]);
  b.lobby.ready(false); await t.run(500); assert.equal(b.view().step.what, 'ready');
  await allReady(t);
  assert.deepEqual(steps(t.pages), ['go', 'signal', 'signal']);
  assert.equal(b.lobby.go(), false, 'only the maker gives the signal');
  assert.equal(a.lobby.go(), true); assert.equal(a.lobby.go(), false, 'once is enough');
  await t.run(1000);
  assert.deepEqual(states(t.pages), ['raid', 'raid', 'raid']);
  const r = sameRaid(t.pages);
  assert.deepEqual([r.seats, r.names, r.map, r.raid], [['p1', 'p2', 'p0'], ['Np1', '同業者2', 'Np0'], 'cape', 1], 'the phone sits behind the others, and the one without a name is called by his seat');
  // The first word of the raid has wiped out what the lobby had written, and those outside see that the room has left
  await t.run(1000);
  const e = t.page('e'); await t.run(1000);
  assert.deepEqual(e.view().rooms.map((x) => x.state), o.named ? ['out'] : []);
  for (const p of t.pages.slice(0, 3)) assert.deepEqual(Object.keys(p.lobby.room.peers()[0].presence).sort().filter((k) => 'vhcjdqrimkgxyo'.includes(k)), []);
  e.lobby.enter(t.code); await t.run(5000);
  assert.deepEqual(e.view().note, { what: o.named ? 'out' : 'none' });
});

both('a second walk from the same room; ready is off again, the maker stays the maker, and it is another raid', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(8000);
  assert.deepEqual(states(t.pages), ['raid', 'raid', 'raid']);
  b.home({ how: 'quit' }); await t.run(4000);
  assert.deepEqual([b.view().state, b.view().walk.how, b.view().ready, b.view().step], ['room', 'quit', false, { what: 'ready', who: [] }]);
  assert.deepEqual(b.view().places.map((p) => [p.name, p.state]), [['Np0', 'raid'], ['Np1', 'busy'], ['Np2', 'raid']]);
  b.lobby.ready(true); await t.run(300); assert.deepEqual(b.view().step, { what: 'back', who: ['Np0'] });
  a.home(); await t.run(2500);
  assert.deepEqual([a.view().lead, a.view().step.what, lead([a, b])], [true, 'go', ['Np0', 'Np0']]);
  c.home(); await t.run(2500);
  assert.deepEqual([a.view().step, a.view().places.map((p) => p.state)], [{ what: 'busy', who: ['Np2'] }, ['lead', 'ready', 'busy']]);
  for (const p of t.pages) for (const k of 'plfaew') assert.ok(!(k in p.lobby.room.peers()[0].presence), k + ' of the raid is still there');
  c.lobby.ready(true); await t.run(500);
  assert.equal(a.lobby.go(), true); await t.run(1500);
  assert.equal(sameRaid(t.pages, 1).raid, 2);
  assert.notEqual(a.raids[0].seed, a.raids[1].seed);
});

both('two go on while the third still walks', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(3000);
  a.home(); b.home(); await t.run(2500);
  b.lobby.ready(true); await t.run(500);
  assert.equal(a.lobby.go(), true); await t.run(1500);
  assert.deepEqual([states(t.pages), sameRaid([a, b], 1).seats, c.raids.length], [['raid', 'raid', 'raid'], ['p0', 'p1'], 1]);
  c.home(); await t.run(2500);
  assert.deepEqual(c.view().places.map((p) => p.state).sort(), ['busy', 'raid', 'raid']);
  c.lobby.ready(true); await t.run(8000);
  assert.deepEqual([c.lobby.state, c.raids.length], ['room', 1], 'whoever was not asked does not run after them');
  a.home(); b.home(); await t.run(2500);
  assert.deepEqual(lead(t.pages), Array(3).fill('Np0'));
});

both('another world on one page: nobody starts, and all are told whose it is', async (o) => {
  const t = await together(3, { ...o, page: [{}, {}, { lobby: { hash: (g) => sum(g) + 1 } }] });
  await allReady(t); t.pages[0].lobby.go(); await t.run(2000);
  assert.deepEqual(states(t.pages), ['room', 'room', 'room']);
  assert.deepEqual(t.pages.map((p) => p.view().note), [{ what: 'world', mine: false, who: ['Np2'] }, { what: 'world', mine: false, who: ['Np2'] }, { what: 'world', mine: true, who: [] }]);
  assert.ok(t.pages.every((p) => !p.raids.length));
  const broken = await together(2, { ...o, page: [{}, { lobby: { hash: () => { throw new Error('a test: no such world'); } } }] }), log = console.error;
  console.error = () => {};
  try { await allReady(broken); broken.pages[0].lobby.go(); await broken.run(2000); } finally { console.error = log; }
  assert.deepEqual(broken.pages[0].view().note, { what: 'world', mine: false, who: ['Np1'] });
});

both('a page that does not answer: nobody starts, he is named, and the next signal works', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  await allReady(t);
  c.asleep = true; for (const r of c.rooms) r.cut(true, true);
  a.lobby.go();
  await t.run(4000); assert.deepEqual(steps([a, b]), ['asking', 'asking']);
  await t.run(5000);
  for (const p of [a, b]) assert.deepEqual([p.lobby.state, p.view().note], ['room', { what: 'deaf', mine: false, who: ['Np2'] }]);
  c.asleep = false; for (const r of c.rooms) r.cut(false, true);
  await t.run(3000);
  assert.equal(c.lobby.state, 'room'); assert.equal(a.lobby.go(), true);
  await t.run(1500);
  assert.equal(sameRaid(t.pages).raid, 2, 'every question has a number of its own');
});

both('somebody goes while all are asked', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  await allReady(t);
  a.lobby.go(); c.lobby.end();
  await t.run(1500);
  assert.deepEqual(states([a, b]), ['room', 'room']);
  assert.equal(a.view().note.what, 'deaf');
  a.lobby.go(); await t.run(1500);
  assert.deepEqual(sameRaid([a, b]).seats, ['p0', 'p1']);
});

both('the maker goes between question and signal', async (o) => {
  const t = await together(3, { ...o, page: [{}, {}, { net: { latency: 700 } }] }), [a, b, c] = t.pages;
  await t.run(1500); await allReady(t); await t.run(1500);
  a.lobby.go(); await t.run(500);
  assert.equal(b.view().step.what, 'asking');
  a.lobby.end();
  await t.run(9000);
  assert.deepEqual([states([b, c]), b.raids.length + c.raids.length, lead([b, c])], [['room', 'room'], 0, ['Np1', 'Np1']]);
  b.lobby.ready(true); c.lobby.ready(true); await t.run(2000);
  assert.equal(b.lobby.go(), true); await t.run(4000);
  sameRaid([b, c]);
});

both('the signal gets lost: the raid itself is one', async (o) => {
  for (const [from, wake] of [['p0', 2000], ['p0', 6000], ['p1', 2000]]) {
    const t = await together(3, o), [a, , c] = t.pages, gone = new Set();
    await allReady(t);
    // From the signal on he hears nothing of anybody, and later only of one of them
    c.deaf = (m) => m.k === 'p' && (a.raids.length > 0 || 'x' in JSON.parse(m.j)) && !gone.has(m.peer);
    a.lobby.go(); await t.run(1000 + wake);
    assert.deepEqual([states(t.pages), c.view().step.what], [['raid', 'raid', 'room'], 'asking']);
    gone.add(from); await t.run(1000);
    assert.equal(c.lobby.state, 'raid', 'he hears ' + from + ' walk'); sameRaid(t.pages);
  }
});

both('too late is too late: after a while an answer binds nobody', async (o) => {
  const t = await together(3, o), [a, , c] = t.pages;
  await allReady(t);
  c.deaf = (m) => m.k === 'p' && (a.raids.length > 0 || 'x' in JSON.parse(m.j));
  a.lobby.go(); await t.run(17000);
  assert.deepEqual([c.lobby.state, c.view().note], ['room', { what: 'deaf', mine: false, who: ['Np0'] }]);
  c.deaf = () => false; await t.run(3000);
  assert.deepEqual([c.lobby.state, c.raids.length, c.view().places.map((p) => p.state)], ['room', 0, ['raid', 'raid', 'ready']], 'he sees that the others are out');
});

test('a page that cannot begin just now says so, and the others go without it', async () => {
  let t = await together(3, { page: [{}, { page: { refuse: true } }, {}] }), [a, b, c] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(1500);
  assert.deepEqual([states(t.pages), b.view().note, b.view().ready], [['raid', 'room', 'raid'], { what: 'busy' }, false]);
  assert.deepEqual(b.view().places.filter((p) => p.state === 'raid').length, 2);
  t = await together(2, { page: [{ page: { refuse: true } }, {}] }); [a, b] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(1500);
  assert.deepEqual([a.lobby.state, a.view().note], ['room', { what: 'busy' }]);
  assert.ok(!('x' in a.lobby.room.peers()[0].presence) && !('g' in a.lobby.room.peers()[0].presence), 'and he takes the signal back');
});

test('a destination that is not open to everybody', async () => {
  const t = await together(3, { map: 'cape', page: [{}, { lobby: { open: ['port'] } }, {}] }), [a, b, c] = t.pages;
  await allReady(t);
  assert.deepEqual([a.view().step, b.view().step, a.lobby.go()], [{ what: 'shut', who: ['Np1'] }, { what: 'closed', who: ['Np0'] }, false]);
  assert.deepEqual(c.view().places.map((p) => p.shut), [false, true, false]);
  a.lobby.pick('nowhere'); a.lobby.pick('port'); await t.run(500);
  assert.deepEqual([a.view().step.what, a.view().map, a.lobby.go()], ['go', 'port', true]);
  await t.run(1500); assert.equal(sameRaid(t.pages).map, 'port');
});

// ------------------------------------------------------------------ what nobody can rely on
/** A page that says whatever it likes. */
function liar(t, code, named) {
  const room = makeRoom({ bus: t.wire, clock: t.clock, peer: 'zz', name: named ? roomName(code) : '' });
  return { room, say: (d) => room.presence(d) };
}
const JUNK = [null, undefined, true, false, 0, -1, 1.5, 1e9, 1e300, NaN, '', 'x', 'constructor', '__proto__', '\u202eabc', '😀'.repeat(50), [], [1, 2], [[]], {}, { i: 1 }, { i: 1, h: 'x' }, { p: 'x' }, { p: ['zz', 'p0'] }, { i: 1, m: 'port', s: 5, p: ['p0', 'zz', 'p1'], t: 1 }];

both('nonsense in every key: nobody stumbles, nobody starts, and the others get on without him', async (o) => {
  const t = await together(3, o), z = liar(t, t.code, o.named), honest = { v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', c: t.code, j: 1, d: 0, q: 15, r: 1, i: 0 };
  let j = 5;
  for (const k of ['v', 'h', 'n', 'c', 'm', 's', 'o', 'j', 'd', 'q', 'r', 'mk', 'i', 'g', 'k', 'x', 'y', 'p', 'f', 'l', 'e', 'w', 'a']) for (const v of JUNK) {
    z.say({ m: null, s: null, o: null, mk: null, g: null, k: null, x: null, y: null, p: null, f: null, l: null, e: null, w: null, a: null, ...honest, j: j++, [k]: v });
    await t.run(100);
    for (const p of t.pages) {
      const w = p.view();
      assert.ok(w.places.length <= 4 && w.places.every((x) => typeof x.name === 'string' && [...x.name].length <= 8 && !/[\u202a-\u202e]/.test(x.name)), k + ': ' + JSON.stringify(w.places));
    }
  }
  assert.ok(t.pages.every((p) => p.lobby.state === 'room' && !p.raids.length));
  await z.room.leave();
  for (const p of t.pages) p.lobby.ready(false);
  await t.run(4000);
  assert.equal(new Set(lead(t.pages)).size, 1);
  const maker = t.pages.find((p) => p.view().lead);
  for (const p of t.pages) if (p !== maker) p.lobby.ready(true);
  await t.run(500); assert.equal(maker.lobby.go(), true); await t.run(1500);
  sameRaid(t.pages);
});

both('questions that are none of my business, or make no sense', async (o) => {
  const t = await together(2, o), [a, b] = t.pages, z = liar(t, t.code, o.named), good = { i: 7, m: 'port', s: 99, p: ['zz', 'p0', 'p1'], t: 1 };
  const base = { v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', c: t.code, d: 0, q: 15, r: 1, i: 0 };
  let j = 1; const ask = async (g, more = {}) => { z.say({ ...base, j: j++, g, x: g && g.i, ...more }); await t.run(1400); z.say({ ...base, j: j++, g: null, x: null }); await t.run(1400); };
  b.lobby.ready(true); await t.run(300);
  const before = b.asked;
  await ask(good); assert.equal(b.asked, before, 'he is not the maker');
  // now he claims to be: then his questions count, if they can be answered at all
  base.mk = 5; base.m = 'port'; z.say({ ...base, j: j++ }); await t.run(1000);
  assert.deepEqual(lead([a, b]), ['Z', 'Z']);
  for (const bad of [{ m: 'atlantis' }, { s: 0 }, { s: 2 ** 31 }, { s: 1.5 }, { p: ['zz', 'p0'] }, { p: ['p0', 'p1'] }, { p: ['zz', 'p1', 'p1'] }, { p: ['zz'] }, { p: ['zz', 'p1', 'c', 'd', 'e'] }, { t: 0 }, { i: -1 }, { i: 70000 }, { i: null }]) await ask({ ...good, ...bad });
  assert.equal(b.asked, before);
  await ask(null, { x: 7 }); assert.equal(b.lobby.state, 'room', 'a signal without a question');
  b.lobby.ready(false); await ask(good); assert.equal(b.asked, before, 'I am not ready');
  b.lobby.ready(true); await t.run(300);
  z.say({ ...base, j: j++, g: good }); await t.run(1000);
  assert.equal(b.asked, before + 1); assert.equal(b.lobby.state, 'room', 'answered, but there is no signal');
  z.say({ ...base, j: j++, g: null }); await t.run(200);
  assert.deepEqual([b.lobby.state, b.view().note], ['room', { what: 'off', mine: false, who: [] }], 'taken back');
  z.say({ ...base, j: j++, g: { ...good, i: 8, s: 100 }, x: 6 });
  await t.run(1500); assert.deepEqual([b.lobby.state, b.view().step.what], ['room', 'asking'], 'the signal belongs to another question');
  for (let i = 9; i < 40; i++) { z.say({ ...base, j: j++, g: { ...good, i, s: i }, x: null }); await t.run(100); }
  assert.ok(b.asked - before <= 6, 'nobody makes my page build worlds all the time: ' + (b.asked - before));
});

test('the numbers of the starts go round', async () => {
  const t = await together(2), [a, b] = t.pages;
  a.lobby.seen = 65534; await t.run(500);
  for (const [n, raid] of [63, 0, 1].entries()) {
    b.lobby.ready(true); await t.run(500);
    assert.equal(a.lobby.go(), true); await t.run(1500);
    assert.equal(sameRaid(t.pages, n).raid, raid);
    a.home(); b.home(); await t.run(2000);
  }
});

both('the highest claim there can be does not block a room', async (o) => {
  const t = await together(2, o), [a, b] = t.pages, z = liar(t, t.code, o.named);
  z.say({ v: 'BETA 1/' + PROTOCOL, h: 'abc', c: t.code, j: 1, mk: 9999 }); await t.run(1000);
  assert.deepEqual([a.lobby.self.mk, b.lobby.self.mk], [0, 0]);
  await z.room.leave(); await t.run(4000);
  assert.deepEqual([lead([a, b]), a.lobby.self.mk], [['Np0', 'Np0'], 9999]);
  for (const p of [a, b]) p.lobby.leave();
  await t.run(300); assert.equal(MOST, 4);
});
