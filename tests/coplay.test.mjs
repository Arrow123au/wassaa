// node --test tests/coplay.test.mjs — automatic players in real raids together (tools/coplay.mjs, tools/autoplay.mjs): some raids to the end over good and bad lines, with pages
// that sleep, break off and leave, and everything adds up; that the checks would notice if it did not; and that the players do for each other what friends do. All on the smallest map, for the
// sake of time, and what only the atoll has over there; the long run over all of them and the balance is the tool's (docs/SYSTEMS.md §18). A seed stands for a raid in which something happened when it was chosen, not for its end.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COOP, TILE } from '../js/config.js';
import { on } from '../js/core/events.js';
import { autoPlace } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { mark } from '../js/raid/atoll.js';
import { counts } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { tuneIn } from '../js/raid/signal.js';
import { land } from '../js/raid/supply.js';
import { showThrow } from '../js/raid/throw.js';
import { together } from '../tools/coplay.mjs';

const BAD = { rtt: 320, jitter: 60, loss: 1, oneLine: true, stall: 3 }, adds = (x) => assert.deepEqual(x.bad, [], `${x.map} ${x.seed}, ${x.n} people`);
/** He is hit so that he goes down, on his own page. */
const strike = (w, me) => { const p = w.pages[me], { raid } = p; w.page = p; raid.player.body.hp.chest = 0; raid.player.diedOf = 'chest'; raid.kill(raid.player, null); w.page = null; return raid.player.down; };
/** Three strays stand around whoever leads, a few steps away. */
const ambush = ({ pages: [{ raid }] }) => raid.enemies.filter((e) => !e.dead && e.faction === 'stray').slice(0, 3).forEach((e, i) => { [e.x, e.y] = raid.map.nearestFree(raid.player.x + Math.cos(i * 2) * 9 * TILE, raid.player.y + Math.sin(i * 2) * 9 * TILE, 6); });
/** No enemy means any harm to people: what they do for each other shall not hang on the luck of a fight. */
const peace = ({ pages }) => { for (const { raid } of pages) if (raid) raid.hostile = (a, b) => b.kind !== 'player' && Raid.prototype.hostile.call(raid, a, b); };
/** Once when it is so. */
const once = (is, f) => { let done = false; return (w) => { if (!done && is(w)) { done = true; f(w); } }; };

test('real raids to the end, over a good line and a bad one: everybody comes to his end, and everything adds up', () => {
  for (const [map, seed, n, line] of [['cape', 20559, 3, BAD], ['cape', 526, 2]]) {
    const x = together(map, seed, { n, line, fps: 30 }); adds(x);
    for (const p of x.pages) { assert.ok(['extracted', 'dead', 'mia'].includes(p.state), p.state); assert.ok(p.t > 0 && Number.isFinite(p.xp)); }
    assert.ok(x.pages[0].led > 0 && x.pages.slice(1).every((p) => p.led < x.t)); assert.ok(x.late >= 0 && x.falls >= x.rises);
  }
});

test('with pages that sleep, break off, are closed and leave: nobody is told anything wrong for longer than it takes to hear better', () => {
  const x = together('cape', 40065, { n: 4, line: { rtt: 60, jitter: 10, loss: 0 }, trouble: 1, fps: 30 }); adds(x); assert.ok(x.pages.some((p) => p.how), 'something has happened');
});

