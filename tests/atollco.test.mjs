// node --test tests/atollco.test.mjs — 遠凪環礁 with several people, page against page over the stand-in for the line (copages.mjs): the same garrison on every page and
// more of it for more people, a mark on the ground seen and suffered by everybody on his own page, when a crossing stands and when it is called off, the bell.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COOP, TILE as T } from '../js/config.js';
import { on } from '../js/core/events.js';
import { rowOf } from '../js/core/util.js';
import { allItems } from '../js/game/inventory.js';
import { newProfile } from '../js/game/profile.js';
import { WATCH, mark, remaining } from '../js/raid/atoll.js';
import { CHEST } from '../js/raid/dawn.js';
import { startUnlock } from '../js/raid/lock.js';
import { worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { partyRaid } from '../js/net/coraid.js';
import { FOES } from '../js/net/codec.js';
import { pages } from './copages.mjs';

const start = (seed, party, seat = 0, mapDef = 'atoll') => { const p = newProfile(); p.level = 20; p.flags.tutorial = false; return new Raid({ mapDef, seed, inv: p.loadout, profile: p, party, seat }); };
const as = (w, i, f) => { const p = w.pages[i]; w.page = p; const v = f(p.raid, p); w.page = null; return v; };
/** The page is gone for good, and the room has noticed it. */
const bye = (w, i) => { w.pages[i].on = false; w.pages[i].room.cut(true, true); w.bus.post({ room: '', peer: 'peer' + i, guest: false, kind: 'viewer', k: 'bye' }); };

test('more people meet more guards, in the very world that is there for one', () => {
  for (const seed of [3, 11, 446]) {
    const one = start(seed, 1), who = (a) => [a.n, a.faction, a.info.role, Math.round(a.x), Math.round(a.y), a.inv.primary?.id, a.armor?.id].join(), boxes = (r) => r.containers.map((c) => c.grid.items.map((e) => e.it.id + e.it.n).join()).join('|');
    const base = one.enemies.map(who); assert.equal(base.length, 44);
    for (const n of [2, 3, 4]) {
      const raids = Array.from({ length: n }, (_, seat) => start(seed, n, seat)), [r] = raids, more = r.enemies.slice(44), posts = r.map.def.aiSpawns.length;
      assert.equal(new Set(raids.map(worldHash)).size, 1, 'the same on every page');
      assert.deepEqual([r.enemies.slice(0, 44).map(who), r.start, boxes(r)], [base, one.start, boxes(one)]);
      assert.equal(more.length, 4 * COOP.watch[n] + posts * COOP.posts[n]);
      assert.deepEqual([more.filter((a) => a.faction === 'warden' && a.info.role === 'guard').length, r.settled, r.spawned], [4 * COOP.watch[n], r.enemies.length, r.enemies.length]);
      assert.ok(r.enemies.length <= FOES);
      for (const a of r.enemies) { const k = a.faction === 'boss' ? COOP.chief[n] : a.info.role === 'guard' ? COOP.guard[n] : 1, o = one.enemies[a.n - 1]; assert.ok(a.hp === a.maxHp && (!o || a.maxHp === Math.round(o.maxHp * k)), `${n}: ${a.faction} ${a.maxHp}`); }
      for (const a of more) assert.ok(r.map.walkable(Math.floor(a.x / T), Math.floor(a.y / T)) && Math.hypot(a.x - r.start[0], a.y - r.start[1]) > 20 * T, 'nobody waits at the landing');
    }
  }
  assert.equal(partyRaid(newProfile(), { map: 'atoll', seed: 5, party: 2, trial: true }), null, 'nobody walks there for a trial');
});

test('on the ordinary maps everybody has a draw of his own for a card, and whose raid it is, whatever his seat, the one that he has alone', () => {
  const cards = (r) => r.containers.flatMap((c, i) => (c.grid.items.some((e) => e.it.id === 'key_atoll') ? [i] : [])).join();
  let found = 0, alike = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const payer = seed % 4, raids = [0, 1, 2, 3].map((seat) => partyRaid(newProfile(), { map: 'port', seed, party: 4, seat, payer })), at = raids.map(cards), his = at[payer];
    assert.equal(new Set(raids.map(worldHash)).size, 1, 'everything else is the same on every page'); assert.equal(his, cards(start(seed, 1, 0, 'port')));
    found += at.filter(Boolean).length; alike += at.filter((x, i) => i !== payer && x && x === his).length;
  }
  assert.ok(found >= 6 && !alike, found + ' of 48 pages have a card, ' + alike + ' of them where the leader has his');
});

