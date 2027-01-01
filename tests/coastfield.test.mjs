// Raid behaviour of the delivery, charts, insert, close strike and casters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE as T } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { COAST } from '../js/data/coast.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { PARCELS } from '../js/data/relay.js';
import { newProfile } from '../js/game/profile.js';
import { bookRelay } from '../js/game/relay.js';
import { def, newItem } from '../js/game/itemutil.js';
import { autoPlace, allItems, makeGrid } from '../js/game/inventory.js';
import { surveyMarks } from '../js/game/survey.js';
import { surveyPins } from '../js/ui/surveypins.js';
import { throwNumber, throwOf } from '../js/net/catalog.js';
import { leaveShipment, SHIPMENT_SIZE, shipment } from '../js/raid/coast.js';
import { searchable } from '../js/raid/container.js';
import { POWER, REACH } from '../js/raid/melee.js';
import { Raid } from '../js/raid/raid.js';
import { arcHeight, flight, showThrow, startThrow, finishThrow } from '../js/raid/throw.js';
import { pages } from './copages.mjs';

const build = (mapDef = 'port', seed = 1, extra = {}) => {
  const profile = newProfile();
  profile.level = 18; profile.flags.tutorial = false;
  return new Raid({ profile, mapDef, seed, inv: profile.loadout, ...extra });
};
const shores = ['port', 'refinery', 'shipyard', 'cape'];
const crates = r => r.containers.flatMap(c => c.grid.items.filter(e => def(e.it).coast).map(({ it }) => {
  assert.ok(!c.vault && !c.lock && c.kind !== 'body' && c.orig.has(it.u) && !c.searched && c.total === c.grid.items.length);
  assert.ok(!def(it).map || def(it).map === r.map.id);
  return [c.id, it.id];
}));
test('six separate ordinary boxes, same for each seat and on a walk. None in a new room or on the atoll', () => {
  for (const m of shores) {
    const base = crates(build(m, 55));
    assert.equal(base.length, 6);
    assert.equal(new Set(base.map(b => b[0])).size, SHIPMENT_SIZE);
    assert.deepEqual(crates(build(m, 55, { party: 4, seat: 3, cardSeed: 7 })), base);
    assert.notDeepEqual(crates(build(m, 56)), base);
    assert.deepEqual(crates(build(m, 55, { trial: true })), base);
  }
  assert.deepEqual(crates(build('atoll', 55)), []);
});

test('draws cover each use, do not consume the raid stream, and a full crate retains the original goods', () => {
  const counts = new Map(), rng = makeRng(727);
  for (let i = 0; i < 100000; i++) {
    const map = shores[i % 4], d = shipment(map, rng);
    assert.ok(d.coast && (!d.map || d.map === map));
    counts.set(d.icon, (counts.get(d.icon) || 0) + 1);
  }
  assert.equal(counts.size, 10);
  for (const n of counts.values()) assert.ok(n > 9300 && n < 10700);
  const seq = makeRng(114), c = searchable('c0', 'crate', '箱', 3, 3, makeGrid(4, 1), 1);
  while (autoPlace(c.grid, newItem('bandage'))) {}
  assert.equal(c.grid.items.length, 4);
  const old = structuredClone(c.grid.items);
  leaveShipment({ map: { id: 'port', containers: [{}] }, seed: 114, rng: seq, containers: [c] });
  assert.equal(seq(), makeRng(114)());
  assert.equal(c.grid.items.length, 5);
  assert.deepEqual(c.grid.items.slice(0, 4), old);
});

