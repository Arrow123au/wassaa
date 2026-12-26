// node --test tests/calls.test.mjs — 合図 (js/ui/callui.js, js/net/coraid.js). First on one page: which word fits and what place it means. Then two to four pages over the stand-in for
// the room (copages.mjs): every word arrives once, in turn and at its place, one a second is all that anybody gets to hear of anybody, and nothing in the raid changes by it.
// How it looks and how the hands do it: tests/calls.e2e.mjs, tests/hudlayout.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../js/config.js';
import { emit, on } from '../js/core/events.js';
import { Input } from '../js/core/input.js';
import { makeRng } from '../js/core/util.js';
import { MAPS } from '../js/data/maps.js';
import { TICKS } from '../js/net/codec.js';
import { giveUp } from '../js/raid/down.js';
import { CALLS, ROUND, canCall, fieldAt, fitting, foeInLine, placeOf } from '../js/ui/callui.js';
import { pages } from './copages.mjs';

const HERE = 0, FOE = 1, WAIT = 2, HELP = 4, LOOT = 5, T = TILE, ALL = [0, 1, 2, 3, 4, 5, 6, 7];
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * n pages in one raid, with nobody else in it, and what each has been told: heard(me, seat) → [{ kind, x, y, at }]. say(me, kind, x, y): what js/ui/callui.js does when a hand has chosen a word.
 */
function company(n, o = {}) {
  const w = pages(n, { calm: true, ...o }), log = [];
  on('call', (e) => log.push({ me: w.page.me, seat: e.a.seat, of: e.a === w.page.raid.party[e.a.seat], kind: e.kind, x: e.x, y: e.y, at: w.now() }));
  w.run(1);
  const say = (me, kind, x = 700 + kind * 333, y = 2100 - kind * 111) => { w.page = w.pages[me]; emit('call', { a: w.page.raid.player, kind, x, y }); w.page = null; };
  return { w, log, say, heard: (me, seat) => log.filter((c) => c.me === me && c.seat === seat) };
}
const kinds = (l) => l.map((c) => c.kind).join('');
const strike = (w, me) => { const { raid } = w.pages[me], p = raid.player; w.page = w.pages[me]; p.body.hp.chest = 0; p.diedOf = 'chest'; raid.kill(p, null); w.page = null; };

// ------------------------------------------------------------------ one page
test('eight words, and what travels is their number; every one has its place round the ring', () => {
  assert.deepEqual(CALLS.map((c) => c.word), ['ここへ', '敵だ', '待て', '行こう', '助けて', '物資がある', '了解', 'ありがとう']);
  assert.deepEqual(ALL.filter((k) => CALLS[k].at), [0, 1, 4, 5], 'these leave a mark'); assert.deepEqual(ALL.filter((k) => CALLS[k].bad), [1, 4], 'these sound like danger');
  assert.deepEqual([...ROUND].sort(), ALL); assert.deepEqual(ROUND.slice(0, 4), [FOE, HELP, HERE, LOOT], 'what is said in need lies on the side of the button');
});

test('ここへ: where the gun points, at most 12 m away and never behind a wall, on all four maps', () => {
  for (const map of Object.keys(MAPS)) {
    const { w } = company(2, { map }), { raid } = w.pages[0], p = raid.player, m = raid.map, rng = makeRng(5);
    let short = 0, whole = 0;
    for (let n = 0; n < 1500; n++) {
      do { p.x = rng.range(T, m.pxW - T); p.y = rng.range(T, m.pxH - T); } while (m.blocksMove(Math.floor(p.x / T), Math.floor(p.y / T)));
      p.aim = rng.range(-Math.PI, Math.PI);
      const q = placeOf(raid, HERE), d = far(p, q);
      assert.ok(d <= 12 * T + 0.01 && (d < 1 || Math.abs(Math.sin(Math.atan2(q.y - p.y, q.x - p.x) - p.aim)) < 1e-6), 'in the line of the gun');
      assert.ok(m.raySight(p.x, p.y, q.x, q.y) && !m.blocksSight(Math.floor(q.x / T), Math.floor(q.y / T)), `${map}: the mark at ${q.x.toFixed(0)},${q.y.toFixed(0)} stands behind a wall of ${p.x.toFixed(0)},${p.y.toFixed(0)}`);
      if (d > 12 * T - 1) whole++; else short++;
      for (const k of [WAIT, 3, HELP, 6, 7]) assert.deepEqual(placeOf(raid, k), { x: p.x, y: p.y }, 'the others mean where I stand');
    }
    assert.ok(short > 100 && whole > 100, `${map}: ${short} at a wall, ${whole} in the open`);
  }
});

