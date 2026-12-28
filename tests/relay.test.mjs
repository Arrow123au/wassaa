import test from 'node:test';
import assert from 'node:assert/strict';
import { XP, TILE } from '../js/config.js';
import { clearAll } from '../js/core/events.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { DIVES } from '../js/data/dives.js';
import { RELAYS, PARCELS, parcelById } from '../js/data/relay.js';
import { activeRelay, bookRelay, receipts } from '../js/game/relay.js';
import { pinDive, activeDive } from '../js/game/dive.js';
import { newProfile, migrate, beginRaid, applyRaidResult, recoverInterruptedRaid } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { guidePin, guidePins, handleRelay, relayTarget } from '../js/raid/relay.js';
import { worldHash } from '../js/raid/party.js';
import { diveRoute } from '../js/ui/signalnav.js';
import { pages } from './copages.mjs';

function profile(level = 12) {
  const p = newProfile();
  p.level = level; p.xp = XP.levels[level - 1]; p.flags.tutorial = false;
  return p;
}
function start(p, o = {}) {
  clearAll();
  return new Raid({ mapDef: p.flags.map, seed: 81, profile: p, inv: beginRaid(p), ...o });
}
function finish(r, outcome = 'extracted') {
  r.end(outcome);
  return applyRaidResult(r.profile, r.result);
}
function moveTo(r, target) {
  Object.assign(r.player, target);
  r.updateInteract();
}
function act(r, step) {
  const d = r.relay, item = d.item;
  assert.equal(guidePin(r), d);
  assert.equal(d.step, step);
  const leg = diveRoute(r);
  assert.ok(leg && leg.pts.length > 0 && Number.isFinite(leg.tail));
  const c = d.box;
  assert.ok(!c.lock);
  assert.equal(r.map.zoneAt(c.tx, c.ty).name, step ? item.to : item.from);
  assert.ok(r.map.reachable(Math.floor(d.to.x / TILE), Math.floor(d.to.y / TILE)));
  const before = JSON.stringify(c.grid);
  moveTo(r, d.to);
  const old = r.interactTarget;
  assert.equal(old.obj, c);
  assert.equal(old.type, step ? 'deliver' : 'collect');
  assert.equal(old.label, !step ? '荷を受け取る' : item.disposal ? '処分箱に入れる' : '荷を届ける');
  assert.ok(r.interact());
  assert.equal(r.relay.step, step + 1);
  assert.ok(!handleRelay(r, old), 'a repeated tap cannot run the same action twice');
  assert.equal(JSON.stringify(c.grid), before);
  assert.equal(c.opened, false);
  r.updateInteract();
  assert.equal(r.interactTarget.obj, c);
  assert.equal(r.interactTarget.type, 'container');
}

test('the original 14 letters and 42 parcel ids stay in place before the night service', () => {
  const regular = RELAYS.filter(r => !r.night);
  assert.equal(regular.length, 14);
  assert.equal(regular.flatMap(r => r.parcels).length, 42);
  assert.deepEqual(PARCELS.slice(0, 42).map(x => x.id), Array.from({ length: 14 }, (_, i) =>
    ['a', 'b', 'c'].map(k => 'relay_' + String(i + 1).padStart(2, '0') + k)).flat());
  assert.deepEqual(PARCELS.filter(x => x.disposal).map(x => x.id), ['relay_22a', 'relay_22b', 'relay_22c']);
  for (const map of Object.keys(MAPS)) assert.equal(RELAYS.filter(r => r.map === map && r.night).length, 2);
});

test('22 letters and 66 distinct, non-trade parcels at 132 distinct lids', () => {
  assert.equal(RELAYS.length, 22);
  assert.equal(PARCELS.length, 66);
  assert.deepEqual(new Set(RELAYS.map(x => x.map)), new Set(Object.keys(MAPS)));
  for (const k of ['letter', 'number', 'title']) assert.equal(new Set(RELAYS.map(x => x[k])).size, RELAYS.length);
  for (const k of ['id', 'name', 'note', 'art']) assert.equal(new Set(PARCELS.map(x => x[k])).size, PARCELS.length);
  const places = new Set();
  for (const row of RELAYS) {
    assert.equal(row.parcels.length, 3);
    for (const a of row.parcels) {
      assert.ok(a.from && a.to && a.from !== a.to && a.to === row.to);
      assert.ok(!ITEMS[a.id] && Object.values(ITEMS).every(x => x.name !== a.name), a.name);
      assert.equal(parcelById(a.id), a);
      assert.match(a.id, /^relay_\d\d[abc]$/);
      for (const pos of [a.pick, a.drop]) places.add(a.map + '/' + pos);
    }
  }
  assert.equal(places.size, PARCELS.length * 2);
});