test('charts mark only applicable, unsearched sites. No key is spent and marks are distinct from locks', () => {
  for (const m of shores) {
    const r = build(m), charts = COAST.filter(d => d.points && d.map === m);
    const original = COAST.slice(0, 3279).filter(d => d.points && d.map === m);
    assert.equal(original.length, 5);
    const winter = charts.slice(original.length);
    assert.equal(charts.length, { port: 7, refinery: 7, shipyard: 6, cape: 6 }[m]);
    assert.deepEqual(charts.slice(0, 5), original);
    for (const d of winter) {
      const marks = surveyMarks(r, [newItem(d.id)]);
      const expected = r.locks.filter(q => d.points.includes(q.lock.id));
      assert.equal(expected.length, d.points.length);
      assert.equal(marks.length, expected.length);
      for (const c of expected) {
        assert.ok(!c.lock.open && marks.some(q => q.x === c.x && q.y === c.y && q.source === d.short), d.id);
      }
    }
    const first = newItem(charts[0].id);
    const a = surveyMarks(r, [first]);
    assert.equal(a.length, 9);
    assert.deepEqual(surveyMarks(r, [first, first]), a);
    assert.equal(surveyMarks(r, [first], [a[2]]).length, 8);
    const c = r.locks.find(q => q.x === a[0].x && q.y === a[0].y);
    assert.ok(!c.lock.open); c.searched = true;
    assert.equal(surveyMarks(r, [first]).length, 8);
    assert.ok(!c.lock.open);
    assert.deepEqual(surveyMarks(r, [newItem(COAST.find(d => d.points && d.map !== m).id)]), []);
    const base = surveyMarks(r, original.map(d => newItem(d.id)));
    assert.equal(base.length, 10); assert.equal(base.map(q => q.n).join(''), 'アイウエオカキクケコ');
    for (let i = 1; i < base.length; i++) assert.ok(base[i - 1].dist <= base[i].dist);
    const all = surveyMarks(r, charts.map(d => newItem(d.id)));
    assert.equal(all.length, 10); assert.deepEqual(all.map(q => q.n).join(''), 'アイウエオカキクケコ');
    for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].dist <= all[i].dist);
    assert.ok(MAPS[m]);
  }
});

test('the ten letters remain distinct on a small chart, even if boxes share a pixel or lie under a key', () => {
  for (const [x, y] of [[0, 0], [300, 214], [15, 196], [280, 12], [130, 95]]) {
    const marks = Array.from({ length: 10 }, (_, i) => ({ x: x * 2 + i / 11, y: y * 2, n: i }));
    const key = [x - 10, y - 10, x + 10, y + 10];
    const busy = [key];
    const pins = surveyPins(marks, .5, 300, 214, busy);
    assert.deepEqual(busy, [key]);
    assert.deepEqual(pins.map(o => o.q), marks);
    for (const { q, x: u, y: v, ax, ay } of pins) {
      assert.ok(u >= 10 && u <= 290 && v >= 10 && v <= 204, q.n);
      assert.equal(ax, q.x / 2); assert.equal(ay, q.y / 2);
      for (const [l, t, r, b] of busy) assert.ok(u + 10 <= l || v + 10 <= t || u - 10 >= r || v - 10 >= b, q.n);
      busy.push([u - 10, v - 10, u + 10, v + 10]);
    }
  }
  const [alone] = surveyPins([{ x: 90, y: 60 }], 2, 360, 300, []);
  assert.equal(alone.x, 180); assert.equal(alone.y, 120);
});

test('portable gauges cap their reach and never name the contents of a box', () => {
  const g = COAST.find(d => d.survey === 'crate' && d.radius === 38);
  const a = { kind: 'crate', x: 36 * T, y: 0, name: '木箱', grid: { get items() { throw Error('not searched'); } } };
  const r = { player: { x: 0, y: 0 }, map: { id: 'cape' }, containers: [a, { ...a, x: 39 * T }, { ...a, searched: true, x: T }, { ...a, vault: true, x: 2 * T }] };
  const hits = surveyMarks(r, [newItem(g.id)]);
  assert.deepEqual(hits.map(h => h.x), [a.x]); assert.equal(hits[0].name, a.name);
  assert.deepEqual(surveyMarks({ ...r, stations: [{}] }, [newItem(g.id)]), []);
});

