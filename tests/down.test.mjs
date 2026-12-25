// node --test tests/down.test.mjs — down instead of dead, and helped up again (js/raid/down.js). First one page with figures moved by hand, then two to four pages over
// the stand-in for the room: all ways into it and out of it, and that no trouble of the line costs anybody his kit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COOP, RAID, TILE } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { newItem } from '../js/game/itemutil.js';
import { beginRaid } from '../js/game/profile.js';
import { DEED } from '../js/game/skills.js';
import { bleeds, condition } from '../js/raid/body.js';
import { downLeft, giveUp, helped, startHelp, stopHelp } from '../js/raid/down.js';
import { counts } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { showThrow } from '../js/raid/throw.js';
import { empty, hands, pages, somebody } from './copages.mjs';

const T = TILE, DT = 1 / 30, D = COOP.down;
/** A raid of n on one page, without anybody else in it. All stand beside each other on the open road along the quay, wherever the draw of the entry would have put them. */
function one(n = 2, o = {}) {
  clearAll();
  const p = somebody(), r = new Raid({ mapDef: 'port', inv: beginRaid(p), profile: p, seed: 11, party: n, ...o }), heard = [];
  empty(r); r.party.forEach((a, i) => { a.x = (30.5 + i) * T; a.y = 71.5 * T; });
  for (const k of ['down', 'up', 'help', 'heal', 'loot_close', 'extract_cancel', 'death']) on(k, (e) => heard.push(k + (e.phase ? ' ' + e.phase : '')));
  const input = hands();
  return { r, p: r.player, mates: r.party.filter((a) => a.remote), heard, input, run: (s, each) => { for (let i = 0; i < Math.round(s / DT); i++) { each?.(); r.update(DT, input); } } };
}
const strike = (r, k = 'chest') => { r.player.body.hp[k] = 0; r.player.diedOf = k; r.kill(r.player, null); };
const near = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);

// ------------------------------------------------------------------ one page
test('who goes down, and who is dead', () => {
  const goes = (n, set = () => {}, o) => { const g = one(n, o); set(g); strike(g.r); assert.equal(g.p.dead, !g.p.down); assert.equal(g.r.state, g.p.down ? 'play' : 'dying'); return g.p.down; };
  assert.equal(goes(2), true); assert.equal(goes(4), true);
  assert.equal(goes(1), false, 'alone as ever'); assert.equal(goes(2, () => {}, { trial: true }), false);
  for (const [k, v] of [['dead', true], ['down', true], ['away', true], ['left', true], ['silent', 10.1]]) {
    assert.equal(goes(2, ({ mates: [a] }) => { a[k] = v; }), false, 'nobody is left who could come: ' + k);
    assert.equal(goes(3, ({ mates: [a] }) => { a[k] = v; }), true, 'one is, though the other: ' + k);
  }
  assert.equal(goes(2, ({ mates: [a] }) => { a.silent = 9; }), true, 'he may be heard again');
  assert.equal(goes(2, ({ r }) => { r.tide = { t: 0, acc: 0 }; }), false, 'not in the white tide');
  assert.equal(goes(2, ({ r }) => { r.stats.downs = D.times; }), false, 'twice, and then no more');
});

test('why it is over at once: he is told where somebody is still in the raid and cannot come; whoever has long been alone knows it', () => {
  const why = (n, set = () => {}, o) => { const g = one(n, o); set(g); strike(g.r); g.run(6); assert.equal(g.r.state, 'dead'); return g.r.result; };
  for (const [k, v, told] of [['down', true, true], ['away', true, true], ['silent', 10.1, true], ['dead', true, false], ['left', true, false]]) assert.equal(why(2, ({ mates: [a] }) => { a[k] = v; }).left, told, k);
  assert.equal(why(3, ({ mates: [a, b] }) => { a.dead = b.down = true; }).left, true, 'one of them lies there: he may have been helped up a moment ago, so it takes three seconds more');
  assert.equal(why(2, ({ r }) => { r.stats.downs = D.times; }).left, false, 'the third time: that he has been told before');
  assert.equal(why(2, ({ r }) => { r.tide = { t: 0, acc: 0 }; }).left, false);
  for (const [n, o] of [[1], [2, { trial: true }]]) assert.ok(!('left' in why(n, () => {}, o)), 'alone nothing of it is in the result');
});

test('whatever I was doing ends, and on the ground there is nothing to do but crawl', () => {
  const { r, p, heard, input, run } = one(2), box = r.containers.find((c) => !c.lock);
  p.x = box.x; p.y = box.y + T; r.openContainer(box); p.heal = { t: 0, total: 9, it: newItem('med_bandage') }; p.reload = { t: 0, total: 2 }; p.swap = { t: 0, total: 1, to: 1 };
  r.extracting = { ex: r.extracts[0], t: 3, last: 4 }; input.state.fire = true; p.bleed = 1; p.body.heavy.legL = 1;
  strike(r); run(0.1);
  assert.deepEqual([r.looting, p.heal, p.reload, p.swap, p.toss, r.extracting, r.unlocking, r.interactTarget], [null, null, null, null, null, null, null, null]);
  for (const k of ['down', 'heal cancel', 'loot_close', 'extract_cancel']) assert.equal(heard.filter((h) => h === k).length, 1, k);
  const hp = p.hp, water = p.body.water, from = { x: p.x, y: p.y }, shots = r.stats.shots, noises = r.noises.length;
  Object.assign(input.state, { move: { x: 1, y: 0 }, sprint: true, aimActive: true, aimMag: 1, aim: { x: 0, y: 1 } }); for (const k of ['reload', 'heal', 'interact', 'swap', 'throw', 'tapshot']) input.press(k);
  run(3);
  const way = Math.hypot(p.x - from.x, p.y - from.y);
  assert.ok(way > 20 && way <= D.speed * 3 + 1, `crawled ${way.toFixed(0)} px`);
  assert.deepEqual([p.hp, p.body.water, r.stats.shots, r.noises.length, p.heal, p.reload], [hp, water, shots, noises, null, null]);
  assert.ok(r.inDanger()); near(downLeft(r), D.s - 3.1, 0.1);
  Object.assign(input.state, { fire: false, aimActive: false, move: { x: 0, y: 0 } });
});