/** Two people on the open quay of the port, and enemies wherever a test wants them. */
function quay() {
  const c = company(2), { raid } = c.w.pages[0], p = raid.player; p.x = 30.5 * T; p.y = 71.5 * T; p.aim = 0; raid.interactTarget = null;
  const foe = (dx, dy, more = {}) => { const a = raid.spawnAI('stray', p.x + dx * T, p.y + dy * T, { role: 'patrol' }); Object.assign(a, { x: p.x + dx * T, y: p.y + dy * T, seenByPlayer: true, ...more }); return a; };
  return { ...c, raid, p, foe };
}

test('敵だ: the enemy whom I see near the line of my gun, where he stands at this moment; and the cursor of a mouse is as far as it goes', () => {
  const { raid, p, foe } = quay(), open = placeOf(raid, FOE);
  assert.equal(foeInLine(raid), null); assert.ok(far(p, open) > 10 * T, 'nobody there: where the gun points');
  const a = foe(6, 2.4), b = foe(9, 1); foe(5, 0, { seenByPlayer: false }); foe(5, 0.1, { dead: true }); foe(4, 2.7); foe(-3, 0.2);
  assert.equal(foeInLine(raid), b, 'the one nearest to the line; not one whom I do not see, a dead one, one farther off or behind me');
  const q = placeOf(raid, FOE); assert.deepEqual(q, { x: b.x, y: b.y }); b.x += 5 * T; assert.notDeepEqual(placeOf(raid, FOE), q); assert.deepEqual(q, { x: p.x + 9 * T, y: p.y + T }, 'the place is what I have seen, it does not go with him');
  b.dead = true; assert.equal(foeInLine(raid), a); a.dead = true; assert.equal(foeInLine(raid), null);
  assert.equal(fitting(raid), HERE);
  raid.cam = { x: p.x, y: p.y, zoom: 1.25, vw: 800, vh: 600 }; const m = Input.state.mouse, was = { ...m };
  Object.assign(m, { active: true, x: 400 + 4 * T * 1.25, y: 300 }); assert.ok(Math.abs(placeOf(raid, HERE).x - p.x - 4 * T) < 0.5, 'at the cursor'); m.x = 799; assert.ok(far(p, placeOf(raid, HERE)) <= 12 * T); Object.assign(m, was);
});

test('物資がある: the box, the body or the parcel I stand at; and what fits what I look at', () => {
  const { raid, p, foe } = quay(), box = raid.containers.find((c) => !c.lock);
  assert.equal(fitting(raid), HERE);
  for (const type of ['container', 'corpse', 'ground', 'cache']) {
    const obj = { x: p.x + 20, y: p.y + 9 }; raid.interactTarget = { type, obj };
    assert.deepEqual(placeOf(raid, LOOT), { x: obj.x, y: obj.y }, type); assert.equal(fitting(raid), LOOT, type);
  }
  for (const type of ['door', 'switch', 'help']) { raid.interactTarget = { type, obj: { x: 1, y: 1 } }; assert.equal(fitting(raid), HERE, type); assert.ok(far(p, placeOf(raid, LOOT)) > T); }
  raid.interactTarget = { type: 'container', obj: box }; assert.equal(fitting(raid), LOOT, 'nobody has looked into it yet');
  raid.interactTarget = { type: 'corpse', obj: { x: p.x, y: p.y, loot: { items: [] } } }; assert.equal(fitting(raid), HERE, 'nothing is left there');
  const a = foe(5, 1); raid.interactTarget = { type: 'container', obj: box }; assert.equal(fitting(raid), FOE, 'whoever may shoot comes first'); a.dead = true;
  p.down = true; assert.equal(fitting(raid), HELP); assert.deepEqual(placeOf(raid, HERE), { x: p.x, y: p.y }, 'nobody points with a gun from the ground'); p.down = false;
});

test('the field finds a place wherever it is asked, and in the picture', () => {
  const safe = { l: 0, r: 0, t: 0, b: 0 };
  for (const [w, h] of [[320, 568], [568, 320], [390, 844], [844, 390], [1180, 820], [280, 400]]) for (const how of [() => 0, () => 5, (x, y) => (y > h / 2 ? 2 : 3)]) {
    const f = fieldAt(w, h, safe, { x: w - 30, y: 90, r: 24 }, how, () => 0);
    assert.ok(f && f.x >= 0 && f.y >= 0 && f.x + 2 * f.w + 4 <= w && f.y + 4 * f.h + 12 <= h, `${w}x${h}: ${JSON.stringify(f)}`);
    if (Math.min(w, h) >= 390) assert.ok(how() || (f.w >= 88 && f.h >= 48), 'large enough where there is room');
  }
});