test('a gauge that finds more than three things marks the nearest three and says so', () => {
  const r = build('port', 77), p = r.player;
  const reach = d => r.containers.filter(c => c.kind === d.survey && !c.vault && Math.hypot(c.x - p.x, c.y - p.y) <= d.radius * T).length;
  for (const d of COAST.filter(d => d.survey && d.radius)) {
    const marks = surveyMarks(r, [newItem(d.id)]).length;
    assert.ok(marks <= 3, d.name);
    if (reach(d) > 3) assert.equal(marks, 3, d.name);
    if (d.survey !== 'supply') assert.match(d.desc, /近い順に三つまで/, d.name);   // there is one 封鎖物資箱 in a raid
  }
});

const tool = COAST.find(d => d.blade);
function setup() {
  clearAll();
  const r = build(), p = r.player, a = r.enemies.find(a => a.faction === 'stray');
  const b = newItem(tool.id, { q: 2 });
  p.inv.backpack.g.items = [];
  assert.ok(autoPlace(p.inv.backpack.g, b)); r.onInventoryChanged();
  const [x, y] = lane(r.map);
  Object.assign(p, { x, y, aim: 0, face: 0 });
  Object.assign(a, { x: x + T, y, hp: 120 });
  return { r, p, a, b };
}

function lane(map) {
  for (let y = 4; y < map.h - 4; y++) for (let x = 5, run = 0; x < map.w - 4; x++) {
    const clear = [-1, 0, 1].every(dy => map.walkable(x, y + dy) && !map.blocksMove(x, y + dy));
    run = clear ? run + 1 : 0;
    if (run === 12) return [(x - 6.5) * T, (y + .5) * T];
  }
  throw Error('no lane');
}

test('strike requires a hostile target within reach, in front, through no wall. Revalidate both target and tool on press', () => {
  for (const d of COAST.filter(d => d.blade)) assert.ok(d.blade.reach <= REACH && d.blade.power <= POWER);
  const { r, p, a, b } = setup();
  const prompt = () => { r.updateInteract(); return r.interactTarget?.type === 'strike'; };
  assert.ok(prompt());
  for (const [k, field, v] of [[p, 'aim', Math.PI], [p, 'down', true], [r, 'trial', true], [r, 'quiet', 3], [r, 'unlocking', {}],
    [p, 'heal', {}], [a, 'dead', true], [a, 'x', p.x + 1.7 * T], [a, 'left', true], [a, 'remote', true],
    [r, 'los', () => false], [r.map, 'rayBullet', () => ({ hit: true })]]) {
    const old = k[field]; k[field] = v;
    assert.equal(r.interact(), false, field); assert.equal(prompt(), false, field);
    k[field] = old; assert.ok(prompt(), field);
  }
  p.inv.backpack.g.items = [];
  assert.equal(r.interact(), false); assert.equal(b.q, 2); assert.equal(a.hp, 120);
});

test('the second tap waits for recovery. The last use is removed and only real damage is booked', () => {
  const { r, p, a, b } = setup(), swung = []; on('swing', e => swung.push(e.a));
  r.updateInteract(); assert.ok(r.interact());
  assert.equal(b.q, 1); assert.equal(a.lastHit.cls, 'blade'); assert.ok(p.swing > 0);
  assert.deepEqual(r.blow, { t: r.t, rest: def(b).blade.rest });   // the ring on the button fills by it
  assert.ok(Math.abs(120 - a.hp - r.stats.dmgDealt) < 1e-8);
  r.updateInteract(); assert.equal(r.interactTarget.type, 'strike');
  assert.equal(r.interact(), false); assert.equal(b.q, 1);
  assert.deepEqual(swung, [p], 'one swing is heard, not two');
  for (let j = 0; j < 100; j++) p.tick(r, 1 / 60);
  const said = []; on('toast', t => said.push(t.msg));
  r.updateInteract(); assert.ok(r.interact());
  assert.ok(!allItems(p.carriedGrids()).includes(b));
  assert.deepEqual(said, [def(b).name + 'を使い切った']);
  r.updateInteract(); assert.notEqual(r.interactTarget?.type, 'strike');
});