test('nobody turns on him, nothing hits him, and nobody stumbles over him; for a moment not even when he is up again', () => {
  const { r, p, run } = one(2), foe = r.spawnAI('stray', p.x + 3 * T, p.y, { role: 'patrol' });
  foe.hp = foe.maxHp; r.actors = r.actors.filter((a) => a !== foe || true);
  assert.ok(r.hostile(foe, p)); strike(r); assert.ok(!r.hostile(foe, p) && !counts(p));
  r.actors = r.actors.filter((a) => a !== foe);
  r.lying.lain = 9; const [a] = r.party.filter((x) => x.remote); a.x = p.x + 20; a.y = p.y;
  assert.ok(helped(r, a)); assert.ok(counts(p) && !r.hostile(foe, p), 'a moment of mercy'); run(1.6); assert.ok(r.hostile(foe, p));
});

test('the time runs while somebody could come, and stands still while he is at work', () => {
  const { r, p, mates: [a], run } = one(2);
  strike(r); run(10); near(downLeft(r), D.s - 10, 0.1);
  a.x = p.x + 30; a.y = p.y; a.doing = 'help'; run(4); near(downLeft(r), D.s - 10, 0.1); assert.equal(r.lying.by, a);
  a.x = p.x + 4 * T; run(1); near(downLeft(r), D.s - 11, 0.1); assert.equal(r.lying.by, null, 'from over there he does nothing');
  a.x = p.x + 30; run(0.5); a.doing = ''; run(D.s - 11 - 0.2); assert.ok(p.down); run(0.4);
  assert.ok(p.dead && !p.down && r.lying === null && r.state === 'dying'); assert.deepEqual([r.stats.downs, r.stats.how], [1, 'chest']);
  run(3); assert.equal(r.result.state, 'dead'); assert.equal(r.result.downs, 1);
});

test('when nobody can come any more', () => {
  for (const [what, set] of [['dead', { dead: true }], ['down himself', { down: true }], ['out', { left: true, gone: 'out' }]]) {
    const { r, p, mates: [a], run } = one(2); strike(r); run(1); Object.assign(a, set); run(0.1); assert.ok(p.dead, what + ': then it is over'); assert.ok(r.stats.left, 'though he had time: he is told why');
    run(3); assert.equal(r.result.left, true);
  }
  const { r, p, mates: [a, b], run } = one(3); strike(r); Object.assign(a, { dead: true }); run(1); assert.ok(p.down, 'one is still there'); Object.assign(b, { left: true, gone: 'out' }); run(0.1); assert.ok(p.dead);
  for (const [what, set, s] of [['his page is closed', { left: true, gone: 'lost' }, 0.1], ['he has left the raid', { left: true, gone: 'quit' }, 0.1], ['his page is away', { away: true }, 12.1], ['nothing is heard of him', { silent: 3 }, 12.1]]) {
    const g = one(2); strike(g.r); g.run(5); Object.assign(g.mates[0], set); g.run(s - 0.09); if (s > 1) { assert.ok(g.p.down); near(downLeft(g.r), D.s - 5, 0.1); } g.run(0.2);
    assert.ok(!g.p.down && !g.p.dead, what + ': the line costs nobody his kit'); near(g.p.body.hp.chest, g.p.body.max.chest * D.alone, 0.2); assert.deepEqual(g.heard.filter((h) => h === 'up' || h === 'down'), ['down', 'up']);
  }
  const g = one(3); strike(g.r); Object.assign(g.mates[0], { dead: true }); Object.assign(g.mates[1], { away: true }); g.run(5); Object.assign(g.mates[1], { away: false }); g.run(1); assert.ok(g.p.down); near(g.r.lying.left, D.s - 1, 0.1);
});

test('whoever had left before I fell has not been taken away from me: when all who are still here lie there it is over, as if he had died', () => {
  const falls = (a, b) => { const g = one(3), [x, y] = g.mates; Object.assign(x, a); strike(g.r); g.run(1); assert.ok(g.p.down); Object.assign(y, { down: true, rest: 40 }); b?.(g, x); return g; };
  for (const a of [{ dead: true }, { left: true, gone: 'out' }, { left: true, gone: 'quit' }, { left: true, gone: 'lost' }]) { const g = falls(a); g.run(2.8); assert.ok(g.p.down, JSON.stringify(a)); g.run(0.4); assert.ok(g.p.dead, JSON.stringify(a)); g.run(3); assert.equal(g.r.result.left, true); }
  // but if it happens while I lie there I get up, also when he had been away before and had come back
  for (const gone of ['quit', 'lost']) {
    const g = falls({}, (_, x) => Object.assign(x, { left: true, gone })); g.run(0.1); assert.ok(!g.p.down && !g.p.dead, gone);
    const h = falls({ left: true, gone: 'lost' }, (o, x) => { x.left = false; o.run(0.5); Object.assign(x, { left: true, gone }); }); h.run(0.1); assert.ok(!h.p.down && !h.p.dead, gone + ', once more');
  }
});

test('up again: what he is like then', () => {
  const { r, p, mates: [a], heard } = one(2), b = p.body;
  Object.assign(b.hp, { head: 4, belly: 0, legL: 10 }); b.frac.armL = 1; b.heavy.legL = 1; b.light.armR = 50; p.bleed = 2; p.bledBy = a;
  strike(r); r.lying.lain = 9; a.x = p.x + 40; a.y = p.y;
  assert.ok(helped(r, a));
  near(b.hp.head, b.max.head * D.up); near(b.hp.chest, b.max.chest * D.up); assert.deepEqual([b.hp.belly, b.hp.legL, b.frac.armL], [0, 10, 1], 'what is broken stays broken');
  assert.deepEqual([bleeds(b), p.bleed, p.bledBy, p.down, r.lying, r.state], [0, 0, null, false, null, 'play']); assert.deepEqual(p.fit, condition(b)); assert.deepEqual(heard, ['down', 'up']);
  b.hp.head = b.max.head; strike(r); r.lying.lain = 9; assert.ok(helped(r, a)); near(b.hp.head, b.max.head, 0.01);
  strike(r); assert.ok(p.dead, 'the third time'); assert.equal(r.stats.downs, 2);
});