test('every visit, a new direction at pickup, receipt on extraction, letter only after all three', () => {
  for (const row of RELAYS) {
    const p = profile();
    for (const [i, item] of row.parcels.entries()) {
      assert.ok(bookRelay(p, item.id));
      assert.equal(p.flags.map, item.map);
      const r = start(p);
      assert.equal(bookRelay(p, null), false);
      assert.ok(r.relay.tracking);
      const inv = JSON.stringify(p.loadout);
      act(r, 0); act(r, 1);
      assert.ok(!r.relay.box && !r.relay.tracking && !relayTarget(r));
      assert.equal(JSON.stringify(p.loadout), inv);
      assert.equal(receipts(p).size, i);
      const { relay } = finish(r);
      assert.ok(relay.stamped);
      assert.equal(relay.letter, i === row.parcels.length - 1 ? row.letter : null);
      assert.ok(receipts(p).has(item.id));
      assert.equal(activeRelay(p), null);
      assert.equal(bookRelay(p, item.id), false);
    }
  }
});

test('stale, out of reach, obstructed, unconscious and wrong-end prompts cannot advance a parcel', () => {
  const p = profile();
  bookRelay(p, PARCELS[0].id);
  const r = start(p), d = r.relay;
  moveTo(r, d.end.to); assert.equal(relayTarget(r), null);
  moveTo(r, d.to); const offer = r.interactTarget;
  assert.equal(offer.type, 'collect');
  const los = r.los;
  r.los = () => false; assert.ok(!r.interact()); r.los = los;
  r.player.down = true; assert.ok(!r.interact()); r.player.down = false;
  r.player.dead = true; assert.ok(!r.interact()); r.player.dead = false;
  moveTo(r, d.end.to);
  assert.ok(!handleRelay(r, offer)); assert.equal(d.step, 0);
  act(r, 0);
  assert.ok(!handleRelay(r, offer));
  act(r, 1);
  assert.equal(finish(r, 'dead').relay.stamped, false);
  assert.equal(receipts(p).size, 0);
  assert.equal(activeRelay(p), d.item);
});

test('booking, cancelling, level gate, other districts, walks, evacs without a receipt and interruptions', () => {
  const p = profile(1);
  assert.ok(!bookRelay(p, PARCELS.at(-1).id));
  assert.ok(!bookRelay(p, '__proto__'));
  assert.ok(bookRelay(p, PARCELS[0].id) && bookRelay(p, PARCELS[1].id));
  assert.equal(activeRelay(p), PARCELS[1]);
  assert.ok(bookRelay(p, null)); assert.equal(activeRelay(p), null);
  for (const o of [{ trial: true }, { mapDef: MAPS.cape }, { mapDef: 'atoll' }]) {
    const q = profile(); bookRelay(q, PARCELS[0].id);
    assert.equal(start(q, o).relay, null);
  }
  for (const end of ['dead', 'mia', 'extracted', 'close']) {
    const q = profile(); bookRelay(q, PARCELS[2].id);
    const r = start(q);
    act(r, 0);
    if (end === 'close') { act(r, 1); recoverInterruptedRaid(q); }
    else assert.equal(finish(r, end).relay.stamped, false);
    assert.equal(activeRelay(q), PARCELS[2]);
    assert.equal(receipts(q).size, 0);
    assert.equal(start(q).relay.step, 0);
  }
});

test('old saves, unknown values and the carry code preserve only real entries and no duplicates', async () => {
  const old = profile(); delete old.flags.relay;
  assert.deepEqual(migrate(old).flags.relay, { id: null, done: [] });
  const p = profile(), first = PARCELS[0].id;
  for (const v of [null, 3, ['bad'], { id: {}, done: {} }]) {
    p.flags.relay = v; migrate(p);
    assert.deepEqual(p.flags.relay, { id: null, done: [] });
  }
  p.flags.relay = { id: first, done: [first, '', 'toString', first, 12, null] }; migrate(p);
  assert.deepEqual(p.flags.relay, { id: null, done: [first] });
  p.flags.relay.done = PARCELS.slice(0, -1).map(x => x.id);
  assert.ok(bookRelay(p, PARCELS.at(-1).id));
  const got = readCopy(await writeCopy(p));
  assert.ok(got.ok);
  assert.deepEqual(got.p.flags.relay, p.flags.relay);
  assert.equal(activeRelay(got.p), PARCELS.at(-1));
});

test('all 42 earlier receipts still leave 24 new choices, with a route after copying', async () => {
  const p = profile();
  const prior = PARCELS.slice(0, 42).map(x => x.id);
  p.flags.relay = { done: prior.slice(), id: null };
  migrate(p);
  assert.deepEqual([...receipts(p)], prior);
  assert.ok(!bookRelay(p, prior.at(-1)));
  assert.ok(bookRelay(p, 'relay_22b'));
  const q = readCopy(await writeCopy(p));
  assert.ok(q.ok);
  assert.equal(activeRelay(q.p).id, 'relay_22b');
  const r = start(q.p);
  act(r, 0); act(r, 1);
  assert.ok(finish(r).relay.stamped);
  assert.deepEqual([...receipts(q.p)], [...prior, 'relay_22b']);
  assert.equal(PARCELS.filter(x => !receipts(q.p).has(x.id)).length, 23);
});

