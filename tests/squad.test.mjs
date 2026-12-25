// Paid cooperative raids. Separate saves, the real game loop and room protocol, with the in-memory transport from the other room tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { emit, on } from '../js/core/events.js';
import { rowOf } from '../js/core/util.js';
import { passCount, takePass, RELIC_RATE } from '../js/game/atoll.js';
import { countItem } from '../js/game/inventory.js';
import { canBegin, crossingRaid, partyRaid } from '../js/net/coraid.js';
import { numberOf } from '../js/net/catalog.js';
import { remaining, warning } from '../js/raid/atoll.js';
import { expedition } from '../tools/atollplay.mjs';
import { squad } from '../tools/squadplay.mjs';

test('only a real expedition has a crossing, and only its maker stages one paid departure', () => {
  const go = { room: {}, seats: ['a','b'], me: 0, raid: 1, map: 'atoll', seed: 19, trial: false }, p = expedition();
  const saved = structuredClone(p);
  assert.equal(canBegin(go), true);
  for (const bad of [{ trial: true }, { trial: undefined }, { seats: ['a','a'] }, { me: 2 }, { seed: 0 }, { map: 'unknown' }]) {
    assert.equal(canBegin({ ...go, ...bad }), false);
    assert.equal(crossingRaid(p, { ...go, ...bad }), null);
  }
  assert.equal(partyRaid(p, { ...go, party: 2, trial: true }), null);
  assert.equal(crossingRaid(p, { ...go, map: 'port' }), null);
  const r = crossingRaid(p, go, 2);
  assert.deepEqual(p, saved);
  assert.equal(passCount(r.profile), 0);
  assert.equal(passCount({ loadout: r.profile.inRaid.backup }), 0);
  assert.equal(r.profile.stats.raids, p.stats.raids + 1);
  assert.equal(r.profile.inRaid.map, go.map);
  assert.equal(crossingRaid(r.profile, go), null);
  assert.ok(!r.player.god && !r.trial);
  r.deeds.stop();
  assert.ok(takePass(p)); assert.equal(crossingRaid(p, go), null);
  const guest = crossingRaid(p, { ...go, me: 1 }, 2);
  assert.ok(guest && !guest.player.god && guest.profile.inRaid);
  assert.equal(guest.profile.stats.raids, r.profile.stats.raids);
  assert.equal(guest.stations[0].chief.hp, r.stations[0].chief.hp);
  guest.deeds.stop();
  p.flags.tutorial = true;
  assert.equal(crossingRaid(p, { ...go, me: 1 }), null);
});

const line = (t, seed, opt) => {
  const sim = squad(seed, { net: { latency: 55, jitter: 9 }, quiet: 30, ...opt });
  t.after(() => sim.close());
  return sim;
};
function gather(sim, i) {
  for (const { raid: r } of sim.pages) {
    const a = r.stations[i].chief, q = r.player;
    [q.x, q.y] = r.map.nearestFree(a.x + (r.seat - 1) * 32, a.y + 150, 3);
    q.face = q.aim = -Math.PI / 2;
    // Place the entry here to keep the normal quiet period until the first gun actually fires.
    r.start = [a.x, a.y + 150];
    for (const m of r.party) if (m.remote) [m.x, m.y] = r.start;
  }
  sim.advance(1.6);
}

test('one eastern hit across four pages is billed once even if the contact and receipt are repeated', t => {
  const sim = line(t, 275), [host, gun, ...side] = sim.pages;
  const h = host.raid;
  for (const a of h.enemies) if (a.info?.leader === h.stations[2].chief) h.kill(a, h.player);
  gather(sim, 2);
  const foe = p => p.raid.stations[2].chief;
  assert.ok(sim.pages.every(p => p.raid.party.every(a => a.x > 8192)));
  const a = foe(host), q = gun.raid.player;
  const seen = [];
  for (const page of [host, gun]) {
    const link = page.co.link, tell = link.tell.bind(link);
    link.tell = (k, data) => {
      if (k === 'round' || k === 'wound') { seen.push(k); tell(k, data); }
      return tell(k, data);
    };
  }
  const hits = [];
  t.after(on('hit', e => { if (e.target === a && e.from === host.raid.party[1]) hits.push(e.dmg); }));
  q.face = q.aim = Math.atan2(foe(gun).y - q.y, foe(gun).x - q.x);
  assert.ok(q.tryFire(gun.raid));
  sim.advance(1.25);
  assert.deepEqual(seen, ['round', 'wound']);
  assert.equal(hits.length, 1);
  assert.equal(gun.raid.stats.hits, 1); assert.ok(gun.raid.stats.dmgDealt > 0);
  assert.ok(Math.abs(gun.raid.stats.dmgDealt - hits[0]) <= .125);
  assert.ok(a.dealt[1] >= hits[0]);  // bleeding may already have followed
  assert.ok(a.hp < a.maxHp);
  for (const p of sim.pages) assert.ok(Math.abs(foe(p).hp - a.hp) < 1, [a.hp, foe(p).hp, a.bleed].join(' '));
  assert.ok([host, ...side].every(p => !p.raid.stats.hits && !p.raid.stats.dmgDealt));
  assert.ok(gun.raid.squad.sent.size === 0 && sim.pages.every(p => p.room.stats.max < 4000));
});