test('nobody is believed who cannot have done it', () => {
  const g = one(3), { r, p, mates: [a, b], run } = g; a.x = b.x = p.x + 30; a.y = b.y = p.y;
  assert.ok(!helped(r, a), 'I stand'); strike(r);
  assert.ok(!helped(r, a), 'so fast nobody is'); run(D.help - 1); assert.ok(!helped(r, a));
  a.doing = 'help'; run(D.help / 2 + 0.1); a.doing = ''; assert.ok(!helped(r, p) && !helped(r, {}) && !helped(r, null));
  for (const [k, v] of [['down', true], ['dead', true], ['away', true], ['left', true], ['x', p.x + 97]]) { const was = a[k]; a[k] = v; assert.ok(!helped(r, a), k); a[k] = was; }
  assert.ok(helped(r, a)); assert.ok(!helped(r, a), 'once');
  for (const k of ['down', 'dead', 'away']) {   // … but whoever has fallen in the moment in which he says it has done it, if he was at work until then
    const h = one(3), [c] = h.mates; c.x = h.p.x + 30; c.y = h.p.y; strike(h.r); h.run(3); c.doing = 'help'; h.run(D.help - 1.5); c[k] = true; assert.ok(helped(h.r, c), k); assert.ok(!h.p.down);
  }
});

test('giving up', () => {
  const { r, p, run } = one(2); assert.ok(!giveUp(r)); strike(r); run(1); assert.ok(giveUp(r) && p.dead && r.state === 'dying'); assert.ok(!giveUp(r)); assert.equal(r.stats.left, false, 'that was himself');
  const g = one(2); strike(g.r); g.run(1); g.r.end('mia'); g.run(1); assert.deepEqual([g.r.result.state, g.r.result.downs, g.heard.includes('up')], ['mia', 1, false], 'or through the menu');
});

test('it was there before the white tide came: it does not touch him; and it goes on where it was', () => {
  const { r, p, run } = one(2, { timeLimit: 5 }); r.t = 3; strike(r); run(4); assert.ok(r.tide && p.down); const hp = p.hp; run(10); assert.equal(p.hp, hp); assert.ok(p.down);
});

test('I help somebody: whom, from where, and what puts an end to it', () => {
  const g = one(3), { r, p, mates: [a, b], run, input, heard } = g, at = (m, d) => { m.x = p.x + d; m.y = p.y; };
  a.name = 'シオ'; b.name = 'ナギ'; at(a, 40); at(b, 50); run(0.1); assert.equal(r.interactTarget?.type === 'help', false);
  a.down = b.down = true; run(0.1); assert.deepEqual([r.interactTarget.type, r.interactTarget.obj, r.interactTarget.label], ['help', a, 'シオを助け起こす']);
  at(a, 300); run(0.1); assert.equal(r.interactTarget.obj, b); at(a, 40);
  const begin = () => { stopHelp(r); run(0.1); input.press('interact'); run(0.1); assert.equal(r.helping?.to, a); heard.length = 0; };
  begin(); assert.equal(r.interactTarget.label, '助け起こしている…'); run(0.6); input.press('interact'); run(0.1); assert.equal(r.helping, null, 'pressed again'); assert.deepEqual(heard, ['help cancel']);
  for (const [what, set, undo] of [
    ['he crawls away', () => at(a, RAID.interactRange + a.r + 36), () => at(a, 40)], ['he is up', () => { a.down = false; }, () => { a.down = true; }], ['he is dead', () => { a.dead = true; }, () => { a.dead = false; }],
    ['his page is away', () => { a.away = true; }, () => { a.away = false; }], ['I have shot', () => { p.fireCd = 0.2; }, () => {}], ['I treat myself', () => { p.heal = { t: 0, total: 5, it: newItem('med_bandage') }; }, () => { p.heal = null; }],
    ['I run', () => { input.state.move.x = -1; input.state.sprint = true; }, () => { input.state.move.x = 0; input.state.sprint = false; p.stamina = 100; at(a, 40); at(b, 50); }],
  ]) { begin(); set(); run(0.4); assert.equal(r.helping, null, what); assert.ok(heard.includes('help cancel'), what); undo(); run(0.3); at(a, 40); at(b, 50); }   // (whoever has run slides on a little)
  begin(); b.down = false; strike(r); assert.ok(p.down && r.helping === null, 'I go down myself'); r.lying.lain = 9; assert.ok(helped(r, b)); b.down = true;
  begin(); run(D.help - 0.3); assert.ok(r.helping); run(0.4); assert.equal(r.helping, null); assert.ok(heard.includes('help done') && !heard.includes('help cancel')); assert.equal(r.stats.helps, 0, 'his page has the last word');
  assert.equal(r.interactTarget.obj, b, 'he is given a moment'); a.down = false; run(0.1); assert.equal(r.stats.helps, 1); assert.ok(heard.includes('help up'));
  a.down = true; run(0.1); assert.equal(r.interactTarget.obj, a);
  assert.ok(!startHelp(r, p) && !startHelp(r, { remote: true, down: true, x: p.x, y: p.y, r: 14, away: true }));
});

test('it is a lesson in 手当て, once for each of them', () => {
  const { r, p, mates: [a], run, input } = one(2); a.x = p.x + 30; a.y = p.y;
  const help = () => { a.down = true; run(0.1); input.press('interact'); run(D.help + 0.3); a.down = false; run(0.2); };
  help(); assert.deepEqual([r.stats.helps, r.deeds.raw.heal], [1, DEED.help]); help(); assert.deepEqual([r.stats.helps, r.deeds.raw.heal], [2, DEED.help]);
});

// ------------------------------------------------------------------ several pages
/** Beside each other, away from the entry's exits, and everybody has heard of everybody. */
const beside = (w, d = 40) => { const { x, y } = w.pages[0].raid.player; w.pages.forEach((p, i) => { if (i) w.put(i, x + d * i, y); }); w.run(2.5); };
/** The nearest place with open ground to its right, whatever the map looks like. */
const open = ({ map, player: { x, y } }) => {
  const tx = Math.floor(x / T), ty = Math.floor(y / T), free = (i, j) => [-1, 0, 1].every((v) => [-2, -1, 0, 1, 2, 3, 4, 5].every((u) => map.walkable(i + u, j + v)));
  for (let r = 0; r < 40; r++) for (let i = tx - r; i <= tx + r; i++) for (let j = ty - r; j <= ty + r; j++) if (Math.max(Math.abs(i - tx), Math.abs(j - ty)) === r && free(i, j)) return [(i + 0.5) * T, (j + 0.5) * T];
};
const fall = (w, me) => { const p = w.pages[me]; w.page = p; strike(p.raid); w.page = null; return p.raid; };