test('whoever walks up to one of the 132 lids is offered the parcel first, not the box', () => {
  for (const item of PARCELS) {
    const p = profile(); assert.ok(bookRelay(p, item.id));
    const r = start(p);
    for (const step of [0, 1]) {
      const { box, to } = r.relay, x = (to.x - box.x) / TILE, y = (to.y - box.y) / TILE;
      let first = null;
      for (let d = 90; d > TILE && !first; d -= 2) {
        const at = { x: box.x + x * d, y: box.y + y * d };
        if (!r.map.walkable(Math.floor(at.x / TILE), Math.floor(at.y / TILE))) continue;
        moveTo(r, at);
        if (r.interactTarget?.obj === box) first = r.interactTarget.type;
      }
      assert.equal(first, step ? 'deliver' : 'collect', item.id);
      act(r, step);
    }
  }
});

test('an active investigation remains accessible, and a route does not change rolls or public state', () => {
  const p = profile(), file = DIVES.find(x => x.map === 'port' && !x.need);
  assert.ok(pinDive(p, file.id));
  bookRelay(p, PARCELS[1].id);
  const r = start(p);
  assert.ok(r.dive && !r.dive.tracking);
  assert.deepEqual(guidePins(r), [r.relay, r.dive], 'both have a pin, the parcel first');
  act(r, 0);
  assert.deepEqual(guidePins(r), [r.relay, r.dive]);
  act(r, 1);
  assert.equal(guidePin(r), r.dive);
  assert.deepEqual(guidePins(r), [r.dive]);
  assert.ok(r.dive.tracking && diveRoute(r)?.pts.length);
  finish(r);
  assert.equal(activeDive(p).id, file.id);
  for (const map of Object.keys(MAPS)) {
    const cargo = PARCELS.filter(x => x.map === map);
    const group = Array.from({ length: 4 }, (_, seat) => {
      const q = profile(); q.flags.map = map;
      if (seat < 3) bookRelay(q, cargo[seat].id);
      return start(q, { party: 4, seat });
    });
    assert.equal(new Set(group.map(worldHash)).size, 1);
    const boxes = (r) => r.containers.map(c => c.grid.items.map(e => e.it.id));
    for (const r of group.slice(0, 3)) assert.deepEqual(boxes(r), boxes(group[3]));
    act(group[0], 0); act(group[0], 1);
    assert.equal(group[1].relay.step, 0);
    assert.equal(group[2].relay.step, 0);
    assert.equal(group[3].relay, null);
  }
});

test('three people over the line: everybody carries his own parcel, two of them the same, and each is stamped for his own way out', () => {
  const ids = ['relay_01a', 'relay_01a', 'relay_01b'], w = pages(3, { calm: true, kit: (p, seat) => { bookRelay(p, ids[seat]); beginRaid(p); } }), [a, b, c] = w.pages;
  const goods = () => w.pages.map(({ raid }) => JSON.stringify(raid.containers.map((x) => [x.id, x.opened, x.grid.items.map((e) => e.it.id)]))), steps = () => w.pages.map((p) => p.raid.relay.step);
  const press = (p) => { const { to } = p.raid.relay; w.put(p.me, to.x, to.y); w.run(0.3); p.input.press('interact'); w.run(0.3); };
  w.run(2);
  const was = goods();
  assert.equal(new Set(was).size, 1);
  assert.deepEqual(w.pages.map((p) => p.raid.relay.item.id), ids);
  // the first has the lid open while the second lifts the same parcel from it
  press(a); assert.deepEqual(steps(), [1, 0, 0]);
  a.input.press('interact'); w.run(1); assert.ok(a.raid.looting, 'the box behind the parcel can be searched at once');
  press(b); assert.deepEqual(steps(), [1, 1, 0]);
  assert.ok(a.raid.looting && !b.raid.looting);
  a.raid.closeLoot(); w.run(0.5);
  press(c); press(b); press(a); press(c); assert.deepEqual(steps(), [2, 2, 2]);
  assert.deepEqual(goods().map((g) => JSON.parse(g).map((x) => x[2])), was.map((g) => JSON.parse(g).map((x) => x[2])), 'nothing has moved in or out of a box');
  // one gets out, one lies dead, one gets out later
  const out = (p) => { const ex = p.raid.extracts.find((e) => e.open && e.kind === 'always'); w.put(p.me, ex.x + ex.w / 2, ex.y + ex.h / 2); assert.ok(w.until(() => p.raid.result, 20) !== null); };
  out(a); c.raid.end('dead'); w.run(1); out(b);
  const ends = w.pages.map((p) => applyRaidResult(p.profile, p.raid.result).relay);
  assert.deepEqual(ends.map((e) => [e.item.id, e.stamped]), [['relay_01a', true], ['relay_01a', true], ['relay_01b', false]]);
  assert.deepEqual(w.pages.map((p) => [...receipts(p.profile)]), [['relay_01a'], ['relay_01a'], []]);
});