// ------------------------------------------------------------------ the crossing
/** When does it stand on every page ('+' and s), when is it called off ('-' and s)? As js/main.js crossed() asks. */
function crossing(n, before, { net = {}, limit = 60, late, slow = 0 } = {}) {
  const w = pages(n, { map: 'atoll', seed: 11, calm: true, net, late }), when = w.pages.map(() => null); let seen = 0;
  before?.(w);
  while (w.now() < limit && (w.now() < 9 || w.pages.some((p, i) => p.on && when[i] === null))) {
    w.run(0.1);
    w.pages.forEach((p, i) => { if (p.on && p.co && when[i] === null) { p.co.payer = 0; const how = p.co.crossing(); if (how && !i && seen++ < slow) return; if (how) p.co.paid = true; if (how !== null) when[i] = [how, w.now()]; if (how === false && slow) as(w, i, (raid) => raid.end('mia')); } });
    w.each?.(w.now());
  }
  const all = (how, from, to, who = w.pages.keys()) => { for (const i of who) assert.ok(when[i] && when[i][0] === how && when[i][1] >= from && when[i][1] <= to, `P${i + 1}: ${when[i]}`); };
  return { all, when };
}
test('one card for all: the crossing stands as soon as they have heard each other', () => {
  crossing(4).all(true, 0, 1); crossing(2).all(true, 0, 1);
  crossing(4, null, { net: { latency: 250, jitter: 100, loss: 0.08 } }).all(true, 0, 2.5);
  crossing(4, (w) => { w.pages[0].on = false; w.each = (t) => { if (t > 8) w.pages[0].on = true; }; }).all(true, 8, 10);      // a slow phone
  crossing(4, (w) => { w.each = (t) => { if (t > 1.5 && w.pages[0].on) bye(w, 0); }; }).all(true, 0, 1);                        // spent is spent
  // Whoever comes to hear of it only from the others, when the one who has paid is dead
  crossing(4, (w) => { w.pages[3].on = false; w.each = (t) => { if (t > 3 && w.pages[0].on) bye(w, 0); if (t > 5) w.pages[3].on = true; }; }).all(true, 5, 6.5, [3]);
});
test('it is called off when he who pays is not there: then it has cost nobody anything', () => {
  crossing(4, (w) => bye(w, 0)).all(false, 9, 12, [1, 2, 3]);                                                                  // his page has died before its first word
  crossing(4, (w) => { w.pages[0].on = false; }).all(false, 44, 47, [1, 2, 3]);                                                // the same, but the room still knows it
  crossing(2, (w) => bye(w, 1)).all(false, 9, 12, [0]);                                                                        // nobody has come with him
  crossing(4, (w) => w.pages[0].room.cut(true, false)).all(false, 7, 12);                                                      // no line of his own from the start on
  const r = crossing(4, (w) => w.pages[2].room.cut(true, false)); r.all(true, 0, 1, [0, 1, 3]); r.all(false, 7, 10, [2]);       // no line of a guest: the others go
  // his page is slow, and they have gone home again before it is there: their last words are heard for a while, but nobody pays for an empty shore
  const home = (...who) => (w) => { w.pages[0].on = false; w.each = (t) => { if (t > 5) for (const i of who) as(w, i, (raid) => raid.end('mia')); if (t > 6) w.pages[0].on = true; }; };
  crossing(2, home(1)).all(false, 6, 8, [0]); crossing(3, home(1, 2)).all(false, 6, 8, [0]);
  crossing(3, home(1)).all(true, 6, 8, [0, 2]);                                                                                 // one has stayed
  crossing(2, (w) => { w.pages[0].on = false; w.each = (t) => { if (t > 5) as(w, 1, (raid) => { raid.player.down = false; raid.stats.downs = 9; raid.kill(raid.player, null); }); if (t > 6) w.pages[0].on = true; }; }).all(false, 6, 8, [0]);      // the only one is dead: nor does he wait for him
  crossing(2, (w) => { w.pages[0].on = false; w.each = (t) => { if (t > 5) w.pages[1].on = false; if (t > 6) w.pages[0].on = true; }; }).all(false, 9, 60, [0]);      // his page has died: what the room still has of it is no company
  // … nor where the page of him who pays only begins then, and is told those last words when it is already listening
  const later = (...dead) => (w) => { const { room } = w.pages[0], { onPeers } = room; room.onPeers = (...f) => { let off = () => {}; w.time.after(60, () => { off = onPeers(...f); }); return () => off(); }; w.each = (t) => { if (t > 2) for (const i of dead) w.pages[i].on = false; }; };
  crossing(2, later(1), { late: [4] }).all(false, 48, 52, [0]); crossing(2, later(), { late: [4] }).all(true, 4, 5); crossing(3, later(1), { late: [4] }).all(true, 4, 5, [0, 2]);
  // … and nobody gets longer than those 45 s by putting his page away now and then, whether the other one sleeps or was never there
  const restless = (...f) => (w) => { let next = 8; for (const g of f) g(w); w.each = (t) => { const { co, on } = w.pages[0]; if (on && t > next) { next += 8; co.hide(true); co.hide(false); } }; };
  crossing(2, restless((w) => { w.pages[1].on = false; })).all(false, 9, 47, [0]); crossing(2, restless((w) => bye(w, 1))).all(false, 9, 47, [0]); crossing(2, restless()).all(true, 0, 1);
});