// ------------------------------------------------------------------ over the line
test('every word arrives once, in turn and at its place, on every page, over a line that loses and shuffles', () => {
  for (const n of [2, 3, 4]) {
    const { w, log, say, heard } = company(n, { net: { latency: 90, jitter: 40, loss: 0.2, stall: 0.03, stallMs: 500 } }), sent = [], late = [], people = w.pages.map((p) => p.me);
    for (const kind of ALL) for (const me of people) { sent.push({ me, kind, at: w.now(), x: 700 + kind * 333 + me, y: 2100 - kind * 111 }); say(me, kind, 700 + kind * 333 + me); w.run(1.6 / n); }
    w.run(3);
    assert.equal(log.length, n * n * 8); assert.ok(log.every((c) => c.of), 'said by the figure of this page');
    for (const me of people) for (const seat of people) {
      const l = heard(me, seat); assert.equal(kinds(l), '01234567', `page ${me} of seat ${seat}`);
      l.forEach((c, k) => { const s = sent.find((q) => q.me === seat && q.kind === k); assert.ok(Math.abs(c.x - s.x) <= 1 && Math.abs(c.y - s.y) <= 1, 'at its place'); if (me !== seat) late.push(c.at - s.at); });
    }
    late.sort((a, b) => a - b); const half = late[late.length >> 1]; assert.ok(half < 0.35, `${n} people: half of the words within ${half.toFixed(2)} s`);
  }
});

test('the leader of the raid goes out in the middle of it, and the others go on calling', () => {
  const { w, say, heard } = company(3);
  say(1, 0); w.run(1.2); w.pages[0].raid.end('extracted', w.pages[0].raid.extracts[0]); w.run(0.5); say(2, FOE); w.run(1.2); w.pages[0].on = false; w.pages[0].room.leave(); say(1, HELP); w.run(1.2); say(2, 6); w.run(3);
  assert.deepEqual([kinds(heard(2, 1)), kinds(heard(1, 2))], ['04', '16']); assert.equal(kinds(heard(0, 1)), '0', 'whoever is out hears nothing any more');
});

test('one a second is all that anybody gets to hear of anybody, whatever his page says', () => {
  const { w, say, heard } = company(3), apart = (l) => l.slice(1).every((c, i) => c.at - l[i].at >= 0.99);
  for (let i = 0; i < 10; i++) { say(1, i % 8); w.run(0.1); }
  w.run(6);
  for (const me of [0, 2]) { const l = heard(me, 1); assert.ok(l.length >= 1 && l.length <= 2 && l[0].kind === 0 && apart(l), `ten in a second: ${kinds(l)}`); }
  // … and he says of ten more that they were called seconds apart
  const { link } = w.pages[1].co; for (let i = 0; i < 7; i++) { say(1, i); link.list.at(-1).at -= Math.round((7 - i) * 1.05 * TICKS); }
  const since = heard(0, 1).length; w.run(6);
  const l = heard(0, 1).slice(since); assert.ok(l.length <= 3 && apart(l), `seven at once: ${kinds(l)} at ${l.map((c) => c.at.toFixed(1))}`); assert.equal(kinds(l).at(-1), '6', 'the newest are what counts');
  say(2, 3); w.run(1); assert.equal(kinds(heard(0, 2)), '3', 'the others are heard all the same');
});

test('a word that we do not have is nothing; a place off the map is moved into it', () => {
  const { w, log, say, heard } = company(2), m = w.pages[0].raid.map;
  for (const kind of [8, 9, 15]) { say(1, kind, 500, 500); w.run(1.1); }
  assert.equal(log.filter((c) => c.me === 0).length, 0);
  say(1, FOE, 16383, 16383); w.run(1.5); const [c] = heard(0, 1); assert.deepEqual([c.kind, c.x, c.y], [FOE, m.pxW - 1, m.pxH - 1]);
  assert.equal(w.pages[0].co.link.stats.broken, 0);
});