test('over the line: he falls, I see it, I help him, he stands', () => {
  for (const net of [{}, { latency: 250, jitter: 60, loss: 0.05 }]) {
    const w = pages(2, { calm: true, net }), [a, b] = w.pages; beside(w); assert.ok(w.mate(0, 1) && !w.mate(0, 1).down);
    fall(w, 1); assert.ok(b.raid.player.down); const seen = w.until(() => w.mate(0, 1).down, 2); assert.ok(seen !== null && seen < 1.2, 'seen after ' + seen);
    w.run(1); near(w.mate(0, 1).rest, downLeft(b.raid), 2); assert.deepEqual(w.told(0).slice(-1), ['down 1']);
    a.input.press('interact'); w.run(1); assert.ok(a.raid.helping && b.raid.lying.by); const left = downLeft(b.raid); w.run(3); assert.equal(downLeft(b.raid), left);
    assert.ok(w.until(() => !b.raid.player.down, 4) !== null); assert.ok(!b.raid.player.dead); near(b.raid.player.body.hp.chest, b.raid.player.body.max.chest * D.up, 0.5);
    assert.ok(w.until(() => !w.mate(0, 1).down, 2) !== null); w.run(0.2); assert.equal(a.raid.stats.helps, 1); assert.deepEqual(w.told(0).slice(-2), ['down 1', 'up 1']);
    assert.deepEqual([b.raid.stats.downs, b.raid.stats.helps, a.raid.stats.downs], [1, 0, 0]);
  }
});

test('over the line: trouble with it costs nobody his kit', () => {
  const up = (w, me) => !w.pages[me].raid.player.down && !w.pages[me].raid.player.dead;
  { const w = pages(2, { calm: true }); beside(w); fall(w, 1); w.run(3); w.pages[1].room.cut(true); assert.ok(w.until(() => up(w, 1), 14) !== null, 'my line is gone'); assert.ok(w.pages[1].co.alone); }
  { const w = pages(2, { calm: true }); beside(w); fall(w, 1); w.run(3); w.pages[0].on = false; w.pages[0].room.leave(); assert.ok(w.until(() => up(w, 1), 20) !== null, 'he closes his page without a word'); }
  { const w = pages(2, { calm: true }); beside(w); fall(w, 0); w.run(3); w.pages[1].co.hide(true); w.pages[1].on = false; assert.ok(w.until(() => up(w, 0), 20) !== null, 'he puts it away'); }
  { const w = pages(2, { calm: true }); beside(w); fall(w, 1); w.run(1); w.pages[0].raid.end('mia'); assert.ok(w.until(() => up(w, 1), 20) !== null, 'he leaves through the menu'); }
  { const w = pages(3, { calm: true }); beside(w); fall(w, 1); w.run(2); w.pages[0].co.hide(true); w.pages[0].on = false; w.run(6); assert.ok(w.pages[1].raid.player.down, 'the third is still there'); near(downLeft(w.pages[1].raid), D.s - 8, 1);
    assert.notEqual(w.pages[1].raid.world === 'own', w.pages[2].raid.world === 'own', 'and one of the two leads'); w.pages[2].input.press('interact'); assert.ok(w.until(() => up(w, 1), 8) !== null); }
});

test('over the line: the room takes none of my words, so nobody sees me lie there: the time stands still, and I get up by myself. Nobody goes on alone for it, nor stays lost', async () => {
  for (const n of [2, 3]) {
    const w = pages(n, { calm: true }), b = w.pages[1], { presence } = b.room, slowly = async (s) => { for (let i = 0; i < s * 2; i++) { w.run(0.5); await new Promise((r) => { setTimeout(r, 0); }); } };      // (what a room answers comes between two frames)
    beside(w); b.room.presence = () => Promise.reject(new Error('a test: not now')); await slowly(4); assert.equal(b.raid.line.mute, true); fall(w, 1); assert.ok(b.raid.player.down); await slowly(6);
    assert.ok(b.raid.player.down); assert.ok(downLeft(b.raid) > D.s - 2, 'nobody can come: ' + downLeft(b.raid)); await slowly(8); assert.ok(!b.raid.player.down && !b.raid.player.dead, n + ' people');
    assert.ok(w.told(0).includes('lost 1') && !w.told(0).includes('down 1') && b.raid.line.state === 'ok' && !b.co.alone);
    b.room.presence = presence; await slowly(3); assert.equal(b.raid.line.mute, false); assert.ok(w.told(0).includes('found 1') && !w.mate(0, 1).left && !w.mate(0, 1).silent); assert.ok(w.pages.every((p) => !p.co.alone));
    fall(w, 1); await slowly(4); assert.ok(b.raid.player.down && downLeft(b.raid) < D.s - 3 && w.mate(0, 1).down, 'and now it runs');
  }
});

test('over the line: one of three has gone long before, by the menu or because he has closed his page: when the last of the others falls both of them are dead', () => {
  for (const how of ['menu', 'closed']) {
    const w = pages(3, { calm: true }), [a, b, c] = w.pages; w.run(1.5);
    if (how === 'menu') { w.page = c; c.raid.end('mia'); w.page = null; w.run(3); } else { c.co.hide(true); c.room.leave(); c.on = false; w.run(125); }
    assert.ok(a.raid.party[2].left && b.raid.party[2].left, how); fall(w, 0); w.run(4); assert.ok(a.raid.player.down); fall(w, 1); w.run(1); assert.ok(b.raid.player.down, 'the other one may have been helped up a moment ago'); w.run(3.2);
    assert.deepEqual([a.raid.player.dead, b.raid.player.dead, ...[a, b].map((p) => p.raid.stats.downs)], [true, true, 1, 1], how);
  }
});

test('over the line: when all of them are down, dead or out', () => {
  const over = (w, me) => w.pages[me].raid.player.dead;
  { const w = pages(2, { calm: true }); beside(w); fall(w, 0); fall(w, 1); assert.ok(w.pages.every((p) => p.raid.player.down), 'at the same moment, each believes in the other'); w.run(2); assert.ok(over(w, 0) && over(w, 1));
    for (const i of [0, 1]) assert.deepEqual([w.mate(i, 1 - i).dead, w.mate(i, 1 - i).down], [true, false], 'the dead do not lie there waiting as well'); }
  { const w = pages(2, { calm: true }); beside(w); fall(w, 1); w.run(2); w.pages[0].raid.end('extracted', w.pages[0].raid.extracts[0]); w.run(2); assert.ok(over(w, 1), 'he has gone home'); assert.equal(w.pages[0].raid.result.home, 0); }
  { const w = pages(3, { calm: true }); beside(w); fall(w, 1); w.run(1); fall(w, 0); w.run(2); assert.ok(w.pages[0].raid.player.down && w.pages[1].raid.player.down);
    w.pages[2].input.press('interact'); assert.ok(w.until(() => !w.pages[0].raid.player.down || !w.pages[1].raid.player.down, 9) !== null); assert.ok(!over(w, 0) && !over(w, 1)); }
});