test('he who pays dies before he has paid: the others are told so at once, and not after 45 s', () => {
  const dies = (w) => { let gone = false; w.each = (t) => { const p = w.pages[0]; if (t > 5 && !gone && p.raid) { gone = true; p.co.crossing = () => null; as(w, 0, (raid) => { raid.player.down = false; raid.stats.downs = 9; raid.kill(raid.player, null); }); } }; };
  crossing(3, (w) => { dies(w); w.pages[0].on = false; const { each } = w; w.each = (t) => { if (t > 5) { w.pages[0].co.crossing = () => null; w.pages[0].on = true; } each(t); }; }).all(false, 5, 8, [1, 2]);
});

test('he who pays has slept: what is told him all at once of somebody who has gone home, or whose page is closed, is no company', () => {
  // his page begins after 6 s, and is told in one go all that the others have said until then; what the room has of them now comes last
  const slept = (gone) => (w) => {
    const { room } = w.pages[0], { onPeers } = room, tape = [];
    onPeers((c) => { if (w.now() < 5.9) tape.push(structuredClone(c.peers)); });
    room.onPeers = (f, ...more) => { let off = () => {}; w.time.after(60, () => { for (const peers of tape) f({ peers }); off = onPeers(f, ...more); }); return () => off(); };
    w.each = (t) => { if (t > 5 && gone && w.pages[1].on) { w.pages[1].on = false; gone(w); } };
  };
  let w0; const keep = (gone) => (w) => { w0 = w.pages[0]; slept(gone)(w); }, told = () => { const { n } = w0.co.others[0]; assert.ok(n > 1, 'he has been told more than once: ' + n); };
  crossing(2, keep((w) => w.pages[1].room.presence({ ...Object.fromEntries('plfnasew'.split('').map((k) => [k, null])), v: '1.6', r: 2 })), { late: [6] }).all(false, 6, 9, [0]); told();       // back in the room
  crossing(2, keep((w) => bye(w, 1)), { late: [6] }).all(false, 6, 17, [0]); told();                                                                 // closed
  crossing(2, keep(), { late: [6] }).all(true, 6, 7);                                                                                // and he who is still there is company
});

test('he who pays comes at the last moment: he never pays for himself alone, and nobody crosses without his card', () => {
  let paid = 0, all = 0;
  for (let late = 44; late < 45.85; late += 0.15) for (const [n, latency] of [[2, 80], [2, 250], [3, 120]]) {
    const { when } = crossing(n, null, { late: [late], net: { latency }, slow: 5 }), [lead, ...guests] = when.map((x) => x?.[0]); all++;
    assert.ok(typeof lead === 'boolean' && lead === guests.some(Boolean) && guests.every((g) => typeof g === 'boolean'), `${n} people, ${late.toFixed(2)} s, ${latency} ms: ` + JSON.stringify(when)); if (lead) paid++;
  }
  assert.ok(paid > 5 && paid < all - 5, paid + ' of ' + all + ' times they have crossed');
});

// ------------------------------------------------------------------ the marks
/** Everybody stands in the open near the chief of the eastern saltern; nobody thinks, and the marks are drawn by hand. */
function scene(n, o = {}) {
  const w = pages(n, { map: 'atoll', seed: 11, ...o }), wounds = w.pages.map(() => []), marks = w.pages.map(() => []);
  on('atoll_warning', ({ site: s }) => marks[w.page.me].push({ at: w.now(), foe: s.n, x: s.pulse.x, y: s.pulse.y }));
  for (const p of w.pages) {
    const { raid } = p, take = raid.player.takeHit;
    raid.player.takeHit = function (r, h) { wounds[p.me].push({ at: w.now(), by: h.from?.n }); return take.call(this, r, h); };
    raid.actors = raid.actors.filter((a) => a.kind === 'player');
  }
  const s = w.pages[0].raid.stations[1], [x, y] = w.pages[0].raid.map.nearestFree(s.chief.x + 6 * T, s.chief.y, 6);
  for (const p of w.pages) w.put(p.me, x + p.me * 8, y + p.me * 8);
  w.run(4);
  const draw = (me, i = 1) => as(w, me, (r) => mark(r, r.stations[i], { x: Math.round(r.player.x), y: Math.round(r.player.y), rage: false }));
  return Object.assign(w, { wounds, marks, draw, spot: { x, y } });
}
const { delay } = WATCH.glass, near = (a, b, by = 0.08) => Math.abs(a - b) <= by;