test('nobody hears the dead, nor whoever is out; from the ground he is heard as ever', () => {
  const { w, say, heard } = company(3);
  strike(w, 1); assert.ok(w.pages[1].raid.player.down); w.run(0.5); say(1, HELP); w.run(1.2); assert.deepEqual([kinds(heard(0, 1)), kinds(heard(2, 1))], ['4', '4']); assert.ok(canCall(w.pages[1].raid));
  giveUp(w.pages[1].raid); w.run(0.5); assert.ok(w.pages[1].raid.player.dead && !canCall(w.pages[1].raid)); say(1, HELP); w.run(1.5); assert.equal(heard(0, 1).length, 1, 'dead');
  const { raid } = w.pages[2]; assert.ok(canCall(raid)); raid.end('extracted', raid.extracts[0]); w.run(0.3); assert.ok(!canCall(raid)); say(2, 0); w.run(1.5); assert.equal(heard(0, 2).length, 0, 'out');
  assert.ok(!canCall(w.pages[0].raid), 'and with nobody left there is nobody to call');
});

test('whoever is switched off is silent for the whole evening, and nothing of it is made up for; all others are heard', () => {
  const { w, say, heard } = company(3), { raid } = w.pages[0], a = raid.party[1];
  assert.equal(raid.line.hears(a), true); raid.line.hears(a, false); assert.equal(raid.line.hears(a), false); assert.equal(raid.line.hears(raid.party[2]), true);
  for (const kind of [0, 1, 4]) { say(1, kind); say(2, kind); w.run(1.2); }
  assert.deepEqual([kinds(heard(0, 1)), kinds(heard(0, 2))], ['', '014']);
  raid.line.hears(a, true); w.run(2); say(1, 6); w.run(1); assert.equal(kinds(heard(0, 1)), '6'); raid.line.hears(a, false);
  const next = company(3), line = next.w.pages[0].raid.line, b = next.w.pages[0].raid.party[1];      // the next raid with the same people
  next.say(1, 2); next.say(2, 2); next.w.run(1); assert.deepEqual([line.hears(b), kinds(next.heard(0, 1)), kinds(next.heard(0, 2))], [false, '', '2']);
  line.hears(b, true); assert.ok(!JSON.stringify(next.w.pages[0].profile).includes('peer1'), 'it is not in the save');
});

test('while my line is cut nobody hears me, and a short gap is made up for; whoever has been away from his page is not told what was called long ago', () => {
  const { w, say, heard } = company(2), page = w.pages[1];
  page.room.cut(true); assert.ok(w.until(() => page.raid.line.state === 'cut', 6) !== null); assert.ok(!canCall(page.raid)); say(1, FOE); w.run(2); page.room.cut(false); w.run(2.5);
  assert.equal(kinds(heard(0, 1)), '1'); assert.ok(canCall(page.raid));
  const c = company(3), [, , asleep] = c.w.pages;
  asleep.on = false; c.say(1, 0); c.w.run(2); c.say(1, HELP); c.w.run(12); c.say(1, FOE); c.w.run(2); asleep.on = true; c.w.run(4);
  assert.deepEqual([kinds(c.heard(0, 1)), kinds(c.heard(2, 1))], ['041', '1']);
});

test('it is a radio and no voice: enemies hear nothing of it, it costs nothing and teaches nothing', () => {
  /** The same quarter of a minute with calls from everybody and without. The page that leads the raid is the one on which enemies hear and think. */
  const spell = (loud) => {
    const w = pages(2, { seed: 21, net: { latency: 60 } }), noises = [], [{ raid }] = w.pages, was = raid.emitNoise; w.run(1);
    raid.emitNoise = function (...a) { noises.push(a); return was.apply(this, a); };
    let told = 0; on('call', () => told++);
    for (let i = 0; i < 15; i++) { for (const p of loud ? w.pages : []) { w.page = p; emit('call', { a: p.raid.player, kind: i % 8, ...placeOf(p.raid, i % 8) }); w.page = null; } w.run(1); }
    return { told, left: { noises: noises.map(([x, y, r, kind]) => [x, y, r, kind]), foes: raid.actors.filter((a) => a.kind !== 'player').map((a) => [a.name, a.state, a.x, a.y, a.aim, a.hp]), stats: raid.stats,
      people: w.pages.map((p) => [p.raid.player.hp, p.raid.player.stamina, p.raid.player.body.water, p.profile.skills, p.profile.xp, p.profile.stats]) } };
  };
  const quiet = spell(false), loud = spell(true);
  assert.ok(quiet.told === 0 && loud.told > 40, `${loud.told} told`); assert.ok(quiet.left.foes.length > 5 && quiet.left.noises.length > 5); assert.deepEqual(loud.left, quiet.left);
});