// ------------------------------------------------------------------ where it could break: each of these was a hole once
const SLOW = { latency: 250, jitter: 60, loss: 0.05 }, isUp = (w, me) => !w.pages[me].raid.player.down && !w.pages[me].raid.player.dead, lies = (w, me) => w.pages[me].raid.player.down;
/** Page `by` begins to help as soon as he sees the other one lying there. Gives false if he did not get to it. */
const begins = (w, by, to) => { if (w.until(() => w.mate(by, to).down, 3) === null) return false; w.run(0.1); w.pages[by].input.press('interact'); w.run(0.1); return w.pages[by].raid.helping?.to === w.mate(by, to); };

test('over the line: he falls just after he has helped somebody: that one can come to him now, so he goes down and is not dead', () => {
  for (const [after, net] of [[0, {}], [0.2, {}], [0.7, SLOW]]) {
    const w = pages(2, { calm: true, net }), [a, b] = w.pages; beside(w); fall(w, 1); assert.ok(begins(w, 0, 1));
    assert.ok(w.until(() => !a.raid.helping, 7) !== null); w.run(after); fall(w, 0); assert.ok(lies(w, 0), 'after ' + after);
    assert.ok(w.until(() => isUp(w, 1), 3) !== null); w.run(1); assert.ok(lies(w, 0)); near(downLeft(a.raid), D.s, 3);
    assert.ok(begins(w, 1, 0)); assert.ok(w.until(() => isUp(w, 0), 8) !== null); w.run(0.7); assert.deepEqual([a.raid.stats.helps, b.raid.stats.helps], [1, 1]);
  }
  const g = one(2); g.mates[0].down = true; g.mates[0].raised = 2; strike(g.r); g.run(1); assert.ok(g.p.down); g.run(1.2); assert.ok(g.p.dead, 'but he did not get up');
});

test('over the line: the helper falls in the last second of his work: he had done it, and one of the two is up. Before that both are dead', () => {
  for (const third of [false, true]) for (const [t, done] of [[D.help - 1.3, false], [D.help - 0.9, true], [D.help - 0.1, true]]) {
    const w = pages(2, { calm: true }), [a, b] = w.pages; beside(w); if (third) a.raid.stats.downs = D.times; fall(w, 1); assert.ok(begins(w, 0, 1));
    assert.ok(w.until(() => a.raid.helping.t > t - 0.05, 6) !== null); fall(w, 0); w.run(1.5);
    assert.deepEqual([isUp(w, 1), b.raid.player.dead, lies(w, 0), a.raid.player.dead], [done, !done, done && !third, !done || third], `${t} s, ${third ? 'and it was his third time' : ''}`);
  }
});

test('over the line: two help him, and both fall right after it: what each of them has done is remembered', () => {
  const w = pages(4, { calm: true }), [a, , c, d] = w.pages; beside(w, 24); w.put(3, a.raid.player.x + 400, a.raid.player.y); w.run(1); fall(w, 0); assert.ok(begins(w, 1, 0)); w.run(2); assert.ok(begins(w, 2, 0)); w.run(1); fall(w, 1); assert.ok(lies(w, 1));
  assert.ok(w.until(() => c.raid.helping.t > D.help - 0.25, 6) !== null); Object.assign(a.room.net, { stall: 1, stallMs: 1000 }); w.run(0.15); a.room.net.stall = 0; w.until(() => !c.raid.helping, 1); fall(w, 2); d.raid.end('extracted', d.raid.extracts[0]);
  w.run(2.5); assert.ok(isUp(w, 0)); assert.ok(lies(w, 1) && lies(w, 2));
});

test('over the line: all of them lie there as he sees it, but one has just been helped up: he waits for the word of it', () => {
  for (const cut of [false, true]) {
    const w = pages(3, { calm: true }), [a, b, c] = w.pages; beside(w); w.put(0, b.raid.player.x + 200, b.raid.player.y); w.run(1); fall(w, 0); fall(w, 1); assert.ok(begins(w, 2, 1));
    assert.ok(w.until(() => c.raid.helping.t > D.help - 0.3, 6) !== null); if (cut) a.room.cut(true);
    w.until(() => isUp(w, 1), 2); fall(w, 2); if (cut) { w.run(1.5); a.room.cut(false); } w.run(2.5);
    assert.ok(isUp(w, 1)); assert.ok(lies(w, 0), 'he is not dead'); assert.ok(lies(w, 2)); fall(w, 1); w.run(4); assert.ok(w.pages.every((p) => p.raid.player.dead), 'and now it is over for all of them');
  }
  // … and whoever is hit in that moment goes down and is not dead at once
  const g = one(3); for (const a of g.mates) a.down = true; strike(g.r); assert.ok(g.p.down); g.run(1); g.mates[0].down = false; g.run(3); assert.ok(g.p.down); g.mates[0].down = true; g.run(2.9); assert.ok(g.p.down); g.run(0.2); assert.ok(g.p.dead);
});

test('over the line: his last words come all at once: what he had done before he fell counts', () => {
  for (const what of ['down', 'dead', 'away']) for (const after of [0.05, 0.15, 0.3]) {
    const w = pages(3, { calm: true }), [a, b, c] = w.pages; beside(w); w.put(2, a.raid.player.x + 400, a.raid.player.y); w.run(1); if (what === 'dead') a.raid.stats.downs = D.times;
    fall(w, 1); assert.ok(begins(w, 0, 1)); assert.ok(w.until(() => a.raid.helping.t > D.help - 0.25, 6) !== null);
    Object.assign(b.room.net, { stall: 1, stallMs: 1000 }); w.run(0.15); b.room.net.stall = 0; w.until(() => !a.raid.helping, 1); w.run(after);
    if (what === 'away') { a.co.hide(true); a.on = false; } else fall(w, 0);
    c.raid.end('extracted', c.raid.extracts[0]); w.run(2.5);
    assert.ok(isUp(w, 1), `${what} ${after} s after it: ${b.raid.player.dead ? 'dead' : 'down'}`); near(b.raid.player.body.hp.chest, b.raid.player.body.max.chest * D.up, 0.5);
  }
});