test('what does not add up is noticed', () => {
  const cases = {
    'is dead, and where the host is, up': (w) => { const g = w.pages[1], a = g.raid.enemies.find((e) => !e.dead); w.page = g; g.raid.kill(a, null); w.page = null; g.co.world.figure = () => {}; },
    'is booked by nobody': (w) => { const [h, g] = w.pages, a = h.raid.enemies.find((e) => !e.dead); g.raid.kill = () => {}; h.raid.kill(a, h.raid.party[1]); },
    'is the kill of P1': (w) => { const [h, g] = w.pages, i = h.raid.enemies.findIndex((e) => !e.dead); h.raid.kill(h.raid.enemies[i], h.raid.player); g.raid.enemies[i].dead = false; g.raid.kill(g.raid.enemies[i], g.raid.player); },
    'there are two of the same': (w) => { const { raid } = w.pages[1], it = newItem('med_bandage'); raid.dropItem(it, raid.player.x, raid.player.y, true); raid.dropItem({ ...it }, raid.player.x + 200, raid.player.y, true); },
    'CR more than before': (w) => { w.pages[1].raid.profile.credits += 500; },
    'is off by': (w) => { w.pages[1].co.follow = () => {}; w.pages[1].raid.t += 5; },
    'P1 stands': (w) => { w.pages[1].co.show = () => {}; const [a] = w.pages[1].raid.party; a.x += 60 * TILE; },
    'could not think': (w) => { w.pages[0].raid.enemies[0].brainError = true; },
    'HP instead of': (w) => { Object.defineProperty(w.pages[1].raid.enemies.find((e) => !e.dead), 'hp', { get: () => 5, set() {} }); },
    'HP here instead of': (w) => { Object.defineProperty(w.pages[1].raid.party[0], 'hp', { get: () => 40, set() {} }); },
    'is counted once more': (w) => { const [h] = w.pages, a = h.raid.enemies.find((e) => !e.dead); w.page = h; h.raid.once = () => true; h.raid.kill(a, h.raid.player); a.dead = false; h.raid.kill(a, h.raid.player); w.page = null; },
    'has never seen what P1 threw': (w) => { const [h, g] = w.pages, a = h.raid.player; g.co.thrown = () => {}; w.page = h; showThrow(h.raid, a, { id: 'th_frag_tin', x: a.x, y: a.y, tx: a.x + 90, ty: a.y, fuse: 3 }, 0); w.page = null; },
    'and another man': (w) => { w.pages[1].raid.enemies.find((e) => !e.dead && e.faction === 'stray').faction = 'warden'; },
    'here only': (w) => { w.pages[1].raid.usable = () => false; },
    'the supply crate is': (w) => { const { raid, co } = w.pages[1], [x, y] = raid.map.nearestFree(raid.player.x + 9 * TILE, raid.player.y, 6); co.world.crate = () => {}; land(raid, Math.floor(x / TILE), Math.floor(y / TILE)); },
    'the receiver is receiving 0 %, and where the host is, idle': (w) => { const { raid, co } = w.pages[1]; co.world.things.length = 0; tuneIn(raid, null); },
    'is hurt while he lies there': (w) => { strike(w, 1); let n = 0; Object.defineProperty(w.pages[1].raid.stats, 'dmgTaken', { get: () => n++, set() {} }); },
  };
  for (const [says, does] of Object.entries(cases)) {
    const x = together('cape', 7, { n: 2, fps: 15, until: 16, step: once((w) => w.now() > 6, does) });
    assert.ok(x.bad.some((s) => s.includes(says)), `${says}: ${JSON.stringify(x.bad)}`);
  }
  adds(together('cape', 7, { n: 2, fps: 15, until: 16 }));
});

test('over to the atoll, over a bad line, and with pages that sleep, are closed and break off: the same chiefs, marks and exit for everybody', () => {
  for (const [n, seed, how] of [[3, 26, { line: BAD }], [4, 31, { line: { rtt: 60, jitter: 10, loss: 0 }, trouble: 1 }]]) {      // (raids from which somebody comes home: about one in three)
    const x = together('atoll', seed, { n, fps: 30, ...how }); adds(x); const home = x.pages.filter((p) => p.state === 'extracted');
    assert.ok(home.length && home.every((p) => p.chiefs.length === 4), 'nobody comes home before all four are dead'); assert.ok(x.pages.some((p) => p.marks > 3 && p.struck < p.marks));
    if (n === 4) assert.ok(x.pages.some((p) => p.how), 'something has happened');
  }
});

