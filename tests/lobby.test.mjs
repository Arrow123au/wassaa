// Meeting before a raid together (js/net/lobby.js), on the stand-in for the room and a clock of its own: every page only sees what the others have
// written about themselves, late, unevenly and not all of it.   node --test tests/lobby.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lobby, codeIn, isCode, MOST } from '../js/net/lobby.js';
import { Link } from '../js/net/link.js';
import { joinNamed } from '../js/net/room.js';
import { roomName, PROTOCOL } from '../js/net/codec.js';
import { makeRng } from '../js/core/util.js';
import { makeRoom, memoryBus, handClock } from './fakeroom.mjs';

const MAPS = ['port', 'refinery', 'shipyard', 'cape'], STEP = 100;
/** A world in short: the same question gives the same number on every page. */
const sum = (g) => (Math.imul(g.seed, 31) + Math.imul(MAPS.indexOf(g.map) + 1, 7919) + g.party + (g.near ? 101 : 0) + (g.trial ? 0 : 1009)) >>> 0;
/** The next real raid of somebody on a map: always the same one until he has set out. The first two may begin beside an exit. */
const nextOf = (p, map) => ({ seed: 1 + ([...p.id + map].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 77 + p.outs * 1000003) >>> 2), near: p.outs < 2 });

/** Pages that can meet. named: does the platform allow rooms of their own? shut: how often a page does not get into one all the same. line.loss: of every
 *  single word on its way to every single page. */
function town({ seed = 1, named = true, shut = 0, net = {}, line = { loss: 0 } } = {}) {
  const rand = makeRng(seed), clock = handClock(), wire = memoryBus(), pages = [];
  const page = (id, o = {}) => {
    // deaf(m): what this page does not get to hear; late: a list, while the page is frozen: what comes in waits in it
    // save: the copy that counts; may: what App.readyForRaid would say; yes: what he has agreed to (agree); own: the last question he has answered was his own
    const p = { id, raids: [], rooms: [], deaf: () => false, late: null, asleep: false, every: STEP, next: 0, link: null, refuse: false, asked: 0, save: {}, may: () => true, checks: [], seeds: [], outs: 0, yes: null, ...o.page };
    const known = (room) => { p.rooms.push(room); return room; }, bus = { post: wire.post, on: (f) => wire.on((m) => { if (p.late) p.late.push(() => f(m)); else if (!p.deaf(m) && rand() >= line.loss) f(m); }) };
    p.room = known(makeRoom({ bus, clock, peer: id, rand, net: { latency: 80, jitter: 20, named, ...net, ...o.net } }));
    p.lobby = new Lobby({
      lobby: p.room, now: clock.now, rand, v: 'BETA 1', h: 'abc', name: 'N' + id, maps: MAPS, open: MAPS, d: false,
      join: async (name) => { const got = shut && rand() < shut ? { room: p.room, named: false } : await joinNamed(p.room, name); if (got.named) known(got.room); return got; },
      hash: (g) => { p.asked++; p.own = !!p.lobby.ask; return sum(g); }, start: (go, over) => (p.refuse ? false : walk(p, go, over)),
      seed: (map) => { p.seeds.push(map); return nextOf(p, map); }, sky: (map) => [MAPS.indexOf(map), 3, p.outs & 1], mark: () => p.save,
      may: async (map) => { const { yes } = p; p.checks.push(map); const ok = await p.may(map); if (yes) yes.save = ok ? p.save : 'no'; return ok; }, ...o.lobby,
    });
    p.view = () => p.lobby.view();
    pages.push(p);
    return p;
  };
  /** The raid in its place: the real line (js/net/link.js), and somebody who stands still. */
  const walk = (p, go, over) => {
    const at = clock.now(), link = walker(clock, go), { yes } = p;
    const raid = { ...go, at, to: Infinity, code: p.lobby.code, fair: !!yes && yes.map === go.map && yes.trial === go.trial && yes.lead === p.own && (go.trial || yes.save === p.save) && !p.lobby.self.b };
    p.raids.push(raid); p.link = link; p.yes = null; if (!go.trial) p.outs++;
    p.home = (o = {}) => { if (!p.link) return; link.stop(); p.link = null; raid.to = clock.now(); over({ how: 'out', exit: '渡し舟', t: (clock.now() - at) / 1000, alone: false, line: { rtt: 160, rate: 11, gaps: 0, often: 0, lost: false, secs: 60 }, ...o }); };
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
/** What somebody says who walks in the raid `go` and stands still. */
function walker(clock, go) {
  const me = { x: 100 + go.me * 60, y: 100, face: 0, aim: 0, gait: 'stand', hp: 1, life: 'up', act: '', gun: 0, lamp: 0, laser: false, bleed: false, exit: null }, at = clock.now();
  return new Link({ room: go.room, clock: () => clock.now() / 1000, seats: go.seats, me: go.me, raid: go.raid, size: [8000, 8000], say: (lead) => ({ me, look: {}, name: go.names[go.me], world: lead ? { t: (clock.now() - at) / 1000, foes: [], later: [] } : null }) });
}
/** What somebody does at the sheet: he says yes to what he sees there (the maker by setting off), or takes it back. What he has agreed to is noted: he
 *  may be taken along to this, and to nothing else (walk: fair). */
function agree(p) {
  const { lobby } = p, v = p.view(), was = p.yes;
  if (!v.lead && (v.ready || lobby.test)) return true;           // he has said it already
  p.yes = { map: v.map, trial: v.trial, lead: v.lead, save: p.save };
  const ok = v.lead ? lobby.go() : (lobby.ready(true, v.map, v.trial), !!(lobby.self.r || lobby.test));
  if (!ok) p.yes = was;
  return ok;
}
const refrain = (p) => { p.lobby.ready(false); if (!p.lobby.self.r) p.yes = null; };
/** So many pages in one room, the first of them has made it. real: for a 本番 */
async function together(n, o = {}) {
  const t = town(o), pages = Array.from({ length: n }, (_, i) => t.page('p' + i, o.page?.[i]));
  await t.run(500);
  pages[0].lobby.create(o.map || 'port', !o.real);
  await t.run(1800);
  for (const p of pages.slice(1)) { p.lobby.enter(pages[0].lobby.code); await t.run(1200); }
  await t.run(1000);
  return { ...t, pages, code: pages[0].lobby.code };
}
const states = (pages) => pages.map((p) => p.lobby.state), steps = (pages) => pages.map((p) => p.view().step.what);
const lead = (pages) => pages.map((p) => p.view().maker);
/** The line of one page breaks, and the platform has noticed; or it is back. */
const cut = (t, p, yes) => { for (const r of p.rooms) { r.cut(yes); if (yes) t.wire.post({ room: r.name, peer: p.id, k: 'bye' }); } };
/** Both kinds of platform: with rooms of their own, and with the lobby for everything. */
const both = (name, fn) => { for (const named of [true, false]) test(name + (named ? '' : ' (without rooms of their own)'), () => fn({ named })); };

test('the code is found in whatever is pasted, with an address beside it, and of several it is the last one', () => {
  const say = (code) => 'FOGLINEの部屋で待っている。招待のリンクからゲームを開き、claude.ai にログインする。初めてなら、先に1回出撃する。出撃の画面の「仲間と出撃」で、コード ' + code;
  const url = 'https://claude.ai/public/artifacts/3f2a1c9e-b7de-4a1b-9c3d-a1bcd2ef0099', bare = url.slice(8);
  for (const s of ['K7QM', 'k7qm', 'Ｋ７ＱＭ', ' K7 QM ', 'K-7-Q-M', 'コード：k7qm', 'コード「K7QM」', 'コード K 7 Q M', 'コードは K7QM だよ', say('K7QM'), url + ' ' + say('K7QM'), say('K7QM') + url, say('K7QM') + ' ' + bare, 'K7QM ' + url, 'K7QM ' + bare, bare + ' K7QM', 'コード：K7QM ' + bare,
    say('A2BC') + ' ' + say('K7QM'), 'コード A2BC じゃなくて コード K7QM', 'A2BC → K7QM', 'https://example.com/join?code=B4CD コード K7QM']) assert.equal(codeIn(s), 'K7QM', s);
  for (const s of ['', 'まだ', url, bare, 'K7Q']) assert.ok(!isCode(codeIn(s)), s);
});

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
  assert.deepEqual(b.view().rooms, [{ code, name: 'Na', map: 'cape', trial: true, people: 1, state: 'open' }]);
  assert.deepEqual([a.view().step.what, a.view().lead, a.view().map], ['alone', true, 'cape']);
  b.lobby.enter(code); c.lobby.enter(code);
  assert.equal(b.view().state, 'enter'); assert.equal(b.view().rooms.length, 1, 'while he goes in the list does not say that there is none');
  await t.run(3000);
  for (const p of [a, b, c]) {
    const v = p.view();
    assert.deepEqual(v.places.map((x) => [x.name, x.me, x.lead, x.state]), [['Na', p === a, true, 'lead'], ['Nb', p === b, false, 'busy'], ['Nc', p === c, false, 'busy']]);
    assert.deepEqual([v.maker, v.map, v.code], ['Na', 'cape', code]);
  }
  const d = t.page('d');
  await t.run(1000);
  assert.deepEqual(d.view().rooms, [{ code, name: 'Na', map: 'cape', trial: true, people: 3, state: 'open' }], 'a room has one entry, however many are in it');
  assert.ok(o.named === (a.lobby.room !== a.room), 'the room is one of its own, or the lobby');
});

test('a page that has just opened: the platform answers only after a while', async () => {
  const t = town({ net: { late: 900 } }), [a, b] = ['a', 'b'].map((id) => t.page(id));
  await t.run(500);
  assert.deepEqual([a.view().line, a.view().rooms], ['wait', []], 'no line yet, which is not the same as one that has gone');
  await t.run(700);
  assert.equal(a.view().line, 'ok');
  a.lobby.create('port');
  await t.run(4000);
  assert.deepEqual([a.view().state, a.view().line, b.view().rooms.length], ['room', 'ok', 1]);
  b.lobby.enter(a.lobby.code);
  await t.run(4000);
  assert.deepEqual([a, b].map((p) => [p.view().state, p.view().places.length]), [['room', 2], ['room', 2]]);
  a.room.cut(true);
  await t.run(200); a.lobby.leave(); await t.run(200);
  assert.equal(a.view().line, 'cut', 'and now it has gone');
});

