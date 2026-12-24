// The line test (js/net/linetest.js): what it measures, on a clock of its own.   node --test tests/line.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { LineTest, RATE, DEVICES, deviceKind } from '../js/net/linetest.js';
import { openLobby, joinNamed, lineThere, myPeer } from '../js/net/room.js';
import { makeRoom, memoryBus, handClock } from './fakeroom.mjs';

let seed = 1;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** `n` pages in one room, all sending, for `secs` seconds; `each(t, tests, rooms)` runs before every tick. */
function pages(n, secs, net, each = () => {}) {
  seed = 7;
  const clock = handClock(), bus = memoryBus(), rooms = Array.from({ length: n }, (_, i) => makeRoom({ bus, clock, peer: 'peer' + i, guest: i > 0, rand, net })), tests = rooms.map((r, i) => new LineTest(r, clock.now, i % DEVICES.length));
  for (let k = 0; k < secs * RATE; k++) { each(k / RATE, tests, rooms); for (const t of tests) if (!t.quiet) t.send(); clock.run(1000 / RATE); }
  return { tests, rooms, clock };
}

test('the time there and back is twice the way, whoever measures it', () => {
  for (const latency of [40, 150, 300]) {
    const { tests } = pages(2, 30, { latency });
    for (const t of tests) {
      const [o] = t.report().others;
      assert.ok(Math.abs(o.rtt - 2 * latency) <= 40, latency + ' ms one way, measured there and back ' + o.rtt);
      assert.ok(o.rate > RATE - 0.6 && o.rate < RATE + 0.6, 'a second: ' + o.rate);
      assert.equal(o.gaps, 0); assert.equal(o.verdict, latency < 250 ? 'good' : 'slow');
    }
  }
});

test('says what kind of device it is and who was invited', () => {
  const { tests } = pages(4, 21, {});
  assert.deepEqual(tests[1].report().others.map((o) => [o.device, o.guest]).sort(), [[DEVICES[0], false], [DEVICES[2], true], [DEVICES[3], true]].sort());
  assert.equal(deviceKind('Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)', 5), 1);
  assert.equal(deviceKind('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 5), 2);
  assert.equal(deviceKind('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari', 0), 0);
  assert.equal(deviceKind('Mozilla/5.0 (Linux; Android 16)', 5), 3);
  assert.equal(deviceKind('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0), 0);
});

test('a line that breaks is counted; a page in the background is not', () => {
  let a = pages(2, 60, { latency: 60 }, (t, tests, rooms) => { if (t === 25 || t === 40) rooms[1].cut(true); if (t === 28 || t === 42) rooms[1].cut(false); }).tests[0].report().others[0];
  assert.equal(a.gaps, 2); assert.ok(a.worst > 2900 && a.worst < 3400, 'longest ' + a.worst); assert.equal(a.verdict, 'shaky');
  a = pages(2, 60, { latency: 60 }, (t, tests) => { if (t === 25) { tests[1].hide(true); tests[1].quiet = true; } if (t === 35) { tests[1].quiet = false; tests[1].hide(false); } }).tests[0].report().others[0];
  assert.equal(a.gaps, 0, 'he said that he was away'); assert.equal(a.verdict, 'good');
});

test('a slow and a losing line get their verdicts', () => {
  assert.equal(pages(2, 30, { latency: 700 }).tests[0].report().others[0].verdict, 'bad');
  const o = pages(2, 40, { latency: 80, loss: 0.5 }).tests[0].report().others[0];
  assert.ok(o.rate < 8, 'a second: ' + o.rate); assert.equal(o.verdict, 'shaky');
  assert.equal(pages(2, 10, {}).tests[0].report().others[0].verdict, '', 'no verdict before there is something to judge');
});

test('whoever leaves is shown as gone, and may come back', () => {
  const { tests, rooms, clock } = pages(2, 25, {});
  rooms[1].leave(); clock.run(500);
  const o = tests[0].report().others[0];
  assert.equal(o.gone, true); assert.equal(o.gaps, 0);
});

test('nonsense from others is let go', () => {
  const clock = handClock(), bus = memoryBus(), room = makeRoom({ bus, clock, peer: 'me' }), t = new LineTest(room, clock.now), bad = makeRoom({ bus, clock, peer: 'bad' });
  const odd = [null, 1, 'x', [], {}, -1, 1.5, 1e9, NaN, '<b>', { n: 1 }, true];
  for (const n of odd) for (const e of odd) { bad.presence({ lt: 1, n, d: e, b: n, e, x: e }); t.send(); clock.run(100); }
  for (const e of odd) { bad.presence({ lt: 1, n: 5, d: 99, e: { me: [e, e] } }); t.send(); clock.run(100); }
  const r = t.report();
  assert.ok(r.others.length <= 1);
  for (const o of r.others) { assert.ok(DEVICES.includes(o.device)); assert.ok(Number.isFinite(o.rtt) && Number.isFinite(o.rate)); }
});

test('what is sent stays far below the limit, also in a full house', () => {
  const { rooms } = pages(9, 5, {});
  for (const r of rooms) { const s = JSON.stringify(r.peers()[0].presence).length; assert.ok(s > 280 && s < 900, s + ' bytes'); }
});

test('why there is no line any more', () => {
  const clock = handClock(), bus = memoryBus(), out = makeRoom({ bus, clock, peer: 'a', net: { deny: true } }), a = new LineTest(out, clock.now), room = makeRoom({ bus, clock, peer: 'b' }), b = new LineTest(room, clock.now);
  clock.run(100);
  assert.deepEqual([a.dead, b.dead], ['barred', undefined]);
  room.shut('revoked');
  assert.equal(b.dead, 'dead');
});

test('no line outside claude.ai; the lobby where named rooms are refused', async () => {
  assert.equal(lineThere(), false); assert.equal(await openLobby(), null);
  const clock = handClock(), bus = memoryBus(), lobby = makeRoom({ bus, clock, peer: 'a', net: { named: false } });
  assert.deepEqual(await joinNamed(lobby, 'x'), { room: lobby, named: false });
  const other = makeRoom({ bus, clock, peer: 'b' }), got = await joinNamed(other, 'x');
  assert.equal(got.named, true); assert.equal(got.room.name, 'x'); assert.equal(myPeer(got.room), 'b');
  assert.equal((await joinNamed(other, 'x')).room, got.room); assert.equal((await joinNamed(other, 'X')).named, false, 'a name that the platform does not allow');
  globalThis.window = { claude: { use: async () => null } };
  assert.equal(lineThere(), true); assert.equal(await openLobby(), null);
  globalThis.window = { claude: { use: async (n) => (n === 'room' ? lobby : null) } };
  assert.equal(await openLobby(), lobby, 'a no is not remembered');
  delete globalThis.window;
});