test('an enemy at arm\'s length goes before a parcel, on the way in and between the two taps at the lid', () => {
  clearAll();
  const profile = newProfile(); profile.level = 18; profile.flags.tutorial = false;
  const item = PARCELS[0]; assert.ok(bookRelay(profile, item.id));
  const r = new Raid({ profile, mapDef: item.map, seed: 81, inv: profile.loadout }), p = r.player, a = r.enemies.find(a => a.faction === 'stray');
  const b = newItem(tool.id, { q: 3 });
  p.inv.backpack.g.items = []; assert.ok(autoPlace(p.inv.backpack.g, b)); r.onInventoryChanged();
  Object.assign(p, r.relay.to);
  const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([x, y]) => r.map.walkable(Math.floor(p.x / T + x), Math.floor(p.y / T + y)));
  Object.assign(a, { x: p.x + side[0] * T, y: p.y + side[1] * T, hp: 500, maxHp: 500 });
  const turn = to => { p.aim = p.face = Math.atan2(side[1], side[0]) + (to ? 0 : Math.PI); r.updateInteract(); return r.interactTarget?.type; };
  const rest = () => { for (let i = 0; i < 100; i++) p.tick(r, 1 / 60); };
  assert.equal(turn(true), 'strike'); assert.ok(r.interact()); assert.equal(b.q, 2); assert.equal(r.relay.step, 0);
  rest(); assert.equal(turn(false), 'collect'); assert.ok(r.interact()); assert.equal(r.relay.step, 1);
  assert.equal(turn(true), 'strike'); assert.ok(r.interact()); assert.equal(b.q, 1); assert.ok(!r.looting);
  assert.equal(turn(false), 'container', 'and the lid is still under his hand');
});

test('loading does not hide the strike, and the strike breaks it off. What is in the gun stays in it', () => {
  const { r, p, a, b } = setup(), w = p.activeWeapon();
  w.ld.n = 2;
  assert.ok(p.startReload(r)); r.updateInteract();
  assert.equal(r.interactTarget?.type, 'strike'); assert.ok(r.interact());
  assert.equal(p.reload, null); assert.equal(w.ld.n, 2); assert.equal(b.q, 1); assert.ok(a.hp < 120);
  assert.equal(p.startReload(r), false, 'not in the middle of the swing');
  for (let i = 0; i < 30; i++) p.tick(r, 1 / 60);
  assert.ok(p.startReload(r));
});

test('a fitted insert takes 20% of the wear on the worn body armor, never changes injury or protects the helmet', () => {
  const k = COAST.find(d => d.plate && d.uses > 1);
  const gear = t => Object.values(ITEMS).find(d => d.type === t && (t === 'rig' ? !d.tier && d.grid[0] >= 2 && d.grid[1] >= 2 : d.dur > 30));
  function hit(part, where) {
    const { r, p } = setup();
    for (const t of ['armor', 'rig', 'helmet']) p.inv[t] = newItem(gear(t).id);
    const it = newItem(k.id, { q: 1 });
    assert.ok(autoPlace(p.inv[where].g, it)); r.onInventoryChanged();
    const d = p.armor.d;
    r.rng = () => .01;
    const res = p.takeHit(r, { part, pen: 70, dmg: 24, armorDmg: .3 });
    return { loss: d - p.armor.d, hurt: res.dmg, kept: allItems(p.carriedGrids()).includes(it) };
  }
  const no = hit('chest', 'backpack'), yes = hit('chest', 'rig');
  assert.ok(no.loss > 0 && Math.abs(no.loss * .8 - yes.loss) < 1e-8);
  assert.equal(no.hurt, yes.hurt); assert.ok(no.kept && !yes.kept);
  assert.ok(hit('head', 'rig').kept);
});

test('the pellets of one shell cost an insert one charge, the next shell another', () => {
  const k = COAST.find(d => d.plate && d.uses === 5), { r, p } = setup();
  p.inv.armor = newItem(Object.values(ITEMS).find(d => d.type === 'armor' && d.dur > 60).id); p.inv.rig = newItem('rig_chest');
  const it = newItem(k.id);
  assert.ok(autoPlace(p.inv.rig.g, it)); r.onInventoryChanged(); p.god = true;
  const wear = (shot) => { const d = p.armor.d; r.rng = () => .01; p.takeHit(r, { part: 'chest', pen: 70, dmg: 12, armorDmg: .2, shot }); return d - p.armor.d; };
  const first = Array.from({ length: 8 }, () => wear(71));
  assert.equal(it.q, 4);
  for (const w of first) assert.ok(Math.abs(w - first[0]) < 1e-8, 'the insert stands behind all eight');
  wear(72); assert.equal(it.q, 3);
  wear(null); wear(null); assert.equal(it.q, 1, 'hits without a number count one by one');
});