test('a mark is on every page at the same place, and leaves everybody the whole time on his own page', () => {
  const w = scene(4); w.draw(0); w.run(delay + 1.2);
  const [a, ...others] = w.marks.map((l) => l[0]);
  assert.ok(a.x > 8191, 'beyond the places of the older maps: ' + a.x);
  for (const m of others) assert.deepEqual([m?.foe, m?.x, m?.y, m.at - a.at < 0.5], [a.foe, a.x, a.y, true]);
  w.wounds.forEach((l, i) => assert.ok(l.length === 1 && l[0].by === a.foe && near(l[0].at - w.marks[i][0].at, delay), `P${i + 1}: ${JSON.stringify(l)}`));
});
test('whoever has walked out of it, lies on the ground or was away is not hit', () => {
  const w = scene(4); w.draw(0); w.run(0.8);
  w.put(1, w.spot.x + 5 * T, w.spot.y + 5 * T); w.pages[2].raid.player.down = true; w.pages[2].raid.lying = { left: 45, lain: 0, work: [0, 0, 0, 0], mine: [], here: [], seen: 0, none: 0, lost: 0 };
  w.run(delay + 0.5); assert.deepEqual(w.wounds.map((l) => l.length), [1, 0, 0, 1]);
  const v = scene(3), p = v.pages[2]; v.draw(0); v.run(1); as(v, 2, () => p.co.hide(true)); p.on = false; v.run(20); p.on = true; as(v, 2, () => p.co.hide(false)); v.run(5);
  assert.deepEqual(v.wounds.map((l) => l.length), [1, 1, 0], 'what was on the ground before he slept is gone');
});
test('the page of the leader dies: his mark goes on, and the marks of the next one are seen', () => {
  const w = scene(3); w.draw(0); w.run(0.8); w.pages[0].on = false; w.pages[0].room.cut(true, true); w.run(12);
  assert.deepEqual(w.wounds.slice(1).map((l) => l.length), [1, 1]);
  const next = [1, 2].find((i) => w.pages[i].co.link.seat.leads); assert.ok(next);
  w.draw(next); w.run(delay + 1); assert.deepEqual(w.marks.slice(1).map((l) => l.length), [2, 2]);
});
test('a line that hangs: a mark that comes late leaves the whole time, and one that has gone off over there never was', () => {
  for (const [secs, seen] of [[0.6, 1], [1.8, 1], [delay + 0.5, 0], [6, 0]]) {
    const w = scene(3); w.pages[2].room.cut(true, false); w.run(0.1); w.draw(0); w.run(secs); w.pages[2].room.cut(false); w.run(9);
    const [m] = w.marks[2], [h] = w.wounds[2]; assert.deepEqual([!!m, !!h], [!!seen, !!seen], secs + ' s');
    if (m) assert.ok(near(h.at - m.at, delay), `${secs} s: hit ${(h.at - m.at).toFixed(2)} s after he has seen it`);
  }
});