test('whoever the platform does not let in hears that, and not that he should reload the page', async () => {
  const t = town(), a = t.page('a', { net: { deny: true } }), b = t.page('b');
  await t.run(500);
  assert.equal(a.view().line, 'barred');
  b.room.shut('revoked');
  await t.run(500);
  assert.equal(b.view().line, 'dead');
});

test('the platform closes a room of its own for one page: he is back at the list, and can enter again', async () => {
  const { pages: [a, b, c], run, code } = await together(3);
  b.lobby.room.shut('limit_reached');
  await run(400);
  assert.deepEqual([b.view().state, b.view().note, b.view().line], ['list', { what: 'line' }, 'ok']);
  assert.equal(a.view().places.length, 2);
  b.lobby.enter(code);
  await run(3000);
  assert.deepEqual([a, b, c].map((p) => p.view().places.length), [3, 3, 3]);
});

test('… and during a walk he plays on, and hears of it afterwards', async () => {
  const { pages, run } = await together(2), [a, b] = pages;
  b.lobby.ready(true); await run(600); a.lobby.go(); await run(3000);
  assert.deepEqual(states(pages), ['raid', 'raid']);
  b.lobby.room.shut('upstream_error');
  await run(3000);
  assert.equal(b.lobby.state, 'raid');
  b.home(); await run(500);
  assert.deepEqual([b.view().state, b.view().note], ['list', { what: 'line' }]);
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

test('a room of their own that only this page does not get into: he is told so, and does not sit beside the maker’s entry in the lobby', async () => {
  const t = town(), [a, b, c] = ['a', 'b', 'c'].map((id) => t.page(id, id === 'b' ? { lobby: { join: async (name) => (b.shut ? { room: b.room, named: false } : joinNamed(b.room, name)) }, page: { shut: true } } : {}));
  await t.run(500); a.lobby.create('port'); await t.run(1800);
  b.lobby.enter(a.lobby.code); c.lobby.enter(a.lobby.code); await t.run(2000);
  assert.deepEqual([b.view().state, b.view().note], ['list', { what: 'line' }]);
  b.shut = false; b.lobby.enter(a.lobby.code); await t.run(2000);
  assert.deepEqual([a, b, c].map((p) => p.view().places.length), [3, 3, 3], 'the next attempt works');
  // the other way round: only the maker was refused. Then his room is the lobby, and the others come to him there
  const u = town(), [d, e] = ['d', 'e'].map((id) => u.page(id, id === 'd' ? { net: { named: false } } : {}));
  await u.run(500); d.lobby.create('port'); await u.run(1800); e.lobby.enter(d.lobby.code); await u.run(2000);
  assert.deepEqual([lead([d, e]), d.view().places.length, e.lobby.room === e.room], [['Nd', 'Nd'], 2, true]);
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

test('however soon somebody comes after the maker, both see the same list, the maker in front', async () => {
  for (let ms = 0; ms <= 2000; ms += 100) {
    const t = town({ seed: ms + 1 }), b = t.page('a'), a = t.page('b');                                                    // the later one has the smaller label
    await t.run(300); a.lobby.create('port'); while (a.lobby.state !== 'room') await t.run(STEP);
    await t.run(ms); b.lobby.enter(a.lobby.code); await t.run(3000);
    for (const p of [a, b]) assert.deepEqual(p.view().places.map((x) => x.name), ['Nb', 'Na'], ms + ' ms, on the page of ' + p.id);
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

both('why he is back from a crossing that was called off is worth more than who has the say now', async (o) => {
  const t = await together(3, o), [a, b] = t.pages;
  cut(t, a, true); await t.run(4000); b.lobby.note = { what: 'shore' }; cut(t, a, false); await t.run(3000);
  assert.deepEqual([lead([b])[0], b.view().note], ['Np0', { what: 'shore' }]);
});

both('a maker whose line was cut comes back: he has made the room, and the role is his again; whoever had it meanwhile is told', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  cut(t, a, true);
  await t.run(4000);
  assert.deepEqual([a.view().line, a.view().step.what, ...lead([b, c])], ['cut', 'line', 'Np1', 'Np1']);
  cut(t, a, false);
  await t.run(3000);
  assert.deepEqual([...lead(t.pages), a.view().line, t.pages.map((p) => p.lobby.self.mk)], ['Np0', 'Np0', 'Np0', 'ok', [3, 0, 0]]);
  assert.deepEqual(t.pages.map((p) => p.view().note), [null, { what: 'role', mine: false, who: ['Np0'] }, null]);
  assert.equal(t.pages.map((p) => p.view().places.length).join(), '3,3,3');
  // What the other one has chosen meanwhile stays, and a room that somebody has only inherited does not come back to him
  await t.run(8000); cut(t, a, true); await t.run(4000);
  b.lobby.pick('cape'); await t.run(300);
  cut(t, a, false); await t.run(3000);
  assert.deepEqual([lead(t.pages), t.pages.map((p) => p.view().map)], [Array(3).fill('Np0'), Array(3).fill('cape')]);
  a.lobby.end(); await t.run(3000); assert.deepEqual(lead([b, c]), ['Np1', 'Np1']);
  cut(t, b, true); await t.run(4000); cut(t, b, false); await t.run(3000);
  assert.deepEqual([lead([b, c]), b.view().note], [['Np2', 'Np2'], { what: 'role', mine: false, who: ['Np2'] }]);
});

both('a line that breaks again and again: the role does not go to and fro all the time', async (o) => {
  const t = await together(3, o), [a, b] = t.pages, had = [];
  for (let i = 0; i < 6; i++) {
    cut(t, a, true); await t.run(3000); cut(t, a, false); await t.run(1500);
    had.push(lead([a, b]).join());
  }
  assert.ok(had.filter((x, i) => i && x !== had[i - 1]).length <= 1, had.join(' '));
  await t.run(3000); assert.equal(new Set(lead(t.pages)).size, 1);
});

both('a maker who comes back while the others are being asked, or walk, leaves them alone', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  cut(t, a, true); await t.run(4000);
  c.lobby.ready(true); await t.run(500);
  assert.equal(b.lobby.go(), true);
  cut(t, a, false); await t.run(1500);
  assert.deepEqual([states(t.pages), sameRaid([b, c]).seats, a.raids.length], [['room', 'raid', 'raid'], ['p1', 'p2'], 0]);
  await t.run(4000);
  a.lobby.ready(true); await t.run(300);
  assert.deepEqual([a.view().step, a.view().lead], [{ what: 'back', who: ['Np1'] }, false]);
  b.home(); c.home(); await t.run(3000);
  assert.deepEqual(lead(t.pages), Array(3).fill('Np1'));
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
  assert.deepEqual([lead([a, b]), b.view().note], [['Np0', 'Np0'], { what: 'role', mine: false, who: ['Np0'] }], 'b had taken over meanwhile, and hears that he has not got the role any more');
});

// ------------------------------------------------------------------ the start
/** Everybody has started the same raid, each in a seat of his own. */
function sameRaid(pages, n = 0) {
  const all = pages.map((p) => p.raids[n]), [first] = all;
  for (const [i, r] of all.entries()) {
    assert.ok(r, pages[i].id + ' has not started');
    for (const k of ['map', 'seed', 'near', 'raid', 'seats', 'names', 'trial']) assert.deepEqual(r[k], first[k], k);
    assert.equal(r.seats[r.me], pages[i].id);
    assert.ok(r.room === pages[i].lobby.room && Number.isInteger(r.seed) && r.seed > 0 && r.seed < 2 ** 32 && r.raid >= 0 && r.raid < 64 && typeof r.trial === 'boolean' && typeof r.near === 'boolean' && !(r.trial && r.near));
  }
  assert.equal(new Set(all.map((r) => r.me)).size, all.length);
  return first;
}
const allReady = (t, pages = t.pages) => { for (const p of pages.slice(1)) p.lobby.ready(true); return t.run(500); };

both('everybody is ready, the maker gives the signal, and all start the same raid', async (o) => {
  const t = await together(3, { ...o, map: 'cape', page: [{ lobby: { d: true } }, {}, { lobby: { name: '' } }] }), [a, b] = t.pages;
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
  for (const p of t.pages.slice(0, 3)) assert.deepEqual(Object.keys(p.lobby.room.peers()[0].presence).sort().filter((k) => 'vhcjdqrimktubgxyo'.includes(k)), []);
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

both('whoever does not say that he is ready holds up nobody for ever', async (o) => {
  const t = await together(4, o), [a, b, c, d] = t.pages;
  await t.run(15000);
  assert.deepEqual([a.view().step.what, a.lobby.go()], ['busy', false], 'nobody is ready: there is nobody to go with');
  b.lobby.ready(true); await t.run(500);
  assert.deepEqual([a.view().step.what, a.lobby.go()], ['busy', false], 'some of them have not been here for long');
  c.lobby.ready(true); await t.run(300); c.lobby.ready(false); await t.run(8000);
  assert.deepEqual([a.view().step, b.view().step.what], [{ what: 'busy', who: ['Np2'] }, 'busy'], 'one who has only just changed his mind is waited for');
  await t.run(14000);
  assert.deepEqual([a.view().step, b.view().step.what], [{ what: 'rest', who: ['Np2', 'Np3'] }, 'busy']);
  assert.equal(a.lobby.go(), true); await t.run(3000);
  assert.deepEqual([states(t.pages), sameRaid([a, b]).seats], [['raid', 'raid', 'room', 'room'], ['p0', 'p1']]);
  assert.deepEqual([c.view().step.what, c.view().places.map((p) => p.state)], ['ready', ['raid', 'raid', 'busy', 'busy']]);
  a.home(); b.home(); await t.run(3000);
  b.lobby.ready(true); await t.run(500);
  assert.equal(a.view().step.what, 'rest', 'they have had their time');
  d.lobby.ready(true); await t.run(500); assert.deepEqual(a.view().step, { what: 'rest', who: ['Np2'] });
  assert.equal(a.lobby.go(), true); await t.run(1500);
  assert.deepEqual(states(t.pages), ['raid', 'raid', 'room', 'raid']);
});

test('… and a destination that is closed only to him neither', async () => {
  const t = await together(3, { map: 'cape', page: [{}, {}, { lobby: { open: ['port'] } }] }), [a, b] = t.pages;
  b.lobby.ready(true); await t.run(21000);
  assert.deepEqual(a.view().step, { what: 'rest', who: ['Np2'] });
  assert.equal(a.lobby.go(), true); await t.run(1500);
  assert.deepEqual(states(t.pages), ['raid', 'raid', 'room']);
});

both('two go on while the third still walks', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(3000);
  a.home(); b.home(); await t.run(2500);
  b.lobby.ready(true); await t.run(500);
  assert.deepEqual(a.view().step, { what: 'go', who: ['Np2'] }, 'they may go, and he who gives the word hears who is not back yet');
  assert.equal(a.lobby.go(), true); await t.run(1500);
  assert.deepEqual([states(t.pages), sameRaid([a, b], 1).seats, c.raids.length], [['raid', 'raid', 'raid'], ['p0', 'p1'], 1]);
  c.home(); await t.run(2500);
  assert.deepEqual(c.view().places.map((p) => p.state).sort(), ['busy', 'raid', 'raid']);
  c.lobby.ready(true); await t.run(8000);
  assert.deepEqual([c.lobby.state, c.raids.length], ['room', 1], 'whoever was not asked does not run after them');
  a.home(); b.home(); await t.run(2500);
  assert.deepEqual(lead(t.pages), Array(3).fill('Np0'));
  b.lobby.ready(true); c.lobby.ready(true); await t.run(500); assert.deepEqual(a.view().step, { what: 'go', who: [] }, 'now all of them are here');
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

both('a page that cannot begin just now says so when it is asked: nobody starts, and all hear whose it is', async (o) => {
  for (const who of [0, 2]) {
    const page = [{}, {}, {}]; page[who] = { lobby: { hash: () => null } };
    const t = await together(3, { ...o, page });
    await allReady(t); t.pages[0].lobby.go(); await t.run(2000);
    assert.deepEqual(states(t.pages), ['room', 'room', 'room']);
    assert.deepEqual(t.pages.map((p, i) => p.view().note), t.pages.map((p, i) => ({ what: 'busy', mine: i === who, who: i === who ? [] : ['Np' + who] })));
    assert.ok(t.pages.every((p) => !p.raids.length));
  }
});

both('a start that came to nothing: the maker is not taken to be ready by that, whoever has the say next', async (o) => {
  const t = await together(3, { ...o, page: [{}, {}, { lobby: { hash: (g) => sum(g) + 1 } }] }), [a, b, c] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(2000);
  assert.deepEqual([a.view().note.what, a.lobby.self.r, b.view().ready], ['world', 0, true]);
  a.lobby.mine = false; b.lobby.self.mk = 9; c.lobby.leave(); await t.run(2000);
  assert.deepEqual([b.view().lead, b.view().step], [true, { what: 'busy', who: ['Np0'] }]);
});

both('one question after the other that comes to nothing: whoever is asked is let go', async (o) => {
  const t = await together(2, o), [a, b] = t.pages, z = liar(t, t.code, o.named);
  a.lobby.mine = false; b.lobby.ready(true); await t.run(300);
  const base = { v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', c: t.code, d: 0, q: 15, r: 1, mk: 5, m: 'port' }, asked = [];
  z.say({ ...base, j: 1, i: 0 }); await t.run(1000);
  for (let i = 1; i < 40; i++) {
    z.say({ ...base, j: i, i, g: { i, m: 'port', s: i, p: ['zz', 'p1'], t: 1 } }); await t.run(1500);
    asked.push(b.view().step.what);
    if (i === 2) { b.lobby.leave(); assert.equal(b.view().state, 'list', 'he can go at any time'); b.lobby.enter(t.code); await t.run(2500); b.lobby.ready(true); await t.run(300); }
  }
  assert.deepEqual([b.view().ready, b.lobby.state, b.raids.length], [false, 'room', 0]);
  assert.ok(asked.filter((x) => x === 'asking').length <= 6, asked.join(' '));
});

test('the maker gives the signal first and begins a moment later: the others are not behind him', async () => {
  const t = await together(3), at = new Map();
  await allReady(t);
  t.pages[0].lobby.go();
  await t.run(1500, (now) => { for (const p of t.pages) if (p.raids.length && !at.has(p.id)) at.set(p.id, now); });
  const l = t.pages.map((p) => at.get(p.id));
  assert.ok(Math.max(...l) - Math.min(...l) <= 200, l.map((x) => x - l[0]).join(' '));
});

test('the platform is there but takes no word of this page: he hears that, and does not wait in a room that nobody can see', async () => {
  const t = town(), a = t.page('a'), { presence } = a.room, no = async () => { throw Object.assign(new Error('no'), { code: 'not_permitted' }); };
  await t.run(500);
  // in the room itself: that the lobby still hears him is no help to those who are in there
  a.lobby.create('port'); await t.run(8000, () => { for (const r of a.rooms) if (r !== a.room) r.presence = no; });
  assert.deepEqual([a.view().state, a.view().note], ['list', { what: 'line' }]);
  a.room.presence = no; a.lobby.create('port'); await t.run(8000, () => { for (const r of a.rooms) r.presence = no; });
  assert.deepEqual([a.view().state, a.view().note], ['list', { what: 'line' }]);
  a.room.presence = presence; a.lobby.create('port'); await t.run(8000);
  assert.deepEqual([a.view().state, a.view().note], ['room', null]);
});

test('no line since the sheet was opened: after a while that is said', async () => {
  const t = town({ net: { late: 60000 } }), a = t.page('a');
  await t.run(15000); assert.equal(a.view().line, 'wait');
  await t.run(6000); assert.equal(a.view().line, 'never');
  await t.run(45000); assert.equal(a.view().line, 'ok', 'and if it comes after all, all is well');
});

test('「もう出撃した」 stands there until one can go in', async () => {
  const t = await together(2), [a, b] = t.pages, e = t.page('e');
  b.lobby.ready(true); await t.run(500); a.lobby.go(); await t.run(3000);
  e.lobby.enter(t.code); await t.run(6000);
  assert.deepEqual([e.view().note, e.view().rooms.map((r) => r.state)], [{ what: 'out' }, ['out']]);
  a.home(); b.home(); await t.run(3000);
  assert.deepEqual([e.view().note, e.view().rooms.map((r) => r.state)], [null, ['open']]);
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
    c.deaf = (m) => m.k === 'p' && (t.pages.some((p) => p.raids.length) || 'x' in JSON.parse(m.j)) && !gone.has(m.peer);
    a.lobby.go(); await t.run(1000 + wake);
    assert.deepEqual([states(t.pages), c.view().step.what], [['raid', 'raid', 'room'], 'asking']);
    gone.add(from); await t.run(1000);
    assert.equal(c.lobby.state, 'raid', 'he hears ' + from + ' walk'); sameRaid(t.pages);
  }
});

both('too late is too late: after a while an answer binds nobody', async (o) => {
  const t = await together(3, o), [a, , c] = t.pages;
  await allReady(t);
  c.deaf = (m) => m.k === 'p' && (t.pages.some((p) => p.raids.length) || 'x' in JSON.parse(m.j));
  a.lobby.go(); await t.run(17000);
  assert.deepEqual([c.lobby.state, c.view().note], ['room', { what: 'deaf', mine: false, who: ['Np0'] }]);
  c.deaf = () => false; await t.run(3000);
  assert.deepEqual([c.lobby.state, c.raids.length, c.view().places.map((p) => p.state)], ['room', 0, ['raid', 'raid', 'ready']], 'he sees that the others are out');
});

test('a page that cannot begin just now says so, and the others go without it', async () => {
  let t = await together(3, { page: [{}, { page: { refuse: true } }, {}] }), [a, b] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(1500);
  assert.deepEqual([states(t.pages), b.view().note, b.view().ready], [['raid', 'room', 'raid'], { what: 'busy' }, false]);
  assert.deepEqual(b.view().places.filter((p) => p.state === 'raid').length, 2);
  t = await together(2, { page: [{ page: { refuse: true } }, {}] }); [a, b] = t.pages;
  await allReady(t); a.lobby.go(); await t.run(1500);
  assert.deepEqual([a.lobby.state, a.view().note], ['room', { what: 'busy' }]);
  assert.ok(!('x' in a.lobby.room.peers()[0].presence) && !('g' in a.lobby.room.peers()[0].presence), 'and he takes the signal back');
  a.lobby.pick(a.view().map); assert.equal(a.view().note?.what, 'busy'); a.lobby.pick('cape'); assert.equal(a.view().note, null, 'it says nothing about another destination');
});

test('a destination that is not open to everybody', async () => {
  const t = await together(3, { map: 'cape', page: [{}, { lobby: { open: ['port'] } }, {}] }), [a, b, c] = t.pages;
  await allReady(t);
  assert.deepEqual([a.view().step, b.view().step, a.lobby.go()], [{ what: 'shut', who: ['Np1'] }, { what: 'closed', who: ['Np0'] }, false]);
  assert.deepEqual(c.view().places.map((p) => p.shut), [false, true, false]);
  a.lobby.pick('nowhere'); a.lobby.pick('port'); await t.run(500);
  assert.deepEqual([a.view().step.what, a.view().map, a.lobby.go()], ['busy', 'port', false], '"ready" was said to the other one');
  await allReady(t); assert.deepEqual([a.view().step.what, a.lobby.go()], ['go', true]);
  await t.run(1500); assert.equal(sameRaid(t.pages).map, 'port');
});

// ------------------------------------------------------------------ for real, or only to look around
both('the maker says where to and whether it is for real: everybody sees it, whoever has the say after him keeps it, nobody else chooses', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages, e = t.page('e'), shown = (l = t.pages.slice(0, 3)) => l.map((p) => [p.view().map, p.view().trial].join());
  await t.run(500);
  assert.deepEqual([shown(), e.view().rooms[0].trial], [Array(3).fill('port,true'), true], 'nothing is at stake unless he says so');
  a.lobby.pick('port', false); await t.run(500);
  assert.deepEqual([shown(), e.view().rooms[0].trial], [Array(3).fill('port,false'), false], 'whoever looks for a room sees it as well');
  b.lobby.pick('cape', true); await t.run(500); assert.deepEqual(shown(), Array(3).fill('port,false'));
  a.lobby.pick('cape'); await t.run(500); assert.deepEqual(shown(), Array(3).fill('cape,false'), 'another map is no other mode');
  a.lobby.end(); await t.run(3000);
  assert.deepEqual([lead([b, c]), shown([b, c])], [['Np1', 'Np1'], Array(2).fill('cape,false')]);
});

both('"ready" was said to this map and this mode: a change of either takes it back, for the maker at once', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  for (const [map, trial] of [['cape', true], ['cape', false], ['refinery', false], ['port', true]]) {
    const was = { map: a.view().map, trial: a.view().trial };
    await allReady(t); assert.equal(a.view().step.what, 'go');
    a.lobby.pick(was.map, was.trial); assert.equal(a.view().step.what, 'go', 'the same once more is no change');
    a.lobby.pick(map, trial);
    assert.deepEqual([a.view().step.what, a.lobby.go()], ['busy', false], 'and not only when they have heard of it');
    await t.run(500);
    assert.deepEqual([b, c].map((p) => [p.view().ready, p.view().step.what, p.view().note]), Array(2).fill([false, 'ready', { what: 'turn', ...was }]));
    // everybody gets his time once more before the others may go without him
    c.lobby.ready(true); await t.run(15000); assert.equal(a.view().step.what, 'busy'); c.lobby.ready(false);
  }
  assert.ok(t.pages.every((p) => !p.raids.length));
  // and once the others are being asked, it stays what they are being asked for
  await allReady(t); assert.ok(a.lobby.go()); a.lobby.pick('cape', false);
  assert.deepEqual([a.view().map, a.view().trial, a.view().step.what], ['port', true, 'asking']);
  await t.run(3000); assert.equal(sameRaid(t.pages).map, 'port');
});

both('what he says to the old one does not count for the new one, however late he hears of it', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages;
  b.deaf = (m) => m.k === 'p' && m.peer === 'p0';
  a.lobby.pick('port', false); await t.run(500); b.lobby.ready(true); c.lobby.ready(true); await t.run(2000);
  assert.deepEqual([b.view().trial, b.view().ready, b.checks.length], [true, true, 0], 'he still sees a 試し歩き');
  assert.deepEqual([a.view().step, a.view().places.map((p) => p.state), a.lobby.go()], [{ what: 'busy', who: ['Np1'] }, ['lead', 'busy', 'ready'], false]);
  b.deaf = () => false; await t.run(2500);
  assert.deepEqual([b.view().ready, b.view().note], [false, { what: 'turn', map: 'port', trial: true }]);
});

test('he says it to what stands on his screen: if that has changed since it was drawn, he has not said it', async () => {
  const t = await together(2), [a, b] = t.pages, v = b.view();
  a.lobby.pick('port', false); await t.run(300);
  b.lobby.ready(true, v.map, v.trial); await t.run(300);
  assert.deepEqual([b.view().ready, b.checks.length, b.view().note], [false, 0, { what: 'turn', map: 'port', trial: true }]);
  b.lobby.ready(true, 'port', false); await t.run(300);
  assert.deepEqual([b.view().ready, b.checks, b.view().note], [true, ['port'], null]);
});

both('a word that is ready for something else, or for nothing, is not ready', async (o) => {
  for (const real of [false, true]) {
    const t = await together(1, { ...o, real }), [a] = t.pages, z = liar(t, t.code, o.named), good = { r: real ? 2 : 1, m: 'port' }; let j = 0;
    const state = async (d) => { z.say({ ...HONEST, c: t.code, r: null, m: null, ...d, j: j += 0.5 }); await t.run(300); return a.view().places.map((p) => p.state).join(); };
    assert.equal(await state(good), 'lead,ready');
    for (const bad of [{ r: real ? 1 : 2 }, { r: 3 }, { r: true }, { r: '2' }, { r: 0 }, { m: 'cape' }, { m: null }, { m: 'atlantis' }]) assert.equal(await state({ ...good, ...bad }), 'lead,busy', JSON.stringify(bad));
  }
});

both('for real it is the next raid of the maker: nobody asks for it before the start, and it is not rolled again', async (o) => {
  const t = await together(3, { ...o, real: true, map: 'cape' }), [a, , c] = t.pages, next = nextOf(a, 'cape'), { hash } = c.lobby; let first = null;
  await allReady(t); await t.run(2000);
  assert.deepEqual([t.pages.map((p) => p.checks.join()), t.pages.map((p) => p.seeds.length)], [['', 'cape', 'cape'], [0, 0, 0]]);
  c.lobby.hash = (g) => { first = g; return null; }; a.lobby.go(); await t.run(2000);
  assert.deepEqual([states(t.pages), first], [['room', 'room', 'room'], { map: 'cape', seed: next.seed, near: true, trial: false, party: 3, pays: false }]);
  c.lobby.hash = hash; await allReady(t); a.lobby.go(); await t.run(2000);
  const { map, seed, near, trial } = sameRaid(t.pages);
  assert.deepEqual([{ map, seed, near, trial }, a.seeds, a.checks], [{ map: 'cape', ...next, trial: false }, ['cape', 'cape'], ['cape', 'cape']], 'the same one again');
  for (const p of t.pages) assert.deepEqual(Object.keys(p.lobby.room.peers()[0].presence).filter((k) => 'mktubgxyi'.includes(k)), [], 'the first word of the raid wipes out this, too');
  for (let n = 1; n < 3; n++) {
    for (const p of t.pages) p.home(); await t.run(3000); await allReady(t); a.lobby.go(); await t.run(2000);
    assert.deepEqual([sameRaid(t.pages, n).seed !== a.raids[n - 1].seed, a.raids[n].near], [true, n < 2], 'when he has set out it is another one');
  }
  // half of them have all 32 bits (nextRaidSeed)
  a.lobby.seed = () => ({ seed: 2 ** 32 - 1, near: false }); for (const p of t.pages) p.home(); await t.run(3000); await allReady(t); a.lobby.go(); await t.run(2000);
  assert.equal(sameRaid(t.pages, 3).seed, 2 ** 32 - 1);
});

both('a 試し歩き is not the next real raid of anybody, and nobody has to answer anything for it', async (o) => {
  const t = await together(3, o), [a] = t.pages; await allReady(t); a.lobby.go(); await t.run(1500);
  assert.deepEqual([sameRaid(t.pages).trial, a.raids[0].seed !== nextOf(a, 'port').seed, t.pages.map((p) => p.checks.length + p.seeds.length)], [true, true, [0, 0, 0]]);
});

both('a crossing (js/raid/atoll.js): never a 試し歩き, and everybody knows whose card it is', async (o) => {
  const MAPS5 = [...MAPS, 'atoll'], five = { lobby: { maps: MAPS5, real: ['atoll'], open: MAPS5 } }, hashed = [];
  const page = (n, first = {}) => Array.from({ length: n }, (_, i) => ({ lobby: { ...five.lobby, hash: (g) => { (hashed[i] ||= []).push(g); return sum({ ...g, map: 'port' }); }, ...(i ? {} : first) } }));
  // Asked for a trial there he gets a room for another map; the choice of the atoll needs 本番, and back to the trial he does not come with it
  let t = await together(2, { ...o, map: 'atoll', page: page(2) }), [a, b] = t.pages;
  assert.deepEqual([a.view().map, a.view().trial], ['port', true]);
  a.lobby.pick('atoll'); await t.run(800); assert.deepEqual([a.view().map, b.view().map], ['port', 'port']);
  a.lobby.pick('port', false); a.lobby.pick('atoll'); await t.run(800); assert.deepEqual([a, b].map((p) => [p.view().map, p.view().trial]), [['atoll', false], ['atoll', false]]);
  a.lobby.pick('atoll', true); await t.run(800); assert.deepEqual([a, b].map((p) => [p.view().map, p.view().trial]), [['atoll', false], ['atoll', false]]);
  const asked = []; for (const p of t.pages) { const { may } = p.lobby; p.lobby.may = (map, lead) => { asked.push([p.id, map, lead]); return may(map); }; }
  await allReady(t); a.lobby.go(); await t.run(2000);
  assert.deepEqual(asked, [['p1', 'atoll', false], ['p0', 'atoll', true]], 'the one who gives the signal is asked as such');
  const [mine, his] = t.pages.map((p) => p.raids[0]); assert.deepEqual(hashed.map((l) => l.at(-1).pays), [true, false]);
  assert.deepEqual([mine.map, mine.trial, his.map, his.trial, mine.payer, his.payer, mine.seats], ['atoll', false, 'atoll', false, mine.me, mine.me, his.seats]); assert.notEqual(his.me, his.payer);
  // Somebody who has not been there long enough does not lose it from his list, and no page can be talked into a trial there
  const said = a.lobby.read({ v: a.lobby.v, h: 'abc', m: 'atoll', t: 1, g: { i: 1, m: 'atoll', s: 5, t: 1, p: ['x', 'y'] } }); assert.deepEqual([said.m, said.g], ['', null]);
  assert.deepEqual([{ r: 1 }, { r: 2 }, { r: 2, t: 1 }].map((o) => a.lobby.read({ v: a.lobby.v, h: 'abc', m: 'atoll', ...o }).m), ['', 'atoll', ''], 'and a guest who is ready for it says so by that');
  const real = a.lobby.read({ v: a.lobby.v, h: 'abc', m: 'atoll', t: 0, g: { i: 1, m: 'atoll', s: 5, t: 0, p: ['x', 'y'] } }); assert.deepEqual([real.m, real.g?.m], ['atoll', 'atoll']);
});

test('no next raid, or one that cannot be: nobody is asked, and the maker is told', async () => {
  const t = await together(2, { real: true }), [a, b] = t.pages, log = console.error; console.error = () => {};
  try {
    for (const seed of [() => null, () => ({}), () => ({ seed: 0 }), () => ({ seed: 2 ** 32 }), () => ({ seed: 1.5 }), () => { throw new Error('a test'); }]) {
      a.lobby.seed = seed; b.lobby.ready(true); await t.run(500); a.lobby.go(); await t.run(1000);
      assert.deepEqual([a.view().note, b.asked, states(t.pages)], [{ what: 'busy' }, 0, ['room', 'room']]);
    }
  } finally { console.error = log; }
});

/** An answer that comes when the test says so. */
const later = () => { let say; const till = new Promise((r) => { say = r; }); return { till, say }; };

both('for real his own page asks him first: no, yes, or only after a while, and he cannot press twice', async (o) => {
  const t = await together(2, { ...o, real: true }), [a, b] = t.pages, log = console.error; let q = later();
  b.may = () => q.till; b.lobby.ready(true); b.lobby.ready(true); await t.run(3000);
  assert.deepEqual([b.checks.length, b.view().ready, b.view().step.what, a.view().step.what], [1, false, 'check', 'busy']);
  q.say(false); await t.run(500); assert.deepEqual([b.view().ready, b.view().step.what, b.view().note], [false, 'ready', null]);
  console.error = () => {};
  try { for (const no of [() => 1, () => undefined, () => { throw new Error('a test'); }, async () => { throw new Error('a test'); }]) { b.may = no; b.lobby.ready(true); await t.run(300); assert.deepEqual([b.view().ready, b.view().step.what, b.view().note], [false, 'ready', { what: 'busy' }], 'only a yes is a yes, and where he has not said no himself he is told'); } } finally { console.error = log; }
  q = later(); b.may = () => q.till; b.lobby.ready(true); await t.run(500); q.say(true); await t.run(500);
  assert.deepEqual([b.view().ready, a.view().step.what], [true, 'go']);
  // the maker, when he wants to set off: until he has answered nobody else is asked anything
  q = later(); a.may = () => q.till; assert.deepEqual([a.lobby.go(), a.lobby.go()], [true, false]); await t.run(2000);
  assert.deepEqual([a.checks.length, a.view().step.what, b.asked, b.view().step.what], [1, 'check', 0, 'signal']);
  q.say(false); await t.run(1500); assert.deepEqual([b.asked, a.view().step.what, states(t.pages)], [0, 'go', ['room', 'room']]);
  q = later(); a.lobby.go(); await t.run(300); q.say(true); await t.run(1500); assert.equal(sameRaid(t.pages).trial, false);
});

both('his yes is for nothing if something has changed before it comes', async (o) => {
  const other = (t) => liar(t, t.code, o.named).say({ ...HONEST, c: t.code, j: 1, mk: 9999, m: 'port', t: 0 });
  for (const what of [(t, a) => a.lobby.pick('cape'), (t, a) => a.lobby.pick('port', true), async (t, a) => { a.lobby.pick('cape'); await t.run(400); a.lobby.pick('port'); }, (t, a, b) => b.lobby.ready(false), (t, a, b) => b.lobby.leave(), (t, a, b) => { b.lobby.aside(true); b.lobby.aside(false); }, other]) {
    const t = await together(3, { ...o, real: true }), [a, b] = t.pages, q = later(); b.may = () => q.till;
    b.lobby.ready(true); await t.run(300); await what(t, a, b); await t.run(500); q.say(true); await t.run(200);
    assert.deepEqual([b.lobby.self.r, b.lobby.test], [0, null], String(what));
  }
  for (const what of [(a) => a.lobby.pick('cape'), (a) => a.lobby.pick('port', true), (a, b) => b.lobby.ready(false), (a, b) => b.lobby.leave(), (a) => a.lobby.aside(true), (a) => a.lobby.leave()]) {
    const t = await together(2, { ...o, real: true }), [a, b] = t.pages, q = later(); a.may = () => q.till;
    await allReady(t); assert.equal(a.lobby.go(), true); await t.run(300); what(a, b); await t.run(400); q.say(true); await t.run(1500);
    assert.deepEqual([b.asked, a.seeds.length, a.raids.length + b.raids.length, a.lobby.test, a.lobby.ask], [0, 0, 0, null, null], String(what));
  }
});

both('his yes was one with this save: another one takes it back, but only where there is something to lose', async (o) => {
  const t = await together(3, { ...o, real: true }), [a, b] = t.pages, hears = { what: 'save' };
  await allReady(t); b.save = {}; await t.run(500);
  assert.deepEqual([b.view().ready, b.view().note, a.view().step], [false, hears, { what: 'busy', who: ['Np1'] }]);
  b.save = null; b.lobby.ready(true); await t.run(500); assert.deepEqual([b.view().ready, b.view().note], [false, hears], 'first he has to choose one');
  b.save = {}; b.lobby.ready(true); await t.run(500); assert.deepEqual([b.view().ready, b.view().note, a.view().step.what], [true, null, 'go']);
  a.lobby.pick('port', true); await t.run(300); await allReady(t); for (const p of t.pages) p.save = {}; await t.run(500);
  assert.deepEqual([a.view().step.what, a.lobby.go()], ['go', true]); a.save = null; await t.run(1500); sameRaid(t.pages);
});

both('… also while all are being asked, and when the signal is already on its way', async (o) => {
  for (const who of [0, 1]) {                                     // the maker; one of the others. The third one takes his time over the answer
    const t = await together(3, { ...o, real: true }), p = t.pages[who], [a, b, c] = t.pages; await allReady(t);
    c.deaf = (m) => m.k === 'p' && m.peer === 'p0'; a.lobby.go(); await t.run(700); assert.equal(b.view().step.what, 'asking');
    p.save = {}; await t.run(700); c.deaf = () => false; await t.run(3000);
    assert.deepEqual([t.pages.map((x) => x.raids.length), p.view().note, p.view().ready, t.pages[1 - who].view().note], [[0, 0, 0], { what: 'save' }, false, { what: 'busy', mine: false, who: ['Np' + who] }]);
    await allReady(t); a.lobby.go(); await t.run(1500); assert.equal(sameRaid(t.pages).trial, false);
  }
  // he has answered, everybody else has gone, and then he hears the signal with another save
  const t = await together(3, { ...o, real: true }), [a, b, c] = t.pages; await allReady(t);
  c.deaf = (m) => m.k === 'p' && (t.pages.some((p) => p.raids.length) || 'x' in JSON.parse(m.j)); a.lobby.go(); await t.run(1000);
  assert.deepEqual(states(t.pages), ['raid', 'raid', 'room']); c.save = {}; await t.run(300); c.deaf = () => false; await t.run(3000);
  assert.deepEqual([c.lobby.state, c.raids.length, c.view().note, c.view().ready], ['room', 0, { what: 'save' }, false]); sameRaid([a, b]);
  // the maker himself, in the moment between his signal and his first step
  const u = await together(2, { ...o, real: true }), [d, e] = u.pages; await allReady(u); d.lobby.go(); while (d.lobby.x === null) await u.run(STEP);
  d.save = {}; await u.run(2000); assert.deepEqual([d.lobby.state, d.raids.length, d.view().note, e.lobby.state], ['room', 0, { what: 'save' }, 'raid'], 'the others go without him');
});

both('the sheet is put aside: he stays in the room, but is not ready, and nobody takes him along', async (o) => {
  for (const real of [false, true]) {
    const t = await together(3, { ...o, real }), [a, b, c] = t.pages; await allReady(t);
    assert.equal(b.lobby.aside(true), true); b.lobby.ready(true); await t.run(500);
    assert.deepEqual([b.lobby.state, b.view().ready, a.view().places.map((p) => p.state), a.view().step], ['room', false, ['lead', 'home', 'ready'], { what: 'busy', who: ['Np1'] }]);
    await t.run(21000); assert.equal(a.view().step.what, 'rest'); a.lobby.go(); await t.run(2000);
    assert.deepEqual([states(t.pages), b.asked, sameRaid([a, c]).seats], [['raid', 'room', 'raid'], 0, ['p0', 'p2']]);
    a.home(); c.home(); await t.run(3000);
    // the maker is at home: the role stays his, and without him nobody goes
    assert.equal(a.lobby.aside(true), true); b.lobby.aside(false); await allReady(t); await t.run(3000);
    assert.deepEqual([lead(t.pages), b.view().places[0].state, b.view().step.what, a.lobby.go(), a.view().due], [Array(3).fill('Np0'), 'home', 'signal', false, true]);
    a.lobby.aside(false); assert.equal(a.lobby.go(), true); await t.run(1500); assert.equal(sameRaid([a, c], 1).seats.length, 3); assert.equal(b.raids.length, 1);
  }
});

both('… in the middle of a start: what he has answered was a no, and what he has asked is taken back', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages, slow = (yes) => { c.deaf = (m) => yes && m.k === 'p' && m.peer === 'p0'; };
  await allReady(t); slow(true); a.lobby.go(); await t.run(700); assert.equal(b.view().step.what, 'asking');
  b.lobby.aside(true); await t.run(700); slow(false); await t.run(1500);
  assert.deepEqual([t.pages.map((p) => p.raids.length), a.view().note, b.view().note, b.view().ready], [[0, 0, 0], { what: 'busy', mine: false, who: ['Np1'] }, null, false]);
  b.lobby.aside(false); await allReady(t); slow(true); a.lobby.go(); await t.run(700); assert.equal(a.lobby.aside(true), true); await t.run(700); slow(false); await t.run(1500);
  assert.deepEqual([t.pages.map((p) => p.raids.length), b.view().note, a.view().note], [[0, 0, 0], { what: 'off', mine: false, who: [] }, null]);
  // he has answered, and hears the signal only when the sheet is gone
  a.lobby.aside(false); await allReady(t); c.deaf = (m) => m.k === 'p' && (t.pages.some((p) => p.raids.length) || 'x' in JSON.parse(m.j));
  a.lobby.go(); await t.run(1000); assert.deepEqual(states(t.pages), ['raid', 'raid', 'room']);
  c.lobby.aside(true); await t.run(300); c.deaf = () => false; await t.run(3000); assert.deepEqual([c.lobby.state, c.raids.length, c.view().note, c.lobby.ans], ['room', 0, null, null]);
  // but the maker's own signal cannot be called back
  a.home(); b.home(); c.lobby.aside(false); await t.run(3000); await allReady(t); a.lobby.go(); while (a.lobby.x === null) await t.run(STEP);
  assert.equal(a.lobby.aside(true), false); await t.run(1500); assert.deepEqual(states(t.pages), ['raid', 'raid', 'raid']);
});

both('everybody waits for one: his page knows that', async (o) => {
  const t = await together(3, o), [a, b, c] = t.pages, due = async () => { await t.run(500); return t.pages.map((p) => !!p.view().due).join(); };
  assert.equal(await due(), 'false,false,false', 'nobody has said anything yet');
  c.lobby.ready(true); assert.equal(await due(), 'false,true,false'); b.lobby.aside(true); assert.equal(await due(), 'false,true,false', 'and not only as long as he looks');
  a.lobby.aside(true); assert.equal(await due(), 'false,false,false', 'the maker is not there either');
  b.lobby.aside(false); b.lobby.ready(true); assert.equal(await due(), 'true,false,false'); a.lobby.aside(false); a.lobby.go(); await t.run(3000);
  assert.equal(t.pages.every((p) => p.lobby.state === 'raid'), true); b.home(); assert.equal(await due(), 'false,false,false', 'while the others are out nobody waits');
});

test('after a raid more maps may be open to him, or fewer if he goes on with another save', async () => {
  const t = await together(2, { map: 'cape', page: [{}, { lobby: { open: ['port'] } }] }), [a, b] = t.pages;
  assert.deepEqual([a.view().step.what, b.view().step.what], ['shut', 'closed']);
  b.lobby.allow(MAPS); await t.run(2000); assert.deepEqual([a.view().step.what, b.view().step.what], ['busy', 'ready']);
  b.lobby.ready(true); await t.run(500); a.lobby.allow(['port', 'refinery']); await t.run(2000);
  assert.deepEqual([a, b].map((p) => [p.view().map, p.view().ready]), [['port', false], ['port', false]]);
});

both('the forecast of the maker reaches the others as numbers, and only for real', async (o) => {
  const t = await together(2, { ...o, map: 'cape' }), [a, b] = t.pages, sky = () => t.pages.map((p) => p.view().sky);
  assert.deepEqual(sky(), [null, null]);
  a.lobby.pick('cape', false); await t.run(500); assert.deepEqual(sky(), [[3, 3, 0], [3, 3, 0]]);
  a.lobby.pick('refinery'); assert.equal(a.view().sky, null, 'that was the one for the other map'); await t.run(500); assert.deepEqual(sky(), [[1, 3, 0], [1, 3, 0]]);
  a.lobby.pick('refinery', true); await t.run(500); assert.deepEqual(sky(), [null, null]);
  a.lobby.sky = () => { throw new Error('a test'); }; a.lobby.pick('cape', false); await t.run(500); assert.deepEqual([sky(), b.view().step.what], [[null, null], 'ready'], 'without one it goes as well');
  const z = liar(t, t.code, o.named); a.lobby.mine = false; let j = 1;
  for (const u of [[0, 9, 1], [1, 2], [1, 2, 2], [1, 2, 3, 4], ['1', 2, 1], [10, 0, 0], [-1, 0, 0], [0.5, 0, 0], [null, 0, 0], { 0: 1, 1: 1, 2: 1, length: 3 }, '110', 7, true]) {
    z.say({ ...HONEST, c: t.code, j: j++, mk: 5, m: 'port', t: 0, u }); await t.run(1500); assert.deepEqual([b.view().maker, b.view().sky], ['Z', j === 2 ? [0, 9, 1] : null], JSON.stringify(u));
  }
});

both('a question counts only if it is for exactly what he has said yes to', async (o) => {
  const t = await together(2, { ...o, real: true }), [a, b] = t.pages, z = liar(t, t.code, o.named), base = { ...HONEST, c: t.code, mk: 5, m: 'port', t: 0 }; let j = 1, i = 7;
  a.lobby.mine = false; z.say({ ...base, j: j++ }); await t.run(1000); b.lobby.ready(true); await t.run(500); assert.deepEqual([b.view().maker, b.view().ready], ['Z', true]);
  const ask = async (more, x) => { const g = { i, m: 'port', s: 99, p: ['zz', 'p1'], t: 0, n: 1, ...more }; z.say({ ...base, j: j++, g }); await t.run(1300); z.say({ ...base, j: j++, g: x ? g : null, x: x ? g.i : null }); await t.run(1300); if (Number.isInteger(g.i)) i = g.i + 1; };
  for (const bad of [{ t: 1, n: undefined }, { t: 1 }, { m: 'cape' }, { t: 2 }, { t: false }, { t: '0' }, { t: null }, { n: 0 }, { n: 2 }, { n: true }, { n: null }]) { await ask(bad, true); assert.deepEqual([b.asked, b.lobby.state], [0, 'room'], JSON.stringify(bad)); }
  await ask({}, true); assert.deepEqual([b.asked, b.raids.map((r) => [r.map, r.seed, r.near, r.trial])], [1, [['port', 99, true, false]]]);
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
  for (const k of ['v', 'h', 'n', 'c', 'm', 't', 's', 'o', 'j', 'd', 'q', 'r', 'b', 'mk', 'u', 'i', 'g', 'k', 'x', 'y', 'p', 'f', 'l', 'e', 'w', 'a']) for (const v of JUNK) {
    z.say({ m: null, t: null, b: null, u: null, s: null, o: null, mk: null, g: null, k: null, x: null, y: null, p: null, f: null, l: null, e: null, w: null, a: null, ...honest, j: j++, [k]: v });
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

test('somebody in the lobby says that he is in our room: we all go there, so that nobody who comes later misses the others', async () => {
  const t = await together(2), c = t.page('c'), z = liar(t, t.code, false), all = [...t.pages, c];
  await t.run(500); z.say({ v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', c: t.code, j: 1, d: 0, q: 15, r: 0 });
  await t.run(300); c.lobby.enter(t.code); await t.run(6000);
  assert.deepEqual([all.map((p) => p.view().places.length), new Set(lead(all)).size], [[4, 4, 4], 1]);
  await z.room.leave(); await t.run(1000);
  for (const p of all) p.lobby.ready(true);
  await t.run(4000); assert.equal(all.find((p) => p.view().lead).lobby.go(), true); await t.run(1500);
  sameRaid(all);
});

both('questions that are none of my business, or make no sense', async (o) => {
  const t = await together(2, o), [a, b] = t.pages, z = liar(t, t.code, o.named), good = { i: 7, m: 'port', s: 99, p: ['zz', 'p0', 'p1'], t: 1 };
  const base = { v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', c: t.code, d: 0, q: 15, r: 1, i: 0 };
  let j = 1; const ask = async (g, more = {}) => { z.say({ ...base, j: j++, g, x: g && g.i, ...more }); await t.run(1400); z.say({ ...base, j: j++, g: null, x: null }); await t.run(1400); };
  b.lobby.ready(true); await t.run(300);
  const before = b.asked;
  await ask(good); assert.equal(b.asked, before, 'he is not the maker');
  // now he claims to be: then his questions count, if they can be answered at all
  a.lobby.mine = false;                                          // (else the role would come back to him)
  base.mk = 5; base.m = 'port'; z.say({ ...base, j: j++ }); await t.run(1000);
  assert.deepEqual(lead([a, b]), ['Z', 'Z']);
  for (const bad of [{ m: 'atlantis' }, { s: 0 }, { s: 2 ** 32 }, { s: 1.5 }, { p: ['zz', 'p0'] }, { p: ['p0', 'p1'] }, { p: ['zz', 'p1', 'p1'] }, { p: ['zz'] }, { p: ['zz', 'p1', 'c', 'd', 'e'] }, { t: 0 }, { i: -1 }, { i: 70000 }, { i: null }]) await ask({ ...good, ...bad });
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
  a.lobby.self.i = 65534; await t.run(500);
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
  assert.deepEqual([a.lobby.self.mk, b.lobby.self.mk, lead([a, b])], [9999, 0, ['Np0', 'Np0']], 'it does not even get the room: that was made by somebody else');
  await z.room.leave(); await t.run(4000);
  assert.deepEqual([lead([a, b]), a.lobby.self.mk], [['Np0', 'Np0'], 9999]);
  for (const p of [a, b]) p.lobby.leave();
  await t.run(300); assert.equal(MOST, 4);
});

/** The platform takes the words of this page for which no(d) is true from nobody: it refuses them. Returns how often that has happened. */
function refuse(p, no) {
  let n = 0;
  for (const r of p.rooms) { const say = r.was ||= r.presence; r.presence = (d) => (no(d) ? (n++, Promise.reject(Object.assign(new Error('upstream_error'), { code: 'upstream_error' }))) : say(d)); }
  return () => n;
}
const HONEST = { v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', d: 0, q: 15, i: 0 }, inRoom = (t, pages = t.pages) => pages.map((p) => [p.view().state, (p.view().places || []).length]);

test('a word in the lobby, said for a moment and gone again, may call a room away, but does not drive it apart', async () => {
  for (const ms of [100, 300, 600, 900]) {
    const t = await together(3), z = liar(t, t.code, false), all = Array(3).fill(['room', 3]);
    await t.run(500);
    for (let n = 0; n < 2; n++) {                                // again and again: they stay where they are now
      z.say({ ...HONEST, c: t.code, j: 1 }); await t.run(ms); z.say({ c: null, j: null }); await t.run(9000);
      assert.deepEqual([inRoom(t), new Set(lead(t.pages)).size, t.pages.map((p) => p.view().note)], [all, 1, [null, null, null]], ms + ' ms');
    }
    const c = t.page('c'); await t.run(500); c.lobby.enter(t.code); await t.run(3000);
    assert.deepEqual(inRoom(t, [...t.pages, c]), Array(4).fill(['room', 4]), 'and whoever has the code comes to them');
    for (const p of [...t.pages, c]) p.lobby.ready(true);
    await t.run(500); assert.equal([...t.pages, c].find((p) => p.view().lead).lobby.go(), true); await t.run(1500); sameRaid([...t.pages, c]);
  }
  // and somebody who plays another version does not keep anybody out of it
  const t = await together(2), z = liar(t, t.code, false), c = t.page('c');
  z.say({ ...HONEST, v: 'x', h: 'x', c: t.code, j: 1 }); await t.run(500); c.lobby.enter(t.code); await t.run(3000);
  assert.deepEqual([inRoom(t, [...t.pages, c]), c.view().note], [Array(3).fill(['room', 3]), null]);
});

both('a word that was refused before the walk throws nobody out after it', async (o) => {
  const t = await together(2, o), [a, b] = t.pages; await allReady(t);
  const no = refuse(a, (d) => Number.isInteger(d.x)); a.lobby.go(); await t.run(3000);
  assert.ok(no() > 0, 'the signal was refused'); sameRaid(t.pages);                                // (the raid itself was one)
  await t.run(20000); b.home(); a.home(); await t.run(3000);
  assert.deepEqual([inRoom(t), a.view().note, a.view().walk.how, lead(t.pages)], [Array(2).fill(['room', 2]), null, 'out', ['Np0', 'Np0']]);
  // the same with a page that sleeps for a while after such a word
  const one = refuse(a, () => !one()); a.lobby.pick('cape'); assert.equal(one(), 1); a.asleep = true; a.late = [];
  await t.run(8000); const late = a.late; a.late = null; a.asleep = false; a.lobby.tick(); for (const f of late) f(); await t.run(1000);
  assert.deepEqual([a.lobby.state, a.view().note, b.view().map], ['room', null, 'cape']);
  // but if nothing is taken for more than three seconds, he is told, as ever
  refuse(a, () => true); a.lobby.pick('port'); await t.run(5000);
  assert.deepEqual([a.lobby.state, a.view().note], ['list', { what: 'line' }]);
});

both('his line was gone for too long, and he plays on alone: for the room he is still in the raid, nobody waits for him, and he comes back into it', async (o) => {
  for (const who of [0, 2]) {
    const t = await together(3, o), x = t.pages[who], rest = t.pages.filter((p) => p !== x), seen = (p) => p.view().places.map((l) => l.name + ' ' + l.state).sort();
    for (const p of t.pages.slice(1)) agree(p);
    await t.run(1500); agree(t.pages[0]); await t.run(3000); assert.deepEqual(states(t.pages), ['raid', 'raid', 'raid']);
    cut(t, x, true); await t.run(12000); assert.equal(x.link.seat.state, 'alone'); cut(t, x, false); await t.run(60000);
    for (const p of rest) p.home();
    await t.run(70000); for (const p of rest) assert.ok(seen(p).includes('N' + x.id + ' raid'), seen(p).join());
    const m = rest.find((p) => p.view().lead), other = rest.find((p) => p !== m); assert.ok(m, 'one of those who are there has the say'); agree(other); await t.run(1500);
    assert.deepEqual([m.view().step.what, m.view().step.who], ['go', ['N' + x.id]]); agree(m); await t.run(4000); assert.deepEqual([rest.map((p) => p.raids.length), x.raids.length], [[2, 2], 1]);
    for (const p of t.pages) p.home();
    await t.run(5000); assert.deepEqual([states(t.pages), new Set(lead(t.pages)).size], [['room', 'room', 'room'], 1]); for (const p of t.pages) assert.ok(seen(p).length === 3 && !seen(p).join().includes('raid'), seen(p).join());
    const { presence } = x.raids[0].room.peers().find((p) => p.sameTab); assert.ok(presence.j >= 0 && !('solo' in presence), 'nothing of it is left: ' + Object.keys(presence));
  }
});
both('a fifth in a full room keeps nobody from starting, and only four are asked', async (o) => {
  const t = await together(4, o), z = liar(t, t.code, o.named), [a] = t.pages; let j = 0;
  const say = () => z.say({ ...HONEST, c: t.code, j: j += 0.5, r: 1 }), run = async (ms) => { for (let n = 0; n < ms; n += 500) { say(); await t.run(500); } };
  await allReady(t); await run(3000);
  assert.deepEqual([inRoom(t), a.view().step.what], [Array(4).fill(['room', 4]), 'go']);
  assert.equal(a.lobby.go(), true); assert.equal(a.lobby.ask.g.p.length, 4); await run(1500); sameRaid(t.pages);
  // two people go for the last place at the same time, and all are in a hurry
  const u = await together(3, o), [d, e] = ['d', 'e'].map((id) => u.page(id)); await u.run(500);
  for (const p of u.pages.slice(1)) p.lobby.ready(true);
  for (const p of [d, e]) p.lobby.enter(u.code);
  const first = u.pages[0]; let asked = 0;
  await u.run(6000, () => { for (const p of [d, e]) if (p.lobby.state === 'room' && !p.lobby.self.r) p.lobby.ready(true); if (!asked && first.view().places?.length === 4 && first.lobby.go()) asked++; });
  assert.deepEqual([asked, first.lobby.state, [d, e].map((p) => p.lobby.state).sort()], [1, 'raid', ['list', 'raid']], 'the first try works');
  sameRaid([...u.pages, d, e].filter((p) => p.lobby.state === 'raid'));
});

test('a walker who comes up out of nothing does not take the place of somebody who has been here for long', async () => {
  const t = await together(4), z = liar(t, t.code, true); await t.run(8000);
  for (let n = 0; n < 10; n++) { z.say({ p: 'x' + n }); await t.run(500); }
  assert.deepEqual(inRoom(t), Array(4).fill(['room', 4]));
});

both('whoever is ready but never answers, or is ready and is not, holds nobody up for long', async (o) => {
  for (const flicker of [false, true]) {
    const t = await together(2, o), z = liar(t, t.code, o.named), [a, b] = t.pages; let j = 0, r = 1, tries = 0, free = 0;
    await t.run(60000, (now) => {
      if (flicker || !(now % 500)) z.say({ ...HONEST, c: t.code, j: j += 0.1, m: 'port', r: r = flicker ? 1 - r : 1 });
      if (b.lobby.state === 'room' && !b.lobby.self.r) b.lobby.ready(true);
      if (a.lobby.state !== 'room') return;
      if (a.lobby.ask) free = now + 2000; else if (now > free && a.lobby.go()) tries++;            // he reads what has gone wrong, and tries again
    });
    assert.deepEqual([tries, a.raids.length, b.raids.length], [3, 1, 1], 'three times he is asked, then they go without him, and nobody has to press again'); assert.deepEqual(sameRaid([a, b]).seats.length, 2);
  }
});

both('whoever had a bad moment twice, and is there again, is taken along', async (o) => {
  for (let seed = 1; seed <= 12; seed++) {
    const t = await together(3, { ...o, seed }), [a, , c] = t.pages; await allReady(t);
    for (let i = 0; i < 2; i++) {
      for (const r of c.rooms) r.cut(true, true); c.asleep = true;
      a.lobby.go(); await t.run(8600); c.asleep = false; for (const r of c.rooms) r.cut(false, true); await t.run(4000);
      assert.equal(a.raids.length, 0, 'seed ' + seed); await allReady(t); await t.run(1000);
    }
    assert.equal(a.view().step.what, 'go'); a.lobby.go(); await t.run(3000); assert.deepEqual(t.pages.map((p) => p.raids.length), [1, 1, 1], 'seed ' + seed);
  }
});

both('"ready" was said to the maker I know: nobody else takes me along', async (o) => {
  for (const id of ['aa', 'zz']) {
    const t = await together(3, o), [a, b, c] = t.pages, room = makeRoom({ bus: t.wire, clock: t.clock, peer: id, name: o.named ? roomName(t.code) : '' }); let j = 0;
    await allReady(t); await t.run(500);
    await t.run(4000, () => { room.presence({ ...HONEST, n: 'Np0', c: t.code, j: j += 0.1, r: 1, mk: 9999, m: 'cape', g: { i: 77, m: 'cape', s: 4242, p: [id, 'p1', 'p2'], t: 1 }, x: 77 }); });
    assert.deepEqual([states(t.pages), t.pages.map((p) => p.raids.length), [b, c].map((p) => [p.asked, p.view().ready])], [['room', 'room', 'room'], [0, 0, 0], [[0, false], [0, false]]]);
    // whoever says so again means the new one
    b.lobby.ready(true); await t.run(2000, () => { room.presence({ j: j += 0.1 }); }); assert.deepEqual([b.raids.length, c.raids.length, a.raids.length], [1, 0, 0]);
  }
  // the usual ways of the role: he goes, or is away for a moment, and nobody has to say it again
  const t = await together(3, o), [a, b, c] = t.pages; await allReady(t); a.lobby.leave(); await t.run(3000);
  assert.deepEqual([lead([b, c]), c.view().ready, b.view().step.what], [['Np1', 'Np1'], true, 'go']);
});

both('somebody who only says that he walks already is no signal as long as the maker speaks', async (o) => {
  const t = await together(3, o), z = liar(t, t.code, o.named), [a, b, c] = t.pages; let j = 0, link = null;
  await allReady(t); for (let n = 0; n < 4; n++) { z.say({ ...HONEST, c: t.code, j: j += 0.5, r: 1, m: 'port' }); await t.run(500); }
  assert.equal(a.lobby.go(), true); const { g } = a.lobby.ask;
  await t.run(3000, () => {
    if (!link && b.lobby.ans && c.lobby.ans) link = walker(t.clock, { room: z.room, seats: g.p, me: g.p.indexOf('zz'), raid: g.i & 63, names: ['', '', '', ''] });
    if (link) link.frame();
  });
  assert.deepEqual([!!link, t.pages.map((p) => p.raids.length), states(t.pages), a.view().note.what], [true, [0, 0, 0], ['room', 'room', 'room'], 'deaf']);
});

both('a room is gone from the list even if the last word of its maker was refused', async (o) => {
  const t = town(o), [a, c] = ['a', 'c'].map((id) => t.page(id)); await t.run(500); a.lobby.create('port'); await t.run(2000);
  const { code } = a.lobby; assert.equal(c.view().rooms.length, 1);
  let shut = true; refuse(a, () => shut); a.lobby.end(); await t.run(1500); assert.equal(c.view().rooms.length, 1, 'nobody has heard that he is gone');
  shut = false; await t.run(4000); assert.deepEqual(c.view().rooms, []);
  const { sent } = a.room.stats; await t.run(5000); assert.equal(a.room.stats.sent, sent, 'and then he says no more');
  // the sheet is opened again before that: what the new one says is not wiped out by the old one
  const again = new Lobby({ lobby: c.room, now: t.clock.now, v: 'BETA 1', h: 'abc', name: 'x', maps: MAPS, open: MAPS, join: (name) => joinNamed(c.room, name), hash: sum, start: () => false }), was = c.room.presence;
  c.lobby.create('cape'); await t.run(2000); c.room.presence = () => Promise.reject(new Error('no')); again.off(); c.lobby.end(); await t.run(300); c.room.presence = was;
  const next = new Lobby({ lobby: c.room, now: t.clock.now, v: 'BETA 1', h: 'abc', name: 'neu', maps: MAPS, open: MAPS, join: (name) => joinNamed(c.room, name), hash: sum, start: () => false });
  next.tick(); await t.run(3000, () => next.tick()); assert.equal(c.room.peers().find((p) => p.sameTab).presence.n, 'neu'); assert.ok(isCode(code));
});

both('a page that froze right after the question sets nobody off when it wakes up, himself neither', async (o) => {
  for (const nap of [10000, 20000, 60000]) for (const n of [2, 3]) {
    const t = await together(n, o), [a, ...rest] = t.pages; await allReady(t);
    assert.equal(a.lobby.go(), true); a.asleep = true; a.late = [];                                 // the question is out, the answers come to a page that does not run
    await t.run(nap); assert.ok(rest.every((p) => p.asked === 1));
    const { late } = a; a.late = null; for (const f of late) f(); await t.run(400); a.asleep = false; await t.run(2500);      // all that had come in, one after the other, and only then the timer
    assert.deepEqual([t.pages.map((p) => p.raids.length), states(t.pages)], [Array(n).fill(0), Array(n).fill('room')], nap + ' ms, ' + n);
    await allReady(t); assert.equal(a.lobby.go(), true, 'and the next question works'); await t.run(1500); sameRaid(t.pages);
  }
});

both('「見つからない」 stands there until the room is in the list', async (o) => {
  const t = await together(1, o), [a] = t.pages, b = t.page('b'); await t.run(500);
  cut(t, a, true); await t.run(500); b.lobby.enter(t.code); await t.run(6000);
  assert.deepEqual([b.view().note, b.view().rooms], [{ what: 'none' }, []]);
  cut(t, a, false); await t.run(5000); assert.deepEqual([b.view().note, b.view().rooms.map((r) => r.state)], [null, ['open']]);
  b.lobby.enter('Q9QQ'); await t.run(6000); await t.run(5000); assert.deepEqual(b.view().note, { what: 'none' }, 'another code is another matter');
});

// ------------------------------------------------------------------ evenings
/** People come, go, fall asleep, lose words, choose maps, set off for real or not, put the sheet aside, go on with another save, walk and come home,
 *  all at random, in every second evening with a fool among them who says whatever he likes. Then it is quiet for a minute. What is not as it should be? */
async function evening(seed, named, shut = 0) {
  const rng = makeRng(seed * 7919 + (named ? 1 : 2)), line = { loss: 0 }, codes = new Set(), bad = [];
  const t = town({ seed, named, shut, line, net: { latency: rng.range(30, 350), jitter: rng.range(0, 120), stall: rng.chance(0.3) ? 0.03 : 0, stallMs: 1500 } });
  // Can he set out? He may have to answer something first
  const may = () => (rng.chance(0.6) ? true : rng.chance(0.3) ? false : new Promise((say) => { t.clock.after(rng.range(200, 12000), () => say(rng.chance(0.8))); }));
  const come = () => { const p = t.page('p' + String.fromCharCode(97 + rng.int(0, 25)) + t.pages.length, { lobby: { d: rng.chance(0.5) }, page: { may } }); p.act = t.clock.now() + rng.range(300, 6000); };
  const here = () => t.pages.filter((p) => p.lobby.state !== 'end');
  // In the background nothing runs, and nobody hears that page: the others see it gone after a while, or only silent
  const sleep = (p, now) => {
    const unseen = rng.chance(0.5), { rooms } = p;
    p.asleep = true; p.up = now + rng.range(500, rng.chance(0.3) ? 70000 : 12000);
    for (const r of rooms) { r.unseen = unseen; r.cut(true, unseen); }
    if (rng.chance(0.7)) t.clock.after(2000, () => { if (p.asleep) for (const r of rooms) t.wire.post({ room: r.name, peer: p.id, k: 'bye' }); });
  };
  const wake = (p) => { p.asleep = false; p.every = STEP; for (const r of p.rooms) r.cut(false, r.unseen); };
  const act = (p, now) => {
    const { lobby } = p, v = lobby.view(), dice = rng();
    if (v.code) codes.add(v.code);
    p.refuse = rng.chance(0.03);
    p.save = rng.chance(0.04) ? rng.pick([null, {}]) : p.save ?? {};              // another tab has gone on with it, or he has to choose one
    if (dice < 0.07) sleep(p, now);
    else if (dice < 0.1) p.every = rng.pick([STEP, 1000, 1000, 9000]);           // a browser that counts slowly
    else if (dice < 0.13) line.loss = rng.pick([0, 0, 0.1, 0.3, 0.6]);
    else if (dice < 0.15 && v.state !== 'raid') { lobby.end(); if (rng.chance(0.7)) come(); }
    else if (v.state === 'list') {
      const open = v.rooms.filter((r) => r.state === 'open');
      if (!codes.size || dice > 0.8) lobby.create(rng.pick(MAPS), rng.chance(0.5)); else lobby.enter(open.length && dice < 0.6 ? rng.pick(open).code : rng.pick([...codes]));
    } else if (v.state === 'raid') { if (dice > 0.75) p.home(); }
    else if (dice > (v.state === 'room' ? 0.97 : 0.95)) lobby.leave();
    else if (v.state === 'room' && (lobby.self.b ? dice < 0.6 : dice > 0.93)) lobby.aside(!lobby.self.b);
    else if (v.lead) { if (v.step.what === 'go') agree(p); else if (dice > 0.8) lobby.pick(rng.pick(MAPS), rng.chance(0.5)); }
    else if (v.state === 'room') { if (rng.chance(0.85)) agree(p); else refrain(p); }
  };
  let fool = null, word = 1, speaks = seed % 2 ? Infinity : rng.range(5000, 30000);
  const nonsense = (now) => {
    if (now < speaks || !codes.size) return;
    speaks = now + rng.range(100, 3000);
    if (!fool || rng.chance(0.05)) { if (fool) fool.room.leave(); const code = rng.pick([...codes]); fool = { ...liar(t, code, named && rng.chance(0.7)), code }; }
    const d = { v: 'BETA 1/' + PROTOCOL, h: 'abc', n: 'Z', c: fool.code, m: null, t: null, s: null, o: null, j: word++, d: 0, q: 15, r: rng.int(0, 2), b: null, mk: null, u: null, i: 0, g: null, k: null, x: null, y: null, p: null, f: null };
    if (rng.chance(0.2)) {                                       // he knows how it goes: he takes the role, and wants somebody to come along at once
      const i = rng.int(0, 70), m = rng.pick(MAPS), real = rng.chance(0.5) ? { t: 0 } : { t: 1 };
      Object.assign(d, { mk: rng.pick([1, 50, 9999]), m, ...real, g: { i, m: rng.chance(0.8) ? m : rng.pick(MAPS), s: rng.int(1, 1e6), p: ['zz', rng.pick(t.pages).id], ...(rng.chance(0.8) ? real : { t: rng.int(0, 1) }) }, x: i });
    } else for (let i = rng.int(0, 4); i > 0; i--) d[rng.pick(Object.keys(d))] = rng.chance(0.3) ? rng.int(0, 70000) : rng.pick(JUNK) ?? null;
    fool.say(d);
  };
  for (let i = rng.int(2, 6); i > 0; i--) come();
  await t.run(rng.range(40000, 140000), (now) => {
    nonsense(now);
    for (const p of here()) if (p.asleep) { if (now >= p.up) wake(p); } else if (now >= p.act) { p.act = now + rng.range(200, 5000); act(p, now); }
  });

  if (fool) fool.room.leave();
  line.loss = 0.02;
  for (const p of here()) { if (p.asleep) wake(p); Object.assign(p, { every: STEP, refuse: false, act: t.clock.now() + rng.range(0, 4000), may: () => true, save: p.save ?? {} }); p.lobby.aside(false); }
  await t.run(70000, (now) => { for (const p of here()) if (p.link && now >= p.act) p.home(); });
  const rooms = new Map(), now = t.clock.now();
  for (const p of here()) {
    if (!['list', 'room'].includes(p.lobby.state) || p.lobby.ask || p.lobby.ans || p.lobby.test) bad.push(p.id + ' is stuck: ' + p.lobby.state);
    if (p.lobby.state === 'room') rooms.set(p.lobby.code, [...(rooms.get(p.lobby.code) || []), p]);
  }
  const same = (l, f) => new Set(l.map(f)).size === 1;
  for (const [code, l] of rooms) {
    if (l.length > MOST || !same(l, (p) => p.lobby.crew(now).map((x) => x.id).sort().join()) || l[0].lobby.crew(now).length !== l.length) bad.push(code + ': they do not see the same people');
    if (l.filter((p) => p.view().lead).length !== 1 || !same(l, (p) => p.view().maker)) bad.push(code + ': they have ' + lead(l));
  }
  // Whoever is out with somebody is out in the same raid
  const all = t.pages.flatMap((p) => p.raids.map((r) => ({ ...r, by: p.id }))), out = all.length;
  for (const a of all) for (const b of all) if (a.by < b.by && a.at < b.to && b.at < a.to && a.raid === b.raid && (a.seats.includes(b.by) || b.seats.includes(a.by)) && (a.me === b.me || !same([a, b], (r) => [r.code, r.map, r.seed, r.near, r.trial, r.seats].join()))) bad.push('two raids: ' + a.by + ' and ' + b.by);
  // … and in none that he has not agreed to: not to this map, not for real, not with this save, or not any more
  for (const r of all) if (!r.fair) bad.push('nobody has asked him: ' + [r.by, r.code, r.map, r.trial, r.seats]);
  // … and it can begin at once, wherever they want to go
  const groups = [...rooms.values()].filter((l) => l.length > 1);
  for (const p of here()) { p.had = p.raids.length; if (p.view().lead) p.lobby.pick(rng.pick(MAPS), rng.chance(0.5)); }
  await t.run(6000, () => { for (const p of here()) if (p.lobby.state === 'room' && !p.view().lead && !p.view().ready) agree(p); });
  for (const l of groups) if (!l.some((p) => p.view().lead && agree(p))) bad.push('nobody can give the signal: ' + JSON.stringify(l.map((p) => p.view().step)));
  await t.run(10000);
  for (const l of groups) if (!l.every((p) => p.raids.length === p.had + 1) || !l.every((p) => p.raids.at(-1).fair) || !same(l, (p) => p.raids.at(-1).seed)) bad.push('not all have started: ' + JSON.stringify(l.map((p) => [p.id, p.lobby.state, p.view().note])));
  return { bad, out, real: all.filter((r) => !r.trial).length, groups: groups.length };
}
const evenings = async (n, named, shut) => {
  let out = 0, real = 0, groups = 0;
  for (let seed = 1; seed <= n; seed++) { const e = await evening(seed, named, shut); assert.deepEqual(e.bad, [], 'seed ' + seed); out += e.out; real += e.real; groups += e.groups; }
  assert.ok(out > 2 * n && real > 0.5 * n && groups > 0.5 * n, 'enough has happened: ' + out + ' raids, ' + real + ' of them for real, ' + groups + ' rooms');
};
both('150 evenings at random: afterwards everybody has the same maker, nobody has been in another raid than the others, or in one he had not agreed to, nobody is stuck', ({ named }) => evenings(150, named));
test('100 evenings on which every fourth attempt to get into a room of its own fails', () => evenings(100, true, 0.25));
