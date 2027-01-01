// node --test tests/coworld.test.mjs — the world that several pages share (js/net/coworld.js): a guest shows the raid that the host thinks, and
// can go on with it at any moment. Real raids over real lines (js/net/link.js on tests/fakeroom.mjs), and every page has a clock of its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../js/config.js';
import { clearAll, emit, on } from '../js/core/events.js';
import { angleDiff, clamp, makeRng } from '../js/core/util.js';
import { allItems } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { throwNumber } from '../js/net/catalog.js';
import { EVENT_TYPES, EXITS, FOES } from '../js/net/codec.js';
import { World, packWorld } from '../js/net/coworld.js';
import { Link } from '../js/net/link.js';
import { bearing, medFor } from '../js/raid/ai.js';
import { isLocked, startUnlock } from '../js/raid/lock.js';
import { Raid } from '../js/raid/raid.js';
import { tuneIn } from '../js/raid/signal.js';
import { land } from '../js/raid/supply.js';
import { handClock, makeRoom, memoryBus } from './fakeroom.mjs';

const T = TILE, FPS = 30, DT = 1 / FPS, PLACES = ['port', 'refinery', 'shipyard', 'cape'];
const IDLE = { state: { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 } }, pressed: () => false };
const troubles = []; console.error = (...a) => { troubles.push(a.map((x) => x?.stack || String(x)).join(' ')); };          // the bus and the raid swallow what goes wrong
const calm = () => assert.deepEqual(troubles.splice(0), []);
const build = (map, seed, o) => { const p = newProfile(); p.flags.tutorial = false; p.level = 10; return new Raid({ mapDef: map, inv: beginRaid(p), profile: p, seed, trial: true, ...o }); };
/** Things without their uids, which differ on every page. */
const things = (list) => list.map((it) => [it.id, it.n, it.d, it.q, it.ld?.a, it.ld?.n, JSON.stringify(it.p || null)].join('|'));
const carried = (a) => allItems([{ items: [...['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].map((k) => a.inv[k]).filter(Boolean), ...a.inv.carry].map((it) => ({ it })) }, a.inv.pockets]);
const gear = (a) => things(carried(a)).join(), kit = (a) => carried(a).map((it) => it.id).sort().join();
const ids = (grid) => grid.items.map((e) => e.it.id).sort().join();
const alive = (raid, f) => raid.enemies.filter((a) => a && !a.dead && (!f || a.faction === f));
const fighting = (raid) => alive(raid).filter((a) => a.brain.state === 'combat');
/** Rivals beside the first strays there are: somebody always shoots. */
const brawl = (raid, n) => alive(raid, 'stray').slice(0, n).forEach((a) => raid.spawnAI('rival', a.x + 260, a.y, { role: 'rival' }));

/** What js/net/coraid.js does for the world, and nothing more: one page with its raid, its line and its World. */
class Page {
  constructor(seat, seats, map, seed, room, time) {
    const raid = this.raid = build(map, seed, { seat, party: seats.length });
    raid.world = seat ? 'shown' : 'own';
    Object.assign(this, { seat, room, rest: [], roles: [], lost: new Set(), still: false, away: false, cost: 0 });
    const me = () => { const a = raid.player; return { x: a.x, y: a.y, face: a.face, aim: a.aim, gait: 'stand', hp: 1, life: 'up', act: '' }; };
    this.link = new Link({ room, clock: () => time.now() / 1000 + 1000 * seat + 17, seats, me: seat, size: [raid.map.pxW, raid.map.pxH], missed: (t) => this.world.missed(t), say: (lead) => ({ me: me(), name: 'p' + seat, world: lead ? packWorld(raid) : null }) });
    this.world = new World(raid, { tell: (type, o) => this.link.tell(type, o), foeShoot: (o) => this.link.foeShoot(o), leads: () => this.link.seat.leads });
  }
  frame() {
    const { link, world, raid } = this;
    for (const e of link.frame()) {
      if (e.type !== 'role') { if (!world.hear(e)) this.rest.push(e); continue; }
      this.roles.push(e.state);
      if (e.state === 'lead' || e.state === 'alone') world.lead(link); else world.follow();
    }
    for (const m of link.others) {
      const a = raid.party[m.seat];
      if (m.state) a.showAt(raid, { x: m.x, y: m.y, aim: m.aim, face: m.face, gait: m.state.gait }, DT);
      if (link.now - m.heard > 3 && !this.lost.has(a)) { this.lost.add(a); emit('mate', { phase: 'lost', a }); } else if (link.now - m.heard < 1 && this.lost.delete(a)) emit('mate', { phase: 'found', a });
    }
    const from = performance.now();
    world.show(link, DT);
    const off = link.raidTime === null ? 0 : link.raidTime - raid.t;       // (after that: the clock of somebody who has slept is still wrong when he sees the world)
    if (Math.abs(off) > 2) raid.t = link.raidTime;
    raid.pace = 1 + clamp(off, -0.1, 0.1);
    if (!this.still) raid.update(DT, IDLE);
    this.cost += performance.now() - from;
  }
  /** Goes to something. The others see him there a moment later. */
  walkTo(o) { const a = this.raid.player; [a.x, a.y] = this.raid.map.nearestFree(o.x, o.y, 3); }
}

/** n people in one raid that has been going for t s, and what every page has seen of the enemies from frame to frame. */
function party(n, map, { seed = 5, t = 90, net = {} } = {}) {
  clearAll();
  const time = handClock(), bus = memoryBus(), rand = makeRng(seed), seats = Array.from({ length: n }, (_, i) => 'peer' + i);
  const pages = seats.map((peer, i) => new Page(i, seats, map, seed, makeRoom({ bus, clock: time, peer, rand, net: { latency: 100, jitter: 20, ...net } }), time));
  const seen = pages.map(() => ({ last: [], rose: [], leapt: [], came: [], shots: 0, died: [], when: [], alerts: [], mates: [] })), g = { pages, seen, now: 0 };
  const whose = (a) => seen[pages.findIndex((p) => p.raid.enemies.includes(a))];
  on('shot', ({ a }) => { if (a.kind === 'ai') whose(a).shots++; }); on('death', ({ a }) => { const s = whose(a); s.died.push(a.n); s.when[a.n] = g.now; });
  on('alert', ({ a, level }) => { if (level === 'combat') whose(a).alerts.push([g.now, a.n]); });
  on('pocket', ({ a, c }) => { a.robbed = c.robbed = true; });   // what is the best piece depends on how it has been shot up, and that only the host knows
  on('mate', (e) => { if (e.phase !== 'lost' && e.phase !== 'found') seen[pages.findIndex((p) => p.raid.party.includes(e.a))].mates.push([e.phase, e.a.seat]); });
  for (const p of pages) p.raid.t = t;
  const look = (p, s) => p.raid.enemies.forEach((a, i) => {
    const o = s.last[i];
    if (o && !a.dead && o.dead) s.rose.push(i + 1); else if (o && !a.dead && Math.hypot(a.x - o.x, a.y - o.y) > 30) s.leapt.push([i + 1, g.now]);
    if (!o && a.inv) s.came[i] = gear(a);
    s.last[i] = { x: a.x, y: a.y, dead: a.dead };
  });
  pages.forEach((p, k) => look(p, seen[k]));
  g.run = (s, each = () => {}) => { for (let f = 0; f < Math.round(s * FPS); f++) { g.now += DT; pages.forEach((p, k) => { time.run(1000 * DT / n); if (!p.away) { p.frame(); look(p, seen[k]); } }); each(); } };
  /** The host stands still for a moment, so that the others show what is and not what was. */
  g.halt = () => { const h = pages.find((p) => !p.away && p.link.seat.leads); h.still = true; g.run(1.5); return h; };
  return g;
}

/** Where the world of a guest is another one than that of his host: what each of them would say of it (packWorld), and what lies on the ground and is in it. */
function apart(h, q, loot = true) {
  const [a, b] = [packWorld(h.raid), packWorld(q.raid)], out = [], eq = (what, x, y, ok = JSON.stringify(x) === JSON.stringify(y)) => { if (!ok) out.push(`${what}: ${JSON.stringify(x)} / ${JSON.stringify(y)}`); };
  for (const w of [a, b]) w.later = w.later.map((k, i) => w.foes[w.foes.length - w.later.length + i] && k);        // (who has left has been anybody)
  for (const k of ['doors', 'switches', 'exits', 'locks', 'sx', 'sy', 'signal', 'later']) eq(k, a[k], b[k]);
  eq('until', a.until, b.until, a.until.every((s, i) => !s === !b.until[i] && Math.abs(s - b.until[i]) < 2));      // (he has stood still for a moment, halt)
  eq('supply', a.supply, b.supply, !a.supply === !b.supply && Math.abs(a.supply - b.supply) < 2); eq('signalT', a.signalT, b.signalT, Math.abs(a.signalT - b.signalT) < 4);
  eq('foes', a.foes.length, b.foes.length);
  a.foes.forEach((x, i) => {
    const y = b.foes[i], [m, o] = [h.raid.enemies[i], q.raid.enemies[i]];
    if (typeof x === 'string' && x === y) { eq(`body ${i + 1}`, [m.x, m.y], [o.x, o.y], Math.hypot(m.x - o.x, m.y - o.y) < 3); if (loot) eq(`body ${i + 1}`, ids(m.loot), ids(o.loot), ids(m.loot) === ids(o.loot) || (m.robbed && m.loot.items.length === o.loot.items.length)); return; }
    if (!x || !y || typeof x === 'string' || typeof y === 'string') { eq(`foe ${i + 1}`, x, y); return; }
    eq(`foe ${i + 1}`, x, y, Math.hypot(x.x - y.x, x.y - y.y) < 1 && Math.abs(angleDiff(x.aim, y.aim)) < 0.06 && Math.abs(x.hp - y.hp) < 0.05 && ['alert', 'gun', 'lamp', 'laser'].every((k) => x[k] === y[k]));
  });
  if (loot && a.supply && b.supply) eq('crate', ids(h.raid.supplyDrop.container.grid), ids(q.raid.supplyDrop.container.grid));
  return out;
}

test('a guest sees the raid that the host thinks: places, dead, doors, switches, exits, locks, crate, receiver, and newcomers with the same gear', () => {
  let shots = 0, dead = 0, late = 0; const cost = [0, 0], bad = { latency: 200, jitter: 60, loss: 0.08, stall: 0.02, stallMs: 400 };
  for (const [map, net] of [...PLACES.map((m) => [m]), ['port', bad]]) {
    const g = party(2, map, { net }), [h, q] = g.pages, { raid } = q, done = [];
    const at = (s, f) => done.push([g.now + s, f]), box = raid.locks.findIndex(isLocked), panel = raid.switches[0], exit = raid.extracts.findIndex((e) => e.kind === 'paid');
    h.raid.nextReinforce = 100; h.raid.supplyDropAt = 105;       // these are the host's business alone
    at(3, () => brawl(h.raid, 4)); at(22, () => brawl(h.raid, 2));
    at(5, () => q.walkTo(panel)); at(6, () => raid.flip(panel, raid.player));
    at(6, () => h.walkTo({ x: h.raid.map.doors[0].tx * T, y: h.raid.map.doors[0].ty * T })); at(8, () => h.raid.openVault(h.raid.map.doors[0], h.raid.player));
    at(9, () => q.walkTo(raid.locks[box])); at(10, () => startUnlock(raid, raid.locks[box]));
    if (exit >= 0) { const ex = raid.extracts[exit]; at(38, () => q.walkTo({ x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 })); at(39, () => raid.payFor(ex, raid.player)); }
    if (raid.signal) { at(44, () => q.walkTo(raid.signal.radio)); at(45, () => tuneIn(raid, raid.player)); }
    g.run(64, () => { while (done.length) { const k = done.findIndex((x) => x[0] <= g.now); if (k < 0) break; done.splice(k, 1)[0][1](); } });
    g.halt(); calm();
    const w = packWorld(h.raid), [a, b] = g.seen;
    assert.deepEqual(apart(h, q), [], map);
    assert.ok(w.doors[0] && w.switches[0] && w.locks[box] && w.supply && (exit < 0 || w.exits[exit] === 2) && w.signal === (raid.signal ? 2 : 0), map + ': all of it has happened: ' + JSON.stringify({ ...w, foes: 0 }));
    assert.deepEqual(b.came, a.came, map + ': the same men, from the first moment on'); assert.deepEqual([...b.died].sort(), [...a.died].sort()); assert.deepEqual(b.rose, []);
    assert.ok(Math.abs(a.shots - b.shots) <= 2 + a.shots * 0.03, `${map}: ${b.shots} of ${a.shots} shots`); assert.ok(Math.abs(a.alerts.length - b.alerts.length) < 4);
    assert.deepEqual(a.mates, [['switch', 1], ['lock', 1], ...(exit >= 0 ? [['pay', 1]] : []), ...(raid.signal ? [['switch', 1]] : [])], 'the host is told whose work it was'); assert.deepEqual(b.mates, [['vault', 0]]);
    assert.deepEqual([h.raid.stats.switches, raid.stats.switches], [[], [panel.id]], 'and it stands in the record of the one who did it'); assert.deepEqual([...h.rest, ...q.rest], []);
    shots += a.shots; dead += a.died.length; late += w.later.length; cost[0] += h.cost; cost[1] += q.cost;
  }
  assert.ok(shots > 150 && dead > 15 && late > 20, `there were fights: ${shots} shots, ${dead} dead, ${late} newcomers`);
  assert.ok(cost[1] < cost[0] * 0.8, `who only shows them has less to do: ${cost.map((x) => (x / 5 / 64 / FPS).toFixed(3))} ms a frame`);
});

test('whoever takes over goes on with everybody as he was shown: nobody stands up, nobody jumps, nobody forgets that he was fighting', () => {
  let fights = 0, on2 = 0;
  for (const map of PLACES) for (const seed of [5, 6]) {
    const g = party(3, map, { seed }), [h, q, r] = g.pages, { raid } = q, at = `${map} ${seed}: `;
    q.walkTo(raid.switches[0]); if (raid.signal) h.walkTo(h.raid.signal.radio);
    g.run(3); h.raid.supplyDropAt = 0; brawl(h.raid, 5); raid.flip(raid.switches[0], raid.player); if (raid.signal) tuneIn(h.raid, h.raid.player);
    for (let i = 0; i < 30 && (fighting(h.raid).length < 4 || h.raid.enemies.every((a) => !a.dead)); i++) g.run(0.5);
    h.room.leave(); h.away = true;
    const dead = h.raid.enemies.filter((a) => a.dead).map((a) => a.n), exit = h.raid.extracts.find((e) => e.kind === 'switch')?.openAt, look = () => raid.enemies.map((a) => a && { a, x: a.x, y: a.y, aim: a.aim, hp: a.hp, dead: a.dead, wi: a.wi, state: a.brain.state, call: a.alert });
    let was = look(), step = null;
    for (let i = 0; i < 4 * FPS && !step; i++) { g.run(DT); if (q.link.seat.leads) step = g.now; else was = look(); }
    assert.ok(step && raid.world === 'own', at + 'the next page leads'); assert.equal(raid.enemies.length, was.length);
    raid.enemies.forEach((a, i) => {                             // the first frame in which he thinks for himself
      const b = was[i], who = `${at}foe ${i + 1} (${b.state})`;
      assert.ok(a === b.a && a.dead === b.dead, who); if (a.dead) return;
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 14 && Math.abs(angleDiff(a.aim, b.aim)) < 0.5 && Math.abs(a.hp - b.hp) < 1 && a.wi === b.wi, `${who} goes on from where he is: ${[a.x - b.x, a.y - b.y, angleDiff(a.aim, b.aim), a.hp - b.hp]}`);
      if (b.state !== 'combat') return;
      fights++; if (a.brain.state === 'combat' && a.brain.tgt && !a.brain.tgt.dead) on2++; else assert.ok(['search', 'investigate', 'combat'].includes(a.brain.state), who + ' looks for him: ' + a.brain.state);
    });
    const fought = was.filter((b) => b && !b.dead && b.state === 'combat').map((b) => b.a.n), before = g.seen[1].shots;
    assert.deepEqual(g.seen[1].alerts.filter(([t, n]) => t >= step - 0.01 && t < step + 0.5 && fought.includes(n)), [], at + 'and nobody cries out a second time');
    if (fought.length > 3) { g.run(4); assert.ok(g.seen[1].shots > before, at + 'the shooting goes on'); }
    g.run(12);
    assert.ok(raid.nextReinforce > raid.t && raid.enemies.length <= was.length + 1 + (raid.map.def.wave || [1, 2])[1], at + 'no wave comes at once');   // one there may have been by now: a rival and as many strays as a wave of this map has
    const d = raid.supplyDrop; if (d) assert.ok((!d.calls || d.callAt > d.t - 1) && d.calls <= d.callers, at + 'and they are not all sent to the crate at once');
    if (exit) assert.ok(Math.abs(raid.extracts.find((e) => e.kind === 'switch').openAt - exit) < 1, at + 'the exit comes when it was to come');
    if (raid.signal) assert.equal(raid.signal.stage, r.raid.signal.stage);
    g.halt(); calm();
    assert.deepEqual(apart(q, r), [], at); assert.ok(dead.every((n) => r.raid.enemies[n - 1].dead));
    for (const s of g.seen.slice(1)) assert.deepEqual([s.rose, s.leapt], [[], []], at + 'and the third page has seen nothing of it');
    assert.deepEqual([q.roles, r.roles], [['follow', 'lead'], ['follow', 'follow']]);
  }
  assert.ok(fights > 30 && on2 > fights * 0.7, `${on2} of ${fights} go on fighting the one they fought`);
});

test('a host whose line stops for a moment goes on with his own world, not with the one he once took over', () => {
  const g = party(3, 'port'), [h, q, r] = g.pages, { raid } = q;
  g.run(1); h.room.leave(); h.away = true; g.run(14);
  assert.ok(q.link.seat.leads && q.link.foes.length === raid.settled, 'the line still has them as they stood when he took over');
  const was = q.link.foes.filter((f, i) => Math.hypot(f.x - raid.enemies[i].x, f.y - raid.enemies[i].y) > 60).length;
  assert.ok(was > 5, 'and since then they have gone on');
  q.room.cut(true); g.run(2.2);
  const at = raid.enemies.map((a) => [a.x, a.y]), alarm = raid.nextReinforce;
  assert.deepEqual([q.link.seat.state, raid.world], ['cut', 'shown']); g.run(0.1);
  raid.enemies.forEach((a, i) => assert.deepEqual([a.x, a.y], at[i], 'without a line everybody stands'));
  q.room.cut(false); g.run(0.2);
  assert.deepEqual([q.link.seat.state, raid.world, raid.nextReinforce], ['lead', 'own', alarm]);
  raid.enemies.forEach((a, i) => assert.ok(Math.hypot(a.x - at[i][0], a.y - at[i][1]) < 70, 'on from there: ' + (i + 1)));
  g.run(1); g.halt(); calm(); assert.deepEqual(apart(q, r), []); assert.deepEqual(q.roles, ['follow', 'lead', 'cut', 'lead']);
});

test('two pages that have led apart for a while agree again: the dead, the newcomers, the crate, and what was taken stays taken', () => {
  for (const [map, seed] of [['cape', 5], ['refinery', 7]]) {
    const g = party(3, map, { seed }), [h, q, r] = g.pages, hr = h.raid, qr = q.raid, spots = hr.map.spawnTiles.filter(([x, y]) => Math.hypot(x * T - hr.start[0], y * T - hr.start[1]) > 400);
    g.run(1); h.room.cut(true, true); g.run(13);                 // nobody hears him any more, and he does not know. For 10 s they would still believe him who has died
    assert.ok(h.link.seat.leads && q.link.seat.leads);
    const [a, b] = hr.enemies.filter((o) => !o.dead && !qr.enemies[o.n - 1].dead && o.faction === 'stray').map((o) => o.n - 1);
    hr.kill(hr.enemies[a], null); qr.kill(qr.enemies[b], null);
    qr.enemies[a].god = true;                                    // (they think on both pages, and come to blows with the wardens: that is not to settle this)
    const body = hr.enemies[a].loot, had = body.items.length, taken = body.items.pop().it.id;
    hr.player.x = hr.enemies[a].x; hr.player.y = hr.enemies[a].y; hr.openLoot({ type: 'corpse', obj: hr.enemies[a], grid: body, name: '' });
    land(hr, ...spots[0]); land(qr, ...spots[1]); const gone = hr.supplyDrop.container.grid.items.pop().it.id;
    hr.spawnAI('rival', hr.enemies[a].x, hr.enemies[a].y, { role: 'rival' }); brawl(hr, 1); hr.spawnAI('stray', 600, 600, { role: 'patrol' });
    qr.spawnAI('stray', 700, 700, { role: 'patrol', reinforcement: true }); qr.spawnAI('rival', 800, 800, { role: 'rival' });
    const late = kit(qr.enemies[qr.settled]); g.run(0.5); h.room.cut(false); g.run(7);       // (he says so first, and waits whether the other one knows)
    assert.deepEqual([h.link.seat.host, q.link.seat.host], [1, 1], 'most of them follow the other one');
    const x = hr.enemies[a], d = hr.supplyDrop;
    assert.ok(!x.dead && !qr.enemies[a].dead && !hr.looting, 'where he leads this one lives'); assert.ok(hr.enemies[b].dead);
    assert.equal(hr.enemies.length, qr.enemies.length); assert.equal(kit(hr.enemies[hr.settled]), late, 'the other man under the same number'); assert.equal(hr.enemies[hr.settled].faction, 'stray');
    assert.deepEqual([d.tx, d.ty, hr.containers.filter((c) => c.kind === 'supply').length, hr.map.walkable(...spots[0])], [...spots[1], 1, true], 'the crate stands elsewhere, and only there');
    assert.ok(!ids(d.container.grid).split().includes(gone) && d.container.grid.items.length === qr.supplyDrop.container.grid.items.length - 1, 'what was taken out of it is gone');
    g.halt(); calm(); assert.deepEqual(apart(q, r), []); d.container.grid.items.push(...qr.supplyDrop.container.grid.items.filter((e) => e.it.id === gone).slice(0, 1)); assert.deepEqual(apart(q, h), []);
    hr.world = 'own'; hr.kill(x, null); assert.equal(x.loot.items.length, had - 1, `${taken} does not come back with him`);
  }
});

test('who has slept for a while finds everything as it is by now, also those who have come and died in the meantime', () => {
  for (const map of ['refinery', 'cape']) {
    const g = party(3, map, { seed: 8 }), [h, , r] = g.pages, a = h.raid;
    g.run(1); r.link.hide(true); r.away = true; a.nextReinforce = 0; a.supplyDropAt = 0; g.run(2); brawl(a, 5); g.run(20);
    h.walkTo(a.switches[0]); g.run(1); a.flip(a.switches[0], a.player);
    const late = a.enemies.slice(a.settled); for (const o of late.slice(0, 2)) a.kill(o, null);
    g.run(12); const dead = a.enemies.filter((o) => o.dead && !o.left).length; assert.ok(dead > 4 && late.length > 4, `${dead} ${late.length}`);
    const woke = g.now, comes = a.extracts.find((e) => e.openAt !== null).openAt; r.away = false; r.link.hide(false); g.run(4); g.halt(); calm();
    assert.ok(r.raid.extracts.find((e) => e.openAt !== null).openAt > comes - 0.5, 'an exit on its way is not there before its time');
    assert.deepEqual(apart(h, r, false), [], map);               // (what a rival has carried off meanwhile is still there for him: everybody has boxes of his own)
    assert.deepEqual(g.seen[2].died.filter((n) => g.seen[0].when[n] < woke - 1.2), [], 'and only who dies now is heard');
  }
});

test('a night in which nobody has a good line for long: whoever leads, in the end all of them see the same', () => {
  const SPELLS = [                                               // what befalls a page, how it is well again, and how many seconds that takes at most
    [(p) => { p.link.hide(true); p.away = true; }, (p) => { p.away = false; p.link.hide(false); }, 30], [(p) => { p.away = true; }, (p) => { p.away = false; }, 4],
    [(p) => p.room.cut(true), (p) => p.room.cut(false), 7], [(p) => p.room.cut(true, true), (p) => p.room.cut(false, true), 6],
  ];
  let turns = 0;
  for (const [map, seed] of [['port', 3], ['refinery', 12], ['shipyard', 6], ['cape', 9]]) {
    const g = party(4, map, { seed, t: 60, net: { jitter: 25, loss: 0.02, stall: 0.005 } }), { pages } = g, rand = makeRng(seed + 100), ill = new Map(); let next = 4;
    g.run(115, () => {
      for (const [p, [until, well]] of ill) if (g.now > until) { well(p); ill.delete(p); }
      if (g.now < next || g.now > 72) return;
      next = g.now + 1.5 + 5 * rand();
      const fit = pages.filter((p) => !ill.has(p)), h = fit.find((p) => p.link.seat.leads), p = (rand() < 0.6 && h) || fit[Math.floor(rand() * fit.length)], [sick, well, long] = SPELLS[Math.floor(rand() * 4)];
      if (h && rand() < 0.35) brawl(h.raid, 2);
      if (fit.length > 2) { sick(p); ill.set(p, [g.now + 0.5 + long * rand() ** 2, well]); }                   // (two of them are always well)
    });
    const h = g.halt(); calm(); assert.equal(ill.size, 0);
    for (const p of pages) if (p !== h) assert.deepEqual(apart(h, p, false), [], `${map} ${seed}, page ${p.seat}`);
    turns += pages.reduce((n, p) => n + p.roles.filter((x) => x === 'lead').length, 0);
  }
  assert.ok(turns > 24, turns + ' times somebody else has begun to lead');
});

// ------------------------------------------------------------------ by hand: one page, and every word that comes in is chosen
/** A guest whose line is played by the test: what he tells stands in told, what the bus says in heard. say(w): the host's next message. */
function guest(map, { seed = 5, t = 90, seat = 1 } = {}) {
  clearAll();
  const raid = build(map, seed, { seat, party: 3 }), host = build(map, seed, { seat: 0, party: 3 }), told = [], heard = [], link = { foes: [], world: null };
  raid.world = 'shown'; raid.t = host.t = t;
  const co = { tell: (type, o) => told.push({ type, ...o }), foeShoot: (o) => told.push({ type: 'foeShot', ...o }), leads: () => raid.world === 'own' }, world = new World(raid, co);
  for (const k of ['mate', 'alert', 'radio', 'reload', 'step', 'hit', 'death', 'shot', 'open', 'signal', 'siren', 'heal']) on(k, (e) => { if (!host.actors.includes(e.a) && !host.actors.includes(e.target)) heard.push([k, e]); });
  const say = (w = packWorld(host), dt = DT) => {
    const first = w.foes.length - w.later.length;
    link.world = { seat: 0, ...w }; link.foes = w.foes.map((s, i) => ({ x: 0, y: 0, aim: 0, face: 0, ...(s?.x === undefined ? { state: null, gone: s === 'dead' ? 'dead' : 'out' } : { ...s, face: s.aim, state: s, gone: '' }), kind: i >= first ? w.later[i - first] : null }));
    world.show(link, dt);
  };
  return { raid, host, world, link, told, heard, say, near: (seat, o) => { raid.party[seat].x = o.x; raid.party[seat].y = o.y; }, hear: (type, e) => world.hear({ type, seat: 0, ago: 0, t: raid.t, ...e }), count: (k, f = () => true) => heard.filter((x) => x[0] === k && f(x[1])).length };
}

test('it does not matter whether the word or the world comes first, nor whether a word comes twice', () => {
  for (const first of ['word', 'world']) {
    const g = guest('shipyard'), { raid, host } = g, door = raid.map.doors[0], panel = raid.switches[0], n = raid.locks.findIndex(isLocked), foe = raid.enemies.findIndex((a) => a.faction === 'stray');
    const place = { door: { x: door.tx * T, y: door.ty * T }, switch: panel, lock: raid.locks[n] }, noises = [], is = () => [door.open, panel.on, raid.locks[n].lock.open, raid.enemies[foe].dead];
    const make = raid.emitNoise; raid.emitNoise = function (x, y, r, kind, src) { if (kind === 'door' || kind === 'switch') noises.push([kind, src.seat]); make.call(this, x, y, r, kind, src); };
    const words = () => { for (const k in place) { g.near(2, place[k]); assert.ok(g.hear(k, { seat: 2, n: k === 'lock' ? n : 0, open: true })); } assert.ok(g.hear('died', { foe, by: 2, head: true, helpers: [false, false, true, false], x: raid.enemies[foe].x, y: raid.enemies[foe].y })); };
    const world = () => { host.map.doors[0].open = host.switches[0].on = host.locks[n].lock.open = true; host.kill(host.enemies[foe], null); g.say(); };
    g.say(); if (first === 'word') words(); else world();
    assert.deepEqual(is(), [true, true, true, true]);
    if (first === 'word') { g.say(); assert.deepEqual(is(), [true, true, true, true], 'an older world, without them: nothing closes, nobody gets up'); assert.deepEqual(g.told, []); world(); } else words();
    words(); world(); words(); for (let i = 0; i < 90; i++) { g.say(); raid.update(DT, IDLE); }
    assert.deepEqual(g.heard.filter((x) => x[0] === 'mate').map(([, e]) => [e.phase, e.a.seat]), [['vault', 2], ['switch', 2], ['lock', 2]], first + ' first: once, and by name');
    assert.deepEqual([g.count('death'), g.told.length, raid.stats.kills.stray || 0, raid.enemies.length, is().every(Boolean)], [first === 'word' ? 1 : 0, 0, 0, host.enemies.length, true]);
    if (first === 'word') assert.equal(g.heard.find((x) => x[0] === 'death')[1].killer, raid.party[2]);
    assert.deepEqual(noises.splice(0), first === 'word' ? [['door', 2], ['switch', 2]] : [], 'who leads lets his enemies hear it');
  }
  calm();
});

test('who is up where the host is, and not here, comes back: at once if he has gone home, soon if I have only heard that he is dead; and if he lies here when I have told it, and the host does not know it', () => {
  const g = guest('refinery', { t: 60 }), { raid, world, told } = g, [x, u, y] = alive(raid, 'stray').map((a) => a.n - 1), at = {}, frames = (s) => { for (let t = 0; t < s; t += DT) { g.say(); raid.update(DT, IDLE); for (const i of [x, u, y]) if (!raid.enemies[i].dead) at[i] ??= raid.t; } };
  g.say(); const t = raid.t, { faction, info } = raid.enemies[u]; world.leave(raid.enemies[x]); raid.enemies[u] = { n: u + 1, faction, info, dead: true, left: false, loot: null }; raid.kill(raid.enemies[y], raid.player); told.length = 0; frames(6);
  for (const [i, from, to] of [[x, 0, 0.1], [u, 1.4, 1.7], [y, 4.4, 4.8]]) assert.ok(at[i] - t > from && at[i] - t < to, `${i}: after ${at[i] - t} s, not ${from} to ${to}`); assert.deepEqual(told.filter((e) => e.type === 'died').map((e) => e.foe), [y]);
});

test('a page knows from when to when it has not seen the raid, and only of that others can tell it: with a second to spare, for two clocks and whole seconds', () => {
  const { world } = guest('refinery'), upTo = (t) => { while (world.seen < t - 0.05) world.knows(world.seen + 0.1); }, at = (...l) => l.map((t) => +world.missed(t)).join('');
  upTo(20); world.knows(20.9); assert.deepEqual([world.gaps.length, at(0, 10, 20.5)], [0, '000'], 'a hiccup is nothing');
  upTo(30); world.knows(50); upTo(60); assert.equal(at(28, 29.5, 30, 40, 50, 50.5, 52), '0111110');
  world.knows(58); upTo(70); assert.equal(at(57, 58, 60, 65), '0000', 'nor is a clock that is set back');
  // who begins to lead has seen nobody lead just before, however short that was; and holes side by side are one, so that a bad line does not make a long list
  world.knows(70.6, 0); assert.equal(at(68, 69.5, 71, 72), '0110'); for (let t = 100; t < 160; t += 1.5) world.knows(t); assert.equal(world.gaps.length, 3 - 1); assert.equal(at(71, 99, 130, 158, 161), '11110');
});

test('the dead lie where the host says, also when clocks jump, hosts change, and two men have come under one number', () => {
  const g = guest('cape', { t: 60 }), { raid, host, world, link, told } = g, [x, y, z, u] = alive(raid, 'stray').map((a) => a.n - 1), foe = (i) => raid.enemies[i], where = (i) => [foe(i).x, foe(i).y];
  const near = (i, dx) => raid.map.nearestFree(foe(i).x + dx, foe(i).y, 4), died = (i, [px, py], o) => g.hear('died', { foe: i, by: null, head: false, helpers: [false, false, false, false], when: raid.t, x: px, y: py, ...o });
  const frames = (s) => { for (let t = 0; t < s; t += DT) { g.say(); raid.update(DT, IDLE); } }, dead = (...l) => l.map((i) => foe(i).dead);
  // the word of his death comes before the world without him, and just then the clock is set
  frames(0.2); died(x, near(x, 40)); assert.deepEqual(dead(x), [true]); raid.t += 12; frames(1.2); assert.deepEqual(dead(x), [true], 'nobody stands up because the clock has jumped');
  const word = () => told.splice(0).map((e) => [e.type, e.foe, Math.round(e.when), e.x, e.y]); assert.deepEqual(word(), []);
  frames(0.6); assert.deepEqual([...dead(x), word()], [true, [['died', x, 60, ...where(x)]]], 'then I say so: the host may have slept'); frames(2); assert.deepEqual([...dead(x), word()], [true, []], 'once');
  frames(1.2); assert.deepEqual([...dead(x), word()], [false, []], 'only when the host insists on it all the same');
  died(y, near(y, 40), { seat: 2, when: 1000 }); assert.deepEqual(dead(y), [false], 'who is not my host does not say who dies');
  // I have led for a while and let ten rivals in; there ten strays have come, and my clock says that there cannot be so many yet
  raid.t = 60; link.raidTime = 240; for (let i = 0; i < 10; i++) { raid.spawnAI('rival', raid.start[0] + 900, raid.start[1], { role: 'rival' }); host.spawnAI('stray', 700, 700, { role: 'patrol', reinforcement: true }); }
  const last = raid.enemies.length - 1; g.say(); const men = raid.enemies.slice(raid.settled); frames(0.5);
  assert.deepEqual([raid.enemies.length, men.map((a) => a.faction + a.dead).join()], [last + 1, Array(10).fill('strayfalse').join()], 'the others go, and these come'); assert.deepEqual(raid.enemies.slice(raid.settled), men, 'once');
  // he goes, and I go on: whoever has died lately, I say where he lies
  host.kill(host.enemies[z], null); frames(0.2); assert.deepEqual([...dead(z), told.length], [true, 0]); world.lead(link);
  assert.deepEqual(told.splice(0).map((e) => [e.type, e.foe, e.x, e.y]), [['died', z, ...where(z)]]);
  // his last words still count, and I pass them on; but not of a man whom I have let in myself, and where somebody lies already he stays
  const to = near(u, 40), lay = where(z), other = near(z, 60); died(u, to, { ago: 2, when: 41 }); assert.deepEqual([...dead(u), ...where(u)], [true, ...to]); assert.deepEqual(told.splice(0).map((e) => [e.type, e.foe, e.when, e.x, e.y]), [['died', u, 41, ...to]], 'and since when, as he has said it');
  raid.spawnAI('rival', 700, 700, { role: 'rival' }); for (const when of [raid.t - 5, raid.t]) died(last + 1, [700, 700], { when }); assert.deepEqual(dead(last + 1), [false]); died(z, other); assert.deepEqual(where(z), lay);
  world.follow(); g.say(); assert.deepEqual(where(z), other, 'unless it was I who had not heard of the others');
  // one who is not my host yet, and becomes it a moment later; my clock is set by his meanwhile, for I have slept
  const next = (lies, s, jump) => { world.lead(link); world.follow(); g.say(); died(z, lies, { seat: 2 }); for (let t = 0; t < s; t += DT) g.say(); assert.notDeepEqual(where(z), lies); raid.t += jump; world.follow(); g.say({ ...packWorld(host), seat: 2 }); return where(z); };
  const lies = near(z, 60); assert.deepEqual(next(lies, 0.2, 96), lies); assert.deepEqual(next(near(z, 60), 3.2, 0), lies, 'but not what he said long before that');
  // … or nobody leads yet, and then I do: who has died before that has died; nothing else is said of my own time
  const [v, q] = alive(raid, 'stray').map((a) => a.n - 1), mine = (i, o) => { world.follow(); died(i, where(i), { seat: 2, ...o }); assert.deepEqual(dead(i), [false]); world.lead(link); return dead(i)[0]; };
  assert.deepEqual([mine(v, { when: link.raidTime - 40 }), mine(q, { when: link.raidTime + 5 })], [true, false]);
  // somebody comes back while nobody leads: then he hears of all of them from me, as soon as I do; and later only who takes over says once more who has died lately
  world.follow(); for (const i of [x, y]) host.kill(host.enemies[i], null); g.say();
  const lie = raid.enemies.filter((a) => a.dead && a.loot), says = () => { world.follow(); g.say(); told.length = 0; world.lead(link); return told.map((e) => e.foe).sort((m, n) => m - n); }; for (const a of lie) a.deathT = 90;
  world.follow(); g.say(); for (const phase of ['lost', 'found']) emit('mate', { phase, a: raid.party[2] });
  assert.ok(lie.length > 1); assert.deepEqual(says(), lie.map((a) => a.n - 1)); world.follow(); g.say(packWorld(host), 31); lie[0].deathT = 20; assert.deepEqual(says(), [lie[0].n - 1]); calm();
});

test('whoever has slept hears where all of them lie, however many have died meanwhile', () => {
  const g = party(2, 'cape', { t: 600 }), [h, q] = g.pages, { raid } = h; let i = 0;
  const inland = raid.start[1] > raid.map.h * T / 2 ? -1 : 1;             // wherever the draw of the entry has put them
  while (raid.enemies.length < 85) { const at = raid.map.nearestFree(raid.start[0] + 60 * (i % 10), raid.start[1] + inland * (900 + 60 * (i++ % 7)), 6); if (at) raid.spawnAI('stray', ...at, { role: 'patrol', reinforcement: true }); }
  g.run(2); assert.equal(q.raid.enemies.length, 85); q.link.hide(true); q.away = true; g.run(5);
  for (const a of raid.enemies.slice(0, 80)) if (!a.dead) { [a.x, a.y] = raid.map.nearestFree(a.x + 90, a.y, 4); raid.kill(a, null); }
  g.run(5); q.away = false; q.link.hide(false); g.run(3); assert.equal(q.link.stats.dropped, 0); assert.deepEqual(apart(g.halt(), q, false), []); calm();
});

test('two pay the same toll before either has heard of the other: whoever sits higher has his back, once, and nobody else anything', () => {
  const left = ({ seat = 1, from = 0, ago = 0, after = 0, mine = true, near = true, twice = false, own = true } = {}) => {
    const g = guest('port', { seat }), { raid } = g, n = raid.extracts.findIndex((e) => e.kind === 'paid'), ex = raid.extracts[n], said = []; on('toast', (e) => said.push(e.msg));
    raid.profile.credits = 50000; Object.assign(raid.player, { x: ex.x + 10, y: ex.y + 10 }); g.near(from, { x: ex.x - (near ? 0 : 900), y: ex.y }); g.say();
    if (mine) { raid.updateInteract(); assert.equal(raid.interactTarget.type, 'pay'); assert.ok(raid.interact()); }
    raid.t += after; for (let i = twice ? 2 : 1; i > 0; i--) g.hear('pay', { seat: from, exit: n, ago, own }); assert.ok(ex.paid);
    return [(50000 - raid.profile.credits) / ex.cost, said.filter((s) => s.includes('戻った')).length];
  };
  assert.deepEqual([left(), left({ twice: true }), left({ ago: 0.6, after: 0.4 })], [[0, 1], [0, 1], [0, 1]], 'he sits lower: mine comes back, once');
  assert.deepEqual([left({ ago: 5, after: 5.5 }), left({ ago: 0.2, after: 9, near: false })], [[0, 1], [0, 1]], 'also when the line has hung for long, and he has gone out by now');
  assert.deepEqual([left({ from: 2 }), left({ after: 3.1, own: false }), left({ own: false })], [[1, 0], [1, 0], [1, 0]], 'he sits higher; he only says once more that it is open'); assert.deepEqual(left({ mine: false }), [0, 0], 'I have not paid');
  // whose money it was goes with the word, also when it is said once more: not when he has his back, nor when only the exit is open where he is
  const g = guest('port'), { raid } = g, n = raid.extracts.findIndex((e) => e.kind === 'paid'), ex = raid.extracts[n], words = () => g.told.splice(0).filter((e) => e.type === 'pay').map((e) => e.own), wait = (s) => { for (let i = 0; i < s / DT; i++) { g.say(); raid.update(DT, IDLE); } };
  raid.profile.credits = 50000; Object.assign(raid.player, { x: ex.x + 10, y: ex.y + 10 }); g.near(0, { x: ex.x - 40, y: ex.y }); g.say(); raid.updateInteract(); assert.ok(raid.interact()); assert.deepEqual(words(), [true]);
  wait(3.2); assert.deepEqual(words(), [true], 'the host has not heard it'); g.hear('pay', { seat: 0, exit: n, own: true }); wait(3.2); assert.deepEqual(words(), [false]); assert.equal(raid.profile.credits, 50000);
});

test('nobody opens from afar; who says it again after a while is believed, but nobody is named for it; and I say again what the host has missed', () => {
  const g = guest('port'), { raid } = g, door = raid.map.doors[0], ex = raid.extracts.findIndex((e) => e.kind === 'paid'), at = { x: door.tx * T, y: door.ty * T }, rest = (s) => { for (let i = 0; i < s / DT; i++) { g.say(); raid.update(DT, IDLE); } };
  g.near(0, { x: at.x + 700, y: at.y }); g.hear('door', { n: 0, open: true }); g.hear('door', { n: 0, open: true }); assert.ok(!door.open);
  g.near(0, at); g.hear('door', { n: 0, open: false }); assert.ok(!door.open, 'and nothing is ever closed'); g.near(0, { x: at.x + 700, y: at.y });
  rest(2.1); g.hear('door', { n: 0, open: true }); assert.ok(door.open); assert.equal(g.count('mate'), 0);
  const money = raid.profile.credits; g.near(2, { x: raid.extracts[ex].x, y: raid.extracts[ex].y }); g.hear('pay', { seat: 2, exit: ex }); assert.ok(raid.extracts[ex].paid && raid.extracts[ex].open);
  assert.equal(raid.profile.credits, money, 'he has paid, not I'); assert.deepEqual(g.heard.filter((x) => x[0] === 'mate').map(([, e]) => [e.phase, e.a.seat, e.ex]), [['pay', 2, raid.extracts[ex]]]);
  raid.flip(raid.switches[0], raid.player); const route = raid.extracts.find((e) => e.switchId === raid.switches[0].id); assert.deepEqual(g.told, [{ type: 'switch', n: 0, open: true, left: route.delay }], 'mine I tell at once, and in how many seconds it is there');
  rest(2.5); assert.equal(g.told.length, 1); rest(0.7); assert.deepEqual(g.told.slice(1).map((e) => e.type).sort(), ['door', 'pay', 'switch'], 'and what is not open where the host is, once more after three seconds');
  rest(1); assert.equal(g.told.length, 4); assert.deepEqual(raid.stats.switches, [raid.switches[0].id]);
  // the exit that it calls is there after a minute. Did I sleep meanwhile, I do not know since when it is on; so I believe whoever insists, and then say so myself
  const n = raid.extracts.findIndex((e) => e.kind === 'switch'), last = raid.extracts[n], claim = () => { g.near(2, { x: last.x, y: last.y }); g.hear('pay', { seat: 2, exit: n }); rest(DT); return last.open; }, calls = () => g.told.filter((e) => e.type === 'pay' && e.exit === n).length;
  g.host.flip(g.host.switches[0], null); assert.ok(!claim() && last.openAt > raid.t + 40, 'not because somebody stands there'); rest(2.1); assert.equal(calls(), 0); assert.ok(claim());
  assert.equal(packWorld(g.host).exits[n], 3); rest(3.2); assert.equal(calls(), 1, 'the host has it on its way'); g.host.extracts[n].open = true; rest(4); assert.equal(calls(), 1); assert.equal(g.count('mate'), 1); calm();
  g.world.end(); g.told.length = 0; raid.flip(raid.switches[0], raid.player); raid.openVault(door, raid.player); emit('ui_buy', { ex: raid.extracts[ex] }); assert.deepEqual(g.told, [], 'after the end nobody listens any more');
});

test('what an enemy does looks and sounds here as it does where he is thought for', () => {
  const g = guest('port'), { raid, host } = g, foe = raid.enemies.findIndex((a) => a.faction === 'stray'), a = raid.enemies[foe], p = raid.player, noises = () => raid.noises.splice(0).map((n) => n.kind);
  const step = (s = {}) => { const w = packWorld(host); Object.assign(w.foes[foe], s); g.say(w); raid.update(DT, IDLE); };
  step({ alert: 1 }); assert.deepEqual([a.brain.state, a.alert], ['suspicious', 0.4]); step({ alert: 2, act: 'search' }); assert.equal(a.brain.state, 'search'); assert.ok(noises().includes('loot'), 'he rummages in a box');
  step({ alert: 3, target: 1 }); assert.deepEqual([a.brain.state, a.brain.tgt], ['combat', p]); step({ alert: 0 }); assert.deepEqual([a.brain.state, a.alert, a.brain.tgt], ['patrol', 0, null]);
  const two = raid.enemies.findIndex((x) => x.weapons[0] && x.weapons[1]), b = raid.enemies[two], shown = () => [b.wi, b.wclass, b.lamp, b.laser], first = shown();
  for (const gun of [1, 0]) { const w = packWorld(host); w.foes[two].gun = gun; g.say(w); if (gun) assert.ok(b.wi === 1 && b.wclass !== first[1]); } assert.deepEqual(shown(), first);
  // his hands: once at the start, for everybody within earshot, and the gun is loaded when he is done
  noises(); g.heard.length = 0; a.activeWeapon().ld = { a: 'a9_fmj', n: 1 };
  const long = a.weaponDef().reload; for (let t = 0; t < long; t += DT) step({ act: 'reload' }); step();
  assert.ok(!a.reload && a.activeWeapon().ld.n === a.weaponDef().mag, 'loaded: ' + a.activeWeapon().ld.n); assert.deepEqual(g.heard.filter((x) => x[0] === 'reload').map(([, e]) => e.phase), ['start', 'done']);
  const kit = newItem('medkit'), full = kit.q ?? def(kit).uses; a.inv.pockets.items.unshift({ it: kit, x: 0, y: 0, rot: 0 }); assert.equal(medFor(a), kit);
  for (let i = 0; i < 20; i++) step({ act: 'heal' }); assert.ok(a.heal); step(); assert.ok(!a.heal); assert.deepEqual([g.count('heal'), kit.q ?? full], [1, full], 'he has broken it off');
  step({ hp: 0.5 }); for (let t = 0; t < 3; t += DT) step({ act: 'heal', hp: 0.5 }); step({ hp: 0.7 }); step({ hp: 0.7 }); assert.deepEqual([kit.q, g.count('heal', (e) => e.phase === 'done'), Math.round(100 * a.hp / a.maxHp), g.count('hit')], [full - 1, 1, 70, 1], 'and now it is used up here as well');
  // he is hurt, and by whom nobody asks
  g.heard.length = 0; step({ hp: 0.5 }); assert.ok(a.hurtT < 0.1 && Math.abs(a.hp - a.maxHp / 2) < 1); assert.deepEqual(g.heard.filter((x) => x[0] === 'hit').map(([, e]) => [e.target, e.from]), [[a, null]]); step({ hp: 0.02 }); assert.ok(a.hp >= 1 && !a.dead, 'only the host says who dies');
  // what he says
  noises(); g.heard.length = 0; for (let line = 0; line < 16; line++) assert.ok(g.hear('voice', { foe, line }));
  assert.deepEqual(g.heard.map(([k, e]) => [k, e.level || e.phase || e.mode, e.a === a]), [['alert', 'suspicious', true], ['alert', 'combat', true], ['radio', 'start', true], ['radio', 'done', true], ['reload', 'start', true], ['step', 'sneak', true]]);
  assert.deepEqual(noises(), ['voice', 'voice', 'reload', 'step']); g.hear('voice', { foe, line: 1, ago: 2 }); assert.equal(g.heard.length, 6, 'not what is long past');
  // his shots: off the target by as much as on the page of the host, wherever the target is shown here
  p.x = a.x + 300; p.y = a.y + 40; p.vx = p.vy = 0;
  g.hear('foeShot', { foe, aim: 0, target: 1, error: 0.1, mark: 15 }); assert.ok(Math.abs(angleDiff(a.aim, bearing(a, p) + 0.1)) < 1e-9 && a.mark === 1); assert.equal(g.count('shot'), 1);
  g.hear('foeShot', { foe, aim: 2, target: null, error: 0, mark: 0 }); g.hear('foeShot', { foe, aim: 2.5, target: 4, error: 0.3, mark: 0 }); assert.ok(a.aim === 2.5 && a.mark === -1); assert.equal(g.count('shot'), 3); assert.ok(raid.bullets.length > 2);
  calm();
});

test('the host tells of his enemies what the others cannot see, and nothing of what is only shown to him', () => {
  const g = guest('port'), { raid } = g, a = raid.enemies.find((x) => x.faction === 'stray'), b = raid.enemies.find((x) => x.faction === 'rival'), foe = a.n - 1, frag = newItem('th_frag_cast');
  a.toss = null; const all = () => { a.tryFire(raid); emit('alert', { a, level: 'combat' }); emit('radio', { a, phase: 'start' }); emit('reload', { a, phase: 'start' }); emit('step', { a }); };
  all(); assert.deepEqual(g.told, [], 'as long as another page thinks for them'); raid.world = 'own'; a.fireCd = 0; all();
  assert.deepEqual(g.told.map((e) => [e.type, e.line ?? e.target]), [['foeShot', null], ['voice', 1], ['voice', 2], ['voice', 5]]); g.told.length = 0;
  raid.party[2].x = a.x + 200; raid.party[2].y = a.y; a.brain.state = 'combat'; a.brain.tgt = raid.party[2]; a.brain.tVis = true; a.mark = 0.2; a.aim = bearing(a, raid.party[2]) + 0.2; a.fireCd = 0; assert.ok(a.tryFire(raid));
  const [p, q] = raid.bullets.slice(-2), off = p.shot === q.shot ? 0.2 : angleDiff(bearing(a, raid.party[2]), Math.atan2(q.vy, q.vx)); assert.deepEqual([g.told[0].target, g.told[0].mark], [2, 9]);
  assert.ok(Math.abs(g.told[0].error - off) < 1e-9 && Math.abs(off - 0.2) < 0.1, 'as far off him as the round goes; pellets, as he aims'); a.brain.tgt = b; b.x = a.x; b.y = a.y + 200; a.aim = bearing(a, b); a.fireCd = 0; a.tryFire(raid); assert.equal(g.told[1].target, 4); g.told.length = 0;
  raid.thrown.push({ d: { id: frag.id }, sx: a.x, sy: a.y, tx: a.x + 90, ty: a.y, fuse: 2 }); emit('toss', { a, phase: 'out', it: frag, kind: 'frag' }); emit('toss', { a: raid.player, phase: 'out', it: frag, kind: 'frag' });
  assert.deepEqual(g.told, [{ type: 'toss', kind: throwNumber(frag), foe, x: a.x, y: a.y, tx: a.x + 90, ty: a.y, fuse: 2 }], 'mine is not the world\'s'); g.told.length = 0; raid.thrown.length = 0;
  a.dealt[2] = 30; raid.kill(a, raid.party[2]); raid.kill(b, null); assert.deepEqual(g.told.map((e) => [e.type, e.foe, e.by, e.helpers]), [['died', foe, 2, [false, false, true, false]], ['died', b.n - 1, null, [false, false, false, false]]]);
  const chief = raid.enemies.find((x) => !x.dead); chief.faction = 'boss'; chief.dealt[1] = chief.maxHp * 0.6; raid.kill(chief, b); assert.equal(g.told[2].by, 1, 'a round of his own guards was the last, but it was his work');
  g.told.length = 0; emit('mate', { phase: 'lost', a: raid.party[0] }); emit('mate', { phase: 'found', a: raid.party[0] }); assert.deepEqual(g.told.map((e) => [e.foe, e.by]).sort(([m], [n]) => m - n), [[foe, 2], [b.n - 1, null], [chief.n - 1, 1]].sort(([m], [n]) => m - n), 'and again to who has missed it, with the same words'); calm();
});

test('an enemy throws what he carries, once; a rival takes the same piece here; and a lock that is open for one is open for all', () => {
  const g = guest('port'), { raid } = g, a = raid.enemies.find((x) => x.faction === 'rival'), foe = a.n - 1, frag = newItem('th_frag_cast'), kind = throwNumber(frag);
  a.inv.pockets.items.length = 0; a.inv.pockets.items.push({ it: frag, x: 0, y: 0, rot: 0 });
  const bombs = () => allItems([a.inv.pockets]).length, toss = (e) => g.hear('toss', { foe, kind, x: a.x, y: a.y, tx: a.x + 60, ty: a.y, fuse: 60, ...e });
  assert.equal(toss({ foe: null }), false, 'one of the people: that is not the world\'s'); for (const e of [{ kind: 9999 }, { x: a.x + 200 }, { tx: a.x + 4000 }, { ago: 30 }]) assert.equal(toss(e), true); assert.deepEqual([raid.thrown.length, bombs()], [0, 1]);
  assert.ok(toss({ ago: 0.2, x: a.x + 100 }), 'after a stall he may be shown some steps from there'); assert.deepEqual([raid.thrown.length, bombs(), raid.thrown[0].by === a], [1, 0, true]); assert.ok(raid.thrown[0].fuse < 10, 'how long it burns is a matter of the thing, not of the message');
  // the crate and a body: always the most valuable piece, and only once for one word
  const spot = raid.map.nearestFree(a.x + 40, a.y, 3); land(raid, Math.floor(spot[0] / T), Math.floor(spot[1] / T)); const c = raid.supplyDrop.container, had = ids(c.grid), full = c.grid.items.length;
  const host = build('port', 5, { seat: 0, party: 3 }); land(host, c.tx, c.ty); assert.equal(ids(host.supplyDrop.container.grid), had);
  const pick = (n, t, who = a) => { for (const k of [FOES + who.n, n]) assert.ok(g.hear('box', { n: k, t })); };
  pick(0, 91); pick(0, 91); assert.deepEqual([c.grid.items.length, c.opened, a.inv.carry.length > 0], [full - 1, true, true]);
  const b = raid.enemies.find((x) => x.faction === 'stray'); b.x = a.x; b.y = a.y + 30; raid.kill(b, null); const all = b.loot.items.length; pick(b.n, 92); assert.equal(b.loot.items.length, all - 1);
  raid.openLoot({ type: 'corpse', obj: b, grid: b.loot, name: '' }); pick(b.n, 93); assert.equal(b.loot.items.length, all - 1, 'not out of my hands'); raid.closeLoot();
  pick(200, 94); g.hear('box', { n: 0, t: 95 }); for (const who of [raid.enemies.find((x) => x.faction === 'warden'), b, { n: 255 }]) pick(0, 95, who); assert.equal(c.grid.items.length, full - 1, 'nobody is named who could');
  // locks: I am at one, somebody else opens it, or another one
  const p = raid.player, [one, two] = raid.locks.map((x, i) => [x, i]).filter(([x]) => isLocked(x)), cries = []; on('unlock', (e) => cries.push([e.phase, e.a === p]));
  p.x = one[0].x; p.y = one[0].y; startUnlock(raid, one[0]); g.near(2, two[0]); g.hear('lock', { seat: 2, n: two[1] }); assert.ok(!isLocked(two[0]) && raid.unlocking);
  g.near(2, one[0]); g.hear('lock', { seat: 2, n: one[1] }); assert.ok(!isLocked(one[0]) && !raid.unlocking); assert.deepEqual(cries, [['start', true], ['done', false], ['cancel', true], ['done', false]]); assert.equal(raid.stats.unlocked || 0, 0); calm();
});

test('the crate stands where the host says, burns as long as his, and never comes down on me', () => {
  const g = guest('cape'), { raid, host } = g, p = raid.player, far = raid.map.spawnTiles.filter(([x, y]) => Math.hypot(x * T - p.x, y * T - p.y) > 400), open = (i) => far[i], drop = () => raid.supplyDrop, at = (tx, ty, t) => { host.supplyDrop = { tx, ty, t }; g.say(); };
  at(...open(0), 0); assert.deepEqual([drop().tx, drop().ty, drop().active], [...open(0), true]); assert.ok(!raid.map.walkable(...open(0)));
  for (let i = 0; i < 200; i++) { host.supplyDrop.t += DT; g.say(); raid.update(DT, IDLE); } assert.ok(Math.abs(drop().t - host.supplyDrop.t) < 0.6); at(...open(0), 60); assert.ok(Math.abs(drop().t - 60) < 7, 'late by as much as one step: ' + drop().t); assert.ok(drop().active);
  at(...open(0), 95); raid.update(DT, IDLE); assert.ok(!drop().active && !drop().container.burning, 'and out when his is'); [p.x, p.y] = raid.map.nearestFree(open(1)[0] * T, open(1)[1] * T, 3);
  at(Math.floor(p.x / T), Math.floor(p.y / T), 5); assert.equal(drop(), null, 'not on me'); assert.ok(raid.map.walkable(...open(0)), 'and it is not where it was'); p.x += 200; g.say(); assert.ok(drop()); assert.ok(!drop().container.opened && drop().active);
  at(0, 0, 5); assert.equal(drop(), null, 'not in a wall'); at(255, 255, 5); assert.equal(drop(), null); calm();
});

test('the receiver listens on every page by the time of the host, and everybody may need a time of his own', () => {
  const g = guest('shipyard'), { raid, host } = g, s = raid.signal, calls = () => g.count('signal', (e) => e.phase === 'pulse'), steps = (sec) => { for (let i = 0; i < sec / DT; i++) { host.signal.elapsed = Math.min(host.signal.need, host.signal.elapsed + DT); g.say(); raid.update(DT, IDLE); } };
  s.need *= 1.25; g.near(2, s.radio); g.hear('switch', { seat: 2, n: raid.switches.length }); assert.deepEqual([s.stage, s.tracking, calls()], ['receiving', false, 1]); assert.deepEqual(g.heard.filter((x) => x[0] === 'mate').map(([, e]) => [e.phase, e.s.id, e.s.x]), [['switch', 'signal', s.radio.x]]);
  host.signal.phase = 'receiving'; steps(5); assert.ok(Math.abs(s.elapsed / s.need - host.signal.elapsed / host.signal.need) < 0.02); assert.equal(calls(), 2); steps(host.signal.need - 5.2); assert.equal(s.stage, 'receiving'); host.signal.phase = 'located'; steps(0.1); assert.equal(s.stage, 'located');
  const late = guest('shipyard'); late.host.signal.phase = 'receiving'; late.host.signal.elapsed = 9; late.say(); assert.equal(late.raid.signal.stage, 'receiving'); assert.ok(late.count('signal') <= 2, 'what was missed is not made up for call by call'); calm();
});

// ------------------------------------------------------------------ what nobody has checked before
test('a host who sends nothing but nonsense breaks nothing, gives nothing, and leaves a world that goes on', () => {
  for (const [map, seed] of [['shipyard', 3], ['cape', 4]]) {
    const g = party(3, map, { seed, t: 170 }), [liar, q, r] = g.pages, rng = makeRng(seed), int = (a, b) => rng.int(a, b), bits = (n) => Array.from({ length: n }, () => rng() < 0.3), t0 = g.now, { pxW, pxH } = q.raid.map;
    const foe = () => (rng() < 0.2 ? rng.pick([null, 'dead']) : { x: rng() * pxW * 1.1, y: rng() * pxH * 1.1, aim: rng.range(-9, 9), gait: rng.pick(['stand', 'sneak', 'walk', 'sprint']), alert: int(0, 3), act: rng.pick(['', 'reload', 'heal', 'throw', 'search', 'radio', 'exit']), hp: rng(), target: rng.pick([null, 0, 1, 2, 4]), gun: int(0, 1), lamp: rng() < 0.5, laser: rng() < 0.5 });
    const world = () => { const foes = Array.from({ length: rng() < 0.1 ? int(0, 200) : 40 }, foe); return { t: 170 + g.now - t0, doors: bits(8), switches: bits(4), exits: Array.from({ length: 9 }, () => int(0, 3)), locks: bits(64), until: Array.from({ length: 4 }, () => int(0, 63)), supply: int(0, 15), sx: int(0, 255), sy: int(0, 255), tide: int(0, 3), signal: int(0, 7), signalT: int(0, 127), foes, later: Array.from({ length: Math.min(foes.length, int(0, 60)) }, () => int(0, 7)) }; };
    const say = liar.link.say; liar.link.say = (lead) => ({ ...say(lead), world: lead ? world() : null }); liar.world.end();
    const me = () => { const p = q.raid.player; return JSON.stringify([p.hp, p.body.hp, things(allItems(p.carriedGrids())), q.raid.profile.credits, q.raid.profile.xp, q.raid.stats.kills, q.raid.stats.unlocked, q.raid.state]); }, was = me();
    g.run(12, () => {
      const type = rng.pick(EVENT_TYPES), x = rng() * pxW, y = rng() * pxH;
      liar.link.tell(type, { n: int(0, 511), open: rng() < 0.8, exit: int(0, 15), foe: rng() < 0.2 ? null : int(0, 254), by: rng.pick([null, 0, 1, 2]), who: int(0, 2), head: rng() < 0.5, helpers: bits(4), x, y, tx: rng() * pxW, ty: rng() * pxH, kind: int(0, 63), fuse: rng() * 9, line: int(0, 15), dmg: int(0, 99), part: int(0, 6), flags: int(0, 3), r: 300 });
      liar.link.foeShoot({ foe: int(0, 254), aim: rng() * 6, target: rng.pick([null, 0, 1, 2, 4]), error: rng.range(-0.8, 0.8), mark: int(0, 15) });
    });
    calm(); assert.equal(me(), was, 'nothing of mine has changed'); assert.ok(Math.hypot(q.raid.player.x - q.raid.start[0], q.raid.player.y - q.raid.start[1]) < 100, 'I still stand where I stood, or beside it: somebody may have pushed me');
    for (const { raid } of [q, r]) {
      assert.ok(raid.actors.every((a) => [a.x, a.y, a.aim, a.face, a.hp, a.vx, a.vy].every(Number.isFinite) && a.x >= 0 && a.y >= 0 && a.x <= pxW && a.y <= pxH)); assert.ok(raid.containers.filter((c) => c.kind === 'supply').length <= 1);
      assert.ok(raid.enemies.length <= raid.settled + 3 * 2 * 3, `more than there can be are not let in: ${raid.enemies.length} of ${raid.settled}`); assert.ok(raid.enemies.every((a, i) => !a || a.n === i + 1)); assert.equal(raid.spawned, raid.enemies.length);
    }
    liar.room.leave(); liar.away = true; g.run(8); assert.ok(q.link.seat.leads); g.run(8); g.halt(); calm(); assert.deepEqual(apart(q, r, false).filter((x) => !x.startsWith('body')), [], map); assert.equal(me(), was);
  }
});

test('all there is to say fits into a message, for the maps of today and for the wide ones', () => {
  for (const map of PLACES) {
    const g = party(4, map, { t: 0 }), { raid } = g.pages[0], w = packWorld(raid); g.run(3);
    assert.deepEqual([w.foes.length, w.later.length, w.foes.filter((f) => typeof f === 'object').length], [raid.settled, 0, raid.settled]);
    assert.ok(g.pages[0].room.stats.max < 160 + 9 * raid.settled && g.pages[1].room.stats.max < 180, `${map}: ${raid.settled} enemies, host ${g.pages[0].room.stats.max} bytes, guest ${g.pages[1].room.stats.max}`);
    assert.ok(raid.map.doors.length <= 8 && raid.switches.length <= 4 && raid.extracts.length <= EXITS && raid.locks.length + (raid.switches.length < 4 ? 0 : 1) <= 64 && raid.containers.length + 1 + 100 < 511, map + ': everything has its place');
    assert.equal(g.pages[1].world.things.length, raid.map.doors.length + raid.switches.length + raid.locks.length + raid.extracts.filter((e) => e.kind === 'paid' || e.kind === 'switch').length + (raid.signal ? 1 : 0));
  }
  const g = party(4, 'cape'), { raid } = g.pages[0]; while (raid.enemies.length < 110) raid.spawnAI('stray', 900, 900, { role: 'patrol', reinforcement: true });
  g.run(1); assert.equal(g.pages[0].link.stats.refused, 0); assert.ok(g.pages[0].room.stats.max < 1900, `110 enemies, of whom ${110 - raid.settled} came later: ${g.pages[0].room.stats.max} bytes`);
  raid.enemies.length = 0; raid.spawned = 0; for (let i = 0; i < 300; i++) raid.enemies.push(null); assert.equal(packWorld(raid).foes.length, FOES, 'more have no place'); calm();
});
