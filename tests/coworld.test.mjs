// node --test tests/coworld.test.mjs — the world that several pages share (js/net/coworld.js): a guest shows the raid that the host thinks, and
// can go on with it at any moment. Real raids over real lines (js/net/link.js on tests/fakeroom.mjs), and every page has a clock of its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOISE, RAID, SUPPLY, TILE } from '../js/config.js';
import { clearAll, emit, on } from '../js/core/events.js';
import { angleDiff, clamp, makeRng } from '../js/core/util.js';
import { allItems } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { beginRaid, newProfile } from '../js/game/profile.js';
import { throwNumber } from '../js/net/catalog.js';
import { EVENT_TYPES, EXITS, FOES } from '../js/net/codec.js';
import { World, packWorld } from '../js/net/coworld.js';
import { Link } from '../js/net/link.js';
import { bearing } from '../js/raid/ai.js';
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
const gear = (a) => things(allItems([{ items: [...['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].map((k) => a.inv[k]).filter(Boolean), ...a.inv.carry].map((it) => ({ it })) }, a.inv.pockets])).join();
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
    this.link = new Link({ room, clock: () => time.now() / 1000 + 1000 * seat + 17, seats, me: seat, size: [raid.map.pxW, raid.map.pxH], say: (lead) => ({ me: me(), name: 'p' + seat, world: lead ? packWorld(raid) : null }) });
    this.world = new World(raid, { tell: (type, o) => this.link.tell(type, o), foeShoot: (o) => this.link.foeShoot(o), leads: () => this.link.seat.leads });
  }
  frame() {
    const { link, world, raid } = this;
    for (const e of link.frame()) {
      if (e.type !== 'role') { if (!world.hear(e)) this.rest.push(e); continue; }
      this.roles.push(e.state);
      if (e.state === 'lead' || e.state === 'alone') world.lead(link); else world.follow();
    }
    const off = link.raidTime === null ? 0 : link.raidTime - raid.t;
    if (Math.abs(off) > 2) raid.t = link.raidTime;
    raid.pace = 1 + clamp(off, -0.1, 0.1);
    for (const m of link.others) {
      const a = raid.party[m.seat];
      if (m.state) a.showAt(raid, { x: m.x, y: m.y, aim: m.aim, face: m.face, gait: m.state.gait }, DT);
      if (link.now - m.heard > 3 && !this.lost.has(a)) { this.lost.add(a); emit('mate', { phase: 'lost', a }); } else if (link.now - m.heard < 1 && this.lost.delete(a)) emit('mate', { phase: 'found', a });
    }
    const from = performance.now();
    world.show(link, DT);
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
  const seen = pages.map(() => ({ last: [], rose: [], leapt: [], came: [], shots: 0, died: [], alerts: [], mates: [] })), g = { pages, seen, now: 0 };
  const whose = (a) => seen[pages.findIndex((p) => p.raid.enemies.includes(a))];
  on('shot', ({ a }) => { if (a.kind === 'ai') whose(a).shots++; }); on('death', ({ a }) => whose(a).died.push(a.n));
  on('alert', ({ a, level }) => { if (level === 'combat') whose(a).alerts.push([g.now, a.n]); });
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

/** Where the world of a guest is another one than that of his host: what each of them would say of it (packWorld), and what lies on the ground. */
function apart(h, q) {
  const [a, b] = [packWorld(h.raid), packWorld(q.raid)], out = [], eq = (what, x, y, ok = JSON.stringify(x) === JSON.stringify(y)) => { if (!ok) out.push(`${what}: ${JSON.stringify(x)} / ${JSON.stringify(y)}`); };
  for (const k of ['doors', 'switches', 'exits', 'locks', 'sx', 'sy', 'signal', 'later']) eq(k, a[k], b[k]);
  eq('supply', a.supply, b.supply, !a.supply === !b.supply && Math.abs(a.supply - b.supply) < 2); eq('signalT', a.signalT, b.signalT, Math.abs(a.signalT - b.signalT) < 4);
  eq('foes', a.foes.length, b.foes.length);
  a.foes.forEach((x, i) => {
    const y = b.foes[i], [m, o] = [h.raid.enemies[i], q.raid.enemies[i]];
    if (typeof x === 'string' && x === y) { eq(`body ${i + 1}`, [m.x, m.y], [o.x, o.y], Math.hypot(m.x - o.x, m.y - o.y) < 3); eq(`body ${i + 1}`, ids(m.loot), ids(o.loot)); return; }
    if (!x || !y || typeof x === 'string' || typeof y === 'string') { eq(`foe ${i + 1}`, x, y); return; }
    eq(`foe ${i + 1}`, x, y, Math.hypot(x.x - y.x, x.y - y.y) < 1 && Math.abs(angleDiff(x.aim, y.aim)) < 0.06 && Math.abs(x.hp - y.hp) < 0.05 && ['alert', 'gun', 'lamp', 'laser'].every((k) => x[k] === y[k]));
  });
  if (a.supply && b.supply) eq('crate', ids(h.raid.supplyDrop.container.grid), ids(q.raid.supplyDrop.container.grid));
  return out;
}

test('a guest sees the raid that the host thinks: places, dead, doors, switches, exits, locks, crate, receiver, and newcomers with the same gear', () => {
  let shots = 0, dead = 0, late = 0; const cost = [0, 0];
  for (const map of PLACES) {
    const g = party(2, map), [h, q] = g.pages, { raid } = q, done = [];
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
  assert.ok(cost[1] < cost[0] * 0.8, `who only shows them has less to do: ${cost.map((x) => (x / 4 / 64 / FPS).toFixed(3))} ms a frame`);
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
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 9 && Math.abs(angleDiff(a.aim, b.aim)) < 0.5 && Math.abs(a.hp - b.hp) < 1 && a.wi === b.wi, `${who} goes on from where he is: ${[a.x - b.x, a.y - b.y, angleDiff(a.aim, b.aim), a.hp - b.hp]}`);
      if (b.state !== 'combat') return;
      fights++; if (a.brain.state === 'combat' && a.brain.tgt && !a.brain.tgt.dead) on2++; else assert.ok(['search', 'investigate', 'combat'].includes(a.brain.state), who + ' looks for him: ' + a.brain.state);
    });
    const fought = was.filter((b) => b && !b.dead && b.state === 'combat').map((b) => b.a.n), before = g.seen[1].shots;
    assert.deepEqual(g.seen[1].alerts.filter(([t, n]) => t >= step - 0.01 && t < step + 0.5 && fought.includes(n)), [], at + 'and nobody cries out a second time');
    if (fought.length > 3) { g.run(4); assert.ok(g.seen[1].shots > before, at + 'the shooting goes on'); }
    g.run(12);
    assert.ok(raid.nextReinforce > raid.t && raid.enemies.length <= was.length + 3, at + 'no wave comes at once');
    if (raid.supplyDrop) assert.ok(raid.supplyDrop.callAt > raid.supplyDrop.t - 1 && raid.supplyDrop.calls <= raid.supplyDrop.callers);
    if (exit) assert.ok(Math.abs(raid.extracts.find((e) => e.kind === 'switch').openAt - exit) < 0.5, at + 'the exit comes when it was to come');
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
    const g = party(3, map, { seed }), [h, q, r] = g.pages, hr = h.raid, qr = q.raid, tile = (o) => hr.map.nearestFree(o.x, o.y, 3).map((v) => Math.floor(v / T)), spots = hr.map.spawnTiles.map(([x, y]) => tile({ x: x * T, y: y * T }));
    g.run(1); h.room.cut(true, true); g.run(13);                 // nobody hears him any more, and he does not know. For 10 s they would still believe him who has died
    assert.ok(h.link.seat.leads && q.link.seat.leads);
    const [a, b] = hr.enemies.filter((o) => !o.dead && o.faction === 'stray').map((o) => o.n - 1);
    hr.kill(hr.enemies[a], null); qr.kill(qr.enemies[b], null);
    const body = hr.enemies[a].loot, had = body.items.length, taken = body.items.pop().it.id;
    hr.player.x = hr.enemies[a].x; hr.player.y = hr.enemies[a].y; hr.openLoot({ type: 'corpse', obj: hr.enemies[a], grid: body, name: '' });
    land(hr, ...spots[0]); land(qr, ...spots[1]); const gone = hr.supplyDrop.container.grid.items.pop().it.id;
    hr.spawnAI('rival', hr.enemies[a].x, hr.enemies[a].y, { role: 'rival' }); brawl(hr, 1); hr.spawnAI('stray', 600, 600, { role: 'patrol' });
    qr.spawnAI('stray', 700, 700, { role: 'patrol', reinforcement: true }); qr.spawnAI('rival', 800, 800, { role: 'rival' });
    const late = gear(qr.enemies[qr.settled]); g.run(0.5); h.room.cut(false); g.run(4);
    assert.deepEqual([h.link.seat.host, q.link.seat.host], [1, 1], 'most of them follow the other one');
    const x = hr.enemies[a], d = hr.supplyDrop;
    assert.ok(!x.dead && !hr.looting, 'where he leads this one lives'); assert.ok(hr.enemies[b].dead);
    assert.equal(hr.enemies.length, qr.enemies.length); assert.ok(late === gear(hr.enemies[hr.settled]), 'the other man under the same number'); assert.equal(hr.enemies[hr.settled].faction, 'stray');
    assert.deepEqual([d.tx, d.ty, hr.containers.filter((c) => c.kind === 'supply').length, hr.map.walkable(...spots[0])], [...spots[1], 1, true], 'the crate stands elsewhere, and only there');
    assert.ok(!ids(d.container.grid).split().includes(gone) && d.container.grid.items.length === qr.supplyDrop.container.grid.items.length - 1, 'what was taken out of it is gone');
    g.halt(); calm(); assert.deepEqual(apart(q, r), []); d.container.grid.items.push(...qr.supplyDrop.container.grid.items.filter((e) => e.it.id === gone).slice(0, 1)); assert.deepEqual(apart(q, h), []);
    hr.world = 'own'; hr.kill(x, null); assert.equal(x.loot.items.length, had - 1, `${taken} does not come back with him`);
  }
});