test('over the line: two lie there, and his word comes in one breath with that he is down, dead or out himself: it counts all the same', () => {
  for (const what of ['down', 'dead', 'out']) {
    const w = pages(4, { calm: true, net: { jitter: 0 } }), [a, b] = w.pages, { x, y } = a.raid.player; w.put(1, x + 36, y); w.put(2, x + 72, y); w.put(3, x + 400, y); w.run(2.5); if (what === 'dead') a.raid.stats.downs = D.times;
    fall(w, 1); fall(w, 2); assert.ok(begins(w, 0, 1)); assert.ok(w.until(() => a.raid.helping.t > D.help - 0.2, 6) !== null);
    b.room.net.latency = 1000; w.run(0.1); b.room.net.latency = 80; assert.ok(w.until(() => !a.raid.helping, 1) !== null); if (what === 'out') a.raid.end('extracted', a.raid.extracts[0]); else fall(w, 0);
    w.run(2.5); assert.ok(isUp(w, 1), what); assert.ok(lies(w, 2));
  }
});

test('over the line: nothing is heard of one of them for some seconds in the middle of it: the work goes on, and he hears of it afterwards', () => {
  for (const thumb of [0, 1]) for (const line of [0, 1]) for (const [at, gap] of [[0.5, 3], [2, 4], [4, 3], [2.5, 6]]) {
    const w = pages(2, { calm: true }), [a, b] = w.pages; let broken = 0; beside(w); fall(w, 1); b.input.state.move = { x: thumb, y: 0 }; assert.ok(begins(w, 0, 1)); on('help', (e) => { if (e.phase === 'cancel') broken++; });
    assert.ok(w.until(() => a.raid.helping.t > at, 6) !== null); w.pages[line].room.cut(true); w.run(gap - 0.1); assert.ok(w.mate(0, 1).silent > 0 && lies(w, 1)); w.run(0.1); w.pages[line].room.cut(false);
    w.run(Math.max(0, D.help - at - gap) + 1); assert.ok(isUp(w, 1), `line ${line} for ${gap} s, ${at} s after the beginning${thumb ? ', and his thumb is on the stick' : ''}`); assert.equal(broken, 0);
  }
  // … but it is not begun with somebody of whom nothing is heard
  const { r, p, mates: [a], run, input } = one(2); a.x = p.x + 40; a.y = p.y; a.down = true; a.silent = 3; run(0.1); assert.equal(r.interactTarget?.type === 'help', false); assert.ok(!startHelp(r, a));
  a.silent = 0; run(0.1); input.press('interact'); run(1); a.silent = 3; run(1); assert.ok(r.helping); a.down = false; run(0.1); assert.equal(r.helping, null, 'he stands');
  // … and whoever lies there is not held for ever by somebody who has fallen silent at it
  const g = one(3), [c, d] = g.mates; c.x = g.p.x + 30; c.y = g.p.y; d.x = g.p.x + 400; strike(g.r); c.doing = 'help'; g.run(1); g.input.state.move.x = -1; const { x } = g.p;
  c.silent = 2.6; g.run(1); assert.equal(g.p.x, x); c.silent = 10.1; g.run(1); assert.ok(g.p.x < x - 15); assert.ok(g.p.down);
});

test('over the line: while nothing is heard of him he ends his work and dies: nobody has seen him stop, so it counts', () => {
  for (const [before, after] of [[1.1, 0.9], [0.7, 0.4], [0.6, 0.1]]) {
    const w = pages(2, { calm: true }), [a] = w.pages, line = (cut) => { for (const p of w.pages) p.room.cut(cut); }; beside(w); a.raid.stats.downs = D.times; fall(w, 1); assert.ok(begins(w, 0, 1));
    assert.ok(w.until(() => a.raid.helping.t > D.help - before, 6) !== null); line(true); w.until(() => !a.raid.helping, 2); w.run(after); fall(w, 0); assert.ok(a.raid.player.dead);
    w.run(4 - before - after); assert.ok(lies(w, 1) && w.mate(1, 0).silent > 0); line(false); w.run(2.5);
    assert.ok(isUp(w, 1), `the line went ${before} s before the end, he died ${after} s after it`);
  }
  // … but whoever is seen on his feet beside me when he is heard again, and not at it any more, has stopped
  const { r, p, mates: [a], run } = one(2); strike(r); a.x = p.x + 30; a.y = p.y; a.doing = 'help'; run(4.5); a.silent = 2.6; run(1); a.silent = 0; a.doing = ''; run(0.1); a.down = true; run(0.1); assert.ok(p.dead);
});

test('over the line: whoever leads goes, sleeps or falls in the middle of it: that has nothing to do with the two on the ground', () => {
  const lead = (w) => w.pages.filter((p) => p.on && p.raid.world === 'own' && !p.raid.result).map((p) => p.me);
  for (const [what, go] of [['goes home', (p) => p.raid.end('extracted', p.raid.extracts[0])], ['closes his page', (p) => { p.on = false; p.room.leave(); }], ['puts it away', (p) => { p.co.hide(true); p.on = false; }], ['loses his line', (p) => p.room.cut(true)], ['falls', (p, w) => fall(w, p.me)], ['dies', (p, w) => { p.raid.stats.downs = D.times; fall(w, p.me); }]]) {
    const w = pages(3, { calm: true }), [a, b, c] = w.pages; beside(w); assert.deepEqual(lead(w), [0]); fall(w, 1); w.run(3); const left = downLeft(b.raid); assert.ok(begins(w, 2, 1)); w.run(2); go(a, w); w.run(1);
    assert.ok(b.raid.lying.by && c.raid.helping, what); near(downLeft(b.raid), left, 1); assert.ok(w.until(() => isUp(w, 1), 4) !== null, what); w.run(1.5); assert.deepEqual([c.raid.stats.helps, w.mate(2, 1).down], [1, false], what); w.run(6);
    assert.deepEqual(lead(w).filter((i) => i || what !== 'loses his line'), what === 'falls' ? [0] : [1], what);
  }
  // he lies there himself, and his page goes to sleep and comes back: his time has stood still, and he is helped by the one who leads now
  const w = pages(3, { calm: true }), [a] = w.pages; beside(w); fall(w, 0); w.run(5); a.co.hide(true); a.on = false; w.run(8); assert.deepEqual(lead(w), [1]); assert.ok(!begins(w, 1, 0) || w.pages[1].raid.helping === null, 'an empty page cannot be helped');
  a.on = true; a.co.hide(false); w.run(1); assert.ok(lies(w, 0)); near(downLeft(a.raid), D.s - 6, 1.5); assert.ok(begins(w, 1, 0)); assert.ok(w.until(() => isUp(w, 0), 8) !== null);
  // … and whoever helps puts his page away in the middle: it goes on when he is back
  const v = pages(2, { calm: true }), [h, l] = v.pages; beside(v); fall(v, 1); assert.ok(begins(v, 0, 1)); v.run(2); h.co.hide(true); h.on = false; v.run(6); assert.ok(lies(v, 1) && l.raid.lying.none > 4); h.on = true; h.co.hide(false); assert.ok(v.until(() => isUp(v, 1), 8) !== null);
  near(l.raid.player.body.hp.chest, l.raid.player.body.max.chest * D.up, 0.5);
});