test('an absent, too late, wrong or impossible shot cannot damage a chief; a receipt cannot mint stats', t => {
  const sim = line(t, 52, { people: 2 }), [host, guest] = sim.pages;
  gather(sim, 2);
  const r = host.raid, a = r.party[1], b = r.stations[2].chief, foe = b.n - 1;
  const e = { seat: 1, t: 2, ago: .05, type: 'round', gun: 0, shot: 200, count: 1, foe, dmg: 30, ammo: numberOf('a68_ap2'),
    flags: 0, x: a.x, y: a.y, tx: b.x, ty: b.y };
  const full = b.hp;
  host.co.happened(e);
  assert.equal(b.hp, full);
  host.co.happened({ type: 'shot', seat: 1, no: 200, aim: Math.atan2(b.y - a.y, b.x - a.x), t: 2, ago: .05 });
  assert.ok(r.squad.firedBy[1].has(200));
  for (const bad of [{ shot: 201 }, { count: 2 }, { gun: 1 }, { flags: 2 }, { flags: 4 }, { dmg: 255 }, { ammo: numberOf('key_atoll') },
    { ammo: numberOf('a762_ap') }, { tx: 0 }, { x: 0 }, { t: 1.5 }, { t: 5 }, { ago: 2 }, { foe: 254 }]) {
    host.co.happened({ ...e, ...bad });
    assert.equal(b.hp, full, JSON.stringify(bad));
  }
  guest.co.happened({ ...e, type: 'wound', seat: 0, by: 1, zone: 0 });
  assert.equal(guest.raid.stats.hits, 0); assert.equal(guest.raid.stats.dmgDealt, 0);
  host.co.happened(e);
  assert.ok(b.hp < full);
  const once = b.hp;
  host.co.happened(e);
  assert.equal(b.hp, once);
});

test('the same flash warns every seat, a step out is safe, and a stale or false warning is harmless', t => {
  const sim = line(t, 47);
  gather(sim, 2);
  const [h, g, c, d] = sim.pages.map(p => p.raid), s = h.stations[2], { x, y } = g.player;
  const e = { type: 'wave', seat: 0, ago: .1, n: 2, x, y, rage: true };
  for (const bad of [{ seat: 2 }, { ago: 2 }, { x: 0 }]) g.squad.hear({ ...e, ...bad });
  assert.equal(g.stations[2].pulse, null);
  s.pulse = warning(s, x, y, h.t, true);
  s.next = h.t + 5;
  emit('atoll_warning', { raid: h, site: s });
  sim.advance(.65);
  for (const r of [g, c, d]) {
    const p = r.stations[2].pulse;
    assert.ok(p && p.rage && Math.abs(p.x - x) <= .5 && Math.abs(p.y - y) <= .5);
    assert.ok(Math.abs(p.at - s.pulse.at) < .25);
    assert.deepEqual(p.marks, s.pulse.marks);
  }
  [c.player.x, c.player.y] = c.map.nearestFree(x + 160, y + 160, 3);
  sim.advance(2);
  assert.ok(g.stats.dmgTaken > 0 && d.stats.dmgTaken > 0);
  assert.equal(c.stats.dmgTaken, 0);
  for (const r of [h, g, c, d]) assert.ok(!r.stations[2].pulse && r.stations[2].spent, [r.seat,r.t, r.stations[2].pulse?.at].join(' '));
});

test('a handover preserves kills, the remaining HP, a personal draw on the body and the lock until the last death', t => {
  let seed = 1;
  while (!rowOf(seed, 10002).chance(RELIC_RATE)) seed++;
  const sim = line(t, seed), [a, b, c, d] = sim.pages;
  sim.advance(1);
  const old = a.raid, next = b.raid;
  old.kill(old.stations[0].chief, old.player);
  old.stations[1].chief.hp = 1803;
  sim.advance(1);
  const post = next.stations[0].chief;
  assert.equal(countItem([post.loot], 'relic_chain'), 1);
  assert.equal(remaining(next), 3);
  post.loot.items = post.loot.items.filter(e => e.it.id !== 'relic_chain');
  a.room.leave(); a.off = true; a.co.stop();
  for (let i = 0; i < 4 * 60 && !b.co.link.seat.leads; i++) sim.step();
  assert.ok(b.co.link.seat.leads && next.world === 'own');
  assert.ok(next.stations[1].chief.hp >= 1803 && next.stations[1].chief.hp < 1804);
  for (const s of next.stations.slice(1, 3)) next.kill(s.chief, next.player);
  sim.advance(1);
  for (const { raid } of [b,c,d]) {
    assert.equal(remaining(raid), 1); assert.equal(raid.extracts[0].open, false);
    assert.ok(raid.stations.every(s => raid.enemies[s.chief.n - 1] === s.chief));
  }
  next.kill(next.stations[3].chief, next.player);
  sim.advance(1);
  for (const { raid } of [b,c,d]) {
    assert.equal(remaining(raid), 0); assert.equal(raid.extracts[0].open, true);
    assert.ok(raid.stations.every(s => s.chief.loot && !s.pulse));
  }
  assert.equal(countItem([next.stations[0].chief.loot], 'relic_chain'), 0);
});

test('a lethal guest round ends the fight on every page with one kill credited to the right seat', t => {
  const sim = line(t, 275, { net: { latency: 103, jitter: 18, loss: .02 } });
  const [host, gun, ...side] = sim.pages, h = host.raid;
  const a = h.stations[2].chief, q = gun.raid.player;
  for (const v of h.enemies) if (v.info?.leader === a) h.kill(v, h.player);
  gather(sim, 2);
  a.hp = 1;
  q.face = q.aim = Math.atan2(a.y - q.y, a.x - q.x);
  assert.ok(q.tryFire(gun.raid));
  sim.advance(2);
  assert.ok(sim.pages.every(p => remaining(p.raid) === 3 && p.raid.stations[2].chief.loot && !p.raid.stations[2].pulse));
  assert.equal(gun.raid.stats.hits, 1);
  assert.equal(gun.raid.stats.kills.boss, 1);
  assert.equal(gun.raid.stats.log.filter(([id]) => id === 'boss').length, 1);
  for (const p of [host, ...side]) assert.equal(p.raid.stats.kills.boss, 0);
});