test('42 casters including throw numbers above 127, identical times and arcs on a second page', () => {
  const r = build(), p = r.player;
  const [x, y] = lane(r.map);
  Object.assign(p, { x, y, aim: 0 }); p.inv.backpack.g.items = [];
  let high = 0;
  for (const d of COAST.filter(d => d.cast)) {
    const n = throwNumber(d.id); assert.equal(throwOf(n), d.id); if (n > 127) high++;
    const it = newItem(d.id);
    assert.ok(autoPlace(p.inv.backpack.g, it));
    assert.ok(startThrow(r, p, it, x + 4 * T, y)); finishThrow(r, p);
    const from = r.thrown.at(-1);
    showThrow(r, p, { id: it.id, x, y, tx: from.tx, ty: from.ty, fuse: d.fuse });
    const back = r.thrown.at(-1);
    assert.equal(back.fly, from.fly);
    assert.ok(from.fly < flight({}, 4 * T));
    assert.ok(arcHeight(d, from.fly) < arcHeight({}, from.fly));
  }
  assert.equal(high, 16);
});

function checkGuestStrike(id) {
  const w = pages(3, { calm: true, net: { latency: 35, jitter: 5 }, kit: (profile, seat) => {
    if (seat !== 1) return;
    const inv = profile.loadout;
    inv.primary = inv.secondary = null;
    inv.backpack.g.items = [];
    assert.ok(autoPlace(inv.backpack.g, newItem(id)));
  } });
  const [home, guest, third] = w.pages;
  const [x, y] = lane(home.raid.map), k = home.raid.enemies.findIndex(a => a.faction === 'stray');
  for (const { raid: r, me } of w.pages) {
    const a = r.enemies[k];
    a.inv.armor = a.armor = a.inv.helmet = a.helmet = null;
    Object.assign(a, { x: x + T, y, hp: 150, maxHp: 150, vx: 0, vy: 0 });
    Object.assign(r.player, { x: me === 1 ? x : x - (me + 1) * T, y, aim: 0, face: 0, god: true });
    r.actors.push(a);
    if (r.world === 'own') {
      Object.defineProperty(r, 'quiet', { get: () => 1, set() {} });
      for (const key of ['x', 'y']) {
        const v = a[key]; Object.defineProperty(a, key, { get: () => v, set() {} });
      }
    }
  }
  w.run(.8);
  assert.equal(guest.raid.world, 'shown');
  const g = guest.raid.player;
  assert.equal(g.activeWeapon(), null);
  g.aim = g.face = 0;
  guest.raid.updateInteract();
  assert.equal(guest.raid.interactTarget?.type, 'strike');
  guest.input.press('interact');
  const shown = new Set();
  for (let i = 0; i < 25; i++) {
    w.run(1 / 30);
    for (const p of [home, third]) if (p.raid.party[1].swing > 0) shown.add(p.me);
  }
  assert.ok(guest.raid.stats.dmgDealt > 0);
  assert.equal(shown.size, 2);
  for (const page of w.pages) {
    const foe = page.raid.enemies[k];
    const bled = foe.dealt[1] - guest.raid.stats.dmgDealt;
    assert.ok(bled >= 0 && bled < 2, 'the blow, and what he may have bled since: ' + bled);
    assert.ok(foe.hp < 150);
    assert.ok(!(page.raid.party[1].swing > 0));
  }
}

test('a guest without a gun strikes once. A host and a spectator see the movement, the damage and the recovery', () => {
  checkGuestStrike(tool.id);
});

for (const id of ['cs_blade_02e', 'cs_blade_02h']) {
  test('winter blade damage reaches the host and spectator ' + id, () => checkGuestStrike(id));
}