test('over the line: two help the same one: he is up after the first of them, and both have done it if they were about as fast', () => {
  for (const [later, helps] of [[0.05, [1, 1]], [1.5, [1, 0]]]) {
    const w = pages(3, { calm: true }), [a, b, c] = w.pages; beside(w, 24); w.put(1, a.raid.player.x + 24, a.raid.player.y); w.run(1); fall(w, 1); w.until(() => w.mate(0, 1).down && w.mate(2, 1).down, 3); w.run(0.1); const from = w.now(); a.input.press('interact'); w.run(later); c.input.press('interact'); w.run(0.2); assert.ok(a.raid.helping && c.raid.helping);
    assert.ok(w.until(() => isUp(w, 1), 8) !== null); near(w.now() - from, D.help, 0.7); w.run(1); assert.deepEqual([a.raid.stats.helps, c.raid.stats.helps], helps, 'the second ' + later + ' s later'); assert.equal(c.raid.helping, null); assert.equal(b.raid.stats.downs, 1);
  }
});

test('over the line: the third one leaves through an exit while one is helped, and whoever lies in his exit does not hold him up', () => {
  const w = pages(3, { calm: true }), [, , c] = w.pages, ex = c.raid.extracts.find((e) => e.kind === 'always'); beside(w); fall(w, 1); assert.ok(begins(w, 0, 1));
  w.put(2, ex.x + ex.w / 2, ex.y + ex.h / 2); w.run(1); assert.ok(c.raid.extracting); w.until(() => c.raid.result, 8); assert.equal(c.raid.result.state, 'extracted'); assert.ok(w.until(() => isUp(w, 1), 6) !== null && isUp(w, 0));
  const v = pages(3, { calm: true }), x = v.pages[1].raid.extracts.find((e) => e.kind === 'always'); v.pages.forEach((p, i) => v.put(i, x.x + x.w / 2 + 6 * i, x.y + x.h / 2)); v.run(2); fall(v, 1); assert.ok(v.until(() => v.pages[0].raid.result && v.pages[2].raid.result, 8) !== null); v.run(1);
  assert.ok(v.pages[1].raid.player.dead, 'they have gone without him'); assert.deepEqual(v.pages.map((p) => p.raid.result?.state), ['extracted', undefined, 'extracted']);
});

test('over the line: where the enemies are thought for, too, nobody turns on him for a moment', () => {
  const w = pages(2, { calm: true }), [a, b] = w.pages; beside(w); const m = w.mate(0, 1), foe = { faction: 'stray' };
  fall(w, 1); assert.ok(begins(w, 0, 1)); assert.equal(a.raid.world, 'own'); assert.ok(w.until(() => !m.down, 8) !== null);
  assert.ok(!a.raid.hostile(foe, m)); w.run(1.2); assert.ok(!a.raid.hostile(foe, m)); w.run(0.5); assert.ok(a.raid.hostile(foe, m) && a.raid.hostile(foe, a.raid.player)); assert.ok(isUp(w, 1) && b.raid.hostile(foe, b.raid.player));
});

test('over the line: he goes on crawling until he sees that he is being helped, and that does not take him out of reach', () => {
  for (const net of [{}, SLOW]) for (const d of [30, 44]) {
    const w = pages(2, { calm: true, net, seed: 8 }), [a, b] = w.pages; w.put(0, ...open(a.raid)); beside(w, d); fall(w, 1); b.input.state.move = { x: 1, y: 0 };
    w.until(() => w.mate(0, 1).down, 3); const { x } = w.mate(0, 1); w.put(0, x - d, a.raid.player.y); w.run(0.1); a.input.press('interact'); w.run(0.1); assert.ok(a.raid.helping, 'from ' + d);
    const from = b.raid.player.x; assert.ok(w.until(() => isUp(w, 1), 8) !== null, `from ${d} px, ${net.latency || 80} ms`); assert.ok(b.raid.player.x - from > 5, 'he did crawl');
    assert.equal(w.log.filter((l) => l.me === 0 && l.k === 'help' && l.phase === 'cancel').length, 0);
  }
});

/** Something bursts at my feet, thrown by an enemy who is gone by then. */
const burst = (r, id, by = r.spawnAI('stray', r.player.x + 4 * T, r.player.y, { role: 'patrol' })) => { const d = newItem(id), { x, y } = r.player; r.actors = r.actors.filter((a) => a !== by); showThrow(r, by, { id: d.id, x, y, tx: x, ty: y, fuse: 0.1 }); };