test('and there as well it is noticed if something does not add up', () => {
  /** The chief of the eastern saltern stands near the others on both pages, and a little later he draws a mark under whoever leads. */
  const near = ({ pages }) => { const [{ raid: { map, player } }] = pages, [x, y] = map.nearestFree(player.x + 9 * TILE, player.y, 6); for (const { raid } of pages) Object.assign(raid.stations[1].chief, { x, y }); };
  const draw = (w) => { const [h] = w.pages, { player: p, stations } = h.raid; w.page = h; mark(h.raid, stations[1], { x: Math.round(p.x), y: Math.round(p.y), rage: false }); w.page = null; };
  const cases = {
    'has never seen the mark of': (w) => { const { world } = w.pages[1].co, { hear } = world; world.hear = function (e) { return e.type === 'pulse' || hear.call(this, e); }; draw(w); },
    'hit by the mark of': (w) => { const { raid } = w.pages[1], { player: p, stations: [s] } = raid; p.takeHit(raid, { dmg: 5, pen: 64, armorDmg: 0, from: s.chief, x: p.x, y: p.y, ang: 0, part: 'belly', cls: 'throw' }); },
    'HP, and it should be ×': (w) => { w.pages[1].raid.more.chief = 1; },
    'two relics on one body': (w) => { const { raid } = w.pages[1], a = raid.enemies.find((e) => !e.dead && e.faction === 'warden'); raid.kill(a, null); a.loot.h += 9; for (const id of ['relic_wire', 'relic_wire']) assert.ok(autoPlace(a.loot, newItem(id))); },
  };
  for (const [says, does] of [...Object.entries(cases), ['', draw]]) {
    const x = together('atoll', 7, { n: 2, fps: 15, until: 14, step: ((a, b) => (w) => { a(w); b(w); })(once((w) => w.now() > 5, near), once((w) => w.now() > 8, does)) });
    if (says) assert.ok(x.bad.some((s) => s.includes(says)), `${says}: ${JSON.stringify(x.bad)}`); else { adds(x); assert.ok(x.pages.every((p) => p.marks), 'both have seen the mark'); }
  }
});

test('whoever leads goes in the middle of a fight, while somebody lies there: nobody loses his kit by it, and the raid goes on', () => {
  for (const kind of ['quit', 'dies', 'close', 'crash', 'tab', 'sleep', 'cut']) {
    let world = null, met = false, fell = null, gone = null;
    const x = together('cape', 539, { n: 3, fps: 30, step(w) {
      world = w; const [h, ...others] = w.pages, t = w.now(); if (t < 6) return false;
      if (!met) { met = true; ambush(w); }
      if (fell === null) { if (h.raid.stats.shots > 0 && h.raid.enemies.some((e) => !e.dead && e.brain.state === 'combat') && w.pages.every((p) => counts(p.raid.player)) && strike(w, 1)) fell = t; }
      else if (gone === null && t > fell + 1.5) { gone = t; if (kind === 'dies') { h.raid.stats.downs = COOP.down.times; strike(w, 0); } else w.befall(0, kind, 12); }
      return (gone !== null && t > gone + 20) || others.every((p) => p.result);
    } });
    adds(x); assert.ok(gone !== null, 'there was a fight');
    if (kind === 'dies') assert.ok(x.pages[0].state === 'dead' && world.pages[0].died < gone + 1, 'he is dead');
    const left = world.pages.filter((p) => !p.closed && !p.result && !p.co.alone); if (left.some((p) => !p.raid.player.dead)) assert.equal(left.filter((p) => p.co.link.seat.leads && p.raid.world === 'own').length, 1, kind + ': one of them thinks for the enemies');
  }
});

test('they do for each other what friends do: they stay together, help up whoever has fallen, and nobody goes home without the others', () => {
  let fell = null, up = null, far = 0;
  adds(together('cape', 552, { n: 3, fps: 30, until: 90, step(w) {
    peace(w); if (!w.pages.every((p) => p.raid)) return false;
    if (fell === null) { on('up', (e) => { up ??= { at: w.now(), by: e.by?.seat ?? null }; }); fell = Infinity; }
    if (fell === Infinity && w.now() > 14 && strike(w, 1)) fell = w.now();
    const on_ = w.pages.map((p) => p.raid.player).filter(counts); for (const a of on_) far = Math.max(far, Math.min(...on_.filter((b) => b !== a).map((b) => Math.hypot(a.x - b.x, a.y - b.y) / TILE), 99 * (on_.length < 2 ? 0 : 1)));
    return !!up && w.now() > up.at + 15;
  } }));
  assert.ok(up && up.by !== null && up.by !== 1 && up.at - fell < COOP.down.help + 20, JSON.stringify({ fell, up })); assert.ok(far < 35, `${far.toFixed(0)} m apart`);
  const x = together('cape', 526, { n: 3, fps: 30, leave: '50,60', step: peace }); adds(x); const home = x.pages.filter((p) => p.state === 'extracted').map((p) => p.t);
  assert.ok(home.length === 3 && Math.max(...home) - Math.min(...home) < 20, home.join());
});