// ------------------------------------------------------------------ the chiefs and the bell
test('the chiefs are as strong as those who are still here make them, and what has been done to them stays done', () => {
  const w = scene(4), hp = (i) => w.pages[i].raid.stations.map((s) => Math.round(s.chief.maxHp)), want = (n) => Object.values(WATCH).map((x) => Math.round(x.hp * COOP.chief[n])), same = (i, n) => hp(i).forEach((v, k) => assert.ok(Math.abs(v - want(n)[k]) <= 2, `P${i + 1} ${v}, ${want(n)[k]}`));
  for (const i of [0, 1, 2, 3]) same(i, 4);
  // somebody puts his page away: the others do not fight for him, and when he is back nobody has been healed by it
  const p = w.pages[3], share = (i) => { const { hp: h, maxHp } = w.pages[i].raid.stations[2].chief; return h / maxHp; }; w.pages[0].raid.stations[2].chief.hp *= 0.7; w.run(1);
  as(w, 3, () => p.co.hide(true)); p.on = false; w.run(2); for (const i of [0, 1, 2]) { same(i, 3); assert.ok(near(share(i), 0.7, 0.04), 'away: ' + share(i)); }
  p.on = true; as(w, 3, () => p.co.hide(false)); w.run(3); for (const i of [0, 1, 2, 3]) { same(i, 4); assert.ok(near(share(i), 0.7, 0.04), 'back: ' + share(i)); }
  w.pages[0].raid.stations[1].chief.hp *= 0.5; w.run(1); bye(w, 3); w.run(14);
  for (const i of [0, 1, 2]) { same(i, 3); const { hp: h, maxHp } = w.pages[i].raid.stations[1].chief; assert.ok(near(h / maxHp, 0.5, 0.04), 'half of him is gone on every page: ' + h / maxHp); }
  w.pages[1].room.cut(true, false); w.run(14); same(1, 1); same(0, 3); assert.ok(w.pages[1].co.alone);
});
test('what one has killed in a world of his own stands up again, and the bell is shut; nobody finds a second relic', () => {
  // a seed in which the second person finds a relic at the first chief, and the first does not
  let seed = 1; while (!(rowOf(seed, 10002).chance(1 / 8) && !rowOf(seed, 10001).chance(1 / 8))) seed++;
  const w = pages(2, { map: 'atoll', seed }), [h, g] = w.pages, open = (p) => p.raid.usable(p.raid.extracts[0]);
  const relics = (p) => p.raid.enemies.filter((a) => a?.loot).flatMap((a) => allItems([a.loot]).filter((it) => it.id.startsWith('relic_')).map((it) => it.id + '#' + it.u));
  for (const { raid } of w.pages) raid.actors = raid.actors.filter((a) => a.kind === 'player');
  w.run(4); g.room.cut(true, false); w.run(5);
  as(w, 1, (r) => { for (const s of r.stations) r.kill(s.chief, r.player); }); w.run(1);
  assert.deepEqual([remaining(g.raid), open(g), remaining(h.raid), open(h)], [0, true, 4, false]);
  const had = relics(g); assert.ok(had.length);
  g.room.cut(false); assert.ok(w.until(() => remaining(g.raid) === 4, 20) !== null); assert.equal(open(g), false);
  w.run(2); as(w, 0, (r) => { for (const s of r.stations) r.kill(s.chief, r.player); }); w.run(2);
  assert.deepEqual([remaining(g.raid), open(g), remaining(h.raid), open(h)], [0, true, 0, true]);
  assert.deepEqual(relics(g), had); assert.ok(!relics(h).some((x) => x.startsWith('relic_chain')), 'everybody has a lot of his own');
});

// ------------------------------------------------------------------ 灯台の錠箱
test('two at the chest of the pier in the same moment: it opens once for all, everybody finds the same in it on his own page, and a mate who comes later just opens it', () => {
  for (const net of [{}, { latency: 250, jitter: 80, loss: 0.05 }]) {
    const w = pages(3, { map: 'atoll', seed: 23, calm: true, net }), chest = (i) => w.pages[i].raid.containers.find((c) => c.lock?.id === CHEST.lock), c = chest(0), map = w.pages[0].raid.map, lost = [];
    const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => map.reachable(c.tx + x, c.ty + y)), ids = (i) => allItems([chest(i).grid]).map((it) => it.id + 'x' + (it.n || 1)).sort().join();
    assert.ok(free.length > 1);
    w.pages.forEach((p, i) => { const [x, y] = free[i % free.length]; w.put(i, c.x + x * T, c.y + y * T); });
    w.run(1.5); const was = ids(0);
    for (const i of [0, 1]) as(w, i, (raid) => { startUnlock(raid, chest(i)); raid.unlocking.need = 2 + i * 0.05; });
    w.run(4, (p) => { if (p.raid.state !== 'play') lost.push(p.me); });
    for (const i of [0, 1, 2]) { assert.ok(chest(i).lock.open, 'open for P' + (i + 1)); assert.equal(ids(i), was); assert.equal(w.pages[i].raid.unlocking, null); }
    assert.ok(w.pages[0].raid.looting?.obj === chest(0) && (w.pages[0].raid.stats.unlocked || 0) === 1);
    assert.ok((w.pages[1].raid.stats.unlocked || 0) <= 1 && !w.pages[2].raid.stats.unlocked);
    as(w, 2, (raid) => raid.openContainer(chest(2))); assert.equal(w.pages[2].raid.looting?.obj, chest(2)); assert.deepEqual(lost, []);
  }
});