test('a grenade that fells me does not kill me with its next splinter, and what bursts over somebody who lies there does nothing to him', () => {
  { const { r, p, run, heard } = one(2); burst(r, 'th_frag_heavy'); run(1); assert.ok(p.down && !p.dead, 'one burst, many splinters'); assert.equal(heard.filter((h) => h === 'down').length, 1); assert.equal(r.stats.downs, 1); }
  for (const id of ['th_frag_heavy', 'th_fire_can', 'th_gas_tear', 'th_flash_twin']) {
    const { r, p, run } = one(2); strike(r); run(0.5); const was = JSON.stringify([p.body.hp, p.body.fx, p.stun, p.hp]); burst(r, id); run(6);
    assert.ok(p.down, id); assert.equal(JSON.stringify([p.body.hp, p.body.fx, p.stun, p.hp]), was, id); assert.equal(r.blind, null); assert.equal(r.stats.dmgTaken, 0);
  }
  const { r, p, run } = one(2), foe = r.spawnAI('stray', p.x + 4 * T, p.y, { role: 'patrol' }), w = foe.weaponDef(); r.actors = r.actors.filter((a) => a !== foe); strike(r); run(0.5); const was = JSON.stringify(p.body.hp); let whiz = 0; on('whiz', () => whiz++);
  for (let i = 0; i < 20; i++) { r.spawnBullet(foe, foe.x, foe.y, Math.atan2(p.y - foe.y, p.x - foe.x), { dmg: 60, pen: 40 }, w); run(0.1); } assert.ok(p.down); assert.equal(JSON.stringify(p.body.hp), was);
  assert.equal(whiz, 0, 'and what flies over him is not meant for him');
});

test('whoever presses twice in his hurry has pressed once', () => {
  const { r, p, mates: [a], run, input } = one(2); a.x = p.x + 30; a.y = p.y; a.down = true; run(0.1);
  input.press('interact'); run(0.1); input.press('interact'); run(0.2); assert.ok(r.helping); run(0.4); input.press('interact'); run(0.1); assert.equal(r.helping, null, 'and later it means stop');
});

test('two lie beside each other, and one is helped: the time of both stands still, but only one is told that it is about him', () => {
  const { r, p, mates: [a, b], run, input } = one(3); strike(r); b.down = true; b.x = p.x + 40; b.y = p.y; a.x = p.x + 60; a.y = p.y; a.doing = 'help';
  const { x } = p; input.state.move.x = -1; run(1); near(downLeft(r), D.s, 0.1); near(p.x, x, 2); assert.deepEqual([r.lying.by, r.lying.near], [null, a], 'and nobody crawls away from him: who is meant is only a guess');
  a.x = p.x + 10; run(0.1); assert.equal(r.lying.by, a); a.doing = ''; run(1); assert.ok(p.x < x - 20); assert.deepEqual([r.lying.by, r.lying.near], [null, null]);
});

test('whoever helps in an exit does not go home in the middle of it', () => {
  const { r, p, mates: [a], run, input, heard } = one(2), ex = r.extracts.find((e) => e.kind === 'always'); p.x = ex.x + ex.w / 2; p.y = ex.y + ex.h / 2; a.x = p.x + 30; a.y = p.y; a.down = true;
  run(RAID.extractTime - 2); const { t } = r.extracting; input.press('interact'); run(D.help - 0.3); assert.ok(r.helping); near(r.extracting.t, t, 0.1); run(0.5); assert.equal(r.helping, null); a.down = false; assert.equal(r.state, 'play');
  run(1.6); assert.equal(r.state, 'play'); run(0.5); assert.equal(r.state, 'extracted'); assert.ok(!heard.includes('extract_cancel'));
});

test('over the line: his last seconds do not get longer because the clock of a guest is set back', () => {
  const w = pages(2, { calm: true }), [, b] = w.pages; beside(w); b.raid.stats.downs = D.times; fall(w, 1); assert.equal(b.raid.state, 'dying'); w.run(0.5); b.raid.t -= 20; b.co.follow = () => {}; w.run(2.1); assert.equal(b.raid.state, 'dead');
});

test('what is heard and felt of it', async () => {
  const [{ G }, { Audio }, { Input }, { emit }, { initPresent, present, presentBegin }] = await Promise.all(['core/state', 'core/audio', 'core/input', 'core/events', 'raid/present'].map((f) => import(`../js/${f}.js`)));
  const { r, p, mates: [a], run } = one(2), log = [], keep = { play: Audio.play, stop: Audio.stop, setHeartbeat: Audio.setHeartbeat }, { haptic } = Input;
  let beat = null, felt = 0;
  Object.assign(Audio, { play: (n, o = {}) => { log.push((o.kind || n) + (o.x === undefined ? '' : ' there')); return true; }, stop: (k) => log.push('stop ' + k), setHeartbeat: (v) => { beat = v; } });
  Input.haptic = () => { felt++; return true; };
  const live = (s) => run(s, () => present(r, DT)), of = (f) => { log.length = felt = 0; f(); return log.filter((n) => n !== 'breath_hurt'); };
  try {
    G.raid = r; initPresent(); presentBegin(r); a.x = p.x + 30; a.y = p.y;
    assert.deepEqual(of(() => { strike(r); live(1); }), ['fall']); assert.equal(felt, 1); assert.equal(beat, 0.55);
    a.doing = 'help'; assert.deepEqual(of(() => live(4)), ['bandage there', 'bandage there'], 'somebody is at work beside me'); assert.equal(beat, 0.3); assert.equal(felt, 0);
    a.doing = ''; of(() => live(D.s - 1 - 9.5)); assert.equal(beat, 1); assert.equal(felt, 1); of(() => live(4)); assert.equal(felt, 4, 'the last ones are counted in the hand');
    a.doing = 'help'; live(0.1); assert.deepEqual(of(() => { helped(r, a); present(r, DT); }), ['cloth', 'swap']); assert.ok(!p.down && beat < 0.5, 'the heart is calmer');
    a.doing = ''; a.down = true;
    assert.deepEqual(of(() => { startHelp(r, a); live(1); }), ['bandage']); assert.deepEqual(of(() => stopHelp(r)), ['stop heal', 'ui_error']);
    startHelp(r, a); assert.deepEqual(of(() => { a.down = false; live(0.1); }), ['stop heal'], 'somebody else was quicker: that is no mistake');
    a.down = true; startHelp(r, a); assert.deepEqual(of(() => live(D.help + 0.2)), ['stop heal']); assert.deepEqual(of(() => { a.down = false; live(0.1); }), ['ui.equip']); assert.equal(felt, 1);
    assert.deepEqual(of(() => emit('mate', { phase: 'down', a })), ['heartbeat', 'heartbeat', 'fall there']); assert.equal(felt, 1);
    a.x = p.x + 60 * T; assert.deepEqual(of(() => emit('mate', { phase: 'down', a })), ['heartbeat', 'heartbeat'], 'however far off he is');
    assert.deepEqual(of(() => { emit('down', { a, killer: null }); emit('up', { a, by: p }); }), [], 'only what happens to me');
  } finally { Object.assign(Audio, keep); Input.haptic = haptic; G.raid = null; }
});
